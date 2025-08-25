/**
 * Performance Monitoring System
 * Dashboard loading time tracking, API response time monitoring, and user experience metrics
 */

import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from '../../types/database';

export interface PerformanceMetric {
  id?: string;
  userId?: string;
  sessionId: string;
  metricType: 'load_time' | 'api_response' | 'render_time' | 'memory_usage' | 'network' | 'user_timing';
  metricName: string;
  value: number;
  unit: 'ms' | 'bytes' | 'count' | 'percentage';
  timestamp: Date;
  url?: string;
  userAgent?: string;
  metadata?: Record<string, any>;
}

export interface APIPerformanceMetric extends PerformanceMetric {
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  statusCode: number;
  requestSize?: number;
  responseSize?: number;
  cacheHit?: boolean;
}

export interface PagePerformanceMetric extends PerformanceMetric {
  page: string;
  navigation: {
    domContentLoaded: number;
    loadComplete: number;
    firstPaint: number;
    firstContentfulPaint: number;
    largestContentfulPaint: number;
    firstInputDelay: number;
    cumulativeLayoutShift: number;
    timeToInteractive: number;
  };
  resources: ResourceTiming[];
}

export interface ResourceTiming {
  name: string;
  type: 'script' | 'stylesheet' | 'image' | 'font' | 'fetch' | 'other';
  duration: number;
  size: number;
  cacheHit: boolean;
}

export interface PerformanceBenchmark {
  metricName: string;
  target: number;
  warning: number;
  critical: number;
  unit: string;
}

export interface PerformanceAlert {
  id: string;
  type: 'threshold' | 'anomaly' | 'trend';
  severity: 'low' | 'medium' | 'high' | 'critical';
  metricName: string;
  threshold: number;
  actualValue: number;
  message: string;
  affectedUsers: number;
  timestamp: Date;
  resolved?: boolean;
}

export interface PerformanceReport {
  timeframe: string;
  overview: {
    totalPageLoads: number;
    averageLoadTime: number;
    averageApiResponseTime: number;
    slowLoadPercentage: number;
    errorRate: number;
  };
  metrics: {
    [key: string]: {
      average: number;
      median: number;
      p95: number;
      p99: number;
      min: number;
      max: number;
      trend: 'improving' | 'degrading' | 'stable';
    };
  };
  topSlowPages: Array<{
    page: string;
    averageLoadTime: number;
    visits: number;
  }>;
  topSlowApis: Array<{
    endpoint: string;
    averageResponseTime: number;
    requests: number;
  }>;
  alerts: PerformanceAlert[];
}

export class PerformanceMonitor {
  private client: SupabaseClient<Database>;
  private metricsQueue: PerformanceMetric[] = [];
  private batchSize = 25;
  private flushInterval = 10000; // 10 seconds
  private flushTimer: NodeJS.Timeout | null = null;
  private benchmarks = new Map<string, PerformanceBenchmark>();
  private observers = new Map<string, PerformanceObserver>();
  private alerts: PerformanceAlert[] = [];
  private subscribers = new Map<string, Set<(alert: PerformanceAlert) => void>>();
  private sessionId: string;

  constructor(client: SupabaseClient<Database>) {
    this.client = client;
    this.sessionId = this.generateSessionId();
    this.setupDefaultBenchmarks();
    this.initializeWebPerformanceAPI();
    this.startBatchFlush();
  }

