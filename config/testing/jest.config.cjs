/**
 * HeartConnect Unified Jest Configuration
 * Consolidated from multiple config files for optimal performance
 */

module.exports = {
  // Test environment
  testEnvironment: 'jsdom',
  
  // Root directory
  rootDir: '.',
  
  // Environment variables for testing
  setupFiles: ['<rootDir>/config/testing/jest.env.js'],
  
  // Setup files - consolidated setup
  setupFilesAfterEnv: ['<rootDir>/config/testing/jest.setup.js'],
  
  // Test patterns
  testMatch: [
    '<rootDir>/tests/**/*.test.{js,ts,tsx}',
    '<rootDir>/src/**/__tests__/**/*.{js,ts,tsx}',
    '<rootDir>/src/**/*.{test,spec}.{js,ts,tsx}'
  ],
  
  // Ignore patterns
  testPathIgnorePatterns: [
    '/node_modules/',
    '/build/',
    '/dist/',
    '/coverage/',
    '/.next/'
  ],
  
  // Module name mapping - unified and optimized with ES module support
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1',
    '^@/components/(.*)$': '<rootDir>/src/components/$1',
    '^@/lib/(.*)$': '<rootDir>/src/lib/$1',
    '^@/types/(.*)$': '<rootDir>/src/types/$1',
    '^@/utils/(.*)$': '<rootDir>/src/utils/$1',
    '^node-fetch$': '<rootDir>/tests/__mocks__/node-fetch.js',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$': '<rootDir>/tests/__mocks__/fileMock.js'
  },
  
  // Transform configuration - Enhanced ES module support
  preset: 'ts-jest/presets/default-esm',
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', {
      useESM: true,
      tsconfig: {
        module: 'esnext',
        target: 'es2020'
      }
    }],
    '^.+\\.(js|jsx)$': ['babel-jest', { 
      presets: [['@babel/preset-env', { modules: false }]] 
    }],
    '^.+\\.mjs$': 'babel-jest'
  },
  
  // Transform ignore patterns - ES module support
  transformIgnorePatterns: [
    'node_modules/(?!(@supabase|lucide-react|node-fetch|data-uri-to-buffer|fetch-blob|formdata-polyfill)/)',
    '\\.(css|less|scss|sass)$'
  ],
  
  // ES Module support
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
  globals: {
    'ts-jest': {
      useESM: true,
      tsconfig: {
        module: 'esnext'
      }
    }
  },
  
  // File extensions
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  
  // Coverage configuration
  collectCoverage: process.env.COLLECT_COVERAGE === 'true',
  collectCoverageFrom: [
    'src/**/*.{js,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/index.tsx',
    '!src/reportWebVitals.ts',
    '!src/**/*.stories.{js,ts,tsx}',
    '!src/**/__tests__/**',
    '!src/**/test-utils/**'
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70
    }
  },
  
  // Performance configuration - Phase 3 optimized
  maxWorkers: process.env.CI ? 1 : '50%',
  testTimeout: 30000, // Increased for stability
  maxConcurrency: 4, // Reduced for stability
  workerIdleMemoryLimit: '1GB', // Increased memory limit
  
  // Additional performance optimizations
  cache: true,
  cacheDirectory: '<rootDir>/.jest-cache',
  detectOpenHandles: false, // Disabled to prevent hanging
  forceExit: true,
  bail: false, // Continue running tests for complete reporting
  
  // Environment variables
  testEnvironmentOptions: {
    url: 'http://localhost:3000'
  },
  
  // Module directories
  moduleDirectories: ['node_modules', '<rootDir>/src'],
  
  // Resolver
  resolver: undefined,
  
  // Clear mocks between tests
  clearMocks: true,
  restoreMocks: true,
  
  // Verbose output for CI
  verbose: !!process.env.CI,
  
  // Fail fast in CI
  bail: process.env.CI ? 1 : false,
  
  // Cache configuration
  cache: true,
  cacheDirectory: '.jest-cache',
  
  // Watch configuration
  watchPathIgnorePatterns: [
    '/node_modules/',
    '/coverage/',
    '/.git/'
  ],
  
  // Reporter configuration
  reporters: [
    'default',
    ['<rootDir>/tests/reporters/detailed-html-reporter.cjs', {
      outputPath: './test-results/detailed-html-report.html'
    }],
    ...(process.env.CI ? [
      ['jest-junit', {
        outputDirectory: 'test-results',
        outputName: 'junit.xml',
        suiteName: 'HeartConnect Test Suite'
      }]
    ] : []),
    ...(process.env.COLLECT_COVERAGE === 'true' ? [
      ['jest-html-reporters', {
        publicPath: './coverage',
        filename: 'report.html'
      }]
    ] : [])
  ],
  
  
  // Error handling
  errorOnDeprecated: false, // Disable to avoid issues with deprecated APIs
  
  // Notification (disabled due to missing peer dependency)
  notify: false,
  
  // Snapshot configuration
  updateSnapshot: process.env.UPDATE_SNAPSHOTS === 'true',
  
  // Remove projects section that's causing configuration conflicts
  projects: undefined
};