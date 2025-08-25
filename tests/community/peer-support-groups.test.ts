import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { supabase } from '../../src/lib/database';
import { PeerSupportManager } from '../../src/lib/community/peer-support-manager';
import { AnonymousUserManager } from '../../src/lib/community/anonymous-user-manager';
import { GroupModerationSystem } from '../../src/lib/community/group-moderation';
import { RealTimeMessaging } from '../../src/lib/community/realtime-messaging';
import { CrisisInterventionProtocol } from '../../src/lib/community/crisis-intervention';

// Mock dependencies
jest.mock('../../src/lib/database');
jest.mock('../../src/lib/realtime/subscription-manager');

interface PeerGroup {
  id: string;
  name: string;
  description: string;
  category: 'addiction' | 'grief' | 'relationships' | 'anxiety' | 'depression' | 'trauma';
  privacy_level: 'public' | 'private' | 'anonymous';
  max_members: number;
  current_members: number;
  created_by: string;
  moderators: string[];
  group_rules: GroupRule[];
  meeting_schedule?: MeetingSchedule;
  status: 'active' | 'inactive' | 'archived';
  tags: string[];
}

interface GroupRule {
  id: string;
  title: string;
  description: string;
  severity: 'warning' | 'timeout' | 'removal';
  auto_enforce: boolean;
}

interface MeetingSchedule {
  recurring: boolean;
  frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly';
  day_of_week?: number;
  time: string;
  timezone: string;
  virtual_room_id?: string;
}

interface AnonymousUser {
  session_id: string;
  anonymous_id: string;
  display_name: string;
  avatar_seed: string;
  joined_groups: string[];
  reputation_score: number;
  content_flags: ContentFlag[];
  session_start: string;
  last_activity: string;
}

interface ContentFlag {
  id: string;
  type: 'inappropriate' | 'spam' | 'crisis' | 'harassment' | 'off-topic';
  severity: 'low' | 'medium' | 'high' | 'critical';
  auto_flagged: boolean;
  flagged_by?: string;
  content_id: string;
  timestamp: string;
}

