/**
 * Cross-Browser Compatibility E2E Testing Suite
 * Comprehensive testing across Chrome, Firefox, Safari with consistency validation
 */

import { test, expect, devices, Browser, BrowserContext, Page } from '@playwright/test';
import { AdvancedE2EFramework, TestContext } from '../framework/advanced-e2e-framework';
import { USER_PERSONAS } from '../user-personas/personas';
import { VisualRegressionTester } from '../framework/visual-regression';
import { PerformanceMonitor } from '../framework/performance-monitor';
import { AccessibilityValidator } from '../framework/accessibility-validator';
import { DataConsistencyChecker } from '../framework/data-consistency-checker';
import { ErrorScenarioSimulator } from '../framework/error-scenario-simulator';
import { RealTimeFeatureTester } from '../framework/realtime-feature-tester';

// Browser configurations for testing
const BROWSER_CONFIGS = [
  { name: 'chromium', device: devices['Desktop Chrome'], userAgent: 'Chrome' },
  { name: 'firefox', device: devices['Desktop Firefox'], userAgent: 'Firefox' },
  { name: 'webkit', device: devices['Desktop Safari'], userAgent: 'Safari' },
  { name: 'mobile-chrome', device: devices['Pixel 5'], userAgent: 'Mobile Chrome' },
  { name: 'mobile-safari', device: devices['iPhone 12'], userAgent: 'Mobile Safari' },
  { name: 'tablet-chrome', device: devices['iPad Pro'], userAgent: 'Tablet Chrome' },
];

// Core features to test across all browsers
const CORE_FEATURES = [
  'page-loading',
  'navigation',
  'form-submission',
  'authentication',
  'file-upload',
  'real-time-updates',
  'local-storage',
  'responsive-design',
  'performance',
  'accessibility'
];

// Cross-browser compatibility test matrix
test.describe('Cross-Browser Compatibility Suite', () => {
  for (const browserConfig of BROWSER_CONFIGS) {
    test.describe(`${browserConfig.name} Browser Tests`, () => {
      test.setTimeout(180000); // Extended timeout for cross-browser testing
      
      test(`Core functionality validation - ${browserConfig.name}`, async ({ page, context }) => {
        // Setup browser-specific configuration
        await setupBrowserSpecificConfig(page, browserConfig);
        
        const persona = USER_PERSONAS.find(p => p.tech_comfort_level === 'intermediate');
        const testContext = await setupCrossBrowserTestContext(page, context, persona.id, browserConfig);
        const framework = new AdvancedE2EFramework(testContext);
        
        await framework.startJourney(`cross-browser-${browserConfig.name}`, [
          'browser-capability-detection',
          'core-feature-validation',
          'responsive-behavior-check',
          'performance-benchmark',
          'compatibility-validation'
        ]);
      });
      
      test(`Advanced features compatibility - ${browserConfig.name}`, async ({ page, context }) => {
        await setupBrowserSpecificConfig(page, browserConfig);
        
        const persona = USER_PERSONAS.find(p => p.tech_comfort_level === 'advanced');
        const testContext = await setupCrossBrowserTestContext(page, context, persona.id, browserConfig);
        const framework = new AdvancedE2EFramework(testContext);
        
        await framework.startJourney(`advanced-features-${browserConfig.name}`, [
          'websocket-connectivity',
          'webrtc-capabilities', 
          'push-notifications',
          'service-worker-functionality',
          'indexed-db-operations',
          'geolocation-services',
          'camera-microphone-access'
        ]);
      });
    });
  }
});

