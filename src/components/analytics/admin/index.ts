// Analytics Admin Components
export { default as AdminDashboardView } from './AdminDashboardView';

// Re-export component props types
export type {
  AdminDashboardViewProps
} from './AdminDashboardView';

// Admin dashboard interfaces
export interface PlatformMetrics {
  total_users: number;
  active_users: number;
  total_couples: number;
  active_couples: number;
  total_coaches: number;
  active_coaches: number;
  total_sessions_completed: number;
  avg_session_duration: number;
  user_satisfaction_score: number;
  platform_uptime: number;
  monthly_revenue: number;
  churn_rate: number;
  new_signups_today: number;
  conversion_rate: number;
}

export interface SystemHealth {
  cpu_usage: number;
  memory_usage: number;
  database_performance: number;
  api_response_time: number;
  error_rate: number;
  active_connections: number;
  storage_usage: number;
  backup_status: 'healthy' | 'warning' | 'error';
  last_backup: string;
}

export interface UserEngagement {
  daily_active_users: { date: string; count: number }[];
  session_duration_avg: number;
  feature_usage: { feature: string; usage_count: number; growth_rate: number }[];
  user_journey_completion: number;
  support_ticket_volume: number;
  user_feedback_score: number;
}

export interface RevenueMetrics {
  mrr: number;
  arr: number;
  ltv: number;
  cac: number;
  payback_period: number;
  revenue_growth: number;
  subscription_breakdown: { plan: string; count: number; revenue: number }[];
  churn_revenue_impact: number;
}