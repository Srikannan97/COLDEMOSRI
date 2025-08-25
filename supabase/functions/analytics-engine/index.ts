import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';
import { withMonitoring, validators, validateInput, LogLevel } from '../_shared/monitoring.ts';
import { moderateRateLimit, assessmentRateLimit } from '../_shared/rate-limit.ts';

// Types for analytics data
interface AnalyticsEvent {
  user_id?: string;
  couple_id?: string;
  event_type: string;
  properties: Record<string, any>;
  timestamp: string;
  session_id?: string;
  anonymous_id?: string;
}

interface SuccessPredictionRequest {
  couple_id?: string;
  individual_id?: string;
  assessment_data?: Record<string, any>;
  relationship_duration?: number;
  communication_score?: number;
  compatibility_scores?: Record<string, number>;
}

interface BatchAnalyticsRequest {
  operation: 'aggregate' | 'cohort' | 'funnel' | 'retention';
  time_range: {
    start_date: string;
    end_date: string;
  };
  filters?: Record<string, any>;
  group_by?: string[];
  metrics?: string[];
}

interface MLInferenceRequest {
  model_type: 'compatibility' | 'success_prediction' | 'engagement_score' | 'churn_risk';
  input_data: Record<string, any>;
  model_version?: string;
}

interface AnalyticsMetrics {
  total_events: number;
  unique_users: number;
  active_couples: number;
  success_rate: number;
  engagement_score: number;
  completion_rates: Record<string, number>;
  performance_metrics: Record<string, any>;
}

class AnalyticsEngine {
  private supabase: any;
  private logger: any;
  private monitor: any;
  
  constructor(supabaseClient: any, logger: any, monitor: any) {
    this.supabase = supabaseClient;
    this.logger = logger;
    this.monitor = monitor;
  }

  // Real-time analytics processing
  async processRealtimeEvent(event: AnalyticsEvent): Promise<any> {
    this.logger.info('Processing real-time analytics event', { 
      event_type: event.event_type,
      user_id: event.user_id,
      couple_id: event.couple_id 
    });

    try {
      // Store raw event
      const { data: eventData, error: eventError } = await this.supabase
        .from('analytics_events')
        .insert({
          user_id: event.user_id,
          couple_id: event.couple_id,
          event_type: event.event_type,
          properties: event.properties,
          timestamp: event.timestamp || new Date().toISOString(),
          session_id: event.session_id,
          anonymous_id: event.anonymous_id
        });

      if (eventError) {
        this.logger.error('Failed to insert analytics event', eventError);
        throw eventError;
      }

      // Update real-time aggregations
      await this.updateRealtimeMetrics(event);

      // Trigger ML model updates if applicable
      if (this.shouldTriggerMLUpdate(event)) {
        await this.triggerMLModelUpdate(event);
      }

      // Check for alerting conditions
      await this.checkAlertingConditions(event);

      return { success: true, event_id: eventData?.[0]?.id };
    } catch (error) {
      this.logger.error('Real-time event processing failed', error);
      throw error;
    }
  }

  // Success prediction API
  async predictSuccess(request: SuccessPredictionRequest): Promise<any> {
    this.logger.info('Generating success prediction', { 
      couple_id: request.couple_id,
      individual_id: request.individual_id 
    });

    try {
      // Gather historical data
      const historicalData = await this.gatherHistoricalData(request);
      
      // Extract features for ML model
      const features = await this.extractPredictionFeatures(request, historicalData);
      
      // Run ML inference
      const prediction = await this.runMLInference({
        model_type: 'success_prediction',
        input_data: features,
        model_version: 'v1.2'
      });

      // Calculate confidence intervals
      const confidence = await this.calculateConfidenceIntervals(prediction, features);

      // Store prediction for future validation
      await this.storePredictionResult({
        couple_id: request.couple_id,
        individual_id: request.individual_id,
        prediction_score: prediction.score,
        confidence_level: confidence.level,
        features_used: Object.keys(features),
        model_version: 'v1.2',
        created_at: new Date().toISOString()
      });

      return {
        success_probability: prediction.score,
        confidence_level: confidence.level,
        key_factors: prediction.key_factors,
        recommendations: prediction.recommendations,
        risk_factors: prediction.risk_factors,
        timeline_prediction: prediction.timeline
      };
    } catch (error) {
      this.logger.error('Success prediction failed', error);
      throw error;
    }
  }

