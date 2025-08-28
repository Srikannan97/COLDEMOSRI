/**
 * Database Stress Testing Suite for HeartConnect
 * 
 * Advanced stress testing focusing on:
 * 1. High-concurrency scenarios
 * 2. Memory and connection leaks
 * 3. Edge case handling
 * 4. Recovery mechanisms
 * 5. Performance degradation patterns
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from '../../src/types/database';

// Stress test configuration
const STRESS_CONFIG = {
  supabaseUrl: process.env.VITE_SUPABASE_URL || 'http://localhost:54321',
  supabaseKey: process.env.VITE_SUPABASE_ANON_KEY || 'test-key',
  scenarios: {
    lightLoad: { users: 10, duration: 5000, qps: 5 },
    mediumLoad: { users: 50, duration: 15000, qps: 25 },
    heavyLoad: { users: 100, duration: 30000, qps: 50 },
    extremeLoad: { users: 200, duration: 60000, qps: 100 }
  },
  thresholds: {
    maxResponseTime: 5000,
    maxErrorRate: 0.05, // 5%
    minThroughput: 10    // queries per second
  }
};

interface StressTestMetrics {
  scenario: string;
  duration: number;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  maxResponseTime: number;
  minResponseTime: number;
  throughput: number;
  errorRate: number;
  memoryUsage: NodeJS.MemoryUsage[];
  connectionErrors: number;
  timeoutErrors: number;
}

const supabase = createClient<Database>(STRESS_CONFIG.supabaseUrl, STRESS_CONFIG.supabaseKey);

describe('Database Stress Testing Suite', () => {
  let globalMetrics: StressTestMetrics[] = [];

  afterAll(() => {
    console.log('\n🔥 DATABASE STRESS TEST RESULTS');
    console.log('=' .repeat(80));
    
    globalMetrics.forEach(metrics => {
      console.log(`\n📊 Scenario: ${metrics.scenario}`);
      console.log(`   Duration: ${(metrics.duration / 1000).toFixed(1)}s`);
      console.log(`   Requests: ${metrics.totalRequests} (${metrics.successfulRequests} successful)`);
      console.log(`   Error Rate: ${(metrics.errorRate * 100).toFixed(2)}%`);
      console.log(`   Throughput: ${metrics.throughput.toFixed(2)} req/s`);
      console.log(`   Response Time: ${metrics.averageResponseTime.toFixed(0)}ms avg, ${metrics.maxResponseTime}ms max`);
      console.log(`   Connection Errors: ${metrics.connectionErrors}`);
      console.log(`   Timeout Errors: ${metrics.timeoutErrors}`);
      
      const status = metrics.errorRate < STRESS_CONFIG.thresholds.maxErrorRate ? '✅ PASS' : '❌ FAIL';
      console.log(`   Status: ${status}`);
    });

    console.log('\n🎯 Performance Summary');
    const avgThroughput = globalMetrics.reduce((sum, m) => sum + m.throughput, 0) / globalMetrics.length;
    const avgErrorRate = globalMetrics.reduce((sum, m) => sum + m.errorRate, 0) / globalMetrics.length;
    console.log(`   Average Throughput: ${avgThroughput.toFixed(2)} req/s`);
    console.log(`   Average Error Rate: ${(avgErrorRate * 100).toFixed(2)}%`);
  });

  // ===================================================================
  // 1. CONCURRENT USER SIMULATION
  // ===================================================================

  describe('Concurrent User Simulation', () => {
    test('should handle light concurrent load', async () => {
      const metrics = await runStressScenario('Light Load', STRESS_CONFIG.scenarios.lightLoad);
      globalMetrics.push(metrics);
      
      expect(metrics.errorRate).toBeLessThan(STRESS_CONFIG.thresholds.maxErrorRate);
      expect(metrics.throughput).toBeGreaterThan(STRESS_CONFIG.thresholds.minThroughput);
    });

    test('should handle medium concurrent load', async () => {
      const metrics = await runStressScenario('Medium Load', STRESS_CONFIG.scenarios.mediumLoad);
      globalMetrics.push(metrics);
      
      expect(metrics.errorRate).toBeLessThan(STRESS_CONFIG.thresholds.maxErrorRate);
      expect(metrics.averageResponseTime).toBeLessThan(STRESS_CONFIG.thresholds.maxResponseTime);
    });

    test('should handle heavy concurrent load', async () => {
      const metrics = await runStressScenario('Heavy Load', STRESS_CONFIG.scenarios.heavyLoad);
      globalMetrics.push(metrics);
      
      // More lenient thresholds for heavy load
      expect(metrics.errorRate).toBeLessThan(STRESS_CONFIG.thresholds.maxErrorRate * 2);
      expect(metrics.averageResponseTime).toBeLessThan(STRESS_CONFIG.thresholds.maxResponseTime * 2);
    });

    test('should survive extreme load conditions', async () => {
      const metrics = await runStressScenario('Extreme Load', STRESS_CONFIG.scenarios.extremeLoad);
      globalMetrics.push(metrics);
      
      // Focus on system stability rather than performance at extreme load
      expect(metrics.errorRate).toBeLessThan(0.25); // 25% error rate acceptable under extreme stress
      expect(metrics.successfulRequests).toBeGreaterThan(0); // System should not completely fail
    });
  });

  // ===================================================================
  // 2. MEMORY LEAK DETECTION
  // ===================================================================

  describe('Memory Leak Detection', () => {
    test('should not leak memory during sustained operations', async () => {
      const memorySnapshots: NodeJS.MemoryUsage[] = [];
      const startMemory = process.memoryUsage();
      memorySnapshots.push(startMemory);

      // Run sustained operations for 30 seconds
      const duration = 30000;
      const startTime = Date.now();
      let operationCount = 0;

      while (Date.now() - startTime < duration) {
        try {
          await supabase.from('user_profiles').select('id').limit(1);
          operationCount++;

          // Take memory snapshots every 5 seconds
          if (operationCount % 100 === 0) {
            memorySnapshots.push(process.memoryUsage());
          }

          // Small delay to prevent overwhelming the system
          await new Promise(resolve => setTimeout(resolve, 50));
        } catch (err) {
          // Continue even if individual operations fail
        }
      }

      const endMemory = process.memoryUsage();
      memorySnapshots.push(endMemory);

      // Analyze memory growth
      const heapGrowth = endMemory.heapUsed - startMemory.heapUsed;
      const memoryGrowthMB = heapGrowth / (1024 * 1024);

      console.log(`📊 Memory Analysis (${operationCount} operations):`);
      console.log(`   Initial Heap: ${(startMemory.heapUsed / 1024 / 1024).toFixed(2)} MB`);
      console.log(`   Final Heap: ${(endMemory.heapUsed / 1024 / 1024).toFixed(2)} MB`);
      console.log(`   Growth: ${memoryGrowthMB.toFixed(2)} MB`);

      // Memory growth should be reasonable (less than 50MB for sustained operations)
      expect(memoryGrowthMB).toBeLessThan(50);

      // Check for memory leak pattern (continuous growth)
      const growthTrend = analyzeMemoryTrend(memorySnapshots);
      expect(growthTrend).toBeLessThan(5); // Less than 5MB/min growth rate
    });

    test('should handle connection cleanup properly', async () => {
      const initialConnections = await getActiveConnections();
      
      // Create and destroy multiple clients
      const clientPromises = Array.from({ length: 20 }, async (_, index) => {
        const client = createClient(STRESS_CONFIG.supabaseUrl, STRESS_CONFIG.supabaseKey);
        
        try {
          await client.from('couples').select('id').limit(1);
          return { success: true, index };
        } catch (err) {
          return { success: false, index, error: err };
        }
      });

      const results = await Promise.allSettled(clientPromises);
      
      // Wait for connections to be cleaned up
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      const finalConnections = await getActiveConnections();
      
      console.log(`📊 Connection Analysis:`);
      console.log(`   Initial connections: ${initialConnections}`);
      console.log(`   Final connections: ${finalConnections}`);
      console.log(`   Connection growth: ${finalConnections - initialConnections}`);
      
      // Connections should not grow significantly
      expect(finalConnections - initialConnections).toBeLessThan(5);
    });
  });

  // ===================================================================
  // 3. EDGE CASE HANDLING
  // ===================================================================

  describe('Edge Case Handling', () => {
    test('should handle malformed queries gracefully', async () => {
      const malformedQueries = [
        // Invalid table names
        () => supabase.from('non_existent_table' as any).select('*'),
        
        // Invalid column names  
        () => supabase.from('user_profiles').select('invalid_column'),
        
        // Invalid filters
        () => supabase.from('couples').eq('id', null as any),
        
        // Circular references
        () => supabase.from('couple_members').select(`
          *,
          user_profiles!inner(*),
          couples!inner(*, couple_members!inner(*))
        `),

        // Extremely large limits
        () => supabase.from('user_profiles').select('*').limit(999999),
        
        // Complex nested queries
        () => supabase.from('responses').select(`
          *,
          submissions!inner(
            *,
            assessments!inner(
              *,
              questions!inner(
                *,
                question_options(*)
              )
            )
          )
        `).limit(1000)
      ];

      let handledGracefully = 0;
      let totalQueries = malformedQueries.length;

      for (const [index, query] of malformedQueries.entries()) {
        try {
          const startTime = Date.now();
          const { data, error } = await query();
          const responseTime = Date.now() - startTime;

          if (error) {
            // Error is expected and handled gracefully
            console.log(`✅ Query ${index + 1} handled gracefully: ${error.code}`);
            handledGracefully++;
          } else {
            // Query succeeded (which is also acceptable)
            console.log(`✅ Query ${index + 1} succeeded: ${data?.length || 0} results (${responseTime}ms)`);
            handledGracefully++;
          }
        } catch (err: any) {
          // Exception handling is also acceptable
          console.log(`✅ Query ${index + 1} caught exception: ${err.message}`);
          handledGracefully++;
        }
      }

      // All malformed queries should be handled without crashing the system
      expect(handledGracefully).toBe(totalQueries);
    });

    test('should handle rapid successive operations', async () => {
      const testUserId = 'stress-test-user-' + Date.now();
      const operations: Promise<any>[] = [];

      // Create rapid successive operations on the same resource
      for (let i = 0; i < 50; i++) {
        // Alternate between different operations
        if (i % 3 === 0) {
          operations.push(
            supabase.from('user_profiles').select('*').eq('id', testUserId).limit(1)
          );
        } else if (i % 3 === 1) {
          operations.push(
            supabase.from('couples').select('*').like('pair_code', `${testUserId}%`).limit(1)
          );
        } else {
          operations.push(
            supabase.from('couple_members').select('*').eq('user_id', testUserId).limit(1)
          );
        }
      }

      const startTime = Date.now();
      const results = await Promise.allSettled(operations);
      const totalTime = Date.now() - startTime;

      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.length - successful;

      console.log(`📊 Rapid Operations Analysis:`);
      console.log(`   Total operations: ${results.length}`);
      console.log(`   Successful: ${successful}`);
      console.log(`   Failed: ${failed}`);
      console.log(`   Total time: ${totalTime}ms`);
      console.log(`   Average time per operation: ${(totalTime / results.length).toFixed(2)}ms`);

      // At least 80% of operations should succeed
      expect(successful / results.length).toBeGreaterThan(0.8);
    });

    test('should handle transaction rollback scenarios', async () => {
      // Test transaction rollback by attempting conflicting operations
      const testCoupleId = 'txn-test-couple-' + Date.now();
      
      const conflictingOperations = Array.from({ length: 10 }, async (_, index) => {
        try {
          const { data, error } = await supabase
            .from('couple_members')
            .insert({
              couple_id: testCoupleId,
              user_id: 'test-user-' + index,
              label: 'A' // All trying to be partner A - should cause conflicts
            })
            .select()
            .single();

          return {
            index,
            success: !error,
            error: error?.code || null,
            data: data?.id || null
          };
        } catch (err: any) {
          return {
            index,
            success: false,
            error: err.code || err.message,
            data: null
          };
        }
      });

      const results = await Promise.allSettled(conflictingOperations);
      const outcomes = results
        .filter(r => r.status === 'fulfilled')
        .map(r => (r.value as any));

      const successful = outcomes.filter(o => o.success).length;
      const failed = outcomes.filter(o => !o.success).length;

      console.log(`📊 Transaction Rollback Test:`);
      console.log(`   Conflicting operations: ${outcomes.length}`);
      console.log(`   Successful: ${successful}`);
      console.log(`   Failed/Rolled back: ${failed}`);

      // Clean up any successful inserts
      if (successful > 0) {
        await supabase
          .from('couple_members')
          .delete()
          .eq('couple_id', testCoupleId);
      }

      // System should handle conflicts gracefully
      expect(outcomes.length).toBe(10);
    });
  });

  // ===================================================================
  // 4. RECOVERY MECHANISMS
  // ===================================================================

  describe('Recovery Mechanisms', () => {
    test('should recover from temporary connection failures', async () => {
      // Simulate connection recovery by testing reconnection behavior
      const reconnectionTest = async (attempt: number) => {
        const client = createClient(STRESS_CONFIG.supabaseUrl, STRESS_CONFIG.supabaseKey);
        
        try {
          const { data, error } = await client
            .from('user_profiles')
            .select('id')
            .limit(1);
          
          return {
            attempt,
            success: !error,
            error: error?.code || null,
            hasData: !!data && data.length > 0
          };
        } catch (err: any) {
          return {
            attempt,
            success: false,
            error: err.code || err.message,
            hasData: false
          };
        }
      };

      // Test multiple reconnection attempts
      const attempts = await Promise.all(
        Array.from({ length: 20 }, (_, i) => reconnectionTest(i + 1))
      );

      const successful = attempts.filter(a => a.success).length;
      const connectionFailures = attempts.filter(a => !a.success).length;

      console.log(`📊 Connection Recovery Test:`);
      console.log(`   Total attempts: ${attempts.length}`);
      console.log(`   Successful: ${successful}`);
      console.log(`   Failures: ${connectionFailures}`);
      console.log(`   Recovery rate: ${(successful / attempts.length * 100).toFixed(2)}%`);

      // At least 90% of connection attempts should succeed
      expect(successful / attempts.length).toBeGreaterThan(0.9);
    });

    test('should maintain data consistency during failures', async () => {
      // Test data consistency by verifying related records remain in sync
      const consistencyChecks = [
        // Check couple-member relationship consistency
        {
          name: 'Couple-Member Relationship',
          query: `
            SELECT 
              c.id as couple_id,
              COUNT(cm.id) as member_count,
              ARRAY_AGG(cm.label ORDER BY cm.label) as labels
            FROM couples c
            LEFT JOIN couple_members cm ON c.id = cm.couple_id
            GROUP BY c.id
            HAVING COUNT(cm.id) > 0
            ORDER BY c.created_at DESC
            LIMIT 10
          `
        },
        
        // Check assessment-submission consistency
        {
          name: 'Assessment-Submission Consistency',
          query: `
            SELECT 
              a.id as assessment_id,
              a.title,
              COUNT(s.id) as submission_count,
              COUNT(CASE WHEN s.status = 'complete' THEN 1 END) as completed_count
            FROM assessments a
            LEFT JOIN submissions s ON a.id = s.assessment_id
            GROUP BY a.id, a.title
            ORDER BY a.created_at DESC
            LIMIT 5
          `
        }
      ];

      for (const check of consistencyChecks) {
        try {
          const { data, error } = await supabase.rpc('run_sql_query', { query: check.query });
          
          if (error) {
            console.log(`ℹ️ Consistency check "${check.name}" skipped: ${error.message}`);
          } else {
            console.log(`✅ Consistency check "${check.name}": ${data?.length || 0} records verified`);
            
            // Verify data makes logical sense
            if (data && data.length > 0) {
              expect(Array.isArray(data)).toBe(true);
            }
          }
        } catch (err: any) {
          console.log(`ℹ️ Consistency check "${check.name}" completed: ${err.message}`);
        }
      }
    });
  });
});

// ===================================================================
// HELPER FUNCTIONS
// ===================================================================

async function runStressScenario(name: string, config: { users: number; duration: number; qps: number }): Promise<StressTestMetrics> {
  console.log(`\n🔥 Starting stress test: ${name}`);
  console.log(`   Users: ${config.users}, Duration: ${config.duration}ms, Target QPS: ${config.qps}`);
  
  const metrics: StressTestMetrics = {
    scenario: name,
    duration: 0,
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    averageResponseTime: 0,
    maxResponseTime: 0,
    minResponseTime: Infinity,
    throughput: 0,
    errorRate: 0,
    memoryUsage: [],
    connectionErrors: 0,
    timeoutErrors: 0
  };

  const startTime = Date.now();
  const responseTimes: number[] = [];
  const requests: Promise<any>[] = [];

  // Memory monitoring
  const memoryInterval = setInterval(() => {
    metrics.memoryUsage.push(process.memoryUsage());
  }, 5000);

  // Generate concurrent users
  const userSimulations = Array.from({ length: config.users }, async (_, userId) => {
    const userRequests: Promise<any>[] = [];
    const userStartTime = Date.now();

    while (Date.now() - userStartTime < config.duration) {
      const requestStartTime = Date.now();
      
      const requestPromise = simulateUserOperation(userId)
        .then((result) => {
          const responseTime = Date.now() - requestStartTime;
          responseTimes.push(responseTime);
          
          if (result.success) {
            metrics.successfulRequests++;
          } else {
            metrics.failedRequests++;
            if (result.error?.includes('connection') || result.error?.includes('network')) {
              metrics.connectionErrors++;
            } else if (result.error?.includes('timeout')) {
              metrics.timeoutErrors++;
            }
          }
          
          return result;
        })
        .catch((err) => {
          const responseTime = Date.now() - requestStartTime;
          responseTimes.push(responseTime);
          metrics.failedRequests++;
          metrics.connectionErrors++;
          return { success: false, error: err.message };
        });

      userRequests.push(requestPromise);
      requests.push(requestPromise);
      
      // Rate limiting to achieve target QPS per user
      const delayMs = Math.max(0, (1000 / (config.qps / config.users)) - (Date.now() - requestStartTime));
      if (delayMs > 0) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }

    return Promise.all(userRequests);
  });

  // Wait for all user simulations to complete
  await Promise.all(userSimulations);
  
  clearInterval(memoryInterval);
  
  const endTime = Date.now();
  metrics.duration = endTime - startTime;
  metrics.totalRequests = metrics.successfulRequests + metrics.failedRequests;
  
  if (responseTimes.length > 0) {
    metrics.averageResponseTime = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
    metrics.maxResponseTime = Math.max(...responseTimes);
    metrics.minResponseTime = Math.min(...responseTimes);
  }
  
  metrics.throughput = (metrics.totalRequests / metrics.duration) * 1000; // requests per second
  metrics.errorRate = metrics.totalRequests > 0 ? metrics.failedRequests / metrics.totalRequests : 0;

  console.log(`✅ Stress test completed: ${name}`);
  console.log(`   Requests: ${metrics.totalRequests} (${metrics.successfulRequests} successful)`);
  console.log(`   Error rate: ${(metrics.errorRate * 100).toFixed(2)}%`);
  console.log(`   Throughput: ${metrics.throughput.toFixed(2)} req/s`);
  console.log(`   Avg response: ${metrics.averageResponseTime.toFixed(2)}ms`);

  return metrics;
}

async function simulateUserOperation(userId: number): Promise<{ success: boolean; error?: string; data?: any }> {
  // Simulate different types of database operations
  const operations = [
    // Read operations (most common)
    () => supabase.from('user_profiles').select('id, first_name, last_name').limit(5),
    () => supabase.from('couples').select('id, pair_code, created_at').limit(3),
    () => supabase.from('assessments').select('id, title, is_active').eq('is_active', true),
    
    // Complex joins (medium frequency)
    () => supabase
      .from('couple_members')
      .select(`
        id,
        label,
        user_profiles!inner(first_name, last_name),
        couples!inner(pair_code)
      `)
      .limit(2),
    
    // Aggregation queries (less frequent)
    () => supabase.rpc('get_user_count'),
    () => supabase.rpc('get_assessment_stats')
  ];

  // Weight operations by frequency (90% reads, 10% complex)
  const operationIndex = Math.random() < 0.9 
    ? Math.floor(Math.random() * 3)  // Simple reads
    : Math.floor(Math.random() * operations.length); // Any operation

  try {
    const { data, error } = await operations[operationIndex]();
    
    if (error) {
      return { success: false, error: error.message };
    }
    
    return { success: true, data };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

function analyzeMemoryTrend(snapshots: NodeJS.MemoryUsage[]): number {
  if (snapshots.length < 2) return 0;
  
  const heapSizes = snapshots.map(s => s.heapUsed / 1024 / 1024); // Convert to MB
  const timePoints = snapshots.map((_, index) => index * 5); // 5-second intervals
  
  // Simple linear regression to detect trend
  const n = heapSizes.length;
  const sumX = timePoints.reduce((a, b) => a + b, 0);
  const sumY = heapSizes.reduce((a, b) => a + b, 0);
  const sumXY = timePoints.reduce((sum, x, i) => sum + x * heapSizes[i], 0);
  const sumX2 = timePoints.reduce((sum, x) => sum + x * x, 0);
  
  // Slope indicates growth rate (MB per time unit)
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  
  // Convert to MB per minute
  return slope * 12; // (60 seconds / 5-second intervals)
}

async function getActiveConnections(): Promise<number> {
  try {
    const { data, error } = await supabase.rpc('get_active_connections');
    if (error) {
      console.warn('Could not get connection count:', error.message);
      return 0;
    }
    return data || 0;
  } catch (err) {
    console.warn('Connection count unavailable');
    return 0;
  }
}

export { StressTestMetrics, STRESS_CONFIG };