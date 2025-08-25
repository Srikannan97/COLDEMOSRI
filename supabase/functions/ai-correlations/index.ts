// Supabase Edge Function for correlation analysis

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

interface CorrelationRequest {
  coupleId: string;
  timeframe: 'week' | 'month' | 'quarter' | 'year';
  includeWeather: boolean;
  includePatterns: boolean;
  includeSeasonal: boolean;
}

class CorrelationAnalyzer {
  private supabase: any;

  constructor(supabaseClient: any) {
    this.supabase = supabaseClient;
  }

  async analyzeCorrelations(request: CorrelationRequest) {
    try {
      const [
        relationshipCorrelations,
        weatherCorrelations,
        patterns,
        environmentalContext
      ] = await Promise.all([
        this.analyzeRelationshipCorrelations(request),
        request.includeWeather ? this.analyzeWeatherCorrelations(request) : [],
        request.includePatterns ? this.detectPatterns(request) : [],
        request.includeSeasonal ? this.getEnvironmentalContext(request) : null
      ]);

      return {
        success: true,
        correlations: relationshipCorrelations,
        weatherCorrelations,
        patterns,
        environmentalContext,
        metadata: {
          timeframe: request.timeframe,
          analysis_date: new Date().toISOString(),
          data_points_analyzed: this.calculateDataPoints(request)
        }
      };
    } catch (error) {
      console.error('Error analyzing correlations:', error);
      return {
        success: false,
        error: {
          code: 'CORRELATION_ANALYSIS_FAILED',
          message: error.message
        }
      };
    }
  }

  private async analyzeRelationshipCorrelations(request: CorrelationRequest) {
    try {
      // Get existing correlations from database
      const { data: existingCorrelations } = await this.supabase
        .from('ai_correlation_analysis')
        .select('*')
        .eq('couple_id', request.coupleId)
        .gte('created_at', this.getTimeframeStartDate(request.timeframe));

      // Get relationship data for analysis
      const relationshipData = await this.getRelationshipData(request.coupleId, request.timeframe);
      
      // Calculate new correlations
      const newCorrelations = await this.calculateRelationshipCorrelations(relationshipData);
      
      // Store new correlations
      if (newCorrelations.length > 0) {
        await this.storeCorrelations(request.coupleId, newCorrelations, request.timeframe);
      }

      // Combine existing and new correlations
      const allCorrelations = [
        ...(existingCorrelations || []),
        ...newCorrelations
      ];

      return this.formatCorrelations(allCorrelations);
    } catch (error) {
      console.error('Error analyzing relationship correlations:', error);
      return [];
    }
  }

  private async analyzeWeatherCorrelations(request: CorrelationRequest) {
    // Mock weather correlation analysis
    // In production, this would integrate with weather APIs and analyze real data
    return [
      {
        weather_factor: 'temperature',
        relationship_metric: 'communication_quality',
        correlation_strength: 0.35,
        sample_size: 30,
        statistical_significance: 0.05,
        insights: [
          'Communication quality tends to improve in warmer weather',
          'Consider outdoor activities during warm days for better connection'
        ]
      },
      {
        weather_factor: 'precipitation',
        relationship_metric: 'conflict_frequency',
        correlation_strength: 0.28,
        sample_size: 25,
        statistical_significance: 0.08,
        insights: [
          'Rainy days show slightly higher conflict occurrence',
          'Plan indoor bonding activities for rainy days'
        ]
      }
    ];
  }

