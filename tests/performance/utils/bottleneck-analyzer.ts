/**
 * Advanced Bottleneck Analyzer
 * Identifies, analyzes, and provides solutions for performance bottlenecks
 * Supports multiple analysis techniques and provides actionable recommendations
 */

import { performance } from 'perf_hooks';
import { Page } from 'playwright';

export interface BottleneckAnalysis {
  category: 'database' | 'api' | 'frontend' | 'network' | 'memory' | 'cpu';
  severity: 'critical' | 'high' | 'medium' | 'low';
  issue: string;
  impact: string;
  recommendation: string;
  estimatedImprovement: string;
  detectionMethod: string;
  affectedComponents: string[];
  metrics: { [key: string]: number };
  timestamp: number;
}

export interface ResourceBottleneck {
  type: 'script' | 'stylesheet' | 'image' | 'font' | 'xhr' | 'fetch';
  url: string;
  loadTime: number;
  size: number;
  blockingTime?: number;
  compressionRatio?: number;
  cacheStatus?: string;
}

export interface DatabaseBottleneck {
  queryType: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'COMPLEX';
  table?: string;
  executionTime: number;
  rowsAffected?: number;
  indexUsage?: 'yes' | 'no' | 'partial';
  explanation?: string;
}

export interface MemoryBottleneck {
  type: 'heap' | 'dom' | 'listeners' | 'timers';
  currentUsage: number;
  growthRate: number; // MB per minute
  leakIndicators: string[];
  retainedSize?: number;
}

export class BottleneckAnalyzer {
  private analysisHistory: BottleneckAnalysis[] = [];
  private thresholds = {
    database: {
      queryTime: { warning: 100, critical: 500 }, // ms
      connections: { warning: 80, critical: 100 }
    },
    api: {
      responseTime: { warning: 500, critical: 2000 }, // ms
      errorRate: { warning: 0.01, critical: 0.05 } // percentage
    },
    frontend: {
      domNodes: { warning: 1500, critical: 3000 },
      scriptExecution: { warning: 50, critical: 100 }, // ms
      paintTime: { warning: 16, critical: 33 } // ms (60fps = 16ms budget)
    },
    memory: {
      heapUsage: { warning: 50 * 1024 * 1024, critical: 100 * 1024 * 1024 }, // bytes
      leakRate: { warning: 1, critical: 5 } // MB per minute
    },
    network: {
      bandwidth: { warning: 1000000, critical: 500000 }, // bytes/second
      latency: { warning: 200, critical: 500 } // ms
    }
  };

  /**
   * Analyze database performance bottlenecks
   */
  async analyzeDatabaseBottlenecks(queries: DatabaseBottleneck[]): Promise<BottleneckAnalysis[]> {
    const bottlenecks: BottleneckAnalysis[] = [];

    queries.forEach(query => {
      const isSlowQuery = query.executionTime > this.thresholds.database.queryTime.warning;
      const isCritical = query.executionTime > this.thresholds.database.queryTime.critical;
      
      if (isSlowQuery) {
        let recommendation = 'Optimize query performance';
        let impact = `Query takes ${query.executionTime}ms to execute`;
        
        if (query.indexUsage === 'no') {
          recommendation = 'Add appropriate database indexes to improve query performance';
          impact += ' - Missing indexes detected';
        } else if (query.indexUsage === 'partial') {
          recommendation = 'Optimize existing indexes or add composite indexes';
          impact += ' - Partial index usage detected';
        }

        if (query.rowsAffected && query.rowsAffected > 10000) {
          recommendation += '. Consider pagination for large result sets';
          impact += ` - Processing ${query.rowsAffected} rows`;
        }

        bottlenecks.push({
          category: 'database',
          severity: isCritical ? 'critical' : 'high',
          issue: `Slow ${query.queryType} query on ${query.table || 'unknown table'}`,
          impact,
          recommendation,
          estimatedImprovement: isCritical ? '70-90% faster' : '30-50% faster',
          detectionMethod: 'Query execution time analysis',
          affectedComponents: [query.table || 'database'],
          metrics: {
            executionTime: query.executionTime,
            rowsAffected: query.rowsAffected || 0
          },
          timestamp: Date.now()
        });
      }
    });

    return bottlenecks;
  }

