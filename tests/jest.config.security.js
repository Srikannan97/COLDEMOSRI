/** @type {import('jest').Config} */
module.exports = {
  displayName: {
    name: 'SECURITY',
    color: 'red'
  },
  
  // Test environment - Node for security testing
  testEnvironment: 'node',
  
  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/tests/setup/security.setup.js'
  ],
  
  // Module paths
  roots: [
    '<rootDir>/tests/security'
  ],
  
  // Test file patterns - Security tests only
  testMatch: [
    '<rootDir>/tests/security/**/*.test.{js,ts}',
    '<rootDir>/tests/security/**/*.security.{js,ts}',
    '<rootDir>/tests/security/**/*.spec.{js,ts}'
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
  
  // Module file extensions
  moduleFileExtensions: [
    'ts',
    'js',
    'json',
    'node'
  ],
  
  // Coverage configuration - Focus on security-critical code\n  collectCoverageFrom: [\n    'src/lib/auth-helpers.ts',\n    'src/lib/encryption/**/*.{js,ts}',\n    'src/lib/security/**/*.{js,ts}',\n    'src/lib/privacy/**/*.{js,ts}',\n    'src/lib/matchmaking-security.ts',\n    'src/components/auth/**/*.{js,ts,tsx}',\n    '!src/**/*.d.ts',\n    '!src/**/*.test.{js,ts}',\n    '!src/**/*.spec.{js,ts}'\n  ],\n  \n  coverageReporters: [\n    'text',\n    'lcov',\n    'html',\n    'json'\n  ],\n  \n  coverageDirectory: 'coverage/security',\n  \n  // Strict coverage thresholds for security code\n  coverageThreshold: {\n    global: {\n      branches: 95,\n      functions: 98,\n      lines: 95,\n      statements: 95\n    },\n    './src/lib/auth-helpers.ts': {\n      branches: 100,\n      functions: 100,\n      lines: 100,\n      statements: 100\n    },\n    './src/lib/encryption/': {\n      branches: 100,\n      functions: 100,\n      lines: 100,\n      statements: 100\n    },\n    './src/lib/security/': {\n      branches: 100,\n      functions: 100,\n      lines: 100,\n      statements: 100\n    }\n  },\n  \n  // Extended timeout for security tests (crypto operations)\n  testTimeout: 60000, // 1 minute\n  \n  // Global configuration\n  globals: {\n    'ts-jest': {\n      isolatedModules: true\n    }\n  },\n  \n  // Performance monitoring - Fewer workers for security isolation\n  maxWorkers: 2,\n  \n  // Mock configuration - Minimal mocking for security validation\n  clearMocks: true,\n  restoreMocks: false,\n  resetMocks: false,\n  \n  // Verbose output for security test details\n  verbose: true,\n  \n  // Cache configuration\n  cache: true,\n  cacheDirectory: '<rootDir>/node_modules/.cache/jest/security',\n  \n  // Run tests serially for security isolation\n  runInBand: true,\n  \n  // Detect open handles\n  detectOpenHandles: true,\n  \n  // Force exit after tests complete\n  forceExit: true,\n  \n  // Custom reporters for security test results\n  reporters: [\n    'default',\n    ['<rootDir>/tests/reporters/security-reporter.js'],\n    ['jest-junit', {\n      outputDirectory: './test-results/security',\n      outputName: 'security-junit.xml',\n      suiteName: 'Security Tests'\n    }]\n  ],\n  \n  // Skip non-security tests\n  testPathIgnorePatterns: [\n    '<rootDir>/tests/unit/',\n    '<rootDir>/tests/integration/',\n    '<rootDir>/tests/e2e/',\n    '<rootDir>/tests/performance/',\n    '<rootDir>/tests/accessibility/',\n    '<rootDir>/node_modules/'\n  ],\n  \n  // Security-specific test environment variables\n  testEnvironmentOptions: {\n    // Disable network access for security tests (unless explicitly needed)\n    // This can be overridden per test\n  }\n};