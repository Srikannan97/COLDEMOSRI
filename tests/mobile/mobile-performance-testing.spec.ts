/**
 * Mobile Performance Testing Suite
 * Tests mobile-specific performance metrics, touch responsiveness, and optimization
 */

import { test, expect, Page, CDPSession } from '@playwright/test';
import { allDevices, networkConditions, performanceBudgets } from './mobile-device-config';

// Mobile performance utilities
class MobilePerformanceUtils {
  private cdpSession: CDPSession | null = null;
  private metrics: any[] = [];

  constructor(private page: Page) {}

  async initializePerformanceMonitoring() {
    this.cdpSession = await this.page.context().newCDPSession(this.page);
    await this.cdpSession.send('Performance.enable');
    await this.cdpSession.send('Runtime.enable');
  }

  async startPerformanceTrace() {
    if (this.cdpSession) {
      await this.cdpSession.send('Tracing.start', {
        traceConfig: {
          includedCategories: ['devtools.timeline', 'v8.execute', 'blink.user_timing', 'loading']
        }
      });
    }
  }

  async stopPerformanceTrace() {
    if (this.cdpSession) {
      const trace = await this.cdpSession.send('Tracing.end');
      return trace;
    }
  }

  async measureTouchResponsiveness(selector: string, iterations: number = 10) {
    const touchTimes: number[] = [];
    
    for (let i = 0; i < iterations; i++) {
      const startTime = performance.now();
      
      await this.page.locator(selector).tap({ timeout: 5000 });
      await this.page.waitForTimeout(50);
      
      const endTime = performance.now();
      touchTimes.push(endTime - startTime);
    }
    
    return {
      average: touchTimes.reduce((a, b) => a + b) / touchTimes.length,
      min: Math.min(...touchTimes),
      max: Math.max(...touchTimes),
      p95: this.calculatePercentile(touchTimes, 95),
      samples: touchTimes
    };
  }

  async measureScrollPerformance(scrollDistance: number = 1000, duration: number = 2000) {
    const startTime = performance.now();
    let frameCount = 0;
    let totalJank = 0;
    let lastFrameTime = startTime;
    
    // Start frame counting
    const frameCounter = setInterval(() => {
      const currentTime = performance.now();
      const frameTime = currentTime - lastFrameTime;
      
      if (frameTime > 16.67) { // 60fps target
        totalJank += frameTime - 16.67;
      }
      
      frameCount++;
      lastFrameTime = currentTime;
    }, 0);
    
    // Perform scroll
    await this.page.mouse.wheel(0, scrollDistance, { timeout: duration });
    await this.page.waitForTimeout(duration);
    
    clearInterval(frameCounter);
    const endTime = performance.now();
    
    const actualDuration = endTime - startTime;
    const fps = frameCount / (actualDuration / 1000);
    
    return {
      fps,
      jankTime: totalJank,
      smoothness: Math.max(0, (fps - 30) / 30), // 0-1 scale, 1 = perfect 60fps
      totalFrames: frameCount,
      duration: actualDuration
    };
  }

  async measureBatteryImpact() {
    // Simulate CPU-intensive task and measure impact
    const startTime = performance.now();
    
    await this.page.evaluate(() => {
      // Simulate heavy computation
      let result = 0;
      for (let i = 0; i < 100000; i++) {
        result += Math.random() * Math.sin(i);
      }
      return result;
    });
    
    const endTime = performance.now();
    const cpuTime = endTime - startTime;
    
    // Check memory usage
    const memoryInfo = await this.page.evaluate(() => {
      return (performance as any).memory ? {
        usedJSHeapSize: (performance as any).memory.usedJSHeapSize,
        totalJSHeapSize: (performance as any).memory.totalJSHeapSize,
        jsHeapSizeLimit: (performance as any).memory.jsHeapSizeLimit
      } : null;
    });
    
    return {
      cpuTime,
      memoryUsage: memoryInfo,
      batteryEfficiencyScore: Math.max(0, 100 - (cpuTime / 10)) // Simple efficiency score
    };
  }

