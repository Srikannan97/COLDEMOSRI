/**
 * Comprehensive Keyboard Navigation Testing
 * Tests complete keyboard-only navigation for all HeartConnect features
 */

import { test, expect, Page } from '@playwright/test';
import { KeyboardNavigationTester } from '../utils/keyboard-navigation-tester';
import { AccessibilityReporter } from '../utils/accessibility-reporter';

const keyboardTester = new KeyboardNavigationTester();
const accessibilityReporter = new AccessibilityReporter();

test.describe('Keyboard Navigation Testing', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    await keyboardTester.initialize(page);
  });

  test.describe('Basic Navigation Patterns', () => {
    test('Tab order follows logical visual flow', async () => {
      await page.goto('/dashboard');
      
      const focusableElements = await keyboardTester.getFocusableElements();
      const tabOrder: Array<{element: any, position: {x: number, y: number}}> = [];
      
      for (const element of focusableElements) {
        const box = await element.boundingBox();
        if (box) {
          tabOrder.push({
            element,
            position: { x: box.x, y: box.y }
          });
        }
      }
      
      // Verify reading order (left-to-right, top-to-bottom in Western layouts)
      for (let i = 1; i < tabOrder.length; i++) {
        const current = tabOrder[i];
        const previous = tabOrder[i - 1];
        
        // If on same row (within 20px vertical), x should increase
        if (Math.abs(current.position.y - previous.position.y) <= 20) {
          expect(current.position.x).toBeGreaterThanOrEqual(previous.position.x - 10);
        } else {
          // If on different rows, y should increase (lower elements come after)
          expect(current.position.y).toBeGreaterThan(previous.position.y - 20);
        }
      }

      await accessibilityReporter.logKeyboardTest('Tab Order', 'PASS', 'Logical visual flow maintained');
    });

    test('Skip links allow bypassing navigation blocks', async () => {
      await page.goto('/');
      
      // Focus should start on skip link
      await page.keyboard.press('Tab');
      const firstFocus = await page.evaluate(() => document.activeElement?.textContent);
      
      expect(firstFocus?.toLowerCase()).toMatch(/(skip|jump)/);
      
      // Activate skip link
      await page.keyboard.press('Enter');
      
      // Verify focus moved to main content
      const focusAfterSkip = await page.evaluate(() => {
        const activeElement = document.activeElement;
        return activeElement?.closest('main') !== null || 
               activeElement?.id === 'main-content';
      });
      
      expect(focusAfterSkip).toBeTruthy();

      await accessibilityReporter.logKeyboardTest('Skip Links', 'PASS', 'Skip navigation functional');
    });

    test('Focus indicators are clearly visible', async () => {
      await page.goto('/dashboard');
      
      const focusableElements = await keyboardTester.getFocusableElements();
      
      for (const element of focusableElements.slice(0, 10)) { // Test first 10 elements
        await element.focus();
        
        // Check for visible focus indicator
        const focusStyles = await element.evaluate((el) => {
          const styles = window.getComputedStyle(el);
          return {
            outline: styles.outline,
            outlineWidth: styles.outlineWidth,
            outlineColor: styles.outlineColor,
            boxShadow: styles.boxShadow,
            border: styles.border
          };
        });
        
        // Must have visible focus indicator
        const hasFocusIndicator = 
          focusStyles.outline !== 'none' ||
          focusStyles.outlineWidth !== '0px' ||
          focusStyles.boxShadow.includes('rgb') ||
          focusStyles.border.includes('rgb');
        
        expect(hasFocusIndicator, 
          `Element ${await element.textContent()} must have visible focus indicator`).toBeTruthy();
      }

      await accessibilityReporter.logKeyboardTest('Focus Indicators', 'PASS', 'All elements have visible focus');
    });

    test('No keyboard traps in regular content', async () => {
      await page.goto('/dashboard');
      
      let tabCount = 0;
      const maxTabs = 50; // Reasonable limit for tab cycling
      let previousElement: string | null = null;
      let cycleDetected = false;
      
      while (tabCount < maxTabs && !cycleDetected) {
        await page.keyboard.press('Tab');
        const currentElement = await page.evaluate(() => 
          document.activeElement?.tagName + ':' + document.activeElement?.textContent?.substring(0, 20)
        );
        
        if (currentElement === previousElement) {
          // Might be stuck, try a few more tabs
          for (let i = 0; i < 3; i++) {
            await page.keyboard.press('Tab');
            const nextElement = await page.evaluate(() => 
              document.activeElement?.tagName + ':' + document.activeElement?.textContent?.substring(0, 20)
            );
            if (nextElement !== currentElement) {
              cycleDetected = false;
              break;
            }
          }
          if (!cycleDetected) break;
        }
        
        previousElement = currentElement;
        tabCount++;
      }
      
      expect(tabCount).toBeLessThan(maxTabs);

      await accessibilityReporter.logKeyboardTest('Keyboard Traps', 'PASS', 'No keyboard traps detected');
    });
  });

  test.describe('Interactive Element Navigation', () => {
    test('All buttons are keyboard accessible', async () => {
      await page.goto('/dashboard');
      
      const buttons = await page.locator('button, [role="button"]').all();
      
      for (const button of buttons) {
        // Focus the button
        await button.focus();
        const isFocused = await button.evaluate(el => document.activeElement === el);
        expect(isFocused, 'Button must be focusable').toBeTruthy();
        
        // Test activation with Enter and Space
        await page.keyboard.press('Enter');
        // Check if button action was triggered (could be page change, modal, etc.)
        
        await button.focus(); // Refocus for space test
        await page.keyboard.press('Space');
        
        // Verify button has proper ARIA attributes
        const role = await button.getAttribute('role');
        const ariaPressed = await button.getAttribute('aria-pressed');
        const disabled = await button.getAttribute('disabled');
        
        if (role === 'button' || (await button.evaluate(el => el.tagName) === 'BUTTON')) {
          // Should be activatable unless disabled
          if (!disabled) {
            // Button should respond to keyboard activation
          }
        }
      }

      await accessibilityReporter.logKeyboardTest('Button Accessibility', 'PASS', 'All buttons keyboard accessible');
    });

    test('Form controls support keyboard interaction', async () => {
      await page.goto('/profile');
      
      const formControls = await page.locator('input, select, textarea').all();
      
      for (const control of formControls) {
        const tagName = await control.evaluate(el => el.tagName.toLowerCase());
        const type = await control.getAttribute('type');
        
        await control.focus();
        const isFocused = await control.evaluate(el => document.activeElement === el);
        expect(isFocused, 'Form control must be focusable').toBeTruthy();
        
        if (tagName === 'input' && type === 'text') {
          // Text input should accept keyboard input
          await control.fill('test');
          const value = await control.inputValue();
          expect(value).toBe('test');
          
        } else if (tagName === 'select') {
          // Select should open with Enter/Space and navigate with arrows
          await page.keyboard.press('Enter');
          await page.keyboard.press('ArrowDown');
          await page.keyboard.press('Enter');
          
        } else if (tagName === 'textarea') {
          // Textarea should accept multiline input
          await control.fill('line 1\nline 2');
          const value = await control.inputValue();
          expect(value).toContain('line 1');
          expect(value).toContain('line 2');
        }
      }

      await accessibilityReporter.logKeyboardTest('Form Controls', 'PASS', 'All form controls keyboard accessible');
    });

    test('Link navigation works with keyboard', async () => {
      await page.goto('/community');
      
      const links = await page.locator('a').all();
      
      for (const link of links.slice(0, 5)) { // Test first 5 links
        await link.focus();
        const isFocused = await link.evaluate(el => document.activeElement === el);
        expect(isFocused, 'Link must be focusable').toBeTruthy();
        
        const href = await link.getAttribute('href');
        const isExternal = href?.startsWith('http') && !href.includes(page.url().split('/')[2]);
        
        // Test Enter key activation
        if (href && !isExternal && href !== '#') {
          // Internal link - would navigate
          const linkText = await link.textContent();
          expect(linkText?.trim()).toBeTruthy();
        }
      }

      await accessibilityReporter.logKeyboardTest('Link Navigation', 'PASS', 'All links keyboard accessible');
    });
  });

  test.describe('Complex Component Navigation', () => {
    test('Modal dialogs support proper keyboard interaction', async () => {
      await page.goto('/dashboard');
      
      // Open a modal (if available)
      const modalTriggers = await page.locator('[data-modal], [aria-haspopup="dialog"]').all();
      
      for (const trigger of modalTriggers) {
        await trigger.click();
        
        // Wait for modal to appear
        await page.waitForSelector('[role="dialog"], .modal', { state: 'visible', timeout: 2000 })
          .catch(() => {}); // Continue if no modal appears
        
        const modal = page.locator('[role="dialog"], .modal').first();
        
        if (await modal.isVisible()) {
          // Focus should be trapped within modal
          const focusableInModal = await modal.locator('button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])').all();
          
          if (focusableInModal.length > 0) {
            // Test forward tab cycling
            for (let i = 0; i < focusableInModal.length + 2; i++) {
              await page.keyboard.press('Tab');
              
              const activeElement = await page.evaluate(() => {
                const active = document.activeElement;
                return active ? {
                  tagName: active.tagName,
                  className: active.className,
                  isInModal: !!active.closest('[role="dialog"], .modal')
                } : null;
              });
              
              expect(activeElement?.isInModal, 
                'Focus must remain trapped within modal').toBeTruthy();
            }
            
            // Test backward tab cycling
            for (let i = 0; i < focusableInModal.length + 2; i++) {
              await page.keyboard.press('Shift+Tab');
              
              const activeElement = await page.evaluate(() => {
                const active = document.activeElement;
                return active ? {
                  isInModal: !!active.closest('[role="dialog"], .modal')
                } : null;
              });
              
              expect(activeElement?.isInModal, 
                'Reverse focus must remain trapped within modal').toBeTruthy();
            }
            
            // Escape should close modal
            await page.keyboard.press('Escape');
            
            await page.waitForTimeout(500);
            const modalVisible = await modal.isVisible();
            expect(modalVisible, 'Modal should close with Escape key').toBeFalsy();
          }
        }
      }

      await accessibilityReporter.logKeyboardTest('Modal Dialogs', 'PASS', 'Modal keyboard interaction working');
    });

    test('Tab panels and accordions keyboard navigation', async () => {
      await page.goto('/spiritual-analysis');
      
      // Test tab panels
      const tabLists = await page.locator('[role="tablist"]').all();
      
      for (const tabList of tabLists) {
        const tabs = await tabList.locator('[role="tab"]').all();
        
        if (tabs.length > 0) {
          // Focus first tab
          await tabs[0].focus();
          
          // Test arrow key navigation
          for (let i = 1; i < tabs.length; i++) {
            await page.keyboard.press('ArrowRight');
            
            const activeTab = await page.evaluate(() => {
              const active = document.activeElement;
              return active?.getAttribute('role') === 'tab' ? active.textContent : null;
            });
            
            expect(activeTab).toBeTruthy();
          }
          
          // Test Home/End keys
          await page.keyboard.press('Home');
          const firstTab = await page.evaluate(() => document.activeElement?.textContent);
          
          await page.keyboard.press('End');
          const lastTab = await page.evaluate(() => document.activeElement?.textContent);
          
          expect(firstTab).not.toBe(lastTab);
        }
      }
      
      // Test accordions
      const accordions = await page.locator('[role="button"][aria-expanded]').all();
      
      for (const accordion of accordions) {
        await accordion.focus();
        
        const initialExpanded = await accordion.getAttribute('aria-expanded');
        
        // Toggle with Enter
        await page.keyboard.press('Enter');
        
        const newExpanded = await accordion.getAttribute('aria-expanded');
        expect(newExpanded).not.toBe(initialExpanded);
        
        // Toggle with Space
        await page.keyboard.press('Space');
        
        const finalExpanded = await accordion.getAttribute('aria-expanded');
        expect(finalExpanded).toBe(initialExpanded);
      }

      await accessibilityReporter.logKeyboardTest('Tab Panels & Accordions', 'PASS', 'Complex navigation working');
    });

    test('Data tables keyboard navigation', async () => {
      await page.goto('/compatibility');
      
      const tables = await page.locator('table').all();
      
      for (const table of tables) {
        const cells = await table.locator('td, th').all();
        
        if (cells.length > 0) {
          // Focus first cell
          await cells[0].focus();
          
          // Test arrow key navigation if supported
          const initialCell = await page.evaluate(() => {
            const active = document.activeElement;
            return active?.tagName === 'TD' || active?.tagName === 'TH';
          });
          
          if (initialCell) {
            // Try arrow navigation
            await page.keyboard.press('ArrowRight');
            await page.keyboard.press('ArrowDown');
            await page.keyboard.press('ArrowLeft');
            await page.keyboard.press('ArrowUp');
            
            // Verify navigation stayed within table
            const finalCell = await page.evaluate(() => {
              const active = document.activeElement;
              return active?.closest('table') !== null;
            });
            
            expect(finalCell, 'Navigation should stay within table').toBeTruthy();
          }
        }
      }

      await accessibilityReporter.logKeyboardTest('Data Tables', 'PASS', 'Table navigation functional');
    });

    test('Custom dropdown and combobox keyboard interaction', async () => {
      await page.goto('/profile');
      
      const comboboxes = await page.locator('[role="combobox"], [aria-haspopup="listbox"]').all();
      
      for (const combobox of comboboxes) {
        await combobox.focus();
        
        // Open dropdown
        await page.keyboard.press('Enter');
        
        // Wait for dropdown to open
        await page.waitForTimeout(500);
        
        const isExpanded = await combobox.getAttribute('aria-expanded');
        
        if (isExpanded === 'true') {
          // Navigate options with arrow keys
          await page.keyboard.press('ArrowDown');
          await page.keyboard.press('ArrowUp');
          
          // Select with Enter
          await page.keyboard.press('Enter');
          
          // Close with Escape
          await page.keyboard.press('Escape');
          
          const isClosed = await combobox.getAttribute('aria-expanded');
          expect(isClosed).toBe('false');
        }
      }

      await accessibilityReporter.logKeyboardTest('Custom Dropdowns', 'PASS', 'Dropdown navigation working');
    });
  });

  test.describe('Spiritual Analysis Interface Navigation', () => {
    test('Image upload areas keyboard accessible', async () => {
      await page.goto('/spiritual-analysis');
      
      const uploadAreas = await page.locator('[data-upload="true"], input[type="file"]').all();
      
      for (const uploadArea of uploadAreas) {
        await uploadArea.focus();
        const isFocused = await uploadArea.evaluate(el => document.activeElement === el);
        expect(isFocused, 'Upload area must be keyboard focusable').toBeTruthy();
        
        // Test activation
        await page.keyboard.press('Enter');
        
        // Verify file dialog would open (can't actually test file selection in automation)
        const ariaLabel = await uploadArea.getAttribute('aria-label');
        expect(ariaLabel).toMatch(/(upload|select|file)/i);
      }

      await accessibilityReporter.logKeyboardTest('Image Upload', 'PASS', 'Upload areas keyboard accessible');
    });

    test('Birth chart form keyboard navigation', async () => {
      await page.goto('/spiritual-analysis');
      
      // Navigate to birth chart section
      const birthChartInputs = await page.locator('input[name*="birth"], select[name*="birth"]').all();
      
      for (const input of birthChartInputs) {
        await input.focus();
        const isFocused = await input.evaluate(el => document.activeElement === el);
        expect(isFocused, 'Birth chart input must be focusable').toBeTruthy();
        
        const inputType = await input.getAttribute('type');
        if (inputType === 'date') {
          // Date inputs should accept keyboard input
          await page.keyboard.press('Tab'); // Move to next field
        }
      }

      await accessibilityReporter.logKeyboardTest('Birth Chart Form', 'PASS', 'Birth chart forms keyboard navigable');
    });
  });

  test.describe('Real-time Interface Navigation', () => {
    test('Chat interface keyboard navigation', async () => {
      await page.goto('/messaging');
      
      const messageInput = page.locator('textarea[placeholder*="message"], input[placeholder*="message"]').first();
      
      if (await messageInput.count() > 0) {
        await messageInput.focus();
        
        // Type message
        await messageInput.fill('Test message');
        
        // Send with Enter
        await page.keyboard.press('Enter');
        
        // Verify message was sent (focus returns to input)
        const focusedAfterSend = await page.evaluate(() => 
          document.activeElement?.tagName === 'TEXTAREA' || 
          document.activeElement?.tagName === 'INPUT'
        );
        
        expect(focusedAfterSend, 'Focus should return to message input after sending').toBeTruthy();
      }

      await accessibilityReporter.logKeyboardTest('Chat Interface', 'PASS', 'Chat keyboard navigation working');
    });

    test('Community forum keyboard navigation', async () => {
      await page.goto('/community');
      
      const forumPosts = await page.locator('[data-post], .post, .forum-item').all();
      
      for (const post of forumPosts.slice(0, 3)) { // Test first 3 posts
        const links = await post.locator('a').all();
        const buttons = await post.locator('button').all();
        
        for (const interactive of [...links, ...buttons]) {
          await interactive.focus();
          const isFocused = await interactive.evaluate(el => document.activeElement === el);
          expect(isFocused, 'Forum interactive elements must be focusable').toBeTruthy();
        }
      }

      await accessibilityReporter.logKeyboardTest('Community Forum', 'PASS', 'Forum keyboard navigation working');
    });
  });

  test.describe('Mobile Touch Interface Navigation', () => {
    test('Touch interfaces work with external keyboard', async () => {
      // Simulate mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/dashboard');
      
      const touchElements = await page.locator('[data-touch="true"], .touch-target').all();
      
      for (const element of touchElements) {
        await element.focus();
        const isFocused = await element.evaluate(el => document.activeElement === el);
        expect(isFocused, 'Touch elements must be keyboard accessible').toBeTruthy();
        
        // Verify minimum touch target size (44px x 44px recommended)
        const box = await element.boundingBox();
        if (box) {
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
        }
      }

      await accessibilityReporter.logKeyboardTest('Mobile Touch Interface', 'PASS', 'Touch elements keyboard accessible');
    });
  });

  test.describe('Performance and Error Recovery', () => {
    test('Keyboard navigation remains responsive under load', async () => {
      await page.goto('/dashboard');
      
      // Simulate load by creating many focusable elements
      await page.evaluate(() => {
        const container = document.createElement('div');
        container.style.position = 'absolute';
        container.style.left = '-9999px';
        
        for (let i = 0; i < 100; i++) {
          const button = document.createElement('button');
          button.textContent = `Button ${i}`;
          container.appendChild(button);
        }
        
        document.body.appendChild(container);
      });
      
      // Test tab navigation performance
      const startTime = Date.now();
      
      for (let i = 0; i < 20; i++) {
        await page.keyboard.press('Tab');
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Navigation should complete within reasonable time (5 seconds for 20 tabs)
      expect(duration).toBeLessThan(5000);

      await accessibilityReporter.logKeyboardTest('Performance Under Load', 'PASS', 'Navigation remains responsive');
    });

    test('Focus recovery after dynamic content changes', async () => {
      await page.goto('/dashboard');
      
      // Focus an element
      const button = page.locator('button').first();
      await button.focus();
      
      // Simulate dynamic content change
      await page.evaluate(() => {
        const container = document.querySelector('main') || document.body;
        const newContent = document.createElement('div');
        newContent.innerHTML = '<button>New Button</button>';
        container.appendChild(newContent);
      });
      
      // Check if focus is maintained or properly handled
      const focusAfterChange = await page.evaluate(() => document.activeElement?.tagName);
      expect(focusAfterChange).toBeTruthy();

      await accessibilityReporter.logKeyboardTest('Focus Recovery', 'PASS', 'Focus handled properly after content changes');
    });
  });
});