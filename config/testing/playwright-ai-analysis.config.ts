/**
 * Playwright Configuration for AI Analysis Testing Suite
 * 
 * Specialized configuration for testing the HeartConnect AI analysis workflow
 * with production environment integration and real API testing.
 */

import { defineConfig, devices } from '@playwright/test';

/**
 * Production environment configuration
 */
const PRODUCTION_CONFIG = {
  baseUrl: process.env.RAILWAY_STATIC_URL || 'https://heartconnect-production-cd0f.up.railway.app',
  supabaseUrl: 'https://jfjxamnnmsleiozzuccj.supabase.co',
  anthropicApiKey: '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'
};

export default defineConfig({
  testDir: './tests/ai-analysis',
  
  /* Test configuration */
  fullyParallel: false, // Run AI tests sequentially to avoid conflicts
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : 1, // Limited workers for API rate limiting
  
  /* Reporter configuration for AI analysis results */
  reporter: [
    ['html', { outputFolder: 'test-results/ai-analysis-report' }],
    ['json', { outputFile: 'test-results/ai-analysis-results.json' }],
    ['line'],
    // Custom Claude-Flow reporter for AI analysis insights
    ['./tests/reporters/claude-flow-reporter.ts']
  ],
  
  /* Global test configuration */
  use: {
    /* Base URL for production testing */
    baseURL: PRODUCTION_CONFIG.baseUrl,
    
    /* Collect trace on test failure for debugging */
    trace: 'retain-on-failure',
    
    /* Screenshot configuration */
    screenshot: 'only-on-failure',
    
    /* Video recording for failed AI analysis tests */
    video: 'retain-on-failure',
    
    /* Extended timeouts for AI processing */
    actionTimeout: 30000,
    navigationTimeout: 60000,
    
    /* Environment variables for testing */
    extraHTTPHeaders: {
      'X-Test-Environment': 'ai-analysis-testing'
    },
  },
  
  /* Global setup for AI analysis testing */
  globalSetup: './tests/ai-analysis/global-setup.ts',
  globalTeardown: './tests/ai-analysis/global-teardown.ts',
  
  /* Test timeout configuration */
  timeout: 5 * 60 * 1000, // 5 minutes for comprehensive AI tests
  expect: {
    timeout: 30000 // 30 seconds for assertions
  },
  
  /* Configure projects for AI analysis testing */
  projects: [
    {
      name: 'ai-analysis-chromium',
      use: { 
        ...devices['Desktop Chrome'],
        viewport: { width: 1366, height: 768 },
      },
      testMatch: '**/*ai-analysis*.test.ts'
    },
    
    {
      name: 'ai-analysis-firefox',
      use: { 
        ...devices['Desktop Firefox'],
        viewport: { width: 1366, height: 768 },
      },
      testMatch: '**/*ai-analysis*.test.ts'
    },
    
    {
      name: 'ai-analysis-mobile',
      use: { 
        ...devices['iPhone 13'],
      },
      testMatch: '**/*mobile*ai-analysis*.test.ts'
    },
    
    // API-only testing project for backend AI functions
    {
      name: 'ai-api-testing',
      use: {
        baseURL: PRODUCTION_CONFIG.supabaseUrl,
        extraHTTPHeaders: {
          'apikey': process.env.VITE_SUPABASE_ANON_KEY || '',
          'Content-Type': 'application/json'
        }
      },
      testMatch: '**/*api*ai*.test.ts'
    }
  ],
  
  /* Output directory for AI analysis test results */
  outputDir: 'test-results/ai-analysis-artifacts',
  
  /* Web server configuration (if running local tests) */
  webServer: process.env.NODE_ENV === 'development' ? {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120000
  } : undefined,
});
