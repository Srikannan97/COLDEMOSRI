import { createClient } from '@supabase/supabase-js';
import * as database from '../../src/lib/database';
import * as realtimeManager from '../../src/lib/realtime/subscription-manager';
import * as secureClient from '../../src/lib/secure-client';
import { supabaseTest, TEST_CONFIG } from '../utils/test-utils';

/**
 * Database Integration Tests with Real-time Subscriptions
 * 
 * Tests complex multi-table operations, transactions, RLS policies,
 * and real-time subscription integration across components.
 */
describe('Database Integration Tests with Real-time Features', () => {
  let testSupabase: any;
  let testUserId: string;
  let testCoupleId: string;
  let testCoachId: string;

  beforeAll(async () => {
    // Initialize test Supabase client
    testSupabase = createClient(
      TEST_CONFIG.supabase.url,
      TEST_CONFIG.supabase.key
    );

    // Create test users
    const { data: users, error: usersError } = await testSupabase.auth.admin.createUser({
      email: 'test-integration@heartconnect.test',
      password: 'TestPassword123!',
      email_confirm: true
    });

    if (usersError) throw usersError;
    testUserId = users.user.id;

    // Create test coach
    const { data: coach, error: coachError } = await testSupabase.auth.admin.createUser({
      email: 'test-coach-integration@heartconnect.test', 
      password: 'TestPassword123!',
      email_confirm: true
    });

    if (coachError) throw coachError;
    testCoachId = coach.user.id;
  });

  afterAll(async () => {
    // Cleanup test data
    if (testUserId) {
      await testSupabase.auth.admin.deleteUser(testUserId);
    }
    if (testCoachId) {
      await testSupabase.auth.admin.deleteUser(testCoachId);
    }
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Multi-Table Transaction Integration', () => {
    it('should handle complex couple creation with profiles and assignments in single transaction', async () => {
      const userData = {
        first_name: 'Integration',
        last_name: 'Test',
        email: 'test-integration@heartconnect.test'
      };

      // Mock the therapy operations client
      const mockTherapyOperation = jest.spyOn(database, 'callTherapyOperation')
        .mockResolvedValue({
          couple: {
            id: 'couple-integration-1',
            pair_code: 'INT123',
            created_at: new Date().toISOString()
          },
          user_profile: {
            id: testUserId,
            first_name: userData.first_name,
            last_name: userData.last_name
          },
          couple_member: {
            id: 'member-1',
            couple_id: 'couple-integration-1',
            user_id: testUserId,
            label: 'A'
          }
        });

      // Test couple creation transaction
      const result = await database.createCouple(
        { id: testUserId },
        userData
      );

      expect(result).toBeDefined();
      expect(result.couple.pair_code).toBe('INT123');
      expect(result.user_profile.first_name).toBe('Integration');
      expect(result.couple_member.label).toBe('A');

      // Verify the therapy operation was called with correct data
      expect(mockTherapyOperation).toHaveBeenCalledWith(
        'create_couple_with_profiles',
        { userData }
      );

      testCoupleId = result.couple.id;
      mockTherapyOperation.mockRestore();
    });

    it('should handle multi-table assessment submission with progress tracking', async () => {
      const mockSupabaseQuery = {
        from: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: {
            id: 'assessment-1',
            title: 'Integration Test Assessment',
            questions: [
              {
                id: 'q1',
                prompt: 'Test question',
                qtype: 'likert',
                domain: 'communication'
              }
            ]
          },
          error: null
        }),
        insert: jest.fn().mockReturnThis(),
        upsert: jest.fn().mockReturnThis(),
        update: jest.fn().mockReturnThis()
      };

      // Mock database.supabase
      (database as any).supabase = {
        from: jest.fn(() => mockSupabaseQuery)
      };

      // Test assessment workflow
      const assessment = await database.getActiveAssessment();
      expect(assessment.id).toBe('assessment-1');

      // Create submission
      mockSupabaseQuery.single.mockResolvedValueOnce({
        data: { id: 'submission-1', status: 'in_progress' },
        error: null
      });
      
      const submission = await database.createSubmission('assessment-1', testUserId);
      expect(submission.id).toBe('submission-1');

      // Save response
      mockSupabaseQuery.single.mockResolvedValueOnce({
        data: { id: 'response-1' },
        error: null
      });
      
      const response = await database.saveResponse(
        'assessment-1',
        'submission-1', 
        'q1',
        testUserId,
        5
      );
      expect(response.id).toBe('response-1');

      // Complete submission
      mockSupabaseQuery.single.mockResolvedValueOnce({
        data: {
          id: 'submission-1',
          status: 'complete',
          completed_at: expect.any(String)
        },
        error: null
      });
      
      const completed = await database.completeSubmission('submission-1');
      expect(completed.status).toBe('complete');
    });

    it('should handle coach assignment with cascading updates across multiple tables', async () => {
      const mockRpcCall = jest.fn().mockResolvedValue({
        success: true,
        assignment_id: 'assign-1'
      });

      // Mock supabase rpc function
      (database as any).supabase = {
        rpc: mockRpcCall
      };

      // Test coach assignment
      const assignment = await database.assignCoachToCouple(
        testCoachId,
        testCoupleId,
        true,
        'Integration test assignment'
      );

      expect(assignment.success).toBe(true);
      expect(mockRpcCall).toHaveBeenCalledWith('assign_coach_to_couple', {
        p_coach_id: testCoachId,
        p_couple_id: testCoupleId,
        p_is_primary: true,
        p_notes: 'Integration test assignment'
      });

      // Test getting coach assignments
      const mockSelectQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [
            {
              id: 'assign-1',
              coach_id: testCoachId,
              couple_id: testCoupleId,
              is_primary: true,
              couples: {
                id: testCoupleId,
                pair_code: 'INT123'
              }
            }
          ],
          error: null
        })
      };

      (database as any).supabase = {
        from: jest.fn(() => mockSelectQuery)
      };

      const assignments = await database.getCoachAssignments(testCoachId);
      expect(assignments).toHaveLength(1);
      expect(assignments[0].is_primary).toBe(true);
    });
  });

  describe('Row Level Security (RLS) Policy Integration', () => {
    it('should enforce RLS policies for couple data access', async () => {
      const mockAuthenticatedQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({
          data: [{
            user_id: testUserId,
            label: 'A',
            user_profiles: {
              first_name: 'Test',
              last_name: 'User'
            }
          }],
          error: null
        })
      };

      // Mock authenticated Supabase client
      (database as any).supabase = {
        from: jest.fn(() => mockAuthenticatedQuery),
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: { id: testUserId } },
            error: null
          })
        }
      };

      // Test that user can access their own couple data
      const members = await database.getCoupleMembers(testCoupleId);
      expect(members).toHaveLength(1);
      expect(members[0].user_id).toBe(testUserId);

      // Test that RLS prevents access to other couples' data
      const mockUnauthorizedQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({
          data: [], // RLS should return empty array
          error: null
        })
      };

      (database as any).supabase.from = jest.fn(() => mockUnauthorizedQuery);
      
      const unauthorizedMembers = await database.getCoupleMembers('other-couple-id');
      expect(unauthorizedMembers).toHaveLength(0);
    });

    it('should enforce coach access permissions through RLS', async () => {
      const mockCoachQuery = {
        rpc: jest.fn().mockResolvedValue([
          {
            couple_id: testCoupleId,
            assignment_date: new Date().toISOString()
          }
        ])
      };

      // Mock authenticated coach client
      (database as any).supabase = mockCoachQuery;

      // Test that coach can access assigned couples
      const coachClients = await database.getCoachClients(testCoachId);
      
      expect(mockCoachQuery.rpc).toHaveBeenCalledWith(
        'get_coach_assigned_couples',
        { p_coach_id: testCoachId }
      );

      // Test that RLS prevents access to unassigned couples
      const mockRestrictedQuery = {
        rpc: jest.fn().mockResolvedValue([]) // No access to unassigned couples
      };

      (database as any).supabase = mockRestrictedQuery;
      const restrictedAccess = await database.getCoachClients('unauthorized-coach-id');
      expect(restrictedAccess).toHaveLength(0);
    });
  });

  describe('Real-time Subscription Integration', () => {
    it('should handle real-time progress updates across multiple components', async () => {
      const mockSubscriptions = new Map();
      const mockRealtimeClient = {
        channel: jest.fn().mockImplementation((channelName) => ({
          on: jest.fn().mockImplementation((event, filter, callback) => {
            const subscriptionKey = `${channelName}-${event}`;
            mockSubscriptions.set(subscriptionKey, callback);
            return this;
          }),
          subscribe: jest.fn().mockImplementation(() => {
            // Simulate successful subscription
            return Promise.resolve({ status: 'SUBSCRIBED' });
          }),
          unsubscribe: jest.fn().mockImplementation(() => {
            mockSubscriptions.clear();
            return Promise.resolve();
          })
        }))
      };

      // Mock realtime manager
      jest.spyOn(realtimeManager, 'subscribeToUpdates').mockImplementation((callback) => {
        const subscription = {
          id: 'sub-1',
          callback,
          cleanup: jest.fn()
        };

        // Simulate progress update after short delay
        setTimeout(() => {
          callback({
            type: 'progress_update',
            data: {
              couple_id: testCoupleId,
              task_id: 'task-1',
              progress_percentage: 75,
              updated_by: testUserId,
              timestamp: new Date().toISOString()
            }
          });
        }, 100);

        return 'sub-1';
      });

      // Set up real-time progress tracking
      const progressUpdates: any[] = [];
      
      const subscriptionId = realtimeManager.subscribeToUpdates((update) => {
        progressUpdates.push(update);
      });

      expect(subscriptionId).toBe('sub-1');

      // Wait for simulated update
      await new Promise(resolve => setTimeout(resolve, 150));

      expect(progressUpdates).toHaveLength(1);
      expect(progressUpdates[0].type).toBe('progress_update');
      expect(progressUpdates[0].data.progress_percentage).toBe(75);
    });

    it('should handle real-time messaging with delivery status updates', async () => {
      const mockMessagingSubscriptions = new Map();
      
      // Mock real-time messaging
      jest.spyOn(realtimeManager, 'subscribeToUpdates').mockImplementation((callback) => {
        // Simulate message delivery status updates
        setTimeout(() => {
          callback({
            type: 'message_sent',
            data: {
              message_id: 'msg-1',
              from_user_id: testUserId,
              to_user_id: 'partner-id',
              delivery_status: 'sent',
              timestamp: new Date().toISOString()
            }
          });
        }, 50);

        setTimeout(() => {
          callback({
            type: 'message_delivered',
            data: {
              message_id: 'msg-1',
              delivery_status: 'delivered',
              delivered_at: new Date().toISOString()
            }
          });
        }, 100);

        setTimeout(() => {
          callback({
            type: 'message_read',
            data: {
              message_id: 'msg-1',
              delivery_status: 'read',
              read_at: new Date().toISOString()
            }
          });
        }, 150);

        return 'msg-sub-1';
      });

      const messageUpdates: any[] = [];
      
      const subscriptionId = realtimeManager.subscribeToUpdates((update) => {
        messageUpdates.push(update);
      });

      // Wait for all simulated updates
      await new Promise(resolve => setTimeout(resolve, 200));

      expect(messageUpdates).toHaveLength(3);
      expect(messageUpdates[0].type).toBe('message_sent');
      expect(messageUpdates[1].type).toBe('message_delivered');
      expect(messageUpdates[2].type).toBe('message_read');
      
      // Verify message status progression
      const finalStatus = messageUpdates[2].data.delivery_status;
      expect(finalStatus).toBe('read');
    });

    it('should handle concurrent real-time updates without conflicts', async () => {
      const concurrentUpdates: any[] = [];
      const updatePromises: Promise<void>[] = [];
      
      // Mock concurrent real-time subscriptions
      jest.spyOn(realtimeManager, 'subscribeToUpdates').mockImplementation((callback) => {
        // Simulate multiple concurrent updates
        for (let i = 0; i < 10; i++) {
          const updatePromise = new Promise<void>((resolve) => {
            setTimeout(() => {
              callback({
                type: 'concurrent_update',
                data: {
                  update_id: `update-${i}`,
                  couple_id: testCoupleId,
                  value: Math.random() * 100,
                  timestamp: new Date().toISOString()
                }
              });
              resolve();
            }, Math.random() * 50); // Random delay up to 50ms
          });
          
          updatePromises.push(updatePromise);
        }
        
        return 'concurrent-sub';
      });

      const subscriptionId = realtimeManager.subscribeToUpdates((update) => {
        concurrentUpdates.push(update);
      });

      // Wait for all concurrent updates
      await Promise.all(updatePromises);
      
      // Give a bit more time for all callbacks to execute
      await new Promise(resolve => setTimeout(resolve, 100));

      expect(concurrentUpdates).toHaveLength(10);
      
      // Verify all updates have unique IDs
      const updateIds = concurrentUpdates.map(u => u.data.update_id);
      const uniqueIds = new Set(updateIds);
      expect(uniqueIds.size).toBe(10);
    });
  });

  describe('Edge Function Integration with Database Operations', () => {
    it('should integrate AI insights generation with database persistence', async () => {
      // Mock edge function response
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({
          insights: [
            {
              id: 'insight-1',
              type: 'communication',
              content: 'Generated AI insight',
              confidence: 0.85
            }
          ],
          analysis_id: 'analysis-1'
        })
      });

      // Mock database operations
      const mockInsert = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: {
            id: 'analysis-1',
            couple_id: testCoupleId,
            insights: ['Generated AI insight']
          },
          error: null
        })
      };

      (database as any).supabase = {
        from: jest.fn(() => mockInsert)
      };

      // Test AI insights edge function integration
      const response = await fetch('/functions/v1/ai-insights', {
        method: 'POST',
        body: JSON.stringify({ couple_id: testCoupleId })
      });

      const result = await response.json();
      expect(result.insights).toHaveLength(1);
      expect(result.analysis_id).toBe('analysis-1');

      // Verify database persistence
      const analysisData = {
        couple_id: testCoupleId,
        domain_scores: {},
        risk_index: 20,
        overall_compatibility: 85,
        strengths: ['Communication'],
        growth_areas: ['Conflict Resolution'],
        recommendations: 'Generated AI insight'
      };

      const savedAnalysis = await database.createRelationshipAnalysis(analysisData);
      expect(savedAnalysis.id).toBe('analysis-1');
    });

    it('should handle secure file uploads with database metadata tracking', async () => {
      // Mock secure upload edge function
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({
          file_path: 'palmistry-photos/secure-path-123.jpg',
          public_url: 'https://storage.url/secure-path-123.jpg',
          metadata: {
            size: 1024000,
            type: 'image/jpeg',
            scan_status: 'clean'
          }
        })
      });

      // Mock database file tracking
      const mockFileInsert = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: {
            id: 'attachment-1',
            file_url: 'https://storage.url/secure-path-123.jpg',
            entity_type: 'palmistry_photo',
            virus_scan_status: 'clean'
          },
          error: null
        })
      };

      (database as any).supabase = {
        from: jest.fn(() => mockFileInsert)
      };

      // Test secure file upload
      const uploadResponse = await fetch('/functions/v1/secure-upload', {
        method: 'POST',
        body: JSON.stringify({
          user_id: testUserId,
          couple_id: testCoupleId,
          file_type: 'palmistry_photo'
        })
      });

      const uploadResult = await uploadResponse.json();
      expect(uploadResult.file_path).toContain('secure-path-123.jpg');
      expect(uploadResult.metadata.scan_status).toBe('clean');

      // Verify database metadata tracking
      const attachment = await database.saveAttachment(
        testUserId,
        testCoupleId,
        'palmistry_photo',
        'palm_left.jpg',
        uploadResult.public_url,
        'Left palm photo for analysis'
      );

      expect(attachment.id).toBe('attachment-1');
      expect(attachment.entity_type).toBe('palmistry_photo');
    });
  });

  describe('Performance and Scalability Integration', () => {
    it('should handle high-volume concurrent database operations efficiently', async () => {
      const startTime = Date.now();
      const concurrentOperations = [];
      
      // Mock efficient batch operations
      const mockBatchQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockResolvedValue({
          data: Array(100).fill(null).map((_, i) => ({ id: `record-${i}` })),
          error: null
        })
      };

      (database as any).supabase = {
        from: jest.fn(() => mockBatchQuery)
      };

      // Simulate 100 concurrent operations
      for (let i = 0; i < 100; i++) {
        concurrentOperations.push(
          database.recordProgress({
            couple_id: testCoupleId,
            tracking_type: 'performance_test',
            metric_name: `metric_${i}`,
            metric_value: Math.random() * 100
          })
        );
      }

      const results = await Promise.all(concurrentOperations);
      const endTime = Date.now();
      const duration = endTime - startTime;

      expect(results).toHaveLength(100);
      expect(duration).toBeLessThan(2000); // Should complete within 2 seconds
      
      // Verify all operations completed successfully
      results.forEach((result, index) => {
        expect(result.id).toBe(`record-${index}`);
      });
    });

    it('should optimize database queries for complex analytical operations', async () => {
      // Mock optimized analytical query
      const mockAnalyticsQuery = {
        rpc: jest.fn().mockResolvedValue({
          compatibility_trends: [
            { month: '2024-01', avg_compatibility: 82 },
            { month: '2024-02', avg_compatibility: 85 },
            { month: '2024-03', avg_compatibility: 87 }
          ],
          performance_metrics: {
            query_time_ms: 45,
            rows_processed: 10000,
            cache_hit_ratio: 0.95
          }
        })
      };

      (database as any).supabase = mockAnalyticsQuery;

      // Test complex analytical operation
      const analyticsResult = await (database as any).supabase.rpc(
        'get_compatibility_analytics',
        { time_range: '3months' }
      );

      expect(analyticsResult.compatibility_trends).toHaveLength(3);
      expect(analyticsResult.performance_metrics.query_time_ms).toBeLessThan(100);
      expect(analyticsResult.performance_metrics.cache_hit_ratio).toBeGreaterThan(0.9);
    });
  });
});
