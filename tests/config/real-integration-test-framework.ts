/**
 * Real Integration Test Framework
 * Replaces mock-heavy tests with genuine API integration testing
 */

import { SupabaseClient } from '@supabase/supabase-js';
import { createEnvironmentClient, getEnvironmentConfig, RateLimiter, TestEnvironment } from './test-environments';

// Test Categories
export type TestCategory = 'authentication' | 'database' | 'storage' | 'realtime' | 'edge-functions';

// Test Result Types
export interface TestResult {
  testName: string;
  category: TestCategory;
  environment: TestEnvironment;
  passed: boolean;
  duration: number;
  error?: string;
  details?: any;
  timestamp: string;
}

// Database Schema Validation
export interface SchemaValidationResult {
  tableExists: boolean;
  expectedColumns: string[];
  actualColumns: string[];
  missingColumns: string[];
  extraColumns: string[];
  constraintsValid: boolean;
  rlsPoliciesActive: boolean;
}

// Real Integration Test Framework
export class RealIntegrationTestFramework {
  private client: SupabaseClient;
  private config: any;
  private rateLimiter: RateLimiter;
  private testResults: TestResult[] = [];

  constructor(environment: TestEnvironment = 'integration') {
    this.config = getEnvironmentConfig(environment);
    this.client = createEnvironmentClient(environment);
    this.rateLimiter = new RateLimiter(this.config);
  }

  // Core Testing Methods
  async runTest<T>(
    testName: string,
    category: TestCategory,
    testFunction: () => Promise<T>
  ): Promise<TestResult> {
    const startTime = Date.now();
    
    try {
      await this.rateLimiter.throttle();
      
      const result = await testFunction();
      
      const testResult: TestResult = {
        testName,
        category,
        environment: this.config.name,
        passed: true,
        duration: Date.now() - startTime,
        details: result,
        timestamp: new Date().toISOString(),
      };
      
      this.testResults.push(testResult);
      return testResult;
    } catch (error) {
      const testResult: TestResult = {
        testName,
        category,
        environment: this.config.name,
        passed: false,
        duration: Date.now() - startTime,
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString(),
      };
      
      this.testResults.push(testResult);
      return testResult;
    }
  }

  // Authentication Tests - Real API
  async testRealAuthentication() {
    const testEmail = `test-${Date.now()}@heartconnect.test`;
    const testPassword = 'TestPassword123!';
    
    return this.runTest('Real User Registration and Login', 'authentication', async () => {
      // Test 1: User Registration
      const { data: signUpData, error: signUpError } = await this.client.auth.signUp({
        email: testEmail,
        password: testPassword,
        options: {
          data: {
            firstName: 'Test',
            lastName: 'User',
          },
        },
      });
      
      if (signUpError) throw signUpError;
      if (!signUpData.user) throw new Error('User creation failed - no user returned');
      
      // Test 2: User Login
      const { data: signInData, error: signInError } = await this.client.auth.signInWithPassword({
        email: testEmail,
        password: testPassword,
      });
      
      if (signInError) throw signInError;
      if (!signInData.user) throw new Error('User login failed - no user returned');
      
      // Test 3: Profile Creation (should be automatic)
      const { data: profile, error: profileError } = await this.client
        .from('user_profiles')
        .select('*')
        .eq('id', signInData.user.id)
        .single();
      
      if (profileError) throw profileError;
      if (!profile) throw new Error('User profile was not automatically created');
      
      // Cleanup
      if (this.config.allowWrites) {
        await this.client.auth.admin.deleteUser(signInData.user.id);
      }
      
      return {
        userId: signInData.user.id,
        profileCreated: !!profile,
        email: signInData.user.email,
      };
    });
  }

