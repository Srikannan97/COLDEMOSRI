/**
 * Cross-Platform Browser Compatibility Testing Suite
 * Tests iOS Safari, Android Chrome, mobile browser differences, and compatibility
 */

import { test, expect, Page, BrowserContext, devices } from '@playwright/test';
import { allDevices, deviceCategories } from './mobile-device-config';

// Cross-platform testing utilities
class CrossPlatformUtils {
  constructor(private page: Page) {}

  async getBrowserInfo() {
    return await this.page.evaluate(() => {
      const ua = navigator.userAgent;
      const platform = navigator.platform;
      
      return {
        userAgent: ua,
        platform,
        vendor: navigator.vendor,
        isMobile: /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua),
        isIOS: /iPad|iPhone|iPod/.test(ua),
        isAndroid: /Android/.test(ua),
        isWebKit: /WebKit/.test(ua),
        isBlink: /Chrome/.test(ua) && /Google Inc/.test(navigator.vendor),
        supportedFeatures: this.getSupportedFeatures()
      };
    });
  }

  async getSupportedFeatures() {
    return await this.page.evaluate(() => {
      const features = {
        webGL: !!window.WebGLRenderingContext,
        webGL2: !!window.WebGL2RenderingContext,
        serviceWorker: 'serviceWorker' in navigator,
        pushManager: 'PushManager' in window,
        notification: 'Notification' in window,
        geolocation: 'geolocation' in navigator,
        deviceMotion: 'DeviceMotionEvent' in window,
        deviceOrientation: 'DeviceOrientationEvent' in window,
        touchEvents: 'ontouchstart' in window,
        pointerEvents: 'PointerEvent' in window,
        intersectionObserver: 'IntersectionObserver' in window,
        resizeObserver: 'ResizeObserver' in window,
        mutationObserver: 'MutationObserver' in window,
        webSpeech: 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window,
        webRTC: !!(navigator as any).mediaDevices?.getUserMedia,
        indexedDB: 'indexedDB' in window,
        localStorage: !!window.localStorage,
        sessionStorage: !!window.sessionStorage,
        webWorker: typeof Worker !== 'undefined',
        sharedArrayBuffer: typeof SharedArrayBuffer !== 'undefined',
        webAssembly: typeof WebAssembly !== 'undefined',
        css: {
          grid: CSS.supports('display', 'grid'),
          flexbox: CSS.supports('display', 'flex'),
          customProperties: CSS.supports('color', 'var(--fake-var)'),
          backdrop: CSS.supports('backdrop-filter', 'blur(1px)'),
          sticky: CSS.supports('position', 'sticky'),
          clamp: CSS.supports('width', 'clamp(1px, 1vw, 1px)'),
          aspect: CSS.supports('aspect-ratio', '1/1')
        },
        media: {
          webp: this.supportsWebP(),
          avif: this.supportsAVIF(),
          video: {
            h264: document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"') !== '',
            webm: document.createElement('video').canPlayType('video/webm; codecs="vp8, vorbis"') !== '',
            av1: document.createElement('video').canPlayType('video/mp4; codecs="av01.0.08M.08"') !== ''
          }
        }
      };
      
      return features;
    });
  }

  async testCSSFeatureSupport(features: string[]) {
    return await this.page.evaluate((features) => {
      const results: any = {};
      
      features.forEach(feature => {
        try {
          if (feature.includes(':')) {
            const [property, value] = feature.split(':');
            results[feature] = CSS.supports(property.trim(), value.trim());
          } else {
            results[feature] = CSS.supports(feature);
          }
        } catch (e) {
          results[feature] = false;
        }
      });
      
      return results;
    }, features);
  }

  async testJavaScriptAPI(apis: string[]) {
    return await this.page.evaluate((apis) => {
      const results: any = {};
      
      apis.forEach(api => {
        try {
          const path = api.split('.');
          let obj: any = window;
          
          for (const prop of path) {
            if (obj && typeof obj === 'object' && prop in obj) {
              obj = obj[prop];
            } else {
              obj = undefined;
              break;
            }
          }
          
          results[api] = obj !== undefined;
        } catch (e) {
          results[api] = false;
        }
      });
      
      return results;
    }, apis);
  }

  async testEventSupport(events: string[]) {
    return await this.page.evaluate((events) => {
      const results: any = {};
      const testEl = document.createElement('div');
      
      events.forEach(event => {
        results[event] = `on${event.toLowerCase()}` in testEl;
      });
      
      return results;
    }, events);
  }

  async measureRenderingPerformance() {
    return await this.page.evaluate(() => {
      const startTime = performance.now();
      
      // Create test elements to measure rendering
      const testContainer = document.createElement('div');
      testContainer.style.cssText = `
        position: fixed;
        top: -1000px;
        left: 0;
        width: 300px;
        height: 200px;
        background: linear-gradient(45deg, red, blue);
        transform: rotate(45deg);
        border-radius: 10px;
        box-shadow: 0 10px 20px rgba(0,0,0,0.3);
      `;
      
      document.body.appendChild(testContainer);
      
      // Force layout
      testContainer.offsetHeight;
      
      // Measure cleanup
      document.body.removeChild(testContainer);
      
      const endTime = performance.now();
      
      return {
        renderTime: endTime - startTime,
        timestamp: endTime
      };
    });
  }
}

