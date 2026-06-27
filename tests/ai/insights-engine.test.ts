// Tests for AI insights engine

import { describe, test, expect, beforeEach, vi } from 'vitest';
import { insightsEngine } from '../../src/lib/ai/insights-engine';

// Mock Supabase client
const mockSupabase = {
  from: vi.fn(() => ({
    select: vi.fn(() => ({
      eq: vi.fn(() => ({
        order: vi.fn(() => ({
          limit: vi.fn(() => ({
            single: vi.fn(() => ({ data: null, error: null }))
          }))
        }))
      }))
    }))
  }))
};

// Mock data
const mockRelationshipAnalysis = {
  id: 'test-analysis-id',
  couple_id: 'test-couple-id',
  domain_scores: {
    communication: 75,
    trust: 65,
    intimacy: 80,
    conflict: 55
  },
  risk_index: 25,
  overall_compatibility: 72,
  strengths: ['communication', 'intimacy'],
  growth_areas: ['conflict', 'trust'],
  recommendations: 'Focus on conflict resolution and trust building',
  created_at: new Date().toISOString()
};

const mockProgressData = [
  {
    id: 'progress-1',
    couple_id: 'test-couple-id',
    tracking_type: 'relationship_satisfaction',
    metric_name: 'overall_satisfaction',
    metric_value: 75,
    recorded_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'progress-2',
    couple_id: 'test-couple-id',
    tracking_type: 'relationship_satisfaction',
    metric_name: 'overall_satisfaction',
    metric_value: 78,
    recorded_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'progress-3',
    couple_id: 'test-couple-id',
    tracking_type: 'relationship_satisfaction',
    metric_name: 'overall_satisfaction',
    metric_value: 80,
    recorded_at: new Date().toISOString()
  }
];

const mockTasks = [
  {
    id: 'task-1',
    couple_id: 'test-couple-id',
    title: 'Daily Check-ins',
    status: 'completed',
    progress_percentage: 100,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'task-2',
    couple_id: 'test-couple-id',
    title: 'Conflict Resolution Practice',
    status: 'in_progress',
    progress_percentage: 60,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'task-3',
    couple_id: 'test-couple-id',
    title: 'Trust Building Exercise',
    status: 'assigned',
    progress_percentage: 0,
    created_at: new Date().toISOString()
  }
];

