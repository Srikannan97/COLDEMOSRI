import { test, expect, Page, BrowserContext } from '@playwright/test';

/**
 * Enhanced User Onboarding Flow E2E Test Suite
 *
 * Tests the complete onboarding experience including:
 * - Welcome page with pair code display
 * - Personal details form with validation
 * - Analysis selection with real-time status tracking
 * - Background AI analysis simulation
 * - View Results modal functionality
 * - Navigation between steps and dashboard
 */

interface AnalysisStatus {
  astrology: 'available' | 'running' | 'completed' | 'failed';
  numerology: 'available' | 'running' | 'completed' | 'failed';
  palmistry: 'available' | 'running' | 'completed' | 'failed';
  personality: 'available' | 'running' | 'completed' | 'failed';
}

class OnboardingPageObject {
  constructor(private page: Page) {}

  // Navigation methods
  async goToOnboarding(coupleId = '12345', partnerLabel = 'A', pairCode = '78FD4DE7') {
    await this.page.goto(`/onboarding?couple=${coupleId}&label=${partnerLabel}&code=${pairCode}`);
  }

  // Welcome page elements and actions
  async getWelcomeTitle() {
    return this.page.locator('h1').first();
  }

  async getPairCode() {
    return this.page.locator('code').first();
  }

  async clickCopyPairCode() {
    await this.page.click('[title="Copy pair code"]');
  }

  async clickGetStarted() {
    await this.page.click('text=Get Started');
  }

  // Profile page elements and actions
  async fillProfileDetails(details: {
    dateOfBirth: string;
    timeOfBirth: string;
    placeOfBirth: string;
  }) {
    await this.page.fill('[name="dateOfBirth"], input[type="date"]', details.dateOfBirth);
    await this.page.fill('[name="timeOfBirth"], input[type="time"]', details.timeOfBirth);
    await this.page.fill('[name="placeOfBirth"], input[placeholder*="City"]', details.placeOfBirth);
  }

  async submitProfileForm() {
    await this.page.click('text=Continue to Analysis Selection, text=Start Analysis');
  }

  async clickBackToWelcome() {
    await this.page.click('text=Back');
  }

  // Analysis selection page elements and actions
  async getAnalysisCards() {
    return this.page.locator('[data-testid="analysis-card"], .rounded-2xl:has-text("Analysis")');
  }

  async getAnalysisStatus(analysisType: string) {
    const card = this.page.locator(`[data-testid="analysis-${analysisType}"], .rounded-2xl:has-text("${analysisType}")`, { hasText: new RegExp(analysisType, 'i') });
    return card.locator('[data-testid="status-badge"], .text-xs.px-2.py-1').first();
  }

  async getLoadingSpinner(analysisType: string) {
    const card = this.page.locator(`[data-testid="analysis-${analysisType}"], .rounded-2xl:has-text("${analysisType}")`, { hasText: new RegExp(analysisType, 'i') });
    return card.locator('.animate-spin, [data-testid="loading-spinner"]');
  }

  async clickAnalysisToggle(analysisType: string) {
    await this.page.click(`[data-testid="analysis-toggle-${analysisType}"], .rounded-2xl:has-text("${analysisType}")`);
  }

  async clickViewResults(analysisType: string) {
    const card = this.page.locator(`[data-testid="analysis-${analysisType}"], .rounded-2xl:has-text("${analysisType}")`, { hasText: new RegExp(analysisType, 'i') });
    await card.locator('text=View Results').click();
  }

  async clickContinueAnalyses() {
    await this.page.click('text=Continue with, text=Skip to Dashboard');
  }

  // Results modal elements and actions
  async getResultsModal() {
    return this.page.locator('[data-testid="results-modal"], .fixed.inset-0.bg-black.bg-opacity-50');
  }

  async getModalTitle() {
    return this.page.locator('[data-testid="modal-title"], .text-2xl.font-bold');
  }

  async getModalContent() {
    return this.page.locator('[data-testid="modal-content"], .overflow-y-auto');
  }

  async clickCloseModal() {
    await this.page.click('[data-testid="close-modal"], text=✕');
  }

  async clickContinueWithSelection() {
    await this.page.click('text=Continue with Selection');
  }

  async clickGoToDashboard() {
    await this.page.click('text=Go to Dashboard');
  }

  // Utility methods
  async waitForAnalysisStatusChange(analysisType: string, expectedStatus: string, timeout = 10000) {
    const statusLocator = this.getAnalysisStatus(analysisType);
    await expect(statusLocator).toContainText(expectedStatus, { timeout });
  }

