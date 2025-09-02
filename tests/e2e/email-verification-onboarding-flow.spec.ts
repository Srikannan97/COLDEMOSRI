import { test, expect } from '@playwright/test';

/**
 * Email Verification and Onboarding Flow Tests
 * 
 * This test suite covers the complete email verification and onboarding workflow
 * that was identified as a gap in the current test coverage.
 * 
 * Test Coverage:
 * 1. Email verification complete flow
 * 2. Onboarding wizard step-by-step
 * 3. Profile completion validation  
 * 4. Welcome tour and feature introduction
 * 5. First-time user experience optimization
 */

test.describe('Email Verification and Onboarding Flow', () => {
  
  test('Complete email verification workflow', async ({ page, context }) => {
    console.log('📧 Testing complete email verification workflow');
    
    // Step 1: Registration triggers email verification
    await page.goto('/register');
    
    const testEmail = `verification-test-${Date.now()}@example.com`;
    await page.fill('[data-testid="email"]', testEmail);
    await page.fill('[data-testid="password"]', 'SecurePass123!');
    await page.fill('[data-testid="first-name"]', 'Sarah');
    await page.fill('[data-testid="last-name"]', 'Johnson');
    await page.click('[data-testid="register-button"]');
    
    // Step 2: Email verification pending screen
    await page.waitForSelector('[data-testid="email-verification-pending"]');
    await expect(page.locator('[data-testid="verification-email-sent"]')).toBeVisible();
    await expect(page.locator('[data-testid="resend-verification"]')).toBeVisible();
    
    // Verify email content (mock email service)
    await expect(page.locator('[data-testid="verification-instructions"]'))
      .toContainText(/check your email.*verification link/i);
    
    // Step 3: Simulate clicking verification link (in new tab)
    const verificationPage = await context.newPage();
    await verificationPage.goto(`/verify-email?token=mock-verification-token&email=${encodeURIComponent(testEmail)}`);
    
    // Step 4: Email verification success
    await verificationPage.waitForSelector('[data-testid="email-verified-success"]');
    await expect(verificationPage.locator('[data-testid="verification-success-message"]'))
      .toContainText(/email verified successfully/i);
    
    // Step 5: Automatic login after verification
    await verificationPage.click('[data-testid="continue-to-dashboard"]');
    await verificationPage.waitForURL('/onboarding');
    
    console.log('✅ Email verification workflow completed');
  });

  test('Complete onboarding wizard workflow', async ({ page }) => {
    console.log('🎯 Testing complete onboarding wizard');
    
    // Step 1: Start onboarding after email verification
    await page.goto('/onboarding');
    
    // Welcome screen
    await expect(page.locator('[data-testid="onboarding-welcome"]')).toBeVisible();
    await expect(page.locator('[data-testid="welcome-message"]'))
      .toContainText(/welcome to heartconnect/i);
    
    await page.click('[data-testid="start-onboarding"]');
    
    // Step 2: Personal Information
    await page.waitForSelector('[data-testid="onboarding-step-personal"]');
    await expect(page.locator('[data-testid="step-indicator"]')).toContainText('Step 1 of 5');
    
    await page.fill('[data-testid="birth-date"]', '1990-06-15');
    await page.fill('[data-testid="birth-time"]', '14:30');
    await page.fill('[data-testid="birth-location"]', 'New York, NY');
    await page.selectOption('[data-testid="gender"]', 'female');
    await page.click('[data-testid="next-step"]');
    
    // Step 3: Relationship Information
    await page.waitForSelector('[data-testid="onboarding-step-relationship"]');
    await expect(page.locator('[data-testid="step-indicator"]')).toContainText('Step 2 of 5');
    
    await page.selectOption('[data-testid="relationship-status"]', 'single');
    await page.selectOption('[data-testid="looking-for"]', 'serious-relationship');
    await page.check('[data-testid="interest-marriage"]');
    await page.check('[data-testid="interest-spiritual-growth"]');
    await page.click('[data-testid="next-step"]');
    
    // Step 4: Privacy Preferences  
    await page.waitForSelector('[data-testid="onboarding-step-privacy"]');
    await expect(page.locator('[data-testid="step-indicator"]')).toContainText('Step 3 of 5');
    
    await page.selectOption('[data-testid="data-sharing-level"]', 'selective');
    await page.check('[data-testid="allow-spiritual-analysis-sharing"]');
    await page.uncheck('[data-testid="allow-personal-info-sharing"]');
    await page.check('[data-testid="enable-anonymous-matching"]');
    await page.click('[data-testid="next-step"]');
    
    // Step 5: Assessment Preference
    await page.waitForSelector('[data-testid="onboarding-step-assessment"]');
    await expect(page.locator('[data-testid="step-indicator"]')).toContainText('Step 4 of 5');
    
    await page.check('[data-testid="start-personality-assessment"]');
    await page.check('[data-testid="enable-spiritual-analysis"]');
    await page.selectOption('[data-testid="assessment-pace"]', 'gradual');
    await page.click('[data-testid="next-step"]');
    
    // Step 6: Feature Introduction and Tour
    await page.waitForSelector('[data-testid="onboarding-step-features"]');
    await expect(page.locator('[data-testid="step-indicator"]')).toContainText('Step 5 of 5');
    
    const features = [
      { selector: '[data-testid="feature-matchmaking"]', title: 'Smart Matchmaking' },
      { selector: '[data-testid="feature-spiritual-analysis"]', title: 'Spiritual Analysis' },
      { selector: '[data-testid="feature-coaching"]', title: 'Expert Coaching' },
      { selector: '[data-testid="feature-acharya"]', title: 'Acharya AI Guide' }
    ];
    
    for (const feature of features) {
      await expect(page.locator(feature.selector)).toBeVisible();
      await expect(page.locator(feature.selector)).toContainText(feature.title);
    }
    
    // Complete onboarding
    await page.check('[data-testid="enable-welcome-tour"]');
    await page.click('[data-testid="complete-onboarding"]');
    
    console.log('✅ Onboarding wizard completed');
  });

  test('Profile completion validation and guidance', async ({ page }) => {
    console.log('📝 Testing profile completion validation');
    
    // Step 1: Access dashboard with incomplete profile
    await page.goto('/dashboard');
    
    // Mock incomplete profile state
    await page.evaluate(() => {
      window.localStorage.setItem('profile_completeness', '45');
      window.localStorage.setItem('missing_fields', JSON.stringify([
        'bio', 'interests', 'spiritual_preferences', 'photos'
      ]));
    });
    
    await page.reload();
    
    // Step 2: Profile completion banner
    await expect(page.locator('[data-testid="profile-incomplete-banner"]')).toBeVisible();
    await expect(page.locator('[data-testid="completion-percentage"]')).toContainText('45%');
    
    const completionTasks = page.locator('[data-testid="completion-task"]');
    await expect(completionTasks).toHaveCount(4);
    
    // Step 3: Complete missing profile sections
    await page.click('[data-testid="complete-profile-button"]');
    await page.waitForSelector('[data-testid="profile-completion-wizard"]');
    
    // Bio section
    await page.fill('[data-testid="bio-text"]', 
      'I am passionate about spiritual growth and finding meaningful connections. I love meditation, reading, and outdoor activities.');
    await page.click('[data-testid="save-bio"]');
    await expect(page.locator('[data-testid="bio-saved"]')).toBeVisible();
    
    // Interests selection
    const interests = ['meditation', 'yoga', 'reading', 'traveling', 'cooking'];
    for (const interest of interests) {
      await page.check(`[data-testid="interest-${interest}"]`);
    }
    await page.click('[data-testid="save-interests"]');
    
    // Spiritual preferences
    await page.selectOption('[data-testid="spiritual-tradition"]', 'eclectic');
    await page.selectOption('[data-testid="meditation-practice"]', 'daily');
    await page.selectOption('[data-testid="spiritual-importance"]', 'very-important');
    await page.click('[data-testid="save-spiritual-preferences"]');
    
    // Photo upload (mock)
    await page.click('[data-testid="upload-profile-photo"]');
    await page.evaluate(() => {
      // Mock file upload
      window.dispatchEvent(new CustomEvent('photo-uploaded', { 
        detail: { url: 'mock-photo-url.jpg' } 
      }));
    });
    await expect(page.locator('[data-testid="photo-upload-success"]')).toBeVisible();
    
    // Step 4: Verify profile completion
    await page.click('[data-testid="finish-profile-completion"]');
    await page.waitForSelector('[data-testid="profile-complete-success"]');
    
    // Check updated completion percentage
    await expect(page.locator('[data-testid="completion-percentage"]')).toContainText('100%');
    await expect(page.locator('[data-testid="profile-complete-badge"]')).toBeVisible();
    
    console.log('✅ Profile completion validation completed');
  });

  test('Welcome tour and feature introduction', async ({ page }) => {
    console.log('🎪 Testing welcome tour and feature introduction');
    
    // Step 1: Start welcome tour after onboarding
    await page.goto('/dashboard?tour=true');
    
    // Tour overlay should appear
    await expect(page.locator('[data-testid="welcome-tour-overlay"]')).toBeVisible();
    await expect(page.locator('[data-testid="tour-welcome-message"]'))
      .toContainText(/let us show you around/i);
    
    await page.click('[data-testid="start-tour"]');
    
    // Step 2: Dashboard overview tour stop
    await page.waitForSelector('[data-testid="tour-step-dashboard"]');
    await expect(page.locator('[data-testid="tour-highlight"]')).toBeVisible();
    await expect(page.locator('[data-testid="tour-description"]'))
      .toContainText(/your personal dashboard/i);
    
    await page.click('[data-testid="tour-next"]');
    
    // Step 3: Assessment tour stop
    await page.waitForSelector('[data-testid="tour-step-assessment"]');
    await expect(page.locator('[data-testid="tour-description"]'))
      .toContainText(/personality assessment/i);
    
    await page.click('[data-testid="tour-next"]');
    
    // Step 4: Spiritual analysis tour stop
    await page.waitForSelector('[data-testid="tour-step-spiritual"]');
    await expect(page.locator('[data-testid="tour-description"]'))
      .toContainText(/spiritual insights/i);
    
    await page.click('[data-testid="tour-next"]');
    
    // Step 5: Matchmaking tour stop
    await page.waitForSelector('[data-testid="tour-step-matchmaking"]');
    await expect(page.locator('[data-testid="tour-description"]'))
      .toContainText(/find compatible matches/i);
    
    await page.click('[data-testid="tour-next"]');
    
    // Step 6: Acharya AI tour stop
    await page.waitForSelector('[data-testid="tour-step-acharya"]');
    await expect(page.locator('[data-testid="tour-description"]'))
      .toContainText(/acharya.*spiritual guide/i);
    
    // Try interacting with Acharya during tour
    await page.click('[data-testid="try-acharya-demo"]');
    await expect(page.locator('[data-testid="acharya-demo-chat"]')).toBeVisible();
    await expect(page.locator('[data-testid="demo-message"]'))
      .toContainText(/namaste.*welcome/i);
    
    await page.click('[data-testid="close-demo"]');
    await page.click('[data-testid="tour-next"]');
    
    // Step 7: Tour completion
    await page.waitForSelector('[data-testid="tour-complete"]');
    await expect(page.locator('[data-testid="tour-completion-message"]'))
      .toContainText(/you.*re all set/i);
    
    // Tour preferences
    await page.check('[data-testid="show-tips"]');
    await page.check('[data-testid="enable-feature-highlights"]');
    await page.click('[data-testid="finish-tour"]');
    
    // Tour overlay should close
    await expect(page.locator('[data-testid="welcome-tour-overlay"]')).not.toBeVisible();
    
    console.log('✅ Welcome tour completed');
  });

  test('First-time user experience optimization', async ({ page }) => {
    console.log('⭐ Testing first-time user experience optimization');
    
    // Step 1: New user dashboard with guided interactions
    await page.goto('/dashboard');
    
    // Mock first-time user state
    await page.evaluate(() => {
      window.localStorage.setItem('first_visit', 'true');
      window.localStorage.setItem('onboarding_completed', 'true');
      window.localStorage.setItem('tour_completed', 'true');
    });
    
    await page.reload();
    
    // Step 2: Contextual help and tooltips
    await expect(page.locator('[data-testid="first-time-tips"]')).toBeVisible();
    
    const helpTooltips = page.locator('[data-testid^="tooltip-"]');
    const tooltipCount = await helpTooltips.count();
    expect(tooltipCount).toBeGreaterThan(3);
    
    // Test tooltip interactions
    await page.hover('[data-testid="assessment-tab"]');
    await expect(page.locator('[data-testid="tooltip-assessment"]'))
      .toContainText(/start your personality assessment/i);
    
    await page.hover('[data-testid="spiritual-tab"]');
    await expect(page.locator('[data-testid="tooltip-spiritual"]'))
      .toContainText(/explore spiritual insights/i);
    
    // Step 3: Progressive feature disclosure
    await page.click('[data-testid="assessment-tab"]');
    
    // Should show beginner-friendly assessment introduction
    await expect(page.locator('[data-testid="assessment-intro"]')).toBeVisible();
    await expect(page.locator('[data-testid="assessment-benefits"]'))
      .toContainText(/understanding yourself better/i);
    
    await page.click('[data-testid="start-quick-assessment"]');
    
    // Should offer guided assessment mode
    await expect(page.locator('[data-testid="guided-mode-option"]')).toBeVisible();
    await page.check('[data-testid="enable-guided-mode"]');
    
    // Step 4: Achievement and progress gamification
    await page.evaluate(() => {
      // Mock completing first assessment
      window.localStorage.setItem('first_assessment_completed', 'true');
      window.dispatchEvent(new CustomEvent('achievement-unlocked', {
        detail: { achievement: 'first-assessment', points: 100 }
      }));
    });
    
    await expect(page.locator('[data-testid="achievement-notification"]')).toBeVisible();
    await expect(page.locator('[data-testid="achievement-message"]'))
      .toContainText(/first assessment completed/i);
    
    // Check progress tracking
    await page.click('[data-testid="view-progress"]');
    await expect(page.locator('[data-testid="user-progress-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="progress-points"]')).toContainText('100');
    
    // Step 5: Personalized recommendations for next steps
    await expect(page.locator('[data-testid="next-steps-recommendations"]')).toBeVisible();
    
    const recommendations = page.locator('[data-testid="recommendation-card"]');
    const recommendationCount = await recommendations.count();
    expect(recommendationCount).toBeGreaterThanOrEqual(2);
    
    // Verify personalized content
    await expect(recommendations.first())
      .toContainText(/based on your assessment/i);
    
    // Step 6: Feature discovery prompts
    await page.evaluate(() => {
      // Mock user spending time on dashboard
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('feature-discovery-prompt', {
          detail: { feature: 'spiritual-analysis', trigger: 'time-based' }
        }));
      }, 100);
    });
    
    await page.waitForTimeout(200);
    await expect(page.locator('[data-testid="feature-discovery-prompt"]')).toBeVisible();
    await expect(page.locator('[data-testid="discovery-message"]'))
      .toContainText(/try spiritual analysis/i);
    
    await page.click('[data-testid="try-feature"]');
    await page.waitForURL(/.*spiritual.*/);
    
    console.log('✅ First-time user experience optimization validated');
  });

  test('Error handling in onboarding and verification flows', async ({ page }) => {
    console.log('🚨 Testing error handling in onboarding flows');
    
    // Step 1: Email verification errors
    await page.goto('/register');
    
    // Invalid email format
    await page.fill('[data-testid="email"]', 'invalid-email');
    await page.fill('[data-testid="password"]', 'ValidPass123!');
    await page.click('[data-testid="register-button"]');
    
    await expect(page.locator('[data-testid="email-format-error"]'))
      .toContainText(/valid email address/i);
    
    // Network error during registration
    await page.route('**/auth/register', route => route.abort());
    
    await page.fill('[data-testid="email"]', 'test@example.com');
    await page.click('[data-testid="register-button"]');
    
    await expect(page.locator('[data-testid="registration-error"]'))
      .toContainText(/unable to create account/i);
    
    // Retry mechanism
    await expect(page.locator('[data-testid="retry-registration"]')).toBeVisible();
    
    await page.unroute('**/auth/register');
    
    // Step 2: Verification token errors
    await page.goto('/verify-email?token=invalid-token&email=test@example.com');
    
    await expect(page.locator('[data-testid="verification-error"]'))
      .toContainText(/invalid.*verification link/i);
    
    await expect(page.locator('[data-testid="resend-verification-link"]')).toBeVisible();
    
    // Step 3: Onboarding interruption handling
    await page.goto('/onboarding');
    
    // Start onboarding
    await page.click('[data-testid="start-onboarding"]');
    await page.fill('[data-testid="birth-date"]', '1990-06-15');
    
    // Simulate page refresh/interruption
    await page.reload();
    
    // Should offer to resume onboarding
    await expect(page.locator('[data-testid="resume-onboarding"]')).toBeVisible();
    await expect(page.locator('[data-testid="resume-message"]'))
      .toContainText(/continue where you left off/i);
    
    await page.click('[data-testid="resume-onboarding"]');
    
    // Should restore previous progress
    const birthDateField = page.locator('[data-testid="birth-date"]');
    expect(await birthDateField.inputValue()).toBe('1990-06-15');
    
    console.log('✅ Error handling in onboarding flows validated');
  });
});