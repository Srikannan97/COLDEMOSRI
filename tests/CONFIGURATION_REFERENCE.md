# HeartConnect Test Configuration Reference Guide

## 🔧 Configuration Overview

This comprehensive guide covers all configuration options for the HeartConnect test suite, including Jest setup, Playwright configuration, environment variables, and specialized test configurations across all test categories.

## 📁 Configuration File Structure

```
Configuration Files:
├── jest.config.cjs                    # Main Jest configuration
├── playwright.config.ts               # Playwright E2E configuration
├── babel.config.cjs                   # Babel transpilation
├── jest.env.js                       # Environment setup
├── jest.setup.js                     # Global Jest setup
├── tests/config/
│   ├── master-test-config.ts         # Central configuration
│   ├── comprehensive-test-data.ts    # Test data configuration
│   ├── performance-globals.ts        # Performance settings
│   └── test-environment.ts           # Environment detection
├── tests/setup/
│   ├── jest-setup-consolidated.ts    # Main Jest setup
│   ├── integration-setup.ts          # Integration test setup
│   ├── security-setup.ts             # Security test setup
│   └── performance-setup.ts          # Performance test setup
└── package.json                      # NPM scripts and dependencies
```

## ⚙️ Jest Configuration (`jest.config.cjs`)

### Complete Jest Configuration
```javascript
module.exports = {
  // Test environment
  testEnvironment: 'jsdom',
  rootDir: '.',
  
  // Setup files
  setupFiles: ['<rootDir>/jest.env.js'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  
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
  
  // Module name mapping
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
  
  // Transform configuration
  transform: {
    '^.+\\.(ts|tsx)$': ['babel-jest', { 
      presets: [['@babel/preset-env', { modules: 'auto' }], '@babel/preset-typescript', '@babel/preset-react'] 
    }],
    '^.+\\.(js|jsx)$': ['babel-jest', { 
      presets: [['@babel/preset-env', { modules: 'auto' }]] 
    }],
    '^.+\\.mjs$': 'babel-jest'
  },
  
  // ES Module support
  transformIgnorePatterns: [
    'node_modules/(?!(@supabase|lucide-react|node-fetch|data-uri-to-buffer|fetch-blob|formdata-polyfill)/)'
  ],
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
  
  // Performance configuration
  maxWorkers: process.env.CI ? 1 : '50%',
  testTimeout: 45000,
  maxConcurrency: 4,
  workerIdleMemoryLimit: '1GB',
  
  // Coverage configuration
  collectCoverage: process.env.COLLECT_COVERAGE === 'true',
  collectCoverageFrom: [
    'src/**/*.{js,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/index.tsx',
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
  
  // Reporters
  reporters: [
    'default',
    ['<rootDir>/tests/reporters/detailed-html-reporter.cjs', {
      outputPath: './test-results/detailed-html-report.html'
    }]
  ]
};
```

### Jest Configuration Options Explained

#### Core Settings
```javascript
{
  testEnvironment: 'jsdom',        // Browser-like environment for React
  rootDir: '.',                    // Project root directory
  verbose: !!process.env.CI,       // Detailed output in CI
  bail: process.env.CI ? 1 : false // Fail fast in CI
}
```

#### Module Resolution
```javascript
{
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',           // @ alias for src/
    '^@tests/(.*)$': '<rootDir>/tests/$1',    // @tests alias
    '\\.(css|less|scss)$': 'identity-obj-proxy' // Mock CSS imports
  }
}
```

#### Performance Tuning
```javascript
{
  maxWorkers: process.env.CI ? 1 : '50%',   // Parallel workers
  testTimeout: 45000,                       // 45s timeout
  maxConcurrency: 4,                        // Max concurrent tests
  workerIdleMemoryLimit: '1GB'              // Memory limit per worker
}
```

## 🎭 Playwright Configuration (`playwright.config.ts`)

