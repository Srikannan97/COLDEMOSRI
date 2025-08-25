// Tests for Smart Goal Engine

import { describe, test, expect, beforeEach, vi } from 'vitest';
import { goalEngine } from '../../src/lib/ai/goal-engine';
import type { SmartGoal, GoalSuggestion } from '../../src/types/ai-insights';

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
    })),
    insert: vi.fn(() => ({
      select: vi.fn(() => ({
        single: vi.fn(() => ({ data: { id: 'test-goal-id' }, error: null }))
      }))
    })),
    update: vi.fn(() => ({
      eq: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn(() => ({ data: {}, error: null }))
        }))
      }))
    }))
  }))
};

// Mock relationship analysis data
const mockAnalysis = {
  analysis: {
    overall_compatibility: 75,
    domain_scores: {
      communication: 60,
      trust: 80,
      intimacy: 70,
      conflict: 45
    },
    strengths: ['trust', 'intimacy'],
    growth_areas: ['conflict', 'communication'],
    recommendations: 'Focus on conflict resolution skills'
  },
  progress: [
    {
      id: 'progress-1',
      metric_value: 75,
      recorded_at: new Date().toISOString()
    }
  ],
  tasks: [
    {
      id: 'task-1',
      title: 'Practice active listening',
      status: 'completed'
    },
    {
      id: 'task-2',
      title: 'Conflict resolution exercise',
      status: 'in_progress'
    }
  ]
};

