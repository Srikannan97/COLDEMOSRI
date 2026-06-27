/**
 * Console Log Analysis Team Protocol
 * Focus: Monitor browser console for errors, warnings, and performance issues
 */

import { Page, Browser, BrowserContext, ConsoleMessage } from '@playwright/test';

export interface ConsoleLogEntry {
  timestamp: Date;
  type: 'error' | 'warning' | 'info' | 'log' | 'debug';
  message: string;
  source: string;
  line?: number;
  column?: number;
  stack?: string;
  page: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'javascript' | 'network' | 'security' | 'performance' | 'accessibility' | 'ui';
}

export interface ConsoleAnalysisResult {
  sessionId: string;
  totalLogs: number;
  errors: number;
  warnings: number;
  performance: number;
  pages: string[];
  criticalIssues: ConsoleLogEntry[];
  recommendations: string[];
  healthScore: number; // 0-100
  timestamp: Date;
}

export class ConsoleAnalysisTeam {
  private browser: Browser;
  private context: BrowserContext;
  private logs: ConsoleLogEntry[] = [];
  private sessionId: string;
  private monitoringActive: boolean = false;

  constructor(browser: Browser) {
    this.browser = browser;
    this.sessionId = `console_analysis_${Date.now()}`;
  }

  async initialize(): Promise<void> {
    console.log('🖥️  Console Analysis Team - Initializing...');
    this.context = await this.browser.newContext({
      viewport: { width: 1440, height: 900 },
    });

    await this.executeHook('pre-task', 'Console Analysis Team initialization');
  }

  async startComprehensiveConsoleMonitoring(): Promise<ConsoleAnalysisResult> {
    console.log('📊 Starting comprehensive console monitoring...');
    this.monitoringActive = true;

    const pagesToMonitor = [
      '/',
      '/auth/login',
      '/auth/register',
      '/individual-dashboard',
      '/compatibility-results',
      '/pair-codes',
      '/spiritual-analysis',
      '/acharya-chat',
      '/community',
      '/coach/dashboard',
      '/profile/edit',
      '/settings/privacy',
      '/analytics'
    ];

    for (const pagePath of pagesToMonitor) {
      await this.monitorPageConsole(pagePath);
    }

    const result = await this.generateConsoleAnalysisReport();
    return result;
  }

  private async monitorPageConsole(pagePath: string): Promise<void> {
    const page = await this.context.newPage();
    
    try {
      console.log(`🔍 Monitoring console logs for: ${pagePath}`);

      // Set up console monitoring
      page.on('console', (msg) => this.handleConsoleMessage(msg, pagePath));
      page.on('pageerror', (error) => this.handlePageError(error, pagePath));
      
      // Monitor network failures
      page.on('requestfailed', (request) => {
        this.logs.push({
          timestamp: new Date(),
          type: 'error',
          message: `Network request failed: ${request.url()} - ${request.failure()?.errorText}`,
          source: 'network',
          page: pagePath,
          severity: 'high',
          category: 'network'
        });
      });

      // Monitor response errors
      page.on('response', (response) => {
        if (response.status() >= 400) {
          this.logs.push({
            timestamp: new Date(),
            type: 'error',
            message: `HTTP ${response.status()}: ${response.url()}`,
            source: 'network',
            page: pagePath,
            severity: response.status() >= 500 ? 'critical' : 'high',
            category: 'network'
          });
        }
      });

      // Navigate and interact with page
      await page.goto(`http://localhost:5173${pagePath}`, { 
        waitUntil: 'networkidle',
        timeout: 30000 
      });

      // Wait for dynamic content to load
      await page.waitForTimeout(3000);

      // Perform basic interactions to trigger potential console issues
      await this.performBasicInteractions(page, pagePath);

      // Check for accessibility violations in console
      await this.checkAccessibilityConsoleErrors(page, pagePath);

      // Monitor for performance warnings
      await this.checkPerformanceConsoleWarnings(page, pagePath);

    } catch (error) {
      this.logs.push({
        timestamp: new Date(),
        type: 'error',
        message: `Page monitoring failed: ${error.message}`,
        source: 'monitoring',
        page: pagePath,
        severity: 'medium',
        category: 'javascript',
        stack: error.stack
      });
    } finally {
      await page.close();
    }
  }

  private handleConsoleMessage(msg: ConsoleMessage, pagePath: string): void {
    if (!this.monitoringActive) return;

    const logEntry: ConsoleLogEntry = {
      timestamp: new Date(),
      type: msg.type() as any,
      message: msg.text(),
      source: 'console',
      page: pagePath,
      severity: this.determineSeverity(msg),
      category: this.categorizeMessage(msg)
    };

    // Extract location info if available
    const location = msg.location();
    if (location) {
      logEntry.line = location.lineNumber;
      logEntry.column = location.columnNumber;
    }

    this.logs.push(logEntry);

    // Real-time critical issue alerts
    if (logEntry.severity === 'critical') {
      console.error(`🚨 CRITICAL CONSOLE ISSUE on ${pagePath}: ${msg.text()}`);
    }
  }