  // Batch analytics computations
  async runBatchAnalytics(request: BatchAnalyticsRequest): Promise<any> {
    this.logger.info('Running batch analytics', { 
      operation: request.operation,
      time_range: request.time_range 
    });

    try {
      let result;
      
      switch (request.operation) {
        case 'aggregate':
          result = await this.runAggregationAnalysis(request);
          break;
        case 'cohort':
          result = await this.runCohortAnalysis(request);
          break;
        case 'funnel':
          result = await this.runFunnelAnalysis(request);
          break;
        case 'retention':
          result = await this.runRetentionAnalysis(request);
          break;
        default:
          throw new Error(`Unsupported batch operation: ${request.operation}`);
      }

      // Cache results for performance
      await this.cacheAnalyticsResult(request, result);
      
      return result;
    } catch (error) {
      this.logger.error('Batch analytics failed', error);
      throw error;
    }
  }

  // Anonymous data aggregation
  async aggregateAnonymousData(filters: Record<string, any> = {}): Promise<any> {
    this.logger.info('Aggregating anonymous data', { filters });

    try {
      // Build base query with privacy protection
      let query = this.supabase
        .from('analytics_events_anonymized')
        .select(`
          event_type,
          properties,
          created_at,
          anonymous_cohort,
          demographic_segment
        `);

      // Apply filters while maintaining anonymity
      if (filters.event_type) {
        query = query.eq('event_type', filters.event_type);
      }
      if (filters.date_range) {
        query = query.gte('created_at', filters.date_range.start)
                    .lte('created_at', filters.date_range.end);
      }
      if (filters.demographic_segment) {
        query = query.eq('demographic_segment', filters.demographic_segment);
      }

      const { data, error } = await query;
      if (error) throw error;

      // Aggregate data with privacy protection
      const aggregations = this.computeAnonymousAggregations(data);
      
      // Apply differential privacy if enabled
      const privateAggregations = await this.applyDifferentialPrivacy(aggregations);

      return {
        total_records: data?.length || 0,
        aggregations: privateAggregations,
        privacy_level: 'high',
        aggregation_date: new Date().toISOString()
      };
    } catch (error) {
      this.logger.error('Anonymous data aggregation failed', error);
      throw error;
    }
  }

  // ML model inference endpoints
  async runMLInference(request: MLInferenceRequest): Promise<any> {
    this.logger.info('Running ML inference', { 
      model_type: request.model_type,
      model_version: request.model_version 
    });

    try {
      let result;
      
      switch (request.model_type) {
        case 'compatibility':
          result = await this.runCompatibilityModel(request.input_data);
          break;
        case 'success_prediction':
          result = await this.runSuccessPredictionModel(request.input_data);
          break;
        case 'engagement_score':
          result = await this.runEngagementModel(request.input_data);
          break;
        case 'churn_risk':
          result = await this.runChurnRiskModel(request.input_data);
          break;
        default:
          throw new Error(`Unsupported model type: ${request.model_type}`);
      }

      // Log inference for monitoring
      await this.logMLInference(request, result);

      return result;
    } catch (error) {
      this.logger.error('ML inference failed', error);
      throw error;
    }
  }

