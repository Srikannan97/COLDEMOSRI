import { OpenAI } from 'openai';

interface CoachingCompetency {
  id: string;
  name: string;
  category: 'core' | 'advanced' | 'specialized' | 'cultural';
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  assessmentCriteria: string[];
  developmentResources: DevelopmentResource[];
}

interface DevelopmentResource {
  type: 'course' | 'book' | 'workshop' | 'mentorship' | 'practice' | 'certification';
  title: string;
  provider: string;
  url?: string;
  duration?: string;
  cost?: 'free' | 'paid' | 'subscription';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  culturalFocus?: string[];
}

interface SkillAssessment {
  coachId: string;
  competencyId: string;
  currentLevel: number; // 1-10 scale
  targetLevel: number;
  assessmentDate: Date;
  evidence: string[];
  gaps: string[];
  strengths: string[];
  assessmentMethod: 'self' | 'peer' | 'supervisor' | 'client_feedback' | 'session_analysis';
}

interface DevelopmentPlan {
  coachId: string;
  planId: string;
  createdDate: Date;
  targetCompletionDate: Date;
  overallGoal: string;
  priorityCompetencies: PriorityCompetency[];
  developmentActivities: DevelopmentActivity[];
  milestones: Milestone[];
  progress: PlanProgress;
}

interface PriorityCompetency {
  competencyId: string;
  currentLevel: number;
  targetLevel: number;
  priority: 'critical' | 'high' | 'medium' | 'low';
  rationale: string;
  timeframe: string; // e.g., "3 months"
  culturalRelevance?: boolean;
}

interface DevelopmentActivity {
  id: string;
  competencyId: string;
  activityType: 'formal_learning' | 'practice' | 'mentorship' | 'peer_learning' | 'self_reflection';
  title: string;
  description: string;
  resources: DevelopmentResource[];
  estimatedDuration: string;
  completionCriteria: string[];
  status: 'not_started' | 'in_progress' | 'completed' | 'deferred';
  actualCompletionDate?: Date;
  reflection?: string;
}

interface Milestone {
  id: string;
  title: string;
  description: string;
  targetDate: Date;
  criteria: string[];
  status: 'pending' | 'achieved' | 'missed';
  actualDate?: Date;
  evidence?: string[];
}

interface PlanProgress {
  overallCompletion: number; // 0-100%
  competencyProgress: Record<string, number>;
  activitiesCompleted: number;
  totalActivities: number;
  milestonesAchieved: number;
  totalMilestones: number;
  lastUpdated: Date;
}

interface PeerComparison {
  coachId: string;
  competencyId: string;
  coachLevel: number;
  peerAverage: number;
  percentile: number;
  comparison: 'above_average' | 'average' | 'below_average';
  recommendations: string[];
}

interface CareerPathway {
  id: string;
  title: string;
  description: string;
  levels: CareerLevel[];
  culturalSpecialization?: boolean;
}

interface CareerLevel {
  level: string;
  title: string;
  description: string;
  requiredCompetencies: CompetencyRequirement[];
  experienceRequired: string;
  typicalRoles: string[];
  nextSteps: string[];
}

interface CompetencyRequirement {
  competencyId: string;
  minimumLevel: number;
  isRequired: boolean;
  weight: number; // Importance weight
}

export class ProfessionalDevelopmentAI {
  private openai: OpenAI;
  private competencies = new Map<string, CoachingCompetency>();
  private assessments = new Map<string, SkillAssessment[]>();
  private developmentPlans = new Map<string, DevelopmentPlan>();
  private careerPathways = new Map<string, CareerPathway>();

  constructor(apiKey: string) {
    this.openai = new OpenAI({ apiKey });
    this.initializeCompetencies();
    this.initializeCareerPathways();
  }

