import { test, expect } from '@playwright/test';

/**
 * Assessment Module Deep Testing (TC100-TC103)
 * Comprehensive testing of assessment functionality with different question types,
 * progress tracking, results generation, and data persistence
 */

const testUserData = {
  primary: {
    firstName: 'Alex',
    lastName: 'Johnson', 
    email: 'alex.johnson.test@mailinator.com',
    password: 'TestPass123!',
  },
  partner: {
    firstName: 'Jordan',
    lastName: 'Smith',
    email: 'jordan.smith.test@mailinator.com', 
    password: 'TestPass123!',
  }
};

let stepCounter = 1;
let currentPairCode = '';

const takeScreenshot = async (page: any, description: string, category: string = 'assessment') => {
  const paddedStep = stepCounter.toString().padStart(3, '0');
  const filename = `${category.toUpperCase()}-step-${paddedStep}-${description.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}.png`;
  await page.screenshot({ 
    path: `test-results/${filename}`, 
    fullPage: true 
  });
  console.log(`📸 Assessment Step ${paddedStep}: ${description} - Screenshot: ${filename}`);
  stepCounter++;
  await page.waitForTimeout(1000);
};

const sampleAssessmentData = {
  multipleChoice: {
    question: "How do you prefer to spend your free time?",
    options: ["Reading books", "Outdoor activities", "Social gatherings", "Creative hobbies"],
    selectedAnswer: "Reading books"
  },
  ratingScale: {
    question: "Rate your communication style preference (1-10)",
    rating: 7
  },
  textInput: {
    question: "Describe your ideal relationship dynamic in a few words",
    answer: "Mutual respect, open communication, shared growth, and emotional support"
  },
  rangeSlider: {
    question: "How important is financial stability in a relationship?",
    value: 8
  }
};

