// ============================================
// Individual User Profile Types
// ============================================

export interface IndividualUserProfile {
  id: string;
  user_id: string;
  display_name: string;
  bio?: string;
  profile_image_url?: string;
  birth_date?: string;
  gender?: string;
  location_city?: string;
  location_state?: string;
  location_country?: string;
  occupation?: string;
  education_level?: string;
  matchmaking_status: 'available' | 'busy' | 'matched' | 'inactive';
  relationship_status?: string;
  looking_for?: string;
  profile_completeness_score: number;
  profile_completion_steps?: Record<string, boolean>;
  psychological_assessment_completed: boolean;
  palmistry_analysis_completed: boolean;
  astrology_analysis_completed: boolean;
  numerology_analysis_completed: boolean;
  handwriting_analysis_completed: boolean;
  analysis_completion_status?: Record<string, any>;
  spiritual_insights_preferences?: Record<string, any>;
  personality_traits?: string[];
  interests_hobbies?: string[];
  values_beliefs?: string[];
  lifestyle_preferences?: Record<string, any>;
  relationship_goals?: string[];
  relationship_history_summary?: string;
  communication_style?: string;
  personal_growth_areas?: string[];
  therapy_openness?: number;
  coaching_preferences?: Record<string, any>;
  email_verified?: boolean;
  phone_verified?: boolean;
  identity_verified?: boolean;
  background_check_status?: string;
  created_at: string;
  updated_at: string;
  last_active_at?: string;
}

// ============================================
// Matchmaking Preferences
// ============================================

