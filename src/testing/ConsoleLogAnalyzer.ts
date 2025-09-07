/**
 * Console Log Analysis Engine
 * Analyzes console logs for patterns, issues, and actionable insights
 */

import { BugReport, globalBugTracker } from './BugTracker';
import { globalRealtimeDashboard } from './RealtimeDashboard';
import { EventEmitter } from 'events';
import * as fs from 'fs';
import * as path from 'path';

export interface LogEntry {
  id: string;
  timestamp: Date;
  level: 'error' | 'warn' | 'info' | 'debug' | 'log';
  message: string;
  source?: string;
  stackTrace?: string;
  context: {
    testFile?: string;
    testName?: string;
    testRunId?: string;
    userId?: string;
    sessionId?: string;
    url?: string;
    userAgent?: string;
  };
  metadata: {
    lineNumber?: number;
    columnNumber?: number;
    filename?: string;
    category?: string;
    component?: string;
  };
}

export interface LogPattern {
  id: string;
  name: string;
  pattern: RegExp;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'error' | 'performance' | 'security' | 'deprecation' | 'network' | 'ui' | 'business_logic';
  description: string;
  impact: string;
  suggestedAction: string;
  autoCreateBug: boolean;
  matchCount: number;
  lastMatch: Date | null;
  examples: string[];
}

export interface LogAnalysis {
  id: string;
  timestamp: Date;
  period: {
    start: Date;
    end: Date;
  };
  summary: {
    totalLogs: number;
    errorCount: number;
    warningCount: number;
    infoCount: number;
    debugCount: number;
    uniqueMessages: number;
    topErrors: Array<{
      message: string;
      count: number;
      severity: string;
    }>;
  };
  patterns: {
    detected: LogPattern[];
    newPatterns: LogPattern[];
    trendingPatterns: LogPattern[];
  };
  insights: {
    errorTrends: Array<{
      hour: number;
      errorCount: number;
    }>;
    componentErrors: Record<string, number>;
    userImpact: {
      affectedUsers: number;
      affectedSessions: number;
      criticalErrors: number;
    };
    performanceIssues: Array<{
      component: string;
      issue: string;
      frequency: number;
    }>;
  };
  recommendations: Array<{
    priority: 'low' | 'medium' | 'high' | 'critical';
    title: string;
    description: string;
    action: string;
    estimatedImpact: string;
  }>;
  bugsCreated: string[];
  alertsTriggered: string[];
}

export interface LogFilter {
  levels?: LogEntry['level'][];
  dateRange?: {
    start: Date;
    end: Date;
  };
  sources?: string[];
  testFiles?: string[];
  categories?: string[];
  searchText?: string;
  severity?: LogPattern['severity'][];
}

export class ConsoleLogAnalyzer extends EventEmitter {
  private logs: LogEntry[] = [];
  private patterns: Map<string, LogPattern> = new Map();
  private analyses: LogAnalysis[] = [];
  private config: {
    maxLogRetention: number; // hours
    analysisInterval: number; // minutes
    alertThresholds: {
      errorRate: number; // errors per minute
      newPatternThreshold: number;
      criticalPatternThreshold: number;
    };
    autoCleanup: boolean;
  };
  private analysisTimer?: NodeJS.Timeout;
  private isAnalyzing: boolean = false;

  constructor() {
    super();
    
    this.config = {
      maxLogRetention: 24, // 24 hours
      analysisInterval: 5, // 5 minutes
      alertThresholds: {
        errorRate: 10, // 10 errors per minute
        newPatternThreshold: 3,
        criticalPatternThreshold: 1
      },
      autoCleanup: true
    };

    this.initializePatterns();
    this.startPeriodicAnalysis();
  }

