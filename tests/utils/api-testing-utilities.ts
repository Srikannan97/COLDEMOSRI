/**
 * API Testing Utilities for HeartConnect
 * 
 * Comprehensive utilities for testing API endpoints, database operations,
 * and real-time functionality across all test types.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { performance } from 'perf_hooks';

// Configuration
export const API_CONFIG = {
  SUPABASE_URL: process.env.VITE_SUPABASE_URL || 'https://jfjxamnnmsleiozzuccj.supabase.co',
  SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4',
  SUPABASE_SERVICE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w',
  DEFAULT_TIMEOUT: 30000,
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000
};

// Performance metrics interface
export interface APIMetrics {
  endpoint: string;
  method: string;
  duration: number;
  success: boolean;
  statusCode?: number;
  error?: string;
  timestamp: Date;
  retryCount: number;
}

// Test data interfaces
export interface TestUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  profile?: any;
}

export interface TestCouple {
  id: string;
  partner1Id: string;
  partner2Id: string;
  pairCode: string;
  status: string;
}

export interface TestAssessment {
  id: string;
  userId: string;
  type: string;
  responses: any[];
  completedAt: string;
}

/**
 * API Client Manager
 * Handles Supabase client creation and configuration
 */
export class APIClientManager {
  private static instance: APIClientManager;
  private anonClient: SupabaseClient | null = null;
  private adminClient: SupabaseClient | null = null;

  static getInstance(): APIClientManager {
    if (!APIClientManager.instance) {
      APIClientManager.instance = new APIClientManager();
    }
    return APIClientManager.instance;
  }

  getAnonClient(): SupabaseClient {
    if (!this.anonClient) {
      this.anonClient = createClient(
        API_CONFIG.SUPABASE_URL,
        API_CONFIG.SUPABASE_ANON_KEY,
        {
          db: { schema: 'public' },
          auth: { persistSession: false }
        }
      );
    }
    return this.anonClient;
  }

  getAdminClient(): SupabaseClient {
    if (!this.adminClient) {
      this.adminClient = createClient(
        API_CONFIG.SUPABASE_URL,
        API_CONFIG.SUPABASE_SERVICE_KEY,
        {
          db: { schema: 'public' },
          auth: { persistSession: false }
        }
      );
    }
    return this.adminClient;
  }

  async testConnection(): Promise<boolean> {
    try {
      const { data, error } = await this.getAnonClient()
        .from('user_profiles')
        .select('count', { count: 'exact', head: true });
      
      return !error;
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }
}

/**
 * Performance Monitor
 * Tracks API call performance and generates metrics
 */
export class APIPerformanceMonitor {
  private metrics: APIMetrics[] = [];

  async measureAPICall<T>(
    endpoint: string,
    method: string,
    apiCall: () => Promise<T>,
    retryCount = 0
  ): Promise<T> {
    const startTime = performance.now();
    const timestamp = new Date();

    try {
      const result = await apiCall();
      const duration = performance.now() - startTime;

      this.metrics.push({
        endpoint,
        method,
        duration,
        success: true,
        timestamp,
        retryCount
      });

      console.log(`✅ API Call: ${method} ${endpoint} - ${duration.toFixed(2)}ms`);
      return result;
    } catch (error) {
      const duration = performance.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : String(error);

      this.metrics.push({
        endpoint,
        method,
        duration,
        success: false,
        error: errorMessage,
        timestamp,
        retryCount
      });

      console.error(`❌ API Call Failed: ${method} ${endpoint} - ${duration.toFixed(2)}ms - ${errorMessage}`);
      throw error;
    }
  }

