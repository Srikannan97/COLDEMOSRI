import { supabase } from '../supabase';
import { logger } from '../logger';
import { analysisManager } from '../workflow/AgenticAnalysisManager';
import type { AnalysisWorkflowStatus } from '../../types/workflow';
import type { IndividualUserProfile, IndividualSpiritualSummary } from '../../types/database';

interface AcharyaContext {
  user_id: string;
  profile: IndividualUserProfile | null;
  completed_analyses: string[];
  analysis_results: Record<string, any>;
  spiritual_summary: IndividualSpiritualSummary | null;
  partner_matches: any[];
  recent_questions: string[];
  session_context: Record<string, any>;
}

interface AcharyaResponse {
  message: string;
  insights: string[];
  recommendations: string[];
  follow_up_questions: string[];
  spiritual_guidance: string[];
  context_used: string[];
  confidence_score: number;
}

export class ContextAwareAcharya {
  private static instance: ContextAwareAcharya;
  private contextCache: Map<string, AcharyaContext> = new Map();
  private sessionContexts: Map<string, any> = new Map();

  private constructor() {}

  public static getInstance(): ContextAwareAcharya {
    if (!ContextAwareAcharya.instance) {
      ContextAwareAcharya.instance = new ContextAwareAcharya();
    }
    return ContextAwareAcharya.instance;
  }

  /**
   * Get context-aware response from Acharya
   */
  public async getContextualResponse(
    userId: string,
    userQuestion: string,
    sessionId?: string
  ): Promise<AcharyaResponse> {
    try {
      // Build comprehensive context
      const context = await this.buildUserContext(userId);
      
      // Get session context if provided
      const sessionContext = sessionId ? this.getSessionContext(sessionId) : {};
      
      // Generate context-aware response
      const response = await this.generateContextualResponse(
        userQuestion,
        context,
        sessionContext
      );
      
      // Update session context
      if (sessionId) {
        this.updateSessionContext(sessionId, {
          last_question: userQuestion,
          last_response: response,
          conversation_flow: [...(sessionContext.conversation_flow || []), {
            question: userQuestion,
            timestamp: new Date().toISOString()
          }]
        });
      }
      
      // Log the interaction
      await this.logAcharyaInteraction(userId, userQuestion, response);
      
      return response;
    } catch (error: any) {
      logger.error('acharya', `Failed to get contextual response for user ${userId}`, error);
      throw error;
    }
  }

  /**
   * Get analysis-specific guidance
   */
  public async getAnalysisGuidance(
    userId: string,
    analysisType: string,
    analysisResults?: any
  ): Promise<AcharyaResponse> {
    try {
      const context = await this.buildUserContext(userId);
      const analysisContext = {
        analysis_type: analysisType,
        results: analysisResults,
        completion_status: context.completed_analyses.includes(analysisType)
      };
      
      return await this.generateAnalysisSpecificGuidance(context, analysisContext);
    } catch (error: any) {
      logger.error('acharya', `Failed to get analysis guidance for ${analysisType}`, error);
      throw error;
    }
  }

  /**
   * Get compatibility guidance for partners
   */
  public async getCompatibilityGuidance(
    userId: string,
    partnerUserId: string,
    compatibilityResults: any
  ): Promise<AcharyaResponse> {
    try {
      const [userContext, partnerContext] = await Promise.all([
        this.buildUserContext(userId),
        this.buildUserContext(partnerUserId)
      ]);
      
      return await this.generateCompatibilityGuidance(
        userContext,
        partnerContext,
        compatibilityResults
      );
    } catch (error: any) {
      logger.error('acharya', `Failed to get compatibility guidance`, error);
      throw error;
    }
  }

  /**
   * Get progress-based recommendations
   */
  public async getProgressRecommendations(userId: string): Promise<AcharyaResponse> {
    try {
      const context = await this.buildUserContext(userId);
      const analysisStatuses = await analysisManager.getUserAnalysisProgress(userId);
      
      return await this.generateProgressRecommendations(context, analysisStatuses);
    } catch (error: any) {
      logger.error('acharya', `Failed to get progress recommendations`, error);
      throw error;
    }
  }

