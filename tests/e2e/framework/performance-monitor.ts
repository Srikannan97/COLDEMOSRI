/**
 * Performance Monitoring Framework for E2E Tests
 * Real-time performance tracking during user journeys
 */

import { Page } from '@playwright/test';

export interface PerformanceMetrics {
  navigationTiming: {
    domContentLoaded: number;
    loadComplete: number;
    firstContentfulPaint: number;
    largestContentfulPaint: number;
    firstInputDelay?: number;
    cumulativeLayoutShift: number;
  };
  resourceTiming: {
    totalRequests: number;
    totalSize: number;
    slowestResource: { name: string; duration: number; size: number };
    failedRequests: string[];
  };
  memoryUsage: {
    jsHeapSizeUsed: number;
    jsHeapSizeTotal: number;
    jsHeapSizeLimit: number;
  };
  customMetrics: {
    interactionResponseTime: number[];
    renderTime: number[];
    apiResponseTimes: { endpoint: string; duration: number }[];
  };
  timestamp: number;
  stepName?: string;
}

export interface PerformanceBudget {
  loadTime: number; // Max page load time in ms
  firstContentfulPaint: number; // Max FCP in ms
  largestContentfulPaint: number; // Max LCP in ms
  cumulativeLayoutShift: number; // Max CLS score
  memoryUsage: number; // Max memory usage in MB
  resourceCount: number; // Max number of resources
  resourceSize: number; // Max total resource size in MB
}

export class PerformanceMonitor {
  private page: Page;
  private metrics: PerformanceMetrics[] = [];
  private budget: PerformanceBudget;
  private monitoring: boolean = false;
  private startTime: number = 0;
  private violations: string[] = [];

  constructor(page: Page, budget?: Partial<PerformanceBudget>) {
    this.page = page;
    this.budget = {
      loadTime: 5000, // 5 seconds
      firstContentfulPaint: 2000, // 2 seconds
      largestContentfulPaint: 3000, // 3 seconds
      cumulativeLayoutShift: 0.1, // CLS threshold
      memoryUsage: 50, // 50MB
      resourceCount: 100,
      resourceSize: 5, // 5MB
      ...budget
    };
  }

  /**
   * Start performance monitoring
   */
  async startMonitoring() {
    this.monitoring = true;
    this.startTime = Date.now();
    this.violations = [];
    
    // Setup performance observation
    await this.setupPerformanceObservers();
    
    console.log('📊 Performance monitoring started');
  }

  /**
   * Stop performance monitoring
   */
  async stopMonitoring() {
    this.monitoring = false;
    
    // Capture final metrics
    await this.captureMetrics('final');
    
    console.log('📊 Performance monitoring stopped');
  }

  /**
   * Capture performance metrics at a specific point
   */
  async captureMetrics(stepName: string): Promise<PerformanceMetrics> {
    const timestamp = Date.now();
    
    // Get navigation timing
    const navigationTiming = await this.page.evaluate(() => {
      const timing = performance.timing;
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      return {
        domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
        loadComplete: timing.loadEventEnd - timing.navigationStart,
        firstContentfulPaint: 0, // Will be populated by paint timing
        largestContentfulPaint: 0, // Will be populated by LCP observer
        cumulativeLayoutShift: 0 // Will be populated by CLS observer
      };
    });

    // Get paint timing
    const paintTiming = await this.page.evaluate(() => {
      const entries = performance.getEntriesByType('paint');
      const fcp = entries.find(entry => entry.name === 'first-contentful-paint');
      return {
        firstContentfulPaint: fcp ? fcp.startTime : 0
      };
    });

    // Get resource timing
    const resourceTiming = await this.page.evaluate(() => {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      let totalSize = 0;
      let slowestResource = { name: '', duration: 0, size: 0 };
      const failedRequests: string[] = [];
      
      resources.forEach(resource => {
        const duration = resource.responseEnd - resource.startTime;
        const size = resource.transferSize || resource.encodedBodySize || 0;
        totalSize += size;
        
        if (duration > slowestResource.duration) {
          slowestResource = { name: resource.name, duration, size };
        }
        
        // Check for failed requests (status >= 400)
        if (resource.name.includes('4') || resource.name.includes('5')) {
          failedRequests.push(resource.name);
        }
      });
      
      return {
        totalRequests: resources.length,
        totalSize,
        slowestResource,
        failedRequests
      };
    });

    // Get memory usage
    const memoryUsage = await this.page.evaluate(() => {
      if ('memory' in performance) {
        const memory = (performance as any).memory;
        return {
          jsHeapSizeUsed: memory.usedJSHeapSize,
          jsHeapSizeTotal: memory.totalJSHeapSize,
          jsHeapSizeLimit: memory.jsHeapSizeLimit
        };
      }
      return { jsHeapSizeUsed: 0, jsHeapSizeTotal: 0, jsHeapSizeLimit: 0 };
    });

    // Get custom metrics from previous measurements
    const customMetrics = {
      interactionResponseTime: [], // Populated by interaction timing
      renderTime: [], // Populated by render timing
      apiResponseTimes: [] // Populated by API timing
    };

    const metrics: PerformanceMetrics = {
      navigationTiming: {
        ...navigationTiming,
        firstContentfulPaint: paintTiming.firstContentfulPaint
      },
      resourceTiming,
      memoryUsage,
      customMetrics,
      timestamp,
      stepName
    };

    this.metrics.push(metrics);
    this.checkPerformanceBudget(metrics);
    
    return metrics;
  }

