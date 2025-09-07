/**
 * User Behavior Pattern Analysis System
 * 
 * Analyzes user interaction patterns, journey flows, and behavioral anomalies
 * to identify UX issues and optimize agentic workflows.
 */

import { OpenAI } from 'openai';
import { createClient } from '@supabase/supabase-js';

export interface UserAction {
  id: string;
  userId?: string; // Optional for anonymous analysis
  sessionId: string;
  action: string;
  component: string;
  page: string;
  timestamp: Date;
  duration?: number;
  metadata: Record<string, any>;
  coordinates?: { x: number; y: number };
  viewport?: { width: number; height: number };
}

export interface UserJourney {
  sessionId: string;
  userId?: string;
  startTime: Date;
  endTime?: Date;
  actions: UserAction[];
  completedGoals: string[];
  abandonedGoals: string[];
  engagementScore: number;
  aiInteractions: UserAction[];
}

export interface BehaviorPattern {
  id: string;
  pattern: string;
  frequency: number;
  userSegment: string;
  impact: 'positive' | 'negative' | 'neutral';
  confidence: number;
  examples: UserJourney[];
  recommendations: string[];
}

export interface AgenticWorkflowMetrics {
  aiFeatureUsage: Record<string, number>;
  conversionRates: Record<string, number>;
  userSatisfactionScores: Record<string, number>;
  dropOffPoints: Array<{ step: string; rate: number }>;
  optimizationOpportunities: string[];
}

