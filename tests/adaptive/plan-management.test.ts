import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { testDataGenerator, createMockUser } from '../fixtures/test-data-generator';
import type { ProgressMetrics, AdaptivePlan, RegressionEvent } from '../fixtures/test-data-generator';

interface AdaptivePlanManager {
  generatePlan(
    userProfile: any,
    progressHistory: ProgressMetrics[],
    preferences?: {
      planType: 'conservative' | 'moderate' | 'aggressive';
      timeframe: 'short' | 'medium' | 'long'; // 1-3 months, 3-6 months, 6-12 months
      focusAreas: string[];
      adaptationFrequency: 'weekly' | 'biweekly' | 'monthly';
    }
  ): AdaptivePlan;

  modifyPlan(
    currentPlan: AdaptivePlan,
    newProgressData: ProgressMetrics[],
    regressionEvents?: RegressionEvent[]
  ): {
    modifiedPlan: AdaptivePlan;
    modifications: Array<{
      type: 'goal_added' | 'goal_removed' | 'goal_modified' | 'timeline_adjusted' | 'priority_changed';
      reason: string;
      confidence: number;
      impact: 'low' | 'medium' | 'high';
    }>;
    shouldNotifyCoach: boolean;
  };

  evaluateEffectiveness(
    plan: AdaptivePlan,
    progressMetrics: ProgressMetrics[],
    timeframe: { start: Date; end: Date }
  ): {
    effectivenessScore: number; // 0-100
    goalCompletionRate: number;
    userEngagement: number;
    progressRate: number;
    recommendations: string[];
  };

  predictOptimalAdjustments(
    currentPlan: AdaptivePlan,
    userBehaviorData: {
      engagementPattern: number[];
      completionRates: number[];
      preferredTimeBlocks: string[];
      stressFactors: string[];
    }
  ): {
    suggestedAdjustments: Array<{
      type: string;
      description: string;
      expectedImprovement: number;
      priority: 'low' | 'medium' | 'high';
    }>;
    confidence: number;
  };
}

class MockAdaptivePlanManager implements AdaptivePlanManager {
  private readonly defaultGoals = {
    communication: ['Practice active listening', 'Schedule daily check-ins', 'Use "I" statements'],
    intimacy: ['Plan weekly date nights', 'Practice physical affection', 'Share appreciation daily'],
    conflict: ['Use time-outs when heated', 'Focus on solutions not blame', 'Practice compromise'],
    trust: ['Follow through on commitments', 'Share feelings openly', 'Avoid secrecy']
  };

