// Mood Tracking Integration System
// Correlates emotional analysis with mood tracking data for comprehensive insights

import { supabase } from '../../database';
import type { EmotionalContext, EmotionType } from './emotional-context-engine';

// =====================================================
// Mood Tracking Types
// =====================================================

export interface MoodEntry {
  id: string;
  user_id: string;
  couple_id?: string;
  
  // Mood Data
  mood_score: number; // 1-10 scale
  energy_level: number; // 1-10 scale
  stress_level: number; // 1-10 scale
  anxiety_level: number; // 1-10 scale
  relationship_satisfaction: number; // 1-10 scale
  
  // Emotional State
  primary_emotion: EmotionType;
  secondary_emotions: EmotionType[];
  emotional_intensity: number; // 1-10 scale
  emotional_stability: number; // 1-10 scale
  
  // Context Factors
  sleep_quality?: number; // 1-10 scale
  physical_health?: number; // 1-10 scale
  work_stress?: number; // 1-10 scale
  social_connection?: number; // 1-10 scale
  life_events?: string[];
  
  // Free Text
  notes?: string;
  gratitude_list?: string[];
  challenges_faced?: string[];
  
  // Metadata
  entry_method: 'manual' | 'prompted' | 'auto_detected';
  data_source: 'user_input' | 'message_analysis' | 'behavioral_inference';
  confidence_score: number;
  
  recorded_at: string;
  created_at: string;
}

export interface MoodTrend {
  period: 'daily' | 'weekly' | 'monthly';
  start_date: string;
  end_date: string;
  
  // Trend Analysis
  mood_trend: 'improving' | 'declining' | 'stable' | 'volatile';
  average_mood: number;
  mood_volatility: number;
  stress_trend: 'increasing' | 'decreasing' | 'stable';
  
  // Correlation Analysis
  message_mood_correlation: number; // -1 to 1
  communication_effectiveness_correlation: number;
  relationship_satisfaction_correlation: number;
  
  // Pattern Recognition
  mood_patterns: MoodPattern[];
  trigger_events: TriggerEvent[];
  protective_factors: string[];
  
  // Predictive Insights
  predicted_mood_direction: 'improving' | 'declining' | 'stable';
  risk_factors: string[];
  recommended_interventions: string[];
}

export interface MoodPattern {
  pattern_type: 'daily_cycle' | 'weekly_pattern' | 'seasonal' | 'event_triggered' | 'communication_linked';
  description: string;
  frequency: number; // How often this pattern occurs
  impact_score: number; // 1-10 scale
  confidence: number; // 0-1 scale
  associated_factors: string[];
}

export interface TriggerEvent {
  event_type: string;
  description: string;
  impact_on_mood: number; // -5 to 5 scale
  frequency: number;
  predictability: number; // 0-1 scale
  mitigation_strategies: string[];
}

export interface MoodInsight {
  id: string;
  user_id: string;
  insight_type: 'pattern_recognition' | 'correlation_finding' | 'trend_alert' | 'intervention_suggestion';
  title: string;
  description: string;
  confidence: number;
  actionable: boolean;
  suggested_actions: string[];
  data_sources: string[];
  created_at: string;
}

export interface CommunicationMoodCorrelation {
  correlation_strength: number; // -1 to 1
  correlation_type: 'positive' | 'negative' | 'none';
  patterns_identified: {
    high_mood_communication: string[];
    low_mood_communication: string[];
    mood_improvement_factors: string[];
    mood_decline_factors: string[];
  };
  statistical_significance: number;
  sample_size: number;
}

// =====================================================
// Mood Tracking Integration Class
// =====================================================

export class MoodTrackingIntegration {
  private cache = new Map<string, MoodTrend>();
  private readonly CACHE_DURATION = 1000 * 60 * 60; // 1 hour

