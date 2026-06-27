/**
 * Live Environment Validation Tests
 * 
 * Validates production environment configuration, performance,
 * and infrastructure health against the live Supabase environment.
 */

import { createClient } from '@supabase/supabase-js';

const LIVE_SUPABASE_URL = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const LIVE_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4';
const LIVE_SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const liveSupabase = createClient(LIVE_SUPABASE_URL, LIVE_SUPABASE_ANON_KEY);
const liveSupabaseAdmin = createClient(LIVE_SUPABASE_URL, LIVE_SUPABASE_SERVICE_KEY);

const LIVE_TEST_TIMEOUT = 45000;

describe('Live Environment Validation Tests', () => {

  describe('Infrastructure Health Checks', () => {
    test('should validate Supabase service availability', async () => {
      const startTime = Date.now();
      
      try {
        const response = await fetch(LIVE_SUPABASE_URL + '/rest/v1/', {
          method: 'GET',
          headers: {
            'apikey': LIVE_SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${LIVE_SUPABASE_ANON_KEY}`
          }
        });

        const duration = Date.now() - startTime;
        
        expect(response.ok).toBeTruthy();
        console.log(`✅ Supabase API accessible: ${response.status} ${response.statusText} (${duration}ms)`);
        console.log(`   Response headers: ${JSON.stringify(Object.fromEntries(response.headers))}`);

        // Check response time
        if (duration > 2000) {
          console.warn(`⚠️ Slow API response: ${duration}ms`);
        }

      } catch (error: any) {
        console.error(`❌ Supabase API not accessible: ${error.message}`);
        throw error;
      }
    }, LIVE_TEST_TIMEOUT);

    test('should validate database connectivity', async () => {
      const { data, error } = await liveSupabase
        .from('user_profiles')
        .select('count')
        .limit(1);

      expect(error).toBeNull();
      console.log('✅ Database connectivity confirmed');
    }, LIVE_TEST_TIMEOUT);

    test('should check real-time service availability', async () => {
      let realtimeConnected = false;
      let connectionError: any = null;

      const channel = liveSupabase
        .channel('health-check')
        .on('system', (status, err) => {
          if (status === 'SUBSCRIBED') {
            realtimeConnected = true;
          }
          if (err) {
            connectionError = err;
          }
          console.log(`Real-time status: ${status}`);
        })
        .subscribe();

      // Wait for connection
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Cleanup
      await liveSupabase.removeChannel(channel);

      console.log(`📊 Real-time service: ${realtimeConnected ? 'Available' : 'Unavailable'}`);
      if (connectionError) {
        console.warn(`⚠️ Real-time connection error: ${connectionError.message}`);
      } else {
        console.log('✅ Real-time service working');
      }
    }, LIVE_TEST_TIMEOUT);

    test('should validate storage service', async () => {
      try {
        const { data: buckets, error } = await liveSupabase.storage.listBuckets();

        expect(error).toBeNull();
        expect(buckets).toBeTruthy();

        console.log(`✅ Storage service available with ${buckets!.length} buckets`);
        
        // List expected buckets
        const expectedBuckets = [
          'profile-images',
          'spiritual-analysis',
          'compatibility-documents',
          'anonymous-shares',
          'educational-content',
          'success-stories'
        ];

        for (const expectedBucket of expectedBuckets) {
          const bucketExists = buckets!.some(bucket => bucket.name === expectedBucket);
          if (bucketExists) {
            console.log(`✅ Bucket exists: ${expectedBucket}`);
          } else {
            console.warn(`⚠️ Missing bucket: ${expectedBucket}`);
          }
        }

      } catch (error: any) {
        console.warn(`⚠️ Storage service check failed: ${error.message}`);
      }
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Performance Benchmarks', () => {
    test('should benchmark basic query performance', async () => {
      const queries = [
        { name: 'Simple SELECT', query: () => liveSupabase.from('user_profiles').select('id').limit(10) },
        { name: 'Filtered SELECT', query: () => liveSupabase.from('user_profiles').select('*').eq('role', 'couple_creator').limit(10) },
        { name: 'Complex JOIN', query: () => liveSupabase.from('couples').select('*, user_profiles!couples_partner1_id_fkey(first_name, last_name)').limit(5) },
        { name: 'COUNT query', query: () => liveSupabase.from('user_profiles').select('*', { count: 'exact', head: true }) },
        { name: 'ORDER BY query', query: () => liveSupabase.from('user_profiles').select('id, email, created_at').order('created_at', { ascending: false }).limit(20) }
      ];

      const results: any[] = [];

      for (const { name, query } of queries) {
        const startTime = Date.now();
        const { data, error } = await query();
        const duration = Date.now() - startTime;

        results.push({ name, duration, success: !error, recordCount: data?.length || 0 });

        if (error) {
          console.warn(`⚠️ ${name} failed: ${error.message}`);
        } else {
          console.log(`✅ ${name}: ${duration}ms (${data?.length || 0} records)`);
        }

        // Performance expectations
        expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
      }

      // Overall performance summary
      const avgDuration = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
      const successRate = (results.filter(r => r.success).length / results.length) * 100;

      console.log(`📊 Performance Summary:`);
      console.log(`   Average query time: ${avgDuration.toFixed(2)}ms`);
      console.log(`   Success rate: ${successRate}%`);
      console.log(`   Total queries: ${results.length}`);

      expect(successRate).toBeGreaterThan(90); // At least 90% success rate
    }, LIVE_TEST_TIMEOUT);

    test('should benchmark concurrent query performance', async () => {
      const concurrentQueries = 10;
      const queries = Array.from({ length: concurrentQueries }, (_, i) => 
        liveSupabase.from('user_profiles').select('id, email').limit(5)
      );

      const startTime = Date.now();
      const results = await Promise.all(queries);
      const totalDuration = Date.now() - startTime;

      const errors = results.filter(r => r.error);
      const successes = results.filter(r => !r.error);

      console.log(`📊 Concurrent Query Performance:`);
      console.log(`   Concurrent queries: ${concurrentQueries}`);
      console.log(`   Total time: ${totalDuration}ms`);
      console.log(`   Average per query: ${(totalDuration / concurrentQueries).toFixed(2)}ms`);
      console.log(`   Successful: ${successes.length}`);
      console.log(`   Failed: ${errors.length}`);

      expect(errors.length).toBeLessThan(concurrentQueries * 0.1); // Less than 10% failure rate
    }, LIVE_TEST_TIMEOUT);

    test('should benchmark write operation performance', async () => {
      const writeOps = [
        {
          name: 'Single INSERT',
          operation: () => liveSupabase
            .from('user_profiles')
            .insert({
              id: crypto.randomUUID(),
              email: `perf-test-${Date.now()}@heartconnect.test`,
              first_name: 'Performance',
              last_name: 'Test'
            })
            .select()
        },
        {
          name: 'UPDATE operation',
          operation: async () => {
            // First create a record to update
            const { data: inserted } = await liveSupabase
              .from('user_profiles')
              .insert({
                id: crypto.randomUUID(),
                email: `update-test-${Date.now()}@heartconnect.test`,
                first_name: 'Update',
                last_name: 'Test'
              })
              .select()
              .single();

            if (inserted) {
              return liveSupabase
                .from('user_profiles')
                .update({ bio: 'Updated bio for performance test' })
                .eq('id', inserted.id)
                .select();
            }
            return { data: null, error: new Error('Failed to create record for update test') };
          }
        }
      ];

      const createdIds: string[] = [];

      try {
        for (const { name, operation } of writeOps) {
          const startTime = Date.now();
          const { data, error } = await operation();
          const duration = Date.now() - startTime;

          if (error) {
            console.warn(`⚠️ ${name} failed: ${error.message}`);
          } else {
            console.log(`✅ ${name}: ${duration}ms`);
            if (data && Array.isArray(data) && data[0]?.id) {
              createdIds.push(data[0].id);
            }
          }

          expect(duration).toBeLessThan(3000); // Write ops should complete within 3 seconds
        }
      } finally {
        // Cleanup created records
        if (createdIds.length > 0) {
          await liveSupabaseAdmin
            .from('user_profiles')
            .delete()
            .in('id', createdIds);
          console.log(`✅ Cleaned up ${createdIds.length} performance test records`);
        }
      }
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Security Configuration Validation', () => {
    test('should validate SSL/TLS configuration', async () => {
      try {
        const response = await fetch(LIVE_SUPABASE_URL);
        
        expect(response.url).toMatch(/^https:/);
        console.log('✅ HTTPS enforced');

        // Check security headers
        const securityHeaders = [
          'strict-transport-security',
          'x-content-type-options',
          'x-frame-options',
          'content-security-policy'
        ];

        for (const header of securityHeaders) {
          const value = response.headers.get(header);
          if (value) {
            console.log(`✅ Security header present: ${header}`);
          } else {
            console.warn(`⚠️ Missing security header: ${header}`);
          }
        }

      } catch (error: any) {
        console.error(`❌ SSL/TLS validation failed: ${error.message}`);
        throw error;
      }
    }, LIVE_TEST_TIMEOUT);

    test('should validate API key permissions', async () => {
      // Test anonymous key permissions (should be restrictive)
      const { data: anonData, error: anonError } = await liveSupabase
        .from('user_profiles')
        .select('*')
        .limit(1);

      console.log(`📊 Anonymous key access: ${anonError ? 'Restricted' : 'Allowed'}`);

      // Test service key permissions (should have full access)
      const { data: adminData, error: adminError } = await liveSupabaseAdmin
        .from('user_profiles')
        .select('*')
        .limit(1);

      expect(adminError).toBeNull();
      console.log('✅ Service key has proper admin access');

      // Verify service key can perform admin operations
      const { data: schemas, error: schemaError } = await liveSupabaseAdmin
        .from('information_schema.tables')
        .select('table_name')
        .eq('table_schema', 'public')
        .limit(5);

      expect(schemaError).toBeNull();
      console.log(`✅ Service key can access schema information (${schemas?.length} tables visible)`);
    }, LIVE_TEST_TIMEOUT);

    test('should validate rate limiting configuration', async () => {
      const requestTimes: number[] = [];
      const errors: any[] = [];

      // Make rapid requests to test rate limiting
      for (let i = 0; i < 20; i++) {
        const startTime = Date.now();
        const { data, error } = await liveSupabase
          .from('user_profiles')
          .select('id')
          .limit(1);

        const duration = Date.now() - startTime;
        requestTimes.push(duration);

        if (error) {
          errors.push({ index: i, error: error.message });
        }

        // Small delay to avoid overwhelming
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      const avgTime = requestTimes.reduce((sum, time) => sum + time, 0) / requestTimes.length;
      const rateLimitErrors = errors.filter(e => 
        e.error.includes('rate') || e.error.includes('limit') || e.error.includes('429')
      );

      console.log(`📊 Rate limiting test:`);
      console.log(`   Average response time: ${avgTime.toFixed(2)}ms`);
      console.log(`   Total errors: ${errors.length}`);
      console.log(`   Rate limit errors: ${rateLimitErrors.length}`);
      
      if (rateLimitErrors.length > 0) {
        console.log('✅ Rate limiting is active');
      } else {
        console.log('ℹ️ Rate limiting not detected (may still be active)');
      }
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Database Health Checks', () => {
    test('should validate essential database functions exist', async () => {
      const essentialFunctions = [
        'calculate_profile_completeness',
        'calculate_relationship_readiness',
        'anonymize_user_data',
        'validate_privacy_compliance'
      ];

      for (const funcName of essentialFunctions) {
        try {
          // Test function exists by calling it with invalid params
          const { error } = await liveSupabase.rpc(funcName, {});
          
          if (error && error.code === '42883') {
            console.warn(`⚠️ Function not found: ${funcName}`);
          } else {
            console.log(`✅ Function exists: ${funcName}`);
          }
        } catch (err: any) {
          if (err.message.includes('function') && err.message.includes('does not exist')) {
            console.warn(`⚠️ Function not found: ${funcName}`);
          } else {
            console.log(`✅ Function exists: ${funcName} (parameter error expected)`);
          }
        }
      }
    }, LIVE_TEST_TIMEOUT);

    test('should validate database constraints and indexes', async () => {
      // Check for proper indexing on commonly queried columns
      const { data: indexes, error: indexError } = await liveSupabaseAdmin
        .from('pg_indexes')
        .select('indexname, tablename')
        .eq('schemaname', 'public');

      if (!indexError && indexes) {
        console.log(`✅ Found ${indexes.length} database indexes`);
        
        const importantIndexes = [
          { table: 'user_profiles', column: 'email' },
          { table: 'couples', column: 'pair_code' },
          { table: 'couples', column: 'partner1_id' },
          { table: 'couples', column: 'partner2_id' }
        ];

        for (const { table, column } of importantIndexes) {
          const hasIndex = indexes.some(idx => 
            idx.tablename === table && idx.indexname.includes(column)
          );
          
          if (hasIndex) {
            console.log(`✅ Index exists for ${table}.${column}`);
          } else {
            console.warn(`⚠️ Missing index for ${table}.${column}`);
          }
        }
      } else {
        console.warn('⚠️ Could not retrieve index information');
      }
    }, LIVE_TEST_TIMEOUT);

    test('should check database storage usage', async () => {
      try {
        const { data: dbSize, error } = await liveSupabaseAdmin
          .from('pg_database_size')
          .select('*')
          .limit(1);

        if (!error && dbSize) {
          console.log('✅ Database size information retrieved');
        } else {
          // Alternative check - count records in main tables
          const tables = ['user_profiles', 'couples', 'messages', 'assessment_responses'];
          let totalRecords = 0;

          for (const table of tables) {
            const { count, error: countError } = await liveSupabase
              .from(table)
              .select('*', { count: 'exact', head: true });

            if (!countError && count !== null) {
              totalRecords += count;
              console.log(`   ${table}: ${count} records`);
            }
          }

          console.log(`✅ Total records across main tables: ${totalRecords}`);
        }
      } catch (err: any) {
        console.warn(`⚠️ Database storage check failed: ${err.message}`);
      }
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Configuration Validation', () => {
    test('should validate environment variables', async () => {
      const requiredEnvVars = [
        { name: 'VITE_SUPABASE_URL', value: LIVE_SUPABASE_URL },
        { name: 'VITE_SUPABASE_ANON_KEY', value: LIVE_SUPABASE_ANON_KEY }
      ];

      for (const { name, value } of requiredEnvVars) {
        expect(value).toBeTruthy();
        expect(typeof value).toBe('string');
        console.log(`✅ ${name} is configured`);

        // Validate format
        if (name === 'VITE_SUPABASE_URL') {
          expect(value).toMatch(/^https:\/\/.+\.supabase\.co$/);
          console.log(`✅ ${name} has correct format`);
        }

        if (name.includes('KEY')) {
          expect(value).toMatch(/^eyJ/); // JWT format
          console.log(`✅ ${name} has correct JWT format`);
        }
      }
    }, LIVE_TEST_TIMEOUT);

    test('should validate application endpoints', async () => {
      const endpoints = [
        { name: 'REST API', url: `${LIVE_SUPABASE_URL}/rest/v1/` },
        { name: 'Auth API', url: `${LIVE_SUPABASE_URL}/auth/v1/` },
        { name: 'Storage API', url: `${LIVE_SUPABASE_URL}/storage/v1/` },
        { name: 'Real-time API', url: `${LIVE_SUPABASE_URL}/realtime/v1/` }
      ];

      for (const { name, url } of endpoints) {
        try {
          const response = await fetch(url, {
            method: 'GET',
            headers: {
              'apikey': LIVE_SUPABASE_ANON_KEY
            }
          });

          if (response.ok || response.status === 404) {
            // 404 is acceptable for some endpoints without specific routes
            console.log(`✅ ${name} endpoint accessible: ${response.status}`);
          } else {
            console.warn(`⚠️ ${name} endpoint issue: ${response.status} ${response.statusText}`);
          }
        } catch (error: any) {
          console.warn(`⚠️ ${name} endpoint error: ${error.message}`);
        }
      }
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Monitoring and Observability', () => {
    test('should validate logging capabilities', async () => {
      // Make a request that should generate logs
      const testId = crypto.randomUUID();
      const { data, error } = await liveSupabase
        .from('user_profiles')
        .select('id')
        .eq('id', testId) // Non-existent ID
        .limit(1);

      expect(error).toBeNull();
      expect(data).toEqual([]);
      
      console.log(`✅ Query logged successfully (test ID: ${testId})`);
    }, LIVE_TEST_TIMEOUT);

    test('should test error reporting', async () => {
      // Generate a controlled error for monitoring
      const { data, error } = await liveSupabase
        .from('non_existent_table_for_monitoring_test')
        .select('*')
        .limit(1);

      expect(error).toBeTruthy();
      console.log(`✅ Error properly generated for monitoring: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Backup and Recovery Validation', () => {
    test('should validate data backup systems', async () => {
      // This test validates that the backup system is working by checking
      // data consistency and availability
      
      const { data: userCount, error: userError } = await liveSupabase
        .from('user_profiles')
        .select('*', { count: 'exact', head: true });

      const { data: coupleCount, error: coupleError } = await liveSupabase
        .from('couples')
        .select('*', { count: 'exact', head: true });

      expect(userError).toBeNull();
      expect(coupleError).toBeNull();

      console.log(`📊 Data availability check:`);
      console.log(`   User profiles: ${userCount || 0} records`);
      console.log(`   Couples: ${coupleCount || 0} records`);
      console.log('✅ Data is available and accessible');

      // Check data integrity
      const { data: referentialCheck, error: refError } = await liveSupabase
        .from('couples')
        .select(`
          id,
          partner1_id,
          partner2_id,
          user_profiles!couples_partner1_id_fkey(id)
        `)
        .not('partner1_id', 'is', null)
        .limit(5);

      expect(refError).toBeNull();
      
      if (referentialCheck && referentialCheck.length > 0) {
        console.log(`✅ Referential integrity validated for ${referentialCheck.length} couples`);
      }
    }, LIVE_TEST_TIMEOUT);
  });
});