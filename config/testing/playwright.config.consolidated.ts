import { defineConfig, devices } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';
import { PLAYWRIGHT_CONFIGS } from './tests/config/master-test-config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Consolidated Playwright Configuration for HeartConnect
 * Unified configuration for all E2E, API, Visual, Performance, and Accessibility tests
 */
export default defineConfig({
  // Global test directory
  testDir: './tests',
  
  // Global timeout settings
  timeout: 60000,
  expect: {
    timeout: 10000,
    threshold: 0.2,
    toHaveScreenshot: {
      mode: 'css',
      animations: 'disabled'
    }
  },

  // Run tests in files in parallel
  fullyParallel: true,
  
  // Fail the build on CI if you accidentally left test.only in the source code
  forbidOnly: !!process.env.CI,
  
  // Retry configuration
  retries: process.env.CI ? 2 : 1,
  
  // Workers configuration
  workers: process.env.CI ? 2 : 4,
  
  // Global setup and teardown
  globalSetup: path.resolve(__dirname, './tests/e2e/utils/global-setup.ts'),
  globalTeardown: path.resolve(__dirname, './tests/e2e/utils/global-teardown.ts'),
  
  // Reporter configuration
  reporter: [
    ['html', { 
      outputFolder: 'test-results/consolidated-html-report',
      open: 'never' 
    }],
    ['json', { 
      outputFile: 'test-results/consolidated-results.json' 
    }],
    ['junit', { 
      outputFile: 'test-results/consolidated-junit.xml' 
    }],
    ['line'],
    // Custom reporter for detailed analysis
    ['./tests/reporters/claude-flow-reporter.ts']
  ],
  
  // Base configuration for all projects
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
      geolocation: { longitude: -122.4194, latitude: 37.7749 },
    }
  },
  
  // Output directory
  outputDir: 'test-results/artifacts',
  
  // Test projects for different test categories
  projects: [
    // Setup project
    {
      name: 'setup',
      testMatch: '**/global.setup.ts',
      teardown: 'cleanup'
    },
    
    // Cleanup project
    {
      name: 'cleanup',
      testMatch: '**/global.teardown.ts'
    },
    
    // ================================
    // E2E TESTING PROJECTS
    // ================================
    
    // Core E2E tests - Desktop browsers
    {
      name: 'e2e-chromium',
      testDir: './tests/e2e/suites',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      grep: /@e2e/
    },
    {
      name: 'e2e-firefox',
      testDir: './tests/e2e/suites',
      use: { ...devices['Desktop Firefox'] },
      dependencies: ['setup'],
      grep: /@e2e/
    },
    {
      name: 'e2e-webkit',
      testDir: './tests/e2e/suites',
      use: { ...devices['Desktop Safari'] },
      dependencies: ['setup'],
      grep: /@e2e/
    },
    
    // Mobile E2E tests
    {
      name: 'e2e-mobile-chrome',
      testDir: './tests/e2e/suites',
      use: { ...devices['Pixel 5'] },
      dependencies: ['setup'],
      grep: /@e2e.*@mobile/
    },
    {
      name: 'e2e-mobile-safari',
      testDir: './tests/e2e/suites',
      use: { ...devices['iPhone 12'] },
      dependencies: ['setup'],
      grep: /@e2e.*@mobile/
    },
    
    // Tablet E2E tests
    {
      name: 'e2e-tablet',
      testDir: './tests/e2e/suites',
      use: { ...devices['iPad Pro'] },
      dependencies: ['setup'],
      grep: /@e2e.*@tablet/
    },
    
    // ================================
    // API TESTING PROJECTS
    // ================================
    
    {
      name: 'api-tests',
      testDir: './tests/api',
      use: {
        baseURL: process.env.API_BASE_URL || 'http://localhost:54321',
        extraHTTPHeaders: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      },
      dependencies: ['setup'],
      grep: /@api/
    },
    
    // ================================
    // ACCESSIBILITY TESTING PROJECTS
    // ================================
    
    {
      name: 'accessibility-chrome',
      testDir: './tests/accessibility',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      grep: /@accessibility/
    },
    
    // ================================
    // VISUAL REGRESSION TESTING
    // ================================
    
    {
      name: 'visual-regression',
      testDir: './tests/visual',
      use: {
        ...devices['Desktop Chrome'],
        // Specific settings for consistent visual testing
        viewport: { width: 1280, height: 720 },
        deviceScaleFactor: 1,
      },
      dependencies: ['setup'],
      grep: /@visual/,
      expect: {
        threshold: 0.15, // Slightly more tolerant for visual tests
        toHaveScreenshot: {
          mode: 'css',
          animations: 'disabled',
          clip: { x: 0, y: 0, width: 1280, height: 720 }
        }
      }
    },
    
    // ================================
    // PERFORMANCE TESTING PROJECTS
    // ================================
    
    {
      name: 'performance-desktop',
      testDir: './tests/performance/e2e',
      use: {
        ...devices['Desktop Chrome'],
        // Performance-specific settings
        trace: 'on',
        video: 'on'
      },
      dependencies: ['setup'],
      grep: /@performance/,
      timeout: 120000,
      retries: 0 // No retries for performance tests
    },
    
    {
      name: 'performance-mobile',
      testDir: './tests/performance/e2e',
      use: {
        ...devices['Pixel 5'],
        // Mobile performance settings
        trace: 'on',
        video: 'on'
      },
      dependencies: ['setup'],
      grep: /@performance.*@mobile/,
      timeout: 120000,
      retries: 0
    },
    
    // ================================
    // SECURITY TESTING PROJECTS
    // ================================
    
    {
      name: 'security-tests',
      testDir: './tests/security',
      use: {
        ...devices['Desktop Chrome'],
        // Security testing specific settings
        ignoreHTTPSErrors: false, // Enforce HTTPS for security tests
        contextOptions: {
          // Minimal permissions for security testing
          permissions: [],
          strictSelectors: true
        }
      },
      dependencies: ['setup'],
      grep: /@security/,
      timeout: 90000
    },
    
    // ================================
    // REGRESSION TESTING PROJECT
    // ================================
    
    {
      name: 'regression-suite',
      testDir: './tests/e2e/suites',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      grep: /@regression/,
      // Run regression tests with more retries
      retries: process.env.CI ? 3 : 2
    },
    
    // ================================
    // CRITICAL USER JOURNEYS
    // ================================
    
    {
      name: 'critical-journeys',
      testDir: './tests/e2e/suites/user-journeys',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      grep: /@critical/,
      // Critical tests get priority and more retries
      retries: 3,
      timeout: 90000
    }
  ],
  
  // Web server configuration (optional)
  webServer: process.env.CI ? undefined : {
    command: 'npm run dev',
    port: 5173,
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
    env: {
      NODE_ENV: 'test',
      VITE_APP_ENV: 'test'
    }
  }
});
