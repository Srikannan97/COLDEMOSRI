/**
 * Integration Component for Adaptive Planning with Existing Coaching System
 * Bridges the adaptive planning system with the existing HeartConnect coaching infrastructure
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  SmartPlanAdjustmentEngine,
  SuccessAmplificationEngine,
  ObstacleRecognitionEngine,
  SeasonalPatternManager,
  PatternRecognitionMLEngine,
  adaptivePlanningUtils,
  CoachingPlan,
  CoachingGoal,
  CoachingTask,
  AdaptationRecommendation
} from '../';

// Import existing HeartConnect types and services
interface ExistingCoachingSession {
  id: string;
  coupleId: string;
  coachId: string;
  scheduledAt: Date;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
  goals: string[];
  progress: Record<string, number>;
}

interface ExistingCouple {
  id: string;
  partner1Id: string;
  partner2Id: string;
  relationshipStart: Date;
  goals: string[];
  preferences: any;
  history: any[];
}

interface AdaptivePlanIntegrationProps {
  couple: ExistingCouple;
  existingSessions: ExistingCoachingSession[];
  onPlanUpdate: (plan: CoachingPlan) => void;
  onRecommendationAccepted: (recommendation: AdaptationRecommendation) => void;
  onTaskComplete: (taskId: string, feedback: any) => void;
}

interface IntegrationState {
  adaptivePlan: CoachingPlan | null;
  engines: {
    smartAdjustment: SmartPlanAdjustmentEngine;
    successAmplification: SuccessAmplificationEngine;
    obstacleRecognition: ObstacleRecognitionEngine;
    seasonalPattern: SeasonalPatternManager;
    patternML: PatternRecognitionMLEngine;
  };
  recommendations: AdaptationRecommendation[];
  isLoading: boolean;
  migrationStatus: 'pending' | 'in_progress' | 'completed' | 'error';
  migrationProgress: number;
}

const CoachingPlanIntegration: React.FC<AdaptivePlanIntegrationProps> = ({
  couple,
  existingSessions,
  onPlanUpdate,
  onRecommendationAccepted,
  onTaskComplete
}) => {
  const [state, setState] = useState<IntegrationState>({
    adaptivePlan: null,
    engines: {
      smartAdjustment: new SmartPlanAdjustmentEngine(),
      successAmplification: new SuccessAmplificationEngine(),
      obstacleRecognition: new ObstacleRecognitionEngine(),
      seasonalPattern: new SeasonalPatternManager(),
      patternML: new PatternRecognitionMLEngine()
    },
    recommendations: [],
    isLoading: false,
    migrationStatus: 'pending',
    migrationProgress: 0
  });

  // Initialize adaptive planning system
  useEffect(() => {
    initializeAdaptivePlanning();
  }, [couple.id]);

  // Monitor for changes in existing sessions
  useEffect(() => {
    if (state.adaptivePlan && state.migrationStatus === 'completed') {
      syncWithExistingSessions();
    }
  }, [existingSessions, state.adaptivePlan]);

  /**
   * Initialize the adaptive planning system by migrating existing data
   */
  const initializeAdaptivePlanning = useCallback(async () => {
    setState(prev => ({ 
      ...prev, 
      isLoading: true, 
      migrationStatus: 'in_progress',
      migrationProgress: 0
    }));

    try {
      // Step 1: Create base adaptive plan structure
      const basePlan = adaptivePlanningUtils.createAdaptivePlan(
        couple.id,
        `Adaptive Plan for ${couple.id}`,
        'Intelligently adapted coaching plan based on progress patterns and life circumstances'
      );

      setState(prev => ({ ...prev, migrationProgress: 20 }));

      // Step 2: Migrate existing goals to adaptive format
      const adaptiveGoals = await migrateExistingGoals(couple.goals, basePlan.id);
      basePlan.goals = adaptiveGoals;

      setState(prev => ({ ...prev, migrationProgress: 40 }));

      // Step 3: Migrate session history to tasks and adaptation records
      const { tasks, adaptationHistory } = await migrateSessionsToTasks(existingSessions, basePlan.id);
      basePlan.tasks = tasks;
      basePlan.adaptationHistory = adaptationHistory;

      setState(prev => ({ ...prev, migrationProgress: 60 }));

      // Step 4: Analyze historical patterns and train ML models
      await trainMLModels([basePlan]);

      setState(prev => ({ ...prev, migrationProgress: 80 }));

      // Step 5: Generate initial recommendations
      const initialRecommendations = await generateInitialRecommendations(basePlan);

      setState(prev => ({ ...prev, migrationProgress: 100 }));

      setState(prev => ({
        ...prev,
        adaptivePlan: basePlan,
        recommendations: initialRecommendations,
        isLoading: false,
        migrationStatus: 'completed'
      }));

      onPlanUpdate(basePlan);

    } catch (error) {
      console.error('Error initializing adaptive planning:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        migrationStatus: 'error'
      }));
    }
  }, [couple, existingSessions]);

  /**
   * Migrate existing couple goals to adaptive coaching goals
   */
  const migrateExistingGoals = async (existingGoals: string[], planId: string): Promise<CoachingGoal[]> => {
    return existingGoals.map((goalText, index) => ({
      id: `migrated_goal_${index}_${Date.now()}`,
      planId,
      title: goalText,
      description: `Migrated from existing coaching system: ${goalText}`,
      priority: 'medium' as const,
      targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
      originalTargetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      status: 'in_progress' as const,
      progressPercentage: 0.3, // Estimate based on existing progress
      adaptationCount: 0,
      tags: ['migrated', 'existing_goal'],
      partnerAlignment: {
        partner1Commitment: 8,
        partner2Commitment: 8,
        alignmentScore: 0.8,
        syncStatus: 'synchronized' as const,
        lastSyncDate: new Date(),
        syncNotes: 'Migrated from existing system with assumed alignment'
      }
    }));
  };

  /**
   * Convert existing coaching sessions to adaptive tasks and adaptation records
   */
  const migrateSessionsToTasks = async (
    sessions: ExistingCoachingSession[],
    planId: string
  ): Promise<{ tasks: CoachingTask[]; adaptationHistory: any[] }> => {
    const tasks: CoachingTask[] = [];
    const adaptationHistory: any[] = [];

    for (const session of sessions) {
      // Create task from session
      const task: CoachingTask = {
        id: `migrated_task_${session.id}`,
        goalId: session.goals[0] || 'general', // Map to first goal or general
        title: `Session: ${session.scheduledAt.toLocaleDateString()}`,
        description: session.notes || 'Migrated coaching session',
        type: 'couple' as const,
        difficulty: 3, // Default medium difficulty
        originalDifficulty: 3,
        estimatedDuration: 60, // 1 hour sessions
        actualDuration: session.status === 'completed' ? 60 : undefined,
        dueDate: session.scheduledAt,
        originalDueDate: session.scheduledAt,
        status: session.status === 'completed' ? 'completed' : 
                session.status === 'cancelled' ? 'skipped' : 'in_progress',
        completionRate: session.status === 'completed' ? 1 : 0,
        engagementScore: this.inferEngagementScore(session),
        effectiveness: this.inferEffectiveness(session),
        alternativeApproaches: [],
        resources: [],
        feedback: []
      };

      tasks.push(task);

      // Create adaptation record if there were significant changes
      if (this.hasSignificantProgress(session)) {
        adaptationHistory.push({
          id: `migrated_adaptation_${session.id}`,
          planId,
          timestamp: session.scheduledAt,
          type: 'task_modification' as const,
          trigger: 'progress_pattern' as const,
          description: `Adaptation inferred from session progress`,
          previousState: {},
          newState: session.progress,
          reasoningProcess: ['Historical session analysis', 'Progress pattern recognition'],
          confidence: 0.6 // Lower confidence for migrated data
        });
      }
    }

    return { tasks, adaptationHistory };
  };

  /**
   * Train ML models with historical data
   */
  const trainMLModels = async (historicalPlans: CoachingPlan[]): Promise<void> => {
    const { patternML } = state.engines;

    // Train success pattern model
    await patternML.trainSuccessPatternModel(historicalPlans);

    // Train obstacle detection model if there's obstacle data
    const plansWithObstacles = historicalPlans.filter(plan => plan.obstacleLog.length > 0);
    if (plansWithObstacles.length > 0) {
      await patternML.trainObstacleDetectionModel(plansWithObstacles);
    }

    // Train adaptation recommendation model
    const plansWithAdaptations = historicalPlans.filter(plan => plan.adaptationHistory.length > 0);
    if (plansWithAdaptations.length > 0) {
      await patternML.trainAdaptationRecommendationModel(plansWithAdaptations);
    }
  };

  /**
   * Generate initial recommendations for the migrated plan
   */
  const generateInitialRecommendations = async (plan: CoachingPlan): Promise<AdaptationRecommendation[]> => {
    const recommendations: AdaptationRecommendation[] = [];

    try {
      // Get recommendations from different engines
      const [smartRecommendations, obstacleRecommendations] = await Promise.all([
        state.engines.smartAdjustment.analyzePlanPerformance(plan)
          .then(analysis => analysis.recommendations),
        state.engines.obstacleRecognition.detectRecurringChallenges([plan])
          .then(() => []) // Simplified for initial implementation
      ]);

      recommendations.push(...smartRecommendations);
      recommendations.push(...obstacleRecommendations);

      // Add migration-specific recommendations
      recommendations.push({
        type: 'approach_change',
        confidence: 0.7,
        reasoning: [
          'Plan has been migrated from existing coaching system',
          'Adaptive features are now available for enhanced personalization',
          'Gradual introduction of adaptive elements recommended'
        ],
        suggestedChanges: {
          enableAdaptiveFeatures: true,
          addProgressTracking: true,
          introduceMLRecommendations: true
        },
        expectedImprovement: 0.25,
        riskAssessment: 'Low risk - incremental enhancement',
        implementationPlan: [
          'Enable basic adaptive tracking',
          'Introduce ML-powered insights gradually',
          'Monitor for improved outcomes'
        ]
      });

    } catch (error) {
      console.error('Error generating initial recommendations:', error);
    }

    return recommendations.slice(0, 5); // Limit to top 5 recommendations
  };

  /**
   * Synchronize adaptive plan with changes in existing coaching sessions
   */
  const syncWithExistingSessions = async (): Promise<void> => {
    if (!state.adaptivePlan) return;

    const newSessions = existingSessions.filter(session => 
      !state.adaptivePlan!.tasks.some(task => task.id === `migrated_task_${session.id}`)
    );

    if (newSessions.length > 0) {
      const { tasks: newTasks } = await migrateSessionsToTasks(newSessions, state.adaptivePlan.id);
      
      const updatedPlan = {
        ...state.adaptivePlan,
        tasks: [...state.adaptivePlan.tasks, ...newTasks],
        updatedAt: new Date()
      };

      setState(prev => ({ ...prev, adaptivePlan: updatedPlan }));
      onPlanUpdate(updatedPlan);

      // Generate new recommendations based on updated plan
      const newRecommendations = await state.engines.smartAdjustment.analyzePlanPerformance(updatedPlan);
      setState(prev => ({ 
        ...prev, 
        recommendations: [...prev.recommendations, ...newRecommendations.recommendations]
      }));
    }
  };

  /**
   * Handle adaptive task completion with feedback integration
   */
  const handleAdaptiveTaskCompletion = async (
    taskId: string,
    feedback: {
      rating: number;
      difficulty: number;
      helpfulness: number;
      comments: string;
    }
  ): Promise<void> => {
    if (!state.adaptivePlan) return;

    // Update task in adaptive plan
    const updatedTasks = state.adaptivePlan.tasks.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          status: 'completed' as const,
          completionRate: 1,
          engagementScore: feedback.rating / 5, // Convert to 0-1 scale
          effectiveness: feedback.helpfulness / 5,
          feedback: [
            ...task.feedback,
            {
              id: `feedback_${Date.now()}`,
              taskId,
              userId: couple.partner1Id, // Simplified - would need to identify which partner
              rating: feedback.rating,
              difficulty: feedback.difficulty,
              helpfulness: feedback.helpfulness,
              comments: feedback.comments,
              suggestions: [],
              timestamp: new Date()
            }
          ]
        };
      }
      return task;
    });

    const updatedPlan = {
      ...state.adaptivePlan,
      tasks: updatedTasks,
      updatedAt: new Date()
    };

    setState(prev => ({ ...prev, adaptivePlan: updatedPlan }));

    // Learn from the completion
    await state.engines.successAmplification.learnFromSuccess(
      updatedTasks.find(t => t.id === taskId)!,
      { effectiveness: feedback.helpfulness / 5, satisfaction: feedback.rating / 5 },
      { coupleId: couple.id, timestamp: new Date() }
    );

    // Generate new recommendations based on the learning
    const newRecommendations = await adaptivePlanningUtils.generateRecommendations(
      updatedPlan,
      state.engines
    );

    setState(prev => ({ 
      ...prev, 
      recommendations: [...prev.recommendations, ...newRecommendations]
    }));

    onPlanUpdate(updatedPlan);
    onTaskComplete(taskId, feedback);
  };

  /**
   * Apply an adaptation recommendation
   */
  const applyRecommendation = async (recommendation: AdaptationRecommendation): Promise<void> => {
    if (!state.adaptivePlan) return;

    try {
      // Apply the recommendation to the plan
      let updatedPlan = await state.engines.smartAdjustment.autoAdjustPlan(state.adaptivePlan);

      // Apply seasonal adaptations if needed
      if (recommendation.type === 'timeline_change') {
        updatedPlan = await adaptivePlanningUtils.applySeasonalAdaptations(
          updatedPlan,
          state.engines.seasonalPattern
        );
      }

      setState(prev => ({
        ...prev,
        adaptivePlan: updatedPlan,
        recommendations: prev.recommendations.filter(r => r !== recommendation)
      }));

      onPlanUpdate(updatedPlan);
      onRecommendationAccepted(recommendation);

    } catch (error) {
      console.error('Error applying recommendation:', error);
    }
  };

  // Helper methods for migration
  private inferEngagementScore = (session: ExistingCoachingSession): number => {
    if (session.status === 'completed' && session.notes && session.notes.length > 50) {
      return 0.8; // High engagement if completed with detailed notes
    } else if (session.status === 'completed') {
      return 0.6; // Medium engagement if just completed
    } else if (session.status === 'cancelled') {
      return 0.2; // Low engagement if cancelled
    }
    return 0.5; // Default medium
  };

  private inferEffectiveness = (session: ExistingCoachingSession): number => {
    const progressValues = Object.values(session.progress || {});
    if (progressValues.length > 0) {
      return progressValues.reduce((sum, val) => sum + val, 0) / progressValues.length / 10; // Assuming 1-10 scale
    }
    return session.status === 'completed' ? 0.7 : 0.3;
  };

  private hasSignificantProgress = (session: ExistingCoachingSession): boolean => {
    const progressValues = Object.values(session.progress || {});
    return progressValues.some(value => value > 7); // Significant if any progress > 7/10
  };

  // Render migration progress
  if (state.migrationStatus === 'in_progress') {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="text-center">
          <div className="mb-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Initializing Adaptive Planning System
          </h3>
          <p className="text-gray-600 mb-4">
            Migrating your existing coaching data to our intelligent adaptive system...
          </p>
          
          <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
            <div 
              className="bg-blue-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${state.migrationProgress}%` }}
            />
          </div>
          <p className="text-sm text-gray-500">
            {state.migrationProgress}% complete
          </p>

          <div className="mt-4 text-left">
            <div className="space-y-2 text-sm text-gray-600">
              <div className={`flex items-center ${state.migrationProgress >= 20 ? 'text-green-600' : ''}`}>
                <div className="mr-2">
                  {state.migrationProgress >= 20 ? '✅' : '⏳'}
                </div>
                Creating adaptive plan structure
              </div>
              <div className={`flex items-center ${state.migrationProgress >= 40 ? 'text-green-600' : ''}`}>
                <div className="mr-2">
                  {state.migrationProgress >= 40 ? '✅' : '⏳'}
                </div>
                Migrating existing goals
              </div>
              <div className={`flex items-center ${state.migrationProgress >= 60 ? 'text-green-600' : ''}`}>
                <div className="mr-2">
                  {state.migrationProgress >= 60 ? '✅' : '⏳'}
                </div>
                Converting session history to adaptive tasks
              </div>
              <div className={`flex items-center ${state.migrationProgress >= 80 ? 'text-green-600' : ''}`}>
                <div className="mr-2">
                  {state.migrationProgress >= 80 ? '✅' : '⏳'}
                </div>
                Training machine learning models
              </div>
              <div className={`flex items-center ${state.migrationProgress >= 100 ? 'text-green-600' : ''}`}>
                <div className="mr-2">
                  {state.migrationProgress >= 100 ? '✅' : '⏳'}
                </div>
                Generating initial recommendations
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render error state
  if (state.migrationStatus === 'error') {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.996-.833-2.766 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Migration Failed
          </h3>
          <p className="text-gray-600 mb-4">
            There was an error initializing the adaptive planning system. Please try again.
          </p>
          <button
            onClick={() => initializeAdaptivePlanning()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Retry Migration
          </button>
        </div>
      </div>
    );
  }

  // Render success state with integration status
  if (state.migrationStatus === 'completed' && state.adaptivePlan) {
    return (
      <div className="space-y-6">
        {/* Success notification */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="text-green-500 mr-3">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h4 className="text-green-800 font-medium">Adaptive Planning Activated</h4>
              <p className="text-green-700 text-sm mt-1">
                Your existing coaching data has been successfully integrated with our adaptive planning system.
              </p>
            </div>
          </div>
        </div>

        {/* Integration summary */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Integration Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {state.adaptivePlan.goals.length}
              </div>
              <div className="text-sm text-gray-600">Goals Migrated</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {state.adaptivePlan.tasks.length}
              </div>
              <div className="text-sm text-gray-600">Tasks Created</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {state.adaptivePlan.adaptationHistory.length}
              </div>
              <div className="text-sm text-gray-600">Adaptations Detected</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {state.recommendations.length}
              </div>
              <div className="text-sm text-gray-600">Recommendations Ready</div>
            </div>
          </div>
        </div>

        {/* Recommendations preview */}
        {state.recommendations.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Initial Adaptive Recommendations
            </h3>
            <div className="space-y-3">
              {state.recommendations.slice(0, 3).map((recommendation, index) => (
                <div key={index} className="border rounded-lg p-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-900 capitalize">
                        {recommendation.type.replace('_', ' ')}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {recommendation.reasoning[0]}
                      </p>
                    </div>
                    <button
                      onClick={() => applyRecommendation(recommendation)}
                      className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {state.recommendations.length > 3 && (
              <div className="mt-3 text-center">
                <button className="text-blue-600 hover:text-blue-700 text-sm">
                  View All {state.recommendations.length} Recommendations →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return null;
};

export default CoachingPlanIntegration;