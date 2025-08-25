/**
 * Statistical Engine for Anonymous Benchmarking
 * 
 * Provides statistical modeling and similarity matching for peer comparison
 * while maintaining strict privacy protection.
 */

import { LaplaceMechanism, GaussianMechanism, PrivateStatistics, PrivacyBudgetManager } from '../privacy/differential-privacy';

export interface UserMetrics {
  userId: string;
  anonymizedId: string;
  profileCompleteness: number;
  relationshipDuration?: number;
  compatibilityScore: number;
  communicationScore: number;
  conflictResolutionScore: number;
  intimacyScore: number;
  trustScore: number;
  overallRelationshipHealth: number;
  assessmentCount: number;
  coachingEngagement: number;
  progressVelocity: number;
  demographicGroup: string;
  relationshipType: string;
  goals: string[];
  challenges: string[];
  timestamp: Date;
}

export interface BenchmarkGroup {
  id: string;
  name: string;
  description: string;
  criteria: SimilarityFilters;
  memberCount: number;
  avgMetrics: UserMetrics;
  percentiles: {
    p25: Partial<UserMetrics>;
    p50: Partial<UserMetrics>;
    p75: Partial<UserMetrics>;
    p90: Partial<UserMetrics>;
  };
  confidenceIntervals: Record<string, { lower: number; upper: number }>;
}

export interface SimilarityFilters {
  ageRange?: { min: number; max: number };
  relationshipDuration?: { min: number; max: number };
  relationshipType?: string[];
  demographicGroup?: string[];
  goals?: string[];
  profileCompleteness?: { min: number };
  coachingEngagement?: { min: number };
  similarityThreshold?: number;
}

export interface ComparisonResult {
  userRanking: {
    overall: number;
    byMetric: Record<string, number>;
  };
  peerGroup: BenchmarkGroup;
  improvements: {
    metric: string;
    currentValue: number;
    peerAverage: number;
    percentileRank: number;
    improvementPotential: number;
    actionSuggestions: string[];
  }[];
  strengths: {
    metric: string;
    currentValue: number;
    peerAverage: number;
    percentileRank: number;
    strengthLevel: 'above_average' | 'high' | 'exceptional';
  }[];
  motivationalInsights: {
    progressRecognition: string;
    peerContext: string;
    nextMilestone: string;
    encouragement: string;
  };
}

export interface PredictiveModel {
  id: string;
  name: string;
  description: string;
  features: string[];
  accuracy: number;
  confidenceInterval: { lower: number; upper: number };
}

export interface OutcomePrediction {
  outcome: 'relationship_success' | 'improvement_likely' | 'coaching_recommended' | 'risk_factors_present';
  probability: number;
  confidenceInterval: { lower: number; upper: number };
  timeframe: {
    shortTerm: string; // 1-3 months
    mediumTerm: string; // 6-12 months
    longTerm: string; // 1-2 years
  };
  contributingFactors: {
    factor: string;
    weight: number;
    impact: 'positive' | 'negative' | 'neutral';
    description: string;
  }[];
  recommendations: {
    priority: 'high' | 'medium' | 'low';
    action: string;
    expectedImpact: number;
    timeToResults: string;
  }[];
}

/**
 * Core statistical engine for benchmarking analytics
 */
export class StatisticalEngine {
  private privacyBudget: PrivacyBudgetManager;
  private laplaceMechanism: LaplaceMechanism;
  private privateStats: PrivateStatistics;

  constructor(totalEpsilon: number = 2.0) {
    this.privacyBudget = new PrivacyBudgetManager(totalEpsilon);
    this.laplaceMechanism = new LaplaceMechanism(0.1, 1);
    this.privateStats = new PrivateStatistics(this.laplaceMechanism);
  }

  /**
   * Find similar users for peer comparison
   */
  async findSimilarUsers(
    targetUser: UserMetrics,
    allUsers: UserMetrics[],
    filters: SimilarityFilters,
    epsilon: number = 0.1
  ): Promise<UserMetrics[]> {
    if (!this.privacyBudget.consumeBudget('findSimilarUsers', epsilon)) {
      throw new Error('Insufficient privacy budget');
    }

    // Filter users based on criteria
    let candidates = this.filterUsers(allUsers, filters);

    // Calculate similarity scores
    const similarities = candidates.map(user => ({
      user,
      similarity: this.calculateSimilarity(targetUser, user)
    }));

    // Sort by similarity and apply noise
    similarities.sort((a, b) => b.similarity - a.similarity);

    // Apply differential privacy to selection
    const threshold = filters.similarityThreshold || 0.7;
    const similarUsers = similarities
      .filter(s => s.similarity >= threshold)
      .slice(0, Math.max(10, this.laplaceMechanism.addNoise(20))) // Noisy top-k
      .map(s => s.user);

    return similarUsers;
  }

