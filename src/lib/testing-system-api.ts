/**
 * Testing System API Service Layer
 * Comprehensive API client for manual testing and ticketing system
 */

import { supabase } from './supabase';
import { 
  ManualTestCase, 
  TestExecution, 
  SupportTicket, 
  TestPlan,
  TestExecutionSession,
  TicketComment,
  IssueAnalysis,
  QualityMetric,
  TestCaseFilters,
  TestExecutionFilters,
  SupportTicketFilters,
  PaginationParams,
  PaginatedResponse,
  ApiResponse,
  CreateTestCaseRequest,
  UpdateTestExecutionRequest,
  CreateSupportTicketRequest,
  CreateTicketCommentRequest,
  TestCategory,
  SupportCategory
} from '../types/testing-system';

// ===============================================
// TEST MANAGEMENT API
// ===============================================

export class TestManagementAPI {
  // Test Plans
  static async getTestPlans(filters?: { status?: string }) {
    let query = supabase
      .from('test_plans')
      .select(`
        *,
        created_by_user:created_by(id, email),
        approved_by_user:approved_by(id, email)
      `)
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    const { data, error } = await query;
    return { data, error };
  }

  static async createTestPlan(planData: Partial<TestPlan>) {
    const { data, error } = await supabase
      .from('test_plans')
      .insert(planData)
      .select()
      .single();
    
    return { data, error };
  }

  static async updateTestPlan(id: string, updates: Partial<TestPlan>) {
    const { data, error } = await supabase
      .from('test_plans')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    return { data, error };
  }

  // Test Categories
  static async getTestCategories() {
    const { data, error } = await supabase
      .from('test_categories')
      .select('*')
      .order('name');

    return { data, error };
  }

  static async createTestCategory(category: Omit<TestCategory, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('test_categories')
      .insert(category)
      .select()
      .single();
    
    return { data, error };
  }

  // Test Cases
  static async getTestCases(
    filters?: TestCaseFilters, 
    pagination?: PaginationParams
  ): Promise<PaginatedResponse<ManualTestCase>> {
    let query = supabase
      .from('manual_test_cases')
      .select(`
        *,
        category:category_id(id, name, color),
        test_plan:test_plan_id(id, name, status),
        created_by_user:created_by(id, email),
        last_modified_by_user:last_modified_by(id, email)
      `, { count: 'exact' });

    // Apply filters
    if (filters?.category_ids?.length) {
      query = query.in('category_id', filters.category_ids);
    }
    
    if (filters?.priorities?.length) {
      query = query.in('priority', filters.priorities);
    }
    
    if (filters?.test_types?.length) {
      query = query.in('test_type', filters.test_types);
    }
    
    if (filters?.status === 'active') {
      query = query.eq('is_active', true);
    } else if (filters?.status === 'inactive') {
      query = query.eq('is_active', false);
    }
    
    if (filters?.search_query) {
      query = query.or(`title.ilike.%${filters.search_query}%,description.ilike.%${filters.search_query}%`);
    }

    // Apply pagination
    const page = pagination?.page || 1;
    const perPage = pagination?.per_page || 25;
    const from = (page - 1) * perPage;
    const to = from + perPage - 1;

    query = query.range(from, to);

    // Apply sorting
    const sortBy = pagination?.sort_by || 'created_at';
    const sortOrder = pagination?.sort_order || 'desc';
    query = query.order(sortBy, { ascending: sortOrder === 'asc' });

    const { data, error, count } = await query;

    if (error) {
      throw new Error(`Failed to fetch test cases: ${error.message}`);
    }

    return {
      data: data || [],
      pagination: {
        page,
        per_page: perPage,
        total_count: count || 0,
        total_pages: Math.ceil((count || 0) / perPage),
        has_next: to < (count || 0) - 1,
        has_previous: page > 1
      }
    };
  }

  static async getTestCase(id: string) {
    const { data, error } = await supabase
      .from('manual_test_cases')
      .select(`
        *,
        category:category_id(id, name, color),
        test_plan:test_plan_id(id, name, status),
        created_by_user:created_by(id, email),
        last_modified_by_user:last_modified_by(id, email),
        executions:test_executions(id, status, created_at, executed_by)
      `)
      .eq('id', id)
      .single();

    return { data, error };
  }