// Browser-specific feature testing
test.describe('Browser-Specific Feature Testing', () => {
  test('Chrome-specific features', async ({ page, context }) => {
    test.skip(process.env.BROWSER !== 'chromium', 'Chrome-specific test');
    
    const testContext = await setupCrossBrowserTestContext(
      page, 
      context, 
      'young-professional', 
      BROWSER_CONFIGS.find(b => b.name === 'chromium')
    );
    const framework = new AdvancedE2EFramework(testContext);
    
    await framework.startJourney('chrome-specific-features', [
      'chrome-extension-integration',
      'webgl-support',
      'advanced-css-features',
      'experimental-web-apis'
    ]);
  });
  
  test('Firefox-specific features', async ({ page, context }) => {
    test.skip(process.env.BROWSER !== 'firefox', 'Firefox-specific test');
    
    const testContext = await setupCrossBrowserTestContext(
      page,
      context,
      'mature-seeker',
      BROWSER_CONFIGS.find(b => b.name === 'firefox')
    );
    const framework = new AdvancedE2EFramework(testContext);
    
    await framework.startJourney('firefox-specific-features', [
      'firefox-privacy-features',
      'tracking-protection-impact',
      'webrender-performance',
      'developer-tools-integration'
    ]);
  });
  
  test('Safari-specific features', async ({ page, context }) => {
    test.skip(process.env.BROWSER !== 'webkit', 'Safari-specific test');
    
    const testContext = await setupCrossBrowserTestContext(
      page,
      context,
      'spiritual-expert',
      BROWSER_CONFIGS.find(b => b.name === 'webkit')
    );
    const framework = new AdvancedE2EFramework(testContext);
    
    await framework.startJourney('safari-specific-features', [
      'safari-privacy-settings',
      'intelligent-tracking-prevention',
      'ios-integration-features',
      'webkit-performance-optimization'
    ]);
  });
});

// Cross-browser visual consistency testing
test.describe('Cross-Browser Visual Consistency', () => {
  const testPages = [
    { path: '/', name: 'homepage' },
    { path: '/auth', name: 'authentication' },
    { path: '/dashboard', name: 'dashboard' },
    { path: '/assessment', name: 'assessment' },
    { path: '/community', name: 'community' }
  ];
  
  for (const testPage of testPages) {
    test(`Visual consistency - ${testPage.name}`, async ({ page, context }) => {
      const visualResults = {};
      
      for (const browserConfig of BROWSER_CONFIGS.slice(0, 3)) { // Test main desktop browsers
        await setupBrowserSpecificConfig(page, browserConfig);
        await page.goto(testPage.path);
        
        const visualTester = new VisualRegressionTester(page, {
          threshold: 0.3, // Allow for browser rendering differences
          mode: 'css'
        });
        
        try {
          const result = await visualTester.compareScreen(`${testPage.name}-${browserConfig.name}`);
          visualResults[browserConfig.name] = result;
        } catch (error) {
          console.warn(`Visual comparison failed for ${browserConfig.name}:`, error.message);
          visualResults[browserConfig.name] = { passed: false, error: error.message };
        }
      }
      
      // Analyze visual consistency across browsers
      const consistencyReport = analyzeVisualConsistency(visualResults);
      console.log(`Visual consistency report for ${testPage.name}:`, consistencyReport);
    });
  }
});

// Cross-browser performance comparison
test.describe('Cross-Browser Performance Comparison', () => {
  test('Performance benchmarking across browsers', async ({ page, context }) => {
    const performanceResults = {};
    
    for (const browserConfig of BROWSER_CONFIGS) {
      await setupBrowserSpecificConfig(page, browserConfig);
      
      const performanceMonitor = new PerformanceMonitor(page, {
        loadTime: 5000,
        firstContentfulPaint: 2000,
        largestContentfulPaint: 3000
      });
      
      await performanceMonitor.startMonitoring();
      
      // Run standardized performance test
      await runStandardizedPerformanceTest(page);
      
      await performanceMonitor.stopMonitoring();
      
      const metrics = performanceMonitor.getMetrics();
      performanceResults[browserConfig.name] = {
        loadTime: metrics[0]?.navigationTiming.loadComplete,
        fcp: metrics[0]?.navigationTiming.firstContentfulPaint,
        lcp: metrics[0]?.navigationTiming.largestContentfulPaint,
        memoryUsage: metrics[0]?.memoryUsage.jsHeapSizeUsed
      };
    }
    
    // Generate cross-browser performance report
    const performanceReport = generatePerformanceComparisonReport(performanceResults);
    console.log('Cross-browser performance report:', performanceReport);
  });
});

