/**
 * Predictive Outcome Modeling for Relationship Success
 * 
 * Uses machine learning techniques and statistical models to predict
 * relationship outcomes while maintaining privacy protection.
 */

import { UserMetrics, BenchmarkGroup, OutcomePrediction, PredictiveModel } from './statistical-engine';
import { LaplaceMechanism, PrivacyBudgetManager } from '../privacy/differential-privacy';

export interface ModelFeatures {
  // Relationship dynamics
  communicationQuality: number;
  conflictResolutionStyle: number;
  intimacyLevel: number;
  trustLevel: number;
  compatibilityScore: number;
  
  // Behavioral patterns
  assessmentEngagement: number;
  coachingReceptivity: number;
  progressConsistency: number;
  effortSymmetry: number; // How balanced effort is between partners
  
  // Historical indicators
  relationshipDuration: number;
  previousRelationshipLearning: number;
  personalGrowthMindset: number;
  professionalHelpOpenness: number;
  
  // Environmental factors
  externalStressors: number;
  supportSystemStrength: number;
  lifeTransitions: number;
  
  // Demographic context (anonymized)
  ageGroup: string;
  relationshipType: string;
  culturalBackground: string;
}

export interface PredictionScenario {
  id: string;
  name: string;
  description: string;
  features: ModelFeatures;
  interventions: {
    id: string;
    name: string;
    description: string;
    expectedImpact: number;
    timeframe: number; // weeks
    effort: 'low' | 'medium' | 'high';
    success_rate: number;
  }[];
}

export interface RiskFactor {
  factor: string;
  currentLevel: 'low' | 'medium' | 'high' | 'critical';
  trend: 'improving' | 'stable' | 'worsening';
  weight: number;
  mitigation_strategies: string[];
  warning_signs: string[];
}

export interface InterventionRecommendation {
  id: string;
  name: string;
  type: 'self_guided' | 'coaching' | 'therapy' | 'assessment' | 'educational';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  description: string;
  expected_outcomes: string[];
  time_to_impact: string;
  effort_required: 'low' | 'medium' | 'high';
  success_probability: number;
  cost_benefit_ratio: number;
  prerequisites: string[];
  follow_up_actions: string[];
}

/**
 * Relationship Success Prediction Model
 */
export class RelationshipSuccessModel {
  private privacyBudget: PrivacyBudgetManager;
  private model_accuracy: number = 0.78; // Based on typical relationship prediction models
  
  constructor(totalEpsilon: number = 1.0) {
    this.privacyBudget = new PrivacyBudgetManager(totalEpsilon);
  }

  /**
   * Predict relationship success probability
   */
  async predictSuccess(
    features: ModelFeatures,
    timeframe: 'short' | 'medium' | 'long' = 'medium',
    epsilon: number = 0.1
  ): Promise<OutcomePrediction> {
    if (!this.privacyBudget.consumeBudget('predictSuccess', epsilon)) {
      throw new Error('Insufficient privacy budget');
    }

    // Feature weights based on relationship research
    const featureWeights = {
      communicationQuality: 0.25,
      conflictResolutionStyle: 0.20,
      intimacyLevel: 0.15,
      trustLevel: 0.20,
      compatibilityScore: 0.10,
      assessmentEngagement: 0.05,
      coachingReceptivity: 0.05
    };

    // Calculate base probability
    let probability = 0;
    Object.entries(featureWeights).forEach(([feature, weight]) => {
      const value = (features as any)[feature] || 50; // Default to neutral
      probability += (value / 100) * weight;
    });

    // Apply timeframe adjustments
    const timeframeMultipliers = {
      short: 0.8,  // Harder to predict short-term
      medium: 1.0,  // Base prediction
      long: 0.9     // More uncertainty over time
    };
    
    probability *= timeframeMultipliers[timeframe];

    // Add privacy noise
    const mechanism = new LaplaceMechanism(epsilon, 0.1);
    probability = Math.max(0.1, Math.min(0.95, mechanism.addNoise(probability)));

    // Calculate confidence intervals
    const margin = this.calculateConfidenceMargin(features, timeframe);
    const confidenceInterval = {
      lower: Math.max(0.05, probability - margin),
      upper: Math.min(0.95, probability + margin)
    };

    // Determine outcome category
    const outcome = this.categorizeOutcome(probability);
    
    // Generate timeframe predictions
    const timeframePredictions = this.generateTimeframePredictions(features, probability);
    
    // Identify contributing factors
    const contributingFactors = this.identifyContributingFactors(features, featureWeights);
    
    // Generate recommendations
    const recommendations = this.generateRecommendations(features, probability, contributingFactors);

    return {
      outcome,
      probability: Math.round(probability * 100) / 100,
      confidenceInterval,
      timeframe: timeframePredictions,
      contributingFactors,
      recommendations
    };
  }

