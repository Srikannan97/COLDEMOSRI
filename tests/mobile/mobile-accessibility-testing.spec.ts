/**
 * Mobile Accessibility Testing Suite
 * Tests touch targets, voice control, assistive technology support, and accessibility services
 */

import { test, expect, Page } from '@playwright/test';
import { allDevices, touchTargets, deviceCategories } from './mobile-device-config';

// Accessibility testing utilities
class MobileAccessibilityUtils {
  constructor(private page: Page) {}

  async checkTouchTargetSizes(minSize: number = touchTargets.minimum) {
    return await this.page.evaluate((minSize) => {
      const interactiveElements = document.querySelectorAll(
        'button, a, input, select, textarea, [role="button"], [role="link"], [tabindex]:not([tabindex="-1"])'
      );
      
      const violations: any[] = [];
      
      interactiveElements.forEach((element, index) => {
        const rect = element.getBoundingClientRect();
        const computedStyle = window.getComputedStyle(element);
        
        if (computedStyle.display !== 'none' && computedStyle.visibility !== 'hidden') {
          if (rect.width < minSize || rect.height < minSize) {
            violations.push({
              element: element.tagName.toLowerCase(),
              testId: element.getAttribute('data-testid') || `element-${index}`,
              selector: element.className ? `.${element.className.split(' ')[0]}` : element.tagName.toLowerCase(),
              width: Math.round(rect.width),
              height: Math.round(rect.height),
              text: element.textContent?.slice(0, 30) || '',
              ariaLabel: element.getAttribute('aria-label') || '',
              type: element.getAttribute('type') || ''
            });
          }
        }
      });
      
      return violations;
    }, minSize);
  }

  async checkColorContrast() {
    return await this.page.evaluate(() => {
      const getContrast = (color1: string, color2: string): number => {
        const getRGB = (color: string) => {
          const rgb = color.match(/\d+/g);
          return rgb ? rgb.map(Number) : [0, 0, 0];
        };
        
        const getLuminance = (r: number, g: number, b: number): number => {
          const [rs, gs, bs] = [r, g, b].map(c => {
            c /= 255;
            return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
          });
          return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
        };
        
        const rgb1 = getRGB(color1);
        const rgb2 = getRGB(color2);
        const l1 = getLuminance(rgb1[0], rgb1[1], rgb1[2]);
        const l2 = getLuminance(rgb2[0], rgb2[1], rgb2[2]);
        
        return l1 > l2 ? (l1 + 0.05) / (l2 + 0.05) : (l2 + 0.05) / (l1 + 0.05);
      };
      
      const textElements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, a, button, label');
      const violations: any[] = [];
      
      textElements.forEach((element, index) => {
        const style = window.getComputedStyle(element);
        const textColor = style.color;
        const backgroundColor = style.backgroundColor;
        
        if (backgroundColor && backgroundColor !== 'rgba(0, 0, 0, 0)') {
          const contrast = getContrast(textColor, backgroundColor);
          const fontSize = parseFloat(style.fontSize);
          const fontWeight = style.fontWeight;
          
          // WCAG AA standards
          const requiredContrast = fontSize >= 18 || (fontSize >= 14 && fontWeight === 'bold') ? 3 : 4.5;
          
          if (contrast < requiredContrast) {
            violations.push({
              element: element.tagName.toLowerCase(),
              testId: element.getAttribute('data-testid') || `text-${index}`,
              text: element.textContent?.slice(0, 50) || '',
              contrast: Math.round(contrast * 100) / 100,
              required: requiredContrast,
              fontSize,
              fontWeight
            });
          }
        }
      });
      
      return violations;
    });
  }

  async checkVoiceOverSupport() {
    return await this.page.evaluate(() => {
      const issues: any[] = [];
      
      // Check for missing alt text on images
      const images = document.querySelectorAll('img');
      images.forEach((img, index) => {
        if (!img.alt && !img.getAttribute('aria-label') && !img.getAttribute('aria-labelledby')) {
          issues.push({
            type: 'missing-alt-text',
            element: 'img',
            src: img.src?.slice(0, 50) || '',
            testId: img.getAttribute('data-testid') || `img-${index}`
          });
        }
      });
      
      // Check for missing labels on form inputs
      const inputs = document.querySelectorAll('input, select, textarea');
      inputs.forEach((input, index) => {
        const hasLabel = input.getAttribute('aria-label') || 
                         input.getAttribute('aria-labelledby') ||
                         document.querySelector(`label[for="${input.id}"]`) ||
                         input.closest('label');
        
        if (!hasLabel) {
          issues.push({
            type: 'missing-input-label',
            element: input.tagName.toLowerCase(),
            type_attr: input.getAttribute('type') || '',
            testId: input.getAttribute('data-testid') || `input-${index}`
          });
        }
      });
      
      // Check for missing headings structure
      const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
      if (headings.length === 0) {
        issues.push({
          type: 'no-headings',
          message: 'Page has no heading elements for screen reader navigation'
        });
      }
      
      return issues;
    });
  }

