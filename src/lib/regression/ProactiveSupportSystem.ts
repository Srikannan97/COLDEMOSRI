import { 
  RegressionAlert,
  RegressionSeverity,
  Intervention,
  InterventionType,
  InterventionResource,
  InterventionOutcome,
  RecoveryPlan
} from './types';

interface SupportResource {
  id: string;
  name: string;
  type: 'article' | 'video' | 'exercise' | 'assessment' | 'worksheet' | 'meditation';
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number; // minutes
  url: string;
  description: string;
  effectiveness: number;
  applicableRiskFactors: string[];
}

interface EmergencyProtocol {
  id: string;
  name: string;
  severity: RegressionSeverity;
  activationCriteria: string[];
  immediateActions: string[];
  resources: string[];
  timeline: number; // minutes
  escalationPath: string[];
}

interface PeerSupportGroup {
  id: string;
  name: string;
  specialty: string;
  capacity: number;
  currentMembers: number;
  meetingSchedule: string;
  facilitatorId: string;
  availability: boolean;
}

export class ProactiveSupportSystem {
  private supportResources: Map<string, SupportResource>;
  private emergencyProtocols: Map<string, EmergencyProtocol>;
  private peerSupportGroups: Map<string, PeerSupportGroup>;
  private activeInterventions: Map<string, Intervention[]>;

  constructor() {
    this.supportResources = new Map();
    this.emergencyProtocols = new Map();
    this.peerSupportGroups = new Map();
    this.activeInterventions = new Map();
    
    this.initializeResources();
    this.initializeProtocols();
    this.initializePeerSupportGroups();
  }

  async activateSupport(alert: RegressionAlert): Promise<{
    deployedResources: InterventionResource[];
    scheduledInterventions: Intervention[];
    activatedProtocols: EmergencyProtocol[];
    peerSupport?: PeerSupportGroup;
  }> {
    console.log(`Activating proactive support for alert ${alert.id} with severity ${alert.severity}`);

    try {
      // Deploy appropriate resources based on risk factors and severity
      const deployedResources = await this.deployResources(alert);
      
      // Schedule interventions based on severity and risk factors
      const scheduledInterventions = await this.scheduleInterventions(alert);
      
      // Activate emergency protocols if needed
      const activatedProtocols = await this.activateEmergencyProtocols(alert);
      
      // Assign peer support if beneficial
      const peerSupport = await this.assignPeerSupport(alert);

      // Record all interventions
      this.recordInterventions(alert.coupleId, scheduledInterventions);

      console.log(`Support activation complete for alert ${alert.id}:
        - ${deployedResources.length} resources deployed
        - ${scheduledInterventions.length} interventions scheduled
        - ${activatedProtocols.length} protocols activated
        - Peer support: ${peerSupport ? 'assigned' : 'not needed'}`);

      return {
        deployedResources,
        scheduledInterventions,
        activatedProtocols,
        peerSupport
      };
    } catch (error) {
      console.error('Failed to activate support system:', error);
      throw error;
    }
  }

  private async deployResources(alert: RegressionAlert): Promise<InterventionResource[]> {
    const deployedResources: InterventionResource[] = [];
    
    // Analyze risk factors to determine appropriate resources
    for (const riskFactor of alert.riskFactors) {
      const relevantResources = this.findRelevantResources(riskFactor.type, alert.severity);
      
      for (const resource of relevantResources) {
        const interventionResource: InterventionResource = {
          id: resource.id,
          type: resource.type,
          name: resource.name,
          url: resource.url,
          description: resource.description,
          accessLevel: this.getAccessLevel(alert.severity, resource.difficulty)
        };
        
        deployedResources.push(interventionResource);
      }
    }

    // Remove duplicates and prioritize by effectiveness
    const uniqueResources = this.deduplicateResources(deployedResources);
    return uniqueResources
      .sort((a, b) => this.getResourceEffectiveness(b.id) - this.getResourceEffectiveness(a.id))
      .slice(0, 10); // Limit to top 10 resources
  }

