/**
 * Performance Testing Setup
 * Global setup and teardown for performance tests
 */

import { performance } from 'perf_hooks';
import { PerformanceMetricsCollector } from '../utils/performance-metrics-collector';
import { MemoryLeakDetector } from '../utils/memory-leak-detector';

// Global test state
declare global {
  var __PERFORMANCE_METRICS_COLLECTOR__: PerformanceMetricsCollector;
  var __MEMORY_LEAK_DETECTOR__: MemoryLeakDetector;
  var __PERFORMANCE_TEST_START_TIME__: number;
  var __CURRENT_TEST_CONTEXT__: {
    testName: string;
    startTime: number;
    category: string;
  };
}

// Initialize global performance utilities
global.__PERFORMANCE_METRICS_COLLECTOR__ = new PerformanceMetricsCollector();
global.__MEMORY_LEAK_DETECTOR__ = new MemoryLeakDetector();
global.__PERFORMANCE_TEST_START_TIME__ = performance.now();

// Performance test environment configuration
const PERFORMANCE_CONFIG = {
  // Memory thresholds
  memoryWarningThreshold: 100 * 1024 * 1024, // 100MB
  memoryCriticalThreshold: 500 * 1024 * 1024, // 500MB
  
  // Timing thresholds
  testTimeoutWarning: 60000, // 1 minute
  testTimeoutCritical: 300000, // 5 minutes
  
  // GC configuration
  enableGC: process.argv.includes('--expose-gc'),
  
  // Monitoring intervals
  memoryMonitoringInterval: 5000, // 5 seconds
  performanceReportingInterval: 30000, // 30 seconds
  
  // Test isolation
  clearCacheBetweenTests: true,
  resetMetricsBetweenSuites: false,
  
  // Error handling
  failOnMemoryLeak: false,
  failOnPerformanceRegression: false,
  
  // Reporting
  generateDetailedReports: true,
  saveRawMetrics: true
};

// Setup before each test
beforeEach(async () => {
  const testName = expect.getState().currentTestName || 'unknown-test';
  const category = extractCategoryFromTestPath(expect.getState().testPath || '');
  
  global.__CURRENT_TEST_CONTEXT__ = {
    testName,
    startTime: performance.now(),
    category
  };

  // Clear caches if configured
  if (PERFORMANCE_CONFIG.clearCacheBetweenTests) {
    // Clear any global caches
    if (global.gc && PERFORMANCE_CONFIG.enableGC) {
      global.gc();
    }
  }

  // Start memory monitoring for the test
  if (category.includes('memory') || category.includes('leak')) {
    global.__MEMORY_LEAK_DETECTOR__.startMonitoring(1000);
  }

  // Record test start
  await global.__PERFORMANCE_METRICS_COLLECTOR__.recordMetric({
    testName: `${testName}_start`,
    success: true,
    metadata: {
      category,
      startTime: global.__CURRENT_TEST_CONTEXT__.startTime,
      memoryUsage: process.memoryUsage(),
      testType: 'test_lifecycle'
    },
    tags: ['test_start', category]
  });
});

// Cleanup after each test
afterEach(async () => {
  const context = global.__CURRENT_TEST_CONTEXT__;
  if (!context) return;

  const endTime = performance.now();
  const testDuration = endTime - context.startTime;
  const testState = expect.getState();
  const testPassed = !testState.suppressedErrors?.length;

  // Stop memory monitoring if it was started
  let memoryAnalysis = null;
  if (global.__MEMORY_LEAK_DETECTOR__ && 
      (context.category.includes('memory') || context.category.includes('leak'))) {
    try {
      memoryAnalysis = global.__MEMORY_LEAK_DETECTOR__.stopMonitoring();
    } catch (error) {
      console.warn('Failed to stop memory monitoring:', error.message);
    }
  }

  // Record test completion
  await global.__PERFORMANCE_METRICS_COLLECTOR__.recordMetric({
    testName: `${context.testName}_complete`,
    duration: testDuration,
    success: testPassed,
    metadata: {
      category: context.category,
      testDuration,
      memoryAnalysis,
      finalMemoryUsage: process.memoryUsage(),
      testType: 'test_lifecycle',
      performanceWarnings: checkPerformanceWarnings(testDuration, memoryAnalysis)
    },
    tags: ['test_complete', context.category, testPassed ? 'passed' : 'failed']
  });

  // Check for performance issues
  const warnings = checkPerformanceWarnings(testDuration, memoryAnalysis);
  if (warnings.length > 0) {
    console.warn(`Performance warnings for ${context.testName}:`, warnings);
  }

  // Force garbage collection between tests if available
  if (global.gc && PERFORMANCE_CONFIG.enableGC) {
    global.gc();
  }
});