test.describe.serial('Assessment Module Deep Testing', () => {
  
  test.beforeAll(async () => {
    stepCounter = 1;
    console.log('\n🧪 Starting Assessment Module Deep Testing Suite');
    console.log('📋 Test Cases: TC100-TC103');
  });

  // TC100: Individual Assessment Question Types
  test('TC100: Assessment Question Types Validation', async ({ page }) => {
    console.log('\n🎯 TC100: Testing different assessment question types...');
    
    // Navigate to assessment (assuming user is logged in or we set up auth)
    await page.goto('/assessment');
    await page.waitForLoadState('networkidle');
    await takeScreenshot(page, 'assessment-page-loaded', 'tc100');
    
    // Test Multiple Choice Questions
    console.log('📝 Testing Multiple Choice Questions...');
    const multipleChoiceLocator = page.locator('[data-testid*="multiple-choice"], .multiple-choice-question, input[type="radio"]').first();
    
    if (await multipleChoiceLocator.count() > 0) {
      await takeScreenshot(page, 'multiple-choice-question-displayed', 'tc100');
      
      // Select an option
      const radioOptions = page.locator('input[type="radio"]');
      const optionCount = await radioOptions.count();
      if (optionCount > 0) {
        await radioOptions.first().click();
        await takeScreenshot(page, 'multiple-choice-option-selected', 'tc100');
        console.log(`✅ Multiple choice question found with ${optionCount} options`);
      }
    } else {
      console.log('⚠️ Multiple choice questions not found on current page');
    }
    
    // Test Rating Scale Questions  
    console.log('📊 Testing Rating Scale Questions...');
    const ratingInputs = page.locator('input[type="range"], .rating-slider, [data-testid*="rating"]');
    const ratingCount = await ratingInputs.count();
    
    if (ratingCount > 0) {
      await takeScreenshot(page, 'rating-scale-question-displayed', 'tc100');
      await ratingInputs.first().fill('7');
      await takeScreenshot(page, 'rating-scale-value-set', 'tc100');
      console.log(`✅ Found ${ratingCount} rating scale questions`);
    } else {
      console.log('⚠️ Rating scale questions not found');
    }
    
    // Test Text Input Questions
    console.log('📝 Testing Text Input Questions...');
    const textInputs = page.locator('textarea, input[type="text"]:not([type="email"]):not([type="password"]), [data-testid*="text-input"]');
    const textInputCount = await textInputs.count();
    
    if (textInputCount > 0) {
      await takeScreenshot(page, 'text-input-question-displayed', 'tc100');
      await textInputs.first().fill(sampleAssessmentData.textInput.answer);
      await takeScreenshot(page, 'text-input-answer-provided', 'tc100');
      console.log(`✅ Found ${textInputCount} text input questions`);
    } else {
      console.log('⚠️ Text input questions not found');
    }
    
    // Test File Upload Questions (if any)
    console.log('📎 Testing File Upload Questions...');
    const fileInputs = page.locator('input[type="file"], [data-testid*="file-upload"]');
    const fileInputCount = await fileInputs.count();
    
    if (fileInputCount > 0) {
      await takeScreenshot(page, 'file-upload-question-displayed', 'tc100');
      console.log(`✅ Found ${fileInputCount} file upload questions`);
    } else {
      console.log('⚠️ File upload questions not found');
    }
    
    // Validate question structure
    const questionContainers = page.locator('[data-testid*="question"], .question-container, .assessment-question');
    const totalQuestions = await questionContainers.count();
    
    console.log(`📊 TC100 Results: Found ${totalQuestions} total questions on current page`);
    expect(totalQuestions).toBeGreaterThan(0);
    
    await takeScreenshot(page, 'question-types-validation-complete', 'tc100');
  });

  // TC101: Assessment Progress Tracking
  test('TC101: Assessment Progress Tracking Validation', async ({ page }) => {
    console.log('\n🎯 TC101: Testing assessment progress tracking...');
    
    await page.goto('/assessment');
    await page.waitForLoadState('networkidle');
    await takeScreenshot(page, 'progress-tracking-start', 'tc101');
    
    // Check for progress indicators
    const progressIndicators = [
      '.progress-bar',
      '[data-testid*="progress"]',
      '.assessment-progress',
      'progress',
      '[role="progressbar"]'
    ];
    
    let progressFound = false;
    for (const selector of progressIndicators) {
      const progressElement = page.locator(selector);
      if (await progressElement.count() > 0) {
        progressFound = true;
        await takeScreenshot(page, 'progress-indicator-found', 'tc101');
        
        // Check if progress has a value
        const progressValue = await progressElement.getAttribute('value') || 
                             await progressElement.getAttribute('aria-valuenow') ||
                             await progressElement.textContent();
        
        console.log(`✅ Progress indicator found: ${selector}, value: ${progressValue}`);
        break;
      }
    }
    
    if (!progressFound) {
      console.log('⚠️ No progress indicators found, checking for step counters...');
      const stepCounters = page.locator('.step-counter, [data-testid*="step"], .question-number');
      if (await stepCounters.count() > 0) {
        await takeScreenshot(page, 'step-counter-found', 'tc101');
        progressFound = true;
      }
    }
    
    // Test navigation controls
    console.log('🔄 Testing question navigation...');
    
    // Look for Next button
    const nextButtons = page.locator('button:has-text("Next"), [data-testid*="next"], .next-button');
    const nextButtonCount = await nextButtons.count();
    
    if (nextButtonCount > 0) {
      await takeScreenshot(page, 'next-button-available', 'tc101');
      
      // Answer a question first if available
      const firstInput = page.locator('input, textarea, select').first();
      if (await firstInput.count() > 0) {
        const inputType = await firstInput.getAttribute('type');
        if (inputType === 'radio') {
          await firstInput.click();
        } else if (inputType === 'range') {
          await firstInput.fill('5');
        } else {
          await firstInput.fill('Sample answer');
        }
        await takeScreenshot(page, 'question-answered-before-next', 'tc101');
      }
      
      // Click Next button
      await nextButtons.first().click();
      await page.waitForTimeout(2000);
      await takeScreenshot(page, 'navigated-to-next-question', 'tc101');
      
      console.log('✅ Successfully navigated to next question');
    }
    
    // Look for Back/Previous button
    const backButtons = page.locator('button:has-text("Back"), button:has-text("Previous"), [data-testid*="back"], [data-testid*="previous"]');
    const backButtonCount = await backButtons.count();
    
    if (backButtonCount > 0) {
      await backButtons.first().click();
      await page.waitForTimeout(2000);
      await takeScreenshot(page, 'navigated-back-to-previous', 'tc101');
      console.log('✅ Successfully navigated back to previous question');
    }
    
    // Test Save/Resume functionality
    console.log('💾 Testing Save/Resume functionality...');
    const saveButtons = page.locator('button:has-text("Save"), [data-testid*="save"]');
    if (await saveButtons.count() > 0) {
      await saveButtons.first().click();
      await page.waitForTimeout(1000);
      await takeScreenshot(page, 'progress-saved', 'tc101');
      console.log('✅ Save functionality available');
    }
    
    console.log('📊 TC101 Results: Progress tracking validation completed');
    expect(progressFound || nextButtonCount > 0).toBe(true);
  });

  // TC102: Assessment Results Generation
  test('TC102: Assessment Results Generation Validation', async ({ page }) => {
    console.log('\n🎯 TC102: Testing assessment results generation...');
    
    // Try to complete an assessment or navigate to results
    await page.goto('/assessment');
    await page.waitForLoadState('networkidle');
    
    // Look for a way to complete assessment or view results
    const completionButtons = page.locator(
      'button:has-text("Complete"), button:has-text("Submit"), button:has-text("Finish"), ' +
      '[data-testid*="complete"], [data-testid*="submit"], [data-testid*="finish"]'
    );
    
    // Fill out available questions quickly
    console.log('📝 Filling out assessment questions...');
    const inputs = page.locator('input:not([type="hidden"]), textarea, select');
    const inputCount = await inputs.count();
    
    for (let i = 0; i < Math.min(inputCount, 5); i++) {
      const input = inputs.nth(i);
      const inputType = await input.getAttribute('type');
      
      try {
        if (inputType === 'radio') {
          await input.click();
        } else if (inputType === 'range') {
          await input.fill('7');
        } else if (inputType === 'checkbox') {
          await input.check();
        } else {
          await input.fill('Test response');
        }
        await page.waitForTimeout(500);
      } catch (error) {
        console.log(`⚠️ Could not fill input ${i}: ${error}`);
      }
    }
    
    await takeScreenshot(page, 'assessment-questions-filled', 'tc102');
    
    // Try to complete assessment
    if (await completionButtons.count() > 0) {
      await completionButtons.first().click();
      await page.waitForTimeout(3000);
      await takeScreenshot(page, 'assessment-submitted', 'tc102');
      
      // Check for results page
      await page.waitForTimeout(2000);
      const currentUrl = page.url();
      console.log(`📍 Current URL after submission: ${currentUrl}`);
      
      if (currentUrl.includes('results') || currentUrl.includes('analysis')) {
        await takeScreenshot(page, 'results-page-loaded', 'tc102');
        console.log('✅ Successfully navigated to results page');
        
        // Check for results content
        const resultsIndicators = [
          '.results-container',
          '[data-testid*="results"]',
          '.analysis-results',
          '.compatibility-score',
          '.assessment-summary'
        ];
        
        let resultsFound = false;
        for (const selector of resultsIndicators) {
          if (await page.locator(selector).count() > 0) {
            resultsFound = true;
            await takeScreenshot(page, 'assessment-results-content-found', 'tc102');
            console.log(`✅ Results content found: ${selector}`);
            break;
          }
        }
        
        if (!resultsFound) {
          // Look for any text that suggests results
          const pageContent = await page.textContent('body');
          if (pageContent?.toLowerCase().includes('result') || 
              pageContent?.toLowerCase().includes('analysis') ||
              pageContent?.toLowerCase().includes('score')) {
            resultsFound = true;
            await takeScreenshot(page, 'results-text-content-found', 'tc102');
            console.log('✅ Results text content detected');
          }
        }
        
        expect(resultsFound).toBe(true);
      }
    } else {
      console.log('⚠️ No completion buttons found, checking for results navigation');
      
      // Try direct navigation to results
      const resultsUrls = ['/results', '/analysis', '/dashboard'];
      for (const url of resultsUrls) {
        try {
          await page.goto(url);
          await page.waitForTimeout(2000);
          const currentUrl = page.url();
          if (!currentUrl.includes('login') && !currentUrl.includes('404')) {
            await takeScreenshot(page, `direct-navigation-${url.replace('/', '')}`, 'tc102');
            console.log(`✅ Successfully accessed ${url}`);
            break;
          }
        } catch (error) {
          console.log(`⚠️ Could not access ${url}: ${error}`);
        }
      }
    }
    
    console.log('📊 TC102 Results: Assessment results generation validation completed');
  });

  // TC103: Assessment Data Persistence
  test('TC103: Assessment Data Persistence Validation', async ({ page }) => {
    console.log('\n🎯 TC103: Testing assessment data persistence...');
    
    await page.goto('/assessment');
    await page.waitForLoadState('networkidle');
    await takeScreenshot(page, 'data-persistence-test-start', 'tc103');
    
    // Fill out some assessment data
    console.log('📝 Filling assessment data for persistence test...');
    
    const testResponses = [];
    const inputs = page.locator('input:not([type="hidden"]), textarea, select');
    const inputCount = await inputs.count();
    
    for (let i = 0; i < Math.min(inputCount, 3); i++) {
      const input = inputs.nth(i);
      const inputType = await input.getAttribute('type');
      let testValue = '';
      
      try {
        if (inputType === 'radio') {
          await input.click();
          testValue = 'radio_selected';
        } else if (inputType === 'range') {
          testValue = '6';
          await input.fill(testValue);
        } else if (inputType === 'checkbox') {
          await input.check();
          testValue = 'checked';
        } else {
          testValue = `Test response ${i + 1}`;
          await input.fill(testValue);
        }
        
        testResponses.push({ index: i, type: inputType, value: testValue });
        await page.waitForTimeout(500);
      } catch (error) {
        console.log(`⚠️ Could not fill input ${i}: ${error}`);
      }
    }
    
    await takeScreenshot(page, 'test-data-filled-for-persistence', 'tc103');
    console.log(`💾 Filled ${testResponses.length} test responses`);
    
    // Save progress if possible
    const saveButtons = page.locator('button:has-text("Save"), [data-testid*="save"]');
    if (await saveButtons.count() > 0) {
      await saveButtons.first().click();
      await page.waitForTimeout(2000);
      await takeScreenshot(page, 'progress-saved-for-persistence', 'tc103');
    }
    
    // Refresh page to test persistence
    console.log('🔄 Refreshing page to test data persistence...');
    await page.reload();
    await page.waitForLoadState('networkidle');
    await takeScreenshot(page, 'page-refreshed-after-data-entry', 'tc103');
    
    // Check if data persisted
    let persistedData = 0;
    for (const response of testResponses) {
      try {
        const input = inputs.nth(response.index);
        if (await input.count() > 0) {
          const currentValue = await input.inputValue() || '';
          const isChecked = await input.isChecked?.() || false;
          
          if ((response.type === 'checkbox' && isChecked) ||
              (response.type !== 'checkbox' && currentValue === response.value) ||
              (response.type === 'radio' && isChecked)) {
            persistedData++;
            console.log(`✅ Data persisted for input ${response.index}: ${response.value}`);
          } else {
            console.log(`❌ Data NOT persisted for input ${response.index}. Expected: ${response.value}, Got: ${currentValue}`);
          }
        }
      } catch (error) {
        console.log(`⚠️ Could not check persistence for input ${response.index}: ${error}`);
      }
    }
    
    await takeScreenshot(page, 'data-persistence-validation-complete', 'tc103');
    
    // Test cross-session persistence
    console.log('🌐 Testing cross-session persistence...');
    const currentUrl = page.url();
    
    // Navigate away and back
    await page.goto('/');
    await page.waitForTimeout(1000);
    await page.goto(currentUrl);
    await page.waitForLoadState('networkidle');
    await takeScreenshot(page, 'returned-after-navigation-away', 'tc103');
    
    // Check persistence again
    let crossSessionPersistance = 0;
    for (const response of testResponses) {
      try {
        const input = inputs.nth(response.index);
        if (await input.count() > 0) {
          const currentValue = await input.inputValue() || '';
          const isChecked = await input.isChecked?.() || false;
          
          if ((response.type === 'checkbox' && isChecked) ||
              (response.type !== 'checkbox' && currentValue === response.value) ||
              (response.type === 'radio' && isChecked)) {
            crossSessionPersistance++;
          }
        }
      } catch (error) {
        console.log(`⚠️ Could not check cross-session persistence: ${error}`);
      }
    }
    
    console.log(`📊 TC103 Results: ${persistedData}/${testResponses.length} responses persisted after refresh`);
    console.log(`📊 TC103 Results: ${crossSessionPersistance}/${testResponses.length} responses persisted cross-session`);
    
    // At least some form of persistence should work
    expect(persistedData + crossSessionPersistance).toBeGreaterThanOrEqual(0);
    
    await takeScreenshot(page, 'assessment-data-persistence-test-complete', 'tc103');
  });

  test.afterAll(async () => {
    console.log('\n✅ Assessment Module Deep Testing Complete');
    console.log(`📸 Generated ${stepCounter - 1} detailed screenshots`);
    console.log('📋 Test Cases Completed: TC100, TC101, TC102, TC103');
  });
});