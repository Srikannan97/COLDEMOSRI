// =====================================================
// Advanced Progress Analytics Engine
// Phase 4 Implementation
// =====================================================

import { supabase } from '../supabase';
import {
  ProgressDomainTracking,
  ProgressSpiritualInsights,
  ProgressBehavioralChanges,
  ProgressCommunicationMetrics,
  RelationshipHealthScore,
  RelationshipMilestone,
  ProgressTrendAnalysis,
  ProgressAnalyticsResponse,
  MilestoneCreationResponse,
  PredictiveAnalyticsResponse,
  ProgressChartData,
  HealthScoreRadarData
} from './types';

export class ProgressAnalyticsEngine {
  /**
   * Calculate comprehensive relationship health score
   */
  async calculateHealthScore(coupleId: string): Promise<RelationshipHealthScore | null> {
    try {
      const { data, error } = await supabase
        .rpc('calculate_relationship_health_score', {
          p_couple_id: coupleId
        });

      if (error) {
        console.error('Error calculating health score:', error);
        return null;
      }

      // Get the latest health score record
      const { data: healthScore } = await supabase
        .from('relationship_health_scores')
        .select('*')
        .eq('couple_id', coupleId)
        .order('score_date', { ascending: false })
        .limit(1)
        .single();

      return healthScore;
    } catch (error) {
      console.error('Error in calculateHealthScore:', error);
      return null;
    }
  }

  /**
   * Get comprehensive progress analytics for a couple
   */
  async getProgressAnalytics(coupleId: string, timeRange: string = '30 days'): Promise<ProgressAnalyticsResponse | null> {
    try {
      // Get overview data
      const { data: overview } = await supabase
        .from('progress_overview')
        .select('*')
        .eq('couple_id', coupleId)
        .single();

      // Get latest health score
      const { data: healthScore } = await supabase
        .from('relationship_health_scores')
        .select('*')
        .eq('couple_id', coupleId)
        .order('score_date', { ascending: false })
        .limit(1)
        .single();

      // Get recent milestones
      const { data: milestones } = await supabase
        .from('relationship_milestones')
        .select('*')
        .eq('couple_id', coupleId)
        .gte('achievement_date', new Date(Date.now() - this.parseTimeRange(timeRange)).toISOString())
        .order('achievement_date', { ascending: false });

      // Get risk alerts
      const { data: riskAlerts } = await supabase
        .from('relationship_risk_monitoring')
        .select('*')
        .eq('couple_id', coupleId)
        .is('resolution_date', null)
        .order('risk_detected_date', { ascending: false });

      // Get trend analysis
      const { data: trendAnalysis } = await supabase
        .from('progress_trend_analysis')
        .select('*')
        .eq('couple_id', coupleId)
        .gte('analysis_date', new Date(Date.now() - this.parseTimeRange(timeRange)).toISOString())
        .order('analysis_date', { ascending: false });

      // Get benchmarking data
      const { data: benchmarking } = await supabase
        .from('relationship_benchmarking')
        .select('*')
        .eq('couple_id', coupleId)
        .gte('benchmark_date', new Date(Date.now() - this.parseTimeRange(timeRange)).toISOString())
        .order('benchmark_date', { ascending: false });

      return {
        overview: overview || {} as any,
        health_score: healthScore || {} as any,
        recent_milestones: milestones || [],
        risk_alerts: riskAlerts || [],
        trend_analysis: trendAnalysis || [],
        benchmarking: benchmarking || []
      };
    } catch (error) {
      console.error('Error getting progress analytics:', error);
      return null;
    }
  }

  /**
   * Record domain progress measurement
   */
  async recordDomainProgress(data: Partial<ProgressDomainTracking>): Promise<ProgressDomainTracking | null> {
    try {
      const { data: result, error } = await supabase
        .from('progress_domain_tracking')
        .insert([data])
        .select()
        .single();

      if (error) {
        console.error('Error recording domain progress:', error);
        return null;
      }

      // Trigger milestone detection
      await this.detectMilestones(data.couple_id!);

      return result;
    } catch (error) {
      console.error('Error in recordDomainProgress:', error);
      return null;
    }
  }

