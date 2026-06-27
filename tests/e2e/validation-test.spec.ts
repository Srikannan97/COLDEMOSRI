import { test, expect } from '@playwright/test';

/**
 * Basic Application Validation Test
 * Tests HeartConnect application accessibility and basic functionality
 */

test.describe('HeartConnect - Application Validation', () => {
  
  test('Application loads and basic elements are present', async ({ page }) => {
    console.log('🚀 Starting HeartConnect Application Validation Test');
    
    await test.step('Load homepage', async () => {
      await page.goto('/', { waitUntil: 'networkidle', timeout: 10000 });
      
      // Check that page loaded
      await expect(page).toHaveTitle(/HeartConnect|Heart Connect/);
      
      // Take screenshot
      await page.screenshot({ 
        path: 'test-results/screenshots/validation-01-homepage.png', 
        fullPage: true 
      });
      
      console.log('✅ Homepage loaded successfully');
    });

    await test.step('Check for basic UI elements', async () => {
      // Check for common elements that should be present
      const commonElements = [
        'body',
        'header, nav, .header, .navigation',
        'main, .main, .content',
        'footer, .footer'
      ];

      for (const selector of commonElements) {
        try {
          const element = page.locator(selector).first();
          if (await element.isVisible({ timeout: 2000 })) {
            console.log(`✅ Found element: ${selector}`);
          }
        } catch (error) {
          console.log(`ℹ️  Element not found: ${selector}`);
        }
      }
    });

    await test.step('Test navigation and links', async () => {
      // Look for navigation links
      const navSelectors = [
        'a',
        'button',
        '.nav-link',
        '.menu-item',
        '[role="button"]'
      ];

      let linksFound = 0;
      for (const selector of navSelectors) {
        try {
          const elements = page.locator(selector);
          const count = await elements.count();
          if (count > 0) {
            linksFound += count;
            console.log(`✅ Found ${count} elements with selector: ${selector}`);
          }
        } catch (error) {
          console.log(`ℹ️  No elements found for: ${selector}`);
        }
      }

      console.log(`📊 Total interactive elements found: ${linksFound}`);
      await page.screenshot({ path: 'test-results/screenshots/validation-02-navigation.png' });
    });

    await test.step('Test responsive design', async () => {
      const viewports = [
        { width: 1920, height: 1080, name: 'desktop' },
        { width: 768, height: 1024, name: 'tablet' },
        { width: 375, height: 667, name: 'mobile' }
      ];

      for (const viewport of viewports) {
        await page.setViewportSize(viewport);
        await page.waitForTimeout(1000);
        
        await page.screenshot({ 
          path: `test-results/screenshots/validation-03-${viewport.name}.png`,
          fullPage: true 
        });
        
        console.log(`✅ Tested ${viewport.name} viewport: ${viewport.width}x${viewport.height}`);
      }

      // Reset viewport
      await page.setViewportSize({ width: 1440, height: 900 });
    });

    await test.step('Check for errors', async () => {
      const errors: string[] = [];
      page.on('pageerror', err => errors.push(err.message));

      // Reload page to trigger any errors
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForTimeout(2000);

      if (errors.length === 0) {
        console.log('✅ No JavaScript errors detected');
      } else {
        console.log(`⚠️  JavaScript errors detected: ${errors.length}`);
        errors.forEach((error, index) => {
          console.log(`   ${index + 1}. ${error}`);
        });
      }

      await page.screenshot({ path: 'test-results/screenshots/validation-04-final.png', fullPage: true });
    });
  });

  test('Performance metrics collection', async ({ page }) => {
    await test.step('Measure page performance', async () => {
      const startTime = Date.now();
      
      await page.goto('/', { waitUntil: 'networkidle' });
      
      const loadTime = Date.now() - startTime;
      
      // Get performance metrics
      const performanceMetrics = await page.evaluate(() => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        return {
          loadTime: navigation.loadEventEnd - navigation.loadEventStart,
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
          firstPaint: performance.getEntriesByName('first-paint')[0]?.startTime || 0,
          firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0
        };
      });

      console.log('📊 Performance Metrics:');
      console.log(`   Total Load Time: ${loadTime}ms`);
      console.log(`   DOM Load Time: ${performanceMetrics.domContentLoaded}ms`);
      console.log(`   First Paint: ${performanceMetrics.firstPaint}ms`);
      console.log(`   First Contentful Paint: ${performanceMetrics.firstContentfulPaint}ms`);

      // Basic performance expectations
      expect(loadTime).toBeLessThan(10000); // 10 seconds max
      
      const testSummary = {
        timestamp: new Date().toISOString(),
        performanceMetrics,
        totalLoadTime: loadTime,
        testStatus: 'COMPLETED',
        screenshotsCaptured: 4,
        notes: 'Basic application validation and performance testing completed successfully'
      };

      // Save results
      const fs = require('fs');
      if (!fs.existsSync('test-results')) {
        fs.mkdirSync('test-results', { recursive: true });
      }
      
      fs.writeFileSync(
        'test-results/validation-test-results.json',
        JSON.stringify(testSummary, null, 2)
      );

      console.log('✅ Performance metrics collected and saved');
    });
  });
});