  /**
   * Initialize predefined log patterns for common issues
   */
  private initializePatterns() {
    const patterns: Omit<LogPattern, 'id' | 'matchCount' | 'lastMatch' | 'examples'>[] = [
      {
        name: 'JavaScript Runtime Error',
        pattern: /TypeError:|ReferenceError:|SyntaxError:|RangeError:/i,
        severity: 'high',
        category: 'error',
        description: 'JavaScript runtime error that could break functionality',
        impact: 'May cause application features to malfunction or crash',
        suggestedAction: 'Fix the underlying code issue causing the runtime error',
        autoCreateBug: true
      },
      {
        name: 'Network Request Failed',
        pattern: /Failed to fetch|NetworkError|ERR_NETWORK|ERR_CONNECTION/i,
        severity: 'high',
        category: 'network',
        description: 'Network request failure indicating connectivity issues',
        impact: 'Users may experience failed API calls or data loading issues',
        suggestedAction: 'Check network connectivity, API endpoints, and error handling',
        autoCreateBug: true
      },
      {
        name: 'Authentication Error',
        pattern: /Unauthorized|401|403|Authentication failed|Invalid token/i,
        severity: 'critical',
        category: 'security',
        description: 'Authentication or authorization failure',
        impact: 'Users may be unable to access protected resources',
        suggestedAction: 'Review authentication flow and token management',
        autoCreateBug: true
      },
      {
        name: 'Database Connection Error',
        pattern: /Connection refused|Database.*error|SQL.*error|Query failed/i,
        severity: 'critical',
        category: 'error',
        description: 'Database connectivity or query execution error',
        impact: 'Data operations may fail, affecting core functionality',
        suggestedAction: 'Check database connectivity and query syntax',
        autoCreateBug: true
      },
      {
        name: 'Performance Warning',
        pattern: /slow|timeout|performance|took.*ms|exceeded.*limit/i,
        severity: 'medium',
        category: 'performance',
        description: 'Performance-related warning indicating potential bottlenecks',
        impact: 'May cause slow user experience or timeouts',
        suggestedAction: 'Optimize the slow operation or increase timeout limits',
        autoCreateBug: false
      },
      {
        name: 'Deprecated API Usage',
        pattern: /deprecated|will be removed|legacy/i,
        severity: 'low',
        category: 'deprecation',
        description: 'Usage of deprecated APIs or features',
        impact: 'Code may break in future versions',
        suggestedAction: 'Update to use current APIs and remove deprecated calls',
        autoCreateBug: false
      },
      {
        name: 'React Component Error',
        pattern: /React.*error|Component.*error|Render.*error|Hook.*error/i,
        severity: 'high',
        category: 'ui',
        description: 'React component rendering or hook usage error',
        impact: 'UI components may not render correctly or cause crashes',
        suggestedAction: 'Fix React component implementation or hook usage',
        autoCreateBug: true
      },
      {
        name: 'Memory Leak Warning',
        pattern: /memory leak|heap.*exceeded|out of memory|memory usage/i,
        severity: 'high',
        category: 'performance',
        description: 'Potential memory leak or high memory usage',
        impact: 'May cause application slowdown or crashes',
        suggestedAction: 'Profile memory usage and fix memory leaks',
        autoCreateBug: true
      },
      {
        name: 'Security Vulnerability',
        pattern: /XSS|CSRF|injection|vulnerability|security.*warning/i,
        severity: 'critical',
        category: 'security',
        description: 'Potential security vulnerability detected',
        impact: 'May expose application to security attacks',
        suggestedAction: 'Address security vulnerability immediately',
        autoCreateBug: true
      },
      {
        name: 'Test Failure Pattern',
        pattern: /Test.*failed|Assertion.*failed|Expected.*but.*received/i,
        severity: 'medium',
        category: 'error',
        description: 'Test execution failure',
        impact: 'Indicates potential code quality issues',
        suggestedAction: 'Fix failing tests and underlying code issues',
        autoCreateBug: true
      }
    ];

    patterns.forEach((pattern, index) => {
      const logPattern: LogPattern = {
        id: `pattern_${index + 1}`,
        ...pattern,
        matchCount: 0,
        lastMatch: null,
        examples: []
      };
      
      this.patterns.set(logPattern.id, logPattern);
    });

    console.log(`✅ Initialized ${patterns.length} log analysis patterns`);
  }

