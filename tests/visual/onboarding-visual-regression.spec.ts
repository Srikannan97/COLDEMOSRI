import { test, expect, Page } from '@playwright/test';

/**
 * Visual Regression Tests for Enhanced User Onboarding Flow
 *
 * Tests visual elements, status badges, loading states, and UI components
 * to ensure consistent visual appearance across different browsers and states.
 */

interface VisualTestConfig {
  threshold: number;
  maxDiffPixels?: number;
  animations?: 'allow' | 'disabled';
  mode?: 'light' | 'dark';
}

class OnboardingVisualTester {
  constructor(private page: Page) {}

  async setupPage() {
    // Disable animations for consistent screenshots
    await this.page.addStyleTag({
      content: `
        *, *::before, *::after {
          animation-duration: 0s !important;
          animation-delay: 0s !important;
          transition-duration: 0s !important;
          transition-delay: 0s !important;
        }
      `
    });

    // Mock AI analysis simulation for consistent states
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

  async fillProfileForm() {
    await this.page.fill('input[type="date"]', '1990-05-15');
    await this.page.fill('input[type="time"]', '14:30');
    await this.page.fill('input[placeholder*="City"]', 'London, UK');
  }

  async navigateToAnalysisStep() {
    await this.navigateToProfileStep();
    await this.fillProfileForm();
    await this.page.click('text=Start Analysis, text=Continue to Analysis Selection');
    await this.page.waitForSelector('text=Choose Your Analysis');
  }

  async simulateAnalysisStatus(type: string, status: string) {
    await this.page.evaluate(({ analysisType, statusValue }) => {
      window.mockAnalysisService?.updateStatus(analysisType, statusValue);
    }, { analysisType: type, statusValue: status });
    await this.page.waitForTimeout(500); // Allow UI to update
  }
}

test.describe('Onboarding Visual Regression Tests', () => {
  let visualTester: OnboardingVisualTester;

  test.beforeEach(async ({ page }) => {
    visualTester = new OnboardingVisualTester(page);
    await visualTester.setupPage();
  });

  const defaultVisualConfig: VisualTestConfig = {
    threshold: 0.3,
    maxDiffPixels: 100
  };

  test.describe('Welcome Page Visual Tests', () => {
    test('should match welcome page layout', async ({ page }) => {
      await visualTester.goToOnboarding();

      // Wait for content to load
      await page.waitForSelector('text=Welcome to HeartConnect');

      // Take screenshot of welcome page
      await expect(page).toHaveScreenshot('welcome-page.png', {
        threshold: defaultVisualConfig.threshold,
        maxDiffPixels: defaultVisualConfig.maxDiffPixels
      });
    });

    test('should match pair code display for Partner A', async ({ page }) => {
      await visualTester.goToOnboarding({ label: 'A' });

      const pairCodeSection = page.locator('text=78FD4DE7').locator('..');
      await expect(pairCodeSection).toHaveScreenshot('pair-code-display.png', {
        threshold: defaultVisualConfig.threshold
      });
    });

    test('should match welcome page without pair code for Partner B', async ({ page }) => {
      await visualTester.goToOnboarding({ label: 'B' });

      await expect(page).toHaveScreenshot('welcome-page-partner-b.png', {
        threshold: defaultVisualConfig.threshold
      });
    });

    test('should match copy button states', async ({ page }) => {
      await visualTester.goToOnboarding();

      const copyButton = page.locator('[title="Copy pair code"]');

      // Normal state
      await expect(copyButton).toHaveScreenshot('copy-button-normal.png');

      // Mock clipboard and click
      await page.evaluate(() => {
        navigator.clipboard = {
          writeText: async (text: string) => Promise.resolve()
        } as any;
      });

      await copyButton.click();
      await page.waitForTimeout(100);

      // Copied state
      await expect(copyButton).toHaveScreenshot('copy-button-copied.png');
    });

    test('should match next steps section', async ({ page }) => {
      await visualTester.goToOnboarding();

      const nextStepsSection = page.locator('text=What\'s Next?').locator('..');
      await expect(nextStepsSection).toHaveScreenshot('next-steps-section.png', {
        threshold: defaultVisualConfig.threshold
      });
    });
  });

  test.describe('Profile Form Visual Tests', () => {
    test.beforeEach(async ({ page }) => {
      await visualTester.navigateToProfileStep();
    });

    test('should match profile form layout', async ({ page }) => {
      await expect(page).toHaveScreenshot('profile-form.png', {
        threshold: defaultVisualConfig.threshold,
        maxDiffPixels: defaultVisualConfig.maxDiffPixels
      });
    });

    test('should match form field states', async ({ page }) => {
      // Empty form
      const formContainer = page.locator('form');
      await expect(formContainer).toHaveScreenshot('profile-form-empty.png');

      // Partially filled
      await page.fill('input[type="date"]', '1990-05-15');
      await expect(formContainer).toHaveScreenshot('profile-form-partial.png');

      // Fully filled
      await page.fill('input[type="time"]', '14:30');
      await page.fill('input[placeholder*="City"]', 'London, UK');
      await expect(formContainer).toHaveScreenshot('profile-form-filled.png');
    });

    test('should match form validation states', async ({ page }) => {
      const submitButton = page.locator('text=Start Analysis, text=Continue to Analysis Selection');

      // Disabled state
      await expect(submitButton).toHaveScreenshot('submit-button-disabled.png');

      // Fill form to enable
      await visualTester.fillProfileForm();
      await expect(submitButton).toHaveScreenshot('submit-button-enabled.png');
    });

    test('should match information callout box', async ({ page }) => {
      const infoBox = page.locator('.bg-amber-50, .bg-blue-50').first();
      await expect(infoBox).toHaveScreenshot('profile-info-box.png', {
        threshold: defaultVisualConfig.threshold
      });
    });
  });

  test.describe('Analysis Selection Visual Tests', () => {
    test.beforeEach(async ({ page }) => {
      await visualTester.navigateToAnalysisStep();
    });

    test('should match analysis selection layout', async ({ page }) => {
      await expect(page).toHaveScreenshot('analysis-selection.png', {
        threshold: defaultVisualConfig.threshold,
        maxDiffPixels: 200
      });
    });

    test('should match analysis cards in available state', async ({ page }) => {
      const analysisGrid = page.locator('.grid:has(.rounded-2xl)').first();
      await expect(analysisGrid).toHaveScreenshot('analysis-cards-available.png', {
        threshold: defaultVisualConfig.threshold
      });
    });

    test('should match individual analysis card', async ({ page }) => {
      const astrologyCard = page.locator('.rounded-2xl:has-text("Vedic Astrology")').first();
      await expect(astrologyCard).toHaveScreenshot('astrology-card.png', {
        threshold: defaultVisualConfig.threshold
      });
    });

    test('should match optional analysis selection', async ({ page }) => {
      // Click palmistry card
      const palmistryCard = page.locator('.rounded-2xl:has-text("Palm Reading")');
      await palmistryCard.click();
      await page.waitForTimeout(200);

      await expect(palmistryCard).toHaveScreenshot('palmistry-card-selected.png', {
        threshold: defaultVisualConfig.threshold
      });
    });

    test('should match status information box', async ({ page }) => {
      const statusBox = page.locator('.bg-blue-50.border.border-blue-200').first();
      await expect(statusBox).toHaveScreenshot('analysis-status-info.png', {
        threshold: defaultVisualConfig.threshold
      });
    });
  });

  test.describe('Status Badge Visual Tests', () => {
    test.beforeEach(async ({ page }) => {
      await visualTester.navigateToAnalysisStep();
    });

    test('should match auto-starting status badges', async ({ page }) => {
      const statusBadge = page.locator('.text-xs.px-2.py-1.rounded-full:has-text("Auto-Starting")').first();
      await expect(statusBadge).toHaveScreenshot('status-badge-auto-starting.png');
    });

    test('should match running status badges', async ({ page }) => {
      await visualTester.simulateAnalysisStatus('astrology', 'running');

      const runningBadge = page.locator('.text-xs.px-2.py-1.rounded-full:has-text("AI Processing")').first();
      await expect(runningBadge).toHaveScreenshot('status-badge-running.png');
    });

    test('should match completed status badges', async ({ page }) => {
      await visualTester.simulateAnalysisStatus('astrology', 'completed');

      const completedBadge = page.locator('.text-xs.px-2.py-1.rounded-full:has-text("Completed")').first();
      await expect(completedBadge).toHaveScreenshot('status-badge-completed.png');
    });

    test('should match view results button', async ({ page }) => {
      await visualTester.simulateAnalysisStatus('astrology', 'completed');

      const viewResultsButton = page.locator('text=View Results').first();
      await expect(viewResultsButton).toHaveScreenshot('view-results-button.png');
    });

    test('should match failed status appearance', async ({ page }) => {
      await visualTester.simulateAnalysisStatus('numerology', 'failed');

      const failedCard = page.locator('.rounded-2xl:has-text("Numerology")');
      await expect(failedCard).toHaveScreenshot('analysis-card-failed.png', {
        threshold: defaultVisualConfig.threshold
      });
    });
  });

  test.describe('Loading State Visual Tests', () => {
    test.beforeEach(async ({ page }) => {
      await visualTester.navigateToAnalysisStep();
    });

    test('should match loading spinner animation', async ({ page }) => {
      await visualTester.simulateAnalysisStatus('astrology', 'running');

      const loadingSpinner = page.locator('.animate-spin').first();
      await expect(loadingSpinner).toHaveScreenshot('loading-spinner.png');
    });

    test('should match analysis card during processing', async ({ page }) => {
      await visualTester.simulateAnalysisStatus('astrology', 'running');

      const processingCard = page.locator('.rounded-2xl:has(.animate-spin)').first();
      await expect(processingCard).toHaveScreenshot('analysis-card-processing.png', {
        threshold: defaultVisualConfig.threshold
      });
    });

    test('should match mixed status states', async ({ page }) => {
      // Set different statuses for different analyses
      await visualTester.simulateAnalysisStatus('astrology', 'running');
      await visualTester.simulateAnalysisStatus('numerology', 'completed');

      const analysisGrid = page.locator('.grid:has(.rounded-2xl)').first();
      await expect(analysisGrid).toHaveScreenshot('analysis-mixed-states.png', {
        threshold: defaultVisualConfig.threshold
      });
    });

    test('should match progress information banner', async ({ page }) => {
      await visualTester.simulateAnalysisStatus('astrology', 'running');

      const progressBanner = page.locator('.bg-amber-50:has-text("AI Analysis in Progress")').first();
      await expect(progressBanner).toHaveScreenshot('progress-info-banner.png', {
        threshold: defaultVisualConfig.threshold
      });
    });
  });

  test.describe('Button State Visual Tests', () => {
    test('should match continue button states in analysis selection', async ({ page }) => {
      await visualTester.navigateToAnalysisStep();

      // Default state (skip to dashboard)
      const continueButton = page.locator('text=Skip to Dashboard, text=Continue with').first();
      await expect(continueButton).toHaveScreenshot('continue-button-skip.png');

      // Select personality assessment
      await page.click('.rounded-2xl:has-text("Personality Assessment")');
      await page.waitForTimeout(200);

      await expect(continueButton).toHaveScreenshot('continue-button-personality.png');

      // Select palmistry
      await page.click('.rounded-2xl:has-text("Palm Reading")');
      await page.waitForTimeout(200);

      await expect(continueButton).toHaveScreenshot('continue-button-palmistry.png');
    });

    test('should match button hover states', async ({ page }) => {
      await visualTester.goToOnboarding();

      const getStartedButton = page.locator('text=Get Started');

      // Normal state
      await expect(getStartedButton).toHaveScreenshot('button-normal-state.png');

      // Hover state
      await getStartedButton.hover();
      await expect(getStartedButton).toHaveScreenshot('button-hover-state.png');
    });
  });

  test.describe('Results Modal Visual Tests', () => {
    test.beforeEach(async ({ page }) => {
      await visualTester.navigateToAnalysisStep();
      await visualTester.simulateAnalysisStatus('astrology', 'completed');
    });

    test('should match results modal appearance', async ({ page }) => {
      await page.click('text=View Results');
      await page.waitForSelector('.fixed.inset-0.bg-black.bg-opacity-50');

      const modal = page.locator('.fixed.inset-0.bg-black.bg-opacity-50');
      await expect(modal).toHaveScreenshot('results-modal.png', {
        threshold: defaultVisualConfig.threshold,
        maxDiffPixels: 200
      });
    });

    test('should match modal header', async ({ page }) => {
      await page.click('text=View Results');

      const modalHeader = page.locator('.p-6.border-b.border-gray-200').first();
      await expect(modalHeader).toHaveScreenshot('modal-header.png', {
        threshold: defaultVisualConfig.threshold
      });
    });

    test('should match modal action buttons', async ({ page }) => {
      await page.click('text=View Results');

      const actionButtons = page.locator('.p-6.border-t.border-gray-200').first();
      await expect(actionButtons).toHaveScreenshot('modal-action-buttons.png', {
        threshold: defaultVisualConfig.threshold
      });
    });

    test('should match loading state in modal', async ({ page }) => {
      await page.click('text=View Results');

      // Look for loading indicator in modal
      const modalContent = page.locator('.p-6.overflow-y-auto').first();
      await expect(modalContent).toHaveScreenshot('modal-loading-content.png', {
        threshold: defaultVisualConfig.threshold
      });
    });
  });

  test.describe('Responsive Design Visual Tests', () => {
    test('should match mobile viewport layout', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });

      await visualTester.goToOnboarding();
      await expect(page).toHaveScreenshot('mobile-welcome-page.png', {
        threshold: defaultVisualConfig.threshold,
        fullPage: true
      });
    });

    test('should match tablet viewport layout', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });

