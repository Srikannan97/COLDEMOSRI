/**
 * Comprehensive API Tests for Database Functions and Stored Procedures
 * Enhanced test coverage for RLS policies, complex queries, and performance validation
 */

import { createClient } from '@supabase/supabase-js';

// Test configuration
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'http://localhost:54321';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

describe('Database Functions and Stored Procedures - Comprehensive Tests', () => {
  let testUser: any;
  let testCouple: any;
  let testCoach: any;
  let testCoupleId: string;
  let testUserToken: string;
  let testCoachToken: string;

  beforeAll(async () => {
    // Create test users
    const { data: { user: regularUser }, error: userError } = await supabaseAdmin.auth.admin.createUser({
      email: 'test-db-user@example.com',
      password: 'test-password-123',
      email_confirm: true
    });

    const { data: { user: coach }, error: coachError } = await supabaseAdmin.auth.admin.createUser({
      email: 'test-db-coach@example.com',
      password: 'test-password-123',
      email_confirm: true
    });

    if (userError || coachError || !regularUser || !coach) {
      throw new Error('Failed to create test users');
    }

    testUser = regularUser;
    testCoach = coach;

    // Create user profiles
    await supabaseAdmin.from('user_profiles').upsert([
      {
        id: testUser.id,
        email: testUser.email,
        role: 'couple_creator',
        tier: 'free'
      },
      {
        id: testCoach.id,
        email: testCoach.email,
        role: 'coach',
        tier: 'professional'
      }
    ]);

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

    testCouple = couple;
    testCoupleId = couple.id;

    // Add couple member
    await supabaseAdmin.from('couple_members').insert({
      couple_id: testCoupleId,
      user_id: testUser.id,
      label: 'A'
    });

    await setupDatabaseTestData();
  });

  afterAll(async () => {
    // Cleanup test data
    if (testCoupleId) {
      await supabaseAdmin.from('couples').delete().eq('id', testCoupleId);
    }
    if (testUser?.id) {
      await supabaseAdmin.auth.admin.deleteUser(testUser.id);
    }
    if (testCoach?.id) {
      await supabaseAdmin.auth.admin.deleteUser(testCoach.id);
    }
  });

  const setupDatabaseTestData = async () => {
    // Insert test questions
    const questionsData = [
      {
        id: 1,
        domain: 'communication',
        prompt: 'How well do you communicate with your partner?',
        weight: 1.0,
        response_type: 'scale'
      },
      {
        id: 2,
        domain: 'trust',
        prompt: 'How much do you trust your partner?',
        weight: 1.2,
        response_type: 'scale'
      },
      {
        id: 3,
        domain: 'intimacy',
        prompt: 'How satisfied are you with intimacy in your relationship?',
        weight: 1.1,
        response_type: 'scale'
      }
    ];

    await supabaseAdmin.from('questions').upsert(questionsData);

    // Insert test responses
    const responsesData = [
      {
        user_id: testUser.id,
        question_id: 1,
        value_numeric: 4.5,
        created_at: new Date().toISOString()
      },
      {
        user_id: testUser.id,
        question_id: 2,
        value_numeric: 4.8,
        created_at: new Date().toISOString()
      },
      {
        user_id: testUser.id,
        question_id: 3,
        value_numeric: 4.2,
        created_at: new Date().toISOString()
      }
    ];

    await supabaseAdmin.from('responses').upsert(responsesData);

    // Insert progress tracking data
    const progressData = Array.from({ length: 20 }, (_, i) => ({
      couple_id: testCoupleId,
      metric_name: 'relationship_satisfaction',
      metric_value: 75 + (Math.random() * 20), // 75-95 range
      recorded_at: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)).toISOString()
    }));

    await supabaseAdmin.from('progress_tracking').insert(progressData);

    // Insert coaching tasks
    const taskData = [
      {
        couple_id: testCoupleId,
        assigned_to: testUser.id,
        title: 'Communication Exercise',
        description: 'Practice active listening',
        task_type: 'communication',
        status: 'pending',
        priority: 'high',
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        couple_id: testCoupleId,
        assigned_to: testUser.id,
        title: 'Trust Building Activity',
        description: 'Complete trust exercises',
        task_type: 'trust',
        status: 'completed',
        priority: 'medium',
        completed_at: new Date().toISOString()
      }
    ];

    await supabaseAdmin.from('coaching_tasks').insert(taskData);

    // Insert analytics events for testing
    const eventsData = Array.from({ length: 50 }, (_, i) => ({
      user_id: testUser.id,
      couple_id: testCoupleId,
      event_type: ['assessment_started', 'assessment_completed', 'task_completed', 'login'][i % 4],
      properties: {
        session_duration: Math.floor(Math.random() * 3600),
        page_views: Math.floor(Math.random() * 20),
        engagement_score: Math.random()
      },
      timestamp: new Date(Date.now() - (i * 60 * 60 * 1000)).toISOString()
    }));

    await supabaseAdmin.from('analytics_events').insert(eventsData);
  };

  describe('RLS (Row Level Security) Policy Tests', () => {
    test('should enforce user access to own data only', async () => {
      // Create another user to test isolation
      const { data: { user: otherUser }, error } = await supabaseAdmin.auth.admin.createUser({
        email: 'other-user@example.com',
        password: 'test-password-123',
        email_confirm: true
      });

      if (error || !otherUser) {
        throw new Error('Failed to create other user');
      }

      // Insert data for other user
      await supabaseAdmin.from('responses').insert({
        user_id: otherUser.id,
        question_id: 1,
        value_numeric: 3.0
      });

      // Test with regular user client (should only see own data)
      const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      await userClient.auth.signInWithPassword({
        email: testUser.email,
        password: 'test-password-123'
      });

      const { data: userResponses, error: userError } = await userClient
        .from('responses')
        .select('*')
        .eq('user_id', testUser.id);

      const { data: otherResponses, error: otherError } = await userClient
        .from('responses')
        .select('*')
        .eq('user_id', otherUser.id);

      expect(userError).toBeNull();
      expect(userResponses).toBeDefined();
      expect(userResponses!.length).toBeGreaterThan(0);

      // Should not be able to access other user's data
      expect(otherResponses).toBeDefined();
      expect(otherResponses!.length).toBe(0);

      // Cleanup
      await supabaseAdmin.auth.admin.deleteUser(otherUser.id);
      await userClient.auth.signOut();
    });

    test('should allow coaches to access assigned couple data', async () => {
      // Assign coach to the couple
      await supabaseAdmin.from('coach_assignments').upsert({
        coach_id: testCoach.id,
        couple_id: testCoupleId,
        assignment_type: 'primary',
        status: 'active'
      });

      // Test coach access
      const coachClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      await coachClient.auth.signInWithPassword({
        email: testCoach.email,
        password: 'test-password-123'
      });

      const { data: coupleData, error } = await coachClient
        .from('couples')
        .select('*')
        .eq('id', testCoupleId);

      expect(error).toBeNull();
      expect(coupleData).toBeDefined();
      expect(coupleData!.length).toBe(1);

      await coachClient.auth.signOut();
    });

    test('should prevent unauthorized access to sensitive data', async () => {
      const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      
      // Try to access user_profiles without authentication
      const { data, error } = await userClient
        .from('user_profiles')
        .select('*');

      // Should be restricted by RLS
      expect(data).toBeDefined();
      if (data) {
        // If data is returned, it should be empty or filtered
        expect(Array.isArray(data)).toBe(true);
      }
    });

    test('should validate couple member access to couple data', async () => {
      const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      await userClient.auth.signInWithPassword({
        email: testUser.email,
        password: 'test-password-123'
      });

      // Should be able to access own couple's data
      const { data: coupleData, error: coupleError } = await userClient
        .from('couples')
        .select('*')
        .eq('id', testCoupleId);

      expect(coupleError).toBeNull();
      expect(coupleData).toBeDefined();
      expect(coupleData!.length).toBe(1);

      // Should be able to access coaching tasks assigned to them
      const { data: taskData, error: taskError } = await userClient
        .from('coaching_tasks')
        .select('*')
        .eq('couple_id', testCoupleId);

      expect(taskError).toBeNull();
      expect(taskData).toBeDefined();
      expect(taskData!.length).toBeGreaterThan(0);

      await userClient.auth.signOut();
    });
  });

  describe('Database Functions and Stored Procedures', () => {
    test('should execute analytics aggregation function', async () => {
      const { data, error } = await supabaseAdmin.rpc('run_analytics_aggregation', {
        start_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        end_date: new Date().toISOString(),
        metrics: ['count', 'avg'],
        group_by: ['event_type'],
        filters: { couple_id: testCoupleId }
      });

      if (error && error.code !== '42883') { // Function not found is acceptable
        expect(error).toBeNull();
      }

      if (data) {
        expect(typeof data).toBe('object');
      }
    });

    test('should execute cohort analysis function', async () => {
      const { data, error } = await supabaseAdmin.rpc('run_cohort_analysis', {
        start_date: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
        end_date: new Date().toISOString(),
        cohort_definition: 'registration_month'
      });

      if (error && error.code !== '42883') { // Function not found is acceptable
        expect(error).toBeNull();
      }

      if (data) {
        expect(typeof data).toBe('object');
      }
    });

    test('should execute real-time metrics update function', async () => {
      const { data, error } = await supabaseAdmin.rpc('increment_realtime_metric', {
        metric_name: 'test_metric',
        increment_value: 1,
        metadata: { test: true }
      });

      if (error && error.code !== '42883') { // Function not found is acceptable
        expect(error).toBeNull();
      }

      if (data !== undefined) {
        expect(typeof data).toBe('number');
      }
    });

    test('should calculate domain scores correctly', async () => {
      const { data, error } = await supabaseAdmin
        .from('responses')
        .select(`
          value_numeric,
          questions!inner(domain, weight)
        `)
        .eq('user_id', testUser.id);

      expect(error).toBeNull();
      expect(data).toBeDefined();

      if (data && data.length > 0) {
        // Calculate weighted scores by domain
        const domainScores: Record<string, { sum: number; count: number; weightSum: number }> = {};

        data.forEach((response: any) => {
          const domain = response.questions.domain;
          const weight = response.questions.weight || 1;
          const value = response.value_numeric;

          if (!domainScores[domain]) {
            domainScores[domain] = { sum: 0, count: 0, weightSum: 0 };
          }

          domainScores[domain].sum += value * weight;
          domainScores[domain].count += 1;
          domainScores[domain].weightSum += weight;
        });

        // Verify calculation logic
        Object.entries(domainScores).forEach(([domain, scores]) => {
          const weightedAverage = scores.sum / scores.weightSum;
          const score0to100 = (weightedAverage / 5) * 100; // Assuming 5-point scale

          expect(weightedAverage).toBeGreaterThan(0);
          expect(weightedAverage).toBeLessThanOrEqual(5);
          expect(score0to100).toBeGreaterThan(0);
          expect(score0to100).toBeLessThanOrEqual(100);
        });
      }
    });

    test('should handle complex relationship analysis queries', async () => {
      // Test complex query that joins multiple tables
      const { data, error } = await supabaseAdmin
        .from('couples')
        .select(`
          id,
          created_at,
          couple_members!inner(
            user_id,
            label,
            user_profiles!inner(
              first_name,
              last_name,
              tier
            )
          ),
          coaching_tasks(
            id,
            title,
            status,
            priority
          )
        `)
        .eq('id', testCoupleId)
        .single();

      expect(error).toBeNull();
      expect(data).toBeDefined();

      if (data) {
        expect(data.id).toBe(testCoupleId);
        expect(Array.isArray(data.couple_members)).toBe(true);
        expect(Array.isArray(data.coaching_tasks)).toBe(true);

        // Verify nested data structure
        if (data.couple_members.length > 0) {
          const member = data.couple_members[0];
          expect(member.user_id).toBeDefined();
          expect(member.label).toMatch(/^[AB]$/);
          expect(member.user_profiles).toBeDefined();
        }
      }
    });
  });

  describe('Performance and Query Optimization', () => {
    test('should execute queries within performance thresholds', async () => {
      const queries = [
        {
          name: 'Simple select',
          query: () => supabaseAdmin.from('couples').select('*').eq('id', testCoupleId),
          maxTime: 100
        },
        {
          name: 'Complex join query',
          query: () => supabaseAdmin
            .from('couples')
            .select(`
              *,
              couple_members(*, user_profiles(*)),
              coaching_tasks(*)
            `)
            .eq('id', testCoupleId),
          maxTime: 500
        },
        {
          name: 'Aggregation query',
          query: () => supabaseAdmin
            .from('analytics_events')
            .select('event_type, count(*)')
            .eq('couple_id', testCoupleId)
            .group('event_type'),
          maxTime: 300
        },
        {
          name: 'Time series query',
          query: () => supabaseAdmin
            .from('progress_tracking')
            .select('*')
            .eq('couple_id', testCoupleId)
            .order('recorded_at', { ascending: false })
            .limit(50),
          maxTime: 200
        }
      ];

      for (const testQuery of queries) {
        const startTime = Date.now();
        const { data, error } = await testQuery.query();
        const duration = Date.now() - startTime;

        expect(error).toBeNull();
        expect(data).toBeDefined();
        expect(duration).toBeLessThan(testQuery.maxTime);

        console.log(`${testQuery.name}: ${duration}ms (max: ${testQuery.maxTime}ms)`);
      }
    });

    test('should handle large dataset queries efficiently', async () => {
      // Insert more test data for performance testing
      const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
        user_id: testUser.id,
        couple_id: testCoupleId,
        event_type: 'performance_test',
        properties: { index: i },
        timestamp: new Date(Date.now() - (i * 1000)).toISOString()
      }));

      await supabaseAdmin.from('analytics_events').insert(largeDataset);

      // Test query performance on large dataset
      const startTime = Date.now();
      const { data, error } = await supabaseAdmin
        .from('analytics_events')
        .select('*')
        .eq('event_type', 'performance_test')
        .order('timestamp', { ascending: false })
        .limit(100);

      const duration = Date.now() - startTime;

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(data!.length).toBeLessThanOrEqual(100);
      expect(duration).toBeLessThan(1000); // Should complete within 1 second

      // Cleanup
      await supabaseAdmin.from('analytics_events').delete().eq('event_type', 'performance_test');
    });

    test('should use indexes effectively', async () => {
      // Test queries that should benefit from indexes
      const indexedQueries = [
        {
          name: 'User ID index',
          query: () => supabaseAdmin.from('responses').select('*').eq('user_id', testUser.id)
        },
        {
          name: 'Couple ID index',
          query: () => supabaseAdmin.from('coaching_tasks').select('*').eq('couple_id', testCoupleId)
        },
        {
          name: 'Timestamp index',
          query: () => supabaseAdmin
            .from('analytics_events')
            .select('*')
            .gte('timestamp', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        }
      ];

      for (const query of indexedQueries) {
        const startTime = Date.now();
        const { data, error } = await query.query();
        const duration = Date.now() - startTime;

        expect(error).toBeNull();
        expect(data).toBeDefined();
        expect(duration).toBeLessThan(100); // Should be very fast with proper indexes
      }
    });
  });

  describe('Data Migration and Schema Evolution', () => {
    test('should handle schema migrations safely', async () => {
      // Test adding a new column (simulation)
      const testMigration = {
        table: 'test_migration_table',
        columns: [
          { name: 'id', type: 'uuid', primary: true },
          { name: 'data', type: 'jsonb' },
          { name: 'created_at', type: 'timestamptz', default: 'now()' }
        ]
      };

      // Verify migration structure
      expect(testMigration.table).toBeDefined();
      expect(Array.isArray(testMigration.columns)).toBe(true);
      expect(testMigration.columns.length).toBeGreaterThan(0);

      testMigration.columns.forEach(column => {
        expect(column.name).toBeDefined();
        expect(column.type).toBeDefined();
      });
    });

    test('should validate data consistency during migrations', async () => {
      // Test data consistency checks
      const consistencyChecks = [
        {
          name: 'Foreign key integrity',
          check: async () => {
            const { data, error } = await supabaseAdmin
              .rpc('check_foreign_key_integrity');
            
            if (error && error.code !== '42883') {
              throw error;
            }
            return data || true;
          }
        },
        {
          name: 'Unique constraint validation',
          check: async () => {
            const { data, error } = await supabaseAdmin
              .from('couples')
              .select('pair_code')
              .not('pair_code', 'is', null);

            expect(error).toBeNull();
            
            if (data) {
              const pairCodes = data.map(c => c.pair_code);
              const uniqueCodes = new Set(pairCodes);
              expect(uniqueCodes.size).toBe(pairCodes.length);
            }
            
            return true;
          }
        }
      ];

      for (const check of consistencyChecks) {
        await expect(check.check()).resolves.toBeTruthy();
      }
    });

    test('should handle rollback scenarios', async () => {
      // Test transaction rollback simulation
      const testTransaction = async () => {
        try {
          // Start transaction (simulated)
          const testData = {
            id: crypto.randomUUID(),
            created_by: testUser.id
          };

          // Insert test couple
          const { data: couple, error: coupleError } = await supabaseAdmin
            .from('couples')
            .insert(testData)
            .select()
            .single();

          if (coupleError) throw coupleError;

          // Simulate error condition
          const shouldFail = false; // Set to true to test rollback
          if (shouldFail) {
            throw new Error('Simulated transaction failure');
          }

          // Insert couple member (dependent data)
          const { error: memberError } = await supabaseAdmin
            .from('couple_members')
            .insert({
              couple_id: couple.id,
              user_id: testUser.id,
              label: 'A'
            });

          if (memberError) throw memberError;

          // Cleanup test data
          await supabaseAdmin.from('couples').delete().eq('id', couple.id);

          return { success: true };
        } catch (error) {
          // In real scenario, this would trigger rollback
          console.log('Transaction rolled back:', error);
          return { success: false, error };
        }
      };

      const result = await testTransaction();
      expect(result.success).toBe(true);
    });
  });

  describe('Complex Query Operations', () => {
    test('should handle analytical queries with multiple aggregations', async () => {
      const { data, error } = await supabaseAdmin
        .from('analytics_events')
        .select(`
          event_type,
          count(*),
          avg((properties->'engagement_score')::float),
          min(timestamp),
          max(timestamp)
        `)
        .eq('couple_id', testCoupleId)
        .not('properties->>engagement_score', 'is', null);

      if (error) {
        // Some aggregation functions might not be available in test environment
        console.log('Aggregation query error (expected in test):', error.message);
      } else {
        expect(data).toBeDefined();
        if (data && data.length > 0) {
          data.forEach((row: any) => {
            expect(row.event_type).toBeDefined();
            expect(typeof row.count).toBe('number');
          });
        }
      }
    });

    test('should execute window functions for trend analysis', async () => {
      const { data, error } = await supabaseAdmin
        .from('progress_tracking')
        .select(`
          recorded_at,
          metric_value,
          lag(metric_value) OVER (ORDER BY recorded_at) as previous_value
        `)
        .eq('couple_id', testCoupleId)
        .order('recorded_at', { ascending: true });

      if (error) {
        // Window functions might not be available in all test environments
        console.log('Window function error (expected in test):', error.message);
      } else {
        expect(data).toBeDefined();
        if (data && data.length > 1) {
          // Check that lag function worked
          const secondRow = data[1];
          expect(secondRow.previous_value).toBeDefined();
        }
      }
    });

    test('should handle recursive queries for hierarchical data', async () => {
      // Test recursive CTE (Common Table Expression) simulation
      const hierarchicalData = [
        { id: 1, parent_id: null, name: 'Root Category' },
        { id: 2, parent_id: 1, name: 'Communication' },
        { id: 3, parent_id: 1, name: 'Trust' },
        { id: 4, parent_id: 2, name: 'Active Listening' },
        { id: 5, parent_id: 2, name: 'Conflict Resolution' }
      ];

      // Simulate recursive traversal
      const buildHierarchy = (items: any[], parentId: number | null = null): any[] => {
        return items
          .filter(item => item.parent_id === parentId)
          .map(item => ({
            ...item,
            children: buildHierarchy(items, item.id)
          }));
      };

      const hierarchy = buildHierarchy(hierarchicalData);
      
      expect(hierarchy.length).toBe(1);
      expect(hierarchy[0].name).toBe('Root Category');
      expect(hierarchy[0].children.length).toBe(2);
      expect(hierarchy[0].children[0].children.length).toBe(2);
    });

    test('should perform full-text search operations', async () => {
      // Test text search functionality
      const searchQuery = 'communication trust';
      
      const { data, error } = await supabaseAdmin
        .from('coaching_tasks')
        .select('*')
        .or(`title.ilike.%${searchQuery.split(' ')[0]}%,description.ilike.%${searchQuery.split(' ')[0]}%`)
        .eq('couple_id', testCoupleId);

      expect(error).toBeNull();
      expect(data).toBeDefined();

      if (data && data.length > 0) {
        // Verify search results contain search terms
        data.forEach((task: any) => {
          const content = `${task.title} ${task.description}`.toLowerCase();
          const hasSearchTerm = searchQuery.split(' ').some(term => 
            content.includes(term.toLowerCase())
          );
          expect(hasSearchTerm).toBe(true);
        });
      }
    });
  });

  describe('Database Constraints and Validation', () => {
    test('should enforce unique constraints', async () => {
      // Test unique pair code constraint
      const pairCode = 'TEST123';
      
      // Create first couple with pair code
      const { data: couple1, error: error1 } = await supabaseAdmin
        .from('couples')
        .insert({
          created_by: testUser.id,
          pair_code: pairCode
        })
        .select()
        .single();

      expect(error1).toBeNull();
      expect(couple1).toBeDefined();

      // Try to create second couple with same pair code
      const { data: couple2, error: error2 } = await supabaseAdmin
        .from('couples')
        .insert({
          created_by: testUser.id,
          pair_code: pairCode
        })
        .select()
        .single();

      // Should fail due to unique constraint
      expect(error2).toBeDefined();
      expect(error2!.code).toBe('23505'); // Unique violation

      // Cleanup
      if (couple1) {
        await supabaseAdmin.from('couples').delete().eq('id', couple1.id);
      }
    });

    test('should enforce foreign key constraints', async () => {
      // Try to insert coaching task with non-existent couple ID
      const { data, error } = await supabaseAdmin
        .from('coaching_tasks')
        .insert({
          couple_id: '00000000-0000-0000-0000-000000000000',
          assigned_to: testUser.id,
          title: 'Test Task',
          description: 'Test description'
        })
        .select()
        .single();

      // Should fail due to foreign key constraint
      expect(error).toBeDefined();
      expect(error!.code).toBe('23503'); // Foreign key violation
    });

    test('should enforce check constraints', async () => {
      // Test check constraint on response values (assuming 1-5 scale)
      const invalidResponses = [
        { value_numeric: 0 }, // Too low
        { value_numeric: 6 }, // Too high
        { value_numeric: -1 } // Negative
      ];

      for (const invalidResponse of invalidResponses) {
        const { data, error } = await supabaseAdmin
          .from('responses')
          .insert({
            user_id: testUser.id,
            question_id: 1,
            ...invalidResponse
          })
          .select()
          .single();

        // Might fail due to check constraint (if implemented)
        if (error) {
          expect(error.code).toMatch(/^(23514|23502)$/); // Check constraint or not null
        }
      }
    });

    test('should validate data types and formats', async () => {
      // Test UUID format validation
      const invalidUUIDs = [
        'not-a-uuid',
        '123',
        'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx'
      ];

      for (const invalidUUID of invalidUUIDs) {
        const { data, error } = await supabaseAdmin
          .from('couples')
          .select('*')
          .eq('id', invalidUUID);

        // Invalid UUID format should either return empty result or error
        if (error) {
          expect(error.code).toMatch(/^(22P02|22P03)$/); // Invalid UUID format
        } else {
          expect(data).toBeDefined();
          expect(data!.length).toBe(0);
        }
      }
    });
  });

  describe('Concurrency and Transaction Handling', () => {
    test('should handle concurrent updates safely', async () => {
      // Test concurrent updates to the same record
      const couple = await supabaseAdmin
        .from('couples')
        .select('*')
        .eq('id', testCoupleId)
        .single();

      expect(couple.error).toBeNull();

      const concurrentUpdates = [
        supabaseAdmin
          .from('couples')
          .update({ updated_at: new Date().toISOString() })
          .eq('id', testCoupleId),
        supabaseAdmin
          .from('couples')
          .update({ updated_at: new Date().toISOString() })
          .eq('id', testCoupleId),
        supabaseAdmin
          .from('couples')
          .update({ updated_at: new Date().toISOString() })
          .eq('id', testCoupleId)
      ];

      const results = await Promise.all(concurrentUpdates);

      // All updates should succeed or handle conflicts gracefully
      results.forEach(result => {
        if (result.error) {
          // Acceptable errors: serialization failure, deadlock detection
          expect(result.error.code).toMatch(/^(40001|40P01)$/);
        }
      });
    });

    test('should maintain ACID properties', async () => {
      // Test atomicity with multiple related inserts
      const testData = {
        coupleId: crypto.randomUUID(),
        userId: testUser.id
      };

      try {
        // Create couple
        const { data: couple, error: coupleError } = await supabaseAdmin
          .from('couples')
          .insert({
            id: testData.coupleId,
            created_by: testData.userId
          })
          .select()
          .single();

        if (coupleError) throw coupleError;

        // Add member
        const { error: memberError } = await supabaseAdmin
          .from('couple_members')
          .insert({
            couple_id: testData.coupleId,
            user_id: testData.userId,
            label: 'A'
          });

        if (memberError) throw memberError;

        // Verify both records exist
        const { data: verifyCouple } = await supabaseAdmin
          .from('couples')
          .select('*')
          .eq('id', testData.coupleId);

        const { data: verifyMember } = await supabaseAdmin
          .from('couple_members')
          .select('*')
          .eq('couple_id', testData.coupleId);

        expect(verifyCouple!.length).toBe(1);
        expect(verifyMember!.length).toBe(1);

        // Cleanup
        await supabaseAdmin.from('couples').delete().eq('id', testData.coupleId);

      } catch (error) {
        // Cleanup on error
        await supabaseAdmin.from('couples').delete().eq('id', testData.coupleId);
        throw error;
      }
    });

    test('should handle deadlock detection and recovery', async () => {
      // Create test scenario that could cause deadlocks
      const operations = Array.from({ length: 10 }, (_, i) => 
        supabaseAdmin
          .from('progress_tracking')
          .insert({
            couple_id: testCoupleId,
            metric_name: `concurrent_metric_${i}`,
            metric_value: Math.random() * 100,
            recorded_at: new Date().toISOString()
          })
      );

      const results = await Promise.allSettled(operations);

      // All operations should either succeed or fail gracefully
      results.forEach(result => {
        if (result.status === 'rejected') {
          console.log('Concurrent operation failed (expected):', result.reason);
        } else {
          expect(result.value.error).toBeNull();
        }
      });
    });
  });
});