  /**
   * Record spiritual insights progress
   */
  async recordSpiritualProgress(data: Partial<ProgressSpiritualInsights>): Promise<ProgressSpiritualInsights | null> {
    try {
      const { data: result, error } = await supabase
        .from('progress_spiritual_insights')
        .insert([data])
        .select()
        .single();

      if (error) {
        console.error('Error recording spiritual progress:', error);
        return null;
      }

      return result;
    } catch (error) {
      console.error('Error in recordSpiritualProgress:', error);
      return null;
    }
  }

  /**
   * Record behavioral changes
   */
  async recordBehavioralChange(data: Partial<ProgressBehavioralChanges>): Promise<ProgressBehavioralChanges | null> {
    try {
      const { data: result, error } = await supabase
        .from('progress_behavioral_changes')
        .insert([data])
        .select()
        .single();

      if (error) {
        console.error('Error recording behavioral change:', error);
        return null;
      }

      return result;
    } catch (error) {
      console.error('Error in recordBehavioralChange:', error);
      return null;
    }
  }

  /**
   * Record communication metrics
   */
  async recordCommunicationMetrics(data: Partial<ProgressCommunicationMetrics>): Promise<ProgressCommunicationMetrics | null> {
    try {
      const { data: result, error } = await supabase
        .from('progress_communication_metrics')
        .insert([data])
        .select()
        .single();

      if (error) {
        console.error('Error recording communication metrics:', error);
        return null;
      }

      return result;
    } catch (error) {
      console.error('Error in recordCommunicationMetrics:', error);
      return null;
    }
  }

  /**
   * Detect and create milestones automatically
   */
  async detectMilestones(coupleId: string): Promise<void> {
    try {
      await supabase.rpc('detect_relationship_milestones', {
        p_couple_id: coupleId
      });
    } catch (error) {
      console.error('Error detecting milestones:', error);
    }
  }

  /**
   * Create a custom milestone
   */
  async createMilestone(data: Partial<RelationshipMilestone>): Promise<MilestoneCreationResponse | null> {
    try {
      // Create the milestone
      const { data: milestone, error } = await supabase
        .from('relationship_milestones')
        .insert([data])
        .select()
        .single();

      if (error) {
        console.error('Error creating milestone:', error);
        return null;
      }

      // Generate celebration suggestions based on couple preferences
      const celebrationSuggestions = await this.generateCelebrationSuggestions(
        data.couple_id!,
        data.milestone_category!
      );

      // Generate personalized message
      const personalizedMessage = this.generatePersonalizedMessage(milestone);

      return {
        milestone,
        celebration_suggestions: celebrationSuggestions,
        personalized_message: personalizedMessage,
        sharing_options: {
          visibility_levels: ['private', 'coach_only', 'community', 'public'],
          platforms: ['couples_community', 'social_media', 'family_friends']
        }
      };
    } catch (error) {
      console.error('Error in createMilestone:', error);
      return null;
    }
  }

  /**
   * Get predictive analytics for relationship trajectory
   */
  async getPredictiveAnalytics(coupleId: string): Promise<PredictiveAnalyticsResponse | null> {
    try {
      // Get recent progress data for analysis
      const recentData = await this.getRecentProgressData(coupleId);
      
      // Calculate trend and trajectory
      const sixMonthPrediction = this.calculateTrajectoryPrediction(recentData, 6);
      const twelveMonthPrediction = this.calculateTrajectoryPrediction(recentData, 12);

      // Generate recommendations
      const recommendations = await this.generateRecommendations(coupleId, recentData);

      return {
        predictions: {
          six_month: sixMonthPrediction,
          twelve_month: twelveMonthPrediction
        },
        recommendations
      };
    } catch (error) {
      console.error('Error getting predictive analytics:', error);
      return null;
    }
  }

