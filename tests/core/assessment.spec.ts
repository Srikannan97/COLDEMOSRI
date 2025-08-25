import { test, expect } from '../setup';

/**
 * Assessment System Test Suite
 * Comprehensive testing of the 76-question assessment system
 */

test.describe('Assessment System', () => {
  test.beforeEach(async ({ page, auth }) => {
    // Login as couple member before each test
    await auth.loginAsCouple();
  });

  test('should display assessment introduction correctly', async ({ page, screenshot, performance }) => {
    const loadTime = await performance.measurePageLoad('/assessment');
    expect(loadTime).toBeLessThan(3000);

    // Verify assessment introduction elements
    await expect(page.locator('[data-testid="assessment-title"]')).toContainText('Relationship Assessment');
    await expect(page.locator('[data-testid="assessment-description"]')).toBeVisible();
    await expect(page.locator('[data-testid="start-assessment-button"]')).toBeVisible();
    
    await screenshot.takeScreenshotWithAnalysis('assessment-introduction');
  });

  test('should start assessment and show first question', async ({ page, screenshot, performance }) => {
    await page.goto('/assessment');
    
    const startTime = await performance.measureInteraction(async () => {
      await page.click('[data-testid="start-assessment-button"]');
      await page.waitForSelector('[data-testid="question-container"]');
    }, 'assessment-start');
    
    expect(startTime).toBeLessThan(2000);

    // Verify first question display
    await expect(page.locator('[data-testid="question-text"]')).toBeVisible();
    await expect(page.locator('[data-testid="question-progress"]')).toContainText('1 of 76');
    await expect(page.locator('[data-testid="response-options"]')).toBeVisible();
    await expect(page.locator('[data-testid="importance-rating"]')).toBeVisible();
    
    await screenshot.takeScreenshotWithAnalysis('assessment-first-question');
  });

  test('should handle Likert scale responses correctly', async ({ page, screenshot }) => {
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');
    await page.waitForSelector('[data-testid="question-container"]');

    // Test Likert scale response
    await page.click('[data-testid="response-4"]'); // Strongly agree
    await page.click('[data-testid="importance-5"]'); // Very important
    
    // Verify selections
    await expect(page.locator('[data-testid="response-4"]')).toBeChecked();
    await expect(page.locator('[data-testid="importance-5"]')).toBeChecked();
    
    await screenshot.takeScreenshotWithAnalysis('likert-scale-response');
    
    // Next question button should be enabled
    await expect(page.locator('[data-testid="next-question-button"]')).toBeEnabled();
  });

  test('should handle multiple choice questions', async ({ page, screenshot }) => {
    // Navigate to a multiple choice question (assuming question 10 is multiple choice)
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');
    
    // Skip to multiple choice question
    for (let i = 0; i < 9; i++) {
      await page.click('[data-testid="response-3"]');
      await page.click('[data-testid="importance-3"]');
      await page.click('[data-testid="next-question-button"]');
      await page.waitForSelector('[data-testid="question-container"]');
    }
    
    // Verify multiple choice format
    const questionType = await page.locator('[data-testid="question-type"]').textContent();
    if (questionType === 'multiple-choice') {
      await expect(page.locator('[data-testid="multiple-choice-options"]')).toBeVisible();
      
      // Select an option
      await page.click('[data-testid="choice-option-1"]');
      await expect(page.locator('[data-testid="choice-option-1"]')).toBeChecked();
      
      await screenshot.takeScreenshotWithAnalysis('multiple-choice-question');
    }
  });

  test('should handle text response questions', async ({ page, screenshot }) => {
    // Navigate to text question (assuming question 15 is text)
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');
    
    // Skip to text question
    for (let i = 0; i < 14; i++) {
      await page.click('[data-testid="response-3"]');
      await page.click('[data-testid="importance-3"]');
      await page.click('[data-testid="next-question-button"]');
      await page.waitForSelector('[data-testid="question-container"]');
    }
    
    const questionType = await page.locator('[data-testid="question-type"]').textContent();
    if (questionType === 'text') {
      await expect(page.locator('[data-testid="text-response-area"]')).toBeVisible();
      
      // Fill text response
      const testResponse = 'This is my detailed response about our relationship communication patterns.';
      await page.fill('[data-testid="text-response-area"]', testResponse);
      await expect(page.locator('[data-testid="text-response-area"]')).toHaveValue(testResponse);
      
      await screenshot.takeScreenshotWithAnalysis('text-response-question');
    }
  });

  test('should save progress automatically', async ({ page, screenshot }) => {
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');
    
    // Answer first question
    await page.click('[data-testid="response-4"]');
    await page.click('[data-testid="importance-4"]');
    await page.click('[data-testid="next-question-button"]');
    
    // Answer second question
    await page.click('[data-testid="response-3"]');
    await page.click('[data-testid="importance-5"]');
    
    // Verify autosave indicator
    await expect(page.locator('[data-testid="autosave-indicator"]')).toContainText('Saved');
    
    // Refresh page and verify progress is maintained
    await page.reload();
    await page.waitForSelector('[data-testid="assessment-resume"]');
    
    await expect(page.locator('[data-testid="assessment-resume"]')).toContainText('Continue where you left off');
    await expect(page.locator('[data-testid="progress-indicator"]')).toContainText('2 of 76');
    
    await screenshot.takeScreenshotWithAnalysis('assessment-autosave-resume');
  });

  test('should resume assessment from saved progress', async ({ page, screenshot, performance }) => {
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');
    
    // Answer some questions
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="response-4"]');
      await page.click('[data-testid="importance-3"]');
      await page.click('[data-testid="next-question-button"]');
      await page.waitForSelector('[data-testid="question-container"]');
    }
    
    // Leave and return
    await page.goto('/couples/dashboard');
    await page.goto('/assessment');
    
    // Should show resume option
    await expect(page.locator('[data-testid="resume-assessment-button"]')).toBeVisible();
    
    const resumeTime = await performance.measureInteraction(async () => {
      await page.click('[data-testid="resume-assessment-button"]');
      await page.waitForSelector('[data-testid="question-container"]');
    }, 'assessment-resume');
    
    expect(resumeTime).toBeLessThan(2000);
    
    // Verify correct position
    await expect(page.locator('[data-testid="question-progress"]')).toContainText('6 of 76');
    await screenshot.takeScreenshotWithAnalysis('assessment-resumed');
  });

  test('should show progress indicator correctly', async ({ page, screenshot }) => {
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');
    
    // Check initial progress
    await expect(page.locator('[data-testid="progress-bar"]')).toHaveAttribute('value', '0');
    await expect(page.locator('[data-testid="progress-percentage"]')).toContainText('1%');
    
    // Answer 10 questions
    for (let i = 0; i < 10; i++) {
      await page.click('[data-testid="response-3"]');
      await page.click('[data-testid="importance-3"]');
      await page.click('[data-testid="next-question-button"]');
      if (i < 9) await page.waitForSelector('[data-testid="question-container"]');
    }
    
    // Check progress after 10 questions (approximately 13%)
    const progressText = await page.locator('[data-testid="progress-percentage"]').textContent();
    const progressValue = parseInt(progressText?.replace('%', '') || '0');
    expect(progressValue).toBeGreaterThan(10);
    expect(progressValue).toBeLessThan(20);
    
    await screenshot.takeScreenshotWithAnalysis('assessment-progress-indicator');
  });

  test('should validate required responses', async ({ page, screenshot }) => {
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');
    
    // Try to proceed without answering
    await page.click('[data-testid="next-question-button"]');
    
    // Should show validation error
    await expect(page.locator('[data-testid="validation-error"]')).toContainText('Please select a response');
    await screenshot.takeScreenshotWithAnalysis('assessment-validation-error');
    
    // Answer response but not importance
    await page.click('[data-testid="response-3"]');
    await page.click('[data-testid="next-question-button"]');
    
    // Should show importance validation
    await expect(page.locator('[data-testid="validation-error"]')).toContainText('Please rate the importance');
  });

  test('should allow navigation between answered questions', async ({ page, screenshot }) => {
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');
    
    // Answer first 3 questions
    for (let i = 0; i < 3; i++) {
      await page.click('[data-testid="response-4"]');
      await page.click('[data-testid="importance-3"]');
      await page.click('[data-testid="next-question-button"]');
      if (i < 2) await page.waitForSelector('[data-testid="question-container"]');
    }
    
    // Go back to previous question
    await page.click('[data-testid="previous-question-button"]');
    await expect(page.locator('[data-testid="question-progress"]')).toContainText('3 of 76');
    
    // Verify previous response is maintained
    await expect(page.locator('[data-testid="response-4"]')).toBeChecked();
    await expect(page.locator('[data-testid="importance-3"]')).toBeChecked();
    
    await screenshot.takeScreenshotWithAnalysis('assessment-navigation');
  });

  test('should complete full assessment successfully', async ({ page, screenshot, performance }) => {
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');
    
    // Complete all 76 questions (simplified for testing)
    const startTime = Date.now();
    
    for (let i = 0; i < 76; i++) {
      // Vary responses for realistic data
      const response = (i % 5) + 1;
      const importance = ((i % 3) + 3);
      
      await page.click(`[data-testid="response-${response}"]`);
      await page.click(`[data-testid="importance-${importance}"]`);
      
      if (i < 75) {
        await page.click('[data-testid="next-question-button"]');
        await page.waitForSelector('[data-testid="question-container"]');
      } else {
        // Last question - submit assessment
        const submitTime = await performance.measureInteraction(async () => {
          await page.click('[data-testid="submit-assessment-button"]');
          await page.waitForURL('/couples/dashboard');
        }, 'assessment-completion');
        
        expect(submitTime).toBeLessThan(5000);
      }
    }
    
    const totalTime = Date.now() - startTime;
    console.log(`Assessment completion took ${totalTime}ms`);
    
    // Verify completion and redirect
    await expect(page.locator('[data-testid="assessment-complete-message"]')).toBeVisible();
    await screenshot.takeScreenshotWithAnalysis('assessment-completion');
  });

  test('should show domain-specific questions correctly', async ({ page, screenshot }) => {
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');
    
    // Track domain progression
    const domains = [];
    
    for (let i = 0; i < 22; i++) { // Check first question of each domain
      const domain = await page.locator('[data-testid="current-domain"]').textContent();
      domains.push(domain);
      
      // Answer and proceed
      await page.click('[data-testid="response-3"]');
      await page.click('[data-testid="importance-3"]');
      await page.click('[data-testid="next-question-button"]');
      
      // Skip to next domain (assuming ~3-4 questions per domain)
      for (let j = 0; j < 3; j++) {
        await page.click('[data-testid="response-3"]');
        await page.click('[data-testid="importance-3"]');
        await page.click('[data-testid="next-question-button"]');
        await page.waitForSelector('[data-testid="question-container"]');
      }
    }
    
    // Verify all major domains are covered
    const expectedDomains = ['Communication', 'Trust', 'Conflict', 'Intimacy', 'Time', 'Money', 'Family'];
    for (const domain of expectedDomains) {
      expect(domains).toContain(domain);
    }
    
    await screenshot.takeScreenshotWithAnalysis('assessment-domain-progression');
  });

  test('should handle partner completion status', async ({ page, authenticatedCouple, screenshot }) => {
    // Check partner completion status
    await page.goto('/assessment');
    
    // Should show partner status
    await expect(page.locator('[data-testid="partner-status"]')).toBeVisible();
    
    // Complete assessment
    await page.click('[data-testid="start-assessment-button"]');
    
    // Fast completion for testing
    for (let i = 0; i < 76; i++) {
      await page.click('[data-testid="response-3"]');
      await page.click('[data-testid="importance-3"]');
      if (i < 75) {
        await page.click('[data-testid="next-question-button"]');
        await page.waitForSelector('[data-testid="question-container"]');
      } else {
        await page.click('[data-testid="submit-assessment-button"]');
        await page.waitForURL('/couples/dashboard');
      }
    }
    
    // Should show waiting for partner message if partner hasn't completed
    await expect(page.locator('[data-testid="waiting-for-partner"]')).toContainText('Waiting for your partner');
    await screenshot.takeScreenshotWithAnalysis('waiting-for-partner-completion');
  });
});

