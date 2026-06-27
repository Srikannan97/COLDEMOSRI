/**
 * Performance Test Global Setup
 * Configures global environment for optimal performance testing
 */

// Disable animations globally for performance testing
Object.defineProperty(global, 'DISABLE_ANIMATIONS', { value: true });

// Mock heavy operations that don't need real implementation in performance tests
Object.defineProperty(global, 'MOCK_HEAVY_OPERATIONS', { value: true });

// Performance monitoring globals
const performanceMetrics = {
  testStartTime: Date.now(),
  memoryBaseline: 0,
  testCount: 0,
  slowTests: [],
  memoryLeaks: [],
};

Object.defineProperty(global, 'PERFORMANCE_METRICS', { 
  value: performanceMetrics,
  writable: true,
});

// Enhanced performance.now() mock for consistent timing
if (typeof performance === 'undefined') {
  global.performance = {
    now: () => Date.now(),
    mark: () => {},
    measure: () => ({ duration: 0 }),
    memory: {
      usedJSHeapSize: 1000000,
      totalJSHeapSize: 2000000,
      jsHeapSizeLimit: 4000000,
    },
  };
}

// Mock heavy DOM APIs
global.ResizeObserver = global.ResizeObserver || class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

global.IntersectionObserver = global.IntersectionObserver || class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Optimize requestAnimationFrame for testing
const originalRaf = global.requestAnimationFrame;
global.requestAnimationFrame = (callback) => {
  if (global.DISABLE_ANIMATIONS) {
    // Execute immediately in test mode
    setTimeout(callback, 0);
    return 1;
  }
  return originalRaf ? originalRaf(callback) : setTimeout(callback, 16);
};

global.cancelAnimationFrame = global.cancelAnimationFrame || ((id) => clearTimeout(id));

// Memory monitoring utilities
global.trackMemoryUsage = (testName) => {
  if (performance.memory) {
    const currentMemory = performance.memory.usedJSHeapSize;
    if (!performanceMetrics.memoryBaseline) {
      performanceMetrics.memoryBaseline = currentMemory;
    }
    
    const memoryDelta = currentMemory - performanceMetrics.memoryBaseline;
    if (memoryDelta > 50 * 1024 * 1024) { // 50MB threshold
      performanceMetrics.memoryLeaks.push({
        testName,
        memoryDelta,
        timestamp: Date.now(),
      });
    }
  }
};

// Test performance tracking
global.trackTestPerformance = (testName, duration) => {
  performanceMetrics.testCount++;
  
  if (duration > 5000) { // 5 second threshold
    performanceMetrics.slowTests.push({
      testName,
      duration,
      timestamp: Date.now(),
    });
  }
};

// Cleanup utilities
global.forceGarbageCollection = () => {
  if (global.gc) {
    global.gc();
  }
  
  // Manual cleanup of large objects
  if (global.PERFORMANCE_TEST_CLEANUP) {
    global.PERFORMANCE_TEST_CLEANUP();
  }
};

// Console override for performance testing (reduce noise)
if (process.env.NODE_ENV === 'test' && !process.env.DEBUG_PERFORMANCE) {
  const originalConsole = { ...console };
  
  console.log = (...args) => {
    if (args[0] && args[0].includes('PERFORMANCE')) {
      originalConsole.log(...args);
    }
  };
  
  console.warn = (...args) => {
    if (args[0] && (args[0].includes('PERFORMANCE') || args[0].includes('WARNING'))) {
      originalConsole.warn(...args);
    }
  };
  
  console.error = originalConsole.error; // Always show errors
}

// Export performance metrics for analysis
global.getPerformanceReport = () => ({
  testDuration: Date.now() - performanceMetrics.testStartTime,
  totalTests: performanceMetrics.testCount,
  slowTests: performanceMetrics.slowTests,
  memoryLeaks: performanceMetrics.memoryLeaks,
  memoryUsage: performance.memory ? {
    current: performance.memory.usedJSHeapSize,
    baseline: performanceMetrics.memoryBaseline,
    delta: performance.memory.usedJSHeapSize - performanceMetrics.memoryBaseline,
  } : null,
});

export {};