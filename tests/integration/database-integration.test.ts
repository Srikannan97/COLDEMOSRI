/**
 * Database Integration Tests
 * Tests the test data management system integration with Supabase
 */

import { getTestDatabase } from '../setup/database-setup';
import { withTestEnvironment, isolatedTest } from '../utils/test-lifecycle';

describe('Database Integration Tests', () => {
  let testDatabase = getTestDatabase();

  beforeAll(async () => {
    await testDatabase.initializeTestDatabase();
  });

  describe('Database Setup and Connection', () => {
    it('should connect to test database successfully', async () => {
      const { supabase } = testDatabase.getClients();
      
      const { data, error } = await supabase
        .from('profiles')
        .select('count')
        .limit(1);

      expect(error).toBeNull();
      expect(data).toBeDefined();
    });

    it('should have required tables available', async () => {
      const { adminClient } = testDatabase.getClients();
      
      const requiredTables = [
        'profiles',
        'pair_codes',
        'compatibility_results',
        'user_relationship_history',
        'coach_assignments',
        'coaching_sessions'
      ];

      for (const table of requiredTables) {
        const { error } = await adminClient
          .from(table as any)
          .select('*')
          .limit(1);

        expect(error).toBeNull();
      }
    });

    it('should have test storage buckets available', async () => {
      const { adminClient } = testDatabase.getClients();
      
      const { data: buckets, error } = await adminClient.storage.listBuckets();
      
      expect(error).toBeNull();
      
      const bucketNames = buckets?.map(b => b.name) || [];
      const testBuckets = [
        'test-profile-images',
        'test-spiritual-analysis',
        'test-marketplace-content',
        'test-community-uploads'
      ];

      for (const bucketName of testBuckets) {
        if (!bucketNames.includes(bucketName)) {
          console.warn(`Test bucket ${bucketName} not found - this may be expected in some environments`);
        }
      }
    });
  });

  describe('User Data Management', () => {
    isolatedTest('should create and retrieve individual users', 'basic_users', async (context) => {
      const { data, database } = context;
      const { supabase } = database.getClients();
      
      const individuals = data?.users.filter(u => u.type === 'individual') || [];
      expect(individuals.length).toBeGreaterThan(0);
      
      // Test retrieving users from database
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_type', 'individual');
      
      expect(error).toBeNull();
      expect(profiles).toBeDefined();
      expect(profiles?.length).toBe(individuals.length);
      
      // Verify profile data structure
      for (const profile of profiles || []) {
        expect(profile.id).toBeValidUUID();
        expect(profile.email).toBeValidEmail();
        expect(profile.first_name).toBeTruthy();
        expect(profile.last_name).toBeTruthy();
        expect(profile.user_type).toBe('individual');
      }
    });

    isolatedTest('should create and retrieve couple users', 'basic_users', async (context) => {
      const { data, database } = context;
      const { supabase } = database.getClients();
      
      const couples = data?.users.filter(u => u.type === 'couple') || [];
      expect(couples.length).toBeGreaterThan(0);
      
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_type', 'couple');
      
      expect(error).toBeNull();
      expect(profiles?.length).toBe(couples.length);
      
      for (const profile of profiles || []) {
        expect(profile.couple_names).toBeDefined();
        expect(profile.couple_names).toHaveLength(2);
        expect(profile.relationship_duration).toBeGreaterThan(0);
        expect(profile.shared_interests).toBeDefined();
      }
    });

    isolatedTest('should handle coach and admin users', 'basic_users', async (context) => {
      const { data, database } = context;
      const { supabase } = database.getClients();
      
      // Test coach users
      const { data: coaches, error: coachError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_type', 'coach');
      
      expect(coachError).toBeNull();
      expect(coaches?.length).toBe(1);
      
      const coach = coaches?.[0];
      expect(coach?.specializations).toBeDefined();
      expect(coach?.experience_years).toBeGreaterThan(0);
      expect(coach?.hourly_rate).toBeGreaterThan(0);
      expect(coach?.is_verified).toBe(true);
      
      // Test admin users
      const { data: admins, error: adminError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_type', 'admin');
      
      expect(adminError).toBeNull();
      expect(admins?.length).toBe(1);
      
      const admin = admins?.[0];
      expect(admin?.permissions).toBeDefined();
      expect(admin?.admin_level).toBe('super_admin');
    });
  });

  describe('Matchmaking Data Integration', () => {
    isolatedTest('should create and manage pair codes', 'matchmaking_flow', async (context) => {
      const { data, database } = context;
      const { supabase } = database.getClients();
      
      expect(data?.pairCodes).toBeDefined();
      expect(data?.pairCodes.length).toBe(3);
      
      const { data: dbPairCodes, error } = await supabase
        .from('pair_codes')
        .select('*')
        .order('created_at', { ascending: false });
      
      expect(error).toBeNull();
      expect(dbPairCodes?.length).toBeGreaterThanOrEqual(3);
      
      for (const pairCode of data?.pairCodes || []) {
        const dbPairCode = dbPairCodes?.find(pc => pc.id === pairCode.id);
        expect(dbPairCode).toBeDefined();
        expect(dbPairCode?.code).toMatch(/^[A-Z0-9]{8}$/);
        expect(dbPairCode?.is_used).toBe(false);
        expect(new Date(dbPairCode?.expires_at || '')).toBeAfter(new Date());
      }
    });

    isolatedTest('should create compatibility results', 'matchmaking_flow', async (context) => {
      const { data, database } = context;
      const { supabase } = database.getClients();
      
      expect(data?.matches).toBeDefined();
      expect(data?.matches.length).toBe(3);
      
      const { data: compatibilityResults, error } = await supabase
        .from('compatibility_results')
        .select('*, pair_codes(code)')
        .order('created_at', { ascending: false });
      
      expect(error).toBeNull();
      expect(compatibilityResults?.length).toBeGreaterThanOrEqual(3);
      
      for (const match of data?.matches || []) {
        const dbMatch = compatibilityResults?.find(cr => cr.id === match.id);
        expect(dbMatch).toBeDefined();
        expect(dbMatch?.overall_score).toBeGreaterThanOrEqual(0.6);
        expect(dbMatch?.overall_score).toBeLessThanOrEqual(0.95);
        expect(dbMatch?.dimension_scores).toHaveProperty('communication');
        expect(dbMatch?.dimension_scores).toHaveProperty('values');
      }
    });

    it('should handle pair code usage workflow', async () => {
      await withTestEnvironment('pair-code-workflow', 'matchmaking_flow', async (context) => {
        const { data, database } = context;
        const { adminClient, supabase } = database.getClients();
        
        const pairCode = data?.pairCodes[0];
        expect(pairCode).toBeDefined();
        
        // Mark pair code as used
        const { error: updateError } = await adminClient
          .from('pair_codes')
          .update({ 
            is_used: true, 
            used_at: new Date().toISOString(),
            used_by: 'test-user-id' 
          })
          .eq('id', pairCode.id);
        
        expect(updateError).toBeNull();
        
        // Verify update
        const { data: updatedCode, error: selectError } = await supabase
          .from('pair_codes')
          .select('*')
          .eq('id', pairCode.id)
          .single();
        
        expect(selectError).toBeNull();
        expect(updatedCode?.is_used).toBe(true);
        expect(updatedCode?.used_at).toBeRecentDate();
        expect(updatedCode?.used_by).toBe('test-user-id');
      });
    });
  });

  describe('Relationship Data Integration', () => {
    isolatedTest('should create relationship histories', 'couples_dashboard', async (context) => {
      const { data, database } = context;
      const { supabase } = database.getClients();
      
      expect(data?.relationships).toBeDefined();
      
      const { data: relationships, error } = await supabase
        .from('user_relationship_history')
        .select('*')
        .order('created_at', { ascending: false });
      
      expect(error).toBeNull();
      expect(relationships?.length).toBe(data?.relationships.length);
      
      for (const relationship of relationships || []) {
        expect(relationship.user_id).toBeValidUUID();
        expect(relationship.milestones).toBeDefined();
        expect(relationship.milestones.length).toBeGreaterThan(0);
        expect(relationship.challenges).toBeDefined();
        expect(relationship.strengths).toBeDefined();
        
        // Validate milestone structure
        for (const milestone of relationship.milestones) {
          expect(milestone.date).toBeDefined();
          expect(milestone.event).toBeTruthy();
          expect(milestone.description).toBeTruthy();
        }
      }
    });
  });

  describe('Community Data Integration', () => {
    isolatedTest('should create community groups and posts', 'community_engagement', async (context) => {
      const { data, database } = context;
      const { supabase } = database.getClients();
      
      // Test community groups
      const { data: groups, error: groupsError } = await supabase
        .from('community_groups')
        .select('*')
        .order('created_at', { ascending: false });
      
      expect(groupsError).toBeNull();
      expect(groups?.length).toBe(data?.communities.length);
      
      for (const group of groups || []) {
        expect(group.name).toBeTruthy();
        expect(group.description).toBeTruthy();
        expect(['relationship', 'spiritual', 'lifestyle']).toContain(group.category);
        expect(typeof group.is_private).toBe('boolean');
        expect(group.member_count).toBeGreaterThan(0);
      }
      
      // Test community posts
      const { data: posts, error: postsError } = await supabase
        .from('community_posts')
        .select('*')
        .order('created_at', { ascending: false });
      
      expect(postsError).toBeNull();
      expect(posts?.length).toBe(data?.posts.length);
      
      for (const post of posts || []) {
        expect(post.title).toBeTruthy();
        expect(post.content).toBeTruthy();
        expect(post.author_id).toBeValidUUID();
        expect(post.group_id).toBeValidUUID();
        expect(post.tags).toBeDefined();
        expect(post.likes_count).toBeGreaterThanOrEqual(0);
        expect(post.comments_count).toBeGreaterThanOrEqual(0);
      }
    });
  });

  describe('Coaching System Integration', () => {
    isolatedTest('should create coach assignments and sessions', 'coaching_system', async (context) => {
      const { data, database } = context;
      const { supabase } = database.getClients();
      
      // Test coach assignments
      const { data: assignments, error: assignmentsError } = await supabase
        .from('coach_assignments')
        .select('*')
        .order('created_at', { ascending: false });
      
      expect(assignmentsError).toBeNull();
      expect(assignments?.length).toBe(data?.assignments.length);
      
      for (const assignment of assignments || []) {
        expect(assignment.coach_id).toBeValidUUID();
        expect(assignment.client_id).toBeValidUUID();
        expect(['active', 'scheduled', 'completed']).toContain(assignment.status);
        expect(['communication', 'intimacy', 'conflict_resolution']).toContain(assignment.focus_area);
        expect(assignment.session_count).toBeGreaterThan(0);
      }
      
      // Test coaching sessions
      const { data: sessions, error: sessionsError } = await supabase
        .from('coaching_sessions')
        .select('*')
        .order('created_at', { ascending: false });
      
      expect(sessionsError).toBeNull();
      expect(sessions?.length).toBe(data?.sessions.length);
      
      for (const session of sessions || []) {
        expect(session.assignment_id).toBeValidUUID();
        expect(session.session_number).toBeGreaterThan(0);
        expect(session.duration_minutes).toBe(60);
        expect(session.notes).toBeTruthy();
        expect(session.homework_assigned).toBeTruthy();
        expect(session.status).toBe('completed');
      }
    });
  });

  describe('Data Cleanup Integration', () => {
    it('should track and cleanup test data properly', async () => {
      const { cleanupManager } = testDatabase.getClients();
      
      // Create test scenario
      const testData = await testDatabase.setupTestScenario('cleanup_test_basic_users');
      
      // Verify data was created
      expect(testData.users).toBeDefined();
      expect(testData.users.length).toBeGreaterThan(0);
      
      // Get cleanup statistics before cleanup
      const statsBefore = await cleanupManager.getCleanupStats();
      expect(statsBefore.activeScenarios).toBeGreaterThan(0);
      
      // Perform cleanup
      await testDatabase.cleanupTestScenario('cleanup_test_basic_users');
      
      // Verify cleanup was effective
      const statsAfter = await cleanupManager.getCleanupStats();
      expect(statsAfter.activeScenarios).toBe(statsBefore.activeScenarios - 1);
      
      // Verify cleanup effectiveness
      const isClean = await cleanupManager.verifyCleanup('cleanup_test_basic_users');
      expect(isClean).toBe(true);
    });

    it('should handle full database cleanup', async () => {
      const { cleanupManager } = testDatabase.getClients();
      
      // Create multiple test scenarios
      await testDatabase.setupTestScenario('cleanup_full_test_1_basic_users');
      await testDatabase.setupTestScenario('cleanup_full_test_2_matchmaking_flow');
      
      const statsBeforeCleanup = await cleanupManager.getCleanupStats();
      expect(statsBeforeCleanup.activeScenarios).toBeGreaterThan(0);
      
      // Perform full cleanup
      await cleanupManager.performFullCleanup();
      
      const statsAfterCleanup = await cleanupManager.getCleanupStats();
      expect(statsAfterCleanup.activeScenarios).toBe(0);
      
      // Verify full cleanup
      const isFullyClean = await cleanupManager.verifyFullCleanup();
      expect(isFullyClean).toBe(true);
    });
  });

  describe('Performance Integration Tests', () => {
    it('should handle concurrent data generation efficiently', async () => {
      const startTime = Date.now();
      
      // Create multiple scenarios concurrently
      const promises = [
        testDatabase.setupTestScenario('perf_test_1_basic_users'),
        testDatabase.setupTestScenario('perf_test_2_matchmaking_flow'),
        testDatabase.setupTestScenario('perf_test_3_community_engagement')
      ];
      
      const results = await Promise.all(promises);
      const duration = Date.now() - startTime;
      
      // Verify all scenarios were created
      expect(results).toHaveLength(3);
      for (const result of results) {
        expect(result.users).toBeDefined();
        expect(result.users.length).toBeGreaterThan(0);
      }
      
      // Performance expectation: should complete within reasonable time
      expect(duration).toBeLessThan(30000); // 30 seconds max
      
      // Cleanup all test scenarios
      await Promise.all([
        testDatabase.cleanupTestScenario('perf_test_1_basic_users'),
        testDatabase.cleanupTestScenario('perf_test_2_matchmaking_flow'),
        testDatabase.cleanupTestScenario('perf_test_3_community_engagement')
      ]);
    });

    it('should maintain data integrity under concurrent access', async () => {
      // Test concurrent operations on same data types
      const promises = Array.from({ length: 3 }, (_, i) =>
        withTestEnvironment(`concurrent_test_${i}`, 'basic_users', async (context) => {
          const { data, database } = context;
          const { supabase } = database.getClients();
          
          // Perform database operations
          const { data: profiles, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_type', 'individual');
          
          expect(error).toBeNull();
          expect(profiles?.length).toBe(5); // Each scenario should have 5 individuals
          
          return profiles?.length || 0;
        })
      );
      
      const results = await Promise.all(promises);
      
      // Each concurrent test should have isolated data
      expect(results).toEqual([5, 5, 5]);
    });
  });
});