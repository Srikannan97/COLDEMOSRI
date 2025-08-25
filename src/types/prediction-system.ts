/**
 * HeartConnect Comprehensive Prediction System - TypeScript Interfaces
 * 
 * This file defines all TypeScript interfaces for the prediction system
 * that integrates with existing HeartConnect spiritual insights and
 * psychological assessment data.
 */

// =====================================================
// Core Prediction System Types
// =====================================================

export type PredictionTimeframe = 'immediate' | 'short_term' | 'medium_term' | 'long_term' | 'life_span' | 'lifetime';

export type PredictionStatus = 'draft' | 'active' | 'updated' | 'archived' | 'invalid';

export type ValidationStatus = 'unvalidated' | 'partially_validated' | 'validated' | 'invalidated';

export type PrivacyLevel = 'private' | 'anonymous_insights' | 'partner_shared' | 'coach_shared' | 'community_anonymous';

export type PredictionModelType = 
  | 'personal_growth'
  | 'relationship_compatibility' 
  | 'spiritual_evolution'
  | 'life_milestones'
  | 'career_path'
  | 'health_wellness'
  | 'financial_future'
  | 'communication_patterns'
  | 'conflict_resolution'
  | 'intimacy_development';

export type PredictionScope = 'individual' | 'couple' | 'family' | 'community';

export type ModelStatus = 'development' | 'testing' | 'active' | 'deprecated' | 'archived';

// =====================================================
// Prediction Model Management
// =====================================================

export interface PredictionModel {
  id: string;
  model_name: string;
  model_version: string;
  model_type: PredictionModelType;
  prediction_scope: PredictionScope;
  
  // Model configuration and capabilities
  input_features: {
    psychological_assessment?: boolean;
    relationship_history?: boolean;
    spiritual_insights?: boolean;
    coaching_data?: boolean;
    external_factors?: boolean;
    [key: string]: any;
  };
  
  output_format: {
    prediction_text?: string;
    confidence_score?: string;
    key_themes?: string;
    recommendations?: string;
    [key: string]: any;
  };
  
  confidence_range: {
    min: number;
    max: number;
  };
  
  timeframe_capabilities: PredictionTimeframe[];
  spiritual_modalities: SpiritualModality[];
  
  // Model performance and metadata
  accuracy_metrics: {
    overall_accuracy?: number;
    precision?: number;
    recall?: number;
    f1_score?: number;
    user_satisfaction?: number;
    [key: string]: any;
  };
  
  training_data_summary: {
    sample_size?: number;
    data_sources?: string[];
    training_period?: string;
    [key: string]: any;
  };
  
  last_training_date?: string;
  model_status: ModelStatus;
  
  // Bias and fairness tracking
  bias_detection_results: {
    gender_bias?: number;
    age_bias?: number;
    cultural_bias?: number;
    [key: string]: any;
  };
  
  fairness_metrics: {
    demographic_parity?: number;
    equal_opportunity?: number;
    individual_fairness?: number;
    [key: string]: any;
  };
  
  ethical_constraints: {
    privacy_requirements?: string[];
    cultural_sensitivity?: string[];
    harm_prevention?: string[];
    [key: string]: any;
  };
  
  // Metadata
  created_by?: string;
  created_at: string;
  updated_at: string;
}

// =====================================================
// Personal Predictions
// =====================================================

export type PersonalPredictionCategory = 
  | 'personality'
  | 'career'
  | 'health'
  | 'spiritual'
  | 'relationships'
  | 'family'
  | 'finance'
  | 'life_purpose'
  | 'growth'
  | 'challenges';

export interface PersonalPrediction {
  id: string;
  user_id: string;
  couple_id?: string;
  
  // Prediction identification
  prediction_type: string;
  prediction_category: PersonalPredictionCategory;
  
  // Timeframe and scope
  timeframe: PredictionTimeframe;
  timeframe_start: string; // Date
  timeframe_end: string; // Date
  
  // Prediction content and metadata
  prediction_title: string;
  prediction_summary: string;
  prediction_details: {
    detailed_analysis?: string;
    key_insights?: string[];
    supporting_evidence?: any[];
    methodological_notes?: string;
    [key: string]: any;
  };
  
