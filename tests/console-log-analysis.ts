/**
 * Console Log Analysis Protocols for HeartConnect Testing
 * 
 * This module provides comprehensive console log analysis capabilities
 * for automated and manual testing scenarios.
 */

import { TestResult, AITestAnalysis } from './types/testing-types';

export interface ConsoleLogEntry {
  timestamp: number;
  level: 'log' | 'info' | 'warn' | 'error' | 'debug' | 'trace';
  message: string;
  source?: string;
  stack?: string;
  url?: string;
  lineNumber?: number;
  columnNumber?: number;
  category?: string;
  testContext?: {
    testId: string;
    testName: string;
    stepNumber: number;
  };
}

export interface LogAnalysisResult {
  summary: {
    totalLogs: number;
    errorCount: number;
    warningCount: number;
    infoCount: number;
    debugCount: number;
  };
  criticalIssues: ConsoleLogEntry[];
  patterns: { [pattern: string]: number };
  recommendations: string[];
  performanceInsights: any;
  securityConcerns: ConsoleLogEntry[];
}

export class ConsoleLogAnalyzer {
  private logs: ConsoleLogEntry[] = [];
  private analysisRules: LogAnalysisRule[] = [];
  private testContext: { [testId: string]: any } = {};

  constructor() {
    this.initializeAnalysisRules();
  }

