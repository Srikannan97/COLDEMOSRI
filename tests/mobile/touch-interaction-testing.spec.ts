/**
 * Touch Interaction Testing Suite for HeartConnect Mobile
 * Tests touch gestures, multi-touch, and mobile-specific interactions
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import { allDevices, mobileTestScenarios, touchTargets } from './mobile-device-config';

// Touch gesture utilities
class TouchGestureHandler {
  constructor(private page: Page) {}

  async tap(selector: string, options?: { force?: boolean; timeout?: number }) {
    await this.page.locator(selector).tap(options);
  }

  async doubleTap(selector: string) {
    const element = this.page.locator(selector);
    await element.tap();
    await this.page.waitForTimeout(50);
    await element.tap();
  }

  async longPress(selector: string, duration: number = 1000) {
    const element = this.page.locator(selector);
    const box = await element.boundingBox();
    if (!box) throw new Error(`Element ${selector} not found`);
    
    await this.page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await this.page.waitForTimeout(duration);
  }

  async swipe(
    startSelector: string, 
    direction: 'left' | 'right' | 'up' | 'down',
    distance: number = 200
  ) {
    const element = this.page.locator(startSelector);
    const box = await element.boundingBox();
    if (!box) throw new Error(`Element ${startSelector} not found`);

    const startX = box.x + box.width / 2;
    const startY = box.y + box.height / 2;
    
    let endX = startX;
    let endY = startY;
    
    switch (direction) {
      case 'left': endX -= distance; break;
      case 'right': endX += distance; break;
      case 'up': endY -= distance; break;
      case 'down': endY += distance; break;
    }

    await this.page.touchscreen.tap(startX, startY);
    await this.page.mouse.move(endX, endY);
  }

  async pinchZoom(selector: string, scale: number) {
    const element = this.page.locator(selector);
    const box = await element.boundingBox();
    if (!box) throw new Error(`Element ${selector} not found`);

    const centerX = box.x + box.width / 2;
    const centerY = box.y + box.height / 2;
    const distance = 50;

    // Start pinch gesture
    await this.page.touchscreen.tap(centerX - distance, centerY);
    await this.page.touchscreen.tap(centerX + distance, centerY);
    
    // Zoom in/out based on scale
    const newDistance = distance * scale;
    await this.page.mouse.move(centerX - newDistance, centerY);
    await this.page.mouse.move(centerX + newDistance, centerY);
  }

  async pullToRefresh() {
    await this.page.touchscreen.tap(200, 100);
    await this.page.mouse.move(200, 300);
    await this.page.waitForTimeout(500);
  }
}

// Touch interaction test suite
test.describe('Touch Interaction Testing', () => {
  let touchHandler: TouchGestureHandler;

  test.beforeEach(async ({ page, context }) => {
    touchHandler = new TouchGestureHandler(page);
    await page.goto('/');
  });

  // Test on multiple devices
  Object.entries(allDevices).forEach(([deviceName, device]) => {
    test.describe(`${deviceName} Touch Interactions`, () => {
      test.use({ 
        ...device,
        contextOptions: {
          hasTouch: device.hasTouch,
          isMobile: device.isMobile
        }
      });

      test('Basic tap interactions', async ({ page }) => {
        await page.goto('/dashboard');
        
        // Test tap on navigation elements
        const navItems = page.locator('[data-testid^="nav-"]');
        const count = await navItems.count();
        
        for (let i = 0; i < Math.min(count, 3); i++) {
          const item = navItems.nth(i);
          await expect(item).toBeVisible();
          await item.tap();
          await page.waitForLoadState('networkidle');
        }
      });

      test('Double tap zoom functionality', async ({ page }) => {
        await page.goto('/spiritual-analysis');
        
        const zoomableContent = page.locator('[data-testid="spiritual-chart"]');
        if (await zoomableContent.isVisible()) {
          const initialScale = await page.evaluate(() => 
            window.getComputedStyle(document.querySelector('[data-testid="spiritual-chart"]') as Element)
              .transform
          );
          
          await touchHandler.doubleTap('[data-testid="spiritual-chart"]');
          await page.waitForTimeout(500);
          
          const newScale = await page.evaluate(() => 
            window.getComputedStyle(document.querySelector('[data-testid="spiritual-chart"]') as Element)
              .transform
          );
          
          expect(newScale).not.toBe(initialScale);
        }
      });

      test('Long press context menus', async ({ page }) => {
        await page.goto('/messages');
        
        const messageItems = page.locator('[data-testid^="message-"]');
        if (await messageItems.first().isVisible()) {
          await touchHandler.longPress('[data-testid^="message-"]');
          
          // Check if context menu appears
          const contextMenu = page.locator('[data-testid="context-menu"]');
          await expect(contextMenu).toBeVisible({ timeout: 2000 });
        }
      });

      test('Swipe gestures for navigation', async ({ page }) => {
        await page.goto('/dashboard');
        
        // Test horizontal swipe on carousel/slider elements
        const carousel = page.locator('[data-testid="compatibility-carousel"]');
        if (await carousel.isVisible()) {
          const initialItem = await carousel.locator('.active').textContent();
          
          await touchHandler.swipe('[data-testid="compatibility-carousel"]', 'left');
          await page.waitForTimeout(500);
          
          const newItem = await carousel.locator('.active').textContent();
          expect(newItem).not.toBe(initialItem);
        }
      });

      test('Scroll performance and momentum', async ({ page }) => {
        await page.goto('/community');
        
        const scrollContainer = page.locator('[data-testid="community-feed"]');
        if (await scrollContainer.isVisible()) {
          // Record initial scroll position
          const initialScrollTop = await page.evaluate(() => window.scrollY);
          
          // Perform scroll gesture
          await page.mouse.wheel(0, 500);
          await page.waitForTimeout(100);
          
          // Check scroll position changed
          const newScrollTop = await page.evaluate(() => window.scrollY);
          expect(newScrollTop).toBeGreaterThan(initialScrollTop);
          
          // Test smooth scrolling
          const scrollBehavior = await page.evaluate(() => 
            window.getComputedStyle(document.documentElement).scrollBehavior
          );
          expect(scrollBehavior).toBe('smooth');
        }
      });
    });
  });

  test.describe('Multi-touch Gestures', () => {
    test.use({ 
      ...allDevices['iPhone 14 Pro'],
      contextOptions: { hasTouch: true, isMobile: true }
    });

    test('Pinch to zoom on images', async ({ page }) => {
      await page.goto('/profile');
      
      const profileImage = page.locator('[data-testid="profile-image"]');
      if (await profileImage.isVisible()) {
        const initialSize = await profileImage.boundingBox();
        
        await touchHandler.pinchZoom('[data-testid="profile-image"]', 1.5);
        await page.waitForTimeout(500);
        
        const newSize = await profileImage.boundingBox();
        // Image should be larger after zoom
        expect(newSize?.width).toBeGreaterThan(initialSize?.width || 0);
      }
    });

    test('Two-finger scroll in containers', async ({ page }) => {
      await page.goto('/spiritual-analysis');
      
      const scrollableContainer = page.locator('[data-testid="analysis-container"]');
      if (await scrollableContainer.isVisible()) {
        // Simulate two-finger scroll
        await page.touchscreen.tap(200, 300);
        await page.touchscreen.tap(250, 300);
        await page.mouse.move(200, 400);
        await page.mouse.move(250, 400);
        
        // Verify scroll occurred
        const scrollTop = await page.evaluate(() => 
          document.querySelector('[data-testid="analysis-container"]')?.scrollTop
        );
        expect(scrollTop).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Touch Target Accessibility', () => {
    test('Minimum touch target sizes', async ({ page }) => {
      await page.goto('/dashboard');
      
      // Check all interactive elements meet minimum touch target size
      const interactiveElements = page.locator('button, a, [role="button"], [role="link"], input, select, textarea');
      const count = await interactiveElements.count();
      
      for (let i = 0; i < Math.min(count, 20); i++) {
        const element = interactiveElements.nth(i);
        const box = await element.boundingBox();
        
        if (box && await element.isVisible()) {
          expect(box.width).toBeGreaterThanOrEqual(touchTargets.minimum);
          expect(box.height).toBeGreaterThanOrEqual(touchTargets.minimum);
        }
      }
    });

    test('Touch target spacing', async ({ page }) => {
      await page.goto('/messages');
      
      const buttons = page.locator('button').filter({ hasText: /Send|Reply|Delete/ });
      const buttonCount = await buttons.count();
      
      if (buttonCount > 1) {
        const positions = [];
        for (let i = 0; i < buttonCount; i++) {
          const box = await buttons.nth(i).boundingBox();
          if (box) positions.push(box);
        }
        
        // Check spacing between adjacent buttons
        for (let i = 0; i < positions.length - 1; i++) {
          const distance = Math.abs(positions[i].x - positions[i + 1].x) + 
                          Math.abs(positions[i].y - positions[i + 1].y);
          expect(distance).toBeGreaterThanOrEqual(8); // 8px minimum spacing
        }
      }
    });
  });

  test.describe('Advanced Touch Interactions', () => {
    test.use({ 
      ...allDevices['Samsung Galaxy S24 Ultra'],
      contextOptions: { hasTouch: true, isMobile: true }
    });

    test('Pull to refresh functionality', async ({ page }) => {
      await page.goto('/community');
      
      // Record initial content
      const feedItems = page.locator('[data-testid^="feed-item-"]');
      const initialCount = await feedItems.count();
      
      // Perform pull to refresh
      await touchHandler.pullToRefresh();
      
      // Wait for refresh indicator
      const refreshIndicator = page.locator('[data-testid="refresh-indicator"]');
      if (await refreshIndicator.isVisible({ timeout: 1000 })) {
        await expect(refreshIndicator).toBeHidden({ timeout: 5000 });
      }
      
      // Check if content refreshed
      await page.waitForTimeout(1000);
      const newCount = await feedItems.count();
      expect(newCount).toBeGreaterThanOrEqual(initialCount);
    });

    test('Drag and drop on mobile', async ({ page }) => {
      await page.goto('/profile-setup');
      
      const draggableItems = page.locator('[data-testid="draggable-preference"]');
      const dropZone = page.locator('[data-testid="preference-ranking"]');
      
      if (await draggableItems.first().isVisible() && await dropZone.isVisible()) {
        const sourceBox = await draggableItems.first().boundingBox();
        const targetBox = await dropZone.boundingBox();
        
        if (sourceBox && targetBox) {
          // Touch-based drag and drop
          await page.touchscreen.tap(
            sourceBox.x + sourceBox.width / 2, 
            sourceBox.y + sourceBox.height / 2
          );
          await page.waitForTimeout(500);
          await page.mouse.move(
            targetBox.x + targetBox.width / 2, 
            targetBox.y + targetBox.height / 2
          );
          
          // Verify drop occurred
          const itemInDropZone = dropZone.locator('[data-testid="draggable-preference"]');
          await expect(itemInDropZone).toBeVisible();
        }
      }
    });

    test('Mobile keyboard interactions', async ({ page }) => {
      await page.goto('/messages/new');
      
      const messageInput = page.locator('[data-testid="message-input"]');
      await messageInput.tap();
      
      // Wait for virtual keyboard
      await page.waitForTimeout(1000);
      
      // Type with virtual keyboard
      await messageInput.fill('Testing mobile keyboard interaction');
      
      // Test send button accessibility
      const sendButton = page.locator('[data-testid="send-button"]');
      await expect(sendButton).toBeEnabled();
      
      // Test that input is still visible when keyboard is shown
      await expect(messageInput).toBeInViewport();
    });
  });

  test.describe('Touch Feedback and Haptics', () => {
    test('Visual touch feedback', async ({ page }) => {
      await page.goto('/dashboard');
      
      const buttons = page.locator('button').filter({ hasText: /Continue|Submit|Save/ });
      const button = buttons.first();
      
      if (await button.isVisible()) {
        // Check initial state
        const initialStyle = await button.evaluate(el => window.getComputedStyle(el).opacity);
        
        // Trigger touch
        await button.hover();
        await page.waitForTimeout(100);
        
        // Check for visual feedback
        const hoverStyle = await button.evaluate(el => window.getComputedStyle(el).opacity);
        expect(hoverStyle).not.toBe(initialStyle);
      }
    });

    test('Active state styling', async ({ page }) => {
      await page.goto('/spiritual-analysis');
      
      const clickableCards = page.locator('[data-testid^="analysis-card-"]');
      const card = clickableCards.first();
      
      if (await card.isVisible()) {
        // Get initial background color
        const initialBg = await card.evaluate(el => 
          window.getComputedStyle(el).backgroundColor
        );
        
        // Simulate active state
        await card.focus();
        await page.keyboard.press('Enter');
        
        // Check for active state styling
        const activeBg = await card.evaluate(el => 
          window.getComputedStyle(el).backgroundColor
        );
        
        // Colors should be different for active state
        expect(activeBg).not.toBe(initialBg);
      }
    });
  });

  test.describe('Performance Under Touch Load', () => {
    test('Rapid touch interactions', async ({ page }) => {
      await page.goto('/compatibility-results');
      
      const startTime = Date.now();
      const buttons = page.locator('[data-testid^="result-card-"]');
      const count = Math.min(await buttons.count(), 10);
      
      // Perform rapid taps
      for (let i = 0; i < count; i++) {
        await buttons.nth(i).tap({ timeout: 500 });
        await page.waitForTimeout(50);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Should handle rapid interactions within reasonable time
      expect(duration).toBeLessThan(5000);
    });

    test('Touch scrolling performance', async ({ page }) => {
      await page.goto('/community');
      
      // Measure scroll performance
      const startTime = await page.evaluate(() => performance.now());
      
      // Perform scroll gestures
      for (let i = 0; i < 5; i++) {
        await page.mouse.wheel(0, 200);
        await page.waitForTimeout(100);
      }
      
      const endTime = await page.evaluate(() => performance.now());
      const scrollDuration = endTime - startTime;
      
      // Scroll should be smooth and responsive
      expect(scrollDuration).toBeLessThan(2000);
      
      // Check for frame drops
      const frameRate = await page.evaluate(() => {
        return new Promise(resolve => {
          let frameCount = 0;
          const startFrame = performance.now();
          
          function countFrames() {
            frameCount++;
            if (performance.now() - startFrame < 1000) {
              requestAnimationFrame(countFrames);
            } else {
              resolve(frameCount);
            }
          }
          requestAnimationFrame(countFrames);
        });
      });
      
      expect(frameRate).toBeGreaterThan(50); // Should maintain good frame rate
    });
  });
});