      await visualTester.navigateToAnalysisStep();
      await expect(page).toHaveScreenshot('tablet-analysis-selection.png', {
        threshold: defaultVisualConfig.threshold,
        fullPage: true
      });
    });

    test('should match mobile profile form', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 });

      await visualTester.navigateToProfileStep();
      await expect(page).toHaveScreenshot('mobile-profile-form.png', {
        threshold: defaultVisualConfig.threshold,
        fullPage: true
      });
    });

    test('should match analysis cards on narrow screens', async ({ page }) => {
      await page.setViewportSize({ width: 480, height: 800 });

      await visualTester.navigateToAnalysisStep();

      const analysisGrid = page.locator('.grid:has(.rounded-2xl)').first();
      await expect(analysisGrid).toHaveScreenshot('narrow-analysis-cards.png', {
        threshold: defaultVisualConfig.threshold
      });
    });
  });

  test.describe('Color Scheme Visual Tests', () => {
    test('should match status color coding', async ({ page }) => {
      await visualTester.navigateToAnalysisStep();

      // Set different statuses to test color schemes
      await visualTester.simulateAnalysisStatus('astrology', 'running');
      await visualTester.simulateAnalysisStatus('numerology', 'completed');
      await visualTester.simulateAnalysisStatus('palmistry', 'failed');

      const analysisGrid = page.locator('.grid:has(.rounded-2xl)').first();
      await expect(analysisGrid).toHaveScreenshot('status-color-coding.png', {
        threshold: defaultVisualConfig.threshold
      });
    });

    test('should match theme consistency', async ({ page }) => {
      await visualTester.goToOnboarding();

      // Test primary color consistency
      const primaryElements = page.locator('.bg-teal-600, .text-teal-600, .border-teal-500');
      const count = await primaryElements.count();

      for (let i = 0; i < Math.min(count, 3); i++) {
        await expect(primaryElements.nth(i)).toHaveScreenshot(`primary-color-element-${i}.png`);
      }
    });

    test('should match gradient backgrounds', async ({ page }) => {
      await visualTester.goToOnboarding();

      const gradientBg = page.locator('.bg-gradient-to-br').first();
      await expect(gradientBg).toHaveScreenshot('gradient-background.png', {
        threshold: defaultVisualConfig.threshold,
        fullPage: true
      });
    });
  });

  test.describe('Icon and Visual Element Tests', () => {
    test('should match analysis type icons', async ({ page }) => {
      await visualTester.navigateToAnalysisStep();

      // Test individual analysis icons
      const icons = ['Star', 'Moon', 'Eye', 'Brain'];
      for (const iconName of icons) {
        const iconElement = page.locator(`[data-lucide="${iconName.toLowerCase()}"], .lucide-${iconName.toLowerCase()}`).first();
        if (await iconElement.count() > 0) {
          await expect(iconElement).toHaveScreenshot(`${iconName.toLowerCase()}-icon.png`);
        }
      }
    });

    test('should match heart logo consistency', async ({ page }) => {
      await visualTester.goToOnboarding();

      const heartIcon = page.locator('.w-20.h-20.bg-teal-600.rounded-full').first();
      await expect(heartIcon).toHaveScreenshot('heart-logo.png');
    });

    test('should match loading spinner consistency', async ({ page }) => {
      await visualTester.navigateToAnalysisStep();
      await visualTester.simulateAnalysisStatus('astrology', 'running');

      const spinner = page.locator('.animate-spin').first();
      await expect(spinner).toHaveScreenshot('spinner-consistency.png');
    });
  });

  test.describe('Cross-Browser Visual Tests', () => {
    test('should render consistently across browsers', async ({ page, browserName }) => {
      await visualTester.goToOnboarding();

      await expect(page).toHaveScreenshot(`welcome-page-${browserName}.png`, {
        threshold: defaultVisualConfig.threshold,
        maxDiffPixels: 150
      });
    });

    test('should handle font rendering differences', async ({ page, browserName }) => {
      await visualTester.navigateToProfileStep();

      const formLabels = page.locator('label');
      await expect(formLabels.first()).toHaveScreenshot(`form-label-${browserName}.png`);
    });

    test('should maintain button appearance', async ({ page, browserName }) => {
      await visualTester.goToOnboarding();

      const getStartedButton = page.locator('text=Get Started');
      await expect(getStartedButton).toHaveScreenshot(`button-${browserName}.png`);
    });
  });
});

