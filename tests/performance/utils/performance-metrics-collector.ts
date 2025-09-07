/**
 * Performance Metrics Collector
 * Centralized utility for collecting, storing, and reporting performance metrics
 */

import { performance } from 'perf_hooks';
import { writeFile, readFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

export interface PerformanceMetric {
  testName: string;
  timestamp: number;
  duration?: number;
  success?: boolean;
  metadata?: Record<string, any>;
  tags?: string[];
  measurements?: Record<string, number>;
}

export interface PerformanceReport {
  reportId: string;
  generatedAt: number;
  testSuite: string;
  summary: PerformanceReportSummary;
  metrics: PerformanceMetric[];
  analysis: PerformanceAnalysis;
  recommendations: string[];
}

export interface PerformanceReportSummary {
  totalTests: number;
  successfulTests: number;
  failedTests: number;
  averageDuration: number;
  totalDuration: number;
  performanceScore: number;
}

export interface PerformanceAnalysis {
  trends: PerformanceTrend[];
  bottlenecks: PerformanceBottleneck[];
  regressions: PerformanceRegression[];
  improvements: PerformanceImprovement[];
}

export interface PerformanceTrend {
  metric: string;
  direction: 'improving' | 'degrading' | 'stable';
  changePercent: number;
  significance: 'low' | 'medium' | 'high';
}

export interface PerformanceBottleneck {
  testName: string;
  metric: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  impact: string;
  suggestion: string;
}

export interface PerformanceRegression {
  testName: string;
  metric: string;
  previousValue: number;
  currentValue: number;
  degradationPercent: number;
}

export interface PerformanceImprovement {
  testName: string;
  metric: string;
  previousValue: number;
  currentValue: number;
  improvementPercent: number;
}

export class PerformanceMetricsCollector {
  private metrics: PerformanceMetric[] = [];
  private baselineMetrics: Map<string, PerformanceMetric> = new Map();
  private reportsDir: string;
  private metricsDir: string;

  constructor() {
    this.reportsDir = path.join(process.cwd(), 'tests', 'reports', 'performance');
    this.metricsDir = path.join(process.cwd(), 'tests', 'performance', 'data');
    this.ensureDirectories();
  }

  private async ensureDirectories(): Promise<void> {
    try {
      if (!existsSync(this.reportsDir)) {
        await mkdir(this.reportsDir, { recursive: true });
      }
      if (!existsSync(this.metricsDir)) {
        await mkdir(this.metricsDir, { recursive: true });
      }
    } catch (error) {
      console.warn('Could not create performance directories:', error.message);
    }
  }

  /**
   * Record a performance metric
   */
  async recordMetric(metric: Omit<PerformanceMetric, 'timestamp'>): Promise<void> {
    const fullMetric: PerformanceMetric = {
      ...metric,
      timestamp: performance.now()
    };

    this.metrics.push(fullMetric);

    // Store baseline if this is the first time we see this test
    if (!this.baselineMetrics.has(metric.testName)) {
      this.baselineMetrics.set(metric.testName, fullMetric);
    }

    // Auto-save to disk periodically
    if (this.metrics.length % 10 === 0) {
      await this.persistMetrics();
    }
  }

  /**
   * Record multiple metrics at once
   */
  async recordMetrics(metrics: Omit<PerformanceMetric, 'timestamp'>[]): Promise<void> {
    const timestamp = performance.now();
    const fullMetrics = metrics.map(metric => ({ ...metric, timestamp }));
    
    this.metrics.push(...fullMetrics);
    
    // Update baselines
    for (const metric of fullMetrics) {
      if (!this.baselineMetrics.has(metric.testName)) {
        this.baselineMetrics.set(metric.testName, metric);
      }
    }

    await this.persistMetrics();
  }

  /**
   * Get metrics for a specific test
   */
  getMetricsForTest(testName: string): PerformanceMetric[] {
    return this.metrics.filter(m => m.testName === testName);
  }

  /**
   * Get all metrics with optional filtering
   */
  getMetrics(filter?: {
    testName?: string;
    tags?: string[];
    timeRange?: { start: number; end: number };
  }): PerformanceMetric[] {
    let filteredMetrics = this.metrics;

    if (filter?.testName) {
      filteredMetrics = filteredMetrics.filter(m => m.testName === filter.testName);
    }

    if (filter?.tags) {
      filteredMetrics = filteredMetrics.filter(m => 
        m.tags && filter.tags!.some(tag => m.tags!.includes(tag))
      );
    }

    if (filter?.timeRange) {
      filteredMetrics = filteredMetrics.filter(m => 
        m.timestamp >= filter.timeRange!.start && m.timestamp <= filter.timeRange!.end
      );
    }

    return filteredMetrics;
  }

  /**
   * Calculate performance statistics
   */
  calculateStats(metrics?: PerformanceMetric[]): {
    count: number;
    averageDuration: number;
    minDuration: number;
    maxDuration: number;
    successRate: number;
    p50: number;
    p95: number;
    p99: number;
  } {
    const metricsToAnalyze = metrics || this.metrics;
    const durationsOnly = metricsToAnalyze
      .filter(m => typeof m.duration === 'number')
      .map(m => m.duration!)
      .sort((a, b) => a - b);

    if (durationsOnly.length === 0) {
      return {
        count: 0,
        averageDuration: 0,
        minDuration: 0,
        maxDuration: 0,
        successRate: 0,
        p50: 0,
        p95: 0,
        p99: 0
      };
    }

    const count = metricsToAnalyze.length;
    const successCount = metricsToAnalyze.filter(m => m.success !== false).length;
    const averageDuration = durationsOnly.reduce((sum, d) => sum + d, 0) / durationsOnly.length;

    return {
      count,
      averageDuration,
      minDuration: durationsOnly[0],
      maxDuration: durationsOnly[durationsOnly.length - 1],
      successRate: (successCount / count) * 100,
      p50: durationsOnly[Math.floor(durationsOnly.length * 0.5)],
      p95: durationsOnly[Math.floor(durationsOnly.length * 0.95)],
      p99: durationsOnly[Math.floor(durationsOnly.length * 0.99)]
    };
  }

  /**
   * Detect performance regressions
   */
  detectRegressions(threshold: number = 20): PerformanceRegression[] {
    const regressions: PerformanceRegression[] = [];
    
    for (const [testName, baseline] of this.baselineMetrics) {
      const recentMetrics = this.getMetricsForTest(testName).slice(-5); // Last 5 runs
      
      if (recentMetrics.length === 0 || !baseline.duration) continue;

      const recentAvg = recentMetrics
        .filter(m => m.duration)
        .reduce((sum, m) => sum + m.duration!, 0) / recentMetrics.length;

      if (recentAvg > baseline.duration * (1 + threshold / 100)) {
        const degradationPercent = ((recentAvg - baseline.duration) / baseline.duration) * 100;
        
        regressions.push({
          testName,
          metric: 'duration',
          previousValue: baseline.duration,
          currentValue: recentAvg,
          degradationPercent
        });
      }
    }

    return regressions;
  }

  /**
   * Identify performance bottlenecks
   */
  identifyBottlenecks(): PerformanceBottleneck[] {
    const bottlenecks: PerformanceBottleneck[] = [];
    const stats = this.calculateStats();

    // Group metrics by test name and analyze
    const testGroups = new Map<string, PerformanceMetric[]>();
    this.metrics.forEach(metric => {
      if (!testGroups.has(metric.testName)) {
        testGroups.set(metric.testName, []);
      }
      testGroups.get(metric.testName)!.push(metric);
    });

    for (const [testName, metrics] of testGroups) {
      const testStats = this.calculateStats(metrics);
      
      // Check for various bottleneck patterns
      if (testStats.averageDuration > stats.averageDuration * 2) {
        bottlenecks.push({
          testName,
          metric: 'duration',
          severity: testStats.averageDuration > stats.averageDuration * 5 ? 'critical' : 'high',
          impact: `Test duration is ${Math.round(testStats.averageDuration / stats.averageDuration)}x slower than average`,
          suggestion: 'Consider optimizing algorithms, database queries, or network requests in this test'
        });
      }

      if (testStats.successRate < 90) {
        bottlenecks.push({
          testName,
          metric: 'success_rate',
          severity: testStats.successRate < 70 ? 'critical' : testStats.successRate < 80 ? 'high' : 'medium',
          impact: `Success rate is only ${testStats.successRate.toFixed(1)}%`,
          suggestion: 'Investigate and fix reliability issues causing test failures'
        });
      }

      // Check for high variability (inconsistent performance)
      const variability = (testStats.maxDuration - testStats.minDuration) / testStats.averageDuration;
      if (variability > 2) {
        bottlenecks.push({
          testName,
          metric: 'variability',
          severity: variability > 5 ? 'high' : 'medium',
          impact: `Performance is inconsistent with ${Math.round(variability * 100)}% variability`,
          suggestion: 'Investigate intermittent performance issues, network conditions, or resource contention'
        });
      }
    }

    return bottlenecks.sort((a, b) => {
      const severityOrder = { 'critical': 4, 'high': 3, 'medium': 2, 'low': 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });
  }

  /**
   * Generate comprehensive performance report
   */
  async generateReport(testSuiteName: string): Promise<PerformanceReport> {
    const reportId = `${testSuiteName}-${Date.now()}`;
    const generatedAt = Date.now();
    
    const stats = this.calculateStats();
    const regressions = this.detectRegressions();
    const bottlenecks = this.identifyBottlenecks();
    const improvements = this.detectImprovements();
    const trends = this.analyzeTrends();

    const summary: PerformanceReportSummary = {
      totalTests: stats.count,
      successfulTests: Math.round(stats.count * (stats.successRate / 100)),
      failedTests: stats.count - Math.round(stats.count * (stats.successRate / 100)),
      averageDuration: stats.averageDuration,
      totalDuration: this.metrics.reduce((sum, m) => sum + (m.duration || 0), 0),
      performanceScore: this.calculatePerformanceScore(stats, regressions, bottlenecks)
    };

    const analysis: PerformanceAnalysis = {
      trends,
      bottlenecks,
      regressions,
      improvements
    };

    const recommendations = this.generateRecommendations(analysis);

    const report: PerformanceReport = {
      reportId,
      generatedAt,
      testSuite: testSuiteName,
      summary,
      metrics: this.metrics,
      analysis,
      recommendations
    };

    // Save report to disk
    await this.saveReport(report);
    
    return report;
  }

  /**
   * Save report to disk
   */
  private async saveReport(report: PerformanceReport): Promise<void> {
    try {
      const reportPath = path.join(this.reportsDir, `${report.reportId}.json`);
      await writeFile(reportPath, JSON.stringify(report, null, 2));
      
      // Also save a summary for quick reference
      const summaryPath = path.join(this.reportsDir, `${report.reportId}-summary.json`);
      await writeFile(summaryPath, JSON.stringify({
        reportId: report.reportId,
        generatedAt: report.generatedAt,
        testSuite: report.testSuite,
        summary: report.summary,
        criticalIssues: report.analysis.bottlenecks.filter(b => b.severity === 'critical').length,
        regressionCount: report.analysis.regressions.length
      }, null, 2));
      
      console.log(`Performance report saved: ${reportPath}`);
    } catch (error) {
      console.error('Failed to save performance report:', error);
    }
  }

  /**
   * Persist current metrics to disk
   */
  private async persistMetrics(): Promise<void> {
    try {
      const timestamp = Date.now();
      const metricsPath = path.join(this.metricsDir, `metrics-${timestamp}.json`);
      await writeFile(metricsPath, JSON.stringify(this.metrics, null, 2));
    } catch (error) {
      console.warn('Failed to persist metrics:', error.message);
    }
  }

  /**
   * Load historical metrics
   */
  async loadHistoricalMetrics(days: number = 30): Promise<void> {
    try {
      const cutoffTime = Date.now() - (days * 24 * 60 * 60 * 1000);
      // Implementation would scan metrics files and load relevant data
      console.log(`Loading historical metrics from last ${days} days`);
    } catch (error) {
      console.warn('Failed to load historical metrics:', error.message);
    }
  }

  /**
   * Calculate overall performance score (0-100)
   */
  private calculatePerformanceScore(
    stats: any,
    regressions: PerformanceRegression[],
    bottlenecks: PerformanceBottleneck[]
  ): number {
    let score = 100;

    // Deduct for low success rate
    if (stats.successRate < 100) {
      score -= (100 - stats.successRate) * 0.5;
    }

    // Deduct for regressions
    score -= regressions.length * 5;

    // Deduct for bottlenecks
    bottlenecks.forEach(bottleneck => {
      const deduction = {
        'critical': 15,
        'high': 10,
        'medium': 5,
        'low': 2
      }[bottleneck.severity];
      score -= deduction;
    });

    return Math.max(0, Math.round(score));
  }

  /**
   * Detect performance improvements
   */
  private detectImprovements(threshold: number = 15): PerformanceImprovement[] {
    const improvements: PerformanceImprovement[] = [];
    
    for (const [testName, baseline] of this.baselineMetrics) {
      const recentMetrics = this.getMetricsForTest(testName).slice(-5);
      
      if (recentMetrics.length === 0 || !baseline.duration) continue;

      const recentAvg = recentMetrics
        .filter(m => m.duration)
        .reduce((sum, m) => sum + m.duration!, 0) / recentMetrics.length;

      if (recentAvg < baseline.duration * (1 - threshold / 100)) {
        const improvementPercent = ((baseline.duration - recentAvg) / baseline.duration) * 100;
        
        improvements.push({
          testName,
          metric: 'duration',
          previousValue: baseline.duration,
          currentValue: recentAvg,
          improvementPercent
        });
      }
    }

    return improvements;
  }

  /**
   * Analyze performance trends
   */
  private analyzeTrends(): PerformanceTrend[] {
    const trends: PerformanceTrend[] = [];
    
    // Implementation would analyze metrics over time to identify trends
    // For now, return basic trend analysis
    
    return trends;
  }

  /**
   * Generate actionable recommendations
   */
  private generateRecommendations(analysis: PerformanceAnalysis): string[] {
    const recommendations: string[] = [];

    if (analysis.bottlenecks.length > 0) {
      recommendations.push(`Address ${analysis.bottlenecks.length} performance bottlenecks, starting with critical severity issues`);
    }

    if (analysis.regressions.length > 0) {
      recommendations.push(`Investigate ${analysis.regressions.length} performance regressions that may impact user experience`);
    }

    const criticalBottlenecks = analysis.bottlenecks.filter(b => b.severity === 'critical');
    if (criticalBottlenecks.length > 0) {
      recommendations.push(`URGENT: Fix ${criticalBottlenecks.length} critical performance issues immediately`);
    }

    if (analysis.improvements.length > 0) {
      recommendations.push(`Great job! ${analysis.improvements.length} tests show performance improvements`);
    }

    if (recommendations.length === 0) {
      recommendations.push('Performance looks good! Continue monitoring for any degradations');
    }

    return recommendations;
  }

  /**
   * Clear all metrics (useful for testing)
   */
  clear(): void {
    this.metrics = [];
    this.baselineMetrics.clear();
  }

  /**
   * Get performance summary for quick overview
   */
  getSummary(): any {
    const stats = this.calculateStats();
    const regressions = this.detectRegressions();
    const bottlenecks = this.identifyBottlenecks();
    
    return {
      totalMetrics: this.metrics.length,
      averagePerformance: stats.averageDuration,
      successRate: stats.successRate,
      issuesFound: {
        regressions: regressions.length,
        bottlenecks: bottlenecks.length,
        critical: bottlenecks.filter(b => b.severity === 'critical').length
      },
      performanceScore: this.calculatePerformanceScore(stats, regressions, bottlenecks)
    };
  }
}