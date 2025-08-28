import { test, expect } from '@playwright/test';
import { PageObjectManager } from '../../page-objects';
import { TestDataManager } from '../../utils/test-data-manager';

test.describe('Assessment Module Completion Flow', () => {
  let pageManager: PageObjectManager;
  let testDataManager: TestDataManager;

  test.beforeEach(async ({ page, context }) => {
    pageManager = new PageObjectManager(page);
    testDataManager = new TestDataManager();
    
    // Use authenticated couple state
    const authState = await testDataManager.getAuthState('couple_creator');
    if (authState) {
      await context.addInitScript(() => {
        window.localStorage.setItem('auth_token', 'test_token');
        window.localStorage.setItem('onboarding_complete', 'true');
      });
    }
  });

  test('should complete full personality assessment', async ({ page }) => {
    await pageManager.assessmentPage.startAssessment();
    
    // Verify assessment started
    await expect(page.locator('[data-testid="assessment-title"]')).toBeVisible();
    await expect(page.locator('[data-testid="progress-bar"]')).toBeVisible();
    
    // Complete assessment with random answers
    await pageManager.assessmentPage.completeAssessmentWithRandomAnswers();
    
    // Verify results page
    await expect(page.locator('[data-testid="assessment-results"]')).toBeVisible();
    
    // Get and validate score
    const score = await pageManager.assessmentPage.getAssessmentScore();
    expect(score).toMatch(/\d+/);
    expect(parseInt(score)).toBeGreaterThanOrEqual(0);
    expect(parseInt(score)).toBeLessThanOrEqual(100);
    
    // Verify insights are provided
    const insights = await pageManager.assessmentPage.getInsights();
    expect(insights.length).toBeGreaterThan(0);
  });

  test('should track assessment progress accurately', async ({ page }) => {
    await pageManager.assessmentPage.startAssessment();
    
    let previousProgress = 0;
    
    // Answer first few questions and track progress
    for (let i = 0; i < 5; i++) {
      const currentProgress = parseInt(await pageManager.assessmentPage.getProgressPercentage());
      expect(currentProgress).toBeGreaterThanOrEqual(previousProgress);
      
      // Answer question
      await pageManager.assessmentPage.answerCurrentQuestion(0);
      
      // Go to next question if not last
      if (await page.locator('[data-testid="next-question"]').isVisible()) {
        await pageManager.assessmentPage.goToNextQuestion();
        previousProgress = currentProgress;
      }
    }
  });

  test('should allow navigation between questions', async ({ page }) => {
    await pageManager.assessmentPage.startAssessment();
    
    // Answer first question
    await pageManager.assessmentPage.answerCurrentQuestion(1);
    await pageManager.assessmentPage.goToNextQuestion();
    
    // Answer second question
    const secondQuestionText = await pageManager.assessmentPage.getCurrentQuestionText();
    await pageManager.assessmentPage.answerCurrentQuestion(2);
    
    // Go back to first question
    await pageManager.assessmentPage.goToPreviousQuestion();
    
    // Verify we're back at first question
    const firstQuestionText = await pageManager.assessmentPage.getCurrentQuestionText();
    expect(firstQuestionText).not.toBe(secondQuestionText);
    
    // Go forward again
    await pageManager.assessmentPage.goToNextQuestion();
    const backToSecondQuestion = await pageManager.assessmentPage.getCurrentQuestionText();
    expect(backToSecondQuestion).toBe(secondQuestionText);
  });

  test('should save progress and allow resuming', async ({ page, context }) => {
    await pageManager.assessmentPage.startAssessment();
    
    // Answer a few questions
    for (let i = 0; i < 3; i++) {
      await pageManager.assessmentPage.answerCurrentQuestion(i % 4);
      if (await page.locator('[data-testid="next-question"]').isVisible()) {
        await pageManager.assessmentPage.goToNextQuestion();
      }
    }
    
    // Get current progress
    const savedProgress = await pageManager.assessmentPage.getProgressPercentage();
    
    // Leave assessment
    await page.goto('/dashboard');
    
    // Return to assessment
    await pageManager.assessmentPage.goto();
    
    // Should resume from saved progress
    const resumedProgress = await pageManager.assessmentPage.getProgressPercentage();
    expect(resumedProgress).toBe(savedProgress);
    
    // Should show resume prompt
    await expect(page.locator('[data-testid="resume-assessment"]')).toBeVisible();
  });

  test('should handle assessment validation', async ({ page }) => {
    await pageManager.assessmentPage.startAssessment();
    
    // Try to proceed without answering
    if (await page.locator('[data-testid="next-question"]').isVisible()) {
      await pageManager.assessmentPage.goToNextQuestion();
      
      // Should show validation message
      await expect(page.locator('[data-testid="answer-required"]')).toBeVisible();
    }
    
    // Answer question and proceed
    await pageManager.assessmentPage.answerCurrentQuestion(0);
    await pageManager.assessmentPage.goToNextQuestion();
    
    // Should successfully proceed
    await expect(page.locator('[data-testid="answer-required"]')).not.toBeVisible();
  });

  test('should provide detailed results analysis', async ({ page }) => {
    await pageManager.assessmentPage.startAssessment();
    await pageManager.assessmentPage.completeAssessmentWithRandomAnswers();
    
    // Verify results components
    await expect(page.locator('[data-testid="personality-breakdown"]')).toBeVisible();
    await expect(page.locator('[data-testid="compatibility-analysis"]')).toBeVisible();
    await expect(page.locator('[data-testid="recommendations"]')).toBeVisible();
    
    // Test results navigation
    await page.click('[data-testid="detailed-results-tab"]');
    await expect(page.locator('[data-testid="detailed-analysis"]')).toBeVisible();
    
    await page.click('[data-testid="visual-results-tab"]');
    await expect(page.locator('[data-testid="results-chart"]')).toBeVisible();
  });

  test('should handle enhanced assessment features', async ({ page }) => {
    // Navigate to enhanced assessment
    await page.goto('/enhanced-assessment');
    
    // Should load enhanced features
    await expect(page.locator('[data-testid="enhanced-assessment-intro"]')).toBeVisible();
    
    // Start enhanced assessment
    await page.click('[data-testid="start-enhanced-assessment"]');
    
    // Should include multimedia questions
    await expect(page.locator('[data-testid="scenario-question"]')).toBeVisible();
    
    // Should include situational judgment
    const scenarioOptions = await page.locator('[data-testid="scenario-option"]').count();
    expect(scenarioOptions).toBeGreaterThan(2);
    
    // Answer scenario question
    await page.click('[data-testid="scenario-option"]:first-child');
    
    // Should provide immediate feedback
    await expect(page.locator('[data-testid="scenario-feedback"]')).toBeVisible();
  });

  test('should support assessment for both partners', async ({ page, context }) => {
    // Complete assessment as Partner A
    await pageManager.assessmentPage.startAssessment();
    await pageManager.assessmentPage.completeAssessmentWithRandomAnswers();
    
    // Switch to Partner B context
    await context.clearCookies();
    const partnerBAuthState = await testDataManager.getAuthState('couple_invitee');
    if (partnerBAuthState) {
      await context.addInitScript(() => {
        window.localStorage.setItem('auth_token', 'partner_b_token');
        window.localStorage.setItem('partner_label', 'B');
      });
    }
    
    await page.reload();
    
    // Start assessment as Partner B
    await pageManager.assessmentPage.startAssessment();
    
    // Should indicate this is Partner B's assessment
    await expect(page.locator('[data-testid="partner-b-assessment"]')).toBeVisible();
    
    await pageManager.assessmentPage.completeAssessmentWithRandomAnswers();
    
    // Should show combined results
    await expect(page.locator('[data-testid="couple-compatibility-results"]')).toBeVisible();
  });

  test('should provide accessibility support during assessment', async ({ page }) => {
    await pageManager.assessmentPage.startAssessment();
    
    // Test keyboard navigation
    await page.keyboard.press('Tab');
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
    expect(['BUTTON', 'INPUT', 'LABEL'].includes(focusedElement)).toBe(true);
    
    // Test screen reader support
    const questionElement = await page.locator('[data-testid="current-question"]');
    const ariaLabel = await questionElement.getAttribute('aria-label');
    expect(ariaLabel).toBeTruthy();
    
    // Test high contrast mode
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('[data-testid="assessment-container"]')).toBeVisible();
    
    // Test reduced motion
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await pageManager.assessmentPage.answerCurrentQuestion(0);
    // Animations should be reduced or disabled
  });

  test('should handle assessment timeouts and auto-save', async ({ page }) => {
    await pageManager.assessmentPage.startAssessment();
    
    // Answer a question
    await pageManager.assessmentPage.answerCurrentQuestion(0);
    
    // Wait for auto-save
    await page.waitForTimeout(2000);
    await expect(page.locator('[data-testid="auto-saved-indicator"]')).toBeVisible();
    
    // Simulate session timeout
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('session-timeout'));
    });
    
    // Should show timeout warning
    await expect(page.locator('[data-testid="session-timeout-warning"]')).toBeVisible();
    
    // Extend session
    await page.click('[data-testid="extend-session"]');
    
    // Should continue assessment
    await expect(page.locator('[data-testid="current-question"]')).toBeVisible();
  });

  test('should export assessment results', async ({ page }) => {
    await pageManager.assessmentPage.startAssessment();
    await pageManager.assessmentPage.completeAssessmentWithRandomAnswers();
    
    // Test PDF export
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.click('[data-testid="export-pdf"]')
    ]);
    
    expect(download.suggestedFilename()).toContain('assessment-results');
    expect(download.suggestedFilename()).toContain('.pdf');
    
    // Test sharing functionality
    await page.click('[data-testid="share-results"]');
    await expect(page.locator('[data-testid="share-modal"]')).toBeVisible();
    
    // Test email sharing
    await page.fill('[data-testid="share-email"]', 'coach@example.com');
    await page.click('[data-testid="send-results"]');
    
    await expect(page.locator('[data-testid="share-success"]')).toBeVisible();
  });

  test('should handle assessment errors gracefully', async ({ page }) => {
    // Mock API failure during assessment
    await page.route('**/api/assessment/**', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Server error' })
      });
    });
    
    await pageManager.assessmentPage.startAssessment();
    
    // Should show error message
    await expect(page.locator('[data-testid="assessment-error"]')).toBeVisible();
    
    // Should provide retry option
    const retryButton = page.locator('[data-testid="retry-assessment"]');
    expect(await retryButton.isVisible()).toBe(true);
    
    // Should allow offline mode
    const offlineButton = page.locator('[data-testid="continue-offline"]');
    if (await offlineButton.isVisible()) {
      await offlineButton.click();
      await expect(page.locator('[data-testid="offline-mode-indicator"]')).toBeVisible();
    }
  });
});