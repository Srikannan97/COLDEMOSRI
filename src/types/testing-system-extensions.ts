/**
 * Testing System Extensions - Additional Types for New Database Schema
 * These types correspond to the newly created database tables
 */

// ===============================================
// NEW DATABASE TABLES - MISSING SCHEMA TYPES  
// ===============================================
// Types for the tables that were specifically requested by the user

export interface TestExecutionSession {
  id: string;
  test_plan_id?: string;
  
  // Session identification
  session_name: string;
  build_number?: string;
  release_version?: string;
  
  // Execution details
  executed_by?: string;
  execution_type: 'manual' | 'exploratory' | 'regression' | 'smoke' | 'acceptance' | 'ad_hoc';
  
  // Environment
  environment_name?: string;
  environment_config: Record<string, any>;
  environment_url?: string;
  
  // Timing
  status: 'planned' | 'in_progress' | 'paused' | 'completed' | 'cancelled' | 'aborted';
  planned_start_time?: string;
  actual_start_time?: string;
  planned_end_time?: string;
  actual_end_time?: string;
  
  // Results summary (auto-calculated)
  total_test_cases: number;
  passed_count: number;
  failed_count: number;
  blocked_count: number;
  skipped_count: number;
  
  // Notes
  session_notes?: string;
  environment_issues?: string;
  
  // HeartConnect specific
  targeted_features: string[];
  user_cohort_tested?: string;
  
  created_at: string;
  updated_at: string;
}

export interface TestCaseRelationship {
  id: string;
  parent_test_case_id: string;
  child_test_case_id: string;
  relationship_type: 'prerequisite' | 'dependent' | 'blocks' | 'duplicates' | 'related';
  description?: string;
  created_at: string;
}