  static async createTestCase(testCase: CreateTestCaseRequest) {
    const { data, error } = await supabase
      .from('manual_test_cases')
      .insert({
        ...testCase,
        created_by: (await supabase.auth.getUser()).data.user?.id
      })
      .select(`
        *,
        category:category_id(id, name, color)
      `)
      .single();

    return { data, error };
  }

  static async updateTestCase(id: string, updates: Partial<ManualTestCase>) {
    const { data, error } = await supabase
      .from('manual_test_cases')
      .update({
        ...updates,
        last_modified_by: (await supabase.auth.getUser()).data.user?.id
      })
      .eq('id', id)
      .select()
      .single();

    return { data, error };
  }

  static async deleteTestCase(id: string) {
    const { data, error } = await supabase
      .from('manual_test_cases')
      .update({ is_active: false })
      .eq('id', id)
      .select()
      .single();

    return { data, error };
  }

  // Test Execution Sessions
  static async getTestExecutionSessions(filters?: { test_plan_id?: string; status?: string }) {
    let query = supabase
      .from('test_execution_sessions')
      .select(`
        *,
        test_plan:test_plan_id(id, name),
        executed_by_user:executed_by(id, email)
      `)
      .order('created_at', { ascending: false });

    if (filters?.test_plan_id) {
      query = query.eq('test_plan_id', filters.test_plan_id);
    }
    
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    const { data, error } = await query;
    return { data, error };
  }

  static async createTestExecutionSession(sessionData: Partial<TestExecutionSession>) {
    const { data, error } = await supabase
      .from('test_execution_sessions')
      .insert({
        ...sessionData,
        executed_by: (await supabase.auth.getUser()).data.user?.id
      })
      .select()
      .single();

    return { data, error };
  }