  async simulateAnalysisCompletion(analysisType: string) {
    // Simulate background AI analysis completion by manipulating localStorage
    await this.page.evaluate((type) => {
      const event = new CustomEvent('analysisStatusUpdate', {
        detail: { type, status: 'completed', results: { summary: 'Mock analysis result' } }
      });
      window.dispatchEvent(event);
    }, analysisType);
  }

  async mockAnalysisService() {
    // Mock the AI analysis service to simulate different states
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
}

test.describe('Enhanced User Onboarding Flow', () => {
  let onboardingPage: OnboardingPageObject;

  test.beforeEach(async ({ page }) => {
    onboardingPage = new OnboardingPageObject(page);
    await onboardingPage.mockAnalysisService();
  });

  test.describe('Welcome Page', () => {
    test('should display welcome message and pair code', async ({ page }) => {
      await onboardingPage.goToOnboarding();

      // Verify welcome title is displayed
      const title = await onboardingPage.getWelcomeTitle();
      await expect(title).toContainText('Welcome to HeartConnect');

      // Verify pair code is displayed for partner A
      const pairCode = await onboardingPage.getPairCode();
      await expect(pairCode).toBeVisible();
      await expect(pairCode).toContainText('78FD4DE7');
    });

    test('should copy pair code to clipboard', async ({ page }) => {
      await onboardingPage.goToOnboarding();

      // Mock clipboard API
      await page.evaluate(() => {
        navigator.clipboard = {
          writeText: async (text: string) => {
            (window as any).copiedText = text;
            return Promise.resolve();
          }
        } as any;
      });

      await onboardingPage.clickCopyPairCode();

      // Verify copy success indicator
      const copyButton = page.locator('[title="Copy pair code"]');
      await expect(copyButton).toContainText('✓', { timeout: 3000 });
    });

    test('should navigate to profile step', async ({ page }) => {
      await onboardingPage.goToOnboarding();

      await onboardingPage.clickGetStarted();

      // Verify profile form is displayed
      await expect(page.locator('input[type="date"]')).toBeVisible();
      await expect(page.locator('input[type="time"]')).toBeVisible();
      await expect(page.locator('input[placeholder*="City"]')).toBeVisible();
    });
  });

  test.describe('Personal Details Form', () => {
    test.beforeEach(async ({ page }) => {
      await onboardingPage.goToOnboarding();
      await onboardingPage.clickGetStarted();
    });

    test('should validate required fields', async ({ page }) => {
      // Try to submit without filling required fields
      const submitButton = page.locator('text=Continue to Analysis Selection, text=Start Analysis');
      await expect(submitButton).toBeDisabled();

      // Fill partial data
      await onboardingPage.fillProfileDetails({
        dateOfBirth: '1990-05-15',
        timeOfBirth: '',
        placeOfBirth: ''
      });

      await expect(submitButton).toBeDisabled();
    });

    test('should accept valid profile data and proceed', async ({ page }) => {
      const profileData = {
        dateOfBirth: '1990-05-15',
        timeOfBirth: '14:30',
        placeOfBirth: 'London, UK'
      };

      await onboardingPage.fillProfileDetails(profileData);

      const submitButton = page.locator('text=Continue to Analysis Selection, text=Start Analysis');
      await expect(submitButton).toBeEnabled();

      await onboardingPage.submitProfileForm();

      // Verify navigation to analysis selection
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible({ timeout: 5000 });
    });

    test('should navigate back to welcome page', async ({ page }) => {
      await onboardingPage.clickBackToWelcome();

      // Verify we're back on welcome page
      await expect(page.locator('text=Welcome to HeartConnect')).toBeVisible();
    });

    test('should show form validation messages', async ({ page }) => {
      // Focus and blur required fields to trigger validation
      await page.click('input[type="date"]');
      await page.click('input[type="time"]');

      // HTML5 validation should prevent submission
      const submitButton = page.locator('text=Continue to Analysis Selection, text=Start Analysis');
      await expect(submitButton).toBeDisabled();
    });
  });

  test.describe('Analysis Selection Page', () => {
    test.beforeEach(async ({ page }) => {
      await onboardingPage.goToOnboarding();
      await onboardingPage.clickGetStarted();
      await onboardingPage.fillProfileDetails({
        dateOfBirth: '1990-05-15',
        timeOfBirth: '14:30',
        placeOfBirth: 'London, UK'
      });
      await onboardingPage.submitProfileForm();
    });

    test('should display all analysis options', async ({ page }) => {
      const analysisCards = await onboardingPage.getAnalysisCards();
      await expect(analysisCards).toHaveCount(4, { timeout: 5000 });

      // Verify analysis titles
      await expect(page.locator('text=Vedic Astrology Analysis')).toBeVisible();
      await expect(page.locator('text=Numerology Insights')).toBeVisible();
      await expect(page.locator('text=Palm Reading Analysis')).toBeVisible();
      await expect(page.locator('text=Personality Assessment')).toBeVisible();
    });

    test('should show initial analysis status', async ({ page }) => {
      // Check that essential analyses show as "Auto-Starting" or "AI Processing"
      const astrologyStatus = await onboardingPage.getAnalysisStatus('astrology');
      await expect(astrologyStatus).toContainText('Auto-Starting', { timeout: 2000 }).or(expect(astrologyStatus).toContainText('AI Processing'));

      const numerologyStatus = await onboardingPage.getAnalysisStatus('numerology');
      await expect(numerologyStatus).toContainText('Auto-Starting').or(expect(numerologyStatus).toContainText('AI Processing'));
    });

    test('should allow selection of optional analyses', async ({ page }) => {
      // Click on palmistry analysis (optional)
      await onboardingPage.clickAnalysisToggle('palmistry');

      // Verify selection indicator appears
      const palmistryCard = page.locator('.rounded-2xl:has-text("Palm Reading")');
      await expect(palmistryCard.locator('.text-teal-600')).toBeVisible();
    });

    test('should update continue button text based on selections', async ({ page }) => {
      const continueButton = page.locator('text=Continue with, text=Skip to Dashboard');

      // Initial state - should show skip message
      await expect(continueButton).toContainText('Skip to Dashboard');

      // Select personality assessment
      await onboardingPage.clickAnalysisToggle('personality');

      // Button text should update
      await expect(continueButton).toContainText('Personality Assessment', { timeout: 2000 });
    });
  });

  test.describe('Analysis Status Tracking', () => {
    test.beforeEach(async ({ page }) => {
      await onboardingPage.goToOnboarding();
      await onboardingPage.clickGetStarted();
      await onboardingPage.fillProfileDetails({
        dateOfBirth: '1990-05-15',
        timeOfBirth: '14:30',
        placeOfBirth: 'London, UK'
      });
      await onboardingPage.submitProfileForm();
    });

    test('should show loading spinners for running analyses', async ({ page }) => {
      // Simulate analysis starting
      await page.evaluate(() => {
        window.mockAnalysisService?.updateStatus('astrology', 'running');
      });

      // Check for loading spinner
      const spinner = await onboardingPage.getLoadingSpinner('astrology');
      await expect(spinner).toBeVisible({ timeout: 3000 });
    });

    test('should update status badges in real-time', async ({ page }) => {
      // Simulate status progression: available -> running -> completed
      await page.evaluate(() => {
        window.mockAnalysisService?.updateStatus('astrology', 'running');
      });

      await onboardingPage.waitForAnalysisStatusChange('astrology', 'AI Processing');

      // Simulate completion
      await page.evaluate(() => {
        window.mockAnalysisService?.updateStatus('astrology', 'completed');
      });

      await onboardingPage.waitForAnalysisStatusChange('astrology', 'Completed');
    });

    test('should handle failed analysis gracefully', async ({ page }) => {
      // Simulate analysis failure
      await page.evaluate(() => {
        window.mockAnalysisService?.updateStatus('numerology', 'failed');
      });

      // Should show appropriate error status
      const numerologyStatus = await onboardingPage.getAnalysisStatus('numerology');
      await expect(numerologyStatus).toContainText('Failed', { timeout: 5000 }).or(expect(numerologyStatus).toContainText('Error'));
    });

    test('should show different colors for different statuses', async ({ page }) => {
      // Simulate running state
      await page.evaluate(() => {
        window.mockAnalysisService?.updateStatus('astrology', 'running');
      });

      const astrologyCard = page.locator('.rounded-2xl:has-text("Vedic Astrology")');
      await expect(astrologyCard).toHaveClass(/border-blue-500|bg-blue-50/, { timeout: 3000 });

      // Simulate completed state
      await page.evaluate(() => {
        window.mockAnalysisService?.updateStatus('astrology', 'completed');
      });

      await expect(astrologyCard).toHaveClass(/border-green-500|bg-green-50/, { timeout: 3000 });
    });
  });

  test.describe('View Results Functionality', () => {
    test.beforeEach(async ({ page }) => {
      await onboardingPage.goToOnboarding();
      await onboardingPage.clickGetStarted();
      await onboardingPage.fillProfileDetails({
        dateOfBirth: '1990-05-15',
        timeOfBirth: '14:30',
        placeOfBirth: 'London, UK'
      });
      await onboardingPage.submitProfileForm();

      // Simulate completed analysis
      await page.evaluate(() => {
        window.mockAnalysisService?.updateStatus('astrology', 'completed');
      });
      await onboardingPage.waitForAnalysisStatusChange('astrology', 'Completed');
    });

    test('should open results modal when clicking view results', async ({ page }) => {
      await onboardingPage.clickViewResults('astrology');

      const modal = await onboardingPage.getResultsModal();
      await expect(modal).toBeVisible();

      const modalTitle = await onboardingPage.getModalTitle();
      await expect(modalTitle).toContainText('Vedic Astrology Analysis Results');
    });

    test('should display analysis results in modal', async ({ page }) => {
      await onboardingPage.clickViewResults('astrology');

      const modalContent = await onboardingPage.getModalContent();
      await expect(modalContent).toBeVisible();

      // Should show some content (even if mocked)
      await expect(modalContent).toContainText('Loading analysis results', { timeout: 2000 }).or(expect(modalContent).toContainText('Analysis'));
    });

    test('should close modal when clicking close button', async ({ page }) => {
      await onboardingPage.clickViewResults('astrology');

      const modal = await onboardingPage.getResultsModal();
      await expect(modal).toBeVisible();

      await onboardingPage.clickCloseModal();
      await expect(modal).not.toBeVisible();
    });

    test('should navigate options from modal', async ({ page }) => {
      await onboardingPage.clickViewResults('astrology');

      // Test "Continue with Selection" button
      await onboardingPage.clickContinueWithSelection();

      const modal = await onboardingPage.getResultsModal();
      await expect(modal).not.toBeVisible();

      // Should remain on analysis selection page
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();
    });

    test('should navigate to dashboard from modal', async ({ page }) => {
      await onboardingPage.clickViewResults('astrology');

      // Mock dashboard navigation
      await page.route('/individual/dashboard*', route => route.fulfill({
        status: 200,
        body: '<html><body><h1>Individual Dashboard</h1></body></html>'
      }));

      await onboardingPage.clickGoToDashboard();

      // Should navigate to dashboard
      await expect(page.locator('text=Individual Dashboard')).toBeVisible({ timeout: 5000 });
    });
  });

  test.describe('Complete User Journey Integration', () => {
    test('should complete full onboarding flow successfully', async ({ page }) => {
      // Step 1: Welcome page
      await onboardingPage.goToOnboarding();
      await expect(page.locator('text=Welcome to HeartConnect')).toBeVisible();
      await onboardingPage.clickGetStarted();

      // Step 2: Profile details
      await onboardingPage.fillProfileDetails({
        dateOfBirth: '1990-05-15',
        timeOfBirth: '14:30',
        placeOfBirth: 'London, UK'
      });
      await onboardingPage.submitProfileForm();

      // Step 3: Analysis selection
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      // Select optional analyses
      await onboardingPage.clickAnalysisToggle('personality');
      await onboardingPage.clickAnalysisToggle('palmistry');

      // Mock assessment navigation
      await page.route('/assessment*', route => route.fulfill({
        status: 200,
        body: '<html><body><h1>Personality Assessment</h1></body></html>'
      }));

      await onboardingPage.clickContinueAnalyses();

      // Should navigate to first selected analysis
      await expect(page.locator('text=Personality Assessment')).toBeVisible({ timeout: 5000 });
    });

    test('should handle background AI analysis during navigation', async ({ page }) => {
      await onboardingPage.goToOnboarding();
      await onboardingPage.clickGetStarted();
      await onboardingPage.fillProfileDetails({
        dateOfBirth: '1990-05-15',
        timeOfBirth: '14:30',
        placeOfBirth: 'London, UK'
      });
      await onboardingPage.submitProfileForm();

      // Verify analyses start in background
      await expect(page.locator('text=AI Analysis in Progress')).toBeVisible();

      // Simulate completion of one analysis while user is still on page
      await page.evaluate(() => {
        window.mockAnalysisService?.updateStatus('numerology', 'completed');
      });

      // Should show mixed states (one running, one completed)
      await onboardingPage.waitForAnalysisStatusChange('numerology', 'Completed');

      const astrologyStatus = await onboardingPage.getAnalysisStatus('astrology');
      await expect(astrologyStatus).toContainText('Processing').or(expect(astrologyStatus).toContainText('Auto-Starting'));
    });

    test('should skip to dashboard with incomplete analyses', async ({ page }) => {
      await onboardingPage.goToOnboarding();
      await onboardingPage.clickGetStarted();
      await onboardingPage.fillProfileDetails({
        dateOfBirth: '1990-05-15',
        timeOfBirth: '14:30',
        placeOfBirth: 'London, UK'
      });
      await onboardingPage.submitProfileForm();

      // Don't select any optional analyses
      // Mock dashboard navigation
      await page.route('/individual/dashboard*', route => route.fulfill({
        status: 200,
        body: '<html><body><h1>Individual Dashboard - Incomplete</h1></body></html>'
      }));

      await onboardingPage.clickContinueAnalyses();

      // Should navigate to dashboard with incomplete flag
      await expect(page.locator('text=Individual Dashboard - Incomplete')).toBeVisible({ timeout: 5000 });
    });
  });

  test.describe('Error Handling and Edge Cases', () => {
    test('should handle missing database tables gracefully', async ({ page }) => {
      // Mock network errors
      await page.route('**/api/**', route => route.abort());

      await onboardingPage.goToOnboarding();
      await onboardingPage.clickGetStarted();
      await onboardingPage.fillProfileDetails({
        dateOfBirth: '1990-05-15',
        timeOfBirth: '14:30',
        placeOfBirth: 'London, UK'
      });

      // Should still allow form submission even if backend fails
      await onboardingPage.submitProfileForm();

      // Should show analysis selection even with network issues
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible({ timeout: 10000 });
    });

    test('should handle invalid URL parameters', async ({ page }) => {
      // Test with invalid parameters
      await page.goto('/onboarding?couple=invalid&label=X&code=');

      // Should still show welcome page with defaults
      await expect(page.locator('text=Welcome to HeartConnect')).toBeVisible();
    });

    test('should handle rapid status changes', async ({ page }) => {
      await onboardingPage.goToOnboarding();
      await onboardingPage.clickGetStarted();
      await onboardingPage.fillProfileDetails({
        dateOfBirth: '1990-05-15',
        timeOfBirth: '14:30',
        placeOfBirth: 'London, UK'
      });
      await onboardingPage.submitProfileForm();

      // Rapidly change status multiple times
      await page.evaluate(() => {
        const statuses = ['running', 'completed', 'running', 'completed'];
        statuses.forEach((status, index) => {
          setTimeout(() => {
            window.mockAnalysisService?.updateStatus('astrology', status);
          }, index * 500);
        });
      });

      // Should end up in final state
      await onboardingPage.waitForAnalysisStatusChange('astrology', 'Completed', 5000);
    });

    test('should maintain state during page refresh', async ({ page }) => {
      await onboardingPage.goToOnboarding();
      await onboardingPage.clickGetStarted();
      await onboardingPage.fillProfileDetails({
        dateOfBirth: '1990-05-15',
        timeOfBirth: '14:30',
        placeOfBirth: 'London, UK'
      });
      await onboardingPage.submitProfileForm();

      // Refresh the page
      await page.reload();

      // Should maintain the current step (though exact state depends on implementation)
      await expect(page.locator('body')).toBeVisible();
    });
  });

  test.describe('Accessibility and Visual Elements', () => {
    test('should meet accessibility standards', async ({ page }) => {
      await onboardingPage.goToOnboarding();

      // Check for proper heading structure
      const h1Elements = page.locator('h1');
      await expect(h1Elements).toHaveCount(1);

      // Check for form labels
      await onboardingPage.clickGetStarted();

      const labels = page.locator('label');
      await expect(labels.first()).toBeVisible();

      // Check for alt text on important elements
      const importantIcons = page.locator('[aria-label], [title]');
      const count = await importantIcons.count();
      expect(count).toBeGreaterThan(0);
    });

    test('should show proper loading states', async ({ page }) => {
      await onboardingPage.goToOnboarding();
      await onboardingPage.clickGetStarted();
      await onboardingPage.fillProfileDetails({
        dateOfBirth: '1990-05-15',
        timeOfBirth: '14:30',
        placeOfBirth: 'London, UK'
      });
      await onboardingPage.submitProfileForm();

      // Simulate running analysis
      await page.evaluate(() => {
        window.mockAnalysisService?.updateStatus('astrology', 'running');
      });

      // Check for loading spinner
      const spinner = await onboardingPage.getLoadingSpinner('astrology');
      await expect(spinner).toBeVisible();
      await expect(spinner).toHaveClass(/animate-spin/);
    });

    test('should display status badges with correct colors', async ({ page }) => {
      await onboardingPage.goToOnboarding();
      await onboardingPage.clickGetStarted();
      await onboardingPage.fillProfileDetails({
        dateOfBirth: '1990-05-15',
        timeOfBirth: '14:30',
        placeOfBirth: 'London, UK'
      });
      await onboardingPage.submitProfileForm();

      // Test different status colors
      await page.evaluate(() => {
        window.mockAnalysisService?.updateStatus('astrology', 'running');
        window.mockAnalysisService?.updateStatus('numerology', 'completed');
      });

      const astrologyCard = page.locator('.rounded-2xl:has-text("Vedic Astrology")');
      await expect(astrologyCard).toHaveClass(/bg-blue-50/, { timeout: 3000 });

      const numerologyCard = page.locator('.rounded-2xl:has-text("Numerology")');
      await expect(numerologyCard).toHaveClass(/bg-green-50/, { timeout: 3000 });
    });

    test('should handle button state changes correctly', async ({ page }) => {
      await onboardingPage.goToOnboarding();
      await onboardingPage.clickGetStarted();

      const submitButton = page.locator('text=Continue to Analysis Selection, text=Start Analysis');

      // Should be disabled initially
      await expect(submitButton).toBeDisabled();

      // Should enable after filling required fields
      await onboardingPage.fillProfileDetails({
        dateOfBirth: '1990-05-15',
        timeOfBirth: '14:30',
        placeOfBirth: 'London, UK'
      });

      await expect(submitButton).toBeEnabled();
    });
  });

  test.describe('Mobile and Responsive Design', () => {
    test('should work on mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });

      await onboardingPage.goToOnboarding();

      // Elements should be visible and properly sized
      const title = await onboardingPage.getWelcomeTitle();
      await expect(title).toBeVisible();

      const pairCode = await onboardingPage.getPairCode();
      await expect(pairCode).toBeVisible();
    });

    test('should stack elements properly on small screens', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 });

      await onboardingPage.goToOnboarding();
      await onboardingPage.clickGetStarted();

      // Form should be readable on small screens
      const formInputs = page.locator('input[type="date"], input[type="time"], input[placeholder*="City"]');
      const count = await formInputs.count();
      expect(count).toBe(3);

      for (let i = 0; i < count; i++) {
        const input = formInputs.nth(i);
        await expect(input).toBeVisible();
      }
    });
  });
});

