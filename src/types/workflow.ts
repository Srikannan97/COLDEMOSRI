export interface AnalysisWorkflowStatus {
  id: string;
  user_id: string;
  analysis_type: 'psychological' | 'palmistry' | 'astrology' | 'numerology' | 'handwriting';
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'paused';
  progress_percentage: number;
  estimated_completion_time?: string;
  error_message?: string;
  metadata?: any;
  started_at?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface AgenticProcessingQueue {
  id: string;
  user_id: string;
  analysis_type: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled';
  input_data: any;
  result_data?: any;
  agent_assignment?: string;
  retry_count: number;
  max_retries: number;
  processing_start_time?: string;
  processing_end_time?: string;
  estimated_duration: number;
  actual_duration?: number;
  created_at: string;
  updated_at: string;
}

export interface PartnerCompatibilityMatch {
  id: string;
  user_id: string;
  partner_user_id: string;
  pair_code: string;
  compatibility_score: number;
  analysis_status: 'pending' | 'processing' | 'completed';
  compatibility_breakdown: {
    psychological: number;
    spiritual: number;
    lifestyle: number;
    communication: number;
    cultural: number;
  };
  strengths: string[];
  challenges: string[];
  recommendations: string[];
  partner_completion_status: {
    psychological: boolean;
    palmistry: boolean;
    astrology: boolean;
    numerology: boolean;
    handwriting: boolean;
  };
  created_at: string;
  updated_at: string;
}

export interface UserAnalysisProgress {
  user_id: string;
  total_analyses: number;
  completed_analyses: number;
  progress_percentage: number;
  analysis_statuses: {
    psychological: AnalysisWorkflowStatus;
    palmistry: AnalysisWorkflowStatus;
    astrology: AnalysisWorkflowStatus;
    numerology: AnalysisWorkflowStatus;
    handwriting: AnalysisWorkflowStatus;
  };
  partner_matches: PartnerCompatibilityMatch[];
  last_updated: string;
}

export interface RealtimeStatusUpdate {
  id: string;
  user_id: string;
  event_type: 'analysis_started' | 'analysis_progress' | 'analysis_completed' | 'partner_request' | 'compatibility_ready';
  payload: any;
  timestamp: string;
}

export interface WorkflowConfiguration {
  enable_background_processing: boolean;
  enable_real_time_updates: boolean;
  max_concurrent_analyses: number;
  default_analysis_timeout: number;
  retry_configuration: {
    max_retries: number;
    retry_delay: number;
    exponential_backoff: boolean;
  };
  notification_preferences: {
    email_notifications: boolean;
    browser_notifications: boolean;
    mobile_push: boolean;
  };
}