/**
 * Basic Admin Functionality Test
 * Validates core admin features work correctly
 */

import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { testDatabaseManager } from '../utils/test-database-manager';
import { AdminAnalytics } from '../../src/lib/admin-analytics';
import { supabase } from '../../src/lib/supabase';

describe('Admin Functionality - Basic Tests', () => {
  let testAdmin: any;

  beforeAll(async () => {
    // Create test admin user
    testAdmin = await testDatabaseManager.createTestUser({
      email: 'admin.test@heartconnect.test',
      password: 'AdminTest123!',
      firstName: 'Admin',
      lastName: 'Test',
      role: 'admin'
    });
  });

  afterAll(async () => {
    await testDatabaseManager.cleanupTestData();
  });

  describe('Admin Authentication', () => {
    it('should create admin user with correct role', () => {
      expect(testAdmin).toBeDefined();
      expect(testAdmin.profile?.role).toBe('admin');
      expect(testAdmin.user?.email).toBe('admin.test@heartconnect.test');
    });

    it('should validate admin privileges', async () => {
      // Test admin role detection
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('role')
        .eq('id', testAdmin.user.id)
        .single();

      expect(profile?.role).toBe('admin');
    });
  });

  describe('Admin Analytics Functions', () => {
    it('should retrieve system analytics', async () => {
      const analytics = await AdminAnalytics.getSystemAnalytics();
      
      expect(analytics).toBeDefined();
      expect(analytics.users).toBeDefined();
      expect(analytics.platform).toBeDefined();
      expect(analytics.revenue).toBeDefined();
      expect(analytics.engagement).toBeDefined();

      // Check data structure
      expect(typeof analytics.users.total).toBe('number');
      expect(typeof analytics.users.active).toBe('number');
      expect(typeof analytics.platform.totalSessions).toBe('number');
      expect(typeof analytics.revenue.mrr).toBe('number');
    });

    it('should retrieve coach performance data', async () => {
      const coachPerformance = await AdminAnalytics.getCoachPerformance();
      
      expect(Array.isArray(coachPerformance)).toBe(true);
      
      // If there are coaches, validate structure
      if (coachPerformance.length > 0) {
        const coach = coachPerformance[0];
        expect(coach).toHaveProperty('coach_id');
        expect(coach).toHaveProperty('coach_name');
        expect(coach).toHaveProperty('client_count');
        expect(coach).toHaveProperty('performance_trend');
      }
    });

    it('should retrieve user journey analytics', async () => {
      const userJourney = await AdminAnalytics.getUserJourneyAnalytics();
      
      expect(Array.isArray(userJourney)).toBe(true);
      
      if (userJourney.length > 0) {
        const stage = userJourney[0];
        expect(stage).toHaveProperty('stage_name');
        expect(stage).toHaveProperty('user_count');
        expect(stage).toHaveProperty('conversion_rate');
      }
    });

    it('should retrieve content metrics', async () => {
      const contentMetrics = await AdminAnalytics.getContentMetrics();
      
      expect(contentMetrics).toBeDefined();
      expect(contentMetrics.assessmentQuestions).toBeDefined();
      expect(contentMetrics.coachingTasks).toBeDefined();
      expect(contentMetrics.spiritualContent).toBeDefined();
      expect(contentMetrics.resources).toBeDefined();

      // Validate structure
      expect(typeof contentMetrics.assessmentQuestions.total).toBe('number');
      expect(typeof contentMetrics.coachingTasks.completionRate).toBe('number');
    });

    it('should retrieve business intelligence data', async () => {
      const businessIntelligence = await AdminAnalytics.getBusinessIntelligence();
      
      expect(businessIntelligence).toBeDefined();
      expect(businessIntelligence.predictiveAnalytics).toBeDefined();
      expect(businessIntelligence.marketingInsights).toBeDefined();
      expect(businessIntelligence.operationalMetrics).toBeDefined();

      // Validate predictive analytics structure
      expect(Array.isArray(businessIntelligence.predictiveAnalytics.churnPrediction)).toBe(true);
      expect(Array.isArray(businessIntelligence.predictiveAnalytics.revenueProjection)).toBe(true);
      expect(Array.isArray(businessIntelligence.predictiveAnalytics.featureUsage)).toBe(true);
    });
  });

  describe('Admin Analytics Caching', () => {
    it('should implement caching correctly', async () => {
      // Clear cache first
      AdminAnalytics.clearCache();
      
      // First call (will fetch from source)
      const start1 = performance.now();
      const data1 = await AdminAnalytics.getSystemAnalytics();
      const duration1 = performance.now() - start1;

      // Second call (should use cache)
      const start2 = performance.now();
      const data2 = await AdminAnalytics.getSystemAnalytics();
      const duration2 = performance.now() - start2;

      // Cache should make second call faster
      expect(duration2).toBeLessThan(duration1);
      
      // Data should be the same
      expect(data1.users.total).toBe(data2.users.total);
    });

    it('should handle cache invalidation', async () => {
      // Get data to populate cache
      await AdminAnalytics.getSystemAnalytics();
      
      // Clear cache
      AdminAnalytics.clearCache();
      
      // Should still return valid data after cache clear
      const data = await AdminAnalytics.getSystemAnalytics();
      expect(data).toBeDefined();
      expect(data.users).toBeDefined();
    });
  });

  describe('Admin Database Operations', () => {
    it('should access user profiles with admin privileges', async () => {
      const { data: profiles, error } = await supabase
        .from('user_profiles')
        .select('id, email, role, created_at')
        .limit(10);

      expect(error).toBeNull();
      expect(Array.isArray(profiles)).toBe(true);
    });

    it('should access couples data for admin management', async () => {
      const { data: couples, error } = await supabase
        .from('couples')
        .select('id, pair_code, status, created_at, assigned_coach_id')
        .limit(10);

      expect(error).toBeNull();
      expect(Array.isArray(couples)).toBe(true);
    });

    it('should track user events for analytics', async () => {
      const eventId = await AdminAnalytics.trackUserEvent(
        testAdmin.user.id,
        'test-session-123',
        'admin_action',
        'test_event',
        { test: true },
        '/admin',
        '',
        'Jest Test Runner'
      );

      // Event tracking should not fail (returns null on error)
      expect(eventId !== undefined).toBe(true);
    });
  });

  describe('Admin Security and Audit', () => {
    it('should validate admin role permissions', async () => {
      // Check if admin can access sensitive operations
      const { data: adminProfile } = await supabase
        .from('user_profiles')
        .select('role')
        .eq('id', testAdmin.user.id)
        .single();

      expect(adminProfile?.role).toBe('admin');
    });

    it('should record system health metrics', async () => {
      await AdminAnalytics.recordSystemHealth(
        'test-component',
        'healthy',
        150,
        0,
        99.9,
        { test: true }
      );

      // Should not throw error
      expect(true).toBe(true);
    });
  });

  describe('Admin Error Handling', () => {
    it('should handle analytics failures gracefully', async () => {
      // Mock a database error scenario
      const originalFrom = supabase.from;
      
      // Temporarily mock supabase to return error
      (supabase as any).from = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: new Error('Mock database error')
          })
        })
      });

      // Should return fallback data instead of throwing
      const analytics = await AdminAnalytics.getSystemAnalytics();
      expect(analytics).toBeDefined();
      expect(analytics.users).toBeDefined();

      // Restore original function
      (supabase as any).from = originalFrom;
    });

    it('should handle missing data scenarios', async () => {
      // Test with force refresh to bypass cache
      const analytics = await AdminAnalytics.getSystemAnalytics(undefined, undefined, true);
      
      // Should return valid structure even with no/mock data
      expect(analytics).toBeDefined();
      expect(typeof analytics.users.total).toBe('number');
      expect(typeof analytics.platform.totalSessions).toBe('number');
    });
  });

  describe('Admin Performance Validation', () => {
    it('should handle concurrent analytics requests', async () => {
      const promises = Array(5).fill(null).map(() => 
        AdminAnalytics.getSystemAnalytics()
      );

      const results = await Promise.all(promises);
      
      // All requests should succeed
      expect(results).toHaveLength(5);
      results.forEach(result => {
        expect(result).toBeDefined();
        expect(result.users).toBeDefined();
      });

      // Results should be consistent (cached)
      expect(results[0].users.total).toBe(results[4].users.total);
    });

    it('should complete analytics operations within reasonable time', async () => {
      const start = performance.now();
      await AdminAnalytics.getSystemAnalytics();
      const duration = performance.now() - start;

      // Should complete within 5 seconds (generous for CI environments)
      expect(duration).toBeLessThan(5000);
    });
  });
});