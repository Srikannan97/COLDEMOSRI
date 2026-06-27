import { test, expect } from '@playwright/test';

/**
 * Comprehensive Page Screenshots Test Suite
 * Captures screenshots of all major pages across different viewports
 */

// Test data for different user scenarios
const testScenarios = [
  {
    name: 'anonymous-visitor',
    description: 'Anonymous visitor without authentication',
    setup: async (page) => {
      // Clear any existing auth
      await page.context().clearCookies();
      await page.context().clearPermissions();
    }
  },
  {
    name: 'authenticated-user',
    description: 'Logged in user with profile',
    setup: async (page) => {
      // Mock authentication state
      await page.goto('/');
      await page.evaluate(() => {
        localStorage.setItem('supabase.auth.token', JSON.stringify({
          access_token: 'mock-token',
          user: {
            id: 'test-user-id',
            email: 'test@heartconnect.app'
          }
        }));
      });
    }
  }
];

test.describe('HeartConnect Page Screenshots', () => {
  
  test.beforeEach(async ({ page }) => {
    // Set consistent environment
    await page.addInitScript(() => {
      // Disable animations
      document.documentElement.style.setProperty('--animation-duration', '0s');
      document.documentElement.style.setProperty('--transition-duration', '0s');
      
      // Mock Date for consistent timestamps
      const mockDate = new Date('2024-01-15T10:00:00Z');
      global.Date = class extends Date {
        constructor() {
          super();
          return mockDate;
        }
        static now() {
          return mockDate.getTime();
        }
      };
    });
  });

  for (const scenario of testScenarios) {
    test.describe(`${scenario.name} scenario`, () => {
      
      test.beforeEach(async ({ page }) => {
        await scenario.setup(page);
      });

      // Landing Pages
      test(`homepage-${scenario.name}`, async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        
        // Wait for hero section to load
        await expect(page.locator('main')).toBeVisible();
        
        await expect(page).toHaveScreenshot(`homepage-${scenario.name}.png`, {
          fullPage: true,
          animations: 'disabled'
        });
      });

      test(`about-page-${scenario.name}`, async ({ page }) => {
        await page.goto('/about');
        await page.waitForLoadState('networkidle');
        await expect(page.locator('main')).toBeVisible();
        
        await expect(page).toHaveScreenshot(`about-page-${scenario.name}.png`, {
          fullPage: true
        });
      });

      // Authentication Pages
      test(`login-page-${scenario.name}`, async ({ page }) => {
        await page.goto('/login');
        await page.waitForLoadState('networkidle');
        
        await expect(page.locator('form')).toBeVisible();
        await expect(page).toHaveScreenshot(`login-page-${scenario.name}.png`);
      });

      test(`register-page-${scenario.name}`, async ({ page }) => {
        await page.goto('/register');
        await page.waitForLoadState('networkidle');
        
        await expect(page.locator('form')).toBeVisible();
        await expect(page).toHaveScreenshot(`register-page-${scenario.name}.png`);
      });

      // Dashboard Pages (authenticated users only)
      if (scenario.name === 'authenticated-user') {
        test(`dashboard-${scenario.name}`, async ({ page }) => {
          await page.goto('/dashboard');
          await page.waitForLoadState('networkidle');
          
          // Wait for dashboard components to load
          await page.waitForSelector('[data-testid="dashboard-main"]', { timeout: 10000 });
          
          await expect(page).toHaveScreenshot(`dashboard-${scenario.name}.png`, {
            fullPage: true
          });
        });

        test(`profile-page-${scenario.name}`, async ({ page }) => {
          await page.goto('/profile');
          await page.waitForLoadState('networkidle');
          
          await page.waitForSelector('[data-testid="profile-form"]', { timeout: 10000 });
          
          await expect(page).toHaveScreenshot(`profile-page-${scenario.name}.png`, {
            fullPage: true
          });
        });

        test(`compatibility-results-${scenario.name}`, async ({ page }) => {
          await page.goto('/compatibility');
          await page.waitForLoadState('networkidle');
          
          await page.waitForSelector('[data-testid="compatibility-gallery"]', { timeout: 15000 });
          
          await expect(page).toHaveScreenshot(`compatibility-results-${scenario.name}.png`, {
            fullPage: true
          });
        });

        test(`pair-code-management-${scenario.name}`, async ({ page }) => {
          await page.goto('/pair-codes');
          await page.waitForLoadState('networkidle');
          
          await page.waitForSelector('[data-testid="pair-code-center"]', { timeout: 10000 });
          
          await expect(page).toHaveScreenshot(`pair-code-management-${scenario.name}.png`, {
            fullPage: true
          });
        });
      }

      // Spiritual Analysis Pages
      test(`astrology-analysis-${scenario.name}`, async ({ page }) => {
        await page.goto('/analysis/astrology');
        await page.waitForLoadState('networkidle');
        
        await expect(page.locator('main')).toBeVisible();
        
        await expect(page).toHaveScreenshot(`astrology-analysis-${scenario.name}.png`, {
          fullPage: true
        });
      });

      test(`palmistry-analysis-${scenario.name}`, async ({ page }) => {
        await page.goto('/analysis/palmistry');
        await page.waitForLoadState('networkidle');
        
        await expect(page.locator('main')).toBeVisible();
        
        await expect(page).toHaveScreenshot(`palmistry-analysis-${scenario.name}.png`, {
          fullPage: true
        });
      });

      test(`numerology-analysis-${scenario.name}`, async ({ page }) => {
        await page.goto('/analysis/numerology');
        await page.waitForLoadState('networkidle');
        
        await expect(page.locator('main')).toBeVisible();
        
        await expect(page).toHaveScreenshot(`numerology-analysis-${scenario.name}.png`, {
          fullPage: true
        });
      });

      // Community Pages
      test(`community-forum-${scenario.name}`, async ({ page }) => {
        await page.goto('/community');
        await page.waitForLoadState('networkidle');
        
        await expect(page.locator('main')).toBeVisible();
        
        await expect(page).toHaveScreenshot(`community-forum-${scenario.name}.png`, {
          fullPage: true
        });
      });

      // AI Features Pages
      test(`acharya-chatbot-${scenario.name}`, async ({ page }) => {
        await page.goto('/acharya');
        await page.waitForLoadState('networkidle');
        
        // Wait for chat interface
        await page.waitForSelector('[data-testid="chat-interface"]', { timeout: 15000 });
        
        await expect(page).toHaveScreenshot(`acharya-chatbot-${scenario.name}.png`, {
          fullPage: true
        });
      });
    });
  }

  // Responsive breakpoint testing
  test.describe('Responsive Design Screenshots', () => {
    const breakpoints = [
      { name: 'mobile-xs', width: 320, height: 568 },
      { name: 'mobile-sm', width: 375, height: 667 },
      { name: 'mobile-md', width: 414, height: 896 },
      { name: 'tablet-sm', width: 768, height: 1024 },
      { name: 'tablet-lg', width: 1024, height: 1366 },
      { name: 'desktop-sm', width: 1280, height: 720 },
      { name: 'desktop-md', width: 1440, height: 900 },
      { name: 'desktop-lg', width: 1920, height: 1080 }
    ];

    const criticalPages = [
      '/',
      '/login',
      '/register',
      '/dashboard',
      '/compatibility',
      '/acharya'
    ];

    for (const breakpoint of breakpoints) {
      test.describe(`${breakpoint.name} breakpoint`, () => {
        test.beforeEach(async ({ page }) => {
          await page.setViewportSize({
            width: breakpoint.width,
            height: breakpoint.height
          });
        });

        for (const pagePath of criticalPages) {
          test(`${pagePath.replace('/', 'root-' || pagePath)}-${breakpoint.name}`, async ({ page }) => {
            await page.goto(pagePath);
            await page.waitForLoadState('networkidle');
            
            // Wait for main content
            await expect(page.locator('main')).toBeVisible();
            
            const screenshotName = `${pagePath.replace('/', 'root-') || 'root'}-${breakpoint.name}.png`;
            
            await expect(page).toHaveScreenshot(screenshotName, {
              fullPage: true,
              animations: 'disabled'
            });
          });
        }
      });
    }
  });
});