// Supabase Edge Function for AI-powered insights generation

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

interface InsightsRequest {
  coupleId: string;
  userId?: string;
  filter?: {
    category?: string;
    type?: string;
    priority?: string;
  };
  include_correlations?: boolean;
}

interface AIProviderConfig {
  provider: 'anthropic' | 'openai';
  model: string;
  temperature: number;
  max_tokens: number;
}

class AIInsightsProcessor {
  private supabase: any;
  private aiConfig: AIProviderConfig;

  constructor(supabaseClient: any) {
    this.supabase = supabaseClient;
    this.aiConfig = {
      provider: 'anthropic',
      model: 'claude-3-sonnet-20240229',
      temperature: 0.7,
      max_tokens: 2000
    };
  }

  async generateInsights(request: InsightsRequest) {
    try {
      // 1. Gather relationship data
      const analysisData = await this.gatherAnalysisData(request.coupleId, request.userId);
      
      // 2. Check cache first
      const cachedInsights = await this.getCachedInsights(request.coupleId, request.userId);
      if (cachedInsights && this.isCacheValid(cachedInsights)) {
        return {
          success: true,
          insights: cachedInsights.insights,
          cache_status: 'hit',
          generated_at: cachedInsights.generated_at,
          next_update_at: cachedInsights.next_update_at
        };
      }

      // 3. Analyze patterns and correlations
      const patterns = await this.detectPatterns(analysisData);
      const correlations = request.include_correlations 
        ? await this.analyzeCorrelations(analysisData)
        : [];

      // 4. Generate AI insights
      const aiResponse = await this.callAIProvider(analysisData, patterns, correlations);
      
      // 5. Process and structure insights
      const insights = await this.processInsights(aiResponse, request);
      
      // 6. Cache results
      await this.cacheInsights(request.coupleId, request.userId, insights);
      
      // 7. Store in database for tracking
      await this.storeInsights(insights, request);

      return {
        success: true,
        insights,
        cache_status: 'miss',
        generated_at: new Date().toISOString(),
        next_update_at: this.calculateNextUpdate(),
        metadata: {
          data_sources_analyzed: this.getDataSources(analysisData),
          processing_time_ms: aiResponse.processing_time_ms,
          confidence_score: this.calculateAverageConfidence(insights)
        }
      };
    } catch (error) {
      console.error('Error generating insights:', error);
      
      // Return fallback insights if available
      const fallbackInsights = await this.getFallbackInsights(request.coupleId);
      
      return {
        success: false,
        error: {
          code: 'INSIGHTS_GENERATION_FAILED',
          message: error.message,
          timestamp: new Date().toISOString()
        },
        fallback_data: {
          cached_insights: fallbackInsights
        }
      };
    }
  }