  key_themes: string[];
  potential_outcomes: string[];
  influence_factors: string[];
  
  // Model and confidence information
  model_id: string;
  confidence_score: number; // 0.0 to 1.0
  uncertainty_factors: string[];
  prediction_methodology: {
    primary_method: string;
    data_sources: string[];
    analysis_approach: string;
    validation_method?: string;
    [key: string]: any;
  };
  
  // Input data sources
  assessment_data_ids: string[]; // Referenced assessment submissions
  spiritual_data_ids: string[]; // Referenced spiritual insights
  relationship_data_ids: string[]; // Referenced relationship analyses
  external_data_sources: any[];
  
  // Privacy and sharing
  privacy_level: PrivacyLevel;
  sharing_permissions: {
    partner_access?: boolean;
    coach_access?: boolean;
    community_sharing?: boolean;
    research_contribution?: boolean;
    [key: string]: any;
  };
  anonymization_level: number; // 1-5 scale
  
  // Status and validation
  prediction_status: PredictionStatus;
  validation_status: ValidationStatus;
  
  // Delivery and interaction
  delivered_at?: string;
  last_viewed_at?: string;
  user_feedback_score?: number; // 1-5 scale
  user_notes?: string;
  
  // Temporal tracking
  prediction_generated_at: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}

// =====================================================
// Relationship Predictions
// =====================================================

export type RelationshipPredictionCategory = 
  | 'compatibility'
  | 'communication'
  | 'intimacy'
  | 'conflict_resolution'
  | 'growth_potential'
  | 'milestones'
  | 'challenges'
  | 'spiritual_journey'
  | 'family_planning'
  | 'life_transitions'
  | 'commitment_depth';

export type MilestoneCategory = 
  | 'communication_breakthrough'
  | 'intimacy_deepening'
  | 'commitment_milestone'
  | 'conflict_resolution_mastery'
  | 'spiritual_alignment'
  | 'life_transition'
  | 'family_expansion'
  | 'career_balance'
  | 'health_journey'
  | 'financial_harmony';

export type FocusTarget = 'partner_a' | 'partner_b' | 'both' | 'relationship_dynamic';

export interface RelationshipPrediction {
  id: string;
  couple_id: string;
  
  // Prediction identification
  prediction_type: string;
  prediction_category: RelationshipPredictionCategory;
  
  // Relationship-specific scope
  focuses_on: FocusTarget;
  
  // Timeframe and milestone tracking
  timeframe: PredictionTimeframe;
  milestone_category?: MilestoneCategory;
  predicted_milestone_date?: string; // Date
  milestone_probability?: number; // 0.0 to 1.0
  
  // Prediction content
  prediction_title: string;
  prediction_summary: string;
  prediction_details: {
    relationship_analysis?: string;
    development_trajectory?: string;
    success_indicators?: string[];
    warning_signs?: string[];
    [key: string]: any;
  };
  
  key_relationship_dynamics: string[];
  growth_opportunities: string[];
  potential_challenges: string[];
  recommended_actions: string[];
  
  // Cross-partner insights
  partner_a_insights: {
    strengths?: string[];
    growth_areas?: string[];
    contribution_to_relationship?: string[];
    personal_development_needs?: string[];
    [key: string]: any;
  };
  
  partner_b_insights: {
    strengths?: string[];
    growth_areas?: string[];
    contribution_to_relationship?: string[];
    personal_development_needs?: string[];
    [key: string]: any;
  };
  
  relationship_synergy_factors: string[];
  
  // Model and confidence
  model_id: string;
  confidence_score: number; // 0.0 to 1.0
  uncertainty_factors: string[];
  prediction_methodology: {
    assessment_integration: string;
    spiritual_compatibility_analysis: string;
    relationship_pattern_analysis: string;
    [key: string]: any;
  };
  
  // Input data integration
  assessment_data_summary: {
    partner_a_assessment?: any;
    partner_b_assessment?: any;
    compatibility_analysis?: any;
    domain_comparisons?: any;
    [key: string]: any;
  };
  
  spiritual_compatibility_data: {
    cross_modal_insights?: any;
    spiritual_alignment_score?: number;
    complementary_elements?: string[];
    challenging_aspects?: string[];
    [key: string]: any;
  };
  
