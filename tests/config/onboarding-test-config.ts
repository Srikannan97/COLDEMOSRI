/**
 * Test Configuration for Enhanced User Onboarding Flow
 *
 * Centralized configuration for all onboarding test suites including
 * test environment setup, common utilities, and shared configurations.
 */

import { PlaywrightTestConfig } from '@playwright/test';

export interface OnboardingTestConfig {
  baseURL: string;
  timeout: number;
  retries: number;
  workers: number;
  use: {
    viewport: { width: number; height: number };
    ignoreHTTPSErrors: boolean;
    video: 'off' | 'on' | 'retain-on-failure';
    screenshot: 'off' | 'on' | 'only-on-failure';
    trace: 'off' | 'on' | 'retain-on-failure';
  };
  projects: Array<{
    name: string;
    use: Record<string, any>;
  }>;
}

/**
 * Default test configuration for onboarding tests
 */
export const defaultOnboardingConfig: OnboardingTestConfig = {
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173',
  timeout: 30000,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : undefined,
  use: {
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  },
  projects: [
    {
      name: 'Desktop Chrome',
      use: { browserName: 'chromium' }
    },
    {
      name: 'Desktop Firefox',
      use: { browserName: 'firefox' }
    },
    {
      name: 'Desktop Safari',
      use: { browserName: 'webkit' }
    },
    {
      name: 'Mobile Chrome',
      use: {
        browserName: 'chromium',
        viewport: { width: 375, height: 667 },
        isMobile: true
      }
    },
    {
      name: 'Mobile Safari',
      use: {
        browserName: 'webkit',
        viewport: { width: 375, height: 667 },
        isMobile: true
      }
    }
  ]
};

/**
 * Accessibility test configuration
 */
export const accessibilityConfig: Partial<OnboardingTestConfig> = {
  timeout: 45000, // More time for accessibility scans
  use: {
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
    trace: 'on' // Always trace for accessibility issues
  },
  projects: [
    {
      name: 'Accessibility - Chrome',
      use: {
        browserName: 'chromium',
        // Enable accessibility features
        launchOptions: {
          args: [
            '--force-prefers-reduced-motion',
            '--disable-web-security',
            '--disable-features=VizDisplayCompositor'
          ]
        }
      }
    },
    {
      name: 'Accessibility - High Contrast',
      use: {
        browserName: 'chromium',
        colorScheme: 'dark',
        extraHTTPHeaders: {
          'Prefers-Contrast': 'high'
        }
      }
    },
    {
      name: 'Accessibility - Mobile',
      use: {
        browserName: 'chromium',
        viewport: { width: 375, height: 667 },
        isMobile: true,
        hasTouch: true
      }
    }
  ]
};

/**
 * Visual regression test configuration
 */
export const visualConfig: Partial<OnboardingTestConfig> = {
  timeout: 60000, // More time for visual comparisons
  retries: 3, // More retries for visual flakiness
  use: {
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    video: 'off', // No video for visual tests to save space
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  },
  projects: [
    {
      name: 'Visual - Chrome',
      use: {
        browserName: 'chromium',
        // Disable animations for consistent screenshots
        launchOptions: {
          args: ['--disable-web-security', '--disable-features=VizDisplayCompositor']
        }
      }
    },
    {
      name: 'Visual - Firefox',
      use: {
        browserName: 'firefox'
      }
    },
    {
      name: 'Visual - Mobile',
      use: {
        browserName: 'chromium',
        viewport: { width: 375, height: 667 },
        isMobile: true
      }
    },
    {
      name: 'Visual - Tablet',
      use: {
        browserName: 'chromium',
        viewport: { width: 768, height: 1024 },
        isMobile: true
      }
    }
  ]
};

/**
 * Performance test configuration
 */
export const performanceConfig: Partial<OnboardingTestConfig> = {
  timeout: 120000, // Longer timeout for performance tests
  retries: 1, // Fewer retries for performance consistency
  workers: 1, // Single worker for consistent performance
  use: {
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    video: 'off',
    screenshot: 'only-on-failure',
    trace: 'on' // Always trace for performance analysis
  },
  projects: [
    {
      name: 'Performance - Desktop',
      use: {
        browserName: 'chromium',
        launchOptions: {
          args: [
            '--no-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--disable-background-timer-throttling'
          ]
        }
      }
    },
    {
      name: 'Performance - Mobile',
      use: {
        browserName: 'chromium',
        viewport: { width: 375, height: 667 },
        isMobile: true,
        launchOptions: {
          args: ['--no-sandbox', '--disable-dev-shm-usage']
        }
      }
    }
  ]
};

