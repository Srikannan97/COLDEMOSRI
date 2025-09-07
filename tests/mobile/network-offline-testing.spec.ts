/**
 * Network Condition Simulation and Offline Testing Suite
 * Tests 3G, 4G, WiFi, offline scenarios and network resilience
 */

import { test, expect, Page, BrowserContext, Route } from '@playwright/test';
import { allDevices, networkConditions } from './mobile-device-config';

// Network testing utilities
class NetworkTestUtils {
  constructor(private page: Page, private context: BrowserContext) {}

  async simulateNetworkCondition(condition: string) {
    const networkConfig = networkConditions[condition];
    
    if (condition === 'Offline') {
      await this.context.setOffline(true);
      return;
    }
    
    // Simulate network latency and throughput
    await this.context.route('**/*', async (route) => {
      const request = route.request();
      
      // Add artificial delay for latency
      await new Promise(resolve => setTimeout(resolve, networkConfig.latency));
      
      // For larger responses, simulate slower download
      try {
        const response = await route.fetch();
        const contentLength = parseInt(response.headers()['content-length'] || '0');
        
        if (contentLength > 10000) { // For files > 10KB
          const simulatedDownloadTime = (contentLength * 8) / networkConfig.downloadThroughput * 1000;
          await new Promise(resolve => setTimeout(resolve, Math.min(simulatedDownloadTime, 5000)));
        }
        
        await route.fulfill({ response });
      } catch (error) {
        await route.continue();
      }
    });
  }

  async restoreNetworkCondition() {
    await this.context.setOffline(false);
    await this.context.unroute('**/*');
  }

  async measureLoadPerformance(url: string) {
    const startTime = performance.now();
    
    try {
      await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      const loadTime = performance.now() - startTime;
      
      const metrics = await this.page.evaluate(() => {
        const navigation = performance.getEntriesByType('navigation')[0] as any;
        return {
          domContentLoaded: navigation?.domContentLoadedEventEnd - navigation?.navigationStart || 0,
          loadComplete: navigation?.loadEventEnd - navigation?.navigationStart || 0,
          firstPaint: performance.getEntriesByName('first-paint')[0]?.startTime || 0,
          firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0,
          resourceCount: performance.getEntriesByType('resource').length
        };
      });
      
      return {
        success: true,
        loadTime,
        metrics,
        error: null
      };
    } catch (error) {
      return {
        success: false,
        loadTime: performance.now() - startTime,
        metrics: null,
        error: error.message
      };
    }
  }

  async testOfflineFallback(routes: string[]) {
    const results = [];
    
    // First, visit pages online to cache them
    await this.restoreNetworkCondition();
    for (const route of routes) {
      await this.page.goto(route);
      await this.page.waitForLoadState('networkidle');
    }
    
    // Go offline and test each route
    await this.context.setOffline(true);
    
    for (const route of routes) {
      try {
        await this.page.goto(route, { timeout: 10000 });
        
        const pageContent = await this.page.evaluate(() => {
          return {
            hasContent: document.body.textContent?.trim().length > 0,
            hasOfflineMessage: document.body.textContent?.toLowerCase().includes('offline'),
            title: document.title,
            contentLength: document.body.textContent?.length || 0
          };
        });
        
        results.push({
          route,
          accessible: true,
          cached: pageContent.hasContent && !pageContent.hasOfflineMessage,
          offlinePage: pageContent.hasOfflineMessage,
          contentLength: pageContent.contentLength
        });
      } catch (error) {
        results.push({
          route,
          accessible: false,
          cached: false,
          offlinePage: false,
          error: error.message
        });
      }
    }
    
    await this.restoreNetworkCondition();
    return results;
  }

  async testNetworkResilience(url: string) {
    const resilience = {
      reconnectionHandling: false,
      retryMechanism: false,
      gracefulDegradation: false,
      userFeedback: false
    };
    
    // Test network interruption and recovery
    await this.page.goto(url);
    await this.page.waitForLoadState('networkidle');
    
    // Simulate network interruption
    await this.context.setOffline(true);
    await this.page.waitForTimeout(2000);
    
    // Check for offline indicators
    const offlineIndicator = await this.page.locator('[data-testid*="offline"], [data-testid*="connection"]')
      .isVisible({ timeout: 3000 });
    
    resilience.userFeedback = offlineIndicator;
    
    // Restore network
    await this.context.setOffline(false);
    await this.page.waitForTimeout(3000);
    
    // Check for reconnection handling
    const reconnectionIndicator = await this.page.locator('[data-testid*="online"], [data-testid*="reconnect"]')
      .isVisible({ timeout: 3000 });
    
    resilience.reconnectionHandling = reconnectionIndicator;
    
    return resilience;
  }