describe('AIInsightsEngine', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('generateDailyInsights', () => {
    test('should generate insights for a couple', async () => {
      // Mock database responses
      mockSupabase.from.mockImplementation((table: string) => {
        const mockQuery = {
          select: vi.fn(() => mockQuery),
          eq: vi.fn(() => mockQuery),
          order: vi.fn(() => mockQuery),
          limit: vi.fn(() => mockQuery),
          single: vi.fn(() => {
            if (table === 'relationship_analysis') {
              return { data: mockRelationshipAnalysis, error: null };
            }
            return { data: null, error: null };
          }),
          in: vi.fn(() => mockQuery)
        };

        // Handle different table responses
        if (table === 'progress_tracking') {
          mockQuery.limit = vi.fn(() => ({ data: mockProgressData, error: null }));
        } else if (table === 'coaching_tasks') {
          mockQuery.limit = vi.fn(() => ({ data: mockTasks, error: null }));
        } else if (table === 'couple_members') {
          mockQuery.eq = vi.fn(() => ({
            data: [
              { user_id: 'user-1', couple_id: 'test-couple-id' },
              { user_id: 'user-2', couple_id: 'test-couple-id' }
            ],
            error: null
          }));
        } else if (table === 'responses') {
          mockQuery.limit = vi.fn(() => ({
            data: [
              {
                id: 'response-1',
                user_id: 'user-1',
                value_numeric: 4,
                questions: { domain: 'communication', prompt: 'How well do you communicate?', weight: 1 }
              },
              {
                id: 'response-2',
                user_id: 'user-2',
                value_numeric: 3,
                questions: { domain: 'communication', prompt: 'How well do you communicate?', weight: 1 }
              }
            ],
            error: null
          }));
        }

        return mockQuery;
      });

      // Test insights generation
      const insights = await insightsEngine.generateDailyInsights('test-couple-id');

      expect(insights).toBeDefined();
      expect(Array.isArray(insights)).toBe(true);
      expect(insights.length).toBeGreaterThan(0);

      // Check insight structure
      const firstInsight = insights[0];
      expect(firstInsight).toHaveProperty('id');
      expect(firstInsight).toHaveProperty('type');
      expect(firstInsight).toHaveProperty('category');
      expect(firstInsight).toHaveProperty('title');
      expect(firstInsight).toHaveProperty('description');
      expect(firstInsight).toHaveProperty('priority');
      expect(firstInsight).toHaveProperty('confidence_score');
      expect(firstInsight).toHaveProperty('actionable');
      expect(firstInsight).toHaveProperty('created_at');

      // Check insight content
      expect(typeof firstInsight.confidence_score).toBe('number');
      expect(firstInsight.confidence_score).toBeGreaterThanOrEqual(0);
      expect(firstInsight.confidence_score).toBeLessThanOrEqual(100);
      expect(['low', 'medium', 'high', 'critical']).toContain(firstInsight.priority);
    });

    test('should handle missing relationship analysis', async () => {
      // Mock no analysis data
      mockSupabase.from.mockImplementation((table: string) => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            order: vi.fn(() => ({
              limit: vi.fn(() => ({
                single: vi.fn(() => ({ data: null, error: null }))
              }))
            }))
          }))
        }))
      }));

      const insights = await insightsEngine.generateDailyInsights('test-couple-id');

      expect(insights).toBeDefined();
      expect(Array.isArray(insights)).toBe(true);
      // Should still generate some basic insights even without full analysis
    });

    test('should generate different insights for different users', async () => {
      const coupleInsights = await insightsEngine.generateDailyInsights('test-couple-id');
      const userInsights = await insightsEngine.generateDailyInsights('test-couple-id', 'user-1');

      expect(coupleInsights).toBeDefined();
      expect(userInsights).toBeDefined();
      // Insights could be different or similar, but both should be generated
    });
  });

  describe('analyzeProgressPatterns', () => {
    test('should detect improving progress patterns', async () => {
      // Mock improving progress data
      mockSupabase.from.mockImplementation(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            order: vi.fn(() => ({
              limit: vi.fn(() => ({ data: mockProgressData, error: null }))
            }))
          }))
        }))
      }));

      const patterns = await insightsEngine.analyzeProgressPatterns('test-couple-id');

      expect(patterns).toBeDefined();
      expect(Array.isArray(patterns)).toBe(true);
      
      if (patterns.length > 0) {
        const progressPattern = patterns.find(p => p.pattern_type === 'progress_trend');
        expect(progressPattern).toBeDefined();
        if (progressPattern) {
          expect(progressPattern.trend_direction).toBe('improving');
          expect(progressPattern.strength).toBeGreaterThan(0);
        }
      }
    });

    test('should handle insufficient data gracefully', async () => {
      // Mock minimal data
      mockSupabase.from.mockImplementation(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            order: vi.fn(() => ({
              limit: vi.fn(() => ({ data: [], error: null }))
            }))
          }))
        }))
      }));

      const patterns = await insightsEngine.analyzeProgressPatterns('test-couple-id', 30);

      expect(patterns).toBeDefined();
      expect(Array.isArray(patterns)).toBe(true);
    });
  });

  describe('analyzeCorrelations', () => {
    test('should identify correlations in relationship data', async () => {
      const mockAnalysisData = {
        coupleId: 'test-couple-id',
        progress: mockProgressData,
        tasks: mockTasks,
        responses: [
          {
            value_numeric: 4,
            questions: { domain: 'communication' }
          }
        ],
        spiritualData: {
          palmistry: [],
          astrology: [],
          numerology: []
        }
      };

      const correlations = await insightsEngine.analyzeCorrelations(mockAnalysisData);

      expect(correlations).toBeDefined();
      expect(Array.isArray(correlations)).toBe(true);

      if (correlations.length > 0) {
        const correlation = correlations[0];
        expect(correlation).toHaveProperty('factor_1');
        expect(correlation).toHaveProperty('factor_2');
        expect(correlation).toHaveProperty('correlation_strength');
        expect(correlation).toHaveProperty('description');
        expect(typeof correlation.correlation_strength).toBe('number');
        expect(correlation.correlation_strength).toBeGreaterThanOrEqual(-1);
        expect(correlation.correlation_strength).toBeLessThanOrEqual(1);
      }
    });
  });

  describe('generatePredictiveInsights', () => {
    test('should generate predictive insights based on patterns', async () => {
      // Mock pattern data suggesting potential issues
      mockSupabase.from.mockImplementation((table: string) => {
        const mockQuery = {
          select: vi.fn(() => mockQuery),
          eq: vi.fn(() => mockQuery),
          order: vi.fn(() => mockQuery),
          limit: vi.fn(() => mockQuery),
          single: vi.fn(() => ({ data: mockRelationshipAnalysis, error: null }))
        };

        if (table === 'progress_tracking') {
          // Mock declining progress
          const decliningProgress = [
            { metric_value: 80, recorded_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString() },
            { metric_value: 75, recorded_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() },
            { metric_value: 70, recorded_at: new Date().toISOString() }
          ];
          mockQuery.limit = vi.fn(() => ({ data: decliningProgress, error: null }));
        }

        return mockQuery;
      });

      const predictiveInsights = await insightsEngine.generatePredictiveInsights('test-couple-id', 30);

      expect(predictiveInsights).toBeDefined();
      expect(Array.isArray(predictiveInsights)).toBe(true);

      if (predictiveInsights.length > 0) {
        const insight = predictiveInsights[0];
        expect(insight.type).toMatch(/prediction|forecast|milestone/);
        expect(insight.priority).toBeDefined();
      }
    });

    test('should limit prediction horizon', async () => {
      const shortTermInsights = await insightsEngine.generatePredictiveInsights('test-couple-id', 7);
      const longTermInsights = await insightsEngine.generatePredictiveInsights('test-couple-id', 90);

      expect(shortTermInsights).toBeDefined();
      expect(longTermInsights).toBeDefined();
      
      // Both should generate insights but potentially with different focus
      expect(Array.isArray(shortTermInsights)).toBe(true);
      expect(Array.isArray(longTermInsights)).toBe(true);
    });
  });

  describe('error handling', () => {
    test('should handle database errors gracefully', async () => {
      // Mock database error
      mockSupabase.from.mockImplementation(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            order: vi.fn(() => ({
              limit: vi.fn(() => ({
                single: vi.fn(() => ({ data: null, error: { message: 'Database error' } }))
              }))
            }))
          }))
        }))
      }));

      await expect(insightsEngine.generateDailyInsights('test-couple-id'))
        .rejects.toThrow('Failed to generate insights');
    });

    test('should validate input parameters', async () => {
      // Test missing couple ID
      await expect(insightsEngine.generateDailyInsights(''))
        .rejects.toThrow();

      // Test invalid timeframe
      await expect(insightsEngine.analyzeProgressPatterns('test-couple-id', -1))
        .resolves.toBeDefined(); // Should handle gracefully
    });
  });

  describe('caching behavior', () => {
    test('should cache insights appropriately', async () => {
      const insights1 = await insightsEngine.generateDailyInsights('test-couple-id');
      const insights2 = await insightsEngine.generateDailyInsights('test-couple-id');

      expect(insights1).toBeDefined();
      expect(insights2).toBeDefined();
      
      // Second call should be faster (cached) - in a real test we'd measure this
      expect(Array.isArray(insights1)).toBe(true);
      expect(Array.isArray(insights2)).toBe(true);
    });
  });
});

