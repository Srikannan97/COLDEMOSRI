import { test, expect } from '../setup';

/**
 * Authentication & Registration Test Suite
 * Comprehensive testing of user authentication flows
 */

test.describe('Authentication & Registration', () => {
  test.beforeEach(async ({ page }) => {
    // Ensure clean state for each test
    await page.goto('/');
  });

  test('should display landing page correctly', async ({ page, screenshot }) => {
    // Take baseline screenshot
    await screenshot.takeScreenshotWithAnalysis('landing-page-load');
    
    // Verify key elements
    await expect(page.locator('h1')).toContainText('HeartConnect');
    await expect(page.locator('[data-testid="get-started-button"]')).toBeVisible();
    await expect(page.locator('[data-testid="coach-login-button"]')).toBeVisible();
  });

  test('should register new couple successfully', async ({ page, data, screenshot, performance }) => {
    const loadTime = await performance.measurePageLoad('/couples/register');
    expect(loadTime).toBeLessThan(3000);

    // Fill registration form
    await page.fill('[data-testid="first-name"]', 'Test');
    await page.fill('[data-testid="last-name"]', 'User');
    await page.fill('[data-testid="email"]', 'test@example.com');
    await page.fill('[data-testid="password"]', 'TestPassword123!');
    
    // Take screenshot before submission
    await screenshot.takeScreenshotWithAnalysis('couple-registration-form');
    
    // Submit form
    const registrationTime = await performance.measureInteraction(async () => {
      await page.click('[data-testid="create-couple-button"]');
      await page.waitForURL('/couples/pair-code');
    }, 'couple-registration');
    
    expect(registrationTime).toBeLessThan(5000);
    
    // Verify pair code generation
    const pairCode = page.locator('[data-testid="pair-code"]');
    await expect(pairCode).toBeVisible();
    await expect(pairCode).toHaveText(/^[A-Z0-9]{6}$/);
    
    await screenshot.takeScreenshotWithAnalysis('pair-code-generated');
  });

  test('should join couple with valid pair code', async ({ page, testCouple, screenshot, performance }) => {
    const loadTime = await performance.measurePageLoad('/couples/join');
    expect(loadTime).toBeLessThan(3000);

    // Fill join form
    await page.fill('[data-testid="first-name"]', 'Partner');
    await page.fill('[data-testid="last-name"]', 'Two');
    await page.fill('[data-testid="email"]', 'partner2@example.com');
    await page.fill('[data-testid="password"]', 'PartnerPassword123!');
    await page.fill('[data-testid="pair-code"]', testCouple.pairCode);
    
    await screenshot.takeScreenshotWithAnalysis('couple-join-form');
    
    // Submit form
    const joinTime = await performance.measureInteraction(async () => {
      await page.click('[data-testid="join-couple-button"]');
      await page.waitForURL('/couples/dashboard');
    }, 'couple-join');
    
    expect(joinTime).toBeLessThan(5000);
    
    // Verify dashboard loads
    await expect(page.locator('[data-testid="dashboard-title"]')).toContainText('Dashboard');
    await screenshot.takeScreenshotWithAnalysis('couple-dashboard-after-join');
  });

  test('should reject invalid pair code', async ({ page, screenshot }) => {
    await page.goto('/couples/join');
    
    // Fill form with invalid pair code
    await page.fill('[data-testid="first-name"]', 'Invalid');
    await page.fill('[data-testid="last-name"]', 'User');
    await page.fill('[data-testid="email"]', 'invalid@example.com');
    await page.fill('[data-testid="password"]', 'InvalidPassword123!');
    await page.fill('[data-testid="pair-code"]', 'INVALID');
    
    await page.click('[data-testid="join-couple-button"]');
    
    // Verify error message
    await expect(page.locator('[data-testid="error-message"]')).toContainText('Invalid pair code');
    await screenshot.takeScreenshotWithAnalysis('invalid-pair-code-error');
  });

  test('should login existing user successfully', async ({ page, auth, screenshot, performance }) => {
    const loginTime = await performance.measureInteraction(async () => {
      await auth.loginAsCouple();
    }, 'user-login');
    
    expect(loginTime).toBeLessThan(3000);
    
    // Verify dashboard access
    await expect(page.url()).toContain('/couples/dashboard');
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
    await screenshot.takeScreenshotWithAnalysis('successful-login-dashboard');
  });

  test('should handle login with invalid credentials', async ({ page, screenshot }) => {
    await page.goto('/auth/login');
    
    await page.fill('[data-testid="email-input"]', 'invalid@example.com');
    await page.fill('[data-testid="password-input"]', 'InvalidPassword');
    await page.click('[data-testid="login-button"]');
    
    // Verify error handling
    await expect(page.locator('[data-testid="error-message"]')).toContainText('Invalid credentials');
    await screenshot.takeScreenshotWithAnalysis('invalid-login-error');
  });

  test('should logout user successfully', async ({ page, auth, screenshot }) => {
    // Login first
    await auth.loginAsCouple();
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
    
    // Logout
    await auth.logout();
    
    // Verify redirect to home page
    await expect(page.url()).toBe('http://localhost:5173/');
    await expect(page.locator('[data-testid="get-started-button"]')).toBeVisible();
    await screenshot.takeScreenshotWithAnalysis('successful-logout');
  });

  test('should coach login successfully', async ({ page, auth, screenshot, performance }) => {
    const loginTime = await performance.measureInteraction(async () => {
      await auth.loginAsCoach();
    }, 'coach-login');
    
    expect(loginTime).toBeLessThan(3000);
    
    // Verify coach dashboard access
    await expect(page.url()).toContain('/coach/dashboard');
    await expect(page.locator('[data-testid="coach-dashboard-title"]')).toContainText('Coach Dashboard');
    await screenshot.takeScreenshotWithAnalysis('coach-dashboard-access');
  });

  test('should prevent unauthorized access to protected routes', async ({ page, screenshot }) => {
    // Try to access couple dashboard without authentication
    await page.goto('/couples/dashboard');
    
    // Should redirect to login
    await page.waitForURL('/auth/login');
    await expect(page.locator('[data-testid="login-form"]')).toBeVisible();
    await screenshot.takeScreenshotWithAnalysis('unauthorized-access-redirect');
    
    // Try coach dashboard
    await page.goto('/coach/dashboard');
    await page.waitForURL('/auth/login');
    await screenshot.takeScreenshotWithAnalysis('unauthorized-coach-access');
    
    // Try admin dashboard  
    await page.goto('/admin/dashboard');
    await page.waitForURL('/auth/login');
    await screenshot.takeScreenshotWithAnalysis('unauthorized-admin-access');
  });

  test('should handle session expiry gracefully', async ({ page, auth, screenshot }) => {
    // Login
    await auth.loginAsCouple();
    await expect(page.locator('[data-testid="dashboard-title"]')).toBeVisible();
    
    // Simulate session expiry by clearing storage
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    
    // Navigate to protected route
    await page.goto('/couples/dashboard');
    
    // Should redirect to login due to expired session
    await page.waitForURL('/auth/login');
    await screenshot.takeScreenshotWithAnalysis('session-expiry-handling');
  });

  test('should validate password requirements', async ({ page, screenshot }) => {
    await page.goto('/couples/register');
    
    // Test weak password
    await page.fill('[data-testid="first-name"]', 'Test');
    await page.fill('[data-testid="last-name"]', 'User');
    await page.fill('[data-testid="email"]', 'test@example.com');
    await page.fill('[data-testid="password"]', '123');
    
    await page.click('[data-testid="create-couple-button"]');
    
    // Verify password validation error
    await expect(page.locator('[data-testid="password-error"]')).toContainText('Password must be at least 8 characters');
    await screenshot.takeScreenshotWithAnalysis('password-validation-error');
  });

  test('should validate email format', async ({ page, screenshot }) => {
    await page.goto('/couples/register');
    
    await page.fill('[data-testid="first-name"]', 'Test');
    await page.fill('[data-testid="last-name"]', 'User');
    await page.fill('[data-testid="email"]', 'invalid-email');
    await page.fill('[data-testid="password"]', 'ValidPassword123!');
    
    await page.click('[data-testid="create-couple-button"]');
    
    // Verify email validation error
    await expect(page.locator('[data-testid="email-error"]')).toContainText('Please enter a valid email address');
    await screenshot.takeScreenshotWithAnalysis('email-validation-error');
  });
});