  relationship_history_data: {
    patterns_identified?: string[];
    growth_trajectory?: string;
    milestone_history?: any[];
    [key: string]: any;
  };
  
  coaching_plan_integration: {
    current_coaching_goals?: string[];
    prediction_alignment?: string;
    recommended_adjustments?: string[];
    [key: string]: any;
  };
  
  // Privacy per partner
  partner_a_privacy_level: PrivacyLevel;
  partner_b_privacy_level: PrivacyLevel;
  couple_privacy_level: PrivacyLevel;
  sharing_with_coach: boolean;
  anonymized_community_sharing: boolean;
  
  // Status and validation
  prediction_status: PredictionStatus;
  validation_approach: 'time_based' | 'milestone_based' | 'partner_feedback' | 'coach_validation' | 'community_feedback';
  validation_status: ValidationStatus;
  
  // Partner interaction tracking
  partner_a_viewed_at?: string;
  partner_b_viewed_at?: string;
  partner_a_feedback_score?: number; // 1-5 scale
  partner_b_feedback_score?: number; // 1-5 scale
  couple_discussion_initiated: boolean;
  coaching_session_referenced: boolean;
  
  // Temporal tracking
  prediction_generated_at: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}

// =====================================================
// Spiritual Predictions
// =====================================================

export type SpiritualModality = 'palmistry' | 'astrology' | 'numerology' | 'handwriting' | 'energy_reading';

export type SpiritualCategory = 
  | 'personality_evolution'
  | 'karmic_patterns'
  | 'spiritual_growth'
  | 'soul_purpose'
  | 'relationship_karma'
  | 'life_lessons'
  | 'chakra_development'
  | 'intuitive_gifts'
  | 'healing_journey'
  | 'spiritual_partnerships'
  | 'cosmic_timing'
  | 'past_life_influences';

export type SpiritualTimeframe = 
  | 'current_phase'
  | 'upcoming_cycle'
  | 'yearly_cycle'
  | 'seven_year_cycle'
  | 'lifetime_journey';

export type SpiritualPrivacyLevel = 
  | 'private'
  | 'partner_shared'
  | 'anonymous_wisdom'
  | 'spiritual_community'
  | 'public_inspiration';

export interface SpiritualPrediction {
  id: string;
  user_id: string;
  couple_id?: string;
  
  // Spiritual modality integration
  primary_modality: SpiritualModality;
  supporting_modalities: SpiritualModality[];
  cross_modal_validation_score?: number; // 0.0 to 1.0
  
  // Spiritual prediction types
  spiritual_category: SpiritualCategory;
  
  // Spiritual timeline and cycles
  spiritual_timeframe: SpiritualTimeframe;
  astrological_timing: {
    planetary_transits?: any[];
    lunar_phases?: any[];
    retrograde_periods?: any[];
    significant_aspects?: any[];
    [key: string]: any;
  };
  
  numerological_cycles: {
    personal_year?: number;
    life_path_phase?: string;
    challenge_numbers?: number[];
    pinnacle_numbers?: number[];
    [key: string]: any;
  };
  
  spiritual_seasons: {
    energy_quality?: string;
    seasonal_influences?: string[];
    elemental_balance?: any;
    [key: string]: any;
  };
  
  // Prediction content
  spiritual_insight_title: string;
  spiritual_summary: string;
  detailed_interpretation: {
    core_message?: string;
    spiritual_guidance?: string[];
    symbol_interpretations?: any[];
    energy_analysis?: any;
    [key: string]: any;
  };
  
  spiritual_guidance: string[];
  ritual_recommendations: any[];
  meditation_practices: any[];
  crystal_recommendations: any[];
  
  // Cross-modal insights
  palmistry_insights: {
    major_lines?: any;
    minor_lines?: any;
    mounts?: any;
    hand_shape?: any;
    [key: string]: any;
  };
  
  astrology_insights: {
    sun_sign?: any;
    moon_sign?: any;
    rising_sign?: any;
    planetary_positions?: any[];
    aspects?: any[];
    [key: string]: any;
  };
  
