import { 
  RegressionMetric, 
  RegressionSeverity, 
  DetectionResult, 
  RiskFactor,
  MLModelPrediction 
} from '../types';

export abstract class BaseDetector {
  protected name: string;
  protected weight: number;
  protected enabled: boolean;

  constructor(name: string, weight: number = 1.0, enabled: boolean = true) {
    this.name = name;
    this.weight = weight;
    this.enabled = enabled;
  }

  abstract detect(
    metrics: RegressionMetric[], 
    historicalData: any[], 
    context?: any
  ): Promise<DetectionResult>;

  protected calculateSeverity(regressionScore: number): RegressionSeverity {
    if (regressionScore >= 0.8) return RegressionSeverity.CRITICAL;
    if (regressionScore >= 0.6) return RegressionSeverity.SEVERE;
    if (regressionScore >= 0.4) return RegressionSeverity.MODERATE;
    return RegressionSeverity.MILD;
  }

  protected calculateConfidence(
    dataPoints: number, 
    consistency: number, 
    timeSpan: number
  ): number {
    // Base confidence calculation
    let confidence = 0.5;
    
    // More data points increase confidence
    confidence += Math.min(dataPoints / 20, 0.3);
    
    // Consistency in pattern increases confidence
    confidence += consistency * 0.3;
    
    // Adequate time span increases confidence
    confidence += Math.min(timeSpan / 30, 0.2);
    
    return Math.min(confidence, 1.0);
  }

  protected identifyTrendPattern(values: number[]): {
    trend: string;
    consistency: number;
    volatility: number;
  } {
    if (values.length < 3) {
      return { trend: 'insufficient_data', consistency: 0, volatility: 0 };
    }

    const changes = [];
    for (let i = 1; i < values.length; i++) {
      changes.push(values[i] - values[i - 1]);
    }

    const avgChange = changes.reduce((a, b) => a + b, 0) / changes.length;
    const variance = changes.reduce((sum, change) => sum + Math.pow(change - avgChange, 2), 0) / changes.length;
    const volatility = Math.sqrt(variance);

    let trend = 'stable';
    if (avgChange > 0.1) trend = 'improving';
    else if (avgChange < -0.1) trend = 'declining';

    // Calculate consistency (inverse of coefficient of variation)
    const consistency = volatility > 0 ? Math.max(0, 1 - (volatility / Math.abs(avgChange || 1))) : 1;

    return { trend, consistency, volatility };
  }

  protected createRiskFactor(
    type: string, 
    description: string, 
    severity: number, 
    probability: number, 
    indicators: string[]
  ): RiskFactor {
    return {
      type,
      description,
      severity,
      probability,
      impact: severity * probability,
      indicators
    };
  }

  protected generateRecommendations(
    severity: RegressionSeverity, 
    riskFactors: RiskFactor[]
  ): string[] {
    const recommendations: string[] = [];
    
    // Severity-based recommendations
    switch (severity) {
      case RegressionSeverity.CRITICAL:
        recommendations.push('Schedule immediate emergency intervention');
        recommendations.push('Activate crisis response team');
        recommendations.push('Consider temporary separation if safety is at risk');
        break;
      case RegressionSeverity.SEVERE:
        recommendations.push('Schedule urgent coaching session within 24 hours');
        recommendations.push('Increase monitoring frequency to daily');
        recommendations.push('Deploy additional support resources');
        break;
      case RegressionSeverity.MODERATE:
        recommendations.push('Schedule coaching session within 72 hours');
        recommendations.push('Provide targeted skill-building resources');
        recommendations.push('Increase check-in frequency');
        break;
      case RegressionSeverity.MILD:
        recommendations.push('Monitor closely for continued decline');
        recommendations.push('Provide preventive resources and guidance');
        recommendations.push('Schedule follow-up within one week');
        break;
    }

    // Risk factor-based recommendations
    riskFactors.forEach(factor => {
      switch (factor.type) {
        case 'communication':
          recommendations.push('Focus on communication skills training');
          recommendations.push('Practice active listening exercises');
          break;
        case 'intimacy':
          recommendations.push('Explore intimacy rebuilding strategies');
          recommendations.push('Address emotional and physical connection');
          break;
        case 'trust':
          recommendations.push('Work on trust repair exercises');
          recommendations.push('Increase transparency and accountability');
          break;
        case 'external_stress':
          recommendations.push('Develop stress management strategies');
          recommendations.push('Strengthen relationship resilience');
          break;
      }
    });

    return [...new Set(recommendations)]; // Remove duplicates
  }

  getName(): string {
    return this.name;
  }

  getWeight(): number {
    return this.weight;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }
}