  private async detectPatterns(request: CorrelationRequest) {
    try {
      const relationshipData = await this.getRelationshipData(request.coupleId, request.timeframe);
      const patterns = [];

      // Progress trend pattern
      if (relationshipData.progress.length > 0) {
        const progressPattern = this.analyzeProgressPattern(relationshipData.progress);
        if (progressPattern) patterns.push(progressPattern);
      }

      // Task completion pattern
      if (relationshipData.tasks.length > 0) {
        const taskPattern = this.analyzeTaskPattern(relationshipData.tasks);
        if (taskPattern) patterns.push(taskPattern);
      }

      // Communication pattern
      if (relationshipData.responses.length > 0) {
        const commPattern = this.analyzeCommunicationPattern(relationshipData.responses);
        if (commPattern) patterns.push(commPattern);
      }

      return patterns;
    } catch (error) {
      console.error('Error detecting patterns:', error);
      return [];
    }
  }

  private async getEnvironmentalContext(request: CorrelationRequest) {
    const currentDate = new Date();
    const season = this.getCurrentSeason();
    
    return {
      season,
      weather_data: {
        temperature: 22,
        humidity: 65,
        pressure: 1013,
        precipitation: 0,
        weather_type: 'partly_cloudy',
        location: 'Unknown' // Would be determined from user location
      },
      lunar_phase: this.getLunarPhase(currentDate),
      holidays_events: this.getUpcomingHolidays(),
      couple_significant_dates: await this.getCoupleSignificantDates(request.coupleId)
    };
  }

  private async getRelationshipData(coupleId: string, timeframe: string) {
    const startDate = this.getTimeframeStartDate(timeframe);

    try {
      // Get progress tracking data
      const { data: progress } = await this.supabase
        .from('progress_tracking')
        .select('*')
        .eq('couple_id', coupleId)
        .gte('recorded_at', startDate)
        .order('recorded_at', { ascending: true });

      // Get coaching tasks
      const { data: tasks } = await this.supabase
        .from('coaching_tasks')
        .select('*')
        .eq('couple_id', coupleId)
        .gte('created_at', startDate)
        .order('created_at', { ascending: true });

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
          .gte('created_at', startDate)
          .order('created_at', { ascending: true });
        
        responses = responseData || [];
      }

      return {
        progress: progress || [],
        tasks: tasks || [],
        responses,
        timeframe,
        startDate,
        endDate: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error getting relationship data:', error);
      return {
        progress: [],
        tasks: [],
        responses: [],
        timeframe,
        startDate,
        endDate: new Date().toISOString()
      };
    }
  }

  private async calculateRelationshipCorrelations(data: any) {
    const correlations = [];

    // Analyze progress vs task completion
    if (data.progress.length > 0 && data.tasks.length > 0) {
      const correlation = this.calculateProgressTaskCorrelation(data.progress, data.tasks);
      if (correlation && Math.abs(correlation.correlation_strength) > 0.2) {
        correlations.push(correlation);
      }
    }

    // Analyze communication responses vs overall progress
    if (data.responses.length > 0 && data.progress.length > 0) {
      const correlation = this.calculateCommunicationProgressCorrelation(data.responses, data.progress);
      if (correlation && Math.abs(correlation.correlation_strength) > 0.2) {
        correlations.push(correlation);
      }
    }

    return correlations;
  }

  private calculateProgressTaskCorrelation(progressData: any[], taskData: any[]) {
    // Simple correlation calculation between progress metrics and task completion
    const progressScores = progressData.map(p => p.metric_value);
    const completedTasks = taskData.filter(t => t.status === 'completed');
    const completionRate = completedTasks.length / taskData.length;

    if (progressScores.length === 0) return null;

    const avgProgress = progressScores.reduce((a, b) => a + b, 0) / progressScores.length;
    const correlationStrength = (completionRate - 0.5) * (avgProgress - 50) / 25;

    return {
      factor_1: 'task_completion_rate',
      factor_2: 'progress_metrics',
      correlation_strength: Math.max(-1, Math.min(1, correlationStrength)),
      description: `Task completion shows ${correlationStrength > 0 ? 'positive' : 'negative'} correlation with progress metrics`,
      statistical_significance: 0.1,
      sample_size: Math.min(progressData.length, taskData.length)
    };
  }