test.describe('Assessment Performance', () => {
  test('should load questions quickly', async ({ page, performance, auth }) => {
    await auth.loginAsCouple();
    
    const loadTimes = [];
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');
    
    // Measure load time for first 10 questions
    for (let i = 0; i < 10; i++) {
      const startTime = Date.now();
      await page.click('[data-testid="response-3"]');
      await page.click('[data-testid="importance-3"]');
      await page.click('[data-testid="next-question-button"]');
      if (i < 9) await page.waitForSelector('[data-testid="question-container"]');
      const loadTime = Date.now() - startTime;
      loadTimes.push(loadTime);
    }
    
    // All question transitions should be under 1 second
    for (const time of loadTimes) {
      expect(time).toBeLessThan(1000);
    }
    
    const averageLoadTime = loadTimes.reduce((sum, time) => sum + time, 0) / loadTimes.length;
    expect(averageLoadTime).toBeLessThan(500);
  });

  test('should handle rapid question navigation', async ({ page, auth }) => {
    await auth.loginAsCouple();
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');
    
    // Rapid fire question answering
    for (let i = 0; i < 20; i++) {
      await page.click('[data-testid="response-3"]', { timeout: 500 });
      await page.click('[data-testid="importance-3"]', { timeout: 500 });
      await page.click('[data-testid="next-question-button"]', { timeout: 500 });
      
      if (i < 19) {
        await page.waitForSelector('[data-testid="question-container"]', { timeout: 2000 });
      }
    }
    
    // Verify we progressed correctly
    await expect(page.locator('[data-testid="question-progress"]')).toContainText('21 of 76');
  });
});