  /**
   * Create a benchmark group from similar users
   */
  async createBenchmarkGroup(
    users: UserMetrics[],
    groupName: string,
    criteria: SimilarityFilters,
    epsilon: number = 0.2
  ): Promise<BenchmarkGroup> {
    if (!this.privacyBudget.consumeBudget('createBenchmarkGroup', epsilon)) {
      throw new Error('Insufficient privacy budget');
    }

    const metrics = this.extractMetrics(users);
    const noisyCount = this.privateStats.privateCount(users.length);

    // Calculate private statistics
    const avgMetrics = this.calculatePrivateAverages(users, epsilon / 4);
    const percentiles = this.calculatePrivatePercentiles(users, epsilon / 4);
    const confidenceIntervals = this.calculateConfidenceIntervals(users, epsilon / 4);

    return {
      id: this.generateGroupId(),
      name: groupName,
      description: this.generateGroupDescription(criteria),
      criteria,
      memberCount: noisyCount,
      avgMetrics,
      percentiles,
      confidenceIntervals
    };
  }

  /**
   * Generate comparison results for a user against their peer group
   */
  async generateComparison(
    user: UserMetrics,
    peerGroup: BenchmarkGroup,
    epsilon: number = 0.3
  ): Promise<ComparisonResult> {
    if (!this.privacyBudget.consumeBudget('generateComparison', epsilon)) {
      throw new Error('Insufficient privacy budget');
    }

    const ranking = this.calculateUserRanking(user, peerGroup);
    const improvements = this.identifyImprovementAreas(user, peerGroup);
    const strengths = this.identifyStrengths(user, peerGroup);
    const motivationalInsights = this.generateMotivationalInsights(user, peerGroup, ranking);

    return {
      userRanking: ranking,
      peerGroup,
      improvements,
      strengths,
      motivationalInsights
    };
  }

  /**
   * Calculate similarity between two users
   */
  private calculateSimilarity(user1: UserMetrics, user2: UserMetrics): number {
    const features = [
      { key: 'profileCompleteness', weight: 0.1 },
      { key: 'relationshipDuration', weight: 0.2 },
      { key: 'compatibilityScore', weight: 0.25 },
      { key: 'communicationScore', weight: 0.2 },
      { key: 'conflictResolutionScore', weight: 0.15 },
      { key: 'intimacyScore', weight: 0.1 },
      { key: 'demographicGroup', weight: 0.15, categorical: true },
      { key: 'relationshipType', weight: 0.1, categorical: true }
    ];

    let totalSimilarity = 0;
    let totalWeight = 0;

    for (const feature of features) {
      if (feature.categorical) {
        // Categorical similarity
        const similarity = (user1 as any)[feature.key] === (user2 as any)[feature.key] ? 1 : 0;
        totalSimilarity += similarity * feature.weight;
      } else {
        // Numerical similarity using normalized euclidean distance
        const val1 = (user1 as any)[feature.key] || 0;
        const val2 = (user2 as any)[feature.key] || 0;
        const maxVal = feature.key.includes('Score') ? 100 : 1000; // Normalize by expected range
        const distance = Math.abs(val1 - val2) / maxVal;
        const similarity = Math.max(0, 1 - distance);
        totalSimilarity += similarity * feature.weight;
      }
      totalWeight += feature.weight;
    }

    return totalSimilarity / totalWeight;
  }