  /**
   * Add a log entry for analysis
   */
  addLogEntry(entry: Omit<LogEntry, 'id' | 'timestamp'>): LogEntry {
    const logEntry: LogEntry = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      ...entry
    };

    this.logs.push(logEntry);
    
    // Immediate pattern matching for critical issues
    this.analyzeLogEntryImmediate(logEntry);
    
    // Cleanup old logs if needed
    if (this.config.autoCleanup) {
      this.cleanupOldLogs();
    }

    this.emit('logEntryAdded', logEntry);
    return logEntry;
  }

  /**
   * Capture console output and convert to log entries
   */
  captureConsoleOutput(): void {
    const originalConsole = {
      log: console.log,
      warn: console.warn,
      error: console.error,
      info: console.info,
      debug: console.debug
    };

    // Override console methods
    console.error = (...args) => {
      this.addLogEntry({
        level: 'error',
        message: args.join(' '),
        source: 'console',
        context: this.getCurrentContext()
      });
      originalConsole.error(...args);
    };

    console.warn = (...args) => {
      this.addLogEntry({
        level: 'warn',
        message: args.join(' '),
        source: 'console',
        context: this.getCurrentContext()
      });
      originalConsole.warn(...args);
    };

    console.log = (...args) => {
      this.addLogEntry({
        level: 'log',
        message: args.join(' '),
        source: 'console',
        context: this.getCurrentContext()
      });
      originalConsole.log(...args);
    };

    console.info = (...args) => {
      this.addLogEntry({
        level: 'info',
        message: args.join(' '),
        source: 'console',
        context: this.getCurrentContext()
      });
      originalConsole.info(...args);
    };

    console.debug = (...args) => {
      this.addLogEntry({
        level: 'debug',
        message: args.join(' '),
        source: 'console',
        context: this.getCurrentContext()
      });
      originalConsole.debug(...args);
    };

    console.log('✅ Console output capture enabled');

    // Store original console methods for restoration
    (globalThis as any)._originalConsole = originalConsole;
  }

  /**
   * Restore original console methods
   */
  restoreConsoleOutput(): void {
    const originalConsole = (globalThis as any)._originalConsole;
    if (originalConsole) {
      console.log = originalConsole.log;
      console.warn = originalConsole.warn;
      console.error = originalConsole.error;
      console.info = originalConsole.info;
      console.debug = originalConsole.debug;
      
      console.log('✅ Console output capture disabled');
    }
  }

  /**
   * Get current context for log entries
   */
  private getCurrentContext(): LogEntry['context'] {
    // This would integrate with the current test execution context
    // For now, we return basic context
    return {
      sessionId: process.env.SESSION_ID,
      testRunId: process.env.CURRENT_TEST_RUN_ID
    };
  }

  /**
   * Immediate analysis of critical log entries
   */
  private analyzeLogEntryImmediate(entry: LogEntry): void {
    // Check for critical patterns
    for (const pattern of this.patterns.values()) {
      if (pattern.pattern.test(entry.message)) {
        pattern.matchCount++;
        pattern.lastMatch = entry.timestamp;
        
        // Add example if we don't have enough
        if (pattern.examples.length < 5) {
          pattern.examples.push(entry.message);
        }

        // Create bug automatically if configured
        if (pattern.autoCreateBug && pattern.severity === 'critical') {
          this.createBugFromPattern(entry, pattern);
        }

        // Trigger immediate alert for critical issues
        if (pattern.severity === 'critical') {
          this.triggerCriticalAlert(entry, pattern);
        }
      }
    }
  }

  /**
   * Perform comprehensive log analysis
   */
  async performAnalysis(period?: { start: Date; end: Date }): Promise<LogAnalysis> {
    if (this.isAnalyzing) {
      console.warn('Analysis already in progress');
      return this.analyses[this.analyses.length - 1];
    }

    this.isAnalyzing = true;
    const analysisId = `analysis_${Date.now()}`;
    const timestamp = new Date();
    
    console.log(`📊 Starting log analysis: ${analysisId}`);

    try {
      // Determine analysis period
      const analysisPeriod = period || {
        start: new Date(Date.now() - 60 * 60 * 1000), // Last hour
        end: new Date()
      };

      // Filter logs for the analysis period
      const periodLogs = this.logs.filter(log => 
        log.timestamp >= analysisPeriod.start && log.timestamp <= analysisPeriod.end
      );

      // Analyze patterns
      const detectedPatterns = this.analyzePatterns(periodLogs);
      const newPatterns = this.detectNewPatterns(periodLogs);
      const trendingPatterns = this.findTrendingPatterns(periodLogs);

      // Generate summary
      const summary = this.generateSummary(periodLogs);

      // Generate insights
      const insights = this.generateInsights(periodLogs, detectedPatterns);

      // Generate recommendations
      const recommendations = this.generateRecommendations(summary, insights, detectedPatterns);

      // Check for bug creation
      const bugsCreated = await this.processBugCreation(periodLogs, detectedPatterns);

      // Check for alerts
      const alertsTriggered = this.processAlerts(summary, insights);

      const analysis: LogAnalysis = {
        id: analysisId,
        timestamp,
        period: analysisPeriod,
        summary,
        patterns: {
          detected: detectedPatterns,
          newPatterns,
          trendingPatterns
        },
        insights,
        recommendations,
        bugsCreated,
        alertsTriggered
      };

      this.analyses.push(analysis);
      
      // Keep only last 10 analyses
      if (this.analyses.length > 10) {
        this.analyses = this.analyses.slice(-10);
      }

      this.emit('analysisCompleted', analysis);
      console.log(`✅ Log analysis completed: ${analysisId}`);
      
      return analysis;

    } finally {
      this.isAnalyzing = false;
    }
  }

  /**
   * Analyze patterns in log entries
   */
  private analyzePatterns(logs: LogEntry[]): LogPattern[] {
    const detectedPatterns: LogPattern[] = [];

    for (const pattern of this.patterns.values()) {
      const matches = logs.filter(log => pattern.pattern.test(log.message));
      
      if (matches.length > 0) {
        const updatedPattern = {
          ...pattern,
          matchCount: pattern.matchCount + matches.length,
          lastMatch: matches[matches.length - 1].timestamp
        };
        
        // Update examples
        matches.forEach(match => {
          if (updatedPattern.examples.length < 5 && 
              !updatedPattern.examples.includes(match.message)) {
            updatedPattern.examples.push(match.message);
          }
        });

        detectedPatterns.push(updatedPattern);
        this.patterns.set(pattern.id, updatedPattern);
      }
    }

    return detectedPatterns.sort((a, b) => b.matchCount - a.matchCount);
  }

  /**
   * Detect new patterns from logs
   */
  private detectNewPatterns(logs: LogEntry[]): LogPattern[] {
    // Group similar error messages to detect new patterns
    const errorGroups = new Map<string, LogEntry[]>();
    
    logs.filter(log => log.level === 'error').forEach(log => {
      // Normalize error message to group similar errors
      const normalized = this.normalizeErrorMessage(log.message);
      
      if (!errorGroups.has(normalized)) {
        errorGroups.set(normalized, []);
      }
      errorGroups.get(normalized)!.push(log);
    });

    const newPatterns: LogPattern[] = [];

    for (const [normalized, group] of errorGroups) {
      if (group.length >= this.config.alertThresholds.newPatternThreshold) {
        // Check if this is truly a new pattern
        const isNew = !Array.from(this.patterns.values()).some(pattern => 
          pattern.pattern.test(group[0].message)
        );

        if (isNew) {
          const newPattern: LogPattern = {
            id: `new_pattern_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
            name: `New Pattern: ${normalized.substring(0, 50)}...`,
            pattern: new RegExp(this.escapeRegExp(normalized), 'i'),
            severity: 'medium',
            category: 'error',
            description: `Newly detected error pattern with ${group.length} occurrences`,
            impact: 'Potential new issue affecting user experience',
            suggestedAction: 'Investigate this new error pattern and determine root cause',
            autoCreateBug: true,
            matchCount: group.length,
            lastMatch: group[group.length - 1].timestamp,
            examples: group.slice(0, 3).map(log => log.message)
          };

          newPatterns.push(newPattern);
          this.patterns.set(newPattern.id, newPattern);
        }
      }
    }

    return newPatterns;
  }

  /**
   * Find trending patterns
   */
  private findTrendingPatterns(logs: LogEntry[]): LogPattern[] {
    const recentThreshold = new Date(Date.now() - 30 * 60 * 1000); // Last 30 minutes
    const trendingPatterns: LogPattern[] = [];

    for (const pattern of this.patterns.values()) {
      const recentMatches = logs.filter(log => 
        log.timestamp >= recentThreshold && pattern.pattern.test(log.message)
      );

      // Consider trending if recent activity is significantly higher than average
      if (recentMatches.length > 3 && pattern.lastMatch && pattern.lastMatch >= recentThreshold) {
        trendingPatterns.push(pattern);
      }
    }

    return trendingPatterns.sort((a, b) => b.matchCount - a.matchCount);
  }

  /**
   * Generate summary statistics
   */
  private generateSummary(logs: LogEntry[]) {
    const errorLogs = logs.filter(log => log.level === 'error');
    const warningLogs = logs.filter(log => log.level === 'warn');
    const infoLogs = logs.filter(log => log.level === 'info');
    const debugLogs = logs.filter(log => log.level === 'debug');

    // Count unique messages
    const uniqueMessages = new Set(logs.map(log => log.message)).size;

    // Get top errors
    const errorCounts = new Map<string, number>();
    errorLogs.forEach(log => {
      const normalized = this.normalizeErrorMessage(log.message);
      errorCounts.set(normalized, (errorCounts.get(normalized) || 0) + 1);
    });

    const topErrors = Array.from(errorCounts.entries())
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([message, count]) => ({
        message,
        count,
        severity: this.determineSeverity(message)
      }));

    return {
      totalLogs: logs.length,
      errorCount: errorLogs.length,
      warningCount: warningLogs.length,
      infoCount: infoLogs.length,
      debugCount: debugLogs.length,
      uniqueMessages,
      topErrors
    };
  }

  /**
   * Generate insights from log analysis
   */
  private generateInsights(logs: LogEntry[], patterns: LogPattern[]) {
    // Error trends by hour
    const errorTrends = this.calculateErrorTrends(logs);

    // Component error analysis
    const componentErrors = this.analyzeComponentErrors(logs);

    // User impact analysis
    const userImpact = this.analyzeUserImpact(logs);

    // Performance issues
    const performanceIssues = this.analyzePerformanceIssues(logs, patterns);

    return {
      errorTrends,
      componentErrors,
      userImpact,
      performanceIssues
    };
  }

  /**
   * Calculate error trends by hour
   */
  private calculateErrorTrends(logs: LogEntry[]) {
    const trends: Array<{ hour: number; errorCount: number }> = [];
    const errorLogs = logs.filter(log => log.level === 'error');

    // Group by hour
    const hourlyErrors = new Map<number, number>();
    errorLogs.forEach(log => {
      const hour = log.timestamp.getHours();
      hourlyErrors.set(hour, (hourlyErrors.get(hour) || 0) + 1);
    });

    // Fill in all hours
    for (let hour = 0; hour < 24; hour++) {
      trends.push({
        hour,
        errorCount: hourlyErrors.get(hour) || 0
      });
    }

    return trends;
  }

  /**
   * Analyze errors by component
   */
  private analyzeComponentErrors(logs: LogEntry[]) {
    const componentErrors: Record<string, number> = {};
    
    logs.filter(log => log.level === 'error').forEach(log => {
      const component = log.metadata.component || 
                      log.context.testFile?.split('/').pop()?.replace('.test.ts', '') ||
                      'unknown';
      
      componentErrors[component] = (componentErrors[component] || 0) + 1;
    });

    return componentErrors;
  }

  /**
   * Analyze user impact
   */
  private analyzeUserImpact(logs: LogEntry[]) {
    const affectedUsers = new Set();
    const affectedSessions = new Set();
    let criticalErrors = 0;

    logs.forEach(log => {
      if (log.context.userId) affectedUsers.add(log.context.userId);
      if (log.context.sessionId) affectedSessions.add(log.context.sessionId);
      
      // Count critical errors
      if (log.level === 'error' && this.isCriticalError(log.message)) {
        criticalErrors++;
      }
    });

    return {
      affectedUsers: affectedUsers.size,
      affectedSessions: affectedSessions.size,
      criticalErrors
    };
  }

  /**
   * Analyze performance issues
   */
  private analyzePerformanceIssues(logs: LogEntry[], patterns: LogPattern[]) {
    const issues: Array<{
      component: string;
      issue: string;
      frequency: number;
    }> = [];

    // Find performance-related patterns
    const performancePatterns = patterns.filter(p => p.category === 'performance');
    
    performancePatterns.forEach(pattern => {
      if (pattern.matchCount > 0) {
        issues.push({
          component: 'System',
          issue: pattern.description,
          frequency: pattern.matchCount
        });
      }
    });

    return issues;
  }

  /**
   * Generate recommendations based on analysis
   */
  private generateRecommendations(summary: any, insights: any, patterns: LogPattern[]) {
    const recommendations: Array<{
      priority: 'low' | 'medium' | 'high' | 'critical';
      title: string;
      description: string;
      action: string;
      estimatedImpact: string;
    }> = [];

    // High error rate recommendation
    if (summary.errorCount > 50) {
      recommendations.push({
        priority: 'high',
        title: 'High Error Rate Detected',
        description: `${summary.errorCount} errors detected in the analysis period`,
        action: 'Review and fix the most common error patterns',
        estimatedImpact: 'Reducing errors will improve user experience and system stability'
      });
    }

    // Critical pattern recommendations
    const criticalPatterns = patterns.filter(p => p.severity === 'critical');
    if (criticalPatterns.length > 0) {
      recommendations.push({
        priority: 'critical',
        title: 'Critical Issues Detected',
        description: `${criticalPatterns.length} critical error patterns found`,
        action: 'Address critical issues immediately',
        estimatedImpact: 'Fixing critical issues prevents system failures and security vulnerabilities'
      });
    }

    // Performance recommendations
    if (insights.performanceIssues.length > 0) {
      recommendations.push({
        priority: 'medium',
        title: 'Performance Issues Identified',
        description: `${insights.performanceIssues.length} performance-related issues found`,
        action: 'Optimize performance bottlenecks',
        estimatedImpact: 'Performance improvements will enhance user experience'
      });
    }

    // User impact recommendations
    if (insights.userImpact.criticalErrors > 0) {
      recommendations.push({
        priority: 'high',
        title: 'User-Impacting Errors',
        description: `${insights.userImpact.criticalErrors} critical errors affecting users`,
        action: 'Fix errors that directly impact user functionality',
        estimatedImpact: 'Reduces user frustration and support tickets'
      });
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  /**
   * Process bug creation from log patterns
   */
  private async processBugCreation(logs: LogEntry[], patterns: LogPattern[]): Promise<string[]> {
    const bugsCreated: string[] = [];

    for (const pattern of patterns) {
      if (pattern.autoCreateBug && pattern.severity === 'critical' && pattern.matchCount > 0) {
        try {
          const bug = await this.createBugFromPattern(logs[0], pattern);
          if (bug) {
            bugsCreated.push(bug.id);
          }
        } catch (error) {
          console.error(`Error creating bug from pattern ${pattern.name}:`, error);
        }
      }
    }

    return bugsCreated;
  }

  /**
   * Create bug from log pattern
   */
  private async createBugFromPattern(logEntry: LogEntry, pattern: LogPattern): Promise<BugReport | null> {
    try {
      const bug = await globalBugTracker.createBugFromTestFailure({
        testName: logEntry.context.testName || `Log Pattern: ${pattern.name}`,
        testFile: logEntry.context.testFile || 'console-logs',
        failureMessage: `${pattern.description}: ${logEntry.message}`,
        stackTrace: logEntry.stackTrace,
        duration: 0,
        environment: {
          source: logEntry.source,
          pattern: pattern.name,
          severity: pattern.severity
        }
      });

      // Add additional context
      await globalBugTracker.addEvidence(bug.id, {
        logs: [logEntry.message, ...pattern.examples.slice(0, 3)]
      });

      console.log(`🐛 Bug created from log pattern: ${bug.id} - ${pattern.name}`);
      return bug;

    } catch (error) {
      console.error('Error creating bug from log pattern:', error);
      return null;
    }
  }

  /**
   * Process alerts from analysis
   */
  private processAlerts(summary: any, insights: any): string[] {
    const alertsTriggered: string[] = [];

    // High error rate alert
    const errorRate = summary.errorCount / 60; // errors per minute (assuming 1-hour analysis)
    if (errorRate > this.config.alertThresholds.errorRate) {
      this.triggerAlert({
        id: `high_error_rate_${Date.now()}`,
        type: 'error',
        title: 'High Error Rate Detected',
        message: `Error rate (${errorRate.toFixed(2)}/min) exceeds threshold (${this.config.alertThresholds.errorRate}/min)`,
        severity: 'high',
        category: 'testing',
        timestamp: new Date(),
        acknowledged: false,
        autoResolve: true,
        resolveAfter: 300000 // 5 minutes
      });
      
      alertsTriggered.push('high_error_rate');
    }

    return alertsTriggered;
  }

  /**
   * Trigger critical alert
   */
  private triggerCriticalAlert(logEntry: LogEntry, pattern: LogPattern): void {
    this.triggerAlert({
      id: `critical_pattern_${Date.now()}`,
      type: 'error',
      title: `Critical Pattern Detected: ${pattern.name}`,
      message: `Critical log pattern detected: ${logEntry.message}`,
      severity: 'critical',
      category: 'system',
      timestamp: new Date(),
      acknowledged: false,
      autoResolve: false,
      actions: [
        { label: 'View Pattern Details', action: 'view_pattern', data: { patternId: pattern.id } },
        { label: 'Create Bug', action: 'create_bug', data: { logId: logEntry.id } }
      ]
    });
  }

  /**
   * Trigger alert through dashboard
   */
  private triggerAlert(alert: any): void {
    globalRealtimeDashboard.emit('alert', alert);
  }

  /**
   * Utility methods
   */
  private normalizeErrorMessage(message: string): string {
    return message
      .replace(/\d+/g, 'N') // Replace numbers
      .replace(/['"]/g, '') // Remove quotes
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim()
      .toLowerCase();
  }

  private determineSeverity(message: string): string {
    if (/critical|fatal|severe/i.test(message)) return 'critical';
    if (/error|failed|exception/i.test(message)) return 'high';
    if (/warning|warn/i.test(message)) return 'medium';
    return 'low';
  }

  private isCriticalError(message: string): boolean {
    return /critical|fatal|security|authentication|database.*error/i.test(message);
  }

  private escapeRegExp(string: string): string {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /**
   * Clean up old logs
   */
  private cleanupOldLogs(): void {
    const cutoffTime = new Date();
    cutoffTime.setHours(cutoffTime.getHours() - this.config.maxLogRetention);

    const initialCount = this.logs.length;
    this.logs = this.logs.filter(log => log.timestamp > cutoffTime);
    
    const removedCount = initialCount - this.logs.length;
    if (removedCount > 0) {
      console.log(`🗑️ Cleaned up ${removedCount} old log entries`);
    }
  }

  /**
   * Start periodic analysis
   */
  private startPeriodicAnalysis(): void {
    this.analysisTimer = setInterval(async () => {
      if (this.logs.length > 0) {
        await this.performAnalysis();
      }
    }, this.config.analysisInterval * 60 * 1000);

    console.log(`✅ Started periodic log analysis (every ${this.config.analysisInterval} minutes)`);
  }

  /**
   * Stop periodic analysis
   */
  stopPeriodicAnalysis(): void {
    if (this.analysisTimer) {
      clearInterval(this.analysisTimer);
      this.analysisTimer = undefined;
      console.log('⏹️ Stopped periodic log analysis');
    }
  }

  /**
   * Get filtered logs
   */
  getFilteredLogs(filter: LogFilter): LogEntry[] {
    let filteredLogs = [...this.logs];

    if (filter.levels) {
      filteredLogs = filteredLogs.filter(log => filter.levels!.includes(log.level));
    }

    if (filter.dateRange) {
      filteredLogs = filteredLogs.filter(log => 
        log.timestamp >= filter.dateRange!.start && log.timestamp <= filter.dateRange!.end
      );
    }

    if (filter.sources) {
      filteredLogs = filteredLogs.filter(log => 
        log.source && filter.sources!.includes(log.source)
      );
    }

    if (filter.testFiles) {
      filteredLogs = filteredLogs.filter(log => 
        log.context.testFile && filter.testFiles!.some(file => 
          log.context.testFile!.includes(file)
        )
      );
    }

    if (filter.searchText) {
      const searchLower = filter.searchText.toLowerCase();
      filteredLogs = filteredLogs.filter(log => 
        log.message.toLowerCase().includes(searchLower)
      );
    }

    return filteredLogs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  /**
   * Get patterns
   */
  getPatterns(): LogPattern[] {
    return Array.from(this.patterns.values());
  }

  /**
   * Get recent analyses
   */
  getRecentAnalyses(count: number = 5): LogAnalysis[] {
    return this.analyses.slice(-count);
  }

  /**
   * Get statistics
   */
  getStatistics() {
    const recentLogs = this.logs.filter(log => 
      log.timestamp > new Date(Date.now() - 24 * 60 * 60 * 1000)
    );

    return {
      totalLogs: this.logs.length,
      recentLogs: recentLogs.length,
      patterns: this.patterns.size,
      analyses: this.analyses.length,
      errorRate: recentLogs.filter(log => log.level === 'error').length / 24, // per hour
      topPatterns: Array.from(this.patterns.values())
        .sort((a, b) => b.matchCount - a.matchCount)
        .slice(0, 5)
        .map(p => ({ name: p.name, matches: p.matchCount }))
    };
  }

  /**
   * Export logs to file
   */
  exportLogs(format: 'json' | 'csv' = 'json', filter?: LogFilter): string {
    const logs = filter ? this.getFilteredLogs(filter) : this.logs;

    switch (format) {
      case 'json':
        return JSON.stringify(logs, null, 2);
      case 'csv':
        const headers = ['timestamp', 'level', 'message', 'source', 'testFile', 'testName'];
        const rows = logs.map(log => [
          log.timestamp.toISOString(),
          log.level,
          `"${log.message.replace(/"/g, '""')}"`,
          log.source || '',
          log.context.testFile || '',
          log.context.testName || ''
        ]);
        return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      default:
        return JSON.stringify(logs, null, 2);
    }
  }
}

// Global console log analyzer instance
export const globalConsoleLogAnalyzer = new ConsoleLogAnalyzer();