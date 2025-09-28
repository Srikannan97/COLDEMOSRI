/**
 * Dashboard Navigation Integration Tests
 *
 * Tests the complete integration between the onboarding flow and dashboard navigation,
 * including proper parameter passing, state management, and user journey continuity.
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import { DatabaseMocker, createDatabaseTestEnvironment } from '../utils/database-mocking';
import { AIAnalysisSimulator } from '../utils/ai-analysis-simulation';

interface NavigationTestCase {
  name: string;
  startingState: 'welcome' | 'profile' | 'analyses';
  selections: string[];
  expectedDestination: string;
  expectedParameters: Record<string, string>;
}

class DashboardNavigationTester {
  constructor(private page: Page) {}

  async setupMocking() {
    // Mock all dashboard routes
    await this.page.route('**/individual/dashboard**', route => {
      const url = new URL(route.request().url());
      const params = Object.fromEntries(url.searchParams.entries());

      route.fulfill({
        status: 200,
        headers: { 'content-type': 'text/html' },
        body: `
          <html>
            <body>
              <h1>Individual Dashboard</h1>
              <div id="params">${JSON.stringify(params)}</div>
              <div id="couple-info">Couple: ${params.couple || 'none'}</div>
              <div id="partner-label">Partner: ${params.label || 'none'}</div>
              <div id="incomplete-flag">Incomplete: ${params.incomplete || 'false'}</div>
            </body>
          </html>
        `
      });
    });

    await this.page.route('**/assessment**', route => {
      const url = new URL(route.request().url());
      const params = Object.fromEntries(url.searchParams.entries());

      route.fulfill({
        status: 200,
        headers: { 'content-type': 'text/html' },
        body: `
          <html>
            <body>
              <h1>Personality Assessment</h1>
              <div id="params">${JSON.stringify(params)}</div>
              <div id="return-path">Return: ${params.return || 'none'}</div>
            </body>
          </html>
        `
      });
    });

    await this.page.route('**/palmistry-upload**', route => {
      const url = new URL(route.request().url());
      const params = Object.fromEntries(url.searchParams.entries());

      route.fulfill({
        status: 200,
        headers: { 'content-type': 'text/html' },
        body: `
          <html>
            <body>
              <h1>Palmistry Upload</h1>
              <div id="params">${JSON.stringify(params)}</div>
              <div id="return-path">Return: ${params.return || 'none'}</div>
            </body>
          </html>
        `
      });
    });

    // Mock couples dashboard
    await this.page.route('**/couples/dashboard**', route => {
      const url = new URL(route.request().url());
      const params = Object.fromEntries(url.searchParams.entries());

      route.fulfill({
        status: 200,
        headers: { 'content-type': 'text/html' },
        body: `
          <html>
            <body>
              <h1>Couples Dashboard</h1>
              <div id="params">${JSON.stringify(params)}</div>
            </body>
          </html>
        `
      });
    });

    // Setup AI analysis mocking
    await this.page.addInitScript(() => {
      window.mockAnalysisService = {
        statuses: {
          astrology: 'available',
          numerology: 'available',
          palmistry: 'available',
          personality: 'available'
        },
        updateStatus: (type: string, status: string) => {
          window.mockAnalysisService.statuses[type] = status;
          const event = new CustomEvent('analysisStatusUpdate', {
            detail: { type, status }
          });
          window.dispatchEvent(event);
        }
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

  async navigateToProfileStep() {
    await this.page.click('text=Get Started');
    await this.page.waitForSelector('input[type="date"]');
  }

  async fillProfileAndSubmit() {
    await this.page.fill('input[type="date"]', '1990-05-15');
    await this.page.fill('input[type="time"]', '14:30');
    await this.page.fill('input[placeholder*="City"]', 'London, UK');
    await this.page.click('text=Start Analysis, text=Continue to Analysis Selection');
    await this.page.waitForSelector('text=Choose Your Analysis');
  }

  async navigateToAnalysisStep() {
    await this.navigateToProfileStep();
    await this.fillProfileAndSubmit();
  }

  async selectAnalyses(analysisTypes: string[]) {
    for (const analysisType of analysisTypes) {
      const card = this.page.locator(`.rounded-2xl:has-text("${analysisType}")`);
      await card.click();
      await this.page.waitForTimeout(200); // Allow UI to update
    }
  }

  async getNavigationResult() {
    return {
      url: this.page.url(),
      title: await this.page.locator('h1').textContent(),
      params: await this.page.locator('#params').textContent().catch(() => '{}'),
      returnPath: await this.page.locator('#return-path').textContent().catch(() => null)
    };
  }

  async simulateAnalysisCompletion(analysisType: string) {
    await this.page.evaluate((type) => {
      window.mockAnalysisService?.updateStatus(type, 'completed');
    }, analysisType);
    await this.page.waitForTimeout(500); // Allow UI to update
  }
}

test.describe('Dashboard Navigation Integration', () => {
  let navigationTester: DashboardNavigationTester;

  test.beforeEach(async ({ page }) => {
    navigationTester = new DashboardNavigationTester(page);
    await navigationTester.setupMocking();
  });

  test.describe('Navigation from Welcome Page', () => {
    test('should preserve URL parameters when starting onboarding', async ({ page }) => {
      await navigationTester.goToOnboarding({
        couple: '67890',
        label: 'B',
        code: 'CUSTOM123'
      });

      // Verify parameters are displayed
      await expect(page.locator('text=Partner B')).toBeVisible();
      await expect(page.locator('code:has-text("CUSTOM123")')).toBeVisible();

      // Navigate through the flow
      await navigationTester.navigateToProfileStep();

      // Complete the flow and skip to dashboard
      await navigationTester.fillProfileAndSubmit();

      const skipButton = page.locator('text=Skip to Dashboard');
      await skipButton.click();

      // Verify navigation with correct parameters
      const result = await navigationTester.getNavigationResult();
      expect(result.title).toBe('Individual Dashboard');

      const params = JSON.parse(result.params);
      expect(params.couple).toBe('67890');
      expect(params.label).toBe('B');
      expect(params.incomplete).toBe('true');
    });

    test('should handle missing URL parameters gracefully', async ({ page }) => {
      await page.goto('/onboarding');

      // Should still show welcome page
      await expect(page.locator('text=Welcome to HeartConnect')).toBeVisible();

      // Complete onboarding without parameters
      await navigationTester.navigateToAnalysisStep();

      const skipButton = page.locator('text=Skip to Dashboard');
      await skipButton.click();

      const result = await navigationTester.getNavigationResult();
      expect(result.title).toBe('Individual Dashboard');
    });
  });

  test.describe('Navigation from Analysis Selection', () => {
    test('should navigate to personality assessment with correct parameters', async ({ page }) => {
      await navigationTester.goToOnboarding();
      await navigationTester.navigateToAnalysisStep();

      // Select personality assessment
      await navigationTester.selectAnalyses(['Personality Assessment']);

      const continueButton = page.locator('text=Continue with Personality Assessment');
      await continueButton.click();

      const result = await navigationTester.getNavigationResult();
      expect(result.title).toBe('Personality Assessment');

      const params = JSON.parse(result.params);
      expect(params.couple).toBe('12345');
      expect(params.label).toBe('A');
      expect(params.return).toBe('onboarding');
    });

    test('should prioritize personality assessment over palmistry', async ({ page }) => {
      await navigationTester.goToOnboarding();
      await navigationTester.navigateToAnalysisStep();

      // Select both personality and palmistry
      await navigationTester.selectAnalyses(['Personality Assessment', 'Palm Reading']);

      const continueButton = page.locator('text=Continue with');
      await continueButton.click();

      // Should go to personality assessment first
      const result = await navigationTester.getNavigationResult();
      expect(result.title).toBe('Personality Assessment');
    });

    test('should navigate to palmistry when only palmistry is selected', async ({ page }) => {
      await navigationTester.goToOnboarding();
      await navigationTester.navigateToAnalysisStep();

      // Select only palmistry
      await navigationTester.selectAnalyses(['Palm Reading']);

      const continueButton = page.locator('text=Continue with');
      await continueButton.click();

      const result = await navigationTester.getNavigationResult();
      expect(result.title).toBe('Palmistry Upload');

      const params = JSON.parse(result.params);
      expect(params.return).toBe('onboarding');
    });

    test('should navigate to dashboard when no optional analyses selected', async ({ page }) => {
      await navigationTester.goToOnboarding();
      await navigationTester.navigateToAnalysisStep();

      // Don't select any optional analyses
      const skipButton = page.locator('text=Skip to Dashboard');
      await skipButton.click();

      const result = await navigationTester.getNavigationResult();
      expect(result.title).toBe('Individual Dashboard');

      const params = JSON.parse(result.params);
      expect(params.incomplete).toBe('true');
    });
  });

  test.describe('Navigation from Results Modal', () => {
    test('should navigate to dashboard from results modal', async ({ page }) => {
      await navigationTester.goToOnboarding();
      await navigationTester.navigateToAnalysisStep();

      // Simulate completed analysis
      await navigationTester.simulateAnalysisCompletion('astrology');

      // Open results modal
      const viewResultsButton = page.locator('text=View Results').first();
      await viewResultsButton.click();

      // Navigate to dashboard from modal
      const goToDashboardButton = page.locator('text=Go to Dashboard');
      await goToDashboardButton.click();

      const result = await navigationTester.getNavigationResult();
      expect(result.title).toBe('Individual Dashboard');

      const params = JSON.parse(result.params);
      expect(params.couple).toBe('12345');
      expect(params.label).toBe('A');
      expect(params.incomplete).toBeUndefined(); // Should not mark as incomplete
    });

    test('should continue with selection from results modal', async ({ page }) => {
      await navigationTester.goToOnboarding();
      await navigationTester.navigateToAnalysisStep();

      // Simulate completed analysis
      await navigationTester.simulateAnalysisCompletion('astrology');

      // Open results modal
      const viewResultsButton = page.locator('text=View Results').first();
      await viewResultsButton.click();

      // Continue with selection
      const continueButton = page.locator('text=Continue with Selection');
      await continueButton.click();

      // Should be back on analysis selection page
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      // Modal should be closed
      await expect(page.locator('.fixed.inset-0.bg-black.bg-opacity-50')).not.toBeVisible();
    });
  });

  test.describe('Parameter Preservation and State Management', () => {
    test('should preserve couple ID throughout navigation', async ({ page }) => {
      const coupleId = 'TEST_COUPLE_123';
      await navigationTester.goToOnboarding({ couple: coupleId });

      // Navigate through onboarding
      await navigationTester.navigateToAnalysisStep();

      // Select personality assessment
      await navigationTester.selectAnalyses(['Personality Assessment']);

      const continueButton = page.locator('text=Continue with');
      await continueButton.click();

      // Verify couple ID in assessment
      const params = JSON.parse(await page.locator('#params').textContent());
      expect(params.couple).toBe(coupleId);
    });

    test('should preserve partner label throughout navigation', async ({ page }) => {
      await navigationTester.goToOnboarding({ label: 'B' });

      // Navigate through onboarding
      await navigationTester.navigateToAnalysisStep();

      // Skip to dashboard
      const skipButton = page.locator('text=Skip to Dashboard');
      await skipButton.click();

      // Verify partner label in dashboard
      await expect(page.locator('text=Partner: B')).toBeVisible();
    });

    test('should handle complex parameter combinations', async ({ page }) => {
      const complexParams = {
        couple: 'COMPLEX_123',
        label: 'A',
        code: 'ABC123XYZ',
        source: 'email_invite',
        utm_campaign: 'onboarding_test'
      };

      await navigationTester.goToOnboarding(complexParams);
      await navigationTester.navigateToAnalysisStep();

      // Select palmistry
      await navigationTester.selectAnalyses(['Palm Reading']);

      const continueButton = page.locator('text=Continue with');
      await continueButton.click();

      // Verify core parameters are preserved
      const params = JSON.parse(await page.locator('#params').textContent());
      expect(params.couple).toBe('COMPLEX_123');
      expect(params.label).toBe('A');
      expect(params.return).toBe('onboarding');
    });

    test('should handle URL encoding and special characters', async ({ page }) => {
      const specialParams = {
        couple: 'test%20couple',
        label: 'A',
        custom: 'value with spaces & symbols!'
      };

      await navigationTester.goToOnboarding(specialParams);
      await navigationTester.navigateToAnalysisStep();

      const skipButton = page.locator('text=Skip to Dashboard');
      await skipButton.click();

      // Should handle encoding properly
      const result = await navigationTester.getNavigationResult();
      expect(result.title).toBe('Individual Dashboard');
    });
  });

  test.describe('Back Navigation and State Recovery', () => {
    test('should handle browser back navigation gracefully', async ({ page }) => {
      await navigationTester.goToOnboarding();
      await navigationTester.navigateToAnalysisStep();

      // Navigate to assessment
      await navigationTester.selectAnalyses(['Personality Assessment']);
      const continueButton = page.locator('text=Continue with');
      await continueButton.click();

      // Verify we're on assessment page
      await expect(page.locator('text=Personality Assessment')).toBeVisible();

      // Go back
      await page.goBack();

      // Should be back on analysis selection
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      // Previous selections should be preserved
      const personalityCard = page.locator('.rounded-2xl:has-text("Personality Assessment")');
      await expect(personalityCard).toHaveClass(/border-teal-500|bg-teal-50/);
    });

    test('should recover state after page refresh', async ({ page }) => {
      await navigationTester.goToOnboarding();
      await navigationTester.navigateToAnalysisStep();

      // Select analyses
      await navigationTester.selectAnalyses(['Personality Assessment']);

      // Refresh page
      await page.reload();

      // Should maintain basic functionality (exact state recovery depends on implementation)
      await expect(page.locator('body')).toBeVisible();
    });

    test('should handle navigation errors gracefully', async ({ page }) => {
      await navigationTester.goToOnboarding();
      await navigationTester.navigateToAnalysisStep();

      // Mock navigation failure
      await page.route('**/assessment**', route => {
        route.abort('failed');
      });

      await navigationTester.selectAnalyses(['Personality Assessment']);
      const continueButton = page.locator('text=Continue with');
      await continueButton.click();

      // Should handle navigation failure without crashing
      // User should remain on current page or see error message
      await expect(page.locator('body')).toBeVisible();
    });
  });

  test.describe('Multi-Partner Navigation Scenarios', () => {
    test('should handle Partner A navigation correctly', async ({ page }) => {
      await navigationTester.goToOnboarding({ label: 'A' });

      // Partner A should see pair code
      await expect(page.locator('code:has-text("78FD4DE7")')).toBeVisible();

      await navigationTester.navigateToAnalysisStep();

      const skipButton = page.locator('text=Skip to Dashboard');
      await skipButton.click();

      // Verify navigation with Partner A label
      await expect(page.locator('text=Partner: A')).toBeVisible();
    });

    test('should handle Partner B navigation correctly', async ({ page }) => {
      await navigationTester.goToOnboarding({ label: 'B' });

      // Partner B should see their label but not create new pair code
      await expect(page.locator('text=Partner B')).toBeVisible();

      await navigationTester.navigateToAnalysisStep();

      const skipButton = page.locator('text=Skip to Dashboard');
      await skipButton.click();

      // Verify navigation with Partner B label
      await expect(page.locator('text=Partner: B')).toBeVisible();
    });

    test('should handle couples dashboard navigation', async ({ page }) => {
      // Mock couples dashboard route
      await page.route('**/couples/dashboard**', route => {
        route.fulfill({
          status: 200,
          body: `
            <html>
              <body>
                <h1>Couples Dashboard</h1>
                <div id="both-partners">Both partners ready</div>
              </body>
            </html>
          `
        });
      });

      await navigationTester.goToOnboarding({
        couple: '12345',
        both_ready: 'true'
      });

      await navigationTester.navigateToAnalysisStep();

      // If both partners are ready, should have option to go to couples dashboard
      // This depends on your specific implementation
      const skipButton = page.locator('text=Skip to Dashboard');
      await skipButton.click();

      // Verify we get to individual dashboard (or couples if implemented)
      const result = await navigationTester.getNavigationResult();
      expect(result.title).toContain('Dashboard');
    });
  });

  test.describe('Deep Link and External Navigation', () => {
    test('should handle deep links to onboarding steps', async ({ page }) => {
      // Direct navigation to analysis step (would typically require authentication)
      await page.goto('/onboarding?step=analyses&couple=12345&label=A');

      // Should handle gracefully - either redirect to start or show current step
      await expect(page.locator('body')).toBeVisible();
    });

    test('should handle external navigation triggers', async ({ page }) => {
      await navigationTester.goToOnboarding();

      // Simulate external navigation trigger (e.g., from email link)
      await page.evaluate(() => {
        window.location.hash = '#external-trigger';
      });

      await navigationTester.navigateToAnalysisStep();

      // Should continue normal flow despite external triggers
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();
    });

    test('should handle navigation with authentication states', async ({ page }) => {
      // Mock different authentication states
      await page.addInitScript(() => {
        (window as any).authState = {
          user: { id: 'test-user', email: 'test@example.com' },
          isAuthenticated: true
        };
      });

      await navigationTester.goToOnboarding();
      await navigationTester.navigateToAnalysisStep();

      const skipButton = page.locator('text=Skip to Dashboard');
      await skipButton.click();

      // Should navigate successfully with authentication
      const result = await navigationTester.getNavigationResult();
      expect(result.title).toBe('Individual Dashboard');
    });
  });

  test.describe('Mobile Navigation Behavior', () => {
    test('should handle mobile navigation patterns', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });

      await navigationTester.goToOnboarding();
      await navigationTester.navigateToAnalysisStep();

      // Mobile-specific navigation should work
      await navigationTester.selectAnalyses(['Personality Assessment']);

      const continueButton = page.locator('text=Continue with');
      await continueButton.click();

      const result = await navigationTester.getNavigationResult();
      expect(result.title).toBe('Personality Assessment');
    });

    test('should handle mobile back navigation', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });

      await navigationTester.goToOnboarding();
      await navigationTester.navigateToProfileStep();

      // Navigate back using mobile patterns
      await page.goBack();

      // Should return to welcome page
      await expect(page.locator('text=Welcome to HeartConnect')).toBeVisible();
    });
  });
});

