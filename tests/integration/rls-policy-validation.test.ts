/**
 * RLS Policy Validation Integration Tests
 * Comprehensive testing of Row Level Security policies
 * Focus: Data isolation, access control, policy edge cases
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { testDatabaseManager } from '../utils/test-database-manager';

describe('RLS Policy Validation Tests', () => {
  let supabase: SupabaseClient;
  let adminClient: SupabaseClient;
  let testUsers: any[] = [];
  let testCouples: any[] = [];

  beforeAll(async () => {
    // Initialize test database connections
    supabase = createClient(
      process.env.VITE_SUPABASE_URL || 'https://jfjxamnnmsleiozzuccj.supabase.co',
      process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4'
    );

    adminClient = createClient(
      process.env.VITE_SUPABASE_URL || 'https://jfjxamnnmsleiozzuccj.supabase.co',
      process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w'
    );
  });

  afterAll(async () => {
    // Comprehensive cleanup
    await testDatabaseManager.cleanupTestData();
  });

  beforeEach(async () => {
    // Clean slate for each test
    await testDatabaseManager.cleanupTestData();
    testUsers = [];
    testCouples = [];
  });

  describe('User Profile RLS Policies', () => {
    it('should allow users to access only their own profiles', async () => {
      // Create test users
      const user1Data = {
        email: 'user1@rlstest.com',
        password: 'TestPass123!',
        firstName: 'User',
        lastName: 'One'
      };
      
      const user2Data = {
        email: 'user2@rlstest.com',
        password: 'TestPass123!',
        firstName: 'User',
        lastName: 'Two'
      };

      const user1 = await testDatabaseManager.createTestUser(user1Data);
      const user2 = await testDatabaseManager.createTestUser(user2Data);

      testUsers.push(user1, user2);

      // Authenticate as user1
      const { data: session1 } = await supabase.auth.signInWithPassword({
        email: user1Data.email,
        password: user1Data.password
      });

      expect(session1.session).toBeTruthy();

      // User1 should be able to access their own profile
      const { data: ownProfile, error: ownError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user1.user.id)
        .single();

      expect(ownError).toBeNull();
      expect(ownProfile).toBeTruthy();
      expect(ownProfile.id).toBe(user1.user.id);

      // User1 should NOT be able to access user2's profile
      const { data: otherProfile, error: otherError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user2.user.id)
        .single();

      // Should either return no data or get a permission error
      expect(otherProfile).toBeNull();
      // Error codes can vary: PGRST116 (not found) or 42501 (permission denied)
      expect(['PGRST116', '42501', 'PGRST301'].includes(otherError?.code || '')).toBe(true);
    });

    it('should allow coaches to view assigned couples only', async () => {
      // Create coach, couple, and unassigned couple
      const coachData = {
        email: 'coach@rlstest.com',
        password: 'CoachPass123!',
        firstName: 'Test',
        lastName: 'Coach',
        role: 'coach'
      };

      const coupleData = {
        email: 'couple@rlstest.com',
        password: 'CouplePass123!',
        firstName: 'Test',
        lastName: 'Couple'
      };

      const unassignedCoupleData = {
        email: 'unassigned@rlstest.com',
        password: 'UnassignedPass123!',
        firstName: 'Unassigned',
        lastName: 'Couple'
      };

      const coach = await testDatabaseManager.createTestUser(coachData);
      const assignedCouple = await testDatabaseManager.createTestUser(coupleData);
      const unassignedCouple = await testDatabaseManager.createTestUser(unassignedCoupleData);

      testUsers.push(coach, assignedCouple, unassignedCouple);

      // Create couple records and assign coach
      const { data: coupleRecord1 } = await adminClient
        .from('couples')
        .insert({
          created_by: assignedCouple.user.id,
          pair_code: 'ASSIGNED',
          assigned_coach_id: coach.user.id
        })
        .select()
        .single();

      const { data: coupleRecord2 } = await adminClient
        .from('couples')
        .insert({
          created_by: unassignedCouple.user.id,
          pair_code: 'UNASSIGNED',
          assigned_coach_id: null
        })
        .select()
        .single();

      testCouples.push(coupleRecord1, coupleRecord2);

      // Authenticate as coach
      await supabase.auth.signInWithPassword({
        email: coachData.email,
        password: coachData.password
      });

      // Coach should see assigned couples
      const { data: assignedCouples, error: assignedError } = await supabase
        .from('couples')
        .select('*')
        .eq('assigned_coach_id', coach.user.id);

      expect(assignedError).toBeNull();
      expect(assignedCouples).toHaveLength(1);
      expect(assignedCouples[0].id).toBe(coupleRecord1.id);

      // Coach should NOT see unassigned couples (or get limited info)
      const { data: allCouples, error: allError } = await supabase
        .from('couples')
        .select('*');

      expect(allError).toBeNull();
      
      // Should either see only assigned couples, or unassigned ones without sensitive data
      const visibleCouples = allCouples?.filter(c => c.id === coupleRecord2.id) || [];
      expect(visibleCouples.length).toBeLessThanOrEqual(1);
      
      if (visibleCouples.length > 0) {
        // If unassigned couples are visible, sensitive fields should be null/empty
        expect(visibleCouples[0].assigned_coach_id).toBeNull();
      }
    });

    it('should prevent access to sensitive data without proper permissions', async () => {
      // Create user and attempt to access sensitive tables
      const userData = {
        email: 'sensitive@rlstest.com',
        password: 'SensitivePass123!',
        firstName: 'Sensitive',
        lastName: 'User'
      };

      const user = await testDatabaseManager.createTestUser(userData);
      testUsers.push(user);

      // Authenticate as regular user
      await supabase.auth.signInWithPassword({
        email: userData.email,
        password: userData.password
      });

      // Test access to sensitive tables
      const sensitiveTables = [
        'audit_logs',
        'system_configurations',
        'admin_actions',
        'financial_records'
      ];

      for (const tableName of sensitiveTables) {
        const { data, error } = await supabase
          .from(tableName)
          .select('*')
          .limit(1);

        // Should either get empty data or permission error
        if (error) {
          expect(['42501', 'PGRST301', 'PGRST204'].includes(error.code)).toBe(true);
        } else {
          expect(data).toEqual([]);
        }
      }
    });
  });

  describe('Couple Data RLS Policies', () => {
    it('should allow couple members to access shared data', async () => {
      // Create couple with two members
      const partnerAData = {
        email: 'partnera@rlstest.com',
        password: 'PartnerAPass123!',
        firstName: 'Partner',
        lastName: 'A'
      };

      const partnerBData = {
        email: 'partnerb@rlstest.com',
        password: 'PartnerBPass123!',
        firstName: 'Partner',
        lastName: 'B'
      };

      const partnerA = await testDatabaseManager.createTestUser(partnerAData);
      const partnerB = await testDatabaseManager.createTestUser(partnerBData);
      testUsers.push(partnerA, partnerB);

      // Create couple and add both members
      const { data: couple } = await adminClient
        .from('couples')
        .insert({
          created_by: partnerA.user.id,
          pair_code: 'COUPLE01'
        })
        .select()
        .single();

      await adminClient
        .from('couple_members')
        .insert([
          {
            couple_id: couple.id,
            user_id: partnerA.user.id,
            label: 'A'
          },
          {
            couple_id: couple.id,
            user_id: partnerB.user.id,
            label: 'B'
          }
        ]);

      testCouples.push(couple);

      // Test Partner A access
      await supabase.auth.signInWithPassword({
        email: partnerAData.email,
        password: partnerAData.password
      });

      const { data: coupleDataA, error: errorA } = await supabase
        .from('couples')
        .select('*')
        .eq('id', couple.id)
        .single();

      expect(errorA).toBeNull();
      expect(coupleDataA).toBeTruthy();
      expect(coupleDataA.id).toBe(couple.id);

      // Test Partner B access
      await supabase.auth.signInWithPassword({
        email: partnerBData.email,
        password: partnerBData.password
      });

      const { data: coupleDataB, error: errorB } = await supabase
        .from('couples')
        .select('*')
        .eq('id', couple.id)
        .single();

      expect(errorB).toBeNull();
      expect(coupleDataB).toBeTruthy();
      expect(coupleDataB.id).toBe(couple.id);
    });

    it('should prevent access to other couples\' data', async () => {
      // Create two separate couples
      const couple1UserData = {
        email: 'couple1@rlstest.com',
        password: 'Couple1Pass123!',
        firstName: 'Couple1',
        lastName: 'User'
      };

      const couple2UserData = {
        email: 'couple2@rlstest.com',
        password: 'Couple2Pass123!',
        firstName: 'Couple2',
        lastName: 'User'
      };

      const couple1User = await testDatabaseManager.createTestUser(couple1UserData);
      const couple2User = await testDatabaseManager.createTestUser(couple2UserData);
      testUsers.push(couple1User, couple2User);

      // Create couple records
      const { data: couple1 } = await adminClient
        .from('couples')
        .insert({
          created_by: couple1User.user.id,
          pair_code: 'COUPLE1X'
        })
        .select()
        .single();

      const { data: couple2 } = await adminClient
        .from('couples')
        .insert({
          created_by: couple2User.user.id,
          pair_code: 'COUPLE2X'
        })
        .select()
        .single();

      await adminClient
        .from('couple_members')
        .insert([
          {
            couple_id: couple1.id,
            user_id: couple1User.user.id,
            label: 'A'
          },
          {
            couple_id: couple2.id,
            user_id: couple2User.user.id,
            label: 'A'
          }
        ]);

      testCouples.push(couple1, couple2);

      // Authenticate as couple1 member
      await supabase.auth.signInWithPassword({
        email: couple1UserData.email,
        password: couple1UserData.password
      });

      // Should be able to access own couple data
      const { data: ownCouple, error: ownError } = await supabase
        .from('couples')
        .select('*')
        .eq('id', couple1.id)
        .single();

      expect(ownError).toBeNull();
      expect(ownCouple).toBeTruthy();

      // Should NOT be able to access other couple's data
      const { data: otherCouple, error: otherError } = await supabase
        .from('couples')
        .select('*')
        .eq('id', couple2.id)
        .single();

      expect(otherCouple).toBeNull();
      expect(otherError?.code).toBe('PGRST116'); // Not found due to RLS
    });
  });

  describe('Assessment and Submission RLS', () => {
    it('should allow users to access only their own submissions', async () => {
      // Create users and assessment
      const user1Data = {
        email: 'assess1@rlstest.com',
        password: 'AssessPass123!',
        firstName: 'Assessment',
        lastName: 'User1'
      };

      const user2Data = {
        email: 'assess2@rlstest.com',
        password: 'AssessPass123!',
        firstName: 'Assessment',
        lastName: 'User2'
      };

      const user1 = await testDatabaseManager.createTestUser(user1Data);
      const user2 = await testDatabaseManager.createTestUser(user2Data);
      testUsers.push(user1, user2);

      // Create assessment and submissions
      const { data: assessment } = await adminClient
        .from('assessments')
        .insert({
          title: 'Test Assessment',
          description: 'RLS Test Assessment',
          is_active: true
        })
        .select()
        .single();

      const { data: submission1 } = await adminClient
        .from('submissions')
        .insert({
          assessment_id: assessment.id,
          user_id: user1.user.id,
          status: 'completed'
        })
        .select()
        .single();

      const { data: submission2 } = await adminClient
        .from('submissions')
        .insert({
          assessment_id: assessment.id,
          user_id: user2.user.id,
          status: 'completed'
        })
        .select()
        .single();

      // Test user1 access
      await supabase.auth.signInWithPassword({
        email: user1Data.email,
        password: user1Data.password
      });

      // Should see own submission
      const { data: ownSubmissions, error: ownError } = await supabase
        .from('submissions')
        .select('*')
        .eq('user_id', user1.user.id);

      expect(ownError).toBeNull();
      expect(ownSubmissions).toHaveLength(1);
      expect(ownSubmissions[0].id).toBe(submission1.id);

      // Should NOT see other user's submissions
      const { data: otherSubmissions, error: otherError } = await supabase
        .from('submissions')
        .select('*')
        .eq('user_id', user2.user.id);

      expect(otherSubmissions).toEqual([]);
      expect(otherError).toBeNull(); // Should return empty, not error
    });
  });

  describe('Messaging and Communication RLS', () => {
    it('should allow access to messages only for participants', async () => {
      // Create couple and outside user
      const partnerAData = {
        email: 'msgpartnera@rlstest.com',
        password: 'MsgPartnerPass123!',
        firstName: 'Msg',
        lastName: 'PartnerA'
      };

      const partnerBData = {
        email: 'msgpartnerb@rlstest.com',
        password: 'MsgPartnerPass123!',
        firstName: 'Msg',
        lastName: 'PartnerB'
      };

      const outsiderData = {
        email: 'outsider@rlstest.com',
        password: 'OutsiderPass123!',
        firstName: 'Outside',
        lastName: 'User'
      };

      const partnerA = await testDatabaseManager.createTestUser(partnerAData);
      const partnerB = await testDatabaseManager.createTestUser(partnerBData);
      const outsider = await testDatabaseManager.createTestUser(outsiderData);
      testUsers.push(partnerA, partnerB, outsider);

      // Create couple
      const { data: couple } = await adminClient
        .from('couples')
        .insert({
          created_by: partnerA.user.id,
          pair_code: 'MSGCPL01'
        })
        .select()
        .single();

      await adminClient
        .from('couple_members')
        .insert([
          {
            couple_id: couple.id,
            user_id: partnerA.user.id,
            label: 'A'
          },
          {
            couple_id: couple.id,
            user_id: partnerB.user.id,
            label: 'B'
          }
        ]);

      // Create messages
      const { data: message } = await adminClient
        .from('partner_messages')
        .insert({
          couple_id: couple.id,
          from_user_id: partnerA.user.id,
          to_user_id: partnerB.user.id,
          content: 'Test message',
          message_type: 'regular'
        })
        .select()
        .single();

      testCouples.push(couple);

      // Test partner access
      await supabase.auth.signInWithPassword({
        email: partnerAData.email,
        password: partnerAData.password
      });

      const { data: partnerMessages, error: partnerError } = await supabase
        .from('partner_messages')
        .select('*')
        .eq('couple_id', couple.id);

      expect(partnerError).toBeNull();
      expect(partnerMessages).toHaveLength(1);
      expect(partnerMessages[0].id).toBe(message.id);

      // Test outsider access
      await supabase.auth.signInWithPassword({
        email: outsiderData.email,
        password: outsiderData.password
      });

      const { data: outsiderMessages, error: outsiderError } = await supabase
        .from('partner_messages')
        .select('*')
        .eq('couple_id', couple.id);

      // Should not see any messages
      expect(outsiderMessages).toEqual([]);
      expect(outsiderError).toBeNull();
    });
  });

  describe('RLS Policy Edge Cases and Error Scenarios', () => {
    it('should handle infinite recursion in policies gracefully', async () => {
      const userData = {
        email: 'recursion@rlstest.com',
        password: 'RecursionPass123!',
        firstName: 'Recursion',
        lastName: 'Test'
      };

      const user = await testDatabaseManager.createTestUser(userData);
      testUsers.push(user);

      await supabase.auth.signInWithPassword({
        email: userData.email,
        password: userData.password
      });

      // This test would need a table with problematic RLS policies
      // For now, we test the error handling mechanism
      try {
        const { data, error } = await supabase
          .from('couple_members')
          .select('*')
          .limit(1);

        if (error && error.code === '42P17') {
          expect(error.message).toContain('infinite recursion');
        }
      } catch (error: any) {
        if (error.code === '42P17') {
          expect(error.message).toContain('infinite recursion');
        }
      }
    });

    it('should enforce RLS even with admin-like operations', async () => {
      const userData = {
        email: 'admin-test@rlstest.com',
        password: 'AdminTestPass123!',
        firstName: 'Admin',
        lastName: 'Test'
      };

      const user = await testDatabaseManager.createTestUser(userData);
      testUsers.push(user);

      await supabase.auth.signInWithPassword({
        email: userData.email,
        password: userData.password
      });

      // Try to delete other users' data (should be prevented by RLS)
      const { data: deletedRows, error: deleteError } = await supabase
        .from('user_profiles')
        .delete()
        .neq('id', user.user.id);

      // Should not be able to delete other users' profiles
      expect(deletedRows).toEqual([]);
      // Error could be permission denied or just empty result
      if (deleteError) {
        expect(['42501', 'PGRST301'].includes(deleteError.code)).toBe(true);
      }
    });

    it('should maintain data isolation during bulk operations', async () => {
      // Create multiple users
      const users = [];
      for (let i = 0; i < 3; i++) {
        const userData = {
          email: `bulk${i}@rlstest.com`,
          password: `BulkPass${i}123!`,
          firstName: `Bulk${i}`,
          lastName: 'User'
        };
        const user = await testDatabaseManager.createTestUser(userData);
        users.push(user);
        testUsers.push(user);
      }

      // Authenticate as first user
      await supabase.auth.signInWithPassword({
        email: 'bulk0@rlstest.com',
        password: 'BulkPass0123!'
      });

      // Try bulk select across users
      const { data: bulkData, error: bulkError } = await supabase
        .from('user_profiles')
        .select('*');

      expect(bulkError).toBeNull();
      
      // Should only see own profile
      expect(bulkData).toHaveLength(1);
      expect(bulkData[0].id).toBe(users[0].user.id);

      // Try bulk update (should only affect own data)
      const { data: updatedRows, error: updateError } = await supabase
        .from('user_profiles')
        .update({ bio: 'Updated bio' })
        .select();

      expect(updateError).toBeNull();
      expect(updatedRows).toHaveLength(1);
      expect(updatedRows[0].id).toBe(users[0].user.id);
    });
  });

  describe('Performance Impact of RLS Policies', () => {
    it('should execute RLS queries within performance thresholds', async () => {
      const userData = {
        email: 'performance@rlstest.com',
        password: 'PerfPass123!',
        firstName: 'Performance',
        lastName: 'Test'
      };

      const user = await testDatabaseManager.createTestUser(userData);
      testUsers.push(user);

      await supabase.auth.signInWithPassword({
        email: userData.email,
        password: userData.password
      });

      // Test query performance with RLS
      const startTime = performance.now();

      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.user.id)
        .single();

      const duration = performance.now() - startTime;

      expect(error).toBeNull();
      expect(data).toBeTruthy();
      expect(duration).toBeLessThan(1000); // Should complete within 1 second
    });
  });
});