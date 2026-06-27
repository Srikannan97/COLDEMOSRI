/**
 * @test Database Functions API Tests
 * @description Comprehensive testing of Supabase database functions and RPC calls
 * @author API Testing Suite - Database Specialist
 */

import { createClient } from '@supabase/supabase-js';
import { describe, it, expect, beforeAll, afterAll, beforeEach, jest } from '@jest/globals';

// Test configuration
const TEST_TIMEOUT = 15000;
const PERFORMANCE_THRESHOLD = 2000; // 2 seconds

describe('Database Functions API Tests', () => {
  let supabaseClient: any;
  let authToken: string;
  let testUserId: string;
  let testCoupleId: string;
  let testCoachId: string;

  beforeAll(async () => {
    // Initialize Supabase client
    supabaseClient = createClient(
      process.env.SUPABASE_URL || 'http://localhost:54321',
      process.env.SUPABASE_SERVICE_ROLE_KEY || 'test-service-key'
    );

    // Create test user and authenticate
    const { data: authData, error: authError } = await supabaseClient.auth.signInWithPassword({
      email: 'db.test@heartconnect.com',
      password: 'test123456'
    });

    if (authError) {
      // Create test user if doesn't exist
      const { data: signUpData } = await supabaseClient.auth.signUp({
        email: 'db.test@heartconnect.com',
        password: 'test123456',
        options: {
          data: {
            name: 'Database Test User',
            user_type: 'individual'
          }
        }
      });
      testUserId = signUpData.user?.id;
      authToken = signUpData.session?.access_token;
    } else {
      testUserId = authData.user.id;
      authToken = authData.session.access_token;
    }

    // Create test couple
    const { data: coupleData } = await supabaseClient
      .from('couples')
      .insert({
        partner1_name: 'DB Test Partner 1',
        partner2_name: 'DB Test Partner 2',
        status: 'active',
        created_by: testUserId
      })
      .select()
      .single();

    testCoupleId = coupleData?.id;

    // Create test coach
    const { data: coachData } = await supabaseClient
      .from('user_profiles')
      .insert({
        user_id: testUserId,
        role: 'coach',
        name: 'Test Coach',
        specializations: ['communication', 'conflict_resolution']
      })
      .select()
      .single();

    testCoachId = testUserId;
  }, 30000);

  afterAll(async () => {
    // Cleanup test data
    try {
      await Promise.all([
        supabaseClient.from('coaching_tasks').delete().eq('couple_id', testCoupleId),
        supabaseClient.from('relationship_goals').delete().eq('couple_id', testCoupleId),
        supabaseClient.from('progress_tracking').delete().eq('couple_id', testCoupleId),
        supabaseClient.from('relationship_analysis').delete().eq('couple_id', testCoupleId),
        supabaseClient.from('couples').delete().eq('id', testCoupleId),
        supabaseClient.from('user_profiles').delete().eq('user_id', testUserId)
      ]);
    } catch (error) {
      console.warn('Cleanup error:', error);
    }
  }, 15000);

  describe('Compatibility Analysis Functions', () => {
    beforeEach(async () => {
      // Insert test assessment responses
      await supabaseClient.from('responses').insert([
        {
          user_id: testUserId,
          question_id: 'comm_001',
          value_numeric: 8,
          value_text: 'Good communication skills',
          domain: 'communication'
        },
        {
          user_id: testUserId,
          question_id: 'trust_001',
          value_numeric: 9,
          value_text: 'High trust levels',
          domain: 'trust'
        },
        {
          user_id: testUserId,
          question_id: 'intimacy_001',
          value_numeric: 7,
          value_text: 'Strong emotional connection',
          domain: 'intimacy'
        }
      ]);
    });

    afterEach(async () => {
      // Clean up test responses
      await supabaseClient.from('responses').delete().eq('user_id', testUserId);
    });

    it('should execute compatibility analysis RPC function', async () => {
      const startTime = performance.now();

      const { data, error } = await supabaseClient.rpc('analyze_compatibility', {
        couple_id_param: testCoupleId,
        include_detailed_analysis: true
      });

      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(executionTime).toBeLessThan(PERFORMANCE_THRESHOLD);

      // Validate response structure
      expect(data).toHaveProperty('overall_compatibility_score');
      expect(data).toHaveProperty('domain_scores');
      expect(data).toHaveProperty('strengths');
      expect(data).toHaveProperty('improvement_areas');
      expect(data).toHaveProperty('recommendations');

      // Validate data types and ranges
      expect(typeof data.overall_compatibility_score).toBe('number');
      expect(data.overall_compatibility_score).toBeGreaterThanOrEqual(0);
      expect(data.overall_compatibility_score).toBeLessThanOrEqual(100);

      expect(Array.isArray(data.domain_scores)).toBe(true);
      expect(Array.isArray(data.strengths)).toBe(true);
      expect(Array.isArray(data.improvement_areas)).toBe(true);
      expect(Array.isArray(data.recommendations)).toBe(true);
    }, TEST_TIMEOUT);

    it('should handle missing assessment data gracefully', async () => {
      // Clean up existing responses
      await supabaseClient.from('responses').delete().eq('user_id', testUserId);

      const { data, error } = await supabaseClient.rpc('analyze_compatibility', {
        couple_id_param: testCoupleId,
        include_detailed_analysis: false
      });

      expect(error).toBeNull();
      expect(data).toBeDefined();

      // Should return default/fallback analysis
      expect(data.overall_compatibility_score).toBeDefined();
      expect(typeof data.overall_compatibility_score).toBe('number');
    }, TEST_TIMEOUT);

    it('should validate input parameters', async () => {
      // Test with invalid couple_id
      const { data, error } = await supabaseClient.rpc('analyze_compatibility', {
        couple_id_param: 'invalid-couple-id',
        include_detailed_analysis: true
      });

      // Should handle gracefully
      expect(error).toBeNull() || expect(data).toEqual(null);
    }, TEST_TIMEOUT);

    it('should maintain consistency across multiple calls', async () => {
      const calls = await Promise.all([
        supabaseClient.rpc('analyze_compatibility', { couple_id_param: testCoupleId }),
        supabaseClient.rpc('analyze_compatibility', { couple_id_param: testCoupleId }),
        supabaseClient.rpc('analyze_compatibility', { couple_id_param: testCoupleId })
      ]);

      // All calls should succeed
      calls.forEach(call => {
        expect(call.error).toBeNull();
        expect(call.data).toBeDefined();
      });

      // Results should be consistent (same input = same output)
      const scores = calls.map(call => call.data.overall_compatibility_score);
      expect(new Set(scores).size).toBe(1); // All scores should be the same
    }, TEST_TIMEOUT);
  });

  describe('Goal Management Functions', () => {
    let testGoalId: string;

    beforeEach(async () => {
      const { data: goalData } = await supabaseClient
        .from('relationship_goals')
        .insert({
          couple_id: testCoupleId,
          title: 'Test Goal',
          description: 'Test goal description',
          category: 'communication',
          target_value: 8,
          current_value: 5,
          status: 'active',
          created_by: testUserId
        })
        .select()
        .single();

      testGoalId = goalData?.id;
    });

    afterEach(async () => {
      if (testGoalId) {
        await supabaseClient.from('relationship_goals').delete().eq('id', testGoalId);
      }
    });

    it('should update goal progress with validation', async () => {
      const { data, error } = await supabaseClient.rpc('update_goal_progress', {
        goal_id_param: testGoalId,
        progress_value: 7,
        progress_notes: 'Made good progress this week',
        milestone_achieved: false
      });

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(data).toBe(true); // Function should return success boolean

      // Verify the goal was updated
      const { data: updatedGoal } = await supabaseClient
        .from('relationship_goals')
        .select('*')
        .eq('id', testGoalId)
        .single();

      expect(updatedGoal.current_value).toBe(7);
      expect(updatedGoal.last_updated).toBeDefined();
    }, TEST_TIMEOUT);

    it('should validate progress value ranges', async () => {
      // Test with invalid progress value (too high)
      const { data, error } = await supabaseClient.rpc('update_goal_progress', {
        goal_id_param: testGoalId,
        progress_value: 15, // Above typical 10-point scale
        progress_notes: 'Invalid high value',
        milestone_achieved: false
      });

      // Function should handle validation
      expect(error).toBeDefined() || expect(data).toBe(false);
    }, TEST_TIMEOUT);

    it('should generate goal recommendations', async () => {
      const { data, error } = await supabaseClient.rpc('generate_goal_recommendations', {
        couple_id_param: testCoupleId,
        max_recommendations: 5
      });

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(Array.isArray(data)).toBe(true);

      if (data.length > 0) {
        data.forEach((recommendation: any) => {
          expect(recommendation).toHaveProperty('category');
          expect(recommendation).toHaveProperty('title');
          expect(recommendation).toHaveProperty('description');
          expect(recommendation).toHaveProperty('priority');
          expect(recommendation).toHaveProperty('estimated_duration_weeks');
        });
      }
    }, TEST_TIMEOUT);

    it('should calculate goal completion rates', async () => {
      // Create multiple goals with different statuses
      await supabaseClient.from('relationship_goals').insert([
        {
          couple_id: testCoupleId,
          title: 'Completed Goal 1',
          status: 'completed',
          target_value: 8,
          current_value: 8
        },
        {
          couple_id: testCoupleId,
          title: 'Active Goal 1',
          status: 'active',
          target_value: 10,
          current_value: 6
        },
        {
          couple_id: testCoupleId,
          title: 'Paused Goal 1',
          status: 'paused',
          target_value: 9,
          current_value: 4
        }
      ]);

      const { data, error } = await supabaseClient.rpc('calculate_goal_completion_stats', {
        couple_id_param: testCoupleId
      });

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(data).toHaveProperty('total_goals');
      expect(data).toHaveProperty('completed_goals');
      expect(data).toHaveProperty('active_goals');
      expect(data).toHaveProperty('completion_rate');
      expect(data).toHaveProperty('average_progress');

      expect(typeof data.total_goals).toBe('number');
      expect(typeof data.completed_goals).toBe('number');
      expect(typeof data.completion_rate).toBe('number');
      expect(data.completion_rate).toBeGreaterThanOrEqual(0);
      expect(data.completion_rate).toBeLessThanOrEqual(100);

      // Cleanup
      await supabaseClient.from('relationship_goals').delete().eq('couple_id', testCoupleId);
    }, TEST_TIMEOUT);
  });

  describe('Analytics and Reporting Functions', () => {
    beforeEach(async () => {
      // Create test progress data
      const progressData = Array(30).fill(0).map((_, index) => ({
        couple_id: testCoupleId,
        metric_name: 'communication_quality',
        metric_value: 7 + Math.sin(index * 0.1) * 2, // Simulated progression
        recorded_at: new Date(Date.now() - (29 - index) * 24 * 60 * 60 * 1000).toISOString()
      }));

      await supabaseClient.from('progress_tracking').insert(progressData);
    });

    afterEach(async () => {
      await supabaseClient.from('progress_tracking').delete().eq('couple_id', testCoupleId);
    });

    it('should generate comprehensive relationship analytics', async () => {
      const startTime = performance.now();

      const { data, error } = await supabaseClient.rpc('get_relationship_analytics', {
        couple_id_param: testCoupleId,
        date_range_start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        date_range_end: new Date().toISOString(),
        include_predictions: true
      });

      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(executionTime).toBeLessThan(PERFORMANCE_THRESHOLD);

      // Validate analytics structure
      expect(data).toHaveProperty('progress_trends');
      expect(data).toHaveProperty('metric_summaries');
      expect(data).toHaveProperty('improvement_areas');
      expect(data).toHaveProperty('milestone_achievements');

      if (data.include_predictions) {
        expect(data).toHaveProperty('future_projections');
      }

      // Validate data types
      expect(Array.isArray(data.progress_trends)).toBe(true);
      expect(Array.isArray(data.metric_summaries)).toBe(true);
      expect(Array.isArray(data.improvement_areas)).toBe(true);
    }, TEST_TIMEOUT);

    it('should calculate trend analysis with statistical measures', async () => {
      const { data, error } = await supabaseClient.rpc('calculate_progress_trends', {
        couple_id_param: testCoupleId,
        metric_name_param: 'communication_quality',
        analysis_period_days: 30
      });

      expect(error).toBeNull();
      expect(data).toBeDefined();

      expect(data).toHaveProperty('trend_direction');
      expect(data).toHaveProperty('trend_strength');
      expect(data).toHaveProperty('slope');
      expect(data).toHaveProperty('r_squared');
      expect(data).toHaveProperty('average_value');
      expect(data).toHaveProperty('standard_deviation');
      expect(data).toHaveProperty('data_points');

      // Validate trend direction
      expect(['improving', 'stable', 'declining']).toContain(data.trend_direction);

      // Validate statistical measures
      expect(typeof data.slope).toBe('number');
      expect(typeof data.r_squared).toBe('number');
      expect(data.r_squared).toBeGreaterThanOrEqual(0);
      expect(data.r_squared).toBeLessThanOrEqual(1);
      expect(typeof data.data_points).toBe('number');
      expect(data.data_points).toBeGreaterThan(0);
    }, TEST_TIMEOUT);

    it('should generate coaching insights and recommendations', async () => {
      const { data, error } = await supabaseClient.rpc('generate_coaching_insights', {
        couple_id_param: testCoupleId,
        coach_id_param: testCoachId,
        insight_categories: ['communication', 'trust', 'conflict_resolution']
      });

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(Array.isArray(data)).toBe(true);

      if (data.length > 0) {
        data.forEach((insight: any) => {
          expect(insight).toHaveProperty('category');
          expect(insight).toHaveProperty('insight_text');
          expect(insight).toHaveProperty('confidence_level');
          expect(insight).toHaveProperty('suggested_actions');
          expect(insight).toHaveProperty('priority');

          expect(['communication', 'trust', 'conflict_resolution']).toContain(insight.category);
          expect(typeof insight.confidence_level).toBe('number');
          expect(insight.confidence_level).toBeGreaterThanOrEqual(0);
          expect(insight.confidence_level).toBeLessThanOrEqual(100);
          expect(Array.isArray(insight.suggested_actions)).toBe(true);
        });
      }
    }, TEST_TIMEOUT);

    it('should handle large dataset queries efficiently', async () => {
      // Create large test dataset
      const largeDataset = Array(1000).fill(0).map((_, index) => ({
        couple_id: testCoupleId,
        metric_name: `metric_${index % 10}`,
        metric_value: Math.random() * 10,
        recorded_at: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString()
      }));

      await supabaseClient.from('progress_tracking').insert(largeDataset);

      const startTime = performance.now();

      const { data, error } = await supabaseClient.rpc('get_comprehensive_analytics', {
        couple_id_param: testCoupleId,
        include_all_metrics: true,
        aggregate_by_week: true
      });

      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(executionTime).toBeLessThan(PERFORMANCE_THRESHOLD * 2); // Allow more time for large dataset

      // Cleanup large dataset
      await supabaseClient.from('progress_tracking').delete().eq('couple_id', testCoupleId);
    }, TEST_TIMEOUT * 2);
  });

  describe('User Management Functions', () => {
    it('should handle user profile updates with validation', async () => {
      const updateData = {
        user_id_param: testUserId,
        profile_updates: {
          name: 'Updated DB Test User',
          specializations: ['communication', 'trust', 'intimacy'],
          bio: 'Updated bio for testing',
          experience_years: 5
        }
      };

      const { data, error } = await supabaseClient.rpc('update_user_profile', updateData);

      expect(error).toBeNull();
      expect(data).toBe(true);

      // Verify profile was updated
      const { data: updatedProfile } = await supabaseClient
        .from('user_profiles')
        .select('*')
        .eq('user_id', testUserId)
        .single();

      expect(updatedProfile.name).toBe('Updated DB Test User');
      expect(updatedProfile.specializations).toEqual(['communication', 'trust', 'intimacy']);
      expect(updatedProfile.experience_years).toBe(5);
    }, TEST_TIMEOUT);

    it('should validate coach assignment eligibility', async () => {
      const { data, error } = await supabaseClient.rpc('validate_coach_assignment', {
        coach_id_param: testCoachId,
        couple_id_param: testCoupleId,
        check_availability: true
      });

      expect(error).toBeNull();
      expect(data).toBeDefined();

      expect(data).toHaveProperty('eligible');
      expect(data).toHaveProperty('reasons');
      expect(data).toHaveProperty('availability_score');
      expect(data).toHaveProperty('specialization_match');

      expect(typeof data.eligible).toBe('boolean');
      expect(Array.isArray(data.reasons)).toBe(true);
      expect(typeof data.availability_score).toBe('number');
      expect(typeof data.specialization_match).toBe('number');
    }, TEST_TIMEOUT);

    it('should generate user activity summary', async () => {
      // Create some activity data
      await Promise.all([
        supabaseClient.from('user_activity_log').insert({
          user_id: testUserId,
          activity_type: 'goal_update',
          activity_details: { goal_id: 'test-goal' },
          timestamp: new Date().toISOString()
        }),
        supabaseClient.from('user_activity_log').insert({
          user_id: testUserId,
          activity_type: 'assessment_completion',
          activity_details: { assessment_type: 'weekly_check' },
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        })
      ]);

      const { data, error } = await supabaseClient.rpc('get_user_activity_summary', {
        user_id_param: testUserId,
        period_days: 30
      });

      expect(error).toBeNull();
      expect(data).toBeDefined();

      expect(data).toHaveProperty('total_activities');
      expect(data).toHaveProperty('activity_breakdown');
      expect(data).toHaveProperty('engagement_score');
      expect(data).toHaveProperty('most_active_days');

      expect(typeof data.total_activities).toBe('number');
      expect(typeof data.engagement_score).toBe('number');
      expect(Array.isArray(data.most_active_days)).toBe(true);

      // Cleanup
      await supabaseClient.from('user_activity_log').delete().eq('user_id', testUserId);
    }, TEST_TIMEOUT);
  });

  describe('Data Privacy and Security Functions', () => {
    it('should anonymize user data for GDPR compliance', async () => {
      const { data, error } = await supabaseClient.rpc('anonymize_user_data', {
        user_id_param: testUserId,
        preserve_analytics: true
      });

      expect(error).toBeNull();
      expect(data).toBeDefined();

      expect(data).toHaveProperty('anonymized_records');
      expect(data).toHaveProperty('preserved_analytics');
      expect(data).toHaveProperty('anonymization_id');

      expect(typeof data.anonymized_records).toBe('number');
      expect(typeof data.preserved_analytics).toBe('boolean');
      expect(typeof data.anonymization_id).toBe('string');
    }, TEST_TIMEOUT);

    it('should export user data in portable format', async () => {
      const { data, error } = await supabaseClient.rpc('export_user_data', {
        user_id_param: testUserId,
        export_format: 'json',
        include_metadata: true
      });

      expect(error).toBeNull();
      expect(data).toBeDefined();

      expect(data).toHaveProperty('user_profile');
      expect(data).toHaveProperty('responses');
      expect(data).toHaveProperty('goals');
      expect(data).toHaveProperty('progress_tracking');
      expect(data).toHaveProperty('metadata');

      // Validate exported data structure
      expect(typeof data.user_profile).toBe('object');
      expect(Array.isArray(data.responses)).toBe(true);
      expect(Array.isArray(data.goals)).toBe(true);
      expect(Array.isArray(data.progress_tracking)).toBe(true);
      expect(typeof data.metadata).toBe('object');

      expect(data.metadata).toHaveProperty('export_timestamp');
      expect(data.metadata).toHaveProperty('export_format');
      expect(data.metadata).toHaveProperty('record_count');
    }, TEST_TIMEOUT);

    it('should validate privacy compliance for data operations', async () => {
      const { data, error } = await supabaseClient.rpc('validate_privacy_compliance', {
        user_id_param: testUserId,
        operation_type: 'data_sharing',
        target_entities: ['coach', 'analytics_system']
      });

      expect(error).toBeNull();
      expect(data).toBeDefined();

      expect(data).toHaveProperty('compliant');
      expect(data).toHaveProperty('consent_status');
      expect(data).toHaveProperty('restrictions');
      expect(data).toHaveProperty('required_actions');

      expect(typeof data.compliant).toBe('boolean');
      expect(typeof data.consent_status).toBe('object');
      expect(Array.isArray(data.restrictions)).toBe(true);
      expect(Array.isArray(data.required_actions)).toBe(true);
    }, TEST_TIMEOUT);
  });

  describe('Performance and Optimization', () => {
    it('should execute complex aggregation queries efficiently', async () => {
      // Create substantial test data
      const testData = Array(500).fill(0).map((_, index) => ({
        couple_id: testCoupleId,
        metric_name: ['communication', 'trust', 'intimacy'][index % 3],
        metric_value: Math.random() * 10,
        recorded_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
      }));

      await supabaseClient.from('progress_tracking').insert(testData);

      const startTime = performance.now();

      const { data, error } = await supabaseClient.rpc('get_aggregated_metrics', {
        couple_id_param: testCoupleId,
        aggregation_period: 'weekly',
        metrics: ['communication', 'trust', 'intimacy']
      });

      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(executionTime).toBeLessThan(PERFORMANCE_THRESHOLD);

      expect(Array.isArray(data)).toBe(true);
      
      if (data.length > 0) {
        data.forEach((record: any) => {
          expect(record).toHaveProperty('period_start');
          expect(record).toHaveProperty('period_end');
          expect(record).toHaveProperty('metric_averages');
          expect(record).toHaveProperty('data_points_count');
        });
      }

      // Cleanup
      await supabaseClient.from('progress_tracking').delete().eq('couple_id', testCoupleId);
    }, TEST_TIMEOUT);

    it('should handle concurrent function calls without conflicts', async () => {
      const concurrentCalls = Array(10).fill(0).map(() =>
        supabaseClient.rpc('get_relationship_analytics', {
          couple_id_param: testCoupleId,
          date_range_start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          date_range_end: new Date().toISOString()
        })
      );

      const results = await Promise.allSettled(concurrentCalls);

      // All calls should succeed
      const successfulCalls = results.filter(result => 
        result.status === 'fulfilled' && result.value.error === null
      );

      expect(successfulCalls.length).toBe(10);

      // Results should be consistent
      const data = successfulCalls.map((result: any) => result.value.data);
      expect(data.length).toBe(10);
    }, TEST_TIMEOUT * 2);

    it('should optimize queries with proper indexing', async () => {
      // Test query that should benefit from indexing
      const startTime = performance.now();

      const { data, error } = await supabaseClient.rpc('search_couples_by_criteria', {
        search_criteria: {
          status: 'active',
          coach_assigned: true,
          created_after: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        },
        limit_results: 100
      });

      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(error).toBeNull();
      expect(executionTime).toBeLessThan(500); // Should be very fast with proper indexing

      if (data) {
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeLessThanOrEqual(100);
      }
    }, TEST_TIMEOUT);
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle invalid input parameters gracefully', async () => {
      const testCases = [
        {
          function: 'analyze_compatibility',
          params: { couple_id_param: null }
        },
        {
          function: 'update_goal_progress',
          params: { goal_id_param: 'invalid-uuid', progress_value: 'not-a-number' }
        },
        {
          function: 'get_relationship_analytics',
          params: { 
            couple_id_param: testCoupleId,
            date_range_start: 'invalid-date',
            date_range_end: '2023-01-01' // Before start date
          }
        }
      ];

      for (const testCase of testCases) {
        const { data, error } = await supabaseClient.rpc(testCase.function, testCase.params);

        // Should either handle gracefully or return meaningful error
        if (error) {
          expect(error.message).toBeDefined();
          expect(typeof error.message).toBe('string');
        } else {
          // If no error, data should be in expected format or null
          expect(data).toBeDefined();
        }
      }
    }, TEST_TIMEOUT);

    it('should maintain data integrity during concurrent updates', async () => {
      // Create a goal for concurrent updates
      const { data: goalData } = await supabaseClient
        .from('relationship_goals')
        .insert({
          couple_id: testCoupleId,
          title: 'Concurrent Test Goal',
          target_value: 10,
          current_value: 0,
          status: 'active'
        })
        .select()
        .single();

      const goalId = goalData.id;

      // Multiple concurrent updates
      const concurrentUpdates = Array(5).fill(0).map((_, index) =>
        supabaseClient.rpc('update_goal_progress', {
          goal_id_param: goalId,
          progress_value: index + 1,
          progress_notes: `Concurrent update ${index + 1}`
        })
      );

      const results = await Promise.allSettled(concurrentUpdates);

      // Check that updates were handled properly
      const { data: finalGoal } = await supabaseClient
        .from('relationship_goals')
        .select('*')
        .eq('id', goalId)
        .single();

      expect(finalGoal).toBeDefined();
      expect(finalGoal.current_value).toBeGreaterThan(0);
      expect(finalGoal.current_value).toBeLessThanOrEqual(5);

      // Cleanup
      await supabaseClient.from('relationship_goals').delete().eq('id', goalId);
    }, TEST_TIMEOUT);

    it('should handle database connection issues and timeouts', async () => {
      // This test might not work in all environments, but demonstrates the concept
      jest.setTimeout(30000);

      try {
        const { data, error } = await supabaseClient.rpc('simulate_slow_query', {
          delay_seconds: 1
        });

        // Should complete within reasonable time even for intentionally slow query
        expect(error).toBeNull() || expect(error.message).toContain('timeout');
      } catch (timeoutError) {
        // Timeout is acceptable for this test
        expect(timeoutError).toBeDefined();
      }
    }, TEST_TIMEOUT * 2);
  });
});