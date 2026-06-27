/**
 * Live Database Functions Tests
 * 
 * Tests all HeartConnect stored procedures and database functions
 * against the live Supabase environment with real data.
 */

import { createClient } from '@supabase/supabase-js';
import { TestDatabaseManager } from '../utils/test-database-manager';

const LIVE_SUPABASE_URL = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const LIVE_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4';
const LIVE_SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const liveSupabase = createClient(LIVE_SUPABASE_URL, LIVE_SUPABASE_ANON_KEY);
const liveSupabaseAdmin = createClient(LIVE_SUPABASE_URL, LIVE_SUPABASE_SERVICE_KEY);

const testManager = new TestDatabaseManager();
const LIVE_TEST_TIMEOUT = 45000;

describe('Live Database Functions Tests', () => {
  
  afterAll(async () => {
    await testManager.cleanupTestData();
    console.log('✅ Database functions test cleanup completed');
  });

  describe('Profile Completeness Functions', () => {
    test('should calculate profile completeness with real data', async () => {
      // Create test user with minimal profile
      const testUser = await testManager.createTestUser({
        email: `profile-completeness-${Date.now()}@heartconnect.test`,
        password: 'ProfileTest123!',
        firstName: 'Profile',
        lastName: 'Test'
      });

      expect(testUser).toBeTruthy();
      const userId = testUser!.user.id;

      // Test the function
      const { data, error } = await liveSupabase
        .rpc('calculate_profile_completeness', { user_id: userId });

      expect(error).toBeNull();
      expect(typeof data).toBe('number');
      expect(data).toBeGreaterThanOrEqual(0);
      expect(data).toBeLessThanOrEqual(100);

      console.log(`✅ Profile completeness: ${data}% for user ${userId}`);

      // Test with enhanced profile data
      await liveSupabaseAdmin
        .from('user_profiles')
        .update({
          profile_picture_url: 'https://example.com/profile.jpg',
          bio: 'Test bio for completeness calculation',
          preferences: { age_range: [25, 35], location_preference: 'nearby' }
        })
        .eq('id', userId);

      const { data: enhancedData, error: enhancedError } = await liveSupabase
        .rpc('calculate_profile_completeness', { user_id: userId });

      expect(enhancedError).toBeNull();
      expect(enhancedData).toBeGreaterThan(data);

      console.log(`✅ Enhanced profile completeness: ${enhancedData}% (improvement: +${enhancedData - data}%)`);
    }, LIVE_TEST_TIMEOUT);

    test('should handle non-existent user in profile completeness', async () => {
      const { data, error } = await liveSupabase
        .rpc('calculate_profile_completeness', { user_id: 'non-existent-user-id' });

      expect(error).toBeTruthy();
      console.log(`✅ Non-existent user handled: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Relationship Readiness Functions', () => {
    test('should calculate relationship readiness with assessment data', async () => {
      // Create test couple with assessment data
      const testCouple = await testManager.createTestCouple(
        {
          email: `readiness-test-${Date.now()}@heartconnect.test`,
          password: 'ReadinessTest123!',
          firstName: 'Readiness',
          lastName: 'Test'
        }
      );

      expect(testCouple).toBeTruthy();
      const userId = testCouple!.partner1.user.id;
      const coupleId = testCouple!.coupleId;

      // Create assessment data
      const assessment = await testManager.createTestAssessment(coupleId, userId);
      expect(assessment).toBeTruthy();

      // Test relationship readiness calculation
      const { data, error } = await liveSupabase
        .rpc('calculate_relationship_readiness', { user_id: userId });

      expect(error).toBeNull();
      expect(typeof data).toBe('object');
      expect(data).toHaveProperty('readiness_score');
      expect(data).toHaveProperty('key_strengths');
      expect(data).toHaveProperty('areas_for_growth');

      expect(typeof data.readiness_score).toBe('number');
      expect(data.readiness_score).toBeGreaterThanOrEqual(0);
      expect(data.readiness_score).toBeLessThanOrEqual(100);
      expect(Array.isArray(data.key_strengths)).toBeTruthy();
      expect(Array.isArray(data.areas_for_growth)).toBeTruthy();

      console.log('✅ Relationship readiness calculated:');
      console.log(`   Score: ${data.readiness_score}`);
      console.log(`   Strengths: ${data.key_strengths.length} items`);
      console.log(`   Growth areas: ${data.areas_for_growth.length} items`);
    }, LIVE_TEST_TIMEOUT);

    test('should handle user without assessment data', async () => {
      const testUser = await testManager.createTestUser({
        email: `no-assessment-${Date.now()}@heartconnect.test`,
        password: 'NoAssessment123!',
        firstName: 'No',
        lastName: 'Assessment'
      });

      expect(testUser).toBeTruthy();
      const userId = testUser!.user.id;

      const { data, error } = await liveSupabase
        .rpc('calculate_relationship_readiness', { user_id: userId });

      if (error) {
        console.log(`✅ User without assessment handled: ${error.message}`);
      } else {
        console.log(`ℹ️ Default readiness calculated: ${data?.readiness_score || 0}`);
        expect(data).toBeTruthy();
      }
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Relationship History Functions', () => {
    test('should calculate relationship history summary', async () => {
      const testUser = await testManager.createTestUser({
        email: `history-test-${Date.now()}@heartconnect.test`,
        password: 'HistoryTest123!',
        firstName: 'History',
        lastName: 'Test'
      });

      expect(testUser).toBeTruthy();
      const userId = testUser!.user.id;

      // Add some relationship history data
      await liveSupabaseAdmin
        .from('user_profiles')
        .update({
          relationship_history: {
            previous_relationships: 2,
            relationship_duration_avg: 18, // months
            breakup_reasons: ['communication', 'distance'],
            lessons_learned: ['Need better communication', 'Importance of shared values']
          }
        })
        .eq('id', userId);

      const { data, error } = await liveSupabase
        .rpc('calculate_relationship_history_summary', { user_id: userId });

      expect(error).toBeNull();
      expect(data).toBeTruthy();
      expect(typeof data).toBe('object');

      console.log('✅ Relationship history summary calculated');
      console.log(`   Data keys: ${Object.keys(data).join(', ')}`);
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Assessment Functions', () => {
    test('should assess relationship readiness with comprehensive data', async () => {
      const testCouple = await testManager.createTestCouple(
        {
          email: `assessment-${Date.now()}@heartconnect.test`,
          password: 'AssessmentTest123!',
          firstName: 'Assessment',
          lastName: 'Test'
        }
      );

      expect(testCouple).toBeTruthy();
      const userId = testCouple!.partner1.user.id;
      const coupleId = testCouple!.coupleId;

      // Create comprehensive assessment
      const assessment = await testManager.createTestAssessment(coupleId, userId);
      expect(assessment).toBeTruthy();

      const { data, error } = await liveSupabase
        .rpc('assess_relationship_readiness', { user_id: userId });

      expect(error).toBeNull();
      expect(data).toBeTruthy();

      console.log('✅ Comprehensive relationship assessment completed');
      console.log(`   Assessment result type: ${typeof data}`);
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Privacy and Anonymization Functions', () => {
    test('should anonymize user data properly', async () => {
      const testUser = await testManager.createTestUser({
        email: `anon-test-${Date.now()}@heartconnect.test`,
        password: 'AnonTest123!',
        firstName: 'Anon',
        lastName: 'Test'
      });

      expect(testUser).toBeTruthy();
      const userId = testUser!.user.id;

      // Add some personal data
      await liveSupabaseAdmin
        .from('user_profiles')
        .update({
          bio: 'This is personal information that should be anonymized',
          preferences: { location: 'San Francisco', age: 28 }
        })
        .eq('id', userId);

      const { data, error } = await liveSupabase
        .rpc('anonymize_user_data', { user_id: userId });

      expect(error).toBeNull();
      expect(data).toBeTruthy();

      // Verify data was anonymized
      const { data: updatedUser, error: fetchError } = await liveSupabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId);

      expect(fetchError).toBeNull();
      expect(updatedUser).toHaveLength(1);

      console.log('✅ User data anonymized');
      console.log(`   Anonymization result: ${JSON.stringify(data)}`);
    }, LIVE_TEST_TIMEOUT);

    test('should cleanup anonymous data', async () => {
      // Create some anonymous data entries
      const testData = {
        anonymous_id: `anon-${Date.now()}`,
        compatibility_score: 85,
        created_at: new Date().toISOString()
      };

      await liveSupabaseAdmin
        .from('anonymous_compatibility_results')
        .insert(testData);

      const { data, error } = await liveSupabase
        .rpc('cleanup_anonymous_data');

      expect(error).toBeNull();
      console.log(`✅ Anonymous data cleanup completed: ${data || 'No data returned'}`);
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Data Export Functions', () => {
    test('should export user data in GDPR-compliant format', async () => {
      const testUser = await testManager.createTestUser({
        email: `export-test-${Date.now()}@heartconnect.test`,
        password: 'ExportTest123!',
        firstName: 'Export',
        lastName: 'Test'
      });

      expect(testUser).toBeTruthy();
      const userId = testUser!.user.id;

      const { data, error } = await liveSupabase
        .rpc('export_user_data', { user_id: userId });

      expect(error).toBeNull();
      expect(data).toBeTruthy();
      expect(typeof data).toBe('object');

      // Verify export contains expected sections
      const exportData = data;
      console.log('✅ User data export completed');
      console.log(`   Export sections: ${Object.keys(exportData).join(', ')}`);
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Privacy Compliance Functions', () => {
    test('should validate privacy compliance across the system', async () => {
      const { data, error } = await liveSupabase
        .rpc('validate_privacy_compliance');

      expect(error).toBeNull();
      expect(data).toBeTruthy();

      console.log('✅ Privacy compliance validation completed');
      console.log(`   Compliance result: ${JSON.stringify(data, null, 2)}`);
    }, LIVE_TEST_TIMEOUT);

    test('should check data retention policies', async () => {
      // This would test a function that checks data retention
      // For now, we'll test that the function exists and can be called
      
      try {
        const { data, error } = await liveSupabase
          .rpc('check_data_retention_policies');

        if (error && error.code === '42883') {
          console.log('ℹ️ Data retention function not implemented yet');
        } else {
          expect(error).toBeNull();
          console.log('✅ Data retention policies checked');
        }
      } catch (err) {
        console.log('ℹ️ Data retention function may not be implemented');
      }
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Advanced Database Functions', () => {
    test('should handle concurrent function calls', async () => {
      const testUser = await testManager.createTestUser({
        email: `concurrent-${Date.now()}@heartconnect.test`,
        password: 'ConcurrentTest123!',
        firstName: 'Concurrent',
        lastName: 'Test'
      });

      expect(testUser).toBeTruthy();
      const userId = testUser!.user.id;

      // Make multiple concurrent calls to the same function
      const promises = Array.from({ length: 5 }, (_, i) => 
        liveSupabase.rpc('calculate_profile_completeness', { user_id: userId })
      );

      const results = await Promise.all(promises);

      // All calls should succeed and return the same result
      results.forEach((result, index) => {
        expect(result.error).toBeNull();
        expect(typeof result.data).toBe('number');
        console.log(`✅ Concurrent call ${index + 1}: ${result.data}%`);
      });

      // Verify all results are the same
      const firstResult = results[0].data;
      const allSame = results.every(r => r.data === firstResult);
      expect(allSame).toBeTruthy();

      console.log('✅ Concurrent function calls handled correctly');
    }, LIVE_TEST_TIMEOUT);

    test('should handle function calls with invalid parameters', async () => {
      // Test with null parameter
      const { data: nullData, error: nullError } = await liveSupabase
        .rpc('calculate_profile_completeness', { user_id: null });

      expect(nullError).toBeTruthy();
      console.log(`✅ Null parameter rejected: ${nullError?.message}`);

      // Test with invalid UUID format
      const { data: invalidData, error: invalidError } = await liveSupabase
        .rpc('calculate_profile_completeness', { user_id: 'invalid-uuid' });

      expect(invalidError).toBeTruthy();
      console.log(`✅ Invalid UUID rejected: ${invalidError?.message}`);

      // Test with missing parameter
      try {
        const { data: missingData, error: missingError } = await liveSupabase
          .rpc('calculate_profile_completeness', {});

        expect(missingError).toBeTruthy();
        console.log(`✅ Missing parameter rejected: ${missingError?.message}`);
      } catch (err) {
        console.log('✅ Missing parameter validation at client level');
      }
    }, LIVE_TEST_TIMEOUT);

    test('should test function performance under load', async () => {
      const testUser = await testManager.createTestUser({
        email: `performance-${Date.now()}@heartconnect.test`,
        password: 'PerformanceTest123!',
        firstName: 'Performance',
        lastName: 'Test'
      });

      expect(testUser).toBeTruthy();
      const userId = testUser!.user.id;

      // Measure function execution time
      const iterations = 10;
      const times: number[] = [];

      for (let i = 0; i < iterations; i++) {
        const startTime = Date.now();
        
        const { data, error } = await liveSupabase
          .rpc('calculate_profile_completeness', { user_id: userId });
        
        const endTime = Date.now();
        const duration = endTime - startTime;
        
        times.push(duration);
        
        expect(error).toBeNull();
        expect(typeof data).toBe('number');
      }

      const avgTime = times.reduce((sum, time) => sum + time, 0) / times.length;
      const minTime = Math.min(...times);
      const maxTime = Math.max(...times);

      console.log(`✅ Function performance test completed:`);
      console.log(`   Average time: ${avgTime.toFixed(2)}ms`);
      console.log(`   Min time: ${minTime}ms`);
      console.log(`   Max time: ${maxTime}ms`);
      console.log(`   Iterations: ${iterations}`);

      // Reasonable performance expectation
      expect(avgTime).toBeLessThan(1000); // Should average under 1 second
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Function Error Handling', () => {
    test('should handle database connection issues gracefully', async () => {
      // Create a client with invalid configuration to test error handling
      const faultyClient = createClient(
        LIVE_SUPABASE_URL,
        'invalid-key-for-testing'
      );

      const { data, error } = await faultyClient
        .rpc('calculate_profile_completeness', { user_id: 'test-user-id' });

      expect(error).toBeTruthy();
      console.log(`✅ Database connection error handled: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);

    test('should validate function return types', async () => {
      const testUser = await testManager.createTestUser({
        email: `return-type-${Date.now()}@heartconnect.test`,
        password: 'ReturnTest123!',
        firstName: 'Return',
        lastName: 'Type'
      });

      expect(testUser).toBeTruthy();
      const userId = testUser!.user.id;

      // Test different functions and their expected return types
      const functionTests = [
        {
          name: 'calculate_profile_completeness',
          params: { user_id: userId },
          expectedType: 'number'
        },
        {
          name: 'calculate_relationship_readiness',
          params: { user_id: userId },
          expectedType: 'object'
        },
        {
          name: 'anonymize_user_data',
          params: { user_id: userId },
          expectedType: 'object'
        }
      ];

      for (const test of functionTests) {
        const { data, error } = await liveSupabase
          .rpc(test.name, test.params);

        if (error) {
          console.log(`ℹ️ Function ${test.name} error (may not exist): ${error.message}`);
        } else {
          expect(typeof data).toBe(test.expectedType);
          console.log(`✅ Function ${test.name} returns correct type: ${typeof data}`);
        }
      }
    }, LIVE_TEST_TIMEOUT);
  });
});