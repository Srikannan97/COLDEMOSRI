import { BaseDetector } from './BaseDetector';
import { 
  RegressionMetric, 
  DetectionResult, 
  RegressionSeverity, 
  RiskFactor,
  MLModelPrediction 
} from '../types';

interface FeatureVector {
  relationship_satisfaction_trend: number;
  communication_quality_trend: number;
  intimacy_level_trend: number;
  trust_level_trend: number;
  conflict_frequency_trend: number;
  emotional_connection_trend: number;
  future_commitment_trend: number;
  volatility_score: number;
  momentum_score: number;
  days_since_last_positive: number;
  consecutive_declines: number;
  overall_trajectory: number;
  interaction_frequency: number;
  response_time_changes: number;
  engagement_level: number;
}

export class MLModelDetector extends BaseDetector {
  private modelWeights: Record<keyof FeatureVector, number>;
  private thresholds: Record<RegressionSeverity, number>;
  private featureNormalizers: Record<keyof FeatureVector, { min: number; max: number; }>;

  constructor() {
    super('MLModelDetector', 1.5, true);
    this.initializeModel();
  }

  async detect(
    metrics: RegressionMetric[], 
    historicalData: any[], 
    context?: any
  ): Promise<DetectionResult> {
    if (metrics.length < 5) {
      return this.createNoRegressionResult('Insufficient data for ML analysis');
    }

    try {
      // Extract features from metrics
      const features = this.extractFeatures(metrics, historicalData, context);
      
      // Make prediction using trained model
      const prediction = await this.predict(features);
      
      // Interpret results
      const isRegression = prediction.regression_probability > 0.3;
      
      if (!isRegression) {
        return this.createNoRegressionResult('ML model prediction below regression threshold');
      }

      // Generate risk factors based on feature importance
      const riskFactors = this.generateRiskFactorsFromFeatures(features, prediction);

      return {
        isRegression: true,
        confidence: prediction.confidence_score,
        severity: prediction.severity_prediction,
        riskFactors,
        recommendedActions: this.generateRecommendations(prediction.severity_prediction, riskFactors),
        alertData: {
          description: `ML model detected regression with ${(prediction.regression_probability * 100).toFixed(1)}% probability`,
          confidence: prediction.confidence_score,
          riskFactors
        }
      };
    } catch (error) {
      console.error('ML Model Detection Error:', error);
      return this.createNoRegressionResult('ML model analysis failed');
    }
  }

  private initializeModel(): void {
    // Trained model weights (in real implementation, these would be loaded from a trained model)
    this.modelWeights = {
      relationship_satisfaction_trend: -0.85,
      communication_quality_trend: -0.78,
      intimacy_level_trend: -0.62,
      trust_level_trend: -0.92,
      conflict_frequency_trend: 0.71,
      emotional_connection_trend: -0.68,
      future_commitment_trend: -0.89,
      volatility_score: 0.45,
      momentum_score: -0.33,
      days_since_last_positive: 0.52,
      consecutive_declines: 0.68,
      overall_trajectory: -0.94,
      interaction_frequency: -0.41,
      response_time_changes: 0.38,
      engagement_level: -0.56
    };

    // Regression probability thresholds for severity levels
    this.thresholds = {
      [RegressionSeverity.MILD]: 0.3,
      [RegressionSeverity.MODERATE]: 0.5,
      [RegressionSeverity.SEVERE]: 0.7,
      [RegressionSeverity.CRITICAL]: 0.85
    };

    // Feature normalizers (min-max scaling parameters)
    this.featureNormalizers = {
      relationship_satisfaction_trend: { min: -2.0, max: 2.0 },
      communication_quality_trend: { min: -2.0, max: 2.0 },
      intimacy_level_trend: { min: -2.0, max: 2.0 },
      trust_level_trend: { min: -2.0, max: 2.0 },
      conflict_frequency_trend: { min: -1.0, max: 3.0 },
      emotional_connection_trend: { min: -2.0, max: 2.0 },
      future_commitment_trend: { min: -2.0, max: 2.0 },
      volatility_score: { min: 0.0, max: 3.0 },
      momentum_score: { min: -1.0, max: 1.0 },
      days_since_last_positive: { min: 0, max: 90 },
      consecutive_declines: { min: 0, max: 30 },
      overall_trajectory: { min: -2.0, max: 2.0 },
      interaction_frequency: { min: 0, max: 10 },
      response_time_changes: { min: -5.0, max: 5.0 },
      engagement_level: { min: 0.0, max: 1.0 }
    };
  }