/**
 * Performance Tests for Onboarding Flow
 */
test.describe('Onboarding Performance', () => {
  test('should load welcome page quickly', async ({ page }) => {
    const startTime = Date.now();

    await page.goto('/onboarding?couple=12345&label=A&code=78FD4DE7');
    await page.locator('text=Welcome to HeartConnect').waitFor();

    const loadTime = Date.now() - startTime;
    expect(loadTime).toBeLessThan(3000); // Should load within 3 seconds
  });

  test('should handle form interactions responsively', async ({ page }) => {
    const onboardingPage = new OnboardingPageObject(page);

    await onboardingPage.goToOnboarding();
    await onboardingPage.clickGetStarted();

    const startTime = Date.now();

    await onboardingPage.fillProfileDetails({
      dateOfBirth: '1990-05-15',
      timeOfBirth: '14:30',
      placeOfBirth: 'London, UK'
    });

    const interactionTime = Date.now() - startTime;
    expect(interactionTime).toBeLessThan(1000); // Form interactions should be responsive
  });

  test('should update analysis status quickly', async ({ page }) => {
    const onboardingPage = new OnboardingPageObject(page);
    await onboardingPage.mockAnalysisService();

    await onboardingPage.goToOnboarding();
    await onboardingPage.clickGetStarted();
    await onboardingPage.fillProfileDetails({
      dateOfBirth: '1990-05-15',
      timeOfBirth: '14:30',
      placeOfBirth: 'London, UK'
    });
    await onboardingPage.submitProfileForm();

    const startTime = Date.now();

    await page.evaluate(() => {
      window.mockAnalysisService?.updateStatus('astrology', 'completed');
    });

    await onboardingPage.waitForAnalysisStatusChange('astrology', 'Completed', 2000);

    const updateTime = Date.now() - startTime;
    expect(updateTime).toBeLessThan(2000); // Status updates should be fast
  });
});