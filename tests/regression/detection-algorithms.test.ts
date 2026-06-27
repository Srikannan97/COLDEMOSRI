import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { testDataGenerator, createRegressionScenario } from '../fixtures/test-data-generator';
import type { ProgressMetrics, RegressionEvent } from '../fixtures/test-data-generator';

interface RegressionDetector {
  detectRegression(
    currentMetrics: ProgressMetrics[],
    threshold?: {
      sensitivity: 'low' | 'medium' | 'high';
      lookbackPeriod: number; // days
      minimumSeverity: 'low' | 'medium' | 'high' | 'critical';
    }
  ): {
    detected: boolean;
    events: RegressionEvent[];
    confidence: number;
    recommendation: 'monitor' | 'coach_alert' | 'immediate_intervention';
  };

  analyzePattern(events: RegressionEvent[]): {
    pattern: 'isolated' | 'recurring' | 'escalating' | 'chronic';
    primaryCategory: string;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    interventionUrgency: number; // 0-100
  };

  calculateAccuracy(
    predictions: RegressionEvent[],
    actualOutcomes: Array<{ userId: string; actualRegression: boolean; timestamp: Date }>
  ): {
    sensitivity: number; // True positive rate
    specificity: number; // True negative rate
    precision: number;
    recall: number;
    f1Score: number;
    auc: number; // Area under curve
  };
}

class MockRegressionDetector implements RegressionDetector {
  private readonly thresholds = {
    low: { satisfactionDrop: 1.0, trustDrop: 0.8, communicationDrop: 1.2 },
    medium: { satisfactionDrop: 1.5, trustDrop: 1.2, communicationDrop: 1.5 },
    high: { satisfactionDrop: 2.0, trustDrop: 1.5, communicationDrop: 2.0 }
  };

  detectRegression(
    currentMetrics: ProgressMetrics[],
    threshold = {
      sensitivity: 'medium' as const,
      lookbackPeriod: 14,
      minimumSeverity: 'low' as const
    }
  ) {
    const events: RegressionEvent[] = [];
    
    if (currentMetrics.length < 5) {
      return {
        detected: false,
        events: [],
        confidence: 0.1,
        recommendation: 'monitor' as const
      };
    }

    const sortedMetrics = [...currentMetrics].sort((a, b) => 
      a.timestamp.getTime() - b.timestamp.getTime()
    );

    const recentPeriod = threshold.lookbackPeriod;
    const thresholdConfig = this.thresholds[threshold.sensitivity];

    for (let i = recentPeriod; i < sortedMetrics.length; i++) {
      const current = sortedMetrics[i];
      const baseline = sortedMetrics.slice(Math.max(0, i - recentPeriod), i);
      
      const baselineAvg = {
        satisfaction: baseline.reduce((sum, m) => sum + m.relationshipSatisfaction, 0) / baseline.length,
        trust: baseline.reduce((sum, m) => sum + m.trustLevel, 0) / baseline.length,
        communication: baseline.reduce((sum, m) => sum + m.communicationQuality, 0) / baseline.length
      };

      // Check for satisfaction regression
      if (baselineAvg.satisfaction - current.relationshipSatisfaction >= thresholdConfig.satisfactionDrop) {
        const severity = this.calculateSeverity(
          baselineAvg.satisfaction - current.relationshipSatisfaction,
          'satisfaction'
        );
        
        events.push({
          id: `reg_${Date.now()}_${Math.random()}`,
          userId: current.userId,
          timestamp: current.timestamp,
          severity,
          category: 'communication',
          description: `Relationship satisfaction dropped from ${baselineAvg.satisfaction.toFixed(1)} to ${current.relationshipSatisfaction}`,
          confidence: this.calculateConfidence(baselineAvg.satisfaction - current.relationshipSatisfaction, baseline.length),
          resolved: false
        });
      }

      // Check for trust regression
      if (baselineAvg.trust - current.trustLevel >= thresholdConfig.trustDrop) {
        const severity = this.calculateSeverity(
          baselineAvg.trust - current.trustLevel,
          'trust'
        );
        
        events.push({
          id: `reg_${Date.now()}_${Math.random()}`,
          userId: current.userId,
          timestamp: current.timestamp,
          severity,
          category: 'trust',
          description: `Trust level dropped from ${baselineAvg.trust.toFixed(1)} to ${current.trustLevel}`,
          confidence: this.calculateConfidence(baselineAvg.trust - current.trustLevel, baseline.length),
          resolved: false
        });
      }

      // Check for communication regression
      if (baselineAvg.communication - current.communicationQuality >= thresholdConfig.communicationDrop) {
        const severity = this.calculateSeverity(
          baselineAvg.communication - current.communicationQuality,
          'communication'
        );
        
        events.push({
          id: `reg_${Date.now()}_${Math.random()}`,
          userId: current.userId,
          timestamp: current.timestamp,
          severity,
          category: 'communication',
          description: `Communication quality dropped from ${baselineAvg.communication.toFixed(1)} to ${current.communicationQuality}`,
          confidence: this.calculateConfidence(baselineAvg.communication - current.communicationQuality, baseline.length),
          resolved: false
        });
      }
    }

    // Filter by minimum severity
    const filteredEvents = events.filter(event => 
      this.severityToNumber(event.severity) >= this.severityToNumber(threshold.minimumSeverity)
    );

    const detected = filteredEvents.length > 0;
    const confidence = detected ? 
      filteredEvents.reduce((sum, e) => sum + e.confidence, 0) / filteredEvents.length : 0;
    
    let recommendation: 'monitor' | 'coach_alert' | 'immediate_intervention' = 'monitor';
    
    if (filteredEvents.some(e => e.severity === 'critical')) {
      recommendation = 'immediate_intervention';
    } else if (filteredEvents.some(e => e.severity === 'high') || filteredEvents.length >= 2) {
      recommendation = 'coach_alert';
    }

    return {
      detected,
      events: filteredEvents,
      confidence,
      recommendation
    };
  }