// Setup before test suite
beforeAll(async () => {
  console.log('🚀 Starting Performance Test Suite');
  console.log(`Memory monitoring: ${PERFORMANCE_CONFIG.enableGC ? 'Enabled' : 'Disabled'}`);
  console.log(`Test timeout: ${PERFORMANCE_CONFIG.testTimeoutWarning}ms warning, ${PERFORMANCE_CONFIG.testTimeoutCritical}ms critical`);
  
  // Record suite start
  await global.__PERFORMANCE_METRICS_COLLECTOR__.recordMetric({
    testName: 'test_suite_start',
    success: true,
    metadata: {
      suiteStartTime: global.__PERFORMANCE_TEST_START_TIME__,
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
      memoryUsage: process.memoryUsage(),
      performanceConfig: PERFORMANCE_CONFIG
    },
    tags: ['suite_start', 'system_info']
  });

  // Start periodic performance monitoring
  startPeriodicMonitoring();
});

// Cleanup after test suite
afterAll(async () => {
  const suiteEndTime = performance.now();
  const totalSuiteDuration = suiteEndTime - global.__PERFORMANCE_TEST_START_TIME__;

  console.log('🏁 Performance Test Suite Completed');
  console.log(`Total suite duration: ${Math.round(totalSuiteDuration)}ms`);

  // Stop periodic monitoring
  stopPeriodicMonitoring();

  // Record suite completion
  await global.__PERFORMANCE_METRICS_COLLECTOR__.recordMetric({
    testName: 'test_suite_complete',
    duration: totalSuiteDuration,
    success: true,
    metadata: {
      totalDuration: totalSuiteDuration,
      finalMemoryUsage: process.memoryUsage(),
      testType: 'suite_lifecycle'
    },
    tags: ['suite_complete', 'performance_summary']
  });

  // Generate final performance report
  if (PERFORMANCE_CONFIG.generateDetailedReports) {
    try {
      const report = await global.__PERFORMANCE_METRICS_COLLECTOR__.generateReport('performance-test-suite');
      console.log(`📊 Performance report generated: ${report.reportId}`);
      console.log(`Performance Score: ${report.summary.performanceScore}/100`);
      
      if (report.analysis.regressions.length > 0) {
        console.warn(`⚠️ ${report.analysis.regressions.length} performance regressions detected`);
      }
      
      if (report.analysis.bottlenecks.length > 0) {
        console.warn(`🔍 ${report.analysis.bottlenecks.length} performance bottlenecks identified`);
      }
    } catch (error) {
      console.error('Failed to generate performance report:', error.message);
    }
  }

  // Final cleanup
  if (global.gc && PERFORMANCE_CONFIG.enableGC) {
    global.gc();
  }
});

// Periodic monitoring
let monitoringInterval: NodeJS.Timeout | null = null;

function startPeriodicMonitoring(): void {
  if (monitoringInterval) return;

  monitoringInterval = setInterval(async () => {
    const memUsage = process.memoryUsage();
    
    await global.__PERFORMANCE_METRICS_COLLECTOR__.recordMetric({
      testName: 'periodic_system_monitoring',
      success: true,
      metadata: {
        timestamp: performance.now(),
        memoryUsage: memUsage,
        uptime: process.uptime(),
        cpuUsage: process.cpuUsage(),
        monitoringType: 'periodic'
      },
      tags: ['periodic_monitoring', 'system_metrics']
    });

    // Check for memory warnings
    if (memUsage.heapUsed > PERFORMANCE_CONFIG.memoryWarningThreshold) {
      console.warn(`⚠️ High memory usage detected: ${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`);
      
      if (memUsage.heapUsed > PERFORMANCE_CONFIG.memoryCriticalThreshold) {
        console.error(`🚨 Critical memory usage: ${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`);
        
        // Force GC if available
        if (global.gc && PERFORMANCE_CONFIG.enableGC) {
          console.log('🧹 Forcing garbage collection...');
          global.gc();
        }
      }
    }
  }, PERFORMANCE_CONFIG.memoryMonitoringInterval);
}

