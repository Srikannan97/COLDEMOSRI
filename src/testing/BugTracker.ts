/**
 * Comprehensive Bug Tracking and Reporting System
 * Integrates with HeartConnect's existing test infrastructure
 */

import { EventEmitter } from 'events';

export interface BugReport {
  id: string;
  title: string;
  description: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  priority: 'P1' | 'P2' | 'P3' | 'P4';
  category: 'Security' | 'Performance' | 'UI/UX' | 'Integration' | 'Database' | 'Authentication' | 'Other';
  status: 'Open' | 'In Progress' | 'Testing' | 'Closed' | 'Reopened';
  assignee?: string;
  reporter: string;
  reproductionSteps: string[];
  expectedBehavior: string;
  actualBehavior: string;
  environment: {
    browser?: string;
    os?: string;
    version?: string;
    testEnvironment?: string;
  };
  evidence: {
    screenshots: string[];
    logs: string[];
    videos?: string[];
    networkTraces?: string[];
  };
  testData: {
    testFile?: string;
    testName?: string;
    failureMessage?: string;
    stackTrace?: string;
    duration?: number;
  };
  metadata: {
    createdAt: Date;
    updatedAt: Date;
    resolvedAt?: Date;
    tags: string[];
    relatedIssues: string[];
    testRunId?: string;
  };
}

export interface TestFailurePattern {
  pattern: string;
  count: number;
  firstSeen: Date;
  lastSeen: Date;
  affectedTests: string[];
  commonCause?: string;
  suggestedFix?: string;
}

export interface BugClassificationResult {
  category: BugReport['category'];
  severity: BugReport['severity'];
  priority: BugReport['priority'];
  confidence: number;
  reasoning: string[];
  suggestedAssignee?: string;
  estimatedFixTime?: string;
}

export class BugTracker extends EventEmitter {
  private bugs: Map<string, BugReport> = new Map();
  private failurePatterns: Map<string, TestFailurePattern> = new Map();
  private classificationRules: Map<string, (report: Partial<BugReport>) => BugClassificationResult> = new Map();
  
  constructor() {
    super();
    this.initializeClassificationRules();
    this.setupEventHandlers();
  }

  /**
   * Initialize bug classification rules based on common patterns
   */
  private initializeClassificationRules() {
    // Security-related classification
    this.classificationRules.set('security', (report) => {
      const securityKeywords = ['auth', 'password', 'token', 'sql injection', 'xss', 'csrf', 'privilege'];
      const hasSecurityKeyword = securityKeywords.some(keyword => 
        report.description?.toLowerCase().includes(keyword) ||
        report.title?.toLowerCase().includes(keyword) ||
        report.testData?.failureMessage?.toLowerCase().includes(keyword)
      );

      if (hasSecurityKeyword) {
        return {
          category: 'Security',
          severity: 'Critical',
          priority: 'P1',
          confidence: 0.9,
          reasoning: ['Security-related keywords detected'],
          suggestedAssignee: 'security-team',
          estimatedFixTime: '1-2 days'
        };
      }

      return { category: 'Other', severity: 'Low', priority: 'P4', confidence: 0.1, reasoning: [] };
    });

    // Performance-related classification
    this.classificationRules.set('performance', (report) => {
      const performanceKeywords = ['timeout', 'slow', 'memory', 'cpu', 'load', 'response time'];
      const hasPerformanceKeyword = performanceKeywords.some(keyword => 
        report.description?.toLowerCase().includes(keyword) ||
        report.title?.toLowerCase().includes(keyword)
      );

      const isSlowTest = (report.testData?.duration || 0) > 10000; // > 10 seconds

      if (hasPerformanceKeyword || isSlowTest) {
        return {
          category: 'Performance',
          severity: isSlowTest ? 'High' : 'Medium',
          priority: isSlowTest ? 'P2' : 'P3',
          confidence: 0.8,
          reasoning: isSlowTest ? ['Test execution time exceeds threshold'] : ['Performance keywords detected'],
          suggestedAssignee: 'performance-team',
          estimatedFixTime: '2-3 days'
        };
      }

      return { category: 'Other', severity: 'Low', priority: 'P4', confidence: 0.1, reasoning: [] };
    });

    // Database-related classification
    this.classificationRules.set('database', (report) => {
      const dbKeywords = ['database', 'sql', 'query', 'connection', 'migration', 'schema', 'supabase'];
      const hasDbKeyword = dbKeywords.some(keyword => 
        report.description?.toLowerCase().includes(keyword) ||
        report.title?.toLowerCase().includes(keyword) ||
        report.testData?.testFile?.includes('database')
      );

      if (hasDbKeyword) {
        return {
          category: 'Database',
          severity: 'High',
          priority: 'P2',
          confidence: 0.85,
          reasoning: ['Database-related keywords or test file detected'],
          suggestedAssignee: 'backend-team',
          estimatedFixTime: '1-2 days'
        };
      }

      return { category: 'Other', severity: 'Low', priority: 'P4', confidence: 0.1, reasoning: [] };
    });

    // UI/UX classification
    this.classificationRules.set('ui', (report) => {
      const uiKeywords = ['ui', 'component', 'rendering', 'display', 'css', 'responsive', 'mobile', 'accessibility'];
      const hasUiKeyword = uiKeywords.some(keyword => 
        report.description?.toLowerCase().includes(keyword) ||
        report.title?.toLowerCase().includes(keyword) ||
        report.testData?.testFile?.includes('component')
      );

      if (hasUiKeyword) {
        return {
          category: 'UI/UX',
          severity: 'Medium',
          priority: 'P3',
          confidence: 0.7,
          reasoning: ['UI/UX-related keywords or component test detected'],
          suggestedAssignee: 'frontend-team',
          estimatedFixTime: '1-3 days'
        };
      }

      return { category: 'Other', severity: 'Low', priority: 'P4', confidence: 0.1, reasoning: [] };
    });

    // Authentication classification
    this.classificationRules.set('auth', (report) => {
      const authKeywords = ['auth', 'login', 'signup', 'session', 'user', 'profile', 'registration'];
      const hasAuthKeyword = authKeywords.some(keyword => 
        report.description?.toLowerCase().includes(keyword) ||
        report.title?.toLowerCase().includes(keyword) ||
        report.testData?.testFile?.includes('auth')
      );

      if (hasAuthKeyword) {
        return {
          category: 'Authentication',
          severity: 'High',
          priority: 'P2',
          confidence: 0.8,
          reasoning: ['Authentication-related keywords or test file detected'],
          suggestedAssignee: 'auth-team',
          estimatedFixTime: '1-2 days'
        };
      }

      return { category: 'Other', severity: 'Low', priority: 'P4', confidence: 0.1, reasoning: [] };
    });
  }

