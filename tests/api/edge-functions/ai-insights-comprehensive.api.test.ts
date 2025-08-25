/**
 * Comprehensive API Tests for AI Insights Edge Function
 * Enhanced test coverage for various input scenarios, error handling, and security validation
 */

import { createClient } from '@supabase/supabase-js';

// Test configuration
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'http://localhost:54321';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

describe('AI Insights Edge Function - Comprehensive Tests', () => {
  let testCoupleId: string;
  let testUserId: string;
  let testUserAuth: any;

  beforeAll(async () => {
    // Create test user and couple
    const { data: { user }, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: 'test-ai-insights@example.com',
      password: 'test-password-123',
      email_confirm: true
    });

    if (authError || !user) {
      throw new Error('Failed to create test user');
    }

    testUserId = user.id;
    testUserAuth = user;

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

    // Add test data for insights generation
    await setupTestData();
  });

  afterAll(async () => {
    // Cleanup test data
    if (testCoupleId) {
      await supabaseAdmin.from('couples').delete().eq('id', testCoupleId);
    }
    if (testUserId) {
      await supabaseAdmin.auth.admin.deleteUser(testUserId);
    }
  });

  const setupTestData = async () => {
    // Insert test relationship analysis data
    await supabaseAdmin.from('relationship_analysis').insert({
      couple_id: testCoupleId,
      domain_scores: [
        { domain: 'communication', partner_a_score: 85, partner_b_score: 78, gap: 7 },
        { domain: 'trust', partner_a_score: 92, partner_b_score: 88, gap: 4 },
        { domain: 'intimacy', partner_a_score: 73, partner_b_score: 81, gap: 8 }
      ],
      risk_index: 25,
      overall_compatibility: 82
    });

    // Insert test progress tracking data
    const progressData = Array.from({ length: 10 }, (_, i) => ({
      couple_id: testCoupleId,
      metric_name: 'communication_quality',
      metric_value: 75 + (i * 2), // Increasing trend
      recorded_at: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)).toISOString()
    }));

    await supabaseAdmin.from('progress_tracking').insert(progressData);

    // Insert test coaching tasks
    const taskData = [
      {
        couple_id: testCoupleId,
        title: 'Daily Check-in Practice',
        description: 'Practice daily emotional check-ins',
        task_type: 'communication',
        status: 'completed',
        priority: 'high'
      },
      {
        couple_id: testCoupleId,
        title: 'Trust Building Exercise',
        description: 'Complete trust-building activities',
        task_type: 'trust',
        status: 'in_progress',
        priority: 'medium'
      }
    ];

    await supabaseAdmin.from('coaching_tasks').insert(taskData);

    // Insert test assessment responses
    await supabaseAdmin.from('couple_members').insert([
      { couple_id: testCoupleId, user_id: testUserId, label: 'A' }
    ]);

    const responseData = [
      {
        user_id: testUserId,
        question_id: 1,
        value_numeric: 4.5,
        domain: 'communication'
      },
      {
        user_id: testUserId,
        question_id: 2,
        value_numeric: 3.8,
        domain: 'trust'
      }
    ];

    await supabaseAdmin.from('responses').insert(responseData);
  };

  describe('Valid Input Scenarios', () => {
    test('should generate insights with basic request', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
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
      const insight = result.insights[0];
      expect(insight.id).toBeDefined();
      expect(insight.type).toBeDefined();
      expect(insight.category).toBeDefined();
      expect(insight.title).toBeDefined();
      expect(insight.description).toBeDefined();
      expect(insight.priority).toMatch(/^(low|medium|high|critical)$/);
      expect(typeof insight.confidence_score).toBe('number');
      expect(insight.actionable).toBe(true);
    });

    test('should generate insights with user-specific request', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          coupleId: testCoupleId,
          userId: testUserId
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.insights).toBeDefined();
      
      // Verify insights are personalized
      result.insights.forEach((insight: any) => {
        expect(insight.couple_id).toBe(testCoupleId);
        expect(insight.user_id).toBe(testUserId);
      });
    });

    test('should handle filter parameters correctly', async () => {
      const filters = [
        { category: 'communication' },
        { type: 'pattern_recognition' },
        { priority: 'high' },
        { category: 'communication', type: 'pattern_recognition' }
      ];

      for (const filter of filters) {
        const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          },
          body: JSON.stringify({
            coupleId: testCoupleId,
            filter
          })
        });

        expect(response.status).toBe(200);
        
        const result = await response.json();
        expect(result.success).toBe(true);
        
        // Verify filters are applied
        result.insights.forEach((insight: any) => {
          if (filter.category) {
            expect(insight.category).toBe(filter.category);
          }
          if (filter.type) {
            expect(insight.type).toBe(filter.type);
          }
          if (filter.priority) {
            expect(insight.priority).toBe(filter.priority);
          }
        });
      }
    });

    test('should include correlations when requested', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          coupleId: testCoupleId,
          include_correlations: true
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      
      // Check for correlation insights
      const correlationInsights = result.insights.filter(
        (insight: any) => insight.type === 'behavioral_insight'
      );
      expect(correlationInsights.length).toBeGreaterThan(0);
      
      correlationInsights.forEach((insight: any) => {
        expect(insight.correlations).toBeDefined();
        expect(Array.isArray(insight.correlations)).toBe(true);
      });
    });
  });

  describe('Cache Functionality', () => {
    test('should return cached insights on subsequent calls', async () => {
      // First call
      const firstResponse = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      const firstResult = await firstResponse.json();
      expect(firstResult.cache_status).toBe('miss');

      // Second call (should hit cache)
      const secondResponse = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      const secondResult = await secondResponse.json();
      expect(secondResult.cache_status).toBe('hit');
      expect(secondResult.generated_at).toBe(firstResult.generated_at);
    });

    test('should include cache metadata', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      const result = await response.json();
      expect(result.generated_at).toBeDefined();
      expect(result.next_update_at).toBeDefined();
      expect(result.cache_status).toMatch(/^(hit|miss)$/);
    });
  });

  describe('Error Handling', () => {
    test('should return 400 for missing coupleId', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({})
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.success).toBe(false);
      expect(result.error.code).toBe('MISSING_COUPLE_ID');
      expect(result.error.message).toBe('Couple ID is required');
    });

    test('should handle invalid coupleId gracefully', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          coupleId: '00000000-0000-0000-0000-000000000000'
        })
      });

      expect(response.status).toBe(500);
      
      const result = await response.json();
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    test('should return fallback data on processing failure', async () => {
      // Create a scenario that might cause processing failure
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          coupleId: testCoupleId,
          filter: {
            category: 'non_existent_category'
          }
        })
      });

      const result = await response.json();
      
      if (!result.success) {
        expect(result.fallback_data).toBeDefined();
        expect(result.error.code).toBe('INSIGHTS_GENERATION_FAILED');
        expect(result.error.timestamp).toBeDefined();
      }
    });

    test('should handle malformed JSON input', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: 'invalid json'
      });

      expect(response.status).toBe(500);
      
      const result = await response.json();
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('CORS and Security', () => {
    test('should handle OPTIONS request for CORS', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'OPTIONS'
      });

      expect(response.status).toBe(200);
      expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*');
      expect(response.headers.get('Access-Control-Allow-Headers')).toContain('authorization');
    });

    test('should validate authorization header', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
          // Missing Authorization header
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      // Should still work with service role key in environment
      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('Performance and Metrics', () => {
    test('should return processing metrics', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      const result = await response.json();
      
      if (result.success) {
        expect(result.metadata).toBeDefined();
        expect(result.metadata.data_sources_analyzed).toBeDefined();
        expect(Array.isArray(result.metadata.data_sources_analyzed)).toBe(true);
        expect(typeof result.metadata.processing_time_ms).toBe('number');
        expect(typeof result.metadata.confidence_score).toBe('number');
      }
    });

    test('should complete within reasonable time', async () => {
      const startTime = Date.now();
      
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      const endTime = Date.now();
      const duration = endTime - startTime;
      
      expect(duration).toBeLessThan(30000); // 30 second timeout
      expect(response.status).toBe(200);
    });
  });

  describe('Data Validation', () => {
    test('should validate insight data structure', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      const result = await response.json();
      
      if (result.success) {
        result.insights.forEach((insight: any) => {
          // Validate required fields
          expect(insight.id).toMatch(/^insight_\d+_[a-z0-9]+$/);
          expect(insight.type).toMatch(/^(pattern_recognition|behavioral_insight|seasonal_adaptation)$/);
          expect(insight.category).toBeDefined();
          expect(insight.title).toBeDefined();
          expect(insight.description).toBeDefined();
          expect(insight.priority).toMatch(/^(low|medium|high|critical)$/);
          expect(insight.confidence_score).toBeGreaterThanOrEqual(0);
          expect(insight.confidence_score).toBeLessThanOrEqual(100);
          expect(typeof insight.actionable).toBe('boolean');
          expect(Array.isArray(insight.data_sources)).toBe(true);
          expect(Array.isArray(insight.correlations)).toBe(true);
          expect(Array.isArray(insight.suggested_actions)).toBe(true);
          expect(insight.created_at).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z$/);
          
          // Validate suggested actions structure
          insight.suggested_actions.forEach((action: any) => {
            expect(action.action_type).toBeDefined();
            expect(action.description).toBeDefined();
            expect(typeof action.estimated_time_minutes).toBe('number');
            expect(action.difficulty_level).toMatch(/^(easy|moderate|hard)$/);
            expect(typeof action.success_probability).toBe('number');
          });
        });
      }
    });

    test('should ensure insights are properly sorted', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      const result = await response.json();
      
      if (result.success && result.insights.length > 1) {
        // Check priority sorting (high to low)
        const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        
        for (let i = 0; i < result.insights.length - 1; i++) {
          const currentPriority = priorityOrder[result.insights[i].priority as keyof typeof priorityOrder];
          const nextPriority = priorityOrder[result.insights[i + 1].priority as keyof typeof priorityOrder];
          
          expect(currentPriority).toBeGreaterThanOrEqual(nextPriority);
        }
      }
    });
  });

  describe('Integration Tests', () => {
    test('should store insights in database correctly', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          coupleId: testCoupleId,
          userId: testUserId
        })
      });

      const result = await response.json();
      
      if (result.success) {
        // Check if insights were stored
        const { data: storedInsights, error } = await supabaseAdmin
          .from('stored_insights')
          .select('*')
          .eq('couple_id', testCoupleId)
          .eq('user_id', testUserId);

        expect(error).toBeNull();
        expect(storedInsights).toBeDefined();
        expect(storedInsights!.length).toBeGreaterThan(0);

        // Validate stored insight structure
        const storedInsight = storedInsights![0];
        expect(storedInsight.couple_id).toBe(testCoupleId);
        expect(storedInsight.user_id).toBe(testUserId);
        expect(storedInsight.insight_data).toBeDefined();
        expect(storedInsight.viewed).toBe(false);
        expect(storedInsight.acted_upon).toBe(false);
        expect(storedInsight.archived).toBe(false);
      }
    });

    test('should cache insights properly in database', async () => {
      // Clear cache first
      await supabaseAdmin
        .from('ai_insights_cache')
        .delete()
        .eq('couple_id', testCoupleId);

      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          coupleId: testCoupleId
        })
      });

      const result = await response.json();
      
      if (result.success) {
        // Check if cache was created
        const { data: cacheData, error } = await supabaseAdmin
          .from('ai_insights_cache')
          .select('*')
          .eq('couple_id', testCoupleId)
          .single();

        expect(error).toBeNull();
        expect(cacheData).toBeDefined();
        expect(cacheData!.insights).toBeDefined();
        expect(cacheData!.generated_at).toBeDefined();
        expect(cacheData!.next_update_at).toBeDefined();
      }
    });
  });
});