export interface IndividualMatchmakingPreferences {
  id: string;
  user_id: string;
  preferred_age_min?: number;
  preferred_age_max?: number;
  preferred_gender?: string[];
  location_radius_km?: number;
  education_importance?: number;
  career_importance?: number;
  religion_importance?: number;
  lifestyle_compatibility_importance?: number;
  family_planning_preference?: string;
  children_preference?: string;
  smoking_preference?: string;
  drinking_preference?: string;
  diet_preference?: string;
  exercise_importance?: number;
  political_compatibility_importance?: number;
  personality_traits_desired?: string[];
  dealbreakers?: string[];
  must_haves?: string[];
  spiritual_practices_importance?: number;
  communication_frequency_preference?: string;
  intimacy_importance?: number;
  shared_interests_importance?: number;
  financial_stability_importance?: number;
  emotional_availability_importance?: number;
  growth_mindset_importance?: number;
  conflict_resolution_style_preference?: string;
  love_language_preferences?: string[];
  attachment_style_preference?: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// Relationship History
// ============================================

export interface IndividualRelationshipHistory {
  id: string;
  user_id: string;
  relationship_number: number;
  relationship_type: string;
  duration_months?: number;
  end_reason?: string;
  lessons_learned?: string;
  patterns_identified?: string[];
  emotional_impact_score?: number;
  healing_status?: string;
  key_challenges?: string[];
  positive_aspects?: string[];
  growth_areas_identified?: string[];
  created_at: string;
  updated_at: string;
}

// ============================================
// Spiritual Insights
// ============================================

export interface IndividualSpiritualInsights {
  id: string;
  user_id: string;
  palmistry_data?: Record<string, any>;
  palmistry_key_traits?: string[];
  palmistry_analysis_date?: string;
  astrology_data?: Record<string, any>;
  sun_sign?: string;
  moon_sign?: string;
  rising_sign?: string;
  astrology_analysis_date?: string;
  numerology_data?: Record<string, any>;
  life_path_number?: number;
  expression_number?: number;
  soul_urge_number?: number;
  numerology_analysis_date?: string;
  handwriting_data?: Record<string, any>;
  handwriting_traits?: string[];
  handwriting_analysis_date?: string;
  integrated_personality_profile?: Record<string, any>;
  spiritual_compatibility_factors?: Record<string, any>;
  recommended_partner_traits?: string[];
  spiritual_growth_areas?: string[];
  chakra_balance_assessment?: Record<string, any>;
  energy_signature?: string;
  aura_reading_data?: Record<string, any>;
  spiritual_gifts_identified?: string[];
  karmic_lessons?: string[];
  soul_purpose_insights?: string;
  past_life_connections?: Record<string, any>;
  spiritual_practices_recommended?: string[];
  meditation_compatibility?: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// Readiness Indicators
// ============================================

export interface IndividualReadinessIndicators {
  id: string;
  user_id: string;
  emotional_stability_score?: number;
  communication_effectiveness_score?: number;
  conflict_resolution_score?: number;
  commitment_readiness_score?: number;
  self_awareness_score?: number;
  past_relationship_resolution_score?: number;
  life_stability_score?: number;
  financial_readiness_score?: number;
  career_satisfaction_score?: number;
  family_dynamics_health_score?: number;
  social_support_score?: number;
  mental_health_score?: number;
  physical_health_score?: number;
  spiritual_alignment_score?: number;
  personal_growth_commitment_score?: number;
  overall_readiness_score?: number;
  readiness_areas_for_growth?: string[];
  readiness_strengths?: string[];
  recommended_preparation_steps?: string[];
  estimated_readiness_timeline?: string;
  coach_assessment?: string;
  self_assessment_notes?: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// Privacy Settings
// ============================================

export interface IndividualPrivacySettings {
  id: string;
  user_id: string;
  profile_visibility: 'public' | 'members_only' | 'matches_only' | 'hidden';
  show_photos_to: 'everyone' | 'matches_only' | 'after_match' | 'never';
  show_spiritual_insights: boolean;
  show_psychological_assessment: boolean;
  show_relationship_history: boolean;
  show_location: 'exact' | 'city_only' | 'state_only' | 'hidden';
  show_last_active: boolean;
  allow_coach_matching: boolean;
  allow_ai_matching: boolean;
  block_list?: string[];
  hide_from_list?: string[];
  notification_preferences?: Record<string, boolean>;
  data_sharing_consent?: Record<string, boolean>;
  marketing_consent: boolean;
  analytics_consent: boolean;
  created_at: string;
  updated_at: string;
}

// ============================================
// Matchmaking Relationship Insights
// ============================================

export interface MatchmakingRelationshipInsights {
  id: string;
  user1_id: string;
  user2_id: string;
  compatibility_score: number;
  compatibility_factors?: Record<string, any>;
  strength_areas?: string[];
  challenge_areas?: string[];
  growth_opportunities?: string[];
  communication_style_match?: number;
  values_alignment_score?: number;
  lifestyle_compatibility_score?: number;
  emotional_compatibility_score?: number;
  intellectual_compatibility_score?: number;
  physical_compatibility_score?: number;
  spiritual_compatibility_score?: number;
  long_term_potential_score?: number;
  recommended_first_date_ideas?: string[];
  conversation_starters?: string[];
  potential_conflict_areas?: string[];
  conflict_resolution_strategies?: string[];
  relationship_development_timeline?: Record<string, any>;
  coaching_recommendations?: string[];
  ai_insights?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// ============================================
// Coaching Relationship Patterns
// ============================================

export interface CoachingRelationshipPatterns {
  id: string;
  user_id: string;
  pattern_type: string;
  pattern_description: string;
  frequency_score?: number;
  impact_score?: number;
  origin_hypothesis?: string;
  healing_strategies?: string[];
  breakthrough_moments?: Record<string, any>[];
  progress_indicators?: string[];
  coaching_interventions_used?: string[];
  effectiveness_rating?: number;
  user_awareness_level?: number;
  behavior_change_readiness?: number;
  support_resources_recommended?: string[];
  timeline_for_change?: string;
  related_childhood_experiences?: string[];
  attachment_style_connection?: string;
  core_beliefs_involved?: string[];
  emotional_triggers?: string[];
  coping_mechanisms?: string[];
  growth_exercises?: string[];
  identified_at: string;
  last_observed_at?: string;
  resolution_status?: string;
}

// ============================================
// Enhanced Pair Codes
// ============================================

export interface EnhancedPairCode {
  id: string;
  code: string;
  created_by_user_id: string;
  claimed_by_user_id?: string;
  relationship_type: 'romantic' | 'friendship' | 'professional' | 'family';
  invitation_message?: string;
  shared_goals?: string[];
  initial_compatibility_check?: Record<string, any>;
  expires_at: string;
  claimed_at?: string;
  match_initiated_at?: string;
  onboarding_completed: boolean;
  initial_assessment_completed: boolean;
  created_at: string;
  updated_at: string;
}

// ============================================
// Anonymous File Shares
// ============================================

export interface AnonymousFileShare {
  id: string;
  share_code: string;
  user_id?: string;
  file_type: string;
  file_url: string;
  file_metadata?: Record<string, any>;
  analysis_results?: Record<string, any>;
  anonymization_level: 'full' | 'partial' | 'none';
  purpose: string;
  expires_at?: string;
  access_count: number;
  max_access_count?: number;
  created_at: string;
  accessed_at?: string;
}

// ============================================
// Performance Metrics
// ============================================

export interface PerformanceMetrics {
  id: string;
  metric_type: string;
  metric_name: string;
  metric_value: number;
  metric_unit?: string;
  entity_type?: string;
  entity_id?: string;
  time_period?: string;
  comparison_period?: string;
  change_percentage?: number;
  benchmark_value?: number;
  performance_rating?: string;
  insights?: string[];
  recommendations?: string[];
  measured_at: string;
  created_at: string;
}

// ============================================
// View Types
// ============================================

export interface ActiveMatchmakingUser extends IndividualUserProfile {
  first_name: string;
  last_name: string;
  email: string;
}

export interface ActiveIndividualProfile extends IndividualUserProfile {
  preferred_age_min?: number;
  preferred_age_max?: number;
  preferred_gender?: string[];
  overall_readiness_score?: number;
  integrated_personality_profile?: Record<string, any>;
}

export interface IndividualSpiritualSummary {
  user_id: string;
  palmistry_key_traits?: string[];
  sun_sign?: string;
  moon_sign?: string;
  rising_sign?: string;
  life_path_number?: number;
  expression_number?: number;
  soul_urge_number?: number;
  handwriting_traits?: string[];
  integrated_personality_profile?: Record<string, any>;
  spiritual_compatibility_factors?: Record<string, any>;
  recommended_partner_traits?: string[];
}