  numerology_insights: {
    life_path_number?: number;
    expression_number?: number;
    soul_urge_number?: number;
    personality_number?: number;
    [key: string]: any;
  };
  
  handwriting_insights: {
    personality_traits?: string[];
    emotional_patterns?: string[];
    communication_style?: string;
    [key: string]: any;
  };
  
  energy_reading_insights: {
    aura_analysis?: any;
    chakra_assessment?: any;
    energy_blocks?: string[];
    [key: string]: any;
  };
  
  // Model and confidence
  model_id: string;
  spiritual_confidence_score: number; // 0.0 to 1.0
  intuitive_accuracy_score?: number; // 0.0 to 1.0
  cross_validation_strength?: number; // 0.0 to 1.0
  
  // Spiritual data sources
  palmistry_submission_id?: string;
  astrology_birthdata_id?: string;
  numerology_profile_id?: string;
  additional_spiritual_data: {
    meditation_history?: any[];
    spiritual_practices?: string[];
    energy_work_experience?: any;
    [key: string]: any;
  };
  
  // Privacy and spiritual ethics
  spiritual_privacy_level: SpiritualPrivacyLevel;
  cultural_sensitivity_level: number; // 1-5 scale
  respect_boundaries: {
    religious_considerations?: string[];
    cultural_appropriation_safeguards?: string[];
    consent_acknowledgments?: string[];
    [key: string]: any;
  };
  
  // Validation and feedback
  spiritual_accuracy_feedback?: number; // 1-5 scale
  resonance_score?: number; // 1-5 scale
  spiritual_growth_observed?: boolean;
  practitioner_notes?: string;
  
  created_at: string;
  updated_at: string;
}

// =====================================================
// Spiritual Cycle Tracking
// =====================================================

export type SpiritualCycleType = 
  | 'personal_year'
  | 'life_path_phase'
  | 'saturn_return'
  | 'jupiter_cycle'
  | 'venus_cycle'
  | 'mars_cycle'
  | 'mercury_retrograde'
  | 'lunar_cycle'
  | 'solar_return'
  | 'progressed_moon'
  | 'nodal_return'
  | 'kundalini_awakening';

export interface SpiritualCycleTracking {
  id: string;
  user_id: string;
  spiritual_prediction_id?: string;
  
  // Cycle information
  cycle_type: SpiritualCycleType;
  cycle_phase: string;
  cycle_start_date: string; // Date
  cycle_end_date: string; // Date
  
  // Phase characteristics
  phase_energy: {
    primary_energy?: string;
    supporting_energies?: string[];
    challenging_energies?: string[];
    energy_intensity?: number;
    [key: string]: any;
  };
  
  phase_lessons: string[];
  phase_challenges: string[];
  phase_opportunities: string[];
  
  // Evolution tracking
  spiritual_evolution_markers: string[];
  consciousness_expansion_indicators: string[];
  integration_progress?: number; // 0.0 to 1.0
  
  // Validation
  phase_accuracy_validation: {
    user_experience_match?: number;
    external_validation?: any[];
    objective_markers?: any[];
    [key: string]: any;
  };
  
  user_experience_alignment?: number; // 1-5 scale
  
  created_at: string;
  updated_at: string;
}

// =====================================================
// Prediction Analytics and Validation
// =====================================================

export type ValidationType = 
  | 'time_based'
  | 'milestone_achieved'
  | 'user_feedback'
  | 'coach_assessment'
  | 'partner_confirmation'
  | 'community_consensus'
  | 'objective_measurement';

export type PredictionFulfillmentLevel = 
  | 'not_fulfilled'
  | 'partially_fulfilled'
  | 'mostly_fulfilled'
  | 'completely_fulfilled'
  | 'exceeded_expectations';

export interface PredictionValidation {
  id: string;
  
  // Reference to prediction
  prediction_table: 'personal_predictions' | 'relationship_predictions' | 'spiritual_predictions';
  prediction_id: string;
  
  // Validation methodology
  validation_type: ValidationType;
  validation_date: string;
  
  // Validation results
  accuracy_score: number; // 0.0 to 1.0
  prediction_fulfillment_level: PredictionFulfillmentLevel;
  