function stopPeriodicMonitoring(): void {
  if (monitoringInterval) {
    clearInterval(monitoringInterval);
    monitoringInterval = null;
  }
}

// Helper functions
function extractCategoryFromTestPath(testPath: string): string {
  if (testPath.includes('/load/')) return 'load';
  if (testPath.includes('/database/')) return 'database';
  if (testPath.includes('/api/')) return 'api';
  if (testPath.includes('/frontend/')) return 'frontend';
  if (testPath.includes('/realtime/')) return 'realtime';
  if (testPath.includes('/ai-processing/')) return 'ai';
  if (testPath.includes('/mobile/')) return 'mobile';
  if (testPath.includes('/regression/')) return 'regression';
  if (testPath.includes('/monitoring/')) return 'monitoring';
  return 'general';
}

function checkPerformanceWarnings(testDuration: number, memoryAnalysis: any): string[] {
  const warnings: string[] = [];

  // Check test duration
  if (testDuration > PERFORMANCE_CONFIG.testTimeoutWarning) {
    warnings.push(`Test duration (${Math.round(testDuration)}ms) exceeded warning threshold (${PERFORMANCE_CONFIG.testTimeoutWarning}ms)`);
  }

  // Check memory leaks
  if (memoryAnalysis?.leaksDetected?.length > 0) {
    const criticalLeaks = memoryAnalysis.leaksDetected.filter((leak: any) => leak.severity === 'critical');
    if (criticalLeaks.length > 0) {
      warnings.push(`${criticalLeaks.length} critical memory leak(s) detected`);
    }
    
    const totalLeaks = memoryAnalysis.leaksDetected.length;
    if (totalLeaks > 0) {
      warnings.push(`${totalLeaks} memory leak(s) detected`);
    }
  }

  // Check memory growth
  if (memoryAnalysis?.totalGrowth > 50 * 1024 * 1024) { // 50MB growth
    warnings.push(`Significant memory growth: ${Math.round(memoryAnalysis.totalGrowth / 1024 / 1024)}MB`);
  }

  return warnings;
}

// Export utilities for use in tests
export {
  PERFORMANCE_CONFIG,
  checkPerformanceWarnings,
  extractCategoryFromTestPath
};

// Test utilities available globally
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeWithinPerformanceThreshold(threshold: number, metric?: string): R;
      toHaveAcceptableMemoryUsage(maxMB: number): R;
      toCompleteWithinTime(maxMs: number): R;
    }
  }
}

// Custom Jest matchers for performance testing
expect.extend({
  toBeWithinPerformanceThreshold(received: number, threshold: number, metric = 'response time') {
    const pass = received <= threshold;
    const message = pass
      ? () => `Expected ${metric} ${received} not to be within threshold ${threshold}`
      : () => `Expected ${metric} ${received} to be within threshold ${threshold}`;

    return {
      message,
      pass
    };
  },

  toHaveAcceptableMemoryUsage(received: { heapUsed: number }, maxMB: number) {
    const maxBytes = maxMB * 1024 * 1024;
    const pass = received.heapUsed <= maxBytes;
    const actualMB = Math.round(received.heapUsed / 1024 / 1024);
    
    const message = pass
      ? () => `Expected memory usage ${actualMB}MB not to be acceptable (max: ${maxMB}MB)`
      : () => `Expected memory usage ${actualMB}MB to be acceptable (max: ${maxMB}MB)`;

    return {
      message,
      pass
    };
  },

  toCompleteWithinTime(received: number, maxMs: number) {
    const pass = received <= maxMs;
    const message = pass
      ? () => `Expected duration ${Math.round(received)}ms not to be within ${maxMs}ms`
      : () => `Expected duration ${Math.round(received)}ms to be within ${maxMs}ms`;

    return {
      message,
      pass
    };
  }
});