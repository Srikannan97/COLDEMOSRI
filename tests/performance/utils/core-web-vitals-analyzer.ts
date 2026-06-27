/**
 * Core Web Vitals Analyzer
 * Specialized analyzer for measuring and reporting Core Web Vitals metrics
 * Supports LCP, FID, CLS, FCP, TTI with real-time monitoring
 */

import { Page } from 'playwright';
import { PerformanceMetricsCollector } from './performance-metrics-collector';

export interface CoreWebVitalsMetrics {
  lcp?: number; // Largest Contentful Paint
  fid?: number; // First Input Delay  
  cls?: number; // Cumulative Layout Shift
  fcp?: number; // First Contentful Paint
  tti?: number; // Time to Interactive
  inp?: number; // Interaction to Next Paint (new metric)
}

export interface CoreWebVitalsThresholds {
  lcp: { good: number; needsImprovement: number };
  fid: { good: number; needsImprovement: number };
  cls: { good: number; needsImprovement: number };
  fcp: { good: number; needsImprovement: number };
  tti: { good: number; needsImprovement: number };
  inp: { good: number; needsImprovement: number };
}

export interface CoreWebVitalsReport {
  url: string;
  timestamp: number;
  metrics: CoreWebVitalsMetrics;
  scores: { [key: string]: 'good' | 'needs-improvement' | 'poor' };
  recommendations: string[];
  device: 'mobile' | 'desktop' | 'tablet';
  networkCondition?: string;
}

export class CoreWebVitalsAnalyzer {
  private page: Page;
  private metricsCollector: PerformanceMetricsCollector;
  private thresholds: CoreWebVitalsThresholds;

  constructor(page: Page, metricsCollector?: PerformanceMetricsCollector) {
    this.page = page;
    this.metricsCollector = metricsCollector || new PerformanceMetricsCollector();
    this.thresholds = {
      lcp: { good: 2500, needsImprovement: 4000 },
      fid: { good: 100, needsImprovement: 300 },
      cls: { good: 0.1, needsImprovement: 0.25 },
      fcp: { good: 1800, needsImprovement: 3000 },
      tti: { good: 3800, needsImprovement: 7300 },
      inp: { good: 200, needsImprovement: 500 }
    };
  }