### Complete Playwright Configuration
```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : 2,
  
  // Timeouts
  timeout: 60000,
  expect: { timeout: 10000 },
  
  // Global setup/teardown
  globalSetup: './tests/global-setup.ts',
  globalTeardown: './tests/global-teardown.ts',
  
  // Reporters
  reporter: [
    ['html', { outputFolder: 'test-results/html-report' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['line']
  ],
  
  // Default options
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    navigationTimeout: 30000,
    actionTimeout: 10000,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    
    contextOptions: {
      permissions: ['camera', 'microphone', 'notifications'],
      geolocation: { longitude: -122.4194, latitude: 37.7749 }
    }
  },
  
  // Browser projects
  projects: [
    // Setup/cleanup
    { name: 'setup', testMatch: /.*\.setup\.ts/, teardown: 'cleanup' },
    { name: 'cleanup', testMatch: /.*\.cleanup\.ts/ },
    
    // Desktop browsers
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup']
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      dependencies: ['setup']
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      dependencies: ['setup']
    },
    
    // Mobile devices
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
      dependencies: ['setup']
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 12'] },
      dependencies: ['setup']
    },
    
    // Specialized testing
    {
      name: 'accessibility',
      use: { ...devices['Desktop Chrome'] },
      testDir: './tests/accessibility',
      dependencies: ['setup']
    },
    
    {
      name: 'performance',
      use: { ...devices['Desktop Chrome'] },
      testDir: './tests/performance',
      dependencies: ['setup']
    }
  ],
  
  // Web server (for local development)
  webServer: process.env.CI ? undefined : {
    command: 'npm run dev',
    port: 5173,
    reuseExistingServer: !process.env.CI,
    timeout: 120000
  }
});
```

### Playwright Configuration Options

#### Browser Configuration
```typescript
{
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
        locale: 'en-US'
      }
    }
  ]
}
```

#### Test Execution Settings
```typescript
{
  fullyParallel: true,              // Run tests in parallel
  retries: process.env.CI ? 2 : 1,  // Retry failed tests
  workers: process.env.CI ? 1 : 2,  // Parallel workers
  timeout: 60000,                   // Test timeout
  forbidOnly: !!process.env.CI      // Prevent .only in CI
}
```

## 🌍 Environment Configuration

### Environment Variables (`.env.test`)
```bash
# Application environment
NODE_ENV=test
VITE_APP_ENV=test

# Supabase configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Testing configuration
PLAYWRIGHT_BASE_URL=http://localhost:5173
COLLECT_COVERAGE=true
UPDATE_SNAPSHOTS=false

# Performance testing
PERFORMANCE_BUDGET_PAGE_LOAD=3000
PERFORMANCE_BUDGET_API_RESPONSE=500

# Security testing
SECURITY_SCAN_DEPTH=comprehensive
OWASP_ZAP_API_KEY=your-zap-key

# CI/CD configuration
CI=false
GITHUB_ACTIONS=false
```

### Environment Setup (`jest.env.js`)
```javascript
// Mock environment variables for testing
globalThis.importMeta = {
  env: {
    VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL || 'https://test-project.supabase.co',
    VITE_SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY || 'test-anon-key',
    VITE_APP_ENV: 'test',
    NODE_ENV: 'test'
  }
};

// Mock fetch for tests
global.fetch = require('node-fetch');

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});
```

## 🏗️ Central Test Configuration (`tests/config/master-test-config.ts`)