  /**
   * Initialize predefined analysis rules for common issues
   */
  private initializeAnalysisRules(): void {
    this.analysisRules = [
      // Error Detection Rules
      {
        id: 'CRITICAL_JS_ERROR',
        pattern: /uncaught.*error|cannot read property|undefined is not a function/i,
        severity: 'CRITICAL',
        category: 'JavaScript Errors',
        action: 'immediate_attention',
        description: 'Critical JavaScript runtime error detected'
      },
      {
        id: 'API_FAILURE',
        pattern: /failed to fetch|network error|404|500|502|503/i,
        severity: 'HIGH',
        category: 'API Errors',
        action: 'investigate',
        description: 'API call failure or network issue detected'
      },
      {
        id: 'AUTHENTICATION_ERROR',
        pattern: /unauthorized|authentication failed|invalid token/i,
        severity: 'HIGH',
        category: 'Security',
        action: 'security_review',
        description: 'Authentication or authorization issue detected'
      },
      
      // Performance Issues
      {
        id: 'SLOW_QUERY',
        pattern: /query took|slow query|timeout/i,
        severity: 'MEDIUM',
        category: 'Performance',
        action: 'optimize',
        description: 'Database query performance issue'
      },
      {
        id: 'MEMORY_WARNING',
        pattern: /memory.*warning|gc|garbage collect|heap/i,
        severity: 'MEDIUM',
        category: 'Performance',
        action: 'monitor',
        description: 'Memory usage warning'
      },
      
      // Security Concerns
      {
        id: 'XSS_ATTEMPT',
        pattern: /<script|javascript:|eval\(|onclick=/i,
        severity: 'CRITICAL',
        category: 'Security',
        action: 'security_alert',
        description: 'Potential XSS attempt detected in logs'
      },
      {
        id: 'SQL_INJECTION',
        pattern: /select.*from|union.*select|drop.*table/i,
        severity: 'CRITICAL',
        category: 'Security',
        action: 'security_alert',
        description: 'Potential SQL injection attempt'
      },
      
      // Deprecation Warnings
      {
        id: 'DEPRECATED_API',
        pattern: /deprecated|will be removed|legacy/i,
        severity: 'LOW',
        category: 'Maintenance',
        action: 'plan_update',
        description: 'Deprecated API usage detected'
      },
      
      // Feature-Specific Rules for HeartConnect
      {
        id: 'MATCHMAKING_ERROR',
        pattern: /compatibility.*error|matching.*failed|algorithm.*error/i,
        severity: 'HIGH',
        category: 'Core Features',
        action: 'investigate',
        description: 'Matchmaking algorithm error'
      },
      {
        id: 'SPIRITUAL_ANALYSIS_ERROR',
        pattern: /palmistry.*error|astrology.*failed|spiritual.*analysis/i,
        severity: 'MEDIUM',
        category: 'Features',
        action: 'investigate',
        description: 'Spiritual analysis feature error'
      },
      {
        id: 'CHATBOT_ERROR',
        pattern: /acharya.*error|chatbot.*failed|ai.*response.*error/i,
        severity: 'MEDIUM',
        category: 'AI Features',
        action: 'investigate',
        description: 'Acharya chatbot error'
      },
      {
        id: 'PRIVACY_VIOLATION',
        pattern: /personal.*info|pii.*exposed|privacy.*breach/i,
        severity: 'CRITICAL',
        category: 'Privacy',
        action: 'security_alert',
        description: 'Potential privacy violation detected'
      }
    ];
  }

  /**
   * Capture console logs during test execution
   */
  captureConsoleLogs(testId: string, testName: string): void {
    const originalConsole = {
      log: console.log,
      info: console.info,
      warn: console.warn,
      error: console.error,
      debug: console.debug,
      trace: console.trace
    };

    const logCapture = (level: ConsoleLogEntry['level']) => {
      return (...args: any[]) => {
        const entry: ConsoleLogEntry = {
          timestamp: Date.now(),
          level,
          message: args.map(arg => 
            typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
          ).join(' '),
          testContext: {
            testId,
            testName,
            stepNumber: this.getCurrentStepNumber(testId)
          }
        };

        // Add source information if available
        const stack = new Error().stack;
        if (stack) {
          const stackLines = stack.split('\n');
          if (stackLines.length > 2) {
            const callerLine = stackLines[2];
            const match = callerLine.match(/at.*\((.*):(\d+):(\d+)\)/);
            if (match) {
              entry.url = match[1];
              entry.lineNumber = parseInt(match[2]);
              entry.columnNumber = parseInt(match[3]);
            }
          }
          entry.stack = stack;
        }

        this.logs.push(entry);
        
        // Call original console method
        originalConsole[level].apply(console, args);
      };
    };

    // Override console methods
    console.log = logCapture('log');
    console.info = logCapture('info');
    console.warn = logCapture('warn');
    console.error = logCapture('error');
    console.debug = logCapture('debug');
    console.trace = logCapture('trace');

    // Store original methods for restoration
    this.testContext[testId] = { originalConsole };
  }

  /**
   * Restore original console methods after test completion
   */
  restoreConsoleLogs(testId: string): void {
    const context = this.testContext[testId];
    if (context && context.originalConsole) {
      console.log = context.originalConsole.log;
      console.info = context.originalConsole.info;
      console.warn = context.originalConsole.warn;
      console.error = context.originalConsole.error;
      console.debug = context.originalConsole.debug;
      console.trace = context.originalConsole.trace;
      
      delete this.testContext[testId];
    }
  }

  /**
   * Analyze collected console logs
   */
  analyzeLogs(testId?: string): LogAnalysisResult {
    const relevantLogs = testId 
      ? this.logs.filter(log => log.testContext?.testId === testId)
      : this.logs;

    const summary = this.generateLogSummary(relevantLogs);
    const criticalIssues = this.identifyCriticalIssues(relevantLogs);
    const patterns = this.identifyPatterns(relevantLogs);
    const recommendations = this.generateRecommendations(criticalIssues, patterns);
    const performanceInsights = this.analyzePerformance(relevantLogs);
    const securityConcerns = this.identifySecurityConcerns(relevantLogs);

    return {
      summary,
      criticalIssues,
      patterns,
      recommendations,
      performanceInsights,
      securityConcerns
    };
  }

  /**
   * Generate log summary statistics
   */
  private generateLogSummary(logs: ConsoleLogEntry[]): LogAnalysisResult['summary'] {
    return {
      totalLogs: logs.length,
      errorCount: logs.filter(log => log.level === 'error').length,
      warningCount: logs.filter(log => log.level === 'warn').length,
      infoCount: logs.filter(log => log.level === 'info' || log.level === 'log').length,
      debugCount: logs.filter(log => log.level === 'debug' || log.level === 'trace').length
    };
  }

  /**
   * Identify critical issues using analysis rules
   */
  private identifyCriticalIssues(logs: ConsoleLogEntry[]): ConsoleLogEntry[] {
    const criticalIssues: ConsoleLogEntry[] = [];

    logs.forEach(log => {
      this.analysisRules.forEach(rule => {
        if (rule.pattern.test(log.message) && rule.severity === 'CRITICAL') {
          log.category = rule.category;
          criticalIssues.push(log);
        }
      });
    });

    return criticalIssues;
  }

  /**
   * Identify patterns in console logs
   */
  private identifyPatterns(logs: ConsoleLogEntry[]): { [pattern: string]: number } {
    const patterns: { [pattern: string]: number } = {};

    this.analysisRules.forEach(rule => {
      const count = logs.filter(log => rule.pattern.test(log.message)).length;
      if (count > 0) {
        patterns[rule.id] = count;
      }
    });

    // Additional pattern analysis
    const errorPatterns = this.extractErrorPatterns(logs.filter(log => log.level === 'error'));
    Object.entries(errorPatterns).forEach(([pattern, count]) => {
      patterns[`ERROR_PATTERN_${pattern}`] = count;
    });

    return patterns;
  }

  /**
   * Extract common error patterns
   */
  private extractErrorPatterns(errorLogs: ConsoleLogEntry[]): { [pattern: string]: number } {
    const patterns: { [pattern: string]: number } = {};

    errorLogs.forEach(log => {
      // Extract common error patterns
      if (log.message.includes('Cannot read property')) {
        patterns['UNDEFINED_PROPERTY'] = (patterns['UNDEFINED_PROPERTY'] || 0) + 1;
      }
      if (log.message.includes('is not a function')) {
        patterns['NOT_A_FUNCTION'] = (patterns['NOT_A_FUNCTION'] || 0) + 1;
      }
      if (log.message.includes('Network Error')) {
        patterns['NETWORK_ERROR'] = (patterns['NETWORK_ERROR'] || 0) + 1;
      }
      // Add more pattern extractions as needed
    });

    return patterns;
  }

  /**
   * Generate recommendations based on analysis
   */
  private generateRecommendations(
    criticalIssues: ConsoleLogEntry[],
    patterns: { [pattern: string]: number }
  ): string[] {
    const recommendations: string[] = [];

    if (criticalIssues.length > 0) {
      recommendations.push(
        `🚨 ${criticalIssues.length} critical issues detected. Immediate attention required.`
      );
    }

    // Pattern-based recommendations
    Object.entries(patterns).forEach(([pattern, count]) => {
      const rule = this.analysisRules.find(r => r.id === pattern);
      if (rule && count > 5) {
        recommendations.push(`🔄 Recurring ${rule.category} issues detected (${count} occurrences). ${rule.description}`);
      }
    });

    // General recommendations
    if (patterns['DEPRECATED_API']) {
      recommendations.push('📅 Update deprecated API usage to maintain compatibility');
    }

    if (patterns['SLOW_QUERY']) {
      recommendations.push('⚡ Optimize database queries to improve performance');
    }

    if (patterns['MEMORY_WARNING']) {
      recommendations.push('💾 Review memory usage and implement optimizations');
    }

    return recommendations;
  }

  /**
   * Analyze performance-related logs
   */
  private analyzePerformance(logs: ConsoleLogEntry[]): any {
    const performanceLogs = logs.filter(log => 
      log.message.includes('performance') ||
      log.message.includes('timing') ||
      log.message.includes('duration') ||
      log.category === 'Performance'
    );

    return {
      totalPerformanceLogs: performanceLogs.length,
      slowOperations: performanceLogs.filter(log => 
        log.message.includes('slow') || log.message.includes('timeout')
      ),
      averageResponseTime: this.extractAverageResponseTime(performanceLogs),
      memoryWarnings: performanceLogs.filter(log => 
        log.message.includes('memory') || log.message.includes('heap')
      ).length
    };
  }

  /**
   * Identify security-related concerns
   */
  private identifySecurityConcerns(logs: ConsoleLogEntry[]): ConsoleLogEntry[] {
    const securityRules = this.analysisRules.filter(rule => 
      rule.category === 'Security' || rule.category === 'Privacy'
    );

    const securityConcerns: ConsoleLogEntry[] = [];

    logs.forEach(log => {
      securityRules.forEach(rule => {
        if (rule.pattern.test(log.message)) {
          log.category = rule.category;
          securityConcerns.push(log);
        }
      });
    });

    return securityConcerns;
  }

  /**
   * Extract average response time from performance logs
   */
  private extractAverageResponseTime(performanceLogs: ConsoleLogEntry[]): number {
    const timingLogs = performanceLogs.filter(log => {
      return /(\d+)ms|\d+\.\d+s/.test(log.message);
    });

    if (timingLogs.length === 0) return 0;

    const times = timingLogs.map(log => {
      const msMatch = log.message.match(/(\d+)ms/);
      const sMatch = log.message.match(/(\d+\.\d+)s/);
      
      if (msMatch) return parseInt(msMatch[1]);
      if (sMatch) return parseFloat(sMatch[1]) * 1000;
      return 0;
    });

    return times.reduce((sum, time) => sum + time, 0) / times.length;
  }

  /**
   * Get current step number for test context
   */
  private getCurrentStepNumber(testId: string): number {
    const testLogs = this.logs.filter(log => log.testContext?.testId === testId);
    return testLogs.length + 1;
  }

  /**
   * Export logs for external analysis
   */
  exportLogs(format: 'json' | 'csv' | 'txt' = 'json'): string {
    switch (format) {
      case 'json':
        return JSON.stringify(this.logs, null, 2);
      
      case 'csv':
        const headers = 'Timestamp,Level,Message,Test ID,Test Name,Source,Line,Column\n';
        const rows = this.logs.map(log => [
          new Date(log.timestamp).toISOString(),
          log.level,
          `"${log.message.replace(/"/g, '""')}"`,
          log.testContext?.testId || '',
          log.testContext?.testName || '',
          log.url || '',
          log.lineNumber || '',
          log.columnNumber || ''
        ].join(','));
        return headers + rows.join('\n');
      
      case 'txt':
        return this.logs.map(log => 
          `[${new Date(log.timestamp).toISOString()}] ${log.level.toUpperCase()}: ${log.message}`
        ).join('\n');
      
      default:
        return JSON.stringify(this.logs, null, 2);
    }
  }

  /**
   * Clear collected logs
   */
  clearLogs(): void {
    this.logs = [];
    this.testContext = {};
  }

  /**
   * Get logs for specific test
   */
  getTestLogs(testId: string): ConsoleLogEntry[] {
    return this.logs.filter(log => log.testContext?.testId === testId);
  }

  /**
   * Get logs by severity level
   */
  getLogsBySeverity(level: ConsoleLogEntry['level']): ConsoleLogEntry[] {
    return this.logs.filter(log => log.level === level);
  }

  /**
   * Generate real-time monitoring alerts
   */
  generateAlerts(): { alert: string; severity: string; action: string }[] {
    const alerts: { alert: string; severity: string; action: string }[] = [];
    const recentLogs = this.logs.filter(log => 
      Date.now() - log.timestamp < 60000 // Last minute
    );

    const criticalErrors = recentLogs.filter(log => 
      log.level === 'error' && this.analysisRules.some(rule => 
        rule.severity === 'CRITICAL' && rule.pattern.test(log.message)
      )
    );

    if (criticalErrors.length > 0) {
      alerts.push({
        alert: `${criticalErrors.length} critical errors detected in the last minute`,
        severity: 'CRITICAL',
        action: 'immediate_investigation'
      });
    }

    const highErrorRate = recentLogs.filter(log => log.level === 'error').length;
    if (highErrorRate > 10) {
      alerts.push({
        alert: `High error rate detected: ${highErrorRate} errors in the last minute`,
        severity: 'HIGH',
        action: 'investigate_error_spike'
      });
    }

    return alerts;
  }
}

interface LogAnalysisRule {
  id: string;
  pattern: RegExp;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
  action: string;
  description: string;
}

/**
 * Global console log analyzer instance
 */
export const globalConsoleAnalyzer = new ConsoleLogAnalyzer();

/**
 * Utility functions for Jest integration
 */
export class JestConsoleIntegration {
  static setupConsoleCapture(): void {
    beforeEach(() => {
      const testInfo = expect.getState();
      const testId = `${testInfo.currentTestName}_${Date.now()}`;
      globalConsoleAnalyzer.captureConsoleLogs(testId, testInfo.currentTestName || 'Unknown Test');
    });

    afterEach(() => {
      const testInfo = expect.getState();
      const testId = `${testInfo.currentTestName}_${Date.now()}`;
      globalConsoleAnalyzer.restoreConsoleLogs(testId);
    });

    afterAll(() => {
      const analysis = globalConsoleAnalyzer.analyzeLogs();
      if (analysis.criticalIssues.length > 0) {
        console.warn('🚨 Critical issues detected in console logs:', analysis.criticalIssues);
      }
      if (analysis.recommendations.length > 0) {
        console.info('💡 Console log analysis recommendations:', analysis.recommendations);
      }
    });
  }
}

/**
 * Playwright console integration
 */
export class PlaywrightConsoleIntegration {
  static setupConsoleCapture(page: any): void {
    page.on('console', (msg: any) => {
      const entry: ConsoleLogEntry = {
        timestamp: Date.now(),
        level: msg.type() as ConsoleLogEntry['level'],
        message: msg.text(),
        source: 'browser',
        url: msg.location()?.url,
        lineNumber: msg.location()?.lineNumber,
        columnNumber: msg.location()?.columnNumber
      };
      
      globalConsoleAnalyzer.logs.push(entry);
    });

    page.on('pageerror', (error: Error) => {
      const entry: ConsoleLogEntry = {
        timestamp: Date.now(),
        level: 'error',
        message: error.message,
        source: 'page_error',
        stack: error.stack
      };
      
      globalConsoleAnalyzer.logs.push(entry);
    });
  }
}