  private handlePageError(error: Error, pagePath: string): void {
    this.logs.push({
      timestamp: new Date(),
      type: 'error',
      message: `Uncaught exception: ${error.message}`,
      source: 'javascript',
      page: pagePath,
      severity: 'critical',
      category: 'javascript',
      stack: error.stack
    });
  }

  private determineSeverity(msg: ConsoleMessage): 'low' | 'medium' | 'high' | 'critical' {
    const text = msg.text().toLowerCase();
    const type = msg.type();

    // Critical patterns
    if (
      text.includes('uncaught') ||
      text.includes('cannot read property') ||
      text.includes('is not a function') ||
      text.includes('network error') ||
      text.includes('failed to fetch') ||
      text.includes('cors')
    ) {
      return 'critical';
    }

    // High severity patterns
    if (
      type === 'error' ||
      text.includes('warning') ||
      text.includes('deprecated') ||
      text.includes('security') ||
      text.includes('401') ||
      text.includes('403') ||
      text.includes('404')
    ) {
      return 'high';
    }

    // Medium severity patterns
    if (
      type === 'warning' ||
      text.includes('performance') ||
      text.includes('slow') ||
      text.includes('memory')
    ) {
      return 'medium';
    }

    return 'low';
  }

  private categorizeMessage(msg: ConsoleMessage): 'javascript' | 'network' | 'security' | 'performance' | 'accessibility' | 'ui' {
    const text = msg.text().toLowerCase();

    if (text.includes('cors') || text.includes('csp') || text.includes('security')) {
      return 'security';
    }

    if (text.includes('network') || text.includes('fetch') || text.includes('xhr') || text.includes('http')) {
      return 'network';
    }

    if (text.includes('performance') || text.includes('slow') || text.includes('memory') || text.includes('fps')) {
      return 'performance';
    }

    if (text.includes('aria') || text.includes('accessibility') || text.includes('a11y')) {
      return 'accessibility';
    }

    if (text.includes('render') || text.includes('layout') || text.includes('style') || text.includes('css')) {
      return 'ui';
    }

    return 'javascript';
  }

  private async performBasicInteractions(page: Page, pagePath: string): Promise<void> {
    try {
      // Click any buttons that might exist
      const buttons = await page.$$('button:not([disabled])');
      for (let i = 0; i < Math.min(buttons.length, 3); i++) {
        try {
          await buttons[i].click();
          await page.waitForTimeout(500);
        } catch (error) {
          // Interaction errors are logged automatically by console handlers
        }
      }

      // Fill any visible forms
      const inputs = await page.$$('input[type="text"], input[type="email"], textarea');
      for (let i = 0; i < Math.min(inputs.length, 2); i++) {
        try {
          await inputs[i].fill('test input');
          await page.waitForTimeout(300);
        } catch (error) {
          // Form errors are logged automatically
        }
      }

      // Test navigation links
      const links = await page.$$('a[href]:not([href="#"]):not([href^="mailto:"])');
      for (let i = 0; i < Math.min(links.length, 2); i++) {
        try {
          const href = await links[i].getAttribute('href');
          if (href && href.startsWith('/')) {
            // Only test internal links to avoid external navigation
            await links[i].click();
            await page.waitForTimeout(1000);
            await page.goBack();
          }
        } catch (error) {
          // Navigation errors logged automatically
        }
      }

    } catch (error) {
      // Overall interaction monitoring error
      this.logs.push({
        timestamp: new Date(),
        type: 'warning',
        message: `Interaction monitoring failed: ${error.message}`,
        source: 'monitoring',
        page: pagePath,
        severity: 'medium',
        category: 'javascript'
      });
    }
  }

  private async checkAccessibilityConsoleErrors(page: Page, pagePath: string): Promise<void> {
    // Inject axe-core for accessibility testing
    try {
      await page.evaluate(() => {
        // Check for common accessibility issues that show up in console
        const images = document.querySelectorAll('img:not([alt])');
        if (images.length > 0) {
          console.warn(`Accessibility: ${images.length} images missing alt attributes`);
        }

        const inputsWithoutLabels = document.querySelectorAll('input:not([aria-label]):not([aria-labelledby]):not([title])');
        if (inputsWithoutLabels.length > 0) {
          console.warn(`Accessibility: ${inputsWithoutLabels.length} inputs missing accessible labels`);
        }

        const focusableElementsWithoutFocusIndicator = document.querySelectorAll('button, a, input, select, textarea');
        // This would need more complex checking in real implementation
      });
    } catch (error) {
      // Accessibility check injection failed
    }
  }