  /**
   * Create mood entry from emotional context analysis
   */
  async createMoodEntryFromEmotionalContext(emotionalContext: EmotionalContext): Promise<MoodEntry> {
    try {
      const moodEntry: MoodEntry = {
        id: this.generateMoodEntryId(),
        user_id: emotionalContext.user_id,
        couple_id: emotionalContext.couple_id,
        mood_score: this.mapSentimentToMoodScore(emotionalContext.sentiment_score),
        energy_level: this.calculateEnergyFromIntensity(emotionalContext.emotional_intensity),
        stress_level: this.mapStressFromIndicators(emotionalContext.relationship_stress_indicators),
        anxiety_level: this.calculateAnxietyLevel(emotionalContext),
        relationship_satisfaction: this.calculateRelationshipSatisfaction(emotionalContext),
        primary_emotion: emotionalContext.dominant_emotion,
        secondary_emotions: this.extractSecondaryEmotions(emotionalContext.emotion_breakdown),
        emotional_intensity: emotionalContext.emotional_intensity * 10,
        emotional_stability: this.calculateEmotionalStability(emotionalContext),
        entry_method: 'auto_detected',
        data_source: 'message_analysis',
        confidence_score: emotionalContext.sentiment_confidence,
        recorded_at: emotionalContext.analysis_timestamp,
        created_at: new Date().toISOString()
      };

      // Store mood entry
      await this.storeMoodEntry(moodEntry);

      return moodEntry;
    } catch (error) {
      console.error('Error creating mood entry from emotional context:', error);
      throw error;
    }
  }

