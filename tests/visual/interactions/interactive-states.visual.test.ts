/**
 * Interactive State Visual Regression Tests
 * Tests hover, focus, active, disabled states and dynamic interactions
 */

import { test, expect } from '@playwright/test';

test.describe('HeartConnect Interactive States Visual Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Disable animations for consistent screenshots, but keep transitions for interactive states
    await page.addStyleTag({
      content: `
        *:not(:hover):not(:focus):not(:active), 
        *:not(:hover):not(:focus):not(:active)::before, 
        *:not(:hover):not(:focus):not(:active)::after {
          animation-duration: 0s !important;
          animation-delay: 0s !important;
        }
        /* Keep short transitions for interactive states */
        *:hover, *:focus, *:active {
          transition-duration: 0.1s !important;
        }
      `
    });
  });

  test.describe('Button Interactive States', () => {
    test('Primary button states', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 40px; display: flex; flex-direction: column; gap: 30px; align-items: flex-start;">
          <button class="btn-primary" style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px;">Default State</button>
          <button class="btn-primary hover-test" style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px;">Hover State</button>
          <button class="btn-primary focus-test" style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px;">Focus State</button>
          <button class="btn-primary active-test" style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px;">Active State</button>
          <button class="btn-primary" disabled style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: not-allowed; font-size: 16px; opacity: 0.6;">Disabled State</button>
          <button class="btn-primary loading" style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: wait; font-size: 16px; position: relative;">
            Loading...
            <span style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); width: 16px; height: 16px; border: 2px solid white; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></span>
          </button>
        </div>
        <style>
          @keyframes spin { to { transform: translateY(-50%) rotate(360deg); } }
          .btn-primary:hover { background: #5a67d8 !important; transform: translateY(-1px); box-shadow: 0 4px 8px rgba(0,0,0,0.2); }
          .btn-primary:focus { outline: 3px solid rgba(102, 126, 234, 0.5); outline-offset: 2px; }
          .btn-primary:active { background: #4c51bf !important; transform: translateY(0px); }
        </style>
      `);

      // Default state
      await expect(page.locator('body')).toHaveScreenshot('buttons-default-state.png');

      // Hover state
      await page.hover('.hover-test');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('buttons-hover-state.png');

      // Focus state
      await page.focus('.focus-test');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('buttons-focus-state.png');

      // Active state
      await page.mouse.move(300, 300); // Move to active button area
      await page.mouse.down();
      await page.waitForTimeout(100);
      await expect(page.locator('body')).toHaveScreenshot('buttons-active-state.png');
      await page.mouse.up();

      // Focus + hover combination
      await page.focus('.focus-test');
      await page.hover('.focus-test');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('buttons-focus-hover-state.png');
    });

    test('Secondary and outline button states', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 40px; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px;">
          <div>
            <h3>Secondary Buttons</h3>
            <div style="display: flex; flex-direction: column; gap: 15px;">
              <button class="btn-secondary" style="padding: 12px 24px; background: #e2e8f0; color: #4a5568; border: 1px solid #cbd5e0; border-radius: 6px; cursor: pointer;">Default</button>
              <button class="btn-secondary" style="padding: 12px 24px; background: #e2e8f0; color: #4a5568; border: 1px solid #cbd5e0; border-radius: 6px; cursor: pointer;">Hover</button>
              <button class="btn-secondary" disabled style="padding: 12px 24px; background: #e2e8f0; color: #4a5568; border: 1px solid #cbd5e0; border-radius: 6px; cursor: not-allowed; opacity: 0.6;">Disabled</button>
            </div>
          </div>
          
          <div>
            <h3>Outline Buttons</h3>
            <div style="display: flex; flex-direction: column; gap: 15px;">
              <button class="btn-outline" style="padding: 12px 24px; background: transparent; color: #667eea; border: 2px solid #667eea; border-radius: 6px; cursor: pointer;">Default</button>
              <button class="btn-outline" style="padding: 12px 24px; background: transparent; color: #667eea; border: 2px solid #667eea; border-radius: 6px; cursor: pointer;">Hover</button>
              <button class="btn-outline" disabled style="padding: 12px 24px; background: transparent; color: #667eea; border: 2px solid #667eea; border-radius: 6px; cursor: not-allowed; opacity: 0.6;">Disabled</button>
            </div>
          </div>
          
          <div>
            <h3>Danger Buttons</h3>
            <div style="display: flex; flex-direction: column; gap: 15px;">
              <button class="btn-danger" style="padding: 12px 24px; background: #e53e3e; color: white; border: none; border-radius: 6px; cursor: pointer;">Default</button>
              <button class="btn-danger" style="padding: 12px 24px; background: #e53e3e; color: white; border: none; border-radius: 6px; cursor: pointer;">Hover</button>
              <button class="btn-danger" disabled style="padding: 12px 24px; background: #e53e3e; color: white; border: none; border-radius: 6px; cursor: not-allowed; opacity: 0.6;">Disabled</button>
            </div>
          </div>
        </div>
        <style>
          .btn-secondary:hover { background: #cbd5e0 !important; }
          .btn-outline:hover { background: #667eea !important; color: white !important; }
          .btn-danger:hover { background: #c53030 !important; }
        </style>
      `);

      await expect(page.locator('body')).toHaveScreenshot('button-variants-default.png');

      // Test hover states
      await page.hover('.btn-secondary:nth-of-type(2)');
      await page.waitForTimeout(100);
      await expect(page.locator('body')).toHaveScreenshot('button-variants-secondary-hover.png');

      await page.hover('.btn-outline:nth-of-type(2)');
      await page.waitForTimeout(100);
      await expect(page.locator('body')).toHaveScreenshot('button-variants-outline-hover.png');

      await page.hover('.btn-danger:nth-of-type(2)');
      await page.waitForTimeout(100);
      await expect(page.locator('body')).toHaveScreenshot('button-variants-danger-hover.png');
    });

    test('Icon buttons and floating action buttons', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 40px;">
          <div style="display: flex; flex-wrap: wrap; gap: 30px; align-items: center;">
            <div style="text-align: center;">
              <p>Icon Button</p>
              <button class="btn-icon" style="width: 48px; height: 48px; border-radius: 50%; background: #667eea; color: white; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center;">
                ❤️
              </button>
            </div>
            
            <div style="text-align: center;">
              <p>Icon + Text</p>
              <button class="btn-icon-text" style="padding: 12px 20px; background: #48bb78; color: white; border: none; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 8px;">
                ⭐ Favorite
              </button>
            </div>
            
            <div style="text-align: center;">
              <p>Floating Action</p>
              <button class="btn-fab" style="width: 56px; height: 56px; border-radius: 50%; background: #ed8936; color: white; border: none; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; font-size: 24px;">
                +
              </button>
            </div>
            
            <div style="text-align: center;">
              <p>Chip Button</p>
              <button class="btn-chip" style="padding: 8px 16px; background: #e2e8f0; color: #4a5568; border: 1px solid #cbd5e0; border-radius: 20px; cursor: pointer; display: flex; align-items: center; gap: 8px;">
                Meditation <span style="margin-left: 4px; cursor: pointer;">×</span>
              </button>
            </div>
          </div>
        </div>
        <style>
          .btn-icon:hover { background: #5a67d8 !important; transform: scale(1.1); }
          .btn-icon-text:hover { background: #38a169 !important; transform: translateY(-2px); }
          .btn-fab:hover { background: #dd6b20 !important; transform: scale(1.1); box-shadow: 0 6px 16px rgba(0,0,0,0.4) !important; }
          .btn-chip:hover { background: #cbd5e0 !important; }
        </style>
      `);

      await expect(page.locator('body')).toHaveScreenshot('icon-buttons-default.png');

      // Test individual hover states
      await page.hover('.btn-icon');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('icon-buttons-icon-hover.png');

      await page.hover('.btn-icon-text');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('icon-buttons-text-hover.png');

      await page.hover('.btn-fab');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('icon-buttons-fab-hover.png');

      await page.hover('.btn-chip');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('icon-buttons-chip-hover.png');
    });
  });

  test.describe('Form Input Interactive States', () => {
    test('Text input states', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 40px; max-width: 600px;">
          <form style="display: flex; flex-direction: column; gap: 24px;">
            <div class="form-group">
              <label style="display: block; margin-bottom: 8px; font-weight: 500;">Default Input</label>
              <input type="text" placeholder="Enter your name" style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px; font-size: 16px;">
            </div>
            
            <div class="form-group">
              <label style="display: block; margin-bottom: 8px; font-weight: 500;">Filled Input</label>
              <input type="text" value="John Doe" style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px; font-size: 16px;">
            </div>
            
            <div class="form-group">
              <label style="display: block; margin-bottom: 8px; font-weight: 500;">Focus Input</label>
              <input type="text" class="focus-input" placeholder="Click to focus" style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px; font-size: 16px;">
            </div>
            
            <div class="form-group">
              <label style="display: block; margin-bottom: 8px; font-weight: 500;">Error Input</label>
              <input type="text" class="error-input" value="invalid@email" style="width: 100%; padding: 12px; border: 2px solid #e53e3e; border-radius: 6px; font-size: 16px; background: #fed7d7;">
              <span style="color: #e53e3e; font-size: 14px; margin-top: 4px; display: block;">Please enter a valid email address</span>
            </div>
            
            <div class="form-group">
              <label style="display: block; margin-bottom: 8px; font-weight: 500;">Disabled Input</label>
              <input type="text" disabled value="Disabled field" style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px; font-size: 16px; background: #f7fafc; color: #a0aec0; cursor: not-allowed;">
            </div>
            
            <div class="form-group">
              <label style="display: block; margin-bottom: 8px; font-weight: 500;">Success Input</label>
              <input type="text" class="success-input" value="valid@email.com" style="width: 100%; padding: 12px; border: 2px solid #48bb78; border-radius: 6px; font-size: 16px; background: #f0fff4;">
              <span style="color: #48bb78; font-size: 14px; margin-top: 4px; display: block;">✓ Email is valid</span>
            </div>
          </form>
        </div>
        <style>
          input:not(:disabled):not(.error-input):hover {
            border-color: #cbd5e0 !important;
          }
          input:not(:disabled):focus {
            outline: none !important;
            border-color: #667eea !important;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1) !important;
          }
        </style>
      `);

      // Default state
      await expect(page.locator('form')).toHaveScreenshot('input-states-default.png');

      // Focus state
      await page.focus('.focus-input');
      await page.waitForTimeout(200);
      await expect(page.locator('form')).toHaveScreenshot('input-states-focus.png');

      // Hover state (move to first input)
      await page.hover('input:first-of-type');
      await page.waitForTimeout(200);
      await expect(page.locator('form')).toHaveScreenshot('input-states-hover.png');

      // Typing state
      await page.focus('.focus-input');
      await page.type('.focus-input', 'User is typing...');
      await page.waitForTimeout(200);
      await expect(page.locator('form')).toHaveScreenshot('input-states-typing.png');
    });

    test('Select dropdown states', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 40px; max-width: 500px;">
          <div style="display: flex; flex-direction: column; gap: 24px;">
            <div class="form-group">
              <label style="display: block; margin-bottom: 8px; font-weight: 500;">Default Select</label>
              <select style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px; font-size: 16px; background: white;">
                <option>Choose an option</option>
                <option>Option 1</option>
                <option>Option 2</option>
                <option>Option 3</option>
              </select>
            </div>
            
            <div class="form-group">
              <label style="display: block; margin-bottom: 8px; font-weight: 500;">Selected Option</label>
              <select style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px; font-size: 16px; background: white;">
                <option>Choose an option</option>
                <option selected>Option 2 (Selected)</option>
                <option>Option 3</option>
              </select>
            </div>
            
            <div class="form-group">
              <label style="display: block; margin-bottom: 8px; font-weight: 500;">Focus Select</label>
              <select class="focus-select" style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px; font-size: 16px; background: white;">
                <option>Focus on this select</option>
                <option>Spiritual Practice</option>
                <option>Meditation</option>
                <option>Yoga</option>
                <option>Mindfulness</option>
              </select>
            </div>
            
            <div class="form-group">
              <label style="display: block; margin-bottom: 8px; font-weight: 500;">Disabled Select</label>
              <select disabled style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px; font-size: 16px; background: #f7fafc; color: #a0aec0; cursor: not-allowed;">
                <option>Disabled option</option>
              </select>
            </div>
          </div>
        </div>
        <style>
          select:not(:disabled):hover {
            border-color: #cbd5e0 !important;
          }
          select:not(:disabled):focus {
            outline: none !important;
            border-color: #667eea !important;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1) !important;
          }
        </style>
      `);

      await expect(page.locator('body')).toHaveScreenshot('select-states-default.png');

      // Focus state
      await page.focus('.focus-select');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('select-states-focus.png');

      // Hover state
      await page.hover('select:first-of-type');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('select-states-hover.png');

      // Opened state (click to open dropdown)
      await page.click('.focus-select');
      await page.waitForTimeout(300);
      await expect(page.locator('body')).toHaveScreenshot('select-states-opened.png');
    });

    test('Checkbox and radio button states', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 40px; max-width: 600px;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px;">
            <div>
              <h3>Checkboxes</h3>
              <div style="display: flex; flex-direction: column; gap: 16px;">
                <label style="display: flex; align-items: center; gap: 12px; cursor: pointer;">
                  <input type="checkbox" style="width: 18px; height: 18px; cursor: pointer;">
                  <span>Unchecked</span>
                </label>
                
                <label style="display: flex; align-items: center; gap: 12px; cursor: pointer;">
                  <input type="checkbox" checked style="width: 18px; height: 18px; cursor: pointer;">
                  <span>Checked</span>
                </label>
                
                <label class="hover-checkbox" style="display: flex; align-items: center; gap: 12px; cursor: pointer;">
                  <input type="checkbox" style="width: 18px; height: 18px; cursor: pointer;">
                  <span>Hover State</span>
                </label>
                
                <label style="display: flex; align-items: center; gap: 12px; cursor: not-allowed; opacity: 0.6;">
                  <input type="checkbox" disabled style="width: 18px; height: 18px; cursor: not-allowed;">
                  <span>Disabled</span>
                </label>
                
                <label style="display: flex; align-items: center; gap: 12px; cursor: not-allowed; opacity: 0.6;">
                  <input type="checkbox" disabled checked style="width: 18px; height: 18px; cursor: not-allowed;">
                  <span>Disabled Checked</span>
                </label>
              </div>
            </div>
            
            <div>
              <h3>Radio Buttons</h3>
              <div style="display: flex; flex-direction: column; gap: 16px;">
                <label style="display: flex; align-items: center; gap: 12px; cursor: pointer;">
                  <input type="radio" name="relationship-goal" value="casual" style="width: 18px; height: 18px; cursor: pointer;">
                  <span>Casual Dating</span>
                </label>
                
                <label style="display: flex; align-items: center; gap: 12px; cursor: pointer;">
                  <input type="radio" name="relationship-goal" value="serious" checked style="width: 18px; height: 18px; cursor: pointer;">
                  <span>Serious Relationship</span>
                </label>
                
                <label class="hover-radio" style="display: flex; align-items: center; gap: 12px; cursor: pointer;">
                  <input type="radio" name="relationship-goal" value="marriage" style="width: 18px; height: 18px; cursor: pointer;">
                  <span>Marriage</span>
                </label>
                
                <label style="display: flex; align-items: center; gap: 12px; cursor: not-allowed; opacity: 0.6;">
                  <input type="radio" name="disabled-group" disabled style="width: 18px; height: 18px; cursor: not-allowed;">
                  <span>Disabled Option</span>
                </label>
              </div>
            </div>
          </div>
        </div>
        <style>
          label:hover:not([style*="cursor: not-allowed"]) {
            background-color: rgba(102, 126, 234, 0.05) !important;
            border-radius: 6px !important;
            padding: 8px !important;
            margin: -8px !important;
          }
          input[type="checkbox"]:focus, input[type="radio"]:focus {
            outline: 2px solid #667eea !important;
            outline-offset: 2px !important;
          }
        </style>
      `);

      await expect(page.locator('body')).toHaveScreenshot('checkbox-radio-default.png');

      // Hover states
      await page.hover('.hover-checkbox');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('checkbox-radio-checkbox-hover.png');

      await page.hover('.hover-radio');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('checkbox-radio-radio-hover.png');

      // Focus states
      await page.focus('input[type="checkbox"]:first-of-type');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('checkbox-radio-checkbox-focus.png');

      await page.focus('input[type="radio"]:first-of-type');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('checkbox-radio-radio-focus.png');
    });
  });

  test.describe('Card and Link Interactive States', () => {
    test('Card hover and focus states', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 40px;">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px;">
            <div class="card clickable-card" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; cursor: pointer; transition: all 0.2s ease;">
              <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 16px;">
                <div style="width: 60px; height: 60px; background: linear-gradient(45deg, #667eea, #764ba2); border-radius: 50%;"></div>
                <div>
                  <h3 style="margin: 0 0 4px 0;">Sarah Johnson</h3>
                  <p style="margin: 0; color: #6b7280;">Individual User</p>
                </div>
              </div>
              <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                <span style="background: #e0e7ff; color: #3730a3; padding: 4px 12px; border-radius: 20px; font-size: 12px;">Meditation</span>
                <span style="background: #dcfce7; color: #166534; padding: 4px 12px; border-radius: 20px; font-size: 12px;">Yoga</span>
              </div>
              <div style="margin-top: 16px; color: #059669; font-weight: 600;">85% Compatible</div>
            </div>
            
            <div class="card hover-card" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; cursor: pointer; transition: all 0.2s ease;">
              <h3 style="margin: 0 0 12px 0;">Compatibility Result</h3>
              <div style="display: flex; align-items: center; gap: 16px;">
                <div style="width: 80px; height: 80px; border-radius: 50%; background: conic-gradient(#10b981 72%, #e5e7eb 0); display: flex; align-items: center; justify-content: center; color: #10b981; font-weight: bold;">
                  72%
                </div>
                <div style="flex: 1;">
                  <div style="margin-bottom: 8px;">
                    <span style="color: #6b7280;">Psychological:</span> <strong>75%</strong>
                  </div>
                  <div style="margin-bottom: 8px;">
                    <span style="color: #6b7280;">Spiritual:</span> <strong>68%</strong>
                  </div>
                  <div>
                    <span style="color: #6b7280;">Lifestyle:</span> <strong>74%</strong>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="card focus-card" tabindex="0" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; cursor: pointer; transition: all 0.2s ease;">
              <h3 style="margin: 0 0 12px 0;">Community Group</h3>
              <p style="color: #6b7280; margin: 0 0 16px 0;">Meditation Circle - Weekly group sessions for spiritual growth</p>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="color: #6b7280; font-size: 14px;">45 members</span>
                <button style="background: #667eea; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Join Group</button>
              </div>
            </div>
          </div>
        </div>
        <style>
          .card:hover {
            transform: translateY(-4px) !important;
            box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15) !important;
            border-color: #cbd5e0 !important;
          }
          .card:focus {
            outline: 3px solid rgba(102, 126, 234, 0.5) !important;
            outline-offset: 2px !important;
          }
        </style>
      `);

      // Default state
      await expect(page.locator('body')).toHaveScreenshot('cards-default-state.png');

      // Individual hover states
      await page.hover('.clickable-card');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('cards-first-hover.png');

      await page.hover('.hover-card');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('cards-second-hover.png');

      // Focus state
      await page.focus('.focus-card');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('cards-focus-state.png');

      // Focus + hover combination
      await page.hover('.focus-card');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('cards-focus-hover.png');
    });

    test('Link states and navigation', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 40px; max-width: 800px;">
          <div style="display: flex; flex-direction: column; gap: 24px;">
            <div>
              <h3>Text Links</h3>
              <p style="line-height: 1.6;">
                This is a paragraph with <a href="/spiritual-analysis" style="color: #667eea; text-decoration: underline;">spiritual analysis link</a> 
                and another <a href="/compatibility" class="hover-link" style="color: #667eea; text-decoration: underline;">compatibility link</a> 
                for testing hover states. There's also a <a href="/disabled" style="color: #a0aec0; text-decoration: line-through; cursor: not-allowed;">disabled link</a>.
              </p>
            </div>
            
            <div>
              <h3>Button Links</h3>
              <div style="display: flex; gap: 16px; flex-wrap: wrap;">
                <a href="/dashboard" class="btn-link" style="padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; display: inline-block;">Primary Link</a>
                <a href="/profile" class="btn-link secondary" style="padding: 12px 24px; background: transparent; color: #667eea; text-decoration: none; border: 2px solid #667eea; border-radius: 6px; display: inline-block;">Secondary Link</a>
                <a href="/settings" class="btn-link focus-link" style="padding: 12px 24px; background: #48bb78; color: white; text-decoration: none; border-radius: 6px; display: inline-block;">Success Link</a>
              </div>
            </div>
            
            <div>
              <h3>Navigation Links</h3>
              <nav style="background: #f8f9fa; padding: 16px; border-radius: 8px;">
                <ul style="list-style: none; padding: 0; margin: 0; display: flex; gap: 24px;">
                  <li><a href="/" style="color: #4a5568; text-decoration: none; padding: 8px 12px; border-radius: 4px;">Home</a></li>
                  <li><a href="/about" class="nav-hover" style="color: #4a5568; text-decoration: none; padding: 8px 12px; border-radius: 4px;">About</a></li>
                  <li><a href="/features" style="color: #4a5568; text-decoration: none; padding: 8px 12px; border-radius: 4px;">Features</a></li>
                  <li><a href="/contact" style="color: #667eea; text-decoration: none; padding: 8px 12px; border-radius: 4px; background: #e0e7ff; font-weight: 600;">Contact (Active)</a></li>
                </ul>
              </nav>
            </div>
            
            <div>
              <h3>Card Links</h3>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px;">
                <a href="/spiritual" class="card-link" style="text-decoration: none; color: inherit; display: block; background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; transition: all 0.2s;">
                  <h4 style="margin: 0 0 8px 0; color: #1a202c;">Spiritual Analysis</h4>
                  <p style="margin: 0; color: #6b7280; font-size: 14px;">Discover your spiritual compatibility through palmistry, astrology, and numerology.</p>
                </a>
                
                <a href="/compatibility" class="card-link hover-card-link" style="text-decoration: none; color: inherit; display: block; background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; transition: all 0.2s;">
                  <h4 style="margin: 0 0 8px 0; color: #1a202c;">Compatibility Test</h4>
                  <p style="margin: 0; color: #6b7280; font-size: 14px;">Take our comprehensive compatibility assessment.</p>
                </a>
              </div>
            </div>
          </div>
        </div>
        <style>
          a:hover {
            color: #5a67d8 !important;
          }
          .btn-link:hover {
            transform: translateY(-1px) !important;
            box-shadow: 0 4px 8px rgba(0,0,0,0.15) !important;
          }
          .btn-link.secondary:hover {
            background: #667eea !important;
            color: white !important;
          }
          nav a:hover {
            background: #e2e8f0 !important;
            color: #1a202c !important;
          }
          .card-link:hover {
            transform: translateY(-2px) !important;
            box-shadow: 0 8px 16px rgba(0,0,0,0.1) !important;
            border-color: #cbd5e0 !important;
          }
          a:focus {
            outline: 2px solid #667eea !important;
            outline-offset: 2px !important;
          }
        </style>
      `);

      // Default state
      await expect(page.locator('body')).toHaveScreenshot('links-default-state.png');

      // Text link hover
      await page.hover('.hover-link');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('links-text-hover.png');

      // Button link hover
      await page.hover('.btn-link');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('links-button-hover.png');

      // Navigation link hover
      await page.hover('.nav-hover');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('links-nav-hover.png');

      // Card link hover
      await page.hover('.hover-card-link');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('links-card-hover.png');

      // Focus states
      await page.focus('.focus-link');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('links-focus-state.png');
    });
  });

  test.describe('Modal and Tooltip Interactive States', () => {
    test('Modal interaction states', async ({ page }) => {
      await page.setContent(`
        <div>
          <button id="open-modal" style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: pointer;">Open Modal</button>
          
          <div id="modal-backdrop" style="display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 1000; animation: fadeIn 0.2s ease;">
            <div id="modal" style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; border-radius: 12px; padding: 32px; max-width: 500px; width: 90%; box-shadow: 0 20px 40px rgba(0,0,0,0.3);">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2 style="margin: 0;">Generate Pair Code</h2>
                <button id="close-modal" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #6b7280; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 50%;">×</button>
              </div>
              
              <form>
                <div style="margin-bottom: 20px;">
                  <label style="display: block; margin-bottom: 8px; font-weight: 500;">Partner Email (Optional)</label>
                  <input type="email" placeholder="partner@example.com" style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px;">
                </div>
                
                <div style="margin-bottom: 20px;">
                  <label style="display: block; margin-bottom: 8px; font-weight: 500;">Privacy Level</label>
                  <select style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px;">
                    <option>Anonymous</option>
                    <option>Private</option>
                    <option>Public</option>
                  </select>
                </div>
                
                <div style="display: flex; gap: 12px; justify-content: flex-end;">
                  <button type="button" id="cancel-modal" style="padding: 12px 24px; background: #e2e8f0; color: #4a5568; border: none; border-radius: 6px; cursor: pointer;">Cancel</button>
                  <button type="submit" style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: pointer;">Generate Code</button>
                </div>
              </form>
            </div>
          </div>
        </div>
        <style>
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          #close-modal:hover {
            background: #f3f4f6 !important;
            color: #1f2937 !important;
          }
          #cancel-modal:hover {
            background: #d1d5db !important;
          }
          button[type="submit"]:hover {
            background: #5a67d8 !important;
          }
        </style>
        <script>
          document.getElementById('open-modal').onclick = () => {
            document.getElementById('modal-backdrop').style.display = 'block';
          };
          document.getElementById('close-modal').onclick = () => {
            document.getElementById('modal-backdrop').style.display = 'none';
          };
          document.getElementById('cancel-modal').onclick = () => {
            document.getElementById('modal-backdrop').style.display = 'none';
          };
          document.getElementById('modal-backdrop').onclick = (e) => {
            if (e.target === document.getElementById('modal-backdrop')) {
              document.getElementById('modal-backdrop').style.display = 'none';
            }
          };
        </script>
      `);

      // Button default state
      await expect(page.locator('body')).toHaveScreenshot('modal-button-default.png');

      // Button hover state
      await page.hover('#open-modal');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('modal-button-hover.png');

      // Open modal
      await page.click('#open-modal');
      await page.waitForTimeout(300);
      await expect(page.locator('body')).toHaveScreenshot('modal-opened.png');

      // Modal close button hover
      await page.hover('#close-modal');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('modal-close-hover.png');

      // Modal form interactions
      await page.focus('input[type="email"]');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('modal-input-focus.png');

      // Modal button interactions
      await page.hover('#cancel-modal');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('modal-cancel-hover.png');

      await page.hover('button[type="submit"]');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('modal-submit-hover.png');
    });

    test('Tooltip interactive states', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 40px;">
          <div style="display: flex; flex-wrap: wrap; gap: 40px; align-items: center;">
            <div style="position: relative;">
              <button class="tooltip-trigger" data-tooltip="This is a helpful tooltip message">
                Hover for Tooltip
              </button>
              <div class="tooltip" style="position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%); background: #1a202c; color: white; padding: 8px 12px; border-radius: 6px; white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 0.2s; margin-bottom: 8px;">
                This is a helpful tooltip message
                <div style="position: absolute; top: 100%; left: 50%; transform: translateX(-50%); border: 6px solid transparent; border-top-color: #1a202c;"></div>
              </div>
            </div>
            
            <div style="position: relative;">
              <span class="info-icon" style="display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; background: #667eea; color: white; border-radius: 50%; cursor: help; font-size: 14px; font-weight: bold;">?</span>
              <div class="tooltip info-tooltip" style="position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%); background: #1a202c; color: white; padding: 12px; border-radius: 6px; width: 200px; opacity: 0; pointer-events: none; transition: opacity 0.2s; margin-bottom: 8px;">
                <strong>Compatibility Score:</strong><br>
                This score is calculated based on psychological, spiritual, and lifestyle factors.
                <div style="position: absolute; top: 100%; left: 50%; transform: translateX(-50%); border: 6px solid transparent; border-top-color: #1a202c;"></div>
              </div>
            </div>
            
            <div style="position: relative;">
              <input type="text" class="input-with-tooltip" placeholder="Enter your name" style="padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px;">
              <div class="tooltip input-tooltip" style="position: absolute; top: 100%; left: 0; background: #dc3545; color: white; padding: 8px 12px; border-radius: 6px; white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 0.2s; margin-top: 8px;">
                This field is required
                <div style="position: absolute; bottom: 100%; left: 12px; border: 6px solid transparent; border-bottom-color: #dc3545;"></div>
              </div>
            </div>
          </div>
        </div>
        <style>
          .tooltip-trigger {
            padding: 12px 24px;
            background: #667eea;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
          }
          .tooltip-trigger:hover + .tooltip,
          .info-icon:hover + .tooltip,
          .input-with-tooltip:focus + .tooltip {
            opacity: 1 !important;
          }
          .tooltip-trigger:hover {
            background: #5a67d8 !important;
          }
          .info-icon:hover {
            background: #5a67d8 !important;
            transform: scale(1.1) !important;
          }
          .input-with-tooltip:focus {
            border-color: #dc3545 !important;
            box-shadow: 0 0 0 3px rgba(220, 53, 69, 0.1) !important;
          }
        </style>
      `);

      // Default state
      await expect(page.locator('body')).toHaveScreenshot('tooltips-default.png');

      // Button tooltip hover
      await page.hover('.tooltip-trigger');
      await page.waitForTimeout(300);
      await expect(page.locator('body')).toHaveScreenshot('tooltips-button-hover.png');

      // Info icon tooltip hover
      await page.hover('.info-icon');
      await page.waitForTimeout(300);
      await expect(page.locator('body')).toHaveScreenshot('tooltips-info-hover.png');

      // Input error tooltip on focus
      await page.focus('.input-with-tooltip');
      await page.waitForTimeout(300);
      await expect(page.locator('body')).toHaveScreenshot('tooltips-input-focus.png');

      // Multiple tooltips (hover info while input focused)
      await page.hover('.info-icon');
      await page.waitForTimeout(300);
      await expect(page.locator('body')).toHaveScreenshot('tooltips-multiple.png');
    });
  });

  test.describe('Loading and Progress States', () => {
    test('Loading button states', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 40px;">
          <div style="display: flex; flex-direction: column; gap: 24px; max-width: 400px;">
            <button id="normal-btn" style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: pointer; min-width: 200px;">
              Click to Load
            </button>
            
            <button id="loading-btn" style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: wait; min-width: 200px; position: relative;">
              <span style="opacity: 0.7;">Loading...</span>
              <div style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); width: 16px; height: 16px; border: 2px solid white; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
            </button>
            
            <button id="success-btn" style="padding: 12px 24px; background: #48bb78; color: white; border: none; border-radius: 6px; cursor: pointer; min-width: 200px; position: relative;">
              <span>✓ Success!</span>
            </button>
            
            <button id="error-btn" style="padding: 12px 24px; background: #e53e3e; color: white; border: none; border-radius: 6px; cursor: pointer; min-width: 200px;">
              ✗ Error - Retry
            </button>
            
            <div style="margin-top: 20px;">
              <p style="margin-bottom: 8px; font-weight: 500;">Upload Progress</p>
              <div style="background: #e2e8f0; border-radius: 20px; height: 8px; overflow: hidden;">
                <div style="background: #667eea; height: 100%; width: 65%; transition: width 0.3s ease; border-radius: 20px;"></div>
              </div>
              <p style="margin-top: 4px; font-size: 14px; color: #6b7280;">65% complete</p>
            </div>
            
            <div style="margin-top: 20px;">
              <p style="margin-bottom: 8px; font-weight: 500;">Analysis in Progress</p>
              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="width: 24px; height: 24px; border: 3px solid #e2e8f0; border-top: 3px solid #667eea; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                <span style="color: #6b7280;">Analyzing compatibility...</span>
              </div>
            </div>
          </div>
        </div>
        <style>
          @keyframes spin {
            to { transform: translateY(-50%) rotate(360deg); }
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          button:not(#loading-btn):hover {
            transform: translateY(-1px) !important;
            box-shadow: 0 4px 8px rgba(0,0,0,0.15) !important;
          }
        </style>
      `);

      // Default states
      await expect(page.locator('body')).toHaveScreenshot('loading-states-default.png');

      // Hover states
      await page.hover('#normal-btn');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('loading-states-normal-hover.png');

      await page.hover('#success-btn');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('loading-states-success-hover.png');

      await page.hover('#error-btn');
      await page.waitForTimeout(200);
      await expect(page.locator('body')).toHaveScreenshot('loading-states-error-hover.png');

      // Simulated state transitions
      await page.evaluate(() => {
        const progressBar = document.querySelector('[style*="width: 65%"]') as HTMLElement;
        progressBar.style.width = '90%';
        
        const progressText = document.querySelector('[style*="font-size: 14px"]') as HTMLElement;
        progressText.textContent = '90% complete';
      });

      await page.waitForTimeout(300);
      await expect(page.locator('body')).toHaveScreenshot('loading-states-progress-updated.png');
    });
  });
});