/**
 * Advanced E2E Testing Configuration for HeartConnect
 * Comprehensive testing setup with all advanced features
 */

import { defineConfig, devices } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  testDir: './tests/e2e',
  
  /* Global test timeout */
  timeout: 120000,
  
  /* Expect timeout */
  expect: {
    timeout: 15000
  },
  
  /* Run tests in parallel */
  fullyParallel: true,
  
  /* Fail the build on CI if you accidentally left test.only */
  forbidOnly: !!process.env.CI,
  
  /* Retry configuration */
  retries: process.env.CI ? 2 : 1,
  
  /* Opt out of parallel tests on CI for stability */
  workers: process.env.CI ? 2 : 4,
  
  /* Reporter configuration for comprehensive reporting */
  reporter: [
    ['html', { 
      outputFolder: 'test-results/e2e-html-report',
      open: 'never'
    }],
    ['json', { 
      outputFile: 'test-results/e2e-results.json' 
    }],
    ['junit', { 
      outputFile: 'test-results/e2e-junit.xml' 
    }],
    ['line'],
    // Custom reporter for advanced metrics
    [path.resolve(__dirname, './tests/e2e/reporters/advanced-reporter.ts')]
  ],
  
  /* Global setup and teardown */
  globalSetup: path.resolve(__dirname, './tests/e2e/global-setup.ts'),
  globalTeardown: path.resolve(__dirname, './tests/e2e/global-teardown.ts'),
  
  /* Shared settings for all projects */
  use: {
    /* Base URL */
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173',
    
    /* Collect trace when retrying the failed test */
    trace: 'retain-on-failure',
    
    /* Take screenshot on failure */
    screenshot: 'only-on-failure',
    
    /* Record video for failed tests */
    video: 'retain-on-failure',
    
    /* Navigation timeout */
    navigationTimeout: 30000,
    
    /* Action timeout */
    actionTimeout: 15000,
    
    /* Ignore HTTPS errors */
    ignoreHTTPSErrors: true,
    
    /* Extra HTTP headers */
    extraHTTPHeaders: {
      'X-Test-Environment': 'e2e-testing'
    },
    
    /* Context options */
    contextOptions: {
      permissions: ['camera', 'microphone', 'notifications', 'geolocation'],
      geolocation: { longitude: -122.4194, latitude: 37.7749 }
    }
  },

  /* Test projects for different scenarios */
  projects: [
    // Setup project for authentication and data preparation
    {
      name: 'setup',
      testMatch: /global\.setup\.ts/,
      teardown: 'cleanup'
    },
    
    // Cleanup project
    {
      name: 'cleanup',
      testMatch: /global\.teardown\.ts/
    },
    
    /* Desktop Browsers - Full Test Suite */
    {
      name: 'chromium-comprehensive',
      use: { 
        ...devices['Desktop Chrome'],
        viewport: { width: 1920, height: 1080 }
      },
      dependencies: ['setup'],
      testMatch: ['**/workflows/*.spec.ts', '**/comprehensive-*.spec.ts']
    },
    {
      name: 'firefox-comprehensive',
      use: { 
        ...devices['Desktop Firefox'],
        viewport: { width: 1920, height: 1080 }
      },
      dependencies: ['setup'],
      testMatch: ['**/workflows/*.spec.ts', '**/comprehensive-*.spec.ts']
    },
    {
      name: 'webkit-comprehensive',
      use: { 
        ...devices['Desktop Safari'],
        viewport: { width: 1920, height: 1080 }
      },
      dependencies: ['setup'],
      testMatch: ['**/workflows/*.spec.ts', '**/comprehensive-*.spec.ts']
    },
    
    /* Mobile Devices - Touch Interactions */
    {
      name: 'mobile-chrome',
      use: { 
        ...devices['Pixel 5'],
        hasTouch: true
      },
      dependencies: ['setup'],
      testMatch: ['**/mobile-*.spec.ts', '**/touch-*.spec.ts']
    },
    {
      name: 'mobile-safari',
      use: { 
        ...devices['iPhone 12'],
        hasTouch: true
      },
      dependencies: ['setup'],
      testMatch: ['**/mobile-*.spec.ts', '**/touch-*.spec.ts']
    },
    
    /* Tablet Devices */
    {
      name: 'tablet-chrome',
      use: { 
        ...devices['iPad Pro'],
        hasTouch: true
      },
      dependencies: ['setup'],
      testMatch: ['**/tablet-*.spec.ts', '**/responsive-*.spec.ts']
    },
    
    /* Cross-Browser Compatibility */
    {
      name: 'cross-browser-compatibility',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testMatch: ['**/cross-browser-*.spec.ts']
    },
    
    /* Authentication Flows */
    {
      name: 'authentication-flows',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testMatch: ['**/authentication-*.spec.ts'],
      timeout: 180000 // Extended timeout for auth flows
    },
    
    /* Spiritual Analysis Workflows */
    {
      name: 'spiritual-analysis',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testMatch: ['**/spiritual-*.spec.ts']
    },
    
    /* Coaching Workflows */
    {
      name: 'coaching-workflows',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testMatch: ['**/coaching-*.spec.ts']
    },
    
    /* Community Interactions */
    {
      name: 'community-interactions',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testMatch: ['**/community-*.spec.ts']
    },
    
    /* Payment Flows */
    {
      name: 'payment-flows',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testMatch: ['**/payment-*.spec.ts']
    },
    
    /* Real-time Features */
    {
      name: 'realtime-features',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testMatch: ['**/realtime-*.spec.ts', '**/websocket-*.spec.ts']
    },
    
    /* Performance Testing */
    {
      name: 'performance-testing',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testMatch: ['**/performance-*.spec.ts'],
      timeout: 300000 // 5 minutes for performance tests
    },
    
    /* Accessibility Testing */
    {
      name: 'accessibility-testing',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testMatch: ['**/accessibility-*.spec.ts']
    },
    
    /* Visual Regression Testing */
    {
      name: 'visual-regression',
      use: { 
        ...devices['Desktop Chrome'],
        viewport: { width: 1920, height: 1080 }
      },
      dependencies: ['setup'],
      testMatch: ['**/visual-*.spec.ts']
    },
    
    /* Security Testing */
    {
      name: 'security-testing',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testMatch: ['**/security-*.spec.ts']
    },
    
    /* Error Scenario Testing */
    {
      name: 'error-scenarios',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testMatch: ['**/error-*.spec.ts']
    },
    
    /* Data Consistency Testing */
    {
      name: 'data-consistency',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testMatch: ['**/data-consistency-*.spec.ts']
    },
    
    /* API Integration Testing */
    {
      name: 'api-integration',
      use: {
        baseURL: process.env.API_BASE_URL || 'http://localhost:54321'
      },
      testMatch: ['**/api-*.spec.ts']
    },
    
    /* Edge Cases Testing */
    {
      name: 'edge-cases',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testMatch: ['**/edge-cases-*.spec.ts']
    }
  ],

  /* Output directories */
  outputDir: 'test-results/e2e-artifacts',
  
  /* Web Server (conditionally start for local development) */
  webServer: process.env.CI ? undefined : {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    port: 5173,
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
    env: {
      NODE_ENV: 'test'
    }
  },
  
  /* Metadata for test reporting */
  metadata: {
    testSuiteVersion: '2.0.0',
    frameworkVersion: require('./package.json').version,
    environment: process.env.NODE_ENV || 'development',
    buildId: process.env.BUILD_ID || 'local-build',
    testRunner: 'playwright-advanced-e2e'
  }
});