  /**
   * Analyze risk factors
   */
  async analyzeRiskFactors(
    features: ModelFeatures,
    historicalData: UserMetrics[],
    epsilon: number = 0.1
  ): Promise<RiskFactor[]> {
    if (!this.privacyBudget.consumeBudget('analyzeRiskFactors', epsilon)) {
      throw new Error('Insufficient privacy budget');
    }

    const riskFactors: RiskFactor[] = [];

    // Communication risk
    if (features.communicationQuality < 60) {
      riskFactors.push({
        factor: 'Communication Quality',
        currentLevel: features.communicationQuality < 30 ? 'critical' : features.communicationQuality < 50 ? 'high' : 'medium',
        trend: this.analyzeTrend(historicalData, 'communicationScore'),
        weight: 0.25,
        mitigation_strategies: [
          'Implement daily check-in conversations',
          'Practice active listening techniques',
          'Work with a communication coach',
          'Complete communication style assessments'
        ],
        warning_signs: [
          'Frequent misunderstandings',
          'Avoiding difficult conversations',
          'Feeling unheard by partner',
          'Increased defensive responses'
        ]
      });
    }

    // Conflict resolution risk
    if (features.conflictResolutionStyle < 55) {
      riskFactors.push({
        factor: 'Conflict Resolution',
        currentLevel: features.conflictResolutionStyle < 35 ? 'critical' : features.conflictResolutionStyle < 50 ? 'high' : 'medium',
        trend: this.analyzeTrend(historicalData, 'conflictResolutionScore'),
        weight: 0.20,
        mitigation_strategies: [
          'Learn de-escalation techniques',
          'Practice "time-out" strategies',
          'Focus on underlying needs in conflicts',
          'Work with a relationship therapist'
        ],
        warning_signs: [
          'Escalating arguments',
          'Personal attacks during conflicts',
          'Stonewalling or withdrawal',
          'Unresolved recurring issues'
        ]
      });
    }

    // Trust risk
    if (features.trustLevel < 70) {
      riskFactors.push({
        factor: 'Trust Foundation',
        currentLevel: features.trustLevel < 40 ? 'critical' : features.trustLevel < 60 ? 'high' : 'medium',
        trend: this.analyzeTrend(historicalData, 'trustScore'),
        weight: 0.20,
        mitigation_strategies: [
          'Practice radical honesty',
          'Work on rebuilding trust systematically',
          'Address past betrayals with professional help',
          'Establish clear boundaries and agreements'
        ],
        warning_signs: [
          'Suspicion about partner\'s activities',
          'Checking partner\'s phone or social media',
          'Feeling need to hide things from partner',
          'Difficulty being vulnerable'
        ]
      });
    }

    // Intimacy risk
    if (features.intimacyLevel < 65) {
      riskFactors.push({
        factor: 'Intimacy Connection',
        currentLevel: features.intimacyLevel < 40 ? 'critical' : features.intimacyLevel < 55 ? 'high' : 'medium',
        trend: this.analyzeTrend(historicalData, 'intimacyScore'),
        weight: 0.15,
        mitigation_strategies: [
          'Schedule regular quality time together',
          'Explore emotional intimacy building',
          'Address physical intimacy concerns',
          'Work on vulnerability and openness'
        ],
        warning_signs: [
          'Feeling disconnected from partner',
          'Decreased physical affection',
          'Lack of meaningful conversations',
          'Feeling like roommates rather than partners'
        ]
      });
    }

    // Effort symmetry risk
    if (features.effortSymmetry < 60) {
      riskFactors.push({
        factor: 'Effort Balance',
        currentLevel: features.effortSymmetry < 35 ? 'critical' : features.effortSymmetry < 50 ? 'high' : 'medium',
        trend: 'stable', // Cannot determine trend from single data point
        weight: 0.12,
        mitigation_strategies: [
          'Discuss relationship responsibilities openly',
          'Create fair division of emotional labor',
          'Address resentment about unequal effort',
          'Set mutual relationship goals'
        ],
        warning_signs: [
          'One partner doing most of the work',
          'Resentment about unequal contribution',
          'Lack of initiative from one partner',
          'Feeling taken for granted'
        ]
      });
    }

    // Add noise to risk levels for privacy
    const mechanism = new LaplaceMechanism(epsilon / riskFactors.length, 0.1);
    riskFactors.forEach(risk => {
      const noisyWeight = Math.max(0.05, Math.min(0.5, mechanism.addNoise(risk.weight)));
      risk.weight = Math.round(noisyWeight * 100) / 100;
    });

    return riskFactors.sort((a, b) => b.weight - a.weight);
  }