  /**
   * Track page load performance
   */
  async trackPageLoad(
    userId?: string,
    page?: string,
    additionalMetrics: Record<string, any> = {}
  ): Promise<void> {
    if (typeof window === 'undefined') return;

    try {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const paint = performance.getEntriesByType('paint');
      
      const firstPaint = paint.find(p => p.name === 'first-paint')?.startTime || 0;
      const firstContentfulPaint = paint.find(p => p.name === 'first-contentful-paint')?.startTime || 0;

      // Get LCP, FID, CLS from Web Vitals if available
      const largestContentfulPaint = await this.getLCP();
      const firstInputDelay = await this.getFID();
      const cumulativeLayoutShift = await this.getCLS();

      const performanceData: PagePerformanceMetric = {
        userId,
        sessionId: this.sessionId,
        metricType: 'load_time',
        metricName: 'page_load',
        value: navigation.loadEventEnd - navigation.fetchStart,
        unit: 'ms',
        timestamp: new Date(),
        url: window.location.href,
        userAgent: navigator.userAgent,
        page: page || window.location.pathname,
        navigation: {
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.fetchStart,
          loadComplete: navigation.loadEventEnd - navigation.fetchStart,
          firstPaint,
          firstContentfulPaint,
          largestContentfulPaint,
          firstInputDelay,
          cumulativeLayoutShift,
          timeToInteractive: await this.getTTI()
        },
        resources: this.getResourceTimings(),
        metadata: additionalMetrics
      };

      await this.recordMetric(performanceData);

      // Check for performance issues
      this.checkPerformanceThresholds(performanceData);

    } catch (error) {
      console.error('Error tracking page load performance:', error);
    }
  }

  /**
   * Track API response time
   */
  async trackAPICall(
    endpoint: string,
    method: APIPerformanceMetric['method'],
    responseTime: number,
    statusCode: number,
    requestSize?: number,
    responseSize?: number,
    cacheHit = false,
    userId?: string,
    metadata: Record<string, any> = {}
  ): Promise<void> {
    const metric: APIPerformanceMetric = {
      userId,
      sessionId: this.sessionId,
      metricType: 'api_response',
      metricName: 'api_call',
      value: responseTime,
      unit: 'ms',
      timestamp: new Date(),
      endpoint,
      method,
      statusCode,
      requestSize,
      responseSize,
      cacheHit,
      metadata
    };

    await this.recordMetric(metric);
    this.checkAPIPerformanceThresholds(metric);
  }

  /**
   * Track custom user timing
   */
  async trackUserTiming(
    name: string,
    duration: number,
    userId?: string,
    metadata: Record<string, any> = {}
  ): Promise<void> {
    const metric: PerformanceMetric = {
      userId,
      sessionId: this.sessionId,
      metricType: 'user_timing',
      metricName: name,
      value: duration,
      unit: 'ms',
      timestamp: new Date(),
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      metadata
    };

    await this.recordMetric(metric);
  }

  /**
   * Track memory usage
   */
  async trackMemoryUsage(userId?: string): Promise<void> {
    if (typeof window === 'undefined' || !(performance as any).memory) return;

    const memory = (performance as any).memory;
    
    const metrics: PerformanceMetric[] = [
      {
        userId,
        sessionId: this.sessionId,
        metricType: 'memory_usage',
        metricName: 'heap_used',
        value: memory.usedJSHeapSize,
        unit: 'bytes',
        timestamp: new Date(),
        metadata: { total: memory.totalJSHeapSize, limit: memory.jsHeapSizeLimit }
      },
      {
        userId,
        sessionId: this.sessionId,
        metricType: 'memory_usage',
        metricName: 'heap_total',
        value: memory.totalJSHeapSize,
        unit: 'bytes',
        timestamp: new Date()
      }
    ];

    for (const metric of metrics) {
      await this.recordMetric(metric);
    }
  }

  /**
   * Set performance benchmark
   */
  setBenchmark(
    metricName: string,
    target: number,
    warning: number,
    critical: number,
    unit: string
  ): void {
    this.benchmarks.set(metricName, {
      metricName,
      target,
      warning,
      critical,
      unit
    });
  }

  /**
   * Subscribe to performance alerts
   */
  subscribeToAlerts(
    alertType: string,
    callback: (alert: PerformanceAlert) => void
  ): () => void {
    if (!this.subscribers.has(alertType)) {
      this.subscribers.set(alertType, new Set());
    }
    
    this.subscribers.get(alertType)!.add(callback);
    
    return () => {
      const subs = this.subscribers.get(alertType);
      if (subs) {
        subs.delete(callback);
        if (subs.size === 0) {
          this.subscribers.delete(alertType);
        }
      }
    };
  }

