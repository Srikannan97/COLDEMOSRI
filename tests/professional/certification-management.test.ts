import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { supabase } from '../../src/lib/database';
import { CertificationManager } from '../../src/lib/professional/certification-manager';
import { LearningProgressTracker } from '../../src/lib/professional/learning-progress';
import { AssessmentEvaluator } from '../../src/lib/professional/assessment-evaluator';

// Mock Supabase
jest.mock('../../src/lib/database');

interface Certification {
  id: string;
  name: string;
  provider: string;
  status: 'active' | 'pending' | 'expired' | 'revoked';
  issued_date: string;
  expiry_date?: string;
  credits: number;
  verification_url?: string;
  user_id: string;
  requirements: CertificationRequirement[];
}

interface CertificationRequirement {
  id: string;
  type: 'course' | 'assessment' | 'experience' | 'continuing_education';
  description: string;
  completed: boolean;
  completion_date?: string;
  score?: number;
  credits?: number;
}

interface LearningProgress {
  user_id: string;
  course_id: string;
  completion_percentage: number;
  modules_completed: string[];
  current_module: string;
  time_spent_minutes: number;
  last_activity: string;
  quiz_scores: QuizScore[];
}

interface QuizScore {
  quiz_id: string;
  score: number;
  max_score: number;
  attempts: number;
  passed: boolean;
  completion_date: string;
}