  // Performance optimization methods
  private async updateRealtimeMetrics(event: AnalyticsEvent): Promise<void> {
    // Update in-memory metrics for real-time dashboards
    const metricsUpdate = {
      event_type: event.event_type,
      timestamp: new Date().toISOString(),
      user_id: event.user_id,
      couple_id: event.couple_id
    };

    // Use atomic operations for concurrent updates
    await this.supabase.rpc('increment_realtime_metric', {
      metric_name: event.event_type,
      increment_value: 1,
      metadata: metricsUpdate
    });
  }

  private shouldTriggerMLUpdate(event: AnalyticsEvent): boolean {
    // Determine if this event should trigger ML model updates
    const triggerEvents = [
      'assessment_completed',
      'relationship_milestone',
      'compatibility_result_viewed',
      'therapy_session_completed'
    ];
    
    return triggerEvents.includes(event.event_type);
  }

  private async triggerMLModelUpdate(event: AnalyticsEvent): Promise<void> {
    // Queue ML model training/updating based on new data
    await this.supabase
      .from('ml_training_queue')
      .insert({
        trigger_event: event.event_type,
        event_id: event.properties?.event_id,
        model_types: ['compatibility', 'success_prediction'],
        priority: 'normal',
        scheduled_at: new Date().toISOString()
      });
  }

  private async checkAlertingConditions(event: AnalyticsEvent): Promise<void> {
    // Check for conditions that require alerts
    if (event.event_type === 'error_occurred' && event.properties?.severity === 'high') {
      await this.sendAlert('high_severity_error', event.properties);
    }
    
    if (event.event_type === 'user_churn_risk' && event.properties?.risk_score > 0.8) {
      await this.sendAlert('high_churn_risk', event.properties);
    }
  }

  private async gatherHistoricalData(request: SuccessPredictionRequest): Promise<any> {
    const queries = [];
    
    if (request.couple_id) {
      queries.push(
        this.supabase
          .from('couple_interactions')
          .select('*')
          .eq('couple_id', request.couple_id)
      );
    }
    
    if (request.individual_id) {
      queries.push(
        this.supabase
          .from('user_assessments')
          .select('*')
          .eq('user_id', request.individual_id)
      );
    }

    const results = await Promise.all(queries);
    return results.reduce((acc, result) => ({ ...acc, ...result.data }), {});
  }

  private async extractPredictionFeatures(request: SuccessPredictionRequest, historicalData: any): Promise<Record<string, any>> {
    const features: Record<string, any> = {};
    
    // Basic features from request
    if (request.relationship_duration) {
      features.relationship_duration = request.relationship_duration;
    }
    if (request.communication_score) {
      features.communication_score = request.communication_score;
    }
    if (request.compatibility_scores) {
      features = { ...features, ...request.compatibility_scores };
    }

    // Computed features from historical data
    features.interaction_frequency = this.calculateInteractionFrequency(historicalData);
    features.assessment_completion_rate = this.calculateCompletionRate(historicalData);
    features.engagement_trend = this.calculateEngagementTrend(historicalData);
    
    return features;
  }

  private async calculateConfidenceIntervals(prediction: any, features: Record<string, any>): Promise<any> {
    // Simple confidence calculation based on feature completeness and model certainty
    const featureCompleteness = Object.values(features).filter(v => v !== null && v !== undefined).length / Object.keys(features).length;
    const modelUncertainty = Math.abs(prediction.score - 0.5) * 2; // Higher uncertainty near 0.5
    
    const confidenceLevel = (featureCompleteness * 0.6 + modelUncertainty * 0.4);
    
    return {
      level: confidenceLevel,
      interval: {
        lower: Math.max(0, prediction.score - (1 - confidenceLevel) * 0.3),
        upper: Math.min(1, prediction.score + (1 - confidenceLevel) * 0.3)
      }
    };
  }

