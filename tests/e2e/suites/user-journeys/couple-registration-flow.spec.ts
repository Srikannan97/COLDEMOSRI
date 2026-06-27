import { test, expect } from '@playwright/test';
import { PageObjectManager } from '../../page-objects';
import { TestDataManager } from '../../utils/test-data-manager';

test.describe('Couple Registration and Onboarding Flow', () => {
  let pageManager: PageObjectManager;
  let testDataManager: TestDataManager;

  test.beforeEach(async ({ page }) => {
    pageManager = new PageObjectManager(page);
    testDataManager = new TestDataManager();
  });

  test('should complete full couple registration workflow', async ({ page }) => {
    // Test data
    const coupleData = {
      partnerA: {
        email: 'partner.a@test.com',
        name: 'Partner A Test'
      },
      partnerB: {
        email: 'partner.b@test.com', 
        name: 'Partner B Test'
      },
      relationshipStart: '2023-01-01',
      goals: ['communication', 'trust', 'intimacy']
    };

    // Step 1: Navigate to registration page
    await pageManager.registrationPage.goto();
    
    // Step 2: Fill registration form
    await pageManager.registrationPage.fillCoupleRegistration(coupleData);
    
    // Step 3: Submit registration
    const result = await pageManager.registrationPage.submitRegistration();
    
    expect(result.success).toBe(true);
    expect(page.url()).toContain('/consents');
    
    // Step 4: Verify consent management page loads
    await page.waitForLoadState('networkidle');
    await expect(page.locator('[data-testid="consent-form"]')).toBeVisible();
  });

  test('should handle registration validation errors', async ({ page }) => {
    await pageManager.registrationPage.goto();
    
    // Test with empty fields
    const result = await pageManager.registrationPage.submitRegistration();
    
    expect(result.success).toBe(false);
    expect(result.error).toContain('required');
  });

  test('should prevent duplicate couple registration', async ({ page }) => {
    // Use existing test couple data
    const existingCoupleData = {
      partnerA: { email: 'existing@test.com', name: 'Existing User' },
      partnerB: { email: 'existing2@test.com', name: 'Existing User 2' },
      relationshipStart: '2022-01-01',
      goals: ['communication']
    };

    await pageManager.registrationPage.registerCouple(existingCoupleData);
    
    // Try to register again with same email
    const result = await pageManager.registrationPage.registerCouple(existingCoupleData);
    
    expect(result.success).toBe(false);
    expect(result.error).toContain('already exists');
  });

  test('should progress through consent management', async ({ page, context }) => {
    // Start with authenticated couple
    const authState = await testDataManager.getAuthState('couple_creator');
    if (authState) {
      await context.addInitScript(() => {
        window.localStorage.setItem('auth_token', 'test_token');
      });
    }

    await page.goto('/consents');
    
    // Accept privacy policy
    await page.check('[data-testid="privacy-consent"]');
    
    // Accept data processing consent
    await page.check('[data-testid="data-processing-consent"]');
    
    // Accept communication consent
    await page.check('[data-testid="communication-consent"]');
    
    // Submit consents
    await page.click('[data-testid="submit-consents"]');
    
    // Should navigate to spiritual data collection
    await page.waitForURL('/spiritual-data*');
    await expect(page.locator('[data-testid="spiritual-data-form"]')).toBeVisible();
  });

  test('should complete spiritual data collection', async ({ page, context }) => {
    // Start with authenticated couple past consent
    const authState = await testDataManager.getAuthState('couple_creator');
    if (authState) {
      await context.addInitScript(() => {
        window.localStorage.setItem('auth_token', 'test_token');
      });
    }

    await page.goto('/spiritual-data');
    
    // Fill birth details
    await page.fill('[data-testid="birth-date"]', '1990-01-01');
    await page.fill('[data-testid="birth-time"]', '10:30');
    await page.fill('[data-testid="birth-location"]', 'New York, NY');
    
    // Select spiritual preferences
    await page.check('[data-testid="vedic-astrology"]');
    await page.check('[data-testid="numerology"]');
    
    // Upload handwriting sample (mock file)
    const fileBuffer = Buffer.from('mock handwriting sample', 'utf-8');
    await page.setInputFiles('[data-testid="handwriting-upload"]', {
      name: 'handwriting-sample.jpg',
      mimeType: 'image/jpeg',
      buffer: fileBuffer
    });
    
    // Submit spiritual data
    await page.click('[data-testid="submit-spiritual-data"]');
    
    // Should navigate to dashboard
    await page.waitForURL('/dashboard*');
    await expect(page.locator('[data-testid="welcome-message"]')).toBeVisible();
  });

  test('should display proper progress indicators throughout onboarding', async ({ page, context }) => {
    // Test progress tracking through the onboarding flow
    const authState = await testDataManager.getAuthState('couple_creator');
    if (authState) {
      await context.addInitScript(() => {
        window.localStorage.setItem('auth_token', 'test_token');
      });
    }

    // Check progress at consent stage
    await page.goto('/consents');
    const consentProgress = await page.locator('[data-testid="progress-indicator"]').textContent();
    expect(consentProgress).toContain('Step 1');
    
    // Complete consent and check progress
    await page.check('[data-testid="privacy-consent"]');
    await page.check('[data-testid="data-processing-consent"]');
    await page.check('[data-testid="communication-consent"]');
    await page.click('[data-testid="submit-consents"]');
    
    await page.waitForURL('/spiritual-data*');
    const spiritualProgress = await page.locator('[data-testid="progress-indicator"]').textContent();
    expect(spiritualProgress).toContain('Step 2');
  });

  test('should handle incomplete onboarding gracefully', async ({ page, context }) => {
    // Test accessing dashboard before completing onboarding
    const authState = await testDataManager.getAuthState('couple_creator');
    if (authState) {
      await context.addInitScript(() => {
        window.localStorage.setItem('auth_token', 'test_token');
        window.localStorage.setItem('onboarding_incomplete', 'true');
      });
    }

    await page.goto('/dashboard');
    
    // Should redirect to appropriate onboarding step
    await page.waitForURL('/consents*', { timeout: 5000 });
    await expect(page.locator('[data-testid="onboarding-prompt"]')).toBeVisible();
  });

  test('should support mobile registration flow', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'This test is only for mobile devices');
    
    const mobileData = testDataManager.generateTestAssessmentData();
    
    await pageManager.registrationPage.goto();
    
    // Test mobile-specific UI elements
    await expect(page.locator('[data-testid="mobile-registration-form"]')).toBeVisible();
    
    // Test touch interactions
    await page.tap('[data-testid="partner-a-name"]');
    await page.fill('[data-testid="partner-a-name"]', 'Mobile Partner A');
    
    // Test swipe gestures for multi-step form
    await page.swipeLeft('[data-testid="registration-form"]');
    await expect(page.locator('[data-testid="step-2"]')).toBeVisible();
  });

  test('should persist form data during session', async ({ page }) => {
    await pageManager.registrationPage.goto();
    
    // Fill partial data
    await page.fill('[data-testid="partner-a-name"]', 'Test Partner');
    await page.fill('[data-testid="partner-a-email"]', 'test@example.com');
    
    // Navigate away and back
    await page.goto('/');
    await pageManager.registrationPage.goto();
    
    // Check if data is persisted
    const savedName = await page.inputValue('[data-testid="partner-a-name"]');
    const savedEmail = await page.inputValue('[data-testid="partner-a-email"]');
    
    expect(savedName).toBe('Test Partner');
    expect(savedEmail).toBe('test@example.com');
  });

  test('should provide helpful error messages and recovery options', async ({ page }) => {
    await pageManager.registrationPage.goto();
    
    // Test invalid email format
    await page.fill('[data-testid="partner-a-email"]', 'invalid-email');
    await page.blur('[data-testid="partner-a-email"]');
    
    const emailError = await page.locator('[data-testid="email-error"]').textContent();
    expect(emailError).toContain('valid email');
    
    // Test password strength indicators
    await page.fill('[data-testid="password"]', 'weak');
    const passwordStrength = await page.locator('[data-testid="password-strength"]').textContent();
    expect(passwordStrength).toContain('weak');
    
    // Test recovery suggestions
    await expect(page.locator('[data-testid="password-suggestions"]')).toBeVisible();
  });
});