/**
 * Theme and Accessibility State Visual Tests
 * Tests light/dark themes, user states, and accessibility modes
 */

import { test, expect } from '@playwright/test';

test.describe('HeartConnect Theme and Accessibility Visual Tests', () => {
  
  test.beforeEach(async ({ page }) => {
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

  test.describe('Light vs Dark Theme', () => {
    const testPages = [
      { path: '/', name: 'landing' },
      { path: '/auth/login', name: 'login' },
      { path: '/dashboard', name: 'dashboard' },
      { path: '/compatibility-gallery', name: 'compatibility-gallery' },
      { path: '/spiritual-analysis', name: 'spiritual-analysis' },
      { path: '/ai-chatbot', name: 'ai-chatbot' }
    ];

    testPages.forEach(({ path, name }) => {
      test(`${name} - light theme`, async ({ page }) => {
        // Set light theme
        await page.emulateMedia({ colorScheme: 'light' });
        await page.addStyleTag({
          content: `
            :root {
              color-scheme: light;
              --bg-primary: #ffffff;
              --bg-secondary: #f8f9fa;
              --text-primary: #212529;
              --text-secondary: #6c757d;
              --border-color: #dee2e6;
            }
          `
        });

        // Mock auth if needed
        if (name === 'dashboard') {
          await page.evaluate(() => {
            localStorage.setItem('auth-token', 'mock-token');
            localStorage.setItem('user-profile', JSON.stringify({ role: 'individual' }));
          });
        }

        await page.goto(path);
        await page.waitForLoadState('networkidle');

        await expect(page).toHaveScreenshot(`${name}-light-theme.png`, { fullPage: true });
      });

      test(`${name} - dark theme`, async ({ page }) => {
        // Set dark theme
        await page.emulateMedia({ colorScheme: 'dark' });
        await page.addStyleTag({
          content: `
            :root {
              color-scheme: dark;
              --bg-primary: #1a1a1a;
              --bg-secondary: #2d2d2d;
              --text-primary: #ffffff;
              --text-secondary: #b0b0b0;
              --border-color: #404040;
            }
            body {
              background-color: var(--bg-primary) !important;
              color: var(--text-primary) !important;
            }
            .card, .modal, .form-group {
              background-color: var(--bg-secondary) !important;
              color: var(--text-primary) !important;
              border-color: var(--border-color) !important;
            }
            input, textarea, select {
              background-color: var(--bg-secondary) !important;
              color: var(--text-primary) !important;
              border-color: var(--border-color) !important;
            }
          `
        });

        // Mock auth if needed
        if (name === 'dashboard') {
          await page.evaluate(() => {
            localStorage.setItem('auth-token', 'mock-token');
            localStorage.setItem('user-profile', JSON.stringify({ role: 'individual' }));
          });
        }

        await page.goto(path);
        await page.waitForLoadState('networkidle');

        await expect(page).toHaveScreenshot(`${name}-dark-theme.png`, { fullPage: true });
      });
    });

    test('Theme toggle component', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Create a theme toggle for testing
      await page.evaluate(() => {
        const toggle = document.createElement('div');
        toggle.innerHTML = `
          <div class="theme-toggle" style="position: fixed; top: 20px; right: 20px; z-index: 1000; background: white; padding: 10px; border-radius: 25px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 20px;">☀️</span>
            <div class="toggle-switch" style="width: 50px; height: 25px; background: #ddd; border-radius: 25px; position: relative; cursor: pointer;">
              <div class="toggle-slider" style="width: 20px; height: 20px; background: white; border-radius: 50%; position: absolute; top: 2.5px; left: 2.5px; transition: 0.3s; box-shadow: 0 1px 3px rgba(0,0,0,0.2);"></div>
            </div>
            <span style="font-size: 20px;">🌙</span>
          </div>
        `;
        document.body.appendChild(toggle);
      });

      // Light theme with toggle
      await expect(page.locator('.theme-toggle')).toHaveScreenshot('theme-toggle-light.png');

      // Dark theme with toggle (simulate toggle state)
      await page.evaluate(() => {
        const slider = document.querySelector('.toggle-slider') as HTMLElement;
        const toggleSwitch = document.querySelector('.toggle-switch') as HTMLElement;
        slider.style.transform = 'translateX(25px)';
        toggleSwitch.style.background = '#667eea';
        
        // Apply dark theme
        document.body.style.background = '#1a1a1a';
        document.body.style.color = '#ffffff';
        
        const themeToggle = document.querySelector('.theme-toggle') as HTMLElement;
        themeToggle.style.background = '#2d2d2d';
        themeToggle.style.color = '#ffffff';
      });

      await expect(page.locator('.theme-toggle')).toHaveScreenshot('theme-toggle-dark.png');
    });
  });

  test.describe('User State Variations', () => {
    test('Authenticated vs Anonymous states', async ({ page }) => {
      // Anonymous state
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await expect(page.locator('nav, header')).toHaveScreenshot('nav-anonymous-state.png');

      // Authenticated individual state
      await page.evaluate(() => {
        localStorage.setItem('auth-token', 'mock-token');
        localStorage.setItem('user-profile', JSON.stringify({
          role: 'individual',
          name: 'John Doe',
          profileComplete: true
        }));
      });
      await page.reload();
      await page.waitForLoadState('networkidle');
      await expect(page.locator('nav, header')).toHaveScreenshot('nav-individual-authenticated.png');

      // Authenticated coach state
      await page.evaluate(() => {
        localStorage.setItem('user-profile', JSON.stringify({
          role: 'coach',
          name: 'Dr. Sarah Wilson',
          profileComplete: true,
          specializations: ['relationship_counseling']
        }));
      });
      await page.reload();
      await page.waitForLoadState('networkidle');
      await expect(page.locator('nav, header')).toHaveScreenshot('nav-coach-authenticated.png');

      // Admin state
      await page.evaluate(() => {
        localStorage.setItem('user-profile', JSON.stringify({
          role: 'admin',
          name: 'Admin User',
          permissions: ['all']
        }));
      });
      await page.reload();
      await page.waitForLoadState('networkidle');
      await expect(page.locator('nav, header')).toHaveScreenshot('nav-admin-authenticated.png');
    });

    test('Profile completion states', async ({ page }) => {
      // Incomplete profile
      await page.evaluate(() => {
        localStorage.setItem('auth-token', 'mock-token');
        localStorage.setItem('user-profile', JSON.stringify({
          role: 'individual',
          name: 'New User',
          profileComplete: false,
          completionPercentage: 30
        }));
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot('dashboard-incomplete-profile.png', { fullPage: true });

      // Complete profile
      await page.evaluate(() => {
        localStorage.setItem('user-profile', JSON.stringify({
          role: 'individual',
          name: 'Complete User',
          profileComplete: true,
          completionPercentage: 100
        }));
      });

      await page.reload();
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot('dashboard-complete-profile.png', { fullPage: true });
    });

    test('Premium vs Free user states', async ({ page }) => {
      // Free user
      await page.evaluate(() => {
        localStorage.setItem('auth-token', 'mock-token');
        localStorage.setItem('user-profile', JSON.stringify({
          role: 'individual',
          name: 'Free User',
          subscription: 'free',
          limits: {
            compatibilityAnalyses: 1,
            spiritualAnalyses: 2,
            coachingSessions: 0
          }
        }));
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot('dashboard-free-user.png', { fullPage: true });

      // Premium user
      await page.evaluate(() => {
        localStorage.setItem('user-profile', JSON.stringify({
          role: 'individual',
          name: 'Premium User',
          subscription: 'premium',
          limits: {
            compatibilityAnalyses: -1, // unlimited
            spiritualAnalyses: -1,
            coachingSessions: 10
          }
        }));
      });

      await page.reload();
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot('dashboard-premium-user.png', { fullPage: true });
    });

    test('New user onboarding states', async ({ page }) => {
      // First-time user
      await page.evaluate(() => {
        localStorage.setItem('auth-token', 'mock-token');
        localStorage.setItem('user-profile', JSON.stringify({
          role: 'individual',
          name: 'New User',
          isFirstLogin: true,
          onboardingStep: 1,
          profileComplete: false
        }));
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot('dashboard-new-user-onboarding.png', { fullPage: true });

      // User with tutorial tooltips
      await page.evaluate(() => {
        // Create mock tutorial overlay
        const tutorial = document.createElement('div');
        tutorial.innerHTML = `
          <div class="tutorial-overlay" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); z-index: 2000;">
            <div class="tutorial-tooltip" style="position: absolute; top: 200px; left: 50%; transform: translateX(-50%); background: white; padding: 20px; border-radius: 10px; max-width: 300px; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
              <h3>Welcome to HeartConnect!</h3>
              <p>This is your personal dashboard where you can track your compatibility analyses and spiritual insights.</p>
              <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 15px;">
                <button class="btn-secondary">Skip Tour</button>
                <button class="btn-primary">Next</button>
              </div>
            </div>
          </div>
        `;
        document.body.appendChild(tutorial);
      });

      await expect(page).toHaveScreenshot('dashboard-tutorial-overlay.png');
    });
  });

  test.describe('Accessibility Modes', () => {
    test('High contrast mode', async ({ page }) => {
      // Enable high contrast
      await page.emulateMedia({ forcedColors: 'active' });
      await page.addStyleTag({
        content: `
          @media (forced-colors: active) {
            * {
              forced-color-adjust: none;
            }
            body {
              background-color: Canvas !important;
              color: CanvasText !important;
            }
            .btn-primary, button[type="submit"] {
              background-color: ButtonText !important;
              color: ButtonFace !important;
              border: 2px solid ButtonText !important;
            }
            .btn-secondary {
              background-color: ButtonFace !important;
              color: ButtonText !important;
              border: 2px solid ButtonText !important;
            }
            input, textarea, select {
              background-color: Field !important;
              color: FieldText !important;
              border: 2px solid ButtonText !important;
            }
            .card, .modal {
              background-color: Canvas !important;
              color: CanvasText !important;
              border: 2px solid ButtonText !important;
            }
            a {
              color: LinkText !important;
            }
            a:visited {
              color: VisitedText !important;
            }
          }
        `
      });

      const testPages = [
        { path: '/', name: 'landing' },
        { path: '/auth/login', name: 'login' },
        { path: '/dashboard', name: 'dashboard' }
      ];

      for (const { path, name } of testPages) {
        if (name === 'dashboard') {
          await page.evaluate(() => {
            localStorage.setItem('auth-token', 'mock-token');
            localStorage.setItem('user-profile', JSON.stringify({ role: 'individual' }));
          });
        }

        await page.goto(path);
        await page.waitForLoadState('networkidle');
        await expect(page).toHaveScreenshot(`${name}-high-contrast.png`, { fullPage: true });
      }
    });

    test('Reduced motion mode', async ({ page }) => {
      // Enable reduced motion
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.addStyleTag({
        content: `
          @media (prefers-reduced-motion: reduce) {
            *,
            *::before,
            *::after {
              animation-duration: 0.01ms !important;
              animation-iteration-count: 1 !important;
              transition-duration: 0.01ms !important;
              scroll-behavior: auto !important;
            }
          }
        `
      });

      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot('landing-reduced-motion.png', { fullPage: true });

      // Test interactive elements
      await page.hover('button:first-of-type');
      await expect(page).toHaveScreenshot('landing-reduced-motion-hover.png');
    });

    test('Large text mode', async ({ page }) => {
      // Simulate large text preferences
      await page.addStyleTag({
        content: `
          html {
            font-size: 20px !important;
          }
          body {
            font-size: 1.2rem !important;
            line-height: 1.6 !important;
          }
          h1 { font-size: 2.5rem !important; }
          h2 { font-size: 2rem !important; }
          h3 { font-size: 1.75rem !important; }
          h4 { font-size: 1.5rem !important; }
          button, input, textarea, select {
            font-size: 1.1rem !important;
            padding: 12px 16px !important;
          }
          .btn {
            min-height: 48px !important;
            font-size: 1.1rem !important;
          }
        `
      });

      const testPages = [
        { path: '/', name: 'landing' },
        { path: '/auth/login', name: 'login' },
        { path: '/auth/register', name: 'register' }
      ];

      for (const { path, name } of testPages) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        await expect(page).toHaveScreenshot(`${name}-large-text.png`, { fullPage: true });
      }
    });

    test('Screen reader focus indicators', async ({ page }) => {
      await page.addStyleTag({
        content: `
          /* Enhanced focus indicators for screen readers */
          *:focus {
            outline: 3px solid #0066cc !important;
            outline-offset: 2px !important;
            box-shadow: 0 0 0 1px #ffffff, 0 0 0 4px #0066cc !important;
          }
          
          /* Skip links for screen readers */
          .skip-link {
            position: absolute;
            top: -40px;
            left: 6px;
            background: #0066cc;
            color: white;
            padding: 8px;
            text-decoration: none;
            border-radius: 4px;
            z-index: 9999;
          }
          .skip-link:focus {
            top: 6px;
          }
          
          /* Improved form labels */
          label {
            font-weight: 600 !important;
            margin-bottom: 4px !important;
            display: block !important;
          }
          
          /* Better error states */
          .error, [aria-invalid="true"] {
            border: 2px solid #dc3545 !important;
            box-shadow: 0 0 0 2px rgba(220, 53, 69, 0.25) !important;
          }
          
          /* Improved button states */
          button:disabled, input:disabled {
            opacity: 0.6 !important;
            cursor: not-allowed !important;
          }
        `
      });

      // Add skip link
      await page.evaluate(() => {
        const skipLink = document.createElement('a');
        skipLink.href = '#main';
        skipLink.textContent = 'Skip to main content';
        skipLink.className = 'skip-link';
        document.body.insertBefore(skipLink, document.body.firstChild);
      });

      await page.goto('/auth/login');
      await page.waitForLoadState('networkidle');

      // Test focus states
      await page.keyboard.press('Tab'); // Focus first element
      await expect(page).toHaveScreenshot('login-focus-first-element.png');

      await page.keyboard.press('Tab'); // Focus email input
      await expect(page).toHaveScreenshot('login-focus-email-input.png');

      await page.keyboard.press('Tab'); // Focus password input
      await expect(page).toHaveScreenshot('login-focus-password-input.png');

      await page.keyboard.press('Tab'); // Focus submit button
      await expect(page).toHaveScreenshot('login-focus-submit-button.png');

      // Test error state with focus
      await page.fill('input[type="email"]', 'invalid-email');
      await page.click('button[type="submit"]');
      await page.focus('input[type="email"]');
      await page.waitForTimeout(500);
      await expect(page).toHaveScreenshot('login-focus-error-state.png');
    });

    test('Color blind accessibility', async ({ page }) => {
      // Test with simulated color blindness
      const colorBlindFilters = [
        {
          name: 'deuteranopia',
          filter: 'sepia(100%) hue-rotate(90deg) saturate(200%)'
        },
        {
          name: 'protanopia', 
          filter: 'sepia(100%) hue-rotate(180deg) saturate(150%)'
        },
        {
          name: 'tritanopia',
          filter: 'sepia(100%) hue-rotate(270deg) saturate(180%)'
        }
      ];

      for (const { name, filter } of colorBlindFilters) {
        await page.addStyleTag({
          content: `
            html {
              filter: ${filter} !important;
            }
          `
        });

        await page.goto('/compatibility-gallery');
        await page.waitForLoadState('networkidle');

        // Mock compatibility results with color coding
        await page.evaluate(() => {
          window.mockCompatibilityResults = [
            { id: 'high', score: 85, level: 'high' },
            { id: 'medium', score: 65, level: 'medium' }, 
            { id: 'low', score: 45, level: 'low' }
          ];
        });

        await page.reload();
        await page.waitForLoadState('networkidle');

        await expect(page).toHaveScreenshot(`compatibility-gallery-${name}.png`, { fullPage: true });

        // Remove filter for next iteration
        await page.addStyleTag({
          content: `html { filter: none !important; }`
        });
      }
    });
  });

  test.describe('Print Styles', () => {
    test('Print-friendly layouts', async ({ page }) => {
      const testPages = [
        { path: '/compatibility-gallery', name: 'compatibility-results' },
        { path: '/spiritual-analysis', name: 'spiritual-analysis' },
        { path: '/dashboard', name: 'dashboard-summary' }
      ];

      for (const { path, name } of testPages) {
        if (name === 'dashboard-summary') {
          await page.evaluate(() => {
            localStorage.setItem('auth-token', 'mock-token');
            localStorage.setItem('user-profile', JSON.stringify({ role: 'individual' }));
          });
        }

        await page.goto(path);
        await page.waitForLoadState('networkidle');

        // Apply print media styles
        await page.emulateMedia({ media: 'print' });
        await page.addStyleTag({
          content: `
            @media print {
              body {
                background: white !important;
                color: black !important;
                font-size: 12pt !important;
                line-height: 1.4 !important;
              }
              
              .no-print, 
              nav, 
              header, 
              footer, 
              .sidebar,
              .btn,
              button,
              [role="navigation"] {
                display: none !important;
              }
              
              .print-only {
                display: block !important;
              }
              
              a {
                color: black !important;
                text-decoration: underline !important;
              }
              
              .page-break {
                page-break-before: always;
              }
              
              h1, h2, h3 {
                page-break-after: avoid;
              }
              
              img {
                max-width: 100% !important;
                height: auto !important;
              }
            }
          `
        });

        await expect(page).toHaveScreenshot(`${name}-print-layout.png`, { fullPage: true });
      }
    });
  });

  test.describe('Custom Theme Variations', () => {
    test('Spiritual theme variations', async ({ page }) => {
      const spiritualThemes = [
        {
          name: 'earth',
          colors: {
            primary: '#8B4513',
            secondary: '#DEB887',
            accent: '#F4A460',
            background: '#FDF5E6'
          }
        },
        {
          name: 'water', 
          colors: {
            primary: '#4682B4',
            secondary: '#87CEEB',
            accent: '#20B2AA',
            background: '#F0F8FF'
          }
        },
        {
          name: 'fire',
          colors: {
            primary: '#DC143C',
            secondary: '#FF6347',
            accent: '#FF4500',
            background: '#FFF8DC'
          }
        },
        {
          name: 'air',
          colors: {
            primary: '#9370DB',
            secondary: '#DDA0DD',
            accent: '#BA55D3',
            background: '#F8F8FF'
          }
        }
      ];

      for (const theme of spiritualThemes) {
        await page.addStyleTag({
          content: `
            :root {
              --color-primary: ${theme.colors.primary};
              --color-secondary: ${theme.colors.secondary};
              --color-accent: ${theme.colors.accent};
              --bg-primary: ${theme.colors.background};
            }
            
            body {
              background-color: var(--bg-primary) !important;
            }
            
            .btn-primary, .primary-btn {
              background-color: var(--color-primary) !important;
              border-color: var(--color-primary) !important;
            }
            
            .btn-secondary, .secondary-btn {
              background-color: var(--color-secondary) !important;
              border-color: var(--color-secondary) !important;
              color: var(--color-primary) !important;
            }
            
            .accent-color, .highlight {
              color: var(--color-accent) !important;
            }
            
            .card, .modal {
              background-color: var(--bg-primary) !important;
              border-color: var(--color-secondary) !important;
            }
          `
        });

        await page.goto('/spiritual-analysis');
        await page.waitForLoadState('networkidle');

        await expect(page).toHaveScreenshot(`spiritual-analysis-${theme.name}-theme.png`, { 
          fullPage: true 
        });
      }
    });

    test('Seasonal theme variations', async ({ page }) => {
      const seasonalThemes = [
        {
          name: 'spring',
          styles: `
            body { 
              background: linear-gradient(135deg, #FFB6C1 0%, #98FB98 100%) !important; 
            }
            .card { 
              background: rgba(255, 255, 255, 0.9) !important;
              backdrop-filter: blur(10px) !important;
            }
          `
        },
        {
          name: 'summer',
          styles: `
            body { 
              background: linear-gradient(135deg, #FFD700 0%, #FF6347 100%) !important; 
            }
            .card { 
              background: rgba(255, 255, 255, 0.9) !important;
              backdrop-filter: blur(10px) !important;
            }
          `
        },
        {
          name: 'autumn',
          styles: `
            body { 
              background: linear-gradient(135deg, #CD853F 0%, #D2691E 100%) !important; 
            }
            .card { 
              background: rgba(255, 248, 220, 0.9) !important;
              backdrop-filter: blur(10px) !important;
            }
          `
        },
        {
          name: 'winter',
          styles: `
            body { 
              background: linear-gradient(135deg, #B0E0E6 0%, #4682B4 100%) !important; 
            }
            .card { 
              background: rgba(248, 248, 255, 0.9) !important;
              backdrop-filter: blur(10px) !important;
            }
          `
        }
      ];

      for (const theme of seasonalThemes) {
        await page.addStyleTag({ content: theme.styles });

        await page.goto('/');
        await page.waitForLoadState('networkidle');

        await expect(page).toHaveScreenshot(`landing-${theme.name}-theme.png`, { 
          fullPage: true 
        });
      }
    });
  });
});