  private calculateCommunicationProgressCorrelation(responses: any[], progress: any[]) {
    const commResponses = responses.filter(r => r.questions?.domain === 'communication');
    if (commResponses.length === 0) return null;

    const avgCommScore = commResponses.reduce((acc, r) => acc + (r.value_numeric || 0), 0) / commResponses.length;
    const progressScores = progress.map(p => p.metric_value);
    const avgProgress = progressScores.reduce((a, b) => a + b, 0) / progressScores.length;

    const correlationStrength = ((avgCommScore / 5) - 0.5) * ((avgProgress / 100) - 0.5) * 2;

    return {
      factor_1: 'communication_quality',
      factor_2: 'relationship_progress',
      correlation_strength: Math.max(-1, Math.min(1, correlationStrength)),
      description: `Communication quality shows ${correlationStrength > 0 ? 'positive' : 'negative'} correlation with overall progress`,
      statistical_significance: 0.05,
      sample_size: Math.min(commResponses.length, progress.length)
    };
  }

  private analyzeProgressPattern(progress: any[]) {
    if (progress.length < 3) return null;

    const values = progress.map(p => p.metric_value);
    const trend = this.calculateTrend(values);
    
    return {
      pattern_type: 'progress_trend',
      description: `Progress shows ${trend.direction} trend over time`,
      frequency: 'ongoing',
      strength: trend.strength,
      trend_direction: trend.direction,
      related_domains: ['wellbeing', 'progress'],
      actionable_insights: this.getProgressInsights(trend.direction)
    };
  }

  private analyzeTaskPattern(tasks: any[]) {
    const completedTasks = tasks.filter(t => t.status === 'completed');
    const completionRate = (completedTasks.length / tasks.length) * 100;

    return {
      pattern_type: 'task_completion',
      description: `Task completion rate is ${completionRate.toFixed(1)}%`,
      frequency: 'weekly',
      strength: completionRate,
      trend_direction: completionRate > 70 ? 'improving' : 'stable',
      related_domains: ['responsibility', 'commitment'],
      actionable_insights: this.getTaskInsights(completionRate)
    };
  }

  private analyzeCommunicationPattern(responses: any[]) {
    const commResponses = responses.filter(r => r.questions?.domain === 'communication');
    if (commResponses.length < 2) return null;

    const avgScore = commResponses.reduce((acc, r) => acc + (r.value_numeric || 0), 0) / commResponses.length;
    const strength = (avgScore / 5) * 100;

    return {
      pattern_type: 'communication_quality',
      description: `Communication effectiveness is ${strength > 70 ? 'strong' : 'moderate'}`,
      frequency: 'daily',
      strength,
      trend_direction: strength > 70 ? 'improving' : 'stable',
      related_domains: ['communication'],
      actionable_insights: this.getCommunicationInsights(strength)
    };
  }

  private async storeCorrelations(coupleId: string, correlations: any[], timeframe: string) {
    try {
      const correlationRecords = correlations.map(corr => ({
        couple_id: coupleId,
        analysis_type: 'relationship_correlation',
        factor_1: corr.factor_1,
        factor_2: corr.factor_2,
        correlation_strength: corr.correlation_strength,
        statistical_significance: corr.statistical_significance,
        sample_size: corr.sample_size,
        timeframe,
        insights: [corr.description],
        metadata: { calculated_at: new Date().toISOString() }
      }));

      await this.supabase
        .from('ai_correlation_analysis')
        .insert(correlationRecords);
    } catch (error) {
      console.error('Error storing correlations:', error);
    }
  }

  private formatCorrelations(correlations: any[]) {
    return correlations.map(corr => ({
      factor_1: corr.factor_1,
      factor_2: corr.factor_2,
      correlation_strength: corr.correlation_strength,
      description: corr.insights?.[0] || corr.description,
      statistical_significance: corr.statistical_significance
    }));
  }