  async measureAPICallWithRetry<T>(
    endpoint: string,
    method: string,
    apiCall: () => Promise<T>,
    maxRetries = API_CONFIG.MAX_RETRIES
  ): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await this.measureAPICall(endpoint, method, apiCall, attempt);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        
        if (attempt < maxRetries) {
          const delay = API_CONFIG.RETRY_DELAY * Math.pow(2, attempt); // Exponential backoff
          console.log(`🔄 Retrying ${method} ${endpoint} in ${delay}ms (attempt ${attempt + 1}/${maxRetries + 1})`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError;
  }

  getMetrics(): APIMetrics[] {
    return [...this.metrics];
  }

  getAverageResponseTime(endpoint?: string): number {
    const relevantMetrics = endpoint 
      ? this.metrics.filter(m => m.endpoint.includes(endpoint))
      : this.metrics;

    if (relevantMetrics.length === 0) return 0;

    const totalTime = relevantMetrics.reduce((sum, m) => sum + m.duration, 0);
    return totalTime / relevantMetrics.length;
  }

  getSuccessRate(endpoint?: string): number {
    const relevantMetrics = endpoint 
      ? this.metrics.filter(m => m.endpoint.includes(endpoint))
      : this.metrics;

    if (relevantMetrics.length === 0) return 0;

    const successCount = relevantMetrics.filter(m => m.success).length;
    return (successCount / relevantMetrics.length) * 100;
  }

  getSlowestCalls(limit = 5): APIMetrics[] {
    return [...this.metrics]
      .sort((a, b) => b.duration - a.duration)
      .slice(0, limit);
  }

  getFailedCalls(): APIMetrics[] {
    return this.metrics.filter(m => !m.success);
  }

  reset(): void {
    this.metrics = [];
  }

  generateReport(): string {
    const totalCalls = this.metrics.length;
    const successfulCalls = this.metrics.filter(m => m.success).length;
    const avgResponseTime = this.getAverageResponseTime();
    const successRate = this.getSuccessRate();

    return `
📊 API Performance Report:
- Total API Calls: ${totalCalls}
- Successful: ${successfulCalls} (${successRate.toFixed(1)}%)
- Failed: ${totalCalls - successfulCalls} (${(100 - successRate).toFixed(1)}%)
- Average Response Time: ${avgResponseTime.toFixed(2)}ms
- Slowest Call: ${this.getSlowestCalls(1)[0]?.duration.toFixed(2) || 0}ms
    `.trim();
  }
}

/**
 * API Test Data Manager
 * Manages test data creation and cleanup
 */
export class APITestDataManager {
  private clientManager = APIClientManager.getInstance();
  private performanceMonitor = new APIPerformanceMonitor();
  private createdUsers: string[] = [];
  private createdCouples: string[] = [];
  private createdAssessments: string[] = [];

  async createTestUser(userData?: Partial<TestUser>): Promise<TestUser> {
    const client = this.clientManager.getAnonClient();
    const timestamp = Date.now();
    
    const defaultUserData = {
      email: `test-user-${timestamp}@heartconnect.test`,
      password: 'TestPassword123!',
      firstName: 'Test',
      lastName: 'User',
      ...userData
    };

    // Create auth user
    const authResult = await this.performanceMonitor.measureAPICallWithRetry(
      'auth.signUp',
      'POST',
      async () => {
        return await client.auth.signUp({
          email: defaultUserData.email,
          password: defaultUserData.password,
          options: {
            data: {
              firstName: defaultUserData.firstName,
              lastName: defaultUserData.lastName
            }
          }
        });
      }
    );

    if (authResult.error) {
      throw new Error(`Failed to create auth user: ${authResult.error.message}`);
    }

    const userId = authResult.data.user!.id;
    this.createdUsers.push(userId);

    // Create user profile
    const profileData = {
      id: userId,
      email: defaultUserData.email,
      first_name: defaultUserData.firstName,
      last_name: defaultUserData.lastName,
      role: 'couple_creator',
      created_at: new Date().toISOString()
    };

    const profileResult = await this.performanceMonitor.measureAPICallWithRetry(
      'user_profiles',
      'POST',
      async () => {
        return await this.clientManager.getAdminClient()
          .from('user_profiles')
          .upsert(profileData)
          .select()
          .single();
      }
    );

    if (profileResult.error) {
      console.warn(`Profile creation failed: ${profileResult.error.message}`);
    }

    return {
      id: userId,
      email: defaultUserData.email,
      firstName: defaultUserData.firstName,
      lastName: defaultUserData.lastName,
      role: 'couple_creator',
      profile: profileResult.data
    };
  }

  async createTestCouple(
    partner1Data?: Partial<TestUser>,
    partner2Data?: Partial<TestUser>
  ): Promise<TestCouple> {
    const partner1 = await this.createTestUser(partner1Data);
    const partner2 = await this.createTestUser(partner2Data);
    
    const pairCode = `TEST-${Date.now().toString().slice(-6)}`;
    
    const coupleData = {
      partner1_id: partner1.id,
      partner2_id: partner2.id,
      pair_code: pairCode,
      status: 'active',
      created_at: new Date().toISOString()
    };

    const coupleResult = await this.performanceMonitor.measureAPICallWithRetry(
      'couples',
      'POST',
      async () => {
        return await this.clientManager.getAdminClient()
          .from('couples')
          .insert(coupleData)
          .select()
          .single();
      }
    );

    if (coupleResult.error) {
      throw new Error(`Failed to create couple: ${coupleResult.error.message}`);
    }

    const coupleId = coupleResult.data.id;
    this.createdCouples.push(coupleId);

    return {
      id: coupleId,
      partner1Id: partner1.id,
      partner2Id: partner2.id,
      pairCode,
      status: 'active'
    };
  }