  private async buildUserContext(userId: string): Promise<AcharyaContext> {
    try {
      // Check cache first
      const cached = this.contextCache.get(userId);
      if (cached && this.isCacheValid(cached)) {
        return cached;
      }
      
      // Build fresh context
      const [profile, analysisStatuses, spiritualSummary, partnerMatches] = await Promise.all([
        this.getUserProfile(userId),
        analysisManager.getUserAnalysisProgress(userId),
        this.getSpiritualSummary(userId),
        this.getPartnerMatches(userId)
      ]);
      
      const completedAnalyses = analysisStatuses
        .filter(status => status.status === 'completed')
        .map(status => status.analysis_type);
      
      const analysisResults = await this.getAnalysisResults(userId, completedAnalyses);
      const recentQuestions = await this.getRecentQuestions(userId);
      
      const context: AcharyaContext = {
        user_id: userId,
        profile,
        completed_analyses: completedAnalyses,
        analysis_results: analysisResults,
        spiritual_summary: spiritualSummary,
        partner_matches: partnerMatches,
        recent_questions: recentQuestions,
        session_context: {}
      };
      
      // Cache the context
      this.contextCache.set(userId, context);
      
      return context;
    } catch (error: any) {
      logger.error('acharya', `Failed to build user context for ${userId}`, error);
      throw error;
    }
  }

  private async generateContextualResponse(
    question: string,
    context: AcharyaContext,
    sessionContext: any
  ): Promise<AcharyaResponse> {
    // This is a mock implementation - replace with actual AI/ML processing
    
    const contextUsed: string[] = [];
    const insights: string[] = [];
    const recommendations: string[] = [];
    const spiritualGuidance: string[] = [];
    
    // Analyze user's completed analyses
    if (context.completed_analyses.length > 0) {
      contextUsed.push('completed_analyses');
      insights.push(`Based on your ${context.completed_analyses.join(', ')} analysis results...`);
      
      // Add specific insights based on completed analyses
      if (context.completed_analyses.includes('psychological')) {
        insights.push('Your psychological profile shows strong analytical tendencies.');
        recommendations.push('Consider exploring meditation practices to balance your analytical nature.');
      }
      
      if (context.completed_analyses.includes('palmistry')) {
        insights.push('Your palm readings indicate a strong life line and clear heart line.');
        spiritualGuidance.push('Focus on heart-centered practices to enhance your natural empathy.');
      }
      
      if (context.completed_analyses.includes('astrology')) {
        insights.push('Your astrological chart suggests natural leadership qualities.');
        recommendations.push('Channel your leadership energy into helping others grow.');
      }
    }
    
    // Consider spiritual summary
    if (context.spiritual_summary) {
      contextUsed.push('spiritual_insights');
      const insightCount = context.spiritual_summary.total_insights || 0;
      if (insightCount > 2) {
        spiritualGuidance.push('Your diverse spiritual insights create a rich foundation for growth.');
      }
    }
    
    // Consider partner matches
    if (context.partner_matches.length > 0) {
      contextUsed.push('relationship_context');
      insights.push('Your compatibility patterns suggest you value deep, meaningful connections.');
      recommendations.push('Focus on open communication to strengthen your relationships.');
    }
    
    // Consider recent conversation flow
    if (sessionContext.conversation_flow?.length > 0) {
      contextUsed.push('conversation_history');
      const recentTopics = sessionContext.conversation_flow
        .slice(-3)
        .map((item: any) => this.extractTopicFromQuestion(item.question))
        .filter((topic: string, index: number, arr: string[]) => arr.indexOf(topic) === index);
      
      if (recentTopics.length > 1) {
        insights.push(`I notice you're exploring themes of ${recentTopics.join(' and ')}.`);
      }
    }
    
    // Generate base response
    let message = this.generateBaseResponse(question, context, contextUsed);
    
    // Add contextual depth
    if (insights.length > 0) {
      message += "\n\n" + insights[0];
    }
    
    // Generate follow-up questions
    const followUpQuestions = this.generateFollowUpQuestions(question, context);
    
    // Calculate confidence score
    const confidenceScore = this.calculateConfidenceScore(contextUsed, context);
    
    return {
      message,
      insights,
      recommendations,
      follow_up_questions: followUpQuestions,
      spiritual_guidance: spiritualGuidance,
      context_used: contextUsed,
      confidence_score: confidenceScore
    };
  }

