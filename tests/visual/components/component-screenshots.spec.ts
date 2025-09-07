import { test, expect } from '@playwright/test';

/**
 * Component-Level Visual Regression Testing
 * Captures individual components in isolation and various states
 */

test.describe('HeartConnect Component Screenshots', () => {

  test.beforeEach(async ({ page }) => {
    // Disable animations for consistent screenshots
    await page.addInitScript(() => {
      const style = document.createElement('style');
      style.textContent = `
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          animation-delay: -0.01ms !important;
          transition-duration: 0.01ms !important;
          transition-delay: -0.01ms !important;
        }
      `;
      document.head.appendChild(style);
    });

    // Mock consistent timestamp
    await page.addInitScript(() => {
      Date.now = () => 1642243200000; // Fixed timestamp
    });
  });

  // Navigation Components
  test.describe('Navigation Components', () => {
    test('main-navigation-desktop', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const navigation = page.locator('nav').first();
      await expect(navigation).toBeVisible();
      
      await expect(navigation).toHaveScreenshot('main-navigation-desktop.png');
    });

    test('main-navigation-mobile', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const navigation = page.locator('nav').first();
      await expect(navigation).toBeVisible();
      
      // Test mobile menu trigger
      const menuButton = page.locator('[data-testid="mobile-menu-button"]');
      if (await menuButton.isVisible()) {
        await menuButton.click();
        await page.waitForTimeout(500); // Wait for menu animation
      }
      
      await expect(navigation).toHaveScreenshot('main-navigation-mobile.png');
    });

    test('breadcrumb-navigation', async ({ page }) => {
      await page.goto('/dashboard/profile/edit');
      await page.waitForLoadState('networkidle');
      
      const breadcrumb = page.locator('[data-testid="breadcrumb"]');
      if (await breadcrumb.isVisible()) {
        await expect(breadcrumb).toHaveScreenshot('breadcrumb-navigation.png');
      }
    });
  });

  // Form Components
  test.describe('Form Components', () => {
    test('login-form-empty', async ({ page }) => {
      await page.goto('/login');
      await page.waitForLoadState('networkidle');
      
      const form = page.locator('form').first();
      await expect(form).toBeVisible();
      
      await expect(form).toHaveScreenshot('login-form-empty.png');
    });

    test('login-form-filled', async ({ page }) => {
      await page.goto('/login');
      await page.waitForLoadState('networkidle');
      
      const form = page.locator('form').first();
      await expect(form).toBeVisible();
      
      // Fill form
      await page.fill('input[type="email"]', 'test@example.com');
      await page.fill('input[type="password"]', 'password123');
      
      await expect(form).toHaveScreenshot('login-form-filled.png');
    });

    test('login-form-validation-errors', async ({ page }) => {
      await page.goto('/login');
      await page.waitForLoadState('networkidle');
      
      const form = page.locator('form').first();
      await expect(form).toBeVisible();
      
      // Trigger validation errors
      await page.fill('input[type="email"]', 'invalid-email');
      await page.fill('input[type="password"]', '123');
      await page.click('button[type="submit"]');
      
      // Wait for validation messages
      await page.waitForTimeout(1000);
      
      await expect(form).toHaveScreenshot('login-form-validation-errors.png');
    });

    test('registration-form-steps', async ({ page }) => {
      await page.goto('/register');
      await page.waitForLoadState('networkidle');
      
      const form = page.locator('form').first();
      await expect(form).toBeVisible();
      
      // Screenshot of first step
      await expect(form).toHaveScreenshot('registration-form-step-1.png');
      
      // Fill first step and go to next (if multi-step)
      const emailInput = page.locator('input[type="email"]');
      if (await emailInput.isVisible()) {
        await emailInput.fill('test@example.com');
        
        const nextButton = page.locator('button:has-text("Next")');
        if (await nextButton.isVisible()) {
          await nextButton.click();
          await page.waitForTimeout(500);
          
          await expect(form).toHaveScreenshot('registration-form-step-2.png');
        }
      }
    });
  });

  // Dashboard Components
  test.describe('Dashboard Components', () => {
    test.beforeEach(async ({ page }) => {
      // Mock authentication
      await page.goto('/');
      await page.evaluate(() => {
        localStorage.setItem('supabase.auth.token', JSON.stringify({
          access_token: 'mock-token',
          user: { id: 'test-user', email: 'test@example.com' }
        }));
      });
    });

    test('dashboard-stats-cards', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      
      const statsSection = page.locator('[data-testid="dashboard-stats"]');
      if (await statsSection.isVisible()) {
        await expect(statsSection).toHaveScreenshot('dashboard-stats-cards.png');
      }
    });

    test('recent-activity-widget', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      
      const activityWidget = page.locator('[data-testid="recent-activity"]');
      if (await activityWidget.isVisible()) {
        await expect(activityWidget).toHaveScreenshot('recent-activity-widget.png');
      }
    });

    test('compatibility-score-display', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      
      const compatibilityScore = page.locator('[data-testid="compatibility-score"]');
      if (await compatibilityScore.isVisible()) {
        await expect(compatibilityScore).toHaveScreenshot('compatibility-score-display.png');
      }
    });
  });

  // Spiritual Analysis Components
  test.describe('Spiritual Analysis Components', () => {
    test('astrology-chart-component', async ({ page }) => {
      await page.goto('/analysis/astrology');
      await page.waitForLoadState('networkidle');
      
      const astrologyChart = page.locator('[data-testid="astrology-chart"]');
      if (await astrologyChart.isVisible()) {
        await page.waitForTimeout(2000); // Allow chart to render
        await expect(astrologyChart).toHaveScreenshot('astrology-chart-component.png');
      }
    });

    test('palmistry-analysis-viewer', async ({ page }) => {
      await page.goto('/analysis/palmistry');
      await page.waitForLoadState('networkidle');
      
      const palmistryViewer = page.locator('[data-testid="palmistry-viewer"]');
      if (await palmistryViewer.isVisible()) {
        await expect(palmistryViewer).toHaveScreenshot('palmistry-analysis-viewer.png');
      }
    });

    test('numerology-calculator', async ({ page }) => {
      await page.goto('/analysis/numerology');
      await page.waitForLoadState('networkidle');
      
      const numerologyCalc = page.locator('[data-testid="numerology-calculator"]');
      if (await numerologyCalc.isVisible()) {
        await expect(numerologyCalc).toHaveScreenshot('numerology-calculator.png');
      }
    });

    test('handwriting-analysis-uploader', async ({ page }) => {
      await page.goto('/analysis/handwriting');
      await page.waitForLoadState('networkidle');
      
      const uploader = page.locator('[data-testid="handwriting-uploader"]');
      if (await uploader.isVisible()) {
        await expect(uploader).toHaveScreenshot('handwriting-analysis-uploader.png');
      }
    });
  });

  // Modal and Dialog Components
  test.describe('Modal Components', () => {
    test('pair-code-modal', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      
      // Try to trigger pair code modal
      const pairCodeButton = page.locator('[data-testid="create-pair-code"]');
      if (await pairCodeButton.isVisible()) {
        await pairCodeButton.click();
        await page.waitForTimeout(500);
        
        const modal = page.locator('[data-testid="pair-code-modal"]');
        if (await modal.isVisible()) {
          await expect(modal).toHaveScreenshot('pair-code-modal.png');
        }
      }
    });

    test('compatibility-result-modal', async ({ page }) => {
      await page.goto('/compatibility');
      await page.waitForLoadState('networkidle');
      
      // Try to open a compatibility result
      const resultCard = page.locator('[data-testid="compatibility-card"]').first();
      if (await resultCard.isVisible()) {
        await resultCard.click();
        await page.waitForTimeout(500);
        
        const modal = page.locator('[data-testid="compatibility-modal"]');
        if (await modal.isVisible()) {
          await expect(modal).toHaveScreenshot('compatibility-result-modal.png');
        }
      }
    });

    test('confirmation-dialog', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      
      // Trigger a delete action to show confirmation
      const deleteButton = page.locator('[data-testid="delete-button"]').first();
      if (await deleteButton.isVisible()) {
        await deleteButton.click();
        await page.waitForTimeout(500);
        
        const dialog = page.locator('[role="dialog"]');
        if (await dialog.isVisible()) {
          await expect(dialog).toHaveScreenshot('confirmation-dialog.png');
        }
      }
    });
  });

  // AI Chat Components
  test.describe('AI Chat Components', () => {
    test('acharya-chat-interface-empty', async ({ page }) => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');
      
      const chatInterface = page.locator('[data-testid="chat-interface"]');
      if (await chatInterface.isVisible()) {
        await expect(chatInterface).toHaveScreenshot('acharya-chat-interface-empty.png');
      }
    });

    test('acharya-chat-with-messages', async ({ page }) => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');
      
      const chatInput = page.locator('[data-testid="chat-input"]');
      const chatInterface = page.locator('[data-testid="chat-interface"]');
      
      if (await chatInput.isVisible() && await chatInterface.isVisible()) {
        // Send a test message
        await chatInput.fill('What is the meaning of love in spiritual terms?');
        await page.keyboard.press('Enter');
        
        // Wait for response
        await page.waitForTimeout(3000);
        
        await expect(chatInterface).toHaveScreenshot('acharya-chat-with-messages.png');
      }
    });

    test('chat-message-bubble-user', async ({ page }) => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');
      
      const chatInput = page.locator('[data-testid="chat-input"]');
      
      if (await chatInput.isVisible()) {
        await chatInput.fill('Test message from user');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(1000);
        
        const userMessage = page.locator('[data-testid="user-message"]').first();
        if (await userMessage.isVisible()) {
          await expect(userMessage).toHaveScreenshot('chat-message-bubble-user.png');
        }
      }
    });
  });

  // Loading and Empty States
  test.describe('Loading and Empty States', () => {
    test('loading-spinner-component', async ({ page }) => {
      await page.goto('/dashboard');
      
      // Try to capture loading state immediately
      const loadingSpinner = page.locator('[data-testid="loading-spinner"]');
      if (await loadingSpinner.isVisible({ timeout: 2000 })) {
        await expect(loadingSpinner).toHaveScreenshot('loading-spinner-component.png');
      }
    });

    test('empty-state-no-data', async ({ page }) => {
      await page.goto('/compatibility');
      await page.waitForLoadState('networkidle');
      
      const emptyState = page.locator('[data-testid="empty-state"]');
      if (await emptyState.isVisible()) {
        await expect(emptyState).toHaveScreenshot('empty-state-no-data.png');
      }
    });

    test('error-boundary-component', async ({ page }) => {
      // Navigate to a route that might trigger error boundary
      await page.goto('/non-existent-page');
      await page.waitForLoadState('networkidle');
      
      const errorBoundary = page.locator('[data-testid="error-boundary"]');
      if (await errorBoundary.isVisible()) {
        await expect(errorBoundary).toHaveScreenshot('error-boundary-component.png');
      }
    });
  });

  // Interactive Elements
  test.describe('Interactive Elements', () => {
    test('button-states', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const button = page.locator('button').first();
      if (await button.isVisible()) {
        // Normal state
        await expect(button).toHaveScreenshot('button-normal-state.png');
        
        // Hover state
        await button.hover();
        await page.waitForTimeout(200);
        await expect(button).toHaveScreenshot('button-hover-state.png');
        
        // Focus state
        await button.focus();
        await page.waitForTimeout(200);
        await expect(button).toHaveScreenshot('button-focus-state.png');
        
        // Active state (if clickable)
        await button.hover();
        await page.mouse.down();
        await page.waitForTimeout(100);
        await expect(button).toHaveScreenshot('button-active-state.png');
        await page.mouse.up();
      }
    });

    test('form-input-states', async ({ page }) => {
      await page.goto('/login');
      await page.waitForLoadState('networkidle');
      
      const emailInput = page.locator('input[type="email"]');
      if (await emailInput.isVisible()) {
        // Empty state
        await expect(emailInput).toHaveScreenshot('input-empty-state.png');
        
        // Filled state
        await emailInput.fill('test@example.com');
        await expect(emailInput).toHaveScreenshot('input-filled-state.png');
        
        // Focus state
        await emailInput.focus();
        await expect(emailInput).toHaveScreenshot('input-focus-state.png');
      }
    });
  });
});