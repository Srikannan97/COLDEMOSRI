/**
 * Battery Optimization and Performance Validation Testing Suite
 * Tests mobile battery usage, performance optimization, and resource efficiency
 */

import { test, expect, Page, CDPSession } from '@playwright/test';
import { allDevices, performanceBudgets } from './mobile-device-config';

// Battery and performance optimization utilities
class BatteryOptimizationUtils {
  private cdpSession: CDPSession | null = null;
  private performanceObserver: any = null;

  constructor(private page: Page) {}

  async initializePerformanceMonitoring() {
    this.cdpSession = await this.page.context().newCDPSession(this.page);
    await this.cdpSession.send('Performance.enable');
    await this.cdpSession.send('Runtime.enable');
    await this.cdpSession.send('Profiler.enable');
  }

  async measureCPUUsage(duration: number = 5000) {
    if (!this.cdpSession) await this.initializePerformanceMonitoring();
    
    const startTime = performance.now();
    const startMetrics = await this.cdpSession!.send('Performance.getMetrics');
    
    // Perform CPU-intensive task
    await this.page.evaluate((testDuration) => {
      return new Promise<number>(resolve => {
        const start = performance.now();
        let iterations = 0;
        
        function heavyTask() {
          const now = performance.now();
          if (now - start < testDuration) {
            // Simulate computation
            for (let i = 0; i < 10000; i++) {
              Math.random() * Math.sin(i) * Math.cos(i);
            }
            iterations++;
            requestAnimationFrame(heavyTask);
          } else {
            resolve(iterations);
          }
        }
        
        heavyTask();
      });
    }, duration);
    
    const endTime = performance.now();
    const endMetrics = await this.cdpSession!.send('Performance.getMetrics');
    
    const cpuTime = endTime - startTime;
    
    return {
      duration: cpuTime,
      startMetrics: startMetrics.metrics,
      endMetrics: endMetrics.metrics,
      efficiency: duration / cpuTime // Efficiency ratio
    };
  }

  async measureMemoryUsage() {
    return await this.page.evaluate(() => {
      const memoryInfo = (performance as any).memory;
      
      if (memoryInfo) {
        return {
          usedJSHeapSize: memoryInfo.usedJSHeapSize,
          totalJSHeapSize: memoryInfo.totalJSHeapSize,
          jsHeapSizeLimit: memoryInfo.jsHeapSizeLimit,
          usedPercentage: (memoryInfo.usedJSHeapSize / memoryInfo.jsHeapSizeLimit) * 100
        };
      }
      
      return null;
    });
  }

  async measureNetworkEfficiency() {
    const networkMetrics = await this.page.evaluate(() => {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      
      let totalSize = 0;
      let cachedResources = 0;
      let compressedResources = 0;
      
      const resourceTypes = {
        images: 0,
        scripts: 0,
        stylesheets: 0,
        fonts: 0,
        other: 0
      };
      
      resources.forEach(resource => {
        totalSize += resource.transferSize || 0;
        
        if (resource.transferSize === 0 && resource.decodedBodySize > 0) {
          cachedResources++;
        }
        
        // Check for compression
        if (resource.encodedBodySize && resource.decodedBodySize) {
          if (resource.encodedBodySize < resource.decodedBodySize) {
            compressedResources++;
          }
        }
        
        // Categorize resources
        const url = resource.name.toLowerCase();
        if (url.includes('.jpg') || url.includes('.png') || url.includes('.webp') || url.includes('.gif')) {
          resourceTypes.images++;
        } else if (url.includes('.js')) {
          resourceTypes.scripts++;
        } else if (url.includes('.css')) {
          resourceTypes.stylesheets++;
        } else if (url.includes('.woff') || url.includes('.ttf')) {
          resourceTypes.fonts++;
        } else {
          resourceTypes.other++;
        }
      });
      
      return {
        totalResources: resources.length,
        totalSize,
        cachedResources,
        compressedResources,
        cacheEfficiency: resources.length > 0 ? cachedResources / resources.length : 0,
        compressionRatio: resources.length > 0 ? compressedResources / resources.length : 0,
        resourceTypes,
        averageResourceSize: resources.length > 0 ? totalSize / resources.length : 0
      };
    });
    
    return networkMetrics;
  }

