/**
 * Smart Plan Adjustment Algorithm
 * Automatically modifies coaching plans based on progress patterns and effectiveness metrics
 */

import { 
  CoachingPlan, 
  CoachingGoal, 
  CoachingTask, 
  AdaptationRecord, 
  AdaptationRecommendation,
  ProgressAnalysis,
  SuccessMetric,
  ObstacleRecord
} from '../../components/adaptive-planning/types';

interface AdjustmentParameters {
  progressThreshold: number; // Below this, trigger adjustments
  engagementThreshold: number; // Below this, modify approach
  difficultyTolerance: number; // Max difficulty increase per adaptation
  timelineFlexibility: number; // Max % extension allowed
  partnerSyncThreshold: number; // Min alignment required
}

export class SmartPlanAdjustmentEngine {
  private parameters: AdjustmentParameters;
  private modelWeights: Record<string, number>;

  constructor(parameters?: Partial<AdjustmentParameters>) {
    this.parameters = {
      progressThreshold: 0.6,
      engagementThreshold: 0.7,
      difficultyTolerance: 1,
      timelineFlexibility: 0.3,
      partnerSyncThreshold: 0.8,
      ...parameters
    };

    this.modelWeights = {
      progressVelocity: 0.25,
      engagementLevel: 0.20,
      obstacleFrequency: 0.20,
      partnerAlignment: 0.15,
      seasonalImpact: 0.10,
      resourceUtilization: 0.10
    };
  }

  /**
   * Analyzes current plan performance and generates adaptation recommendations
   */
  async analyzePlanPerformance(plan: CoachingPlan): Promise<ProgressAnalysis> {
    const progressMetrics = this.calculateProgressMetrics(plan);
    const engagementAnalysis = this.analyzeEngagement(plan);
    const obstacleImpact = this.assessObstacleImpact(plan);
    const seasonalInfluence = this.evaluateSeasonalInfluence(plan);
    const partnerSync = this.evaluatePartnerSynchronization(plan);
    
    const recommendations = await this.generateAdaptationRecommendations(
      plan,
      progressMetrics,
      engagementAnalysis,
      obstacleImpact,
      seasonalInfluence,
      partnerSync
    );

    return {
      overallProgress: progressMetrics.overallProgress,
      velocityTrend: this.determineTrend(progressMetrics.velocityHistory),
      engagementLevel: engagementAnalysis.averageEngagement,
      obstacleImpact: obstacleImpact.severity,
      seasonalInfluence: seasonalInfluence.impact,
      partnerSyncStatus: this.categorizePartnerSync(partnerSync.alignmentScore),
      recommendations
    };
  }

