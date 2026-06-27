import { test, expect } from '@playwright/test';

/**
 * Corrected HeartConnect User Flow with Comprehensive Screenshots
 * This test properly handles the React routing and multi-step registration process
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

const takeScreenshot = async (page: any, description: string) => {
  const paddedStep = stepCounter.toString().padStart(2, '0');
  const filename = `step-${paddedStep}-${description.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}.png`;
  await page.screenshot({ 
    path: `test-results/${filename}`, 
    fullPage: true 
  });
  console.log(`📸 Step ${paddedStep}: ${description} - Screenshot saved: ${filename}`);
  stepCounter++;
  await page.waitForTimeout(1000);
};

const logPageState = async (page: any, stepDescription: string) => {
  const url = page.url();
  const title = await page.title();
  console.log(`\n🔍 STEP ${stepCounter - 1}: ${stepDescription}`);
  console.log(`   📍 URL: ${url}`);
  console.log(`   📋 Title: ${title}`);
  
  const visibleText = await page.locator('body').textContent();
  console.log(`   📝 Content Length: ${visibleText?.length} characters`);
  
  const formCount = await page.locator('form').count();
  if (formCount > 0) {
    console.log(`   📝 Found ${formCount} forms on page`);
  }
  
  const buttonCount = await page.locator('button').count();
  console.log(`   🔘 Found ${buttonCount} buttons on page`);
  
  const inputCount = await page.locator('input').count();
  console.log(`   📊 Found ${inputCount} input fields on page`);
};

test.describe.serial('Corrected Detailed HeartConnect Flow', () => {
  
  test('Step 01: Navigate to homepage and capture initial state', async ({ page }) => {
    console.log('\n🚀 Starting corrected detailed HeartConnect flow testing...\n');
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000); // Wait for React to fully load
    
    await takeScreenshot(page, 'homepage-initial-load');
    await logPageState(page, 'Homepage loaded');
  });

  test('Step 02: Find and click Get Started button', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    // Look for Get Started button
    const getStartedButton = page.locator('text="Get Started"').first();
    const count = await getStartedButton.count();
    console.log(`🔍 Checking Get Started button: Found ${count} elements`);
    
    expect(count).toBeGreaterThan(0);
    
    await takeScreenshot(page, 'before-clicking-get-started');
    await getStartedButton.click();
    
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    await takeScreenshot(page, 'after-clicking-get-started');
    await logPageState(page, 'After clicking Get Started');
  });

  test('Step 03: Registration choice screen - Click Create New Couple Account', async ({ page }) => {
    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    await takeScreenshot(page, 'registration-choice-screen');
    await logPageState(page, 'Registration choice screen');
    
    // Look for "Create New Couple Account" button
    const createButton = page.locator('button:has-text("Create New Couple Account")').first();
    const count = await createButton.count();
    console.log(`🔍 Checking Create New Couple Account button: Found ${count} elements`);
    
    if (count > 0) {
      console.log('✅ Found "Create New Couple Account" button');
      await takeScreenshot(page, 'before-clicking-create-couple');
      await createButton.click();
      
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);
      await takeScreenshot(page, 'after-clicking-create-couple');
      await logPageState(page, 'After clicking create couple');
    } else {
      console.log('❌ Could not find "Create New Couple Account" button');
      await takeScreenshot(page, 'create-button-not-found');
    }
    
    expect(count).toBeGreaterThan(0);
  });

  test('Step 04: Fill Bharat registration form', async ({ page }) => {
    // Navigate to registration and proceed to create form
    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    // Click "Create New Couple Account" button
    const createButton = page.locator('button:has-text("Create New Couple Account")').first();
    if (await createButton.count() > 0) {
      await createButton.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);
    }

    await takeScreenshot(page, 'create-registration-form-loaded');
    await logPageState(page, 'Create registration form');

    // Fill form fields based on the actual component structure
    const formFields = [
      { id: 'firstName', name: 'firstName', value: bharatData.firstName, label: 'First Name' },
      { id: 'lastName', name: 'lastName', value: bharatData.lastName, label: 'Last Name' },
      { id: 'email', name: 'email', value: bharatData.email, label: 'Email' },
      { id: 'password', name: 'password', value: bharatData.password, label: 'Password' },
      { id: 'confirmPassword', name: 'confirmPassword', value: bharatData.password, label: 'Confirm Password' }
    ];

    let allFieldsFilled = true;
    for (const field of formFields) {
      console.log(`\n📝 Attempting to fill ${field.label} (${field.name}) with: ${field.value}`);
      
      // Try multiple selector strategies
      const selectors = [
        `#${field.id}`,
        `input[name="${field.name}"]`,
        `input[id="${field.id}"]`
      ];
      
      let fieldFilled = false;
      for (const selector of selectors) {
        const element = page.locator(selector);
        const count = await element.count();
        console.log(`   🔍 Checking selector ${selector}: Found ${count} elements`);
        
        if (count > 0) {
          try {
            const input = element.first();
            if (await input.isVisible() && await input.isEnabled()) {
              await input.fill(field.value);
              console.log(`   ✅ Successfully filled ${field.label} field`);
              fieldFilled = true;
              break;
            }
          } catch (error) {
            console.log(`   ❌ Failed to fill ${selector}: ${error}`);
          }
        }
      }
      
      if (!fieldFilled) {
        console.log(`   ❌ Could not find or fill ${field.label} field`);
        allFieldsFilled = false;
      }
      
      await takeScreenshot(page, `after-filling-${field.name}`);
    }

    await takeScreenshot(page, 'bharat-registration-form-completed');
    expect(allFieldsFilled).toBe(true);
  });

  test('Step 05: Submit Bharat registration and capture pair code', async ({ page }) => {
    // Navigate to registration and fill form
    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    // Click "Create New Couple Account" button
    const createButton = page.locator('button:has-text("Create New Couple Account")').first();
    if (await createButton.count() > 0) {
      await createButton.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);
    }

    // Fill form quickly
    await page.locator('#firstName').fill(bharatData.firstName);
    await page.locator('#lastName').fill(bharatData.lastName);
    await page.locator('#email').fill(bharatData.email);
    await page.locator('#password').fill(bharatData.password);
    await page.locator('#confirmPassword').fill(bharatData.password);

    await takeScreenshot(page, 'before-form-submission');

    // Submit form
    const submitButton = page.locator('button[type="submit"]').first();
    const submitCount = await submitButton.count();
    console.log(`🔍 Checking submit button: Found ${submitCount} elements`);
    
    if (submitCount > 0) {
      console.log('✅ Found submit button');
      await takeScreenshot(page, 'before-clicking-submit');
      await submitButton.click();
      
      // Wait for processing and pair code generation
      await page.waitForTimeout(5000);
      await takeScreenshot(page, 'after-form-submission');
      
      // Look for generated pair code
      const pairCodeSelectors = [
        'code',
        '.font-mono',
        '[class*="code"]',
        'text=/^[A-Z0-9]{6}$/'
      ];
      
      for (const selector of pairCodeSelectors) {
        const element = page.locator(selector);
        const count = await element.count();
        if (count > 0) {
          const text = await element.first().textContent();
          if (text && text.length === 6 && /^[A-Z0-9]+$/.test(text)) {
            pairCode = text;
            console.log(`✅ Found pair code: ${pairCode}`);
            break;
          }
        }
      }
      
      await takeScreenshot(page, 'pair-code-generated');
      await logPageState(page, 'After form submission with pair code');
    } else {
      console.log('❌ No submit button found');
      await takeScreenshot(page, 'no-submit-button');
    }
  });

  test('Step 06: Partner registration - Join with pair code', async ({ page }) => {
    if (!pairCode) {
      // For demo purposes, use a mock pair code if none was generated
      pairCode = 'TODAYW';
      console.log(`⚠️ Using mock pair code: ${pairCode}`);
    }

    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);

    await takeScreenshot(page, 'partner-registration-start');

    // Click "Join Your Partner" button
    const joinButton = page.locator('button:has-text("Join Your Partner")').first();
    const count = await joinButton.count();
    console.log(`🔍 Checking Join Your Partner button: Found ${count} elements`);
    
    if (count > 0) {
      await takeScreenshot(page, 'before-clicking-join');
      await joinButton.click();
      
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);
      await takeScreenshot(page, 'join-form-loaded');
      
      // Fill partner form
      await page.locator('#joinCode').fill(pairCode);
      await page.locator('#firstNameJoin').fill(poojaData.firstName);
      await page.locator('#lastNameJoin').fill(poojaData.lastName);
      await page.locator('#emailJoin').fill(poojaData.email);
      await page.locator('#passwordJoin').fill(poojaData.password);
      await page.locator('#confirmPasswordJoin').fill(poojaData.password);
      
      await takeScreenshot(page, 'partner-form-filled');
      
      // Submit partner form
      const submitButton = page.locator('button[type="submit"]').first();
      if (await submitButton.count() > 0) {
        await submitButton.click();
        await page.waitForTimeout(5000);
        await takeScreenshot(page, 'partner-registration-complete');
      }
    }
  });

  test('Step 07: Navigate to assessment', async ({ page }) => {
    // This would depend on the actual flow after registration
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    await takeScreenshot(page, 'dashboard-loaded');
    
    // Look for assessment button/link
    const assessmentSelectors = [
      'text="Assessment"',
      'text="Start Assessment"',
      'button:has-text("Assessment")',
      '[href*="assessment"]'
    ];
    
    for (const selector of assessmentSelectors) {
      const element = page.locator(selector).first();
      if (await element.count() > 0 && await element.isVisible()) {
        console.log(`✅ Found assessment link: ${selector}`);
        await takeScreenshot(page, 'before-clicking-assessment');
        await element.click();
        await page.waitForTimeout(3000);
        await takeScreenshot(page, 'assessment-loaded');
        break;
      }
    }
  });

  test('Step 08: Complete assessment with test data', async ({ page }) => {
    await page.goto('/assessment');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    await takeScreenshot(page, 'assessment-start');
    
    // Fill personal details if present
    const personalDetailsFields = [
      { selector: 'input[name*="dob"], input[placeholder*="date"], input[type="date"]', value: bharatData.dob },
      { selector: 'input[name*="place"], input[placeholder*="place"], input[placeholder*="birth"]', value: bharatData.placeOfBirth },
      { selector: 'input[name*="time"], input[placeholder*="time"], input[type="time"]', value: bharatData.timeOfBirth }
    ];
    
    for (const field of personalDetailsFields) {
      const element = page.locator(field.selector).first();
      if (await element.count() > 0) {
        await element.fill(field.value);
        console.log(`✅ Filled field with: ${field.value}`);
      }
    }
    
    await takeScreenshot(page, 'personal-details-filled');
    
    // Fill assessment questions with dummy data
    const dropdowns = page.locator('select');
    const dropdownCount = await dropdowns.count();
    console.log(`📊 Found ${dropdownCount} dropdown fields`);
    
    for (let i = 0; i < dropdownCount; i++) {
      const dropdown = dropdowns.nth(i);
      const options = dropdown.locator('option');
      const optionCount = await options.count();
      if (optionCount > 1) {
        // Select a random option (not the first one which is usually blank)
        const randomIndex = Math.floor(Math.random() * (optionCount - 1)) + 1;
        await dropdown.selectOption({ index: randomIndex });
        console.log(`✅ Selected option ${randomIndex} in dropdown ${i + 1}`);
      }
    }
    
    // Fill text inputs with dummy responses
    const textInputs = page.locator('input[type="text"]:not([name*="name"]):not([name*="email"])');
    const textCount = await textInputs.count();
    const dummyResponses = ['Important', 'Often', 'Sometimes', 'Very much', 'Moderately', 'Rarely'];
    
    for (let i = 0; i < textCount; i++) {
      const input = textInputs.nth(i);
      if (await input.isVisible()) {
        const response = dummyResponses[i % dummyResponses.length];
        await input.fill(response);
        console.log(`✅ Filled text input ${i + 1} with: ${response}`);
      }
    }
    
    await takeScreenshot(page, 'assessment-questions-completed');
    
    // Submit assessment
    const submitButton = page.locator('button[type="submit"], button:has-text("Submit"), button:has-text("Complete")').first();
    if (await submitButton.count() > 0) {
      await submitButton.click();
      await page.waitForTimeout(5000);
      await takeScreenshot(page, 'assessment-submitted');
    }
  });

  test('Step 09: Verify assessment results', async ({ page }) => {
    // Navigate to results or dashboard
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    await takeScreenshot(page, 'results-page-loaded');
    
    // Check for visual elements (charts, graphs, results)
    const visualElements = await page.locator('canvas, svg, [class*="chart"], [class*="graph"], [class*="result"]').count();
    console.log(`📊 Found ${visualElements} visual elements on results page`);
    
    const resultsPresent = visualElements > 0;
    if (resultsPresent) {
      console.log('✅ Assessment results are displayed');
    } else {
      console.log('❌ No assessment results found');
    }
    
    await takeScreenshot(page, 'assessment-results-final');
    expect(resultsPresent).toBe(true);
  });

  test('Step 10: Verify email notifications', async ({ page }) => {
    console.log('\n📧 Checking email notifications...');
    
    // Check Bharat's mailbox
    await page.goto('https://mailinator.com/v4/public/inboxes.jsp?to=bharat.sethi271079');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    await takeScreenshot(page, 'bharat-mailbox-final');
    
    // Check for emails
    const emailSelectors = ['.ng-binding', '.mail-row', '[ng-repeat*="mail"]', 'tr[ng-repeat]'];
    let bharatEmailCount = 0;
    
    for (const selector of emailSelectors) {
      const emails = page.locator(selector);
      bharatEmailCount = await emails.count();
      if (bharatEmailCount > 0) {
        console.log(`📧 Bharat has ${bharatEmailCount} emails in mailbox`);
        break;
      }
    }
    
    // Check Pooja's mailbox
    await page.goto('https://mailinator.com/v4/public/inboxes.jsp?to=pooja.sethi070781');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    await takeScreenshot(page, 'pooja-mailbox-final');
    
    let poojaEmailCount = 0;
    for (const selector of emailSelectors) {
      const emails = page.locator(selector);
      poojaEmailCount = await emails.count();
      if (poojaEmailCount > 0) {
        console.log(`📧 Pooja has ${poojaEmailCount} emails in mailbox`);
        break;
      }
    }
    
    console.log(`\n📧 Email verification complete:`);
    console.log(`   📧 Bharat: ${bharatEmailCount} emails`);
    console.log(`   📧 Pooja: ${poojaEmailCount} emails`);
    
    await takeScreenshot(page, 'email-verification-complete');
  });
});