  /**
   * Filter users based on similarity criteria
   */
  private filterUsers(users: UserMetrics[], filters: SimilarityFilters): UserMetrics[] {
    return users.filter(user => {
      // Age range filter (derived from relationship duration as proxy)
      if (filters.ageRange && user.relationshipDuration) {
        const estimatedAge = 25 + (user.relationshipDuration * 0.5); // Rough estimation
        if (estimatedAge < filters.ageRange.min || estimatedAge > filters.ageRange.max) {
          return false;
        }
      }

      // Relationship duration filter
      if (filters.relationshipDuration && user.relationshipDuration) {
        if (user.relationshipDuration < filters.relationshipDuration.min ||
            user.relationshipDuration > filters.relationshipDuration.max) {
          return false;
        }
      }

      // Relationship type filter
      if (filters.relationshipType && !filters.relationshipType.includes(user.relationshipType)) {
        return false;
      }

      // Demographic group filter
      if (filters.demographicGroup && !filters.demographicGroup.includes(user.demographicGroup)) {
        return false;
      }

      // Goals overlap filter
      if (filters.goals && filters.goals.length > 0) {
        const hasCommonGoal = user.goals.some(goal => filters.goals!.includes(goal));
        if (!hasCommonGoal) return false;
      }

      // Profile completeness filter
      if (filters.profileCompleteness && user.profileCompleteness < filters.profileCompleteness.min) {
        return false;
      }

      // Coaching engagement filter
      if (filters.coachingEngagement && user.coachingEngagement < filters.coachingEngagement.min) {
        return false;
      }

      return true;
    });
  }

  /**
   * Extract numerical metrics for statistical analysis
   */
  private extractMetrics(users: UserMetrics[]): Record<string, number[]> {
    const metrics: Record<string, number[]> = {};
    const numericFields = [
      'profileCompleteness', 'relationshipDuration', 'compatibilityScore',
      'communicationScore', 'conflictResolutionScore', 'intimacyScore',
      'trustScore', 'overallRelationshipHealth', 'assessmentCount',
      'coachingEngagement', 'progressVelocity'
    ];

    numericFields.forEach(field => {
      metrics[field] = users
        .map(user => (user as any)[field])
        .filter(val => val != null && !isNaN(val));
    });

    return metrics;
  }

  /**
   * Calculate private averages for user metrics
   */
  private calculatePrivateAverages(users: UserMetrics[], epsilon: number): UserMetrics {
    const metrics = this.extractMetrics(users);
    const privateStats = new PrivateStatistics(new LaplaceMechanism(epsilon / Object.keys(metrics).length, 1));

    // Create a template user with averaged metrics
    const avgUser: Partial<UserMetrics> = {
      userId: 'peer_group_average',
      anonymizedId: 'avg_' + Date.now(),
      timestamp: new Date()
    };

    Object.keys(metrics).forEach(metric => {
      if (metrics[metric].length > 0) {
        (avgUser as any)[metric] = privateStats.privateMean(metrics[metric]);
      }
    });

    return avgUser as UserMetrics;
  }

  /**
   * Calculate private percentiles
   */
  private calculatePrivatePercentiles(users: UserMetrics[], epsilon: number): {
    p25: Partial<UserMetrics>;
    p50: Partial<UserMetrics>;
    p75: Partial<UserMetrics>;
    p90: Partial<UserMetrics>;
  } {
    const metrics = this.extractMetrics(users);
    const budgetPerPercentile = epsilon / 4;
    const budgetPerMetric = budgetPerPercentile / Object.keys(metrics).length;

    const percentiles = { p25: {}, p50: {}, p75: {}, p90: {} };

    Object.keys(metrics).forEach(metric => {
      if (metrics[metric].length > 0) {
        (percentiles.p25 as any)[metric] = this.privateStats.privatePercentile(metrics[metric], 25, budgetPerMetric);
        (percentiles.p50 as any)[metric] = this.privateStats.privatePercentile(metrics[metric], 50, budgetPerMetric);
        (percentiles.p75 as any)[metric] = this.privateStats.privatePercentile(metrics[metric], 75, budgetPerMetric);
        (percentiles.p90 as any)[metric] = this.privateStats.privatePercentile(metrics[metric], 90, budgetPerMetric);
      }
    });

    return percentiles as any;
  }

  /**
   * Calculate confidence intervals for metrics
   */
  private calculateConfidenceIntervals(
    users: UserMetrics[],
    epsilon: number
  ): Record<string, { lower: number; upper: number }> {
    const metrics = this.extractMetrics(users);
    const intervals: Record<string, { lower: number; upper: number }> = {};
    const budgetPerMetric = epsilon / Object.keys(metrics).length;

    Object.keys(metrics).forEach(metric => {
      if (metrics[metric].length > 0) {
        const mean = this.privateStats.privateMean(metrics[metric]);
        const std = this.calculatePrivateStdDev(metrics[metric], budgetPerMetric / 2);
        const marginOfError = 1.96 * (std / Math.sqrt(metrics[metric].length)); // 95% CI

        intervals[metric] = {
          lower: Math.max(0, mean - marginOfError),
          upper: mean + marginOfError
        };
      }
    });

    return intervals;
  }