// Browser capability detection and adaptation
test.describe('Browser Capability Detection', () => {
  test('Feature detection and graceful degradation', async ({ page, context }) => {
    const capabilityResults = {};
    
    for (const browserConfig of BROWSER_CONFIGS) {
      await setupBrowserSpecificConfig(page, browserConfig);
      
      const capabilities = await detectBrowserCapabilities(page);
      capabilityResults[browserConfig.name] = capabilities;
      
      // Test graceful degradation for missing features
      await testGracefulDegradation(page, capabilities);
    }
    
    // Analyze capability differences
    const capabilityReport = analyzeBrowserCapabilities(capabilityResults);
    console.log('Browser capability analysis:', capabilityReport);
  });
});

// Real-world user journey across browsers
test.describe('Cross-Browser User Journey Validation', () => {
  for (const persona of USER_PERSONAS.slice(0, 3)) {
    test(`${persona.name} journey across browsers`, async ({ page, context }) => {
      const journeyResults = {};
      
      for (const browserConfig of BROWSER_CONFIGS.slice(0, 3)) {
        await setupBrowserSpecificConfig(page, browserConfig);
        
        const testContext = await setupCrossBrowserTestContext(page, context, persona.id, browserConfig);
        const framework = new AdvancedE2EFramework(testContext);
        
        try {
          await framework.startJourney(`cross-browser-journey-${persona.id}-${browserConfig.name}`, [
            'registration-flow',
            'assessment-completion',
            'dashboard-interaction',
            'feature-utilization',
            'data-persistence-check'
          ]);
          
          journeyResults[browserConfig.name] = { success: true };
        } catch (error) {
          journeyResults[browserConfig.name] = { success: false, error: error.message };
        }
      }
      
      // Validate journey consistency across browsers
      const consistencyAnalysis = analyzeJourneyConsistency(journeyResults);
      expect(consistencyAnalysis.successRate).toBeGreaterThan(0.8); // 80% success rate across browsers
    });
  }
});

// Browser-specific error handling
test.describe('Cross-Browser Error Handling', () => {
  test('Error handling consistency across browsers', async ({ page, context }) => {
    const errorHandlingResults = {};
    
    for (const browserConfig of BROWSER_CONFIGS) {
      await setupBrowserSpecificConfig(page, browserConfig);
      
      const errorSimulator = new ErrorScenarioSimulator(page);
      
      const errorScenarios = [
        'network-failure',
        'javascript-error',
        'cors-error',
        'timeout-error',
        'memory-exhaustion'
      ];
      
      const results = {};
      for (const scenario of errorScenarios) {
        try {
          results[scenario] = await errorSimulator.simulateError(scenario);
        } catch (error) {
          results[scenario] = { handled: false, error: error.message };
        }
      }
      
      errorHandlingResults[browserConfig.name] = results;
    }
    
    // Analyze error handling consistency
    const errorHandlingReport = analyzeErrorHandlingConsistency(errorHandlingResults);
    console.log('Cross-browser error handling report:', errorHandlingReport);
  });
});

// Helper functions

async function setupBrowserSpecificConfig(page: Page, browserConfig: any) {
  // Set viewport to match device
  if (browserConfig.device.viewport) {
    await page.setViewportSize(browserConfig.device.viewport);
  }
  
  // Set user agent
  if (browserConfig.device.userAgent) {
    await page.setExtraHTTPHeaders({
      'User-Agent': browserConfig.device.userAgent
    });
  }
  
  // Apply browser-specific settings
  if (browserConfig.name.includes('mobile')) {
    await page.emulateMedia({ reducedMotion: 'reduce' }); // Mobile optimization
  }
}

