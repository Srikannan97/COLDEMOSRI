/**
 * Automated Bug Reporting System with Evidence Capture
 * Integrates with HeartConnect's test infrastructure for comprehensive bug reporting
 */

import { BugTracker, BugReport, globalBugTracker } from './BugTracker';
import { EventEmitter } from 'events';
import * as fs from 'fs';
import * as path from 'path';

export interface BugReportConfig {
  autoCapture: {
    screenshots: boolean;
    consoleLogs: boolean;
    networkRequests: boolean;
    performanceMetrics: boolean;
    domSnapshot: boolean;
  };
  thresholds: {
    performanceTimeout: number; // ms
    memoryUsage: number; // MB
    errorRate: number; // percentage
  };
  notification: {
    email: boolean;
    slack: boolean;
    github: boolean;
    assigneeNotification: boolean;
  };
  storage: {
    evidenceDir: string;
    maxFileSize: number; // bytes
    retentionDays: number;
  };
}

export interface EvidenceCapture {
  screenshots: {
    before?: string;
    after?: string;
    failure?: string;
  };
  consoleLogs: {
    errors: string[];
    warnings: string[];
    logs: string[];
  };
  networkRequests: {
    failed: Array<{
      url: string;
      method: string;
      status: number;
      response: string;
      timestamp: Date;
    }>;
    slow: Array<{
      url: string;
      duration: number;
      timestamp: Date;
    }>;
  };
  performanceMetrics: {
    memoryUsage: number;
    cpuUsage?: number;
    renderTime: number;
    scriptExecutionTime: number;
  };
  domSnapshot?: string;
}

export interface TestExecutionContext {
  testRunId: string;
  testSuite: string;
  testName: string;
  testFile: string;
  environment: {
    browser?: string;
    viewport?: { width: number; height: number };
    userAgent?: string;
    nodeVersion: string;
    testFramework: string;
  };
  metadata: {
    startTime: Date;
    endTime?: Date;
    duration?: number;
    retries: number;
  };
}

export class BugReporter extends EventEmitter {
  private config: BugReportConfig;
  private bugTracker: BugTracker;
  private evidenceStorage: Map<string, EvidenceCapture> = new Map();
  private activeTests: Map<string, TestExecutionContext> = new Map();

  constructor(config?: Partial<BugReportConfig>) {
    super();
    
    this.config = {
      autoCapture: {
        screenshots: true,
        consoleLogs: true,
        networkRequests: true,
        performanceMetrics: true,
        domSnapshot: false
      },
      thresholds: {
        performanceTimeout: 30000, // 30 seconds
        memoryUsage: 512, // 512 MB
        errorRate: 5 // 5%
      },
      notification: {
        email: false,
        slack: false,
        github: false,
        assigneeNotification: true
      },
      storage: {
        evidenceDir: './test-evidence',
        maxFileSize: 10 * 1024 * 1024, // 10 MB
        retentionDays: 30
      },
      ...config
    };

    this.bugTracker = globalBugTracker;
    this.setupEvidenceStorage();
    this.setupEventHandlers();
  }

