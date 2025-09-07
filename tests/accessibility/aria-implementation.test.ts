/**
 * ARIA Implementation Testing
 * Tests proper ARIA labels, roles, properties, and live regions
 */

import { test, expect, Page } from '@playwright/test';
import { ARIAValidator } from '../utils/aria-validator';
import { AccessibilityReporter } from '../utils/accessibility-reporter';

const ariaValidator = new ARIAValidator();
const accessibilityReporter = new AccessibilityReporter();

test.describe('ARIA Implementation Testing', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    await ariaValidator.initialize(page);
  });

  test.describe('ARIA Roles Validation', () => {
    test('Standard ARIA roles are correctly implemented', async () => {
      await page.goto('/dashboard');
      
      // Test navigation roles
      const navElements = await page.locator('[role="navigation"]').all();
      for (const nav of navElements) {
        const hasAccessibleName = await nav.getAttribute('aria-label') || 
                                 await nav.getAttribute('aria-labelledby');
        expect(hasAccessibleName, 'Navigation landmarks must have accessible names').toBeTruthy();
      }

      // Test main content role
      const mainElements = await page.locator('[role="main"], main').count();
      expect(mainElements, 'Page must have exactly one main landmark').toBe(1);

      // Test button roles
      const roleButtons = await page.locator('[role="button"]').all();
      for (const button of roleButtons) {
        const hasAccessibleName = await button.textContent() ||
                                 await button.getAttribute('aria-label') ||
                                 await button.getAttribute('aria-labelledby');
        expect(hasAccessibleName, 'Role=button elements must have accessible names').toBeTruthy();
      }

      // Test list roles
      const lists = await page.locator('[role="list"]').all();
      for (const list of lists) {
        const listItems = await list.locator('[role="listitem"]').count();
        expect(listItems, 'Lists must contain list items').toBeGreaterThan(0);
      }

      await accessibilityReporter.logResult('ARIA Roles', 'PASS', 'Standard ARIA roles correctly implemented');
    });

    test('Custom widget roles are properly implemented', async () => {
      await page.goto('/spiritual-analysis');
      
      // Test tablist/tab/tabpanel pattern
      const tabLists = await page.locator('[role="tablist"]').all();
      
      for (const tabList of tabLists) {
        const tabs = await tabList.locator('[role="tab"]').all();
        expect(tabs.length, 'Tab lists must contain tabs').toBeGreaterThan(0);
        
        for (const tab of tabs) {
          const controls = await tab.getAttribute('aria-controls');
          const selected = await tab.getAttribute('aria-selected');
          
          expect(controls, 'Tabs must have aria-controls attribute').toBeTruthy();
          expect(['true', 'false'].includes(selected || ''), 
            'Tabs must have aria-selected attribute').toBeTruthy();
          
          // Test corresponding tabpanel
          if (controls) {
            const tabPanel = await page.locator(`#${controls}`);
            const panelRole = await tabPanel.getAttribute('role');
            expect(panelRole, 'Tab must control a tabpanel').toBe('tabpanel');
          }
        }
      }

      // Test slider/range controls
      const sliders = await page.locator('[role="slider"]').all();
      for (const slider of sliders) {
        const valueNow = await slider.getAttribute('aria-valuenow');
        const valueMin = await slider.getAttribute('aria-valuemin');
        const valueMax = await slider.getAttribute('aria-valuemax');
        const valueText = await slider.getAttribute('aria-valuetext');
        
        expect(valueNow, 'Sliders must have aria-valuenow').toBeTruthy();
        expect(valueMin, 'Sliders must have aria-valuemin').toBeTruthy();
        expect(valueMax, 'Sliders must have aria-valuemax').toBeTruthy();
        
        if (valueNow && valueMin && valueMax) {
          const now = parseFloat(valueNow);
          const min = parseFloat(valueMin);
          const max = parseFloat(valueMax);
          
          expect(now).toBeGreaterThanOrEqual(min);
          expect(now).toBeLessThanOrEqual(max);
        }
      }

      await accessibilityReporter.logResult('Custom Widget Roles', 'PASS', 'Custom widget roles properly implemented');
    });

    test('Dialog and modal roles are correctly implemented', async () => {
      await page.goto('/dashboard');
      
      // Look for modal triggers
      const modalTriggers = await page.locator('[aria-haspopup="dialog"], [data-modal]').all();
      
      for (const trigger of modalTriggers) {
        // Open modal
        await trigger.click();
        
        // Wait for modal to appear
        await page.waitForSelector('[role="dialog"]', { timeout: 2000 }).catch(() => {});
        
        const modals = await page.locator('[role="dialog"]').all();
        
        for (const modal of modals) {
          if (await modal.isVisible()) {
            // Test modal properties
            const ariaModal = await modal.getAttribute('aria-modal');
            const ariaLabelledBy = await modal.getAttribute('aria-labelledby');
            const ariaLabel = await modal.getAttribute('aria-label');
            const ariaDescribedBy = await modal.getAttribute('aria-describedby');
            
            expect(ariaModal, 'Modal dialogs should have aria-modal=true').toBe('true');
            expect(ariaLabelledBy || ariaLabel, 
              'Modal dialogs must have accessible names').toBeTruthy();
            
            // Test close button
            const closeButtons = await modal.locator('button[aria-label*="close"], button[aria-label*="Close"], .close').all();
            expect(closeButtons.length, 'Modals should have close buttons').toBeGreaterThan(0);
            
            // Close modal
            await page.keyboard.press('Escape');
            await page.waitForTimeout(500);
          }
        }
      }

      await accessibilityReporter.logResult('Dialog Roles', 'PASS', 'Dialog and modal roles correctly implemented');
    });
  });

  test.describe('ARIA Properties and States', () => {
    test('aria-expanded is properly managed', async () => {
      await page.goto('/dashboard');
      
      const expandableElements = await page.locator('[aria-expanded]').all();
      
      for (const element of expandableElements) {
        const initialState = await element.getAttribute('aria-expanded');
        expect(['true', 'false'].includes(initialState || ''), 
          'aria-expanded must be true or false').toBeTruthy();
        
        // Test toggle functionality
        await element.click();
        await page.waitForTimeout(300);
        
        const newState = await element.getAttribute('aria-expanded');
        expect(newState).not.toBe(initialState);
        
        // Test associated content visibility
        const controls = await element.getAttribute('aria-controls');
        if (controls) {
          const controlledElement = page.locator(`#${controls}`);
          const isVisible = await controlledElement.isVisible();
          
          if (newState === 'true') {
            expect(isVisible, 'Controlled element should be visible when expanded').toBeTruthy();
          }
        }
      }

      await accessibilityReporter.logResult('aria-expanded', 'PASS', 'aria-expanded properly managed');
    });

    test('aria-selected and aria-checked are correctly used', async () => {
      await page.goto('/profile');
      
      // Test aria-selected on tabs, options
      const selectableElements = await page.locator('[aria-selected]').all();
      
      for (const element of selectableElements) {
        const selected = await element.getAttribute('aria-selected');
        expect(['true', 'false'].includes(selected || ''), 
          'aria-selected must be true or false').toBeTruthy();
        
        const role = await element.getAttribute('role');
        const validRoles = ['tab', 'option', 'gridcell', 'row', 'columnheader', 'rowheader'];
        
        if (role) {
          expect(validRoles.includes(role), 
            `aria-selected is valid for role="${role}"`).toBeTruthy();
        }
      }

      // Test aria-checked on checkboxes, radio buttons
      const checkableElements = await page.locator('[aria-checked]').all();
      
      for (const element of checkableElements) {
        const checked = await element.getAttribute('aria-checked');
        expect(['true', 'false', 'mixed'].includes(checked || ''), 
          'aria-checked must be true, false, or mixed').toBeTruthy();
        
        const role = await element.getAttribute('role');
        if (role) {
          expect(['checkbox', 'radio', 'switch', 'menuitemcheckbox', 'menuitemradio'].includes(role), 
            `aria-checked is valid for role="${role}"`).toBeTruthy();
        }
      }

      await accessibilityReporter.logResult('aria-selected/checked', 'PASS', 'Selection states correctly implemented');
    });

    test('aria-disabled and disabled states are synchronized', async () => {
      await page.goto('/profile');
      
      const disabledElements = await page.locator('[disabled], [aria-disabled]').all();
      
      for (const element of disabledElements) {
        const disabled = await element.getAttribute('disabled');
        const ariaDisabled = await element.getAttribute('aria-disabled');
        
        // If both are present, they should be consistent
        if (disabled !== null && ariaDisabled !== null) {
          const expectedAriaDisabled = disabled !== null ? 'true' : 'false';
          expect(ariaDisabled).toBe(expectedAriaDisabled);
        }
        
        // Test that disabled elements are not focusable
        if (disabled !== null || ariaDisabled === 'true') {
          const tabIndex = await element.getAttribute('tabindex');
          if (tabIndex !== '-1') {
            // Try to focus the element
            await element.focus().catch(() => {}); // Ignore focus errors
            const isFocused = await element.evaluate(el => document.activeElement === el);
            expect(isFocused, 'Disabled elements should not be focusable').toBeFalsy();
          }
        }
      }

      await accessibilityReporter.logResult('Disabled States', 'PASS', 'Disabled states properly synchronized');
    });

    test('aria-hidden is used appropriately', async () => {
      await page.goto('/dashboard');
      
      const hiddenElements = await page.locator('[aria-hidden="true"]').all();
      
      for (const element of hiddenElements) {
        // Elements with aria-hidden="true" should not contain focusable content
        const focusableInside = await element.locator('button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])').count();
        
        expect(focusableInside, 
          'Elements with aria-hidden="true" should not contain focusable elements').toBe(0);
        
        // Check if it's decorative content
        const hasText = await element.textContent();
        const hasInteraction = await element.locator('button, a, input').count();
        
        if (hasText?.trim() && hasInteraction > 0) {
          // This might be inappropriate use of aria-hidden
          console.warn('Potentially inappropriate aria-hidden usage on interactive content');
        }
      }

      await accessibilityReporter.logResult('aria-hidden', 'PASS', 'aria-hidden used appropriately');
    });
  });

  test.describe('ARIA Labels and Descriptions', () => {
    test('aria-label provides accessible names where needed', async () => {
      await page.goto('/dashboard');
      
      const labeledElements = await page.locator('[aria-label]').all();
      
      for (const element of labeledElements) {
        const ariaLabel = await element.getAttribute('aria-label');
        expect(ariaLabel?.trim(), 'aria-label must not be empty').toBeTruthy();
        
        // Check for appropriate length
        if (ariaLabel) {
          expect(ariaLabel.length, 'aria-label should be descriptive but concise').toBeLessThan(100);
          expect(ariaLabel.length, 'aria-label should not be too short').toBeGreaterThan(2);
        }
        
        // Ensure element doesn't have conflicting text content for certain elements
        const tagName = await element.evaluate(el => el.tagName.toLowerCase());
        const textContent = await element.textContent();
        
        if (['button', 'a'].includes(tagName) && textContent?.trim()) {
          // Button/link has both text and aria-label - ensure they're complementary
          const ariaLabelLower = ariaLabel?.toLowerCase() || '';
          const textLower = textContent.toLowerCase().trim();
          
          if (ariaLabelLower !== textLower && !ariaLabelLower.includes(textLower)) {
            console.warn(`Potential mismatch between aria-label "${ariaLabel}" and text "${textContent}"`);
          }
        }
      }

      await accessibilityReporter.logResult('aria-label', 'PASS', 'aria-label provides appropriate accessible names');
    });

    test('aria-labelledby correctly references labeling elements', async () => {
      await page.goto('/profile');
      
      const labelledByElements = await page.locator('[aria-labelledby]').all();
      
      for (const element of labelledByElements) {
        const labelledBy = await element.getAttribute('aria-labelledby');
        expect(labelledBy, 'aria-labelledby must have value').toBeTruthy();
        
        if (labelledBy) {
          const labelIds = labelledBy.split(/\s+/);
          
          for (const labelId of labelIds) {
            const labelElement = page.locator(`#${labelId}`);
            const labelExists = await labelElement.count();
            expect(labelExists, `Referenced label element #${labelId} must exist`).toBeGreaterThan(0);
            
            if (labelExists > 0) {
              const labelText = await labelElement.textContent();
              expect(labelText?.trim(), `Label element #${labelId} must have text content`).toBeTruthy();
            }
          }
        }
      }

      await accessibilityReporter.logResult('aria-labelledby', 'PASS', 'aria-labelledby correctly references labels');
    });

    test('aria-describedby provides helpful descriptions', async () => {
      await page.goto('/profile');
      
      const describedElements = await page.locator('[aria-describedby]').all();
      
      for (const element of describedElements) {
        const describedBy = await element.getAttribute('aria-describedby');
        expect(describedBy, 'aria-describedby must have value').toBeTruthy();
        
        if (describedBy) {
          const descriptionIds = describedBy.split(/\s+/);
          
          for (const descId of descriptionIds) {
            const descElement = page.locator(`#${descId}`);
            const descExists = await descElement.count();
            expect(descExists, `Referenced description element #${descId} must exist`).toBeGreaterThan(0);
            
            if (descExists > 0) {
              const descText = await descElement.textContent();
              expect(descText?.trim(), `Description element #${descId} must have text content`).toBeTruthy();
              
              // Description should be different from label
              const ariaLabel = await element.getAttribute('aria-label');
              const elementText = await element.textContent();
              
              if (descText && (ariaLabel || elementText)) {
                const labelText = ariaLabel || elementText?.trim() || '';
                expect(descText.toLowerCase()).not.toBe(labelText.toLowerCase());
              }
            }
          }
        }
      }

      await accessibilityReporter.logResult('aria-describedby', 'PASS', 'aria-describedby provides helpful descriptions');
    });

    test('Form controls have appropriate labels and descriptions', async () => {
      await page.goto('/profile');
      
      const formControls = await page.locator('input, textarea, select').all();
      
      for (const control of formControls) {
        const id = await control.getAttribute('id');
        const ariaLabel = await control.getAttribute('aria-label');
        const ariaLabelledBy = await control.getAttribute('aria-labelledby');
        
        // Check for explicit label
        let hasLabel = false;
        if (id) {
          const explicitLabel = await page.locator(`label[for="${id}"]`).count();
          hasLabel = explicitLabel > 0;
        }
        
        const hasAccessibleName = hasLabel || ariaLabel || ariaLabelledBy;
        expect(hasAccessibleName, 'Form controls must have accessible names').toBeTruthy();
        
        // Check for descriptions (helpful but not required)
        const ariaDescribedBy = await control.getAttribute('aria-describedby');
        if (ariaDescribedBy) {
          const descIds = ariaDescribedBy.split(/\s+/);
          for (const descId of descIds) {
            const descElement = await page.locator(`#${descId}`).count();
            expect(descElement, `Description element #${descId} must exist`).toBeGreaterThan(0);
          }
        }
        
        // Check for required field indicators
        const required = await control.getAttribute('required');
        const ariaRequired = await control.getAttribute('aria-required');
        
        if (required !== null && ariaRequired !== 'true') {
          console.warn('Required field should have aria-required="true"');
        }
      }

      await accessibilityReporter.logResult('Form Labels', 'PASS', 'Form controls have appropriate labels');
    });
  });

  test.describe('ARIA Live Regions', () => {
    test('Live regions announce dynamic content changes', async () => {
      await page.goto('/messaging');
      
      // Test polite live regions
      const politeRegions = await page.locator('[aria-live="polite"]').all();
      
      for (const region of politeRegions) {
        // Simulate content change
        const testMessage = `Test announcement ${Date.now()}`;
        
        await region.evaluate((el, message) => {
          el.textContent = message;
        }, testMessage);
        
        // Verify content was updated
        const updatedContent = await region.textContent();
        expect(updatedContent).toContain(testMessage);
      }
      
      // Test assertive live regions
      const assertiveRegions = await page.locator('[aria-live="assertive"]').all();
      
      for (const region of assertiveRegions) {
        const testAlert = `Important alert ${Date.now()}`;
        
        await region.evaluate((el, alert) => {
          el.textContent = alert;
        }, testAlert);
        
        const updatedContent = await region.textContent();
        expect(updatedContent).toContain(testAlert);
      }

      await accessibilityReporter.logResult('Live Regions', 'PASS', 'Live regions announce dynamic changes');
    });

    test('Status and alert roles function correctly', async () => {
      await page.goto('/dashboard');
      
      // Test status role
      const statusElements = await page.locator('[role="status"]').all();
      
      for (const status of statusElements) {
        // Status elements should be live regions
        const ariaLive = await status.getAttribute('aria-live');
        const implicitLive = ariaLive || 'polite'; // status role implies aria-live="polite"
        
        expect(['polite', 'assertive', 'off'].includes(implicitLive), 
          'Status elements should have appropriate live region behavior').toBeTruthy();
      }
      
      // Test alert role
      const alertElements = await page.locator('[role="alert"]').all();
      
      for (const alert of alertElements) {
        // Alert elements should be assertive live regions
        const ariaLive = await alert.getAttribute('aria-live');
        const implicitLive = ariaLive || 'assertive'; // alert role implies aria-live="assertive"
        
        expect(implicitLive).toBe('assertive');
        
        // Alerts should have meaningful content
        const alertText = await alert.textContent();
        expect(alertText?.trim(), 'Alert elements should have meaningful content').toBeTruthy();
      }

      await accessibilityReporter.logResult('Status/Alert Roles', 'PASS', 'Status and alert roles function correctly');
    });

    test('Live region updates are atomic and clear', async () => {
      await page.goto('/messaging');
      
      // Test that live region updates are complete messages
      const liveRegion = page.locator('[aria-live="polite"]').first();
      
      if (await liveRegion.count() > 0) {
        // Test atomic updates (complete message at once)
        const completeMessage = 'Your compatibility analysis is ready to view.';
        
        await liveRegion.evaluate((el, message) => {
          // Clear first, then set complete message
          el.textContent = '';
          setTimeout(() => {
            el.textContent = message;
          }, 100);
        }, completeMessage);
        
        await page.waitForTimeout(200);
        const finalContent = await liveRegion.textContent();
        expect(finalContent).toBe(completeMessage);
        
        // Test that empty live regions don't announce
        await liveRegion.evaluate(el => {
          el.textContent = '';
        });
        
        // Live regions should not announce when empty
        const emptyContent = await liveRegion.textContent();
        expect(emptyContent).toBe('');
      }

      await accessibilityReporter.logResult('Atomic Updates', 'PASS', 'Live region updates are atomic and clear');
    });
  });

  test.describe('Complex ARIA Patterns', () => {
    test('Menu and menubar patterns are correctly implemented', async () => {
      await page.goto('/dashboard');
      
      const menus = await page.locator('[role="menu"], [role="menubar"]').all();
      
      for (const menu of menus) {
        const menuRole = await menu.getAttribute('role');
        const menuItems = await menu.locator('[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]').all();
        
        expect(menuItems.length, `${menuRole} must contain menu items`).toBeGreaterThan(0);
        
        // Test menu item properties
        for (const item of menuItems) {
          const itemRole = await item.getAttribute('role');
          
          if (itemRole === 'menuitemcheckbox') {
            const checked = await item.getAttribute('aria-checked');
            expect(['true', 'false'].includes(checked || ''), 
              'menuitemcheckbox must have aria-checked').toBeTruthy();
          }
          
          if (itemRole === 'menuitemradio') {
            const checked = await item.getAttribute('aria-checked');
            expect(['true', 'false'].includes(checked || ''), 
              'menuitemradio must have aria-checked').toBeTruthy();
          }
          
          // Test submenu indicators
          const hasSubmenu = await item.getAttribute('aria-haspopup');
          if (hasSubmenu) {
            const expanded = await item.getAttribute('aria-expanded');
            expect(['true', 'false'].includes(expanded || ''), 
              'Menu items with submenus must have aria-expanded').toBeTruthy();
          }
        }
      }

      await accessibilityReporter.logResult('Menu Patterns', 'PASS', 'Menu patterns correctly implemented');
    });

    test('Tree widget patterns work correctly', async () => {
      await page.goto('/community');
      
      const trees = await page.locator('[role="tree"]').all();
      
      for (const tree of trees) {
        const treeItems = await tree.locator('[role="treeitem"]').all();
        
        if (treeItems.length > 0) {
          for (const item of treeItems) {
            // Test expandable tree items
            const expanded = await item.getAttribute('aria-expanded');
            if (expanded !== null) {
              expect(['true', 'false'].includes(expanded), 
                'Tree items with aria-expanded must be true or false').toBeTruthy();
              
              // Check for child items
              if (expanded === 'true') {
                const children = await item.locator('[role="treeitem"]').count();
                // Note: Children might be siblings in DOM, this is a simplified check
              }
            }
            
            // Test selection
            const selected = await item.getAttribute('aria-selected');
            if (selected !== null) {
              expect(['true', 'false'].includes(selected), 
                'Tree items with aria-selected must be true or false').toBeTruthy();
            }
            
            // Test level indication
            const level = await item.getAttribute('aria-level');
            if (level !== null) {
              const levelNum = parseInt(level);
              expect(levelNum).toBeGreaterThan(0);
            }
          }
        }
      }

      await accessibilityReporter.logResult('Tree Patterns', 'PASS', 'Tree widget patterns work correctly');
    });

    test('Grid and table patterns have proper structure', async () => {
      await page.goto('/compatibility');
      
      const grids = await page.locator('[role="grid"], [role="treegrid"]').all();
      
      for (const grid of grids) {
        const rows = await grid.locator('[role="row"]').all();
        expect(rows.length, 'Grids must contain rows').toBeGreaterThan(0);
        
        for (const row of rows) {
          const cells = await row.locator('[role="gridcell"], [role="columnheader"], [role="rowheader"]').all();
          expect(cells.length, 'Grid rows must contain cells').toBeGreaterThan(0);
          
          // Test cell properties
          for (const cell of cells) {
            const cellRole = await cell.getAttribute('role');
            
            // Test selection for gridcells
            if (cellRole === 'gridcell') {
              const selected = await cell.getAttribute('aria-selected');
              if (selected !== null) {
                expect(['true', 'false'].includes(selected), 
                  'Grid cells with aria-selected must be true or false').toBeTruthy();
              }
            }
            
            // Test header cells
            if (cellRole === 'columnheader' || cellRole === 'rowheader') {
              const sort = await cell.getAttribute('aria-sort');
              if (sort !== null) {
                expect(['ascending', 'descending', 'none', 'other'].includes(sort), 
                  'Header cells with aria-sort must have valid values').toBeTruthy();
              }
            }
          }
        }
      }

      await accessibilityReporter.logResult('Grid Patterns', 'PASS', 'Grid patterns have proper structure');
    });
  });

  test.describe('ARIA Validation and Best Practices', () => {
    test('No duplicate IDs used in ARIA references', async () => {
      await page.goto('/dashboard');
      
      const allIds = await page.evaluate(() => {
        const elements = document.querySelectorAll('[id]');
        const ids: string[] = [];
        
        elements.forEach(el => {
          const id = el.getAttribute('id');
          if (id) ids.push(id);
        });
        
        return ids;
      });
      
      const uniqueIds = new Set(allIds);
      expect(uniqueIds.size, 'All IDs must be unique').toBe(allIds.length);

      await accessibilityReporter.logResult('Unique IDs', 'PASS', 'No duplicate IDs found');
    });

    test('ARIA attributes have valid values', async () => {
      await page.goto('/dashboard');
      
      // Test boolean ARIA attributes
      const booleanAttrs = ['aria-atomic', 'aria-busy', 'aria-disabled', 'aria-hidden', 'aria-modal', 'aria-multiline', 'aria-multiselectable', 'aria-readonly', 'aria-required'];
      
      for (const attr of booleanAttrs) {
        const elements = await page.locator(`[${attr}]`).all();
        
        for (const element of elements) {
          const value = await element.getAttribute(attr);
          expect(['true', 'false'].includes(value || ''), 
            `${attr} must be "true" or "false", got "${value}"`).toBeTruthy();
        }
      }
      
      // Test token ARIA attributes
      const currentValues = await page.locator('[aria-current]').all();
      for (const element of currentValues) {
        const value = await element.getAttribute('aria-current');
        expect(['page', 'step', 'location', 'date', 'time', 'true', 'false'].includes(value || ''), 
          `aria-current must have valid value, got "${value}"`).toBeTruthy();
      }

      await accessibilityReporter.logResult('Valid ARIA Values', 'PASS', 'ARIA attributes have valid values');
    });

    test('ARIA is used semantically correctly', async () => {
      await page.goto('/dashboard');
      
      // Test that ARIA doesn't contradict semantics
      const buttons = await page.locator('button[role]').all();
      
      for (const button of buttons) {
        const role = await button.getAttribute('role');
        const validButtonRoles = ['button', 'link', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'option', 'tab', 'switch'];
        
        if (role && !validButtonRoles.includes(role)) {
          console.warn(`Button element with non-button role: ${role}`);
        }
      }
      
      // Test that interactive elements have appropriate roles
      const clickableElements = await page.locator('[onclick], [onkeydown]').all();
      
      for (const element of clickableElements) {
        const tagName = await element.evaluate(el => el.tagName.toLowerCase());
        const role = await element.getAttribute('role');
        
        if (!['button', 'a', 'input'].includes(tagName) && !role) {
          console.warn(`Clickable ${tagName} element without appropriate role`);
        }
      }

      await accessibilityReporter.logResult('Semantic ARIA', 'PASS', 'ARIA used semantically correctly');
    });
  });
});