/**
 * Performance Visual Tests
 * Test visual elements under different performance conditions
 */
test.describe('Performance Visual Tests', () => {
  test('should maintain visual integrity during slow loading', async ({ page }) => {
    // Throttle network to simulate slow loading
    await page.route('**/*', async route => {
      await new Promise(resolve => setTimeout(resolve, 100));
      await route.continue();
    });

    const visualTester = new OnboardingVisualTester(page);
    await visualTester.setupPage();
    await visualTester.goToOnboarding();

    await expect(page).toHaveScreenshot('slow-loading-welcome.png', {
      threshold: 0.5,
      maxDiffPixels: 300
    });
  });

  test('should handle rapid status changes visually', async ({ page }) => {
    const visualTester = new OnboardingVisualTester(page);
    await visualTester.setupPage();
    await visualTester.navigateToAnalysisStep();

    // Rapidly change status
    const statuses = ['running', 'completed', 'running', 'completed'];
    for (const status of statuses) {
      await visualTester.simulateAnalysisStatus('astrology', status);
      await page.waitForTimeout(100);
    }

    const astrologyCard = page.locator('.rounded-2xl:has-text("Vedic Astrology")').first();
    await expect(astrologyCard).toHaveScreenshot('rapid-status-changes.png', {
      threshold: 0.5
    });
  });
});