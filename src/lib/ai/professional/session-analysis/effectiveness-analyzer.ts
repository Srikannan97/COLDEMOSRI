import { OpenAI } from 'openai';

interface SessionData {
  id: string;
  coachId: string;
  clientIds: string[];
  sessionType: 'individual' | 'couple' | 'group';
  duration: number; // in minutes
  transcript: string;
  objectives: string[];
  interventions: SessionIntervention[];
  clientFeedback?: ClientFeedback[];
  coachNotes: string;
  culturalContext?: any;
  timestamp: Date;
}

interface SessionIntervention {
  id: string;
  type: 'question' | 'reframe' | 'technique' | 'homework' | 'challenge' | 'support';
  timestamp: number; // minutes from session start
  description: string;
  clientResponse: 'engaged' | 'resistant' | 'neutral' | 'breakthrough';
  effectiveness: number; // 1-10 scale
}

interface ClientFeedback {
  clientId: string;
  sessionRating: number; // 1-10
  helpfulnessRating: number; // 1-10
  comfortLevel: number; // 1-10
  progressFeeling: number; // 1-10
  specificFeedback?: string;
  culturalSensitivityRating?: number; // 1-10
}

interface EffectivenessAnalysis {
  overallScore: number; // 1-100
  dimensions: {
    objectiveAchievement: number;
    clientEngagement: number;
    interventionEffectiveness: number;
    culturalSensitivity: number;
    coachingSkills: number;
    clientProgress: number;
  };
  strengths: string[];
  improvementAreas: string[];
  specificRecommendations: Recommendation[];
  progressIndicators: ProgressIndicator[];
  culturalEffectiveness?: CulturalEffectivenessAnalysis;
}

interface Recommendation {
  category: 'technique' | 'timing' | 'cultural' | 'engagement' | 'structure';
  priority: 'low' | 'medium' | 'high' | 'critical';
  recommendation: string;
  rationale: string;
  implementation: string[];
}

interface ProgressIndicator {
  indicator: string;
  evidence: string[];
  confidence: number;
  trend: 'improving' | 'stable' | 'declining';
}

interface CulturalEffectivenessAnalysis {
  culturalAwareness: number; // 1-10
  adaptationQuality: number; // 1-10
  sensitivityDemonstrated: boolean;
  culturalMisses: string[];
  culturalStrengths: string[];
  improvementSuggestions: string[];
}

interface CoachPerformanceMetrics {
  coachId: string;
  period: 'week' | 'month' | 'quarter' | 'year';
  sessionCount: number;
  averageEffectiveness: number;
  trendAnalysis: {
    overallTrend: 'improving' | 'stable' | 'declining';
    dimensionTrends: Record<string, 'improving' | 'stable' | 'declining'>;
  };
  clientSatisfaction: {
    average: number;
    trend: 'improving' | 'stable' | 'declining';
  };
  strengths: string[];
  developmentAreas: string[];
}

export class SessionEffectivenessAnalyzer {
  private openai: OpenAI;
  private sessionHistory = new Map<string, SessionData[]>();
  private coachMetrics = new Map<string, CoachPerformanceMetrics>();

  constructor(apiKey: string) {
    this.openai = new OpenAI({ apiKey });
  }

  async analyzeSession(sessionData: SessionData): Promise<EffectivenessAnalysis> {
    // Store session in history
    this.storeSessionData(sessionData);

    // Comprehensive session analysis
    const analysis = await this.performComprehensiveAnalysis(sessionData);
    
    // Update coach metrics
    await this.updateCoachMetrics(sessionData.coachId, analysis);

    return analysis;
  }

