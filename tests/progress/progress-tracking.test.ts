import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { testDataGenerator, createMockUser, createProgressHistory } from '../fixtures/test-data-generator';
import type { ProgressMetrics, UserProfile } from '../fixtures/test-data-generator';

// Mock the progress tracking algorithm
interface ProgressTracker {
  calculateTrend(metrics: ProgressMetrics[]): {
    trend: 'improving' | 'stable' | 'declining';
    confidence: number;
    rate: number; // change per week
  };
  
  identifyMilestones(metrics: ProgressMetrics[]): {
    milestones: Array<{
      type: 'goal_achieved' | 'significant_improvement' | 'consistency_streak';
      timestamp: Date;
      value: number;
      description: string;
    }>;
  };
  
  calculateOverallScore(metrics: ProgressMetrics[]): {
    score: number; // 0-100
    breakdown: Record<string, number>;
    reliability: number; // confidence in the score
  };
  
  predictNextWeek(metrics: ProgressMetrics[]): {
    predicted: Partial<ProgressMetrics>;
    confidence: number;
  };
}

class MockProgressTracker implements ProgressTracker {
  calculateTrend(metrics: ProgressMetrics[]) {
    if (metrics.length < 2) {
      return { trend: 'stable' as const, confidence: 0.1, rate: 0 };
    }
    
    const recent = metrics.slice(-7); // Last 7 days
    const older = metrics.slice(-14, -7); // Previous 7 days
    
    const recentAvg = recent.reduce((sum, m) => sum + m.relationshipSatisfaction, 0) / recent.length;
    const olderAvg = older.reduce((sum, m) => sum + m.relationshipSatisfaction, 0) / older.length;
    
    const rate = (recentAvg - olderAvg) / 7; // Change per day
    const trend = rate > 0.1 ? 'improving' : rate < -0.1 ? 'declining' : 'stable';
    const confidence = Math.min(0.9, Math.max(0.3, Math.abs(rate) * 5));
    
    return { trend, confidence, rate: rate * 7 }; // Rate per week
  }
  
  identifyMilestones(metrics: ProgressMetrics[]) {
    const milestones: any[] = [];
    
    for (let i = 1; i < metrics.length; i++) {
      const current = metrics[i];
      const previous = metrics[i - 1];
      
      // Goal completion milestone
      if (current.goalCompletion >= 100 && previous.goalCompletion < 100) {
        milestones.push({
          type: 'goal_achieved',
          timestamp: current.timestamp,
          value: current.goalCompletion,
          description: 'Reached 100% goal completion'
        });
      }
      
      // Significant improvement
      if (current.relationshipSatisfaction - previous.relationshipSatisfaction >= 2) {
        milestones.push({
          type: 'significant_improvement',
          timestamp: current.timestamp,
          value: current.relationshipSatisfaction,
          description: 'Significant improvement in relationship satisfaction'
        });
      }
      
      // Consistency streak (7+ days of improvement)
      if (i >= 7) {
        const last7 = metrics.slice(i - 6, i + 1);
        const isConsistentGrowth = last7.every((m, idx) => 
          idx === 0 || m.relationshipSatisfaction >= last7[idx - 1].relationshipSatisfaction - 0.1
        );
        
        if (isConsistentGrowth) {
          milestones.push({
            type: 'consistency_streak',
            timestamp: current.timestamp,
            value: 7,
            description: '7-day consistency streak achieved'
          });
        }
      }
    }
    
    return { milestones };
  }
  
