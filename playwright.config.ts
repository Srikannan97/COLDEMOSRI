import { defineConfig, devices } from '@playwright/test';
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
  retries: process.env.CI ? 2 : 1,
  
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : 2,
  
  /* Global timeout settings */
  timeout: 60000,
  expect: {
    timeout: 10000
  },
  
  /* Global setup and teardown */
  globalSetup: './tests/global-setup.ts',
  globalTeardown: './tests/global-teardown.ts',
  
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
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173',
    
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    
    /* Take screenshot on failure */
    screenshot: 'only-on-failure',
    
    /* Record video for failed tests */
    video: 'retain-on-failure',
    
    /* Navigation timeout */
    navigationTimeout: 30000,
    
    /* Action timeout */
    actionTimeout: 10000,
    
    /* Viewport settings */
    viewport: { width: 1280, height: 720 },
    
    /* Ignore HTTPS errors */
    ignoreHTTPSErrors: true,
    
    /* Context options for browser */
    contextOptions: {
      // Grant permissions for camera, microphone (for WebRTC tests)
      permissions: ['camera', 'microphone', 'notifications'],
      // Enable location for astrology features  
      geolocation: { longitude: -122.4194, latitude: 37.7749 },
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
    
    // Tablet devices
    {
      name: 'tablet',
      use: { ...devices['iPad Pro'] },
      dependencies: ['setup']
    },
    
    // Accessibility testing
    {
      name: 'accessibility',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testDir: './tests/accessibility'
    },
    
    // Performance testing
    {
      name: 'performance',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testDir: './tests/performance'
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
    
    // Visual regression testing
    {
      name: 'visual',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testDir: './tests/visual'
    }
  ],

  /* Global setup and teardown */
  globalSetup: path.resolve(__dirname, './tests/global-setup.ts'),
  globalTeardown: path.resolve(__dirname, './tests/global-teardown.ts'),
  
  /* Output directories */
  outputDir: 'test-results/artifacts',
  
  /* Test timeout */
  timeout: 60000,
  
  /* Expect timeout */
  expect: {
    timeout: 10000,
    // Visual comparison settings
    threshold: 0.2,
    toHaveScreenshot: {
      mode: 'css',
      animations: 'disabled'
    }
  },
  
  /* Web Server (if needed) */
  webServer: process.env.CI ? undefined : {
    command: 'npm run dev',
    port: 5173,
    reuseExistingServer: !process.env.CI,
    timeout: 120000
  }
});