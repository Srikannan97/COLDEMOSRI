/**
 * Jest Performance Configuration for Phase 3 Optimization
 * Specialized config for parallel test execution and performance testing
 */

const baseConfig = require('./jest.config.cjs');

module.exports = {
  ...baseConfig,
  
  // Display name for this configuration
  displayName: 'Performance Optimized Tests',
  
  // Aggressive performance settings
  maxWorkers: process.env.CI ? 1 : '100%', // Use all available cores
  testTimeout: 10000, // Reduced to 10 seconds for fast feedback
  maxConcurrency: 12, // Higher concurrency
  workerIdleMemoryLimit: '1GB', // Increased memory for performance tests
  
  // Advanced caching
  cache: true,
  cacheDirectory: '<rootDir>/.jest-cache-performance',
  clearCache: false, // Keep cache between runs
  
  // Optimized test patterns for performance testing
  testMatch: [
    '<rootDir>/tests/performance/**/*.test.{js,ts,tsx}',
    '<rootDir>/tests/integration/**/*.test.{js,ts,tsx}',
    '<rootDir>/tests/unit/**/*.test.{js,ts,tsx}'
  ],
  
  // Exclude slow tests
  testPathIgnorePatterns: [
    ...baseConfig.testPathIgnorePatterns,
    '/tests/e2e/',
    '/tests/security/penetration-testing.test.ts', // Exclude slow security tests
  ],
  
  // Performance reporting
  collectCoverage: false, // Disable coverage for performance runs
  verbose: false, // Reduce output for speed
  silent: false,
  
  // Bail early on failures for CI
  bail: process.env.CI ? 5 : false,
  
  // Enhanced error reporting
  errorOnDeprecated: false, // Don't fail on deprecation warnings
  
  // Memory management
  detectLeaks: false, // Disable leak detection for performance
  detectOpenHandles: false, // Disable for performance
  
  // Test environment optimizations
  testEnvironmentOptions: {
    ...baseConfig.testEnvironmentOptions,
    resources: 'usable' // Faster jsdom setup
  },
  
  // Additional performance optimizations
  setupFilesAfterEnv: [
    '<rootDir>/jest.setup.js',
    '<rootDir>/jest.performance.setup.js'
  ]
};