  async createTestAssessment(userId: string, assessmentType = 'big_five_personality'): Promise<TestAssessment> {
    const assessmentData = {
      user_id: userId,
      assessment_type: assessmentType,
      responses: [
        { question_id: 1, response: 4, importance: 5 },
        { question_id: 2, response: 3, importance: 4 },
        { question_id: 3, response: 5, importance: 5 },
        { question_id: 4, response: 2, importance: 3 },
        { question_id: 5, response: 4, importance: 4 }
      ],
      started_at: new Date(Date.now() - 1800000).toISOString(),
      completed_at: new Date().toISOString()
    };

    const assessmentResult = await this.performanceMonitor.measureAPICallWithRetry(
      'assessment_responses',
      'POST',
      async () => {
        return await this.clientManager.getAdminClient()
          .from('assessment_responses')
          .insert(assessmentData)
          .select()
          .single();
      }
    );

    if (assessmentResult.error) {
      throw new Error(`Failed to create assessment: ${assessmentResult.error.message}`);
    }

    const assessmentId = assessmentResult.data.id;
    this.createdAssessments.push(assessmentId);

    return {
      id: assessmentId,
      userId,
      type: assessmentType,
      responses: assessmentData.responses,
      completedAt: assessmentData.completed_at
    };
  }

  async cleanupTestData(): Promise<void> {
    console.log('🧹 Starting test data cleanup...');

    // Clean up assessments
    if (this.createdAssessments.length > 0) {
      await this.performanceMonitor.measureAPICall(
        'assessment_responses.cleanup',
        'DELETE',
        async () => {
          return await this.clientManager.getAdminClient()
            .from('assessment_responses')
            .delete()
            .in('id', this.createdAssessments);
        }
      );
      console.log(`✅ Cleaned up ${this.createdAssessments.length} assessments`);
    }

    // Clean up couples
    if (this.createdCouples.length > 0) {
      await this.performanceMonitor.measureAPICall(
        'couples.cleanup',
        'DELETE',
        async () => {
          return await this.clientManager.getAdminClient()
            .from('couples')
            .delete()
            .in('id', this.createdCouples);
        }
      );
      console.log(`✅ Cleaned up ${this.createdCouples.length} couples`);
    }

    // Clean up user profiles
    if (this.createdUsers.length > 0) {
      await this.performanceMonitor.measureAPICall(
        'user_profiles.cleanup',
        'DELETE',
        async () => {
          return await this.clientManager.getAdminClient()
            .from('user_profiles')
            .delete()
            .in('id', this.createdUsers);
        }
      );
      console.log(`✅ Cleaned up ${this.createdUsers.length} user profiles`);
    }

    // Clean up auth users
    for (const userId of this.createdUsers) {
      try {
        await this.clientManager.getAdminClient().auth.admin.deleteUser(userId);
        console.log(`✅ Cleaned up auth user: ${userId}`);
      } catch (error) {
        console.warn(`⚠️ Could not clean up auth user ${userId}: ${error}`);
      }
    }

    // Reset tracking arrays
    this.createdUsers = [];
    this.createdCouples = [];
    this.createdAssessments = [];

    console.log('✅ Test data cleanup completed');
  }

  getPerformanceMonitor(): APIPerformanceMonitor {
    return this.performanceMonitor;
  }
}

/**
 * Database Function Tester
 * Tests custom database functions and stored procedures
 */
export class DatabaseFunctionTester {
  private clientManager = APIClientManager.getInstance();
  private performanceMonitor = new APIPerformanceMonitor();

  async testFunction(functionName: string, params: Record<string, any> = {}): Promise<{
    success: boolean;
    data?: any;
    error?: string;
    duration: number;
  }> {
    const startTime = performance.now();

    try {
      const result = await this.performanceMonitor.measureAPICall(
        `rpc.${functionName}`,
        'RPC',
        async () => {
          return await this.clientManager.getAnonClient().rpc(functionName, params);
        }
      );

      return {
        success: !result.error,
        data: result.data,
        error: result.error?.message,
        duration: performance.now() - startTime
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        duration: performance.now() - startTime
      };
    }
  }

