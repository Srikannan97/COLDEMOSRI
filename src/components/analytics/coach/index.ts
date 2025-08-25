// Analytics Coach Components
export { default as CoachDashboardView } from './CoachDashboardView';

// Re-export component props types
export type {
  CoachDashboardViewProps
} from './CoachDashboardView';

// Coach dashboard interfaces
export interface ClientProgress {
  couple_id: string;
  couple_name: string;
  coach_assigned_date: string;
  sessions_completed: number;
  total_sessions_planned: number;
  overall_progress: number;
  current_health_score: number;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  last_session_date: string;
  next_session_date: string;
  active_interventions: number;
  completed_tasks: number;
  pending_tasks: number;
  engagement_level: 'high' | 'medium' | 'low';
}

export interface InterventionEffectiveness {
  intervention_type: string;
  success_rate: number;
  avg_improvement: number;
  client_satisfaction: number;
  completion_rate: number;
  recommended_usage: string[];
}

export interface CoachMetrics {
  total_clients: number;
  active_clients: number;
  avg_client_progress: number;
  client_retention_rate: number;
  intervention_success_rate: number;
  sessions_this_month: number;
  client_satisfaction_score: number;
  response_time_hours: number;
}