  /**
   * Calculate private standard deviation
   */
  private calculatePrivateStdDev(values: number[], epsilon: number): number {
    if (values.length === 0) return 0;
    
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    const variance = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
    
    // Add noise to variance
    const mechanism = new LaplaceMechanism(epsilon, 1);
    const noisyVariance = Math.max(0, mechanism.addNoise(variance));
    
    return Math.sqrt(noisyVariance);
  }

  /**
   * Calculate user ranking within peer group
   */
  private calculateUserRanking(
    user: UserMetrics,
    peerGroup: BenchmarkGroup
  ): { overall: number; byMetric: Record<string, number> } {
    const overallScore = (
      user.compatibilityScore * 0.3 +
      user.communicationScore * 0.25 +
      user.overallRelationshipHealth * 0.25 +
      user.conflictResolutionScore * 0.2
    ) / 100;

    const byMetric: Record<string, number> = {};
    const metrics = ['compatibilityScore', 'communicationScore', 'conflictResolutionScore', 'intimacyScore', 'trustScore'];

    metrics.forEach(metric => {
      const userValue = (user as any)[metric] || 0;
      const avgValue = (peerGroup.avgMetrics as any)[metric] || 0;
      const p50Value = (peerGroup.percentiles.p50 as any)[metric] || avgValue;
      
      // Estimate percentile rank
      byMetric[metric] = Math.min(100, Math.max(0, (userValue / p50Value) * 50));
    });

    return {
      overall: Math.min(100, Math.max(0, overallScore * 100)),
      byMetric
    };
  }

  /**
   * Identify areas for improvement
   */
  private identifyImprovementAreas(
    user: UserMetrics,
    peerGroup: BenchmarkGroup
  ): ComparisonResult['improvements'] {
    const metrics = ['compatibilityScore', 'communicationScore', 'conflictResolutionScore', 'intimacyScore', 'trustScore'];
    const improvements: ComparisonResult['improvements'] = [];

    metrics.forEach(metric => {
      const userValue = (user as any)[metric] || 0;
      const peerAverage = (peerGroup.avgMetrics as any)[metric] || 0;
      const p75Value = (peerGroup.percentiles.p75 as any)[metric] || peerAverage;

      if (userValue < peerAverage * 0.8) { // Below 80% of peer average
        const percentileRank = Math.min(100, Math.max(0, (userValue / peerAverage) * 50));
        const improvementPotential = p75Value - userValue;

        improvements.push({
          metric,
          currentValue: userValue,
          peerAverage,
          percentileRank,
          improvementPotential,
          actionSuggestions: this.generateActionSuggestions(metric)
        });
      }
    });

    return improvements.sort((a, b) => b.improvementPotential - a.improvementPotential);
  }

  /**
   * Identify user strengths
   */
  private identifyStrengths(
    user: UserMetrics,
    peerGroup: BenchmarkGroup
  ): ComparisonResult['strengths'] {
    const metrics = ['compatibilityScore', 'communicationScore', 'conflictResolutionScore', 'intimacyScore', 'trustScore'];
    const strengths: ComparisonResult['strengths'] = [];

    metrics.forEach(metric => {
      const userValue = (user as any)[metric] || 0;
      const peerAverage = (peerGroup.avgMetrics as any)[metric] || 0;
      const p75Value = (peerGroup.percentiles.p75 as any)[metric] || peerAverage;
      const p90Value = (peerGroup.percentiles.p90 as any)[metric] || p75Value;

      if (userValue > peerAverage * 1.1) { // Above 110% of peer average
        const percentileRank = Math.min(100, Math.max(0, (userValue / peerAverage) * 50));
        
        let strengthLevel: 'above_average' | 'high' | 'exceptional';
        if (userValue > p90Value) {
          strengthLevel = 'exceptional';
        } else if (userValue > p75Value) {
          strengthLevel = 'high';
        } else {
          strengthLevel = 'above_average';
        }

        strengths.push({
          metric,
          currentValue: userValue,
          peerAverage,
          percentileRank,
          strengthLevel
        });
      }
    });

    return strengths.sort((a, b) => b.percentileRank - a.percentileRank);
  }

