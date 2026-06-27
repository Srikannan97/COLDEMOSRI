/**
 * Master Test Configuration for HeartConnect
 * Consolidated configuration for all test types: Unit, Integration, E2E, Security, Performance
 */

import type { Config } from 'jest';
import { devices } from '@playwright/test';

// Test categories and their configurations
export const TEST_CATEGORIES = {
  UNIT: 'unit',
  INTEGRATION: 'integration', 
  E2E: 'e2e',
  SECURITY: 'security',
  PERFORMANCE: 'performance',
  API: 'api',
  ACCESSIBILITY: 'accessibility',
  VISUAL: 'visual'
} as const;

// Test environment configurations
export const TEST_ENVIRONMENTS = {
  DEVELOPMENT: 'development',
  STAGING: 'staging',
  PRODUCTION: 'production'
} as const;

// Jest configurations for different test types
export const JEST_CONFIGS = {
  // Base configuration shared across all test types
  BASE: {
    testEnvironment: 'jsdom',
    setupFiles: ['<rootDir>/jest.env.js'],
    setupFilesAfterEnv: ['<rootDir>/tests/setup/jest-setup-consolidated.ts'],
    moduleNameMapper: {
      '^@/(.*)$': '<rootDir>/src/$1',
      '^@tests/(.*)$': '<rootDir>/tests/$1',
      '^@/components/(.*)$': '<rootDir>/src/components/$1',
      '^@/lib/(.*)$': '<rootDir>/src/lib/$1',
      '^@/types/(.*)$': '<rootDir>/src/types/$1',
      '^@/utils/(.*)$': '<rootDir>/src/utils/$1',
      '^@/services/(.*)$': '<rootDir>/src/services/$1',
      '^node-fetch$': '<rootDir>/tests/__mocks__/node-fetch.js',
      '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
      '\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$': '<rootDir>/tests/__mocks__/fileMock.js'
    },
    transform: {
      '^.+\\.(ts|tsx)$': ['babel-jest', { 
        presets: [['@babel/preset-env', { modules: 'auto' }], '@babel/preset-typescript', '@babel/preset-react'] 
      }],
      '^.+\\.(js|jsx)$': ['babel-jest', { 
        presets: [['@babel/preset-env', { modules: 'auto' }]] 
      }],
      '^.+\\.mjs$': 'babel-jest'
    },
    transformIgnorePatterns: [
      'node_modules/(?!(@supabase|lucide-react|node-fetch|data-uri-to-buffer|fetch-blob|formdata-polyfill)/)'
    ],
    extensionsToTreatAsEsm: ['.ts', '.tsx'],
    moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
    clearMocks: true,
    restoreMocks: true,
    cache: true,
    cacheDirectory: '<rootDir>/.jest-cache'
  } as Partial<Config>,

  // Unit tests configuration
  UNIT: {
    displayName: 'Unit Tests',
    testMatch: [
      '<rootDir>/tests/unit/**/*.test.{ts,tsx}',
      '<rootDir>/src/**/__tests__/**/*.{ts,tsx}',
      '<rootDir>/src/**/*.test.{ts,tsx}'
    ],
    collectCoverageFrom: [
      'src/**/*.{ts,tsx}',
      '!src/**/*.d.ts',
      '!src/main.tsx',
      '!src/**/*.stories.{ts,tsx}',
      '!src/**/__tests__/**',
      '!src/**/test-utils/**'
    ],
    coverageDirectory: 'coverage/unit',
    testTimeout: 15000,
    maxWorkers: '75%'
  } as Partial<Config>,

  // Integration tests configuration
  INTEGRATION: {
    displayName: 'Integration Tests',
    testMatch: ['<rootDir>/tests/integration/**/*.test.{ts,tsx}'],
    testTimeout: 30000,
    maxWorkers: '50%',
    setupFilesAfterEnv: [
      '<rootDir>/tests/setup/jest-setup-consolidated.ts',
      '<rootDir>/tests/setup/integration-setup.ts'
    ]
  } as Partial<Config>,

  // API tests configuration
  API: {
    displayName: 'API Tests',
    testMatch: ['<rootDir>/tests/api/**/*.test.{ts,tsx}'],
    testEnvironment: 'node',
    testTimeout: 20000,
    maxWorkers: '25%'
  } as Partial<Config>,

  // Security tests configuration
  SECURITY: {
    displayName: 'Security Tests',
    testMatch: ['<rootDir>/tests/security/**/*.test.{ts,tsx}'],
    testTimeout: 45000,
    maxWorkers: 2,
    setupFilesAfterEnv: [
      '<rootDir>/tests/setup/jest-setup-consolidated.ts',
      '<rootDir>/tests/setup/security-setup.ts'
    ]
  } as Partial<Config>,

  // Performance tests configuration
  PERFORMANCE: {
    displayName: 'Performance Tests',
    testMatch: ['<rootDir>/tests/performance/**/*.test.{ts,tsx}'],
    testTimeout: 60000,
    maxWorkers: 1,
    setupFilesAfterEnv: [
      '<rootDir>/tests/setup/jest-setup-consolidated.ts',
      '<rootDir>/tests/setup/performance-setup.ts'
    ]
  } as Partial<Config>
};

