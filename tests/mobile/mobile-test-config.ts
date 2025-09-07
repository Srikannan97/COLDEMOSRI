/**
 * Mobile Testing Configuration and Setup
 * Playwright configuration optimized for mobile testing with comprehensive device coverage
 */

import { defineConfig, devices } from '@playwright/test';
import { allDevices, networkConditions } from './mobile-device-config';
import MobileTestReporter from './mobile-test-reporting';

export default defineConfig({
  testDir: './tests/mobile',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : undefined,
  timeout: 45000, // 45 seconds for mobile tests
  expect: {
    timeout: 10000 // 10 seconds for assertions
  },
  
  reporter: [
    ['list'],
    ['html', { 
      outputFolder: 'test-results/mobile-html-report',
      open: process.env.CI ? 'never' : 'on-failure'
    }],
    ['junit', { outputFile: 'test-results/mobile-junit.xml' }],
    ['json', { outputFile: 'test-results/mobile-results.json' }],
    [MobileTestReporter, {}] // Custom mobile test reporter
  ],

  use: {
    // Global test settings
    actionTimeout: 15000, // 15 seconds for actions
    navigationTimeout: 30000, // 30 seconds for navigation
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: process.env.CI ? 'retain-on-failure' : 'off',
    
    // Mobile-specific settings
    hasTouch: true,
    isMobile: true,
    
    // Security headers
    extraHTTPHeaders: {
      'X-Mobile-Test': 'true'
    }
  },

  projects: [
    // iOS Mobile Devices
    {
      name: 'iPhone SE - Mobile Safari',
      use: {
        ...allDevices['iPhone SE'],
        browserName: 'webkit',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      }
    },
    {
      name: 'iPhone 12 - Mobile Safari',
      use: {
        ...allDevices['iPhone 12'],
        browserName: 'webkit',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      }
    },
    {
      name: 'iPhone 14 Pro - Mobile Safari',
      use: {
        ...allDevices['iPhone 14 Pro'],
        browserName: 'webkit',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      }
    },
    {
      name: 'iPhone 15 Pro Max - Mobile Safari',
      use: {
        ...allDevices['iPhone 15 Pro Max'],
        browserName: 'webkit',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      }
    },

    // Android Mobile Devices
    {
      name: 'Pixel 6 - Chrome Mobile',
      use: {
        ...allDevices['Pixel 6'],
        browserName: 'chromium',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      }
    },
    {
      name: 'Pixel 7 Pro - Chrome Mobile',
      use: {
        ...allDevices['Pixel 7 Pro'],
        browserName: 'chromium',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      }
    },
    {
      name: 'Samsung Galaxy S22 - Chrome Mobile',
      use: {
        ...allDevices['Samsung Galaxy S22'],
        browserName: 'chromium',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      }
    },
    {
      name: 'Samsung Galaxy S24 Ultra - Chrome Mobile',
      use: {
        ...allDevices['Samsung Galaxy S24 Ultra'],
        browserName: 'chromium',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      }
    },

    // Tablet Devices
    {
      name: 'iPad - Safari',
      use: {
        ...allDevices['iPad'],
        browserName: 'webkit',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      }
    },
    {
      name: 'iPad Pro 11 - Safari',
      use: {
        ...allDevices['iPad Pro 11'],
        browserName: 'webkit',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      }
    },
    {
      name: 'iPad Pro 12.9 - Safari',
      use: {
        ...allDevices['iPad Pro 12.9'],
        browserName: 'webkit',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      }
    },
    {
      name: 'Galaxy Tab S8 - Chrome',
      use: {
        ...allDevices['Galaxy Tab S8'],
        browserName: 'chromium',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      }
    },

    // Network Condition Testing Projects
    {
      name: 'iPhone 12 - Slow 3G',
      use: {
        ...allDevices['iPhone 12'],
        browserName: 'webkit',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      },
      metadata: {
        networkCondition: 'Slow 3G'
      }
    },
    {
      name: 'Samsung Galaxy S22 - Fast 3G',
      use: {
        ...allDevices['Samsung Galaxy S22'],
        browserName: 'chromium',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      },
      metadata: {
        networkCondition: 'Fast 3G'
      }
    },
    {
      name: 'Pixel 7 Pro - 4G',
      use: {
        ...allDevices['Pixel 7 Pro'],
        browserName: 'chromium',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      },
      metadata: {
        networkCondition: '4G'
      }
    },

    // Accessibility Testing Projects
    {
      name: 'iPhone 14 Pro - VoiceOver Simulation',
      use: {
        ...allDevices['iPhone 14 Pro'],
        browserName: 'webkit',
        contextOptions: {
          hasTouch: true,
          isMobile: true,
          reducedMotion: 'reduce',
          colorScheme: 'dark',
          forcedColors: 'active'
        }
      },
      metadata: {
        testType: 'accessibility',
        assistiveTechnology: 'VoiceOver'
      }
    },
    {
      name: 'Samsung Galaxy S22 - TalkBack Simulation',
      use: {
        ...allDevices['Samsung Galaxy S22'],
        browserName: 'chromium',
        contextOptions: {
          hasTouch: true,
          isMobile: true,
          reducedMotion: 'reduce'
        }
      },
      metadata: {
        testType: 'accessibility',
        assistiveTechnology: 'TalkBack'
      }
    },

    // Performance Testing Projects
    {
      name: 'iPhone SE - Performance (Low-End)',
      use: {
        ...allDevices['iPhone SE'],
        browserName: 'webkit',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        },
        // Simulate slower device performance
        launchOptions: {
          args: ['--disable-gpu', '--disable-dev-shm-usage']
        }
      },
      metadata: {
        testType: 'performance',
        deviceCategory: 'low-end'
      }
    },
    {
      name: 'Samsung Galaxy S24 Ultra - Performance (High-End)',
      use: {
        ...allDevices['Samsung Galaxy S24 Ultra'],
        browserName: 'chromium',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      },
      metadata: {
        testType: 'performance',
        deviceCategory: 'high-end'
      }
    },

    // PWA Testing Projects
    {
      name: 'iPhone 12 - PWA Installation',
      use: {
        ...allDevices['iPhone 12'],
        browserName: 'webkit',
        contextOptions: {
          hasTouch: true,
          isMobile: true,
          // Enable PWA installation testing
          permissions: ['camera', 'microphone', 'notifications']
        }
      },
      metadata: {
        testType: 'pwa',
        feature: 'installation'
      }
    },
    {
      name: 'Pixel 6 - PWA Offline',
      use: {
        ...allDevices['Pixel 6'],
        browserName: 'chromium',
        contextOptions: {
          hasTouch: true,
          isMobile: true,
          permissions: ['camera', 'microphone', 'notifications']
        }
      },
      metadata: {
        testType: 'pwa',
        feature: 'offline'
      }
    },

    // Security Testing Projects
    {
      name: 'iPhone 14 Pro - Biometric Testing',
      use: {
        ...allDevices['iPhone 14 Pro'],
        browserName: 'webkit',
        contextOptions: {
          hasTouch: true,
          isMobile: true,
          permissions: ['camera']
        }
      },
      metadata: {
        testType: 'security',
        feature: 'biometric'
      }
    },
    {
      name: 'Samsung Galaxy S22 - Security Headers',
      use: {
        ...allDevices['Samsung Galaxy S22'],
        browserName: 'chromium',
        contextOptions: {
          hasTouch: true,
          isMobile: true
        }
      },
      metadata: {
        testType: 'security',
        feature: 'headers'
      }
    }
  ],

  // Global setup and teardown
  globalSetup: require.resolve('./mobile-global-setup.ts'),
  globalTeardown: require.resolve('./mobile-global-teardown.ts'),

  // Test configuration
  testMatch: [
    '**/mobile/**/*.spec.ts',
    '**/mobile/**/*.test.ts'
  ],

  // Output directories
  outputDir: 'test-results/mobile',
  
  // Web server configuration for testing
  webServer: process.env.CI ? undefined : {
    command: 'npm run dev',
    port: 3000,
    timeout: 120000,
    reuseExistingServer: !process.env.CI
  }
});

// Export device configurations for use in tests
export { allDevices, networkConditions };