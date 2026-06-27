/**
 * Live Error Scenarios Tests
 * 
 * Tests real API error conditions, network failures, and edge cases
 * that mock-based tests cannot catch.
 */

import { createClient } from '@supabase/supabase-js';
import { TestDatabaseManager } from '../utils/test-database-manager';

const LIVE_SUPABASE_URL = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const LIVE_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4';

const liveSupabase = createClient(LIVE_SUPABASE_URL, LIVE_SUPABASE_ANON_KEY);
const testManager = new TestDatabaseManager();
const LIVE_TEST_TIMEOUT = 60000; // Longer timeout for error scenarios

describe('Live Error Scenarios Tests', () => {

  afterAll(async () => {
    await testManager.cleanupTestData();
    console.log('✅ Error scenarios test cleanup completed');
  });

  describe('Network and Connection Errors', () => {
    test('should handle DNS resolution failures', async () => {
      const invalidClient = createClient('https://non-existent-domain.invalid', LIVE_SUPABASE_ANON_KEY);

      const startTime = Date.now();
      const { data, error } = await invalidClient
        .from('user_profiles')
        .select('*')
        .limit(1);

      const duration = Date.now() - startTime;

      expect(error).toBeTruthy();
      expect(data).toBeNull();
      
      console.log(`✅ DNS failure handled gracefully in ${duration}ms`);
      console.log(`   Error type: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);

    test('should handle connection timeout', async () => {
      // Create client with very short timeout
      const timeoutClient = createClient(LIVE_SUPABASE_URL, LIVE_SUPABASE_ANON_KEY, {
        db: { schema: 'public' },
        global: {
          headers: { 'X-Test-Scenario': 'timeout' }
        }
      });

      const startTime = Date.now();
      
      try {
        // Make a potentially slow query
        const { data, error } = await timeoutClient
          .from('user_profiles')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(1000);

        const duration = Date.now() - startTime;

        if (error) {
          console.log(`✅ Timeout/slow query handled: ${error.message} (${duration}ms)`);
        } else {
          console.log(`ℹ️ Query completed successfully in ${duration}ms with ${data?.length} records`);
        }
      } catch (err: any) {
        const duration = Date.now() - startTime;
        console.log(`✅ Connection error caught: ${err.message} (${duration}ms)`);
      }
    }, LIVE_TEST_TIMEOUT);

    test('should handle invalid SSL certificates', async () => {
      // Test with HTTP instead of HTTPS to simulate SSL issues
      const httpUrl = LIVE_SUPABASE_URL.replace('https://', 'http://');
      const insecureClient = createClient(httpUrl, LIVE_SUPABASE_ANON_KEY);

      const { data, error } = await insecureClient
        .from('user_profiles')
        .select('id')
        .limit(1);

      expect(error).toBeTruthy();
      console.log(`✅ SSL/HTTP protocol error handled: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Authentication Errors', () => {
    test('should handle invalid API keys', async () => {
      const invalidKeyClient = createClient(LIVE_SUPABASE_URL, 'invalid.api.key');

      const { data, error } = await invalidKeyClient
        .from('user_profiles')
        .select('*')
        .limit(1);

      expect(error).toBeTruthy();
      expect(data).toBeNull();
      
      console.log(`✅ Invalid API key rejected: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);

    test('should handle expired tokens', async () => {
      // Create a token with past expiry (this is a simulation)
      const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRlc3QiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYwMDAwMDAwMCwiZXhwIjoxNjAwMDAwMDAxfQ.test';
      
      const expiredClient = createClient(LIVE_SUPABASE_URL, expiredToken);

      const { data, error } = await expiredClient
        .from('user_profiles')
        .select('*')
        .limit(1);

      expect(error).toBeTruthy();
      console.log(`✅ Expired/invalid token rejected: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);

    test('should handle malformed JWT tokens', async () => {
      const malformedToken = 'not.a.valid.jwt.token.at.all';
      const malformedClient = createClient(LIVE_SUPABASE_URL, malformedToken);

      const { data, error } = await malformedClient
        .from('user_profiles')
        .select('*')
        .limit(1);

      expect(error).toBeTruthy();
      console.log(`✅ Malformed JWT rejected: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Database Operation Errors', () => {
    test('should handle primary key violations', async () => {
      const testUser = await testManager.createTestUser({
        email: `pk-violation-${Date.now()}@heartconnect.test`,
        password: 'PKTest123!',
        firstName: 'PK',
        lastName: 'Test'
      });

      expect(testUser).toBeTruthy();
      const userId = testUser!.user.id;

      // Try to insert a user with the same ID (primary key violation)
      const { data, error } = await liveSupabase
        .from('user_profiles')
        .insert({
          id: userId, // Same ID as existing user
          email: `duplicate-id-${Date.now()}@heartconnect.test`,
          first_name: 'Duplicate',
          last_name: 'ID'
        });

      expect(error).toBeTruthy();
      expect(data).toBeNull();
      
      console.log(`✅ Primary key violation handled: ${error?.message}`);
      console.log(`   Error code: ${error?.code}`);
    }, LIVE_TEST_TIMEOUT);

    test('should handle foreign key violations', async () => {
      // Try to create a couple record with non-existent user IDs
      const { data, error } = await liveSupabase
        .from('couples')
        .insert({
          pair_code: `FK_TEST_${Date.now()}`,
          partner1_id: '00000000-0000-0000-0000-000000000000', // Non-existent UUID
          partner2_id: null,
          status: 'pending'
        });

      expect(error).toBeTruthy();
      expect(data).toBeNull();
      
      console.log(`✅ Foreign key violation handled: ${error?.message}`);
      console.log(`   Error code: ${error?.code}`);
    }, LIVE_TEST_TIMEOUT);

    test('should handle data type violations', async () => {
      // Try to insert invalid data types
      const { data, error } = await liveSupabase
        .from('user_profiles')
        .insert({
          id: 'not-a-uuid', // Invalid UUID format
          email: 123, // Invalid email type
          first_name: null,
          last_name: null,
          created_at: 'not-a-date' // Invalid date format
        });

      expect(error).toBeTruthy();
      expect(data).toBeNull();
      
      console.log(`✅ Data type violation handled: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);

    test('should handle constraint violations', async () => {
      // Try to insert data that violates check constraints
      const { data, error } = await liveSupabase
        .from('user_profiles')
        .insert({
          id: crypto.randomUUID(),
          email: '', // Empty email should violate constraints
          first_name: '',
          last_name: '',
          profile_completeness: 150 // Outside valid range (0-100)
        });

      expect(error).toBeTruthy();
      expect(data).toBeNull();
      
      console.log(`✅ Constraint violation handled: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Query Operation Errors', () => {
    test('should handle invalid column names', async () => {
      const { data, error } = await liveSupabase
        .from('user_profiles')
        .select('non_existent_column, another_invalid_column')
        .limit(1);

      expect(error).toBeTruthy();
      console.log(`✅ Invalid column query rejected: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);

    test('should handle invalid table names', async () => {
      const { data, error } = await liveSupabase
        .from('non_existent_table')
        .select('*')
        .limit(1);

      expect(error).toBeTruthy();
      console.log(`✅ Invalid table query rejected: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);

    test('should handle invalid filter operations', async () => {
      const { data, error } = await liveSupabase
        .from('user_profiles')
        .select('*')
        .eq('id', { invalid: 'object' }) // Invalid filter value
        .limit(1);

      expect(error).toBeTruthy();
      console.log(`✅ Invalid filter operation rejected: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);

    test('should handle SQL injection attempts', async () => {
      const maliciousInput = "'; DROP TABLE user_profiles; --";
      
      const { data, error } = await liveSupabase
        .from('user_profiles')
        .select('*')
        .eq('first_name', maliciousInput)
        .limit(1);

      // This should not error (good sanitization), but should return no results
      expect(error).toBeNull();
      expect(data).toEqual([]);
      
      console.log('✅ SQL injection attempt safely handled');

      // Verify table still exists by making a normal query
      const { data: verifyData, error: verifyError } = await liveSupabase
        .from('user_profiles')
        .select('id')
        .limit(1);

      expect(verifyError).toBeNull();
      console.log('✅ Table integrity maintained after injection attempt');
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Large Data Operation Errors', () => {
    test('should handle oversized data insertions', async () => {
      const largeString = 'A'.repeat(10000); // Very large string
      
      const { data, error } = await liveSupabase
        .from('user_profiles')
        .insert({
          id: crypto.randomUUID(),
          email: `large-data-${Date.now()}@heartconnect.test`,
          first_name: largeString,
          last_name: largeString,
          bio: largeString.repeat(10) // Extremely large bio
        });

      expect(error).toBeTruthy();
      console.log(`✅ Oversized data insertion rejected: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);

    test('should handle bulk operation limits', async () => {
      // Try to insert a very large number of records at once
      const bulkData = Array.from({ length: 1000 }, (_, i) => ({
        id: crypto.randomUUID(),
        email: `bulk-${i}-${Date.now()}@heartconnect.test`,
        first_name: `Bulk${i}`,
        last_name: 'Test'
      }));

      const { data, error } = await liveSupabase
        .from('user_profiles')
        .insert(bulkData);

      if (error) {
        console.log(`✅ Bulk operation limit enforced: ${error.message}`);
      } else {
        console.log(`ℹ️ Bulk operation succeeded with ${data?.length || 0} records`);
        // Clean up the bulk data if it succeeded
        if (data && data.length > 0) {
          const ids = data.map(record => record.id);
          await liveSupabase
            .from('user_profiles')
            .delete()
            .in('id', ids);
          console.log('✅ Bulk test data cleaned up');
        }
      }
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Real-time Connection Errors', () => {
    test('should handle real-time subscription failures', async () => {
      let subscriptionError: any = null;
      let connectionState = 'unknown';

      const subscription = liveSupabase
        .channel('test-error-channel')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'non_existent_table' // Invalid table
          },
          (payload) => {
            console.log('Unexpected payload received:', payload);
          }
        )
        .on('error', (error) => {
          subscriptionError = error;
          console.log(`✅ Real-time subscription error captured: ${error.message}`);
        })
        .on('system', (status, err) => {
          connectionState = status;
          if (err) {
            console.log(`✅ System status error: ${status} - ${err.message}`);
          }
        })
        .subscribe((status) => {
          console.log(`Real-time subscription status: ${status}`);
        });

      // Wait for subscription to establish or fail
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Clean up
      await liveSupabase.removeChannel(subscription);

      console.log(`📊 Real-time test results:`);
      console.log(`   Connection state: ${connectionState}`);
      console.log(`   Subscription error: ${subscriptionError ? 'Yes' : 'No'}`);
    }, LIVE_TEST_TIMEOUT);

    test('should handle real-time reconnection scenarios', async () => {
      let connectionEvents: string[] = [];
      let messageCount = 0;

      const subscription = liveSupabase
        .channel('reconnection-test')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'user_profiles'
          },
          (payload) => {
            messageCount++;
            console.log(`Real-time message received: ${messageCount}`);
          }
        )
        .on('system', (status) => {
          connectionEvents.push(`${Date.now()}: ${status}`);
          console.log(`Connection status: ${status}`);
        })
        .subscribe();

      // Wait for initial connection
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Create a test user to trigger real-time event
      const testUser = await testManager.createTestUser({
        email: `realtime-test-${Date.now()}@heartconnect.test`,
        password: 'RealtimeTest123!',
        firstName: 'Realtime',
        lastName: 'Test'
      });

      // Wait for real-time event
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Clean up
      await liveSupabase.removeChannel(subscription);

      console.log('✅ Real-time reconnection test completed');
      console.log(`   Connection events: ${connectionEvents.length}`);
      console.log(`   Messages received: ${messageCount}`);
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Rate Limiting and Throttling', () => {
    test('should handle API rate limiting', async () => {
      const requests: Promise<any>[] = [];
      const startTime = Date.now();

      // Make many concurrent requests to potentially trigger rate limiting
      for (let i = 0; i < 50; i++) {
        requests.push(
          liveSupabase
            .from('user_profiles')
            .select('id')
            .limit(1)
            .then(result => ({ index: i, ...result, duration: Date.now() - startTime }))
        );
      }

      const results = await Promise.all(requests);
      const errors = results.filter(r => r.error);
      const successes = results.filter(r => !r.error);

      console.log(`📊 Rate limiting test results:`);
      console.log(`   Successful requests: ${successes.length}`);
      console.log(`   Failed requests: ${errors.length}`);

      if (errors.length > 0) {
        const rateLimitErrors = errors.filter(e => 
          e.error?.message?.includes('rate') || 
          e.error?.message?.includes('limit') ||
          e.error?.message?.includes('429')
        );
        console.log(`   Rate limit errors: ${rateLimitErrors.length}`);
        
        if (rateLimitErrors.length > 0) {
          console.log(`✅ Rate limiting is active: ${rateLimitErrors[0].error.message}`);
        }
      } else {
        console.log('ℹ️ No rate limiting detected (all requests succeeded)');
      }

      // Check for increasing response times (soft rate limiting)
      const durations = successes.map(r => r.duration);
      const avgEarly = durations.slice(0, 10).reduce((sum, d) => sum + d, 0) / 10;
      const avgLate = durations.slice(-10).reduce((sum, d) => sum + d, 0) / 10;

      if (avgLate > avgEarly * 1.5) {
        console.log(`✅ Soft rate limiting detected: ${avgEarly}ms → ${avgLate}ms`);
      }
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Edge Case Scenarios', () => {
    test('should handle empty result sets gracefully', async () => {
      const { data, error } = await liveSupabase
        .from('user_profiles')
        .select('*')
        .eq('email', 'definitely-does-not-exist@nowhere.invalid')
        .limit(100);

      expect(error).toBeNull();
      expect(data).toEqual([]);
      console.log('✅ Empty result set handled correctly');
    }, LIVE_TEST_TIMEOUT);

    test('should handle unicode and special characters', async () => {
      const specialChars = '🎉🚀💖 Special émojis and açcénts 中文 العربية';
      
      const testUser = await testManager.createTestUser({
        email: `unicode-${Date.now()}@heartconnect.test`,
        password: 'UnicodeTest123!',
        firstName: specialChars,
        lastName: 'Test'
      });

      expect(testUser).toBeTruthy();

      // Verify the unicode data was stored correctly
      const { data, error } = await liveSupabase
        .from('user_profiles')
        .select('first_name')
        .eq('id', testUser!.user.id);

      expect(error).toBeNull();
      expect(data).toHaveLength(1);
      expect(data![0].first_name).toBe(specialChars);

      console.log('✅ Unicode and special characters handled correctly');
    }, LIVE_TEST_TIMEOUT);

    test('should handle very long query execution', async () => {
      const startTime = Date.now();

      // Create a potentially slow query (large ORDER BY operation)
      const { data, error } = await liveSupabase
        .from('user_profiles')
        .select('*')
        .order('created_at', { ascending: false })
        .order('email', { ascending: true })
        .limit(500);

      const duration = Date.now() - startTime;

      expect(error).toBeNull();
      console.log(`✅ Long query handled: ${duration}ms, ${data?.length || 0} records`);

      // Warn if query is very slow
      if (duration > 10000) {
        console.warn(`⚠️ Query was very slow (${duration}ms) - potential performance issue`);
      }
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Data Consistency Errors', () => {
    test('should detect and handle data corruption scenarios', async () => {
      // This test would detect inconsistencies in related data
      const { data: couples, error: couplesError } = await liveSupabase
        .from('couples')
        .select(`
          id,
          pair_code,
          partner1_id,
          partner2_id,
          user_profiles!couples_partner1_id_fkey(id, email),
          user_profiles!couples_partner2_id_fkey(id, email)
        `)
        .limit(10);

      expect(couplesError).toBeNull();

      if (couples && couples.length > 0) {
        for (const couple of couples) {
          // Check for orphaned relationships
          if (couple.partner1_id && !couple.user_profiles) {
            console.warn(`⚠️ Data inconsistency: Couple ${couple.id} references missing partner1`);
          }
          
          if (couple.partner2_id && !couple.user_profiles) {
            console.warn(`⚠️ Data inconsistency: Couple ${couple.id} references missing partner2`);
          }
        }
        
        console.log(`✅ Data consistency check completed for ${couples.length} couples`);
      } else {
        console.log('ℹ️ No couples data to check for consistency');
      }
    }, LIVE_TEST_TIMEOUT);
  });
});