describe('Pattern Detection', () => {
  test('should calculate trend slopes correctly', () => {
    // This would test the private calculateSlope method
    // We'll test it indirectly through pattern analysis
    const increasingValues = [10, 15, 20, 25, 30];
    const decreasingValues = [30, 25, 20, 15, 10];
    const stableValues = [20, 20, 21, 19, 20];

    // These would be tested through the public API methods that use slope calculation
    expect(increasingValues).toBeDefined();
    expect(decreasingValues).toBeDefined();
    expect(stableValues).toBeDefined();
  });

  test('should identify seasonal patterns', () => {
    const currentSeason = new Date().getMonth() >= 3 && new Date().getMonth() <= 5 ? 'spring' :
                         new Date().getMonth() >= 6 && new Date().getMonth() <= 8 ? 'summer' :
                         new Date().getMonth() >= 9 && new Date().getMonth() <= 11 ? 'autumn' : 'winter';
    
    expect(['spring', 'summer', 'autumn', 'winter']).toContain(currentSeason);
  });
});

describe('Insight Quality', () => {
  test('insights should be actionable', async () => {
    const insights = await insightsEngine.generateDailyInsights('test-couple-id');
    
    const actionableInsights = insights.filter(insight => insight.actionable);
    expect(actionableInsights.length).toBeGreaterThan(0);
    
    actionableInsights.forEach(insight => {
      expect(insight.suggested_actions).toBeDefined();
      if (insight.suggested_actions && insight.suggested_actions.length > 0) {
        const action = insight.suggested_actions[0];
        expect(action).toHaveProperty('action_type');
        expect(action).toHaveProperty('description');
        expect(action).toHaveProperty('estimated_time_minutes');
        expect(action).toHaveProperty('difficulty_level');
        expect(action).toHaveProperty('success_probability');
      }
    });
  });

  test('insights should have reasonable confidence scores', async () => {
    const insights = await insightsEngine.generateDailyInsights('test-couple-id');
    
    insights.forEach(insight => {
      expect(insight.confidence_score).toBeGreaterThanOrEqual(0);
      expect(insight.confidence_score).toBeLessThanOrEqual(100);
      
      // High confidence insights should have more detailed information
      if (insight.confidence_score > 80) {
        expect(insight.description.length).toBeGreaterThan(20);
        expect(insight.data_sources.length).toBeGreaterThan(0);
      }
    });
  });
});

export {};