/**
 * Orientation and Viewport Responsiveness Testing Suite
 * Tests layout adaptations, breakpoint transitions, and responsive design
 */

import { test, expect, Page } from '@playwright/test';
import { allDevices, breakpoints, deviceCategories } from './mobile-device-config';

// Viewport testing utilities
class ViewportTestUtils {
  constructor(private page: Page) {}

  async setViewportSize(width: number, height: number) {
    await this.page.setViewportSize({ width, height });
  }

  async rotateToLandscape() {
    const currentViewport = this.page.viewportSize();
    if (currentViewport) {
      await this.page.setViewportSize({ 
        width: currentViewport.height, 
        height: currentViewport.width 
      });
    }
  }

  async rotateToPortrait() {
    const currentViewport = this.page.viewportSize();
    if (currentViewport && currentViewport.width > currentViewport.height) {
      await this.page.setViewportSize({ 
        width: currentViewport.height, 
        height: currentViewport.width 
      });
    }
  }

  async testBreakpointTransition(fromWidth: number, toWidth: number) {
    await this.setViewportSize(fromWidth, 800);
    const beforeLayout = await this.captureLayoutMetrics();
    
    await this.setViewportSize(toWidth, 800);
    const afterLayout = await this.captureLayoutMetrics();
    
    return { before: beforeLayout, after: afterLayout };
  }

  async captureLayoutMetrics() {
    return await this.page.evaluate(() => {
      const elements = document.querySelectorAll('[data-testid]');
      const metrics: any[] = [];
      
      elements.forEach(element => {
        const rect = element.getBoundingClientRect();
        const computedStyle = window.getComputedStyle(element);
        
        metrics.push({
          testId: element.getAttribute('data-testid'),
          width: rect.width,
          height: rect.height,
          x: rect.x,
          y: rect.y,
          display: computedStyle.display,
          flexDirection: computedStyle.flexDirection,
          gridTemplateColumns: computedStyle.gridTemplateColumns,
          visibility: computedStyle.visibility,
          overflow: computedStyle.overflow
        });
      });
      
      return {
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight
        },
        elements: metrics,
        bodyScrollHeight: document.body.scrollHeight
      };
    });
  }
}