  private extractFeatures(
    metrics: RegressionMetric[], 
    historicalData: any[], 
    context?: any
  ): FeatureVector {
    // Group metrics by type
    const metricGroups = this.groupMetricsByType(metrics);
    
    // Calculate trend features
    const features: FeatureVector = {
      relationship_satisfaction_trend: this.calculateTrend(metricGroups['relationship_satisfaction']),
      communication_quality_trend: this.calculateTrend(metricGroups['communication_quality']),
      intimacy_level_trend: this.calculateTrend(metricGroups['intimacy_level']),
      trust_level_trend: this.calculateTrend(metricGroups['trust_level']),
      conflict_frequency_trend: this.calculateTrend(metricGroups['conflict_frequency']),
      emotional_connection_trend: this.calculateTrend(metricGroups['emotional_connection']),
      future_commitment_trend: this.calculateTrend(metricGroups['future_commitment']),
      volatility_score: this.calculateVolatilityScore(metrics),
      momentum_score: this.calculateMomentumScore(metrics),
      days_since_last_positive: this.calculateDaysSinceLastPositive(metrics),
      consecutive_declines: this.calculateConsecutiveDeclines(metrics),
      overall_trajectory: this.calculateOverallTrajectory(metrics),
      interaction_frequency: this.extractInteractionFrequency(context),
      response_time_changes: this.extractResponseTimeChanges(context),
      engagement_level: this.extractEngagementLevel(context)
    };

    // Normalize features
    return this.normalizeFeatures(features);
  }

  private calculateTrend(metrics: RegressionMetric[] | undefined): number {
    if (!metrics || metrics.length < 2) return 0;
    
    const sortedMetrics = metrics.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    const values = sortedMetrics.map(m => m.value);
    
    // Linear regression slope
    const n = values.length;
    const xSum = (n * (n - 1)) / 2; // 0 + 1 + 2 + ... + (n-1)
    const ySum = values.reduce((a, b) => a + b, 0);
    const xySum = values.reduce((sum, y, i) => sum + i * y, 0);
    const xxSum = (n * (n - 1) * (2 * n - 1)) / 6; // 0² + 1² + 2² + ... + (n-1)²
    
    const slope = (n * xySum - xSum * ySum) / (n * xxSum - xSum * xSum);
    return isNaN(slope) ? 0 : slope;
  }

  private calculateVolatilityScore(metrics: RegressionMetric[]): number {
    if (metrics.length < 3) return 0;
    
    // Calculate standard deviation of percentage changes
    const changes = metrics.map(m => m.changePercent);
    const mean = changes.reduce((a, b) => a + b, 0) / changes.length;
    const variance = changes.reduce((sum, change) => sum + Math.pow(change - mean, 2), 0) / changes.length;
    
    return Math.sqrt(variance);
  }

  private calculateMomentumScore(metrics: RegressionMetric[]): number {
    if (metrics.length < 3) return 0;
    
    const sortedMetrics = metrics.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    const recent = sortedMetrics.slice(-3);
    const earlier = sortedMetrics.slice(0, 3);
    
    const recentAvg = recent.reduce((sum, m) => sum + m.value, 0) / recent.length;
    const earlierAvg = earlier.reduce((sum, m) => sum + m.value, 0) / earlier.length;
    
    return recentAvg - earlierAvg;
  }

  private calculateDaysSinceLastPositive(metrics: RegressionMetric[]): number {
    const sortedMetrics = metrics
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()); // Descending
    
    const lastPositive = sortedMetrics.find(m => m.changePercent > 0);
    if (!lastPositive) return 90; // Max value if no positive changes found
    
