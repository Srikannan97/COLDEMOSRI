/**
 * Live Test Diagnostics and Cleanup System
 * 
 * Enhanced diagnostics and cleanup utilities specifically for live integration testing.
 * Provides detailed failure analysis, performance monitoring, and comprehensive cleanup.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const LIVE_SUPABASE_URL = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const LIVE_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4';
const LIVE_SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

interface TestMetrics {
  testName: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  status: 'running' | 'passed' | 'failed' | 'timeout';
  error?: any;
  performance?: {
    dbQueries: number;
    avgQueryTime: number;
    slowestQuery: { operation: string; duration: number };
    memoryUsage?: NodeJS.MemoryUsage;
  };
  dataCreated?: {
    users: string[];
    couples: string[];
    messages: string[];
    assessments: string[];
    other: { table: string; ids: string[] }[];
  };
}

interface DiagnosticReport {
  timestamp: string;
  testSuite: string;
  environment: {
    supabaseUrl: string;
    nodeVersion: string;
    platform: string;
  };
  summary: {
    totalTests: number;
    passed: number;
    failed: number;
    timeouts: number;
    totalDuration: number;
    avgTestDuration: number;
  };
  performance: {
    totalDbQueries: number;
    avgDbResponseTime: number;
    slowestOperations: Array<{ test: string; operation: string; duration: number }>;
    memoryPeaks: Array<{ test: string; heapUsed: number; heapTotal: number }>;
  };
  failures: Array<{
    testName: string;
    error: string;
    stack?: string;
    context: any;
    suggestedFixes: string[];
  }>;
  dataCleanup: {
    totalRecordsCreated: number;
    totalRecordsDeleted: number;
    orphanedRecords: Array<{ table: string; count: number; ids: string[] }>;
    cleanupDuration: number;
  };
  recommendations: string[];
}

export class LiveTestDiagnostics {
  private supabase: SupabaseClient;
  private supabaseAdmin: SupabaseClient;
  private testMetrics: Map<string, TestMetrics> = new Map();
  private globalStartTime: number;
  private createdRecords: Map<string, string[]> = new Map();
  private queryTimes: number[] = [];

  constructor() {
    this.supabase = createClient(LIVE_SUPABASE_URL, LIVE_SUPABASE_ANON_KEY);
    this.supabaseAdmin = createClient(LIVE_SUPABASE_URL, LIVE_SUPABASE_SERVICE_KEY);
    this.globalStartTime = Date.now();
    
    console.log('🔬 Live Test Diagnostics initialized');
    console.log(`📍 Environment: ${LIVE_SUPABASE_URL}`);
  }

  /**
   * Start monitoring a test
   */
  startTest(testName: string): void {
    const metrics: TestMetrics = {
      testName,
      startTime: Date.now(),
      status: 'running',
      dataCreated: {
        users: [],
        couples: [],
        messages: [],
        assessments: [],
        other: []
      }
    };

    this.testMetrics.set(testName, metrics);
    console.log(`📊 Monitoring started: ${testName}`);
  }

  /**
   * Record successful test completion
   */
  endTest(testName: string, additionalData?: any): void {
    const metrics = this.testMetrics.get(testName);
    if (metrics) {
      metrics.endTime = Date.now();
      metrics.duration = metrics.endTime - metrics.startTime;
      metrics.status = 'passed';
      
      if (additionalData) {
        metrics.dataCreated = { ...metrics.dataCreated, ...additionalData };
      }

      console.log(`✅ Test completed: ${testName} (${metrics.duration}ms)`);
    }
  }

  /**
   * Record test failure
   */
  failTest(testName: string, error: any, context?: any): void {
    const metrics = this.testMetrics.get(testName);
    if (metrics) {
      metrics.endTime = Date.now();
      metrics.duration = metrics.endTime - metrics.startTime;
      metrics.status = 'failed';
      metrics.error = {
        message: error.message || error,
        stack: error.stack,
        code: error.code,
        context
      };

      console.log(`❌ Test failed: ${testName} - ${error.message}`);
    }
  }

  /**
   * Record database operation timing
   */
  recordQuery(operation: string, duration: number): void {
    this.queryTimes.push(duration);
    
    if (duration > 1000) {
      console.warn(`🐌 Slow query detected: ${operation} (${duration}ms)`);
    }
  }

  /**
   * Track created test data
   */
  trackCreatedData(table: string, ids: string | string[]): void {
    const idsArray = Array.isArray(ids) ? ids : [ids];
    const existing = this.createdRecords.get(table) || [];
    this.createdRecords.set(table, [...existing, ...idsArray]);
    
    console.log(`📝 Tracked ${idsArray.length} records in ${table}`);
  }

  /**
   * Comprehensive test data cleanup
   */
  async performCleanup(): Promise<{
    success: boolean;
    details: any;
    orphanedRecords: any[];
    duration: number;
  }> {
    const startTime = Date.now();
    console.log('🧹 Starting comprehensive test data cleanup...');

    const cleanupResults: any = {
      deleted: {},
      errors: [],
      orphaned: []
    };

    try {
      // 1. Clean up test messages
      await this.cleanupTable('messages', 'content', 'Test message%');
      
      // 2. Clean up test assessments
      await this.cleanupTable('assessment_responses', 'responses', null, (record) => 
        record.responses && typeof record.responses === 'object'
      );

      // 3. Clean up test couples
      await this.cleanupTable('couples', 'pair_code', 'E2E_%');
      await this.cleanupTable('couples', 'pair_code', 'TEST_%');

      // 4. Clean up coach assignments
      await this.cleanupTable('coach_assignments', 'notes', '%Test assignment%');

      // 5. Clean up coaches
      await this.cleanupTable('coaches', 'email', '%@heartconnect.test');

      // 6. Clean up privacy settings for test users
      await this.cleanupTestPrivacySettings();

      // 7. Clean up user profiles
      await this.cleanupTable('user_profiles', 'email', '%@heartconnect.test');

      // 8. Clean up auth users (must be done with admin client)
      await this.cleanupTestAuthUsers();

      // 9. Check for orphaned records
      const orphanedRecords = await this.findOrphanedRecords();

      // 10. Clean up storage if needed
      await this.cleanupTestStorage();

      const duration = Date.now() - startTime;
      console.log(`✅ Cleanup completed in ${duration}ms`);

      return {
        success: true,
        details: cleanupResults,
        orphanedRecords,
        duration
      };

    } catch (error: any) {
      console.error('💥 Cleanup failed:', error);
      return {
        success: false,
        details: { error: error.message },
        orphanedRecords: [],
        duration: Date.now() - startTime
      };
    }
  }

  /**
   * Clean up specific table with conditions
   */
  private async cleanupTable(
    tableName: string, 
    column: string, 
    pattern: string | null,
    customFilter?: (record: any) => boolean
  ): Promise<void> {
    try {
      let query = this.supabaseAdmin.from(tableName);

      if (pattern) {
        if (pattern.includes('%')) {
          query = query.select('*').like(column, pattern);
        } else {
          query = query.select('*').eq(column, pattern);
        }
      } else {
        query = query.select('*');
      }

      const { data: records, error: selectError } = await query.limit(1000);

      if (selectError) {
        console.warn(`⚠️ Could not select from ${tableName}: ${selectError.message}`);
        return;
      }

      if (!records || records.length === 0) {
        console.log(`ℹ️ No records to clean in ${tableName}`);
        return;
      }

      let recordsToDelete = records;
      
      if (customFilter) {
        recordsToDelete = records.filter(customFilter);
      }

      if (recordsToDelete.length === 0) {
        console.log(`ℹ️ No matching records to clean in ${tableName}`);
        return;
      }

      // Delete in batches to avoid overwhelming the database
      const batchSize = 50;
      let totalDeleted = 0;

      for (let i = 0; i < recordsToDelete.length; i += batchSize) {
        const batch = recordsToDelete.slice(i, i + batchSize);
        const ids = batch.map(record => record.id);

        const { error: deleteError } = await this.supabaseAdmin
          .from(tableName)
          .delete()
          .in('id', ids);

        if (deleteError) {
          console.warn(`⚠️ Could not delete batch from ${tableName}: ${deleteError.message}`);
        } else {
          totalDeleted += batch.length;
        }
      }

      console.log(`✅ Cleaned ${totalDeleted} records from ${tableName}`);

    } catch (error: any) {
      console.warn(`⚠️ Error cleaning ${tableName}: ${error.message}`);
    }
  }

  /**
   * Clean up privacy settings for test users
   */
  private async cleanupTestPrivacySettings(): Promise<void> {
    try {
      // First get all test user IDs
      const { data: testUsers } = await this.supabaseAdmin
        .from('user_profiles')
        .select('id')
        .like('email', '%@heartconnect.test');

      if (testUsers && testUsers.length > 0) {
        const userIds = testUsers.map(user => user.id);
        
        const { error: deleteError } = await this.supabaseAdmin
          .from('privacy_settings')
          .delete()
          .in('user_id', userIds);

        if (!deleteError) {
          console.log(`✅ Cleaned privacy settings for ${userIds.length} test users`);
        }
      }
    } catch (error: any) {
      console.warn(`⚠️ Error cleaning privacy settings: ${error.message}`);
    }
  }

  /**
   * Clean up test auth users
   */
  private async cleanupTestAuthUsers(): Promise<void> {
    try {
      // Get all test users from profiles first
      const { data: testUsers } = await this.supabaseAdmin
        .from('user_profiles')
        .select('id, email')
        .like('email', '%@heartconnect.test');

      if (testUsers && testUsers.length > 0) {
        let deletedCount = 0;
        
        for (const user of testUsers) {
          try {
            const { error: deleteError } = await this.supabaseAdmin.auth.admin.deleteUser(user.id);
            
            if (!deleteError) {
              deletedCount++;
            } else {
              console.warn(`⚠️ Could not delete auth user ${user.email}: ${deleteError.message}`);
            }
          } catch (error: any) {
            console.warn(`⚠️ Error deleting auth user ${user.email}: ${error.message}`);
          }
        }

        console.log(`✅ Cleaned ${deletedCount} auth users`);
      }
    } catch (error: any) {
      console.warn(`⚠️ Error cleaning auth users: ${error.message}`);
    }
  }

  /**
   * Find orphaned records that should be cleaned up
   */
  private async findOrphanedRecords(): Promise<any[]> {
    const orphanedRecords: any[] = [];

    try {
      // Check for couples with missing partner references
      const { data: orphanedCouples } = await this.supabaseAdmin
        .from('couples')
        .select(`
          id,
          pair_code,
          partner1_id,
          partner2_id,
          partner1:user_profiles!couples_partner1_id_fkey(id),
          partner2:user_profiles!couples_partner2_id_fkey(id)
        `)
        .limit(100);

      if (orphanedCouples) {
        for (const couple of orphanedCouples) {
          if (couple.partner1_id && !couple.partner1) {
            orphanedRecords.push({
              table: 'couples',
              id: couple.id,
              issue: 'Missing partner1 reference',
              data: { partner1_id: couple.partner1_id }
            });
          }
          if (couple.partner2_id && !couple.partner2) {
            orphanedRecords.push({
              table: 'couples',
              id: couple.id,
              issue: 'Missing partner2 reference',
              data: { partner2_id: couple.partner2_id }
            });
          }
        }
      }

      // Check for messages with missing couple references
      const { data: orphanedMessages } = await this.supabaseAdmin
        .from('messages')
        .select(`
          id,
          couple_id,
          couples!messages_couple_id_fkey(id)
        `)
        .is('couples.id', null)
        .limit(50);

      if (orphanedMessages && orphanedMessages.length > 0) {
        orphanedRecords.push({
          table: 'messages',
          count: orphanedMessages.length,
          issue: 'Messages with missing couple references',
          ids: orphanedMessages.map(m => m.id)
        });
      }

      console.log(`🔍 Found ${orphanedRecords.length} orphaned record issues`);
      return orphanedRecords;

    } catch (error: any) {
      console.warn(`⚠️ Error checking for orphaned records: ${error.message}`);
      return [];
    }
  }

  /**
   * Clean up test storage buckets
   */
  private async cleanupTestStorage(): Promise<void> {
    try {
      const buckets = ['profile-images', 'spiritual-analysis', 'compatibility-documents'];
      
      for (const bucketName of buckets) {
        const { data: files } = await this.supabaseAdmin.storage
          .from(bucketName)
          .list('test-files', { limit: 100 });

        if (files && files.length > 0) {
          const testFiles = files
            .filter(file => file.name.includes('test') || file.name.includes('e2e'))
            .map(file => `test-files/${file.name}`);

          if (testFiles.length > 0) {
            const { error: deleteError } = await this.supabaseAdmin.storage
              .from(bucketName)
              .remove(testFiles);

            if (!deleteError) {
              console.log(`✅ Cleaned ${testFiles.length} test files from ${bucketName}`);
            }
          }
        }
      }
    } catch (error: any) {
      console.warn(`⚠️ Error cleaning storage: ${error.message}`);
    }
  }

  /**
   * Generate comprehensive diagnostic report
   */
  async generateReport(testSuite: string): Promise<DiagnosticReport> {
    const endTime = Date.now();
    const totalDuration = endTime - this.globalStartTime;

    // Calculate summary statistics
    const allMetrics = Array.from(this.testMetrics.values());
    const passed = allMetrics.filter(m => m.status === 'passed').length;
    const failed = allMetrics.filter(m => m.status === 'failed').length;
    const timeouts = allMetrics.filter(m => m.status === 'timeout').length;

    // Calculate performance metrics
    const totalQueries = this.queryTimes.length;
    const avgQueryTime = totalQueries > 0 
      ? this.queryTimes.reduce((sum, time) => sum + time, 0) / totalQueries 
      : 0;

    // Get slowest operations
    const slowestOperations = allMetrics
      .filter(m => m.performance?.slowestQuery)
      .map(m => ({
        test: m.testName,
        operation: m.performance!.slowestQuery.operation,
        duration: m.performance!.slowestQuery.duration
      }))
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 5);

    // Analyze failures and generate suggestions
    const failures = allMetrics
      .filter(m => m.status === 'failed')
      .map(m => ({
        testName: m.testName,
        error: m.error?.message || 'Unknown error',
        stack: m.error?.stack,
        context: m.error?.context,
        suggestedFixes: this.generateFixSuggestions(m.error)
      }));

    // Generate recommendations
    const recommendations = this.generateRecommendations(allMetrics, totalDuration);

    const report: DiagnosticReport = {
      timestamp: new Date().toISOString(),
      testSuite,
      environment: {
        supabaseUrl: LIVE_SUPABASE_URL,
        nodeVersion: process.version,
        platform: process.platform
      },
      summary: {
        totalTests: allMetrics.length,
        passed,
        failed,
        timeouts,
        totalDuration,
        avgTestDuration: allMetrics.length > 0 ? totalDuration / allMetrics.length : 0
      },
      performance: {
        totalDbQueries: totalQueries,
        avgDbResponseTime: avgQueryTime,
        slowestOperations,
        memoryPeaks: allMetrics
          .filter(m => m.performance?.memoryUsage)
          .map(m => ({
            test: m.testName,
            heapUsed: m.performance!.memoryUsage!.heapUsed,
            heapTotal: m.performance!.memoryUsage!.heapTotal
          }))
          .sort((a, b) => b.heapUsed - a.heapUsed)
          .slice(0, 5)
      },
      failures,
      dataCleanup: {
        totalRecordsCreated: Array.from(this.createdRecords.values())
          .reduce((total, ids) => total + ids.length, 0),
        totalRecordsDeleted: 0, // Will be updated by cleanup process
        orphanedRecords: [],
        cleanupDuration: 0
      },
      recommendations
    };

    return report;
  }

  /**
   * Generate fix suggestions based on error patterns
   */
  private generateFixSuggestions(error: any): string[] {
    const suggestions: string[] = [];

    if (!error) return suggestions;

    const message = error.message || '';
    const code = error.code || '';

    // Common error patterns and fixes
    if (message.includes('timeout') || message.includes('ETIMEDOUT')) {
      suggestions.push('Increase timeout values for network operations');
      suggestions.push('Check network connectivity to Supabase');
      suggestions.push('Consider implementing retry logic for flaky operations');
    }

    if (message.includes('duplicate') || code === '23505') {
      suggestions.push('Ensure unique test data generation (use timestamps or UUIDs)');
      suggestions.push('Implement proper test data cleanup between runs');
      suggestions.push('Check for concurrent test execution conflicts');
    }

    if (message.includes('foreign key') || code === '23503') {
      suggestions.push('Verify referenced records exist before creating relationships');
      suggestions.push('Check test data creation order');
      suggestions.push('Implement proper cascade deletion in schema');
    }

    if (message.includes('permission') || message.includes('RLS')) {
      suggestions.push('Verify RLS policies allow test operations');
      suggestions.push('Use service role key for admin operations in tests');
      suggestions.push('Check user authentication context in tests');
    }

    if (message.includes('not found') || code === '42703') {
      suggestions.push('Verify database schema is up to date');
      suggestions.push('Check column/table names for typos');
      suggestions.push('Ensure migrations have been applied');
    }

    if (suggestions.length === 0) {
      suggestions.push('Check Supabase logs for detailed error information');
      suggestions.push('Verify test environment configuration');
      suggestions.push('Consider adding more specific error handling');
    }

    return suggestions;
  }

  /**
   * Generate recommendations based on test results
   */
  private generateRecommendations(metrics: TestMetrics[], totalDuration: number): string[] {
    const recommendations: string[] = [];

    const failureRate = metrics.filter(m => m.status === 'failed').length / metrics.length;
    const avgTestDuration = totalDuration / metrics.length;
    const slowTests = metrics.filter(m => (m.duration || 0) > 30000);

    // Performance recommendations
    if (avgTestDuration > 10000) {
      recommendations.push('Consider optimizing test performance - average test duration is high');
    }

    if (slowTests.length > 0) {
      recommendations.push(`${slowTests.length} tests are slower than 30 seconds - consider breaking them down or optimizing`);
    }

    if (this.queryTimes.filter(t => t > 2000).length > 0) {
      recommendations.push('Some database queries are slow (>2s) - consider indexing or query optimization');
    }

    // Reliability recommendations
    if (failureRate > 0.1) {
      recommendations.push('High failure rate detected - review test stability and error patterns');
    }

    // Data management recommendations
    const totalDataCreated = Array.from(this.createdRecords.values())
      .reduce((total, ids) => total + ids.length, 0);
    
    if (totalDataCreated > 1000) {
      recommendations.push('Large amount of test data created - ensure cleanup is efficient');
    }

    // General recommendations
    recommendations.push('Consider implementing test result caching for faster iterations');
    recommendations.push('Monitor Supabase quotas and limits during testing');
    recommendations.push('Set up automated test result notifications for CI/CD');

    return recommendations;
  }

  /**
   * Save diagnostic report to file
   */
  async saveReport(report: DiagnosticReport, filepath?: string): Promise<string> {
    const filename = filepath || `test-diagnostics-${Date.now()}.json`;
    
    try {
      const fs = await import('fs/promises');
      await fs.writeFile(filename, JSON.stringify(report, null, 2));
      console.log(`📊 Diagnostic report saved: ${filename}`);
      return filename;
    } catch (error: any) {
      console.error(`💥 Could not save diagnostic report: ${error.message}`);
      return '';
    }
  }

  /**
   * Print summary to console
   */
  printSummary(report: DiagnosticReport): void {
    console.log('\n📊 LIVE INTEGRATION TEST DIAGNOSTIC REPORT');
    console.log('═════════════════════════════════════════════');
    console.log(`🕐 Test Duration: ${(report.summary.totalDuration / 1000).toFixed(2)}s`);
    console.log(`✅ Passed: ${report.summary.passed}`);
    console.log(`❌ Failed: ${report.summary.failed}`);
    console.log(`⏱️ Timeouts: ${report.summary.timeouts}`);
    console.log(`📈 Success Rate: ${((report.summary.passed / report.summary.totalTests) * 100).toFixed(1)}%`);
    
    console.log('\n🏃‍♂️ Performance:');
    console.log(`   Database Queries: ${report.performance.totalDbQueries}`);
    console.log(`   Avg Query Time: ${report.performance.avgDbResponseTime.toFixed(2)}ms`);
    
    if (report.performance.slowestOperations.length > 0) {
      console.log('\n🐌 Slowest Operations:');
      report.performance.slowestOperations.slice(0, 3).forEach((op, i) => {
        console.log(`   ${i + 1}. ${op.operation}: ${op.duration}ms`);
      });
    }

    if (report.failures.length > 0) {
      console.log('\n❌ Failed Tests:');
      report.failures.forEach((failure, i) => {
        console.log(`   ${i + 1}. ${failure.testName}: ${failure.error}`);
      });
    }

    if (report.recommendations.length > 0) {
      console.log('\n💡 Recommendations:');
      report.recommendations.slice(0, 5).forEach((rec, i) => {
        console.log(`   ${i + 1}. ${rec}`);
      });
    }

    console.log('═════════════════════════════════════════════\n');
  }

  /**
   * Reset diagnostics for new test run
   */
  reset(): void {
    this.testMetrics.clear();
    this.createdRecords.clear();
    this.queryTimes.length = 0;
    this.globalStartTime = Date.now();
    
    console.log('🔄 Diagnostics reset for new test run');
  }
}

// Global instance for use across tests
export const liveTestDiagnostics = new LiveTestDiagnostics();

// Utility functions
export const startDiagnostics = (testName: string) => liveTestDiagnostics.startTest(testName);
export const endDiagnostics = (testName: string, data?: any) => liveTestDiagnostics.endTest(testName, data);
export const failDiagnostics = (testName: string, error: any, context?: any) => liveTestDiagnostics.failTest(testName, error, context);
export const trackData = (table: string, ids: string | string[]) => liveTestDiagnostics.trackCreatedData(table, ids);
export const recordQuery = (operation: string, duration: number) => liveTestDiagnostics.recordQuery(operation, duration);
export const cleanupTestData = () => liveTestDiagnostics.performCleanup();
export const generateDiagnosticReport = (testSuite: string) => liveTestDiagnostics.generateReport(testSuite);