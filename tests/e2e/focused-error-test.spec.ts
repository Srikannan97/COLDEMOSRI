import { test, expect } from '@playwright/test';

/**
 * Focused Error Detection Test - Identifies real server/application errors
 */

const bharatData = {
  firstName: 'Bharat',
  lastName: 'Sethi', 
  email: 'bharat.sethi271079@mailinator.com',
  password: 'SecurePass123!',
};

let consoleErrors: string[] = [];
let networkErrors: string[] = [];
let stepCounter = 1;

const takeScreenshot = async (page: any, description: string, stepStatus: 'success' | 'error' | 'warning' = 'success') => {
  const paddedStep = stepCounter.toString().padStart(2, '0');
  const statusPrefix = stepStatus === 'error' ? 'ERROR-' : stepStatus === 'warning' ? 'WARN-' : '';
  const filename = `${statusPrefix}step-${paddedStep}-${description.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}.png`;
  await page.screenshot({ 
    path: `test-results/${filename}`, 
    fullPage: true 
  });
  console.log(`📸 ${description} - Screenshot: ${filename}`);
  stepCounter++;
  await page.waitForTimeout(1000);
};

const checkForRealErrors = async (page: any, stepDescription: string) => {
  // Look for actual error messages, not CSS styling classes
  const errorSelectors = [
    // Actual error message patterns
    'text="Error:"',
    'text="Failed"',
    'text="Something went wrong"',
    '[role="alert"]:has-text("error")',
    '.error-message',
    '.alert-danger',
    // But exclude Tailwind CSS classes that are just styling
    '[class*="error"]:not([class*="text-red"]):not([class*="bg-red"])'
  ];
  
  let realErrors = [];
  for (const selector of errorSelectors) {
    const elements = page.locator(selector);
    const count = await elements.count();
    if (count > 0) {
      for (let i = 0; i < count; i++) {
        const errorText = await elements.nth(i).textContent();
        if (errorText && errorText.trim() && 
            !errorText.includes('Advanced') && 
            !errorText.includes('Myth:') &&
            !errorText.includes('%')) {
          realErrors.push(`${selector}: ${errorText.trim()}`);
        }
      }
    }
  }
  
  if (realErrors.length > 0) {
    console.log(`🚨 REAL ERRORS FOUND in ${stepDescription}:`);
    realErrors.forEach(error => console.log(`   ❌ ${error}`));
    return realErrors;
  }
  
  return [];
};