  calculateOverallScore(metrics: ProgressMetrics[]) {
    if (metrics.length === 0) {
      return { score: 0, breakdown: {}, reliability: 0 };
    }
    
    const latest = metrics[metrics.length - 1];
    const breakdown = {
      satisfaction: latest.relationshipSatisfaction * 10, // Convert to 0-100
      communication: latest.communicationQuality * 10,
      conflict: latest.conflictResolution * 10,
      intimacy: latest.intimacyLevel * 10,
      trust: latest.trustLevel * 10,
      goals: latest.goalCompletion
    };
    
    const weights = {
      satisfaction: 0.25,
      communication: 0.20,
      conflict: 0.15,
      intimacy: 0.15,
      trust: 0.20,
      goals: 0.05
    };
    
    const score = Object.entries(breakdown).reduce((sum, [key, value]) => 
      sum + (value * weights[key as keyof typeof weights]), 0
    );
    
    const reliability = Math.min(0.95, metrics.length / 30); // More data = higher reliability
    
    return { score: Math.round(score), breakdown, reliability };
  }
  
  predictNextWeek(metrics: ProgressMetrics[]) {
    if (metrics.length < 7) {
      return { predicted: {}, confidence: 0.1 };
    }
    
    const trend = this.calculateTrend(metrics);
    const latest = metrics[metrics.length - 1];
    
    const predicted: Partial<ProgressMetrics> = {
      relationshipSatisfaction: Math.max(1, Math.min(10, 
        latest.relationshipSatisfaction + trend.rate
      )),
      goalCompletion: Math.max(0, Math.min(100,
        latest.goalCompletion + (trend.rate > 0 ? 5 : trend.rate < 0 ? -2 : 1)
      ))
    };
    
    return { predicted, confidence: trend.confidence };
  }
}