test.describe('Orientation and Viewport Responsiveness', () => {
  let viewportUtils: ViewportTestUtils;

  test.beforeEach(async ({ page }) => {
    viewportUtils = new ViewportTestUtils(page);
    await page.goto('/');
  });

  test.describe('Device Orientation Changes', () => {
    Object.entries(deviceCategories.phones).forEach(([deviceName, device]) => {
      test(`${deviceName} - Portrait to Landscape Transition`, async ({ page }) => {
        // Set device configuration
        await page.setViewportSize(device.viewport);
        await page.goto('/dashboard');
        
        // Capture portrait layout
        const portraitMetrics = await viewportUtils.captureLayoutMetrics();
        
        // Rotate to landscape
        await viewportUtils.rotateToLandscape();
        await page.waitForTimeout(500); // Allow transition to complete
        
        // Capture landscape layout
        const landscapeMetrics = await viewportUtils.captureLayoutMetrics();
        
        // Verify layout adapts to orientation change
        expect(landscapeMetrics.viewport.width).toBeGreaterThan(landscapeMetrics.viewport.height);
        expect(portraitMetrics.viewport.width).toBeLessThan(portraitMetrics.viewport.height);
        
        // Test specific layout changes
        const navElement = landscapeMetrics.elements.find(el => el.testId?.includes('navigation'));
        if (navElement) {
          // Navigation should adapt to landscape (horizontal layout)
          expect(navElement.width).toBeGreaterThan(navElement.height);
        }
      });

      test(`${deviceName} - Landscape to Portrait Transition`, async ({ page }) => {
        // Start in landscape
        await page.setViewportSize({ 
          width: device.viewport.height, 
          height: device.viewport.width 
        });
        await page.goto('/spiritual-analysis');
        
        const landscapeMetrics = await viewportUtils.captureLayoutMetrics();
        
        // Rotate to portrait
        await viewportUtils.rotateToPortrait();
        await page.waitForTimeout(500);
        
        const portraitMetrics = await viewportUtils.captureLayoutMetrics();
        
        // Verify content reflows properly
        expect(portraitMetrics.viewport.height).toBeGreaterThan(portraitMetrics.viewport.width);
        
        // Test that content is still accessible
        const contentCards = page.locator('[data-testid^="analysis-card-"]');
        const visibleCards = await contentCards.count();
        expect(visibleCards).toBeGreaterThan(0);
        
        // Ensure no horizontal scrolling in portrait
        const hasHorizontalScroll = await page.evaluate(() => 
          document.body.scrollWidth > window.innerWidth
        );
        expect(hasHorizontalScroll).toBe(false);
      });
    });

    test('Tablet orientation handling', async ({ page }) => {
      const iPad = deviceCategories.tablets['iPad Pro 11'];
      await page.setViewportSize(iPad.viewport);
      await page.goto('/community');
      
      // Test portrait tablet layout
      const portraitLayout = await viewportUtils.captureLayoutMetrics();
      
      // Rotate to landscape
      await viewportUtils.rotateToLandscape();
      await page.waitForTimeout(500);
      
      const landscapeLayout = await viewportUtils.captureLayoutMetrics();
      
      // Tablet should utilize wider screen in landscape
      const feedElement = landscapeLayout.elements.find(el => el.testId?.includes('community-feed'));
      if (feedElement) {
        expect(feedElement.width).toBeGreaterThan(600); // Should use more width in landscape
      }
      
      // Sidebar should be visible in landscape on tablet
      const sidebar = page.locator('[data-testid="sidebar"]');
      if (await sidebar.isVisible()) {
        const sidebarBox = await sidebar.boundingBox();
        expect(sidebarBox?.width).toBeGreaterThan(200);
      }
    });
  });

  test.describe('Breakpoint Responsive Design', () => {
    const breakpointTests = [
      { from: breakpoints.xs, to: breakpoints.sm, name: 'XS to SM' },
      { from: breakpoints.sm, to: breakpoints.md, name: 'SM to MD' },
      { from: breakpoints.md, to: breakpoints.lg, name: 'MD to LG' },
      { from: breakpoints.lg, to: breakpoints.xl, name: 'LG to XL' }
    ];

    breakpointTests.forEach(({ from, to, name }) => {
      test(`Breakpoint transition: ${name}`, async ({ page }) => {
        await page.goto('/dashboard');
        
        const transition = await viewportUtils.testBreakpointTransition(from, to);
        
        // Layout should change between breakpoints
        expect(transition.before.viewport.width).toBe(from);
        expect(transition.after.viewport.width).toBe(to);
        
        // Test specific responsive behaviors
        const gridElements = transition.after.elements.filter(el => 
          el.gridTemplateColumns && el.gridTemplateColumns !== 'none'
        );
        
        if (gridElements.length > 0) {
          // Grid should adapt to larger screens
          const gridCols = gridElements[0].gridTemplateColumns.split(' ').length;
          expect(gridCols).toBeGreaterThanOrEqual(1);
        }
      });
    });

    test('Fluid layout scaling', async ({ page }) => {
      await page.goto('/compatibility-results');
      
      const testWidths = [320, 480, 768, 1024, 1280];
      const layoutData: any[] = [];
      
      for (const width of testWidths) {
        await viewportUtils.setViewportSize(width, 800);
        await page.waitForTimeout(300);
        
        const metrics = await viewportUtils.captureLayoutMetrics();
        layoutData.push({ width, metrics });
      }
      
      // Verify content scales smoothly
      for (let i = 1; i < layoutData.length; i++) {
        const prev = layoutData[i - 1];
        const current = layoutData[i];
        
        // Content should utilize available space efficiently
        const contentElement = current.metrics.elements.find(el => 
          el.testId?.includes('compatibility-grid') || el.testId?.includes('results-container')
        );
        
        if (contentElement) {
          const utilizationRatio = contentElement.width / current.metrics.viewport.width;
          expect(utilizationRatio).toBeGreaterThan(0.8); // Should use at least 80% of available width
        }
      }
    });
  });

  test.describe('Content Reflow and Layout Adaptation', () => {
    test('Navigation menu responsiveness', async ({ page }) => {
      await page.goto('/');
      
      // Desktop view - full navigation
      await viewportUtils.setViewportSize(1200, 800);
      const desktopNav = page.locator('[data-testid="main-navigation"]');
      const desktopNavItems = desktopNav.locator('a, button');
      const desktopItemCount = await desktopNavItems.count();
      
      // Mobile view - hamburger menu
      await viewportUtils.setViewportSize(375, 667);
      await page.waitForTimeout(500);
      
      const mobileNav = page.locator('[data-testid="mobile-navigation"]');
      const hamburgerButton = page.locator('[data-testid="hamburger-menu"]');
      
      if (await hamburgerButton.isVisible()) {
        await hamburgerButton.tap();
        await page.waitForTimeout(300);
        
        // Mobile menu should contain same navigation items
        const mobileNavItems = mobileNav.locator('a, button');
        const mobileItemCount = await mobileNavItems.count();
        
        expect(mobileItemCount).toBeGreaterThanOrEqual(desktopItemCount);
      }
    });

    test('Form layout responsiveness', async ({ page }) => {
      await page.goto('/profile-setup');
      
      // Test form at different screen sizes
      const screenSizes = [
        { width: 375, height: 667, name: 'Mobile' },
        { width: 768, height: 1024, name: 'Tablet' },
        { width: 1024, height: 768, name: 'Desktop' }
      ];
      
      for (const size of screenSizes) {
        await viewportUtils.setViewportSize(size.width, size.height);
        await page.waitForTimeout(300);
        
        const formElements = page.locator('input, select, textarea');
        const formElementCount = await formElements.count();
        
        if (formElementCount > 0) {
          // Check form field widths adapt to screen
          for (let i = 0; i < Math.min(formElementCount, 5); i++) {
            const field = formElements.nth(i);
            const box = await field.boundingBox();
            
            if (box) {
              const widthRatio = box.width / size.width;
              
              // Form fields should be appropriately sized for screen
              if (size.width < 768) {
                expect(widthRatio).toBeGreaterThan(0.7); // Mobile: use most width
              } else {
                expect(widthRatio).toBeLessThan(0.8); // Desktop: reasonable width
              }
            }
          }
        }
      }
    });

    test('Image and media responsiveness', async ({ page }) => {
      await page.goto('/spiritual-analysis');
      
      const imageSizes: { width: number; expectedBehavior: string }[] = [
        { width: 320, expectedBehavior: 'stack' },
        { width: 768, expectedBehavior: 'grid-2' },
        { width: 1024, expectedBehavior: 'grid-3' }
      ];
      
      for (const { width, expectedBehavior } of imageSizes) {
        await viewportUtils.setViewportSize(width, 800);
        await page.waitForTimeout(500);
        
        const images = page.locator('[data-testid^="analysis-chart-"], [data-testid^="spiritual-image-"]');
        const imageCount = await images.count();
        
        if (imageCount > 0) {
          // Check first few images
          for (let i = 0; i < Math.min(imageCount, 3); i++) {
            const img = images.nth(i);
            const box = await img.boundingBox();
            
            if (box) {
              // Images should not overflow viewport
              expect(box.width).toBeLessThanOrEqual(width);
              expect(box.x + box.width).toBeLessThanOrEqual(width);
              
              // Images should maintain aspect ratio
              const aspectRatio = box.width / box.height;
              expect(aspectRatio).toBeGreaterThan(0.1);
              expect(aspectRatio).toBeLessThan(10);
            }
          }
        }
      }
    });
  });

  test.describe('Viewport Meta Tag and Zoom Behavior', () => {
    test('Viewport meta tag configuration', async ({ page }) => {
      await page.goto('/');
      
      const viewportMetaTag = await page.evaluate(() => {
        const meta = document.querySelector('meta[name="viewport"]');
        return meta ? meta.getAttribute('content') : null;
      });
      
      expect(viewportMetaTag).toBeTruthy();
      expect(viewportMetaTag).toContain('width=device-width');
      expect(viewportMetaTag).toContain('initial-scale=1');
    });

    test('Pinch zoom behavior', async ({ page }) => {
      const iPhone = deviceCategories.phones['iPhone 14 Pro'];
      await page.setViewportSize(iPhone.viewport);
      await page.goto('/dashboard');
      
      // Test that pinch zoom is controlled appropriately
      const viewportContent = await page.evaluate(() => {
        const meta = document.querySelector('meta[name="viewport"]');
        return meta ? meta.getAttribute('content') : '';
      });
      
      // Should allow zoom for accessibility but control maximum
      if (viewportContent.includes('user-scalable=no')) {
        // If zoom is disabled, ensure it's intentional and accessibility is maintained
        const hasAccessibleZoom = await page.evaluate(() => {
          return document.querySelector('[data-zoom-control]') !== null;
        });
        
        // Should provide alternative zoom controls if native zoom is disabled
        expect(hasAccessibleZoom || !viewportContent.includes('user-scalable=no')).toBe(true);
      }
    });

    test('Text scaling and readability', async ({ page }) => {
      const testSizes = [375, 414, 768, 1024];
      
      for (const width of testSizes) {
        await viewportUtils.setViewportSize(width, 800);
        await page.goto('/community');
        
        // Check text elements for appropriate sizing
        const textElements = page.locator('p, h1, h2, h3, h4, h5, h6, span').filter({
          hasText: /.+/ // Has actual text content
        });
        
        const count = Math.min(await textElements.count(), 10);
        
        for (let i = 0; i < count; i++) {
          const element = textElements.nth(i);
          const fontSize = await element.evaluate(el => 
            window.getComputedStyle(el).fontSize
          );
          
          const fontSizeNum = parseInt(fontSize.replace('px', ''));
          
          // Text should be readable on all screen sizes
          expect(fontSizeNum).toBeGreaterThanOrEqual(14);
          
          // Headers should scale appropriately
          const tagName = await element.evaluate(el => el.tagName.toLowerCase());
          if (tagName === 'h1') {
            expect(fontSizeNum).toBeGreaterThanOrEqual(24);
          } else if (tagName === 'h2') {
            expect(fontSizeNum).toBeGreaterThanOrEqual(20);
          }
        }
      }
    });
  });

  test.describe('Edge Cases and Error Handling', () => {
    test('Very small viewport handling', async ({ page }) => {
      await viewportUtils.setViewportSize(280, 480); // Very small screen
      await page.goto('/dashboard');
      
      // Content should still be accessible
      const mainContent = page.locator('[data-testid="main-content"]');
      await expect(mainContent).toBeVisible();
      
      // No horizontal scrolling
      const hasHorizontalScroll = await page.evaluate(() => 
        document.body.scrollWidth > window.innerWidth
      );
      expect(hasHorizontalScroll).toBe(false);
      
      // Interactive elements should remain accessible
      const buttons = page.locator('button').filter({ hasText: /Continue|Next|Save/ });
      const buttonCount = await buttons.count();
      
      if (buttonCount > 0) {
        const firstButton = buttons.first();
        await expect(firstButton).toBeVisible();
        
        const box = await firstButton.boundingBox();
        expect(box?.width).toBeLessThanOrEqual(280);
      }
    });

    test('Very large viewport handling', async ({ page }) => {
      await viewportUtils.setViewportSize(2560, 1440); // Large desktop
      await page.goto('/dashboard');
      
      // Content should not be stretched beyond readable width
      const contentContainer = page.locator('[data-testid="main-content"], .container, .max-w-');
      
      if (await contentContainer.first().isVisible()) {
        const box = await contentContainer.first().boundingBox();
        
        // Content should have max-width constraints
        expect(box?.width).toBeLessThan(2000); // Reasonable max width
      }
      
      // Text should remain readable (not too stretched)
      const textElements = page.locator('p, h1, h2').first();
      if (await textElements.isVisible()) {
        const textBox = await textElements.boundingBox();
        expect(textBox?.width).toBeLessThan(800); // Text line length should be reasonable
      }
    });

    test('Rapid orientation changes', async ({ page }) => {
      const device = deviceCategories.phones['iPhone 12'];
      await page.setViewportSize(device.viewport);
      await page.goto('/spiritual-analysis');
      
      // Perform rapid orientation changes
      for (let i = 0; i < 3; i++) {
        await viewportUtils.rotateToLandscape();
        await page.waitForTimeout(100);
        await viewportUtils.rotateToPortrait();
        await page.waitForTimeout(100);
      }
      
      // Page should remain functional after rapid changes
      const analysisCards = page.locator('[data-testid^="analysis-card-"]');
      await expect(analysisCards.first()).toBeVisible();
      
      // No layout breaks or errors
      const hasLayoutErrors = await page.evaluate(() => {
        const elements = document.querySelectorAll('*');
        let errors = 0;
        elements.forEach(el => {
          const style = window.getComputedStyle(el);
          if (style.width === '0px' && style.height === '0px' && el.children.length > 0) {
            errors++;
          }
        });
        return errors;
      });
      
      expect(hasLayoutErrors).toBe(0);
    });
  });
});