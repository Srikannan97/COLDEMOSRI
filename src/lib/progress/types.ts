// =====================================================
// Advanced Progress Tracking Types
// Phase 4 Implementation
// =====================================================

export interface ProgressDomainTracking {
  id: string;
  couple_id: string;
  user_id: string;
  domain: string;
  baseline_score?: number;
  current_score: number;
  previous_score?: number;
  score_change: number;
  improvement_percentage?: number;
  measurement_date: string;
  measurement_context: Record<string, any>;
  confidence_level: number;
  created_at: string;
  updated_at: string;
}

export interface ProgressSpiritualInsights {
  id: string;
  couple_id: string;
  user_id: string;
  insight_type: 'palmistry' | 'astrology' | 'numerology' | 'handwriting';
  spiritual_growth_score: number;
  insight_depth_score: number;
  compatibility_alignment_score?: number;
  spiritual_journey_stage?: 'awakening' | 'exploring' | 'developing' | 'integrating' | 'mastering';
  insights_applied: string[];
  spiritual_practices_adopted: string[];
  growth_indicators: Record<string, any>;
  measurement_date: string;
  created_at: string;
  updated_at: string;
}

export interface ProgressBehavioralChanges {
  id: string;
  couple_id: string;
  user_id: string;
  behavior_category: string;
  behavior_description: string;
  target_behavior: string;
  baseline_frequency?: number;
  current_frequency: number;
  consistency_score: number;
  habit_strength_score: number;
  environmental_factors: Record<string, any>;
  trigger_identification: string[];
  reward_system: Record<string, any>;
  measurement_period: 'daily' | 'weekly' | 'monthly';
  measurement_date: string;
  created_at: string;
  updated_at: string;
}

export interface ProgressCommunicationMetrics {
  id: string;
  couple_id: string;
  communication_session_id?: string;
  message_analysis_results: Record<string, any>;
  sentiment_scores: {
    positive: number;
    negative: number;
    neutral: number;
  };
  conflict_resolution_effectiveness?: number;
  active_listening_score?: number;
  empathy_expression_score?: number;
  response_timing_quality?: number;
  tone_appropriateness?: number;
  resolution_rate?: number;
  conversation_satisfaction_score?: number;
  communication_pattern_insights: Record<string, any>;
  improvement_areas_identified: string[];
  measurement_date: string;
  created_at: string;
  updated_at: string;
}

export interface RelationshipHealthScore {
  id: string;
  couple_id: string;
  overall_health_score: number;
  psychological_health_score: number;
  spiritual_alignment_score: number;
  behavioral_consistency_score: number;
  communication_effectiveness_score: number;
  growth_trajectory_score: number;
  score_weights: {
    psychological: number;
    spiritual: number;
    behavioral: number;
    communication: number;
    growth_trajectory: number;
  };
  week_over_week_change?: number;
  month_over_month_change?: number;
  trend_direction?: 'improving' | 'stable' | 'declining' | 'volatile';
  trend_confidence: number;
  risk_factors: string[];
  protective_factors: string[];
  prediction_6_month?: number;
  prediction_12_month?: number;
  prediction_confidence?: number;
  score_date: string;
  created_at: string;
  updated_at: string;
}

export interface RelationshipBenchmarking {
  id: string;
  couple_id: string;
  benchmark_category: string;
  benchmark_criteria: Record<string, any>;
  anonymized_peer_group_id: string;
  peer_group_size: number;
  couple_percentile: number;
  peer_average_score: number;
  couple_vs_peer_difference: number;
  areas_above_average: string[];
  areas_below_average: string[];
  peer_insights: Record<string, any>;
  benchmark_date: string;
  created_at: string;
  updated_at: string;
}

export interface RelationshipRiskMonitoring {
  id: string;
  couple_id: string;
  risk_category: string;
  risk_level: 'low' | 'moderate' | 'high' | 'critical';
  risk_score: number;
  risk_indicators: string[];
  trigger_events: string[];
  mitigation_strategies: string[];
  intervention_recommended: boolean;
  intervention_urgency?: 'low' | 'medium' | 'high' | 'immediate';
  coach_notification_sent: boolean;
  couple_notification_sent: boolean;
  risk_detected_date: string;
  last_assessment_date: string;
  resolution_date?: string;
  created_at: string;
  updated_at: string;
}

export interface RelationshipMilestone {
  id: string;
  couple_id: string;
  milestone_type: 'progress_achievement' | 'time_based' | 'custom';
  milestone_category: string;
  milestone_title: string;
  milestone_description?: string;
  achievement_criteria: Record<string, any>;
  achievement_date: string;
  significance_level: 'minor' | 'moderate' | 'major' | 'transformational';
  celebration_status: 'pending' | 'celebrated' | 'acknowledged' | 'archived';
  couple_preferences: Record<string, any>;
  cultural_context: Record<string, any>;
  celebration_suggestions: string[];
  personalized_message?: string;
  partner_a_acknowledged: boolean;
  partner_b_acknowledged: boolean;
  celebration_feedback: Record<string, any>;
  shared_externally: boolean;
  sharing_platforms: string[];
  created_at: string;
  updated_at: string;
}

