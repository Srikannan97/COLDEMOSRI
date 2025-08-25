// AI-powered emotional context recognition engine
// Provides real-time sentiment analysis, emotional intensity detection, and crisis detection

import { supabase } from '../../database';
import type { PartnerMessage } from '../../../types/database';

// =====================================================
// Core Types for Emotional Context Engine
// =====================================================

export interface EmotionalContext {
  id: string;
  message_id: string;
  couple_id: string;
  user_id: string;
  
  // Sentiment Analysis
  sentiment_score: number; // -1 to 1 (negative to positive)
  sentiment_confidence: number; // 0 to 1
  emotional_intensity: number; // 0 to 1
  dominant_emotion: EmotionType;
  emotion_breakdown: EmotionBreakdown;
  
  // Relationship Context
  relationship_stress_indicators: string[];
  communication_pattern: CommunicationPattern;
  escalation_risk_score: number; // 0 to 1
  
  // Crisis Detection
  crisis_indicators: CrisisIndicator[];
  intervention_priority: 'none' | 'low' | 'medium' | 'high' | 'critical';
  emergency_keywords_detected: string[];
  
  // AI Coach Assistance
  coach_alert_triggered: boolean;
  suggested_coach_response: string;
  suggested_partner_response: string;
  de_escalation_suggestions: string[];
  cooling_off_recommended: boolean;
  
  // Metadata
  analysis_timestamp: string;
  ai_model_version: string;
  confidence_threshold_met: boolean;
  requires_human_review: boolean;
}

export type EmotionType = 
  | 'joy' | 'sadness' | 'anger' | 'fear' | 'disgust' | 'surprise'
  | 'love' | 'trust' | 'anticipation' | 'disappointment' | 'frustration'
  | 'anxiety' | 'contentment' | 'confusion' | 'hurt' | 'loneliness'
  | 'gratitude' | 'hope' | 'guilt' | 'shame' | 'excitement' | 'neutral';

export interface EmotionBreakdown {
  primary: EmotionType;
  secondary?: EmotionType;
  intensity_scores: Record<EmotionType, number>;
  mixed_emotions: boolean;
  emotional_complexity_score: number;
}

export type CommunicationPattern = 
  | 'healthy_direct' | 'passive_aggressive' | 'dismissive' | 'critical'
  | 'defensive' | 'stonewalling' | 'contemptuous' | 'supportive'
  | 'empathetic' | 'solution_focused' | 'emotional_dumping' | 'withdrawal';

export interface CrisisIndicator {
  type: 'suicidal_ideation' | 'self_harm' | 'violence_threat' | 'abuse' | 'substance_abuse' | 'severe_depression' | 'relationship_crisis';
  severity: 'low' | 'medium' | 'high' | 'critical';
  keywords_matched: string[];
  confidence: number;
  requires_immediate_action: boolean;
}

export interface CoachAlert {
  id: string;
  couple_id: string;
  message_id: string;
  alert_type: 'relationship_distress' | 'escalation_risk' | 'crisis_detected' | 'pattern_concern';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  suggested_actions: string[];
  estimated_response_time: number; // minutes
  auto_generated_response?: string;
  created_at: string;
  acknowledged_at?: string;
  resolved_at?: string;
}

export interface ResponseSuggestion {
  type: 'partner_response' | 'coach_response' | 'de_escalation' | 'cooling_off';
  message: string;
  tone: 'empathetic' | 'supportive' | 'solution_focused' | 'calming' | 'professional';
  confidence: number;
  estimated_effectiveness: number;
}

// =====================================================
// Main Emotional Context Engine Class
// =====================================================

export class EmotionalContextEngine {
  private cache = new Map<string, EmotionalContext>();
  private readonly CACHE_DURATION = 1000 * 60 * 30; // 30 minutes
  private readonly HIGH_RISK_THRESHOLD = 0.7;
  private readonly CRISIS_THRESHOLD = 0.8;

