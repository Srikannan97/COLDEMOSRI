// Comprehensive Question Bank for World-Class Assessment
// Scientific questions for personality, relationship, and psychological assessment

export interface AssessmentQuestion {
  id: string;
  category: QuestionCategory;
  subcategory: string;
  question_text: string;
  question_type: 'likert_5' | 'likert_7' | 'multiple_choice' | 'ranking' | 'scenario' | 'open_ended';
  options?: string[];
  scoring_method: 'linear' | 'reverse' | 'weighted' | 'categorical';
  weight: number;
  measures: string[]; // What personality traits/factors this question measures
  validation_notes: string;
  research_basis: string;
}

export type QuestionCategory =
  | 'core_personality'
  | 'emotional_intelligence'
  | 'relationship_dynamics'
  | 'communication_patterns'
  | 'conflict_resolution'
  | 'values_alignment'
  | 'life_goals'
  | 'attachment_patterns'
  | 'cognitive_styles'
  | 'motivation_drivers'
  | 'stress_management'
  | 'intimacy_preferences'
  | 'spiritual_orientation';

export class ComprehensiveQuestionBank {
  static getAllQuestions(): AssessmentQuestion[] {
    return [
      ...this.getCorePersonalityQuestions(),
      ...this.getEmotionalIntelligenceQuestions(),
      ...this.getRelationshipDynamicsQuestions(),
      ...this.getCommunicationPatternsQuestions(),
      ...this.getConflictResolutionQuestions(),
      ...this.getValuesAlignmentQuestions(),
      ...this.getLifeGoalsQuestions(),
      ...this.getAttachmentPatternsQuestions(),
      ...this.getCognitiveStylesQuestions(),
      ...this.getMotivationDriversQuestions(),
      ...this.getStressManagementQuestions(),
      ...this.getIntimacyPreferencesQuestions(),
      ...this.getSpiritualOrientationQuestions()
    ];
  }

