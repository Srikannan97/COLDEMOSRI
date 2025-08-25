/**
 * Benchmarking Service
 * 
 * Main service class that orchestrates privacy-preserving benchmarking
 */

import { supabase } from '../database';
import { StatisticalEngine, UserMetrics, BenchmarkGroup, ComparisonResult, SimilarityFilters } from './statistical-engine';
import { RelationshipSuccessModel, ModelFeatures, OutcomePrediction, InterventionRecommendation } from './predictive-models';
import { LaplaceMechanism, PrivacyBudgetManager, PrivacyUtils } from '../privacy/differential-privacy';

export interface BenchmarkingConfig {
  privacyBudget: number;
  minPeerGroupSize: number;
  maxPeerGroupSize: number;
  similarityThreshold: number;
  enablePredictions: boolean;
  enableMotivation: boolean;
  cacheExpiryHours: number;
}

const DEFAULT_CONFIG: BenchmarkingConfig = {
  privacyBudget: 2.0,
  minPeerGroupSize: 10,
  maxPeerGroupSize: 100,
  similarityThreshold: 0.7,
  enablePredictions: true,
  enableMotivation: true,
  cacheExpiryHours: 24
};

export class BenchmarkingService {
  private statisticalEngine: StatisticalEngine;
  private predictionModel: RelationshipSuccessModel;
  private privacyBudget: PrivacyBudgetManager;
  private config: BenchmarkingConfig;

  constructor(config: Partial<BenchmarkingConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.statisticalEngine = new StatisticalEngine(this.config.privacyBudget);
    this.predictionModel = new RelationshipSuccessModel(this.config.privacyBudget / 2);
    this.privacyBudget = new PrivacyBudgetManager(this.config.privacyBudget);
  }

  /**
   * Generate comprehensive benchmarking report for a user
   */
  async generateBenchmarkingReport(
    userId: string,
    filters?: Partial<SimilarityFilters>
  ): Promise<{
    comparison: ComparisonResult;
    prediction?: OutcomePrediction;
    anonymizedId: string;
    privacyMetadata: {
      epsilon: number;
      peerGroupSize: number;
      confidenceLevel: number;
    };
  }> {
    try {
      // Get user metrics
      const userMetrics = await this.getUserMetrics(userId);
      if (!userMetrics) {
        throw new Error('User metrics not found');
      }

      // Anonymize user ID for privacy
      const anonymizedId = await PrivacyUtils.anonymizeUserId(userId);
      userMetrics.anonymizedId = anonymizedId;

      // Get peer group data
      const allUsers = await this.getAllUserMetrics();
      
      // Apply privacy filters
      const filteredUsers = this.applyPrivacyFilters(allUsers, this.config.minPeerGroupSize);
      
      if (filteredUsers.length < this.config.minPeerGroupSize) {
        throw new Error('Insufficient peer group size for privacy protection');
      }

      // Find similar users
      const similarUsers = await this.statisticalEngine.findSimilarUsers(
        userMetrics,
        filteredUsers,
        {
          ...filters,
          similarityThreshold: this.config.similarityThreshold
        },
        0.1
      );

      if (similarUsers.length < this.config.minPeerGroupSize) {
        throw new Error('Could not find sufficient similar users for comparison');
      }

      // Create benchmark group
      const peerGroup = await this.statisticalEngine.createBenchmarkGroup(
        similarUsers,
        this.generateGroupName(filters),
        filters || {},
        0.2
      );

      // Generate comparison
      const comparison = await this.statisticalEngine.generateComparison(
        userMetrics,
        peerGroup,
        0.3
      );

      // Generate predictions if enabled
      let prediction: OutcomePrediction | undefined;
      if (this.config.enablePredictions) {
        const modelFeatures = this.convertToModelFeatures(userMetrics);
        prediction = await this.predictionModel.predictSuccess(modelFeatures, 'medium', 0.1);
      }

      // Cache results for performance
      await this.cacheResults(userId, {
        comparison,
        prediction,
        anonymizedId,
        timestamp: new Date()
      });

      return {
        comparison,
        prediction,
        anonymizedId,
        privacyMetadata: {
          epsilon: this.privacyBudget.getRemainingBudget(),
          peerGroupSize: similarUsers.length,
          confidenceLevel: 0.95
        }
      };
    } catch (error) {
      console.error('Benchmarking report generation failed:', error);
      throw error;
    }
  }