describe('Community Platform - Peer Support Groups', () => {
  let peerSupportManager: PeerSupportManager;
  let anonymousUserManager: AnonymousUserManager;
  let groupModerationSystem: GroupModerationSystem;
  let realTimeMessaging: RealTimeMessaging;
  let crisisIntervention: CrisisInterventionProtocol;

  const mockUser = {
    id: 'user-123',
    anonymous_id: 'anon-456',
    display_name: 'SupportSeeker42'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    peerSupportManager = new PeerSupportManager();
    anonymousUserManager = new AnonymousUserManager();
    groupModerationSystem = new GroupModerationSystem();
    realTimeMessaging = new RealTimeMessaging();
    crisisIntervention = new CrisisInterventionProtocol();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Anonymous User Management', () => {
    it('should create anonymous user session with privacy protection', async () => {
      const sessionData = {
        display_name: 'Anonymous_Helper',
        preferred_groups: ['addiction', 'anxiety'],
        timezone: 'America/New_York'
      };

      const mockAnonymousUser: AnonymousUser = {
        session_id: 'session-123',
        anonymous_id: 'anon-789',
        display_name: 'Anonymous_Helper',
        avatar_seed: 'seed-123',
        joined_groups: [],
        reputation_score: 0,
        content_flags: [],
        session_start: '2025-01-20T10:00:00Z',
        last_activity: '2025-01-20T10:00:00Z'
      };

      const mockInsert = jest.spyOn(supabase.from('anonymous_users'), 'insert')
        .mockResolvedValue({
          data: [mockAnonymousUser],
          error: null
        } as any);

      const result = await anonymousUserManager.createAnonymousSession(sessionData);

      expect(mockInsert).toHaveBeenCalled();
      expect(result.anonymous_id).toMatch(/^anon-/);
      expect(result.display_name).toBe('Anonymous_Helper');
      expect(result.reputation_score).toBe(0);
    });

    it('should generate unique anonymous identifiers', async () => {
      const identifiers = [];
      
      for (let i = 0; i < 100; i++) {
        const id = anonymousUserManager.generateAnonymousId();
        identifiers.push(id);
      }

      const uniqueIdentifiers = new Set(identifiers);
      expect(uniqueIdentifiers.size).toBe(100);
      
      // Verify format
      identifiers.forEach(id => {
        expect(id).toMatch(/^anon-[a-z0-9]{12}$/);
      });
    });

    it('should protect user privacy in anonymous mode', () => {
      const userProfile = {
        id: 'user-123',
        email: 'user@example.com',
        full_name: 'John Doe',
        location: 'New York, NY',
        phone: '+1234567890'
      };

      const anonymizedProfile = anonymousUserManager.anonymizeProfile(userProfile);

      expect(anonymizedProfile.email).toBeUndefined();
      expect(anonymizedProfile.full_name).toBeUndefined();
      expect(anonymizedProfile.phone).toBeUndefined();
      expect(anonymizedProfile.location).toBe('Northeast US'); // Generalized
      expect(anonymizedProfile.anonymous_id).toBeDefined();
    });

    it('should handle session expiration and cleanup', async () => {
      const expiredSessions = [
        {
          session_id: 'session-old-1',
          last_activity: '2025-01-18T10:00:00Z',
          anonymous_id: 'anon-old-1'
        }
      ];

      jest.spyOn(supabase.from('anonymous_users'), 'select')
        .mockResolvedValue({
          data: expiredSessions,
          error: null
        } as any);

      const mockDelete = jest.spyOn(supabase.from('anonymous_users'), 'delete')
        .mockReturnValue({
          in: jest.fn().mockResolvedValue({
            data: expiredSessions,
            error: null
          })
        } as any);

      const cleanupResult = await anonymousUserManager.cleanupExpiredSessions(24); // 24 hours

      expect(mockDelete).toHaveBeenCalled();
      expect(cleanupResult.cleanedSessions).toBe(1);
    });
  });

  describe('Group Creation and Management', () => {
    it('should create peer support group with proper configuration', async () => {
      const groupData: Omit<PeerGroup, 'id' | 'current_members' | 'status'> = {
        name: 'Addiction Recovery Support',
        description: 'A safe space for sharing experiences and supporting recovery journey',
        category: 'addiction',
        privacy_level: 'private',
        max_members: 20,
        created_by: mockUser.id,
        moderators: [mockUser.id],
        group_rules: [
          {
            id: 'rule-1',
            title: 'Respect Confidentiality',
            description: 'What is shared here, stays here',
            severity: 'removal',
            auto_enforce: false
          },
          {
            id: 'rule-2',
            title: 'No Judgmental Language',
            description: 'Support without judgment',
            severity: 'warning',
            auto_enforce: true
          }
        ],
        meeting_schedule: {
          recurring: true,
          frequency: 'weekly',
          day_of_week: 3, // Wednesday
          time: '19:00',
          timezone: 'America/New_York'
        },
        tags: ['recovery', 'addiction', 'support', 'weekly']
      };

      const mockGroup: PeerGroup = {
        id: 'group-123',
        current_members: 1,
        status: 'active',
        ...groupData
      };

      const mockInsert = jest.spyOn(supabase.from('peer_groups'), 'insert')
        .mockResolvedValue({
          data: [mockGroup],
          error: null
        } as any);

      const result = await peerSupportManager.createGroup(groupData);

      expect(mockInsert).toHaveBeenCalledWith(expect.objectContaining({
        name: 'Addiction Recovery Support',
        category: 'addiction',
        privacy_level: 'private'
      }));
      expect(result.id).toBeDefined();
      expect(result.moderators).toContain(mockUser.id);
    });

    it('should handle group member management', async () => {
      const groupId = 'group-123';
      const newMemberId = 'anon-456';

      const mockSelect = jest.spyOn(supabase.from('group_members'), 'select')
        .mockResolvedValue({
          data: [],
          error: null
        } as any);

      const mockInsert = jest.spyOn(supabase.from('group_members'), 'insert')
        .mockResolvedValue({
          data: [{
            group_id: groupId,
            user_id: newMemberId,
            joined_at: '2025-01-20T10:00:00Z',
            role: 'member',
            status: 'active'
          }],
          error: null
        } as any);

      const result = await peerSupportManager.joinGroup(groupId, newMemberId);

      expect(mockSelect).toHaveBeenCalled();
      expect(mockInsert).toHaveBeenCalled();
      expect(result.success).toBe(true);
      expect(result.role).toBe('member');
    });

    it('should enforce group capacity limits', async () => {
      const groupId = 'group-full';
      const currentMembers = Array.from({ length: 20 }, (_, i) => ({ user_id: `user-${i}` }));

      jest.spyOn(supabase.from('group_members'), 'select')
        .mockResolvedValue({
          data: currentMembers,
          error: null
        } as any);

      jest.spyOn(supabase.from('peer_groups'), 'select')
        .mockResolvedValue({
          data: [{ max_members: 20 }],
          error: null
        } as any);

      await expect(
        peerSupportManager.joinGroup(groupId, 'new-user-123')
      ).rejects.toThrow('Group has reached maximum capacity');
    });
  });

  describe('Group Moderation System', () => {
    it('should auto-moderate inappropriate content', async () => {
      const messageContent = {
        id: 'msg-123',
        group_id: 'group-123',
        user_id: 'anon-456',
        content: 'This contains profanity and inappropriate content',
        timestamp: '2025-01-20T10:00:00Z'
      };

      const flaggedWords = ['profanity', 'inappropriate'];
      const moderationResult = await groupModerationSystem.autoModerate(messageContent);

      expect(moderationResult.flagged).toBe(true);
      expect(moderationResult.flags).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            type: 'inappropriate',
            auto_flagged: true
          })
        ])
      );
      expect(moderationResult.action).toBe('hold_for_review');
    });

    it('should detect crisis language and trigger intervention', async () => {
      const crisisMessage = {
        id: 'msg-crisis',
        content: 'I dont want to be here anymore, nothing matters',
        user_id: 'anon-789',
        group_id: 'group-123'
      };

      const crisisDetection = await groupModerationSystem.detectCrisisLanguage(crisisMessage.content);

      expect(crisisDetection.isCrisis).toBe(true);
      expect(crisisDetection.confidence).toBeGreaterThan(0.8);
      expect(crisisDetection.keywords).toEqual(
        expect.arrayContaining(['dont want to be here', 'nothing matters'])
      );

      // Should trigger intervention protocol
      const mockTriggerIntervention = jest.spyOn(crisisIntervention, 'triggerIntervention')
        .mockResolvedValue({ interventionId: 'int-123', status: 'initiated' });

      await groupModerationSystem.handleCrisisDetection(crisisMessage, crisisDetection);

      expect(mockTriggerIntervention).toHaveBeenCalledWith({
        userId: crisisMessage.user_id,
        groupId: crisisMessage.group_id,
        messageId: crisisMessage.id,
        severity: 'high',
        triggers: crisisDetection.keywords
      });
    });

    it('should handle escalation to human moderators', async () => {
      const complexCase = {
        messageId: 'msg-complex',
        groupId: 'group-123',
        reportedBy: 'anon-456',
        reason: 'harassment',
        description: 'Subtle but persistent targeting of specific member',
        evidence: ['msg-1', 'msg-2', 'msg-3']
      };

      const mockInsert = jest.spyOn(supabase.from('moderation_reports'), 'insert')
        .mockResolvedValue({
          data: [{
            id: 'report-123',
            status: 'pending',
            assigned_moderator: null,
            priority: 'high'
          }],
          error: null
        } as any);

      const result = await groupModerationSystem.escalateToHuman(complexCase);

      expect(mockInsert).toHaveBeenCalled();
      expect(result.status).toBe('pending');
      expect(result.priority).toBe('high');
    });

    it('should track moderator actions and decisions', async () => {
      const moderationAction = {
        moderatorId: 'mod-123',
        groupId: 'group-123',
        targetUserId: 'anon-456',
        action: 'timeout',
        duration: '24h',
        reason: 'Violation of group rule #2',
        evidence: ['msg-123', 'msg-124']
      };

      const mockInsert = jest.spyOn(supabase.from('moderation_actions'), 'insert')
        .mockResolvedValue({
          data: [{
            id: 'action-123',
            ...moderationAction,
            timestamp: '2025-01-20T10:00:00Z'
          }],
          error: null
        } as any);

      const result = await groupModerationSystem.recordModerationAction(moderationAction);

      expect(mockInsert).toHaveBeenCalledWith(expect.objectContaining({
        action: 'timeout',
        duration: '24h',
        reason: 'Violation of group rule #2'
      }));
      expect(result.id).toBeDefined();
    });
  });

  describe('Real-time Messaging and Communication', () => {
    it('should handle real-time message delivery', async () => {
      const message = {
        id: 'msg-123',
        group_id: 'group-123',
        user_id: 'anon-456',
        content: 'Thanks everyone for the support today',
        message_type: 'text',
        timestamp: '2025-01-20T10:00:00Z'
      };

      const mockBroadcast = jest.spyOn(realTimeMessaging, 'broadcastToGroup')
        .mockResolvedValue({ delivered: true, recipientCount: 15 });

      const result = await realTimeMessaging.sendMessage(message);

      expect(mockBroadcast).toHaveBeenCalledWith('group-123', {
        type: 'new_message',
        payload: message
      });
      expect(result.delivered).toBe(true);
    });

    it('should support message reactions and interactions', async () => {
      const reaction = {
        messageId: 'msg-123',
        userId: 'anon-789',
        reactionType: 'support', // support, heart, thanks, etc.
        anonymous: true
      };

      const mockInsert = jest.spyOn(supabase.from('message_reactions'), 'insert')
        .mockResolvedValue({
          data: [reaction],
          error: null
        } as any);

      const result = await realTimeMessaging.addReaction(reaction);

      expect(mockInsert).toHaveBeenCalledWith(reaction);
      expect(result.reactionType).toBe('support');

      // Should broadcast reaction to group
      const mockBroadcast = jest.spyOn(realTimeMessaging, 'broadcastToGroup');
      expect(mockBroadcast).toHaveBeenCalledWith(expect.any(String), {
        type: 'message_reaction',
        payload: expect.objectContaining({ reactionType: 'support' })
      });
    });

    it('should handle message threading for focused discussions', async () => {
      const threadMessage = {
        id: 'msg-thread-123',
        group_id: 'group-123',
        user_id: 'anon-456',
        parent_message_id: 'msg-parent-123',
        content: 'I had a similar experience',
        thread_depth: 1
      };

      const mockInsert = jest.spyOn(supabase.from('group_messages'), 'insert')
        .mockResolvedValue({
          data: [threadMessage],
          error: null
        } as any);

      const result = await realTimeMessaging.sendThreadMessage(threadMessage);

      expect(mockInsert).toHaveBeenCalledWith(expect.objectContaining({
        parent_message_id: 'msg-parent-123',
        thread_depth: 1
      }));
      expect(result.id).toBeDefined();
    });

    it('should implement message expiration for privacy', async () => {
      const ephemeralMessage = {
        id: 'msg-ephemeral',
        group_id: 'group-123',
        user_id: 'anon-456',
        content: 'Sensitive information',
        expires_at: '2025-01-21T10:00:00Z' // 24 hours
      };

      const mockScheduleExpiration = jest.spyOn(realTimeMessaging, 'scheduleMessageExpiration')
        .mockResolvedValue({ scheduled: true, expirationJobId: 'job-123' });

      await realTimeMessaging.sendMessage(ephemeralMessage);

      expect(mockScheduleExpiration).toHaveBeenCalledWith(
        ephemeralMessage.id,
        ephemeralMessage.expires_at
      );

      // Test cleanup
      const expiredMessages = ['msg-ephemeral'];
      const mockDelete = jest.spyOn(supabase.from('group_messages'), 'delete')
        .mockReturnValue({
          in: jest.fn().mockResolvedValue({
            data: expiredMessages,
            error: null
          })
        } as any);

      await realTimeMessaging.cleanupExpiredMessages();

      expect(mockDelete).toHaveBeenCalled();
    });
  });

  describe('Crisis Intervention Protocols', () => {
    it('should identify crisis indicators and escalate appropriately', async () => {
      const crisisIndicators = {
        userId: 'anon-789',
        groupId: 'group-123',
        messageContent: 'Everything is falling apart, I cant take it anymore',
        behaviorPatterns: ['isolation', 'hopelessness', 'desperation'],
        riskLevel: 'high'
      };

      const interventionPlan = await crisisIntervention.assessAndCreatePlan(crisisIndicators);

      expect(interventionPlan.immediateActions).toContain('connect_crisis_counselor');
      expect(interventionPlan.timelineHours).toBeLessThanOrEqual(1);
      expect(interventionPlan.resourcesProvided).toContain('crisis_hotline');
      expect(interventionPlan.followUpRequired).toBe(true);
    });

    it('should connect users with crisis resources', async () => {
      const crisisUser = {
        userId: 'anon-789',
        location: 'US-Northeast',
        preferredContact: 'chat',
        immediateNeed: true
      };

      const crisisResources = await crisisIntervention.getLocalCrisisResources(crisisUser);

      expect(crisisResources).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            type: 'crisis_hotline',
            available24_7: true,
            contactMethods: expect.arrayContaining(['phone', 'chat'])
          })
        ])
      );
    });

    it('should maintain crisis intervention follow-up', async () => {
      const interventionId = 'int-123';
      const followUpSchedule = [
        { hours: 24, method: 'automated_check' },
        { hours: 72, method: 'counselor_contact' },
        { hours: 168, method: 'peer_follow_up' } // 1 week
      ];

      const mockSchedule = jest.spyOn(crisisIntervention, 'scheduleFollowUp')
        .mockResolvedValue({ scheduled: true, followUpJobs: followUpSchedule });

      await crisisIntervention.initializeFollowUp(interventionId, followUpSchedule);

      expect(mockSchedule).toHaveBeenCalledWith(interventionId, followUpSchedule);
    });
  });

  describe('Content Sharing and Resource Distribution', () => {
    it('should validate and share educational resources', async () => {
      const resource = {
        id: 'resource-123',
        title: 'Coping Strategies for Anxiety',
        type: 'educational_article',
        content_url: 'storage/resources/anxiety-coping.pdf',
        description: 'Evidence-based techniques for managing anxiety',
        tags: ['anxiety', 'coping', 'self-help'],
        group_id: 'group-123',
        shared_by: 'mod-456',
        approved: false
      };

      const mockInsert = jest.spyOn(supabase.from('shared_resources'), 'insert')
        .mockResolvedValue({
          data: [{ ...resource, approved: true }],
          error: null
        } as any);

      const result = await peerSupportManager.shareResource(resource);

      expect(mockInsert).toHaveBeenCalledWith(resource);
      expect(result.approved).toBe(true);
    });

    it('should track resource engagement and helpfulness', async () => {
      const engagement = {
        resourceId: 'resource-123',
        userId: 'anon-456',
        action: 'viewed',
        helpfulnessRating: 5,
        feedback: 'Very helpful strategies, used several techniques'
      };

      const mockInsert = jest.spyOn(supabase.from('resource_engagement'), 'insert')
        .mockResolvedValue({
          data: [engagement],
          error: null
        } as any);

      const result = await peerSupportManager.trackResourceEngagement(engagement);

      expect(mockInsert).toHaveBeenCalledWith(engagement);
      expect(result.helpfulnessRating).toBe(5);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle anonymous user session conflicts', async () => {
      const conflictingSession = {
        anonymous_id: 'anon-duplicate',
        display_name: 'Anonymous_Helper'
      };

      jest.spyOn(supabase.from('anonymous_users'), 'select')
        .mockResolvedValue({
          data: [{ anonymous_id: 'anon-duplicate' }],
          error: null
        } as any);

      const newSession = await anonymousUserManager.resolveSessionConflict(conflictingSession);

      expect(newSession.anonymous_id).not.toBe('anon-duplicate');
      expect(newSession.display_name).toMatch(/^Anonymous_Helper_\d+$/);
    });

    it('should handle group deletion and member notification', async () => {
      const groupId = 'group-to-delete';
      const groupMembers = [
        { user_id: 'anon-1', notification_preferences: { group_updates: true } },
        { user_id: 'anon-2', notification_preferences: { group_updates: false } }
      ];

      jest.spyOn(supabase.from('group_members'), 'select')
        .mockResolvedValue({
          data: groupMembers,
          error: null
        } as any);

      const mockNotify = jest.spyOn(realTimeMessaging, 'notifyUsers')
        .mockResolvedValue({ notified: 1, skipped: 1 });

      const result = await peerSupportManager.deleteGroup(groupId, 'Group disbanded by moderator');

      expect(mockNotify).toHaveBeenCalledWith(
        ['anon-1'], // Only users with notifications enabled
        expect.objectContaining({
          type: 'group_deleted',
          message: 'Group disbanded by moderator'
        })
      );
    });

    it('should handle message flood protection', async () => {
      const userId = 'anon-flood';
      const groupId = 'group-123';
      const rapidMessages = Array.from({ length: 10 }, (_, i) => ({
        user_id: userId,
        group_id: groupId,
        content: `Message ${i}`,
        timestamp: new Date(Date.now() + i * 100).toISOString() // 100ms apart
      }));

      const floodProtection = await groupModerationSystem.checkFloodProtection(
        userId,
        rapidMessages.length,
        1000 // 1 second window
      );

      expect(floodProtection.isFlooding).toBe(true);
      expect(floodProtection.action).toBe('rate_limit');
      expect(floodProtection.cooldownSeconds).toBeGreaterThan(0);
    });
  });
});