  /**
   * Generate chart data for progress visualization
   */
  async getProgressChartData(coupleId: string, timeRange: string = '90 days'): Promise<ProgressChartData | null> {
    try {
      const { data: progressData } = await supabase
        .from('progress_domain_tracking')
        .select('domain, current_score, measurement_date')
        .eq('couple_id', coupleId)
        .gte('measurement_date', new Date(Date.now() - this.parseTimeRange(timeRange)).toISOString())
        .order('measurement_date', { ascending: true });

      if (!progressData || progressData.length === 0) {
        return null;
      }

      // Group data by domain
      const domainGroups = this.groupByDomain(progressData);
      
      // Create chart datasets
      const datasets = Object.keys(domainGroups).map((domain, index) => ({
        label: this.formatDomainLabel(domain),
        data: domainGroups[domain].map(d => d.current_score),
        borderColor: this.getChartColor(index),
        backgroundColor: this.getChartColor(index, 0.1),
        tension: 0.4,
        fill: false
      }));

      // Extract unique dates for labels
      const labels = [...new Set(progressData.map(d => 
        new Date(d.measurement_date).toLocaleDateString()
      ))].sort();

      return {
        labels,
        datasets
      };
    } catch (error) {
      console.error('Error getting chart data:', error);
      return null;
    }
  }

  /**
   * Generate health score radar chart data
   */
  async getHealthScoreRadarData(coupleId: string): Promise<HealthScoreRadarData | null> {
    try {
      const { data: healthScore } = await supabase
        .from('relationship_health_scores')
        .select('*')
        .eq('couple_id', coupleId)
        .order('score_date', { ascending: false })
        .limit(1)
        .single();

      if (!healthScore) {
        return null;
      }

      return {
        labels: [
          'Psychological Health',
          'Spiritual Alignment', 
          'Behavioral Consistency',
          'Communication Effectiveness',
          'Growth Trajectory'
        ],
        datasets: [{
          label: 'Current Health Score',
          data: [
            healthScore.psychological_health_score,
            healthScore.spiritual_alignment_score,
            healthScore.behavioral_consistency_score,
            healthScore.communication_effectiveness_score,
            healthScore.growth_trajectory_score
          ],
          borderColor: '#8B5CF6',
          backgroundColor: 'rgba(139, 92, 246, 0.2)',
          pointBackgroundColor: '#8B5CF6',
          pointBorderColor: '#FFFFFF',
          pointHoverBackgroundColor: '#FFFFFF',
          pointHoverBorderColor: '#8B5CF6'
        }]
      };
    } catch (error) {
      console.error('Error getting radar chart data:', error);
      return null;
    }
  }

  /**
   * Monitor relationship risks and send alerts
   */
  async monitorRelationshipRisks(coupleId: string): Promise<void> {
    try {
      // Get recent health scores
      const { data: recentScores } = await supabase
        .from('relationship_health_scores')
        .select('*')
        .eq('couple_id', coupleId)
        .order('score_date', { ascending: false })
        .limit(5);

      if (!recentScores || recentScores.length < 2) {
        return;
      }

      // Analyze trends and risk factors
      const riskAnalysis = this.analyzeRiskFactors(recentScores);

      // Create risk monitoring record if risks detected
      if (riskAnalysis.riskLevel !== 'low') {
        await supabase
          .from('relationship_risk_monitoring')
          .insert([{
            couple_id: coupleId,
            risk_category: riskAnalysis.category,
            risk_level: riskAnalysis.riskLevel,
            risk_score: riskAnalysis.score,
            risk_indicators: riskAnalysis.indicators,
            trigger_events: riskAnalysis.triggers,
            mitigation_strategies: riskAnalysis.mitigationStrategies,
            intervention_recommended: riskAnalysis.interventionRecommended,
            intervention_urgency: riskAnalysis.interventionUrgency
          }]);
      }
    } catch (error) {
      console.error('Error monitoring relationship risks:', error);
    }
  }