  // Detailed validation data
  validation_details: {
    validation_method?: string;
    evidence_collected?: any[];
    measurement_criteria?: any;
    validation_notes?: string;
    [key: string]: any;
  };
  
  variance_analysis: {
    expected_vs_actual?: any;
    deviation_factors?: string[];
    accuracy_breakdown?: any;
    [key: string]: any;
  };
  
  unexpected_outcomes: string[];
  contributing_factors: string[];
  
  // Learning and improvement
  model_learning_data: {
    features_importance?: any;
    prediction_errors?: any[];
    improvement_suggestions?: string[];
    [key: string]: any;
  };
  
  algorithm_adjustment_suggestions: string[];
  bias_detection_flags: string[];
  
  // Metadata
  validated_by?: string;
  validation_confidence?: number; // 0.0 to 1.0
  created_at: string;
}

// =====================================================
// User Interaction and Feedback
// =====================================================

export type InteractionType = 
  | 'viewed'
  | 'shared'
  | 'discussed'
  | 'acted_upon'
  | 'feedback_given'
  | 'coach_consultation'
  | 'partner_discussion'
  | 'community_shared';

export type InteractionDepth = 'surface' | 'moderate' | 'deep' | 'transformative';

export type EmotionalResponse = 'surprised' | 'satisfied' | 'concerned' | 'inspired' | 'skeptical' | 'grateful';

export interface PredictionInteraction {
  id: string;
  user_id: string;
  
  // Prediction reference
  prediction_table: 'personal_predictions' | 'relationship_predictions' | 'spiritual_predictions';
  prediction_id: string;
  
  // Interaction details
  interaction_type: InteractionType;
  interaction_timestamp: string;
  
  // Interaction data
  engagement_duration_seconds?: number;
  interaction_depth?: InteractionDepth;
  emotional_response?: EmotionalResponse;
  
  // Feedback and ratings
  usefulness_rating?: number; // 1-5 scale
  accuracy_perception?: number; // 1-5 scale
  personal_relevance?: number; // 1-5 scale
  actionability_rating?: number; // 1-5 scale
  
  // Detailed feedback
  user_feedback_text?: string;
  follow_up_questions: string[];
  action_items_created: string[];
  
  // Privacy
  feedback_sharing_consent: boolean;
  anonymized_feedback_allowed: boolean;
  
  created_at: string;
}

// =====================================================
// Privacy and Ethics Management
// =====================================================

export type PredictionFrequency = 'minimal' | 'moderate' | 'frequent' | 'maximum';

export type DeliveryMethod = 'in_app' | 'email' | 'both' | 'none';

export interface PredictionPrivacySettings {
  id: string;
  user_id: string;
  
  // General prediction privacy
  receive_predictions: boolean;
  prediction_frequency: PredictionFrequency;
  prediction_categories_allowed: PersonalPredictionCategory[];
  
  // Sharing and anonymization preferences
  allow_anonymous_prediction_sharing: boolean;
  anonymization_strength: number; // 1-5 scale
  contribute_to_accuracy_studies: boolean;
  allow_partner_prediction_sharing: boolean;
  allow_coach_prediction_access: boolean;
  
  // Spiritual prediction specific privacy
  spiritual_predictions_enabled: boolean;
  spiritual_modalities_consent: {
    palmistry?: boolean;
    astrology?: boolean;
    numerology?: boolean;
    handwriting?: boolean;
    energy_reading?: boolean;
    [key: string]: boolean;
  };
  
  spiritual_insight_sharing_level: SpiritualPrivacyLevel;
  cultural_sensitivity_preferences: {
    cultural_background?: string[];
    religious_considerations?: string[];
    appropriation_concerns?: string[];
    [key: string]: any;
  };
  
  // Data retention preferences
  prediction_retention_period_days: number;
  automatic_prediction_deletion: boolean;
  backup_anonymized_insights: boolean;
  
  // Communication preferences
  prediction_delivery_method: DeliveryMethod;
  notification_frequency: string;
  
  created_at: string;
  updated_at: string;
}

// =====================================================
// A/B Testing and Research
// =====================================================

export type TestStatus = 'planned' | 'running' | 'completed' | 'paused' | 'cancelled';

