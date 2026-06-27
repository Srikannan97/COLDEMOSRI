/**
 * Mobile Console Monitoring and Error Detection for HeartConnect
 * Advanced monitoring of JavaScript errors, network issues, and performance problems on mobile
 */

import { test, expect, Page, BrowserContext, ConsoleMessage, Request, Response } from '@playwright/test';
import { MOBILE_DEVICE_MATRIX } from './mobile-device-matrix';

export interface MobileConsoleError {
  timestamp: string;
  device: string;
  type: 'javascript' | 'network' | 'security' | 'performance' | 'accessibility';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  source: string;
  line?: number;
  column?: number;
  stack?: string;
  url?: string;
  method?: string;
  status?: number;
  responseTime?: number;
  context?: {
    userAgent: string;
    viewport: { width: number; height: number };
    url: string;
    timestamp: number;
  };
}

export interface NetworkIssue {
  url: string;
  method: string;
  status: number;
  responseTime: number;
  size: number;
  error?: string;
  mobileOptimized: boolean;
  cacheStatus: string;
}

export interface PerformanceIssue {
  type: 'memory' | 'cpu' | 'rendering' | 'network';
  severity: 'low' | 'medium' | 'high';
  value: number;
  threshold: number;
  description: string;
  recommendation: string;
}

export class MobileConsoleMonitor {
  private errors: MobileConsoleError[] = [];
  private networkIssues: NetworkIssue[] = [];
  private performanceIssues: PerformanceIssue[] = [];
  private isMonitoring = false;

  constructor(private page: Page, private context: BrowserContext) {
    this.setupErrorListeners();
  }

  /**
   * Start comprehensive mobile monitoring
   */
  async startMonitoring(deviceName: string) {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    this.errors = [];
    this.networkIssues = [];
    this.performanceIssues = [];

    // Start console monitoring
    this.page.on('console', (msg) => this.handleConsoleMessage(msg, deviceName));
    
    // Monitor JavaScript errors
    this.page.on('pageerror', (error) => this.handlePageError(error, deviceName));

    // Monitor network requests
    this.page.on('request', (request) => this.handleRequest(request, deviceName));
    this.page.on('response', (response) => this.handleResponse(response, deviceName));
    this.page.on('requestfailed', (request) => this.handleRequestFailed(request, deviceName));

    // Monitor security issues
    this.page.on('crash', () => this.handlePageCrash(deviceName));

    console.log(`🔍 Mobile console monitoring started for device: ${deviceName}`);
  }

  /**
   * Stop monitoring and return collected data
   */
  async stopMonitoring() {
    if (!this.isMonitoring) return null;
    
    this.isMonitoring = false;
    
    // Remove all listeners
    this.page.removeAllListeners('console');
    this.page.removeAllListeners('pageerror');
    this.page.removeAllListeners('request');
    this.page.removeAllListeners('response');
    this.page.removeAllListeners('requestfailed');
    this.page.removeAllListeners('crash');

    // Collect final performance metrics
    await this.collectPerformanceMetrics();

    console.log(`⏹️  Mobile console monitoring stopped. Found ${this.errors.length} issues.`);

    return {
      errors: this.errors,
      networkIssues: this.networkIssues,
      performanceIssues: this.performanceIssues,
      summary: this.generateSummary()
    };
  }