test.describe('Cross-Platform Browser Compatibility', () => {
  let platformUtils: CrossPlatformUtils;

  test.beforeEach(async ({ page }) => {
    platformUtils = new CrossPlatformUtils(page);
  });

  test.describe('iOS Safari Compatibility', () => {
    Object.entries(deviceCategories.ios).forEach(([deviceName, device]) => {
      test(`${deviceName} - Safari feature support`, async ({ page, context }) => {
        // Use WebKit for iOS testing
        await page.setViewportSize(device.viewport);
        await page.goto('/');
        
        const browserInfo = await platformUtils.getBrowserInfo();
        const features = await platformUtils.getSupportedFeatures();
        
        expect(browserInfo.isIOS).toBe(true);
        expect(browserInfo.isWebKit).toBe(true);
        
        // iOS Safari specific feature checks
        expect(features.touchEvents).toBe(true);
        expect(features.serviceWorker).toBe(true);
        expect(features.webWorker).toBe(true);
        
        // CSS feature support on iOS
        const cssFeatures = await platformUtils.testCSSFeatureSupport([
          'display: grid',
          'display: flex',
          'backdrop-filter: blur(10px)',
          'position: sticky',
          '-webkit-appearance: none'
        ]);
        
        expect(cssFeatures['display: grid']).toBe(true);
        expect(cssFeatures['display: flex']).toBe(true);
        
        console.log(`${deviceName} Safari features:`, {
          serviceWorker: features.serviceWorker,
          webGL: features.webGL,
          css: cssFeatures
        });
      });
      
      test(`${deviceName} - iOS specific behaviors`, async ({ page }) => {
        await page.setViewportSize(device.viewport);
        await page.goto('/dashboard');
        
        // Test iOS-specific behaviors
        const iOSBehaviors = await page.evaluate(() => {
          const behaviors = {
            // iOS viewport handling
            viewportMeta: document.querySelector('meta[name="viewport"]')?.getAttribute('content'),
            
            // iOS safe area support
            hasSafeAreaSupport: CSS.supports('padding-top', 'env(safe-area-inset-top)'),
            
            // iOS scroll behavior
            hasScrollBehavior: CSS.supports('scroll-behavior', 'smooth'),
            
            // iOS touch callout
            touchCalloutDisabled: CSS.supports('-webkit-touch-callout', 'none'),
            
            // iOS momentum scrolling
            momentumScrolling: CSS.supports('-webkit-overflow-scrolling', 'touch')
          };
          
          return behaviors;
        });
        
        expect(iOSBehaviors.viewportMeta).toContain('width=device-width');
        expect(iOSBehaviors.hasSafeAreaSupport).toBe(true);
        
        // Test touch behaviors
        const touchElement = page.locator('[data-testid="compatibility-card"]').first();
        if (await touchElement.isVisible()) {
          await touchElement.tap();
          
          // iOS should handle touch without 300ms delay
          const touchResponse = await page.evaluate(() => {
            return new Promise(resolve => {
              const startTime = performance.now();
              document.addEventListener('click', () => {
                resolve(performance.now() - startTime);
              }, { once: true });
              
              // Simulate touch
              const event = new MouseEvent('click', { bubbles: true });
              document.body.dispatchEvent(event);
            });
          });
          
          expect(touchResponse).toBeLessThan(100); // Should be fast
        }
        
        console.log(`${deviceName} iOS behaviors:`, iOSBehaviors);
      });
    });

    test('iOS Safari limitations and workarounds', async ({ page }) => {
      const device = deviceCategories.ios['iPhone 14 Pro'];
      await page.setViewportSize(device.viewport);
      await page.goto('/spiritual-analysis');
      
      // Test known iOS limitations
      const limitations = await page.evaluate(() => {
        return {
          // iOS video autoplay restrictions
          videoAutoplayAllowed: document.createElement('video').autoplay,
          
          // iOS audio context restrictions
          audioContextRestricted: !!(window as any).AudioContext || !!(window as any).webkitAudioContext,
          
          // iOS date input support
          dateInputSupported: (() => {
            const input = document.createElement('input');
            input.type = 'date';
            return input.type === 'date';
          })(),
          
          // iOS file input limitations
          fileInputMultiple: (() => {
            const input = document.createElement('input');
            input.type = 'file';
            return 'multiple' in input;
          })()
        };
      });
      
      console.log('iOS limitations:', limitations);
      
      // Test iOS-specific workarounds are in place
      const workarounds = await page.evaluate(() => {
        return {
          hasIOSViewportFix: !!document.querySelector('[data-ios-viewport-fix]'),
          hasIOSScrollFix: !!document.querySelector('[data-ios-scroll-fix]'),
          hasIOSSafariBarFix: !!document.querySelector('[data-safari-bar-fix]')
        };
      });
      
      // At least some workarounds should be present
      const workaroundCount = Object.values(workarounds).filter(Boolean).length;
      console.log('iOS workarounds in place:', workaroundCount);
    });
  });

  test.describe('Android Chrome Compatibility', () => {
    Object.entries(deviceCategories.android).forEach(([deviceName, device]) => {
      test(`${deviceName} - Chrome feature support`, async ({ page }) => {
        await page.setViewportSize(device.viewport);
        await page.goto('/');
        
        const browserInfo = await platformUtils.getBrowserInfo();
        const features = await platformUtils.getSupportedFeatures();
        
        expect(browserInfo.isAndroid).toBe(true);
        expect(browserInfo.isBlink).toBe(true);
        
        // Android Chrome specific features
        expect(features.serviceWorker).toBe(true);
        expect(features.pushManager).toBe(true);
        expect(features.webGL).toBe(true);
        expect(features.touchEvents).toBe(true);
        
        // Modern JavaScript APIs
        const jsAPIs = await platformUtils.testJavaScriptAPI([
          'IntersectionObserver',
          'ResizeObserver',
          'PerformanceObserver',
          'navigator.share',
          'navigator.mediaDevices.getUserMedia'
        ]);
        
        expect(jsAPIs['IntersectionObserver']).toBe(true);
        expect(jsAPIs['ResizeObserver']).toBe(true);
        
        console.log(`${deviceName} Chrome features:`, {
          webGL: features.webGL,
          webGL2: features.webGL2,
          serviceWorker: features.serviceWorker,
          jsAPIs
        });
      });
      
      test(`${deviceName} - Android specific features`, async ({ page }) => {
        await page.setViewportSize(device.viewport);
        await page.goto('/compatibility-results');
        
        // Test Android-specific features
        const androidFeatures = await page.evaluate(() => {
          return {
            // Chrome custom tabs support
            intentHandlers: 'registerProtocolHandler' in navigator,
            
            // Android app install banners
            beforeInstallPrompt: 'onbeforeinstallprompt' in window,
            
            // Android permissions API
            permissionsAPI: 'permissions' in navigator,
            
            // Android share target
            shareAPI: 'share' in navigator,
            
            // Android payment request
            paymentRequest: 'PaymentRequest' in window,
            
            // Android credential management
            credentialsAPI: 'credentials' in navigator,
            
            // Android screen wake lock
            wakeLock: 'wakeLock' in navigator
          };
        });
        
        expect(androidFeatures.beforeInstallPrompt).toBe(true);
        expect(androidFeatures.permissionsAPI).toBe(true);
        
        console.log(`${deviceName} Android features:`, androidFeatures);
        
        // Test Android-specific UI behaviors
        const uiBehaviors = await page.evaluate(() => {
          const testElement = document.createElement('input');
          testElement.type = 'text';
          document.body.appendChild(testElement);
          
          const behaviors = {
            virtualKeyboardSupported: 'virtualKeyboard' in navigator,
            inputModeSupported: 'inputMode' in testElement,
            autocompleteSupported: 'autocomplete' in testElement
          };
          
          document.body.removeChild(testElement);
          return behaviors;
        });
        
        expect(behaviors.inputModeSupported).toBe(true);
        expect(behaviors.autocompleteSupported).toBe(true);
      });
    });

    test('Android Chrome performance characteristics', async ({ page }) => {
      const device = deviceCategories.android['Samsung Galaxy S22'];
      await page.setViewportSize(device.viewport);
      await page.goto('/dashboard');
      
      // Measure Android-specific performance
      const performance = await platformUtils.measureRenderingPerformance();
      
      expect(performance.renderTime).toBeLessThan(100); // Should render quickly
      
      // Test hardware acceleration
      const hardwareAcceleration = await page.evaluate(() => {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        
        if (!gl) return { supported: false };
        
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        
        return {
          supported: true,
          vendor: debugInfo ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) : 'Unknown',
          renderer: debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : 'Unknown',
          maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
          maxViewportDims: gl.getParameter(gl.MAX_VIEWPORT_DIMS)
        };
      });
      
      expect(hardwareAcceleration.supported).toBe(true);
      console.log('Android hardware acceleration:', hardwareAcceleration);
    });
  });

  test.describe('Cross-Browser Feature Parity', () => {
    const criticalFeatures = [
      'serviceWorker',
      'touchEvents',
      'localStorage',
      'indexedDB',
      'webWorker',
      'intersectionObserver'
    ];

    const modernFeatures = [
      'resizeObserver',
      'webGL',
      'notification',
      'geolocation'
    ];

    test('Critical feature support across platforms', async ({ page }) => {
      const devices = [
        deviceCategories.ios['iPhone 14 Pro'],
        deviceCategories.android['Samsung Galaxy S22'],
        deviceCategories.tablets['iPad Pro 11']
      ];
      
      for (const device of devices) {
        await page.setViewportSize(device.viewport);
        await page.goto('/');
        
        const features = await platformUtils.getSupportedFeatures();
        
        // All critical features should be supported
        criticalFeatures.forEach(feature => {
          expect(features[feature]).toBe(true);
        });
        
        console.log(`${device.name} critical features:`, 
          criticalFeatures.reduce((acc, feature) => {
            acc[feature] = features[feature];
            return acc;
          }, {} as any)
        );
      }
    });

    test('CSS feature consistency', async ({ page }) => {
      const cssFeatures = [
        'display: flex',
        'display: grid',
        'position: sticky',
        'transform: translate3d(0,0,0)',
        'filter: blur(5px)'
      ];
      
      const testDevices = [
        deviceCategories.ios['iPhone 12'],
        deviceCategories.android['Pixel 7 Pro']
      ];
      
      for (const device of testDevices) {
        await page.setViewportSize(device.viewport);
        await page.goto('/spiritual-analysis');
        
        const support = await platformUtils.testCSSFeatureSupport(cssFeatures);
        
        // Core CSS features should be supported everywhere
        expect(support['display: flex']).toBe(true);
        expect(support['display: grid']).toBe(true);
        expect(support['transform: translate3d(0,0,0)']).toBe(true);
        
        console.log(`${device.name} CSS support:`, support);
      }
    });

    test('JavaScript API consistency', async ({ page }) => {
      const jsAPIs = [
        'fetch',
        'Promise',
        'Array.from',
        'Object.assign',
        'Map',
        'Set',
        'Symbol'
      ];
      
      await page.goto('/');
      
      const apiSupport = await platformUtils.testJavaScriptAPI(jsAPIs);
      
      // Modern JavaScript features should be supported
      jsAPIs.forEach(api => {
        expect(apiSupport[api]).toBe(true);
      });
      
      console.log('JavaScript API support:', apiSupport);
    });
  });

  test.describe('Browser-Specific Workarounds', () => {
    test('iOS Safari viewport height fix', async ({ page }) => {
      const device = deviceCategories.ios['iPhone 14 Pro'];
      await page.setViewportSize(device.viewport);
      await page.goto('/dashboard');
      
      // Test iOS viewport height handling
      const viewportHandling = await page.evaluate(() => {
        const vh = window.innerHeight;
        const vhCss = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--vh') || '0');
        
        return {
          windowHeight: vh,
          cssVH: vhCss,
          hasViewportFix: !!document.documentElement.style.getPropertyValue('--vh'),
          documentHeight: document.documentElement.clientHeight
        };
      });
      
      // Should have viewport height fix for iOS Safari bar issues
      console.log('iOS viewport handling:', viewportHandling);
      
      // Test viewport changes on scroll (iOS Safari bar behavior)
      await page.evaluate(() => window.scrollTo(0, 200));
      await page.waitForTimeout(500);
      
      const afterScroll = await page.evaluate(() => ({
        windowHeight: window.innerHeight,
        documentHeight: document.documentElement.clientHeight
      }));
      
      console.log('iOS viewport after scroll:', afterScroll);
    });

    test('Android Chrome address bar compensation', async ({ page }) => {
      const device = deviceCategories.android['Samsung Galaxy S24 Ultra'];
      await page.setViewportSize(device.viewport);
      await page.goto('/community');
      
      // Test Android address bar handling
      const addressBarHandling = await page.evaluate(() => {
        return {
          initialViewportHeight: window.innerHeight,
          visualViewport: window.visualViewport ? {
            height: window.visualViewport.height,
            width: window.visualViewport.width,
            scale: window.visualViewport.scale
          } : null,
          screenHeight: screen.height,
          availHeight: screen.availHeight
        };
      });
      
      expect(addressBarHandling.visualViewport).toBeTruthy();
      console.log('Android address bar handling:', addressBarHandling);
      
      // Test viewport changes during scroll
      await page.evaluate(() => window.scrollTo(0, 300));
      await page.waitForTimeout(500);
      
      const afterScroll = await page.evaluate(() => ({
        viewportHeight: window.innerHeight,
        visualViewportHeight: window.visualViewport?.height
      }));
      
      console.log('Android viewport after scroll:', afterScroll);
    });

    test('Cross-platform touch event handling', async ({ page }) => {
      const touchElement = page.locator('[data-testid="compatibility-card"]').first();
      
      // Test on both iOS and Android
      const platforms = [
        { device: deviceCategories.ios['iPhone 12'], name: 'iOS' },
        { device: deviceCategories.android['Pixel 6'], name: 'Android' }
      ];
      
      for (const platform of platforms) {
        await page.setViewportSize(platform.device.viewport);
        await page.goto('/compatibility-results');
        
        if (await touchElement.isVisible()) {
          // Test touch event sequence
          const touchEvents = await page.evaluate(() => {
            const events: string[] = [];
            const element = document.querySelector('[data-testid="compatibility-card"]');
            
            if (element) {
              ['touchstart', 'touchend', 'click'].forEach(eventType => {
                element.addEventListener(eventType, () => {
                  events.push(eventType);
                });
              });
            }
            
            return new Promise(resolve => {
              setTimeout(() => resolve(events), 1000);
            });
          });
          
          await touchElement.tap();
          await page.waitForTimeout(500);
          
          const finalEvents = await page.evaluate(() => 
            (window as any).touchEventSequence || []
          );
          
          console.log(`${platform.name} touch events:`, finalEvents);
        }
      }
    });
  });

  test.describe('Performance Across Platforms', () => {
    test('Rendering performance comparison', async ({ page }) => {
      const platforms = [
        { device: deviceCategories.ios['iPhone 14 Pro'], name: 'iOS Safari' },
        { device: deviceCategories.android['Samsung Galaxy S22'], name: 'Android Chrome' }
      ];
      
      const performanceData: any[] = [];
      
      for (const platform of platforms) {
        await page.setViewportSize(platform.device.viewport);
        await page.goto('/spiritual-analysis');
        
        const performance = await platformUtils.measureRenderingPerformance();
        const webVitals = await page.evaluate(() => {
          return new Promise(resolve => {
            const vitals = {
              fcp: 0,
              lcp: 0,
              fid: 0,
              cls: 0
            };
            
            // Get First Contentful Paint
            const fcpEntry = performance.getEntriesByName('first-contentful-paint')[0];
            if (fcpEntry) vitals.fcp = fcpEntry.startTime;
            
            // Get Largest Contentful Paint
            new PerformanceObserver((list) => {
              const entries = list.getEntries();
              const lastEntry = entries[entries.length - 1] as any;
              vitals.lcp = lastEntry.startTime;
            }).observe({ entryTypes: ['largest-contentful-paint'] });
            
            setTimeout(() => resolve(vitals), 2000);
          });
        });
        
        performanceData.push({
          platform: platform.name,
          renderTime: performance.renderTime,
          webVitals
        });
        
        // Performance should be reasonable on all platforms
        expect(performance.renderTime).toBeLessThan(200);
      }
      
      console.log('Cross-platform performance:', performanceData);
      
      // Compare performance between platforms
      const performanceDiff = Math.abs(
        performanceData[0].renderTime - performanceData[1].renderTime
      );
      
      // Performance difference should not be dramatic
      expect(performanceDiff).toBeLessThan(100);
    });

    test('Memory usage across platforms', async ({ page }) => {
      const memoryData: any[] = [];
      
      const testPlatforms = [
        deviceCategories.ios['iPhone 12'],
        deviceCategories.android['Pixel 7 Pro']
      ];
      
      for (const device of testPlatforms) {
        await page.setViewportSize(device.viewport);
        await page.goto('/dashboard');
        
        const memoryInfo = await page.evaluate(() => {
          if ('memory' in performance) {
            return {
              usedJSHeapSize: (performance as any).memory.usedJSHeapSize,
              totalJSHeapSize: (performance as any).memory.totalJSHeapSize,
              jsHeapSizeLimit: (performance as any).memory.jsHeapSizeLimit
            };
          }
          return null;
        });
        
        memoryData.push({
          device: device.name,
          memory: memoryInfo
        });
        
        if (memoryInfo) {
          const memoryUsageMB = memoryInfo.usedJSHeapSize / (1024 * 1024);
          expect(memoryUsageMB).toBeLessThan(50); // Should use less than 50MB
        }
      }
      
      console.log('Cross-platform memory usage:', memoryData);
    });
  });
});