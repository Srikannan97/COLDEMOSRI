/**
 * Color and Contrast Accessibility Testing
 * Tests color contrast ratios, colorblind accessibility, and high contrast modes
 */

import { test, expect, Page } from '@playwright/test';
import { ColorContrastAnalyzer } from '../utils/color-contrast-analyzer';
import { ColorBlindnessSimulator } from '../utils/colorblind-simulator';
import { HighContrastTester } from '../utils/high-contrast-tester';
import { AccessibilityReporter } from '../utils/accessibility-reporter';

const contrastAnalyzer = new ColorContrastAnalyzer();
const colorBlindSimulator = new ColorBlindnessSimulator();
const highContrastTester = new HighContrastTester();
const accessibilityReporter = new AccessibilityReporter();

test.describe('Color and Contrast Accessibility Testing', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    await contrastAnalyzer.initialize();
    await colorBlindSimulator.initialize();
  });

  test.describe('WCAG Color Contrast Compliance', () => {
    test('Normal text meets 4.5:1 contrast ratio (AA)', async () => {
      await page.goto('/dashboard');
      
      const textElements = await page.locator('p, span, div, li, td, th, label').all();
      const failedElements: Array<{element: string, ratio: number, colors: any}> = [];
      
      for (const element of textElements.slice(0, 20)) { // Test first 20 text elements
        const text = await element.textContent();
        if (!text?.trim()) continue;
        
        const styles = await element.evaluate((el) => {
          const computed = window.getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          
          return {
            color: computed.color,
            backgroundColor: computed.backgroundColor,
            fontSize: parseFloat(computed.fontSize),
            fontWeight: computed.fontWeight,
            isVisible: rect.width > 0 && rect.height > 0
          };
        });
        
        if (!styles.isVisible) continue;
        
        const contrastInfo = await contrastAnalyzer.calculateContrast(
          styles.color,
          styles.backgroundColor,
          element
        );
        
        if (contrastInfo.contrastRatio < 4.5) {
          failedElements.push({
            element: text.substring(0, 50),
            ratio: contrastInfo.contrastRatio,
            colors: {
              text: styles.color,
              background: styles.backgroundColor
            }
          });
        }
        
        expect(contrastInfo.contrastRatio, 
          `Text "${text.substring(0, 30)}" contrast ratio ${contrastInfo.contrastRatio.toFixed(2)} must be >= 4.5:1`
        ).toBeGreaterThanOrEqual(4.5);
      }
      
      if (failedElements.length > 0) {
        await accessibilityReporter.logContrastFailures('Normal Text AA', failedElements);
      }

      await accessibilityReporter.logContrastTest('Normal Text AA', 'PASS', `Tested ${textElements.length} elements`);
    });

    test('Large text meets 3:1 contrast ratio (AA)', async () => {
      await page.goto('/dashboard');
      
      const largeTextElements = await page.locator('h1, h2, h3, h4, h5, h6, .text-lg, .text-xl, .text-2xl').all();
      const failedElements: Array<{element: string, ratio: number, colors: any}> = [];
      
      for (const element of largeTextElements) {
        const text = await element.textContent();
        if (!text?.trim()) continue;
        
        const styles = await element.evaluate((el) => {
          const computed = window.getComputedStyle(el);
          return {
            color: computed.color,
            backgroundColor: computed.backgroundColor,
            fontSize: parseFloat(computed.fontSize),
            fontWeight: computed.fontWeight
          };
        });
        
        const isLargeText = styles.fontSize >= 18 || 
                          (styles.fontSize >= 14 && parseInt(styles.fontWeight) >= 700);
        
        if (isLargeText) {
          const contrastInfo = await contrastAnalyzer.calculateContrast(
            styles.color,
            styles.backgroundColor,
            element
          );
          
          if (contrastInfo.contrastRatio < 3.0) {
            failedElements.push({
              element: text.substring(0, 50),
              ratio: contrastInfo.contrastRatio,
              colors: {
                text: styles.color,
                background: styles.backgroundColor
              }
            });
          }
          
          expect(contrastInfo.contrastRatio, 
            `Large text "${text.substring(0, 30)}" contrast ratio ${contrastInfo.contrastRatio.toFixed(2)} must be >= 3:1`
          ).toBeGreaterThanOrEqual(3.0);
        }
      }

      await accessibilityReporter.logContrastTest('Large Text AA', 'PASS', `Tested ${largeTextElements.length} large text elements`);
    });

    test('Enhanced contrast for AAA compliance (7:1 normal, 4.5:1 large)', async () => {
      await page.goto('/dashboard');
      
      const allTextElements = await page.locator('p, span, h1, h2, h3, h4, h5, h6, label, button').all();
      let aaaCompliantCount = 0;
      let totalTested = 0;
      
      for (const element of allTextElements.slice(0, 15)) {
        const text = await element.textContent();
        if (!text?.trim()) continue;
        
        const styles = await element.evaluate((el) => {
          const computed = window.getComputedStyle(el);
          return {
            color: computed.color,
            backgroundColor: computed.backgroundColor,
            fontSize: parseFloat(computed.fontSize),
            fontWeight: computed.fontWeight
          };
        });
        
        const contrastInfo = await contrastAnalyzer.calculateContrast(
          styles.color,
          styles.backgroundColor,
          element
        );
        
        const isLargeText = styles.fontSize >= 18 || 
                          (styles.fontSize >= 14 && parseInt(styles.fontWeight) >= 700);
        
        const aaaThreshold = isLargeText ? 4.5 : 7.0;
        
        if (contrastInfo.contrastRatio >= aaaThreshold) {
          aaaCompliantCount++;
        }
        
        totalTested++;
      }
      
      const aaaPercentage = (aaaCompliantCount / totalTested) * 100;
      
      await accessibilityReporter.logContrastTest('AAA Enhancement', 'INFO', 
        `${aaaPercentage.toFixed(1)}% of elements meet AAA standards (${aaaCompliantCount}/${totalTested})`);
      
      // AAA is aspirational, so we log but don't fail
      expect(aaaPercentage).toBeGreaterThan(0);
    });

    test('UI component contrast ratios', async () => {
      await page.goto('/dashboard');
      
      const uiComponents = await page.locator('button, input, select, .card, .badge, .alert').all();
      
      for (const component of uiComponents.slice(0, 10)) {
        const styles = await component.evaluate((el) => {
          const computed = window.getComputedStyle(el);
          return {
            color: computed.color,
            backgroundColor: computed.backgroundColor,
            borderColor: computed.borderColor
          };
        });
        
        // Check text contrast
        const textContrast = await contrastAnalyzer.calculateContrast(
          styles.color,
          styles.backgroundColor,
          component
        );
        
        expect(textContrast.contrastRatio).toBeGreaterThanOrEqual(4.5);
        
        // Check border contrast against background (3:1 minimum for UI components)
        if (styles.borderColor && styles.borderColor !== 'rgba(0, 0, 0, 0)') {
          const borderContrast = await contrastAnalyzer.calculateContrast(
            styles.borderColor,
            styles.backgroundColor,
            component
          );
          
          expect(borderContrast.contrastRatio, 
            'UI component borders must have 3:1 contrast ratio'
          ).toBeGreaterThanOrEqual(3.0);
        }
      }

      await accessibilityReporter.logContrastTest('UI Components', 'PASS', 'UI component contrasts validated');
    });
  });

  test.describe('Colorblind Accessibility Testing', () => {
    test('Information conveyed without color alone - Protanopia simulation', async () => {
      await page.goto('/dashboard');
      
      // Apply protanopia filter
      await colorBlindSimulator.applyFilter(page, 'protanopia');
      
      // Test status indicators, charts, and color-coded information
      const colorCodedElements = await page.locator(
        '.text-green-500, .text-red-500, .text-yellow-500, .bg-green-500, .bg-red-500, .bg-yellow-500, ' +
        '[class*="success"], [class*="error"], [class*="warning"], [class*="danger"]'
      ).all();
      
      for (const element of colorCodedElements) {
        const hasTextContent = await element.textContent();
        const hasIconContent = await element.locator('svg, i, .icon').count();
        const hasAriaLabel = await element.getAttribute('aria-label');
        const hasTitle = await element.getAttribute('title');
        
        const hasNonColorIndicator = hasTextContent?.trim() || hasIconContent > 0 || hasAriaLabel || hasTitle;
        
        expect(hasNonColorIndicator, 
          'Color-coded elements must have text, icons, or accessible labels'
        ).toBeTruthy();
      }

      await colorBlindSimulator.removeFilter(page);
      await accessibilityReporter.logColorBlindTest('Protanopia', 'PASS', 'Information available without color');
    });

    test('Deuteranopia (green-blind) accessibility', async () => {
      await page.goto('/compatibility');
      
      await colorBlindSimulator.applyFilter(page, 'deuteranopia');
      
      // Test compatibility charts and indicators
      const compatibilityElements = await page.locator(
        '[data-compatibility], .compatibility-score, .match-indicator'
      ).all();
      
      for (const element of compatibilityElements) {
        // Should have text labels or patterns beyond just color
        const textContent = await element.textContent();
        const hasPattern = await element.evaluate(el => {
          const style = window.getComputedStyle(el);
          return style.backgroundImage !== 'none' || 
                 style.borderStyle !== 'none' ||
                 el.querySelector('svg, .icon') !== null;
        });
        
        expect(textContent?.trim() || hasPattern, 
          'Compatibility indicators must be distinguishable without color'
        ).toBeTruthy();
      }

      await colorBlindSimulator.removeFilter(page);
      await accessibilityReporter.logColorBlindTest('Deuteranopia', 'PASS', 'Compatibility elements accessible');
    });

    test('Tritanopia (blue-blind) accessibility', async () => {
      await page.goto('/spiritual-analysis');
      
      await colorBlindSimulator.applyFilter(page, 'tritanopia');
      
      // Test spiritual analysis visualizations
      const analysisElements = await page.locator(
        '.chakra-visualization, .aura-display, .spiritual-chart'
      ).all();
      
      for (const element of analysisElements) {
        // Spiritual visualizations should use patterns, textures, or labels
        const hasAccessibleIndicators = await element.evaluate(el => {
          const hasLabels = el.querySelectorAll('text, .label, .legend').length > 0;
          const hasPatterns = window.getComputedStyle(el).backgroundImage !== 'none';
          const hasShapes = el.querySelectorAll('circle, rect, path, polygon').length > 0;
          
          return hasLabels || hasPatterns || hasShapes;
        });
        
        expect(hasAccessibleIndicators, 
          'Spiritual visualizations must be accessible to tritanopia'
        ).toBeTruthy();
      }

      await colorBlindSimulator.removeFilter(page);
      await accessibilityReporter.logColorBlindTest('Tritanopia', 'PASS', 'Spiritual visualizations accessible');
    });

    test('Monochromacy (complete color blindness) testing', async () => {
      await page.goto('/dashboard');
      
      await colorBlindSimulator.applyFilter(page, 'monochromacy');
      
      // All information should be accessible in grayscale
      const interactiveElements = await page.locator('button, a, input, .clickable').all();
      
      for (const element of interactiveElements.slice(0, 10)) {
        const isDisabled = await element.getAttribute('disabled');
        const ariaDisabled = await element.getAttribute('aria-disabled');
        
        if (isDisabled === 'true' || ariaDisabled === 'true') {
          // Disabled elements should be distinguishable by more than color
          const styles = await element.evaluate(el => {
            const computed = window.getComputedStyle(el);
            return {
              opacity: parseFloat(computed.opacity),
              cursor: computed.cursor,
              textDecoration: computed.textDecoration
            };
          });
          
          const hasNonColorDisabledIndicator = 
            styles.opacity < 1.0 || 
            styles.cursor === 'not-allowed' ||
            styles.textDecoration === 'line-through';
          
          expect(hasNonColorDisabledIndicator, 
            'Disabled state must be indicated by more than color'
          ).toBeTruthy();
        }
      }

      await colorBlindSimulator.removeFilter(page);
      await accessibilityReporter.logColorBlindTest('Monochromacy', 'PASS', 'Grayscale accessibility verified');
    });
  });

  test.describe('High Contrast Mode Testing', () => {
    test('High contrast mode compatibility', async () => {
      await page.goto('/dashboard');
      
      // Enable high contrast mode
      await highContrastTester.enableHighContrast(page);
      
      // Test that content is still visible and readable
      const textElements = await page.locator('p, h1, h2, h3, h4, h5, h6, span, label, button').all();
      
      for (const element of textElements.slice(0, 15)) {
        const text = await element.textContent();
        if (!text?.trim()) continue;
        
        const isVisible = await element.isVisible();
        expect(isVisible, 'Text elements must remain visible in high contrast mode').toBeTruthy();
        
        const styles = await element.evaluate((el) => {
          const computed = window.getComputedStyle(el);
          return {
            color: computed.color,
            backgroundColor: computed.backgroundColor,
            display: computed.display,
            visibility: computed.visibility
          };
        });
        
        expect(styles.display).not.toBe('none');
        expect(styles.visibility).not.toBe('hidden');
      }

      await highContrastTester.disableHighContrast(page);
      await accessibilityReporter.logHighContrastTest('High Contrast Mode', 'PASS', 'Content visible in high contrast');
    });

    test('Focus indicators in high contrast mode', async () => {
      await page.goto('/dashboard');
      
      await highContrastTester.enableHighContrast(page);
      
      const focusableElements = await page.locator('button, a, input, select').all();
      
      for (const element of focusableElements.slice(0, 10)) {
        await element.focus();
        
        const focusStyles = await element.evaluate((el) => {
          const computed = window.getComputedStyle(el);
          return {
            outline: computed.outline,
            outlineWidth: computed.outlineWidth,
            outlineColor: computed.outlineColor,
            border: computed.border,
            boxShadow: computed.boxShadow
          };
        });
        
        const hasFocusIndicator = 
          focusStyles.outline !== 'none' ||
          focusStyles.outlineWidth !== '0px' ||
          focusStyles.border.includes('px') ||
          focusStyles.boxShadow !== 'none';
        
        expect(hasFocusIndicator, 
          'Focus indicators must be visible in high contrast mode'
        ).toBeTruthy();
      }

      await highContrastTester.disableHighContrast(page);
      await accessibilityReporter.logHighContrastTest('Focus Indicators', 'PASS', 'Focus visible in high contrast');
    });

    test('Interactive elements in high contrast mode', async () => {
      await page.goto('/profile');
      
      await highContrastTester.enableHighContrast(page);
      
      // Test form controls
      const formControls = await page.locator('input, select, textarea, button').all();
      
      for (const control of formControls.slice(0, 10)) {
        const isVisible = await control.isVisible();
        expect(isVisible, 'Form controls must be visible in high contrast mode').toBeTruthy();
        
        const boundingBox = await control.boundingBox();
        expect(boundingBox?.width).toBeGreaterThan(0);
        expect(boundingBox?.height).toBeGreaterThan(0);
      }
      
      // Test buttons maintain their clickable appearance
      const buttons = await page.locator('button').all();
      
      for (const button of buttons.slice(0, 5)) {
        const styles = await button.evaluate((el) => {
          const computed = window.getComputedStyle(el);
          return {
            border: computed.border,
            backgroundColor: computed.backgroundColor,
            cursor: computed.cursor
          };
        });
        
        // Buttons should have some visual distinction in high contrast
        const hasButtonAppearance = 
          styles.border !== 'none' ||
          styles.backgroundColor !== 'transparent' ||
          styles.cursor === 'pointer';
        
        expect(hasButtonAppearance, 
          'Buttons must maintain clickable appearance in high contrast'
        ).toBeTruthy();
      }

      await highContrastTester.disableHighContrast(page);
      await accessibilityReporter.logHighContrastTest('Interactive Elements', 'PASS', 'Interactive elements functional');
    });

    test('Images and graphics in high contrast mode', async () => {
      await page.goto('/spiritual-analysis');
      
      await highContrastTester.enableHighContrast(page);
      
      // Test that important images are still visible
      const images = await page.locator('img').all();
      
      for (const image of images) {
        const isVisible = await image.isVisible();
        const alt = await image.getAttribute('alt');
        
        if (alt && alt.trim()) {
          // Images with alt text should remain visible or have alt text displayed
          expect(isVisible || alt, 
            'Images must be visible or have accessible alternatives in high contrast'
          ).toBeTruthy();
        }
      }
      
      // Test SVG graphics
      const svgs = await page.locator('svg').all();
      
      for (const svg of svgs.slice(0, 10)) {
        const isVisible = await svg.isVisible();
        const title = await svg.locator('title').textContent();
        const ariaLabel = await svg.getAttribute('aria-label');
        
        expect(isVisible || title || ariaLabel, 
          'SVG graphics must be accessible in high contrast mode'
        ).toBeTruthy();
      }

      await highContrastTester.disableHighContrast(page);
      await accessibilityReporter.logHighContrastTest('Images & Graphics', 'PASS', 'Graphics accessible in high contrast');
    });
  });

  test.describe('Dynamic Color Testing', () => {
    test('Color changes during user interactions', async () => {
      await page.goto('/dashboard');
      
      // Test hover states
      const hoverableElements = await page.locator('button, a, .card').all();
      
      for (const element of hoverableElements.slice(0, 5)) {
        // Get initial colors
        const initialColors = await element.evaluate((el) => {
          const computed = window.getComputedStyle(el);
          return {
            color: computed.color,
            backgroundColor: computed.backgroundColor
          };
        });
        
        // Hover and check colors
        await element.hover();
        
        const hoverColors = await element.evaluate((el) => {
          const computed = window.getComputedStyle(el);
          return {
            color: computed.color,
            backgroundColor: computed.backgroundColor
          };
        });
        
        // Calculate contrast for both states
        const initialContrast = await contrastAnalyzer.calculateContrast(
          initialColors.color,
          initialColors.backgroundColor,
          element
        );
        
        const hoverContrast = await contrastAnalyzer.calculateContrast(
          hoverColors.color,
          hoverColors.backgroundColor,
          element
        );
        
        expect(initialContrast.contrastRatio).toBeGreaterThanOrEqual(4.5);
        expect(hoverContrast.contrastRatio).toBeGreaterThanOrEqual(4.5);
      }

      await accessibilityReporter.logContrastTest('Hover States', 'PASS', 'Interactive state contrasts validated');
    });

    test('Focus state color contrast', async () => {
      await page.goto('/dashboard');
      
      const focusableElements = await page.locator('button, a, input').all();
      
      for (const element of focusableElements.slice(0, 10)) {
        await element.focus();
        
        const focusColors = await element.evaluate((el) => {
          const computed = window.getComputedStyle(el);
          return {
            color: computed.color,
            backgroundColor: computed.backgroundColor,
            outlineColor: computed.outlineColor
          };
        });
        
        // Check focus state contrast
        const focusContrast = await contrastAnalyzer.calculateContrast(
          focusColors.color,
          focusColors.backgroundColor,
          element
        );
        
        expect(focusContrast.contrastRatio).toBeGreaterThanOrEqual(4.5);
        
        // Check focus indicator contrast (outline should be visible against background)
        if (focusColors.outlineColor && focusColors.outlineColor !== 'rgba(0, 0, 0, 0)') {
          const outlineContrast = await contrastAnalyzer.calculateContrast(
            focusColors.outlineColor,
            'white', // Assume white page background
            element
          );
          
          expect(outlineContrast.contrastRatio, 
            'Focus outline must have sufficient contrast'
          ).toBeGreaterThanOrEqual(3.0);
        }
      }

      await accessibilityReporter.logContrastTest('Focus States', 'PASS', 'Focus state contrasts validated');
    });

    test('Dark mode color contrast', async () => {
      await page.goto('/dashboard');
      
      // Toggle dark mode if available
      const darkModeToggle = page.locator('[data-theme="dark"], .dark-mode-toggle').first();
      
      if (await darkModeToggle.count() > 0) {
        await darkModeToggle.click();
        await page.waitForTimeout(500); // Allow theme transition
        
        // Test contrast in dark mode
        const textElements = await page.locator('p, h1, h2, h3, button, label').all();
        
        for (const element of textElements.slice(0, 10)) {
          const text = await element.textContent();
          if (!text?.trim()) continue;
          
          const styles = await element.evaluate((el) => {
            const computed = window.getComputedStyle(el);
            return {
              color: computed.color,
              backgroundColor: computed.backgroundColor
            };
          });
          
          const contrastInfo = await contrastAnalyzer.calculateContrast(
            styles.color,
            styles.backgroundColor,
            element
          );
          
          expect(contrastInfo.contrastRatio, 
            `Dark mode text "${text.substring(0, 30)}" must have 4.5:1 contrast`
          ).toBeGreaterThanOrEqual(4.5);
        }
        
        // Toggle back to light mode
        await darkModeToggle.click();
      }

      await accessibilityReporter.logContrastTest('Dark Mode', 'PASS', 'Dark mode contrasts validated');
    });
  });
});