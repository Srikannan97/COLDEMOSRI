/**
 * Personality Assessment Types
 * HeartConnect: Comprehensive personality assessment and compatibility analysis
 */

export interface PersonalityAssessment {
  id: string;
  user_id: string;
  assessment_type: 'personality_compatibility';
  assessment_version: number;
  
  // Question and answer data
  questions_data: AssessmentQuestion[];
  answers: Record<string, AnswerValue>;
  
  // Results and analysis
  personality_results: PersonalityResults;
  score_breakdown: ScoreBreakdown;
  compatibility_insights: CompatibilityInsights;
  
  // Status and progress
  completion_status: 'not_started' | 'in_progress' | 'completed' | 'abandoned';
  current_question: number;
  total_questions: number;
  progress_percentage: number;
  
  // Personality dimension scores (Big Five)
  openness_score?: number;
  conscientiousness_score?: number;
  extraversion_score?: number;
  agreeableness_score?: number;
  neuroticism_score?: number;
  
  // Relationship-specific dimensions
  communication_style?: CommunicationStyle;
  conflict_resolution_style?: ConflictResolutionStyle;
  attachment_style?: AttachmentStyle;
  love_language_primary?: LoveLanguage;
  love_language_secondary?: LoveLanguage;
  
  // Analysis results
  personality_type?: PersonalityType;
  relationship_readiness_score?: number;
  compatibility_preferences: CompatibilityPreferences;
  improvement_recommendations: ImprovementRecommendation[];
  
  // Timestamps
  started_at?: string;
  completed_at?: string;
  last_answered_at?: string;
  created_at: string;
  updated_at: string;
}

export interface AssessmentQuestion {
  id: string;
  question_id: string;
  question_text: string;
  question_category: QuestionCategory;
  question_subcategory?: string;
  question_type: 'multiple_choice' | 'scale' | 'boolean' | 'ranking';
  is_required: boolean;
  weight: number;
  answer_options: AnswerOption[];
  scoring_rules: ScoringRules;
  
  // Dimensions this question measures
  measures_openness: boolean;
  measures_conscientiousness: boolean;
  measures_extraversion: boolean;
  measures_agreeableness: boolean;
  measures_neuroticism: boolean;
  measures_communication: boolean;
  measures_conflict_resolution: boolean;
  measures_attachment: boolean;
  measures_love_language: boolean;
  
  question_order: number;
}

export interface AnswerOption {
  id: string;
  text: string;
  value: string | number;
  score: number;
  description?: string;
}

export interface AnswerValue {
  option_id: string;
  value: string | number;
  score: number;
  answered_at: string;
}

export interface ScoringRules {
  dimension_weights: Record<string, number>;
  reverse_scoring?: boolean;
  custom_scoring?: Record<string, number>;
}

export type QuestionCategory = 
  | 'personality'
  | 'communication'
  | 'conflict_resolution'
  | 'relationships'
  | 'lifestyle'
  | 'values'
  | 'emotional_intelligence'
  | 'attachment'
  | 'love_languages';

export type CommunicationStyle = 
  | 'direct'
  | 'indirect'
  | 'assertive'
  | 'passive'
  | 'aggressive'
  | 'passive_aggressive'
  | 'diplomatic'
  | 'expressive';

export type ConflictResolutionStyle = 
  | 'collaborative'
  | 'competitive'
  | 'accommodating'
  | 'avoiding'
  | 'compromising'
  | 'confrontational'
  | 'mediating';

export type AttachmentStyle = 
  | 'secure'
  | 'anxious_preoccupied'
  | 'dismissive_avoidant'
  | 'fearful_avoidant'
  | 'disorganized';

export type LoveLanguage = 
  | 'words_of_affirmation'
  | 'quality_time'
  | 'receiving_gifts'
  | 'acts_of_service'
  | 'physical_touch';

export type PersonalityType = 
  | 'INTJ' | 'INTP' | 'ENTJ' | 'ENTP'
  | 'INFJ' | 'INFP' | 'ENFJ' | 'ENFP'
  | 'ISTJ' | 'ISFJ' | 'ESTJ' | 'ESFJ'
  | 'ISTP' | 'ISFP' | 'ESTP' | 'ESFP'
  | 'HARMONIZER' | 'ADVENTURER' | 'NURTURER' | 'LEADER';

export interface PersonalityResults {
  personality_type: PersonalityType;
  type_description: string;
  key_traits: string[];
  strengths: string[];
  growth_areas: string[];
  
  // Big Five scores (0-100)
  big_five: {
    openness: number;
    conscientiousness: number;
    extraversion: number;
    agreeableness: number;
    neuroticism: number;
  };
  