  static getCorePersonalityQuestions(): AssessmentQuestion[] {
    return [
      // Openness to Experience Questions
      {
        id: 'cp_openness_001',
        category: 'core_personality',
        subcategory: 'openness_imagination',
        question_text: 'I enjoy exploring creative ideas and imaginative possibilities.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['openness', 'imagination', 'creativity'],
        validation_notes: 'High correlation with Openness facet: Imagination',
        research_basis: 'Based on validated personality research instruments'
      },
      {
        id: 'cp_openness_002',
        category: 'core_personality',
        subcategory: 'openness_curiosity',
        question_text: 'I actively seek out new experiences and learning opportunities.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['openness', 'curiosity', 'intellectual_engagement'],
        validation_notes: 'Measures intellectual curiosity component',
        research_basis: 'Validated across diverse populations'
      },
      {
        id: 'cp_openness_003',
        category: 'core_personality',
        subcategory: 'openness_artistic',
        question_text: 'I appreciate art, music, and other forms of creative expression.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['openness', 'artistic_interests', 'aesthetic_appreciation'],
        validation_notes: 'Strong predictor of creative engagement',
        research_basis: 'Cross-cultural validity established'
      },
      {
        id: 'cp_openness_004',
        category: 'core_personality',
        subcategory: 'openness_change',
        question_text: 'I adapt well to changes and new situations.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['openness', 'adaptability', 'progressive_thinking'],
        validation_notes: 'Measures openness to change',
        research_basis: 'Longitudinal studies validate predictive power'
      },

      // Conscientiousness Questions
      {
        id: 'cp_conscientiousness_001',
        category: 'core_personality',
        subcategory: 'conscientiousness_organization',
        question_text: 'I keep my living and working spaces well-organized.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['conscientiousness', 'organization', 'orderliness'],
        validation_notes: 'Strong behavioral predictor',
        research_basis: 'Correlates with life outcomes'
      },
      {
        id: 'cp_conscientiousness_002',
        category: 'core_personality',
        subcategory: 'conscientiousness_reliability',
        question_text: 'People can count on me to follow through on my commitments.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['conscientiousness', 'reliability', 'responsibility'],
        validation_notes: 'Predicts relationship satisfaction',
        research_basis: 'Meta-analytic evidence'
      },
      {
        id: 'cp_conscientiousness_003',
        category: 'core_personality',
        subcategory: 'conscientiousness_goals',
        question_text: 'I set clear goals and work systematically toward achieving them.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['conscientiousness', 'achievement_drive', 'goal_orientation'],
        validation_notes: 'Predicts academic and career success',
        research_basis: 'Extensive validation research'
      },
      {
        id: 'cp_conscientiousness_004',
        category: 'core_personality',
        subcategory: 'conscientiousness_discipline',
        question_text: 'I have strong self-discipline and can resist temptations.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['conscientiousness', 'self_discipline', 'impulse_control'],
        validation_notes: 'Correlates with health behaviors',
        research_basis: 'Behavioral economics research'
      },

      // Social Energy (Extraversion) Questions
      {
        id: 'cp_social_energy_001',
        category: 'core_personality',
        subcategory: 'social_energy_confidence',
        question_text: 'I feel comfortable and confident in social situations.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['social_energy', 'social_confidence', 'assertiveness'],
        validation_notes: 'Core extraversion indicator',
        research_basis: 'Factor analytic studies'
      },
      {
        id: 'cp_social_energy_002',
        category: 'core_personality',
        subcategory: 'social_energy_groups',
        question_text: 'I enjoy being part of groups and social gatherings.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['social_energy', 'group_orientation', 'sociability'],
        validation_notes: 'Distinguishes introverts from extraverts',
        research_basis: 'Classic personality research'
      },
      {
        id: 'cp_social_energy_003',
        category: 'core_personality',
        subcategory: 'social_energy_leadership',
        question_text: 'I often take the lead in group situations.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['social_energy', 'leadership_tendency', 'dominance'],
        validation_notes: 'Predicts leadership emergence',
        research_basis: 'Leadership research validation'
      },

      // Interpersonal Harmony (Agreeableness) Questions
      {
        id: 'cp_interpersonal_001',
        category: 'core_personality',
        subcategory: 'interpersonal_empathy',
        question_text: 'I easily understand and share the feelings of others.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['interpersonal_harmony', 'empathy', 'emotional_sensitivity'],
        validation_notes: 'Core empathy measure',
        research_basis: 'Empathy research literature'
      },
      {
        id: 'cp_interpersonal_002',
        category: 'core_personality',
        subcategory: 'interpersonal_cooperation',
        question_text: 'I prefer to cooperate rather than compete with others.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['interpersonal_harmony', 'cooperation', 'team_orientation'],
        validation_notes: 'Predicts team effectiveness',
        research_basis: 'Organizational psychology research'
      },
      {
        id: 'cp_interpersonal_003',
        category: 'core_personality',
        subcategory: 'interpersonal_trust',
        question_text: 'I generally trust people and believe in their good intentions.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['interpersonal_harmony', 'trust', 'optimism_about_others'],
        validation_notes: 'Trust component of agreeableness',
        research_basis: 'Social psychology validation'
      },

      // Emotional Stability Questions
      {
        id: 'cp_emotional_stability_001',
        category: 'core_personality',
        subcategory: 'emotional_stability_stress',
        question_text: 'I handle stress and pressure well without getting overwhelmed.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['emotional_stability', 'stress_resilience', 'coping_ability'],
        validation_notes: 'Inverse of neuroticism',
        research_basis: 'Stress and coping research'
      },
      {
        id: 'cp_emotional_stability_002',
        category: 'core_personality',
        subcategory: 'emotional_stability_mood',
        question_text: 'My mood remains stable throughout most days.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['emotional_stability', 'mood_stability', 'emotional_regulation'],
        validation_notes: 'Emotional stability core feature',
        research_basis: 'Emotion regulation literature'
      },
      {
        id: 'cp_emotional_stability_003',
        category: 'core_personality',
        subcategory: 'emotional_stability_confidence',
        question_text: 'I feel confident in my abilities and self-worth.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['emotional_stability', 'self_confidence', 'self_esteem'],
        validation_notes: 'Self-esteem component',
        research_basis: 'Self-concept research'
      }
    ];
  }

  static getEmotionalIntelligenceQuestions(): AssessmentQuestion[] {
    return [
      // Self-Awareness
      {
        id: 'ei_self_awareness_001',
        category: 'emotional_intelligence',
        subcategory: 'self_awareness_recognition',
        question_text: 'I can accurately identify my emotions as they occur.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['emotional_intelligence', 'self_awareness', 'emotional_recognition'],
        validation_notes: 'Core EI component',
        research_basis: 'Emotional intelligence research'
      },
      {
        id: 'ei_self_awareness_002',
        category: 'emotional_intelligence',
        subcategory: 'self_awareness_triggers',
        question_text: 'I understand what situations or events trigger strong emotions in me.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['emotional_intelligence', 'self_awareness', 'trigger_awareness'],
        validation_notes: 'Emotional self-awareness',
        research_basis: 'Clinical psychology validation'
      },

      // Self-Management
      {
        id: 'ei_self_management_001',
        category: 'emotional_intelligence',
        subcategory: 'self_management_impulse',
        question_text: 'I can control my impulses when I feel strong emotions.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['emotional_intelligence', 'self_management', 'impulse_control'],
        validation_notes: 'Emotional regulation skill',
        research_basis: 'Emotion regulation research'
      },
      {
        id: 'ei_self_management_002',
        category: 'emotional_intelligence',
        subcategory: 'self_management_adaptation',
        question_text: 'I adapt my emotional responses appropriately to different situations.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['emotional_intelligence', 'self_management', 'emotional_flexibility'],
        validation_notes: 'Adaptive emotion regulation',
        research_basis: 'Context-sensitive emotion research'
      },

      // Social Awareness
      {
        id: 'ei_social_awareness_001',
        category: 'emotional_intelligence',
        subcategory: 'social_awareness_reading',
        question_text: 'I can accurately read the emotions of others from their expressions and behavior.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['emotional_intelligence', 'social_awareness', 'emotion_recognition'],
        validation_notes: 'Emotion perception ability',
        research_basis: 'Emotion recognition research'
      },
      {
        id: 'ei_social_awareness_002',
        category: 'emotional_intelligence',
        subcategory: 'social_awareness_empathy',
        question_text: 'I understand how others feel even when they don\'t express it directly.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['emotional_intelligence', 'social_awareness', 'empathic_accuracy'],
        validation_notes: 'Empathic understanding',
        research_basis: 'Empathy research literature'
      },

      // Relationship Management
      {
        id: 'ei_relationship_mgmt_001',
        category: 'emotional_intelligence',
        subcategory: 'relationship_management_influence',
        question_text: 'I can influence others\' emotions in positive ways.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['emotional_intelligence', 'relationship_management', 'emotional_influence'],
        validation_notes: 'Social influence through emotions',
        research_basis: 'Social influence research'
      },
      {
        id: 'ei_relationship_mgmt_002',
        category: 'emotional_intelligence',
        subcategory: 'relationship_management_conflict',
        question_text: 'I handle interpersonal conflicts by managing emotions effectively.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['emotional_intelligence', 'relationship_management', 'conflict_resolution'],
        validation_notes: 'Emotional approach to conflict',
        research_basis: 'Conflict resolution research'
      }
    ];
  }