  private async generateAnalysisSpecificGuidance(
    context: AcharyaContext,
    analysisContext: any
  ): Promise<AcharyaResponse> {
    const { analysis_type, results, completion_status } = analysisContext;
    
    const insights: string[] = [];
    const recommendations: string[] = [];
    const spiritualGuidance: string[] = [];
    const contextUsed = ['analysis_results', 'user_profile'];
    
    let message = '';
    
    switch (analysis_type) {
      case 'psychological':
        message = completion_status 
          ? 'Your psychological analysis reveals fascinating insights about your inner nature.'
          : 'The psychological analysis will help you understand your core personality traits and behavioral patterns.';
        
        if (results) {
          insights.push('Your analytical mind is one of your greatest strengths.');
          recommendations.push('Practice mindfulness to balance intellectual understanding with emotional wisdom.');
        }
        break;
        
      case 'palmistry':
        message = completion_status
          ? 'Your palm reading connects you to ancient wisdom about your life path.'
          : 'Palmistry will reveal the story written in your hands about your destiny and character.';
        
        if (results) {
          spiritualGuidance.push('Your hands show a path of service to others.');
          recommendations.push('Trust your intuition - your hands reveal strong intuitive abilities.');
        }
        break;
        
      case 'astrology':
        message = completion_status
          ? 'The celestial influences in your chart illuminate your spiritual journey.'
          : 'Your astrological chart will reveal how cosmic energies shape your personality and destiny.';
        
        if (results) {
          insights.push('Your chart shows a strong connection to spiritual growth.');
          spiritualGuidance.push('Align your actions with your natural cosmic rhythms.');
        }
        break;
        
      case 'numerology':
        message = completion_status
          ? 'The numbers in your life reveal a clear pattern of growth and purpose.'
          : 'Numerology will unveil the hidden meanings in the numbers that define your existence.';
        
        if (results) {
          insights.push('Your life path number suggests natural leadership abilities.');
          recommendations.push('Embrace opportunities to guide and inspire others.');
        }
        break;
        
      case 'handwriting':
        message = completion_status
          ? 'Your handwriting reveals the beautiful complexity of your personality.'
          : 'Handwriting analysis will decode the subconscious expressions of your character.';
        
        if (results) {
          insights.push('Your writing style shows creativity and attention to detail.');
          recommendations.push('Channel your creative energy into meaningful projects.');
        }
        break;
    }
    
    const followUpQuestions = [
      `How can I apply these ${analysis_type} insights in my daily life?`,
      `What does this mean for my spiritual growth?`,
      'How do these insights relate to my relationships?'
    ];
    
    return {
      message,
      insights,
      recommendations,
      follow_up_questions: followUpQuestions,
      spiritual_guidance: spiritualGuidance,
      context_used: contextUsed,
      confidence_score: completion_status ? 0.9 : 0.7
    };
  }

  private async generateCompatibilityGuidance(
    userContext: AcharyaContext,
    partnerContext: AcharyaContext,
    compatibilityResults: any
  ): Promise<AcharyaResponse> {
    const insights: string[] = [];
    const recommendations: string[] = [];
    const spiritualGuidance: string[] = [];
    const contextUsed = ['user_analyses', 'partner_analyses', 'compatibility_results'];
    
    const score = compatibilityResults.compatibility_score || 0;
    let message = '';
    
    if (score >= 80) {
      message = 'The stars have aligned beautifully for this connection. Your souls resonate in harmony.';
      insights.push('This partnership offers exceptional potential for mutual growth.');
      spiritualGuidance.push('Together, you can achieve spiritual heights neither could reach alone.');
    } else if (score >= 60) {
      message = 'This connection offers wonderful opportunities for growth and understanding.';
      insights.push('While differences exist, they can become sources of strength and learning.');
      recommendations.push('Focus on open communication and celebrating your unique qualities.');
    } else {
      message = 'Every relationship is a teacher. This connection offers valuable lessons.';
      insights.push('Challenges in compatibility can lead to the deepest personal growth.');
      recommendations.push('Approach this relationship with patience and understanding.');
    }
    
    // Add specific insights based on completed analyses
    const sharedAnalyses = userContext.completed_analyses
      .filter(analysis => partnerContext.completed_analyses.includes(analysis));
    
    if (sharedAnalyses.length > 0) {
      insights.push(`Both of you have completed ${sharedAnalyses.join(', ')} analyses, providing rich insights for comparison.`);
    }
    
    const followUpQuestions = [
      'How can we strengthen our connection?',
      'What should we focus on in our relationship?',
      'How can we support each other\'s growth?'
    ];
    
    return {
      message,
      insights,
      recommendations,
      follow_up_questions: followUpQuestions,
      spiritual_guidance: spiritualGuidance,
      context_used: contextUsed,
      confidence_score: sharedAnalyses.length > 2 ? 0.9 : 0.7
    };
  }

