import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

// Load test environment variables
dotenv.config({ path: '.env.test' });
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Comprehensive Playwright Configuration for HeartConnect
 * With Claude-Flow AI integration for bug analysis and automated fixes
 */
export default defineConfig({
  testDir: './tests',
  
  /* Run tests in files in parallel */
  fullyParallel: true,
  
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  
  /* Retry on CI only */
  retries: process.env.CI ? 3 : 2,
  
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 2 : 4,
  
  /* Global timeout settings - increased for comprehensive UI tests */
  timeout: 120000,
  expect: {
    timeout: 15000
  },
  
  /* Global setup and teardown */
  globalSetup: './tests/e2e/global-setup.ts',
  globalTeardown: './tests/e2e/global-teardown.ts',
  
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['html', { 
      outputFolder: 'test-results/html-report',
      open: 'never' 
    }],
    ['json', { 
      outputFile: 'test-results/results.json' 
    }],
    ['junit', { 
      outputFile: 'test-results/junit.xml' 
    }],
    ['line']
  ],
  
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5174',
    
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    
    /* Take screenshot on failure and success for visual regression */
    screenshot: 'only-on-failure',
    
    /* Record video for failed tests and critical user journeys */
    video: 'retain-on-failure',
    
    /* Extended timeouts for comprehensive UI interactions */
    navigationTimeout: 45000,
    actionTimeout: 15000,
    
    /* Viewport settings - responsive design testing */
    viewport: { width: 1440, height: 900 },
    
    /* Browser context options */
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
    
    /* Extended permissions for HeartConnect features */
    permissions: ['camera', 'microphone', 'notifications', 'geolocation', 'clipboard-read', 'clipboard-write'],
    
    /* Geolocation for astrology features */
    geolocation: { longitude: 77.2090, latitude: 28.6139 }, // New Delhi for Indian astrology
    
    /* Extra HTTP headers for API testing */
    extraHTTPHeaders: {
      'Accept-Language': 'en-US,en;q=0.9'
    }
  },

  /* Configure projects for major browsers */
  projects: [
    // Setup project for authentication and data preparation
    { 
      name: 'setup', 
      testMatch: /.*\.setup\.ts/,
      teardown: 'cleanup'
    },
    
    // Cleanup project for data teardown
    {
      name: 'cleanup',
      testMatch: /.*\.cleanup\.ts/
    },
    
    // Desktop browsers - Full user journey testing
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testDir: './tests/e2e',
      testMatch: /.*\.e2e\.ts/
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      dependencies: ['setup'],
      testDir: './tests/e2e',
      testMatch: /.*\.e2e\.ts/
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      dependencies: ['setup'],
      testDir: './tests/e2e',
      testMatch: /.*\.e2e\.ts/
    },
    
    // Mobile devices - Touch interactions and responsive UI
    {
      name: 'mobile-chrome',
      use: { 
        ...devices['Pixel 5'],
        hasTouch: true,
        isMobile: true
      },
      dependencies: ['setup'],
      testDir: './tests/e2e/mobile',
      testMatch: /.*\.mobile\.e2e\.ts/
    },
    {
      name: 'mobile-safari',
      use: { 
        ...devices['iPhone 12'],
        hasTouch: true,
        isMobile: true
      },
      dependencies: ['setup'],
      testDir: './tests/e2e/mobile',
      testMatch: /.*\.mobile\.e2e\.ts/
    },
    
    // Tablet devices - Hybrid touch/mouse interactions
    {
      name: 'tablet',
      use: { 
        ...devices['iPad Pro'],
        hasTouch: true
      },
      dependencies: ['setup'],
      testDir: './tests/e2e/tablet',
      testMatch: /.*\.tablet\.e2e\.ts/
    },
    
    // Accessibility testing - WCAG 2.1 compliance
    {
      name: 'accessibility',
      use: { 
        ...devices['Desktop Chrome'],
        reducedMotion: 'reduce' // Test with reduced motion preferences
      },
      dependencies: ['setup'],
      testDir: './tests/e2e/accessibility',
      testMatch: /.*\.a11y\.e2e\.ts/
    },
    
    // Screen reader simulation
    {
      name: 'screen-reader',
      use: { 
        ...devices['Desktop Chrome'],
        reducedMotion: 'reduce',
        forcedColors: 'active' // High contrast mode
      },
      dependencies: ['setup'],
      testDir: './tests/e2e/accessibility',
      testMatch: /.*\.screen-reader\.e2e\.ts/
    },
    
    // Performance testing - Real world conditions
    {
      name: 'performance',
      use: { 
        ...devices['Desktop Chrome'],
        // Simulate slower network conditions
        offline: false,
        // Enable performance metrics collection
        trace: 'on'
      },
      dependencies: ['setup'],
      testDir: './tests/e2e/performance',
      testMatch: /.*\.perf\.e2e\.ts/
    },
    
    // Security testing
    {
      name: 'security',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'], 
      testDir: './tests/security'
    },
    
    // API testing
    {
      name: 'api',
      use: { baseURL: process.env.API_BASE_URL || 'http://localhost:54321' },
      testDir: './tests/api'
    },
    
    // Visual regression testing - UI consistency
    {
      name: 'visual-regression',
      use: { 
        ...devices['Desktop Chrome'],
        // Disable animations for consistent screenshots
        viewport: { width: 1440, height: 900 },
        // Enable visual comparison
        screenshot: 'only-on-failure'
      },
      dependencies: ['setup'],
      testDir: './tests/e2e/visual',
      testMatch: /.*\.visual\.e2e\.ts/
    },
    
    // Error scenario testing - Network failures and edge cases
    {
      name: 'error-scenarios',
      use: { 
        ...devices['Desktop Chrome'],
        // Test with intermittent network issues
        offline: false
      },
      dependencies: ['setup'],
      testDir: './tests/e2e/error-scenarios',
      testMatch: /.*\.error\.e2e\.ts/
    },
    
    // Real data integration testing
    {
      name: 'integration',
      use: { 
        ...devices['Desktop Chrome'],
        // Use staging/test database
        baseURL: process.env.STAGING_BASE_URL || 'http://localhost:5173'
      },
      dependencies: ['setup'],
      testDir: './tests/e2e/integration',
      testMatch: /.*\.integration\.e2e\.ts/
    }
  ],

  /* Output directories */
  outputDir: 'test-results/artifacts',
  
  /* Expect timeout and visual testing settings */
  expect: {
    timeout: 15000,
    // Visual comparison settings for screenshot testing
    threshold: 0.1, // More sensitive to visual changes
    toHaveScreenshot: {
      mode: 'css',
      animations: 'disabled',
      clip: { x: 0, y: 0, width: 1440, height: 900 }
    },
    // Performance expectations
    toPass: {
      timeout: 30000,
      intervals: [1_000, 2_000, 10_000]
    }
  },
  
  /* Web Server Configuration */
  webServer: process.env.CI ? undefined : {
    command: 'npm run dev',
    port: 5173,
    reuseExistingServer: !process.env.CI,
    timeout: 180000, // Extended startup time
    env: {
      NODE_ENV: 'test',
      VITE_APP_ENV: 'test'
    }
  },
  
  /* Test metadata for reporting */
  metadata: {
    'Test Suite': 'HeartConnect E2E UI Tests',
    'Environment': process.env.NODE_ENV || 'development',
    'Build': process.env.BUILD_NUMBER || 'local',
    'Branch': process.env.GIT_BRANCH || 'main'
  }
});