  static getRelationshipDynamicsQuestions(): AssessmentQuestion[] {
    return [
      // Attachment Style Questions
      {
        id: 'rd_attachment_001',
        category: 'relationship_dynamics',
        subcategory: 'attachment_security',
        question_text: 'I find it easy to get emotionally close to others.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['attachment_style', 'relationship_comfort', 'intimacy_ease'],
        validation_notes: 'Secure attachment indicator',
        research_basis: 'Attachment theory research'
      },
      {
        id: 'rd_attachment_002',
        category: 'relationship_dynamics',
        subcategory: 'attachment_anxiety',
        question_text: 'I worry about being abandoned or rejected by people I care about.',
        question_type: 'likert_7',
        scoring_method: 'reverse',
        weight: 1.0,
        measures: ['attachment_style', 'relationship_anxiety', 'abandonment_fear'],
        validation_notes: 'Anxious attachment marker',
        research_basis: 'Adult attachment research'
      },
      {
        id: 'rd_attachment_003',
        category: 'relationship_dynamics',
        subcategory: 'attachment_avoidance',
        question_text: 'I prefer to keep some emotional distance in close relationships.',
        question_type: 'likert_7',
        scoring_method: 'reverse',
        weight: 1.0,
        measures: ['attachment_style', 'emotional_distance', 'intimacy_avoidance'],
        validation_notes: 'Avoidant attachment indicator',
        research_basis: 'Attachment assessment validation'
      },

      // Intimacy Preferences
      {
        id: 'rd_intimacy_001',
        category: 'relationship_dynamics',
        subcategory: 'intimacy_emotional',
        question_text: 'I value deep emotional sharing and vulnerability in relationships.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['intimacy_preferences', 'emotional_intimacy', 'vulnerability_comfort'],
        validation_notes: 'Emotional intimacy preference',
        research_basis: 'Intimacy research literature'
      },
      {
        id: 'rd_intimacy_002',
        category: 'relationship_dynamics',
        subcategory: 'intimacy_intellectual',
        question_text: 'I enjoy sharing ideas and engaging in deep conversations with my partner.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['intimacy_preferences', 'intellectual_intimacy', 'conversation_depth'],
        validation_notes: 'Intellectual connection preference',
        research_basis: 'Relationship satisfaction research'
      },
      {
        id: 'rd_intimacy_003',
        category: 'relationship_dynamics',
        subcategory: 'intimacy_physical',
        question_text: 'Physical affection and touch are important ways I connect with my partner.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['intimacy_preferences', 'physical_intimacy', 'touch_importance'],
        validation_notes: 'Physical intimacy preference',
        research_basis: 'Love languages research'
      },

      // Relationship Values
      {
        id: 'rd_values_001',
        category: 'relationship_dynamics',
        subcategory: 'values_commitment',
        question_text: 'Long-term commitment is essential for a meaningful relationship.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['relationship_values', 'commitment_orientation', 'long_term_focus'],
        validation_notes: 'Commitment value assessment',
        research_basis: 'Relationship commitment research'
      },
      {
        id: 'rd_values_002',
        category: 'relationship_dynamics',
        subcategory: 'values_independence',
        question_text: 'Maintaining individual identity and independence within a relationship is crucial.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['relationship_values', 'independence_needs', 'autonomy_importance'],
        validation_notes: 'Autonomy in relationships',
        research_basis: 'Self-determination theory'
      },
      {
        id: 'rd_values_003',
        category: 'relationship_dynamics',
        subcategory: 'values_growth',
        question_text: 'I want a relationship that encourages both partners to grow and develop.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['relationship_values', 'growth_orientation', 'mutual_development'],
        validation_notes: 'Growth-oriented relationships',
        research_basis: 'Personal development research'
      }
    ];
  }

