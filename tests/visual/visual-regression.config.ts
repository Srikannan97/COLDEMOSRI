/**
 * Visual Regression Testing Configuration for HeartConnect
 * Comprehensive cross-browser, responsive, and component-level visual testing
 */

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/visual',
  outputDir: './test-results/visual',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html', { outputFolder: './test-results/visual-html-report' }],
    ['json', { outputFile: './test-results/visual-results.json' }],
    ['./tests/visual/reporters/visual-diff-reporter.ts']
  ],
  timeout: 60000,
  expect: {
    // Visual comparison settings
    threshold: 0.2, // 20% pixel difference tolerance
    toHaveScreenshot: {
      threshold: 0.1, // 10% for screenshots
      maxDiffPixels: 1000,
      animations: 'disabled', // Disable animations for consistent screenshots
    },
    toMatchSnapshot: {
      threshold: 0.15,
      maxDiffPixels: 500
    }
  },
  use: {
    // Base URL for HeartConnect application
    baseURL: process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:5173',
    // Collect trace on first retry for debugging
    trace: 'on-first-retry',
    // Screenshot on failure
    screenshot: 'only-on-failure',
    // Video on first retry
    video: 'retain-on-failure',
    // Ignore HTTPS errors for local testing
    ignoreHTTPSErrors: true,
    // Disable animations for consistent visual testing
    actionTimeout: 10000
  },

  projects: [
    // Desktop browsers
    {
      name: 'chromium-desktop',
      use: { 
        ...devices['Desktop Chrome'],
        viewport: { width: 1920, height: 1080 }
      },
    },
    {
      name: 'firefox-desktop',
      use: { 
        ...devices['Desktop Firefox'],
        viewport: { width: 1920, height: 1080 }
      },
    },
    {
      name: 'webkit-desktop',
      use: { 
        ...devices['Desktop Safari'],
        viewport: { width: 1920, height: 1080 }
      },
    },

    // Tablet devices
    {
      name: 'chromium-tablet',
      use: { 
        ...devices['iPad Pro'],
        viewport: { width: 1024, height: 1366 }
      },
    },
    {
      name: 'firefox-tablet',
      use: { 
        ...devices['iPad Pro'],
        channel: 'firefox',
        viewport: { width: 1024, height: 1366 }
      },
    },

    // Mobile devices
    {
      name: 'chromium-mobile',
      use: { 
        ...devices['iPhone 13 Pro'],
        viewport: { width: 390, height: 844 }
      },
    },
    {
      name: 'firefox-mobile',
      use: { 
        ...devices['iPhone 13 Pro'],
        channel: 'firefox',
        viewport: { width: 390, height: 844 }
      },
    },

    // High DPI testing
    {
      name: 'chromium-hidpi',
      use: { 
        ...devices['Desktop Chrome HiDPI'],
        deviceScaleFactor: 2,
        viewport: { width: 1920, height: 1080 }
      },
    },

    // Accessibility testing
    {
      name: 'chromium-a11y',
      use: { 
        ...devices['Desktop Chrome'],
        colorScheme: 'dark',
        reducedMotion: 'reduce',
        forcedColors: 'active'
      },
    }
  ],

  // Web server configuration for local testing
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },

  // Global setup and teardown
  globalSetup: require.resolve('./tests/visual/setup/global-setup.ts'),
  globalTeardown: require.resolve('./tests/visual/setup/global-teardown.ts')
});