  async measureScrollPerformance() {
    const scrollMetrics = await this.page.evaluate(() => {
      return new Promise<any>(resolve => {
        let frameCount = 0;
        let droppedFrames = 0;
        const startTime = performance.now();
        let lastFrameTime = startTime;
        
        function measureFrame() {
          const currentTime = performance.now();
          const frameDuration = currentTime - lastFrameTime;
          
          frameCount++;
          
          // Frame dropped if over 16.67ms (60fps)
          if (frameDuration > 16.67) {
            droppedFrames++;
          }
          
          lastFrameTime = currentTime;
          
          if (currentTime - startTime < 2000) { // Measure for 2 seconds
            requestAnimationFrame(measureFrame);
          } else {
            const fps = frameCount / ((currentTime - startTime) / 1000);
            const smoothness = 1 - (droppedFrames / frameCount);
            
            resolve({
              fps,
              frameCount,
              droppedFrames,
              smoothness,
              averageFrameTime: (currentTime - startTime) / frameCount
            });
          }
        }
        
        // Start scrolling and measuring
        window.scrollTo(0, 0);
        requestAnimationFrame(measureFrame);
        
        // Simulate scroll during measurement
        let scrollPosition = 0;
        const scrollInterval = setInterval(() => {
          scrollPosition += 50;
          window.scrollTo(0, scrollPosition);
          
          if (performance.now() - startTime >= 2000) {
            clearInterval(scrollInterval);
          }
        }, 50);
      });
    });
    
    return scrollMetrics;
  }

  async measureAnimationPerformance() {
    return await this.page.evaluate(() => {
      return new Promise<any>(resolve => {
        const animatedElements = document.querySelectorAll('[data-testid*="card"], .animate-*, [class*="transition"]');
        
        if (animatedElements.length === 0) {
          resolve({ hasAnimations: false });
          return;
        }
        
        let animationCount = 0;
        let gpuAccelerated = 0;
        
        animatedElements.forEach(element => {
          const computedStyle = window.getComputedStyle(element);
          const transform = computedStyle.transform;
          const willChange = computedStyle.willChange;
          
          animationCount++;
          
          // Check for GPU acceleration hints
          if (transform !== 'none' || willChange === 'transform' || willChange === 'auto') {
            gpuAccelerated++;
          }
        });
        
        resolve({
          hasAnimations: true,
          animationCount,
          gpuAccelerated,
          gpuAccelerationRatio: gpuAccelerated / animationCount
        });
      });
    });
  }

  async measureIdlePowerUsage() {
    const idleMetrics = await this.page.evaluate(() => {
      return new Promise<any>(resolve => {
        const startTime = performance.now();
        let idleCallbacks = 0;
        let busyTime = 0;
        
        function measureIdleness() {
          const currentTime = performance.now();
          
          requestIdleCallback((deadline) => {
            idleCallbacks++;
            busyTime += deadline.timeRemaining();
            
            if (currentTime - startTime < 5000) { // Measure for 5 seconds
              measureIdleness();
            } else {
              const totalTime = currentTime - startTime;
              const idleRatio = busyTime / totalTime;
              
              resolve({
                totalTime,
                idleCallbacks,
                busyTime,
                idleRatio,
                powerEfficiency: Math.max(0, idleRatio * 100) // Simple power efficiency score
              });
            }
          });
        }
        
        measureIdleness();
      });
    });
    
    return idleMetrics;
  }

  async measureResourceCleanup() {
    const initialMemory = await this.measureMemoryUsage();
    
    // Navigate through several pages to accumulate resources
    const routes = ['/dashboard', '/spiritual-analysis', '/compatibility-results', '/community'];
    
    for (const route of routes) {
      await this.page.goto(route);
      await this.page.waitForLoadState('networkidle');
      await this.page.waitForTimeout(1000);
    }
    
    const afterNavigationMemory = await this.measureMemoryUsage();
    
    // Trigger garbage collection if possible
    await this.page.evaluate(() => {
      if ((window as any).gc) {
        (window as any).gc();
      }
    });
    
    await this.page.waitForTimeout(2000);
    const finalMemory = await this.measureMemoryUsage();
    
    return {
      initial: initialMemory,
      afterNavigation: afterNavigationMemory,
      final: finalMemory,
      memoryGrowth: afterNavigationMemory && initialMemory ? 
        afterNavigationMemory.usedJSHeapSize - initialMemory.usedJSHeapSize : 0,
      cleanupEffectiveness: afterNavigationMemory && finalMemory ?
        (afterNavigationMemory.usedJSHeapSize - finalMemory.usedJSHeapSize) / afterNavigationMemory.usedJSHeapSize : 0
    };
  }
}