  /**
   * Generate intervention recommendations
   */
  async generateInterventions(
    userId: string,
    currentProbability: number
  ): Promise<InterventionRecommendation[]> {
    const userMetrics = await this.getUserMetrics(userId);
    if (!userMetrics) {
      throw new Error('User metrics not found');
    }

    const modelFeatures = this.convertToModelFeatures(userMetrics);
    
    // Analyze risk factors
    const historicalData = await this.getHistoricalMetrics(userId);
    const riskFactors = await this.predictionModel.analyzeRiskFactors(
      modelFeatures,
      historicalData,
      0.1
    );

    // Generate interventions
    return this.predictionModel.generateInterventions(
      modelFeatures,
      riskFactors,
      currentProbability,
      0.1
    );
  }

  /**
   * Simulate intervention outcomes
   */
  async simulateInterventions(
    userId: string,
    interventions: InterventionRecommendation[],
    timeframe: number = 12
  ): Promise<{
    baseline: { probability: number; features: ModelFeatures };
    withInterventions: { probability: number; features: ModelFeatures; improvements: Record<string, number> };
    improvementLikelihood: number;
  }> {
    const userMetrics = await this.getUserMetrics(userId);
    if (!userMetrics) {
      throw new Error('User metrics not found');
    }

    const baseFeatures = this.convertToModelFeatures(userMetrics);
    
    return this.predictionModel.simulateInterventionOutcomes(
      baseFeatures,
      interventions,
      timeframe,
      0.1
    );
  }

  /**
   * Get aggregated success stories for motivation
   */
  async getSuccessStories(
    userMetrics: UserMetrics,
    limit: number = 5
  ): Promise<{
    story: string;
    improvementMetric: string;
    improvementAmount: number;
    timeframe: string;
    similarity: number;
  }[]> {
    // This would typically come from anonymized success story database
    const stories = [
      {
        story: "A couple with similar communication challenges improved their score by 35 points through daily 15-minute check-ins",
        improvementMetric: "communication",
        improvementAmount: 35,
        timeframe: "4 months",
        similarity: 0.85
      },
      {
        story: "Couples at your relationship stage typically see 25% improvement in conflict resolution with professional coaching",
        improvementMetric: "conflict_resolution",
        improvementAmount: 25,
        timeframe: "6 months",
        similarity: 0.78
      },
      {
        story: "Similar couples who completed relationship assessments showed 40% higher engagement and satisfaction",
        improvementMetric: "overall_health",
        improvementAmount: 40,
        timeframe: "3 months",
        similarity: 0.82
      }
    ];

    // Add noise for privacy
    const mechanism = new LaplaceMechanism(0.1, 5);
    return stories.slice(0, limit).map(story => ({
      ...story,
      improvementAmount: Math.max(5, Math.round(mechanism.addNoise(story.improvementAmount))),
      similarity: Math.max(0.6, Math.min(0.95, mechanism.addNoise(story.similarity)))
    }));
  }