describe('SmartGoalEngine', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('generateGoalSuggestions', () => {
    test('should generate relevant goal suggestions', async () => {
      // Mock database responses
      mockSupabase.from.mockImplementation((table: string) => {
        const mockQuery = {
          select: vi.fn(() => mockQuery),
          eq: vi.fn(() => mockQuery),
          order: vi.fn(() => mockQuery),
          limit: vi.fn(() => mockQuery),
          single: vi.fn(() => {
            if (table === 'relationship_analysis') {
              return { data: mockAnalysis.analysis, error: null };
            }
            return { data: null, error: null };
          })
        };

        if (table === 'progress_tracking') {
          mockQuery.limit = vi.fn(() => ({ data: mockAnalysis.progress, error: null }));
        } else if (table === 'coaching_tasks') {
          mockQuery.limit = vi.fn(() => ({ data: mockAnalysis.tasks, error: null }));
        }

        return mockQuery;
      });

      const suggestions = await goalEngine.generateGoalSuggestions('test-couple-id');

      expect(suggestions).toBeDefined();
      expect(Array.isArray(suggestions)).toBe(true);
      expect(suggestions.length).toBeGreaterThan(0);

      // Check suggestion structure
      const suggestion = suggestions[0];
      expect(suggestion).toHaveProperty('suggested_goal');
      expect(suggestion).toHaveProperty('reasoning');
      expect(suggestion).toHaveProperty('urgency_score');
      expect(suggestion).toHaveProperty('feasibility_score');
      expect(suggestion).toHaveProperty('impact_score');

      // Validate suggested goal structure
      const goal = suggestion.suggested_goal;
      expect(goal).toHaveProperty('goal_type');
      expect(goal).toHaveProperty('specific');
      expect(goal).toHaveProperty('measurable');
      expect(goal).toHaveProperty('achievable');
      expect(goal).toHaveProperty('relevant');
      expect(goal).toHaveProperty('time_bound');
    });

    test('should prioritize high-impact opportunities', async () => {
      const suggestions = await goalEngine.generateGoalSuggestions('test-couple-id');
      
      if (suggestions.length > 1) {
        // Suggestions should be sorted by priority (combination of urgency, feasibility, impact)
        const firstSuggestion = suggestions[0];
        const secondSuggestion = suggestions[1];
        
        const firstScore = (firstSuggestion.urgency_score + firstSuggestion.feasibility_score + firstSuggestion.impact_score) / 3;
        const secondScore = (secondSuggestion.urgency_score + secondSuggestion.feasibility_score + secondSuggestion.impact_score) / 3;
        
        expect(firstScore).toBeGreaterThanOrEqual(secondScore);
      }
    });

    test('should focus on specific domains when provided', async () => {
      const focusAreas = ['communication', 'conflict'];
      const suggestions = await goalEngine.generateGoalSuggestions('test-couple-id', focusAreas);

      expect(suggestions).toBeDefined();
      
      // All suggestions should relate to the focus areas
      suggestions.forEach(suggestion => {
        const goalType = suggestion.suggested_goal.goal_type;
        const isRelevant = goalType?.includes('communication') || 
                          goalType?.includes('conflict') ||
                          suggestion.reasoning.toLowerCase().includes('communication') ||
                          suggestion.reasoning.toLowerCase().includes('conflict');
        expect(isRelevant).toBe(true);
      });
    });
  });

  describe('analyzeAssessmentGaps', () => {
    test('should identify low-scoring domains', async () => {
      // Mock relationship analysis with clear gaps
      const analysisWithGaps = {
        ...mockAnalysis.analysis,
        domain_scores: {
          communication: 45, // Low score
          trust: 80,
          intimacy: 70,
          conflict: 35 // Very low score
        }
      };

      mockSupabase.from.mockImplementation(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            order: vi.fn(() => ({
              limit: vi.fn(() => ({
                single: vi.fn(() => ({ data: analysisWithGaps, error: null }))
              }))
            }))
          }))
        }))
      }));

      const suggestions = await goalEngine.analyzeAssessmentGaps('test-couple-id');

      expect(suggestions).toBeDefined();
      expect(Array.isArray(suggestions)).toBe(true);
      expect(suggestions.length).toBeGreaterThan(0);

      // Should prioritize the lowest scoring domains
      const conflictGoals = suggestions.filter(s => 
        s.reasoning.toLowerCase().includes('conflict') || 
        s.suggested_goal.goal_type === 'conflict_resolution'
      );
      expect(conflictGoals.length).toBeGreaterThan(0);

      // Check that suggestions address the gaps
      suggestions.forEach(suggestion => {
        expect(suggestion.reasoning).toContain('score');
        expect(suggestion.urgency_score).toBeGreaterThan(50); // High urgency for gaps
      });
    });

    test('should handle missing analysis data', async () => {
      mockSupabase.from.mockImplementation(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            order: vi.fn(() => ({
              limit: vi.fn(() => ({
                single: vi.fn(() => ({ data: null, error: { code: 'PGRST116' } }))
              }))
            }))
          }))
        }))
      }));

      const suggestions = await goalEngine.analyzeAssessmentGaps('test-couple-id');

      expect(suggestions).toBeDefined();
      expect(Array.isArray(suggestions)).toBe(true);
      expect(suggestions.length).toBe(0); // Should return empty array for no data
    });
  });

  describe('applySMARTFramework', () => {
    test('should create well-structured SMART goals', async () => {
      const goalIdea = "We want to communicate better and have fewer arguments";
      const smartGoal = await goalEngine.applySMARTFramework(goalIdea, 'test-couple-id');

      expect(smartGoal).toBeDefined();
      expect(smartGoal).toHaveProperty('id');
      expect(smartGoal).toHaveProperty('couple_id', 'test-couple-id');

      // Check SMART criteria
      expect(smartGoal.specific).toBeDefined();
      expect(smartGoal.specific.length).toBeGreaterThan(10);
      
      expect(smartGoal.measurable).toBeDefined();
      expect(Array.isArray(smartGoal.measurable)).toBe(true);
      expect(smartGoal.measurable.length).toBeGreaterThan(0);
      
      expect(smartGoal.achievable).toBe(true);
      expect(smartGoal.achievable_reasoning).toBeDefined();
      
      expect(smartGoal.relevant).toBeDefined();
      
      expect(smartGoal.time_bound).toBeDefined();
      expect(smartGoal.time_bound.target_date).toBeDefined();
      expect(smartGoal.time_bound.milestones).toBeDefined();
      expect(Array.isArray(smartGoal.time_bound.milestones)).toBe(true);

      // Check AI enhancements
      expect(smartGoal.ai_generated).toBe(true);
      expect(smartGoal.ai_confidence).toBeGreaterThan(0);
      expect(smartGoal.ai_confidence).toBeLessThanOrEqual(100);
      
      expect(smartGoal.spiritual_alignment).toBeDefined();
      expect(smartGoal.partner_alignment).toBeDefined();
      expect(smartGoal.seasonal_consideration).toBeDefined();

      // Check goal type classification
      expect(smartGoal.goal_type).toBeDefined();
      expect(['communication_improvement', 'conflict_resolution']).toContain(smartGoal.goal_type);
    });

    test('should create appropriate milestones', async () => {
      const goalIdea = "Build more trust in our relationship";
      const smartGoal = await goalEngine.applySMARTFramework(goalIdea, 'test-couple-id');

      const milestones = smartGoal.time_bound.milestones;
      expect(milestones.length).toBeGreaterThan(0);
      expect(milestones.length).toBeLessThanOrEqual(5); // Reasonable number

      milestones.forEach((milestone, index) => {
        expect(milestone).toHaveProperty('id');
        expect(milestone).toHaveProperty('description');
        expect(milestone).toHaveProperty('target_date');
        expect(milestone).toHaveProperty('completed', false);
        expect(milestone).toHaveProperty('success_criteria');
        expect(Array.isArray(milestone.success_criteria)).toBe(true);

        // Milestones should be chronologically ordered
        if (index > 0) {
          const prevDate = new Date(milestones[index - 1].target_date);
          const currentDate = new Date(milestone.target_date);
          expect(currentDate.getTime()).toBeGreaterThan(prevDate.getTime());
        }
      });
    });
  });

  describe('analyzePartnerAlignment', () => {
    test('should assess partner compatibility for goals', async () => {
      const alignment = await goalEngine.analyzePartnerAlignment('test-couple-id', 'test-goal-id');

      expect(alignment).toBeDefined();
      expect(alignment).toHaveProperty('both_partners_aligned');
      expect(typeof alignment.both_partners_aligned).toBe('boolean');

      expect(alignment).toHaveProperty('individual_commitment_scores');
      expect(alignment.individual_commitment_scores).toHaveProperty('partner_a');
      expect(alignment.individual_commitment_scores).toHaveProperty('partner_b');
      
      expect(alignment.individual_commitment_scores.partner_a).toBeGreaterThanOrEqual(0);
      expect(alignment.individual_commitment_scores.partner_a).toBeLessThanOrEqual(100);
      expect(alignment.individual_commitment_scores.partner_b).toBeGreaterThanOrEqual(0);
      expect(alignment.individual_commitment_scores.partner_b).toBeLessThanOrEqual(100);

      expect(alignment).toHaveProperty('shared_motivation');
      expect(alignment.shared_motivation.length).toBeGreaterThan(0);

      expect(alignment).toHaveProperty('individual_motivations');
      expect(alignment.individual_motivations).toHaveProperty('partner_a');
      expect(alignment.individual_motivations).toHaveProperty('partner_b');
    });
  });

  describe('optimizeForSeason', () => {
    test('should adapt goals for current season', async () => {
      const originalGoal: SmartGoal = {
        id: 'test-goal',
        couple_id: 'test-couple',
        goal_type: 'shared_experience',
        status: 'draft',
        specific: 'Plan more activities together',
        measurable: [],
        achievable: true,
        achievable_reasoning: 'We have time',
        relevant: 'Important for connection',
        time_bound: {
          target_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          milestones: []
        },
        ai_generated: true,
        ai_confidence: 80,
        spiritual_alignment: {
          alignment_score: 70,
          relevant_insights: [],
          spiritual_practices: [],
          energy_considerations: ''
        },
        partner_alignment: {
          both_partners_aligned: true,
          individual_commitment_scores: { partner_a: 80, partner_b: 75 },
          shared_motivation: 'Connection',
          individual_motivations: { partner_a: 'Fun', partner_b: 'Bonding' }
        },
        seasonal_consideration: {
          seasonal_relevance: 50,
          optimal_seasons: [],
          seasonal_challenges: [],
          adaptation_strategies: []
        },
        progress_percentage: 0,
        last_updated: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const optimizedGoal = await goalEngine.optimizeForSeason(originalGoal);

      expect(optimizedGoal).toBeDefined();
      expect(optimizedGoal.seasonal_consideration.seasonal_relevance).toBeGreaterThan(0);
      expect(optimizedGoal.seasonal_consideration.optimal_seasons.length).toBeGreaterThan(0);
      expect(optimizedGoal.seasonal_consideration.adaptation_strategies.length).toBeGreaterThan(0);

      // Timeline might be adjusted based on seasonal considerations
      expect(optimizedGoal.time_bound.target_date).toBeDefined();
    });
  });

  describe('saveGoal', () => {
    test('should save goal and initialize milestone tracking', async () => {
      const testGoal: SmartGoal = {
        id: 'test-goal-id',
        couple_id: 'test-couple-id',
        goal_type: 'communication_improvement',
        status: 'draft',
        specific: 'Improve daily communication',
        measurable: [],
        achievable: true,
        achievable_reasoning: 'Realistic approach',
        relevant: 'Important for relationship',
        time_bound: {
          target_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
          milestones: [
            {
              id: 'milestone-1',
              description: 'Start daily check-ins',
              target_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
              completed: false,
              success_criteria: ['Complete 7 consecutive days']
            }
          ]
        },
        ai_generated: true,
        ai_confidence: 85,
        spiritual_alignment: {
          alignment_score: 70,
          relevant_insights: [],
          spiritual_practices: [],
          energy_considerations: ''
        },
        partner_alignment: {
          both_partners_aligned: true,
          individual_commitment_scores: { partner_a: 85, partner_b: 80 },
          shared_motivation: 'Better communication',
          individual_motivations: { partner_a: 'Understanding', partner_b: 'Connection' }
        },
        seasonal_consideration: {
          seasonal_relevance: 60,
          optimal_seasons: ['spring'],
          seasonal_challenges: [],
          adaptation_strategies: []
        },
        progress_percentage: 0,
        last_updated: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const savedGoal = await goalEngine.saveGoal(testGoal);

      expect(savedGoal).toBeDefined();
      expect(savedGoal.id).toBe(testGoal.id);
      
      // Verify database calls
      expect(mockSupabase.from).toHaveBeenCalledWith('ai_smart_goals');
      expect(mockSupabase.from).toHaveBeenCalledWith('goal_milestones');
    });
  });

  describe('updateGoalProgress', () => {
    test('should update goal progress and milestones', async () => {
      const goalData = {
        id: 'test-goal-id',
        progress_percentage: 50,
        time_bound: {
          milestones: [
            {
              id: 'milestone-1',
              completed: false,
              description: 'First milestone'
            }
          ]
        },
        status: 'active',
        last_updated: new Date().toISOString()
      };

      mockSupabase.from.mockImplementation(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn(() => ({ data: { goal_data: goalData }, error: null }))
          }))
        })),
        update: vi.fn(() => ({
          eq: vi.fn(() => ({
            select: vi.fn(() => ({
              single: vi.fn(() => ({ data: { goal_data: goalData }, error: null }))
            }))
          }))
        }))
      }));

      const updatedGoal = await goalEngine.updateGoalProgress('test-goal-id', {
        progress_percentage: 75,
        milestone_id: 'milestone-1',
        completed: true
      });

      expect(updatedGoal).toBeDefined();
      expect(mockSupabase.from).toHaveBeenCalledWith('ai_smart_goals');
    });

    test('should mark goal as completed when reaching 100%', async () => {
      const goalData = {
        id: 'test-goal-id',
        progress_percentage: 100,
        status: 'completed',
        completion_date: expect.any(String),
        time_bound: { milestones: [] }
      };

      const updatedGoal = await goalEngine.updateGoalProgress('test-goal-id', {
        progress_percentage: 100
      });

      // Goal should be marked as completed
      expect(updatedGoal?.status).toBe('completed');
      expect(updatedGoal?.completion_date).toBeDefined();
    });
  });

  describe('error handling', () => {
    test('should handle database errors gracefully', async () => {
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

      await expect(goalEngine.generateGoalSuggestions('test-couple-id'))
        .rejects.toThrow();
    });

    test('should validate input parameters', async () => {
      await expect(goalEngine.generateGoalSuggestions(''))
        .rejects.toThrow();

      await expect(goalEngine.applySMARTFramework('', 'test-couple-id'))
        .rejects.toThrow();
    });
  });

  describe('goal categorization', () => {
    test('should correctly categorize different types of goals', async () => {
      const testCases = [
        { idea: 'We need to communicate better', expected: 'communication_improvement' },
        { idea: 'Build more trust between us', expected: 'trust_building' },
        { idea: 'Improve our intimacy and connection', expected: 'intimacy_enhancement' },
        { idea: 'Learn to resolve conflicts better', expected: 'conflict_resolution' },
        { idea: 'Explore our spiritual side together', expected: 'spiritual_growth' },
        { idea: 'Plan more activities together', expected: 'shared_experience' }
      ];

      for (const testCase of testCases) {
        const goal = await goalEngine.applySMARTFramework(testCase.idea, 'test-couple-id');
        expect(goal.goal_type).toBe(testCase.expected);
      }
    });
  });
});

export {};