  analyzePattern(events: RegressionEvent[]) {
    if (events.length === 0) {
      return {
        pattern: 'isolated' as const,
        primaryCategory: 'none',
        riskLevel: 'low' as const,
        interventionUrgency: 0
      };
    }

    // Sort events by timestamp
    const sortedEvents = [...events].sort((a, b) => 
      a.timestamp.getTime() - b.timestamp.getTime()
    );

    // Analyze pattern
    let pattern: 'isolated' | 'recurring' | 'escalating' | 'chronic';
    
    if (events.length === 1) {
      pattern = 'isolated';
    } else {
      // Check for escalation (increasing severity over time)
      const severityNumbers = sortedEvents.map(e => this.severityToNumber(e.severity));
      const isEscalating = severityNumbers.length > 1 && 
        severityNumbers.slice(1).every((severity, idx) => 
          severity >= severityNumbers[idx]
        );

      // Check for chronic pattern (events spanning >30 days)
      const timeSpan = sortedEvents[sortedEvents.length - 1].timestamp.getTime() - 
                      sortedEvents[0].timestamp.getTime();
      const daySpan = timeSpan / (1000 * 60 * 60 * 24);

      if (isEscalating) {
        pattern = 'escalating';
      } else if (daySpan > 30 && events.length > 5) {
        pattern = 'chronic';
      } else {
        pattern = 'recurring';
      }
    }

    // Primary category analysis
    const categoryCounts = events.reduce((counts, event) => {
      counts[event.category] = (counts[event.category] || 0) + 1;
      return counts;
    }, {} as Record<string, number>);
    
    const primaryCategory = Object.entries(categoryCounts)
      .sort(([, a], [, b]) => b - a)[0][0];

    // Risk level calculation
    const maxSeverity = Math.max(...events.map(e => this.severityToNumber(e.severity)));
    const avgConfidence = events.reduce((sum, e) => sum + e.confidence, 0) / events.length;
    
    let riskLevel: 'low' | 'medium' | 'high' | 'critical';
    if (maxSeverity >= 4 || (pattern === 'escalating' && avgConfidence > 0.8)) {
      riskLevel = 'critical';
    } else if (maxSeverity >= 3 || pattern === 'escalating' || events.length >= 5) {
      riskLevel = 'high';
    } else if (maxSeverity >= 2 || pattern === 'recurring') {
      riskLevel = 'medium';
    } else {
      riskLevel = 'low';
    }

    // Intervention urgency (0-100)
    let interventionUrgency = 0;
    interventionUrgency += maxSeverity * 20; // Max 80 for severity
    interventionUrgency += events.length * 5; // +5 per event, max reasonable ~20
    interventionUrgency += avgConfidence * 20; // Max 20 for confidence
    
    if (pattern === 'escalating') interventionUrgency += 10;
    if (pattern === 'chronic') interventionUrgency += 5;
    
    interventionUrgency = Math.min(100, interventionUrgency);

    return {
      pattern,
      primaryCategory,
      riskLevel,
      interventionUrgency
    };
  }