### Master Configuration File
```typescript
export interface TestConfig {
  environments: {
    [key: string]: EnvironmentConfig;
  };
  categories: {
    [key: string]: CategoryConfig;
  };
  performance: PerformanceConfig;
  security: SecurityConfig;
  coverage: CoverageConfig;
}

export const TEST_CONFIG: TestConfig = {
  environments: {
    local: {
      baseUrl: 'http://localhost:5173',
      apiUrl: 'http://localhost:54321',
      database: 'test_local',
      timeout: 30000
    },
    ci: {
      baseUrl: 'http://localhost:5173',
      apiUrl: 'http://localhost:54321',
      database: 'test_ci',
      timeout: 60000
    },
    staging: {
      baseUrl: 'https://staging.heartconnect.dev',
      apiUrl: 'https://api-staging.heartconnect.dev',
      database: 'test_staging',
      timeout: 45000
    }
  },
  
  categories: {
    unit: {
      timeout: 5000,
      parallel: true,
      maxWorkers: '75%',
      coverage: true
    },
    integration: {
      timeout: 15000,
      parallel: true,
      maxWorkers: '50%',
      coverage: true
    },
    e2e: {
      timeout: 60000,
      parallel: false,
      maxWorkers: 2,
      coverage: false
    },
    security: {
      timeout: 30000,
      parallel: true,
      maxWorkers: '25%',
      coverage: false
    },
    performance: {
      timeout: 120000,
      parallel: false,
      maxWorkers: 1,
      coverage: false
    }
  },
  
  performance: {
    budgets: {
      pageLoad: 3000,
      apiResponse: 500,
      firstContentfulPaint: 1500,
      largestContentfulPaint: 2500
    },
    monitoring: {
      memoryThreshold: '512MB',
      cpuThreshold: 80,
      networkThreshold: '1MB'
    }
  },
  
  security: {
    scanDepth: 'comprehensive',
    vulnerabilityThreshold: 'medium',
    complianceChecks: ['OWASP', 'GDPR', 'SOC2'],
    authenticationTests: true,
    penetrationTesting: true
  },
  
  coverage: {
    threshold: {
      global: {
        branches: 70,
        functions: 70,
        lines: 70,
        statements: 70
      }
    },
    exclude: [
      '**/*.d.ts',
      '**/test-utils/**',
      '**/stories/**',
      '**/mocks/**'
    ]
  }
};
```

## ⚡ Performance Configuration

### Performance Test Configuration (`tests/config/performance-globals.ts`)
```typescript
export const PERFORMANCE_CONFIG = {
  budgets: {
    // Page performance budgets (milliseconds)
    pageLoad: 3000,
    firstContentfulPaint: 1500,
    largestContentfulPaint: 2500,
    firstInputDelay: 100,
    cumulativeLayoutShift: 0.1,
    
    // API performance budgets
    apiResponse: 500,
    databaseQuery: 100,
    fileUpload: 5000,
    
    // Resource budgets
    bundleSize: '500KB',
    imageSize: '100KB',
    totalPageSize: '2MB'
  },
  
  loadTesting: {
    concurrentUsers: 100,
    rampUpTime: 30,
    testDuration: 300,
    thinkTime: 1000
  },
  
  monitoring: {
    sampleRate: 0.1,
    errorThreshold: 0.01,
    responseTimePercentile: 95
  },
  
  optimization: {
    cacheStrategy: 'aggressive',
    compressionLevel: 'high',
    bundleAnalysis: true,
    memoryProfiling: true
  }
};
```

### Performance Setup (`tests/setup/performance-setup.ts`)
```typescript
import { PERFORMANCE_CONFIG } from '../config/performance-globals';

export class PerformanceTestSetup {
  static setupPerformanceMonitoring(): void {
    // Setup performance observers
    global.performanceObserver = new PerformanceObserver();
    
    // Configure memory monitoring
    global.memoryMonitor = new MemoryMonitor({
      threshold: PERFORMANCE_CONFIG.monitoring.memoryThreshold,
      interval: 1000
    });
    
    // Setup CPU profiling
    if (process.env.PERFORMANCE_PROFILING === 'true') {
      global.cpuProfiler = new CPUProfiler();
    }
  }
  
  static async setupLoadTestEnvironment(): Promise<void> {
    // Configure load testing
    global.loadTestConfig = PERFORMANCE_CONFIG.loadTesting;
    
    // Setup test data for load testing
    await this.createLoadTestData();
  }
}
```

## 🔒 Security Configuration

