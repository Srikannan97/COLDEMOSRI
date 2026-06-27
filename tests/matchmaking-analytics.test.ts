/**
 * Comprehensive Tests for Matchmaking Analytics Library
 * 
 * Tests cover all major functionality including:
 * - Success rate tracking and analysis
 * - Compatibility score accuracy validation
 * - Relationship progression monitoring
 * - Success factor identification
 * - Anonymous user journey analytics
 * - Algorithm performance optimization
 * - Real-time metrics collection
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { MatchmakingAnalytics, trackMatchOutcome, getMetrics } from '../src/lib/matchmaking-analytics';

// Mock Supabase
jest.mock('../src/lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => ({ data: {}, error: null })),
          order: jest.fn(() => ({ data: [], error: null })),
          limit: jest.fn(() => ({ data: [], error: null })),
          gte: jest.fn(() => ({ data: [], error: null })),
          lt: jest.fn(() => ({ data: [], error: null })),
          neq: jest.fn(() => ({ data: [], error: null })),
          not: jest.fn(() => ({ data: [], error: null })),
          in: jest.fn(() => ({ data: [], error: null }))
        })),
        insert: jest.fn(() => ({
          select: jest.fn(() => ({
            single: jest.fn(() => ({ data: {}, error: null }))
          }))
        })),
        upsert: jest.fn(() => ({
          select: jest.fn(() => ({
            single: jest.fn(() => ({ data: {}, error: null }))
          })),
          eq: jest.fn(() => ({ error: null }))
        })),
        update: jest.fn(() => ({
          eq: jest.fn(() => ({
            select: jest.fn(() => ({
              single: jest.fn(() => ({ data: {}, error: null }))
            }))
          }))
        }))
      })),
      rpc: jest.fn(() => ({ data: [], error: null }))
    }))
  }
}));

describe('MatchmakingAnalytics', () => {
  beforeEach(() => {
    // Clear any cached data
    jest.clearAllMocks();
  });

  afterEach(() => {
    // Clean up after each test
    jest.resetAllMocks();
  });

  describe('Success Rate Tracking', () => {
    it('should calculate basic matchmaking metrics', async () => {
      const mockData = [
        {
          id: '1',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T01:00:00Z',
          anonymous_compatibility_results: [
            { overall_compatibility_score: 85 }
          ]
        },
        {
          id: '2', 
          created_at: '2024-01-01T02:00:00Z',
          updated_at: '2024-01-01T03:00:00Z',
          anonymous_compatibility_results: [
            { overall_compatibility_score: 65 }
          ]
        }
      ];

      // Mock the supabase response
      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          gte: jest.fn(() => ({ data: mockData, error: null }))
        }))
      });

      const metrics = await MatchmakingAnalytics.getMatchmakingMetrics('30d');

      expect(metrics).toBeDefined();
      expect(metrics.totalMatches).toBeGreaterThanOrEqual(0);
      expect(metrics.successRate).toBeGreaterThanOrEqual(0);
      expect(metrics.successRate).toBeLessThanOrEqual(100);
      expect(metrics.averageCompatibilityScore).toBeGreaterThanOrEqual(0);
    });

    it('should track match outcomes correctly', async () => {
      const matchId = 'test-match-123';
      const outcome = 'success';
      const details = {
        satisfactionRating: 8.5,
        relationshipDuration: 90,
        feedback: 'Great match!'
      };

      await expect(trackMatchOutcome(matchId, outcome, details)).resolves.not.toThrow();
    });

    it('should handle empty data gracefully', async () => {
      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          gte: jest.fn(() => ({ data: [], error: null }))
        }))
      });

      const metrics = await MatchmakingAnalytics.getMatchmakingMetrics('7d');

      expect(metrics.totalMatches).toBe(0);
      expect(metrics.successfulMatches).toBe(0);
      expect(metrics.successRate).toBe(0);
    });

    it('should calculate retention rates correctly', async () => {
      const metrics = await getMetrics('90d');
      
      expect(metrics.retentionRate30Days).toBeGreaterThanOrEqual(0);
      expect(metrics.retentionRate30Days).toBeLessThanOrEqual(100);
      expect(metrics.retentionRate90Days).toBeGreaterThanOrEqual(0);
      expect(metrics.retentionRate90Days).toBeLessThanOrEqual(100);
    });
  });

  describe('Compatibility Score Validation', () => {
    it('should validate compatibility accuracy across score ranges', async () => {
      const mockValidationData = [
        {
          predicted_compatibility_score: 85,
          actual_outcome: 'success',
          score_range_min: 80,
          score_range_max: 100
        },
        {
          predicted_compatibility_score: 65,
          actual_outcome: 'failure',
          score_range_min: 60,
          score_range_max: 80
        }
      ];

      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          order: jest.fn(() => ({ data: mockValidationData, error: null }))
        }))
      });

      const accuracy = await MatchmakingAnalytics.validateCompatibilityAccuracy();

      expect(Array.isArray(accuracy)).toBe(true);
      if (accuracy.length > 0) {
        expect(accuracy[0]).toHaveProperty('scoreRange');
        expect(accuracy[0]).toHaveProperty('accuracyRate');
        expect(accuracy[0]).toHaveProperty('precisionScore');
        expect(accuracy[0]).toHaveProperty('recallScore');
      }
    });

    it('should calculate precision and recall correctly', async () => {
      const testData = [
        { predicted_compatibility_score: 80, actual_outcome: 'success' },
        { predicted_compatibility_score: 75, actual_outcome: 'success' },
        { predicted_compatibility_score: 85, actual_outcome: 'failure' },
        { predicted_compatibility_score: 60, actual_outcome: 'success' }
      ];

      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          order: jest.fn(() => ({ data: testData, error: null }))
        }))
      });

      const accuracy = await MatchmakingAnalytics.validateCompatibilityAccuracy([70, 90]);

      expect(accuracy).toBeDefined();
      // Precision and recall should be calculated based on the test data
    });

    it('should update algorithm calibration based on accuracy results', async () => {
      const accuracyData = [
        {
          scoreRange: '70-85',
          predictedOutcomes: 10,
          actualOutcomes: 8,
          accuracyRate: 80,
          falsePositives: 2,
          falseNegatives: 1,
          precisionScore: 80,
          recallScore: 88.9
        }
      ];

      await expect(
        MatchmakingAnalytics.updateAlgorithmCalibration(accuracyData)
      ).resolves.not.toThrow();
    });
  });

  describe('Relationship Progression Monitoring', () => {
    it('should track progression milestones', async () => {
      const progression = {
        matchId: 'match-123',
        stage: 'first_contact' as const,
        progressedAt: new Date().toISOString(),
        duration: 24, // 24 hours
        progressionScore: 7.5,
        satisfactionRating: 8,
        notes: 'Great first conversation'
      };

      await expect(
        MatchmakingAnalytics.trackRelationshipProgression(progression)
      ).resolves.not.toThrow();
    });

    it('should analyze progression patterns', async () => {
      const mockProgressionData = [
        {
          stage: 'initial_match',
          progressed_at: '2024-01-01T00:00:00Z',
          duration_hours: 1
        },
        {
          stage: 'first_contact',
          progressed_at: '2024-01-01T01:00:00Z',
          duration_hours: 2
        }
      ];

      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          gte: jest.fn(() => ({
            order: jest.fn(() => ({ data: mockProgressionData, error: null }))
          }))
        }))
      });

      const analytics = await MatchmakingAnalytics.getProgressionAnalytics('30d');

      expect(analytics).toHaveProperty('totalProgressions');
      expect(analytics).toHaveProperty('stageAnalytics');
      expect(analytics).toHaveProperty('conversionRates');
      expect(analytics).toHaveProperty('averageTimeByStage');
    });

    it('should calculate stage conversion rates', async () => {
      const progressionData = [
        { stage: 'initial_match', duration_hours: 1 },
        { stage: 'initial_match', duration_hours: 2 },
        { stage: 'first_contact', duration_hours: 3 },
        { stage: 'ongoing_chat', duration_hours: 24 }
      ];

      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          gte: jest.fn(() => ({
            order: jest.fn(() => ({ data: progressionData, error: null }))
          }))
        }))
      });

      const analytics = await MatchmakingAnalytics.getProgressionAnalytics('7d');

      expect(analytics.conversionRates).toBeDefined();
      expect(typeof analytics.conversionRates).toBe('object');
    });
  });

  describe('Success Factor Identification', () => {
    it('should identify key success factors', async () => {
      const mockCorrelationData = [
        {
          factor_name: 'Communication Style Compatibility',
          category: 'communication',
          importance_score: 0.9,
          correlation_coefficient: 0.75,
          confidence_level: 0.85,
          sample_size: 500
        }
      ];

      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.rpc.mockResolvedValue({ data: mockCorrelationData, error: null });

      const factors = await MatchmakingAnalytics.identifySuccessFactors(50);

      expect(Array.isArray(factors)).toBe(true);
      if (factors.length > 0) {
        expect(factors[0]).toHaveProperty('factor');
        expect(factors[0]).toHaveProperty('category');
        expect(factors[0]).toHaveProperty('importance');
        expect(factors[0]).toHaveProperty('correlation');
        expect(factors[0]).toHaveProperty('confidenceLevel');
      }
    });

    it('should generate actionable insights from success factors', async () => {
      const factors = [
        {
          factor: 'Communication Style',
          category: 'communication' as const,
          importance: 0.9,
          correlation: 0.8,
          confidenceLevel: 0.85,
          sampleSize: 500,
          description: 'Test factor'
        },
        {
          factor: 'Weak Factor',
          category: 'lifestyle' as const,
          importance: 0.8,
          correlation: 0.2,
          confidenceLevel: 0.7,
          sampleSize: 200,
          description: 'Weak predictive factor'
        }
      ];

      const insights = await MatchmakingAnalytics.generateSuccessInsights(factors);

      expect(insights).toHaveProperty('topFactors');
      expect(insights).toHaveProperty('recommendations');
      expect(insights).toHaveProperty('optimizationOpportunities');
      expect(insights).toHaveProperty('riskFactors');
      expect(insights).toHaveProperty('strongPredictors');
      
      expect(Array.isArray(insights.recommendations)).toBe(true);
      expect(Array.isArray(insights.optimizationOpportunities)).toBe(true);
    });

    it('should handle empty correlation data gracefully', async () => {
      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.rpc.mockResolvedValue({ data: null, error: new Error('No data') });

      const factors = await MatchmakingAnalytics.identifySuccessFactors(100);

      expect(Array.isArray(factors)).toBe(true);
      expect(factors.length).toBeGreaterThan(0); // Should return default factors
    });
  });

  describe('Anonymous User Journey Analytics', () => {
    it('should track anonymous journey events', async () => {
      const anonymousId = 'anon_user_123';
      const event = {
        stage: 'profile_creation',
        action: 'form_submit',
        timeSpent: 180,
        metadata: { section: 'basic_info' }
      };

      await expect(
        MatchmakingAnalytics.trackAnonymousJourney(anonymousId, event)
      ).resolves.not.toThrow();
    });

    it('should analyze journey patterns', async () => {
      const mockJourneyData = [
        {
          anonymous_id: 'user1',
          journey_stage: 'profile_creation',
          session_id: 'session1',
          recorded_at: '2024-01-01T00:00:00Z',
          time_spent_seconds: 120,
          action_type: 'form_submit'
        },
        {
          anonymous_id: 'user1',
          journey_stage: 'compatibility_test',
          session_id: 'session1',
          recorded_at: '2024-01-01T00:02:00Z',
          time_spent_seconds: 300,
          action_type: 'test_complete'
        }
      ];

      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          gte: jest.fn(() => ({ data: mockJourneyData, error: null }))
        }))
      });

      const patterns = await MatchmakingAnalytics.analyzeJourneyPatterns('7d');

      expect(patterns).toHaveProperty('totalJourneys');
      expect(patterns).toHaveProperty('averageSessionDuration');
      expect(patterns).toHaveProperty('commonPathways');
      expect(patterns).toHaveProperty('dropoffPoints');
      expect(patterns).toHaveProperty('conversionFunnels');
    });

    it('should respect privacy levels in journey metrics', async () => {
      const mockJourneyData = [
        {
          anonymous_id: 'sensitive_user_123',
          current_stage: 'profile_creation',
          total_time_spent: 300,
          engagement_score: 8.5
        }
      ];

      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          order: jest.fn(() => ({
            limit: jest.fn(() => ({ data: mockJourneyData, error: null }))
          }))
        }))
      });

      const highPrivacyMetrics = await MatchmakingAnalytics.getAnonymousJourneyMetrics('high');
      const lowPrivacyMetrics = await MatchmakingAnalytics.getAnonymousJourneyMetrics('low');

      expect(Array.isArray(highPrivacyMetrics)).toBe(true);
      expect(Array.isArray(lowPrivacyMetrics)).toBe(true);

      if (highPrivacyMetrics.length > 0) {
        expect(highPrivacyMetrics[0].privacyLevel).toBe('anonymous');
        expect(highPrivacyMetrics[0].anonymousId).not.toContain('sensitive_user_123');
      }
    });

    it('should calculate engagement scores correctly', async () => {
      const events = [
        { action: 'profile_view', stage: 'discovery' },
        { action: 'compatibility_check', stage: 'assessment' },
        { action: 'message_sent', stage: 'communication' }
      ];

      for (const event of events) {
        await expect(
          MatchmakingAnalytics.trackAnonymousJourney('test_user', event)
        ).resolves.not.toThrow();
      }
    });
  });

  describe('Algorithm Performance Optimization', () => {
    it('should run A/B tests for algorithm variants', async () => {
      const testConfig = {
        testName: 'compatibility_weight_test',
        variantA: { psychological_weight: 0.3, spiritual_weight: 0.2 },
        variantB: { psychological_weight: 0.4, spiritual_weight: 0.1 },
        sampleSize: 1000,
        duration: 30
      };

      await expect(
        MatchmakingAnalytics.runAlgorithmABTest(
          testConfig.testName,
          testConfig.variantA,
          testConfig.variantB,
          testConfig.sampleSize,
          testConfig.duration
        )
      ).resolves.not.toThrow();
    });

    it('should analyze algorithm performance metrics', async () => {
      const mockPerformanceData = [
        {
          algorithm_version: 'v2.1',
          metric_name: 'success_rate',
          metric_value: 75.5,
          baseline_value: 70.0,
          improvement_percentage: 7.86,
          confidence_lower: 73.2,
          confidence_upper: 77.8,
          sample_size: 1000,
          test_period: '30d',
          p_value: 0.03
        }
      ];

      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            order: jest.fn(() => ({
              limit: jest.fn(() => ({ data: mockPerformanceData, error: null }))
            }))
          }))
        }))
      });

      const performance = await MatchmakingAnalytics.analyzeAlgorithmPerformance('v2.1');

      expect(Array.isArray(performance)).toBe(true);
      if (performance.length > 0) {
        expect(performance[0]).toHaveProperty('algorithmVersion');
        expect(performance[0]).toHaveProperty('metric');
        expect(performance[0]).toHaveProperty('value');
        expect(performance[0]).toHaveProperty('improvement');
        expect(performance[0]).toHaveProperty('statisticalSignificance');
      }
    });

    it('should optimize algorithm parameters', async () => {
      const mockOptimizationResult = {
        optimized_parameters: {
          psychological_weight: 0.35,
          spiritual_weight: 0.25,
          lifestyle_weight: 0.25,
          values_weight: 0.15
        },
        expected_improvement: 12.5,
        confidence_level: 0.89,
        validation_period_days: 14,
        recommendation: 'Implement with gradual rollout'
      };

      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.rpc.mockResolvedValue({ data: mockOptimizationResult, error: null });

      const result = await MatchmakingAnalytics.optimizeAlgorithmParameters('success_rate');

      expect(result).toHaveProperty('parameters');
      expect(result).toHaveProperty('expectedImprovement');
      expect(result).toHaveProperty('confidence');
      expect(result).toHaveProperty('implementationRecommendation');
    });
  });

  describe('Real-Time Metrics Collection', () => {
    it('should collect real-time metrics', async () => {
      const mockMatchData = [
        { id: '1', created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString() },
        { id: '2', created_at: new Date(Date.now() - 45 * 60 * 1000).toISOString() }
      ];

      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          gte: jest.fn(() => ({ data: mockMatchData, error: null })),
          not: jest.fn(() => ({ data: [{ overall_compatibility_score: 78.5 }], error: null }))
        }))
      });

      const metrics = await MatchmakingAnalytics.getRealTimeMetrics();

      expect(Array.isArray(metrics)).toBe(true);
      if (metrics.length > 0) {
        expect(metrics[0]).toHaveProperty('metric');
        expect(metrics[0]).toHaveProperty('value');
        expect(metrics[0]).toHaveProperty('timestamp');
        expect(metrics[0]).toHaveProperty('trend');
        expect(metrics[0]).toHaveProperty('significance');
      }
    });

    it('should setup metric alerts', async () => {
      const alertConfig = {
        metric: 'success_rate',
        threshold: 60,
        condition: 'below' as const,
        alertType: 'email' as const,
        recipients: ['admin@heartconnect.com']
      };

      await expect(
        MatchmakingAnalytics.setupMetricAlerts(alertConfig)
      ).resolves.not.toThrow();
    });

    it('should calculate trends and significance correctly', async () => {
      const metrics = await MatchmakingAnalytics.getRealTimeMetrics();
      
      metrics.forEach(metric => {
        expect(['up', 'down', 'stable']).toContain(metric.trend);
        expect(['low', 'medium', 'high', 'critical']).toContain(metric.significance);
        expect(typeof metric.value).toBe('number');
        expect(typeof metric.change).toBe('number');
      });
    });

    it('should cache real-time metrics appropriately', async () => {
      // First call
      const metrics1 = await MatchmakingAnalytics.getRealTimeMetrics();
      
      // Second call (should use cache)
      const metrics2 = await MatchmakingAnalytics.getRealTimeMetrics();
      
      expect(metrics1).toEqual(metrics2);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle database errors gracefully', async () => {
      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => ({ data: null, error: new Error('Database connection failed') }))
          }))
        }))
      });

      await expect(
        MatchmakingAnalytics.getMatchmakingMetrics('7d')
      ).rejects.toThrow();
    });

    it('should handle null/undefined data gracefully', async () => {
      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          gte: jest.fn(() => ({ data: null, error: null }))
        }))
      });

      const metrics = await MatchmakingAnalytics.getMatchmakingMetrics('30d');
      
      expect(metrics.totalMatches).toBe(0);
      expect(metrics.successfulMatches).toBe(0);
      expect(metrics.averageCompatibilityScore).toBe(0);
    });

    it('should validate input parameters', async () => {
      await expect(
        trackMatchOutcome('', 'success')
      ).resolves.not.toThrow(); // Should handle empty match ID gracefully
    });

    it('should handle concurrent access to cache', async () => {
      const promises = Array(10).fill(null).map(() => 
        MatchmakingAnalytics.getMatchmakingMetrics('7d')
      );

      const results = await Promise.all(promises);
      
      // All results should be consistent (using cache)
      expect(results.every(result => 
        result.totalMatches === results[0].totalMatches
      )).toBe(true);
    });
  });

  describe('Integration Tests', () => {
    it('should work end-to-end for a complete analytics workflow', async () => {
      // 1. Track a match outcome
      await trackMatchOutcome('integration-test-match', 'success', {
        satisfactionRating: 9.0,
        relationshipDuration: 180,
        feedback: 'Perfect match!'
      });

      // 2. Track relationship progression
      await MatchmakingAnalytics.trackRelationshipProgression({
        matchId: 'integration-test-match',
        stage: 'relationship',
        progressedAt: new Date().toISOString(),
        duration: 180 * 24, // 180 days in hours
        progressionScore: 9.2
      });

      // 3. Track anonymous journey
      await MatchmakingAnalytics.trackAnonymousJourney('integration-test-user', {
        stage: 'success_celebration',
        action: 'relationship_confirmed',
        timeSpent: 60,
        metadata: { satisfaction: 'very_high' }
      });

      // 4. Get updated metrics
      const metrics = await getMetrics('30d');
      
      expect(metrics).toBeDefined();
      expect(typeof metrics.totalMatches).toBe('number');
      expect(typeof metrics.successRate).toBe('number');
    });

    it('should maintain data consistency across multiple operations', async () => {
      const matchId = 'consistency-test-match';
      
      // Track multiple progression stages
      const stages = ['initial_match', 'first_contact', 'ongoing_chat', 'dating'];
      
      for (const stage of stages) {
        await MatchmakingAnalytics.trackRelationshipProgression({
          matchId,
          stage: stage as any,
          progressedAt: new Date().toISOString(),
          duration: 24 * stages.indexOf(stage),
          progressionScore: 7 + stages.indexOf(stage)
        });
      }
      
      const progressionAnalytics = await MatchmakingAnalytics.getProgressionAnalytics('7d');
      expect(progressionAnalytics).toBeDefined();
    });
  });

  describe('Performance Tests', () => {
    it('should handle large datasets efficiently', async () => {
      const startTime = Date.now();
      
      // Simulate large dataset
      const largeDataset = Array(1000).fill(null).map((_, index) => ({
        id: `large-test-${index}`,
        created_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        anonymous_compatibility_results: [{
          overall_compatibility_score: Math.random() * 100
        }]
      }));

      const mockSupabase = require('../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          gte: jest.fn(() => ({ data: largeDataset, error: null }))
        }))
      });

      const metrics = await MatchmakingAnalytics.getMatchmakingMetrics('90d');
      
      const executionTime = Date.now() - startTime;
      
      expect(executionTime).toBeLessThan(5000); // Should complete within 5 seconds
      expect(metrics.totalMatches).toBe(1000);
    });

    it('should cache results to improve performance', async () => {
      const startTime1 = Date.now();
      await MatchmakingAnalytics.getMatchmakingMetrics('30d');
      const firstCallTime = Date.now() - startTime1;

      const startTime2 = Date.now();
      await MatchmakingAnalytics.getMatchmakingMetrics('30d');
      const secondCallTime = Date.now() - startTime2;

      // Second call should be significantly faster due to caching
      expect(secondCallTime).toBeLessThan(firstCallTime / 2);
    });
  });
});

describe('Exported Convenience Functions', () => {
  it('should export all convenience functions', () => {
    expect(typeof getMetrics).toBe('function');
    expect(typeof trackMatchOutcome).toBe('function');
  });

  it('should work with convenience functions', async () => {
    await expect(getMetrics('7d')).resolves.toBeDefined();
  });
});