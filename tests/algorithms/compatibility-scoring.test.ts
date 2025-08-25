import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import * as compatibilityEngine from '../../src/lib/ai/compatibility-scoring-engine';

// Mock external dependencies
jest.mock('../../src/lib/database', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(),
      insert: jest.fn(),
      update: jest.fn(),
    })),
  },
}));

describe('Compatibility Scoring Engine', () => {
  const mockUserProfile1 = {
    id: 'user-123',
    psychological_profile: {
      personality_type: 'INTJ',
      openness: 8.2,
      conscientiousness: 9.1,
      extraversion: 3.5,
      agreeableness: 6.8,
      neuroticism: 2.9,
      emotional_intelligence: 8.7,
      attachment_style: 'secure',
      conflict_resolution: 'collaborative',
      communication_style: 'direct_thoughtful',
      values: ['growth', 'authenticity', 'intellectual_stimulation'],
      life_goals: ['career_advancement', 'deep_relationships', 'personal_development'],
    },
    spiritual_profile: {
      palmistry_analysis: {
        heart_line_type: 'deep_curved',
        head_line_type: 'long_straight',
        life_line_strength: 'strong',
        compatibility_indicators: ['emotional_depth', 'intellectual_focus', 'loyalty'],
      },
      astrology_chart: {
        sun_sign: 'Leo',
        moon_sign: 'Cancer',
        rising_sign: 'Virgo',
        venus_sign: 'Cancer',
        mars_sign: 'Scorpio',
        compatibility_elements: ['fire_water_balance', 'nurturing_energy'],
      },
      numerology_profile: {
        life_path: 7,
        destiny_number: 3,
        soul_urge: 9,
        personality_number: 5,
        compatibility_factors: ['spiritual_seeker', 'creative_expression'],
      },
      handwriting_traits: {
        writing_pressure: 'medium_heavy',
        letter_size: 'medium',
        slant: 'slight_right',
        spacing: 'balanced',
        traits: ['analytical', 'determined', 'empathetic'],
      },
    },
    lifestyle_preferences: {
      activity_level: 'moderate_active',
      social_preference: 'small_groups',
      work_life_balance: 'career_focused',
      travel_interest: 'high',
      cultural_interests: ['art', 'literature', 'technology'],
      health_consciousness: 8,
    },
    relationship_history: {
      longest_relationship: 36, // months
      relationship_count: 3,
      attachment_patterns: ['secure', 'some_avoidant_tendencies'],
      learning_growth: ['better_communication', 'emotional_availability'],
    },
  };

  const mockUserProfile2 = {
    id: 'user-456',
    psychological_profile: {
      personality_type: 'ENFP',
      openness: 9.3,
      conscientiousness: 6.2,
      extraversion: 8.8,
      agreeableness: 8.9,
      neuroticism: 4.1,
      emotional_intelligence: 9.2,
      attachment_style: 'secure',
      conflict_resolution: 'harmonizing',
      communication_style: 'expressive_warm',
      values: ['connection', 'authenticity', 'adventure'],
      life_goals: ['meaningful_relationships', 'creative_fulfillment', 'positive_impact'],
    },
    spiritual_profile: {
      palmistry_analysis: {
        heart_line_type: 'deep_branched',
        head_line_type: 'curved_creative',
        life_line_strength: 'strong',
        compatibility_indicators: ['emotional_expressiveness', 'creativity', 'intuition'],
      },
      astrology_chart: {
        sun_sign: 'Sagittarius',
        moon_sign: 'Gemini',
        rising_sign: 'Libra',
        venus_sign: 'Scorpio',
        mars_sign: 'Leo',
        compatibility_elements: ['fire_air_synergy', 'adventurous_spirit'],
      },
      numerology_profile: {
        life_path: 3,
        destiny_number: 7,
        soul_urge: 5,
        personality_number: 9,
        compatibility_factors: ['creative_expression', 'humanitarian_spirit'],
      },
      handwriting_traits: {
        writing_pressure: 'light_medium',
        letter_size: 'large',
        slant: 'right_leaning',
        spacing: 'wide',
        traits: ['optimistic', 'expressive', 'intuitive'],
      },
    },
    lifestyle_preferences: {
      activity_level: 'highly_active',
      social_preference: 'large_groups',
      work_life_balance: 'life_focused',
      travel_interest: 'very_high',
      cultural_interests: ['music', 'theater', 'philosophy'],
      health_consciousness: 7,
    },
    relationship_history: {
      longest_relationship: 24, // months
      relationship_count: 5,
      attachment_patterns: ['secure', 'some_anxious_tendencies'],
      learning_growth: ['consistency', 'deeper_commitment'],
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Overall Compatibility Calculation', () => {
    it('calculates overall compatibility score with proper weighting', async () => {
      const compatibility = await compatibilityEngine.calculateOverallCompatibility(
        mockUserProfile1,
        mockUserProfile2
      );

      expect(compatibility.overall_score).toBeGreaterThan(0);
      expect(compatibility.overall_score).toBeLessThanOrEqual(100);
      expect(compatibility.confidence_score).toBeGreaterThan(0.5);
      expect(compatibility.confidence_score).toBeLessThanOrEqual(1.0);
      
      // Should have all component scores
      expect(compatibility.psychological_compatibility).toBeDefined();
      expect(compatibility.spiritual_compatibility).toBeDefined();
      expect(compatibility.lifestyle_compatibility).toBeDefined();
      expect(compatibility.values_compatibility).toBeDefined();
    });

    it('provides detailed breakdown of compatibility factors', async () => {
      const compatibility = await compatibilityEngine.calculateOverallCompatibility(
        mockUserProfile1,
        mockUserProfile2
      );

      expect(compatibility.breakdown).toBeDefined();
      expect(compatibility.breakdown.strengths).toBeDefined();
      expect(compatibility.breakdown.challenges).toBeDefined();
      expect(compatibility.breakdown.growth_opportunities).toBeDefined();
      
      expect(Array.isArray(compatibility.breakdown.strengths)).toBe(true);
      expect(Array.isArray(compatibility.breakdown.challenges)).toBe(true);
      expect(Array.isArray(compatibility.breakdown.growth_opportunities)).toBe(true);
    });

    it('handles edge cases with minimal data', async () => {
      const minimalProfile = {
        id: 'user-minimal',
        psychological_profile: { personality_type: 'ISFJ' },
        spiritual_profile: {},
        lifestyle_preferences: {},
        relationship_history: {},
      };

      const compatibility = await compatibilityEngine.calculateOverallCompatibility(
        minimalProfile,
        mockUserProfile2
      );

      expect(compatibility.overall_score).toBeGreaterThanOrEqual(0);
      expect(compatibility.confidence_score).toBeLessThan(0.7); // Lower confidence with minimal data
      expect(compatibility.data_completeness).toBeLessThan(0.5);
    });
  });

  describe('Psychological Compatibility', () => {
    it('analyzes Big Five personality compatibility', async () => {
      const psychCompatibility = await compatibilityEngine.calculatePsychologicalCompatibility(
        mockUserProfile1.psychological_profile,
        mockUserProfile2.psychological_profile
      );

      expect(psychCompatibility.big_five_score).toBeDefined();
      expect(psychCompatibility.big_five_score).toBeGreaterThanOrEqual(0);
      expect(psychCompatibility.big_five_score).toBeLessThanOrEqual(100);
      
      // Should analyze each factor
      expect(psychCompatibility.factors.openness).toBeDefined();
      expect(psychCompatibility.factors.conscientiousness).toBeDefined();
      expect(psychCompatibility.factors.extraversion).toBeDefined();
      expect(psychCompatibility.factors.agreeableness).toBeDefined();
      expect(psychCompatibility.factors.neuroticism).toBeDefined();
    });

    it('evaluates personality type compatibility (Myers-Briggs)', async () => {
      const psychCompatibility = await compatibilityEngine.calculatePsychologicalCompatibility(
        mockUserProfile1.psychological_profile,
        mockUserProfile2.psychological_profile
      );

      expect(psychCompatibility.mbti_compatibility).toBeDefined();
      expect(psychCompatibility.mbti_compatibility.score).toBeGreaterThanOrEqual(0);
      expect(psychCompatibility.mbti_compatibility.score).toBeLessThanOrEqual(100);
      
      // INTJ-ENFP is typically a good match
      expect(psychCompatibility.mbti_compatibility.relationship_type).toBe('complement');
      expect(psychCompatibility.mbti_compatibility.score).toBeGreaterThan(70);
    });

    it('assesses attachment style compatibility', async () => {
      const psychCompatibility = await compatibilityEngine.calculatePsychologicalCompatibility(
        mockUserProfile1.psychological_profile,
        mockUserProfile2.psychological_profile
      );

      expect(psychCompatibility.attachment_compatibility).toBeDefined();
      
      // Both profiles have secure attachment - should be high compatibility
      expect(psychCompatibility.attachment_compatibility.score).toBeGreaterThan(85);
      expect(psychCompatibility.attachment_compatibility.stability_factor).toBeGreaterThan(0.9);
    });

    it('analyzes communication and conflict resolution styles', async () => {
      const psychCompatibility = await compatibilityEngine.calculatePsychologicalCompatibility(
        mockUserProfile1.psychological_profile,
        mockUserProfile2.psychological_profile
      );

      expect(psychCompatibility.communication_compatibility).toBeDefined();
      expect(psychCompatibility.communication_compatibility.style_match).toBeDefined();
      expect(psychCompatibility.communication_compatibility.conflict_resolution_synergy).toBeDefined();
      
      // Different but complementary styles should score moderately high
      expect(psychCompatibility.communication_compatibility.style_match).toBeGreaterThan(60);
      expect(psychCompatibility.communication_compatibility.style_match).toBeLessThan(90);
    });

    it('evaluates emotional intelligence compatibility', async () => {
      const psychCompatibility = await compatibilityEngine.calculatePsychologicalCompatibility(
        mockUserProfile1.psychological_profile,
        mockUserProfile2.psychological_profile
      );

      expect(psychCompatibility.emotional_intelligence_match).toBeDefined();
      
      // Both have high EI - should be compatible
      expect(psychCompatibility.emotional_intelligence_match).toBeGreaterThan(80);
    });
  });

  describe('Spiritual Compatibility', () => {
    it('analyzes palmistry compatibility', async () => {
      const spiritualCompatibility = await compatibilityEngine.calculateSpiritualCompatibility(
        mockUserProfile1.spiritual_profile,
        mockUserProfile2.spiritual_profile
      );

      expect(spiritualCompatibility.palmistry_score).toBeDefined();
      expect(spiritualCompatibility.palmistry_analysis).toBeDefined();
      
      expect(spiritualCompatibility.palmistry_analysis.heart_line_compatibility).toBeDefined();
      expect(spiritualCompatibility.palmistry_analysis.head_line_compatibility).toBeDefined();
      expect(spiritualCompatibility.palmistry_analysis.life_line_harmony).toBeDefined();
    });

    it('evaluates astrological compatibility', async () => {
      const spiritualCompatibility = await compatibilityEngine.calculateSpiritualCompatibility(
        mockUserProfile1.spiritual_profile,
        mockUserProfile2.spiritual_profile
      );

      expect(spiritualCompatibility.astrology_score).toBeDefined();
      expect(spiritualCompatibility.astrology_analysis).toBeDefined();
      
      // Leo-Sagittarius is typically a good fire sign match
      expect(spiritualCompatibility.astrology_analysis.sun_sign_compatibility).toBeGreaterThan(75);
      expect(spiritualCompatibility.astrology_analysis.element_harmony).toBe('strong');
      expect(spiritualCompatibility.astrology_analysis.venus_mars_synergy).toBeDefined();
    });

    it('calculates numerology compatibility', async () => {
      const spiritualCompatibility = await compatibilityEngine.calculateSpiritualCompatibility(
        mockUserProfile1.spiritual_profile,
        mockUserProfile2.spiritual_profile
      );

      expect(spiritualCompatibility.numerology_score).toBeDefined();
      expect(spiritualCompatibility.numerology_analysis).toBeDefined();
      
      expect(spiritualCompatibility.numerology_analysis.life_path_compatibility).toBeDefined();
      expect(spiritualCompatibility.numerology_analysis.destiny_harmony).toBeDefined();
      expect(spiritualCompatibility.numerology_analysis.soul_urge_resonance).toBeDefined();
    });

    it('analyzes handwriting compatibility', async () => {
      const spiritualCompatibility = await compatibilityEngine.calculateSpiritualCompatibility(
        mockUserProfile1.spiritual_profile,
        mockUserProfile2.spiritual_profile
      );

      expect(spiritualCompatibility.handwriting_score).toBeDefined();
      expect(spiritualCompatibility.handwriting_analysis).toBeDefined();
      
      expect(spiritualCompatibility.handwriting_analysis.pressure_compatibility).toBeDefined();
      expect(spiritualCompatibility.handwriting_analysis.style_harmony).toBeDefined();
      expect(spiritualCompatibility.handwriting_analysis.trait_alignment).toBeDefined();
    });

    it('weights spiritual modalities appropriately', async () => {
      const weights = {
        palmistry: 0.3,
        astrology: 0.4,
        numerology: 0.2,
        handwriting: 0.1,
      };

      const spiritualCompatibility = await compatibilityEngine.calculateSpiritualCompatibility(
        mockUserProfile1.spiritual_profile,
        mockUserProfile2.spiritual_profile,
        weights
      );

      expect(spiritualCompatibility.overall_spiritual_score).toBeDefined();
      expect(spiritualCompatibility.weighted_breakdown).toBeDefined();
      
      // Verify weighting applied correctly
      const expectedScore = 
        (spiritualCompatibility.palmistry_score * 0.3) +
        (spiritualCompatibility.astrology_score * 0.4) +
        (spiritualCompatibility.numerology_score * 0.2) +
        (spiritualCompatibility.handwriting_score * 0.1);
      
      expect(Math.abs(spiritualCompatibility.overall_spiritual_score - expectedScore)).toBeLessThan(1);
    });
  });

  describe('Lifestyle Compatibility', () => {
    it('evaluates activity level compatibility', async () => {
      const lifestyleCompatibility = await compatibilityEngine.calculateLifestyleCompatibility(
        mockUserProfile1.lifestyle_preferences,
        mockUserProfile2.lifestyle_preferences
      );

      expect(lifestyleCompatibility.activity_level_match).toBeDefined();
      
      // Different activity levels should show some incompatibility
      expect(lifestyleCompatibility.activity_level_match).toBeLessThan(80);
      expect(lifestyleCompatibility.activity_level_match).toBeGreaterThan(40);
    });

    it('assesses social preference alignment', async () => {
      const lifestyleCompatibility = await compatibilityEngine.calculateLifestyleCompatibility(
        mockUserProfile1.lifestyle_preferences,
        mockUserProfile2.lifestyle_preferences
      );

      expect(lifestyleCompatibility.social_compatibility).toBeDefined();
      
      // Small groups vs large groups - complementary but challenging
      expect(lifestyleCompatibility.social_compatibility.score).toBeGreaterThan(50);
      expect(lifestyleCompatibility.social_compatibility.challenge_level).toBe('moderate');
    });

    it('analyzes work-life balance compatibility', async () => {
      const lifestyleCompatibility = await compatibilityEngine.calculateLifestyleCompatibility(
        mockUserProfile1.lifestyle_preferences,
        mockUserProfile2.lifestyle_preferences
      );

      expect(lifestyleCompatibility.work_life_balance_match).toBeDefined();
      
      // Career-focused vs life-focused - significant difference
      expect(lifestyleCompatibility.work_life_balance_match).toBeLessThan(70);
    });

    it('evaluates shared interests and cultural alignment', async () => {
      const lifestyleCompatibility = await compatibilityEngine.calculateLifestyleCompatibility(
        mockUserProfile1.lifestyle_preferences,
        mockUserProfile2.lifestyle_preferences
      );

      expect(lifestyleCompatibility.interests_overlap).toBeDefined();
      expect(lifestyleCompatibility.cultural_compatibility).toBeDefined();
      
      // Some overlap in cultural interests
      expect(lifestyleCompatibility.interests_overlap).toBeGreaterThan(20);
      expect(lifestyleCompatibility.cultural_compatibility).toBeGreaterThan(60);
    });

    it('considers health and wellness alignment', async () => {
      const lifestyleCompatibility = await compatibilityEngine.calculateLifestyleCompatibility(
        mockUserProfile1.lifestyle_preferences,
        mockUserProfile2.lifestyle_preferences
      );

      expect(lifestyleCompatibility.health_consciousness_match).toBeDefined();
      
      // Similar health consciousness levels
      expect(lifestyleCompatibility.health_consciousness_match).toBeGreaterThan(80);
    });
  });

  describe('Values Compatibility', () => {
    it('analyzes core values alignment', async () => {
      const valuesCompatibility = await compatibilityEngine.calculateValuesCompatibility(
        mockUserProfile1.psychological_profile.values,
        mockUserProfile2.psychological_profile.values,
        mockUserProfile1.psychological_profile.life_goals,
        mockUserProfile2.psychological_profile.life_goals
      );

      expect(valuesCompatibility.core_values_alignment).toBeDefined();
      expect(valuesCompatibility.shared_values).toBeDefined();
      expect(valuesCompatibility.complementary_values).toBeDefined();
      
      // Both value authenticity - should have some overlap
      expect(valuesCompatibility.core_values_alignment).toBeGreaterThan(60);
      expect(valuesCompatibility.shared_values).toContain('authenticity');
    });

    it('evaluates life goals compatibility', async () => {
      const valuesCompatibility = await compatibilityEngine.calculateValuesCompatibility(
        mockUserProfile1.psychological_profile.values,
        mockUserProfile2.psychological_profile.values,
        mockUserProfile1.psychological_profile.life_goals,
        mockUserProfile2.psychological_profile.life_goals
      );

      expect(valuesCompatibility.life_goals_alignment).toBeDefined();
      expect(valuesCompatibility.shared_goals).toBeDefined();
      
      // Both value meaningful relationships
      expect(valuesCompatibility.shared_goals).toContain('deep_relationships');
    });

    it('identifies value conflicts and synergies', async () => {
      const valuesCompatibility = await compatibilityEngine.calculateValuesCompatibility(
        mockUserProfile1.psychological_profile.values,
        mockUserProfile2.psychological_profile.values,
        mockUserProfile1.psychological_profile.life_goals,
        mockUserProfile2.psychological_profile.life_goals
      );

      expect(valuesCompatibility.potential_conflicts).toBeDefined();
      expect(valuesCompatibility.synergies).toBeDefined();
      
      expect(Array.isArray(valuesCompatibility.potential_conflicts)).toBe(true);
      expect(Array.isArray(valuesCompatibility.synergies)).toBe(true);
    });
  });

  describe('Relationship History Analysis', () => {
    it('analyzes relationship pattern compatibility', async () => {
      const historyAnalysis = await compatibilityEngine.analyzeRelationshipHistory(
        mockUserProfile1.relationship_history,
        mockUserProfile2.relationship_history
      );

      expect(historyAnalysis.pattern_compatibility).toBeDefined();
      expect(historyAnalysis.growth_alignment).toBeDefined();
      expect(historyAnalysis.stability_indicators).toBeDefined();
    });

    it('evaluates learning and growth compatibility', async () => {
      const historyAnalysis = await compatibilityEngine.analyzeRelationshipHistory(
        mockUserProfile1.relationship_history,
        mockUserProfile2.relationship_history
      );

      expect(historyAnalysis.growth_mindset_match).toBeDefined();
      expect(historyAnalysis.complementary_learning_areas).toBeDefined();
      
      // Both show growth mindset
      expect(historyAnalysis.growth_mindset_match).toBeGreaterThan(70);
    });

    it('assesses commitment readiness', async () => {
      const historyAnalysis = await compatibilityEngine.analyzeRelationshipHistory(
        mockUserProfile1.relationship_history,
        mockUserProfile2.relationship_history
      );

      expect(historyAnalysis.commitment_readiness).toBeDefined();
      expect(historyAnalysis.relationship_stability_prediction).toBeDefined();
      
      expect(historyAnalysis.commitment_readiness.user1).toBeGreaterThan(0);
      expect(historyAnalysis.commitment_readiness.user2).toBeGreaterThan(0);
    });
  });

  describe('Compatibility Insights and Recommendations', () => {
    it('generates relationship strengths analysis', async () => {
      const insights = await compatibilityEngine.generateCompatibilityInsights(
        mockUserProfile1,
        mockUserProfile2
      );

      expect(insights.strengths).toBeDefined();
      expect(Array.isArray(insights.strengths)).toBe(true);
      expect(insights.strengths.length).toBeGreaterThan(0);
      
      insights.strengths.forEach(strength => {
        expect(strength.category).toBeDefined();
        expect(strength.description).toBeDefined();
        expect(strength.impact_score).toBeGreaterThan(0);
      });
    });

    it('identifies potential challenges and growth areas', async () => {
      const insights = await compatibilityEngine.generateCompatibilityInsights(
        mockUserProfile1,
        mockUserProfile2
      );

      expect(insights.challenges).toBeDefined();
      expect(insights.growth_opportunities).toBeDefined();
      
      expect(Array.isArray(insights.challenges)).toBe(true);
      expect(Array.isArray(insights.growth_opportunities)).toBe(true);
      
      insights.challenges.forEach(challenge => {
        expect(challenge.area).toBeDefined();
        expect(challenge.description).toBeDefined();
        expect(challenge.mitigation_strategies).toBeDefined();
      });
    });

    it('provides actionable recommendations', async () => {
      const insights = await compatibilityEngine.generateCompatibilityInsights(
        mockUserProfile1,
        mockUserProfile2
      );

      expect(insights.recommendations).toBeDefined();
      expect(Array.isArray(insights.recommendations)).toBe(true);
      
      insights.recommendations.forEach(recommendation => {
        expect(recommendation.category).toBeDefined();
        expect(recommendation.title).toBeDefined();
        expect(recommendation.description).toBeDefined();
        expect(recommendation.priority).toBeDefined();
        expect(['high', 'medium', 'low']).toContain(recommendation.priority);
      });
    });

    it('generates communication style guidance', async () => {
      const insights = await compatibilityEngine.generateCompatibilityInsights(
        mockUserProfile1,
        mockUserProfile2
      );

      const communicationInsights = insights.recommendations.filter(
        r => r.category === 'communication'
      );

      expect(communicationInsights.length).toBeGreaterThan(0);
      
      communicationInsights.forEach(insight => {
        expect(insight.specific_strategies).toBeDefined();
        expect(Array.isArray(insight.specific_strategies)).toBe(true);
      });
    });

    it('provides date and activity suggestions', async () => {
      const insights = await compatibilityEngine.generateCompatibilityInsights(
        mockUserProfile1,
        mockUserProfile2
      );

      expect(insights.date_suggestions).toBeDefined();
      expect(Array.isArray(insights.date_suggestions)).toBe(true);
      
      insights.date_suggestions.forEach(suggestion => {
        expect(suggestion.activity_type).toBeDefined();
        expect(suggestion.description).toBeDefined();
        expect(suggestion.compatibility_reasoning).toBeDefined();
      });
    });
  });

  describe('Scoring Algorithm Accuracy', () => {
    it('produces consistent results for identical inputs', async () => {
      const result1 = await compatibilityEngine.calculateOverallCompatibility(
        mockUserProfile1,
        mockUserProfile2
      );
      
      const result2 = await compatibilityEngine.calculateOverallCompatibility(
        mockUserProfile1,
        mockUserProfile2
      );

      expect(result1.overall_score).toBe(result2.overall_score);
      expect(result1.psychological_compatibility).toBe(result2.psychological_compatibility);
      expect(result1.spiritual_compatibility).toBe(result2.spiritual_compatibility);
    });

    it('shows symmetrical compatibility scores', async () => {
      const result1 = await compatibilityEngine.calculateOverallCompatibility(
        mockUserProfile1,
        mockUserProfile2
      );
      
      const result2 = await compatibilityEngine.calculateOverallCompatibility(
        mockUserProfile2,
        mockUserProfile1
      );

      // Overall compatibility should be symmetric
      expect(Math.abs(result1.overall_score - result2.overall_score)).toBeLessThan(5);
    });

    it('validates score ranges and bounds', async () => {
      const compatibility = await compatibilityEngine.calculateOverallCompatibility(
        mockUserProfile1,
        mockUserProfile2
      );

      // All scores should be within valid ranges
      expect(compatibility.overall_score).toBeGreaterThanOrEqual(0);
      expect(compatibility.overall_score).toBeLessThanOrEqual(100);
      
      expect(compatibility.psychological_compatibility).toBeGreaterThanOrEqual(0);
      expect(compatibility.psychological_compatibility).toBeLessThanOrEqual(100);
      
      expect(compatibility.spiritual_compatibility).toBeGreaterThanOrEqual(0);
      expect(compatibility.spiritual_compatibility).toBeLessThanOrEqual(100);
      
      expect(compatibility.lifestyle_compatibility).toBeGreaterThanOrEqual(0);
      expect(compatibility.lifestyle_compatibility).toBeLessThanOrEqual(100);
      
      expect(compatibility.values_compatibility).toBeGreaterThanOrEqual(0);
      expect(compatibility.values_compatibility).toBeLessThanOrEqual(100);
      
      expect(compatibility.confidence_score).toBeGreaterThanOrEqual(0);
      expect(compatibility.confidence_score).toBeLessThanOrEqual(1);
    });

    it('handles extreme compatibility cases', async () => {
      // Create perfectly matching profiles
      const perfectMatch1 = { ...mockUserProfile1, id: 'perfect-1' };
      const perfectMatch2 = { ...mockUserProfile1, id: 'perfect-2' };

      const perfectCompatibility = await compatibilityEngine.calculateOverallCompatibility(
        perfectMatch1,
        perfectMatch2
      );

      expect(perfectCompatibility.overall_score).toBeGreaterThan(90);
      expect(perfectCompatibility.confidence_score).toBeGreaterThan(0.9);

      // Create completely mismatched profiles
      const mismatch = {
        id: 'mismatch',
        psychological_profile: {
          personality_type: 'ISFP',
          openness: 2.1,
          conscientiousness: 1.5,
          extraversion: 1.2,
          agreeableness: 2.8,
          neuroticism: 8.9,
          attachment_style: 'fearful_avoidant',
          values: ['tradition', 'security', 'conformity'],
          life_goals: ['stability', 'routine', 'independence'],
        },
        spiritual_profile: {},
        lifestyle_preferences: {
          activity_level: 'sedentary',
          social_preference: 'solitary',
          work_life_balance: 'work_obsessed',
          travel_interest: 'none',
          health_consciousness: 2,
        },
        relationship_history: {
          longest_relationship: 2,
          relationship_count: 10,
          attachment_patterns: ['avoidant', 'fearful'],
        },
      };

      const lowCompatibility = await compatibilityEngine.calculateOverallCompatibility(
        mockUserProfile1,
        mismatch
      );

      expect(lowCompatibility.overall_score).toBeLessThan(50);
    });

    it('adjusts scores based on data completeness', async () => {
      const incompleteProfile = {
        id: 'incomplete',
        psychological_profile: { personality_type: 'ISFJ' },
        spiritual_profile: {},
        lifestyle_preferences: {},
        relationship_history: {},
      };

      const compatibility = await compatibilityEngine.calculateOverallCompatibility(
        incompleteProfile,
        mockUserProfile2
      );

      expect(compatibility.data_completeness).toBeLessThan(0.5);
      expect(compatibility.confidence_score).toBeLessThan(0.7);
      
      // Score should be adjusted for low confidence
      expect(compatibility.confidence_adjusted_score).toBeLessThan(compatibility.overall_score);
    });
  });

  describe('Performance and Optimization', () => {
    it('completes compatibility calculation within reasonable time', async () => {
      const startTime = Date.now();
      
      await compatibilityEngine.calculateOverallCompatibility(
        mockUserProfile1,
        mockUserProfile2
      );
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Should complete within 2 seconds
      expect(duration).toBeLessThan(2000);
    });

    it('handles batch compatibility calculations efficiently', async () => {
      const profiles = [mockUserProfile1, mockUserProfile2];
      const startTime = Date.now();
      
      const results = await compatibilityEngine.calculateBatchCompatibility(
        mockUserProfile1,
        profiles
      );
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      expect(results).toHaveLength(2);
      // Should be more efficient than individual calculations
      expect(duration).toBeLessThan(3000);
    });

    it('caches intermediate calculations for performance', async () => {
      const startTime1 = Date.now();
      await compatibilityEngine.calculateOverallCompatibility(
        mockUserProfile1,
        mockUserProfile2
      );
      const duration1 = Date.now() - startTime1;

      // Second calculation should be faster due to caching
      const startTime2 = Date.now();
      await compatibilityEngine.calculateOverallCompatibility(
        mockUserProfile1,
        mockUserProfile2
      );
      const duration2 = Date.now() - startTime2;

      expect(duration2).toBeLessThan(duration1);
    });
  });
});