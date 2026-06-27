/**
 * Manual Browser Testing Suite
 * Tests application functionality with real user flows and console monitoring
 */

import { test, expect, Page } from '@playwright/test';

// Test user credentials for manual testing
const testUsers = {
  individual1: { email: 'individual1@heartconnect.test', password: 'TestPassword123!' },
  individual2: { email: 'individual2@heartconnect.test', password: 'TestPassword123!' },
  couple1: { email: 'couple1@heartconnect.test', password: 'TestPassword123!' },
  couple2: { email: 'couple2@heartconnect.test', password: 'TestPassword123!' },
  coach1: { email: 'coach1@heartconnect.test', password: 'TestPassword123!' },
  coach2: { email: 'coach2@heartconnect.test', password: 'TestPassword123!' }
};

class BrowserTestMonitor {
  private logs: string[] = [];
  private errors: string[] = [];
  private warnings: string[] = [];
  private page: Page;

  constructor(page: Page) {
    this.page = page;
    this.setupConsoleMonitoring();
  }

  private setupConsoleMonitoring() {
    this.page.on('console', msg => {
      const text = `${msg.type()}: ${msg.text()}`;
      this.logs.push(text);
      
      if (msg.type() === 'error') {
        this.errors.push(text);
        console.error('🔴 BROWSER ERROR:', text);
      } else if (msg.type() === 'warning') {
        this.warnings.push(text);
        console.warn('🟡 BROWSER WARNING:', text);
      } else {
        console.log('📝 BROWSER LOG:', text);
      }
    });

    this.page.on('pageerror', error => {
      const errorText = `UNHANDLED ERROR: ${error.message}\\nStack: ${error.stack}`;
      this.errors.push(errorText);
      console.error('🚨 UNHANDLED PAGE ERROR:', errorText);
    });

    this.page.on('requestfailed', request => {
      const failureText = `REQUEST FAILED: ${request.method()} ${request.url()} - ${request.failure()?.errorText}`;
      this.errors.push(failureText);
      console.error('🌐 NETWORK ERROR:', failureText);
    });
  }

  async takeScreenshot(name: string) {
    await this.page.screenshot({ 
      path: `test-results/manual-${name}-${Date.now()}.png`, 
      fullPage: true 
    });
  }

  getSummary() {
    return {
      totalLogs: this.logs.length,
      errors: this.errors.length,
      warnings: this.warnings.length,
      errorMessages: this.errors,
      warningMessages: this.warnings
    };
  }
}

