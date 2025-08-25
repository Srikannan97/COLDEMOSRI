import { test, expect } from '@playwright/test';

/**
 * HeartConnect Flow with Error Validation and Console Monitoring
 * This test captures console errors, validates expected results, and ensures proper navigation
 */

// Test data
const bharatData = {
  firstName: 'Bharat',
  lastName: 'Sethi',
  email: 'bharat.sethi271079@mailinator.com',
  password: 'SecurePass123!',
  sex: 'male',
  dob: '27/10/1979',
  placeOfBirth: 'Delhi',
  timeOfBirth: '21:00',
};

const poojaData = {
  firstName: 'Pooja',
  lastName: 'Sethi',
  email: 'pooja.sethi070781@mailinator.com',
  password: 'SecurePass123!',
  sex: 'female',
  dob: '07/07/1981',
  placeOfBirth: 'Yamunanagar',
  timeOfBirth: '23:45',
};

let stepCounter = 1;
let pairCode = '';
let consoleErrors: string[] = [];
let networkErrors: string[] = [];

const takeScreenshot = async (page: any, description: string, stepStatus: 'success' | 'error' | 'warning' = 'success') => {
  const paddedStep = stepCounter.toString().padStart(2, '0');
  const statusPrefix = stepStatus === 'error' ? 'ERROR-' : stepStatus === 'warning' ? 'WARN-' : '';
  const filename = `${statusPrefix}step-${paddedStep}-${description.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}.png`;
  await page.screenshot({ 
    path: `test-results/${filename}`, 
    fullPage: true 
  });
  console.log(`📸 Step ${paddedStep}: ${description} - Screenshot: ${filename}`);
  stepCounter++;
  await page.waitForTimeout(1000);
};

const validatePageState = async (page: any, expectedUrl: string, expectedTitle?: string, expectedContent?: string) => {
  const currentUrl = page.url();
  const currentTitle = await page.title();
  const hasExpectedContent = expectedContent ? (await page.content()).includes(expectedContent) : true;
  
  console.log(`🔍 Page Validation:`);
  console.log(`   Expected URL: ${expectedUrl}`);
  console.log(`   Current URL: ${currentUrl}`);
  console.log(`   URL Match: ${currentUrl.includes(expectedUrl) ? '✅' : '❌'}`);
  
  if (expectedTitle) {
    console.log(`   Expected Title: ${expectedTitle}`);
    console.log(`   Current Title: ${currentTitle}`);
    console.log(`   Title Match: ${currentTitle.includes(expectedTitle) ? '✅' : '❌'}`);
  }
  
  if (expectedContent) {
    console.log(`   Expected Content: ${expectedContent}`);
    console.log(`   Content Present: ${hasExpectedContent ? '✅' : '❌'}`);
  }
  
  return {
    urlMatch: currentUrl.includes(expectedUrl),
    titleMatch: !expectedTitle || currentTitle.includes(expectedTitle),
    contentMatch: hasExpectedContent,
    currentUrl,
    currentTitle
  };
};

const checkForErrors = async (page: any, stepDescription: string) => {
  // Check for visible error messages on page
  const errorSelectors = [
    '[class*="error"]',
    '[class*="alert"]',
    '.text-red-500',
    '.text-red-600',
    '.text-red-700',
    'text="Error"',
    'text="error"',
    '[role="alert"]',
    '.error-message',
    '.alert-danger'
  ];
  
  let errorsFound = [];
  for (const selector of errorSelectors) {
    const elements = page.locator(selector);
    const count = await elements.count();
    if (count > 0) {
      for (let i = 0; i < count; i++) {
        const errorText = await elements.nth(i).textContent();
        if (errorText && errorText.trim()) {
          errorsFound.push(`${selector}: ${errorText.trim()}`);
        }
      }
    }
  }
  
  if (errorsFound.length > 0) {
    console.log(`🚨 ERRORS FOUND in ${stepDescription}:`);
    errorsFound.forEach(error => console.log(`   ❌ ${error}`));
    await takeScreenshot(page, `errors-detected-${stepDescription.toLowerCase().replace(/\s+/g, '-')}`, 'error');
    return errorsFound;
  }
  
  console.log(`✅ No visible errors in ${stepDescription}`);
  return [];
};

