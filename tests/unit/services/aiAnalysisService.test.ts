/**
 * Unit tests for AI Analysis Service
 * Tests spiritual analysis, API integration, and data processing
 */

import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import { aiAnalysisService, AIAnalysisService } from '../../../src/services/aiAnalysisService';

// Mock Supabase
const mockSupabase = {
  from: jest.fn(),
  functions: {
    invoke: jest.fn()
  }
};

jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabase)
}));

// Mock fetch for API calls
global.fetch = jest.fn() as jest.MockedFunction<typeof fetch>;

describe('AIAnalysisService', () => {
  let service: AIAnalysisService;
  const mockUserId = 'test-user-123';

  beforeEach(() => {
    service = AIAnalysisService.getInstance();
    jest.clearAllMocks();
    
    // Setup default Supabase mocks
    const mockUpsert = jest.fn().mockResolvedValue({ data: null, error: null });
    const mockInsert = jest.fn().mockResolvedValue({ data: null, error: null });
    const mockSelect = jest.fn().mockReturnValue({
      eq: jest.fn().mockReturnValue({
        order: jest.fn().mockResolvedValue({ data: [], error: null })
      })
    });

    mockSupabase.from.mockReturnValue({
      upsert: mockUpsert,
      insert: mockInsert,
      select: mockSelect
    });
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
  });

  describe('Astrology Analysis', () => {
    const mockAstrologyData = {
      dateOfBirth: '1990-01-01',
      timeOfBirth: '10:30',
      placeOfBirth: 'New York, NY',
      fullName: 'John Doe',
      userId: mockUserId
    };

    it('should start astrology analysis successfully', async () => {
      // Mock successful API response
      (fetch as jest.MockedFunction<typeof fetch>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          content: [{
            text: JSON.stringify({
              personality_traits: { leadership: 'strong', creativity: 'high' },
              relationship_compatibility: { communication_style: 'direct' },
              spiritual_insights: { karmic_lessons: 'trust and patience' }
            })
          }]
        })
      } as Response);

      await service.startAstrologyAnalysis(mockAstrologyData);

      // Verify API call was made
      expect(fetch).toHaveBeenCalledWith(
        'https://api.anthropic.com/v1/messages',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'anthropic-version': '2023-06-01'
          })
        })
      );

      // Verify database operations
      expect(mockSupabase.from).toHaveBeenCalledWith('ai_analysis_status');
      expect(mockSupabase.from).toHaveBeenCalledWith('personal_predictions');
    });

    it('should handle API errors gracefully', async () => {
      // Mock API error
      (fetch as jest.MockedFunction<typeof fetch>).mockResolvedValueOnce({
        ok: false,
        status: 500,
        text: async () => 'Internal Server Error'
      } as Response);

      await service.startAstrologyAnalysis(mockAstrologyData);

      // Should update status to failed
      expect(mockSupabase.from).toHaveBeenCalledWith('ai_analysis_status');
    });

    it('should create comprehensive astrology prompt', async () => {
      (fetch as jest.MockedFunction<typeof fetch>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          content: [{ text: '{"test": "response"}' }]
        })
      } as Response);

      await service.startAstrologyAnalysis(mockAstrologyData);

      const call = (fetch as jest.MockedFunction<typeof fetch>).mock.calls[0];
      const body = JSON.parse(call[1]?.body as string);
      
      expect(body.messages[0].content).toContain('Vedic astrologer');
      expect(body.messages[0].content).toContain(mockAstrologyData.fullName);
      expect(body.messages[0].content).toContain(mockAstrologyData.dateOfBirth);
      expect(body.messages[0].content).toContain('Personality Traits');
      expect(body.messages[0].content).toContain('Relationship Compatibility');
    });
  });

  describe('Palmistry Analysis', () => {
    const mockPalmImages = {
      leftPalm: 'data:image/jpeg;base64,/9j/4AAQSkZJRg...',
      rightPalm: 'data:image/jpeg;base64,/9j/4AAQSkZJRg...'
    };

    it('should start palmistry analysis successfully', async () => {
      (fetch as jest.MockedFunction<typeof fetch>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          content: [{
            text: JSON.stringify({
              hand_type: 'Earth',
              major_lines: { heart_line: 'deep and clear', head_line: 'straight' },
              relationship_insights: { compatibility: 'high emotional intelligence' }
            })
          }]
        })
      } as Response);

      await service.startPalmistryAnalysis(mockUserId, mockPalmImages);

      expect(fetch).toHaveBeenCalled();
      expect(mockSupabase.from).toHaveBeenCalledWith('ai_analysis_status');
      expect(mockSupabase.from).toHaveBeenCalledWith('personal_predictions');
    });

    it('should handle missing palm images', async () => {
      const invalidImages = { leftPalm: '', rightPalm: '' };

      (fetch as jest.MockedFunction<typeof fetch>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          content: [{ text: '{"test": "response"}' }]
        })
      } as Response);

      await service.startPalmistryAnalysis(mockUserId, invalidImages);

      // Should still proceed with analysis (template analysis)
      expect(fetch).toHaveBeenCalled();
    });
  });

  describe('Numerology Analysis', () => {
    const mockNumerologyData = {
      fullName: 'John Doe',
      dateOfBirth: '1990-01-01'
    };

    it('should start numerology analysis successfully', async () => {
      (fetch as jest.MockedFunction<typeof fetch>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          content: [{
            text: JSON.stringify({
              life_path_number: 7,
              expression_number: 3,
              soul_urge_number: 5,
              compatibility_insights: { best_matches: [2, 6, 9] }
            })
          }]
        })
      } as Response);

      await service.startNumerologyAnalysis(mockUserId, mockNumerologyData);

      expect(fetch).toHaveBeenCalled();
      
      const call = (fetch as jest.MockedFunction<typeof fetch>).mock.calls[0];
      const body = JSON.parse(call[1]?.body as string);
      
      expect(body.messages[0].content).toContain('Life Path Number');
      expect(body.messages[0].content).toContain('Expression Number');
      expect(body.messages[0].content).toContain(mockNumerologyData.fullName);
    });

    it('should calculate numerology correctly in prompt', async () => {
      (fetch as jest.MockedFunction<typeof fetch>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ content: [{ text: '{}' }] })
      } as Response);

      await service.startNumerologyAnalysis(mockUserId, mockNumerologyData);

      const call = (fetch as jest.MockedFunction<typeof fetch>).mock.calls[0];
      const body = JSON.parse(call[1]?.body as string);
      
      expect(body.messages[0].content).toContain('Calculation from birth date');
      expect(body.messages[0].content).toContain('Calculation from full name');
      expect(body.messages[0].content).toContain('Personal Year Analysis');
    });
  });

  describe('Analysis Status Management', () => {
    it('should get analysis status for user', async () => {
      const mockStatusData = [
        { analysis_type: 'astrology', status: 'completed' },
        { analysis_type: 'palmistry', status: 'processing' }
      ];

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: mockStatusData,
            error: null
          })
        })
      });

      const status = await service.getAnalysisStatus(mockUserId);

      expect(status).toEqual({
        astrology: { type: 'astrology', status: 'completed' },
        palmistry: { type: 'palmistry', status: 'processing' }
      });
    });

    it('should handle database errors in status retrieval', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: new Error('Database error')
          })
        })
      });

      const status = await service.getAnalysisStatus(mockUserId);

      expect(status).toEqual({});
    });
  });

  describe('Analysis Results Retrieval', () => {
    it('should get completed analysis results', async () => {
      const mockResultsData = [
        {
          prediction_type: 'astrology',
          prediction_data: { personality: 'analytical' },
          generated_at: '2023-01-01T00:00:00Z',
          confidence_score: 0.85
        }
      ];

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              order: jest.fn().mockResolvedValue({
                data: mockResultsData,
                error: null
              })
            })
          })
        })
      });

      const results = await service.getAnalysisResults(mockUserId);

      expect(results.astrology).toEqual({
        data: { personality: 'analytical' },
        generated_at: '2023-01-01T00:00:00Z',
        confidence_score: 0.85
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle network failures', async () => {
      (fetch as jest.MockedFunction<typeof fetch>).mockRejectedValueOnce(
        new Error('Network error')
      );

      const astrologyData = {
        dateOfBirth: '1990-01-01',
        timeOfBirth: '10:30',
        placeOfBirth: 'New York',
        fullName: 'John Doe',
        userId: mockUserId
      };

      await service.startAstrologyAnalysis(astrologyData);

      // Should update status to failed
      expect(mockSupabase.from).toHaveBeenCalledWith('ai_analysis_status');
    });

    it('should handle malformed JSON responses', async () => {
      (fetch as jest.MockedFunction<typeof fetch>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          content: [{ text: 'invalid json content' }]
        })
      } as Response);

      const astrologyData = {
        dateOfBirth: '1990-01-01',
        timeOfBirth: '10:30',
        placeOfBirth: 'New York',
        fullName: 'John Doe',
        userId: mockUserId
      };

      await service.startAstrologyAnalysis(astrologyData);

      // Should still store result as structured text
      expect(mockSupabase.from).toHaveBeenCalledWith('personal_predictions');
    });
  });

  describe('Performance and Rate Limiting', () => {
    it('should handle rate limiting gracefully', async () => {
      (fetch as jest.MockedFunction<typeof fetch>).mockResolvedValueOnce({
        ok: false,
        status: 429,
        text: async () => 'Rate limit exceeded'
      } as Response);

      const astrologyData = {
        dateOfBirth: '1990-01-01',
        timeOfBirth: '10:30',
        placeOfBirth: 'New York',
        fullName: 'John Doe',
        userId: mockUserId
      };

      await service.startAstrologyAnalysis(astrologyData);

      // Should update status to failed with rate limit error
      expect(mockSupabase.from).toHaveBeenCalledWith('ai_analysis_status');
    });

    it('should use appropriate model and token limits', async () => {
      (fetch as jest.MockedFunction<typeof fetch>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ content: [{ text: '{}' }] })
      } as Response);

      const astrologyData = {
        dateOfBirth: '1990-01-01',
        timeOfBirth: '10:30',
        placeOfBirth: 'New York',
        fullName: 'John Doe',
        userId: mockUserId
      };

      await service.startAstrologyAnalysis(astrologyData);

      const call = (fetch as jest.MockedFunction<typeof fetch>).mock.calls[0];
      const body = JSON.parse(call[1]?.body as string);
      
      expect(body.model).toBe('claude-3-sonnet-20240229');
      expect(body.max_tokens).toBe(4000);
    });
  });
});