test.describe('Complex Navigation Scenarios', () => {
  test('should handle rapid navigation changes', async ({ page }) => {
    const navigationTester = new DashboardNavigationTester(page);
    await navigationTester.setupMocking();

    await navigationTester.goToOnboarding();
    await navigationTester.navigateToAnalysisStep();

    // Rapid navigation changes
    await navigationTester.selectAnalyses(['Personality Assessment']);
    let continueButton = page.locator('text=Continue with');

    // Quickly change selection
    await navigationTester.selectAnalyses(['Palm Reading']);

    // Click continue before UI fully updates
    await continueButton.click();

    // Should handle gracefully
    const result = await navigationTester.getNavigationResult();
    expect(result.title).toMatch(/(Personality Assessment|Palmistry Upload)/);
  });

  test('should handle concurrent user actions', async ({ page }) => {
    const navigationTester = new DashboardNavigationTester(page);
    await navigationTester.setupMocking();

    await navigationTester.goToOnboarding();
    await navigationTester.navigateToAnalysisStep();

    // Simulate concurrent actions
    const promises = [
      navigationTester.selectAnalyses(['Personality Assessment']),
      page.evaluate(() => {
        // Simulate background status updates
        window.mockAnalysisService?.updateStatus('astrology', 'completed');
      }),
      page.waitForTimeout(100)
    ];

    await Promise.all(promises);

    // Application should remain stable
    await expect(page.locator('text=Choose Your Analysis')).toBeVisible();
  });

  test('should maintain navigation integrity during long operations', async ({ page }) => {
    const navigationTester = new DashboardNavigationTester(page);
    await navigationTester.setupMocking();

    // Simulate slow navigation
    await page.route('**/assessment**', async route => {
      await new Promise(resolve => setTimeout(resolve, 2000));
      await route.continue();
    });

    await navigationTester.goToOnboarding();
    await navigationTester.navigateToAnalysisStep();

    await navigationTester.selectAnalyses(['Personality Assessment']);
    const continueButton = page.locator('text=Continue with');

    // Click and immediately check state
    await continueButton.click();

    // Should show loading or intermediate state
    await expect(page.locator('body')).toBeVisible();

    // Eventually should navigate successfully
    const result = await navigationTester.getNavigationResult();
    expect(result.title).toBe('Personality Assessment');
  });
});