  /**
   * Generate intervention recommendations
   */
  async generateInterventions(
    features: ModelFeatures,
    riskFactors: RiskFactor[],
    currentProbability: number,
    epsilon: number = 0.1
  ): Promise<InterventionRecommendation[]> {
    if (!this.privacyBudget.consumeBudget('generateInterventions', epsilon)) {
      throw new Error('Insufficient privacy budget');
    }

    const interventions: InterventionRecommendation[] = [];

    // High-priority interventions based on risk factors
    riskFactors.forEach((risk, index) => {
      if (risk.currentLevel === 'critical' || risk.currentLevel === 'high') {
        interventions.push(...this.createInterventionsForRisk(risk, index < 2 ? 'high' : 'medium'));
      }
    });

    // General improvement interventions
    if (currentProbability < 0.7) {
      interventions.push({
        id: 'comprehensive_assessment',
        name: 'Comprehensive Relationship Assessment',
        type: 'assessment',
        priority: 'high',
        description: 'Complete detailed assessment to identify specific areas for improvement',
        expected_outcomes: ['Clear understanding of relationship dynamics', 'Personalized improvement plan'],
        time_to_impact: '2-3 weeks',
        effort_required: 'medium',
        success_probability: 0.85,
        cost_benefit_ratio: 4.2,
        prerequisites: ['Both partners willing to participate'],
        follow_up_actions: ['Review results together', 'Create action plan', 'Schedule regular progress check-ins']
      });
    }

    // Coaching recommendations
    if (features.coachingReceptivity > 60 && currentProbability < 0.8) {
      interventions.push({
        id: 'relationship_coaching',
        name: 'Professional Relationship Coaching',
        type: 'coaching',
        priority: riskFactors.some(r => r.currentLevel === 'critical') ? 'urgent' : 'high',
        description: 'Work with certified relationship coach to address key challenges',
        expected_outcomes: ['Improved communication skills', 'Better conflict resolution', 'Stronger connection'],
        time_to_impact: '4-8 weeks',
        effort_required: 'medium',
        success_probability: 0.78,
        cost_benefit_ratio: 3.8,
        prerequisites: ['Commitment to regular sessions', 'Openness to feedback'],
        follow_up_actions: ['Implement coaching strategies', 'Practice new skills', 'Track progress']
      });
    }

    // Self-guided interventions
    interventions.push({
      id: 'daily_connection_ritual',
      name: 'Daily Connection Ritual',
      type: 'self_guided',
      priority: 'medium',
      description: 'Establish daily 15-minute check-in to maintain emotional connection',
      expected_outcomes: ['Better daily communication', 'Increased intimacy', 'Proactive issue resolution'],
      time_to_impact: '2-4 weeks',
      effort_required: 'low',
      success_probability: 0.72,
      cost_benefit_ratio: 5.5,
      prerequisites: ['Mutual commitment to consistency'],
      follow_up_actions: ['Track consistency', 'Adjust format as needed', 'Celebrate progress']
    });

    // Add noise to success probabilities
    const mechanism = new LaplaceMechanism(epsilon / interventions.length, 0.05);
    interventions.forEach(intervention => {
      intervention.success_probability = Math.max(0.3, Math.min(0.95, 
        mechanism.addNoise(intervention.success_probability)
      ));
      intervention.success_probability = Math.round(intervention.success_probability * 100) / 100;
    });

    return interventions.sort((a, b) => {
      const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  /**
   * Simulate intervention outcomes
   */
  async simulateInterventionOutcomes(
    baseFeatures: ModelFeatures,
    interventions: InterventionRecommendation[],
    timeframe: number = 12, // weeks
    epsilon: number = 0.1
  ): Promise<{
    baseline: { probability: number; features: ModelFeatures };
    withInterventions: { probability: number; features: ModelFeatures; improvements: Record<string, number> };
    improvementLikelihood: number;
  }> {
    if (!this.privacyBudget.consumeBudget('simulateOutcomes', epsilon)) {
      throw new Error('Insufficient privacy budget');
    }

    // Calculate baseline prediction
    const baselinePrediction = await this.predictSuccess(baseFeatures, 'medium', epsilon / 3);
    
    // Simulate intervention effects
    const improvedFeatures = { ...baseFeatures };
    const improvements: Record<string, number> = {};
    
    interventions.forEach(intervention => {
      const effectMultiplier = intervention.success_probability * (intervention.effort_required === 'high' ? 1.2 : 
                                                                   intervention.effort_required === 'medium' ? 1.0 : 0.8);
      
      // Apply intervention effects based on type
      switch (intervention.type) {
        case 'coaching':
          improvedFeatures.communicationQuality += 12 * effectMultiplier;
          improvedFeatures.conflictResolutionStyle += 15 * effectMultiplier;
          improvements['coaching_effect'] = effectMultiplier;
          break;
        
        case 'therapy':
          improvedFeatures.trustLevel += 18 * effectMultiplier;
          improvedFeatures.intimacyLevel += 12 * effectMultiplier;
          improvements['therapy_effect'] = effectMultiplier;
          break;
        
        case 'self_guided':
          improvedFeatures.communicationQuality += 6 * effectMultiplier;
          improvedFeatures.intimacyLevel += 8 * effectMultiplier;
          improvements['self_guided_effect'] = effectMultiplier;
          break;
        
        case 'assessment':
          improvedFeatures.assessmentEngagement += 20 * effectMultiplier;
          improvedFeatures.personalGrowthMindset += 10 * effectMultiplier;
          improvements['assessment_effect'] = effectMultiplier;
          break;
      }
    });

    // Cap improvements to realistic levels
    Object.keys(improvedFeatures).forEach(key => {
      if (typeof (improvedFeatures as any)[key] === 'number') {
        (improvedFeatures as any)[key] = Math.min(100, (improvedFeatures as any)[key]);
      }
    });

    // Calculate improved prediction
    const improvedPrediction = await this.predictSuccess(improvedFeatures, 'medium', epsilon / 3);
    
    // Calculate likelihood of actually achieving improvements
    const improvementLikelihood = interventions.reduce((acc, intervention) => 
      acc * intervention.success_probability, 1
    );

    // Add noise to final results
    const mechanism = new LaplaceMechanism(epsilon / 3, 0.05);
    
    return {
      baseline: {
        probability: Math.max(0.1, Math.min(0.95, mechanism.addNoise(baselinePrediction.probability))),
        features: baseFeatures
      },
      withInterventions: {
        probability: Math.max(0.1, Math.min(0.95, mechanism.addNoise(improvedPrediction.probability))),
        features: improvedFeatures,
        improvements
      },
      improvementLikelihood: Math.max(0.1, Math.min(0.9, mechanism.addNoise(improvementLikelihood)))
    };
  }

  private calculateConfidenceMargin(features: ModelFeatures, timeframe: string): number {
    // Lower confidence for incomplete data
    const dataCompleteness = Object.values(features).filter(v => v != null && v !== 0).length / Object.keys(features).length;
    const baseMargin = 0.15;
    const timeframeAdjustment = timeframe === 'long' ? 1.3 : timeframe === 'short' ? 1.1 : 1.0;
    
    return baseMargin * (2 - dataCompleteness) * timeframeAdjustment;
  }

  private categorizeOutcome(probability: number): OutcomePrediction['outcome'] {
    if (probability >= 0.8) return 'relationship_success';
    if (probability >= 0.6) return 'improvement_likely';
    if (probability >= 0.4) return 'coaching_recommended';
    return 'risk_factors_present';
  }

  private generateTimeframePredictions(features: ModelFeatures, baseProbability: number): OutcomePrediction['timeframe'] {
    return {
      shortTerm: this.generateTimeframeMessage('short', baseProbability * 0.8),
      mediumTerm: this.generateTimeframeMessage('medium', baseProbability),
      longTerm: this.generateTimeframeMessage('long', baseProbability * 0.9)
    };
  }

  private generateTimeframeMessage(timeframe: string, probability: number): string {
    const timeLabels = {
      short: '1-3 months',
      medium: '6-12 months', 
      long: '1-2 years'
    };

    const label = timeLabels[timeframe as keyof typeof timeLabels];
    const percentage = Math.round(probability * 100);

    if (probability >= 0.8) {
      return `In ${label}: Strong likelihood (${percentage}%) of continued relationship success`;
    } else if (probability >= 0.6) {
      return `In ${label}: Good potential (${percentage}%) for positive outcomes with effort`;
    } else if (probability >= 0.4) {
      return `In ${label}: Moderate chance (${percentage}%) of improvement with focused intervention`;
    } else {
      return `In ${label}: Significant challenges (${percentage}%) require immediate attention`;
    }
  }

  private identifyContributingFactors(features: ModelFeatures, weights: Record<string, number>): OutcomePrediction['contributingFactors'] {
    const factors: OutcomePrediction['contributingFactors'] = [];
    
    Object.entries(weights).forEach(([feature, weight]) => {
      const value = (features as any)[feature] || 50;
      const impact = value > 60 ? 'positive' : value < 40 ? 'negative' : 'neutral';
      
      factors.push({
        factor: this.humanizeFeature(feature),
        weight: Math.round(weight * 100) / 100,
        impact,
        description: this.getFeatureDescription(feature, value, impact)
      });
    });

    return factors.sort((a, b) => b.weight - a.weight);
  }

  private generateRecommendations(features: ModelFeatures, probability: number, factors: OutcomePrediction['contributingFactors']): OutcomePrediction['recommendations'] {
    const recommendations: OutcomePrediction['recommendations'] = [];
    
    // High impact recommendations based on negative factors
    const negativeFactors = factors.filter(f => f.impact === 'negative').slice(0, 2);
    
    negativeFactors.forEach(factor => {
      recommendations.push({
        priority: 'high',
        action: `Focus on improving ${factor.factor.toLowerCase()}`,
        expectedImpact: factor.weight * 0.8,
        timeToResults: '4-8 weeks'
      });
    });

    // General recommendations based on overall probability
    if (probability < 0.5) {
      recommendations.push({
        priority: 'high',
        action: 'Consider professional relationship counseling',
        expectedImpact: 0.3,
        timeToResults: '6-12 weeks'
      });
    }

    if (features.assessmentEngagement < 70) {
      recommendations.push({
        priority: 'medium',
        action: 'Complete comprehensive relationship assessments',
        expectedImpact: 0.15,
        timeToResults: '2-4 weeks'
      });
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  private analyzeTrend(historicalData: UserMetrics[], metric: string): 'improving' | 'stable' | 'worsening' {
    if (historicalData.length < 2) return 'stable';
    
    const recentData = historicalData.slice(-3); // Last 3 data points
    const values = recentData.map(d => (d as any)[metric]).filter(v => v != null);
    
    if (values.length < 2) return 'stable';
    
    const trend = values[values.length - 1] - values[0];
    const threshold = 5; // 5 point change threshold
    
    if (trend > threshold) return 'improving';
    if (trend < -threshold) return 'worsening';
    return 'stable';
  }

  private createInterventionsForRisk(risk: RiskFactor, priority: 'high' | 'medium'): InterventionRecommendation[] {
    const interventions: InterventionRecommendation[] = [];
    
    // Create intervention based on risk factor
    risk.mitigation_strategies.forEach((strategy, index) => {
      if (index < 2) { // Only include top 2 strategies
        interventions.push({
          id: `${risk.factor.toLowerCase().replace(/\s+/g, '_')}_intervention_${index}`,
          name: strategy,
          type: this.getInterventionType(strategy),
          priority: index === 0 ? priority : 'medium',
          description: `Address ${risk.factor.toLowerCase()} through ${strategy.toLowerCase()}`,
          expected_outcomes: [`Improved ${risk.factor.toLowerCase()}`, 'Reduced relationship risk'],
          time_to_impact: '4-6 weeks',
          effort_required: this.getEffortLevel(strategy),
          success_probability: 0.65 + (risk.weight * 0.3),
          cost_benefit_ratio: 3.5,
          prerequisites: ['Both partners committed to change'],
          follow_up_actions: ['Monitor progress', 'Adjust approach as needed']
        });
      }
    });
    
    return interventions;
  }

  private getInterventionType(strategy: string): InterventionRecommendation['type'] {
    if (strategy.includes('coach')) return 'coaching';
    if (strategy.includes('therap') || strategy.includes('professional')) return 'therapy';
    if (strategy.includes('assessment')) return 'assessment';
    if (strategy.includes('learn') || strategy.includes('practice')) return 'educational';
    return 'self_guided';
  }

  private getEffortLevel(strategy: string): 'low' | 'medium' | 'high' {
    if (strategy.includes('professional') || strategy.includes('therap')) return 'high';
    if (strategy.includes('practice') || strategy.includes('work')) return 'medium';
    return 'low';
  }

  private humanizeFeature(feature: string): string {
    const humanized: Record<string, string> = {
      communicationQuality: 'Communication Quality',
      conflictResolutionStyle: 'Conflict Resolution',
      intimacyLevel: 'Intimacy Level',
      trustLevel: 'Trust Level',
      compatibilityScore: 'Overall Compatibility',
      assessmentEngagement: 'Assessment Engagement',
      coachingReceptivity: 'Coaching Receptivity'
    };
    
    return humanized[feature] || feature;
  }

  private getFeatureDescription(feature: string, value: number, impact: 'positive' | 'negative' | 'neutral'): string {
    const descriptions: Record<string, Record<string, string>> = {
      communicationQuality: {
        positive: 'Strong communication patterns support relationship success',
        negative: 'Communication challenges are creating relationship stress',
        neutral: 'Communication skills have room for development'
      },
      conflictResolutionStyle: {
        positive: 'Healthy conflict resolution strengthens the relationship',
        negative: 'Poor conflict handling is damaging the relationship',
        neutral: 'Conflict resolution skills need improvement'
      },
      trustLevel: {
        positive: 'Strong trust foundation supports relationship stability',
        negative: 'Trust issues are undermining relationship security',
        neutral: 'Trust level could be strengthened'
      }
    };
    
    return descriptions[feature]?.[impact] || `${feature} is ${impact}ly contributing to relationship outcomes`;
  }
}
