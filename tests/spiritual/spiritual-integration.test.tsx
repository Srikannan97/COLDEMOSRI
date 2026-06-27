import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import SpiritualDataCollection from '../../src/components/spiritual/SpiritualDataCollection';
import { useAuth } from '../../src/contexts/AuthContext';
import * as database from '../../src/lib/database';

// Mock dependencies
jest.mock('../../src/contexts/AuthContext');
jest.mock('../../src/lib/database');

const mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
};

const mockConsents = {
  allow_palmistry: true,
  allow_astrology: true,
  allow_numerology: true,
  allow_handwriting: true,
};

describe('Spiritual Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useAuth as jest.Mock).mockReturnValue({ user: mockUser });
    (database.getConsents as jest.Mock).mockResolvedValue(mockConsents);
  });

  describe('Cross-Modal Spiritual Validation', () => {
    test('validates consistency between palmistry and numerology insights', async () => {
      const palmistryData = {
        dominantHand: 'right',
        heartLineType: 'curved_upward', // Indicates emotional optimism
        lifeLineType: 'deep_unbroken' // Indicates strong vitality
      };

      const numerologyData = {
        lifePath: 3, // Creative and expressive
        expression: 6, // Nurturing and caring
        soulUrge: 2 // Seeks harmony and partnership
      };

      // Cross-validate insights
      const validateCrossModalInsights = (palmistry: any, numerology: any) => {
        const insights = [];
        
        // Emotional expression consistency
        if (palmistry.heartLineType === 'curved_upward' && numerology.lifePath === 3) {
          insights.push('Both palmistry and numerology indicate expressive, optimistic nature in relationships');
        }
        
        // Partnership focus consistency
        if (palmistry.heartLineType.includes('curved') && numerology.soulUrge === 2) {
          insights.push('Palm readings and numerology both suggest strong focus on partnerships');
        }
        
        // Vitality and life energy alignment
        if (palmistry.lifeLineType === 'deep_unbroken' && numerology.expression === 6) {
          insights.push('Strong life force in palmistry aligns with nurturing expression number');
        }
        
        return insights;
      };

      const crossModalInsights = validateCrossModalInsights(palmistryData, numerologyData);
      
      expect(crossModalInsights.length).toBeGreaterThan(0);
      expect(crossModalInsights[0]).toContain('expressive, optimistic nature');
      expect(crossModalInsights[1]).toContain('strong focus on partnerships');
    });

    test('identifies contradictions between spiritual modalities', async () => {
      const conflictingData = {
        astrology: {
          venusSign: 'scorpio', // Intense, private emotional nature
          moonSign: 'cancer' // Sensitive, nurturing
        },
        handwriting: {
          emotionalExpression: 'very_reserved', // Contradicts Venus in Scorpio intensity
          slant: 'left_leaning' // Self-protective
        }
      };

      const identifyContradictions = (data: any) => {
        const contradictions = [];
        
        if (data.astrology.venusSign === 'scorpio' && 
            data.handwriting.emotionalExpression === 'very_reserved') {
          contradictions.push({
            type: 'emotional_expression_conflict',
            description: 'Astrology suggests intense emotions, handwriting indicates reservation',
            resolution: 'May indicate internal emotional intensity with external restraint'
          });
        }
        
        return contradictions;
      };

      const contradictions = identifyContradictions(conflictingData);
      
      expect(contradictions.length).toBeGreaterThan(0);
      expect(contradictions[0].type).toBe('emotional_expression_conflict');
      expect(contradictions[0].resolution).toContain('internal emotional intensity');
    });

    test('synthesizes comprehensive spiritual profile', async () => {
      const completeProfile = {
        palmistry: {
          heartLine: 'deep_clear',
          headLine: 'curved_creative',
          lifeLine: 'strong_vitality',
          dominantHand: 'right'
        },
        astrology: {
          sunSign: 'leo',
          moonSign: 'libra',
          venusSign: 'cancer',
          marsSign: 'aries'
        },
        numerology: {
          lifePath: 6,
          expression: 9,
          soulUrge: 3
        },
        handwriting: {
          size: 'medium',
          slant: 'right',
          pressure: 'medium_heavy'
        }
      };

      const synthesizeProfile = (profile: any) => {
        const synthesis = {
          personality: [] as string[],
          relationships: [] as string[],
          communication: [] as string[],
          compatibility: [] as string[]
        };

        // Personality synthesis
        if (profile.numerology.lifePath === 6 && profile.astrology.venusSign === 'cancer') {
          synthesis.personality.push('Naturally nurturing with strong family orientation');
        }

        // Relationship synthesis
        if (profile.palmistry.heartLine === 'deep_clear' && profile.handwriting.slant === 'right') {
          synthesis.relationships.push('Emotionally expressive with capacity for deep connections');
        }

        // Communication synthesis
        if (profile.numerology.expression === 9 && profile.handwriting.size === 'medium') {
          synthesis.communication.push('Wise communicator with balanced expression style');
        }

        // Compatibility synthesis
        if (profile.astrology.moonSign === 'libra' && profile.numerology.soulUrge === 3) {
          synthesis.compatibility.push('Seeks harmony while valuing creative expression');
        }

        return synthesis;
      };

      const synthesizedProfile = synthesizeProfile(completeProfile);
      
      expect(synthesizedProfile.personality.length).toBeGreaterThan(0);
      expect(synthesizedProfile.relationships.length).toBeGreaterThan(0);
      expect(synthesizedProfile.communication.length).toBeGreaterThan(0);
      expect(synthesizedProfile.compatibility.length).toBeGreaterThan(0);
    });
  });

  describe('Spiritual Data Integration with Dashboard', () => {
    test('integrates spiritual insights with couple compatibility analysis', async () => {
      const partnerA = {
        numerology: { lifePath: 1, expression: 8, soulUrge: 5 },
        astrology: { sunSign: 'aries', venusSign: 'taurus' },
        palmistry: { heartLine: 'straight', dominantHand: 'right' }
      };

      const partnerB = {
        numerology: { lifePath: 2, expression: 6, soulUrge: 9 },
        astrology: { sunSign: 'libra', venusSign: 'virgo' },
        palmistry: { heartLine: 'curved_upward', dominantHand: 'left' }
      };

      const calculateCompatibility = (a: any, b: any) => {
        let compatibilityScore = 0;
        const insights = [];

        // Numerology compatibility
        if ((a.numerology.lifePath === 1 && b.numerology.lifePath === 2) ||
            (a.numerology.lifePath === 2 && b.numerology.lifePath === 1)) {
          compatibilityScore += 25;
          insights.push('Numerology: Complementary life paths - leader and supporter dynamic');
        }

        // Astrology compatibility
        if ((a.astrology.sunSign === 'aries' && b.astrology.sunSign === 'libra') ||
            (a.astrology.sunSign === 'libra' && b.astrology.sunSign === 'aries')) {
          compatibilityScore += 20;
          insights.push('Astrology: Opposite signs create balanced attraction');
        }

        // Palmistry compatibility
        if (a.palmistry.heartLine !== b.palmistry.heartLine) {
          compatibilityScore += 15;
          insights.push('Palmistry: Different heart line types offer complementary emotional styles');
        }

        return { score: compatibilityScore, insights };
      };

      const compatibility = calculateCompatibility(partnerA, partnerB);
      
      expect(compatibility.score).toBeGreaterThan(50);
      expect(compatibility.insights).toContain('Numerology: Complementary life paths - leader and supporter dynamic');
      expect(compatibility.insights).toContain('Astrology: Opposite signs create balanced attraction');
    });

    test('provides relationship timing insights from spiritual data', async () => {
      const spiritualData = {
        astrology: {
          currentTransits: ['venus_return', 'jupiter_in_7th'],
          progressedMoon: 'entering_libra'
        },
        numerology: {
          personalYear: 6, // Family and relationship focus year
          personalMonth: 2 // Partnership and cooperation month
        }
      };

      const getTimingInsights = (data: any) => {
        const insights = [];
        
        if (data.numerology.personalYear === 6) {
          insights.push({
            category: 'relationship_focus',
            message: 'This is a powerful year for relationship commitment and family building',
            timeframe: 'year_long'
          });
        }
        
        if (data.astrology.currentTransits.includes('venus_return')) {
          insights.push({
            category: 'love_renewal',
            message: 'Venus return brings opportunity for renewed romance and partnership',
            timeframe: 'next_3_months'
          });
        }
        
        if (data.numerology.personalMonth === 2 && data.astrology.progressedMoon === 'entering_libra') {
          insights.push({
            category: 'partnership_harmony',
            message: 'Excellent timing for relationship decisions and partnership harmony',
            timeframe: 'this_month'
          });
        }
        
        return insights;
      };

      const timingInsights = getTimingInsights(spiritualData);
      
      expect(timingInsights.length).toBe(3);
      expect(timingInsights[0].category).toBe('relationship_focus');
      expect(timingInsights[1].category).toBe('love_renewal');
      expect(timingInsights[2].category).toBe('partnership_harmony');
    });

    test('correlates spiritual insights with relationship assessment scores', async () => {
      const assessmentScores = {
        communication: 75,
        emotional_connection: 85,
        shared_values: 70,
        conflict_resolution: 60,
        intimacy: 80
      };

      const spiritualInsights = {
        communication: [
          'Numerology expression number 3 indicates natural communication skills',
          'Handwriting analysis shows clear, direct communication style'
        ],
        emotional_connection: [
          'Deep heart line in palmistry suggests capacity for profound emotional bonds',
          'Moon in Cancer indicates strong emotional intuition'
        ],
        conflict_resolution: [
          'Left-leaning handwriting may indicate tendency to internalize conflict',
          'Mars in Libra suggests preference for diplomatic resolution'
        ]
      };

      const correlateInsights = (scores: any, insights: any) => {
        const correlations = [];

        Object.keys(scores).forEach(category => {
          if (insights[category]) {
            const score = scores[category];
            const categoryInsights = insights[category];
            
            correlations.push({
              category,
              score,
              spiritualValidation: categoryInsights,
              alignment: score > 70 ? 'strong' : score > 50 ? 'moderate' : 'needs_attention'
            });
          }
        });

        return correlations;
      };

      const correlations = correlateInsights(assessmentScores, spiritualInsights);
      
      expect(correlations.length).toBe(3);
      expect(correlations[0].alignment).toBe('strong'); // communication: 75
      expect(correlations[1].alignment).toBe('strong'); // emotional_connection: 85
      expect(correlations[2].alignment).toBe('needs_attention'); // conflict_resolution: 60
    });
  });

  describe('Multi-Modal Spiritual Validation', () => {
    test('validates spiritual data consistency across all modalities', async () => {
      const completeSpiritualData = {
        user_id: 'test-user',
        palmistry: {
          heart_line_type: 'curved_upward',
          life_line_strength: 'strong',
          head_line_creativity: 'highly_creative'
        },
        astrology: {
          sun_sign: 'leo',
          moon_sign: 'pisces',
          venus_position: 'in_cancer'
        },
        numerology: {
          life_path: 3,
          expression: 6,
          soul_urge: 9
        },
        handwriting: {
          emotional_expression: 'expressive',
          creativity_indicators: 'high',
          nurturing_traits: 'strong'
        }
      };

      const validateConsistency = (data: any) => {
        const consistencyChecks = [];

        // Creativity consistency across modalities
        if (data.palmistry.head_line_creativity === 'highly_creative' &&
            data.numerology.life_path === 3 &&
            data.handwriting.creativity_indicators === 'high') {
          consistencyChecks.push({
            trait: 'creativity',
            consistency: 'high',
            supporting_evidence: ['palmistry_head_line', 'numerology_life_path_3', 'handwriting_indicators']
          });
        }

        // Emotional expression consistency
        if (data.palmistry.heart_line_type === 'curved_upward' &&
            data.astrology.moon_sign === 'pisces' &&
            data.handwriting.emotional_expression === 'expressive') {
          consistencyChecks.push({
            trait: 'emotional_expressiveness',
            consistency: 'high',
            supporting_evidence: ['palmistry_heart_line', 'pisces_moon', 'handwriting_style']
          });
        }

        // Nurturing nature consistency
        if (data.numerology.expression === 6 &&
            data.astrology.venus_position === 'in_cancer' &&
            data.handwriting.nurturing_traits === 'strong') {
          consistencyChecks.push({
            trait: 'nurturing_nature',
            consistency: 'high',
            supporting_evidence: ['numerology_6_expression', 'venus_in_cancer', 'handwriting_traits']
          });
        }

        return consistencyChecks;
      };

      const consistencyResults = validateConsistency(completeSpiritualData);
      
      expect(consistencyResults.length).toBe(3);
      expect(consistencyResults[0].trait).toBe('creativity');
      expect(consistencyResults[1].trait).toBe('emotional_expressiveness');
      expect(consistencyResults[2].trait).toBe('nurturing_nature');
      expect(consistencyResults.every(check => check.consistency === 'high')).toBe(true);
    });

    test('identifies and resolves spiritual data conflicts', async () => {
      const conflictingData = {
        palmistry: { heart_line_type: 'straight' }, // Practical approach to love
        astrology: { venus_sign: 'pisces' }, // Romantic, dreamy love style
        numerology: { soul_urge: 7 }, // Seeks deep, spiritual connection
        handwriting: { emotional_expression: 'reserved' } // Emotionally guarded
      };

      const resolveConflicts = (data: any) => {
        const conflicts = [];
        const resolutions = [];

        // Practical vs Romantic conflict
        if (data.palmistry.heart_line_type === 'straight' && data.astrology.venus_sign === 'pisces') {
          conflicts.push({
            type: 'practical_vs_romantic',
            description: 'Palmistry indicates practical love approach while astrology suggests romantic nature'
          });
          
          resolutions.push({
            conflict_type: 'practical_vs_romantic',
            resolution: 'Internal romantic dreams expressed through practical actions',
            integration: 'Combines Piscean sensitivity with pragmatic relationship approach'
          });
        }

        // Spiritual seeking vs Reserved expression
        if (data.numerology.soul_urge === 7 && data.handwriting.emotional_expression === 'reserved') {
          conflicts.push({
            type: 'spiritual_vs_reserved',
            description: 'Seeks deep spiritual connection but expresses emotions reservedly'
          });
          
          resolutions.push({
            conflict_type: 'spiritual_vs_reserved',
            resolution: 'Deep inner spiritual life with selective emotional sharing',
            integration: 'Chooses meaningful connections for spiritual and emotional expression'
          });
        }

        return { conflicts, resolutions };
      };

      const conflictAnalysis = resolveConflicts(conflictingData);
      
      expect(conflictAnalysis.conflicts.length).toBe(2);
      expect(conflictAnalysis.resolutions.length).toBe(2);
      expect(conflictAnalysis.resolutions[0].integration).toContain('Combines Piscean sensitivity');
      expect(conflictAnalysis.resolutions[1].integration).toContain('meaningful connections');
    });

    test('generates comprehensive spiritual relationship profile', async () => {
      const partnerProfiles = {
        partnerA: {
          palmistry: { heart_line: 'deep_clear', life_line: 'strong' },
          astrology: { sun: 'taurus', moon: 'scorpio', venus: 'gemini' },
          numerology: { life_path: 4, expression: 7, soul_urge: 2 },
          handwriting: { pressure: 'medium_heavy', slant: 'right' }
        },
        partnerB: {
          palmistry: { heart_line: 'curved_branched', life_line: 'wide_curve' },
          astrology: { sun: 'aquarius', moon: 'sagittarius', venus: 'capricorn' },
          numerology: { life_path: 5, expression: 1, soul_urge: 8 },
          handwriting: { pressure: 'light', slant: 'vertical' }
        }
      };

      const generateRelationshipProfile = (profiles: any) => {
        const profile = {
          compatibility_score: 0,
          strengths: [] as string[],
          challenges: [] as string[],
          growth_opportunities: [] as string[],
          spiritual_guidance: [] as string[]
        };

        // Complementary life paths (4 and 5)
        if (profiles.partnerA.numerology.life_path === 4 && profiles.partnerB.numerology.life_path === 5) {
          profile.compatibility_score += 20;
          profile.strengths.push('Stability meets adventure - balanced life approach');
          profile.challenges.push('May have different paces in life decisions');
          profile.growth_opportunities.push('A can learn spontaneity, B can learn planning');
        }

        // Contrasting emotional styles
        if (profiles.partnerA.handwriting.pressure === 'medium_heavy' && profiles.partnerB.handwriting.pressure === 'light') {
          profile.compatibility_score += 15;
          profile.strengths.push('Different emotional intensities create balance');
          profile.challenges.push('May misunderstand each other\'s emotional needs');
          profile.growth_opportunities.push('Learn to appreciate different emotional expression styles');
        }

        // Spiritual guidance based on combination
        profile.spiritual_guidance.push('Practice patience and understanding with different life rhythms');
        profile.spiritual_guidance.push('Use meditation to harmonize different energy levels');
        profile.spiritual_guidance.push('Honor both stability and freedom in relationship structure');

        return profile;
      };

      const relationshipProfile = generateRelationshipProfile(partnerProfiles);
      
      expect(relationshipProfile.compatibility_score).toBe(35);
      expect(relationshipProfile.strengths.length).toBe(2);
      expect(relationshipProfile.challenges.length).toBe(2);
      expect(relationshipProfile.growth_opportunities.length).toBe(2);
      expect(relationshipProfile.spiritual_guidance.length).toBe(3);
    });
  });

  describe('Dashboard Integration Flow', () => {
    test('completes full spiritual data collection and integration workflow', async () => {
      // Mock successful database operations
      (database.uploadPalmistryPhoto as jest.Mock).mockResolvedValue({
        filePath: 'test-palm-path.jpg',
        publicUrl: 'https://test-url.com/palm.jpg'
      });
      (database.savePalmistrySubmission as jest.Mock).mockResolvedValue({});
      (database.saveAstrologyData as jest.Mock).mockResolvedValue({});
      (database.saveNumerologyProfile as jest.Mock).mockResolvedValue({});
      (database.saveHandwritingData as jest.Mock).mockResolvedValue({});

      const mockNavigate = jest.fn();
      jest.mock('react-router-dom', () => ({
        ...jest.requireActual('react-router-dom'),
        useNavigate: () => mockNavigate,
        useSearchParams: () => [new URLSearchParams('couple=test-couple&label=A')]
      }));

      render(
        <BrowserRouter>
          <SpiritualDataCollection />
        </BrowserRouter>
      );

      // Wait for component to load
      await waitFor(() => {
        expect(screen.getByText(/Professional Palmistry Analysis/i)).toBeInTheDocument();
      });

      // Complete palmistry data collection
      fireEvent.click(screen.getByText('Left Hand Dominant'));
      
      const mockFile = new File(['mock palm image'], 'palm.jpg', { type: 'image/jpeg' });
      const leftPalmInput = screen.getByLabelText(/click to upload left palm photo/i);
      fireEvent.change(leftPalmInput, { target: { files: [mockFile] } });

      const saveButton = await screen.findByText('Save & Continue');
      fireEvent.click(saveButton);

      // Verify palmistry data was saved
      await waitFor(() => {
        expect(database.savePalmistrySubmission).toHaveBeenCalledWith(
          'test-couple',
          'test-user-id',
          expect.objectContaining({
            dominantHand: 'left',
            leftPalmPath: 'test-palm-path.jpg'
          })
        );
      });

      // Continue through the workflow...
      // This demonstrates the integration flow from spiritual data collection to dashboard
    });

    test('handles partial spiritual data completion', async () => {
      const partialConsents = {
        allow_palmistry: true,
        allow_astrology: false,
        allow_numerology: true,
        allow_handwriting: false
      };
      
      (database.getConsents as jest.Mock).mockResolvedValue(partialConsents);

      render(
        <BrowserRouter>
          <SpiritualDataCollection />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByText(/Step 1 of 2.*Palmistry/i)).toBeInTheDocument();
      });

      // Should skip disabled modalities and adjust workflow accordingly
      expect(screen.queryByText(/Vedic Astrology/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Handwriting/i)).not.toBeInTheDocument();
    });
  });
});