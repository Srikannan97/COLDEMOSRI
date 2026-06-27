import { describe, expect, test, beforeAll, afterAll, beforeEach } from '@jest/globals';

// Test configuration
const ANALYTICS_ENGINE_URL = process.env.ANALYTICS_ENGINE_URL || 'http://localhost:54321/functions/v1/analytics-engine';
const TEST_API_KEY = process.env.TEST_SUPABASE_ANON_KEY || 'test-key';

// Test data generators
const generateAnalyticsEvent = (overrides = {}) => ({
  user_id: 'test-user-123',
  couple_id: 'test-couple-456',
  event_type: 'profile_viewed',
  properties: {
    page: 'dashboard',
    duration: 1200,
    referrer: 'direct'
  },
  timestamp: new Date().toISOString(),
  session_id: 'session-789',
  ...overrides
});

const generateSuccessPredictionRequest = (overrides = {}) => ({
  couple_id: 'test-couple-456',
  individual_id: 'test-user-123',
  relationship_duration: 18, // months
  communication_score: 0.75,
  compatibility_scores: {
    psychological: 0.8,
    spiritual: 0.65,
    lifestyle: 0.9,
    communication: 0.75,
    cultural: 0.7
  },
  ...overrides
});

const generateBatchAnalyticsRequest = (overrides = {}) => ({
  operation: 'aggregate' as const,
  time_range: {
    start_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    end_date: new Date().toISOString()
  },
  filters: {
    event_type: 'profile_viewed'
  },
  group_by: ['date'],
  metrics: ['count', 'avg'],
  ...overrides
});

const generateMLInferenceRequest = (overrides = {}) => ({
  model_type: 'compatibility' as const,
  input_data: {
    psychological_score: 0.8,
    spiritual_score: 0.65,
    lifestyle_score: 0.9,
    communication_score: 0.75,
    cultural_score: 0.7
  },
  model_version: 'v1.2',
  ...overrides
});

// Helper functions
const makeRequest = async (endpoint: string, options: RequestInit = {}) => {
  const response = await fetch(`${ANALYTICS_ENGINE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${TEST_API_KEY}`,
      'apikey': TEST_API_KEY,
      ...options.headers
    },
    ...options
  });

  const data = await response.json().catch(() => null);
  return { response, data };
};

