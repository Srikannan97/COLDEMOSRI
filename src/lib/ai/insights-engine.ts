// AI-powered insights generation engine

import { supabase } from '../database';
import type { 
  DailyInsight, 
  AIAnalysisRequest, 
  AIAnalysisResult,
  WeatherCorrelation,
  EnvironmentalContext,
  InsightCorrelation,
  SuggestedAction,
  PatternDetection,
  AIProviderConfig,
  PerformanceMetrics
} from '../../types/ai-insights';
import type { Domain, RelationshipAnalysis, ProgressTracking } from '../../types/database';

// =====================================================
// Core Insights Engine
// =====================================================

export class AIInsightsEngine {
  private cache = new Map<string, DailyInsight[]>();
  private readonly CACHE_DURATION = 1000 * 60 * 60 * 6; // 6 hours
  
  private aiConfig: AIProviderConfig = {
    provider: 'anthropic',
    model: 'claude-3-sonnet-20240229',
    temperature: 0.7,
    max_tokens: 2000,
    system_prompt: this.getSystemPrompt()
  };

  /**
   * Generate daily insights for a couple
   */
  async generateDailyInsights(coupleId: string, userId?: string): Promise<DailyInsight[]> {
    const startTime = Date.now();
    const cacheKey = `insights:${coupleId}:${userId || 'couple'}`;
    
    // Check cache first
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey)!;
      if (Date.now() - new Date(cached[0]?.created_at).getTime() < this.CACHE_DURATION) {
        return cached;
      }
    }

    try {
      // Gather comprehensive data for analysis
      const analysisData = await this.gatherAnalysisData(coupleId, userId);
      
      // Detect patterns in relationship data
      const patterns = await this.detectPatterns(analysisData);
      
      // Analyze correlations (weather, seasonal, etc.)
      const correlations = await this.analyzeCorrelations(analysisData);
      
      // Generate insights using AI
      const rawInsights = await this.generateAIInsights(analysisData, patterns, correlations);
      
      // Process and validate insights
      const processedInsights = await this.processInsights(rawInsights, coupleId, userId);
      
      // Cache results
      this.cache.set(cacheKey, processedInsights);
      
      // Store performance metrics
      await this.recordPerformanceMetrics({
        analysis_duration_ms: Date.now() - startTime,
        data_retrieval_duration_ms: analysisData.retrievalTime,
        ai_processing_duration_ms: rawInsights.processingTime,
        cache_hit_rate: 0, // New generation
        insights_generated: processedInsights.length,
        goals_suggested: 0,
        confidence_average: processedInsights.reduce((acc, i) => acc + i.confidence_score, 0) / processedInsights.length
      });
      
      return processedInsights;
    } catch (error) {
      console.error('Error generating daily insights:', error);
      throw new Error(`Failed to generate insights: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Analyze specific patterns in relationship progress
   */
  async analyzeProgressPatterns(coupleId: string, timeframeDays: number = 30): Promise<PatternDetection[]> {
    try {
      const analysisData = await this.gatherAnalysisData(coupleId);
      const patterns: PatternDetection[] = [];

      // Communication patterns
      const communicationPattern = await this.analyzeCommunicationPatterns(analysisData);
      if (communicationPattern) patterns.push(communicationPattern);

      // Progress trends per domain
      const domainPatterns = await this.analyzeDomainProgressPatterns(analysisData);
      patterns.push(...domainPatterns);

      // Behavioral patterns
      const behavioralPatterns = await this.analyzeBehavioralPatterns(analysisData);
      patterns.push(...behavioralPatterns);

      return patterns;
    } catch (error) {
      console.error('Error analyzing progress patterns:', error);
      return [];
    }
  }

  /**
   * Correlate relationship metrics with external factors
   */
  async analyzeCorrelations(analysisData: any): Promise<InsightCorrelation[]> {
    const correlations: InsightCorrelation[] = [];

    try {
      // Weather correlations
      const weatherCorrelations = await this.analyzeWeatherCorrelations(analysisData);
      correlations.push(...weatherCorrelations);

      // Seasonal correlations
      const seasonalCorrelations = await this.analyzeSeasonalCorrelations(analysisData);
      correlations.push(...seasonalCorrelations);

      // Spiritual insights correlations
      const spiritualCorrelations = await this.analyzeSpiritualCorrelations(analysisData);
      correlations.push(...spiritualCorrelations);

      return correlations;
    } catch (error) {
      console.error('Error analyzing correlations:', error);
      return [];
    }
  }

  /**
   * Generate predictive insights about relationship trajectory
   */
  async generatePredictiveInsights(coupleId: string, horizonDays: number = 30): Promise<DailyInsight[]> {
    try {
      const analysisData = await this.gatherAnalysisData(coupleId);
      const patterns = await this.detectPatterns(analysisData);
      
      const predictiveInsights: DailyInsight[] = [];

      // Analyze trends and project forward
      for (const pattern of patterns) {
        if (pattern.trend_direction === 'declining' && pattern.strength > 70) {
          predictiveInsights.push(await this.createPredictiveInsight(
            coupleId,
            'conflict_prediction',
            `Based on recent patterns, there may be increased tension in ${pattern.related_domains.join(', ')} within the next ${horizonDays} days`,
            pattern,
            'high'
          ));
        } else if (pattern.trend_direction === 'improving' && pattern.strength > 80) {
          predictiveInsights.push(await this.createPredictiveInsight(
            coupleId,
            'relationship_milestone',
            `Positive momentum suggests this is an excellent time to focus on ${pattern.related_domains.join(', ')}`,
            pattern,
            'medium'
          ));
        }
      }

      return predictiveInsights;
    } catch (error) {
      console.error('Error generating predictive insights:', error);
      return [];
    }
  }

  // =====================================================
  // Private Helper Methods
  // =====================================================

  private async gatherAnalysisData(coupleId: string, userId?: string): Promise<any> {
    const startTime = Date.now();
    
    try {
      // Gather parallel data from multiple sources
      const [
        relationshipAnalysis,
        progressData,
        assessmentData,
        coachingData,
        spiritualData,
        weatherData
      ] = await Promise.all([
        this.getRelationshipAnalysis(coupleId),
        this.getProgressData(coupleId),
        this.getAssessmentData(coupleId),
        this.getCoachingData(coupleId),
        this.getSpiritualData(coupleId),
        this.getWeatherData() // Optional external API
      ]);

      return {
        coupleId,
        userId,
        relationshipAnalysis,
        progressData,
        assessmentData,
        coachingData,
        spiritualData,
        weatherData,
        retrievalTime: Date.now() - startTime
      };
    } catch (error) {
      console.error('Error gathering analysis data:', error);
      throw error;
    }
  }

  private async getRelationshipAnalysis(coupleId: string): Promise<RelationshipAnalysis | null> {
    try {
      const { data, error } = await supabase
        .from('relationship_analysis')
        .select('*')
        .eq('couple_id', coupleId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      console.error('Error fetching relationship analysis:', error);
      return null;
    }
  }

  private async getProgressData(coupleId: string): Promise<ProgressTracking[]> {
    try {
      const { data, error } = await supabase
        .from('progress_tracking')
        .select('*')
        .eq('couple_id', coupleId)
        .order('recorded_at', { ascending: false })
        .limit(50);
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching progress data:', error);
      return [];
    }
  }

  private async getAssessmentData(coupleId: string): Promise<any[]> {
    try {
      // Get couple members first
      const { data: members, error: membersError } = await supabase
        .from('couple_members')
        .select('user_id')
        .eq('couple_id', coupleId);

      if (membersError) throw membersError;
      if (!members?.length) return [];

      const userIds = members.map(m => m.user_id);

      const { data, error } = await supabase
        .from('responses')
        .select(`
          *,
          questions (
            domain,
            prompt,
            weight
          )
        `)
        .in('user_id', userIds)
        .order('created_at', { ascending: false })
        .limit(100);
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching assessment data:', error);
      return [];
    }
  }

  private async getCoachingData(coupleId: string): Promise<any> {
    try {
      const [tasks, plan] = await Promise.all([
        supabase.from('coaching_tasks')
          .select('*')
          .eq('couple_id', coupleId)
          .order('created_at', { ascending: false })
          .limit(20),
        supabase.from('coaching_plans')
          .select('*')
          .eq('couple_id', coupleId)
          .eq('is_active', true)
          .single()
      ]);

      return {
        tasks: tasks.data || [],
        plan: plan.data,
        tasksError: tasks.error,
        planError: plan.error
      };
    } catch (error) {
      console.error('Error fetching coaching data:', error);
      return { tasks: [], plan: null };
    }
  }

  private async getSpiritualData(coupleId: string): Promise<any> {
    try {
      const [palmistry, astrology, numerology] = await Promise.all([
        supabase.from('palmistry_submissions').select('*').eq('couple_id', coupleId),
        supabase.from('astrology_birthdata').select('*').eq('couple_id', coupleId),
        supabase.from('numerology_profiles').select('*').eq('couple_id', coupleId)
      ]);

      return {
        palmistry: palmistry.data || [],
        astrology: astrology.data || [],
        numerology: numerology.data || []
      };
    } catch (error) {
      console.error('Error fetching spiritual data:', error);
      return { palmistry: [], astrology: [], numerology: [] };
    }
  }

  private async getWeatherData(): Promise<any> {
    // In a real implementation, this would call a weather API
    // For now, return mock data
    return {
      temperature: 22,
      humidity: 65,
      pressure: 1013,
      precipitation: 0,
      season: this.getCurrentSeason(),
      weather_type: 'partly_cloudy'
    };
  }

  private async detectPatterns(analysisData: any): Promise<PatternDetection[]> {
    const patterns: PatternDetection[] = [];

    // Analyze progress patterns
    if (analysisData.progressData?.length > 0) {
      const progressPattern = this.analyzeProgressTrends(analysisData.progressData);
      if (progressPattern) patterns.push(progressPattern);
    }

    // Analyze communication patterns
    if (analysisData.assessmentData?.length > 0) {
      const commPattern = this.analyzeCommunicationTrends(analysisData.assessmentData);
      if (commPattern) patterns.push(commPattern);
    }

    // Analyze task completion patterns
    if (analysisData.coachingData?.tasks?.length > 0) {
      const taskPattern = this.analyzeTaskPatterns(analysisData.coachingData.tasks);
      if (taskPattern) patterns.push(taskPattern);
    }

    return patterns;
  }

  private analyzeProgressTrends(progressData: ProgressTracking[]): PatternDetection | null {
    if (progressData.length < 3) return null;

    // Sort by date and analyze trends
    const sortedData = progressData.sort((a, b) => 
      new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime()
    );

    const recent = sortedData.slice(-5);
    const trends = recent.map(p => p.metric_value);
    
    let direction: 'improving' | 'declining' | 'stable' = 'stable';
    const slope = this.calculateSlope(trends);
    
    if (slope > 0.1) direction = 'improving';
    else if (slope < -0.1) direction = 'declining';

    return {
      pattern_type: 'progress_trend',
      description: `Overall relationship metrics are ${direction}`,
      frequency: 'ongoing',
      strength: Math.min(Math.abs(slope) * 100, 100),
      trend_direction: direction,
      related_domains: ['wellbeing'] as Domain[],
      actionable_insights: this.generateProgressInsights(direction)
    };
  }

  private analyzeCommunicationTrends(assessmentData: any[]): PatternDetection | null {
    const commResponses = assessmentData.filter(r => 
      r.questions?.domain === 'communication'
    );

    if (commResponses.length < 2) return null;

    const avgScore = commResponses.reduce((acc, r) => acc + (r.value_numeric || 0), 0) / commResponses.length;
    const strength = (avgScore / 5) * 100; // Assuming 1-5 scale

    return {
      pattern_type: 'communication_pattern',
      description: `Communication effectiveness is ${strength > 70 ? 'strong' : strength > 50 ? 'moderate' : 'needs attention'}`,
      frequency: 'daily',
      strength,
      trend_direction: strength > 70 ? 'improving' : strength > 50 ? 'stable' : 'declining',
      related_domains: ['communication'] as Domain[],
      actionable_insights: this.generateCommunicationInsights(strength)
    };
  }

  private analyzeTaskPatterns(tasks: any[]): PatternDetection | null {
    if (tasks.length < 3) return null;

    const completedTasks = tasks.filter(t => t.status === 'completed');
    const completionRate = (completedTasks.length / tasks.length) * 100;

    return {
      pattern_type: 'goal_completion',
      description: `Goal completion rate is ${completionRate.toFixed(1)}%`,
      frequency: 'weekly',
      strength: completionRate,
      trend_direction: completionRate > 70 ? 'improving' : completionRate > 50 ? 'stable' : 'declining',
      related_domains: ['responsibility', 'commitment'] as Domain[],
      actionable_insights: this.generateTaskInsights(completionRate)
    };
  }

  private async generateAIInsights(
    analysisData: any, 
    patterns: PatternDetection[], 
    correlations: InsightCorrelation[]
  ): Promise<any> {
    const startTime = Date.now();
    
    // This would integrate with actual AI providers
    // For now, generate structured insights based on patterns
    const insights = await this.generateStructuredInsights(analysisData, patterns, correlations);
    
    return {
      insights,
      processingTime: Date.now() - startTime
    };
  }

  private async generateStructuredInsights(
    analysisData: any,
    patterns: PatternDetection[],
    correlations: InsightCorrelation[]
  ): Promise<Partial<DailyInsight>[]> {
    const insights: Partial<DailyInsight>[] = [];

    // Generate insights from patterns
    for (const pattern of patterns) {
      const insight = await this.patternToInsight(pattern, analysisData.coupleId);
      if (insight) insights.push(insight);
    }

    // Generate correlation insights
    for (const correlation of correlations) {
      const insight = await this.correlationToInsight(correlation, analysisData.coupleId);
      if (insight) insights.push(insight);
    }

    // Generate seasonal/contextual insights
    const contextualInsights = await this.generateContextualInsights(analysisData);
    insights.push(...contextualInsights);

    return insights;
  }

  private async processInsights(
    rawInsights: any, 
    coupleId: string, 
    userId?: string
  ): Promise<DailyInsight[]> {
    const processedInsights: DailyInsight[] = [];

    for (const rawInsight of rawInsights.insights) {
      try {
        const processedInsight: DailyInsight = {
          id: this.generateInsightId(),
          couple_id: coupleId,
          user_id: userId,
          type: rawInsight.type || 'pattern_recognition',
          priority: rawInsight.priority || 'medium',
          category: rawInsight.category || 'communication',
          title: rawInsight.title || 'Relationship Insight',
          description: rawInsight.description || 'Generated insight',
          actionable: rawInsight.actionable !== false,
          confidence_score: rawInsight.confidence_score || 75,
          data_sources: rawInsight.data_sources || ['relationship_analysis'],
          correlations: rawInsight.correlations || [],
          suggested_actions: rawInsight.suggested_actions || [],
          created_at: new Date().toISOString()
        };

        processedInsights.push(processedInsight);
      } catch (error) {
        console.error('Error processing individual insight:', error);
      }
    }

    return processedInsights;
  }

  // =====================================================
  // Utility Methods
  // =====================================================

  private calculateSlope(values: number[]): number {
    if (values.length < 2) return 0;
    
    const n = values.length;
    const sumX = values.reduce((acc, _, i) => acc + i, 0);
    const sumY = values.reduce((acc, val) => acc + val, 0);
    const sumXY = values.reduce((acc, val, i) => acc + (i * val), 0);
    const sumXX = values.reduce((acc, _, i) => acc + (i * i), 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    return isNaN(slope) ? 0 : slope;
  }

  private getCurrentSeason(): string {
    const month = new Date().getMonth() + 1; // 1-12
    if (month >= 3 && month <= 5) return 'spring';
    if (month >= 6 && month <= 8) return 'summer';
    if (month >= 9 && month <= 11) return 'autumn';
    return 'winter';
  }

  private generateInsightId(): string {
    return `insight_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateProgressInsights(direction: string): string[] {
    const insights = {
      improving: [
        "Continue current positive practices",
        "Consider setting more ambitious goals",
        "Share what's working with your coach"
      ],
      declining: [
        "Schedule a check-in conversation",
        "Review recent stressors together",
        "Consider professional support"
      ],
      stable: [
        "Look for new growth opportunities",
        "Celebrate consistency",
        "Explore deeper connection activities"
      ]
    };
    
    return insights[direction as keyof typeof insights] || [];
  }

  private generateCommunicationInsights(strength: number): string[] {
    if (strength > 70) {
      return [
        "Your communication skills are strong - teach others!",
        "Use this strength to tackle harder topics",
        "Share appreciation for good communication"
      ];
    } else if (strength > 50) {
      return [
        "Practice active listening exercises",
        "Try the 'repeat back' technique",
        "Schedule regular check-ins"
      ];
    } else {
      return [
        "Consider couples communication workshop",
        "Practice 'I' statements instead of 'you' statements",
        "Take breaks during difficult conversations"
      ];
    }
  }

  private generateTaskInsights(completionRate: number): string[] {
    if (completionRate > 70) {
      return [
        "Excellent follow-through! Set new challenges",
        "Share goal-setting strategies with others",
        "Celebrate your consistency"
      ];
    } else if (completionRate > 50) {
      return [
        "Break larger goals into smaller steps",
        "Set up accountability systems",
        "Review what's preventing completion"
      ];
    } else {
      return [
        "Reassess goal difficulty and timeline",
        "Consider external support systems",
        "Focus on one goal at a time"
      ];
    }
  }

  private async patternToInsight(pattern: PatternDetection, coupleId: string): Promise<Partial<DailyInsight> | null> {
    return {
      type: 'pattern_recognition',
      category: 'communication',
      title: `Pattern Detected: ${pattern.pattern_type}`,
      description: pattern.description,
      priority: pattern.strength > 80 ? 'high' : pattern.strength > 60 ? 'medium' : 'low',
      confidence_score: pattern.strength,
      actionable: true,
      data_sources: ['progress_tracking', 'assessment_responses'],
      suggested_actions: pattern.actionable_insights.map(insight => ({
        action_type: 'reflection' as const,
        description: insight,
        estimated_time_minutes: 10,
        difficulty_level: 'moderate' as const,
        success_probability: 70
      }))
    };
  }

  private async correlationToInsight(correlation: InsightCorrelation, coupleId: string): Promise<Partial<DailyInsight> | null> {
    if (Math.abs(correlation.correlation_strength) < 0.3) return null;

    return {
      type: 'behavioral_insight',
      category: 'communication',
      title: `Connection Found: ${correlation.factor_1} & ${correlation.factor_2}`,
      description: correlation.description,
      priority: Math.abs(correlation.correlation_strength) > 0.6 ? 'high' : 'medium',
      confidence_score: Math.abs(correlation.correlation_strength) * 100,
      actionable: true,
      correlations: [correlation]
    };
  }

  private async generateContextualInsights(analysisData: any): Promise<Partial<DailyInsight>[]> {
    const insights: Partial<DailyInsight>[] = [];
    
    // Seasonal insights
    const season = this.getCurrentSeason();
    insights.push({
      type: 'seasonal_adaptation',
      category: 'seasonal',
      title: `${season.charAt(0).toUpperCase() + season.slice(1)} Relationship Focus`,
      description: this.getSeasonalInsight(season),
      priority: 'low',
      confidence_score: 60,
      actionable: true
    });

    return insights;
  }

  private getSeasonalInsight(season: string): string {
    const seasonalInsights = {
      spring: "Spring is perfect for new beginnings and setting relationship goals together.",
      summer: "Summer energy supports adventure and creating shared memories.",
      autumn: "Autumn is ideal for reflection and deepening emotional intimacy.",
      winter: "Winter encourages cozy connection and planning for the future."
    };
    
    return seasonalInsights[season as keyof typeof seasonalInsights] || "Focus on your current relationship season.";
  }

  private async analyzeWeatherCorrelations(analysisData: any): Promise<InsightCorrelation[]> {
    // This would analyze actual weather data correlations
    // For now, return a sample correlation
    return [{
      factor_1: 'sunny_weather',
      factor_2: 'communication_quality',
      correlation_strength: 0.3,
      description: 'Communication tends to be more positive on sunny days',
      statistical_significance: 0.05
    }];
  }

  private async analyzeSeasonalCorrelations(analysisData: any): Promise<InsightCorrelation[]> {
    const season = this.getCurrentSeason();
    return [{
      factor_1: `${season}_season`,
      factor_2: 'relationship_satisfaction',
      correlation_strength: 0.2,
      description: `${season.charAt(0).toUpperCase() + season.slice(1)} season shows typical relationship patterns`,
      statistical_significance: 0.1
    }];
  }

  private async analyzeSpiritualCorrelations(analysisData: any): Promise<InsightCorrelation[]> {
    const correlations: InsightCorrelation[] = [];
    
    if (analysisData.spiritualData?.palmistry?.length > 0) {
      correlations.push({
        factor_1: 'palmistry_insights',
        factor_2: 'communication_style',
        correlation_strength: 0.4,
        description: 'Palmistry insights align with observed communication patterns'
      });
    }
    
    return correlations;
  }

  private async analyzeCommunicationPatterns(analysisData: any): Promise<PatternDetection | null> {
    // Analyze message patterns, task communication, etc.
    return null;
  }

  private async analyzeDomainProgressPatterns(analysisData: any): Promise<PatternDetection[]> {
    // Analyze progress in specific domains
    return [];
  }

  private async analyzeBehavioralPatterns(analysisData: any): Promise<PatternDetection[]> {
    // Analyze behavioral patterns from task completion, engagement, etc.
    return [];
  }

  private async createPredictiveInsight(
    coupleId: string,
    type: any,
    description: string,
    pattern: PatternDetection,
    priority: any
  ): Promise<DailyInsight> {
    return {
      id: this.generateInsightId(),
      couple_id: coupleId,
      type,
      priority,
      category: 'communication',
      title: 'Predictive Insight',
      description,
      actionable: true,
      confidence_score: pattern.strength,
      data_sources: ['pattern_analysis'],
      correlations: [],
      suggested_actions: pattern.actionable_insights.map(insight => ({
        action_type: 'communication' as const,
        description: insight,
        estimated_time_minutes: 15,
        difficulty_level: 'moderate' as const,
        success_probability: 65
      })),
      created_at: new Date().toISOString()
    };
  }

  private async recordPerformanceMetrics(metrics: PerformanceMetrics): Promise<void> {
    try {
      // In a real implementation, store metrics for monitoring
      console.log('Performance metrics:', metrics);
    } catch (error) {
      console.error('Error recording performance metrics:', error);
    }
  }

  private getSystemPrompt(): string {
    return `You are an AI relationship insights analyst. Analyze relationship data and generate actionable insights that:
1. Are specific and personalized
2. Focus on growth opportunities
3. Consider spiritual and emotional dimensions
4. Respect privacy and boundaries
5. Provide clear next steps
6. Balance optimism with realistic expectations`;
  }
}

// =====================================================
// Export singleton instance
// =====================================================

export const insightsEngine = new AIInsightsEngine();
export default insightsEngine;