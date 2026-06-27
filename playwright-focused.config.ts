import { defineConfig, devices } from '@playwright/test';

/**
 * Focused Playwright Configuration for Quick E2E Testing
 * Optimized for fast execution and essential validation
 */
export default defineConfig({
  testDir: './tests/e2e',
  
  /* Run tests in serial for focused testing */
  fullyParallel: false,
  
  /* No retries for quick feedback */
  retries: 0,
  
  /* Single worker for focused execution */
  workers: 1,
  
  /* Shorter timeout for focused testing */
  timeout: 180000, // 3 minutes
  expect: {
    timeout: 10000   // 10 seconds
  },
  
  /* Reporter configuration for focused testing */
  reporter: [
    ['line'],
    ['html', { 
      outputFolder: 'test-results/html-report',
      open: 'never' 
    }],
    ['json', { 
      outputFile: 'test-results/test-results.json' 
    }]
  ],
  
  /* Shared settings optimized for speed */
  use: {
    /* Base URL - use live site for testing */
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'https://connect.poojabharat.com',
    
    /* Minimal tracing for speed */
    trace: 'retain-on-failure',
    
    /* Screenshots only on failure */
    screenshot: 'only-on-failure',
    
    /* No video recording for speed */
    video: 'off',
    
    /* Shorter timeouts */
    navigationTimeout: 15000,
    actionTimeout: 8000,
    
    /* Standard viewport */
    viewport: { width: 1280, height: 720 },
    
    /* Essential settings */
    ignoreHTTPSErrors: true,
    
    /* Essential permissions only */
    permissions: ['notifications'],
    
    /* Indian timezone for birth chart calculations */
    timezoneId: 'Asia/Kolkata',
    
    /* Standard geolocation for Delhi */
    geolocation: { longitude: 77.2090, latitude: 28.6139 }
  },

  /* Single project for focused testing */
  projects: [
    {
      name: 'focused-chromium',
      use: { ...devices['Desktop Chrome'] },
      testMatch: [/focused-.*\.spec\.ts/, /improved-.*\.spec\.ts/]
    }
  ],

  /* Output directory */
  outputDir: 'test-results/artifacts',
  
  /* No web server needed - using live site */
  // webServer: undefined,
  
  /* Test metadata */
  metadata: {
    'Test Suite': 'Focused HeartConnect E2E Test',
    'Target': 'Bharat & Pooja User Journey',
    'Environment': process.env.NODE_ENV || 'development'
  }
});