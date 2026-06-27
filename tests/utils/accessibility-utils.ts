/**
 * Accessibility Testing Utilities
 * Separated from main test-utils to avoid duplicate exports
 */

import { Page } from '@playwright/test';

export class AccessibilityUtils {
  constructor(private page: Page) {}

  async checkA11y(selector?: string) {
    // Inject axe-core
    await this.page.addScriptTag({
      url: 'https://unpkg.com/axe-core@4.8.0/axe.min.js'
    });

    // Run accessibility audit
    const results = await this.page.evaluate((selector) => {
      return new Promise((resolve) => {
        // @ts-ignore
        axe.run(selector || document, (err: any, results: any) => {
          if (err) throw err;
          resolve(results);
        });
      });
    }, selector);

    return results;
  }

  async checkColorContrast(elementSelector: string) {
    return await this.page.evaluate((selector) => {
      const element = document.querySelector(selector);
      if (!element) return null;

      const styles = window.getComputedStyle(element);
      const backgroundColor = styles.backgroundColor;
      const color = styles.color;

      // Simple contrast calculation (in real implementation, use proper algorithm)
      return {
        backgroundColor,
        color,
        element: selector,
        contrastRatio: 'calculated-ratio' // Would calculate actual ratio
      };
    }, elementSelector);
  }

  async checkKeyboardNavigation(selectors: string[]) {
    const results = [];

    for (const selector of selectors) {
      try {
        await this.page.focus(selector);
        const isFocused = await this.page.evaluate((sel) => {
          return document.activeElement?.matches(sel) || false;
        }, selector);

        results.push({
          selector,
          focusable: isFocused,
          tabIndex: await this.page.getAttribute(selector, 'tabindex')
        });
      } catch (error) {
        results.push({
          selector,
          focusable: false,
          error: error.message
        });
      }
    }

    return results;
  }

  async checkScreenReaderSupport(selector: string) {
    return await this.page.evaluate((sel) => {
      const element = document.querySelector(sel);
      if (!element) return null;

      return {
        ariaLabel: element.getAttribute('aria-label'),
        ariaLabelledBy: element.getAttribute('aria-labelledby'),
        ariaDescribedBy: element.getAttribute('aria-describedby'),
        role: element.getAttribute('role'),
        alt: element.getAttribute('alt'),
        title: element.getAttribute('title'),
        textContent: element.textContent?.trim(),
        hasAccessibleName: !!(
          element.getAttribute('aria-label') ||
          element.getAttribute('aria-labelledby') ||
          element.getAttribute('alt') ||
          element.textContent?.trim()
        )
      };
    }, selector);
  }
}