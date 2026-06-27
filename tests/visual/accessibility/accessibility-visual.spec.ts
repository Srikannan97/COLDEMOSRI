import { test, expect } from '@playwright/test';

/**
 * Accessibility Visual Testing Suite
 * Tests color contrast, layout accessibility, and visual indicators
 * for accessibility features across HeartConnect
 */

test.describe('Accessibility Visual Testing', () => {

  test.beforeEach(async ({ page }) => {
    // Disable animations for consistent screenshots
    await page.addInitScript(() => {
      const style = document.createElement('style');
      style.textContent = `
        *, *::before, *::after {
          animation-duration: 0s !important;
          animation-delay: 0s !important;
          transition-duration: 0s !important;
          transition-delay: 0s !important;
        }
      `;
      document.head.appendChild(style);
    });
  });

  // Color Contrast Testing
  test.describe('Color Contrast Validation', () => {
    test('high-contrast-mode-homepage', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark', forcedColors: 'active' });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      await expect(page.locator('main')).toBeVisible();
      await expect(page).toHaveScreenshot('homepage-high-contrast-mode.png', {
        fullPage: true
      });
    });

    test('high-contrast-mode-dashboard', async ({ page }) => {
      // Mock authentication
      await page.goto('/');
      await page.evaluate(() => {
        localStorage.setItem('supabase.auth.token', JSON.stringify({
          access_token: 'mock-token',
          user: { id: 'test-user', email: 'test@example.com' }
        }));
      });

      await page.emulateMedia({ colorScheme: 'dark', forcedColors: 'active' });
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      
      await page.waitForSelector('[data-testid="dashboard-main"]', { timeout: 10000 });
      await expect(page).toHaveScreenshot('dashboard-high-contrast-mode.png', {
        fullPage: true
      });
    });

    test('dark-theme-consistency', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Test various pages in dark mode
      const pages = ['/', '/login', '/register', '/about'];
      
      for (const pagePath of pages) {
        await page.goto(pagePath);
        await page.waitForLoadState('networkidle');
        await expect(page.locator('main')).toBeVisible();
        
        const pageName = pagePath === '/' ? 'homepage' : pagePath.slice(1);
        await expect(page).toHaveScreenshot(`${pageName}-dark-theme.png`, {
          fullPage: true
        });
      }
    });

    test('reduced-motion-preference', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Check for reduced motion compliance
      await expect(page).toHaveScreenshot('homepage-reduced-motion.png', {
        fullPage: true
      });

      // Test interactive elements with reduced motion
      const buttons = page.locator('button').first();
      if (await buttons.isVisible()) {
        await buttons.hover();
        await page.waitForTimeout(300);
        await expect(buttons).toHaveScreenshot('button-hover-reduced-motion.png');
      }
    });
  });

  // Keyboard Navigation Visual Indicators
  test.describe('Keyboard Navigation Focus Indicators', () => {
    test('focus-indicators-navigation', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Test keyboard navigation through main menu
      const focusableElements = await page.locator('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])').all();
      
      for (let i = 0; i < Math.min(focusableElements.length, 10); i++) {
        const element = focusableElements[i];
        await element.focus();
        await page.waitForTimeout(200);
        
        // Capture focus state
        await expect(element).toHaveScreenshot(`focus-indicator-${i + 1}.png`);
      }
    });

    test('form-focus-indicators', async ({ page }) => {
      await page.goto('/login');
      await page.waitForLoadState('networkidle');

      const form = page.locator('form').first();
      const formElements = form.locator('input, button, select, textarea');
      
      const elementCount = await formElements.count();
      for (let i = 0; i < elementCount; i++) {
        const element = formElements.nth(i);
        if (await element.isVisible()) {
          await element.focus();
          await page.waitForTimeout(200);
          
          await expect(element).toHaveScreenshot(`form-focus-${i + 1}.png`);
        }
      }
    });

    test('keyboard-only-navigation', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Navigate using only keyboard
      await page.keyboard.press('Tab'); // First focusable element
      await page.waitForTimeout(200);
      await expect(page).toHaveScreenshot('keyboard-nav-step-1.png');

      await page.keyboard.press('Tab'); // Second focusable element
      await page.waitForTimeout(200);
      await expect(page).toHaveScreenshot('keyboard-nav-step-2.png');

      await page.keyboard.press('Tab'); // Third focusable element
      await page.waitForTimeout(200);
      await expect(page).toHaveScreenshot('keyboard-nav-step-3.png');

      // Test Enter key activation
      await page.keyboard.press('Enter');
      await page.waitForTimeout(500);
      await expect(page).toHaveScreenshot('keyboard-nav-activation.png');
    });
  });

  // Screen Reader Compatibility Visual Tests
  test.describe('Screen Reader Visual Indicators', () => {
    test('aria-labels-visual-context', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // Mock authentication
      await page.evaluate(() => {
        localStorage.setItem('supabase.auth.token', JSON.stringify({
          access_token: 'mock-token',
          user: { id: 'test-user', email: 'test@example.com' }
        }));
      });

      await page.reload();
      await page.waitForLoadState('networkidle');

      // Check elements with aria-labels have proper visual context
      const elementsWithAriaLabel = page.locator('[aria-label]');
      const count = await elementsWithAriaLabel.count();
      
      for (let i = 0; i < Math.min(count, 5); i++) {
        const element = elementsWithAriaLabel.nth(i);
        if (await element.isVisible()) {
          await expect(element).toHaveScreenshot(`aria-labeled-element-${i + 1}.png`);
        }
      }
    });

    test('landmark-regions-visual-structure', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Highlight landmark regions for visual verification
      await page.addStyleTag({
        content: `
          [role="main"], main { outline: 3px solid #007bff !important; }
          [role="navigation"], nav { outline: 3px solid #28a745 !important; }
          [role="banner"], header { outline: 3px solid #dc3545 !important; }
          [role="contentinfo"], footer { outline: 3px solid #ffc107 !important; }
          [role="complementary"], aside { outline: 3px solid #6f42c1 !important; }
        `
      });

      await expect(page).toHaveScreenshot('landmark-regions-highlighted.png', {
        fullPage: true
      });
    });

    test('heading-hierarchy-visual', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Highlight heading hierarchy
      await page.addStyleTag({
        content: `
          h1 { background: #ff6b6b !important; color: white !important; padding: 5px !important; }
          h2 { background: #4ecdc4 !important; color: white !important; padding: 5px !important; }
          h3 { background: #45b7d1 !important; color: white !important; padding: 5px !important; }
          h4 { background: #f7b801 !important; color: white !important; padding: 5px !important; }
          h5 { background: #5f27cd !important; color: white !important; padding: 5px !important; }
          h6 { background: #2d3436 !important; color: white !important; padding: 5px !important; }
        `
      });

      await expect(page).toHaveScreenshot('heading-hierarchy-visual.png', {
        fullPage: true
      });
    });
  });

  // Form Accessibility Visual Testing
  test.describe('Form Accessibility Visual Testing', () => {
    test('form-error-states-accessibility', async ({ page }) => {
      await page.goto('/register');
      await page.waitForLoadState('networkidle');

      const form = page.locator('form').first();
      
      // Trigger validation errors
      const submitButton = form.locator('button[type="submit"]');
      await submitButton.click();
      await page.waitForTimeout(500);

      // Check error states are visually accessible
      await expect(form).toHaveScreenshot('form-errors-accessibility.png');

      // Check individual field error states
      const emailInput = form.locator('input[type="email"]');
      if (await emailInput.isVisible()) {
        await emailInput.fill('invalid-email');
        await emailInput.blur();
        await page.waitForTimeout(300);

        // Check if error is properly associated with input
        const inputWithError = emailInput.locator('..');
        await expect(inputWithError).toHaveScreenshot('email-error-accessibility.png');
      }
    });

    test('form-help-text-visual-association', async ({ page }) => {
      await page.goto('/profile');
      await page.waitForLoadState('networkidle');

      // Look for form fields with help text
      const fieldsWithHelp = page.locator('input[aria-describedby], select[aria-describedby], textarea[aria-describedby]');
      const count = await fieldsWithHelp.count();

      for (let i = 0; i < Math.min(count, 3); i++) {
        const field = fieldsWithHelp.nth(i);
        if (await field.isVisible()) {
          await field.focus();
          await page.waitForTimeout(200);
          
          // Capture field with its help text
          const fieldContainer = field.locator('..');
          await expect(fieldContainer).toHaveScreenshot(`field-help-text-${i + 1}.png`);
        }
      }
    });

    test('required-field-indicators', async ({ page }) => {
      await page.goto('/register');
      await page.waitForLoadState('networkidle');

      const form = page.locator('form').first();
      
      // Check required field visual indicators
      const requiredFields = form.locator('input[required], select[required], textarea[required]');
      const count = await requiredFields.count();

      for (let i = 0; i < Math.min(count, 5); i++) {
        const field = requiredFields.nth(i);
        if (await field.isVisible()) {
          const fieldContainer = field.locator('..');
          await expect(fieldContainer).toHaveScreenshot(`required-field-${i + 1}.png`);
        }
      }
    });
  });

  // Interactive Elements Accessibility
  test.describe('Interactive Elements Accessibility', () => {
    test('button-states-accessibility', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      const button = page.locator('button').first();
      if (await button.isVisible()) {
        // Normal state
        await expect(button).toHaveScreenshot('button-normal-accessible.png');

        // Focus state
        await button.focus();
        await page.waitForTimeout(200);
        await expect(button).toHaveScreenshot('button-focus-accessible.png');

        // Hover + Focus state
        await button.hover();
        await page.waitForTimeout(200);
        await expect(button).toHaveScreenshot('button-hover-focus-accessible.png');

        // Disabled state (if applicable)
        await page.evaluate((btn) => {
          if (btn) btn.disabled = true;
        }, await button.elementHandle());
        await expect(button).toHaveScreenshot('button-disabled-accessible.png');
      }
    });

    test('link-states-accessibility', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      const link = page.locator('a').first();
      if (await link.isVisible()) {
        // Normal state
        await expect(link).toHaveScreenshot('link-normal-accessible.png');

        // Focus state
        await link.focus();
        await page.waitForTimeout(200);
        await expect(link).toHaveScreenshot('link-focus-accessible.png');

        // Hover + Focus state
        await link.hover();
        await page.waitForTimeout(200);
        await expect(link).toHaveScreenshot('link-hover-focus-accessible.png');
      }
    });

    test('modal-accessibility-visual', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // Try to open a modal
      const modalTrigger = page.locator('[data-testid="create-pair-code"], button:has-text("Create")').first();
      
      if (await modalTrigger.isVisible()) {
        await modalTrigger.click();
        await page.waitForTimeout(500);

        const modal = page.locator('[role="dialog"], [data-testid*="modal"]').first();
        
        if (await modal.isVisible()) {
          // Check modal accessibility features visually
          await expect(modal).toHaveScreenshot('modal-accessibility.png');

          // Check focus trap - first focusable element should be focused
          await page.keyboard.press('Tab');
          await page.waitForTimeout(200);
          await expect(modal).toHaveScreenshot('modal-focus-first-element.png');

          // Check modal backdrop
          const backdrop = page.locator('.modal-backdrop, [role="dialog"] ~ *');
          if (await backdrop.first().isVisible()) {
            await expect(page).toHaveScreenshot('modal-with-backdrop.png');
          }
        }
      }
    });
  });

  // Color-Only Information Testing
  test.describe('Color-Only Information Testing', () => {
    test('compatibility-scores-without-color', async ({ page }) => {
      await page.goto('/compatibility');
      await page.waitForLoadState('networkidle');

      // Apply grayscale filter to test color-independent information
      await page.addStyleTag({
        content: `
          * {
            filter: grayscale(100%) !important;
          }
        `
      });

      await page.waitForTimeout(1000);
      await expect(page).toHaveScreenshot('compatibility-scores-grayscale.png', {
        fullPage: true
      });
    });

    test('status-indicators-without-color', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // Apply grayscale filter
      await page.addStyleTag({
        content: `
          * {
            filter: grayscale(100%) !important;
          }
        `
      });

      await page.waitForTimeout(1000);
      await expect(page).toHaveScreenshot('status-indicators-grayscale.png', {
        fullPage: true
      });
    });

    test('form-validation-without-color', async ({ page }) => {
      await page.goto('/register');
      await page.waitForLoadState('networkidle');

      const form = page.locator('form').first();
      
      // Trigger validation errors
      const submitButton = form.locator('button[type="submit"]');
      await submitButton.click();
      await page.waitForTimeout(500);

      // Apply grayscale filter
      await page.addStyleTag({
        content: `
          * {
            filter: grayscale(100%) !important;
          }
        `
      });

      await expect(form).toHaveScreenshot('form-validation-grayscale.png');
    });
  });

  // Text Scaling and Zoom Testing
  test.describe('Text Scaling and Zoom Testing', () => {
    test('page-at-200-percent-zoom', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Zoom to 200%
      await page.evaluate(() => {
        document.body.style.zoom = '2';
      });

      await page.waitForTimeout(500);
      await expect(page).toHaveScreenshot('homepage-200-percent-zoom.png', {
        fullPage: true
      });
    });

    test('large-text-mode', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Increase all text sizes
      await page.addStyleTag({
        content: `
          * {
            font-size: 1.5em !important;
            line-height: 1.6 !important;
          }
        `
      });

      await page.waitForTimeout(500);
      await expect(page).toHaveScreenshot('homepage-large-text.png', {
        fullPage: true
      });
    });

    test('form-with-large-text', async ({ page }) => {
      await page.goto('/login');
      await page.waitForLoadState('networkidle');

      // Increase text sizes for form elements
      await page.addStyleTag({
        content: `
          input, button, label, select, textarea {
            font-size: 1.5em !important;
            padding: 1em !important;
          }
        `
      });

      const form = page.locator('form').first();
      await page.waitForTimeout(500);
      await expect(form).toHaveScreenshot('form-large-text.png');
    });
  });

  // Mobile Accessibility Testing
  test.describe('Mobile Accessibility Testing', () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
    });

    test('mobile-touch-targets', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Highlight touch targets to verify 44px minimum size
      await page.addStyleTag({
        content: `
          button, a, input[type="button"], input[type="submit"], 
          [role="button"], [tabindex]:not([tabindex="-1"]) {
            outline: 2px solid red !important;
            min-width: 44px !important;
            min-height: 44px !important;
          }
        `
      });

      await expect(page).toHaveScreenshot('mobile-touch-targets.png', {
        fullPage: true
      });
    });

    test('mobile-form-accessibility', async ({ page }) => {
      await page.goto('/register');
      await page.waitForLoadState('networkidle');

      const form = page.locator('form').first();
      await expect(form).toHaveScreenshot('mobile-form-accessibility.png');

      // Test form field focus on mobile
      const firstInput = form.locator('input').first();
      if (await firstInput.isVisible()) {
        await firstInput.tap();
        await page.waitForTimeout(500);
        await expect(page).toHaveScreenshot('mobile-form-focused.png');
      }
    });

    test('mobile-navigation-accessibility', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Test mobile menu
      const mobileMenuButton = page.locator('[data-testid="mobile-menu"], .mobile-menu-button, button[aria-label*="menu"]');
      
      if (await mobileMenuButton.first().isVisible()) {
        await mobileMenuButton.first().tap();
        await page.waitForTimeout(500);
        await expect(page).toHaveScreenshot('mobile-menu-open.png');
      }
    });
  });
});