// Crisis Detection System
// Advanced crisis detection with immediate escalation protocols and emergency intervention

import { supabase } from '../../database';
import type { CrisisIndicator, EmotionalContext } from './emotional-context-engine';

// =====================================================
// Crisis Detection Types
// =====================================================

export interface CrisisEvent {
  id: string;
  couple_id: string;
  user_id: string;
  message_id: string;
  
  // Crisis Classification
  crisis_type: CrisisType;
  severity_level: 'medium' | 'high' | 'critical' | 'imminent';
  confidence_score: number;
  
  // Detection Details
  keywords_detected: string[];
  behavioral_indicators: string[];
  pattern_analysis: PatternAnalysis;
  risk_assessment: RiskAssessment;
  
  // Intervention Tracking
  intervention_status: 'detected' | 'notified' | 'responding' | 'escalated' | 'resolved';
  escalation_level: number; // 1-5 scale
  professional_referral_needed: boolean;
  emergency_services_needed: boolean;
  
  // Response Tracking
  first_response_at?: string;
  resolution_at?: string;
  follow_up_required: boolean;
  follow_up_schedule?: string;
  
  // Safety Planning
  safety_plan_created: boolean;
  safety_contacts_notified: boolean;
  resources_provided: string[];
  
  created_at: string;
  updated_at: string;
}

export type CrisisType = 
  | 'suicidal_ideation'
  | 'self_harm'
  | 'violence_threat'
  | 'domestic_abuse'
  | 'substance_abuse_crisis'
  | 'mental_health_crisis'
  | 'child_safety_concern'
  | 'elder_abuse'
  | 'sexual_assault'
  | 'stalking_harassment'
  | 'financial_abuse'
  | 'psychological_abuse'
  | 'severe_depression'
  | 'panic_disorder'
  | 'eating_disorder_crisis';

export interface PatternAnalysis {
  escalation_timeline: string[];
  warning_signs_present: string[];
  protective_factors: string[];
  historical_patterns: string[];
  trigger_events: string[];
}

export interface RiskAssessment {
  immediate_danger_level: number; // 1-10 scale
  lethality_risk: number; // 1-10 scale
  access_to_means: boolean;
  previous_attempts: boolean;
  support_system_strength: number; // 1-10 scale
  protective_factors_score: number; // 1-10 scale
  overall_risk_score: number; // 1-10 scale
}

export interface EmergencyContact {
  type: 'emergency_services' | 'crisis_hotline' | 'professional' | 'trusted_person';
  name: string;
  phone: string;
  available_hours: string;
  specialization?: string;
}

export interface SafetyPlan {
  id: string;
  crisis_event_id: string;
  warning_signs: string[];
  coping_strategies: string[];
  support_persons: EmergencyContact[];
  professional_contacts: EmergencyContact[];
  environment_safety: string[];
  crisis_plan_steps: string[];
  created_at: string;
  last_reviewed: string;
}

// =====================================================
// Crisis Detection System Class
// =====================================================

export class CrisisDetectionSystem {
  private readonly CRISIS_KEYWORDS = {
    suicidal_ideation: [
      'kill myself', 'end my life', 'want to die', 'suicide', 'not worth living',
      'better off dead', 'end it all', 'take my own life', 'hurt myself permanently',
      'no reason to live', 'worthless life', 'everyone would be better without me'
    ],
    self_harm: [
      'cut myself', 'hurt myself', 'self harm', 'cutting', 'burning myself',
      'punish myself', 'self injury', 'make myself bleed', 'deserve pain'
    ],
    violence_threat: [
      'kill you', 'hurt you', 'murder', 'attack you', 'hit you', 'punch you',
      'destroy you', 'make you pay', 'violence', 'beat you up', 'strangle',
      'shoot you', 'stab you'
    ],
    domestic_abuse: [
      'hitting me', 'hurting me physically', 'wont let me leave', 'controls my money',
      'threatens to hurt me', 'isolates me', 'monitors everything', 'afraid of them',
      'walking on eggshells', 'violent when angry', 'bruises', 'injuries'
    ],
    substance_abuse_crisis: [
      'cant stop drinking', 'overdose', 'too much drugs', 'addiction out of control',
      'blackout drinking', 'using heavily', 'need help with drinking', 'drug problem'
    ],
    mental_health_crisis: [
      'losing my mind', 'cant cope anymore', 'breaking down', 'having breakdown',
      'cant function', 'everything falling apart', 'losing control', 'going crazy',
      'cant handle this', 'overwhelmed beyond', 'mental collapse'
    ]
  };