  // Private helper methods

  private parseTimeRange(timeRange: string): number {
    const timeMap: { [key: string]: number } = {
      '7 days': 7 * 24 * 60 * 60 * 1000,
      '30 days': 30 * 24 * 60 * 60 * 1000,
      '90 days': 90 * 24 * 60 * 60 * 1000,
      '1 year': 365 * 24 * 60 * 60 * 1000
    };

    return timeMap[timeRange] || timeMap['30 days'];
  }

  private async generateCelebrationSuggestions(coupleId: string, category: string): Promise<string[]> {
    // Get couple preferences and cultural context
    const suggestions: { [key: string]: string[] } = {
      communication: [
        'Plan a special dinner to celebrate your improved communication',
        'Write appreciation letters to each other',
        'Book a couples spa day',
        'Take a communication workshop together'
      ],
      trust: [
        'Renew your commitment with a private ceremony',
        'Plan a trust-building adventure activity',
        'Create a photo album of your journey together',
        'Have a meaningful conversation about your future'
      ],
      intimacy: [
        'Plan a romantic weekend getaway',
        'Take a dance class together',
        'Create a couple\'s bucket list',
        'Have a technology-free day together'
      ],
      default: [
        'Celebrate with a special date night',
        'Share your achievement with close friends',
        'Treat yourselves to something meaningful',
        'Plan a future goal together'
      ]
    };

    return suggestions[category] || suggestions.default;
  }

  private generatePersonalizedMessage(milestone: RelationshipMilestone): string {
    const templates = {
      minor: `Congratulations on your progress in ${milestone.milestone_category}! Every step forward matters in your relationship journey.`,
      moderate: `Amazing work on achieving significant improvement in ${milestone.milestone_category}! Your dedication to growth is inspiring.`,
      major: `What an incredible milestone! Your major breakthrough in ${milestone.milestone_category} shows the strength of your commitment to each other.`,
      transformational: `This is truly transformational! Your remarkable progress in ${milestone.milestone_category} marks a new chapter in your relationship journey.`
    };

    return templates[milestone.significance_level] || templates.minor;
  }

  private async getRecentProgressData(coupleId: string): Promise<any> {
    const { data } = await supabase
      .from('progress_domain_tracking')
      .select('*')
      .eq('couple_id', coupleId)
      .gte('measurement_date', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString())
      .order('measurement_date', { ascending: true });

    return data || [];
  }

  private calculateTrajectoryPrediction(data: any[], months: number) {
    // Simple linear regression for trajectory prediction
    if (data.length < 2) {
      return {
        overall_score: 0,
        confidence: 0,
        key_factors: []
      };
    }

    const scores = data.map(d => d.current_score);
    const trend = this.calculateTrend(scores);
    const currentAvg = scores.slice(-5).reduce((a, b) => a + b, 0) / Math.min(5, scores.length);
    
    const prediction = Math.max(0, Math.min(100, currentAvg + (trend * months)));
    const confidence = Math.max(0.1, 1 - (Math.abs(trend) * 0.1)); // Lower confidence for volatile trends

    return {
      overall_score: Math.round(prediction * 100) / 100,
      confidence: Math.round(confidence * 100) / 100,
      key_factors: this.identifyKeyFactors(data)
    };
  }

  private calculateTrend(scores: number[]): number {
    if (scores.length < 2) return 0;
    
    let sum = 0;
    for (let i = 1; i < scores.length; i++) {
      sum += scores[i] - scores[i - 1];
    }
    
    return sum / (scores.length - 1);
  }

