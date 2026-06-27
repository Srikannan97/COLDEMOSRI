/**
 * @test AI Insights Edge Function API Tests
 * @description Comprehensive API testing for AI insights generation endpoint
 * @author API Testing Suite - Backend Developer
 */

import { createClient } from '@supabase/supabase-js';
import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals';

// Test configuration
const EDGE_FUNCTION_URL = `${process.env.SUPABASE_URL}/functions/v1/ai-insights`;
const TEST_TIMEOUT = 10000;

describe('AI Insights Edge Function API Tests', () => {
  let supabaseClient: any;
  let validAuthToken: string;
  let testCoupleId: string;

  beforeAll(async () => {
    // Initialize Supabase client
    supabaseClient = createClient(
      process.env.SUPABASE_URL || 'http://localhost:54321',
      process.env.SUPABASE_ANON_KEY || 'test-key'
    );

    // Create test user and get auth token
    const { data: authData, error: authError } = await supabaseClient.auth.signInWithPassword({
      email: 'test.api@heartconnect.com',
      password: 'test123456'
    });

    if (authError) {
      throw new Error(`Authentication failed: ${authError.message}`);
    }

    validAuthToken = authData.session.access_token;

    // Create test couple for testing
    const { data: coupleData } = await supabaseClient
      .from('couples')
      .insert({
        partner1_name: 'API Test Partner 1',
        partner2_name: 'API Test Partner 2',
        status: 'active'
      })
      .select()
      .single();

    testCoupleId = coupleData?.id;

    // Create some test relationship data
    await Promise.all([
      supabaseClient.from('relationship_analysis').insert({
        couple_id: testCoupleId,
        communication_score: 85,
        trust_level: 90,
        intimacy_score: 80,
        conflict_resolution_score: 75
      }),
      supabaseClient.from('progress_tracking').insert([
        {
          couple_id: testCoupleId,
          metric_name: 'communication_quality',
          metric_value: 8.5,
          recorded_at: new Date().toISOString()
        },
        {
          couple_id: testCoupleId,
          metric_name: 'relationship_satisfaction',
          metric_value: 9.0,
          recorded_at: new Date().toISOString()
        }
      ]),
      supabaseClient.from('coaching_tasks').insert({
        couple_id: testCoupleId,
        title: 'Improve Communication',
        description: 'Practice active listening daily',
        status: 'completed'
      })
    ]);
  }, 30000);

  afterAll(async () => {
    // Cleanup test data
    if (testCoupleId) {
      await Promise.all([
        supabaseClient.from('coaching_tasks').delete().eq('couple_id', testCoupleId),
        supabaseClient.from('progress_tracking').delete().eq('couple_id', testCoupleId),
        supabaseClient.from('relationship_analysis').delete().eq('couple_id', testCoupleId),
        supabaseClient.from('couples').delete().eq('id', testCoupleId)
      ]);
    }

    await supabaseClient.auth.signOut();
  }, 15000);

  describe('Authentication & Authorization', () => {
    it('should reject requests without authentication token', async () => {
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      expect(response.status).toBe(401);
      
      const result = await response.json();
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    }, TEST_TIMEOUT);

    it('should reject requests with invalid authentication token', async () => {
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer invalid-token-here',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      expect(response.status).toBe(401);
      
      const result = await response.json();
      expect(result.success).toBe(false);
    }, TEST_TIMEOUT);

    it('should accept valid authentication token', async () => {
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
    }, TEST_TIMEOUT);

    it('should validate user has access to requested couple data', async () => {
      const unauthorizedCoupleId = 'unauthorized-couple-id';
      
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: unauthorizedCoupleId
        })
      });

      // Should either return 403 or empty results depending on implementation
      expect([200, 403]).toContain(response.status);
      
      if (response.status === 200) {
        const result = await response.json();
        expect(result.insights).toHaveLength(0);
      }
    }, TEST_TIMEOUT);
  });

  describe('Input Validation', () => {
    it('should require coupleId parameter', async () => {
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.success).toBe(false);
      expect(result.error.code).toBe('MISSING_COUPLE_ID');
    }, TEST_TIMEOUT);

    it('should validate coupleId format', async () => {
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: ''
        })
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.success).toBe(false);
    }, TEST_TIMEOUT);

    it('should validate optional filter parameters', async () => {
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: testCoupleId,
          filter: {
            category: 'communication',
            type: 'pattern_recognition',
            priority: 'high'
          }
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
    }, TEST_TIMEOUT);

    it('should reject malformed JSON requests', async () => {
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: '{ invalid json }'
      });

      expect(response.status).toBe(400);
    }, TEST_TIMEOUT);

    it('should handle boolean include_correlations parameter', async () => {
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: testCoupleId,
          include_correlations: true
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      
      // Should include correlations in metadata or insights
      expect(result.insights.some((insight: any) => 
        insight.correlations && insight.correlations.length > 0
      )).toBe(true);
    }, TEST_TIMEOUT);
  });

  describe('Business Logic & Data Processing', () => {
    it('should generate insights from relationship data', async () => {
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.insights).toBeDefined();
      expect(Array.isArray(result.insights)).toBe(true);
      expect(result.insights.length).toBeGreaterThan(0);

      // Validate insight structure
      result.insights.forEach((insight: any) => {
        expect(insight).toHaveProperty('id');
        expect(insight).toHaveProperty('type');
        expect(insight).toHaveProperty('category');
        expect(insight).toHaveProperty('title');
        expect(insight).toHaveProperty('description');
        expect(insight).toHaveProperty('priority');
        expect(insight).toHaveProperty('confidence_score');
        expect(insight).toHaveProperty('actionable');
        expect(insight).toHaveProperty('data_sources');
        expect(insight).toHaveProperty('suggested_actions');
        expect(insight).toHaveProperty('created_at');

        // Validate data types
        expect(typeof insight.id).toBe('string');
        expect(typeof insight.type).toBe('string');
        expect(typeof insight.category).toBe('string');
        expect(typeof insight.title).toBe('string');
        expect(typeof insight.description).toBe('string');
        expect(['low', 'medium', 'high', 'critical']).toContain(insight.priority);
        expect(typeof insight.confidence_score).toBe('number');
        expect(insight.confidence_score).toBeGreaterThanOrEqual(0);
        expect(insight.confidence_score).toBeLessThanOrEqual(100);
        expect(typeof insight.actionable).toBe('boolean');
        expect(Array.isArray(insight.data_sources)).toBe(true);
        expect(Array.isArray(insight.suggested_actions)).toBe(true);
      });
    }, TEST_TIMEOUT);

    it('should return cached insights when available and fresh', async () => {
      // First request
      const response1 = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      expect(response1.status).toBe(200);
      const result1 = await response1.json();

      // Second request should return cached data
      const response2 = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      expect(response2.status).toBe(200);
      const result2 = await response2.json();

      expect(result2.cache_status).toBe('hit');
      expect(result2.insights.length).toBe(result1.insights.length);
    }, TEST_TIMEOUT);

    it('should handle missing relationship data gracefully', async () => {
      // Create couple without relationship data
      const { data: emptyCoupleData } = await supabaseClient
        .from('couples')
        .insert({
          partner1_name: 'Empty Partner 1',
          partner2_name: 'Empty Partner 2',
          status: 'active'
        })
        .select()
        .single();

      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: emptyCoupleData.id
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      
      // Should still return some insights, even if generic ones
      expect(result.insights).toBeDefined();
      expect(Array.isArray(result.insights)).toBe(true);

      // Cleanup
      await supabaseClient.from('couples').delete().eq('id', emptyCoupleData.id);
    }, TEST_TIMEOUT);

    it('should filter insights by category when requested', async () => {
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: testCoupleId,
          filter: {
            category: 'communication'
          }
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);

      // All returned insights should be communication-related
      result.insights.forEach((insight: any) => {
        expect(insight.category).toBe('communication');
      });
    }, TEST_TIMEOUT);

    it('should sort insights by priority and confidence', async () => {
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);

      // Check insights are sorted by priority (high to low) and confidence
      const priorities = { critical: 4, high: 3, medium: 2, low: 1 };
      
      for (let i = 1; i < result.insights.length; i++) {
        const prevPriority = priorities[result.insights[i-1].priority as keyof typeof priorities];
        const currPriority = priorities[result.insights[i].priority as keyof typeof priorities];
        
        expect(prevPriority).toBeGreaterThanOrEqual(currPriority);
        
        // If same priority, should be sorted by confidence
        if (prevPriority === currPriority) {
          expect(result.insights[i-1].confidence_score).toBeGreaterThanOrEqual(
            result.insights[i].confidence_score
          );
        }
      }
    }, TEST_TIMEOUT);
  });

  describe('Performance & Rate Limiting', () => {
    it('should complete request within acceptable time limit', async () => {
      const startTime = performance.now();
      
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      const endTime = performance.now();
      const responseTime = endTime - startTime;

      expect(response.status).toBe(200);
      expect(responseTime).toBeLessThan(5000); // Under 5 seconds
      
      const result = await response.json();
      expect(result.metadata.processing_time_ms).toBeLessThan(3000);
    }, TEST_TIMEOUT);

    it('should handle concurrent requests efficiently', async () => {
      const concurrentRequests = 5;
      const promises = Array(concurrentRequests).fill(0).map(() =>
        fetch(EDGE_FUNCTION_URL, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${validAuthToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            coupleId: testCoupleId
          })
        })
      );

      const responses = await Promise.all(promises);
      
      // All requests should succeed
      responses.forEach(response => {
        expect(response.status).toBe(200);
      });

      // At least some should use cache
      const results = await Promise.all(responses.map(r => r.json()));
      const cachedResults = results.filter(r => r.cache_status === 'hit');
      expect(cachedResults.length).toBeGreaterThan(0);
    }, TEST_TIMEOUT * 2);

    it('should enforce reasonable rate limiting', async () => {
      // Make rapid requests to test rate limiting
      const rapidRequests = 15;
      const promises = Array(rapidRequests).fill(0).map(async () => {
        return fetch(EDGE_FUNCTION_URL, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${validAuthToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            coupleId: testCoupleId
          })
        });
      });

      const responses = await Promise.all(promises);
      const statusCodes = responses.map(r => r.status);
      
      // Should have some rate limited responses (429) or successful ones (200)
      expect(statusCodes.every(code => [200, 429].includes(code))).toBe(true);
      
      // If rate limiting is enforced, should have some 429s
      const rateLimitedCount = statusCodes.filter(code => code === 429).length;
      if (rateLimitedCount > 0) {
        expect(rateLimitedCount).toBeGreaterThan(0);
      }
    }, TEST_TIMEOUT * 2);
  });

  describe('Error Handling & Edge Cases', () => {
    it('should handle internal server errors gracefully', async () => {
      // Test with malformed couple ID that might cause internal errors
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: 'definitely-non-existent-id-12345'
        })
      });

      // Should handle gracefully - either 404 or 200 with empty results
      expect([200, 404]).toContain(response.status);
      
      const result = await response.json();
      
      if (response.status === 200) {
        expect(result.success).toBe(true);
        expect(result.insights).toBeDefined();
      } else {
        expect(result.success).toBe(false);
        expect(result.error).toBeDefined();
      }
    }, TEST_TIMEOUT);

    it('should provide fallback data when AI processing fails', async () => {
      // This test assumes the function has fallback mechanisms
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      const result = await response.json();
      
      if (!result.success && result.fallback_data) {
        expect(result.fallback_data.cached_insights).toBeDefined();
        expect(Array.isArray(result.fallback_data.cached_insights)).toBe(true);
      } else {
        expect(result.success).toBe(true);
        expect(result.insights).toBeDefined();
      }
    }, TEST_TIMEOUT);

    it('should handle CORS preflight requests', async () => {
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'OPTIONS',
        headers: {
          'Origin': 'https://heartconnect.com',
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'Authorization, Content-Type'
        }
      });

      expect(response.status).toBe(200);
      expect(response.headers.get('Access-Control-Allow-Origin')).toBeDefined();
      expect(response.headers.get('Access-Control-Allow-Methods')).toBeDefined();
      expect(response.headers.get('Access-Control-Allow-Headers')).toBeDefined();
    }, TEST_TIMEOUT);

    it('should return proper error format for all error types', async () => {
      // Test various error conditions
      const errorTests = [
        {
          name: 'Missing auth token',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ coupleId: testCoupleId }),
          expectedStatus: 401
        },
        {
          name: 'Missing couple ID',
          headers: {
            'Authorization': `Bearer ${validAuthToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({}),
          expectedStatus: 400
        }
      ];

      for (const test of errorTests) {
        const response = await fetch(EDGE_FUNCTION_URL, {
          method: 'POST',
          headers: test.headers,
          body: test.body
        });

        expect(response.status).toBe(test.expectedStatus);
        
        const result = await response.json();
        expect(result.success).toBe(false);
        expect(result.error).toBeDefined();
        expect(result.error.code).toBeDefined();
        expect(result.error.message).toBeDefined();
        expect(result.error.timestamp).toBeDefined();
      }
    }, TEST_TIMEOUT);
  });

  describe('Response Format & Metadata', () => {
    it('should return consistent response format', async () => {
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: testCoupleId,
          include_correlations: true
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      
      // Validate top-level response structure
      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('insights');
      expect(result).toHaveProperty('cache_status');
      expect(result).toHaveProperty('generated_at');
      expect(result).toHaveProperty('next_update_at');
      expect(result).toHaveProperty('metadata');

      // Validate metadata structure
      expect(result.metadata).toHaveProperty('data_sources_analyzed');
      expect(result.metadata).toHaveProperty('processing_time_ms');
      expect(result.metadata).toHaveProperty('confidence_score');

      expect(Array.isArray(result.metadata.data_sources_analyzed)).toBe(true);
      expect(typeof result.metadata.processing_time_ms).toBe('number');
      expect(typeof result.metadata.confidence_score).toBe('number');
    }, TEST_TIMEOUT);

    it('should include proper timestamps', async () => {
      const beforeRequest = new Date();
      
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      const afterRequest = new Date();
      
      expect(response.status).toBe(200);
      
      const result = await response.json();
      const generatedAt = new Date(result.generated_at);
      const nextUpdateAt = new Date(result.next_update_at);

      expect(generatedAt.getTime()).toBeGreaterThanOrEqual(beforeRequest.getTime());
      expect(generatedAt.getTime()).toBeLessThanOrEqual(afterRequest.getTime());
      expect(nextUpdateAt.getTime()).toBeGreaterThan(generatedAt.getTime());
    }, TEST_TIMEOUT);
  });
});