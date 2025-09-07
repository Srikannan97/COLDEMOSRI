/**
 * Jest Configuration for Performance Testing Suite
 */

module.exports = {
  displayName: 'Performance Tests',
  testEnvironment: 'node',
  
  // Test file patterns
  testMatch: [
    '<rootDir>/tests/performance/**/*.test.ts',
    '<rootDir>/tests/performance/**/*.spec.ts'
  ],
  
  // Transform TypeScript files
  transform: {
    '^.+\\.ts$': ['ts-jest', {
      useESM: true,
      tsconfig: {
        target: 'es2020',
        module: 'esnext',
        moduleResolution: 'node',
        esModuleInterop: true,
        allowSyntheticDefaultImports: true
      }
    }]
  },
  
  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/tests/performance/setup/performance-setup.ts'
  ],
  
  // Test execution configuration
  testTimeout: 120000, // 2 minutes default timeout
  maxWorkers: '50%', // Use 50% of available CPU cores
  
  // Coverage configuration
  collectCoverageFrom: [
    'tests/performance/utils/**/*.ts',
    '!tests/performance/utils/types.ts',
    '!tests/performance/**/*.test.ts',
    '!tests/performance/**/*.spec.ts'
  ],
  
  coverageReporters: [
    'text',
    'html',
    'json-summary',
    'lcov'
  ],
  
  coverageDirectory: '<rootDir>/tests/reports/performance/coverage',
  
  // Reporters
  reporters: [
    'default',
    [
      'jest-html-reporters',
      {
        publicPath: './tests/reports/performance/html',
        filename: 'performance-test-report.html',
        expand: true,
        hideIcon: false,
        pageTitle: 'HeartConnect Performance Test Results',
        logoImgPath: undefined,
        includeFailureMsg: true,
        includeSuiteFailure: true
      }
    ],
    [
      '<rootDir>/tests/performance/reporters/performance-reporter.js',
      {
        outputPath: './tests/reports/performance/metrics',
        includeBaseline: true,
        generateCharts: true
      }
    ]
  ],
  
  // Global configuration
  globals: {
    __PERFORMANCE_TEST__: true,
    __TEST_TIMEOUT__: 120000
  },
  
  // Module configuration
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1',
    '^@performance/(.*)$': '<rootDir>/tests/performance/$1'
  },
  
  // Test environment variables
  testEnvironmentOptions: {
    NODE_ENV: 'test',
    PERFORMANCE_MODE: 'true'
  },
  
  // Performance-specific Jest options
  detectOpenHandles: true,
  forceExit: true,
  
  // Execution control
  bail: false, // Continue running tests even if some fail
  verbose: true,
  
  // Test patterns for different test types
  projects: [
    {
      displayName: 'Load Tests',
      testMatch: ['<rootDir>/tests/performance/load/**/*.test.ts'],
      maxWorkers: 1, // Run load tests sequentially
      testTimeout: 300000 // 5 minutes for load tests
    },
    {
      displayName: 'Database Tests',
      testMatch: ['<rootDir>/tests/performance/database/**/*.test.ts'],
      maxWorkers: 1, // Database tests should run sequentially
      testTimeout: 180000 // 3 minutes for database tests
    },
    {
      displayName: 'API Tests',
      testMatch: ['<rootDir>/tests/performance/api/**/*.test.ts'],
      maxWorkers: 4, // API tests can run in parallel
      testTimeout: 60000 // 1 minute for API tests
    },
    {
      displayName: 'Frontend Tests',
      testMatch: ['<rootDir>/tests/performance/frontend/**/*.test.ts'],
      maxWorkers: 2, // Limited parallelism for browser tests
      testTimeout: 180000 // 3 minutes for frontend tests
    },
    {
      displayName: 'Real-time Tests',
      testMatch: ['<rootDir>/tests/performance/realtime/**/*.test.ts'],
      maxWorkers: 1, // WebSocket tests should run sequentially
      testTimeout: 120000 // 2 minutes for real-time tests
    },
    {
      displayName: 'AI Processing Tests',
      testMatch: ['<rootDir>/tests/performance/ai-processing/**/*.test.ts'],
      maxWorkers: 2, // AI tests can use moderate parallelism
      testTimeout: 180000 // 3 minutes for AI processing tests
    },
    {
      displayName: 'Mobile Tests',
      testMatch: ['<rootDir>/tests/performance/mobile/**/*.test.ts'],
      maxWorkers: 2, // Mobile tests with browser instances
      testTimeout: 120000 // 2 minutes for mobile tests
    },
    {
      displayName: 'Regression Tests',
      testMatch: ['<rootDir>/tests/performance/regression/**/*.test.ts'],
      maxWorkers: 1, // Regression detection runs sequentially
      testTimeout: 600000 // 10 minutes for comprehensive regression tests
    },
    {
      displayName: 'Monitoring Tests',
      testMatch: ['<rootDir>/tests/performance/monitoring/**/*.test.ts'],
      maxWorkers: 1, // Monitoring tests run sequentially
      testTimeout: 300000 // 5 minutes for monitoring tests
    }
  ]
};