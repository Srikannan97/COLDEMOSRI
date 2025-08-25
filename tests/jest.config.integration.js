/** @type {import('jest').Config} */
module.exports = {
  displayName: {
    name: 'INTEGRATION',
    color: 'green'
  },
  
  // Test environment - Node for API/DB integration
  testEnvironment: 'node',
  
  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/tests/setup/integration.setup.js'
  ],
  
  // Global setup and teardown for database
  globalSetup: '<rootDir>/tests/setup/global-setup.ts',
  globalTeardown: '<rootDir>/tests/setup/global-teardown.ts',
  
  // Module paths
  roots: [
    '<rootDir>/tests/integration'
  ],
  
  // Test file patterns - Integration tests only
  testMatch: [
    '<rootDir>/tests/integration/**/*.test.{js,ts}',
    '<rootDir>/tests/integration/**/*.spec.{js,ts}'
  ],
  
  // Module name mapping
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1',
    '^@utils/(.*)$': '<rootDir>/tests/utils/$1'
  },
  
  // Transform configuration
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      tsconfig: '<rootDir>/tsconfig.json'
    }],
    '^.+\\.jsx?$': ['babel-jest', {
      presets: [
        ['@babel/preset-env', { targets: { node: 'current' } }]
      ]
    }]
  },
  
  // Transform ignore patterns
  transformIgnorePatterns: [
    'node_modules/(?!(@supabase/supabase-js)/)'
  ],
  
  // Module file extensions
  moduleFileExtensions: [
    'ts',
    'tsx',
    'js',
    'jsx',
    'json',
    'node'
  ],
  
  // Coverage configuration - Integration tests focus on integration points
  collectCoverageFrom: [
    'src/lib/**/*.{js,ts}',
    'src/utils/**/*.{js,ts}',
    'src/services/**/*.{js,ts}',
    '!src/**/*.d.ts',
    '!src/**/*.test.{js,ts}',
    '!src/**/*.spec.{js,ts}'
  ],
  
  coverageReporters: [
    'text',
    'lcov',
    'html'
  ],
  
  coverageDirectory: 'coverage/integration',
  
  // Integration test coverage thresholds
  coverageThreshold: {
    global: {
      branches: 75,
      functions: 80,
      lines: 80,
      statements: 80
    },
    './src/lib/database.ts': {
      branches: 90,
      functions: 95,
      lines: 90,
      statements: 90
    },
    './src/lib/supabase.ts': {
      branches: 85,
      functions: 90,
      lines: 85,
      statements: 85
    }
  },
  
  // Longer timeout for integration tests (database operations, API calls)
  testTimeout: 30000,
  
  // Global configuration
  globals: {
    'ts-jest': {
      isolatedModules: true
    }
  },
  
  // Performance monitoring - Fewer workers for database operations
  maxWorkers: 2,
  
  // Mock configuration - More selective mocking for integration tests
  clearMocks: true,
  restoreMocks: false, // Keep some real integrations
  resetMocks: false,
  
  // Verbose output for debugging integration issues
  verbose: true,
  
  // Error handling
  errorOnDeprecated: true,
  
  // Cache configuration
  cache: true,
  cacheDirectory: '<rootDir>/node_modules/.cache/jest/integration',
  
  // Run tests serially for database operations
  runInBand: true,
  
  // Detect open handles (important for database connections)
  detectOpenHandles: true,
  
  // Force exit after tests complete
  forceExit: true,
  
  // Reporter configuration for integration tests
  reporters: [
    'default',
    ['jest-junit', {
      outputDirectory: './test-results/integration',
      outputName: 'integration-junit.xml',
      suiteName: 'Integration Tests'
    }]
  ]
};