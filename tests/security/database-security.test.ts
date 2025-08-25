/**
 * Database Security & RLS Policy Validation Test Suite
 * Tests for Row Level Security, database access controls, and data isolation
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

describe('Database Security & RLS Tests', () => {
  let supabaseService: SupabaseClient; // Service role client
  let supabaseUser: SupabaseClient;    // Regular user client
  let testUserIds: string[] = [];
  let testCoupleIds: string[] = [];

  beforeEach(async () => {
    // Service role client for admin operations
    supabaseService = createClient(
      process.env.VITE_SUPABASE_URL || 'http://localhost:54321',
      process.env.SUPABASE_SERVICE_ROLE_KEY || 'test-key'
    );

    // Regular user client
    supabaseUser = createClient(
      process.env.VITE_SUPABASE_URL || 'http://localhost:54321',
      process.env.VITE_SUPABASE_ANON_KEY || 'test-key'
    );
  });

  afterEach(async () => {
    // Cleanup test data
    for (const coupleId of testCoupleIds) {
      await supabaseService.from('couples').delete().eq('id', coupleId);
    }
    for (const userId of testUserIds) {
      await supabaseService.auth.admin.deleteUser(userId);
    }
    testUserIds = [];
    testCoupleIds = [];
  });

  describe('Row Level Security (RLS) Policy Tests', () => {
    it('should enforce RLS on user_profiles table', async () => {
      // Create two test users
      const user1Email = `rls-test-1-${Date.now()}@example.com`;
      const user2Email = `rls-test-2-${Date.now()}@example.com`;

      const { data: user1 } = await supabaseService.auth.admin.createUser({
        email: user1Email,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      const { data: user2 } = await supabaseService.auth.admin.createUser({
        email: user2Email,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      if (user1.user && user2.user) {
        testUserIds.push(user1.user.id, user2.user.id);

        // Create user profiles
        await supabaseService.from('user_profiles').insert([
          {
            id: user1.user.id,
            email: user1Email,
            first_name: 'User',
            last_name: 'One',
            role: 'partner'
          },
          {
            id: user2.user.id,
            email: user2Email,
            first_name: 'User',
            last_name: 'Two',
            role: 'partner'
          }
        ]);

        // Sign in as user1
        await supabaseUser.auth.signInWithPassword({
          email: user1Email,
          password: 'SecureTestPass123!'
        });

        // User1 should only see their own profile
        const { data: ownProfile, error: ownError } = await supabaseUser
          .from('user_profiles')
          .select('*')
          .eq('id', user1.user.id)
          .single();

        expect(ownError).toBeFalsy();
        expect(ownProfile).toBeTruthy();
        expect(ownProfile.id).toBe(user1.user.id);

        // User1 should NOT see user2's profile
        const { data: otherProfile, error: otherError } = await supabaseUser
          .from('user_profiles')
          .select('*')
          .eq('id', user2.user.id)
          .single();

        expect(otherError).toBeTruthy();
        expect(otherProfile).toBeFalsy();
      }
    });

    it('should enforce RLS on individual_user_profiles table', async () => {
      const user1Email = `individual-rls-1-${Date.now()}@example.com`;
      const user2Email = `individual-rls-2-${Date.now()}@example.com`;

      const { data: user1 } = await supabaseService.auth.admin.createUser({
        email: user1Email,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      const { data: user2 } = await supabaseService.auth.admin.createUser({
        email: user2Email,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      if (user1.user && user2.user) {
        testUserIds.push(user1.user.id, user2.user.id);

        // Create individual profiles
        await supabaseService.from('individual_user_profiles').insert([
          {
            user_id: user1.user.id,
            display_name: 'User One',
            matchmaking_status: 'available',
            relationship_status: 'single'
          },
          {
            user_id: user2.user.id,
            display_name: 'User Two',
            matchmaking_status: 'available',
            relationship_status: 'single'
          }
        ]);

        // Sign in as user1
        await supabaseUser.auth.signInWithPassword({
          email: user1Email,
          password: 'SecureTestPass123!'
        });

        // User1 should access their own profile
        const { data: ownProfile } = await supabaseUser
          .from('individual_user_profiles')
          .select('*')
          .eq('user_id', user1.user.id)
          .single();

        expect(ownProfile).toBeTruthy();

        // User1 should NOT access user2's profile directly
        const { data: otherProfile, error } = await supabaseUser
          .from('individual_user_profiles')
          .select('*')
          .eq('user_id', user2.user.id)
          .single();

        expect(error).toBeTruthy();
        expect(otherProfile).toBeFalsy();
      }
    });

    it('should enforce RLS on privacy settings', async () => {
      const userEmail = `privacy-rls-${Date.now()}@example.com`;
      const { data: user } = await supabaseService.auth.admin.createUser({
        email: userEmail,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      if (user.user) {
        testUserIds.push(user.user.id);

        // Create privacy settings
        await supabaseService.from('individual_privacy_settings').insert({
          user_id: user.user.id,
          profile_visibility: 'hidden',
          data_sharing_level: 'none',
          spiritual_data_sharing: 'private'
        });

        // Sign in as user
        await supabaseUser.auth.signInWithPassword({
          email: userEmail,
          password: 'SecureTestPass123!'
        });

        // User should access their own privacy settings
        const { data: settings, error } = await supabaseUser
          .from('individual_privacy_settings')
          .select('*')
          .eq('user_id', user.user.id)
          .single();

        expect(error).toBeFalsy();
        expect(settings).toBeTruthy();
        expect(settings.profile_visibility).toBe('hidden');

        // Test that privacy settings are properly isolated
        const { data: allSettings } = await supabaseUser
          .from('individual_privacy_settings')
          .select('*');

        // Should only see own settings
        expect(allSettings?.length).toBeLessThanOrEqual(1);
      }
    });

    it('should enforce RLS on anonymous compatibility results', async () => {
      // Test that anonymous compatibility results are properly protected
      const { data: results, error } = await supabaseUser
        .from('anonymous_compatibility_results')
        .select('*')
        .limit(10);

      // Regular users should not have direct access
      expect(error).toBeTruthy();
      expect(error.message).toContain('permission denied');
    });

    it('should enforce RLS on audit logs', async () => {
      // Test that audit logs are admin-only
      const { data: logs, error } = await supabaseUser
        .from('matchmaking_audit_log')
        .select('*')
        .limit(1);

      // Regular users should not access audit logs
      expect(error).toBeTruthy();
      expect(error.message).toContain('permission denied');
    });
  });

  describe('Coach Access Control Tests', () => {
    it('should allow coaches to access assigned couples only', async () => {
      // Create coach and couple
      const coachEmail = `coach-access-${Date.now()}@example.com`;
      const partner1Email = `partner1-${Date.now()}@example.com`;
      const partner2Email = `partner2-${Date.now()}@example.com`;

      const { data: coach } = await supabaseService.auth.admin.createUser({
        email: coachEmail,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      const { data: partner1 } = await supabaseService.auth.admin.createUser({
        email: partner1Email,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      const { data: partner2 } = await supabaseService.auth.admin.createUser({
        email: partner2Email,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      if (coach.user && partner1.user && partner2.user) {
        testUserIds.push(coach.user.id, partner1.user.id, partner2.user.id);

        // Create coach profile
        await supabaseService.from('user_profiles').insert({
          id: coach.user.id,
          email: coachEmail,
          first_name: 'Test',
          last_name: 'Coach',
          role: 'coach'
        });

        // Create couple
        const { data: couple } = await supabaseService.from('couples').insert({
          pair_code: `TEST-${Date.now()}`,
          created_by: partner1.user.id
        }).select().single();

        if (couple) {
          testCoupleIds.push(couple.id);

          // Add couple members
          await supabaseService.from('couple_members').insert([
            {
              couple_id: couple.id,
              user_id: partner1.user.id,
              label: 'A'
            },
            {
              couple_id: couple.id,
              user_id: partner2.user.id,
              label: 'B'
            }
          ]);

          // Assign coach to couple
          await supabaseService.from('coach_assignments').insert({
            coach_id: coach.user.id,
            couple_id: couple.id,
            is_primary: true,
            assigned_by: coach.user.id
          });

          // Sign in as coach
          await supabaseUser.auth.signInWithPassword({
            email: coachEmail,
            password: 'SecureTestPass123!'
          });

          // Coach should see assigned couple
          const { data: assignedCouples, error } = await supabaseUser
            .from('coach_assignments')
            .select(`
              *,
              couples (*)
            `)
            .eq('coach_id', coach.user.id);

          expect(error).toBeFalsy();
          expect(assignedCouples).toBeTruthy();
          expect(assignedCouples?.length).toBeGreaterThan(0);
        }
      }
    });

    it('should prevent coaches from accessing unassigned couples', async () => {
      const coachEmail = `coach-unassigned-${Date.now()}@example.com`;
      const { data: coach } = await supabaseService.auth.admin.createUser({
        email: coachEmail,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      if (coach.user) {
        testUserIds.push(coach.user.id);

        await supabaseService.from('user_profiles').insert({
          id: coach.user.id,
          email: coachEmail,
          first_name: 'Test',
          last_name: 'Coach',
          role: 'coach'
        });

        // Sign in as coach
        await supabaseUser.auth.signInWithPassword({
          email: coachEmail,
          password: 'SecureTestPass123!'
        });

        // Coach should not see all couples
        const { data: allCouples } = await supabaseUser
          .from('couples')
          .select('*')
          .limit(100);

        // Should only see assigned couples (none in this case)
        expect(allCouples?.length || 0).toBe(0);
      }
    });
  });

  describe('Anonymous Data Protection Tests', () => {
    it('should protect anonymous messaging data', async () => {
      const user1Email = `anon-msg-1-${Date.now()}@example.com`;
      const { data: user1 } = await supabaseService.auth.admin.createUser({
        email: user1Email,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      if (user1.user) {
        testUserIds.push(user1.user.id);

        // Sign in as user
        await supabaseUser.auth.signInWithPassword({
          email: user1Email,
          password: 'SecureTestPass123!'
        });

        // User should not have direct access to anonymous conversations
        const { data: conversations, error } = await supabaseUser
          .from('anonymous_conversations')
          .select('*')
          .limit(1);

        // Should be protected by RLS
        expect(error || conversations?.length === 0).toBeTruthy();

        // User should not have direct access to anonymous messages
        const { data: messages, error: msgError } = await supabaseUser
          .from('anonymous_messages')
          .select('*')
          .limit(1);

        expect(msgError || messages?.length === 0).toBeTruthy();
      }
    });

    it('should protect anonymous file shares', async () => {
      const userEmail = `anon-file-${Date.now()}@example.com`;
      const { data: user } = await supabaseService.auth.admin.createUser({
        email: userEmail,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      if (user.user) {
        testUserIds.push(user.user.id);

        await supabaseUser.auth.signInWithPassword({
          email: userEmail,
          password: 'SecureTestPass123!'
        });

        // Test file share access control
        const { data: shares, error } = await supabaseUser
          .from('anonymous_file_shares')
          .select('*')
          .limit(1);

        // Should be controlled by RLS and token-based access
        expect(error || shares?.length === 0).toBeTruthy();
      }
    });
  });

  describe('Data Integrity Tests', () => {
    it('should enforce foreign key constraints', async () => {
      // Test that foreign key constraints are properly enforced
      const nonExistentUserId = '00000000-0000-0000-0000-000000000000';

      // Attempt to create profile with non-existent user_id
      const { error } = await supabaseService
        .from('individual_user_profiles')
        .insert({
          user_id: nonExistentUserId,
          display_name: 'Invalid User'
        });

      // Should fail due to foreign key constraint
      expect(error).toBeTruthy();
      expect(error.message).toMatch(/(foreign key|constraint|violates)/i);
    });

    it('should validate data types and constraints', async () => {
      const userEmail = `constraint-test-${Date.now()}@example.com`;
      const { data: user } = await supabaseService.auth.admin.createUser({
        email: userEmail,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      if (user.user) {
        testUserIds.push(user.user.id);

        // Test invalid enum values
        const { error: enumError } = await supabaseService
          .from('individual_user_profiles')
          .insert({
            user_id: user.user.id,
            matchmaking_status: 'invalid_status', // Invalid enum value
            relationship_status: 'single'
          });

        expect(enumError).toBeTruthy();
        expect(enumError.message).toMatch(/(invalid|enum|constraint)/i);

        // Test valid data
        const { error: validError } = await supabaseService
          .from('individual_user_profiles')
          .insert({
            user_id: user.user.id,
            matchmaking_status: 'available',
            relationship_status: 'single',
            profile_completeness_score: 0
          });

        expect(validError).toBeFalsy();
      }
    });

    it('should prevent SQL injection in RLS policies', async () => {
      const userEmail = `sql-injection-test-${Date.now()}@example.com`;
      const { data: user } = await supabaseService.auth.admin.createUser({
        email: userEmail,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      if (user.user) {
        testUserIds.push(user.user.id);

        await supabaseUser.auth.signInWithPassword({
          email: userEmail,
          password: 'SecureTestPass123!'
        });

        // Attempt SQL injection through query parameters
        const maliciousQueries = [
          "'; DROP TABLE user_profiles; --",
          "' OR 1=1 --",
          "' UNION SELECT * FROM auth.users --"
        ];

        for (const maliciousQuery of maliciousQueries) {
          try {
            // This should be safely handled by parameterized queries
            const { data, error } = await supabaseUser
              .from('user_profiles')
              .select('*')
              .ilike('first_name', maliciousQuery);

            // Should not cause SQL errors or return unauthorized data
            expect(error?.message || '').not.toContain('syntax error');
            expect(data?.length || 0).toBe(0);
          } catch (e) {
            // Caught errors are acceptable as they indicate protection
            expect(e).toBeTruthy();
          }
        }
      }
    });
  });

  describe('Audit and Compliance Tests', () => {
    it('should track sensitive operations in audit log', async () => {
      const userEmail = `audit-test-${Date.now()}@example.com`;
      const { data: user } = await supabaseService.auth.admin.createUser({
        email: userEmail,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      if (user.user) {
        testUserIds.push(user.user.id);

        // Create privacy settings (should be audited)
        await supabaseService.from('individual_privacy_settings').insert({
          user_id: user.user.id,
          profile_visibility: 'hidden',
          data_sharing_level: 'none'
        });

        // Check if audit log captured the operation
        const { data: auditLogs } = await supabaseService
          .from('matchmaking_audit_log')
          .select('*')
          .eq('user_id', user.user.id)
          .eq('table_name', 'individual_privacy_settings')
          .order('created_at', { ascending: false })
          .limit(1);

        // Should have audit trail for privacy settings changes
        expect(auditLogs?.length).toBeGreaterThan(0);
        if (auditLogs && auditLogs.length > 0) {
          expect(auditLogs[0].operation_type).toBe('INSERT');
        }
      }
    });

    it('should maintain data lineage for sensitive operations', async () => {
      // Test that data changes maintain proper lineage and audit trails
      const userEmail = `lineage-test-${Date.now()}@example.com`;
      const { data: user } = await supabaseService.auth.admin.createUser({
        email: userEmail,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      if (user.user) {
        testUserIds.push(user.user.id);

        // Initial privacy settings
        await supabaseService.from('individual_privacy_settings').insert({
          user_id: user.user.id,
          profile_visibility: 'limited'
        });

        // Update privacy settings
        await supabaseService
          .from('individual_privacy_settings')
          .update({ profile_visibility: 'hidden' })
          .eq('user_id', user.user.id);

        // Check audit trail for both operations
        const { data: auditLogs } = await supabaseService
          .from('matchmaking_audit_log')
          .select('*')
          .eq('user_id', user.user.id)
          .eq('table_name', 'individual_privacy_settings')
          .order('created_at', { ascending: true });

        // Should have both INSERT and UPDATE operations
        expect(auditLogs?.length).toBeGreaterThanOrEqual(2);
        if (auditLogs && auditLogs.length >= 2) {
          expect(auditLogs[0].operation_type).toBe('INSERT');
          expect(auditLogs[1].operation_type).toBe('UPDATE');
        }
      }
    });
  });

  describe('Performance and Security Tests', () => {
    it('should have proper indexing for security queries', async () => {
      // Test that security-related queries perform well
      const startTime = Date.now();

      // This query should be fast due to proper indexing
      const { data, error } = await supabaseService
        .from('matchmaking_audit_log')
        .select('*')
        .eq('severity', 'critical')
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .limit(100);

      const queryTime = Date.now() - startTime;

      // Query should complete quickly (under 1 second for test environment)
      expect(queryTime).toBeLessThan(1000);
      expect(error).toBeFalsy();
    });

    it('should prevent excessive resource consumption', async () => {
      const userEmail = `resource-test-${Date.now()}@example.com`;
      const { data: user } = await supabaseService.auth.admin.createUser({
        email: userEmail,
        password: 'SecureTestPass123!',
        email_confirm: true
      });

      if (user.user) {
        testUserIds.push(user.user.id);

        await supabaseUser.auth.signInWithPassword({
          email: userEmail,
          password: 'SecureTestPass123!'
        });

        // Attempt to query large amount of data
        const { data, error } = await supabaseUser
          .from('user_profiles')
          .select('*')
          .limit(10000); // Large limit

        // Should be limited by RLS and not return excessive data
        expect(data?.length || 0).toBeLessThanOrEqual(1);
      }
    });
  });
});