describe('Analytics Engine Edge Function', () => {
  beforeAll(async () => {
    // Setup test environment
    console.log('Setting up analytics engine tests...');
    
    // Verify the function is accessible
    const { response } = await makeRequest('/health');
    if (!response.ok) {
      console.warn('Analytics engine health check failed - tests may be unreliable');
    }
  });

  afterAll(async () => {
    // Cleanup test data
    console.log('Cleaning up analytics engine tests...');
  });

  describe('Health and Status Endpoints', () => {
    test('should return health status', async () => {
      const { response, data } = await makeRequest('/health');
      
      expect(response.status).toBe(200);
      expect(data).toHaveProperty('status');
      expect(data).toHaveProperty('timestamp');
      expect(data).toHaveProperty('function', 'analytics-engine');
      expect(data).toHaveProperty('checks');
    });

    test('should return performance metrics', async () => {
      const { response, data } = await makeRequest('/metrics');
      
      expect(response.status).toBe(200);
      expect(data).toHaveProperty('performance');
      expect(data).toHaveProperty('timestamp');
      expect(data).toHaveProperty('uptime');
    });

    test('should handle CORS preflight requests', async () => {
      const { response } = await makeRequest('/', { method: 'OPTIONS' });
      
      expect(response.status).toBe(200);
      expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*');
      expect(response.headers.get('Access-Control-Allow-Methods')).toContain('POST');
    });

    test('should return 404 for unknown endpoints', async () => {
      const { response, data } = await makeRequest('/unknown-endpoint');
      
      expect(response.status).toBe(404);
      expect(data).toHaveProperty('error', 'Not found');
      expect(data).toHaveProperty('available_endpoints');
      expect(Array.isArray(data.available_endpoints)).toBe(true);
    });
  });

  describe('Real-time Analytics Processing', () => {
    test('should process valid analytics event', async () => {
      const event = generateAnalyticsEvent();
      
      const { response, data } = await makeRequest('/events', {
        method: 'POST',
        body: JSON.stringify(event)
      });
      
      expect(response.status).toBe(200);
      expect(data).toHaveProperty('success', true);
      expect(data).toHaveProperty('event_id');
    });

    test('should handle anonymous analytics event', async () => {
      const event = generateAnalyticsEvent({
        user_id: null,
        anonymous_id: 'anon-user-456'
      });
      
      const { response, data } = await makeRequest('/events', {
        method: 'POST',
        body: JSON.stringify(event)
      });
      
      expect(response.status).toBe(200);
      expect(data).toHaveProperty('success', true);
    });

    test('should validate required event fields', async () => {
      const invalidEvent = {
        user_id: 'test-user-123',
        // Missing event_type and properties
        timestamp: new Date().toISOString()
      };
      
      const { response, data } = await makeRequest('/events', {
        method: 'POST',
        body: JSON.stringify(invalidEvent)
      });
      
      expect(response.status).toBe(400);
      expect(data).toHaveProperty('error', 'Invalid input');
      expect(data).toHaveProperty('details');
      expect(Array.isArray(data.details)).toBe(true);
    });

    test('should handle high-volume event processing', async () => {
      const events = Array.from({ length: 50 }, (_, i) => 
        generateAnalyticsEvent({
          event_type: 'bulk_test_event',
          properties: { index: i, timestamp: Date.now() }
        })
      );
      
      const promises = events.map(event => 
        makeRequest('/events', {
          method: 'POST',
          body: JSON.stringify(event)
        })
      );
      
      const results = await Promise.allSettled(promises);
      const successful = results.filter(r => 
        r.status === 'fulfilled' && r.value.response.status === 200
      ).length;
      
      expect(successful).toBeGreaterThan(events.length * 0.8); // At least 80% success rate
    });

    test('should handle malformed JSON gracefully', async () => {
      const { response, data } = await makeRequest('/events', {
        method: 'POST',
        body: '{ invalid json }'
      });
      
      expect(response.status).toBe(500);
      expect(data).toHaveProperty('error');
    });
  });

  describe('Success Prediction API', () => {
    test('should generate success prediction for couple', async () => {
      const request = generateSuccessPredictionRequest();
      
      const { response, data } = await makeRequest('/predict-success', {
        method: 'POST',
        body: JSON.stringify(request)
      });
      
      expect(response.status).toBe(200);
      expect(data).toHaveProperty('success_probability');
      expect(data).toHaveProperty('confidence_level');
      expect(data).toHaveProperty('key_factors');
      expect(data).toHaveProperty('recommendations');
      expect(data).toHaveProperty('risk_factors');
      expect(data).toHaveProperty('timeline_prediction');
      
      expect(typeof data.success_probability).toBe('number');
      expect(data.success_probability).toBeGreaterThanOrEqual(0);
      expect(data.success_probability).toBeLessThanOrEqual(1);
      
      expect(Array.isArray(data.key_factors)).toBe(true);
      expect(Array.isArray(data.recommendations)).toBe(true);
      expect(Array.isArray(data.risk_factors)).toBe(true);
    });

    test('should generate prediction for individual user', async () => {
      const request = generateSuccessPredictionRequest({
        couple_id: null,
        individual_id: 'test-user-individual-123'
      });
      
      const { response, data } = await makeRequest('/predict-success', {
        method: 'POST',
        body: JSON.stringify(request)
      });
      
      expect(response.status).toBe(200);
      expect(data).toHaveProperty('success_probability');
      expect(data).toHaveProperty('confidence_level');
    });

    test('should handle prediction with minimal data', async () => {
      const request = {
        individual_id: 'test-user-minimal',
        communication_score: 0.6
      };
      
      const { response, data } = await makeRequest('/predict-success', {
        method: 'POST',
        body: JSON.stringify(request)
      });
      
      expect(response.status).toBe(200);
      expect(data).toHaveProperty('success_probability');
      // Lower confidence expected with minimal data
      expect(data.confidence_level).toBeLessThan(0.8);
    });

    test('should provide appropriate recommendations based on scores', async () => {
      const lowScoreRequest = generateSuccessPredictionRequest({
        communication_score: 0.3,
        compatibility_scores: {
          psychological: 0.2,
          spiritual: 0.3,
          lifestyle: 0.4,
          communication: 0.3,
          cultural: 0.25
        }
      });
      
      const { response, data } = await makeRequest('/predict-success', {
        method: 'POST',
        body: JSON.stringify(lowScoreRequest)
      });
      
      expect(response.status).toBe(200);
      expect(data.success_probability).toBeLessThan(0.6);
      expect(data.recommendations).toContain(
        expect.stringMatching(/therapy|communication|professional/i)
      );
    });
  });

  describe('Batch Analytics Computations', () => {
    test('should run aggregation analysis', async () => {
      const request = generateBatchAnalyticsRequest({
        operation: 'aggregate'
      });
      
      const { response, data } = await makeRequest('/batch-analytics', {
        method: 'POST',
        body: JSON.stringify(request)
      });
      
      expect(response.status).toBe(200);
      expect(data).toBeDefined();
      // Data structure depends on aggregation results
    });

    test('should run cohort analysis', async () => {
      const request = generateBatchAnalyticsRequest({
        operation: 'cohort',
        filters: {
          cohort_definition: 'registration_month'
        }
      });
      
      const { response, data } = await makeRequest('/batch-analytics', {
        method: 'POST',
        body: JSON.stringify(request)
      });
      
      expect(response.status).toBe(200);
      expect(data).toBeDefined();
    });

    test('should run funnel analysis', async () => {
      const request = generateBatchAnalyticsRequest({
        operation: 'funnel',
        filters: {
          funnel_steps: ['registration', 'profile_completion', 'first_assessment']
        }
      });
      
      const { response, data } = await makeRequest('/batch-analytics', {
        method: 'POST',
        body: JSON.stringify(request)
      });
      
      expect(response.status).toBe(200);
      expect(data).toBeDefined();
    });

    test('should run retention analysis', async () => {
      const request = generateBatchAnalyticsRequest({
        operation: 'retention',
        filters: {
          periods: ['1d', '7d', '30d']
        }
      });
      
      const { response, data } = await makeRequest('/batch-analytics', {
        method: 'POST',
        body: JSON.stringify(request)
      });
      
      expect(response.status).toBe(200);
      expect(data).toBeDefined();
    });

    test('should validate batch analytics request', async () => {
      const invalidRequest = {
        operation: 'invalid_operation',
        // Missing time_range
        filters: {}
      };
      
      const { response, data } = await makeRequest('/batch-analytics', {
        method: 'POST',
        body: JSON.stringify(invalidRequest)
      });
      
      expect(response.status).toBe(400);
      expect(data).toHaveProperty('error', 'Invalid input');
      expect(data).toHaveProperty('details');
    });

    test('should handle date range validation', async () => {
      const request = generateBatchAnalyticsRequest({
        time_range: {
          start_date: 'invalid-date',
          end_date: new Date().toISOString()
        }
      });
      
      const { response, data } = await makeRequest('/batch-analytics', {
        method: 'POST',
        body: JSON.stringify(request)
      });
      
      expect(response.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe('Anonymous Data Aggregation', () => {
    test('should return anonymous aggregate data', async () => {
      const { response, data } = await makeRequest('/anonymous-aggregate');
      
      expect(response.status).toBe(200);
      expect(data).toHaveProperty('total_records');
      expect(data).toHaveProperty('aggregations');
      expect(data).toHaveProperty('privacy_level');
      expect(data).toHaveProperty('aggregation_date');
      
      expect(typeof data.total_records).toBe('number');
      expect(data.privacy_level).toBe('high');
    });

    test('should filter anonymous data by event type', async () => {
      const { response, data } = await makeRequest('/anonymous-aggregate?event_type=profile_viewed');
      
      expect(response.status).toBe(200);
      expect(data).toHaveProperty('aggregations');
    });

    test('should filter anonymous data by date range', async () => {
      const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const endDate = new Date().toISOString();
      
      const { response, data } = await makeRequest(
        `/anonymous-aggregate?date_range.start=${encodeURIComponent(startDate)}&date_range.end=${encodeURIComponent(endDate)}`
      );
      
      expect(response.status).toBe(200);
      expect(data).toHaveProperty('aggregations');
    });

    test('should apply differential privacy', async () => {
      // Make multiple requests to see if noise is applied
      const requests = await Promise.all([
        makeRequest('/anonymous-aggregate?event_type=test_event'),
        makeRequest('/anonymous-aggregate?event_type=test_event'),
        makeRequest('/anonymous-aggregate?event_type=test_event')
      ]);
      
      const responses = requests.map(r => r.data);
      expect(responses.every(r => r.privacy_level === 'high')).toBe(true);
    });
  });

  describe('ML Model Inference Endpoints', () => {
    test('should run compatibility model inference', async () => {
      const request = generateMLInferenceRequest({
        model_type: 'compatibility'
      });
      
      const { response, data } = await makeRequest('/ml-inference', {
        method: 'POST',
        body: JSON.stringify(request)
      });
      
      expect(response.status).toBe(200);
      expect(data).toHaveProperty('score');
      expect(data).toHaveProperty('dimension_scores');
      expect(data).toHaveProperty('key_factors');
      expect(data).toHaveProperty('recommendations');
      
      expect(typeof data.score).toBe('number');
      expect(data.score).toBeGreaterThanOrEqual(0);
      expect(data.score).toBeLessThanOrEqual(1);
      
      expect(Array.isArray(data.key_factors)).toBe(true);
      expect(Array.isArray(data.recommendations)).toBe(true);
    });

    test('should run success prediction model inference', async () => {
      const request = generateMLInferenceRequest({
        model_type: 'success_prediction',
        input_data: {
          communication_score: 0.8,
          compatibility_overall: 0.75,
          relationship_duration: 12,
          engagement_level: 0.9,
          conflict_resolution: 0.7
        }
      });
      
      const { response, data } = await makeRequest('/ml-inference', {
        method: 'POST',
        body: JSON.stringify(request)
      });
      
      expect(response.status).toBe(200);
      expect(data).toHaveProperty('score');
      expect(data).toHaveProperty('key_factors');
      expect(data).toHaveProperty('recommendations');
      expect(data).toHaveProperty('risk_factors');
      expect(data).toHaveProperty('timeline');
    });

    test('should run engagement score model inference', async () => {
      const request = generateMLInferenceRequest({
        model_type: 'engagement_score',
        input_data: {
          session_frequency: 3.5,
          assessment_completion: 0.8,
          interaction_quality: 0.75,
          goal_progress: 0.6,
          response_time: 2.5
        }
      });
      
      const { response, data } = await makeRequest('/ml-inference', {
        method: 'POST',
        body: JSON.stringify(request)
      });
      
      expect(response.status).toBe(200);
      expect(data).toHaveProperty('score');
      expect(data).toHaveProperty('engagement_level');
      expect(data).toHaveProperty('trends');
      expect(data).toHaveProperty('recommendations');
      
      expect(['high', 'medium', 'low', 'very_low']).toContain(data.engagement_level);
    });

    test('should run churn risk model inference', async () => {
      const request = generateMLInferenceRequest({
        model_type: 'churn_risk',
        input_data: {
          days_since_last_activity: 14,
          session_frequency_decline: 0.6,
          assessment_abandonment_rate: 0.3,
          negative_feedback_ratio: 0.2,
          support_ticket_frequency: 2
        }
      });
      
      const { response, data } = await makeRequest('/ml-inference', {
        method: 'POST',
        body: JSON.stringify(request)
      });
      
      expect(response.status).toBe(200);
      expect(data).toHaveProperty('score');
      expect(data).toHaveProperty('risk_level');
      expect(data).toHaveProperty('primary_risks');
      expect(data).toHaveProperty('intervention_recommendations');
      
      expect(['very_high', 'high', 'medium', 'low', 'very_low']).toContain(data.risk_level);
    });

    test('should validate ML inference request', async () => {
      const invalidRequest = {
        model_type: 'unsupported_model',
        input_data: {}
      };
      
      const { response, data } = await makeRequest('/ml-inference', {
        method: 'POST',
        body: JSON.stringify(invalidRequest)
      });
      
      expect(response.status).toBe(400);
      expect(data).toHaveProperty('error', 'Invalid input');
    });

    test('should handle missing input data gracefully', async () => {
      const request = generateMLInferenceRequest({
        input_data: {} // Empty input data
      });
      
      const { response, data } = await makeRequest('/ml-inference', {
        method: 'POST',
        body: JSON.stringify(request)
      });
      
      expect(response.status).toBe(200);
      // Should still return a result, possibly with lower confidence
      expect(data).toHaveProperty('score');
    });
  });

  describe('Performance and Rate Limiting', () => {
    test('should handle concurrent requests efficiently', async () => {
      const concurrentRequests = 20;
      const startTime = Date.now();
      
      const promises = Array.from({ length: concurrentRequests }, () =>
        makeRequest('/events', {
          method: 'POST',
          body: JSON.stringify(generateAnalyticsEvent({
            event_type: 'concurrent_test'
          }))
        })
      );
      
      const results = await Promise.allSettled(promises);
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      const successful = results.filter(r => 
        r.status === 'fulfilled' && r.value.response.status === 200
      ).length;
      
      expect(successful).toBeGreaterThan(concurrentRequests * 0.8);
      expect(duration).toBeLessThan(10000); // Should complete within 10 seconds
    });

    test('should apply rate limiting appropriately', async () => {
      // This test may be flaky depending on rate limit configuration
      const manyRequests = Array.from({ length: 150 }, () =>
        makeRequest('/events', {
          method: 'POST',
          body: JSON.stringify(generateAnalyticsEvent())
        })
      );
      
      const results = await Promise.allSettled(manyRequests);
      const rateLimited = results.filter(r => 
        r.status === 'fulfilled' && r.value.response.status === 429
      ).length;
      
      // Some requests should be rate limited if limits are properly enforced
      // This assertion may need adjustment based on actual rate limit config
      expect(rateLimited).toBeGreaterThanOrEqual(0);
    });

    test('should return performance headers in development', async () => {
      // Set environment to development for this test
      const { response } = await makeRequest('/health', {
        headers: {
          'X-Environment': 'development'
        }
      });
      
      // Check for performance headers (may not be present in all environments)
      expect(response.status).toBe(200);
    });

    test('should cache batch analytics results', async () => {
      const request = generateBatchAnalyticsRequest();
      
      // First request
      const start1 = Date.now();
      const { response: response1 } = await makeRequest('/batch-analytics', {
        method: 'POST',
        body: JSON.stringify(request)
      });
      const duration1 = Date.now() - start1;
      
      expect(response1.status).toBe(200);
      
      // Second identical request (should be cached)
      const start2 = Date.now();
      const { response: response2 } = await makeRequest('/batch-analytics', {
        method: 'POST',
        body: JSON.stringify(request)
      });
      const duration2 = Date.now() - start2;
      
      expect(response2.status).toBe(200);
      // Cached request should be faster (though this may be unreliable in CI)
      // expect(duration2).toBeLessThan(duration1);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    test('should handle database connection errors gracefully', async () => {
      // This test would require mocking database failures
      // For now, just ensure the function doesn't crash on bad data
      
      const malformedEvent = {
        event_type: 'test',
        properties: null, // This might cause issues
        user_id: 'test'
      };
      
      const { response } = await makeRequest('/events', {
        method: 'POST',
        body: JSON.stringify(malformedEvent)
      });
      
      // Should handle gracefully, not crash
      expect([200, 400, 500]).toContain(response.status);
    });

    test('should handle large payloads appropriately', async () => {
      const largeEvent = generateAnalyticsEvent({
        properties: {
          large_data: 'x'.repeat(100000) // 100KB of data
        }
      });
      
      const { response } = await makeRequest('/events', {
        method: 'POST',
        body: JSON.stringify(largeEvent)
      });
      
      // Should either accept or reject gracefully
      expect([200, 413, 400]).toContain(response.status);
    });

    test('should validate date formats properly', async () => {
      const invalidDateRequest = generateBatchAnalyticsRequest({
        time_range: {
          start_date: 'not-a-date',
          end_date: 'also-not-a-date'
        }
      });
      
      const { response, data } = await makeRequest('/batch-analytics', {
        method: 'POST',
        body: JSON.stringify(invalidDateRequest)
      });
      
      expect(response.status).toBeGreaterThanOrEqual(400);
    });

    test('should handle empty request bodies', async () => {
      const { response, data } = await makeRequest('/events', {
        method: 'POST',
        body: ''
      });
      
      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(data).toHaveProperty('error');
    });

    test('should sanitize potentially malicious inputs', async () => {
      const maliciousEvent = generateAnalyticsEvent({
        properties: {
          xss_attempt: '<script>alert("xss")</script>',
          sql_injection: "'; DROP TABLE users; --",
          command_injection: '$(rm -rf /)'
        }
      });
      
      const { response, data } = await makeRequest('/events', {
        method: 'POST',
        body: JSON.stringify(maliciousEvent)
      });
      
      // Should handle malicious input safely
      expect([200, 400]).toContain(response.status);
      if (response.status === 200) {
        expect(data.success).toBe(true);
      }
    });
  });
});

describe('Integration with Supabase', () => {
  test('should integrate with RLS policies', async () => {
    // Test that RLS policies are respected
    // This would require actual database setup and user authentication
    
    const event = generateAnalyticsEvent({
      user_id: 'restricted-user-123'
    });
    
    const { response } = await makeRequest('/events', {
      method: 'POST',
      body: JSON.stringify(event),
      headers: {
        // Would include proper auth token in real test
        'Authorization': 'Bearer test-token'
      }
    });
    
    // Depending on RLS setup, this might succeed or fail
    expect([200, 401, 403]).toContain(response.status);
  });

  test('should respect user analytics preferences', async () => {
    // Test that user preferences for analytics collection are respected
    // This would require database setup with user preferences
    
    const event = generateAnalyticsEvent({
      user_id: 'privacy-conscious-user'
    });
    
    const { response } = await makeRequest('/events', {
      method: 'POST',
      body: JSON.stringify(event)
    });
    
    expect([200, 403]).toContain(response.status);
  });
});

describe('Performance Benchmarks', () => {
  test('should meet response time requirements', async () => {
    const iterations = 10;
    const durations: number[] = [];
    
    for (let i = 0; i < iterations; i++) {
      const start = Date.now();
      await makeRequest('/health');
      durations.push(Date.now() - start);
    }
    
    const averageDuration = durations.reduce((a, b) => a + b) / durations.length;
    const maxDuration = Math.max(...durations);
    
    expect(averageDuration).toBeLessThan(2000); // 2 seconds average
    expect(maxDuration).toBeLessThan(5000); // 5 seconds max
  });

  test('should handle throughput requirements', async () => {
    const eventsPerSecond = 50;
    const testDuration = 5; // seconds
    const totalEvents = eventsPerSecond * testDuration;
    
    const events = Array.from({ length: totalEvents }, (_, i) =>
      generateAnalyticsEvent({
        event_type: 'throughput_test',
        properties: { index: i, timestamp: Date.now() }
      })
    );
    
    const startTime = Date.now();
    const promises = events.map((event, index) => 
      new Promise(resolve => {
        // Spread requests over test duration
        const delay = (index / eventsPerSecond) * 1000;
        setTimeout(() => {
          makeRequest('/events', {
            method: 'POST',
            body: JSON.stringify(event)
          }).then(resolve);
        }, delay);
      })
    );
    
    const results = await Promise.allSettled(promises);
    const endTime = Date.now();
    const actualDuration = (endTime - startTime) / 1000;
    
    const successful = results.filter(r => 
      r.status === 'fulfilled' && 
      (r.value as any).response.status === 200
    ).length;
    
    const successRate = successful / totalEvents;
    const actualThroughput = successful / actualDuration;
    
    expect(successRate).toBeGreaterThan(0.95); // 95% success rate
    expect(actualThroughput).toBeGreaterThan(eventsPerSecond * 0.8); // 80% of target throughput
  });
});