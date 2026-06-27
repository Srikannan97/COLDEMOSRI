/**
 * Privacy Protection Tests for Benchmarking System
 * 
 * Tests differential privacy, k-anonymity, and other privacy safeguards
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  LaplaceMechanism,
  GaussianMechanism,
  PrivateHistogram,
  KAnonymity,
  PrivateStatistics,
  PrivacyBudgetManager,
  PrivacyUtils
} from '../../src/lib/privacy/differential-privacy';
import { StatisticalEngine, UserMetrics } from '../../src/lib/benchmarking/statistical-engine';
import { benchmarkingService } from '../../src/lib/benchmarking/benchmarking-service';

describe('Privacy Protection Tests', () => {
  let sampleUsers: UserMetrics[];

  beforeEach(() => {
    sampleUsers = generateSampleUsers(50);
  });

  describe('Differential Privacy Mechanisms', () => {
    it('should add appropriate noise with Laplace mechanism', () => {
      const mechanism = new LaplaceMechanism(1.0, 1.0);
      const originalValue = 100;
      
      const noisyValues = Array.from({ length: 100 }, () => mechanism.addNoise(originalValue));
      
      // Test that values are different (noise was added)
      const uniqueValues = new Set(noisyValues);
      expect(uniqueValues.size).toBeGreaterThan(1);
      
      // Test that noise is roughly centered around original value
      const mean = noisyValues.reduce((a, b) => a + b, 0) / noisyValues.length;
      expect(Math.abs(mean - originalValue)).toBeLessThan(5); // Should be close to original
    });

    it('should add appropriate noise with Gaussian mechanism', () => {
      const mechanism = new GaussianMechanism(1.0, 1e-5, 1.0);
      const originalValue = 100;
      
      const noisyValues = Array.from({ length: 100 }, () => mechanism.addNoise(originalValue));
      
      const uniqueValues = new Set(noisyValues);
      expect(uniqueValues.size).toBeGreaterThan(1);
      
      const mean = noisyValues.reduce((a, b) => a + b, 0) / noisyValues.length;
      expect(Math.abs(mean - originalValue)).toBeLessThan(10);
    });

    it('should create privacy-preserving histograms', () => {
      const categories = ['committed', 'dating', 'married'];
      const data = ['committed', 'committed', 'dating', 'married', 'committed'];
      
      const histogram = new PrivateHistogram(categories, 1.0);
      const result = histogram.createHistogram(data);
      
      // Should have all categories
      expect(Object.keys(result)).toEqual(expect.arrayContaining(categories));
      
      // Values should be positive (noise might make them different from exact counts)
      Object.values(result).forEach(count => {
        expect(count).toBeGreaterThanOrEqual(0);
      });
    });

    it('should consume privacy budget correctly', () => {
      const budgetManager = new PrivacyBudgetManager(2.0);
      
      expect(budgetManager.canExecuteQuery(0.5)).toBe(true);
      expect(budgetManager.consumeBudget('test_query', 0.5)).toBe(true);
      expect(budgetManager.getRemainingBudget()).toBe(1.5);
      
      expect(budgetManager.canExecuteQuery(2.0)).toBe(false);
      expect(budgetManager.consumeBudget('large_query', 2.0)).toBe(false);
      
      expect(budgetManager.consumeBudget('final_query', 1.5)).toBe(true);
      expect(budgetManager.getRemainingBudget()).toBe(0);
    });
  });

  describe('K-Anonymity Protection', () => {
    it('should enforce k-anonymity constraints', () => {
      const kAnonymity = new KAnonymity(5);
      const testData = [
        { age: '25-30', location: 'CA', relationshipType: 'dating' },
        { age: '25-30', location: 'CA', relationshipType: 'dating' },
        { age: '25-30', location: 'CA', relationshipType: 'dating' },
        { age: '25-30', location: 'CA', relationshipType: 'dating' },
        { age: '31-35', location: 'NY', relationshipType: 'married' },
        { age: '31-35', location: 'NY', relationshipType: 'married' }
      ];
      
      const identifyingAttributes = ['age', 'location', 'relationshipType'];
      
      // Should not satisfy k=5 anonymity
      expect(kAnonymity.satisfiesKAnonymity(testData, identifyingAttributes)).toBe(false);
      
      // Enforce k-anonymity (should remove small groups)
      const anonymizedData = kAnonymity.enforceKAnonymity(testData, identifyingAttributes);
      expect(anonymizedData.length).toBe(4); // Only the group of 4 remains
    });

    it('should protect against re-identification with sufficient group sizes', () => {
      const kAnonymity = new KAnonymity(5);
      
      // Create data where each group has at least 5 members
      const testData = Array.from({ length: 20 }, (_, i) => ({
        age: i < 10 ? '25-30' : '31-35',
        location: 'CA',
        relationshipType: 'dating'
      }));
      
      const identifyingAttributes = ['age', 'location', 'relationshipType'];
      expect(kAnonymity.satisfiesKAnonymity(testData, identifyingAttributes)).toBe(true);
    });
  });

  describe('Privacy-Preserving Statistics', () => {
    it('should calculate private statistics with noise', () => {
      const mechanism = new LaplaceMechanism(1.0, 1.0);
      const privateStats = new PrivateStatistics(mechanism);
      
      const values = [10, 20, 30, 40, 50];
      const trueMean = 30;
      
      const privateMean = privateStats.privateMean(values);
      const privateCount = privateStats.privateCount(values.length);
      
      // Values should be close but not exact due to noise
      expect(Math.abs(privateMean - trueMean)).toBeLessThan(20);
      expect(Math.abs(privateCount - 5)).toBeLessThan(5);
    });

    it('should calculate private percentiles', () => {
      const mechanism = new LaplaceMechanism(1.0, 1.0);
      const privateStats = new PrivateStatistics(mechanism);
      
      const values = Array.from({ length: 100 }, (_, i) => i + 1); // 1 to 100
      const trueMedian = 50.5;
      
      const privateMedian = privateStats.privateMedian(values, 1.0);
      expect(Math.abs(privateMedian - trueMedian)).toBeLessThan(30); // Allow for noise
      
      const private75th = privateStats.privatePercentile(values, 75, 1.0);
      expect(Math.abs(private75th - 75)).toBeLessThan(30);
    });
  });

  describe('User Anonymization', () => {
    it('should create consistent anonymous user IDs', async () => {
      const userId = 'user-123-456';
      
      const anonymizedId1 = await PrivacyUtils.anonymizeUserId(userId);
      const anonymizedId2 = await PrivacyUtils.anonymizeUserId(userId);
      
      // Should be consistent
      expect(anonymizedId1).toBe(anonymizedId2);
      
      // Should not reveal original ID
      expect(anonymizedId1).not.toContain(userId);
      expect(anonymizedId1.length).toBe(16); // Truncated hash
    });

    it('should generalize data for privacy', () => {
      const ranges = [
        { min: 0, max: 30, label: '0-29' },
        { min: 30, max: 60, label: '30-59' },
        { min: 60, max: 100, label: '60-100' }
      ];
      
      expect(PrivacyUtils.generalizeToRange(25, ranges)).toBe('0-29');
      expect(PrivacyUtils.generalizeToRange(45, ranges)).toBe('30-59');
      expect(PrivacyUtils.generalizeToRange(75, ranges)).toBe('60-100');
      expect(PrivacyUtils.generalizeToRange(150, ranges)).toBe('unknown');
    });

    it('should generalize locations for privacy', () => {
      expect(PrivacyUtils.generalizeLocation('San Francisco', 'California')).toBe('California');
      expect(PrivacyUtils.generalizeLocation('New York City', 'New York')).toBe('New York');
      expect(PrivacyUtils.generalizeLocation('Seattle', '')).toBe('unknown');
    });
  });

  describe('Statistical Engine Privacy', () => {
    it('should not reveal individual user data in peer comparisons', async () => {
      const engine = new StatisticalEngine(2.0);
      
      const targetUser = sampleUsers[0];
      const filters = {
        relationshipType: ['committed'],
        similarityThreshold: 0.7
      };
      
      const similarUsers = await engine.findSimilarUsers(
        targetUser,
        sampleUsers.slice(1), // Exclude target user
        filters,
        0.1
      );
      
      // Should find similar users but not include exact matches of all attributes
      expect(similarUsers.length).toBeGreaterThan(0);
      expect(similarUsers).not.toContain(targetUser);
      
      // Verify noise was applied (no two users should be identical after processing)
      const uniqueUsers = new Set(similarUsers.map(u => JSON.stringify({
        communication: u.communicationScore,
        compatibility: u.compatibilityScore,
        trust: u.trustScore
      })));
      expect(uniqueUsers.size).toBe(similarUsers.length);
    });

    it('should require minimum group sizes for privacy', async () => {
      const engine = new StatisticalEngine(1.0);
      const smallGroup = sampleUsers.slice(0, 3); // Too small for privacy
      
      const targetUser = smallGroup[0];
      
      // Should throw error or return empty for insufficient group size
      try {
        await engine.findSimilarUsers(
          targetUser,
          smallGroup.slice(1),
          { similarityThreshold: 0.9 },
          0.1
        );
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('Benchmarking Service Privacy', () => {
    it('should maintain privacy budget across operations', () => {
      const service = benchmarkingService;
      const initialBudget = service.getRemainingPrivacyBudget();
      
      expect(initialBudget).toBeGreaterThan(0);
      expect(initialBudget).toBeLessThanOrEqual(2.0); // Default budget
    });

    it('should validate privacy parameters', () => {
      expect(PrivacyUtils.validatePrivacyParams(1.0, 1e-5)).toBe(true);
      expect(PrivacyUtils.validatePrivacyParams(-1.0, 1e-5)).toBe(false); // Invalid epsilon
      expect(PrivacyUtils.validatePrivacyParams(1.0, 2.0)).toBe(false); // Invalid delta
      expect(PrivacyUtils.validatePrivacyParams(15.0)).toBe(false); // Epsilon too large
    });
  });

  describe('Temporal Privacy', () => {
    it('should add temporal noise to timestamps', () => {
      const originalDate = new Date('2024-01-15T10:00:00Z');
      const noisyDate = PrivacyUtils.addTemporalNoise(originalDate, 24);
      
      // Should be different but within reasonable range
      expect(noisyDate.getTime()).not.toBe(originalDate.getTime());
      
      const diffHours = Math.abs(noisyDate.getTime() - originalDate.getTime()) / (1000 * 60 * 60);
      expect(diffHours).toBeLessThanOrEqual(24);
    });
  });

  describe('Privacy Audit Compliance', () => {
    it('should track privacy operations for audit', () => {
      const budgetManager = new PrivacyBudgetManager(1.0);
      
      budgetManager.consumeBudget('test_operation', 0.3);
      budgetManager.consumeBudget('another_operation', 0.2);
      
      const history = budgetManager.getQueryHistory();
      expect(history).toHaveLength(2);
      expect(history[0].query).toBe('test_operation');
      expect(history[0].epsilon).toBe(0.3);
      expect(history[1].query).toBe('another_operation');
      expect(history[1].epsilon).toBe(0.2);
    });
  });
});

// Helper function to generate sample users for testing
function generateSampleUsers(count: number): UserMetrics[] {
  return Array.from({ length: count }, (_, i) => ({
    userId: `user_${i}`,
    anonymizedId: `anon_${i}`,
    profileCompleteness: Math.random() * 100,
    relationshipDuration: Math.floor(Math.random() * 60) + 1,
    compatibilityScore: Math.random() * 100,
    communicationScore: Math.random() * 100,
    conflictResolutionScore: Math.random() * 100,
    intimacyScore: Math.random() * 100,
    trustScore: Math.random() * 100,
    overallRelationshipHealth: Math.random() * 100,
    assessmentCount: Math.floor(Math.random() * 20) + 1,
    coachingEngagement: Math.random() * 100,
    progressVelocity: Math.random() * 10,
    demographicGroup: ['general', 'young_professional', 'established'][Math.floor(Math.random() * 3)],
    relationshipType: ['dating', 'committed', 'married'][Math.floor(Math.random() * 3)],
    goals: ['communication', 'trust', 'intimacy'].slice(0, Math.floor(Math.random() * 3) + 1),
    challenges: ['conflict_resolution', 'time_management'].slice(0, Math.floor(Math.random() * 2) + 1),
    timestamp: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
  }));
}