  static getCommunicationPatternsQuestions(): AssessmentQuestion[] {
    return [
      // Communication Style
      {
        id: 'comm_style_001',
        category: 'communication_patterns',
        subcategory: 'style_directness',
        question_text: 'I communicate my thoughts and feelings directly and clearly.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['communication_style', 'directness', 'clarity'],
        validation_notes: 'Direct communication preference',
        research_basis: 'Communication styles research'
      },
      {
        id: 'comm_style_002',
        category: 'communication_patterns',
        subcategory: 'style_listening',
        question_text: 'I listen actively and try to understand others\' perspectives before responding.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['communication_style', 'listening_skills', 'perspective_taking'],
        validation_notes: 'Active listening assessment',
        research_basis: 'Listening skills research'
      },
      {
        id: 'comm_style_003',
        category: 'communication_patterns',
        subcategory: 'style_emotional',
        question_text: 'I am comfortable expressing my emotions when communicating with others.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['communication_style', 'emotional_expression', 'vulnerability_comfort'],
        validation_notes: 'Emotional expressiveness',
        research_basis: 'Emotional expression research'
      },

      // Communication Effectiveness
      {
        id: 'comm_effectiveness_001',
        category: 'communication_patterns',
        subcategory: 'effectiveness_understanding',
        question_text: 'Others usually understand what I mean when I communicate.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['communication_effectiveness', 'message_clarity', 'understanding'],
        validation_notes: 'Communication clarity assessment',
        research_basis: 'Communication effectiveness research'
      },
      {
        id: 'comm_effectiveness_002',
        category: 'communication_patterns',
        subcategory: 'effectiveness_adaptation',
        question_text: 'I adjust my communication style based on who I\'m talking with.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['communication_effectiveness', 'adaptive_communication', 'social_awareness'],
        validation_notes: 'Communication adaptability',
        research_basis: 'Social communication research'
      }
    ];
  }

  static getConflictResolutionQuestions(): AssessmentQuestion[] {
    return [
      {
        id: 'conflict_001',
        category: 'conflict_resolution',
        subcategory: 'approach_collaborative',
        question_text: 'When facing disagreements, I try to find solutions that work for everyone involved.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['conflict_resolution', 'collaborative_approach', 'win_win_orientation'],
        validation_notes: 'Collaborative conflict style',
        research_basis: 'Conflict management research'
      },
      {
        id: 'conflict_002',
        category: 'conflict_resolution',
        subcategory: 'approach_avoidance',
        question_text: 'I tend to avoid confrontations and conflicts when possible.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['conflict_resolution', 'avoidance_tendency', 'conflict_comfort'],
        validation_notes: 'Conflict avoidance assessment',
        research_basis: 'Conflict styles inventory'
      },
      {
        id: 'conflict_003',
        category: 'conflict_resolution',
        subcategory: 'approach_assertive',
        question_text: 'I stand up for my needs and opinions during disagreements.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['conflict_resolution', 'assertiveness', 'self_advocacy'],
        validation_notes: 'Assertiveness in conflict',
        research_basis: 'Assertiveness research'
      }
    ];
  }

  static getValuesAlignmentQuestions(): AssessmentQuestion[] {
    return [
      {
        id: 'values_001',
        category: 'values_alignment',
        subcategory: 'core_values_family',
        question_text: 'Family relationships are one of my highest priorities in life.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['life_values', 'family_importance', 'relationship_priority'],
        validation_notes: 'Family values assessment',
        research_basis: 'Values research literature'
      },
      {
        id: 'values_002',
        category: 'values_alignment',
        subcategory: 'core_values_achievement',
        question_text: 'Personal achievement and success are very important to me.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['life_values', 'achievement_orientation', 'success_importance'],
        validation_notes: 'Achievement values',
        research_basis: 'Achievement motivation research'
      },
      {
        id: 'values_003',
        category: 'values_alignment',
        subcategory: 'core_values_security',
        question_text: 'Financial security and stability are very important to me.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['life_values', 'security_orientation', 'financial_stability'],
        validation_notes: 'Security values assessment',
        research_basis: 'Values hierarchy research'
      },
      {
        id: 'values_004',
        category: 'values_alignment',
        subcategory: 'core_values_adventure',
        question_text: 'I value excitement, variety, and new experiences in life.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['life_values', 'adventure_seeking', 'novelty_preference'],
        validation_notes: 'Adventure values',
        research_basis: 'Personality and values correlation'
      },
      {
        id: 'values_005',
        category: 'values_alignment',
        subcategory: 'core_values_service',
        question_text: 'Making a positive impact and helping others gives my life meaning.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['life_values', 'service_orientation', 'altruism'],
        validation_notes: 'Service values assessment',
        research_basis: 'Prosocial values research'
      },
      {
        id: 'values_006',
        category: 'values_alignment',
        subcategory: 'core_values_tradition',
        question_text: 'I respect and value traditional customs and ways of doing things.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['life_values', 'tradition_respect', 'cultural_values'],
        validation_notes: 'Traditional values orientation',
        research_basis: 'Cultural values research'
      }
    ];
  }