### Security Test Configuration (`tests/setup/security-setup.ts`)
```typescript
export const SECURITY_CONFIG = {
  vulnerabilityScanning: {
    enabled: true,
    scanDepth: 'comprehensive',
    tools: ['owasp-zap', 'snyk', 'custom-scanner'],
    threshold: 'medium'
  },
  
  penetrationTesting: {
    enabled: true,
    scenarios: [
      'sql-injection',
      'xss-attacks',
      'csrf-attacks',
      'authentication-bypass',
      'authorization-flaws',
      'data-exposure'
    ]
  },
  
  complianceChecking: {
    standards: ['OWASP', 'GDPR', 'HIPAA', 'SOC2'],
    auditLevel: 'strict',
    reportingFormat: 'detailed'
  },
  
  authenticationTesting: {
    sessionManagement: true,
    passwordPolicies: true,
    multiFactorAuth: true,
    tokenValidation: true
  }
};

export class SecurityTestSetup {
  static initializeSecurityTools(): void {
    // Initialize OWASP ZAP
    global.zapClient = new ZAPClient({
      proxy: 'http://localhost:8080'
    });
    
    // Initialize vulnerability scanner
    global.vulnScanner = new VulnerabilityScanner(SECURITY_CONFIG);
    
    // Setup security monitoring
    global.securityMonitor = new SecurityMonitor();
  }
}
```

## 🗄️ Database Configuration

### Database Test Configuration
```typescript
export const DATABASE_CONFIG = {
  connections: {
    test: {
      url: process.env.TEST_DATABASE_URL,
      maxConnections: 5,
      idleTimeout: 30000
    },
    integration: {
      url: process.env.INTEGRATION_DATABASE_URL,
      maxConnections: 10,
      idleTimeout: 60000
    }
  },
  
  cleanup: {
    strategy: 'truncate',
    excludeTables: ['migrations', 'system_settings'],
    verifyCleanup: true
  },
  
  fixtures: {
    autoLoad: true,
    directory: './tests/fixtures',
    format: 'json'
  },
  
  performance: {
    queryTimeout: 5000,
    transactionTimeout: 10000,
    connectionPoolSize: 10
  }
};
```

## 🎨 Babel Configuration (`babel.config.cjs`)

### Babel Configuration for Testing
```javascript
module.exports = {
  presets: [
    [
      '@babel/preset-env',
      {
        targets: {
          node: 'current'
        },
        modules: 'auto'
      }
    ],
    [
      '@babel/preset-typescript',
      {
        isTSX: true,
        allExtensions: true
      }
    ],
    [
      '@babel/preset-react',
      {
        runtime: 'automatic'
      }
    ]
  ],
  plugins: [
    '@babel/plugin-transform-runtime',
    '@babel/plugin-proposal-class-properties',
    '@babel/plugin-proposal-optional-chaining',
    '@babel/plugin-proposal-nullish-coalescing-operator'
  ],
  env: {
    test: {
      plugins: [
        'babel-plugin-dynamic-import-node'
      ]
    }
  }
};
```

## 📋 NPM Scripts Configuration (`package.json`)

### Complete Test Scripts
```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:unit": "jest tests/unit",
    "test:integration": "jest tests/integration",
    "test:security": "npm run test:security:all",
    "test:security:all": "node -r ts-node/register tests/security/security-test-runner.ts",
    "test:performance": "jest --config=jest.performance.config.js",
    "test:e2e": "playwright test --config=playwright.config.ts",
    "test:e2e:chromium": "playwright test --project=chromium",
    "test:e2e:firefox": "playwright test --project=firefox",
    "test:e2e:webkit": "playwright test --project=webkit",
    "test:e2e:mobile": "playwright test --project=mobile-chrome",
    "test:e2e:headed": "playwright test --headed",
    "test:e2e:debug": "playwright test --debug",
    "test:consolidated": "ts-node scripts/test-runner-master.ts",
    "test:consolidated:parallel": "ts-node scripts/test-runner-master.ts --parallel",
    "test:full-suite": "ts-node scripts/test-runner-master.ts --categories unit,integration,security,performance,e2e",
    "test:quick": "npm run test:unit:fast && npm run test:integration",
    "test:pre-commit": "npm run test:quick && npm run test:e2e:critical",
    "test:pre-deploy": "npm run test:full-suite"
  }
}
```