  private async runCompatibilityModel(inputData: Record<string, any>): Promise<any> {
    // Simplified compatibility scoring algorithm
    const dimensions = ['psychological', 'spiritual', 'lifestyle', 'communication', 'cultural'];
    const scores: Record<string, number> = {};
    let overallScore = 0;

    for (const dimension of dimensions) {
      const dimensionScore = this.calculateDimensionScore(dimension, inputData);
      scores[dimension] = dimensionScore;
      overallScore += dimensionScore;
    }

    overallScore /= dimensions.length;

    return {
      score: overallScore,
      dimension_scores: scores,
      key_factors: this.identifyKeyFactors(scores),
      recommendations: this.generateRecommendations(scores)
    };
  }

  private async runSuccessPredictionModel(inputData: Record<string, any>): Promise<any> {
    // Weighted feature scoring for success prediction
    const weights = {
      communication_score: 0.3,
      compatibility_overall: 0.25,
      relationship_duration: 0.2,
      engagement_level: 0.15,
      conflict_resolution: 0.1
    };

    let weightedScore = 0;
    let totalWeight = 0;

    for (const [feature, weight] of Object.entries(weights)) {
      if (inputData[feature] !== undefined) {
        weightedScore += inputData[feature] * weight;
        totalWeight += weight;
      }
    }

    const score = totalWeight > 0 ? weightedScore / totalWeight : 0.5;

    return {
      score,
      key_factors: this.identifyPredictionFactors(inputData),
      recommendations: this.generateSuccessRecommendations(score, inputData),
      risk_factors: this.identifyRiskFactors(inputData),
      timeline: this.predictTimeline(score, inputData)
    };
  }

  private async runEngagementModel(inputData: Record<string, any>): Promise<any> {
    const engagementFactors = [
      'session_frequency',
      'assessment_completion',
      'interaction_quality',
      'goal_progress',
      'response_time'
    ];

    let engagementScore = 0;
    let factorCount = 0;

    for (const factor of engagementFactors) {
      if (inputData[factor] !== undefined) {
        engagementScore += this.normalizeEngagementFactor(factor, inputData[factor]);
        factorCount++;
      }
    }

    const score = factorCount > 0 ? engagementScore / factorCount : 0;

    return {
      score,
      engagement_level: this.categorizeEngagement(score),
      trends: this.calculateEngagementTrends(inputData),
      recommendations: this.generateEngagementRecommendations(score)
    };
  }

  private async runChurnRiskModel(inputData: Record<string, any>): Promise<any> {
    const riskFactors = {
      days_since_last_activity: (value: number) => Math.min(value / 30, 1), // 0-1 scale
      session_frequency_decline: (value: number) => value, // Already 0-1
      assessment_abandonment_rate: (value: number) => value, // Already 0-1
      negative_feedback_ratio: (value: number) => value, // Already 0-1
      support_ticket_frequency: (value: number) => Math.min(value / 10, 1) // 0-1 scale
    };

    let riskScore = 0;
    let factorCount = 0;

    for (const [factor, normalizer] of Object.entries(riskFactors)) {
      if (inputData[factor] !== undefined) {
        riskScore += normalizer(inputData[factor]);
        factorCount++;
      }
    }

    const score = factorCount > 0 ? riskScore / factorCount : 0;

    return {
      score,
      risk_level: this.categorizeChurnRisk(score),
      primary_risks: this.identifyPrimaryRisks(inputData),
      intervention_recommendations: this.generateInterventionRecommendations(score, inputData)
    };
  }

  // Helper methods for calculations
  private calculateDimensionScore(dimension: string, inputData: Record<string, any>): number {
    // Simplified scoring logic for each compatibility dimension
    const dimensionData = inputData[dimension] || {};
    const factors = Object.values(dimensionData).filter(v => typeof v === 'number');
    return factors.length > 0 ? factors.reduce((a, b) => a + b, 0) / factors.length : 0.5;
  }

  private calculateInteractionFrequency(historicalData: any): number {
    // Calculate interaction frequency from historical data
    const interactions = historicalData.interactions || [];
    const daysSinceFirst = Math.max((Date.now() - new Date(historicalData.first_interaction).getTime()) / (1000 * 60 * 60 * 24), 1);
    return interactions.length / daysSinceFirst;
  }