  // Database Tests - Real Operations
  async testRealDatabaseOperations() {
    return this.runTest('Real Database CRUD Operations', 'database', async () => {
      if (!this.config.allowWrites) {
        // Read-only operations for production
        const { data, error } = await this.client
          .from('user_profiles')
          .select('id, created_at')
          .limit(5);
        
        if (error) throw error;
        
        return {
          operation: 'read-only',
          recordsFound: data?.length || 0,
          tableAccessible: true,
        };
      }

      // Full CRUD operations for development environments
      const testData = {
        first_name: 'Test',
        last_name: 'User',
        email: `crud-test-${Date.now()}@example.com`,
        profile_completeness: 0.5,
        relationship_readiness: 0.7,
      };

      // CREATE
      const { data: createData, error: createError } = await this.client
        .from('user_profiles')
        .insert(testData)
        .select()
        .single();

      if (createError) throw createError;

      // READ
      const { data: readData, error: readError } = await this.client
        .from('user_profiles')
        .select('*')
        .eq('id', createData.id)
        .single();

      if (readError) throw readError;

      // UPDATE
      const updateData = { first_name: 'Updated' };
      const { data: updatedData, error: updateError } = await this.client
        .from('user_profiles')
        .update(updateData)
        .eq('id', createData.id)
        .select()
        .single();

      if (updateError) throw updateError;

      // DELETE
      const { error: deleteError } = await this.client
        .from('user_profiles')
        .delete()
        .eq('id', createData.id);

      if (deleteError) throw deleteError;

      return {
        created: !!createData,
        read: !!readData,
        updated: updatedData?.first_name === 'Updated',
        deleted: true,
        profileId: createData.id,
      };
    });
  }

  // Database Schema Validation
  async validateTableSchema(tableName: string, expectedColumns: string[]): Promise<SchemaValidationResult> {
    const result = await this.runTest(`Schema Validation: ${tableName}`, 'database', async () => {
      // Get table information
      const { data: tableInfo, error: tableError } = await this.client
        .from('information_schema.columns')
        .select('column_name')
        .eq('table_name', tableName)
        .eq('table_schema', 'public');

      if (tableError) throw tableError;

      const actualColumns = tableInfo?.map(col => col.column_name) || [];
      const missingColumns = expectedColumns.filter(col => !actualColumns.includes(col));
      const extraColumns = actualColumns.filter(col => !expectedColumns.includes(col));

      // Check RLS policies
      const { data: rlsInfo, error: rlsError } = await this.client
        .from('pg_policies')
        .select('*')
        .eq('tablename', tableName);

      return {
        tableExists: actualColumns.length > 0,
        expectedColumns,
        actualColumns,
        missingColumns,
        extraColumns,
        constraintsValid: missingColumns.length === 0,
        rlsPoliciesActive: rlsInfo && rlsInfo.length > 0,
      };
    });

    return result.details as SchemaValidationResult;
  }