  /**
   * Analyze API endpoint bottlenecks
   */
  async analyzeApiBottlenecks(endpoints: Array<{
    url: string;
    method: string;
    responseTime: number;
    statusCode: number;
    payloadSize?: number;
    errorRate?: number;
  }>): Promise<BottleneckAnalysis[]> {
    const bottlenecks: BottleneckAnalysis[] = [];

    // Group by endpoint for better analysis
    const endpointGroups = new Map<string, typeof endpoints>();
    endpoints.forEach(endpoint => {
      const key = `${endpoint.method} ${endpoint.url}`;
      if (!endpointGroups.has(key)) {
        endpointGroups.set(key, []);
      }
      endpointGroups.get(key)!.push(endpoint);
    });

    endpointGroups.forEach((calls, endpoint) => {
      const avgResponseTime = calls.reduce((sum, call) => sum + call.responseTime, 0) / calls.length;
      const errorRate = calls.filter(call => call.statusCode >= 400).length / calls.length;
      const avgPayloadSize = calls.reduce((sum, call) => sum + (call.payloadSize || 0), 0) / calls.length;

      const isSlowApi = avgResponseTime > this.thresholds.api.responseTime.warning;
      const isCritical = avgResponseTime > this.thresholds.api.responseTime.critical;
      const hasHighErrorRate = errorRate > this.thresholds.api.errorRate.warning;

      if (isSlowApi || hasHighErrorRate) {
        let recommendation = 'Optimize API endpoint performance';
        let impact = `Average response time: ${Math.round(avgResponseTime)}ms`;
        
        if (avgPayloadSize > 1024 * 1024) { // 1MB
          recommendation = 'Implement response compression and pagination';
          impact += ` - Large payload size: ${Math.round(avgPayloadSize / 1024)}KB`;
        }
        
        if (hasHighErrorRate) {
          recommendation += '. Fix error handling and improve reliability';
          impact += ` - Error rate: ${Math.round(errorRate * 100)}%`;
        }

        bottlenecks.push({
          category: 'api',
          severity: isCritical || errorRate > this.thresholds.api.errorRate.critical ? 'critical' : 'high',
          issue: `Slow API endpoint: ${endpoint}`,
          impact,
          recommendation,
          estimatedImprovement: isCritical ? '60-80% faster' : '25-40% faster',
          detectionMethod: 'API response time monitoring',
          affectedComponents: [endpoint],
          metrics: {
            responseTime: avgResponseTime,
            errorRate: errorRate * 100,
            payloadSize: avgPayloadSize
          },
          timestamp: Date.now()
        });
      }
    });

    return bottlenecks;
  }

