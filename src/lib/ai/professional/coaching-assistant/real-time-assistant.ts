import { OpenAI } from 'openai';

interface SessionContext {
  sessionId: string;
  coachId: string;
  clientIds: string[];
  sessionType: 'individual' | 'couple' | 'group';
  startTime: Date;
  currentPhase: SessionPhase;
  culturalContext?: CulturalContext;
}

interface CulturalContext {
  primaryCulture?: string;
  secondaryCultures?: string[];
  religiousBackground?: string[];
  languagePreferences?: string[];
  culturalSensitivities?: string[];
  communicationStyle?: 'direct' | 'indirect' | 'high_context' | 'low_context';
}

interface SessionPhase {
  phase: 'opening' | 'assessment' | 'intervention' | 'practice' | 'closing';
  timeInPhase: number;
  objectives: string[];
  completedObjectives: string[];
}

interface RealTimeInsight {
  id: string;
  timestamp: Date;
  type: 'intervention_timing' | 'cultural_sensitivity' | 'engagement_pattern' | 'progress_indicator';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  message: string;
  recommendations: string[];
  confidence: number;
  culturalConsiderations?: string[];
}

interface ClientBehaviorPattern {
  clientId: string;
  patterns: {
    engagement: 'high' | 'medium' | 'low' | 'disengaged';
    emotionalState: 'positive' | 'neutral' | 'distressed' | 'resistant';
    communicationStyle: 'verbal' | 'non_verbal' | 'mixed';
    responseToInterventions: 'receptive' | 'neutral' | 'resistant';
  };
  triggers: string[];
  strengths: string[];
  culturalFactors?: string[];
}

export class RealTimeCoachingAssistant {
  private openai: OpenAI;
  private sessionContexts = new Map<string, SessionContext>();
  private behaviorPatterns = new Map<string, ClientBehaviorPattern>();
  private culturalGuidance = new Map<string, any>();

  constructor(apiKey: string) {
    this.openai = new OpenAI({ apiKey });
    this.initializeCulturalGuidance();
  }

  private initializeCulturalGuidance() {
    this.culturalGuidance.set('communication_styles', {
      high_context: {
        characteristics: ['Indirect communication', 'Non-verbal cues important', 'Relationship-focused'],
        coaching_adaptations: ['Allow for silence', 'Pay attention to body language', 'Build rapport first']
      },
      low_context: {
        characteristics: ['Direct communication', 'Explicit messages', 'Task-focused'],
        coaching_adaptations: ['Be direct and clear', 'Provide specific feedback', 'Focus on objectives']
      }
    });

    this.culturalGuidance.set('religious_considerations', {
      islam: {
        considerations: ['Gender interaction guidelines', 'Prayer times', 'Family structure importance'],
        coaching_adaptations: ['Respect prayer schedules', 'Consider family dynamics', 'Gender-appropriate interactions']
      },
      christianity: {
        considerations: ['Marriage sanctity', 'Forgiveness concepts', 'Community support'],
        coaching_adaptations: ['Incorporate spiritual resources', 'Emphasize commitment', 'Include community support']
      },
      buddhism: {
        considerations: ['Mindfulness practices', 'Suffering understanding', 'Compassion emphasis'],
        coaching_adaptations: ['Use mindfulness techniques', 'Focus on understanding', 'Emphasize compassion']
      }
    });
  }

  async startSession(context: SessionContext): Promise<void> {
    this.sessionContexts.set(context.sessionId, context);
    
    // Initialize cultural context analysis
    if (context.culturalContext) {
      await this.analyzeCulturalContext(context.sessionId, context.culturalContext);
    }

    // Set up real-time monitoring
    this.initializeRealTimeMonitoring(context.sessionId);
  }

  async analyzeSessionMoment(
    sessionId: string, 
    transcript: string, 
    behaviorObservations: any,
    timestamp: Date
  ): Promise<RealTimeInsight[]> {
    const context = this.sessionContexts.get(sessionId);
    if (!context) throw new Error('Session not found');

    const insights: RealTimeInsight[] = [];

    // Analyze for intervention timing
    const interventionInsight = await this.analyzeInterventionTiming(
      context, transcript, behaviorObservations, timestamp
    );
    if (interventionInsight) insights.push(interventionInsight);

    // Cultural sensitivity check
    const culturalInsight = await this.checkCulturalSensitivity(
      context, transcript, timestamp
    );
    if (culturalInsight) insights.push(culturalInsight);

    // Client engagement analysis
    const engagementInsights = await this.analyzeClientEngagement(
      context, transcript, behaviorObservations, timestamp
    );
    insights.push(...engagementInsights);

    // Progress indicator analysis
    const progressInsight = await this.analyzeProgressIndicators(
      context, transcript, behaviorObservations, timestamp
    );
    if (progressInsight) insights.push(progressInsight);

    return insights;
  }