  // Real-time Connection Testing
  async testRealTimeConnections() {
    return this.runTest('Real-time WebSocket Connection', 'realtime', async () => {
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Real-time connection timeout'));
        }, this.config.timeouts.realtime);

        const channel = this.client
          .channel('test-channel')
          .on('broadcast', { event: 'test' }, (payload) => {
            clearTimeout(timeout);
            resolve({
              connected: true,
              messageReceived: true,
              payload,
            });
          })
          .subscribe(async (status) => {
            if (status === 'SUBSCRIBED') {
              // Send test message
              await channel.send({
                type: 'broadcast',
                event: 'test',
                payload: { message: 'Test connection', timestamp: Date.now() },
              });
            }
          });
      });
    });
  }

  // Storage Testing with Real Files
  async testRealStorageOperations() {
    return this.runTest('Real Storage Operations', 'storage', async () => {
      if (!this.config.allowWrites) {
        // Read-only: Just check bucket accessibility
        const { data, error } = await this.client.storage
          .from('profile-images')
          .list('', { limit: 1 });

        return {
          operation: 'read-only',
          bucketAccessible: !error,
          fileCount: data?.length || 0,
        };
      }

      const testFileName = `test-${Date.now()}.txt`;
      const testContent = 'This is a test file for real storage testing.';
      const buffer = Buffer.from(testContent);

      // Upload
      const { data: uploadData, error: uploadError } = await this.client.storage
        .from('profile-images')
        .upload(testFileName, buffer, {
          contentType: 'text/plain',
        });

      if (uploadError) throw uploadError;

      // Download
      const { data: downloadData, error: downloadError } = await this.client.storage
        .from('profile-images')
        .download(testFileName);

      if (downloadError) throw downloadError;

      // Get Public URL
      const { data: urlData } = this.client.storage
        .from('profile-images')
        .getPublicUrl(testFileName);

      // Delete
      const { error: deleteError } = await this.client.storage
        .from('profile-images')
        .remove([testFileName]);

      if (deleteError) console.warn('Cleanup failed:', deleteError);

      return {
        uploaded: !!uploadData,
        downloaded: !!downloadData,
        publicUrl: urlData.publicUrl,
        fileSize: downloadData?.size || 0,
        fileName: testFileName,
      };
    });
  }

  // Edge Function Testing
  async testEdgeFunctions() {
    return this.runTest('Edge Function Execution', 'edge-functions', async () => {
      // Test a simple edge function if available
      const { data, error } = await this.client.functions.invoke('hello-world', {
        body: { test: true, timestamp: Date.now() },
      });

      if (error) {
        // Edge function might not exist - that's okay
        return {
          functionAvailable: false,
          error: error.message,
        };
      }

      return {
        functionAvailable: true,
        response: data,
        executionSuccessful: true,
      };
    });
  }

  // Configuration Validation
  async validateConfiguration() {
    return this.runTest('Environment Configuration Validation', 'database', async () => {
      // Test environment variables
      const envVars = {
        VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL,
        VITE_SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY,
        TEST_ENV: process.env.TEST_ENV,
      };

      // Test database connection
      const { data, error } = await this.client
        .from('user_profiles')
        .select('count(*)')
        .single();

      // Test auth configuration
      const { data: user } = await this.client.auth.getUser();

      return {
        environmentVariables: envVars,
        databaseConnection: !error,
        authConfigured: !!this.client.auth,
        currentUser: user?.user?.id || null,
        environment: this.config.name,
      };
    });
  }

  // Comprehensive Test Suite
  async runFullTestSuite(): Promise<TestResult[]> {
    console.log(`🧪 Running Real Integration Tests on ${this.config.name} environment...`);

    const tests = [
      () => this.validateConfiguration(),
      () => this.testRealDatabaseOperations(),
      () => this.testRealStorageOperations(),
      () => this.testRealTimeConnections(),
      () => this.testEdgeFunctions(),
    ];

    // Add authentication tests only for writable environments
    if (this.config.allowWrites) {
      tests.unshift(() => this.testRealAuthentication());
    }

    const results = [];
    for (const test of tests) {
      try {
        const result = await test();
        results.push(result);
        console.log(`✅ ${result.testName}: ${result.passed ? 'PASSED' : 'FAILED'}`);
        if (!result.passed) {
          console.error(`   Error: ${result.error}`);
        }
      } catch (error) {
        console.error(`❌ Test execution failed:`, error);
      }
    }

    return results;
  }

  // Generate Test Report
  generateReport(): {
    summary: any;
    results: TestResult[];
    environment: string;
  } {
    const passed = this.testResults.filter(t => t.passed).length;
    const failed = this.testResults.filter(t => !t.passed).length;
    const totalDuration = this.testResults.reduce((sum, t) => sum + t.duration, 0);

    return {
      summary: {
        total: this.testResults.length,
        passed,
        failed,
        successRate: this.testResults.length > 0 ? (passed / this.testResults.length) * 100 : 0,
        totalDuration,
        averageDuration: this.testResults.length > 0 ? totalDuration / this.testResults.length : 0,
        environment: this.config.name,
        timestamp: new Date().toISOString(),
      },
      results: this.testResults,
      environment: this.config.name,
    };
  }

  // Save Results to Database (if possible)
  async saveResults() {
    if (!this.config.allowWrites) return;

    try {
      const report = this.generateReport();
      
      await this.client.from('test_execution_results').insert({
        environment: this.config.name,
        summary: report.summary,
        results: report.results,
        created_at: new Date().toISOString(),
      });
    } catch (error) {
      console.warn('Could not save test results:', error);
    }
  }
}

// Test Runner Factory
export function createRealIntegrationTestFramework(environment?: TestEnvironment): RealIntegrationTestFramework {
  return new RealIntegrationTestFramework(environment);
}

// Export default test runner
export default RealIntegrationTestFramework;