test.describe('Manual Browser Testing Suite', () => {
  test('React Application Basic Rendering', async ({ page }) => {
    console.log('🚀 Starting React Application Basic Rendering Test');
    const monitor = new BrowserTestMonitor(page);
    
    // Navigate to application
    console.log('📍 Navigating to application...');
    await page.goto('/');
    
    // Wait for React to initialize
    await page.waitForTimeout(5000);
    
    // Check if React app loaded
    const rootContent = await page.$eval('#root', el => ({
      hasContent: el.innerHTML.length > 0,
      childCount: el.children.length,
      innerHTML: el.innerHTML.substring(0, 300)
    }));
    
    console.log('🔍 Root element analysis:');
    console.log('  Has content:', rootContent.hasContent);
    console.log('  Child count:', rootContent.childCount);
    console.log('  HTML preview:', rootContent.innerHTML);
    
    await monitor.takeScreenshot('basic-rendering');
    
    // Log monitoring summary
    const summary = monitor.getSummary();
    console.log('📊 Console Summary:');
    console.log(`  Total logs: ${summary.totalLogs}`);
    console.log(`  Errors: ${summary.errors}`);
    console.log(`  Warnings: ${summary.warnings}`);
    
    if (summary.errors > 0) {
      console.log('🔴 Error details:');
      summary.errorMessages.forEach(err => console.log(`    ${err}`));
    }
    
    // Basic assertion
    expect(rootContent.hasContent, 'React app should render content').toBe(true);
  });

  test('Landing Page User Flow Test', async ({ page }) => {
    console.log('🚀 Starting Landing Page User Flow Test');
    const monitor = new BrowserTestMonitor(page);
    
    await page.goto('/');
    await page.waitForTimeout(3000);
    
    console.log('🔍 Looking for interactive elements...');
    
    // Check for common landing page elements
    const elements = {
      header: await page.$('header, .header, nav'),
      getStartedButton: await page.$('button:has-text("Get Started"), a:has-text("Get Started"), .get-started'),
      signInButton: await page.$('button:has-text("Sign In"), a:has-text("Sign In"), .sign-in'),
      heroSection: await page.$('.hero, [class*="hero"], h1'),
    };
    
    console.log('📋 Element detection:');
    Object.entries(elements).forEach(([name, element]) => {
      console.log(`  ${name}: ${element ? '✅ Found' : '❌ Not found'}`);
    });
    
    await monitor.takeScreenshot('landing-page');
    
    // Try to interact with available elements
    if (elements.getStartedButton) {
      console.log('🖱️ Clicking Get Started button...');
      await elements.getStartedButton.click();
      await page.waitForTimeout(2000);
      await monitor.takeScreenshot('after-get-started');
    }
    
    const summary = monitor.getSummary();
    console.log('📊 Final Summary:');
    console.log(`  Total logs: ${summary.totalLogs}`);
    console.log(`  Errors: ${summary.errors}`);
    console.log(`  Warnings: ${summary.warnings}`);
  });

  test('Authentication Flow Test', async ({ page }) => {
    console.log('🚀 Starting Authentication Flow Test');
    const monitor = new BrowserTestMonitor(page);
    
    await page.goto('/');
    await page.waitForTimeout(3000);
    
    console.log('🔍 Looking for authentication elements...');
    
    // Look for various authentication-related selectors
    const authSelectors = [
      '[data-testid="email-input"]',
      '[name="email"]',
      'input[type="email"]',
      '.email-input',
      '#email',
      'input[placeholder*="email" i]'
    ];
    
    let emailInput = null;
    for (const selector of authSelectors) {
      try {
        emailInput = await page.$(selector);
        if (emailInput) {
          console.log(`✅ Found email input with selector: ${selector}`);
          break;
        }
      } catch (error) {
        console.log(`❌ Selector ${selector} failed: ${error.message}`);
      }
    }
    
    if (!emailInput) {
      console.log('🔍 Searching for any input elements...');
      const allInputs = await page.$$('input');
      console.log(`Found ${allInputs.length} input elements total`);
      
      for (let i = 0; i < allInputs.length; i++) {
        const input = allInputs[i];
        const type = await input.getAttribute('type');
        const name = await input.getAttribute('name');
        const placeholder = await input.getAttribute('placeholder');
        const id = await input.getAttribute('id');
        console.log(`  Input ${i + 1}: type="${type}" name="${name}" placeholder="${placeholder}" id="${id}"`);
      }
    }
    
    await monitor.takeScreenshot('auth-search');
    
    const summary = monitor.getSummary();
    console.log('📊 Authentication Test Summary:');
    console.log(`  Email input found: ${emailInput ? 'Yes' : 'No'}`);
    console.log(`  Total logs: ${summary.totalLogs}`);
    console.log(`  Errors: ${summary.errors}`);
    console.log(`  Warnings: ${summary.warnings}`);
  });

  test('Dashboard Access Test with Test Users', async ({ page }) => {
    console.log('🚀 Starting Dashboard Access Test');
    const monitor = new BrowserTestMonitor(page);
    
    // Test user credentials display
    console.log('👤 Test User Credentials:');
    Object.entries(testUsers).forEach(([role, credentials]) => {
      console.log(`  ${role}: ${credentials.email} / ${credentials.password}`);
    });
    
    await page.goto('/');
    await page.waitForTimeout(3000);
    
    // Try different routes that might have forms
    const routesToTest = [
      '/',
      '/register',
      '/coach/login',
      '/dashboard',
      '/consents'
    ];
    
    for (const route of routesToTest) {
      console.log(`🔍 Testing route: ${route}`);
      try {
        await page.goto(route);
        await page.waitForTimeout(2000);
        
        const hasForm = await page.$('form');
        const hasInputs = await page.$$eval('input', inputs => inputs.length);
        
        console.log(`  Route ${route}:`);
        console.log(`    Has form: ${hasForm ? 'Yes' : 'No'}`);
        console.log(`    Input count: ${hasInputs}`);
        
        if (hasInputs > 0) {
          await monitor.takeScreenshot(`route-${route.replace('/', 'root')}`);
        }
      } catch (error) {
        console.log(`  Route ${route} error: ${error.message}`);
      }
    }
    
    const summary = monitor.getSummary();
    console.log('📊 Dashboard Test Summary:');
    console.log(`  Total logs: ${summary.totalLogs}`);
    console.log(`  Errors: ${summary.errors}`);
    console.log(`  Warnings: ${summary.warnings}`);
    
    if (summary.errors > 0) {
      console.log('🔴 Critical errors found:');
      summary.errorMessages.forEach(err => console.log(`    ${err}`));
    }
  });
});