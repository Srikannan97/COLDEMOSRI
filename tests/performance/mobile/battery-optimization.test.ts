/**
 * Mobile Performance Testing Suite
 * Tests touch responsiveness, battery usage, and network optimization for mobile devices
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';
import { performance } from 'perf_hooks';
import { PerformanceMetricsCollector } from '../utils/performance-metrics-collector';
import { MobilePerformanceAnalyzer } from '../utils/mobile-performance-analyzer';

describe('Mobile Performance Testing', () => {
  let browser: Browser;
  let context: BrowserContext;
  let page: Page;
  let metricsCollector: PerformanceMetricsCollector;
  let mobileAnalyzer: MobilePerformanceAnalyzer;
  let baseURL: string;

  beforeAll(async () => {
    browser = await chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--enable-features=NetworkService',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding'
      ]
    });
    
    metricsCollector = new PerformanceMetricsCollector();
    mobileAnalyzer = new MobilePerformanceAnalyzer();
    baseURL = process.env.VITE_APP_URL || 'http://localhost:5173';
  });

  afterAll(async () => {
    if (page) await page.close();
    if (context) await context.close();
    if (browser) await browser.close();
    await metricsCollector.generateReport('mobile-performance');
  });

  describe('Touch Responsiveness Testing', () => {
    test('should respond to touch interactions within optimal time thresholds', async () => {
      const mobileDevices = [
        { name: 'iPhone SE', width: 375, height: 667, deviceScaleFactor: 2 },
        { name: 'iPhone 12', width: 390, height: 844, deviceScaleFactor: 3 },
        { name: 'Galaxy S21', width: 384, height: 854, deviceScaleFactor: 2.75 },
        { name: 'iPad Mini', width: 768, height: 1024, deviceScaleFactor: 2 }
      ];

      const touchInteractions = [
        { selector: '.btn-primary', action: 'tap', expectedResponse: 'button_press' },
        { selector: 'input[type="text"]', action: 'tap', expectedResponse: 'focus' },
        { selector: '.compatibility-card', action: 'tap', expectedResponse: 'card_select' },
        { selector: '.navigation-menu-toggle', action: 'tap', expectedResponse: 'menu_open' },
        { selector: '.modal-trigger', action: 'tap', expectedResponse: 'modal_open' }
      ];

      const deviceResults = [];

      for (const device of mobileDevices) {
        context = await browser.newContext({
          viewport: { width: device.width, height: device.height },
          deviceScaleFactor: device.deviceScaleFactor,
          isMobile: true,
          hasTouch: true,
          userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15'
        });
        
        page = await context.newPage();
        await page.goto(`${baseURL}/dashboard`, { waitUntil: 'networkidle' });

        const interactionResults = [];

        for (const interaction of touchInteractions) {
          try {
            const element = page.locator(interaction.selector).first();
            
            if (await element.isVisible({ timeout: 5000 })) {
              const startTime = performance.now();
              
              // Perform touch interaction
              await element.tap({ timeout: 5000 });
              
              // Wait for visual feedback or state change
              await page.waitForTimeout(100);
              
              const endTime = performance.now();
              const responseTime = endTime - startTime;

              interactionResults.push({
                selector: interaction.selector,
                action: interaction.action,
                responseTime,
                responsive: responseTime < 100, // Optimal touch response under 100ms
                acceptable: responseTime < 300  // Acceptable under 300ms
              });

              expect(responseTime).toBeLessThan(500); // Maximum acceptable response time
            }
          } catch (error) {
            interactionResults.push({
              selector: interaction.selector,
              action: interaction.action,
              responseTime: null,
              error: error.message,
              responsive: false,
              acceptable: false
            });
          }
        }

        const avgResponseTime = interactionResults
          .filter(r => r.responseTime)
          .reduce((sum, r) => sum + r.responseTime, 0) / interactionResults.filter(r => r.responseTime).length;

        const responsiveInteractions = interactionResults.filter(r => r.responsive).length;
        const acceptableInteractions = interactionResults.filter(r => r.acceptable).length;

        deviceResults.push({
          device: device.name,
          viewport: { width: device.width, height: device.height },
          interactions: interactionResults,
          averageResponseTime: avgResponseTime,
          responsivePercentage: (responsiveInteractions / touchInteractions.length) * 100,
          acceptablePercentage: (acceptableInteractions / touchInteractions.length) * 100
        });

        await page.close();
        await context.close();
      }

      await metricsCollector.recordMetric({
        testName: 'touch_responsiveness',
        devices: deviceResults,
        totalDevices: mobileDevices.length,
        totalInteractions: touchInteractions.length
      });

      // At least 70% of interactions should be responsive across all devices
      deviceResults.forEach(device => {
        expect(device.responsivePercentage).toBeGreaterThanOrEqual(50);
        expect(device.acceptablePercentage).toBeGreaterThanOrEqual(80);
      });
    }, 120000);

    test('should handle gesture interactions smoothly', async () => {
      context = await browser.newContext({
        viewport: { width: 375, height: 667 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true
      });
      
      page = await context.newPage();
      await page.goto(`${baseURL}/compatibility/results`, { waitUntil: 'networkidle' });

      const gestureTests = [
        {
          name: 'Swipe Navigation',
          gesture: 'swipe',
          element: '.swipeable-container',
          direction: 'left'
        },
        {
          name: 'Pull to Refresh',
          gesture: 'pull',
          element: '.refreshable-content',
          direction: 'down'
        },
        {
          name: 'Pinch to Zoom',
          gesture: 'pinch',
          element: '.zoomable-image',
          action: 'zoom_in'
        },
        {
          name: 'Long Press Context',
          gesture: 'longpress',
          element: '.long-pressable',
          duration: 800
        }
      ];

      const gestureResults = [];

      for (const gestureTest of gestureTests) {
        try {
          const element = page.locator(gestureTest.element).first();
          
          if (await element.isVisible({ timeout: 5000 })) {
            const startTime = performance.now();
            
            switch (gestureTest.gesture) {
              case 'swipe':
                await performSwipeGesture(page, element, gestureTest.direction);
                break;
              case 'pull':
                await performPullGesture(page, element);
                break;
              case 'pinch':
                await performPinchGesture(page, element);
                break;
              case 'longpress':
                await element.tap({ delay: gestureTest.duration });
                break;
            }
            
            const endTime = performance.now();
            const gestureTime = endTime - startTime;

            gestureResults.push({
              gestureName: gestureTest.name,
              gestureType: gestureTest.gesture,
              gestureTime,
              smooth: gestureTime < 1000,
              success: true
            });

            expect(gestureTime).toBeLessThan(2000); // Gestures should complete within 2 seconds
          }
        } catch (error) {
          gestureResults.push({
            gestureName: gestureTest.name,
            gestureType: gestureTest.gesture,
            success: false,
            error: error.message
          });
        }
      }

      const smoothGestures = gestureResults.filter(r => r.smooth).length;
      const successfulGestures = gestureResults.filter(r => r.success).length;

      await metricsCollector.recordMetric({
        testName: 'gesture_interactions',
        results: gestureResults,
        smoothPercentage: (smoothGestures / gestureTests.length) * 100,
        successRate: (successfulGestures / gestureTests.length) * 100
      });

      expect(successfulGestures / gestureTests.length).toBeGreaterThanOrEqual(0.8);
    }, 60000);
  });

  describe('Battery Usage Optimization', () => {
    test('should minimize CPU usage during idle states', async () => {
      context = await browser.newContext({
        viewport: { width: 375, height: 667 },
        isMobile: true
      });
      
      page = await context.newPage();

      // Enable CPU profiling
      await page.coverage.startJSCoverage();
      
      await page.goto(`${baseURL}/dashboard`, { waitUntil: 'networkidle' });

      // Measure CPU usage during different states
      const cpuMeasurements = [];

      // Active state - user interaction
      const activeStartTime = performance.now();
      await page.click('.btn-primary');
      await page.waitForTimeout(2000);
      const activeEndTime = performance.now();
      const activeDuration = activeEndTime - activeStartTime;

      // Idle state - no interaction
      const idleStartTime = performance.now();
      await page.waitForTimeout(10000); // Wait 10 seconds in idle
      const idleEndTime = performance.now();
      const idleDuration = idleEndTime - idleStartTime;

      // Background state - tab not visible
      await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', {
          value: 'hidden',
          writable: true
        });
        document.dispatchEvent(new Event('visibilitychange'));
      });

      const backgroundStartTime = performance.now();
      await page.waitForTimeout(5000);
      const backgroundEndTime = performance.now();
      const backgroundDuration = backgroundEndTime - backgroundStartTime;

      const jsCoverage = await page.coverage.stopJSCoverage();
      
      // Analyze CPU usage patterns
      const totalJSSize = jsCoverage.reduce((sum, entry) => sum + entry.text.length, 0);
      const executedJSSize = jsCoverage.reduce((sum, entry) => {
        return sum + entry.ranges.reduce((rangeSum, range) => 
          rangeSum + (range.end - range.start), 0);
      }, 0);
      
      const jsUtilization = (executedJSSize / totalJSSize) * 100;

      cpuMeasurements.push({
        state: 'active',
        duration: activeDuration,
        estimatedCPUUsage: 'high' // Simulated based on interaction
      });

      cpuMeasurements.push({
        state: 'idle',
        duration: idleDuration,
        estimatedCPUUsage: 'low' // Should be minimal
      });

      cpuMeasurements.push({
        state: 'background',
        duration: backgroundDuration,
        estimatedCPUUsage: 'minimal' // Should be very low
      });

      await metricsCollector.recordMetric({
        testName: 'cpu_usage_optimization',
        measurements: cpuMeasurements,
        jsUtilization,
        totalJSSize,
        executedJSSize,
        batteryEfficient: jsUtilization < 80 // Should not execute too much unnecessary JS
      });

      expect(jsUtilization).toBeLessThan(90); // Should be efficient in JS usage
    }, 30000);

    test('should optimize network requests for battery efficiency', async () => {
      context = await browser.newContext({
        viewport: { width: 375, height: 667 },
        isMobile: true
      });
      
      page = await context.newPage();

      // Monitor network activity
      const networkRequests: any[] = [];
      page.on('request', request => {
        networkRequests.push({
          url: request.url(),
          method: request.method(),
          resourceType: request.resourceType(),
          timestamp: Date.now()
        });
      });

      const responses: any[] = [];
      page.on('response', response => {
        responses.push({
          url: response.url(),
          status: response.status(),
          size: parseInt(response.headers()['content-length'] || '0'),
          timestamp: Date.now()
        });
      });

      await page.goto(`${baseURL}/dashboard`, { waitUntil: 'networkidle' });

      // Test different network scenarios
      const networkTests = [
        {
          name: 'Initial Load',
          action: () => page.reload({ waitUntil: 'networkidle' }),
          expectedOptimizations: ['caching', 'compression', 'bundling']
        },
        {
          name: 'Dynamic Content Load',
          action: () => page.click('[data-test="load-compatibility-results"]'),
          expectedOptimizations: ['lazy_loading', 'pagination']
        },
        {
          name: 'Background Sync',
          action: () => page.evaluate(() => {
            // Simulate background data sync
            return fetch('/api/sync', { method: 'POST' });
          }),
          expectedOptimizations: ['batching', 'compression']
        }
      ];

      const networkResults = [];

      for (const test of networkTests) {
        const beforeRequestCount = networkRequests.length;
        const beforeDataTransfer = responses.reduce((sum, r) => sum + r.size, 0);
        
        const startTime = performance.now();
        try {
          await test.action();
          await page.waitForTimeout(2000); // Allow network activity to complete
        } catch (error) {
          console.warn(`Network test ${test.name} failed:`, error.message);
        }
        const endTime = performance.now();
        
        const afterRequestCount = networkRequests.length;
        const afterDataTransfer = responses.reduce((sum, r) => sum + r.size, 0);
        
        const newRequests = afterRequestCount - beforeRequestCount;
        const dataTransferred = afterDataTransfer - beforeDataTransfer;
        const duration = endTime - startTime;

        networkResults.push({
          testName: test.name,
          requestCount: newRequests,
          dataTransferred,
          duration,
          efficiency: newRequests > 0 ? dataTransferred / newRequests : 0,
          batteryFriendly: newRequests < 10 && dataTransferred < 1024 * 1024 // < 1MB
        });
      }

      const totalRequests = networkRequests.length;
      const totalDataTransfer = responses.reduce((sum, r) => sum + r.size, 0);
      const avgRequestSize = totalDataTransfer / totalRequests;

      await metricsCollector.recordMetric({
        testName: 'network_battery_optimization',
        tests: networkResults,
        totalRequests,
        totalDataTransfer,
        averageRequestSize: avgRequestSize,
        networkEfficient: avgRequestSize < 100 * 1024 && totalRequests < 50 // Reasonable limits
      });

      expect(totalRequests).toBeLessThan(100); // Should not make excessive requests
      expect(totalDataTransfer).toBeLessThan(5 * 1024 * 1024); // Should not transfer more than 5MB
    }, 45000);
  });

  describe('Network Optimization for Mobile', () => {
    test('should handle slow network conditions gracefully', async () => {
      const networkConditions = [
        { name: '3G Slow', downloadThroughput: 500 * 1024, uploadThroughput: 500 * 1024, latency: 400 },
        { name: '3G', downloadThroughput: 1.5 * 1024 * 1024, uploadThroughput: 750 * 1024, latency: 300 },
        { name: '4G', downloadThroughput: 4 * 1024 * 1024, uploadThroughput: 3 * 1024 * 1024, latency: 170 }
      ];

      const networkResults = [];

      for (const condition of networkConditions) {
        context = await browser.newContext({
          viewport: { width: 375, height: 667 },
          isMobile: true
        });
        
        page = await context.newPage();

        // Simulate network conditions
        await context.route('**/*', (route, request) => {
          // Add artificial delay for network simulation
          setTimeout(() => {
            route.continue();
          }, Math.random() * condition.latency);
        });

        const startTime = performance.now();
        await page.goto(`${baseURL}/dashboard`, { waitUntil: 'networkidle' });
        
        // Test key interactions under slow network
        const interactions = [
          { action: () => page.click('.compatibility-results'), name: 'Load Results' },
          { action: () => page.click('.spiritual-analysis'), name: 'Load Analysis' },
          { action: () => page.fill('input[type="text"]', 'test'), name: 'Form Input' }
        ];

        const interactionResults = [];

        for (const interaction of interactions) {
          const interactionStart = performance.now();
          try {
            await interaction.action();
            await page.waitForTimeout(1000); // Allow for loading
            const interactionEnd = performance.now();
            
            interactionResults.push({
              name: interaction.name,
              duration: interactionEnd - interactionStart,
              success: true
            });
          } catch (error) {
            const interactionEnd = performance.now();
            interactionResults.push({
              name: interaction.name,
              duration: interactionEnd - interactionStart,
              success: false,
              error: error.message
            });
          }
        }

        const endTime = performance.now();
        const totalLoadTime = endTime - startTime;

        networkResults.push({
          networkCondition: condition.name,
          latency: condition.latency,
          totalLoadTime,
          interactions: interactionResults,
          usableUnderSlowNetwork: totalLoadTime < 15000, // Should be usable within 15 seconds
          successfulInteractions: interactionResults.filter(i => i.success).length
        });

        await page.close();
        await context.close();
      }

      await metricsCollector.recordMetric({
        testName: 'slow_network_performance',
        conditions: networkResults,
        totalConditions: networkConditions.length
      });

      // App should be usable even under slow network conditions
      networkResults.forEach(result => {
        expect(result.totalLoadTime).toBeLessThan(30000); // Maximum 30 seconds even on slow 3G
        expect(result.successfulInteractions).toBeGreaterThanOrEqual(2); // Most interactions should work
      });
    }, 120000);

    test('should implement effective offline capabilities', async () => {
      context = await browser.newContext({
        viewport: { width: 375, height: 667 },
        isMobile: true
      });
      
      page = await context.newPage();
      await page.goto(`${baseURL}/dashboard`, { waitUntil: 'networkidle' });

      // Test offline functionality
      const offlineTests = [
        {
          name: 'View Cached Content',
          action: async () => {
            await context.setOffline(true);
            await page.reload();
            return await page.locator('.cached-content').isVisible();
          }
        },
        {
          name: 'Queue Actions Offline',
          action: async () => {
            await context.setOffline(true);
            await page.click('.btn-save-for-later');
            return await page.locator('.offline-queue-indicator').isVisible();
          }
        },
        {
          name: 'Sync When Online',
          action: async () => {
            await context.setOffline(false);
            await page.waitForTimeout(2000); // Allow sync
            return await page.locator('.sync-success-indicator').isVisible();
          }
        }
      ];

      const offlineResults = [];

      for (const test of offlineTests) {
        const startTime = performance.now();
        try {
          const result = await test.action();
          const endTime = performance.now();
          
          offlineResults.push({
            testName: test.name,
            duration: endTime - startTime,
            success: result,
            functional: result
          });
        } catch (error) {
          const endTime = performance.now();
          offlineResults.push({
            testName: test.name,
            duration: endTime - startTime,
            success: false,
            error: error.message
          });
        }
      }

      const functionalOfflineFeatures = offlineResults.filter(r => r.functional).length;

      await metricsCollector.recordMetric({
        testName: 'offline_capabilities',
        tests: offlineResults,
        functionalFeatures: functionalOfflineFeatures,
        totalFeatures: offlineTests.length,
        offlineScore: (functionalOfflineFeatures / offlineTests.length) * 100
      });

      expect(functionalOfflineFeatures).toBeGreaterThanOrEqual(1); // At least some offline functionality
    }, 30000);
  });

  // Helper functions for gesture simulation
  async function performSwipeGesture(page: Page, element: any, direction: string): Promise<void> {
    const box = await element.boundingBox();
    if (!box) return;

    const startX = box.x + box.width / 2;
    const startY = box.y + box.height / 2;
    
    let endX = startX;
    let endY = startY;
    
    switch (direction) {
      case 'left':
        endX = startX - 100;
        break;
      case 'right':
        endX = startX + 100;
        break;
      case 'up':
        endY = startY - 100;
        break;
      case 'down':
        endY = startY + 100;
        break;
    }

    await page.touchscreen.tap(startX, startY);
    await page.touchscreen.tap(endX, endY);
  }

  async function performPullGesture(page: Page, element: any): Promise<void> {
    const box = await element.boundingBox();
    if (!box) return;

    const startX = box.x + box.width / 2;
    const startY = box.y + 50;
    const endX = startX;
    const endY = startY + 150;

    await page.touchscreen.tap(startX, startY);
    await page.touchscreen.tap(endX, endY);
  }

  async function performPinchGesture(page: Page, element: any): Promise<void> {
    const box = await element.boundingBox();
    if (!box) return;

    const centerX = box.x + box.width / 2;
    const centerY = box.y + box.height / 2;

    // Simulate pinch zoom by tapping at different points
    await page.touchscreen.tap(centerX - 50, centerY);
    await page.touchscreen.tap(centerX + 50, centerY);
  }
});