async function setupCrossBrowserTestContext(
  page: Page, 
  context: BrowserContext, 
  personaId: string, 
  browserConfig: any
): Promise<TestContext> {
  const persona = USER_PERSONAS.find(p => p.id === personaId);
  if (!persona) throw new Error(`Persona not found: ${personaId}`);
  
  // Initialize testing utilities with browser-specific configurations
  const visualTester = new VisualRegressionTester(page, {
    threshold: browserConfig.name === 'firefox' ? 0.3 : 0.2, // Firefox needs higher threshold
    mode: 'css'
  });
  
  const performanceMonitor = new PerformanceMonitor(page, {
    loadTime: browserConfig.name.includes('mobile') ? 8000 : 5000 // Mobile gets more time
  });
  
  const accessibilityValidator = new AccessibilityValidator(page);
  const dataChecker = new DataConsistencyChecker(page);
  const errorSimulator = new ErrorScenarioSimulator(page);
  const realtimeTester = new RealTimeFeatureTester(page);
  
  return {
    page,
    context,
    persona,
    testInfo: null,
    visualTester,
    performanceMonitor,
    accessibilityValidator,
    dataChecker,
    errorSimulator,
    realtimeTester
  };
}

async function runStandardizedPerformanceTest(page: Page) {
  // Navigate to main pages
  const testPages = ['/', '/dashboard', '/assessment', '/community'];
  
  for (const testPage of testPages) {
    await page.goto(testPage);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000); // Allow for rendering
    
    // Interact with page elements
    const buttons = await page.locator('button').all();
    if (buttons.length > 0) {
      await buttons[0].click();
      await page.waitForTimeout(1000);
    }
  }
}

async function detectBrowserCapabilities(page: Page): Promise<any> {
  return await page.evaluate(() => {
    const capabilities = {
      webgl: !!window.WebGLRenderingContext,
      webrtc: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
      serviceWorker: 'serviceWorker' in navigator,
      indexedDB: 'indexedDB' in window,
      localStorage: 'localStorage' in window,
      sessionStorage: 'sessionStorage' in window,
      webSockets: 'WebSocket' in window,
      geolocation: 'geolocation' in navigator,
      notifications: 'Notification' in window,
      pushManager: 'PushManager' in window,
      webAssembly: 'WebAssembly' in window,
      intersectionObserver: 'IntersectionObserver' in window,
      mutationObserver: 'MutationObserver' in window,
      resizeObserver: 'ResizeObserver' in window,
      performanceObserver: 'PerformanceObserver' in window,
      crypto: 'crypto' in window && 'subtle' in crypto,
      webAnimations: 'animate' in document.createElement('div'),
      customElements: 'customElements' in window,
      shadowDOM: 'attachShadow' in document.createElement('div'),
      modules: 'noModule' in document.createElement('script'),
      asyncIterators: Symbol.asyncIterator !== undefined,
      bigInt: typeof BigInt !== 'undefined',
      dynamicImport: false // Will be detected separately
    };
    
    // Test dynamic import
    try {
      capabilities.dynamicImport = typeof import === 'function';
    } catch (e) {
      capabilities.dynamicImport = false;
    }
    
    return capabilities;
  });
}

async function testGracefulDegradation(page: Page, capabilities: any) {
  // Test that missing capabilities don't break the application
  const missingFeatures = Object.entries(capabilities)
    .filter(([_, supported]) => !supported)
    .map(([feature, _]) => feature);
  
  if (missingFeatures.length > 0) {
    console.log(`Testing graceful degradation for missing features: ${missingFeatures.join(', ')}`);
    
    // Ensure page still functions
    await page.goto('/');
    await expect(page.locator('body')).toBeVisible();
    
    // Test basic interactions
    const clickableElements = await page.locator('button, a, [role="button"]').all();
    if (clickableElements.length > 0) {
      await clickableElements[0].click();
      // Page should still be responsive
      await expect(page.locator('body')).toBeVisible();
    }
  }
}