test.describe('Assessment Accessibility', () => {
  test('should be keyboard navigable', async ({ page, auth, accessibility }) => {
    await auth.loginAsCouple();
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');
    
    // Test keyboard navigation through response options
    await page.keyboard.press('Tab'); // First response option
    await page.keyboard.press('Space'); // Select it
    
    // Navigate to importance rating
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
    }
    await page.keyboard.press('Space'); // Select importance
    
    // Navigate to next button
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter'); // Next question
    
    await page.waitForSelector('[data-testid="question-container"]');
    
    // Run accessibility check
    const results = await accessibility.checkA11y();
    expect(results.violations).toHaveLength(0);
  });

  test('should have proper screen reader support', async ({ page, auth }) => {
    await auth.loginAsCouple();
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');
    
    // Verify ARIA labels and descriptions
    await expect(page.locator('[data-testid="question-text"]')).toHaveAttribute('role', 'heading');
    await expect(page.locator('[data-testid="response-options"]')).toHaveAttribute('role', 'radiogroup');
    await expect(page.locator('[data-testid="importance-rating"]')).toHaveAttribute('role', 'radiogroup');
    
    // Verify fieldset and legend for grouped controls
    await expect(page.locator('[data-testid="response-fieldset"]')).toHaveAccessibleName();
    await expect(page.locator('[data-testid="importance-fieldset"]')).toHaveAccessibleName();
  });
});