  /**
   * Analyze frontend performance bottlenecks using Playwright
   */
  async analyzeFrontendBottlenecks(page: Page): Promise<BottleneckAnalysis[]> {
    const bottlenecks: BottleneckAnalysis[] = [];

    // Analyze resource loading
    const resources = await this.analyzeResourceBottlenecks(page);
    resources.forEach(resource => {
      if (resource.loadTime > 2000) { // 2 second threshold
        bottlenecks.push({
          category: 'frontend',
          severity: resource.loadTime > 5000 ? 'critical' : 'high',
          issue: `Slow loading ${resource.type}: ${resource.url.split('/').pop()}`,
          impact: `Resource takes ${Math.round(resource.loadTime)}ms to load (${Math.round(resource.size / 1024)}KB)`,
          recommendation: this.getResourceOptimizationRecommendation(resource),
          estimatedImprovement: '40-70% faster loading',
          detectionMethod: 'Resource timing analysis',
          affectedComponents: [resource.url],
          metrics: {
            loadTime: resource.loadTime,
            size: resource.size,
            blockingTime: resource.blockingTime || 0
          },
          timestamp: Date.now()
        });
      }
    });

    // Analyze DOM performance
    const domMetrics = await page.evaluate(() => {
      return {
        domNodes: document.querySelectorAll('*').length,
        domDepth: this.calculateDOMDepth ? this.calculateDOMDepth() : 0,
        stylesheets: document.styleSheets.length,
        scripts: document.scripts.length,
        images: document.images.length
      };
    });

    if (domMetrics.domNodes > this.thresholds.frontend.domNodes.warning) {
      bottlenecks.push({
        category: 'frontend',
        severity: domMetrics.domNodes > this.thresholds.frontend.domNodes.critical ? 'critical' : 'medium',
        issue: `Excessive DOM complexity`,
        impact: `${domMetrics.domNodes} DOM nodes may cause layout and rendering slowdowns`,
        recommendation: 'Implement virtual scrolling, lazy loading, or component optimization to reduce DOM size',
        estimatedImprovement: '30-50% better rendering performance',
        detectionMethod: 'DOM node count analysis',
        affectedComponents: ['DOM structure'],
        metrics: domMetrics,
        timestamp: Date.now()
      });
    }

    // Analyze JavaScript performance
    const jsMetrics = await this.analyzeJavaScriptPerformance(page);
    if (jsMetrics.longTasks > 0) {
      bottlenecks.push({
        category: 'frontend',
        severity: jsMetrics.totalBlockingTime > 300 ? 'critical' : 'high',
        issue: `JavaScript blocking main thread`,
        impact: `${jsMetrics.longTasks} long tasks causing ${Math.round(jsMetrics.totalBlockingTime)}ms of blocking time`,
        recommendation: 'Break up long JavaScript tasks, implement code splitting, or move heavy computations to Web Workers',
        estimatedImprovement: '50-80% more responsive interactions',
        detectionMethod: 'Long task API monitoring',
        affectedComponents: ['JavaScript execution'],
        metrics: jsMetrics,
        timestamp: Date.now()
      });
    }

    return bottlenecks;
  }

  /**
   * Analyze resource loading bottlenecks
   */
  private async analyzeResourceBottlenecks(page: Page): Promise<ResourceBottleneck[]> {
    const resources: ResourceBottleneck[] = [];

    const resourceTimings = await page.evaluate(() => {
      return performance.getEntriesByType('resource').map((entry: any) => ({
        name: entry.name,
        entryType: entry.entryType,
        startTime: entry.startTime,
        duration: entry.duration,
        transferSize: entry.transferSize,
        encodedBodySize: entry.encodedBodySize,
        decodedBodySize: entry.decodedBodySize,
        initiatorType: entry.initiatorType
      }));
    });

    resourceTimings.forEach(timing => {
      const type = this.getResourceType(timing.name, timing.initiatorType);
      const compressionRatio = timing.encodedBodySize > 0 ? 
        timing.decodedBodySize / timing.encodedBodySize : 1;

      resources.push({
        type,
        url: timing.name,
        loadTime: timing.duration,
        size: timing.transferSize || timing.encodedBodySize,
        compressionRatio,
        cacheStatus: timing.transferSize === 0 ? 'cached' : 'network'
      });
    });

    return resources.filter(r => r.loadTime > 100); // Filter out very fast resources
  }

