import { test, expect, Page } from '@playwright/test';

// Advanced User Management Comprehensive Test Suite
// Test Coverage: TC700-TC709 (10 test cases)
// Supporting Feature: User Lifecycle, Account Management, Profile Systems

class UserManagementTestUtils {
  static async takeScreenshot(page: Page, name: string): Promise<void> {
    await page.screenshot({ path: `test-results/user-management-${name}-${Date.now()}.png`, fullPage: true });
  }

  static async simulateEmailVerification(page: Page, email: string): Promise<void> {
    // Mock email verification process
    await page.evaluate((userEmail) => {
      window.dispatchEvent(new CustomEvent('email-verification-received', {
        detail: { email: userEmail, verificationCode: '123456', verified: true }
      }));
    }, email);
  }

  static async simulatePhoneVerification(page: Page, phone: string): Promise<void> {
    // Mock phone verification process
    await page.evaluate((phoneNumber) => {
      window.dispatchEvent(new CustomEvent('phone-verification-received', {
        detail: { phone: phoneNumber, verificationCode: '654321', verified: true }
      }));
    }, phone);
  }

  static async createTestUser(page: Page, userData: any): Promise<void> {
    await page.fill('[data-testid="registration-email"]', userData.email);
    await page.fill('[data-testid="registration-password"]', userData.password);
    await page.fill('[data-testid="registration-confirm-password"]', userData.password);
    await page.fill('[data-testid="registration-first-name"]', userData.firstName);
    await page.fill('[data-testid="registration-last-name"]', userData.lastName);
    await page.selectOption('[data-testid="registration-user-type"]', userData.userType);
  }

  static generateSecurePassword(): string {
    return 'SecureP@ssw0rd123!';
  }
}

