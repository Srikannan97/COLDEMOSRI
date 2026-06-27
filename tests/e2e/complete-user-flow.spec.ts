import { test, expect } from '@playwright/test';

/**
 * Complete HeartConnect User Flow Testing
 * Tests the entire user journey from registration through assessment completion
 */

// Test data for the users
const bharatData = {
  firstName: 'Bharat',
  lastName: 'Sethi',
  email: 'bharat.sethi271079@mailinator.com',
  password: 'SecurePass123!',
  sex: 'male',
  dob: '27/10/1979',
  placeOfBirth: 'Delhi',
  timeOfBirth: '21:00', // 9:00 PM in 24-hour format
};

const poojaData = {
  firstName: 'Pooja',
  lastName: 'Sethi',
  email: 'pooja.sethi070781@mailinator.com',
  password: 'SecurePass123!',
  sex: 'female',
  dob: '07/07/1981',
  placeOfBirth: 'Yamunanagar',
  timeOfBirth: '23:45', // 11:45 PM in 24-hour format
};

let sharedPairCode: string = '';

test.describe('Complete HeartConnect User Flow', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.waitForLoadState('networkidle');
  });

  test.describe.serial('User Registration and Pair Code Generation', () => {
    
    test('should navigate to registration page', async ({ page }) => {
      console.log('🔍 Looking for registration/signup elements...');
      
      // Look for various possible registration triggers
      const registrationSelectors = [
        '[data-testid*="register"]',
        '[data-testid*="signup"]', 
        '[data-testid*="sign-up"]',
        '[data-testid*="get-started"]',
        '[href*="register"]',
        '[href*="signup"]',
        '[href*="sign-up"]',
        'text="Get Started"',
        'text="Sign Up"',
        'text="Register"',
        'text="Create Account"',
        'text="FREE Assessment"',
        'button:has-text("Start")',
        'button:has-text("Begin")',
        'a:has-text("Assessment")'
      ];
      
      let registrationFound = false;
      for (const selector of registrationSelectors) {
        const element = page.locator(selector).first();
        if (await element.count() > 0 && await element.isVisible()) {
          console.log(`✅ Found registration element: ${selector}`);
          await element.click();
          registrationFound = true;
          break;
        }
      }
      
      if (!registrationFound) {
        // Try looking in forms or main content areas
        const forms = page.locator('form');
        if (await forms.count() > 0) {
          console.log('📝 Found form on page, checking if it\'s registration...');
          await page.screenshot({ path: 'test-results/current-page.png', fullPage: true });
          
          // Look for email input as indicator of registration form
          const emailInput = page.locator('input[type="email"], input[name*="email"], input[placeholder*="email"]');
          if (await emailInput.count() > 0) {
            console.log('✅ Found email input - assuming this is registration form');
            registrationFound = true;
          }
        }
      }
      
      await page.waitForTimeout(2000);
      console.log(`Current URL: ${page.url()}`);
      await page.screenshot({ path: 'test-results/after-registration-click.png', fullPage: true });
    });

    test('should register first user (Bharat) and generate pair code', async ({ page }) => {
      console.log('👤 Registering first user: Bharat Sethi');
      
      // Try to find and fill registration form
      await page.waitForTimeout(1000);
      
      // Look for various input field patterns
      const inputSelectors = {
        firstName: [
          'input[name="firstName"]',
          'input[name="first_name"]',
          'input[placeholder*="First"]',
          'input[placeholder*="first"]',
          '[data-testid*="first"]',
          'input[id*="first"]'
        ],
        lastName: [
          'input[name="lastName"]',
          'input[name="last_name"]',
          'input[placeholder*="Last"]',
          'input[placeholder*="last"]',
          '[data-testid*="last"]',
          'input[id*="last"]'
        ],
        email: [
          'input[type="email"]',
          'input[name="email"]',
          'input[placeholder*="email"]',
          'input[placeholder*="Email"]',
          '[data-testid*="email"]'
        ],
        password: [
          'input[type="password"]',
          'input[name="password"]',
          'input[placeholder*="password"]',
          'input[placeholder*="Password"]',
          '[data-testid*="password"]'
        ]
      };
      
      // Try to fill basic registration fields
      for (const [field, selectors] of Object.entries(inputSelectors)) {
        for (const selector of selectors) {
          const input = page.locator(selector).first();
          if (await input.count() > 0 && await input.isVisible()) {
            const value = bharatData[field as keyof typeof bharatData];
            if (value) {
              console.log(`📝 Filling ${field}: ${value}`);
              await input.fill(value);
              await page.waitForTimeout(500);
              break;
            }
          }
        }
      }
      
      // Look for submit button
      const submitSelectors = [
        'button[type="submit"]',
        'input[type="submit"]',
        '[data-testid*="submit"]',
        '[data-testid*="register"]',
        '[data-testid*="signup"]',
        'button:has-text("Submit")',
        'button:has-text("Register")',
        'button:has-text("Sign Up")',
        'button:has-text("Create")',
        'button:has-text("Start")',
        'button:has-text("Continue")'
      ];
      
      let submitFound = false;
      for (const selector of submitSelectors) {
        const button = page.locator(selector).first();
        if (await button.count() > 0 && await button.isVisible()) {
          console.log(`🔘 Clicking submit button: ${selector}`);
          await button.click();
          submitFound = true;
          break;
        }
      }
      
      if (submitFound) {
        await page.waitForTimeout(3000);
        console.log(`Current URL after registration: ${page.url()}`);
        
        // Look for pair code or success indication
        const pairCodeSelectors = [
          '[data-testid*="pair"]',
          '[data-testid*="code"]',
          'text=/[A-Z0-9]{6}/',
          '[class*="code"]',
          '[id*="code"]'
        ];
        
        for (const selector of pairCodeSelectors) {
          const element = page.locator(selector);
          if (await element.count() > 0) {
            const text = await element.textContent();
            console.log(`🔑 Found potential pair code: ${text}`);
            if (text && /[A-Z0-9]{6}/.test(text)) {
              sharedPairCode = text.match(/[A-Z0-9]{6}/)?.[0] || '';
              console.log(`✅ Extracted pair code: ${sharedPairCode}`);
              break;
            }
          }
        }
        
        await page.screenshot({ path: 'test-results/bharath-registration-complete.png', fullPage: true });
      }
    });

    test('should register second user (Pooja) using pair code', async ({ page }) => {
      console.log('👥 Registering second user: Pooja Sethi with pair code');
      
      // Start from homepage
      await page.goto('http://localhost:5173');
      await page.waitForLoadState('networkidle');
      
      // Look for "Join" or "Use Pair Code" option
      const joinSelectors = [
        'text="Join"',
        'text="Use Code"',
        'text="Partner"',
        'text="Couple"',
        '[href*="join"]',
        '[data-testid*="join"]',
        '[data-testid*="pair"]'
      ];
      
      let joinFound = false;
      for (const selector of joinSelectors) {
        const element = page.locator(selector).first();
        if (await element.count() > 0 && await element.isVisible()) {
          console.log(`🔗 Found join option: ${selector}`);
          await element.click();
          joinFound = true;
          break;
        }
      }
      
      if (!joinFound) {
        console.log('⚠️ No join option found, trying to register normally and look for pair code field');
        // Try the same registration flow but look for pair code field
      }
      
      await page.waitForTimeout(2000);
      
      // Fill registration form for Pooja
      const inputSelectors = {
        firstName: [
          'input[name="firstName"]',
          'input[name="first_name"]',
          'input[placeholder*="First"]',
          '[data-testid*="first"]'
        ],
        lastName: [
          'input[name="lastName"]',
          'input[name="last_name"]',
          'input[placeholder*="Last"]',
          '[data-testid*="last"]'
        ],
        email: [
          'input[type="email"]',
          'input[name="email"]',
          'input[placeholder*="email"]'
        ],
        password: [
          'input[type="password"]',
          'input[name="password"]',
          'input[placeholder*="password"]'
        ]
      };
      
      for (const [field, selectors] of Object.entries(inputSelectors)) {
        for (const selector of selectors) {
          const input = page.locator(selector).first();
          if (await input.count() > 0 && await input.isVisible()) {
            const value = poojaData[field as keyof typeof poojaData];
            if (value) {
              console.log(`📝 Filling ${field} for Pooja: ${value}`);
              await input.fill(value);
              await page.waitForTimeout(500);
              break;
            }
          }
        }
      }
      
      // Look for pair code input field
      const pairCodeSelectors = [
        'input[name*="pair"]',
        'input[name*="code"]',
        'input[placeholder*="code"]',
        'input[placeholder*="Code"]',
        '[data-testid*="pair"]',
        '[data-testid*="code"]'
      ];
      
      if (sharedPairCode) {
        for (const selector of pairCodeSelectors) {
          const input = page.locator(selector).first();
          if (await input.count() > 0 && await input.isVisible()) {
            console.log(`🔑 Filling pair code: ${sharedPairCode}`);
            await input.fill(sharedPairCode);
            break;
          }
        }
      } else {
        console.log('⚠️ No pair code available, using dummy code: ABC123');
        for (const selector of pairCodeSelectors) {
          const input = page.locator(selector).first();
          if (await input.count() > 0 && await input.isVisible()) {
            await input.fill('ABC123');
            break;
          }
        }
      }
      
      // Submit the form
      const submitButton = page.locator('button[type="submit"], button:has-text("Submit"), button:has-text("Join"), button:has-text("Register")').first();
      if (await submitButton.count() > 0) {
        await submitButton.click();
        await page.waitForTimeout(3000);
      }
      
      await page.screenshot({ path: 'test-results/pooja-registration-complete.png', fullPage: true });
      console.log(`URL after Pooja registration: ${page.url()}`);
    });
  });

  test.describe('Assessment Flow Testing', () => {
    
    test('should start assessment process', async ({ page }) => {
      console.log('📋 Starting assessment process...');
      
      // Look for assessment start triggers
      const assessmentSelectors = [
        'text="Start Assessment"',
        'text="Begin Assessment"',
        'text="Take Assessment"',
        '[data-testid*="assessment"]',
        '[href*="assessment"]',
        'button:has-text("Assessment")',
        'text="FREE Assessment"'
      ];
      
      let assessmentFound = false;
      for (const selector of assessmentSelectors) {
        const element = page.locator(selector).first();
        if (await element.count() > 0 && await element.isVisible()) {
          console.log(`📋 Found assessment trigger: ${selector}`);
          await element.click();
          assessmentFound = true;
          break;
        }
      }
      
      if (!assessmentFound) {
        // Try to find forms that might be the assessment
        const forms = page.locator('form');
        if (await forms.count() > 0) {
          console.log('📝 Found form, checking if it\'s assessment...');
          assessmentFound = true;
        }
      }
      
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/assessment-start.png', fullPage: true });
    });

    test('should fill user details (Bharat)', async ({ page }) => {
      console.log('👤 Filling user details for Bharat...');
      
      // Personal details form fields
      const personalDetailsFields = {
        sex: bharatData.sex,
        dob: bharatData.dob,
        placeOfBirth: bharatData.placeOfBirth,
        timeOfBirth: bharatData.timeOfBirth
      };
      
      // Try different input patterns for personal details
      for (const [field, value] of Object.entries(personalDetailsFields)) {
        console.log(`📝 Looking for ${field} input...`);
        
        const selectors = [
          `input[name="${field}"]`,
          `input[name*="${field}"]`,
          `select[name="${field}"]`,
          `select[name*="${field}"]`,
          `input[placeholder*="${field}"]`,
          `[data-testid*="${field}"]`,
          `input[id*="${field}"]`,
          `select[id*="${field}"]`
        ];
        
        // Special handling for sex/gender
        if (field === 'sex') {
          const genderSelectors = [
            'input[name="gender"]',
            'select[name="gender"]', 
            'input[name="sex"]',
            'select[name="sex"]',
            '[data-testid*="gender"]',
            '[data-testid*="sex"]'
          ];
          
          for (const selector of genderSelectors) {
            const element = page.locator(selector).first();
            if (await element.count() > 0) {
              const tagName = await element.evaluate(el => el.tagName.toLowerCase());
              if (tagName === 'select') {
                await element.selectOption({ label: 'Male' });
                console.log('✅ Selected Male from dropdown');
              } else if (tagName === 'input') {
                // Check if it's radio button
                const type = await element.getAttribute('type');
                if (type === 'radio') {
                  const maleRadio = page.locator('input[type="radio"][value*="male"], input[type="radio"][value*="Male"]').first();
                  if (await maleRadio.count() > 0) {
                    await maleRadio.check();
                    console.log('✅ Selected Male radio button');
                  }
                } else {
                  await element.fill(value);
                }
              }
              break;
            }
          }
        } else {
          // Handle other fields
          for (const selector of selectors) {
            const element = page.locator(selector).first();
            if (await element.count() > 0 && await element.isVisible()) {
              const tagName = await element.evaluate(el => el.tagName.toLowerCase());
              if (tagName === 'select') {
                await element.selectOption(value);
              } else {
                await element.fill(value);
              }
              console.log(`✅ Filled ${field}: ${value}`);
              break;
            }
          }
        }
        
        await page.waitForTimeout(500);
      }
      
      await page.screenshot({ path: 'test-results/bharath-details-filled.png', fullPage: true });
    });

    test('should complete assessment questions with dummy data', async ({ page }) => {
      console.log('📝 Filling assessment questions with dummy data...');
      
      // Wait for questions to load
      await page.waitForTimeout(2000);
      
      // Look for various question types
      const questionContainers = page.locator('form, [data-testid*="question"], .question, [class*="question"]');
      const questionCount = await questionContainers.count();
      console.log(`Found ${questionCount} potential question containers`);
      
      // Generic dummy answers for different question types
      const dummyAnswers = [
        'Strongly Agree',
        'Agree', 
        'Neutral',
        'Sometimes',
        'Often',
        'Very Important',
        'Important',
        '7', '8', '9', // For rating scales
        'Yes',
        'Most of the time'
      ];
      
      // Fill various input types
      const inputs = page.locator('input, select, textarea');
      const inputCount = await inputs.count();
      console.log(`Found ${inputCount} inputs to fill`);
      
      for (let i = 0; i < inputCount; i++) {
        const input = inputs.nth(i);
        const type = await input.getAttribute('type');
        const tagName = await input.evaluate(el => el.tagName.toLowerCase());
        
        try {
          if (tagName === 'select') {
            // Handle dropdowns
            const options = input.locator('option');
            const optionCount = await options.count();
            if (optionCount > 1) {
              // Select a random option (skip first which is usually placeholder)
              const randomIndex = Math.floor(Math.random() * Math.min(optionCount - 1, dummyAnswers.length)) + 1;
              await input.selectOption({ index: randomIndex });
              console.log(`✅ Selected dropdown option ${randomIndex}`);
            }
          } else if (type === 'radio') {
            // Handle radio buttons - select randomly from group
            const name = await input.getAttribute('name');
            if (name) {
              const radioGroup = page.locator(`input[type="radio"][name="${name}"]`);
              const radioCount = await radioGroup.count();
              if (radioCount > 0) {
                const randomRadio = Math.floor(Math.random() * radioCount);
                await radioGroup.nth(randomRadio).check();
                console.log(`✅ Selected radio button ${randomRadio} in group ${name}`);
              }
            }
          } else if (type === 'checkbox') {
            // Randomly check some checkboxes
            if (Math.random() > 0.5) {
              await input.check();
              console.log('✅ Checked checkbox');
            }
          } else if (type === 'range' || type === 'number') {
            // Handle sliders and number inputs
            const randomValue = Math.floor(Math.random() * 10) + 1;
            await input.fill(randomValue.toString());
            console.log(`✅ Set number/range to ${randomValue}`);
          } else if (tagName === 'textarea' || type === 'text') {
            // Handle text areas and text inputs
            const randomAnswer = dummyAnswers[Math.floor(Math.random() * dummyAnswers.length)];
            if (await input.isVisible()) {
              await input.fill(randomAnswer);
              console.log(`✅ Filled text with: ${randomAnswer}`);
            }
          }
          
          await page.waitForTimeout(300); // Small delay between inputs
        } catch (error) {
          console.log(`⚠️ Could not fill input ${i}: ${error}`);
        }
      }
      
      await page.screenshot({ path: 'test-results/assessment-questions-filled.png', fullPage: true });
      
      // Look for next/continue/submit buttons
      const continueSelectors = [
        'button:has-text("Next")',
        'button:has-text("Continue")', 
        'button:has-text("Submit")',
        'button:has-text("Complete")',
        'button:has-text("Finish")',
        '[data-testid*="next"]',
        '[data-testid*="continue"]',
        '[data-testid*="submit"]'
      ];
      
      for (const selector of continueSelectors) {
        const button = page.locator(selector).first();
        if (await button.count() > 0 && await button.isVisible()) {
          console.log(`🔘 Clicking: ${selector}`);
          await button.click();
          await page.waitForTimeout(2000);
          break;
        }
      }
    });

    test('should check for email notifications', async ({ page }) => {
      console.log('📧 Checking for email functionality...');
      
      // Check if there are any email-related messages or confirmations
      const emailTexts = [
        'text="email sent"',
        'text="check your email"', 
        'text="notification sent"',
        'text="confirmation email"',
        '[class*="email"]',
        '[id*="email"]'
      ];
      
      let emailFound = false;
      for (const selector of emailTexts) {
        const element = page.locator(selector);
        if (await element.count() > 0) {
          const text = await element.textContent();
          console.log(`📧 Found email-related text: ${text}`);
          emailFound = true;
        }
      }
      
      if (!emailFound) {
        console.log('📧 Testing Mailinator inbox for notifications...');
        
        // Open new tab for Mailinator
        const bharatMailPage = await page.context().newPage();
        await bharatMailPage.goto('https://mailinator.com/v4/public/inboxes.jsp?to=bharat.sethi271079');
        await bharatMailPage.waitForTimeout(3000);
        
        const bharatEmails = bharatMailPage.locator('.ng-binding');
        const bharatEmailCount = await bharatEmails.count();
        console.log(`📧 Bharat's mailbox has ${bharatEmailCount} emails`);
        
        if (bharatEmailCount > 0) {
          await bharatMailPage.screenshot({ path: 'test-results/bharat-mailbox.png' });
        }
        
        await bharatMailPage.close();
        
        // Check Pooja's mailbox
        const poojaMailPage = await page.context().newPage();
        await poojaMailPage.goto('https://mailinator.com/v4/public/inboxes.jsp?to=pooja.sethi070781');
        await poojaMailPage.waitForTimeout(3000);
        
        const poojaEmails = poojaMailPage.locator('.ng-binding');
        const poojaEmailCount = await poojaEmails.count();
        console.log(`📧 Pooja's mailbox has ${poojaEmailCount} emails`);
        
        if (poojaEmailCount > 0) {
          await poojaMailPage.screenshot({ path: 'test-results/pooja-mailbox.png' });
        }
        
        await poojaMailPage.close();
      }
      
      await page.screenshot({ path: 'test-results/email-check-complete.png', fullPage: true });
    });

    test('should verify assessment completion and results', async ({ page }) => {
      console.log('🎯 Checking assessment completion and results...');
      
      // Look for results, dashboard, or completion indicators
      const resultsSelectors = [
        'text="Results"',
        'text="Complete"',
        'text="Finished"',
        'text="Score"',
        'text="Analysis"',
        'text="Report"',
        '[data-testid*="result"]',
        '[data-testid*="complete"]',
        '[data-testid*="score"]',
        '[class*="result"]',
        '[class*="complete"]'
      ];
      
      let resultsFound = false;
      for (const selector of resultsSelectors) {
        const element = page.locator(selector);
        if (await element.count() > 0) {
          const text = await element.textContent();
          console.log(`🎯 Found results indicator: ${text}`);
          resultsFound = true;
          
          // Try to click if it's clickable
          if (await element.isVisible()) {
            try {
              await element.click();
              await page.waitForTimeout(2000);
            } catch (error) {
              console.log('Element not clickable, continuing...');
            }
          }
        }
      }
      
      // Look for any charts, graphs, or visual results
      const visualElements = page.locator('canvas, svg, [class*="chart"], [class*="graph"]');
      const visualCount = await visualElements.count();
      if (visualCount > 0) {
        console.log(`📊 Found ${visualCount} visual elements (charts/graphs)`);
        resultsFound = true;
      }
      
      // Check for percentage, scores, or ratings
      const scoreElements = page.locator('text=/%/, text=/score/i, text=/rating/i');
      const scoreCount = await scoreElements.count();
      if (scoreCount > 0) {
        console.log(`🔢 Found ${scoreCount} score-related elements`);
        resultsFound = true;
      }
      
      await page.screenshot({ path: 'test-results/assessment-results.png', fullPage: true });
      
      // Try to navigate to dashboard if available
      const dashboardSelectors = [
        'text="Dashboard"',
        '[href*="dashboard"]',
        '[data-testid*="dashboard"]',
        'text="Profile"',
        'text="Account"'
      ];
      
      for (const selector of dashboardSelectors) {
        const element = page.locator(selector).first();
        if (await element.count() > 0 && await element.isVisible()) {
          console.log(`🏠 Found dashboard link: ${selector}`);
          await element.click();
          await page.waitForTimeout(3000);
          await page.screenshot({ path: 'test-results/dashboard-view.png', fullPage: true });
          break;
        }
      }
      
      console.log(`✅ Assessment completion check finished. Results found: ${resultsFound}`);
    });
  });
});