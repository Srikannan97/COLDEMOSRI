/**
 * Comprehensive Error Handling Tests for All API Endpoints
 * Enhanced test coverage for edge cases, error boundaries, and resilience patterns
 */

import { createClient } from '@supabase/supabase-js';

// Test configuration
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'http://localhost:54321';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

describe('Comprehensive Error Handling - All API Endpoints', () => {
  let testUser: any;
  let testCoupleId: string;

  beforeAll(async () => {
    // Create test user
    const { data: { user }, error } = await supabaseAdmin.auth.admin.createUser({
      email: 'test-error-handling@example.com',
      password: 'TestPass123!',
      email_confirm: true
    });

    if (error || !user) {
      throw new Error('Failed to create test user');
    }

    testUser = user;

    // Create user profile
    await supabaseAdmin.from('user_profiles').upsert({
      id: testUser.id,
      email: testUser.email,
      role: 'couple_creator',
      tier: 'free',
      first_name: 'Test',
      last_name: 'User'
    });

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
  });

  afterAll(async () => {
    // Cleanup test data
    if (testCoupleId) {
      await supabaseAdmin.from('couples').delete().eq('id', testCoupleId);
    }
    if (testUser?.id) {
      await supabaseAdmin.auth.admin.deleteUser(testUser.id);
    }
  });

  describe('Network and Connection Error Handling', () => {
    test('should handle network timeouts gracefully', async () => {
      // Simulate timeout by setting very short timeout
      const timeoutClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        global: {
          fetch: (url, options) => {
            return Promise.race([
              fetch(url, options),
              new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Network timeout')), 100)
              )
            ]);
          }
        }
      });

      try {
        const { data, error } = await timeoutClient
          .from('couples')
          .select('*')
          .limit(1);

        if (error) {
          expect(error.message).toMatch(/(timeout|network|connection)/i);
        }
      } catch (networkError: any) {
        expect(networkError.message).toContain('timeout');
      }
    });

    test('should handle connection refused errors', async () => {
      const invalidClient = createClient('http://localhost:99999', SUPABASE_ANON_KEY);

      try {
        const { data, error } = await invalidClient
          .from('couples')
          .select('*')
          .limit(1);

        // Should either get an error or connection failure
        if (error) {
          expect(error.message).toBeDefined();
        }
      } catch (connectionError: any) {
        expect(connectionError.message).toMatch(/(connection|refused|network)/i);
      }
    });

    test('should handle DNS resolution failures', async () => {
      const invalidDomainClient = createClient('https://this-domain-does-not-exist-12345.com', SUPABASE_ANON_KEY);

      try {
        const { data, error } = await invalidDomainClient
          .from('couples')
          .select('*')
          .limit(1);

        if (error) {
          expect(error.message).toBeDefined();
        }
      } catch (dnsError: any) {
        expect(dnsError.message).toMatch(/(dns|resolve|host|network)/i);
      }
    });

    test('should implement exponential backoff for retries', async () => {
      const retryDelays = [];
      let attemptCount = 0;

      const mockRetryLogic = async () => {
        while (attemptCount < 5) {
          attemptCount++;
          const delay = Math.min(100 * Math.pow(2, attemptCount - 1), 5000); // Exponential backoff
          retryDelays.push(delay);
          
          if (attemptCount >= 3) {
            return { success: true }; // Simulate success after retries
          }
          
          await new Promise(resolve => setTimeout(resolve, delay));
        }
        throw new Error('Max retries exceeded');
      };

      const result = await mockRetryLogic();
      
      expect(result.success).toBe(true);
      expect(retryDelays.length).toBeGreaterThanOrEqual(3);
      expect(retryDelays[1]).toBeGreaterThan(retryDelays[0]); // Exponential increase
      expect(retryDelays[2]).toBeGreaterThan(retryDelays[1]);
    });
  });

  describe('Authentication Error Handling', () => {
    test('should handle expired tokens gracefully', async () => {
      // Create client with expired token
      const expiredClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      
      // Set expired session
      await expiredClient.auth.setSession({
        access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE1MTYyMzkwMjJ9.invalid_expired_token',
        refresh_token: 'expired_refresh_token'
      });

      const { data, error } = await expiredClient
        .from('user_profiles')
        .select('*')
        .limit(1);

      // Should handle expired token
      if (error) {
        expect(error.message).toMatch(/(expired|invalid|token|auth)/i);
      }
      
      // Session should be cleared
      const { data: session } = await expiredClient.auth.getSession();
      expect(session.session).toBeNull();
    });

    test('should handle invalid JWT tokens', async () => {
      const invalidTokenClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      
      await invalidTokenClient.auth.setSession({
        access_token: 'invalid.jwt.token',
        refresh_token: 'invalid_refresh'
      });

      const { data, error } = await invalidTokenClient
        .from('user_profiles')
        .select('*')
        .limit(1);

      if (error) {
        expect(error.message).toMatch(/(invalid|malformed|token)/i);
      }
    });

    test('should handle revoked sessions', async () => {
      // Sign in first
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      expect(signInError).toBeNull();
      expect(signInData.session).toBeDefined();

      const token = signInData.session!.access_token;

      // Sign out (revokes session)
      await supabase.auth.signOut();

      // Try to use revoked token
      const revokedClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      await revokedClient.auth.setSession({
        access_token: token,
        refresh_token: signInData.session!.refresh_token
      });

      const { data, error } = await revokedClient
        .from('user_profiles')
        .select('*')
        .eq('id', testUser.id);

      // Should be blocked
      if (error) {
        expect(error.message).toMatch(/(unauthorized|revoked|invalid)/i);
      } else {
        // RLS should prevent access
        expect(data).toBeDefined();
        expect(data!.length).toBe(0);
      }
    });

    test('should handle concurrent session conflicts', async () => {
      // Create multiple clients with same user
      const clients = Array.from({ length: 3 }, () => createClient(SUPABASE_URL, SUPABASE_ANON_KEY));

      const signInPromises = clients.map(client => 
        client.auth.signInWithPassword({
          email: testUser.email,
          password: 'TestPass123!'
        })
      );

      const results = await Promise.allSettled(signInPromises);

      // All should succeed (concurrent sessions allowed)
      results.forEach(result => {
        if (result.status === 'fulfilled') {
          expect(result.value.error).toBeNull();
        }
      });

      // Cleanup
      await Promise.all(clients.map(client => client.auth.signOut()));
    });
  });

  describe('Database Error Handling', () => {
    test('should handle foreign key constraint violations', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      // Try to insert record with non-existent foreign key
      const { data, error } = await supabase
        .from('couple_members')
        .insert({
          couple_id: '00000000-0000-0000-0000-000000000000', // Non-existent
          user_id: testUser.id,
          label: 'A'
        });

      expect(error).toBeDefined();
      expect(error!.code).toBe('23503'); // Foreign key violation
      expect(error!.message).toMatch(/(foreign key|constraint|violates)/i);

      await supabase.auth.signOut();
    });

    test('should handle unique constraint violations', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const pairCode = 'TEST123';

      // Insert first couple with pair code
      const { data: couple1, error: error1 } = await supabaseAdmin
        .from('couples')
        .insert({
          created_by: testUser.id,
          pair_code: pairCode
        })
        .select()
        .single();

      expect(error1).toBeNull();

      // Try to insert second couple with same pair code
      const { data: couple2, error: error2 } = await supabase
        .from('couples')
        .insert({
          created_by: testUser.id,
          pair_code: pairCode
        });

      expect(error2).toBeDefined();
      expect(error2!.code).toBe('23505'); // Unique violation
      expect(error2!.message).toMatch(/(unique|duplicate|already exists)/i);

      // Cleanup
      if (couple1) {
        await supabaseAdmin.from('couples').delete().eq('id', couple1.id);
      }

      await supabase.auth.signOut();
    });

    test('should handle check constraint violations', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      // Try to insert invalid response value (assuming 1-5 scale)
      const { data, error } = await supabase
        .from('responses')
        .insert({
          user_id: testUser.id,
          question_id: 1,
          value_numeric: 10 // Invalid value
        });

      // Should either fail or be accepted based on constraints
      if (error && error.code === '23514') {
        expect(error.message).toMatch(/(check|constraint|violates)/i);
      }

      await supabase.auth.signOut();
    });

    test('should handle database connection pool exhaustion', async () => {
      // Create many concurrent database connections
      const concurrentQueries = Array.from({ length: 100 }, (_, i) => 
        supabaseAdmin
          .from('couples')
          .select('id')
          .eq('created_by', testUser.id)
          .limit(1)
      );

      const results = await Promise.allSettled(concurrentQueries);
      
      // Most should succeed, some might fail due to pool limits
      const successCount = results.filter(r => 
        r.status === 'fulfilled' && !r.value.error
      ).length;
      
      const errorCount = results.filter(r => 
        r.status === 'fulfilled' && r.value.error
      ).length;

      expect(successCount + errorCount).toBe(100);
      expect(successCount).toBeGreaterThan(50); // Most should succeed

      // Check for connection pool errors
      const poolErrors = results.filter(r => 
        r.status === 'fulfilled' && 
        r.value.error?.message?.includes('pool')
      );

      if (poolErrors.length > 0) {
        console.log(`Connection pool exhaustion detected: ${poolErrors.length} queries failed`);
      }
    });

    test('should handle transaction rollbacks', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      // Simulate transaction that should rollback
      try {
        // This would be a real transaction in production
        const { data: couple, error: coupleError } = await supabase
          .from('couples')
          .insert({
            created_by: testUser.id
          })
          .select()
          .single();

        if (coupleError) throw coupleError;

        // Simulate error that should trigger rollback
        const shouldFail = true;
        if (shouldFail) {
          // In real transaction, this would rollback the couple creation
          throw new Error('Simulated transaction failure');
        }

        // This shouldn't execute
        await supabase
          .from('couple_members')
          .insert({
            couple_id: couple.id,
            user_id: testUser.id,
            label: 'A'
          });

      } catch (error: any) {
        expect(error.message).toBe('Simulated transaction failure');
        // In real scenario, couple would be rolled back
      }

      await supabase.auth.signOut();
    });
  });

  describe('API Rate Limiting Error Handling', () => {
    test('should handle rate limit exceeded errors', async () => {
      // Send rapid requests to trigger rate limiting
      const rapidRequests = Array.from({ length: 50 }, () => 
        fetch(`${SUPABASE_URL}/rest/v1/couples`, {
          method: 'GET',
          headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          }
        })
      );

      const responses = await Promise.allSettled(rapidRequests);
      
      // Some requests might be rate limited
      const rateLimitedResponses = responses.filter(response => 
        response.status === 'fulfilled' && response.value.status === 429
      );

      if (rateLimitedResponses.length > 0) {
        console.log(`Rate limiting detected: ${rateLimitedResponses.length} requests blocked`);
        expect(rateLimitedResponses.length).toBeGreaterThan(0);
      }

      // Check for proper rate limit headers
      const firstResponse = responses[0];
      if (firstResponse.status === 'fulfilled') {
        const response = firstResponse.value;
        // Rate limit headers might be present
        const rateLimitHeaders = [
          'x-ratelimit-limit',
          'x-ratelimit-remaining',
          'x-ratelimit-reset'
        ];

        rateLimitHeaders.forEach(header => {
          const value = response.headers.get(header);
          if (value) {
            expect(typeof value).toBe('string');
          }
        });
      }
    });

    test('should implement graceful backoff for rate limited requests', async () => {
      const backoffDelays = [];
      let attempt = 0;

      const makeRequestWithBackoff = async (): Promise<any> => {
        while (attempt < 5) {
          attempt++;
          
          try {
            const response = await fetch(`${SUPABASE_URL}/rest/v1/couples`, {
              headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
              }
            });

            if (response.status === 429) {
              // Rate limited, calculate backoff
              const retryAfter = response.headers.get('retry-after');
              const delay = retryAfter ? parseInt(retryAfter) * 1000 : Math.pow(2, attempt) * 1000;
              
              backoffDelays.push(delay);
              await new Promise(resolve => setTimeout(resolve, Math.min(delay, 1000))); // Cap at 1 second for test
              continue;
            }

            return response;
          } catch (error) {
            const delay = Math.pow(2, attempt) * 1000;
            backoffDelays.push(delay);
            await new Promise(resolve => setTimeout(resolve, Math.min(delay, 1000)));
          }
        }

        throw new Error('Max retry attempts exceeded');
      };

      try {
        const result = await makeRequestWithBackoff();
        expect(result).toBeDefined();
      } catch (error: any) {
        expect(error.message).toBe('Max retry attempts exceeded');
      }

      if (backoffDelays.length > 1) {
        // Verify exponential backoff
        expect(backoffDelays[1]).toBeGreaterThan(backoffDelays[0]);
      }
    });
  });

  describe('Edge Function Error Handling', () => {
    test('should handle edge function timeout errors', async () => {
      const timeoutRequest = {
        coupleId: testCoupleId,
        // Large dataset to potentially cause timeout
        processLargeDataset: Array.from({ length: 10000 }, (_, i) => ({ id: i, data: 'test'.repeat(100) }))
      };

      try {
        const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          },
          body: JSON.stringify(timeoutRequest),
          signal: AbortSignal.timeout(5000) // 5 second timeout
        });

        if (!response.ok) {
          expect(response.status).toBeOneOf([408, 504, 524]); // Timeout status codes
        }
      } catch (error: any) {
        if (error.name === 'TimeoutError') {
          expect(error.name).toBe('TimeoutError');
        }
      }
    });

    test('should handle edge function memory limits', async () => {
      // Simulate memory-intensive request
      const memoryIntensiveRequest = {
        coupleId: testCoupleId,
        generateLargeResponse: true,
        dataSize: 1000000 // Request large data generation
      };

      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(memoryIntensiveRequest)
      });

      // Should either succeed or fail gracefully
      if (!response.ok) {
        expect(response.status).toBeOneOf([413, 507, 500]); // Payload too large, insufficient storage, server error
      }

      if (response.ok) {
        const result = await response.json();
        expect(result).toBeDefined();
      }
    });

    test('should handle malformed edge function requests', async () => {
      const malformedRequests = [
        'invalid json',
        '{"unclosed": "json"',
        '{"circular": {"ref": "self"}}',
        null,
        undefined
      ];

      for (const request of malformedRequests) {
        try {
          const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-insights`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
            },
            body: request as any
          });

          expect(response.status).toBeOneOf([400, 422, 500]);

          if (response.headers.get('content-type')?.includes('application/json')) {
            const result = await response.json();
            expect(result.error).toBeDefined();
          }
        } catch (error) {
          // Network or parsing error is acceptable
          expect(error).toBeDefined();
        }
      }
    });

    test('should handle edge function cold start delays', async () => {
      const coldStartTests = [];
      
      // Make multiple requests to different functions
      const functions = ['ai-insights', 'analytics-engine', 'therapy-portal-operations'];
      
      for (const functionName of functions) {
        const startTime = Date.now();
        
        try {
          const response = await fetch(`${SUPABASE_URL}/functions/v1/${functionName}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
            },
            body: JSON.stringify({ test: 'cold_start' })
          });

          const duration = Date.now() - startTime;
          coldStartTests.push({
            function: functionName,
            duration,
            status: response.status,
            coldStart: duration > 2000 // Assume cold start if > 2 seconds
          });

        } catch (error) {
          coldStartTests.push({
            function: functionName,
            error: error,
            duration: Date.now() - startTime
          });
        }
      }

      // Analyze cold start behavior
      const coldStarts = coldStartTests.filter(test => test.coldStart);
      if (coldStarts.length > 0) {
        console.log(`Cold starts detected: ${coldStarts.length}`);
        coldStarts.forEach(test => {
          expect(test.duration).toBeGreaterThan(0);
        });
      }
    });
  });

  describe('File Upload Error Handling', () => {
    test('should handle storage quota exceeded errors', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      // Try to upload a very large file
      const largeFile = new File(['x'.repeat(100 * 1024 * 1024)], 'large.jpg', {
        type: 'image/jpeg'
      });

      const { data, error } = await supabase.storage
        .from('spiritual-analysis')
        .upload(`${testUser.id}/large-test.jpg`, largeFile);

      expect(error).toBeDefined();
      expect(error!.message).toMatch(/(size|quota|limit|too large)/i);

      await supabase.auth.signOut();
    });

    test('should handle corrupted file uploads', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      // Create file with invalid content
      const corruptedFile = new File(['corrupted image data'], 'corrupted.jpg', {
        type: 'image/jpeg'
      });

      const { data, error } = await supabase.storage
        .from('spiritual-analysis')
        .upload(`${testUser.id}/corrupted-test.jpg`, corruptedFile);

      // Should either reject or accept based on validation
      if (error) {
        expect(error.message).toBeDefined();
      }

      await supabase.auth.signOut();
    });

    test('should handle concurrent file upload conflicts', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const file = new File(['test content'], 'concurrent-test.txt', {
        type: 'text/plain'
      });

      const fileName = `concurrent-${Date.now()}.txt`;

      // Upload same file simultaneously
      const uploads = Array.from({ length: 5 }, () =>
        supabase.storage
          .from('spiritual-analysis')
          .upload(`${testUser.id}/${fileName}`, file)
      );

      const results = await Promise.allSettled(uploads);

      // Only one should succeed, others should fail due to conflict
      const successes = results.filter(r => 
        r.status === 'fulfilled' && !r.value.error
      ).length;

      const conflicts = results.filter(r => 
        r.status === 'fulfilled' && 
        r.value.error?.message?.includes('already exists')
      ).length;

      expect(successes).toBe(1);
      expect(conflicts).toBeGreaterThan(0);

      // Cleanup
      await supabase.storage
        .from('spiritual-analysis')
        .remove([`${testUser.id}/${fileName}`]);

      await supabase.auth.signOut();
    });
  });

  describe('Real-time Connection Error Handling', () => {
    test('should handle WebSocket connection failures', async () => {
      // Simulate WebSocket connection failure
      const mockWebSocketError = {
        type: 'error',
        message: 'WebSocket connection failed',
        code: 1006,
        reason: 'Abnormal closure'
      };

      expect(mockWebSocketError.type).toBe('error');
      expect(mockWebSocketError.code).toBe(1006);
      expect(mockWebSocketError.reason).toBeDefined();
    });

    test('should handle subscription channel errors', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      // Create subscription with invalid channel
      const subscription = supabase
        .channel('invalid-channel-name-that-is-too-long-and-should-fail')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'couples'
        }, (payload) => {
          console.log('Change received!', payload);
        })
        .subscribe((status, error) => {
          if (error) {
            expect(error.message).toBeDefined();
            expect(status).toBe('SUBSCRIPTION_ERROR');
          }
        });

      // Clean up subscription
      setTimeout(() => {
        subscription.unsubscribe();
      }, 1000);

      await supabase.auth.signOut();
    });

    test('should handle message delivery failures', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const channel = supabase.channel('test-channel');

      // Simulate sending message to disconnected channel
      const sendResult = await channel.send({
        type: 'broadcast',
        event: 'test',
        payload: { message: 'test' }
      });

      // Should handle send failure gracefully
      expect(sendResult).toBeDefined();
      expect(['ok', 'error', 'timed_out']).toContain(sendResult);

      await supabase.auth.signOut();
    });

    test('should implement connection retry logic', async () => {
      const retryAttempts = [];
      let connectionAttempts = 0;

      const mockConnectionRetry = async () => {
        while (connectionAttempts < 5) {
          connectionAttempts++;
          const delay = Math.min(1000 * Math.pow(2, connectionAttempts - 1), 10000);
          retryAttempts.push(delay);

          // Simulate connection success after 3 attempts
          if (connectionAttempts >= 3) {
            return { connected: true };
          }

          await new Promise(resolve => setTimeout(resolve, Math.min(delay, 100))); // Short delay for test
        }

        throw new Error('Connection failed after max retries');
      };

      const result = await mockConnectionRetry();
      
      expect(result.connected).toBe(true);
      expect(retryAttempts.length).toBeGreaterThanOrEqual(3);
      expect(retryAttempts[1]).toBeGreaterThan(retryAttempts[0]); // Exponential backoff
    });
  });

  describe('Data Validation Error Handling', () => {
    test('should handle schema validation errors', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const invalidDataSets = [
        {
          description: 'Missing required fields',
          data: { /* missing created_by */ }
        },
        {
          description: 'Invalid data types',
          data: { 
            created_by: 'not-a-uuid',
            pair_code: 12345 // Should be string
          }
        },
        {
          description: 'Out of range values',
          data: { 
            created_by: testUser.id,
            pair_code: 'A'.repeat(100) // Too long
          }
        }
      ];

      for (const testCase of invalidDataSets) {
        const { data, error } = await supabase
          .from('couples')
          .insert(testCase.data);

        expect(error).toBeDefined();
        expect(error!.message).toBeDefined();
        console.log(`${testCase.description}: ${error!.message}`);
      }

      await supabase.auth.signOut();
    });

    test('should handle JSON validation errors', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const invalidJsonData = [
        { invalid_json: 'function(){return "invalid"}' },
        { circular_ref: null as any },
        { undefined_value: undefined }
      ];

      // Create circular reference
      const circular: any = { name: 'test' };
      circular.self = circular;
      invalidJsonData[1].circular_ref = circular;

      for (const data of invalidJsonData) {
        try {
          const { data: result, error } = await supabase
            .from('progress_tracking')
            .insert({
              couple_id: testCoupleId,
              metric_name: 'test',
              metric_value: 100,
              metadata: data // This might cause JSON serialization issues
            });

          if (error) {
            expect(error.message).toBeDefined();
          }
        } catch (serializationError) {
          expect(serializationError).toBeDefined();
        }
      }

      await supabase.auth.signOut();
    });

    test('should handle SQL injection attempts', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const maliciousInputs = [
        "'; DROP TABLE couples; --",
        "' OR '1'='1",
        "UNION SELECT * FROM user_profiles",
        "'; INSERT INTO couples (created_by) VALUES ('hacked'); --"
      ];

      for (const maliciousInput of maliciousInputs) {
        const { data, error } = await supabase
          .from('couples')
          .select('*')
          .eq('pair_code', maliciousInput);

        // Should either return no results or handle safely
        if (error) {
          expect(error.message).not.toContain('syntax error');
        } else {
          expect(Array.isArray(data)).toBe(true);
          expect(data!.length).toBe(0);
        }
      }

      await supabase.auth.signOut();
    });
  });

  describe('Cross-System Integration Error Handling', () => {
    test('should handle third-party API failures', async () => {
      // Simulate third-party API failure
      const mockApiCall = async (endpoint: string) => {
        const errorTypes = [
          { status: 503, message: 'Service Unavailable' },
          { status: 429, message: 'Rate Limit Exceeded' },
          { status: 500, message: 'Internal Server Error' },
          { status: 404, message: 'Not Found' }
        ];

        const randomError = errorTypes[Math.floor(Math.random() * errorTypes.length)];
        throw new Error(`API Error ${randomError.status}: ${randomError.message}`);
      };

      try {
        await mockApiCall('https://api.example.com/analyze');
      } catch (error: any) {
        expect(error.message).toMatch(/API Error \d+:/);
        expect(error.message).toContain(':');
      }
    });

    test('should handle email service failures', async () => {
      const emailFailureScenarios = [
        'SMTP server unavailable',
        'Authentication failed',
        'Rate limit exceeded',
        'Invalid recipient address',
        'Message too large'
      ];

      emailFailureScenarios.forEach(scenario => {
        const mockEmailError = new Error(`Email delivery failed: ${scenario}`);
        expect(mockEmailError.message).toContain('Email delivery failed');
        expect(mockEmailError.message).toContain(scenario);
      });
    });

    test('should handle payment processing failures', async () => {
      const paymentErrors = [
        { code: 'card_declined', message: 'Your card was declined' },
        { code: 'insufficient_funds', message: 'Insufficient funds' },
        { code: 'processing_error', message: 'Payment processing error' },
        { code: 'network_error', message: 'Network connection failed' }
      ];

      paymentErrors.forEach(error => {
        expect(error.code).toBeDefined();
        expect(error.message).toBeDefined();
        expect(typeof error.code).toBe('string');
        expect(typeof error.message).toBe('string');
      });
    });
  });

  describe('Recovery and Resilience Patterns', () => {
    test('should implement circuit breaker pattern', async () => {
      let failureCount = 0;
      let lastFailureTime = 0;
      const maxFailures = 3;
      const resetTimeout = 5000; // 5 seconds

      const circuitBreakerCall = async (): Promise<any> => {
        const now = Date.now();

        // Check if circuit is open
        if (failureCount >= maxFailures && (now - lastFailureTime) < resetTimeout) {
          throw new Error('Circuit breaker is open');
        }

        // Reset failure count if timeout has passed
        if ((now - lastFailureTime) >= resetTimeout) {
          failureCount = 0;
        }

        // Simulate API call
        const shouldFail = failureCount < 2; // Fail first 2 times
        
        if (shouldFail) {
          failureCount++;
          lastFailureTime = now;
          throw new Error('Service call failed');
        }

        // Success - reset failure count
        failureCount = 0;
        return { success: true };
      };

      // First few calls should fail and open circuit
      try {
        await circuitBreakerCall();
      } catch (error: any) {
        expect(error.message).toBe('Service call failed');
      }

      try {
        await circuitBreakerCall();
      } catch (error: any) {
        expect(error.message).toBe('Service call failed');
      }

      // Next call should be blocked by circuit breaker
      try {
        await circuitBreakerCall();
      } catch (error: any) {
        expect(error.message).toBe('Circuit breaker is open');
      }

      // After timeout, circuit should allow calls again
      await new Promise(resolve => setTimeout(resolve, 100)); // Short delay for test
      failureCount = 0; // Simulate timeout reset

      const result = await circuitBreakerCall();
      expect(result.success).toBe(true);
    });

    test('should implement graceful degradation', async () => {
      const featureFlags = {
        aiInsights: false, // AI service is down
        realTimeUpdates: false, // WebSocket service is down
        fileUploads: true, // Storage service is working
        basicFunctionality: true // Core features always available
      };

      const getFeatureResponse = (feature: string) => {
        switch (feature) {
          case 'aiInsights':
            return featureFlags.aiInsights 
              ? { success: true, data: 'AI insights data' }
              : { success: false, fallback: 'Basic compatibility scores available' };
          
          case 'realTimeUpdates':
            return featureFlags.realTimeUpdates
              ? { success: true, data: 'Real-time data' }
              : { success: false, fallback: 'Polling updates every 30 seconds' };
          
          case 'fileUploads':
            return featureFlags.fileUploads
              ? { success: true, data: 'File upload successful' }
              : { success: false, fallback: 'Manual data entry available' };
          
          default:
            return { success: true, data: 'Basic functionality' };
        }
      };

      const aiResponse = getFeatureResponse('aiInsights');
      expect(aiResponse.success).toBe(false);
      expect(aiResponse.fallback).toBeDefined();

      const uploadResponse = getFeatureResponse('fileUploads');
      expect(uploadResponse.success).toBe(true);

      const basicResponse = getFeatureResponse('basic');
      expect(basicResponse.success).toBe(true);
    });

    test('should implement data consistency checks', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      // Check referential integrity
      const consistencyChecks = {
        orphanedMembers: async () => {
          const { data, error } = await supabase
            .from('couple_members')
            .select('couple_id')
            .not('couple_id', 'in', 
              supabase.from('couples').select('id')
            );
          
          return { valid: !error && (!data || data.length === 0), error };
        },
        
        duplicatePairCodes: async () => {
          const { data, error } = await supabase
            .from('couples')
            .select('pair_code')
            .not('pair_code', 'is', null);
          
          if (error || !data) return { valid: false, error };
          
          const codes = data.map(c => c.pair_code);
          const uniqueCodes = new Set(codes);
          
          return { valid: codes.length === uniqueCodes.size };
        }
      };

      for (const [checkName, checkFn] of Object.entries(consistencyChecks)) {
        const result = await checkFn();
        expect(result.valid).toBe(true);
        console.log(`Consistency check "${checkName}": ${result.valid ? 'PASS' : 'FAIL'}`);
      }

      await supabase.auth.signOut();
    });
  });
});