  /**
   * Analyze emotional context of a message
   */
  async analyzeMessage(message: PartnerMessage): Promise<EmotionalContext> {
    const cacheKey = `emotional_context:${message.id}`;
    
    // Check cache first
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey)!;
      if (Date.now() - new Date(cached.analysis_timestamp).getTime() < this.CACHE_DURATION) {
        return cached;
      }
    }

    try {
      // Perform emotional analysis
      const emotionalContext = await this.performEmotionalAnalysis(message);
      
      // Detect crisis indicators
      const crisisIndicators = await this.detectCrisisIndicators(message);
      
      // Analyze communication patterns
      const communicationPattern = await this.analyzeCommunicationPattern(message);
      
      // Generate coach assistance
      const coachAssistance = await this.generateCoachAssistance(emotionalContext, crisisIndicators);
      
      // Combine all analyses
      const completeContext: EmotionalContext = {
        id: this.generateId(),
        message_id: message.id,
        couple_id: message.couple_id,
        user_id: message.from_user_id,
        ...emotionalContext,
        crisis_indicators: crisisIndicators,
        communication_pattern: communicationPattern,
        ...coachAssistance,
        analysis_timestamp: new Date().toISOString(),
        ai_model_version: '1.0.0',
        confidence_threshold_met: emotionalContext.sentiment_confidence > 0.7,
        requires_human_review: this.requiresHumanReview(crisisIndicators, emotionalContext.escalation_risk_score)
      };

      // Cache result
      this.cache.set(cacheKey, completeContext);

      // Store in database
      await this.storeEmotionalContext(completeContext);

      // Check for coach alerts
      if (completeContext.coach_alert_triggered) {
        await this.createCoachAlert(completeContext);
      }

      return completeContext;
    } catch (error) {
      console.error('Error analyzing emotional context:', error);
      throw new Error(`Emotional analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Analyze conversation mood trends
   */
  async analyzeConversationTrends(coupleId: string, timeframeDays: number = 7): Promise<{
    mood_trend: 'improving' | 'declining' | 'stable' | 'volatile';
    average_sentiment: number;
    escalation_frequency: number;
    communication_health_score: number;
    crisis_episodes: number;
    intervention_recommendations: string[];
  }> {
    try {
      const messages = await this.getRecentMessages(coupleId, timeframeDays);
      const contexts = await Promise.all(
        messages.map(msg => this.analyzeMessage(msg))
      );

      // Calculate trends
      const sentimentTrend = this.calculateSentimentTrend(contexts);
      const escalationEvents = contexts.filter(ctx => ctx.escalation_risk_score > this.HIGH_RISK_THRESHOLD);
      const crisisEvents = contexts.filter(ctx => ctx.crisis_indicators.length > 0);
      
      const communicationHealthScore = this.calculateCommunicationHealthScore(contexts);
      
      return {
        mood_trend: sentimentTrend,
        average_sentiment: contexts.reduce((acc, ctx) => acc + ctx.sentiment_score, 0) / contexts.length,
        escalation_frequency: escalationEvents.length / timeframeDays,
        communication_health_score: communicationHealthScore,
        crisis_episodes: crisisEvents.length,
        intervention_recommendations: this.generateInterventionRecommendations(contexts)
      };
    } catch (error) {
      console.error('Error analyzing conversation trends:', error);
      throw error;
    }
  }

  /**
   * Detect relationship stress patterns
   */
  async detectStressPatterns(coupleId: string, timeframeDays: number = 30): Promise<{
    stress_indicators: string[];
    recurring_themes: string[];
    trigger_patterns: string[];
    escalation_predictors: string[];
    protective_factors: string[];
  }> {
    try {
      const contexts = await this.getEmotionalContextHistory(coupleId, timeframeDays);
      
      const stressIndicators = this.identifyStressIndicators(contexts);
      const recurringThemes = this.extractRecurringThemes(contexts);
      const triggerPatterns = this.identifyTriggerPatterns(contexts);
      const escalationPredictors = this.identifyEscalationPredictors(contexts);
      const protectiveFactors = this.identifyProtectiveFactors(contexts);

      return {
        stress_indicators: stressIndicators,
        recurring_themes: recurringThemes,
        trigger_patterns: triggerPatterns,
        escalation_predictors: escalationPredictors,
        protective_factors: protectiveFactors
      };
    } catch (error) {
      console.error('Error detecting stress patterns:', error);
      throw error;
    }
  }

  // =====================================================
  // Private Helper Methods
  // =====================================================

  private async performEmotionalAnalysis(message: PartnerMessage): Promise<Partial<EmotionalContext>> {
    // Use AI APIs (Claude/OpenAI) or fallback to rule-based analysis
    const content = message.content.toLowerCase();
    
    // Sentiment analysis using rule-based approach as fallback
    const sentimentScore = this.calculateSentimentScore(content);
    const emotionalIntensity = this.calculateEmotionalIntensity(content);
    const dominantEmotion = this.identifyDominantEmotion(content);
    const emotionBreakdown = this.analyzeEmotionBreakdown(content);
    const stressIndicators = this.identifyRelationshipStressIndicators(content);
    const escalationRisk = this.calculateEscalationRisk(content, sentimentScore);

    // Try AI API first
    try {
      const aiAnalysis = await this.performAIEmotionalAnalysis(message.content);
      return {
        sentiment_score: aiAnalysis.sentiment_score || sentimentScore,
        sentiment_confidence: aiAnalysis.confidence || 0.8,
        emotional_intensity: aiAnalysis.intensity || emotionalIntensity,
        dominant_emotion: aiAnalysis.dominant_emotion || dominantEmotion,
        emotion_breakdown: aiAnalysis.emotion_breakdown || emotionBreakdown,
        relationship_stress_indicators: aiAnalysis.stress_indicators || stressIndicators,
        escalation_risk_score: aiAnalysis.escalation_risk || escalationRisk
      };
    } catch (error) {
      console.warn('AI analysis failed, using fallback:', error);
      return {
        sentiment_score: sentimentScore,
        sentiment_confidence: 0.6, // Lower confidence for rule-based
        emotional_intensity: emotionalIntensity,
        dominant_emotion: dominantEmotion,
        emotion_breakdown: emotionBreakdown,
        relationship_stress_indicators: stressIndicators,
        escalation_risk_score: escalationRisk
      };
    }
  }

  private async performAIEmotionalAnalysis(content: string): Promise<any> {
    // This would integrate with Claude or OpenAI API
    // For now, return null to use fallback
    throw new Error('AI API not available');
  }

  private calculateSentimentScore(content: string): number {
    const positiveWords = ['love', 'happy', 'great', 'wonderful', 'amazing', 'thank', 'grateful', 'appreciate', 'excited', 'joy', 'perfect', 'beautiful', 'sweet', 'caring', 'support'];
    const negativeWords = ['hate', 'angry', 'sad', 'terrible', 'awful', 'frustrated', 'annoyed', 'upset', 'disappointed', 'hurt', 'pain', 'lonely', 'depressed', 'worthless', 'stupid'];
    const intensifiers = ['very', 'extremely', 'really', 'so', 'totally', 'completely', 'absolutely'];

    let score = 0;
    const words = content.toLowerCase().split(/\s+/);
    
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      let multiplier = 1;
      
      // Check for intensifiers
      if (i > 0 && intensifiers.includes(words[i - 1])) {
        multiplier = 1.5;
      }
      
      if (positiveWords.includes(word)) {
        score += 0.1 * multiplier;
      } else if (negativeWords.includes(word)) {
        score -= 0.1 * multiplier;
      }
    }
    
    return Math.max(-1, Math.min(1, score));
  }

  private calculateEmotionalIntensity(content: string): number {
    const intensityMarkers = [
      '!', '!!!', '?!', 'CAPS', 'very', 'extremely', 'so much', 'really', 'totally'
    ];
    
    let intensity = 0.3; // Base intensity
    
    // Check for exclamation marks
    const exclamations = (content.match(/!/g) || []).length;
    intensity += Math.min(exclamations * 0.1, 0.4);
    
    // Check for caps
    const capsWords = content.split(' ').filter(word => word === word.toUpperCase() && word.length > 2);
    intensity += Math.min(capsWords.length * 0.1, 0.3);
    
    // Check for emotional intensifiers
    intensityMarkers.forEach(marker => {
      if (content.toLowerCase().includes(marker)) {
        intensity += 0.05;
      }
    });
    
    return Math.min(intensity, 1);
  }

  private identifyDominantEmotion(content: string): EmotionType {
    const emotionKeywords = {
      anger: ['angry', 'mad', 'furious', 'pissed', 'hate', 'rage'],
      sadness: ['sad', 'depressed', 'cry', 'tears', 'lonely', 'empty'],
      fear: ['scared', 'afraid', 'worried', 'anxious', 'panic', 'terrified'],
      joy: ['happy', 'excited', 'joy', 'elated', 'cheerful', 'delighted'],
      love: ['love', 'adore', 'cherish', 'devoted', 'affection'],
      frustration: ['frustrated', 'annoyed', 'irritated', 'exasperated'],
      disappointment: ['disappointed', 'let down', 'failed', 'expected'],
      hurt: ['hurt', 'wounded', 'betrayed', 'devastated', 'broken'],
      anxiety: ['anxious', 'nervous', 'worried', 'stressed', 'overwhelmed'],
      gratitude: ['grateful', 'thankful', 'appreciate', 'blessed']
    };

    let maxScore = 0;
    let dominantEmotion: EmotionType = 'neutral';
    
    Object.entries(emotionKeywords).forEach(([emotion, keywords]) => {
      let score = 0;
      keywords.forEach(keyword => {
        if (content.toLowerCase().includes(keyword)) {
          score++;
        }
      });
      
      if (score > maxScore) {
        maxScore = score;
        dominantEmotion = emotion as EmotionType;
      }
    });
    
    return dominantEmotion;
  }

  private analyzeEmotionBreakdown(content: string): EmotionBreakdown {
    const dominantEmotion = this.identifyDominantEmotion(content);
    
    // Simplified breakdown - in a real implementation, this would be more sophisticated
    return {
      primary: dominantEmotion,
      intensity_scores: { [dominantEmotion]: 0.8 } as any,
      mixed_emotions: content.split(' ').length > 50, // Longer messages more likely to have mixed emotions
      emotional_complexity_score: this.calculateEmotionalIntensity(content)
    };
  }

  private identifyRelationshipStressIndicators(content: string): string[] {
    const stressIndicators = [];
    const stressPatterns = {
      'communication_breakdown': ['never listen', 'dont understand', 'not hearing me', 'talk past each other'],
      'trust_issues': ['dont trust', 'lying', 'betrayed', 'suspicious', 'hiding'],
      'intimacy_problems': ['distant', 'cold', 'no affection', 'rejected', 'unloved'],
      'conflict_escalation': ['always fighting', 'argue', 'yelling', 'screaming', 'cant talk'],
      'contempt': ['stupid', 'worthless', 'pathetic', 'loser', 'disgusting'],
      'stonewalling': ['shut down', 'silent treatment', 'wont talk', 'ignoring me'],
      'criticism': ['always wrong', 'never right', 'fault', 'blame', 'criticize']
    };

    Object.entries(stressPatterns).forEach(([indicator, patterns]) => {
      if (patterns.some(pattern => content.toLowerCase().includes(pattern))) {
        stressIndicators.push(indicator);
      }
    });

    return stressIndicators;
  }

  private calculateEscalationRisk(content: string, sentimentScore: number): number {
    let risk = 0;
    
    // High negative sentiment increases risk
    if (sentimentScore < -0.5) risk += 0.3;
    if (sentimentScore < -0.7) risk += 0.2;
    
    // Check for escalation keywords
    const escalationKeywords = ['hate', 'never', 'always', 'stupid', 'pathetic', 'done', 'over', 'cant take', 'fed up'];
    escalationKeywords.forEach(keyword => {
      if (content.toLowerCase().includes(keyword)) {
        risk += 0.1;
      }
    });
    
    // Check for absolute language
    const absoluteWords = ['never', 'always', 'nothing', 'everything', 'nobody', 'everyone'];
    absoluteWords.forEach(word => {
      if (content.toLowerCase().includes(word)) {
        risk += 0.05;
      }
    });
    
    return Math.min(risk, 1);
  }

  private async detectCrisisIndicators(message: PartnerMessage): Promise<CrisisIndicator[]> {
    const content = message.content.toLowerCase();
    const indicators: CrisisIndicator[] = [];

    const crisisPatterns = {
      suicidal_ideation: {
        keywords: ['kill myself', 'end it all', 'want to die', 'suicide', 'not worth living', 'better off dead'],
        severity: 'critical' as const
      },
      self_harm: {
        keywords: ['hurt myself', 'cut myself', 'harm myself', 'self harm'],
        severity: 'high' as const
      },
      violence_threat: {
        keywords: ['kill you', 'hurt you', 'violence', 'hit you', 'punch', 'attack'],
        severity: 'critical' as const
      },
      abuse: {
        keywords: ['abuse', 'hitting me', 'hurting me', 'controlling', 'wont let me'],
        severity: 'high' as const
      },
      severe_depression: {
        keywords: ['hopeless', 'worthless', 'no point', 'give up', 'cant go on'],
        severity: 'medium' as const
      }
    };

    Object.entries(crisisPatterns).forEach(([type, pattern]) => {
      const matchedKeywords = pattern.keywords.filter(keyword => content.includes(keyword));
      if (matchedKeywords.length > 0) {
        indicators.push({
          type: type as any,
          severity: pattern.severity,
          keywords_matched: matchedKeywords,
          confidence: matchedKeywords.length / pattern.keywords.length,
          requires_immediate_action: pattern.severity === 'critical'
        });
      }
    });

    return indicators;
  }

  private async analyzeCommunicationPattern(message: PartnerMessage): Promise<CommunicationPattern> {
    const content = message.content.toLowerCase();
    
    const patterns = {
      contemptuous: ['stupid', 'pathetic', 'worthless', 'ridiculous', 'disgusting'],
      critical: ['always', 'never', 'fault', 'wrong', 'problem with you'],
      defensive: ['not my fault', 'you do it too', 'thats not true', 'why are you'],
      stonewalling: ['whatever', 'fine', 'dont care', 'not talking'],
      passive_aggressive: ['fine whatever', 'if you say so', 'sure thing'],
      supportive: ['understand', 'here for you', 'support', 'love you', 'together'],
      empathetic: ['feel', 'understand how', 'sorry you', 'must be hard']
    };

    for (const [pattern, keywords] of Object.entries(patterns)) {
      if (keywords.some(keyword => content.includes(keyword))) {
        return pattern as CommunicationPattern;
      }
    }

    return 'healthy_direct'; // Default
  }

  private async generateCoachAssistance(
    emotionalContext: Partial<EmotionalContext>, 
    crisisIndicators: CrisisIndicator[]
  ): Promise<Partial<EmotionalContext>> {
    const shouldTriggerAlert = 
      (emotionalContext.escalation_risk_score || 0) > this.HIGH_RISK_THRESHOLD ||
      crisisIndicators.some(ci => ci.requires_immediate_action);

    const suggestions = this.generateResponseSuggestions(emotionalContext, crisisIndicators);
    const deEscalationSuggestions = this.generateDeEscalationSuggestions(emotionalContext);

    return {
      coach_alert_triggered: shouldTriggerAlert,
      suggested_coach_response: suggestions.coach,
      suggested_partner_response: suggestions.partner,
      de_escalation_suggestions: deEscalationSuggestions,
      cooling_off_recommended: (emotionalContext.escalation_risk_score || 0) > 0.6,
      emergency_keywords_detected: crisisIndicators.flatMap(ci => ci.keywords_matched),
      intervention_priority: this.calculateInterventionPriority(emotionalContext, crisisIndicators)
    };
  }

  private generateResponseSuggestions(
    context: Partial<EmotionalContext>,
    crisisIndicators: CrisisIndicator[]
  ): { coach: string; partner: string } {
    if (crisisIndicators.length > 0) {
      return {
        coach: "Immediate intervention required. Please contact this couple urgently and consider professional crisis resources.",
        partner: "I'm concerned about you and want to help. Can we talk about what you're going through?"
      };
    }

    if ((context.escalation_risk_score || 0) > 0.7) {
      return {
        coach: "High escalation risk detected. Recommend de-escalation techniques and cooling-off period.",
        partner: "I can see this is really important to you. Can we take a break and come back to this when we're both calmer?"
      };
    }

    if (context.dominant_emotion === 'sadness' || context.dominant_emotion === 'hurt') {
      return {
        coach: "Partner expressing emotional pain. Encourage empathetic listening and validation.",
        partner: "I can hear that you're hurting. Can you help me understand what you're feeling right now?"
      };
    }

    return {
      coach: "Monitor conversation for any escalation. Encourage healthy communication patterns.",
      partner: "Thank you for sharing how you feel. How can we work through this together?"
    };
  }

  private generateDeEscalationSuggestions(context: Partial<EmotionalContext>): string[] {
    const suggestions = [
      "Take a 20-minute break before continuing the conversation",
      "Use 'I' statements to express feelings instead of 'you' statements",
      "Practice active listening - repeat back what you heard before responding",
      "Focus on one issue at a time rather than bringing up multiple concerns"
    ];

    if ((context.escalation_risk_score || 0) > 0.7) {
      suggestions.unshift(
        "Stop the conversation immediately and cool off for at least 30 minutes",
        "Consider scheduling a time to discuss this when both partners are calm"
      );
    }

    return suggestions;
  }

  private calculateInterventionPriority(
    context: Partial<EmotionalContext>,
    crisisIndicators: CrisisIndicator[]
  ): 'none' | 'low' | 'medium' | 'high' | 'critical' {
    if (crisisIndicators.some(ci => ci.severity === 'critical')) {
      return 'critical';
    }
    
    if (crisisIndicators.some(ci => ci.severity === 'high')) {
      return 'high';
    }

    if ((context.escalation_risk_score || 0) > 0.8) {
      return 'high';
    }

    if ((context.escalation_risk_score || 0) > 0.6) {
      return 'medium';
    }

    if ((context.escalation_risk_score || 0) > 0.4) {
      return 'low';
    }

    return 'none';
  }

  private requiresHumanReview(crisisIndicators: CrisisIndicator[], escalationRisk: number): boolean {
    return crisisIndicators.length > 0 || escalationRisk > this.CRISIS_THRESHOLD;
  }

  private async storeEmotionalContext(context: EmotionalContext): Promise<void> {
    try {
      const { error } = await supabase
        .from('emotional_contexts')
        .insert({
          id: context.id,
          message_id: context.message_id,
          couple_id: context.couple_id,
          user_id: context.user_id,
          sentiment_score: context.sentiment_score,
          sentiment_confidence: context.sentiment_confidence,
          emotional_intensity: context.emotional_intensity,
          dominant_emotion: context.dominant_emotion,
          emotion_breakdown: context.emotion_breakdown,
          relationship_stress_indicators: context.relationship_stress_indicators,
          communication_pattern: context.communication_pattern,
          escalation_risk_score: context.escalation_risk_score,
          crisis_indicators: context.crisis_indicators,
          intervention_priority: context.intervention_priority,
          emergency_keywords_detected: context.emergency_keywords_detected,
          coach_alert_triggered: context.coach_alert_triggered,
          suggested_coach_response: context.suggested_coach_response,
          suggested_partner_response: context.suggested_partner_response,
          de_escalation_suggestions: context.de_escalation_suggestions,
          cooling_off_recommended: context.cooling_off_recommended,
          analysis_timestamp: context.analysis_timestamp,
          ai_model_version: context.ai_model_version,
          confidence_threshold_met: context.confidence_threshold_met,
          requires_human_review: context.requires_human_review,
          created_at: new Date().toISOString()
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error storing emotional context:', error);
      // Don't throw - analysis can still be used even if storage fails
    }
  }

  private async createCoachAlert(context: EmotionalContext): Promise<void> {
    try {
      const alert: Omit<CoachAlert, 'id'> = {
        couple_id: context.couple_id,
        message_id: context.message_id,
        alert_type: context.crisis_indicators.length > 0 ? 'crisis_detected' : 'escalation_risk',
        severity: this.mapInterventionPriorityToSeverity(context.intervention_priority),
        description: this.generateAlertDescription(context),
        suggested_actions: this.generateAlertSuggestedActions(context),
        estimated_response_time: this.calculateResponseTime(context.intervention_priority),
        auto_generated_response: context.suggested_coach_response,
        created_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('coach_alerts')
        .insert({
          ...alert,
          id: this.generateId()
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error creating coach alert:', error);
    }
  }

  // Utility methods
  private generateId(): string {
    return `ec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private mapInterventionPriorityToSeverity(priority: string): 'low' | 'medium' | 'high' | 'critical' {
    const mapping = {
      'none': 'low',
      'low': 'low',
      'medium': 'medium',
      'high': 'high',
      'critical': 'critical'
    };
    return mapping[priority as keyof typeof mapping] || 'medium';
  }

  private generateAlertDescription(context: EmotionalContext): string {
    if (context.crisis_indicators.length > 0) {
      return `Crisis indicators detected: ${context.crisis_indicators.map(ci => ci.type).join(', ')}`;
    }
    
    if (context.escalation_risk_score > 0.7) {
      return `High escalation risk detected in conversation (${Math.round(context.escalation_risk_score * 100)}% risk score)`;
    }
    
    return `Relationship stress indicators detected: ${context.relationship_stress_indicators.join(', ')}`;
  }

  private generateAlertSuggestedActions(context: EmotionalContext): string[] {
    const actions = [];
    
    if (context.crisis_indicators.length > 0) {
      actions.push('Contact couple immediately', 'Assess need for emergency services', 'Provide crisis resources');
    }
    
    if (context.escalation_risk_score > 0.7) {
      actions.push('Schedule intervention call', 'Provide de-escalation guidance', 'Monitor conversation closely');
    }
    
    if (context.cooling_off_recommended) {
      actions.push('Recommend cooling-off period', 'Suggest structured conversation framework');
    }
    
    return actions.length > 0 ? actions : ['Monitor situation', 'Review conversation patterns'];
  }

  private calculateResponseTime(priority: string): number {
    const responseTimes = {
      'critical': 5, // 5 minutes
      'high': 30,    // 30 minutes
      'medium': 120, // 2 hours
      'low': 480,    // 8 hours
      'none': 1440   // 24 hours
    };
    return responseTimes[priority as keyof typeof responseTimes] || 480;
  }

  // Data retrieval methods for trend analysis
  private async getRecentMessages(coupleId: string, timeframeDays: number): Promise<PartnerMessage[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - timeframeDays);

    const { data, error } = await supabase
      .from('partner_messages')
      .select(`
        *,
        from_user:user_profiles!from_user_id(id, first_name, last_name),
        to_user:user_profiles!to_user_id(id, first_name, last_name)
      `)
      .eq('couple_id', coupleId)
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  private async getEmotionalContextHistory(coupleId: string, timeframeDays: number): Promise<EmotionalContext[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - timeframeDays);

    const { data, error } = await supabase
      .from('emotional_contexts')
      .select('*')
      .eq('couple_id', coupleId)
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  private calculateSentimentTrend(contexts: EmotionalContext[]): 'improving' | 'declining' | 'stable' | 'volatile' {
    if (contexts.length < 3) return 'stable';

    const sentiments = contexts.map(ctx => ctx.sentiment_score);
    const variance = this.calculateVariance(sentiments);
    
    if (variance > 0.5) return 'volatile';
    
    const slope = this.calculateSlope(sentiments);
    
    if (slope > 0.1) return 'improving';
    if (slope < -0.1) return 'declining';
    return 'stable';
  }

  private calculateCommunicationHealthScore(contexts: EmotionalContext[]): number {
    if (contexts.length === 0) return 0.5;

    const positivePatterns = ['supportive', 'empathetic', 'solution_focused', 'healthy_direct'];
    const negativePatterns = ['contemptuous', 'critical', 'stonewalling', 'passive_aggressive'];

    let positiveCount = 0;
    let negativeCount = 0;

    contexts.forEach(ctx => {
      if (positivePatterns.includes(ctx.communication_pattern)) positiveCount++;
      if (negativePatterns.includes(ctx.communication_pattern)) negativeCount++;
    });

    const totalPatterns = positiveCount + negativeCount;
    if (totalPatterns === 0) return 0.5;

    return positiveCount / totalPatterns;
  }

  private generateInterventionRecommendations(contexts: EmotionalContext[]): string[] {
    const recommendations = [];
    
    const crisisCount = contexts.filter(ctx => ctx.crisis_indicators.length > 0).length;
    const highEscalationCount = contexts.filter(ctx => ctx.escalation_risk_score > 0.7).length;
    const avgSentiment = contexts.reduce((acc, ctx) => acc + ctx.sentiment_score, 0) / contexts.length;

    if (crisisCount > 0) {
      recommendations.push('Immediate professional intervention required');
      recommendations.push('Consider crisis counseling resources');
    }

    if (highEscalationCount > contexts.length * 0.3) {
      recommendations.push('Communication skills training recommended');
      recommendations.push('Consider couples therapy sessions');
    }

    if (avgSentiment < -0.3) {
      recommendations.push('Focus on positive interaction exercises');
      recommendations.push('Practice gratitude and appreciation activities');
    }

    return recommendations;
  }

  private identifyStressIndicators(contexts: EmotionalContext[]): string[] {
    const allIndicators = contexts.flatMap(ctx => ctx.relationship_stress_indicators);
    const indicatorCounts = allIndicators.reduce((acc, indicator) => {
      acc[indicator] = (acc[indicator] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(indicatorCounts)
      .filter(([_, count]) => count >= 2)
      .map(([indicator, _]) => indicator);
  }

  private extractRecurringThemes(contexts: EmotionalContext[]): string[] {
    // This would use NLP to identify recurring topics
    // For now, return based on stress indicators
    return this.identifyStressIndicators(contexts);
  }

  private identifyTriggerPatterns(contexts: EmotionalContext[]): string[] {
    const triggers = [];
    
    // Look for patterns that precede high escalation
    for (let i = 1; i < contexts.length; i++) {
      const current = contexts[i];
      const previous = contexts[i - 1];
      
      if (current.escalation_risk_score > 0.7 && previous.escalation_risk_score < 0.3) {
        triggers.push(...previous.relationship_stress_indicators);
      }
    }

    return [...new Set(triggers)]; // Remove duplicates
  }

  private identifyEscalationPredictors(contexts: EmotionalContext[]): string[] {
    const predictors = [];
    
    // Find patterns that correlate with escalation
    const highEscalationContexts = contexts.filter(ctx => ctx.escalation_risk_score > 0.6);
    
    const commonStressors = this.findCommonElements(
      highEscalationContexts.map(ctx => ctx.relationship_stress_indicators)
    );
    
    predictors.push(...commonStressors);
    
    return predictors;
  }

  private identifyProtectiveFactors(contexts: EmotionalContext[]): string[] {
    const protectiveFactors = [];
    
    // Find patterns associated with positive outcomes
    const positiveContexts = contexts.filter(ctx => 
      ctx.sentiment_score > 0.3 && 
      ctx.escalation_risk_score < 0.3 &&
      ['supportive', 'empathetic', 'healthy_direct'].includes(ctx.communication_pattern)
    );

    if (positiveContexts.length > 0) {
      protectiveFactors.push('Supportive communication patterns');
      protectiveFactors.push('Positive emotional expression');
      protectiveFactors.push('Low escalation risk maintenance');
    }

    return protectiveFactors;
  }

  private calculateVariance(values: number[]): number {
    const mean = values.reduce((acc, val) => acc + val, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    return squaredDiffs.reduce((acc, val) => acc + val, 0) / values.length;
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

  private findCommonElements(arrays: string[][]): string[] {
    if (arrays.length === 0) return [];
    
    const elementCounts = arrays.flat().reduce((acc, element) => {
      acc[element] = (acc[element] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const threshold = Math.ceil(arrays.length * 0.5); // At least 50% of arrays
    
    return Object.entries(elementCounts)
      .filter(([_, count]) => count >= threshold)
      .map(([element, _]) => element);
  }
}

// =====================================================
// Export singleton instance
// =====================================================

export const emotionalContextEngine = new EmotionalContextEngine();
export default emotionalContextEngine;