test.describe('Battery Optimization and Performance Validation', () => {
  let batteryUtils: BatteryOptimizationUtils;

  test.beforeEach(async ({ page }) => {
    batteryUtils = new BatteryOptimizationUtils(page);
  });

  test.describe('CPU Usage Optimization', () => {
    Object.entries(allDevices).slice(0, 3).forEach(([deviceName, device]) => {
      test(`${deviceName} - CPU usage efficiency`, async ({ page }) => {
        await page.setViewportSize(device.viewport);
        await page.goto('/dashboard');
        await page.waitForLoadState('networkidle');
        
        const cpuMetrics = await batteryUtils.measureCPUUsage(3000);
        
        // CPU usage should be efficient
        expect(cpuMetrics.efficiency).toBeGreaterThan(0.7); // At least 70% efficiency
        expect(cpuMetrics.duration).toBeLessThan(5000);
        
        console.log(`${deviceName} CPU efficiency:`, {
          efficiency: (cpuMetrics.efficiency * 100).toFixed(1) + '%',
          duration: cpuMetrics.duration.toFixed(0) + 'ms'
        });
      });
    });

    test('JavaScript execution efficiency', async ({ page }) => {
      const device = allDevices['iPhone 12'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/spiritual-analysis');
      await page.waitForLoadState('networkidle');
      
      // Measure JavaScript execution time
      const jsPerformance = await page.evaluate(() => {
        const startTime = performance.now();
        
        // Simulate typical application operations
        const operations = [
          () => Array.from({ length: 1000 }, (_, i) => i * Math.random()),
          () => JSON.stringify({ test: 'data'.repeat(100) }),
          () => document.querySelectorAll('*').length,
          () => new Date().toISOString(),
          () => Math.floor(Math.random() * 1000)
        ];
        
        operations.forEach(op => op());
        
        return performance.now() - startTime;
      });
      
      // JavaScript operations should be fast
      expect(jsPerformance).toBeLessThan(50); // Less than 50ms
      
      console.log('JavaScript execution time:', jsPerformance.toFixed(2) + 'ms');
    });

    test('Background task efficiency', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S22'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/community');
      
      const idleMetrics = await batteryUtils.measureIdlePowerUsage();
      
      // Should have good idle performance
      expect(idleMetrics.powerEfficiency).toBeGreaterThan(50); // At least 50% efficiency
      expect(idleMetrics.idleCallbacks).toBeGreaterThan(10);
      
      console.log('Idle power efficiency:', {
        efficiency: idleMetrics.powerEfficiency.toFixed(1) + '%',
        idleCallbacks: idleMetrics.idleCallbacks,
        idleRatio: (idleMetrics.idleRatio * 100).toFixed(1) + '%'
      });
    });
  });

  test.describe('Memory Usage Optimization', () => {
    test('Memory usage monitoring', async ({ page }) => {
      const device = allDevices['Pixel 7 Pro'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/');
      
      const memoryMetrics = await batteryUtils.measureMemoryUsage();
      
      if (memoryMetrics) {
        const memoryUsageMB = memoryMetrics.usedJSHeapSize / (1024 * 1024);
        
        // Memory usage should be reasonable
        expect(memoryUsageMB).toBeLessThan(100); // Less than 100MB
        expect(memoryMetrics.usedPercentage).toBeLessThan(50); // Less than 50% of limit
        
        console.log('Memory usage:', {
          usedMB: memoryUsageMB.toFixed(2),
          totalMB: (memoryMetrics.totalJSHeapSize / (1024 * 1024)).toFixed(2),
          percentage: memoryMetrics.usedPercentage.toFixed(1) + '%'
        });
      }
    });

    test('Memory cleanup effectiveness', async ({ page }) => {
      const device = allDevices['iPhone 14 Pro'];
      await page.setViewportSize(device.viewport);
      
      const cleanupMetrics = await batteryUtils.measureResourceCleanup();
      
      if (cleanupMetrics.initial && cleanupMetrics.final) {
        const growthMB = cleanupMetrics.memoryGrowth / (1024 * 1024);
        
        // Memory growth should be reasonable
        expect(growthMB).toBeLessThan(50); // Less than 50MB growth
        
        console.log('Memory cleanup:', {
          growthMB: growthMB.toFixed(2),
          cleanupEffectiveness: (cleanupMetrics.cleanupEffectiveness * 100).toFixed(1) + '%'
        });
      }
    });

    test('Large dataset handling', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S24 Ultra'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/compatibility-results');
      
      const largeDatasetPerformance = await page.evaluate(() => {
        const startTime = performance.now();
        const initialMemory = (performance as any).memory?.usedJSHeapSize || 0;
        
        // Simulate handling large dataset
        const largeArray = Array.from({ length: 10000 }, (_, i) => ({
          id: i,
          name: `User ${i}`,
          data: Array.from({ length: 10 }, () => Math.random()),
          timestamp: Date.now()
        }));
        
        // Process data
        const filtered = largeArray.filter(item => item.id % 2 === 0);
        const sorted = filtered.sort((a, b) => a.name.localeCompare(b.name));
        const processed = sorted.slice(0, 100);
        
        const endTime = performance.now();
        const finalMemory = (performance as any).memory?.usedJSHeapSize || 0;
        
        return {
          processingTime: endTime - startTime,
          memoryIncrease: finalMemory - initialMemory,
          datasetSize: largeArray.length,
          processedSize: processed.length
        };
      });
      
      // Large dataset processing should be efficient
      expect(largeDatasetPerformance.processingTime).toBeLessThan(1000); // Less than 1 second
      expect(largeDatasetPerformance.memoryIncrease / (1024 * 1024)).toBeLessThan(10); // Less than 10MB
      
      console.log('Large dataset performance:', {
        processingTime: largeDatasetPerformance.processingTime.toFixed(0) + 'ms',
        memoryIncreaseMB: (largeDatasetPerformance.memoryIncrease / (1024 * 1024)).toFixed(2)
      });
    });
  });

  test.describe('Network Resource Optimization', () => {
    test('Network efficiency analysis', async ({ page }) => {
      const device = allDevices['iPhone 12'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/spiritual-analysis');
      await page.waitForLoadState('networkidle');
      
      const networkMetrics = await batteryUtils.measureNetworkEfficiency();
      
      // Network should be optimized
      expect(networkMetrics.cacheEfficiency).toBeGreaterThan(0.3); // At least 30% cached
      expect(networkMetrics.compressionRatio).toBeGreaterThan(0.5); // At least 50% compressed
      
      const totalSizeMB = networkMetrics.totalSize / (1024 * 1024);
      expect(totalSizeMB).toBeLessThan(5); // Less than 5MB total
      
      console.log('Network efficiency:', {
        totalResourcesMB: totalSizeMB.toFixed(2),
        cacheEfficiency: (networkMetrics.cacheEfficiency * 100).toFixed(1) + '%',
        compressionRatio: (networkMetrics.compressionRatio * 100).toFixed(1) + '%',
        resourceTypes: networkMetrics.resourceTypes
      });
    });

    test('Image optimization effectiveness', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S22'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/dashboard');
      
      const imageOptimization = await page.evaluate(() => {
        const images = Array.from(document.querySelectorAll('img'));
        
        let totalImages = images.length;
        let webpImages = 0;
        let lazyImages = 0;
        let appropriatelySized = 0;
        
        images.forEach(img => {
          if (img.src.includes('.webp') || img.srcset?.includes('.webp')) {
            webpImages++;
          }
          
          if (img.loading === 'lazy') {
            lazyImages++;
          }
          
          const rect = img.getBoundingClientRect();
          const natural = { width: img.naturalWidth, height: img.naturalHeight };
          
          if (natural.width > 0 && natural.height > 0) {
            const oversizeRatio = (natural.width * natural.height) / (rect.width * rect.height);
            if (oversizeRatio <= 4) { // Not more than 4x oversized
              appropriatelySized++;
            }
          }
        });
        
        return {
          totalImages,
          webpRatio: totalImages > 0 ? webpImages / totalImages : 0,
          lazyRatio: totalImages > 0 ? lazyImages / totalImages : 0,
          appropriatelySizedRatio: totalImages > 0 ? appropriatelySized / totalImages : 0
        };
      });
      
      if (imageOptimization.totalImages > 0) {
        // Images should be optimized
        expect(imageOptimization.lazyRatio).toBeGreaterThan(0.5); // At least 50% lazy loaded
        expect(imageOptimization.appropriatelySizedRatio).toBeGreaterThan(0.8); // At least 80% appropriately sized
        
        console.log('Image optimization:', {
          totalImages: imageOptimization.totalImages,
          webpUsage: (imageOptimization.webpRatio * 100).toFixed(1) + '%',
          lazyLoading: (imageOptimization.lazyRatio * 100).toFixed(1) + '%',
          appropriatelySized: (imageOptimization.appropriatelySizedRatio * 100).toFixed(1) + '%'
        });
      }
    });
  });

  test.describe('Rendering Performance Optimization', () => {
    test('Scroll performance validation', async ({ page }) => {
      const device = allDevices['Pixel 6'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/community');
      await page.waitForSelector('[data-testid="community-feed"]', { timeout: 10000 });
      
      const scrollMetrics = await batteryUtils.measureScrollPerformance();
      
      // Scroll should be smooth
      expect(scrollMetrics.fps).toBeGreaterThan(30); // At least 30fps
      expect(scrollMetrics.smoothness).toBeGreaterThan(0.7); // At least 70% smooth
      
      const frameDropPercentage = (scrollMetrics.droppedFrames / scrollMetrics.frameCount) * 100;
      expect(frameDropPercentage).toBeLessThan(30); // Less than 30% dropped frames
      
      console.log('Scroll performance:', {
        fps: scrollMetrics.fps.toFixed(1),
        smoothness: (scrollMetrics.smoothness * 100).toFixed(1) + '%',
        frameDrops: frameDropPercentage.toFixed(1) + '%'
      });
    });

    test('Animation performance optimization', async ({ page }) => {
      const device = allDevices['iPhone 14 Pro'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/spiritual-analysis');
      
      const animationMetrics = await batteryUtils.measureAnimationPerformance();
      
      if (animationMetrics.hasAnimations) {
        // Animations should use GPU acceleration
        expect(animationMetrics.gpuAccelerationRatio).toBeGreaterThan(0.6); // At least 60% GPU accelerated
        
        console.log('Animation performance:', {
          animationCount: animationMetrics.animationCount,
          gpuAccelerated: (animationMetrics.gpuAccelerationRatio * 100).toFixed(1) + '%'
        });
      } else {
        console.log('No animations found to test');
      }
    });

    test('Layout thrashing prevention', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S24 Ultra'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/compatibility-results');
      
      const layoutMetrics = await page.evaluate(() => {
        return new Promise<any>(resolve => {
          let layoutCount = 0;
          let paintCount = 0;
          
          const observer = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            entries.forEach(entry => {
              if (entry.entryType === 'measure' && entry.name.includes('layout')) {
                layoutCount++;
              } else if (entry.entryType === 'measure' && entry.name.includes('paint')) {
                paintCount++;
              }
            });
          });
          
          observer.observe({ entryTypes: ['measure'] });
          
          // Trigger some DOM changes
          const testDiv = document.createElement('div');
          testDiv.style.width = '100px';
          testDiv.style.height = '100px';
          document.body.appendChild(testDiv);
          
          // Change size multiple times to test layout thrashing
          for (let i = 0; i < 10; i++) {
            testDiv.style.width = (100 + i * 10) + 'px';
            testDiv.getBoundingClientRect(); // Force layout
          }
          
          setTimeout(() => {
            observer.disconnect();
            document.body.removeChild(testDiv);
            
            resolve({
              layoutCount,
              paintCount,
              layoutThrashing: layoutCount > 15 // More than 15 layouts might indicate thrashing
            });
          }, 1000);
        });
      });
      
      // Should not have excessive layout thrashing
      expect(layoutMetrics.layoutThrashing).toBe(false);
      
      console.log('Layout performance:', {
        layouts: layoutMetrics.layoutCount,
        paints: layoutMetrics.paintCount,
        thrashing: layoutMetrics.layoutThrashing
      });
    });
  });

  test.describe('Power-Saving Features', () => {
    test('Reduced motion support', async ({ page }) => {
      const device = allDevices['iPhone 12'];
      await page.setViewportSize(device.viewport);
      
      // Enable reduced motion preference
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/dashboard');
      
      const reducedMotionSupport = await page.evaluate(() => {
        const elements = document.querySelectorAll('*');
        let animationsReduced = 0;
        let totalAnimations = 0;
        
        elements.forEach(el => {
          const style = window.getComputedStyle(el);
          
          if (style.animationName !== 'none' || style.transitionProperty !== 'none') {
            totalAnimations++;
            
            if (style.animationDuration === '0s' || 
                style.transitionDuration === '0s' ||
                style.animationPlayState === 'paused') {
              animationsReduced++;
            }
          }
        });
        
        return {
          totalAnimations,
          animationsReduced,
          reductionRatio: totalAnimations > 0 ? animationsReduced / totalAnimations : 1
        };
      });
      
      // Should reduce animations when requested
      if (reducedMotionSupport.totalAnimations > 0) {
        expect(reducedMotionSupport.reductionRatio).toBeGreaterThan(0.5); // At least 50% reduced
      }
      
      console.log('Reduced motion support:', {
        totalAnimations: reducedMotionSupport.totalAnimations,
        reduced: (reducedMotionSupport.reductionRatio * 100).toFixed(1) + '%'
      });
    });

    test('Dark mode power efficiency', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S22']; // OLED device benefits from dark mode
      await page.setViewportSize(device.viewport);
      
      // Test light mode
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto('/dashboard');
      
      const lightModeColors = await page.evaluate(() => {
        const body = document.body;
        const style = window.getComputedStyle(body);
        return {
          backgroundColor: style.backgroundColor,
          color: style.color,
          isDark: style.backgroundColor.includes('0, 0, 0') || 
                  style.backgroundColor.includes('rgb(0, 0, 0)') ||
                  body.classList.contains('dark')
        };
      });
      
      // Test dark mode
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.reload();
      
      const darkModeColors = await page.evaluate(() => {
        const body = document.body;
        const style = window.getComputedStyle(body);
        return {
          backgroundColor: style.backgroundColor,
          color: style.color,
          isDark: style.backgroundColor.includes('0, 0, 0') || 
                  style.backgroundColor.includes('rgb(0, 0, 0)') ||
                  body.classList.contains('dark')
        };
      });
      
      // Dark mode should use darker colors for power efficiency
      console.log('Dark mode efficiency:', {
        lightMode: lightModeColors,
        darkMode: darkModeColors,
        darkModeActive: darkModeColors.isDark && !lightModeColors.isDark
      });
    });

    test('Background tab power optimization', async ({ page, context }) => {
      const device = allDevices['Pixel 7 Pro'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/community');
      
      // Create background tab
      const backgroundPage = await context.newPage();
      await backgroundPage.goto('/spiritual-analysis');
      
      // Measure foreground tab activity
      const foregroundActivity = await page.evaluate(() => {
        let animationFrameCount = 0;
        let intervalCount = 0;
        
        const frameCounter = () => {
          animationFrameCount++;
          if (animationFrameCount < 60) { // Count for ~1 second
            requestAnimationFrame(frameCounter);
          }
        };
        
        const intervalCounter = setInterval(() => {
          intervalCount++;
        }, 100);
        
        requestAnimationFrame(frameCounter);
        
        return new Promise(resolve => {
          setTimeout(() => {
            clearInterval(intervalCounter);
            resolve({
              animationFrames: animationFrameCount,
              intervals: intervalCount,
              isVisible: document.visibilityState === 'visible'
            });
          }, 2000);
        });
      });
      
      // Switch to background tab and measure activity
      await backgroundPage.bringToFront();
      
      const backgroundActivity = await page.evaluate(() => {
        let animationFrameCount = 0;
        let intervalCount = 0;
        
        const frameCounter = () => {
          animationFrameCount++;
          if (animationFrameCount < 60) {
            requestAnimationFrame(frameCounter);
          }
        };
        
        const intervalCounter = setInterval(() => {
          intervalCount++;
        }, 100);
        
        requestAnimationFrame(frameCounter);
        
        return new Promise(resolve => {
          setTimeout(() => {
            clearInterval(intervalCounter);
            resolve({
              animationFrames: animationFrameCount,
              intervals: intervalCount,
              isVisible: document.visibilityState === 'visible'
            });
          }, 2000);
        });
      });
      
      // Background tabs should have reduced activity
      console.log('Background optimization:', {
        foreground: foregroundActivity,
        background: backgroundActivity
      });
      
      await backgroundPage.close();
    });
  });

  test.describe('Performance Budget Compliance', () => {
    test('Core Web Vitals performance budgets', async ({ page }) => {
      const device = allDevices['iPhone 14 Pro'];
      await page.setViewportSize(device.viewport);
      
      const startTime = performance.now();
      await page.goto('/dashboard');
      
      const webVitals = await page.evaluate(() => {
        return new Promise<any>(resolve => {
          const vitals = {
            fcp: 0,
            lcp: 0,
            cls: 0,
            fid: 0
          };
          
          // First Contentful Paint
          const fcpEntry = performance.getEntriesByName('first-contentful-paint')[0];
          if (fcpEntry) vitals.fcp = fcpEntry.startTime;
          
          // Largest Contentful Paint
          new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lastEntry = entries[entries.length - 1] as any;
            vitals.lcp = lastEntry.startTime;
          }).observe({ entryTypes: ['largest-contentful-paint'] });
          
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
          
          setTimeout(() => resolve(vitals), 3000);
        });
      });
      
      // Check performance budgets
      expect(webVitals.fcp).toBeLessThan(performanceBudgets.firstContentfulPaint);
      expect(webVitals.lcp).toBeLessThan(performanceBudgets.largestContentfulPaint);
      expect(webVitals.cls).toBeLessThan(performanceBudgets.cumulativeLayoutShift);
      
      console.log('Performance budget compliance:', {
        fcp: `${webVitals.fcp.toFixed(0)}ms (budget: ${performanceBudgets.firstContentfulPaint}ms)`,
        lcp: `${webVitals.lcp.toFixed(0)}ms (budget: ${performanceBudgets.largestContentfulPaint}ms)`,
        cls: `${webVitals.cls.toFixed(3)} (budget: ${performanceBudgets.cumulativeLayoutShift})`
      });
    });

    test('Resource loading performance budget', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S22'];
      await page.setViewportSize(device.viewport);
      
      const startTime = performance.now();
      await page.goto('/spiritual-analysis');
      await page.waitForLoadState('networkidle');
      const loadTime = performance.now() - startTime;
      
      const resourceMetrics = await page.evaluate(() => {
        const resources = performance.getEntriesByType('resource');
        const totalSize = resources.reduce((sum, resource: any) => 
          sum + (resource.transferSize || 0), 0
        );
        
        return {
          resourceCount: resources.length,
          totalSize,
          averageLoadTime: resources.reduce((sum, resource) => 
            sum + resource.duration, 0) / resources.length
        };
      });
      
      // Resource loading should be within budget
      expect(loadTime).toBeLessThan(5000); // 5 second budget
      expect(resourceMetrics.totalSize / (1024 * 1024)).toBeLessThan(3); // 3MB budget
      expect(resourceMetrics.averageLoadTime).toBeLessThan(500); // 500ms average
      
      console.log('Resource loading budget:', {
        totalLoadTime: loadTime.toFixed(0) + 'ms',
        totalSizeMB: (resourceMetrics.totalSize / (1024 * 1024)).toFixed(2),
        resourceCount: resourceMetrics.resourceCount,
        averageLoadTime: resourceMetrics.averageLoadTime.toFixed(0) + 'ms'
      });
    });
  });
});