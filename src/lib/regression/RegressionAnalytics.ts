import { 
  RegressionAlert,
  RegressionMetric,
  RegressionSeverity,
  RecoveryPlan,
  DetectionResult,
  ProgressMetric,
  TrendDirection
} from './types';

interface AnalyticsReport {
  id: string;
  generatedAt: Date;
  timeframe: {
    start: Date;
    end: Date;
  };
  summary: {
    totalAlerts: number;
    alertsBySeverity: Record<RegressionSeverity, number>;
    falsePositiveRate: number;
    detectionAccuracy: number;
    averageResponseTime: number;
    successfulInterventions: number;
  };
  trends: {
    alertTrend: TrendDirection;
    severityTrend: TrendDirection;
    recoveryTrend: TrendDirection;
  };
  insights: AnalyticsInsight[];
  recommendations: AnalyticsRecommendation[];
}

interface AnalyticsInsight {
  type: 'pattern' | 'trend' | 'anomaly' | 'correlation';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  confidence: number;
  data: any;
}

interface AnalyticsRecommendation {
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  title: string;
  description: string;
  expectedImpact: string;
  estimatedEffort: string;
  timeframe: string;
}

interface CoachPerformanceMetrics {
  coachId: string;
  totalAlerts: number;
  averageResponseTime: number;
  successRate: number;
  specialtyAreas: string[];
  performanceScore: number;
  recentTrend: TrendDirection;
}

interface SystemPerformanceMetrics {
  detectionAccuracy: number;
  falsePositiveRate: number;
  falseNegativeRate: number;
  averageDetectionTime: number;
  systemUptime: number;
  processingLatency: number;
}

export class RegressionAnalytics {
  private alerts: Map<string, RegressionAlert>;
  private metrics: Map<string, RegressionMetric[]>;
  private recoveryPlans: Map<string, RecoveryPlan>;
  private detectionResults: Map<string, DetectionResult[]>;
  private coachPerformance: Map<string, CoachPerformanceMetrics>;

  constructor() {
    this.alerts = new Map();
    this.metrics = new Map();
    this.recoveryPlans = new Map();
    this.detectionResults = new Map();
    this.coachPerformance = new Map();
  }

