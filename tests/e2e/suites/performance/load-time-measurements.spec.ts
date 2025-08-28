import { test, expect } from '@playwright/test';
import { PageObjectManager } from '../../page-objects';

test.describe('Performance and Load Time Measurements', () => {
  let pageManager: PageObjectManager;

  test.beforeEach(async ({ page }) => {
    pageManager = new PageObjectManager(page);
  });

  test('should meet Core Web Vitals thresholds', async ({ page }) => {
    await page.goto('/');

    // Measure Core Web Vitals
    const vitals = await page.evaluate(() => {
      return new Promise((resolve) => {
        const vitalsData = {
          LCP: 0, // Largest Contentful Paint
          FID: 0, // First Input Delay
          CLS: 0, // Cumulative Layout Shift
          FCP: 0, // First Contentful Paint
          TTFB: 0 // Time to First Byte
        };

        // Measure LCP
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          if (entries.length > 0) {
            vitalsData.LCP = entries[entries.length - 1].startTime;
          }
        }).observe({ entryTypes: ['largest-contentful-paint'] });

        // Measure FID
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          if (entries.length > 0) {
            vitalsData.FID = entries[0].processingStart - entries[0].startTime;
          }
        }).observe({ entryTypes: ['first-input'] });

        // Measure CLS
        new PerformanceObserver((list) => {
          let clsValue = 0;
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
            }
          }
          vitalsData.CLS = clsValue;
        }).observe({ entryTypes: ['layout-shift'] });

        // Get navigation timing
        const navigationTiming = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        if (navigationTiming) {
          vitalsData.FCP = navigationTiming.responseStart - navigationTiming.fetchStart;
          vitalsData.TTFB = navigationTiming.responseStart - navigationTiming.requestStart;
        }

        setTimeout(() => resolve(vitalsData), 3000); // Wait for measurements
      });
    });

    // Core Web Vitals thresholds (in milliseconds)
    expect(vitals.LCP).toBeLessThan(2500); // Good: < 2.5s
    expect(vitals.FID).toBeLessThan(100);  // Good: < 100ms
    expect(vitals.CLS).toBeLessThan(0.1);  // Good: < 0.1
    expect(vitals.FCP).toBeLessThan(1800); // Good: < 1.8s
    expect(vitals.TTFB).toBeLessThan(600); // Good: < 600ms
  });

  test('should load dashboard within acceptable time', async ({ page }) => {
    const startTime = Date.now();
    
    await pageManager.couplesDashboard.goto();
    await pageManager.couplesDashboard.waitForDashboardLoad();
    
    const loadTime = Date.now() - startTime;
    
    // Dashboard should load within 3 seconds
    expect(loadTime).toBeLessThan(3000);
    
    // Critical elements should be visible
    await expect(page.locator('[data-testid="welcome-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="relationship-score"]')).toBeVisible();
  });

  test('should handle assessment loading performance', async ({ page }) => {
    const startTime = Date.now();
    
    await pageManager.assessmentPage.goto();
    
    // Wait for first question to load
    await page.waitForSelector('[data-testid="current-question"]');
    
    const initialLoadTime = Date.now() - startTime;
    expect(initialLoadTime).toBeLessThan(2000); // 2 seconds for initial load
    
    // Test question navigation performance
    const navigationTimes = [];
    
    for (let i = 0; i < 5; i++) {
      const navStart = Date.now();
      
      await pageManager.assessmentPage.answerCurrentQuestion(0);
      await pageManager.assessmentPage.goToNextQuestion();
      
      const navTime = Date.now() - navStart;
      navigationTimes.push(navTime);
    }
    
    // Average navigation time should be fast
    const avgNavigationTime = navigationTimes.reduce((sum, time) => sum + time, 0) / navigationTimes.length;
    expect(avgNavigationTime).toBeLessThan(500); // 500ms average
  });

  test('should optimize image loading', async ({ page }) => {
    await page.goto('/');
    
    // Get all image elements
    const images = await page.locator('img').all();
    
    for (const image of images) {
      // Check for lazy loading
      const loading = await image.getAttribute('loading');
      const dataSrc = await image.getAttribute('data-src');
      
      // Images should either be lazy loaded or critical
      const isAboveFold = await image.evaluate(el => {
        const rect = el.getBoundingClientRect();
        return rect.top < window.innerHeight;
      });
      
      if (!isAboveFold) {
        expect(loading === 'lazy' || dataSrc !== null).toBe(true);
      }
      
      // Check for proper sizing
      const naturalSize = await image.evaluate(el => ({
        width: el.naturalWidth,
        height: el.naturalHeight,
        displayWidth: el.offsetWidth,
        displayHeight: el.offsetHeight
      }));
      
      // Images shouldn't be significantly oversized
      if (naturalSize.width > 0 && naturalSize.displayWidth > 0) {
        const widthRatio = naturalSize.width / naturalSize.displayWidth;
        expect(widthRatio).toBeLessThan(2); // Not more than 2x the display size
      }
    }
  });

  test('should minimize JavaScript bundle size impact', async ({ page }) => {
    // Monitor network requests during page load
    const responses: any[] = [];
    
    page.on('response', (response) => {
      if (response.url().includes('.js')) {
        responses.push({
          url: response.url(),
          size: response.headers()['content-length'],
          cached: response.fromCache()
        });
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check JavaScript bundle sizes
    const totalJSSize = responses.reduce((total, response) => {
      const size = parseInt(response.size || '0');
      return total + (response.cached ? 0 : size);
    }, 0);
    
    // Total uncached JS should be under 1MB
    expect(totalJSSize).toBeLessThan(1024 * 1024);
    
    // Check for code splitting
    const bundles = responses.filter(r => r.url.includes('chunk') || r.url.includes('bundle'));
    expect(bundles.length).toBeGreaterThan(1); // Should have multiple chunks
  });

  test('should handle mobile performance', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'This test is only for mobile devices');
    
    // Simulate slow network
    await page.route('**/*', (route) => {
      // Add delay to simulate 3G network
      setTimeout(() => route.continue(), 100);
    });
    
    const startTime = Date.now();
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;
    
    // Mobile should load within 5 seconds even on slow network
    expect(loadTime).toBeLessThan(5000);
    
    // Check for mobile-optimized resources
    const responses: any[] = [];
    page.on('response', response => responses.push(response));
    
    await page.reload();
    
    // Should serve appropriately sized images for mobile
    const imageResponses = responses.filter(r => 
      r.url().includes('.jpg') || r.url().includes('.png') || r.url().includes('.webp')
    );
    
    for (const response of imageResponses) {
      const size = parseInt(response.headers()['content-length'] || '0');
      // Mobile images should be reasonably sized
      expect(size).toBeLessThan(500 * 1024); // 500KB max per image
    }
  });

  test('should handle concurrent user simulation', async ({ browser }) => {
    const contexts = [];
    const results = [];
    
    // Create multiple browser contexts to simulate concurrent users
    for (let i = 0; i < 5; i++) {
      const context = await browser.newContext();
      contexts.push(context);
    }
    
    // Simulate concurrent page loads
    const loadPromises = contexts.map(async (context, index) => {
      const page = await context.newPage();
      const startTime = Date.now();
      
      try {
        await page.goto('/dashboard');
        await page.waitForLoadState('networkidle');
        const loadTime = Date.now() - startTime;
        
        results.push({ user: index, loadTime, success: true });
      } catch (error) {
        results.push({ user: index, loadTime: -1, success: false, error });
      } finally {
        await context.close();
      }
    });
    
    await Promise.all(loadPromises);
    
    // All users should successfully load
    const successfulLoads = results.filter(r => r.success);
    expect(successfulLoads.length).toBe(5);
    
    // Average load time should be reasonable
    const avgLoadTime = successfulLoads.reduce((sum, r) => sum + r.loadTime, 0) / successfulLoads.length;
    expect(avgLoadTime).toBeLessThan(4000); // 4 seconds average
  });

  test('should optimize CSS delivery', async ({ page }) => {
    const responses: any[] = [];
    
    page.on('response', (response) => {
      if (response.url().includes('.css')) {
        responses.push({
          url: response.url(),
          size: response.headers()['content-length'],
          type: response.headers()['content-type']
        });
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check CSS optimization
    const totalCSSSize = responses.reduce((total, response) => {
      return total + parseInt(response.size || '0');
    }, 0);
    
    // Total CSS should be reasonable
    expect(totalCSSSize).toBeLessThan(200 * 1024); // 200KB max
    
    // Check for critical CSS inlining
    const inlineStyles = await page.locator('style').count();
    expect(inlineStyles).toBeGreaterThan(0); // Should have some inline critical CSS
  });

  test('should measure and optimize Time to Interactive', async ({ page }) => {
    await page.goto('/');
    
    const tti = await page.evaluate(() => {
      return new Promise((resolve) => {
        // Simple TTI measurement
        let isInteractive = false;
        const startTime = performance.now();
        
        const checkInteractivity = () => {
          if (isInteractive) return;
          
          // Check if main thread is quiet
          const now = performance.now();
          const entries = performance.getEntriesByType('measure');
          
          const recentLongTasks = entries.filter(entry => 
            entry.startTime > now - 5000 && entry.duration > 50
          );
          
          if (recentLongTasks.length === 0 && document.readyState === 'complete') {
            isInteractive = true;
            resolve(now - startTime);
          } else {
            setTimeout(checkInteractivity, 100);
          }
        };
        
        // Start checking after DOMContentLoaded
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', checkInteractivity);
        } else {
          checkInteractivity();
        }
        
        // Timeout after 10 seconds
        setTimeout(() => resolve(10000), 10000);
      });
    });
    
    // Time to Interactive should be under 5 seconds
    expect(tti).toBeLessThan(5000);
  });

  test('should handle caching strategies', async ({ page }) => {
    // First visit
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const firstLoadResponses: any[] = [];
    page.on('response', response => firstLoadResponses.push(response));
    
    // Second visit (should use cache)
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    // Check cache usage
    const cachedResponses = firstLoadResponses.filter(r => r.fromCache());
    const totalResponses = firstLoadResponses.filter(r => 
      r.url().includes('.js') || r.url().includes('.css') || r.url().includes('.png')
    );
    
    if (totalResponses.length > 0) {
      const cacheHitRate = cachedResponses.length / totalResponses.length;
      expect(cacheHitRate).toBeGreaterThan(0.5); // At least 50% cache hit rate
    }
  });

  test('should monitor memory usage', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Get initial memory usage
    const initialMemory = await page.evaluate(() => {
      return (performance as any).memory ? {
        used: (performance as any).memory.usedJSHeapSize,
        total: (performance as any).memory.totalJSHeapSize,
        limit: (performance as any).memory.jsHeapSizeLimit
      } : null;
    });
    
    if (initialMemory) {
      // Navigate through the app to increase memory usage
      await pageManager.assessmentPage.goto();
      await pageManager.couplesDashboard.goto();
      await page.reload();
      
      // Check memory after operations
      const finalMemory = await page.evaluate(() => {
        return {
          used: (performance as any).memory.usedJSHeapSize,
          total: (performance as any).memory.totalJSHeapSize,
          limit: (performance as any).memory.jsHeapSizeLimit
        };
      });
      
      // Memory usage shouldn't grow excessively
      const memoryIncrease = finalMemory.used - initialMemory.used;
      expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024); // Less than 50MB increase
      
      // Should not approach memory limit
      const memoryUsageRatio = finalMemory.used / finalMemory.limit;
      expect(memoryUsageRatio).toBeLessThan(0.8); // Less than 80% of limit
    }
  });
});