  private findRelevantResources(riskType: string, severity: RegressionSeverity): SupportResource[] {
    return Array.from(this.supportResources.values()).filter(resource => {
      // Check if resource applies to this risk factor
      if (!resource.applicableRiskFactors.includes(riskType)) {
        return false;
      }
      
      // Filter by severity appropriateness
      if (severity === RegressionSeverity.CRITICAL && resource.difficulty === 'beginner') {
        return false;
      }
      if (severity === RegressionSeverity.MILD && resource.difficulty === 'advanced') {
        return false;
      }
      
      return true;
    });
  }

  private getAccessLevel(severity: RegressionSeverity, difficulty: string): string {
    if (severity === RegressionSeverity.CRITICAL || severity === RegressionSeverity.SEVERE) {
      return 'immediate';
    }
    if (severity === RegressionSeverity.MODERATE) {
      return 'priority';
    }
    return 'standard';
  }

  private deduplicateResources(resources: InterventionResource[]): InterventionResource[] {
    const seen = new Set<string>();
    return resources.filter(resource => {
      if (seen.has(resource.id)) {
        return false;
      }
      seen.add(resource.id);
      return true;
    });
  }

  private getResourceEffectiveness(resourceId: string): number {
    const resource = this.supportResources.get(resourceId);
    return resource ? resource.effectiveness : 0.5;
  }

  private async scheduleInterventions(alert: RegressionAlert): Promise<Intervention[]> {
    const interventions: Intervention[] = [];
    const now = new Date();

    // Schedule interventions based on severity
    switch (alert.severity) {
      case RegressionSeverity.CRITICAL:
        interventions.push(
          this.createIntervention(
            InterventionType.CRISIS_INTERVENTION,
            'Immediate crisis intervention and safety assessment',
            1, // Highest priority
            new Date(now.getTime() + 15 * 60 * 1000), // 15 minutes
            alert.assignedCoachId || 'emergency_team'
          ),
          this.createIntervention(
            InterventionType.EMERGENCY_SESSION,
            'Emergency coaching session within 2 hours',
            1,
            new Date(now.getTime() + 2 * 60 * 60 * 1000), // 2 hours
            alert.assignedCoachId || 'emergency_team'
          ),
          this.createIntervention(
            InterventionType.PEER_SUPPORT,
            'Activate peer support network immediately',
            2,
            new Date(now.getTime() + 30 * 60 * 1000), // 30 minutes
            'peer_coordinator'
          )
        );
        break;

      case RegressionSeverity.SEVERE:
        interventions.push(
          this.createIntervention(
            InterventionType.EMERGENCY_SESSION,
            'Urgent coaching session within 4 hours',
            1,
            new Date(now.getTime() + 4 * 60 * 60 * 1000), // 4 hours
            alert.assignedCoachId || 'available_coach'
          ),
          this.createIntervention(
            InterventionType.ADDITIONAL_COACHING,
            'Additional coaching sessions twice weekly',
            2,
            new Date(now.getTime() + 24 * 60 * 60 * 1000), // 24 hours
            alert.assignedCoachId || 'available_coach'
          ),
          this.createIntervention(
            InterventionType.RESOURCE_DEPLOYMENT,
            'Deploy intensive support resources',
            2,
            new Date(now.getTime() + 2 * 60 * 60 * 1000), // 2 hours
            'resource_coordinator'
          )
        );
        break;

      case RegressionSeverity.MODERATE:
        interventions.push(
          this.createIntervention(
            InterventionType.ADDITIONAL_COACHING,
            'Schedule additional coaching session within 12 hours',
            2,
            new Date(now.getTime() + 12 * 60 * 60 * 1000), // 12 hours
            alert.assignedCoachId || 'available_coach'
          ),
          this.createIntervention(
            InterventionType.SKILL_BUILDING,
            'Provide targeted skill-building resources',
            3,
            new Date(now.getTime() + 24 * 60 * 60 * 1000), // 24 hours
            'skill_specialist'
          ),
          this.createIntervention(
            InterventionType.RESOURCE_DEPLOYMENT,
            'Deploy moderate support resources',
            3,
            new Date(now.getTime() + 6 * 60 * 60 * 1000), // 6 hours
            'resource_coordinator'
          )
        );
        break;

      case RegressionSeverity.MILD:
        interventions.push(
          this.createIntervention(
            InterventionType.ADDITIONAL_COACHING,
            'Schedule check-in session within 48 hours',
            3,
            new Date(now.getTime() + 48 * 60 * 60 * 1000), // 48 hours
            alert.assignedCoachId || 'available_coach'
          ),
          this.createIntervention(
            InterventionType.RESOURCE_DEPLOYMENT,
            'Provide preventive resources and guidance',
            4,
            new Date(now.getTime() + 12 * 60 * 60 * 1000), // 12 hours
            'resource_coordinator'
          )
        );
        break;
    }

    // Add risk factor-specific interventions
    interventions.push(...this.createRiskFactorInterventions(alert, now));

    return interventions;
  }