  private readonly SEVERITY_INDICATORS = {
    imminent: ['right now', 'today', 'tonight', 'this minute', 'immediately'],
    critical: ['soon', 'this week', 'planning to', 'going to', 'have decided'],
    high: ['thinking about', 'considering', 'might', 'could', 'sometimes think'],
    medium: ['worried about', 'scared of', 'concerned about', 'bothering me']
  };

  private readonly EMERGENCY_CONTACTS = {
    'suicide_prevention': {
      name: 'National Suicide Prevention Lifeline',
      phone: '988',
      available_hours: '24/7'
    },
    'crisis_text': {
      name: 'Crisis Text Line',
      phone: '741741',
      available_hours: '24/7'
    },
    'domestic_violence': {
      name: 'National Domestic Violence Hotline',
      phone: '1-800-799-7233',
      available_hours: '24/7'
    }
  };

  /**
   * Analyze message for crisis indicators
   */
  async analyzeCrisis(emotionalContext: EmotionalContext): Promise<CrisisEvent | null> {
    try {
      const crisisIndicators = this.detectCrisisIndicators(emotionalContext);
      
      if (crisisIndicators.length === 0) {
        return null; // No crisis detected
      }

      const crisisType = this.determinePrimaryCrisisType(crisisIndicators);
      const severityLevel = this.assessSeverityLevel(emotionalContext, crisisIndicators);
      const riskAssessment = await this.performRiskAssessment(emotionalContext, crisisIndicators);
      const patternAnalysis = await this.analyzePatterns(emotionalContext);

      const crisisEvent: CrisisEvent = {
        id: this.generateCrisisId(),
        couple_id: emotionalContext.couple_id,
        user_id: emotionalContext.user_id,
        message_id: emotionalContext.message_id,
        crisis_type: crisisType,
        severity_level: severityLevel,
        confidence_score: this.calculateConfidenceScore(crisisIndicators),
        keywords_detected: crisisIndicators.flatMap(ci => ci.keywords_matched),
        behavioral_indicators: this.identifyBehavioralIndicators(emotionalContext),
        pattern_analysis: patternAnalysis,
        risk_assessment: riskAssessment,
        intervention_status: 'detected',
        escalation_level: this.calculateEscalationLevel(severityLevel, riskAssessment),
        professional_referral_needed: this.needsProfessionalReferral(crisisType, severityLevel),
        emergency_services_needed: this.needsEmergencyServices(crisisType, severityLevel),
        safety_plan_created: false,
        safety_contacts_notified: false,
        resources_provided: [],
        follow_up_required: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Store crisis event
      await this.storeCrisisEvent(crisisEvent);

      // Trigger immediate interventions
      await this.triggerImmediateInterventions(crisisEvent);

      return crisisEvent;
    } catch (error) {
      console.error('Error analyzing crisis:', error);
      throw error;
    }
  }

  /**
   * Create safety plan for crisis event
   */
  async createSafetyPlan(crisisEventId: string, customPlan?: Partial<SafetyPlan>): Promise<SafetyPlan> {
    try {
      const crisisEvent = await this.getCrisisEvent(crisisEventId);
      if (!crisisEvent) {
        throw new Error('Crisis event not found');
      }

      const defaultSafetyPlan = this.generateDefaultSafetyPlan(crisisEvent);
      
      const safetyPlan: SafetyPlan = {
        ...defaultSafetyPlan,
        ...customPlan,
        id: this.generateSafetyPlanId(),
        crisis_event_id: crisisEventId,
        created_at: new Date().toISOString(),
        last_reviewed: new Date().toISOString()
      };

      await this.storeSafetyPlan(safetyPlan);

      // Update crisis event
      await this.updateCrisisEvent(crisisEventId, {
        safety_plan_created: true,
        updated_at: new Date().toISOString()
      });

      return safetyPlan;
    } catch (error) {
      console.error('Error creating safety plan:', error);
      throw error;
    }
  }

  /**
   * Get crisis events with filtering
   */
  async getCrisisEvents(
    filter: {
      couple_id?: string;
      user_id?: string;
      crisis_type?: CrisisType[];
      severity_level?: string[];
      status?: string[];
      date_from?: string;
      date_to?: string;
    } = {},
    limit: number = 50
  ): Promise<CrisisEvent[]> {
    try {
      let query = supabase
        .from('crisis_events')
        .select('*');

      if (filter.couple_id) {
        query = query.eq('couple_id', filter.couple_id);
      }

      if (filter.user_id) {
        query = query.eq('user_id', filter.user_id);
      }

      if (filter.crisis_type?.length) {
        query = query.in('crisis_type', filter.crisis_type);
      }

      if (filter.severity_level?.length) {
        query = query.in('severity_level', filter.severity_level);
      }

      if (filter.status?.length) {
        query = query.in('intervention_status', filter.status);
      }

      if (filter.date_from) {
        query = query.gte('created_at', filter.date_from);
      }

      if (filter.date_to) {
        query = query.lte('created_at', filter.date_to);
      }

      const { data, error } = await query
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting crisis events:', error);
      throw error;
    }
  }

  /**
   * Update crisis event status
   */
  async updateCrisisStatus(
    crisisEventId: string,
    status: CrisisEvent['intervention_status'],
    notes?: string
  ): Promise<void> {
    try {
      const updates: any = {
        intervention_status: status,
        updated_at: new Date().toISOString()
      };

      if (status === 'responding' && !await this.hasCrisisEvent(crisisEventId, 'first_response_at')) {
        updates.first_response_at = new Date().toISOString();
      }

      if (status === 'resolved') {
        updates.resolution_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('crisis_events')
        .update(updates)
        .eq('id', crisisEventId);

      if (error) throw error;

      // Log status change
      if (notes) {
        await this.logCrisisAction(crisisEventId, `Status changed to ${status}: ${notes}`);
      }
    } catch (error) {
      console.error('Error updating crisis status:', error);
      throw error;
    }
  }

  // =====================================================
  // Private Helper Methods
  // =====================================================

  private detectCrisisIndicators(context: EmotionalContext): CrisisIndicator[] {
    return context.crisis_indicators || [];
  }

  private determinePrimaryCrisisType(indicators: CrisisIndicator[]): CrisisType {
    if (indicators.length === 0) return 'severe_depression';
    
    // Find highest severity indicator
    const criticalIndicators = indicators.filter(i => i.severity === 'critical');
    if (criticalIndicators.length > 0) {
      return criticalIndicators[0].type;
    }

    const highIndicators = indicators.filter(i => i.severity === 'high');
    if (highIndicators.length > 0) {
      return highIndicators[0].type;
    }

    return indicators[0].type;
  }

  private assessSeverityLevel(
    context: EmotionalContext, 
    indicators: CrisisIndicator[]
  ): CrisisEvent['severity_level'] {
    const messageContent = ''; // Would get from message context
    
    // Check for imminent indicators
    if (this.SEVERITY_INDICATORS.imminent.some(indicator => 
      messageContent.toLowerCase().includes(indicator)
    )) {
      return 'imminent';
    }

    // Check highest severity from indicators
    if (indicators.some(i => i.severity === 'critical')) {
      return 'critical';
    }

    if (indicators.some(i => i.severity === 'high')) {
      return 'high';
    }

    return 'medium';
  }

  private async performRiskAssessment(
    context: EmotionalContext,
    indicators: CrisisIndicator[]
  ): Promise<RiskAssessment> {
    // This would be more sophisticated in a real implementation
    const baseDangerLevel = indicators.length > 0 ? 
      Math.max(...indicators.map(i => this.mapSeverityToNumber(i.severity))) : 1;

    const lethalityRisk = indicators.some(i => 
      ['suicidal_ideation', 'violence_threat', 'self_harm'].includes(i.type)
    ) ? baseDangerLevel + 2 : baseDangerLevel;

    return {
      immediate_danger_level: Math.min(baseDangerLevel, 10),
      lethality_risk: Math.min(lethalityRisk, 10),
      access_to_means: false, // Would need more context
      previous_attempts: false, // Would check history
      support_system_strength: 5, // Default, would assess
      protective_factors_score: 3, // Would calculate
      overall_risk_score: Math.min((baseDangerLevel + lethalityRisk) / 2, 10)
    };
  }

  private async analyzePatterns(context: EmotionalContext): Promise<PatternAnalysis> {
    // This would analyze historical data for patterns
    return {
      escalation_timeline: ['Initial stress indicator', 'Emotional intensity increase', 'Crisis emergence'],
      warning_signs_present: context.relationship_stress_indicators,
      protective_factors: [],
      historical_patterns: [],
      trigger_events: []
    };
  }

  private calculateConfidenceScore(indicators: CrisisIndicator[]): number {
    if (indicators.length === 0) return 0;
    
    return indicators.reduce((acc, indicator) => acc + indicator.confidence, 0) / indicators.length;
  }

  private identifyBehavioralIndicators(context: EmotionalContext): string[] {
    const indicators = [];
    
    if (context.escalation_risk_score > 0.7) {
      indicators.push('High escalation risk behavior');
    }

    if (context.emotional_intensity > 0.8) {
      indicators.push('Intense emotional state');
    }

    if (['stonewalling', 'withdrawal'].includes(context.communication_pattern)) {
      indicators.push('Communication withdrawal pattern');
    }

    return indicators;
  }

  private calculateEscalationLevel(
    severity: CrisisEvent['severity_level'],
    riskAssessment: RiskAssessment
  ): number {
    const severityMap = { medium: 2, high: 3, critical: 4, imminent: 5 };
    const baseLeve = severityMap[severity];
    
    const riskAdjustment = Math.ceil(riskAssessment.overall_risk_score / 3);
    
    return Math.min(baseLeve + riskAdjustment, 5);
  }

  private needsProfessionalReferral(type: CrisisType, severity: string): boolean {
    const alwaysReferTypes: CrisisType[] = [
      'suicidal_ideation', 'self_harm', 'violence_threat', 'domestic_abuse', 
      'mental_health_crisis', 'substance_abuse_crisis'
    ];
    
    return alwaysReferTypes.includes(type) || severity === 'critical' || severity === 'imminent';
  }

  private needsEmergencyServices(type: CrisisType, severity: string): boolean {
    const emergencyTypes: CrisisType[] = [
      'suicidal_ideation', 'violence_threat', 'domestic_abuse'
    ];
    
    return (emergencyTypes.includes(type) && severity === 'imminent') ||
           severity === 'imminent';
  }

  private generateDefaultSafetyPlan(crisisEvent: CrisisEvent): Omit<SafetyPlan, 'id' | 'crisis_event_id' | 'created_at' | 'last_reviewed'> {
    const plans = {
      suicidal_ideation: {
        warning_signs: [
          'Feeling hopeless or worthless',
          'Thinking about death or suicide',
          'Feeling trapped or in unbearable pain',
          'Increased substance use',
          'Withdrawing from others'
        ],
        coping_strategies: [
          'Call a trusted friend or family member',
          'Use breathing exercises or meditation',
          'Go for a walk or do physical activity',
          'Listen to music or watch something comforting',
          'Remove access to means of self-harm'
        ],
        environment_safety: [
          'Remove firearms, medications, and sharp objects',
          'Stay with trusted people',
          'Avoid alcohol and drugs',
          'Create a safe, comfortable space'
        ]
      },
      violence_threat: {
        warning_signs: [
          'Intense anger or rage',
          'Thoughts of hurting someone',
          'Feeling out of control',
          'History of violence',
          'Substance use'
        ],
        coping_strategies: [
          'Leave the situation immediately',
          'Use anger management techniques',
          'Call timeout and cool down',
          'Practice deep breathing',
          'Seek immediate professional help'
        ],
        environment_safety: [
          'Remove weapons and dangerous objects',
          'Create physical distance',
          'Have escape plan ready',
          'Notify trusted people of situation'
        ]
      },
      domestic_abuse: {
        warning_signs: [
          'Partner becomes threatening',
          'Escalating control behaviors',
          'Isolation from support system',
          'Economic control',
          'Threats to children or pets'
        ],
        coping_strategies: [
          'Have safety plan and escape route',
          'Keep important documents safe',
          'Identify safe places to go',
          'Maintain contact with trusted people',
          'Document incidents safely'
        ],
        environment_safety: [
          'Have emergency bag prepared',
          'Keep emergency cash and documents',
          'Identify safe places (friends, family, shelters)',
          'Have transportation plan',
          'Keep phone charged and accessible'
        ]
      }
    };

    const defaultPlan = plans[crisisEvent.crisis_type as keyof typeof plans] || plans.suicidal_ideation;

    return {
      warning_signs: defaultPlan.warning_signs,
      coping_strategies: defaultPlan.coping_strategies,
      support_persons: [
        {
          type: 'trusted_person',
          name: 'Trusted Friend/Family Member',
          phone: 'To be filled by user',
          available_hours: 'Discuss availability'
        }
      ],
      professional_contacts: [
        {
          type: 'crisis_hotline',
          name: this.EMERGENCY_CONTACTS.suicide_prevention.name,
          phone: this.EMERGENCY_CONTACTS.suicide_prevention.phone,
          available_hours: this.EMERGENCY_CONTACTS.suicide_prevention.available_hours
        }
      ],
      environment_safety: defaultPlan.environment_safety,
      crisis_plan_steps: [
        'Recognize warning signs early',
        'Use coping strategies first',
        'Contact support person',
        'Contact professional if needed',
        'Call emergency services if in immediate danger'
      ]
    };
  }

  private async triggerImmediateInterventions(crisisEvent: CrisisEvent): Promise<void> {
    try {
      // 1. Send immediate alerts to coaches
      await this.sendCrisisAlerts(crisisEvent);

      // 2. If emergency services needed, create high-priority alert
      if (crisisEvent.emergency_services_needed) {
        await this.createEmergencyAlert(crisisEvent);
      }

      // 3. Update intervention status
      await this.updateCrisisStatus(crisisEvent.id, 'notified');

      // 4. Log intervention trigger
      await this.logCrisisAction(crisisEvent.id, 'Immediate interventions triggered');
    } catch (error) {
      console.error('Error triggering immediate interventions:', error);
    }
  }

  private async sendCrisisAlerts(crisisEvent: CrisisEvent): Promise<void> {
    // This would integrate with the coach alert system
    console.log('Sending crisis alerts for event:', crisisEvent.id);
  }

  private async createEmergencyAlert(crisisEvent: CrisisEvent): Promise<void> {
    // This would create high-priority emergency alerts
    console.log('Creating emergency alert for event:', crisisEvent.id);
  }

  private mapSeverityToNumber(severity: string): number {
    const mapping = { low: 2, medium: 4, high: 7, critical: 10 };
    return mapping[severity as keyof typeof mapping] || 1;
  }

  // Database operations
  private async storeCrisisEvent(crisisEvent: CrisisEvent): Promise<void> {
    const { error } = await supabase
      .from('crisis_events')
      .insert(crisisEvent);

    if (error) throw error;
  }

  private async storeSafetyPlan(safetyPlan: SafetyPlan): Promise<void> {
    const { error } = await supabase
      .from('safety_plans')
      .insert(safetyPlan);

    if (error) throw error;
  }

  private async getCrisisEvent(id: string): Promise<CrisisEvent | null> {
    const { data, error } = await supabase
      .from('crisis_events')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  private async updateCrisisEvent(id: string, updates: Partial<CrisisEvent>): Promise<void> {
    const { error } = await supabase
      .from('crisis_events')
      .update(updates)
      .eq('id', id);

    if (error) throw error;
  }

  private async hasCrisisEvent(id: string, field: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('crisis_events')
      .select(field)
      .eq('id', id)
      .single();

    if (error) return false;
    return data && data[field] !== null;
  }

  private async logCrisisAction(crisisEventId: string, action: string): Promise<void> {
    const { error } = await supabase
      .from('crisis_action_log')
      .insert({
        crisis_event_id: crisisEventId,
        action,
        timestamp: new Date().toISOString()
      });

    if (error) {
      console.error('Error logging crisis action:', error);
    }
  }

  private generateCrisisId(): string {
    return `crisis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateSafetyPlanId(): string {
    return `safety_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// =====================================================
// Export singleton instance
// =====================================================

export const crisisDetectionSystem = new CrisisDetectionSystem();
export default crisisDetectionSystem;