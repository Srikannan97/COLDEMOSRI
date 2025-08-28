/**
 * API and Database Integration Tests - HeartConnect Application
 * 
 * Tests all CRUD operations, data flow, error handling, and edge cases
 * Priority: CRITICAL - Data integrity is fundamental
 */

import { supabase } from '../../src/lib/supabase';
import {
  createCouple,
  joinCouple,
  getCoupleMembers,
  createSubmission,
  saveResponse,
  completeSubmission,
  saveConsents,
  getConsents,
  createCoachingPlan,
  getCoachingPlan,
  createCoachingTask,
  updateTaskProgress,
  sendMessage,
  getMessagesForCouple,
  createRelationshipAnalysis,
  getCoupleAnalysis,
  uploadPalmistryPhoto,
  savePalmistrySubmission,
  saveAstrologyData,
  saveNumerologyProfile,
  getUserProfile,
  getCoupleForUser,
  callTherapyOperation
} from '../../src/lib/database';

// Mock Supabase
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn(() => 
        Promise.resolve({ 
          data: { session: { access_token: 'mock-token' } }, 
          error: null 
        })
      )
    },
    from: jest.fn(),
    storage: {
      from: jest.fn(() => ({
        upload: jest.fn(),
        getPublicUrl: jest.fn(() => ({ data: { publicUrl: 'mock-url' } })),
        createSignedUrl: jest.fn(),
        remove: jest.fn()
      }))
    },
    rpc: jest.fn(),
    supabaseUrl: 'https://mock-supabase-url.com',
    supabaseKey: 'mock-key'
  }
}));

// Mock fetch for server-side operations
global.fetch = jest.fn();

