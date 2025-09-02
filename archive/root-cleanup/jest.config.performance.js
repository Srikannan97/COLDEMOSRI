/**
 * Performance-Optimized Jest Configuration
 * Specifically configured to minimize bottlenecks in performance test execution
 */

// Use dynamic import to handle ES module compatibility
const getCPUCount = () => {
  try {
    return require('os').cpus().length;
  } catch (error) {
    return 4; // fallback
  }
};

module.exports = {
  // Inherit base configuration
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  
  // Root directory
  rootDir: '.',
  
  // Setup files optimized for performance
  setupFilesAfterEnv: [
    '<rootDir>/tests/config/performance-optimized-setup.ts'
  ],
  
  // Performance test patterns only
  testMatch: [
    '<rootDir>/tests/performance/**/*.test.{js,ts,tsx}',
  ],
  
  // Ignore patterns to reduce file system overhead
  testPathIgnorePatterns: [
    '/node_modules/',
    '/build/',
    '/dist/',
    '/coverage/',
    '/.next/',
    '/tests/unit/',
    '/tests/integration/',
    '/tests/e2e/',
  ],
  
  // Module name mapping for absolute imports
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1',
  },
  
  // Optimized transform configuration
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', {
      tsconfig: {
        jsx: 'react-jsx',
        target: 'ES2020', // Faster compilation
        module: 'ESNext',
        moduleResolution: 'node',
        allowJs: true,
        skipLibCheck: true, // Skip type checking of declaration files
        isolatedModules: true,
      },
      isolatedModules: true,
    }],
  },
  
  // File extensions
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  
  // Performance-optimized coverage (disabled by default for speed)
  collectCoverage: false,
  
  // Performance configuration optimized for bottleneck resolution
  maxWorkers: Math.max(1, Math.floor(getCPUCount() / 2)), // Use half CPU cores
  testTimeout: 60000, // 60 seconds for performance tests
  maxConcurrency: 3, // Limit concurrent tests to prevent resource exhaustion
  workerIdleMemoryLimit: '256MB', // Prevent memory bloat in workers
  
  // Cache configuration optimized for performance tests
  cache: true,
  cacheDirectory: '.jest-cache-performance',
  
  // Clear mocks between tests to prevent interference
  clearMocks: true,
  restoreMocks: true,
  
  // Optimized for CI/CD
  verbose: false, // Reduce output overhead
  silent: process.env.CI ? true : false,
  
  // Fail fast to save time
  bail: 3, // Stop after 3 failures
  
  // Watch configuration
  watchPathIgnorePatterns: [
    '/node_modules/',
    '/coverage/',
    '/.git/',
    '/dist/',
    '/build/',
  ],
  
  // Reporter configuration optimized for performance
  reporters: [
    'default',
    ['jest-junit', {
      outputDirectory: 'test-results/performance',
      outputName: 'performance-junit.xml',
      suiteName: 'HeartConnect Performance Tests',
      classNameTemplate: '{classname}',
      titleTemplate: '{title}',
    }],
  ],
  
  // Custom test sequencer for performance tests
  testSequencer: '<rootDir>/tests/config/performance-sequencer.js',
  
  // Environment variables optimized for performance testing
  testEnvironmentOptions: {
    url: 'http://localhost:3000',
  },
  
  // Module directories
  moduleDirectories: ['node_modules', '<rootDir>/src'],
  
  // Global test configuration
  globals: {
    'ts-jest': {
      isolatedModules: true,
      tsconfig: {
        jsx: 'react-jsx',
        target: 'ES2020',
        skipLibCheck: true,
      },
    },
    // Performance test specific globals
    PERFORMANCE_TEST_MODE: true,
    DISABLE_ANIMATIONS: true,
    MOCK_HEAVY_OPERATIONS: true,
  },
  
  // Memory management
  logHeapUsage: true,
  detectOpenHandles: true,
  forceExit: true,
  
  // Error handling optimized for performance debugging
  errorOnDeprecated: false, // Don't fail on deprecation warnings to avoid noise
  
  // Custom setup files for performance testing
  setupFiles: [
    '<rootDir>/tests/config/performance-globals.ts'
  ],
  
  // Test result processor for performance analysis
  testResultsProcessor: '<rootDir>/tests/config/performance-results-processor.js',
}