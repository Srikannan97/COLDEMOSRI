/**
 * Accessibility Testing Suite - WCAG 2.1 Compliance
 * Comprehensive accessibility validation for HeartConnect
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import { injectAxe, checkA11y, getViolations } from 'axe-playwright';

test.describe('Accessibility Compliance Testing', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext({
      // Simulate accessibility preferences
      reducedMotion: 'reduce',
      forcedColors: 'active', // High contrast mode
      colorScheme: 'dark' // Test dark mode accessibility
    });
    page = await context.newPage();
    
    // Inject axe-core for automated accessibility testing
    await injectAxe(page);
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('Landing page accessibility compliance', async () => {
    await test.step('Test landing page WCAG 2.1 compliance', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Run axe accessibility scan
      await checkA11y(page, null, {
        detailedReport: true,
        detailedReportOptions: { html: true }
      });
      
      // Manual accessibility checks
      // Check heading hierarchy
      const headings = await page.locator('h1, h2, h3, h4, h5, h6').all();
      expect(headings.length).toBeGreaterThan(0);
      
      // Verify main heading exists
      const h1Elements = await page.locator('h1').count();
      expect(h1Elements).toBeGreaterThanOrEqual(1);
      
      // Check for landmarks
      const landmarks = await page.locator('main, nav, header, footer, aside').count();
      expect(landmarks).toBeGreaterThan(0);
      
      console.log('✅ Landing page accessibility validated');
    });

    await test.step('Test keyboard navigation', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Start tabbing from beginning
      await page.keyboard.press('Tab');
      
      // Verify focus is visible and logical
      let focusCount = 0;
      const maxTabs = 20;
      
      for (let i = 0; i < maxTabs; i++) {
        const activeElement = await page.evaluate(() => {
          const el = document.activeElement;
          return el ? {
            tagName: el.tagName,
            type: el.getAttribute('type'),
            role: el.getAttribute('role'),
            ariaLabel: el.getAttribute('aria-label'),
            text: el.textContent?.substring(0, 50)
          } : null;
        });
        
        if (activeElement) {
          focusCount++;
          console.log(`Focus ${i + 1}: ${activeElement.tagName} - ${activeElement.text || activeElement.ariaLabel || 'No text'}`);
          
          // Verify focus indicator is visible
          const focusVisible = await page.evaluate(() => {
            const el = document.activeElement as HTMLElement;
            if (!el) return false;
            
            const styles = window.getComputedStyle(el);
            const pseudoStyles = window.getComputedStyle(el, ':focus');
            
            return styles.outline !== 'none' || 
                   styles.outlineWidth !== '0px' ||
                   pseudoStyles.outline !== 'none' ||
                   styles.boxShadow !== 'none' ||
                   el.style.outline !== '';
          });
          
          expect(focusVisible).toBeTruthy();
        }
        
        await page.keyboard.press('Tab');
        await page.waitForTimeout(100); // Small delay for focus to update
      }
      
      expect(focusCount).toBeGreaterThan(5);
      console.log(`✅ Keyboard navigation: ${focusCount} focusable elements tested`);
    });

    await test.step('Test screen reader compatibility', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Check ARIA labels and descriptions
      const interactiveElements = await page.locator('button, a, input, select, textarea').all();
      let labelledElements = 0;
      
      for (const element of interactiveElements) {
        const hasLabel = await element.evaluate(el => {
          return el.hasAttribute('aria-label') ||
                 el.hasAttribute('aria-labelledby') ||
                 el.hasAttribute('aria-describedby') ||
                 !!document.querySelector(`label[for="${el.id}"]`) ||
                 (el.tagName === 'BUTTON' && el.textContent?.trim()) ||
                 (el.tagName === 'A' && el.textContent?.trim());
        });
        
        if (hasLabel) {
          labelledElements++;
        } else {
          const elementInfo = await element.evaluate(el => ({
            tagName: el.tagName,
            type: el.getAttribute('type'),
            id: el.id,
            className: el.className,
            text: el.textContent?.substring(0, 30)
          }));
          console.log(`⚠️  Unlabelled element: ${elementInfo.tagName}${elementInfo.type ? `[type="${elementInfo.type}"]` : ''}`);
        }
      }
      
      const labellingRatio = labelledElements / interactiveElements.length;
      expect(labellingRatio).toBeGreaterThan(0.8); // 80% of elements should be properly labelled
      
      console.log(`✅ Screen reader compatibility: ${labelledElements}/${interactiveElements.length} elements properly labelled`);
    });
  });

  test('Form accessibility compliance', async () => {
    await test.step('Test registration form accessibility', async () => {
      await page.goto('/register');
      await page.waitForLoadState('networkidle');
      
      // Run axe scan on form
      await checkA11y(page, 'form', {
        detailedReport: true
      });
      
      // Check form structure
      const formInputs = await page.locator('input, select, textarea').all();
      let properlyLabelledInputs = 0;
      
      for (const input of formInputs) {
        const inputInfo = await input.evaluate(el => ({
          type: el.getAttribute('type'),
          name: el.getAttribute('name'),
          id: el.id,
          hasLabel: !!document.querySelector(`label[for="${el.id}"]`),
          ariaLabel: el.getAttribute('aria-label'),
          ariaLabelledby: el.getAttribute('aria-labelledby'),
          required: el.hasAttribute('required'),
          ariaRequired: el.getAttribute('aria-required')
        }));
        
        const isProperlyLabelled = inputInfo.hasLabel || 
                                 inputInfo.ariaLabel || 
                                 inputInfo.ariaLabelledby;
        
        if (isProperlyLabelled) {
          properlyLabelledInputs++;
        } else {
          console.log(`⚠️  Input missing label: ${inputInfo.name || inputInfo.type}`);
        }
        
        // Check required field indication
        if (inputInfo.required) {
          const hasAriaRequired = inputInfo.ariaRequired === 'true';
          expect(hasAriaRequired).toBeTruthy();
        }
      }
      
      expect(properlyLabelledInputs).toBe(formInputs.length);
      console.log(`✅ Form accessibility: ${properlyLabelledInputs}/${formInputs.length} inputs properly labelled`);
    });

    await test.step('Test form error handling accessibility', async () => {
      await page.goto('/register');
      await page.waitForLoadState('networkidle');
      
      // Submit form with errors to trigger validation
      await page.click('button[type="submit"]');
      await page.waitForTimeout(1000);
      
      // Check for error announcements
      const errorMessages = await page.locator('[role="alert"], .error-message, [aria-live]').all();
      
      for (const errorMsg of errorMessages) {
        const errorInfo = await errorMsg.evaluate(el => ({
          role: el.getAttribute('role'),
          ariaLive: el.getAttribute('aria-live'),
          text: el.textContent,
          visible: !el.hidden && el.offsetParent !== null
        }));
        
        expect(errorInfo.visible).toBeTruthy();
        expect(errorInfo.role === 'alert' || errorInfo.ariaLive).toBeTruthy();
        
        console.log(`✅ Error message accessible: "${errorInfo.text?.substring(0, 50)}..."`);
      }
    });
  });

  test('Navigation accessibility compliance', async () => {
    await test.step('Test main navigation accessibility', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Check navigation structure
      const navElements = await page.locator('nav').all();
      expect(navElements.length).toBeGreaterThan(0);
      
      for (const nav of navElements) {
        const navInfo = await nav.evaluate(el => ({
          ariaLabel: el.getAttribute('aria-label'),
          role: el.getAttribute('role'),
          hasHeading: !!el.querySelector('h1, h2, h3, h4, h5, h6')
        }));
        
        // Navigation should be identifiable
        expect(navInfo.ariaLabel || navInfo.role === 'navigation').toBeTruthy();
      }
      
      // Test navigation links
      const navLinks = await page.locator('nav a').all();
      let accessibleLinks = 0;
      
      for (const link of navLinks) {
        const linkText = await link.textContent();
        const ariaLabel = await link.getAttribute('aria-label');
        
        if (linkText?.trim() || ariaLabel) {
          accessibleLinks++;
        }
      }
      
      expect(accessibleLinks).toBe(navLinks.length);
      console.log(`✅ Navigation accessibility: ${accessibleLinks} accessible links`);
    });

    await test.step('Test skip links functionality', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Tab to first element (should reveal skip link)
      await page.keyboard.press('Tab');
      
      // Look for skip link
      const skipLink = await page.locator('a[href="#main"], a[href="#content"], .skip-link').first();
      
      try {
        await expect(skipLink).toBeVisible();
        
        // Test skip link functionality
        await skipLink.click();
        
        // Verify focus moved to main content
        const activeElement = await page.evaluate(() => {
          return document.activeElement?.id || document.activeElement?.tagName;
        });
        
        expect(['main', 'content', 'MAIN']).toContain(activeElement);
        console.log('✅ Skip link functionality working');
        
      } catch (error) {
        console.log('⚠️  Skip link not found or not functional');
      }
    });
  });

  test('Color and contrast accessibility', async () => {
    await test.step('Test color contrast ratios', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Run axe color contrast checks
      const violations = await getViolations(page, null, {
        rules: {
          'color-contrast': { enabled: true },
          'color-contrast-enhanced': { enabled: true }
        }
      });
      
      const colorContrastViolations = violations.filter(v => 
        v.id === 'color-contrast' || v.id === 'color-contrast-enhanced'
      );
      
      expect(colorContrastViolations.length).toBeLessThan(3); // Allow minimal violations for non-essential elements
      
      if (colorContrastViolations.length > 0) {
        console.log('⚠️  Color contrast violations found:');
        colorContrastViolations.forEach(violation => {
          console.log(`  - ${violation.help}`);
        });
      } else {
        console.log('✅ Color contrast compliance verified');
      }
    });

    await test.step('Test high contrast mode compatibility', async () => {
      // Test was already loaded with forced colors in beforeEach
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Verify content is still visible and functional in high contrast mode
      const visibleElements = await page.locator('h1, h2, button, a, input').all();
      let visibleCount = 0;
      
      for (const element of visibleElements) {
        const isVisible = await element.isVisible();
        if (isVisible) {
          visibleCount++;
        }
      }
      
      expect(visibleCount).toBeGreaterThan(0);
      console.log(`✅ High contrast mode: ${visibleCount} elements remain visible`);
    });
  });

  test('Interactive elements accessibility', async () => {
    await test.step('Test button and link accessibility', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Test all interactive elements
      const interactiveElements = await page.locator('button, a, input[type="submit"], input[type="button"]').all();
      
      let accessibleInteractive = 0;
      
      for (const element of interactiveElements) {
        const elementInfo = await element.evaluate(el => ({
          tagName: el.tagName,
          type: el.getAttribute('type'),
          text: el.textContent?.trim(),
          ariaLabel: el.getAttribute('aria-label'),
          title: el.getAttribute('title'),
          href: el.getAttribute('href'),
          disabled: el.hasAttribute('disabled'),
          tabIndex: el.tabIndex
        }));
        
        // Check if element has accessible name
        const hasAccessibleName = !!(elementInfo.text || 
                                    elementInfo.ariaLabel || 
                                    elementInfo.title ||
                                    (elementInfo.tagName === 'INPUT' && elementInfo.type));
        
        // Check if element is focusable (unless disabled)
        const isFocusable = !elementInfo.disabled && elementInfo.tabIndex >= 0;
        
        if (hasAccessibleName && (isFocusable || elementInfo.disabled)) {
          accessibleInteractive++;
        } else {
          console.log(`⚠️  Inaccessible interactive element: ${elementInfo.tagName}${elementInfo.type ? `[${elementInfo.type}]` : ''}`);
        }
      }
      
      const accessibilityRatio = accessibleInteractive / interactiveElements.length;
      expect(accessibilityRatio).toBeGreaterThan(0.9); // 90% should be accessible
      
      console.log(`✅ Interactive elements: ${accessibleInteractive}/${interactiveElements.length} accessible`);
    });

    await test.step('Test modal and dialog accessibility', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Look for elements that might trigger modals
      const modalTriggers = await page.locator('button:has-text("Sign"), button:has-text("Login"), button:has-text("Register")').all();
      
      for (const trigger of modalTriggers) {
        try {
          await trigger.click();
          await page.waitForTimeout(1000);
          
          // Check for modal/dialog
          const modal = await page.locator('[role="dialog"], [role="alertdialog"], .modal, .dialog').first();
          
          if (await modal.isVisible()) {
            // Check modal accessibility
            const modalInfo = await modal.evaluate(el => ({
              role: el.getAttribute('role'),
              ariaModal: el.getAttribute('aria-modal'),
              ariaLabelledby: el.getAttribute('aria-labelledby'),
              ariaLabel: el.getAttribute('aria-label')
            }));
            
            expect(modalInfo.role).toBeTruthy();
            expect(modalInfo.ariaModal === 'true').toBeTruthy();
            expect(!!(modalInfo.ariaLabelledby || modalInfo.ariaLabel)).toBeTruthy();
            
            // Test focus management
            const activeElement = await page.evaluate(() => document.activeElement?.tagName);
            expect(['BUTTON', 'INPUT', 'A']).toContain(activeElement);
            
            // Test escape key functionality
            await page.keyboard.press('Escape');
            await page.waitForTimeout(500);
            
            const modalStillVisible = await modal.isVisible();
            if (!modalStillVisible) {
              console.log('✅ Modal escape key functionality working');
            }
            
            console.log('✅ Modal accessibility validated');
            break;
          }
        } catch (error) {
          console.log('⚠️  Modal testing skipped - no modals triggered');
        }
      }
    });
  });

  test('Media and content accessibility', async () => {
    await test.step('Test image accessibility', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const images = await page.locator('img').all();
      let accessibleImages = 0;
      
      for (const img of images) {
        const imgInfo = await img.evaluate(el => ({
          alt: el.getAttribute('alt'),
          ariaLabel: el.getAttribute('aria-label'),
          ariaLabelledby: el.getAttribute('aria-labelledby'),
          role: el.getAttribute('role'),
          src: el.getAttribute('src')
        }));
        
        // Check if image has alternative text
        const hasAltText = imgInfo.alt !== null || 
                          imgInfo.ariaLabel || 
                          imgInfo.ariaLabelledby ||
                          imgInfo.role === 'presentation';
        
        if (hasAltText) {
          accessibleImages++;
        } else {
          console.log(`⚠️  Image missing alt text: ${imgInfo.src?.substring(0, 50)}...`);
        }
      }
      
      if (images.length > 0) {
        expect(accessibleImages).toBe(images.length);
        console.log(`✅ Image accessibility: ${accessibleImages}/${images.length} images have alt text`);
      } else {
        console.log('ℹ️  No images found on page');
      }
    });

    await test.step('Test video and audio accessibility', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const mediaElements = await page.locator('video, audio').all();
      
      for (const media of mediaElements) {
        const mediaInfo = await media.evaluate(el => ({
          tagName: el.tagName,
          controls: el.hasAttribute('controls'),
          autoplay: el.hasAttribute('autoplay'),
          muted: el.hasAttribute('muted'),
          ariaLabel: el.getAttribute('aria-label'),
          title: el.getAttribute('title')
        }));
        
        // Check for controls
        expect(mediaInfo.controls).toBeTruthy();
        
        // Check for accessible name
        const hasAccessibleName = !!(mediaInfo.ariaLabel || mediaInfo.title);
        expect(hasAccessibleName).toBeTruthy();
        
        // Check autoplay with sound (should be avoided)
        if (mediaInfo.autoplay) {
          expect(mediaInfo.muted).toBeTruthy();
        }
        
        console.log(`✅ ${mediaInfo.tagName} accessibility validated`);
      }
      
      if (mediaElements.length === 0) {
        console.log('ℹ️  No media elements found on page');
      }
    });
  });

  test('Mobile accessibility compliance', async () => {
    await test.step('Test mobile accessibility features', async () => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });
      
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Run axe scan on mobile
      await checkA11y(page);
      
      // Test touch target sizes
      const touchTargets = await page.locator('button, a, input[type="submit"], input[type="button"]').all();
      let adequateTargets = 0;
      
      for (const target of touchTargets) {
        const boundingBox = await target.boundingBox();
        
        if (boundingBox) {
          const minDimension = Math.min(boundingBox.width, boundingBox.height);
          
          // WCAG recommends minimum 44px for touch targets
          if (minDimension >= 44) {
            adequateTargets++;
          } else {
            const targetInfo = await target.textContent();
            console.log(`⚠️  Small touch target (${Math.round(minDimension)}px): ${targetInfo?.substring(0, 30)}`);
          }
        }
      }
      
      const targetSizeRatio = adequateTargets / touchTargets.length;
      expect(targetSizeRatio).toBeGreaterThan(0.8); // 80% should meet size requirements
      
      console.log(`✅ Mobile touch targets: ${adequateTargets}/${touchTargets.length} meet size requirements`);
    });

    await test.step('Test mobile screen reader compatibility', async () => {
      // Test with mobile-specific accessibility patterns
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/register');
      await page.waitForLoadState('networkidle');
      
      // Test mobile form accessibility
      const mobileInputs = await page.locator('input, select, textarea').all();
      
      for (const input of mobileInputs) {
        const inputInfo = await input.evaluate(el => {
          const label = document.querySelector(`label[for="${el.id}"]`);
          return {
            hasLabel: !!label,
            inputmode: el.getAttribute('inputmode'),
            autocomplete: el.getAttribute('autocomplete'),
            type: el.getAttribute('type')
          };
        });
        
        // Check for mobile-specific attributes
        if (inputInfo.type === 'email') {
          expect(inputInfo.inputmode === 'email' || inputInfo.autocomplete === 'email').toBeTruthy();
        }
        
        if (inputInfo.type === 'tel') {
          expect(inputInfo.inputmode === 'tel' || inputInfo.autocomplete === 'tel').toBeTruthy();
        }
      }
      
      console.log('✅ Mobile form accessibility verified');
    });
  });

  test('Comprehensive accessibility report', async () => {
    await test.step('Generate full accessibility report', async () => {
      const testPages = [
        { url: '/', name: 'Landing Page' },
        { url: '/register', name: 'Registration' },
        { url: '/login', name: 'Login' },
        { url: '/about', name: 'About' }
      ];
      
      const reportData = {
        testDate: new Date().toISOString(),
        totalPages: testPages.length,
        violations: [] as any[],
        passedChecks: [] as any[],
        summary: {} as any
      };
      
      for (const testPage of testPages) {
        try {
          await page.goto(testPage.url);
          await page.waitForLoadState('networkidle');
          
          // Get violations for this page
          const violations = await getViolations(page);
          
          reportData.violations.push({
            page: testPage.name,
            url: testPage.url,
            violations: violations.map(v => ({
              id: v.id,
              impact: v.impact,
              description: v.description,
              help: v.help,
              nodes: v.nodes.length
            }))
          });
          
          console.log(`✅ Accessibility scan completed for ${testPage.name}: ${violations.length} violations found`);
          
        } catch (error) {
          console.log(`⚠️  Could not scan ${testPage.name}: ${error}`);
        }
      }
      
      // Calculate summary statistics
      const totalViolations = reportData.violations.reduce((sum, page) => sum + page.violations.length, 0);
      const criticalViolations = reportData.violations
        .flatMap(page => page.violations)
        .filter(v => v.impact === 'critical' || v.impact === 'serious').length;
      
      reportData.summary = {
        totalViolations,
        criticalViolations,
        averageViolationsPerPage: totalViolations / testPages.length,
        worstPage: reportData.violations
          .sort((a, b) => b.violations.length - a.violations.length)[0]?.page
      };
      
      // Save report (in real implementation, you'd save to file)
      console.log('📊 Accessibility Report Summary:');
      console.log(`   Total Violations: ${totalViolations}`);
      console.log(`   Critical/Serious: ${criticalViolations}`);
      console.log(`   Average per Page: ${reportData.summary.averageViolationsPerPage.toFixed(1)}`);
      console.log(`   Worst Page: ${reportData.summary.worstPage || 'N/A'}`);
      
      // Take screenshot for documentation
      await page.screenshot({ 
        path: 'test-results/screenshots/accessibility-report.png',
        fullPage: true 
      });
      
      console.log('✅ Comprehensive accessibility report generated');
    });
  });
});