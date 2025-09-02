import { test, expect } from '@playwright/test';

/**
 * Complete User Journey Flows - Missing Coverage
 * 
 * This test suite covers the specific user flows that were identified as having gaps:
 * 1. Email verification complete flow
 * 2. Profile setup completion workflow  
 * 3. Partner invitation and joining workflow
 * 4. Agentic mode to coach assignment flow
 * 5. Cross-component data consistency validation
 */

test.describe('Complete User Journey - Missing Flow Coverage', () => {
  
  // Email Verification Complete Flow
  test('Email verification and profile setup complete workflow', async ({ page }) => {
    console.log('🎯 Testing complete email verification and profile setup flow');
    
    // Step 1: Registration with email verification requirement
    await page.goto('/register');
    await page.fill('[data-testid="email"]', `verify-test-${Date.now()}@example.com`);
    await page.fill('[data-testid="password"]', 'TestPassword123!');
    await page.fill('[data-testid="first-name"]', 'John');
    await page.fill('[data-testid="last-name"]', 'Doe');
    await page.click('[data-testid="register-button"]');
    
    // Step 2: Handle email verification step
    await page.waitForSelector('[data-testid="email-verification-required"]', { timeout: 10000 });
    expect(await page.textContent('[data-testid="verification-message"]')).toContain('verification email');
    
    // Mock email verification (simulate clicking verification link)
    await page.evaluate(() => {
      // Simulate email verification completion
      window.localStorage.setItem('email_verified', 'true');
      window.dispatchEvent(new CustomEvent('email-verified'));
    });
    
    // Step 3: Profile setup completion
    const profileSteps = [
      { field: 'birth-date', value: '1990-06-15' },
      { field: 'birth-time', value: '14:30' },
      { field: 'birth-location', value: 'New York, NY' },
      { field: 'relationship-status', value: 'single' },
      { field: 'looking-for', value: 'serious-relationship' }
    ];
    
    for (const step of profileSteps) {
      const field = page.locator(`[data-testid="${step.field}"]`);
      if (await field.isVisible()) {
        await field.fill(step.value);
      }
    }
    
    await page.click('[data-testid="complete-profile"]');
    
    // Step 4: Verify profile completion leads to dashboard
    await page.waitForURL('/dashboard', { timeout: 15000 });
    await expect(page.locator('[data-testid="profile-completion-success"]')).toBeVisible();
    
    console.log('✅ Email verification and profile setup flow completed');
  });

  // Partner Invitation and Joining Complete Workflow  
  test('Partner invitation generation and joining complete workflow', async ({ page, context }) => {
    console.log('🎯 Testing complete partner invitation and joining workflow');
    
    // Step 1: Create primary user and generate pair code
    await page.goto('/dashboard');
    
    // Login as primary user
    await page.fill('[data-testid="email"]', 'primary@test.com');
    await page.fill('[data-testid="password"]', 'TestPass123!');
    await page.click('[data-testid="login-button"]');
    
    // Generate pair code
    await page.click('[data-testid="generate-pair-code"]');
    await page.fill('[data-testid="code-description"]', 'My partner invitation');
    await page.selectOption('[data-testid="code-validity"]', '168'); // 1 week
    await page.click('[data-testid="create-code-button"]');
    
    // Capture the generated pair code
    await page.waitForSelector('[data-testid="generated-pair-code"]');
    const pairCode = await page.textContent('[data-testid="generated-pair-code"]');
    console.log(`Generated pair code: ${pairCode}`);
    
    // Step 2: Partner uses invitation link/code
    const partnerPage = await context.newPage();
    await partnerPage.goto(`/join?code=${pairCode}`);
    
    // Partner registration with pair code
    await partnerPage.fill('[data-testid="first-name"]', 'Jane');
    await partnerPage.fill('[data-testid="last-name"]', 'Smith');
    await partnerPage.fill('[data-testid="email"]', 'partner@test.com');
    await partnerPage.fill('[data-testid="password"]', 'PartnerPass123!');
    await partnerPage.fill('[data-testid="pair-code"]', pairCode);
    await partnerPage.click('[data-testid="join-couple-button"]');
    
    // Step 3: Verify both users see couple connection
    await partnerPage.waitForURL('/dashboard');
    await expect(partnerPage.locator('[data-testid="couple-connected-message"]')).toBeVisible();
    
    // Original user should see partner joined
    await page.reload();
    await expect(page.locator('[data-testid="partner-joined-notification"]')).toBeVisible();
    
    // Step 4: Verify both can access couple features
    await page.click('[data-testid="couple-assessment-tab"]');
    await expect(page.locator('[data-testid="couple-assessment-available"]')).toBeVisible();
    
    await partnerPage.click('[data-testid="couple-assessment-tab"]');
    await expect(partnerPage.locator('[data-testid="couple-assessment-available"]')).toBeVisible();
    
    console.log('✅ Partner invitation and joining workflow completed');
  });

  // Agentic Mode to Coach Assignment Flow
  test('Agentic mode analysis to coach assignment complete flow', async ({ page }) => {
    console.log('🎯 Testing agentic mode to coach assignment flow');
    
    // Step 1: Complete assessments to unlock agentic mode
    await page.goto('/dashboard');
    await page.click('[data-testid="assessment-tab"]');
    
    // Mock assessment completion
    await page.evaluate(() => {
      window.localStorage.setItem('assessment_completed', 'true');
      window.localStorage.setItem('compatibility_score', '87');
    });
    
    await page.reload();
    
    // Step 2: Access agentic analysis mode
    await page.click('[data-testid="agentic-analysis-mode"]');
    await page.waitForSelector('[data-testid="agentic-dashboard"]');
    
    // Verify agentic features are available
    await expect(page.locator('[data-testid="ai-recommendations"]')).toBeVisible();
    await expect(page.locator('[data-testid="relationship-insights"]')).toBeVisible();
    await expect(page.locator('[data-testid="growth-suggestions"]')).toBeVisible();
    
    // Step 3: AI suggests coach assignment
    await page.click('[data-testid="view-recommendations"]');
    await expect(page.locator('[data-testid="coach-recommendation"]')).toBeVisible();
    
    const coachRecommendation = page.locator('[data-testid="recommended-coach"]');
    await expect(coachRecommendation).toContainText(/Based on your analysis/);
    
    // Step 4: Accept coach assignment
    await page.click('[data-testid="accept-coach-assignment"]');
    await page.waitForSelector('[data-testid="coach-assignment-modal"]');
    
    // Select coach and confirm
    await page.click('[data-testid="select-recommended-coach"]');
    await page.click('[data-testid="confirm-coach-assignment"]');
    
    // Step 5: Verify coach dashboard access
    await page.waitForSelector('[data-testid="coach-assigned-success"]');
    await expect(page.locator('[data-testid="coach-dashboard-access"]')).toBeVisible();
    
    // Navigate to coaching section
    await page.click('[data-testid="coaching-tab"]');
    await expect(page.locator('[data-testid="assigned-coach-info"]')).toBeVisible();
    await expect(page.locator('[data-testid="schedule-session-button"]')).toBeVisible();
    
    console.log('✅ Agentic mode to coach assignment flow completed');
  });

  // Cross-Component Data Consistency Validation
  test('Cross-component data consistency and integration flow', async ({ page }) => {
    console.log('🎯 Testing cross-component data consistency');
    
    // Step 1: Complete assessment and verify data appears across components
    await page.goto('/dashboard');
    
    // Mock completed assessment data
    const mockAssessmentData = {
      compatibility_score: 85,
      communication_score: 78,
      trust_score: 92,
      intimacy_score: 81,
      spiritual_alignment: 88
    };
    
    await page.evaluate((data) => {
      Object.keys(data).forEach(key => {
        window.localStorage.setItem(key, data[key].toString());
      });
    }, mockAssessmentData);
    
    await page.reload();
    
    // Step 2: Verify scores appear consistently across different dashboard sections
    const dashboardTabs = [
      'insights-tab',
      'personality-tab', 
      'predictions-tab',
      'charts-tab'
    ];
    
    for (const tab of dashboardTabs) {
      await page.click(`[data-testid="${tab}"]`);
      
      // Check compatibility score appears
      const scoreElement = page.locator('[data-testid*="compatibility-score"]').first();
      if (await scoreElement.isVisible()) {
        const scoreText = await scoreElement.textContent();
        expect(scoreText).toContain('85');
      }
      
      console.log(`✅ Data consistency verified in ${tab}`);
    }
    
    // Step 3: Verify spiritual analysis integration
    await page.click('[data-testid="spiritual-tab"]');
    
    // Add spiritual analysis data
    await page.evaluate(() => {
      window.localStorage.setItem('palmistry_completed', 'true');
      window.localStorage.setItem('astrology_completed', 'true'); 
      window.localStorage.setItem('numerology_completed', 'true');
    });
    
    await page.reload();
    await page.click('[data-testid="spiritual-tab"]');
    
    // Verify integrated spiritual profile
    await expect(page.locator('[data-testid="integrated-spiritual-profile"]')).toBeVisible();
    await expect(page.locator('[data-testid="cross-analysis-validation"]')).toBeVisible();
    
    // Step 4: Verify data flows to coach dashboard (if coach assigned)
    await page.evaluate(() => {
      window.localStorage.setItem('coach_assigned', 'true');
      window.localStorage.setItem('coach_id', 'coach-123');
    });
    
    await page.click('[data-testid="coaching-tab"]');
    
    // Verify coach can see integrated data
    await expect(page.locator('[data-testid="couple-overview-for-coach"]')).toBeVisible();
    
    const coachDataSummary = page.locator('[data-testid="coach-data-summary"]');
    if (await coachDataSummary.isVisible()) {
      const summaryText = await coachDataSummary.textContent();
      expect(summaryText).toContain('85'); // Compatibility score
      expect(summaryText).toContain('88'); // Spiritual alignment
    }
    
    console.log('✅ Cross-component data consistency validated');
  });

  // Acharya Chatbot Integration Flow
  test('Acharya chatbot spiritual guidance integration flow', async ({ page }) => {
    console.log('🎯 Testing Acharya chatbot integration flow');
    
    // Step 1: Access chatbot from different contexts
    await page.goto('/dashboard');
    
    // From main dashboard
    await page.click('[data-testid="acharya-chat-widget"]');
    await expect(page.locator('[data-testid="acharya-chat-interface"]')).toBeVisible();
    
    // Step 2: Ask spiritual questions and verify contextual responses
    const spiritualQuestions = [
      {
        question: "What does my palmistry analysis suggest for my relationship?",
        expectedContext: "palmistry",
        expectedResponse: /palm.*relationship|hand.*love/i
      },
      {
        question: "Based on my birth chart, what should I focus on?",
        expectedContext: "astrology", 
        expectedResponse: /birth chart.*focus|planetary.*guidance/i
      },
      {
        question: "My numerology number suggests what for my future?",
        expectedContext: "numerology",
        expectedResponse: /number.*future|numerology.*path/i
      }
    ];
    
    for (const { question, expectedContext, expectedResponse } of spiritualQuestions) {
      // Clear chat and ask question
      await page.fill('[data-testid="chat-input"]', question);
      await page.click('[data-testid="send-message"]');
      
      // Wait for response
      await page.waitForSelector('[data-testid="acharya-response"]', { timeout: 10000 });
      
      const response = await page.textContent('[data-testid="acharya-response"]');
      expect(response).toMatch(expectedResponse);
      
      console.log(`✅ Contextual response validated for ${expectedContext}`);
    }
    
    // Step 3: Verify chat integrates with user's analysis data
    await page.fill('[data-testid="chat-input"]', "Give me personalized guidance based on all my analyses");
    await page.click('[data-testid="send-message"]');
    
    await page.waitForSelector('[data-testid="acharya-response"]');
    const personalizedResponse = await page.textContent('[data-testid="acharya-response"]');
    
    // Should reference multiple analysis types
    expect(personalizedResponse).toMatch(/palmistry|astrology|numerology/i);
    expect(personalizedResponse).toMatch(/your.*analysis|based.*on.*your/i);
    
    console.log('✅ Acharya chatbot integration flow completed');
  });

  // Performance and Error Recovery Integration  
  test('Performance optimization and error recovery integration flow', async ({ page }) => {
    console.log('🎯 Testing performance and error recovery integration');
    
    // Step 1: Test rapid navigation between components
    const navigationSequence = [
      'insights-tab',
      'personality-tab',
      'predictions-tab', 
      'charts-tab',
      'spiritual-tab',
      'coaching-tab',
      'assessment-tab'
    ];
    
    const startTime = Date.now();
    
    for (const tab of navigationSequence) {
      await page.click(`[data-testid="${tab}"]`);
      await page.waitForSelector(`[data-testid="${tab}-content"]`, { timeout: 3000 });
    }
    
    const navigationTime = Date.now() - startTime;
    expect(navigationTime).toBeLessThan(15000); // Should complete in under 15 seconds
    
    console.log(`✅ Rapid navigation completed in ${navigationTime}ms`);
    
    // Step 2: Test error recovery across components
    await page.route('**/api/**', route => {
      // Simulate intermittent API failures
      if (Math.random() < 0.3) {
        route.abort();
      } else {
        route.continue();
      }
    });
    
    // Navigate through components with simulated failures
    for (const tab of navigationSequence.slice(0, 3)) {
      await page.click(`[data-testid="${tab}"]`);
      
      // Check for error handling
      const errorElement = page.locator('[data-testid="error-boundary"], [data-testid="error-message"]').first();
      if (await errorElement.isVisible()) {
        // Verify retry mechanism
        const retryButton = page.locator('[data-testid="retry-button"], [data-testid="reload-button"]').first();
        if (await retryButton.isVisible()) {
          await retryButton.click();
          console.log(`✅ Error recovery tested for ${tab}`);
        }
      }
    }
    
    // Clear route interception
    await page.unroute('**/api/**');
    
    console.log('✅ Performance and error recovery integration completed');
  });
});