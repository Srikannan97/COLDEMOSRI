/**
 * Adaptive Planning System - Main Export File
 * Centralized exports for the adaptive coaching plan system
 */

// Core Types
export * from './types';

// AI Engines
export { SmartPlanAdjustmentEngine } from '../lib/ai/adaptive-planning/SmartPlanAdjustment';
export { SuccessAmplificationEngine } from '../lib/ai/adaptive-planning/SuccessAmplificationEngine';
export { ObstacleRecognitionEngine } from '../lib/ai/adaptive-planning/ObstacleRecognition';
export { SeasonalPatternManager } from '../lib/ai/adaptive-planning/SeasonalPatternManager';

// ML Models
export { PatternRecognitionMLEngine } from './algorithms/PatternRecognitionML';

// UI Components
export { default as AdaptivePlanningDashboard } from './ui/AdaptivePlanningDashboard';

// Utility Functions
export const adaptivePlanningUtils = {
  /**
   * Create a new coaching plan with adaptive features enabled
   */
  createAdaptivePlan: (coupleId: string, title: string, description: string) => ({
    id: `plan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    coupleId,
    title,
    description,
    createdAt: new Date(),
    updatedAt: new Date(),
    status: 'active' as const,
    adaptationLevel: 'medium' as const,
    goals: [],
    tasks: [],
    milestones: [],
    adaptationHistory: [],
    seasonalPatterns: [],
    obstacleLog: [],
    successMetrics: []
  }),

  /**
   * Calculate plan health score based on current metrics
   */
  calculateHealthScore: (plan: any) => {
    const factors = {
      progressVelocity: calculateProgressVelocity(plan),
      goalAlignment: calculateGoalAlignment(plan),
      taskEngagement: calculateTaskEngagement(plan),
      obstacleManagement: calculateObstacleManagement(plan),
      seasonalAdaptation: calculateSeasonalAdaptation(plan),
      partnerSynchronization: calculatePartnerSynchronization(plan)
    };

    const score = Object.values(factors).reduce((sum, factor) => sum + factor, 0) / Object.keys(factors).length * 100;

    return {
      score: Math.round(score),
      factors,
      alerts: generateAlerts(plan, factors),
      strengths: identifyStrengths(factors),
      concerns: identifyConcerns(factors)
    };
  },

  /**
   * Generate adaptation recommendations based on current state
   */
  generateRecommendations: async (plan: any, engines: any) => {
    const recommendations = [];

    // Use Smart Plan Adjustment Engine
    const progressAnalysis = await engines.smartPlanAdjustment.analyzePlanPerformance(plan);
    recommendations.push(...progressAnalysis.recommendations);

    // Use Success Amplification Engine
    const successRecommendations = await engines.successAmplification.generateEnhancedApproaches(
      plan.tasks[0], // Example task
      [plan] // Historical data
    );
    
    // Use Obstacle Recognition Engine
    const obstacleRecommendations = await engines.obstacleRecognition.suggestAlternativeApproaches(
      plan.tasks[0], // Example task
      [], // Failed attempts
      {} // Context
    );

    return recommendations.slice(0, 5); // Return top 5 recommendations
  },

  /**
   * Apply seasonal adaptations to a plan
   */
  applySeasonalAdaptations: async (plan: any, seasonalManager: any) => {
    const adaptedPlan = await seasonalManager.adaptForLifeTransitions(plan, []);
    return await seasonalManager.integrateCulturalObservances(adaptedPlan, {});
  },

  /**
   * Validate plan configuration
   */
  validatePlan: (plan: any) => {
    const errors = [];
    
    if (!plan.id) errors.push('Plan ID is required');
    if (!plan.coupleId) errors.push('Couple ID is required');
    if (!plan.title) errors.push('Plan title is required');
    if (plan.goals.length === 0) errors.push('At least one goal is required');
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
};

// Helper functions
function calculateProgressVelocity(plan: any): number {
  const completedTasks = plan.tasks.filter((task: any) => task.status === 'completed').length;
  const totalTasks = plan.tasks.length;
  return totalTasks > 0 ? completedTasks / totalTasks : 0;
}

function calculateGoalAlignment(plan: any): number {
  const alignmentScores = plan.goals.map((goal: any) => goal.partnerAlignment?.alignmentScore || 0.5);
  return alignmentScores.length > 0 
    ? alignmentScores.reduce((sum: number, score: number) => sum + score, 0) / alignmentScores.length
    : 0.5;
}

function calculateTaskEngagement(plan: any): number {
  const engagementScores = plan.tasks
    .filter((task: any) => task.engagementScore > 0)
    .map((task: any) => task.engagementScore);
  return engagementScores.length > 0
    ? engagementScores.reduce((sum: number, score: number) => sum + score, 0) / engagementScores.length
    : 0.5;
}

function calculateObstacleManagement(plan: any): number {
  const activeObstacles = plan.obstacleLog.filter((obstacle: any) => 
    obstacle.frequency !== 'rare' && obstacle.severity !== 'low'
  ).length;
  
  const totalObstacles = plan.obstacleLog.length;
  return totalObstacles > 0 ? Math.max(0, 1 - (activeObstacles / totalObstacles)) : 1;
}

function calculateSeasonalAdaptation(plan: any): number {
  const currentDate = new Date();
  const relevantPatterns = plan.seasonalPatterns.filter((pattern: any) => 
    isDateInPattern(currentDate, pattern)
  );
  
  return relevantPatterns.length > 0 ? 0.8 : 1.0; // Higher score if no active seasonal challenges
}

function calculatePartnerSynchronization(plan: any): number {
  return calculateGoalAlignment(plan); // Same as goal alignment for now
}

function generateAlerts(plan: any, factors: any): any[] {
  const alerts = [];
  
  if (factors.progressVelocity < 0.3) {
    alerts.push({
      id: 'low_progress_velocity',
      type: 'warning' as const,
      title: 'Low Progress Velocity',
      description: 'Progress is slower than expected',
      suggestedAction: 'Consider adjusting goal timelines or task difficulty',
      priority: 'high' as const,
      timestamp: new Date(),
      dismissed: false
    });
  }
  
  if (factors.taskEngagement < 0.5) {
    alerts.push({
      id: 'low_engagement',
      type: 'warning' as const,
      title: 'Low Task Engagement',
      description: 'Task engagement levels are below optimal',
      suggestedAction: 'Review task formats and consider alternatives',
      priority: 'medium' as const,
      timestamp: new Date(),
      dismissed: false
    });
  }
  
  return alerts;
}

function identifyStrengths(factors: any): string[] {
  const strengths = [];
  
  if (factors.partnerSynchronization > 0.8) {
    strengths.push('Excellent partner synchronization');
  }
  
  if (factors.goalAlignment > 0.7) {
    strengths.push('Strong goal alignment');
  }
  
  if (factors.taskEngagement > 0.7) {
    strengths.push('High task engagement');
  }
  
  return strengths;
}

function identifyConcerns(factors: any): string[] {
  const concerns = [];
  
  if (factors.progressVelocity < 0.4) {
    concerns.push('Slow progress velocity');
  }
  
  if (factors.obstacleManagement < 0.6) {
    concerns.push('Obstacle management challenges');
  }
  
  if (factors.partnerSynchronization < 0.6) {
    concerns.push('Partner synchronization issues');
  }
  
  return concerns;
}

function isDateInPattern(date: Date, pattern: any): boolean {
  const patternStart = new Date(pattern.startDate);
  const patternEnd = pattern.endDate ? new Date(pattern.endDate) : patternStart;
  
  return date >= patternStart && date <= patternEnd;
}