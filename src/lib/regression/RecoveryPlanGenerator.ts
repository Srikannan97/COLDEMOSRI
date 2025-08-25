import { 
  RegressionAlert,
  RecoveryPlan,
  RecoveryGoal,
  RecoveryPhase,
  RecoveryStatus,
  RecoveryTimeline,
  Milestone,
  SuccessMetric,
  GoalStatus,
  PhaseStatus,
  TrendDirection,
  ProgressMetric
} from './types';

interface RecoveryTemplate {
  id: string;
  name: string;
  applicableRiskFactors: string[];
  severity: string[];
  duration: number; // weeks
  phases: RecoveryPhaseTemplate[];
  successMetrics: SuccessMetricTemplate[];
}

interface RecoveryPhaseTemplate {
  name: string;
  duration: number; // weeks
  goals: string[];
  interventions: string[];
  successCriteria: string[];
  prerequisites?: string[];
}

interface SuccessMetricTemplate {
  name: string;
  description: string;
  targetValue: number;
  weight: number;
  category: string;
  timeframe: number; // weeks
}

export class RecoveryPlanGenerator {
  private recoveryTemplates: Map<string, RecoveryTemplate>;
  private activePlans: Map<string, RecoveryPlan>;

  constructor() {
    this.recoveryTemplates = new Map();
    this.activePlans = new Map();
    this.initializeTemplates();
  }

  async generateRecoveryPlan(alert: RegressionAlert): Promise<RecoveryPlan> {
    console.log(`Generating recovery plan for alert ${alert.id} with severity ${alert.severity}`);

    try {
      // Select appropriate template based on risk factors and severity
      const template = this.selectBestTemplate(alert);
      
      // Generate personalized recovery plan from template
      const plan = await this.createPersonalizedPlan(alert, template);
      
      // Store the plan
      this.activePlans.set(plan.id, plan);
      
      console.log(`Recovery plan generated: ${plan.id} with ${plan.phases.length} phases`);
      return plan;
    } catch (error) {
      console.error('Failed to generate recovery plan:', error);
      throw error;
    }
  }

  private selectBestTemplate(alert: RegressionAlert): RecoveryTemplate {
    let bestTemplate: RecoveryTemplate | null = null;
    let bestScore = 0;

    for (const template of this.recoveryTemplates.values()) {
      let score = 0;

      // Check if template severity matches alert severity
      if (template.severity.includes(alert.severity)) {
        score += 30;
      }

      // Check risk factor alignment
      const matchingFactors = alert.riskFactors.filter(factor =>
        template.applicableRiskFactors.some(applicable => 
          factor.type.includes(applicable) || applicable.includes(factor.type)
        )
      );
      score += matchingFactors.length * 20;

      // Consider confidence level
      score += alert.confidence * 10;

      if (score > bestScore) {
        bestScore = score;
        bestTemplate = template;
      }
    }

    if (!bestTemplate) {
      // Fallback to general template
      bestTemplate = this.recoveryTemplates.get('general_recovery') || 
                     Array.from(this.recoveryTemplates.values())[0];
    }

    console.log(`Selected template: ${bestTemplate.name} with score ${bestScore}`);
    return bestTemplate;
  }

