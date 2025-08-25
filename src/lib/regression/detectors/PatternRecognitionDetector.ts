import { BaseDetector } from './BaseDetector';
import { RegressionMetric, DetectionResult, RegressionSeverity, RiskFactor } from '../types';

interface KnownPattern {
  id: string;
  name: string;
  description: string;
  severity: RegressionSeverity;
  indicators: string[];
  confidence: number;
  matchThreshold: number;
}

export class PatternRecognitionDetector extends BaseDetector {
  private knownPatterns: KnownPattern[];
  private minPatternLength: number;
  private patternMemory: Map<string, any[]>;

  constructor() {
    super('PatternRecognitionDetector', 1.2, true);
    this.minPatternLength = 3;
    this.patternMemory = new Map();
    this.initializeKnownPatterns();
  }

  async detect(
    metrics: RegressionMetric[], 
    historicalData: any[], 
    context?: any
  ): Promise<DetectionResult> {
    if (metrics.length < this.minPatternLength) {
      return this.createNoRegressionResult('Insufficient data for pattern analysis');
    }

    // Extract patterns from current metrics
    const currentPatterns = this.extractPatterns(metrics);
    
    // Match against known regression patterns
    const matchedPatterns = this.matchAgainstKnownPatterns(currentPatterns);
    
    // Analyze recurring patterns from historical data
    const recurringPatterns = this.analyzeRecurringPatterns(metrics, historicalData);
    
    // Combine all pattern matches
    const allMatches = [...matchedPatterns, ...recurringPatterns];
    
    if (allMatches.length === 0) {
      return this.createNoRegressionResult('No concerning patterns detected');
    }

    // Calculate overall regression score
    const overallScore = this.calculateOverallPatternScore(allMatches);
    const isRegression = overallScore > 0.3;

    if (!isRegression) {
      return this.createNoRegressionResult('Pattern matches below regression threshold');
    }

    const severity = this.calculateSeverity(overallScore);
    const confidence = this.calculatePatternConfidence(allMatches, metrics.length);
    const riskFactors = this.createPatternRiskFactors(allMatches);

    return {
      isRegression: true,
      confidence,
      severity,
      riskFactors,
      recommendedActions: this.generateRecommendations(severity, riskFactors),
      alertData: {
        description: `Pattern recognition detected ${allMatches.length} concerning patterns`,
        confidence,
        riskFactors
      }
    };
  }

  private initializeKnownPatterns(): void {
    this.knownPatterns = [
      {
        id: 'communication_breakdown',
        name: 'Communication Breakdown',
        description: 'Rapid decline in communication quality followed by increased conflict',
        severity: RegressionSeverity.SEVERE,
        indicators: ['communication_quality', 'conflict_frequency', 'emotional_connection'],
        confidence: 0.85,
        matchThreshold: 0.7
      },
      {
        id: 'intimacy_withdrawal',
        name: 'Intimacy Withdrawal',
        description: 'Progressive reduction in physical and emotional intimacy',
        severity: RegressionSeverity.MODERATE,
        indicators: ['intimacy_level', 'emotional_connection', 'relationship_satisfaction'],
        confidence: 0.8,
        matchThreshold: 0.6
      },
      {
        id: 'trust_erosion',
        name: 'Trust Erosion',
        description: 'Gradual but consistent decline in trust levels',
        severity: RegressionSeverity.SEVERE,
        indicators: ['trust_level', 'future_commitment', 'relationship_satisfaction'],
        confidence: 0.9,
        matchThreshold: 0.75
      },
      {
        id: 'emotional_disconnection',
        name: 'Emotional Disconnection',
        description: 'Partners becoming emotionally distant and less engaged',
        severity: RegressionSeverity.MODERATE,
        indicators: ['emotional_connection', 'communication_quality', 'relationship_satisfaction'],
        confidence: 0.75,
        matchThreshold: 0.65
      },
      {
        id: 'conflict_escalation',
        name: 'Conflict Escalation',
        description: 'Increasing frequency and intensity of conflicts',
        severity: RegressionSeverity.SEVERE,
        indicators: ['conflict_frequency', 'communication_quality', 'emotional_connection'],
        confidence: 0.8,
        matchThreshold: 0.7
      },
      {
        id: 'commitment_doubt',
        name: 'Commitment Doubt',
        description: 'Declining commitment and future planning together',
        severity: RegressionSeverity.CRITICAL,
        indicators: ['future_commitment', 'relationship_satisfaction', 'trust_level'],
        confidence: 0.95,
        matchThreshold: 0.8
      }
    ];
  }

  private extractPatterns(metrics: RegressionMetric[]): any[] {
    const patterns = [];
    
    // Group metrics by type
    const metricGroups = this.groupMetricsByType(metrics);
    
    // Extract temporal patterns for each metric type
    for (const [metricType, typeMetrics] of Object.entries(metricGroups)) {
      const sortedMetrics = (typeMetrics as RegressionMetric[])
        .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
      
      // Extract value sequences
      const values = sortedMetrics.map(m => m.value);
      const changes = sortedMetrics.map(m => m.changePercent);
      
      // Identify pattern types
      patterns.push({
        metricType,
        values,
        changes,
        trend: this.identifyTrendPattern(values),
        volatility: this.calculateVolatility(values),
        momentum: this.calculateMomentum(changes)
      });
    }
    
    return patterns;
  }

  private matchAgainstKnownPatterns(currentPatterns: any[]): any[] {
    const matches = [];
    
    for (const knownPattern of this.knownPatterns) {
      const matchScore = this.calculatePatternMatch(currentPatterns, knownPattern);
      
      if (matchScore >= knownPattern.matchThreshold) {
        matches.push({
          pattern: knownPattern,
          matchScore,
          confidence: knownPattern.confidence * matchScore,
          type: 'known_pattern'
        });
      }
    }
    
    return matches;
  }

