/** @type {import('jest').Config} */
module.exports = {
  displayName: {
    name: 'ACCESSIBILITY',
    color: 'magenta'
  },
  
  // Test environment - JSDOM for accessibility testing
  testEnvironment: 'jsdom',
  
  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/tests/setup/jest.setup.js',
    '<rootDir>/tests/setup/accessibility.setup.js'
  ],
  
  // Module paths
  roots: [
    '<rootDir>/tests/accessibility',
    '<rootDir>/src'
  ],
  
  // Test file patterns - Accessibility tests only
  testMatch: [
    '<rootDir>/tests/accessibility/**/*.test.{js,jsx,ts,tsx}',
    '<rootDir>/tests/accessibility/**/*.a11y.{js,jsx,ts,tsx}',
    '<rootDir>/tests/accessibility/**/*.spec.{js,jsx,ts,tsx}',
    '<rootDir>/src/**/*.a11y.test.{js,jsx,ts,tsx}'
  ],
  
  // Module name mapping
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1',
    '^@utils/(.*)$': '<rootDir>/tests/utils/$1',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$': '<rootDir>/tests/__mocks__/fileMock.js'
  },
  
  // Transform configuration
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      tsconfig: {
        jsx: 'react-jsx',
      },
    }],
    '^.+\\.jsx?$': ['babel-jest', {
      presets: [
        ['@babel/preset-env', { targets: { node: 'current' } }],
        ['@babel/preset-react', { runtime: 'automatic' }]
      ]
    }]
  },
  
  // Transform ignore patterns
  transformIgnorePatterns: [
    'node_modules/(?!(axe-core|@testing-library|react-chartjs-2|chart.js)/)'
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
  
  // Coverage configuration - Focus on UI components for accessibility
  collectCoverageFrom: [
    'src/components/**/*.{js,jsx,ts,tsx}',
    'src/pages/**/*.{js,jsx,ts,tsx}',
    'src/layouts/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{js,jsx,ts,tsx}',
    '!src/**/*.test.{js,jsx,ts,tsx}',
    '!src/**/*.spec.{js,jsx,ts,tsx}',
    '!src/**/__tests__/**/*'
  ],
  
  coverageReporters: [
    'text',
    'lcov',
    'html'
  ],
  
  coverageDirectory: 'coverage/accessibility',
  
  // Accessibility coverage thresholds
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 85,
      lines: 80,
      statements: 80
    },
    './src/components/ui/': {
      branches: 90,
      functions: 95,
      lines: 90,
      statements: 90
    },
    './src/components/forms/': {
      branches: 95,
      functions: 98,
      lines: 95,
      statements: 95
    }
  },
  
  // Extended timeout for accessibility tests (axe-core can be slow)
  testTimeout: 30000,
  
  // Global configuration
  globals: {
    'ts-jest': {
      isolatedModules: true,
      useESM: true
    }
  },
  
  // ESM support
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
  
  // Performance monitoring
  maxWorkers: '50%',
  
  // Mock configuration
  clearMocks: true,
  restoreMocks: true,
  resetMocks: true,
  
  // Verbose output for accessibility details
  verbose: true,
  
  // Cache configuration
  cache: true,
  cacheDirectory: '<rootDir>/node_modules/.cache/jest/accessibility',
  
  // Detect open handles
  detectOpenHandles: true,
  
  // Force exit after tests complete
  forceExit: true,
  
  // Custom reporters for accessibility results
  reporters: [
    'default',
    ['<rootDir>/tests/reporters/accessibility-reporter.js'],
    ['jest-junit', {
      outputDirectory: './test-results/accessibility',
      outputName: 'accessibility-junit.xml',
      suiteName: 'Accessibility Tests'
    }]
  ],
  
  // Skip non-accessibility tests
  testPathIgnorePatterns: [
    '<rootDir>/tests/unit/',
    '<rootDir>/tests/integration/',
    '<rootDir>/tests/e2e/',
    '<rootDir>/tests/performance/',
    '<rootDir>/tests/security/',
    '<rootDir>/node_modules/'
  ],
  
  // Test environment options for accessibility testing
  testEnvironmentOptions: {
    // JSDOM options for accessibility testing
    url: 'http://localhost:3000',
    referrer: 'http://localhost:3000',
    contentType: 'text/html',
    includeNodeLocations: true,
    storageQuota: 10000000\n  }\n};