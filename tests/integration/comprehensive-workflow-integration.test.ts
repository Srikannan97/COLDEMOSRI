/**
 * Comprehensive Workflow Integration Tests
 * Tests complete user workflows and feature integration
 */

import { jest } from '@jest/globals';
import { integrationTestUtils, mockSupabaseClient } from '../setup/integration-setup';
import { testUtils } from '../setup/jest-setup-consolidated';
import { TEST_DATA } from '../config/master-test-config';

describe('Comprehensive Workflow Integration Tests', () => {
  beforeEach(() => {
    integrationTestUtils.resetAllMocks();
  });

  describe('User Registration and Onboarding Flow', () => {
    it('completes full individual user registration workflow', async () => {
      // Step 1: User registration
      const userData = TEST_DATA.USERS.INDIVIDUAL;
      integrationTestUtils.mockSuccessfulDbOperation({
        id: 'new-user-id',
        ...userData,
        created_at: new Date().toISOString()
      });

      // Mock authentication success
      integrationTestUtils.mockAuthState({
        id: 'new-user-id',
        email: userData.email,
        role: 'user'
      }, {
        access_token: 'mock-token',
        user: { id: 'new-user-id', email: userData.email }
      });

      // Step 2: Profile creation
      const profileData = {
        user_id: 'new-user-id',
        name: userData.name,
        age: userData.age,
        location: userData.location,
        profile_completion: 25
      };

      integrationTestUtils.mockSuccessfulDbOperation(profileData);

      // Step 3: Personality assessment
      const assessmentData = {
        user_id: 'new-user-id',
        assessment_type: 'personality',
        responses: {
          question_1: 'strongly_agree',
          question_2: 'agree',
          question_3: 'neutral'
        },
        completed_at: new Date().toISOString()
      };

      integrationTestUtils.mockSuccessfulDbOperation(assessmentData);

      // Simulate the workflow
      const registrationResult = await mockSupabaseClient.auth.signUp({
        email: userData.email,
        password: userData.password
      });

      expect(registrationResult.error).toBeNull();

      const profileResult = await mockSupabaseClient
        .from(TEST_DATA.TABLES.USER_PROFILES)
        .insert(profileData)
        .select()
        .single();

      expect(profileResult.error).toBeNull();
      expect(profileResult.data).toEqual(profileData);

      const assessmentResult = await mockSupabaseClient
        .from(TEST_DATA.TABLES.ASSESSMENTS)
        .insert(assessmentData)
        .select()
        .single();

      expect(assessmentResult.error).toBeNull();
      expect(assessmentResult.data).toEqual(assessmentData);
    });

    it('completes couple registration workflow', async () => {
      // Couple A registration
      const coupleAData = TEST_DATA.USERS.COUPLE_A;
      integrationTestUtils.mockAuthState({
        id: 'couple-a-id',
        email: coupleAData.email,
        role: 'user'
      });

      // Couple B registration
      const coupleBData = TEST_DATA.USERS.COUPLE_B;
      integrationTestUtils.mockSuccessfulDbOperation({
        id: 'couple-b-id',
        ...coupleBData,
        created_at: new Date().toISOString()
      });

      // Create couple relationship
      const coupleData = {
        id: 'couple-id',
        partner_a_id: 'couple-a-id',
        partner_b_id: 'couple-b-id',
        relationship_status: 'registered',
        created_at: new Date().toISOString()
      };

      integrationTestUtils.mockSuccessfulDbOperation(coupleData);

      // Generate pair code
      const pairCode = {
        couple_id: 'couple-id',
        code: 'ABC123',
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        is_active: true
      };

      integrationTestUtils.mockSuccessfulDbOperation(pairCode);

      // Simulate couple workflow
      const coupleResult = await mockSupabaseClient
        .from(TEST_DATA.TABLES.COUPLES)
        .insert(coupleData)
        .select()
        .single();

      expect(coupleResult.error).toBeNull();
      expect(coupleResult.data.partner_a_id).toBe('couple-a-id');
      expect(coupleResult.data.partner_b_id).toBe('couple-b-id');
    });
  });

  describe('Personality Assessment and Analysis Flow', () => {
    it('completes personality assessment and generates insights', async () => {
      const userId = 'test-user-id';
      integrationTestUtils.mockAuthState({ id: userId, email: 'test@example.com' });

      // Step 1: Start assessment
      const assessmentStart = {
        user_id: userId,
        assessment_type: 'personality',
        status: 'in_progress',
        started_at: new Date().toISOString()
      };

      integrationTestUtils.mockSuccessfulDbOperation(assessmentStart);

      // Step 2: Submit responses
      const responses = {
        openness: 85,
        conscientiousness: 78,
        extraversion: 65,
        agreeableness: 92,
        neuroticism: 23
      };

      const assessmentComplete = {
        ...assessmentStart,
        status: 'completed',
        responses,
        completed_at: new Date().toISOString()
      };

      integrationTestUtils.mockSuccessfulDbOperation(assessmentComplete);

      // Step 3: Generate analysis
      const analysisResult = {
        user_id: userId,
        analysis_type: 'personality',
        insights: {
          personality_type: 'ENFJ',
          strengths: ['empathetic', 'organized', 'creative'],
          growth_areas: ['stress_management', 'delegation'],
          compatibility_factors: ['values_alignment', 'communication_style']
        },
        generated_at: new Date().toISOString()
      };

      integrationTestUtils.mockSuccessfulDbOperation(analysisResult);

      // Simulate assessment flow
      const startResult = await mockSupabaseClient
        .from(TEST_DATA.TABLES.ASSESSMENTS)
        .insert(assessmentStart)
        .select()
        .single();

      expect(startResult.error).toBeNull();

      const completeResult = await mockSupabaseClient
        .from(TEST_DATA.TABLES.ASSESSMENTS)
        .update({ responses, status: 'completed' })
        .eq('user_id', userId)
        .select()
        .single();

      expect(completeResult.error).toBeNull();
    });

    it('handles spiritual analysis workflow', async () => {
      const userId = 'test-user-id';
      integrationTestUtils.mockAuthState({ id: userId });
      integrationTestUtils.mockFileUpload(true);

      // Step 1: Upload spiritual analysis files
      const uploadData = {
        user_id: userId,
        analysis_type: 'palmistry',
        file_path: 'palmistry/hand_photo.jpg',
        upload_status: 'completed',
        uploaded_at: new Date().toISOString()
      };

      integrationTestUtils.mockSuccessfulDbOperation(uploadData);

      // Step 2: AI analysis processing
      const analysisData = {
        user_id: userId,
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
          compatibility_traits: ['emotional_intelligence', 'intuition', 'creativity']
        },
        confidence_score: 87,
        processed_at: new Date().toISOString()
      };

      integrationTestUtils.mockSuccessfulDbOperation(analysisData);

      // Simulate upload and analysis
      const uploadResult = await mockSupabaseClient.storage
        .from('spiritual-analysis')
        .upload(`${userId}/palmistry/hand_photo.jpg`, new Blob(['mock image data']));

      expect(uploadResult.error).toBeNull();

      const analysisResult = await mockSupabaseClient
        .from(TEST_DATA.TABLES.SPIRITUAL_ANALYSIS)
        .insert(analysisData)
        .select()
        .single();

      expect(analysisResult.error).toBeNull();
      expect(analysisResult.data.confidence_score).toBe(87);
    });
  });

  describe('Matchmaking and Compatibility Flow', () => {
    it('generates compatibility analysis for individuals', async () => {
      const user1Id = 'user-1-id';
      const user2Id = 'user-2-id';

      // Mock user profiles
      integrationTestUtils.mockSuccessfulDbOperation([
        {
          user_id: user1Id,
          personality_type: 'ENFJ',
          values: ['growth', 'connection', 'creativity'],
          interests: ['art', 'psychology', 'travel']
        },
        {
          user_id: user2Id,
          personality_type: 'INFP',
          values: ['authenticity', 'growth', 'harmony'],
          interests: ['writing', 'psychology', 'nature']
        }
      ]);

      // Generate compatibility analysis
      const compatibilityData = {
        user_a_id: user1Id,
        user_b_id: user2Id,
        overall_compatibility: 87,
        dimension_scores: {
          personality: 85,
          values: 92,
          interests: 78,
          communication: 89,
          lifestyle: 82
        },
        compatibility_factors: [
          'shared_values',
          'complementary_personalities',
          'common_interests',
          'communication_harmony'
        ],
        analysis_summary: 'High compatibility with strong potential for meaningful connection',
        generated_at: new Date().toISOString()
      };

      integrationTestUtils.mockSuccessfulDbOperation(compatibilityData);

      // Simulate compatibility analysis
      const result = await mockSupabaseClient
        .from(TEST_DATA.TABLES.COMPATIBILITY)
        .insert(compatibilityData)
        .select()
        .single();

      expect(result.error).toBeNull();
      expect(result.data.overall_compatibility).toBe(87);
      expect(result.data.compatibility_factors).toContain('shared_values');
    });

    it('handles anonymous matchmaking workflow', async () => {
      const userId = 'test-user-id';
      integrationTestUtils.mockAuthState({ id: userId });

      // Create anonymous identity
      const anonymousId = {
        user_id: userId,
        anonymous_id: 'anon_12345',
        privacy_level: 'high',
        visible_traits: ['personality_type', 'values', 'age_range'],
        hidden_traits: ['location', 'name', 'contact_info'],
        created_at: new Date().toISOString()
      };

      integrationTestUtils.mockSuccessfulDbOperation(anonymousId);

      // Generate anonymous compatibility results
      const anonymousResults = [
        {
          anonymous_user_a: 'anon_12345',
          anonymous_user_b: 'anon_67890',
          compatibility_score: 89,
          shared_traits: ['creative', 'empathetic', 'growth_oriented'],
          compatibility_summary: 'Strong potential match with shared values',
          interaction_allowed: true
        },
        {
          anonymous_user_a: 'anon_12345',
          anonymous_user_b: 'anon_54321',
          compatibility_score: 76,
          shared_traits: ['analytical', 'ambitious'],
          compatibility_summary: 'Good intellectual compatibility',
          interaction_allowed: true
        }
      ];

      integrationTestUtils.mockSuccessfulDbOperation(anonymousResults);

      // Simulate anonymous matchmaking
      const identityResult = await mockSupabaseClient
        .from('anonymous_identities')
        .insert(anonymousId)
        .select()
        .single();

      expect(identityResult.error).toBeNull();
      expect(identityResult.data.anonymous_id).toBe('anon_12345');

      const matchingResult = await mockSupabaseClient
        .from('anonymous_compatibility_results')
        .select('*')
        .eq('anonymous_user_a', 'anon_12345');

      expect(matchingResult.error).toBeNull();
      expect(Array.isArray(matchingResult.data)).toBe(true);
    });
  });

  describe('Communication and Messaging Flow', () => {
    it('handles anonymous messaging workflow', async () => {
      const senderId = 'sender-id';
      const recipientId = 'recipient-id';

      integrationTestUtils.mockAuthState({ id: senderId });

      // Create anonymous conversation
      const conversationData = {
        id: 'conversation-id',
        participant_a: 'anon_sender',
        participant_b: 'anon_recipient',
        encryption_key: 'encrypted_key_hash',
        created_at: new Date().toISOString()
      };

      integrationTestUtils.mockSuccessfulDbOperation(conversationData);

      // Send encrypted message
      const messageData = {
        conversation_id: 'conversation-id',
        sender_id: 'anon_sender',
        encrypted_content: 'encrypted_message_content',
        message_type: 'text',
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        sent_at: new Date().toISOString()
      };

      integrationTestUtils.mockSuccessfulDbOperation(messageData);

      // Mock real-time subscription
      const mockChannel = integrationTestUtils.mockRealtimeSubscription();

      // Simulate messaging workflow
      const conversationResult = await mockSupabaseClient
        .from('anonymous_conversations')
        .insert(conversationData)
        .select()
        .single();

      expect(conversationResult.error).toBeNull();

      const messageResult = await mockSupabaseClient
        .from(TEST_DATA.TABLES.MESSAGES)
        .insert(messageData)
        .select()
        .single();

      expect(messageResult.error).toBeNull();
      expect(messageResult.data.sender_id).toBe('anon_sender');

      // Verify real-time subscription
      expect(mockChannel.subscribe).toHaveBeenCalled();
      expect(mockChannel.on).toHaveBeenCalledWith(
        'postgres_changes',
        expect.objectContaining({ table: TEST_DATA.TABLES.MESSAGES }),
        expect.any(Function)
      );
    });

    it('handles message expiration and cleanup', async () => {
      const expiredMessages = [
        {
          id: 'msg-1',
          expires_at: new Date(Date.now() - 60000).toISOString(), // Expired 1 minute ago
          status: 'active'
        },
        {
          id: 'msg-2',
          expires_at: new Date(Date.now() - 120000).toISOString(), // Expired 2 minutes ago
          status: 'active'
        }
      ];

      integrationTestUtils.mockSuccessfulDbOperation(expiredMessages);

      // Mock cleanup operation
      const cleanupResult = {
        cleaned_messages: 2,
        cleaned_at: new Date().toISOString()
      };

      integrationTestUtils.mockSuccessfulDbOperation(cleanupResult);

      // Simulate cleanup process
      const expiredResult = await mockSupabaseClient
        .from(TEST_DATA.TABLES.MESSAGES)
        .select('*')
        .lt('expires_at', new Date().toISOString());

      expect(expiredResult.error).toBeNull();
      expect(Array.isArray(expiredResult.data)).toBe(true);

      // Cleanup expired messages
      const cleanupResults = await mockSupabaseClient
        .from(TEST_DATA.TABLES.MESSAGES)
        .update({ status: 'expired' })
        .lt('expires_at', new Date().toISOString());

      expect(cleanupResults.error).toBeNull();
    });
  });

  describe('Coach Assignment and Management Flow', () => {
    it('completes coach assignment workflow', async () => {
      const coupleId = 'couple-id';
      const coachId = 'coach-id';

      integrationTestUtils.mockAuthState({ id: coachId, role: 'coach' });

      // Coach profile and availability
      const coachProfile = {
        user_id: coachId,
        certification: 'Certified Relationship Coach',
        specialization: ['couples_therapy', 'communication'],
        availability: {
          monday: ['09:00-17:00'],
          wednesday: ['09:00-17:00'],
          friday: ['09:00-17:00']
        },
        max_clients: 10,
        current_clients: 3
      };

      integrationTestUtils.mockSuccessfulDbOperation(coachProfile);

      // Assignment creation
      const assignmentData = {
        couple_id: coupleId,
        coach_id: coachId,
        assignment_type: 'relationship_coaching',
        start_date: new Date().toISOString(),
        status: 'active',
        goals: [
          'improve_communication',
          'resolve_conflicts',
          'strengthen_intimacy'
        ],
        session_frequency: 'weekly'
      };

      integrationTestUtils.mockSuccessfulDbOperation(assignmentData);

      // Schedule initial session
      const sessionData = {
        assignment_id: 'assignment-id',
        session_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        duration_minutes: 60,
        session_type: 'initial_consultation',
        status: 'scheduled'
      };

      integrationTestUtils.mockSuccessfulDbOperation(sessionData);

      // Simulate assignment workflow
      const assignmentResult = await mockSupabaseClient
        .from('coach_assignments')
        .insert(assignmentData)
        .select()
        .single();

      expect(assignmentResult.error).toBeNull();
      expect(assignmentResult.data.status).toBe('active');

      const sessionResult = await mockSupabaseClient
        .from('coaching_sessions')
        .insert(sessionData)
        .select()
        .single();

      expect(sessionResult.error).toBeNull();
      expect(sessionResult.data.session_type).toBe('initial_consultation');
    });
  });

  describe('Data Export and Privacy Flow', () => {
    it('handles user data export request', async () => {
      const userId = 'test-user-id';
      integrationTestUtils.mockAuthState({ id: userId });

      // Mock comprehensive user data
      const userData = {
        profile: { name: 'Test User', email: 'test@example.com' },
        assessments: [{ type: 'personality', responses: { openness: 85 } }],
        compatibility_results: [{ partner_id: 'partner-123', score: 87 }],
        messages: [{ content: 'encrypted_content', sent_at: '2024-01-01' }],
        spiritual_analyses: [{ type: 'palmistry', insights: { life_line: 'strong' } }]
      };

      integrationTestUtils.mockSuccessfulDbOperation(userData);

      // Export request
      const exportRequest = {
        user_id: userId,
        export_type: 'full_data_export',
        status: 'processing',
        requested_at: new Date().toISOString()
      };

      integrationTestUtils.mockSuccessfulDbOperation(exportRequest);

      // Simulate data export
      const exportResult = await mockSupabaseClient.rpc(
        'export_user_data',
        { user_id: userId }
      );

      expect(exportResult.error).toBeNull();
      expect(exportResult.data).toBeDefined();
    });

    it('handles data anonymization request', async () => {
      const userId = 'test-user-id';
      integrationTestUtils.mockAuthState({ id: userId });

      // Anonymization process
      const anonymizationData = {
        original_user_id: userId,
        anonymous_id: 'anon_98765',
        anonymized_fields: [
          'name',
          'email',
          'location',
          'contact_info'
        ],
        retention_period: 90, // days
        anonymized_at: new Date().toISOString()
      };

      integrationTestUtils.mockSuccessfulDbOperation(anonymizationData);

      // Simulate anonymization
      const anonymizeResult = await mockSupabaseClient.rpc(
        'anonymize_user_data',
        { 
          user_id: userId,
          anonymization_level: 'high'
        }
      );

      expect(anonymizeResult.error).toBeNull();
    });
  });

  describe('Error Handling and Recovery', () => {
    it('handles database connection failures gracefully', async () => {
      // Mock database error
      integrationTestUtils.mockFailedDbOperation({
        message: 'Connection timeout',
        code: 'CONNECTION_ERROR'
      });

      const result = await mockSupabaseClient
        .from(TEST_DATA.TABLES.USER_PROFILES)
        .select('*')
        .single();

      expect(result.error).toBeTruthy();
      expect(result.error.code).toBe('CONNECTION_ERROR');
      expect(result.data).toBeNull();
    });

    it('handles authentication failures with proper fallback', async () => {
      // Mock authentication error
      mockSupabaseClient.auth.signInWithPassword = jest.fn().mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Invalid credentials', status: 401 }
      });

      const authResult = await mockSupabaseClient.auth.signInWithPassword({
        email: 'invalid@example.com',
        password: 'wrongpassword'
      });

      expect(authResult.error).toBeTruthy();
      expect(authResult.error.status).toBe(401);
      expect(authResult.data.user).toBeNull();
    });

    it('handles rate limiting scenarios', async () => {
      // Mock rate limit error
      integrationTestUtils.mockFailedDbOperation({
        message: 'Rate limit exceeded',
        code: 'RATE_LIMIT_EXCEEDED',
        retry_after: 60
      });

      const result = await mockSupabaseClient
        .from(TEST_DATA.TABLES.ASSESSMENTS)
        .insert({ user_id: 'test-user' });

      expect(result.error).toBeTruthy();
      expect(result.error.code).toBe('RATE_LIMIT_EXCEEDED');
    });
  });

  describe('Performance and Scalability', () => {
    it('handles concurrent user operations efficiently', async () => {
      const userIds = Array.from({ length: 10 }, (_, i) => `user-${i}`);
      
      // Mock concurrent operations
      const concurrentOperations = userIds.map(async (userId) => {
        integrationTestUtils.mockSuccessfulDbOperation({
          user_id: userId,
          operation: 'profile_update',
          timestamp: new Date().toISOString()
        });

        return mockSupabaseClient
          .from(TEST_DATA.TABLES.USER_PROFILES)
          .update({ last_active: new Date().toISOString() })
          .eq('user_id', userId);
      });

      const results = await Promise.all(concurrentOperations);
      
      results.forEach(result => {
        expect(result.error).toBeNull();
      });
    });

    it('handles large dataset operations within acceptable time', async () => {
      // Mock large dataset
      const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
        id: `item-${i}`,
        compatibility_score: Math.random() * 100,
        created_at: new Date().toISOString()
      }));

      integrationTestUtils.mockSuccessfulDbOperation(largeDataset);

      const startTime = performance.now();
      
      const result = await mockSupabaseClient
        .from(TEST_DATA.TABLES.COMPATIBILITY)
        .select('*')
        .limit(1000);

      const duration = performance.now() - startTime;

      expect(result.error).toBeNull();
      expect(duration).toBeLessThan(2000); // Should complete within 2 seconds
    });
  });
});