  static async updateTestExecutionSession(id: string, updates: Partial<TestExecutionSession>) {
    const { data, error } = await supabase
      .from('test_execution_sessions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    return { data, error };
  }

  // Test Executions
  static async getTestExecutions(
    filters?: TestExecutionFilters,
    pagination?: PaginationParams
  ): Promise<PaginatedResponse<TestExecution>> {
    let query = supabase
      .from('test_executions')
      .select(`
        *,
        test_case:test_case_id(id, test_case_id, title, category_id),
        session:session_id(id, session_name),
        executed_by_user:executed_by(id, email),
        reviewed_by_user:reviewed_by(id, email)
      `, { count: 'exact' });

    // Apply filters
    if (filters?.test_case_ids?.length) {
      query = query.in('test_case_id', filters.test_case_ids);
    }
    
    if (filters?.statuses?.length) {
      query = query.in('status', filters.statuses);
    }
    
    if (filters?.executed_by?.length) {
      query = query.in('executed_by', filters.executed_by);
    }
    
    if (filters?.execution_date_from) {
      query = query.gte('created_at', filters.execution_date_from);
    }
    
    if (filters?.execution_date_to) {
      query = query.lte('created_at', filters.execution_date_to);
    }

    // Apply pagination
    const page = pagination?.page || 1;
    const perPage = pagination?.per_page || 25;
    const from = (page - 1) * perPage;
    const to = from + perPage - 1;

    query = query.range(from, to);

    // Apply sorting
    const sortBy = pagination?.sort_by || 'created_at';
    const sortOrder = pagination?.sort_order || 'desc';
    query = query.order(sortBy, { ascending: sortOrder === 'asc' });

    const { data, error, count } = await query;

    if (error) {
      throw new Error(`Failed to fetch test executions: ${error.message}`);
    }

    return {
      data: data || [],
      pagination: {
        page,
        per_page: perPage,
        total_count: count || 0,
        total_pages: Math.ceil((count || 0) / perPage),
        has_next: to < (count || 0) - 1,
        has_previous: page > 1
      }
    };
  }

  static async createTestExecution(execution: Partial<TestExecution>) {
    // Auto-detect browser and device info from user agent
    const userAgent = navigator.userAgent;
    const executionData = {
      ...execution,
      executed_by: (await supabase.auth.getUser()).data.user?.id,
      user_agent: userAgent,
      browser_name: this.detectBrowser(userAgent),
      os_name: this.detectOS(userAgent),
      device_type: this.detectDeviceType(userAgent),
      screen_resolution: `${screen.width}x${screen.height}`
    };

    const { data, error } = await supabase
      .from('test_executions')
      .insert(executionData)
      .select(`
        *,
        test_case:test_case_id(id, test_case_id, title)
      `)
      .single();

    return { data, error };
  }

  static async updateTestExecution(id: string, updates: UpdateTestExecutionRequest) {
    const { data, error } = await supabase
      .from('test_executions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    return { data, error };
  }

  // Utility functions for browser/device detection
  private static detectBrowser(userAgent: string): string {
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    return 'Unknown';
  }

  private static detectOS(userAgent: string): string {
    if (userAgent.includes('Windows')) return 'Windows';
    if (userAgent.includes('Mac')) return 'macOS';
    if (userAgent.includes('Linux')) return 'Linux';
    if (userAgent.includes('Android')) return 'Android';
    if (userAgent.includes('iOS')) return 'iOS';
    return 'Unknown';
  }

  private static detectDeviceType(userAgent: string): string {
    if (userAgent.includes('Mobile')) return 'mobile';
    if (userAgent.includes('Tablet')) return 'tablet';
    return 'desktop';
  }
}

// ===============================================
// SUPPORT TICKETING API
// ===============================================

export class SupportTicketingAPI {
  // Support Categories
  static async getSupportCategories() {
    const { data, error } = await supabase
      .from('support_categories')
      .select('*')
      .order('name');

    return { data, error };
  }

  static async createSupportCategory(category: Omit<SupportCategory, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('support_categories')
      .insert(category)
      .select()
      .single();
    
    return { data, error };
  }

  // Support Tickets
  static async getTickets(
    filters?: SupportTicketFilters,
    pagination?: PaginationParams
  ): Promise<PaginatedResponse<SupportTicket>> {
    let query = supabase
      .from('support_tickets')
      .select(`
        *,
        category:category_id(id, name, color, sla_hours),
        reported_by_user:reported_by(id, email),
        assigned_to_user:assigned_to(id, email),
        escalated_to_user:escalated_to(id, email)
      `, { count: 'exact' });

    // Apply filters
    if (filters?.category_ids?.length) {
      query = query.in('category_id', filters.category_ids);
    }
    
    if (filters?.statuses?.length) {
      query = query.in('status', filters.statuses);
    }
    
    if (filters?.priorities?.length) {
      query = query.in('priority', filters.priorities);
    }
    
    if (filters?.assigned_to?.length) {
      query = query.in('assigned_to', filters.assigned_to);
    }
    
    if (filters?.search_query) {
      query = query.or(`title.ilike.%${filters.search_query}%,description.ilike.%${filters.search_query}%,ticket_number.ilike.%${filters.search_query}%`);
    }

    // Apply pagination and sorting
    const page = pagination?.page || 1;
    const perPage = pagination?.per_page || 25;
    const from = (page - 1) * perPage;
    const to = from + perPage - 1;

    query = query.range(from, to);

    const sortBy = pagination?.sort_by || 'created_at';
    const sortOrder = pagination?.sort_order || 'desc';
    query = query.order(sortBy, { ascending: sortOrder === 'asc' });

    const { data, error, count } = await query;

    if (error) {
      throw new Error(`Failed to fetch tickets: ${error.message}`);
    }

    return {
      data: data || [],
      pagination: {
        page,
        per_page: perPage,
        total_count: count || 0,
        total_pages: Math.ceil((count || 0) / perPage),
        has_next: to < (count || 0) - 1,
        has_previous: page > 1
      }
    };
  }

  static async getTicket(id: string) {
    const { data, error } = await supabase
      .from('support_tickets')
      .select(`
        *,
        category:category_id(id, name, color, sla_hours),
        reported_by_user:reported_by(id, email),
        assigned_to_user:assigned_to(id, email),
        escalated_to_user:escalated_to(id, email),
        comments:ticket_comments(
          id, content, comment_type, is_internal, created_at,
          author:author_id(id, email)
        ),
        activity_log:ticket_activity_log(
          id, action_type, description, created_at,
          actor:actor_id(id, email)
        )
      `)
      .eq('id', id)
      .single();

    return { data, error };
  }

  static async createTicket(ticket: CreateSupportTicketRequest) {
    // Auto-detect browser and device info
    const userAgent = navigator.userAgent;
    const ticketData = {
      ...ticket,
      reported_by: (await supabase.auth.getUser()).data.user?.id,
      browser_info: {
        user_agent: userAgent,
        browser: TestManagementAPI['detectBrowser'](userAgent),
        os: TestManagementAPI['detectOS'](userAgent)
      },
      device_info: {
        type: TestManagementAPI['detectDeviceType'](userAgent),
        screen_resolution: `${screen.width}x${screen.height}`
      },
      page_url: window.location.href
    };

    const { data, error } = await supabase
      .from('support_tickets')
      .insert(ticketData)
      .select(`
        *,
        category:category_id(id, name, color)
      `)
      .single();

    return { data, error };
  }

  static async updateTicket(id: string, updates: Partial<SupportTicket>) {
    const { data, error } = await supabase
      .from('support_tickets')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    return { data, error };
  }

  // Ticket Comments
  static async getTicketComments(ticketId: string) {
    const { data, error } = await supabase
      .from('ticket_comments')
      .select(`
        *,
        author:author_id(id, email)
      `)
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: true });

    return { data, error };
  }