  async getWebVitals() {
    return await this.page.evaluate(() => {
      return new Promise((resolve) => {
        const vitals: any = {};
        
        // Largest Contentful Paint
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          vitals.lcp = lastEntry.startTime;
        }).observe({ entryTypes: ['largest-contentful-paint'] });
        
        // First Input Delay
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            vitals.fid = entry.processingStart - entry.startTime;
          });
        }).observe({ entryTypes: ['first-input'] });
        
        // Cumulative Layout Shift
        let clsValue = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as any) {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
            }
          }
          vitals.cls = clsValue;
        }).observe({ entryTypes: ['layout-shift'] });
        
        // First Contentful Paint
        const fcpEntry = performance.getEntriesByType('paint')
          .find(entry => entry.name === 'first-contentful-paint');
        if (fcpEntry) {
          vitals.fcp = fcpEntry.startTime;
        }
        
        setTimeout(() => resolve(vitals), 2000);
      });
    });
  }

  private calculatePercentile(values: number[], percentile: number): number {
    const sorted = values.sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[index];
  }
}

test.describe('Mobile Performance Testing', () => {
  let perfUtils: MobilePerformanceUtils;

  test.beforeEach(async ({ page }) => {
    perfUtils = new MobilePerformanceUtils(page);
    await perfUtils.initializePerformanceMonitoring();
  });

  test.describe('Touch Responsiveness Testing', () => {
    Object.entries(allDevices).forEach(([deviceName, device]) => {
      test(`${deviceName} - Touch response time`, async ({ page }) => {
        await page.setViewportSize(device.viewport);
        await page.goto('/dashboard');
        
        // Test touch responsiveness on various elements
        const testElements = [
          '[data-testid="nav-dashboard"]',
          '[data-testid="compatibility-card"]',
          '[data-testid="spiritual-analysis-button"]'
        ];
        
        for (const selector of testElements) {
          const element = page.locator(selector);
          if (await element.isVisible()) {
            const touchMetrics = await perfUtils.measureTouchResponsiveness(selector, 5);
            
            // Touch should respond within 100ms for good UX
            expect(touchMetrics.average).toBeLessThan(100);
            expect(touchMetrics.p95).toBeLessThan(150);
            
            console.log(`${deviceName} - ${selector}: ${touchMetrics.average.toFixed(2)}ms avg`);
          }
        }
      });
    });

    test('Touch responsiveness under load', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S22'];
      await page.setViewportSize(device.viewport);
      await page.goto('/community');
      
      // Create background load
      await page.evaluate(() => {
        const interval = setInterval(() => {
          for (let i = 0; i < 1000; i++) {
            Math.random() * Math.sin(i);
          }
        }, 10);
        
        // Store interval ID for cleanup
        (window as any).loadInterval = interval;
      });
      
      const button = page.locator('[data-testid="post-comment-button"]');
      if (await button.isVisible()) {
        const touchMetrics = await perfUtils.measureTouchResponsiveness('[data-testid="post-comment-button"]', 3);
        
        // Should maintain responsiveness even under load
        expect(touchMetrics.average).toBeLessThan(200);
      }
      
      // Cleanup
      await page.evaluate(() => {
        clearInterval((window as any).loadInterval);
      });
    });
  });

  test.describe('Scroll Performance Testing', () => {
    test('Smooth scrolling performance', async ({ page }) => {
      const device = allDevices['iPhone 14 Pro'];
      await page.setViewportSize(device.viewport);
      await page.goto('/community');
      
      // Wait for content to load
      await page.waitForSelector('[data-testid="community-feed"]', { timeout: 10000 });
      
      const scrollMetrics = await perfUtils.measureScrollPerformance(2000, 3000);
      
      // Should maintain good frame rate
      expect(scrollMetrics.fps).toBeGreaterThan(30);
      expect(scrollMetrics.smoothness).toBeGreaterThan(0.5);
      expect(scrollMetrics.jankTime).toBeLessThan(100);
      
      console.log(`Scroll performance - FPS: ${scrollMetrics.fps.toFixed(1)}, Smoothness: ${scrollMetrics.smoothness.toFixed(2)}`);
    });

    test('Scroll performance with images', async ({ page }) => {
      const device = allDevices['Pixel 7 Pro'];
      await page.setViewportSize(device.viewport);
      await page.goto('/spiritual-analysis');
      
      // Wait for images to start loading
      await page.waitForTimeout(2000);
      
      const scrollMetrics = await perfUtils.measureScrollPerformance(1500, 2000);
      
      // Image loading should not significantly impact scroll performance
      expect(scrollMetrics.fps).toBeGreaterThan(25);
      expect(scrollMetrics.jankTime).toBeLessThan(200);
    });
  });

  test.describe('Core Web Vitals Testing', () => {
    test('First Contentful Paint (FCP)', async ({ page }) => {
      const device = allDevices['iPhone 12'];
      await page.setViewportSize(device.viewport);
      
      const startTime = performance.now();
      await page.goto('/dashboard');
      
      const vitals = await perfUtils.getWebVitals();
      
      if (vitals.fcp) {
        expect(vitals.fcp).toBeLessThan(performanceBudgets.firstContentfulPaint);
        console.log(`FCP: ${vitals.fcp.toFixed(2)}ms`);
      }
    });

    test('Largest Contentful Paint (LCP)', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S24 Ultra'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/spiritual-analysis');
      const vitals = await perfUtils.getWebVitals();
      
      if (vitals.lcp) {
        expect(vitals.lcp).toBeLessThan(performanceBudgets.largestContentfulPaint);
        console.log(`LCP: ${vitals.lcp.toFixed(2)}ms`);
      }
    });

    test('Cumulative Layout Shift (CLS)', async ({ page }) => {
      const device = allDevices['iPad Pro 11'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/compatibility-results');
      await page.waitForTimeout(3000); // Allow for any layout shifts
      
      const vitals = await perfUtils.getWebVitals();
      
      if (vitals.cls !== undefined) {
        expect(vitals.cls).toBeLessThan(performanceBudgets.cumulativeLayoutShift);
        console.log(`CLS: ${vitals.cls.toFixed(3)}`);
      }
    });

    test('First Input Delay (FID) simulation', async ({ page }) => {
      const device = allDevices['Pixel 6'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/messages');
      
      // Simulate first interaction
      const messageInput = page.locator('[data-testid="message-input"]');
      if (await messageInput.isVisible()) {
        const startTime = performance.now();
        await messageInput.tap();
        const tapTime = performance.now() - startTime;
        
        // Simulate processing delay
        await page.waitForTimeout(50);
        
        expect(tapTime).toBeLessThan(performanceBudgets.firstInputDelay);
        console.log(`Simulated FID: ${tapTime.toFixed(2)}ms`);
      }
    });
  });

  test.describe('Network Performance Testing', () => {
    Object.entries(networkConditions).forEach(([networkName, condition]) => {
      if (condition.name !== 'Offline') {
        test(`Performance on ${networkName}`, async ({ page, context }) => {
          const device = allDevices['iPhone 14 Pro'];
          await page.setViewportSize(device.viewport);
          
          // Simulate network conditions
          await context.route('**/*', async (route) => {
            await new Promise(resolve => setTimeout(resolve, condition.latency));
            return route.continue();
          });
          
          const startTime = performance.now();
          await page.goto('/dashboard');
          await page.waitForLoadState('networkidle', { timeout: 30000 });
          const loadTime = performance.now() - startTime;
          
          // Adjust expectations based on network speed
          const expectedLoadTime = networkName === 'Slow 3G' ? 15000 : 
                                  networkName === 'Fast 3G' ? 8000 : 5000;
          
          expect(loadTime).toBeLessThan(expectedLoadTime);
          console.log(`${networkName} load time: ${loadTime.toFixed(2)}ms`);
        });
      }
    });

    test('Offline performance and caching', async ({ page, context }) => {
      const device = allDevices['Samsung Galaxy S22'];
      await page.setViewportSize(device.viewport);
      
      // First visit - cache resources
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      
      // Simulate offline
      await context.setOffline(true);
      
      // Test offline behavior
      await page.goto('/dashboard');
      
      // Should show offline message or cached content
      const offlineIndicator = page.locator('[data-testid="offline-indicator"]');
      const cachedContent = page.locator('[data-testid="main-content"]');
      
      const isOfflineHandled = await offlineIndicator.isVisible() || await cachedContent.isVisible();
      expect(isOfflineHandled).toBe(true);
      
      // Restore online
      await context.setOffline(false);
    });
  });

  test.describe('Memory and Battery Performance', () => {
    test('Memory usage optimization', async ({ page }) => {
      const device = allDevices['iPhone SE']; // Lower-end device
      await page.setViewportSize(device.viewport);
      
      await page.goto('/');
      
      const initialMemory = await page.evaluate(() => {
        return (performance as any).memory ? {
          used: (performance as any).memory.usedJSHeapSize,
          total: (performance as any).memory.totalJSHeapSize
        } : null;
      });
      
      // Navigate through several pages
      const routes = ['/dashboard', '/spiritual-analysis', '/compatibility-results', '/community'];
      
      for (const route of routes) {
        await page.goto(route);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(1000);
      }
      
      const finalMemory = await page.evaluate(() => {
        return (performance as any).memory ? {
          used: (performance as any).memory.usedJSHeapSize,
          total: (performance as any).memory.totalJSHeapSize
        } : null;
      });
      
      if (initialMemory && finalMemory) {
        const memoryGrowth = finalMemory.used - initialMemory.used;
        const growthMB = memoryGrowth / (1024 * 1024);
        
        // Memory growth should be reasonable
        expect(growthMB).toBeLessThan(20); // Less than 20MB growth
        console.log(`Memory growth: ${growthMB.toFixed(2)}MB`);
      }
    });

    test('Battery efficiency simulation', async ({ page }) => {
      const device = allDevices['Pixel 7 Pro'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/spiritual-analysis');
      
      const batteryMetrics = await perfUtils.measureBatteryImpact();
      
      // Should be CPU efficient
      expect(batteryMetrics.cpuTime).toBeLessThan(100);
      expect(batteryMetrics.batteryEfficiencyScore).toBeGreaterThan(80);
      
      console.log(`Battery efficiency score: ${batteryMetrics.batteryEfficiencyScore.toFixed(1)}`);
    });
  });

  test.describe('Animation and Transition Performance', () => {
    test('CSS animation performance', async ({ page }) => {
      const device = allDevices['iPhone 12'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/dashboard');
      
      // Trigger animations
      const animatedElements = page.locator('[data-testid*="card"], [data-testid*="button"]');
      const count = await animatedElements.count();
      
      if (count > 0) {
        const element = animatedElements.first();
        
        // Measure animation performance
        const startTime = performance.now();
        await element.hover();
        await page.waitForTimeout(500);
        const animationTime = performance.now() - startTime;
        
        // Animations should be smooth and fast
        expect(animationTime).toBeLessThan(1000);
        
        // Check for hardware acceleration
        const transform = await element.evaluate(el => 
          window.getComputedStyle(el).transform
        );
        
        // Should use hardware-accelerated transforms
        expect(transform).not.toBe('none');
      }
    });

    test('Page transition performance', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S24 Ultra'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/dashboard');
      
      const routes = ['/spiritual-analysis', '/compatibility-results', '/messages'];
      
      for (const route of routes) {
        const startTime = performance.now();
        await page.goto(route);
        await page.waitForLoadState('domcontentloaded');
        const transitionTime = performance.now() - startTime;
        
        // Page transitions should be fast
        expect(transitionTime).toBeLessThan(2000);
        console.log(`Transition to ${route}: ${transitionTime.toFixed(2)}ms`);
      }
    });
  });
});