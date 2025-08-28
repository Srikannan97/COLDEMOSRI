/**
 * Database Performance Benchmarking Suite for HeartConnect
 * 
 * Comprehensive performance testing covering:
 * 1. Query response time analysis
 * 2. Connection pooling efficiency
 * 3. Throughput measurements
 * 4. Resource utilization monitoring
 * 5. Scalability testing
 * 6. Performance regression detection
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from '../../src/types/database';

// Performance benchmark configuration
const PERF_CONFIG = {
  supabaseUrl: process.env.VITE_SUPABASE_URL || 'http://localhost:54321',
  supabaseKey: process.env.VITE_SUPABASE_ANON_KEY || 'test-key',
  benchmarks: {
    queryResponseTime: {
      acceptable: 500,    // ms
      good: 200,         // ms
      excellent: 100     // ms
    },
    throughput: {
      minimum: 50,       // queries per second
      good: 100,         // queries per second
      excellent: 200     // queries per second
    },
    concurrency: {
      light: 10,         // concurrent connections
      medium: 50,        // concurrent connections
      heavy: 100         // concurrent connections
    }
  },
  testDuration: {
    quick: 10000,        // 10 seconds
    standard: 30000,     // 30 seconds
    extended: 60000      // 60 seconds
  }
};

interface PerformanceBenchmark {
  testName: string;
  category: 'latency' | 'throughput' | 'scalability' | 'resource' | 'regression';
  metrics: {
    avgResponseTime: number;
    maxResponseTime: number;
    minResponseTime: number;
    p95ResponseTime: number;
    p99ResponseTime: number;
    throughputQPS: number;
    errorRate: number;
    memoryUsage: number;
    cpuUsage?: number;
  };
  verdict: 'excellent' | 'good' | 'acceptable' | 'poor' | 'critical';
  recommendations: string[];
  rawData: any[];
}

const supabase = createClient<Database>(PERF_CONFIG.supabaseUrl, PERF_CONFIG.supabaseKey);

describe('Database Performance Benchmarking Suite', () => {
  let benchmarkResults: PerformanceBenchmark[] = [];
  let baselineMetrics: any = {};

  beforeAll(async () => {
    // Establish baseline performance metrics
    console.log('🔍 Establishing performance baseline...');
    baselineMetrics = await establishBaseline();
  });

  afterAll(() => {
    console.log('\n🚀 PERFORMANCE BENCHMARK RESULTS');
    console.log('=' .repeat(80));
    
    const excellentTests = benchmarkResults.filter(b => b.verdict === 'excellent');
    const goodTests = benchmarkResults.filter(b => b.verdict === 'good');
    const acceptableTests = benchmarkResults.filter(b => b.verdict === 'acceptable');
    const poorTests = benchmarkResults.filter(b => b.verdict === 'poor');
    const criticalTests = benchmarkResults.filter(b => b.verdict === 'critical');
    
    console.log(`\n📊 Performance Summary:`);
    console.log(`   Total Tests: ${benchmarkResults.length}`);
    console.log(`   Excellent: ${excellentTests.length} (🏆)`);
    console.log(`   Good: ${goodTests.length} (✅)`);
    console.log(`   Acceptable: ${acceptableTests.length} (⚠️)`);
    console.log(`   Poor: ${poorTests.length} (❌)`);
    console.log(`   Critical: ${criticalTests.length} (🚨)`);
    
    // Category breakdown
    const categories = ['latency', 'throughput', 'scalability', 'resource', 'regression'];
    categories.forEach(category => {
      const categoryTests = benchmarkResults.filter(b => b.category === category);
      if (categoryTests.length > 0) {
        const avgScore = categoryTests.reduce((sum, test) => {
          const scoreMap = { excellent: 5, good: 4, acceptable: 3, poor: 2, critical: 1 };
          return sum + scoreMap[test.verdict];
        }, 0) / categoryTests.length;
        
        console.log(`\n📈 ${category.toUpperCase()} Performance:`);
        console.log(`   Tests: ${categoryTests.length}`);
        console.log(`   Average Score: ${avgScore.toFixed(1)}/5.0`);
        
        categoryTests.forEach(test => {
          const icon = { excellent: '🏆', good: '✅', acceptable: '⚠️', poor: '❌', critical: '🚨' }[test.verdict];
          console.log(`   ${icon} ${test.testName}: ${test.metrics.avgResponseTime.toFixed(0)}ms avg, ${test.metrics.throughputQPS.toFixed(1)} QPS`);
        });
      }
    });
    
    // Performance recommendations
    const allRecommendations = [...new Set(benchmarkResults.flatMap(b => b.recommendations))];
    if (allRecommendations.length > 0) {
      console.log(`\n🎯 Performance Optimization Recommendations:`);
      allRecommendations.forEach((rec, index) => {
        console.log(`   ${index + 1}. ${rec}`);
      });
    }
    
    // Overall performance score
    const overallScore = benchmarkResults.reduce((sum, test) => {
      const scoreMap = { excellent: 5, good: 4, acceptable: 3, poor: 2, critical: 1 };
      return sum + scoreMap[test.verdict];
    }, 0) / benchmarkResults.length;
    
    console.log(`\n🎯 Overall Performance Score: ${overallScore.toFixed(1)}/5.0`);
  });

  // ===================================================================
  // 1. QUERY RESPONSE TIME ANALYSIS
  // ===================================================================

  describe('Query Response Time Analysis', () => {
    test('should benchmark simple SELECT queries', async () => {
      const queries = [
        { name: 'User profiles basic select', query: () => supabase.from('user_profiles').select('id, first_name, last_name').limit(10) },
        { name: 'Couples basic select', query: () => supabase.from('couples').select('id, pair_code, created_at').limit(10) },
        { name: 'Assessments basic select', query: () => supabase.from('assessments').select('id, title, is_active').limit(10) },
        { name: 'Individual profiles select', query: () => supabase.from('individual_user_profiles').select('user_id, matchmaking_status, profile_completeness_score').limit(10) }
      ];

      for (const queryTest of queries) {
        const benchmark = await runQueryBenchmark(queryTest.name, queryTest.query, PERF_CONFIG.testDuration.quick);
        benchmark.category = 'latency';
        benchmarkResults.push(benchmark);
      }
    });

    test('should benchmark complex JOIN queries', async () => {
      const complexQueries = [
        {
          name: 'Couple members with profiles',
          query: () => supabase
            .from('couple_members')
            .select(`
              id, label,
              user_profiles!inner(first_name, last_name, email),
              couples!inner(pair_code, created_at)
            `)
            .limit(5)
        },
        {
          name: 'Assessment with questions',
          query: () => supabase
            .from('assessments')
            .select(`
              id, title,
              questions!inner(id, domain, prompt, qtype)
            `)
            .eq('is_active', true)
            .limit(3)
        },
        {
          name: 'Submissions with responses',
          query: () => supabase
            .from('submissions')
            .select(`
              id, status, completed_at,
              responses!inner(question_id, value_numeric, value_text)
            `)
            .eq('status', 'complete')
            .limit(2)
        }
      ];

      for (const queryTest of complexQueries) {
        const benchmark = await runQueryBenchmark(queryTest.name, queryTest.query, PERF_CONFIG.testDuration.standard);
        benchmark.category = 'latency';
        benchmarkResults.push(benchmark);
      }
    });

    test('should benchmark aggregation queries', async () => {
      const aggregationQueries = [
        {
          name: 'User count aggregation',
          query: () => supabase.rpc('get_user_count')
        },
        {
          name: 'Assessment statistics',
          query: () => supabase.rpc('get_assessment_stats')
        },
        {
          name: 'Couple statistics',
          query: () => supabase.rpc('get_couple_statistics')
        }
      ];

      for (const queryTest of aggregationQueries) {
        const benchmark = await runQueryBenchmark(queryTest.name, queryTest.query, PERF_CONFIG.testDuration.quick);
        benchmark.category = 'latency';
        benchmarkResults.push(benchmark);
      }
    });
  });

  // ===================================================================
  // 2. THROUGHPUT MEASUREMENTS
  // ===================================================================

  describe('Throughput Measurements', () => {
    test('should measure sustainable query throughput', async () => {
      const throughputTests = [
        {
          name: 'Mixed read operations throughput',
          operations: [
            () => supabase.from('user_profiles').select('id').limit(1),
            () => supabase.from('couples').select('id').limit(1),
            () => supabase.from('assessments').select('id').limit(1)
          ]
        },
        {
          name: 'Complex query throughput',
          operations: [
            () => supabase
              .from('couple_members')
              .select('id, user_profiles!inner(first_name)')
              .limit(2)
          ]
        },
        {
          name: 'Write operation throughput',
          operations: [
            () => supabase.from('user_profiles').select('id').eq('id', 'non-existent').limit(1)
            // Using safe read operations instead of actual writes for testing
          ]
        }
      ];

      for (const throughputTest of throughputTests) {
        const benchmark = await runThroughputBenchmark(throughputTest.name, throughputTest.operations, PERF_CONFIG.testDuration.standard);
        benchmark.category = 'throughput';
        benchmarkResults.push(benchmark);
      }
    });

    test('should measure burst capacity', async () => {
      // Test ability to handle sudden traffic spikes
      const burstTest = async () => {
        const burstOperations = Array.from({ length: 100 }, () => 
          supabase.from('user_profiles').select('id').limit(1)
        );
        
        const startTime = Date.now();
        const results = await Promise.allSettled(burstOperations);
        const endTime = Date.now();
        
        const successful = results.filter(r => r.status === 'fulfilled').length;
        const duration = endTime - startTime;
        const throughputQPS = (successful / duration) * 1000;
        
        return {
          totalRequests: burstOperations.length,
          successfulRequests: successful,
          duration,
          throughputQPS
        };
      };

      const burstResults = await burstTest();
      
      const benchmark: PerformanceBenchmark = {
        testName: 'Burst capacity handling',
        category: 'throughput',
        metrics: {
          avgResponseTime: burstResults.duration / burstResults.totalRequests,
          maxResponseTime: burstResults.duration,
          minResponseTime: 0,
          p95ResponseTime: burstResults.duration * 0.95,
          p99ResponseTime: burstResults.duration * 0.99,
          throughputQPS: burstResults.throughputQPS,
          errorRate: (burstResults.totalRequests - burstResults.successfulRequests) / burstResults.totalRequests,
          memoryUsage: process.memoryUsage().heapUsed / 1024 / 1024
        },
        verdict: evaluatePerformance(burstResults.throughputQPS, burstResults.duration / burstResults.totalRequests),
        recommendations: generateRecommendations(burstResults.throughputQPS, burstResults.duration / burstResults.totalRequests),
        rawData: [burstResults]
      };

      benchmarkResults.push(benchmark);
    });
  });

  // ===================================================================
  // 3. SCALABILITY TESTING
  // ===================================================================

  describe('Scalability Testing', () => {
    test('should test performance under increasing concurrency', async () => {
      const concurrencyLevels = [
        PERF_CONFIG.benchmarks.concurrency.light,
        PERF_CONFIG.benchmarks.concurrency.medium,
        PERF_CONFIG.benchmarks.concurrency.heavy
      ];

      for (const concurrency of concurrencyLevels) {
        const scalabilityBenchmark = await runConcurrencyTest(`${concurrency} concurrent connections`, concurrency);
        scalabilityBenchmark.category = 'scalability';
        benchmarkResults.push(scalabilityBenchmark);
      }
    });

    test('should test connection pool efficiency', async () => {
      // Test connection pooling by creating multiple clients
      const poolTest = async (poolSize: number) => {
        const clients = Array.from({ length: poolSize }, () => 
          createClient(PERF_CONFIG.supabaseUrl, PERF_CONFIG.supabaseKey)
        );

        const startTime = Date.now();
        const operations = clients.map(client => 
          client.from('user_profiles').select('id').limit(1)
        );

        const results = await Promise.allSettled(operations);
        const endTime = Date.now();

        const successful = results.filter(r => r.status === 'fulfilled').length;
        const duration = endTime - startTime;

        return {
          poolSize,
          successful,
          duration,
          throughput: (successful / duration) * 1000,
          efficiency: successful / poolSize
        };
      };

      const poolSizes = [5, 10, 20, 50];
      const poolResults = await Promise.all(poolSizes.map(size => poolTest(size)));

      const benchmark: PerformanceBenchmark = {
        testName: 'Connection pool efficiency',
        category: 'scalability',
        metrics: {
          avgResponseTime: poolResults.reduce((sum, r) => sum + r.duration / r.poolSize, 0) / poolResults.length,
          maxResponseTime: Math.max(...poolResults.map(r => r.duration)),
          minResponseTime: Math.min(...poolResults.map(r => r.duration)),
          p95ResponseTime: 0,
          p99ResponseTime: 0,
          throughputQPS: poolResults.reduce((sum, r) => sum + r.throughput, 0) / poolResults.length,
          errorRate: 1 - (poolResults.reduce((sum, r) => sum + r.efficiency, 0) / poolResults.length),
          memoryUsage: process.memoryUsage().heapUsed / 1024 / 1024
        },
        verdict: 'good', // Default verdict
        recommendations: [],
        rawData: poolResults
      };

      // Evaluate pool efficiency
      const avgEfficiency = poolResults.reduce((sum, r) => sum + r.efficiency, 0) / poolResults.length;
      if (avgEfficiency > 0.95) {
        benchmark.verdict = 'excellent';
      } else if (avgEfficiency > 0.9) {
        benchmark.verdict = 'good';
      } else if (avgEfficiency > 0.8) {
        benchmark.verdict = 'acceptable';
      } else {
        benchmark.verdict = 'poor';
        benchmark.recommendations.push('Optimize connection pooling configuration');
      }

      benchmarkResults.push(benchmark);
    });
  });

  // ===================================================================
  // 4. RESOURCE UTILIZATION MONITORING
  // ===================================================================

  describe('Resource Utilization Monitoring', () => {
    test('should monitor memory usage patterns', async () => {
      const memorySnapshots: NodeJS.MemoryUsage[] = [];
      const startMemory = process.memoryUsage();

      // Run memory-intensive operations
      const memoryIntensiveOps = Array.from({ length: 100 }, async (_, index) => {
        const snapshot = process.memoryUsage();
        memorySnapshots.push(snapshot);
        
        return await supabase
          .from('couple_members')
          .select(`
            *,
            user_profiles!inner(*),
            couples!inner(*)
          `)
          .limit(5);
      });

      await Promise.all(memoryIntensiveOps);
      const endMemory = process.memoryUsage();

      const heapGrowth = endMemory.heapUsed - startMemory.heapUsed;
      const maxHeapUsed = Math.max(...memorySnapshots.map(s => s.heapUsed));
      
      const benchmark: PerformanceBenchmark = {
        testName: 'Memory usage patterns',
        category: 'resource',
        metrics: {
          avgResponseTime: 0,
          maxResponseTime: 0,
          minResponseTime: 0,
          p95ResponseTime: 0,
          p99ResponseTime: 0,
          throughputQPS: 0,
          errorRate: 0,
          memoryUsage: endMemory.heapUsed / 1024 / 1024
        },
        verdict: heapGrowth < 50 * 1024 * 1024 ? 'excellent' : 'acceptable', // Less than 50MB growth
        recommendations: heapGrowth > 100 * 1024 * 1024 ? ['Investigate potential memory leaks'] : [],
        rawData: memorySnapshots
      };

      benchmarkResults.push(benchmark);
    });

    test('should monitor query execution patterns', async () => {
      // Monitor query execution time distribution
      const queries = Array.from({ length: 200 }, () =>
        supabase.from('user_profiles').select('id, first_name').limit(Math.floor(Math.random() * 10) + 1)
      );

      const queryTimes: number[] = [];
      
      for (const query of queries) {
        const startTime = Date.now();
        try {
          await query;
          const queryTime = Date.now() - startTime;
          queryTimes.push(queryTime);
        } catch (err) {
          queryTimes.push(Date.now() - startTime);
        }
      }

      const sortedTimes = [...queryTimes].sort((a, b) => a - b);
      const p50 = sortedTimes[Math.floor(sortedTimes.length * 0.5)];
      const p95 = sortedTimes[Math.floor(sortedTimes.length * 0.95)];
      const p99 = sortedTimes[Math.floor(sortedTimes.length * 0.99)];
      const avg = queryTimes.reduce((sum, time) => sum + time, 0) / queryTimes.length;

      const benchmark: PerformanceBenchmark = {
        testName: 'Query execution patterns',
        category: 'resource',
        metrics: {
          avgResponseTime: avg,
          maxResponseTime: Math.max(...queryTimes),
          minResponseTime: Math.min(...queryTimes),
          p95ResponseTime: p95,
          p99ResponseTime: p99,
          throughputQPS: queries.length / (queryTimes.reduce((sum, time) => sum + time, 0) / 1000),
          errorRate: 0,
          memoryUsage: process.memoryUsage().heapUsed / 1024 / 1024
        },
        verdict: evaluatePerformance(0, avg),
        recommendations: generateRecommendations(0, avg),
        rawData: queryTimes
      };

      benchmarkResults.push(benchmark);
    });
  });

  // ===================================================================
  // 5. PERFORMANCE REGRESSION DETECTION
  // ===================================================================

  describe('Performance Regression Detection', () => {
    test('should detect performance regressions vs baseline', async () => {
      // Re-run baseline tests and compare
      const currentMetrics = await establishBaseline();
      
      const regressionChecks = [
        {
          metric: 'avgQueryTime',
          baseline: baselineMetrics.avgQueryTime,
          current: currentMetrics.avgQueryTime,
          threshold: 1.2 // 20% degradation threshold
        },
        {
          metric: 'throughput',
          baseline: baselineMetrics.throughput,
          current: currentMetrics.throughput,
          threshold: 0.8 // 20% throughput reduction threshold
        }
      ];

      let regressionsDetected = 0;
      const regressionDetails: string[] = [];

      for (const check of regressionChecks) {
        const ratio = check.current / check.baseline;
        const isRegression = check.metric === 'throughput' ? ratio < check.threshold : ratio > check.threshold;
        
        if (isRegression) {
          regressionsDetected++;
          const change = ((ratio - 1) * 100).toFixed(1);
          regressionDetails.push(`${check.metric}: ${change}% change from baseline`);
        }
      }

      const benchmark: PerformanceBenchmark = {
        testName: 'Performance regression detection',
        category: 'regression',
        metrics: {
          avgResponseTime: currentMetrics.avgQueryTime,
          maxResponseTime: 0,
          minResponseTime: 0,
          p95ResponseTime: 0,
          p99ResponseTime: 0,
          throughputQPS: currentMetrics.throughput,
          errorRate: 0,
          memoryUsage: process.memoryUsage().heapUsed / 1024 / 1024
        },
        verdict: regressionsDetected === 0 ? 'excellent' : regressionsDetected === 1 ? 'acceptable' : 'poor',
        recommendations: regressionsDetected > 0 ? ['Investigate performance regression causes', ...regressionDetails] : [],
        rawData: [{ baseline: baselineMetrics, current: currentMetrics, regressions: regressionDetails }]
      };

      benchmarkResults.push(benchmark);
    });
  });
});

// ===================================================================
// HELPER FUNCTIONS
// ===================================================================

async function establishBaseline(): Promise<any> {
  console.log('📊 Establishing performance baseline...');
  
  const queries = [
    () => supabase.from('user_profiles').select('id').limit(1),
    () => supabase.from('couples').select('id').limit(1),
    () => supabase.from('assessments').select('id').limit(1)
  ];

  const queryTimes: number[] = [];
  
  for (let i = 0; i < 50; i++) {
    const randomQuery = queries[Math.floor(Math.random() * queries.length)];
    const startTime = Date.now();
    
    try {
      await randomQuery();
      queryTimes.push(Date.now() - startTime);
    } catch (err) {
      queryTimes.push(Date.now() - startTime);
    }
  }

  const avgQueryTime = queryTimes.reduce((sum, time) => sum + time, 0) / queryTimes.length;
  const throughput = (queryTimes.length / (queryTimes.reduce((sum, time) => sum + time, 0) / 1000));

  return {
    avgQueryTime,
    throughput,
    sampleSize: queryTimes.length
  };
}

async function runQueryBenchmark(name: string, queryFn: () => Promise<any>, duration: number): Promise<PerformanceBenchmark> {
  const startTime = Date.now();
  const queryTimes: number[] = [];
  const errors: any[] = [];

  while (Date.now() - startTime < duration) {
    const queryStart = Date.now();
    
    try {
      await queryFn();
      queryTimes.push(Date.now() - queryStart);
    } catch (err) {
      errors.push(err);
      queryTimes.push(Date.now() - queryStart);
    }

    // Small delay to prevent overwhelming
    await new Promise(resolve => setTimeout(resolve, 10));
  }

  const avgResponseTime = queryTimes.reduce((sum, time) => sum + time, 0) / queryTimes.length;
  const sortedTimes = [...queryTimes].sort((a, b) => a - b);
  const p95ResponseTime = sortedTimes[Math.floor(sortedTimes.length * 0.95)];
  const p99ResponseTime = sortedTimes[Math.floor(sortedTimes.length * 0.99)];
  const throughputQPS = (queryTimes.length / duration) * 1000;
  const errorRate = errors.length / queryTimes.length;

  return {
    testName: name,
    category: 'latency',
    metrics: {
      avgResponseTime,
      maxResponseTime: Math.max(...queryTimes),
      minResponseTime: Math.min(...queryTimes),
      p95ResponseTime,
      p99ResponseTime,
      throughputQPS,
      errorRate,
      memoryUsage: process.memoryUsage().heapUsed / 1024 / 1024
    },
    verdict: evaluatePerformance(throughputQPS, avgResponseTime),
    recommendations: generateRecommendations(throughputQPS, avgResponseTime),
    rawData: queryTimes
  };
}

async function runThroughputBenchmark(name: string, operations: (() => Promise<any>)[], duration: number): Promise<PerformanceBenchmark> {
  const startTime = Date.now();
  let totalQueries = 0;
  let successfulQueries = 0;
  const responseTimes: number[] = [];

  while (Date.now() - startTime < duration) {
    const randomOperation = operations[Math.floor(Math.random() * operations.length)];
    const queryStart = Date.now();
    
    try {
      await randomOperation();
      successfulQueries++;
      responseTimes.push(Date.now() - queryStart);
    } catch (err) {
      responseTimes.push(Date.now() - queryStart);
    }
    
    totalQueries++;
    await new Promise(resolve => setTimeout(resolve, 5));
  }

  const actualDuration = Date.now() - startTime;
  const avgResponseTime = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
  const throughputQPS = (successfulQueries / actualDuration) * 1000;
  const errorRate = (totalQueries - successfulQueries) / totalQueries;

  return {
    testName: name,
    category: 'throughput',
    metrics: {
      avgResponseTime,
      maxResponseTime: Math.max(...responseTimes),
      minResponseTime: Math.min(...responseTimes),
      p95ResponseTime: 0,
      p99ResponseTime: 0,
      throughputQPS,
      errorRate,
      memoryUsage: process.memoryUsage().heapUsed / 1024 / 1024
    },
    verdict: evaluatePerformance(throughputQPS, avgResponseTime),
    recommendations: generateRecommendations(throughputQPS, avgResponseTime),
    rawData: responseTimes
  };
}

async function runConcurrencyTest(name: string, concurrency: number): Promise<PerformanceBenchmark> {
  const operations = Array.from({ length: concurrency }, async () => {
    const startTime = Date.now();
    try {
      await supabase.from('user_profiles').select('id').limit(1);
      return { success: true, responseTime: Date.now() - startTime };
    } catch (err) {
      return { success: false, responseTime: Date.now() - startTime, error: err };
    }
  });

  const testStart = Date.now();
  const results = await Promise.allSettled(operations);
  const testDuration = Date.now() - testStart;

  const successfulResults = results
    .filter(r => r.status === 'fulfilled' && (r.value as any).success)
    .map(r => (r.value as any));

  const responseTimes = results
    .filter(r => r.status === 'fulfilled')
    .map(r => (r.value as any).responseTime);

  const avgResponseTime = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
  const throughputQPS = (successfulResults.length / testDuration) * 1000;
  const errorRate = (concurrency - successfulResults.length) / concurrency;

  return {
    testName: name,
    category: 'scalability',
    metrics: {
      avgResponseTime,
      maxResponseTime: Math.max(...responseTimes),
      minResponseTime: Math.min(...responseTimes),
      p95ResponseTime: 0,
      p99ResponseTime: 0,
      throughputQPS,
      errorRate,
      memoryUsage: process.memoryUsage().heapUsed / 1024 / 1024
    },
    verdict: evaluatePerformance(throughputQPS, avgResponseTime),
    recommendations: generateRecommendations(throughputQPS, avgResponseTime),
    rawData: results
  };
}

function evaluatePerformance(throughputQPS: number, avgResponseTime: number): 'excellent' | 'good' | 'acceptable' | 'poor' | 'critical' {
  // Evaluate based on response time primarily
  if (avgResponseTime <= PERF_CONFIG.benchmarks.queryResponseTime.excellent) {
    return 'excellent';
  } else if (avgResponseTime <= PERF_CONFIG.benchmarks.queryResponseTime.good) {
    return 'good';
  } else if (avgResponseTime <= PERF_CONFIG.benchmarks.queryResponseTime.acceptable) {
    return 'acceptable';
  } else if (avgResponseTime <= PERF_CONFIG.benchmarks.queryResponseTime.acceptable * 2) {
    return 'poor';
  } else {
    return 'critical';
  }
}

function generateRecommendations(throughputQPS: number, avgResponseTime: number): string[] {
  const recommendations: string[] = [];

  if (avgResponseTime > PERF_CONFIG.benchmarks.queryResponseTime.acceptable) {
    recommendations.push('Optimize slow queries with proper indexing');
  }
  
  if (avgResponseTime > PERF_CONFIG.benchmarks.queryResponseTime.acceptable * 2) {
    recommendations.push('Consider query restructuring and caching strategies');
  }
  
  if (throughputQPS < PERF_CONFIG.benchmarks.throughput.minimum) {
    recommendations.push('Increase connection pool size and optimize connection handling');
  }
  
  if (avgResponseTime > 1000) {
    recommendations.push('Review database schema design for performance bottlenecks');
  }

  return recommendations;
}

export { PerformanceBenchmark, PERF_CONFIG };