## 🔧 Advanced Configuration Options

### Custom Jest Configuration for Different Test Types

#### Unit Test Configuration
```javascript
// tests/jest.config.unit.js
module.exports = {
  displayName: 'Unit Tests',
  testMatch: ['<rootDir>/tests/unit/**/*.test.{js,ts,tsx}'],
  collectCoverage: true,
  coverageDirectory: '<rootDir>/coverage/unit',
  maxWorkers: '75%',
  testTimeout: 5000
};
```

#### Integration Test Configuration
```javascript
// tests/jest.config.integration.js
module.exports = {
  displayName: 'Integration Tests',
  testMatch: ['<rootDir>/tests/integration/**/*.test.{js,ts,tsx}'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup/integration-setup.ts'],
  testTimeout: 15000,
  maxWorkers: '50%'
};
```

#### Security Test Configuration
```javascript
// tests/jest.config.security.js
module.exports = {
  displayName: 'Security Tests',
  testMatch: ['<rootDir>/tests/security/**/*.test.{js,ts,tsx}'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup/security-setup.ts'],
  testTimeout: 30000,
  maxWorkers: '25%'
};
```

### Environment-Specific Configurations

#### CI Environment Configuration
```javascript
// For CI environments
if (process.env.CI) {
  module.exports = {
    ...baseConfig,
    maxWorkers: 1,
    bail: 1,
    verbose: true,
    collectCoverage: true,
    coverageReporters: ['text', 'lcov', 'clover'],
    reporters: [
      'default',
      ['jest-junit', {
        outputDirectory: 'test-results',
        outputName: 'junit.xml'
      }]
    ]
  };
}
```

#### Local Development Configuration
```javascript
// For local development
if (!process.env.CI) {
  module.exports = {
    ...baseConfig,
    watchMode: true,
    notify: true,
    collectCoverage: false,
    verbose: false
  };
}
```

## 🚀 Configuration Best Practices

### Performance Optimization
```javascript
{
  // Use appropriate worker count
  maxWorkers: process.env.CI ? 1 : '50%',
  
  // Set realistic timeouts
  testTimeout: 30000, // 30 seconds
  
  // Enable caching
  cache: true,
  cacheDirectory: '<rootDir>/.jest-cache',
  
  // Optimize for CI
  bail: process.env.CI ? 1 : false,
  
  // Memory management
  workerIdleMemoryLimit: '1GB'
}
```

### Coverage Configuration
```javascript
{
  // Collect coverage selectively
  collectCoverage: process.env.COLLECT_COVERAGE === 'true',
  
  // Focus on source files
  collectCoverageFrom: [
    'src/**/*.{js,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{js,ts,tsx}'
  ],
  
  // Set realistic thresholds
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70
    }
  }
}
```

## 🔍 Troubleshooting Configuration Issues

### Common Configuration Problems

#### ES Module Issues
```javascript
// Solution: Configure transform ignore patterns
transformIgnorePatterns: [
  'node_modules/(?!(esm-package|another-esm-package)/)'
]
```

#### TypeScript Configuration Issues
```javascript
// Solution: Proper TypeScript setup
transform: {
  '^.+\\.tsx?$': ['babel-jest', {
    presets: [
      '@babel/preset-env',
      '@babel/preset-typescript',
      '@babel/preset-react'
    ]
  }]
}
```

#### Mock Resolution Problems
```javascript
// Solution: Correct module mapping
moduleNameMapper: {
  '^@/(.*)$': '<rootDir>/src/$1',
  '^node-fetch$': '<rootDir>/tests/__mocks__/node-fetch.js'
}
```

### Debugging Configuration
```bash
# Test configuration validation
npm run test -- --showConfig

# Debug Jest configuration
npm run test -- --debug

# Verbose test output
npm run test -- --verbose

# Show coverage details
npm run test:coverage -- --verbose
```

---

**Configuration Reference Status**: ✅ **Complete and Current**  
**Last Updated**: September 1, 2025  
**Version**: 1.0  
**Next Review**: October 1, 2025