  calculateAccuracy(
    predictions: RegressionEvent[],
    actualOutcomes: Array<{ userId: string; actualRegression: boolean; timestamp: Date }>
  ) {
    // Group by user for comparison
    const predictionsByUser = predictions.reduce((groups, pred) => {
      if (!groups[pred.userId]) groups[pred.userId] = [];
      groups[pred.userId].push(pred);
      return groups;
    }, {} as Record<string, RegressionEvent[]>);

    let truePositives = 0;
    let falsePositives = 0;
    let trueNegatives = 0;
    let falseNegatives = 0;

    actualOutcomes.forEach(outcome => {
      const userPredictions = predictionsByUser[outcome.userId] || [];
      const hadPrediction = userPredictions.length > 0;

      if (outcome.actualRegression && hadPrediction) {
        truePositives++;
      } else if (outcome.actualRegression && !hadPrediction) {
        falseNegatives++;
      } else if (!outcome.actualRegression && hadPrediction) {
        falsePositives++;
      } else if (!outcome.actualRegression && !hadPrediction) {
        trueNegatives++;
      }
    });

    const precision = truePositives / (truePositives + falsePositives) || 0;
    const recall = truePositives / (truePositives + falseNegatives) || 0;
    const sensitivity = recall; // Same as recall
    const specificity = trueNegatives / (trueNegatives + falsePositives) || 0;
    const f1Score = 2 * (precision * recall) / (precision + recall) || 0;

    // Simplified AUC calculation (would need ROC curve for real implementation)
    const auc = (sensitivity + specificity) / 2;

    return {
      sensitivity,
      specificity,
      precision,
      recall,
      f1Score,
      auc
    };
  }

  private calculateSeverity(drop: number, category: string): 'low' | 'medium' | 'high' | 'critical' {
    const severityThresholds = {
      satisfaction: [1.5, 2.5, 3.5],
      trust: [1.2, 2.0, 3.0],
      communication: [1.3, 2.2, 3.2]
    };

    const thresholds = severityThresholds[category as keyof typeof severityThresholds] || [1.5, 2.5, 3.5];
    
    if (drop >= thresholds[2]) return 'critical';
    if (drop >= thresholds[1]) return 'high';
    if (drop >= thresholds[0]) return 'medium';
    return 'low';
  }

  private calculateConfidence(drop: number, baselineLength: number): number {
    // Confidence increases with larger drops and more baseline data
    const dropConfidence = Math.min(0.8, drop / 4); // Max 0.8 for large drops
    const dataConfidence = Math.min(0.2, baselineLength / 50); // Max 0.2 for lots of data
    return Math.min(0.95, dropConfidence + dataConfidence + 0.1); // Base confidence of 0.1
  }

  private severityToNumber(severity: string): number {
    const map = { low: 1, medium: 2, high: 3, critical: 4 };
    return map[severity as keyof typeof map] || 1;
  }
}