  private identifyKeyFactors(data: any[]): string[] {
    // Identify domains with highest improvement
    const domainImprovements: { [key: string]: number } = {};
    
    data.forEach(record => {
      if (record.improvement_percentage > 0) {
        domainImprovements[record.domain] = (domainImprovements[record.domain] || 0) + record.improvement_percentage;
      }
    });

    return Object.entries(domainImprovements)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([domain]) => domain);
  }

  private async generateRecommendations(coupleId: string, data: any[]) {
    // Analyze areas needing focus
    const domainScores: { [key: string]: number[] } = {};
    
    data.forEach(record => {
      if (!domainScores[record.domain]) {
        domainScores[record.domain] = [];
      }
      domainScores[record.domain].push(record.current_score);
    });

    const focusAreas = Object.entries(domainScores)
      .map(([domain, scores]) => ({
        domain,
        avgScore: scores.reduce((a, b) => a + b, 0) / scores.length
      }))
      .sort((a, b) => a.avgScore - b.avgScore)
      .slice(0, 3)
      .map(item => item.domain);

    return {
      focus_areas: focusAreas,
      intervention_suggestions: this.generateInterventionSuggestions(focusAreas),
      coaching_priorities: this.generateCoachingPriorities(focusAreas)
    };
  }

  private generateInterventionSuggestions(focusAreas: string[]): string[] {
    const suggestions: { [key: string]: string } = {
      communication: 'Schedule regular check-ins and practice active listening',
      trust: 'Work on transparency and reliability in daily interactions',
      conflict: 'Learn conflict resolution techniques and practice de-escalation',
      intimacy: 'Prioritize quality time and physical affection',
      time: 'Create shared schedules and prioritize couple time'
    };

    return focusAreas.map(area => suggestions[area] || `Focus on improving ${area}`);
  }

  private generateCoachingPriorities(focusAreas: string[]): string[] {
    return focusAreas.map(area => `Provide targeted coaching for ${area} improvement`);
  }

  private groupByDomain(data: any[]): { [key: string]: any[] } {
    return data.reduce((groups, item) => {
      const domain = item.domain;
      if (!groups[domain]) {
        groups[domain] = [];
      }
      groups[domain].push(item);
      return groups;
    }, {});
  }

  private formatDomainLabel(domain: string): string {
    return domain.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  private getChartColor(index: number, opacity: number = 1): string {
    const colors = [
      `rgba(139, 92, 246, ${opacity})`, // Purple
      `rgba(59, 130, 246, ${opacity})`, // Blue
      `rgba(16, 185, 129, ${opacity})`, // Green
      `rgba(245, 158, 11, ${opacity})`, // Yellow
      `rgba(239, 68, 68, ${opacity})`,  // Red
      `rgba(168, 85, 247, ${opacity})`, // Violet
      `rgba(14, 165, 233, ${opacity})`, // Sky
      `rgba(34, 197, 94, ${opacity})`   // Emerald
    ];

    return colors[index % colors.length];
  }

  private analyzeRiskFactors(scores: RelationshipHealthScore[]): any {
    const latestScore = scores[0];
    const previousScore = scores[1];
    
    const decline = previousScore ? latestScore.overall_health_score - previousScore.overall_health_score : 0;
    
    let riskLevel = 'low';
    let interventionRecommended = false;
    let interventionUrgency = 'low';
    
    if (decline < -10) {
      riskLevel = 'high';
      interventionRecommended = true;
      interventionUrgency = 'high';
    } else if (decline < -5) {
      riskLevel = 'moderate';
      interventionRecommended = true;
      interventionUrgency = 'medium';
    } else if (latestScore.overall_health_score < 50) {
      riskLevel = 'moderate';
      interventionRecommended = true;
      interventionUrgency = 'medium';
    }

    return {
      category: 'overall_decline',
      riskLevel,
      score: Math.abs(decline),
      indicators: [`Score declined by ${Math.abs(decline).toFixed(1)} points`],
      triggers: ['Recent measurements show declining trend'],
      mitigationStrategies: ['Increase coaching frequency', 'Focus on identified weak areas'],
      interventionRecommended,
      interventionUrgency
    };
  }
}