  /**
   * Generate performance report
   */
  async generateReport(
    timeframe = '24h',
    userId?: string
  ): Promise<PerformanceReport> {
    try {
      const timeFilter = this.getTimeFilter(timeframe);
      const userFilter = userId ? `AND user_id = '${userId}'` : '';

      // Get performance metrics from database
      const { data: metrics, error } = await this.client
        .from('performance_metrics')
        .select('*')
        .gte('timestamp', timeFilter);

      if (error) throw error;

      const filteredMetrics = metrics || [];
      const totalPageLoads = filteredMetrics.filter(m => m.metric_name === 'page_load').length;
      
      // Calculate overview metrics
      const loadTimes = filteredMetrics
        .filter(m => m.metric_name === 'page_load')
        .map(m => m.value);
      
      const apiTimes = filteredMetrics
        .filter(m => m.metric_name === 'api_call')
        .map(m => m.value);

      const averageLoadTime = this.calculateAverage(loadTimes);
      const averageApiResponseTime = this.calculateAverage(apiTimes);
      const slowLoadPercentage = this.calculateSlowLoadPercentage(loadTimes);

      // Group metrics by type for analysis
      const groupedMetrics: { [key: string]: number[] } = {};
      filteredMetrics.forEach(metric => {
        if (!groupedMetrics[metric.metric_name]) {
          groupedMetrics[metric.metric_name] = [];
        }
        groupedMetrics[metric.metric_name].push(metric.value);
      });

      // Calculate statistics for each metric
      const metricsAnalysis: PerformanceReport['metrics'] = {};
      Object.entries(groupedMetrics).forEach(([metricName, values]) => {
        metricsAnalysis[metricName] = this.calculateStatistics(values);
      });

      // Get top slow pages and APIs
      const topSlowPages = await this.getTopSlowPages(timeFilter, userFilter);
      const topSlowApis = await this.getTopSlowApis(timeFilter, userFilter);

      return {
        timeframe,
        overview: {
          totalPageLoads,
          averageLoadTime,
          averageApiResponseTime,
          slowLoadPercentage,
          errorRate: this.calculateErrorRate(filteredMetrics)
        },
        metrics: metricsAnalysis,
        topSlowPages,
        topSlowApis,
        alerts: this.alerts.filter(alert => 
          new Date(alert.timestamp).getTime() > Date.now() - this.parseTimeframe(timeframe)
        )
      };

    } catch (error) {
      console.error('Error generating performance report:', error);
      throw error;
    }
  }

  /**
   * Get current performance status
   */
  async getPerformanceStatus(): Promise<{
    status: 'good' | 'warning' | 'critical';
    activeAlerts: number;
    averageLoadTime: number;
    averageApiTime: number;
    memoryUsage: number;
  }> {
    const recentMetrics = await this.getRecentMetrics(300000); // 5 minutes
    
    const loadTimes = recentMetrics
      .filter(m => m.metricName === 'page_load')
      .map(m => m.value);
    
    const apiTimes = recentMetrics
      .filter(m => m.metricName === 'api_call')
      .map(m => m.value);

    const memoryMetrics = recentMetrics
      .filter(m => m.metricName === 'heap_used')
      .map(m => m.value);

    const activeAlerts = this.alerts.filter(alert => !alert.resolved).length;
    let status: 'good' | 'warning' | 'critical' = 'good';

    if (activeAlerts > 0) {
      const criticalAlerts = this.alerts.filter(
        alert => !alert.resolved && alert.severity === 'critical'
      );
      status = criticalAlerts.length > 0 ? 'critical' : 'warning';
    }

    return {
      status,
      activeAlerts,
      averageLoadTime: this.calculateAverage(loadTimes),
      averageApiTime: this.calculateAverage(apiTimes),
      memoryUsage: memoryMetrics.length > 0 ? memoryMetrics[memoryMetrics.length - 1] : 0
    };
  }

  /**
   * Record performance metric
   */
  private async recordMetric(metric: PerformanceMetric): Promise<void> {
    this.metricsQueue.push(metric);

    if (this.metricsQueue.length >= this.batchSize) {
      await this.flushMetrics();
    }
  }

