/**
 * Performance Test Setup
 * Setup for performance testing including benchmarking and load testing
 */

import { jest } from '@jest/globals';
import { performance } from 'perf_hooks';

// Performance monitoring utilities
export const performanceTestUtils = {
  // Measure execution time
  measureExecutionTime: async <T>(fn: () => Promise<T> | T): Promise<{ result: T; duration: number }> => {
    const start = performance.now();
    const result = await fn();
    const end = performance.now();
    return { result, duration: end - start };
  },

  // Measure memory usage
  measureMemoryUsage: () => {
    if (typeof process !== 'undefined' && process.memoryUsage) {
      const usage = process.memoryUsage();
      return {
        rss: usage.rss / 1024 / 1024, // MB
        heapTotal: usage.heapTotal / 1024 / 1024, // MB
        heapUsed: usage.heapUsed / 1024 / 1024, // MB
        external: usage.external / 1024 / 1024, // MB
      };
    }
    return null;
  },

  // Performance benchmarks
  benchmarks: {
    PAGE_LOAD: {
      EXCELLENT: 1000, // ms
      GOOD: 2000, // ms
      ACCEPTABLE: 3000, // ms
      POOR: 5000, // ms
    },
    API_RESPONSE: {
      EXCELLENT: 100, // ms
      GOOD: 300, // ms
      ACCEPTABLE: 500, // ms
      POOR: 1000, // ms
    },
    COMPONENT_RENDER: {
      EXCELLENT: 16, // ms (60fps)
      GOOD: 33, // ms (30fps)
      ACCEPTABLE: 50, // ms
      POOR: 100, // ms
    },
    DATABASE_QUERY: {
      EXCELLENT: 10, // ms
      GOOD: 50, // ms
      ACCEPTABLE: 100, // ms
      POOR: 500, // ms
    },
  },

  // Evaluate performance score
  evaluatePerformance: (duration: number, category: keyof typeof performanceTestUtils.benchmarks) => {
    const benchmarks = performanceTestUtils.benchmarks[category];
    
    if (duration <= benchmarks.EXCELLENT) return 'EXCELLENT';
    if (duration <= benchmarks.GOOD) return 'GOOD';
    if (duration <= benchmarks.ACCEPTABLE) return 'ACCEPTABLE';
    if (duration <= benchmarks.POOR) return 'POOR';
    return 'CRITICAL';
  },

  // Load testing utilities
  loadTest: async (fn: () => Promise<any>, options: {
    concurrent: number;
    iterations: number;
    delay?: number;
  }) => {
    const { concurrent, iterations, delay = 0 } = options;
    const results: Array<{ success: boolean; duration: number; error?: any }> = [];
    
    // Run concurrent batches
    for (let batch = 0; batch < Math.ceil(iterations / concurrent); batch++) {
      const batchPromises = [];
      const batchSize = Math.min(concurrent, iterations - batch * concurrent);
      
      for (let i = 0; i < batchSize; i++) {
        batchPromises.push(
          performanceTestUtils.measureExecutionTime(fn)
            .then(({ duration }) => ({ success: true, duration }))
            .catch((error) => ({ success: false, duration: 0, error }))
        );
      }
      
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
      
      // Add delay between batches if specified
      if (delay > 0 && batch < Math.ceil(iterations / concurrent) - 1) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    return {
      total: results.length,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      averageDuration: results
        .filter(r => r.success)
        .reduce((sum, r) => sum + r.duration, 0) / results.filter(r => r.success).length,
      minDuration: Math.min(...results.filter(r => r.success).map(r => r.duration)),
      maxDuration: Math.max(...results.filter(r => r.success).map(r => r.duration)),
      errors: results.filter(r => !r.success).map(r => r.error),
    };
  },

  // Memory leak detection
  detectMemoryLeak: async (fn: () => Promise<void> | void, iterations: number = 10) => {
    const measurements: Array<{ iteration: number; memory: any }> = [];
    
    // Force garbage collection if available
    if (global.gc) {
      global.gc();
    }
    
    for (let i = 0; i < iterations; i++) {
      await fn();
      
      // Force garbage collection between iterations
      if (global.gc) {
        global.gc();
      }
      
      const memory = performanceTestUtils.measureMemoryUsage();
      if (memory) {
        measurements.push({ iteration: i, memory });
      }
    }
    
    // Analyze memory growth
    if (measurements.length < 2) {
      return { hasLeak: false, growth: 0, measurements };
    }
    
    const firstMeasurement = measurements[0].memory.heapUsed;
    const lastMeasurement = measurements[measurements.length - 1].memory.heapUsed;
    const growth = lastMeasurement - firstMeasurement;
    
    return {
      hasLeak: growth > 10, // MB
      growth,
      measurements,
    };
  },

  // CPU profiling mock (simplified)
  profileCPU: async (fn: () => Promise<any> | any) => {
    const start = performance.now();
    const startCPU = process.cpuUsage?.() || { user: 0, system: 0 };
    
    const result = await fn();
    
    const end = performance.now();
    const endCPU = process.cpuUsage?.(startCPU) || { user: 0, system: 0 };
    
    return {
      result,
      duration: end - start,
      cpuUsage: {
        user: endCPU.user / 1000, // Convert to ms
        system: endCPU.system / 1000, // Convert to ms
        total: (endCPU.user + endCPU.system) / 1000, // Convert to ms
      },
    };
  },

  // Network latency simulation
  simulateNetworkLatency: (latency: number = 100) => {
    return new Promise(resolve => setTimeout(resolve, latency));
  },

  // Throttle CPU simulation
  simulateCPUThrottle: async (fn: () => Promise<any> | any, throttleFactor: number = 0.5) => {
    const start = performance.now();
    const result = await fn();
    const actualDuration = performance.now() - start;
    
    // Simulate additional CPU load
    const additionalDelay = actualDuration * (1 / throttleFactor - 1);
    await new Promise(resolve => setTimeout(resolve, additionalDelay));
    
    return {
      result,
      actualDuration,
      simulatedDuration: actualDuration + additionalDelay,
      throttleFactor,
    };
  },

  // Database connection pool simulation
  simulateConnectionPool: (maxConnections: number = 10) => {
    let activeConnections = 0;
    
    return {
      acquire: async () => {
        if (activeConnections >= maxConnections) {
          throw new Error('Connection pool exhausted');
        }
        activeConnections++;
        return { id: activeConnections };
      },
      
      release: (connection: { id: number }) => {
        if (activeConnections > 0) {
          activeConnections--;
        }
      },
      
      getStats: () => ({
        active: activeConnections,
        max: maxConnections,
        utilization: (activeConnections / maxConnections) * 100,
      }),
    };
  },

  // Generate performance report
  generateReport: (measurements: Array<{ name: string; duration: number; category: string }>) => {
    const report = {
      summary: {
        total: measurements.length,
        averageDuration: measurements.reduce((sum, m) => sum + m.duration, 0) / measurements.length,
        minDuration: Math.min(...measurements.map(m => m.duration)),
        maxDuration: Math.max(...measurements.map(m => m.duration)),
      },
      byCategory: {} as Record<string, any>,
      performanceScores: {} as Record<string, string>,
    };
    
    // Group by category
    measurements.forEach(measurement => {
      if (!report.byCategory[measurement.category]) {
        report.byCategory[measurement.category] = [];
      }
      report.byCategory[measurement.category].push(measurement);
    });
    
    // Calculate performance scores
    Object.keys(report.byCategory).forEach(category => {
      const categoryMeasurements = report.byCategory[category];
      const averageDuration = categoryMeasurements.reduce((sum: number, m: any) => sum + m.duration, 0) / categoryMeasurements.length;
      
      if (category.toUpperCase() in performanceTestUtils.benchmarks) {
        report.performanceScores[category] = performanceTestUtils.evaluatePerformance(
          averageDuration,
          category.toUpperCase() as keyof typeof performanceTestUtils.benchmarks
        );
      }
    });
    
    return report;
  },
};

// Mock performance APIs
global.performance = global.performance || {
  now: jest.fn(() => Date.now()),
  mark: jest.fn(),
  measure: jest.fn(),
  clearMarks: jest.fn(),
  clearMeasures: jest.fn(),
  getEntriesByName: jest.fn(() => []),
  getEntriesByType: jest.fn(() => []),
  getEntries: jest.fn(() => []),
} as any;

// Mock Performance Observer
global.PerformanceObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  disconnect: jest.fn(),
  takeRecords: jest.fn(() => []),
})) as any;

// Performance test environment setup
beforeEach(() => {
  // Clear performance mocks
  jest.clearAllMocks();
  
  // Reset performance counters
  if (global.performance?.clearMarks) {
    global.performance.clearMarks();
    global.performance.clearMeasures();
  }
});

// Export performance test configuration
export const performanceTestConfig = {
  timeout: 60000, // Extended timeout for performance tests
  maxWorkers: 1, // Single worker to avoid resource contention
  setupFilesAfterEnv: [__filename],
  testEnvironment: 'jsdom',
  globalSetup: undefined,
  globalTeardown: undefined,
};