test.describe('Authentication Security', () => {
  test('should prevent XSS attacks in login form', async ({ page }) => {
    await page.goto('/auth/login');
    
    const maliciousScript = '<script>alert("XSS")</script>';
    await page.fill('[data-testid="email-input"]', maliciousScript);
    await page.fill('[data-testid="password-input"]', 'password');
    await page.click('[data-testid="login-button"]');
    
    // Verify script is not executed
    const alerts = [];
    page.on('dialog', dialog => {
      alerts.push(dialog.message());
      dialog.dismiss();
    });
    
    await page.waitForTimeout(1000);
    expect(alerts).toHaveLength(0);
  });

  test('should handle SQL injection attempts', async ({ page }) => {
    await page.goto('/auth/login');
    
    const sqlInjection = "'; DROP TABLE users; --";
    await page.fill('[data-testid="email-input"]', sqlInjection);
    await page.fill('[data-testid="password-input"]', 'password');
    await page.click('[data-testid="login-button"]');
    
    // Should show invalid credentials, not crash
    await expect(page.locator('[data-testid="error-message"]')).toContainText('Invalid credentials');
  });
});

test.describe('Authentication Accessibility', () => {
  test('should be keyboard navigable', async ({ page, accessibility }) => {
    await page.goto('/auth/login');
    
    // Test keyboard navigation
    await page.keyboard.press('Tab'); // Email field
    await expect(page.locator('[data-testid="email-input"]')).toBeFocused();
    
    await page.keyboard.press('Tab'); // Password field
    await expect(page.locator('[data-testid="password-input"]')).toBeFocused();
    
    await page.keyboard.press('Tab'); // Login button
    await expect(page.locator('[data-testid="login-button"]')).toBeFocused();
    
    // Check accessibility
    const results = await accessibility.checkA11y();
    expect(results.violations).toHaveLength(0);
  });

  test('should have proper ARIA labels', async ({ page }) => {
    await page.goto('/auth/login');
    
    await expect(page.locator('[data-testid="email-input"]')).toHaveAccessibleName();
    await expect(page.locator('[data-testid="password-input"]')).toHaveAccessibleName();
    await expect(page.locator('[data-testid="login-button"]')).toHaveAccessibleName();
  });
});