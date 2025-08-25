// AI-powered insights and goal setting system types

import type { Domain } from './database';

// =====================================================
// Core AI Insights Types
// =====================================================

export interface AIInsightBase {
  id: string;
  type: InsightType;
  priority: 'low' | 'medium' | 'high' | 'critical';
  category: InsightCategory;
  title: string;
  description: string;
  actionable: boolean;
  confidence_score: number; // 0-100
  created_at: string;
  expires_at?: string;
}

export type InsightType = 
  | 'pattern_recognition'
  | 'progress_trend'
  | 'relationship_milestone'
  | 'behavioral_insight'
  | 'compatibility_analysis'
  | 'spiritual_correlation'
  | 'seasonal_adaptation'
  | 'weather_correlation'
  | 'communication_pattern'
  | 'conflict_prediction'
  | 'growth_opportunity'
  | 'celebration_reminder';

export type InsightCategory = 
  | 'communication'
  | 'intimacy'
  | 'trust'
  | 'conflict_resolution'
  | 'personal_growth'
  | 'spiritual_connection'
  | 'life_events'
  | 'seasonal'
  | 'health_wellness'
  | 'financial'
  | 'family'
  | 'career';

// =====================================================
// Daily Insights Feed Types
// =====================================================

export interface DailyInsight extends AIInsightBase {
  couple_id: string;
  user_id?: string; // null for couple-wide insights
  data_sources: string[]; // Which data was analyzed
  correlations: InsightCorrelation[];
  suggested_actions: SuggestedAction[];
  related_goals?: string[]; // Goal IDs
}

export interface InsightCorrelation {
  factor_1: string;
  factor_2: string;
  correlation_strength: number; // -1 to 1
  description: string;
  statistical_significance?: number;
}

export interface SuggestedAction {
  action_type: 'communication' | 'activity' | 'reflection' | 'goal_adjustment';
  description: string;
  estimated_time_minutes: number;
  difficulty_level: 'easy' | 'moderate' | 'challenging';
  success_probability: number; // 0-100
}

// =====================================================
// Smart Goal Setting Types
// =====================================================

export interface SmartGoal {
  id: string;
  couple_id: string;
  created_by_user_id?: string;
  goal_type: GoalType;
  status: GoalStatus;
  
  // SMART Framework
  specific: string;
  measurable: MeasurableMetric[];
  achievable: boolean;
  achievable_reasoning: string;
  relevant: string;
  time_bound: {
    target_date: string;
    milestones: GoalMilestone[];
  };
  
  // AI-Enhanced Features
  ai_generated: boolean;
  ai_confidence: number; // 0-100
  spiritual_alignment: SpiritualAlignment;
  partner_alignment: PartnerAlignment;
  seasonal_consideration: SeasonalAdaptation;
  
  // Progress Tracking
  progress_percentage: number;
  last_updated: string;
  completion_date?: string;
  
  created_at: string;
  updated_at: string;
}

export type GoalType = 
  | 'communication_improvement'
  | 'intimacy_enhancement'
  | 'trust_building'
  | 'conflict_resolution'
  | 'spiritual_growth'
  | 'shared_experience'
  | 'personal_development'
  | 'relationship_milestone'
  | 'health_wellness'
  | 'financial_planning'
  | 'family_planning'
  | 'career_support';

export type GoalStatus = 
  | 'draft'
  | 'active'
  | 'paused'
  | 'completed'
  | 'cancelled'
  | 'revised';

export interface MeasurableMetric {
  name: string;
  current_value: number;
  target_value: number;
  unit: string;
  tracking_method: string;
}

export interface GoalMilestone {
  id: string;
  description: string;
  target_date: string;
  completed: boolean;
  completed_date?: string;
  success_criteria: string[];
}

export interface SpiritualAlignment {
  alignment_score: number; // 0-100
  relevant_insights: string[];
  spiritual_practices: string[];
  energy_considerations: string;
}

export interface PartnerAlignment {
  both_partners_aligned: boolean;
  individual_commitment_scores: {
    partner_a: number;
    partner_b: number;
  };
  shared_motivation: string;
  individual_motivations: {
    partner_a: string;
    partner_b: string;
  };
}

export interface SeasonalAdaptation {
  seasonal_relevance: number; // 0-100
  optimal_seasons: string[];
  seasonal_challenges: string[];
  adaptation_strategies: string[];
}

// =====================================================
// AI Processing and Analysis Types
// =====================================================

export interface AIAnalysisRequest {
  couple_id: string;
  analysis_type: AnalysisType;
  data_timeframe: TimeFrame;
  include_spiritual_data: boolean;
  focus_domains?: Domain[];
}

export type AnalysisType = 
  | 'daily_insights'
  | 'goal_suggestions'
  | 'progress_analysis'
  | 'pattern_detection'
  | 'compatibility_deep_dive'
  | 'relationship_forecast';

export interface TimeFrame {
  start_date: string;
  end_date: string;
  granularity: 'daily' | 'weekly' | 'monthly';
}

