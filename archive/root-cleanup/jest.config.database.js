/**
 * Jest Configuration for Database Testing Suite
 * 
 * Optimized configuration for comprehensive database testing including:
 * - Extended timeouts for stress testing
 * - Database-specific test environment setup
 * - Coverage reporting for database operations
 * - Performance monitoring integration
 */

const path = require('path');

module.exports = {
  // Test environment
  testEnvironment: 'node',
  
  // Root directories
  roots: ['<rootDir>/tests/database'],
  
  // Test file patterns
  testMatch: [
    '<rootDir>/tests/database/**/*.test.ts',
    '<rootDir>/tests/database/**/*.spec.ts',
    '<rootDir>/tests/database/**/database-*.ts'
  ],
  
  // TypeScript transformation
  transform: {
    '^.+\\.tsx?$': 'ts-jest'
  },
  
  // File extensions to consider
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  
  // Module name mapping for path resolution
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1'
  },
  
  // Setup files
  setupFilesAfterEnv: [
    path.join(__dirname, 'tests/database/setup/database-test-setup.ts')
  ],
  
  // Extended timeouts for database operations
  testTimeout: 300000, // 5 minutes for stress tests
  
  // Coverage configuration
  collectCoverage: true,
  collectCoverageFrom: [
    'src/lib/database.ts',
    'src/lib/**/*database*.ts',
    'src/lib/supabase.ts',
    '!src/**/*.d.ts',
    '!src/**/__tests__/**',
    '!src/**/node_modules/**'
  ],
  coverageDirectory: '<rootDir>/test-results/database-coverage',
  coverageReporters: [
    'text',
    'text-summary', 
    'html',
    'json',
    'lcov'
  ],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70
    }
  },
  
  // Reporters
  reporters: [
    'default',
    [
      'jest-html-reporters',
      {
        publicPath: './test-results/database',
        filename: 'database-test-report.html',
        expand: true,
        hideIcon: false,
        pageTitle: 'HeartConnect Database Test Report',
        logoImgPath: undefined,
        includeFailureMsg: true,
        includeSuiteFailure: true
      }
    ],
    [
      'jest-junit',
      {
        outputDirectory: './test-results/database',
        outputName: 'database-junit.xml',
        suiteName: 'HeartConnect Database Tests',
        classNameTemplate: '{classname}',
        titleTemplate: '{title}',
        ancestorSeparator: ' › ',
        usePathForSuiteName: true
      }
    ]
  ],
  
  // Verbose output for detailed test information
  verbose: true,
  
  // Run tests in band for database operations (no parallelization)
  runInBand: true,
  
  // Maximum worker processes (limited for database testing)
  maxWorkers: 2,
  
  // Detect open handles for connection cleanup
  detectOpenHandles: true,
  
  // Force exit after tests complete
  forceExit: true,
  
  // Clear mocks between tests
  clearMocks: true,
  
  // Reset modules between tests
  resetModules: true,
  
  // Error handling
  errorOnDeprecated: true,
  
  // Environment variables for database testing
  setupFiles: [path.join(__dirname, 'tests/setup/env-setup.js')],
  
  // Ignore patterns
  testPathIgnorePatterns: [
    '<rootDir>/node_modules/',
    '<rootDir>/dist/',
    '<rootDir>/build/'
  ],
  
  // Watch mode configuration
  watchPathIgnorePatterns: [
    '<rootDir>/node_modules/',
    '<rootDir>/test-results/',
    '<rootDir>/coverage/'
  ],
  
  // Transform ignore patterns
  transformIgnorePatterns: [
    'node_modules/(?!(@supabase|supabase-js)/)'
  ],
  
  // Global variables available in tests
  globals: {
    'ts-jest': {
      tsconfig: {
        compilerOptions: {
          module: 'commonjs',
          target: 'es2020',
          lib: ['es2020'],
          allowJs: true,
          skipLibCheck: true,
          esModuleInterop: true,
          allowSyntheticDefaultImports: true,
          strict: true,
          forceConsistentCasingInFileNames: true,
          moduleResolution: 'node',
          resolveJsonModule: true,
          isolatedModules: true,
          noEmit: true,
          declaration: false,
          experimentalDecorators: true,
          emitDecoratorMetadata: true
        }
      }
    },
    // Database testing specific globals
    'DATABASE_TEST_CONFIG': {
      connectionTimeout: 30000,
      queryTimeout: 60000,
      stressTestDuration: 300000,
      maxConcurrentConnections: 100
    }
  },
  
  // Snapshot configuration
  updateSnapshot: false,
  
  // Performance monitoring
  slowTestThreshold: 30, // 30 seconds
  
  // Cache configuration
  cache: false, // Disable cache for database tests to ensure fresh runs
  
  // Module directories
  moduleDirectories: ['node_modules', '<rootDir>/src', '<rootDir>/tests'],
  
  // Custom matchers handled in main setup file
  
  // Bail configuration - stop on first failure for critical tests
  bail: false, // Set to 1 to stop on first failure
  
  // Notify configuration for CI/CD
  notify: false,
  notifyMode: 'failure-change',
  
  // Project configuration for multi-project setup
  displayName: {
    name: 'DATABASE',
    color: 'blue'
  },
  
  // Project configuration complete
};