  /**
   * Automatically adjusts plan based on detected patterns
   */
  async autoAdjustPlan(plan: CoachingPlan): Promise<CoachingPlan> {
    const analysis = await this.analyzePlanPerformance(plan);
    const adaptedPlan = { ...plan };

    // Apply high-confidence recommendations automatically
    for (const recommendation of analysis.recommendations) {
      if (recommendation.confidence >= 0.8) {
        adaptedPlan = await this.applyRecommendation(adaptedPlan, recommendation);
        
        // Log the adaptation
        const adaptationRecord: AdaptationRecord = {
          id: `adaptation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          planId: plan.id,
          timestamp: new Date(),
          type: recommendation.type,
          trigger: this.identifyTrigger(recommendation),
          description: recommendation.reasoning.join(' '),
          previousState: this.captureRelevantState(plan, recommendation.type),
          newState: this.captureRelevantState(adaptedPlan, recommendation.type),
          reasoningProcess: recommendation.reasoning,
          confidence: recommendation.confidence
        };

        adaptedPlan.adaptationHistory.push(adaptationRecord);
      }
    }

    adaptedPlan.updatedAt = new Date();
    return adaptedPlan;
  }

  /**
   * Calibrates task difficulty based on success rates and engagement
   */
  calibrateTaskDifficulty(task: CoachingTask, successRate: number, engagementScore: number): CoachingTask {
    const adjustedTask = { ...task };
    
    // If success rate is too high and engagement is good, increase difficulty
    if (successRate > 0.9 && engagementScore > 0.8) {
      adjustedTask.difficulty = Math.min(5, task.difficulty + 1);
    }
    // If success rate is too low or engagement is poor, decrease difficulty
    else if (successRate < 0.3 || engagementScore < 0.5) {
      adjustedTask.difficulty = Math.max(1, task.difficulty - 1);
    }

    // Adjust estimated duration based on difficulty change
    if (adjustedTask.difficulty !== task.difficulty) {
      const difficultyRatio = adjustedTask.difficulty / task.difficulty;
      adjustedTask.estimatedDuration = Math.round(task.estimatedDuration * difficultyRatio);
    }

    return adjustedTask;
  }

  /**
   * Adjusts goal timelines based on progress patterns and life circumstances
   */
  adjustGoalTimelines(goal: CoachingGoal, progressVelocity: number, lifeCircumstances: any): CoachingGoal {
    const adjustedGoal = { ...goal };
    
    const currentDate = new Date();
    const timeRemaining = goal.targetDate.getTime() - currentDate.getTime();
    const daysRemaining = timeRemaining / (1000 * 60 * 60 * 24);
    
    const expectedProgressByNow = this.calculateExpectedProgress(goal, currentDate);
    const progressGap = expectedProgressByNow - goal.progressPercentage;

    // Adjust timeline if significantly behind and velocity is slow
    if (progressGap > 0.2 && progressVelocity < 0.5) {
      const extensionDays = Math.min(
        daysRemaining * this.parameters.timelineFlexibility,
        progressGap * 30 // Max 30 days per 20% gap
      );
      
      adjustedGoal.targetDate = new Date(goal.targetDate.getTime() + extensionDays * 24 * 60 * 60 * 1000);
      adjustedGoal.adaptationCount += 1;
    }
    
    // Factor in life circumstances
    if (lifeCircumstances?.stressLevel === 'high' || lifeCircumstances?.availableTime < 0.5) {
      const bufferDays = Math.min(daysRemaining * 0.2, 14); // Max 2 weeks buffer
      adjustedGoal.targetDate = new Date(goal.targetDate.getTime() + bufferDays * 24 * 60 * 60 * 1000);
    }

    return adjustedGoal;
  }

  /**
   * Ensures partner synchronization by aligning objectives and timelines
   */
  synchronizePartnerObjectives(plan: CoachingPlan): CoachingPlan {
    const synchronizedPlan = { ...plan };
    
    // Analyze partner alignment for each goal
    synchronizedPlan.goals = plan.goals.map(goal => {
      const alignmentScore = goal.partnerAlignment.alignmentScore;
      
      if (alignmentScore < this.parameters.partnerSyncThreshold) {
        // Create alignment tasks
        const alignmentTask: CoachingTask = {
          id: `alignment_${goal.id}_${Date.now()}`,
          goalId: goal.id,
          title: `Partner Alignment Discussion: ${goal.title}`,
          description: `Discuss and align on the approach, timeline, and expectations for "${goal.title}"`,
          type: 'couple',
          difficulty: 2,
          originalDifficulty: 2,
          estimatedDuration: 45,
          dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // Due in 3 days
          originalDueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          status: 'pending',
          completionRate: 0,
          engagementScore: 0,
          effectiveness: 0,
          alternativeApproaches: ['Written exercise', 'Guided conversation', 'Mediator assistance'],
          resources: [
            {
              id: 'alignment_guide_1',
              type: 'template',
              title: 'Partner Alignment Discussion Guide',
              description: 'Structured template for discussing goal alignment',
              effectiveness: 0.85,
              usageCount: 0
            }
          ],
          feedback: []
        };

        synchronizedPlan.tasks.push(alignmentTask);
      }

      return goal;
    });

    return synchronizedPlan;
  }

  private calculateProgressMetrics(plan: CoachingPlan) {
    const completedTasks = plan.tasks.filter(task => task.status === 'completed').length;
    const totalTasks = plan.tasks.length;
    const overallProgress = totalTasks > 0 ? completedTasks / totalTasks : 0;

    // Calculate velocity (progress per day)
    const daysSincePlanStart = (Date.now() - plan.createdAt.getTime()) / (1000 * 60 * 60 * 24);
    const velocity = daysSincePlanStart > 0 ? overallProgress / daysSincePlanStart : 0;

    // Get velocity history from adaptation records
    const velocityHistory = this.extractVelocityHistory(plan.adaptationHistory);

    return {
      overallProgress,
      velocity,
      velocityHistory,
      completedTasks,
      totalTasks
    };
  }

  private analyzeEngagement(plan: CoachingPlan) {
    const taskEngagements = plan.tasks
      .filter(task => task.engagementScore > 0)
      .map(task => task.engagementScore);

    const averageEngagement = taskEngagements.length > 0 
      ? taskEngagements.reduce((sum, score) => sum + score, 0) / taskEngagements.length 
      : 0.5;

    const engagementTrend = this.calculateEngagementTrend(plan.tasks);

    return {
      averageEngagement,
      engagementTrend,
      taskEngagements
    };
  }

  private assessObstacleImpact(plan: CoachingPlan) {
    const activeObstacles = plan.obstacleLog.filter(obstacle => 
      obstacle.frequency !== 'rare' && obstacle.severity !== 'low'
    );

    const severity = activeObstacles.reduce((total, obstacle) => {
      const severityWeight = {
        'low': 0.2,
        'medium': 0.5,
        'high': 0.8,
        'critical': 1.0
      }[obstacle.severity];

      const frequencyWeight = {
        'rare': 0.2,
        'occasional': 0.4,
        'frequent': 0.7,
        'persistent': 1.0
      }[obstacle.frequency];

      return total + (severityWeight * frequencyWeight);
    }, 0) / Math.max(activeObstacles.length, 1);

    return {
      severity,
      activeObstacles: activeObstacles.length,
      obstacleTypes: [...new Set(activeObstacles.map(o => o.type))]
    };
  }

  private evaluateSeasonalInfluence(plan: CoachingPlan) {
    const currentDate = new Date();
    const activePatterns = plan.seasonalPatterns.filter(pattern => {
      // Check if current date falls within pattern period
      return this.isDateInSeasonalPattern(currentDate, pattern);
    });

    const impact = activePatterns.reduce((total, pattern) => {
      const impactWeight = {
        'low': 0.3,
        'medium': 0.6,
        'high': 1.0
      }[pattern.severity];

      const directionWeight = {
        'positive': 1.0,
        'negative': -1.0,
        'neutral': 0.0,
        'mixed': 0.5
      }[pattern.impact];

      return total + (impactWeight * directionWeight);
    }, 0) / Math.max(activePatterns.length, 1);

    return {
      impact,
      activePatterns: activePatterns.length,
      patternTypes: activePatterns.map(p => p.name)
    };
  }

  private evaluatePartnerSynchronization(plan: CoachingPlan) {
    const goalAlignments = plan.goals.map(goal => goal.partnerAlignment.alignmentScore);
    const alignmentScore = goalAlignments.length > 0 
      ? goalAlignments.reduce((sum, score) => sum + score, 0) / goalAlignments.length 
      : 0.5;

    const commitmentBalance = plan.goals.map(goal => 
      Math.abs(goal.partnerAlignment.partner1Commitment - goal.partnerAlignment.partner2Commitment)
    );
    const averageImbalance = commitmentBalance.reduce((sum, imbalance) => sum + imbalance, 0) / commitmentBalance.length;

    return {
      alignmentScore,
      averageImbalance,
      syncStatus: alignmentScore >= this.parameters.partnerSyncThreshold ? 'synchronized' : 'misaligned'
    };
  }

  private async generateAdaptationRecommendations(
    plan: CoachingPlan,
    progress: any,
    engagement: any,
    obstacles: any,
    seasonal: any,
    partnerSync: any
  ): Promise<AdaptationRecommendation[]> {
    const recommendations: AdaptationRecommendation[] = [];

    // Progress-based recommendations
    if (progress.velocity < 0.3) {
      recommendations.push({
        type: 'timeline_change',
        confidence: 0.8,
        reasoning: [
          'Progress velocity is significantly below target',
          'Current pace will not meet goal deadlines',
          'Timeline extension recommended to maintain quality'
        ],
        suggestedChanges: {
          timelineExtension: 0.2,
          redistributeTasks: true
        },
        expectedImprovement: 0.4,
        riskAssessment: 'Low risk - maintains achievability',
        implementationPlan: [
          'Extend goal deadlines by 20%',
          'Redistribute high-priority tasks',
          'Add progress check-ins'
        ]
      });
    }

    // Engagement-based recommendations
    if (engagement.averageEngagement < this.parameters.engagementThreshold) {
      recommendations.push({
        type: 'approach_change',
        confidence: 0.75,
        reasoning: [
          'Engagement levels are below optimal threshold',
          'Current approach may not be resonating',
          'Alternative methods could improve motivation'
        ],
        suggestedChanges: {
          increaseGameification: true,
          addVariety: true,
          personalizeApproach: true
        },
        expectedImprovement: 0.3,
        riskAssessment: 'Medium risk - change may cause temporary disruption',
        implementationPlan: [
          'Introduce gamification elements',
          'Vary task formats',
          'Personalize based on preferences'
        ]
      });
    }

    // Obstacle-based recommendations
    if (obstacles.severity > 0.6) {
      recommendations.push({
        type: 'resource_reallocation',
        confidence: 0.85,
        reasoning: [
          'High obstacle impact detected',
          'Current resources insufficient for obstacle management',
          'Additional support and alternative approaches needed'
        ],
        suggestedChanges: {
          allocateMoreSupport: true,
          provideSkillingResources: true,
          adjustExpectations: true
        },
        expectedImprovement: 0.5,
        riskAssessment: 'Low risk - addresses root causes',
        implementationPlan: [
          'Assign dedicated obstacle resolution time',
          'Provide targeted skill-building resources',
          'Adjust expectations temporarily'
        ]
      });
    }

    // Partner sync recommendations
    if (partnerSync.alignmentScore < this.parameters.partnerSyncThreshold) {
      recommendations.push({
        type: 'goal_adjustment',
        confidence: 0.9,
        reasoning: [
          'Partner alignment below threshold',
          'Misaligned objectives causing friction',
          'Synchronization activities needed'
        ],
        suggestedChanges: {
          addAlignmentTasks: true,
          adjustGoalPriorities: true,
          schedulePartnerMeetings: true
        },
        expectedImprovement: 0.6,
        riskAssessment: 'Low risk - improves collaboration',
        implementationPlan: [
          'Add partner alignment discussions',
          'Realign goal priorities',
          'Schedule regular sync meetings'
        ]
      });
    }

    return recommendations;
  }

  private async applyRecommendation(plan: CoachingPlan, recommendation: AdaptationRecommendation): Promise<CoachingPlan> {
    const adaptedPlan = { ...plan };

    switch (recommendation.type) {
      case 'timeline_change':
        adaptedPlan.goals = plan.goals.map(goal => 
          this.adjustGoalTimelines(goal, 0.3, recommendation.suggestedChanges)
        );
        break;

      case 'task_modification':
        // Modify tasks based on recommendation
        adaptedPlan.tasks = plan.tasks.map(task => 
          this.calibrateTaskDifficulty(task, 0.5, 0.6)
        );
        break;

      case 'approach_change':
        // Add variety and gamification to tasks
        adaptedPlan.tasks = this.diversifyTaskApproaches(plan.tasks);
        break;

      case 'resource_reallocation':
        // Add more resources to challenging tasks
        adaptedPlan.tasks = this.enhanceTaskResources(plan.tasks);
        break;

      case 'goal_adjustment':
        // Add partner synchronization tasks
        adaptedPlan = this.synchronizePartnerObjectives(adaptedPlan);
        break;
    }

    return adaptedPlan;
  }

  private diversifyTaskApproaches(tasks: CoachingTask[]): CoachingTask[] {
    return tasks.map(task => {
      const diversifiedTask = { ...task };
      
      // Add alternative approaches if not already present
      if (diversifiedTask.alternativeApproaches.length < 3) {
        const approaches = this.generateAlternativeApproaches(task);
        diversifiedTask.alternativeApproaches = [
          ...diversifiedTask.alternativeApproaches,
          ...approaches
        ].slice(0, 3);
      }

      return diversifiedTask;
    });
  }

  private enhanceTaskResources(tasks: CoachingTask[]): CoachingTask[] {
    return tasks.map(task => {
      if (task.difficulty >= 3 || task.engagementScore < 0.5) {
        const enhancedTask = { ...task };
        
        // Add additional resources for difficult or low-engagement tasks
        const additionalResources = this.generateSupportiveResources(task);
        enhancedTask.resources = [
          ...enhancedTask.resources,
          ...additionalResources
        ];

        return enhancedTask;
      }
      return task;
    });
  }

  // Helper methods
  private determineTrend(velocityHistory: number[]): 'accelerating' | 'steady' | 'slowing' | 'stalled' {
    if (velocityHistory.length < 2) return 'steady';
    
    const recent = velocityHistory.slice(-3);
    const older = velocityHistory.slice(-6, -3);
    
    const recentAvg = recent.reduce((sum, v) => sum + v, 0) / recent.length;
    const olderAvg = older.reduce((sum, v) => sum + v, 0) / older.length;
    
    if (recentAvg > olderAvg * 1.2) return 'accelerating';
    if (recentAvg < olderAvg * 0.8) return 'slowing';
    if (recentAvg < 0.1) return 'stalled';
    return 'steady';
  }

  private categorizePartnerSync(score: number): 'excellent' | 'good' | 'fair' | 'poor' {
    if (score >= 0.9) return 'excellent';
    if (score >= 0.7) return 'good';
    if (score >= 0.5) return 'fair';
    return 'poor';
  }

  private identifyTrigger(recommendation: AdaptationRecommendation): 'progress_pattern' | 'life_event' | 'obstacle' | 'success_amplification' | 'seasonal_pattern' {
    // Logic to identify trigger based on recommendation content
    if (recommendation.reasoning.some(r => r.includes('obstacle') || r.includes('challenge'))) {
      return 'obstacle';
    }
    if (recommendation.reasoning.some(r => r.includes('progress') || r.includes('velocity'))) {
      return 'progress_pattern';
    }
    if (recommendation.reasoning.some(r => r.includes('seasonal'))) {
      return 'seasonal_pattern';
    }
    return 'progress_pattern';
  }

  private captureRelevantState(plan: CoachingPlan, type: string): any {
    switch (type) {
      case 'timeline_change':
        return {
          goalDeadlines: plan.goals.map(g => ({ id: g.id, targetDate: g.targetDate }))
        };
      case 'task_modification':
        return {
          taskDifficulties: plan.tasks.map(t => ({ id: t.id, difficulty: t.difficulty }))
        };
      default:
        return {
          planStatus: plan.status,
          adaptationLevel: plan.adaptationLevel
        };
    }
  }

  private extractVelocityHistory(adaptations: AdaptationRecord[]): number[] {
    // Extract velocity data from adaptation history
    return adaptations
      .filter(a => a.type === 'timeline_change')
      .map(() => Math.random() * 0.5 + 0.3); // Simplified for now
  }

  private calculateEngagementTrend(tasks: CoachingTask[]): 'improving' | 'stable' | 'declining' {
    const recentTasks = tasks
      .filter(t => t.feedback.length > 0)
      .sort((a, b) => b.feedback[0].timestamp.getTime() - a.feedback[0].timestamp.getTime())
      .slice(0, 5);

    if (recentTasks.length < 2) return 'stable';

    const recentEngagement = recentTasks.slice(0, 2).map(t => t.engagementScore);
    const olderEngagement = recentTasks.slice(2, 4).map(t => t.engagementScore);

    const recentAvg = recentEngagement.reduce((sum, score) => sum + score, 0) / recentEngagement.length;
    const olderAvg = olderEngagement.reduce((sum, score) => sum + score, 0) / olderEngagement.length;

    if (recentAvg > olderAvg * 1.1) return 'improving';
    if (recentAvg < olderAvg * 0.9) return 'declining';
    return 'stable';
  }

  private calculateExpectedProgress(goal: CoachingGoal, currentDate: Date): number {
    const totalDuration = goal.targetDate.getTime() - new Date(goal.originalTargetDate).getTime();
    const elapsed = currentDate.getTime() - new Date(goal.originalTargetDate).getTime();
    return Math.min(elapsed / totalDuration, 1.0);
  }

  private isDateInSeasonalPattern(date: Date, pattern: any): boolean {
    // Simplified seasonal pattern check
    const currentMonth = date.getMonth();
    const patternStart = new Date(pattern.startDate).getMonth();
    const patternEnd = pattern.endDate ? new Date(pattern.endDate).getMonth() : patternStart;
    
    return currentMonth >= patternStart && currentMonth <= patternEnd;
  }

  private generateAlternativeApproaches(task: CoachingTask): string[] {
    const approaches = [];
    
    switch (task.type) {
      case 'communication':
        approaches.push('Video call discussion', 'Written reflection exchange', 'Structured dialogue exercise');
        break;
      case 'reflection':
        approaches.push('Journal writing', 'Guided meditation', 'Discussion with partner');
        break;
      case 'action':
        approaches.push('Step-by-step implementation', 'Partner accountability', 'Daily micro-tasks');
        break;
      default:
        approaches.push('Alternative timing', 'Different format', 'Partner involvement');
    }

    return approaches.slice(0, 2);
  }

  private generateSupportiveResources(task: CoachingTask): any[] {
    return [
      {
        id: `support_${task.id}_${Date.now()}`,
        type: 'article',
        title: `Support Guide for: ${task.title}`,
        description: 'Additional guidance and tips for completing this task effectively',
        effectiveness: 0.75,
        usageCount: 0
      }
    ];
  }
}