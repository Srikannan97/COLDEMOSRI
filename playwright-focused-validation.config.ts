import { defineConfig, devices } from '@playwright/test';

/**
 * Focused Validation Configuration for HeartConnect
 * Optimized for quick execution with comprehensive documentation
 */
export default defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/focused-heartconnect-validation.spec.ts',
  
  /* Run tests in parallel for speed */
  fullyParallel: false, // Keep sequential for focused validation
  
  /* Retry settings */
  retries: 1,
  
  /* Single worker for focused test */
  workers: 1,
  
  /* Extended timeout for comprehensive validation */
  timeout: 180000, // 3 minutes
  expect: {
    timeout: 15000
  },
  
  /* Reporter configuration */
  reporter: [
    ['html', { 
      outputFolder: 'test-results/focused-validation-html',
      open: 'never' 
    }],
    ['json', { 
      outputFile: 'test-results/focused-validation-results.json' 
    }],
    ['line']
  ],
  
  /* Base configuration */
  use: {
    /* Use the live application URL */
    baseURL: 'https://connect.poojabharat.com',
    
    /* Full tracing for documentation */
    trace: 'on',
    
    /* Screenshots and video for documentation */
    screenshot: 'on',
    video: 'on',
    
    /* Extended timeouts */
    navigationTimeout: 45000,
    actionTimeout: 15000,
    
    /* Viewport for testing */
    viewport: { width: 1440, height: 900 },
    
    /* Browser settings */
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
    
    /* Extra permissions for HeartConnect features */
    permissions: ['camera', 'microphone', 'notifications', 'geolocation'],
    
    /* Geolocation for astrology features (New Delhi) */
    geolocation: { longitude: 77.2090, latitude: 28.6139 },
    
    /* Headers */
    extraHTTPHeaders: {
      'Accept-Language': 'en-US,en;q=0.9'
    }
  },

  /* Single project for focused validation */
  projects: [
    {
      name: 'chromium-focused',
      use: { ...devices['Desktop Chrome'] },
    }
  ],

  /* Output directory */
  outputDir: 'test-results/focused-validation-artifacts',
  
  /* No web server - using live application */
  webServer: undefined
});