  static getLifeGoalsQuestions(): AssessmentQuestion[] {
    return [
      {
        id: 'goals_001',
        category: 'life_goals',
        subcategory: 'life_direction',
        question_text: 'I have clear goals for what I want to achieve in the next 5 years.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['life_goals', 'goal_clarity', 'future_orientation'],
        validation_notes: 'Goal clarity assessment',
        research_basis: 'Goal-setting research'
      },
      {
        id: 'goals_002',
        category: 'life_goals',
        subcategory: 'career_aspirations',
        question_text: 'Professional growth and career advancement are priorities for me.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['life_goals', 'career_focus', 'professional_ambition'],
        validation_notes: 'Career goal orientation',
        research_basis: 'Career development research'
      },
      {
        id: 'goals_003',
        category: 'life_goals',
        subcategory: 'relationship_goals',
        question_text: 'Building a committed, long-term romantic relationship is important to me.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['life_goals', 'relationship_priority', 'commitment_seeking'],
        validation_notes: 'Relationship goal assessment',
        research_basis: 'Relationship motivation research'
      },
      {
        id: 'goals_004',
        category: 'life_goals',
        subcategory: 'family_planning',
        question_text: 'Having children is part of my life plan.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['life_goals', 'family_planning', 'parenting_desire'],
        validation_notes: 'Family formation goals',
        research_basis: 'Family planning psychology'
      },
      {
        id: 'goals_005',
        category: 'life_goals',
        subcategory: 'personal_growth',
        question_text: 'Continuous learning and personal development are lifelong priorities.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['life_goals', 'growth_orientation', 'learning_motivation'],
        validation_notes: 'Personal development goals',
        research_basis: 'Lifelong learning research'
      },
      {
        id: 'goals_006',
        category: 'life_goals',
        subcategory: 'health_wellness',
        question_text: 'Maintaining physical and mental health is a top priority.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['life_goals', 'health_priority', 'wellness_focus'],
        validation_notes: 'Health and wellness goals',
        research_basis: 'Health psychology research'
      }
    ];
  }

  static getAttachmentPatternsQuestions(): AssessmentQuestion[] {
    return [
      {
        id: 'attachment_patterns_001',
        category: 'attachment_patterns',
        subcategory: 'childhood_security',
        question_text: 'I felt secure and loved in my family relationships growing up.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['attachment_patterns', 'childhood_security', 'family_dynamics'],
        validation_notes: 'Early attachment security',
        research_basis: 'Developmental attachment research'
      },
      {
        id: 'attachment_patterns_002',
        category: 'attachment_patterns',
        subcategory: 'trust_formation',
        question_text: 'I find it easy to trust new people I meet.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['attachment_patterns', 'trust_capacity', 'social_openness'],
        validation_notes: 'Trust formation ability',
        research_basis: 'Adult attachment theory'
      },
      {
        id: 'attachment_patterns_003',
        category: 'attachment_patterns',
        subcategory: 'dependency_comfort',
        question_text: 'I am comfortable depending on others when I need support.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['attachment_patterns', 'dependency_comfort', 'support_seeking'],
        validation_notes: 'Comfortable dependency',
        research_basis: 'Attachment security research'
      },
      {
        id: 'attachment_patterns_004',
        category: 'attachment_patterns',
        subcategory: 'relationship_anxiety',
        question_text: 'I often worry that my partner might leave me or stop loving me.',
        question_type: 'likert_7',
        scoring_method: 'reverse',
        weight: 1.0,
        measures: ['attachment_patterns', 'relationship_anxiety', 'abandonment_fear'],
        validation_notes: 'Anxious attachment indicator',
        research_basis: 'Adult attachment assessment'
      },
      {
        id: 'attachment_patterns_005',
        category: 'attachment_patterns',
        subcategory: 'emotional_regulation',
        question_text: 'I can effectively manage my emotions even during relationship difficulties.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['attachment_patterns', 'emotional_regulation', 'relationship_stability'],
        validation_notes: 'Emotional regulation in relationships',
        research_basis: 'Attachment and emotion regulation'
      }
    ];
  }