  static async createTicketComment(comment: CreateTicketCommentRequest) {
    const { data, error } = await supabase
      .from('ticket_comments')
      .insert({
        ...comment,
        author_id: (await supabase.auth.getUser()).data.user?.id
      })
      .select(`
        *,
        author:author_id(id, email)
      `)
      .single();

    return { data, error };
  }

  // Ticket Activity Log
  static async getTicketActivityLog(ticketId: string) {
    const { data, error } = await supabase
      .from('ticket_activity_log')
      .select(`
        *,
        actor:actor_id(id, email)
      `)
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: false });

    return { data, error };
  }
}

// ===============================================
// AI ANALYTICS API
// ===============================================

export class AnalyticsAPI {
  // Issue Analysis
  static async getIssueAnalysis(referenceType: 'test_execution' | 'support_ticket', referenceId: string) {
    const { data, error } = await supabase
      .from('issue_analysis')
      .select('*')
      .eq('reference_type', referenceType)
      .eq('reference_id', referenceId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    return { data, error };
  }

  static async createIssueAnalysis(analysis: Partial<IssueAnalysis>) {
    const { data, error } = await supabase
      .from('issue_analysis')
      .insert(analysis)
      .select()
      .single();

    return { data, error };
  }

  // Quality Metrics
  static async getQualityMetrics(category?: string, period?: string) {
    let query = supabase
      .from('quality_metrics')
      .select('*')
      .order('measurement_date', { ascending: false });

    if (category) {
      query = query.eq('metric_category', category);
    }

    if (period) {
      query = query.eq('measurement_period', period);
    }

    const { data, error } = await query;
    return { data, error };
  }

  static async createQualityMetric(metric: Omit<QualityMetric, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('quality_metrics')
      .insert(metric)
      .select()
      .single();

    return { data, error };
  }

  // Dashboard Statistics
  static async getTestingDashboardStats() {
    try {
      // Get execution summary
      const { data: executions } = await supabase
        .from('test_executions')
        .select('status, created_at')
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

      const executedToday = executions?.length || 0;
      const passed = executions?.filter(e => e.status === 'passed').length || 0;
      const passRate = executedToday > 0 ? (passed / executedToday) * 100 : 0;

      // Get active sessions
      const { data: activeSessions } = await supabase
        .from('test_execution_sessions')
        .select('id')
        .in('status', ['in_progress', 'planned']);

      // Get pending reviews
      const { data: pendingReviews } = await supabase
        .from('test_executions')
        .select('id')
        .is('reviewed_by', null)
        .in('status', ['passed', 'failed']);

      // Get total test cases
      const { data: totalCases } = await supabase
        .from('manual_test_cases')
        .select('id')
        .eq('is_active', true);

      return {
        data: {
          execution_summary: {
            total_test_cases: totalCases?.length || 0,
            executed_today: executedToday,
            pass_rate: Math.round(passRate),
            active_sessions: activeSessions?.length || 0,
            pending_reviews: pendingReviews?.length || 0
          }
        },
        error: null
      };
    } catch (error) {
      return { data: null, error };
    }
  }

  static async getSupportDashboardStats() {
    try {
      const today = new Date().toISOString().split('T')[0];

      // Get ticket summary
      const { data: openTickets } = await supabase
        .from('support_tickets')
        .select('status, created_at, resolved_at, sla_breach')
        .neq('status', 'closed');

      const { data: todayTickets } = await supabase
        .from('support_tickets')
        .select('status, created_at, resolved_at')
        .gte('created_at', today);

      const openedToday = todayTickets?.filter(t => t.created_at >= today).length || 0;
      const resolvedToday = todayTickets?.filter(t => t.resolved_at && t.resolved_at >= today).length || 0;
      const slaBreach = openTickets?.filter(t => t.sla_breach).length || 0;

      return {
        data: {
          ticket_summary: {
            total_open: openTickets?.length || 0,
            opened_today: openedToday,
            resolved_today: resolvedToday,
            average_resolution_time: 0, // TODO: Calculate from historical data
            sla_breach_count: slaBreach
          }
        },
        error: null
      };
    } catch (error) {
      return { data: null, error };
    }
  }

  // Pattern Analysis
  static async getIssuePatterns(limit = 10) {
    const { data, error } = await supabase
      .from('issue_pattern_analysis')
      .select('*')
      .order('occurrence_count', { ascending: false })
      .limit(limit);

    return { data, error };
  }
}

// ===============================================
// FILE UPLOAD API
// ===============================================

export class FileUploadAPI {
  static async uploadTestEvidence(
    file: File, 
    testExecutionId: string, 
    type: 'screenshot' | 'video' | 'log'
  ) {
    const fileName = `${testExecutionId}/${type}s/${Date.now()}-${file.name}`;
    
    const { data, error } = await supabase.storage
      .from('test-evidence')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      return { data: null, error };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('test-evidence')
      .getPublicUrl(fileName);

    return { data: { path: fileName, url: urlData.publicUrl }, error: null };
  }