    const daysDiff = (Date.now() - lastPositive.timestamp.getTime()) / (1000 * 60 * 60 * 24);
    return Math.min(daysDiff, 90);
  }

  private calculateConsecutiveDeclines(metrics: RegressionMetric[]): number {
    const sortedMetrics = metrics
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()); // Descending
    
    let count = 0;
    for (const metric of sortedMetrics) {
      if (metric.changePercent < 0) {
        count++;
      } else {
        break;
      }
    }
    
    return count;
  }

  private calculateOverallTrajectory(metrics: RegressionMetric[]): number {
    if (metrics.length < 2) return 0;
    
    const sortedMetrics = metrics.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    const first = sortedMetrics[0].value;
    const last = sortedMetrics[sortedMetrics.length - 1].value;
    
    return (last - first) / first; // Percentage change from start to end
  }

  private extractInteractionFrequency(context: any): number {
    return context?.interactionFrequency || 5; // Default moderate frequency
  }

  private extractResponseTimeChanges(context: any): number {
    return context?.responseTimeChanges || 0; // Default no change
  }

  private extractEngagementLevel(context: any): number {
    return context?.engagementLevel || 0.5; // Default moderate engagement
  }

  private normalizeFeatures(features: FeatureVector): FeatureVector {
    const normalized = {} as FeatureVector;
    
    for (const [key, value] of Object.entries(features)) {
      const normalizer = this.featureNormalizers[key as keyof FeatureVector];
      normalized[key as keyof FeatureVector] = 
        (value - normalizer.min) / (normalizer.max - normalizer.min);
    }
    
    return normalized;
  }

  private async predict(features: FeatureVector): Promise<MLModelPrediction> {
    // Calculate linear combination of features with weights
    let regressionScore = 0;
    let featureImportance: Record<string, number> = {};
    
    for (const [feature, value] of Object.entries(features)) {
      const weight = this.modelWeights[feature as keyof FeatureVector];
      const contribution = weight * value;
      regressionScore += contribution;
      featureImportance[feature] = Math.abs(contribution);
    }
    
    // Apply sigmoid activation to get probability
    const regressionProbability = 1 / (1 + Math.exp(-regressionScore));
    
    // Determine severity based on probability
    let severityPrediction = RegressionSeverity.MILD;
    if (regressionProbability >= this.thresholds[RegressionSeverity.CRITICAL]) {
      severityPrediction = RegressionSeverity.CRITICAL;
    } else if (regressionProbability >= this.thresholds[RegressionSeverity.SEVERE]) {
      severityPrediction = RegressionSeverity.SEVERE;
    } else if (regressionProbability >= this.thresholds[RegressionSeverity.MODERATE]) {
      severityPrediction = RegressionSeverity.MODERATE;
    }
    
    // Calculate confidence based on feature consistency
    const confidenceScore = this.calculatePredictionConfidence(features, featureImportance);
    
    // Generate explanation
    const topFeatures = Object.entries(featureImportance)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([feature]) => feature.replace('_', ' '));
    
    const explanation = `Prediction based primarily on: ${topFeatures.join(', ')}`;
    
    return {
      regression_probability: regressionProbability,
      severity_prediction: severityPrediction,
      risk_factors: [], // Will be generated separately
      confidence_score: confidenceScore,
      feature_importance: featureImportance,
      explanation
    };
  }

  private calculatePredictionConfidence(
    features: FeatureVector, 
    importance: Record<string, number>
  ): number {
    // Base confidence on feature distribution and importance consistency
    const importanceValues = Object.values(importance);
    const maxImportance = Math.max(...importanceValues);
    const avgImportance = importanceValues.reduce((a, b) => a + b, 0) / importanceValues.length;
    
    // High confidence if one feature dominates, lower if distributed
    const dominanceRatio = maxImportance / (avgImportance || 1);
    const baseConfidence = Math.min(dominanceRatio / 5, 0.9);
    
    // Adjust based on feature values being in reasonable ranges
    const featureValues = Object.values(features);
    const extremeValues = featureValues.filter(v => v < 0.1 || v > 0.9).length;
    const extremePenalty = extremeValues / featureValues.length * 0.2;
    
    return Math.max(baseConfidence - extremePenalty, 0.3);
  }

  private generateRiskFactorsFromFeatures(
    features: FeatureVector, 
    prediction: MLModelPrediction
  ): RiskFactor[] {
    const riskFactors: RiskFactor[] = [];
    
    // Get top contributing features
    const sortedFeatures = Object.entries(prediction.feature_importance)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);
    
    for (const [featureName, importance] of sortedFeatures) {
      if (importance > 0.1) { // Only include significant features
        const description = this.getFeatureDescription(featureName);
        const severity = importance;
        const probability = Math.min(prediction.regression_probability + 0.2, 1.0);
        
        riskFactors.push(this.createRiskFactor(
          featureName,
          description,
          severity,
          probability,
          [`Feature importance: ${importance.toFixed(3)}`]
        ));
      }
    }
    
    return riskFactors;
  }

  private getFeatureDescription(featureName: string): string {
    const descriptions: Record<string, string> = {
      'relationship_satisfaction_trend': 'Declining overall relationship satisfaction',
      'communication_quality_trend': 'Deteriorating communication quality',
      'intimacy_level_trend': 'Reducing intimacy and closeness',
      'trust_level_trend': 'Eroding trust between partners',
      'conflict_frequency_trend': 'Increasing frequency of conflicts',
      'emotional_connection_trend': 'Weakening emotional bond',
      'future_commitment_trend': 'Declining commitment to future together',
      'volatility_score': 'High volatility in relationship metrics',
      'momentum_score': 'Negative momentum in relationship trajectory',
      'days_since_last_positive': 'Extended period without positive changes',
      'consecutive_declines': 'Multiple consecutive negative changes',
      'overall_trajectory': 'Overall negative relationship trajectory',
      'interaction_frequency': 'Changes in interaction patterns',
      'response_time_changes': 'Changes in communication responsiveness',
      'engagement_level': 'Reduced engagement in relationship activities'
    };
    
    return descriptions[featureName] || `Risk factor: ${featureName}`;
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

  private createNoRegressionResult(reason: string): DetectionResult {
    return {
      isRegression: false,
      confidence: 0.1,
      severity: RegressionSeverity.MILD,
      riskFactors: [],
      recommendedActions: [],
      alertData: {
        description: `No ML-based regression detected: ${reason}`,
        confidence: 0.1,
        riskFactors: []
      }
    };
  }
}