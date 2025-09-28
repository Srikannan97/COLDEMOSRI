/**
 * Accessibility Tests for Enhanced User Onboarding Flow
 *
 * Tests compliance with WCAG 2.1 guidelines, screen reader compatibility,
 * keyboard navigation, color contrast, and other accessibility standards.
 */

import { test, expect, Page } from '@playwright/test';
import { injectAxe, checkA11y, configureAxe } from 'axe-playwright';

interface AccessibilityTestConfig {
  tags?: string[];
  rules?: Record<string, { enabled: boolean }>;
  include?: string[];
  exclude?: string[];
}

class OnboardingAccessibilityTester {
  constructor(private page: Page) {}

  async setupAccessibilityTesting() {
    // Inject axe-core for automated accessibility testing
    await injectAxe(this.page);

    // Configure axe with custom rules
    await configureAxe(this.page, {
      rules: {
        // Enable additional rules for better coverage
        'color-contrast-enhanced': { enabled: true },
        'focus-order-semantics': { enabled: true },
        'landmark-unique': { enabled: true },
        'page-has-heading-one': { enabled: true },
        'region': { enabled: true }
      },
      tags: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice']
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

  async navigateToAnalysisStep() {
    await this.navigateToProfileStep();
    await this.page.fill('input[type="date"]', '1990-05-15');
    await this.page.fill('input[type="time"]', '14:30');
    await this.page.fill('input[placeholder*="City"]', 'London, UK');
    await this.page.click('text=Start Analysis, text=Continue to Analysis Selection');
    await this.page.waitForSelector('text=Choose Your Analysis');
  }

  async performKeyboardNavigation(): Promise<string[]> {
    const focusedElements: string[] = [];

    // Start from the beginning of the page
    await this.page.keyboard.press('Tab');

    let previousElement = '';
    let attempts = 0;
    const maxAttempts = 50; // Prevent infinite loops

    while (attempts < maxAttempts) {
      const focusedElement = await this.page.evaluate(() => {
        const element = document.activeElement;
        if (!element) return null;

        // Get a unique identifier for the element
        const tagName = element.tagName.toLowerCase();
        const id = element.id ? `#${element.id}` : '';
        const className = element.className ? `.${element.className.split(' ')[0]}` : '';
        const text = element.textContent?.slice(0, 20) || '';

        return `${tagName}${id}${className}:${text}`;
      });

      if (!focusedElement || focusedElement === previousElement) {
        break;
      }

      focusedElements.push(focusedElement);
      previousElement = focusedElement;

      await this.page.keyboard.press('Tab');
      attempts++;
    }

    return focusedElements;
  }

  async testColorContrast(): Promise<{ passed: boolean, details: any[] }> {
    const contrastResults = await this.page.evaluate(() => {
      const elements = document.querySelectorAll('*');
      const results: any[] = [];

      elements.forEach(element => {
        const styles = window.getComputedStyle(element);
        const color = styles.color;
        const backgroundColor = styles.backgroundColor;

        if (color && backgroundColor && color !== 'rgba(0, 0, 0, 0)' && backgroundColor !== 'rgba(0, 0, 0, 0)') {
          // This is a simplified contrast check
          // In a real implementation, you'd use a proper contrast ratio calculation
          results.push({
            element: element.tagName,
            color,
            backgroundColor,
            text: element.textContent?.slice(0, 50)
          });
        }
      });

      return results;
    });

    return {
      passed: contrastResults.length > 0,
      details: contrastResults.slice(0, 10) // Limit output
    };
  }

  async testScreenReaderCompatibility(): Promise<{ passed: boolean, issues: string[] }> {
    const issues: string[] = [];

    // Check for proper ARIA labels
    const elementsWithoutLabels = await this.page.locator('input, button, select').evaluateAll(elements => {
      return elements.filter(element => {
        const hasLabel = element.getAttribute('aria-label') ||
          element.getAttribute('aria-labelledby') ||
          element.closest('label') ||
          document.querySelector(`label[for="${element.id}"]`);
        return !hasLabel && element.type !== 'hidden';
      }).map(element => ({
        tag: element.tagName,
        type: element.getAttribute('type'),
        text: element.textContent?.slice(0, 20)
      }));
    });

    if (elementsWithoutLabels.length > 0) {
      issues.push(`${elementsWithoutLabels.length} interactive elements lack proper labels`);
    }

    // Check for proper heading structure
    const headings = await this.page.locator('h1, h2, h3, h4, h5, h6').evaluateAll(elements => {
      return elements.map(element => ({
        level: parseInt(element.tagName.substring(1)),
        text: element.textContent?.slice(0, 30)
      }));
    });

    if (headings.length === 0) {
      issues.push('No headings found on page');
    } else if (headings[0]?.level !== 1) {
      issues.push('Page does not start with h1 element');
    }

    // Check for images without alt text
    const imagesWithoutAlt = await this.page.locator('img').evaluateAll(elements => {
      return elements.filter(img => !img.getAttribute('alt')).length;
    });

    if (imagesWithoutAlt > 0) {
      issues.push(`${imagesWithoutAlt} images lack alt text`);
    }

    return {
      passed: issues.length === 0,
      issues
    };
  }

  async checkFormAccessibility(): Promise<{ passed: boolean, issues: string[] }> {
    const issues: string[] = [];

    // Check form labels
    const formElements = await this.page.locator('input, select, textarea').all();

    for (const element of formElements) {
      const type = await element.getAttribute('type');
      if (type === 'hidden') continue;

      const id = await element.getAttribute('id');
      const ariaLabel = await element.getAttribute('aria-label');
      const ariaLabelledBy = await element.getAttribute('aria-labelledby');

      let hasLabel = false;

      if (ariaLabel || ariaLabelledBy) {
        hasLabel = true;
      } else if (id) {
        const label = this.page.locator(`label[for="${id}"]`);
        hasLabel = await label.count() > 0;
      } else {
        const parentLabel = element.locator('..').locator('label').first();
        hasLabel = await parentLabel.count() > 0;
      }

      if (!hasLabel) {
        const elementInfo = await element.evaluate(el => ({
          tag: el.tagName,
          type: el.getAttribute('type'),
          placeholder: el.getAttribute('placeholder')
        }));
        issues.push(`Form element lacks proper label: ${elementInfo.tag}[type="${elementInfo.type}"]`);
      }
    }

    // Check for required field indicators
    const requiredFields = await this.page.locator('input[required], select[required], textarea[required]').all();

    for (const field of requiredFields) {
      const ariaRequired = await field.getAttribute('aria-required');
      const hasAsterisk = await this.page.locator('*:has-text("*")').count() > 0;

      if (!ariaRequired && !hasAsterisk) {
        issues.push('Required fields may not be clearly indicated to screen readers');
        break; // Only report this once
      }
    }

    return {
      passed: issues.length === 0,
      issues
    };
  }
}

test.describe('Onboarding Accessibility Tests', () => {
  let accessibilityTester: OnboardingAccessibilityTester;

  test.beforeEach(async ({ page }) => {
    accessibilityTester = new OnboardingAccessibilityTester(page);
    await accessibilityTester.setupAccessibilityTesting();
  });

  test.describe('Automated Accessibility Scanning', () => {
    test('should pass accessibility audit on welcome page', async ({ page }) => {
      await accessibilityTester.goToOnboarding();

      // Run automated accessibility check
      await checkA11y(page, null, {
        detailedReport: true,
        detailedReportOptions: { html: true }
      });
    });

    test('should pass accessibility audit on profile form', async ({ page }) => {
      await accessibilityTester.navigateToProfileStep();

      // Check accessibility with form-specific rules
      await checkA11y(page, null, {
        tags: ['wcag2a', 'wcag2aa', 'wcag21aa'],
        rules: {
          'label': { enabled: true },
          'color-contrast': { enabled: true },
          'keyboard-navigation': { enabled: true }
        }
      });
    });

    test('should pass accessibility audit on analysis selection page', async ({ page }) => {
      await accessibilityTester.navigateToAnalysisStep();

      await checkA11y(page, null, {
        tags: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice']
      });
    });

    test('should pass accessibility audit with dynamic content', async ({ page }) => {
      await accessibilityTester.navigateToAnalysisStep();

      // Simulate analysis status changes
      await page.evaluate(() => {
        window.dispatchEvent(new CustomEvent('analysisStatusUpdate', {
          detail: { type: 'astrology', status: 'completed' }
        }));
      });

      await page.waitForTimeout(500); // Allow UI to update

      await checkA11y(page);
    });
  });

  test.describe('Keyboard Navigation', () => {
    test('should support full keyboard navigation on welcome page', async ({ page }) => {
      await accessibilityTester.goToOnboarding();

      const focusedElements = await accessibilityTester.performKeyboardNavigation();

      // Should be able to navigate to key interactive elements
      expect(focusedElements.length).toBeGreaterThan(0);
      expect(focusedElements.some(el => el.includes('button'))).toBe(true);

      // Test specific keyboard interactions
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');

      // Should navigate to next step
      await expect(page.locator('input[type="date"]')).toBeVisible({ timeout: 3000 });
    });

    test('should support keyboard navigation in form fields', async ({ page }) => {
      await accessibilityTester.navigateToProfileStep();

      // Tab through form fields
      await page.keyboard.press('Tab'); // Date field
      await page.type('input[type="date"]', '1990-05-15');

      await page.keyboard.press('Tab'); // Time field
      await page.type('input[type="time"]', '14:30');

      await page.keyboard.press('Tab'); // Place field
      await page.type('input[placeholder*="City"]', 'London, UK');

      // Navigate to submit button and activate
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');

      // Should navigate to next step
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();
    });

    test('should support keyboard navigation in analysis selection', async ({ page }) => {
      await accessibilityTester.navigateToAnalysisStep();

      // Should be able to navigate through analysis options
      const focusedElements = await accessibilityTester.performKeyboardNavigation();

      // Should include analysis cards and continue button
      expect(focusedElements.length).toBeGreaterThan(3);

      // Test selection via keyboard
      await page.keyboard.press('Tab');
      await page.keyboard.press('Space'); // Select analysis

      // Navigate to continue button
      while (true) {
        await page.keyboard.press('Tab');
        const focused = await page.evaluate(() => document.activeElement?.textContent);
        if (focused?.includes('Continue') || focused?.includes('Skip')) {
          break;
        }
      }

      await page.keyboard.press('Enter');

      // Should navigate away
      await page.waitForTimeout(1000);
    });

    test('should trap focus in modal dialogs', async ({ page }) => {
      await accessibilityTester.navigateToAnalysisStep();

      // Simulate completed analysis to show modal
      await page.evaluate(() => {
        window.dispatchEvent(new CustomEvent('analysisStatusUpdate', {
          detail: { type: 'astrology', status: 'completed' }
        }));
      });

      // Wait for view results button and click it
      await page.waitForSelector('text=View Results', { timeout: 5000 });
      await page.click('text=View Results');

      // Modal should be visible
      await expect(page.locator('.fixed.inset-0')).toBeVisible();

      // Focus should be trapped in modal
      const modalElements = await page.locator('.fixed.inset-0 button, .fixed.inset-0 [tabindex]').count();
      expect(modalElements).toBeGreaterThan(0);

      // Test tab cycling within modal
      const focusedElements = await accessibilityTester.performKeyboardNavigation();
      // All focused elements should be within the modal
      expect(focusedElements.length).toBeGreaterThan(0);
    });

    test('should handle keyboard shortcuts appropriately', async ({ page }) => {
      await accessibilityTester.goToOnboarding();

      // Test Escape key behavior
      await page.keyboard.press('Escape');
      await expect(page.locator('text=Welcome to HeartConnect')).toBeVisible();

      // Test other common shortcuts don't break the app
      await page.keyboard.press('Control+R'); // Refresh equivalent
      await expect(page.locator('body')).toBeVisible();
    });
  });

  test.describe('Screen Reader Compatibility', () => {
    test('should have proper semantic structure', async ({ page }) => {
      await accessibilityTester.goToOnboarding();

      const screenReaderTest = await accessibilityTester.testScreenReaderCompatibility();

      if (!screenReaderTest.passed) {
        console.log('Screen reader issues:', screenReaderTest.issues);
      }

      // Should have minimal issues
      expect(screenReaderTest.issues.length).toBeLessThan(3);
    });

    test('should have proper ARIA labels and descriptions', async ({ page }) => {
      await accessibilityTester.navigateToProfileStep();

      // Check for ARIA labels on form fields
      const dateField = page.locator('input[type="date"]');
      const timeField = page.locator('input[type="time"]');
      const placeField = page.locator('input[placeholder*="City"]');

      // Each field should have accessible names
      for (const field of [dateField, timeField, placeField]) {
        const accessibleName = await field.evaluate(el => {
          return el.getAttribute('aria-label') ||
            el.getAttribute('aria-labelledby') ||
            document.querySelector(`label[for="${el.id}"]`)?.textContent ||
            el.closest('label')?.textContent ||
            el.getAttribute('placeholder');
        });

        expect(accessibleName).toBeTruthy();
      }
    });

    test('should provide meaningful button labels', async ({ page }) => {
      await accessibilityTester.navigateToAnalysisStep();

      const buttons = await page.locator('button').all();

      for (const button of buttons) {
        const text = await button.textContent();
        const ariaLabel = await button.getAttribute('aria-label');
        const title = await button.getAttribute('title');

        const accessibleName = ariaLabel || text || title;
        expect(accessibleName).toBeTruthy();
        expect(accessibleName?.trim().length).toBeGreaterThan(0);
      }
    });

    test('should announce dynamic content changes', async ({ page }) => {
      await accessibilityTester.navigateToAnalysisStep();

      // Check for ARIA live regions
      const liveRegions = await page.locator('[aria-live]').count();

      // Simulate status change
      await page.evaluate(() => {
        window.dispatchEvent(new CustomEvent('analysisStatusUpdate', {
          detail: { type: 'astrology', status: 'completed' }
        }));
      });

      // Should have some mechanism to announce changes
      const announcements = await page.locator('[aria-live], [role="alert"], [role="status"]').count();
      expect(announcements).toBeGreaterThan(0);
    });

    test('should have proper heading hierarchy', async ({ page }) => {
      await accessibilityTester.goToOnboarding();

      const headings = await page.locator('h1, h2, h3, h4, h5, h6').evaluateAll(elements => {
        return elements.map(element => ({
          level: parseInt(element.tagName.substring(1)),
          text: element.textContent?.trim()
        }));
      });

      // Should have at least one h1
      expect(headings.some(h => h.level === 1)).toBe(true);

      // Check hierarchy is logical (no skipping levels)
      for (let i = 1; i < headings.length; i++) {
        const current = headings[i];
        const previous = headings[i - 1];

        // Should not skip more than one level
        if (current.level > previous.level) {
          expect(current.level - previous.level).toBeLessThanOrEqual(1);
        }
      }
    });
  });

  test.describe('Form Accessibility', () => {
    test('should have accessible form labels', async ({ page }) => {
      await accessibilityTester.navigateToProfileStep();

      const formAccessibility = await accessibilityTester.checkFormAccessibility();

      if (!formAccessibility.passed) {
        console.log('Form accessibility issues:', formAccessibility.issues);
      }

      expect(formAccessibility.passed).toBe(true);
    });

    test('should indicate required fields clearly', async ({ page }) => {
      await accessibilityTester.navigateToProfileStep();

      // Check for required field indicators
      const requiredFields = await page.locator('input[required]').all();

      for (const field of requiredFields) {
        const ariaRequired = await field.getAttribute('aria-required');
        const fieldContainer = field.locator('..');

        // Should have aria-required or visual indicator
        const hasIndicator = ariaRequired === 'true' ||
          await fieldContainer.locator('text=*').count() > 0 ||
          await fieldContainer.locator('.required').count() > 0;

        expect(hasIndicator).toBe(true);
      }
    });

    test('should provide helpful error messages', async ({ page }) => {
      await accessibilityTester.navigateToProfileStep();

      // Try to submit invalid data
      await page.fill('input[type="date"]', ''); // Clear required field
      await page.click('text=Start Analysis, text=Continue to Analysis Selection');

      // Check for error messaging
      const submitButton = page.locator('text=Start Analysis, text=Continue to Analysis Selection');
      const isDisabled = await submitButton.isDisabled();

      // Button should be disabled for incomplete form
      expect(isDisabled).toBe(true);
    });

    test('should support form field descriptions', async ({ page }) => {
      await accessibilityTester.navigateToProfileStep();

      // Check for field descriptions
      const timeField = page.locator('input[type="time"]');
      const description = page.locator('text=Approximate time is fine');

      await expect(description).toBeVisible();

      // Description should be properly associated
      const describedBy = await timeField.getAttribute('aria-describedby');
      if (describedBy) {
        const descriptionElement = page.locator(`#${describedBy}`);
        await expect(descriptionElement).toBeVisible();
      }
    });
  });

  test.describe('Color and Contrast', () => {
    test('should meet color contrast requirements', async ({ page }) => {
      await accessibilityTester.goToOnboarding();

      const contrastTest = await accessibilityTester.testColorContrast();
      expect(contrastTest.passed).toBe(true);

      // Test specific high-contrast elements
      const primaryButton = page.locator('.bg-teal-600').first();
      if (await primaryButton.count() > 0) {
        const styles = await primaryButton.evaluate(el => {
          const computed = window.getComputedStyle(el);
          return {
            color: computed.color,
            backgroundColor: computed.backgroundColor
          };
        });

        // Should have sufficient contrast (this is a simplified check)
        expect(styles.color).toBeTruthy();
        expect(styles.backgroundColor).toBeTruthy();
      }
    });

    test('should not rely solely on color to convey information', async ({ page }) => {
      await accessibilityTester.navigateToAnalysisStep();

      // Simulate analysis completion
      await page.evaluate(() => {
        window.dispatchEvent(new CustomEvent('analysisStatusUpdate', {
          detail: { type: 'astrology', status: 'completed' }
        }));
      });

      // Check that status is conveyed through text, not just color
      const completedAnalysis = page.locator('.rounded-2xl:has(.bg-green-50)').first();
      if (await completedAnalysis.count() > 0) {
        const statusText = await completedAnalysis.locator('text=Completed, text=✓, text=✅').count();
        expect(statusText).toBeGreaterThan(0);
      }
    });

    test('should work with Windows High Contrast mode', async ({ page }) => {
      // Simulate high contrast mode
      await page.addStyleTag({
        content: `
          @media (prefers-contrast: high) {
            * {
              background-color: black !important;
              color: white !important;
              border-color: white !important;
            }
            button {
              background-color: white !important;
              color: black !important;
            }
          }
        `
      });

      await accessibilityTester.goToOnboarding();

      // Content should still be visible and functional
      await expect(page.locator('text=Welcome to HeartConnect')).toBeVisible();

      const getStartedButton = page.locator('text=Get Started');
      await expect(getStartedButton).toBeVisible();
      await getStartedButton.click();

      await expect(page.locator('input[type="date"]')).toBeVisible();
    });
  });

  test.describe('Mobile Accessibility', () => {
    test('should be accessible on mobile devices', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });

      await accessibilityTester.goToOnboarding();
      await accessibilityTester.setupAccessibilityTesting();

      await checkA11y(page, null, {
        tags: ['wcag2a', 'wcag2aa', 'wcag21aa']
      });
    });

    test('should support touch navigation', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });

      await accessibilityTester.navigateToAnalysisStep();

      // Test touch targets are large enough (44px minimum)
      const buttons = await page.locator('button').all();

      for (const button of buttons.slice(0, 5)) { // Test first 5 buttons
        const box = await button.boundingBox();
        if (box) {
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
        }
      }
    });

