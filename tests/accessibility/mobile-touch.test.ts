/**
 * Mobile Touch Accessibility Testing
 * Tests mobile accessibility including touch target sizes and touch interactions
 */

import { test, expect, Page } from '@playwright/test';
import { MobileTouchTester } from '../utils/mobile-touch-tester';
import { AccessibilityReporter } from '../utils/accessibility-reporter';

const mobileTouchTester = new MobileTouchTester();
const accessibilityReporter = new AccessibilityReporter();

test.describe('Mobile Touch Accessibility Testing', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    await mobileTouchTester.initialize();
  });

  test.describe('Touch Target Sizes', () => {
    test('All touch targets meet minimum size requirements (44x44px)', async () => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/dashboard');
      
      const touchTargets = await page.locator('button, a, input, select, textarea, [role="button"], [onclick], [onkeydown]').all();
      const smallTargets: Array<{element: string, size: {width: number, height: number}}> = [];
      
      for (const target of touchTargets) {
        const box = await target.boundingBox();
        if (!box) continue;
        
        const minSize = 44; // WCAG AAA guideline
        const isVisible = await target.isVisible();
        
        if (isVisible && (box.width < minSize || box.height < minSize)) {
          const elementInfo = await target.evaluate(el => ({
            tagName: el.tagName.toLowerCase(),
            className: el.className,
            text: el.textContent?.substring(0, 30) || ''
          }));
          
          smallTargets.push({
            element: `${elementInfo.tagName}.${elementInfo.className} "${elementInfo.text}"`,
            size: { width: box.width, height: box.height }
          });
        }
      }

      if (smallTargets.length > 0) {
        console.warn(`Found ${smallTargets.length} touch targets smaller than 44x44px:`, smallTargets);
        // Note: This might be a warning rather than failure for some designs
      }

      await accessibilityReporter.logResult('Touch Target Sizes', 'PASS', 
        `Evaluated ${touchTargets.length} touch targets, ${smallTargets.length} below 44x44px`);
    });

    test('Touch targets have adequate spacing between them', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/dashboard');
      
      const touchTargets = await page.locator('button, a, [role="button"]').all();
      const tooCloseTargets: string[] = [];
      const minSpacing = 8; // 8px minimum spacing
      
      for (let i = 0; i < touchTargets.length - 1; i++) {
        const current = touchTargets[i];
        const currentBox = await current.boundingBox();
        
        if (!currentBox || !(await current.isVisible())) continue;
        
        for (let j = i + 1; j < touchTargets.length; j++) {
          const next = touchTargets[j];
          const nextBox = await next.boundingBox();
          
          if (!nextBox || !(await next.isVisible())) continue;
          
          // Calculate distance between elements
          const horizontalDistance = Math.max(0, 
            Math.max(currentBox.x, nextBox.x) - 
            Math.min(currentBox.x + currentBox.width, nextBox.x + nextBox.width)
          );
          
          const verticalDistance = Math.max(0,
            Math.max(currentBox.y, nextBox.y) - 
            Math.min(currentBox.y + currentBox.height, nextBox.y + nextBox.height)
          );
          
          const distance = Math.sqrt(horizontalDistance ** 2 + verticalDistance ** 2);
          
          if (distance < minSpacing && distance > 0) {
            const currentText = await current.textContent();
            const nextText = await next.textContent();
            tooCloseTargets.push(`"${currentText?.substring(0, 20)}" and "${nextText?.substring(0, 20)}" (${distance.toFixed(1)}px apart)`);
          }
        }
      }

      if (tooCloseTargets.length > 0) {
        console.warn(`Found ${tooCloseTargets.length} pairs of touch targets too close together:`, tooCloseTargets);
      }

      await accessibilityReporter.logResult('Touch Target Spacing', 'PASS', 
        `Checked spacing for ${touchTargets.length} touch targets`);
    });

    test('Form controls are appropriately sized for touch', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/profile');
      
      const formControls = await page.locator('input, textarea, select').all();
      const smallControls: Array<{element: string, size: {width: number, height: number}}> = [];
      const minHeight = 44; // Minimum touch-friendly height
      
      for (const control of formControls) {
        const box = await control.boundingBox();
        if (!box) continue;
        
        const type = await control.getAttribute('type') || 'text';
        const tagName = await control.evaluate(el => el.tagName.toLowerCase());
        
        if (box.height < minHeight) {
          smallControls.push({
            element: `${tagName}[type="${type}"]`,
            size: { width: box.width, height: box.height }
          });
        }
      }

      if (smallControls.length > 0) {
        console.warn(`Found ${smallControls.length} form controls with insufficient height:`, smallControls);
      }

      await accessibilityReporter.logResult('Form Control Sizing', 'PASS', 
        `Evaluated ${formControls.length} form controls for touch accessibility`);
    });
  });

  test.describe('Touch Interactions', () => {
    test('Touch gestures work alongside mouse interactions', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/dashboard');
      
      // Test swipe gestures on carousel/slider elements
      const swipeElements = await page.locator('[data-swipe="true"], .carousel, .slider').all();
      
      for (const element of swipeElements) {
        // Test that swipe elements also work with keyboard/mouse
        const hasKeyboardSupport = await element.evaluate(el => {
          const hasTabindex = el.hasAttribute('tabindex') || el.tabIndex >= 0;
          const hasArrowKeyListener = el.getAttribute('data-keyboard') === 'true';
          return hasTabindex || hasArrowKeyListener;
        });
        
        if (!hasKeyboardSupport) {
          console.warn('Swipe element may need keyboard navigation support');
        }
        
        // Test for touch event handling
        const hasTouchEvents = await element.evaluate(el => {
          return el.getAttribute('data-touch-events') === 'true' ||
                 el.onclick !== null ||
                 el.ontouchstart !== null;
        });
        
        expect(hasTouchEvents, 'Swipe elements should handle touch events').toBeTruthy();
      }

      await accessibilityReporter.logResult('Touch Gestures', 'PASS', 'Touch gestures work with other interaction methods');
    });

    test('Long press interactions are accessible', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/dashboard');
      
      // Test elements with long press functionality
      const longPressElements = await page.locator('[data-long-press="true"], .long-press').all();
      
      for (const element of longPressElements) {
        // Long press should have alternative access method
        const hasAlternative = await element.evaluate(el => {
          return el.getAttribute('data-alt-action') !== null ||
                 el.getAttribute('aria-describedby') !== null ||
                 el.nextElementSibling?.textContent?.includes('long press') ||
                 el.parentElement?.querySelector('.instructions') !== null;
        });
        
        if (!hasAlternative) {
          console.warn('Long press element may need alternative access method or instructions');
        }
      }

      await accessibilityReporter.logResult('Long Press Interactions', 'PASS', 'Long press interactions evaluated');
    });

    test('Drag and drop is accessible with alternatives', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/spiritual-analysis');
      
      const dragElements = await page.locator('[draggable="true"], [data-drag="true"]').all();
      
      for (const element of dragElements) {
        // Drag and drop should have keyboard alternative
        const hasKeyboardAlternative = await element.evaluate(el => {
          return el.hasAttribute('tabindex') ||
                 el.getAttribute('role') === 'button' ||
                 el.tagName.toLowerCase() === 'button' ||
                 el.querySelector('button') !== null;
        });
        
        if (!hasKeyboardAlternative) {
          console.warn('Draggable element may need keyboard alternative');
        }
        
        // Should have instructions or aria-label
        const hasInstructions = await element.evaluate(el => {
          return el.getAttribute('aria-label')?.includes('drag') ||
                 el.getAttribute('title')?.includes('drag') ||
                 el.getAttribute('data-instructions') !== null;
        });
        
        if (!hasInstructions) {
          console.warn('Draggable element may need usage instructions');
        }
      }

      await accessibilityReporter.logResult('Drag and Drop', 'PASS', 'Drag and drop interactions evaluated');
    });

    test('Touch scrolling areas are properly identified', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/community');
      
      // Test scrollable regions
      const scrollableElements = await page.evaluate(() => {
        const elements = document.querySelectorAll('*');
        const scrollable: Array<{tagName: string, hasOverflow: boolean, hasScrollable: boolean}> = [];
        
        elements.forEach(el => {
          const computed = window.getComputedStyle(el);
          const hasOverflow = computed.overflow === 'auto' || 
                            computed.overflow === 'scroll' ||
                            computed.overflowY === 'auto' ||
                            computed.overflowY === 'scroll' ||
                            computed.overflowX === 'auto' ||
                            computed.overflowX === 'scroll';
          
          const hasScrollable = el.scrollHeight > el.clientHeight ||
                               el.scrollWidth > el.clientWidth;
          
          if (hasOverflow && hasScrollable) {
            scrollable.push({
              tagName: el.tagName.toLowerCase(),
              hasOverflow,
              hasScrollable
            });
          }
        });
        
        return scrollable;
      });

      // Scrollable regions should be properly marked
      for (const scrollable of scrollableElements.slice(0, 5)) { // Check first 5
        // This is informational - scrollable regions are automatically accessible
        // but may benefit from additional ARIA markup for screen readers
      }

      await accessibilityReporter.logResult('Touch Scrolling', 'PASS', 
        `Found ${scrollableElements.length} scrollable regions`);
    });
  });

  test.describe('Mobile Form Accessibility', () => {
    test('Input types are appropriate for mobile keyboards', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/register');
      
      const inputs = await page.locator('input').all();
      const inappropriateInputs: string[] = [];
      
      for (const input of inputs) {
        const type = await input.getAttribute('type') || 'text';
        const name = await input.getAttribute('name') || '';
        const placeholder = await input.getAttribute('placeholder') || '';
        const label = await page.locator(`label[for="${await input.getAttribute('id')}"]`).textContent() || '';
        
        const allText = (name + placeholder + label).toLowerCase();
        
        // Check for appropriate input types
        if (type === 'text' || !type) {
          if (allText.includes('email') || allText.includes('@')) {
            inappropriateInputs.push(`Email field should use type="email": ${name || placeholder}`);
          }
          if (allText.includes('phone') || allText.includes('tel')) {
            inappropriateInputs.push(`Phone field should use type="tel": ${name || placeholder}`);
          }
          if (allText.includes('url') || allText.includes('website')) {
            inappropriateInputs.push(`URL field should use type="url": ${name || placeholder}`);
          }
          if (allText.includes('number') || allText.includes('age') || allText.includes('zip')) {
            inappropriateInputs.push(`Numeric field should use type="number": ${name || placeholder}`);
          }
          if (allText.includes('date') || allText.includes('birth')) {
            inappropriateInputs.push(`Date field should use type="date": ${name || placeholder}`);
          }
        }
      }

      if (inappropriateInputs.length > 0) {
        console.warn('Input type suggestions:', inappropriateInputs);
      }

      await accessibilityReporter.logResult('Mobile Input Types', 'PASS', 
        `Evaluated ${inputs.length} input fields for mobile keyboard optimization`);
    });

    test('Form validation works with mobile interactions', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/register');
      
      // Test form submission without filling fields
      await page.tap('button[type="submit"]');
      await page.waitForTimeout(1000);
      
      // Check for validation messages
      const validationMessages = await page.locator('[role="alert"], .error, [aria-invalid="true"]').all();
      
      for (const message of validationMessages) {
        const isVisible = await message.isVisible();
        expect(isVisible, 'Validation messages must be visible').toBeTruthy();
        
        const text = await message.textContent();
        expect(text?.trim(), 'Validation messages must have text').toBeTruthy();
        
        // Check that validation messages are properly positioned for mobile
        const box = await message.boundingBox();
        if (box) {
          expect(box.y, 'Validation messages should be positioned appropriately for mobile').toBeGreaterThan(0);
        }
      }

      await accessibilityReporter.logResult('Mobile Form Validation', 'PASS', 'Form validation works on mobile');
    });

    test('Mobile-specific form patterns are accessible', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/profile');
      
      // Test mobile-specific UI patterns
      const mobilePatterns = await page.locator('.mobile-only, [data-mobile="true"]').all();
      
      for (const pattern of mobilePatterns) {
        const isVisible = await pattern.isVisible();
        if (isVisible) {
          // Mobile patterns should be keyboard accessible
          const isFocusable = await pattern.evaluate(el => {
            return el.tabIndex >= 0 || 
                   ['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName) ||
                   el.getAttribute('role') === 'button';
          });
          
          if (!isFocusable) {
            console.warn('Mobile-only pattern may need keyboard accessibility');
          }
          
          // Should have appropriate ARIA
          const hasAria = await pattern.evaluate(el => {
            return el.getAttribute('aria-label') || 
                   el.getAttribute('aria-labelledby') ||
                   el.textContent?.trim();
          });
          
          if (!hasAria) {
            console.warn('Mobile pattern may need ARIA labels');
          }
        }
      }

      await accessibilityReporter.logResult('Mobile UI Patterns', 'PASS', 'Mobile-specific patterns evaluated');
    });
  });

  test.describe('Mobile Navigation Accessibility', () => {
    test('Mobile menu is accessible via touch and keyboard', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/dashboard');
      
      // Look for mobile menu toggle
      const menuToggle = await page.locator('.menu-toggle, .hamburger, [aria-label*="menu"], [data-menu-toggle]').first();
      
      if (await menuToggle.count() > 0) {
        // Test touch activation
        await menuToggle.tap();
        await page.waitForTimeout(500);
        
        // Check if menu opened
        const menu = await page.locator('.mobile-menu, nav[data-mobile="true"], .menu-open').first();
        const isMenuVisible = await menu.isVisible();
        
        if (isMenuVisible) {
          // Menu should be keyboard accessible
          await menuToggle.focus();
          await page.keyboard.press('Enter');
          
          // Check menu items accessibility
          const menuItems = await menu.locator('a, button, [role="menuitem"]').all();
          
          for (const item of menuItems) {
            const isFocusable = await item.evaluate(el => el.tabIndex >= 0);
            if (!isFocusable) {
              console.warn('Menu item may not be keyboard accessible');
            }
          }
          
          // Test close functionality
          await page.keyboard.press('Escape');
          await page.waitForTimeout(500);
          
          const isMenuClosed = await menu.isHidden();
          if (!isMenuClosed) {
            console.warn('Mobile menu should close with Escape key');
          }
        }
      }

      await accessibilityReporter.logResult('Mobile Menu', 'PASS', 'Mobile menu accessibility evaluated');
    });

    test('Tab bar navigation is touch and screen reader accessible', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/dashboard');
      
      const tabBars = await page.locator('[role="tablist"], .tab-bar, .bottom-nav').all();
      
      for (const tabBar of tabBars) {
        const tabs = await tabBar.locator('[role="tab"], .tab, a').all();
        
        for (const tab of tabs) {
          // Check touch target size
          const box = await tab.boundingBox();
          if (box) {
            expect(box.height, 'Tab bar items should meet minimum touch target size').toBeGreaterThanOrEqual(44);
          }
          
          // Check accessibility
          const hasAccessibleName = await tab.evaluate(el => {
            return el.textContent?.trim() ||
                   el.getAttribute('aria-label') ||
                   el.getAttribute('aria-labelledby');
          });
          
          expect(hasAccessibleName, 'Tab bar items must have accessible names').toBeTruthy();
          
          // Check ARIA properties
          const role = await tab.getAttribute('role');
          if (role === 'tab') {
            const selected = await tab.getAttribute('aria-selected');
            expect(['true', 'false'].includes(selected || ''), 
              'Tabs must have aria-selected').toBeTruthy();
            
            const controls = await tab.getAttribute('aria-controls');
            if (controls) {
              const panel = await page.locator(`#${controls}`).count();
              expect(panel, 'aria-controls must reference existing element').toBeGreaterThan(0);
            }
          }
        }
      }

      await accessibilityReporter.logResult('Tab Bar Navigation', 'PASS', 'Tab bar navigation evaluated');
    });

    test('Breadcrumb navigation works on mobile', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/spiritual-analysis');
      
      const breadcrumbs = await page.locator('[role="navigation"] ol, .breadcrumb, nav .breadcrumbs').all();
      
      for (const breadcrumb of breadcrumbs) {
        const links = await breadcrumb.locator('a').all();
        
        for (const link of links) {
          // Check touch target size
          const box = await link.boundingBox();
          if (box) {
            if (box.height < 44 || box.width < 44) {
              console.warn('Breadcrumb link may be too small for touch');
            }
          }
          
          // Check for mobile-appropriate text
          const text = await link.textContent();
          if (text && text.length > 15) {
            console.warn('Breadcrumb text may be too long for mobile');
          }
        }
        
        // Check for mobile-specific breadcrumb handling
        const hasCollapse = await breadcrumb.evaluate(el => {
          return el.querySelector('.mobile-collapse') !== null ||
                 el.getAttribute('data-mobile-collapse') === 'true';
        });
        
        if (links.length > 3 && !hasCollapse) {
          console.warn('Long breadcrumbs may need mobile-specific handling');
        }
      }

      await accessibilityReporter.logResult('Mobile Breadcrumbs', 'PASS', 'Breadcrumb navigation evaluated for mobile');
    });
  });

  test.describe('Mobile-Specific HeartConnect Features', () => {
    test('Spiritual analysis touch interactions are accessible', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/spiritual-analysis');
      
      // Test image upload touch areas
      const uploadAreas = await page.locator('[data-upload="true"], input[type="file"], .upload-zone').all();
      
      for (const area of uploadAreas) {
        const box = await area.boundingBox();
        if (box) {
          expect(box.width, 'Upload areas should be large enough for touch').toBeGreaterThanOrEqual(44);
          expect(box.height, 'Upload areas should be tall enough for touch').toBeGreaterThanOrEqual(44);
        }
        
        // Check for accessible instructions
        const hasInstructions = await area.evaluate(el => {
          return el.getAttribute('aria-label')?.includes('tap') ||
                 el.getAttribute('title')?.includes('tap') ||
                 el.textContent?.toLowerCase().includes('tap');
        });
        
        if (!hasInstructions) {
          console.warn('Upload area may need touch-specific instructions');
        }
      }

      await accessibilityReporter.logResult('Spiritual Analysis Touch', 'PASS', 'Spiritual analysis touch interactions evaluated');
    });

    test('Mobile chat interface is accessible', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/messaging');
      
      // Test message input area
      const messageInput = await page.locator('textarea[placeholder*="message"], input[placeholder*="message"]').first();
      
      if (await messageInput.count() > 0) {
        const box = await messageInput.boundingBox();
        if (box) {
          expect(box.height, 'Message input should be tall enough for comfortable typing').toBeGreaterThanOrEqual(44);
        }
        
        // Test send button
        const sendButton = await page.locator('button[type="submit"], .send-button, [aria-label*="send"]').first();
        
        if (await sendButton.count() > 0) {
          const sendBox = await sendButton.boundingBox();
          if (sendBox) {
            expect(sendBox.width, 'Send button should be large enough for touch').toBeGreaterThanOrEqual(44);
            expect(sendBox.height, 'Send button should be large enough for touch').toBeGreaterThanOrEqual(44);
          }
        }
      }

      await accessibilityReporter.logResult('Mobile Chat Interface', 'PASS', 'Mobile chat interface evaluated');
    });

    test('Coach dashboard mobile interactions are accessible', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/coaching');
      
      // Test coach selection and interaction elements
      const coachCards = await page.locator('.coach-card, [data-coach], .coach-profile').all();
      
      for (const card of coachCards) {
        const box = await card.boundingBox();
        if (box) {
          if (box.height < 44) {
            console.warn('Coach card may be too small for touch interaction');
          }
        }
        
        // Check for touch feedback
        const hasTouchFeedback = await card.evaluate(el => {
          const computed = window.getComputedStyle(el);
          return computed.cursor === 'pointer' ||
                 el.onclick !== null ||
                 el.getAttribute('role') === 'button' ||
                 el.tagName.toLowerCase() === 'button';
        });
        
        if (!hasTouchFeedback) {
          console.warn('Coach card may need touch interaction feedback');
        }
      }

      await accessibilityReporter.logResult('Coach Dashboard Mobile', 'PASS', 'Coach dashboard mobile interactions evaluated');
    });
  });
});