test.describe('Advanced User Management - Comprehensive Test Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await UserManagementTestUtils.takeScreenshot(page, 'initial-setup');
  });

  // TC700: Comprehensive User Registration Flow
  test('TC700: Complete user registration with all verification steps', async ({ page }) => {
    await page.goto('/register');
    
    // Test different user type registrations
    const userTypes = [
      { type: 'individual', email: 'individual@test.com', firstName: 'John', lastName: 'Doe' },
      { type: 'couple', email: 'couple@test.com', firstName: 'Jane', lastName: 'Smith' },
      { type: 'coach', email: 'coach@test.com', firstName: 'Dr. Emily', lastName: 'Johnson' }
    ];
    
    for (const userData of userTypes) {
      await page.goto('/register');
      
      // Basic registration information
      await UserManagementTestUtils.createTestUser(page, {
        ...userData,
        password: UserManagementTestUtils.generateSecurePassword()
      });
      
      // Additional fields based on user type
      if (userData.type === 'couple') {
        await page.fill('[data-testid="partner-first-name"]', 'Michael');
        await page.fill('[data-testid="partner-last-name"]', 'Smith');
        await page.fill('[data-testid="partner-email"]', 'michael@test.com');
        await page.selectOption('[data-testid="relationship-status"]', 'married');
        await page.fill('[data-testid="relationship-duration"]', '5');
      }
      
      if (userData.type === 'coach') {
        await page.fill('[data-testid="coach-license-number"]', 'LPC123456');
        await page.selectOption('[data-testid="coach-specialization"]', 'relationship-therapy');
        await page.fill('[data-testid="coach-years-experience"]', '8');
        await page.check('[data-testid="coach-certification-checkbox"]');
      }
      
      // Terms and conditions
      await page.check('[data-testid="accept-terms"]');
      await page.check('[data-testid="accept-privacy-policy"]');
      
      if (userData.type === 'coach') {
        await page.check('[data-testid="accept-professional-standards"]');
      }
      
      await UserManagementTestUtils.takeScreenshot(page, `registration-${userData.type}-form`);
      
      await page.click('[data-testid="submit-registration"]');
      
      // Email verification step
      await expect(page.locator('[data-testid="email-verification-required"]')).toBeVisible();
      await expect(page.locator('[data-testid="verification-email-sent"]')).toContainText(userData.email);
      
      // Simulate email verification
      await UserManagementTestUtils.simulateEmailVerification(page, userData.email);
      await page.click('[data-testid="verify-email-code"]');
      await page.fill('[data-testid="verification-code-input"]', '123456');
      await page.click('[data-testid="confirm-email-verification"]');
      
      await expect(page.locator('[data-testid="email-verified-success"]')).toBeVisible();
      
      // Phone verification for coaches
      if (userData.type === 'coach') {
        await page.fill('[data-testid="coach-phone-number"]', '+15555551234');
        await page.click('[data-testid="send-phone-verification"]');
        
        await UserManagementTestUtils.simulatePhoneVerification(page, '+15555551234');
        await page.fill('[data-testid="phone-verification-code"]', '654321');
        await page.click('[data-testid="verify-phone-number"]');
        
        await expect(page.locator('[data-testid="phone-verified-success"]')).toBeVisible();
      }
      
      // Registration completion
      await expect(page.locator('[data-testid="registration-complete"]')).toBeVisible();
      await expect(page.locator('[data-testid="welcome-message"]')).toContainText(userData.firstName);
      
      // Verify redirect to appropriate dashboard
      if (userData.type === 'individual') {
        await page.waitForURL('/dashboard/individual');
      } else if (userData.type === 'couple') {
        await page.waitForURL('/dashboard/couple');
      } else if (userData.type === 'coach') {
        await page.waitForURL('/dashboard/coach');
      }
      
      await UserManagementTestUtils.takeScreenshot(page, `registration-complete-${userData.type}`);
      
      // Logout for next iteration
      await page.click('[data-testid="user-menu"]');
      await page.click('[data-testid="logout"]');
    }
  });

  // TC701: Advanced Profile Management
  test('TC701: Comprehensive profile editing and management', async ({ page }) => {
    // Login as individual user
    await page.fill('[data-testid="email-input"]', 'individual@test.com');
    await page.fill('[data-testid="password-input"]', UserManagementTestUtils.generateSecurePassword());
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard/individual');
    
    await page.goto('/profile/edit');
    
    // Basic profile information
    await page.fill('[data-testid="profile-bio"]', 'Passionate about personal growth and meaningful connections. Love hiking, reading, and cooking new recipes.');
    await page.fill('[data-testid="profile-tagline"]', 'Adventure seeker with a kind heart');
    await page.selectOption('[data-testid="relationship-status"]', 'single');
    await page.fill('[data-testid="profile-age"]', '29');
    await page.selectOption('[data-testid="profile-gender"]', 'female');
    await page.fill('[data-testid="profile-location"]', 'Seattle, WA');
    
    // Interests and hobbies
    const interests = ['hiking', 'reading', 'cooking', 'photography', 'yoga', 'travel'];
    for (const interest of interests) {
      await page.check(`[data-testid="interest-${interest}"]`);
    }
    
    // Custom interests
    await page.click('[data-testid="add-custom-interest"]');
    await page.fill('[data-testid="custom-interest-input"]', 'Rock climbing');
    await page.click('[data-testid="save-custom-interest"]');
    
    // Lifestyle preferences
    await page.selectOption('[data-testid="lifestyle-activity-level"]', 'very-active');
    await page.selectOption('[data-testid="lifestyle-social-level"]', 'moderately-social');
    await page.selectOption('[data-testid="lifestyle-work-style"]', 'work-life-balance');
    
    // Values and beliefs
    const values = ['honesty', 'growth', 'adventure', 'compassion', 'creativity'];
    for (const value of values) {
      await page.check(`[data-testid="value-${value}"]`);
    }
    
    // Education and career
    await page.selectOption('[data-testid="education-level"]', 'bachelors-degree');
    await page.fill('[data-testid="field-of-study"]', 'Environmental Science');
    await page.fill('[data-testid="current-job-title"]', 'Environmental Consultant');
    await page.fill('[data-testid="company-name"]', 'GreenTech Solutions');
    
    // Relationship preferences
    await page.selectOption('[data-testid="looking-for"]', 'long-term-relationship');
    await page.fill('[data-testid="age-preference-min"]', '26');
    await page.fill('[data-testid="age-preference-max"]', '35');
    await page.fill('[data-testid="distance-preference"]', '50');
    
    await UserManagementTestUtils.takeScreenshot(page, 'profile-editing-complete');
    
    await page.click('[data-testid="save-profile"]');
    await expect(page.locator('[data-testid="profile-saved-success"]')).toBeVisible();
    
    // Test profile completeness indicator
    await expect(page.locator('[data-testid="profile-completeness"]')).toContainText(/\d+%/);
    await expect(page.locator('[data-testid="profile-completeness-score"]')).toBeVisible();
    
    // Test profile preview
    await page.click('[data-testid="preview-profile"]');
    await expect(page.locator('[data-testid="profile-preview-modal"]')).toBeVisible();
    await expect(page.locator('[data-testid="preview-bio"]')).toContainText('Adventure seeker');
    await expect(page.locator('[data-testid="preview-interests"]')).toContainText('hiking');
    
    await UserManagementTestUtils.takeScreenshot(page, 'profile-preview');
    
    // Test profile visibility settings
    await page.click('[data-testid="close-preview"]');
    await page.click('[data-testid="profile-visibility-settings"]');
    
    await page.selectOption('[data-testid="profile-visibility"]', 'discoverable');
    await page.check('[data-testid="show-online-status"]');
    await page.uncheck('[data-testid="show-last-active"]');
    await page.selectOption('[data-testid="photo-visibility"]', 'matches-only');
    
    await page.click('[data-testid="save-visibility-settings"]');
    await expect(page.locator('[data-testid="visibility-settings-saved"]')).toBeVisible();
    
    await UserManagementTestUtils.takeScreenshot(page, 'profile-visibility-configured');
  });

  // TC702: Multi-Account Management (Couple Profiles)
  test('TC702: Manage couple profiles and partner synchronization', async ({ page }) => {
    // Login as couple user
    await page.fill('[data-testid="email-input"]', 'couple@test.com');
    await page.fill('[data-testid="password-input"]', UserManagementTestUtils.generateSecurePassword());
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard/couple');
    
    await page.goto('/profile/couple-management');
    
    // Manage individual profiles within couple account
    await expect(page.locator('[data-testid="partner-1-profile"]')).toBeVisible();
    await expect(page.locator('[data-testid="partner-2-profile"]')).toBeVisible();
    
    // Edit Partner 1 profile
    await page.click('[data-testid="edit-partner-1-profile"]');
    await page.fill('[data-testid="partner-1-name"]', 'Jane Smith');
    await page.fill('[data-testid="partner-1-age"]', '28');
    await page.selectOption('[data-testid="partner-1-gender"]', 'female');
    await page.fill('[data-testid="partner-1-bio"]', 'Creative professional who loves art and design.');
    
    // Partner 1 interests
    await page.check('[data-testid="partner-1-interest-art"]');
    await page.check('[data-testid="partner-1-interest-design"]');
    await page.check('[data-testid="partner-1-interest-music"]');
    
    await page.click('[data-testid="save-partner-1-profile"]');
    await expect(page.locator('[data-testid="partner-1-profile-saved"]')).toBeVisible();
    
    // Edit Partner 2 profile
    await page.click('[data-testid="edit-partner-2-profile"]');
    await page.fill('[data-testid="partner-2-name"]', 'Michael Smith');
    await page.fill('[data-testid="partner-2-age"]', '30');
    await page.selectOption('[data-testid="partner-2-gender"]', 'male');
    await page.fill('[data-testid="partner-2-bio"]', 'Tech entrepreneur passionate about innovation and travel.');
    
    // Partner 2 interests
    await page.check('[data-testid="partner-2-interest-technology"]');
    await page.check('[data-testid="partner-2-interest-travel"]');
    await page.check('[data-testid="partner-2-interest-entrepreneurship"]');
    
    await page.click('[data-testid="save-partner-2-profile"]');
    await expect(page.locator('[data-testid="partner-2-profile-saved"]')).toBeVisible();
    
    // Manage couple relationship information
    await page.click('[data-testid="edit-relationship-info"]');
    await page.selectOption('[data-testid="relationship-status"]', 'married');
    await page.fill('[data-testid="relationship-start-date"]', '2019-06-15');
    await page.selectOption('[data-testid="marriage-status"]', 'married');
    await page.fill('[data-testid="marriage-date"]', '2021-08-20');
    
    // Shared interests and goals
    await page.check('[data-testid="shared-goal-family"]');
    await page.check('[data-testid="shared-goal-travel"]');
    await page.check('[data-testid="shared-goal-homeownership"]');
    
    await page.fill('[data-testid="relationship-goals"]', 'Continue growing together, start a family, and build a life full of adventure and love.');
    
    await page.click('[data-testid="save-relationship-info"]');
    await expect(page.locator('[data-testid="relationship-info-saved"]')).toBeVisible();
    
    // Test couple profile synchronization
    await page.click('[data-testid="sync-profiles"]');
    await expect(page.locator('[data-testid="profile-sync-initiated"]')).toBeVisible();
    
    // Partner invitation management
    await page.click('[data-testid="partner-access-management"]');
    
    // Send partner access invitation
    await page.click('[data-testid="send-partner-invitation"]');
    await page.fill('[data-testid="partner-email"]', 'michael@test.com');
    await page.selectOption('[data-testid="access-level"]', 'full-access');
    await page.check('[data-testid="allow-profile-editing"]');
    await page.check('[data-testid="allow-communication-access"]');
    
    await page.click('[data-testid="send-invitation"]');
    await expect(page.locator('[data-testid="invitation-sent"]')).toBeVisible();
    
    // Manage privacy settings for couple profile
    await page.click('[data-testid="couple-privacy-settings"]');
    await page.selectOption('[data-testid="couple-profile-visibility"]', 'couples-only');
    await page.check('[data-testid="show-individual-profiles"]');
    await page.selectOption('[data-testid="communication-preferences"]', 'both-can-communicate');
    
    await page.click('[data-testid="save-couple-privacy"]');
    await expect(page.locator('[data-testid="couple-privacy-saved"]')).toBeVisible();
    
    await UserManagementTestUtils.takeScreenshot(page, 'couple-profile-management');
  });

  // TC703: Account Security and Authentication
  test('TC703: Comprehensive account security management', async ({ page }) => {
    // Login as individual user
    await page.fill('[data-testid="email-input"]', 'individual@test.com');
    await page.fill('[data-testid="password-input"]', UserManagementTestUtils.generateSecurePassword());
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard/individual');
    
    await page.goto('/account/security');
    
    // Password management
    await page.click('[data-testid="change-password"]');
    await page.fill('[data-testid="current-password"]', UserManagementTestUtils.generateSecurePassword());
    await page.fill('[data-testid="new-password"]', 'NewSecureP@ssw0rd456!');
    await page.fill('[data-testid="confirm-new-password"]', 'NewSecureP@ssw0rd456!');
    
    // Test password strength indicator
    await expect(page.locator('[data-testid="password-strength"]')).toContainText('Strong');
    await expect(page.locator('[data-testid="password-requirements-met"]')).toBeVisible();
    
    await page.click('[data-testid="update-password"]');
    await expect(page.locator('[data-testid="password-updated-success"]')).toBeVisible();
    
    // Two-Factor Authentication setup
    await page.click('[data-testid="setup-2fa"]');
    await page.selectOption('[data-testid="2fa-method"]', 'authenticator-app');
    
    await page.click('[data-testid="generate-2fa-qr"]');
    await expect(page.locator('[data-testid="2fa-qr-code"]')).toBeVisible();
    await expect(page.locator('[data-testid="2fa-secret-key"]')).toBeVisible();
    
    // Verify 2FA setup
    await page.fill('[data-testid="2fa-verification-code"]', '123456');
    await page.click('[data-testid="verify-2fa-setup"]');
    await expect(page.locator('[data-testid="2fa-enabled-success"]')).toBeVisible();
    
    // Download recovery codes
    await page.click('[data-testid="download-recovery-codes"]');
    await expect(page.locator('[data-testid="recovery-codes-downloaded"]')).toBeVisible();
    
    // Test backup 2FA methods
    await page.click('[data-testid="add-backup-2fa"]');
    await page.selectOption('[data-testid="backup-2fa-method"]', 'sms');
    await page.fill('[data-testid="backup-phone-number"]', '+15555551234');
    await page.click('[data-testid="verify-backup-phone"]');
    
    await UserManagementTestUtils.simulatePhoneVerification(page, '+15555551234');
    await page.fill('[data-testid="phone-verification-code"]', '654321');
    await page.click('[data-testid="confirm-backup-2fa"]');
    await expect(page.locator('[data-testid="backup-2fa-configured"]')).toBeVisible();
    
    // Security questions setup
    await page.click('[data-testid="setup-security-questions"]');
    
    const securityQuestions = [
      { question: 'What was the name of your first pet?', answer: 'Buddy' },
      { question: 'What city were you born in?', answer: 'Portland' },
      { question: 'What was your childhood nickname?', answer: 'Sunshine' }
    ];
    
    for (let i = 0; i < securityQuestions.length; i++) {
      await page.selectOption(`[data-testid="security-question-${i + 1}"]`, securityQuestions[i].question);
      await page.fill(`[data-testid="security-answer-${i + 1}"]`, securityQuestions[i].answer);
    }
    
    await page.click('[data-testid="save-security-questions"]');
    await expect(page.locator('[data-testid="security-questions-saved"]')).toBeVisible();
    
    // Login history and activity monitoring
    await page.click('[data-testid="view-login-history"]');
    await expect(page.locator('[data-testid="login-activity-log"]')).toBeVisible();
    await expect(page.locator('[data-testid="recent-login-entries"]')).toBeVisible();
    
    // Active sessions management
    await page.click('[data-testid="manage-active-sessions"]');
    await expect(page.locator('[data-testid="active-sessions-list"]')).toBeVisible();
    
    // Terminate other sessions
    await page.click('[data-testid="terminate-other-sessions"]');
    await page.click('[data-testid="confirm-terminate-sessions"]');
    await expect(page.locator('[data-testid="other-sessions-terminated"]')).toBeVisible();
    
    // Account recovery setup
    await page.click('[data-testid="setup-account-recovery"]');
    await page.fill('[data-testid="recovery-email"]', 'recovery@example.com');
    await page.fill('[data-testid="trusted-contact-name"]', 'Emergency Contact');
    await page.fill('[data-testid="trusted-contact-email"]', 'trusted@example.com');
    
    await page.click('[data-testid="save-recovery-options"]');
    await expect(page.locator('[data-testid="recovery-options-saved"]')).toBeVisible();
    
    await UserManagementTestUtils.takeScreenshot(page, 'security-management-complete');
  });

  // TC704: Account Privacy and Data Management
  test('TC704: Comprehensive privacy settings and data control', async ({ page }) => {
    // Login as individual user
    await page.fill('[data-testid="email-input"]', 'individual@test.com');
    await page.fill('[data-testid="password-input"]', 'NewSecureP@ssw0rd456!');
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard/individual');
    
    await page.goto('/account/privacy');
    
    // Profile privacy settings
    await page.click('[data-testid="profile-privacy-settings"]');
    
    // Visibility controls
    await page.selectOption('[data-testid="profile-visibility"]', 'discoverable');
    await page.selectOption('[data-testid="search-visibility"]', 'members-only');
    await page.check('[data-testid="hide-from-search-engines"]');
    
    // Information sharing controls
    await page.selectOption('[data-testid="age-visibility"]', 'age-range-only');
    await page.selectOption('[data-testid="location-sharing"]', 'city-only');
    await page.uncheck('[data-testid="show-last-active"]');
    await page.check('[data-testid="show-online-status"]');
    
    // Photo privacy
    await page.selectOption('[data-testid="photo-visibility"]', 'matches-only');
    await page.check('[data-testid="watermark-photos"]');
    await page.uncheck('[data-testid="allow-photo-downloads"]');
    
    await page.click('[data-testid="save-profile-privacy"]');
    await expect(page.locator('[data-testid="profile-privacy-saved"]')).toBeVisible();
    
    // Communication privacy settings
    await page.click('[data-testid="communication-privacy"]');
    
    // Message controls
    await page.selectOption('[data-testid="who-can-message"]', 'matches-only');
    await page.check('[data-testid="require-mutual-match"]');
    await page.check('[data-testid="filter-inappropriate-messages"]');
    
    // Contact information sharing
    await page.selectOption('[data-testid="phone-sharing"]', 'after-meeting');
    await page.selectOption('[data-testid="email-sharing"]', 'never');
    await page.selectOption('[data-testid="social-media-sharing"]', 'manual-approval');
    
    await page.click('[data-testid="save-communication-privacy"]');
    await expect(page.locator('[data-testid="communication-privacy-saved"]')).toBeVisible();
    
    // Data usage and sharing preferences
    await page.click('[data-testid="data-usage-preferences"]');
    
    // Analytics and tracking
    await page.uncheck('[data-testid="allow-analytics-tracking"]');
    await page.uncheck('[data-testid="allow-marketing-cookies"]');
    await page.check('[data-testid="essential-cookies-only"]');
    
    // Data sharing with partners
    await page.uncheck('[data-testid="share-with-marketing-partners"]');
    await page.uncheck('[data-testid="share-with-research-partners"]');
    await page.check('[data-testid="anonymized-research-only"]');
    
    // Personalization preferences
    await page.check('[data-testid="personalized-recommendations"]');
    await page.check('[data-testid="improve-matching-algorithm"]');
    await page.uncheck('[data-testid="cross-platform-tracking"]');
    
    await page.click('[data-testid="save-data-preferences"]');
    await expect(page.locator('[data-testid="data-preferences-saved"]')).toBeVisible();
    
    // Blocking and reporting controls
    await page.click('[data-testid="blocking-reporting-controls"]');
    
    // View blocked users
    await page.click('[data-testid="manage-blocked-users"]');
    await expect(page.locator('[data-testid="blocked-users-list"]')).toBeVisible();
    
    // Add user to block list
    await page.click('[data-testid="block-new-user"]');
    await page.fill('[data-testid="block-user-identifier"]', 'unwanted@example.com');
    await page.selectOption('[data-testid="block-reason"]', 'harassment');
    await page.click('[data-testid="confirm-block-user"]');
    await expect(page.locator('[data-testid="user-blocked-successfully"]')).toBeVisible();
    
    // Privacy dashboard and data summary
    await page.click('[data-testid="privacy-dashboard"]');
    await expect(page.locator('[data-testid="data-collection-summary"]')).toBeVisible();
    await expect(page.locator('[data-testid="sharing-permissions-overview"]')).toBeVisible();
    await expect(page.locator('[data-testid="privacy-score"]')).toContainText(/\d+/);
    
    // Data export (GDPR compliance)
    await page.click('[data-testid="export-my-data"]');
    await page.selectOption('[data-testid="export-format"]', 'json');
    await page.check('[data-testid="include-profile-data"]');
    await page.check('[data-testid="include-message-history"]');
    await page.check('[data-testid="include-match-history"]');
    await page.uncheck('[data-testid="include-deleted-data"]');
    
    await page.click('[data-testid="request-data-export"]');
    await expect(page.locator('[data-testid="data-export-requested"]')).toBeVisible();
    
    // Account deletion options
    await page.click('[data-testid="account-deletion-options"]');
    
    // Temporary deactivation
    await page.click('[data-testid="deactivate-account"]');
    await page.selectOption('[data-testid="deactivation-period"]', '30-days');
    await page.check('[data-testid="hide-profile-during-deactivation"]');
    await page.fill('[data-testid="deactivation-reason"]', 'Taking a break from dating');
    
    await page.click('[data-testid="confirm-deactivation"]');
    await expect(page.locator('[data-testid="account-deactivated"]')).toBeVisible();
    
    await UserManagementTestUtils.takeScreenshot(page, 'privacy-data-management');
  });

  // TC705: User Role and Permission Management
  test('TC705: Manage user roles and access permissions', async ({ page }) => {
    // Login as coach user (has additional role management features)
    await page.fill('[data-testid="email-input"]', 'coach@test.com');
    await page.fill('[data-testid="password-input"]', UserManagementTestUtils.generateSecurePassword());
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard/coach');
    
    await page.goto('/account/role-management');
    
    // View current role and permissions
    await expect(page.locator('[data-testid="current-role"]')).toContainText('Professional Coach');
    await expect(page.locator('[data-testid="role-permissions"]')).toBeVisible();
    
    // Coach-specific permissions
    await expect(page.locator('[data-testid="permission-schedule-sessions"]')).toBeVisible();
    await expect(page.locator('[data-testid="permission-access-client-profiles"]')).toBeVisible();
    await expect(page.locator('[data-testid="permission-crisis-intervention"]')).toBeVisible();
    
    // Request additional permissions
    await page.click('[data-testid="request-additional-permissions"]');
    await page.check('[data-testid="request-group-session-management"]');
    await page.check('[data-testid="request-advanced-analytics"]');
    await page.fill('[data-testid="permission-request-justification"]', 'Need group session capabilities to expand coaching services and better track client progress.');
    
    await page.click('[data-testid="submit-permission-request"]');
    await expect(page.locator('[data-testid="permission-request-submitted"]')).toBeVisible();
    
    // Manage coach verification status
    await page.click('[data-testid="verification-management"]');
    await expect(page.locator('[data-testid="current-verification-status"]')).toBeVisible();
    
    // Upload additional verification documents
    await page.click('[data-testid="upload-verification-documents"]');
    
    // Upload professional license
    await page.setInputFiles('[data-testid="license-document-upload"]', {
      name: 'professional-license.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Mock professional license document content')
    });
    
    // Upload continuing education certificates
    await page.setInputFiles('[data-testid="education-certificates-upload"]', {
      name: 'continuing-education.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Mock continuing education certificates')
    });
    
    // Upload liability insurance
    await page.setInputFiles('[data-testid="insurance-document-upload"]', {
      name: 'liability-insurance.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Mock liability insurance document')
    });
    
    await page.click('[data-testid="submit-verification-documents"]');
    await expect(page.locator('[data-testid="documents-submitted-for-review"]')).toBeVisible();
    
    // Manage client access permissions
    await page.click('[data-testid="client-access-management"]');
    
    // Set default client access levels
    await page.selectOption('[data-testid="default-client-access"]', 'session-notes-and-progress');
    await page.check('[data-testid="allow-homework-assignment"]');
    await page.check('[data-testid="allow-resource-sharing"]');
    await page.uncheck('[data-testid="allow-direct-booking"]');
    
    // Individual client permissions
    await page.click('[data-testid="manage-individual-client-permissions"]');
    
    // Example client permission management
    await page.click('[data-testid="client-permission-john-doe"]');
    await page.selectOption('[data-testid="john-doe-access-level"]', 'full-access');
    await page.check('[data-testid="john-doe-emergency-contact"]');
    await page.click('[data-testid="save-john-doe-permissions"]');
    
    await page.click('[data-testid="save-client-access-settings"]');
    await expect(page.locator('[data-testid="client-access-settings-saved"]')).toBeVisible();
    
    // Professional boundaries and ethics settings
    await page.click('[data-testid="professional-boundaries"]');
    
    // Communication boundaries
    await page.selectOption('[data-testid="communication-hours"]', 'business-hours-only');
    await page.check('[data-testid="require-appointment-for-communication"]');
    await page.fill('[data-testid="emergency-contact-protocol"]', 'In case of emergency, clients should contact crisis hotline or emergency services first, then notify coach if appropriate.');
    
    // Session boundaries
    await page.selectOption('[data-testid="session-cancellation-policy"]', '24-hour-notice');
    await page.selectOption('[data-testid="missed-session-policy"]', 'charge-full-fee');
    await page.check('[data-testid="require-professional-development"]');
    
    await page.click('[data-testid="save-professional-boundaries"]');
    await expect(page.locator('[data-testid="professional-boundaries-saved"]')).toBeVisible();
    
    await UserManagementTestUtils.takeScreenshot(page, 'role-permission-management');
  });

  // TC706: Account Activity Monitoring and Audit
  test('TC706: Monitor account activity and maintain audit logs', async ({ page }) => {
    // Login as individual user
    await page.fill('[data-testid="email-input"]', 'individual@test.com');
    await page.fill('[data-testid="password-input"]', 'NewSecureP@ssw0rd456!');
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard/individual');
    
    await page.goto('/account/activity-monitoring');
    
    // Account activity dashboard
    await expect(page.locator('[data-testid="activity-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="login-activity-summary"]')).toBeVisible();
    await expect(page.locator('[data-testid="profile-changes-summary"]')).toBeVisible();
    await expect(page.locator('[data-testid="communication-activity-summary"]')).toBeVisible();
    
    // Recent activity log
    await page.click('[data-testid="view-recent-activity"]');
    await expect(page.locator('[data-testid="activity-log"]')).toBeVisible();
    await expect(page.locator('[data-testid="activity-entries"]')).toBeVisible();
    
    // Filter activity by type
    await page.selectOption('[data-testid="activity-filter"]', 'login-attempts');
    await page.click('[data-testid="apply-activity-filter"]');
    await expect(page.locator('[data-testid="filtered-activity"]')).toBeVisible();
    
    // Login history details
    await page.click('[data-testid="detailed-login-history"]');
    await expect(page.locator('[data-testid="login-history-table"]')).toBeVisible();
    await expect(page.locator('[data-testid="login-ip-addresses"]')).toBeVisible();
    await expect(page.locator('[data-testid="login-devices"]')).toBeVisible();
    await expect(page.locator('[data-testid="login-locations"]')).toBeVisible();
    
    // Security alerts and notifications
    await page.click('[data-testid="security-alerts"]');
    await expect(page.locator('[data-testid="security-alerts-list"]')).toBeVisible();
    
    // Configure security monitoring
    await page.click('[data-testid="configure-security-monitoring"]');
    
    // Alert preferences
    await page.check('[data-testid="alert-unknown-device"]');
    await page.check('[data-testid="alert-unusual-location"]');
    await page.check('[data-testid="alert-failed-login-attempts"]');
    await page.check('[data-testid="alert-password-changes"]');
    
    // Notification methods
    await page.check('[data-testid="email-notifications"]');
    await page.check('[data-testid="sms-notifications"]');
    await page.uncheck('[data-testid="push-notifications"]');
    
    await page.click('[data-testid="save-monitoring-preferences"]');
    await expect(page.locator('[data-testid="monitoring-preferences-saved"]')).toBeVisible();
    
    // Data access audit trail
    await page.click('[data-testid="data-access-audit"]');
    await expect(page.locator('[data-testid="data-access-log"]')).toBeVisible();
    await expect(page.locator('[data-testid="profile-views"]')).toBeVisible();
    await expect(page.locator('[data-testid="message-access"]')).toBeVisible();
    await expect(page.locator('[data-testid="match-data-access"]')).toBeVisible();
    
    // Export activity logs
    await page.click('[data-testid="export-activity-logs"]');
    await page.selectOption('[data-testid="export-time-range"]', 'last-90-days');
    await page.selectOption('[data-testid="export-format"]', 'csv');
    await page.check('[data-testid="include-login-history"]');
    await page.check('[data-testid="include-profile-changes"]');
    await page.check('[data-testid="include-security-events"]');
    
    await page.click('[data-testid="generate-activity-export"]');
    await expect(page.locator('[data-testid="activity-export-generated"]')).toBeVisible();
    
    // Account health score
    await page.click('[data-testid="account-health-score"]');
    await expect(page.locator('[data-testid="health-score-value"]')).toContainText(/\d+/);
    await expect(page.locator('[data-testid="health-score-factors"]')).toBeVisible();
    await expect(page.locator('[data-testid="improvement-recommendations"]')).toBeVisible();
    
    await UserManagementTestUtils.takeScreenshot(page, 'activity-monitoring-complete');
  });

  // TC707: User Support and Help System
  test('TC707: Comprehensive user support and help functionality', async ({ page }) => {
    // Login as individual user
    await page.fill('[data-testid="email-input"]', 'individual@test.com');
    await page.fill('[data-testid="password-input"]', 'NewSecureP@ssw0rd456!');
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard/individual');
    
    // Access help system from main navigation
    await page.click('[data-testid="help-support-menu"]');
    await expect(page.locator('[data-testid="help-menu-options"]')).toBeVisible();
    
    // Visit help center
    await page.click('[data-testid="visit-help-center"]');
    await page.waitForURL('/support/help-center');
    
    // Help center navigation
    await expect(page.locator('[data-testid="help-categories"]')).toBeVisible();
    await expect(page.locator('[data-testid="popular-articles"]')).toBeVisible();
    await expect(page.locator('[data-testid="help-search"]')).toBeVisible();
    
    // Search help articles
    await page.fill('[data-testid="help-search-input"]', 'profile visibility');
    await page.click('[data-testid="search-help"]');
    await expect(page.locator('[data-testid="help-search-results"]')).toBeVisible();
    await expect(page.locator('[data-testid="search-results-count"]')).toContainText(/\d+ results/);
    
    // View help article
    await page.click('[data-testid="first-help-article"]');
    await expect(page.locator('[data-testid="article-content"]')).toBeVisible();
    await expect(page.locator('[data-testid="article-helpful-rating"]')).toBeVisible();
    
    // Rate article helpfulness
    await page.click('[data-testid="rate-article-helpful"]');
    await expect(page.locator('[data-testid="rating-submitted"]')).toBeVisible();
    
    // Contact support ticket system
    await page.goto('/support/contact');
    
    // Create support ticket
    await page.click('[data-testid="create-support-ticket"]');
    await page.selectOption('[data-testid="ticket-category"]', 'technical-issue');
    await page.selectOption('[data-testid="ticket-priority"]', 'medium');
    await page.fill('[data-testid="ticket-subject"]', 'Unable to update profile photo');
    await page.fill('[data-testid="ticket-description"]', 'When I try to upload a new profile photo, I get an error message saying the file is too large, even though it\'s under the size limit.');
    
    // Attach screenshot
    await page.setInputFiles('[data-testid="ticket-attachment"]', {
      name: 'error-screenshot.png',
      mimeType: 'image/png',
      buffer: Buffer.from('Mock screenshot of error message')
    });
    
    await page.click('[data-testid="submit-support-ticket"]');
    await expect(page.locator('[data-testid="ticket-submitted"]')).toBeVisible();
    await expect(page.locator('[data-testid="ticket-number"]')).toContainText(/TICKET-\d+/);
    
    // View support ticket history
    await page.click('[data-testid="my-support-tickets"]');
    await expect(page.locator('[data-testid="ticket-history"]')).toBeVisible();
    await expect(page.locator('[data-testid="active-tickets"]')).toBeVisible();
    await expect(page.locator('[data-testid="resolved-tickets"]')).toBeVisible();
    
    // Live chat support
    await page.click('[data-testid="start-live-chat"]');
    await expect(page.locator('[data-testid="chat-widget"]')).toBeVisible();
    
    // Send chat message
    await page.fill('[data-testid="chat-message-input"]', 'Hi, I need help with my profile settings');
    await page.click('[data-testid="send-chat-message"]');
    
    // Simulate chat response
    await page.evaluate(() => {
      setTimeout(() => {
        const chatResponse = {
          message: 'Hello! I\'d be happy to help you with your profile settings. What specific issue are you experiencing?',
          timestamp: Date.now(),
          agent: 'Support Agent Sarah'
        };
        
        window.dispatchEvent(new CustomEvent('chat-response-received', {
          detail: chatResponse
        }));
      }, 2000);
    });
    
    await page.waitForSelector('[data-testid="chat-response"]', { timeout: 5000 });
    await expect(page.locator('[data-testid="chat-response"]')).toContainText('Support Agent Sarah');
    
    // FAQ system
    await page.goto('/support/faq');
    await expect(page.locator('[data-testid="faq-categories"]')).toBeVisible();
    
    // Expand FAQ category
    await page.click('[data-testid="faq-category-account-management"]');
    await expect(page.locator('[data-testid="account-management-faqs"]')).toBeVisible();
    
    // View specific FAQ
    await page.click('[data-testid="faq-how-to-delete-account"]');
    await expect(page.locator('[data-testid="faq-answer"]')).toBeVisible();
    
    // Community support forum
    await page.goto('/support/community');
    await expect(page.locator('[data-testid="community-forum"]')).toBeVisible();
    await expect(page.locator('[data-testid="recent-discussions"]')).toBeVisible();
    
    // Create community post
    await page.click('[data-testid="create-community-post"]');
    await page.fill('[data-testid="post-title"]', 'Tips for writing a good profile bio?');
    await page.fill('[data-testid="post-content"]', 'I\'m having trouble writing an engaging bio for my profile. Any suggestions?');
    await page.selectOption('[data-testid="post-category"]', 'profile-tips');
    
    await page.click('[data-testid="publish-community-post"]');
    await expect(page.locator('[data-testid="community-post-published"]')).toBeVisible();
    
    await UserManagementTestUtils.takeScreenshot(page, 'user-support-system');
  });

  // TC708: Account Migration and Data Transfer
  test('TC708: Account migration and data transfer functionality', async ({ page }) => {
    // Login as individual user
    await page.fill('[data-testid="email-input"]', 'individual@test.com');
    await page.fill('[data-testid="password-input"]', 'NewSecureP@ssw0rd456!');
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard/individual');
    
    await page.goto('/account/migration');
    
    // Account type migration options
    await expect(page.locator('[data-testid="migration-options"]')).toBeVisible();
    
    // Migrate from individual to couple account
    await page.click('[data-testid="migrate-to-couple-account"]');
    
    // Partner information for migration
    await page.fill('[data-testid="partner-first-name"]', 'Alex');
    await page.fill('[data-testid="partner-last-name"]', 'Johnson');
    await page.fill('[data-testid="partner-email"]', 'alex.johnson@example.com');
    await page.selectOption('[data-testid="partner-gender"]', 'non-binary');
    await page.fill('[data-testid="partner-age"]', '27');
    
    // Relationship information
    await page.selectOption('[data-testid="relationship-status"]', 'engaged');
    await page.fill('[data-testid="relationship-start-date"]', '2022-03-15');
    await page.fill('[data-testid="engagement-date"]', '2024-01-20');
    
    // Migration preferences
    await page.check('[data-testid="preserve-individual-profile"]');
    await page.check('[data-testid="create-joint-profile"]');
    await page.check('[data-testid="merge-match-history"]');
    await page.check('[data-testid="preserve-message-history"]');
    
    await page.click('[data-testid="preview-migration"]');
    await expect(page.locator('[data-testid="migration-preview"]')).toBeVisible();
    await expect(page.locator('[data-testid="data-migration-summary"]')).toBeVisible();
    
    // Confirm migration
    await page.click('[data-testid="confirm-account-migration"]');
    await page.fill('[data-testid="migration-confirmation-password"]', 'NewSecureP@ssw0rd456!');
    await page.click('[data-testid="execute-migration"]');
    
    await expect(page.locator('[data-testid="migration-in-progress"]')).toBeVisible();
    
    // Wait for migration to complete
    await page.waitForSelector('[data-testid="migration-complete"]', { timeout: 15000 });
    await expect(page.locator('[data-testid="migration-success"]')).toBeVisible();
    await page.waitForURL('/dashboard/couple');
    
    // Data export and import functionality
    await page.goto('/account/data-transfer');
    
    // Export account data
    await page.click('[data-testid="export-account-data"]');
    await page.selectOption('[data-testid="export-format"]', 'comprehensive-json');
    
    // Select data types to export
    await page.check('[data-testid="export-profile-data"]');
    await page.check('[data-testid="export-match-history"]');
    await page.check('[data-testid="export-message-history"]');
    await page.check('[data-testid="export-preferences"]');
    await page.check('[data-testid="export-activity-logs"]');
    
    await page.click('[data-testid="generate-data-export"]');
    await page.waitForSelector('[data-testid="export-ready"]', { timeout: 10000 });
    await expect(page.locator('[data-testid="download-export-link"]')).toBeVisible();
    
    // Data import from other platforms
    await page.click('[data-testid="import-data-from-platform"]');
    await page.selectOption('[data-testid="source-platform"]', 'generic-dating-app');
    
    // Upload import file
    await page.setInputFiles('[data-testid="import-file-upload"]', {
      name: 'dating-app-export.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({
        profile: {
          name: 'Jane Smith',
          age: 28,
          bio: 'Love hiking and photography',
          interests: ['hiking', 'photography', 'cooking']
        },
        preferences: {
          ageRange: { min: 25, max: 35 },
          distance: 50
        }
      }))
    });
    
    // Map imported fields
    await page.selectOption('[data-testid="map-name-field"]', 'profile.name');
    await page.selectOption('[data-testid="map-age-field"]', 'profile.age');
    await page.selectOption('[data-testid="map-bio-field"]', 'profile.bio');
    await page.selectOption('[data-testid="map-interests-field"]', 'profile.interests');
    
    await page.click('[data-testid="preview-import"]');
    await expect(page.locator('[data-testid="import-preview"]')).toBeVisible();
    
    await page.click('[data-testid="execute-import"]');
    await expect(page.locator('[data-testid="import-successful"]')).toBeVisible();
    
    // Account backup and restore
    await page.click('[data-testid="backup-restore-options"]');
    
    // Create account backup
    await page.click('[data-testid="create-account-backup"]');
    await page.fill('[data-testid="backup-name"]', 'Pre-Migration Backup');
    await page.fill('[data-testid="backup-description"]', 'Full account backup before couple migration');
    
    await page.click('[data-testid="create-backup"]');
    await expect(page.locator('[data-testid="backup-created"]')).toBeVisible();
    
    // View backup history
    await page.click('[data-testid="view-backup-history"]');
    await expect(page.locator('[data-testid="backup-list"]')).toBeVisible();
    await expect(page.locator('[data-testid="recent-backups"]')).toBeVisible();
    
    await UserManagementTestUtils.takeScreenshot(page, 'account-migration-complete');
  });

  // TC709: Advanced User Analytics and Insights
  test('TC709: User analytics dashboard and personal insights', async ({ page }) => {
    // Login as couple user (now migrated)
    await page.fill('[data-testid="email-input"]', 'individual@test.com');
    await page.fill('[data-testid="password-input"]', 'NewSecureP@ssw0rd456!');
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard/couple');
    
    await page.goto('/account/analytics');
    
    // Personal analytics dashboard
    await expect(page.locator('[data-testid="analytics-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="engagement-metrics"]')).toBeVisible();
    await expect(page.locator('[data-testid="profile-performance"]')).toBeVisible();
    
    // Profile view analytics
    await page.click('[data-testid="profile-analytics"]');
    await expect(page.locator('[data-testid="profile-views-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="profile-views-count"]')).toContainText(/\d+/);
    await expect(page.locator('[data-testid="view-sources"]')).toBeVisible();
    
    // Filter analytics by time period
    await page.selectOption('[data-testid="analytics-time-period"]', 'last-30-days');
    await page.click('[data-testid="apply-time-filter"]');
    await expect(page.locator('[data-testid="filtered-analytics"]')).toBeVisible();
    
    // Matching analytics
    await page.click('[data-testid="matching-analytics"]');
    await expect(page.locator('[data-testid="match-success-rate"]')).toContainText(/\d+%/);
    await expect(page.locator('[data-testid="compatibility-score-distribution"]')).toBeVisible();
    await expect(page.locator('[data-testid="match-quality-trends"]')).toBeVisible();
    
    // Communication analytics
    await page.click('[data-testid="communication-analytics"]');
    await expect(page.locator('[data-testid="messages-sent-received"]')).toBeVisible();
    await expect(page.locator('[data-testid="response-rate"]')).toContainText(/\d+%/);
    await expect(page.locator('[data-testid="conversation-duration-avg"]')).toBeVisible();
    
    // Activity patterns
    await page.click('[data-testid="activity-patterns"]');
    await expect(page.locator('[data-testid="login-frequency-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="peak-activity-times"]')).toBeVisible();
    await expect(page.locator('[data-testid="feature-usage-breakdown"]')).toBeVisible();
    
    // Personal insights and recommendations
    await page.click('[data-testid="personal-insights"]');
    await expect(page.locator('[data-testid="profile-optimization-tips"]')).toBeVisible();
    await expect(page.locator('[data-testid="matching-improvement-suggestions"]')).toBeVisible();
    await expect(page.locator('[data-testid="engagement-recommendations"]')).toBeVisible();
    
    // Goal tracking
    await page.click('[data-testid="goal-tracking"]');
    
    // Set personal goals
    await page.click('[data-testid="set-new-goal"]');
    await page.selectOption('[data-testid="goal-type"]', 'increase-profile-views');
    await page.fill('[data-testid="goal-target"]', '50');
    await page.selectOption('[data-testid="goal-timeframe"]', '30-days');
    await page.click('[data-testid="save-goal"]');
    
    await page.click('[data-testid="set-new-goal"]');
    await page.selectOption('[data-testid="goal-type"]', 'improve-response-rate');
    await page.fill('[data-testid="goal-target"]', '80');
    await page.selectOption('[data-testid="goal-timeframe"]', '60-days');
    await page.click('[data-testid="save-goal"]');
    
    await expect(page.locator('[data-testid="goals-set-successfully"]')).toBeVisible();
    
    // View goal progress
    await expect(page.locator('[data-testid="goal-progress-charts"]')).toBeVisible();
    await expect(page.locator('[data-testid="goal-completion-status"]')).toBeVisible();
    
    // Comparative analytics
    await page.click('[data-testid="comparative-analytics"]');
    await expect(page.locator('[data-testid="peer-comparison"]')).toBeVisible();
    await expect(page.locator('[data-testid="industry-benchmarks"]')).toBeVisible();
    
    // Privacy-preserved comparisons
    await expect(page.locator('[data-testid="anonymous-comparison-note"]')).toContainText('anonymized');
    await expect(page.locator('[data-testid="percentile-ranking"]')).toBeVisible();
    
    // Export analytics report
    await page.click('[data-testid="export-analytics-report"]');
    await page.selectOption('[data-testid="report-format"]', 'pdf');
    await page.selectOption('[data-testid="report-period"]', 'last-90-days');
    await page.check('[data-testid="include-charts"]');
    await page.check('[data-testid="include-insights"]');
    await page.check('[data-testid="include-recommendations"]');
    
    await page.click('[data-testid="generate-analytics-report"]');
    await page.waitForSelector('[data-testid="report-generated"]', { timeout: 10000 });
    await expect(page.locator('[data-testid="download-report-link"]')).toBeVisible();
    
    // Predictive insights
    await page.click('[data-testid="predictive-insights"]');
    await expect(page.locator('[data-testid="match-prediction-models"]')).toBeVisible();
    await expect(page.locator('[data-testid="engagement-forecasts"]')).toBeVisible();
    await expect(page.locator('[data-testid="success-probability"]')).toBeVisible();
    
    // A/B testing insights (if user participated)
    await page.click('[data-testid="ab-testing-insights"]');
    await expect(page.locator('[data-testid="test-participation-history"]')).toBeVisible();
    await expect(page.locator('[data-testid="personal-test-results"]')).toBeVisible();
    
    await UserManagementTestUtils.takeScreenshot(page, 'user-analytics-insights');
  });
});