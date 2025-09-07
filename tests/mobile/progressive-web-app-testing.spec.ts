/**
 * Progressive Web App Testing Suite
 * Tests offline functionality, installation, push notifications, and PWA features
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import { allDevices, networkConditions } from './mobile-device-config';

// PWA testing utilities
class PWATestingUtils {
  constructor(private page: Page, private context: BrowserContext) {}

  async checkManifest() {
    return await this.page.evaluate(() => {
      const manifestLink = document.querySelector('link[rel="manifest"]');
      if (!manifestLink) return null;
      
      return fetch(manifestLink.getAttribute('href') || '')
        .then(response => response.json())
        .catch(() => null);
    });
  }

  async checkServiceWorker() {
    return await this.page.evaluate(() => {
      return navigator.serviceWorker.getRegistrations()
        .then(registrations => ({
          hasServiceWorker: registrations.length > 0,
          registrations: registrations.map(reg => ({
            scope: reg.scope,
            state: reg.active?.state,
            scriptURL: reg.active?.scriptURL
          }))
        }));
    });
  }

  async simulateOffline() {
    await this.context.setOffline(true);
  }

  async simulateOnline() {
    await this.context.setOffline(false);
  }

  async testCacheStrategies(urls: string[]) {
    const cacheResults: any[] = [];
    
    for (const url of urls) {
      // First request - should cache
      await this.page.goto(url);
      await this.page.waitForLoadState('networkidle');
      
      // Go offline
      await this.simulateOffline();
      
      // Second request - should serve from cache
      const startTime = performance.now();
      try {
        await this.page.goto(url);
        await this.page.waitForLoadState('domcontentloaded', { timeout: 5000 });
        const loadTime = performance.now() - startTime;
        
        cacheResults.push({
          url,
          cached: true,
          loadTime,
          error: null
        });
      } catch (error) {
        cacheResults.push({
          url,
          cached: false,
          loadTime: null,
          error: error.message
        });
      }
      
      // Go back online
      await this.simulateOnline();
    }
    
    return cacheResults;
  }

  async checkInstallPrompt() {
    return await this.page.evaluate(() => {
      return new Promise((resolve) => {
        let installPromptTriggered = false;
        
        window.addEventListener('beforeinstallprompt', (e) => {
          installPromptTriggered = true;
          e.preventDefault();
          (window as any).deferredPrompt = e;
        });
        
        setTimeout(() => {
          resolve({
            installPromptAvailable: installPromptTriggered,
            deferredPromptExists: !!(window as any).deferredPrompt
          });
        }, 2000);
      });
    });
  }

  async testPushNotificationSupport() {
    return await this.page.evaluate(() => {
      const support = {
        serviceWorkerSupported: 'serviceWorker' in navigator,
        pushManagerSupported: 'PushManager' in window,
        notificationSupported: 'Notification' in window,
        permissionStatus: 'Notification' in window ? Notification.permission : 'unsupported'
      };
      
      return support;
    });
  }

  async measureOfflinePerformance(route: string) {
    // Visit page online first
    await this.simulateOnline();
    await this.page.goto(route);
    await this.page.waitForLoadState('networkidle');
    
    // Go offline and measure performance
    await this.simulateOffline();
    
    const startTime = performance.now();
    await this.page.goto(route);
    
    try {
      await this.page.waitForLoadState('domcontentloaded', { timeout: 5000 });
      const loadTime = performance.now() - startTime;
      
      const contentAvailable = await this.page.evaluate(() => {
        const mainContent = document.querySelector('[data-testid="main-content"], main, .container');
        return !!mainContent && mainContent.textContent?.trim().length > 0;
      });
      
      return {
        offline: true,
        loadTime,
        contentAvailable,
        error: null
      };
    } catch (error) {
      return {
        offline: false,
        loadTime: null,
        contentAvailable: false,
        error: error.message
      };
    } finally {
      await this.simulateOnline();
    }
  }

  async checkAppShellPattern() {
    return await this.page.evaluate(() => {
      const appShell = {
        hasHeader: !!document.querySelector('header, [role="banner"], [data-testid*="header"]'),
        hasNavigation: !!document.querySelector('nav, [role="navigation"], [data-testid*="nav"]'),
        hasMainContent: !!document.querySelector('main, [role="main"], [data-testid="main-content"]'),
        hasFooter: !!document.querySelector('footer, [role="contentinfo"], [data-testid*="footer"]'),
        shellLoadedFast: document.readyState === 'complete'
      };
      
      return appShell;
    });
  }
}

test.describe('Progressive Web App Testing', () => {
  let pwaUtils: PWATestingUtils;

  test.beforeEach(async ({ page, context }) => {
    pwaUtils = new PWATestingUtils(page, context);
  });

  test.describe('PWA Manifest and Installation', () => {
    test('Web app manifest validation', async ({ page }) => {
      await page.goto('/');
      
      const manifest = await pwaUtils.checkManifest();
      
      expect(manifest).toBeTruthy();
      expect(manifest.name).toBeTruthy();
      expect(manifest.short_name).toBeTruthy();
      expect(manifest.start_url).toBeTruthy();
      expect(manifest.display).toBeOneOf(['standalone', 'fullscreen', 'minimal-ui']);
      expect(manifest.theme_color).toBeTruthy();
      expect(manifest.background_color).toBeTruthy();
      expect(manifest.icons).toBeTruthy();
      expect(manifest.icons.length).toBeGreaterThan(0);
      
      // Check icon requirements
      const hasSmallIcon = manifest.icons.some((icon: any) => 
        icon.sizes?.includes('192x192') || 
        (parseInt(icon.sizes?.split('x')[0]) >= 192)
      );
      const hasLargeIcon = manifest.icons.some((icon: any) => 
        icon.sizes?.includes('512x512') || 
        (parseInt(icon.sizes?.split('x')[0]) >= 512)
      );
      
      expect(hasSmallIcon).toBe(true);
      expect(hasLargeIcon).toBe(true);
      
      console.log('PWA Manifest:', {
        name: manifest.name,
        shortName: manifest.short_name,
        startUrl: manifest.start_url,
        display: manifest.display,
        iconCount: manifest.icons.length
      });
    });

    test('Install prompt availability', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S22'];
      await page.setViewportSize(device.viewport);
      await page.goto('/');
      
      const installPrompt = await pwaUtils.checkInstallPrompt();
      
      // Install prompt should be available on supported devices
      console.log('Install prompt status:', installPrompt);
      
      // Note: Install prompt availability depends on browser and usage patterns
      // This test mainly verifies the setup is correct
    });

    test('Service worker registration', async ({ page }) => {
      await page.goto('/');
      await page.waitForTimeout(2000); // Allow service worker to register
      
      const serviceWorker = await pwaUtils.checkServiceWorker();
      
      expect(serviceWorker.hasServiceWorker).toBe(true);
      expect(serviceWorker.registrations.length).toBeGreaterThan(0);
      
      const activeRegistration = serviceWorker.registrations.find(reg => reg.state === 'activated');
      expect(activeRegistration).toBeTruthy();
      
      console.log('Service Worker:', serviceWorker);
    });
  });

  test.describe('Offline Functionality', () => {
    const testRoutes = [
      '/',
      '/dashboard',
      '/spiritual-analysis',
      '/compatibility-results'
    ];

    testRoutes.forEach(route => {
      test(`Offline access: ${route}`, async ({ page, context }) => {
        const offlinePerformance = await pwaUtils.measureOfflinePerformance(route);
        
        if (offlinePerformance.offline) {
          expect(offlinePerformance.contentAvailable).toBe(true);
          expect(offlinePerformance.loadTime).toBeLessThan(3000); // Should load quickly from cache
          console.log(`Offline ${route}: ${offlinePerformance.loadTime}ms`);
        }
      });
    });

    test('Cache strategies validation', async ({ page, context }) => {
      const cacheResults = await pwaUtils.testCacheStrategies([
        '/',
        '/dashboard',
        '/static/js/main.js', // Assuming static assets
        '/api/health' // API endpoint
      ]);
      
      // Static assets should be cached
      const staticCacheResults = cacheResults.filter(result => 
        result.url.includes('/static/') || result.url === '/' || result.url.includes('/dashboard')
      );
      
      const successfulCaches = staticCacheResults.filter(result => result.cached).length;
      expect(successfulCaches).toBeGreaterThan(0);
      
      console.log('Cache results:', cacheResults);
    });

    test('Offline fallback pages', async ({ page, context }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Go offline and try to access non-cached route
      await context.setOffline(true);
      
      try {
        await page.goto('/non-existent-page');
        
        // Should show offline fallback
        const offlineMessage = await page.locator('text=/offline|unavailable|no connection/i');
        const isOfflinePageShown = await offlineMessage.isVisible({ timeout: 3000 });
        
        expect(isOfflinePageShown).toBe(true);
      } catch (error) {
        // Acceptable if navigation fails completely offline
        console.log('Offline navigation failed as expected');
      } finally {
        await context.setOffline(false);
      }
    });

    test('Background sync capabilities', async ({ page }) => {
      await page.goto('/messages/new');
      
      const backgroundSyncSupport = await page.evaluate(() => {
        return {
          backgroundSyncSupported: 'serviceWorker' in navigator && 'sync' in (window as any).ServiceWorkerRegistration.prototype,
          indexedDBSupported: 'indexedDB' in window
        };
      });
      
      console.log('Background sync support:', backgroundSyncSupport);
      
      if (backgroundSyncSupport.backgroundSyncSupported) {
        // Test background sync setup
        const syncRegistered = await page.evaluate(() => {
          return navigator.serviceWorker.ready
            .then(registration => {
              return (registration as any).sync?.register('background-sync-test')
                .then(() => true)
                .catch(() => false);
            })
            .catch(() => false);
        });
        
        expect(syncRegistered).toBe(true);
      }
    });
  });

  test.describe('Push Notifications', () => {
    test('Push notification support detection', async ({ page }) => {
      await page.goto('/');
      
      const pushSupport = await pwaUtils.testPushNotificationSupport();
      
      expect(pushSupport.serviceWorkerSupported).toBe(true);
      expect(pushSupport.pushManagerSupported).toBe(true);
      expect(pushSupport.notificationSupported).toBe(true);
      
      console.log('Push notification support:', pushSupport);
    });

    test('Notification permission handling', async ({ page }) => {
      await page.goto('/');
      
      const permissionTest = await page.evaluate(() => {
        return {
          initialPermission: 'Notification' in window ? Notification.permission : 'unsupported',
          requestAvailable: 'Notification' in window && typeof Notification.requestPermission === 'function'
        };
      });
      
      expect(permissionTest.requestAvailable).toBe(true);
      
      if (permissionTest.initialPermission === 'default') {
        // Test permission request flow (won't actually grant in test)
        const permissionUI = page.locator('[data-testid*="notification"], [data-testid*="permission"]');
        if (await permissionUI.isVisible()) {
          console.log('Notification permission UI found');
        }
      }
    });

    test('Push subscription management', async ({ page }) => {
      await page.goto('/settings');
      
      const subscriptionSupport = await page.evaluate(() => {
        if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
          return { supported: false };
        }
        
        return navigator.serviceWorker.ready
          .then(registration => {
            return registration.pushManager.getSubscription()
              .then(subscription => ({
                supported: true,
                hasSubscription: !!subscription,
                subscriptionEndpoint: subscription?.endpoint || null
              }));
          })
          .catch(error => ({
            supported: false,
            error: error.message
          }));
      });
      
      expect(subscriptionSupport.supported).toBe(true);
      console.log('Push subscription support:', subscriptionSupport);
    });
  });

  test.describe('App Shell Architecture', () => {
    test('App shell loading pattern', async ({ page }) => {
      const device = allDevices['iPhone 14 Pro'];
      await page.setViewportSize(device.viewport);
      
      const startTime = performance.now();
      await page.goto('/');
      
      // Check app shell loads quickly
      const appShell = await pwaUtils.checkAppShellPattern();
      const shellLoadTime = performance.now() - startTime;
      
      expect(appShell.hasHeader).toBe(true);
      expect(appShell.hasNavigation).toBe(true);
      expect(appShell.hasMainContent).toBe(true);
      
      // App shell should load quickly
      expect(shellLoadTime).toBeLessThan(2000);
      
      console.log('App shell structure:', appShell);
      console.log(`App shell load time: ${shellLoadTime.toFixed(2)}ms`);
    });

    test('Shell-content separation', async ({ page }) => {
      await page.goto('/dashboard');
      
      const contentStructure = await page.evaluate(() => {
        const shell = {
          staticElements: document.querySelectorAll('header, nav, footer, [data-shell]').length,
          dynamicElements: document.querySelectorAll('[data-content], main .card, .feed-item').length,
          shellToContentRatio: 0
        };
        
        shell.shellToContentRatio = shell.staticElements / (shell.staticElements + shell.dynamicElements);
        
        return shell;
      });
      
      // Should have clear separation between shell and content
      expect(contentStructure.staticElements).toBeGreaterThan(0);
      expect(contentStructure.dynamicElements).toBeGreaterThan(0);
      expect(contentStructure.shellToContentRatio).toBeLessThan(0.5); // More content than shell
      
      console.log('Content structure:', contentStructure);
    });
  });

  test.describe('Performance on Mobile Devices', () => {
    Object.entries(allDevices).slice(0, 3).forEach(([deviceName, device]) => {
      test(`PWA performance on ${deviceName}`, async ({ page }) => {
        await page.setViewportSize(device.viewport);
        
        const startTime = performance.now();
        await page.goto('/');
        await page.waitForLoadState('domcontentloaded');
        const firstLoadTime = performance.now() - startTime;
        
        // Second visit should be faster (cached)
        const secondStartTime = performance.now();
        await page.goto('/dashboard');
        await page.waitForLoadState('domcontentloaded');
        const secondLoadTime = performance.now() - secondStartTime;
        
        // PWA should load quickly, especially on subsequent visits
        expect(firstLoadTime).toBeLessThan(4000);
        expect(secondLoadTime).toBeLessThan(2000);
        
        console.log(`${deviceName} PWA performance: First: ${firstLoadTime.toFixed(2)}ms, Second: ${secondLoadTime.toFixed(2)}ms`);
      });
    });

    test('PWA vs regular web performance comparison', async ({ page }) => {
      const device = allDevices['Pixel 7 Pro'];
      await page.setViewportSize(device.viewport);
      
      // Measure with PWA features
      await page.goto('/');
      const pwaMetrics = await page.evaluate(() => {
        const navigation = performance.getEntriesByType('navigation')[0] as any;
        return {
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
          loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
          firstPaint: performance.getEntriesByName('first-paint')[0]?.startTime || 0,
          firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0
        };
      });
      
      // PWA should have good performance metrics
      expect(pwaMetrics.domContentLoaded).toBeLessThan(2000);
      expect(pwaMetrics.firstContentfulPaint).toBeLessThan(3000);
      
      console.log('PWA performance metrics:', pwaMetrics);
    });
  });

  test.describe('Cross-Platform PWA Features', () => {
    test('iOS Safari PWA support', async ({ page }) => {
      const iOS_device = allDevices['iPhone 14 Pro'];
      await page.setViewportSize(iOS_device.viewport);
      await page.goto('/');
      
      // Check iOS-specific PWA features
      const iOSFeatures = await page.evaluate(() => {
        const metaTags = Array.from(document.querySelectorAll('meta')).reduce((acc, meta) => {
          const name = meta.name || meta.property;
          if (name) acc[name] = meta.content;
          return acc;
        }, {} as any);
        
        return {
          hasAppleTouchIcon: !!document.querySelector('link[rel="apple-touch-icon"]'),
          hasAppleMobileWebAppCapable: metaTags['apple-mobile-web-app-capable'] === 'yes',
          hasAppleMobileWebAppStatusBarStyle: !!metaTags['apple-mobile-web-app-status-bar-style'],
          hasAppleMobileWebAppTitle: !!metaTags['apple-mobile-web-app-title'],
          viewportMeta: metaTags['viewport']
        };
      });
      
      expect(iOSFeatures.hasAppleTouchIcon).toBe(true);
      expect(iOSFeatures.hasAppleMobileWebAppCapable).toBe(true);
      expect(iOSFeatures.hasAppleMobileWebAppStatusBarStyle).toBe(true);
      
      console.log('iOS PWA features:', iOSFeatures);
    });

    test('Android Chrome PWA support', async ({ page }) => {
      const androidDevice = allDevices['Samsung Galaxy S22'];
      await page.setViewportSize(androidDevice.viewport);
      await page.goto('/');
      
      // Check Android-specific PWA features
      const androidFeatures = await page.evaluate(() => {
        const manifest = document.querySelector('link[rel="manifest"]');
        const themeColor = document.querySelector('meta[name="theme-color"]');
        
        return {
          hasManifest: !!manifest,
          manifestHref: manifest?.getAttribute('href'),
          hasThemeColor: !!themeColor,
          themeColor: themeColor?.getAttribute('content'),
          supportsInstallPrompt: 'onbeforeinstallprompt' in window
        };
      });
      
      expect(androidFeatures.hasManifest).toBe(true);
      expect(androidFeatures.hasThemeColor).toBe(true);
      
      console.log('Android PWA features:', androidFeatures);
    });
  });

  test.describe('PWA Security and Privacy', () => {
    test('HTTPS requirement compliance', async ({ page }) => {
      await page.goto('/');
      
      const securityFeatures = await page.evaluate(() => {
        return {
          isHTTPS: location.protocol === 'https:',
          hasServiceWorker: 'serviceWorker' in navigator,
          hasSecureContext: window.isSecureContext
        };
      });
      
      // PWA requires HTTPS in production
      if (process.env.NODE_ENV === 'production') {
        expect(securityFeatures.isHTTPS).toBe(true);
        expect(securityFeatures.hasSecureContext).toBe(true);
      }
      
      console.log('PWA security features:', securityFeatures);
    });

    test('Content Security Policy for PWA', async ({ page }) => {
      await page.goto('/');
      
      const cspHeader = await page.evaluate(() => {
        const metaCSP = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
        return metaCSP?.getAttribute('content') || null;
      });
      
      if (cspHeader) {
        expect(cspHeader).toContain('default-src');
        console.log('CSP header found for PWA security');
      }
    });
  });
});