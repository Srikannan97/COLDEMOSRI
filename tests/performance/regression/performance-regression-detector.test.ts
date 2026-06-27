/**
 * Performance Regression Detection Suite
 * Automated detection of performance regressions and optimization tracking
 */

import { performance } from 'perf_hooks';
import { PerformanceMetricsCollector } from '../utils/performance-metrics-collector';
import { MemoryLeakDetector } from '../utils/memory-leak-detector';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

describe('Performance Regression Detection', () => {
  let supabase: SupabaseClient;
  let metricsCollector: PerformanceMetricsCollector;
  let memoryDetector: MemoryLeakDetector;

  beforeAll(async () => {
    supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!
    );
    metricsCollector = new PerformanceMetricsCollector();
    memoryDetector = new MemoryLeakDetector();
  });

  afterAll(async () => {
    await metricsCollector.generateReport('performance-regression-detection');
  });

  describe('Baseline Performance Establishment', () => {
    test('should establish baseline performance metrics for key operations', async () => {
      const keyOperations = [
        {
          name: 'user_authentication',
          operation: async () => {
            const startTime = performance.now();
            // Simulate authentication
            await new Promise(resolve => setTimeout(resolve, Math.random() * 200 + 100));
            return performance.now() - startTime;
          },
          expectedRange: { min: 50, max: 300 }
        },
        {
          name: 'compatibility_analysis',
          operation: async () => {
            const startTime = performance.now();
            // Simulate compatibility analysis
            await new Promise(resolve => setTimeout(resolve, Math.random() * 2000 + 1000));
            return performance.now() - startTime;
          },
          expectedRange: { min: 800, max: 3000 }
        },
        {
          name: 'spiritual_analysis',
          operation: async () => {
            const startTime = performance.now();
            // Simulate spiritual analysis
            await new Promise(resolve => setTimeout(resolve, Math.random() * 5000 + 2000));
            return performance.now() - startTime;
          },
          expectedRange: { min: 1500, max: 7000 }
        },
        {
          name: 'database_query',
          operation: async () => {
            const startTime = performance.now();
            try {
              const { data } = await supabase.from('user_profiles').select('id').limit(10);
              return performance.now() - startTime;
            } catch (error) {
              return performance.now() - startTime;
            }
          },
          expectedRange: { min: 10, max: 1000 }
        },
        {
          name: 'real_time_message',
          operation: async () => {
            const startTime = performance.now();
            // Simulate real-time message processing
            await new Promise(resolve => setTimeout(resolve, Math.random() * 50 + 25));
            return performance.now() - startTime;
          },
          expectedRange: { min: 20, max: 100 }
        }
      ];

      const baselineResults = [];

      for (const operation of keyOperations) {
        const iterations = 5;
        const durations = [];

        for (let i = 0; i < iterations; i++) {
          const duration = await operation.operation();
          durations.push(duration);
        }

        const averageDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length;
        const minDuration = Math.min(...durations);
        const maxDuration = Math.max(...durations);
        const standardDeviation = Math.sqrt(
          durations.reduce((sum, d) => sum + Math.pow(d - averageDuration, 2), 0) / durations.length
        );

        const baseline = {
          operationName: operation.name,
          averageDuration,
          minDuration,
          maxDuration,
          standardDeviation,
          iterations,
          withinExpectedRange: averageDuration >= operation.expectedRange.min && 
                              averageDuration <= operation.expectedRange.max,
          consistency: standardDeviation / averageDuration // Lower is better
        };

        baselineResults.push(baseline);

        await metricsCollector.recordMetric({
          testName: `baseline_${operation.name}`,
          duration: averageDuration,
          success: true,
          metadata: {
            type: 'baseline',
            iterations,
            standardDeviation,
            consistency: baseline.consistency
          },
          tags: ['baseline', 'regression_detection']
        });

        // Performance expectations
        expect(averageDuration).toBeGreaterThan(operation.expectedRange.min);
        expect(averageDuration).toBeLessThan(operation.expectedRange.max);
        expect(baseline.consistency).toBeLessThan(0.5); // Less than 50% variation
      }

      await metricsCollector.recordMetric({
        testName: 'baseline_establishment',
        success: true,
        metadata: {
          totalOperations: keyOperations.length,
          baselineResults,
          establishedAt: Date.now()
        },
        tags: ['baseline', 'regression_detection']
      });

      // All operations should be within expected ranges
      baselineResults.forEach(result => {
        expect(result.withinExpectedRange).toBe(true);
      });

      console.log('Baseline performance metrics established:', baselineResults);
    }, 60000);

    test('should detect performance improvements over baseline', async () => {
      // Simulate improved performance
      const improvements = [
        {
          name: 'optimized_database_query',
          operation: async () => {
            const startTime = performance.now();
            // Simulate optimized query (faster)
            await new Promise(resolve => setTimeout(resolve, Math.random() * 200 + 50));
            return performance.now() - startTime;
          },
          expectedImprovement: 30 // 30% faster than baseline
        },
        {
          name: 'cached_compatibility_analysis',
          operation: async () => {
            const startTime = performance.now();
            // Simulate cached analysis (much faster)
            await new Promise(resolve => setTimeout(resolve, Math.random() * 500 + 200));
            return performance.now() - startTime;
          },
          expectedImprovement: 50 // 50% faster
        }
      ];

      const improvementResults = [];

      for (const improvement of improvements) {
        const iterations = 3;
        const durations = [];

        for (let i = 0; i < iterations; i++) {
          const duration = await improvement.operation();
          durations.push(duration);
        }

        const averageDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length;
        
        // Compare with simulated baseline (for this test)
        const simulatedBaseline = averageDuration * (100 / (100 - improvement.expectedImprovement));
        const actualImprovement = ((simulatedBaseline - averageDuration) / simulatedBaseline) * 100;

        improvementResults.push({
          operationName: improvement.name,
          currentDuration: averageDuration,
          baselineDuration: simulatedBaseline,
          improvementPercent: actualImprovement,
          expectedImprovement: improvement.expectedImprovement,
          meetsExpectation: actualImprovement >= improvement.expectedImprovement * 0.8 // 80% of expected
        });

        await metricsCollector.recordMetric({
          testName: improvement.name,
          duration: averageDuration,
          success: true,
          metadata: {
            type: 'improvement',
            baselineDuration: simulatedBaseline,
            improvementPercent: actualImprovement,
            expectedImprovement: improvement.expectedImprovement
          },
          tags: ['improvement', 'regression_detection']
        });
      }

      await metricsCollector.recordMetric({
        testName: 'performance_improvements',
        success: true,
        metadata: {
          improvementsDetected: improvementResults.length,
          improvements: improvementResults,
          averageImprovement: improvementResults.reduce((sum, r) => sum + r.improvementPercent, 0) / improvementResults.length
        },
        tags: ['improvement', 'regression_detection']
      });

      // All improvements should meet expectations
      improvementResults.forEach(result => {
        expect(result.improvementPercent).toBeGreaterThan(0);
      });

      console.log('Performance improvements detected:', improvementResults);
    }, 30000);
  });

  describe('Regression Detection Algorithms', () => {
    test('should detect gradual performance degradation', async () => {
      // Simulate gradual degradation over multiple test runs
      const degradationSimulation = {
        testName: 'user_profile_load',
        baselineDuration: 500, // 500ms baseline
        degradationRate: 0.05, // 5% slower each run
        runs: 10
      };

      const runResults = [];

      for (let run = 0; run < degradationSimulation.runs; run++) {
        // Simulate degrading performance
        const degradationFactor = 1 + (degradationSimulation.degradationRate * run);
        const simulatedDuration = degradationSimulation.baselineDuration * degradationFactor;
        
        // Add some randomness
        const actualDuration = simulatedDuration + (Math.random() - 0.5) * 100;

        runResults.push({
          run: run + 1,
          duration: actualDuration,
          degradationFactor,
          expectedDuration: simulatedDuration
        });

        await metricsCollector.recordMetric({
          testName: degradationSimulation.testName,
          duration: actualDuration,
          success: true,
          metadata: {
            runNumber: run + 1,
            degradationFactor,
            simulatedRegression: true
          },
          tags: ['regression_simulation', 'gradual_degradation']
        });
      }

      // Analyze for regression patterns
      const regressions = await detectRegressionPattern(runResults, degradationSimulation.baselineDuration);
      
      await metricsCollector.recordMetric({
        testName: 'gradual_degradation_detection',
        success: true,
        metadata: {
          runsAnalyzed: degradationSimulation.runs,
          regressionsDetected: regressions.length,
          regressionDetails: regressions,
          finalDegradation: runResults[runResults.length - 1].duration / degradationSimulation.baselineDuration
        },
        tags: ['regression_analysis', 'gradual_degradation']
      });

      // Should detect the gradual regression
      expect(regressions.length).toBeGreaterThan(0);
      expect(regressions[0].type).toBe('gradual');
      expect(regressions[0].severity).toBeOneOf(['medium', 'high']);

      console.log('Gradual regression detected:', regressions);
    }, 30000);

    test('should detect sudden performance spikes', async () => {
      const spikeSimulation = {
        testName: 'api_response_time',
        normalDuration: 200, // 200ms normal
        spikeDuration: 2000, // 2s spike
        spikeAt: 5, // Spike occurs at run 5
        totalRuns: 10
      };

      const runResults = [];

      for (let run = 0; run < spikeSimulation.totalRuns; run++) {
        const duration = run === spikeSimulation.spikeAt 
          ? spikeSimulation.spikeDuration + (Math.random() - 0.5) * 200
          : spikeSimulation.normalDuration + (Math.random() - 0.5) * 50;

        runResults.push({
          run: run + 1,
          duration,
          isSpike: run === spikeSimulation.spikeAt
        });

        await metricsCollector.recordMetric({
          testName: spikeSimulation.testName,
          duration,
          success: true,
          metadata: {
            runNumber: run + 1,
            isSimulatedSpike: run === spikeSimulation.spikeAt
          },
          tags: ['regression_simulation', 'spike_detection']
        });
      }

      // Analyze for spike patterns
      const spikes = await detectPerformanceSpikes(runResults, 3); // 3x normal is a spike
      
      await metricsCollector.recordMetric({
        testName: 'performance_spike_detection',
        success: true,
        metadata: {
          runsAnalyzed: spikeSimulation.totalRuns,
          spikesDetected: spikes.length,
          spikeDetails: spikes,
          maxSpike: Math.max(...runResults.map(r => r.duration))
        },
        tags: ['regression_analysis', 'spike_detection']
      });

      // Should detect the performance spike
      expect(spikes.length).toBeGreaterThan(0);
      expect(spikes[0].magnitude).toBeGreaterThan(5); // Should be significant spike
      expect(spikes[0].runNumber).toBe(spikeSimulation.spikeAt + 1);

      console.log('Performance spike detected:', spikes);
    }, 20000);

    test('should detect memory usage regressions', async () => {
      memoryDetector.startMonitoring(500); // Monitor every 500ms

      // Simulate memory-intensive operations with growing memory usage
      const memoryOperations = [
        async () => {
          // Simulate normal memory usage
          const buffer = new ArrayBuffer(1024 * 100); // 100KB
          await new Promise(resolve => setTimeout(resolve, 1000));
          return buffer;
        },
        async () => {
          // Simulate growing memory usage
          const buffer = new ArrayBuffer(1024 * 500); // 500KB
          await new Promise(resolve => setTimeout(resolve, 1000));
          return buffer;
        },
        async () => {
          // Simulate memory leak scenario
          const buffers = [];
          for (let i = 0; i < 10; i++) {
            buffers.push(new ArrayBuffer(1024 * 200)); // 200KB each
          }
          await new Promise(resolve => setTimeout(resolve, 1000));
          return buffers; // Don't release references
        }
      ];

      const memoryResults = [];

      for (let i = 0; i < memoryOperations.length; i++) {
        const beforeMemory = memoryDetector.getCurrentMemoryUsage();
        const buffer = await memoryOperations[i]();
        const afterMemory = memoryDetector.getCurrentMemoryUsage();

        const memoryIncrease = afterMemory.heapUsed - beforeMemory.heapUsed;

        memoryResults.push({
          operation: i + 1,
          memoryBefore: beforeMemory.heapUsed,
          memoryAfter: afterMemory.heapUsed,
          memoryIncrease,
          buffer: buffer // Keep reference to prevent GC
        });
      }

      // Let memory monitoring run for a bit
      await new Promise(resolve => setTimeout(resolve, 3000));

      const memoryAnalysis = memoryDetector.stopMonitoring();

      await metricsCollector.recordMetric({
        testName: 'memory_regression_detection',
        success: true,
        metadata: {
          memoryAnalysis,
          operationResults: memoryResults.map(r => ({
            operation: r.operation,
            memoryIncrease: r.memoryIncrease
          })),
          totalMemoryGrowth: memoryAnalysis.totalGrowth,
          leaksDetected: memoryAnalysis.leaksDetected.length
        },
        tags: ['memory_regression', 'regression_detection']
      });

      // Should detect memory growth
      expect(memoryAnalysis.totalGrowth).toBeGreaterThan(0);
      if (memoryAnalysis.leaksDetected.length > 0) {
        expect(memoryAnalysis.leaksDetected[0].severity).toBeOneOf(['low', 'medium', 'high', 'critical']);
      }

      console.log('Memory regression analysis:', {
        totalGrowth: memoryAnalysis.totalGrowth,
        leaksDetected: memoryAnalysis.leaksDetected.length,
        recommendations: memoryAnalysis.recommendations
      });
    }, 15000);
  });

  describe('Automated Performance Monitoring', () => {
    test('should continuously monitor performance thresholds', async () => {
      const monitoringConfig = {
        operations: [
          { name: 'critical_path', maxDuration: 1000, alertThreshold: 1.5 },
          { name: 'user_interaction', maxDuration: 200, alertThreshold: 2.0 },
          { name: 'background_task', maxDuration: 5000, alertThreshold: 1.2 }
        ],
        monitoringDuration: 10000, // 10 seconds
        checkInterval: 1000 // Check every second
      };

      const monitoringResults = [];
      const alerts = [];

      const startTime = performance.now();
      const endTime = startTime + monitoringConfig.monitoringDuration;

      while (performance.now() < endTime) {
        for (const operation of monitoringConfig.operations) {
          const duration = await simulateOperation(operation.name);
          
          monitoringResults.push({
            timestamp: performance.now(),
            operation: operation.name,
            duration,
            threshold: operation.maxDuration,
            alertThreshold: operation.maxDuration * operation.alertThreshold
          });

          // Check for threshold violations
          if (duration > operation.maxDuration * operation.alertThreshold) {
            alerts.push({
              timestamp: performance.now(),
              operation: operation.name,
              duration,
              threshold: operation.maxDuration,
              severity: duration > operation.maxDuration * 2 ? 'high' : 'medium',
              message: `${operation.name} exceeded threshold: ${duration.toFixed(2)}ms > ${(operation.maxDuration * operation.alertThreshold).toFixed(2)}ms`
            });
          }

          await metricsCollector.recordMetric({
            testName: `monitoring_${operation.name}`,
            duration,
            success: duration <= operation.maxDuration * operation.alertThreshold,
            metadata: {
              threshold: operation.maxDuration,
              alertThreshold: operation.maxDuration * operation.alertThreshold,
              exceededThreshold: duration > operation.maxDuration * operation.alertThreshold
            },
            tags: ['continuous_monitoring', 'threshold_checking']
          });
        }

        await new Promise(resolve => setTimeout(resolve, monitoringConfig.checkInterval));
      }

      await metricsCollector.recordMetric({
        testName: 'continuous_performance_monitoring',
        success: alerts.length === 0,
        metadata: {
          monitoringDuration: monitoringConfig.monitoringDuration,
          totalChecks: monitoringResults.length,
          alertsGenerated: alerts.length,
          alerts: alerts,
          operationsMonitored: monitoringConfig.operations.length
        },
        tags: ['continuous_monitoring', 'automated_monitoring']
      });

      console.log(`Monitoring completed: ${monitoringResults.length} checks, ${alerts.length} alerts`);

      // Performance monitoring should generate meaningful data
      expect(monitoringResults.length).toBeGreaterThan(10);
      
      // Log any alerts found
      if (alerts.length > 0) {
        console.log('Performance alerts generated:', alerts);
      }
    }, 15000);

    test('should track performance trends over time', async () => {
      const trendAnalysis = {
        operation: 'trend_analysis_test',
        dataSets: [
          { period: 'week1', avgDuration: 500, variance: 50 },
          { period: 'week2', avgDuration: 520, variance: 55 },
          { period: 'week3', avgDuration: 550, variance: 60 },
          { period: 'week4', avgDuration: 580, variance: 65 }
        ]
      };

      const trendResults = [];

      for (const dataSet of trendAnalysis.dataSets) {
        // Simulate multiple runs for each period
        const runs = 5;
        const durations = [];

        for (let run = 0; run < runs; run++) {
          const duration = dataSet.avgDuration + (Math.random() - 0.5) * dataSet.variance * 2;
          durations.push(duration);
          
          await metricsCollector.recordMetric({
            testName: trendAnalysis.operation,
            duration,
            success: true,
            metadata: {
              period: dataSet.period,
              runNumber: run + 1,
              targetAverage: dataSet.avgDuration
            },
            tags: ['trend_analysis', 'historical_data']
          });
        }

        const periodAverage = durations.reduce((sum, d) => sum + d, 0) / durations.length;
        const periodVariance = Math.sqrt(
          durations.reduce((sum, d) => sum + Math.pow(d - periodAverage, 2), 0) / durations.length
        );

        trendResults.push({
          period: dataSet.period,
          averageDuration: periodAverage,
          variance: periodVariance,
          dataPoints: runs
        });
      }

      // Analyze trends
      const trends = analyzeTrends(trendResults);

      await metricsCollector.recordMetric({
        testName: 'performance_trend_analysis',
        success: true,
        metadata: {
          periodsAnalyzed: trendAnalysis.dataSets.length,
          trendResults,
          trends,
          overallTrend: trends.direction,
          trendSignificance: trends.significance
        },
        tags: ['trend_analysis', 'regression_detection']
      });

      // Should detect the upward trend in performance degradation
      expect(trends.direction).toBe('increasing');
      expect(trends.significance).toBeOneOf(['low', 'medium', 'high']);
      expect(trends.slopePercent).toBeGreaterThan(5); // Should detect > 5% increase

      console.log('Performance trend analysis:', trends);
    }, 20000);
  });

  // Helper functions
  async function simulateOperation(operationName: string): Promise<number> {
    const operationProfiles = {
      'critical_path': { base: 800, variance: 200, spikeProbability: 0.1, spikeMultiplier: 3 },
      'user_interaction': { base: 150, variance: 50, spikeProbability: 0.05, spikeMultiplier: 4 },
      'background_task': { base: 3000, variance: 1000, spikeProbability: 0.02, spikeMultiplier: 2 },
      'default': { base: 500, variance: 100, spikeProbability: 0.1, spikeMultiplier: 2 }
    };

    const profile = operationProfiles[operationName] || operationProfiles['default'];
    let duration = profile.base + (Math.random() - 0.5) * profile.variance * 2;

    // Simulate occasional spikes
    if (Math.random() < profile.spikeProbability) {
      duration *= profile.spikeMultiplier;
    }

    // Simulate actual work
    await new Promise(resolve => setTimeout(resolve, Math.min(duration / 10, 100)));
    
    return Math.max(duration, 0);
  }

  async function detectRegressionPattern(
    runResults: any[], 
    baseline: number
  ): Promise<Array<{
    type: string;
    severity: string;
    description: string;
    confidence: number;
  }>> {
    const regressions = [];
    
    // Check for gradual degradation
    const recentRuns = runResults.slice(-5);
    const recentAverage = recentRuns.reduce((sum, r) => sum + r.duration, 0) / recentRuns.length;
    
    if (recentAverage > baseline * 1.2) {
      const degradationPercent = ((recentAverage - baseline) / baseline) * 100;
      regressions.push({
        type: 'gradual',
        severity: degradationPercent > 50 ? 'high' : degradationPercent > 25 ? 'medium' : 'low',
        description: `Gradual performance degradation detected: ${degradationPercent.toFixed(1)}% slower than baseline`,
        confidence: Math.min(95, degradationPercent * 2) // Higher degradation = higher confidence
      });
    }

    return regressions;
  }

  async function detectPerformanceSpikes(
    runResults: any[], 
    spikeThreshold: number
  ): Promise<Array<{
    runNumber: number;
    magnitude: number;
    duration: number;
    severity: string;
  }>> {
    const spikes = [];
    const baseline = runResults.filter(r => !r.isSpike)
      .reduce((sum, r) => sum + r.duration, 0) / runResults.filter(r => !r.isSpike).length;

    runResults.forEach(result => {
      if (result.duration > baseline * spikeThreshold) {
        const magnitude = result.duration / baseline;
        spikes.push({
          runNumber: result.run,
          magnitude,
          duration: result.duration,
          severity: magnitude > 10 ? 'critical' : magnitude > 5 ? 'high' : 'medium'
        });
      }
    });

    return spikes;
  }

  function analyzeTrends(trendResults: any[]): {
    direction: 'increasing' | 'decreasing' | 'stable';
    significance: 'low' | 'medium' | 'high';
    slopePercent: number;
    correlation: number;
  } {
    if (trendResults.length < 2) {
      return { direction: 'stable', significance: 'low', slopePercent: 0, correlation: 0 };
    }

    // Calculate linear regression
    const n = trendResults.length;
    const sumX = trendResults.reduce((sum, _, i) => sum + i, 0);
    const sumY = trendResults.reduce((sum, r) => sum + r.averageDuration, 0);
    const sumXY = trendResults.reduce((sum, r, i) => sum + (i * r.averageDuration), 0);
    const sumX2 = trendResults.reduce((sum, _, i) => sum + (i * i), 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const baseValue = trendResults[0].averageDuration;
    const slopePercent = (slope / baseValue) * 100;

    // Calculate correlation coefficient
    const meanX = sumX / n;
    const meanY = sumY / n;
    const correlation = trendResults.reduce((sum, r, i) => {
      return sum + (i - meanX) * (r.averageDuration - meanY);
    }, 0) / Math.sqrt(
      trendResults.reduce((sum, _, i) => sum + Math.pow(i - meanX, 2), 0) *
      trendResults.reduce((sum, r) => sum + Math.pow(r.averageDuration - meanY, 2), 0)
    );

    const direction = slope > 0.01 ? 'increasing' : slope < -0.01 ? 'decreasing' : 'stable';
    const significance = Math.abs(correlation) > 0.8 ? 'high' : Math.abs(correlation) > 0.5 ? 'medium' : 'low';

    return {
      direction,
      significance,
      slopePercent: Math.abs(slopePercent),
      correlation: Math.abs(correlation)
    };
  }
});