  private calculateCompletionRate(historicalData: any): number {
    const assessments = historicalData.assessments || [];
    const completed = assessments.filter((a: any) => a.status === 'completed').length;
    return assessments.length > 0 ? completed / assessments.length : 0;
  }

  private calculateEngagementTrend(historicalData: any): number {
    // Calculate engagement trend over time
    const activities = historicalData.activities || [];
    if (activities.length < 2) return 0;

    const recent = activities.slice(-7); // Last 7 activities
    const older = activities.slice(-14, -7); // Previous 7 activities

    const recentAvg = recent.reduce((sum: number, a: any) => sum + (a.engagement_score || 0), 0) / recent.length;
    const olderAvg = older.reduce((sum: number, a: any) => sum + (a.engagement_score || 0), 0) / older.length;

    return olderAvg > 0 ? (recentAvg - olderAvg) / olderAvg : 0;
  }

  private identifyKeyFactors(scores: Record<string, number>): string[] {
    return Object.entries(scores)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([factor]) => factor);
  }

  private generateRecommendations(scores: Record<string, number>): string[] {
    const recommendations = [];
    const sortedScores = Object.entries(scores).sort(([,a], [,b]) => a - b);
    
    // Focus on lowest scoring areas
    for (const [dimension, score] of sortedScores.slice(0, 2)) {
      if (score < 0.7) {
        recommendations.push(`Focus on improving ${dimension} compatibility through targeted exercises`);
      }
    }
    
    return recommendations;
  }

  private identifyPredictionFactors(inputData: Record<string, any>): string[] {
    // Identify most impactful factors for success prediction
    const factors = [];
    if (inputData.communication_score > 0.8) factors.push('strong_communication');
    if (inputData.conflict_resolution > 0.7) factors.push('effective_conflict_resolution');
    if (inputData.shared_values > 0.8) factors.push('aligned_values');
    return factors;
  }

  private generateSuccessRecommendations(score: number, inputData: Record<string, any>): string[] {
    const recommendations = [];
    
    if (score < 0.6) {
      recommendations.push('Consider couples therapy to address fundamental compatibility issues');
      recommendations.push('Work on communication skills through structured exercises');
    } else if (score < 0.8) {
      recommendations.push('Focus on strengthening emotional connection');
      recommendations.push('Practice regular relationship check-ins');
    } else {
      recommendations.push('Maintain current positive patterns');
      recommendations.push('Consider relationship enrichment activities');
    }
    
    return recommendations;
  }

  private identifyRiskFactors(inputData: Record<string, any>): string[] {
    const risks = [];
    if (inputData.communication_score < 0.5) risks.push('poor_communication');
    if (inputData.conflict_frequency > 0.7) risks.push('frequent_conflicts');
    if (inputData.emotional_distance > 0.6) risks.push('emotional_disconnect');
    return risks;
  }

  private predictTimeline(score: number, inputData: Record<string, any>): string {
    if (score > 0.8) return 'Positive outcomes likely within 3-6 months';
    if (score > 0.6) return 'Improvement expected within 6-12 months with effort';
    return 'Significant work needed; outcomes uncertain without professional help';
  }

  private normalizeEngagementFactor(factor: string, value: number): number {
    // Normalize different engagement factors to 0-1 scale
    switch (factor) {
      case 'session_frequency':
        return Math.min(value / 7, 1); // Weekly sessions = 1
      case 'response_time':
        return Math.max(0, 1 - value / 24); // Same day = 1, longer = lower
      default:
        return Math.max(0, Math.min(1, value)); // Clamp to 0-1
    }
  }

  private categorizeEngagement(score: number): string {
    if (score > 0.8) return 'high';
    if (score > 0.6) return 'medium';
    if (score > 0.4) return 'low';
    return 'very_low';
  }

  private calculateEngagementTrends(inputData: Record<string, any>): Record<string, number> {
    // Calculate trends for different engagement metrics
    return {
      activity_trend: inputData.activity_trend || 0,
      completion_trend: inputData.completion_trend || 0,
      quality_trend: inputData.quality_trend || 0
    };
  }

  private generateEngagementRecommendations(score: number): string[] {
    const recommendations = [];
    
    if (score < 0.4) {
      recommendations.push('Schedule regular check-ins to rebuild engagement');
      recommendations.push('Try shorter, more focused activities');
    } else if (score < 0.7) {
      recommendations.push('Explore new engagement activities');
      recommendations.push('Set achievable short-term goals');
    } else {
      recommendations.push('Maintain current engagement levels');
      recommendations.push('Consider helping other couples');
    }
    
    return recommendations;
  }

  private categorizeChurnRisk(score: number): string {
    if (score > 0.8) return 'very_high';
    if (score > 0.6) return 'high';
    if (score > 0.4) return 'medium';
    if (score > 0.2) return 'low';
    return 'very_low';
  }

  private identifyPrimaryRisks(inputData: Record<string, any>): string[] {
    const risks = [];
    
    if (inputData.days_since_last_activity > 14) risks.push('extended_inactivity');
    if (inputData.session_frequency_decline > 0.5) risks.push('declining_engagement');
    if (inputData.assessment_abandonment_rate > 0.3) risks.push('assessment_fatigue');
    if (inputData.negative_feedback_ratio > 0.4) risks.push('poor_experience');
    
    return risks;
  }

  private generateInterventionRecommendations(score: number, inputData: Record<string, any>): string[] {
    const recommendations = [];
    
    if (score > 0.6) {
      recommendations.push('Send personalized re-engagement email');
      recommendations.push('Offer incentive for return visit');
      recommendations.push('Provide simplified onboarding path');
    }
    
    if (inputData.support_ticket_frequency > 5) {
      recommendations.push('Priority customer success outreach');
      recommendations.push('Technical support review');
    }
    
    return recommendations;
  }

  // Additional helper methods
  private async runAggregationAnalysis(request: BatchAnalyticsRequest): Promise<any> {
    const metrics = request.metrics || ['count', 'sum', 'avg'];
    const groupBy = request.group_by || ['date'];
    
    // Build aggregation query
    const aggregations = await this.supabase
      .rpc('run_analytics_aggregation', {
        start_date: request.time_range.start_date,
        end_date: request.time_range.end_date,
        metrics: metrics,
        group_by: groupBy,
        filters: request.filters || {}
      });

    return aggregations.data || {};
  }

  private async runCohortAnalysis(request: BatchAnalyticsRequest): Promise<any> {
    // Run cohort analysis for user retention
    const cohortData = await this.supabase
      .rpc('run_cohort_analysis', {
        start_date: request.time_range.start_date,
        end_date: request.time_range.end_date,
        cohort_definition: request.filters?.cohort_definition || 'registration_month'
      });

    return cohortData.data || {};
  }

  private async runFunnelAnalysis(request: BatchAnalyticsRequest): Promise<any> {
    const steps = request.filters?.funnel_steps || [
      'registration', 'profile_completion', 'first_assessment', 
      'couple_matching', 'first_session', 'active_user'
    ];

    const funnelData = await this.supabase
      .rpc('run_funnel_analysis', {
        start_date: request.time_range.start_date,
        end_date: request.time_range.end_date,
        funnel_steps: steps
      });

    return funnelData.data || {};
  }

  private async runRetentionAnalysis(request: BatchAnalyticsRequest): Promise<any> {
    const retentionData = await this.supabase
      .rpc('run_retention_analysis', {
        start_date: request.time_range.start_date,
        end_date: request.time_range.end_date,
        retention_periods: request.filters?.periods || ['1d', '7d', '30d', '90d']
      });

    return retentionData.data || {};
  }

  private computeAnonymousAggregations(data: any[]): Record<string, any> {
    // Compute aggregations while maintaining anonymity
    const aggregations = {
      event_counts: {},
      demographic_breakdowns: {},
      temporal_patterns: {},
      usage_statistics: {}
    };

    // Process data with privacy protection
    for (const record of data) {
      const eventType = record.event_type;
      aggregations.event_counts[eventType] = (aggregations.event_counts[eventType] || 0) + 1;
      
      // Add more aggregations as needed
      if (record.demographic_segment) {
        const segment = record.demographic_segment;
        aggregations.demographic_breakdowns[segment] = (aggregations.demographic_breakdowns[segment] || 0) + 1;
      }
    }

    return aggregations;
  }

  private async applyDifferentialPrivacy(aggregations: Record<string, any>): Promise<Record<string, any>> {
    // Apply differential privacy noise to aggregations
    const epsilon = 0.1; // Privacy parameter
    const sensitivity = 1; // Query sensitivity
    
    for (const [key, value] of Object.entries(aggregations)) {
      if (typeof value === 'object') {
        for (const [subKey, subValue] of Object.entries(value)) {
          if (typeof subValue === 'number') {
            // Add Laplace noise for differential privacy
            const noise = this.generateLaplaceNoise(sensitivity / epsilon);
            (value as any)[subKey] = Math.max(0, subValue + noise);
          }
        }
      }
    }

    return aggregations;
  }

  private generateLaplaceNoise(scale: number): number {
    // Generate Laplace distributed random noise
    const u = Math.random() - 0.5;
    return -scale * Math.sign(u) * Math.log(1 - 2 * Math.abs(u));
  }

  private async cacheAnalyticsResult(request: BatchAnalyticsRequest, result: any): Promise<void> {
    const cacheKey = this.generateCacheKey(request);
    const ttl = 3600; // 1 hour cache

    await this.supabase
      .from('analytics_cache')
      .upsert({
        cache_key: cacheKey,
        result_data: result,
        expires_at: new Date(Date.now() + ttl * 1000).toISOString()
      });
  }

  private generateCacheKey(request: BatchAnalyticsRequest): string {
    return `analytics:${request.operation}:${JSON.stringify(request)}`;
  }

  private async logMLInference(request: MLInferenceRequest, result: any): Promise<void> {
    await this.supabase
      .from('ml_inference_log')
      .insert({
        model_type: request.model_type,
        model_version: request.model_version || 'latest',
        input_features: Object.keys(request.input_data),
        output_score: result.score,
        inference_time: Date.now(),
        confidence: result.confidence || null
      });
  }

  private async storePredictionResult(predictionData: any): Promise<void> {
    await this.supabase
      .from('success_predictions')
      .insert(predictionData);
  }

  private async sendAlert(alertType: string, data: any): Promise<void> {
    await this.supabase
      .from('system_alerts')
      .insert({
        alert_type: alertType,
        severity: data.severity || 'medium',
        message: data.message || 'System alert triggered',
        data: data,
        created_at: new Date().toISOString(),
        resolved: false
      });

    // In production, also send to external alerting system
    this.logger.warn(`System alert: ${alertType}`, data);
  }
}