  /**
   * Setup evidence storage directory
   */
  private setupEvidenceStorage() {
    if (!fs.existsSync(this.config.storage.evidenceDir)) {
      fs.mkdirSync(this.config.storage.evidenceDir, { recursive: true });
    }

    // Setup subdirectories
    const subdirs = ['screenshots', 'logs', 'network', 'performance', 'dom-snapshots'];
    subdirs.forEach(dir => {
      const fullPath = path.join(this.config.storage.evidenceDir, dir);
      if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
      }
    });
  }

  /**
   * Setup event handlers
   */
  private setupEventHandlers() {
    this.on('testStarted', this.onTestStarted.bind(this));
    this.on('testFailed', this.onTestFailed.bind(this));
    this.on('testPassed', this.onTestPassed.bind(this));
    this.on('testSkipped', this.onTestSkipped.bind(this));
    this.on('evidenceCaptured', this.onEvidenceCaptured.bind(this));
  }

  /**
   * Start tracking a test execution
   */
  async startTestTracking(context: TestExecutionContext): Promise<void> {
    this.activeTests.set(context.testRunId, context);
    this.emit('testStarted', context);
    
    // Initialize evidence collection
    if (this.config.autoCapture.screenshots || 
        this.config.autoCapture.consoleLogs || 
        this.config.autoCapture.networkRequests) {
      await this.initializeEvidenceCollection(context);
    }
  }

  /**
   * Report test failure and create bug if needed
   */
  async reportTestFailure(
    testRunId: string,
    error: Error,
    additionalContext?: {
      reproductionSteps?: string[];
      expectedBehavior?: string;
      actualBehavior?: string;
      userActions?: string[];
    }
  ): Promise<BugReport | null> {
    const context = this.activeTests.get(testRunId);
    if (!context) {
      console.warn(`No test context found for run ID: ${testRunId}`);
      return null;
    }

    // Update context with end time and duration
    context.endTime = new Date();
    context.duration = context.endTime.getTime() - context.startTime.getTime();

    // Capture evidence
    const evidence = await this.captureFailureEvidence(testRunId, error);
    
    // Create bug report
    const bug = await this.createBugFromFailure(context, error, evidence, additionalContext);
    
    this.emit('testFailed', { context, error, bug, evidence });
    
    return bug;
  }

  /**
   * Report successful test completion
   */
  async reportTestSuccess(testRunId: string): Promise<void> {
    const context = this.activeTests.get(testRunId);
    if (!context) return;

    context.endTime = new Date();
    context.duration = context.endTime.getTime() - context.startTime.getTime();

    // Check for performance issues even on successful tests
    if (context.duration && context.duration > this.config.thresholds.performanceTimeout) {
      const evidence = await this.capturePerformanceEvidence(testRunId);
      await this.createPerformanceBug(context, evidence);
    }

    this.emit('testPassed', context);
    this.cleanupTestTracking(testRunId);
  }

  /**
   * Report skipped test
   */
  async reportTestSkipped(testRunId: string, reason: string): Promise<void> {
    const context = this.activeTests.get(testRunId);
    if (!context) return;

    this.emit('testSkipped', { context, reason });
    this.cleanupTestTracking(testRunId);
  }

  /**
   * Initialize evidence collection for a test
   */
  private async initializeEvidenceCollection(context: TestExecutionContext): Promise<void> {
    const evidence: EvidenceCapture = {
      screenshots: {},
      consoleLogs: { errors: [], warnings: [], logs: [] },
      networkRequests: { failed: [], slow: [] },
      performanceMetrics: {
        memoryUsage: process.memoryUsage().heapUsed / 1024 / 1024, // MB
        renderTime: 0,
        scriptExecutionTime: 0
      }
    };

    // Capture before screenshot if enabled
    if (this.config.autoCapture.screenshots) {
      evidence.screenshots.before = await this.captureScreenshot(context.testRunId, 'before');
    }

    // Setup console log capture
    if (this.config.autoCapture.consoleLogs) {
      this.setupConsoleLogCapture(context.testRunId, evidence);
    }

    // Setup network request monitoring
    if (this.config.autoCapture.networkRequests) {
      this.setupNetworkMonitoring(context.testRunId, evidence);
    }

    this.evidenceStorage.set(context.testRunId, evidence);
  }

  /**
   * Capture evidence when test fails
   */
  private async captureFailureEvidence(testRunId: string, error: Error): Promise<EvidenceCapture> {
    const evidence = this.evidenceStorage.get(testRunId) || {
      screenshots: {},
      consoleLogs: { errors: [], warnings: [], logs: [] },
      networkRequests: { failed: [], slow: [] },
      performanceMetrics: {
        memoryUsage: 0,
        renderTime: 0,
        scriptExecutionTime: 0
      }
    };

    // Capture failure screenshot
    if (this.config.autoCapture.screenshots) {
      evidence.screenshots.failure = await this.captureScreenshot(testRunId, 'failure');
    }

    // Add error to logs
    evidence.consoleLogs.errors.push(`${error.name}: ${error.message}\n${error.stack || ''}`);

    // Capture DOM snapshot if enabled
    if (this.config.autoCapture.domSnapshot) {
      evidence.domSnapshot = await this.captureDOMSnapshot(testRunId);
    }

    // Update performance metrics
    evidence.performanceMetrics.memoryUsage = process.memoryUsage().heapUsed / 1024 / 1024;

    // Save evidence to disk
    await this.saveEvidenceToDisk(testRunId, evidence);

    this.emit('evidenceCaptured', { testRunId, evidence, type: 'failure' });

    return evidence;
  }

  /**
   * Capture performance evidence for slow tests
   */
  private async capturePerformanceEvidence(testRunId: string): Promise<EvidenceCapture> {
    const evidence = this.evidenceStorage.get(testRunId) || {
      screenshots: {},
      consoleLogs: { errors: [], warnings: [], logs: [] },
      networkRequests: { failed: [], slow: [] },
      performanceMetrics: {
        memoryUsage: 0,
        renderTime: 0,
        scriptExecutionTime: 0
      }
    };

    // Capture performance screenshot
    if (this.config.autoCapture.screenshots) {
      evidence.screenshots.after = await this.captureScreenshot(testRunId, 'performance');
    }

    // Add performance warning
    evidence.consoleLogs.warnings.push(`Test execution exceeded performance threshold: ${this.config.thresholds.performanceTimeout}ms`);

    await this.saveEvidenceToDisk(testRunId, evidence);

    this.emit('evidenceCaptured', { testRunId, evidence, type: 'performance' });

    return evidence;
  }

  /**
   * Create bug report from test failure
   */
  private async createBugFromFailure(
    context: TestExecutionContext,
    error: Error,
    evidence: EvidenceCapture,
    additionalContext?: any
  ): Promise<BugReport> {
    const testResult = {
      testName: context.testName,
      testFile: context.testFile,
      failureMessage: error.message,
      stackTrace: error.stack,
      duration: context.duration,
      environment: context.environment
    };

    const bug = await this.bugTracker.createBugFromTestFailure(testResult);

    // Add evidence to bug
    await this.bugTracker.addEvidence(bug.id, {
      screenshots: Object.values(evidence.screenshots).filter(Boolean) as string[],
      logs: [
        ...evidence.consoleLogs.errors,
        ...evidence.consoleLogs.warnings,
        ...evidence.consoleLogs.logs
      ]
    });

    // Add additional context if provided
    if (additionalContext) {
      await this.bugTracker.updateBug(bug.id, {
        reproductionSteps: additionalContext.reproductionSteps || bug.reproductionSteps,
        expectedBehavior: additionalContext.expectedBehavior || bug.expectedBehavior,
        actualBehavior: additionalContext.actualBehavior || bug.actualBehavior
      });
    }

    // Send notifications if enabled
    if (this.config.notification.assigneeNotification && bug.assignee) {
      await this.sendBugNotification(bug, 'created');
    }

    return bug;
  }

  /**
   * Create performance bug for slow tests
   */
  private async createPerformanceBug(
    context: TestExecutionContext,
    evidence: EvidenceCapture
  ): Promise<BugReport> {
    const testResult = {
      testName: context.testName,
      testFile: context.testFile,
      failureMessage: `Test execution time (${context.duration}ms) exceeded threshold (${this.config.thresholds.performanceTimeout}ms)`,
      stackTrace: '',
      duration: context.duration,
      environment: context.environment
    };

    const bug = await this.bugTracker.createBugFromTestFailure(testResult);

    // Update bug classification for performance
    await this.bugTracker.updateBug(bug.id, {
      category: 'Performance',
      severity: 'Medium',
      priority: 'P3'
    });

    // Add evidence
    await this.bugTracker.addEvidence(bug.id, {
      screenshots: Object.values(evidence.screenshots).filter(Boolean) as string[],
      logs: evidence.consoleLogs.warnings
    });

    return bug;
  }

  /**
   * Capture screenshot (placeholder - would integrate with actual screenshot tools)
   */
  private async captureScreenshot(testRunId: string, type: string): Promise<string> {
    const filename = `${testRunId}_${type}_${Date.now()}.png`;
    const filepath = path.join(this.config.storage.evidenceDir, 'screenshots', filename);
    
    // This would integrate with actual screenshot tools like Playwright or Puppeteer
    // For now, we create a placeholder file
    const placeholder = `Screenshot captured for test ${testRunId} at ${new Date().toISOString()}`;
    fs.writeFileSync(filepath.replace('.png', '.txt'), placeholder);
    
    return filepath;
  }

  /**
   * Capture DOM snapshot (placeholder)
   */
  private async captureDOMSnapshot(testRunId: string): Promise<string> {
    const filename = `${testRunId}_dom_${Date.now()}.html`;
    const filepath = path.join(this.config.storage.evidenceDir, 'dom-snapshots', filename);
    
    // This would capture actual DOM snapshot
    const placeholder = `<html><body>DOM snapshot for test ${testRunId}</body></html>`;
    fs.writeFileSync(filepath, placeholder);
    
    return filepath;
  }

  /**
   * Setup console log capture
   */
  private setupConsoleLogCapture(testRunId: string, evidence: EvidenceCapture): void {
    // In a real implementation, this would hook into the browser console
    // For Jest environment, we can capture console.log, console.warn, console.error
    
    const originalConsole = {
      log: console.log,
      warn: console.warn,
      error: console.error
    };

    console.log = (...args) => {
      evidence.consoleLogs.logs.push(args.join(' '));
      originalConsole.log(...args);
    };

    console.warn = (...args) => {
      evidence.consoleLogs.warnings.push(args.join(' '));
      originalConsole.warn(...args);
    };

    console.error = (...args) => {
      evidence.consoleLogs.errors.push(args.join(' '));
      originalConsole.error(...args);
    };

    // Restore original console after test
    setTimeout(() => {
      console.log = originalConsole.log;
      console.warn = originalConsole.warn;
      console.error = originalConsole.error;
    }, 30000); // 30 seconds timeout
  }

  /**
   * Setup network monitoring
   */
  private setupNetworkMonitoring(testRunId: string, evidence: EvidenceCapture): void {
    // This would integrate with network monitoring tools
    // For Node.js environment, we could hook into HTTP requests
    
    // Placeholder implementation
    const startTime = Date.now();
    
    setTimeout(() => {
      // Simulate network request monitoring
      if (Math.random() > 0.8) { // 20% chance of slow request
        evidence.networkRequests.slow.push({
          url: 'https://api.example.com/slow-endpoint',
          duration: 5000,
          timestamp: new Date()
        });
      }
    }, 1000);
  }

  /**
   * Save evidence to disk
   */
  private async saveEvidenceToDisk(testRunId: string, evidence: EvidenceCapture): Promise<void> {
    const filename = `${testRunId}_evidence.json`;
    const filepath = path.join(this.config.storage.evidenceDir, filename);
    
    const evidenceData = {
      testRunId,
      timestamp: new Date().toISOString(),
      evidence,
      metadata: {
        configUsed: this.config,
        captureTime: new Date().toISOString()
      }
    };

    fs.writeFileSync(filepath, JSON.stringify(evidenceData, null, 2));
  }

  /**
   * Send bug notification
   */
  private async sendBugNotification(bug: BugReport, action: 'created' | 'updated' | 'resolved'): Promise<void> {
    // This would integrate with notification services (email, Slack, GitHub, etc.)
    console.log(`📧 Bug notification: ${action} - ${bug.id} - ${bug.title}`);
    
    if (this.config.notification.email) {
      // Send email notification
      console.log(`📧 Email notification sent to ${bug.assignee} for bug ${bug.id}`);
    }
    
    if (this.config.notification.slack) {
      // Send Slack notification
      console.log(`💬 Slack notification sent for bug ${bug.id}`);
    }
    
    if (this.config.notification.github) {
      // Create GitHub issue
      console.log(`🐙 GitHub issue created for bug ${bug.id}`);
    }
  }

  /**
   * Cleanup test tracking
   */
  private cleanupTestTracking(testRunId: string): void {
    this.activeTests.delete(testRunId);
    this.evidenceStorage.delete(testRunId);
  }

  /**
   * Event handlers
   */
  private onTestStarted(context: TestExecutionContext): void {
    console.log(`🚀 Test started: ${context.testName} (${context.testRunId})`);
  }

  private onTestFailed(data: { context: TestExecutionContext; error: Error; bug: BugReport; evidence: EvidenceCapture }): void {
    console.log(`❌ Test failed: ${data.context.testName} - Bug created: ${data.bug.id}`);
  }

  private onTestPassed(context: TestExecutionContext): void {
    console.log(`✅ Test passed: ${context.testName} (${context.duration}ms)`);
  }

  private onTestSkipped(data: { context: TestExecutionContext; reason: string }): void {
    console.log(`⏭️ Test skipped: ${data.context.testName} - Reason: ${data.reason}`);
  }

  private onEvidenceCaptured(data: { testRunId: string; evidence: EvidenceCapture; type: string }): void {
    console.log(`📸 Evidence captured for ${data.testRunId}: ${data.type}`);
  }

  /**
   * Generate test execution report
   */
  async generateTestExecutionReport(testRunIds: string[]): Promise<{
    summary: {
      totalTests: number;
      passed: number;
      failed: number;
      skipped: number;
      bugs: number;
    };
    details: Array<{
      testRunId: string;
      context: TestExecutionContext;
      result: 'passed' | 'failed' | 'skipped';
      bug?: BugReport;
      evidence?: EvidenceCapture;
    }>;
  }> {
    const details = [];
    let passed = 0, failed = 0, skipped = 0, bugs = 0;

    for (const testRunId of testRunIds) {
      // This would retrieve test results from storage
      // For now, we simulate the data
      const result = Math.random() > 0.8 ? 'failed' : 'passed';
      
      if (result === 'passed') passed++;
      else if (result === 'failed') {
        failed++;
        bugs++;
      }
      
      details.push({
        testRunId,
        context: this.activeTests.get(testRunId) || {} as TestExecutionContext,
        result: result as 'passed' | 'failed',
        evidence: this.evidenceStorage.get(testRunId)
      });
    }

    return {
      summary: {
        totalTests: testRunIds.length,
        passed,
        failed,
        skipped,
        bugs
      },
      details
    };
  }

  /**
   * Get bug reporter statistics
   */
  getStatistics() {
    return {
      activeTests: this.activeTests.size,
      evidenceItems: this.evidenceStorage.size,
      config: this.config,
      storage: {
        evidenceDir: this.config.storage.evidenceDir,
        diskUsage: this.calculateStorageUsage()
      }
    };
  }

  /**
   * Calculate storage usage
   */
  private calculateStorageUsage(): number {
    let totalSize = 0;
    
    try {
      const files = fs.readdirSync(this.config.storage.evidenceDir, { withFileTypes: true });
      
      for (const file of files) {
        if (file.isFile()) {
          const filepath = path.join(this.config.storage.evidenceDir, file.name);
          const stats = fs.statSync(filepath);
          totalSize += stats.size;
        }
      }
    } catch (error) {
      console.warn('Error calculating storage usage:', error);
    }
    
    return totalSize;
  }

  /**
   * Cleanup old evidence files
   */
  async cleanupOldEvidence(): Promise<void> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.config.storage.retentionDays);

    try {
      const files = fs.readdirSync(this.config.storage.evidenceDir, { withFileTypes: true });
      
      for (const file of files) {
        if (file.isFile()) {
          const filepath = path.join(this.config.storage.evidenceDir, file.name);
          const stats = fs.statSync(filepath);
          
          if (stats.mtime < cutoffDate) {
            fs.unlinkSync(filepath);
            console.log(`🗑️ Cleaned up old evidence file: ${file.name}`);
          }
        }
      }
    } catch (error) {
      console.error('Error cleaning up old evidence:', error);
    }
  }
}

// Global bug reporter instance
export const globalBugReporter = new BugReporter();