  /**
   * Flush metrics to database
   */
  private async flushMetrics(): Promise<void> {
    if (this.metricsQueue.length === 0) return;

    const metricsToFlush = this.metricsQueue.splice(0, this.batchSize);
    
    try {
      const { error } = await this.client
        .from('performance_metrics')
        .insert(metricsToFlush.map(metric => ({
          user_id: metric.userId,
          session_id: metric.sessionId,
          metric_type: metric.metricType,
          metric_name: metric.metricName,
          value: metric.value,
          unit: metric.unit,
          timestamp: metric.timestamp.toISOString(),
          url: metric.url,
          user_agent: metric.userAgent,
          metadata: metric.metadata
        })));

      if (error) {
        console.error('Error flushing performance metrics:', error);
        this.metricsQueue.unshift(...metricsToFlush);
      }
    } catch (error) {
      console.error('Error flushing metrics:', error);
      this.metricsQueue.unshift(...metricsToFlush);
    }
  }

  /**
   * Initialize Web Performance APIs
   */
  private initializeWebPerformanceAPI(): void {
    if (typeof window === 'undefined') return;

    try {
      // Set up Performance Observer for various entry types
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          this.processPerformanceEntry(entry);
        });
      });

      observer.observe({ entryTypes: ['navigation', 'paint', 'largest-contentful-paint', 'first-input'] });
      this.observers.set('main', observer);

      // Set up Resource Observer
      const resourceObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          if (entry.entryType === 'resource') {
            this.processResourceEntry(entry as PerformanceResourceTiming);
          }
        });
      });

      resourceObserver.observe({ entryTypes: ['resource'] });
      this.observers.set('resource', resourceObserver);

    } catch (error) {
      console.warn('Performance Observer not supported:', error);
    }
  }

  /**
   * Process performance entries from Performance Observer
   */
  private processPerformanceEntry(entry: PerformanceEntry): void {
    const metric: PerformanceMetric = {
      sessionId: this.sessionId,
      metricType: this.mapEntryType(entry.entryType),
      metricName: entry.name,
      value: entry.duration || entry.startTime,
      unit: 'ms',
      timestamp: new Date(),
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      metadata: { entryType: entry.entryType }
    };

    this.recordMetric(metric);
  }

  /**
   * Process resource timing entries
   */
  private processResourceEntry(entry: PerformanceResourceTiming): void {
    const metric: PerformanceMetric = {
      sessionId: this.sessionId,
      metricType: 'network',
      metricName: 'resource_load',
      value: entry.responseEnd - entry.requestStart,
      unit: 'ms',
      timestamp: new Date(),
      metadata: {
        name: entry.name,
        size: entry.transferSize,
        cacheHit: entry.transferSize === 0,
        type: this.getResourceType(entry.name)
      }
    };

    this.recordMetric(metric);
  }

  /**
   * Setup default performance benchmarks
   */
  private setupDefaultBenchmarks(): void {
    this.setBenchmark('page_load', 2000, 3000, 5000, 'ms');
    this.setBenchmark('api_call', 500, 1000, 2000, 'ms');
    this.setBenchmark('first_contentful_paint', 1500, 2500, 4000, 'ms');
    this.setBenchmark('largest_contentful_paint', 2500, 4000, 6000, 'ms');
    this.setBenchmark('first_input_delay', 100, 250, 500, 'ms');
    this.setBenchmark('cumulative_layout_shift', 0.1, 0.15, 0.25, 'score');
  }

  /**
   * Check performance thresholds
   */
  private checkPerformanceThresholds(metric: PerformanceMetric): void {
    const benchmark = this.benchmarks.get(metric.metricName);
    if (!benchmark) return;

    let severity: PerformanceAlert['severity'] = 'low';
    let message = '';

    if (metric.value >= benchmark.critical) {
      severity = 'critical';
      message = `${metric.metricName} is critically slow: ${metric.value}${metric.unit} (threshold: ${benchmark.critical}${benchmark.unit})`;
    } else if (metric.value >= benchmark.warning) {
      severity = 'medium';
      message = `${metric.metricName} is slower than expected: ${metric.value}${metric.unit} (threshold: ${benchmark.warning}${benchmark.unit})`;
    } else if (metric.value >= benchmark.target) {
      severity = 'low';
      message = `${metric.metricName} exceeded target: ${metric.value}${metric.unit} (target: ${benchmark.target}${benchmark.unit})`;
    }

    if (severity !== 'low' || metric.value >= benchmark.target) {
      const alert: PerformanceAlert = {
        id: this.generateAlertId(),
        type: 'threshold',
        severity,
        metricName: metric.metricName,
        threshold: benchmark.target,
        actualValue: metric.value,
        message,
        affectedUsers: 1,
        timestamp: new Date()
      };

      this.alerts.push(alert);
      this.notifyAlertSubscribers(alert);
    }
  }

  /**
   * Check API performance thresholds
   */
  private checkAPIPerformanceThresholds(metric: APIPerformanceMetric): void {
    if (metric.statusCode >= 400) {
      const alert: PerformanceAlert = {
        id: this.generateAlertId(),
        type: 'threshold',
        severity: metric.statusCode >= 500 ? 'high' : 'medium',
        metricName: 'api_error',
        threshold: 200,
        actualValue: metric.statusCode,
        message: `API error on ${metric.endpoint}: ${metric.statusCode}`,
        affectedUsers: 1,
        timestamp: new Date()
      };

      this.alerts.push(alert);
      this.notifyAlertSubscribers(alert);
    }

    this.checkPerformanceThresholds(metric);
  }

  /**
   * Utility methods
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateAlertId(): string {
    return `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private mapEntryType(entryType: string): PerformanceMetric['metricType'] {
    const mapping: { [key: string]: PerformanceMetric['metricType'] } = {
      'navigation': 'load_time',
      'paint': 'render_time',
      'largest-contentful-paint': 'render_time',
      'first-input': 'user_timing',
      'resource': 'network'
    };
    return mapping[entryType] || 'user_timing';
  }

  private getResourceType(url: string): string {
    if (url.includes('.js')) return 'script';
    if (url.includes('.css')) return 'stylesheet';
    if (url.match(/\.(png|jpg|jpeg|gif|svg|webp)$/)) return 'image';
    if (url.includes('.woff')) return 'font';
    return 'other';
  }

  private getTimeFilter(timeframe: string): string {
    const now = new Date();
    const hours = timeframe.endsWith('h') ? parseInt(timeframe) : 24;
    const filterDate = new Date(now.getTime() - hours * 60 * 60 * 1000);
    return filterDate.toISOString();
  }

  private parseTimeframe(timeframe: string): number {
    const hours = timeframe.endsWith('h') ? parseInt(timeframe) : 24;
    return hours * 60 * 60 * 1000;
  }

  private calculateAverage(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  }

  private calculateStatistics(values: number[]): {
    average: number;
    median: number;
    p95: number;
    p99: number;
    min: number;
    max: number;
    trend: 'improving' | 'degrading' | 'stable';
  } {
    if (values.length === 0) {
      return {
        average: 0,
        median: 0,
        p95: 0,
        p99: 0,
        min: 0,
        max: 0,
        trend: 'stable'
      };
    }

    const sorted = values.slice().sort((a, b) => a - b);
    const len = sorted.length;

    return {
      average: this.calculateAverage(values),
      median: len % 2 === 0 ? (sorted[len/2 - 1] + sorted[len/2]) / 2 : sorted[Math.floor(len/2)],
      p95: sorted[Math.floor(len * 0.95)],
      p99: sorted[Math.floor(len * 0.99)],
      min: sorted[0],
      max: sorted[len - 1],
      trend: 'stable' // Simplified for now
    };
  }

  private calculateSlowLoadPercentage(loadTimes: number[]): number {
    if (loadTimes.length === 0) return 0;
    const slowLoads = loadTimes.filter(time => time > 3000).length;
    return (slowLoads / loadTimes.length) * 100;
  }

  private calculateErrorRate(metrics: any[]): number {
    const apiCalls = metrics.filter(m => m.metric_name === 'api_call');
    if (apiCalls.length === 0) return 0;
    
    const errors = apiCalls.filter(m => 
      m.metadata?.statusCode && m.metadata.statusCode >= 400
    ).length;
    
    return (errors / apiCalls.length) * 100;
  }

  private async getTopSlowPages(timeFilter: string, userFilter: string): Promise<Array<{
    page: string;
    averageLoadTime: number;
    visits: number;
  }>> {
    // Implementation would query database for slow pages
    return [];
  }

  private async getTopSlowApis(timeFilter: string, userFilter: string): Promise<Array<{
    endpoint: string;
    averageResponseTime: number;
    requests: number;
  }>> {
    // Implementation would query database for slow APIs
    return [];
  }

  private async getRecentMetrics(timeWindow: number): Promise<PerformanceMetric[]> {
    // Implementation would query recent metrics
    return [];
  }

  private notifyAlertSubscribers(alert: PerformanceAlert): void {
    this.subscribers.forEach((callbacks, alertType) => {
      if (alertType === 'all' || alertType === alert.type) {
        callbacks.forEach(callback => {
          try {
            callback(alert);
          } catch (error) {
            console.error('Error notifying alert subscriber:', error);
          }
        });
      }
    });
  }

  // Web Vitals helpers
  private async getLCP(): Promise<number> {
    return new Promise((resolve) => {
      try {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          resolve(lastEntry.startTime);
          observer.disconnect();
        });
        observer.observe({ entryTypes: ['largest-contentful-paint'] });
        
        // Timeout after 10 seconds
        setTimeout(() => resolve(0), 10000);
      } catch {
        resolve(0);
      }
    });
  }

  private async getFID(): Promise<number> {
    return new Promise((resolve) => {
      try {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const firstEntry = entries[0];
          resolve(firstEntry.processingStart - firstEntry.startTime);
          observer.disconnect();
        });
        observer.observe({ entryTypes: ['first-input'] });
        
        // Timeout after 10 seconds
        setTimeout(() => resolve(0), 10000);
      } catch {
        resolve(0);
      }
    });
  }

  private async getCLS(): Promise<number> {
    return new Promise((resolve) => {
      let clsValue = 0;
      try {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
            }
          });
        });
        observer.observe({ entryTypes: ['layout-shift'] });
        
        // Calculate CLS after page load
        window.addEventListener('beforeunload', () => {
          resolve(clsValue);
          observer.disconnect();
        });
        
        // Timeout after 30 seconds
        setTimeout(() => {
          resolve(clsValue);
          observer.disconnect();
        }, 30000);
      } catch {
        resolve(0);
      }
    });
  }

  private async getTTI(): Promise<number> {
    // Simplified TTI calculation
    return new Promise((resolve) => {
      if (document.readyState === 'complete') {
        resolve(performance.now());
      } else {
        window.addEventListener('load', () => {
          resolve(performance.now());
        });
      }
    });
  }

  private getResourceTimings(): ResourceTiming[] {
    if (typeof window === 'undefined') return [];

    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    
    return resources.map(resource => ({
      name: resource.name,
      type: this.getResourceType(resource.name) as ResourceTiming['type'],
      duration: resource.responseEnd - resource.requestStart,
      size: resource.transferSize || 0,
      cacheHit: resource.transferSize === 0
    }));
  }

  private startBatchFlush(): void {
    this.flushTimer = setInterval(() => {
      this.flushMetrics();
    }, this.flushInterval);
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }

    // Disconnect performance observers
    this.observers.forEach(observer => {
      observer.disconnect();
    });
    this.observers.clear();

    // Flush remaining metrics
    this.flushMetrics();
    
    this.metricsQueue = [];
    this.alerts = [];
    this.subscribers.clear();
  }
}

// Singleton instance
let performanceMonitor: PerformanceMonitor | null = null;

export const getPerformanceMonitor = (client?: SupabaseClient<Database>): PerformanceMonitor => {
  if (!performanceMonitor && client) {
    performanceMonitor = new PerformanceMonitor(client);
  }
  if (!performanceMonitor) {
    throw new Error('PerformanceMonitor not initialized. Provide a Supabase client.');
  }
  return performanceMonitor;
};

export const initializePerformanceMonitor = (client: SupabaseClient<Database>): PerformanceMonitor => {
  performanceMonitor = new PerformanceMonitor(client);
  return performanceMonitor;
};