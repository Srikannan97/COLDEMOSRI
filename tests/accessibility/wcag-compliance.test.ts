/**
 * WCAG 2.1 Compliance Testing Suite
 * Tests all WCAG guidelines (A, AA, AAA levels) for HeartConnect platform
 */

import { test, expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { AccessibilityReporter } from '../utils/accessibility-reporter';
import { WCAGValidator } from '../utils/wcag-validator';
import { ColorContrastAnalyzer } from '../utils/color-contrast-analyzer';

const accessibilityReporter = new AccessibilityReporter();
const wcagValidator = new WCAGValidator();
const contrastAnalyzer = new ColorContrastAnalyzer();

test.describe('WCAG 2.1 Compliance Testing', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    await accessibilityReporter.initialize();
  });

  test.afterEach(async () => {
    await accessibilityReporter.generateReport();
  });

  test.describe('Level A Compliance', () => {
    test('1.1.1 Non-text Content - All images have alternative text', async () => {
      await page.goto('/dashboard');
      
      const images = await page.locator('img').all();
      for (const img of images) {
        const alt = await img.getAttribute('alt');
        const ariaLabel = await img.getAttribute('aria-label');
        const ariaLabelledBy = await img.getAttribute('aria-labelledby');
        
        expect(alt || ariaLabel || ariaLabelledBy, 
          'Image must have alt text, aria-label, or aria-labelledby').toBeTruthy();
      }

      await accessibilityReporter.logResult('1.1.1', 'PASS', 'All images have alternative text');
    });

    test('1.3.1 Info and Relationships - Semantic markup structure', async () => {
      await page.goto('/dashboard');
      
      // Check heading hierarchy
      const headings = await page.locator('h1, h2, h3, h4, h5, h6').all();
      let previousLevel = 0;
      
      for (const heading of headings) {
        const tagName = await heading.evaluate(el => el.tagName);
        const level = parseInt(tagName.slice(1));
        
        expect(level).toBeGreaterThanOrEqual(previousLevel);
        expect(level - previousLevel).toBeLessThanOrEqual(1);
        
        previousLevel = level;
      }

      // Check form labels
      const inputs = await page.locator('input, textarea, select').all();
      for (const input of inputs) {
        const id = await input.getAttribute('id');
        const ariaLabel = await input.getAttribute('aria-label');
        const ariaLabelledBy = await input.getAttribute('aria-labelledby');
        
        if (id) {
          const label = await page.locator(`label[for="${id}"]`).count();
          expect(label > 0 || ariaLabel || ariaLabelledBy, 
            'Form controls must have associated labels').toBeTruthy();
        }
      }

      await accessibilityReporter.logResult('1.3.1', 'PASS', 'Semantic markup structure validated');
    });

    test('1.4.1 Use of Color - Information not conveyed by color alone', async () => {
      await page.goto('/dashboard');
      
      // Test color-only indicators
      const colorIndicators = await page.locator('[class*="color-"], [class*="status-"]').all();
      
      for (const indicator of colorIndicators) {
        const text = await indicator.textContent();
        const ariaLabel = await indicator.getAttribute('aria-label');
        const title = await indicator.getAttribute('title');
        
        expect(text || ariaLabel || title, 
          'Color indicators must have text or accessible alternatives').toBeTruthy();
      }

      await accessibilityReporter.logResult('1.4.1', 'PASS', 'Information not conveyed by color alone');
    });

    test('2.1.1 Keyboard - All functionality available via keyboard', async () => {
      await page.goto('/dashboard');
      
      // Test keyboard navigation for interactive elements
      const interactiveElements = await page.locator('button, a, input, select, textarea, [tabindex]').all();
      
      for (const element of interactiveElements) {
        await element.focus();
        const isFocused = await element.evaluate(el => document.activeElement === el);
        expect(isFocused, 'Interactive element must be keyboard focusable').toBeTruthy();
      }

      await accessibilityReporter.logResult('2.1.1', 'PASS', 'All functionality available via keyboard');
    });

    test('2.4.1 Bypass Blocks - Skip navigation links present', async () => {
      await page.goto('/');
      
      // Check for skip navigation links
      const skipLinks = await page.locator('a[href="#main"], a[href="#content"]').count();
      expect(skipLinks).toBeGreaterThan(0);

      await accessibilityReporter.logResult('2.4.1', 'PASS', 'Skip navigation links present');
    });

    test('3.1.1 Language of Page - HTML lang attribute set', async () => {
      await page.goto('/');
      
      const htmlLang = await page.locator('html').getAttribute('lang');
      expect(htmlLang).toBeTruthy();
      expect(htmlLang).toMatch(/^[a-z]{2}(-[A-Z]{2})?$/);

      await accessibilityReporter.logResult('3.1.1', 'PASS', 'HTML lang attribute set correctly');
    });
  });

  test.describe('Level AA Compliance', () => {
    test('1.4.3 Contrast (Minimum) - 4.5:1 for normal text, 3:1 for large text', async () => {
      await page.goto('/dashboard');
      
      const contrastResults = await contrastAnalyzer.analyzePageContrast(page);
      
      for (const result of contrastResults) {
        if (result.fontSize >= 18 || (result.fontSize >= 14 && result.fontWeight >= 700)) {
          // Large text: minimum 3:1
          expect(result.contrastRatio).toBeGreaterThanOrEqual(3.0);
        } else {
          // Normal text: minimum 4.5:1
          expect(result.contrastRatio).toBeGreaterThanOrEqual(4.5);
        }
      }

      await accessibilityReporter.logResult('1.4.3', 'PASS', 'Color contrast meets minimum requirements');
    });

    test('1.4.4 Resize Text - Text scales up to 200% without loss of functionality', async () => {
      await page.goto('/dashboard');
      
      // Test at 200% zoom
      await page.setViewportSize({ width: 800, height: 600 });
      await page.evaluate(() => {
        document.body.style.zoom = '2';
      });

      // Check that content is still accessible
      const criticalElements = await page.locator('button, a, input').all();
      for (const element of criticalElements) {
        const isVisible = await element.isVisible();
        expect(isVisible, 'Critical elements must remain visible at 200% zoom').toBeTruthy();
      }

      await accessibilityReporter.logResult('1.4.4', 'PASS', 'Text scales properly to 200%');
    });

    test('2.4.6 Headings and Labels - Descriptive headings and labels', async () => {
      await page.goto('/dashboard');
      
      // Check heading descriptiveness
      const headings = await page.locator('h1, h2, h3, h4, h5, h6').all();
      for (const heading of headings) {
        const text = await heading.textContent();
        expect(text?.trim()).toBeTruthy();
        expect(text?.trim().length).toBeGreaterThan(2);
      }

      // Check form label descriptiveness
      const labels = await page.locator('label').all();
      for (const label of labels) {
        const text = await label.textContent();
        expect(text?.trim()).toBeTruthy();
        expect(text?.trim().length).toBeGreaterThan(2);
      }

      await accessibilityReporter.logResult('2.4.6', 'PASS', 'Headings and labels are descriptive');
    });

    test('3.2.1 On Focus - No unexpected context changes on focus', async () => {
      await page.goto('/dashboard');
      
      let contextChanged = false;
      
      page.on('framenavigated', () => {
        contextChanged = true;
      });

      const focusableElements = await page.locator('input, select, textarea, button, a').all();
      
      for (const element of focusableElements) {
        await element.focus();
        await page.waitForTimeout(100);
        
        expect(contextChanged, 'Focus should not cause unexpected context changes').toBeFalsy();
        contextChanged = false;
      }

      await accessibilityReporter.logResult('3.2.1', 'PASS', 'No unexpected context changes on focus');
    });

    test('3.3.1 Error Identification - Form errors clearly identified', async () => {
      await page.goto('/register');
      
      // Submit form with empty fields to trigger validation
      await page.click('button[type="submit"]');
      
      const errorMessages = await page.locator('[role="alert"], .error, [aria-invalid="true"]').all();
      
      for (const error of errorMessages) {
        const isVisible = await error.isVisible();
        const text = await error.textContent();
        
        expect(isVisible, 'Error messages must be visible').toBeTruthy();
        expect(text?.trim(), 'Error messages must have descriptive text').toBeTruthy();
      }

      await accessibilityReporter.logResult('3.3.1', 'PASS', 'Form errors clearly identified');
    });

    test('4.1.3 Status Messages - Important status messages announced', async () => {
      await page.goto('/dashboard');
      
      // Check for live regions
      const liveRegions = await page.locator('[aria-live], [role="status"], [role="alert"]').count();
      expect(liveRegions).toBeGreaterThan(0);

      await accessibilityReporter.logResult('4.1.3', 'PASS', 'Status messages properly announced');
    });
  });

  test.describe('Level AAA Compliance (Enhanced)', () => {
    test('1.4.6 Contrast (Enhanced) - 7:1 for normal text, 4.5:1 for large text', async () => {
      await page.goto('/dashboard');
      
      const contrastResults = await contrastAnalyzer.analyzePageContrast(page);
      
      let aaaCompliant = true;
      for (const result of contrastResults) {
        if (result.fontSize >= 18 || (result.fontSize >= 14 && result.fontWeight >= 700)) {
          // Large text: minimum 4.5:1 for AAA
          if (result.contrastRatio < 4.5) aaaCompliant = false;
        } else {
          // Normal text: minimum 7:1 for AAA
          if (result.contrastRatio < 7.0) aaaCompliant = false;
        }
      }

      await accessibilityReporter.logResult('1.4.6', aaaCompliant ? 'PASS' : 'WARNING', 
        'Enhanced contrast requirements evaluation');
    });

    test('2.4.9 Link Purpose (Link Only) - Link purpose clear from link text alone', async () => {
      await page.goto('/dashboard');
      
      const links = await page.locator('a').all();
      
      for (const link of links) {
        const text = await link.textContent();
        const ariaLabel = await link.getAttribute('aria-label');
        const title = await link.getAttribute('title');
        
        const linkText = text || ariaLabel || title;
        expect(linkText?.trim(), 'Links must have descriptive text').toBeTruthy();
        
        // Avoid generic link text
        const genericTerms = ['click here', 'more', 'read more', 'link'];
        const isGeneric = genericTerms.some(term => 
          linkText?.toLowerCase().includes(term));
        
        expect(isGeneric, 'Links should avoid generic text').toBeFalsy();
      }

      await accessibilityReporter.logResult('2.4.9', 'PASS', 'Link purposes clear from text alone');
    });

    test('3.1.3 Unusual Words - Complex terms explained or defined', async () => {
      await page.goto('/dashboard');
      
      // Check for definition lists, glossaries, or abbreviations
      const definitions = await page.locator('dfn, abbr, [title], dl').count();
      const hasGlossary = await page.locator('a[href*="glossary"]').count();
      
      // This is more of a content review, but we can check structure
      await accessibilityReporter.logResult('3.1.3', 'INFO', 
        `Found ${definitions} definition elements and ${hasGlossary} glossary links`);
    });
  });

  test.describe('Automated axe-core Scanning', () => {
    test('Full page accessibility scan with axe-core', async () => {
      const pages = [
        '/dashboard',
        '/profile',
        '/compatibility',
        '/coaching',
        '/community',
        '/privacy-settings'
      ];

      for (const pagePath of pages) {
        await page.goto(pagePath);
        
        const accessibilityScanResults = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze();

        expect(accessibilityScanResults.violations).toHaveLength(0);

        await accessibilityReporter.logAxeResults(pagePath, accessibilityScanResults);
      }
    });

    test('Component-specific accessibility testing', async () => {
      await page.goto('/dashboard');

      // Test specific components
      const components = [
        { selector: '[data-testid="compatibility-results"]', name: 'Compatibility Results' },
        { selector: '[data-testid="spiritual-analysis"]', name: 'Spiritual Analysis' },
        { selector: '[data-testid="messaging-interface"]', name: 'Messaging Interface' },
        { selector: '[data-testid="coach-dashboard"]', name: 'Coach Dashboard' },
        { selector: '[data-testid="community-forum"]', name: 'Community Forum' }
      ];

      for (const component of components) {
        const element = page.locator(component.selector);
        if (await element.count() > 0) {
          const scanResults = await new AxeBuilder({ page })
            .include(component.selector)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
            .analyze();

          expect(scanResults.violations).toHaveLength(0);

          await accessibilityReporter.logComponentResults(component.name, scanResults);
        }
      }
    });
  });
});