export class UserBehaviorAnalyzer {
  private openai: OpenAI;
  private supabase: any;
  private behaviorPatterns: Map<string, BehaviorPattern> = new Map();

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    this.supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!
    );
  }

  /**
   * Analyze user behavior patterns from action logs
   */
  async analyzeUserBehavior(
    userJourneys: UserJourney[],
    timeRange: { start: Date; end: Date }
  ): Promise<{
    patterns: BehaviorPattern[];
    agenticMetrics: AgenticWorkflowMetrics;
    anomalies: Array<{ journey: UserJourney; anomaly: string; severity: number }>;
    insights: string[];
  }> {
    console.log(`🎯 Analyzing ${userJourneys.length} user journeys...`);

    // Identify behavior patterns
    const patterns = await this.identifyBehaviorPatterns(userJourneys);

    // Calculate agentic workflow metrics
    const agenticMetrics = await this.calculateAgenticMetrics(userJourneys);

    // Detect behavioral anomalies
    const anomalies = await this.detectBehavioralAnomalies(userJourneys);

    // Generate insights
    const insights = await this.generateBehavioralInsights({
      patterns,
      agenticMetrics,
      anomalies,
      journeyCount: userJourneys.length,
      timeRange
    });

    return { patterns, agenticMetrics, anomalies, insights };
  }

  /**
   * Identify common behavior patterns using AI
   */
  private async identifyBehaviorPatterns(userJourneys: UserJourney[]): Promise<BehaviorPattern[]> {
    // Group journeys by similar action sequences
    const actionSequences = userJourneys.map(journey => ({
      sessionId: journey.sessionId,
      sequence: journey.actions.map(a => `${a.component}:${a.action}`).join(' -> '),
      completedGoals: journey.completedGoals,
      abandonedGoals: journey.abandonedGoals,
      engagementScore: journey.engagementScore,
      aiInteractions: journey.aiInteractions.length
    }));

    // Use AI to identify patterns
    const response = await this.openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are analyzing user behavior patterns for HeartConnect's AI-powered matchmaking platform.
          Identify meaningful patterns in user journeys that indicate:
          1. Successful engagement flows
          2. Abandonment patterns
          3. AI feature adoption behaviors
          4. User struggle points
          5. High-value user segments
          
          Focus on patterns that affect the agentic (AI-driven) user experience.`
        },
        {
          role: "user",
          content: `Analyze these user action sequences and identify top patterns:
          ${JSON.stringify(actionSequences.slice(0, 50), null, 2)}
          
          Return as JSON array with: pattern, userSegment, impact, confidence, recommendations`
        }
      ],
      max_tokens: 1500
    });

    try {
      const aiPatterns = JSON.parse(response.choices[0].message.content || '[]');
      
      return aiPatterns.map((p: any, index: number) => ({
        id: `pattern-${Date.now()}-${index}`,
        pattern: p.pattern || 'Unknown pattern',
        frequency: this.calculatePatternFrequency(p.pattern, actionSequences),
        userSegment: p.userSegment || 'General',
        impact: p.impact || 'neutral',
        confidence: p.confidence || 50,
        examples: userJourneys.slice(0, 3), // Include sample journeys
        recommendations: p.recommendations || []
      }));
    } catch (error) {
      console.error('Failed to parse behavior patterns:', error);
      return [];
    }
  }

  private calculatePatternFrequency(pattern: string, sequences: any[]): number {
    // Simple pattern matching - could be enhanced with ML
    const patternWords = pattern.toLowerCase().split(' ');
    return sequences.filter(seq => 
      patternWords.some(word => seq.sequence.toLowerCase().includes(word))
    ).length;
  }

  /**
   * Calculate metrics specific to agentic workflows
   */
  private async calculateAgenticMetrics(userJourneys: UserJourney[]): Promise<AgenticWorkflowMetrics> {
    const aiFeatures = [
      'ai-matchmaking',
      'compatibility-analysis',
      'personalized-recommendations',
      'acharya-chatbot',
      'predictive-insights',
      'automated-coaching'
    ];

    const aiFeatureUsage: Record<string, number> = {};
    const conversionRates: Record<string, number> = {};
    const userSatisfactionScores: Record<string, number> = {};
    const dropOffPoints: Array<{ step: string; rate: number }> = [];

    // Calculate AI feature usage
    for (const feature of aiFeatures) {
      const usageCount = userJourneys.reduce((count, journey) => 
        count + journey.aiInteractions.filter(action => 
          action.component.includes(feature) || action.action.includes(feature)
        ).length, 0
      );
      aiFeatureUsage[feature] = usageCount;
    }

    // Calculate conversion rates for key AI workflows
    const aiWorkflows = ['onboarding', 'matching', 'conversation', 'coaching'];
    for (const workflow of aiWorkflows) {
      const completedJourneys = userJourneys.filter(j => 
        j.completedGoals.some(goal => goal.includes(workflow))
      ).length;
      const startedJourneys = userJourneys.filter(j => 
        j.actions.some(action => action.component.includes(workflow))
      ).length;
      
      conversionRates[workflow] = startedJourneys > 0 ? 
        (completedJourneys / startedJourneys) * 100 : 0;
    }

    // Analyze drop-off points
    const commonSteps = this.extractCommonSteps(userJourneys);
    for (const step of commonSteps) {
      const reachedStep = userJourneys.filter(j => 
        j.actions.some(a => a.component.includes(step) || a.action.includes(step))
      ).length;
      const completedAfterStep = userJourneys.filter(j => {
        const stepIndex = j.actions.findIndex(a => 
          a.component.includes(step) || a.action.includes(step)
        );
        return stepIndex >= 0 && j.actions.length > stepIndex + 1;
      }).length;

      if (reachedStep > 0) {
        dropOffPoints.push({
          step,
          rate: ((reachedStep - completedAfterStep) / reachedStep) * 100
        });
      }
    }

    // Calculate user satisfaction scores (based on engagement and completion)
    for (const feature of aiFeatures) {
      const relevantJourneys = userJourneys.filter(j => 
        j.aiInteractions.some(action => 
          action.component.includes(feature) || action.action.includes(feature)
        )
      );
      
      if (relevantJourneys.length > 0) {
        const avgEngagement = relevantJourneys.reduce((sum, j) => 
          sum + j.engagementScore, 0) / relevantJourneys.length;
        userSatisfactionScores[feature] = avgEngagement;
      }
    }

    // Generate optimization opportunities using AI
    const optimizationOpportunities = await this.identifyOptimizationOpportunities({
      aiFeatureUsage,
      conversionRates,
      dropOffPoints,
      userSatisfactionScores
    });

    return {
      aiFeatureUsage,
      conversionRates,
      userSatisfactionScores,
      dropOffPoints: dropOffPoints.sort((a, b) => b.rate - a.rate).slice(0, 10),
      optimizationOpportunities
    };
  }

  private extractCommonSteps(userJourneys: UserJourney[]): string[] {
    const stepCounts = new Map<string, number>();
    
    for (const journey of userJourneys) {
      for (const action of journey.actions) {
        const step = `${action.component}:${action.action}`;
        stepCounts.set(step, (stepCounts.get(step) || 0) + 1);
      }
    }

    // Return steps that appear in at least 10% of journeys
    const threshold = Math.max(1, userJourneys.length * 0.1);
    return Array.from(stepCounts.entries())
      .filter(([, count]) => count >= threshold)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 20)
      .map(([step]) => step);
  }

  private async identifyOptimizationOpportunities(metrics: {
    aiFeatureUsage: Record<string, number>;
    conversionRates: Record<string, number>;
    dropOffPoints: Array<{ step: string; rate: number }>;
    userSatisfactionScores: Record<string, number>;
  }): Promise<string[]> {
    const response = await this.openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert UX analyst specializing in AI-powered applications.
          Based on these metrics, identify specific optimization opportunities that would:
          1. Increase AI feature adoption
          2. Reduce user drop-off rates
          3. Improve user satisfaction with agentic features
          4. Enhance overall user engagement`
        },
        {
          role: "user",
          content: JSON.stringify(metrics, null, 2)
        }
      ],
      max_tokens: 800
    });

    try {
      return JSON.parse(response.choices[0].message.content || '[]');
    } catch {
      return [response.choices[0].message.content || 'Optimization opportunities available'];
    }
  }

  /**
   * Detect behavioral anomalies that might indicate issues
   */
  private async detectBehavioralAnomalies(
    userJourneys: UserJourney[]
  ): Promise<Array<{ journey: UserJourney; anomaly: string; severity: number }>> {
    const anomalies = [];

    for (const journey of userJourneys) {
      // Check for various anomaly indicators
      const anomalyChecks = [
        this.checkExcessiveBacktracking(journey),
        this.checkAbnormalSessionDuration(journey, userJourneys),
        this.checkErrorProneBehavior(journey),
        this.checkAIFeatureAvoidance(journey),
        this.checkRapidAbandonmentPattern(journey)
      ];

      for (const check of anomalyChecks) {
        if (check.detected) {
          anomalies.push({
            journey,
            anomaly: check.description,
            severity: check.severity
          });
        }
      }
    }

    // Sort by severity and return top anomalies
    return anomalies
      .sort((a, b) => b.severity - a.severity)
      .slice(0, 50); // Limit to top 50 anomalies
  }

  private checkExcessiveBacktracking(journey: UserJourney): { detected: boolean; description: string; severity: number } {
    const backActions = journey.actions.filter(a => 
      a.action.includes('back') || a.action.includes('previous')
    ).length;
    
    const backtrackingRate = journey.actions.length > 0 ? 
      (backActions / journey.actions.length) : 0;

    return {
      detected: backtrackingRate > 0.3, // More than 30% back actions
      description: `Excessive backtracking detected (${(backtrackingRate * 100).toFixed(1)}% of actions)`,
      severity: Math.min(100, backtrackingRate * 200)
    };
  }

  private checkAbnormalSessionDuration(
    journey: UserJourney, 
    allJourneys: UserJourney[]
  ): { detected: boolean; description: string; severity: number } {
    if (!journey.endTime) return { detected: false, description: '', severity: 0 };

    const duration = journey.endTime.getTime() - journey.startTime.getTime();
    const avgDuration = allJourneys
      .filter(j => j.endTime)
      .reduce((sum, j) => sum + (j.endTime!.getTime() - j.startTime.getTime()), 0) / 
      allJourneys.filter(j => j.endTime).length;

    const isAbnormal = duration > avgDuration * 3 || duration < avgDuration * 0.1;

    return {
      detected: isAbnormal,
      description: `Abnormal session duration: ${duration}ms vs avg ${avgDuration.toFixed(0)}ms`,
      severity: Math.min(100, Math.abs(duration - avgDuration) / avgDuration * 50)
    };
  }

  private checkErrorProneBehavior(journey: UserJourney): { detected: boolean; description: string; severity: number } {
    const errorActions = journey.actions.filter(a => 
      a.action.includes('error') || 
      a.action.includes('retry') || 
      a.action.includes('failed')
    ).length;

    return {
      detected: errorActions > 3,
      description: `High error rate: ${errorActions} error-related actions`,
      severity: Math.min(100, errorActions * 20)
    };
  }

  private checkAIFeatureAvoidance(journey: UserJourney): { detected: boolean; description: string; severity: number } {
    const totalActions = journey.actions.length;
    const aiInteractions = journey.aiInteractions.length;
    const avoidanceRate = totalActions > 10 && aiInteractions === 0;

    return {
      detected: avoidanceRate,
      description: `AI feature avoidance: ${totalActions} total actions, ${aiInteractions} AI interactions`,
      severity: totalActions > 20 ? 70 : 40
    };
  }

  private checkRapidAbandonmentPattern(journey: UserJourney): { detected: boolean; description: string; severity: number } {
    const hasRapidAbandonment = journey.actions.length < 3 && 
                              journey.abandonedGoals.length > 0;

    return {
      detected: hasRapidAbandonment,
      description: `Rapid abandonment: ${journey.actions.length} actions, ${journey.abandonedGoals.length} abandoned goals`,
      severity: 60
    };
  }

  /**
   * Generate behavioral insights using AI analysis
   */
  private async generateBehavioralInsights(context: {
    patterns: BehaviorPattern[];
    agenticMetrics: AgenticWorkflowMetrics;
    anomalies: Array<{ journey: UserJourney; anomaly: string; severity: number }>;
    journeyCount: number;
    timeRange: { start: Date; end: Date };
  }): Promise<string[]> {
    const response = await this.openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a UX research expert analyzing user behavior for HeartConnect's AI-powered matchmaking platform.
          Generate strategic insights that help improve:
          1. AI feature adoption and engagement
          2. User onboarding and retention
          3. Conversion rates for key workflows
          4. Overall user experience with agentic features
          
          Provide specific, actionable insights backed by the data.`
        },
        {
          role: "user",
          content: JSON.stringify({
            patternCount: context.patterns.length,
            topPatterns: context.patterns.slice(0, 5),
            agenticMetrics: context.agenticMetrics,
            anomalyCount: context.anomalies.length,
            severityLevel: context.anomalies.slice(0, 10).reduce((sum, a) => sum + a.severity, 0) / Math.min(10, context.anomalies.length),
            journeyCount: context.journeyCount,
            timeRange: context.timeRange
          }, null, 2)
        }
      ],
      max_tokens: 1200
    });

    try {
      return JSON.parse(response.choices[0].message.content || '[]');
    } catch {
      return [response.choices[0].message.content || 'Behavioral insights generated'];
    }
  }

  /**
   * Track user actions in real-time
   */
  trackUserAction(action: Omit<UserAction, 'id' | 'timestamp'>): void {
    const userAction: UserAction = {
      ...action,
      id: `action-${Date.now()}-${Math.random()}`,
      timestamp: new Date()
    };

    // Store action for analysis
    this.storeUserAction(userAction);
  }

  private async storeUserAction(action: UserAction): Promise<void> {
    try {
      await this.supabase.from('user_behavior_actions').insert({
        id: action.id,
        user_id: action.userId,
        session_id: action.sessionId,
        action: action.action,
        component: action.component,
        page: action.page,
        timestamp: action.timestamp.toISOString(),
        duration: action.duration,
        metadata: action.metadata,
        coordinates: action.coordinates,
        viewport: action.viewport
      });
    } catch (error) {
      console.error('Failed to store user action:', error);
    }
  }

  /**
   * Generate user journey from stored actions
   */
  async getUserJourney(sessionId: string): Promise<UserJourney | null> {
    try {
      const { data: actions, error } = await this.supabase
        .from('user_behavior_actions')
        .select('*')
        .eq('session_id', sessionId)
        .order('timestamp', { ascending: true });

      if (error || !actions?.length) return null;

      const userActions: UserAction[] = actions.map(a => ({
        id: a.id,
        userId: a.user_id,
        sessionId: a.session_id,
        action: a.action,
        component: a.component,
        page: a.page,
        timestamp: new Date(a.timestamp),
        duration: a.duration,
        metadata: a.metadata || {},
        coordinates: a.coordinates,
        viewport: a.viewport
      }));

      return {
        sessionId,
        userId: userActions[0].userId,
        startTime: userActions[0].timestamp,
        endTime: userActions[userActions.length - 1].timestamp,
        actions: userActions,
        completedGoals: this.extractCompletedGoals(userActions),
        abandonedGoals: this.extractAbandonedGoals(userActions),
        engagementScore: this.calculateEngagementScore(userActions),
        aiInteractions: userActions.filter(a => 
          a.component.toLowerCase().includes('ai') ||
          a.action.toLowerCase().includes('ai') ||
          a.component.includes('acharya') ||
          a.component.includes('recommendation')
        )
      };
    } catch (error) {
      console.error('Failed to get user journey:', error);
      return null;
    }
  }

  private extractCompletedGoals(actions: UserAction[]): string[] {
    const completionActions = actions.filter(a => 
      a.action.includes('complete') || 
      a.action.includes('submit') || 
      a.action.includes('finish')
    );
    
    return completionActions.map(a => `${a.component}:${a.action}`);
  }

  private extractAbandonedGoals(actions: UserAction[]): string[] {
    const abandonmentActions = actions.filter(a => 
      a.action.includes('abandon') || 
      a.action.includes('exit') || 
      a.action.includes('close')
    );
    
    return abandonmentActions.map(a => `${a.component}:${a.action}`);
  }

  private calculateEngagementScore(actions: UserAction[]): number {
    // Simple engagement scoring algorithm
    let score = 0;
    
    // Base score for action count
    score += Math.min(actions.length * 2, 50);
    
    // Bonus for diverse actions
    const uniqueActions = new Set(actions.map(a => `${a.component}:${a.action}`)).size;
    score += uniqueActions * 3;
    
    // Bonus for longer session duration
    if (actions.length > 1) {
      const duration = actions[actions.length - 1].timestamp.getTime() - actions[0].timestamp.getTime();
      score += Math.min(duration / 60000, 20); // Max 20 points for duration
    }
    
    // Bonus for AI interactions
    const aiInteractions = actions.filter(a => 
      a.component.toLowerCase().includes('ai') ||
      a.action.toLowerCase().includes('ai')
    ).length;
    score += aiInteractions * 5;

    return Math.min(100, score);
  }
}

export default UserBehaviorAnalyzer;