  /**
   * Analyze mood trends with communication correlation
   */
  async analyzeMoodTrends(
    userId: string, 
    period: MoodTrend['period'] = 'weekly',
    timeframeDays: number = 30
  ): Promise<MoodTrend> {
    const cacheKey = `mood_trend:${userId}:${period}:${timeframeDays}`;
    
    // Check cache
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey)!;
      // Return cached if less than 1 hour old
      if (Date.now() - new Date(cached.end_date).getTime() < this.CACHE_DURATION) {
        return cached;
      }
    }

    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - timeframeDays);

      // Get mood entries
      const moodEntries = await this.getMoodEntries(userId, startDate, endDate);
      
      // Get emotional contexts for correlation
      const emotionalContexts = await this.getEmotionalContexts(userId, startDate, endDate);

      // Analyze trends
      const moodTrend = await this.calculateMoodTrend(moodEntries, emotionalContexts, period, startDate, endDate);

      // Cache result
      this.cache.set(cacheKey, moodTrend);

      return moodTrend;
    } catch (error) {
      console.error('Error analyzing mood trends:', error);
      throw error;
    }
  }

  /**
   * Correlate communication patterns with mood changes
   */
  async analyzeCommunicationMoodCorrelation(
    coupleId: string,
    timeframeDays: number = 60
  ): Promise<CommunicationMoodCorrelation> {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - timeframeDays);

      // Get all emotional contexts and mood entries for the couple
      const [emotionalContexts, moodEntries] = await Promise.all([
        this.getCoupleEmotionalContexts(coupleId, startDate, endDate),
        this.getCoupleMoodEntries(coupleId, startDate, endDate)
      ]);

      // Analyze correlation
      const correlation = this.calculateCommunicationMoodCorrelation(emotionalContexts, moodEntries);

      return correlation;
    } catch (error) {
      console.error('Error analyzing communication mood correlation:', error);
      throw error;
    }
  }

  /**
   * Generate mood-based insights and recommendations
   */
  async generateMoodInsights(userId: string): Promise<MoodInsight[]> {
    try {
      const insights: MoodInsight[] = [];

      // Get recent mood trend
      const moodTrend = await this.analyzeMoodTrends(userId, 'weekly', 14);

      // Pattern recognition insights
      for (const pattern of moodTrend.mood_patterns) {
        if (pattern.confidence > 0.7 && pattern.impact_score > 6) {
          insights.push({
            id: this.generateInsightId(),
            user_id: userId,
            insight_type: 'pattern_recognition',
            title: `Mood Pattern Detected: ${pattern.pattern_type}`,
            description: pattern.description,
            confidence: pattern.confidence,
            actionable: true,
            suggested_actions: this.generatePatternActions(pattern),
            data_sources: ['mood_tracking', 'communication_analysis'],
            created_at: new Date().toISOString()
          });
        }
      }

      // Correlation insights
      if (Math.abs(moodTrend.message_mood_correlation) > 0.5) {
        const correlationType = moodTrend.message_mood_correlation > 0 ? 'positive' : 'negative';
        insights.push({
          id: this.generateInsightId(),
          user_id: userId,
          insight_type: 'correlation_finding',
          title: `Strong ${correlationType} correlation between communication and mood`,
          description: `Your communication patterns show a ${Math.abs(moodTrend.message_mood_correlation * 100).toFixed(0)}% correlation with your mood changes.`,
          confidence: Math.abs(moodTrend.message_mood_correlation),
          actionable: true,
          suggested_actions: this.generateCorrelationActions(correlationType),
          data_sources: ['mood_tracking', 'message_analysis'],
          created_at: new Date().toISOString()
        });
      }

      // Trend alerts
      if (moodTrend.mood_trend === 'declining' && moodTrend.average_mood < 5) {
        insights.push({
          id: this.generateInsightId(),
          user_id: userId,
          insight_type: 'trend_alert',
          title: 'Declining Mood Trend Detected',
          description: 'Your mood has been declining over the past week. This may be worth addressing.',
          confidence: 0.8,
          actionable: true,
          suggested_actions: [
            'Schedule time for self-care activities',
            'Reach out to your support system',
            'Consider speaking with your coach or counselor',
            'Focus on positive communication with your partner'
          ],
          data_sources: ['mood_tracking'],
          created_at: new Date().toISOString()
        });
      }

      return insights;
    } catch (error) {
      console.error('Error generating mood insights:', error);
      throw error;
    }
  }

  /**
   * Get mood entries for a specific time period
   */
  async getMoodEntriesForPeriod(
    userId: string,
    startDate: Date,
    endDate: Date,
    includeAutoDetected: boolean = true
  ): Promise<MoodEntry[]> {
    try {
      let query = supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', userId)
        .gte('recorded_at', startDate.toISOString())
        .lte('recorded_at', endDate.toISOString())
        .order('recorded_at', { ascending: true });

      if (!includeAutoDetected) {
        query = query.neq('entry_method', 'auto_detected');
      }

      const { data, error } = await query;
      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error('Error getting mood entries for period:', error);
      throw error;
    }
  }

  // =====================================================
  // Private Helper Methods
  // =====================================================

  private mapSentimentToMoodScore(sentimentScore: number): number {
    // Map sentiment score (-1 to 1) to mood score (1 to 10)
    return Math.round(((sentimentScore + 1) / 2) * 9 + 1);
  }

  private calculateEnergyFromIntensity(intensity: number): number {
    // High intensity could indicate high energy (positive) or high stress (negative)
    // For now, map directly but this could be more sophisticated
    return Math.round(intensity * 10);
  }

  private mapStressFromIndicators(stressIndicators: string[]): number {
    // More stress indicators = higher stress level
    const baseStress = Math.min(stressIndicators.length * 2, 8);
    return Math.max(baseStress, 2); // Minimum stress level of 2
  }

  private calculateAnxietyLevel(context: EmotionalContext): number {
    let anxiety = 3; // Base level
    
    if (context.dominant_emotion === 'anxiety' || context.dominant_emotion === 'fear') {
      anxiety += 4;
    }
    
    if (context.escalation_risk_score > 0.6) {
      anxiety += 2;
    }
    
    if (context.crisis_indicators.length > 0) {
      anxiety += 3;
    }
    
    return Math.min(anxiety, 10);
  }

  private calculateRelationshipSatisfaction(context: EmotionalContext): number {
    let satisfaction = 5; // Neutral
    
    // Positive emotions increase satisfaction
    if (['joy', 'love', 'gratitude', 'contentment'].includes(context.dominant_emotion)) {
      satisfaction += 3;
    }
    
    // Negative emotions decrease satisfaction
    if (['anger', 'sadness', 'frustration', 'disappointment'].includes(context.dominant_emotion)) {
      satisfaction -= 3;
    }
    
    // Communication patterns affect satisfaction
    if (['supportive', 'empathetic'].includes(context.communication_pattern)) {
      satisfaction += 2;
    } else if (['contemptuous', 'critical', 'stonewalling'].includes(context.communication_pattern)) {
      satisfaction -= 3;
    }
    
    // Stress indicators reduce satisfaction
    satisfaction -= Math.min(context.relationship_stress_indicators.length, 3);
    
    return Math.max(1, Math.min(satisfaction, 10));
  }

  private extractSecondaryEmotions(emotionBreakdown: any): EmotionType[] {
    // This would be more sophisticated in a real implementation
    return [];
  }

  private calculateEmotionalStability(context: EmotionalContext): number {
    let stability = 7; // Base stability
    
    // High intensity reduces stability
    if (context.emotional_intensity > 0.8) {
      stability -= 3;
    }
    
    // Mixed emotions reduce stability
    if (context.emotion_breakdown.mixed_emotions) {
      stability -= 2;
    }
    
    // High escalation risk reduces stability
    if (context.escalation_risk_score > 0.6) {
      stability -= 2;
    }
    
    return Math.max(1, Math.min(stability, 10));
  }

  private async calculateMoodTrend(
    moodEntries: MoodEntry[],
    emotionalContexts: EmotionalContext[],
    period: MoodTrend['period'],
    startDate: Date,
    endDate: Date
  ): Promise<MoodTrend> {
    if (moodEntries.length === 0) {
      return this.createEmptyMoodTrend(period, startDate, endDate);
    }

    const averageMood = moodEntries.reduce((sum, entry) => sum + entry.mood_score, 0) / moodEntries.length;
    const moodValues = moodEntries.map(entry => entry.mood_score);
    const moodVolatility = this.calculateVariance(moodValues);
    const moodTrendDirection = this.calculateTrendDirection(moodValues);

    // Calculate correlations
    const messageMoodCorrelation = this.calculateMessageMoodCorrelation(moodEntries, emotionalContexts);
    const communicationEffectiveness = this.calculateCommunicationEffectivenessCorrelation(moodEntries, emotionalContexts);
    const relationshipSatisfactionCorrelation = this.calculateRelationshipSatisfactionCorrelation(moodEntries);

    // Detect patterns
    const moodPatterns = this.detectMoodPatterns(moodEntries, emotionalContexts);
    const triggerEvents = this.identifyTriggerEvents(moodEntries, emotionalContexts);
    const protectiveFactors = this.identifyProtectiveFactors(moodEntries, emotionalContexts);

    // Generate predictions and recommendations
    const predictedDirection = this.predictMoodDirection(moodValues);
    const riskFactors = this.identifyRiskFactors(moodEntries, emotionalContexts);
    const recommendedInterventions = this.generateInterventionRecommendations(moodEntries, emotionalContexts);

    return {
      period,
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
      mood_trend: moodTrendDirection,
      average_mood: averageMood,
      mood_volatility: moodVolatility,
      stress_trend: this.calculateStressTrend(moodEntries),
      message_mood_correlation: messageMoodCorrelation,
      communication_effectiveness_correlation: communicationEffectiveness,
      relationship_satisfaction_correlation: relationshipSatisfactionCorrelation,
      mood_patterns: moodPatterns,
      trigger_events: triggerEvents,
      protective_factors: protectiveFactors,
      predicted_mood_direction: predictedDirection,
      risk_factors: riskFactors,
      recommended_interventions: recommendedInterventions
    };
  }

  private createEmptyMoodTrend(period: MoodTrend['period'], startDate: Date, endDate: Date): MoodTrend {
    return {
      period,
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
      mood_trend: 'stable',
      average_mood: 5,
      mood_volatility: 0,
      stress_trend: 'stable',
      message_mood_correlation: 0,
      communication_effectiveness_correlation: 0,
      relationship_satisfaction_correlation: 0,
      mood_patterns: [],
      trigger_events: [],
      protective_factors: [],
      predicted_mood_direction: 'stable',
      risk_factors: [],
      recommended_interventions: []
    };
  }

  private calculateVariance(values: number[]): number {
    if (values.length === 0) return 0;
    
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    return squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
  }

  private calculateTrendDirection(values: number[]): MoodTrend['mood_trend'] {
    if (values.length < 3) return 'stable';
    
    const variance = this.calculateVariance(values);
    if (variance > 4) return 'volatile';
    
    const slope = this.calculateSlope(values);
    
    if (slope > 0.2) return 'improving';
    if (slope < -0.2) return 'declining';
    return 'stable';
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

  private calculateMessageMoodCorrelation(moodEntries: MoodEntry[], emotionalContexts: EmotionalContext[]): number {
    if (moodEntries.length === 0 || emotionalContexts.length === 0) return 0;
    
    // Simple correlation calculation - would be more sophisticated in reality
    const moodScores = moodEntries.map(entry => entry.mood_score);
    const sentimentScores = emotionalContexts.map(ctx => (ctx.sentiment_score + 1) * 5); // Convert to 0-10 scale
    
    return this.calculateCorrelation(moodScores, sentimentScores);
  }

  private calculateCommunicationEffectivenessCorrelation(moodEntries: MoodEntry[], emotionalContexts: EmotionalContext[]): number {
    // Calculate correlation between mood and communication effectiveness
    return 0; // Placeholder
  }

  private calculateRelationshipSatisfactionCorrelation(moodEntries: MoodEntry[]): number {
    const moodScores = moodEntries.map(entry => entry.mood_score);
    const satisfactionScores = moodEntries.map(entry => entry.relationship_satisfaction);
    
    return this.calculateCorrelation(moodScores, satisfactionScores);
  }

  private calculateCorrelation(x: number[], y: number[]): number {
    if (x.length !== y.length || x.length === 0) return 0;
    
    const n = x.length;
    const sumX = x.reduce((sum, val) => sum + val, 0);
    const sumY = y.reduce((sum, val) => sum + val, 0);
    const sumXY = x.reduce((sum, val, i) => sum + (val * y[i]), 0);
    const sumXX = x.reduce((sum, val) => sum + (val * val), 0);
    const sumYY = y.reduce((sum, val) => sum + (val * val), 0);
    
    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY));
    
    return denominator === 0 ? 0 : numerator / denominator;
  }

  private calculateStressTrend(moodEntries: MoodEntry[]): 'increasing' | 'decreasing' | 'stable' {
    if (moodEntries.length < 3) return 'stable';
    
    const stressLevels = moodEntries.map(entry => entry.stress_level);
    const slope = this.calculateSlope(stressLevels);
    
    if (slope > 0.2) return 'increasing';
    if (slope < -0.2) return 'decreasing';
    return 'stable';
  }

  private detectMoodPatterns(moodEntries: MoodEntry[], emotionalContexts: EmotionalContext[]): MoodPattern[] {
    const patterns: MoodPattern[] = [];
    
    // Daily cycle pattern detection
    const dailyPattern = this.detectDailyPattern(moodEntries);
    if (dailyPattern) patterns.push(dailyPattern);
    
    // Communication-linked patterns
    const communicationPattern = this.detectCommunicationPattern(moodEntries, emotionalContexts);
    if (communicationPattern) patterns.push(communicationPattern);
    
    return patterns;
  }

  private detectDailyPattern(moodEntries: MoodEntry[]): MoodPattern | null {
    // Placeholder for daily pattern detection
    return null;
  }

  private detectCommunicationPattern(moodEntries: MoodEntry[], emotionalContexts: EmotionalContext[]): MoodPattern | null {
    // Analyze if mood changes correlate with communication patterns
    return null;
  }

  private identifyTriggerEvents(moodEntries: MoodEntry[], emotionalContexts: EmotionalContext[]): TriggerEvent[] {
    // Identify events that trigger mood changes
    return [];
  }

  private identifyProtectiveFactors(moodEntries: MoodEntry[], emotionalContexts: EmotionalContext[]): string[] {
    // Identify factors that protect against mood decline
    return [];
  }

  private predictMoodDirection(moodValues: number[]): 'improving' | 'declining' | 'stable' {
    if (moodValues.length < 3) return 'stable';
    
    const recentTrend = this.calculateSlope(moodValues.slice(-5));
    
    if (recentTrend > 0.1) return 'improving';
    if (recentTrend < -0.1) return 'declining';
    return 'stable';
  }

  private identifyRiskFactors(moodEntries: MoodEntry[], emotionalContexts: EmotionalContext[]): string[] {
    const riskFactors = [];
    
    // Check for declining mood
    const recentMoods = moodEntries.slice(-7).map(entry => entry.mood_score);
    if (this.calculateSlope(recentMoods) < -0.2) {
      riskFactors.push('Declining mood trend');
    }
    
    // Check for high stress
    const avgStress = moodEntries.slice(-7).reduce((sum, entry) => sum + entry.stress_level, 0) / 7;
    if (avgStress > 7) {
      riskFactors.push('High stress levels');
    }
    
    // Check for relationship dissatisfaction
    const avgSatisfaction = moodEntries.slice(-7).reduce((sum, entry) => sum + entry.relationship_satisfaction, 0) / 7;
    if (avgSatisfaction < 4) {
      riskFactors.push('Low relationship satisfaction');
    }
    
    return riskFactors;
  }

  private generateInterventionRecommendations(moodEntries: MoodEntry[], emotionalContexts: EmotionalContext[]): string[] {
    const recommendations = [];
    
    const avgMood = moodEntries.slice(-7).reduce((sum, entry) => sum + entry.mood_score, 0) / 7;
    
    if (avgMood < 5) {
      recommendations.push('Consider scheduling activities that bring you joy');
      recommendations.push('Practice daily mindfulness or meditation');
      recommendations.push('Ensure adequate sleep and physical activity');
    }
    
    const avgStress = moodEntries.slice(-7).reduce((sum, entry) => sum + entry.stress_level, 0) / 7;
    
    if (avgStress > 7) {
      recommendations.push('Implement stress management techniques');
      recommendations.push('Consider speaking with a counselor about stress');
      recommendations.push('Review current stressors and coping strategies');
    }
    
    return recommendations;
  }

  private calculateCommunicationMoodCorrelation(
    emotionalContexts: EmotionalContext[], 
    moodEntries: MoodEntry[]
  ): CommunicationMoodCorrelation {
    // Calculate correlation between communication patterns and mood
    const correlationStrength = 0; // Placeholder
    
    return {
      correlation_strength: correlationStrength,
      correlation_type: 'none',
      patterns_identified: {
        high_mood_communication: [],
        low_mood_communication: [],
        mood_improvement_factors: [],
        mood_decline_factors: []
      },
      statistical_significance: 0,
      sample_size: emotionalContexts.length
    };
  }

  private generatePatternActions(pattern: MoodPattern): string[] {
    const actions = [];
    
    switch (pattern.pattern_type) {
      case 'daily_cycle':
        actions.push('Plan important conversations during your high-mood periods');
        actions.push('Develop routines to support consistent mood');
        break;
      case 'communication_linked':
        actions.push('Practice positive communication techniques');
        actions.push('Take breaks during difficult conversations');
        break;
      case 'event_triggered':
        actions.push('Develop coping strategies for trigger events');
        actions.push('Create support plans for challenging situations');
        break;
    }
    
    return actions;
  }

  private generateCorrelationActions(correlationType: 'positive' | 'negative'): string[] {
    if (correlationType === 'positive') {
      return [
        'Continue practicing positive communication',
        'Notice and celebrate good communication moments',
        'Build on what\'s working in your conversations'
      ];
    } else {
      return [
        'Focus on improving communication patterns',
        'Consider communication skills training',
        'Practice active listening and empathy',
        'Take breaks during difficult conversations'
      ];
    }
  }

  // Database operations
  private async storeMoodEntry(moodEntry: MoodEntry): Promise<void> {
    const { error } = await supabase
      .from('mood_entries')
      .insert(moodEntry);

    if (error) {
      console.error('Error storing mood entry:', error);
      // Don't throw - mood tracking should be non-blocking
    }
  }

  private async getMoodEntries(userId: string, startDate: Date, endDate: Date): Promise<MoodEntry[]> {
    const { data, error } = await supabase
      .from('mood_entries')
      .select('*')
      .eq('user_id', userId)
      .gte('recorded_at', startDate.toISOString())
      .lte('recorded_at', endDate.toISOString())
      .order('recorded_at', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  private async getEmotionalContexts(userId: string, startDate: Date, endDate: Date): Promise<EmotionalContext[]> {
    const { data, error } = await supabase
      .from('emotional_contexts')
      .select('*')
      .eq('user_id', userId)
      .gte('analysis_timestamp', startDate.toISOString())
      .lte('analysis_timestamp', endDate.toISOString())
      .order('analysis_timestamp', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  private async getCoupleEmotionalContexts(coupleId: string, startDate: Date, endDate: Date): Promise<EmotionalContext[]> {
    const { data, error } = await supabase
      .from('emotional_contexts')
      .select('*')
      .eq('couple_id', coupleId)
      .gte('analysis_timestamp', startDate.toISOString())
      .lte('analysis_timestamp', endDate.toISOString())
      .order('analysis_timestamp', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  private async getCoupleMoodEntries(coupleId: string, startDate: Date, endDate: Date): Promise<MoodEntry[]> {
    const { data, error } = await supabase
      .from('mood_entries')
      .select('*')
      .eq('couple_id', coupleId)
      .gte('recorded_at', startDate.toISOString())
      .lte('recorded_at', endDate.toISOString())
      .order('recorded_at', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  // ID generation
  private generateMoodEntryId(): string {
    return `mood_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateInsightId(): string {
    return `insight_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// =====================================================
// Export singleton instance
// =====================================================

export const moodTrackingIntegration = new MoodTrackingIntegration();
export default moodTrackingIntegration;