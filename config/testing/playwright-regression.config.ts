import { defineConfig, devices } from '@playwright/test';

/**
 * Regression Testing Configuration
 * For iterative end-to-end testing without complex database dependencies
 */
export default defineConfig({
  testDir: './tests/e2e',
  
  /* Run tests in files in parallel */
  fullyParallel: false, // Run sequentially for debugging
  
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  
  /* Retry on failure */
  retries: 1,
  
  /* Workers */
  workers: 1,
  
  /* Reporter to use */
  reporter: [
    ['html', { open: 'never', outputFolder: 'test-results/regression-report' }],
    ['json', { outputFile: 'test-results/regression-results.json' }],
    ['line']
  ],
  
  /* No global setup for regression testing */
  
  /* Shared settings */
  use: {
    /* Base URL */
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173',
    
    /* Collect trace when retrying the failed test */
    trace: 'on-first-retry',
    
    /* Take screenshot on failure */
    screenshot: 'only-on-failure',
    
    /* Record video on failure */
    video: 'retain-on-failure',
    
    /* Global timeout for each action */
    actionTimeout: 30000,
    
    /* Global timeout for navigation */
    navigationTimeout: 60000,
    
    /* Ignore HTTPS errors */
    ignoreHTTPSErrors: true,
  },

  /* Configure projects */
  projects: [
    {
      name: 'regression-chromium',
      use: { 
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 }
      },
    }
  ],

  /* Test timeout */
  timeout: 90000,
  
  /* Expect timeout */
  expect: {
    timeout: 15000
  },

  /* Test pattern matching - regression tests */
  testMatch: [
    '**/tests/e2e/simplified-user-journey.spec.ts',
    '**/tests/e2e/registration-validation.spec.ts'
  ],
  
  /* Web Server for development */
  webServer: process.env.CI ? undefined : {
    command: 'npm run dev',
    port: 5173,
    reuseExistingServer: true,
    timeout: 120 * 1000
  },
});