describe('Professional Development - Certification Management', () => {
  let certificationManager: CertificationManager;
  let learningTracker: LearningProgressTracker;
  let assessmentEvaluator: AssessmentEvaluator;

  const mockUser = {
    id: 'user-123',
    email: 'coach@example.com',
    role: 'coach',
    specializations: ['couples-therapy', 'addiction-counseling']
  };

  beforeEach(() => {
    jest.clearAllMocks();
    certificationManager = new CertificationManager();
    learningTracker = new LearningProgressTracker();
    assessmentEvaluator = new AssessmentEvaluator();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Certification Tracking', () => {
    it('should create new certification record', async () => {
      const certificationData: Omit<Certification, 'id'> = {
        name: 'Advanced Couples Therapy Certification',
        provider: 'American Association for Marriage and Family Therapy',
        status: 'pending',
        issued_date: '2025-01-01',
        expiry_date: '2027-01-01',
        credits: 40,
        verification_url: 'https://aamft.org/verify/cert-12345',
        user_id: mockUser.id,
        requirements: [
          {
            id: 'req-1',
            type: 'course',
            description: 'Complete 40-hour advanced training',
            completed: false
          },
          {
            id: 'req-2',
            type: 'assessment',
            description: 'Pass comprehensive exam (80% minimum)',
            completed: false
          }
        ]
      };

      const mockInsert = jest.spyOn(supabase.from('certifications'), 'insert')
        .mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: { id: 'cert-123', ...certificationData },
              error: null
            })
          })
        } as any);

      const result = await certificationManager.createCertification(certificationData);

      expect(mockInsert).toHaveBeenCalledWith(certificationData);
      expect(result).toMatchObject({
        id: 'cert-123',
        name: 'Advanced Couples Therapy Certification',
        status: 'pending'
      });
    });

    it('should track certification progress', async () => {
      const certificationId = 'cert-123';
      const completedRequirement: CertificationRequirement = {
        id: 'req-1',
        type: 'course',
        description: 'Complete 40-hour advanced training',
        completed: true,
        completion_date: '2025-01-15',
        credits: 40
      };

      const mockUpdate = jest.spyOn(supabase.from('certification_requirements'), 'update')
        .mockReturnValue({
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: [completedRequirement],
              error: null
            })
          })
        } as any);

      const result = await certificationManager.updateRequirementProgress(
        certificationId,
        'req-1',
        { completed: true, completion_date: '2025-01-15', credits: 40 }
      );

      expect(mockUpdate).toHaveBeenCalledWith({
        completed: true,
        completion_date: '2025-01-15',
        credits: 40
      });
      expect(result.completed).toBe(true);
    });

    it('should automatically update certification status when requirements met', async () => {
      const certificationId = 'cert-123';
      const allRequirementsCompleted = [
        { id: 'req-1', completed: true },
        { id: 'req-2', completed: true }
      ];

      jest.spyOn(supabase.from('certification_requirements'), 'select')
        .mockResolvedValue({
          data: allRequirementsCompleted,
          error: null
        } as any);

      const mockCertUpdate = jest.spyOn(supabase.from('certifications'), 'update')
        .mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: { status: 'active' },
            error: null
          })
        } as any);

      await certificationManager.checkAndUpdateCertificationStatus(certificationId);

      expect(mockCertUpdate).toHaveBeenCalledWith({
        status: 'active',
        issued_date: expect.any(String)
      });
    });

    it('should handle certification expiry notifications', async () => {
      const expiringCertifications = [
        {
          id: 'cert-123',
          name: 'Test Certification',
          expiry_date: '2025-02-01',
          user_id: mockUser.id,
          user: { email: 'coach@example.com' }
        }
      ];

      jest.spyOn(supabase.from('certifications'), 'select')
        .mockResolvedValue({
          data: expiringCertifications,
          error: null
        } as any);

      const mockNotificationSend = jest.fn().mockResolvedValue({ success: true });
      const result = await certificationManager.sendExpiryNotifications(30);

      expect(result).toHaveProperty('notificationsSent');
    });
  });

  describe('Learning Progress Validation', () => {
    it('should track course completion progress', async () => {
      const progressData: LearningProgress = {
        user_id: mockUser.id,
        course_id: 'course-123',
        completion_percentage: 75,
        modules_completed: ['module-1', 'module-2', 'module-3'],
        current_module: 'module-4',
        time_spent_minutes: 180,
        last_activity: '2025-01-15T10:30:00Z',
        quiz_scores: [
          {
            quiz_id: 'quiz-1',
            score: 85,
            max_score: 100,
            attempts: 1,
            passed: true,
            completion_date: '2025-01-10T15:00:00Z'
          }
        ]
      };

      const mockUpsert = jest.spyOn(supabase.from('learning_progress'), 'upsert')
        .mockResolvedValue({
          data: [progressData],
          error: null
        } as any);

      const result = await learningTracker.updateProgress(progressData);

      expect(mockUpsert).toHaveBeenCalledWith(progressData);
      expect(result.completion_percentage).toBe(75);
    });

    it('should calculate accurate completion percentages', () => {
      const courseModules = [
        { id: 'module-1', required: true, weight: 0.3 },
        { id: 'module-2', required: true, weight: 0.3 },
        { id: 'module-3', required: true, weight: 0.2 },
        { id: 'module-4', required: false, weight: 0.2 }
      ];

      const completedModules = ['module-1', 'module-2'];

      const completion = learningTracker.calculateCompletion(courseModules, completedModules);

      expect(completion.percentage).toBe(60); // 0.3 + 0.3 = 0.6 = 60%
      expect(completion.requiredCompleted).toBe(2);
      expect(completion.totalRequired).toBe(3);
    });

    it('should validate quiz scores and passing criteria', () => {
      const quizConfig = {
        passingScore: 80,
        maxAttempts: 3,
        timeLimit: 60,
        randomizeQuestions: true
      };

      const quizResult = {
        score: 85,
        timeSpent: 45,
        attempt: 1
      };

      const validation = assessmentEvaluator.validateQuizResult(quizConfig, quizResult);

      expect(validation.passed).toBe(true);
      expect(validation.score).toBe(85);
      expect(validation.withinTimeLimit).toBe(true);
    });
  });

  describe('Assessment and Evaluation', () => {
    it('should evaluate practical skill assessments', async () => {
      const skillAssessment = {
        assessmentId: 'skill-123',
        userId: mockUser.id,
        skillType: 'active-listening',
        criteria: [
          { name: 'eye-contact', weight: 0.2, score: 4 },
          { name: 'reflection', weight: 0.3, score: 5 },
          { name: 'questioning', weight: 0.3, score: 4 },
          { name: 'empathy', weight: 0.2, score: 5 }
        ],
        evaluatorId: 'evaluator-456',
        sessionRecording: 'recording-url',
        feedback: 'Excellent active listening skills demonstrated'
      };

      const overallScore = assessmentEvaluator.calculateSkillScore(skillAssessment.criteria);

      expect(overallScore).toBe(4.4); // (4*0.2 + 5*0.3 + 4*0.3 + 5*0.2)
      expect(overallScore).toBeGreaterThan(4.0); // Passing threshold
    });

    it('should handle peer evaluation consistency', async () => {
      const peerEvaluations = [
        { evaluatorId: 'peer-1', score: 85, feedback: 'Great communication' },
        { evaluatorId: 'peer-2', score: 82, feedback: 'Very empathetic' },
        { evaluatorId: 'peer-3', score: 88, feedback: 'Excellent technique' }
      ];

      const consistency = assessmentEvaluator.analyzePeerEvaluationConsistency(peerEvaluations);

      expect(consistency.averageScore).toBe(85);
      expect(consistency.standardDeviation).toBeLessThan(5);
      expect(consistency.reliable).toBe(true);
    });
  });

  describe('Continuing Education Credits', () => {
    it('should track and validate CE credits', async () => {
      const ceActivity = {
        activityId: 'ce-123',
        userId: mockUser.id,
        title: 'Trauma-Informed Therapy Workshop',
        provider: 'National Board for Certified Counselors',
        credits: 8,
        category: 'clinical-skills',
        completionDate: '2025-01-20',
        verificationCode: 'NBCC-2025-0120-789',
        status: 'completed'
      };

      const mockInsert = jest.spyOn(supabase.from('continuing_education'), 'insert')
        .mockResolvedValue({
          data: [ceActivity],
          error: null
        } as any);

      const result = await certificationManager.addContinuingEducation(ceActivity);

      expect(mockInsert).toHaveBeenCalledWith(ceActivity);
      expect(result.credits).toBe(8);
      expect(result.status).toBe('completed');
    });

    it('should calculate total credits by time period', async () => {
      const mockCredits = [
        { credits: 8, completion_date: '2024-06-15', category: 'clinical-skills' },
        { credits: 4, completion_date: '2024-09-20', category: 'ethics' },
        { credits: 6, completion_date: '2024-12-10', category: 'cultural-competency' }
      ];

      jest.spyOn(supabase.from('continuing_education'), 'select')
        .mockResolvedValue({
          data: mockCredits,
          error: null
        } as any);

      const creditSummary = await certificationManager.calculateCreditSummary(
        mockUser.id,
        '2024-01-01',
        '2024-12-31'
      );

      expect(creditSummary.totalCredits).toBe(18);
      expect(creditSummary.categoryBreakdown['clinical-skills']).toBe(8);
      expect(creditSummary.categoryBreakdown['ethics']).toBe(4);
    });
  });

  describe('Professional Portfolio', () => {
    it('should manage portfolio artifacts', async () => {
      const portfolioItem = {
        userId: mockUser.id,
        type: 'case-study',
        title: 'Successful Couples Intervention Case',
        description: 'Anonymous case study demonstrating conflict resolution techniques',
        artifactUrl: 'storage/portfolio/case-study-123.pdf',
        tags: ['couples-therapy', 'conflict-resolution', 'communication'],
        visibility: 'private',
        reviewStatus: 'pending',
        metadata: {
          sessionCount: 12,
          duration: '3 months',
          techniques: ['Gottman Method', 'EFT'],
          outcomes: 'Improved communication, reduced conflict frequency'
        }
      };

      const mockInsert = jest.spyOn(supabase.from('portfolio_items'), 'insert')
        .mockResolvedValue({
          data: [{ id: 'portfolio-123', ...portfolioItem }],
          error: null
        } as any);

      const result = await certificationManager.addPortfolioItem(portfolioItem);

      expect(mockInsert).toHaveBeenCalledWith(portfolioItem);
      expect(result.id).toBeDefined();
      expect(result.reviewStatus).toBe('pending');
    });

    it('should handle portfolio peer review process', async () => {
      const portfolioId = 'portfolio-123';
      const review = {
        reviewerId: 'peer-reviewer-456',
        rating: 4,
        feedback: 'Well-documented case with clear therapeutic progression',
        recommendations: ['Consider adding more detail on technique selection rationale'],
        approved: true
      };

      const mockUpdate = jest.spyOn(supabase.from('portfolio_items'), 'update')
        .mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: [{ reviewStatus: 'approved', peerReviews: [review] }],
            error: null
          })
        } as any);

      const result = await certificationManager.submitPortfolioReview(portfolioId, review);

      expect(mockUpdate).toHaveBeenCalledWith({
        reviewStatus: 'approved',
        peerReviews: expect.arrayContaining([expect.objectContaining(review)])
      });
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle certification requirement validation errors', async () => {
      const invalidRequirement = {
        id: 'req-invalid',
        type: 'invalid-type' as any,
        description: '',
        completed: false
      };

      await expect(
        certificationManager.validateRequirement(invalidRequirement)
      ).rejects.toThrow('Invalid requirement type');
    });

    it('should handle duplicate certification prevention', async () => {
      const duplicateCert = {
        name: 'Existing Certification',
        provider: 'Same Provider',
        user_id: mockUser.id
      };

      jest.spyOn(supabase.from('certifications'), 'select')
        .mockResolvedValue({
          data: [{ id: 'existing-cert' }],
          error: null
        } as any);

      await expect(
        certificationManager.createCertification(duplicateCert as any)
      ).rejects.toThrow('Certification already exists');
    });

    it('should handle learning progress data corruption recovery', async () => {
      const corruptedProgress = {
        user_id: mockUser.id,
        course_id: 'course-123',
        completion_percentage: 150, // Invalid percentage
        modules_completed: null,
        current_module: '',
        time_spent_minutes: -10 // Invalid time
      };

      const cleanedProgress = learningTracker.sanitizeProgressData(corruptedProgress);

      expect(cleanedProgress.completion_percentage).toBeLessThanOrEqual(100);
      expect(cleanedProgress.modules_completed).toEqual([]);
      expect(cleanedProgress.time_spent_minutes).toBeGreaterThanOrEqual(0);
    });
  });
});