export interface MilestoneReminder {
  id: string;
  couple_id: string;
  reminder_type: 'anniversary' | 'achievement_anniversary' | 'progress_check';
  reminder_title: string;
  reminder_description?: string;
  reminder_date: string;
  recurrence_pattern?: 'one_time' | 'annual' | 'monthly' | 'custom';
  recurrence_config: Record<string, any>;
  reflection_prompts: string[];
  guided_questions: string[];
  suggested_activities: string[];
  notification_sent: boolean;
  notification_date?: string;
  acknowledged: boolean;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProgressSharing {
  id: string;
  couple_id: string;
  sharing_type: 'milestone' | 'progress_update' | 'insight';
  content_type: 'text' | 'image' | 'video' | 'infographic';
  title: string;
  description?: string;
  content_data: Record<string, any>;
  visibility_level: 'private' | 'coach_only' | 'community' | 'public';
  anonymization_level: 'fully_anonymous' | 'pseudonymous' | 'identifiable';
  sharing_permissions: Record<string, any>;
  views_count: number;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  inspiration_count: number;
  shared_date: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}

export interface ProgressTrendAnalysis {
  id: string;
  couple_id: string;
  analysis_period: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  trend_category: string;
  trend_direction: 'upward' | 'downward' | 'stable' | 'volatile';
  trend_strength: number;
  trend_acceleration?: number;
  trend_consistency: number;
  correlation_factors: Record<string, any>;
  seasonal_patterns: Record<string, any>;
  anomaly_detection: Record<string, any>;
  confidence_intervals: Record<string, any>;
  predicted_trajectory: Record<string, any>;
  prediction_accuracy?: number;
  model_version?: string;
  analysis_date: string;
  created_at: string;
  updated_at: string;
}

// View Types
export interface ProgressOverview {
  couple_id: string;
  pair_code: string;
  recent_domain_progress: Array<{
    domain: string;
    current_score: number;
    improvement_percentage: number;
    last_measurement: string;
  }>;
  current_health_score?: number;
  recent_milestones: number;
  current_risk_level?: string;
}

export interface UserProgressDashboard {
  user_id: string;
  couple_id: string;
  domain_progress: Array<{
    domain: string;
    score: number;
    change: number;
    date: string;
  }>;
  spiritual_progress: Array<{
    type: string;
    growth_score: number;
    stage?: string;
    date: string;
  }>;
  behavioral_progress: Array<{
    behavior: string;
    consistency: number;
    habit_strength: number;
    date: string;
  }>;
}

// Chart Data Types
export interface ProgressChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    borderColor: string;
    backgroundColor: string;
    tension?: number;
    fill?: boolean;
  }>;
}

export interface HealthScoreRadarData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    borderColor: string;
    backgroundColor: string;
    pointBackgroundColor: string;
    pointBorderColor: string;
    pointHoverBackgroundColor: string;
    pointHoverBorderColor: string;
  }>;
}

// Analytics Configuration
export interface ProgressAnalyticsConfig {
  defaultTimeRange: 'week' | 'month' | 'quarter' | 'year';
  chartColors: {
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    danger: string;
  };
  milestoneThresholds: {
    minor: number;
    moderate: number;
    major: number;
    transformational: number;
  };
  riskThresholds: {
    low: number;
    moderate: number;
    high: number;
    critical: number;
  };
}

// API Response Types
export interface ProgressAnalyticsResponse {
  overview: ProgressOverview;
  health_score: RelationshipHealthScore;
  recent_milestones: RelationshipMilestone[];
  risk_alerts: RelationshipRiskMonitoring[];
  trend_analysis: ProgressTrendAnalysis[];
  benchmarking: RelationshipBenchmarking[];
}

export interface MilestoneCreationResponse {
  milestone: RelationshipMilestone;
  celebration_suggestions: string[];
  personalized_message: string;
  sharing_options: {
    visibility_levels: string[];
    platforms: string[];
  };
}

export interface PredictiveAnalyticsResponse {
  predictions: {
    six_month: {
      overall_score: number;
      confidence: number;
      key_factors: string[];
    };
    twelve_month: {
      overall_score: number;
      confidence: number;
      key_factors: string[];
    };
  };
  recommendations: {
    focus_areas: string[];
    intervention_suggestions: string[];
    coaching_priorities: string[];
  };
}