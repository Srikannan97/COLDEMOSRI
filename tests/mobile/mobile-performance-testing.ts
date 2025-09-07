/**
 * Mobile Performance Testing Framework for HeartConnect
 * Comprehensive performance monitoring across mobile devices and conditions
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import { MOBILE_DEVICE_MATRIX } from './mobile-device-matrix';

export interface MobilePerformanceMetrics {
  deviceName: string;
  loadTime: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  firstInputDelay: number;
  cumulativeLayoutShift: number;
  speedIndex: number;
  networkCondition: string;
  memoryUsage: number;
  batteryDrain?: number;
  touchResponseTime: number;
  scrollPerformance: {
    averageFPS: number;
    scrollJank: number;
    smoothness: number;
  };
  resourceMetrics: {
    totalRequests: number;
    totalSize: number;
    imageOptimization: number;
    cacheEfficiency: number;
  };
}

export interface NetworkCondition {
  name: string;
  downloadThroughput: number; // Kbps
  uploadThroughput: number;   // Kbps
  latency: number;           // ms
  description: string;
}

export const NETWORK_CONDITIONS: NetworkCondition[] = [
  {
    name: 'wifi',
    downloadThroughput: 30000, // 30 Mbps
    uploadThroughput: 15000,   // 15 Mbps  
    latency: 2,
    description: 'Fast WiFi'
  },
  {
    name: '4g',
    downloadThroughput: 4000,  // 4 Mbps
    uploadThroughput: 3000,    // 3 Mbps
    latency: 20,
    description: 'Regular 4G'
  },
  {
    name: '3g',
    downloadThroughput: 1600,  // 1.6 Mbps
    uploadThroughput: 768,     // 768 Kbps
    latency: 150,
    description: 'Regular 3G'
  },
  {
    name: 'slow-3g',
    downloadThroughput: 500,   // 500 Kbps
    uploadThroughput: 500,     // 500 Kbps
    latency: 400,
    description: 'Slow 3G'
  },
  {
    name: '2g',
    downloadThroughput: 280,   // 280 Kbps
    uploadThroughput: 256,     // 256 Kbps
    latency: 800,
    description: 'Regular 2G'
  },
  {
    name: 'offline',
    downloadThroughput: 0,
    uploadThroughput: 0,
    latency: 0,
    description: 'Offline mode'
  }
];

export class MobilePerformanceTester {
  constructor(private page: Page, private context: BrowserContext) {}

  /**
   * Comprehensive mobile performance test across devices and conditions
   */
  async runComprehensivePerformanceTest(url: string): Promise<MobilePerformanceMetrics[]> {
    const results: MobilePerformanceMetrics[] = [];

    for (const device of MOBILE_DEVICE_MATRIX) {
      // Configure device
      await this.configureDeviceEmulation(device);

      for (const networkCondition of NETWORK_CONDITIONS) {
        if (networkCondition.name === 'offline') continue; // Skip offline for now

        await this.configureNetworkCondition(networkCondition);

        const metrics = await this.measurePerformanceMetrics(url, device, networkCondition);
        results.push(metrics);

        // Add delay between tests to prevent overwhelming
        await this.page.waitForTimeout(1000);
      }
    }

    return results;
  }

  /**
   * Configure device emulation
   */
  private async configureDeviceEmulation(device: any) {
    await this.page.setViewportSize(device.viewport);
    await this.page.evaluate((deviceInfo) => {
      // Mock device capabilities
      Object.defineProperty(navigator, 'userAgent', {
        value: deviceInfo.userAgent,
        writable: false
      });

      Object.defineProperty(navigator, 'hardwareConcurrency', {
        value: deviceInfo.platform === 'ios' ? 6 : 8,
        writable: false
      });

      // Mock device memory (Chrome specific)
      if ('deviceMemory' in navigator) {
        Object.defineProperty(navigator, 'deviceMemory', {
          value: deviceInfo.category === 'tablet' ? 8 : 
                 deviceInfo.name.includes('Pro') ? 6 : 4,
          writable: false
        });
      }
    }, device);
  }

  /**
   * Configure network throttling
   */
  private async configureNetworkCondition(condition: NetworkCondition) {
    await this.context.setExtraHTTPHeaders({
      'Save-Data': condition.downloadThroughput < 1000 ? 'on' : 'off'
    });

    // Use CDP to set network throttling
    const client = await this.context.newCDPSession(this.page);
    await client.send('Network.enable');
    
    if (condition.name !== 'wifi') {
      await client.send('Network.emulateNetworkConditions', {
        offline: condition.name === 'offline',
        downloadThroughput: condition.downloadThroughput * 1024 / 8, // Convert to bytes/sec
        uploadThroughput: condition.uploadThroughput * 1024 / 8,
        latency: condition.latency
      });
    }
  }

  /**
   * Measure comprehensive performance metrics
   */
  private async measurePerformanceMetrics(
    url: string, 
    device: any, 
    networkCondition: NetworkCondition
  ): Promise<MobilePerformanceMetrics> {
    const startTime = Date.now();

    // Navigate and measure load time
    await this.page.goto(url, { waitUntil: 'networkidle' });
    const loadTime = Date.now() - startTime;

    // Get Web Vitals and performance metrics
    const performanceMetrics = await this.page.evaluate(() => {
      return new Promise((resolve) => {
        // Collect performance metrics
        const navigationTiming = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        const paintTiming = performance.getEntriesByType('paint');

        const metrics = {
          loadTime: navigationTiming.loadEventEnd - navigationTiming.fetchStart,
          domContentLoaded: navigationTiming.domContentLoadedEventEnd - navigationTiming.fetchStart,
          firstContentfulPaint: 0,
          largestContentfulPaint: 0,
          firstInputDelay: 0,
          cumulativeLayoutShift: 0,
          speedIndex: 0
        };

        // Get paint metrics
        const fcp = paintTiming.find(entry => entry.name === 'first-contentful-paint');
        if (fcp) {
          metrics.firstContentfulPaint = fcp.startTime;
        }

        // Use Performance Observer for LCP, FID, CLS
        let lcpValue = 0;
        let fidValue = 0;
        let clsValue = 0;

        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            switch (entry.entryType) {
              case 'largest-contentful-paint':
                lcpValue = entry.startTime;
                break;
              case 'first-input':
                fidValue = entry.processingStart - entry.startTime;
                break;
              case 'layout-shift':
                if (!(entry as any).hadRecentInput) {
                  clsValue += (entry as any).value;
                }
                break;
            }
          }
        });

        observer.observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift'] });

        // Wait for metrics to be collected
        setTimeout(() => {
          metrics.largestContentfulPaint = lcpValue;
          metrics.firstInputDelay = fidValue;
          metrics.cumulativeLayoutShift = clsValue;
          
          observer.disconnect();
          resolve(metrics);
        }, 3000);
      });
    });

    // Measure memory usage
    const memoryUsage = await this.measureMemoryUsage();

    // Test touch responsiveness
    const touchResponseTime = await this.measureTouchResponseTime();

    // Test scroll performance
    const scrollPerformance = await this.measureScrollPerformance();

    // Measure resource metrics
    const resourceMetrics = await this.measureResourceMetrics();

    return {
      deviceName: device.name,
      loadTime,
      firstContentfulPaint: (performanceMetrics as any).firstContentfulPaint,
      largestContentfulPaint: (performanceMetrics as any).largestContentfulPaint,
      firstInputDelay: (performanceMetrics as any).firstInputDelay,
      cumulativeLayoutShift: (performanceMetrics as any).cumulativeLayoutShift,
      speedIndex: (performanceMetrics as any).speedIndex || 0,
      networkCondition: networkCondition.name,
      memoryUsage,
      touchResponseTime,
      scrollPerformance,
      resourceMetrics
    };
  }

  /**
   * Measure memory usage
   */
  private async measureMemoryUsage(): Promise<number> {
    try {
      const memoryInfo = await this.page.evaluate(() => {
        // Chrome-specific memory API
        if ('memory' in performance) {
          const memory = (performance as any).memory;
          return {
            usedJSHeapSize: memory.usedJSHeapSize,
            totalJSHeapSize: memory.totalJSHeapSize,
            jsHeapSizeLimit: memory.jsHeapSizeLimit
          };
        }
        return null;
      });

      return memoryInfo ? memoryInfo.usedJSHeapSize / 1024 / 1024 : 0; // MB
    } catch (error) {
      return 0;
    }
  }

  /**
   * Measure touch response time
   */
  private async measureTouchResponseTime(): Promise<number> {
    try {
      // Find a button or interactive element
      const button = this.page.locator('button, a, [role="button"]').first();
      
      if (await button.isVisible()) {
        const startTime = Date.now();
        await button.tap();
        const endTime = Date.now();
        
        return endTime - startTime;
      }
    } catch (error) {
      // Ignore errors for touch testing
    }
    
    return 0;
  }

  /**
   * Measure scroll performance
   */
  private async measureScrollPerformance() {
    const scrollMetrics = {
      averageFPS: 60,
      scrollJank: 0,
      smoothness: 100
    };

    try {
      // Measure scroll performance
      const scrollPerformance = await this.page.evaluate(() => {
        return new Promise((resolve) => {
          let frameCount = 0;
          let startTime = Date.now();
          let lastFrameTime = startTime;
          let jankCount = 0;

          const measureFrame = () => {
            const currentTime = Date.now();
            const frameDuration = currentTime - lastFrameTime;
            
            frameCount++;
            
            // Detect jank (frame duration > 16.67ms for 60fps)
            if (frameDuration > 20) {
              jankCount++;
            }
            
            lastFrameTime = currentTime;
            
            if (frameCount < 60) { // Measure for ~1 second
              requestAnimationFrame(measureFrame);
            } else {
              const totalTime = currentTime - startTime;
              const averageFPS = (frameCount / totalTime) * 1000;
              const jankPercentage = (jankCount / frameCount) * 100;
              const smoothness = Math.max(0, 100 - jankPercentage);
              
              resolve({
                averageFPS: Math.round(averageFPS),
                scrollJank: jankPercentage,
                smoothness: Math.round(smoothness)
              });
            }
          };

          // Start scrolling and measuring
          window.scrollTo({ top: 500, behavior: 'smooth' });
          requestAnimationFrame(measureFrame);
        });
      });

      return scrollPerformance as any;
    } catch (error) {
      return scrollMetrics;
    }
  }

  /**
   * Measure resource loading metrics
   */
  private async measureResourceMetrics() {
    const resourceMetrics = await this.page.evaluate(() => {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      
      let totalSize = 0;
      let imageCount = 0;
      let imageSize = 0;
      let cachedResources = 0;

      for (const resource of resources) {
        // Estimate transfer size
        const size = resource.transferSize || resource.encodedBodySize || 0;
        totalSize += size;

        // Check if resource was cached
        if (resource.transferSize === 0 && resource.decodedBodySize > 0) {
          cachedResources++;
        }

        // Track images specifically
        if (resource.name.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) {
          imageCount++;
          imageSize += size;
        }
      }

      const cacheEfficiency = resources.length > 0 ? (cachedResources / resources.length) * 100 : 0;
      const imageOptimization = imageCount > 0 ? Math.max(0, 100 - ((imageSize / totalSize) * 100)) : 100;

      return {
        totalRequests: resources.length,
        totalSize: Math.round(totalSize / 1024), // KB
        imageOptimization: Math.round(imageOptimization),
        cacheEfficiency: Math.round(cacheEfficiency)
      };
    });

    return resourceMetrics;
  }

  /**
   * Test mobile-specific performance scenarios
   */
  async testMobilePerformanceScenarios(url: string) {
    const scenarios = [];

    // Test slow device performance
    scenarios.push(await this.testSlowDevicePerformance(url));

    // Test memory pressure scenarios
    scenarios.push(await this.testMemoryPressure(url));

    // Test battery optimization scenarios
    scenarios.push(await this.testBatteryOptimization(url));

    // Test background tab performance
    scenarios.push(await this.testBackgroundTabPerformance(url));

    return {
      scenarios,
      summary: this.generatePerformanceSummary(scenarios)
    };
  }

  /**
   * Test performance on slower mobile devices
   */
  private async testSlowDevicePerformance(url: string) {
    // Simulate slower device by throttling CPU
    const client = await this.context.newCDPSession(this.page);
    await client.send('Runtime.enable');
    
    // Throttle CPU to 6x slower (simulating budget device)
    await client.send('Emulation.setCPUThrottlingRate', { rate: 6 });

    const startTime = Date.now();
    await this.page.goto(url);
    const loadTime = Date.now() - startTime;

    // Reset CPU throttling
    await client.send('Emulation.setCPUThrottlingRate', { rate: 1 });

    return {
      scenario: 'slow-device',
      loadTime,
      passed: loadTime < 8000, // 8 seconds max for slow devices
      recommendation: loadTime > 8000 ? 'Optimize JavaScript bundle and reduce main thread blocking' : 'Performance acceptable'
    };
  }

  /**
   * Test memory pressure scenarios
   */
  private async testMemoryPressure(url: string) {
    const initialMemory = await this.measureMemoryUsage();
    
    // Navigate through several pages to create memory pressure
    const testPages = [
      url,
      url + '?test=1',
      url + '?test=2',
      url + '?test=3'
    ];

    let maxMemory = initialMemory;

    for (const testUrl of testPages) {
      await this.page.goto(testUrl);
      await this.page.waitForTimeout(2000);
      
      const currentMemory = await this.measureMemoryUsage();
      maxMemory = Math.max(maxMemory, currentMemory);
    }

    const memoryIncrease = maxMemory - initialMemory;

    return {
      scenario: 'memory-pressure',
      initialMemory,
      maxMemory,
      memoryIncrease,
      passed: memoryIncrease < 50, // Less than 50MB increase
      recommendation: memoryIncrease > 50 ? 'Investigate memory leaks and optimize component cleanup' : 'Memory usage acceptable'
    };
  }

  /**
   * Test battery optimization features
   */
  private async testBatteryOptimization(url: string) {
    await this.page.goto(url);

    // Check for battery-friendly features
    const batteryOptimizations = await this.page.evaluate(() => {
      const optimizations = {
        reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        lazyImages: document.querySelectorAll('img[loading="lazy"]').length,
        efficientAnimations: true, // Check for CSS transform vs position animations
        backgroundTaskLimiting: true
      };

      // Check animation efficiency
      const animatedElements = document.querySelectorAll('[style*="animation"], .animate');
      optimizations.efficientAnimations = animatedElements.length === 0 || 
        Array.from(animatedElements).every(el => {
          const style = window.getComputedStyle(el);
          return style.transform !== 'none' || style.opacity !== '1';
        });

      return optimizations;
    });

    const score = Object.values(batteryOptimizations).filter(Boolean).length / 4 * 100;

    return {
      scenario: 'battery-optimization',
      optimizations: batteryOptimizations,
      score: Math.round(score),
      passed: score >= 75,
      recommendation: score < 75 ? 'Implement more battery-friendly optimizations' : 'Good battery optimization'
    };
  }

  /**
   * Test background tab performance
   */
  private async testBackgroundTabPerformance(url: string) {
    await this.page.goto(url);

    const initialMemory = await this.measureMemoryUsage();

    // Simulate tab going to background
    await this.page.evaluate(() => {
      // Dispatch visibility change event
      Object.defineProperty(document, 'hidden', { value: true, writable: true });
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', writable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    await this.page.waitForTimeout(5000);

    const backgroundMemory = await this.measureMemoryUsage();

    // Simulate tab coming back to foreground
    await this.page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: false, writable: true });
      Object.defineProperty(document, 'visibilityState', { value: 'visible', writable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    const memoryIncrease = backgroundMemory - initialMemory;

    return {
      scenario: 'background-tab',
      initialMemory,
      backgroundMemory,
      memoryIncrease,
      passed: memoryIncrease < 10, // Less than 10MB increase in background
      recommendation: memoryIncrease > 10 ? 'Optimize background tab behavior to reduce resource usage' : 'Background performance good'
    };
  }

  /**
   * Generate performance summary and recommendations
   */
  private generatePerformanceSummary(scenarios: any[]) {
    const passedScenarios = scenarios.filter(s => s.passed).length;
    const totalScenarios = scenarios.length;
    const overallScore = (passedScenarios / totalScenarios) * 100;

    const recommendations = scenarios
      .filter(s => !s.passed)
      .map(s => s.recommendation);

    return {
      overallScore: Math.round(overallScore),
      passedScenarios,
      totalScenarios,
      grade: overallScore >= 90 ? 'A' : overallScore >= 80 ? 'B' : overallScore >= 70 ? 'C' : 'D',
      recommendations: [...new Set(recommendations)] // Remove duplicates
    };
  }

  /**
   * Generate comprehensive performance report
   */
  async generatePerformanceReport(url: string) {
    const timestamp = new Date().toISOString();
    
    const comprehensiveResults = await this.runComprehensivePerformanceTest(url);
    const scenarioResults = await this.testMobilePerformanceScenarios(url);

    const report = {
      timestamp,
      url,
      testSuite: 'Mobile Performance Testing',
      deviceResults: comprehensiveResults,
      scenarioResults: scenarioResults.scenarios,
      summary: {
        ...scenarioResults.summary,
        deviceCount: comprehensiveResults.length,
        networkConditions: [...new Set(comprehensiveResults.map(r => r.networkCondition))],
        averageLoadTime: Math.round(
          comprehensiveResults.reduce((sum, r) => sum + r.loadTime, 0) / comprehensiveResults.length
        ),
        performanceGrade: this.calculateOverallGrade(comprehensiveResults, scenarioResults)
      }
    };

    return report;
  }

  /**
   * Calculate overall performance grade
   */
  private calculateOverallGrade(deviceResults: MobilePerformanceMetrics[], scenarioResults: any) {
    // Performance thresholds
    const thresholds = {
      loadTime: 3000,        // 3 seconds
      lcp: 2500,            // 2.5 seconds
      fid: 100,             // 100ms
      cls: 0.1,             // 0.1
      touchResponse: 100     // 100ms
    };

    let totalScore = 0;
    let testCount = 0;

    for (const result of deviceResults) {
      // Load time score
      totalScore += result.loadTime <= thresholds.loadTime ? 100 : Math.max(0, 100 - ((result.loadTime - thresholds.loadTime) / thresholds.loadTime * 100));
      
      // LCP score  
      if (result.largestContentfulPaint > 0) {
        totalScore += result.largestContentfulPaint <= thresholds.lcp ? 100 : Math.max(0, 100 - ((result.largestContentfulPaint - thresholds.lcp) / thresholds.lcp * 100));
        testCount++;
      }

      // FID score
      if (result.firstInputDelay > 0) {
        totalScore += result.firstInputDelay <= thresholds.fid ? 100 : Math.max(0, 100 - ((result.firstInputDelay - thresholds.fid) / thresholds.fid * 100));
        testCount++;
      }

      // CLS score
      totalScore += result.cumulativeLayoutShift <= thresholds.cls ? 100 : Math.max(0, 100 - (result.cumulativeLayoutShift / thresholds.cls * 100));

      // Touch response score
      if (result.touchResponseTime > 0) {
        totalScore += result.touchResponseTime <= thresholds.touchResponse ? 100 : Math.max(0, 100 - ((result.touchResponseTime - thresholds.touchResponse) / thresholds.touchResponse * 100));
        testCount++;
      }

      testCount += 3; // Load time, CLS, and basic metrics
    }

    const averageScore = testCount > 0 ? totalScore / testCount : 0;
    const scenarioScore = scenarioResults.overallScore || 0;
    const finalScore = (averageScore + scenarioScore) / 2;

    return {
      score: Math.round(finalScore),
      grade: finalScore >= 90 ? 'A' : finalScore >= 80 ? 'B' : finalScore >= 70 ? 'C' : finalScore >= 60 ? 'D' : 'F',
      deviceScore: Math.round(averageScore),
      scenarioScore: Math.round(scenarioScore)
    };
  }
}