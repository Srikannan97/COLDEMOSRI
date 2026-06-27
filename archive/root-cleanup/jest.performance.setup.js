/**
 * Jest Performance Setup - Phase 3 Optimizations
 * Additional setup for performance-optimized test runs
 */

// Set shorter default timeouts for performance tests
jest.setTimeout(8000);

// Mock heavy operations for faster test execution
const mockHeavyOperations = () => {
  // Mock crypto operations
  const mockCrypto = {
    createHash: jest.fn().mockReturnValue({
      update: jest.fn().mockReturnThis(),
      digest: jest.fn().mockReturnValue('mocked-hash')
    }),
    createHmac: jest.fn().mockReturnValue({
      update: jest.fn().mockReturnThis(),
      digest: jest.fn().mockReturnValue('mocked-hmac')
    }),
    randomBytes: jest.fn().mockReturnValue(Buffer.from('mocked-random-bytes'))
  };

  // Mock bcrypt for faster password operations
  const mockBcrypt = {
    hash: jest.fn().mockResolvedValue('mocked-hash'),
    compare: jest.fn().mockResolvedValue(true),
    genSalt: jest.fn().mockResolvedValue('mocked-salt')
  };

  // Apply mocks
  jest.mock('crypto', () => mockCrypto, { virtual: true });
  jest.mock('bcrypt', () => mockBcrypt, { virtual: true });
};

// Global performance monitoring
const performanceMonitor = {
  testStartTime: 0,
  slowTests: [],
  
  startTest: function(testName) {
    this.testStartTime = performance.now();
  },
  
  endTest: function(testName) {
    const duration = performance.now() - this.testStartTime;
    
    // Track tests taking longer than 1 second
    if (duration > 1000) {
      this.slowTests.push({
        name: testName,
        duration: duration
      });
    }
  },
  
  getSlowTests: function() {
    return this.slowTests.sort((a, b) => b.duration - a.duration);
  }
};

// Setup performance optimizations
beforeAll(() => {
  console.log('🚀 Performance test setup initialized');
  
  // Mock heavy operations
  mockHeavyOperations();
  
  // Disable console warnings for performance
  const originalWarn = console.warn;
  console.warn = (...args) => {
    // Only log critical warnings
    if (args[0] && typeof args[0] === 'string' && 
        (args[0].includes('Error') || args[0].includes('Critical'))) {
      originalWarn.apply(console, args);
    }
  };
  
  // Set global timeout
  jest.setTimeout(8000);
});

// Track test performance
beforeEach(function() {
  const testName = this.currentTest ? this.currentTest.fullName : 'unknown';
  performanceMonitor.startTest(testName);
});

afterEach(function() {
  const testName = this.currentTest ? this.currentTest.fullName : 'unknown';
  performanceMonitor.endTest(testName);
});

// Report slow tests after all tests complete
afterAll(() => {
  const slowTests = performanceMonitor.getSlowTests();
  
  if (slowTests.length > 0) {
    console.log('\n⚡ Performance Report - Slow Tests:');
    slowTests.slice(0, 5).forEach(test => {
      console.log(`   ${(test.duration / 1000).toFixed(2)}s - ${test.name}`);
    });
  }
  
  console.log('✅ Performance test suite completed');
});

// Export for use in tests
global.performanceMonitor = performanceMonitor;