  /**
   * Setup event handlers for bug lifecycle
   */
  private setupEventHandlers() {
    this.on('bugCreated', (bug: BugReport) => {
      console.log(`🐛 New bug created: ${bug.id} - ${bug.title}`);
      this.analyzeFailurePattern(bug);
    });

    this.on('bugUpdated', (bug: BugReport) => {
      console.log(`📝 Bug updated: ${bug.id} - Status: ${bug.status}`);
    });

    this.on('bugResolved', (bug: BugReport) => {
      console.log(`✅ Bug resolved: ${bug.id} - ${bug.title}`);
      this.trackResolutionMetrics(bug);
    });
  }

  /**
   * Create a new bug report from test failure
   */
  async createBugFromTestFailure(testResult: {
    testName: string;
    testFile: string;
    failureMessage: string;
    stackTrace?: string;
    duration?: number;
    environment?: any;
  }): Promise<BugReport> {
    const bugId = this.generateBugId();
    const title = this.extractBugTitle(testResult.testName, testResult.failureMessage);
    const description = this.generateBugDescription(testResult);
    
    // Classify the bug automatically
    const classification = await this.classifyBug({
      title,
      description,
      testData: testResult
    });

    const bug: BugReport = {
      id: bugId,
      title,
      description,
      severity: classification.severity,
      priority: classification.priority,
      category: classification.category,
      status: 'Open',
      assignee: classification.suggestedAssignee,
      reporter: 'automated-test-system',
      reproductionSteps: this.generateReproductionSteps(testResult),
      expectedBehavior: 'Test should pass without errors',
      actualBehavior: testResult.failureMessage,
      environment: {
        testEnvironment: process.env.NODE_ENV || 'test',
        version: process.env.npm_package_version,
        ...testResult.environment
      },
      evidence: {
        screenshots: [],
        logs: [testResult.failureMessage, testResult.stackTrace || ''].filter(Boolean)
      },
      testData: {
        testFile: testResult.testFile,
        testName: testResult.testName,
        failureMessage: testResult.failureMessage,
        stackTrace: testResult.stackTrace,
        duration: testResult.duration
      },
      metadata: {
        createdAt: new Date(),
        updatedAt: new Date(),
        tags: this.generateTags(testResult, classification),
        relatedIssues: [],
        testRunId: process.env.TEST_RUN_ID
      }
    };

    this.bugs.set(bugId, bug);
    this.emit('bugCreated', bug);
    
    return bug;
  }

