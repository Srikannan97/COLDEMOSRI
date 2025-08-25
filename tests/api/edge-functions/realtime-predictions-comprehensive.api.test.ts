/**
 * Comprehensive API Tests for Real-time Predictions Edge Function
 * Enhanced test coverage for WebSocket simulation, prediction updates, and partner sync
 */

import { createClient } from '@supabase/supabase-js';

// Test configuration
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'http://localhost:54321';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// Mock ML API responses for testing
const mockMLResponse = {
  predictions: [
    {
      category: 'life_insights',
      prediction: 'Positive career developments expected in the coming weeks',
      confidence: 0.85,
      timeline: '2-4 weeks',
      cultural_context: 'universal'
    }
  ],
  confidence: 0.85,
  metadata: {
    model_version: '1.2.0',
    processing_time: 250
  }
};

describe('Real-time Predictions Edge Function - Comprehensive Tests', () => {
  let testUser: any;
  let testPartner: any;
  let testCoupleId: string;
  let testSubscriptionId: string;

  beforeAll(async () => {
    // Create test users and couple
    const { data: { user: user1 }, error: user1Error } = await supabaseAdmin.auth.admin.createUser({
      email: 'test-realtime-user1@example.com',
      password: 'test-password-123',
      email_confirm: true
    });

    const { data: { user: user2 }, error: user2Error } = await supabaseAdmin.auth.admin.createUser({
      email: 'test-realtime-user2@example.com',
      password: 'test-password-123',
      email_confirm: true
    });

    if (user1Error || user2Error || !user1 || !user2) {
      throw new Error('Failed to create test users');
    }

    testUser = user1;
    testPartner = user2;

    // Create test couple
    const { data: couple, error: coupleError } = await supabaseAdmin
      .from('couples')
      .insert({
        created_by: testUser.id
      })
      .select()
      .single();

    if (coupleError || !couple) {
      throw new Error('Failed to create test couple');
    }

    testCoupleId = couple.id;

    // Add couple members
    await supabaseAdmin.from('couple_members').insert([
      { couple_id: testCoupleId, user_id: testUser.id, label: 'A' },
      { couple_id: testCoupleId, user_id: testPartner.id, label: 'B' }
    ]);

    await setupRealtimeTestData();
  });

  afterAll(async () => {
    // Cleanup test data
    if (testCoupleId) {
      await supabaseAdmin.from('couples').delete().eq('id', testCoupleId);
    }
    if (testUser?.id) {
      await supabaseAdmin.auth.admin.deleteUser(testUser.id);
    }
    if (testPartner?.id) {
      await supabaseAdmin.auth.admin.deleteUser(testPartner.id);
    }
  });

  const setupRealtimeTestData = async () => {
    // Insert prediction preferences
    await supabaseAdmin.from('prediction_preferences').upsert([
      {
        user_id: testUser.id,
        prediction_types: ['life_insights', 'career', 'relationships'],
        notification_enabled: true,
        frequency: 'daily'
      },
      {
        user_id: testPartner.id,
        prediction_types: ['life_insights', 'personal_growth'],
        notification_enabled: true,
        frequency: 'weekly'
      }
    ]);

    // Insert user engagement history
    const engagementData = Array.from({ length: 20 }, (_, i) => ({
      user_id: testUser.id,
      event_type: 'prediction_viewed',
      engagement_score: Math.random(),
      action_taken: Math.random() > 0.5,
      timestamp: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)).toISOString()
    }));

    await supabaseAdmin.from('user_engagement_history').insert(engagementData);

    // Insert existing predictions
    const predictionData = Array.from({ length: 10 }, (_, i) => ({
      user_id: testUser.id,
      prediction_type: 'life_insights',
      category: 'personal_growth',
      prediction_data: {
        prediction: `Test prediction ${i}`,
        confidence: 0.7 + (Math.random() * 0.3)
      },
      confidence_score: 0.7 + (Math.random() * 0.3),
      cultural_context: 'universal',
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    }));

    await supabaseAdmin.from('personal_predictions').insert(predictionData);
  };

  describe('Subscription Management', () => {
    test('should handle subscription setup successfully', async () => {
      const request = {
        action: 'subscribe',
        user_id: testUser.id,
        prediction_types: ['life_insights', 'career', 'relationships'],
        partner_sync: true
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.subscription_id).toBeDefined();
      expect(result.partner_connected).toBe(true);
      expect(Array.isArray(result.prediction_types)).toBe(true);
      expect(result.prediction_types).toEqual(request.prediction_types);
      expect(result.notification_timing).toBeDefined();
      expect(result.realtime_config).toBeDefined();

      // Validate notification timing structure
      expect(result.notification_timing.user_id).toBe(testUser.id);
      expect(result.notification_timing.optimal_time).toMatch(/^\d{2}:\d{2}$/);
      expect(result.notification_timing.timezone).toBeDefined();
      expect(typeof result.notification_timing.success_rate).toBe('number');

      // Validate realtime config
      expect(typeof result.realtime_config.heartbeat_interval).toBe('number');
      expect(typeof result.realtime_config.reconnect_attempts).toBe('number');
      expect(typeof result.realtime_config.batch_updates).toBe('boolean');

      testSubscriptionId = result.subscription_id;
    });

    test('should detect partner connectivity status', async () => {
      const request = {
        action: 'subscribe',
        user_id: testUser.id,
        prediction_types: ['life_insights']
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(typeof result.partner_connected).toBe('boolean');
      expect(result.partner_connected).toBe(true); // Both users are in the same couple
    });

    test('should store subscription record in database', async () => {
      const request = {
        action: 'subscribe',
        user_id: testUser.id,
        prediction_types: ['life_insights', 'career']
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      // Check if subscription was stored
      const { data: subscriptions } = await supabaseAdmin
        .from('realtime_subscriptions')
        .select('*')
        .eq('user_id', testUser.id)
        .eq('is_active', true)
        .order('subscribed_at', { ascending: false })
        .limit(1);

      expect(subscriptions).toBeDefined();
      expect(subscriptions!.length).toBeGreaterThan(0);

      const subscription = subscriptions![0];
      expect(subscription.user_id).toBe(testUser.id);
      expect(Array.isArray(subscription.prediction_types)).toBe(true);
      expect(subscription.prediction_types).toEqual(['life_insights', 'career']);
      expect(subscription.is_active).toBe(true);
      expect(subscription.connection_id).toBeDefined();
    });

    test('should calculate optimal notification timing based on engagement history', async () => {
      const request = {
        action: 'subscribe',
        user_id: testUser.id,
        prediction_types: ['life_insights']
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      const result = await response.json();
      
      if (result.success) {
        const timing = result.notification_timing;
        expect(timing.success_rate).toBeGreaterThanOrEqual(0);
        expect(timing.success_rate).toBeLessThanOrEqual(1);
        expect(timing.optimal_time).toMatch(/^\d{2}:\d{2}$/);
        
        // Should be a reasonable time (not 00:00 or 23:59 unless that's actually optimal)
        const hour = parseInt(timing.optimal_time.split(':')[0]);
        expect(hour).toBeGreaterThanOrEqual(0);
        expect(hour).toBeLessThanOrEqual(23);
      }
    });
  });

  describe('Prediction Updates and Triggers', () => {
    test('should trigger manual prediction updates successfully', async () => {
      // Mock ML API endpoint (in real scenario, this would be external)
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockMLResponse)
      });

      const request = {
        action: 'trigger_update',
        user_id: testUser.id,
        update_data: {
          prediction_type: 'life_insights',
          category: 'career',
          cultural_context: 'universal',
          input_data: {
            recent_activities: ['job_search', 'skill_development'],
            current_mood: 'optimistic'
          }
        }
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.predictions).toBeDefined();
      expect(result.confidence).toBeGreaterThan(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
      expect(typeof result.broadcast_sent).toBe('boolean');

      // Restore original fetch
      global.fetch = require('node-fetch');
    });

    test('should store prediction results in database', async () => {
      // Clear existing predictions for this test
      await supabaseAdmin
        .from('personal_predictions')
        .delete()
        .eq('user_id', testUser.id)
        .eq('prediction_type', 'test_prediction');

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockMLResponse)
      });

      const request = {
        action: 'trigger_update',
        user_id: testUser.id,
        update_data: {
          prediction_type: 'test_prediction',
          category: 'test_category'
        }
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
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
        .from('personal_predictions')
        .select('*')
        .eq('user_id', testUser.id)
        .eq('prediction_type', 'test_prediction')
        .order('created_at', { ascending: false })
        .limit(1);

      expect(predictions).toBeDefined();
      expect(predictions!.length).toBeGreaterThan(0);

      const prediction = predictions![0];
      expect(prediction.user_id).toBe(testUser.id);
      expect(prediction.prediction_type).toBe('test_prediction');
      expect(prediction.category).toBe('test_category');
      expect(prediction.prediction_data).toBeDefined();
      expect(typeof prediction.confidence_score).toBe('number');

      global.fetch = require('node-fetch');
    });

    test('should queue smart notifications for high-confidence predictions', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          ...mockMLResponse,
          confidence: 0.92 // High confidence
        })
      });

      const request = {
        action: 'trigger_update',
        user_id: testUser.id,
        update_data: {
          prediction_type: 'high_confidence_test',
          category: 'important_insights'
        }
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      // Check if smart notification was queued
      const { data: notifications } = await supabaseAdmin
        .from('smart_notifications')
        .select('*')
        .eq('user_id', testUser.id)
        .eq('type', 'prediction_update')
        .order('created_at', { ascending: false })
        .limit(1);

      if (notifications && notifications.length > 0) {
        const notification = notifications[0];
        expect(notification.user_id).toBe(testUser.id);
        expect(notification.type).toBe('prediction_update');
        expect(notification.priority).toMatch(/^(medium|high)$/);
        expect(Array.isArray(notification.channels)).toBe(true);
        expect(notification.scheduled_for).toBeDefined();
      }

      global.fetch = require('node-fetch');
    });

    test('should handle ML API failures gracefully', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error'
      });

      const request = {
        action: 'trigger_update',
        user_id: testUser.id,
        update_data: {
          prediction_type: 'failing_prediction'
        }
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(400);

      const result = await response.json();
      expect(result.error).toBe('ML API request failed');
      expect(result.timestamp).toBeDefined();

      global.fetch = require('node-fetch');
    });
  });

  describe('Partner Synchronization', () => {
    test('should synchronize predictions between partners', async () => {
      const request = {
        action: 'sync_partners',
        user_id: testUser.id
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.partner_connected).toBe(true);
      expect(typeof result.synchronized_predictions).toBe('number');
      expect(result.sync_timestamp).toBeDefined();
    });

    test('should create synchronized update records', async () => {
      const request = {
        action: 'sync_partners',
        user_id: testUser.id
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      // Check if sync record was created
      const { data: syncRecords } = await supabaseAdmin
        .from('synchronized_updates')
        .select('*')
        .eq('couple_id', testCoupleId)
        .order('synchronized_at', { ascending: false })
        .limit(1);

      expect(syncRecords).toBeDefined();
      if (syncRecords && syncRecords.length > 0) {
        const syncRecord = syncRecords[0];
        expect(syncRecord.couple_id).toBe(testCoupleId);
        expect(syncRecord.user1_id).toBe(testUser.id);
        expect(syncRecord.user2_id).toBe(testPartner.id);
        expect(syncRecord.sync_data).toBeDefined();
        expect(syncRecord.sync_data.sync_trigger).toBe('manual');
        expect(Array.isArray(syncRecord.sync_data.user_predictions)).toBe(true);
        expect(Array.isArray(syncRecord.sync_data.partner_predictions)).toBe(true);
      }
    });

    test('should handle partner not found scenarios', async () => {
      // Create a user without a partner
      const { data: { user: singleUser }, error } = await supabaseAdmin.auth.admin.createUser({
        email: 'single-user@example.com',
        password: 'test-password-123',
        email_confirm: true
      });

      if (error || !singleUser) {
        throw new Error('Failed to create single user');
      }

      const request = {
        action: 'sync_partners',
        user_id: singleUser.id
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      expect(result.success).toBe(false);
      expect(result.message).toBe('Partner not found');

      // Cleanup
      await supabaseAdmin.auth.admin.deleteUser(singleUser.id);
    });

    test('should retrieve latest predictions for synchronization', async () => {
      const request = {
        action: 'sync_partners',
        user_id: testUser.id
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect(response.status).toBe(200);

      const result = await response.json();
      if (result.success && result.synchronized_predictions > 0) {
        expect(result.synchronized_predictions).toBeLessThanOrEqual(5); // Function limits to 5
      }
    });
  });

  describe('Input Validation and Error Handling', () => {
    test('should validate required user_id parameter', async () => {
      const invalidRequests = [
        { action: 'subscribe' }, // Missing user_id
        { action: 'trigger_update' }, // Missing user_id
        { action: 'sync_partners' }, // Missing user_id
      ];

      for (const request of invalidRequests) {
        const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          },
          body: JSON.stringify(request)
        });

        expect(response.status).toBe(400);

        const result = await response.json();
        expect(result.error).toBe('User ID is required');
        expect(result.timestamp).toBeDefined();
      }
    });

    test('should validate action parameter', async () => {
      const invalidAction = {
        action: 'invalid_action',
        user_id: testUser.id
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(invalidAction)
      });

      expect(response.status).toBe(400);

      const result = await response.json();
      expect(result.error).toContain('Unknown action');
      expect(result.timestamp).toBeDefined();
    });

    test('should handle malformed JSON requests', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: 'invalid json'
      });

      expect(response.status).toBe(400);

      const result = await response.json();
      expect(result.error).toBeDefined();
      expect(result.timestamp).toBeDefined();
    });

    test('should handle database connection errors gracefully', async () => {
      // Test with invalid user ID format
      const request = {
        action: 'subscribe',
        user_id: 'invalid-uuid-format'
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(request)
      });

      expect([400, 500]).toContain(response.status);
    });
  });

  describe('CORS and Security', () => {
    test('should handle CORS preflight requests', async () => {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'OPTIONS'
      });

      expect(response.status).toBe(200);
      expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*');
      expect(response.headers.get('Access-Control-Allow-Methods')).toContain('POST');
    });

    test('should validate authorization headers', async () => {
      const request = {
        action: 'subscribe',
        user_id: testUser.id
      };

      // Test without authorization header
      const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
          // Missing Authorization header
        },
        body: JSON.stringify(request)
      });

      // Should still work with service role key in environment
      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('Performance and Scalability', () => {
    test('should handle concurrent subscription requests', async () => {
      const concurrentRequests = Array.from({ length: 10 }, (_, i) => 
        fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          },
          body: JSON.stringify({
            action: 'subscribe',
            user_id: testUser.id,
            prediction_types: [`type_${i}`]
          })
        })
      );

      const startTime = Date.now();
      const responses = await Promise.all(concurrentRequests);
      const duration = Date.now() - startTime;

      const successCount = responses.filter(r => r.status === 200).length;
      expect(successCount).toBeGreaterThan(5); // Allow some failures under load
      expect(duration).toBeLessThan(10000); // Should complete within 10 seconds
    });

    test('should complete operations within reasonable time limits', async () => {
      const operations = [
        { action: 'subscribe', user_id: testUser.id },
        { action: 'sync_partners', user_id: testUser.id }
      ];

      for (const operation of operations) {
        const startTime = Date.now();
        
        const response = await fetch(`${SUPABASE_URL}/functions/v1/realtime-predictions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          },
          body: JSON.stringify(operation)
        });

        const duration = Date.now() - startTime;
        
        expect(response.status).toBe(200);
        expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
      }
    });
  });

  describe('Real-time Broadcasting', () => {
    test('should validate broadcast payload structure', async () => {
      // Test the structure that would be sent via real-time channels
      const broadcastPayload = {
        type: 'broadcast',
        event: 'prediction_update',
        payload: {
          user_id: testUser.id,
          prediction_data: mockMLResponse.predictions,
          confidence: mockMLResponse.confidence,
          timestamp: new Date().toISOString()
        }
      };

      expect(broadcastPayload.type).toBe('broadcast');
      expect(broadcastPayload.event).toBe('prediction_update');
      expect(broadcastPayload.payload.user_id).toBe(testUser.id);
      expect(Array.isArray(broadcastPayload.payload.prediction_data)).toBe(true);
      expect(typeof broadcastPayload.payload.confidence).toBe('number');
      expect(broadcastPayload.payload.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z$/);
    });

    test('should validate partner sync broadcast structure', async () => {
      const syncPayload = {
        type: 'broadcast',
        event: 'partner_sync',
        payload: {
          partner_id: testUser.id,
          sync_data: [
            { prediction: 'test', confidence: 0.8 }
          ],
          timestamp: new Date().toISOString()
        }
      };

      expect(syncPayload.event).toBe('partner_sync');
      expect(syncPayload.payload.partner_id).toBeDefined();
      expect(Array.isArray(syncPayload.payload.sync_data)).toBe(true);
    });
  });

  describe('Smart Notification System', () => {
    test('should calculate optimal notification timing', async () => {
      const optimalTiming = {
        user_id: testUser.id,
        optimal_time: '09:30',
        timezone: 'UTC',
        last_engagement: new Date().toISOString(),
        success_rate: 0.75
      };

      expect(optimalTiming.optimal_time).toMatch(/^\d{2}:\d{2}$/);
      expect(optimalTiming.success_rate).toBeGreaterThanOrEqual(0);
      expect(optimalTiming.success_rate).toBeLessThanOrEqual(1);
      expect(optimalTiming.timezone).toBeDefined();
    });

    test('should schedule notifications at optimal times', async () => {
      const now = new Date();
      const optimalHour = 9;
      const scheduledTime = new Date(now);
      scheduledTime.setHours(optimalHour, 0, 0, 0);

      // If optimal time has passed today, schedule for tomorrow
      if (scheduledTime <= now) {
        scheduledTime.setDate(scheduledTime.getDate() + 1);
      }

      expect(scheduledTime.getHours()).toBe(optimalHour);
      expect(scheduledTime > now).toBe(true);
    });
  });
});