  /**
   * Setup error listeners
   */
  private setupErrorListeners() {
    // Listen for uncaught exceptions
    this.page.on('pageerror', (error) => {
      console.log('📱 Page Error:', error.message);
    });

    // Listen for console errors
    this.page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.log('📱 Console Error:', msg.text());
      }
    });
  }

  /**
   * Handle console messages
   */
  private handleConsoleMessage(msg: ConsoleMessage, deviceName: string) {
    const msgType = msg.type();
    
    if (['error', 'warn'].includes(msgType)) {
      const error: MobileConsoleError = {
        timestamp: new Date().toISOString(),
        device: deviceName,
        type: this.classifyConsoleMessageType(msg.text()),
        severity: msgType === 'error' ? 'high' : 'medium',
        message: msg.text(),
        source: msg.location().url || 'unknown',
        line: msg.location().lineNumber,
        column: msg.location().columnNumber,
        context: {
          userAgent: this.page.context().browser()?.version() || '',
          viewport: this.page.viewportSize() || { width: 0, height: 0 },
          url: this.page.url(),
          timestamp: Date.now()
        }
      };

      this.errors.push(error);
      this.analyzeMobileSpecificError(error);
    }
  }

  /**
   * Handle page errors
   */
  private handlePageError(error: Error, deviceName: string) {
    const mobileError: MobileConsoleError = {
      timestamp: new Date().toISOString(),
      device: deviceName,
      type: 'javascript',
      severity: 'critical',
      message: error.message,
      source: error.stack?.split('\n')[1] || 'unknown',
      stack: error.stack,
      context: {
        userAgent: this.page.context().browser()?.version() || '',
        viewport: this.page.viewportSize() || { width: 0, height: 0 },
        url: this.page.url(),
        timestamp: Date.now()
      }
    };

    this.errors.push(mobileError);
    this.analyzeMobileSpecificError(mobileError);
  }

  /**
   * Handle network requests
   */
  private handleRequest(request: Request, deviceName: string) {
    const url = request.url();
    
    // Check for mobile optimization issues
    if (this.isMobileUnfriendlyRequest(request)) {
      const error: MobileConsoleError = {
        timestamp: new Date().toISOString(),
        device: deviceName,
        type: 'network',
        severity: 'medium',
        message: `Mobile-unfriendly request: ${url}`,
        source: 'network',
        url,
        method: request.method(),
        context: {
          userAgent: this.page.context().browser()?.version() || '',
          viewport: this.page.viewportSize() || { width: 0, height: 0 },
          url: this.page.url(),
          timestamp: Date.now()
        }
      };

      this.errors.push(error);
    }
  }

  /**
   * Handle network responses
   */
  private async handleResponse(response: Response, deviceName: string) {
    const request = response.request();
    const url = request.url();
    const responseTime = Date.now() - this.getRequestStartTime(request);

    // Analyze network issue
    const networkIssue: NetworkIssue = {
      url,
      method: request.method(),
      status: response.status(),
      responseTime,
      size: await this.getResponseSize(response),
      mobileOptimized: this.isMobileOptimizedResponse(response),
      cacheStatus: this.getCacheStatus(response)
    };

    // Check for performance issues
    if (responseTime > 3000) { // Slow response on mobile
      const error: MobileConsoleError = {
        timestamp: new Date().toISOString(),
        device: deviceName,
        type: 'performance',
        severity: 'high',
        message: `Slow response: ${url} (${responseTime}ms)`,
        source: 'network',
        url,
        responseTime,
        context: {
          userAgent: this.page.context().browser()?.version() || '',
          viewport: this.page.viewportSize() || { width: 0, height: 0 },
          url: this.page.url(),
          timestamp: Date.now()
        }
      };

      this.errors.push(error);
    }

    // Check for error status codes
    if (response.status() >= 400) {
      const error: MobileConsoleError = {
        timestamp: new Date().toISOString(),
        device: deviceName,
        type: 'network',
        severity: response.status() >= 500 ? 'critical' : 'high',
        message: `HTTP ${response.status()}: ${url}`,
        source: 'network',
        url,
        status: response.status(),
        context: {
          userAgent: this.page.context().browser()?.version() || '',
          viewport: this.page.viewportSize() || { width: 0, height: 0 },
          url: this.page.url(),
          timestamp: Date.now()
        }
      };

      this.errors.push(error);
      networkIssue.error = `HTTP ${response.status()}`;
    }

    this.networkIssues.push(networkIssue);
  }

  /**
   * Handle failed requests
   */
  private handleRequestFailed(request: Request, deviceName: string) {
    const error: MobileConsoleError = {
      timestamp: new Date().toISOString(),
      device: deviceName,
      type: 'network',
      severity: 'critical',
      message: `Request failed: ${request.url()}`,
      source: 'network',
      url: request.url(),
      method: request.method(),
      context: {
        userAgent: this.page.context().browser()?.version() || '',
        viewport: this.page.viewportSize() || { width: 0, height: 0 },
        url: this.page.url(),
        timestamp: Date.now()
      }
    };

    this.errors.push(error);
  }

  /**
   * Handle page crashes
   */
  private handlePageCrash(deviceName: string) {
    const error: MobileConsoleError = {
      timestamp: new Date().toISOString(),
      device: deviceName,
      type: 'javascript',
      severity: 'critical',
      message: 'Page crashed',
      source: 'browser',
      context: {
        userAgent: this.page.context().browser()?.version() || '',
        viewport: this.page.viewportSize() || { width: 0, height: 0 },
        url: this.page.url(),
        timestamp: Date.now()
      }
    };

    this.errors.push(error);
  }

  /**
   * Classify console message type
   */
  private classifyConsoleMessageType(message: string): MobileConsoleError['type'] {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('network') || lowerMessage.includes('fetch') || lowerMessage.includes('xhr')) {
      return 'network';
    }
    
    if (lowerMessage.includes('csp') || lowerMessage.includes('security') || lowerMessage.includes('blocked')) {
      return 'security';
    }
    
    if (lowerMessage.includes('performance') || lowerMessage.includes('slow') || lowerMessage.includes('memory')) {
      return 'performance';
    }
    
    if (lowerMessage.includes('aria') || lowerMessage.includes('accessibility') || lowerMessage.includes('a11y')) {
      return 'accessibility';
    }

    return 'javascript';
  }

  /**
   * Analyze mobile-specific errors
   */
  private analyzeMobileSpecificError(error: MobileConsoleError) {
    const message = error.message.toLowerCase();

    // Check for mobile-specific issues
    if (message.includes('touch') || message.includes('gesture')) {
      error.severity = 'high';
      this.addPerformanceIssue('rendering', 'high', 0, 0, 
        'Touch/gesture handling issue detected', 
        'Review touch event handlers and gesture libraries');
    }

    if (message.includes('viewport') || message.includes('orientation')) {
      error.severity = 'medium';
      this.addPerformanceIssue('rendering', 'medium', 0, 0,
        'Viewport/orientation issue detected',
        'Check responsive design and orientation handling');
    }

    if (message.includes('camera') || message.includes('geolocation') || message.includes('notification')) {
      error.severity = 'high';
    }

    if (message.includes('memory') && error.context?.viewport.width < 768) {
      error.severity = 'critical';
      this.addPerformanceIssue('memory', 'critical', 0, 0,
        'Memory issue on mobile device',
        'Optimize memory usage for mobile devices');
    }
  }

  /**
   * Check if request is mobile-unfriendly
   */
  private isMobileUnfriendlyRequest(request: Request): boolean {
    const url = request.url();
    const headers = request.headers();

    // Check for large images without optimization
    if (url.match(/\.(jpg|jpeg|png)$/i)) {
      if (!url.includes('webp') && !headers['accept']?.includes('webp')) {
        return true;
      }
    }

    // Check for uncompressed resources
    if (url.match(/\.(js|css)$/i)) {
      if (!headers['accept-encoding']?.includes('gzip')) {
        return true;
      }
    }

    // Check for desktop-only resources on mobile
    if (this.page.viewportSize()?.width < 768) {
      if (url.includes('desktop') || url.includes('large')) {
        return true;
      }
    }

    return false;
  }

  /**
   * Check if response is mobile-optimized
   */
  private isMobileOptimizedResponse(response: Response): boolean {
    const headers = response.headers();
    const url = response.url();

    // Check compression
    if (!headers['content-encoding']) {
      return false;
    }

    // Check caching headers
    if (!headers['cache-control'] && !headers['expires']) {
      return false;
    }

    // Check image optimization
    if (url.match(/\.(jpg|jpeg|png|webp)$/i)) {
      if (headers['content-type']?.includes('webp') || url.includes('webp')) {
        return true;
      }
      return false;
    }

    return true;
  }

  /**
   * Get cache status from response
   */
  private getCacheStatus(response: Response): string {
    const headers = response.headers();
    
    if (headers['cache-control']) {
      if (headers['cache-control'].includes('no-cache')) return 'no-cache';
      if (headers['cache-control'].includes('max-age')) return 'cached';
    }
    
    if (headers['expires']) return 'cached';
    if (headers['etag'] || headers['last-modified']) return 'conditional';
    
    return 'none';
  }

  /**
   * Get request start time (mock implementation)
   */
  private getRequestStartTime(request: Request): number {
    // In real implementation, you'd track this when request starts
    return Date.now() - 1000; // Mock: 1 second ago
  }

  /**
   * Get response size
   */
  private async getResponseSize(response: Response): Promise<number> {
    try {
      const buffer = await response.body();
      return buffer ? buffer.length : 0;
    } catch (error) {
      return 0;
    }
  }

  /**
   * Add performance issue
   */
  private addPerformanceIssue(
    type: PerformanceIssue['type'], 
    severity: PerformanceIssue['severity'],
    value: number,
    threshold: number,
    description: string,
    recommendation: string
  ) {
    this.performanceIssues.push({
      type,
      severity,
      value,
      threshold,
      description,
      recommendation
    });
  }

  /**
   * Collect performance metrics
   */
  private async collectPerformanceMetrics() {
    try {
      const metrics = await this.page.evaluate(() => {
        const performance = window.performance;
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        const paint = performance.getEntriesByType('paint');

        return {
          loadTime: navigation.loadEventEnd - navigation.fetchStart,
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.fetchStart,
          firstPaint: paint.find(p => p.name === 'first-paint')?.startTime || 0,
          firstContentfulPaint: paint.find(p => p.name === 'first-contentful-paint')?.startTime || 0,
          memory: (performance as any).memory ? {
            usedJSHeapSize: (performance as any).memory.usedJSHeapSize,
            totalJSHeapSize: (performance as any).memory.totalJSHeapSize,
            jsHeapSizeLimit: (performance as any).memory.jsHeapSizeLimit
          } : null
        };
      });

      // Analyze performance metrics
      if (metrics.loadTime > 5000) {
        this.addPerformanceIssue('network', 'high', metrics.loadTime, 5000,
          'Slow page load time', 'Optimize resources and reduce bundle size');
      }

      if (metrics.firstContentfulPaint > 3000) {
        this.addPerformanceIssue('rendering', 'medium', metrics.firstContentfulPaint, 3000,
          'Slow first contentful paint', 'Optimize critical rendering path');
      }

      if (metrics.memory && metrics.memory.usedJSHeapSize > 50 * 1024 * 1024) { // 50MB
        this.addPerformanceIssue('memory', 'high', metrics.memory.usedJSHeapSize, 50 * 1024 * 1024,
          'High memory usage', 'Optimize JavaScript memory usage');
      }

    } catch (error) {
      console.warn('Could not collect performance metrics:', error);
    }
  }

  /**
   * Generate monitoring summary
   */
  private generateSummary() {
    const errorsBySeverity = {
      critical: this.errors.filter(e => e.severity === 'critical').length,
      high: this.errors.filter(e => e.severity === 'high').length,
      medium: this.errors.filter(e => e.severity === 'medium').length,
      low: this.errors.filter(e => e.severity === 'low').length
    };

    const errorsByType = {
      javascript: this.errors.filter(e => e.type === 'javascript').length,
      network: this.errors.filter(e => e.type === 'network').length,
      security: this.errors.filter(e => e.type === 'security').length,
      performance: this.errors.filter(e => e.type === 'performance').length,
      accessibility: this.errors.filter(e => e.type === 'accessibility').length
    };

    const networkStats = {
      totalRequests: this.networkIssues.length,
      failedRequests: this.networkIssues.filter(n => n.error).length,
      slowRequests: this.networkIssues.filter(n => n.responseTime > 3000).length,
      unoptimizedRequests: this.networkIssues.filter(n => !n.mobileOptimized).length,
      uncachedRequests: this.networkIssues.filter(n => n.cacheStatus === 'none').length
    };

    return {
      totalErrors: this.errors.length,
      errorsBySeverity,
      errorsByType,
      networkStats,
      performanceIssues: this.performanceIssues.length,
      recommendations: this.generateRecommendations()
    };
  }

  /**
   * Generate recommendations based on found issues
   */
  private generateRecommendations(): string[] {
    const recommendations = [];

    // Error-based recommendations
    if (this.errors.filter(e => e.type === 'javascript').length > 0) {
      recommendations.push('Fix JavaScript errors to improve mobile stability');
    }

    if (this.errors.filter(e => e.type === 'network').length > 0) {
      recommendations.push('Optimize network requests for mobile connections');
    }

    if (this.errors.filter(e => e.severity === 'critical').length > 0) {
      recommendations.push('Prioritize fixing critical errors that may crash the application');
    }

    // Network-based recommendations
    const unoptimized = this.networkIssues.filter(n => !n.mobileOptimized).length;
    if (unoptimized > 0) {
      recommendations.push(`Optimize ${unoptimized} requests for mobile (compression, caching, image formats)`);
    }

    const slowRequests = this.networkIssues.filter(n => n.responseTime > 3000).length;
    if (slowRequests > 0) {
      recommendations.push(`Improve response times for ${slowRequests} slow requests`);
    }

    // Performance-based recommendations
    if (this.performanceIssues.filter(p => p.type === 'memory').length > 0) {
      recommendations.push('Optimize memory usage for better mobile performance');
    }

    if (this.performanceIssues.filter(p => p.type === 'rendering').length > 0) {
      recommendations.push('Optimize rendering performance for smoother mobile experience');
    }

    return recommendations;
  }

  /**
   * Test mobile console monitoring across devices
   */
  async testMobileConsoleMonitoring(url: string) {
    const results = [];

    // Test on key mobile devices
    const testDevices = MOBILE_DEVICE_MATRIX.filter(device => 
      ['iPhone 15', 'Samsung Galaxy S24 Ultra', 'iPhone SE'].includes(device.name)
    );

    for (const device of testDevices) {
      await this.page.setViewportSize(device.viewport);
      await this.startMonitoring(device.name);
      
      try {
        await this.page.goto(url);
        await this.page.waitForLoadState('networkidle');
        
        // Perform user interactions to trigger potential errors
        await this.simulateUserInteractions();
        
        // Wait for any async errors
        await this.page.waitForTimeout(5000);
        
      } catch (error) {
        console.log(`Error during testing on ${device.name}:`, error);
      }

      const monitoringResults = await this.stopMonitoring();
      
      if (monitoringResults) {
        results.push({
          device: device.name,
          ...monitoringResults
        });
      }
    }

    return {
      timestamp: new Date().toISOString(),
      url,
      testSuite: 'Mobile Console Monitoring',
      deviceResults: results,
      overallSummary: this.generateOverallSummary(results)
    };
  }

  /**
   * Simulate user interactions to trigger potential errors
   */
  private async simulateUserInteractions() {
    try {
      // Click various elements
      const clickableElements = await this.page.locator('button, a, [role="button"]').all();
      for (let i = 0; i < Math.min(clickableElements.length, 5); i++) {
        const element = clickableElements[i];
        if (await element.isVisible()) {
          await element.click();
          await this.page.waitForTimeout(1000);
        }
      }

      // Test form interactions
      const inputs = await this.page.locator('input, textarea').all();
      for (let i = 0; i < Math.min(inputs.length, 3); i++) {
        const input = inputs[i];
        if (await input.isVisible()) {
          await input.fill('test input');
          await this.page.waitForTimeout(500);
        }
      }

      // Test scroll performance
      await this.page.mouse.wheel(0, 500);
      await this.page.waitForTimeout(1000);

      // Test touch gestures (if applicable)
      if (this.page.viewportSize()?.width < 768) {
        await this.page.touchscreen.tap(100, 100);
        await this.page.waitForTimeout(500);
      }

    } catch (error) {
      // Interaction errors will be caught by error handlers
    }
  }

  /**
   * Generate overall summary across devices
   */
  private generateOverallSummary(results: any[]) {
    const totalErrors = results.reduce((sum, r) => sum + r.summary.totalErrors, 0);
    const totalNetworkIssues = results.reduce((sum, r) => sum + r.summary.networkStats.totalRequests, 0);
    const totalPerformanceIssues = results.reduce((sum, r) => sum + r.summary.performanceIssues, 0);

    const deviceScores = results.map(r => {
      const errorScore = Math.max(0, 100 - (r.summary.totalErrors * 10));
      const networkScore = Math.max(0, 100 - (r.summary.networkStats.failedRequests * 15));
      const performanceScore = Math.max(0, 100 - (r.summary.performanceIssues * 20));
      
      return (errorScore + networkScore + performanceScore) / 3;
    });

    const averageScore = deviceScores.reduce((sum, score) => sum + score, 0) / deviceScores.length;

    return {
      totalDevicesTested: results.length,
      totalErrorsFound: totalErrors,
      totalNetworkIssues,
      totalPerformanceIssues,
      averageQualityScore: Math.round(averageScore),
      grade: averageScore >= 90 ? 'A' : averageScore >= 80 ? 'B' : averageScore >= 70 ? 'C' : 'D',
      mostProblematicDevice: results.reduce((worst, current) => 
        current.summary.totalErrors > worst.summary.totalErrors ? current : worst, results[0])?.device,
      topIssueCategories: this.getTopIssueCategories(results),
      recommendations: [...new Set(results.flatMap(r => r.summary.recommendations))]
    };
  }

  /**
   * Get top issue categories across devices
   */
  private getTopIssueCategories(results: any[]) {
    const categories = {};

    results.forEach(r => {
      Object.entries(r.summary.errorsByType).forEach(([type, count]) => {
        categories[type] = (categories[type] || 0) + count;
      });
    });

    return Object.entries(categories)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([category, count]) => ({ category, count }));
  }
}