  static getCognitiveStylesQuestions(): AssessmentQuestion[] {
    return [
      {
        id: 'cognitive_001',
        category: 'cognitive_styles',
        subcategory: 'thinking_analytical',
        question_text: 'I prefer to analyze problems step-by-step using logical reasoning.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['cognitive_styles', 'analytical_thinking', 'logical_approach'],
        validation_notes: 'Analytical thinking preference',
        research_basis: 'Cognitive styles research'
      },
      {
        id: 'cognitive_002',
        category: 'cognitive_styles',
        subcategory: 'thinking_intuitive',
        question_text: 'I often rely on my gut feelings and intuition when making decisions.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['cognitive_styles', 'intuitive_thinking', 'gut_decision_making'],
        validation_notes: 'Intuitive decision making',
        research_basis: 'Dual-process theory research'
      },
      {
        id: 'cognitive_003',
        category: 'cognitive_styles',
        subcategory: 'thinking_creative',
        question_text: 'I enjoy brainstorming and coming up with creative solutions to problems.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['cognitive_styles', 'creative_thinking', 'innovation_preference'],
        validation_notes: 'Creative problem solving',
        research_basis: 'Creativity research'
      },
      {
        id: 'cognitive_004',
        category: 'cognitive_styles',
        subcategory: 'thinking_systematic',
        question_text: 'I like to organize information and approach tasks in a structured way.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['cognitive_styles', 'systematic_thinking', 'structure_preference'],
        validation_notes: 'Systematic thinking style',
        research_basis: 'Information processing research'
      },
      {
        id: 'cognitive_005',
        category: 'cognitive_styles',
        subcategory: 'learning_preference',
        question_text: 'I learn best through hands-on experience and practice.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['cognitive_styles', 'experiential_learning', 'practical_learning'],
        validation_notes: 'Learning style preference',
        research_basis: 'Learning styles research'
      }
    ];
  }

  static getMotivationDriversQuestions(): AssessmentQuestion[] {
    return [
      {
        id: 'motivation_001',
        category: 'motivation_drivers',
        subcategory: 'intrinsic_motivation',
        question_text: 'I am most motivated by internal satisfaction rather than external rewards.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['motivation_drivers', 'intrinsic_motivation', 'internal_drive'],
        validation_notes: 'Intrinsic vs extrinsic motivation',
        research_basis: 'Self-determination theory research'
      },
      {
        id: 'motivation_002',
        category: 'motivation_drivers',
        subcategory: 'achievement_drive',
        question_text: 'I am driven to excel and be the best at what I do.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['motivation_drivers', 'achievement_motivation', 'excellence_seeking'],
        validation_notes: 'Achievement motivation assessment',
        research_basis: 'Achievement motivation theory'
      },
      {
        id: 'motivation_003',
        category: 'motivation_drivers',
        subcategory: 'affiliation_need',
        question_text: 'Being liked and accepted by others is very important to me.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['motivation_drivers', 'affiliation_motivation', 'social_acceptance'],
        validation_notes: 'Affiliation need assessment',
        research_basis: 'Social motivation research'
      },
      {
        id: 'motivation_004',
        category: 'motivation_drivers',
        subcategory: 'power_influence',
        question_text: 'I enjoy having influence and being able to affect change.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['motivation_drivers', 'power_motivation', 'influence_seeking'],
        validation_notes: 'Power motivation indicator',
        research_basis: 'Power motivation theory'
      },
      {
        id: 'motivation_005',
        category: 'motivation_drivers',
        subcategory: 'autonomy_need',
        question_text: 'Having freedom and independence in my choices is essential to me.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['motivation_drivers', 'autonomy_motivation', 'independence_need'],
        validation_notes: 'Autonomy need assessment',
        research_basis: 'Self-determination theory'
      },
      {
        id: 'motivation_006',
        category: 'motivation_drivers',
        subcategory: 'growth_seeking',
        question_text: 'I am motivated by opportunities to learn and grow as a person.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['motivation_drivers', 'growth_motivation', 'self_actualization'],
        validation_notes: 'Growth motivation indicator',
        research_basis: 'Maslow hierarchy research'
      }
    ];
  }

  static getStressManagementQuestions(): AssessmentQuestion[] {
    return [
      {
        id: 'stress_001',
        category: 'stress_management',
        subcategory: 'coping_strategies',
        question_text: 'I have effective strategies for managing stress and pressure.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['stress_management', 'coping_effectiveness', 'stress_resilience'],
        validation_notes: 'Stress coping assessment',
        research_basis: 'Stress and coping research'
      },
      {
        id: 'stress_002',
        category: 'stress_management',
        subcategory: 'emotional_coping',
        question_text: 'When stressed, I focus on managing my emotions rather than just the problem.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['stress_management', 'emotion_focused_coping', 'emotional_regulation'],
        validation_notes: 'Emotion-focused coping strategy',
        research_basis: 'Coping strategies research'
      },
      {
        id: 'stress_003',
        category: 'stress_management',
        subcategory: 'problem_solving',
        question_text: 'I actively work to solve problems that are causing me stress.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['stress_management', 'problem_focused_coping', 'active_coping'],
        validation_notes: 'Problem-focused coping',
        research_basis: 'Active coping research'
      },
      {
        id: 'stress_004',
        category: 'stress_management',
        subcategory: 'support_seeking',
        question_text: 'I seek support from others when I am dealing with stressful situations.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['stress_management', 'social_support_seeking', 'help_seeking'],
        validation_notes: 'Social support utilization',
        research_basis: 'Social support research'
      },
      {
        id: 'stress_005',
        category: 'stress_management',
        subcategory: 'resilience',
        question_text: 'I bounce back quickly from setbacks and difficult experiences.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['stress_management', 'resilience', 'recovery_ability'],
        validation_notes: 'Psychological resilience',
        research_basis: 'Resilience research'
      },
      {
        id: 'stress_006',
        category: 'stress_management',
        subcategory: 'mindfulness',
        question_text: 'I practice mindfulness or meditation to manage stress.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['stress_management', 'mindfulness_practice', 'contemplative_coping'],
        validation_notes: 'Mindfulness-based stress management',
        research_basis: 'Mindfulness research'
      }
    ];
  }

