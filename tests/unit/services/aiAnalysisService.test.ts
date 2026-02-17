/**
 * Unit tests for AI Analysis Service
 * Tests spiritual analysis via Supabase Edge Functions, status queries, and error handling
 */

import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import { aiAnalysisService, AIAnalysisService } from '../../../src/services/aiAnalysisService';

// Mock Supabase - the service imports { supabase } from '../lib/supabase'
jest.mock('../../../src/lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
    functions: {
      invoke: jest.fn()
    }
  }
}));

const mockSupabase = require('../../../src/lib/supabase').supabase;

// Helper to build chained query mocks
function mockQueryChain(resolvedValue: { data: any; error: any }) {
  const chain: any = {};
  chain.select = jest.fn().mockReturnValue(chain);
  chain.eq = jest.fn().mockReturnValue(chain);
  chain.not = jest.fn().mockReturnValue(chain);
  chain.order = jest.fn().mockResolvedValue(resolvedValue);
  chain.single = jest.fn().mockResolvedValue(resolvedValue);
  return chain;
}

describe('AIAnalysisService', () => {
  let service: AIAnalysisService;
  const mockUserId = 'test-user-123';

  beforeEach(() => {
    service = AIAnalysisService.getInstance();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const instance1 = AIAnalysisService.getInstance();
      const instance2 = AIAnalysisService.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should be the same as the exported singleton', () => {
      expect(aiAnalysisService).toBe(AIAnalysisService.getInstance());
    });
  });

  describe('Astrology Analysis', () => {
    const mockAstrologyData = {
      birthDate: '1990-01-01',
      birthTime: '10:30',
      birthLocation: 'New York, NY',
      timeAccuracy: 'exact',
      interests: ['career', 'relationships'],
      relationshipQuestions: 'When will I find love?'
    };

    it('should start astrology analysis successfully', async () => {
      mockSupabase.functions.invoke.mockResolvedValue({
        data: { success: true, analysisId: 'analysis-123' },
        error: null
      });

      await service.startAstrologyAnalysis(mockUserId, mockAstrologyData);

      expect(mockSupabase.functions.invoke).toHaveBeenCalledWith('spiritual-analysis', {
        body: {
          userId: mockUserId,
          analysisType: 'astrology',
          data: {
            birthDate: mockAstrologyData.birthDate,
            birthTime: mockAstrologyData.birthTime,
            birthLocation: mockAstrologyData.birthLocation,
            timeAccuracy: 'exact',
            interests: ['career', 'relationships'],
            relationshipQuestions: 'When will I find love?'
          }
        }
      });
    });

    it('should handle 404 error when edge function is not deployed', async () => {
      mockSupabase.functions.invoke.mockResolvedValue({
        data: null,
        error: { message: 'Failed to send a request to the Edge Function' }
      });

      await expect(service.startAstrologyAnalysis(mockUserId, mockAstrologyData))
        .rejects.toThrow('SPIRITUAL_ANALYSIS_UNAVAILABLE');
    });

    it('should handle backend API errors', async () => {
      mockSupabase.functions.invoke.mockResolvedValue({
        data: null,
        error: { message: 'Internal server error' }
      });

      await expect(service.startAstrologyAnalysis(mockUserId, mockAstrologyData))
        .rejects.toThrow('Backend API error: Internal server error');
    });

    it('should handle unsuccessful analysis result', async () => {
      mockSupabase.functions.invoke.mockResolvedValue({
        data: { success: false, error: { message: 'Insufficient birth data' } },
        error: null
      });

      await expect(service.startAstrologyAnalysis(mockUserId, mockAstrologyData))
        .rejects.toThrow('Insufficient birth data');
    });
  });

  describe('Palmistry Analysis', () => {
    const mockPalmistryData = {
      dominantHand: 'right',
      images: {
        leftPalm: 'data:image/jpeg;base64,/9j/4AAQ...',
        rightPalm: 'data:image/jpeg;base64,/9j/4AAQ...'
      },
      experienceLevel: 'beginner',
      interests: ['love', 'career'],
      relationshipCuriosity: 'How compatible am I?'
    };

    it('should start palmistry analysis successfully', async () => {
      mockSupabase.functions.invoke.mockResolvedValue({
        data: { success: true },
        error: null
      });

      await service.startPalmistryAnalysis(mockUserId, mockPalmistryData);

      expect(mockSupabase.functions.invoke).toHaveBeenCalledWith('spiritual-analysis', {
        body: expect.objectContaining({
          userId: mockUserId,
          analysisType: 'palmistry'
        })
      });
    });

    it('should handle 404 gracefully for palmistry', async () => {
      mockSupabase.functions.invoke.mockResolvedValue({
        data: null,
        error: { message: 'Failed to send a request to the Edge Function' }
      });

      // Throws SPIRITUAL_ANALYSIS_UNAVAILABLE (inner throw replaces 404 message)
      await expect(service.startPalmistryAnalysis(mockUserId, mockPalmistryData))
        .rejects.toThrow('SPIRITUAL_ANALYSIS_UNAVAILABLE');
    });
  });

  describe('Numerology Analysis', () => {
    const mockNumerologyData = {
      birthDate: '1990-01-01',
      fullBirthName: 'John William Doe',
      currentName: 'John Doe',
      relationshipChallenges: 'Communication issues'
    };

    it('should start numerology analysis successfully', async () => {
      mockSupabase.functions.invoke.mockResolvedValue({
        data: { success: true },
        error: null
      });

      await service.startNumerologyAnalysis(mockUserId, mockNumerologyData);

      expect(mockSupabase.functions.invoke).toHaveBeenCalledWith('spiritual-analysis', {
        body: {
          userId: mockUserId,
          analysisType: 'numerology',
          data: {
            birthDate: '1990-01-01',
            fullBirthName: 'John William Doe',
            currentName: 'John Doe',
            relationshipChallenges: 'Communication issues'
          }
        }
      });
    });

    it('should handle 404 gracefully for numerology', async () => {
      mockSupabase.functions.invoke.mockResolvedValue({
        data: null,
        error: { message: 'Failed to send a request to the Edge Function' }
      });

      // Throws SPIRITUAL_ANALYSIS_UNAVAILABLE (inner throw replaces 404 message)
      await expect(service.startNumerologyAnalysis(mockUserId, mockNumerologyData))
        .rejects.toThrow('SPIRITUAL_ANALYSIS_UNAVAILABLE');
    });
  });

  describe('Handwriting Analysis', () => {
    const mockHandwritingData = {
      writingSamples: {
        emotional: 'base64-emotional-sample',
        conflict: 'base64-conflict-sample'
      },
      preferredHand: 'right',
      writingStyle: 'cursive',
      writingSpeed: 'moderate',
      pressureLevel: 'medium'
    };

    it('should start handwriting analysis successfully', async () => {
      mockSupabase.functions.invoke.mockResolvedValue({
        data: { success: true },
        error: null
      });

      await service.startHandwritingAnalysis(mockUserId, mockHandwritingData);

      expect(mockSupabase.functions.invoke).toHaveBeenCalledWith('spiritual-analysis', {
        body: expect.objectContaining({
          userId: mockUserId,
          analysisType: 'handwriting'
        })
      });
    });
  });

  describe('Analysis Status Management', () => {
    it('should get analysis status for user', async () => {
      const mockStatusData = [
        { analysis_type: 'astrology', status: 'completed', user_id: mockUserId },
        { analysis_type: 'palmistry', status: 'processing', user_id: mockUserId }
      ];

      const chain = mockQueryChain({ data: mockStatusData, error: null });
      mockSupabase.from.mockReturnValue(chain);

      const status = await service.getAnalysisStatus(mockUserId);

      expect(mockSupabase.from).toHaveBeenCalledWith('ai_analysis_status');
      expect(chain.select).toHaveBeenCalledWith('*');
      expect(chain.eq).toHaveBeenCalledWith('user_id', mockUserId);
      expect(status).toEqual(mockStatusData);
    });

    it('should filter by analysis type when provided', async () => {
      const chain = mockQueryChain({ data: [{ analysis_type: 'astrology', status: 'completed' }], error: null });
      mockSupabase.from.mockReturnValue(chain);

      await service.getAnalysisStatus(mockUserId, 'astrology');

      // eq called twice: once for user_id, once for analysis_type
      expect(chain.eq).toHaveBeenCalledWith('user_id', mockUserId);
      expect(chain.eq).toHaveBeenCalledWith('analysis_type', 'astrology');
    });

    it('should handle database errors in status retrieval', async () => {
      const chain = mockQueryChain({ data: null, error: new Error('Database error') });
      mockSupabase.from.mockReturnValue(chain);

      const status = await service.getAnalysisStatus(mockUserId);
      expect(status).toEqual([]);
    });
  });

  describe('Analysis Results Retrieval', () => {
    it('should get completed analysis results', async () => {
      const mockResultsData = [
        {
          analysis_type: 'astrology',
          status: 'completed',
          result_data: { personality: 'analytical' },
          updated_at: '2023-01-01T00:00:00Z'
        }
      ];

      const chain = mockQueryChain({ data: mockResultsData, error: null });
      mockSupabase.from.mockReturnValue(chain);

      const results = await service.getAnalysisResults(mockUserId);

      expect(mockSupabase.from).toHaveBeenCalledWith('ai_analysis_status');
      expect(chain.eq).toHaveBeenCalledWith('user_id', mockUserId);
      expect(chain.eq).toHaveBeenCalledWith('status', 'completed');
      expect(results).toEqual(mockResultsData);
    });

    it('should return empty array on error', async () => {
      const chain = mockQueryChain({ data: null, error: new Error('Query failed') });
      mockSupabase.from.mockReturnValue(chain);

      const results = await service.getAnalysisResults(mockUserId);
      expect(results).toEqual([]);
    });
  });

  describe('Personal Predictions', () => {
    it('should get personal predictions', async () => {
      const mockPredictions = [
        { prediction_type: 'astrology', prediction_data: { insight: 'growth year' } }
      ];

      const chain = mockQueryChain({ data: mockPredictions, error: null });
      mockSupabase.from.mockReturnValue(chain);

      const predictions = await service.getPersonalPredictions(mockUserId);

      expect(mockSupabase.from).toHaveBeenCalledWith('personal_predictions');
      expect(predictions).toEqual(mockPredictions);
    });

    it('should return empty array on error', async () => {
      const chain = mockQueryChain({ data: null, error: new Error('DB error') });
      mockSupabase.from.mockReturnValue(chain);

      const predictions = await service.getPersonalPredictions(mockUserId);
      expect(predictions).toEqual([]);
    });
  });

  describe('Analysis Completion Check', () => {
    it('should return true when analysis is completed', async () => {
      const chain = mockQueryChain({ data: { status: 'completed' }, error: null });
      mockSupabase.from.mockReturnValue(chain);

      const completed = await service.isAnalysisCompleted(mockUserId, 'astrology');
      expect(completed).toBe(true);
    });

    it('should return false when analysis is not completed', async () => {
      const chain = mockQueryChain({ data: { status: 'processing' }, error: null });
      mockSupabase.from.mockReturnValue(chain);

      const completed = await service.isAnalysisCompleted(mockUserId, 'astrology');
      expect(completed).toBe(false);
    });

    it('should return false on error', async () => {
      const chain = mockQueryChain({ data: null, error: new Error('Not found') });
      mockSupabase.from.mockReturnValue(chain);

      const completed = await service.isAnalysisCompleted(mockUserId, 'astrology');
      expect(completed).toBe(false);
    });
  });

  describe('Spiritual Profile Completeness', () => {
    it('should get spiritual profile data', async () => {
      const mockProfile = {
        completeness_score: 75,
        has_palmistry: true,
        has_astrology: true,
        has_numerology: false,
        has_handwriting_analysis: false
      };

      const chain = mockQueryChain({ data: mockProfile, error: null });
      mockSupabase.from.mockReturnValue(chain);

      const profile = await service.getSpiritualProfileCompleteness(mockUserId);

      expect(mockSupabase.from).toHaveBeenCalledWith('user_spiritual_profiles');
      expect(profile).toEqual(mockProfile);
    });

    it('should return defaults when no profile exists', async () => {
      const chain = mockQueryChain({ data: null, error: new Error('No rows') });
      mockSupabase.from.mockReturnValue(chain);

      const profile = await service.getSpiritualProfileCompleteness(mockUserId);

      expect(profile).toEqual({
        completeness_score: 0,
        has_palmistry: false,
        has_astrology: false,
        has_numerology: false,
        has_handwriting_analysis: false
      });
    });
  });
});