export interface PredictionABTest {
  id: string;
  test_name: string;
  test_description?: string;
  
  // Test configuration
  model_a_id: string;
  model_b_id: string;
  test_variable: string;
  test_hypothesis?: string;
  
  // Test parameters
  target_population: {
    demographics?: any;
    inclusion_criteria?: string[];
    exclusion_criteria?: string[];
    [key: string]: any;
  };
  
  sample_size_target: number;
  test_duration_days: number;
  statistical_significance_threshold: number;
  
  // Test status and results
  test_status: TestStatus;
  current_sample_size: number;
  statistical_significance_achieved: boolean;
  winning_model_id?: string;
  
  // Results summary
  model_a_performance: {
    accuracy?: number;
    user_satisfaction?: number;
    engagement_rate?: number;
    [key: string]: any;
  };
  
  model_b_performance: {
    accuracy?: number;
    user_satisfaction?: number;
    engagement_rate?: number;
    [key: string]: any;
  };
  
  performance_differential: {
    accuracy_difference?: number;
    significance_level?: number;
    confidence_interval?: any;
    [key: string]: any;
  };
  
  user_preference_data: {
    model_a_preference?: number;
    model_b_preference?: number;
    no_preference?: number;
    [key: string]: any;
  };
  
  // Metadata
  created_by?: string;
  start_date?: string;
  end_date?: string;
  created_at: string;
  updated_at: string;
}

// =====================================================
// Bias Detection and Fairness
// =====================================================

export interface PredictionBiasMonitoring {
  id: string;
  model_id: string;
  
  // Bias analysis period
  analysis_period_start: string;
  analysis_period_end: string;
  sample_size: number;
  
  // Demographic fairness metrics
  gender_bias_score?: number; // 0.0 to 1.0
  age_bias_score?: number; // 0.0 to 1.0
  cultural_bias_score?: number; // 0.0 to 1.0
  relationship_status_bias_score?: number; // 0.0 to 1.0
  spiritual_belief_bias_score?: number; // 0.0 to 1.0
  
  // Predictive performance across groups
  accuracy_parity: {
    group_comparisons?: any[];
    parity_violations?: string[];
    remediation_needed?: boolean;
    [key: string]: any;
  };
  
  equal_opportunity: {
    true_positive_rates?: any;
    group_differences?: any;
    threshold_adjustments?: any;
    [key: string]: any;
  };
  
  demographic_parity: {
    positive_prediction_rates?: any;
    disparity_measures?: any;
    compliance_status?: string;
    [key: string]: any;
  };
  
  individual_fairness: {
    similar_individual_treatment?: any;
    consistency_measures?: any;
    fairness_violations?: any[];
    [key: string]: any;
  };
  
  // Bias sources and explanations
  identified_bias_sources: string[];
  bias_explanation_analysis: {
    root_causes?: string[];
    data_bias_factors?: string[];
    algorithmic_bias_factors?: string[];
    [key: string]: any;
  };
  
  recommended_corrections: string[];
  
  // Mitigation tracking
  mitigation_actions_taken: string[];
  improvement_verification: {
    post_mitigation_scores?: any;
    effectiveness_measures?: any;
    ongoing_monitoring?: any;
    [key: string]: any;
  };
  
  ongoing_monitoring_plan: {
    monitoring_frequency?: string;
    key_metrics?: string[];
    alert_thresholds?: any;
    [key: string]: any;
  };
  
  // Compliance and reporting
  fairness_compliance_score?: number; // 0.0 to 1.0
  regulatory_compliance_status: string;
  external_audit_results: {
    audit_date?: string;
    audit_findings?: string[];
    recommendations?: string[];
    [key: string]: any;
  };
  
  created_by?: string;
  created_at: string;
}

// =====================================================
// Dashboard and Analytics Views
// =====================================================

export interface ActivePredictionsSummary {
  user_id: string;
  active_personal_predictions: number;
  active_relationship_predictions: number;
  active_spiritual_predictions: number;
  avg_personal_confidence?: number;
  avg_relationship_confidence?: number;
  avg_spiritual_confidence?: number;
  last_prediction_date?: string;
}