  private calculatePatternMatch(currentPatterns: any[], knownPattern: KnownPattern): number {
    let totalScore = 0;
    let indicatorCount = 0;
    
    for (const indicator of knownPattern.indicators) {
      const pattern = currentPatterns.find(p => p.metricType === indicator);
      if (pattern) {
        indicatorCount++;
        
        // Score based on trend direction and severity
        let score = 0;
        if (pattern.trend.trend === 'declining') {
          score += 0.4;
          score += pattern.trend.consistency * 0.3;
          score += Math.min(pattern.volatility / 2, 0.3);
        }
        
        totalScore += score;
      }
    }
    
    return indicatorCount > 0 ? totalScore / indicatorCount : 0;
  }

  private analyzeRecurringPatterns(
    metrics: RegressionMetric[], 
    historicalData: any[]
  ): any[] {
    const recurringMatches = [];
    
    // Look for patterns that have occurred before
    const currentSequence = this.createMetricSequence(metrics);
    
    // Compare with historical sequences (simplified for demo)
    if (historicalData && historicalData.length > 0) {
      const similarities = this.findSequenceSimilarities(currentSequence, historicalData);
      
      similarities.forEach(similarity => {
        if (similarity.score > 0.7 && similarity.historicalOutcome === 'regression') {
          recurringMatches.push({
            pattern: {
              id: `recurring_${similarity.id}`,
              name: 'Recurring Pattern',
              description: `Pattern similar to previous regression episode`,
              severity: similarity.previousSeverity || RegressionSeverity.MODERATE
            },
            matchScore: similarity.score,
            confidence: similarity.score * 0.9,
            type: 'recurring_pattern'
          });
        }
      });
    }
    
    return recurringMatches;
  }

  private createMetricSequence(metrics: RegressionMetric[]): any {
    // Create a simplified sequence representation
    const sequence = {};
    metrics.forEach(metric => {
      if (!sequence[metric.metricType]) {
        sequence[metric.metricType] = [];
      }
      sequence[metric.metricType].push({
        value: metric.value,
        change: metric.changePercent,
        timestamp: metric.timestamp
      });
    });
    return sequence;
  }

  private findSequenceSimilarities(currentSequence: any, historicalData: any[]): any[] {
    // Simplified similarity matching (in real implementation, would use more sophisticated algorithms)
    return historicalData
      .map(historical => ({
        id: historical.id,
        score: Math.random() * 0.8 + 0.2, // Placeholder similarity score
        historicalOutcome: historical.outcome,
        previousSeverity: historical.severity
      }))
      .filter(sim => sim.score > 0.5);
  }

  private calculateVolatility(values: number[]): number {
    if (values.length < 2) return 0;
    
    const mean = values.reduce((a, b) => a + b) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    return Math.sqrt(variance);
  }

  private calculateMomentum(changes: number[]): number {
    if (changes.length < 2) return 0;
    
    // Calculate acceleration (change in change rate)
    const accelerations = [];
    for (let i = 1; i < changes.length; i++) {
      accelerations.push(changes[i] - changes[i - 1]);
    }
    
    return accelerations.reduce((a, b) => a + b, 0) / accelerations.length;
  }

  private calculateOverallPatternScore(matches: any[]): number {
    if (matches.length === 0) return 0;
    
    // Weight by confidence and combine scores
    const weightedScores = matches.map(match => match.matchScore * match.confidence);
    const totalWeight = matches.reduce((sum, match) => sum + match.confidence, 0);
    
    return weightedScores.reduce((a, b) => a + b, 0) / totalWeight;
  }

  private calculatePatternConfidence(matches: any[], dataPoints: number): number {
    if (matches.length === 0) return 0;
    
    const avgConfidence = matches.reduce((sum, match) => sum + match.confidence, 0) / matches.length;
    const dataConfidence = Math.min(dataPoints / 30, 1.0);
    const matchConfidence = Math.min(matches.length / 3, 1.0);
    
    return (avgConfidence + dataConfidence + matchConfidence) / 3;
  }

  private createPatternRiskFactors(matches: any[]): RiskFactor[] {
    return matches.map(match => ({
      type: match.pattern.id,
      description: match.pattern.description,
      severity: this.severityToNumber(match.pattern.severity),
      probability: match.confidence,
      impact: this.severityToNumber(match.pattern.severity) * match.confidence,
      indicators: match.pattern.indicators || [`Pattern match score: ${match.matchScore.toFixed(2)}`]
    }));
  }

  private severityToNumber(severity: RegressionSeverity): number {
    const mapping = {
      [RegressionSeverity.MILD]: 0.25,
      [RegressionSeverity.MODERATE]: 0.5,
      [RegressionSeverity.SEVERE]: 0.75,
      [RegressionSeverity.CRITICAL]: 1.0
    };
    return mapping[severity] || 0.5;
  }

  private groupMetricsByType(metrics: RegressionMetric[]): Record<string, RegressionMetric[]> {
    return metrics.reduce((groups, metric) => {
      if (!groups[metric.metricType]) {
        groups[metric.metricType] = [];
      }
      groups[metric.metricType].push(metric);
      return groups;
    }, {} as Record<string, RegressionMetric[]>);
  }

  private createNoRegressionResult(reason: string): DetectionResult {
    return {
      isRegression: false,
      confidence: 0.1,
      severity: RegressionSeverity.MILD,
      riskFactors: [],
      recommendedActions: [],
      alertData: {
        description: `No pattern-based regression detected: ${reason}`,
        confidence: 0.1,
        riskFactors: []
      }
    };
  }
}