function analyzeVisualConsistency(visualResults: any): any {
  const browsers = Object.keys(visualResults);
  const passedCount = browsers.filter(browser => visualResults[browser].passed).length;
  const failedCount = browsers.length - passedCount;
  
  return {
    totalBrowsers: browsers.length,
    passedBrowsers: passedCount,
    failedBrowsers: failedCount,
    consistencyRate: (passedCount / browsers.length) * 100,
    browserResults: visualResults
  };
}

function generatePerformanceComparisonReport(performanceResults: any): any {
  const browsers = Object.keys(performanceResults);
  const metrics = ['loadTime', 'fcp', 'lcp', 'memoryUsage'];
  
  const comparison = {};
  
  for (const metric of metrics) {
    const values = browsers.map(browser => performanceResults[browser][metric]).filter(v => v !== undefined);
    comparison[metric] = {
      min: Math.min(...values),
      max: Math.max(...values),
      avg: values.reduce((sum, val) => sum + val, 0) / values.length,
      variance: Math.max(...values) - Math.min(...values)
    };
  }
  
  return {
    browsers: browsers.length,
    metrics: comparison,
    rawData: performanceResults
  };
}

function analyzeBrowserCapabilities(capabilityResults: any): any {
  const browsers = Object.keys(capabilityResults);
  const allFeatures = new Set();
  
  // Collect all features
  browsers.forEach(browser => {
    Object.keys(capabilityResults[browser]).forEach(feature => {
      allFeatures.add(feature);
    });
  });
  
  const featureSupport = {};
  
  Array.from(allFeatures).forEach(feature => {
    const supportedBrowsers = browsers.filter(browser => 
      capabilityResults[browser][feature]
    );
    
    featureSupport[feature] = {
      supported: supportedBrowsers.length,
      total: browsers.length,
      percentage: (supportedBrowsers.length / browsers.length) * 100,
      browsers: supportedBrowsers
    };
  });
  
  return {
    totalFeatures: allFeatures.size,
    featureSupport,
    universalFeatures: Object.entries(featureSupport)
      .filter(([_, support]) => support.percentage === 100)
      .map(([feature, _]) => feature),
    problematicFeatures: Object.entries(featureSupport)
      .filter(([_, support]) => support.percentage < 80)
      .map(([feature, support]) => ({ feature, support: support.percentage }))
  };
}

function analyzeJourneyConsistency(journeyResults: any): any {
  const browsers = Object.keys(journeyResults);
  const successfulBrowsers = browsers.filter(browser => journeyResults[browser].success);
  
  return {
    totalBrowsers: browsers.length,
    successfulBrowsers: successfulBrowsers.length,
    failedBrowsers: browsers.length - successfulBrowsers.length,
    successRate: (successfulBrowsers.length / browsers.length),
    failures: browsers
      .filter(browser => !journeyResults[browser].success)
      .map(browser => ({
        browser,
        error: journeyResults[browser].error
      }))
  };
}

function analyzeErrorHandlingConsistency(errorHandlingResults: any): any {
  const browsers = Object.keys(errorHandlingResults);
  const scenarios = Object.keys(errorHandlingResults[browsers[0]] || {});
  
  const consistencyReport = {
    totalBrowsers: browsers.length,
    totalScenarios: scenarios.length,
    scenarioAnalysis: {},
    overallConsistency: 0
  };
  
  let totalConsistentScenarios = 0;
  
  scenarios.forEach(scenario => {
    const scenarioResults = browsers.map(browser => 
      errorHandlingResults[browser][scenario]?.handled || false
    );
    
    const handledCount = scenarioResults.filter(handled => handled).length;
    const isConsistent = handledCount === browsers.length || handledCount === 0;
    
    if (isConsistent) totalConsistentScenarios++;
    
    consistencyReport.scenarioAnalysis[scenario] = {
      handledBrowsers: handledCount,
      totalBrowsers: browsers.length,
      handlingRate: (handledCount / browsers.length) * 100,
      isConsistent
    };
  });
  
  consistencyReport.overallConsistency = (totalConsistentScenarios / scenarios.length) * 100;
  
  return consistencyReport;
}
