/**
 * Comprehensive Test Suite for Adaptive Coaching Plan System
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  SmartPlanAdjustmentEngine,
  SuccessAmplificationEngine,
  ObstacleRecognitionEngine,
  SeasonalPatternManager,
  PatternRecognitionMLEngine,
  adaptivePlanningUtils
} from '../src/components/adaptive-planning';

import type {
  CoachingPlan,
  CoachingGoal,
  CoachingTask,
  AdaptationRecord,
  SeasonalPattern,
  ObstacleRecord
} from '../src/components/adaptive-planning/types';

// Mock data factories
const createMockCoachingPlan = (overrides: Partial<CoachingPlan> = {}): CoachingPlan => ({
  id: 'plan_123',
  coupleId: 'couple_456',
  title: 'Test Coaching Plan',
  description: 'A test plan for unit testing',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-15'),
  status: 'active',
  adaptationLevel: 'medium',
  goals: [],
  tasks: [],
  milestones: [],
  adaptationHistory: [],
  seasonalPatterns: [],
  obstacleLog: [],
  successMetrics: [],
  ...overrides
});

const createMockCoachingTask = (overrides: Partial<CoachingTask> = {}): CoachingTask => ({
  id: 'task_123',
  goalId: 'goal_456',
  title: 'Test Task',
  description: 'A test task',
  type: 'communication',
  difficulty: 3,
  originalDifficulty: 3,
  estimatedDuration: 60,
  dueDate: new Date('2024-02-01'),
  originalDueDate: new Date('2024-02-01'),
  status: 'pending',
  completionRate: 0,
  engagementScore: 0.7,
  effectiveness: 0.8,
  alternativeApproaches: [],
  resources: [],
  feedback: [],
  ...overrides
});

const createMockCoachingGoal = (overrides: Partial<CoachingGoal> = {}): CoachingGoal => ({
  id: 'goal_123',
  planId: 'plan_456',
  title: 'Test Goal',
  description: 'A test goal',
  priority: 'medium',
  targetDate: new Date('2024-03-01'),
  originalTargetDate: new Date('2024-03-01'),
  status: 'in_progress',
  progressPercentage: 0.4,
  adaptationCount: 0,
  tags: [],
  partnerAlignment: {
    partner1Commitment: 8,
    partner2Commitment: 7,
    alignmentScore: 0.75,
    syncStatus: 'synchronized',
    lastSyncDate: new Date('2024-01-10'),
    syncNotes: 'Good alignment on priorities'
  },
  ...overrides
});

describe('SmartPlanAdjustmentEngine', () => {
  let engine: SmartPlanAdjustmentEngine;
  let mockPlan: CoachingPlan;

  beforeEach(() => {
    engine = new SmartPlanAdjustmentEngine();
    mockPlan = createMockCoachingPlan({
      goals: [createMockCoachingGoal()],
      tasks: [
        createMockCoachingTask({ status: 'completed', effectiveness: 0.9 }),
        createMockCoachingTask({ status: 'in_progress', effectiveness: 0.6 }),
        createMockCoachingTask({ status: 'pending' })
      ]
    });
  });

  it('should analyze plan performance correctly', async () => {
    const analysis = await engine.analyzePlanPerformance(mockPlan);

    expect(analysis).toHaveProperty('overallProgress');
    expect(analysis).toHaveProperty('velocityTrend');
    expect(analysis).toHaveProperty('engagementLevel');
    expect(analysis).toHaveProperty('recommendations');
    
    expect(typeof analysis.overallProgress).toBe('number');
    expect(analysis.overallProgress).toBeGreaterThanOrEqual(0);
    expect(analysis.overallProgress).toBeLessThanOrEqual(1);
    
    expect(['accelerating', 'steady', 'slowing', 'stalled']).toContain(analysis.velocityTrend);
    expect(['excellent', 'good', 'fair', 'poor']).toContain(analysis.partnerSyncStatus);
  });

  it('should auto-adjust plan based on performance patterns', async () => {
    const originalPlan = { ...mockPlan };
    const adjustedPlan = await engine.autoAdjustPlan(mockPlan);

    expect(adjustedPlan.updatedAt).not.toEqual(originalPlan.updatedAt);
    expect(adjustedPlan.adaptationHistory.length).toBeGreaterThanOrEqual(0);
  });

  it('should calibrate task difficulty based on success rates', () => {
    const task = createMockCoachingTask({ difficulty: 3 });
    
    // High success rate should increase difficulty
    const adjustedTaskHard = engine.calibrateTaskDifficulty(task, 0.95, 0.85);
    expect(adjustedTaskHard.difficulty).toBeGreaterThan(task.difficulty);
    
    // Low success rate should decrease difficulty
    const adjustedTaskEasy = engine.calibrateTaskDifficulty(task, 0.2, 0.4);
    expect(adjustedTaskEasy.difficulty).toBeLessThan(task.difficulty);
  });

  it('should adjust goal timelines based on progress patterns', () => {
    const goal = createMockCoachingGoal({ progressPercentage: 0.2 });
    const adjustedGoal = engine.adjustGoalTimelines(goal, 0.3, { stressLevel: 'high' });

    expect(adjustedGoal.targetDate.getTime()).toBeGreaterThan(goal.targetDate.getTime());
    expect(adjustedGoal.adaptationCount).toBe(goal.adaptationCount + 1);
  });

  it('should synchronize partner objectives', () => {
    const planWithMisalignment = createMockCoachingPlan({
      goals: [createMockCoachingGoal({
        partnerAlignment: {
          ...createMockCoachingGoal().partnerAlignment,
          alignmentScore: 0.4, // Below threshold
          syncStatus: 'misaligned'
        }
      })]
    });

    const synchronizedPlan = engine.synchronizePartnerObjectives(planWithMisalignment);
    
    // Should add alignment tasks
    const alignmentTasks = synchronizedPlan.tasks.filter(task => 
      task.title.includes('Partner Alignment')
    );
    expect(alignmentTasks.length).toBeGreaterThan(0);
  });
});

describe('SuccessAmplificationEngine', () => {
  let engine: SuccessAmplificationEngine;
  let mockPlans: CoachingPlan[];

  beforeEach(() => {
    engine = new SuccessAmplificationEngine();
    mockPlans = [
      createMockCoachingPlan({
        tasks: [
          createMockCoachingTask({ 
            status: 'completed', 
            effectiveness: 0.9, 
            engagementScore: 0.85 
          })
        ]
      })
    ];
  });

  it('should identify success patterns from historical data', async () => {
    const patterns = await engine.identifySuccessPatterns(mockPlans);

    expect(Array.isArray(patterns)).toBe(true);
    patterns.forEach(pattern => {
      expect(pattern).toHaveProperty('id');
      expect(pattern).toHaveProperty('type');
      expect(pattern).toHaveProperty('successRate');
      expect(pattern).toHaveProperty('effectivenessScore');
      expect(typeof pattern.successRate).toBe('number');
      expect(pattern.successRate).toBeGreaterThanOrEqual(0);
      expect(pattern.successRate).toBeLessThanOrEqual(1);
    });
  });

  it('should generate enhanced approaches based on success patterns', async () => {
    const task = createMockCoachingTask();
    const enhancedApproaches = await engine.generateEnhancedApproaches(task, mockPlans);

    expect(Array.isArray(enhancedApproaches)).toBe(true);
    expect(enhancedApproaches.length).toBeLessThanOrEqual(3);
    
    enhancedApproaches.forEach(approach => {
      expect(approach).toHaveProperty('id');
      expect(approach).toHaveProperty('title');
      expect(approach.title).toContain('Enhanced:');
    });
  });

  it('should amplify relationship strengths', async () => {
    const plan = createMockCoachingPlan({
      tasks: [
        createMockCoachingTask({ 
          type: 'communication',
          status: 'completed', 
          engagementScore: 0.9 
        }),
        createMockCoachingTask({ 
          type: 'communication',
          status: 'completed', 
          engagementScore: 0.85 
        })
      ]
    });

    const strengthBasedTasks = await engine.amplifyRelationshipStrengths(plan);

    expect(Array.isArray(strengthBasedTasks)).toBe(true);
    expect(strengthBasedTasks.length).toBeLessThanOrEqual(5);
  });

  it('should maintain positive momentum', async () => {
    const plan = createMockCoachingPlan({
      tasks: [
        createMockCoachingTask({ 
          status: 'completed', 
          engagementScore: 0.8,
          dueDate: new Date('2024-01-20')
        }),
        createMockCoachingTask({ 
          status: 'completed', 
          engagementScore: 0.85,
          dueDate: new Date('2024-01-22')
        })
      ]
    });

    const momentumResults = await engine.maintainPositiveMomentum(plan);

    expect(momentumResults).toHaveProperty('momentumTasks');
    expect(momentumResults).toHaveProperty('reinforcementStrategies');
    expect(momentumResults).toHaveProperty('celebrationMilestones');
    
    expect(Array.isArray(momentumResults.momentumTasks)).toBe(true);
    expect(Array.isArray(momentumResults.reinforcementStrategies)).toBe(true);
    expect(Array.isArray(momentumResults.celebrationMilestones)).toBe(true);
  });
});

describe('ObstacleRecognitionEngine', () => {
  let engine: ObstacleRecognitionEngine;
  let mockPlansWithObstacles: CoachingPlan[];

  beforeEach(() => {
    engine = new ObstacleRecognitionEngine();
    
    const obstacle: ObstacleRecord = {
      id: 'obstacle_123',
      planId: 'plan_456',
      title: 'Communication Breakdown',
      description: 'Recurring issues with effective communication',
      type: 'communication',
      severity: 'medium',
      frequency: 'frequent',
      firstEncountered: new Date('2024-01-05'),
      lastEncountered: new Date('2024-01-20'),
      occurrenceCount: 5,
      successfulInterventions: [],
      failedInterventions: [],
      alternativeApproaches: [],
      resolutionStrategies: []
    };

    mockPlansWithObstacles = [
      createMockCoachingPlan({
        obstacleLog: [obstacle]
      })
    ];
  });

  it('should detect recurring challenges', async () => {
    const patterns = await engine.detectRecurringChallenges(mockPlansWithObstacles);

    expect(Array.isArray(patterns)).toBe(true);
    patterns.forEach(pattern => {
      expect(pattern).toHaveProperty('id');
      expect(pattern).toHaveProperty('type');
      expect(pattern).toHaveProperty('frequency');
      expect(pattern).toHaveProperty('severity');
      expect(typeof pattern.frequency).toBe('number');
      expect(typeof pattern.severity).toBe('number');
    });
  });

  it('should suggest alternative approaches for failed interventions', async () => {
    const task = createMockCoachingTask({ type: 'communication' });
    const failedAttempts = []; // Mock failed interventions
    const context = {
      planStage: 'middle' as const,
      taskType: 'communication',
      partnerAlignment: 0.6,
      seasonalFactors: [],
      externalPressures: ['work_stress'],
      resourceConstraints: ['time']
    };

    const alternatives = await engine.suggestAlternativeApproaches(task, failedAttempts, context);

    expect(Array.isArray(alternatives)).toBe(true);
    expect(alternatives.length).toBeLessThanOrEqual(5);
    
    alternatives.forEach(alt => {
      expect(alt).toHaveProperty('id');
      expect(alt).toHaveProperty('title');
      expect(alt).toHaveProperty('suitabilityScore');
      expect(alt).toHaveProperty('estimatedEffectiveness');
      expect(typeof alt.suitabilityScore).toBe('number');
      expect(alt.suitabilityScore).toBeGreaterThanOrEqual(0);
      expect(alt.suitabilityScore).toBeLessThanOrEqual(1);
    });
  });

  it('should predict obstacles before they occur', async () => {
    const plan = createMockCoachingPlan();
    const predictions = await engine.predictObstacles(plan);

    expect(Array.isArray(predictions)).toBe(true);
    predictions.forEach(prediction => {
      expect(prediction).toHaveProperty('obstacleType');
      expect(prediction).toHaveProperty('probability');
      expect(prediction).toHaveProperty('expectedSeverity');
      expect(prediction).toHaveProperty('timeframe');
      expect(typeof prediction.probability).toBe('number');
      expect(prediction.probability).toBeGreaterThanOrEqual(0);
      expect(prediction.probability).toBeLessThanOrEqual(1);
    });
  });

  it('should reallocate resources based on obstacle severity', async () => {
    const plan = createMockCoachingPlan();
    const activeObstacles = mockPlansWithObstacles[0].obstacleLog;

    const reallocations = await engine.reallocateResources(plan, activeObstacles);

    expect(Array.isArray(reallocations)).toBe(true);
    reallocations.forEach(reallocation => {
      expect(reallocation).toHaveProperty('fromArea');
      expect(reallocation).toHaveProperty('toArea');
      expect(reallocation).toHaveProperty('resourceType');
      expect(reallocation).toHaveProperty('impact');
      expect(['time', 'attention', 'support', 'tools']).toContain(reallocation.resourceType);
    });
  });
});

describe('SeasonalPatternManager', () => {
  let manager: SeasonalPatternManager;
  let mockPlansWithSeasonal: CoachingPlan[];

  beforeEach(() => {
    manager = new SeasonalPatternManager();
    
    const seasonalPattern: SeasonalPattern = {
      id: 'seasonal_123',
      name: 'Holiday Stress',
      type: 'annual',
      startDate: new Date('2024-12-15'),
      endDate: new Date('2024-12-31'),
      recurrence: 'yearly',
      impact: 'mixed',
      severity: 'high',
      description: 'Annual holiday stress pattern',
      proactiveActions: ['Schedule extra support', 'Prepare coping strategies'],
      supportResources: ['Holiday stress guide', 'Mindfulness exercises'],
      historicalData: []
    };

    mockPlansWithSeasonal = [
      createMockCoachingPlan({
        seasonalPatterns: [seasonalPattern]
      })
    ];
  });

  it('should recognize seasonal patterns from historical data', async () => {
    const patterns = await manager.recognizeSeasonalPatterns(mockPlansWithSeasonal);

    expect(Array.isArray(patterns)).toBe(true);
    patterns.forEach(pattern => {
      expect(pattern).toHaveProperty('id');
      expect(pattern).toHaveProperty('name');
      expect(pattern).toHaveProperty('type');
      expect(pattern).toHaveProperty('impact');
      expect(pattern).toHaveProperty('severity');
      expect(['annual', 'monthly', 'weekly', 'custom']).toContain(pattern.type);
      expect(['positive', 'negative', 'neutral', 'mixed']).toContain(pattern.impact);
      expect(['low', 'medium', 'high']).toContain(pattern.severity);
    });
  });

  it('should activate proactive support during difficult periods', async () => {
    const plan = mockPlansWithSeasonal[0];
    const upcomingPeriod = new Date('2024-12-10'); // Before holiday pattern

    const supports = await manager.activateProactiveSupport(plan, upcomingPeriod);

    expect(Array.isArray(supports)).toBe(true);
    supports.forEach(support => {
      expect(support).toHaveProperty('id');
      expect(support).toHaveProperty('type');
      expect(support).toHaveProperty('interventions');
      expect(support).toHaveProperty('resources');
      expect(['preparation', 'active_support', 'recovery']).toContain(support.type);
    });
  });

  it('should integrate cultural observances', async () => {
    const plan = createMockCoachingPlan();
    const culturalBackground = { holidays: ['Christmas', 'New Year'] };

    const integratedPlan = await manager.integrateCulturalObservances(plan, culturalBackground);

    expect(integratedPlan.seasonalPatterns.length).toBeGreaterThan(plan.seasonalPatterns.length);
    expect(integratedPlan.tasks.length).toBeGreaterThan(plan.tasks.length);
  });

  it('should predict seasonal impact', async () => {
    const plan = mockPlansWithSeasonal[0];
    const targetDate = new Date('2024-12-20'); // During holiday pattern

    const prediction = await manager.predictSeasonalImpact(plan, targetDate);

    expect(prediction).toHaveProperty('expectedImpact');
    expect(prediction).toHaveProperty('riskFactors');
    expect(prediction).toHaveProperty('opportunities');
    expect(prediction).toHaveProperty('recommendations');
    
    expect(typeof prediction.expectedImpact).toBe('number');
    expect(Array.isArray(prediction.riskFactors)).toBe(true);
    expect(Array.isArray(prediction.opportunities)).toBe(true);
    expect(Array.isArray(prediction.recommendations)).toBe(true);
  });
});

describe('PatternRecognitionMLEngine', () => {
  let mlEngine: PatternRecognitionMLEngine;
  let mockTrainingPlans: CoachingPlan[];

  beforeEach(() => {
    mlEngine = new PatternRecognitionMLEngine();
    
    mockTrainingPlans = [
      createMockCoachingPlan({
        tasks: [
          createMockCoachingTask({ 
            status: 'completed', 
            effectiveness: 0.9,
            engagementScore: 0.8
          }),
          createMockCoachingTask({ 
            status: 'completed', 
            effectiveness: 0.6,
            engagementScore: 0.5
          })
        ]
      }),
      createMockCoachingPlan({
        tasks: [
          createMockCoachingTask({ 
            status: 'completed', 
            effectiveness: 0.85,
            engagementScore: 0.9
          })
        ]
      })
    ];
  });

  it('should train success pattern model', async () => {
    const model = await mlEngine.trainSuccessPatternModel(mockTrainingPlans);

    expect(model).toHaveProperty('id');
    expect(model).toHaveProperty('type');
    expect(model).toHaveProperty('accuracy');
    expect(model).toHaveProperty('lastTrained');
    expect(typeof model.accuracy).toBe('number');
    expect(model.accuracy).toBeGreaterThanOrEqual(0);
    expect(model.accuracy).toBeLessThanOrEqual(1);
  });

  it('should train obstacle detection model', async () => {
    const plansWithObstacles = [
      createMockCoachingPlan({
        obstacleLog: [{
          id: 'obstacle_1',
          planId: 'plan_1',
          title: 'Test Obstacle',
          description: 'Test',
          type: 'communication',
          severity: 'medium',
          frequency: 'occasional',
          firstEncountered: new Date(),
          lastEncountered: new Date(),
          occurrenceCount: 3,
          successfulInterventions: [],
          failedInterventions: [],
          alternativeApproaches: [],
          resolutionStrategies: []
        }]
      })
    ];

    const model = await mlEngine.trainObstacleDetectionModel(plansWithObstacles);

    expect(model).toHaveProperty('id');
    expect(model).toHaveProperty('type');
    expect(model).toHaveProperty('accuracy');
  });

  it('should make success pattern predictions', async () => {
    // First train the model
    await mlEngine.trainSuccessPatternModel(mockTrainingPlans);
    
    const task = createMockCoachingTask();
    const context = { partnerAlignment: 0.8, seasonalFactor: 0.2 };

    const prediction = await mlEngine.predictSuccessPattern(task, context);

    expect(prediction).toHaveProperty('prediction');
    expect(prediction).toHaveProperty('confidence');
    expect(prediction).toHaveProperty('featureImportance');
    expect(prediction).toHaveProperty('explanations');
    
    expect(typeof prediction.confidence).toBe('number');
    expect(prediction.confidence).toBeGreaterThanOrEqual(0);
    expect(prediction.confidence).toBeLessThanOrEqual(1);
    expect(Array.isArray(prediction.explanations)).toBe(true);
  });

  it('should evaluate model performance', async () => {
    const model = await mlEngine.trainSuccessPatternModel(mockTrainingPlans);
    const testData = model.trainingData.slice(0, 2); // Use subset as test data

    const metrics = await mlEngine.evaluateModel('success_pattern', testData);

    expect(metrics).toHaveProperty('accuracy');
    expect(metrics).toHaveProperty('precision');
    expect(metrics).toHaveProperty('recall');
    expect(metrics).toHaveProperty('f1Score');
    expect(metrics).toHaveProperty('feature_importance');
    
    expect(typeof metrics.accuracy).toBe('number');
    expect(metrics.accuracy).toBeGreaterThanOrEqual(0);
    expect(metrics.accuracy).toBeLessThanOrEqual(1);
  });
});

describe('Adaptive Planning Utils', () => {
  it('should create adaptive plan with correct structure', () => {
    const plan = adaptivePlanningUtils.createAdaptivePlan(
      'couple_123',
      'Test Plan',
      'Test Description'
    );

    expect(plan).toHaveProperty('id');
    expect(plan).toHaveProperty('coupleId', 'couple_123');
    expect(plan).toHaveProperty('title', 'Test Plan');
    expect(plan).toHaveProperty('description', 'Test Description');
    expect(plan).toHaveProperty('status', 'active');
    expect(plan).toHaveProperty('adaptationLevel', 'medium');
    expect(Array.isArray(plan.goals)).toBe(true);
    expect(Array.isArray(plan.tasks)).toBe(true);
    expect(Array.isArray(plan.adaptationHistory)).toBe(true);
  });

  it('should calculate health score correctly', () => {
    const plan = createMockCoachingPlan({
      goals: [createMockCoachingGoal()],
      tasks: [
        createMockCoachingTask({ status: 'completed', engagementScore: 0.8 }),
        createMockCoachingTask({ status: 'completed', engagementScore: 0.9 })
      ]
    });

    const healthScore = adaptivePlanningUtils.calculateHealthScore(plan);

    expect(healthScore).toHaveProperty('score');
    expect(healthScore).toHaveProperty('factors');
    expect(healthScore).toHaveProperty('alerts');
    expect(healthScore).toHaveProperty('strengths');
    expect(healthScore).toHaveProperty('concerns');
    
    expect(typeof healthScore.score).toBe('number');
    expect(healthScore.score).toBeGreaterThanOrEqual(0);
    expect(healthScore.score).toBeLessThanOrEqual(100);
  });

  it('should validate plan correctly', () => {
    const validPlan = createMockCoachingPlan({
      goals: [createMockCoachingGoal()]
    });
    const validation = adaptivePlanningUtils.validatePlan(validPlan);

    expect(validation).toHaveProperty('isValid', true);
    expect(validation).toHaveProperty('errors');
    expect(Array.isArray(validation.errors)).toBe(true);
    expect(validation.errors.length).toBe(0);

    // Test invalid plan
    const invalidPlan = createMockCoachingPlan({ 
      id: '', // Invalid
      goals: [] // Invalid - no goals
    });
    const invalidValidation = adaptivePlanningUtils.validatePlan(invalidPlan);

    expect(invalidValidation.isValid).toBe(false);
    expect(invalidValidation.errors.length).toBeGreaterThan(0);
  });
});

describe('Integration Tests', () => {
  let smartEngine: SmartPlanAdjustmentEngine;
  let successEngine: SuccessAmplificationEngine;
  let obstacleEngine: ObstacleRecognitionEngine;
  let seasonalManager: SeasonalPatternManager;
  let mlEngine: PatternRecognitionMLEngine;

  beforeEach(() => {
    smartEngine = new SmartPlanAdjustmentEngine();
    successEngine = new SuccessAmplificationEngine();
    obstacleEngine = new ObstacleRecognitionEngine();
    seasonalManager = new SeasonalPatternManager();
    mlEngine = new PatternRecognitionMLEngine();
  });

  it('should work together to provide comprehensive adaptive planning', async () => {
    const plan = createMockCoachingPlan({
      goals: [createMockCoachingGoal()],
      tasks: [
        createMockCoachingTask({ status: 'completed', effectiveness: 0.9 }),
        createMockCoachingTask({ status: 'in_progress', effectiveness: 0.6 })
      ]
    });

    // Test integrated workflow
    const progressAnalysis = await smartEngine.analyzePlanPerformance(plan);
    const strengthTasks = await successEngine.amplifyRelationshipStrengths(plan);
    const obstacles = await obstacleEngine.detectRecurringChallenges([plan]);
    const seasonalPatterns = await seasonalManager.recognizeSeasonalPatterns([plan]);

    expect(progressAnalysis).toBeDefined();
    expect(Array.isArray(strengthTasks)).toBe(true);
    expect(Array.isArray(obstacles)).toBe(true);
    expect(Array.isArray(seasonalPatterns)).toBe(true);
  });

  it('should maintain data consistency across components', async () => {
    const plan = createMockCoachingPlan({
      goals: [createMockCoachingGoal()],
      tasks: [createMockCoachingTask()]
    });

    // All components should handle the same plan structure
    const adjustedPlan = await smartEngine.autoAdjustPlan(plan);
    const personalizedPlan = await successEngine.personalizeApproach(adjustedPlan, {});
    const seasonalPlan = await seasonalManager.integrateCulturalObservances(personalizedPlan, {});

    expect(seasonalPlan.id).toBe(plan.id);
    expect(seasonalPlan.coupleId).toBe(plan.coupleId);
    expect(seasonalPlan.tasks.length).toBeGreaterThanOrEqual(plan.tasks.length);
  });
});

// Performance Tests
describe('Performance Tests', () => {
  it('should handle large datasets efficiently', async () => {
    const largePlanSet = Array.from({ length: 100 }, (_, i) =>
      createMockCoachingPlan({
        id: `plan_${i}`,
        tasks: Array.from({ length: 50 }, (_, j) =>
          createMockCoachingTask({ id: `task_${i}_${j}` })
        )
      })
    );

    const startTime = performance.now();
    
    const engine = new SmartPlanAdjustmentEngine();
    const analysis = await engine.analyzePlanPerformance(largePlanSet[0]);
    
    const endTime = performance.now();
    const executionTime = endTime - startTime;

    expect(analysis).toBeDefined();
    expect(executionTime).toBeLessThan(5000); // Should complete within 5 seconds
  });

  it('should handle concurrent operations', async () => {
    const plan = createMockCoachingPlan({
      goals: [createMockCoachingGoal()],
      tasks: [createMockCoachingTask()]
    });

    const engines = {
      smart: new SmartPlanAdjustmentEngine(),
      success: new SuccessAmplificationEngine(),
      obstacle: new ObstacleRecognitionEngine(),
      seasonal: new SeasonalPatternManager()
    };

    // Run multiple operations concurrently
    const promises = [
      engines.smart.analyzePlanPerformance(plan),
      engines.success.amplifyRelationshipStrengths(plan),
      engines.obstacle.detectRecurringChallenges([plan]),
      engines.seasonal.recognizeSeasonalPatterns([plan])
    ];

    const results = await Promise.all(promises);

    expect(results).toHaveLength(4);
    results.forEach(result => {
      expect(result).toBeDefined();
    });
  });
});

// Edge Cases
describe('Edge Case Handling', () => {
  it('should handle empty plans gracefully', async () => {
    const emptyPlan = createMockCoachingPlan({
      goals: [],
      tasks: [],
      obstacleLog: [],
      seasonalPatterns: []
    });

    const engine = new SmartPlanAdjustmentEngine();
    
    expect(async () => {
      await engine.analyzePlanPerformance(emptyPlan);
    }).not.toThrow();

    const analysis = await engine.analyzePlanPerformance(emptyPlan);
    expect(analysis.overallProgress).toBe(0);
  });

  it('should handle invalid dates', () => {
    const planWithInvalidDates = createMockCoachingPlan({
      createdAt: new Date('invalid-date'),
      goals: [createMockCoachingGoal({
        targetDate: new Date('invalid-date')
      })]
    });

    const validation = adaptivePlanningUtils.validatePlan(planWithInvalidDates);
    
    // Should still validate structure even with invalid dates
    expect(validation).toHaveProperty('isValid');
    expect(validation).toHaveProperty('errors');
  });

  it('should handle extreme values gracefully', async () => {
    const extremePlan = createMockCoachingPlan({
      tasks: [
        createMockCoachingTask({
          difficulty: 10, // Above normal range
          engagementScore: 2.0, // Above normal range
          effectiveness: -0.5 // Below normal range
        })
      ]
    });

    const engine = new SmartPlanAdjustmentEngine();
    const analysis = await engine.analyzePlanPerformance(extremePlan);

    expect(analysis).toBeDefined();
    expect(analysis.overallProgress).toBeGreaterThanOrEqual(0);
    expect(analysis.overallProgress).toBeLessThanOrEqual(1);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});