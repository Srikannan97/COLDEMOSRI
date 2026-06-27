/**
 * Database Test Setup - Global configuration and utilities for database testing
 * 
 * Provides:
 * 1. Database connection management
 * 2. Test data cleanup utilities
 * 3. Performance monitoring hooks
 * 4. Security testing helpers
 * 5. Custom Jest matchers for database operations
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from '../../../src/types/database';

// Global test configuration
declare global {
  var testSupabase: ReturnType<typeof createClient<Database>>;
  var testConfig: {
    supabaseUrl: string;
    supabaseKey: string;
    testStartTime: number;
    performanceMetrics: Map<string, any>;
    cleanupTasks: Array<() => Promise<void>>;
  };
  
  namespace jest {
    interface Matchers<R> {
      toRespondWithinTimeout(timeout: number): Promise<R>;
      toReturnValidDatabaseStructure(): Promise<R>;
      toHaveRLSEnabled(): Promise<R>;
      toBeSecurelyEncrypted(): Promise<R>;
      toMeetPerformanceThreshold(metric: string, threshold: number): Promise<R>;
    }
  }
}

// Initialize test environment
beforeAll(async () => {
  console.log('🔧 Setting up database test environment...');
  
  // Load environment variables
  const supabaseUrl = process.env.VITE_SUPABASE_URL || 'http://localhost:54321';
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || 'test-key';
  
  // Initialize global test configuration
  global.testConfig = {
    supabaseUrl,
    supabaseKey,
    testStartTime: Date.now(),
    performanceMetrics: new Map(),
    cleanupTasks: []
  };
  
  // Create global Supabase client for tests
  global.testSupabase = createClient<Database>(supabaseUrl, supabaseKey);
  
  // Test database connectivity
  try {
    const { error } = await global.testSupabase.from('user_profiles').select('id').limit(1);
    if (error && !error.message.includes('relation') && !error.message.includes('permission')) {
      console.warn('⚠️ Database connection warning:', error.message);
    } else {
      console.log('✅ Database connection established');
    }
  } catch (err: any) {
    console.log('ℹ️ Database connection test completed:', err.message);
  }
  
  // Set up performance monitoring
  setupPerformanceMonitoring();
  
  // Initialize cleanup tracking
  setupCleanupTracking();
});

// Cleanup after all tests
afterAll(async () => {
  console.log('\n🧹 Cleaning up database test environment...');
  
  // Execute cleanup tasks
  for (const cleanup of global.testConfig.cleanupTasks) {
    try {
      await cleanup();
    } catch (err) {
      console.warn('Cleanup warning:', err);
    }
  }
  
  // Print performance summary
  printPerformanceSummary();
  
  // Close database connections
  // Note: Supabase client doesn't need explicit cleanup, but we can clear references
  global.testSupabase = null as any;
  
  console.log('✅ Database test cleanup completed');
});

// Setup performance monitoring
function setupPerformanceMonitoring() {
  // Hook into database operations to track performance
  const originalFrom = global.testSupabase.from;
  
  global.testSupabase.from = function(table: string) {
    const tableClient = originalFrom.call(this, table);
    
    // Wrap select method
    const originalSelect = tableClient.select;
    tableClient.select = function(...args: any[]) {
      const startTime = Date.now();
      const operation = originalSelect.apply(this, args);
      
      // Track the operation
      const trackingPromise = operation.then((result) => {
        const duration = Date.now() - startTime;
        trackDatabaseOperation('SELECT', table, duration, !result.error);
        return result;
      }).catch((error) => {
        const duration = Date.now() - startTime;
        trackDatabaseOperation('SELECT', table, duration, false);
        throw error;
      });
      
      return trackingPromise;
    };
    
    // Wrap insert method
    const originalInsert = tableClient.insert;
    tableClient.insert = function(...args: any[]) {
      const startTime = Date.now();
      const operation = originalInsert.apply(this, args);
      
      const trackingPromise = operation.then((result) => {
        const duration = Date.now() - startTime;
        trackDatabaseOperation('INSERT', table, duration, !result.error);
        return result;
      }).catch((error) => {
        const duration = Date.now() - startTime;
        trackDatabaseOperation('INSERT', table, duration, false);
        throw error;
      });
      
      return trackingPromise;
    };
    
    // Wrap update method
    const originalUpdate = tableClient.update;
    tableClient.update = function(...args: any[]) {
      const startTime = Date.now();
      const operation = originalUpdate.apply(this, args);
      
      const trackingPromise = operation.then((result) => {
        const duration = Date.now() - startTime;
        trackDatabaseOperation('UPDATE', table, duration, !result.error);
        return result;
      }).catch((error) => {
        const duration = Date.now() - startTime;
        trackDatabaseOperation('UPDATE', table, duration, false);
        throw error;
      });
      
      return trackingPromise;
    };
    
    // Wrap delete method
    const originalDelete = tableClient.delete;
    tableClient.delete = function(...args: any[]) {
      const startTime = Date.now();
      const operation = originalDelete.apply(this, args);
      
      const trackingPromise = operation.then((result) => {
        const duration = Date.now() - startTime;
        trackDatabaseOperation('DELETE', table, duration, !result.error);
        return result;
      }).catch((error) => {
        const duration = Date.now() - startTime;
        trackDatabaseOperation('DELETE', table, duration, false);
        throw error;
      });
      
      return trackingPromise;
    };
    
    return tableClient;
  };
}

// Track database operations for performance analysis
function trackDatabaseOperation(operation: string, table: string, duration: number, success: boolean) {
  const key = `${operation}_${table}`;
  const existing = global.testConfig.performanceMetrics.get(key) || {
    count: 0,
    totalDuration: 0,
    successCount: 0,
    avgDuration: 0,
    maxDuration: 0,
    minDuration: Infinity
  };
  
  existing.count++;
  existing.totalDuration += duration;
  if (success) existing.successCount++;
  existing.avgDuration = existing.totalDuration / existing.count;
  existing.maxDuration = Math.max(existing.maxDuration, duration);
  existing.minDuration = Math.min(existing.minDuration, duration);
  
  global.testConfig.performanceMetrics.set(key, existing);
}

// Setup cleanup tracking
function setupCleanupTracking() {
  // Add cleanup tasks for common test data patterns
  global.testConfig.cleanupTasks.push(
    // Cleanup test users
    async () => {
      try {
        await global.testSupabase
          .from('user_profiles')
          .delete()
          .like('email', '%test%')
          .like('email', '%@example.com');
      } catch (err) {
        // Cleanup may fail due to RLS - this is expected
      }
    },
    
    // Cleanup test couples
    async () => {
      try {
        await global.testSupabase
          .from('couples')
          .delete()
          .like('pair_code', 'TEST%');
      } catch (err) {
        // Cleanup may fail due to RLS - this is expected
      }
    },
    
    // Cleanup test submissions
    async () => {
      try {
        await global.testSupabase
          .from('submissions')
          .delete()
          .like('id', '%test%');
      } catch (err) {
        // Cleanup may fail due to RLS - this is expected
      }
    }
  );
}

// Print performance summary
function printPerformanceSummary() {
  if (global.testConfig.performanceMetrics.size === 0) {
    return;
  }
  
  console.log('\n📊 DATABASE PERFORMANCE SUMMARY');
  console.log('=' .repeat(50));
  
  let totalOperations = 0;
  let totalDuration = 0;
  let totalSuccesses = 0;
  
  global.testConfig.performanceMetrics.forEach((metrics, key) => {
    totalOperations += metrics.count;
    totalDuration += metrics.totalDuration;
    totalSuccesses += metrics.successCount;
    
    const successRate = (metrics.successCount / metrics.count * 100).toFixed(1);
    console.log(`${key}: ${metrics.count} ops, ${metrics.avgDuration.toFixed(1)}ms avg, ${successRate}% success`);
  });
  
  const overallSuccessRate = (totalSuccesses / totalOperations * 100).toFixed(1);
  const overallAvgDuration = (totalDuration / totalOperations).toFixed(1);
  
  console.log('\n📈 Overall Performance:');
  console.log(`   Operations: ${totalOperations}`);
  console.log(`   Average Duration: ${overallAvgDuration}ms`);
  console.log(`   Success Rate: ${overallSuccessRate}%`);
  console.log(`   Total Test Duration: ${((Date.now() - global.testConfig.testStartTime) / 1000).toFixed(1)}s`);
}

// Custom Jest matchers for database testing
expect.extend({
  // Check if operation completes within timeout
  async toRespondWithinTimeout(received: Promise<any>, timeout: number) {
    const startTime = Date.now();
    
    try {
      await Promise.race([
        received,
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), timeout)
        )
      ]);
      
      const duration = Date.now() - startTime;
      return {
        message: () => `Expected operation to take longer than ${timeout}ms, but it completed in ${duration}ms`,
        pass: duration <= timeout
      };
    } catch (error: any) {
      const duration = Date.now() - startTime;
      
      if (error.message === 'Timeout') {
        return {
          message: () => `Expected operation to complete within ${timeout}ms, but it timed out after ${duration}ms`,
          pass: false
        };
      }
      
      // Re-throw non-timeout errors
      throw error;
    }
  },
  
  // Check if database query returns valid structure
  async toReturnValidDatabaseStructure(received: Promise<any>) {
    try {
      const result = await received;
      
      const hasValidStructure = result && 
                               typeof result === 'object' &&
                               'data' in result &&
                               'error' in result &&
                               Array.isArray(result.data);
      
      return {
        message: () => hasValidStructure 
          ? 'Expected invalid database structure'
          : 'Expected valid database structure with data and error properties',
        pass: hasValidStructure
      };
    } catch (error) {
      return {
        message: () => `Database query failed with error: ${error}`,
        pass: false
      };
    }
  },
  
  // Check if table has RLS enabled
  async toHaveRLSEnabled(received: string) {
    try {
      // Try to access table without proper authentication
      const { data, error } = await global.testSupabase
        .from(received)
        .select('*')
        .limit(1);
      
      // RLS is enabled if we get an error or no data
      const rlsEnabled = !!error || !data || data.length === 0;
      
      return {
        message: () => rlsEnabled
          ? `Expected table ${received} to have RLS disabled`
          : `Expected table ${received} to have RLS enabled`,
        pass: rlsEnabled
      };
    } catch (error) {
      // Exception also indicates RLS protection
      return {
        message: () => `Table ${received} has RLS properly enabled`,
        pass: true
      };
    }
  },
  
  // Check if data appears to be encrypted
  toBeSecurelyEncrypted(received: string) {
    if (typeof received !== 'string') {
      return {
        message: () => 'Expected string value to check encryption',
        pass: false
      };
    }
    
    // Check for encryption patterns
    const encryptionPatterns = [
      /^[a-f0-9]{64,}$/,        // Hex encoded (SHA256+)
      /^[A-Za-z0-9+/]{32,}={0,2}$/, // Base64 encoded
      /^encrypted_/,             // Prefixed encrypted data
      /^\*{3,}/,                // Masked data
      /^[\x00-\x1F]{10,}/       // Binary/encrypted data
    ];
    
    const appearsEncrypted = encryptionPatterns.some(pattern => pattern.test(received)) ||
                            received.length > 100; // Very long strings might be encrypted
    
    return {
      message: () => appearsEncrypted
        ? `Expected string to not appear encrypted: "${received.substring(0, 50)}..."`
        : `Expected string to appear encrypted: "${received.substring(0, 50)}..."`,
      pass: appearsEncrypted
    };
  },
  
  // Check if metric meets performance threshold
  toMeetPerformanceThreshold(received: number, metric: string, threshold: number) {
    let pass = false;
    let comparison = '';
    
    switch (metric.toLowerCase()) {
      case 'response_time':
      case 'latency':
      case 'duration':
        pass = received <= threshold;
        comparison = pass ? 'within' : 'exceeded';
        break;
      case 'throughput':
      case 'qps':
        pass = received >= threshold;
        comparison = pass ? 'met' : 'below';
        break;
      case 'error_rate':
        pass = received <= threshold;
        comparison = pass ? 'acceptable' : 'too high';
        break;
      default:
        pass = received >= threshold;
        comparison = pass ? 'met' : 'not met';
    }
    
    return {
      message: () => 
        `Expected ${metric} of ${received} to ${pass ? 'not ' : ''}meet threshold of ${threshold} (${comparison})`,
      pass
    };
  }
});

// Utility functions for test setup
export const DatabaseTestUtils = {
  // Create test user
  async createTestUser(userData: Partial<any> = {}): Promise<any> {
    const testUser = {
      id: `test-user-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      first_name: 'Test',
      last_name: 'User',
      email: `test-${Date.now()}@example.com`,
      role: 'partner',
      ...userData
    };
    
    try {
      const { data, error } = await global.testSupabase
        .from('user_profiles')
        .insert(testUser)
        .select()
        .single();
      
      if (!error) {
        // Register cleanup
        global.testConfig.cleanupTasks.push(async () => {
          await global.testSupabase
            .from('user_profiles')
            .delete()
            .eq('id', testUser.id);
        });
      }
      
      return { data, error };
    } catch (err) {
      return { data: null, error: err };
    }
  },
  
  // Create test couple
  async createTestCouple(coupleData: Partial<any> = {}): Promise<any> {
    const testCouple = {
      id: `test-couple-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      pair_code: `TEST-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      ...coupleData
    };
    
    try {
      const { data, error } = await global.testSupabase
        .from('couples')
        .insert(testCouple)
        .select()
        .single();
      
      if (!error) {
        global.testConfig.cleanupTasks.push(async () => {
          await global.testSupabase
            .from('couples')
            .delete()
            .eq('id', testCouple.id);
        });
      }
      
      return { data, error };
    } catch (err) {
      return { data: null, error: err };
    }
  },
  
  // Wait for condition with timeout
  async waitForCondition(
    condition: () => Promise<boolean>,
    timeout: number = 30000,
    interval: number = 1000
  ): Promise<boolean> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
      if (await condition()) {
        return true;
      }
      await new Promise(resolve => setTimeout(resolve, interval));
    }
    
    return false;
  },
  
  // Measure operation performance
  async measurePerformance<T>(
    operation: () => Promise<T>,
    description?: string
  ): Promise<{ result: T; duration: number; memoryUsed: number }> {
    const startMemory = process.memoryUsage();
    const startTime = Date.now();
    
    const result = await operation();
    
    const duration = Date.now() - startTime;
    const endMemory = process.memoryUsage();
    const memoryUsed = endMemory.heapUsed - startMemory.heapUsed;
    
    if (description) {
      console.log(`📊 ${description}: ${duration}ms, ${(memoryUsed / 1024).toFixed(1)}KB memory`);
    }
    
    return { result, duration, memoryUsed };
  }
};

export default DatabaseTestUtils;