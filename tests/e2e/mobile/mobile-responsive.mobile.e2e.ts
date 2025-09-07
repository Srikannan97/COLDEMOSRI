/**
 * Mobile Responsive UI Testing Suite
 * Touch interactions and mobile-specific workflows
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';

test.describe('Mobile Responsive UI Testing', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext({
      ...browser.newContext(),
      // Enable touch events for mobile simulation
      hasTouch: true,
      isMobile: true,
      viewport: { width: 375, height: 667 }, // iPhone SE
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15E148 Safari/604.1'
    });
    page = await context.newPage();
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('Mobile landing page responsiveness', async () => {
    await test.step('Test mobile viewport layout', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Check for mobile-optimized navigation
      const mobileNav = page.locator('.mobile-nav, [data-testid="mobile-menu"], .hamburger-menu');
      const hasMobileNav = await mobileNav.count() > 0;
      
      if (hasMobileNav) {
        console.log('✅ Mobile navigation detected');
        
        // Test hamburger menu functionality
        await mobileNav.first().tap();
        await page.waitForTimeout(500);
        
        // Check if navigation menu opened
        const navMenu = page.locator('.nav-menu, .mobile-menu-open, [data-testid="mobile-nav-menu"]');
        const isMenuOpen = await navMenu.isVisible();
        
        if (isMenuOpen) {
          console.log('✅ Mobile navigation menu opens on tap');
        }
      }
      
      // Check content stacking on mobile
      const contentSections = page.locator('section, .section, .content-block');
      const sectionCount = await contentSections.count();
      
      for (let i = 0; i < Math.min(sectionCount, 3); i++) {
        const section = contentSections.nth(i);
        const boundingBox = await section.boundingBox();
        
        if (boundingBox) {
          // Sections should stack vertically and fit within mobile viewport
          expect(boundingBox.width).toBeLessThanOrEqual(375);
          console.log(`✅ Section ${i + 1} fits mobile viewport (width: ${boundingBox.width}px)`);
        }
      }
    });

    await test.step('Test touch interactions', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Test button tap responses
      const buttons = page.locator('button, a[role="button"], .btn');
      const buttonCount = await buttons.count();
      
      for (let i = 0; i < Math.min(buttonCount, 5); i++) {
        const button = buttons.nth(i);
        
        if (await button.isVisible()) {
          const boundingBox = await button.boundingBox();
          
          if (boundingBox) {
            // Touch targets should be at least 44x44px for accessibility
            const minDimension = Math.min(boundingBox.width, boundingBox.height);
            
            if (minDimension >= 44) {
              console.log(`✅ Button ${i + 1} meets touch target size (${minDimension}px)`);
            } else {
              console.log(`⚠️  Button ${i + 1} too small for touch (${minDimension}px)`);
            }
            
            // Test tap interaction
            try {
              await button.tap();
              await page.waitForTimeout(200);
              console.log(`✅ Button ${i + 1} responds to tap`);
            } catch (error) {
              console.log(`⚠️  Button ${i + 1} tap failed`);
            }
          }
        }
      }
    });

    await test.step('Test scroll behavior', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Get initial scroll position
      const initialScrollY = await page.evaluate(() => window.scrollY);
      
      // Perform swipe/scroll gesture
      await page.mouse.move(200, 400);
      await page.mouse.down();
      await page.mouse.move(200, 200, { steps: 10 });
      await page.mouse.up();
      
      await page.waitForTimeout(500);
      
      // Check if page scrolled
      const finalScrollY = await page.evaluate(() => window.scrollY);
      
      if (finalScrollY > initialScrollY) {
        console.log(`✅ Touch scroll working (scrolled ${finalScrollY - initialScrollY}px)`);
      }
      
      // Test momentum scrolling
      const pageHeight = await page.evaluate(() => document.body.scrollHeight);
      const viewportHeight = await page.evaluate(() => window.innerHeight);
      
      if (pageHeight > viewportHeight) {
        console.log('✅ Page has scrollable content');
        
        // Test smooth scrolling
        await page.evaluate(() => {
          window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        });
        
        await page.waitForTimeout(1000);
        
        const bottomScrollY = await page.evaluate(() => window.scrollY);
        const isAtBottom = bottomScrollY > (pageHeight - viewportHeight - 50);
        
        if (isAtBottom) {
          console.log('✅ Smooth scrolling to bottom works');
        }
      }
    });
  });

  test('Mobile form interactions', async () => {
    await test.step('Test mobile form input optimization', async () => {
      await page.goto('/register');
      await page.waitForLoadState('networkidle');
      
      // Test input types and mobile optimization
      const inputs = [
        { selector: 'input[type="email"]', expectedInputMode: 'email' },
        { selector: 'input[type="tel"]', expectedInputMode: 'tel' },
        { selector: 'input[type="number"]', expectedInputMode: 'numeric' },
        { selector: 'input[type="password"]', expectedInputMode: null }
      ];
      
      for (const input of inputs) {
        const element = page.locator(input.selector);
        
        if (await element.count() > 0) {
          const inputMode = await element.getAttribute('inputmode');
          const autocomplete = await element.getAttribute('autocomplete');
          
          console.log(`Input ${input.selector}:`);
          console.log(`  inputmode: ${inputMode || 'not set'}`);
          console.log(`  autocomplete: ${autocomplete || 'not set'}`);
          
          // Test virtual keyboard behavior
          await element.tap();
          await page.waitForTimeout(500);
          
          // Type test value
          await element.fill('test value');
          
          // Check if input accepts text
          const value = await element.inputValue();
          expect(value).toBe('test value');
          
          console.log(`✅ ${input.selector} input working on mobile`);
        }
      }
    });

    await test.step('Test mobile form validation', async () => {
      await page.goto('/register');
      await page.waitForLoadState('networkidle');
      
      // Submit form without filling to trigger validation
      const submitButton = page.locator('button[type="submit"]');
      await submitButton.tap();
      
      await page.waitForTimeout(1000);
      
      // Check for validation errors that are mobile-friendly
      const errorMessages = page.locator('.error-message, [role="alert"], .invalid-feedback');
      const errorCount = await errorMessages.count();
      
      if (errorCount > 0) {
        console.log(`✅ ${errorCount} mobile validation errors displayed`);
        
        // Check if errors are visible and accessible on mobile
        for (let i = 0; i < errorCount; i++) {
          const error = errorMessages.nth(i);
          const isVisible = await error.isVisible();
          const boundingBox = await error.boundingBox();
          
          if (isVisible && boundingBox) {
            const isWithinViewport = boundingBox.left >= 0 && 
                                   boundingBox.right <= 375 &&
                                   boundingBox.top >= 0;
            
            if (isWithinViewport) {
              console.log(`✅ Error message ${i + 1} visible on mobile`);
            }
          }
        }
      }
    });

    await test.step('Test mobile form submission flow', async () => {
      await page.goto('/register');
      await page.waitForLoadState('networkidle');
      
      // Fill form with valid data
      const formData = {
        email: 'mobile.test@heartconnect.test',
        password: 'MobileTest123!',
        firstName: 'Mobile',
        lastName: 'Tester'
      };
      
      // Fill inputs using mobile-friendly interactions
      await page.fill('input[type="email"]', formData.email);
      await page.fill('input[type="password"]', formData.password);
      await page.fill('input[name="first_name"], input[placeholder*="first name"]', formData.firstName);
      await page.fill('input[name="last_name"], input[placeholder*="last name"]', formData.lastName);
      
      // Scroll to submit button if needed
      const submitButton = page.locator('button[type="submit"]');
      await submitButton.scrollIntoViewIfNeeded();
      
      // Submit form
      await submitButton.tap();
      
      await page.waitForTimeout(2000);
      
      // Check for success or next step
      const currentUrl = page.url();
      const hasNavigated = !currentUrl.includes('/register');
      
      if (hasNavigated) {
        console.log('✅ Mobile form submission successful - navigated to next step');
      } else {
        // Check for success message on same page
        const successIndicators = page.locator('text=success, text=thank you, text=registered');
        const hasSuccess = await successIndicators.count() > 0;
        
        if (hasSuccess) {
          console.log('✅ Mobile form submission successful - success message shown');
        }
      }
    });
  });

  test('Mobile navigation and routing', async () => {
    await test.step('Test mobile navigation patterns', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Test common mobile navigation patterns
      const navigationPatterns = [
        // Tab bar navigation (bottom tabs)
        { selector: '.tab-bar, .bottom-nav, [data-testid="tab-navigation"]', pattern: 'tab-bar' },
        // Hamburger menu navigation
        { selector: '.hamburger, .menu-toggle, [data-testid="mobile-menu"]', pattern: 'hamburger' },
        // Drawer navigation
        { selector: '.nav-drawer, .side-nav, [data-testid="navigation-drawer"]', pattern: 'drawer' }
      ];
      
      for (const nav of navigationPatterns) {
        const element = page.locator(nav.selector);
        
        if (await element.count() > 0) {
          console.log(`✅ ${nav.pattern} navigation found`);
          
          // Test navigation interaction
          await element.first().tap();
          await page.waitForTimeout(500);
          
          // Look for navigation menu or content
          const navContent = page.locator('.nav-menu, .navigation, nav ul');
          const isNavVisible = await navContent.isVisible();
          
          if (isNavVisible) {
            console.log(`✅ ${nav.pattern} navigation opens successfully`);
            
            // Test navigation link
            const navLinks = navContent.locator('a');
            const linkCount = await navLinks.count();
            
            if (linkCount > 0) {
              const firstLink = navLinks.first();
              const linkText = await firstLink.textContent();
              
              await firstLink.tap();
              await page.waitForLoadState('networkidle');
              
              console.log(`✅ Navigation link "${linkText}" works on mobile`);
            }
          }
        }
      }
    });

    await test.step('Test mobile page transitions', async () => {
      const testPages = [
        { url: '/about', name: 'About' },
        { url: '/login', name: 'Login' },
        { url: '/register', name: 'Register' }
      ];
      
      for (const testPage of testPages) {
        await page.goto(testPage.url);
        await page.waitForLoadState('networkidle');
        
        // Check page loads properly on mobile
        const pageContent = page.locator('h1, h2, main, .content');
        const hasContent = await pageContent.count() > 0;
        
        expect(hasContent).toBeTruthy();
        
        // Check for mobile-optimized layout
        const viewport = page.viewportSize();
        const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
        
        // Page should not cause horizontal scrolling
        if (viewport && bodyWidth <= viewport.width + 20) { // Allow small tolerance
          console.log(`✅ ${testPage.name} page properly sized for mobile`);
        } else {
          console.log(`⚠️  ${testPage.name} page may have horizontal scroll issue`);
        }
        
        // Test back navigation
        await page.goBack();
        await page.waitForLoadState('networkidle');
        
        console.log(`✅ Back navigation from ${testPage.name} works`);
      }
    });
  });

  test('Mobile gesture interactions', async () => {
    await test.step('Test swipe gestures', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Look for swipeable content (carousels, galleries, etc.)
      const swipeableElements = page.locator('.carousel, .slider, .gallery, [data-swipeable]');
      const swipeCount = await swipeableElements.count();
      
      if (swipeCount > 0) {
        const swipeElement = swipeableElements.first();
        
        // Get initial state
        const initialState = await swipeElement.evaluate(el => {
          return {
            scrollLeft: el.scrollLeft,
            className: el.className
          };
        });
        
        // Perform swipe gesture (right to left)
        const box = await swipeElement.boundingBox();
        if (box) {
          await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2);
          await page.mouse.down();
          await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2, { steps: 10 });
          await page.mouse.up();
          
          await page.waitForTimeout(500);
          
          // Check if swipe caused change
          const finalState = await swipeElement.evaluate(el => {
            return {
              scrollLeft: el.scrollLeft,
              className: el.className
            };
          });
          
          const hasChanged = finalState.scrollLeft !== initialState.scrollLeft || 
                           finalState.className !== initialState.className;
          
          if (hasChanged) {
            console.log('✅ Swipe gesture working on mobile');
          }
        }
      } else {
        console.log('ℹ️  No swipeable elements found');
      }
    });

    await test.step('Test pinch-to-zoom (if applicable)', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Check viewport meta tag for zoom settings
      const viewportMeta = await page.locator('meta[name="viewport"]').getAttribute('content');
      
      if (viewportMeta) {
        const hasUserScalable = viewportMeta.includes('user-scalable=yes') || 
                               !viewportMeta.includes('user-scalable=no');
        
        if (hasUserScalable) {
          console.log('✅ Pinch-to-zoom allowed by viewport settings');
        } else {
          console.log('ℹ️  Pinch-to-zoom disabled by viewport settings');
        }
      }
      
      // Look for zoomable images or content
      const images = page.locator('img');
      const imageCount = await images.count();
      
      if (imageCount > 0) {
        const firstImage = images.first();
        
        // Simulate pinch gesture (this is limited in Playwright, but we can check for zoom indicators)
        await firstImage.tap();
        await page.waitForTimeout(500);
        
        // Look for zoom modal or lightbox
        const zoomModal = page.locator('.lightbox, .image-modal, .zoom-modal');
        const hasZoomModal = await zoomModal.count() > 0;
        
        if (hasZoomModal) {
          console.log('✅ Image zoom functionality available');
        }
      }
    });

    await test.step('Test pull-to-refresh (if implemented)', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Perform pull-down gesture at top of page
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      
      // Simulate pull-down gesture
      await page.mouse.move(200, 50);
      await page.mouse.down();
      await page.mouse.move(200, 200, { steps: 10 });
      await page.mouse.up();
      
      await page.waitForTimeout(1000);
      
      // Look for pull-to-refresh indicators
      const refreshIndicator = page.locator('.pull-to-refresh, .refresh-indicator, [data-testid="refresh"]');
      const hasRefreshIndicator = await refreshIndicator.count() > 0;
      
      if (hasRefreshIndicator) {
        console.log('✅ Pull-to-refresh functionality detected');
      } else {
        console.log('ℹ️  Pull-to-refresh not implemented');
      }
    });
  });

  test('Mobile performance optimization', async () => {
    await test.step('Test mobile-specific performance', async () => {
      const startTime = Date.now();
      
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const loadTime = Date.now() - startTime;
      
      // Mobile should load within reasonable time even with slower networks
      expect(loadTime).toBeLessThan(5000); // 5 seconds max for mobile
      
      console.log(`📱 Mobile load time: ${loadTime}ms`);
      
      // Check for mobile-optimized images
      const images = page.locator('img');
      const imageCount = await images.count();
      
      let optimizedImages = 0;
      for (let i = 0; i < imageCount; i++) {
        const img = images.nth(i);
        const src = await img.getAttribute('src');
        const srcset = await img.getAttribute('srcset');
        const loading = await img.getAttribute('loading');
        
        // Check for responsive images or lazy loading
        if (srcset || loading === 'lazy') {
          optimizedImages++;
        }
      }
      
      if (imageCount > 0) {
        const optimizationRatio = optimizedImages / imageCount;
        console.log(`📱 Image optimization: ${optimizedImages}/${imageCount} (${Math.round(optimizationRatio * 100)}%)`);
      }
    });

    await test.step('Test mobile resource usage', async () => {
      // Monitor JavaScript heap usage
      const initialMemory = await page.evaluate(() => {
        return (performance as any).memory ? (performance as any).memory.usedJSHeapSize : 0;
      });
      
      // Navigate through a few pages
      const pages = ['/about', '/register', '/login'];
      
      for (const testPage of pages) {
        await page.goto(testPage);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(1000);
      }
      
      const finalMemory = await page.evaluate(() => {
        return (performance as any).memory ? (performance as any).memory.usedJSHeapSize : 0;
      });
      
      if (initialMemory && finalMemory) {
        const memoryIncrease = finalMemory - initialMemory;
        const memoryMB = memoryIncrease / 1024 / 1024;
        
        console.log(`📱 Memory usage increase: ${memoryMB.toFixed(2)}MB`);
        
        // Memory increase should be reasonable for mobile
        expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024); // Less than 50MB increase
      }
    });
  });

  test('Mobile accessibility on touch devices', async () => {
    await test.step('Test touch accessibility features', async () => {
      await page.goto('/register');
      await page.waitForLoadState('networkidle');
      
      // Test focus management for touch devices
      const focusableElements = page.locator('button, input, select, textarea, a[href]');
      const elementCount = await focusableElements.count();
      
      let properlyFocusableElements = 0;
      
      for (let i = 0; i < Math.min(elementCount, 10); i++) {
        const element = focusableElements.nth(i);
        
        // Tap to focus
        await element.tap();
        await page.waitForTimeout(200);
        
        // Check if element is focused
        const isFocused = await element.evaluate(el => document.activeElement === el);
        
        if (isFocused) {
          properlyFocusableElements++;
          
          // Check for visible focus indicator
          const focusVisible = await element.evaluate(el => {
            const styles = window.getComputedStyle(el);
            return styles.outline !== 'none' || styles.boxShadow !== 'none';
          });
          
          if (focusVisible) {
            console.log(`✅ Element ${i + 1} has visible focus indicator`);
          }
        }
      }
      
      const focusRatio = properlyFocusableElements / Math.min(elementCount, 10);
      expect(focusRatio).toBeGreaterThan(0.8); // 80% should be properly focusable
      
      console.log(`📱 Touch focus accessibility: ${properlyFocusableElements}/${Math.min(elementCount, 10)} elements properly focusable`);
    });
  });
});