  /**
   * Analyze JavaScript performance using Long Tasks API
   */
  private async analyzeJavaScriptPerformance(page: Page): Promise<{
    longTasks: number;
    totalBlockingTime: number;
    maxTaskDuration: number;
    avgTaskDuration: number;
  }> {
    // Set up long task monitoring
    await page.evaluate(() => {
      if ('PerformanceObserver' in window) {
        window.longTasksData = { tasks: [] };
        
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            window.longTasksData.tasks.push({
              startTime: entry.startTime,
              duration: entry.duration
            });
          }
        });
        
        observer.observe({ entryTypes: ['longtask'] });
      }
    });

    // Wait for some time to collect data
    await page.waitForTimeout(3000);

    // Collect the data
    const longTaskData = await page.evaluate(() => {
      const data = window.longTasksData || { tasks: [] };
      const tasks = data.tasks;
      
      return {
        longTasks: tasks.length,
        totalBlockingTime: tasks.reduce((sum, task) => sum + Math.max(0, task.duration - 50), 0),
        maxTaskDuration: tasks.length > 0 ? Math.max(...tasks.map(t => t.duration)) : 0,
        avgTaskDuration: tasks.length > 0 ? tasks.reduce((sum, t) => sum + t.duration, 0) / tasks.length : 0
      };
    });

    return longTaskData;
  }

  /**
   * Analyze memory usage bottlenecks
   */
  async analyzeMemoryBottlenecks(measurements: Array<{
    timestamp: number;
    heapUsed: number;
    heapTotal: number;
    external: number;
    context?: string;
  }>): Promise<BottleneckAnalysis[]> {
    const bottlenecks: BottleneckAnalysis[] = [];

    if (measurements.length < 2) return bottlenecks;

    // Calculate memory growth rate
    const timeSpanMinutes = (measurements[measurements.length - 1].timestamp - measurements[0].timestamp) / (1000 * 60);
    const memoryGrowth = measurements[measurements.length - 1].heapUsed - measurements[0].heapUsed;
    const growthRatePerMinute = memoryGrowth / timeSpanMinutes;

    // Check for memory leaks
    if (growthRatePerMinute > this.thresholds.memory.leakRate.warning * 1024 * 1024) {
      bottlenecks.push({
        category: 'memory',
        severity: growthRatePerMinute > this.thresholds.memory.leakRate.critical * 1024 * 1024 ? 'critical' : 'high',
        issue: 'Potential memory leak detected',
        impact: `Memory growing at ${Math.round(growthRatePerMinute / 1024 / 1024)} MB/minute`,
        recommendation: 'Review component cleanup, event listener removal, and closure usage. Use browser dev tools to identify retained objects',
        estimatedImprovement: '60-90% memory usage reduction',
        detectionMethod: 'Memory growth rate analysis',
        affectedComponents: ['Memory management'],
        metrics: {
          growthRate: growthRatePerMinute,
          currentHeapUsed: measurements[measurements.length - 1].heapUsed,
          totalGrowth: memoryGrowth
        },
        timestamp: Date.now()
      });
    }

    // Check for excessive memory usage
    const currentMemoryUsage = measurements[measurements.length - 1].heapUsed;
    if (currentMemoryUsage > this.thresholds.memory.heapUsage.warning) {
      bottlenecks.push({
        category: 'memory',
        severity: currentMemoryUsage > this.thresholds.memory.heapUsage.critical ? 'critical' : 'medium',
        issue: 'High memory usage',
        impact: `Current heap usage: ${Math.round(currentMemoryUsage / 1024 / 1024)} MB`,
        recommendation: 'Optimize data structures, implement object pooling, and review caching strategies',
        estimatedImprovement: '30-50% memory usage reduction',
        detectionMethod: 'Memory usage threshold analysis',
        affectedComponents: ['Memory allocation'],
        metrics: {
          currentUsage: currentMemoryUsage,
          threshold: this.thresholds.memory.heapUsage.warning
        },
        timestamp: Date.now()
      });
    }

    return bottlenecks;
  }

  /**
   * Generate optimization recommendations based on bottleneck analysis
   */
  generateOptimizationPlan(bottlenecks: BottleneckAnalysis[]): {
    immediate: BottleneckAnalysis[];
    shortTerm: BottleneckAnalysis[];
    longTerm: BottleneckAnalysis[];
    estimatedImpact: string;
  } {
    const immediate = bottlenecks.filter(b => b.severity === 'critical');
    const shortTerm = bottlenecks.filter(b => b.severity === 'high');
    const longTerm = bottlenecks.filter(b => b.severity === 'medium' || b.severity === 'low');

    let estimatedImpact = 'Minor improvements expected';
    if (immediate.length > 0) {
      estimatedImpact = `Major performance improvements expected (${immediate.length} critical issues to fix)`;
    } else if (shortTerm.length > 0) {
      estimatedImpact = `Moderate performance improvements expected (${shortTerm.length} high-priority issues)`;
    }

    return {
      immediate,
      shortTerm,
      longTerm,
      estimatedImpact
    };
  }

  /**
   * Track bottleneck resolution progress
   */
  trackResolutionProgress(resolvedBottlenecks: string[]): {
    totalBottlenecks: number;
    resolvedCount: number;
    progressPercent: number;
    remainingCritical: number;
  } {
    const resolvedIds = new Set(resolvedBottlenecks);
    const resolved = this.analysisHistory.filter(b => resolvedIds.has(b.issue));
    const remainingCritical = this.analysisHistory
      .filter(b => !resolvedIds.has(b.issue) && b.severity === 'critical').length;

    return {
      totalBottlenecks: this.analysisHistory.length,
      resolvedCount: resolved.length,
      progressPercent: (resolved.length / this.analysisHistory.length) * 100,
      remainingCritical
    };
  }

  /**
   * Helper methods
   */
  private getResourceType(url: string, initiatorType: string): ResourceBottleneck['type'] {
    if (initiatorType === 'xmlhttprequest' || initiatorType === 'fetch') {
      return initiatorType as 'xhr' | 'fetch';
    }
    
    const extension = url.split('.').pop()?.toLowerCase();
    if (['js', 'mjs'].includes(extension || '')) return 'script';
    if (['css'].includes(extension || '')) return 'stylesheet';
    if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(extension || '')) return 'image';
    if (['woff', 'woff2', 'ttf', 'otf'].includes(extension || '')) return 'font';
    
    return 'script'; // Default fallback
  }

  private getResourceOptimizationRecommendation(resource: ResourceBottleneck): string {
    switch (resource.type) {
      case 'image':
        return 'Optimize image compression, implement lazy loading, use WebP format, or implement responsive images';
      case 'script':
        return 'Minimize JavaScript, implement code splitting, use async/defer loading, or move to CDN';
      case 'stylesheet':
        return 'Minimize CSS, remove unused styles, implement critical CSS, or combine stylesheets';
      case 'font':
        return 'Use font-display: swap, preload critical fonts, or implement font subsetting';
      default:
        return `Optimize ${resource.type} loading with compression, caching, or CDN delivery`;
    }
  }

  /**
   * Add bottlenecks to analysis history
   */
  addToHistory(bottlenecks: BottleneckAnalysis[]): void {
    this.analysisHistory.push(...bottlenecks);
  }

  /**
   * Get bottleneck analysis summary
   */
  getAnalysisSummary(): {
    totalBottlenecks: number;
    bySeverity: { [key: string]: number };
    byCategory: { [key: string]: number };
    topRecommendations: string[];
  } {
    const bySeverity = { critical: 0, high: 0, medium: 0, low: 0 };
    const byCategory = { database: 0, api: 0, frontend: 0, network: 0, memory: 0, cpu: 0 };
    
    this.analysisHistory.forEach(bottleneck => {
      bySeverity[bottleneck.severity]++;
      byCategory[bottleneck.category]++;
    });

    // Get top recommendations based on severity and impact
    const topRecommendations = this.analysisHistory
      .filter(b => b.severity === 'critical' || b.severity === 'high')
      .slice(0, 5)
      .map(b => b.recommendation);

    return {
      totalBottlenecks: this.analysisHistory.length,
      bySeverity,
      byCategory,
      topRecommendations
    };
  }

  /**
   * Clear analysis history
   */
  clearHistory(): void {
    this.analysisHistory = [];
  }
}