import { defineConfig, devices } from '@playwright/test';

/**
 * Simple Playwright configuration for UI testing without complex dependencies
 */
export default defineConfig({
  testDir: './tests/e2e',
  
  /* Run tests in files in parallel */
  fullyParallel: true,
  
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  
  /* Reporter to use. */
  reporter: [
    ['html', { open: 'never', outputFolder: 'test-results/simple-ui-report' }],
    ['json', { outputFile: 'test-results/simple-ui-results.json' }],
    ['line']
  ],
  
  /* Shared settings for all the projects below. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173',
    
    /* Collect trace when retrying the failed test. */
    trace: 'on-first-retry',
    
    /* Take screenshot on failure */
    screenshot: 'only-on-failure',
    
    /* Record video on failure */
    video: 'retain-on-failure',
    
    /* Global timeout for each action */
    actionTimeout: 30000,
    
    /* Global timeout for navigation */
    navigationTimeout: 30000,
    
    /* Ignore HTTPS errors for development */
    ignoreHTTPSErrors: true,
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium-ui',
      use: { 
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 }
      },
    },

    {
      name: 'firefox-ui',
      use: { 
        ...devices['Desktop Firefox'],
        viewport: { width: 1280, height: 720 }
      },
    },

    {
      name: 'webkit-ui',
      use: { 
        ...devices['Desktop Safari'],
        viewport: { width: 1280, height: 720 }
      },
    },

    /* Mobile Browsers */
    {
      name: 'mobile-chrome-ui',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'mobile-safari-ui',
      use: { ...devices['iPhone 12'] },
    },
  ],

  /* Folder for test artifacts */
  outputDir: 'test-results/simple-ui-artifacts/',
  
  /* Configure timeout */
  timeout: 60000,
  
  /* Expect timeout */
  expect: {
    timeout: 15000,
    toHaveScreenshot: { 
      threshold: 0.2,
      animations: 'disabled'
    },
    toMatchScreenshot: { 
      threshold: 0.2,
      animations: 'disabled'
    },
  },

  /* Test pattern matching - comprehensive UI validation */
  testMatch: [
    '**/tests/e2e/basic-app-validation.spec.ts',
    '**/tests/e2e/user-journey-validation.spec.ts',
    '**/tests/e2e/ui-layout-validation.spec.ts'
  ],
  
  /* Ignore patterns */
  testIgnore: [
    '**/node_modules/**',
    '**/dist/**',
    '**/*.d.ts',
    '**/tests/utils/**'
  ],

  /* Web Server for development */
  webServer: process.env.CI ? undefined : {
    command: 'npm run dev',
    port: 5173,
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
    env: {
      NODE_ENV: 'test'
    }
  },
});