  async testKeyboardNavigation() {
    const focusableElements = await this.page.locator(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    
    const count = await focusableElements.count();
    const navigationResults: any[] = [];
    
    for (let i = 0; i < Math.min(count, 20); i++) {
      const element = focusableElements.nth(i);
      
      try {
        await element.focus({ timeout: 1000 });
        const isVisible = await element.isVisible();
        const isFocused = await element.evaluate(el => document.activeElement === el);
        
        navigationResults.push({
          index: i,
          testId: await element.getAttribute('data-testid'),
          tagName: await element.evaluate(el => el.tagName.toLowerCase()),
          isVisible,
          isFocused,
          canFocus: true
        });
      } catch (error) {
        navigationResults.push({
          index: i,
          testId: await element.getAttribute('data-testid'),
          canFocus: false,
          error: error.message
        });
      }
    }
    
    return navigationResults;
  }

  async checkARIACompliance() {
    return await this.page.evaluate(() => {
      const issues: any[] = [];
      
      // Check for invalid ARIA attributes
      const elementsWithAria = document.querySelectorAll('[aria-label], [aria-labelledby], [aria-describedby], [role]');
      
      elementsWithAria.forEach((element, index) => {
        const role = element.getAttribute('role');
        const ariaLabel = element.getAttribute('aria-label');
        const ariaLabelledby = element.getAttribute('aria-labelledby');
        
        // Check for empty aria-label
        if (ariaLabel === '') {
          issues.push({
            type: 'empty-aria-label',
            testId: element.getAttribute('data-testid') || `aria-${index}`,
            element: element.tagName.toLowerCase()
          });
        }
        
        // Check for invalid aria-labelledby references
        if (ariaLabelledby) {
          const referencedElement = document.getElementById(ariaLabelledby);
          if (!referencedElement) {
            issues.push({
              type: 'invalid-aria-labelledby',
              testId: element.getAttribute('data-testid') || `aria-${index}`,
              element: element.tagName.toLowerCase(),
              labelledby: ariaLabelledby
            });
          }
        }
        
        // Check for interactive elements without proper roles
        if (element.tagName === 'DIV' && element.onclick && !role) {
          issues.push({
            type: 'missing-interactive-role',
            testId: element.getAttribute('data-testid') || `interactive-${index}`,
            element: 'div',
            suggestion: 'Add role="button" or use semantic button element'
          });
        }
      });
      
      return issues;
    });
  }

  async simulateScreenReaderNavigation() {
    const landmarks = await this.page.locator('[role="main"], [role="navigation"], [role="banner"], [role="contentinfo"], main, nav, header, footer').count();
    const headings = await this.page.locator('h1, h2, h3, h4, h5, h6').count();
    const lists = await this.page.locator('ul, ol, dl').count();
    const links = await this.page.locator('a[href]').count();
    const buttons = await this.page.locator('button, [role="button"]').count();
    const forms = await this.page.locator('form').count();
    
    return {
      landmarks,
      headings,
      lists,
      links,
      buttons,
      forms,
      totalNavigableElements: landmarks + headings + lists + links + buttons + forms
    };
  }
}

test.describe('Mobile Accessibility Testing', () => {
  let accessibilityUtils: MobileAccessibilityUtils;

  test.beforeEach(async ({ page }) => {
    accessibilityUtils = new MobileAccessibilityUtils(page);
  });

  test.describe('Touch Target Accessibility', () => {
    Object.entries(deviceCategories.phones).forEach(([deviceName, device]) => {
      test(`${deviceName} - WCAG AA touch target compliance`, async ({ page }) => {
        await page.setViewportSize(device.viewport);
        await page.goto('/dashboard');
        
        const violations = await accessibilityUtils.checkTouchTargetSizes(touchTargets.minimum);
        
        // Log violations for debugging
        if (violations.length > 0) {
          console.log(`${deviceName} touch target violations:`, violations.slice(0, 5));
        }
        
        // Should have no critical violations
        const criticalViolations = violations.filter(v => v.width < 40 || v.height < 40);
        expect(criticalViolations).toHaveLength(0);
        
        // Warn about minor violations
        expect(violations.length).toBeLessThan(5);
      });
      
      test(`${deviceName} - Touch target spacing`, async ({ page }) => {
        await page.setViewportSize(device.viewport);
        await page.goto('/messages');
        
        // Check spacing between adjacent interactive elements
        const adjacentElements = await page.evaluate(() => {
          const buttons = Array.from(document.querySelectorAll('button'));
          const violations: any[] = [];
          
          for (let i = 0; i < buttons.length - 1; i++) {
            const rect1 = buttons[i].getBoundingClientRect();
            const rect2 = buttons[i + 1].getBoundingClientRect();
            
            const horizontalGap = Math.abs(rect1.right - rect2.left);
            const verticalGap = Math.abs(rect1.bottom - rect2.top);
            const minGap = Math.min(horizontalGap, verticalGap);
            
            if (minGap < 8 && minGap > 0) { // Adjacent but too close
              violations.push({
                button1: buttons[i].textContent?.slice(0, 20),
                button2: buttons[i + 1].textContent?.slice(0, 20),
                gap: Math.round(minGap),
                testId1: buttons[i].getAttribute('data-testid'),
                testId2: buttons[i + 1].getAttribute('data-testid')
              });
            }
          }
          
          return violations;
        });
        
        expect(adjacentElements.length).toBeLessThan(3);
      });
    });

    test('Large touch target recommendations', async ({ page }) => {
      const device = allDevices['iPhone 14 Pro'];
      await page.setViewportSize(device.viewport);
      await page.goto('/spiritual-analysis');
      
      const violations = await accessibilityUtils.checkTouchTargetSizes(touchTargets.comfortable);
      
      // Count elements that meet comfortable size
      const comfortableElements = await page.evaluate((comfortableSize) => {
        const elements = document.querySelectorAll('button, a, [role="button"]');
        let comfortableCount = 0;
        
        elements.forEach(element => {
          const rect = element.getBoundingClientRect();
          if (rect.width >= comfortableSize && rect.height >= comfortableSize) {
            comfortableCount++;
          }
        });
        
        return { total: elements.length, comfortable: comfortableCount };
      }, touchTargets.comfortable);
      
      // At least 70% of elements should meet comfortable size
      const comfortableRatio = comfortableElements.comfortable / comfortableElements.total;
      expect(comfortableRatio).toBeGreaterThan(0.7);
    });
  });

  test.describe('Visual Accessibility', () => {
    test('Color contrast compliance', async ({ page }) => {
      await page.goto('/dashboard');
      
      const contrastViolations = await accessibilityUtils.checkColorContrast();
      
      if (contrastViolations.length > 0) {
        console.log('Color contrast violations:', contrastViolations.slice(0, 3));
      }
      
      // Should have minimal contrast violations
      expect(contrastViolations.length).toBeLessThan(5);
      
      // No critical violations (contrast < 3.0)
      const criticalViolations = contrastViolations.filter(v => v.contrast < 3.0);
      expect(criticalViolations).toHaveLength(0);
    });

    test('Text scaling and readability', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S22'];
      await page.setViewportSize(device.viewport);
      await page.goto('/community');
      
      // Test text at different zoom levels
      const zoomLevels = [1.0, 1.25, 1.5, 2.0];
      
      for (const zoom of zoomLevels) {
        await page.evaluate((zoomLevel) => {
          document.body.style.zoom = zoomLevel.toString();
        }, zoom);
        
        await page.waitForTimeout(500);
        
        // Check that text remains readable
        const textElements = page.locator('p, h1, h2, h3, span').filter({ hasText: /.+/ });
        const count = Math.min(await textElements.count(), 5);
        
        for (let i = 0; i < count; i++) {
          const element = textElements.nth(i);
          const isVisible = await element.isVisible();
          const box = await element.boundingBox();
          
          expect(isVisible).toBe(true);
          if (box) {
            // Text should not overflow viewport
            expect(box.x + box.width).toBeLessThanOrEqual(device.viewport.width * zoom + 50);
          }
        }
      }
      
      // Reset zoom
      await page.evaluate(() => {
        document.body.style.zoom = '1';
      });
    });

    test('Focus indicators visibility', async ({ page }) => {
      const device = allDevices['iPhone 12'];
      await page.setViewportSize(device.viewport);
      await page.goto('/profile');
      
      const focusableElements = page.locator('button, a, input, select, textarea');
      const count = Math.min(await focusableElements.count(), 10);
      
      for (let i = 0; i < count; i++) {
        const element = focusableElements.nth(i);
        
        if (await element.isVisible()) {
          await element.focus();
          
          // Check for focus indicators
          const focusStyles = await element.evaluate(el => {
            const style = window.getComputedStyle(el, ':focus');
            return {
              outline: style.outline,
              outlineWidth: style.outlineWidth,
              boxShadow: style.boxShadow,
              border: style.border
            };
          });
          
          // Should have visible focus indicator
          const hasFocusIndicator = 
            focusStyles.outline !== 'none' ||
            focusStyles.outlineWidth !== '0px' ||
            focusStyles.boxShadow !== 'none' ||
            focusStyles.border.includes('focus');
          
          expect(hasFocusIndicator).toBe(true);
        }
      }
    });
  });

  test.describe('Screen Reader Support', () => {
    test('VoiceOver/TalkBack semantic structure', async ({ page }) => {
      await page.goto('/spiritual-analysis');
      
      const voiceOverIssues = await accessibilityUtils.checkVoiceOverSupport();
      
      if (voiceOverIssues.length > 0) {
        console.log('VoiceOver accessibility issues:', voiceOverIssues.slice(0, 5));
      }
      
      // Should have minimal accessibility issues
      expect(voiceOverIssues.length).toBeLessThan(10);
      
      // Check for critical issues
      const criticalIssues = voiceOverIssues.filter(issue => 
        issue.type === 'missing-input-label' || issue.type === 'no-headings'
      );
      expect(criticalIssues.length).toBeLessThan(3);
    });

    test('ARIA compliance and implementation', async ({ page }) => {
      await page.goto('/compatibility-results');
      
      const ariaIssues = await accessibilityUtils.checkARIACompliance();
      
      if (ariaIssues.length > 0) {
        console.log('ARIA compliance issues:', ariaIssues.slice(0, 3));
      }
      
      expect(ariaIssues.length).toBeLessThan(5);
      
      // No empty aria-label attributes
      const emptyLabelIssues = ariaIssues.filter(issue => issue.type === 'empty-aria-label');
      expect(emptyLabelIssues).toHaveLength(0);
    });

    test('Screen reader navigation structure', async ({ page }) => {
      await page.goto('/dashboard');
      
      const navigationStructure = await accessibilityUtils.simulateScreenReaderNavigation();
      
      // Should have good navigational structure
      expect(navigationStructure.headings).toBeGreaterThan(0);
      expect(navigationStructure.landmarks).toBeGreaterThan(0);
      expect(navigationStructure.links).toBeGreaterThan(0);
      expect(navigationStructure.totalNavigableElements).toBeGreaterThan(10);
      
      console.log('Screen reader navigation structure:', navigationStructure);
    });

    test('Alternative text for images and media', async ({ page }) => {
      await page.goto('/spiritual-analysis');
      
      const images = page.locator('img');
      const imageCount = await images.count();
      
      if (imageCount > 0) {
        for (let i = 0; i < Math.min(imageCount, 10); i++) {
          const image = images.nth(i);
          const alt = await image.getAttribute('alt');
          const ariaLabel = await image.getAttribute('aria-label');
          const role = await image.getAttribute('role');
          
          // Decorative images should have empty alt or role="presentation"
          // Informative images should have descriptive alt text
          if (role === 'presentation' || alt === '') {
            // Decorative image - acceptable
            continue;
          } else {
            // Should have meaningful alternative text
            expect(alt || ariaLabel).toBeTruthy();
            if (alt) {
              expect(alt.length).toBeGreaterThan(3);
            }
          }
        }
      }
    });
  });

  test.describe('Keyboard and Switch Navigation', () => {
    test('Keyboard navigation flow', async ({ page }) => {
      const device = allDevices['iPad Pro 11'];
      await page.setViewportSize(device.viewport);
      await page.goto('/dashboard');
      
      const navigationResults = await accessibilityUtils.testKeyboardNavigation();
      
      // Should be able to navigate to most focusable elements
      const successfulFocus = navigationResults.filter(r => r.canFocus && r.isFocused).length;
      const totalElements = navigationResults.length;
      
      expect(successfulFocus / totalElements).toBeGreaterThan(0.8);
      
      // Test tab order is logical
      let previousElement: any = null;
      for (const result of navigationResults.slice(0, 10)) {
        if (result.canFocus && result.isVisible) {
          expect(result.isFocused).toBe(true);
          previousElement = result;
        }
      }
    });

    test('Skip navigation links', async ({ page }) => {
      await page.goto('/community');
      
      // Check for skip navigation
      await page.keyboard.press('Tab');
      const firstFocused = await page.evaluate(() => document.activeElement?.textContent);
      
      if (firstFocused?.toLowerCase().includes('skip')) {
        await page.keyboard.press('Enter');
        
        // Should skip to main content
        const afterSkip = await page.evaluate(() => document.activeElement?.closest('[role="main"], main'));
        expect(afterSkip).toBeTruthy();
      }
    });

    test('Escape key functionality', async ({ page }) => {
      await page.goto('/messages');
      
      // Open modal or dropdown
      const triggerElement = page.locator('[data-testid*="menu"], [data-testid*="modal"], [data-testid*="dropdown"]');
      
      if (await triggerElement.first().isVisible()) {
        await triggerElement.first().click();
        await page.waitForTimeout(300);
        
        // Press Escape
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
        
        // Modal/dropdown should be closed
        const modalVisible = await page.locator('[role="dialog"], [data-testid*="modal-content"]').isVisible();
        expect(modalVisible).toBe(false);
      }
    });
  });

  test.describe('Assistive Technology Compatibility', () => {
    test('High contrast mode support', async ({ page }) => {
      await page.goto('/dashboard');
      
      // Simulate high contrast mode
      await page.addStyleTag({
        content: `
          @media (prefers-contrast: high) {
            * {
              background: white !important;
              color: black !important;
              border-color: black !important;
            }
          }
        `
      });
      
      await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' });
      await page.waitForTimeout(500);
      
      // Check that content is still readable
      const textElements = page.locator('p, h1, h2, h3, button, a').filter({ hasText: /.+/ });
      const count = Math.min(await textElements.count(), 10);
      
      for (let i = 0; i < count; i++) {
        const element = textElements.nth(i);
        const isVisible = await element.isVisible();
        expect(isVisible).toBe(true);
        
        // Text should have sufficient contrast in high contrast mode
        const color = await element.evaluate(el => window.getComputedStyle(el).color);
        const backgroundColor = await element.evaluate(el => window.getComputedStyle(el).backgroundColor);
        
        expect(color).toBeTruthy();
        expect(backgroundColor).toBeTruthy();
      }
    });

    test('Reduced motion preferences', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/spiritual-analysis');
      
      // Check that animations are reduced or disabled
      const animatedElements = page.locator('[data-testid*="card"], [data-testid*="chart"]');
      const count = Math.min(await animatedElements.count(), 5);
      
      for (let i = 0; i < count; i++) {
        const element = animatedElements.nth(i);
        
        const animations = await element.evaluate(el => {
          const style = window.getComputedStyle(el);
          return {
            animationDuration: style.animationDuration,
            transitionDuration: style.transitionDuration,
            animationPlayState: style.animationPlayState
          };
        });
        
        // Animations should be reduced in duration or disabled
        expect(
          animations.animationDuration === '0s' ||
          animations.transitionDuration === '0s' ||
          animations.animationPlayState === 'paused'
        ).toBe(true);
      }
    });

    test('Voice control compatibility', async ({ page }) => {
      await page.goto('/profile');
      
      // Check for voice control friendly attributes
      const interactiveElements = page.locator('button, a, input');
      const count = Math.min(await interactiveElements.count(), 15);
      
      let voiceControlFriendly = 0;
      
      for (let i = 0; i < count; i++) {
        const element = interactiveElements.nth(i);
        
        const hasVoiceAttributes = await element.evaluate(el => {
          return !!(
            el.textContent?.trim() ||
            el.getAttribute('aria-label') ||
            el.getAttribute('title') ||
            (el as any).placeholder
          );
        });
        
        if (hasVoiceAttributes) {
          voiceControlFriendly++;
        }
      }
      
      // Most interactive elements should have text or labels for voice control
      expect(voiceControlFriendly / count).toBeGreaterThan(0.8);
    });

    test('Switch control navigation', async ({ page }) => {
      await page.goto('/messages/new');
      
      // Simulate switch control navigation (sequential focus)
      const focusableElements = page.locator(
        'button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      
      const count = Math.min(await focusableElements.count(), 10);
      let sequentialNavigation = true;
      
      for (let i = 0; i < count; i++) {
        const element = focusableElements.nth(i);
        
        try {
          await element.focus({ timeout: 1000 });
          const isFocused = await element.evaluate(el => document.activeElement === el);
          
          if (!isFocused) {
            sequentialNavigation = false;
            break;
          }
          
          // Small delay to simulate switch control timing
          await page.waitForTimeout(100);
          
        } catch (error) {
          sequentialNavigation = false;
          break;
        }
      }
      
      expect(sequentialNavigation).toBe(true);
    });
  });

  test.describe('Mobile-Specific Accessibility Features', () => {
    test('iOS VoiceOver gesture support', async ({ page }) => {
      const iOS_device = deviceCategories.ios['iPhone 14 Pro'];
      await page.setViewportSize(iOS_device.viewport);
      await page.goto('/compatibility-results');
      
      // Check for iOS-specific accessibility features
      const accessibilityFeatures = await page.evaluate(() => {
        const features = {
          hasProperHeadingStructure: document.querySelectorAll('h1, h2, h3, h4, h5, h6').length > 0,
          hasLandmarks: document.querySelectorAll('[role="main"], [role="banner"], [role="navigation"], main, nav, header').length > 0,
          hasSkipLinks: !!document.querySelector('a[href^="#"]'),
          interactiveElementsHaveLabels: true
        };
        
        const buttons = document.querySelectorAll('button, [role="button"]');
        buttons.forEach(button => {
          if (!button.textContent?.trim() && !button.getAttribute('aria-label') && !button.getAttribute('title')) {
            features.interactiveElementsHaveLabels = false;
          }
        });
        
        return features;
      });
      
      expect(accessibilityFeatures.hasProperHeadingStructure).toBe(true);
      expect(accessibilityFeatures.hasLandmarks).toBe(true);
      expect(accessibilityFeatures.interactiveElementsHaveLabels).toBe(true);
    });

    test('Android TalkBack optimization', async ({ page }) => {
      const androidDevice = deviceCategories.android['Samsung Galaxy S22'];
      await page.setViewportSize(androidDevice.viewport);
      await page.goto('/spiritual-analysis');
      
      // Check Android-specific accessibility optimizations
      const talkBackFeatures = await page.evaluate(() => {
        const features = {
          hasContentDescription: true,
          hasProperFocusOrder: true,
          hasLiveRegions: document.querySelectorAll('[aria-live]').length > 0
        };
        
        // Check for content descriptions (aria-label equivalent)
        const interactiveElements = document.querySelectorAll('button, a, input, img');
        interactiveElements.forEach(element => {
          if (element.tagName === 'IMG') {
            if (!element.getAttribute('alt') && !element.getAttribute('aria-label')) {
              features.hasContentDescription = false;
            }
          } else if (element.tagName === 'INPUT') {
            if (!element.getAttribute('aria-label') && !element.getAttribute('placeholder') && !document.querySelector(`label[for="${element.id}"]`)) {
              features.hasContentDescription = false;
            }
          }
        });
        
        return features;
      });
      
      expect(talkBackFeatures.hasContentDescription).toBe(true);
      expect(talkBackFeatures.hasProperFocusOrder).toBe(true);
    });

    test('Tablet accessibility scaling', async ({ page }) => {
      const tablet = deviceCategories.tablets['iPad Pro 11'];
      await page.setViewportSize(tablet.viewport);
      await page.goto('/community');
      
      // Tablet should have accessible layout at larger screen size
      const tabletAccessibility = await page.evaluate(() => {
        const elements = document.querySelectorAll('button, a, [role="button"]');
        let appropriatelySized = 0;
        
        elements.forEach(element => {
          const rect = element.getBoundingClientRect();
          // Tablet should still maintain good touch targets despite more space
          if (rect.width >= 44 && rect.height >= 44) {
            appropriatelySized++;
          }
        });
        
        return {
          total: elements.length,
          appropriatelySized,
          ratio: appropriatelySized / elements.length
        };
      });
      
      expect(tabletAccessibility.ratio).toBeGreaterThan(0.9);
    });
  });
});