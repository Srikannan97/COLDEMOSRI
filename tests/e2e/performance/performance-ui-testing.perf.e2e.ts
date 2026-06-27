/**
 * Performance UI Testing Suite
 * Load times, responsiveness, and Core Web Vitals validation
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';

test.describe('Performance UI Testing', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('Page load performance benchmarks', async () => {
    await test.step('Test landing page load performance', async () => {
      const startTime = Date.now();
      
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const loadTime = Date.now() - startTime;
      
      // Landing page should load within 3 seconds
      expect(loadTime).toBeLessThan(3000);
      
      // Collect Core Web Vitals
      const webVitals = await page.evaluate(() => {
        return new Promise((resolve) => {
          const vitals: Record<string, number> = {};
          
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (entry.name === 'first-contentful-paint') {
                vitals.fcp = entry.startTime;
              }
              if (entry.name === 'largest-contentful-paint') {
                vitals.lcp = entry.startTime;
              }
            }
          }).observe({ entryTypes: ['paint', 'largest-contentful-paint'] });
          
          // Also get navigation timing
          const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
          if (navigation) {
            vitals.domContentLoaded = navigation.domContentLoadedEventEnd - navigation.navigationStart;
            vitals.loadComplete = navigation.loadEventEnd - navigation.navigationStart;
          }
          
          setTimeout(() => resolve(vitals), 2000);
        });
      });
      
      console.log('📊 Landing Page Performance Metrics:');
      console.log(`   Total Load Time: ${loadTime}ms`);
      console.log(`   First Contentful Paint: ${webVitals.fcp || 'N/A'}ms`);
      console.log(`   Largest Contentful Paint: ${webVitals.lcp || 'N/A'}ms`);
      console.log(`   DOM Content Loaded: ${webVitals.domContentLoaded || 'N/A'}ms`);
      
      // Validate Core Web Vitals
      if (webVitals.fcp) {
        expect(webVitals.fcp).toBeLessThan(1800); // FCP under 1.8s
      }
      if (webVitals.lcp) {
        expect(webVitals.lcp).toBeLessThan(2500); // LCP under 2.5s
      }
      if (webVitals.domContentLoaded) {
        expect(webVitals.domContentLoaded).toBeLessThan(2000); // DCL under 2s
      }
      
      console.log('✅ Landing page performance within acceptable ranges');
    });

    await test.step('Test registration page load performance', async () => {
      const startTime = Date.now();
      
      await page.goto('/register');
      await page.waitForLoadState('networkidle');
      
      const loadTime = Date.now() - startTime;
      
      // Registration page should load within 2.5 seconds
      expect(loadTime).toBeLessThan(2500);
      
      // Test form rendering performance
      const formElements = await page.locator('input, select, textarea, button').count();
      expect(formElements).toBeGreaterThan(0);
      
      // Measure time to interactive
      const timeToInteractive = await page.evaluate(() => {
        return new Promise((resolve) => {
          const checkInteractive = () => {
            const inputs = document.querySelectorAll('input, button, select, textarea');
            let interactiveElements = 0;
            
            inputs.forEach(input => {
              if (!input.hasAttribute('disabled') && input.offsetParent !== null) {
                interactiveElements++;
              }
            });
            
            if (interactiveElements > 0) {
              resolve(Date.now());
            } else {
              setTimeout(checkInteractive, 100);
            }
          };
          
          checkInteractive();
        });
      });
      
      const interactionDelay = timeToInteractive ? (timeToInteractive as number) - Date.now() + loadTime : 0;
      
      console.log('📊 Registration Page Performance:');
      console.log(`   Load Time: ${loadTime}ms`);
      console.log(`   Form Elements: ${formElements}`);
      console.log(`   Time to Interactive: ${Math.abs(interactionDelay)}ms`);
      
      expect(Math.abs(interactionDelay)).toBeLessThan(500); // Should be interactive within 500ms of load
      console.log('✅ Registration page performance validated');
    });

    await test.step('Test dashboard load performance', async () => {
      // First login to access dashboard
      await page.goto('/login');
      await page.fill('input[type="email"]', 'test@heartconnect.test');
      await page.fill('input[type="password"]', 'TestPassword123!');
      await page.click('button[type="submit"]');
      
      // Wait for login, then measure dashboard load
      await page.waitForURL('**/dashboard', { timeout: 10000 });
      
      const startTime = Date.now();
      await page.reload();
      await page.waitForLoadState('networkidle');
      const dashboardLoadTime = Date.now() - startTime;
      
      // Dashboard should load within 4 seconds (more complex page)
      expect(dashboardLoadTime).toBeLessThan(4000);
      
      // Count dashboard components
      const dashboardComponents = await page.locator('[data-testid], .dashboard-card, .widget, .component').count();
      
      console.log('📊 Dashboard Performance:');
      console.log(`   Load Time: ${dashboardLoadTime}ms`);
      console.log(`   Components Loaded: ${dashboardComponents}`);
      
      expect(dashboardComponents).toBeGreaterThan(3); // Should have multiple dashboard components
      console.log('✅ Dashboard performance validated');
    });
  });

  test('Interaction responsiveness testing', async () => {
    await test.step('Test button click responsiveness', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const buttons = await page.locator('button, a[role="button"]').all();
      
      for (let i = 0; i < Math.min(buttons.length, 5); i++) {
        const button = buttons[i];
        
        if (await button.isVisible() && await button.isEnabled()) {
          const startTime = Date.now();
          
          // Measure click response time
          await button.click();
          
          // Wait for some kind of response (navigation, modal, etc.)
          await page.waitForTimeout(100);
          
          const responseTime = Date.now() - startTime;
          
          // Button should respond within 100ms
          expect(responseTime).toBeLessThan(100);
          
          const buttonText = await button.textContent();
          console.log(`   Button "${buttonText?.substring(0, 20)}" response: ${responseTime}ms`);
        }
      }
      
      console.log('✅ Button click responsiveness validated');
    });

    await test.step('Test form input responsiveness', async () => {
      await page.goto('/register');
      await page.waitForLoadState('networkidle');
      
      const inputs = await page.locator('input[type="text"], input[type="email"], textarea').all();
      
      for (let i = 0; i < Math.min(inputs.length, 3); i++) {
        const input = inputs[i];
        
        if (await input.isVisible()) {
          const startTime = Date.now();
          
          // Type in input and measure response
          await input.fill('test input');
          
          const responseTime = Date.now() - startTime;
          
          // Input should respond within 50ms
          expect(responseTime).toBeLessThan(50);
          
          const placeholder = await input.getAttribute('placeholder');
          console.log(`   Input "${placeholder}" response: ${responseTime}ms`);
        }
      }
      
      console.log('✅ Form input responsiveness validated');
    });

    await test.step('Test navigation responsiveness', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const navLinks = await page.locator('nav a, .navigation a').all();
      
      for (let i = 0; i < Math.min(navLinks.length, 3); i++) {
        const link = navLinks[i];
        
        if (await link.isVisible()) {
          const href = await link.getAttribute('href');
          
          if (href && !href.startsWith('#') && !href.startsWith('mailto:')) {
            const startTime = Date.now();
            
            await link.click();
            await page.waitForLoadState('domcontentloaded');
            
            const navigationTime = Date.now() - startTime;
            
            // Navigation should complete within 2 seconds
            expect(navigationTime).toBeLessThan(2000);
            
            const linkText = await link.textContent();
            console.log(`   Navigation "${linkText}" time: ${navigationTime}ms`);
            
            // Go back for next test
            await page.goBack();
            await page.waitForLoadState('networkidle');
          }
        }
      }
      
      console.log('✅ Navigation responsiveness validated');
    });
  });

  test('Resource loading optimization', async () => {
    await test.step('Test image loading performance', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Measure image loading
      const imageLoadMetrics = await page.evaluate(() => {
        return new Promise((resolve) => {
          const images = Array.from(document.querySelectorAll('img'));
          const metrics = {
            totalImages: images.length,
            loadedImages: 0,
            averageLoadTime: 0,
            largestImage: 0
          };
          
          if (images.length === 0) {
            resolve(metrics);
            return;
          }
          
          let loadTimes: number[] = [];
          
          images.forEach((img, index) => {
            const startTime = performance.now();
            
            if (img.complete) {
              metrics.loadedImages++;
            } else {
              img.onload = () => {
                const loadTime = performance.now() - startTime;
                loadTimes.push(loadTime);
                metrics.loadedImages++;
                
                // Check if this is the last image
                if (metrics.loadedImages === images.length) {
                  metrics.averageLoadTime = loadTimes.reduce((a, b) => a + b, 0) / loadTimes.length;
                  metrics.largestImage = Math.max(...loadTimes);
                  resolve(metrics);
                }
              };
            }
          });
          
          // If all images are already loaded
          if (metrics.loadedImages === images.length) {
            resolve(metrics);
          }
          
          // Timeout after 5 seconds
          setTimeout(() => resolve(metrics), 5000);
        });
      });
      
      console.log('📊 Image Loading Performance:');
      console.log(`   Total Images: ${imageLoadMetrics.totalImages}`);
      console.log(`   Loaded Images: ${imageLoadMetrics.loadedImages}`);
      console.log(`   Average Load Time: ${Math.round(imageLoadMetrics.averageLoadTime)}ms`);
      console.log(`   Slowest Image: ${Math.round(imageLoadMetrics.largestImage)}ms`);
      
      if (imageLoadMetrics.totalImages > 0) {
        expect(imageLoadMetrics.loadedImages).toBeGreaterThan(0);
        
        if (imageLoadMetrics.averageLoadTime > 0) {
          expect(imageLoadMetrics.averageLoadTime).toBeLessThan(1000); // Average under 1s
        }
        
        if (imageLoadMetrics.largestImage > 0) {
          expect(imageLoadMetrics.largestImage).toBeLessThan(2000); // Largest under 2s
        }
      }
      
      console.log('✅ Image loading performance validated');
    });

    await test.step('Test JavaScript bundle performance', async () => {
      await page.goto('/');
      
      // Analyze network requests
      const resourceMetrics = await page.evaluate(() => {
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        
        const jsResources = resources.filter(r => r.name.endsWith('.js'));
        const cssResources = resources.filter(r => r.name.endsWith('.css'));
        
        const calculateStats = (resources: PerformanceResourceTiming[]) => {
          if (resources.length === 0) return { count: 0, totalSize: 0, avgLoadTime: 0, maxLoadTime: 0 };
          
          const loadTimes = resources.map(r => r.responseEnd - r.requestStart);
          
          return {
            count: resources.length,
            totalSize: resources.reduce((sum, r) => sum + (r.transferSize || 0), 0),
            avgLoadTime: loadTimes.reduce((sum, time) => sum + time, 0) / loadTimes.length,
            maxLoadTime: Math.max(...loadTimes)
          };
        };
        
        return {
          javascript: calculateStats(jsResources),
          css: calculateStats(cssResources),
          total: resources.length
        };
      });
      
      console.log('📊 Resource Loading Performance:');
      console.log(`   Total Resources: ${resourceMetrics.total}`);
      console.log(`   JS Files: ${resourceMetrics.javascript.count}`);
      console.log(`   JS Bundle Size: ${Math.round(resourceMetrics.javascript.totalSize / 1024)}KB`);
      console.log(`   JS Avg Load Time: ${Math.round(resourceMetrics.javascript.avgLoadTime)}ms`);
      console.log(`   CSS Files: ${resourceMetrics.css.count}`);
      console.log(`   CSS Total Size: ${Math.round(resourceMetrics.css.totalSize / 1024)}KB`);
      
      // Validate bundle performance
      expect(resourceMetrics.javascript.count).toBeLessThan(10); // Keep JS bundles reasonable
      expect(resourceMetrics.javascript.totalSize).toBeLessThan(500 * 1024); // Under 500KB total JS
      expect(resourceMetrics.javascript.avgLoadTime).toBeLessThan(1000); // Avg load under 1s
      
      console.log('✅ JavaScript bundle performance validated');
    });
  });

  test('Mobile performance testing', async () => {
    await test.step('Test mobile page load performance', async () => {
      // Simulate mobile device
      await page.setViewportSize({ width: 375, height: 667 });
      
      // Simulate slower mobile network
      await context.route('**/*', (route) => {
        // Add artificial delay to simulate mobile network
        setTimeout(() => {
          route.continue();
        }, Math.random() * 100);
      });
      
      const startTime = Date.now();
      
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const mobileLoadTime = Date.now() - startTime;
      
      // Mobile should still load reasonably fast
      expect(mobileLoadTime).toBeLessThan(5000); // Allow 5s for mobile with network delay
      
      console.log('📊 Mobile Performance:');
      console.log(`   Mobile Load Time: ${mobileLoadTime}ms`);
      
      // Test mobile-specific interactions
      const mobileButtons = await page.locator('button, a[role="button"]').all();
      
      let touchResponsive = 0;
      for (let i = 0; i < Math.min(mobileButtons.length, 3); i++) {
        const button = mobileButtons[i];
        
        if (await button.isVisible()) {
          const startTime = Date.now();
          await button.tap(); // Use tap instead of click for mobile
          const tapResponseTime = Date.now() - startTime;
          
          if (tapResponseTime < 200) { // Mobile touch should respond within 200ms
            touchResponsive++;
          }
          
          console.log(`   Touch response ${i + 1}: ${tapResponseTime}ms`);
        }
      }
      
      expect(touchResponsive).toBeGreaterThan(0);
      console.log('✅ Mobile performance validated');
    });
  });

  test('Performance regression testing', async () => {
    await test.step('Compare against performance baseline', async () => {
      const baseline = {
        landingPageLoad: 3000,
        registrationPageLoad: 2500,
        buttonResponseTime: 100,
        imageLoadTime: 1000,
        jsBundleSize: 500 * 1024
      };
      
      // Test current performance
      const currentPerformance = {
        landingPageLoad: 0,
        registrationPageLoad: 0,
        buttonResponseTime: 0,
        imageLoadTime: 0,
        jsBundleSize: 0
      };
      
      // Landing page performance
      let startTime = Date.now();
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      currentPerformance.landingPageLoad = Date.now() - startTime;
      
      // Registration page performance
      startTime = Date.now();
      await page.goto('/register');
      await page.waitForLoadState('networkidle');
      currentPerformance.registrationPageLoad = Date.now() - startTime;
      
      // Button response time
      const button = page.locator('button').first();
      if (await button.isVisible()) {
        startTime = Date.now();
        await button.click();
        currentPerformance.buttonResponseTime = Date.now() - startTime;
      }
      
      // Get JS bundle size
      const bundleSize = await page.evaluate(() => {
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        const jsResources = resources.filter(r => r.name.endsWith('.js'));
        return jsResources.reduce((sum, r) => sum + (r.transferSize || 0), 0);
      });
      currentPerformance.jsBundleSize = bundleSize;
      
      console.log('📊 Performance Comparison:');
      console.log(`   Landing Load: ${currentPerformance.landingPageLoad}ms (baseline: ${baseline.landingPageLoad}ms)`);
      console.log(`   Registration Load: ${currentPerformance.registrationPageLoad}ms (baseline: ${baseline.registrationPageLoad}ms)`);
      console.log(`   Button Response: ${currentPerformance.buttonResponseTime}ms (baseline: ${baseline.buttonResponseTime}ms)`);
      console.log(`   JS Bundle: ${Math.round(currentPerformance.jsBundleSize / 1024)}KB (baseline: ${Math.round(baseline.jsBundleSize / 1024)}KB)`);
      
      // Check for regressions (allow 20% variance)
      const variance = 0.2;
      
      expect(currentPerformance.landingPageLoad).toBeLessThan(baseline.landingPageLoad * (1 + variance));
      expect(currentPerformance.registrationPageLoad).toBeLessThan(baseline.registrationPageLoad * (1 + variance));
      expect(currentPerformance.buttonResponseTime).toBeLessThan(baseline.buttonResponseTime * (1 + variance));
      expect(currentPerformance.jsBundleSize).toBeLessThan(baseline.jsBundleSize * (1 + variance));
      
      console.log('✅ No significant performance regressions detected');
    });
  });

  test('Performance monitoring and reporting', async () => {
    await test.step('Generate comprehensive performance report', async () => {
      const performanceReport = {
        timestamp: new Date().toISOString(),
        testEnvironment: {
          userAgent: await page.evaluate(() => navigator.userAgent),
          viewport: await page.viewportSize(),
          connectionType: 'broadband' // In real testing, this would be detected
        },
        metrics: {} as any,
        recommendations: [] as string[]
      };
      
      // Collect comprehensive metrics
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const comprehensiveMetrics = await page.evaluate(() => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        
        return {
          navigation: {
            dnsLookup: navigation.domainLookupEnd - navigation.domainLookupStart,
            tcpConnection: navigation.connectEnd - navigation.connectStart,
            serverResponse: navigation.responseEnd - navigation.requestStart,
            domProcessing: navigation.domContentLoadedEventEnd - navigation.responseEnd,
            totalLoadTime: navigation.loadEventEnd - navigation.navigationStart
          },
          resources: {
            totalRequests: resources.length,
            totalTransferSize: resources.reduce((sum, r) => sum + (r.transferSize || 0), 0),
            averageResourceTime: resources.length > 0 ? 
              resources.reduce((sum, r) => sum + (r.responseEnd - r.requestStart), 0) / resources.length : 0
          }
        };
      });
      
      performanceReport.metrics = comprehensiveMetrics;
      
      // Generate recommendations based on metrics
      if (comprehensiveMetrics.navigation.totalLoadTime > 3000) {
        performanceReport.recommendations.push('Consider optimizing page load time - currently exceeds 3 seconds');
      }
      
      if (comprehensiveMetrics.resources.totalTransferSize > 1024 * 1024) {
        performanceReport.recommendations.push('Total resource size exceeds 1MB - consider optimization');
      }
      
      if (comprehensiveMetrics.resources.totalRequests > 50) {
        performanceReport.recommendations.push('High number of resource requests - consider bundling or lazy loading');
      }
      
      if (comprehensiveMetrics.navigation.serverResponse > 1000) {
        performanceReport.recommendations.push('Server response time exceeds 1 second - optimize backend performance');
      }
      
      console.log('📊 Comprehensive Performance Report:');
      console.log(`   DNS Lookup: ${Math.round(comprehensiveMetrics.navigation.dnsLookup)}ms`);
      console.log(`   TCP Connection: ${Math.round(comprehensiveMetrics.navigation.tcpConnection)}ms`);
      console.log(`   Server Response: ${Math.round(comprehensiveMetrics.navigation.serverResponse)}ms`);
      console.log(`   DOM Processing: ${Math.round(comprehensiveMetrics.navigation.domProcessing)}ms`);
      console.log(`   Total Load Time: ${Math.round(comprehensiveMetrics.navigation.totalLoadTime)}ms`);
      console.log(`   Total Requests: ${comprehensiveMetrics.resources.totalRequests}`);
      console.log(`   Total Transfer: ${Math.round(comprehensiveMetrics.resources.totalTransferSize / 1024)}KB`);
      console.log(`   Avg Resource Time: ${Math.round(comprehensiveMetrics.resources.averageResourceTime)}ms`);
      
      if (performanceReport.recommendations.length > 0) {
        console.log('⚠️  Performance Recommendations:');
        performanceReport.recommendations.forEach((rec, index) => {
          console.log(`   ${index + 1}. ${rec}`);
        });
      } else {
        console.log('✅ All performance metrics within acceptable ranges');
      }
      
      // Save performance report screenshot
      await page.screenshot({ 
        path: 'test-results/screenshots/performance-report.png',
        fullPage: true 
      });
      
      console.log('✅ Performance monitoring report generated');
    });
  });
});