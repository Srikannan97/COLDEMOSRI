import { test, expect, Page } from '@playwright/test';

// Advanced Security Comprehensive Test Suite
// Test Coverage: TC900-TC911 (12 test cases)
// Supporting Feature: Security Systems, Encryption, Privacy Protection

class SecurityTestUtils {
  static async takeScreenshot(page: Page, name: string): Promise<void> {
    await page.screenshot({ path: `test-results/security-${name}-${Date.now()}.png`, fullPage: true });
  }

  static async simulateSecurityThreat(page: Page, threatType: string, data: any): Promise<void> {
    await page.evaluate((args) => {
      window.dispatchEvent(new CustomEvent('security-threat-detected', {
        detail: { type: args.threatType, data: args.data }
      }));
    }, { threatType, data });
  }

  static async testPasswordStrength(password: string): Promise<number> {
    // Mock password strength calculation
    let score = 0;
    if (password.length >= 8) score += 20;
    if (/[A-Z]/.test(password)) score += 20;
    if (/[a-z]/.test(password)) score += 20;
    if (/[0-9]/.test(password)) score += 20;
    if (/[^A-Za-z0-9]/.test(password)) score += 20;
    return score;
  }

  static generateTestCredentials(): any {
    return {
      validPassword: 'SecureP@ssw0rd123!',
      weakPassword: 'password123',
      commonPassword: 'qwerty123',
      strongPassword: 'K9$mP#nQ2@vL8!eR'
    };
  }

  static async mockEncryption(page: Page): Promise<void> {
    await page.evaluate(() => {
      window.mockCrypto = {
        encrypt: (data: string) => `encrypted_${btoa(data)}`,
        decrypt: (data: string) => atob(data.replace('encrypted_', '')),
        hash: (data: string) => `hash_${btoa(data)}`
      };
    });
  }
}