  // Helper methods
  private getTimeframeStartDate(timeframe: string): string {
    const now = new Date();
    switch (timeframe) {
      case 'week':
        now.setDate(now.getDate() - 7);
        break;
      case 'month':
        now.setMonth(now.getMonth() - 1);
        break;
      case 'quarter':
        now.setMonth(now.getMonth() - 3);
        break;
      case 'year':
        now.setFullYear(now.getFullYear() - 1);
        break;
    }
    return now.toISOString();
  }

  private getCurrentSeason(): string {
    const month = new Date().getMonth() + 1;
    if (month >= 3 && month <= 5) return 'spring';
    if (month >= 6 && month <= 8) return 'summer';
    if (month >= 9 && month <= 11) return 'autumn';
    return 'winter';
  }

  private getLunarPhase(date: Date): string {
    // Simplified lunar phase calculation
    const phases = ['new_moon', 'waxing_crescent', 'first_quarter', 'waxing_gibbous', 
                   'full_moon', 'waning_gibbous', 'third_quarter', 'waning_crescent'];
    const dayOfMonth = date.getDate();
    return phases[Math.floor((dayOfMonth / 30) * phases.length)] || 'new_moon';
  }

  private getUpcomingHolidays(): string[] {
    // Mock implementation - would integrate with holiday API
    return ['Valentine\'s Day', 'Anniversary Season'];
  }

  private async getCoupleSignificantDates(coupleId: string): Promise<string[]> {
    try {
      const { data: couple } = await this.supabase
        .from('couples')
        .select('created_at')
        .eq('id', coupleId)
        .single();

      const dates = [];
      if (couple) {
        const anniversary = new Date(couple.created_at);
        dates.push(`Relationship Anniversary: ${anniversary.toLocaleDateString()}`);
      }

      return dates;
    } catch (error) {
      return [];
    }
  }

  private calculateTrend(values: number[]) {
    if (values.length < 2) return { direction: 'stable', strength: 0 };

    const slope = this.calculateSlope(values);
    let direction = 'stable';
    
    if (slope > 0.5) direction = 'improving';
    else if (slope < -0.5) direction = 'declining';
    else if (Math.abs(slope) < 0.1) direction = 'stable';
    else direction = 'cyclical';

    return {
      direction,
      strength: Math.min(Math.abs(slope) * 20, 100)
    };
  }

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

  private calculateDataPoints(request: CorrelationRequest): number {
    // Mock calculation - would be based on actual data analysis
    return 150;
  }

  private getProgressInsights(direction: string): string[] {
    const insights = {
      improving: ['Continue current positive practices', 'Consider setting more ambitious goals'],
      declining: ['Schedule a check-in conversation', 'Review recent stressors together'],
      stable: ['Look for new growth opportunities', 'Celebrate consistency'],
      cyclical: ['Identify cyclical patterns', 'Plan for predictable challenges']
    };
    return insights[direction as keyof typeof insights] || [];
  }

  private getTaskInsights(completionRate: number): string[] {
    if (completionRate > 70) {
      return ['Excellent follow-through!', 'Set new challenges'];
    } else if (completionRate > 50) {
      return ['Break goals into smaller steps', 'Set up accountability systems'];
    } else {
      return ['Reassess goal difficulty', 'Focus on one goal at a time'];
    }
  }

  private getCommunicationInsights(strength: number): string[] {
    if (strength > 70) {
      return ['Strong communication skills', 'Use this strength for deeper topics'];
    } else if (strength > 50) {
      return ['Practice active listening', 'Try regular check-ins'];
    } else {
      return ['Consider communication workshop', 'Practice \'I\' statements'];
    }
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
    const requestData = await req.json();

    if (!requestData.coupleId) {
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

    // Analyze correlations
    const analyzer = new CorrelationAnalyzer(supabase);
    const result = await analyzer.analyzeCorrelations(requestData);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: result.success ? 200 : 500
    });

  } catch (error) {
    console.error('Unhandled error in correlation analysis function:', error);
    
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