  /**
   * Get user metrics from database
   */
  private async getUserMetrics(userId: string): Promise<UserMetrics | null> {
    try {
      // Get user profile and couple data
      const { data: userProfile, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileError) throw profileError;

      // Get couple data
      const { data: coupleData, error: coupleError } = await supabase
        .from('couple_members')
        .select(`
          couple_id,
          couples!inner (
            id,
            created_at
          )
        `)
        .eq('user_id', userId)
        .single();

      // Get assessment responses
      const { data: responses, error: responsesError } = await supabase
        .from('responses')
        .select(`
          value_numeric,
          questions!inner (
            domain,
            weight
          )
        `)
        .eq('user_id', userId);

      // Calculate domain scores
      const domainScores = this.calculateDomainScores(responses || []);
      
      // Get relationship analysis
      const { data: analysis } = await supabase
        .from('relationship_analysis')
        .select('*')
        .eq('couple_id', coupleData?.couple_id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      // Get coaching engagement
      const { data: tasks } = await supabase
        .from('coaching_tasks')
        .select('status, progress_percentage')
        .eq('assigned_to', userId);

      const coachingEngagement = this.calculateCoachingEngagement(tasks || []);
      const progressVelocity = this.calculateProgressVelocity(responses || []);
      
      const relationshipDuration = coupleData?.couples.created_at 
        ? Math.round((Date.now() - new Date(coupleData.couples.created_at).getTime()) / (30 * 24 * 60 * 60 * 1000))
        : undefined;

      return {
        userId,
        anonymizedId: await PrivacyUtils.anonymizeUserId(userId),
        profileCompleteness: this.calculateProfileCompleteness(userProfile),
        relationshipDuration,
        compatibilityScore: analysis?.overall_compatibility || domainScores.overall || 50,
        communicationScore: domainScores.communication || 50,
        conflictResolutionScore: domainScores.conflict || 50,
        intimacyScore: domainScores.intimacy || 50,
        trustScore: domainScores.trust || 50,
        overallRelationshipHealth: analysis?.overall_compatibility || 50,
        assessmentCount: (responses || []).length,
        coachingEngagement,
        progressVelocity,
        demographicGroup: this.getDemographicGroup(userProfile),
        relationshipType: 'committed', // Default, would be determined from data
        goals: ['communication', 'trust'], // Would be extracted from user preferences
        challenges: ['conflict_resolution'], // Would be derived from assessment data
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Error fetching user metrics:', error);
      return null;
    }
  }

  /**
   * Get all user metrics for comparison (anonymized)
   */
  private async getAllUserMetrics(): Promise<UserMetrics[]> {
    try {
      // Get aggregated data from database
      // This would be a more complex query in practice
      const { data: users, error } = await supabase
        .from('user_profiles')
        .select(`
          id,
          created_at,
          couple_members (
            couple_id,
            couples (
              created_at
            )
          )
        `)
        .limit(this.config.maxPeerGroupSize * 2); // Get more than needed for filtering

      if (error) throw error;

      const metrics: UserMetrics[] = [];
      
      for (const user of users || []) {
        const userMetrics = await this.getUserMetrics(user.id);
        if (userMetrics) {
          metrics.push(userMetrics);
        }
        
        if (metrics.length >= this.config.maxPeerGroupSize) {
          break;
        }
      }

      return metrics;
    } catch (error) {
      console.error('Error fetching all user metrics:', error);
      return [];
    }
  }

  /**
   * Apply privacy filters to protect user data
   */
  private applyPrivacyFilters(users: UserMetrics[], minSize: number): UserMetrics[] {
    // Remove users with insufficient data
    let filtered = users.filter(user => 
      user.assessmentCount >= 5 && // Minimum assessment responses
      user.profileCompleteness >= 30 && // Minimum profile completion
      user.timestamp.getTime() > Date.now() - (365 * 24 * 60 * 60 * 1000) // Active within last year
    );

    // Apply k-anonymity (ensure groups of at least k=5 similar users)
    // This is a simplified version - full implementation would be more sophisticated
    if (filtered.length < minSize) {
      throw new Error('Insufficient data for privacy-preserving analysis');
    }

    return filtered;
  }

  /**
   * Convert user metrics to model features
   */
  private convertToModelFeatures(userMetrics: UserMetrics): ModelFeatures {
    return {
      communicationQuality: userMetrics.communicationScore,
      conflictResolutionStyle: userMetrics.conflictResolutionScore,
      intimacyLevel: userMetrics.intimacyScore,
      trustLevel: userMetrics.trustScore,
      compatibilityScore: userMetrics.compatibilityScore,
      assessmentEngagement: (userMetrics.assessmentCount / 20) * 100, // Normalize to 0-100
      coachingReceptivity: userMetrics.coachingEngagement,
      progressConsistency: userMetrics.progressVelocity * 10, // Scale up
      effortSymmetry: 70, // Would be calculated from partner comparison
      relationshipDuration: userMetrics.relationshipDuration || 12,
      previousRelationshipLearning: 60, // Would be from relationship history
      personalGrowthMindset: 70, // Would be from assessments
      professionalHelpOpenness: userMetrics.coachingEngagement,
      externalStressors: 40, // Would be assessed
      supportSystemStrength: 65, // Would be assessed
      lifeTransitions: 30, // Would be assessed
      ageGroup: '25-35', // Would be calculated
      relationshipType: userMetrics.relationshipType,
      culturalBackground: userMetrics.demographicGroup
    };
  }

  /**
   * Calculate domain scores from assessment responses
   */
  private calculateDomainScores(responses: any[]): Record<string, number> {
    const domainScores: Record<string, number> = {};
    const domainCounts: Record<string, number> = {};

    responses.forEach(response => {
      const domain = response.questions.domain;
      const value = response.value_numeric || 0;
      const weight = response.questions.weight || 1;

      if (!domainScores[domain]) {
        domainScores[domain] = 0;
        domainCounts[domain] = 0;
      }
      
      domainScores[domain] += value * weight;
      domainCounts[domain] += weight;
    });

    // Calculate averages
    Object.keys(domainScores).forEach(domain => {
      if (domainCounts[domain] > 0) {
        domainScores[domain] = domainScores[domain] / domainCounts[domain];
      }
    });

    // Calculate overall score
    const scores = Object.values(domainScores);
    domainScores.overall = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 50;

    return domainScores;
  }

  /**
   * Calculate coaching engagement score
   */
  private calculateCoachingEngagement(tasks: any[]): number {
    if (tasks.length === 0) return 0;
    
    const completedTasks = tasks.filter(task => task.status === 'completed').length;
    const avgProgress = tasks.reduce((sum, task) => sum + (task.progress_percentage || 0), 0) / tasks.length;
    
    return Math.min(100, (completedTasks / tasks.length) * 50 + avgProgress * 0.5);
  }

  /**
   * Calculate progress velocity
   */
  private calculateProgressVelocity(responses: any[]): number {
    // This would analyze response patterns over time
    // For now, return a placeholder
    return Math.random() * 10; // 0-10 scale
  }

  /**
   * Calculate profile completeness
   */
  private calculateProfileCompleteness(profile: any): number {
    const fields = ['first_name', 'last_name', 'email'];
    const completed = fields.filter(field => profile[field]).length;
    return (completed / fields.length) * 100;
  }

  /**
   * Get demographic group for user
   */
  private getDemographicGroup(profile: any): string {
    // This would be more sophisticated in practice
    return 'general';
  }

  /**
   * Generate group name based on filters
   */
  private generateGroupName(filters?: Partial<SimilarityFilters>): string {
    if (!filters) return 'Similar Couples';
    
    const parts = [];
    if (filters.relationshipType) parts.push(filters.relationshipType.join(', '));
    if (filters.goals) parts.push(`focused on ${filters.goals.join(', ')}`);
    
    return parts.length > 0 ? `Couples: ${parts.join(', ')}` : 'Similar Couples';
  }

  /**
   * Get historical metrics for trend analysis
   */
  private async getHistoricalMetrics(userId: string): Promise<UserMetrics[]> {
    // This would fetch historical data points
    // For now, return current metrics as baseline
    const current = await this.getUserMetrics(userId);
    return current ? [current] : [];
  }

  /**
   * Cache results for performance
   */
  private async cacheResults(userId: string, results: any): Promise<void> {
    try {
      // Store in database with expiry
      await supabase
        .from('benchmarking_cache')
        .upsert({
          user_id: userId,
          results: JSON.stringify(results),
          expires_at: new Date(Date.now() + this.config.cacheExpiryHours * 60 * 60 * 1000).toISOString()
        });
    } catch (error) {
      console.warn('Failed to cache results:', error);
    }
  }

  /**
   * Get cached results if available
   */
  private async getCachedResults(userId: string): Promise<any | null> {
    try {
      const { data, error } = await supabase
        .from('benchmarking_cache')
        .select('results')
        .eq('user_id', userId)
        .gt('expires_at', new Date().toISOString())
        .single();

      if (error || !data) return null;
      
      return JSON.parse(data.results);
    } catch (error) {
      console.warn('Failed to get cached results:', error);
      return null;
    }
  }

  /**
   * Clear privacy budget (use with caution)
   */
  resetPrivacyBudget(): void {
    this.privacyBudget.resetBudget();
  }

  /**
   * Get remaining privacy budget
   */
  getRemainingPrivacyBudget(): number {
    return this.privacyBudget.getRemainingBudget();
  }
}

// Export singleton instance
export const benchmarkingService = new BenchmarkingService();