export interface AIAnalysisResult {
  request_id: string;
  couple_id: string;
  analysis_type: AnalysisType;
  insights: DailyInsight[];
  goal_suggestions: GoalSuggestion[];
  patterns_detected: PatternDetection[];
  confidence_score: number;
  processing_time_ms: number;
  created_at: string;
}

export interface GoalSuggestion {
  suggested_goal: Partial<SmartGoal>;
  reasoning: string;
  supporting_data: string[];
  urgency_score: number; // 0-100
  feasibility_score: number; // 0-100
  impact_score: number; // 0-100
}

export interface PatternDetection {
  pattern_type: string;
  description: string;
  frequency: string;
  strength: number; // 0-100
  trend_direction: 'improving' | 'declining' | 'stable' | 'cyclical';
  related_domains: Domain[];
  actionable_insights: string[];
}

// =====================================================
// Weather and Environmental Correlation Types
// =====================================================

export interface WeatherCorrelation {
  weather_factor: 'temperature' | 'humidity' | 'pressure' | 'precipitation' | 'season';
  relationship_metric: string;
  correlation_strength: number;
  sample_size: number;
  statistical_significance: number;
  insights: string[];
}

export interface EnvironmentalContext {
  season: string;
  weather_data: WeatherData;
  lunar_phase?: string;
  holidays_events: string[];
  couple_significant_dates: string[];
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  pressure: number;
  precipitation: number;
  weather_type: string;
  location: string;
}

// =====================================================
// API Integration Types
// =====================================================

export interface AIProviderConfig {
  provider: 'openai' | 'anthropic' | 'custom';
  model: string;
  temperature: number;
  max_tokens: number;
  system_prompt: string;
}

export interface AIProviderResponse {
  provider: string;
  model: string;
  insights: DailyInsight[];
  goals: GoalSuggestion[];
  tokens_used: number;
  processing_time_ms: number;
  confidence: number;
  metadata: Record<string, any>;
}

// =====================================================
// Caching and Performance Types
// =====================================================

export interface InsightCache {
  cache_key: string;
  couple_id: string;
  insights: DailyInsight[];
  goals: GoalSuggestion[];
  generated_at: string;
  expires_at: string;
  cache_hit_count: number;
  data_version: string; // For cache invalidation
}

export interface PerformanceMetrics {
  analysis_duration_ms: number;
  data_retrieval_duration_ms: number;
  ai_processing_duration_ms: number;
  cache_hit_rate: number;
  insights_generated: number;
  goals_suggested: number;
  confidence_average: number;
}

// =====================================================
// User Preferences and Settings
// =====================================================

export interface AIInsightsPreferences {
  user_id: string;
  couple_id?: string;
  
  // Frequency Settings
  daily_insights_enabled: boolean;
  insight_frequency: 'real_time' | 'daily' | 'weekly' | 'bi_weekly';
  goal_suggestions_enabled: boolean;
  goal_frequency: 'weekly' | 'monthly' | 'quarterly';
  
  // Content Preferences
  preferred_insight_categories: InsightCategory[];
  excluded_insight_types: InsightType[];
  spiritual_insights_level: 'none' | 'basic' | 'detailed' | 'comprehensive';
  
  // Privacy Settings
  share_insights_with_partner: boolean;
  allow_predictive_analysis: boolean;
  data_retention_days: number;
  
  // Notification Preferences
  push_notifications: boolean;
  email_summaries: boolean;
  in_app_only: boolean;
  notification_times: string[]; // Time preferences
  
  updated_at: string;
}

// =====================================================
// Database Storage Types
// =====================================================

export interface StoredInsight {
  id: string;
  couple_id: string;
  user_id?: string;
  insight_data: DailyInsight;
  viewed: boolean;
  viewed_at?: string;
  acted_upon: boolean;
  feedback_rating?: number; // 1-5
  feedback_text?: string;
  archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface StoredGoal {
  id: string;
  couple_id: string;
  goal_data: SmartGoal;
  shared_with_coach: boolean;
  coach_feedback?: string;
  created_at: string;
  updated_at: string;
}

// =====================================================
// API Response Types
// =====================================================

export interface InsightsAPIResponse {
  success: boolean;
  insights: DailyInsight[];
  cache_status: 'hit' | 'miss' | 'expired';
  generated_at: string;
  next_update_at: string;
  metadata: {
    data_sources_analyzed: string[];
    processing_time_ms: number;
    confidence_score: number;
  };
}

export interface GoalsAPIResponse {
  success: boolean;
  goal_suggestions: GoalSuggestion[];
  existing_goals: SmartGoal[];
  recommendations: {
    priority_goals: string[];
    seasonal_goals: string[];
    partner_alignment_needed: string[];
  };
  metadata: {
    analysis_depth: string;
    spiritual_integration: boolean;
    processing_time_ms: number;
  };
}

export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
    timestamp: string;
  };
  fallback_data?: {
    cached_insights?: DailyInsight[];
    basic_goals?: GoalSuggestion[];
  };
}