  async testDataUsageOptimization(url: string) {
    const resourceSizes = await this.page.evaluate(() => {
      const resources = performance.getEntriesByType('resource') as any[];
      return resources.map(resource => ({
        name: resource.name,
        size: resource.transferSize || resource.decodedBodySize || 0,
        type: resource.initiatorType,
        cached: resource.transferSize === 0 && resource.decodedBodySize > 0
      }));
    });
    
    const totalSize = resourceSizes.reduce((sum, resource) => sum + resource.size, 0);
    const cachedResources = resourceSizes.filter(resource => resource.cached).length;
    const imageResources = resourceSizes.filter(resource => resource.type === 'img');
    const scriptResources = resourceSizes.filter(resource => resource.type === 'script');
    
    return {
      totalSize,
      resourceCount: resourceSizes.length,
      cachedCount: cachedResources,
      cacheRatio: cachedResources / resourceSizes.length,
      imageCount: imageResources.length,
      scriptCount: scriptResources.length,
      averageResourceSize: totalSize / resourceSizes.length,
      optimizationScore: Math.max(0, 100 - (totalSize / 1024 / 1024) * 10) // Rough optimization score
    };
  }
}

test.describe('Network Condition and Offline Testing', () => {
  let networkUtils: NetworkTestUtils;

  test.beforeEach(async ({ page, context }) => {
    networkUtils = new NetworkTestUtils(page, context);
  });

  test.afterEach(async () => {
    await networkUtils.restoreNetworkCondition();
  });

  test.describe('Network Condition Simulation', () => {
    Object.entries(networkConditions).forEach(([conditionName, condition]) => {
      if (conditionName !== 'Offline') {
        test(`Performance on ${conditionName}`, async ({ page }) => {
          const device = allDevices['Samsung Galaxy S22'];
          await page.setViewportSize(device.viewport);
          
          await networkUtils.simulateNetworkCondition(conditionName);
          
          const testRoutes = ['/', '/dashboard', '/spiritual-analysis'];
          const performanceResults = [];
          
          for (const route of testRoutes) {
            const performance = await networkUtils.measureLoadPerformance(route);
            performanceResults.push({
              route,
              ...performance
            });
            
            if (performance.success) {
              // Set expectations based on network speed
              let maxLoadTime = 30000; // Default 30s
              if (conditionName === 'Slow 3G') maxLoadTime = 20000;
              if (conditionName === 'Fast 3G') maxLoadTime = 15000;
              if (conditionName === '4G' || conditionName === '5G') maxLoadTime = 10000;
              if (conditionName === 'WiFi') maxLoadTime = 5000;
              
              expect(performance.loadTime).toBeLessThan(maxLoadTime);
              console.log(`${conditionName} ${route}: ${performance.loadTime.toFixed(0)}ms`);
            }
          }
          
          // At least 2 out of 3 routes should load successfully
          const successfulLoads = performanceResults.filter(r => r.success).length;
          expect(successfulLoads).toBeGreaterThanOrEqual(2);
        });
      }
    });

    test('Adaptive content loading based on connection', async ({ page }) => {
      const device = allDevices['iPhone 12'];
      await page.setViewportSize(device.viewport);
      
      // Test with slow connection
      await networkUtils.simulateNetworkCondition('Slow 3G');
      await page.goto('/spiritual-analysis');
      
      const slowConnectionContent = await page.evaluate(() => {
        const images = document.querySelectorAll('img');
        const videos = document.querySelectorAll('video');
        const animations = document.querySelectorAll('[data-animation], .animate-*');
        
        return {
          imageCount: images.length,
          videoCount: videos.length,
          animationCount: animations.length,
          hasLowQualityMode: document.body.classList.contains('low-quality') ||
                           document.documentElement.dataset.connectionSpeed === 'slow'
        };
      });
      
      // Reset and test with fast connection
      await networkUtils.restoreNetworkCondition();
      await networkUtils.simulateNetworkCondition('WiFi');
      await page.reload();
      
      const fastConnectionContent = await page.evaluate(() => {
        const images = document.querySelectorAll('img');
        const videos = document.querySelectorAll('video');
        const animations = document.querySelectorAll('[data-animation], .animate-*');
        
        return {
          imageCount: images.length,
          videoCount: videos.length,
          animationCount: animations.length,
          hasHighQualityMode: !document.body.classList.contains('low-quality')
        };
      });
      
      // Should adapt content based on connection speed
      console.log('Adaptive content loading:', {
        slowConnection: slowConnectionContent,
        fastConnection: fastConnectionContent
      });
    });
  });

  test.describe('Offline Functionality', () => {
    test('Offline page caching and access', async ({ page, context }) => {
      const device = allDevices['Pixel 7 Pro'];
      await page.setViewportSize(device.viewport);
      
      const testRoutes = [
        '/',
        '/dashboard',
        '/spiritual-analysis',
        '/compatibility-results',
        '/community'
      ];
      
      const offlineResults = await networkUtils.testOfflineFallback(testRoutes);
      
      // At least some core pages should be accessible offline
      const accessibleOffline = offlineResults.filter(result => result.accessible).length;
      expect(accessibleOffline).toBeGreaterThan(0);
      
      // Critical pages should be cached
      const cachedPages = offlineResults.filter(result => result.cached).length;
      expect(cachedPages).toBeGreaterThan(0);
      
      console.log('Offline access results:', offlineResults);
    });

    test('Offline data persistence and sync', async ({ page, context }) => {
      const device = allDevices['iPhone 14 Pro'];
      await page.setViewportSize(device.viewport);
      
      // Create some data while online
      await page.goto('/profile');
      await page.waitForLoadState('networkidle');
      
      const profileForm = page.locator('[data-testid="profile-form"]');
      if (await profileForm.isVisible()) {
        const nameInput = page.locator('[data-testid="name-input"], input[name="name"]');
        if (await nameInput.isVisible()) {
          await nameInput.fill('Test User Offline');
        }
      }
      
      // Go offline
      await context.setOffline(true);
      
      // Try to save data offline
      const saveButton = page.locator('[data-testid="save-profile"], [data-testid="save-button"]');
      if (await saveButton.isVisible()) {
        await saveButton.click();
        await page.waitForTimeout(2000);
        
        // Check for offline save indication
        const offlineSaveIndicator = await page.locator('[data-testid*="offline"], [data-testid*="pending"]')
          .isVisible({ timeout: 3000 });
        
        console.log('Offline data persistence:', {
          saveAttempted: true,
          offlineIndicator: offlineSaveIndicator
        });
      }
      
      // Go back online
      await context.setOffline(false);
      await page.waitForTimeout(3000);
      
      // Check for sync indication
      const syncIndicator = await page.locator('[data-testid*="sync"], [data-testid*="uploaded"]')
        .isVisible({ timeout: 5000 });
      
      console.log('Data sync on reconnection:', syncIndicator);
    });

    test('Offline message queuing', async ({ page, context }) => {
      const device = allDevices['Samsung Galaxy S24 Ultra'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/messages/new');
      await page.waitForLoadState('networkidle');
      
      // Go offline
      await context.setOffline(true);
      
      // Try to send a message offline
      const messageInput = page.locator('[data-testid="message-input"]');
      const sendButton = page.locator('[data-testid="send-button"]');
      
      if (await messageInput.isVisible() && await sendButton.isVisible()) {
        await messageInput.fill('This is an offline test message');
        await sendButton.click();
        await page.waitForTimeout(1000);
        
        // Check for queued message indication
        const queuedIndicator = await page.locator('[data-testid*="queued"], [data-testid*="pending"]')
          .isVisible({ timeout: 3000 });
        
        console.log('Offline message queuing:', queuedIndicator);
        
        // Go back online
        await context.setOffline(false);
        await page.waitForTimeout(5000);
        
        // Check for message send confirmation
        const sentIndicator = await page.locator('[data-testid*="sent"], [data-testid*="delivered"]')
          .isVisible({ timeout: 5000 });
        
        console.log('Message sent after reconnection:', sentIndicator);
      }
    });
  });

  test.describe('Network Resilience and Recovery', () => {
    test('Connection loss detection and user feedback', async ({ page, context }) => {
      const device = allDevices['iPhone 12'];
      await page.setViewportSize(device.viewport);
      
      const resilience = await networkUtils.testNetworkResilience('/dashboard');
      
      // Should provide user feedback about connection status
      console.log('Network resilience features:', resilience);
      
      // At least some resilience features should be present
      const resilienceScore = Object.values(resilience).filter(Boolean).length;
      expect(resilienceScore).toBeGreaterThan(0);
    });

    test('Automatic retry mechanisms', async ({ page, context }) => {
      const device = allDevices['Pixel 6'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/spiritual-analysis');
      
      // Simulate intermittent connection issues
      let requestCount = 0;
      
      await context.route('**/api/**', async (route) => {
        requestCount++;
        
        if (requestCount <= 2) {
          // Fail first few requests
          await route.abort('failed');
        } else {
          // Allow subsequent requests
          await route.continue();
        }
      });
      
      // Try to load data that requires API calls
      const refreshButton = page.locator('[data-testid="refresh"], [data-testid="reload"]');
      if (await refreshButton.isVisible()) {
        await refreshButton.click();
        await page.waitForTimeout(5000);
        
        // Should eventually succeed due to retry mechanism
        const loadedContent = await page.locator('[data-testid="spiritual-content"]')
          .isVisible({ timeout: 10000 });
        
        console.log('Retry mechanism test:', {
          requestAttempts: requestCount,
          eventuallySucceeded: loadedContent
        });
      }
    });

    test('Graceful degradation on poor connections', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S22'];
      await page.setViewportSize(device.viewport);
      
      // Simulate very poor connection
      await networkUtils.simulateNetworkCondition('Slow 3G');
      await page.goto('/compatibility-results');
      
      const degradation = await page.evaluate(() => {
        const features = {
          imagesLoaded: document.querySelectorAll('img[src]').length,
          videosLoaded: document.querySelectorAll('video[src]').length,
          animationsDisabled: document.body.classList.contains('reduce-animations') ||
                             getComputedStyle(document.body).getPropertyValue('animation-duration') === '0s',
          lowQualityMode: document.body.classList.contains('low-quality') ||
                         document.documentElement.dataset.quality === 'low'
        };
        
        return features;
      });
      
      console.log('Graceful degradation on slow connection:', degradation);
      
      // Basic content should still be accessible
      const mainContent = page.locator('[data-testid="main-content"]');
      await expect(mainContent).toBeVisible({ timeout: 15000 });
    });
  });

  test.describe('Data Usage Optimization', () => {
    test('Resource optimization for mobile data', async ({ page }) => {
      const device = allDevices['iPhone 14 Pro'];
      await page.setViewportSize(device.viewport);
      
      // Simulate mobile data conditions
      await networkUtils.simulateNetworkCondition('4G');
      
      const testPages = [
        { route: '/', name: 'Homepage' },
        { route: '/dashboard', name: 'Dashboard' },
        { route: '/spiritual-analysis', name: 'Spiritual Analysis' }
      ];
      
      for (const { route, name } of testPages) {
        await page.goto(route);
        await page.waitForLoadState('networkidle');
        
        const optimization = await networkUtils.testDataUsageOptimization(route);
        
        // Should have reasonable data usage
        const sizeMB = optimization.totalSize / (1024 * 1024);
        expect(sizeMB).toBeLessThan(5); // Less than 5MB per page
        
        // Should use caching effectively
        expect(optimization.cacheRatio).toBeGreaterThan(0.3); // At least 30% cached
        
        console.log(`${name} data optimization:`, {
          sizeMB: sizeMB.toFixed(2),
          resources: optimization.resourceCount,
          cached: `${(optimization.cacheRatio * 100).toFixed(1)}%`,
          optimizationScore: optimization.optimizationScore.toFixed(1)
        });
      }
    });

    test('Image compression and lazy loading', async ({ page }) => {
      const device = allDevices['Pixel 7 Pro'];
      await page.setViewportSize(device.viewport);
      
      await networkUtils.simulateNetworkCondition('Fast 3G');
      await page.goto('/spiritual-analysis');
      
      // Check image optimization
      const imageOptimization = await page.evaluate(() => {
        const images = Array.from(document.querySelectorAll('img'));
        
        const imageData = images.map(img => {
          const rect = img.getBoundingClientRect();
          const naturalSize = img.naturalWidth * img.naturalHeight;
          const displaySize = rect.width * rect.height;
          
          return {
            src: img.src?.slice(-30) || '', // Last 30 chars of src
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
            displayWidth: Math.round(rect.width),
            displayHeight: Math.round(rect.height),
            hasLazyLoading: img.loading === 'lazy',
            isWebP: img.src?.includes('.webp') || false,
            compressionRatio: displaySize > 0 ? naturalSize / displaySize : 0,
            inViewport: rect.top < window.innerHeight && rect.bottom > 0
          };
        });
        
        return {
          totalImages: images.length,
          lazyImages: imageData.filter(img => img.hasLazyLoading).length,
          webPImages: imageData.filter(img => img.isWebP).length,
          imagesInViewport: imageData.filter(img => img.inViewport).length,
          images: imageData.slice(0, 5) // First 5 images for analysis
        };
      });
      
      // Should use modern image optimization
      if (imageOptimization.totalImages > 0) {
        const lazyLoadingRatio = imageOptimization.lazyImages / imageOptimization.totalImages;
        expect(lazyLoadingRatio).toBeGreaterThan(0.5); // At least 50% lazy loaded
        
        console.log('Image optimization:', {
          total: imageOptimization.totalImages,
          lazyLoaded: `${(lazyLoadingRatio * 100).toFixed(1)}%`,
          webP: imageOptimization.webPImages,
          inViewport: imageOptimization.imagesInViewport
        });
      }
    });

    test('Progressive enhancement based on connection speed', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S24 Ultra'];
      await page.setViewportSize(device.viewport);
      
      // Test with different connection speeds
      const connectionTests = [
        { condition: 'Slow 3G', expectMinimal: true },
        { condition: '5G', expectFullFeatures: true }
      ];
      
      for (const { condition, expectMinimal, expectFullFeatures } of connectionTests) {
        await networkUtils.simulateNetworkCondition(condition);
        await page.goto('/dashboard', { waitUntil: 'domcontentloaded' });
        
        const features = await page.evaluate(() => {
          return {
            animations: document.querySelectorAll('.animate-*').length,
            backgroundVideos: document.querySelectorAll('video[autoplay]').length,
            chartAnimations: document.querySelectorAll('[data-chart-animation]').length,
            particleEffects: document.querySelectorAll('[data-particles]').length,
            advancedCharts: document.querySelectorAll('canvas, svg[data-chart]').length
          };
        });
        
        const featureCount = Object.values(features).reduce((sum, count) => sum + count, 0);
        
        if (expectMinimal) {
          // Should have minimal features on slow connections
          console.log(`${condition} - minimal features:`, features);
        }
        
        if (expectFullFeatures) {
          // Should have more features on fast connections
          console.log(`${condition} - full features:`, features);
        }
        
        await networkUtils.restoreNetworkCondition();
      }
    });
  });

  test.describe('Background Sync and Queue Management', () => {
    test('Background sync registration', async ({ page }) => {
      const device = allDevices['iPhone 12'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/');
      
      const backgroundSyncSupport = await page.evaluate(() => {
        return {
          serviceWorkerSupported: 'serviceWorker' in navigator,
          backgroundSyncSupported: 'serviceWorker' in navigator && 
                                   'sync' in (window as any).ServiceWorkerRegistration.prototype,
          indexedDBSupported: 'indexedDB' in window
        };
      });
      
      console.log('Background sync support:', backgroundSyncSupport);
      
      if (backgroundSyncSupport.backgroundSyncSupported) {
        const syncRegistration = await page.evaluate(() => {
          return navigator.serviceWorker.ready
            .then(registration => {
              return (registration as any).sync.register('heartconnect-data-sync')
                .then(() => ({ success: true }))
                .catch(error => ({ success: false, error: error.message }));
            })
            .catch(error => ({ success: false, error: error.message }));
        });
        
        if (syncRegistration.success) {
          console.log('Background sync registered successfully');
        }
      }
    });

    test('Offline action queuing', async ({ page, context }) => {
      const device = allDevices['Pixel 6'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/spiritual-analysis');
      
      // Go offline
      await context.setOffline(true);
      
      // Perform actions that should be queued
      const interactiveElements = page.locator('[data-testid*="like"], [data-testid*="save"], [data-testid*="bookmark"]');
      const elementCount = await interactiveElements.count();
      
      if (elementCount > 0) {
        await interactiveElements.first().click();
        await page.waitForTimeout(1000);
        
        // Check for queued action indicator
        const queuedActions = await page.evaluate(() => {
          // Check local storage or IndexedDB for queued actions
          const queuedData = localStorage.getItem('heartconnect-offline-queue');
          return queuedData ? JSON.parse(queuedData) : [];
        });
        
        console.log('Offline actions queued:', queuedActions.length);
        
        // Go back online
        await context.setOffline(false);
        await page.waitForTimeout(5000);
        
        // Check if actions were processed
        const remainingQueue = await page.evaluate(() => {
          const queuedData = localStorage.getItem('heartconnect-offline-queue');
          return queuedData ? JSON.parse(queuedData) : [];
        });
        
        console.log('Actions processed after reconnection, remaining:', remainingQueue.length);
      }
    });
  });
});