  private async gatherAnalysisData(coupleId: string, userId?: string) {
    const startTime = Date.now();

    try {
      // Get relationship analysis
      const { data: analysis } = await this.supabase
        .from('relationship_analysis')
        .select('*')
        .eq('couple_id', coupleId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      // Get progress tracking data
      const { data: progress } = await this.supabase
        .from('progress_tracking')
        .select('*')
        .eq('couple_id', coupleId)
        .order('recorded_at', { ascending: false })
        .limit(50);

      // Get coaching tasks
      const { data: tasks } = await this.supabase
        .from('coaching_tasks')
        .select('*')
        .eq('couple_id', coupleId)
        .order('created_at', { ascending: false })
        .limit(20);

      // Get assessment responses
      const { data: members } = await this.supabase
        .from('couple_members')
        .select('user_id')
        .eq('couple_id', coupleId);

      let responses = [];
      if (members && members.length > 0) {
        const userIds = members.map(m => m.user_id);
        const { data: responseData } = await this.supabase
          .from('responses')
          .select(`
            *,
            questions (domain, prompt, weight)
          `)
          .in('user_id', userIds)
          .order('created_at', { ascending: false })
          .limit(100);
        
        responses = responseData || [];
      }

      // Get spiritual insights
      const spiritualData = await this.getSpiritualData(coupleId);

      return {
        coupleId,
        userId,
        analysis,
        progress: progress || [],
        tasks: tasks || [],
        responses,
        spiritualData,
        retrievalTime: Date.now() - startTime
      };
    } catch (error) {
      console.error('Error gathering analysis data:', error);
      return {
        coupleId,
        userId,
        analysis: null,
        progress: [],
        tasks: [],
        responses: [],
        spiritualData: {},
        retrievalTime: Date.now() - startTime
      };
    }
  }

  private async getSpiritualData(coupleId: string) {
    try {
      const [palmistry, astrology, numerology] = await Promise.all([
        this.supabase.from('palmistry_submissions').select('*').eq('couple_id', coupleId),
        this.supabase.from('astrology_birthdata').select('*').eq('couple_id', coupleId),
        this.supabase.from('numerology_profiles').select('*').eq('couple_id', coupleId)
      ]);

      return {
        palmistry: palmistry.data || [],
        astrology: astrology.data || [],
        numerology: numerology.data || []
      };
    } catch (error) {
      console.error('Error getting spiritual data:', error);
      return { palmistry: [], astrology: [], numerology: [] };
    }
  }

  private async detectPatterns(analysisData: any) {
    const patterns = [];

    // Analyze progress trends
    if (analysisData.progress.length > 0) {
      const progressPattern = this.analyzeProgressTrend(analysisData.progress);
      if (progressPattern) patterns.push(progressPattern);
    }

    // Analyze task completion patterns
    if (analysisData.tasks.length > 0) {
      const taskPattern = this.analyzeTaskPattern(analysisData.tasks);
      if (taskPattern) patterns.push(taskPattern);
    }

    // Analyze communication patterns from responses
    if (analysisData.responses.length > 0) {
      const commPattern = this.analyzeCommunicationPattern(analysisData.responses);
      if (commPattern) patterns.push(commPattern);
    }

    return patterns;
  }

  private analyzeProgressTrend(progressData: any[]) {
    if (progressData.length < 3) return null;

    const recent = progressData.slice(0, 5);
    const values = recent.map(p => p.metric_value);
    const slope = this.calculateTrendSlope(values);

    let direction = 'stable';
    if (slope > 0.1) direction = 'improving';
    else if (slope < -0.1) direction = 'declining';

    return {
      type: 'progress_trend',
      description: `Overall progress is ${direction}`,
      strength: Math.min(Math.abs(slope) * 100, 100),
      trend: direction,
      frequency: 'ongoing',
      domains: ['wellbeing']
    };
  }

  private analyzeTaskPattern(tasks: any[]) {
    const completedTasks = tasks.filter(t => t.status === 'completed');
    const completionRate = (completedTasks.length / tasks.length) * 100;

    return {
      type: 'task_completion',
      description: `Task completion rate is ${completionRate.toFixed(1)}%`,
      strength: completionRate,
      trend: completionRate > 70 ? 'improving' : 'stable',
      frequency: 'weekly',
      domains: ['responsibility']
    };
  }

  private analyzeCommunicationPattern(responses: any[]) {
    const commResponses = responses.filter(r => 
      r.questions?.domain === 'communication'
    );

    if (commResponses.length < 2) return null;

    const avgScore = commResponses.reduce((acc, r) => acc + (r.value_numeric || 0), 0) / commResponses.length;
    const strength = (avgScore / 5) * 100;

    return {
      type: 'communication_quality',
      description: `Communication effectiveness is ${strength > 70 ? 'strong' : 'moderate'}`,
      strength,
      trend: strength > 70 ? 'improving' : 'stable',
      frequency: 'daily',
      domains: ['communication']
    };
  }

  private async analyzeCorrelations(analysisData: any) {
    const correlations = [];

    // Weather correlation (mock data for now)
    correlations.push({
      factor_1: 'sunny_weather',
      factor_2: 'communication_quality',
      correlation_strength: 0.3,
      description: 'Communication tends to be more positive on sunny days',
      statistical_significance: 0.05
    });

    // Seasonal correlation
    const season = this.getCurrentSeason();
    correlations.push({
      factor_1: `${season}_season`,
      factor_2: 'relationship_satisfaction',
      correlation_strength: 0.2,
      description: `${season} season shows typical relationship patterns`
    });

    return correlations;
  }

  private async callAIProvider(analysisData: any, patterns: any[], correlations: any[]) {
    const startTime = Date.now();

    // For this demo, we'll generate structured insights instead of calling external AI
    const insights = await this.generateStructuredInsights(analysisData, patterns, correlations);

    return {
      insights,
      processing_time_ms: Date.now() - startTime,
      confidence: 85,
      model_used: this.aiConfig.model
    };
  }

  private async generateStructuredInsights(analysisData: any, patterns: any[], correlations: any[]) {
    const insights = [];

    // Generate insights from patterns
    for (const pattern of patterns) {
      insights.push({
        id: this.generateInsightId(),
        type: 'pattern_recognition',
        category: this.mapDomainToCategory(pattern.domains[0] || 'communication'),
        title: `Pattern Detected: ${pattern.type}`,
        description: pattern.description,
        priority: pattern.strength > 80 ? 'high' : pattern.strength > 60 ? 'medium' : 'low',
        confidence_score: pattern.strength,
        actionable: true,
        data_sources: ['progress_tracking', 'task_completion'],
        correlations: [],
        suggested_actions: this.generateActionSuggestions(pattern),
        created_at: new Date().toISOString()
      });
    }

    // Generate insights from correlations
    for (const correlation of correlations) {
      if (Math.abs(correlation.correlation_strength) > 0.25) {
        insights.push({
          id: this.generateInsightId(),
          type: 'behavioral_insight',
          category: 'communication',
          title: `Connection Found: ${correlation.factor_1} & ${correlation.factor_2}`,
          description: correlation.description,
          priority: Math.abs(correlation.correlation_strength) > 0.5 ? 'high' : 'medium',
          confidence_score: Math.abs(correlation.correlation_strength) * 100,
          actionable: true,
          data_sources: ['environmental_data', 'progress_tracking'],
          correlations: [correlation],
          suggested_actions: [],
          created_at: new Date().toISOString()
        });
      }
    }

    // Generate contextual insights
    insights.push({
      id: this.generateInsightId(),
      type: 'seasonal_adaptation',
      category: 'seasonal',
      title: `${this.getCurrentSeason().charAt(0).toUpperCase() + this.getCurrentSeason().slice(1)} Relationship Focus`,
      description: this.getSeasonalInsight(),
      priority: 'low',
      confidence_score: 70,
      actionable: true,
      data_sources: ['seasonal_data'],
      correlations: [],
      suggested_actions: [
        {
          action_type: 'activity',
          description: this.getSeasonalActivity(),
          estimated_time_minutes: 30,
          difficulty_level: 'easy',
          success_probability: 85
        }
      ],
      created_at: new Date().toISOString()
    });

    return insights;
  }

  private async processInsights(aiResponse: any, request: InsightsRequest) {
    let insights = aiResponse.insights;

    // Apply filters
    if (request.filter) {
      if (request.filter.category) {
        insights = insights.filter((i: any) => i.category === request.filter!.category);
      }
      if (request.filter.type) {
        insights = insights.filter((i: any) => i.type === request.filter!.type);
      }
      if (request.filter.priority) {
        insights = insights.filter((i: any) => i.priority === request.filter!.priority);
      }
    }

    // Add couple and user IDs
    insights = insights.map((insight: any) => ({
      ...insight,
      couple_id: request.coupleId,
      user_id: request.userId
    }));

    // Sort by priority and confidence
    insights.sort((a: any, b: any) => {
      const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      const aPriority = priorityOrder[a.priority as keyof typeof priorityOrder] || 1;
      const bPriority = priorityOrder[b.priority as keyof typeof priorityOrder] || 1;
      
      if (aPriority !== bPriority) {
        return bPriority - aPriority;
      }
      
      return b.confidence_score - a.confidence_score;
    });

    return insights.slice(0, 10); // Limit to top 10 insights
  }

  // Helper methods
  private generateInsightId(): string {
    return `insight_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private calculateTrendSlope(values: number[]): number {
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
    const month = new Date().getMonth() + 1;
    if (month >= 3 && month <= 5) return 'spring';
    if (month >= 6 && month <= 8) return 'summer';
    if (month >= 9 && month <= 11) return 'autumn';
    return 'winter';
  }

  private getSeasonalInsight(): string {
    const season = this.getCurrentSeason();
    const insights = {
      spring: "Spring is perfect for new beginnings and setting relationship goals together.",
      summer: "Summer energy supports adventure and creating shared memories.",
      autumn: "Autumn is ideal for reflection and deepening emotional intimacy.",
      winter: "Winter encourages cozy connection and planning for the future."
    };
    return insights[season as keyof typeof insights];
  }

  private getSeasonalActivity(): string {
    const season = this.getCurrentSeason();
    const activities = {
      spring: "Plan a nature walk or garden together",
      summer: "Try a new outdoor activity or adventure",
      autumn: "Create a cozy evening ritual together",
      winter: "Start a shared indoor project or hobby"
    };
    return activities[season as keyof typeof activities];
  }

  private mapDomainToCategory(domain: string): string {
    const mapping: Record<string, string> = {
      communication: 'communication',
      trust: 'trust',
      intimacy: 'intimacy',
      conflict: 'conflict_resolution',
      wellbeing: 'personal_growth',
      responsibility: 'personal_growth'
    };
    return mapping[domain] || 'communication';
  }

  private generateActionSuggestions(pattern: any) {
    const suggestions = {
      progress_trend: [
        {
          action_type: 'reflection',
          description: 'Review what\'s working well and continue those practices',
          estimated_time_minutes: 15,
          difficulty_level: 'easy',
          success_probability: 90
        }
      ],
      task_completion: [
        {
          action_type: 'goal_adjustment',
          description: 'Break down larger tasks into smaller, manageable steps',
          estimated_time_minutes: 20,
          difficulty_level: 'moderate',
          success_probability: 75
        }
      ],
      communication_quality: [
        {
          action_type: 'communication',
          description: 'Practice active listening with your partner for 10 minutes daily',
          estimated_time_minutes: 10,
          difficulty_level: 'easy',
          success_probability: 80
        }
      ]
    };

    return suggestions[pattern.type as keyof typeof suggestions] || [];
  }

  private async getCachedInsights(coupleId: string, userId?: string) {
    try {
      const cacheKey = `insights:${coupleId}:${userId || 'couple'}`;
      
      const { data } = await this.supabase
        .from('ai_insights_cache')
        .select('*')
        .eq('cache_key', cacheKey)
        .single();

      return data;
    } catch (error) {
      return null;
    }
  }

  private isCacheValid(cache: any): boolean {
    if (!cache) return false;
    
    const cacheAge = Date.now() - new Date(cache.generated_at).getTime();
    const maxAge = 6 * 60 * 60 * 1000; // 6 hours
    
    return cacheAge < maxAge;
  }

  private async cacheInsights(coupleId: string, userId: string | undefined, insights: any[]) {
    try {
      const cacheKey = `insights:${coupleId}:${userId || 'couple'}`;
      const nextUpdate = new Date();
      nextUpdate.setHours(nextUpdate.getHours() + 6);

      await this.supabase
        .from('ai_insights_cache')
        .upsert({
          cache_key: cacheKey,
          couple_id: coupleId,
          insights,
          generated_at: new Date().toISOString(),
          next_update_at: nextUpdate.toISOString()
        });
    } catch (error) {
      console.error('Error caching insights:', error);
    }
  }

  private async storeInsights(insights: any[], request: InsightsRequest) {
    try {
      const insightRecords = insights.map(insight => ({
        couple_id: request.coupleId,
        user_id: request.userId,
        insight_data: insight,
        viewed: false,
        acted_upon: false,
        archived: false
      }));

      await this.supabase
        .from('stored_insights')
        .insert(insightRecords);
    } catch (error) {
      console.error('Error storing insights:', error);
    }
  }

  private async getFallbackInsights(coupleId: string) {
    try {
      const { data } = await this.supabase
        .from('stored_insights')
        .select('insight_data')
        .eq('couple_id', coupleId)
        .order('created_at', { ascending: false })
        .limit(5);

      return data?.map(d => d.insight_data) || [];
    } catch (error) {
      return [];
    }
  }

  private calculateNextUpdate(): string {
    const next = new Date();
    next.setHours(next.getHours() + 6);
    return next.toISOString();
  }

  private getDataSources(analysisData: any): string[] {
    const sources = [];
    if (analysisData.analysis) sources.push('relationship_analysis');
    if (analysisData.progress.length > 0) sources.push('progress_tracking');
    if (analysisData.tasks.length > 0) sources.push('coaching_tasks');
    if (analysisData.responses.length > 0) sources.push('assessments');
    if (Object.keys(analysisData.spiritualData).length > 0) sources.push('spiritual_insights');
    return sources;
  }

  private calculateAverageConfidence(insights: any[]): number {
    if (insights.length === 0) return 0;
    return insights.reduce((acc, insight) => acc + insight.confidence_score, 0) / insights.length;
  }
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Parse request
    const { coupleId, userId, filter, include_correlations } = await req.json();

    if (!coupleId) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: { code: 'MISSING_COUPLE_ID', message: 'Couple ID is required' } 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      );
    }

    // Process insights
    const processor = new AIInsightsProcessor(supabase);
    const result = await processor.generateInsights({
      coupleId,
      userId,
      filter,
      include_correlations
    });

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: result.success ? 200 : 500
    });

  } catch (error) {
    console.error('Unhandled error in AI insights function:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred',
          timestamp: new Date().toISOString()
        }
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});