  /**
   * Initialize Core Web Vitals monitoring on the page
   */
  async initializeMonitoring(): Promise<void> {
    await this.page.addInitScript(() => {
      // Initialize Core Web Vitals collectors
      window.webVitalsData = {
        lcp: null,
        fid: null,
        cls: null,
        fcp: null,
        tti: null,
        inp: null,
        observers: []
      };

      // LCP Observer
      if ('PerformanceObserver' in window) {
        try {
          const lcpObserver = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lastEntry = entries[entries.length - 1];
            window.webVitalsData.lcp = lastEntry.startTime;
          });
          lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
          window.webVitalsData.observers.push(lcpObserver);
        } catch (e) {
          console.warn('LCP observer failed:', e);
        }

        // FID Observer
        try {
          const fidObserver = new PerformanceObserver((list) => {
            const firstInput = list.getEntries()[0];
            if (firstInput) {
              window.webVitalsData.fid = firstInput.processingStart - firstInput.startTime;
            }
          });
          fidObserver.observe({ type: 'first-input', buffered: true });
          window.webVitalsData.observers.push(fidObserver);
        } catch (e) {
          console.warn('FID observer failed:', e);
        }

        // CLS Observer
        try {
          let clsValue = 0;
          let clsEntries = [];
          let sessionValue = 0;
          let sessionEntries = [];
          
          const clsObserver = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) {
                const firstSessionEntry = sessionEntries[0];
                const lastSessionEntry = sessionEntries[sessionEntries.length - 1];
                
                if (sessionValue && 
                    entry.startTime - lastSessionEntry.startTime < 1000 && 
                    entry.startTime - firstSessionEntry.startTime < 5000) {
                  sessionValue += entry.value;
                  sessionEntries.push(entry);
                } else {
                  sessionValue = entry.value;
                  sessionEntries = [entry];
                }
                
                if (sessionValue > clsValue) {
                  clsValue = sessionValue;
                  clsEntries = [...sessionEntries];
                  window.webVitalsData.cls = clsValue;
                }
              }
            }
          });
          clsObserver.observe({ type: 'layout-shift', buffered: true });
          window.webVitalsData.observers.push(clsObserver);
        } catch (e) {
          console.warn('CLS observer failed:', e);
        }

        // FCP Observer
        try {
          const fcpObserver = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const fcpEntry = entries.find(entry => entry.name === 'first-contentful-paint');
            if (fcpEntry) {
              window.webVitalsData.fcp = fcpEntry.startTime;
            }
          });
          fcpObserver.observe({ type: 'paint', buffered: true });
          window.webVitalsData.observers.push(fcpObserver);
        } catch (e) {
          console.warn('FCP observer failed:', e);
        }

        // TTI estimation (simplified)
        try {
          let longTasksEnd = 0;
          const longTaskObserver = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            longTasksEnd = Math.max(longTasksEnd, ...entries.map(entry => entry.startTime + entry.duration));
          });
          longTaskObserver.observe({ type: 'longtask', buffered: true });
          window.webVitalsData.observers.push(longTaskObserver);
          
          // Estimate TTI after page load
          window.addEventListener('load', () => {
            setTimeout(() => {
              const navigationEntry = performance.getEntriesByType('navigation')[0];
              const loadEnd = navigationEntry.loadEventEnd;
              window.webVitalsData.tti = Math.max(loadEnd, longTasksEnd);
            }, 1000);
          });
        } catch (e) {
          console.warn('TTI estimation failed:', e);
        }
      }
    });
  }

  /**
   * Measure Core Web Vitals for the current page
   */
  async measureCoreWebVitals(waitTime: number = 5000): Promise<CoreWebVitalsMetrics> {
    // Wait for metrics to be collected
    await this.page.waitForTimeout(waitTime);

    // Extract metrics from the page
    const metrics = await this.page.evaluate(() => {
      const data = window.webVitalsData;
      return {
        lcp: data?.lcp || null,
        fid: data?.fid || null,
        cls: data?.cls || null,
        fcp: data?.fcp || null,
        tti: data?.tti || null,
        inp: data?.inp || null
      };
    });

    // Clean up null values
    const cleanMetrics: CoreWebVitalsMetrics = {};
    Object.entries(metrics).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        cleanMetrics[key as keyof CoreWebVitalsMetrics] = value;
      }
    });

    return cleanMetrics;
  }

  /**
   * Analyze Core Web Vitals and generate scores
   */
  analyzeCoreWebVitals(metrics: CoreWebVitalsMetrics): { [key: string]: 'good' | 'needs-improvement' | 'poor' } {
    const scores: { [key: string]: 'good' | 'needs-improvement' | 'poor' } = {};

    Object.entries(metrics).forEach(([key, value]) => {
      const threshold = this.thresholds[key as keyof CoreWebVitalsThresholds];
      if (threshold && value !== undefined) {
        if (value <= threshold.good) {
          scores[key] = 'good';
        } else if (value <= threshold.needsImprovement) {
          scores[key] = 'needs-improvement';
        } else {
          scores[key] = 'poor';
        }
      }
    });

    return scores;
  }

  /**
   * Generate recommendations based on Core Web Vitals scores
   */
  generateRecommendations(metrics: CoreWebVitalsMetrics, scores: { [key: string]: string }): string[] {
    const recommendations: string[] = [];

    // LCP recommendations
    if (scores.lcp && scores.lcp !== 'good') {
      if (metrics.lcp && metrics.lcp > 4000) {
        recommendations.push(
          'Critical: Optimize Largest Contentful Paint (LCP) - Consider image optimization, server response times, and render-blocking resources'
        );
      } else {
        recommendations.push(
          'Improve Largest Contentful Paint (LCP) - Optimize images, implement preloading for key resources'
        );
      }
    }

    // FID recommendations
    if (scores.fid && scores.fid !== 'good') {
      recommendations.push(
        'Reduce First Input Delay (FID) - Minimize JavaScript execution time, consider code splitting and worker threads'
      );
    }

    // CLS recommendations
    if (scores.cls && scores.cls !== 'good') {
      if (metrics.cls && metrics.cls > 0.25) {
        recommendations.push(
          'Critical: Fix Cumulative Layout Shift (CLS) - Set explicit dimensions for images, ads, and dynamic content'
        );
      } else {
        recommendations.push(
          'Improve Cumulative Layout Shift (CLS) - Ensure stable layouts by reserving space for dynamic content'
        );
      }
    }

    // FCP recommendations
    if (scores.fcp && scores.fcp !== 'good') {
      recommendations.push(
        'Optimize First Contentful Paint (FCP) - Reduce server response times, eliminate render-blocking resources'
      );
    }

    // TTI recommendations
    if (scores.tti && scores.tti !== 'good') {
      recommendations.push(
        'Improve Time to Interactive (TTI) - Minimize main thread work, reduce JavaScript bundle sizes'
      );
    }

    // General recommendations if no specific issues
    if (recommendations.length === 0) {
      recommendations.push('Core Web Vitals are performing well! Continue monitoring for consistency');
    }

    return recommendations;
  }

  /**
   * Generate a comprehensive Core Web Vitals report
   */
  async generateReport(url: string, device: 'mobile' | 'desktop' | 'tablet' = 'desktop', networkCondition?: string): Promise<CoreWebVitalsReport> {
    await this.initializeMonitoring();
    
    const metrics = await this.measureCoreWebVitals();
    const scores = this.analyzeCoreWebVitals(metrics);
    const recommendations = this.generateRecommendations(metrics, scores);

    const report: CoreWebVitalsReport = {
      url,
      timestamp: Date.now(),
      metrics,
      scores,
      recommendations,
      device,
      networkCondition
    };

    // Record metrics with the collector
    await this.metricsCollector.recordMetric({
      testName: `core_web_vitals_${device}`,
      tags: ['core-vitals', device, ...(networkCondition ? [networkCondition] : [])],
      measurements: {
        lcp: metrics.lcp || 0,
        fid: metrics.fid || 0,
        cls: metrics.cls || 0,
        fcp: metrics.fcp || 0,
        tti: metrics.tti || 0
      },
      metadata: {
        url,
        device,
        networkCondition,
        scores,
        recommendations: recommendations.length
      },
      success: Object.values(scores).every(score => score === 'good' || score === 'needs-improvement')
    });

    return report;
  }

  /**
   * Monitor Core Web Vitals continuously
   */
  async startContinuousMonitoring(
    interval: number = 10000,
    duration: number = 60000,
    callback?: (metrics: CoreWebVitalsMetrics) => void
  ): Promise<CoreWebVitalsMetrics[]> {
    const allMetrics: CoreWebVitalsMetrics[] = [];
    const startTime = Date.now();

    await this.initializeMonitoring();

    const monitoringInterval = setInterval(async () => {
      const metrics = await this.measureCoreWebVitals(1000);
      allMetrics.push({
        ...metrics,
        timestamp: Date.now()
      } as CoreWebVitalsMetrics & { timestamp: number });

      if (callback) {
        callback(metrics);
      }

      // Log real-time metrics
      console.log(`🔍 Core Web Vitals Update:`, {
        LCP: metrics.lcp ? `${Math.round(metrics.lcp)}ms` : 'N/A',
        FID: metrics.fid ? `${Math.round(metrics.fid)}ms` : 'N/A',
        CLS: metrics.cls ? metrics.cls.toFixed(3) : 'N/A',
        FCP: metrics.fcp ? `${Math.round(metrics.fcp)}ms` : 'N/A',
        TTI: metrics.tti ? `${Math.round(metrics.tti)}ms` : 'N/A'
      });

      // Stop monitoring after duration
      if (Date.now() - startTime >= duration) {
        clearInterval(monitoringInterval);
      }
    }, interval);

    // Wait for monitoring to complete
    await new Promise(resolve => {
      setTimeout(resolve, duration);
    });

    return allMetrics;
  }

  /**
   * Simulate different network conditions and measure Core Web Vitals
   */
  async measureWithNetworkConditions(conditions: Array<{
    name: string;
    downloadThroughput: number;
    uploadThroughput: number;
    latency: number;
  }>): Promise<{ [condition: string]: CoreWebVitalsReport }> {
    const results: { [condition: string]: CoreWebVitalsReport } = {};

    for (const condition of conditions) {
      console.log(`📡 Testing Core Web Vitals under ${condition.name} network conditions...`);
      
      // Simulate network condition
      const client = await this.page.context().newCDPSession(this.page);
      await client.send('Network.emulateNetworkConditions', {
        offline: false,
        downloadThroughput: condition.downloadThroughput,
        uploadThroughput: condition.uploadThroughput,
        latency: condition.latency
      });

      // Reload page to measure under new conditions
      await this.page.reload({ waitUntil: 'networkidle' });
      
      const report = await this.generateReport(
        this.page.url(),
        'desktop', // Could be parameterized
        condition.name
      );
      
      results[condition.name] = report;
      
      // Reset network conditions
      await client.send('Network.emulateNetworkConditions', {
        offline: false,
        downloadThroughput: -1,
        uploadThroughput: -1,
        latency: 0
      });
    }

    return results;
  }

  /**
   * Clean up observers to prevent memory leaks
   */
  async cleanup(): Promise<void> {
    await this.page.evaluate(() => {
      if (window.webVitalsData && window.webVitalsData.observers) {
        window.webVitalsData.observers.forEach(observer => {
          try {
            observer.disconnect();
          } catch (e) {
            console.warn('Failed to disconnect observer:', e);
          }
        });
        window.webVitalsData.observers = [];
      }
    });
  }

  /**
   * Compare Core Web Vitals between two URLs
   */
  async comparePages(urls: string[]): Promise<{
    comparison: { [url: string]: CoreWebVitalsReport };
    winner: string;
    insights: string[];
  }> {
    const comparison: { [url: string]: CoreWebVitalsReport } = {};
    
    for (const url of urls) {
      await this.page.goto(url, { waitUntil: 'networkidle' });
      comparison[url] = await this.generateReport(url);
    }

    // Determine winner based on overall performance
    let bestUrl = urls[0];
    let bestScore = 0;
    
    Object.entries(comparison).forEach(([url, report]) => {
      const goodScores = Object.values(report.scores).filter(score => score === 'good').length;
      if (goodScores > bestScore) {
        bestScore = goodScores;
        bestUrl = url;
      }
    });

    // Generate insights
    const insights: string[] = [];
    Object.entries(comparison).forEach(([url, report]) => {
      const poorMetrics = Object.entries(report.scores).filter(([_, score]) => score === 'poor');
      if (poorMetrics.length > 0) {
        insights.push(`${url}: Poor performance in ${poorMetrics.map(([metric]) => metric.toUpperCase()).join(', ')}`);
      }
    });

    return {
      comparison,
      winner: bestUrl,
      insights
    };
  }
}