test.describe.serial('Focused Error Detection - Real Issues Only', () => {
  
  test.beforeEach(async ({ page }) => {
    consoleErrors = [];
    networkErrors = [];
    
    // Capture console errors
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(`Console: ${msg.text()}`);
        console.log(`🚨 CONSOLE ERROR: ${msg.text()}`);
      }
    });
    
    // Capture network errors
    page.on('response', (response) => {
      if (response.status() >= 400) {
        const error = `Network: ${response.status()} ${response.statusText()} - ${response.url()}`;
        networkErrors.push(error);
        console.log(`🚨 NETWORK ERROR: ${error}`);
      }
    });
    
    // Capture page errors
    page.on('pageerror', (error) => {
      consoleErrors.push(`Page Error: ${error.message}`);
      console.log(`🚨 PAGE ERROR: ${error.message}`);
    });
  });
  
  test('Registration Flow - Error Detection', async ({ page }) => {
    console.log('\n🚀 Testing registration flow with focused error detection...\n');
    
    // Step 1: Navigate to registration
    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    await takeScreenshot(page, 'registration-page-loaded');
    
    // Step 2: Click Create New Couple Account
    const createButton = page.locator('button:has-text("Create New Couple Account")').first();
    expect(await createButton.count()).toBeGreaterThan(0);
    
    await createButton.click();
    await page.waitForLoadState('networkidle');  
    await page.waitForTimeout(3000);
    
    await takeScreenshot(page, 'create-form-loaded');
    
    // Step 3: Fill form
    console.log('\n📝 Filling registration form...');
    await page.locator('#firstName').fill(bharatData.firstName);
    await page.locator('#lastName').fill(bharatData.lastName);
    await page.locator('#email').fill(bharatData.email);
    await page.locator('#password').fill(bharatData.password);
    await page.locator('#confirmPassword').fill(bharatData.password);
    
    await takeScreenshot(page, 'form-filled-ready-to-submit');
    
    // Step 4: Submit and monitor for errors - THIS IS THE CRITICAL STEP
    console.log('\n🚀 Submitting form - monitoring for errors...');
    
    // Clear errors before submission
    consoleErrors = [];
    networkErrors = [];
    
    const submitButton = page.locator('button[type="submit"]').first();
    await submitButton.click();
    
    // Wait and monitor for different timeframes
    console.log('⏱️ Waiting 2 seconds...');
    await page.waitForTimeout(2000);
    await takeScreenshot(page, 'submit-2s-after', consoleErrors.length > 0 || networkErrors.length > 0 ? 'error' : 'success');
    
    console.log('⏱️ Waiting 5 seconds total...');
    await page.waitForTimeout(3000);
    await takeScreenshot(page, 'submit-5s-after', consoleErrors.length > 0 || networkErrors.length > 0 ? 'error' : 'success');
    
    console.log('⏱️ Waiting 8 seconds total...');
    await page.waitForTimeout(3000);
    await takeScreenshot(page, 'submit-8s-after', consoleErrors.length > 0 || networkErrors.length > 0 ? 'error' : 'success');
    
    // Check for visible errors on page
    const pageErrors = await checkForRealErrors(page, 'Registration Submission');
    
    // Log current state
    const currentUrl = page.url();
    const pageContent = await page.content();
    
    console.log(`\n📊 SUBMISSION RESULT ANALYSIS:`);
    console.log(`   Current URL: ${currentUrl}`);
    console.log(`   Page content length: ${pageContent.length} characters`);
    console.log(`   Console errors: ${consoleErrors.length}`);
    console.log(`   Network errors: ${networkErrors.length}`);
    console.log(`   Visible page errors: ${pageErrors.length}`);
    
    // Check if we have pair code or success state
    const pairCodeElements = page.locator('code');
    const pairCodeCount = await pairCodeElements.count();
    let pairCode = '';
    
    if (pairCodeCount > 0) {
      pairCode = (await pairCodeElements.first().textContent()) || '';
      console.log(`   Pair code found: ${pairCode}`);
    }
    
    // Check for success indicators
    const hasSuccessIndicators = pairCode.length === 6 || 
                                currentUrl.includes('/consents') || 
                                currentUrl.includes('/dashboard') ||
                                pageContent.includes('successfully');
    
    console.log(`   Success indicators present: ${hasSuccessIndicators ? '✅' : '❌'}`);
    
    // Report all errors found
    if (consoleErrors.length > 0) {
      console.log(`\n🚨 CONSOLE ERRORS (${consoleErrors.length}):`);
      consoleErrors.forEach((error, i) => console.log(`   ${i + 1}. ${error}`));
    }
    
    if (networkErrors.length > 0) {
      console.log(`\n🚨 NETWORK ERRORS (${networkErrors.length}):`);
      networkErrors.forEach((error, i) => console.log(`   ${i + 1}. ${error}`));
    }
    
    if (pageErrors.length > 0) {
      console.log(`\n🚨 PAGE ERRORS (${pageErrors.length}):`);
      pageErrors.forEach((error, i) => console.log(`   ${i + 1}. ${error}`));
    }
    
    // Final analysis
    const totalErrors = consoleErrors.length + networkErrors.length + pageErrors.length;
    console.log(`\n📊 TOTAL ERRORS DETECTED: ${totalErrors}`);
    
    if (totalErrors > 0 && !hasSuccessIndicators) {
      await takeScreenshot(page, 'registration-failed-final', 'error');
      console.log(`\n❌ REGISTRATION FAILED - Errors detected and no success indicators`);
    } else if (totalErrors > 0 && hasSuccessIndicators) {
      await takeScreenshot(page, 'registration-partial-success', 'warning');
      console.log(`\n⚠️ REGISTRATION PARTIAL SUCCESS - Success indicators present but errors occurred`);
    } else if (hasSuccessIndicators) {
      await takeScreenshot(page, 'registration-success', 'success');
      console.log(`\n✅ REGISTRATION SUCCESS - No errors and success indicators present`);
    } else {
      await takeScreenshot(page, 'registration-unknown-state', 'warning');
      console.log(`\n⚠️ REGISTRATION UNKNOWN STATE - No errors but no clear success indicators`);
    }
  });
  
  test('Navigation Flow - Expected Results Validation', async ({ page }) => {
    console.log('\n🔍 Testing navigation flow and expected results...\n');
    
    // Test direct navigation to key pages
    const testPages = [
      { url: '/dashboard', name: 'Dashboard' },
      { url: '/assessment', name: 'Assessment' },
      { url: '/consents', name: 'Consents' }
    ];
    
    for (const testPage of testPages) {
      console.log(`\n🧪 Testing ${testPage.name} page...`);
      
      await page.goto(testPage.url);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(3000);
      
      const currentUrl = page.url();
      const pageContent = await page.content();
      
      console.log(`   Requested: ${testPage.url}`);
      console.log(`   Current URL: ${currentUrl}`);
      console.log(`   Content length: ${pageContent.length} characters`);
      
      // Check if we were redirected (might indicate auth issues)
      const wasRedirected = !currentUrl.includes(testPage.url);
      if (wasRedirected) {
        console.log(`   🔄 REDIRECTED - May indicate authentication issues`);
      }
      
      await takeScreenshot(page, `${testPage.name.toLowerCase()}-page-test`, 
        wasRedirected ? 'warning' : 'success');
      
      // Check for errors
      const pageErrors = await checkForRealErrors(page, testPage.name);
      if (pageErrors.length > 0) {
        console.log(`   ❌ Errors found on ${testPage.name} page`);
      }
    }
    
    console.log(`\n📊 NAVIGATION TEST COMPLETE`);
  });
  
  test('Database and Server Connection Test', async ({ page }) => {
    console.log('\n🔍 Testing database and server connectivity...\n');
    
    // Try to trigger server calls and monitor responses
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check if there are any API calls being made
    let apiCalls = [];
    
    page.on('response', (response) => {
      const url = response.url();
      if (url.includes('/api/') || url.includes('/supabase/') || url.includes('.supabase.co')) {
        apiCalls.push({
          url: url,
          status: response.status(),
          statusText: response.statusText()
        });
        console.log(`🔌 API Call: ${response.status()} ${url}`);
      }
    });
    
    // Try to make a simple registration to trigger server calls
    await page.goto('/register');
    await page.waitForTimeout(2000);
    
    const createButton = page.locator('button:has-text("Create New Couple Account")').first();
    if (await createButton.count() > 0) {
      await createButton.click();
      await page.waitForTimeout(2000);
      
      // Try to fill form and submit to trigger database calls
      if (await page.locator('#firstName').count() > 0) {
        await page.locator('#firstName').fill('Test');
        await page.locator('#lastName').fill('User');
        await page.locator('#email').fill('test@mailinator.com');
        await page.locator('#password').fill('TestPass123');
        await page.locator('#confirmPassword').fill('TestPass123');
        
        const submitButton = page.locator('button[type="submit"]').first();
        if (await submitButton.count() > 0) {
          await submitButton.click();
          await page.waitForTimeout(5000); // Wait for server response
        }
      }
    }
    
    await takeScreenshot(page, 'server-connectivity-test');
    
    console.log(`\n📊 API CALLS DETECTED: ${apiCalls.length}`);
    if (apiCalls.length > 0) {
      apiCalls.forEach((call, i) => {
        console.log(`   ${i + 1}. ${call.status} ${call.statusText} - ${call.url}`);
      });
    } else {
      console.log(`   ⚠️ No API calls detected - may indicate connectivity issues`);
    }
  });
});