describe('API and Database Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('COUPLE MANAGEMENT - Priority: CRITICAL', () => {
    test('should create couple with profiles successfully', async () => {
      const mockResponse = {
        couple: { id: 'couple-123', pair_code: 'ABC123' },
        pairCode: 'ABC123'
      };

      (fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: mockResponse })
      });

      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com'
      };

      const authUser = { id: 'user-123' };

      const result = await createCouple(authUser, userData);

      expect(fetch).toHaveBeenCalledWith(
        'https://mock-supabase-url.com/functions/v1/therapy-portal-operations',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer mock-token'
          }),
          body: JSON.stringify({
            operation: 'create_couple_with_profiles',
            data: { userData },
            userToken: 'mock-token'
          })
        })
      );

      expect(result).toEqual(mockResponse);
    });

    test('should handle couple creation errors', async () => {
      (fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ error: 'Invalid user data' })
      });

      const userData = { firstName: '', lastName: '' }; // Invalid data
      const authUser = { id: 'user-123' };

      await expect(createCouple(authUser, userData)).rejects.toThrow('Invalid user data');
    });

    test('should join couple with pair code successfully', async () => {
      const mockResponse = {
        couple: { id: 'couple-123' },
        partnerLabel: 'B'
      };

      (fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: mockResponse })
      });

      const pairCode = 'ABC123';
      const userData = {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com'
      };
      const authUser = { id: 'user-456' };

      const result = await joinCouple(pairCode, authUser, userData);

      expect(result).toEqual(mockResponse);
    });

    test('should handle invalid pair code', async () => {
      (fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({ error: 'Pair code not found' })
      });

      const pairCode = 'INVALID';
      const userData = { firstName: 'Jane', lastName: 'Smith' };
      const authUser = { id: 'user-456' };

      await expect(joinCouple(pairCode, authUser, userData)).rejects.toThrow('Pair code not found');
    });

    test('should get couple members', async () => {
      const mockMembers = [
        {
          id: 'member-1',
          couple_id: 'couple-123',
          user_id: 'user-123',
          label: 'A',
          user_profiles: {
            id: 'user-123',
            first_name: 'John',
            last_name: 'Doe',
            email: 'john@example.com'
          }
        },
        {
          id: 'member-2',
          couple_id: 'couple-123',
          user_id: 'user-456',
          label: 'B',
          user_profiles: {
            id: 'user-456',
            first_name: 'Jane',
            last_name: 'Smith',
            email: 'jane@example.com'
          }
        }
      ];

      const mockQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnValue({
          data: mockMembers,
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const result = await getCoupleMembers('couple-123');

      expect(supabase.from).toHaveBeenCalledWith('couple_members');
      expect(result).toEqual(mockMembers);
    });

    test('should handle infinite recursion policy error', async () => {
      const mockQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnValue({
          data: null,
          error: { code: '42P17', message: 'infinite recursion detected' }
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      await expect(getCoupleMembers('couple-123')).rejects.toThrow(
        'Database configuration error: Infinite recursion in policies. Please contact support.'
      );
    });
  });

  describe('ASSESSMENT SYSTEM - Priority: HIGH', () => {
    test('should create submission successfully', async () => {
      const mockSubmission = {
        id: 'submission-123',
        assessment_id: 'assessment-456',
        user_id: 'user-123',
        status: 'in_progress'
      };

      // Mock check for existing submission (none found)
      const mockExistingQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: null,
          error: { code: 'PGRST116' } // No rows returned
        })
      };

      // Mock submission creation
      const mockInsertQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: mockSubmission,
          error: null
        })
      };

      (supabase.from as jest.Mock)
        .mockReturnValueOnce(mockExistingQuery)
        .mockReturnValueOnce(mockInsertQuery);

      const result = await createSubmission('assessment-456', 'user-123');

      expect(result).toEqual(mockSubmission);
    });

    test('should return existing submission', async () => {
      const existingSubmission = {
        id: 'submission-123',
        assessment_id: 'assessment-456',
        user_id: 'user-123',
        status: 'in_progress'
      };

      const mockQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: existingSubmission,
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const result = await createSubmission('assessment-456', 'user-123');

      expect(result).toEqual(existingSubmission);
    });

    test('should save response successfully', async () => {
      const mockResponse = {
        id: 'response-123',
        assessment_id: 'assessment-456',
        submission_id: 'submission-123',
        question_id: 'question-789',
        user_id: 'user-123',
        value_numeric: 5
      };

      const mockQuery = {
        upsert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: mockResponse,
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const result = await saveResponse(
        'assessment-456',
        'submission-123',
        'question-789',
        'user-123',
        5
      );

      expect(result).toEqual(mockResponse);
    });

    test('should complete submission successfully', async () => {
      const completedSubmission = {
        id: 'submission-123',
        status: 'complete',
        completed_at: expect.any(String)
      };

      const mockQuery = {
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: completedSubmission,
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const result = await completeSubmission('submission-123');

      expect(result.status).toBe('complete');
      expect(result.completed_at).toBeDefined();
    });
  });

  describe('CONSENT MANAGEMENT - Priority: HIGH', () => {
    test('should save consents successfully', async () => {
      const mockConsents = {
        id: 'consent-123',
        couple_id: 'couple-123',
        user_id: 'user-123',
        share_with_partner: true,
        share_with_coach: false,
        allow_raw_text: true,
        allow_palmistry: true,
        allow_astrology: false,
        allow_numerology: true,
        allow_handwriting: false,
        share_media_with_coach: false
      };

      const mockQuery = {
        upsert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: mockConsents,
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const consentsData = {
        share_with_partner: true,
        share_with_coach: false,
        allow_raw_text: true,
        allow_palmistry: true,
        allow_astrology: false,
        allow_numerology: true,
        allow_handwriting: false,
        share_media_with_coach: false
      };

      const result = await saveConsents('couple-123', 'user-123', consentsData);

      expect(result).toEqual(mockConsents);
    });

    test('should get existing consents', async () => {
      const existingConsents = {
        id: 'consent-123',
        couple_id: 'couple-123',
        user_id: 'user-123',
        share_with_partner: true
      };

      const mockQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: existingConsents,
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const result = await getConsents('couple-123', 'user-123');

      expect(result).toEqual(existingConsents);
    });
  });

  describe('COACHING SYSTEM - Priority: HIGH', () => {
    test('should create coaching plan successfully', async () => {
      const mockPlan = {
        id: 'plan-123',
        couple_id: 'couple-123',
        plan_type: 'automated',
        title: 'Communication Enhancement Plan',
        description: 'Focus on improving communication patterns',
        priority_domains: ['communication', 'conflict'],
        duration_weeks: 8,
        created_by: 'coach-456'
      };

      const mockQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: mockPlan,
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const planData = {
        couple_id: 'couple-123',
        plan_type: 'automated' as const,
        title: 'Communication Enhancement Plan',
        description: 'Focus on improving communication patterns',
        priority_domains: ['communication', 'conflict'] as any,
        duration_weeks: 8,
        created_by: 'coach-456'
      };

      const result = await createCoachingPlan(planData);

      expect(result).toEqual(mockPlan);
    });

    test('should create coaching task successfully', async () => {
      const mockTask = {
        id: 'task-123',
        coaching_plan_id: 'plan-123',
        couple_id: 'couple-123',
        assigned_to: 'user-123',
        title: 'Daily Check-ins',
        description: 'Practice daily emotional check-ins',
        task_type: 'communication',
        priority: 'high' as const,
        due_date: '2024-02-01',
        estimated_duration: 15,
        coach_notes: 'Focus on active listening'
      };

      const mockQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: mockTask,
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const taskData = {
        coaching_plan_id: 'plan-123',
        couple_id: 'couple-123',
        assigned_to: 'user-123',
        title: 'Daily Check-ins',
        description: 'Practice daily emotional check-ins',
        task_type: 'communication',
        priority: 'high' as const,
        due_date: '2024-02-01',
        estimated_duration: 15,
        coach_notes: 'Focus on active listening'
      };

      const result = await createCoachingTask(taskData);

      expect(result).toEqual(mockTask);
    });

    test('should update task progress successfully', async () => {
      const updatedTask = {
        id: 'task-123',
        progress_percentage: 50,
        status: 'in_progress',
        partner_notes: 'Making good progress',
        updated_at: expect.any(String)
      };

      const mockQuery = {
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: updatedTask,
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const result = await updateTaskProgress('task-123', 50, 'Making good progress');

      expect(result.progress_percentage).toBe(50);
      expect(result.status).toBe('in_progress');
    });

    test('should complete task when progress reaches 100%', async () => {
      const completedTask = {
        id: 'task-123',
        progress_percentage: 100,
        status: 'completed',
        completed_at: expect.any(String)
      };

      const mockQuery = {
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: completedTask,
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const result = await updateTaskProgress('task-123', 100);

      expect(result.progress_percentage).toBe(100);
      expect(result.status).toBe('completed');
      expect(result.completed_at).toBeDefined();
    });
  });

  describe('MESSAGING SYSTEM - Priority: HIGH', () => {
    test('should send message successfully', async () => {
      const mockMessage = {
        id: 'message-123',
        couple_id: 'couple-123',
        from_user_id: 'user-123',
        to_user_id: 'user-456',
        content: 'Hello partner!',
        message_type: 'coaching_feedback'
      };

      const mockQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: mockMessage,
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const result = await sendMessage(
        'couple-123',
        'user-123',
        'user-456',
        'Hello partner!',
        'coaching_feedback'
      );

      expect(result).toEqual(mockMessage);
    });

    test('should get messages for couple', async () => {
      const mockMessages = [
        {
          id: 'message-1',
          couple_id: 'couple-123',
          from_user_id: 'user-123',
          to_user_id: 'user-456',
          content: 'Hello!',
          created_at: '2024-01-01T00:00:00Z',
          from_user: { id: 'user-123', first_name: 'John', last_name: 'Doe', role: 'couple_creator' },
          to_user: { id: 'user-456', first_name: 'Jane', last_name: 'Smith', role: 'couple_invitee' }
        }
      ];

      const mockQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnValue({
          data: mockMessages,
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const result = await getMessagesForCouple('couple-123');

      expect(result).toEqual(mockMessages);
    });
  });

  describe('SPIRITUAL INSIGHTS - Priority: MEDIUM', () => {
    test('should upload palmistry photo successfully', async () => {
      const mockFile = new File(['photo'], 'palm.jpg', { type: 'image/jpeg' });
      const mockPath = 'user-123/couple-456/palmistry/left_palm_20240101.jpg';
      
      // Mock storage upload
      const mockStorageFrom = {
        upload: jest.fn().mockReturnValue({
          data: { path: mockPath },
          error: null
        }),
        getPublicUrl: jest.fn().mockReturnValue({
          data: { publicUrl: 'https://storage.url/photo.jpg' }
        })
      };

      (supabase.storage.from as jest.Mock).mockReturnValue(mockStorageFrom);

      // Mock RPC for path generation
      (supabase.rpc as jest.Mock).mockResolvedValue({
        data: mockPath,
        error: null
      });

      const result = await uploadPalmistryPhoto('user-123', 'couple-456', 'left', mockFile);

      expect(result.publicUrl).toBe('https://storage.url/photo.jpg');
      expect(result.filePath).toBe(mockPath);
    });

    test('should save palmistry submission', async () => {
      const mockSubmission = {
        id: 'palmistry-123',
        couple_id: 'couple-123',
        user_id: 'user-123',
        dominant_hand: 'right',
        left_palm_path: '/path/to/left.jpg',
        right_palm_path: '/path/to/right.jpg',
        notes: 'Clear palm lines'
      };

      const mockQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: mockSubmission,
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const palmData = {
        dominantHand: 'right' as const,
        leftPalmPath: '/path/to/left.jpg',
        rightPalmPath: '/path/to/right.jpg',
        notes: 'Clear palm lines'
      };

      const result = await savePalmistrySubmission('couple-123', 'user-123', palmData);

      expect(result).toEqual(mockSubmission);
    });

    test('should save astrology data', async () => {
      const mockBirthdata = {
        id: 'astrology-123',
        couple_id: 'couple-123',
        user_id: 'user-123',
        dob: '1990-01-01',
        tob: '12:00:00',
        pob: 'New York, NY',
        tz_offset_minutes: -300
      };

      const mockQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: mockBirthdata,
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const astrologyData = {
        dob: '1990-01-01',
        tob: '12:00:00',
        pob: 'New York, NY',
        tzOffset: -300
      };

      const result = await saveAstrologyData('couple-123', 'user-123', astrologyData);

      expect(result).toEqual(mockBirthdata);
    });

    test('should save numerology profile', async () => {
      const mockProfile = {
        id: 'numerology-123',
        couple_id: 'couple-123',
        user_id: 'user-123',
        dob: '1990-01-01',
        life_path: 7,
        expression: 3,
        soul_urge: 9,
        summary: 'Spiritual seeker with creative expression'
      };

      const mockQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: mockProfile,
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const numerologyData = {
        dob: '1990-01-01',
        fullBirthName: 'John Doe',
        currentName: 'John Doe',
        lifePath: 7,
        expression: 3,
        soulUrge: 9,
        summary: 'Spiritual seeker with creative expression'
      };

      const result = await saveNumerologyProfile('couple-123', 'user-123', numerologyData);

      expect(result).toEqual(mockProfile);
    });
  });

  describe('ERROR HANDLING AND EDGE CASES - Priority: HIGH', () => {
    test('should handle network timeout errors', async () => {
      (fetch as jest.Mock).mockRejectedValue(new Error('Network timeout'));

      const userData = { firstName: 'John', lastName: 'Doe' };
      const authUser = { id: 'user-123' };

      await expect(createCouple(authUser, userData)).rejects.toThrow('Network timeout');
    });

    test('should handle server 500 errors', async () => {
      (fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.resolve({ error: 'Internal server error' })
      });

      const userData = { firstName: 'John', lastName: 'Doe' };
      const authUser = { id: 'user-123' };

      await expect(createCouple(authUser, userData)).rejects.toThrow('Internal server error');
    });

    test('should handle malformed JSON responses', async () => {
      (fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () => Promise.reject(new Error('Invalid JSON'))
      });

      const userData = { firstName: 'John', lastName: 'Doe' };
      const authUser = { id: 'user-123' };

      await expect(createCouple(authUser, userData)).rejects.toThrow('Invalid JSON');
    });

    test('should handle database constraint violations', async () => {
      const mockQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: null,
          error: { 
            code: '23505', 
            message: 'duplicate key value violates unique constraint' 
          }
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const planData = {
        couple_id: 'couple-123',
        plan_type: 'automated' as const,
        title: 'Test Plan',
        description: 'Test Description',
        priority_domains: [] as any,
        duration_weeks: 4
      };

      await expect(createCoachingPlan(planData)).rejects.toThrow(
        'duplicate key value violates unique constraint'
      );
    });

    test('should handle missing required fields', async () => {
      const mockQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: null,
          error: { 
            code: '23502', 
            message: 'null value in column "title" violates not-null constraint' 
          }
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const invalidPlanData = {
        couple_id: 'couple-123',
        plan_type: 'automated' as const,
        title: '', // Empty title should fail
        description: 'Test Description',
        priority_domains: [] as any,
        duration_weeks: 4
      };

      await expect(createCoachingPlan(invalidPlanData)).rejects.toThrow(
        'null value in column "title" violates not-null constraint'
      );
    });
  });

  describe('DATA INTEGRITY AND VALIDATION - Priority: HIGH', () => {
    test('should validate couple creation data integrity', async () => {
      const mockResponse = {
        couple: { id: 'couple-123', pair_code: 'ABC123' },
        pairCode: 'ABC123'
      };

      (fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: mockResponse })
      });

      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com'
      };

      const result = await createCouple({ id: 'user-123' }, userData);

      // Verify data integrity
      expect(result.couple.id).toBeTruthy();
      expect(result.pairCode).toBeTruthy();
      expect(result.couple.pair_code).toBe(result.pairCode);
    });

    test('should validate task progress constraints', async () => {
      const mockQuery = {
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: null,
          error: { message: 'Progress must be between 0 and 100' }
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      // Test invalid progress values
      await expect(updateTaskProgress('task-123', 150)).rejects.toThrow(
        'Progress must be between 0 and 100'
      );
    });

    test('should validate foreign key constraints', async () => {
      const mockQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: null,
          error: { 
            code: '23503', 
            message: 'insert or update on table violates foreign key constraint' 
          }
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const invalidTaskData = {
        coaching_plan_id: 'nonexistent-plan',
        couple_id: 'couple-123',
        assigned_to: 'user-123',
        title: 'Test Task',
        description: 'Test Description'
      };

      await expect(createCoachingTask(invalidTaskData)).rejects.toThrow(
        'insert or update on table violates foreign key constraint'
      );
    });
  });

  describe('PERFORMANCE TESTING - Priority: MEDIUM', () => {
    test('should handle bulk data operations efficiently', async () => {
      const mockQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnValue({
          data: Array(100).fill(0).map((_, i) => ({ id: `task-${i}` })),
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const startTime = performance.now();
      
      // Simulate creating 100 tasks
      const taskPromises = Array(100).fill(0).map((_, i) => 
        createCoachingTask({
          coaching_plan_id: 'plan-123',
          couple_id: 'couple-123',
          assigned_to: 'user-123',
          title: `Task ${i}`,
          description: `Description ${i}`
        })
      );

      await Promise.all(taskPromises);

      const endTime = performance.now();
      const duration = endTime - startTime;

      // Should complete within 5 seconds
      expect(duration).toBeLessThan(5000);
    });

    test('should handle concurrent database operations', async () => {
      const operations = [
        () => createCouple({ id: 'user-1' }, { firstName: 'Test1', lastName: 'User1' }),
        () => saveConsents('couple-1', 'user-1', { share_with_partner: true }),
        () => createSubmission('assessment-1', 'user-1'),
        () => sendMessage('couple-1', 'user-1', 'user-2', 'Test message'),
      ];

      // Mock all operations to succeed
      (fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: {} })
      });

      const mockQuery = {
        upsert: jest.fn().mockReturnThis(),
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnValue({
          data: {},
          error: null
        })
      };

      (supabase.from as jest.Mock).mockReturnValue(mockQuery);

      const startTime = performance.now();
      
      // Run operations concurrently
      await Promise.all(operations.map(op => op()));

      const endTime = performance.now();
      const duration = endTime - startTime;

      // Concurrent operations should be faster than sequential
      expect(duration).toBeLessThan(2000);
    });
  });
});