  private async createPersonalizedPlan(
    alert: RegressionAlert, 
    template: RecoveryTemplate
  ): Promise<RecoveryPlan> {
    const planId = `plan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date();

    // Create recovery goals from template and alert data
    const goals = this.createRecoveryGoals(alert, template, now);
    
    // Create recovery phases
    const phases = this.createRecoveryPhases(template, now);
    
    // Create timeline
    const timeline = this.createRecoveryTimeline(phases, template.duration);
    
    // Create success metrics
    const successMetrics = this.createSuccessMetrics(template, alert);
    
    // Determine assigned coaches (placeholder logic)
    const assignedCoaches = this.assignCoaches(alert);

    const plan: RecoveryPlan = {
      id: planId,
      coupleId: alert.coupleId,
      alertId: alert.id,
      createdAt: now,
      updatedAt: now,
      status: RecoveryStatus.DRAFT,
      goals,
      interventions: [], // Will be populated by support system
      timeline,
      assignedCoaches,
      progressTracking: [],
      successMetrics
    };

    return plan;
  }

  private createRecoveryGoals(
    alert: RegressionAlert,
    template: RecoveryTemplate,
    startDate: Date
  ): RecoveryGoal[] {
    const goals: RecoveryGoal[] = [];
    let goalPriority = 1;

    // Create goals based on risk factors
    alert.riskFactors.forEach((riskFactor, index) => {
      const goal = this.createGoalFromRiskFactor(riskFactor, goalPriority + index, startDate);
      goals.push(goal);
    });

    // Add template-specific goals
    template.phases.forEach((phase, phaseIndex) => {
      phase.goals.forEach((goalDescription, goalIndex) => {
        const goal: RecoveryGoal = {
          id: `goal_${Date.now()}_${phaseIndex}_${goalIndex}`,
          description: goalDescription,
          priority: goalPriority + alert.riskFactors.length + (phaseIndex * 10) + goalIndex,
          targetValue: this.getDefaultTargetValue(goalDescription),
          currentValue: 0,
          deadline: new Date(startDate.getTime() + (phase.duration * 7 * 24 * 60 * 60 * 1000)),
          milestones: this.createMilestones(goalDescription, phase.duration),
          status: GoalStatus.NOT_STARTED
        };
        goals.push(goal);
      });
    });

    return goals.sort((a, b) => a.priority - b.priority);
  }

  private createGoalFromRiskFactor(
    riskFactor: any,
    priority: number,
    startDate: Date
  ): RecoveryGoal {
    const goalId = `goal_risk_${Date.now()}_${priority}`;
    const baseDeadline = new Date(startDate.getTime() + (8 * 7 * 24 * 60 * 60 * 1000)); // 8 weeks

    let description: string;
    let targetValue: number;

    switch (riskFactor.type) {
      case 'communication':
      case 'communication_breakdown':
        description = 'Improve communication quality and reduce misunderstandings';
        targetValue = 8.5;
        break;
      case 'trust':
      case 'trust_erosion':
        description = 'Rebuild trust and transparency in the relationship';
        targetValue = 8.0;
        break;
      case 'intimacy':
      case 'intimacy_withdrawal':
        description = 'Restore emotional and physical intimacy';
        targetValue = 7.5;
        break;
      case 'conflict':
      case 'conflict_escalation':
        description = 'Reduce conflict frequency and improve resolution skills';
        targetValue = 2.0; // Lower is better for conflict frequency
        break;
      case 'commitment':
      case 'commitment_doubt':
        description = 'Strengthen commitment and shared future planning';
        targetValue = 9.0;
        break;
      default:
        description = `Address ${riskFactor.description}`;
        targetValue = 7.0;
    }

    return {
      id: goalId,
      description,
      priority,
      targetValue,
      currentValue: Math.max(0, targetValue - (riskFactor.severity * 5)), // Estimate current value
      deadline: baseDeadline,
      milestones: this.createMilestones(description, 8), // 8 weeks default
      status: GoalStatus.NOT_STARTED
    };
  }

  private createMilestones(description: string, durationWeeks: number): Milestone[] {
    const milestones: Milestone[] = [];
    const now = new Date();
    
    // Create milestones at 25%, 50%, 75%, and 100% completion
    const percentages = [0.25, 0.5, 0.75, 1.0];
    const milestoneNames = ['Initial Progress', 'Midpoint Achievement', 'Substantial Progress', 'Goal Completion'];

    percentages.forEach((percentage, index) => {
      const targetDate = new Date(now.getTime() + (durationWeeks * 7 * 24 * 60 * 60 * 1000 * percentage));
      
      milestones.push({
        id: `milestone_${Date.now()}_${index}`,
        description: `${milestoneNames[index]}: ${description}`,
        targetDate,
        status: 'upcoming' as any,
        criteria: this.generateMilestoneCriteria(description, percentage)
      });
    });

    return milestones;
  }

  private generateMilestoneCriteria(description: string, percentage: number): string[] {
    const baseProgress = Math.round(percentage * 100);
    
    return [
      `Achieve ${baseProgress}% progress toward goal`,
      `Complete assigned exercises and activities`,
      `Demonstrate measurable improvement in target area`,
      `Maintain progress for at least one week`
    ];
  }

  private getDefaultTargetValue(goalDescription: string): number {
    // Default target values based on goal type
    if (goalDescription.toLowerCase().includes('communication')) return 8.5;
    if (goalDescription.toLowerCase().includes('trust')) return 8.0;
    if (goalDescription.toLowerCase().includes('intimacy')) return 7.5;
    if (goalDescription.toLowerCase().includes('conflict')) return 2.0;
    if (goalDescription.toLowerCase().includes('commitment')) return 9.0;
    return 7.0; // Default
  }

  private createRecoveryPhases(template: RecoveryTemplate, startDate: Date): RecoveryPhase[] {
    const phases: RecoveryPhase[] = [];
    let currentDate = new Date(startDate);

    template.phases.forEach((phaseTemplate, index) => {
      const endDate = new Date(currentDate.getTime() + (phaseTemplate.duration * 7 * 24 * 60 * 60 * 1000));
      
      const phase: RecoveryPhase = {
        id: `phase_${Date.now()}_${index}`,
        name: phaseTemplate.name,
        description: this.generatePhaseDescription(phaseTemplate),
        startDate: new Date(currentDate),
        endDate,
        goals: phaseTemplate.goals,
        interventions: phaseTemplate.interventions,
        successCriteria: phaseTemplate.successCriteria,
        status: index === 0 ? PhaseStatus.PENDING : PhaseStatus.PENDING
      };

      phases.push(phase);
      currentDate = new Date(endDate.getTime() + 1); // Next phase starts day after previous ends
    });

    return phases;
  }

  private generatePhaseDescription(phaseTemplate: RecoveryPhaseTemplate): string {
    return `Focus on ${phaseTemplate.goals.join(', ').toLowerCase()} through targeted interventions and skill-building activities.`;
  }

  private createRecoveryTimeline(phases: RecoveryPhase[], totalDurationWeeks: number): RecoveryTimeline {
    const criticalMilestones = phases.map(phase => phase.endDate);
    
    // Create checkpoints every 2 weeks
    const checkpoints: Date[] = [];
    const startDate = phases[0].startDate;
    const totalDurationMs = totalDurationWeeks * 7 * 24 * 60 * 60 * 1000;
    
    for (let i = 2; i <= totalDurationWeeks; i += 2) {
      checkpoints.push(new Date(startDate.getTime() + (i * 7 * 24 * 60 * 60 * 1000)));
    }

    return {
      phases,
      totalDuration: totalDurationWeeks,
      criticalMilestones,
      checkpoints
    };
  }

  private createSuccessMetrics(template: RecoveryTemplate, alert: RegressionAlert): SuccessMetric[] {
    return template.successMetrics.map((metricTemplate, index) => ({
      id: `metric_${Date.now()}_${index}`,
      name: metricTemplate.name,
      description: metricTemplate.description,
      targetValue: metricTemplate.targetValue,
      currentValue: this.estimateCurrentValue(metricTemplate, alert),
      weight: metricTemplate.weight,
      category: metricTemplate.category
    }));
  }

  private estimateCurrentValue(metricTemplate: SuccessMetricTemplate, alert: RegressionAlert): number {
    // Estimate current value based on regression severity
    const severityPenalty = {
      'mild': 0.1,
      'moderate': 0.25,
      'severe': 0.4,
      'critical': 0.6
    };

    const penalty = severityPenalty[alert.severity] || 0.25;
    return Math.max(0, metricTemplate.targetValue * (1 - penalty));
  }

  private assignCoaches(alert: RegressionAlert): string[] {
    // Placeholder logic for coach assignment
    const coaches: string[] = [];
    
    if (alert.assignedCoachId) {
      coaches.push(alert.assignedCoachId);
    }

    // Add specialist coaches based on risk factors
    alert.riskFactors.forEach(factor => {
      switch (factor.type) {
        case 'communication':
        case 'communication_breakdown':
          coaches.push('communication_specialist');
          break;
        case 'trust':
        case 'trust_erosion':
          coaches.push('trust_specialist');
          break;
        case 'intimacy':
        case 'intimacy_withdrawal':
          coaches.push('intimacy_specialist');
          break;
        case 'conflict':
        case 'conflict_escalation':
          coaches.push('conflict_specialist');
          break;
      }
    });

    return [...new Set(coaches)]; // Remove duplicates
  }

  private initializeTemplates(): void {
    // General recovery template
    this.recoveryTemplates.set('general_recovery', {
      id: 'general_recovery',
      name: 'General Relationship Recovery',
      applicableRiskFactors: ['communication', 'trust', 'intimacy', 'conflict', 'commitment'],
      severity: ['mild', 'moderate', 'severe', 'critical'],
      duration: 12, // weeks
      phases: [
        {
          name: 'Stabilization',
          duration: 3,
          goals: [
            'Establish safety and stability',
            'Reduce immediate conflict',
            'Begin basic communication'
          ],
          interventions: ['crisis_management', 'basic_communication', 'safety_planning'],
          successCriteria: [
            'No escalating conflicts for 1 week',
            'Both partners committed to process',
            'Basic communication established'
          ]
        },
        {
          name: 'Foundation Building',
          duration: 4,
          goals: [
            'Improve communication skills',
            'Address underlying issues',
            'Build emotional connection'
          ],
          interventions: ['communication_training', 'emotion_regulation', 'connection_exercises'],
          successCriteria: [
            'Consistent use of healthy communication',
            'Reduced emotional reactivity',
            'Increased positive interactions'
          ]
        },
        {
          name: 'Skill Development',
          duration: 3,
          goals: [
            'Develop conflict resolution skills',
            'Strengthen intimacy',
            'Plan for future'
          ],
          interventions: ['conflict_resolution', 'intimacy_building', 'future_planning'],
          successCriteria: [
            'Successful conflict resolution',
            'Improved intimacy scores',
            'Shared future vision'
          ]
        },
        {
          name: 'Integration & Maintenance',
          duration: 2,
          goals: [
            'Integrate learned skills',
            'Develop maintenance plan',
            'Prevent relapse'
          ],
          interventions: ['skill_integration', 'maintenance_planning', 'relapse_prevention'],
          successCriteria: [
            'Consistent skill application',
            'Maintenance plan in place',
            'Confidence in relationship stability'
          ]
        }
      ],
      successMetrics: [
        {
          name: 'Relationship Satisfaction',
          description: 'Overall relationship satisfaction score',
          targetValue: 8.0,
          weight: 0.3,
          category: 'primary',
          timeframe: 12
        },
        {
          name: 'Communication Quality',
          description: 'Quality of communication between partners',
          targetValue: 8.5,
          weight: 0.25,
          category: 'primary',
          timeframe: 12
        },
        {
          name: 'Conflict Resolution',
          description: 'Ability to resolve conflicts constructively',
          targetValue: 7.5,
          weight: 0.2,
          category: 'secondary',
          timeframe: 12
        },
        {
          name: 'Trust Level',
          description: 'Level of trust between partners',
          targetValue: 8.0,
          weight: 0.25,
          category: 'primary',
          timeframe: 12
        }
      ]
    });

    // Communication-focused template
    this.recoveryTemplates.set('communication_focused', {
      id: 'communication_focused',
      name: 'Communication-Focused Recovery',
      applicableRiskFactors: ['communication', 'communication_breakdown', 'emotional_disconnection'],
      severity: ['mild', 'moderate', 'severe'],
      duration: 8,
      phases: [
        {
          name: 'Communication Assessment',
          duration: 1,
          goals: ['Assess current communication patterns', 'Identify problem areas'],
          interventions: ['communication_assessment', 'pattern_identification'],
          successCriteria: ['Clear understanding of communication issues']
        },
        {
          name: 'Basic Communication Skills',
          duration: 3,
          goals: ['Learn active listening', 'Practice "I" statements', 'Reduce defensive communication'],
          interventions: ['active_listening_training', 'assertiveness_training'],
          successCriteria: ['Improved listening scores', 'Reduced defensiveness']
        },
        {
          name: 'Advanced Communication',
          duration: 3,
          goals: ['Handle difficult conversations', 'Express emotions effectively'],
          interventions: ['difficult_conversation_training', 'emotional_expression'],
          successCriteria: ['Successful difficult conversations', 'Healthy emotion expression']
        },
        {
          name: 'Communication Mastery',
          duration: 1,
          goals: ['Integrate all communication skills', 'Develop ongoing practices'],
          interventions: ['skill_integration', 'practice_development'],
          successCriteria: ['Consistent healthy communication', 'Sustainable practices']
        }
      ],
      successMetrics: [
        {
          name: 'Communication Quality',
          description: 'Overall communication effectiveness',
          targetValue: 9.0,
          weight: 0.4,
          category: 'primary',
          timeframe: 8
        },
        {
          name: 'Listening Skills',
          description: 'Active listening ability',
          targetValue: 8.5,
          weight: 0.3,
          category: 'primary',
          timeframe: 8
        },
        {
          name: 'Conflict Communication',
          description: 'Communication during conflicts',
          targetValue: 7.5,
          weight: 0.3,
          category: 'secondary',
          timeframe: 8
        }
      ]
    });

    // Crisis intervention template
    this.recoveryTemplates.set('crisis_intervention', {
      id: 'crisis_intervention',
      name: 'Crisis Intervention Recovery',
      applicableRiskFactors: ['commitment_doubt', 'trust_erosion', 'conflict_escalation'],
      severity: ['severe', 'critical'],
      duration: 16,
      phases: [
        {
          name: 'Crisis Stabilization',
          duration: 2,
          goals: ['Ensure safety', 'Prevent further damage', 'Establish basic cooperation'],
          interventions: ['crisis_counseling', 'safety_planning', 'damage_control'],
          successCriteria: ['No escalating incidents', 'Both partners engaged', 'Basic safety established']
        },
        {
          name: 'Damage Assessment',
          duration: 2,
          goals: ['Assess relationship damage', 'Identify core issues', 'Determine viability'],
          interventions: ['damage_assessment', 'core_issue_identification', 'viability_assessment'],
          successCriteria: ['Clear understanding of damage', 'Core issues identified', 'Commitment to healing']
        },
        {
          name: 'Intensive Rebuilding',
          duration: 8,
          goals: ['Address core issues', 'Rebuild foundation', 'Restore basic trust'],
          interventions: ['intensive_therapy', 'foundation_rebuilding', 'trust_restoration'],
          successCriteria: ['Core issues addressed', 'Foundation stable', 'Trust rebuilding']
        },
        {
          name: 'Relationship Reconstruction',
          duration: 4,
          goals: ['Reconstruct relationship', 'Develop new patterns', 'Plan future together'],
          interventions: ['relationship_reconstruction', 'pattern_development', 'future_visioning'],
          successCriteria: ['New relationship patterns', 'Shared future vision', 'Stable progress']
        }
      ],
      successMetrics: [
        {
          name: 'Relationship Viability',
          description: 'Overall relationship health and viability',
          targetValue: 7.0,
          weight: 0.4,
          category: 'primary',
          timeframe: 16
        },
        {
          name: 'Trust Recovery',
          description: 'Level of trust restoration',
          targetValue: 6.5,
          weight: 0.3,
          category: 'primary',
          timeframe: 16
        },
        {
          name: 'Commitment Level',
          description: 'Commitment to relationship',
          targetValue: 7.5,
          weight: 0.3,
          category: 'primary',
          timeframe: 16
        }
      ]
    });
  }

  // Public methods for plan management
  async updatePlanProgress(
    planId: string, 
    progressMetric: ProgressMetric
  ): Promise<boolean> {
    const plan = this.activePlans.get(planId);
    if (!plan) return false;

    plan.progressTracking.push(progressMetric);
    plan.updatedAt = new Date();

    // Update goals and phases based on progress
    this.updateGoalsFromProgress(plan, progressMetric);
    this.updatePhasesFromProgress(plan);

    console.log(`Updated progress for plan ${planId}: ${progressMetric.metricType} = ${progressMetric.value}`);
    return true;
  }

  private updateGoalsFromProgress(plan: RecoveryPlan, progress: ProgressMetric): void {
    // Find relevant goals and update their current values
    plan.goals.forEach(goal => {
      if (goal.description.toLowerCase().includes(progress.metricType.toLowerCase())) {
        goal.currentValue = progress.value;
        
        // Update goal status based on progress
        const progressPercent = goal.currentValue / goal.targetValue;
        if (progressPercent >= 1.0) {
          goal.status = GoalStatus.COMPLETED;
        } else if (progressPercent >= 0.7) {
          goal.status = GoalStatus.IN_PROGRESS;
        } else if (new Date() > goal.deadline && progressPercent < 0.5) {
          goal.status = GoalStatus.AT_RISK;
        } else {
          goal.status = GoalStatus.IN_PROGRESS;
        }

        // Update milestones
        goal.milestones.forEach(milestone => {
          const milestoneThreshold = this.getMilestoneThreshold(milestone);
          if (progressPercent >= milestoneThreshold && milestone.status === 'upcoming') {
            milestone.status = 'completed' as any;
            milestone.completedDate = new Date();
          }
        });
      }
    });
  }

  private getMilestoneThreshold(milestone: Milestone): number {
    // Extract percentage from milestone description
    if (milestone.description.includes('25%')) return 0.25;
    if (milestone.description.includes('50%')) return 0.5;
    if (milestone.description.includes('75%')) return 0.75;
    if (milestone.description.includes('100%')) return 1.0;
    return 0.25; // Default
  }

  private updatePhasesFromProgress(plan: RecoveryPlan): void {
    const now = new Date();
    
    plan.phases.forEach(phase => {
      if (phase.status === PhaseStatus.PENDING && now >= phase.startDate) {
        phase.status = PhaseStatus.ACTIVE;
      } else if (phase.status === PhaseStatus.ACTIVE && now > phase.endDate) {
        // Check if phase goals are met
        const phaseGoalsCompleted = plan.goals.filter(goal => 
          phase.goals.some(phaseGoal => goal.description.includes(phaseGoal)) &&
          goal.status === GoalStatus.COMPLETED
        ).length;
        
        const totalPhaseGoals = phase.goals.length;
        const completionRate = phaseGoalsCompleted / totalPhaseGoals;
        
        if (completionRate >= 0.8) {
          phase.status = PhaseStatus.COMPLETED;
        } else {
          phase.status = PhaseStatus.DELAYED;
        }
      }
    });

    // Update overall plan status
    this.updatePlanStatus(plan);
  }

  private updatePlanStatus(plan: RecoveryPlan): void {
    const completedGoals = plan.goals.filter(g => g.status === GoalStatus.COMPLETED).length;
    const totalGoals = plan.goals.length;
    const completionRate = completedGoals / totalGoals;

    if (completionRate >= 0.9) {
      plan.status = RecoveryStatus.COMPLETED;
    } else if (completionRate > 0) {
      plan.status = RecoveryStatus.ACTIVE;
    }
  }

  getRecoveryPlan(planId: string): RecoveryPlan | undefined {
    return this.activePlans.get(planId);
  }

  getActivePlans(): RecoveryPlan[] {
    return Array.from(this.activePlans.values()).filter(
      plan => plan.status === RecoveryStatus.ACTIVE
    );
  }

  generateProgressReport(planId: string): any {
    const plan = this.activePlans.get(planId);
    if (!plan) return null;

    const completedGoals = plan.goals.filter(g => g.status === GoalStatus.COMPLETED).length;
    const activeGoals = plan.goals.filter(g => g.status === GoalStatus.IN_PROGRESS).length;
    const atRiskGoals = plan.goals.filter(g => g.status === GoalStatus.AT_RISK).length;

    const completedPhases = plan.phases.filter(p => p.status === PhaseStatus.COMPLETED).length;
    const activePhase = plan.phases.find(p => p.status === PhaseStatus.ACTIVE);

    return {
      planId,
      status: plan.status,
      overallProgress: (completedGoals / plan.goals.length) * 100,
      goals: {
        completed: completedGoals,
        active: activeGoals,
        atRisk: atRiskGoals,
        total: plan.goals.length
      },
      phases: {
        completed: completedPhases,
        active: activePhase?.name || 'None',
        total: plan.phases.length
      },
      recentProgress: plan.progressTracking.slice(-5),
      nextMilestones: this.getUpcomingMilestones(plan),
      estimatedCompletion: this.estimateCompletionDate(plan)
    };
  }

  private getUpcomingMilestones(plan: RecoveryPlan): Milestone[] {
    const upcomingMilestones: Milestone[] = [];
    
    plan.goals.forEach(goal => {
      goal.milestones.forEach(milestone => {
        if (milestone.status === 'upcoming') {
          upcomingMilestones.push(milestone);
        }
      });
    });

    return upcomingMilestones
      .sort((a, b) => a.targetDate.getTime() - b.targetDate.getTime())
      .slice(0, 5);
  }

  private estimateCompletionDate(plan: RecoveryPlan): Date {
    // Simple estimation based on current progress rate
    const totalGoals = plan.goals.length;
    const completedGoals = plan.goals.filter(g => g.status === GoalStatus.COMPLETED).length;
    
    if (completedGoals === 0) {
      return plan.timeline.phases[plan.timeline.phases.length - 1].endDate;
    }

    const daysSinceStart = (Date.now() - plan.createdAt.getTime()) / (1000 * 60 * 60 * 24);
    const progressRate = completedGoals / daysSinceStart;
    const remainingGoals = totalGoals - completedGoals;
    const estimatedDaysRemaining = remainingGoals / progressRate;

    return new Date(Date.now() + (estimatedDaysRemaining * 24 * 60 * 60 * 1000));
  }
}