  private createIntervention(
    type: InterventionType,
    description: string,
    priority: number,
    scheduledDate: Date,
    assignedCoachId: string
  ): Intervention {
    return {
      id: `intervention_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      description,
      priority,
      scheduledDate,
      assignedCoachId,
      resources: [],
      outcomes: [],
      effectiveness: 0
    };
  }

  private createRiskFactorInterventions(alert: RegressionAlert, baseTime: Date): Intervention[] {
    const interventions: Intervention[] = [];

    alert.riskFactors.forEach((factor, index) => {
      const delay = (index + 1) * 60 * 60 * 1000; // Stagger by 1 hour each
      
      switch (factor.type) {
        case 'communication':
        case 'communication_breakdown':
          interventions.push(this.createIntervention(
            InterventionType.SKILL_BUILDING,
            'Communication skills workshop and exercises',
            3,
            new Date(baseTime.getTime() + delay),
            'communication_specialist'
          ));
          break;

        case 'trust':
        case 'trust_erosion':
          interventions.push(this.createIntervention(
            InterventionType.BEHAVIORAL_MODIFICATION,
            'Trust rebuilding exercises and transparency protocols',
            2,
            new Date(baseTime.getTime() + delay),
            'trust_specialist'
          ));
          break;

        case 'intimacy':
        case 'intimacy_withdrawal':
          interventions.push(this.createIntervention(
            InterventionType.SKILL_BUILDING,
            'Intimacy rebuilding activities and guidance',
            3,
            new Date(baseTime.getTime() + delay),
            'intimacy_specialist'
          ));
          break;

        case 'conflict':
        case 'conflict_escalation':
          interventions.push(this.createIntervention(
            InterventionType.SKILL_BUILDING,
            'Conflict resolution training and de-escalation techniques',
            2,
            new Date(baseTime.getTime() + delay),
            'conflict_specialist'
          ));
          break;
      }
    });

    return interventions;
  }

  private async activateEmergencyProtocols(alert: RegressionAlert): Promise<EmergencyProtocol[]> {
    const activatedProtocols: EmergencyProtocol[] = [];

    for (const protocol of this.emergencyProtocols.values()) {
      if (protocol.severity === alert.severity || 
          (alert.severity === RegressionSeverity.CRITICAL && protocol.severity === RegressionSeverity.SEVERE)) {
        
        // Check if activation criteria are met
        const criteriaMatch = this.checkProtocolCriteria(protocol, alert);
        
        if (criteriaMatch) {
          console.log(`Activating emergency protocol: ${protocol.name}`);
          activatedProtocols.push(protocol);
          
          // Execute immediate actions
          await this.executeProtocolActions(protocol, alert);
        }
      }
    }

    return activatedProtocols;
  }

  private checkProtocolCriteria(protocol: EmergencyProtocol, alert: RegressionAlert): boolean {
    // Check if any of the protocol criteria match the alert's risk factors
    return protocol.activationCriteria.some(criteria => 
      alert.riskFactors.some(factor => 
        factor.type.includes(criteria.toLowerCase()) ||
        factor.description.toLowerCase().includes(criteria.toLowerCase())
      )
    );
  }

  private async executeProtocolActions(protocol: EmergencyProtocol, alert: RegressionAlert): Promise<void> {
    console.log(`Executing ${protocol.immediateActions.length} immediate actions for protocol ${protocol.name}`);
    
    for (const action of protocol.immediateActions) {
      try {
        await this.executeAction(action, alert);
      } catch (error) {
        console.error(`Failed to execute action "${action}":`, error);
      }
    }
  }

  private async executeAction(action: string, alert: RegressionAlert): Promise<void> {
    // Implementation would depend on the specific action
    // This is a placeholder for various emergency actions
    console.log(`Executing emergency action: ${action} for alert ${alert.id}`);
    
    switch (action.toLowerCase()) {
      case 'notify_emergency_team':
        // Notify emergency response team
        break;
      case 'schedule_immediate_session':
        // Schedule emergency session
        break;
      case 'activate_crisis_hotline':
        // Provide crisis hotline information
        break;
      case 'assess_safety':
        // Initiate safety assessment
        break;
      default:
        console.log(`Standard emergency action executed: ${action}`);
    }
  }

  private async assignPeerSupport(alert: RegressionAlert): Promise<PeerSupportGroup | undefined> {
    // Only assign peer support for moderate to severe cases
    if (alert.severity === RegressionSeverity.MILD) {
      return undefined;
    }

    // Find appropriate peer support group based on risk factors
    const suitableGroups = Array.from(this.peerSupportGroups.values())
      .filter(group => {
        // Check availability
        if (!group.availability || group.currentMembers >= group.capacity) {
          return false;
        }

        // Match specialty to risk factors
        return alert.riskFactors.some(factor => 
          group.specialty.toLowerCase().includes(factor.type.toLowerCase()) ||
          factor.type.toLowerCase().includes(group.specialty.toLowerCase())
        );
      });

    if (suitableGroups.length === 0) {
      return undefined;
    }

    // Select group with best fit and capacity
    const selectedGroup = suitableGroups.reduce((best, group) => {
      const capacityRatio = group.currentMembers / group.capacity;
      const bestCapacityRatio = best.currentMembers / best.capacity;
      
      return capacityRatio < bestCapacityRatio ? group : best;
    });

    // Add couple to peer support group
    selectedGroup.currentMembers += 1;
    
    console.log(`Assigned peer support group: ${selectedGroup.name} for alert ${alert.id}`);
    return selectedGroup;
  }

  private recordInterventions(coupleId: string, interventions: Intervention[]): void {
    if (!this.activeInterventions.has(coupleId)) {
      this.activeInterventions.set(coupleId, []);
    }
    
    const existingInterventions = this.activeInterventions.get(coupleId)!;
    existingInterventions.push(...interventions);
    
    console.log(`Recorded ${interventions.length} interventions for couple ${coupleId}`);
  }

  // Resource management methods
  private initializeResources(): void {
    // Communication resources
    this.addSupportResource({
      id: 'comm_basics',
      name: 'Effective Communication Fundamentals',
      type: 'video',
      category: 'communication',
      difficulty: 'beginner',
      duration: 20,
      url: '/resources/communication-basics',
      description: 'Learn the basics of healthy relationship communication',
      effectiveness: 0.8,
      applicableRiskFactors: ['communication', 'communication_breakdown', 'emotional_disconnection']
    });

    this.addSupportResource({
      id: 'active_listening',
      name: 'Active Listening Workshop',
      type: 'exercise',
      category: 'communication',
      difficulty: 'intermediate',
      duration: 45,
      url: '/resources/active-listening',
      description: 'Interactive exercises to improve listening skills',
      effectiveness: 0.85,
      applicableRiskFactors: ['communication', 'communication_breakdown']
    });

    // Trust building resources
    this.addSupportResource({
      id: 'trust_rebuild',
      name: 'Rebuilding Trust After Betrayal',
      type: 'article',
      category: 'trust',
      difficulty: 'advanced',
      duration: 30,
      url: '/resources/trust-rebuilding',
      description: 'Comprehensive guide to rebuilding trust in relationships',
      effectiveness: 0.75,
      applicableRiskFactors: ['trust', 'trust_erosion']
    });

    // Intimacy resources
    this.addSupportResource({
      id: 'intimacy_connection',
      name: 'Emotional and Physical Connection',
      type: 'worksheet',
      category: 'intimacy',
      difficulty: 'intermediate',
      duration: 60,
      url: '/resources/intimacy-connection',
      description: 'Exercises to strengthen emotional and physical intimacy',
      effectiveness: 0.7,
      applicableRiskFactors: ['intimacy', 'intimacy_withdrawal', 'emotional_disconnection']
    });

    // Crisis intervention resources
    this.addSupportResource({
      id: 'crisis_meditation',
      name: 'Crisis Calm: Mindfulness for Relationship Stress',
      type: 'meditation',
      category: 'crisis',
      difficulty: 'beginner',
      duration: 15,
      url: '/resources/crisis-meditation',
      description: 'Guided meditation for relationship crisis moments',
      effectiveness: 0.6,
      applicableRiskFactors: ['conflict_escalation', 'emotional_disconnection']
    });
  }

  private initializeProtocols(): void {
    // Critical severity protocol
    this.emergencyProtocols.set('critical_intervention', {
      id: 'critical_intervention',
      name: 'Critical Relationship Crisis Protocol',
      severity: RegressionSeverity.CRITICAL,
      activationCriteria: ['commitment_doubt', 'trust_erosion', 'communication_breakdown'],
      immediateActions: [
        'notify_emergency_team',
        'schedule_immediate_session',
        'assess_safety',
        'activate_crisis_hotline'
      ],
      resources: ['crisis_meditation', 'emergency_contact_list', 'safety_plan'],
      timeline: 15, // 15 minutes
      escalationPath: ['emergency_team_lead', 'clinical_supervisor', 'program_director']
    });

    // Severe severity protocol
    this.emergencyProtocols.set('severe_intervention', {
      id: 'severe_intervention',
      name: 'Severe Regression Intervention Protocol',
      severity: RegressionSeverity.SEVERE,
      activationCriteria: ['multiple_declines', 'trust_erosion', 'conflict_escalation'],
      immediateActions: [
        'schedule_immediate_session',
        'activate_additional_resources',
        'notify_supervisor'
      ],
      resources: ['trust_rebuild', 'active_listening', 'conflict_resolution'],
      timeline: 60, // 1 hour
      escalationPath: ['assigned_coach', 'senior_coach', 'clinical_supervisor']
    });
  }

  private initializePeerSupportGroups(): void {
    this.peerSupportGroups.set('communication_support', {
      id: 'communication_support',
      name: 'Communication Skills Support Group',
      specialty: 'communication',
      capacity: 8,
      currentMembers: 3,
      meetingSchedule: 'Weekly, Thursdays 7PM',
      facilitatorId: 'facilitator_001',
      availability: true
    });

    this.peerSupportGroups.set('trust_recovery', {
      id: 'trust_recovery',
      name: 'Trust Recovery Support Group',
      specialty: 'trust',
      capacity: 6,
      currentMembers: 2,
      meetingSchedule: 'Bi-weekly, Tuesdays 6PM',
      facilitatorId: 'facilitator_002',
      availability: true
    });

    this.peerSupportGroups.set('crisis_support', {
      id: 'crisis_support',
      name: 'Crisis Support Network',
      specialty: 'crisis',
      capacity: 10,
      currentMembers: 5,
      meetingSchedule: 'As needed, 24/7 availability',
      facilitatorId: 'facilitator_003',
      availability: true
    });
  }

  private addSupportResource(resource: SupportResource): void {
    this.supportResources.set(resource.id, resource);
  }

  // Public methods for system management
  getActiveInterventions(coupleId: string): Intervention[] {
    return this.activeInterventions.get(coupleId) || [];
  }

  updateInterventionOutcome(
    coupleId: string, 
    interventionId: string, 
    outcome: InterventionOutcome
  ): boolean {
    const interventions = this.activeInterventions.get(coupleId);
    if (!interventions) return false;

    const intervention = interventions.find(i => i.id === interventionId);
    if (!intervention) return false;

    intervention.outcomes.push(outcome);
    intervention.effectiveness = outcome.effectivenessScore;

    if (outcome.effectivenessScore >= 0.8) {
      intervention.completedDate = new Date();
    }

    return true;
  }

  getAvailablePeerSupport(): PeerSupportGroup[] {
    return Array.from(this.peerSupportGroups.values())
      .filter(group => group.availability && group.currentMembers < group.capacity);
  }

  getSupportResources(category?: string): SupportResource[] {
    const resources = Array.from(this.supportResources.values());
    return category ? resources.filter(r => r.category === category) : resources;
  }
}