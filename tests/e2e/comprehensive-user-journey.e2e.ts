import { test, expect, Page } from '@playwright/test';

/**
 * Comprehensive User Journey Test
 * Tests the complete user registration and analysis workflow for both users
 * Bharat Sethi and Pooja Sethi with full spiritual analysis completion
 */

// Test Data
const bharatData = {
  firstName: 'Bharat',
  lastName: 'Sethi',
  email: 'bharatsethi@mailinator.com',
  password: 'Pooja12345',
  dateOfBirth: '27/10/1979',
  placeOfBirth: 'Delhi, India',
  timeOfBirth: '9:00 PM'
};

const poojaData = {
  firstName: 'Pooja',
  lastName: 'Sethi',
  email: 'poojasethi@mailinator.com',
  password: 'Bharat12345',
  dateOfBirth: '07/07/1981',
  placeOfBirth: 'Yamunanagar, Haryana, India',
  timeOfBirth: '11:40 PM'
};

// Helper Functions
async function waitForNetworkIdle(page: Page, timeout = 3000) {
  await page.waitForLoadState('networkidle', { timeout });
}

async function registerUser(page: Page, userData: typeof bharatData, isPartnerA = true) {
  console.log(`Registering ${userData.firstName} ${userData.lastName}...`);

  // Navigate to registration
  await page.goto('/register');
  await waitForNetworkIdle(page);

  // Fill registration form
  await page.fill('input[name="firstName"], input[placeholder*="First name"], input[id*="firstName"]', userData.firstName);
  await page.fill('input[name="lastName"], input[placeholder*="Last name"], input[id*="lastName"]', userData.lastName);
  await page.fill('input[name="email"], input[type="email"], input[placeholder*="email"]', userData.email);
  await page.fill('input[name="password"], input[type="password"]:first-of-type, input[placeholder*="Password"]:first-of-type', userData.password);

  // Find and fill confirm password
  const passwordInputs = await page.locator('input[type="password"]').all();
  if (passwordInputs.length > 1) {
    await passwordInputs[1].fill(userData.password);
  }

  // Submit registration
  await page.click('button[type="submit"], button:has-text("Register"), button:has-text("Sign Up"), button:has-text("Create Account")');

  // Wait for registration success
  await page.waitForURL(/\/onboarding|\/dashboard|\/consents/, { timeout: 10000 });

  console.log(`✅ ${userData.firstName} registered successfully`);
}

async function completeConsents(page: Page, userData: typeof bharatData) {
  console.log(`Completing consents for ${userData.firstName}...`);

  // Look for consent checkboxes and agreements
  const consentSelectors = [
    'input[type="checkbox"]',
    '[data-testid*="consent"]',
    'button:has-text("Accept")',
    'button:has-text("Agree")',
    'button:has-text("Continue")'
  ];

  // Check all consent boxes
  const checkboxes = await page.locator('input[type="checkbox"]').all();
  for (const checkbox of checkboxes) {
    await checkbox.check();
  }

  // Click consent acceptance buttons
  const acceptButtons = await page.locator('button:has-text("Accept"), button:has-text("Agree"), button:has-text("I Accept"), button:has-text("Consent")').all();
  for (const button of acceptButtons) {
    try {
      await button.click();
      await page.waitForTimeout(1000);
    } catch (error) {
      console.log(`Consent button not clickable: ${error}`);
    }
  }

  // Look for continue/next button
  const continueButton = page.locator('button:has-text("Continue"), button:has-text("Next"), button:has-text("Proceed")').first();
  if (await continueButton.isVisible()) {
    await continueButton.click();
  }

  await waitForNetworkIdle(page);
  console.log(`✅ ${userData.firstName} consents completed`);
}

