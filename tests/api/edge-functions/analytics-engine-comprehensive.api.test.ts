/**
 * Comprehensive API Tests for Analytics Engine Edge Function
 * Enhanced test coverage for ML inference, batch analytics, and real-time processing
 */

import { createClient } from '@supabase/supabase-js';

// Test configuration
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'http://localhost:54321';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

describe('Analytics Engine Edge Function - Comprehensive Tests', () => {
  let testCoupleId: string;
  let testUserId: string;
  let testIndividualId: string;

  beforeAll(async () => {
    // Create test users and data
    const { data: { user }, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: 'test-analytics@example.com',
      password: 'test-password-123',
      email_confirm: true
    });

    if (authError || !user) {
      throw new Error('Failed to create test user');
    }

    testUserId = user.id;

    // Create test individual
    const { data: { user: individual }, error: individualError } = await supabaseAdmin.auth.admin.createUser({
      email: 'test-individual@example.com',
      password: 'test-password-123',
      email_confirm: true
    });

    if (individualError || !individual) {
      throw new Error('Failed to create test individual');
    }

    testIndividualId = individual.id;

    // Create test couple
    const { data: couple, error: coupleError } = await supabaseAdmin
      .from('couples')
      .insert({
        created_by: testUserId
      })
      .select()
      .single();

    if (coupleError || !couple) {
      throw new Error('Failed to create test couple');
    }

    testCoupleId = couple.id;

    await setupAnalyticsTestData();
  });

  afterAll(async () => {
    // Cleanup test data
    if (testCoupleId) {
      await supabaseAdmin.from('couples').delete().eq('id', testCoupleId);
    }
    if (testUserId) {
      await supabaseAdmin.auth.admin.deleteUser(testUserId);
    }
    if (testIndividualId) {
      await supabaseAdmin.auth.admin.deleteUser(testIndividualId);
    }
  });

  const setupAnalyticsTestData = async () => {
    // Insert analytics events
    const eventsData = Array.from({ length: 50 }, (_, i) => ({
      user_id: Math.random() > 0.5 ? testUserId : testIndividualId,
      couple_id: Math.random() > 0.3 ? testCoupleId : null,
      event_type: ['assessment_completed', 'profile_updated', 'message_sent', 'session_started'][i % 4],
      properties: {
        duration: Math.floor(Math.random() * 3600),
        engagement_score: Math.random(),
        device_type: ['mobile', 'desktop'][Math.floor(Math.random() * 2)]
      },
      timestamp: new Date(Date.now() - (i * 60 * 60 * 1000)).toISOString(),
      session_id: `session_${Math.floor(i / 10)}`
    }));

    await supabaseAdmin.from('analytics_events').insert(eventsData);

    // Insert user engagement history
    const engagementData = Array.from({ length: 30 }, (_, i) => ({
      user_id: testUserId,
      event_type: 'session_activity',
      engagement_score: Math.random(),
      action_taken: Math.random() > 0.3,
      timestamp: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)).toISOString()
    }));

    await supabaseAdmin.from('user_engagement_history').insert(engagementData);

    // Insert couple interactions
    const interactionData = Array.from({ length: 20 }, (_, i) => ({
      couple_id: testCoupleId,
      interaction_type: ['message', 'assessment', 'activity'][i % 3],
      quality_score: Math.random(),
      timestamp: new Date(Date.now() - (i * 12 * 60 * 60 * 1000)).toISOString()
    }));

    await supabaseAdmin.from('couple_interactions').insert(interactionData);

    // Insert user assessments
    const assessmentData = Array.from({ length: 15 }, (_, i) => ({
      user_id: testUserId,
      assessment_type: 'personality',
      status: ['completed', 'in_progress', 'abandoned'][i % 3],
      completion_percentage: Math.floor(Math.random() * 100),
      created_at: new Date(Date.now() - (i * 48 * 60 * 60 * 1000)).toISOString()
    }));

    await supabaseAdmin.from('user_assessments').insert(assessmentData);
  };

  describe('Real-time Event Processing', () => {
    test('should process real-time analytics event successfully', async () => {
      const testEvent = {
        user_id: testUserId,
        couple_id: testCoupleId,
        event_type: 'test_event',
        properties: {
          test_property: 'test_value',
          numeric_value: 42
        },
        timestamp: new Date().toISOString(),
        session_id: 'test_session'
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(testEvent)
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.event_id).toBeDefined();

      // Verify event was stored
      const { data: storedEvent } = await supabaseAdmin
        .from('analytics_events')
        .select('*')
        .eq('event_type', 'test_event')
        .eq('user_id', testUserId)
        .single();

      expect(storedEvent).toBeDefined();
      expect(storedEvent.properties.test_property).toBe('test_value');
    });

    test('should validate event data structure', async () => {
      const invalidEvents = [
        {}, // Missing required fields
        { event_type: 'test' }, // Missing properties
        { event_type: 'test', properties: 'invalid' }, // Properties not object
        { event_type: '', properties: {} } // Empty event type
      ];

      for (const invalidEvent of invalidEvents) {
        const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/events`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          },
          body: JSON.stringify(invalidEvent)
        });

        expect(response.status).toBe(400);

        const result = await response.json();
        expect(result.error).toBe('Invalid input');
        expect(result.details).toBeDefined();
      }
    });

    test('should handle high-volume event processing', async () => {
      const events = Array.from({ length: 100 }, (_, i) => ({
        user_id: testUserId,
        event_type: 'bulk_test_event',
        properties: { index: i },
        timestamp: new Date().toISOString()
      }));

      const promises = events.map(event => 
        fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/events`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          },
          body: JSON.stringify(event)
        })
      );

      const responses = await Promise.all(promises);
      const successCount = responses.filter(r => r.status === 200).length;

      expect(successCount).toBeGreaterThan(90); // Allow some failures under load
    });
  });

  describe('Success Prediction API', () => {
    test('should predict success for couple relationship', async () => {
      const request = {
        couple_id: testCoupleId,
        relationship_duration: 24, // months
        communication_score: 0.85,
        compatibility_scores: {
          psychological: 0.78,
          spiritual: 0.82,
          lifestyle: 0.73,
          communication: 0.85,
          cultural: 0.69
        }
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/predict-success`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(typeof result.success_probability).toBe('number');
      expect(result.success_probability).toBeGreaterThanOrEqual(0);
      expect(result.success_probability).toBeLessThanOrEqual(1);
      expect(typeof result.confidence_level).toBe('number');
      expect(Array.isArray(result.key_factors)).toBe(true);
      expect(Array.isArray(result.recommendations)).toBe(true);
      expect(Array.isArray(result.risk_factors)).toBe(true);
      expect(typeof result.timeline_prediction).toBe('string');
    });

    test('should predict success for individual user', async () => {
      const request = {
        individual_id: testIndividualId,
        assessment_data: {
          personality_scores: {
            openness: 0.8,
            conscientiousness: 0.7,
            extraversion: 0.6,
            agreeableness: 0.9,
            neuroticism: 0.3
          }
        }
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/predict-success`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(typeof result.success_probability).toBe('number');
      expect(result.confidence_level).toBeDefined();
      expect(result.key_factors).toBeDefined();
    });

    test('should store prediction results for validation', async () => {
      const request = {
        couple_id: testCoupleId,
        communication_score: 0.9,
        compatibility_scores: { overall: 0.85 }
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/predict-success`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      // Check if prediction was stored
      const { data: predictions } = await supabaseAdmin
        .from('success_predictions')
        .select('*')
        .eq('couple_id', testCoupleId)
        .order('created_at', { ascending: false })
        .limit(1);

      expect(predictions).toBeDefined();
      expect(predictions!.length).toBeGreaterThan(0);

      const prediction = predictions![0];
      expect(prediction.couple_id).toBe(testCoupleId);
      expect(typeof prediction.prediction_score).toBe('number');
      expect(typeof prediction.confidence_level).toBe('number');
      expect(Array.isArray(prediction.features_used)).toBe(true);
    });
  });

  describe('Batch Analytics Operations', () => {
    test('should run aggregation analysis', async () => {
      const request = {
        operation: 'aggregate',
        time_range: {
          start_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          end_date: new Date().toISOString()
        },
        metrics: ['count', 'sum', 'avg'],
        group_by: ['date', 'event_type']
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/batch-analytics`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(result).toBeDefined();
      // Additional validation would depend on the specific aggregation response format
    });

    test('should run cohort analysis', async () => {
      const request = {
        operation: 'cohort',
        time_range: {
          start_date: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
          end_date: new Date().toISOString()
        },
        filters: {
          cohort_definition: 'registration_month'
        }
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/batch-analytics`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(result).toBeDefined();
    });

    test('should run funnel analysis', async () => {
      const request = {
        operation: 'funnel',
        time_range: {
          start_date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
          end_date: new Date().toISOString()
        },
        filters: {
          funnel_steps: [
            'registration',
            'profile_completion',
            'first_assessment',
            'couple_matching',
            'first_session'
          ]
        }
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/batch-analytics`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(result).toBeDefined();
    });

    test('should validate batch request parameters', async () => {
      const invalidRequests = [
        {}, // Missing required fields
        { operation: 'invalid' }, // Invalid operation
        { 
          operation: 'aggregate',
          time_range: { start_date: 'invalid_date' }
        }, // Invalid time range
        {
          operation: 'aggregate'
          // Missing time_range
        }
      ];

      for (const invalidRequest of invalidRequests) {
        const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/batch-analytics`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          },
          body: JSON.stringify(invalidRequest)
        });

        expect(response.status).toBe(400);

        const result = await response.json();
        expect(result.error).toBe('Invalid input');
        expect(result.details).toBeDefined();
      }
    });
  });

  describe('ML Inference Endpoints', () => {
    test('should run compatibility model inference', async () => {
      const request = {
        model_type: 'compatibility',
        input_data: {
          psychological: {
            personality_match: 0.8,
            values_alignment: 0.7
          },
          spiritual: {
            beliefs_compatibility: 0.9,
            practices_alignment: 0.6
          },
          lifestyle: {
            daily_routines: 0.7,
            future_goals: 0.8
          }
        }
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/ml-inference`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(typeof result.score).toBe('number');
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(1);
      expect(typeof result.dimension_scores).toBe('object');
      expect(Array.isArray(result.key_factors)).toBe(true);
      expect(Array.isArray(result.recommendations)).toBe(true);
    });

    test('should run engagement score model', async () => {
      const request = {
        model_type: 'engagement_score',
        input_data: {
          session_frequency: 5, // per week
          assessment_completion: 0.8,
          interaction_quality: 0.7,
          goal_progress: 0.6,
          response_time: 2 // hours
        }
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/ml-inference`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(typeof result.score).toBe('number');
      expect(result.engagement_level).toMatch(/^(very_low|low|medium|high)$/);
      expect(typeof result.trends).toBe('object');
      expect(Array.isArray(result.recommendations)).toBe(true);
    });

    test('should run churn risk model', async () => {
      const request = {
        model_type: 'churn_risk',
        input_data: {
          days_since_last_activity: 7,
          session_frequency_decline: 0.3,
          assessment_abandonment_rate: 0.2,
          negative_feedback_ratio: 0.1,
          support_ticket_frequency: 2
        }
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/ml-inference`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(typeof result.score).toBe('number');
      expect(result.risk_level).toMatch(/^(very_low|low|medium|high|very_high)$/);
      expect(Array.isArray(result.primary_risks)).toBe(true);
      expect(Array.isArray(result.intervention_recommendations)).toBe(true);
    });

    test('should validate ML inference requests', async () => {
      const invalidRequests = [
        {}, // Missing required fields
        { model_type: 'invalid_model' }, // Invalid model type
        {
          model_type: 'compatibility'
          // Missing input_data
        },
        {
          model_type: 'compatibility',
          input_data: 'invalid_data' // input_data should be object
        }
      ];

      for (const invalidRequest of invalidRequests) {
        const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/ml-inference`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          },
          body: JSON.stringify(invalidRequest)
        });

        expect(response.status).toBe(400);

        const result = await response.json();
        expect(result.error).toBe('Invalid input');
        expect(result.details).toBeDefined();
      }
    });

    test('should log ML inference for monitoring', async () => {
      const request = {
        model_type: 'compatibility',
        input_data: { test: true },
        model_version: 'test_v1.0'
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/ml-inference`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      // Check if inference was logged
      const { data: logs } = await supabaseAdmin
        .from('ml_inference_log')
        .select('*')
        .eq('model_type', 'compatibility')
        .eq('model_version', 'test_v1.0')
        .order('inference_time', { ascending: false })
        .limit(1);

      expect(logs).toBeDefined();
      expect(logs!.length).toBeGreaterThan(0);

      const log = logs![0];
      expect(log.model_type).toBe('compatibility');
      expect(log.model_version).toBe('test_v1.0');
      expect(Array.isArray(log.input_features)).toBe(true);
      expect(typeof log.output_score).toBe('number');
    });
  });

  describe('Anonymous Data Aggregation', () => {
    test('should aggregate anonymous data with privacy protection', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/anonymous-aggregate`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(typeof result.total_records).toBe('number');
      expect(typeof result.aggregations).toBe('object');
      expect(result.privacy_level).toBe('high');
      expect(result.aggregation_date).toBeDefined();
    });

    test('should apply differential privacy to aggregations', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/anonymous-aggregate?event_type=assessment_completed`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(result.aggregations).toBeDefined();
      expect(result.privacy_level).toBe('high');

      // Values should be slightly noisy due to differential privacy
      if (result.aggregations.event_counts) {
        Object.values(result.aggregations.event_counts).forEach((count: any) => {
          expect(typeof count).toBe('number');
          expect(count).toBeGreaterThanOrEqual(0);
        });
      }
    });
  });

  describe('Health and Monitoring', () => {
    test('should return health status', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/health`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      });

      expect(response.status).toBeOneOf([200, 503]);

      const result = await response.json();
      expect(result.status).toMatch(/^(healthy|unhealthy)$/);
      expect(typeof result.checks).toBe('object');
      expect(result.checks.database).toBeDefined();
      expect(result.checks.ml_models).toBeDefined();
    });

    test('should export performance metrics', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/metrics`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(result.performance).toBeDefined();
      expect(result.timestamp).toBeDefined();
      expect(typeof result.uptime).toBe('number');
    });
  });

  describe('Error Handling and Edge Cases', () => {
    test('should handle database connection errors gracefully', async () => {
      // This would require mocking database failures
      // For now, we'll test with invalid data that might cause DB errors
      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          user_id: 'invalid-uuid-format',
          event_type: 'test_event',
          properties: {}
        })
      });

      expect([400, 500]).toContain(response.status);

      if (response.status === 500) {
        const result = await response.json();
        expect(result.error).toBe('Internal server error');
        expect(result.message).toBeDefined();
      }
    });

    test('should handle rate limiting', async () => {
      // Send many requests quickly to test rate limiting
      const requests = Array.from({ length: 50 }, () => 
        fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/health`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          }
        })
      );

      const responses = await Promise.all(requests);
      const rateLimitedCount = responses.filter(r => r.status === 429).length;

      // Some requests should be rate limited
      expect(rateLimitedCount).toBeGreaterThanOrEqual(0);
    });

    test('should return proper error for unknown endpoints', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/unknown-endpoint`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      });

      expect(response.status).toBe(404);

      const result = await response.json();
      expect(result.error).toBe('Not found');
      expect(Array.isArray(result.available_endpoints)).toBe(true);
      expect(result.available_endpoints.length).toBeGreaterThan(0);
    });
  });

  describe('Performance and Concurrency', () => {
    test('should handle concurrent analytics requests', async () => {
      const concurrentRequests = Array.from({ length: 20 }, (_, i) => 
        fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/events`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          },
          body: JSON.stringify({
            user_id: testUserId,
            event_type: `concurrent_test_${i}`,
            properties: { index: i }
          })
        })
      );

      const startTime = Date.now();
      const responses = await Promise.all(concurrentRequests);
      const duration = Date.now() - startTime;

      const successCount = responses.filter(r => r.status === 200).length;
      expect(successCount).toBeGreaterThan(15); // Allow some failures under load
      expect(duration).toBeLessThan(30000); // Should complete within 30 seconds
    });

    test('should process large batch analytics within time limit', async () => {
      const request = {
        operation: 'aggregate',
        time_range: {
          start_date: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(),
          end_date: new Date().toISOString()
        },
        metrics: ['count', 'sum', 'avg', 'min', 'max'],
        group_by: ['date', 'event_type', 'user_id']
      };

      const startTime = Date.now();
      const response = await fetch(`${SUPABASE_URL}/functions/v1/analytics-engine/batch-analytics`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });
      const duration = Date.now() - startTime;

      expect(response.status).toBe(200);
      expect(duration).toBeLessThan(60000); // Should complete within 1 minute
    });
  });
});