  private async performComprehensiveAnalysis(session: SessionData): Promise<EffectivenessAnalysis> {
    // Parallel analysis of different dimensions
    const [
      objectiveAnalysis,
      engagementAnalysis,
      interventionAnalysis,
      culturalAnalysis,
      skillsAnalysis,
      progressAnalysis
    ] = await Promise.all([
      this.analyzeObjectiveAchievement(session),
      this.analyzeClientEngagement(session),
      this.analyzeInterventionEffectiveness(session),
      this.analyzeCulturalEffectiveness(session),
      this.analyzeCoachingSkills(session),
      this.analyzeClientProgress(session)
    ]);

    // Calculate overall score
    const dimensions = {
      objectiveAchievement: objectiveAnalysis.score,
      clientEngagement: engagementAnalysis.score,
      interventionEffectiveness: interventionAnalysis.score,
      culturalSensitivity: culturalAnalysis?.score || 85, // Default if no cultural context
      coachingSkills: skillsAnalysis.score,
      clientProgress: progressAnalysis.score
    };

    const overallScore = this.calculateOverallScore(dimensions);

    // Generate comprehensive recommendations
    const recommendations = await this.generateRecommendations(
      session, dimensions, {
        objectiveAnalysis,
        engagementAnalysis,
        interventionAnalysis,
        culturalAnalysis,
        skillsAnalysis,
        progressAnalysis
      }
    );

    return {
      overallScore,
      dimensions,
      strengths: this.extractStrengths([
        objectiveAnalysis, engagementAnalysis, interventionAnalysis,
        culturalAnalysis, skillsAnalysis, progressAnalysis
      ]),
      improvementAreas: this.extractImprovementAreas([
        objectiveAnalysis, engagementAnalysis, interventionAnalysis,
        culturalAnalysis, skillsAnalysis, progressAnalysis
      ]),
      specificRecommendations: recommendations,
      progressIndicators: progressAnalysis.indicators,
      culturalEffectiveness: culturalAnalysis
    };
  }

