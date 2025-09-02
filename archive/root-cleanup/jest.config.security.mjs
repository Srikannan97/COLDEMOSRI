/** 
 * Security Test Jest Configuration for HeartConnect
 * Fixes TypeScript parsing issues and optimizes for security testing
 */

export default {
  preset: 'ts-jest/presets/default-esm',
  testEnvironment: 'node',
  extensionsToTreatAsEsm: ['.ts'],
  
  displayName: {
    name: 'SECURITY TESTS',
    color: 'red'
  },
  
  // Root directories
  roots: ['<rootDir>/tests/security', '<rootDir>/src'],
  
  // Test file patterns - Security tests only
  testMatch: [
    '<rootDir>/tests/security/**/*.test.ts',
    '<rootDir>/tests/security/**/*.security.ts',
    '<rootDir>/tests/security/**/*.spec.ts'
  ],
  
  // Module name mapping for imports
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1',
    '^@utils/(.*)$': '<rootDir>/tests/utils/$1',
    '^@security/(.*)$': '<rootDir>/tests/security/$1'
  },
  
  // Transform configuration for TypeScript
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      useESM: true,
      tsconfig: {
        module: 'ES2022',
        target: 'ES2022',
        moduleResolution: 'node',
        allowSyntheticDefaultImports: true,
        esModuleInterop: true,
        skipLibCheck: true,
        strict: true
      }
    }]
  },
  
  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/config/testing/jest.security.env.js'
  ],
  
  // Module file extensions
  moduleFileExtensions: ['ts', 'js', 'json', 'node'],
  
  // Coverage configuration - Focus on security-critical code
  collectCoverageFrom: [
    'src/lib/auth-helpers.ts',
    'src/lib/encryption/**/*.{js,ts}',
    'src/lib/security/**/*.{js,ts}',
    'src/lib/privacy/**/*.{js,ts}',
    'src/components/auth/**/*.{js,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.test.{js,ts}',
    '!src/**/*.spec.{js,ts}'
  ],
  
  coverageReporters: ['text', 'lcov', 'html', 'json'],
  coverageDirectory: 'coverage/security',
  
  // Security-specific timeouts (crypto operations can be slow)
  testTimeout: 45000,
  
  // Performance settings for security isolation
  maxWorkers: 1,
  
  // Mock and cleanup configuration
  clearMocks: true,
  restoreMocks: true,
  resetMocks: true,
  
  // Verbose output for security test details
  verbose: true,
  
  // Handle async operations properly
  detectOpenHandles: true,
  forceExit: true,
  
  // Global test environment
  globals: {
    'ts-jest': {
      useESM: true
    }
  },
  
  // Ignore non-security tests
  testPathIgnorePatterns: [
    '<rootDir>/tests/unit/',
    '<rootDir>/tests/integration/',
    '<rootDir>/tests/e2e/',
    '<rootDir>/tests/performance/',
    '<rootDir>/tests/accessibility/',
    '<rootDir>/node_modules/'
  ],
  
  // Custom reporters
  reporters: [
    'default',
    ['jest-junit', {
      outputDirectory: './test-results/security',
      outputName: 'security-junit.xml',
      suiteName: 'Security Tests',
      classNameTemplate: '{classname}',
      titleTemplate: '{title}',
      ancestorSeparator: ' › ',
      usePathForSuiteName: true
    }]
  ]
};