  // Relationship-specific traits
  relationship_traits: {
    communication_style: CommunicationStyle;
    conflict_resolution_style: ConflictResolutionStyle;
    attachment_style: AttachmentStyle;
    love_language_primary: LoveLanguage;
    love_language_secondary?: LoveLanguage;
  };
}

export interface ScoreBreakdown {
  category_scores: Record<QuestionCategory, number>;
  dimension_scores: Record<string, number>;
  weighted_scores: Record<string, number>;
  confidence_intervals: Record<string, { lower: number; upper: number }>;
}

export interface CompatibilityInsights {
  relationship_readiness: number;
  communication_preference: string;
  conflict_management: string;
  emotional_needs: string[];
  relationship_goals: string[];
  deal_breakers: string[];
  ideal_partner_traits: string[];
}

export interface CompatibilityPreferences {
  age_range: { min: number; max: number };
  personality_preferences: Record<string, number>;
  lifestyle_preferences: Record<string, number>;
  value_preferences: Record<string, number>;
  communication_preferences: CommunicationStyle[];
  conflict_resolution_preferences: ConflictResolutionStyle[];
}

export interface ImprovementRecommendation {
  area: string;
  recommendation: string;
  priority: 'low' | 'medium' | 'high';
  resources: string[];
  exercises: string[];
}

export interface CompatibilityAnalysis {
  id: string;
  user1_id: string;
  user2_id: string;
  assessment1_id: string;
  assessment2_id: string;
  
  // Compatibility scores (0-100)
  overall_compatibility: number;
  personality_compatibility: number;
  communication_compatibility: number;
  conflict_resolution_compatibility: number;
  lifestyle_compatibility: number;
  values_compatibility: number;
  
  // Detailed analysis
  compatibility_analysis: CompatibilityAnalysisDetails;
  strengths: CompatibilityStrength[];
  challenges: CompatibilityChallenge[];
  recommendations: CompatibilityRecommendation[];
  
  analysis_status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
  updated_at: string;
}

export interface CompatibilityAnalysisDetails {
  personality_comparison: {
    similarities: string[];
    differences: string[];
    complementary_traits: string[];
    potential_conflicts: string[];
  };
  
  communication_analysis: {
    style_compatibility: number;
    potential_misunderstandings: string[];
    communication_tips: string[];
  };
  
  relationship_dynamics: {
    power_balance: 'balanced' | 'user1_dominant' | 'user2_dominant';
    decision_making_style: 'collaborative' | 'individual' | 'mixed';
    emotional_support_compatibility: number;
  };
}

export interface CompatibilityStrength {
  area: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  examples: string[];
}

export interface CompatibilityChallenge {
  area: string;
  description: string;
  severity: 'minor' | 'moderate' | 'significant';
  mitigation_strategies: string[];
}

export interface CompatibilityRecommendation {
  category: 'communication' | 'conflict_resolution' | 'quality_time' | 'personal_growth';
  title: string;
  description: string;
  action_items: string[];
  resources: string[];
  priority: 'low' | 'medium' | 'high';
}

// Assessment progress and state management
export interface AssessmentProgress {
  current_question: number;
  total_questions: number;
  answered_questions: string[];
  percentage_complete: number;
  estimated_time_remaining: number; // minutes
}

export interface AssessmentState {
  assessment: PersonalityAssessment | null;
  current_question: AssessmentQuestion | null;
  progress: AssessmentProgress;
  loading: boolean;
  error: string | null;
  saving: boolean;
}

// Question bank and management
export interface QuestionBank {
  questions: AssessmentQuestion[];
  categories: QuestionCategory[];
  total_questions: number;
  estimated_duration: number; // minutes
}

// Assessment validation
export interface ValidationResult {
  is_valid: boolean;
  errors: ValidationError[];
  warnings: string[];
}

export interface ValidationError {
  question_id: string;
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

// Assessment analytics
export interface AssessmentAnalytics {
  completion_rate: number;
  average_duration: number;
  drop_off_points: number[];
  most_skipped_questions: string[];
  user_feedback: {
    clarity_rating: number;
    relevance_rating: number;
    length_rating: number;
  };
}

// Export types for external compatibility
export type PersonalityDimension = 
  | 'openness'
  | 'conscientiousness' 
  | 'extraversion'
  | 'agreeableness'
  | 'neuroticism';

export type RelationshipDimension = 
  | 'communication'
  | 'conflict_resolution'
  | 'attachment'
  | 'love_language';

export type CompatibilityDimension = 
  | 'personality'
  | 'communication'
  | 'conflict_resolution'
  | 'lifestyle'
  | 'values';