  private initializeCompetencies(): void {
    const coreCompetencies: CoachingCompetency[] = [
      {
        id: 'active_listening',
        name: 'Active Listening',
        category: 'core',
        description: 'Ability to fully focus on, understand, and respond to clients',
        level: 'beginner',
        assessmentCriteria: [
          'Demonstrates full attention to client speech',
          'Reflects back client emotions accurately',
          'Asks clarifying questions',
          'Avoids interrupting or rushing responses'
        ],
        developmentResources: [
          {
            type: 'course',
            title: 'Advanced Listening Skills for Coaches',
            provider: 'ICF',
            duration: '8 hours',
            cost: 'paid',
            difficulty: 'intermediate'
          }
        ]
      },
      {
        id: 'cultural_competence',
        name: 'Cultural Competence',
        category: 'cultural',
        description: 'Understanding and adapting to diverse cultural contexts',
        level: 'beginner',
        assessmentCriteria: [
          'Demonstrates cultural awareness and sensitivity',
          'Adapts coaching style to cultural contexts',
          'Addresses cultural barriers to communication',
          'Incorporates cultural strengths into coaching'
        ],
        developmentResources: [
          {
            type: 'workshop',
            title: 'Cross-Cultural Coaching Excellence',
            provider: 'Global Coaching Institute',
            duration: '2 days',
            cost: 'paid',
            difficulty: 'intermediate',
            culturalFocus: ['multicultural', 'religious_diversity', 'communication_styles']
          }
        ]
      },
      {
        id: 'powerful_questioning',
        name: 'Powerful Questioning',
        category: 'core',
        description: 'Creating breakthrough insights through strategic questioning',
        level: 'beginner',
        assessmentCriteria: [
          'Asks open-ended, thought-provoking questions',
          'Uses questions to deepen client awareness',
          'Timing of questions enhances client reflection',
          'Questions lead to actionable insights'
        ],
        developmentResources: [
          {
            type: 'book',
            title: 'The Art of Powerful Questions',
            provider: 'Coaching Publishers',
            cost: 'paid',
            difficulty: 'intermediate'
          }
        ]
      }
    ];

    coreCompetencies.forEach(comp => this.competencies.set(comp.id, comp));
  }

  private initializeCareerPathways(): void {
    const relationshipCoachingPath: CareerPathway = {
      id: 'relationship_coaching',
      title: 'Relationship and Couples Coaching',
      description: 'Specialized pathway for relationship and couples coaching',
      culturalSpecialization: true,
      levels: [
        {
          level: 'foundation',
          title: 'Foundation Coach',
          description: 'Beginning relationship coach with basic skills',
          requiredCompetencies: [
            { competencyId: 'active_listening', minimumLevel: 6, isRequired: true, weight: 1.0 },
            { competencyId: 'cultural_competence', minimumLevel: 5, isRequired: true, weight: 0.8 }
          ],
          experienceRequired: '50+ coaching hours',
          typicalRoles: ['Assistant Coach', 'Group Facilitator'],
          nextSteps: ['Complete cultural competency training', 'Gain supervised experience']
        },
        {
          level: 'professional',
          title: 'Professional Relationship Coach',
          description: 'Experienced coach capable of independent practice',
          requiredCompetencies: [
            { competencyId: 'active_listening', minimumLevel: 8, isRequired: true, weight: 1.0 },
            { competencyId: 'cultural_competence', minimumLevel: 7, isRequired: true, weight: 0.9 },
            { competencyId: 'powerful_questioning', minimumLevel: 7, isRequired: true, weight: 0.8 }
          ],
          experienceRequired: '200+ coaching hours',
          typicalRoles: ['Independent Coach', 'Team Coach'],
          nextSteps: ['Develop specialization area', 'Pursue advanced certifications']
        }
      ]
    };

    this.careerPathways.set(relationshipCoachingPath.id, relationshipCoachingPath);
  }

  async assessCoachingSkills(
    coachId: string,
    assessmentData: {
      sessionAnalyses: any[];
      selfAssessment?: Record<string, number>;
      clientFeedback?: any[];
      peerFeedback?: any[];
      supervisorFeedback?: any[];
    }
  ): Promise<SkillAssessment[]> {
    const assessments: SkillAssessment[] = [];

    for (const [competencyId, competency] of this.competencies) {
      const assessment = await this.assessSingleCompetency(
        coachId, competencyId, competency, assessmentData
      );
      assessments.push(assessment);
    }

    // Store assessments
    this.assessments.set(coachId, assessments);

    return assessments;
  }

