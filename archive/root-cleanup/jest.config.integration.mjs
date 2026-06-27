/**
 * Integration Test Jest Configuration
 * Optimized for ES modules and HeartConnect integration testing
 */
export default {
  displayName: 'Integration Tests',
  testEnvironment: 'node',
  
  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/jest.integration.setup.cjs'
  ],
  
  // Test patterns - Integration tests
  testMatch: [
    '<rootDir>/tests/integration/**/*.test.{js,ts,tsx}',
    '<rootDir>/tests/integration/**/*.spec.{js,ts,tsx}'
  ],
  
  // Module name mapping
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1',
    '^@utils/(.*)$': '<rootDir>/tests/utils/$1',
    '^node-fetch$': '<rootDir>/tests/__mocks__/node-fetch.js',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy'
  },
  
  // Transform configuration for ES modules
  preset: 'ts-jest/presets/default-esm',
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
  globals: {
    'ts-jest': {
      useESM: true,
      isolatedModules: true,
      tsconfig: {
        module: 'ESNext'
      }
    }
  },
  
  // Transform patterns
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      useESM: true
    }],
    '^.+\\.jsx?$': ['babel-jest', {
      presets: [
        ['@babel/preset-env', { 
          targets: { node: 'current' },
          modules: false
        }]
      ]
    }]
  },
  
  // Transform ignore patterns
  transformIgnorePatterns: [
    'node_modules/(?!(@supabase|lucide-react|node-fetch)/)'
  ],
  
  // Module file extensions
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  
  // Coverage configuration
  collectCoverageFrom: [
    'src/lib/**/*.{js,ts}',
    'src/services/**/*.{js,ts}',
    '!src/**/*.d.ts',
    '!src/**/*.test.{js,ts}',
    '!src/**/*.spec.{js,ts}'
  ],
  
  coverageDirectory: 'coverage/integration',
  coverageReporters: ['text', 'lcov', 'html'],
  
  // Integration test timeout
  testTimeout: 45000,
  
  // Performance settings
  maxWorkers: 1,
  runInBand: true,
  
  // Mock configuration
  clearMocks: true,
  restoreMocks: true,
  
  // Handle async operations
  detectOpenHandles: false,
  forceExit: true,
  
  // Verbose output
  verbose: true,
  
  // Cache configuration
  cache: true,
  cacheDirectory: './node_modules/.cache/jest-integration'
};