  /**
   * Generate motivational insights
   */
  private generateMotivationalInsights(
    user: UserMetrics,
    peerGroup: BenchmarkGroup,
    ranking: { overall: number; byMetric: Record<string, number> }
  ): ComparisonResult['motivationalInsights'] {
    const progressRecognition = this.generateProgressRecognition(user, ranking);
    const peerContext = this.generatePeerContext(peerGroup, ranking);
    const nextMilestone = this.generateNextMilestone(user, ranking);
    const encouragement = this.generateEncouragement(user, ranking);

    return {
      progressRecognition,
      peerContext,
      nextMilestone,
      encouragement
    };
  }

  private generateProgressRecognition(user: UserMetrics, ranking: { overall: number; byMetric: Record<string, number> }): string {
    const strongestMetric = Object.keys(ranking.byMetric)
      .reduce((a, b) => ranking.byMetric[a] > ranking.byMetric[b] ? a : b);
    
    const messages = [
      `Your ${this.humanizeMetric(strongestMetric)} is particularly strong!`,
      `You've shown excellent progress in ${this.humanizeMetric(strongestMetric)}.`,
      `Your relationship shows real strength in ${this.humanizeMetric(strongestMetric)}.`
    ];

    return messages[Math.floor(Math.random() * messages.length)];
  }

  private generatePeerContext(peerGroup: BenchmarkGroup, ranking: { overall: number; byMetric: Record<string, number> }): string {
    const percentile = Math.round(ranking.overall);
    
    if (percentile >= 75) {
      return `You're performing better than most couples with similar backgrounds (top ${100 - percentile}%).`;
    } else if (percentile >= 50) {
      return `You're on track with couples in similar situations, with room for growth.`;
    } else {
      return `Many couples start where you are - there's significant opportunity for improvement.`;
    }
  }

  private generateNextMilestone(user: UserMetrics, ranking: { overall: number; byMetric: Record<string, number> }): string {
    const weakestMetric = Object.keys(ranking.byMetric)
      .reduce((a, b) => ranking.byMetric[a] < ranking.byMetric[b] ? a : b);
    
    return `Focus on improving ${this.humanizeMetric(weakestMetric)} to reach the next level in your relationship journey.`;
  }

  private generateEncouragement(user: UserMetrics, ranking: { overall: number; byMetric: Record<string, number> }): string {
    const encouragements = [
      "Every couple's journey is unique - you're making meaningful progress.",
      "Small consistent improvements lead to lasting relationship transformation.",
      "Your commitment to growth is already making a positive difference.",
      "Remember, the strongest relationships are built through continuous learning and effort."
    ];

    return encouragements[Math.floor(Math.random() * encouragements.length)];
  }

  private generateActionSuggestions(metric: string): string[] {
    const suggestions: Record<string, string[]> = {
      compatibilityScore: [
        "Complete comprehensive compatibility assessments",
        "Explore shared values and life goals together",
        "Work with a coach on understanding differences"
      ],
      communicationScore: [
        "Practice active listening exercises",
        "Schedule regular check-in conversations",
        "Learn about each other's communication styles"
      ],
      conflictResolutionScore: [
        "Learn healthy conflict resolution techniques",
        "Practice de-escalation strategies",
        "Work on understanding underlying needs in conflicts"
      ],
      intimacyScore: [
        "Focus on emotional intimacy building activities",
        "Schedule regular quality time together",
        "Explore love languages and affection preferences"
      ],
      trustScore: [
        "Work on transparency and openness",
        "Follow through consistently on commitments",
        "Address any past trust issues with professional help"
      ]
    };

    return suggestions[metric] || ["Work with a relationship coach on this area"];
  }

  private humanizeMetric(metric: string): string {
    const humanized: Record<string, string> = {
      compatibilityScore: 'compatibility',
      communicationScore: 'communication',
      conflictResolutionScore: 'conflict resolution',
      intimacyScore: 'intimacy',
      trustScore: 'trust'
    };

    return humanized[metric] || metric;
  }

  private generateGroupId(): string {
    return `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateGroupDescription(criteria: SimilarityFilters): string {
    const parts = [];
    
    if (criteria.relationshipType) {
      parts.push(`${criteria.relationshipType.join(', ')} relationships`);
    }
    
    if (criteria.relationshipDuration) {
      parts.push(`${criteria.relationshipDuration.min}-${criteria.relationshipDuration.max} months together`);
    }
    
    if (criteria.goals) {
      parts.push(`focused on ${criteria.goals.join(', ')}`);
    }

    return parts.length > 0 ? `Couples with ${parts.join(', ')}` : 'Similar couples';
  }
}