describe('Regression Detection Algorithms', () => {
  let regressionDetector: RegressionDetector;
  let testUserId: string;

  beforeEach(() => {
    regressionDetector = new MockRegressionDetector();
    testUserId = 'test-user-' + Date.now();
    jest.clearAllMocks();
  });

  describe('Regression Detection', () => {
    it('should detect significant relationship satisfaction drop', () => {
      const { metrics } = createRegressionScenario(testUserId);
      
      const result = regressionDetector.detectRegression(metrics, {
        sensitivity: 'medium',
        lookbackPeriod: 7,
        minimumSeverity: 'low'
      });

      expect(result.detected).toBe(true);
      expect(result.events.length).toBeGreaterThan(0);
      expect(result.confidence).toBeGreaterThan(0.5);
    });

    it('should not detect false positives with stable metrics', () => {
      const stableMetrics = testDataGenerator.generateProgressMetrics(testUserId, 30, false);
      // Ensure stability
      stableMetrics.forEach(metric => {
        metric.relationshipSatisfaction = 7 + (Math.random() - 0.5) * 0.2;
        metric.trustLevel = 8 + (Math.random() - 0.5) * 0.1;
        metric.communicationQuality = 7.5 + (Math.random() - 0.5) * 0.15;
      });

      const result = regressionDetector.detectRegression(stableMetrics, {
        sensitivity: 'medium',
        lookbackPeriod: 14,
        minimumSeverity: 'low'
      });

      expect(result.detected).toBe(false);
      expect(result.events.length).toBe(0);
    });

    it('should adjust detection based on sensitivity level', () => {
      const { metrics } = createRegressionScenario(testUserId);
      
      const lowSensitivity = regressionDetector.detectRegression(metrics, {
        sensitivity: 'low',
        lookbackPeriod: 14,
        minimumSeverity: 'low'
      });

      const highSensitivity = regressionDetector.detectRegression(metrics, {
        sensitivity: 'high',
        lookbackPeriod: 14,
        minimumSeverity: 'low'
      });

      // High sensitivity should detect more events
      expect(highSensitivity.events.length).toBeGreaterThanOrEqual(lowSensitivity.events.length);
    });

    it('should recommend appropriate intervention level', () => {
      // Create critical regression scenario
      const criticalMetrics = testDataGenerator.generateProgressMetrics(testUserId, 20, false);
      const midpoint = Math.floor(criticalMetrics.length / 2);
      
      // Simulate severe drop
      for (let i = midpoint; i < criticalMetrics.length; i++) {
        criticalMetrics[i].relationshipSatisfaction *= 0.3; // 70% drop
        criticalMetrics[i].trustLevel *= 0.2; // 80% drop
      }

      const result = regressionDetector.detectRegression(criticalMetrics, {
        sensitivity: 'medium',
        lookbackPeriod: 10,
        minimumSeverity: 'low'
      });

      expect(result.recommendation).toBe('immediate_intervention');
    });

    it('should handle different lookback periods appropriately', () => {
      const { metrics } = createRegressionScenario(testUserId);

      const shortLookback = regressionDetector.detectRegression(metrics, {
        sensitivity: 'medium',
        lookbackPeriod: 3,
        minimumSeverity: 'low'
      });

      const longLookback = regressionDetector.detectRegression(metrics, {
        sensitivity: 'medium',
        lookbackPeriod: 21,
        minimumSeverity: 'low'
      });

      // Both should detect, but with different confidence levels
      expect(shortLookback.detected).toBe(true);
      expect(longLookback.detected).toBe(true);
    });

    it('should handle insufficient data gracefully', () => {
      const insufficientMetrics = testDataGenerator.generateProgressMetrics(testUserId, 2, false);

      const result = regressionDetector.detectRegression(insufficientMetrics);

      expect(result.detected).toBe(false);
      expect(result.confidence).toBeLessThan(0.2);
      expect(result.recommendation).toBe('monitor');
    });
  });

  describe('Pattern Analysis', () => {
    it('should identify isolated regression events', () => {
      const singleEvent: RegressionEvent = {
        id: '1',
        userId: testUserId,
        timestamp: new Date(),
        severity: 'medium',
        category: 'communication',
        description: 'Single regression event',
        confidence: 0.8,
        resolved: false
      };

      const result = regressionDetector.analyzePattern([singleEvent]);

      expect(result.pattern).toBe('isolated');
      expect(result.riskLevel).toBe('medium');
    });

    it('should identify escalating patterns', () => {
      const escalatingEvents: RegressionEvent[] = [
        {
          id: '1',
          userId: testUserId,
          timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          severity: 'low',
          category: 'communication',
          description: 'Initial regression',
          confidence: 0.6,
          resolved: false
        },
        {
          id: '2',
          userId: testUserId,
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          severity: 'medium',
          category: 'communication',
          description: 'Worsening regression',
          confidence: 0.7,
          resolved: false
        },
        {
          id: '3',
          userId: testUserId,
          timestamp: new Date(),
          severity: 'high',
          category: 'trust',
          description: 'Severe regression',
          confidence: 0.85,
          resolved: false
        }
      ];

      const result = regressionDetector.analyzePattern(escalatingEvents);

      expect(result.pattern).toBe('escalating');
      expect(result.riskLevel).toBe('high');
      expect(result.interventionUrgency).toBeGreaterThan(60);
    });

    it('should identify chronic patterns', () => {
      const chronicEvents: RegressionEvent[] = [];
      
      // Create events over 40 days
      for (let i = 0; i < 8; i++) {
        chronicEvents.push({
          id: `chronic_${i}`,
          userId: testUserId,
          timestamp: new Date(Date.now() - (i * 5 * 24 * 60 * 60 * 1000)),
          severity: 'medium',
          category: 'communication',
          description: `Chronic issue ${i}`,
          confidence: 0.7,
          resolved: false
        });
      }

      const result = regressionDetector.analyzePattern(chronicEvents);

      expect(result.pattern).toBe('chronic');
      expect(result.riskLevel).toBeIn(['medium', 'high']);
    });

    it('should identify primary problem category', () => {
      const mixedEvents: RegressionEvent[] = [
        { id: '1', userId: testUserId, timestamp: new Date(), severity: 'medium', category: 'communication', description: '', confidence: 0.8, resolved: false },
        { id: '2', userId: testUserId, timestamp: new Date(), severity: 'medium', category: 'communication', description: '', confidence: 0.8, resolved: false },
        { id: '3', userId: testUserId, timestamp: new Date(), severity: 'medium', category: 'trust', description: '', confidence: 0.8, resolved: false },
        { id: '4', userId: testUserId, timestamp: new Date(), severity: 'medium', category: 'communication', description: '', confidence: 0.8, resolved: false }
      ];

      const result = regressionDetector.analyzePattern(mixedEvents);

      expect(result.primaryCategory).toBe('communication');
    });

    it('should calculate appropriate intervention urgency', () => {
      const criticalEvents: RegressionEvent[] = [
        {
          id: '1',
          userId: testUserId,
          timestamp: new Date(),
          severity: 'critical',
          category: 'trust',
          description: 'Critical trust breakdown',
          confidence: 0.95,
          resolved: false
        }
      ];

      const result = regressionDetector.analyzePattern(criticalEvents);

      expect(result.interventionUrgency).toBeGreaterThan(80);
      expect(result.riskLevel).toBe('critical');
    });
  });

  describe('Accuracy Calculation', () => {
    it('should calculate accuracy metrics correctly', () => {
      const predictions: RegressionEvent[] = [
        { id: '1', userId: 'user1', timestamp: new Date(), severity: 'medium', category: 'communication', description: '', confidence: 0.8, resolved: false },
        { id: '2', userId: 'user2', timestamp: new Date(), severity: 'high', category: 'trust', description: '', confidence: 0.9, resolved: false }
      ];

      const actualOutcomes = [
        { userId: 'user1', actualRegression: true, timestamp: new Date() }, // True positive
        { userId: 'user2', actualRegression: true, timestamp: new Date() }, // True positive
        { userId: 'user3', actualRegression: false, timestamp: new Date() }, // True negative
        { userId: 'user4', actualRegression: true, timestamp: new Date() }  // False negative
      ];

      const accuracy = regressionDetector.calculateAccuracy(predictions, actualOutcomes);

      expect(accuracy.precision).toBe(1.0); // 2 TP, 0 FP
      expect(accuracy.recall).toBe(2/3); // 2 TP, 1 FN
      expect(accuracy.sensitivity).toBe(accuracy.recall);
      expect(accuracy.specificity).toBe(1.0); // 1 TN, 0 FP
      expect(accuracy.f1Score).toBeCloseTo(0.8, 1);
    });

    it('should handle edge cases in accuracy calculation', () => {
      const noPredictions: RegressionEvent[] = [];
      const noOutcomes: Array<{ userId: string; actualRegression: boolean; timestamp: Date }> = [];

      expect(() => {
        regressionDetector.calculateAccuracy(noPredictions, noOutcomes);
      }).not.toThrow();

      const accuracy = regressionDetector.calculateAccuracy(noPredictions, [
        { userId: 'user1', actualRegression: false, timestamp: new Date() }
      ]);

      expect(accuracy.precision).toBe(0);
      expect(accuracy.recall).toBe(0);
    });
  });

  describe('Performance and Scalability', () => {
    it('should handle large datasets efficiently', () => {
      const startTime = Date.now();
      const largeDataset = testDataGenerator.generateProgressMetrics(testUserId, 1000, true);

      const result = regressionDetector.detectRegression(largeDataset, {
        sensitivity: 'medium',
        lookbackPeriod: 30,
        minimumSeverity: 'low'
      });

      const duration = Date.now() - startTime;

      expect(result).toBeDefined();
      expect(duration).toBeLessThan(2000); // Should complete within 2 seconds
    });

    it('should maintain accuracy with noisy data', () => {
      const noisyMetrics = testDataGenerator.generateProgressMetrics(testUserId, 50, false);
      
      // Add random noise
      noisyMetrics.forEach(metric => {
        metric.relationshipSatisfaction += (Math.random() - 0.5) * 1;
        metric.trustLevel += (Math.random() - 0.5) * 0.8;
        metric.communicationQuality += (Math.random() - 0.5) * 1.2;
        
        // Clamp values
        metric.relationshipSatisfaction = Math.max(1, Math.min(10, metric.relationshipSatisfaction));
        metric.trustLevel = Math.max(1, Math.min(10, metric.trustLevel));
        metric.communicationQuality = Math.max(1, Math.min(10, metric.communicationQuality));
      });

      const result = regressionDetector.detectRegression(noisyMetrics);

      expect(result).toBeDefined();
      // Should not produce too many false positives with normal noise
      expect(result.events.length).toBeLessThan(10);
    });
  });

  describe('Real-world Scenarios', () => {
    it('should detect post-argument regression pattern', () => {
      const metrics = testDataGenerator.generateProgressMetrics(testUserId, 20, false);
      
      // Simulate argument impact - sudden drop around day 10
      const argumentDay = 10;
      metrics[argumentDay].relationshipSatisfaction -= 3;
      metrics[argumentDay].communicationQuality -= 4;
      metrics[argumentDay + 1].trustLevel -= 2;
      metrics[argumentDay + 2].intimacyLevel -= 2;

      const result = regressionDetector.detectRegression(metrics);

      expect(result.detected).toBe(true);
      expect(result.events.some(e => e.category === 'communication')).toBe(true);
      expect(result.recommendation).toBeIn(['coach_alert', 'immediate_intervention']);
    });

    it('should handle gradual drift vs sudden changes', () => {
      const gradualMetrics = testDataGenerator.generateProgressMetrics(testUserId, 30, false);
      const suddenMetrics = testDataGenerator.generateProgressMetrics(testUserId, 30, false);

      // Gradual decline
      gradualMetrics.forEach((metric, idx) => {
        if (idx > 15) {
          const decline = (idx - 15) * 0.1;
          metric.relationshipSatisfaction -= decline;
        }
      });

      // Sudden drop
      suddenMetrics.forEach((metric, idx) => {
        if (idx === 20) {
          metric.relationshipSatisfaction -= 3;
          metric.trustLevel -= 2.5;
        }
      });

      const gradualResult = regressionDetector.detectRegression(gradualMetrics);
      const suddenResult = regressionDetector.detectRegression(suddenMetrics);

      // Both should be detected, but sudden should have higher confidence
      expect(gradualResult.detected).toBe(true);
      expect(suddenResult.detected).toBe(true);
      expect(suddenResult.confidence).toBeGreaterThan(gradualResult.confidence);
    });
  });
});