  private async analyzeObjectiveAchievement(session: SessionData): Promise<any> {
    const prompt = `
Analyze how well this coaching session achieved its stated objectives:

Session Objectives:
${session.objectives.join('\n- ')}

Session Transcript:
${session.transcript}

Coach Notes:
${session.coachNotes}

Client Feedback:
${JSON.stringify(session.clientFeedback, null, 2)}

Assess:
1. Which objectives were fully achieved?
2. Which objectives were partially achieved?
3. Which objectives were not addressed?
4. Were there unexpected positive outcomes?
5. Rate objective achievement (1-100)

Provide specific evidence for each assessment.
`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3
    });

    const analysis = response.choices[0].message.content;
    return this.parseObjectiveAnalysis(analysis || '');
  }

  private async analyzeClientEngagement(session: SessionData): Promise<any> {
    const prompt = `
Analyze client engagement throughout this coaching session:

Session Duration: ${session.duration} minutes
Transcript: ${session.transcript}

Interventions and Client Responses:
${session.interventions.map(i => 
  `${i.timestamp}min: ${i.type} - ${i.description} (Response: ${i.clientResponse})`
).join('\n')}

Client Feedback:
${JSON.stringify(session.clientFeedback, null, 2)}

Assess:
1. Overall engagement level (1-100)
2. Engagement patterns throughout session
3. Moments of high engagement
4. Moments of disengagement
5. Factors that influenced engagement
6. Cultural factors affecting engagement

Provide evidence-based analysis.
`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3
    });

    const analysis = response.choices[0].message.content;
    return this.parseEngagementAnalysis(analysis || '');
  }

  private async analyzeInterventionEffectiveness(session: SessionData): Promise<any> {
    const interventionAnalysis = await Promise.all(
      session.interventions.map(async (intervention) => {
        const prompt = `
Analyze the effectiveness of this specific coaching intervention:

Intervention Details:
- Type: ${intervention.type}
- Timing: ${intervention.timestamp} minutes into session
- Description: ${intervention.description}
- Client Response: ${intervention.clientResponse}
- Effectiveness Rating: ${intervention.effectiveness}/10

Session Context:
- Session Type: ${session.sessionType}
- Objectives: ${session.objectives.join(', ')}

Assess:
1. Was the intervention well-timed?
2. Was the intervention appropriate for the client?
3. Did it achieve its intended purpose?
4. What was the quality of execution?
5. Could it have been improved?

Provide specific feedback and suggestions.
`;

        const response = await this.openai.chat.completions.create({
          model: 'gpt-4',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3
        });

        return {
          intervention,
          analysis: response.choices[0].message.content
        };
      })
    );

    return this.parseInterventionAnalysis(interventionAnalysis);
  }

  private async analyzeCulturalEffectiveness(session: SessionData): Promise<CulturalEffectivenessAnalysis | null> {
    if (!session.culturalContext) return null;

    const prompt = `
Analyze the cultural effectiveness of this coaching session:

Cultural Context:
${JSON.stringify(session.culturalContext, null, 2)}

Session Transcript:
${session.transcript}

Coach Notes:
${session.coachNotes}

Client Feedback (including cultural sensitivity rating):
${JSON.stringify(session.clientFeedback, null, 2)}

Assess:
1. Cultural awareness demonstrated (1-10)
2. Quality of cultural adaptations (1-10)
3. Sensitivity to cultural nuances
4. Cultural misses or insensitive moments
5. Cultural strengths and good practices
6. Improvement suggestions for cultural competence

Focus on practical, actionable feedback.
`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3
    });

    const analysis = response.choices[0].message.content;
    return this.parseCulturalAnalysis(analysis || '');
  }

  private async analyzeCoachingSkills(session: SessionData): Promise<any> {
    const prompt = `
Analyze the coaching skills demonstrated in this session:

Session Transcript:
${session.transcript}

Interventions Used:
${session.interventions.map(i => `${i.type}: ${i.description}`).join('\n')}

Session Duration: ${session.duration} minutes
Client Feedback: ${JSON.stringify(session.clientFeedback, null, 2)}

Assess core coaching competencies:
1. Active Listening (evidence from transcript)
2. Powerful Questioning (quality and timing)
3. Creating Awareness (insights generated)
4. Designing Actions (practical next steps)
5. Managing Progress (session flow)
6. Establishing Trust (rapport building)
7. Maintaining Presence (coach presence)

Rate each competency 1-10 with specific evidence.
`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3
    });

    const analysis = response.choices[0].message.content;
    return this.parseSkillsAnalysis(analysis || '');
  }

  private async analyzeClientProgress(session: SessionData): Promise<any> {
    const prompt = `
Analyze client progress indicators from this coaching session:

Session Transcript:
${session.transcript}

Session Objectives:
${session.objectives.join('\n- ')}

Client Feedback:
${JSON.stringify(session.clientFeedback, null, 2)}

Coach Notes:
${session.coachNotes}

Identify:
1. Concrete progress indicators
2. Breakthrough moments
3. Insights gained by client
4. Behavior change commitments
5. Emotional shifts or growth
6. Skill development evidence
7. Confidence or readiness changes

Rate overall progress evidence (1-100) and provide trend assessment.
`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3
    });

    const analysis = response.choices[0].message.content;
    return this.parseProgressAnalysis(analysis || '');
  }

  private async generateRecommendations(
    session: SessionData,
    dimensions: any,
    analyses: any
  ): Promise<Recommendation[]> {
    const prompt = `
Generate specific, actionable recommendations for improving coaching effectiveness:

Session Performance:
- Objective Achievement: ${dimensions.objectiveAchievement}/100
- Client Engagement: ${dimensions.clientEngagement}/100
- Intervention Effectiveness: ${dimensions.interventionEffectiveness}/100
- Cultural Sensitivity: ${dimensions.culturalSensitivity}/100
- Coaching Skills: ${dimensions.coachingSkills}/100
- Client Progress: ${dimensions.clientProgress}/100

Session Details:
- Type: ${session.sessionType}
- Duration: ${session.duration} minutes
- Cultural Context: ${JSON.stringify(session.culturalContext, null, 2)}

Generate 5-8 specific recommendations covering:
1. Immediate improvements for next session
2. Skill development priorities
3. Cultural competence enhancements
4. Engagement strategies
5. Intervention refinements

Format as:
Category: [technique/timing/cultural/engagement/structure]
Priority: [low/medium/high/critical]
Recommendation: [specific action]
Rationale: [why this is important]
Implementation: [step-by-step how-to]
`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4
    });

    const analysis = response.choices[0].message.content;
    return this.parseRecommendations(analysis || '');
  }

  private calculateOverallScore(dimensions: any): number {
    const weights = {
      objectiveAchievement: 0.25,
      clientEngagement: 0.20,
      interventionEffectiveness: 0.20,
      culturalSensitivity: 0.10,
      coachingSkills: 0.15,
      clientProgress: 0.10
    };

    let totalScore = 0;
    for (const [dimension, score] of Object.entries(dimensions)) {
      totalScore += (score as number) * (weights as any)[dimension];
    }

    return Math.round(totalScore);
  }

  async getCoachPerformanceMetrics(
    coachId: string, 
    period: 'week' | 'month' | 'quarter' | 'year'
  ): Promise<CoachPerformanceMetrics | null> {
    return this.coachMetrics.get(`${coachId}_${period}`) || null;
  }

  async getSessionCorrelationAnalysis(coachId: string): Promise<any> {
    const sessions = this.sessionHistory.get(coachId) || [];
    if (sessions.length < 5) return null;

    const prompt = `
Analyze correlations and patterns across ${sessions.length} coaching sessions:

Session Data Summary:
${sessions.map((s, i) => `
Session ${i + 1}:
- Duration: ${s.duration}min
- Type: ${s.sessionType}
- Objectives: ${s.objectives.length}
- Interventions: ${s.interventions.length}
- Client Satisfaction: ${s.clientFeedback?.map(f => f.sessionRating).join(', ') || 'N/A'}
`).join('\n')}

Identify:
1. Patterns in session effectiveness
2. Optimal session length correlation
3. Most effective intervention types
4. Client satisfaction trends
5. Cultural adaptation patterns
6. Predictive factors for successful sessions

Provide data-driven insights and recommendations.
`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3
    });

    return this.parseCorrelationAnalysis(response.choices[0].message.content || '');
  }

  // Helper parsing methods
  private parseObjectiveAnalysis(analysis: string): any {
    // Extract score and details from analysis
    const scoreMatch = analysis.match(/(\d+)\/100|\b(\d+)\s*(?:out of 100|\/100|%)/);
    const score = scoreMatch ? parseInt(scoreMatch[1] || scoreMatch[2]) : 75;

    return {
      score,
      fullyAchieved: this.extractBulletPoints(analysis, 'fully achieved'),
      partiallyAchieved: this.extractBulletPoints(analysis, 'partially achieved'),
      notAddressed: this.extractBulletPoints(analysis, 'not addressed'),
      unexpectedOutcomes: this.extractBulletPoints(analysis, 'unexpected')
    };
  }

  private parseEngagementAnalysis(analysis: string): any {
    const scoreMatch = analysis.match(/(\d+)\/100|\b(\d+)\s*(?:out of 100|\/100|%)/);
    const score = scoreMatch ? parseInt(scoreMatch[1] || scoreMatch[2]) : 75;

    return {
      score,
      patterns: this.extractBulletPoints(analysis, 'pattern'),
      highEngagementMoments: this.extractBulletPoints(analysis, 'high engagement'),
      disengagementMoments: this.extractBulletPoints(analysis, 'disengagement'),
      influencingFactors: this.extractBulletPoints(analysis, 'factor')
    };
  }

  private parseInterventionAnalysis(interventionAnalyses: any[]): any {
    const totalEffectiveness = interventionAnalyses.reduce((sum, ia) => 
      sum + ia.intervention.effectiveness, 0) / interventionAnalyses.length;

    return {
      score: totalEffectiveness * 10,
      interventionBreakdown: interventionAnalyses,
      mostEffective: interventionAnalyses.reduce((best, current) => 
        current.intervention.effectiveness > best.intervention.effectiveness ? current : best),
      leastEffective: interventionAnalyses.reduce((worst, current) => 
        current.intervention.effectiveness < worst.intervention.effectiveness ? current : worst)
    };
  }

  private parseCulturalAnalysis(analysis: string): CulturalEffectivenessAnalysis {
    const awarenessMatch = analysis.match(/awareness[^\d]*(\d+)/i);
    const adaptationMatch = analysis.match(/adaptation[^\d]*(\d+)/i);

    return {
      culturalAwareness: awarenessMatch ? parseInt(awarenessMatch[1]) : 7,
      adaptationQuality: adaptationMatch ? parseInt(adaptationMatch[1]) : 7,
      sensitivityDemonstrated: analysis.toLowerCase().includes('sensitive'),
      culturalMisses: this.extractBulletPoints(analysis, 'miss'),
      culturalStrengths: this.extractBulletPoints(analysis, 'strength'),
      improvementSuggestions: this.extractBulletPoints(analysis, 'suggestion')
    };
  }

  private parseSkillsAnalysis(analysis: string): any {
    const skillScores = {
      activeListening: this.extractSkillScore(analysis, 'listening'),
      powerfulQuestioning: this.extractSkillScore(analysis, 'questioning'),
      creatingAwareness: this.extractSkillScore(analysis, 'awareness'),
      designingActions: this.extractSkillScore(analysis, 'actions'),
      managingProgress: this.extractSkillScore(analysis, 'progress'),
      establishingTrust: this.extractSkillScore(analysis, 'trust'),
      maintainingPresence: this.extractSkillScore(analysis, 'presence')
    };

    const averageScore = Object.values(skillScores).reduce((sum, score) => sum + score, 0) / 7;

    return {
      score: averageScore * 10,
      skillBreakdown: skillScores,
      strengths: this.extractBulletPoints(analysis, 'strength'),
      developmentAreas: this.extractBulletPoints(analysis, 'develop')
    };
  }

  private parseProgressAnalysis(analysis: string): any {
    const scoreMatch = analysis.match(/(\d+)\/100|\b(\d+)\s*(?:out of 100|\/100|%)/);
    const score = scoreMatch ? parseInt(scoreMatch[1] || scoreMatch[2]) : 75;

    return {
      score,
      indicators: this.extractProgressIndicators(analysis),
      breakthroughMoments: this.extractBulletPoints(analysis, 'breakthrough'),
      insights: this.extractBulletPoints(analysis, 'insight'),
      commitments: this.extractBulletPoints(analysis, 'commitment')
    };
  }

  private parseRecommendations(analysis: string): Recommendation[] {
    const recommendations: Recommendation[] = [];
    const sections = analysis.split(/(?=Category:|Priority:|Recommendation:|Rationale:|Implementation:)/i);

    let currentRec: Partial<Recommendation> = {};
    for (const section of sections) {
      if (section.startsWith('Category:')) {
        if (currentRec.category) {
          recommendations.push(currentRec as Recommendation);
          currentRec = {};
        }
        currentRec.category = this.extractValue(section, 'Category:') as any;
      } else if (section.startsWith('Priority:')) {
        currentRec.priority = this.extractValue(section, 'Priority:') as any;
      } else if (section.startsWith('Recommendation:')) {
        currentRec.recommendation = this.extractValue(section, 'Recommendation:');
      } else if (section.startsWith('Rationale:')) {
        currentRec.rationale = this.extractValue(section, 'Rationale:');
      } else if (section.startsWith('Implementation:')) {
        const impl = this.extractValue(section, 'Implementation:');
        currentRec.implementation = impl.split(/\n|\d+\./).filter(Boolean);
      }
    }

    if (currentRec.category) {
      recommendations.push(currentRec as Recommendation);
    }

    return recommendations;
  }

  private parseCorrelationAnalysis(analysis: string): any {
    return {
      patterns: this.extractBulletPoints(analysis, 'pattern'),
      optimalDuration: this.extractValue(analysis, 'optimal'),
      effectiveInterventions: this.extractBulletPoints(analysis, 'effective'),
      satisfactionTrends: this.extractBulletPoints(analysis, 'trend'),
      predictiveFactors: this.extractBulletPoints(analysis, 'predictive')
    };
  }

  // Utility methods
  private extractBulletPoints(text: string, keyword: string): string[] {
    const lines = text.split('\n');
    return lines
      .filter(line => line.toLowerCase().includes(keyword.toLowerCase()))
      .map(line => line.replace(/^[-*•]\s*/, '').trim())
      .filter(Boolean);
  }

  private extractSkillScore(text: string, skill: string): number {
    const regex = new RegExp(`${skill}[^\\d]*(\\d+)`, 'i');
    const match = text.match(regex);
    return match ? parseInt(match[1]) : 7;
  }

  private extractProgressIndicators(text: string): ProgressIndicator[] {
    const indicators: ProgressIndicator[] = [];
    const lines = text.split('\n');
    
    for (const line of lines) {
      if (line.includes('indicator') || line.includes('progress')) {
        indicators.push({
          indicator: line.trim(),
          evidence: [line],
          confidence: 0.7,
          trend: 'stable'
        });
      }
    }

    return indicators;
  }

  private extractValue(text: string, key: string): string {
    const lines = text.split('\n');
    for (const line of lines) {
      if (line.toLowerCase().includes(key.toLowerCase())) {
        return line.replace(new RegExp(key, 'i'), '').trim();
      }
    }
    return '';
  }

  private extractStrengths(analyses: any[]): string[] {
    const strengths: string[] = [];
    for (const analysis of analyses) {
      if (analysis && analysis.strengths) {
        strengths.push(...analysis.strengths);
      }
    }
    return [...new Set(strengths)]; // Remove duplicates
  }

  private extractImprovementAreas(analyses: any[]): string[] {
    const areas: string[] = [];
    for (const analysis of analyses) {
      if (analysis && analysis.developmentAreas) {
        areas.push(...analysis.developmentAreas);
      }
    }
    return [...new Set(areas)]; // Remove duplicates
  }

  private storeSessionData(session: SessionData): void {
    const sessions = this.sessionHistory.get(session.coachId) || [];
    sessions.push(session);
    
    // Keep last 50 sessions per coach
    if (sessions.length > 50) {
      sessions.shift();
    }
    
    this.sessionHistory.set(session.coachId, sessions);
  }

  private async updateCoachMetrics(coachId: string, analysis: EffectivenessAnalysis): Promise<void> {
    // Update coach performance metrics based on latest analysis
    // This would integrate with database in a real implementation
    const currentMetrics = this.coachMetrics.get(`${coachId}_month`) || {
      coachId,
      period: 'month' as const,
      sessionCount: 0,
      averageEffectiveness: 0,
      trendAnalysis: {
        overallTrend: 'stable' as const,
        dimensionTrends: {}
      },
      clientSatisfaction: {
        average: 0,
        trend: 'stable' as const
      },
      strengths: [],
      developmentAreas: []
    };

    currentMetrics.sessionCount += 1;
    currentMetrics.averageEffectiveness = 
      (currentMetrics.averageEffectiveness * (currentMetrics.sessionCount - 1) + analysis.overallScore) 
      / currentMetrics.sessionCount;

    this.coachMetrics.set(`${coachId}_month`, currentMetrics);
  }
}