describe('Progress Tracking Algorithm', () => {
  let progressTracker: ProgressTracker;
  let testUser: UserProfile;
  
  beforeEach(() => {
    progressTracker = new MockProgressTracker();
    testUser = createMockUser('couple');
    jest.clearAllMocks();
  });

  describe('Trend Calculation', () => {
    it('should detect improving trend correctly', () => {
      const metrics = createProgressHistory(testUser.id, 14, false);
      // Manually adjust for improvement
      metrics.slice(-7).forEach((metric, idx) => {
        metric.relationshipSatisfaction += idx * 0.3; // Gradual improvement
      });
      
      const result = progressTracker.calculateTrend(metrics);
      
      expect(result.trend).toBe('improving');
      expect(result.confidence).toBeGreaterThan(0.5);
      expect(result.rate).toBeGreaterThan(0);
    });
    
    it('should detect declining trend correctly', () => {
      const metrics = createProgressHistory(testUser.id, 14, false);
      // Manually adjust for decline
      metrics.slice(-7).forEach((metric, idx) => {
        metric.relationshipSatisfaction -= idx * 0.3; // Gradual decline
      });
      
      const result = progressTracker.calculateTrend(metrics);
      
      expect(result.trend).toBe('declining');
      expect(result.confidence).toBeGreaterThan(0.5);
      expect(result.rate).toBeLessThan(0);
    });
    
    it('should detect stable trend when changes are minimal', () => {
      const metrics = createProgressHistory(testUser.id, 14, false);
      // Keep values relatively stable
      metrics.forEach(metric => {
        metric.relationshipSatisfaction = 7 + (Math.random() - 0.5) * 0.1;
      });
      
      const result = progressTracker.calculateTrend(metrics);
      
      expect(result.trend).toBe('stable');
      expect(Math.abs(result.rate)).toBeLessThan(0.5);
    });
    
    it('should handle insufficient data gracefully', () => {
      const result = progressTracker.calculateTrend([]);
      
      expect(result.trend).toBe('stable');
      expect(result.confidence).toBeLessThan(0.2);
      expect(result.rate).toBe(0);
    });
  });

  describe('Milestone Identification', () => {
    it('should identify goal achievement milestone', () => {
      const metrics = createProgressHistory(testUser.id, 10, false);
      metrics[7].goalCompletion = 99;
      metrics[8].goalCompletion = 100;
      
      const result = progressTracker.identifyMilestones(metrics);
      
      const goalMilestone = result.milestones.find(m => m.type === 'goal_achieved');
      expect(goalMilestone).toBeDefined();
      expect(goalMilestone?.value).toBe(100);
    });
    
    it('should identify significant improvement milestone', () => {
      const metrics = createProgressHistory(testUser.id, 10, false);
      metrics[5].relationshipSatisfaction = 5;
      metrics[6].relationshipSatisfaction = 8; // +3 improvement
      
      const result = progressTracker.identifyMilestones(metrics);
      
      const improvementMilestone = result.milestones.find(m => m.type === 'significant_improvement');
      expect(improvementMilestone).toBeDefined();
      expect(improvementMilestone?.value).toBe(8);
    });
    
    it('should identify consistency streaks', () => {
      const metrics = createProgressHistory(testUser.id, 10, false);
      // Create 7-day consistent improvement
      for (let i = 3; i < 10; i++) {
        metrics[i].relationshipSatisfaction = 6 + (i - 3) * 0.2;
      }
      
      const result = progressTracker.identifyMilestones(metrics);
      
      const streakMilestone = result.milestones.find(m => m.type === 'consistency_streak');
      expect(streakMilestone).toBeDefined();
      expect(streakMilestone?.value).toBe(7);
    });
    
    it('should not identify false milestones', () => {
      const metrics = createProgressHistory(testUser.id, 5, false);
      // Ensure no dramatic changes
      metrics.forEach((metric, idx) => {
        metric.relationshipSatisfaction = 6;
        metric.goalCompletion = 50;
      });
      
      const result = progressTracker.identifyMilestones(metrics);
      
      expect(result.milestones).toHaveLength(0);
    });
  });

  describe('Overall Score Calculation', () => {
    it('should calculate weighted overall score correctly', () => {
      const metrics = [{
        id: '1',
        userId: testUser.id,
        timestamp: new Date(),
        relationshipSatisfaction: 8, // 80 points with 25% weight = 20
        communicationQuality: 7, // 70 points with 20% weight = 14
        conflictResolution: 6, // 60 points with 15% weight = 9
        intimacyLevel: 9, // 90 points with 15% weight = 13.5
        trustLevel: 8, // 80 points with 20% weight = 16
        goalCompletion: 75, // 75 points with 5% weight = 3.75
        assessmentType: 'daily' as const
      }];
      
      const result = progressTracker.calculateOverallScore(metrics);
      
      expect(result.score).toBe(76); // Sum = 76.25, rounded = 76
      expect(result.breakdown.satisfaction).toBe(80);
      expect(result.breakdown.goals).toBe(75);
      expect(result.reliability).toBeGreaterThan(0);
    });
    
    it('should increase reliability with more data points', () => {
      const fewMetrics = createProgressHistory(testUser.id, 5, false);
      const manyMetrics = createProgressHistory(testUser.id, 30, false);
      
      const resultFew = progressTracker.calculateOverallScore(fewMetrics);
      const resultMany = progressTracker.calculateOverallScore(manyMetrics);
      
      expect(resultMany.reliability).toBeGreaterThan(resultFew.reliability);
    });
    
    it('should handle empty metrics gracefully', () => {
      const result = progressTracker.calculateOverallScore([]);
      
      expect(result.score).toBe(0);
      expect(result.reliability).toBe(0);
      expect(Object.keys(result.breakdown)).toHaveLength(0);
    });
  });

  describe('Next Week Prediction', () => {
    it('should predict improvement based on positive trend', () => {
      const metrics = createProgressHistory(testUser.id, 14, false);
      // Create improving trend
      metrics.slice(-7).forEach((metric, idx) => {
        metric.relationshipSatisfaction = 6 + idx * 0.2;
      });
      
      const result = progressTracker.predictNextWeek(metrics);
      
      expect(result.predicted.relationshipSatisfaction)
        .toBeGreaterThan(metrics[metrics.length - 1].relationshipSatisfaction);
      expect(result.confidence).toBeGreaterThan(0.5);
    });
    
    it('should predict decline based on negative trend', () => {
      const metrics = createProgressHistory(testUser.id, 14, false);
      // Create declining trend
      metrics.slice(-7).forEach((metric, idx) => {
        metric.relationshipSatisfaction = 8 - idx * 0.2;
      });
      
      const result = progressTracker.predictNextWeek(metrics);
      
      expect(result.predicted.relationshipSatisfaction)
        .toBeLessThan(metrics[metrics.length - 1].relationshipSatisfaction);
      expect(result.confidence).toBeGreaterThan(0.5);
    });
    
    it('should respect bounds in predictions', () => {
      const metrics = createProgressHistory(testUser.id, 14, false);
      metrics.slice(-7).forEach(metric => {
        metric.relationshipSatisfaction = 9.8; // Very high
      });
      
      const result = progressTracker.predictNextWeek(metrics);
      
      expect(result.predicted.relationshipSatisfaction).toBeLessThanOrEqual(10);
      expect(result.predicted.relationshipSatisfaction).toBeGreaterThanOrEqual(1);
    });
    
    it('should have low confidence with insufficient data', () => {
      const metrics = createProgressHistory(testUser.id, 3, false);
      
      const result = progressTracker.predictNextWeek(metrics);
      
      expect(result.confidence).toBeLessThan(0.3);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle malformed data gracefully', () => {
      const malformedMetrics = [
        { relationshipSatisfaction: null } as any,
        { relationshipSatisfaction: -5 } as any,
        { relationshipSatisfaction: 15 } as any,
      ];
      
      expect(() => {
        progressTracker.calculateTrend(malformedMetrics);
      }).not.toThrow();
    });
    
    it('should handle extreme outliers', () => {
      const metrics = createProgressHistory(testUser.id, 10, false);
      metrics[5].relationshipSatisfaction = 100; // Extreme outlier
      
      const result = progressTracker.calculateTrend(metrics);
      
      expect(result).toBeDefined();
      expect(result.confidence).toBeGreaterThan(0);
    });
    
    it('should maintain performance with large datasets', () => {
      const startTime = Date.now();
      const largeDataset = testDataGenerator.generateProgressMetrics(testUser.id, 1000, false);
      
      const result = progressTracker.calculateOverallScore(largeDataset);
      const duration = Date.now() - startTime;
      
      expect(result).toBeDefined();
      expect(duration).toBeLessThan(1000); // Should complete within 1 second
    });
  });

  describe('Real-world Scenarios', () => {
    it('should handle relationship crisis scenario', () => {
      const metrics = createProgressHistory(testUser.id, 30, false);
      // Simulate crisis - sudden drop in multiple areas
      const crisisStart = Math.floor(metrics.length * 0.7);
      for (let i = crisisStart; i < metrics.length; i++) {
        metrics[i].relationshipSatisfaction *= 0.4;
        metrics[i].trustLevel *= 0.3;
        metrics[i].communicationQuality *= 0.5;
      }
      
      const trend = progressTracker.calculateTrend(metrics);
      const milestones = progressTracker.identifyMilestones(metrics);
      const prediction = progressTracker.predictNextWeek(metrics);
      
      expect(trend.trend).toBe('declining');
      expect(trend.confidence).toBeGreaterThan(0.7);
      expect(prediction.predicted.relationshipSatisfaction).toBeLessThan(5);
    });
    
    it('should handle recovery after therapy scenario', () => {
      const metrics = createProgressHistory(testUser.id, 60, true);
      // Simulate therapy effect - gradual but consistent improvement
      const recoveryStart = Math.floor(metrics.length * 0.6);
      for (let i = recoveryStart; i < metrics.length; i++) {
        const progress = (i - recoveryStart) / (metrics.length - recoveryStart);
        metrics[i].relationshipSatisfaction += progress * 2;
        metrics[i].communicationQuality += progress * 1.5;
        metrics[i].conflictResolution += progress * 1.8;
      }
      
      const trend = progressTracker.calculateTrend(metrics);
      const milestones = progressTracker.identifyMilestones(metrics);
      
      expect(trend.trend).toBe('improving');
      expect(milestones.milestones.some(m => m.type === 'significant_improvement')).toBe(true);
    });
  });
});