  private async generateProgressRecommendations(
    context: AcharyaContext,
    analysisStatuses: AnalysisWorkflowStatus[]
  ): Promise<AcharyaResponse> {
    const completed = analysisStatuses.filter(s => s.status === 'completed').length;
    const processing = analysisStatuses.filter(s => s.status === 'processing').length;
    const total = 5; // Total number of analyses
    
    const insights: string[] = [];
    const recommendations: string[] = [];
    const spiritualGuidance: string[] = [];
    const contextUsed = ['analysis_progress', 'completion_status'];
    
    let message = '';
    
    if (completed === total) {
      message = 'Congratulations! You have completed your full analysis journey. Your spiritual profile is now complete.';
      insights.push('With all analyses complete, you have a comprehensive understanding of yourself.');
      recommendations.push('Focus on integrating these insights into your daily spiritual practice.');
      spiritualGuidance.push('You are ready to guide others on their journey of self-discovery.');
    } else if (completed >= total * 0.8) {
      message = 'You are nearing completion of your analysis journey. The final insights await.';
      insights.push('Each completed analysis adds depth to your self-understanding.');
      recommendations.push('Complete the remaining analyses to unlock your full potential.');
    } else if (completed >= total * 0.5) {
      message = 'You are making excellent progress on your journey of self-discovery.';
      insights.push('The analyses you\'ve completed are already revealing important patterns.');
      recommendations.push('Continue with your remaining analyses to gain deeper insights.');
    } else {
      message = 'Welcome to your journey of self-discovery. Each step reveals new aspects of your true self.';
      insights.push('Starting your analysis journey is a courageous step toward self-awareness.');
      recommendations.push('Take your time with each analysis - quality of reflection matters more than speed.');
    }
    
    if (processing > 0) {
      message += ` Currently, ${processing} analysis${processing > 1 ? 'es are' : ' is'} being processed in the background.`;
    }
    
    const nextSteps = this.getNextRecommendedAnalyses(context, analysisStatuses);
    if (nextSteps.length > 0) {
      recommendations.push(`Consider starting with ${nextSteps[0]} analysis next.`);
    }
    
    const followUpQuestions = [
      'What analysis should I focus on next?',
      'How do my completed analyses work together?',
      'What does my progress reveal about my spiritual path?'
    ];
    
    return {
      message,
      insights,
      recommendations,
      follow_up_questions: followUpQuestions,
      spiritual_guidance: spiritualGuidance,
      context_used: contextUsed,
      confidence_score: 0.8
    };
  }

  private generateBaseResponse(question: string, context: AcharyaContext, contextUsed: string[]): string {
    // Simple pattern matching for demo - replace with sophisticated NLP
    const lowerQuestion = question.toLowerCase();
    
    if (lowerQuestion.includes('relationship') || lowerQuestion.includes('partner')) {
      return 'Relationships are mirrors that reflect our inner growth. ';
    } else if (lowerQuestion.includes('spiritual') || lowerQuestion.includes('meditation')) {
      return 'The spiritual path is unique for each soul, yet universal in its destination. ';
    } else if (lowerQuestion.includes('career') || lowerQuestion.includes('purpose')) {
      return 'Your true purpose aligns with your highest spiritual calling. ';
    } else {
      return 'Every question you ask is a step toward greater self-understanding. ';
    }
  }

  private generateFollowUpQuestions(question: string, context: AcharyaContext): string[] {
    const baseQuestions = [
      'How can I apply this wisdom in my daily life?',
      'What meditation or practice would support this understanding?',
      'How does this relate to my spiritual growth?'
    ];
    
    // Add context-specific questions
    if (context.partner_matches.length > 0) {
      baseQuestions.push('How does this affect my relationships?');
    }
    
    if (context.completed_analyses.length < 3) {
      baseQuestions.push('Which analysis should I complete next?');
    }
    
    return baseQuestions.slice(0, 3);
  }