  static async uploadTicketAttachment(file: File, ticketId: string) {
    const fileName = `${ticketId}/attachments/${Date.now()}-${file.name}`;
    
    const { data, error } = await supabase.storage
      .from('ticket-attachments')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      return { data: null, error };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('ticket-attachments')
      .getPublicUrl(fileName);

    return { 
      data: { 
        path: fileName, 
        url: urlData.publicUrl,
        filename: file.name,
        size: file.size,
        type: file.type
      }, 
      error: null 
    };
  }
}

// ===============================================
// REAL-TIME SUBSCRIPTIONS
// ===============================================

export class RealtimeAPI {
  static subscribeToTestExecutions(callback: (payload: any) => void) {
    return supabase
      .channel('test_executions_changes')
      .on('postgres_changes', 
          { event: '*', schema: 'public', table: 'test_executions' }, 
          callback)
      .subscribe();
  }

  static subscribeToTicketUpdates(ticketId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`ticket_${ticketId}_updates`)
      .on('postgres_changes', 
          { 
            event: '*', 
            schema: 'public', 
            table: 'support_tickets',
            filter: `id=eq.${ticketId}`
          }, 
          callback)
      .subscribe();
  }

  static subscribeToTicketComments(ticketId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`ticket_${ticketId}_comments`)
      .on('postgres_changes', 
          { 
            event: 'INSERT', 
            schema: 'public', 
            table: 'ticket_comments',
            filter: `ticket_id=eq.${ticketId}`
          }, 
          callback)
      .subscribe();
  }
}

// ===============================================
// EXPORT ALL APIS
// ===============================================

export const TestingSystemAPI = {
  TestManagement: TestManagementAPI,
  SupportTicketing: SupportTicketingAPI,
  Analytics: AnalyticsAPI,
  FileUpload: FileUploadAPI,
  Realtime: RealtimeAPI
};

export default TestingSystemAPI;