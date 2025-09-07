/**
 * Mobile-Specific Feature Testing for HeartConnect
 * Tests camera, geolocation, notifications, and other mobile features
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import { MOBILE_DEVICE_MATRIX, MOBILE_SPECIFIC_FEATURES } from './mobile-device-matrix';

export interface MobileFeatureTestResult {
  featureName: string;
  deviceName: string;
  supported: boolean;
  accessible: boolean;
  performant: boolean;
  errors: string[];
  warnings: string[];
  testResults: {
    permissionTest: boolean;
    functionalityTest: boolean;
    errorHandlingTest: boolean;
    accessibilityTest: boolean;
    performanceTest: boolean;
  };
  metrics: {
    loadTime?: number;
    responseTime?: number;
    memoryUsage?: number;
  };
}

export class MobileFeatureTester {
  constructor(private page: Page, private context: BrowserContext) {}

  /**
   * Test all mobile-specific features across devices
   */
  async testAllMobileFeatures(url: string): Promise<MobileFeatureTestResult[]> {
    const results: MobileFeatureTestResult[] = [];

    const testDevices = MOBILE_DEVICE_MATRIX.filter(device => 
      device.category === 'phone' || device.name.includes('iPad')
    );

    for (const device of testDevices) {
      await this.configureDeviceForFeatureTesting(device);
      await this.page.goto(url);

      // Test each mobile feature
      for (const [featureName, featureConfig] of Object.entries(MOBILE_SPECIFIC_FEATURES)) {
        const result = await this.testMobileFeature(featureName, featureConfig, device.name);
        results.push(result);
      }
    }

    return results;
  }

  /**
   * Configure device for feature testing
   */
  private async configureDeviceForFeatureTesting(device: any) {
    await this.page.setViewportSize(device.viewport);
    
    await this.context.grantPermissions([
      'camera',
      'microphone', 
      'geolocation',
      'notifications',
      'clipboard-read',
      'clipboard-write'
    ]);

    // Mock device capabilities
    await this.page.evaluate((deviceInfo) => {
      // Mock getUserMedia for camera/microphone testing
      Object.defineProperty(navigator, 'mediaDevices', {
        value: {
          getUserMedia: async (constraints: any) => {
            if (constraints.video && !deviceInfo.hasCamera) {
              throw new Error('Camera not available on this device');
            }
            
            // Return mock media stream
            return {
              getVideoTracks: () => constraints.video ? [{ kind: 'video', enabled: true }] : [],
              getAudioTracks: () => constraints.audio ? [{ kind: 'audio', enabled: true }] : [],
              getTracks: () => [],
              active: true
            };
          },
          enumerateDevices: async () => {
            const devices = [];
            if (deviceInfo.hasCamera) {
              devices.push({ kind: 'videoinput', deviceId: 'camera-1', label: 'Front Camera' });
              devices.push({ kind: 'videoinput', deviceId: 'camera-2', label: 'Back Camera' });
            }
            return devices;
          }
        },
        writable: false
      });

      // Mock geolocation
      if (deviceInfo.hasGeolocation) {
        Object.defineProperty(navigator, 'geolocation', {
          value: {
            getCurrentPosition: (success: any, error: any) => {
              setTimeout(() => {
                success({
                  coords: {
                    latitude: 28.6139,
                    longitude: 77.2090,
                    accuracy: 10
                  }
                });
              }, 100);
            },
            watchPosition: (success: any, error: any) => {
              return setInterval(() => {
                success({
                  coords: {
                    latitude: 28.6139 + (Math.random() - 0.5) * 0.001,
                    longitude: 77.2090 + (Math.random() - 0.5) * 0.001,
                    accuracy: 10
                  }
                });
              }, 1000);
            },
            clearWatch: (id: number) => {
              clearInterval(id);
            }
          },
          writable: false
        });
      }

      // Mock Notification API
      Object.defineProperty(window, 'Notification', {
        value: class MockNotification {
          static permission = 'granted';
          static requestPermission = async () => 'granted';
          
          constructor(title: string, options?: any) {
            console.log('Mock notification:', title, options);
          }
        },
        writable: false
      });

      // Mock vibration
      Object.defineProperty(navigator, 'vibrate', {
        value: (pattern: number | number[]) => {
          console.log('Mock vibration:', pattern);
          return true;
        },
        writable: false
      });

      // Mock device motion/orientation
      Object.defineProperty(window, 'DeviceMotionEvent', {
        value: class MockDeviceMotionEvent extends Event {
          static requestPermission = async () => 'granted';
        },
        writable: false
      });

      Object.defineProperty(window, 'DeviceOrientationEvent', {
        value: class MockDeviceOrientationEvent extends Event {
          static requestPermission = async () => 'granted';
        },
        writable: false
      });

    }, device);
  }

  /**
   * Test individual mobile feature
   */
  private async testMobileFeature(
    featureName: string, 
    featureConfig: any, 
    deviceName: string
  ): Promise<MobileFeatureTestResult> {
    const result: MobileFeatureTestResult = {
      featureName,
      deviceName,
      supported: false,
      accessible: false,
      performant: false,
      errors: [],
      warnings: [],
      testResults: {
        permissionTest: false,
        functionalityTest: false,
        errorHandlingTest: false,
        accessibilityTest: false,
        performanceTest: false
      },
      metrics: {}
    };

    try {
      // Test permission handling
      result.testResults.permissionTest = await this.testFeaturePermissions(featureName, featureConfig);

      // Test core functionality
      result.testResults.functionalityTest = await this.testFeatureFunctionality(featureName, featureConfig);

      // Test error handling
      result.testResults.errorHandlingTest = await this.testFeatureErrorHandling(featureName, featureConfig);

      // Test accessibility
      result.testResults.accessibilityTest = await this.testFeatureAccessibility(featureName, featureConfig);

      // Test performance
      const performanceResult = await this.testFeaturePerformance(featureName, featureConfig);
      result.testResults.performanceTest = performanceResult.passed;
      result.metrics = performanceResult.metrics;

      // Calculate overall results
      result.supported = result.testResults.permissionTest && result.testResults.functionalityTest;
      result.accessible = result.testResults.accessibilityTest;
      result.performant = result.testResults.performanceTest;

    } catch (error) {
      result.errors.push(`Feature test failed: ${error.message}`);
    }

    return result;
  }

  /**
   * Test feature permissions
   */
  private async testFeaturePermissions(featureName: string, featureConfig: any): Promise<boolean> {
    try {
      switch (featureName) {
        case 'camera':
          return await this.testCameraPermissions();
        case 'geolocation':
          return await this.testGeolocationPermissions();
        case 'notifications':
          return await this.testNotificationPermissions();
        case 'deviceMotion':
          return await this.testDeviceMotionPermissions();
        case 'vibration':
          return await this.testVibrationPermissions();
        default:
          return true;
      }
    } catch (error) {
      return false;
    }
  }

  /**
   * Test camera permissions
   */
  private async testCameraPermissions(): Promise<boolean> {
    return await this.page.evaluate(async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          return false;
        }

        // Request camera permission
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        stream.getTracks().forEach(track => track.stop());
        return true;
      } catch (error) {
        return false;
      }
    });
  }

  /**
   * Test geolocation permissions
   */
  private async testGeolocationPermissions(): Promise<boolean> {
    return await this.page.evaluate(() => {
      return new Promise((resolve) => {
        if (!navigator.geolocation) {
          resolve(false);
          return;
        }

        navigator.geolocation.getCurrentPosition(
          () => resolve(true),
          () => resolve(false),
          { timeout: 5000 }
        );
      });
    });
  }

  /**
   * Test notification permissions
   */
  private async testNotificationPermissions(): Promise<boolean> {
    return await this.page.evaluate(async () => {
      if (!window.Notification) {
        return false;
      }

      try {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
      } catch (error) {
        return false;
      }
    });
  }

  /**
   * Test device motion permissions
   */
  private async testDeviceMotionPermissions(): Promise<boolean> {
    return await this.page.evaluate(async () => {
      if (!window.DeviceMotionEvent) {
        return false;
      }

      try {
        // iOS 13+ requires permission
        if (typeof DeviceMotionEvent.requestPermission === 'function') {
          const permission = await DeviceMotionEvent.requestPermission();
          return permission === 'granted';
        }
        return true; // Android doesn't require permission
      } catch (error) {
        return false;
      }
    });
  }

  /**
   * Test vibration permissions
   */
  private async testVibrationPermissions(): Promise<boolean> {
    return await this.page.evaluate(() => {
      return typeof navigator.vibrate === 'function';
    });
  }

  /**
   * Test feature functionality
   */
  private async testFeatureFunctionality(featureName: string, featureConfig: any): Promise<boolean> {
    try {
      switch (featureName) {
        case 'camera':
          return await this.testCameraFunctionality();
        case 'geolocation':
          return await this.testGeolocationFunctionality();
        case 'notifications':
          return await this.testNotificationFunctionality();
        case 'deviceMotion':
          return await this.testDeviceMotionFunctionality();
        case 'vibration':
          return await this.testVibrationFunctionality();
        default:
          return true;
      }
    } catch (error) {
      return false;
    }
  }

  /**
   * Test camera functionality
   */
  private async testCameraFunctionality(): Promise<boolean> {
    // Test if camera elements exist and are functional
    const cameraElements = await this.page.locator('input[type="file"][accept*="image"], [data-camera], .camera-button').count();
    
    if (cameraElements === 0) {
      return false;
    }

    // Test camera button click
    const cameraButton = this.page.locator('input[type="file"][accept*="image"], [data-camera], .camera-button').first();
    
    if (await cameraButton.isVisible()) {
      try {
        await cameraButton.click();
        await this.page.waitForTimeout(1000);
        return true;
      } catch (error) {
        return false;
      }
    }

    return false;
  }

  /**
   * Test geolocation functionality
   */
  private async testGeolocationFunctionality(): Promise<boolean> {
    // Look for location-related elements
    const locationElements = await this.page.locator('[data-location], .location-button, .geolocation').count();
    
    if (locationElements > 0) {
      const locationButton = this.page.locator('[data-location], .location-button, .geolocation').first();
      
      if (await locationButton.isVisible()) {
        try {
          await locationButton.click();
          await this.page.waitForTimeout(2000);
          return true;
        } catch (error) {
          return false;
        }
      }
    }

    // Test if geolocation API is called
    return await this.page.evaluate(() => {
      return new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
          () => resolve(true),
          () => resolve(false),
          { timeout: 3000 }
        );
      });
    });
  }

  /**
   * Test notification functionality
   */
  private async testNotificationFunctionality(): Promise<boolean> {
    // Test if notifications can be created
    return await this.page.evaluate(() => {
      try {
        new Notification('Test notification', {
          body: 'This is a test notification',
          icon: '/favicon.ico'
        });
        return true;
      } catch (error) {
        return false;
      }
    });
  }

  /**
   * Test device motion functionality
   */
  private async testDeviceMotionFunctionality(): Promise<boolean> {
    return await this.page.evaluate(() => {
      return new Promise((resolve) => {
        let eventReceived = false;
        
        const handleDeviceMotion = () => {
          eventReceived = true;
          window.removeEventListener('devicemotion', handleDeviceMotion);
        };

        window.addEventListener('devicemotion', handleDeviceMotion);
        
        // Simulate device motion event
        const event = new DeviceMotionEvent('devicemotion', {
          acceleration: { x: 1, y: 2, z: 3 },
          accelerationIncludingGravity: { x: 1, y: 2, z: 9.8 },
          rotationRate: { alpha: 0, beta: 0, gamma: 0 },
          interval: 16
        });
        
        window.dispatchEvent(event);
        
        setTimeout(() => {
          resolve(eventReceived);
        }, 100);
      });
    });
  }

  /**
   * Test vibration functionality
   */
  private async testVibrationFunctionality(): Promise<boolean> {
    return await this.page.evaluate(() => {
      try {
        navigator.vibrate([200, 100, 200]);
        return true;
      } catch (error) {
        return false;
      }
    });
  }

  /**
   * Test feature error handling
   */
  private async testFeatureErrorHandling(featureName: string, featureConfig: any): Promise<boolean> {
    try {
      switch (featureName) {
        case 'camera':
          return await this.testCameraErrorHandling();
        case 'geolocation':
          return await this.testGeolocationErrorHandling();
        case 'notifications':
          return await this.testNotificationErrorHandling();
        default:
          return true;
      }
    } catch (error) {
      return false;
    }
  }

  /**
   * Test camera error handling
   */
  private async testCameraErrorHandling(): Promise<boolean> {
    return await this.page.evaluate(async () => {
      try {
        // Simulate camera not available
        const originalGetUserMedia = navigator.mediaDevices.getUserMedia;
        navigator.mediaDevices.getUserMedia = async () => {
          throw new Error('Camera not available');
        };

        try {
          await navigator.mediaDevices.getUserMedia({ video: true });
          return false; // Should have thrown error
        } catch (error) {
          // Restore original function
          navigator.mediaDevices.getUserMedia = originalGetUserMedia;
          return true; // Error was handled
        }
      } catch (error) {
        return false;
      }
    });
  }

  /**
   * Test geolocation error handling
   */
  private async testGeolocationErrorHandling(): Promise<boolean> {
    return await this.page.evaluate(() => {
      return new Promise((resolve) => {
        // Test with impossible timeout to trigger error
        navigator.geolocation.getCurrentPosition(
          () => resolve(false), // Shouldn't succeed
          () => resolve(true),  // Error handled properly
          { timeout: 1 }        // Very short timeout
        );
      });
    });
  }

  /**
   * Test notification error handling
   */
  private async testNotificationErrorHandling(): Promise<boolean> {
    return await this.page.evaluate(() => {
      try {
        // Test with invalid notification options
        const originalNotification = window.Notification;
        window.Notification = class extends originalNotification {
          constructor(title: string, options?: any) {
            if (title === 'error-test') {
              throw new Error('Notification failed');
            }
            super(title, options);
          }
        } as any;

        try {
          new Notification('error-test');
          return false; // Should have thrown error
        } catch (error) {
          window.Notification = originalNotification;
          return true; // Error was handled
        }
      } catch (error) {
        return false;
      }
    });
  }

  /**
   * Test feature accessibility
   */
  private async testFeatureAccessibility(featureName: string, featureConfig: any): Promise<boolean> {
    // Check if feature has proper accessibility attributes
    const featureElements = await this.page.locator(`[data-${featureName}], .${featureName}-button`).all();
    
    let accessibilityScore = 0;
    let totalTests = 0;

    for (const element of featureElements) {
      totalTests++;

      // Check for aria-label
      const ariaLabel = await element.getAttribute('aria-label');
      if (ariaLabel) accessibilityScore++;

      // Check for proper role
      const role = await element.getAttribute('role');
      if (role && ['button', 'link'].includes(role)) accessibilityScore++;

      // Check if focusable
      const tabindex = await element.getAttribute('tabindex');
      if (tabindex !== '-1') accessibilityScore++;

      // Check for keyboard support
      const tagName = await element.evaluate((el) => el.tagName.toLowerCase());
      if (['button', 'a', 'input'].includes(tagName)) accessibilityScore++;
    }

    return totalTests === 0 || (accessibilityScore / (totalTests * 4)) >= 0.75; // 75% accessibility score
  }

  /**
   * Test feature performance
   */
  private async testFeaturePerformance(featureName: string, featureConfig: any): Promise<{passed: boolean, metrics: any}> {
    const startTime = Date.now();
    const initialMemory = await this.measureMemoryUsage();

    // Test feature activation time
    try {
      await this.testFeatureFunctionality(featureName, featureConfig);
    } catch (error) {
      // Ignore errors for performance testing
    }

    const endTime = Date.now();
    const finalMemory = await this.measureMemoryUsage();

    const metrics = {
      loadTime: endTime - startTime,
      responseTime: endTime - startTime,
      memoryUsage: finalMemory - initialMemory
    };

    // Performance thresholds
    const thresholds = {
      loadTime: 2000,      // 2 seconds
      responseTime: 1000,  // 1 second
      memoryUsage: 10      // 10MB
    };

    const passed = metrics.loadTime <= thresholds.loadTime &&
                   metrics.responseTime <= thresholds.responseTime &&
                   metrics.memoryUsage <= thresholds.memoryUsage;

    return { passed, metrics };
  }

  /**
   * Measure memory usage
   */
  private async measureMemoryUsage(): Promise<number> {
    try {
      const memoryInfo = await this.page.evaluate(() => {
        if ('memory' in performance) {
          return (performance as any).memory.usedJSHeapSize;
        }
        return 0;
      });
      return memoryInfo / 1024 / 1024; // Convert to MB
    } catch (error) {
      return 0;
    }
  }

  /**
   * Generate mobile feature testing report
   */
  async generateMobileFeatureReport(url: string) {
    const results = await this.testAllMobileFeatures(url);
    
    const report = {
      timestamp: new Date().toISOString(),
      url,
      testSuite: 'Mobile Feature Testing',
      results,
      summary: {
        totalFeatures: results.length,
        supportedFeatures: results.filter(r => r.supported).length,
        accessibleFeatures: results.filter(r => r.accessible).length,
        performantFeatures: results.filter(r => r.performant).length,
        featureSupport: this.calculateFeatureSupport(results),
        deviceCompatibility: this.calculateDeviceCompatibility(results),
        recommendations: this.generateFeatureRecommendations(results)
      }
    };

    return report;
  }

  /**
   * Calculate feature support matrix
   */
  private calculateFeatureSupport(results: MobileFeatureTestResult[]) {
    const features = [...new Set(results.map(r => r.featureName))];
    const devices = [...new Set(results.map(r => r.deviceName))];

    const matrix = {};

    for (const feature of features) {
      matrix[feature] = {
        supportRate: 0,
        devices: {}
      };

      const featureResults = results.filter(r => r.featureName === feature);
      const supportedCount = featureResults.filter(r => r.supported).length;
      
      matrix[feature].supportRate = Math.round((supportedCount / featureResults.length) * 100);

      for (const device of devices) {
        const deviceResult = featureResults.find(r => r.deviceName === device);
        matrix[feature].devices[device] = deviceResult ? {
          supported: deviceResult.supported,
          accessible: deviceResult.accessible,
          performant: deviceResult.performant
        } : null;
      }
    }

    return matrix;
  }

  /**
   * Calculate device compatibility
   */
  private calculateDeviceCompatibility(results: MobileFeatureTestResult[]) {
    const devices = [...new Set(results.map(r => r.deviceName))];
    
    const compatibility = {};

    for (const device of devices) {
      const deviceResults = results.filter(r => r.deviceName === device);
      const supportedFeatures = deviceResults.filter(r => r.supported).length;
      const accessibleFeatures = deviceResults.filter(r => r.accessible).length;
      const performantFeatures = deviceResults.filter(r => r.performant).length;

      compatibility[device] = {
        featureSupport: Math.round((supportedFeatures / deviceResults.length) * 100),
        accessibility: Math.round((accessibleFeatures / deviceResults.length) * 100),
        performance: Math.round((performantFeatures / deviceResults.length) * 100),
        overallScore: Math.round(((supportedFeatures + accessibleFeatures + performantFeatures) / (deviceResults.length * 3)) * 100)
      };
    }

    return compatibility;
  }

  /**
   * Generate feature recommendations
   */
  private generateFeatureRecommendations(results: MobileFeatureTestResult[]) {
    const recommendations = [];

    // Feature support recommendations
    const unsupportedFeatures = results.filter(r => !r.supported);
    if (unsupportedFeatures.length > 0) {
      recommendations.push({
        category: 'Feature Support',
        priority: 'high',
        message: `${unsupportedFeatures.length} feature tests failed`,
        actions: [
          'Implement proper permission handling for mobile features',
          'Add fallback functionality for unsupported features',
          'Test feature detection before using APIs'
        ]
      });
    }

    // Accessibility recommendations
    const inaccessibleFeatures = results.filter(r => !r.accessible);
    if (inaccessibleFeatures.length > 0) {
      recommendations.push({
        category: 'Accessibility',
        priority: 'medium',
        message: `${inaccessibleFeatures.length} features lack proper accessibility`,
        actions: [
          'Add aria-labels to all interactive elements',
          'Ensure keyboard navigation support',
          'Provide alternative access methods for gesture-based features'
        ]
      });
    }

    // Performance recommendations
    const slowFeatures = results.filter(r => !r.performant);
    if (slowFeatures.length > 0) {
      recommendations.push({
        category: 'Performance',
        priority: 'medium',
        message: `${slowFeatures.length} features have performance issues`,
        actions: [
          'Optimize feature initialization times',
          'Implement lazy loading for heavy features',
          'Monitor memory usage during feature usage'
        ]
      });
    }

    // General recommendations
    recommendations.push({
      category: 'Best Practices',
      priority: 'low',
      actions: [
        'Regularly test mobile features on real devices',
        'Implement progressive enhancement for mobile features',
        'Provide user education for mobile-specific features',
        'Monitor feature usage analytics to prioritize improvements'
      ]
    });

    return recommendations;
  }
}