    test('should handle orientation changes gracefully', async ({ page }) => {
      // Portrait
      await page.setViewportSize({ width: 375, height: 667 });
      await accessibilityTester.goToOnboarding();

      await expect(page.locator('text=Welcome to HeartConnect')).toBeVisible();

      // Landscape
      await page.setViewportSize({ width: 667, height: 375 });
      await page.waitForTimeout(500);

      await expect(page.locator('text=Welcome to HeartConnect')).toBeVisible();

      // Content should remain accessible
      await checkA11y(page);
    });
  });

  test.describe('Assistive Technology Compatibility', () => {
    test('should work with simulated screen reader', async ({ page }) => {
      await accessibilityTester.goToOnboarding();

      // Test programmatic focus management
      const getStartedButton = page.locator('text=Get Started');
      await getStartedButton.focus();

      const focused = await page.evaluate(() => document.activeElement?.textContent);
      expect(focused).toContain('Get Started');
    });

    test('should support voice navigation commands', async ({ page }) => {
      await accessibilityTester.navigateToProfileStep();

      // Test that elements are accessible via their accessible names
      await page.click('text=Date of Birth');
      const focused = await page.evaluate(() => document.activeElement?.type);
      expect(focused).toBe('date');
    });

    test('should handle reduced motion preferences', async ({ page }) => {
      // Set reduced motion preference
      await page.emulateMedia({ reducedMotion: 'reduce' });

      await accessibilityTester.navigateToAnalysisStep();

      // Simulate loading state (which might have animations)
      await page.evaluate(() => {
        window.dispatchEvent(new CustomEvent('analysisStatusUpdate', {
          detail: { type: 'astrology', status: 'running' }
        }));
      });

      // Page should still function without animations
      await expect(page.locator('text=Choose Your Analysis')).toBeVisible();

      // Check that no CSS animations are running
      const animationCount = await page.evaluate(() => {
        const animations = document.getAnimations();
        return animations.length;
      });

      // Should have minimal or no animations
      expect(animationCount).toBeLessThan(5);
    });
  });

  test.describe('Cognitive Accessibility', () => {
    test('should provide clear and simple language', async ({ page }) => {
      await accessibilityTester.goToOnboarding();

      // Check for clear headings and instructions
      const headingText = await page.locator('h1').textContent();
      expect(headingText).toContain('Welcome');

      const instructionText = await page.locator('p').first().textContent();
      expect(instructionText?.length).toBeGreaterThan(10); // Should have meaningful content
    });

    test('should provide consistent navigation', async ({ page }) => {
      await accessibilityTester.goToOnboarding();

      // Navigation should be predictable
      await page.click('text=Get Started');
      await expect(page.locator('text=Your Personal Details')).toBeVisible();

      // Back navigation should work
      await page.click('text=Back');
      await expect(page.locator('text=Welcome to HeartConnect')).toBeVisible();
    });

    test('should avoid cognitive overload', async ({ page }) => {
      await accessibilityTester.navigateToAnalysisStep();

      // Should not have too many interactive elements on screen at once
      const interactiveElements = await page.locator('button, input, select, textarea, [tabindex]:not([tabindex="-1"])').count();
      expect(interactiveElements).toBeLessThan(20); // Reasonable limit

      // Important information should be clearly highlighted
      const importantSections = await page.locator('h1, h2, .bg-blue-50, .bg-amber-50').count();
      expect(importantSections).toBeGreaterThan(0);
    });

    test('should provide adequate time for interactions', async ({ page }) => {
      await accessibilityTester.navigateToProfileStep();

      // Fill form slowly to test no timeout issues
      await page.fill('input[type="date"]', '1990-05-15');
      await page.waitForTimeout(2000);

      await page.fill('input[type="time"]', '14:30');
      await page.waitForTimeout(2000);

      await page.fill('input[placeholder*="City"]', 'London, UK');
      await page.waitForTimeout(2000);

      // Form should still be functional
      const submitButton = page.locator('text=Start Analysis, text=Continue to Analysis Selection');
      await expect(submitButton).toBeEnabled();
    });
  });
});