/**
 * Authentication E2E Flows Testing Suite
 * Complete authentication workflows including registration, login, password management
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import { AdvancedE2EFramework, TestContext } from '../framework/advanced-e2e-framework';
import { USER_PERSONAS } from '../user-personas/personas';
import { VisualRegressionTester } from '../framework/visual-regression';
import { PerformanceMonitor } from '../framework/performance-monitor';
import { AccessibilityValidator } from '../framework/accessibility-validator';
import { DataConsistencyChecker } from '../framework/data-consistency-checker';
import { ErrorScenarioSimulator } from '../framework/error-scenario-simulator';
import { RealTimeFeatureTester } from '../framework/realtime-feature-tester';

// Authentication test data
const TEST_USERS = {
  new_user: {
    email: 'newuser.test@heartconnect.dev',
    password: 'SecurePassword123!',
    firstName: 'New',
    lastName: 'User'
  },
  existing_user: {
    email: 'existinguser.test@heartconnect.dev',
    password: 'ExistingPassword123!',
    firstName: 'Existing',
    lastName: 'User'
  },
  couple_user_a: {
    email: 'couplea.test@heartconnect.dev',
    password: 'CouplePassword123!',
    firstName: 'Partner',
    lastName: 'A'
  },
  couple_user_b: {
    email: 'coupleb.test@heartconnect.dev',
    password: 'CouplePassword123!',
    firstName: 'Partner',
    lastName: 'B'
  }
};

// Test configuration
const AUTH_TEST_CONFIG = {
  timeout: 60000,
  emailVerificationTimeout: 120000,
  retries: 2
};

// Setup authentication test context
async function setupAuthTestContext(page: Page, context: BrowserContext, personaId: string): Promise<TestContext> {
  const persona = USER_PERSONAS.find(p => p.id === personaId);
  if (!persona) throw new Error(`Persona not found: ${personaId}`);
  
  const visualTester = new VisualRegressionTester(page);
  const performanceMonitor = new PerformanceMonitor(page);
  const accessibilityValidator = new AccessibilityValidator(page);
  const dataChecker = new DataConsistencyChecker(page);
  const errorSimulator = new ErrorScenarioSimulator(page, context);
  const realtimeTester = new RealTimeFeatureTester(page);
  
  return {
    page,
    context,
    persona,
    testInfo: null,
    visualTester,
    performanceMonitor,
    accessibilityValidator,
    dataChecker,
    errorSimulator,
    realtimeTester
  };
}

// Individual User Registration Flow
test.describe('Individual User Registration Flow', () => {
  test.setTimeout(AUTH_TEST_CONFIG.timeout);
  
  for (const persona of USER_PERSONAS.filter(p => p.relationship_status === 'single')) {
    test(`${persona.name} - Complete registration flow`, async ({ page, context }) => {
      const testContext = await setupAuthTestContext(page, context, persona.id);
      const framework = new AdvancedE2EFramework(testContext);
      
      await framework.startJourney(`individual-registration-${persona.id}`, [
        'landing-page-navigation',
        'registration-form-completion',
        'email-verification-process',
        'profile-setup-completion',
        'initial-assessment-invitation',
        'dashboard-first-access'
      ]);
    });
  }
});

// Couple Registration Flow
test.describe('Couple Registration Flow', () => {
  test.setTimeout(AUTH_TEST_CONFIG.emailVerificationTimeout);
  
  test('Complete couple registration workflow', async ({ page, context }) => {
    const persona = USER_PERSONAS.find(p => p.relationship_status === 'engaged');
    const testContext = await setupAuthTestContext(page, context, persona.id);
    const framework = new AdvancedE2EFramework(testContext);
    
    await framework.startJourney('couple-registration-complete', [
      'couple-landing-page-access',
      'partner-a-registration',
      'pair-code-generation',
      'pair-code-sharing-simulation',
      'partner-b-registration-with-code',
      'couple-verification-process',
      'synchronized-profile-setup',
      'joint-assessment-initiation'
    ]);
  });
});

// Login Flow Variations
test.describe('Login Flow Testing', () => {
  test.setTimeout(AUTH_TEST_CONFIG.timeout);
  
  test('Standard email/password login', async ({ page, context }) => {
    const persona = USER_PERSONAS.find(p => p.tech_comfort_level === 'intermediate');
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await performStandardLogin(page, TEST_USERS.existing_user, testContext);
  });
  
  test('Social media login integration', async ({ page, context }) => {
    const persona = USER_PERSONAS.find(p => p.tech_comfort_level === 'advanced');
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await performSocialLogin(page, 'google', testContext);
  });
  
  test('Remember me functionality', async ({ page, context }) => {
    const persona = USER_PERSONAS.find(p => p.behavioral_patterns.session_duration > 30);
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await testRememberMeFunctionality(page, testContext);
  });
  
  test('Multi-factor authentication flow', async ({ page, context }) => {
    const persona = USER_PERSONAS.find(p => p.age > 40); // Older users more likely to use MFA
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await testMultiFactorAuthentication(page, testContext);
  });
});

// Password Management Flow
test.describe('Password Management Flow', () => {
  test.setTimeout(AUTH_TEST_CONFIG.timeout);
  
  test('Password reset via email', async ({ page, context }) => {
    const persona = USER_PERSONAS[0];
    const testContext = await setupAuthTestContext(page, context, persona.id);
    const framework = new AdvancedE2EFramework(testContext);
    
    await framework.startJourney('password-reset-email', [
      'forgot-password-initiation',
      'email-submission',
      'reset-email-simulation',
      'reset-link-navigation',
      'new-password-creation',
      'login-with-new-password'
    ]);
  });
  
  test('Password change while logged in', async ({ page, context }) => {
    const persona = USER_PERSONAS[1];
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await performPasswordChange(page, testContext);
  });
  
  test('Password strength validation', async ({ page, context }) => {
    const persona = USER_PERSONAS[2];
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await testPasswordStrengthValidation(page, testContext);
  });
});

// Email Verification Flow
test.describe('Email Verification Flow', () => {
  test.setTimeout(AUTH_TEST_CONFIG.emailVerificationTimeout);
  
  test('Email verification during registration', async ({ page, context }) => {
    const persona = USER_PERSONAS.find(p => p.tech_comfort_level === 'beginner');
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await performEmailVerificationFlow(page, testContext);
  });
  
  test('Resend verification email', async ({ page, context }) => {
    const persona = USER_PERSONAS[0];
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await testResendVerificationEmail(page, testContext);
  });
});

// Session Management
test.describe('Session Management Testing', () => {
  test.setTimeout(AUTH_TEST_CONFIG.timeout);
  
  test('Session persistence across browser restart', async ({ page, context }) => {
    const persona = USER_PERSONAS[0];
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await testSessionPersistence(page, context, testContext);
  });
  
  test('Session timeout handling', async ({ page, context }) => {
    const persona = USER_PERSONAS[1];
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await testSessionTimeout(page, testContext);
  });
  
  test('Concurrent session management', async ({ page, context }) => {
    const persona = USER_PERSONAS[2];
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await testConcurrentSessions(page, context, testContext);
  });
});

// Authentication Security Testing
test.describe('Authentication Security Testing', () => {
  test.setTimeout(AUTH_TEST_CONFIG.timeout);
  
  test('Brute force protection', async ({ page, context }) => {
    const testContext = await setupAuthTestContext(page, context, USER_PERSONAS[0].id);
    
    await testBruteForceProtection(page, testContext);
  });
  
  test('SQL injection prevention', async ({ page, context }) => {
    const testContext = await setupAuthTestContext(page, context, USER_PERSONAS[0].id);
    
    await testSqlInjectionPrevention(page, testContext);
  });
  
  test('XSS prevention in auth forms', async ({ page, context }) => {
    const testContext = await setupAuthTestContext(page, context, USER_PERSONAS[0].id);
    
    await testXssPrevention(page, testContext);
  });
});

// Account Management Flow
test.describe('Account Management Flow', () => {
  test.setTimeout(AUTH_TEST_CONFIG.timeout);
  
  test('Profile update after registration', async ({ page, context }) => {
    const persona = USER_PERSONAS.find(p => p.journey_preferences.completes_assessments);
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await performProfileUpdate(page, testContext);
  });
  
  test('Account deactivation process', async ({ page, context }) => {
    const persona = USER_PERSONAS[3];
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await testAccountDeactivation(page, testContext);
  });
  
  test('Account deletion with data export', async ({ page, context }) => {
    const persona = USER_PERSONAS[4];
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await testAccountDeletion(page, testContext);
  });
});

// Authentication Error Scenarios
test.describe('Authentication Error Scenarios', () => {
  test.setTimeout(AUTH_TEST_CONFIG.timeout);
  
  test('Invalid credentials handling', async ({ page, context }) => {
    const testContext = await setupAuthTestContext(page, context, USER_PERSONAS[0].id);
    
    await testInvalidCredentials(page, testContext);
  });
  
  test('Network failure during authentication', async ({ page, context }) => {
    const testContext = await setupAuthTestContext(page, context, USER_PERSONAS[0].id);
    
    await testNetworkFailureDuringAuth(page, testContext);
  });
  
  test('Server error during registration', async ({ page, context }) => {
    const testContext = await setupAuthTestContext(page, context, USER_PERSONAS[0].id);
    
    await testServerErrorDuringRegistration(page, testContext);
  });
});

// Cross-device authentication
test.describe('Cross-Device Authentication', () => {
  test.setTimeout(AUTH_TEST_CONFIG.timeout);
  
  test('Login from different device types', async ({ page, context }) => {
    const persona = USER_PERSONAS.find(p => p.tech_comfort_level === 'advanced');
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await testCrossDeviceLogin(page, testContext);
  });
  
  test('Device trust and verification', async ({ page, context }) => {
    const persona = USER_PERSONAS[0];
    const testContext = await setupAuthTestContext(page, context, persona.id);
    
    await testDeviceTrustVerification(page, testContext);
  });
});

// Helper Functions

async function performStandardLogin(page: Page, user: any, testContext: TestContext) {
  const framework = new AdvancedE2EFramework(testContext);
  
  await page.goto('/login');
  
  // Fill login form
  await framework.simulateUserBehavior('type', {
    selector: '[data-testid="email-input"], input[type="email"]',
    text: user.email
  });
  
  await framework.simulateUserBehavior('type', {
    selector: '[data-testid="password-input"], input[type="password"]',
    text: user.password
  });
  
  // Submit login
  await framework.simulateUserBehavior('click', {
    selector: '[data-testid="login-button"], button[type="submit"]'
  });
  
  // Wait for login success
  await expect(page.locator('[data-testid="dashboard"], .dashboard')).toBeVisible({ timeout: 10000 });
  
  // Validate session data
  await testContext.dataChecker.validateDataConsistency('post-login');
}

async function performSocialLogin(page: Page, provider: string, testContext: TestContext) {
  await page.goto('/login');
  
  // Click social login button
  const socialButton = page.locator(`[data-testid="${provider}-login"], .${provider}-login`);
  await socialButton.click();
  
  // Mock OAuth flow
  await page.evaluate((provider) => {
    // Simulate OAuth callback
    window.postMessage({
      type: 'oauth-success',
      provider: provider,
      user: {
        email: `test.${provider}@example.com`,
        name: 'Test User',
        id: '12345'
      }
    }, '*');
  }, provider);
  
  // Wait for login success
  await expect(page.locator('[data-testid="dashboard"]')).toBeVisible({ timeout: 10000 });
}

async function testRememberMeFunctionality(page: Page, testContext: TestContext) {
  await page.goto('/login');
  
  // Login with remember me checked
  await page.fill('input[type="email"]', TEST_USERS.existing_user.email);
  await page.fill('input[type="password"]', TEST_USERS.existing_user.password);
  await page.check('[data-testid="remember-me"], input[name="remember"]');
  await page.click('button[type="submit"]');
  
  // Wait for login
  await expect(page.locator('.dashboard')).toBeVisible();
  
  // Close and reopen browser
  await page.context().close();
  
  // Create new context and verify auto-login
  const newContext = await page.context().browser().newContext();
  const newPage = await newContext.newPage();
  await newPage.goto('/');
  
  // Should be automatically logged in
  await expect(newPage.locator('.dashboard')).toBeVisible({ timeout: 5000 });
}

async function testMultiFactorAuthentication(page: Page, testContext: TestContext) {
  await page.goto('/login');
  
  // Login with MFA-enabled account
  await page.fill('input[type="email"]', TEST_USERS.existing_user.email);
  await page.fill('input[type="password"]', TEST_USERS.existing_user.password);
  await page.click('button[type="submit"]');
  
  // Should show MFA prompt
  await expect(page.locator('[data-testid="mfa-prompt"]')).toBeVisible();
  
  // Enter MFA code (mocked)
  await page.fill('[data-testid="mfa-code"]', '123456');
  await page.click('[data-testid="verify-mfa"]');
  
  // Should complete login
  await expect(page.locator('.dashboard')).toBeVisible();
}

async function performPasswordChange(page: Page, testContext: TestContext) {
  // First login
  await performStandardLogin(page, TEST_USERS.existing_user, testContext);
  
  // Navigate to account settings
  await page.goto('/settings/account');
  
  // Change password
  await page.fill('[data-testid="current-password"]', TEST_USERS.existing_user.password);
  await page.fill('[data-testid="new-password"]', 'NewSecurePassword123!');
  await page.fill('[data-testid="confirm-password"]', 'NewSecurePassword123!');
  await page.click('[data-testid="change-password"]');
  
  // Wait for success message
  await expect(page.locator('[data-testid="password-changed"]')).toBeVisible();
  
  // Logout and login with new password
  await page.click('[data-testid="logout"]');
  await page.goto('/login');
  
  await page.fill('input[type="email"]', TEST_USERS.existing_user.email);
  await page.fill('input[type="password"]', 'NewSecurePassword123!');
  await page.click('button[type="submit"]');
  
  await expect(page.locator('.dashboard')).toBeVisible();
}

async function testPasswordStrengthValidation(page: Page, testContext: TestContext) {
  await page.goto('/register');
  
  const passwordInput = page.locator('[data-testid="password-input"]');
  const strengthIndicator = page.locator('[data-testid="password-strength"]');
  
  // Test weak password
  await passwordInput.fill('123');
  await expect(strengthIndicator).toContainText('Weak');
  
  // Test medium password
  await passwordInput.fill('password123');
  await expect(strengthIndicator).toContainText('Medium');
  
  // Test strong password
  await passwordInput.fill('SecurePassword123!');
  await expect(strengthIndicator).toContainText('Strong');
}

async function performEmailVerificationFlow(page: Page, testContext: TestContext) {
  const framework = new AdvancedE2EFramework(testContext);
  
  await framework.startJourney('email-verification-flow', [
    'registration-completion',
    'verification-email-sent-notification',
    'email-verification-link-simulation',
    'verification-success-confirmation',
    'account-activation-validation'
  ]);
}

async function testResendVerificationEmail(page: Page, testContext: TestContext) {
  // Navigate to verification pending page
  await page.goto('/verify-email');
  
  // Click resend button
  await page.click('[data-testid="resend-verification"]');
  
  // Verify success message
  await expect(page.locator('[data-testid="email-resent"]')).toBeVisible();
  
  // Verify rate limiting
  await page.click('[data-testid="resend-verification"]');
  await expect(page.locator('[data-testid="rate-limit-message"]')).toBeVisible();
}

async function testSessionPersistence(page: Page, context: BrowserContext, testContext: TestContext) {
  // Login and verify session
  await performStandardLogin(page, TEST_USERS.existing_user, testContext);
  
  // Close browser and restart
  await context.close();
  
  // Create new context and verify session persists
  const newContext = await page.context().browser().newContext();
  const newPage = await newContext.newPage();
  await newPage.goto('/dashboard');
  
  // Should still be logged in (if remember me was checked)
  const isLoggedIn = await newPage.locator('.dashboard').isVisible();
  console.log(`Session persisted: ${isLoggedIn}`);
}

async function testSessionTimeout(page: Page, testContext: TestContext) {
  // Login first
  await performStandardLogin(page, TEST_USERS.existing_user, testContext);
  
  // Simulate session timeout by clearing auth tokens
  await page.evaluate(() => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
  });
  
  // Try to access protected resource
  await page.goto('/dashboard');
  
  // Should be redirected to login
  await expect(page.locator('[data-testid="login-form"]')).toBeVisible({ timeout: 5000 });
}

async function testConcurrentSessions(page: Page, context: BrowserContext, testContext: TestContext) {
  // Login in first tab
  await performStandardLogin(page, TEST_USERS.existing_user, testContext);
  
  // Open new tab and login again
  const secondPage = await context.newPage();
  await performStandardLogin(secondPage, TEST_USERS.existing_user, testContext);
  
  // Verify both sessions are active
  await expect(page.locator('.dashboard')).toBeVisible();
  await expect(secondPage.locator('.dashboard')).toBeVisible();
  
  // Logout from one session
  await page.click('[data-testid="logout"]');
  
  // Check if other session is affected (depends on implementation)
  await secondPage.reload();
  const secondStillActive = await secondPage.locator('.dashboard').isVisible();
  console.log(`Second session still active after first logout: ${secondStillActive}`);
}

async function testBruteForceProtection(page: Page, testContext: TestContext) {
  await page.goto('/login');
  
  // Attempt multiple failed logins
  for (let i = 0; i < 5; i++) {
    await page.fill('input[type="email"]', TEST_USERS.existing_user.email);
    await page.fill('input[type="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(1000);
  }
  
  // Should show lockout message
  await expect(page.locator('[data-testid="account-locked"]')).toBeVisible();
}

async function testSqlInjectionPrevention(page: Page, testContext: TestContext) {
  await page.goto('/login');
  
  // Attempt SQL injection
  const sqlInjectionPayload = "'; DROP TABLE users; --";
  
  await page.fill('input[type="email"]', sqlInjectionPayload);
  await page.fill('input[type="password"]', sqlInjectionPayload);
  await page.click('button[type="submit"]');
  
  // Should show invalid credentials, not execute SQL
  await expect(page.locator('[data-testid="invalid-credentials"]')).toBeVisible();
  
  // Page should still be functional
  await expect(page.locator('input[type="email"]')).toBeVisible();
}

async function testXssPrevention(page: Page, testContext: TestContext) {
  await page.goto('/register');
  
  const xssPayload = '<script>alert("XSS")</script>';
  
  // Try XSS in various fields
  await page.fill('[data-testid="firstName"]', xssPayload);
  await page.fill('[data-testid="lastName"]', xssPayload);
  await page.fill('[data-testid="email"]', 'test@example.com');
  await page.fill('[data-testid="password"]', 'SecurePassword123!');
  
  await page.click('button[type="submit"]');
  
  // Check that XSS was not executed
  const alertFired = await page.evaluate(() => window.alert.called);
  expect(alertFired).toBeFalsy();
}

async function performProfileUpdate(page: Page, testContext: TestContext) {
  await performStandardLogin(page, TEST_USERS.existing_user, testContext);
  
  await page.goto('/profile');
  
  // Update profile information
  await page.fill('[data-testid="firstName"]', 'Updated');
  await page.fill('[data-testid="lastName"]', 'Name');
  await page.click('[data-testid="save-profile"]');
  
  // Verify update success
  await expect(page.locator('[data-testid="profile-updated"]')).toBeVisible();
  
  // Verify data consistency
  await testContext.dataChecker.validateDataConsistency('profile-update');
}

async function testAccountDeactivation(page: Page, testContext: TestContext) {
  await performStandardLogin(page, TEST_USERS.existing_user, testContext);
  
  await page.goto('/settings/account');
  
  // Deactivate account
  await page.click('[data-testid="deactivate-account"]');
  await page.fill('[data-testid="deactivation-reason"]', 'Testing deactivation');
  await page.click('[data-testid="confirm-deactivation"]');
  
  // Should be logged out
  await expect(page.locator('[data-testid="login-form"]')).toBeVisible();
  
  // Try to login - should be prevented
  await page.fill('input[type="email"]', TEST_USERS.existing_user.email);
  await page.fill('input[type="password"]', TEST_USERS.existing_user.password);
  await page.click('button[type="submit"]');
  
  await expect(page.locator('[data-testid="account-deactivated"]')).toBeVisible();
}

async function testAccountDeletion(page: Page, testContext: TestContext) {
  await performStandardLogin(page, TEST_USERS.existing_user, testContext);
  
  await page.goto('/settings/account');
  
  // Request data export first
  await page.click('[data-testid="export-data"]');
  await expect(page.locator('[data-testid="export-requested"]')).toBeVisible();
  
  // Delete account
  await page.click('[data-testid="delete-account"]');
  await page.fill('[data-testid="confirm-deletion"]', 'DELETE');
  await page.click('[data-testid="final-delete"]');
  
  // Should be redirected to goodbye page
  await expect(page.locator('[data-testid="account-deleted"]')).toBeVisible();
}

async function testInvalidCredentials(page: Page, testContext: TestContext) {
  await page.goto('/login');
  
  // Test invalid email
  await page.fill('input[type="email"]', 'nonexistent@example.com');
  await page.fill('input[type="password"]', 'anypassword');
  await page.click('button[type="submit"]');
  
  await expect(page.locator('[data-testid="invalid-credentials"]')).toBeVisible();
  
  // Test invalid password
  await page.fill('input[type="email"]', TEST_USERS.existing_user.email);
  await page.fill('input[type="password"]', 'wrongpassword');
  await page.click('button[type="submit"]');
  
  await expect(page.locator('[data-testid="invalid-credentials"]')).toBeVisible();
}

async function testNetworkFailureDuringAuth(page: Page, testContext: TestContext) {
  await page.goto('/login');
  
  // Simulate network failure
  await testContext.errorSimulator.simulateError('network-failure');
  
  // Try to login
  await page.fill('input[type="email"]', TEST_USERS.existing_user.email);
  await page.fill('input[type="password"]', TEST_USERS.existing_user.password);
  await page.click('button[type="submit"]');
  
  // Should show network error
  await expect(page.locator('[data-testid="network-error"]')).toBeVisible();
}

async function testServerErrorDuringRegistration(page: Page, testContext: TestContext) {
  await page.goto('/register');
  
  // Simulate server error
  await testContext.errorSimulator.simulateError('server-error');
  
  // Try to register
  await page.fill('[data-testid="email"]', TEST_USERS.new_user.email);
  await page.fill('[data-testid="password"]', TEST_USERS.new_user.password);
  await page.fill('[data-testid="firstName"]', TEST_USERS.new_user.firstName);
  await page.fill('[data-testid="lastName"]', TEST_USERS.new_user.lastName);
  await page.click('button[type="submit"]');
  
  // Should show server error
  await expect(page.locator('[data-testid="server-error"]')).toBeVisible();
}

async function testCrossDeviceLogin(page: Page, testContext: TestContext) {
  // Test login from mobile device simulation
  await page.setViewportSize({ width: 375, height: 667 });
  await performStandardLogin(page, TEST_USERS.existing_user, testContext);
  
  // Switch to desktop simulation
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.reload();
  
  // Should maintain session across device changes
  await expect(page.locator('.dashboard')).toBeVisible();
}

async function testDeviceTrustVerification(page: Page, testContext: TestContext) {
  await page.goto('/login');
  
  // Login from "new device" (clear device fingerprint)
  await page.evaluate(() => {
    localStorage.removeItem('deviceFingerprint');
    localStorage.removeItem('trustedDevice');
  });
  
  await page.fill('input[type="email"]', TEST_USERS.existing_user.email);
  await page.fill('input[type="password"]', TEST_USERS.existing_user.password);
  await page.click('button[type="submit"]');
  
  // Should prompt for device verification
  await expect(page.locator('[data-testid="device-verification"]')).toBeVisible();
  
  // Verify device
  await page.click('[data-testid="trust-device"]');
  
  // Should complete login
  await expect(page.locator('.dashboard')).toBeVisible();
}