  static getIntimacyPreferencesQuestions(): AssessmentQuestion[] {
    return [
      {
        id: 'intimacy_001',
        category: 'intimacy_preferences',
        subcategory: 'emotional_closeness',
        question_text: 'I feel most connected to my partner through deep emotional conversations.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['intimacy_preferences', 'emotional_intimacy', 'conversation_intimacy'],
        validation_notes: 'Emotional intimacy preference',
        research_basis: 'Intimacy research'
      },
      {
        id: 'intimacy_002',
        category: 'intimacy_preferences',
        subcategory: 'physical_affection',
        question_text: 'Physical touch and affection are essential ways I express and receive love.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['intimacy_preferences', 'physical_intimacy', 'touch_importance'],
        validation_notes: 'Physical intimacy need',
        research_basis: 'Love languages research'
      },
      {
        id: 'intimacy_003',
        category: 'intimacy_preferences',
        subcategory: 'shared_activities',
        question_text: 'I feel closest to my partner when we engage in activities together.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['intimacy_preferences', 'activity_intimacy', 'shared_experiences'],
        validation_notes: 'Activity-based intimacy',
        research_basis: 'Relationship activities research'
      },
      {
        id: 'intimacy_004',
        category: 'intimacy_preferences',
        subcategory: 'intellectual_connection',
        question_text: 'Sharing ideas and intellectual discussions deepens my romantic connection.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['intimacy_preferences', 'intellectual_intimacy', 'mental_connection'],
        validation_notes: 'Intellectual intimacy preference',
        research_basis: 'Intimacy types research'
      },
      {
        id: 'intimacy_005',
        category: 'intimacy_preferences',
        subcategory: 'spiritual_connection',
        question_text: 'Sharing spiritual or philosophical beliefs creates intimacy for me.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['intimacy_preferences', 'spiritual_intimacy', 'meaning_sharing'],
        validation_notes: 'Spiritual intimacy importance',
        research_basis: 'Spiritual intimacy research'
      },
      {
        id: 'intimacy_006',
        category: 'intimacy_preferences',
        subcategory: 'privacy_balance',
        question_text: 'I need some personal space and privacy even in close relationships.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['intimacy_preferences', 'privacy_needs', 'autonomy_intimacy_balance'],
        validation_notes: 'Privacy-intimacy balance',
        research_basis: 'Privacy in relationships research'
      }
    ];
  }

  static getSpiritualOrientationQuestions(): AssessmentQuestion[] {
    return [
      {
        id: 'spiritual_001',
        category: 'spiritual_orientation',
        subcategory: 'spiritual_importance',
        question_text: 'Spiritual or philosophical beliefs play an important role in my life.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['spiritual_orientation', 'spirituality_importance', 'meaning_seeking'],
        validation_notes: 'Spiritual orientation assessment',
        research_basis: 'Psychology of religion research'
      },
      {
        id: 'spiritual_002',
        category: 'spiritual_orientation',
        subcategory: 'meaning_purpose',
        question_text: 'I have a clear sense of purpose and meaning in my life.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['spiritual_orientation', 'life_purpose', 'meaning_clarity'],
        validation_notes: 'Life meaning assessment',
        research_basis: 'Existential psychology research'
      },
      {
        id: 'spiritual_003',
        category: 'spiritual_orientation',
        subcategory: 'transcendent_connection',
        question_text: 'I feel connected to something greater than myself.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['spiritual_orientation', 'transcendence', 'cosmic_connection'],
        validation_notes: 'Transcendent experience assessment',
        research_basis: 'Transpersonal psychology research'
      },
      {
        id: 'spiritual_004',
        category: 'spiritual_orientation',
        subcategory: 'inner_growth',
        question_text: 'Personal spiritual growth and self-discovery are important to me.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['spiritual_orientation', 'spiritual_growth', 'inner_development'],
        validation_notes: 'Spiritual development orientation',
        research_basis: 'Spiritual development research'
      },
      {
        id: 'spiritual_005',
        category: 'spiritual_orientation',
        subcategory: 'meditation_practice',
        question_text: 'I regularly engage in meditation, prayer, or other spiritual practices.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['spiritual_orientation', 'spiritual_practices', 'contemplative_engagement'],
        validation_notes: 'Spiritual practice engagement',
        research_basis: 'Contemplative practices research'
      },
      {
        id: 'spiritual_006',
        category: 'spiritual_orientation',
        subcategory: 'compassion_service',
        question_text: 'My spiritual beliefs motivate me to be compassionate and serve others.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['spiritual_orientation', 'compassion_motivation', 'service_orientation'],
        validation_notes: 'Spiritual compassion link',
        research_basis: 'Religion and prosocial behavior'
      },
      {
        id: 'spiritual_007',
        category: 'spiritual_orientation',
        subcategory: 'ancient_wisdom',
        question_text: 'I find value in ancient wisdom traditions like astrology, numerology, or palmistry.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['spiritual_orientation', 'ancient_wisdom_acceptance', 'esoteric_openness'],
        validation_notes: 'Ancient wisdom appreciation',
        research_basis: 'Esoteric belief systems research'
      },
      {
        id: 'spiritual_008',
        category: 'spiritual_orientation',
        subcategory: 'intuitive_guidance',
        question_text: 'I trust my intuition and inner guidance in making life decisions.',
        question_type: 'likert_7',
        scoring_method: 'linear',
        weight: 1.0,
        measures: ['spiritual_orientation', 'intuitive_guidance', 'inner_wisdom_trust'],
        validation_notes: 'Intuitive decision making',
        research_basis: 'Intuition and spirituality research'
      }
    ];
  }

