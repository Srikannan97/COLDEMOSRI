/**
 * Manual Testing & Ticketing System - Type Definitions
 * Comprehensive type definitions for the testing and support system
 */

// ===============================================
// CORE TESTING SYSTEM TYPES
// ===============================================

export interface TestCategory {
  id: string;
  name: string;
  description?: string;
  color: string;
  
  // Organization
  parent_category_id?: string;
  sort_order: number;
  
  // Automation settings
  automation_priority: number;
  default_sla_hours: number;
  
  // Status
  is_active: boolean;
  
  // Audit
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export interface TestPlan {
  id: string;
  name: string;
  description?: string;
  version: string;
  
  // Planning details
  start_date?: string;
  end_date?: string;
  estimated_effort_hours?: number;
  actual_effort_hours?: number;
  
  // Scope and objectives
  test_objectives: string[];
  scope_inclusions: string[];
  scope_exclusions: string[];
  
  // Environment requirements
  test_environments: TestEnvironment[];
  required_data_sets: TestDataSet[];
  
  // Resource planning
  required_skills: string[];
  assigned_testers: string[];
  
  // Approval workflow
  status: TestPlanStatus;
  approved_by?: string;
  approved_at?: string;
  
  // Risk assessment
  risks: TestRisk[];
  assumptions: string[];
  dependencies: string[];
  
  // HeartConnect integration
  target_release_version?: string;
  affected_features: string[];
  
  // Metadata
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export type TestPlanStatus = 
  | 'draft' 
  | 'review' 
  | 'approved' 
  | 'active' 
  | 'completed' 
  | 'cancelled';

export interface TestEnvironment {
  name: string;
  type: 'development' | 'staging' | 'production' | 'testing';
  url?: string;
  credentials?: string;
  configuration: Record<string, any>;
}

export interface TestDataSet {
  name: string;
  description?: string;
  location: string;
  size?: number;
  last_updated?: string;
}

export interface TestRisk {
  description: string;
  impact: 'low' | 'medium' | 'high' | 'critical';
  probability: 'low' | 'medium' | 'high';
  mitigation: string;
}

export interface ManualTestCase {
  id: string;
  test_plan_id?: string;
  
  // Identification
  test_case_id: string; // TC_AUTH_001
  title: string;
  description: string;
  category_id?: string;
  
  // Test design
  preconditions?: string;
  test_steps: TestStep[];
  expected_result: string;
  test_data?: Record<string, any>;
  
  // Classification
  priority: Priority;
  severity: Severity;
  complexity: Complexity;
  test_type: TestType;
  
  // Automation potential
  automation_candidate: boolean;
  automation_priority: number;
  automation_complexity?: Complexity;
  
  // Requirements traceability
  requirement_ids: string[];
  user_story_ids: string[];
  
  // Environment requirements
  browser_requirements: string[];
  device_requirements: DeviceType[];
  os_requirements: string[];
  
  // Effort estimation
  estimated_duration: number; // minutes
  actual_avg_duration?: number;
  
  // Quality metrics
  pass_rate: number;
  execution_count: number;
  last_passed_at?: string;
  last_failed_at?: string;
  
  // Maintenance
  created_by?: string;
  last_modified_by?: string;
  is_active: boolean;
  retirement_date?: string;
  replacement_test_case_id?: string;
  
  created_at: string;
  updated_at: string;
}

export interface TestStep {
  step: number;
  action: string;
  data?: any;
  expected?: string;
  notes?: string;
}

export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type Severity = 'low' | 'medium' | 'high' | 'critical';
export type Complexity = 'simple' | 'medium' | 'complex';
export type DeviceType = 'desktop' | 'tablet' | 'mobile';

export type TestType = 
  | 'functional' 
  | 'ui' 
  | 'integration' 
  | 'performance' 
  | 'security' 
  | 'usability' 
  | 'compatibility'
  | 'regression'
  | 'smoke'
  | 'acceptance';

export interface TestExecutionSession {
  id: string;
  test_plan_id?: string;
  
  // Session identification
  session_name: string;
  build_number?: string;
  release_version?: string;
  
  // Execution details
  executed_by?: string;
  execution_type: ExecutionType;
  
  // Environment
  environment_name?: string;
  environment_config: Record<string, any>;
  
  // Status
  status: SessionStatus;
  
  // Timing
  planned_start_time?: string;
  actual_start_time?: string;
  planned_end_time?: string;
  actual_end_time?: string;
  
  // Results summary
  total_test_cases: number;
  passed_count: number;
  failed_count: number;
  blocked_count: number;
  skipped_count: number;
  
  // Notes and observations
  session_notes?: string;
  environment_issues?: string;
  
  created_at: string;
  updated_at: string;
}

export type ExecutionType = 'manual' | 'exploratory' | 'regression';
export type SessionStatus = 'planned' | 'in_progress' | 'paused' | 'completed' | 'cancelled';

export interface TestExecution {
  id: string;
  test_case_id: string;
  session_id?: string;
  
  // Execution identification
  execution_sequence?: number;
  
  // Executor details
  executed_by?: string;
  reviewed_by?: string;
  
  // Status and results
  status: ExecutionStatus;
  
  // Environment detection (auto-captured)
  browser_name?: string;
  browser_version?: string;
  os_name?: string;
  os_version?: string;
  device_type?: string;
  screen_resolution?: string;
  user_agent?: string;
  
  // Test execution details
  actual_result?: string;
  failure_reason?: string;
  failure_category?: string;
  steps_completed: number;
  total_steps: number;
  
  // Evidence collection
  screenshots: string[];
  screen_recordings: string[];
  console_logs?: string;
  network_logs: any[];
  
  // Performance metrics
  execution_duration?: number; // minutes
  page_load_times: number[];
  performance_score?: number;
  
  // Defect tracking
  linked_defects: string[];
  regression_of?: string;
  
  // Additional observations
  notes?: string;
  environmental_factors?: string;
  suggested_improvements?: string;
  
  // Quality assurance
  severity?: Severity;
  confidence_level?: number; // 1-10
  
  created_at: string;
  updated_at: string;
}

export type ExecutionStatus = 
  | 'pending' 
  | 'running' 
  | 'passed' 
  | 'failed' 
  | 'skipped' 
  | 'blocked' 
  | 'retest';

// ===============================================
// SUPPORT TICKETING SYSTEM TYPES
// ===============================================

export interface SupportCategory {
  id: string;
  name: string;
  description?: string;
  color: string;
  sla_hours: number;
  auto_assign_to?: string;
  created_at: string;
  updated_at: string;
}

export interface SupportTicket {
  id: string;
  ticket_number: string; // HC-2025-0001
  
  // Core information
  title: string;
  description: string;
  category_id?: string;
  subcategory?: string;
  
  // Reporter information
  reported_by?: string;
  reporter_email?: string;
  reporter_phone?: string;
  
  // Assignment
  assigned_to?: string;
  assigned_team?: string;
  escalated_to?: string;
  
  // Priority and impact
  priority: TicketPriority;
  severity: Severity;
  impact: Impact;
  
  // Status workflow
  status: TicketStatus;
  resolution_status?: string;
  resolution_summary?: string;
  
  // Environment and context
  browser_info: Record<string, any>;
  device_info: Record<string, any>;
  user_agent?: string;
  page_url?: string;
  session_info: Record<string, any>;
  
  // Reproduction details
  steps_to_reproduce: ReproductionStep[];
  reproducibility?: Reproducibility;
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
  
  // Customer satisfaction
  satisfaction_score?: number; // 1-5
  feedback?: string;
  follow_up_required: boolean;
  
  // Attachments and links
  attachments: AttachmentInfo[];
  related_tickets: string[];
  linked_test_cases: string[];
  knowledge_base_articles: string[];
  
  // Tags and classification
  tags: string[];
  custom_fields: Record<string, any>;
  
  // AI analysis
  ai_suggested_category?: string;
  ai_suggested_priority?: TicketPriority;
  ai_suggested_assignment?: string;
  similar_tickets: string[];
  
  created_at: string;
  updated_at: string;
}

export interface ReproductionStep {
  step: number;
  action: string;
  expected?: string;
  actual?: string;
}

export interface AttachmentInfo {
  id: string;
  filename: string;
  size: number;
  type: string;
  url: string;
  uploaded_at: string;
  uploaded_by?: string;
}

export type TicketPriority = 'low' | 'medium' | 'high' | 'critical' | 'urgent';
export type Impact = 'low' | 'medium' | 'high' | 'enterprise';
export type Reproducibility = 'always' | 'sometimes' | 'rarely' | 'unable';

export type TicketStatus = 
  | 'open' 
  | 'acknowledged' 
  | 'in_progress' 
  | 'pending_user' 
  | 'pending_vendor' 
  | 'resolved' 
  | 'closed' 
  | 'cancelled' 
  | 'reopened';

export interface TicketComment {
  id: string;
  ticket_id: string;
  author_id?: string;
  
  // Comment details
  content: string;
  comment_type: CommentType;
  is_internal: boolean;
  
  // Attachments
  attachments: AttachmentInfo[];
  
  created_at: string;
  updated_at: string;
}

export type CommentType = 
  | 'comment' 
  | 'status_change' 
  | 'assignment' 
  | 'resolution' 
  | 'escalation';

export interface TicketActivityLog {
  id: string;
  ticket_id: string;
  
  // Activity details
  actor_id?: string;
  action_type: string;
  
  // Change tracking
  field_name?: string;
  old_value?: string;
  new_value?: string;
  
  // Additional context
  description?: string;
  system_generated: boolean;
  
  // Metadata
  ip_address?: string;
  user_agent?: string;
  
  created_at: string;
}

// ===============================================
// AI ANALYSIS & INTELLIGENCE TYPES
// ===============================================

export interface IssueAnalysis {
  id: string;
  
  // Reference (can be test execution or support ticket)
  reference_type: 'test_execution' | 'support_ticket';
  reference_id: string;
  
  // AI Analysis results
  root_cause_analysis: RootCauseAnalysis;
  suggested_solutions: SuggestedSolution[];
  confidence_score: number;
  analysis_model?: string;
  
  // Pattern detection
  similar_issues: string[];
  issue_patterns: IssuePattern;
  frequency_data: FrequencyData;
  
  // Performance impact
  performance_impact: PerformanceImpact;
  user_impact_score: number; // 1-10
  
  // Status
  analysis_status: AnalysisStatus;
  
  created_at: string;
  updated_at: string;
}

export interface RootCauseAnalysis {
  primary_cause: string;
  contributing_factors: string[];
  category: string;
  technical_details?: string;
  affected_components: string[];
}

export interface SuggestedSolution {
  solution_id: string;
  title: string;
  description: string;
  effort_estimate: 'low' | 'medium' | 'high';
  confidence: number;
  implementation_steps: string[];
  risks?: string[];
}

export interface IssuePattern {
  pattern_type: string;
  pattern_data: Record<string, any>;
  occurrences: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

export interface FrequencyData {
  total_occurrences: number;
  time_pattern: TimePattern;
  user_pattern: UserPattern;
  environment_pattern: EnvironmentPattern;
}

export interface TimePattern {
  daily_distribution: Record<string, number>;
  weekly_distribution: Record<string, number>;
  monthly_distribution: Record<string, number>;
}

export interface UserPattern {
  affected_user_types: string[];
  geographic_distribution: Record<string, number>;
  device_distribution: Record<string, number>;
}

export interface EnvironmentPattern {
  browser_distribution: Record<string, number>;
  os_distribution: Record<string, number>;
  version_distribution: Record<string, number>;
}

export interface PerformanceImpact {
  response_time_impact: number;
  throughput_impact: number;
  error_rate_impact: number;
  user_experience_score: number;
}

export type AnalysisStatus = 'pending' | 'analyzing' | 'completed' | 'failed';

export interface IssuePatternAnalysis {
  id: string;
  
  // Pattern identification
  pattern_name: string;
  pattern_type: string;
  confidence_score: number;
  
  // Pattern data
  pattern_signature: Record<string, any>;
  affected_components: string[];
  trigger_conditions: string[];
  
  // Frequency and impact
  occurrence_count: number;
  first_detected_at: string;
  last_detected_at: string;
  
  // Related issues
  related_tickets: string[];
  related_test_failures: string[];
  
  // Solution tracking
  suggested_solutions: SuggestedSolution[];
  implemented_fixes: ImplementedFix[];
  prevention_measures: string[];
  
  // AI model info
  analysis_model?: string;
  model_version?: string;
  
  created_at: string;
  updated_at: string;
}

export interface ImplementedFix {
  fix_id: string;
  description: string;
  implemented_date: string;
  effectiveness_score?: number;
  follow_up_required: boolean;
}

// ===============================================
// QUALITY METRICS & ANALYTICS TYPES
// ===============================================

export interface QualityMetric {
  id: string;
  
  // Metric identification
  metric_name: string;
  metric_category: MetricCategory;
  
  // Time period
  measurement_date: string;
  measurement_period: MeasurementPeriod;
  
  // Metric values
  metric_value: number;
  target_value?: number;
  threshold_red?: number;
  threshold_yellow?: number;
  threshold_green?: number;
  
  // Context
  filters: Record<string, any>;
  dimensions: Record<string, any>;
  
  // Status
  status: MetricStatus;
  trend?: Trend;
  
  // Metadata
  calculated_by: string;
  
  created_at: string;
}

export type MetricCategory = 'testing' | 'defects' | 'performance' | 'satisfaction';
export type MeasurementPeriod = 'daily' | 'weekly' | 'monthly' | 'quarterly';
export type MetricStatus = 'red' | 'yellow' | 'green';
export type Trend = 'improving' | 'declining' | 'stable';

// ===============================================
// DASHBOARD & REPORTING TYPES
// ===============================================

export interface TestingDashboard {
  execution_summary: ExecutionSummary;
  quality_metrics: QualityMetric[];
  recent_failures: TestExecution[];
  test_coverage: TestCoverage;
  performance_trends: PerformanceTrend[];
  team_productivity: TeamProductivity[];
}

export interface ExecutionSummary {
  total_test_cases: number;
  executed_today: number;
  pass_rate: number;
  active_sessions: number;
  pending_reviews: number;
}

export interface TestCoverage {
  total_requirements: number;
  covered_requirements: number;
  coverage_percentage: number;
  uncovered_areas: string[];
}

export interface PerformanceTrend {
  date: string;
  tests_executed: number;
  pass_rate: number;
  avg_execution_time: number;
  defects_found: number;
}

export interface TeamProductivity {
  tester_id: string;
  tester_name: string;
  tests_executed: number;
  pass_rate: number;
  defects_found: number;
  avg_execution_time: number;
}

export interface SupportDashboard {
  ticket_summary: TicketSummary;
  sla_performance: SLAPerformance;
  customer_satisfaction: CustomerSatisfaction;
  team_workload: TeamWorkload[];
  trending_issues: TrendingIssue[];
}

export interface TicketSummary {
  total_open: number;
  opened_today: number;
  resolved_today: number;
  average_resolution_time: number;
  sla_breach_count: number;
}

export interface SLAPerformance {
  first_response_sla: number;
  resolution_sla: number;
  customer_satisfaction: number;
  escalation_rate: number;
}

export interface CustomerSatisfaction {
  average_score: number;
  total_responses: number;
  score_distribution: Record<string, number>;
  recent_feedback: string[];
}

export interface TeamWorkload {
  agent_id: string;
  agent_name: string;
  open_tickets: number;
  avg_resolution_time: number;
  customer_rating: number;
  workload_status: 'light' | 'normal' | 'heavy' | 'overloaded';
}

export interface TrendingIssue {
  issue_description: string;
  occurrence_count: number;
  trend_direction: 'up' | 'down' | 'stable';
  impact_level: Impact;
  suggested_action?: string;
}

// ===============================================
// API REQUEST & RESPONSE TYPES
// ===============================================

export interface CreateTestCaseRequest {
  title: string;
  description: string;
  category_id?: string;
  test_steps: TestStep[];
  expected_result: string;
  priority: Priority;
  test_type: TestType;
  browser_requirements?: string[];
  device_requirements?: DeviceType[];
}

export interface UpdateTestExecutionRequest {
  status: ExecutionStatus;
  actual_result?: string;
  failure_reason?: string;
  steps_completed?: number;
  screenshots?: string[];
  notes?: string;
  severity?: Severity;
}

export interface CreateSupportTicketRequest {
  title: string;
  description: string;
  category_id?: string;
  priority: TicketPriority;
  browser_info?: Record<string, any>;
  device_info?: Record<string, any>;
  steps_to_reproduce?: ReproductionStep[];
  attachments?: File[];
}

export interface CreateTicketCommentRequest {
  ticket_id: string;
  content: string;
  comment_type?: CommentType;
  is_internal?: boolean;
  attachments?: File[];
}

// ===============================================
// FILTER & SEARCH TYPES
// ===============================================

export interface TestCaseFilters {
  category_ids?: string[];
  priorities?: Priority[];
  test_types?: TestType[];
  status?: 'active' | 'inactive';
  created_after?: string;
  created_before?: string;
  search_query?: string;
}

export interface TestExecutionFilters {
  test_case_ids?: string[];
  statuses?: ExecutionStatus[];
  executed_by?: string[];
  execution_date_from?: string;
  execution_date_to?: string;
  browsers?: string[];
  devices?: string[];
}

export interface SupportTicketFilters {
  category_ids?: string[];
  statuses?: TicketStatus[];
  priorities?: TicketPriority[];
  assigned_to?: string[];
  reported_by?: string[];
  created_after?: string;
  created_before?: string;
  tags?: string[];
  search_query?: string;
}

// ===============================================
// UTILITY TYPES
// ===============================================

export interface PaginationParams {
  page: number;
  per_page: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    per_page: number;
    total_count: number;
    total_pages: number;
    has_next: boolean;
    has_previous: boolean;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  metadata?: Record<string, any>;
}

// ===============================================
// USER & PERMISSION TYPES
// ===============================================

export interface TestingUser {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  permissions: Permission[];
  team?: string;
  active: boolean;
}

export type UserRole = 'admin' | 'test_manager' | 'tester' | 'support_agent' | 'developer' | 'user';

export type Permission = 
  | 'test_cases.create'
  | 'test_cases.edit'
  | 'test_cases.delete'
  | 'test_cases.execute'
  | 'test_executions.create'
  | 'test_executions.edit'
  | 'test_executions.view_all'
  | 'tickets.create'
  | 'tickets.assign'
  | 'tickets.resolve'
  | 'tickets.view_all'
  | 'analytics.view'
  | 'admin.manage_users'
  | 'admin.system_config';

export interface UserPermissions {
  can_create_test_cases: boolean;
  can_edit_test_cases: boolean;
  can_delete_test_cases: boolean;
  can_execute_tests: boolean;
  can_view_all_executions: boolean;
  can_create_tickets: boolean;
  can_assign_tickets: boolean;
  can_resolve_tickets: boolean;
  can_view_all_tickets: boolean;
  can_view_analytics: boolean;
  can_manage_users: boolean;
  can_configure_system: boolean;
}