  async generateAnalyticsReport(
    timeframe: { start: Date; end: Date },
    includeDetails: boolean = false
  ): Promise<AnalyticsReport> {
    console.log(`Generating analytics report for ${timeframe.start.toISOString()} to ${timeframe.end.toISOString()}`);

    const reportId = `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Gather data for the specified timeframe
    const filteredAlerts = this.filterAlertsByTimeframe(timeframe);
    const filteredMetrics = this.filterMetricsByTimeframe(timeframe);
    
    // Generate summary statistics
    const summary = await this.generateSummary(filteredAlerts, filteredMetrics, timeframe);
    
    // Analyze trends
    const trends = await this.analyzeTrends(filteredAlerts, filteredMetrics);
    
    // Generate insights
    const insights = await this.generateInsights(filteredAlerts, filteredMetrics);
    
    // Create recommendations
    const recommendations = await this.generateRecommendations(insights, summary);

    const report: AnalyticsReport = {
      id: reportId,
      generatedAt: new Date(),
      timeframe,
      summary,
      trends,
      insights,
      recommendations
    };

    console.log(`Analytics report generated: ${reportId} with ${insights.length} insights and ${recommendations.length} recommendations`);
    return report;
  }

  private filterAlertsByTimeframe(timeframe: { start: Date; end: Date }): RegressionAlert[] {
    return Array.from(this.alerts.values()).filter(alert =>
      alert.detectedAt >= timeframe.start && alert.detectedAt <= timeframe.end
    );
  }

  private filterMetricsByTimeframe(timeframe: { start: Date; end: Date }): RegressionMetric[] {
    const filteredMetrics: RegressionMetric[] = [];
    
    for (const metricsList of this.metrics.values()) {
      const timeframeMetrics = metricsList.filter(metric =>
        metric.timestamp >= timeframe.start && metric.timestamp <= timeframe.end
      );
      filteredMetrics.push(...timeframeMetrics);
    }
    
    return filteredMetrics;
  }

  private async generateSummary(
    alerts: RegressionAlert[],
    metrics: RegressionMetric[],
    timeframe: { start: Date; end: Date }
  ): Promise<AnalyticsReport['summary']> {
    const totalAlerts = alerts.length;
    
    // Count alerts by severity
    const alertsBySeverity = {
      [RegressionSeverity.MILD]: alerts.filter(a => a.severity === RegressionSeverity.MILD).length,
      [RegressionSeverity.MODERATE]: alerts.filter(a => a.severity === RegressionSeverity.MODERATE).length,
      [RegressionSeverity.SEVERE]: alerts.filter(a => a.severity === RegressionSeverity.SEVERE).length,
      [RegressionSeverity.CRITICAL]: alerts.filter(a => a.severity === RegressionSeverity.CRITICAL).length
    };

    // Calculate false positive rate (placeholder logic)
    const falsePositiveRate = this.calculateFalsePositiveRate(alerts);
    
    // Calculate detection accuracy
    const detectionAccuracy = this.calculateDetectionAccuracy(alerts);
    
    // Calculate average response time
    const averageResponseTime = this.calculateAverageResponseTime(alerts);
    
    // Count successful interventions
    const successfulInterventions = this.countSuccessfulInterventions(alerts);

    return {
      totalAlerts,
      alertsBySeverity,
      falsePositiveRate,
      detectionAccuracy,
      averageResponseTime,
      successfulInterventions
    };
  }

  private calculateFalsePositiveRate(alerts: RegressionAlert[]): number {
    // Placeholder logic - in real implementation, this would track feedback on alerts
    const resolvedAlerts = alerts.filter(a => a.status === 'resolved' as any);
    const falsePositives = resolvedAlerts.filter(a => {
      // Criteria for determining false positive (placeholder)
      return a.confidence < 0.5 && a.responseTime && 
             (a.responseTime.getTime() - a.detectedAt.getTime()) > 24 * 60 * 60 * 1000;
    });
    
    return resolvedAlerts.length > 0 ? falsePositives.length / resolvedAlerts.length : 0;
  }

  private calculateDetectionAccuracy(alerts: RegressionAlert[]): number {
    // Placeholder logic - would be based on outcome tracking
    const totalAlerts = alerts.length;
    if (totalAlerts === 0) return 1.0;
    
    const accurateDetections = alerts.filter(a => a.confidence > 0.6).length;
    return accurateDetections / totalAlerts;
  }

  private calculateAverageResponseTime(alerts: RegressionAlert[]): number {
    const alertsWithResponse = alerts.filter(a => a.responseTime);
    if (alertsWithResponse.length === 0) return 0;
    
    const totalResponseTime = alertsWithResponse.reduce((sum, alert) => {
      if (alert.responseTime) {
        return sum + (alert.responseTime.getTime() - alert.detectedAt.getTime());
      }
      return sum;
    }, 0);
    
    return totalResponseTime / alertsWithResponse.length; // milliseconds
  }

  private countSuccessfulInterventions(alerts: RegressionAlert[]): number {
    return alerts.filter(a => a.status === 'resolved' as any && a.resolutionTime).length;
  }

  private async analyzeTrends(
    alerts: RegressionAlert[],
    metrics: RegressionMetric[]
  ): Promise<AnalyticsReport['trends']> {
    const alertTrend = this.calculateAlertTrend(alerts);
    const severityTrend = this.calculateSeverityTrend(alerts);
    const recoveryTrend = this.calculateRecoveryTrend(alerts);

    return {
      alertTrend,
      severityTrend,
      recoveryTrend
    };
  }

  private calculateAlertTrend(alerts: RegressionAlert[]): TrendDirection {
    if (alerts.length < 7) return TrendDirection.STABLE;
    
    // Sort by detection date
    const sortedAlerts = alerts.sort((a, b) => a.detectedAt.getTime() - b.detectedAt.getTime());
    
    // Compare first and second half
    const midpoint = Math.floor(sortedAlerts.length / 2);
    const firstHalf = sortedAlerts.slice(0, midpoint).length;
    const secondHalf = sortedAlerts.slice(midpoint).length;
    
    if (secondHalf > firstHalf * 1.2) return TrendDirection.DECLINING; // More alerts = declining trend
    if (secondHalf < firstHalf * 0.8) return TrendDirection.IMPROVING; // Fewer alerts = improving trend
    return TrendDirection.STABLE;
  }

  private calculateSeverityTrend(alerts: RegressionAlert[]): TrendDirection {
    if (alerts.length < 5) return TrendDirection.STABLE;
    
    const sortedAlerts = alerts.sort((a, b) => a.detectedAt.getTime() - b.detectedAt.getTime());
    
    // Calculate severity scores over time
    const severityScores = sortedAlerts.map(alert => this.severityToScore(alert.severity));
    const midpoint = Math.floor(severityScores.length / 2);
    
    const firstHalfAvg = severityScores.slice(0, midpoint).reduce((a, b) => a + b, 0) / midpoint;
    const secondHalfAvg = severityScores.slice(midpoint).reduce((a, b) => a + b, 0) / (severityScores.length - midpoint);
    
    if (secondHalfAvg > firstHalfAvg * 1.15) return TrendDirection.DECLINING;
    if (secondHalfAvg < firstHalfAvg * 0.85) return TrendDirection.IMPROVING;
    return TrendDirection.STABLE;
  }

  private severityToScore(severity: RegressionSeverity): number {
    const mapping = {
      [RegressionSeverity.MILD]: 1,
      [RegressionSeverity.MODERATE]: 2,
      [RegressionSeverity.SEVERE]: 3,
      [RegressionSeverity.CRITICAL]: 4
    };
    return mapping[severity] || 2;
  }

  private calculateRecoveryTrend(alerts: RegressionAlert[]): TrendDirection {
    const resolvedAlerts = alerts.filter(a => a.status === 'resolved' as any);
    if (resolvedAlerts.length < 3) return TrendDirection.STABLE;
    
    // Calculate resolution times
    const resolutionTimes = resolvedAlerts
      .filter(a => a.resolutionTime)
      .map(a => a.resolutionTime!.getTime() - a.detectedAt.getTime());
    
    if (resolutionTimes.length < 3) return TrendDirection.STABLE;
    
    const midpoint = Math.floor(resolutionTimes.length / 2);
    const firstHalfAvg = resolutionTimes.slice(0, midpoint).reduce((a, b) => a + b, 0) / midpoint;
    const secondHalfAvg = resolutionTimes.slice(midpoint).reduce((a, b) => a + b, 0) / (resolutionTimes.length - midpoint);
    
    if (secondHalfAvg < firstHalfAvg * 0.85) return TrendDirection.IMPROVING; // Faster resolution
    if (secondHalfAvg > firstHalfAvg * 1.15) return TrendDirection.DECLINING; // Slower resolution
    return TrendDirection.STABLE;
  }

  private async generateInsights(
    alerts: RegressionAlert[],
    metrics: RegressionMetric[]
  ): Promise<AnalyticsInsight[]> {
    const insights: AnalyticsInsight[] = [];

    // Pattern insights
    insights.push(...await this.generatePatternInsights(alerts));
    
    // Trend insights
    insights.push(...await this.generateTrendInsights(metrics));
    
    // Anomaly insights
    insights.push(...await this.generateAnomalyInsights(alerts, metrics));
    
    // Correlation insights
    insights.push(...await this.generateCorrelationInsights(alerts, metrics));

    return insights.sort((a, b) => b.confidence - a.confidence);
  }

  private async generatePatternInsights(alerts: RegressionAlert[]): Promise<AnalyticsInsight[]> {
    const insights: AnalyticsInsight[] = [];

    // Most common risk factors
    const riskFactorCounts = new Map<string, number>();
    alerts.forEach(alert => {
      alert.riskFactors.forEach(factor => {
        const count = riskFactorCounts.get(factor.type) || 0;
        riskFactorCounts.set(factor.type, count + 1);
      });
    });

    const topRiskFactor = Array.from(riskFactorCounts.entries())
      .sort((a, b) => b[1] - a[1])[0];

    if (topRiskFactor && topRiskFactor[1] > alerts.length * 0.3) {
      insights.push({
        type: 'pattern',
        title: 'Dominant Risk Factor Identified',
        description: `${topRiskFactor[0]} appears in ${((topRiskFactor[1] / alerts.length) * 100).toFixed(1)}% of alerts, indicating a systemic issue that needs attention.`,
        impact: 'high',
        confidence: 0.85,
        data: { riskFactor: topRiskFactor[0], frequency: topRiskFactor[1], percentage: (topRiskFactor[1] / alerts.length) * 100 }
      });
    }

    // Time-based patterns
    const hourCounts = new Array(24).fill(0);
    alerts.forEach(alert => {
      hourCounts[alert.detectedAt.getHours()]++;
    });

    const peakHour = hourCounts.indexOf(Math.max(...hourCounts));
    if (hourCounts[peakHour] > alerts.length * 0.2) {
      insights.push({
        type: 'pattern',
        title: 'Peak Alert Time Identified',
        description: `Most alerts (${((hourCounts[peakHour] / alerts.length) * 100).toFixed(1)}%) occur around ${peakHour}:00, suggesting temporal patterns in relationship stress.`,
        impact: 'medium',
        confidence: 0.75,
        data: { peakHour, frequency: hourCounts[peakHour], hourlyDistribution: hourCounts }
      });
    }

    return insights;
  }

  private async generateTrendInsights(metrics: RegressionMetric[]): Promise<AnalyticsInsight[]> {
    const insights: AnalyticsInsight[] = [];

    // Group metrics by type
    const metricGroups = new Map<string, RegressionMetric[]>();
    metrics.forEach(metric => {
      if (!metricGroups.has(metric.metricType)) {
        metricGroups.set(metric.metricType, []);
      }
      metricGroups.get(metric.metricType)!.push(metric);
    });

    // Analyze trends for each metric type
    for (const [metricType, typeMetrics] of metricGroups) {
      if (typeMetrics.length < 5) continue;

      const sortedMetrics = typeMetrics.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
      const values = sortedMetrics.map(m => m.value);
      
      // Calculate linear trend
      const trend = this.calculateLinearTrend(values);
      
      if (Math.abs(trend.slope) > 0.1) { // Significant trend
        const direction = trend.slope > 0 ? 'improving' : 'declining';
        const confidence = Math.min(Math.abs(trend.rSquared), 0.95);
        
        insights.push({
          type: 'trend',
          title: `${metricType} ${direction} trend detected`,
          description: `${metricType} shows a ${direction} trend with ${(confidence * 100).toFixed(1)}% confidence over the analysis period.`,
          impact: Math.abs(trend.slope) > 0.2 ? 'high' : 'medium',
          confidence,
          data: { metricType, slope: trend.slope, rSquared: trend.rSquared, direction }
        });
      }
    }

    return insights;
  }

  private calculateLinearTrend(values: number[]): { slope: number; rSquared: number } {
    const n = values.length;
    const xSum = (n * (n - 1)) / 2;
    const ySum = values.reduce((a, b) => a + b, 0);
    const xySum = values.reduce((sum, y, i) => sum + i * y, 0);
    const xxSum = (n * (n - 1) * (2 * n - 1)) / 6;
    const yySum = values.reduce((sum, y) => sum + y * y, 0);

    const slope = (n * xySum - xSum * ySum) / (n * xxSum - xSum * xSum);
    
    // Calculate R-squared
    const yMean = ySum / n;
    const totalSumSquares = values.reduce((sum, y) => sum + Math.pow(y - yMean, 2), 0);
    const residualSumSquares = values.reduce((sum, y, i) => {
      const predicted = slope * i + (ySum - slope * xSum) / n;
      return sum + Math.pow(y - predicted, 2);
    }, 0);
    const rSquared = 1 - (residualSumSquares / totalSumSquares);

    return { slope, rSquared };
  }

  private async generateAnomalyInsights(
    alerts: RegressionAlert[],
    metrics: RegressionMetric[]
  ): Promise<AnalyticsInsight[]> {
    const insights: AnalyticsInsight[] = [];

    // Detect unusual severity spikes
    const severitySpikes = this.detectSeveritySpikes(alerts);
    if (severitySpikes.length > 0) {
      insights.push({
        type: 'anomaly',
        title: 'Unusual Severity Spikes Detected',
        description: `${severitySpikes.length} periods of unusually high alert severity detected, indicating potential systematic issues.`,
        impact: 'high',
        confidence: 0.8,
        data: { spikes: severitySpikes }
      });
    }

    // Detect confidence anomalies
    const lowConfidenceAlerts = alerts.filter(a => a.confidence < 0.3);
    if (lowConfidenceAlerts.length > alerts.length * 0.2) {
      insights.push({
        type: 'anomaly',
        title: 'High Rate of Low-Confidence Alerts',
        description: `${((lowConfidenceAlerts.length / alerts.length) * 100).toFixed(1)}% of alerts have low confidence scores, suggesting potential detection issues.`,
        impact: 'medium',
        confidence: 0.75,
        data: { lowConfidenceCount: lowConfidenceAlerts.length, percentage: (lowConfidenceAlerts.length / alerts.length) * 100 }
      });
    }

    return insights;
  }

  private detectSeveritySpikes(alerts: RegressionAlert[]): any[] {
    // Placeholder logic for detecting severity spikes
    const sortedAlerts = alerts.sort((a, b) => a.detectedAt.getTime() - b.detectedAt.getTime());
    const spikes = [];
    
    // Look for periods with unusually high severity
    for (let i = 0; i < sortedAlerts.length - 2; i++) {
      const window = sortedAlerts.slice(i, i + 3);
      const avgSeverity = window.reduce((sum, alert) => sum + this.severityToScore(alert.severity), 0) / window.length;
      
      if (avgSeverity > 3.0) { // High severity threshold
        spikes.push({
          startDate: window[0].detectedAt,
          endDate: window[window.length - 1].detectedAt,
          averageSeverity: avgSeverity,
          alertCount: window.length
        });
      }
    }
    
    return spikes;
  }

  private async generateCorrelationInsights(
    alerts: RegressionAlert[],
    metrics: RegressionMetric[]
  ): Promise<AnalyticsInsight[]> {
    const insights: AnalyticsInsight[] = [];

    // Correlate alert frequency with external factors (placeholder)
    // In a real implementation, this would correlate with calendar events, weather, etc.
    
    // Analyze day-of-week correlations
    const dayOfWeekCounts = new Array(7).fill(0);
    alerts.forEach(alert => {
      dayOfWeekCounts[alert.detectedAt.getDay()]++;
    });

    const maxDayCount = Math.max(...dayOfWeekCounts);
    const maxDay = dayOfWeekCounts.indexOf(maxDayCount);
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    if (maxDayCount > alerts.length * 0.25) {
      insights.push({
        type: 'correlation',
        title: 'Weekly Pattern Correlation',
        description: `${dayNames[maxDay]} shows the highest alert frequency (${((maxDayCount / alerts.length) * 100).toFixed(1)}%), suggesting weekly stress patterns.`,
        impact: 'medium',
        confidence: 0.7,
        data: { peakDay: dayNames[maxDay], frequency: maxDayCount, weeklyDistribution: dayOfWeekCounts }
      });
    }

    return insights;
  }

  private async generateRecommendations(
    insights: AnalyticsInsight[],
    summary: AnalyticsReport['summary']
  ): Promise<AnalyticsRecommendation[]> {
    const recommendations: AnalyticsRecommendation[] = [];

    // High-impact insights drive recommendations
    const highImpactInsights = insights.filter(i => i.impact === 'high');
    
    highImpactInsights.forEach(insight => {
      switch (insight.type) {
        case 'pattern':
          if (insight.title.includes('Dominant Risk Factor')) {
            recommendations.push({
              priority: 'high',
              category: 'Prevention',
              title: `Develop specialized intervention for ${insight.data.riskFactor}`,
              description: `Create targeted resources and training focused on ${insight.data.riskFactor} since it appears in ${insight.data.percentage.toFixed(1)}% of cases.`,
              expectedImpact: 'Reduce alert frequency by 20-30%',
              estimatedEffort: '4-6 weeks',
              timeframe: '2-3 months'
            });
          }
          break;
        case 'anomaly':
          if (insight.title.includes('Severity Spikes')) {
            recommendations.push({
              priority: 'critical',
              category: 'System Optimization',
              title: 'Investigate and address severity spike causes',
              description: 'Conduct root cause analysis of severity spikes and implement preventive measures.',
              expectedImpact: 'Reduce severe incidents by 40-50%',
              estimatedEffort: '2-3 weeks',
              timeframe: '1 month'
            });
          }
          break;
      }
    });

    // System performance recommendations
    if (summary.falsePositiveRate > 0.15) {
      recommendations.push({
        priority: 'high',
        category: 'Algorithm Tuning',
        title: 'Reduce false positive rate',
        description: `Current false positive rate of ${(summary.falsePositiveRate * 100).toFixed(1)}% needs improvement through algorithm tuning.`,
        expectedImpact: 'Improve coach efficiency by 25%',
        estimatedEffort: '3-4 weeks',
        timeframe: '2 months'
      });
    }

    if (summary.averageResponseTime > 4 * 60 * 60 * 1000) { // > 4 hours
      recommendations.push({
        priority: 'high',
        category: 'Process Optimization',
        title: 'Improve response times',
        description: 'Average response time exceeds target. Consider automation and coach availability optimization.',
        expectedImpact: 'Reduce response time by 30-40%',
        estimatedEffort: '2-3 weeks',
        timeframe: '1-2 months'
      });
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  // Data ingestion methods
  recordAlert(alert: RegressionAlert): void {
    this.alerts.set(alert.id, alert);
  }

  recordMetrics(coupleId: string, metrics: RegressionMetric[]): void {
    if (!this.metrics.has(coupleId)) {
      this.metrics.set(coupleId, []);
    }
    this.metrics.get(coupleId)!.push(...metrics);
  }

  recordRecoveryPlan(plan: RecoveryPlan): void {
    this.recoveryPlans.set(plan.id, plan);
  }

  recordDetectionResult(coupleId: string, result: DetectionResult): void {
    if (!this.detectionResults.has(coupleId)) {
      this.detectionResults.set(coupleId, []);
    }
    this.detectionResults.get(coupleId)!.push(result);
  }

  // Query methods
  getSystemPerformanceMetrics(): SystemPerformanceMetrics {
    const totalAlerts = this.alerts.size;
    const resolvedAlerts = Array.from(this.alerts.values()).filter(a => a.status === 'resolved' as any);
    
    return {
      detectionAccuracy: this.calculateDetectionAccuracy(Array.from(this.alerts.values())),
      falsePositiveRate: this.calculateFalsePositiveRate(Array.from(this.alerts.values())),
      falseNegativeRate: 0.05, // Placeholder - would require tracking missed regressions
      averageDetectionTime: 300000, // 5 minutes placeholder
      systemUptime: 0.995, // 99.5% uptime placeholder
      processingLatency: 150 // 150ms placeholder
    };
  }

  getCoachPerformanceMetrics(coachId?: string): CoachPerformanceMetrics[] {
    const allCoaches = Array.from(this.coachPerformance.values());
    return coachId ? allCoaches.filter(c => c.coachId === coachId) : allCoaches;
  }

  getAlertHistory(
    coupleId?: string,
    severity?: RegressionSeverity,
    limit: number = 100
  ): RegressionAlert[] {
    let alerts = Array.from(this.alerts.values());
    
    if (coupleId) {
      alerts = alerts.filter(a => a.coupleId === coupleId);
    }
    
    if (severity) {
      alerts = alerts.filter(a => a.severity === severity);
    }
    
    return alerts
      .sort((a, b) => b.detectedAt.getTime() - a.detectedAt.getTime())
      .slice(0, limit);
  }

  exportAnalyticsData(format: 'json' | 'csv' = 'json'): string {
    const data = {
      alerts: Array.from(this.alerts.values()),
      metrics: Object.fromEntries(this.metrics),
      recoveryPlans: Array.from(this.recoveryPlans.values()),
      detectionResults: Object.fromEntries(this.detectionResults),
      coachPerformance: Array.from(this.coachPerformance.values())
    };

    if (format === 'json') {
      return JSON.stringify(data, null, 2);
    } else {
      // CSV export would require transformation (placeholder)
      return 'CSV export not implemented';
    }
  }
}