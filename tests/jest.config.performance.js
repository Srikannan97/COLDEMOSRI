/** @type {import('jest').Config} */
module.exports = {
  displayName: {
    name: 'PERFORMANCE',
    color: 'yellow'
  },
  
  // Test environment
  testEnvironment: 'node',
  
  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/tests/setup/performance.setup.js'
  ],
  
  // Module paths
  roots: [
    '<rootDir>/tests/performance'
  ],
  
  // Test file patterns - Performance tests only
  testMatch: [
    '<rootDir>/tests/performance/**/*.test.{js,ts}',
    '<rootDir>/tests/performance/**/*.perf.{js,ts}',
    '<rootDir>/tests/load/**/*.test.{js,ts}'
  ],
  
  // Module name mapping
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',\n    '^@tests/(.*)$': '<rootDir>/tests/$1',\n    '^@utils/(.*)$': '<rootDir>/tests/utils/$1'\n  },\n  \n  // Transform configuration\n  transform: {\n    '^.+\\.tsx?$': ['ts-jest', {\n      tsconfig: '<rootDir>/tsconfig.json'\n    }],\n    '^.+\\.jsx?$': ['babel-jest', {\n      presets: [\n        ['@babel/preset-env', { targets: { node: 'current' } }]\n      ]\n    }]\n  },\n  \n  // Module file extensions\n  moduleFileExtensions: [\n    'ts',\n    'js',\n    'json',\n    'node'\n  ],\n  \n  // No coverage collection for performance tests (impacts performance)\n  collectCoverage: false,\n  \n  // Extended timeout for performance tests\n  testTimeout: 120000, // 2 minutes\n  \n  // Global configuration\n  globals: {\n    'ts-jest': {\n      isolatedModules: true\n    }\n  },\n  \n  // Performance monitoring - Single worker for consistent results\n  maxWorkers: 1,\n  \n  // Mock configuration - Minimal mocking for realistic performance\n  clearMocks: false,\n  restoreMocks: false,\n  resetMocks: false,\n  \n  // Verbose output for performance metrics\n  verbose: true,\n  \n  // Cache configuration\n  cache: false, // Disable cache for consistent performance measurements\n  \n  // Run tests serially for consistent performance measurement\n  runInBand: true,\n  \n  // Detect open handles\n  detectOpenHandles: true,\n  \n  // Force exit after tests complete\n  forceExit: true,\n  \n  // Custom reporters for performance metrics\n  reporters: [\n    'default',\n    ['<rootDir>/tests/reporters/performance-reporter.js'],\n    ['jest-junit', {\n      outputDirectory: './test-results/performance',\n      outputName: 'performance-junit.xml',\n      suiteName: 'Performance Tests'\n    }]\n  ],\n  \n  // Test environment options for memory monitoring\n  testEnvironmentOptions: {\n    // Node.js options for memory monitoring\n    NODE_OPTIONS: '--max-old-space-size=4096'\n  },\n  \n  // Skip tests that don't match performance patterns\n  testPathIgnorePatterns: [\n    '<rootDir>/tests/unit/',\n    '<rootDir>/tests/integration/',\n    '<rootDir>/tests/e2e/',\n    '<rootDir>/tests/security/',\n    '<rootDir>/tests/accessibility/',\n    '<rootDir>/node_modules/'\n  ]\n};