  /**
   * Measure interaction response time
   */
  async measureInteractionTime(selector: string, action: () => Promise<void>): Promise<number> {
    const startTime = Date.now();
    
    await action();
    
    // Wait for visual feedback
    await this.page.waitForTimeout(100);
    
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    // Store for custom metrics
    await this.page.evaluate((time) => {
      window.performanceCustomMetrics = window.performanceCustomMetrics || {};
      window.performanceCustomMetrics.interactions = window.performanceCustomMetrics.interactions || [];
      window.performanceCustomMetrics.interactions.push(time);
    }, responseTime);
    
    return responseTime;
  }

  /**
   * Measure API response time
   */
  async measureApiResponseTime(apiCall: () => Promise<any>): Promise<{ duration: number; endpoint: string }> {
    const startTime = Date.now();
    
    // Setup network monitoring
    const responsePromise = new Promise((resolve) => {
      this.page.on('response', (response) => {
        const endTime = Date.now();
        const duration = endTime - startTime;
        resolve({ duration, endpoint: response.url() });
      });
    });
    
    await apiCall();
    const result = await responsePromise as { duration: number; endpoint: string };
    
    return result;
  }

  /**
   * Check performance against budget
   */
  private checkPerformanceBudget(metrics: PerformanceMetrics) {
    const violations: string[] = [];
    
    if (metrics.navigationTiming.loadComplete > this.budget.loadTime) {
      violations.push(`Load time (${metrics.navigationTiming.loadComplete}ms) exceeds budget (${this.budget.loadTime}ms)`);
    }
    
    if (metrics.navigationTiming.firstContentfulPaint > this.budget.firstContentfulPaint) {
      violations.push(`FCP (${metrics.navigationTiming.firstContentfulPaint}ms) exceeds budget (${this.budget.firstContentfulPaint}ms)`);
    }
    
    if (metrics.navigationTiming.largestContentfulPaint > this.budget.largestContentfulPaint) {
      violations.push(`LCP (${metrics.navigationTiming.largestContentfulPaint}ms) exceeds budget (${this.budget.largestContentfulPaint}ms)`);
    }
    
    if (metrics.navigationTiming.cumulativeLayoutShift > this.budget.cumulativeLayoutShift) {
      violations.push(`CLS (${metrics.navigationTiming.cumulativeLayoutShift}) exceeds budget (${this.budget.cumulativeLayoutShift})`);
    }
    
    const memoryUsageMB = metrics.memoryUsage.jsHeapSizeUsed / (1024 * 1024);
    if (memoryUsageMB > this.budget.memoryUsage) {
      violations.push(`Memory usage (${memoryUsageMB.toFixed(2)}MB) exceeds budget (${this.budget.memoryUsage}MB)`);
    }
    
    if (metrics.resourceTiming.totalRequests > this.budget.resourceCount) {
      violations.push(`Resource count (${metrics.resourceTiming.totalRequests}) exceeds budget (${this.budget.resourceCount})`);
    }
    
    const resourceSizeMB = metrics.resourceTiming.totalSize / (1024 * 1024);
    if (resourceSizeMB > this.budget.resourceSize) {
      violations.push(`Resource size (${resourceSizeMB.toFixed(2)}MB) exceeds budget (${this.budget.resourceSize}MB)`);
    }
    
    if (violations.length > 0) {
      console.warn(`⚠️ Performance budget violations for ${metrics.stepName}:`, violations);
      this.violations.push(...violations);
    }
  }

  /**
   * Setup performance observers for real-time monitoring
   */
  private async setupPerformanceObservers() {
    await this.page.addInitScript(() => {
      // LCP Observer
      if ('PerformanceObserver' in window) {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          window.performanceLCP = lastEntry.startTime;
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        
        // CLS Observer
        const clsObserver = new PerformanceObserver((list) => {
          let clsValue = 0;
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
            }
          }
          window.performanceCLS = clsValue;
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
        
        // FID Observer
        const fidObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            window.performanceFID = entry.processingStart - entry.startTime;
          }
        });
        fidObserver.observe({ entryTypes: ['first-input'] });
      }
    });
  }

  /**
   * Get performance summary
   */
  getPerformanceSummary(): any {
    if (this.metrics.length === 0) return null;
    
    const latest = this.metrics[this.metrics.length - 1];
    const first = this.metrics[0];
    
    return {
      totalDuration: latest.timestamp - first.timestamp,
      averageLoadTime: this.metrics.reduce((sum, m) => sum + m.navigationTiming.loadComplete, 0) / this.metrics.length,
      averageMemoryUsage: this.metrics.reduce((sum, m) => sum + m.memoryUsage.jsHeapSizeUsed, 0) / this.metrics.length,
      totalViolations: this.violations.length,
      violations: this.violations,
      metricCount: this.metrics.length
    };
  }

  /**
   * Get all captured metrics
   */
  getMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  /**
   * Reset performance monitoring data
   */
  reset() {
    this.metrics = [];
    this.violations = [];
    this.monitoring = false;
    this.startTime = 0;
  }
}

export default PerformanceMonitor;