test.describe('Advanced Security - Comprehensive Test Suite', () => {
  test.beforeEach(async ({ page }) => {
    await SecurityTestUtils.mockEncryption(page);
    await page.goto('/');
    await SecurityTestUtils.takeScreenshot(page, 'setup-complete');
  });

  // TC900: Advanced Authentication Security
  test('TC900: Multi-factor authentication and advanced login security', async ({ page }) => {
    await page.goto('/register');
    
    // Test password strength validation during registration
    const credentials = SecurityTestUtils.generateTestCredentials();
    
    // Weak password test
    await page.fill('[data-testid="registration-password"]', credentials.weakPassword);
    await expect(page.locator('[data-testid="password-strength-weak"]')).toBeVisible();
    await expect(page.locator('[data-testid="password-requirements-unmet"]')).toBeVisible();
    
    // Strong password test
    await page.fill('[data-testid="registration-password"]', credentials.strongPassword);
    await expect(page.locator('[data-testid="password-strength-strong"]')).toBeVisible();
    await expect(page.locator('[data-testid="password-requirements-met"]')).toBeVisible();
    
    // Complete registration with strong password
    await page.fill('[data-testid="registration-email"]', 'security-test@example.com');
    await page.fill('[data-testid="registration-confirm-password"]', credentials.strongPassword);
    await page.fill('[data-testid="registration-first-name"]', 'Security');
    await page.fill('[data-testid="registration-last-name"]', 'Tester');
    await page.selectOption('[data-testid="registration-user-type"]', 'individual');
    await page.check('[data-testid="accept-terms"]');
    
    await page.click('[data-testid="submit-registration"]');
    await expect(page.locator('[data-testid="registration-successful"]')).toBeVisible();
    
    // Email verification security
    await expect(page.locator('[data-testid="email-verification-required"]')).toBeVisible();
    
    // Simulate email verification with security token
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('email-verification-received', {
        detail: { 
          email: 'security-test@example.com', 
          token: 'secure_verification_token_123',
          expiry: Date.now() + 3600000 // 1 hour
        }
      }));
    });
    
    await page.goto('/verify-email?token=secure_verification_token_123');
    await expect(page.locator('[data-testid="email-verified-success"]')).toBeVisible();
    
    // Login security testing
    await page.goto('/login');
    
    // Test brute force protection
    for (let i = 0; i < 5; i++) {
      await page.fill('[data-testid="email-input"]', 'security-test@example.com');
      await page.fill('[data-testid="password-input"]', 'wrong-password');
      await page.click('[data-testid="login-button"]');
      await page.waitForTimeout(500);
    }
    
    // Should trigger account lockout
    await expect(page.locator('[data-testid="account-locked-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="lockout-duration"]')).toContainText(/\d+ minutes/);
    
    // Test CAPTCHA requirement after failed attempts
    await expect(page.locator('[data-testid="captcha-required"]')).toBeVisible();
    
    // Simulate CAPTCHA completion
    await page.click('[data-testid="captcha-checkbox"]');
    await page.waitForTimeout(2000);
    await expect(page.locator('[data-testid="captcha-verified"]')).toBeVisible();
    
    // Successful login with correct credentials
    await page.fill('[data-testid="password-input"]', credentials.strongPassword);
    await page.click('[data-testid="login-button"]');
    
    // 2FA setup prompt
    await expect(page.locator('[data-testid="setup-2fa-prompt"]')).toBeVisible();
    await page.click('[data-testid="setup-2fa-now"]');
    
    // TOTP (Time-based One-Time Password) setup
    await page.selectOption('[data-testid="2fa-method"]', 'authenticator-app');
    await page.click('[data-testid="generate-2fa-secret"]');
    
    await expect(page.locator('[data-testid="2fa-qr-code"]')).toBeVisible();
    await expect(page.locator('[data-testid="2fa-secret-key"]')).toBeVisible();
    
    // Verify 2FA setup with test code
    await page.fill('[data-testid="2fa-verification-code"]', '123456');
    await page.click('[data-testid="verify-2fa-setup"]');
    await expect(page.locator('[data-testid="2fa-enabled-success"]')).toBeVisible();
    
    // Backup codes generation
    await expect(page.locator('[data-testid="backup-codes"]')).toBeVisible();
    await page.click('[data-testid="download-backup-codes"]');
    await expect(page.locator('[data-testid="backup-codes-saved"]')).toBeVisible();
    
    // Test 2FA login flow
    await page.click('[data-testid="logout"]');
    await page.goto('/login');
    
    await page.fill('[data-testid="email-input"]', 'security-test@example.com');
    await page.fill('[data-testid="password-input"]', credentials.strongPassword);
    await page.click('[data-testid="login-button"]');
    
    // Should require 2FA
    await expect(page.locator('[data-testid="2fa-required"]')).toBeVisible();
    await page.fill('[data-testid="2fa-code-input"]', '123456');
    await page.click('[data-testid="verify-2fa-code"]');
    
    await page.waitForURL('/dashboard');
    await expect(page.locator('[data-testid="2fa-login-success"]')).toBeVisible();
    
    await SecurityTestUtils.takeScreenshot(page, 'advanced-authentication');
  });

  // TC901: Data Encryption and Privacy Protection
  test('TC901: End-to-end encryption and data privacy measures', async ({ page }) => {
    // Login as authenticated user
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'security-test@example.com');
    await page.fill('[data-testid="password-input"]', SecurityTestUtils.generateTestCredentials().strongPassword);
    await page.click('[data-testid="login-button"]');
    
    // Skip 2FA for this test
    await page.fill('[data-testid="2fa-code-input"]', '123456');
    await page.click('[data-testid="verify-2fa-code"]');
    await page.waitForURL('/dashboard');
    
    // Test message encryption
    await page.goto('/messages');
    await page.click('[data-testid="compose-message"]');
    
    // Send encrypted message
    const sensitiveMessage = "This is a confidential message about my relationship concerns.";
    await page.selectOption('[data-testid="recipient-select"]', 'coach-user');
    await page.fill('[data-testid="message-content"]', sensitiveMessage);
    
    // Verify encryption indicator
    await expect(page.locator('[data-testid="encryption-enabled"]')).toBeVisible();
    await expect(page.locator('[data-testid="end-to-end-encryption-badge"]')).toBeVisible();
    
    await page.click('[data-testid="send-encrypted-message"]');
    await expect(page.locator('[data-testid="message-encrypted-sent"]')).toBeVisible();
    
    // Verify message is stored encrypted
    const encryptedData = await page.evaluate(() => {
      return localStorage.getItem('encrypted_messages');
    });
    
    expect(encryptedData).toContain('encrypted_');
    expect(encryptedData).not.toContain(sensitiveMessage);
    
    // Test profile data encryption
    await page.goto('/profile/edit');
    
    // Enter sensitive profile information
    await page.fill('[data-testid="profile-bio"]', 'I am dealing with some personal relationship challenges.');
    await page.fill('[data-testid="therapy-notes"]', 'History of anxiety in relationships.');
    
    // Verify sensitive data encryption
    await expect(page.locator('[data-testid="sensitive-data-encrypted"]')).toBeVisible();
    
    await page.click('[data-testid="save-profile"]');
    
    // Check that sensitive data is encrypted in storage
    const profileData = await page.evaluate(() => {
      return sessionStorage.getItem('user_profile');
    });
    
    expect(JSON.parse(profileData || '{}')).toHaveProperty('bio_encrypted');
    expect(JSON.parse(profileData || '{}')).toHaveProperty('therapy_notes_encrypted');
    
    // Test file encryption
    await page.goto('/profile/photos');
    
    await page.setInputFiles('[data-testid="photo-upload"]', {
      name: 'personal-photo.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from('mock image data containing personal information')
    });
    
    await page.click('[data-testid="upload-photo"]');
    
    // Verify file encryption
    await expect(page.locator('[data-testid="file-encrypted-upload"]')).toBeVisible();
    await expect(page.locator('[data-testid="encryption-key-generated"]')).toBeVisible();
    
    // Test data anonymization
    await page.goto('/settings/privacy');
    
    await page.check('[data-testid="enable-data-anonymization"]');
    await page.selectOption('[data-testid="anonymization-level"]', 'high');
    
    // Anonymization settings
    await page.check('[data-testid="anonymize-location-data"]');
    await page.check('[data-testid="anonymize-activity-patterns"]');
    await page.check('[data-testid="anonymize-communication-metadata"]');
    
    await page.click('[data-testid="save-privacy-settings"]');
    await expect(page.locator('[data-testid="anonymization-enabled"]')).toBeVisible();
    
    // Test data retention controls
    await page.click('[data-testid="data-retention-settings"]');
    
    await page.selectOption('[data-testid="message-retention"]', '90-days');
    await page.selectOption('[data-testid="activity-log-retention"]', '30-days');
    await page.selectOption('[data-testid="session-data-retention"]', '1-year');
    
    await page.check('[data-testid="auto-delete-expired-data"]');
    
    await page.click('[data-testid="save-retention-settings"]');
    await expect(page.locator('[data-testid="retention-settings-saved"]')).toBeVisible();
    
    // Test secure data deletion
    await page.click('[data-testid="secure-delete-options"]');
    
    await page.click('[data-testid="delete-old-messages"]');
    await page.selectOption('[data-testid="deletion-timeframe"]', 'older-than-6-months');
    await page.check('[data-testid="secure-overwrite"]');
    
    await page.click('[data-testid="confirm-secure-deletion"]');
    await expect(page.locator('[data-testid="secure-deletion-complete"]')).toBeVisible();
    
    await SecurityTestUtils.takeScreenshot(page, 'data-encryption-privacy');
  });

  // TC902: Session Security and Token Management
  test('TC902: Secure session management and token validation', async ({ page }) => {
    // Login to establish session
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'security-test@example.com');
    await page.fill('[data-testid="password-input"]', SecurityTestUtils.generateTestCredentials().strongPassword);
    await page.click('[data-testid="login-button"]');
    await page.fill('[data-testid="2fa-code-input"]', '123456');
    await page.click('[data-testid="verify-2fa-code"]');
    await page.waitForURL('/dashboard');
    
    // Test session token security
    const sessionToken = await page.evaluate(() => {
      return localStorage.getItem('auth_token');
    });
    
    expect(sessionToken).toBeTruthy();
    expect(sessionToken).toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/); // JWT format
    
    // Test session timeout
    await page.goto('/settings/security/session');
    
    await page.selectOption('[data-testid="session-timeout"]', '30-minutes');
    await page.check('[data-testid="auto-lock-on-idle"]');
    await page.fill('[data-testid="idle-timeout"]', '15');
    
    await page.click('[data-testid="save-session-settings"]');
    await expect(page.locator('[data-testid="session-settings-saved"]')).toBeVisible();
    
    // Simulate idle timeout
    await page.evaluate(() => {
      // Mock idle for 16 minutes
      window.dispatchEvent(new CustomEvent('user-idle', {
        detail: { idleTime: 16 * 60 * 1000 }
      }));
    });
    
    await page.waitForTimeout(2000);
    await expect(page.locator('[data-testid="session-locked"]')).toBeVisible();
    
    // Unlock session
    await page.fill('[data-testid="unlock-password"]', SecurityTestUtils.generateTestCredentials().strongPassword);
    await page.click('[data-testid="unlock-session"]');
    await expect(page.locator('[data-testid="session-unlocked"]')).toBeVisible();
    
    // Test concurrent session management
    await page.goto('/settings/security/active-sessions');
    
    await expect(page.locator('[data-testid="active-sessions-list"]')).toBeVisible();
    await expect(page.locator('[data-testid="current-session"]')).toBeVisible();
    
    // Simulate login from another device
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('new-session-detected', {
        detail: {
          sessionId: 'session_456',
          device: 'iPhone 12',
          location: 'San Francisco, CA',
          ipAddress: '192.168.1.100'
        }
      }));
    });
    
    await page.waitForTimeout(1000);
    await expect(page.locator('[data-testid="new-session-alert"]')).toBeVisible();
    
    // View session details
    await page.click('[data-testid="view-new-session-details"]');
    await expect(page.locator('[data-testid="session-device"]')).toContainText('iPhone 12');
    await expect(page.locator('[data-testid="session-location"]')).toContainText('San Francisco');
    
    // Terminate suspicious session
    await page.click('[data-testid="terminate-session-456"]');
    await page.click('[data-testid="confirm-terminate-session"]');
    await expect(page.locator('[data-testid="session-terminated"]')).toBeVisible();
    
    // Test token refresh security
    await page.evaluate(() => {
      // Mock token near expiry
      localStorage.setItem('token_expires_at', (Date.now() + 60000).toString()); // 1 minute
    });
    
    await page.reload();
    await expect(page.locator('[data-testid="token-refresh-initiated"]')).toBeVisible();
    
    // Verify new token is issued
    const newToken = await page.evaluate(() => {
      return localStorage.getItem('auth_token');
    });
    
    expect(newToken).toBeTruthy();
    expect(newToken).not.toBe(sessionToken); // Should be different from original
    
    // Test secure logout
    await page.click('[data-testid="secure-logout"]');
    
    // Should clear all session data
    const clearedData = await page.evaluate(() => {
      return {
        authToken: localStorage.getItem('auth_token'),
        sessionData: sessionStorage.getItem('user_session'),
        userData: localStorage.getItem('user_data')
      };
    });
    
    expect(clearedData.authToken).toBeNull();
    expect(clearedData.sessionData).toBeNull();
    expect(clearedData.userData).toBeNull();
    
    await page.waitForURL('/login');
    await expect(page.locator('[data-testid="logout-complete"]')).toBeVisible();
    
    await SecurityTestUtils.takeScreenshot(page, 'session-security-management');
  });

  // TC903: Input Validation and Injection Prevention
  test('TC903: Comprehensive input validation and injection attack prevention', async ({ page }) => {
    await page.goto('/register');
    
    // SQL Injection prevention tests
    const sqlInjectionAttempts = [
      "'; DROP TABLE users; --",
      "admin' OR '1'='1",
      "' UNION SELECT * FROM passwords --",
      "1; DELETE FROM accounts WHERE 1=1 --"
    ];
    
    for (const injection of sqlInjectionAttempts) {
      await page.fill('[data-testid="registration-email"]', `test${injection}@example.com`);
      await page.fill('[data-testid="registration-first-name"]', `Test${injection}`);
      
      // Should show input validation error
      await expect(page.locator('[data-testid="input-validation-error"]')).toBeVisible();
      
      await page.fill('[data-testid="registration-email"]', ''); // Clear field
      await page.fill('[data-testid="registration-first-name"]', ''); // Clear field
    }
    
    // XSS prevention tests
    const xssAttempts = [
      '<script>alert("XSS")</script>',
      'javascript:alert("XSS")',
      '<img src="x" onerror="alert(\'XSS\')"',
      '<svg onload="alert(\'XSS\')">'
    ];
    
    for (const xss of xssAttempts) {
      await page.fill('[data-testid="registration-first-name"]', xss);
      
      // Should sanitize input
      const inputValue = await page.inputValue('[data-testid="registration-first-name"]');
      expect(inputValue).not.toContain('<script>');
      expect(inputValue).not.toContain('javascript:');
      expect(inputValue).not.toContain('onerror');
      expect(inputValue).not.toContain('onload');
      
      await page.fill('[data-testid="registration-first-name"]', ''); // Clear field
    }
    
    // Complete valid registration for further testing
    await page.fill('[data-testid="registration-email"]', 'validation-test@example.com');
    await page.fill('[data-testid="registration-password"]', SecurityTestUtils.generateTestCredentials().strongPassword);
    await page.fill('[data-testid="registration-confirm-password"]', SecurityTestUtils.generateTestCredentials().strongPassword);
    await page.fill('[data-testid="registration-first-name"]', 'Valid');
    await page.fill('[data-testid="registration-last-name"]', 'User');
    await page.selectOption('[data-testid="registration-user-type"]', 'individual');
    await page.check('[data-testid="accept-terms"]');
    
    await page.click('[data-testid="submit-registration"]');
    await expect(page.locator('[data-testid="registration-successful"]')).toBeVisible();
    
    // Verify email and login
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('email-verification-received', {
        detail: { email: 'validation-test@example.com', verified: true }
      }));
    });
    
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'validation-test@example.com');
    await page.fill('[data-testid="password-input"]', SecurityTestUtils.generateTestCredentials().strongPassword);
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard');
    
    // Test profile input validation
    await page.goto('/profile/edit');
    
    // HTML injection in profile bio
    const htmlInjection = '<iframe src="javascript:alert(\'XSS\')"></iframe>Profile bio with malicious content';
    await page.fill('[data-testid="profile-bio"]', htmlInjection);
    
    // Should sanitize HTML
    await page.click('[data-testid="save-profile"]');
    
    const savedBio = await page.inputValue('[data-testid="profile-bio"]');
    expect(savedBio).not.toContain('<iframe>');
    expect(savedBio).not.toContain('javascript:');
    
    // Test file upload validation
    await page.goto('/profile/photos');
    
    // Attempt to upload malicious file types
    const maliciousFiles = [
      { name: 'malware.exe', mimeType: 'application/x-msdownload', buffer: Buffer.from('malicious executable') },
      { name: 'script.js', mimeType: 'application/javascript', buffer: Buffer.from('alert("XSS")') },
      { name: 'shell.php', mimeType: 'application/x-php', buffer: Buffer.from('<?php system($_GET[\'cmd\']); ?>') }
    ];
    
    for (const file of maliciousFiles) {
      await page.setInputFiles('[data-testid="photo-upload"]', file);
      
      await expect(page.locator('[data-testid="file-type-rejected"]')).toBeVisible();
      await expect(page.locator('[data-testid="security-violation-warning"]')).toBeVisible();
    }
    
    // Test URL validation in profile links
    await page.goto('/profile/social-links');
    
    const maliciousUrls = [
      'javascript:alert("XSS")',
      'data:text/html,<script>alert("XSS")</script>',
      'ftp://malicious-server.com/malware.exe',
      'file:///etc/passwd'
    ];
    
    for (const url of maliciousUrls) {
      await page.fill('[data-testid="website-url"]', url);
      
      await expect(page.locator('[data-testid="invalid-url-format"]')).toBeVisible();
    }
    
    // Test valid URL
    await page.fill('[data-testid="website-url"]', 'https://legitimate-website.com');
    await expect(page.locator('[data-testid="url-validated"]')).toBeVisible();
    
    // Test CSRF protection
    await page.evaluate(() => {
      // Attempt to submit form without CSRF token
      fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bio: 'Updated without CSRF token' })
      }).catch(() => {}); // Ignore errors in test
    });
    
    // Should be blocked
    await expect(page.locator('[data-testid="csrf-protection-active"]')).toBeVisible();
    
    await SecurityTestUtils.takeScreenshot(page, 'input-validation-injection-prevention');
  });

  // TC904: Security Headers and Content Security Policy
  test('TC904: Security headers and Content Security Policy implementation', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Test Content Security Policy
    const cspViolations: any[] = [];
    
    page.on('response', response => {
      const cspHeader = response.headers()['content-security-policy'];
      if (cspHeader) {
        expect(cspHeader).toContain("default-src 'self'");
        expect(cspHeader).toContain("script-src 'self'");
        expect(cspHeader).toContain("style-src 'self' 'unsafe-inline'");
        expect(cspHeader).toContain("img-src 'self' data: https:");
      }
    });
    
    // Attempt CSP violation
    await page.evaluate(() => {
      try {
        // This should be blocked by CSP
        const script = document.createElement('script');
        script.src = 'https://malicious-site.com/malware.js';
        document.head.appendChild(script);
      } catch (error) {
        window.cspViolationDetected = true;
      }
    });
    
    const cspViolated = await page.evaluate(() => window.cspViolationDetected);
    expect(cspViolated).toBe(true);
    
    // Test security headers
    const response = await page.goto('/dashboard');
    const headers = response?.headers();
    
    // Verify essential security headers
    expect(headers?.['x-frame-options']).toBe('DENY');
    expect(headers?.['x-content-type-options']).toBe('nosniff');
    expect(headers?.['x-xss-protection']).toBe('1; mode=block');
    expect(headers?.['strict-transport-security']).toContain('max-age=');
    expect(headers?.['referrer-policy']).toBe('strict-origin-when-cross-origin');
    
    // Test HTTPS enforcement
    await page.goto('/security/https-test');
    await expect(page.locator('[data-testid="https-enforced"]')).toBeVisible();
    
    // Test secure cookie settings
    const cookies = await page.context().cookies();
    
    for (const cookie of cookies) {
      if (cookie.name.includes('session') || cookie.name.includes('auth')) {
        expect(cookie.secure).toBe(true);
        expect(cookie.httpOnly).toBe(true);
        expect(cookie.sameSite).toBe('Strict');
      }
    }
    
    // Test clickjacking protection
    await page.evaluate(() => {
      // Attempt to load the site in an iframe
      const iframe = document.createElement('iframe');
      iframe.src = window.location.origin;
      document.body.appendChild(iframe);
      
      iframe.onload = () => {
        window.iframeLoadBlocked = false;
      };
      
      iframe.onerror = () => {
        window.iframeLoadBlocked = true;
      };
    });
    
    await page.waitForTimeout(2000);
    
    const iframeBlocked = await page.evaluate(() => window.iframeLoadBlocked);
    expect(iframeBlocked).toBe(true);
    
    // Test MIME type sniffing protection
    await page.route('**/api/test-file', (route) => {
      route.fulfill({
        status: 200,
        headers: {
          'Content-Type': 'text/plain',
          'X-Content-Type-Options': 'nosniff'
        },
        body: '<script>alert("This should not execute")</script>'
      });
    });
    
    const fileResponse = await page.request.get('/api/test-file');
    expect(fileResponse.headers()['x-content-type-options']).toBe('nosniff');
    
    await SecurityTestUtils.takeScreenshot(page, 'security-headers-csp');
  });

  // TC905: Vulnerability Scanning and Penetration Testing
  test('TC905: Automated vulnerability scanning and security assessment', async ({ page }) => {
    await page.goto('/admin/security/vulnerability-scan');
    
    // Mock admin login first
    await page.evaluate(() => {
      localStorage.setItem('admin_token', 'mock_admin_token');
      localStorage.setItem('user_role', 'admin');
    });
    
    await page.reload();
    
    // Security dashboard
    await expect(page.locator('[data-testid="security-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="vulnerability-scanner"]')).toBeVisible();
    
    // Run automated vulnerability scan
    await page.click('[data-testid="start-vulnerability-scan"]');
    
    // Configure scan parameters
    await page.check('[data-testid="scan-sql-injection"]');
    await page.check('[data-testid="scan-xss-vulnerabilities"]');
    await page.check('[data-testid="scan-authentication-bypass"]');
    await page.check('[data-testid="scan-session-management"]');
    await page.check('[data-testid="scan-file-upload-vulnerabilities"]');
    
    await page.selectOption('[data-testid="scan-depth"]', 'comprehensive');
    
    await page.click('[data-testid="execute-vulnerability-scan"]');
    await expect(page.locator('[data-testid="scan-in-progress"]')).toBeVisible();
    
    // Mock scan results
    await page.evaluate(() => {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('vulnerability-scan-complete', {
          detail: {
            scanId: 'scan_123456',
            vulnerabilities: [
              { type: 'Medium', description: 'Missing rate limiting on login endpoint', severity: 'Medium', status: 'Open' },
              { type: 'Low', description: 'Information disclosure in error messages', severity: 'Low', status: 'Open' }
            ],
            passed: [
              { test: 'SQL Injection Prevention', status: 'Passed' },
              { test: 'XSS Protection', status: 'Passed' },
              { test: 'CSRF Token Validation', status: 'Passed' }
            ],
            score: 87
          }
        }));
      }, 5000);
    });
    
    await page.waitForSelector('[data-testid="scan-results"]', { timeout: 10000 });
    
    // View scan results
    await expect(page.locator('[data-testid="security-score"]')).toContainText('87');
    await expect(page.locator('[data-testid="vulnerabilities-found"]')).toContainText('2');
    
    // View vulnerability details
    await page.click('[data-testid="view-vulnerability-details"]');
    await expect(page.locator('[data-testid="vulnerability-rate-limiting"]')).toBeVisible();
    await expect(page.locator('[data-testid="vulnerability-severity-medium"]')).toBeVisible();
    
    // Test penetration testing scenarios
    await page.click('[data-testid="penetration-testing"]');
    
    // Authentication bypass test
    await page.click('[data-testid="test-auth-bypass"]');
    
    // Attempt various bypass techniques
    const bypassAttempts = [
      { method: 'Token manipulation', endpoint: '/api/profile', token: 'fake_token' },
      { method: 'Parameter pollution', endpoint: '/api/messages?user_id=1&user_id=2' },
      { method: 'Path traversal', endpoint: '/api/files/../../../etc/passwd' }
    ];
    
    for (const attempt of bypassAttempts) {
      await page.click('[data-testid="execute-bypass-test"]');
      
      await page.evaluate((attackData) => {
        fetch(attackData.endpoint, {
          headers: { 'Authorization': `Bearer ${attackData.token || 'invalid'}` }
        }).catch(() => {});
      }, attempt);
      
      await page.waitForTimeout(1000);
    }
    
    // Should show all attempts were blocked
    await expect(page.locator('[data-testid="bypass-attempts-blocked"]')).toBeVisible();
    await expect(page.locator('[data-testid="auth-security-passed"]')).toBeVisible();
    
    // Test session security
    await page.click('[data-testid="test-session-security"]');
    
    // Session fixation test
    await page.evaluate(() => {
      // Try to fix session ID
      document.cookie = 'session_id=fixed_session_123';
    });
    
    await page.reload();
    
    // Should generate new session ID
    const newSessionId = await page.evaluate(() => {
      return document.cookie.includes('fixed_session_123');
    });
    
    expect(newSessionId).toBe(false);
    
    // Test file upload security
    await page.click('[data-testid="test-file-upload-security"]');
    
    // Upload malicious files
    const maliciousUploads = [
      { name: 'malware.exe.jpg', content: 'MZ\x90\x00' }, // PE header disguised as JPG
      { name: 'shell.php.png', content: '<?php system($_GET["cmd"]); ?>' },
      { name: 'huge-file.jpg', content: 'A'.repeat(100 * 1024 * 1024) } // 100MB file
    ];
    
    for (const upload of maliciousUploads) {
      await page.setInputFiles('[data-testid="security-test-upload"]', {
        name: upload.name,
        mimeType: 'image/jpeg',
        buffer: Buffer.from(upload.content)
      });
      
      await page.click('[data-testid="test-upload"]');
      await expect(page.locator('[data-testid="malicious-upload-blocked"]')).toBeVisible();
    }
    
    // Generate security report
    await page.click('[data-testid="generate-security-report"]');
    await page.selectOption('[data-testid="report-format"]', 'pdf');
    await page.check('[data-testid="include-vulnerability-details"]');
    await page.check('[data-testid="include-remediation-steps"]');
    
    await page.click('[data-testid="create-security-report"]');
    await page.waitForSelector('[data-testid="security-report-ready"]', { timeout: 10000 });
    
    await expect(page.locator('[data-testid="download-security-report"]')).toBeVisible();
    
    await SecurityTestUtils.takeScreenshot(page, 'vulnerability-scanning');
  });

  // TC906: API Security and Rate Limiting
  test('TC906: API endpoint security and rate limiting mechanisms', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Test API authentication
    const apiTests = [
      { endpoint: '/api/profile', method: 'GET', requiresAuth: true },
      { endpoint: '/api/matches', method: 'GET', requiresAuth: true },
      { endpoint: '/api/messages', method: 'POST', requiresAuth: true },
      { endpoint: '/api/public/health', method: 'GET', requiresAuth: false }
    ];
    
    for (const test of apiTests) {
      // Test without authentication
      const unauthResponse = await page.evaluate((apiTest) => {
        return fetch(apiTest.endpoint, { method: apiTest.method })
          .then(r => r.status)
          .catch(() => 401);
      }, test);
      
      if (test.requiresAuth) {
        expect(unauthResponse).toBe(401); // Should be unauthorized
      } else {
        expect(unauthResponse).toBe(200); // Should be accessible
      }
    }
    
    // Login to get valid token
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'validation-test@example.com');
    await page.fill('[data-testid="password-input"]', SecurityTestUtils.generateTestCredentials().strongPassword);
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard');
    
    // Test rate limiting
    await page.goto('/api-security/rate-limiting-test');
    
    // Rapid API requests to trigger rate limiting
    const requestPromises = [];
    for (let i = 0; i < 100; i++) {
      const promise = page.evaluate((requestNum) => {
        return fetch('/api/matches', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('auth_token')}` }
        }).then(r => ({ status: r.status, requestNum }));
      }, i);
      requestPromises.push(promise);
    }
    
    const responses = await Promise.all(requestPromises);
    
    // Should have some rate-limited responses (429)
    const rateLimitedCount = responses.filter(r => r.status === 429).length;
    expect(rateLimitedCount).toBeGreaterThan(0);
    
    // Test rate limiting headers
    const rateLimitResponse = await page.evaluate(() => {
      return fetch('/api/profile', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('auth_token')}` }
      }).then(r => ({
        status: r.status,
        headers: {
          'x-rate-limit-limit': r.headers.get('x-rate-limit-limit'),
          'x-rate-limit-remaining': r.headers.get('x-rate-limit-remaining'),
          'x-rate-limit-reset': r.headers.get('x-rate-limit-reset')
        }
      }));
    });
    
    expect(rateLimitResponse.headers['x-rate-limit-limit']).toBeTruthy();
    expect(rateLimitResponse.headers['x-rate-limit-remaining']).toBeTruthy();
    expect(rateLimitResponse.headers['x-rate-limit-reset']).toBeTruthy();
    
    // Test API input validation
    const invalidPayloads = [
      { type: 'SQL Injection', data: { name: "'; DROP TABLE users; --" } },
      { type: 'XSS', data: { bio: '<script>alert("XSS")</script>' } },
      { type: 'Oversized', data: { bio: 'A'.repeat(10000) } },
      { type: 'Invalid JSON', data: '{ invalid json }' }
    ];
    
    for (const payload of invalidPayloads) {
      const response = await page.evaluate((testPayload) => {
        return fetch('/api/profile', {
          method: 'PUT',
          headers: { 
            'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
            'Content-Type': 'application/json'
          },
          body: typeof testPayload.data === 'string' ? testPayload.data : JSON.stringify(testPayload.data)
        }).then(r => r.status).catch(() => 400);
      }, payload);
      
      expect(response).toBe(400); // Should reject invalid input
    }
    
    // Test API versioning security
    const versionTests = [
      { version: 'v1', endpoint: '/api/v1/profile' },
      { version: 'v2', endpoint: '/api/v2/profile' },
      { version: 'deprecated', endpoint: '/api/deprecated/profile' }
    ];
    
    for (const versionTest of versionTests) {
      const response = await page.evaluate((test) => {
        return fetch(test.endpoint, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('auth_token')}` }
        }).then(r => r.status).catch(() => 404);
      }, versionTest);
      
      if (versionTest.version === 'deprecated') {
        expect(response).toBe(410); // Gone - deprecated API
      } else {
        expect(response).toBeOneOf([200, 404]); // Valid or not found
      }
    }
    
    // Test CORS security
    const corsResponse = await page.evaluate(() => {
      return fetch('/api/profile', {
        method: 'OPTIONS',
        headers: { 'Origin': 'https://malicious-site.com' }
      }).then(r => ({
        status: r.status,
        cors: r.headers.get('Access-Control-Allow-Origin')
      }));
    });
    
    // Should not allow arbitrary origins
    expect(corsResponse.cors).not.toBe('*');
    expect(corsResponse.cors).not.toBe('https://malicious-site.com');
    
    await SecurityTestUtils.takeScreenshot(page, 'api-security-rate-limiting');
  });

  // TC907: Privacy Controls and GDPR Compliance
  test('TC907: Privacy controls and GDPR compliance features', async ({ page }) => {
    // Login as user
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'validation-test@example.com');
    await page.fill('[data-testid="password-input"]', SecurityTestUtils.generateTestCredentials().strongPassword);
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard');
    
    // GDPR compliance dashboard
    await page.goto('/privacy/gdpr-compliance');
    
    // Data processing consent management
    await expect(page.locator('[data-testid="gdpr-compliance-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="consent-management"]')).toBeVisible();
    
    // View current consents
    await page.click('[data-testid="view-current-consents"]');
    
    const consentTypes = [
      'data-processing',
      'marketing-communications',
      'analytics-tracking',
      'third-party-sharing',
      'profiling-matching'
    ];
    
    for (const consent of consentTypes) {
      await expect(page.locator(`[data-testid="consent-${consent}"]`)).toBeVisible();
    }
    
    // Modify consent preferences
    await page.uncheck('[data-testid="consent-marketing-communications"]');
    await page.uncheck('[data-testid="consent-analytics-tracking"]');
    await page.check('[data-testid="consent-data-processing"]'); // Essential
    
    await page.click('[data-testid="update-consent-preferences"]');
    await expect(page.locator('[data-testid="consent-preferences-updated"]')).toBeVisible();
    
    // Right to access (Data Export)
    await page.click('[data-testid="request-data-export"]');
    
    await page.selectOption('[data-testid="export-format"]', 'json');
    await page.check('[data-testid="include-profile-data"]');
    await page.check('[data-testid="include-message-history"]');
    await page.check('[data-testid="include-match-history"]');
    await page.check('[data-testid="include-session-logs"]');
    
    await page.click('[data-testid="generate-data-export"]');
    await page.waitForSelector('[data-testid="export-processing"]', { timeout: 5000 });
    
    // Should complete within reasonable time
    await page.waitForSelector('[data-testid="export-ready"]', { timeout: 30000 });
    await expect(page.locator('[data-testid="download-personal-data"]')).toBeVisible();
    
    // Right to rectification
    await page.click('[data-testid="data-correction-request"]');
    
    await page.selectOption('[data-testid="data-type-to-correct"]', 'profile-information');
    await page.fill('[data-testid="current-incorrect-data"]', 'Wrong birthdate listed');
    await page.fill('[data-testid="correct-data"]', 'Correct birthdate: 1990-05-15');
    await page.fill('[data-testid="correction-reason"]', 'Administrative error during registration');
    
    await page.click('[data-testid="submit-correction-request"]');
    await expect(page.locator('[data-testid="correction-request-submitted"]')).toBeVisible();
    await expect(page.locator('[data-testid="correction-request-id"]')).toContainText(/REQ-\d+/);
    
    // Right to erasure (Right to be forgotten)
    await page.click('[data-testid="data-deletion-request"]');
    
    // Partial deletion options
    await page.check('[data-testid="delete-marketing-data"]');
    await page.check('[data-testid="delete-analytics-data"]');
    await page.uncheck('[data-testid="delete-essential-data"]'); // Cannot delete essential data
    
    await page.selectOption('[data-testid="deletion-reason"]', 'no-longer-using-service');
    await page.fill('[data-testid="deletion-justification"]', 'No longer need the service and want personal data removed');
    
    await page.click('[data-testid="preview-deletion-impact"]');
    await expect(page.locator('[data-testid="deletion-impact-summary"]')).toBeVisible();
    
    await page.click('[data-testid="confirm-partial-deletion"]');
    await expect(page.locator('[data-testid="deletion-request-submitted"]')).toBeVisible();
    
    // Right to data portability
    await page.click('[data-testid="data-portability"]');
    
    await page.selectOption('[data-testid="portability-format"]', 'standard-json');
    await page.selectOption('[data-testid="destination-service"]', 'other-dating-platform');
    
    await page.click('[data-testid="generate-portable-export"]');
    await page.waitForSelector('[data-testid="portable-export-ready"]', { timeout: 15000 });
    
    // Verify portable format is machine-readable
    const exportData = await page.evaluate(() => {
      return window.lastPortableExport;
    });
    
    expect(exportData).toHaveProperty('version');
    expect(exportData).toHaveProperty('export_date');
    expect(exportData).toHaveProperty('user_data');
    
    // Right to object (Opt-out)
    await page.click('[data-testid="objection-rights"]');
    
    // Object to automated profiling
    await page.check('[data-testid="object-to-profiling"]');
    await page.fill('[data-testid="objection-reason"]', 'Do not want automated compatibility scoring based on my data');
    
    // Object to direct marketing
    await page.check('[data-testid="object-to-marketing"]');
    
    await page.click('[data-testid="submit-objections"]');
    await expect(page.locator('[data-testid="objections-processed"]')).toBeVisible();
    
    // Privacy policy compliance
    await page.click('[data-testid="privacy-policy-compliance"]');
    
    await expect(page.locator('[data-testid="privacy-policy-current"]')).toBeVisible();
    await expect(page.locator('[data-testid="policy-version"]')).toContainText(/v\d+\.\d+/);
    await expect(page.locator('[data-testid="last-updated"]')).toBeVisible();
    
    // Cookie management
    await page.click('[data-testid="cookie-preferences"]');
    
    // Essential cookies (cannot be disabled)
    await expect(page.locator('[data-testid="essential-cookies"]')).toBeChecked();
    await expect(page.locator('[data-testid="essential-cookies"]')).toBeDisabled();
    
    // Optional cookies
    await page.uncheck('[data-testid="analytics-cookies"]');
    await page.uncheck('[data-testid="marketing-cookies"]');
    await page.check('[data-testid="functionality-cookies"]');
    
    await page.click('[data-testid="save-cookie-preferences"]');
    await expect(page.locator('[data-testid="cookie-preferences-saved"]')).toBeVisible();
    
    // Data breach notification
    await page.click('[data-testid="security-notifications"]');
    
    await expect(page.locator('[data-testid="breach-notification-settings"]')).toBeVisible();
    await page.check('[data-testid="email-breach-notifications"]');
    await page.check('[data-testid="sms-breach-notifications"]');
    
    await page.click('[data-testid="save-notification-preferences"]');
    
    await SecurityTestUtils.takeScreenshot(page, 'gdpr-privacy-compliance');
  });

  // TC908: Incident Response and Security Monitoring
  test('TC908: Security incident response and monitoring system', async ({ page }) => {
    // Mock security admin access
    await page.evaluate(() => {
      localStorage.setItem('security_admin_token', 'mock_security_admin_token');
      localStorage.setItem('user_role', 'security_admin');
    });
    
    await page.goto('/security/incident-response');
    
    // Security monitoring dashboard
    await expect(page.locator('[data-testid="security-monitoring-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="real-time-security-alerts"]')).toBeVisible();
    
    // Simulate security incidents
    const securityIncidents = [
      {
        type: 'brute_force_attack',
        severity: 'high',
        source: '192.168.1.100',
        target: 'login endpoint',
        attempts: 50
      },
      {
        type: 'suspicious_file_upload',
        severity: 'medium',
        userId: 'user_123',
        filename: 'script.php.jpg',
        detected: 'malicious code'
      },
      {
        type: 'data_exfiltration_attempt',
        severity: 'critical',
        userId: 'user_456',
        dataType: 'user_profiles',
        volume: 'large'
      }
    ];
    
    for (const incident of securityIncidents) {
      await SecurityTestUtils.simulateSecurityThreat(page, incident.type, incident);
      await page.waitForTimeout(1000);
    }
    
    // Verify incidents are detected and displayed
    await expect(page.locator('[data-testid="active-security-incidents"]')).toBeVisible();
    await expect(page.locator('[data-testid="incident-brute-force"]')).toBeVisible();
    await expect(page.locator('[data-testid="incident-suspicious-upload"]')).toBeVisible();
    await expect(page.locator('[data-testid="incident-data-exfiltration"]')).toBeVisible();
    
    // Incident prioritization
    await expect(page.locator('[data-testid="critical-incidents"]')).toBeVisible();
    await expect(page.locator('[data-testid="high-priority-incidents"]')).toBeVisible();
    
    // Respond to critical incident
    await page.click('[data-testid="respond-to-data-exfiltration"]');
    
    // Incident response workflow
    await expect(page.locator('[data-testid="incident-response-workflow"]')).toBeVisible();
    
    // Step 1: Immediate containment
    await page.click('[data-testid="containment-actions"]');
    await page.check('[data-testid="block-user-account"]');
    await page.check('[data-testid="revoke-access-tokens"]');
    await page.check('[data-testid="isolate-affected-systems"]');
    
    await page.click('[data-testid="execute-containment"]');
    await expect(page.locator('[data-testid="containment-successful"]')).toBeVisible();
    
    // Step 2: Investigation
    await page.click('[data-testid="start-investigation"]');
    
    // Collect evidence
    await page.check('[data-testid="collect-access-logs"]');
    await page.check('[data-testid="collect-system-logs"]');
    await page.check('[data-testid="collect-network-traffic"]');
    
    await page.fill('[data-testid="investigation-notes"]', 'User attempted to access multiple user profiles in rapid succession. Possible automated scraping attack.');
    
    await page.click('[data-testid="document-evidence"]');
    await expect(page.locator('[data-testid="evidence-documented"]')).toBeVisible();
    
    // Step 3: Notification
    await page.click('[data-testid="incident-notifications"]');
    
    // Internal notifications
    await page.check('[data-testid="notify-security-team"]');
    await page.check('[data-testid="notify-legal-team"]');
    await page.check('[data-testid="notify-management"]');
    
    // External notifications (if required)
    await page.check('[data-testid="notify-data-protection-authority"]');
    await page.fill('[data-testid="notification-timeframe"]', '72 hours');
    
    // User notification assessment
    await page.selectOption('[data-testid="user-notification-required"]', 'yes');
    await page.fill('[data-testid="affected-users-count"]', '1');
    
    await page.click('[data-testid="send-notifications"]');
    await expect(page.locator('[data-testid="notifications-sent"]')).toBeVisible();
    
    // Step 4: Recovery
    await page.click('[data-testid="recovery-actions"]');
    
    await page.check('[data-testid="restore-from-backup"]');
    await page.check('[data-testid="patch-vulnerabilities"]');
    await page.check('[data-testid="update-security-controls"]');
    
    await page.click('[data-testid="execute-recovery"]');
    await expect(page.locator('[data-testid="recovery-initiated"]')).toBeVisible();
    
    // Step 5: Post-incident review
    await page.click('[data-testid="post-incident-review"]');
    
    await page.fill('[data-testid="incident-summary"]', 'Data exfiltration attempt was successfully contained and prevented');
    await page.fill('[data-testid="root-cause-analysis"]', 'Inadequate rate limiting on profile API endpoints');
    await page.fill('[data-testid="lessons-learned"]', 'Need to implement stricter API rate limits and monitoring');
    
    // Preventive measures
    await page.fill('[data-testid="preventive-measures"]', 'Implement API rate limiting, enhance monitoring, update incident response procedures');
    
    await page.click('[data-testid="complete-incident-response"]');
    await expect(page.locator('[data-testid="incident-closed"]')).toBeVisible();
    
    // Security metrics and reporting
    await page.click('[data-testid="security-metrics"]');
    
    await expect(page.locator('[data-testid="incidents-this-month"]')).toContainText(/\d+/);
    await expect(page.locator('[data-testid="mean-response-time"]')).toContainText(/\d+ minutes/);
    await expect(page.locator('[data-testid="resolution-rate"]')).toContainText(/\d+%/);
    
    // Generate security report
    await page.click('[data-testid="generate-security-report"]');
    await page.selectOption('[data-testid="report-period"]', 'last-30-days');
    await page.check('[data-testid="include-incident-details"]');
    await page.check('[data-testid="include-metrics"]');
    await page.check('[data-testid="include-recommendations"]');
    
    await page.click('[data-testid="create-security-report"]');
    await page.waitForSelector('[data-testid="security-report-ready"]', { timeout: 10000 });
    
    await SecurityTestUtils.takeScreenshot(page, 'incident-response-monitoring');
  });

  // TC909: Compliance Auditing and Reporting
  test('TC909: Security compliance auditing and regulatory reporting', async ({ page }) => {
    // Mock compliance officer access
    await page.evaluate(() => {
      localStorage.setItem('compliance_officer_token', 'mock_compliance_token');
      localStorage.setItem('user_role', 'compliance_officer');
    });
    
    await page.goto('/compliance/audit-dashboard');
    
    // Compliance dashboard
    await expect(page.locator('[data-testid="compliance-audit-dashboard"]')).toBeVisible();
    
    // SOC 2 Compliance
    await page.click('[data-testid="soc2-compliance"]');
    
    await expect(page.locator('[data-testid="soc2-controls"]')).toBeVisible();
    
    // Security controls audit
    const soc2Controls = [
      'access-control-policies',
      'data-encryption-standards',
      'incident-response-procedures',
      'vulnerability-management',
      'security-monitoring'
    ];
    
    for (const control of soc2Controls) {
      await expect(page.locator(`[data-testid="control-${control}"]`)).toBeVisible();
      await expect(page.locator(`[data-testid="control-${control}-status"]`)).toContainText(/compliant|non-compliant/i);
    }
    
    // GDPR Compliance audit
    await page.click('[data-testid="gdpr-compliance-audit"]');
    
    const gdprRequirements = [
      'lawful-basis-processing',
      'consent-management',
      'data-subject-rights',
      'privacy-by-design',
      'data-breach-notification'
    ];
    
    for (const requirement of gdprRequirements) {
      await expect(page.locator(`[data-testid="gdpr-${requirement}"]`)).toBeVisible();
      
      // Check compliance score
      const complianceScore = await page.locator(`[data-testid="gdpr-${requirement}-score"]`).textContent();
      expect(complianceScore).toMatch(/\d+%/);
    }
    
    // HIPAA Compliance (for health-related data)
    await page.click('[data-testid="hipaa-compliance"]');
    
    await expect(page.locator('[data-testid="hipaa-safeguards"]')).toBeVisible();
    
    // Administrative safeguards
    await expect(page.locator('[data-testid="administrative-safeguards"]')).toBeVisible();
    await expect(page.locator('[data-testid="security-officer-assigned"]')).toBeVisible();
    await expect(page.locator('[data-testid="workforce-training"]')).toBeVisible();
    
    // Physical safeguards
    await expect(page.locator('[data-testid="physical-safeguards"]')).toBeVisible();
    await expect(page.locator('[data-testid="facility-access-controls"]')).toBeVisible();
    
    // Technical safeguards
    await expect(page.locator('[data-testid="technical-safeguards"]')).toBeVisible();
    await expect(page.locator('[data-testid="access-control-unique-ids"]')).toBeVisible();
    await expect(page.locator('[data-testid="audit-controls"]')).toBeVisible();
    
    // Generate compliance report
    await page.click('[data-testid="generate-compliance-report"]');
    
    await page.selectOption('[data-testid="compliance-standard"]', 'all-standards');
    await page.selectOption('[data-testid="report-format"]', 'comprehensive-pdf');
    await page.check('[data-testid="include-evidence"]');
    await page.check('[data-testid="include-recommendations"]');
    await page.check('[data-testid="include-remediation-plan"]');
    
    await page.click('[data-testid="generate-report"]');
    await page.waitForSelector('[data-testid="compliance-report-generating"]', { timeout: 5000 });
    await page.waitForSelector('[data-testid="compliance-report-ready"]', { timeout: 30000 });
    
    // Risk assessment
    await page.click('[data-testid="security-risk-assessment"]');
    
    await expect(page.locator('[data-testid="risk-matrix"]')).toBeVisible();
    
    // Risk categories
    const riskCategories = [
      { category: 'data-breach', level: 'high', impact: 'high' },
      { category: 'system-downtime', level: 'medium', impact: 'medium' },
      { category: 'regulatory-penalty', level: 'low', impact: 'high' }
    ];
    
    for (const risk of riskCategories) {
      await expect(page.locator(`[data-testid="risk-${risk.category}"]`)).toBeVisible();
      await expect(page.locator(`[data-testid="risk-${risk.category}-level"]`)).toContainText(risk.level);
    }
    
    // Control effectiveness testing
    await page.click('[data-testid="control-effectiveness-testing"]');
    
    // Test access controls
    await page.click('[data-testid="test-access-controls"]');
    await expect(page.locator('[data-testid="access-control-test-results"]')).toBeVisible();
    
    // Test encryption controls
    await page.click('[data-testid="test-encryption-controls"]');
    await expect(page.locator('[data-testid="encryption-test-results"]')).toBeVisible();
    
    // Audit trail verification
    await page.click('[data-testid="audit-trail-verification"]');
    
    await expect(page.locator('[data-testid="audit-logs"]')).toBeVisible();
    await expect(page.locator('[data-testid="log-integrity-verified"]')).toBeVisible();
    
    // Third-party security assessments
    await page.click('[data-testid="third-party-assessments"]');
    
    await expect(page.locator('[data-testid="vendor-security-ratings"]')).toBeVisible();
    await expect(page.locator('[data-testid="penetration-test-results"]')).toBeVisible();
    
    // Compliance training records
    await page.click('[data-testid="compliance-training"]');
    
    await expect(page.locator('[data-testid="training-completion-rates"]')).toContainText(/\d+%/);
    await expect(page.locator('[data-testid="upcoming-training-sessions"]')).toBeVisible();
    
    await SecurityTestUtils.takeScreenshot(page, 'compliance-auditing-reporting');
  });

  // TC910: Security Awareness and Training
  test('TC910: Security awareness training and phishing simulation', async ({ page }) => {
    // Mock regular user
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'validation-test@example.com');
    await page.fill('[data-testid="password-input"]', SecurityTestUtils.generateTestCredentials().strongPassword);
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard');
    
    // Security awareness center
    await page.goto('/security/awareness-training');
    
    await expect(page.locator('[data-testid="security-awareness-center"]')).toBeVisible();
    
    // Required training modules
    const trainingModules = [
      'password-security',
      'phishing-awareness',
      'data-protection',
      'social-engineering',
      'incident-reporting'
    ];
    
    for (const module of trainingModules) {
      await expect(page.locator(`[data-testid="training-module-${module}"]`)).toBeVisible();
    }
    
    // Complete password security training
    await page.click('[data-testid="start-password-training"]');
    
    await expect(page.locator('[data-testid="password-training-content"]')).toBeVisible();
    
    // Training content sections
    await expect(page.locator('[data-testid="password-best-practices"]')).toBeVisible();
    await expect(page.locator('[data-testid="password-manager-benefits"]')).toBeVisible();
    await expect(page.locator('[data-testid="2fa-importance"]')).toBeVisible();
    
    // Interactive elements
    await page.click('[data-testid="password-strength-demo"]');
    await page.fill('[data-testid="demo-password-input"]', 'password123');
    await expect(page.locator('[data-testid="weak-password-warning"]')).toBeVisible();
    
    await page.fill('[data-testid="demo-password-input"]', 'MyStr0ng&Secure!P@ssw0rd');
    await expect(page.locator('[data-testid="strong-password-approval"]')).toBeVisible();
    
    // Complete module quiz
    await page.click('[data-testid="start-password-quiz"]');
    
    const quizQuestions = [
      { question: 'What makes a password strong?', answer: 'length-complexity-uniqueness' },
      { question: 'How often should you change passwords?', answer: 'when-compromised' },
      { question: 'What is two-factor authentication?', answer: 'additional-security-layer' }
    ];
    
    for (let i = 0; i < quizQuestions.length; i++) {
      await page.click(`[data-testid="quiz-answer-${quizQuestions[i].answer}"]`);
      await page.click('[data-testid="next-question"]');
    }
    
    await page.click('[data-testid="submit-quiz"]');
    await expect(page.locator('[data-testid="quiz-passed"]')).toBeVisible();
    await expect(page.locator('[data-testid="module-completed"]')).toBeVisible();
    
    // Phishing awareness training
    await page.click('[data-testid="start-phishing-training"]');
    
    await expect(page.locator('[data-testid="phishing-examples"]')).toBeVisible();
    
    // Interactive phishing email examples
    const phishingExamples = [
      { type: 'legitimate', expected: 'safe' },
      { type: 'suspicious-sender', expected: 'phishing' },
      { type: 'urgent-action-required', expected: 'phishing' },
      { type: 'legitimate-company', expected: 'safe' }
    ];
    
    for (const example of phishingExamples) {
      await page.click(`[data-testid="email-example-${example.type}"]`);
      await page.click(`[data-testid="classify-as-${example.expected}"]`);
      
      if (example.expected === 'phishing') {
        await expect(page.locator('[data-testid="correct-phishing-identification"]')).toBeVisible();
      } else {
        await expect(page.locator('[data-testid="correct-safe-identification"]')).toBeVisible();
      }
    }
    
    // Phishing simulation
    await page.click('[data-testid="phishing-simulation"]');
    
    // Simulate receiving phishing email
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('phishing-email-received', {
        detail: {
          sender: 'security@heartconnect-urgent.com',
          subject: 'URGENT: Verify your account immediately',
          content: 'Your account will be suspended unless you verify immediately',
          suspicious_elements: ['urgent language', 'suspicious domain', 'immediate action required']
        }
      }));
    });
    
    await expect(page.locator('[data-testid="simulated-phishing-email"]')).toBeVisible();
    
    // Test user response
    await page.click('[data-testid="report-phishing"]');
    await expect(page.locator('[data-testid="phishing-reported-correctly"]')).toBeVisible();
    
    // Security knowledge assessment
    await page.click('[data-testid="comprehensive-security-assessment"]');
    
    const assessmentQuestions = [
      'What should you do if you receive a suspicious email?',
      'How can you verify a website is legitimate?',
      'What information should you never share online?',
      'How do you recognize social engineering attempts?'
    ];
    
    for (let i = 0; i < assessmentQuestions.length; i++) {
      await page.click(`[data-testid="assessment-question-${i}"]`);
      await page.click('[data-testid="correct-answer-option"]');
    }
    
    await page.click('[data-testid="submit-assessment"]');
    await expect(page.locator('[data-testid="security-certification-earned"]')).toBeVisible();
    
    // Security tips and updates
    await page.click('[data-testid="security-tips"]');
    
    await expect(page.locator('[data-testid="monthly-security-tips"]')).toBeVisible();
    await expect(page.locator('[data-testid="threat-intelligence-updates"]')).toBeVisible();
    
    // Subscribe to security alerts
    await page.check('[data-testid="subscribe-security-alerts"]');
    await page.selectOption('[data-testid="alert-frequency"]', 'weekly');
    
    await page.click('[data-testid="save-alert-preferences"]');
    await expect(page.locator('[data-testid="alert-preferences-saved"]')).toBeVisible();
    
    await SecurityTestUtils.takeScreenshot(page, 'security-awareness-training');
  });

  // TC911: Backup and Disaster Recovery Security
  test('TC911: Security measures for backup and disaster recovery', async ({ page }) => {
    // Mock system administrator access
    await page.evaluate(() => {
      localStorage.setItem('sysadmin_token', 'mock_sysadmin_token');
      localStorage.setItem('user_role', 'system_administrator');
    });
    
    await page.goto('/admin/backup-disaster-recovery');
    
    // Backup security configuration
    await expect(page.locator('[data-testid="backup-security-dashboard"]')).toBeVisible();
    
    // Backup encryption settings
    await page.click('[data-testid="backup-encryption-settings"]');
    
    await page.selectOption('[data-testid="encryption-algorithm"]', 'AES-256');
    await page.selectOption('[data-testid="key-management"]', 'hardware-security-module');
    await page.check('[data-testid="encrypt-in-transit"]');
    await page.check('[data-testid="encrypt-at-rest"]');
    
    await page.click('[data-testid="save-encryption-settings"]');
    await expect(page.locator('[data-testid="encryption-settings-saved"]')).toBeVisible();
    
    // Backup access controls
    await page.click('[data-testid="backup-access-controls"]');
    
    // Multi-person authorization for backup access
    await page.check('[data-testid="require-dual-authorization"]');
    await page.fill('[data-testid="primary-authorized-user"]', 'sysadmin1@company.com');
    await page.fill('[data-testid="secondary-authorized-user"]', 'sysadmin2@company.com');
    
    // Time-based access controls
    await page.check('[data-testid="time-restricted-access"]');
    await page.fill('[data-testid="access-window-start"]', '09:00');
    await page.fill('[data-testid="access-window-end"]', '17:00');
    
    await page.click('[data-testid="save-access-controls"]');
    await expect(page.locator('[data-testid="access-controls-saved"]')).toBeVisible();
    
    // Secure backup testing
    await page.click('[data-testid="test-backup-security"]');
    
    // Integrity verification
    await page.click('[data-testid="verify-backup-integrity"]');
    await expect(page.locator('[data-testid="integrity-check-running"]')).toBeVisible();
    
    // Mock integrity check results
    await page.evaluate(() => {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('integrity-check-complete', {
          detail: {
            total_files: 50000,
            verified_files: 50000,
            corrupted_files: 0,
            integrity_score: 100
          }
        }));
      }, 3000);
    });
    
    await page.waitForSelector('[data-testid="integrity-results"]', { timeout: 10000 });
    await expect(page.locator('[data-testid="integrity-score"]')).toContainText('100%');
    
    // Restoration testing
    await page.click('[data-testid="test-restoration-process"]');
    
    // Selective restoration test
    await page.selectOption('[data-testid="restoration-scope"]', 'single-database-table');
    await page.fill('[data-testid="test-restoration-target"]', 'user_profiles_test');
    
    await page.click('[data-testid="start-restoration-test"]');
    await expect(page.locator('[data-testid="restoration-test-running"]')).toBeVisible();
    
    // Verify restoration security
    await page.waitForSelector('[data-testid="restoration-test-complete"]', { timeout: 15000 });
    await expect(page.locator('[data-testid="data-restored-successfully"]')).toBeVisible();
    await expect(page.locator('[data-testid="restoration-logged"]')).toBeVisible();
    
    // Disaster recovery simulation
    await page.click('[data-testid="disaster-recovery-drill"]');
    
    // Simulate major system failure
    await page.selectOption('[data-testid="disaster-scenario"]', 'complete-data-center-failure');
    await page.click('[data-testid="initiate-dr-simulation"]');
    
    await expect(page.locator('[data-testid="dr-procedures-initiated"]')).toBeVisible();
    
    // Recovery time objective (RTO) testing
    const drStartTime = Date.now();
    
    await page.click('[data-testid="activate-backup-systems"]');
    await page.waitForSelector('[data-testid="backup-systems-online"]', { timeout: 30000 });
    
    const drEndTime = Date.now();
    const recoveryTime = drEndTime - drStartTime;
    
    // Verify RTO is met (should be under 30 seconds for simulation)
    expect(recoveryTime).toBeLessThan(30000);
    
    // Recovery point objective (RPO) testing
    await page.click('[data-testid="verify-data-consistency"]');
    await expect(page.locator('[data-testid="data-loss-assessment"]')).toBeVisible();
    await expect(page.locator('[data-testid="rpo-met"]')).toBeVisible();
    
    // Backup retention and lifecycle management
    await page.click('[data-testid="backup-lifecycle-management"]');
    
    // Retention policies
    await page.selectOption('[data-testid="daily-backup-retention"]', '30-days');
    await page.selectOption('[data-testid="weekly-backup-retention"]', '12-weeks');
    await page.selectOption('[data-testid="monthly-backup-retention"]', '12-months');
    await page.selectOption('[data-testid="yearly-backup-retention"]', '7-years');
    
    // Secure deletion of expired backups
    await page.check('[data-testid="secure-deletion-expired-backups"]');
    await page.selectOption('[data-testid="deletion-method"]', 'cryptographic-erasure');
    
    await page.click('[data-testid="save-lifecycle-policies"]');
    await expect(page.locator('[data-testid="lifecycle-policies-saved"]')).toBeVisible();
    
    // Backup monitoring and alerting
    await page.click('[data-testid="backup-monitoring"]');
    
    // Alert configuration
    await page.check('[data-testid="alert-backup-failures"]');
    await page.check('[data-testid="alert-integrity-issues"]');
    await page.check('[data-testid="alert-access-violations"]');
    
    await page.fill('[data-testid="alert-email"]', 'backup-admin@company.com');
    await page.selectOption('[data-testid="alert-severity"]', 'critical');
    
    await page.click('[data-testid="save-monitoring-settings"]');
    await expect(page.locator('[data-testid="monitoring-settings-saved"]')).toBeVisible();
    
    // Security audit trail for backup operations
    await page.click('[data-testid="backup-audit-trail"]');
    
    await expect(page.locator('[data-testid="backup-operation-logs"]')).toBeVisible();
    await expect(page.locator('[data-testid="access-attempt-logs"]')).toBeVisible();
    await expect(page.locator('[data-testid="restoration-logs"]')).toBeVisible();
    
    // Verify audit log integrity
    await page.click('[data-testid="verify-audit-integrity"]');
    await expect(page.locator('[data-testid="audit-logs-verified"]')).toBeVisible();
    
    // Generate disaster recovery report
    await page.click('[data-testid="generate-dr-report"]');
    
    await page.selectOption('[data-testid="report-type"]', 'comprehensive');
    await page.check('[data-testid="include-test-results"]');
    await page.check('[data-testid="include-security-measures"]');
    await page.check('[data-testid="include-compliance-status"]');
    
    await page.click('[data-testid="create-dr-report"]');
    await page.waitForSelector('[data-testid="dr-report-ready"]', { timeout: 10000 });
    
    await expect(page.locator('[data-testid="download-dr-report"]')).toBeVisible();
    
    await SecurityTestUtils.takeScreenshot(page, 'backup-disaster-recovery-security');
  });
});