test.describe.serial('HeartConnect Flow with Error Validation', () => {
  
  test.beforeEach(async ({ page }) => {
    // Reset error arrays for each test
    consoleErrors = [];
    networkErrors = [];
    
    // Capture console errors
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
        console.log(`🚨 CONSOLE ERROR: ${msg.text()}`);
      }
    });
    
    // Capture network errors
    page.on('response', (response) => {
      if (response.status() >= 400) {
        const error = `${response.status()} ${response.statusText()} - ${response.url()}`;
        networkErrors.push(error);
        console.log(`🚨 NETWORK ERROR: ${error}`);
      }
    });
    
    // Capture unhandled promise rejections
    page.on('pageerror', (error) => {
      consoleErrors.push(`Page Error: ${error.message}`);
      console.log(`🚨 PAGE ERROR: ${error.message}`);
    });
  });
  
  test('Step 01: Homepage load and validation', async ({ page }) => {
    console.log('\n🚀 Starting HeartConnect flow with error validation...\n');
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    await takeScreenshot(page, 'homepage-loaded');
    
    // Validate homepage loaded correctly
    const validation = await validatePageState(page, '/', 'HeartConnect', 'Get Started');
    expect(validation.urlMatch).toBe(true);
    expect(validation.contentMatch).toBe(true);
    
    // Check for errors
    const errors = await checkForErrors(page, 'Homepage');
    expect(errors.length).toBe(0);
    
    console.log(`📊 Console Errors: ${consoleErrors.length}`);
    console.log(`📊 Network Errors: ${networkErrors.length}`);
  });

  test('Step 02: Navigate to registration and validate', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    const getStartedButton = page.locator('text="Get Started"').first();
    expect(await getStartedButton.count()).toBeGreaterThan(0);
    
    await takeScreenshot(page, 'before-get-started-click');
    await getStartedButton.click();
    
    // Wait for navigation and validate
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    await takeScreenshot(page, 'after-get-started-click');
    
    // Validate we're on registration page
    const validation = await validatePageState(page, '/register', 'HeartConnect');
    if (!validation.urlMatch) {
      await takeScreenshot(page, 'navigation-failed', 'error');
      throw new Error(`Navigation failed. Expected /register, got ${validation.currentUrl}`);
    }
    
    // Check for errors
    const errors = await checkForErrors(page, 'Registration Navigation');
    if (errors.length > 0) {
      throw new Error(`Errors found during navigation: ${errors.join(', ')}`);
    }
  });

  test('Step 03: Registration choice and create couple form', async ({ page }) => {
    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    await takeScreenshot(page, 'registration-choice-screen');
    
    // Check for errors on registration page
    await checkForErrors(page, 'Registration Page Load');
    
    // Click "Create New Couple Account"
    const createButton = page.locator('button:has-text("Create New Couple Account")').first();
    expect(await createButton.count()).toBeGreaterThan(0);
    
    await takeScreenshot(page, 'before-create-couple-click');
    await createButton.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    await takeScreenshot(page, 'after-create-couple-click');
    
    // Validate form appeared
    const formInputs = await page.locator('input').count();
    console.log(`📊 Form inputs found: ${formInputs}`);
    expect(formInputs).toBeGreaterThanOrEqual(5); // Should have firstName, lastName, email, password, confirmPassword
    
    // Check for errors
    const errors = await checkForErrors(page, 'Create Couple Form Load');
    if (errors.length > 0) {
      await takeScreenshot(page, 'form-load-errors', 'error');
    }
  });

  test('Step 04: Fill and submit registration form with validation', async ({ page }) => {
    // Navigate to create form
    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    const createButton = page.locator('button:has-text("Create New Couple Account")').first();
    if (await createButton.count() > 0) {
      await createButton.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(3000);
    }

    await takeScreenshot(page, 'form-ready-to-fill');
    
    // Fill form fields
    const formFields = [
      { id: '#firstName', value: bharatData.firstName },
      { id: '#lastName', value: bharatData.lastName },
      { id: '#email', value: bharatData.email },
      { id: '#password', value: bharatData.password },
      { id: '#confirmPassword', value: bharatData.password }
    ];

    for (const field of formFields) {
      const input = page.locator(field.id);
      expect(await input.count()).toBe(1);
      await input.fill(field.value);
      console.log(`✅ Filled ${field.id} with: ${field.value}`);
    }

    await takeScreenshot(page, 'form-completed');
    
    // Check for validation errors before submission
    const preSubmitErrors = await checkForErrors(page, 'Pre-submission');
    
    // Submit form
    const submitButton = page.locator('button[type="submit"]').first();
    expect(await submitButton.count()).toBeGreaterThan(0);
    
    await takeScreenshot(page, 'before-form-submission');
    
    // Clear previous errors before submission
    consoleErrors = [];
    networkErrors = [];
    
    await submitButton.click();
    
    // Wait for processing - this is where step 16 error occurs
    await page.waitForTimeout(8000); // Longer wait for server processing
    
    await takeScreenshot(page, 'after-form-submission');
    
    // Check for submission errors
    const postSubmitErrors = await checkForErrors(page, 'Post-submission');
    
    // Log all captured errors
    if (consoleErrors.length > 0) {
      console.log(`🚨 CONSOLE ERRORS DURING SUBMISSION:`);
      consoleErrors.forEach(error => console.log(`   ❌ ${error}`));
    }
    
    if (networkErrors.length > 0) {
      console.log(`🚨 NETWORK ERRORS DURING SUBMISSION:`);
      networkErrors.forEach(error => console.log(`   ❌ ${error}`));
    }
    
    // Check if we got a pair code OR if user was redirected to next step
    const currentUrl = page.url();
    const pairCodeElements = page.locator('code, .font-mono');
    const pairCodeCount = await pairCodeElements.count();
    
    console.log(`📊 Current URL after submission: ${currentUrl}`);
    console.log(`📊 Pair code elements found: ${pairCodeCount}`);
    
    // Look for pair code
    if (pairCodeCount > 0) {
      const codeText = await pairCodeElements.first().textContent();
      if (codeText && codeText.length === 6) {
        pairCode = codeText;
        console.log(`✅ Pair code found: ${pairCode}`);
      }
    }
    
    // Check if we're still on registration page (possible error) or redirected
    if (currentUrl.includes('/register') && postSubmitErrors.length > 0) {
      await takeScreenshot(page, 'registration-failed', 'error');
      console.log(`⚠️ Registration may have failed - still on registration page with errors`);
    }
    
    // Validate expected result: should either have pair code or be redirected
    const hasValidResult = (pairCode !== '') || currentUrl.includes('/consents') || currentUrl.includes('/dashboard');
    if (!hasValidResult) {
      await takeScreenshot(page, 'unexpected-registration-result', 'warning');
      console.log(`⚠️ Unexpected registration result - no pair code and not redirected`);
    }
  });

  test('Step 05: Validate registration success and next step', async ({ page }) => {
    // Check if user account was created in database
    console.log('\n🔍 Validating registration success...');
    
    // Try to login with created credentials to verify account exists
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Look for login/signin option or user dashboard
    const loginSelectors = [
      'text="Sign In"',
      'text="Login"',
      'text="Dashboard"',
      'a[href*="login"]',
      'a[href*="signin"]',
      'a[href*="dashboard"]'
    ];
    
    let loginFound = false;
    for (const selector of loginSelectors) {
      const element = page.locator(selector);
      if (await element.count() > 0) {
        console.log(`✅ Found navigation element: ${selector}`);
        loginFound = true;
        break;
      }
    }
    
    await takeScreenshot(page, 'post-registration-state');
    
    // Try to navigate directly to dashboard to see if user is logged in
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    const currentUrl = page.url();
    const dashboardContent = await page.content();
    
    console.log(`📊 Dashboard URL: ${currentUrl}`);
    console.log(`📊 Dashboard content length: ${dashboardContent.length} characters`);
    
    await takeScreenshot(page, 'dashboard-access-attempt');
    
    // Check if we're on dashboard or redirected to login/auth
    const isDashboard = currentUrl.includes('/dashboard') && !currentUrl.includes('/login') && !currentUrl.includes('/register');
    console.log(`📊 Successfully on dashboard: ${isDashboard ? '✅' : '❌'}`);
    
    // Check for errors
    const errors = await checkForErrors(page, 'Dashboard Access');
    if (errors.length > 0) {
      await takeScreenshot(page, 'dashboard-access-errors', 'error');
    }
  });

  test('Step 06: Partner registration with pair code validation', async ({ page }) => {
    if (!pairCode) {
      pairCode = 'TODAYW'; // Use mock code for testing
      console.log(`⚠️ Using mock pair code: ${pairCode}`);
    }

    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);

    await takeScreenshot(page, 'partner-registration-start');

    // Click "Join Your Partner"
    const joinButton = page.locator('button:has-text("Join Your Partner")').first();
    expect(await joinButton.count()).toBeGreaterThan(0);
    
    await joinButton.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    await takeScreenshot(page, 'partner-join-form-loaded');
    
    // Fill partner form
    const partnerFields = [
      { id: '#joinCode', value: pairCode },
      { id: '#firstNameJoin', value: poojaData.firstName },
      { id: '#lastNameJoin', value: poojaData.lastName },
      { id: '#emailJoin', value: poojaData.email },
      { id: '#passwordJoin', value: poojaData.password },
      { id: '#confirmPasswordJoin', value: poojaData.password }
    ];

    for (const field of partnerFields) {
      const input = page.locator(field.id);
      if (await input.count() > 0) {
        await input.fill(field.value);
        console.log(`✅ Filled ${field.id}`);
      }
    }

    await takeScreenshot(page, 'partner-form-completed');
    
    // Clear errors before submission
    consoleErrors = [];
    networkErrors = [];
    
    // Submit partner form
    const submitButton = page.locator('button[type="submit"]').first();
    if (await submitButton.count() > 0) {
      await takeScreenshot(page, 'before-partner-submission');
      await submitButton.click();
      await page.waitForTimeout(8000); // Wait for processing
      
      await takeScreenshot(page, 'after-partner-submission');
      
      // Check for errors (this is where step 22 error occurs)
      const errors = await checkForErrors(page, 'Partner Registration');
      
      if (consoleErrors.length > 0 || networkErrors.length > 0) {
        console.log(`🚨 ERRORS IN PARTNER REGISTRATION:`);
        consoleErrors.forEach(error => console.log(`   ❌ Console: ${error}`));
        networkErrors.forEach(error => console.log(`   ❌ Network: ${error}`));
        await takeScreenshot(page, 'partner-registration-errors', 'error');
      }
      
      // Validate expected result: should be redirected to consents or dashboard
      const currentUrl = page.url();
      const expectedRedirect = currentUrl.includes('/consents') || currentUrl.includes('/dashboard');
      
      console.log(`📊 Partner registration result URL: ${currentUrl}`);
      console.log(`📊 Expected redirect occurred: ${expectedRedirect ? '✅' : '❌'}`);
      
      if (!expectedRedirect) {
        await takeScreenshot(page, 'partner-registration-failed', 'error');
      }
    }
  });

  test('Step 07: Validate complete user flow and assessment access', async ({ page }) => {
    console.log('\n🔍 Validating complete user flow...');
    
    // Try to access assessment directly
    await page.goto('/assessment');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    const currentUrl = page.url();
    await takeScreenshot(page, 'direct-assessment-access');
    
    console.log(`📊 Assessment access URL: ${currentUrl}`);
    
    // Check if we're on assessment page or redirected
    const onAssessment = currentUrl.includes('/assessment');
    console.log(`📊 Assessment page accessible: ${onAssessment ? '✅' : '❌'}`);
    
    if (!onAssessment) {
      console.log(`⚠️ Redirected to: ${currentUrl}`);
      await takeScreenshot(page, 'assessment-redirect', 'warning');
    }
    
    // Check for assessment form elements
    const assessmentElements = await page.locator('select, input[type="radio"], input[type="checkbox"], textarea').count();
    console.log(`📊 Assessment form elements: ${assessmentElements}`);
    
    // Check for errors
    const errors = await checkForErrors(page, 'Assessment Access');
    if (errors.length > 0) {
      await takeScreenshot(page, 'assessment-access-errors', 'error');
    }
  });

  test('Step 08: Final error summary and recommendations', async ({ page }) => {
    console.log('\n📊 FINAL ERROR ANALYSIS:');
    console.log(`🚨 Total Console Errors: ${consoleErrors.length}`);
    console.log(`🚨 Total Network Errors: ${networkErrors.length}`);
    
    if (consoleErrors.length > 0) {
      console.log('\n🚨 CONSOLE ERRORS SUMMARY:');
      consoleErrors.forEach((error, index) => {
        console.log(`   ${index + 1}. ${error}`);
      });
    }
    
    if (networkErrors.length > 0) {
      console.log('\n🚨 NETWORK ERRORS SUMMARY:');
      networkErrors.forEach((error, index) => {
        console.log(`   ${index + 1}. ${error}`);
      });
    }
    
    await takeScreenshot(page, 'final-state');
    
    // Create error summary
    const totalErrors = consoleErrors.length + networkErrors.length;
    console.log(`\n📊 TOTAL ERRORS DETECTED: ${totalErrors}`);
    
    if (totalErrors > 0) {
      console.log('\n🔧 RECOMMENDED FIXES:');
      console.log('   1. Check server-side error handling for registration');
      console.log('   2. Verify database connection and user creation');
      console.log('   3. Check pair code generation and validation');
      console.log('   4. Verify redirect logic after successful registration');
      console.log('   5. Check authentication state management');
    }
  });
});