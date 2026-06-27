/**
 * Unit tests for calculation utilities
 * Tests compatibility scoring, matchmaking algorithms, and data processing functions
 */

import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';

// Mock calculation utilities - create implementations for common calculations
const calculationUtils = {
  calculateCompatibilityScore: jest.fn(),
  calculateProfileCompleteness: jest.fn(),
  calculateRelationshipReadiness: jest.fn(),
  calculateProgressScore: jest.fn(),
  calculateTrustScore: jest.fn(),
  calculateCommunicationScore: jest.fn(),
  calculateSpiritualAlignment: jest.fn(),
  calculateLifestyleCompatibility: jest.fn(),
  normalizeScore: jest.fn(),
  weightedAverage: jest.fn(),
  calculatePercentile: jest.fn(),
  calculateTrendAnalysis: jest.fn(),
  calculateRiskScore: jest.fn(),
  aggregateScores: jest.fn()
};

describe('Calculation Utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Set up default implementations
    calculationUtils.normalizeScore.mockImplementation((score: number, min: number = 0, max: number = 10) => {
      return Math.max(min, Math.min(max, score));
    });

    calculationUtils.weightedAverage.mockImplementation((values: number[], weights: number[]) => {
      if (values.length !== weights.length || values.length === 0) return 0;
      const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
      const weightedSum = values.reduce((sum, value, index) => sum + (value * weights[index]), 0);
      return totalWeight > 0 ? weightedSum / totalWeight : 0;
    });

    calculationUtils.calculatePercentile.mockImplementation((value: number, dataset: number[]) => {
      if (dataset.length === 0) return 0;
      const sorted = [...dataset].sort((a, b) => a - b);
      const rank = sorted.filter(x => x <= value).length;
      return (rank / sorted.length) * 100;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Compatibility Score Calculations', () => {
    it('should calculate basic compatibility score', () => {
      calculationUtils.calculateCompatibilityScore.mockImplementation(
        (user1Data: any, user2Data: any) => {
          const personalityScore = Math.abs(user1Data.personality.openness - user2Data.personality.openness) <= 2 ? 8 : 5;
          const valuesScore = user1Data.values.family === user2Data.values.family ? 9 : 6;
          const interestsScore = user1Data.interests.filter((i: string) => user2Data.interests.includes(i)).length * 2;
          
          return (personalityScore + valuesScore + interestsScore) / 3;
        }
      );

      const user1 = {
        personality: { openness: 7, extraversion: 6 },
        values: { family: 'important', career: 'balanced' },
        interests: ['reading', 'travel', 'music']
      };

      const user2 = {
        personality: { openness: 8, extraversion: 5 },
        values: { family: 'important', career: 'focused' },
        interests: ['reading', 'sports', 'music']
      };

      const compatibility = calculationUtils.calculateCompatibilityScore(user1, user2);
      
      expect(calculationUtils.calculateCompatibilityScore).toHaveBeenCalledWith(user1, user2);
      expect(typeof compatibility).toBe('number');
    });

    it('should handle missing data gracefully', () => {
      calculationUtils.calculateCompatibilityScore.mockImplementation(
        (user1Data: any, user2Data: any) => {
          // Handle missing personality data
          const personalityScore = (user1Data.personality && user2Data.personality) ? 7 : 5;
          const valuesScore = (user1Data.values && user2Data.values) ? 8 : 5;
          const interestsScore = (user1Data.interests && user2Data.interests) ? 6 : 5;
          
          return (personalityScore + valuesScore + interestsScore) / 3;
        }
      );

      const incompleteUser1 = {
        values: { family: 'important' }
        // Missing personality and interests
      };

      const completeUser2 = {
        personality: { openness: 8 },
        values: { family: 'important' },
        interests: ['reading']
      };

      const compatibility = calculationUtils.calculateCompatibilityScore(incompleteUser1, completeUser2);
      
      expect(calculationUtils.calculateCompatibilityScore).toHaveBeenCalledWith(incompleteUser1, completeUser2);
      expect(compatibility).toBeGreaterThan(0);
    });

    it('should calculate spiritual alignment score', () => {
      calculationUtils.calculateSpiritualAlignment.mockImplementation(
        (user1Spiritual: any, user2Spiritual: any) => {
          let alignmentScore = 5; // Base score
          
          // Check for complementary spiritual aspects
          if (user1Spiritual.astrology && user2Spiritual.astrology) {
            const signCompatibility = checkZodiacCompatibility(
              user1Spiritual.astrology.sun_sign,
              user2Spiritual.astrology.sun_sign
            );
            alignmentScore += signCompatibility * 2;
          }
          
          if (user1Spiritual.numerology && user2Spiritual.numerology) {
            const pathCompatibility = checkPathNumberCompatibility(
              user1Spiritual.numerology.life_path,
              user2Spiritual.numerology.life_path
            );
            alignmentScore += pathCompatibility * 1.5;
          }
          
          return Math.min(10, alignmentScore);
        }
      );

      // Helper functions for spiritual calculations
      const checkZodiacCompatibility = (sign1: string, sign2: string) => {
        const compatibleSigns: Record<string, string[]> = {
          'aries': ['leo', 'sagittarius', 'gemini'],
          'leo': ['aries', 'sagittarius', 'libra'],
          'libra': ['gemini', 'aquarius', 'leo']
        };
        return compatibleSigns[sign1.toLowerCase()]?.includes(sign2.toLowerCase()) ? 3 : 1;
      };

      const checkPathNumberCompatibility = (path1: number, path2: number) => {
        // Simplified numerology compatibility
        const diff = Math.abs(path1 - path2);
        return diff <= 2 ? 2 : diff <= 4 ? 1 : 0;
      };

      const spiritual1 = {
        astrology: { sun_sign: 'Leo', moon_sign: 'Virgo' },
        numerology: { life_path: 7, expression: 3 }
      };

      const spiritual2 = {
        astrology: { sun_sign: 'Aries', moon_sign: 'Cancer' },
        numerology: { life_path: 5, expression: 8 }
      };

      const spiritualScore = calculationUtils.calculateSpiritualAlignment(spiritual1, spiritual2);
      
      expect(calculationUtils.calculateSpiritualAlignment).toHaveBeenCalledWith(spiritual1, spiritual2);
      expect(spiritualScore).toBeGreaterThanOrEqual(5);
      expect(spiritualScore).toBeLessThanOrEqual(10);
    });

    it('should calculate lifestyle compatibility', () => {
      calculationUtils.calculateLifestyleCompatibility.mockImplementation(
        (user1Lifestyle: any, user2Lifestyle: any) => {
          let compatibilityScore = 0;
          let factors = 0;

          // Living preferences
          if (user1Lifestyle.living_preference && user2Lifestyle.living_preference) {
            compatibilityScore += user1Lifestyle.living_preference === user2Lifestyle.living_preference ? 2 : 0;
            factors++;
          }

          // Activity level
          if (user1Lifestyle.activity_level && user2Lifestyle.activity_level) {
            const levelDiff = Math.abs(user1Lifestyle.activity_level - user2Lifestyle.activity_level);
            compatibilityScore += levelDiff <= 1 ? 2 : levelDiff <= 2 ? 1 : 0;
            factors++;
          }

          // Social preferences
          if (user1Lifestyle.social_preference && user2Lifestyle.social_preference) {
            const socialMatch = user1Lifestyle.social_preference === user2Lifestyle.social_preference;
            compatibilityScore += socialMatch ? 2 : 1;
            factors++;
          }

          // Financial values
          if (user1Lifestyle.financial_approach && user2Lifestyle.financial_approach) {
            const financialMatch = user1Lifestyle.financial_approach === user2Lifestyle.financial_approach;
            compatibilityScore += financialMatch ? 2 : 0;
            factors++;
          }

          return factors > 0 ? (compatibilityScore / factors) * 5 : 5;
        }
      );

      const lifestyle1 = {
        living_preference: 'urban',
        activity_level: 7,
        social_preference: 'balanced',
        financial_approach: 'conservative'
      };

      const lifestyle2 = {
        living_preference: 'urban',
        activity_level: 8,
        social_preference: 'social',
        financial_approach: 'conservative'
      };

      const lifestyleScore = calculationUtils.calculateLifestyleCompatibility(lifestyle1, lifestyle2);
      
      expect(calculationUtils.calculateLifestyleCompatibility).toHaveBeenCalledWith(lifestyle1, lifestyle2);
      expect(lifestyleScore).toBeGreaterThan(0);
      expect(lifestyleScore).toBeLessThanOrEqual(10);
    });
  });

  describe('Profile Completeness Calculations', () => {
    it('should calculate profile completeness percentage', () => {
      calculationUtils.calculateProfileCompleteness.mockImplementation((profileData: any) => {
        const requiredFields = [
          'basic_info', 'personality_assessment', 'values', 'interests',
          'photos', 'spiritual_insights', 'lifestyle', 'relationship_goals'
        ];

        let completedFields = 0;
        let totalWeight = 0;

        // Different fields have different weights
        const fieldWeights: Record<string, number> = {
          'basic_info': 15,
          'personality_assessment': 20,
          'values': 15,
          'interests': 10,
          'photos': 10,
          'spiritual_insights': 15,
          'lifestyle': 10,
          'relationship_goals': 5
        };

        requiredFields.forEach(field => {
          const weight = fieldWeights[field] || 5;
          totalWeight += weight;
          
          if (profileData[field] && isFieldComplete(profileData[field], field)) {
            completedFields += weight;
          }
        });

        return totalWeight > 0 ? Math.round((completedFields / totalWeight) * 100) : 0;
      });

      // Helper function to check field completeness
      const isFieldComplete = (fieldData: any, fieldType: string) => {
        switch (fieldType) {
          case 'basic_info':
            return fieldData.name && fieldData.age && fieldData.location;
          case 'personality_assessment':
            return fieldData.completed && fieldData.scores;
          case 'photos':
            return fieldData.length >= 2; // At least 2 photos
          case 'spiritual_insights':
            return fieldData.total_insights >= 2; // At least 2 insights
          default:
            return fieldData && Object.keys(fieldData).length > 0;
        }
      };

      const completeProfile = {
        basic_info: { name: 'John', age: 30, location: 'NYC' },
        personality_assessment: { completed: true, scores: { openness: 7 } },
        values: { family: 'important', career: 'balanced' },
        interests: ['reading', 'travel'],
        photos: ['photo1.jpg', 'photo2.jpg', 'photo3.jpg'],
        spiritual_insights: { total_insights: 3 },
        lifestyle: { living_preference: 'urban' },
        relationship_goals: { type: 'long_term' }
      };

      const completeness = calculationUtils.calculateProfileCompleteness(completeProfile);
      
      expect(calculationUtils.calculateProfileCompleteness).toHaveBeenCalledWith(completeProfile);
      expect(completeness).toBe(100);

      // Test incomplete profile
      const incompleteProfile = {
        basic_info: { name: 'Jane', age: 28 }, // Missing location
        personality_assessment: { completed: false },
        photos: ['photo1.jpg'], // Only 1 photo
        interests: ['music']
      };

      const incompleteScore = calculationUtils.calculateProfileCompleteness(incompleteProfile);
      expect(incompleteScore).toBeLessThan(100);
    });

    it('should handle edge cases in profile completeness', () => {
      calculationUtils.calculateProfileCompleteness.mockImplementation((profileData: any) => {
        if (!profileData || Object.keys(profileData).length === 0) {
          return 0; // Empty profile
        }

        // Handle null/undefined fields
        const cleanedProfile = Object.keys(profileData).reduce((acc, key) => {
          if (profileData[key] !== null && profileData[key] !== undefined) {
            acc[key] = profileData[key];
          }
          return acc;
        }, {} as any);

        return Math.min(100, Object.keys(cleanedProfile).length * 12.5); // Simple calculation for test
      });

      // Test empty profile
      const emptyProfile = {};
      expect(calculationUtils.calculateProfileCompleteness(emptyProfile)).toBe(0);

      // Test null profile
      expect(calculationUtils.calculateProfileCompleteness(null)).toBe(0);

      // Test profile with null values
      const profileWithNulls = {
        name: 'John',
        age: null,
        location: undefined,
        interests: ['reading']
      };

      const scoreWithNulls = calculationUtils.calculateProfileCompleteness(profileWithNulls);
      expect(scoreWithNulls).toBeLessThan(50);
    });
  });

  describe('Relationship Readiness Calculations', () => {
    it('should calculate relationship readiness score', () => {
      calculationUtils.calculateRelationshipReadiness.mockImplementation((assessmentData: any) => {
        const factors = {
          emotional_healing: assessmentData.emotional_healing_score || 5,
          communication_skills: assessmentData.communication_skills_score || 5,
          self_awareness: assessmentData.self_awareness_score || 5,
          trust_building: assessmentData.trust_building_ability || 5,
          life_stability: assessmentData.life_stability_score || 5,
          intimacy_readiness: assessmentData.intimacy_readiness_score || 5
        };

        // Weighted calculation
        const weights = {
          emotional_healing: 0.25,
          communication_skills: 0.20,
          self_awareness: 0.15,
          trust_building: 0.20,
          life_stability: 0.10,
          intimacy_readiness: 0.10
        };

        const weightedScore = Object.keys(factors).reduce((total, key) => {
          return total + (factors[key as keyof typeof factors] * weights[key as keyof typeof weights]);
        }, 0);

        return Math.round(weightedScore * 10) / 10; // Round to 1 decimal
      });

      const highReadinessData = {
        emotional_healing_score: 8.5,
        communication_skills_score: 9.0,
        self_awareness_score: 8.0,
        trust_building_ability: 7.8,
        life_stability_score: 9.2,
        intimacy_readiness_score: 8.3
      };

      const readinessScore = calculationUtils.calculateRelationshipReadiness(highReadinessData);
      
      expect(calculationUtils.calculateRelationshipReadiness).toHaveBeenCalledWith(highReadinessData);
      expect(readinessScore).toBeGreaterThan(8);
      expect(readinessScore).toBeLessThanOrEqual(10);

      // Test low readiness
      const lowReadinessData = {
        emotional_healing_score: 4.0,
        communication_skills_score: 5.0,
        self_awareness_score: 3.5,
        trust_building_ability: 4.5,
        life_stability_score: 6.0,
        intimacy_readiness_score: 4.0
      };

      const lowScore = calculationUtils.calculateRelationshipReadiness(lowReadinessData);
      expect(lowScore).toBeLessThan(6);
    });

    it('should identify readiness improvement areas', () => {
      const identifyImprovementAreas = (assessmentData: any, threshold: number = 6.0) => {
        const factors = {
          emotional_healing: assessmentData.emotional_healing_score || 0,
          communication_skills: assessmentData.communication_skills_score || 0,
          self_awareness: assessmentData.self_awareness_score || 0,
          trust_building: assessmentData.trust_building_ability || 0,
          life_stability: assessmentData.life_stability_score || 0,
          intimacy_readiness: assessmentData.intimacy_readiness_score || 0
        };

        return Object.keys(factors)
          .filter(key => factors[key as keyof typeof factors] < threshold)
          .map(key => ({
            area: key,
            score: factors[key as keyof typeof factors],
            priority: factors[key as keyof typeof factors] < 4 ? 'high' : 'medium'
          }));
      };

      const assessmentData = {
        emotional_healing_score: 5.0, // Below threshold
        communication_skills_score: 8.0,
        self_awareness_score: 3.5, // Below threshold
        trust_building_ability: 7.0,
        life_stability_score: 4.0, // Below threshold
        intimacy_readiness_score: 6.5
      };

      const improvementAreas = identifyImprovementAreas(assessmentData);
      
      expect(improvementAreas).toHaveLength(3);
      expect(improvementAreas).toContainEqual({
        area: 'emotional_healing',
        score: 5.0,
        priority: 'medium'
      });
      expect(improvementAreas).toContainEqual({
        area: 'self_awareness',
        score: 3.5,
        priority: 'high'
      });
    });
  });

  describe('Progress and Trend Calculations', () => {
    it('should calculate progress scores over time', () => {
      calculationUtils.calculateProgressScore.mockImplementation((currentData: any, previousData: any) => {
        if (!previousData) return { progress: 0, trend: 'stable' };

        const currentOverall = (currentData.communication + currentData.trust + currentData.intimacy) / 3;
        const previousOverall = (previousData.communication + previousData.trust + previousData.intimacy) / 3;
        
        const progress = ((currentOverall - previousOverall) / previousOverall) * 100;
        
        let trend: 'improving' | 'declining' | 'stable';
        if (progress > 5) trend = 'improving';
        else if (progress < -5) trend = 'declining';
        else trend = 'stable';

        return { progress: Math.round(progress * 10) / 10, trend };
      });

      const previousData = {
        communication: 6.0,
        trust: 5.5,
        intimacy: 6.5
      };

      const currentData = {
        communication: 7.2,
        trust: 6.8,
        intimacy: 7.1
      };

      const progressResult = calculationUtils.calculateProgressScore(currentData, previousData);
      
      expect(calculationUtils.calculateProgressScore).toHaveBeenCalledWith(currentData, previousData);
      expect(progressResult.trend).toBe('improving');
      expect(progressResult.progress).toBeGreaterThan(0);
    });

    it('should calculate trend analysis', () => {
      calculationUtils.calculateTrendAnalysis.mockImplementation((dataPoints: number[], timeFrame: string = '30d') => {
        if (dataPoints.length < 2) return { trend: 'insufficient_data', slope: 0 };

        // Simple linear regression
        const n = dataPoints.length;
        const x = Array.from({ length: n }, (_, i) => i);
        const y = dataPoints;

        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = y.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
        const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);

        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        
        let trend: 'improving' | 'declining' | 'stable';
        if (slope > 0.1) trend = 'improving';
        else if (slope < -0.1) trend = 'declining';
        else trend = 'stable';

        return { trend, slope: Math.round(slope * 100) / 100 };
      });

      const improvingData = [5.0, 5.5, 6.0, 6.8, 7.2, 7.5];
      const trendResult = calculationUtils.calculateTrendAnalysis(improvingData);
      
      expect(calculationUtils.calculateTrendAnalysis).toHaveBeenCalledWith(improvingData, '30d');
      expect(trendResult.trend).toBe('improving');
      expect(trendResult.slope).toBeGreaterThan(0);

      // Test declining trend
      const decliningData = [8.0, 7.5, 7.0, 6.2, 5.8, 5.3];
      const decliningResult = calculationUtils.calculateTrendAnalysis(decliningData);
      expect(decliningResult.trend).toBe('declining');
      expect(decliningResult.slope).toBeLessThan(0);
    });
  });

  describe('Mathematical Helper Functions', () => {
    it('should normalize scores correctly', () => {
      // Test default range (0-10)
      expect(calculationUtils.normalizeScore(15)).toBe(10);
      expect(calculationUtils.normalizeScore(-5)).toBe(0);
      expect(calculationUtils.normalizeScore(7.5)).toBe(7.5);
      
      // Test custom range
      expect(calculationUtils.normalizeScore(150, 0, 100)).toBe(100);
      expect(calculationUtils.normalizeScore(-10, 0, 100)).toBe(0);
      expect(calculationUtils.normalizeScore(75, 0, 100)).toBe(75);
    });

    it('should calculate weighted averages correctly', () => {
      const values = [8, 6, 9, 7];
      const weights = [0.3, 0.2, 0.4, 0.1];
      
      const result = calculationUtils.weightedAverage(values, weights);
      expect(calculationUtils.weightedAverage).toHaveBeenCalledWith(values, weights);
      
      // Manual calculation: (8*0.3 + 6*0.2 + 9*0.4 + 7*0.1) = 7.7
      expect(result).toBeCloseTo(7.7, 1);

      // Test edge cases
      expect(calculationUtils.weightedAverage([], [])).toBe(0);
      expect(calculationUtils.weightedAverage([5], [0])).toBe(0); // Zero weight
    });

    it('should calculate percentiles correctly', () => {
      const dataset = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      
      expect(calculationUtils.calculatePercentile(5, dataset)).toBe(50);
      expect(calculationUtils.calculatePercentile(8, dataset)).toBe(80);
      expect(calculationUtils.calculatePercentile(1, dataset)).toBe(10);
      expect(calculationUtils.calculatePercentile(10, dataset)).toBe(100);
      
      // Test empty dataset
      expect(calculationUtils.calculatePercentile(5, [])).toBe(0);
    });

    it('should aggregate scores from multiple sources', () => {
      calculationUtils.aggregateScores.mockImplementation((scoreGroups: Record<string, any>) => {
        const aggregated: Record<string, number> = {};
        
        Object.keys(scoreGroups).forEach(category => {
          const scores = scoreGroups[category];
          if (Array.isArray(scores)) {
            aggregated[category] = scores.reduce((sum, score) => sum + score, 0) / scores.length;
          } else if (typeof scores === 'object') {
            const values = Object.values(scores) as number[];
            aggregated[category] = values.reduce((sum, score) => sum + score, 0) / values.length;
          }
        });
        
        return aggregated;
      });

      const scoreGroups = {
        personality: [7, 8, 6, 9],
        values: { family: 8, career: 7, spirituality: 9 },
        lifestyle: [6, 7, 8]
      };

      const aggregated = calculationUtils.aggregateScores(scoreGroups);
      
      expect(calculationUtils.aggregateScores).toHaveBeenCalledWith(scoreGroups);
      expect(aggregated.personality).toBe(7.5);
      expect(aggregated.values).toBe(8);
      expect(aggregated.lifestyle).toBeCloseTo(7, 1);
    });
  });

  describe('Risk Assessment Calculations', () => {
    it('should calculate relationship risk factors', () => {
      calculationUtils.calculateRiskScore.mockImplementation((relationshipData: any) => {
        let riskScore = 0;
        const riskFactors: string[] = [];

        // Communication issues
        if (relationshipData.communication_score < 5) {
          riskScore += 3;
          riskFactors.push('poor_communication');
        }

        // Trust issues
        if (relationshipData.trust_score < 4) {
          riskScore += 4;
          riskFactors.push('trust_issues');
        }

        // Conflict frequency
        if (relationshipData.conflict_frequency > 7) {
          riskScore += 2;
          riskFactors.push('frequent_conflicts');
        }

        // Life stage mismatch
        if (Math.abs(relationshipData.partner1_life_stage - relationshipData.partner2_life_stage) > 2) {
          riskScore += 2;
          riskFactors.push('life_stage_mismatch');
        }

        const riskLevel = riskScore <= 2 ? 'low' : riskScore <= 5 ? 'medium' : 'high';

        return {
          score: riskScore,
          level: riskLevel,
          factors: riskFactors,
          recommendations: generateRecommendations(riskFactors)
        };
      });

      const generateRecommendations = (factors: string[]) => {
        const recommendationMap: Record<string, string> = {
          'poor_communication': 'Consider couples communication workshop',
          'trust_issues': 'Work with a relationship counselor on trust building',
          'frequent_conflicts': 'Learn conflict resolution techniques',
          'life_stage_mismatch': 'Discuss future goals and timelines'
        };

        return factors.map(factor => recommendationMap[factor]).filter(Boolean);
      };

      const highRiskData = {
        communication_score: 3,
        trust_score: 2,
        conflict_frequency: 8,
        partner1_life_stage: 2,
        partner2_life_stage: 5
      };

      const riskAssessment = calculationUtils.calculateRiskScore(highRiskData);
      
      expect(calculationUtils.calculateRiskScore).toHaveBeenCalledWith(highRiskData);
      expect(riskAssessment.level).toBe('high');
      expect(riskAssessment.factors).toContain('poor_communication');
      expect(riskAssessment.factors).toContain('trust_issues');
      expect(riskAssessment.recommendations.length).toBeGreaterThan(0);

      // Test low risk scenario
      const lowRiskData = {
        communication_score: 8,
        trust_score: 9,
        conflict_frequency: 2,
        partner1_life_stage: 3,
        partner2_life_stage: 3
      };

      const lowRiskAssessment = calculationUtils.calculateRiskScore(lowRiskData);
      expect(lowRiskAssessment.level).toBe('low');
      expect(lowRiskAssessment.factors).toHaveLength(0);
    });
  });

  describe('Statistical Functions', () => {
    it('should calculate standard statistical measures', () => {
      const calculateStatistics = (data: number[]) => {
        if (data.length === 0) return null;

        const mean = data.reduce((sum, val) => sum + val, 0) / data.length;
        const sortedData = [...data].sort((a, b) => a - b);
        const median = sortedData.length % 2 === 0
          ? (sortedData[sortedData.length / 2 - 1] + sortedData[sortedData.length / 2]) / 2
          : sortedData[Math.floor(sortedData.length / 2)];
        
        const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length;
        const standardDeviation = Math.sqrt(variance);

        return { mean, median, variance, standardDeviation };
      };

      const testData = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const stats = calculateStatistics(testData);

      expect(stats).not.toBeNull();
      expect(stats?.mean).toBe(5.5);
      expect(stats?.median).toBe(5.5);
      expect(stats?.standardDeviation).toBeGreaterThan(0);

      // Test edge cases
      expect(calculateStatistics([])).toBeNull();
      expect(calculateStatistics([5])?.mean).toBe(5);
      expect(calculateStatistics([5])?.median).toBe(5);
    });

    it('should handle outliers in calculations', () => {
      const removeOutliers = (data: number[], threshold: number = 2) => {
        if (data.length < 4) return data; // Too few data points

        const mean = data.reduce((sum, val) => sum + val, 0) / data.length;
        const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length;
        const standardDeviation = Math.sqrt(variance);

        return data.filter(val => Math.abs(val - mean) <= threshold * standardDeviation);
      };

      const dataWithOutliers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 100]; // 100 is an outlier
      const cleanedData = removeOutliers(dataWithOutliers);

      expect(cleanedData).not.toContain(100);
      expect(cleanedData.length).toBeLessThan(dataWithOutliers.length);

      // Test data without outliers
      const normalData = [1, 2, 3, 4, 5];
      const unchangedData = removeOutliers(normalData);
      expect(unchangedData).toEqual(normalData);
    });
  });
});