export interface TestDataSetEntity {
  id: string;
  name: string;
  description?: string;
  data_type: 'user_accounts' | 'sample_content' | 'configuration' | 'mock_data' | 'performance_data';
  data_format: 'json' | 'csv' | 'xml' | 'sql';
  data_content?: Record<string, any>;
  file_path?: string;
  environment: 'staging' | 'production' | 'development';
  is_active: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface AutomatedTestTrigger {
  id: string;
  trigger_name: string;
  trigger_type: 'schedule' | 'webhook' | 'deployment' | 'git_commit' | 'manual';
  trigger_condition?: Record<string, any>;
  target_test_cases: string[];
  target_test_plans: string[];
  is_enabled: boolean;
  last_executed?: string;
  next_execution?: string;
  execution_count: number;
  success_count: number;
  failure_count: number;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

// Enhanced ticket comments (already exists but adding complete interface)
export interface TicketCommentComplete {
  id: string;
  ticket_id: string;
  
  // Author information
  author_id?: string;
  author_name?: string;
  author_email?: string;
  
  // Comment details
  content: string;
  comment_type: 'comment' | 'internal_note' | 'status_change' | 'assignment' | 'resolution' | 'escalation' | 'system_update';
  is_internal: boolean;
  is_system_generated: boolean;
  
  // Attachments and media
  attachments: Array<{
    id: string;
    filename: string;
    size: number;
    type: string;
    url: string;
    uploaded_at: string;
  }>;
  
  // Email integration
  email_message_id?: string;
  
  created_at: string;
  updated_at: string;
}

// Enhanced support categories (additional columns)
export interface EnhancedSupportCategory {
  id: string;
  name: string;
  description?: string;
  color: string;
  
  // SLA configuration
  sla_hours: number;
  first_response_sla_hours: number;
  
  // Auto-assignment
  auto_assign_to?: string;
  auto_assign_team?: string;
  
  // Priority defaults
  default_priority: 'low' | 'medium' | 'high' | 'critical' | 'urgent';
  requires_approval: boolean;
  
  // New columns added
  escalation_path?: Record<string, any>;
  auto_assignment_rules?: Record<string, any>;
  knowledge_base_links: string[];
  
  // Status
  is_active: boolean;
  
  created_at: string;
  updated_at: string;
  created_by?: string;
}

// Enhanced manual test cases (additional columns)
export interface EnhancedManualTestCase {
  id: string;
  test_plan_id?: string;
  
  // Identification
  test_case_id: string; // TC_AUTH_001
  title: string;
  description: string;
  category_id?: string;
  
  // Test specification
  preconditions?: string;
  test_steps: Array<{
    step_number: number;
    action: string;
    expected_result: string;
    data?: string;
  }>;
  expected_result: string;
  
  // New columns added in migration
  test_data?: Record<string, any>;
  automation_candidate: boolean;
  last_execution_result?: 'pass' | 'fail' | 'skip' | 'blocked';
  execution_history?: Record<string, any>;
  tags: string[];
  environment_requirements?: Record<string, any>;
  
  // Classification
  priority: 'low' | 'medium' | 'high' | 'critical' | 'urgent';
  severity: 'low' | 'medium' | 'high' | 'critical';
  complexity: 'simple' | 'medium' | 'complex';
  test_type: 'functional' | 'ui_ux' | 'integration' | 'api' | 'performance' | 'security' | 'usability' | 'compatibility' | 'regression' | 'smoke' | 'acceptance' | 'exploratory';
  
  // Automation potential
  automation_priority: number;
  automation_complexity?: 'simple' | 'medium' | 'complex';
  
  // Requirements traceability
  requirement_ids: string[];
  user_story_ids: string[];
  feature_flags: string[];
  
  // Environment requirements
  browser_requirements: string[];
  device_requirements: string[];
  os_requirements: string[];
  
  // Metrics
  estimated_duration: number;
  actual_avg_duration: number;
  pass_rate: number;
  execution_count: number;
  last_passed_at?: string;
  last_failed_at?: string;
  
  // Lifecycle
  is_active: boolean;
  retirement_date?: string;
  replacement_test_case_id?: string;
  
  created_by?: string;
  last_modified_by?: string;
  created_at: string;
  updated_at: string;
}

// Enhanced test executions (additional columns)
export interface EnhancedTestExecution {
  id: string;
  test_case_id: string;
  session_id?: string;
  
  // New column added in migration
  execution_session_id?: string;
  
  // Execution metadata
  execution_sequence: number;
  executed_by?: string;
  executed_at: string;
  reviewed_by?: string;
  
  // Environment details
  browser_name?: string;
  browser_version?: string;
  os_name?: string;
  os_version?: string;
  device_type?: 'desktop' | 'laptop' | 'tablet' | 'mobile';
  screen_resolution?: string;
  user_agent?: string;
  
  // Results
  status: 'pending' | 'running' | 'passed' | 'failed' | 'blocked' | 'skipped' | 'retest';
  actual_result?: string;
  failure_reason?: string;
  failure_category?: string;
  steps_completed: number;
  total_steps: number;
  
  // Evidence and data
  screenshots: Array<string>;
  screen_recordings: Array<string>;
  console_logs?: string;
  network_logs: Array<any>;
  
  // New columns added in migration
  test_data_used?: Record<string, any>;
  performance_metrics?: Record<string, any>;
  video_recording_url?: string;
  
  // Performance
  execution_duration?: number;
  page_load_times: Array<number>;
  performance_score?: number;
  
  // Defect tracking
  linked_defects: string[];
  regression_of?: string;
  
  // Quality and context
  notes?: string;
  environmental_factors?: string;
  suggested_improvements?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  confidence_level?: number;
  user_role_tested?: string;
  feature_context?: Record<string, any>;
  
  created_at: string;
  updated_at: string;
}

// Enhanced support tickets (additional columns)
export interface EnhancedSupportTicket {
  id: string;
  ticket_number: string;
  
  // Core information
  title: string;
  description: string;
  category_id?: string;
  subcategory?: string;
  
  // Reporter
  reported_by?: string;
  reporter_email?: string;
  reporter_phone?: string;
  reporter_name?: string;
  
  // Assignment
  assigned_to?: string;
  assigned_team?: string;
  escalated_to?: string;
  
  // Priority and impact
  priority: 'low' | 'medium' | 'high' | 'critical' | 'urgent';
  severity: 'low' | 'medium' | 'high' | 'critical';
  impact: 'low' | 'medium' | 'high' | 'enterprise';
  
  // Status
  status: 'open' | 'acknowledged' | 'in_progress' | 'pending_user' | 'pending_vendor' | 'resolved' | 'closed' | 'cancelled' | 'reopened' | 'escalated';
  resolution_status?: string;
  resolution_summary?: string;
  
  // Technical environment
  browser_info: Record<string, any>;
  device_info: Record<string, any>;
  user_agent?: string;
  page_url?: string;
  session_info: Record<string, any>;
  
  // Reproduction
  steps_to_reproduce: Array<{
    step: number;
    action: string;
    expected?: string;
    actual?: string;
  }>;
  reproducibility?: 'always' | 'sometimes' | 'rarely' | 'unable';
  frequency?: string;
  
  // Business impact
  business_impact?: string;
  affected_users_count: number;
  revenue_impact?: number;
  workaround_available: boolean;
  workaround_description?: string;
  
  // SLA tracking
  sla_target_hours?: number;
  first_response_target?: string;
  resolution_target?: string;
  first_response_at?: string;
  resolved_at?: string;
  closed_at?: string;
  sla_breach: boolean;
  breach_reason?: string;
  
  // New columns added in migration
  sla_breach_time?: string;
  escalation_level: number;
  customer_satisfaction_score?: number; // 1-5
  resolution_time_minutes?: number;
  tags: string[];
  external_reference?: string;
  
  // Customer feedback
  satisfaction_score?: number;
  feedback?: string;
  follow_up_required: boolean;
  
  // Relationships
  related_tickets: string[];
  linked_test_cases: string[];
  knowledge_base_articles: string[];
  
  // Tagging and custom fields
  custom_fields: Record<string, any>;
  
  // AI suggestions
  ai_suggested_category?: string;
  ai_suggested_priority?: string;
  ai_suggested_assignment?: string;
  similar_tickets: string[];
  ai_confidence_score: number;
  
  // HeartConnect specific
  user_tier?: string;
  feature_area?: string;
  coach_reported: boolean;
  couple_id?: string;
  
  created_at: string;
  updated_at: string;
}