export interface PredictionAccuracyMetrics {
  model_name: string;
  model_version: string;
  model_type: PredictionModelType;
  total_validations: number;
  avg_accuracy_score?: number;
  accuracy_std_dev?: number;
  successful_predictions: number;
  unsuccessful_predictions: number;
  success_rate_percentage?: number;
}

export interface UserPredictionEngagement {
  user_id: string;
  unique_predictions_interacted: number;
  avg_engagement_duration?: number;
  avg_usefulness_rating?: number;
  avg_accuracy_perception?: number;
  predictions_acted_upon: number;
  predictions_shared: number;
  last_interaction?: string;
}

export interface SpiritualCrossModalValidation {
  user_id: string;
  primary_modality: SpiritualModality;
  total_predictions: number;
  avg_cross_modal_score?: number;
  avg_confidence?: number;
  multi_modal_predictions: number;
  avg_multi_modal_validation?: number;
}

export interface RelationshipMilestoneTracking {
  couple_id: string;
  milestone_category: MilestoneCategory;
  predicted_milestone_date?: string;
  milestone_probability?: number;
  confidence_score: number;
  prediction_generated_at: string;
  milestone_timing_status: 'due_or_past' | 'due_soon' | 'upcoming' | 'future';
  validated_accuracy?: number;
  fulfillment_status?: PredictionFulfillmentLevel;
}

// =====================================================
// Utility Types and Helpers
// =====================================================

export interface PredictionFilters {
  timeframe?: PredictionTimeframe[];
  category?: PersonalPredictionCategory[] | RelationshipPredictionCategory[] | SpiritualCategory[];
  status?: PredictionStatus[];
  confidence_min?: number;
  confidence_max?: number;
  date_from?: string;
  date_to?: string;
}

export interface PredictionSearchCriteria {
  query?: string;
  filters?: PredictionFilters;
  sort_by?: 'confidence' | 'date' | 'relevance' | 'accuracy';
  sort_order?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export interface PredictionInsightsSummary {
  total_predictions: number;
  avg_confidence: number;
  top_categories: string[];
  recent_trends: {
    category: string;
    trend_direction: 'increasing' | 'decreasing' | 'stable';
    change_percentage: number;
  }[];
  accuracy_overview: {
    validated_predictions: number;
    avg_accuracy: number;
    high_accuracy_categories: string[];
  };
}

// =====================================================
// API Response Types
// =====================================================

export interface PredictionAPIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  metadata?: {
    total_count?: number;
    page?: number;
    limit?: number;
    has_more?: boolean;
    [key: string]: any;
  };
}

export interface PredictionBatchResponse {
  successful_operations: number;
  failed_operations: number;
  results: Array<{
    id?: string;
    success: boolean;
    error?: string;
    data?: any;
  }>;
}

// =====================================================
// Integration with Existing HeartConnect Types
// =====================================================

// Extend existing Domain type for prediction integration
export interface PredictionDomainMapping {
  assessment_domain: Domain; // From existing types
  prediction_categories: PersonalPredictionCategory[];
  spiritual_modalities: SpiritualModality[];
  relationship_focus_areas: RelationshipPredictionCategory[];
}

// Integration with existing Couple and User types
export interface CoupleWithPredictions extends Couple {
  active_relationship_predictions?: RelationshipPrediction[];
  milestone_predictions?: RelationshipMilestoneTracking[];
  couple_spiritual_predictions?: SpiritualPrediction[];
}

export interface UserWithPredictions extends AppUser {
  personal_predictions?: PersonalPrediction[];
  spiritual_predictions?: SpiritualPrediction[];
  prediction_privacy_settings?: PredictionPrivacySettings;
  prediction_engagement?: UserPredictionEngagement;
}

export default {
  // Export all types for easy importing
  PredictionModel,
  PersonalPrediction,
  RelationshipPrediction,
  SpiritualPrediction,
  SpiritualCycleTracking,
  PredictionValidation,
  PredictionInteraction,
  PredictionPrivacySettings,
  PredictionABTest,
  PredictionBiasMonitoring,
  ActivePredictionsSummary,
  PredictionAccuracyMetrics,
  UserPredictionEngagement,
  SpiritualCrossModalValidation,
  RelationshipMilestoneTracking,
};