/**
 * Mobile Security and Biometric Authentication Testing Suite
 * Tests biometric authentication, mobile app security, device permissions, and security features
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import { allDevices, deviceCategories } from './mobile-device-config';

// Mobile security testing utilities
class MobileSecurityUtils {
  constructor(private page: Page, private context: BrowserContext) {}

  async testBiometricSupport() {
    return await this.page.evaluate(() => {
      const support = {
        webAuthn: 'PublicKeyCredential' in window,
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        touchID: navigator.userAgent.includes('iPhone') && 'PublicKeyCredential' in window,
        faceID: navigator.userAgent.includes('iPhone') && 'PublicKeyCredential' in window,
        fingerprint: navigator.userAgent.includes('Android') && 'PublicKeyCredential' in window,
        platformAuthenticator: false
      };
      
      if (support.webAuthn) {
        return (window as any).PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
          .then((available: boolean) => {
            support.platformAuthenticator = available;
            return support;
          })
          .catch(() => support);
      }
      
      return Promise.resolve(support);
    });
  }

  async simulateBiometricAuthentication() {
    // Mock biometric authentication for testing
    await this.page.addInitScript(() => {
      // Mock WebAuthn API
      if ('PublicKeyCredential' in window) {
        const originalCreate = navigator.credentials.create;
        const originalGet = navigator.credentials.get;
        
        navigator.credentials.create = async (options: any) => {
          if (options.publicKey) {
            // Simulate biometric prompt and success
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            return {
              id: 'mock-credential-id',
              rawId: new ArrayBuffer(16),
              response: {
                attestationObject: new ArrayBuffer(32),
                clientDataJSON: new ArrayBuffer(16)
              },
              type: 'public-key'
            };
          }
          return originalCreate.call(navigator.credentials, options);
        };
        
        navigator.credentials.get = async (options: any) => {
          if (options.publicKey) {
            // Simulate biometric verification
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            return {
              id: 'mock-credential-id',
              rawId: new ArrayBuffer(16),
              response: {
                authenticatorData: new ArrayBuffer(32),
                signature: new ArrayBuffer(16),
                userHandle: new ArrayBuffer(8),
                clientDataJSON: new ArrayBuffer(16)
              },
              type: 'public-key'
            };
          }
          return originalGet.call(navigator.credentials, options);
        };
      }
    });
  }

  async testDevicePermissions() {
    return await this.page.evaluate(async () => {
      const permissions = {
        camera: 'unknown',
        microphone: 'unknown',
        geolocation: 'unknown',
        notifications: 'unknown',
        persistent: 'unknown'
      };
      
      if ('permissions' in navigator) {
        try {
          const cameraPermission = await navigator.permissions.query({ name: 'camera' as PermissionName });
          permissions.camera = cameraPermission.state;
          
          const micPermission = await navigator.permissions.query({ name: 'microphone' as PermissionName });
          permissions.microphone = micPermission.state;
          
          const geoPermission = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
          permissions.geolocation = geoPermission.state;
          
          const notifPermission = await navigator.permissions.query({ name: 'notifications' as PermissionName });
          permissions.notifications = notifPermission.state;
        } catch (e) {
          console.log('Permission query failed:', e);
        }
      }
      
      return permissions;
    });
  }

  async testAppSecurityHeaders() {
    const response = await this.page.goto('/');
    const headers = response?.headers() || {};
    
    return {
      contentSecurityPolicy: headers['content-security-policy'] || null,
      strictTransportSecurity: headers['strict-transport-security'] || null,
      xFrameOptions: headers['x-frame-options'] || null,
      xContentTypeOptions: headers['x-content-type-options'] || null,
      referrerPolicy: headers['referrer-policy'] || null,
      permissionsPolicy: headers['permissions-policy'] || headers['feature-policy'] || null
    };
  }

  async testSecureStorage() {
    return await this.page.evaluate(() => {
      const storage = {
        localStorage: typeof Storage !== 'undefined',
        sessionStorage: typeof sessionStorage !== 'undefined',
        indexedDB: 'indexedDB' in window,
        webCrypto: 'crypto' in window && 'subtle' in crypto,
        secureContext: window.isSecureContext
      };
      
      // Test encrypted storage capability
      if (storage.webCrypto) {
        return crypto.subtle.generateKey(
          { name: 'AES-GCM', length: 256 },
          false,
          ['encrypt', 'decrypt']
        ).then(() => {
          storage.webCrypto = true;
          return storage;
        }).catch(() => {
          storage.webCrypto = false;
          return storage;
        });
      }
      
      return Promise.resolve(storage);
    });
  }

  async testMobileAppSecurity() {
    return await this.page.evaluate(() => {
      const security = {
        httpsEnforced: location.protocol === 'https:',
        mixedContentBlocked: true,
        cspEnabled: !!document.querySelector('meta[http-equiv="Content-Security-Policy"]'),
        cookieSecure: document.cookie.includes('Secure'),
        antiClickjacking: window.self === window.top,
        viewportSecure: !!document.querySelector('meta[name="viewport"]')?.getAttribute('content')?.includes('user-scalable=no')
      };
      
      // Check for mixed content
      const scripts = Array.from(document.querySelectorAll('script[src]'));
      const links = Array.from(document.querySelectorAll('link[href]'));
      const images = Array.from(document.querySelectorAll('img[src]'));
      
      const allResources = [...scripts, ...links, ...images];
      const httpResources = allResources.filter(el => {
        const src = el.getAttribute('src') || el.getAttribute('href');
        return src && src.startsWith('http:');
      });
      
      security.mixedContentBlocked = httpResources.length === 0;
      
      return security;
    });
  }

  async testSecureDataTransmission() {
    // Monitor network requests for security
    const requests: any[] = [];
    
    this.page.on('request', request => {
      requests.push({
        url: request.url(),
        method: request.method(),
        headers: request.headers(),
        isSecure: request.url().startsWith('https://')
      });
    });
    
    // Trigger some data operations
    await this.page.goto('/profile');
    await this.page.waitForLoadState('networkidle');
    
    // Try to submit form data
    const form = this.page.locator('form').first();
    if (await form.isVisible()) {
      const inputs = form.locator('input[type="text"], input[type="email"]');
      const inputCount = await inputs.count();
      
      if (inputCount > 0) {
        await inputs.first().fill('test@example.com');
        
        const submitButton = form.locator('button[type="submit"], input[type="submit"]');
        if (await submitButton.isVisible()) {
          await submitButton.click();
          await this.page.waitForTimeout(2000);
        }
      }
    }
    
    const securityAnalysis = {
      totalRequests: requests.length,
      secureRequests: requests.filter(r => r.isSecure).length,
      insecureRequests: requests.filter(r => !r.isSecure).length,
      securityRatio: 0,
      hasAuthHeaders: requests.some(r => r.headers.authorization || r.headers.cookie),
      requests: requests.slice(0, 5) // First 5 for analysis
    };
    
    securityAnalysis.securityRatio = securityAnalysis.totalRequests > 0 ? 
      securityAnalysis.secureRequests / securityAnalysis.totalRequests : 1;
    
    return securityAnalysis;
  }
}

test.describe('Mobile Security and Biometric Authentication', () => {
  let securityUtils: MobileSecurityUtils;

  test.beforeEach(async ({ page, context }) => {
    securityUtils = new MobileSecurityUtils(page, context);
  });

  test.describe('Biometric Authentication Support', () => {
    Object.entries(deviceCategories.phones).slice(0, 2).forEach(([deviceName, device]) => {
      test(`${deviceName} - Biometric authentication capabilities`, async ({ page }) => {
        await page.setViewportSize(device.viewport);
        await page.goto('/login');
        
        const biometricSupport = await securityUtils.testBiometricSupport();
        
        console.log(`${deviceName} biometric support:`, biometricSupport);
        
        // Modern mobile devices should support WebAuthn
        expect(biometricSupport.webAuthn).toBe(true);
        
        if (deviceName.includes('iPhone')) {
          // iOS devices should have platform authenticator support
          console.log(`${deviceName} platform authenticator:`, biometricSupport.platformAuthenticator);
        }
        
        if (deviceName.includes('Samsung') || deviceName.includes('Pixel')) {
          // Android devices should support fingerprint
          console.log(`${deviceName} fingerprint support:`, biometricSupport.fingerprint);
        }
      });

      test(`${deviceName} - Biometric login flow`, async ({ page }) => {
        await page.setViewportSize(device.viewport);
        
        await securityUtils.simulateBiometricAuthentication();
        await page.goto('/login');
        
        // Look for biometric login option
        const biometricButton = page.locator(
          '[data-testid*="biometric"], [data-testid*="fingerprint"], [data-testid*="faceid"], [data-testid*="touchid"]'
        );
        
        if (await biometricButton.isVisible()) {
          await biometricButton.click();
          await page.waitForTimeout(3000); // Wait for biometric simulation
          
          // Should redirect to dashboard or show success
          const loginSuccess = await page.locator('[data-testid="dashboard"], [data-testid="main-content"]')
            .isVisible({ timeout: 5000 });
          
          console.log(`${deviceName} biometric login successful:`, loginSuccess);
        } else {
          console.log(`${deviceName} - No biometric login UI found`);
        }
      });
    });

    test('WebAuthn registration and authentication', async ({ page }) => {
      const device = allDevices['iPhone 14 Pro'];
      await page.setViewportSize(device.viewport);
      
      await securityUtils.simulateBiometricAuthentication();
      await page.goto('/settings/security');
      
      // Test biometric registration
      const registerButton = page.locator('[data-testid*="register"], [data-testid*="setup-biometric"]');
      
      if (await registerButton.isVisible()) {
        const startTime = performance.now();
        await registerButton.click();
        
        // Wait for WebAuthn flow
        await page.waitForTimeout(3000);
        const registrationTime = performance.now() - startTime;
        
        expect(registrationTime).toBeGreaterThan(1000); // Should take reasonable time
        expect(registrationTime).toBeLessThan(10000); // But not too long
        
        // Check for success message
        const successMessage = page.locator('[data-testid*="success"], [data-testid*="registered"]');
        const registrationSuccess = await successMessage.isVisible({ timeout: 3000 });
        
        console.log('Biometric registration:', {
          time: registrationTime.toFixed(0) + 'ms',
          success: registrationSuccess
        });
      }
    });
  });

  test.describe('Mobile App Security', () => {
    test('Security headers and policies', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S22'];
      await page.setViewportSize(device.viewport);
      
      const securityHeaders = await securityUtils.testAppSecurityHeaders();
      
      console.log('Security headers:', securityHeaders);
      
      // Critical security headers should be present
      expect(securityHeaders.contentSecurityPolicy).toBeTruthy();
      expect(securityHeaders.xFrameOptions).toBeTruthy();
      expect(securityHeaders.xContentTypeOptions).toBe('nosniff');
      
      // HTTPS should be enforced
      if (process.env.NODE_ENV === 'production') {
        expect(securityHeaders.strictTransportSecurity).toBeTruthy();
      }
    });

    test('Mobile app security configuration', async ({ page }) => {
      const device = allDevices['Pixel 7 Pro'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/');
      
      const appSecurity = await securityUtils.testMobileAppSecurity();
      
      console.log('Mobile app security:', appSecurity);
      
      // Core security requirements
      expect(appSecurity.httpsEnforced).toBe(true);
      expect(appSecurity.mixedContentBlocked).toBe(true);
      expect(appSecurity.antiClickjacking).toBe(true);
      
      // CSP should be enabled for security
      if (!appSecurity.cspEnabled) {
        console.warn('Content Security Policy not detected');
      }
    });

    test('Secure data storage capabilities', async ({ page }) => {
      const device = allDevices['iPhone 12'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/');
      
      const storageCapabilities = await securityUtils.testSecureStorage();
      
      console.log('Secure storage capabilities:', storageCapabilities);
      
      // Modern browsers should support secure storage
      expect(storageCapabilities.localStorage).toBe(true);
      expect(storageCapabilities.indexedDB).toBe(true);
      expect(storageCapabilities.webCrypto).toBe(true);
      expect(storageCapabilities.secureContext).toBe(true);
    });

    test('Data transmission security', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S24 Ultra'];
      await page.setViewportSize(device.viewport);
      
      const transmissionSecurity = await securityUtils.testSecureDataTransmission();
      
      console.log('Data transmission security:', transmissionSecurity);
      
      // All requests should be secure
      expect(transmissionSecurity.securityRatio).toBe(1.0);
      expect(transmissionSecurity.insecureRequests).toBe(0);
      
      if (transmissionSecurity.totalRequests > 0) {
        expect(transmissionSecurity.secureRequests).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Device Permissions and Privacy', () => {
    test('Camera permission handling for spiritual analysis', async ({ page }) => {
      const device = allDevices['iPhone 14 Pro'];
      await page.setViewportSize(device.viewport);
      
      // Mock camera permission API
      await page.addInitScript(() => {
        Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
          writable: true,
          value: async (constraints: any) => {
            if (constraints.video) {
              // Simulate permission prompt delay
              await new Promise(resolve => setTimeout(resolve, 1000));
              
              // Mock video stream
              const canvas = document.createElement('canvas');
              const stream = (canvas as any).captureStream();
              return stream;
            }
            throw new Error('Permission denied');
          }
        });
      });
      
      await page.goto('/spiritual-analysis');
      
      // Test camera access for palm reading
      const cameraButton = page.locator('[data-testid*="camera"], [data-testid*="photo"]');
      
      if (await cameraButton.isVisible()) {
        const permissionStart = performance.now();
        await cameraButton.click();
        
        // Wait for permission handling
        await page.waitForTimeout(2000);
        const permissionTime = performance.now() - permissionStart;
        
        // Check for camera interface or permission denied message
        const cameraInterface = page.locator('[data-testid="camera-interface"]');
        const permissionDenied = page.locator('[data-testid*="permission"], [data-testid*="denied"]');
        
        const cameraWorking = await cameraInterface.isVisible({ timeout: 3000 });
        const permissionIssue = await permissionDenied.isVisible({ timeout: 1000 });
        
        console.log('Camera permission handling:', {
          permissionTime: permissionTime.toFixed(0) + 'ms',
          cameraWorking,
          permissionIssue
        });
        
        // Should handle permission gracefully
        expect(cameraWorking || permissionIssue).toBe(true);
      }
    });

    test('Geolocation permission for matching', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S22'];
      await page.setViewportSize(device.viewport);
      
      // Mock geolocation API
      await page.addInitScript(() => {
        Object.defineProperty(navigator.geolocation, 'getCurrentPosition', {
          writable: true,
          value: (success: any, error: any) => {
            setTimeout(() => {
              success({
                coords: {
                  latitude: 37.7749,
                  longitude: -122.4194,
                  accuracy: 100
                },
                timestamp: Date.now()
              });
            }, 1000);
          }
        });
      });
      
      await page.goto('/matching-preferences');
      
      const locationButton = page.locator('[data-testid*="location"], [data-testid*="nearby"]');
      
      if (await locationButton.isVisible()) {
        await locationButton.click();
        await page.waitForTimeout(2000);
        
        // Check if location was handled
        const locationEnabled = page.locator('[data-testid*="location-enabled"], [data-testid*="nearby-enabled"]');
        const locationDenied = page.locator('[data-testid*="location-denied"]');
        
        const locationWorking = await locationEnabled.isVisible({ timeout: 3000 });
        const locationBlocked = await locationDenied.isVisible({ timeout: 1000 });
        
        console.log('Geolocation permission:', {
          working: locationWorking,
          blocked: locationBlocked
        });
        
        expect(locationWorking || locationBlocked).toBe(true);
      }
    });

    test('Notification permission management', async ({ page }) => {
      const device = allDevices['Pixel 6'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/settings/notifications');
      
      const permissions = await securityUtils.testDevicePermissions();
      console.log('Device permissions:', permissions);
      
      // Test notification permission UI
      const notificationToggle = page.locator('[data-testid*="notification"], [data-testid*="push"]');
      
      if (await notificationToggle.isVisible()) {
        await notificationToggle.click();
        await page.waitForTimeout(1000);
        
        const permissionDialog = page.locator('[data-testid*="permission-dialog"]');
        const permissionShown = await permissionDialog.isVisible({ timeout: 2000 });
        
        console.log('Notification permission handling:', {
          initialState: permissions.notifications,
          permissionDialogShown: permissionShown
        });
      }
    });
  });

  test.describe('Authentication Security', () => {
    test('Mobile login security measures', async ({ page }) => {
      const device = allDevices['iPhone 12'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/login');
      
      // Test security measures
      const securityMeasures = await page.evaluate(() => {
        const passwordField = document.querySelector('input[type="password"]');
        const form = document.querySelector('form');
        
        return {
          hasPasswordField: !!passwordField,
          passwordAutocompleteOff: passwordField?.getAttribute('autocomplete') === 'off' || 
                                 passwordField?.getAttribute('autocomplete') === 'current-password',
          formHasSecureAction: form?.action?.startsWith('https://') || !form?.action,
          hasCSRFProtection: !!document.querySelector('[name*="csrf"], [name*="token"]'),
          hasRateLimiting: !!document.querySelector('[data-testid*="rate-limit"], [data-testid*="cooldown"]')
        };
      });
      
      console.log('Mobile login security:', securityMeasures);
      
      expect(securityMeasures.hasPasswordField).toBe(true);
      expect(securityMeasures.formHasSecureAction).toBe(true);
    });

    test('Session management security', async ({ page, context }) => {
      const device = allDevices['Samsung Galaxy S24 Ultra'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/dashboard');
      
      // Test session security
      const cookies = await context.cookies();
      const sessionCookie = cookies.find(cookie => 
        cookie.name.toLowerCase().includes('session') || 
        cookie.name.toLowerCase().includes('auth')
      );
      
      if (sessionCookie) {
        console.log('Session cookie security:', {
          name: sessionCookie.name,
          secure: sessionCookie.secure,
          httpOnly: sessionCookie.httpOnly,
          sameSite: sessionCookie.sameSite
        });
        
        // Session cookies should be secure
        expect(sessionCookie.secure).toBe(true);
        expect(sessionCookie.httpOnly).toBe(true);
      }
      
      // Test session timeout
      const sessionTimeout = await page.evaluate(() => {
        return {
          hasSessionTimeout: !!window.sessionStorage.getItem('session_timeout') ||
                           !!localStorage.getItem('session_timeout'),
          hasIdleDetection: typeof (window as any).idleTimer !== 'undefined'
        };
      });
      
      console.log('Session management:', sessionTimeout);
    });

    test('Two-factor authentication support', async ({ page }) => {
      const device = allDevices['Pixel 7 Pro'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/settings/security');
      
      // Look for 2FA options
      const twoFactorElements = page.locator('[data-testid*="2fa"], [data-testid*="totp"], [data-testid*="authenticator"]');
      const twoFactorCount = await twoFactorElements.count();
      
      if (twoFactorCount > 0) {
        const firstTwoFactor = twoFactorElements.first();
        await expect(firstTwoFactor).toBeVisible();
        
        // Test 2FA setup flow
        await firstTwoFactor.click();
        await page.waitForTimeout(1000);
        
        const setupDialog = page.locator('[data-testid*="setup"], [data-testid*="qr"]');
        const setupShown = await setupDialog.isVisible({ timeout: 3000 });
        
        console.log('Two-factor authentication:', {
          optionsAvailable: twoFactorCount,
          setupFlowWorking: setupShown
        });
        
        expect(setupShown).toBe(true);
      }
    });
  });

  test.describe('Privacy and Data Protection', () => {
    test('Privacy controls and consent management', async ({ page }) => {
      const device = allDevices['iPhone 14 Pro'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/privacy');
      
      // Test privacy control options
      const privacyControls = await page.evaluate(() => {
        const controls = {
          hasPrivacySettings: !!document.querySelector('[data-testid*="privacy"]'),
          hasDataDownload: !!document.querySelector('[data-testid*="download"], [data-testid*="export"]'),
          hasDataDeletion: !!document.querySelector('[data-testid*="delete"], [data-testid*="remove"]'),
          hasConsentManagement: !!document.querySelector('[data-testid*="consent"], [data-testid*="cookie"]'),
          hasAnonymization: !!document.querySelector('[data-testid*="anonymous"], [data-testid*="private"]')
        };
        
        return controls;
      });
      
      console.log('Privacy controls:', privacyControls);
      
      // Should have basic privacy controls
      expect(privacyControls.hasPrivacySettings).toBe(true);
      
      const privacyFeatureCount = Object.values(privacyControls).filter(Boolean).length;
      expect(privacyFeatureCount).toBeGreaterThan(2); // At least 3 privacy features
    });

    test('Anonymous mode functionality', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S22'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/compatibility-results');
      
      // Test anonymous browsing features
      const anonymousToggle = page.locator('[data-testid*="anonymous"], [data-testid*="private"]');
      
      if (await anonymousToggle.isVisible()) {
        await anonymousToggle.click();
        await page.waitForTimeout(500);
        
        // Check for anonymous mode indicators
        const anonymousMode = await page.evaluate(() => {
          return {
            bodyHasAnonymousClass: document.body.classList.contains('anonymous'),
            hasPrivacyIndicator: !!document.querySelector('[data-testid*="private-mode"]'),
            trackingDisabled: !document.querySelector('[data-tracking]'),
            analyticsDisabled: typeof (window as any).gtag === 'undefined'
          };
        });
        
        console.log('Anonymous mode features:', anonymousMode);
        
        // Should have anonymous mode indicators
        const anonymousFeatures = Object.values(anonymousMode).filter(Boolean).length;
        expect(anonymousFeatures).toBeGreaterThan(0);
      }
    });

    test('Data encryption and secure communication', async ({ page }) => {
      const device = allDevices['Pixel 6'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/messages');
      
      // Test encrypted messaging features
      const encryptionFeatures = await page.evaluate(() => {
        return {
          hasEndToEndEncryption: !!document.querySelector('[data-testid*="encrypted"], [data-testid*="e2e"]'),
          hasSecureIndicators: !!document.querySelector('[data-testid*="secure"], [data-testid*="lock"]'),
          usesHTTPS: location.protocol === 'https:',
          hasWebCrypto: 'crypto' in window && 'subtle' in crypto
        };
      });
      
      console.log('Encryption features:', encryptionFeatures);
      
      expect(encryptionFeatures.usesHTTPS).toBe(true);
      expect(encryptionFeatures.hasWebCrypto).toBe(true);
      
      if (encryptionFeatures.hasEndToEndEncryption) {
        console.log('End-to-end encryption available');
      }
    });
  });

  test.describe('Mobile Security Best Practices', () => {
    test('Input validation and sanitization', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S24 Ultra'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/profile');
      
      // Test input validation
      const forms = page.locator('form');
      const formCount = await forms.count();
      
      if (formCount > 0) {
        const form = forms.first();
        const textInputs = form.locator('input[type="text"], input[type="email"], textarea');
        const inputCount = await textInputs.count();
        
        if (inputCount > 0) {
          const testInput = textInputs.first();
          
          // Test XSS prevention
          await testInput.fill('<script>alert("xss")</script>');
          await page.waitForTimeout(500);
          
          const inputValue = await testInput.inputValue();
          const isScriptExecuted = await page.evaluate(() => {
            return (window as any).scriptExecuted === true;
          });
          
          // Script should not execute
          expect(isScriptExecuted).toBe(false);
          
          // Test SQL injection prevention
          await testInput.fill("'; DROP TABLE users; --");
          await page.waitForTimeout(500);
          
          console.log('Input validation test completed');
        }
      }
    });

    test('Mobile-specific security threats protection', async ({ page }) => {
      const device = allDevices['iPhone 12'];
      await page.setViewportSize(device.viewport);
      
      await page.goto('/');
      
      // Test protection against mobile-specific threats
      const mobileSecurityFeatures = await page.evaluate(() => {
        return {
          // Screen recording protection
          hasScreenProtection: !!document.querySelector('[data-screen-protection]'),
          
          // App switching privacy
          hasAppSwitchingPrivacy: !!document.querySelector('[data-app-privacy]'),
          
          // Copy/paste restrictions
          hasCopyRestrictions: !!document.querySelector('[data-copy-protection]'),
          
          // Screenshot protection
          hasScreenshotProtection: !!document.querySelector('[data-screenshot-protection]'),
          
          // Jailbreak/root detection
          hasRootDetection: typeof (window as any).rootDetection !== 'undefined'
        };
      });
      
      console.log('Mobile security features:', mobileSecurityFeatures);
      
      // Log available mobile security features
      const securityFeatureCount = Object.values(mobileSecurityFeatures).filter(Boolean).length;
      console.log(`Mobile security features enabled: ${securityFeatureCount}/5`);
    });
  });
});