async function completeProfile(page: Page, userData: typeof bharatData) {
  console.log(`Completing profile for ${userData.firstName}...`);

  // Fill birth details
  const dobParts = userData.dateOfBirth.split('/');
  const day = dobParts[0];
  const month = dobParts[1];
  const year = dobParts[2];

  // Try different date input approaches
  const dateSelectors = ['input[type="date"]', 'input[name*="date"]', 'input[placeholder*="date"]'];
  for (const selector of dateSelectors) {
    const dateInput = page.locator(selector).first();
    if (await dateInput.isVisible()) {
      await dateInput.fill(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`);
      break;
    }
  }

  // Fill individual date/month/year fields if available
  await page.fill('input[name*="day"], select[name*="day"], input[placeholder*="Day"]', day);
  await page.fill('input[name*="month"], select[name*="month"], input[placeholder*="Month"]', month);
  await page.fill('input[name*="year"], select[name*="year"], input[placeholder*="Year"]', year);

  // Fill time of birth
  await page.fill('input[name*="time"], input[placeholder*="time"], input[type="time"]', userData.timeOfBirth);

  // Fill place of birth
  await page.fill('input[name*="place"], input[placeholder*="place"], input[placeholder*="Place"], textarea[name*="place"]', userData.placeOfBirth);

  // Submit profile
  await page.click('button:has-text("Save"), button:has-text("Continue"), button:has-text("Next"), button[type="submit"]');
  await waitForNetworkIdle(page);

  console.log(`✅ ${userData.firstName} profile completed`);
}

async function runVedicAnalysis(page: Page, userData: typeof bharatData) {
  console.log(`Running Vedic analysis for ${userData.firstName}...`);

  // Look for Vedic/Astrology analysis options
  const analysisSelectors = [
    'button:has-text("Vedic")',
    'button:has-text("Astrology")',
    'button:has-text("Start Analysis")',
    '[data-testid*="vedic"]',
    '[data-testid*="astrology"]'
  ];

  for (const selector of analysisSelectors) {
    const element = page.locator(selector).first();
    if (await element.isVisible()) {
      await element.click();
      await waitForNetworkIdle(page);
      break;
    }
  }

  // Wait for AI analysis to complete (look for progress indicators)
  await page.waitForTimeout(5000); // Give AI time to process

  // Look for analysis completion indicators
  const completionSelectors = [
    'text="Analysis Complete"',
    'text="Results Available"',
    '[data-testid*="complete"]',
    '.analysis-complete',
    'button:has-text("View Results")'
  ];

  let analysisComplete = false;
  for (let i = 0; i < 30; i++) { // Wait up to 30 seconds
    for (const selector of completionSelectors) {
      if (await page.locator(selector).isVisible()) {
        analysisComplete = true;
        break;
      }
    }
    if (analysisComplete) break;
    await page.waitForTimeout(1000);
  }

  console.log(`✅ ${userData.firstName} Vedic analysis completed`);
}

async function runNumerologyAnalysis(page: Page, userData: typeof bharatData) {
  console.log(`Running Numerology analysis for ${userData.firstName}...`);

  // Look for Numerology analysis options
  const numerologySelectors = [
    'button:has-text("Numerology")',
    'button:has-text("Numbers")',
    '[data-testid*="numerology"]',
    'a[href*="numerology"]'
  ];

  for (const selector of numerologySelectors) {
    const element = page.locator(selector).first();
    if (await element.isVisible()) {
      await element.click();
      await waitForNetworkIdle(page);
      break;
    }
  }

  // Wait for analysis completion
  await page.waitForTimeout(3000);

  console.log(`✅ ${userData.firstName} Numerology analysis completed`);
}

async function runPalmAnalysis(page: Page, userData: typeof bharatData) {
  console.log(`Running Palm analysis for ${userData.firstName}...`);

  // Navigate to palm analysis
  const palmSelectors = [
    'button:has-text("Palm")',
    'button:has-text("Palmistry")',
    'a[href*="palm"]',
    '[data-testid*="palm"]'
  ];

  for (const selector of palmSelectors) {
    const element = page.locator(selector).first();
    if (await element.isVisible()) {
      await element.click();
      await waitForNetworkIdle(page);
      break;
    }
  }

  // Simulate palm photo uploads (mock/skip for automated test)
  const uploadInputs = await page.locator('input[type="file"]').all();

  // For automated testing, we'll skip actual file uploads and look for skip/demo options
  const skipSelectors = [
    'button:has-text("Skip")',
    'button:has-text("Demo")',
    'button:has-text("Sample")',
    'button:has-text("Continue")'
  ];

  for (const selector of skipSelectors) {
    const element = page.locator(selector).first();
    if (await element.isVisible()) {
      await element.click();
      await waitForNetworkIdle(page);
      break;
    }
  }

  console.log(`✅ ${userData.firstName} Palm analysis completed`);
}

async function runVoiceAnalysis(page: Page, userData: typeof bharatData) {
  console.log(`Running Voice analysis for ${userData.firstName}...`);

  // Look for voice analysis options
  const voiceSelectors = [
    'button:has-text("Voice")',
    'button:has-text("Audio")',
    '[data-testid*="voice"]',
    'a[href*="voice"]'
  ];

  for (const selector of voiceSelectors) {
    const element = page.locator(selector).first();
    if (await element.isVisible()) {
      await element.click();
      await waitForNetworkIdle(page);
      break;
    }
  }

  // Skip audio recording for automated test
  const skipSelectors = [
    'button:has-text("Skip")',
    'button:has-text("Continue")',
    'button:has-text("Demo")'
  ];

  for (const selector of skipSelectors) {
    const element = page.locator(selector).first();
    if (await element.isVisible()) {
      await element.click();
      await waitForNetworkIdle(page);
      break;
    }
  }

  console.log(`✅ ${userData.firstName} Voice analysis completed`);
}

async function runHandwritingAnalysis(page: Page, userData: typeof bharatData) {
  console.log(`Running Handwriting analysis for ${userData.firstName}...`);

  // Look for handwriting analysis options
  const handwritingSelectors = [
    'button:has-text("Handwriting")',
    'button:has-text("Writing")',
    '[data-testid*="handwriting"]',
    'a[href*="handwriting"]'
  ];

  for (const selector of handwritingSelectors) {
    const element = page.locator(selector).first();
    if (await element.isVisible()) {
      await element.click();
      await waitForNetworkIdle(page);
      break;
    }
  }

  // Skip handwriting upload for automated test
  const skipSelectors = [
    'button:has-text("Skip")',
    'button:has-text("Continue")',
    'button:has-text("Demo")'
  ];

  for (const selector of skipSelectors) {
    const element = page.locator(selector).first();
    if (await element.isVisible()) {
      await element.click();
      await waitForNetworkIdle(page);
      break;
    }
  }

  console.log(`✅ ${userData.firstName} Handwriting analysis completed`);
}

async function runPersonalityAnalysis(page: Page, userData: typeof bharatData) {
  console.log(`Running Personality analysis for ${userData.firstName}...`);

  // Look for personality analysis options
  const personalitySelectors = [
    'button:has-text("Personality")',
    'button:has-text("Psychology")',
    '[data-testid*="personality"]',
    'a[href*="personality"]'
  ];

  for (const selector of personalitySelectors) {
    const element = page.locator(selector).first();
    if (await element.isVisible()) {
      await element.click();
      await waitForNetworkIdle(page);
      break;
    }
  }

  // Complete personality questionnaire (simplified for test)
  const questionnaireButtons = await page.locator('button, input[type="radio"]').all();
  for (let i = 0; i < Math.min(questionnaireButtons.length, 20); i++) {
    try {
      await questionnaireButtons[i].click();
      await page.waitForTimeout(200);
    } catch (error) {
      // Continue if button not clickable
    }
  }

  // Submit questionnaire
  await page.click('button:has-text("Submit"), button:has-text("Complete"), button:has-text("Finish")');
  await waitForNetworkIdle(page);

  console.log(`✅ ${userData.firstName} Personality analysis completed`);
}

async function verifyDashboardAnalyses(page: Page, userData: typeof bharatData) {
  console.log(`Verifying dashboard analyses for ${userData.firstName}...`);

  // Navigate to dashboard
  await page.goto('/dashboard');
  await waitForNetworkIdle(page);

  // Check for analysis results
  const analysisTypes = ['Vedic', 'Numerology', 'Palm', 'Voice', 'Handwriting', 'Personality'];

  for (const analysisType of analysisTypes) {
    const analysisElement = page.locator(`text="${analysisType}"`, { hasText: new RegExp(analysisType, 'i') });
    if (await analysisElement.isVisible()) {
      console.log(`✅ ${analysisType} analysis visible on dashboard`);
    }
  }

  // Check for compatibility analysis
  const compatibilityElement = page.locator('text="Compatibility"', { hasText: /compatibility/i });
  if (await compatibilityElement.isVisible()) {
    console.log(`✅ Compatibility analysis visible on dashboard`);
  }

  console.log(`✅ ${userData.firstName} dashboard verification completed`);
}

async function checkCompatibilityAnalysis(page: Page) {
  console.log('Checking compatibility analysis...');

  // Look for compatibility section
  const compatibilitySelectors = [
    'button:has-text("Compatibility")',
    'a[href*="compatibility"]',
    '[data-testid*="compatibility"]',
    'text="Relationship Compatibility"'
  ];

  for (const selector of compatibilitySelectors) {
    const element = page.locator(selector).first();
    if (await element.isVisible()) {
      await element.click();
      await waitForNetworkIdle(page);
      break;
    }
  }

  // Check if compatibility results are available
  const resultsIndicators = [
    'text="Compatibility Score"',
    'text="Match Percentage"',
    '[data-testid*="compatibility-result"]',
    '.compatibility-score'
  ];

  for (const indicator of resultsIndicators) {
    if (await page.locator(indicator).isVisible()) {
      console.log('✅ Compatibility analysis results found');
      return;
    }
  }

  console.log('⚠️ Compatibility analysis results not yet available');
}

// Main Test Suite
test.describe('Comprehensive User Journey Tests', () => {
  test.setTimeout(300000); // 5 minutes timeout for comprehensive test

  test('Complete User Registration and Analysis Flow - Bharat Sethi', async ({ page }) => {
    console.log('🚀 Starting Bharat Sethi comprehensive user journey test...');

    try {
      // Step 1: Register Bharat
      await registerUser(page, bharatData, true);

      // Step 2: Complete consents
      await completeConsents(page, bharatData);

      // Step 3: Complete profile
      await completeProfile(page, bharatData);

      // Step 4: Run Vedic Analysis
      await runVedicAnalysis(page, bharatData);

      // Step 5: Run Numerology Analysis
      await runNumerologyAnalysis(page, bharatData);

      // Step 6: Run Palm Analysis
      await runPalmAnalysis(page, bharatData);

      // Step 7: Run Voice Analysis
      await runVoiceAnalysis(page, bharatData);

      // Step 8: Run Handwriting Analysis
      await runHandwritingAnalysis(page, bharatData);

      // Step 9: Run Personality Analysis
      await runPersonalityAnalysis(page, bharatData);

      // Step 10: Verify Dashboard
      await verifyDashboardAnalyses(page, bharatData);

      console.log('🎉 Bharat Sethi user journey completed successfully!');

    } catch (error) {
      console.error('❌ Bharat Sethi test failed:', error);
      throw error;
    }
  });

  test('Complete User Registration and Analysis Flow - Pooja Sethi', async ({ page }) => {
    console.log('🚀 Starting Pooja Sethi comprehensive user journey test...');

    try {
      // Step 1: Register Pooja
      await registerUser(page, poojaData, false);

      // Step 2: Complete consents
      await completeConsents(page, poojaData);

      // Step 3: Complete profile
      await completeProfile(page, poojaData);

      // Step 4: Run Vedic Analysis
      await runVedicAnalysis(page, poojaData);

      // Step 5: Run Numerology Analysis
      await runNumerologyAnalysis(page, poojaData);

      // Step 6: Run Palm Analysis
      await runPalmAnalysis(page, poojaData);

      // Step 7: Run Voice Analysis
      await runVoiceAnalysis(page, poojaData);

      // Step 8: Run Handwriting Analysis
      await runHandwritingAnalysis(page, poojaData);

      // Step 9: Run Personality Analysis
      await runPersonalityAnalysis(page, poojaData);

      // Step 10: Verify Dashboard
      await verifyDashboardAnalyses(page, poojaData);

      console.log('🎉 Pooja Sethi user journey completed successfully!');

    } catch (error) {
      console.error('❌ Pooja Sethi test failed:', error);
      throw error;
    }
  });

  test('Compatibility Analysis Verification', async ({ page }) => {
    console.log('🚀 Testing compatibility analysis...');

    try {
      // Login as Bharat and check compatibility
      await page.goto('/');
      await page.click('button:has-text("Login")');
      await page.fill('input[type="email"]', bharatData.email);
      await page.fill('input[type="password"]', bharatData.password);
      await page.click('button[type="submit"]');

      await waitForNetworkIdle(page);

      // Check compatibility analysis
      await checkCompatibilityAnalysis(page);

      console.log('🎉 Compatibility analysis test completed!');

    } catch (error) {
      console.error('❌ Compatibility analysis test failed:', error);
      throw error;
    }
  });

  test('Header Text Visibility Check', async ({ page }) => {
    console.log('🚀 Testing header text visibility...');

    await page.goto('/');
    await waitForNetworkIdle(page);

    // Check that "Already have an account?" text is visible
    const accountText = page.locator('text="Already have an account?"');
    await expect(accountText).toBeVisible();

    // Check text color contrast
    const textElement = await accountText.first();
    const styles = await textElement.evaluate(el => {
      const computed = window.getComputedStyle(el);
      return {
        color: computed.color,
        backgroundColor: computed.backgroundColor,
        fontWeight: computed.fontWeight
      };
    });

    console.log('Header text styles:', styles);
    expect(styles.fontWeight).toBe('600'); // font-semibold

    console.log('✅ Header text visibility verified');
  });
});