  /**
   * Classify a bug automatically using ML-like rules
   */
  async classifyBug(report: Partial<BugReport>): Promise<BugClassificationResult> {
    const classifications: BugClassificationResult[] = [];
    
    for (const [name, rule] of this.classificationRules) {
      const result = rule(report);
      if (result.confidence > 0.5) {
        classifications.push(result);
      }
    }

    // Return the classification with highest confidence
    if (classifications.length > 0) {
      return classifications.sort((a, b) => b.confidence - a.confidence)[0];
    }

    // Default classification
    return {
      category: 'Other',
      severity: 'Medium',
      priority: 'P3',
      confidence: 0.5,
      reasoning: ['Default classification - manual review needed'],
      estimatedFixTime: '2-5 days'
    };
  }

  /**
   * Update an existing bug report
   */
  async updateBug(bugId: string, updates: Partial<BugReport>): Promise<BugReport | null> {
    const bug = this.bugs.get(bugId);
    if (!bug) {
      throw new Error(`Bug not found: ${bugId}`);
    }

    const updatedBug = {
      ...bug,
      ...updates,
      metadata: {
        ...bug.metadata,
        updatedAt: new Date()
      }
    };

    // Check if bug is being resolved
    if (updates.status === 'Closed' && bug.status !== 'Closed') {
      updatedBug.metadata.resolvedAt = new Date();
      this.emit('bugResolved', updatedBug);
    }

    this.bugs.set(bugId, updatedBug);
    this.emit('bugUpdated', updatedBug);
    
    return updatedBug;
  }

  /**
   * Add evidence to a bug report
   */
  async addEvidence(bugId: string, evidence: {
    screenshots?: string[];
    logs?: string[];
    videos?: string[];
    networkTraces?: string[];
  }): Promise<BugReport | null> {
    const bug = this.bugs.get(bugId);
    if (!bug) {
      throw new Error(`Bug not found: ${bugId}`);
    }

    const updatedBug = {
      ...bug,
      evidence: {
        screenshots: [...(bug.evidence.screenshots || []), ...(evidence.screenshots || [])],
        logs: [...(bug.evidence.logs || []), ...(evidence.logs || [])],
        videos: [...(bug.evidence.videos || []), ...(evidence.videos || [])],
        networkTraces: [...(bug.evidence.networkTraces || []), ...(evidence.networkTraces || [])]
      },
      metadata: {
        ...bug.metadata,
        updatedAt: new Date()
      }
    };

    this.bugs.set(bugId, updatedBug);
    this.emit('bugUpdated', updatedBug);
    
    return updatedBug;
  }

