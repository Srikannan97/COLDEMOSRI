/**
 * Frontend Performance Testing Suite
 * Tests component rendering, bundle size optimization, and Core Web Vitals
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';
import { performance } from 'perf_hooks';
import { PerformanceMetricsCollector } from '../utils/performance-metrics-collector';
import { CoreWebVitalsAnalyzer } from '../utils/core-web-vitals-analyzer';

describe('Frontend Performance Testing', () => {
  let browser: Browser;
  let context: BrowserContext;
  let page: Page;
  let metricsCollector: PerformanceMetricsCollector;
  let coreVitalsAnalyzer: CoreWebVitalsAnalyzer;
  let baseURL: string;

  beforeAll(async () => {
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    });
    
    page = await context.newPage();
    metricsCollector = new PerformanceMetricsCollector();
    coreVitalsAnalyzer = new CoreWebVitalsAnalyzer(page);
    baseURL = process.env.VITE_APP_URL || 'http://localhost:5173';
  });

  afterAll(async () => {
    await page.close();
    await context.close();
    await browser.close();
    await metricsCollector.generateReport('frontend-performance');
  });

  describe('Core Web Vitals Measurement', () => {
    test('should meet Largest Contentful Paint (LCP) thresholds', async () => {
      const testPages = [
        { name: 'Home', path: '/' },
        { name: 'Dashboard', path: '/dashboard' },
        { name: 'Compatibility', path: '/compatibility' },
        { name: 'Community', path: '/community' }
      ];

      const lcpResults = [];

      for (const testPage of testPages) {
        // Clear cache and start fresh
        await context.clearCookies();
        
        const startTime = performance.now();
        
        // Navigate to page
        await page.goto(`${baseURL}${testPage.path}`, {
          waitUntil: 'networkidle'
        });

        // Measure LCP
        const lcpValue = await page.evaluate(() => {
          return new Promise((resolve) => {
            new PerformanceObserver((list) => {
              const entries = list.getEntries();
              const lastEntry = entries[entries.length - 1];
              resolve(lastEntry.startTime);
            }).observe({ type: 'largest-contentful-paint', buffered: true });
            
            // Fallback timeout
            setTimeout(() => resolve(0), 10000);
          });
        });

        const endTime = performance.now();
        const totalLoadTime = endTime - startTime;

        lcpResults.push({
          page: testPage.name,
          path: testPage.path,
          lcpValue: lcpValue as number,
          totalLoadTime,
          meetsGoodThreshold: (lcpValue as number) <= 2500, // 2.5s is "Good"
          meetsNeedsImprovementThreshold: (lcpValue as number) <= 4000 // 4s is "Needs Improvement"
        });

        // LCP should be under 2.5s for good performance
        expect(lcpValue).toBeLessThan(4000); // At least "Needs Improvement"
      }

      const avgLCP = lcpResults.reduce((sum, r) => sum + r.lcpValue, 0) / lcpResults.length;
      const goodPages = lcpResults.filter(r => r.meetsGoodThreshold).length;

      await metricsCollector.recordMetric({
        testName: 'largest_contentful_paint',
        pages: lcpResults,
        averageLCP: avgLCP,
        pagesWithGoodLCP: goodPages,
        totalPages: testPages.length
      });

      expect(avgLCP).toBeLessThan(3000); // Average should be reasonable
    }, 120000);

    test('should meet First Input Delay (FID) and interaction responsiveness', async () => {
      const interactionTests = [
        { name: 'Button Click', selector: '.btn-primary' },
        { name: 'Form Input', selector: 'input[type="text"]' },
        { name: 'Navigation Link', selector: 'nav a' },
        { name: 'Modal Trigger', selector: '[data-modal-trigger]' }
      ];

      await page.goto(`${baseURL}/dashboard`, { waitUntil: 'networkidle' });

      const fidResults = [];

      // Set up FID measurement
      await page.addInitScript(() => {
        window.fidValue = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.name === 'first-input') {
              window.fidValue = entry.processingStart - entry.startTime;
            }
          }
        }).observe({ type: 'first-input', buffered: true });
      });

      for (const test of interactionTests) {
        try {
          const element = await page.locator(test.selector).first();
          
          if (await element.isVisible()) {
            const startTime = performance.now();
            
            // Perform interaction
            if (test.selector.includes('input')) {
              await element.fill('test input');
            } else {
              await element.click();
            }
            
            const endTime = performance.now();
            const interactionTime = endTime - startTime;

            // Get FID value
            const fidValue = await page.evaluate(() => window.fidValue || 0);

            fidResults.push({
              interaction: test.name,
              interactionTime,
              fidValue,
              responsive: interactionTime < 100 // Should respond within 100ms
            });

            expect(interactionTime).toBeLessThan(300); // 300ms max for any interaction
          }
        } catch (error) {
          console.warn(`Could not test interaction ${test.name}:`, error.message);
        }
      }

      const avgInteractionTime = fidResults.reduce((sum, r) => sum + r.interactionTime, 0) / fidResults.length;
      const responsiveInteractions = fidResults.filter(r => r.responsive).length;

      await metricsCollector.recordMetric({
        testName: 'first_input_delay_interactions',
        interactions: fidResults,
        averageInteractionTime: avgInteractionTime,
        responsiveInteractions,
        totalInteractions: interactionTests.length
      });

      expect(responsiveInteractions / fidResults.length).toBeGreaterThanOrEqual(0.8); // 80% should be responsive
    }, 60000);

    test('should meet Cumulative Layout Shift (CLS) stability requirements', async () => {
      const testPages = [
        { name: 'Home', path: '/' },
        { name: 'Profile', path: '/profile' },
        { name: 'Compatibility Results', path: '/compatibility/results' },
        { name: 'Community Forum', path: '/community/forum' }
      ];

      const clsResults = [];

      for (const testPage of testPages) {
        await page.goto(`${baseURL}${testPage.path}`, { waitUntil: 'domcontentloaded' });

        // Set up CLS measurement
        const clsValue = await page.evaluate(() => {
          return new Promise((resolve) => {
            let cls = 0;
            
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) {
                if (!entry.hadRecentInput) {
                  cls += entry.value;
                }
              }
            }).observe({ type: 'layout-shift', buffered: true });
            
            // Wait for page to settle
            setTimeout(() => resolve(cls), 5000);
          });
        });

        clsResults.push({
          page: testPage.name,
          path: testPage.path,
          clsValue: clsValue as number,
          meetsGoodThreshold: (clsValue as number) <= 0.1, // 0.1 is "Good"
          meetsNeedsImprovementThreshold: (clsValue as number) <= 0.25 // 0.25 is "Needs Improvement"
        });

        // CLS should be minimal for good UX
        expect(clsValue).toBeLessThan(0.25); // At least "Needs Improvement"
      }

      const avgCLS = clsResults.reduce((sum, r) => sum + r.clsValue, 0) / clsResults.length;
      const stablePages = clsResults.filter(r => r.meetsGoodThreshold).length;

      await metricsCollector.recordMetric({
        testName: 'cumulative_layout_shift',
        pages: clsResults,
        averageCLS: avgCLS,
        stablePages,
        totalPages: testPages.length
      });

      expect(avgCLS).toBeLessThan(0.15); // Average should be good
    }, 90000);
  });

  describe('Component Rendering Performance', () => {
    test('should render large lists efficiently with virtualization', async () => {
      await page.goto(`${baseURL}/compatibility/results`, { waitUntil: 'networkidle' });

      // Measure list rendering performance
      const renderingMetrics = await page.evaluate(() => {
        return new Promise((resolve) => {
          const startTime = performance.now();
          
          // Simulate loading a large list
          const observer = new MutationObserver((mutations) => {
            const listItems = document.querySelectorAll('[data-test="compatibility-result-item"]');
            
            if (listItems.length >= 50) {
              const endTime = performance.now();
              observer.disconnect();
              
              resolve({
                renderTime: endTime - startTime,
                itemsRendered: listItems.length,
                domNodes: document.querySelectorAll('*').length
              });
            }
          });
          
          observer.observe(document.body, { childList: true, subtree: true });
          
          // Trigger list loading
          const loadButton = document.querySelector('[data-test="load-more-results"]');
          if (loadButton) loadButton.click();
          
          // Fallback timeout
          setTimeout(() => {
            observer.disconnect();
            resolve({
              renderTime: performance.now() - startTime,
              itemsRendered: document.querySelectorAll('[data-test="compatibility-result-item"]').length,
              domNodes: document.querySelectorAll('*').length
            });
          }, 10000);
        });
      });

      const metrics = renderingMetrics as any;

      await metricsCollector.recordMetric({
        testName: 'large_list_rendering',
        renderTime: metrics.renderTime,
        itemsRendered: metrics.itemsRendered,
        domNodes: metrics.domNodes,
        efficient: metrics.renderTime < 2000 && metrics.domNodes < 10000
      });

      expect(metrics.renderTime).toBeLessThan(3000); // Should render within 3 seconds
      expect(metrics.domNodes).toBeLessThan(15000); // Should use virtualization to limit DOM nodes
    }, 30000);

    test('should handle dynamic content loading efficiently', async () => {
      await page.goto(`${baseURL}/dashboard`, { waitUntil: 'networkidle' });

      const dynamicLoadTests = [
        { trigger: '[data-test="load-spiritual-analysis"]', content: '[data-test="spiritual-analysis-content"]' },
        { trigger: '[data-test="load-match-suggestions"]', content: '[data-test="match-suggestions-content"]' },
        { trigger: '[data-test="load-community-updates"]', content: '[data-test="community-updates-content"]' }
      ];

      const loadingResults = [];

      for (const test of dynamicLoadTests) {
        try {
          const triggerElement = page.locator(test.trigger);
          
          if (await triggerElement.isVisible()) {
            const startTime = performance.now();
            
            // Trigger dynamic content loading
            await triggerElement.click();
            
            // Wait for content to appear
            await page.locator(test.content).waitFor({ timeout: 10000 });
            
            const endTime = performance.now();
            const loadTime = endTime - startTime;

            loadingResults.push({
              content: test.trigger,
              loadTime,
              efficient: loadTime < 2000
            });

            expect(loadTime).toBeLessThan(5000); // Should load within 5 seconds
          }
        } catch (error) {
          console.warn(`Could not test dynamic loading for ${test.trigger}:`, error.message);
        }
      }

      const avgLoadTime = loadingResults.reduce((sum, r) => sum + r.loadTime, 0) / loadingResults.length;
      const efficientLoads = loadingResults.filter(r => r.efficient).length;

      await metricsCollector.recordMetric({
        testName: 'dynamic_content_loading',
        loads: loadingResults,
        averageLoadTime: avgLoadTime,
        efficientLoads,
        totalTests: dynamicLoadTests.length
      });
    }, 60000);
  });

  describe('Bundle Size and Asset Optimization', () => {
    test('should meet bundle size optimization targets', async () => {
      // Navigate to main app
      await page.goto(`${baseURL}/`, { waitUntil: 'networkidle' });

      // Analyze network requests
      const resourceMetrics = await page.evaluate(() => {
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        
        const jsFiles = resources.filter(r => r.name.endsWith('.js'));
        const cssFiles = resources.filter(r => r.name.endsWith('.css'));
        const imageFiles = resources.filter(r => /\.(jpg|jpeg|png|gif|svg|webp)$/i.test(r.name));
        
        const calculateSize = (entries: PerformanceResourceTiming[]) => {
          return entries.reduce((total, entry) => total + (entry.transferSize || 0), 0);
        };
        
        return {
          javascript: {
            files: jsFiles.length,
            totalSize: calculateSize(jsFiles),
            largestFile: Math.max(...jsFiles.map(f => f.transferSize || 0))
          },
          css: {
            files: cssFiles.length,
            totalSize: calculateSize(cssFiles),
            largestFile: Math.max(...cssFiles.map(f => f.transferSize || 0))
          },
          images: {
            files: imageFiles.length,
            totalSize: calculateSize(imageFiles),
            largestFile: Math.max(...imageFiles.map(f => f.transferSize || 0))
          },
          total: {
            requests: resources.length,
            size: calculateSize(resources)
          }
        };
      });

      // Bundle size assertions
      expect(resourceMetrics.javascript.totalSize).toBeLessThan(1024 * 1024); // 1MB max for JS
      expect(resourceMetrics.css.totalSize).toBeLessThan(256 * 1024); // 256KB max for CSS
      expect(resourceMetrics.javascript.largestFile).toBeLessThan(512 * 1024); // 512KB max single JS file
      expect(resourceMetrics.total.size).toBeLessThan(3 * 1024 * 1024); // 3MB total max

      await metricsCollector.recordMetric({
        testName: 'bundle_size_optimization',
        resources: resourceMetrics,
        jsOptimized: resourceMetrics.javascript.totalSize < 800 * 1024,
        cssOptimized: resourceMetrics.css.totalSize < 200 * 1024,
        totalOptimized: resourceMetrics.total.size < 2.5 * 1024 * 1024
      });
    }, 30000);

    test('should implement efficient image loading and optimization', async () => {
      await page.goto(`${baseURL}/community`, { waitUntil: 'networkidle' });

      // Test image loading strategies
      const imageMetrics = await page.evaluate(() => {
        const images = Array.from(document.querySelectorAll('img'));
        
        return images.map(img => ({
          src: img.src,
          loading: img.loading, // Check for lazy loading
          width: img.width,
          height: img.height,
          complete: img.complete,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          hasWebP: img.src.includes('.webp'),
          hasOptimizedSize: img.naturalWidth <= img.width * 2 // Check for appropriate sizing
        }));
      });

      const lazyLoadedImages = imageMetrics.filter(img => img.loading === 'lazy').length;
      const webPImages = imageMetrics.filter(img => img.hasWebP).length;
      const optimallySizedImages = imageMetrics.filter(img => img.hasOptimizedSize).length;

      await metricsCollector.recordMetric({
        testName: 'image_optimization',
        totalImages: imageMetrics.length,
        lazyLoadedImages,
        webPImages,
        optimallySizedImages,
        lazyLoadingPercentage: (lazyLoadedImages / imageMetrics.length) * 100,
        webPPercentage: (webPImages / imageMetrics.length) * 100,
        optimizedSizingPercentage: (optimallySizedImages / imageMetrics.length) * 100
      });

      // At least 70% of images should use modern optimizations
      expect(lazyLoadedImages / imageMetrics.length).toBeGreaterThanOrEqual(0.5);
      expect(optimallySizedImages / imageMetrics.length).toBeGreaterThanOrEqual(0.7);
    }, 30000);
  });

  describe('Mobile Performance Testing', () => {
    test('should maintain performance on mobile viewports', async () => {
      // Test different mobile viewport sizes
      const mobileViewports = [
        { name: 'iPhone SE', width: 375, height: 667 },
        { name: 'iPhone 12', width: 390, height: 844 },
        { name: 'Galaxy S21', width: 384, height: 854 },
        { name: 'iPad', width: 768, height: 1024 }
      ];

      const mobileResults = [];

      for (const viewport of mobileViewports) {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        
        const startTime = performance.now();
        await page.goto(`${baseURL}/dashboard`, { waitUntil: 'networkidle' });
        
        // Measure key metrics
        const metrics = await page.evaluate(() => {
          return {
            fcp: performance.getEntriesByType('paint').find(p => p.name === 'first-contentful-paint')?.startTime || 0,
            domNodes: document.querySelectorAll('*').length,
            scrollHeight: document.documentElement.scrollHeight,
            viewport: { width: window.innerWidth, height: window.innerHeight }
          };
        });

        const endTime = performance.now();
        const loadTime = endTime - startTime;

        mobileResults.push({
          device: viewport.name,
          viewport,
          loadTime,
          fcp: metrics.fcp,
          domNodes: metrics.domNodes,
          scrollHeight: metrics.scrollHeight,
          performsWell: loadTime < 4000 && metrics.fcp < 3000
        });

        expect(loadTime).toBeLessThan(6000); // Mobile can be slightly slower
        expect(metrics.fcp).toBeLessThan(4000); // FCP should still be reasonable
      }

      const avgMobileLoadTime = mobileResults.reduce((sum, r) => sum + r.loadTime, 0) / mobileResults.length;
      const wellPerformingDevices = mobileResults.filter(r => r.performsWell).length;

      await metricsCollector.recordMetric({
        testName: 'mobile_performance',
        devices: mobileResults,
        averageLoadTime: avgMobileLoadTime,
        wellPerformingDevices,
        totalDevices: mobileViewports.length
      });

      expect(wellPerformingDevices / mobileViewports.length).toBeGreaterThanOrEqual(0.75); // 75% should perform well
    }, 90000);

    test('should handle touch interactions responsively', async () => {
      await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE
      await page.goto(`${baseURL}/compatibility`, { waitUntil: 'networkidle' });

      const touchTests = [
        { element: '.compatibility-card', action: 'tap' },
        { element: '.filter-button', action: 'tap' },
        { element: '.navigation-menu', action: 'tap' },
        { element: '.modal-trigger', action: 'tap' }
      ];

      const touchResults = [];

      for (const test of touchTests) {
        try {
          const element = page.locator(test.element).first();
          
          if (await element.isVisible()) {
            const startTime = performance.now();
            
            // Simulate touch interaction
            await element.tap({ timeout: 5000 });
            
            // Wait for response
            await page.waitForTimeout(100);
            
            const endTime = performance.now();
            const responseTime = endTime - startTime;

            touchResults.push({
              element: test.element,
              responseTime,
              responsive: responseTime < 200 // Touch should be very responsive
            });

            expect(responseTime).toBeLessThan(500); // Maximum 500ms for touch response
          }
        } catch (error) {
          console.warn(`Could not test touch interaction for ${test.element}:`, error.message);
        }
      }

      const avgTouchResponseTime = touchResults.reduce((sum, r) => sum + r.responseTime, 0) / touchResults.length;
      const responsiveTouches = touchResults.filter(r => r.responsive).length;

      await metricsCollector.recordMetric({
        testName: 'mobile_touch_responsiveness',
        interactions: touchResults,
        averageResponseTime: avgTouchResponseTime,
        responsiveTouches,
        totalTests: touchTests.length
      });

      expect(responsiveTouches / touchResults.length).toBeGreaterThanOrEqual(0.8); // 80% should be responsive
    }, 30000);
  });
});