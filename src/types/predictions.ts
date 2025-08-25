/**
 * TypeScript types for HeartConnect Prediction System
 * Includes personal predictions, relationship predictions, and ML model outputs
 */

// Personal Prediction Types
export interface PersonalPrediction {
  id: string;
  user_id: string;
  couple_id?: string | null;
  prediction_type: PersonalPredictionType;
  prediction_data: PersonalPredictionData;
  confidence_score?: number;
  created_at: string;
  updated_at: string;
  expires_at?: string | null;
  is_active: boolean;
  metadata?: Record<string, any>;
}

export type PersonalPredictionType = 
  | 'personality'
  | 'behavior_pattern'
  | 'communication_style'
  | 'attachment_style'
  | 'love_language'
  | 'conflict_style'
  | 'emotional_intelligence'
  | 'stress_response'
  | 'growth_areas'
  | 'strengths'
  | 'spiritual_alignment'
  | 'life_goals';

export interface PersonalPredictionData {
  primary_traits?: string[];
  scores?: Record<string, number>;
  insights?: string[];
  recommendations?: string[];
  patterns?: Array<{
    name: string;
    frequency: number;
    impact: 'positive' | 'negative' | 'neutral';
  }>;
  [key: string]: any;
}

// Relationship Prediction Types
export interface RelationshipPrediction {
  id: string;
  couple_id: string;
  prediction_type: RelationshipPredictionType;
  prediction_data: RelationshipPredictionData;
  confidence_score?: number;
  partner_a_score?: number;
  partner_b_score?: number;
  compatibility_areas: CompatibilityArea[];
  growth_areas: GrowthArea[];
  risk_factors?: RiskFactor[];
  recommendations?: Recommendation[];
  created_at: string;
  updated_at: string;
  expires_at?: string | null;
  is_active: boolean;
  metadata?: Record<string, any>;
}

export type RelationshipPredictionType = 
  | 'overall_compatibility'
  | 'communication_compatibility'
  | 'emotional_compatibility'
  | 'lifestyle_compatibility'
  | 'values_alignment'
  | 'conflict_potential'
  | 'growth_potential'
  | 'risk_assessment'
  | 'longevity_forecast'
  | 'satisfaction_trajectory'
  | 'crisis_vulnerability'
  | 'strength_areas';

export interface RelationshipPredictionData {
  overall_score?: number;
  dimension_scores?: Record<string, number>;
  analysis?: string;
  key_insights?: string[];
  timeline_predictions?: Array<{
    timeframe: string;
    prediction: string;
    confidence: number;
  }>;
  comparison_to_baseline?: {
    percentile: number;
    category: 'below_average' | 'average' | 'above_average' | 'exceptional';
  };
  [key: string]: any;
}

export interface CompatibilityArea {
  area: string;
  score: number;
  description: string;
  strengths?: string[];
  challenges?: string[];
}

export interface GrowthArea {
  area: string;
  priority: 'low' | 'medium' | 'high';
  current_state: string;
  desired_state: string;
  action_items?: string[];
  estimated_timeframe?: string;
}

export interface RiskFactor {
  factor: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  likelihood: number;
  mitigation_strategies?: string[];
  warning_signs?: string[];
}

export interface Recommendation {
  type: 'action' | 'resource' | 'exercise' | 'communication' | 'therapy';
  priority: 'immediate' | 'short_term' | 'long_term';
  title: string;
  description: string;
  expected_outcome?: string;
  resources?: Array<{
    type: string;
    title: string;
    url?: string;
  }>;
}

// ML Model Output Types
export interface MLModelOutput {
  id: string;
  user_id?: string | null;
  couple_id?: string | null;
  model_name: string;
  model_version?: string | null;
  input_data: Record<string, any>;
  output_data: MLOutputData;
  processing_location?: 'edge' | 'cloud' | 'cached';
  latency_ms?: number | null;
  confidence_score?: number | null;
  created_at: string;
}

export interface MLOutputData {
  predictions?: Record<string, any>;
  probabilities?: Record<string, number>;
  classifications?: string[];
  regression_values?: number[];
  embeddings?: number[][];
  clusters?: Array<{
    id: string;
    members: string[];
    centroid?: number[];
  }>;
  anomalies?: Array<{
    index: number;
    score: number;
    reason?: string;
  }>;
  feature_importance?: Record<string, number>;
  model_metadata?: {
    training_date?: string;
    accuracy?: number;
    f1_score?: number;
    parameters?: Record<string, any>;
  };
  [key: string]: any;
}

// View Types
export interface ActivePersonalPrediction extends PersonalPrediction {
  user_name?: string;
  couple_pair_code?: string;
}

export interface ActiveRelationshipPrediction extends RelationshipPrediction {
  pair_code: string;
  couple_members: Array<{
    user_id: string;
    label: 'A' | 'B';
    name: string;
  }>;
}

// Helper Types for API Responses
export interface PredictionSummary {
  user_id: string;
  couple_id?: string;
  personal_predictions_count: number;
  relationship_predictions_count: number;
  latest_predictions: {
    personal?: PersonalPrediction;
    relationship?: RelationshipPrediction;
  };
  overall_health_score?: number;
  key_insights: string[];
  recommended_actions: string[];
}

export interface PredictionInsight {
  type: 'positive' | 'neutral' | 'concern' | 'urgent';
  category: string;
  title: string;
  description: string;
  evidence?: string[];
  confidence: number;
  action_required: boolean;
}

// Request/Response Types for API
export interface CreatePredictionRequest {
  type: 'personal' | 'relationship';
  prediction_type: PersonalPredictionType | RelationshipPredictionType;
  input_data: Record<string, any>;
  model_name?: string;
  processing_preference?: 'edge' | 'cloud' | 'auto';
}

export interface PredictionResponse {
  success: boolean;
  prediction?: PersonalPrediction | RelationshipPrediction;
  ml_output?: MLModelOutput;
  insights?: PredictionInsight[];
  error?: string;
}

// Utility type guards
export function isPersonalPrediction(pred: PersonalPrediction | RelationshipPrediction): pred is PersonalPrediction {
  return 'user_id' in pred;
}

export function isRelationshipPrediction(pred: PersonalPrediction | RelationshipPrediction): pred is RelationshipPrediction {
  return 'partner_a_score' in pred || 'partner_b_score' in pred;
}

// Export aggregated type
export type AnyPrediction = PersonalPrediction | RelationshipPrediction;