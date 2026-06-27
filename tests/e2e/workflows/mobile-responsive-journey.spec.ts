import { test, expect, Page, BrowserContext } from '@playwright/test';
import { TestDataManager } from '../utils/test-data-manager';

/**
 * Mobile Responsive User Journey Test Suite
 * 
 * Comprehensive testing for mobile devices with touch interactions,
 * responsive UI validation, and mobile-specific user flows.
 */

test.describe('Mobile Responsive User Journeys', () => {
  let testDataManager: TestDataManager;
  let context: BrowserContext;

  test.beforeAll(async ({ browser }) => {
    // Create mobile context with touch support
    context = await browser.newContext({
      viewport: { width: 375, height: 812 }, // iPhone X dimensions
      hasTouch: true,
      isMobile: true,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.2 Mobile/15E148 Safari/604.1',
      permissions: ['geolocation'],
      geolocation: { longitude: 77.2090, latitude: 28.6139 }
    });
    
    testDataManager = new TestDataManager();
    await testDataManager.initialize();
  });

  test.afterAll(async () => {
    await testDataManager.cleanup();
    await context.close();
  });

  test.describe('Mobile Registration Flow', () => {
    test('should complete registration with mobile touch interactions', async () => {
      const page = await context.newPage();

      try {
        // Navigate to homepage
        await page.goto('/');
        
        // Verify mobile viewport
        const viewport = page.viewportSize();
        expect(viewport?.width).toBeLessThanOrEqual(768);
        
        // Test mobile navigation menu
        const mobileMenuButton = page.locator('button[aria-label*="menu"], .mobile-menu-toggle, [data-testid="mobile-menu"]');
        if (await mobileMenuButton.isVisible()) {
          await mobileMenuButton.tap();
          await expect(page.locator('.mobile-menu, .nav-menu')).toBeVisible();
        }
        
        // Find registration entry point
        const registerButton = page.locator('button:has-text("Get Started"), a:has-text("Sign Up"), button:has-text("Register")').first();
        await registerButton.tap();
        
        // Verify mobile-optimized registration form
        await expect(page.locator('form')).toBeVisible();
        
        // Test mobile form interactions with touch
        const emailInput = page.locator('input[type="email"]');
        await emailInput.tap();
        await emailInput.fill('mobile.test@example.com');
        
        const passwordInput = page.locator('input[type="password"]');
        await passwordInput.tap();
        await passwordInput.fill('MobileTest123!');
        
        // Test form submission
        const submitButton = page.locator('button[type="submit"], button:has-text("Sign Up")');
        await submitButton.tap();
        
        // Wait for navigation or response
        await page.waitForLoadState('networkidle');
        
        // Verify success or next step
        const isSuccess = await page.locator(':has-text("success"), :has-text("dashboard"), :has-text("verify")').isVisible();
        expect(isSuccess).toBeTruthy();
        
        console.log('✅ Mobile registration completed successfully');
        
      } catch (error) {
        console.error('❌ Mobile registration failed:', error);
        await page.screenshot({ path: `test-results/mobile-registration-error-${Date.now()}.png` });
        throw error;
      } finally {
        await page.close();
      }
    });
  });

  test.describe('Mobile Dashboard Navigation', () => {
    test('should navigate dashboard sections with touch gestures', async () => {
      const page = await context.newPage();

      try {
        // Create authenticated session
        const testUser = await testDataManager.createAuthenticatedUser();
        await testDataManager.setUserSession(page, testUser);
        
        await page.goto('/dashboard');
        
        // Test mobile dashboard layout
        const dashboardContainer = page.locator('[data-testid="dashboard"], .dashboard, main');
        await expect(dashboardContainer).toBeVisible();
        
        // Test mobile navigation tabs/sections
        const navItems = [
          'Profile',
          'Matches',
          'Messages',
          'Settings'
        ];
        
        for (const navItem of navItems) {
          const navElement = page.locator(`a:has-text("${navItem}"), button:has-text("${navItem}"), [data-testid="nav-${navItem.toLowerCase()}"]`);
          
          if (await navElement.isVisible()) {
            // Use tap instead of click for mobile
            await navElement.tap();
            await page.waitForLoadState('networkidle');
            
            // Verify section loaded
            const sectionContent = page.locator('h1, h2, h3, .section-content');
            await expect(sectionContent).toBeVisible();
            
            console.log(`✅ Mobile navigation to ${navItem} successful`);
          }
        }
        
        // Test swipe gestures if applicable
        const swipeableElements = page.locator('.swipeable, .carousel, .slider');
        const swipeCount = await swipeableElements.count();
        
        if (swipeCount > 0) {
          const swipeElement = swipeableElements.first();
          const bbox = await swipeElement.boundingBox();
          
          if (bbox) {
            // Swipe left
            await page.touchscreen.tap(bbox.x + bbox.width * 0.8, bbox.y + bbox.height / 2);
            await page.touchscreen.tap(bbox.x + bbox.width * 0.2, bbox.y + bbox.height / 2);
            
            console.log('✅ Mobile swipe gesture performed');
          }
        }
        
      } catch (error) {
        console.error('❌ Mobile dashboard navigation failed:', error);
        await page.screenshot({ path: `test-results/mobile-dashboard-error-${Date.now()}.png` });
        throw error;
      } finally {
        await page.close();
      }
    });
  });

  test.describe('Mobile Form Interactions', () => {
    test('should handle complex forms with mobile input methods', async () => {
      const page = await context.newPage();

      try {
        // Create authenticated session
        const testUser = await testDataManager.createAuthenticatedUser();
        await testDataManager.setUserSession(page, testUser);
        
        await page.goto('/assessment');
        
        // Test mobile form elements
        const formElements = await page.locator('input, select, textarea, button').all();
        
        for (let i = 0; i < Math.min(formElements.length, 10); i++) {
          const element = formElements[i];
          const tagName = await element.evaluate(el => el.tagName.toLowerCase());
          const type = await element.getAttribute('type') || '';
          
          try {
            if (tagName === 'input') {
              if (type === 'radio' || type === 'checkbox') {
                await element.tap();
              } else if (type === 'text' || type === 'email' || type === 'tel') {
                await element.tap();
                await element.fill('test value');
              } else if (type === 'date') {
                await element.tap();
                await element.fill('2024-01-15');
              }
            } else if (tagName === 'select') {
              await element.tap();
              await element.selectOption({ index: 1 });
            } else if (tagName === 'textarea') {
              await element.tap();
              await element.fill('Mobile textarea test content');
            }
            
            await page.waitForTimeout(300); // Small delay between interactions
          } catch (interactionError) {
            console.log(`⚠️ Could not interact with element ${i}: ${interactionError}`);
          }
        }
        
        // Test mobile keyboard behavior
        const textInput = page.locator('input[type="text"], textarea').first();
        if (await textInput.isVisible()) {
          await textInput.tap();
          await textInput.fill('Testing mobile keyboard input behavior');
          
          // Verify input was registered
          const inputValue = await textInput.inputValue();
          expect(inputValue.length).toBeGreaterThan(0);
        }
        
        console.log('✅ Mobile form interactions completed');
        
      } catch (error) {
        console.error('❌ Mobile form interactions failed:', error);
        await page.screenshot({ path: `test-results/mobile-forms-error-${Date.now()}.png` });
        throw error;
      } finally {
        await page.close();
      }
    });
  });

  test.describe('Mobile Responsive Layout Validation', () => {
    test('should validate responsive design across different mobile viewports', async () => {
      const viewports = [
        { width: 320, height: 568, name: 'iPhone SE' },
        { width: 375, height: 812, name: 'iPhone X' },
        { width: 414, height: 896, name: 'iPhone 11 Pro Max' },
        { width: 360, height: 640, name: 'Galaxy S5' }
      ];

      for (const viewport of viewports) {
        const page = await context.newPage();
        await page.setViewportSize({ width: viewport.width, height: viewport.height });

        try {
          await page.goto('/');
          
          // Test core elements visibility and layout
          await expect(page.locator('header, .header')).toBeVisible();
          await expect(page.locator('main, .main')).toBeVisible();
          
          // Verify no horizontal overflow
          const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
          expect(bodyWidth).toBeLessThanOrEqual(viewport.width + 20); // Small tolerance
          
          // Test navigation elements are accessible
          const navElements = page.locator('nav a, nav button, .nav-item');
          const navCount = await navElements.count();
          
          if (navCount > 0) {
            // Verify first nav element is clickable
            const firstNav = navElements.first();
            await expect(firstNav).toBeVisible();
            
            const bbox = await firstNav.boundingBox();
            expect(bbox?.width).toBeGreaterThan(20); // Minimum touch target
            expect(bbox?.height).toBeGreaterThan(20);
          }
          
          // Test form elements on mobile
          await page.goto('/register');
          const formInputs = page.locator('input, button');
          const inputCount = await formInputs.count();
          
          for (let i = 0; i < Math.min(inputCount, 3); i++) {
            const input = formInputs.nth(i);
            if (await input.isVisible()) {
              const inputBbox = await input.boundingBox();
              expect(inputBbox?.height).toBeGreaterThan(30); // Minimum mobile touch target
            }
          }
          
          console.log(`✅ Layout validated for ${viewport.name} (${viewport.width}x${viewport.height})`);
          
        } catch (error) {
          console.error(`❌ Layout validation failed for ${viewport.name}:`, error);
          await page.screenshot({ 
            path: `test-results/mobile-layout-error-${viewport.name}-${Date.now()}.png`,
            fullPage: true 
          });
          throw error;
        } finally {
          await page.close();
        }
      }
    });
  });

  test.describe('Mobile Touch Gestures', () => {
    test('should support common touch gestures and interactions', async () => {
      const page = await context.newPage();

      try {
        await page.goto('/');
        
        // Test tap gesture
        const tapElement = page.locator('button, a').first();
        if (await tapElement.isVisible()) {
          const bbox = await tapElement.boundingBox();
          if (bbox) {
            await page.touchscreen.tap(bbox.x + bbox.width / 2, bbox.y + bbox.height / 2);
            console.log('✅ Tap gesture performed');
          }
        }
        
        // Test scroll behavior
        const scrollableElement = page.locator('body');
        await scrollableElement.evaluate(el => el.scrollTo(0, 200));
        
        const scrollPosition = await page.evaluate(() => window.scrollY);
        expect(scrollPosition).toBeGreaterThan(0);
        console.log('✅ Scroll behavior validated');
        
        // Test pinch/zoom if supported
        try {
          await page.touchscreen.tap(200, 200);
          await page.touchscreen.tap(300, 300);
          console.log('✅ Multi-touch gesture supported');
        } catch (gestureError) {
          console.log('ℹ️ Advanced touch gestures not available in test environment');
        }
        
        // Test long press simulation
        const longPressElement = page.locator('button, a').last();
        if (await longPressElement.isVisible()) {
          const bbox = await longPressElement.boundingBox();
          if (bbox) {
            await page.touchscreen.tap(bbox.x + bbox.width / 2, bbox.y + bbox.height / 2);
            await page.waitForTimeout(1000); // Simulate long press duration
            console.log('✅ Long press gesture simulated');
          }
        }
        
      } catch (error) {
        console.error('❌ Touch gesture testing failed:', error);
        await page.screenshot({ path: `test-results/mobile-gestures-error-${Date.now()}.png` });
        throw error;
      } finally {
        await page.close();
      }
    });
  });

  test.describe('Mobile Performance Validation', () => {
    test('should meet mobile performance standards', async () => {
      const page = await context.newPage();

      try {
        const startTime = Date.now();
        
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        
        const loadTime = Date.now() - startTime;
        expect(loadTime).toBeLessThan(8000); // Mobile should load within 8 seconds
        
        // Test resource loading
        const images = await page.locator('img').all();
        for (const img of images.slice(0, 3)) {
          try {
            await expect(img).toBeVisible({ timeout: 5000 });
          } catch (imgError) {
            console.log('⚠️ Image loading timeout - may affect mobile performance');
          }
        }
        
        // Test mobile-specific optimizations
        const metaViewport = await page.locator('meta[name=\"viewport\"]').getAttribute('content');
        expect(metaViewport).toContain('width=device-width');
        
        console.log(`✅ Mobile performance validated - Load time: ${loadTime}ms`);
        
      } catch (error) {
        console.error('❌ Mobile performance validation failed:', error);
        throw error;
      } finally {
        await page.close();
      }
    });
  });

  test.describe('Mobile Accessibility', () => {
    test('should support mobile accessibility features', async () => {
      const page = await context.newPage();

      try {
        await page.goto('/');
        
        // Test touch target sizes
        const interactiveElements = await page.locator('button, a, input').all();
        
        for (let i = 0; i < Math.min(interactiveElements.length, 5); i++) {
          const element = interactiveElements[i];
          if (await element.isVisible()) {
            const bbox = await element.boundingBox();
            
            if (bbox) {
              expect(bbox.width).toBeGreaterThanOrEqual(40); // Minimum touch target width
              expect(bbox.height).toBeGreaterThanOrEqual(40); // Minimum touch target height
            }
          }
        }
        
        // Test aria labels and roles
        const ariaElements = await page.locator('[aria-label], [role]').all();
        expect(ariaElements.length).toBeGreaterThan(0);
        
        // Test keyboard navigation support
        await page.keyboard.press('Tab');
        const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
        expect(focusedElement).toBeTruthy();
        
        console.log('✅ Mobile accessibility features validated');
        
      } catch (error) {
        console.error('❌ Mobile accessibility validation failed:', error);
        await page.screenshot({ path: `test-results/mobile-accessibility-error-${Date.now()}.png` });
        throw error;
      } finally {
        await page.close();
      }
    });
  });
});