  private async assessSingleCompetency(
    coachId: string,
    competencyId: string,
    competency: CoachingCompetency,
    data: any
  ): Promise<SkillAssessment> {
    const prompt = `
Assess the coaching competency: ${competency.name}

Competency Description: ${competency.description}

Assessment Criteria:
${competency.assessmentCriteria.map(c => `- ${c}`).join('\n')}

Evidence from Session Analyses:
${data.sessionAnalyses.map((analysis: any, i: number) => `
Session ${i + 1}:
- Overall Score: ${analysis.overallScore}/100
- Coaching Skills Score: ${analysis.dimensions?.coachingSkills}/100
- Specific Evidence: ${JSON.stringify(analysis.strengths || [])}
- Areas for Improvement: ${JSON.stringify(analysis.improvementAreas || [])}
`).join('\n')}

Self-Assessment Score: ${data.selfAssessment?.[competencyId] || 'Not provided'}/10

Client Feedback Summary:
${JSON.stringify(data.clientFeedback || [])}

Peer Feedback Summary:
${JSON.stringify(data.peerFeedback || [])}

Based on this evidence, assess:
1. Current competency level (1-10 scale)
2. Specific strengths demonstrated
3. Key gaps or development areas
4. Evidence supporting the assessment
5. Suggested target level for next 6 months

Consider cultural competency requirements if applicable.
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3
      });

      const analysis = response.choices[0].message.content || '';
      
      return this.parseCompetencyAssessment(coachId, competencyId, analysis);
    } catch (error) {
      console.error(`Error assessing competency ${competencyId}:`, error);
      
      // Fallback assessment
      return {
        coachId,
        competencyId,
        currentLevel: 6,
        targetLevel: 7,
        assessmentDate: new Date(),
        evidence: ['Assessment error occurred'],
        gaps: ['Requires manual assessment'],
        strengths: ['To be determined'],
        assessmentMethod: 'session_analysis'
      };
    }
  }

  async generateDevelopmentPlan(
    coachId: string,
    goals: {
      careerGoals?: string[];
      timeframe?: string;
      focusAreas?: string[];
      culturalSpecialization?: boolean;
    }
  ): Promise<DevelopmentPlan> {
    const assessments = this.assessments.get(coachId) || [];
    const careerPath = this.determineRecommendedCareerPath(assessments, goals);

    const prompt = `
Create a personalized professional development plan for a coach:

Current Skill Assessments:
${assessments.map(a => `
- ${a.competencyId}: Current Level ${a.currentLevel}/10, Target ${a.targetLevel}/10
  Strengths: ${a.strengths.join(', ')}
  Gaps: ${a.gaps.join(', ')}
`).join('\n')}

Career Goals: ${goals.careerGoals?.join(', ') || 'General development'}
Timeframe: ${goals.timeframe || '6 months'}
Focus Areas: ${goals.focusAreas?.join(', ') || 'All areas'}
Cultural Specialization Needed: ${goals.culturalSpecialization ? 'Yes' : 'No'}

Recommended Career Path: ${careerPath?.title || 'General Coaching'}

Create a comprehensive development plan including:
1. Priority competencies (3-5 most important)
2. Specific development activities for each competency
3. Timeline and milestones (3-6 month plan)
4. Success criteria and measurement methods
5. Cultural competency development if needed

Focus on practical, achievable activities with clear outcomes.
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.4
      });

      const planContent = response.choices[0].message.content || '';
      const plan = this.parseDevelopmentPlan(coachId, planContent, assessments);
      
      this.developmentPlans.set(coachId, plan);
      return plan;
    } catch (error) {
      console.error('Error generating development plan:', error);
      throw error;
    }
  }

  async getPeerComparison(coachId: string): Promise<PeerComparison[]> {
    const assessments = this.assessments.get(coachId) || [];
    const comparisons: PeerComparison[] = [];

    // Get peer averages (simulated for demonstration)
    const peerAverages = this.calculatePeerAverages();

    for (const assessment of assessments) {
      const peerAvg = peerAverages[assessment.competencyId] || 6.5;
      const percentile = this.calculatePercentile(assessment.currentLevel, peerAvg);
      
      let comparison: 'above_average' | 'average' | 'below_average' = 'average';
      if (assessment.currentLevel > peerAvg + 0.5) comparison = 'above_average';
      else if (assessment.currentLevel < peerAvg - 0.5) comparison = 'below_average';

      comparisons.push({
        coachId,
        competencyId: assessment.competencyId,
        coachLevel: assessment.currentLevel,
        peerAverage: peerAvg,
        percentile,
        comparison,
        recommendations: this.generateComparisonRecommendations(comparison, assessment)
      });
    }

    return comparisons;
  }

  async getCareerGuidance(coachId: string): Promise<{
    currentLevel: string;
    nextLevel: string;
    gapsToNextLevel: string[];
    recommendedActions: string[];
    timelineEstimate: string;
  }> {
    const assessments = this.assessments.get(coachId) || [];
    const relationshipPath = this.careerPathways.get('relationship_coaching');
    
    if (!relationshipPath) {
      throw new Error('Career pathway not found');
    }

    // Determine current level based on competency scores
    const currentLevel = this.determineCurrentCareerLevel(assessments, relationshipPath);
    const nextLevelIndex = relationshipPath.levels.findIndex(l => l.level === currentLevel) + 1;
    const nextLevel = nextLevelIndex < relationshipPath.levels.length 
      ? relationshipPath.levels[nextLevelIndex] 
      : null;

    if (!nextLevel) {
      return {
        currentLevel,
        nextLevel: 'Expert Level (Top Tier)',
        gapsToNextLevel: ['Continue advanced specialization', 'Consider leadership roles'],
        recommendedActions: ['Pursue expert certifications', 'Mentor other coaches'],
        timelineEstimate: 'Ongoing development'
      };
    }

    const gaps = this.identifyLevelGaps(assessments, nextLevel);
    const actions = this.generateLevelActions(gaps);
    const timeline = this.estimateTimeToNextLevel(gaps);

    return {
      currentLevel,
      nextLevel: nextLevel.title,
      gapsToNextLevel: gaps,
      recommendedActions: actions,
      timelineEstimate: timeline
    };
  }

  async trackProgress(coachId: string): Promise<PlanProgress | null> {
    const plan = this.developmentPlans.get(coachId);
    if (!plan) return null;

    // Calculate current progress
    const completedActivities = plan.developmentActivities.filter(a => a.status === 'completed').length;
    const achievedMilestones = plan.milestones.filter(m => m.status === 'achieved').length;
    
    const competencyProgress: Record<string, number> = {};
    for (const priority of plan.priorityCompetencies) {
      const relatedActivities = plan.developmentActivities.filter(
        a => a.competencyId === priority.competencyId
      );
      const completedInCompetency = relatedActivities.filter(a => a.status === 'completed').length;
      competencyProgress[priority.competencyId] = relatedActivities.length > 0 
        ? (completedInCompetency / relatedActivities.length) * 100 
        : 0;
    }

    const overallCompletion = (completedActivities / plan.developmentActivities.length) * 100;

    const progress: PlanProgress = {
      overallCompletion,
      competencyProgress,
      activitiesCompleted: completedActivities,
      totalActivities: plan.developmentActivities.length,
      milestonesAchieved: achievedMilestones,
      totalMilestones: plan.milestones.length,
      lastUpdated: new Date()
    };

    // Update plan progress
    plan.progress = progress;
    return progress;
  }

  // Helper methods
  private parseCompetencyAssessment(coachId: string, competencyId: string, analysis: string): SkillAssessment {
    const levelMatch = analysis.match(/current.*level.*?(\d+)/i);
    const targetMatch = analysis.match(/target.*level.*?(\d+)/i);
    
    const currentLevel = levelMatch ? parseInt(levelMatch[1]) : 6;
    const targetLevel = targetMatch ? parseInt(targetMatch[1]) : currentLevel + 1;

    return {
      coachId,
      competencyId,
      currentLevel,
      targetLevel,
      assessmentDate: new Date(),
      evidence: this.extractEvidence(analysis),
      gaps: this.extractGaps(analysis),
      strengths: this.extractStrengths(analysis),
      assessmentMethod: 'session_analysis'
    };
  }

  private parseDevelopmentPlan(coachId: string, content: string, assessments: SkillAssessment[]): DevelopmentPlan {
    const planId = `plan_${coachId}_${Date.now()}`;
    const createdDate = new Date();
    const targetDate = new Date();
    targetDate.setMonth(targetDate.getMonth() + 6);

    // Extract priority competencies
    const priorityCompetencies: PriorityCompetency[] = assessments
      .filter(a => a.targetLevel > a.currentLevel)
      .sort((a, b) => (b.targetLevel - b.currentLevel) - (a.targetLevel - a.currentLevel))
      .slice(0, 5)
      .map(a => ({
        competencyId: a.competencyId,
        currentLevel: a.currentLevel,
        targetLevel: a.targetLevel,
        priority: this.determinePriority(a.targetLevel - a.currentLevel),
        rationale: `Development gap of ${a.targetLevel - a.currentLevel} levels`,
        timeframe: '3-6 months',
        culturalRelevance: a.competencyId === 'cultural_competence'
      }));

    // Generate development activities
    const activities = this.generateDevelopmentActivities(priorityCompetencies);
    const milestones = this.generateMilestones(priorityCompetencies);

    return {
      coachId,
      planId,
      createdDate,
      targetCompletionDate: targetDate,
      overallGoal: 'Enhance coaching effectiveness and professional growth',
      priorityCompetencies,
      developmentActivities: activities,
      milestones,
      progress: {
        overallCompletion: 0,
        competencyProgress: {},
        activitiesCompleted: 0,
        totalActivities: activities.length,
        milestonesAchieved: 0,
        totalMilestones: milestones.length,
        lastUpdated: createdDate
      }
    };
  }

  private generateDevelopmentActivities(priorities: PriorityCompetency[]): DevelopmentActivity[] {
    const activities: DevelopmentActivity[] = [];

    for (const priority of priorities) {
      const competency = this.competencies.get(priority.competencyId);
      if (!competency) continue;

      // Create 2-3 activities per competency
      const baseActivity: DevelopmentActivity = {
        id: `activity_${priority.competencyId}_${Date.now()}`,
        competencyId: priority.competencyId,
        activityType: 'formal_learning',
        title: `Develop ${competency.name}`,
        description: `Structured learning to improve ${competency.name} skills`,
        resources: competency.developmentResources,
        estimatedDuration: competency.developmentResources[0]?.duration || '4 weeks',
        completionCriteria: [`Complete all learning materials`, `Demonstrate improved ${competency.name}`],
        status: 'not_started'
      };

      activities.push(baseActivity);

      // Add practice activity
      activities.push({
        ...baseActivity,
        id: `practice_${priority.competencyId}_${Date.now()}`,
        activityType: 'practice',
        title: `Practice ${competency.name}`,
        description: `Apply ${competency.name} skills in coaching sessions`,
        estimatedDuration: 'Ongoing',
        completionCriteria: [`Complete 10 practice sessions`, `Receive positive feedback`]
      });
    }

    return activities;
  }

  private generateMilestones(priorities: PriorityCompetency[]): Milestone[] {
    const milestones: Milestone[] = [];
    const now = new Date();

    // 3-month milestone
    const threeMonth = new Date(now);
    threeMonth.setMonth(threeMonth.getMonth() + 3);

    milestones.push({
      id: `milestone_3month`,
      title: '3-Month Skills Assessment',
      description: 'Mid-point assessment of skill development progress',
      targetDate: threeMonth,
      criteria: [
        'Complete 50% of development activities',
        'Show improvement in priority competencies',
        'Receive positive client feedback'
      ],
      status: 'pending'
    });

    // 6-month milestone
    const sixMonth = new Date(now);
    sixMonth.setMonth(sixMonth.getMonth() + 6);

    milestones.push({
      id: `milestone_6month`,
      title: '6-Month Competency Achievement',
      description: 'Final assessment and competency level achievement',
      targetDate: sixMonth,
      criteria: [
        'Complete all development activities',
        'Achieve target levels in priority competencies',
        'Demonstrate sustained improvement in coaching effectiveness'
      ],
      status: 'pending'
    });

    return milestones;
  }

  private calculatePeerAverages(): Record<string, number> {
    // Simulated peer averages - in practice, would come from database
    return {
      'active_listening': 7.2,
      'powerful_questioning': 6.8,
      'cultural_competence': 6.5,
      'creating_awareness': 7.0,
      'designing_actions': 6.9
    };
  }

  private calculatePercentile(level: number, average: number): number {
    // Simplified percentile calculation
    const standardDeviation = 1.5;
    const zScore = (level - average) / standardDeviation;
    
    // Convert z-score to percentile (approximation)
    if (zScore >= 2) return 97;
    if (zScore >= 1) return 84;
    if (zScore >= 0) return 50 + (zScore * 34);
    if (zScore >= -1) return 16 + ((zScore + 1) * 34);
    return 3;
  }

  private generateComparisonRecommendations(
    comparison: 'above_average' | 'average' | 'below_average',
    assessment: SkillAssessment
  ): string[] {
    switch (comparison) {
      case 'above_average':
        return [
          'Consider mentoring peers in this competency',
          'Explore advanced specialization opportunities',
          'Share your expertise through workshops or articles'
        ];
      case 'below_average':
        return [
          'Prioritize development in this area',
          'Seek additional training and practice',
          'Consider finding a mentor in this competency'
        ];
      default:
        return [
          'Continue steady development',
          'Look for opportunities to apply skills',
          'Seek feedback to identify specific improvements'
        ];
    }
  }

  private determineRecommendedCareerPath(assessments: SkillAssessment[], goals: any): CareerPathway | undefined {
    // For this example, recommend relationship coaching path
    return this.careerPathways.get('relationship_coaching');
  }

  private determineCurrentCareerLevel(assessments: SkillAssessment[], pathway: CareerPathway): string {
    // Simple logic - check if requirements for each level are met
    for (let i = pathway.levels.length - 1; i >= 0; i--) {
      const level = pathway.levels[i];
      const meetsRequirements = level.requiredCompetencies.every(req => {
        const assessment = assessments.find(a => a.competencyId === req.competencyId);
        return assessment && assessment.currentLevel >= req.minimumLevel;
      });
      
      if (meetsRequirements) {
        return level.level;
      }
    }
    
    return 'developing';
  }

  private identifyLevelGaps(assessments: SkillAssessment[], nextLevel: CareerLevel): string[] {
    const gaps: string[] = [];
    
    for (const requirement of nextLevel.requiredCompetencies) {
      const assessment = assessments.find(a => a.competencyId === requirement.competencyId);
      const competency = this.competencies.get(requirement.competencyId);
      
      if (!assessment || assessment.currentLevel < requirement.minimumLevel) {
        const currentLevel = assessment?.currentLevel || 0;
        const gap = requirement.minimumLevel - currentLevel;
        gaps.push(`${competency?.name || requirement.competencyId}: Need ${gap} more levels`);
      }
    }
    
    return gaps;
  }

  private generateLevelActions(gaps: string[]): string[] {
    return gaps.map(gap => {
      if (gap.includes('Active Listening')) return 'Complete advanced listening skills training';
      if (gap.includes('Cultural Competence')) return 'Pursue cultural competency certification';
      if (gap.includes('Powerful Questioning')) return 'Practice advanced questioning techniques';
      return `Address development need: ${gap}`;
    });
  }

  private estimateTimeToNextLevel(gaps: string[]): string {
    if (gaps.length === 0) return 'Ready now';
    if (gaps.length <= 2) return '3-6 months';
    if (gaps.length <= 4) return '6-12 months';
    return '12+ months';
  }

  private determinePriority(gap: number): 'critical' | 'high' | 'medium' | 'low' {
    if (gap >= 3) return 'critical';
    if (gap >= 2) return 'high';
    if (gap >= 1) return 'medium';
    return 'low';
  }

  private extractEvidence(text: string): string[] {
    return this.extractBulletPoints(text, 'evidence') || 
           this.extractBulletPoints(text, 'strength') || 
           ['Assessment completed'];
  }

  private extractGaps(text: string): string[] {
    return this.extractBulletPoints(text, 'gap') || 
           this.extractBulletPoints(text, 'development') ||
           this.extractBulletPoints(text, 'improve') ||
           ['Areas for development identified'];
  }

  private extractStrengths(text: string): string[] {
    return this.extractBulletPoints(text, 'strength') || 
           this.extractBulletPoints(text, 'demonstrated') ||
           ['Competency demonstrated'];
  }

  private extractBulletPoints(text: string, keyword: string): string[] {
    const lines = text.split('\n');
    return lines
      .filter(line => line.toLowerCase().includes(keyword.toLowerCase()) &&
                      (line.includes('- ') || line.includes('• ') || line.match(/^\d+\./)))
      .map(line => line.replace(/^[-•\d.]\s*/, '').trim())
      .filter(Boolean);
  }
}