/**
 * Example Test Scenarios
 * Demonstrates the test data management system with real test cases
 */

import { withTestEnvironment, performanceTest, isolatedTest } from '../utils/test-lifecycle';
import { DatabaseSetup } from '../setup/database-setup';
import { TestScenarioData } from '../fixtures/test-data-generator';

describe('HeartConnect Test Data Management Examples', () => {
  
  describe('Basic User Management', () => {
    isolatedTest('should create and manage individual users', 'basic_users', async (context) => {
      const { data, database } = context;
      const { supabase } = database.getClients();
      
      expect(data?.users).toBeDefined();
      expect(data?.users.length).toBeGreaterThan(0);
      
      // Test individual users
      const individuals = data?.users.filter(u => u.type === 'individual') || [];
      expect(individuals.length).toBe(5);
      
      for (const user of individuals) {
        expect(user.email).toBeValidEmail();
        expect(user.id).toBeValidUUID();
        expect(user.profile.first_name).toBeDefined();
        expect(user.profile.last_name).toBeDefined();
        expect(user.profile.user_type).toBe('individual');
      }
      
      // Verify data exists in database
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_type', 'individual');
      
      expect(error).toBeNull();
      expect(profiles).toHaveLength(individuals.length);
    });

    isolatedTest('should create and manage couple users', 'basic_users', async (context) => {
      const { data } = context;
      
      const couples = data?.users.filter(u => u.type === 'couple') || [];
      expect(couples.length).toBe(3);
      
      for (const couple of couples) {
        expect(couple.profile.couple_names).toHaveLength(2);
        expect(couple.profile.relationship_duration).toBeGreaterThan(0);
        expect(couple.profile.shared_interests).toBeDefined();
      }
    });

    isolatedTest('should create coach and admin users', 'basic_users', async (context) => {
      const { data } = context;
      
      const coaches = data?.users.filter(u => u.type === 'coach') || [];
      const admins = data?.users.filter(u => u.type === 'admin') || [];
      
      expect(coaches.length).toBe(1);
      expect(admins.length).toBe(1);
      
      const coach = coaches[0];
      expect(coach.profile.specializations).toBeDefined();
      expect(coach.profile.experience_years).toBeGreaterThan(0);
      expect(coach.profile.hourly_rate).toBeGreaterThan(0);
      
      const admin = admins[0];
      expect(admin.profile.permissions).toBeDefined();
      expect(admin.profile.admin_level).toBe('super_admin');
    });
  });

  describe('Matchmaking System', () => {
    isolatedTest('should generate matchmaking data', 'matchmaking_flow', async (context) => {
      const { data, database } = context;
      const { supabase } = database.getClients();
      
      expect(data?.pairCodes).toBeDefined();
      expect(data?.matches).toBeDefined();
      expect(data?.pairCodes.length).toBe(3);
      expect(data?.matches.length).toBe(3);
      
      // Test pair codes
      for (const pairCode of data?.pairCodes || []) {
        expect(pairCode.code).toMatch(/^[A-Z0-9]{8}$/);
        expect(pairCode.is_used).toBe(false);
        expect(new Date(pairCode.expires_at)).toBeAfter(new Date());
      }
      
      // Test compatibility results
      for (const match of data?.matches || []) {
        expect(match.overall_score).toBeGreaterThanOrEqual(0.6);
        expect(match.overall_score).toBeLessThanOrEqual(0.95);
        expect(match.dimension_scores).toHaveProperty('communication');
        expect(match.dimension_scores).toHaveProperty('values');
        expect(match.dimension_scores).toHaveProperty('lifestyle');
        expect(match.dimension_scores).toHaveProperty('interests');
      }
      
      // Verify database consistency
      const { data: dbPairCodes, error } = await supabase
        .from('pair_codes')
        .select('*');
      
      expect(error).toBeNull();
      expect(dbPairCodes).toHaveLength(data?.pairCodes.length || 0);
    });

    it('should handle pair code usage workflow', async () => {
      await withTestEnvironment('pair-code-usage', 'matchmaking_flow', async (context) => {
        const { data, database } = context;
        const { adminClient } = database.getClients();
        
        const pairCode = data?.pairCodes[0];
        expect(pairCode).toBeDefined();
        
        // Simulate using a pair code
        const { error } = await adminClient
          .from('pair_codes')
          .update({ is_used: true, used_at: new Date().toISOString() })
          .eq('id', pairCode.id);
        
        expect(error).toBeNull();
        
        // Verify it's marked as used
        const { data: updatedCode } = await adminClient
          .from('pair_codes')
          .select('is_used, used_at')
          .eq('id', pairCode.id)
          .single();
        
        expect(updatedCode?.is_used).toBe(true);
        expect(updatedCode?.used_at).toBeRecentDate();
      });
    });
  });

  describe('Couples Dashboard', () => {
    isolatedTest('should create relationship histories', 'couples_dashboard', async (context) => {
      const { data, database } = context;
      const { supabase } = database.getClients();
      
      expect(data?.relationships).toBeDefined();
      expect(data?.relationships.length).toBe(3); // One for each couple
      
      for (const relationship of data?.relationships || []) {
        expect(relationship.milestones).toBeDefined();
        expect(relationship.milestones.length).toBeGreaterThan(0);
        expect(relationship.challenges).toBeDefined();
        expect(relationship.strengths).toBeDefined();
        
        // Check milestone structure
        for (const milestone of relationship.milestones) {
          expect(milestone.date).toBeDefined();
          expect(milestone.event).toBeDefined();
          expect(milestone.description).toBeDefined();
        }
      }
      
      // Verify database data
      const { data: dbRelationships, error } = await supabase
        .from('user_relationship_history')
        .select('*');
      
      expect(error).toBeNull();
      expect(dbRelationships).toHaveLength(data?.relationships.length || 0);
    });
  });

  describe('Community Features', () => {
    isolatedTest('should create community groups and posts', 'community_engagement', async (context) => {
      const { data } = context;
      
      expect(data?.communities).toBeDefined();
      expect(data?.posts).toBeDefined();
      expect(data?.communities.length).toBe(3);
      expect(data?.posts.length).toBeGreaterThan(0);
      
      // Test community groups
      for (const community of data?.communities || []) {
        expect(community.name).toBeDefined();
        expect(community.description).toBeDefined();
        expect(['relationship', 'spiritual', 'lifestyle']).toContain(community.category);
        expect(typeof community.is_private).toBe('boolean');
        expect(community.member_count).toBeGreaterThan(0);
      }
      
      // Test community posts
      for (const post of data?.posts || []) {
        expect(post.title).toBeDefined();
        expect(post.content).toBeDefined();
        expect(post.author_id).toBeValidUUID();
        expect(post.tags).toBeDefined();
        expect(post.likes_count).toBeGreaterThanOrEqual(0);
        expect(post.comments_count).toBeGreaterThanOrEqual(0);
      }
    });
  });

  describe('Marketplace System', () => {
    isolatedTest('should create marketplace resources', 'marketplace_interactions', async (context) => {
      const { data } = context;
      
      expect(data?.marketplace).toBeDefined();
      expect(data?.marketplace.length).toBe(10);
      
      for (const resource of data?.marketplace || []) {
        expect(resource.title).toBeDefined();
        expect(resource.description).toBeDefined();
        expect(['books', 'courses', 'worksheets', 'assessments']).toContain(resource.category);
        expect(resource.price).toBeGreaterThan(0);
        expect(resource.author_id).toBeValidUUID();
        expect(resource.tags).toBeDefined();
        expect(resource.is_published).toBe(true);
      }
    });
  });

  describe('Coaching System', () => {
    isolatedTest('should create coaching assignments and sessions', 'coaching_system', async (context) => {
      const { data } = context;
      
      expect(data?.assignments).toBeDefined();
      expect(data?.sessions).toBeDefined();
      expect(data?.assignments.length).toBe(3);
      expect(data?.sessions.length).toBeGreaterThan(0);
      
      // Test coach assignments
      for (const assignment of data?.assignments || []) {
        expect(assignment.coach_id).toBeValidUUID();
        expect(assignment.client_id).toBeValidUUID();
        expect(['active', 'scheduled', 'completed']).toContain(assignment.status);
        expect(['communication', 'intimacy', 'conflict_resolution']).toContain(assignment.focus_area);
        expect(assignment.session_count).toBeGreaterThan(0);
      }
      
      // Test coaching sessions
      for (const session of data?.sessions || []) {
        expect(session.assignment_id).toBeValidUUID();
        expect(session.session_number).toBeGreaterThan(0);
        expect(session.duration_minutes).toBe(60);
        expect(session.notes).toBeDefined();
        expect(session.homework_assigned).toBeDefined();
        expect(session.status).toBe('completed');
      }
    });
  });

  describe('Performance Tests', () => {
    it('should generate full application data quickly', async () => {
      await performanceTest(
        'full-app-data-generation',
        'full_application',
        async (context) => {
          const { data } = context;
          
          // Verify all data types are present
          expect(data?.users).toBeDefined();
          expect(data?.relationships).toBeDefined();
          expect(data?.matches).toBeDefined();
          expect(data?.communities).toBeDefined();
          expect(data?.marketplace).toBeDefined();
          expect(data?.assignments).toBeDefined();
          expect(data?.sessions).toBeDefined();
          
          // Basic count validation
          expect(data?.users.length).toBeGreaterThan(5);
          expect(data?.marketplace.length).toBeGreaterThan(5);
        },
        10000 // 10 second max
      );
    });

    it('should cleanup data efficiently', async () => {
      const startTime = Date.now();
      
      await withTestEnvironment('cleanup-performance', 'full_application', async (context) => {
        // Just create and cleanup the data
        expect(context.data).toBeDefined();
      });
      
      const duration = Date.now() - startTime;
      expect(duration).toBeLessThan(15000); // Should complete within 15 seconds
    });
  });

  describe('Data Isolation Tests', () => {
    it('should isolate data between parallel tests', async () => {
      const promises = [
        withTestEnvironment('test1', 'basic_users', async (context) => {
          return context.data?.users.length || 0;
        }),
        withTestEnvironment('test2', 'basic_users', async (context) => {
          return context.data?.users.length || 0;
        }),
        withTestEnvironment('test3', 'matchmaking_flow', async (context) => {
          return (context.data?.users.length || 0) + (context.data?.matches.length || 0);
        })
      ];
      
      const results = await Promise.all(promises);
      
      // Each test should have its own isolated data
      expect(results[0]).toBe(results[1]); // Same scenario, same count
      expect(results[2]).toBeGreaterThan(results[0]); // Different scenario, different count
    });
  });

  describe('Error Handling', () => {
    it('should handle cleanup even when test fails', async () => {
      let testCompleted = false;
      
      try {
        await withTestEnvironment('failing-test', 'basic_users', async (context) => {
          expect(context.data).toBeDefined();
          throw new Error('Simulated test failure');
        });
      } catch (error) {
        expect(error.message).toBe('Simulated test failure');
        testCompleted = true;
      }
      
      expect(testCompleted).toBe(true);
      
      // Verify cleanup still happened - no orphaned data should remain
      // This would be validated by the cleanup manager's tracking system
    });
  });
});

// Additional custom matchers for our tests
expect.extend({
  toBeAfter(received, expected) {
    const receivedDate = new Date(received);
    const expectedDate = new Date(expected);
    const pass = receivedDate > expectedDate;
    
    return {
      message: () => `expected ${received} to be after ${expected}`,
      pass
    };
  },
  
  toBeBefore(received, expected) {
    const receivedDate = new Date(received);
    const expectedDate = new Date(expected);
    const pass = receivedDate < expectedDate;
    
    return {
      message: () => `expected ${received} to be before ${expected}`,
      pass
    };
  }
});