// Main handler function
const handler = withMonitoring('analytics-engine', async (req, logger, monitor) => {
  // Rate limiting
  const rateLimitResponse = moderateRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  // CORS handling
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  // Initialize Supabase client
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const supabase = createClient(supabaseUrl, supabaseKey);

  const analytics = new AnalyticsEngine(supabase, logger, monitor);

  try {
    const url = new URL(req.url);
    const path = url.pathname.replace('/functions/analytics-engine', '');
    const method = req.method;

    // Route handling
    switch (`${method}:${path}`) {
      case 'POST:/events': {
        const event: AnalyticsEvent = await req.json();
        
        const validation = validateInput(event, {
          event_type: validators.nonEmpty,
          properties: (val) => typeof val === 'object',
          timestamp: (val) => !val || validators.nonEmpty(val)
        }, ['event_type', 'properties']);

        if (!validation.isValid) {
          return new Response(JSON.stringify({ 
            error: 'Invalid input', 
            details: validation.errors 
          }), { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          });
        }

        const result = await analytics.processRealtimeEvent(event);
        return new Response(JSON.stringify(result), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      case 'POST:/predict-success': {
        const request: SuccessPredictionRequest = await req.json();
        const result = await analytics.predictSuccess(request);
        
        return new Response(JSON.stringify(result), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      case 'POST:/batch-analytics': {
        const request: BatchAnalyticsRequest = await req.json();
        
        const validation = validateInput(request, {
          operation: (val) => ['aggregate', 'cohort', 'funnel', 'retention'].includes(val),
          time_range: (val) => val && val.start_date && val.end_date
        }, ['operation', 'time_range']);

        if (!validation.isValid) {
          return new Response(JSON.stringify({ 
            error: 'Invalid input', 
            details: validation.errors 
          }), { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          });
        }

        const result = await analytics.runBatchAnalytics(request);
        return new Response(JSON.stringify(result), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      case 'GET:/anonymous-aggregate': {
        const filters = Object.fromEntries(url.searchParams);
        const result = await analytics.aggregateAnonymousData(filters);
        
        return new Response(JSON.stringify(result), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      case 'POST:/ml-inference': {
        const request: MLInferenceRequest = await req.json();
        
        const validation = validateInput(request, {
          model_type: (val) => ['compatibility', 'success_prediction', 'engagement_score', 'churn_risk'].includes(val),
          input_data: (val) => typeof val === 'object'
        }, ['model_type', 'input_data']);

        if (!validation.isValid) {
          return new Response(JSON.stringify({ 
            error: 'Invalid input', 
            details: validation.errors 
          }), { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          });
        }

        const result = await analytics.runMLInference(request);
        return new Response(JSON.stringify(result), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      case 'GET:/health': {
        const healthChecks = {
          database: async () => {
            const { error } = await supabase.from('analytics_events').select('count').limit(1);
            return !error;
          },
          ml_models: async () => {
            // Check if ML models are responsive
            try {
              const testData = { test: true, score: 0.5 };
              await analytics.runMLInference({
                model_type: 'compatibility',
                input_data: testData
              });
              return true;
            } catch {
              return false;
            }
          }
        };

        const healthCheck = await monitor.time('health_check', async () => {
          const results: Record<string, any> = { status: 'healthy', checks: {} };
          
          for (const [name, check] of Object.entries(healthChecks)) {
            try {
              results.checks[name] = { status: await check() ? 'pass' : 'fail' };
            } catch (error) {
              results.checks[name] = { status: 'fail', error: String(error) };
              results.status = 'unhealthy';
            }
          }
          
          return results;
        });

        return new Response(JSON.stringify(healthCheck), {
          status: healthCheck.status === 'healthy' ? 200 : 503,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      case 'GET:/metrics': {
        // Export performance metrics
        const metrics = {
          performance: monitor.exportMetrics(),
          timestamp: new Date().toISOString(),
          uptime: performance.now()
        };

        return new Response(JSON.stringify(metrics), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      default:
        return new Response(JSON.stringify({ 
          error: 'Not found',
          available_endpoints: [
            'POST /events',
            'POST /predict-success', 
            'POST /batch-analytics',
            'GET /anonymous-aggregate',
            'POST /ml-inference',
            'GET /health',
            'GET /metrics'
          ]
        }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
  } catch (error) {
    logger.error('Analytics engine error', error);
    return new Response(JSON.stringify({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
}, { logLevel: LogLevel.INFO });

Deno.serve(handler);