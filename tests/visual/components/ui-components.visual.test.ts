/**
 * Component-Level Visual Regression Tests
 * Tests individual UI components across different states and variations
 */

import { test, expect } from '@playwright/test';

test.describe('HeartConnect UI Components Visual Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Navigate to component showcase page or create isolated component views
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Disable animations for consistent screenshots
    await page.addStyleTag({
      content: `
        *, *::before, *::after {
          animation-duration: 0s !important;
          animation-delay: 0s !important;
          transition-duration: 0s !important;
          transition-delay: 0s !important;
        }
      `
    });
  });

  test.describe('Form Components', () => {
    test('Login form - all states', async ({ page }) => {
      await page.goto('/auth/login');
      await page.waitForLoadState('networkidle');

      // Default state
      await expect(page.locator('.login-form')).toHaveScreenshot('login-form-default.png');

      // Fill form state
      await page.fill('input[type="email"]', 'test@example.com');
      await page.fill('input[type="password"]', 'password123');
      await expect(page.locator('.login-form')).toHaveScreenshot('login-form-filled.png');

      // Validation error state
      await page.fill('input[type="email"]', 'invalid-email');
      await page.click('button[type="submit"]');
      await page.waitForTimeout(500); // Wait for validation
      await expect(page.locator('.login-form')).toHaveScreenshot('login-form-validation-error.png');

      // Loading state (if applicable)
      await page.fill('input[type="email"]', 'test@example.com');
      await page.click('button[type="submit"]');
      await expect(page.locator('.login-form')).toHaveScreenshot('login-form-loading.png');
    });

    test('Registration form - spiritual preferences section', async ({ page }) => {
      await page.goto('/auth/register');
      await page.waitForLoadState('networkidle');

      // Default registration form
      await expect(page.locator('.registration-form')).toHaveScreenshot('registration-form-default.png');

      // Spiritual preferences expanded
      await page.click('[data-testid="spiritual-preferences-toggle"]', { timeout: 5000 }).catch(() => {
        // If toggle doesn't exist, try alternative selectors
        return page.click('button:has-text("Spiritual Preferences")', { timeout: 5000 }).catch(() => {
          return page.click('[data-section="spiritual"]', { timeout: 5000 }).catch(() => {
            console.log('Spiritual preferences toggle not found, skipping');
          });
        });
      });
      
      await page.waitForTimeout(500);
      await expect(page.locator('.registration-form')).toHaveScreenshot('registration-form-spiritual-expanded.png');

      // Form with selections
      await page.check('input[value="meditation"]').catch(() => {
        console.log('Meditation checkbox not found');
      });
      await page.check('input[value="yoga"]').catch(() => {
        console.log('Yoga checkbox not found');
      });
      await page.selectOption('select[name="relationship-goal"]', 'serious').catch(() => {
        console.log('Relationship goal select not found');
      });
      
      await expect(page.locator('.registration-form')).toHaveScreenshot('registration-form-with-selections.png');
    });

    test('Profile completion form', async ({ page }) => {
      // Mock authenticated state
      await page.evaluate(() => {
        localStorage.setItem('auth-token', 'mock-token');
        localStorage.setItem('user-profile', JSON.stringify({ incomplete: true }));
      });

      await page.goto('/profile/complete');
      await page.waitForLoadState('networkidle');

      // Profile completion form - step 1
      await expect(page.locator('.profile-completion-form')).toHaveScreenshot('profile-completion-step1.png');

      // Fill basic information
      await page.fill('input[name="name"]', 'Visual Test User');
      await page.fill('input[name="age"]', '28');
      await page.selectOption('select[name="gender"]', 'prefer-not-to-say').catch(() => {
        console.log('Gender select not found');
      });

      // Step 1 filled
      await expect(page.locator('.profile-completion-form')).toHaveScreenshot('profile-completion-step1-filled.png');

      // Progress to step 2 (if multi-step)
      await page.click('button:has-text("Continue")').catch(() => {
        console.log('Continue button not found');
      });
      await page.waitForTimeout(500);
      await expect(page.locator('.profile-completion-form')).toHaveScreenshot('profile-completion-step2.png');
    });
  });

  test.describe('Button Components', () => {
    test('Primary buttons - all states', async ({ page }) => {
      // Create a test page with buttons in different states
      await page.setContent(`
        <div style="padding: 20px; display: flex; flex-direction: column; gap: 20px;">
          <button class="btn-primary">Default Primary</button>
          <button class="btn-primary" disabled>Disabled Primary</button>
          <button class="btn-primary loading">Loading Primary</button>
          <button class="btn-secondary">Secondary Button</button>
          <button class="btn-outline">Outline Button</button>
          <button class="btn-danger">Danger Button</button>
          <button class="btn-success">Success Button</button>
        </div>
      `);

      await expect(page.locator('body')).toHaveScreenshot('buttons-all-states.png');

      // Hover state
      await page.hover('.btn-primary:first-child');
      await expect(page.locator('body')).toHaveScreenshot('buttons-primary-hover.png');

      // Focus state
      await page.focus('.btn-primary:first-child');
      await expect(page.locator('body')).toHaveScreenshot('buttons-primary-focus.png');

      // Active/pressed state
      await page.mouse.move(100, 100); // Move away from button
      await page.mouse.down();
      await page.locator('.btn-primary:first-child').dispatchEvent('mousedown');
      await expect(page.locator('body')).toHaveScreenshot('buttons-primary-active.png');
    });

    test('Icon buttons and action buttons', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 20px; display: flex; flex-wrap: wrap; gap: 15px; align-items: center;">
          <button class="btn-icon"><svg width="16" height="16"><path d="M8 2l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4z"/></svg></button>
          <button class="btn-icon-text"><svg width="16" height="16"><path d="M12 2l3.09 6.26L22 9l-5 4.87L18.18 21 12 17.27 5.82 21 7 13.87 2 9l6.91-.74L12 2z"/></svg> Favorite</button>
          <button class="btn-floating">+</button>
          <button class="btn-chip">Meditation <span class="close">×</span></button>
          <button class="btn-pill">Spiritual Growth</button>
          <button class="btn-gradient">Get Started</button>
        </div>
      `);

      await expect(page.locator('body')).toHaveScreenshot('icon-action-buttons.png');
    });
  });

  test.describe('Card Components', () => {
    test('Profile cards - different user types', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 20px; display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px;">
          <div class="profile-card individual">
            <div class="profile-image">
              <div style="width: 80px; height: 80px; background: linear-gradient(45deg, #667eea, #764ba2); border-radius: 50%;"></div>
            </div>
            <div class="profile-info">
              <h3>Sarah Johnson</h3>
              <p>Individual User</p>
              <div class="compatibility-score">85% Compatible</div>
              <div class="spiritual-practices">
                <span class="tag">Meditation</span>
                <span class="tag">Yoga</span>
              </div>
            </div>
          </div>
          
          <div class="profile-card coach">
            <div class="profile-image">
              <div style="width: 80px; height: 80px; background: linear-gradient(45deg, #f093fb, #f5576c); border-radius: 50%;"></div>
            </div>
            <div class="profile-info">
              <h3>Dr. Michael Chen</h3>
              <p>Relationship Coach</p>
              <div class="rating">★★★★★ 4.9</div>
              <div class="specializations">
                <span class="tag">Couples Therapy</span>
                <span class="tag">Spiritual Guidance</span>
              </div>
            </div>
          </div>
        </div>
      `);

      await expect(page.locator('body')).toHaveScreenshot('profile-cards-user-types.png');
    });

    test('Compatibility result cards', async ({ page }) => {
      await page.goto('/compatibility-gallery').catch(() => {
        // If route doesn't exist, create mock content
      });
      
      await page.setContent(`
        <div style="padding: 20px; display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 20px;">
          <div class="compatibility-card high-compatibility">
            <div class="score-circle">
              <div class="score">85%</div>
            </div>
            <div class="dimensions">
              <div class="dimension">
                <span>Psychological</span>
                <div class="bar"><div class="fill" style="width: 88%"></div></div>
                <span>88%</span>
              </div>
              <div class="dimension">
                <span>Spiritual</span>
                <div class="bar"><div class="fill" style="width: 82%"></div></div>
                <span>82%</span>
              </div>
              <div class="dimension">
                <span>Lifestyle</span>
                <div class="bar"><div class="fill" style="width: 87%"></div></div>
                <span>87%</span>
              </div>
            </div>
            <div class="insights">High compatibility with strong spiritual alignment</div>
          </div>
          
          <div class="compatibility-card medium-compatibility">
            <div class="score-circle">
              <div class="score">72%</div>
            </div>
            <div class="dimensions">
              <div class="dimension">
                <span>Psychological</span>
                <div class="bar"><div class="fill" style="width: 75%"></div></div>
                <span>75%</span>
              </div>
              <div class="dimension">
                <span>Spiritual</span>
                <div class="bar"><div class="fill" style="width: 68%"></div></div>
                <span>68%</span>
              </div>
              <div class="dimension">
                <span>Lifestyle</span>
                <div class="bar"><div class="fill" style="width: 74%"></div></div>
                <span>74%</span>
              </div>
            </div>
            <div class="insights">Good compatibility with growth opportunities</div>
          </div>
        </div>
      `);

      await expect(page.locator('body')).toHaveScreenshot('compatibility-result-cards.png');
    });

    test('Community cards - forums and groups', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 20px; display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px;">
          <div class="community-card forum">
            <div class="card-header">
              <h3>Spiritual Growth Discussion</h3>
              <span class="member-count">245 members</span>
            </div>
            <div class="card-content">
              <p>A space to share experiences and insights about spiritual development in relationships.</p>
              <div class="stats">
                <span>24 posts this week</span>
                <span>•</span>
                <span>Active now</span>
              </div>
            </div>
            <div class="card-actions">
              <button class="btn-outline">Join Discussion</button>
            </div>
          </div>
          
          <div class="community-card group">
            <div class="card-header">
              <h3>Meditation Circle</h3>
              <span class="member-count">89 members</span>
            </div>
            <div class="card-content">
              <p>Weekly group meditation sessions for couples and individuals.</p>
              <div class="schedule">
                <span>Next: Tomorrow 7:00 PM</span>
              </div>
            </div>
            <div class="card-actions">
              <button class="btn-primary">Join Group</button>
            </div>
          </div>
        </div>
      `);

      await expect(page.locator('body')).toHaveScreenshot('community-cards.png');
    });
  });

  test.describe('Input Components', () => {
    test('Form inputs - all types and states', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 20px; max-width: 600px;">
          <form class="visual-test-form">
            <div class="form-group">
              <label>Text Input</label>
              <input type="text" placeholder="Enter your name" />
            </div>
            
            <div class="form-group">
              <label>Text Input (Filled)</label>
              <input type="text" value="John Doe" />
            </div>
            
            <div class="form-group">
              <label>Text Input (Error)</label>
              <input type="text" class="error" value="Invalid input" />
              <span class="error-message">This field is required</span>
            </div>
            
            <div class="form-group">
              <label>Email Input</label>
              <input type="email" placeholder="your@email.com" />
            </div>
            
            <div class="form-group">
              <label>Password Input</label>
              <input type="password" placeholder="Password" />
            </div>
            
            <div class="form-group">
              <label>Select Dropdown</label>
              <select>
                <option>Choose an option</option>
                <option>Option 1</option>
                <option>Option 2</option>
              </select>
            </div>
            
            <div class="form-group">
              <label>Textarea</label>
              <textarea placeholder="Tell us about yourself..."></textarea>
            </div>
            
            <div class="form-group">
              <label>Checkboxes</label>
              <div class="checkbox-group">
                <label><input type="checkbox" /> Meditation</label>
                <label><input type="checkbox" checked /> Yoga</label>
                <label><input type="checkbox" /> Mindfulness</label>
              </div>
            </div>
            
            <div class="form-group">
              <label>Radio Buttons</label>
              <div class="radio-group">
                <label><input type="radio" name="goal" /> Casual Dating</label>
                <label><input type="radio" name="goal" checked /> Serious Relationship</label>
                <label><input type="radio" name="goal" /> Marriage</label>
              </div>
            </div>
            
            <div class="form-group">
              <label>Range Slider</label>
              <input type="range" min="0" max="100" value="75" />
              <div class="range-labels">
                <span>Not Important</span>
                <span>Very Important</span>
              </div>
            </div>
            
            <div class="form-group">
              <label>File Upload</label>
              <input type="file" />
            </div>
          </form>
        </div>
      `);

      await expect(page.locator('.visual-test-form')).toHaveScreenshot('form-inputs-all-types.png');

      // Focus states
      await page.focus('input[type="text"]:first-of-type');
      await expect(page.locator('.visual-test-form')).toHaveScreenshot('form-inputs-text-focus.png');

      await page.focus('select');
      await expect(page.locator('.visual-test-form')).toHaveScreenshot('form-inputs-select-focus.png');

      await page.focus('textarea');
      await expect(page.locator('.visual-test-form')).toHaveScreenshot('form-inputs-textarea-focus.png');
    });

    test('Specialized spiritual analysis inputs', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 20px; max-width: 800px;">
          <div class="spiritual-analysis-inputs">
            <div class="palmistry-input">
              <h3>Palmistry Analysis</h3>
              <div class="hand-diagram">
                <div style="width: 200px; height: 300px; background: #f5f5f5; border: 2px solid #ddd; border-radius: 50px 50px 20px 20px; position: relative;">
                  <div class="heart-line" style="position: absolute; top: 80px; left: 20px; width: 160px; height: 2px; background: red;"></div>
                  <div class="head-line" style="position: absolute; top: 120px; left: 20px; width: 140px; height: 2px; background: blue;"></div>
                  <div class="life-line" style="position: absolute; top: 100px; left: 20px; width: 2px; height: 180px; background: green; border-radius: 50%;"></div>
                </div>
              </div>
              <div class="analysis-inputs">
                <label>Heart Line Quality</label>
                <select>
                  <option>Strong and Clear</option>
                  <option>Faint</option>
                  <option>Broken</option>
                </select>
              </div>
            </div>
            
            <div class="astrology-input">
              <h3>Astrological Information</h3>
              <div class="birth-info">
                <div class="form-row">
                  <div class="form-group">
                    <label>Birth Date</label>
                    <input type="date" value="1995-06-15" />
                  </div>
                  <div class="form-group">
                    <label>Birth Time</label>
                    <input type="time" value="14:30" />
                  </div>
                </div>
                <div class="form-group">
                  <label>Birth Location</label>
                  <input type="text" placeholder="City, Country" />
                </div>
              </div>
            </div>
            
            <div class="numerology-input">
              <h3>Numerology Calculation</h3>
              <div class="name-analysis">
                <div class="form-group">
                  <label>Full Name</label>
                  <input type="text" placeholder="Enter full legal name" />
                </div>
                <div class="calculated-numbers">
                  <div class="number-result">
                    <span>Life Path: </span>
                    <strong>7</strong>
                  </div>
                  <div class="number-result">
                    <span>Expression: </span>
                    <strong>3</strong>
                  </div>
                  <div class="number-result">
                    <span>Soul Urge: </span>
                    <strong>11</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `);

      await expect(page.locator('.spiritual-analysis-inputs')).toHaveScreenshot('spiritual-analysis-inputs.png');
    });
  });

  test.describe('Navigation Components', () => {
    test('Main navigation - desktop and mobile states', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Desktop navigation
      await expect(page.locator('nav, header')).toHaveScreenshot('navigation-desktop.png');

      // Mobile navigation (if responsive)
      await page.setViewportSize({ width: 375, height: 812 });
      await page.waitForTimeout(500);
      await expect(page.locator('nav, header')).toHaveScreenshot('navigation-mobile.png');

      // Mobile menu opened (if hamburger menu exists)
      await page.click('[data-testid="mobile-menu-toggle"]').catch(() => {
        return page.click('.hamburger, .menu-toggle').catch(() => {
          console.log('Mobile menu toggle not found');
        });
      });
      await page.waitForTimeout(500);
      await expect(page.locator('body')).toHaveScreenshot('navigation-mobile-open.png');
    });

    test('Dashboard navigation sidebar', async ({ page }) => {
      // Mock authenticated state
      await page.evaluate(() => {
        localStorage.setItem('auth-token', 'mock-token');
        localStorage.setItem('user-profile', JSON.stringify({ role: 'individual', complete: true }));
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // Dashboard sidebar
      await expect(page.locator('.sidebar, .navigation-sidebar')).toHaveScreenshot('dashboard-sidebar.png');

      // Collapsed sidebar (if feature exists)
      await page.click('[data-testid="sidebar-toggle"]').catch(() => {
        console.log('Sidebar toggle not found');
      });
      await page.waitForTimeout(500);
      await expect(page.locator('.sidebar, .navigation-sidebar')).toHaveScreenshot('dashboard-sidebar-collapsed.png');
    });

    test('Breadcrumb navigation', async ({ page }) => {
      await page.setContent(`
        <div style="padding: 20px;">
          <nav class="breadcrumb">
            <a href="/">Home</a>
            <span class="separator">/</span>
            <a href="/dashboard">Dashboard</a>
            <span class="separator">/</span>
            <a href="/profile">Profile</a>
            <span class="separator">/</span>
            <span class="current">Settings</span>
          </nav>
        </div>
      `);

      await expect(page.locator('.breadcrumb')).toHaveScreenshot('breadcrumb-navigation.png');
    });
  });

  test.describe('Modal and Dialog Components', () => {
    test('Modal dialogs - various types', async ({ page }) => {
      await page.setContent(`
        <div style="position: relative;">
          <div class="modal-backdrop" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 1000;">
            <div class="modal" style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; border-radius: 10px; padding: 30px; max-width: 500px; width: 90%;">
              <div class="modal-header">
                <h2>Confirm Action</h2>
                <button class="close-btn" style="position: absolute; top: 15px; right: 15px;">×</button>
              </div>
              <div class="modal-body">
                <p>Are you sure you want to delete this compatibility result? This action cannot be undone.</p>
              </div>
              <div class="modal-actions" style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px;">
                <button class="btn-secondary">Cancel</button>
                <button class="btn-danger">Delete</button>
              </div>
            </div>
          </div>
        </div>
      `);

      await expect(page.locator('body')).toHaveScreenshot('modal-confirmation.png');

      // Success modal
      await page.setContent(`
        <div style="position: relative;">
          <div class="modal-backdrop" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 1000;">
            <div class="modal success" style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; border-radius: 10px; padding: 30px; max-width: 400px; width: 90%; text-align: center;">
              <div class="success-icon" style="color: green; font-size: 3em; margin-bottom: 15px;">✓</div>
              <h2>Success!</h2>
              <p>Your compatibility analysis has been completed successfully.</p>
              <button class="btn-primary" style="margin-top: 20px;">View Results</button>
            </div>
          </div>
        </div>
      `);

      await expect(page.locator('body')).toHaveScreenshot('modal-success.png');

      // Form modal
      await page.setContent(`
        <div style="position: relative;">
          <div class="modal-backdrop" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 1000;">
            <div class="modal" style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; border-radius: 10px; padding: 30px; max-width: 600px; width: 90%;">
              <div class="modal-header">
                <h2>Generate Pair Code</h2>
                <button class="close-btn" style="position: absolute; top: 15px; right: 15px;">×</button>
              </div>
              <form class="modal-body">
                <div class="form-group">
                  <label>Partner's Email (Optional)</label>
                  <input type="email" placeholder="partner@example.com" />
                </div>
                <div class="form-group">
                  <label>Privacy Level</label>
                  <select>
                    <option>Public</option>
                    <option>Private</option>
                    <option>Anonymous</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Expiration</label>
                  <select>
                    <option>7 days</option>
                    <option>30 days</option>
                    <option>Never</option>
                  </select>
                </div>
              </form>
              <div class="modal-actions" style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px;">
                <button class="btn-secondary">Cancel</button>
                <button class="btn-primary">Generate Code</button>
              </div>
            </div>
          </div>
        </div>
      `);

      await expect(page.locator('body')).toHaveScreenshot('modal-form.png');
    });
  });
});