  /**
   * Get questions for a specific category
   */
  static getQuestionsByCategory(category: QuestionCategory): AssessmentQuestion[] {
    return this.getAllQuestions().filter(q => q.category === category);
  }

  /**
   * Get a balanced subset of questions for a shorter assessment
   */
  static getBalancedQuestionSet(totalQuestions: number = 100): AssessmentQuestion[] {
    const allQuestions = this.getAllQuestions();
    const categories = [...new Set(allQuestions.map(q => q.category))];
    const questionsPerCategory = Math.floor(totalQuestions / categories.length);

    const balancedSet: AssessmentQuestion[] = [];

    categories.forEach(category => {
      const categoryQuestions = this.getQuestionsByCategory(category);
      const selectedQuestions = this.selectRepresentativeQuestions(categoryQuestions, questionsPerCategory);
      balancedSet.push(...selectedQuestions);
    });

    // Fill remaining slots with high-importance questions
    const remaining = totalQuestions - balancedSet.length;
    if (remaining > 0) {
      const highImportanceQuestions = allQuestions
        .filter(q => !balancedSet.includes(q) && q.weight >= 1.0)
        .slice(0, remaining);
      balancedSet.push(...highImportanceQuestions);
    }

    return this.shuffleQuestions(balancedSet);
  }

  /**
   * Select representative questions from a category
   */
  private static selectRepresentativeQuestions(questions: AssessmentQuestion[], count: number): AssessmentQuestion[] {
    // Sort by weight and select top questions
    return questions
      .sort((a, b) => b.weight - a.weight)
      .slice(0, count);
  }

  /**
   * Shuffle questions for randomized presentation
   */
  private static shuffleQuestions(questions: AssessmentQuestion[]): AssessmentQuestion[] {
    const shuffled = [...questions];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  /**
   * Get questions that measure specific traits
   */
  static getQuestionsByTraits(traits: string[]): AssessmentQuestion[] {
    return this.getAllQuestions().filter(q =>
      q.measures.some(measure => traits.includes(measure))
    );
  }

  /**
   * Validate question bank integrity
   */
  static validateQuestionBank(): { isValid: boolean; issues: string[] } {
    const questions = this.getAllQuestions();
    const issues: string[] = [];

    // Check for duplicate IDs
    const ids = questions.map(q => q.id);
    const uniqueIds = new Set(ids);
    if (ids.length !== uniqueIds.size) {
      issues.push('Duplicate question IDs found');
    }

    // Check required fields
    questions.forEach(q => {
      if (!q.question_text || q.question_text.trim().length === 0) {
        issues.push(`Question ${q.id} has no text`);
      }
      if (!q.measures || q.measures.length === 0) {
        issues.push(`Question ${q.id} measures nothing`);
      }
      if (q.weight <= 0) {
        issues.push(`Question ${q.id} has invalid weight`);
      }
    });

    // Check category coverage
    const categories = [...new Set(questions.map(q => q.category))];
    const expectedCategories = [
      'core_personality', 'emotional_intelligence', 'relationship_dynamics',
      'communication_patterns', 'conflict_resolution', 'values_alignment'
    ];

    expectedCategories.forEach(category => {
      if (!categories.includes(category as QuestionCategory)) {
        issues.push(`Missing questions for category: ${category}`);
      }
    });

    return {
      isValid: issues.length === 0,
      issues
    };
  }
}