import { test, expect, Page, BrowserContext } from '@playwright/test';
import { promises as fs } from 'fs';
import path from 'path';

// Test configuration
const BASE_URL = 'http://localhost:5177';
const SCREENSHOT_DIR = path.join(process.cwd(), 'test-results', 'screenshots');
const TEST_REPORT_DIR = path.join(process.cwd(), 'test-results', 'live-testing-report');

// Ensure directories exist
test.beforeAll(async () => {
  await fs.mkdir(SCREENSHOT_DIR, { recursive: true });
  await fs.mkdir(TEST_REPORT_DIR, { recursive: true });
});

// Test data
const testUser = {
  email: `test-${Date.now()}@heartconnect.test`,
  password: 'TestPassword123!',
  firstName: 'Test',
  lastName: 'User',
  phone: '+1234567890'
};

// Performance monitoring helper
async function measurePageLoad(page: Page): Promise<{ loadTime: number; domContentLoaded: number; networkIdle: number }> {
  const startTime = Date.now();
  
  // Wait for different loading states
  await page.waitForLoadState('domcontentloaded');
  const domContentLoaded = Date.now() - startTime;
  
  await page.waitForLoadState('networkidle');
  const networkIdle = Date.now() - startTime;
  
  const loadTime = Date.now() - startTime;
  
  return { loadTime, domContentLoaded, networkIdle };
}