  private async analyzeInterventionTiming(
    context: SessionContext,
    transcript: string,
    behaviors: any,
    timestamp: Date
  ): Promise<RealTimeInsight | null> {
    const prompt = `
Analyze this coaching session moment for optimal intervention timing:

Session Type: ${context.sessionType}
Current Phase: ${context.currentPhase.phase}
Time in Phase: ${context.currentPhase.timeInPhase} minutes
Phase Objectives: ${context.currentPhase.objectives.join(', ')}

Recent Transcript:
${transcript}

Client Behaviors:
${JSON.stringify(behaviors, null, 2)}

Cultural Context: ${JSON.stringify(context.culturalContext, null, 2)}

Determine:
1. Is this an optimal moment for intervention?
2. What type of intervention would be most effective?
3. Are there cultural considerations for timing?
4. What are the risks of intervening now vs. waiting?

Provide specific, actionable recommendations.
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3
      });

      const analysis = response.choices[0].message.content;
      if (!analysis) return null;

      // Parse AI response and determine if intervention is recommended
      const shouldIntervene = analysis.includes('recommend intervention') || 
                             analysis.includes('optimal moment');

      if (shouldIntervene) {
        return {
          id: `intervention_${timestamp.getTime()}`,
          timestamp,
          type: 'intervention_timing',
          priority: this.determinePriority(analysis),
          message: this.extractMainMessage(analysis),
          recommendations: this.extractRecommendations(analysis),
          confidence: this.calculateConfidence(analysis),
          culturalConsiderations: this.extractCulturalConsiderations(analysis)
        };
      }

      return null;
    } catch (error) {
      console.error('Error analyzing intervention timing:', error);
      return null;
    }
  }

  private async checkCulturalSensitivity(
    context: SessionContext,
    transcript: string,
    timestamp: Date
  ): Promise<RealTimeInsight | null> {
    if (!context.culturalContext) return null;

    const culturalGuidelines = this.getCulturalGuidelines(context.culturalContext);
    
    const prompt = `
Review this coaching interaction for cultural sensitivity:

Cultural Context:
${JSON.stringify(context.culturalContext, null, 2)}

Cultural Guidelines:
${JSON.stringify(culturalGuidelines, null, 2)}

Recent Transcript:
${transcript}

Identify:
1. Any potential cultural insensitivity
2. Missed opportunities for cultural adaptation
3. Successful cultural responsiveness
4. Recommendations for improvement

Focus on practical, actionable guidance.
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2
      });

      const analysis = response.choices[0].message.content;
      if (!analysis) return null;

      const needsAttention = analysis.includes('potential insensitivity') ||
                            analysis.includes('missed opportunity') ||
                            analysis.includes('recommend adjustment');

      if (needsAttention) {
        return {
          id: `cultural_${timestamp.getTime()}`,
          timestamp,
          type: 'cultural_sensitivity',
          priority: this.determinePriority(analysis),
          message: this.extractMainMessage(analysis),
          recommendations: this.extractRecommendations(analysis),
          confidence: this.calculateConfidence(analysis),
          culturalConsiderations: this.extractCulturalConsiderations(analysis)
        };
      }

      return null;
    } catch (error) {
      console.error('Error checking cultural sensitivity:', error);
      return null;
    }
  }

  private async analyzeClientEngagement(
    context: SessionContext,
    transcript: string,
    behaviors: any,
    timestamp: Date
  ): Promise<RealTimeInsight[]> {
    const insights: RealTimeInsight[] = [];

    for (const clientId of context.clientIds) {
      const pattern = this.behaviorPatterns.get(clientId);
      const clientBehavior = behaviors[clientId];

      if (pattern && clientBehavior) {
        const engagementInsight = this.analyzeEngagementPattern(
          clientId, pattern, clientBehavior, timestamp
        );
        
        if (engagementInsight) {
          insights.push(engagementInsight);
        }
      }
    }

    return insights;
  }

  private analyzeEngagementPattern(
    clientId: string,
    pattern: ClientBehaviorPattern,
    currentBehavior: any,
    timestamp: Date
  ): RealTimeInsight | null {
    // Detect significant changes in engagement
    const engagementChange = this.detectEngagementChange(pattern, currentBehavior);
    
    if (engagementChange.significant) {
      return {
        id: `engagement_${clientId}_${timestamp.getTime()}`,
        timestamp,
        type: 'engagement_pattern',
        priority: engagementChange.priority,
        message: `Client ${clientId} showing ${engagementChange.description}`,
        recommendations: engagementChange.recommendations,
        confidence: engagementChange.confidence
      };
    }

    return null;
  }

  private async analyzeProgressIndicators(
    context: SessionContext,
    transcript: string,
    behaviors: any,
    timestamp: Date
  ): Promise<RealTimeInsight | null> {
    const prompt = `
Analyze this coaching session moment for progress indicators:

Session Objectives:
${context.currentPhase.objectives.join(', ')}

Completed Objectives:
${context.currentPhase.completedObjectives.join(', ')}

Recent Transcript:
${transcript}

Client Behaviors:
${JSON.stringify(behaviors, null, 2)}

Identify:
1. Signs of progress toward objectives
2. Breakthrough moments
3. Resistance patterns
4. Readiness for next steps

Provide specific progress indicators and recommendations.
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3
      });

      const analysis = response.choices[0].message.content;
      if (!analysis) return null;

      const progressDetected = analysis.includes('progress indicator') ||
                              analysis.includes('breakthrough') ||
                              analysis.includes('readiness for next');

      if (progressDetected) {
        return {
          id: `progress_${timestamp.getTime()}`,
          timestamp,
          type: 'progress_indicator',
          priority: 'medium',
          message: this.extractMainMessage(analysis),
          recommendations: this.extractRecommendations(analysis),
          confidence: this.calculateConfidence(analysis)
        };
      }

      return null;
    } catch (error) {
      console.error('Error analyzing progress indicators:', error);
      return null;
    }
  }

  private async analyzeCulturalContext(sessionId: string, context: CulturalContext): Promise<void> {
    // Store cultural analysis for session
    const culturalGuidelines = this.getCulturalGuidelines(context);
    
    // Update session context with enhanced cultural guidance
    const sessionContext = this.sessionContexts.get(sessionId);
    if (sessionContext) {
      sessionContext.culturalContext = {
        ...context,
        guidelines: culturalGuidelines
      } as any;
    }
  }

  private getCulturalGuidelines(context: CulturalContext): any {
    const guidelines: any = {};

    if (context.communicationStyle) {
      guidelines.communication = this.culturalGuidance.get('communication_styles')[context.communicationStyle];
    }

    if (context.religiousBackground) {
      guidelines.religious = context.religiousBackground.map(religion => 
        this.culturalGuidance.get('religious_considerations')[religion.toLowerCase()]
      ).filter(Boolean);
    }

    return guidelines;
  }

  private initializeRealTimeMonitoring(sessionId: string): void {
    // Set up periodic analysis intervals
    const monitoringInterval = setInterval(() => {
      this.performPeriodicCheck(sessionId);
    }, 30000); // Every 30 seconds

    // Store interval ID for cleanup
    const context = this.sessionContexts.get(sessionId);
    if (context) {
      (context as any).monitoringInterval = monitoringInterval;
    }
  }

  private async performPeriodicCheck(sessionId: string): Promise<void> {
    const context = this.sessionContexts.get(sessionId);
    if (!context) return;

    // Check session phase progression
    context.currentPhase.timeInPhase += 0.5; // 30 seconds

    // Suggest phase transitions if appropriate
    if (this.shouldSuggestPhaseTransition(context)) {
      // Generate phase transition suggestion
    }
  }

  private shouldSuggestPhaseTransition(context: SessionContext): boolean {
    const { phase, timeInPhase, objectives, completedObjectives } = context.currentPhase;
    
    // Basic time-based suggestions
    if (phase === 'opening' && timeInPhase > 15) return true;
    if (phase === 'assessment' && timeInPhase > 30) return true;
    
    // Objective-based suggestions
    const completionRate = completedObjectives.length / objectives.length;
    if (completionRate >= 0.8) return true;

    return false;
  }

  private detectEngagementChange(pattern: ClientBehaviorPattern, current: any): any {
    // Simple engagement change detection logic
    const previousEngagement = pattern.patterns.engagement;
    const currentEngagement = current.engagement;

    if (previousEngagement !== currentEngagement) {
      const isDecline = this.isEngagementDecline(previousEngagement, currentEngagement);
      
      return {
        significant: true,
        priority: isDecline ? 'high' : 'medium',
        description: `${previousEngagement} to ${currentEngagement} engagement`,
        recommendations: this.getEngagementRecommendations(currentEngagement, isDecline),
        confidence: 0.75
      };
    }

    return { significant: false };
  }

  private isEngagementDecline(previous: string, current: string): boolean {
    const engagementLevels = { high: 3, medium: 2, low: 1, disengaged: 0 };
    return (engagementLevels as any)[current] < (engagementLevels as any)[previous];
  }

  private getEngagementRecommendations(engagement: string, isDecline: boolean): string[] {
    if (engagement === 'disengaged') {
      return [
        'Consider a brief check-in',
        'Shift to more interactive approach',
        'Address potential barriers to engagement'
      ];
    }
    
    if (engagement === 'low' && isDecline) {
      return [
        'Adjust communication style',
        'Introduce more relevant examples',
        'Check for understanding'
      ];
    }

    return ['Continue current approach', 'Monitor for changes'];
  }

  private determinePriority(analysis: string): 'low' | 'medium' | 'high' | 'urgent' {
    if (analysis.includes('urgent') || analysis.includes('immediate')) return 'urgent';
    if (analysis.includes('important') || analysis.includes('significant')) return 'high';
    if (analysis.includes('consider') || analysis.includes('suggest')) return 'medium';
    return 'low';
  }

  private extractMainMessage(analysis: string): string {
    // Simple extraction - in practice would use more sophisticated NLP
    const sentences = analysis.split('. ');
    return sentences[0] || 'Analysis available';
  }

  private extractRecommendations(analysis: string): string[] {
    // Extract numbered or bulleted recommendations
    const recommendations: string[] = [];
    const lines = analysis.split('\n');
    
    for (const line of lines) {
      if (line.match(/^\d+\./) || line.startsWith('- ') || line.startsWith('* ')) {
        recommendations.push(line.replace(/^\d+\.\s*/, '').replace(/^[-*]\s*/, ''));
      }
    }

    return recommendations.length > 0 ? recommendations : ['Continue monitoring'];
  }

  private extractCulturalConsiderations(analysis: string): string[] {
    const considerations: string[] = [];
    const culturalKeywords = ['cultural', 'culture', 'religious', 'spiritual', 'traditional'];
    
    const sentences = analysis.split('. ');
    for (const sentence of sentences) {
      if (culturalKeywords.some(keyword => sentence.toLowerCase().includes(keyword))) {
        considerations.push(sentence.trim());
      }
    }

    return considerations;
  }

  private calculateConfidence(analysis: string): number {
    // Simple confidence calculation based on certainty indicators
    const certaintyIndicators = ['definitely', 'clearly', 'strongly', 'likely'];
    const uncertaintyIndicators = ['might', 'perhaps', 'possibly', 'potentially'];
    
    let confidence = 0.5; // baseline
    
    for (const indicator of certaintyIndicators) {
      if (analysis.toLowerCase().includes(indicator)) {
        confidence += 0.1;
      }
    }
    
    for (const indicator of uncertaintyIndicators) {
      if (analysis.toLowerCase().includes(indicator)) {
        confidence -= 0.1;
      }
    }

    return Math.max(0.1, Math.min(0.9, confidence));
  }

  async endSession(sessionId: string): Promise<void> {
    const context = this.sessionContexts.get(sessionId);
    if (!context) return;

    // Clean up monitoring
    if ((context as any).monitoringInterval) {
      clearInterval((context as any).monitoringInterval);
    }

    // Remove session context
    this.sessionContexts.delete(sessionId);
  }

  // Update behavior patterns based on session observations
  updateBehaviorPattern(clientId: string, observations: Partial<ClientBehaviorPattern>): void {
    const existing = this.behaviorPatterns.get(clientId);
    if (existing) {
      this.behaviorPatterns.set(clientId, { ...existing, ...observations });
    } else {
      this.behaviorPatterns.set(clientId, observations as ClientBehaviorPattern);
    }
  }
}