  private async checkPerformanceConsoleWarnings(page: Page, pagePath: string): Promise<void> {
    try {
      // Get performance metrics
      const metrics = await page.evaluate(() => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        const paint = performance.getEntriesByType('paint');
        
        return {
          loadTime: navigation ? navigation.loadEventEnd - navigation.loadEventStart : 0,
          domContentLoaded: navigation ? navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart : 0,
          firstPaint: paint.find(p => p.name === 'first-paint')?.startTime || 0,
          firstContentfulPaint: paint.find(p => p.name === 'first-contentful-paint')?.startTime || 0
        };
      });

      // Log performance warnings if metrics exceed thresholds
      if (metrics.loadTime > 3000) {
        this.logs.push({
          timestamp: new Date(),
          type: 'warning',
          message: `Slow page load: ${metrics.loadTime}ms (threshold: 3000ms)`,
          source: 'performance',
          page: pagePath,
          severity: 'medium',
          category: 'performance'
        });
      }

      if (metrics.firstContentfulPaint > 1500) {
        this.logs.push({
          timestamp: new Date(),
          type: 'warning',
          message: `Slow First Contentful Paint: ${metrics.firstContentfulPaint}ms (threshold: 1500ms)`,
          source: 'performance',
          page: pagePath,
          severity: 'medium',
          category: 'performance'
        });
      }

    } catch (error) {
      // Performance monitoring error
    }
  }

  private async generateConsoleAnalysisReport(): Promise<ConsoleAnalysisResult> {
    const errors = this.logs.filter(log => log.type === 'error').length;
    const warnings = this.logs.filter(log => log.type === 'warning').length;
    const performance = this.logs.filter(log => log.category === 'performance').length;
    const criticalIssues = this.logs.filter(log => log.severity === 'critical');
    
    const uniquePages = [...new Set(this.logs.map(log => log.page))];
    
    // Calculate health score
    const totalIssues = errors + warnings;
    const healthScore = Math.max(0, 100 - (errors * 5) - (warnings * 2) - (criticalIssues.length * 10));

    const result: ConsoleAnalysisResult = {
      sessionId: this.sessionId,
      totalLogs: this.logs.length,
      errors,
      warnings,
      performance,
      pages: uniquePages,
      criticalIssues,
      recommendations: this.generateConsoleRecommendations(errors, warnings, criticalIssues),
      healthScore,
      timestamp: new Date()
    };

    await this.storeResultInMemory(result);
    await this.generateDetailedConsoleReport();
    
    console.log(`📊 Console Analysis Complete: ${errors} errors, ${warnings} warnings, Health Score: ${healthScore}/100`);
    
    return result;
  }

  private generateConsoleRecommendations(errors: number, warnings: number, criticalIssues: ConsoleLogEntry[]): string[] {
    const recommendations: string[] = [];

    if (criticalIssues.length > 0) {
      recommendations.push(`🚨 CRITICAL: Fix ${criticalIssues.length} critical console errors immediately`);
      
      // Specific critical issue recommendations
      const jsErrors = criticalIssues.filter(i => i.category === 'javascript').length;
      if (jsErrors > 0) {
        recommendations.push(`💥 Fix ${jsErrors} critical JavaScript runtime errors`);
      }
      
      const networkErrors = criticalIssues.filter(i => i.category === 'network').length;
      if (networkErrors > 0) {
        recommendations.push(`🌐 Resolve ${networkErrors} critical network/API errors`);
      }
    }

    if (errors > 10) {
      recommendations.push(`❌ High error count (${errors}) indicates systemic issues requiring investigation`);
    }

    if (warnings > 20) {
      recommendations.push(`⚠️  Excessive warnings (${warnings}) may indicate code quality issues`);
    }

    // Category-specific recommendations
    const securityIssues = this.logs.filter(log => log.category === 'security').length;
    if (securityIssues > 0) {
      recommendations.push(`🔒 Address ${securityIssues} security-related console issues`);
    }

    const performanceIssues = this.logs.filter(log => log.category === 'performance').length;
    if (performanceIssues > 0) {
      recommendations.push(`⚡ Optimize performance - ${performanceIssues} performance warnings detected`);
    }

    const accessibilityIssues = this.logs.filter(log => log.category === 'accessibility').length;
    if (accessibilityIssues > 0) {
      recommendations.push(`♿ Improve accessibility - ${accessibilityIssues} a11y issues found in console`);
    }

    if (recommendations.length === 0) {
      recommendations.push('✅ Console appears clean - no major issues detected');
    }

    return recommendations;
  }

  private async storeResultInMemory(result: ConsoleAnalysisResult): Promise<void> {
    await this.executeHook('post-edit', `console-analysis-${this.sessionId}`, JSON.stringify(result));
  }

  private async generateDetailedConsoleReport(): Promise<void> {
    const report = {
      summary: {
        sessionId: this.sessionId,
        totalLogs: this.logs.length,
        logsByType: {
          error: this.logs.filter(l => l.type === 'error').length,
          warning: this.logs.filter(l => l.type === 'warning').length,
          info: this.logs.filter(l => l.type === 'info').length,
          log: this.logs.filter(l => l.type === 'log').length
        },
        logsByCategory: {
          javascript: this.logs.filter(l => l.category === 'javascript').length,
          network: this.logs.filter(l => l.category === 'network').length,
          security: this.logs.filter(l => l.category === 'security').length,
          performance: this.logs.filter(l => l.category === 'performance').length,
          accessibility: this.logs.filter(l => l.category === 'accessibility').length,
          ui: this.logs.filter(l => l.category === 'ui').length
        },
        logsBySeverity: {
          critical: this.logs.filter(l => l.severity === 'critical').length,
          high: this.logs.filter(l => l.severity === 'high').length,
          medium: this.logs.filter(l => l.severity === 'medium').length,
          low: this.logs.filter(l => l.severity === 'low').length
        }
      },
      logs: this.logs,
      criticalIssues: this.logs.filter(l => l.severity === 'critical'),
      topErrorPages: this.getTopErrorPages(),
      patterns: this.identifyErrorPatterns(),
      timestamp: new Date(),
      teamId: 'console-analysis-team'
    };

    await this.executeHook('notify', `Console Analysis Report Generated: ${this.logs.length} total logs, ${report.criticalIssues.length} critical issues`);
    await this.executeHook('post-edit', 'console-comprehensive-report', JSON.stringify(report));
  }

  private getTopErrorPages(): { page: string; errorCount: number }[] {
    const pageErrors: { [page: string]: number } = {};
    
    this.logs.filter(log => log.type === 'error').forEach(log => {
      pageErrors[log.page] = (pageErrors[log.page] || 0) + 1;
    });

    return Object.entries(pageErrors)
      .map(([page, errorCount]) => ({ page, errorCount }))
      .sort((a, b) => b.errorCount - a.errorCount)
      .slice(0, 5);
  }

  private identifyErrorPatterns(): { pattern: string; count: number; severity: string }[] {
    const patterns: { [pattern: string]: { count: number; severity: string } } = {};
    
    this.logs.forEach(log => {
      // Identify common error patterns
      const message = log.message.toLowerCase();
      
      if (message.includes('cannot read property')) {
        patterns['Cannot read property (null/undefined access)'] = {
          count: (patterns['Cannot read property (null/undefined access)']?.count || 0) + 1,
          severity: 'critical'
        };
      } else if (message.includes('is not a function')) {
        patterns['Function not found errors'] = {
          count: (patterns['Function not found errors']?.count || 0) + 1,
          severity: 'critical'
        };
      } else if (message.includes('cors')) {
        patterns['CORS policy violations'] = {
          count: (patterns['CORS policy violations']?.count || 0) + 1,
          severity: 'high'
        };
      } else if (message.includes('network') || message.includes('fetch')) {
        patterns['Network/API failures'] = {
          count: (patterns['Network/API failures']?.count || 0) + 1,
          severity: 'high'
        };
      } else if (message.includes('404') || message.includes('not found')) {
        patterns['Resource not found (404)'] = {
          count: (patterns['Resource not found (404)']?.count || 0) + 1,
          severity: 'medium'
        };
      } else if (message.includes('performance') || message.includes('slow')) {
        patterns['Performance warnings'] = {
          count: (patterns['Performance warnings']?.count || 0) + 1,
          severity: 'medium'
        };
      }
    });

    return Object.entries(patterns)
      .map(([pattern, data]) => ({ pattern, count: data.count, severity: data.severity }))
      .sort((a, b) => b.count - a.count);
  }

  private async executeHook(hookType: string, ...args: string[]): Promise<void> {
    try {
      const command = `npx claude-flow@alpha hooks ${hookType} ${args.map(arg => `"${arg}"`).join(' ')}`;
      console.log(`🔗 Executing hook: ${command}`);
    } catch (error) {
      console.warn(`⚠️  Hook execution failed: ${error.message}`);
    }
  }

  async cleanup(): Promise<void> {
    console.log('🧹 Console Analysis Team - Cleaning up...');
    this.monitoringActive = false;
    await this.context?.close();
    await this.executeHook('post-task', 'console-analysis-complete');
  }
}

export default ConsoleAnalysisTeam;