  private calculateConfidenceScore(contextUsed: string[], context: AcharyaContext): number {
    let score = 0.5; // Base score
    
    if (contextUsed.includes('completed_analyses')) score += 0.2;
    if (contextUsed.includes('spiritual_insights')) score += 0.1;
    if (contextUsed.includes('conversation_history')) score += 0.1;
    if (context.completed_analyses.length > 2) score += 0.1;
    
    return Math.min(score, 1.0);
  }

  private extractTopicFromQuestion(question: string): string {
    // Simple topic extraction - replace with NLP
    const lowerQuestion = question.toLowerCase();
    if (lowerQuestion.includes('relationship')) return 'relationships';
    if (lowerQuestion.includes('spiritual')) return 'spirituality';
    if (lowerQuestion.includes('career')) return 'career';
    if (lowerQuestion.includes('family')) return 'family';
    return 'general';
  }

  private getNextRecommendedAnalyses(
    context: AcharyaContext,
    analysisStatuses: AnalysisWorkflowStatus[]
  ): string[] {
    const completed = new Set(context.completed_analyses);
    const processing = new Set(analysisStatuses
      .filter(s => s.status === 'processing')
      .map(s => s.analysis_type)
    );
    
    const allAnalyses = ['psychological', 'palmistry', 'astrology', 'numerology', 'handwriting'];
    const available = allAnalyses.filter(analysis => 
      !completed.has(analysis) && !processing.has(analysis)
    );
    
    // Recommend based on what's already completed
    if (completed.has('psychological') && !completed.has('astrology')) {
      return ['astrology', ...available.filter(a => a !== 'astrology')];
    } else if (completed.has('astrology') && !completed.has('numerology')) {
      return ['numerology', ...available.filter(a => a !== 'numerology')];
    } else {
      return available;
    }
  }

  // Helper methods for data fetching
  private async getUserProfile(userId: string): Promise<IndividualUserProfile | null> {
    try {
      const { data, error } = await supabase
        .from('individual_user_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      return null;
    }
  }

  private async getSpiritualSummary(userId: string): Promise<IndividualSpiritualSummary | null> {
    try {
      const { data, error } = await supabase
        .from('individual_spiritual_summaries')
        .select('*')
        .eq('user_id', userId)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      return null;
    }
  }

  private async getPartnerMatches(userId: string): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('partner_compatibility_matches')
        .select('*')
        .eq('user_id', userId);
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      return [];
    }
  }

  private async getAnalysisResults(userId: string, analysisTypes: string[]): Promise<Record<string, any>> {
    const results: Record<string, any> = {};
    
    for (const type of analysisTypes) {
      try {
        // This would fetch actual results from respective analysis tables
        results[type] = { status: 'completed', mock: true };
      } catch (error) {
        results[type] = null;
      }
    }
    
    return results;
  }

  private async getRecentQuestions(userId: string): Promise<string[]> {
    try {
      const { data, error } = await supabase
        .from('acharya_conversations')
        .select('user_message')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5);
      
      if (error) throw error;
      return data?.map(item => item.user_message) || [];
    } catch (error) {
      return [];
    }
  }

  private async logAcharyaInteraction(
    userId: string,
    question: string,
    response: AcharyaResponse
  ): Promise<void> {
    try {
      await supabase
        .from('acharya_conversations')
        .insert({
          user_id: userId,
          user_message: question,
          acharya_response: response.message,
          context_used: response.context_used,
          confidence_score: response.confidence_score,
          created_at: new Date().toISOString()
        });
    } catch (error) {
      logger.error('acharya', 'Failed to log interaction', error);
    }
  }

  private isCacheValid(context: AcharyaContext): boolean {
    // Cache is valid for 5 minutes
    const cacheAge = Date.now() - new Date(context.session_context.cached_at || 0).getTime();
    return cacheAge < 5 * 60 * 1000;
  }

  private getSessionContext(sessionId: string): any {
    return this.sessionContexts.get(sessionId) || {};
  }

  private updateSessionContext(sessionId: string, updates: any): void {
    const existing = this.sessionContexts.get(sessionId) || {};
    this.sessionContexts.set(sessionId, { ...existing, ...updates });
  }

  /**
   * Clear cache for a user (call when user data changes)
   */
  public clearUserCache(userId: string): void {
    this.contextCache.delete(userId);
  }

  /**
   * Clear all caches
   */
  public clearAllCaches(): void {
    this.contextCache.clear();
    this.sessionContexts.clear();
  }
}

export const contextAwareAcharya = ContextAwareAcharya.getInstance();