  async testAllAvailableFunctions(userId?: string): Promise<Record<string, any>> {
    const functions = [
      'calculate_profile_completeness',
      'calculate_relationship_readiness',
      'assess_relationship_readiness',
      'anonymize_user_data',
      'cleanup_anonymous_data',
      'export_user_data',
      'validate_privacy_compliance'
    ];

    const results: Record<string, any> = {};

    for (const functionName of functions) {
      const params = userId ? { user_id: userId } : {};
      const result = await this.testFunction(functionName, params);
      
      results[functionName] = {
        available: result.success,
        duration: result.duration,
        error: result.error
      };

      if (result.success) {
        console.log(`✅ ${functionName}: Available (${result.duration.toFixed(2)}ms)`);
      } else {
        console.log(`❌ ${functionName}: ${result.error}`);
      }
    }

    return results;
  }
}

/**
 * Real-time Testing Utilities
 */
export class RealtimeTestingUtilities {
  private clientManager = APIClientManager.getInstance();
  private activeChannels: any[] = [];

  async testRealtimeConnection(channelName: string): Promise<{
    connected: boolean;
    duration: number;
    error?: string;
  }> {
    const startTime = performance.now();

    return new Promise((resolve) => {
      const client = this.clientManager.getAnonClient();
      const channel = client.channel(channelName);

      const timeout = setTimeout(() => {
        resolve({
          connected: false,
          duration: performance.now() - startTime,
          error: 'Connection timeout'
        });
      }, 10000);

      channel.subscribe((status) => {
        clearTimeout(timeout);
        
        if (status === 'SUBSCRIBED') {
          this.activeChannels.push(channel);
          resolve({
            connected: true,
            duration: performance.now() - startTime
          });
        } else {
          resolve({
            connected: false,
            duration: performance.now() - startTime,
            error: `Connection failed with status: ${status}`
          });
        }
      });
    });
  }

  async cleanup(): Promise<void> {
    const client = this.clientManager.getAnonClient();
    
    for (const channel of this.activeChannels) {
      await client.removeChannel(channel);
    }
    
    this.activeChannels = [];
    console.log('✅ Real-time channels cleaned up');
  }
}

// Export singleton instances
export const apiClientManager = APIClientManager.getInstance();
export const apiTestDataManager = new APITestDataManager();
export const databaseFunctionTester = new DatabaseFunctionTester();
export const realtimeTestingUtilities = new RealtimeTestingUtilities();

// Utility functions for common testing scenarios
export const waitForAPICall = async (
  testFunction: () => Promise<void>,
  timeout = API_CONFIG.DEFAULT_TIMEOUT
): Promise<void> => {
  return Promise.race([
    testFunction(),
    new Promise<never>((_, reject) => 
      setTimeout(() => reject(new Error('API call timeout')), timeout)
    )
  ]);
};

export const retryAPICall = async <T>(
  apiCall: () => Promise<T>,
  maxRetries = API_CONFIG.MAX_RETRIES
): Promise<T> => {
  const performanceMonitor = new APIPerformanceMonitor();
  return performanceMonitor.measureAPICallWithRetry('generic', 'RETRY', apiCall, maxRetries);
};

export const generateTestReport = (
  performanceMonitor: APIPerformanceMonitor,
  testType = 'API Integration'
): void => {
  console.log(`\n📊 ${testType.toUpperCase()} TEST REPORT`);
  console.log('='.repeat(60));
  console.log(performanceMonitor.generateReport());
  
  const slowestCalls = performanceMonitor.getSlowestCalls();
  if (slowestCalls.length > 0) {
    console.log('\n🐌 Slowest API Calls:');
    slowestCalls.forEach((call, index) => {
      console.log(`  ${index + 1}. ${call.method} ${call.endpoint}: ${call.duration.toFixed(2)}ms`);
    });
  }

  const failedCalls = performanceMonitor.getFailedCalls();
  if (failedCalls.length > 0) {
    console.log('\n❌ Failed API Calls:');
    failedCalls.forEach(call => {
      console.log(`  ${call.method} ${call.endpoint}: ${call.error}`);
    });
  }
};