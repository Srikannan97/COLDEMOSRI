/**
 * Jest Configuration for Unit Tests - HeartConnect
 * Optimized for TypeScript ES modules and unit test execution
 */

module.exports = {
  displayName: 'Unit Tests',
  testEnvironment: 'jsdom',
  
  // Root directory
  rootDir: '.',
  
  // Test patterns - Only unit tests
  testMatch: [
    '<rootDir>/tests/unit/**/*.test.{js,ts,tsx}'
  ],
  
  // Ignore patterns
  testPathIgnorePatterns: [
    '/node_modules/',
    '/build/',
    '/dist/',
    '/coverage/',
    '/.next/',
    '__generated__'
  ],
  
  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/jest.unit.setup.cjs'
  ],
  
  // Module name mapping
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1',
    '^@/components/(.*)$': '<rootDir>/src/components/$1',
    '^@/lib/(.*)$': '<rootDir>/src/lib/$1',
    '^@/types/(.*)$': '<rootDir>/src/types/$1',
    '^@/utils/(.*)$': '<rootDir>/src/utils/$1',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$': '<rootDir>/tests/__mocks__/fileMock.js'
  },
  
  // TypeScript and ES module support
  preset: 'ts-jest/presets/default-esm',
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
  globals: {
    'ts-jest': {
      useESM: true,
      tsconfig: {
        module: 'esnext',
        target: 'es2020',
        jsx: 'react-jsx',
        allowSyntheticDefaultImports: true,
        esModuleInterop: true,
        moduleResolution: 'node'
      }
    }
  },
  
  // Transform configuration
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', {
      useESM: true,
      tsconfig: {
        module: 'esnext',
        target: 'es2020',
        jsx: 'react-jsx',
        allowSyntheticDefaultImports: true,
        esModuleInterop: true,
        moduleResolution: 'node'
      }
    }]
  },
  
  // Transform ignore patterns
  transformIgnorePatterns: [
    'node_modules/(?!(@supabase|lucide-react|node-fetch|data-uri-to-buffer|fetch-blob|formdata-polyfill)/)'
  ],
  
  // File extensions
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  
  // Coverage configuration
  collectCoverage: process.env.COLLECT_COVERAGE === 'true',
  collectCoverageFrom: [
    'src/**/*.{js,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/index.tsx',
    '!src/main.tsx',
    '!src/reportWebVitals.ts',
    '!src/**/*.stories.{js,ts,tsx}',
    '!src/**/__tests__/**',
    '!src/**/test-utils/**'
  ],
  coverageDirectory: 'coverage/unit',
  coverageReporters: ['text', 'lcov', 'html', 'json'],
  coverageThreshold: {
    global: {
      branches: 60,
      functions: 60,
      lines: 60,
      statements: 60
    }
  },
  
  // Performance configuration
  maxWorkers: '50%',
  testTimeout: 15000,
  maxConcurrency: 4,
  workerIdleMemoryLimit: '512MB',
  
  // Additional optimizations
  cache: true,
  cacheDirectory: '<rootDir>/.jest-cache',
  clearMocks: true,
  restoreMocks: true,
  
  // Verbose output
  verbose: true,
  
  // Error handling
  errorOnDeprecated: false,
  notify: false,
  bail: false,
  
  // Test environment options
  testEnvironmentOptions: {
    url: 'http://localhost:3000'
  },
  
  // Module directories
  moduleDirectories: ['node_modules', '<rootDir>/src'],
  
  // Watch configuration
  watchPathIgnorePatterns: [
    '/node_modules/',
    '/coverage/',
    '/.git/'
  ]
};