/**
 * Test data and constants
 */
export const testData = {
  validUser: {
    email: 'test.user@example.com',
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: '1990-05-15',
    timeOfBirth: '14:30',
    placeOfBirth: 'London, UK'
  },
  validPartner: {
    email: 'partner.user@example.com',
    firstName: 'Jane',
    lastName: 'Smith',
    dateOfBirth: '1992-08-20',
    timeOfBirth: '09:15',
    placeOfBirth: 'Manchester, UK'
  },
  pairCodes: {
    valid: '78FD4DE7',
    expired: 'EXPIRED1',
    invalid: 'INVALID1'
  },
  couples: {
    new: {
      id: '12345',
      partnerA: 'A',
      partnerB: 'B'
    },
    existing: {
      id: '67890',
      partnerA: 'A',
      partnerB: 'B'
    }
  }
};

/**
 * URL patterns for route mocking
 */
export const mockRoutes = {
  onboarding: '/onboarding',
  dashboard: {
    individual: '/individual/dashboard',
    couples: '/couples/dashboard'
  },
  assessment: '/assessment',
  palmistry: '/palmistry-upload',
  api: {
    astrology: '**/api/astrology/**',
    numerology: '**/api/numerology/**',
    palmistry: '**/api/palmistry/**',
    supabase: '**/rest/v1/**',
    anthropic: '**/anthropic.com/**'
  }
};

/**
 * Test environment setup utilities
 */
export const testUtils = {
  generateUniqueId: (): string => {
    return Math.random().toString(36).substring(2, 15) +
           Math.random().toString(36).substring(2, 15);
  },

  createTestUrl: (base: string, params: Record<string, string>): string => {
    const url = new URL(base, defaultOnboardingConfig.baseURL);
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
    return url.toString();
  },

  mockAnalysisService: `
    window.mockAnalysisService = {
      statuses: {
        astrology: 'available',
        numerology: 'available',
        palmistry: 'available',
        personality: 'available'
      },

      updateStatus: function(type, status) {
        this.statuses[type] = status;
        const event = new CustomEvent('analysisStatusUpdate', {
          detail: { type, status }
        });
        window.dispatchEvent(event);
      },

      simulateProgress: function(type, duration = 2000) {
        this.updateStatus(type, 'running');
        let progress = 0;
        const interval = setInterval(() => {
          progress += Math.random() * 20 + 10;
          if (progress >= 100) {
            clearInterval(interval);
            this.updateStatus(type, 'completed');
          } else {
            const event = new CustomEvent('analysisProgressUpdate', {
              detail: { type, progress: Math.min(progress, 95) }
            });
            window.dispatchEvent(event);
          }
        }, duration / 10);
      },

      simulateFailure: function(type, error = 'Analysis failed') {
        this.updateStatus(type, 'failed');
        const event = new CustomEvent('analysisError', {
          detail: { type, error }
        });
        window.dispatchEvent(event);
      }
    };
  `,

  disableAnimations: `
    *, *::before, *::after {
      animation-duration: 0s !important;
      animation-delay: 0s !important;
      transition-duration: 0s !important;
      transition-delay: 0s !important;
    }
  `,

  mockClipboard: `
    navigator.clipboard = {
      writeText: async function(text) {
        window.lastCopiedText = text;
        return Promise.resolve();
      },
      readText: async function() {
        return Promise.resolve(window.lastCopiedText || '');
      }
    };
  `
};

/**
 * Common test selectors
 */
