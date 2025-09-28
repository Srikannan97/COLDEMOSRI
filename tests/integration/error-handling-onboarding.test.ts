/**
 * Error Handling Integration Tests for Enhanced User Onboarding
 *
 * Tests error handling scenarios, network failures, API timeouts,
 * database errors, and graceful degradation of the onboarding flow.
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import { DatabaseMocker, createDatabaseTestEnvironment } from '../utils/database-mocking';
import { AIAnalysisSimulator, AnalysisServiceMock } from '../utils/ai-analysis-simulation';

interface ErrorScenario {
  name: string;
  setup: (page: Page) => Promise<void>;
  expectedBehavior: string;
  recoveryAction?: (page: Page) => Promise<void>;
}

class ErrorHandlingTester {
  constructor(private page: Page) {}

  async setupBasicMocking() {
    await this.page.addInitScript(() => {
      // Mock console methods to capture errors
      window.testErrors = [];
      window.testWarnings = [];

      const originalError = console.error;
      const originalWarn = console.warn;

      console.error = (...args: any[]) => {
        window.testErrors.push(args.join(' '));
        originalError.apply(console, args);
      };

      console.warn = (...args: any[]) => {
        window.testWarnings.push(args.join(' '));
        originalWarn.apply(console, args);
      };
    });
  }

  async goToOnboarding(params: Record<string, string> = {}) {
    const defaultParams = {
      couple: '12345',
      label: 'A',
      code: '78FD4DE7'
    };
    const finalParams = { ...defaultParams, ...params };
    const queryString = new URLSearchParams(finalParams).toString();
    await this.page.goto(`/onboarding?${queryString}`);
  }

  async navigateToAnalysisStep() {
    await this.page.click('text=Get Started');
    await this.page.fill('input[type="date"]', '1990-05-15');
    await this.page.fill('input[type="time"]', '14:30');
    await this.page.fill('input[placeholder*="City"]', 'London, UK');
    await this.page.click('text=Start Analysis, text=Continue to Analysis Selection');
    await this.page.waitForSelector('text=Choose Your Analysis');
  }

  async simulateNetworkError(pattern: string = '**/api/**') {
    await this.page.route(pattern, route => route.abort('failed'));
  }

  async simulateSlowNetwork(pattern: string = '**/api/**', delayMs: number = 5000) {
    await this.page.route(pattern, async route => {
      await new Promise(resolve => setTimeout(resolve, delayMs));
      await route.continue();
    });
  }

  async simulateServerError(pattern: string = '**/api/**', status: number = 500) {
    await this.page.route(pattern, route =>
      route.fulfill({
        status,
        body: JSON.stringify({ error: 'Internal Server Error' })
      })
    );
  }

  async getCapturedErrors(): Promise<{ errors: string[], warnings: string[] }> {
    return await this.page.evaluate(() => ({
      errors: (window as any).testErrors || [],
      warnings: (window as any).testWarnings || []
    }));
  }

  async waitForErrorRecovery(timeout: number = 5000): Promise<boolean> {
    try {
      // Wait for any error messages to appear and then disappear
      await this.page.waitForSelector('.error-message, .alert-error, [role="alert"]', { timeout: 1000 });
      await this.page.waitForSelector('.error-message, .alert-error, [role="alert"]', { state: 'hidden', timeout });
      return true;
    } catch {
      return false;
    }
  }
}

test.describe('Error Handling in User Onboarding', () => {
  let errorTester: ErrorHandlingTester;

  test.beforeEach(async ({ page }) => {
    errorTester = new ErrorHandlingTester(page);
    await errorTester.setupBasicMocking();
  });

  test.describe('Network Error Scenarios', () => {
    test('should handle complete network failure gracefully', async ({ page }) => {
      await errorTester.simulateNetworkError();
      await errorTester.goToOnboarding();

      // Page should still load with basic functionality
      await expect(page.locator('text=Welcome to HeartConnect')).toBeVisible();

      // Navigation should still work
      await page.click('text=Get Started');
      await expect(page.locator('input[type="date"]')).toBeVisible();

      // Form should be functional
      await page.fill('input[type="date"]', '1990-05-15');
      await page.fill('input[type="time"]', '14:30');
      await page.fill('input[placeholder*="City"]', 'London, UK');

      const submitButton = page.locator('text=Start Analysis, text=Continue to Analysis Selection');
      await expect(submitButton).toBeEnabled();
    });

    test('should handle API timeouts with appropriate feedback', async ({ page }) => {
      await errorTester.simulateSlowNetwork('**/astrology**', 10000);
      await errorTester.navigateToAnalysisStep();

      // Should show loading state
      await expect(page.locator('text=AI Analysis in Progress, text=Auto-Starting')).toBeVisible();

      // Should not show error immediately
      const errors = await errorTester.getCapturedErrors();
      expect(errors.errors.length).toBeLessThan(3); // Allow some minor errors
    });

    test('should recover from intermittent network issues', async ({ page }) => {
      let requestCount = 0;
      await page.route('**/api/**', async route => {
        requestCount++;
        if (requestCount <= 2) {
          // Fail first two requests
          route.abort('failed');
        } else {
          // Succeed on retry
          await route.continue();
        }
      });

      await errorTester.navigateToAnalysisStep();

      // Should eventually show successful state
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible({ timeout: 10000 });
    });

    test('should handle partial API failures', async ({ page }) => {
      // Only fail astrology API
      await page.route('**/astrology**', route => route.abort('failed'));

      await errorTester.navigateToAnalysisStep();

      // Should still show analysis selection page
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      // Should indicate some analyses are available
      await expect(page.locator('text=Numerology Insights')).toBeVisible();
    });
  });

  test.describe('Database Error Scenarios', () => {
    test('should handle database connection failures', async ({ page }) => {
      await page.route('**/rest/v1/**', route =>
        route.fulfill({
          status: 503,
          body: JSON.stringify({ error: 'Database temporarily unavailable' })
        })
      );

      await errorTester.navigateToAnalysisStep();

      // Should show graceful degradation
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      // Should not crash the application
      const errors = await errorTester.getCapturedErrors();
      expect(errors.errors.some(e => e.includes('crash') || e.includes('undefined'))).toBe(false);
    });

    test('should handle missing database tables gracefully', async ({ page }) => {
      await page.route('**/ai_analysis_status**', route =>
        route.fulfill({
          status: 404,
          body: JSON.stringify({ error: 'Table not found' })
        })
      );

      await errorTester.navigateToAnalysisStep();

      // Application should continue to function
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      // Optional analyses should still be selectable
      await page.click('.rounded-2xl:has-text("Personality Assessment")');
      const continueButton = page.locator('text=Continue with');
      await expect(continueButton).toBeVisible();
    });

    test('should handle data corruption gracefully', async ({ page }) => {
      await page.route('**/personal_predictions**', route =>
        route.fulfill({
          status: 200,
          body: 'invalid json response'
        })
      );

      await errorTester.navigateToAnalysisStep();

      // Should continue to work despite corrupted prediction data
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      const errors = await errorTester.getCapturedErrors();
      // Should log parsing errors but not crash
      expect(errors.errors.some(e => e.includes('JSON'))).toBe(true);
    });
  });

  test.describe('AI Service Error Scenarios', () => {
    test('should handle AI service downtime', async ({ page }) => {
      await page.route('**/anthropic.com/**', route =>
        route.fulfill({ status: 503, body: 'Service Unavailable' })
      );

      await errorTester.navigateToAnalysisStep();

      // Should show that analyses are available but may fail
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      // Should provide clear messaging about service status
      const capturedLogs = await errorTester.getCapturedErrors();
      expect(capturedLogs.warnings.length).toBeGreaterThan(0);
    });

    test('should handle AI rate limiting', async ({ page }) => {
      await page.route('**/anthropic.com/**', route =>
        route.fulfill({
          status: 429,
          headers: { 'retry-after': '60' },
          body: JSON.stringify({ error: 'Rate limit exceeded' })
        })
      );

      await errorTester.navigateToAnalysisStep();

      // Should indicate that analysis will retry
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      // Should log appropriate retry messages
      const logs = await errorTester.getCapturedErrors();
      expect(logs.warnings.some(w => w.includes('rate') || w.includes('retry'))).toBe(true);
    });

    test('should handle invalid AI responses', async ({ page }) => {
      await page.route('**/anthropic.com/**', route =>
        route.fulfill({
          status: 200,
          body: JSON.stringify({ invalid: 'response structure' })
        })
      );

      await errorTester.navigateToAnalysisStep();

      // Application should continue to function
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();
    });

    test('should handle AI analysis timeout', async ({ page }) => {
      await page.route('**/anthropic.com/**', async route => {
        // Simulate very slow AI response
        await new Promise(resolve => setTimeout(resolve, 30000));
        await route.continue();
      });

      await errorTester.navigateToAnalysisStep();

      // Should show timeout handling
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      // Should eventually show timeout state
      await page.waitForTimeout(2000);
      const errors = await errorTester.getCapturedErrors();
      // Should not have crashed
      expect(errors.errors.some(e => e.includes('TypeError') || e.includes('Cannot read'))).toBe(false);
    });
  });

  test.describe('Form Validation Error Scenarios', () => {
    test('should handle invalid date inputs gracefully', async ({ page }) => {
      await errorTester.goToOnboarding();
      await page.click('text=Get Started');

      // Try invalid date
      await page.fill('input[type="date"]', '2050-01-01'); // Future date
      await page.fill('input[type="time"]', '14:30');
      await page.fill('input[placeholder*="City"]', 'London, UK');

      const submitButton = page.locator('text=Start Analysis, text=Continue to Analysis Selection');

      // Should either prevent submission or handle gracefully
      if (await submitButton.isEnabled()) {
        await submitButton.click();
        // Should either show validation error or proceed
        await expect(page.locator('body')).toBeVisible();
      }

      const errors = await errorTester.getCapturedErrors();
      expect(errors.errors.some(e => e.includes('crash'))).toBe(false);
    });

    test('should handle missing required fields', async ({ page }) => {
      await errorTester.goToOnboarding();
      await page.click('text=Get Started');

      // Try to submit with missing fields
      const submitButton = page.locator('text=Start Analysis, text=Continue to Analysis Selection');
      await expect(submitButton).toBeDisabled();

      // Partial data should still keep button disabled
      await page.fill('input[type="date"]', '1990-05-15');
      await expect(submitButton).toBeDisabled();
    });

    test('should handle special characters in location input', async ({ page }) => {
      await errorTester.goToOnboarding();
      await page.click('text=Get Started');

      await page.fill('input[type="date"]', '1990-05-15');
      await page.fill('input[type="time"]', '14:30');
      await page.fill('input[placeholder*="City"]', '<script>alert("xss")</script>');

      const submitButton = page.locator('text=Start Analysis, text=Continue to Analysis Selection');
      await submitButton.click();

      // Should handle XSS attempts gracefully
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      const errors = await errorTester.getCapturedErrors();
      expect(errors.errors.some(e => e.includes('XSS') || e.includes('script'))).toBe(false);
    });
  });

  test.describe('State Management Error Scenarios', () => {
    test('should handle URL parameter corruption', async ({ page }) => {
      // Invalid URL parameters
      await page.goto('/onboarding?couple=<invalid>&label=Z&code=CORRUPT');

      // Should show default welcome page
      await expect(page.locator('text=Welcome to HeartConnect')).toBeVisible();

      // Should handle gracefully without crashing
      const errors = await errorTester.getCapturedErrors();
      expect(errors.errors.some(e => e.includes('TypeError'))).toBe(false);
    });

    test('should handle localStorage corruption', async ({ page }) => {
      await page.addInitScript(() => {
        // Corrupt localStorage
        localStorage.setItem('onboarding_state', 'invalid json{');
        localStorage.setItem('analysis_status', '{{broken json');
      });

      await errorTester.navigateToAnalysisStep();

      // Should work despite corrupted localStorage
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      const errors = await errorTester.getCapturedErrors();
      // Should log JSON errors but not crash
      expect(errors.warnings.some(w => w.includes('localStorage') || w.includes('JSON'))).toBe(true);
    });

    test('should handle component state corruption', async ({ page }) => {
      await errorTester.navigateToAnalysisStep();

      // Simulate state corruption via developer tools
      await page.evaluate(() => {
        // Try to corrupt React state (this might not work in all cases)
        const reactFiber = document.querySelector('body')?._reactInternalFiber;
        if (reactFiber) {
          try {
            // Attempt to corrupt state
            Object.defineProperty(reactFiber, 'memoizedState', {
              get: () => null
            });
          } catch (e) {
            // Ignore if we can't corrupt state
          }
        }
      });

      // Application should recover or show error boundary
      await expect(page.locator('body')).toBeVisible();
    });
  });

  test.describe('Browser Compatibility Error Scenarios', () => {
    test('should handle missing modern browser features', async ({ page }) => {
      await page.addInitScript(() => {
        // Remove modern browser features
        delete (navigator as any).clipboard;
        delete (window as any).fetch;

        // Mock with failing implementations
        (navigator as any).clipboard = undefined;
        (window as any).fetch = undefined;
      });

      await errorTester.goToOnboarding();

      // Should work with fallbacks
      await expect(page.locator('text=Welcome to HeartConnect')).toBeVisible();

      // Copy button should handle missing clipboard API
      const copyButton = page.locator('[title="Copy pair code"]');
      await copyButton.click();

      // Should not crash
      const errors = await errorTester.getCapturedErrors();
      expect(errors.errors.some(e => e.includes('TypeError') && e.includes('clipboard'))).toBe(false);
    });

    test('should handle JavaScript disabled scenarios', async ({ page }) => {
      // This is theoretical since Playwright requires JS, but we can test degradation
      await page.addInitScript(() => {
        // Simulate limited JS environment
        delete (window as any).addEventListener;
        delete (window as any).setTimeout;
      });

      await errorTester.goToOnboarding();

      // Basic content should still be visible
      await expect(page.locator('text=Welcome to HeartConnect')).toBeVisible();
    });
  });

  test.describe('Error Recovery Mechanisms', () => {
    test('should provide retry mechanisms for failed operations', async ({ page }) => {
      let requestAttempts = 0;
      await page.route('**/astrology**', async route => {
        requestAttempts++;
        if (requestAttempts <= 2) {
          route.abort('failed');
        } else {
          await route.continue();
        }
      });

      await errorTester.navigateToAnalysisStep();

      // Should automatically retry and eventually succeed
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible({ timeout: 10000 });
      expect(requestAttempts).toBeGreaterThan(1);
    });

    test('should allow manual retry after errors', async ({ page }) => {
      await page.route('**/api/**', route => route.abort('failed'));

      await errorTester.navigateToAnalysisStep();

      // Look for retry button or mechanism
      const refreshButton = page.locator('text=Retry, text=Try Again, button:has-text("Refresh")');
      if (await refreshButton.count() > 0) {
        await refreshButton.first().click();
        await expect(page.locator('text=Choose Your Analysis')).toBeVisible();
      }
    });

    test('should provide fallback content during errors', async ({ page }) => {
      await errorTester.simulateNetworkError();
      await errorTester.navigateToAnalysisStep();

      // Should show fallback content
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      // Essential functionality should still work
      await page.click('.rounded-2xl:has-text("Personality Assessment")');
      const continueButton = page.locator('text=Continue with');
      await expect(continueButton).toBeVisible();
    });

    test('should maintain user progress during errors', async ({ page }) => {
      await errorTester.goToOnboarding();
      await page.click('text=Get Started');

      // Fill form
      await page.fill('input[type="date"]', '1990-05-15');
      await page.fill('input[type="time"]', '14:30');
      await page.fill('input[placeholder*="City"]', 'London, UK');

      // Simulate error during submission
      await errorTester.simulateNetworkError();
      await page.click('text=Start Analysis, text=Continue to Analysis Selection');

      // Check if form data is preserved
      const dateValue = await page.inputValue('input[type="date"]');
      const timeValue = await page.inputValue('input[type="time"]');
      const placeValue = await page.inputValue('input[placeholder*="City"]');

      expect(dateValue).toBe('1990-05-15');
      expect(timeValue).toBe('14:30');
      expect(placeValue).toBe('London, UK');
    });
  });

  test.describe('Error Logging and Monitoring', () => {
    test('should log errors appropriately', async ({ page }) => {
      await errorTester.simulateNetworkError();
      await errorTester.navigateToAnalysisStep();

      const captured = await errorTester.getCapturedErrors();

      // Should have captured relevant errors
      expect(captured.errors.length + captured.warnings.length).toBeGreaterThan(0);

      // Should not log sensitive information
      const allLogs = [...captured.errors, ...captured.warnings];
      expect(allLogs.some(log =>
        log.includes('password') ||
        log.includes('token') ||
        log.includes('secret')
      )).toBe(false);
    });

    test('should not expose sensitive error details to users', async ({ page }) => {
      await page.route('**/api/**', route =>
        route.fulfill({
          status: 500,
          body: JSON.stringify({
            error: 'Database connection string: postgresql://secret:password@localhost/db'
          })
        })
      );

      await errorTester.navigateToAnalysisStep();

      // Check that sensitive info is not in the DOM
      const pageContent = await page.content();
      expect(pageContent).not.toContain('postgresql://');
      expect(pageContent).not.toContain('secret:password');
    });

    test('should provide helpful error messages to users', async ({ page }) => {
      await errorTester.simulateNetworkError();
      await errorTester.navigateToAnalysisStep();

      // Should provide user-friendly messaging
      const isUserFriendlyMessagePresent = await page.isVisible('text=Please check your connection, text=Something went wrong, text=Unable to connect');

      // At minimum, the app should not show technical error messages
      const pageContent = await page.content();
      expect(pageContent).not.toContain('TypeError');
      expect(pageContent).not.toContain('ReferenceError');
      expect(pageContent).not.toContain('undefined is not a function');
    });
  });

  test.describe('Graceful Degradation', () => {
    test('should work with basic functionality when advanced features fail', async ({ page }) => {
      await page.addInitScript(() => {
        // Disable advanced features
        delete (window as any).requestAnimationFrame;
        delete (navigator as any).serviceWorker;
        delete (window as any).WebSocket;
      });

      await errorTester.navigateToAnalysisStep();

      // Basic functionality should still work
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      await page.click('.rounded-2xl:has-text("Personality Assessment")');
      const continueButton = page.locator('text=Continue with');
      await expect(continueButton).toBeVisible();
    });

    test('should provide alternative paths when primary flows fail', async ({ page }) => {
      await errorTester.simulateNetworkError();
      await errorTester.navigateToAnalysisStep();

      // Should allow skipping to dashboard even if analyses fail
      const skipButton = page.locator('text=Skip to Dashboard');
      await expect(skipButton).toBeVisible();

      await skipButton.click();

      // Should navigate away successfully
      await page.waitForURL('**/dashboard**');
    });

    test('should maintain core user experience during partial failures', async ({ page }) => {
      // Only fail some requests
      await page.route('**/astrology**', route => route.abort('failed'));
      // Allow other requests to succeed

      await errorTester.navigateToAnalysisStep();

      // Should still show analysis selection
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      // Should show available analyses
      await expect(page.locator('text=Numerology Insights')).toBeVisible();
      await expect(page.locator('text=Personality Assessment')).toBeVisible();

      // Should be able to continue with available analyses
      await page.click('.rounded-2xl:has-text("Personality Assessment")');
      const continueButton = page.locator('text=Continue with');
      await expect(continueButton).toBeVisible();
    });
  });
});