// Playwright configurations for different test types
export const PLAYWRIGHT_CONFIGS = {
  // Base E2E configuration
  E2E: {
    testDir: './tests/e2e/suites',
    timeout: 60000,
    expect: { timeout: 10000 },
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 1,
    workers: process.env.CI ? 1 : 2,
    reporter: [
      ['html', { outputFolder: 'test-results/e2e-html-report', open: 'never' }],
      ['json', { outputFile: 'test-results/e2e-results.json' }],
      ['junit', { outputFile: 'test-results/e2e-junit.xml' }]
    ],
    use: {
      baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173',
      trace: 'on-first-retry',
      screenshot: 'only-on-failure',
      video: 'retain-on-failure',
      navigationTimeout: 30000,
      actionTimeout: 10000,
      viewport: { width: 1280, height: 720 },
      ignoreHTTPSErrors: true
    },
    projects: [
      { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
      { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
      { name: 'webkit', use: { ...devices['Desktop Safari'] } },
      { name: 'mobile-chrome', use: { ...devices['Pixel 5'] } },
      { name: 'mobile-safari', use: { ...devices['iPhone 12'] } }
    ]
  },

  // API testing configuration
  API: {
    testDir: './tests/api',
    timeout: 30000,
    expect: { timeout: 5000 },
    fullyParallel: true,
    retries: process.env.CI ? 1 : 0,
    workers: process.env.CI ? 2 : 4,
    use: {
      baseURL: process.env.API_BASE_URL || 'http://localhost:54321',
      extraHTTPHeaders: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    }
  },

  // Visual regression testing configuration
  VISUAL: {
    testDir: './tests/visual',
    timeout: 45000,
    expect: {
      timeout: 15000,
      threshold: 0.2,
      toHaveScreenshot: {
        mode: 'css',
        animations: 'disabled'
      }
    },
    use: {
      baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173'
    },
    projects: [
      { name: 'chromium', use: { ...devices['Desktop Chrome'] } }
    ]
  },

  // Performance testing configuration
  PERFORMANCE: {
    testDir: './tests/performance/e2e',
    timeout: 120000,
    expect: { timeout: 20000 },
    retries: 0,
    workers: 1,
    use: {
      baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173',
      trace: 'on'
    }
  },

  // Accessibility testing configuration
  ACCESSIBILITY: {
    testDir: './tests/accessibility',
    timeout: 45000,
    expect: { timeout: 10000 },
    use: {
      baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173'
    },
    projects: [
      { name: 'accessibility-chrome', use: { ...devices['Desktop Chrome'] } }
    ]
  }
};

// Test data and fixtures
export const TEST_DATA = {
  // User test data
  USERS: {
    INDIVIDUAL: {
      email: 'test.individual@heartconnect.test',
      password: 'TestPassword123!',
      name: 'Test Individual User',
      age: 28,
      location: 'San Francisco, CA'
    },
    COUPLE_A: {
      email: 'test.couple.a@heartconnect.test',
      password: 'TestPassword123!',
      name: 'Test Partner A',
      age: 30,
      partnerEmail: 'test.couple.b@heartconnect.test'
    },
    COUPLE_B: {
      email: 'test.couple.b@heartconnect.test',
      password: 'TestPassword123!',
      name: 'Test Partner B',
      age: 29
    },
    COACH: {
      email: 'test.coach@heartconnect.test',
      password: 'CoachPassword123!',
      name: 'Test Coach',
      certification: 'Certified Relationship Coach',
      specialization: 'Couples Therapy'
    },
    ADMIN: {
      email: 'test.admin@heartconnect.test',
      password: 'AdminPassword123!',
      name: 'Test Admin',
      role: 'admin'
    }
  },

  // API endpoints
  API_ENDPOINTS: {
    AUTH: '/auth/v1',
    DATABASE: '/rest/v1',
    REALTIME: '/realtime/v1',
    STORAGE: '/storage/v1',
    EDGE_FUNCTIONS: '/functions/v1'
  },

  // Database tables
  TABLES: {
    USER_PROFILES: 'user_profiles',
    COUPLES: 'couples',
    ASSESSMENTS: 'personality_assessments',
    MESSAGES: 'anonymous_messages',
    COMPATIBILITY: 'compatibility_results',
    SPIRITUAL_ANALYSIS: 'spiritual_analysis_uploads'
  }
};

// Coverage thresholds
export const COVERAGE_THRESHOLDS = {
  UNIT: {
    global: {
      branches: 85,
      functions: 85,
      lines: 85,
      statements: 85
    }
  },
  INTEGRATION: {
    global: {
      branches: 75,
      functions: 75,
      lines: 75,
      statements: 75
    }
  },
  OVERALL: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};

// Performance benchmarks
export const PERFORMANCE_BENCHMARKS = {
  PAGE_LOAD: {
    FAST: 1000, // ms
    ACCEPTABLE: 3000, // ms
    SLOW: 5000 // ms
  },
  API_RESPONSE: {
    FAST: 100, // ms
    ACCEPTABLE: 500, // ms
    SLOW: 2000 // ms
  },
  COMPONENT_RENDER: {
    FAST: 16, // ms (60fps)
    ACCEPTABLE: 33, // ms (30fps)
    SLOW: 100 // ms
  }
};

// Error patterns for security testing
export const SECURITY_PATTERNS = {
  SQL_INJECTION: [
    "'; DROP TABLE users; --",
    "' OR '1'='1",
    "UNION SELECT * FROM users"
  ],
  XSS: [
    '<script>alert("XSS")</script>',
    'javascript:alert("XSS")',
    '<img src=x onerror=alert("XSS")>'
  ],
  CSRF: [
    'Same-Origin',
    'X-Requested-With',
    'CSRF-Token'
  ]
};

export default {
  TEST_CATEGORIES,
  TEST_ENVIRONMENTS,
  JEST_CONFIGS,
  PLAYWRIGHT_CONFIGS,
  TEST_DATA,
  COVERAGE_THRESHOLDS,
  PERFORMANCE_BENCHMARKS,
  SECURITY_PATTERNS
};
