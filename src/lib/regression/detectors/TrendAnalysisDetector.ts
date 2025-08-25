import { BaseDetector } from './BaseDetector';
import { RegressionMetric, DetectionResult, RegressionSeverity, RiskFactor } from '../types';

export class TrendAnalysisDetector extends BaseDetector {
  private minDataPoints: number;
  private trendWindow: number;
  private significanceThreshold: number;

  constructor() {
    super('TrendAnalysisDetector', 1.0, true);
    this.minDataPoints = 5;
    this.trendWindow = 14; // days
    this.significanceThreshold = 0.15;
  }

  async detect(
    metrics: RegressionMetric[], 
    historicalData: any[], 
    context?: any
  ): Promise<DetectionResult> {
    if (metrics.length < this.minDataPoints) {
      return this.createNoRegressionResult('Insufficient data points for trend analysis');
    }

    // Group metrics by type and analyze trends
    const metricGroups = this.groupMetricsByType(metrics);
    const trendAnalyses = {};
    const detectedRiskFactors: RiskFactor[] = [];
    let overallRegressionScore = 0;
    let analysisCount = 0;

    for (const [metricType, typeMetrics] of Object.entries(metricGroups)) {
      const analysis = this.analyzeTrend(typeMetrics as RegressionMetric[]);
      trendAnalyses[metricType] = analysis;

      if (analysis.isNegativeTrend) {
        overallRegressionScore += analysis.severity * this.getMetricWeight(metricType);
        analysisCount++;

        // Create risk factor for negative trend
        detectedRiskFactors.push(this.createRiskFactor(
          `${metricType}_decline`,
          `Declining trend detected in ${metricType}`,
          analysis.severity,
          analysis.confidence,
          [`${analysis.trendDescription}`, `Rate: ${analysis.changeRate.toFixed(2)}/day`]
        ));
      }
    }

    // Calculate overall regression probability
    const regressionProbability = analysisCount > 0 ? overallRegressionScore / analysisCount : 0;
    const isRegression = regressionProbability > this.significanceThreshold;

    if (!isRegression) {
      return this.createNoRegressionResult('No significant negative trends detected');
    }

    const severity = this.calculateSeverity(regressionProbability);
    const confidence = this.calculateOverallConfidence(trendAnalyses, metrics.length);

    return {
      isRegression: true,
      confidence,
      severity,
      riskFactors: detectedRiskFactors,
      recommendedActions: this.generateRecommendations(severity, detectedRiskFactors),
      alertData: {
        description: `Negative trend analysis detected across ${analysisCount} metrics`,
        confidence,
        riskFactors: detectedRiskFactors
      }
    };
  }

  private groupMetricsByType(metrics: RegressionMetric[]): Record<string, RegressionMetric[]> {
    return metrics.reduce((groups, metric) => {
      if (!groups[metric.metricType]) {
        groups[metric.metricType] = [];
      }
      groups[metric.metricType].push(metric);
      return groups;
    }, {} as Record<string, RegressionMetric[]>);
  }

  private analyzeTrend(metrics: RegressionMetric[]): {
    isNegativeTrend: boolean;
    severity: number;
    confidence: number;
    changeRate: number;
    trendDescription: string;
  } {
    // Sort metrics by timestamp
    const sortedMetrics = metrics.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    const values = sortedMetrics.map(m => m.value);
    const timestamps = sortedMetrics.map(m => m.timestamp.getTime());

    // Calculate linear regression
    const n = values.length;
    const sumX = timestamps.reduce((a, b) => a + b, 0);
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = timestamps.reduce((sum, x, i) => sum + x * values[i], 0);
    const sumXX = timestamps.reduce((sum, x) => sum + x * x, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Calculate R-squared for confidence
    const yMean = sumY / n;
    const totalSumSquares = values.reduce((sum, y) => sum + Math.pow(y - yMean, 2), 0);
    const residualSumSquares = values.reduce((sum, y, i) => {
      const predicted = slope * timestamps[i] + intercept;
      return sum + Math.pow(y - predicted, 2);
    }, 0);
    const rSquared = 1 - (residualSumSquares / totalSumSquares);

    // Convert slope from per-millisecond to per-day
    const changeRate = slope * 24 * 60 * 60 * 1000;
    const isNegativeTrend = changeRate < -this.significanceThreshold;

    // Calculate severity based on rate of decline
    let severity = 0;
    if (isNegativeTrend) {
      severity = Math.min(Math.abs(changeRate) / 2.0, 1.0); // Normalize to 0-1
    }

    // Generate trend description
    let trendDescription = '';
    if (Math.abs(changeRate) < 0.1) {
      trendDescription = 'Stable';
    } else if (changeRate > 0) {
      trendDescription = changeRate > 0.5 ? 'Rapidly improving' : 'Improving';
    } else {
      trendDescription = changeRate < -0.5 ? 'Rapidly declining' : 'Declining';
    }

    return {
      isNegativeTrend,
      severity,
      confidence: Math.max(rSquared, 0.3), // Minimum confidence threshold
      changeRate,
      trendDescription
    };
  }

  private getMetricWeight(metricType: string): number {
    const weights = {
      'relationship_satisfaction': 1.0,
      'communication_quality': 0.9,
      'intimacy_level': 0.8,
      'trust_level': 0.95,
      'conflict_frequency': 0.7,
      'emotional_connection': 0.85,
      'future_commitment': 0.9
    };
    return weights[metricType] || 0.5;
  }

  private calculateOverallConfidence(
    trendAnalyses: Record<string, any>, 
    totalDataPoints: number
  ): number {
    const confidences = Object.values(trendAnalyses).map((analysis: any) => analysis.confidence);
    const avgConfidence = confidences.reduce((a, b) => a + b, 0) / confidences.length;
    
    // Adjust based on data quantity
    const dataConfidence = Math.min(totalDataPoints / 50, 1.0);
    
    return (avgConfidence + dataConfidence) / 2;
  }

  private createNoRegressionResult(reason: string): DetectionResult {
    return {
      isRegression: false,
      confidence: 0.1,
      severity: RegressionSeverity.MILD,
      riskFactors: [],
      recommendedActions: [],
      alertData: {
        description: `No regression detected: ${reason}`,
        confidence: 0.1,
        riskFactors: []
      }
    };
  }
}