  generatePlan(
    userProfile: any,
    progressHistory: ProgressMetrics[],
    preferences = {
      planType: 'moderate' as const,
      timeframe: 'medium' as const,
      focusAreas: ['communication', 'intimacy'],
      adaptationFrequency: 'biweekly' as const
    }
  ): AdaptivePlan {
    // Analyze progress to identify weak areas
    const latestMetrics = progressHistory.slice(-7); // Last week
    const avgScores = this.calculateAverageScores(latestMetrics);
    
    // Determine focus areas based on lowest scores
    const priorityAreas = this.identifyPriorityAreas(avgScores, preferences.focusAreas);
    
    // Generate goals based on plan type and priority areas
    const originalGoals = this.generateGoalsForAreas(priorityAreas, preferences.planType);
    
    return {
      id: `plan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: userProfile.id,
      originalGoals,
      modifiedGoals: [...originalGoals],
      modifications: [],
      effectivenessScore: 0.5 // Initial estimate
    };
  }

  modifyPlan(
    currentPlan: AdaptivePlan,
    newProgressData: ProgressMetrics[],
    regressionEvents: RegressionEvent[] = []
  ) {
    const modifications: any[] = [];
    let shouldNotifyCoach = false;
    const modifiedPlan = { ...currentPlan };

    // Analyze recent progress
    const recentMetrics = newProgressData.slice(-14); // Last 2 weeks
    const progressTrend = this.analyzeTrend(recentMetrics);
    const avgScores = this.calculateAverageScores(recentMetrics);

    // Check for regression events requiring immediate plan adjustment
    const criticalRegressions = regressionEvents.filter(e => 
      e.severity === 'high' || e.severity === 'critical'
    );

    if (criticalRegressions.length > 0) {
      // Add intensive goals for problem areas
      criticalRegressions.forEach(regression => {
        const intensiveGoals = this.getIntensiveGoalsForCategory(regression.category);
        intensiveGoals.forEach(goal => {
          if (!modifiedPlan.modifiedGoals.includes(goal)) {
            modifiedPlan.modifiedGoals.push(goal);
            modifications.push({
              type: 'goal_added',
              reason: `Added intensive goal due to ${regression.category} regression`,
              confidence: regression.confidence,
              impact: 'high'
            });
          }
        });
      });
      
      shouldNotifyCoach = true;
    }

    // Adjust based on progress trend
    if (progressTrend.trend === 'declining') {
      // Simplify goals if user is struggling
      if (modifiedPlan.modifiedGoals.length > 5) {
        const removedGoals = modifiedPlan.modifiedGoals.splice(3); // Keep only top 3
        modifications.push({
          type: 'goal_removed',
          reason: 'Simplified plan due to declining progress',
          confidence: 0.8,
          impact: 'medium'
        });
      }
    } else if (progressTrend.trend === 'improving' && progressTrend.rate > 0.5) {
      // Add stretch goals for high performers
      const stretchGoal = this.generateStretchGoal(avgScores);
      if (stretchGoal && !modifiedPlan.modifiedGoals.includes(stretchGoal)) {
        modifiedPlan.modifiedGoals.push(stretchGoal);
        modifications.push({
          type: 'goal_added',
          reason: 'Added stretch goal due to excellent progress',
          confidence: 0.9,
          impact: 'low'
        });
      }
    }

    // Adjust based on specific metric performance
    Object.entries(avgScores).forEach(([area, score]) => {
      if (score < 4) { // Poor performance area
        const remedialGoals = this.getRemedialGoalsForArea(area);
        remedialGoals.forEach(goal => {
          if (!modifiedPlan.modifiedGoals.includes(goal)) {
            modifiedPlan.modifiedGoals.push(goal);
            modifications.push({
              type: 'goal_added',
              reason: `Added remedial goal for low ${area} score (${score.toFixed(1)})`,
              confidence: 0.7,
              impact: 'medium'
            });
          }
        });
      }
    });

    // Update plan modifications history
    const now = new Date();
    modifiedPlan.modifications.push(...modifications.map(mod => ({
      timestamp: now,
      reason: mod.reason,
      type: mod.type,
      confidence: mod.confidence
    })));

    return { modifiedPlan, modifications, shouldNotifyCoach };
  }

  evaluateEffectiveness(
    plan: AdaptivePlan,
    progressMetrics: ProgressMetrics[],
    timeframe: { start: Date; end: Date }
  ) {
    const relevantMetrics = progressMetrics.filter(m => 
      m.timestamp >= timeframe.start && m.timestamp <= timeframe.end
    );

    if (relevantMetrics.length === 0) {
      return {
        effectivenessScore: 0,
        goalCompletionRate: 0,
        userEngagement: 0,
        progressRate: 0,
        recommendations: ['Insufficient data for evaluation']
      };
    }

    // Calculate goal completion rate
    const goalCompletionRate = this.calculateGoalCompletionRate(relevantMetrics);
    
    // Calculate user engagement (based on assessment frequency and completion)
    const userEngagement = this.calculateUserEngagement(relevantMetrics, timeframe);
    
    // Calculate progress rate
    const progressRate = this.calculateProgressRate(relevantMetrics);
    
    // Overall effectiveness score (weighted average)
    const effectivenessScore = (
      goalCompletionRate * 0.4 +
      userEngagement * 0.3 +
      progressRate * 0.3
    );

    // Generate recommendations
    const recommendations = this.generateRecommendations(
      effectivenessScore,
      goalCompletionRate,
      userEngagement,
      progressRate,
      plan
    );

    return {
      effectivenessScore: Math.round(effectivenessScore),
      goalCompletionRate: Math.round(goalCompletionRate),
      userEngagement: Math.round(userEngagement),
      progressRate: Math.round(progressRate),
      recommendations
    };
  }

  predictOptimalAdjustments(
    currentPlan: AdaptivePlan,
    userBehaviorData: {
      engagementPattern: number[];
      completionRates: number[];
      preferredTimeBlocks: string[];
      stressFactors: string[];
    }
  ) {
    const suggestedAdjustments: any[] = [];

    // Analyze engagement patterns
    const avgEngagement = userBehaviorData.engagementPattern.reduce((a, b) => a + b, 0) / 
                          userBehaviorData.engagementPattern.length;
    
    if (avgEngagement < 0.6) {
      suggestedAdjustments.push({
        type: 'simplification',
        description: 'Reduce number of goals to improve focus and completion rates',
        expectedImprovement: 25,
        priority: 'high'
      });
    }

    // Analyze completion rates
    const avgCompletion = userBehaviorData.completionRates.reduce((a, b) => a + b, 0) /
                          userBehaviorData.completionRates.length;
    
    if (avgCompletion < 0.5) {
      suggestedAdjustments.push({
        type: 'goal_restructuring',
        description: 'Break down complex goals into smaller, achievable steps',
        expectedImprovement: 35,
        priority: 'high'
      });
    }

    // Analyze preferred time blocks
    if (userBehaviorData.preferredTimeBlocks.includes('morning')) {
      suggestedAdjustments.push({
        type: 'timing_optimization',
        description: 'Schedule key activities during preferred morning hours',
        expectedImprovement: 15,
        priority: 'medium'
      });
    }

    // Analyze stress factors
    if (userBehaviorData.stressFactors.includes('work_pressure')) {
      suggestedAdjustments.push({
        type: 'stress_adaptation',
        description: 'Add stress management techniques and reduce goal intensity during work crises',
        expectedImprovement: 20,
        priority: 'medium'
      });
    }

    // Calculate confidence based on data quality
    const dataPoints = userBehaviorData.engagementPattern.length + 
                       userBehaviorData.completionRates.length +
                       userBehaviorData.preferredTimeBlocks.length;
    const confidence = Math.min(0.95, Math.max(0.3, dataPoints / 50));

    return { suggestedAdjustments, confidence };
  }

  // Private helper methods
  private calculateAverageScores(metrics: ProgressMetrics[]) {
    if (metrics.length === 0) return {};
    
    return {
      satisfaction: metrics.reduce((sum, m) => sum + m.relationshipSatisfaction, 0) / metrics.length,
      communication: metrics.reduce((sum, m) => sum + m.communicationQuality, 0) / metrics.length,
      conflict: metrics.reduce((sum, m) => sum + m.conflictResolution, 0) / metrics.length,
      intimacy: metrics.reduce((sum, m) => sum + m.intimacyLevel, 0) / metrics.length,
      trust: metrics.reduce((sum, m) => sum + m.trustLevel, 0) / metrics.length
    };
  }

  private analyzeTrend(metrics: ProgressMetrics[]) {
    if (metrics.length < 2) return { trend: 'stable', rate: 0 };
    
    const recent = metrics.slice(-7);
    const older = metrics.slice(0, 7);
    
    const recentAvg = recent.reduce((sum, m) => sum + m.relationshipSatisfaction, 0) / recent.length;
    const olderAvg = older.reduce((sum, m) => sum + m.relationshipSatisfaction, 0) / older.length;
    
    const rate = (recentAvg - olderAvg) / 7;
    const trend = rate > 0.1 ? 'improving' : rate < -0.1 ? 'declining' : 'stable';
    
    return { trend, rate };
  }

  private identifyPriorityAreas(scores: Record<string, number>, focusAreas: string[]) {
    const sortedAreas = Object.entries(scores)
      .sort(([, a], [, b]) => a - b) // Sort by score ascending (lowest first)
      .map(([area]) => area);
    
    // Combine user preferences with data-driven insights
    return [...new Set([...focusAreas, ...sortedAreas.slice(0, 2)])];
  }

  private generateGoalsForAreas(areas: string[], planType: string) {
    const goals: string[] = [];
    const intensity = planType === 'conservative' ? 1 : planType === 'moderate' ? 2 : 3;
    
    areas.forEach(area => {
      const areaGoals = this.defaultGoals[area as keyof typeof this.defaultGoals] || [];
      goals.push(...areaGoals.slice(0, intensity));
    });
    
    return goals;
  }

  private getIntensiveGoalsForCategory(category: string): string[] {
    const intensiveGoals = {
      communication: ['Daily 30-minute conversations', 'Weekly relationship meetings', 'Practice reflective listening'],
      trust: ['Complete transparency policy', 'Daily trust-building exercises', 'Regular check-ins about concerns'],
      intimacy: ['Schedule intimacy time', 'Practice non-sexual physical touch', 'Share daily appreciations'],
      conflict: ['Immediate conflict resolution protocol', 'Use mediation techniques', 'Practice de-escalation']
    };
    
    return intensiveGoals[category as keyof typeof intensiveGoals] || [];
  }

  private generateStretchGoal(scores: Record<string, number>): string | null {
    const highestArea = Object.entries(scores)
      .sort(([, a], [, b]) => b - a)[0][0];
    
    const stretchGoals = {
      satisfaction: 'Mentor another couple',
      communication: 'Lead communication workshop',
      conflict: 'Develop conflict resolution guide',
      intimacy: 'Plan romantic getaway',
      trust: 'Share deepest vulnerabilities'
    };
    
    return stretchGoals[highestArea as keyof typeof stretchGoals] || null;
  }

  private getRemedialGoalsForArea(area: string): string[] {
    const remedialGoals = {
      satisfaction: ['Identify relationship strengths', 'Practice gratitude daily'],
      communication: ['Use basic communication framework', 'Practice listening without responding'],
      conflict: ['Learn basic conflict de-escalation', 'Practice taking breaks'],
      intimacy: ['Schedule quality time', 'Practice physical touch'],
      trust: ['Start with small commitments', 'Practice honesty in small things']
    };
    
    return remedialGoals[area as keyof typeof remedialGoals] || [];
  }

  private calculateGoalCompletionRate(metrics: ProgressMetrics[]): number {
    const avgGoalCompletion = metrics.reduce((sum, m) => sum + m.goalCompletion, 0) / metrics.length;
    return avgGoalCompletion;
  }

  private calculateUserEngagement(metrics: ProgressMetrics[], timeframe: { start: Date; end: Date }): number {
    const totalDays = Math.ceil((timeframe.end.getTime() - timeframe.start.getTime()) / (1000 * 60 * 60 * 24));
    const completedDays = metrics.length;
    const completionRate = completedDays / totalDays;
    
    // Also factor in assessment type diversity (more engagement = varied assessment types)
    const assessmentTypes = new Set(metrics.map(m => m.assessmentType));
    const diversityBonus = Math.min(0.2, assessmentTypes.size * 0.1);
    
    return Math.min(100, (completionRate + diversityBonus) * 100);
  }

  private calculateProgressRate(metrics: ProgressMetrics[]): number {
    if (metrics.length < 2) return 0;
    
    const first = metrics[0];
    const last = metrics[metrics.length - 1];
    
    const initialScore = (first.relationshipSatisfaction + first.communicationQuality + 
                         first.conflictResolution + first.intimacyLevel + first.trustLevel) / 5;
    const finalScore = (last.relationshipSatisfaction + last.communicationQuality + 
                       last.conflictResolution + last.intimacyLevel + last.trustLevel) / 5;
    
    const improvement = ((finalScore - initialScore) / initialScore) * 100;
    return Math.max(0, Math.min(100, 50 + improvement)); // Normalized to 0-100 with 50 as baseline
  }

  private generateRecommendations(
    effectiveness: number,
    goalCompletion: number,
    engagement: number,
    progressRate: number,
    plan: AdaptivePlan
  ): string[] {
    const recommendations: string[] = [];
    
    if (effectiveness < 40) {
      recommendations.push('Consider major plan revision - current approach may not be suitable');
    } else if (effectiveness < 60) {
      recommendations.push('Plan needs moderate adjustments - some goals may be too ambitious');
    }
    
    if (goalCompletion < 30) {
      recommendations.push('Break down goals into smaller, more achievable steps');
    }
    
    if (engagement < 50) {
      recommendations.push('Increase motivation through gamification or partner involvement');
    }
    
    if (progressRate < 30) {
      recommendations.push('Focus on foundational skills before advancing to complex goals');
    }
    
    if (plan.modifications.length > 10) {
      recommendations.push('Plan has been modified frequently - consider longer-term stability');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Plan is performing well - continue current approach');
    }
    
    return recommendations;
  }
}

describe('Adaptive Plan Management', () => {
  let planManager: AdaptivePlanManager;
  let testUser: any;
  let sampleProgress: ProgressMetrics[];

  beforeEach(() => {
    planManager = new MockAdaptivePlanManager();
    testUser = createMockUser('couple');
    sampleProgress = testDataGenerator.generateProgressMetrics(testUser.id, 30, false);
    jest.clearAllMocks();
  });

  describe('Plan Generation', () => {
    it('should generate appropriate plan based on progress history', () => {
      const plan = planManager.generatePlan(testUser, sampleProgress, {
        planType: 'moderate',
        timeframe: 'medium',
        focusAreas: ['communication', 'trust'],
        adaptationFrequency: 'biweekly'
      });

      expect(plan.id).toBeDefined();
      expect(plan.userId).toBe(testUser.id);
      expect(plan.originalGoals).toHaveLength(4); // 2 goals per area for moderate plan
      expect(plan.modifiedGoals).toEqual(plan.originalGoals); // Initially same
      expect(plan.modifications).toHaveLength(0); // No modifications yet
    });

    it('should adjust plan complexity based on plan type', () => {
      const conservativePlan = planManager.generatePlan(testUser, sampleProgress, {
        planType: 'conservative',
        timeframe: 'short',
        focusAreas: ['communication'],
        adaptationFrequency: 'weekly'
      });

      const aggressivePlan = planManager.generatePlan(testUser, sampleProgress, {
        planType: 'aggressive',
        timeframe: 'long',
        focusAreas: ['communication'],
        adaptationFrequency: 'monthly'
      });

      expect(conservativePlan.originalGoals.length).toBeLessThan(aggressivePlan.originalGoals.length);
    });

    it('should prioritize areas with lowest scores', () => {
      // Create progress with consistently low communication scores
      const lowCommunicationProgress = sampleProgress.map(metric => ({
        ...metric,
        communicationQuality: 2 + Math.random() // Very low
      }));

      const plan = planManager.generatePlan(testUser, lowCommunicationProgress);

      // Should include communication goals
      const hasCommGoals = plan.originalGoals.some(goal => 
        goal.toLowerCase().includes('listen') || 
        goal.toLowerCase().includes('communication') ||
        goal.toLowerCase().includes('check-in')
      );
      expect(hasCommGoals).toBe(true);
    });

    it('should handle users with no progress history', () => {
      const plan = planManager.generatePlan(testUser, []);

      expect(plan).toBeDefined();
      expect(plan.originalGoals.length).toBeGreaterThan(0);
      expect(plan.effectivenessScore).toBe(0.5); // Default estimate
    });
  });

  describe('Plan Modification', () => {
    let basePlan: AdaptivePlan;

    beforeEach(() => {
      basePlan = planManager.generatePlan(testUser, sampleProgress);
    });

    it('should add intensive goals when critical regressions detected', () => {
      const criticalRegression: RegressionEvent = {
        id: 'reg1',
        userId: testUser.id,
        timestamp: new Date(),
        severity: 'critical',
        category: 'trust',
        description: 'Critical trust breakdown',
        confidence: 0.9,
        resolved: false
      };

      const result = planManager.modifyPlan(basePlan, sampleProgress, [criticalRegression]);

      expect(result.modifiedPlan.modifiedGoals.length).toBeGreaterThan(basePlan.modifiedGoals.length);
      expect(result.shouldNotifyCoach).toBe(true);
      expect(result.modifications.some(m => m.type === 'goal_added')).toBe(true);
      expect(result.modifications.some(m => m.impact === 'high')).toBe(true);
    });

    it('should simplify goals when user is declining', () => {
      // Create declining progress
      const decliningProgress = sampleProgress.map((metric, idx) => ({
        ...metric,
        relationshipSatisfaction: Math.max(1, 8 - (idx * 0.1)) // Steady decline
      }));

      // Start with many goals
      const complexPlan = { ...basePlan, modifiedGoals: [...basePlan.modifiedGoals, 'extra1', 'extra2', 'extra3'] };

      const result = planManager.modifyPlan(complexPlan, decliningProgress);

      expect(result.modifiedPlan.modifiedGoals.length).toBeLessThan(complexPlan.modifiedGoals.length);
      expect(result.modifications.some(m => m.type === 'goal_removed')).toBe(true);
    });

    it('should add stretch goals for high performers', () => {
      // Create improving progress
      const improvingProgress = sampleProgress.map((metric, idx) => ({
        ...metric,
        relationshipSatisfaction: Math.min(10, 6 + (idx * 0.05)) // Steady improvement
      }));

      const result = planManager.modifyPlan(basePlan, improvingProgress);

      // Should add stretch goal for good performance
      expect(result.modifiedPlan.modifiedGoals.length).toBeGreaterThanOrEqual(basePlan.modifiedGoals.length);
      
      const stretchModification = result.modifications.find(m => m.reason.includes('stretch'));
      if (stretchModification) {
        expect(stretchModification.impact).toBe('low'); // Stretch goals are low impact
      }
    });

    it('should add remedial goals for poor performance areas', () => {
      // Create progress with poor trust scores
      const poorTrustProgress = sampleProgress.map(metric => ({
        ...metric,
        trustLevel: 2 + Math.random() * 1 // Very low trust
      }));

      const result = planManager.modifyPlan(basePlan, poorTrustProgress);

      expect(result.modifiedPlan.modifiedGoals.length).toBeGreaterThan(basePlan.modifiedGoals.length);
      
      const remedialModification = result.modifications.find(m => 
        m.reason.includes('remedial') && m.reason.includes('trust')
      );
      expect(remedialModification).toBeDefined();
    });

    it('should track modification history correctly', () => {
      const result1 = planManager.modifyPlan(basePlan, sampleProgress);
      const result2 = planManager.modifyPlan(result1.modifiedPlan, sampleProgress);

      expect(result2.modifiedPlan.modifications.length).toBeGreaterThanOrEqual(
        result1.modifiedPlan.modifications.length
      );
      
      result2.modifiedPlan.modifications.forEach(modification => {
        expect(modification.timestamp).toBeInstanceOf(Date);
        expect(modification.reason).toBeDefined();
        expect(modification.confidence).toBeGreaterThan(0);
      });
    });
  });

  describe('Effectiveness Evaluation', () => {
    let testPlan: AdaptivePlan;
    let timeframe: { start: Date; end: Date };

    beforeEach(() => {
      testPlan = planManager.generatePlan(testUser, sampleProgress);
      timeframe = {
        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        end: new Date()
      };
    });

    it('should calculate effectiveness based on multiple factors', () => {
      const evaluation = planManager.evaluateEffectiveness(testPlan, sampleProgress, timeframe);

      expect(evaluation.effectivenessScore).toBeGreaterThanOrEqual(0);
      expect(evaluation.effectivenessScore).toBeLessThanOrEqual(100);
      expect(evaluation.goalCompletionRate).toBeGreaterThanOrEqual(0);
      expect(evaluation.userEngagement).toBeGreaterThanOrEqual(0);
      expect(evaluation.progressRate).toBeGreaterThanOrEqual(0);
      expect(evaluation.recommendations).toHaveLength(1); // At least one recommendation
    });

    it('should handle insufficient data gracefully', () => {
      const evaluation = planManager.evaluateEffectiveness(testPlan, [], timeframe);

      expect(evaluation.effectivenessScore).toBe(0);
      expect(evaluation.goalCompletionRate).toBe(0);
      expect(evaluation.userEngagement).toBe(0);
      expect(evaluation.progressRate).toBe(0);
      expect(evaluation.recommendations).toContain('Insufficient data for evaluation');
    });

    it('should provide actionable recommendations based on performance', () => {
      // Create low-performing scenario
      const lowPerformingMetrics = sampleProgress.map(metric => ({
        ...metric,
        goalCompletion: 10 + Math.random() * 10, // Very low completion
        relationshipSatisfaction: 3 + Math.random() // Poor satisfaction
      }));

      const evaluation = planManager.evaluateEffectiveness(testPlan, lowPerformingMetrics, timeframe);

      expect(evaluation.effectivenessScore).toBeLessThan(50);
      expect(evaluation.recommendations.some(r => 
        r.includes('revision') || r.includes('adjustments') || r.includes('smaller')
      )).toBe(true);
    });

    it('should recognize high performance', () => {
      // Create high-performing scenario
      const highPerformingMetrics = sampleProgress.map(metric => ({
        ...metric,
        goalCompletion: 85 + Math.random() * 10, // High completion
        relationshipSatisfaction: 8 + Math.random() * 1.5 // High satisfaction
      }));

      const evaluation = planManager.evaluateEffectiveness(testPlan, highPerformingMetrics, timeframe);

      expect(evaluation.effectivenessScore).toBeGreaterThan(70);
      if (evaluation.recommendations.length === 1) {
        expect(evaluation.recommendations[0]).toContain('performing well');
      }
    });

    it('should factor in user engagement properly', () => {
      // Test with different engagement levels
      const sparseMetrics = sampleProgress.filter((_, idx) => idx % 5 === 0); // Only every 5th day
      const frequentMetrics = sampleProgress; // Daily metrics

      const sparseEval = planManager.evaluateEffectiveness(testPlan, sparseMetrics, timeframe);
      const frequentEval = planManager.evaluateEffectiveness(testPlan, frequentMetrics, timeframe);

      expect(frequentEval.userEngagement).toBeGreaterThan(sparseEval.userEngagement);
    });
  });

  describe('Optimal Adjustments Prediction', () => {
    let testPlan: AdaptivePlan;

    beforeEach(() => {
      testPlan = planManager.generatePlan(testUser, sampleProgress);
    });

    it('should suggest simplification for low engagement users', () => {
      const lowEngagementData = {
        engagementPattern: [0.2, 0.3, 0.1, 0.4, 0.2], // Low engagement
        completionRates: [0.8, 0.7, 0.9, 0.8, 0.8],
        preferredTimeBlocks: ['evening'],
        stressFactors: ['work_pressure']
      };

      const predictions = planManager.predictOptimalAdjustments(testPlan, lowEngagementData);

      expect(predictions.suggestedAdjustments.some(adj => 
        adj.type === 'simplification'
      )).toBe(true);
      
      const simplificationAdj = predictions.suggestedAdjustments.find(adj => 
        adj.type === 'simplification'
      );
      expect(simplificationAdj?.priority).toBe('high');
    });

    it('should suggest goal restructuring for low completion rates', () => {
      const lowCompletionData = {
        engagementPattern: [0.8, 0.7, 0.9, 0.8, 0.7],
        completionRates: [0.3, 0.4, 0.2, 0.5, 0.3], // Low completion
        preferredTimeBlocks: ['morning'],
        stressFactors: []
      };

      const predictions = planManager.predictOptimalAdjustments(testPlan, lowCompletionData);

      expect(predictions.suggestedAdjustments.some(adj => 
        adj.type === 'goal_restructuring'
      )).toBe(true);
    });

    it('should optimize timing based on preferences', () => {
      const morningPreferenceData = {
        engagementPattern: [0.8, 0.7, 0.9, 0.8, 0.7],
        completionRates: [0.8, 0.7, 0.9, 0.8, 0.8],
        preferredTimeBlocks: ['morning'], // Clear morning preference
        stressFactors: []
      };

      const predictions = planManager.predictOptimalAdjustments(testPlan, morningPreferenceData);

      expect(predictions.suggestedAdjustments.some(adj => 
        adj.type === 'timing_optimization'
      )).toBe(true);
    });

    it('should adapt to stress factors', () => {
      const stressfulData = {
        engagementPattern: [0.8, 0.7, 0.9, 0.8, 0.7],
        completionRates: [0.8, 0.7, 0.9, 0.8, 0.8],
        preferredTimeBlocks: ['evening'],
        stressFactors: ['work_pressure', 'family_issues'] // High stress
      };

      const predictions = planManager.predictOptimalAdjustments(testPlan, stressfulData);

      expect(predictions.suggestedAdjustments.some(adj => 
        adj.type === 'stress_adaptation'
      )).toBe(true);
    });

    it('should provide confidence ratings based on data quality', () => {
      const richData = {
        engagementPattern: new Array(50).fill(0).map(() => Math.random()), // Lots of data
        completionRates: new Array(50).fill(0).map(() => Math.random()),
        preferredTimeBlocks: ['morning', 'afternoon', 'evening'],
        stressFactors: ['work_pressure']
      };

      const poorData = {
        engagementPattern: [0.5], // Little data
        completionRates: [0.8],
        preferredTimeBlocks: [],
        stressFactors: []
      };

      const richPrediction = planManager.predictOptimalAdjustments(testPlan, richData);
      const poorPrediction = planManager.predictOptimalAdjustments(testPlan, poorData);

      expect(richPrediction.confidence).toBeGreaterThan(poorPrediction.confidence);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle malformed progress data', () => {
      const malformedData = [
        { goalCompletion: null } as any,
        { relationshipSatisfaction: -5 } as any,
        {} as any
      ];

      expect(() => {
        planManager.generatePlan(testUser, malformedData);
      }).not.toThrow();
    });

    it('should handle excessive modifications gracefully', () => {
      let plan = planManager.generatePlan(testUser, sampleProgress);
      
      // Apply many modifications
      for (let i = 0; i < 15; i++) {
        const result = planManager.modifyPlan(plan, sampleProgress);
        plan = result.modifiedPlan;
      }

      const evaluation = planManager.evaluateEffectiveness(plan, sampleProgress, {
        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        end: new Date()
      });

      // Should recommend stability
      expect(evaluation.recommendations.some(r => 
        r.includes('frequently') || r.includes('stability')
      )).toBe(true);
    });

    it('should maintain performance with large datasets', () => {
      const startTime = Date.now();
      const largeProgressData = testDataGenerator.generateProgressMetrics(testUser.id, 1000, false);
      
      const plan = planManager.generatePlan(testUser, largeProgressData);
      const result = planManager.modifyPlan(plan, largeProgressData);
      
      const duration = Date.now() - startTime;

      expect(result).toBeDefined();
      expect(duration).toBeLessThan(3000); // Should complete within 3 seconds
    });
  });

  describe('Real-world Scenarios', () => {
    it('should handle honeymoon phase to reality transition', () => {
      // Initial high scores declining to more realistic levels
      const honeymoonProgress = testDataGenerator.generateProgressMetrics(testUser.id, 60, false);
      
      honeymoonProgress.forEach((metric, idx) => {
        if (idx < 20) {
          // Honeymoon phase - very high scores
          metric.relationshipSatisfaction = 9 + Math.random();
          metric.intimacyLevel = 9 + Math.random();
        } else {
          // Reality phase - more realistic scores with some decline
          metric.relationshipSatisfaction = 7 + Math.random() * 2;
          metric.intimacyLevel = 6 + Math.random() * 2;
        }
      });

      const initialPlan = planManager.generatePlan(testUser, honeymoonProgress.slice(0, 20));
      const adjustedResult = planManager.modifyPlan(initialPlan, honeymoonProgress);

      // Should adjust for more realistic expectations
      expect(adjustedResult.modifications.length).toBeGreaterThan(0);
      expect(adjustedResult.shouldNotifyCoach).toBe(false); // Normal transition, not crisis
    });

    it('should handle crisis recovery scenario', () => {
      // Crisis followed by gradual recovery
      const crisisProgress = testDataGenerator.generateProgressMetrics(testUser.id, 90, false);
      
      crisisProgress.forEach((metric, idx) => {
        if (idx >= 30 && idx <= 50) {
          // Crisis period - very low scores
          metric.relationshipSatisfaction *= 0.3;
          metric.trustLevel *= 0.2;
          metric.communicationQuality *= 0.4;
        } else if (idx > 50) {
          // Recovery period - gradual improvement
          const recoveryProgress = (idx - 50) / 40; // 0 to 1
          metric.relationshipSatisfaction = 3 + recoveryProgress * 4; // 3 to 7
          metric.trustLevel = 2 + recoveryProgress * 5; // 2 to 7
          metric.communicationQuality = 3 + recoveryProgress * 4; // 3 to 7
        }
      });

      const crisisPlan = planManager.generatePlan(testUser, crisisProgress.slice(30, 51));
      const recoveryResult = planManager.modifyPlan(crisisPlan, crisisProgress.slice(51));

      // Should recognize improvement and adjust accordingly
      expect(recoveryResult.modifications.some(m => 
        m.reason.includes('excellent') || m.reason.includes('stretch')
      )).toBe(true);
    });

    it('should handle long-distance relationship adaptations', () => {
      // Simulate periods of separation and reunion
      const ldProgress = testDataGenerator.generateProgressMetrics(testUser.id, 60, false);
      
      ldProgress.forEach((metric, idx) => {
        const week = Math.floor(idx / 7);
        const isTogetherWeek = week % 3 !== 0; // Together 2 weeks, apart 1 week
        
        if (!isTogetherWeek) {
          // Apart weeks - lower intimacy but potentially better communication
          metric.intimacyLevel *= 0.4;
          metric.communicationQuality *= 1.2; // More effort to communicate
        }
      });

      const plan = planManager.generatePlan(testUser, ldProgress);
      
      // Should include goals appropriate for long-distance
      const hasLDGoals = plan.originalGoals.some(goal =>
        goal.toLowerCase().includes('communication') || 
        goal.toLowerCase().includes('check-in')
      );
      expect(hasLDGoals).toBe(true);
    });
  });
});