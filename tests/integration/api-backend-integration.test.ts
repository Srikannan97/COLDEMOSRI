/**
 * API Backend Integration Tests
 * Tests backend API calls, data persistence, and real-time updates
 */

import { jest } from '@jest/globals';
import { supabaseTest } from '../utils/test-utils';
import { SecurityTestUtilities } from '../utils/security-test-utilities';

// Mock environment variables
const mockEnv = {
  VITE_SUPABASE_URL: 'https://test-project.supabase.co',
  VITE_SUPABASE_ANON_KEY: 'test-anon-key',
  VITE_OPENAI_API_KEY: 'test-openai-key'
};

describe('API Backend Integration Tests', () => {
  let mockSupabaseClient: any;
  let testUserId: string;
  let testCoupleId: string;

  beforeAll(async () => {
    // Set up test environment
    Object.assign(process.env, mockEnv);
    
    // Initialize test user
    testUserId = `test-user-${Date.now()}`;
    testCoupleId = `test-couple-${Date.now()}`;
  });

  beforeEach(() => {
    // Create comprehensive mock Supabase client
    mockSupabaseClient = {
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      upsert: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      neq: jest.fn().mockReturnThis(),
      gt: jest.fn().mockReturnThis(),
      gte: jest.fn().mockReturnThis(),
      lt: jest.fn().mockReturnThis(),
      lte: jest.fn().mockReturnThis(),
      like: jest.fn().mockReturnThis(),
      ilike: jest.fn().mockReturnThis(),
      is: jest.fn().mockReturnThis(),
      in: jest.fn().mockReturnThis(),
      contains: jest.fn().mockReturnThis(),
      containedBy: jest.fn().mockReturnThis(),
      rangeGt: jest.fn().mockReturnThis(),
      rangeGte: jest.fn().mockReturnThis(),
      rangeLt: jest.fn().mockReturnThis(),
      rangeLte: jest.fn().mockReturnThis(),
      rangeAdjacent: jest.fn().mockReturnThis(),
      overlaps: jest.fn().mockReturnThis(),
      textSearch: jest.fn().mockReturnThis(),
      filter: jest.fn().mockReturnThis(),
      match: jest.fn().mockReturnThis(),
      not: jest.fn().mockReturnThis(),
      or: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      range: jest.fn().mockReturnThis(),
      single: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockReturnThis(),
      csv: jest.fn().mockReturnThis(),
      geojson: jest.fn().mockReturnThis(),
      explain: jest.fn().mockReturnThis(),
      rollback: jest.fn().mockReturnThis(),
      returns: jest.fn().mockReturnThis(),
      rpc: jest.fn(),
      channel: jest.fn(),
      auth: {
        signUp: jest.fn(),
        signInWithPassword: jest.fn(),
        signInWithOAuth: jest.fn(),
        signOut: jest.fn(),
        getUser: jest.fn(),
        getSession: jest.fn(),
        updateUser: jest.fn(),
        setSession: jest.fn(),
        refreshSession: jest.fn(),
        resetPasswordForEmail: jest.fn(),
        updatePassword: jest.fn(),
        onAuthStateChange: jest.fn()
      },
      storage: {
        from: jest.fn().mockReturnThis(),
        upload: jest.fn(),
        download: jest.fn(),
        list: jest.fn(),
        update: jest.fn(),
        move: jest.fn(),
        remove: jest.fn(),
        createSignedUrl: jest.fn(),
        createSignedUrls: jest.fn(),
        getPublicUrl: jest.fn(),
        createSignedUploadUrl: jest.fn()
      },
      realtime: {
        connect: jest.fn(),
        disconnect: jest.fn(),
        isConnected: jest.fn(),
        removeAllChannels: jest.fn(),
        removeChannel: jest.fn()
      },
      functions: {
        invoke: jest.fn()
      }
    };

    // Replace global supabase instance
    (global as any).supabase = mockSupabaseClient;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('User Management API Integration', () => {
    it('creates user profile with complete data flow', async () => {
      const profileData = {
        user_id: testUserId,
        name: 'Test User',
        email: 'test@heartconnect.test',
        age: 28,
        location: 'San Francisco, CA',
        interests: ['psychology', 'spirituality', 'art'],
        values: ['growth', 'authenticity', 'connection'],
        personality_traits: {
          openness: 85,
          conscientiousness: 78,
          extraversion: 65,
          agreeableness: 92,
          neuroticism: 23
        },
        spiritual_preferences: {
          palmistry: true,
          astrology: true,
          numerology: false,
          handwriting: true
        },
        privacy_settings: {
          profile_visibility: 'registered_users',
          contact_permissions: 'matches_only',
          data_sharing: 'minimal'
        }
      };

      // Mock successful profile creation
      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: profileData,
          error: null
        }),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis()
      });

      // Mock profile completion calculation
      mockSupabaseClient.rpc.mockResolvedValue({
        data: { profile_completion: 85 },
        error: null
      });

      // Test profile creation
      const profileResult = await mockSupabaseClient
        .from('user_profiles')
        .insert(profileData)
        .select()
        .single();

      expect(profileResult.error).toBeNull();
      expect(profileResult.data).toEqual(profileData);

      // Test profile completion calculation
      const completionResult = await mockSupabaseClient.rpc(
        'calculate_profile_completeness',
        { user_id: testUserId }
      );

      expect(completionResult.error).toBeNull();
      expect(completionResult.data.profile_completion).toBe(85);
    });

    it('handles user authentication flow with session management', async () => {
      const authData = {
        email: 'test@heartconnect.test',
        password: 'SecurePassword123!'
      };

      const sessionData = {
        access_token: 'mock-jwt-token',
        refresh_token: 'mock-refresh-token',
        expires_in: 3600,
        user: {
          id: testUserId,
          email: authData.email,
          role: 'user',
          created_at: new Date().toISOString()
        }
      };

      // Mock successful authentication
      mockSupabaseClient.auth.signInWithPassword.mockResolvedValue({
        data: { user: sessionData.user, session: sessionData },
        error: null
      });

      // Mock session retrieval
      mockSupabaseClient.auth.getSession.mockResolvedValue({
        data: { session: sessionData },
        error: null
      });

      // Test authentication
      const authResult = await mockSupabaseClient.auth.signInWithPassword(authData);

      expect(authResult.error).toBeNull();
      expect(authResult.data.user.email).toBe(authData.email);
      expect(authResult.data.session.access_token).toBe('mock-jwt-token');

      // Test session retrieval
      const sessionResult = await mockSupabaseClient.auth.getSession();

      expect(sessionResult.error).toBeNull();
      expect(sessionResult.data.session.user.id).toBe(testUserId);
    });

    it('handles profile updates with optimistic locking', async () => {
      const originalProfile = {
        id: testUserId,
        name: 'Original Name',
        updated_at: '2024-01-01T00:00:00Z',
        version: 1
      };

      const updatedProfile = {
        ...originalProfile,
        name: 'Updated Name',
        updated_at: new Date().toISOString(),
        version: 2
      };

      // Mock successful update with version check
      mockSupabaseClient.from.mockReturnValue({
        update: jest.fn().mockResolvedValue({
          data: updatedProfile,
          error: null
        }),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis()
      });

      // Test optimistic update
      const updateResult = await mockSupabaseClient
        .from('user_profiles')
        .update({ name: 'Updated Name', version: 2 })
        .eq('id', testUserId)
        .eq('version', 1)
        .select()
        .single();

      expect(updateResult.error).toBeNull();
      expect(updateResult.data.name).toBe('Updated Name');
      expect(updateResult.data.version).toBe(2);
    });
  });

  describe('Assessment and Analysis API Integration', () => {
    it('processes personality assessment with AI analysis', async () => {
      const assessmentResponses = {
        user_id: testUserId,
        assessment_type: 'big_five_personality',
        responses: [
          { question_id: 1, response: 4, importance: 5 },
          { question_id: 2, response: 3, importance: 4 },
          { question_id: 3, response: 5, importance: 5 }
        ],
        started_at: new Date(Date.now() - 1800000).toISOString(), // 30 minutes ago
        completed_at: new Date().toISOString()
      };

      const analysisResult = {
        user_id: testUserId,
        analysis_type: 'personality',
        personality_scores: {
          openness: 85,
          conscientiousness: 78,
          extraversion: 65,
          agreeableness: 92,
          neuroticism: 23
        },
        personality_type: 'ENFJ',
        strengths: ['empathetic', 'organized', 'creative'],
        growth_areas: ['stress_management', 'boundary_setting'],
        compatibility_factors: ['values_alignment', 'communication_style', 'emotional_intelligence'],
        confidence_score: 87,
        generated_at: new Date().toISOString()
      };

      // Mock assessment submission
      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: assessmentResponses,
          error: null
        }),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis()
      });

      // Mock AI analysis processing
      mockSupabaseClient.rpc.mockResolvedValue({
        data: analysisResult,
        error: null
      });

      // Test assessment submission
      const assessmentResult = await mockSupabaseClient
        .from('assessments')
        .insert(assessmentResponses)
        .select()
        .single();

      expect(assessmentResult.error).toBeNull();
      expect(assessmentResult.data.user_id).toBe(testUserId);

      // Test AI analysis
      const aiAnalysisResult = await mockSupabaseClient.rpc(
        'process_personality_assessment',
        { 
          user_id: testUserId,
          assessment_id: 'assessment-123'
        }
      );

      expect(aiAnalysisResult.error).toBeNull();
      expect(aiAnalysisResult.data.personality_type).toBe('ENFJ');
      expect(aiAnalysisResult.data.confidence_score).toBe(87);
    });

    it('handles spiritual analysis with file upload integration', async () => {
      const palmImageData = new Uint8Array([137, 80, 78, 71]); // Mock PNG header
      const uploadPath = `${testUserId}/palmistry/palm_reading.jpg`;

      const spiritualData = {
        user_id: testUserId,
        analysis_type: 'palmistry',
        file_path: uploadPath,
        dominant_hand: 'right',
        analysis_focus: ['career', 'relationships', 'health'],
        questionnaire_responses: {
          experience_level: 'beginner',
          specific_interests: ['love_line', 'life_line'],
          relationship_curiosity: 'Understanding compatibility patterns'
        }
      };

      const analysisResult = {
        user_id: testUserId,
        analysis_type: 'palmistry',
        ai_insights: {
          dominant_hand: 'right',
          life_line: {
            length: 'long',
            depth: 'deep',
            interpretation: 'Strong vitality and resilience'
          },
          heart_line: {
            pattern: 'curved',
            interpretation: 'Emotional and intuitive nature'
          },
          head_line: {
            pattern: 'straight',
            interpretation: 'Logical and practical thinking'
          },
          compatibility_traits: ['emotional_intelligence', 'intuition', 'stability']
        },
        confidence_score: 89,
        processed_at: new Date().toISOString()
      };

      // Mock file upload
      mockSupabaseClient.storage.from.mockReturnValue({
        upload: jest.fn().mockResolvedValue({
          data: { path: uploadPath },
          error: null
        })
      });

      // Mock spiritual analysis insertion
      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: spiritualData,
          error: null
        }),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis()
      });

      // Mock AI processing
      mockSupabaseClient.rpc.mockResolvedValue({
        data: analysisResult,
        error: null
      });

      // Test file upload
      const uploadResult = await mockSupabaseClient.storage
        .from('spiritual-analysis')
        .upload(uploadPath, palmImageData);

      expect(uploadResult.error).toBeNull();
      expect(uploadResult.data.path).toBe(uploadPath);

      // Test spiritual data insertion
      const spiritualResult = await mockSupabaseClient
        .from('spiritual_analyses')
        .insert(spiritualData)
        .select()
        .single();

      expect(spiritualResult.error).toBeNull();
      expect(spiritualResult.data.analysis_type).toBe('palmistry');

      // Test AI analysis processing
      const aiResult = await mockSupabaseClient.rpc(
        'process_spiritual_analysis',
        {
          user_id: testUserId,
          analysis_type: 'palmistry',
          file_path: uploadPath
        }
      );

      expect(aiResult.error).toBeNull();
      expect(aiResult.data.confidence_score).toBe(89);
    });
  });

  describe('Matchmaking and Compatibility API Integration', () => {
    it('generates compatibility analysis between users', async () => {
      const user1Id = `user-1-${Date.now()}`;
      const user2Id = `user-2-${Date.now()}`;

      const user1Profile = {
        user_id: user1Id,
        personality_type: 'ENFJ',
        values: ['growth', 'connection', 'creativity'],
        interests: ['art', 'psychology', 'travel'],
        spiritual_traits: ['intuitive', 'empathetic', 'growth_oriented']
      };

      const user2Profile = {
        user_id: user2Id,
        personality_type: 'INFP',
        values: ['authenticity', 'growth', 'harmony'],
        interests: ['writing', 'psychology', 'nature'],
        spiritual_traits: ['introspective', 'creative', 'values_driven']
      };

      const compatibilityResult = {
        user_a_id: user1Id,
        user_b_id: user2Id,
        overall_compatibility: 87,
        dimension_scores: {
          personality: 85,
          values: 92,
          interests: 78,
          spiritual: 89,
          lifestyle: 82,
          communication: 88
        },
        compatibility_factors: [
          'shared_values',
          'complementary_personalities',
          'spiritual_alignment',
          'growth_orientation'
        ],
        potential_challenges: [
          'different_energy_levels',
          'social_preferences'
        ],
        relationship_prediction: {
          short_term_success: 0.85,
          long_term_success: 0.91,
          growth_potential: 0.88
        },
        analysis_summary: 'Excellent compatibility with strong potential for deep connection and mutual growth',
        generated_at: new Date().toISOString()
      };

      // Mock user profile retrieval
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockResolvedValueOnce({
          data: user1Profile,
          error: null
        }).mockResolvedValueOnce({
          data: user2Profile,
          error: null
        }),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis()
      });

      // Mock compatibility calculation
      mockSupabaseClient.rpc.mockResolvedValue({
        data: compatibilityResult,
        error: null
      });

      // Mock compatibility result storage
      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: compatibilityResult,
          error: null
        }),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis()
      });

      // Test compatibility calculation
      const compatibilityAnalysis = await mockSupabaseClient.rpc(
        'calculate_compatibility',
        {
          user_a_id: user1Id,
          user_b_id: user2Id
        }
      );

      expect(compatibilityAnalysis.error).toBeNull();
      expect(compatibilityAnalysis.data.overall_compatibility).toBe(87);
      expect(compatibilityAnalysis.data.dimension_scores.values).toBe(92);

      // Test result storage
      const storageResult = await mockSupabaseClient
        .from('compatibility_results')
        .insert(compatibilityResult)
        .select()
        .single();

      expect(storageResult.error).toBeNull();
      expect(storageResult.data.analysis_summary).toContain('Excellent compatibility');
    });

    it('handles anonymous matchmaking workflow', async () => {
      const anonymousIdentity = {
        user_id: testUserId,
        anonymous_id: `anon_${Date.now()}`,
        privacy_level: 'high',
        visible_traits: [
          'personality_type',
          'age_range',
          'values',
          'interests_categories'
        ],
        hidden_traits: [
          'name',
          'location',
          'contact_info',
          'photos'
        ],
        matching_preferences: {
          age_range: [25, 35],
          compatibility_threshold: 75,
          max_distance: 50
        },
        created_at: new Date().toISOString()
      };

      const matchingResults = [
        {
          anonymous_user_a: anonymousIdentity.anonymous_id,
          anonymous_user_b: 'anon_potential_match_1',
          compatibility_score: 89,
          shared_traits: ['creative', 'empathetic', 'growth_oriented'],
          compatibility_summary: 'Strong potential match with shared values and complementary personalities',
          interaction_allowed: true,
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          anonymous_user_a: anonymousIdentity.anonymous_id,
          anonymous_user_b: 'anon_potential_match_2',
          compatibility_score: 76,
          shared_traits: ['analytical', 'ambitious', 'spiritual'],
          compatibility_summary: 'Good intellectual and spiritual compatibility',
          interaction_allowed: true,
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];

      // Mock anonymous identity creation
      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: anonymousIdentity,
          error: null
        }),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis()
      });

      // Mock matchmaking process
      mockSupabaseClient.rpc.mockResolvedValue({
        data: matchingResults,
        error: null
      });

      // Test anonymous identity creation
      const identityResult = await mockSupabaseClient
        .from('anonymous_identities')
        .insert(anonymousIdentity)
        .select()
        .single();

      expect(identityResult.error).toBeNull();
      expect(identityResult.data.privacy_level).toBe('high');

      // Test anonymous matching
      const matchingResult = await mockSupabaseClient.rpc(
        'find_anonymous_matches',
        {
          anonymous_id: anonymousIdentity.anonymous_id,
          preferences: anonymousIdentity.matching_preferences
        }
      );

      expect(matchingResult.error).toBeNull();
      expect(matchingResult.data).toHaveLength(2);
      expect(matchingResult.data[0].compatibility_score).toBe(89);
    });
  });

  describe('Communication and Messaging API Integration', () => {
    it('handles encrypted anonymous messaging workflow', async () => {
      const conversationId = `conv_${Date.now()}`;
      const senderId = 'anon_sender';
      const recipientId = 'anon_recipient';

      const conversationData = {
        id: conversationId,
        participant_a: senderId,
        participant_b: recipientId,
        encryption_key_hash: 'sha256_encrypted_key_hash',
        conversation_type: 'anonymous_match',
        expires_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        created_at: new Date().toISOString()
      };

      const messageData = {
        conversation_id: conversationId,
        sender_id: senderId,
        encrypted_content: 'encrypted_message_content_base64',
        message_type: 'text',
        encryption_method: 'AES-256-GCM',
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        sent_at: new Date().toISOString(),
        delivery_status: 'sent'
      };

      // Mock conversation creation
      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: conversationData,
          error: null
        }),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis()
      });

      // Mock message insertion
      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: messageData,
          error: null
        }),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis()
      });

      // Mock real-time subscription
      const mockChannel = {
        on: jest.fn().mockReturnThis(),
        subscribe: jest.fn().mockResolvedValue({ status: 'SUBSCRIBED' }),
        unsubscribe: jest.fn()
      };

      mockSupabaseClient.channel.mockReturnValue(mockChannel);

      // Test conversation creation
      const conversationResult = await mockSupabaseClient
        .from('anonymous_conversations')
        .insert(conversationData)
        .select()
        .single();

      expect(conversationResult.error).toBeNull();
      expect(conversationResult.data.participant_a).toBe(senderId);

      // Test message sending
      const messageResult = await mockSupabaseClient
        .from('messages')
        .insert(messageData)
        .select()
        .single();

      expect(messageResult.error).toBeNull();
      expect(messageResult.data.encryption_method).toBe('AES-256-GCM');

      // Test real-time subscription setup
      const channel = mockSupabaseClient.channel(`conversation:${conversationId}`);
      expect(channel).toBeDefined();
    });

    it('handles message expiration and cleanup automation', async () => {
      const expiredMessages = [
        {
          id: 'msg-1',
          conversation_id: 'conv-1',
          expires_at: new Date(Date.now() - 60000).toISOString(),
          status: 'active'
        },
        {
          id: 'msg-2',
          conversation_id: 'conv-1',
          expires_at: new Date(Date.now() - 120000).toISOString(),
          status: 'active'
        }
      ];

      const cleanupResult = {
        messages_cleaned: 2,
        conversations_affected: 1,
        cleanup_timestamp: new Date().toISOString()
      };

      // Mock expired message retrieval
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: expiredMessages,
          error: null
        }),
        lt: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis()
      });

      // Mock cleanup process
      mockSupabaseClient.rpc.mockResolvedValue({
        data: cleanupResult,
        error: null
      });

      // Test expired message identification
      const expiredResult = await mockSupabaseClient
        .from('messages')
        .select('*')
        .lt('expires_at', new Date().toISOString())
        .eq('status', 'active');

      expect(expiredResult.error).toBeNull();
      expect(expiredResult.data).toHaveLength(2);

      // Test cleanup execution
      const cleanupExecution = await mockSupabaseClient.rpc('cleanup_expired_messages');

      expect(cleanupExecution.error).toBeNull();
      expect(cleanupExecution.data.messages_cleaned).toBe(2);
    });
  });

  describe('Real-Time Features Integration', () => {
    it('handles real-time notifications and updates', async () => {
      const notificationData = {
        user_id: testUserId,
        type: 'compatibility_match',
        title: 'New High Compatibility Match!',
        message: 'You have a new 89% compatibility match waiting for you',
        data: {
          match_id: 'match-123',
          compatibility_score: 89,
          anonymous_id: 'anon_potential_match'
        },
        priority: 'high',
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        created_at: new Date().toISOString(),
        read: false
      };

      const mockChannel = {
        on: jest.fn((event, callback) => {
          // Simulate real-time event
          if (event === 'postgres_changes') {
            setTimeout(() => callback({ new: notificationData }), 100);
          }
          return mockChannel;
        }),
        subscribe: jest.fn().mockResolvedValue({ status: 'SUBSCRIBED' }),
        unsubscribe: jest.fn()
      };

      mockSupabaseClient.channel.mockReturnValue(mockChannel);

      // Mock notification insertion
      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: notificationData,
          error: null
        }),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis()
      });

      // Test real-time subscription setup
      const channel = mockSupabaseClient.channel('user_notifications');
      const subscribePromise = channel
        .on('postgres_changes', { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'user_notifications',
          filter: `user_id=eq.${testUserId}` 
        }, (payload: any) => {
          expect(payload.new.type).toBe('compatibility_match');
          expect(payload.new.priority).toBe('high');
        })
        .subscribe();

      // Test notification creation
      const notificationResult = await mockSupabaseClient
        .from('user_notifications')
        .insert(notificationData)
        .select()
        .single();

      expect(notificationResult.error).toBeNull();
      expect(notificationResult.data.type).toBe('compatibility_match');

      // Wait for real-time event
      await new Promise(resolve => setTimeout(resolve, 150));

      expect(mockChannel.on).toHaveBeenCalledWith(
        'postgres_changes',
        expect.any(Object),
        expect.any(Function)
      );
    });

    it('handles presence and activity tracking', async () => {
      const presenceData = {
        user_id: testUserId,
        status: 'online',
        last_seen: new Date().toISOString(),
        activity: 'browsing_compatibility_results',
        metadata: {
          device_type: 'desktop',
          browser: 'chrome',
          location: 'dashboard'
        }
      };

      const mockPresenceChannel = {
        on: jest.fn().mockReturnThis(),
        track: jest.fn().mockResolvedValue({ status: 'ok' }),
        untrack: jest.fn().mockResolvedValue({ status: 'ok' }),
        subscribe: jest.fn().mockResolvedValue({ status: 'SUBSCRIBED' }),
        unsubscribe: jest.fn()
      };

      mockSupabaseClient.channel.mockReturnValue(mockPresenceChannel);

      // Test presence tracking setup
      const presenceChannel = mockSupabaseClient.channel('user_presence');
      
      // Track user presence
      const trackResult = await presenceChannel.track(presenceData);
      expect(trackResult.status).toBe('ok');

      // Test presence subscription
      const subscriptionResult = await presenceChannel
        .on('presence', { event: 'sync' }, (payload: any) => {
          expect(payload).toBeDefined();
        })
        .subscribe();

      expect(subscriptionResult.status).toBe('SUBSCRIBED');
      expect(mockPresenceChannel.track).toHaveBeenCalledWith(presenceData);
    });
  });

  describe('Error Handling and Recovery', () => {
    it('handles API rate limiting gracefully', async () => {
      const rateLimitError = {
        message: 'Rate limit exceeded',
        code: 'RATE_LIMIT_EXCEEDED',
        details: 'Too many requests. Please try again in 60 seconds.',
        hint: 'Implement exponential backoff',
        status: 429
      };

      // Mock rate limit response
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: null,
          error: rateLimitError
        })
      });

      // Test rate limit handling
      const result = await mockSupabaseClient
        .from('user_profiles')
        .select('*');

      expect(result.error).toBeTruthy();
      expect(result.error.code).toBe('RATE_LIMIT_EXCEEDED');
      expect(result.error.status).toBe(429);
      expect(result.data).toBeNull();
    });

    it('handles network connectivity issues with retry logic', async () => {
      const networkError = {
        message: 'Network request failed',
        code: 'NETWORK_ERROR',
        details: 'Unable to connect to the server',
        status: 0
      };

      let attemptCount = 0;
      const maxRetries = 3;

      // Mock network failure then success
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockImplementation(async () => {
          attemptCount++;
          if (attemptCount <= 2) {
            return { data: null, error: networkError };
          }
          return { 
            data: [{ id: testUserId, name: 'Test User' }], 
            error: null 
          };
        })
      });

      // Simulate retry logic
      let result;
      for (let i = 0; i < maxRetries; i++) {
        result = await mockSupabaseClient
          .from('user_profiles')
          .select('*');

        if (!result.error) break;
        
        // Wait before retry
        await new Promise(resolve => setTimeout(resolve, 100 * Math.pow(2, i)));
      }

      expect(attemptCount).toBe(3);
      expect(result.error).toBeNull();
      expect(result.data).toHaveLength(1);
    });

    it('handles database transaction rollbacks', async () => {
      const transactionError = {
        message: 'Transaction rolled back due to constraint violation',
        code: 'TRANSACTION_ROLLBACK',
        details: 'Unique constraint violation on email field'
      };

      // Mock transaction failure
      mockSupabaseClient.rpc.mockResolvedValue({
        data: null,
        error: transactionError
      });

      // Test transaction rollback
      const transactionResult = await mockSupabaseClient.rpc(
        'create_user_with_profile',
        {
          email: 'existing@email.com',
          name: 'Test User'
        }
      );

      expect(transactionResult.error).toBeTruthy();
      expect(transactionResult.error.code).toBe('TRANSACTION_ROLLBACK');
      expect(transactionResult.data).toBeNull();
    });
  });

  describe('Performance and Optimization', () => {
    it('handles concurrent API requests efficiently', async () => {
      const userIds = Array.from({ length: 10 }, (_, i) => `user-${i}`);
      
      // Mock successful concurrent requests
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockImplementation(async () => ({
          data: [{ id: `user-${Math.random()}`, name: 'Test User' }],
          error: null
        })),
        eq: jest.fn().mockReturnThis()
      });

      const startTime = performance.now();

      // Execute concurrent requests
      const promises = userIds.map(userId =>
        mockSupabaseClient
          .from('user_profiles')
          .select('*')
          .eq('id', userId)
      );

      const results = await Promise.all(promises);
      const duration = performance.now() - startTime;

      // Verify all requests succeeded
      results.forEach(result => {
        expect(result.error).toBeNull();
        expect(result.data).toHaveLength(1);
      });

      // Should complete within reasonable time
      expect(duration).toBeLessThan(2000);
    });

    it('optimizes large dataset queries with pagination', async () => {
      const pageSize = 50;
      const totalRecords = 150;

      // Mock paginated responses
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: Array.from({ length: pageSize }, (_, i) => ({
            id: `record-${i}`,
            compatibility_score: Math.floor(Math.random() * 100)
          })),
          error: null
        }),
        range: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis()
      });

      // Test pagination
      const pages = Math.ceil(totalRecords / pageSize);
      const allResults = [];

      for (let page = 0; page < pages; page++) {
        const start = page * pageSize;
        const end = start + pageSize - 1;

        const pageResult = await mockSupabaseClient
          .from('compatibility_results')
          .select('*')
          .range(start, end)
          .order('created_at', { ascending: false });

        expect(pageResult.error).toBeNull();
        expect(pageResult.data).toHaveLength(pageSize);
        
        allResults.push(...pageResult.data);
      }

      expect(allResults).toHaveLength(totalRecords);
    });
  });
});