export const selectors = {
  welcome: {
    title: 'text=Welcome to HeartConnect',
    pairCode: 'code',
    copyButton: '[title="Copy pair code"]',
    getStartedButton: 'text=Get Started'
  },
  profile: {
    container: 'form',
    dateField: 'input[type="date"]',
    timeField: 'input[type="time"]',
    placeField: 'input[placeholder*="City"]',
    submitButton: 'text=Start Analysis, text=Continue to Analysis Selection',
    backButton: 'text=Back',
    infoBox: '.bg-amber-50, .bg-blue-50'
  },
  analyses: {
    title: 'text=Choose Your Analysis',
    cards: '.rounded-2xl:has-text("Analysis")',
    astrologyCard: '.rounded-2xl:has-text("Vedic Astrology")',
    numerologyCard: '.rounded-2xl:has-text("Numerology")',
    palmistryCard: '.rounded-2xl:has-text("Palm Reading")',
    personalityCard: '.rounded-2xl:has-text("Personality Assessment")',
    statusBadge: '.text-xs.px-2.py-1.rounded-full',
    loadingSpinner: '.animate-spin',
    viewResultsButton: 'text=View Results',
    continueButton: 'text=Continue with, text=Skip to Dashboard',
    progressInfo: '.bg-amber-50:has-text("AI Analysis in Progress")'
  },
  modal: {
    container: '.fixed.inset-0.bg-black.bg-opacity-50',
    header: '.p-6.border-b.border-gray-200',
    content: '.p-6.overflow-y-auto',
    actions: '.p-6.border-t.border-gray-200',
    closeButton: 'text=✕',
    continueButton: 'text=Continue with Selection',
    dashboardButton: 'text=Go to Dashboard'
  }
};

/**
 * Error messages and expectations
 */
export const errorMessages = {
  network: {
    offline: 'Network request failed',
    timeout: 'Request timed out',
    serverError: 'Internal Server Error'
  },
  validation: {
    requiredField: 'This field is required',
    invalidDate: 'Please enter a valid date',
    invalidTime: 'Please enter a valid time'
  },
  analysis: {
    failed: 'Analysis failed',
    timeout: 'Analysis timed out',
    unavailable: 'Service temporarily unavailable'
  }
};

/**
 * Performance thresholds
 */
export const performanceThresholds = {
  pageLoad: 3000, // 3 seconds
  formInteraction: 1000, // 1 second
  statusUpdate: 2000, // 2 seconds
  navigation: 5000, // 5 seconds
  apiResponse: 10000 // 10 seconds
};

/**
 * Accessibility standards
 */
export const accessibilityStandards = {
  wcagLevel: 'AA',
  colorContrastRatio: 4.5,
  minTouchTarget: 44, // 44px minimum
  maxTabStops: 20, // Maximum interactive elements
  headingHierarchy: true,
  altTextRequired: true,
  keyboardNavigation: true,
  screenReaderCompatible: true
};

/**
 * Export configurations for different test types
 */
export const configs = {
  default: defaultOnboardingConfig,
  accessibility: accessibilityConfig,
  visual: visualConfig,
  performance: performanceConfig
};

/**
 * Helper function to merge configurations
 */
export function mergeConfig(
  base: Partial<OnboardingTestConfig>,
  override: Partial<OnboardingTestConfig>
): OnboardingTestConfig {
  return {
    ...defaultOnboardingConfig,
    ...base,
    ...override,
    use: {
      ...defaultOnboardingConfig.use,
      ...base.use,
      ...override.use
    },
    projects: override.projects || base.projects || defaultOnboardingConfig.projects
  };
}

/**
 * Test environment detector
 */
export const environment = {
  isCI: Boolean(process.env.CI),
  isLocal: !process.env.CI,
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  baseURL: process.env.PLAYWRIGHT_BASE_URL || defaultOnboardingConfig.baseURL,
  parallelWorkers: process.env.CI ? 1 : undefined,
  retryCount: process.env.CI ? 2 : 1
};

/**
 * Test categories for organization
 */
export const testCategories = {
  smoke: 'smoke', // Critical path tests
  regression: 'regression', // Full feature tests
  accessibility: 'a11y', // Accessibility tests
  visual: 'visual', // Visual regression tests
  performance: 'performance', // Performance tests
  integration: 'integration', // Integration tests
  unit: 'unit', // Component unit tests
  e2e: 'e2e' // End-to-end tests
};

/**
 * Browser support matrix
 */
export const browserSupport = {
  desktop: ['chromium', 'firefox', 'webkit'],
  mobile: ['chromium', 'webkit'],
  tablet: ['chromium', 'webkit'],
  minimal: ['chromium'] // For quick testing
};

export default configs;