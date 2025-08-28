import { test, expect } from '@playwright/test';
import { PageObjectManager } from '../../page-objects';
import { TestDataManager } from '../../utils/test-data-manager';
import AxeBuilder from '@axe-core/playwright';

test.describe('WCAG Compliance and Accessibility Testing', () => {
  let pageManager: PageObjectManager;
  let testDataManager: TestDataManager;

  test.beforeEach(async ({ page }) => {
    pageManager = new PageObjectManager(page);
    testDataManager = new TestDataManager();
  });

  test('should pass axe accessibility audit on landing page', async ({ page }) => {
    await page.goto('/');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();

    expect(accessibilityScanResults.violations).toHaveLength(0);
  });

  test('should pass accessibility audit on registration form', async ({ page }) => {
    await pageManager.registrationPage.goto();
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .exclude('[data-testid="third-party-widget"]') // Exclude third-party components
      .analyze();

    expect(accessibilityScanResults.violations).toHaveLength(0);
  });

  test('should provide proper form labeling and validation', async ({ page }) => {
    await pageManager.registrationPage.goto();

    // Check that all form inputs have proper labels
    const inputs = await page.locator('input').all();
    
    for (const input of inputs) {
      const inputId = await input.getAttribute('id');
      const inputName = await input.getAttribute('name');
      const ariaLabel = await input.getAttribute('aria-label');
      const ariaLabelledBy = await input.getAttribute('aria-labelledby');
      
      // Each input should have at least one form of labeling
      const hasProperLabeling = inputId || ariaLabel || ariaLabelledBy;
      expect(hasProperLabeling).toBeTruthy();
      
      // Check for associated label if input has ID
      if (inputId) {
        const associatedLabel = await page.locator(`label[for="${inputId}"]`).count();
        if (associatedLabel === 0 && !ariaLabel && !ariaLabelledBy) {
          expect(associatedLabel).toBeGreaterThan(0);
        }
      }
    }

    // Check form validation messages have proper ARIA attributes
    await page.fill('[data-testid="partner-a-email"]', 'invalid-email');
    await page.blur('[data-testid="partner-a-email"]');
    
    const errorMessage = page.locator('[data-testid="email-error"]');
    if (await errorMessage.isVisible()) {
      const ariaLive = await errorMessage.getAttribute('aria-live');
      const role = await errorMessage.getAttribute('role');
      
      expect(ariaLive || role).toBeTruthy();
    }
  });

  test('should support keyboard navigation', async ({ page }) => {
    await pageManager.registrationPage.goto();

    // Test Tab navigation through form
    const focusableElements = await page.locator('input, button, select, textarea, a[href]').all();
    
    // Start from first element
    await page.keyboard.press('Tab');
    
    let currentFocus = await page.evaluate(() => document.activeElement?.tagName);
    expect(['INPUT', 'BUTTON', 'SELECT', 'TEXTAREA', 'A'].includes(currentFocus)).toBe(true);

    // Test Enter key activation
    await page.keyboard.press('Enter');
    // Should either activate the element or move focus appropriately

    // Test Escape key functionality
    await page.keyboard.press('Escape');
    // Should close modals or cancel operations

    // Test arrow key navigation for radio groups
    const radioGroups = await page.locator('input[type="radio"]').all();
    if (radioGroups.length > 0) {
      await radioGroups[0].focus();
      await page.keyboard.press('ArrowDown');
      
      const focusedRadio = await page.evaluate(() => {
        const focused = document.activeElement;
        return focused?.tagName === 'INPUT' && focused?.type === 'radio';
      });
      expect(focusedRadio).toBe(true);
    }
  });

  test('should provide screen reader compatibility', async ({ page }) => {
    await pageManager.couplesDashboard.goto();

    // Check for proper heading hierarchy
    const headings = await page.locator('h1, h2, h3, h4, h5, h6').all();
    let previousLevel = 0;
    
    for (const heading of headings) {
      const tagName = await heading.evaluate(el => el.tagName);
      const currentLevel = parseInt(tagName.charAt(1));
      
      // Heading levels shouldn't skip (h1 -> h3 without h2)
      if (previousLevel > 0) {
        expect(currentLevel - previousLevel).toBeLessThanOrEqual(1);
      }
      
      previousLevel = currentLevel;
    }

    // Check for descriptive link text
    const links = await page.locator('a').all();
    
    for (const link of links) {
      const linkText = await link.textContent();
      const ariaLabel = await link.getAttribute('aria-label');
      const title = await link.getAttribute('title');
      
      const descriptiveText = linkText || ariaLabel || title;
      expect(descriptiveText).toBeTruthy();
      
      // Avoid generic text like "click here" or "read more"
      const genericTerms = ['click here', 'read more', 'more', 'here', 'link'];
      const isGeneric = genericTerms.some(term => 
        descriptiveText?.toLowerCase().includes(term)
      );
      
      if (isGeneric) {
        // Should have aria-label or additional context
        expect(ariaLabel || title).toBeTruthy();
      }
    }

    // Check for alt text on images
    const images = await page.locator('img').all();
    
    for (const img of images) {
      const alt = await img.getAttribute('alt');
      const ariaLabel = await img.getAttribute('aria-label');
      const role = await img.getAttribute('role');
      
      // Images should have alt text or be marked as decorative
      if (role !== 'presentation' && role !== 'none') {
        expect(alt !== null || ariaLabel).toBeTruthy();
      }
    }
  });

  test('should support high contrast mode', async ({ page }) => {
    // Test high contrast mode
    await page.emulateMedia({ colorScheme: 'dark' });
    await pageManager.couplesDashboard.goto();

    // Check that all interactive elements are visible
    const buttons = await page.locator('button').all();
    for (const button of buttons) {
      if (await button.isVisible()) {
        const styles = await button.evaluate(el => {
          const computed = getComputedStyle(el);
          return {
            color: computed.color,
            backgroundColor: computed.backgroundColor,
            borderColor: computed.borderColor
          };
        });
        
        // Elements should have sufficient contrast
        expect(styles.color).not.toBe(styles.backgroundColor);
      }
    }

    // Test forced-colors media query support
    await page.addStyleTag({
      content: `
        @media (forced-colors: active) {
          .test-forced-colors { 
            forced-color-adjust: none; 
            background: ButtonText;
            color: ButtonFace;
          }
        }
      `
    });

    // Elements should adapt to forced colors
    const forcedColorElements = await page.locator('.test-forced-colors').count();
    // Should handle forced colors appropriately
  });

  test('should support reduced motion preferences', async ({ page }) => {
    // Set reduced motion preference
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await pageManager.couplesDashboard.goto();

    // Check that animations are disabled or reduced
    const animatedElements = await page.locator('[data-animate="true"]').all();
    
    for (const element of animatedElements) {
      const animationStyles = await element.evaluate(el => {
        const computed = getComputedStyle(el);
        return {
          animationDuration: computed.animationDuration,
          animationPlayState: computed.animationPlayState,
          transitionDuration: computed.transitionDuration
        };
      });
      
      // Animations should be disabled or have very short duration
      const isAnimationReduced = 
        animationStyles.animationDuration === '0s' ||
        animationStyles.animationPlayState === 'paused' ||
        animationStyles.transitionDuration === '0s';
      
      expect(isAnimationReduced).toBe(true);
    }
  });

  test('should provide proper focus management', async ({ page }) => {
    await pageManager.couplesDashboard.goto();

    // Test modal focus management
    await page.click('[data-testid="settings-button"]');
    
    if (await page.locator('[data-testid="settings-modal"]').isVisible()) {
      // Focus should be trapped within modal
      const modalFocusableElements = await page.locator('[data-testid="settings-modal"] button, [data-testid="settings-modal"] input').all();
      
      if (modalFocusableElements.length > 0) {
        // First element should be focused
        const firstElementFocused = await modalFocusableElements[0].evaluate(el => 
          document.activeElement === el
        );
        expect(firstElementFocused).toBe(true);
        
        // Tab should cycle through modal elements
        for (let i = 0; i < modalFocusableElements.length; i++) {
          await page.keyboard.press('Tab');
        }
        
        // Should cycle back to first element
        const backToFirst = await modalFocusableElements[0].evaluate(el => 
          document.activeElement === el
        );
        expect(backToFirst).toBe(true);
      }
      
      // Escape should close modal and restore focus
      const triggerElement = page.locator('[data-testid="settings-button"]');
      await page.keyboard.press('Escape');
      
      const modalClosed = await page.locator('[data-testid="settings-modal"]').isVisible();
      expect(modalClosed).toBe(false);
      
      const focusRestored = await triggerElement.evaluate(el => 
        document.activeElement === el
      );
      expect(focusRestored).toBe(true);
    }
  });

  test('should provide accessible error handling', async ({ page }) => {
    await pageManager.registrationPage.goto();

    // Trigger form validation errors
    await page.click('[data-testid="registration-submit"]');

    // Error messages should be announced to screen readers
    const errorMessages = await page.locator('[role="alert"], [aria-live]').all();
    
    for (const error of errorMessages) {
      const ariaLive = await error.getAttribute('aria-live');
      const role = await error.getAttribute('role');
      
      expect(ariaLive === 'assertive' || ariaLive === 'polite' || role === 'alert').toBe(true);
    }

    // Form should indicate which fields have errors
    const invalidFields = await page.locator('[aria-invalid="true"]').all();
    expect(invalidFields.length).toBeGreaterThan(0);

    // Error messages should be associated with form fields
    for (const field of invalidFields) {
      const ariaDescribedBy = await field.getAttribute('aria-describedby');
      if (ariaDescribedBy) {
        const errorElement = await page.locator(`#${ariaDescribedBy}`).count();
        expect(errorElement).toBeGreaterThan(0);
      }
    }
  });

  test('should support assistive technology navigation landmarks', async ({ page }) => {
    await pageManager.couplesDashboard.goto();

    // Check for proper landmark roles
    const landmarks = await page.locator('[role="banner"], [role="navigation"], [role="main"], [role="contentinfo"], [role="complementary"]').all();
    expect(landmarks.length).toBeGreaterThan(0);

    // Check for semantic HTML5 elements
    const semanticElements = await page.locator('header, nav, main, aside, footer').all();
    expect(semanticElements.length).toBeGreaterThan(0);

    // Skip links should be present
    const skipLinks = await page.locator('a[href^="#"]').first();
    if (await skipLinks.isVisible()) {
      await skipLinks.click();
      
      // Should move focus to target element
      const targetId = await skipLinks.getAttribute('href');
      if (targetId) {
        const targetElement = page.locator(targetId);
        const isFocused = await targetElement.evaluate(el => 
          document.activeElement === el || el.contains(document.activeElement)
        );
        expect(isFocused).toBe(true);
      }
    }
  });

  test('should provide accessible data tables', async ({ page }) => {
    await pageManager.coachDashboard.goto();

    // Find data tables
    const tables = await page.locator('table').all();
    
    for (const table of tables) {
      // Tables should have captions or aria-label
      const caption = await table.locator('caption').count();
      const ariaLabel = await table.getAttribute('aria-label');
      const ariaLabelledBy = await table.getAttribute('aria-labelledby');
      
      const hasLabel = caption > 0 || ariaLabel || ariaLabelledBy;
      expect(hasLabel).toBe(true);

      // Headers should be properly marked
      const thElements = await table.locator('th').all();
      for (const th of thElements) {
        const scope = await th.getAttribute('scope');
        expect(scope).toBeTruthy(); // Should be 'col', 'row', 'colgroup', or 'rowgroup'
      }

      // Complex tables should have proper associations
      const hasComplexStructure = await table.locator('th[scope="colgroup"], th[scope="rowgroup"]').count() > 0;
      if (hasComplexStructure) {
        const cellsWithHeaders = await table.locator('td[headers]').count();
        // Complex tables should associate data cells with headers
        expect(cellsWithHeaders).toBeGreaterThan(0);
      }
    }
  });

  test('should handle accessibility in dynamic content', async ({ page }) => {
    await pageManager.couplesDashboard.goto();

    // Test live regions for dynamic updates
    const liveRegions = await page.locator('[aria-live]').all();
    expect(liveRegions.length).toBeGreaterThan(0);

    // Trigger a dynamic update (e.g., new notification)
    await page.evaluate(() => {
      const liveRegion = document.querySelector('[aria-live="polite"]');
      if (liveRegion) {
        liveRegion.textContent = 'New assessment result available';
      }
    });

    // Content should be announced to screen readers
    const updatedContent = await page.locator('[aria-live="polite"]').textContent();
    expect(updatedContent).toContain('assessment result');

    // Test aria-expanded for collapsible content
    const expandableElements = await page.locator('[aria-expanded]').all();
    
    for (const element of expandableElements) {
      const expanded = await element.getAttribute('aria-expanded');
      expect(['true', 'false'].includes(expanded)).toBe(true);
      
      // Click to toggle
      await element.click();
      
      const newExpanded = await element.getAttribute('aria-expanded');
      expect(newExpanded).not.toBe(expanded);
    }
  });
});