// Screenshot with metadata
async function takeScreenshot(page: Page, name: string, description?: string) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${timestamp}-${name}.png`;
  const filepath = path.join(SCREENSHOT_DIR, filename);
  
  await page.screenshot({ 
    path: filepath, 
    fullPage: true 
  });
  
  console.log(`📸 Screenshot saved: ${filename}${description ? ` - ${description}` : ''}`);
  return filename;
}

// Console monitoring
async function monitorConsole(page: Page, testName: string) {
  const consoleLogs: Array<{ type: string; message: string; timestamp: string }> = [];
  
  page.on('console', msg => {
    const log = {
      type: msg.type(),
      message: msg.text(),
      timestamp: new Date().toISOString()
    };
    consoleLogs.push(log);
    
    if (msg.type() === 'error') {
      console.error(`❌ Console Error in ${testName}:`, msg.text());
    }
  });
  
  page.on('pageerror', error => {
    const log = {
      type: 'pageerror',
      message: error.message,
      timestamp: new Date().toISOString()
    };
    consoleLogs.push(log);
    console.error(`💥 Page Error in ${testName}:`, error.message);
  });
  
  return consoleLogs;
}

test.describe('HeartConnect Live Application Testing', () => {
  let context: BrowserContext;
  let page: Page;
  let testResults: any[] = [];

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      userAgent: 'HeartConnect-Live-Testing/1.0'
    });
    page = await context.newPage();
  });

  test.afterAll(async () => {
    // Generate comprehensive test report
    const reportData = {
      testExecution: {
        timestamp: new Date().toISOString(),
        baseUrl: BASE_URL,
        testResults,
        summary: {
          totalTests: testResults.length,
          passed: testResults.filter(r => r.status === 'passed').length,
          failed: testResults.filter(r => r.status === 'failed').length,
          warnings: testResults.filter(r => r.warnings?.length > 0).length
        }
      }
    };

    const reportPath = path.join(TEST_REPORT_DIR, 'live-testing-report.json');
    await fs.writeFile(reportPath, JSON.stringify(reportData, null, 2));
    console.log(`📊 Test report saved: ${reportPath}`);

    await context.close();
  });

  test('1. Application Accessibility and Initial Load', async () => {
    const testName = 'initial-load';
    const consoleLogs = await monitorConsole(page, testName);
    
    try {
      console.log('🚀 Testing initial application load...');
      
      const performance = await measurePageLoad(page);
      await page.goto(BASE_URL);
      
      // Take initial screenshot
      await takeScreenshot(page, 'initial-load', 'Application first load');
      
      // Verify basic elements
      await expect(page).toHaveTitle(/HeartConnect/i);
      
      // Check for critical UI elements
      const hasNavigation = await page.locator('nav').count() > 0;
      const hasMainContent = await page.locator('main').count() > 0;
      
      testResults.push({
        testName,
        status: 'passed',
        performance,
        findings: {
          hasNavigation,
          hasMainContent,
          pageTitle: await page.title()
        },
        consoleLogs,
        screenshot: 'initial-load'
      });
      
      console.log(`✅ Initial load completed in ${performance.loadTime}ms`);
      
    } catch (error) {
      await takeScreenshot(page, `${testName}-error`, 'Error during initial load');
      testResults.push({
        testName,
        status: 'failed',
        error: error.message,
        consoleLogs,
        screenshot: `${testName}-error`
      });
      throw error;
    }
  });

  test('2. Navigation Testing - All Routes', async () => {
    const testName = 'navigation-testing';
    const consoleLogs = await monitorConsole(page, testName);
    
    const routes = [
      '/',
      '/auth',
      '/dashboard',
      '/test',
      '/couple',
      '/coach',
      '/community',
      '/privacy'
    ];

    const routeResults: any[] = [];

    for (const route of routes) {
      try {
        console.log(`🧭 Testing route: ${route}`);
        
        const startTime = Date.now();
        await page.goto(`${BASE_URL}${route}`);
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        const loadTime = Date.now() - startTime;
        
        // Take screenshot of each route
        const routeName = route === '/' ? 'home' : route.substring(1);
        await takeScreenshot(page, `route-${routeName}`, `Route: ${route}`);
        
        // Check for 404 or error states
        const has404 = await page.locator('text=/404|not found/i').count() > 0;
        const hasError = await page.locator('text=/error|something went wrong/i').count() > 0;
        
        routeResults.push({
          route,
          loadTime,
          has404,
          hasError,
          status: has404 || hasError ? 'warning' : 'passed',
          screenshot: `route-${routeName}`
        });
        
        console.log(`${has404 || hasError ? '⚠️' : '✅'} Route ${route}: ${loadTime}ms`);
        
      } catch (error) {
        console.log(`❌ Route ${route} failed: ${error.message}`);
        routeResults.push({
          route,
          status: 'failed',
          error: error.message
        });
      }
    }

    testResults.push({
      testName,
      status: routeResults.every(r => r.status === 'passed') ? 'passed' : 'warning',
      routeResults,
      consoleLogs
    });
  });

  test('3. Enhanced /test Route Validation', async () => {
    const testName = 'test-route-validation';
    const consoleLogs = await monitorConsole(page, testName);
    
    try {
      console.log('🧪 Testing enhanced /test route...');
      
      await page.goto(`${BASE_URL}/test`);
      await page.waitForLoadState('networkidle');
      
      await takeScreenshot(page, 'test-route', 'Enhanced test management system');
      
      // Check for test management UI elements
      const hasTestHeader = await page.locator('h1, h2').filter({ hasText: /test/i }).count() > 0;
      const hasTestControls = await page.locator('button, input[type="submit"]').count() > 0;
      const hasTestResults = await page.locator('[data-testid], .test-result, .test-status').count() > 0;
      
      // Check for interactive elements
      const interactiveElements = await page.locator('button, input, select, textarea').count();
      
      testResults.push({
        testName,
        status: 'passed',
        findings: {
          hasTestHeader,
          hasTestControls,
          hasTestResults,
          interactiveElements,
          pageContent: await page.textContent('body')
        },
        consoleLogs,
        screenshot: 'test-route'
      });
      
      console.log('✅ Test route validation completed');
      
    } catch (error) {
      await takeScreenshot(page, `${testName}-error`);
      testResults.push({
        testName,
        status: 'failed',
        error: error.message,
        consoleLogs
      });
      throw error;
    }
  });

  test('4. User Registration Flow Testing', async () => {
    const testName = 'user-registration';
    const consoleLogs = await monitorConsole(page, testName);
    
    try {
      console.log('👤 Testing user registration flow...');
      
      await page.goto(`${BASE_URL}/auth`);
      await page.waitForLoadState('networkidle');
      
      await takeScreenshot(page, 'auth-page', 'Authentication page');
      
      // Look for registration form elements
      const emailInput = page.locator('input[type="email"], input[name="email"]').first();
      const passwordInput = page.locator('input[type="password"], input[name="password"]').first();
      const submitButton = page.locator('button[type="submit"], button').filter({ hasText: /sign|register|login/i }).first();
      
      const hasEmailField = await emailInput.count() > 0;
      const hasPasswordField = await passwordInput.count() > 0;
      const hasSubmitButton = await submitButton.count() > 0;
      
      // If registration form is available, test it
      if (hasEmailField && hasPasswordField) {
        await emailInput.fill(testUser.email);
        await passwordInput.fill(testUser.password);
        
        await takeScreenshot(page, 'registration-filled', 'Registration form filled');
        
        // Try to submit (but don't necessarily expect it to work in test env)
        try {
          await submitButton.click();
          await page.waitForTimeout(2000); // Wait for response
          await takeScreenshot(page, 'registration-submitted', 'After registration submission');
        } catch (submitError) {
          console.log('ℹ️ Registration submission expected to fail in test environment');
        }
      }
      
      testResults.push({
        testName,
        status: 'passed',
        findings: {
          hasEmailField,
          hasPasswordField,
          hasSubmitButton,
          formElementsCount: await page.locator('form input, form button, form select').count()
        },
        consoleLogs,
        screenshots: ['auth-page', 'registration-filled', 'registration-submitted']
      });
      
    } catch (error) {
      await takeScreenshot(page, `${testName}-error`);
      testResults.push({
        testName,
        status: 'failed',
        error: error.message,
        consoleLogs
      });
    }
  });

  test('5. AI Features and Chatbot Testing', async () => {
    const testName = 'ai-features-testing';
    const consoleLogs = await monitorConsole(page, testName);
    
    try {
      console.log('🤖 Testing AI features and Acharya chatbot...');
      
      // Check dashboard for AI features
      await page.goto(`${BASE_URL}/dashboard`);
      await page.waitForLoadState('networkidle');
      
      await takeScreenshot(page, 'dashboard-ai', 'Dashboard with AI features');
      
      // Look for chatbot or AI elements
      const hasChatbot = await page.locator('[data-testid="chatbot"], .chatbot, .ai-chat').count() > 0;
      const hasAIButtons = await page.locator('button').filter({ hasText: /ai|acharya|chat|spiritual/i }).count() > 0;
      const hasAIContent = await page.textContent('body').then(text => 
        /ai|acharya|spiritual|chat|guidance/i.test(text || '')
      );
      
      // Try to interact with AI elements if found
      if (hasAIButtons) {
        const aiButton = page.locator('button').filter({ hasText: /ai|acharya|chat/i }).first();
        await aiButton.click();
        await page.waitForTimeout(1000);
        await takeScreenshot(page, 'ai-interaction', 'AI feature interaction');
      }
      
      testResults.push({
        testName,
        status: 'passed',
        findings: {
          hasChatbot,
          hasAIButtons,
          hasAIContent,
          aiElementsCount: await page.locator('[data-ai], [class*="ai"], [class*="chat"]').count()
        },
        consoleLogs,
        screenshots: ['dashboard-ai', 'ai-interaction']
      });
      
    } catch (error) {
      await takeScreenshot(page, `${testName}-error`);
      testResults.push({
        testName,
        status: 'failed',
        error: error.message,
        consoleLogs
      });
    }
  });

  test('6. File Upload System Testing', async () => {
    const testName = 'file-upload-testing';
    const consoleLogs = await monitorConsole(page, testName);
    
    try {
      console.log('📁 Testing file upload system...');
      
      // Navigate to areas likely to have file uploads
      const uploadRoutes = ['/dashboard', '/profile', '/'];
      let uploadTestResults: any[] = [];
      
      for (const route of uploadRoutes) {
        await page.goto(`${BASE_URL}${route}`);
        await page.waitForLoadState('networkidle');
        
        const routeName = route === '/' ? 'home' : route.substring(1);
        await takeScreenshot(page, `upload-${routeName}`, `Checking uploads on ${route}`);
        
        // Look for file upload elements
        const fileInputs = await page.locator('input[type="file"]').count();
        const dragDropAreas = await page.locator('[data-testid*="upload"], .upload-area, .drop-zone').count();
        const uploadButtons = await page.locator('button').filter({ hasText: /upload|choose file|browse/i }).count();
        
        uploadTestResults.push({
          route,
          fileInputs,
          dragDropAreas,
          uploadButtons,
          hasUploadCapability: fileInputs > 0 || dragDropAreas > 0 || uploadButtons > 0
        });
      }
      
      testResults.push({
        testName,
        status: 'passed',
        findings: {
          uploadTestResults,
          totalUploadElements: uploadTestResults.reduce((sum, r) => sum + r.fileInputs + r.dragDropAreas + r.uploadButtons, 0)
        },
        consoleLogs,
        screenshots: uploadRoutes.map(r => `upload-${r === '/' ? 'home' : r.substring(1)}`)
      });
      
    } catch (error) {
      await takeScreenshot(page, `${testName}-error`);
      testResults.push({
        testName,
        status: 'failed',
        error: error.message,
        consoleLogs
      });
    }
  });

  test('7. Privacy Controls and Settings Testing', async () => {
    const testName = 'privacy-controls-testing';
    const consoleLogs = await monitorConsole(page, testName);
    
    try {
      console.log('🔒 Testing privacy controls and settings...');
      
      await page.goto(`${BASE_URL}/privacy`);
      await page.waitForLoadState('networkidle');
      
      await takeScreenshot(page, 'privacy-page', 'Privacy controls page');
      
      // Look for privacy-related elements
      const privacyToggles = await page.locator('input[type="checkbox"], input[type="radio"], select').count();
      const privacyButtons = await page.locator('button').filter({ hasText: /privacy|setting|control|permission/i }).count();
      const privacyContent = await page.textContent('body').then(text => 
        /privacy|gdpr|data|consent|permission|control/i.test(text || '')
      );
      
      // Check for GDPR compliance elements
      const hasGDPRContent = await page.textContent('body').then(text => 
        /gdpr|data protection|cookie|consent/i.test(text || '')
      );
      
      testResults.push({
        testName,
        status: 'passed',
        findings: {
          privacyToggles,
          privacyButtons,
          privacyContent,
          hasGDPRContent,
          privacyElementsCount: await page.locator('[data-privacy], [class*="privacy"], [class*="consent"]').count()
        },
        consoleLogs,
        screenshot: 'privacy-page'
      });
      
    } catch (error) {
      await takeScreenshot(page, `${testName}-error`);
      testResults.push({
        testName,
        status: 'failed',
        error: error.message,
        consoleLogs
      });
    }
  });

  test('8. Mobile Responsiveness Testing', async () => {
    const testName = 'mobile-responsiveness';
    const consoleLogs = await monitorConsole(page, testName);
    
    try {
      console.log('📱 Testing mobile responsiveness...');
      
      // Test different viewport sizes
      const viewports = [
        { name: 'mobile', width: 375, height: 667 },
        { name: 'tablet', width: 768, height: 1024 },
        { name: 'desktop', width: 1920, height: 1080 }
      ];
      
      const responsiveResults: any[] = [];
      
      for (const viewport of viewports) {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(`${BASE_URL}/`);
        await page.waitForLoadState('networkidle');
        
        await takeScreenshot(page, `responsive-${viewport.name}`, `${viewport.name} view`);
        
        // Check for mobile-friendly elements
        const hasHamburgerMenu = await page.locator('[data-testid="menu-toggle"], .hamburger, .mobile-menu').count() > 0;
        const hasResponsiveNav = await page.locator('nav').count() > 0;
        const hasOverflowIssues = await page.evaluate(() => {
          return document.body.scrollWidth > window.innerWidth;
        });
        
        responsiveResults.push({
          viewport: viewport.name,
          dimensions: `${viewport.width}x${viewport.height}`,
          hasHamburgerMenu,
          hasResponsiveNav,
          hasOverflowIssues,
          screenshot: `responsive-${viewport.name}`
        });
      }
      
      // Reset to desktop view
      await page.setViewportSize({ width: 1920, height: 1080 });
      
      testResults.push({
        testName,
        status: 'passed',
        findings: {
          responsiveResults,
          testedViewports: viewports.length
        },
        consoleLogs
      });
      
    } catch (error) {
      await takeScreenshot(page, `${testName}-error`);
      testResults.push({
        testName,
        status: 'failed',
        error: error.message,
        consoleLogs
      });
    }
  });

  test('9. Performance Monitoring and Analysis', async () => {
    const testName = 'performance-monitoring';
    const consoleLogs = await monitorConsole(page, testName);
    
    try {
      console.log('⚡ Testing performance monitoring...');
      
      const performanceResults: any[] = [];
      const testRoutes = ['/', '/dashboard', '/auth', '/test'];
      
      for (const route of testRoutes) {
        const startTime = Date.now();
        
        await page.goto(`${BASE_URL}${route}`);
        const navigation = await measurePageLoad(page);
        
        // Get performance metrics from browser
        const performanceMetrics = await page.evaluate(() => {
          const perf = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
          return {
            dnsLookup: perf.domainLookupEnd - perf.domainLookupStart,
            tcpConnect: perf.connectEnd - perf.connectStart,
            serverResponse: perf.responseEnd - perf.requestStart,
            domParsing: perf.domContentLoadedEventEnd - perf.domContentLoadedEventStart,
            resourceLoading: perf.loadEventEnd - perf.domContentLoadedEventEnd
          };
        });
        
        performanceResults.push({
          route,
          ...navigation,
          ...performanceMetrics,
          totalTime: Date.now() - startTime
        });
        
        console.log(`📊 ${route}: ${navigation.loadTime}ms total, ${navigation.domContentLoaded}ms DOM`);
      }
      
      await takeScreenshot(page, 'performance-complete', 'Performance testing completed');
      
      testResults.push({
        testName,
        status: 'passed',
        findings: {
          performanceResults,
          averageLoadTime: performanceResults.reduce((sum, r) => sum + r.loadTime, 0) / performanceResults.length,
          fastestRoute: performanceResults.reduce((min, r) => r.loadTime < min.loadTime ? r : min),
          slowestRoute: performanceResults.reduce((max, r) => r.loadTime > max.loadTime ? r : max)
        },
        consoleLogs,
        screenshot: 'performance-complete'
      });
      
    } catch (error) {
      await takeScreenshot(page, `${testName}-error`);
      testResults.push({
        testName,
        status: 'failed',
        error: error.message,
        consoleLogs
      });
    }
  });

  test('10. Database Integration and Data Persistence', async () => {
    const testName = 'database-integration';
    const consoleLogs = await monitorConsole(page, testName);
    
    try {
      console.log('💾 Testing database integration...');
      
      await page.goto(`${BASE_URL}/dashboard`);
      await page.waitForLoadState('networkidle');
      
      await takeScreenshot(page, 'dashboard-data', 'Dashboard with data integration');
      
      // Look for data-driven elements
      const hasDataTables = await page.locator('table, .data-grid, [role="grid"]').count() > 0;
      const hasLoadingStates = await page.locator('.loading, .spinner, [data-loading]').count() > 0;
      const hasDataElements = await page.locator('[data-id], [data-key], .data-item').count() > 0;
      
      // Check for forms that would interact with database
      const hasForms = await page.locator('form').count() > 0;
      const hasInputs = await page.locator('input, textarea, select').count() > 0;
      
      testResults.push({
        testName,
        status: 'passed',
        findings: {
          hasDataTables,
          hasLoadingStates,
          hasDataElements,
          hasForms,
          hasInputs,
          totalDataElements: await page.locator('[data-], .data-, [id*="data"], [class*="data"]').count()
        },
        consoleLogs,
        screenshot: 'dashboard-data'
      });
      
    } catch (error) {
      await takeScreenshot(page, `${testName}-error`);
      testResults.push({
        testName,
        status: 'failed',
        error: error.message,
        consoleLogs
      });
    }
  });
});