  /**
   * Get bugs by various filters
   */
  getBugs(filters?: {
    status?: BugReport['status'][];
    severity?: BugReport['severity'][];
    category?: BugReport['category'][];
    assignee?: string;
    reporter?: string;
    tags?: string[];
    dateRange?: { start: Date; end: Date };
  }): BugReport[] {
    let bugs = Array.from(this.bugs.values());

    if (filters) {
      if (filters.status) {
        bugs = bugs.filter(bug => filters.status!.includes(bug.status));
      }
      if (filters.severity) {
        bugs = bugs.filter(bug => filters.severity!.includes(bug.severity));
      }
      if (filters.category) {
        bugs = bugs.filter(bug => filters.category!.includes(bug.category));
      }
      if (filters.assignee) {
        bugs = bugs.filter(bug => bug.assignee === filters.assignee);
      }
      if (filters.reporter) {
        bugs = bugs.filter(bug => bug.reporter === filters.reporter);
      }
      if (filters.tags && filters.tags.length > 0) {
        bugs = bugs.filter(bug => 
          filters.tags!.some(tag => bug.metadata.tags.includes(tag))
        );
      }
      if (filters.dateRange) {
        bugs = bugs.filter(bug => 
          bug.metadata.createdAt >= filters.dateRange!.start &&
          bug.metadata.createdAt <= filters.dateRange!.end
        );
      }
    }

    return bugs.sort((a, b) => {
      // Sort by priority first, then by creation date
      const priorityOrder = { P1: 4, P2: 3, P3: 2, P4: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      
      return b.metadata.createdAt.getTime() - a.metadata.createdAt.getTime();
    });
  }

  /**
   * Analyze failure patterns to identify recurring issues
   */
  private analyzeFailurePattern(bug: BugReport) {
    if (!bug.testData?.failureMessage) return;

    const pattern = this.extractFailurePattern(bug.testData.failureMessage);
    const existing = this.failurePatterns.get(pattern);

    if (existing) {
      existing.count++;
      existing.lastSeen = new Date();
      existing.affectedTests.push(bug.testData.testName || 'unknown');
    } else {
      this.failurePatterns.set(pattern, {
        pattern,
        count: 1,
        firstSeen: new Date(),
        lastSeen: new Date(),
        affectedTests: [bug.testData.testName || 'unknown'],
        commonCause: this.suggestCommonCause(pattern),
        suggestedFix: this.suggestFix(pattern)
      });
    }
  }

  /**
   * Extract failure pattern from error message
   */
  private extractFailurePattern(errorMessage: string): string {
    // Common patterns
    if (errorMessage.includes('expect(received).toBe(expected)')) return 'Equality Assertion Failed';
    if (errorMessage.includes('Cannot read property')) return 'Property Access Error';
    if (errorMessage.includes('timeout')) return 'Timeout Error';
    if (errorMessage.includes('import.meta')) return 'ES Module Import Error';
    if (errorMessage.includes('SyntaxError')) return 'Syntax Error';
    if (errorMessage.includes('ReferenceError')) return 'Reference Error';
    if (errorMessage.includes('TypeError')) return 'Type Error';
    if (errorMessage.includes('Network Error')) return 'Network Error';
    if (errorMessage.includes('Database')) return 'Database Error';
    
    return 'Other Error';
  }

  /**
   * Suggest common cause for failure pattern
   */
  private suggestCommonCause(pattern: string): string {
    const causes: Record<string, string> = {
      'Equality Assertion Failed': 'Data mismatch or incorrect test expectations',
      'Property Access Error': 'Null/undefined object or missing property',
      'Timeout Error': 'Slow operation or infinite loop',
      'ES Module Import Error': 'Import/export configuration issue',
      'Syntax Error': 'Code syntax issue or compilation error',
      'Reference Error': 'Variable not declared or out of scope',
      'Type Error': 'Incorrect data type usage',
      'Network Error': 'API connectivity or configuration issue',
      'Database Error': 'Database connectivity or query issue'
    };
    
    return causes[pattern] || 'Unknown cause - requires investigation';
  }

  /**
   * Suggest fix for failure pattern
   */
  private suggestFix(pattern: string): string {
    const fixes: Record<string, string> = {
      'Equality Assertion Failed': 'Review expected vs actual values, update test data or implementation',
      'Property Access Error': 'Add null checks or ensure object initialization',
      'Timeout Error': 'Increase timeout value or optimize operation performance',
      'ES Module Import Error': 'Check jest.config.js moduleNameMapper and transformIgnorePatterns',
      'Syntax Error': 'Fix syntax issues in source code',
      'Reference Error': 'Declare variables or check scope',
      'Type Error': 'Add type checking or correct data types',
      'Network Error': 'Check API configuration and connectivity',
      'Database Error': 'Verify database connection and query syntax'
    };
    
    return fixes[pattern] || 'Manual investigation required';
  }

  /**
   * Generate reproduction steps from test failure
   */
  private generateReproductionSteps(testResult: any): string[] {
    const steps = [
      'Run the test suite',
      `Execute test: ${testResult.testName}`,
      `File: ${testResult.testFile}`
    ];

    if (testResult.environment) {
      steps.push(`Environment: ${JSON.stringify(testResult.environment)}`);
    }

    steps.push('Observe the failure');
    
    return steps;
  }

  /**
   * Generate tags for bug categorization
   */
  private generateTags(testResult: any, classification: BugClassificationResult): string[] {
    const tags = [
      classification.category.toLowerCase(),
      classification.severity.toLowerCase(),
      'automated'
    ];

    if (testResult.testFile) {
      const fileBasedTags = testResult.testFile.split('/').slice(-2); // Last 2 path segments
      tags.push(...fileBasedTags.map((tag: string) => tag.replace('.test.ts', '').replace('.spec.ts', '')));
    }

    return [...new Set(tags)]; // Remove duplicates
  }

  /**
   * Generate bug title from test name and failure
   */
  private extractBugTitle(testName: string, failureMessage: string): string {
    const pattern = this.extractFailurePattern(failureMessage);
    return `${pattern}: ${testName}`;
  }

  /**
   * Generate bug description from test data
   */
  private generateBugDescription(testResult: any): string {
    return `
Test Failure Report:

Test Name: ${testResult.testName}
Test File: ${testResult.testFile}
Duration: ${testResult.duration}ms

Failure Message:
${testResult.failureMessage}

${testResult.stackTrace ? `Stack Trace:\n${testResult.stackTrace}` : ''}

This bug was automatically generated from a test failure.
Please review and update with additional context as needed.
    `.trim();
  }

  /**
   * Generate unique bug ID
   */
  private generateBugId(): string {
    return `BUG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Track resolution metrics for reporting
   */
  private trackResolutionMetrics(bug: BugReport) {
    if (bug.metadata.resolvedAt && bug.metadata.createdAt) {
      const resolutionTime = bug.metadata.resolvedAt.getTime() - bug.metadata.createdAt.getTime();
      console.log(`📊 Bug ${bug.id} resolved in ${Math.round(resolutionTime / (1000 * 60 * 60))} hours`);
    }
  }

  /**
   * Get failure patterns for analysis
   */
  getFailurePatterns(): TestFailurePattern[] {
    return Array.from(this.failurePatterns.values())
      .sort((a, b) => b.count - a.count);
  }

  /**
   * Get bug statistics
   */
  getStatistics() {
    const bugs = Array.from(this.bugs.values());
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    return {
      total: bugs.length,
      open: bugs.filter(b => ['Open', 'In Progress', 'Testing'].includes(b.status)).length,
      closed: bugs.filter(b => b.status === 'Closed').length,
      bySewerity: {
        critical: bugs.filter(b => b.severity === 'Critical').length,
        high: bugs.filter(b => b.severity === 'High').length,
        medium: bugs.filter(b => b.severity === 'Medium').length,
        low: bugs.filter(b => b.severity === 'Low').length
      },
      byCategory: this.groupByCategory(bugs),
      recentActivity: {
        last24Hours: bugs.filter(b => b.metadata.createdAt >= twentyFourHoursAgo).length,
        lastWeek: bugs.filter(b => b.metadata.createdAt >= sevenDaysAgo).length
      },
      patterns: this.getFailurePatterns().slice(0, 10)
    };
  }

  /**
   * Group bugs by category for statistics
   */
  private groupByCategory(bugs: BugReport[]) {
    return bugs.reduce((acc, bug) => {
      acc[bug.category] = (acc[bug.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  /**
   * Export bugs to various formats
   */
  exportBugs(format: 'json' | 'csv' | 'html' = 'json'): string {
    const bugs = this.getBugs();
    
    switch (format) {
      case 'json':
        return JSON.stringify(bugs, null, 2);
      case 'csv':
        return this.exportToCSV(bugs);
      case 'html':
        return this.exportToHTML(bugs);
      default:
        return JSON.stringify(bugs, null, 2);
    }
  }

  /**
   * Export bugs to CSV format
   */
  private exportToCSV(bugs: BugReport[]): string {
    const headers = ['ID', 'Title', 'Severity', 'Priority', 'Category', 'Status', 'Assignee', 'Created', 'Test File'];
    const rows = bugs.map(bug => [
      bug.id,
      `"${bug.title.replace(/"/g, '""')}"`,
      bug.severity,
      bug.priority,
      bug.category,
      bug.status,
      bug.assignee || '',
      bug.metadata.createdAt.toISOString(),
      bug.testData.testFile || ''
    ]);
    
    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  }

  /**
   * Export bugs to HTML format
   */
  private exportToHTML(bugs: BugReport[]): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <title>Bug Report Export</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #f2f2f2; }
    .critical { background-color: #ffebee; }
    .high { background-color: #fff3e0; }
    .medium { background-color: #f3e5f5; }
    .low { background-color: #e8f5e8; }
  </style>
</head>
<body>
  <h1>Bug Report Export</h1>
  <p>Generated: ${new Date().toLocaleString()}</p>
  <p>Total Bugs: ${bugs.length}</p>
  
  <table>
    <thead>
      <tr>
        <th>ID</th>
        <th>Title</th>
        <th>Severity</th>
        <th>Status</th>
        <th>Category</th>
        <th>Assignee</th>
        <th>Created</th>
      </tr>
    </thead>
    <tbody>
      ${bugs.map(bug => `
        <tr class="${bug.severity.toLowerCase()}">
          <td>${bug.id}</td>
          <td>${bug.title}</td>
          <td>${bug.severity}</td>
          <td>${bug.status}</td>
          <td>${bug.category}</td>
          <td>${bug.assignee || 'Unassigned'}</td>
          <td>${bug.metadata.createdAt.toLocaleDateString()}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>
</body>
</html>
    `;
  }
}

// Global bug tracker instance
export const globalBugTracker = new BugTracker();