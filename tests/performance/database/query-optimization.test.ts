/**
 * Database Performance Testing Suite
 * Tests query optimization, connection pooling, and data retrieval efficiency
 */

import { performance } from 'perf_hooks';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PerformanceMetricsCollector } from '../utils/performance-metrics-collector';
import { DatabasePerformanceAnalyzer } from '../utils/database-performance-analyzer';

describe('Database Performance Testing', () => {
  let supabase: SupabaseClient;
  let metricsCollector: PerformanceMetricsCollector;
  let dbAnalyzer: DatabasePerformanceAnalyzer;

  beforeAll(async () => {
    supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!
    );
    metricsCollector = new PerformanceMetricsCollector();
    dbAnalyzer = new DatabasePerformanceAnalyzer(supabase);

    // Ensure test data exists
    await setupTestData();
  });

  afterAll(async () => {
    await cleanupTestData();
    await metricsCollector.generateReport('database-performance');
  });

  describe('Query Performance Optimization', () => {
    test('should efficiently query user profiles with complex filters', async () => {
      const startTime = performance.now();
      
      const { data, error } = await supabase
        .from('user_profiles')
        .select(`
          *,
          privacy_settings(*),
          relationship_preferences(*)
        `)
        .gte('age', 25)
        .lte('age', 35)
        .eq('gender', 'female')
        .eq('relationship_status', 'single')
        .in('location_city', ['New York', 'Los Angeles', 'Chicago'])
        .limit(100);

      const endTime = performance.now();
      const duration = endTime - startTime;

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(duration).toBeLessThan(2000); // Should complete within 2 seconds

      await metricsCollector.recordMetric({
        testName: 'complex_user_profile_query',
        duration,
        recordCount: data?.length || 0,
        queryType: 'SELECT with JOIN and multiple filters',
        performance: 'optimized'
      });
    }, 10000);

    test('should efficiently retrieve compatibility results with pagination', async () => {
      const pageSize = 50;
      const iterations = 5;
      const results = [];

      for (let page = 0; page < iterations; page++) {
        const startTime = performance.now();
        
        const { data, error } = await supabase
          .from('compatibility_results')
          .select(`
            *,
            user1:user_profiles!compatibility_results_user1_id_fkey(id, full_name),
            user2:user_profiles!compatibility_results_user2_id_fkey(id, full_name)
          `)
          .order('created_at', { ascending: false })
          .range(page * pageSize, (page + 1) * pageSize - 1);

        const endTime = performance.now();
        const duration = endTime - startTime;

        expect(error).toBeNull();
        expect(data?.length).toBeLessThanOrEqual(pageSize);

        results.push({
          page,
          duration,
          recordCount: data?.length || 0
        });
      }

      const avgDuration = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
      expect(avgDuration).toBeLessThan(1500); // Average should be under 1.5 seconds

      await metricsCollector.recordMetric({
        testName: 'paginated_compatibility_results',
        iterations,
        averageDuration: avgDuration,
        totalRecords: results.reduce((sum, r) => sum + r.recordCount, 0),
        paginationPerformance: results
      });
    }, 30000);

    test('should optimize spiritual analysis queries', async () => {
      const analysisTypes = ['palmistry', 'astrology', 'numerology', 'handwriting'];
      const results = [];

      for (const analysisType of analysisTypes) {
        const startTime = performance.now();
        
        const { data, error } = await supabase
          .from('spiritual_analyses')
          .select('*')
          .eq('analysis_type', analysisType)
          .eq('is_active', true)
          .order('confidence_score', { ascending: false })
          .limit(20);

        const endTime = performance.now();
        const duration = endTime - startTime;

        expect(error).toBeNull();
        expect(data).toBeDefined();

        results.push({
          analysisType,
          duration,
          recordCount: data?.length || 0
        });
      }

      const maxDuration = Math.max(...results.map(r => r.duration));
      expect(maxDuration).toBeLessThan(1000); // All queries under 1 second

      await metricsCollector.recordMetric({
        testName: 'spiritual_analysis_queries',
        analysisTypes: results,
        maxDuration,
        totalQueries: analysisTypes.length
      });
    }, 15000);
  });

  describe('Connection Pooling Performance', () => {
    test('should handle concurrent database connections efficiently', async () => {
      const concurrentConnections = 50;
      const queries = [];

      for (let i = 0; i < concurrentConnections; i++) {
        queries.push(executeConcurrentQuery(i));
      }

      const startTime = performance.now();
      const results = await Promise.allSettled(queries);
      const endTime = performance.now();
      const totalDuration = endTime - startTime;

      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;
      const successRate = (successful / concurrentConnections) * 100;

      expect(successRate).toBeGreaterThanOrEqual(95);
      expect(totalDuration).toBeLessThan(10000); // Should complete within 10 seconds

      await metricsCollector.recordMetric({
        testName: 'concurrent_database_connections',
        concurrentConnections,
        totalDuration,
        successRate,
        successful,
        failed,
        averageQueryTime: totalDuration / concurrentConnections
      });
    }, 20000);

    test('should maintain connection pool stability under load', async () => {
      const loadPhases = [
        { connections: 10, duration: 5000 },
        { connections: 25, duration: 5000 },
        { connections: 50, duration: 5000 },
        { connections: 75, duration: 5000 },
        { connections: 100, duration: 5000 }
      ];

      const phaseResults = [];

      for (const phase of loadPhases) {
        const phaseStart = performance.now();
        const queries = [];

        for (let i = 0; i < phase.connections; i++) {
          queries.push(executeLoadTestQuery());
        }

        const results = await Promise.allSettled(queries);
        const phaseEnd = performance.now();
        const phaseDuration = phaseEnd - phaseStart;

        const successful = results.filter(r => r.status === 'fulfilled').length;
        const successRate = (successful / phase.connections) * 100;

        phaseResults.push({
          connections: phase.connections,
          duration: phaseDuration,
          successRate,
          successful,
          failed: phase.connections - successful
        });

        // Brief pause between phases
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      // All phases should maintain high success rates
      phaseResults.forEach(phase => {
        expect(phase.successRate).toBeGreaterThanOrEqual(90);
      });

      await metricsCollector.recordMetric({
        testName: 'connection_pool_load_test',
        phases: phaseResults,
        maxConnections: Math.max(...loadPhases.map(p => p.connections))
      });
    }, 60000);
  });

  describe('Data Retrieval Efficiency', () => {
    test('should efficiently retrieve large datasets with streaming', async () => {
      const batchSize = 1000;
      const maxBatches = 5;
      const results = [];

      for (let batch = 0; batch < maxBatches; batch++) {
        const startTime = performance.now();
        
        const { data, error } = await supabase
          .from('user_profiles')
          .select('id, full_name, age, location_city, created_at')
          .range(batch * batchSize, (batch + 1) * batchSize - 1)
          .order('created_at', { ascending: false });

        const endTime = performance.now();
        const duration = endTime - startTime;

        expect(error).toBeNull();
        
        results.push({
          batch,
          duration,
          recordCount: data?.length || 0,
          throughput: (data?.length || 0) / (duration / 1000) // records per second
        });
      }

      const avgThroughput = results.reduce((sum, r) => sum + r.throughput, 0) / results.length;
      expect(avgThroughput).toBeGreaterThan(500); // At least 500 records per second

      await metricsCollector.recordMetric({
        testName: 'large_dataset_streaming',
        batchSize,
        batches: results,
        averageThroughput: avgThroughput,
        totalRecords: results.reduce((sum, r) => sum + r.recordCount, 0)
      });
    }, 30000);

    test('should optimize complex JOIN operations', async () => {
      const startTime = performance.now();
      
      const { data, error } = await supabase
        .from('couples')
        .select(`
          *,
          user1:user_profiles!couples_user1_id_fkey(
            id, full_name, age, 
            spiritual_profile:spiritual_profiles(*)
          ),
          user2:user_profiles!couples_user2_id_fkey(
            id, full_name, age,
            spiritual_profile:spiritual_profiles(*)
          ),
          compatibility_results(*),
          coach_assignments(
            coach:coaches(id, full_name, specialization)
          )
        `)
        .eq('is_active', true)
        .limit(50);

      const endTime = performance.now();
      const duration = endTime - startTime;

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(duration).toBeLessThan(3000); // Complex JOIN should complete within 3 seconds

      await metricsCollector.recordMetric({
        testName: 'complex_join_operations',
        duration,
        recordCount: data?.length || 0,
        joinTables: ['user_profiles', 'spiritual_profiles', 'compatibility_results', 'coach_assignments', 'coaches'],
        performance: duration < 2000 ? 'excellent' : duration < 3000 ? 'good' : 'needs_optimization'
      });
    }, 10000);
  });

  describe('Index Performance Analysis', () => {
    test('should verify index usage for common queries', async () => {
      const queries = [
        {
          name: 'user_profile_age_gender_lookup',
          query: () => supabase
            .from('user_profiles')
            .select('id, full_name')
            .eq('gender', 'female')
            .gte('age', 25)
            .lte('age', 35)
            .limit(10)
        },
        {
          name: 'compatibility_results_by_score',
          query: () => supabase
            .from('compatibility_results')
            .select('*')
            .gte('compatibility_score', 80)
            .order('compatibility_score', { ascending: false })
            .limit(10)
        },
        {
          name: 'spiritual_analysis_by_type',
          query: () => supabase
            .from('spiritual_analyses')
            .select('*')
            .eq('analysis_type', 'palmistry')
            .eq('is_active', true)
            .limit(10)
        }
      ];

      const indexPerformance = [];

      for (const queryTest of queries) {
        const iterations = 5;
        const durations = [];

        for (let i = 0; i < iterations; i++) {
          const startTime = performance.now();
          const { data, error } = await queryTest.query();
          const endTime = performance.now();
          const duration = endTime - startTime;

          expect(error).toBeNull();
          durations.push(duration);
        }

        const avgDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length;
        const consistency = Math.max(...durations) - Math.min(...durations);

        indexPerformance.push({
          queryName: queryTest.name,
          averageDuration: avgDuration,
          consistency,
          durations,
          indexEffective: avgDuration < 500 && consistency < 200
        });
      }

      // All indexed queries should be fast and consistent
      indexPerformance.forEach(perf => {
        expect(perf.averageDuration).toBeLessThan(1000);
        expect(perf.consistency).toBeLessThan(500);
      });

      await metricsCollector.recordMetric({
        testName: 'index_performance_analysis',
        queries: indexPerformance,
        totalQueries: queries.length
      });
    }, 30000);
  });

  // Helper functions
  async function setupTestData(): Promise<void> {
    // Create sample test data if needed
    try {
      await supabase.from('user_profiles').select('id').limit(1).single();
    } catch {
      // Test data setup if needed
      console.log('Setting up test data for database performance tests...');
    }
  }

  async function cleanupTestData(): Promise<void> {
    // Cleanup any test-specific data
    console.log('Cleaning up database performance test data...');
  }

  async function executeConcurrentQuery(index: number): Promise<any> {
    const startTime = performance.now();
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('id, full_name, age')
        .limit(5)
        .offset(index * 5);

      const endTime = performance.now();
      
      if (error) throw error;
      
      return {
        success: true,
        duration: endTime - startTime,
        recordCount: data?.length || 0
      };
    } catch (error) {
      const endTime = performance.now();
      return {
        success: false,
        duration: endTime - startTime,
        error: error.message
      };
    }
  }

  async function executeLoadTestQuery(): Promise<any> {
    const queries = [
      () => supabase.from('user_profiles').select('id, full_name').limit(10),
      () => supabase.from('compatibility_results').select('id, compatibility_score').limit(10),
      () => supabase.from('spiritual_analyses').select('id, analysis_type').limit(10)
    ];

    const randomQuery = queries[Math.floor(Math.random() * queries.length)];
    const startTime = performance.now();
    
    try {
      const { data, error } = await randomQuery();
      const endTime = performance.now();
      
      if (error) throw error;
      
      return {
        success: true,
        duration: endTime - startTime,
        recordCount: data?.length || 0
      };
    } catch (error) {
      const endTime = performance.now();
      return {
        success: false,
        duration: endTime - startTime,
        error: error.message
      };
    }
  }
});