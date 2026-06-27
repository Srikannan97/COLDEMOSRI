import { test, expect, Page } from '@playwright/test';

// Integration & APIs Comprehensive Test Suite
// Test Coverage: TC600-TC616 (17 test cases)
// Supporting Feature: External Integrations, API Testing, Third-party Services

class IntegrationTestUtils {
  static async takeScreenshot(page: Page, name: string): Promise<void> {
    await page.screenshot({ path: `test-results/integration-${name}-${Date.now()}.png`, fullPage: true });
  }

  static async mockExternalAPI(page: Page, endpoint: string, response: any): Promise<void> {
    await page.route(`**/api/external/${endpoint}`, (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(response)
      });
    });
  }

  static async simulateWebhook(page: Page, service: string, data: any): Promise<void> {
    await page.evaluate((args) => {
      fetch(`/api/webhooks/${args.service}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(args.data)
      }).catch(() => {}); // Ignore errors in test
    }, { service, data });
  }

  static async waitForAPIResponse(page: Page, apiEndpoint: string): Promise<void> {
    await page.waitForResponse(response => 
      response.url().includes(apiEndpoint) && response.status() === 200,
      { timeout: 15000 }
    );
  }

  static async validateAPIPayload(page: Page, expectedFields: string[]): Promise<void> {
    const apiCalls = await page.evaluate(() => {
      return window.testAPICapture || [];
    });
    
    expect(apiCalls.length).toBeGreaterThan(0);
    const lastCall = apiCalls[apiCalls.length - 1];
    
    for (const field of expectedFields) {
      expect(lastCall.payload).toHaveProperty(field);
    }
  }
}

test.describe('Integration & APIs - Comprehensive Test Suite', () => {
  test.beforeEach(async ({ page }) => {
    // Set up API request capturing
    await page.addInitScript(() => {
      window.testAPICapture = [];
      const originalFetch = window.fetch;
      window.fetch = async (...args) => {
        const [url, options] = args;
        window.testAPICapture.push({
          url,
          method: options?.method || 'GET',
          payload: options?.body ? JSON.parse(options.body) : null,
          timestamp: Date.now()
        });
        return originalFetch(...args);
      };
    });

    await page.goto('/');
    await page.fill('[data-testid="email-input"]', 'integration@test.com');
    await page.fill('[data-testid="password-input"]', 'TestPassword123!');
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard');
    await IntegrationTestUtils.takeScreenshot(page, 'setup-complete');
  });

  // TC600: Video Conferencing Integration (Zoom/Google Meet)
  test('TC600: Integrate and test video conferencing platforms', async ({ page }) => {
    await page.goto('/integrations/video-conferencing');
    
    // Configure Zoom integration
    await page.click('[data-testid="setup-zoom-integration"]');
    await page.fill('[data-testid="zoom-api-key"]', 'test_zoom_api_key');
    await page.fill('[data-testid="zoom-api-secret"]', 'test_zoom_api_secret');
    await page.click('[data-testid="test-zoom-connection"]');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'zoom/test', {
      status: 'success',
      account_id: 'test_account',
      plan_type: 'Pro'
    });
    
    await IntegrationTestUtils.waitForAPIResponse(page, 'zoom/test');
    await expect(page.locator('[data-testid="zoom-connection-success"]')).toBeVisible();
    await page.click('[data-testid="save-zoom-config"]');
    
    // Test meeting creation
    await page.click('[data-testid="create-test-meeting"]');
    await page.fill('[data-testid="meeting-topic"]', 'Test Coaching Session');
    await page.fill('[data-testid="meeting-duration"]', '60');
    await page.selectOption('[data-testid="meeting-type"]', 'coaching-session');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'zoom/meetings', {
      id: 123456789,
      topic: 'Test Coaching Session',
      join_url: 'https://zoom.us/j/123456789',
      start_url: 'https://zoom.us/s/123456789',
      password: 'testpass'
    });
    
    await page.click('[data-testid="create-zoom-meeting"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'zoom/meetings');
    
    await expect(page.locator('[data-testid="meeting-created"]')).toBeVisible();
    await expect(page.locator('[data-testid="meeting-join-url"]')).toContainText('zoom.us');
    await expect(page.locator('[data-testid="meeting-id"]')).toContainText('123456789');
    
    // Test Google Meet integration
    await page.click('[data-testid="setup-google-meet"]');
    await page.click('[data-testid="authorize-google-meet"]');
    
    // Mock OAuth flow
    await IntegrationTestUtils.mockExternalAPI(page, 'google/oauth', {
      access_token: 'test_access_token',
      refresh_token: 'test_refresh_token',
      scope: 'https://www.googleapis.com/auth/calendar'
    });
    
    await page.click('[data-testid="complete-google-auth"]');
    await expect(page.locator('[data-testid="google-meet-connected"]')).toBeVisible();
    
    // Test meeting integration with calendar
    await page.click('[data-testid="schedule-meet-session"]');
    await page.fill('[data-testid="session-title"]', 'Couple Therapy Session');
    await page.fill('[data-testid="session-date"]', '2024-09-01');
    await page.fill('[data-testid="session-time"]', '14:00');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'google/calendar/events', {
      id: 'event_123',
      htmlLink: 'https://calendar.google.com/event?eid=event_123',
      hangoutLink: 'https://meet.google.com/abc-def-ghi'
    });
    
    await page.click('[data-testid="create-calendar-event"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'google/calendar');
    
    await expect(page.locator('[data-testid="calendar-event-created"]')).toBeVisible();
    await expect(page.locator('[data-testid="google-meet-link"]')).toContainText('meet.google.com');
    
    await IntegrationTestUtils.takeScreenshot(page, 'video-conferencing-integration');
  });

  // TC601: Payment Processing Integration (Stripe/PayPal)
  test('TC601: Test payment gateway integrations and transactions', async ({ page }) => {
    await page.goto('/integrations/payments');
    
    // Configure Stripe integration
    await page.click('[data-testid="setup-stripe"]');
    await page.fill('[data-testid="stripe-publishable-key"]', 'pk_test_stripe_key');
    await page.fill('[data-testid="stripe-secret-key"]', 'sk_test_stripe_secret');
    await page.click('[data-testid="test-stripe-connection"]');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'stripe/test', {
      object: 'balance',
      available: [{ amount: 10000, currency: 'usd' }],
      livemode: false
    });
    
    await IntegrationTestUtils.waitForAPIResponse(page, 'stripe/test');
    await expect(page.locator('[data-testid="stripe-connection-success"]')).toBeVisible();
    
    // Test payment processing
    await page.goto('/coaching/book-session');
    await page.click('[data-testid="select-session-package"]');
    await page.selectOption('[data-testid="session-type"]', 'individual-coaching');
    await page.selectOption('[data-testid="session-duration"]', '60-minutes');
    
    await expect(page.locator('[data-testid="session-price"]')).toContainText('$');
    
    // Proceed to payment
    await page.click('[data-testid="proceed-to-payment"]');
    await expect(page.locator('[data-testid="stripe-payment-form"]')).toBeVisible();
    
    // Mock Stripe Elements
    await page.evaluate(() => {
      window.Stripe = {
        elements: () => ({
          create: () => ({
            mount: () => {},
            on: () => {}
          })
        }),
        createPaymentMethod: () => Promise.resolve({
          paymentMethod: {
            id: 'pm_test_payment_method'
          }
        }),
        confirmCardPayment: () => Promise.resolve({
          paymentIntent: {
            status: 'succeeded',
            id: 'pi_test_payment_intent'
          }
        })
      };
    });
    
    // Fill payment details (mocked)
    await page.click('[data-testid="card-number-input"]');
    await page.evaluate(() => {
      document.querySelector('[data-testid="card-number-input"]').value = '4242424242424242';
      document.querySelector('[data-testid="card-expiry-input"]').value = '12/25';
      document.querySelector('[data-testid="card-cvc-input"]').value = '123';
    });
    
    await page.fill('[data-testid="billing-name"]', 'Test User');
    await page.fill('[data-testid="billing-email"]', 'test@example.com');
    
    // Process payment
    await IntegrationTestUtils.mockExternalAPI(page, 'stripe/payment-intents', {
      id: 'pi_test_payment_intent',
      status: 'succeeded',
      amount: 10000,
      currency: 'usd'
    });
    
    await page.click('[data-testid="process-payment"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'stripe/payment');
    
    await expect(page.locator('[data-testid="payment-success"]')).toBeVisible();
    await expect(page.locator('[data-testid="session-booked"]')).toBeVisible();
    
    // Test PayPal integration
    await page.goto('/integrations/payments/paypal');
    await page.click('[data-testid="setup-paypal"]');
    await page.fill('[data-testid="paypal-client-id"]', 'test_paypal_client_id');
    await page.fill('[data-testid="paypal-client-secret"]', 'test_paypal_secret');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'paypal/oauth2/token', {
      access_token: 'test_paypal_token',
      token_type: 'Bearer',
      expires_in: 32400
    });
    
    await page.click('[data-testid="test-paypal-connection"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'paypal/oauth2');
    await expect(page.locator('[data-testid="paypal-connection-success"]')).toBeVisible();
    
    await IntegrationTestUtils.takeScreenshot(page, 'payment-integration-complete');
  });

  // TC602: Email Service Integration (SendGrid/Mailgun)
  test('TC602: Configure and test email service providers', async ({ page }) => {
    await page.goto('/integrations/email-services');
    
    // Configure SendGrid
    await page.click('[data-testid="setup-sendgrid"]');
    await page.fill('[data-testid="sendgrid-api-key"]', 'SG.test_sendgrid_api_key');
    await page.fill('[data-testid="sender-email"]', 'noreply@heartconnect.com');
    await page.fill('[data-testid="sender-name"]', 'HeartConnect Team');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'sendgrid/mail/send', {
      message: 'success'
    });
    
    // Test email sending
    await page.click('[data-testid="test-email-send"]');
    await page.fill('[data-testid="test-recipient"]', 'test@example.com');
    await page.fill('[data-testid="test-subject"]', 'Test Email from HeartConnect');
    await page.fill('[data-testid="test-body"]', 'This is a test email to verify SendGrid integration.');
    
    await page.click('[data-testid="send-test-email"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'sendgrid/mail');
    
    await expect(page.locator('[data-testid="email-sent-success"]')).toBeVisible();
    
    // Verify email templates
    await page.click('[data-testid="manage-email-templates"]');
    await expect(page.locator('[data-testid="welcome-email-template"]')).toBeVisible();
    await expect(page.locator('[data-testid="session-reminder-template"]')).toBeVisible();
    await expect(page.locator('[data-testid="match-notification-template"]')).toBeVisible();
    
    // Test template customization
    await page.click('[data-testid="edit-welcome-template"]');
    await page.fill('[data-testid="template-subject"]', 'Welcome to HeartConnect - Your Journey Begins!');
    await page.fill('[data-testid="template-body"]', 'Welcome {{user_name}} to HeartConnect. We are excited to be part of your relationship journey!');
    
    await page.click('[data-testid="preview-template"]');
    await expect(page.locator('[data-testid="template-preview"]')).toContainText('Welcome to HeartConnect');
    
    await page.click('[data-testid="save-template"]');
    await expect(page.locator('[data-testid="template-saved"]')).toBeVisible();
    
    // Test automated email workflows
    await page.click('[data-testid="setup-email-automation"]');
    await page.check('[data-testid="welcome-series"]');
    await page.check('[data-testid="session-reminders"]');
    await page.check('[data-testid="match-notifications"]');
    await page.check('[data-testid="re-engagement-emails"]');
    
    await page.click('[data-testid="save-automation-settings"]');
    await expect(page.locator('[data-testid="automation-saved"]')).toBeVisible();
    
    // Configure Mailgun as backup
    await page.click('[data-testid="setup-mailgun"]');
    await page.fill('[data-testid="mailgun-api-key"]', 'key-test_mailgun_key');
    await page.fill('[data-testid="mailgun-domain"]', 'mg.heartconnect.com');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'mailgun/messages', {
      id: '<test-message-id@mg.heartconnect.com>',
      message: 'Queued. Thank you.'
    });
    
    await page.click('[data-testid="test-mailgun"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'mailgun/messages');
    await expect(page.locator('[data-testid="mailgun-success"]')).toBeVisible();
    
    await IntegrationTestUtils.takeScreenshot(page, 'email-services-integration');
  });

  // TC603: SMS/Text Messaging Integration (Twilio)
  test('TC603: Set up and test SMS messaging capabilities', async ({ page }) => {
    await page.goto('/integrations/sms-services');
    
    // Configure Twilio
    await page.click('[data-testid="setup-twilio"]');
    await page.fill('[data-testid="twilio-account-sid"]', 'ACtest_twilio_account_sid');
    await page.fill('[data-testid="twilio-auth-token"]', 'test_twilio_auth_token');
    await page.fill('[data-testid="twilio-phone-number"]', '+15555551234');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'twilio/accounts/test/messages', {
      sid: 'SMtest_message_sid',
      status: 'queued',
      to: '+15555555678',
      from: '+15555551234',
      body: 'Test message'
    });
    
    // Test SMS sending
    await page.click('[data-testid="test-sms-send"]');
    await page.fill('[data-testid="test-phone-number"]', '+15555555678');
    await page.fill('[data-testid="test-message"]', 'This is a test SMS from HeartConnect to verify Twilio integration.');
    
    await page.click('[data-testid="send-test-sms"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'twilio/messages');
    
    await expect(page.locator('[data-testid="sms-sent-success"]')).toBeVisible();
    await expect(page.locator('[data-testid="message-sid"]')).toContainText('SMtest_');
    
    // Configure SMS templates
    await page.click('[data-testid="setup-sms-templates"]');
    
    // Session reminder template
    await page.click('[data-testid="add-sms-template"]');
    await page.fill('[data-testid="template-name"]', 'Session Reminder');
    await page.fill('[data-testid="template-message"]', 'Hi {{client_name}}, this is a reminder of your coaching session tomorrow at {{session_time}}. See you then!');
    await page.click('[data-testid="save-sms-template"]');
    
    // Match notification template
    await page.click('[data-testid="add-sms-template"]');
    await page.fill('[data-testid="template-name"]', 'New Match');
    await page.fill('[data-testid="template-message"]', 'You have a new match on HeartConnect! Log in to see your compatibility score.');
    await page.click('[data-testid="save-sms-template"]');
    
    // Test automated SMS workflows
    await page.click('[data-testid="setup-sms-automation"]');
    await page.check('[data-testid="session-reminder-sms"]');
    await page.selectOption('[data-testid="reminder-timing"]', '24-hours-before');
    
    await page.check('[data-testid="match-notification-sms"]');
    await page.check('[data-testid="crisis-alert-sms"]');
    
    await page.click('[data-testid="save-sms-automation"]');
    await expect(page.locator('[data-testid="sms-automation-saved"]')).toBeVisible();
    
    // Test two-way SMS handling
    await page.click('[data-testid="test-incoming-sms"]');
    
    // Simulate incoming SMS webhook
    await IntegrationTestUtils.simulateWebhook(page, 'twilio/sms', {
      From: '+15555555678',
      To: '+15555551234',
      Body: 'STOP',
      MessageSid: 'SMtest_incoming_message'
    });
    
    await page.waitForTimeout(2000);
    await expect(page.locator('[data-testid="unsubscribe-processed"]')).toBeVisible();
    
    // Test SMS delivery status tracking
    await page.click('[data-testid="sms-delivery-tracking"]');
    await expect(page.locator('[data-testid="delivery-status-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="sent-messages-count"]')).toBeVisible();
    await expect(page.locator('[data-testid="delivered-messages-count"]')).toBeVisible();
    await expect(page.locator('[data-testid="failed-messages-count"]')).toBeVisible();
    
    await IntegrationTestUtils.takeScreenshot(page, 'sms-integration-complete');
  });

  // TC604: Calendar Integration (Google Calendar/Outlook)
  test('TC604: Integrate with calendar services for scheduling', async ({ page }) => {
    await page.goto('/integrations/calendar-services');
    
    // Google Calendar Integration
    await page.click('[data-testid="setup-google-calendar"]');
    await page.click('[data-testid="authorize-google-calendar"]');
    
    // Mock OAuth flow
    await IntegrationTestUtils.mockExternalAPI(page, 'google/oauth2/v4/token', {
      access_token: 'test_google_access_token',
      refresh_token: 'test_google_refresh_token',
      scope: 'https://www.googleapis.com/auth/calendar',
      token_type: 'Bearer',
      expires_in: 3600
    });
    
    await page.click('[data-testid="complete-google-calendar-auth"]');
    await expect(page.locator('[data-testid="google-calendar-connected"]')).toBeVisible();
    
    // Test calendar event creation
    await page.click('[data-testid="test-calendar-event"]');
    await page.fill('[data-testid="event-title"]', 'Test Coaching Session');
    await page.fill('[data-testid="event-date"]', '2024-09-15');
    await page.fill('[data-testid="event-start-time"]', '14:00');
    await page.fill('[data-testid="event-end-time"]', '15:00');
    await page.fill('[data-testid="event-description"]', 'Weekly coaching session with relationship coach');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'google/calendar/v3/calendars/primary/events', {
      id: 'test_event_id_123',
      status: 'confirmed',
      htmlLink: 'https://calendar.google.com/event?eid=test_event_id_123',
      summary: 'Test Coaching Session',
      start: { dateTime: '2024-09-15T14:00:00Z' },
      end: { dateTime: '2024-09-15T15:00:00Z' }
    });
    
    await page.click('[data-testid="create-google-calendar-event"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'google/calendar');
    
    await expect(page.locator('[data-testid="google-event-created"]')).toBeVisible();
    await expect(page.locator('[data-testid="event-link"]')).toContainText('calendar.google.com');
    
    // Outlook Calendar Integration
    await page.click('[data-testid="setup-outlook-calendar"]');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'microsoft/oauth2/v2.0/token', {
      access_token: 'test_outlook_access_token',
      refresh_token: 'test_outlook_refresh_token',
      scope: 'https://graph.microsoft.com/calendars.readwrite',
      token_type: 'Bearer',
      expires_in: 3600
    });
    
    await page.click('[data-testid="authorize-outlook"]');
    await page.click('[data-testid="complete-outlook-auth"]');
    await expect(page.locator('[data-testid="outlook-calendar-connected"]')).toBeVisible();
    
    // Test calendar sync
    await page.click('[data-testid="sync-calendars"]');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'microsoft/graph/v1.0/me/events', {
      value: [
        {
          id: 'outlook_event_1',
          subject: 'Existing Meeting',
          start: { dateTime: '2024-09-16T10:00:00.000Z' },
          end: { dateTime: '2024-09-16T11:00:00.000Z' }
        }
      ]
    });
    
    await IntegrationTestUtils.waitForAPIResponse(page, 'microsoft/graph');
    await expect(page.locator('[data-testid="calendar-sync-complete"]')).toBeVisible();
    await expect(page.locator('[data-testid="synced-events-count"]')).toContainText(/\d+/);
    
    // Test availability checking
    await page.click('[data-testid="check-availability"]');
    await page.fill('[data-testid="availability-date"]', '2024-09-16');
    await page.fill('[data-testid="availability-start"]', '09:00');
    await page.fill('[data-testid="availability-end"]', '17:00');
    
    await page.click('[data-testid="check-free-slots"]');
    await expect(page.locator('[data-testid="available-slots"]')).toBeVisible();
    await expect(page.locator('[data-testid="busy-slots"]')).toBeVisible();
    
    await IntegrationTestUtils.takeScreenshot(page, 'calendar-integration-complete');
  });

  // TC605: Cloud Storage Integration (Google Drive/Dropbox)
  test('TC605: Connect to cloud storage services for file management', async ({ page }) => {
    await page.goto('/integrations/cloud-storage');
    
    // Google Drive Integration
    await page.click('[data-testid="setup-google-drive"]');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'google/oauth2/v4/token', {
      access_token: 'test_drive_access_token',
      refresh_token: 'test_drive_refresh_token',
      scope: 'https://www.googleapis.com/auth/drive',
      token_type: 'Bearer',
      expires_in: 3600
    });
    
    await page.click('[data-testid="authorize-google-drive"]');
    await page.click('[data-testid="complete-drive-auth"]');
    await expect(page.locator('[data-testid="google-drive-connected"]')).toBeVisible();
    
    // Test file upload to Google Drive
    await page.click('[data-testid="test-drive-upload"]');
    
    // Create a test file
    await page.setInputFiles('[data-testid="file-upload-input"]', {
      name: 'test-session-notes.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Test PDF content for session notes')
    });
    
    await IntegrationTestUtils.mockExternalAPI(page, 'google/drive/v3/files', {
      id: 'test_drive_file_id_123',
      name: 'test-session-notes.pdf',
      mimeType: 'application/pdf',
      webViewLink: 'https://drive.google.com/file/d/test_drive_file_id_123/view',
      webContentLink: 'https://drive.google.com/uc?id=test_drive_file_id_123&export=download'
    });
    
    await page.click('[data-testid="upload-to-drive"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'google/drive');
    
    await expect(page.locator('[data-testid="drive-upload-success"]')).toBeVisible();
    await expect(page.locator('[data-testid="drive-file-link"]')).toContainText('drive.google.com');
    
    // Test folder creation for organized storage
    await page.click('[data-testid="create-drive-folder"]');
    await page.fill('[data-testid="folder-name"]', 'HeartConnect Session Notes');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'google/drive/v3/files', {
      id: 'test_folder_id_456',
      name: 'HeartConnect Session Notes',
      mimeType: 'application/vnd.google-apps.folder'
    });
    
    await page.click('[data-testid="create-folder"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'google/drive');
    await expect(page.locator('[data-testid="folder-created"]')).toBeVisible();
    
    // Dropbox Integration
    await page.click('[data-testid="setup-dropbox"]');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'dropbox/oauth2/token', {
      access_token: 'test_dropbox_access_token',
      token_type: 'bearer',
      account_id: 'test_dropbox_account'
    });
    
    await page.click('[data-testid="authorize-dropbox"]');
    await page.click('[data-testid="complete-dropbox-auth"]');
    await expect(page.locator('[data-testid="dropbox-connected"]')).toBeVisible();
    
    // Test Dropbox file operations
    await page.click('[data-testid="test-dropbox-upload"]');
    
    await page.setInputFiles('[data-testid="dropbox-file-input"]', {
      name: 'relationship-assessment.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      buffer: Buffer.from('Test document content for relationship assessment')
    });
    
    await IntegrationTestUtils.mockExternalAPI(page, 'dropbox/files/upload', {
      name: 'relationship-assessment.docx',
      id: 'id:test_dropbox_file_id',
      path_lower: '/heartconnect/relationship-assessment.docx',
      sharing_info: {
        read_only: false,
        parent_shared_folder_id: null
      }
    });
    
    await page.click('[data-testid="upload-to-dropbox"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'dropbox/files');
    
    await expect(page.locator('[data-testid="dropbox-upload-success"]')).toBeVisible();
    
    // Test file sharing
    await page.click('[data-testid="create-dropbox-share-link"]');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'dropbox/sharing/create_shared_link_with_settings', {
      url: 'https://www.dropbox.com/s/test_share_link_123/relationship-assessment.docx?dl=0',
      name: 'relationship-assessment.docx',
      link_permissions: {
        can_revoke: true,
        resolved_visibility: {
          '.tag': 'public'
        }
      }
    });
    
    await IntegrationTestUtils.waitForAPIResponse(page, 'dropbox/sharing');
    await expect(page.locator('[data-testid="share-link-created"]')).toBeVisible();
    await expect(page.locator('[data-testid="dropbox-share-url"]')).toContainText('dropbox.com');
    
    await IntegrationTestUtils.takeScreenshot(page, 'cloud-storage-integration');
  });

  // TC606: Social Media Integration (Facebook/Instagram)
  test('TC606: Configure social media platform integrations', async ({ page }) => {
    await page.goto('/integrations/social-media');
    
    // Facebook Integration
    await page.click('[data-testid="setup-facebook"]');
    await page.fill('[data-testid="facebook-app-id"]', 'test_facebook_app_id');
    await page.fill('[data-testid="facebook-app-secret"]', 'test_facebook_app_secret');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'facebook/oauth/access_token', {
      access_token: 'test_facebook_access_token',
      token_type: 'bearer',
      expires_in: 5184000
    });
    
    await page.click('[data-testid="test-facebook-connection"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'facebook/oauth');
    await expect(page.locator('[data-testid="facebook-connected"]')).toBeVisible();
    
    // Test Facebook login integration
    await page.click('[data-testid="enable-facebook-login"]');
    await page.check('[data-testid="request-email-permission"]');
    await page.check('[data-testid="request-public-profile"]');
    await page.click('[data-testid="save-facebook-login-settings"]');
    
    // Mock Facebook login flow
    await page.goto('/login');
    await expect(page.locator('[data-testid="facebook-login-button"]')).toBeVisible();
    
    await page.click('[data-testid="facebook-login-button"]');
    
    // Simulate Facebook OAuth response
    await IntegrationTestUtils.mockExternalAPI(page, 'facebook/me', {
      id: '1234567890',
      name: 'John Doe',
      email: 'john.doe@example.com',
      picture: {
        data: {
          url: 'https://graph.facebook.com/1234567890/picture'
        }
      }
    });
    
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('facebook-login-success', {
        detail: {
          authResponse: {
            accessToken: 'test_user_access_token',
            userID: '1234567890'
          }
        }
      }));
    });
    
    await page.waitForURL('/dashboard');
    await expect(page.locator('[data-testid="facebook-login-success"]')).toBeVisible();
    
    // Instagram Integration
    await page.goto('/integrations/social-media/instagram');
    await page.click('[data-testid="setup-instagram"]');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'instagram/oauth/access_token', {
      access_token: 'test_instagram_access_token',
      user_id: 'test_instagram_user_id'
    });
    
    await page.click('[data-testid="authorize-instagram"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'instagram/oauth');
    await expect(page.locator('[data-testid="instagram-connected"]')).toBeVisible();
    
    // Test Instagram content sharing
    await page.click('[data-testid="test-instagram-post"]');
    await page.fill('[data-testid="post-caption"]', 'Building stronger relationships together 💕 #HeartConnect #RelationshipGoals');
    
    // Upload test image
    await page.setInputFiles('[data-testid="instagram-image-upload"]', {
      name: 'heartconnect-post.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from('Test image content')
    });
    
    await IntegrationTestUtils.mockExternalAPI(page, 'instagram/media', {
      id: 'test_media_id_789',
      permalink: 'https://www.instagram.com/p/test_post_123/'
    });
    
    await page.click('[data-testid="publish-instagram-post"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'instagram/media');
    
    await expect(page.locator('[data-testid="instagram-post-success"]')).toBeVisible();
    await expect(page.locator('[data-testid="instagram-post-link"]')).toContainText('instagram.com');
    
    await IntegrationTestUtils.takeScreenshot(page, 'social-media-integration');
  });

  // TC607: Analytics Integration (Google Analytics/Mixpanel)
  test('TC607: Set up analytics and tracking integrations', async ({ page }) => {
    await page.goto('/integrations/analytics');
    
    // Google Analytics 4 Integration
    await page.click('[data-testid="setup-google-analytics"]');
    await page.fill('[data-testid="ga-measurement-id"]', 'G-TEST123456');
    await page.fill('[data-testid="ga-api-secret"]', 'test_ga_api_secret');
    
    // Test GA4 configuration
    await page.click('[data-testid="test-ga4-connection"]');
    
    // Mock Google Analytics tracking
    await page.evaluate(() => {
      window.gtag = function(command, id, config) {
        window.gaEvents = window.gaEvents || [];
        window.gaEvents.push({ command, id, config });
      };
    });
    
    await expect(page.locator('[data-testid="ga4-configured"]')).toBeVisible();
    
    // Set up custom events
    await page.click('[data-testid="configure-custom-events"]');
    
    const customEvents = [
      { name: 'match_found', description: 'User finds a new match' },
      { name: 'session_booked', description: 'Coaching session booked' },
      { name: 'message_sent', description: 'Message sent to match' },
      { name: 'profile_completed', description: 'User completes profile setup' }
    ];
    
    for (const event of customEvents) {
      await page.click('[data-testid="add-custom-event"]');
      await page.fill('[data-testid="event-name"]', event.name);
      await page.fill('[data-testid="event-description"]', event.description);
      await page.click('[data-testid="save-custom-event"]');
    }
    
    await expect(page.locator('[data-testid="custom-events-configured"]')).toBeVisible();
    
    // Test event tracking
    await page.click('[data-testid="test-event-tracking"]');
    await page.click('[data-testid="trigger-test-event"]');
    
    // Verify event was tracked
    const gaEvents = await page.evaluate(() => window.gaEvents || []);
    expect(gaEvents.length).toBeGreaterThan(0);
    
    // Mixpanel Integration
    await page.click('[data-testid="setup-mixpanel"]');
    await page.fill('[data-testid="mixpanel-token"]', 'test_mixpanel_project_token');
    
    // Mock Mixpanel API
    await page.evaluate(() => {
      window.mixpanel = {
        init: function(token) {
          this.token = token;
        },
        track: function(event, properties) {
          window.mixpanelEvents = window.mixpanelEvents || [];
          window.mixpanelEvents.push({ event, properties });
        },
        identify: function(userId) {
          this.userId = userId;
        }
      };
    });
    
    await page.click('[data-testid="test-mixpanel-connection"]');
    await expect(page.locator('[data-testid="mixpanel-configured"]')).toBeVisible();
    
    // Configure user tracking
    await page.click('[data-testid="configure-user-tracking"]');
    await page.check('[data-testid="track-user-registration"]');
    await page.check('[data-testid="track-user-login"]');
    await page.check('[data-testid="track-profile-updates"]');
    await page.check('[data-testid="track-feature-usage"]');
    
    await page.click('[data-testid="save-tracking-settings"]');
    await expect(page.locator('[data-testid="tracking-settings-saved"]')).toBeVisible();
    
    // Test funnel tracking
    await page.click('[data-testid="setup-conversion-funnels"]');
    
    // Registration funnel
    await page.click('[data-testid="add-funnel"]');
    await page.fill('[data-testid="funnel-name"]', 'User Registration');
    await page.fill('[data-testid="funnel-steps"]', 'landing_page,signup_form,email_verification,profile_creation,onboarding_complete');
    await page.click('[data-testid="save-funnel"]');
    
    // Matching funnel
    await page.click('[data-testid="add-funnel"]');
    await page.fill('[data-testid="funnel-name"]', 'Match to Message');
    await page.fill('[data-testid="funnel-steps"]', 'profile_discovery,match_like,mutual_match,first_message,conversation');
    await page.click('[data-testid="save-funnel"]');
    
    await expect(page.locator('[data-testid="funnels-configured"]')).toBeVisible();
    
    await IntegrationTestUtils.takeScreenshot(page, 'analytics-integration-complete');
  });

  // TC608: Webhook Management and Testing
  test('TC608: Configure and test webhook integrations', async ({ page }) => {
    await page.goto('/integrations/webhooks');
    
    // Create webhook endpoints
    await page.click('[data-testid="add-webhook"]');
    await page.fill('[data-testid="webhook-name"]', 'Payment Completed');
    await page.fill('[data-testid="webhook-url"]', 'https://example.com/webhooks/payment-completed');
    await page.selectOption('[data-testid="webhook-event"]', 'payment.completed');
    await page.fill('[data-testid="webhook-secret"]', 'test_webhook_secret_123');
    
    await page.click('[data-testid="save-webhook"]');
    await expect(page.locator('[data-testid="webhook-created"]')).toBeVisible();
    
    // Add more webhook endpoints
    const webhooks = [
      { name: 'User Registration', event: 'user.registered', url: 'https://example.com/webhooks/user-registered' },
      { name: 'Match Created', event: 'match.created', url: 'https://example.com/webhooks/match-created' },
      { name: 'Session Scheduled', event: 'session.scheduled', url: 'https://example.com/webhooks/session-scheduled' }
    ];
    
    for (const webhook of webhooks) {
      await page.click('[data-testid="add-webhook"]');
      await page.fill('[data-testid="webhook-name"]', webhook.name);
      await page.fill('[data-testid="webhook-url"]', webhook.url);
      await page.selectOption('[data-testid="webhook-event"]', webhook.event);
      await page.fill('[data-testid="webhook-secret"]', 'test_webhook_secret_456');
      await page.click('[data-testid="save-webhook"]');
    }
    
    // Test webhook delivery
    await page.click('[data-testid="test-webhook-delivery"]');
    await page.selectOption('[data-testid="test-webhook-select"]', 'Payment Completed');
    
    // Mock webhook endpoint
    await page.route('https://example.com/webhooks/payment-completed', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, message: 'Webhook received' })
      });
    });
    
    await page.click('[data-testid="send-test-webhook"]');
    await page.waitForTimeout(2000);
    
    await expect(page.locator('[data-testid="webhook-test-success"]')).toBeVisible();
    await expect(page.locator('[data-testid="webhook-response-status"]')).toContainText('200');
    
    // Configure webhook security
    await page.click('[data-testid="webhook-security-settings"]');
    await page.check('[data-testid="require-signature-verification"]');
    await page.check('[data-testid="use-https-only"]');
    await page.selectOption('[data-testid="signature-algorithm"]', 'SHA256');
    
    await page.click('[data-testid="save-security-settings"]');
    await expect(page.locator('[data-testid="security-settings-saved"]')).toBeVisible();
    
    // Test webhook retry mechanism
    await page.click('[data-testid="configure-retry-policy"]');
    await page.fill('[data-testid="max-retry-attempts"]', '3');
    await page.fill('[data-testid="retry-delay"]', '300'); // 5 minutes
    await page.selectOption('[data-testid="backoff-strategy"]', 'exponential');
    
    await page.click('[data-testid="save-retry-policy"]');
    
    // Simulate failed webhook delivery
    await page.route('https://example.com/webhooks/match-created', (route) => {
      route.fulfill({ status: 500, body: 'Internal Server Error' });
    });
    
    await page.click('[data-testid="test-failed-webhook"]');
    await page.selectOption('[data-testid="failed-test-webhook"]', 'Match Created');
    await page.click('[data-testid="send-failing-webhook"]');
    
    await page.waitForTimeout(3000);
    await expect(page.locator('[data-testid="webhook-retry-scheduled"]')).toBeVisible();
    
    // View webhook logs
    await page.click('[data-testid="webhook-logs"]');
    await expect(page.locator('[data-testid="webhook-delivery-log"]')).toBeVisible();
    await expect(page.locator('[data-testid="successful-deliveries"]')).toBeVisible();
    await expect(page.locator('[data-testid="failed-deliveries"]')).toBeVisible();
    await expect(page.locator('[data-testid="retry-attempts"]')).toBeVisible();
    
    await IntegrationTestUtils.takeScreenshot(page, 'webhook-management-complete');
  });

  // TC609: API Rate Limiting and Throttling
  test('TC609: Test API rate limiting and throttling mechanisms', async ({ page }) => {
    await page.goto('/integrations/api-management');
    
    // Configure rate limiting
    await page.click('[data-testid="setup-rate-limiting"]');
    
    // Set up different rate limits for different endpoints
    await page.click('[data-testid="add-rate-limit-rule"]');
    await page.fill('[data-testid="endpoint-pattern"]', '/api/matches/*');
    await page.fill('[data-testid="requests-per-minute"]', '60');
    await page.fill('[data-testid="requests-per-hour"]', '1000');
    await page.selectOption('[data-testid="limit-type"]', 'per-user');
    await page.click('[data-testid="save-rate-limit-rule"]');
    
    // Add more rate limiting rules
    const rateLimitRules = [
      { pattern: '/api/messages/*', rpm: '30', rph: '500', type: 'per-user' },
      { pattern: '/api/profile/*', rpm: '20', rph: '200', type: 'per-user' },
      { pattern: '/api/auth/*', rpm: '10', rph: '100', type: 'per-ip' }
    ];
    
    for (const rule of rateLimitRules) {
      await page.click('[data-testid="add-rate-limit-rule"]');
      await page.fill('[data-testid="endpoint-pattern"]', rule.pattern);
      await page.fill('[data-testid="requests-per-minute"]', rule.rpm);
      await page.fill('[data-testid="requests-per-hour"]', rule.rph);
      await page.selectOption('[data-testid="limit-type"]', rule.type);
      await page.click('[data-testid="save-rate-limit-rule"]');
    }
    
    await expect(page.locator('[data-testid="rate-limits-configured"]')).toBeVisible();
    
    // Test rate limiting behavior
    await page.click('[data-testid="test-rate-limiting"]');
    
    // Simulate rapid API requests
    for (let i = 0; i < 65; i++) {
      await page.evaluate((requestNum) => {
        fetch('/api/matches/discover', {
          method: 'GET',
          headers: { 'Authorization': 'Bearer test_token' }
        }).catch(() => {}); // Ignore errors in test
      }, i);
    }
    
    await page.waitForTimeout(2000);
    
    // Check that rate limiting kicked in
    await expect(page.locator('[data-testid="rate-limit-exceeded"]')).toBeVisible();
    await expect(page.locator('[data-testid="throttled-requests-count"]')).toContainText(/\d+/);
    
    // Configure API throttling
    await page.click('[data-testid="setup-api-throttling"]');
    await page.check('[data-testid="enable-request-queuing"]');
    await page.fill('[data-testid="queue-size-limit"]', '100');
    await page.fill('[data-testid="processing-delay"]', '100'); // 100ms delay
    
    await page.click('[data-testid="save-throttling-settings"]');
    await expect(page.locator('[data-testid="throttling-configured"]')).toBeVisible();
    
    // Test API key management
    await page.click('[data-testid="api-key-management"]');
    
    // Create API key
    await page.click('[data-testid="create-api-key"]');
    await page.fill('[data-testid="api-key-name"]', 'Mobile App Integration');
    await page.fill('[data-testid="api-key-description"]', 'API key for mobile application');
    await page.check('[data-testid="allow-matches-api"]');
    await page.check('[data-testid="allow-messages-api"]');
    await page.check('[data-testid="allow-profile-api"]');
    
    await page.click('[data-testid="generate-api-key"]');
    await expect(page.locator('[data-testid="api-key-generated"]')).toBeVisible();
    await expect(page.locator('[data-testid="api-key-value"]')).toContainText(/^[A-Za-z0-9_-]+$/);
    
    // Set API key rate limits
    await page.fill('[data-testid="api-key-rpm-limit"]', '100');
    await page.fill('[data-testid="api-key-daily-limit"]', '5000');
    await page.click('[data-testid="save-api-key-limits"]');
    
    // Monitor API usage
    await page.click('[data-testid="api-usage-monitoring"]');
    await expect(page.locator('[data-testid="api-usage-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="requests-per-minute-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="top-consumers"]')).toBeVisible();
    await expect(page.locator('[data-testid="error-rate-metrics"]')).toBeVisible();
    
    await IntegrationTestUtils.takeScreenshot(page, 'api-rate-limiting-complete');
  });

  // TC610: Third-party Authentication (OAuth providers)
  test('TC610: Test OAuth integrations with multiple providers', async ({ page }) => {
    await page.goto('/integrations/oauth-providers');
    
    // Configure Google OAuth
    await page.click('[data-testid="setup-google-oauth"]');
    await page.fill('[data-testid="google-client-id"]', 'test_google_client_id.apps.googleusercontent.com');
    await page.fill('[data-testid="google-client-secret"]', 'test_google_client_secret');
    await page.fill('[data-testid="google-redirect-uri"]', 'http://localhost:3000/auth/google/callback');
    
    await page.check('[data-testid="request-email-scope"]');
    await page.check('[data-testid="request-profile-scope"]');
    await page.check('[data-testid="request-calendar-scope"]');
    
    await page.click('[data-testid="save-google-oauth"]');
    await expect(page.locator('[data-testid="google-oauth-configured"]')).toBeVisible();
    
    // Test Google OAuth flow
    await page.goto('/login');
    await expect(page.locator('[data-testid="google-login-button"]')).toBeVisible();
    
    // Mock OAuth callback
    await page.route('**/auth/google/callback*', (route) => {
      route.fulfill({
        status: 200,
        body: JSON.stringify({
          access_token: 'test_google_access_token',
          refresh_token: 'test_google_refresh_token',
          id_token: 'test_google_id_token',
          user: {
            id: 'google_user_123',
            email: 'user@gmail.com',
            name: 'Test User',
            picture: 'https://lh3.googleusercontent.com/test'
          }
        })
      });
    });
    
    await page.click('[data-testid="google-login-button"]');
    await page.waitForURL('/dashboard');
    await expect(page.locator('[data-testid="oauth-login-success"]')).toBeVisible();
    
    // Configure Facebook OAuth
    await page.goto('/integrations/oauth-providers');
    await page.click('[data-testid="setup-facebook-oauth"]');
    await page.fill('[data-testid="facebook-app-id"]', 'test_facebook_app_id');
    await page.fill('[data-testid="facebook-app-secret"]', 'test_facebook_app_secret');
    
    await page.check('[data-testid="request-facebook-email"]');
    await page.check('[data-testid="request-facebook-public-profile"]');
    await page.check('[data-testid="request-facebook-user-photos"]');
    
    await page.click('[data-testid="save-facebook-oauth"]');
    await expect(page.locator('[data-testid="facebook-oauth-configured"]')).toBeVisible();
    
    // Configure Apple Sign In
    await page.click('[data-testid="setup-apple-signin"]');
    await page.fill('[data-testid="apple-client-id"]', 'com.heartconnect.app');
    await page.fill('[data-testid="apple-team-id"]', 'TEST123456');
    await page.fill('[data-testid="apple-key-id"]', 'TESTKEY123');
    
    // Upload Apple private key (simulated)
    await page.setInputFiles('[data-testid="apple-private-key"]', {
      name: 'AuthKey_TESTKEY123.p8',
      mimeType: 'application/octet-stream',
      buffer: Buffer.from('-----BEGIN PRIVATE KEY-----\nTEST_PRIVATE_KEY_CONTENT\n-----END PRIVATE KEY-----')
    });
    
    await page.click('[data-testid="save-apple-signin"]');
    await expect(page.locator('[data-testid="apple-signin-configured"]')).toBeVisible();
    
    // Test OAuth token refresh
    await page.click('[data-testid="test-token-refresh"]');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'google/oauth2/v4/token', {
      access_token: 'new_google_access_token',
      refresh_token: 'new_google_refresh_token',
      expires_in: 3600,
      token_type: 'Bearer'
    });
    
    await page.click('[data-testid="refresh-google-token"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'google/oauth2');
    await expect(page.locator('[data-testid="token-refresh-success"]')).toBeVisible();
    
    // Configure OAuth scopes management
    await page.click('[data-testid="manage-oauth-scopes"]');
    await expect(page.locator('[data-testid="google-scopes-list"]')).toBeVisible();
    await expect(page.locator('[data-testid="facebook-permissions-list"]')).toBeVisible();
    
    // Test scope upgrade request
    await page.click('[data-testid="request-additional-scopes"]');
    await page.check('[data-testid="google-drive-scope"]');
    await page.click('[data-testid="request-scope-upgrade"]');
    
    await expect(page.locator('[data-testid="scope-upgrade-requested"]')).toBeVisible();
    
    await IntegrationTestUtils.takeScreenshot(page, 'oauth-providers-complete');
  });

  // TC611: File Upload and Storage Integration
  test('TC611: Test file upload integrations with cloud storage', async ({ page }) => {
    await page.goto('/integrations/file-storage');
    
    // Configure AWS S3 integration
    await page.click('[data-testid="setup-aws-s3"]');
    await page.fill('[data-testid="s3-bucket-name"]', 'heartconnect-uploads-test');
    await page.fill('[data-testid="s3-region"]', 'us-east-1');
    await page.fill('[data-testid="aws-access-key"]', 'AKIATEST123456789');
    await page.fill('[data-testid="aws-secret-key"]', 'test_aws_secret_key_123456789');
    
    // Test S3 connection
    await IntegrationTestUtils.mockExternalAPI(page, 's3/list-buckets', {
      Buckets: [
        {
          Name: 'heartconnect-uploads-test',
          CreationDate: '2024-01-01T00:00:00.000Z'
        }
      ]
    });
    
    await page.click('[data-testid="test-s3-connection"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 's3/list-buckets');
    await expect(page.locator('[data-testid="s3-connection-success"]')).toBeVisible();
    
    // Configure file upload settings
    await page.click('[data-testid="configure-upload-settings"]');
    await page.fill('[data-testid="max-file-size"]', '10'); // 10MB
    await page.check('[data-testid="allow-image-uploads"]');
    await page.check('[data-testid="allow-document-uploads"]');
    await page.check('[data-testid="allow-audio-uploads"]');
    
    // Allowed file types
    await page.fill('[data-testid="image-extensions"]', 'jpg,jpeg,png,gif,webp');
    await page.fill('[data-testid="document-extensions"]', 'pdf,doc,docx,txt');
    await page.fill('[data-testid="audio-extensions"]', 'mp3,wav,m4a');
    
    await page.click('[data-testid="save-upload-settings"]');
    await expect(page.locator('[data-testid="upload-settings-saved"]')).toBeVisible();
    
    // Test file upload to S3
    await page.click('[data-testid="test-file-upload"]');
    
    // Test image upload
    await page.setInputFiles('[data-testid="test-upload-input"]', {
      name: 'profile-photo.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from('fake image content')
    });
    
    await IntegrationTestUtils.mockExternalAPI(page, 's3/put-object', {
      ETag: '"d41d8cd98f00b204e9800998ecf8427e"',
      Location: 'https://heartconnect-uploads-test.s3.amazonaws.com/profile-photo.jpg'
    });
    
    await page.click('[data-testid="upload-to-s3"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 's3/put-object');
    
    await expect(page.locator('[data-testid="s3-upload-success"]')).toBeVisible();
    await expect(page.locator('[data-testid="uploaded-file-url"]')).toContainText('s3.amazonaws.com');
    
    // Test file virus scanning
    await page.click('[data-testid="setup-virus-scanning"]');
    await page.check('[data-testid="enable-virus-scanning"]');
    await page.selectOption('[data-testid="scanning-service"]', 'clamav');
    
    await page.click('[data-testid="save-virus-scanning"]');
    
    // Test upload with virus scanning
    await page.setInputFiles('[data-testid="virus-scan-upload"]', {
      name: 'test-document.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('test pdf content')
    });
    
    // Mock virus scan result
    await IntegrationTestUtils.mockExternalAPI(page, 'antivirus/scan', {
      scan_result: 'clean',
      scan_id: 'scan_123456',
      threats_found: 0
    });
    
    await page.click('[data-testid="upload-with-scan"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'antivirus/scan');
    
    await expect(page.locator('[data-testid="virus-scan-clean"]')).toBeVisible();
    await expect(page.locator('[data-testid="upload-after-scan-success"]')).toBeVisible();
    
    // Configure CDN integration
    await page.click('[data-testid="setup-cdn"]');
    await page.fill('[data-testid="cdn-domain"]', 'cdn.heartconnect.com');
    await page.fill('[data-testid="cdn-api-key"]', 'test_cdn_api_key');
    
    await page.click('[data-testid="test-cdn-integration"]');
    await expect(page.locator('[data-testid="cdn-configured"]')).toBeVisible();
    
    // Test image processing pipeline
    await page.click('[data-testid="setup-image-processing"]');
    await page.check('[data-testid="auto-resize-images"]');
    await page.fill('[data-testid="max-image-width"]', '1200');
    await page.fill('[data-testid="max-image-height"]', '1200');
    await page.check('[data-testid="generate-thumbnails"]');
    await page.fill('[data-testid="thumbnail-sizes"]', '150x150,300x300');
    
    await page.click('[data-testid="save-image-processing"]');
    await expect(page.locator('[data-testid="image-processing-configured"]')).toBeVisible();
    
    await IntegrationTestUtils.takeScreenshot(page, 'file-storage-integration');
  });

  // TC612: Real-time Communication Integration (WebSocket/Socket.IO)
  test('TC612: Test real-time communication integrations', async ({ page }) => {
    await page.goto('/integrations/real-time-communication');
    
    // Configure WebSocket server
    await page.click('[data-testid="setup-websocket-server"]');
    await page.fill('[data-testid="websocket-port"]', '3001');
    await page.check('[data-testid="enable-ssl"]');
    await page.fill('[data-testid="ssl-cert-path"]', '/path/to/ssl/cert.pem');
    await page.fill('[data-testid="ssl-key-path"]', '/path/to/ssl/key.pem');
    
    await page.click('[data-testid="start-websocket-server"]');
    
    // Mock WebSocket connection
    await page.evaluate(() => {
      window.testWebSocket = {
        readyState: 1, // OPEN
        send: function(data) {
          this.sentMessages = this.sentMessages || [];
          this.sentMessages.push(data);
        },
        addEventListener: function(event, handler) {
          this.listeners = this.listeners || {};
          this.listeners[event] = handler;
        }
      };
      
      window.WebSocket = function(url) {
        return window.testWebSocket;
      };
    });
    
    await expect(page.locator('[data-testid="websocket-server-running"]')).toBeVisible();
    
    // Test real-time messaging
    await page.click('[data-testid="test-real-time-messaging"]');
    
    // Simulate connecting to WebSocket
    await page.evaluate(() => {
      const ws = new WebSocket('ws://localhost:3001');
      window.messageSocket = ws;
    });
    
    // Test sending real-time message
    await page.fill('[data-testid="test-message"]', 'Hello! This is a real-time test message.');
    await page.click('[data-testid="send-real-time-message"]');
    
    // Verify message was sent through WebSocket
    const sentMessages = await page.evaluate(() => window.testWebSocket.sentMessages || []);
    expect(sentMessages.length).toBeGreaterThan(0);
    
    // Test real-time notifications
    await page.click('[data-testid="test-real-time-notifications"]');
    
    // Simulate incoming notification
    await page.evaluate(() => {
      const notification = {
        type: 'new_match',
        data: {
          matchId: 'match_123',
          userName: 'Sarah Johnson',
          compatibilityScore: 85
        },
        timestamp: Date.now()
      };
      
      if (window.testWebSocket.listeners && window.testWebSocket.listeners.message) {
        window.testWebSocket.listeners.message({
          data: JSON.stringify(notification)
        });
      }
    });
    
    await page.waitForTimeout(1000);
    await expect(page.locator('[data-testid="real-time-notification"]')).toBeVisible();
    await expect(page.locator('[data-testid="notification-content"]')).toContainText('new_match');
    
    // Configure Socket.IO integration
    await page.click('[data-testid="setup-socketio"]');
    await page.check('[data-testid="enable-socketio"]');
    await page.fill('[data-testid="socketio-port"]', '3002');
    await page.check('[data-testid="enable-cors"]');
    await page.fill('[data-testid="cors-origins"]', 'http://localhost:3000,https://app.heartconnect.com');
    
    // Mock Socket.IO
    await page.evaluate(() => {
      window.io = function(url, options) {
        return {
          on: function(event, callback) {
            this.listeners = this.listeners || {};
            this.listeners[event] = callback;
          },
          emit: function(event, data) {
            this.emittedEvents = this.emittedEvents || [];
            this.emittedEvents.push({ event, data });
          },
          connect: function() {
            if (this.listeners && this.listeners.connect) {
              this.listeners.connect();
            }
          }
        };
      };
    });
    
    await page.click('[data-testid="test-socketio-connection"]');
    
    // Simulate Socket.IO connection
    await page.evaluate(() => {
      const socket = io('http://localhost:3002');
      window.testSocket = socket;
      socket.connect();
    });
    
    await expect(page.locator('[data-testid="socketio-connected"]')).toBeVisible();
    
    // Test Socket.IO rooms for private conversations
    await page.click('[data-testid="test-private-rooms"]');
    await page.fill('[data-testid="room-id"]', 'conversation_123');
    await page.click('[data-testid="join-room"]');
    
    // Simulate joining room
    await page.evaluate(() => {
      if (window.testSocket) {
        window.testSocket.emit('join_room', 'conversation_123');
      }
    });
    
    const emittedEvents = await page.evaluate(() => window.testSocket?.emittedEvents || []);
    expect(emittedEvents.some(event => event.event === 'join_room')).toBe(true);
    
    // Test presence indicators
    await page.click('[data-testid="test-presence-indicators"]');
    
    // Simulate user online status
    await page.evaluate(() => {
      const presenceData = {
        userId: 'user_123',
        status: 'online',
        lastSeen: Date.now()
      };
      
      if (window.testSocket && window.testSocket.listeners && window.testSocket.listeners.user_presence) {
        window.testSocket.listeners.user_presence(presenceData);
      }
    });
    
    await page.waitForTimeout(500);
    await expect(page.locator('[data-testid="user-online-indicator"]')).toBeVisible();
    
    await IntegrationTestUtils.takeScreenshot(page, 'real-time-communication-complete');
  });

  // TC613: Database Integration Testing
  test('TC613: Test database connections and integrations', async ({ page }) => {
    await page.goto('/integrations/database-connections');
    
    // Test primary database connection
    await page.click('[data-testid="test-primary-database"]');
    await expect(page.locator('[data-testid="primary-db-status"]')).toContainText('Connected');
    await expect(page.locator('[data-testid="db-latency"]')).toContainText(/\d+ms/);
    
    // Test read replica connection
    await page.click('[data-testid="test-read-replica"]');
    await expect(page.locator('[data-testid="read-replica-status"]')).toContainText('Connected');
    
    // Configure Redis cache
    await page.click('[data-testid="setup-redis-cache"]');
    await page.fill('[data-testid="redis-host"]', 'localhost');
    await page.fill('[data-testid="redis-port"]', '6379');
    await page.fill('[data-testid="redis-password"]', 'test_redis_password');
    
    await page.click('[data-testid="test-redis-connection"]');
    
    // Mock Redis connection test
    await IntegrationTestUtils.mockExternalAPI(page, 'redis/ping', {
      status: 'PONG',
      latency: 2
    });
    
    await IntegrationTestUtils.waitForAPIResponse(page, 'redis/ping');
    await expect(page.locator('[data-testid="redis-connected"]')).toBeVisible();
    
    // Test cache operations
    await page.click('[data-testid="test-cache-operations"]');
    
    // Set cache key
    await page.fill('[data-testid="cache-key"]', 'test_user_profile_123');
    await page.fill('[data-testid="cache-value"]', '{"name":"Test User","email":"test@example.com"}');
    await page.fill('[data-testid="cache-ttl"]', '3600');
    
    await page.click('[data-testid="set-cache-value"]');
    await expect(page.locator('[data-testid="cache-set-success"]')).toBeVisible();
    
    // Get cache key
    await page.click('[data-testid="get-cache-value"]');
    await expect(page.locator('[data-testid="cached-value"]')).toContainText('Test User');
    
    // Configure Elasticsearch
    await page.click('[data-testid="setup-elasticsearch"]');
    await page.fill('[data-testid="elasticsearch-url"]', 'http://localhost:9200');
    await page.fill('[data-testid="elasticsearch-username"]', 'elastic');
    await page.fill('[data-testid="elasticsearch-password"]', 'test_elastic_password');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'elasticsearch/cluster/health', {
      cluster_name: 'heartconnect',
      status: 'green',
      timed_out: false,
      number_of_nodes: 1,
      number_of_data_nodes: 1
    });
    
    await page.click('[data-testid="test-elasticsearch-connection"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'elasticsearch/cluster');
    await expect(page.locator('[data-testid="elasticsearch-connected"]')).toBeVisible();
    
    // Test search indexing
    await page.click('[data-testid="test-search-indexing"]');
    
    // Index test document
    const testDocument = {
      id: 'user_profile_123',
      name: 'Test User',
      age: 28,
      interests: ['hiking', 'photography', 'cooking'],
      location: 'San Francisco, CA'
    };
    
    await IntegrationTestUtils.mockExternalAPI(page, 'elasticsearch/profiles/_doc/user_profile_123', {
      _index: 'profiles',
      _type: '_doc',
      _id: 'user_profile_123',
      _version: 1,
      result: 'created'
    });
    
    await page.evaluate((doc) => {
      fetch('/api/elasticsearch/profiles/_doc/user_profile_123', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(doc)
      }).catch(() => {});
    }, testDocument);
    
    await IntegrationTestUtils.waitForAPIResponse(page, 'elasticsearch/profiles');
    await expect(page.locator('[data-testid="document-indexed"]')).toBeVisible();
    
    // Test search functionality
    await page.click('[data-testid="test-search-query"]');
    await page.fill('[data-testid="search-query"]', 'hiking photography');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'elasticsearch/profiles/_search', {
      took: 5,
      timed_out: false,
      hits: {
        total: { value: 1 },
        max_score: 1.5,
        hits: [
          {
            _index: 'profiles',
            _id: 'user_profile_123',
            _score: 1.5,
            _source: testDocument
          }
        ]
      }
    });
    
    await page.click('[data-testid="execute-search"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'elasticsearch/profiles/_search');
    
    await expect(page.locator('[data-testid="search-results"]')).toBeVisible();
    await expect(page.locator('[data-testid="search-result-count"]')).toContainText('1');
    
    await IntegrationTestUtils.takeScreenshot(page, 'database-integration-complete');
  });

  // TC614: Monitoring and Logging Integration
  test('TC614: Configure monitoring and logging service integrations', async ({ page }) => {
    await page.goto('/integrations/monitoring-logging');
    
    // Configure New Relic monitoring
    await page.click('[data-testid="setup-new-relic"]');
    await page.fill('[data-testid="new-relic-license-key"]', 'test_new_relic_license_key_123456789');
    await page.fill('[data-testid="new-relic-app-name"]', 'HeartConnect-Production');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'newrelic/applications', {
      applications: [
        {
          id: 123456789,
          name: 'HeartConnect-Production',
          health_status: 'green',
          reporting: true
        }
      ]
    });
    
    await page.click('[data-testid="test-new-relic-connection"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'newrelic/applications');
    await expect(page.locator('[data-testid="new-relic-connected"]')).toBeVisible();
    
    // Configure Sentry error tracking
    await page.click('[data-testid="setup-sentry"]');
    await page.fill('[data-testid="sentry-dsn"]', 'https://test@sentry.io/123456');
    await page.fill('[data-testid="sentry-environment"]', 'production');
    await page.fill('[data-testid="sentry-release"]', 'heartconnect@1.0.0');
    
    // Test Sentry error reporting
    await page.click('[data-testid="test-sentry-error"]');
    
    // Mock Sentry client
    await page.evaluate(() => {
      window.Sentry = {
        captureException: function(error) {
          window.sentryCapturedErrors = window.sentryCapturedErrors || [];
          window.sentryCapturedErrors.push(error);
        },
        captureMessage: function(message, level) {
          window.sentryCapturedMessages = window.sentryCapturedMessages || [];
          window.sentryCapturedMessages.push({ message, level });
        }
      };
    });
    
    await page.click('[data-testid="trigger-test-error"]');
    
    const capturedErrors = await page.evaluate(() => window.sentryCapturedErrors || []);
    expect(capturedErrors.length).toBeGreaterThan(0);
    
    await expect(page.locator('[data-testid="sentry-error-captured"]')).toBeVisible();
    
    // Configure DataDog monitoring
    await page.click('[data-testid="setup-datadog"]');
    await page.fill('[data-testid="datadog-api-key"]', 'test_datadog_api_key_123456789');
    await page.fill('[data-testid="datadog-app-key"]', 'test_datadog_app_key_123456789');
    await page.selectOption('[data-testid="datadog-site"]', 'datadoghq.com');
    
    await IntegrationTestUtils.mockExternalAPI(page, 'datadoghq/api/v1/validate', {
      valid: true
    });
    
    await page.click('[data-testid="test-datadog-connection"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'datadoghq/api');
    await expect(page.locator('[data-testid="datadog-connected"]')).toBeVisible();
    
    // Configure custom metrics
    await page.click('[data-testid="setup-custom-metrics"]');
    
    const customMetrics = [
      { name: 'user_registrations', description: 'Number of new user registrations' },
      { name: 'matches_created', description: 'Number of matches created' },
      { name: 'messages_sent', description: 'Number of messages sent' },
      { name: 'sessions_booked', description: 'Number of coaching sessions booked' }
    ];
    
    for (const metric of customMetrics) {
      await page.click('[data-testid="add-custom-metric"]');
      await page.fill('[data-testid="metric-name"]', metric.name);
      await page.fill('[data-testid="metric-description"]', metric.description);
      await page.selectOption('[data-testid="metric-type"]', 'counter');
      await page.click('[data-testid="save-custom-metric"]');
    }
    
    await expect(page.locator('[data-testid="custom-metrics-configured"]')).toBeVisible();
    
    // Test log aggregation with ELK stack
    await page.click('[data-testid="setup-elk-stack"]');
    
    // Elasticsearch configuration (for log storage)
    await page.fill('[data-testid="elk-elasticsearch-host"]', 'http://localhost:9200');
    
    // Logstash configuration (for log processing)
    await page.fill('[data-testid="logstash-host"]', 'localhost');
    await page.fill('[data-testid="logstash-port"]', '5044');
    
    // Kibana configuration (for log visualization)
    await page.fill('[data-testid="kibana-url"]', 'http://localhost:5601');
    
    await page.click('[data-testid="test-elk-stack"]');
    await expect(page.locator('[data-testid="elk-stack-configured"]')).toBeVisible();
    
    // Configure alerting rules
    await page.click('[data-testid="setup-alerting"]');
    
    // High error rate alert
    await page.click('[data-testid="add-alert-rule"]');
    await page.fill('[data-testid="alert-name"]', 'High Error Rate');
    await page.fill('[data-testid="alert-condition"]', 'error_rate > 5% for 5 minutes');
    await page.selectOption('[data-testid="alert-severity"]', 'critical');
    await page.fill('[data-testid="alert-notification-email"]', 'alerts@heartconnect.com');
    await page.click('[data-testid="save-alert-rule"]');
    
    // Database connection alert
    await page.click('[data-testid="add-alert-rule"]');
    await page.fill('[data-testid="alert-name"]', 'Database Connection Down');
    await page.fill('[data-testid="alert-condition"]', 'database_connection_failed');
    await page.selectOption('[data-testid="alert-severity"]', 'critical');
    await page.check('[data-testid="send-slack-notification"]');
    await page.fill('[data-testid="slack-webhook-url"]', 'https://hooks.slack.com/services/test/webhook/url');
    await page.click('[data-testid="save-alert-rule"]');
    
    await expect(page.locator('[data-testid="alert-rules-configured"]')).toBeVisible();
    
    // Test alert notification
    await page.click('[data-testid="test-alert-notification"]');
    await page.selectOption('[data-testid="test-alert-select"]', 'High Error Rate');
    await page.click('[data-testid="trigger-test-alert"]');
    
    await expect(page.locator('[data-testid="test-alert-sent"]')).toBeVisible();
    
    await IntegrationTestUtils.takeScreenshot(page, 'monitoring-logging-complete');
  });

  // TC615: API Documentation and Testing Integration
  test('TC615: Set up API documentation and testing tools', async ({ page }) => {
    await page.goto('/integrations/api-documentation');
    
    // Configure Swagger/OpenAPI documentation
    await page.click('[data-testid="setup-swagger"]');
    await page.fill('[data-testid="api-title"]', 'HeartConnect API');
    await page.fill('[data-testid="api-version"]', '1.0.0');
    await page.fill('[data-testid="api-description"]', 'RESTful API for HeartConnect relationship platform');
    await page.fill('[data-testid="api-base-url"]', 'https://api.heartconnect.com');
    
    // Configure API endpoints documentation
    await page.click('[data-testid="configure-endpoints"]');
    
    const apiEndpoints = [
      { path: '/api/auth/login', method: 'POST', description: 'User authentication' },
      { path: '/api/users/profile', method: 'GET', description: 'Get user profile' },
      { path: '/api/matches/discover', method: 'GET', description: 'Discover potential matches' },
      { path: '/api/messages', method: 'POST', description: 'Send message to match' }
    ];
    
    for (const endpoint of apiEndpoints) {
      await page.click('[data-testid="add-api-endpoint"]');
      await page.fill('[data-testid="endpoint-path"]', endpoint.path);
      await page.selectOption('[data-testid="endpoint-method"]', endpoint.method);
      await page.fill('[data-testid="endpoint-description"]', endpoint.description);
      await page.click('[data-testid="save-endpoint"]');
    }
    
    await expect(page.locator('[data-testid="endpoints-documented"]')).toBeVisible();
    
    // Generate OpenAPI specification
    await page.click('[data-testid="generate-openapi-spec"]');
    await page.waitForSelector('[data-testid="openapi-spec-generated"]', { timeout: 10000 });
    
    await expect(page.locator('[data-testid="openapi-spec-preview"]')).toBeVisible();
    await expect(page.locator('[data-testid="spec-version"]')).toContainText('3.0.0');
    
    // Configure Postman integration
    await page.click('[data-testid="setup-postman"]');
    await page.fill('[data-testid="postman-api-key"]', 'PMAK-test-postman-api-key-123456');
    await page.fill('[data-testid="postman-workspace-id"]', 'test-workspace-id-123');
    
    // Export API collection to Postman
    await IntegrationTestUtils.mockExternalAPI(page, 'postman/collections', {
      collection: {
        id: 'test-collection-id-456',
        name: 'HeartConnect API Collection',
        uid: 'test-uid-789'
      }
    });
    
    await page.click('[data-testid="export-to-postman"]');
    await IntegrationTestUtils.waitForAPIResponse(page, 'postman/collections');
    
    await expect(page.locator('[data-testid="postman-collection-created"]')).toBeVisible();
    await expect(page.locator('[data-testid="collection-url"]')).toContainText('postman.com');
    
    // Configure automated API testing
    await page.click('[data-testid="setup-api-testing"]');
    
    // Newman (Postman CLI) configuration
    await page.check('[data-testid="enable-newman-testing"]');
    await page.fill('[data-testid="test-environment-url"]', 'https://staging-api.heartconnect.com');
    
    // Jest API testing configuration
    await page.check('[data-testid="enable-jest-api-tests"]');
    await page.fill('[data-testid="jest-test-timeout"]', '30000');
    
    await page.click('[data-testid="save-testing-config"]');
    await expect(page.locator('[data-testid="api-testing-configured"]')).toBeVisible();
    
    // Run API test suite
    await page.click('[data-testid="run-api-tests"]');
    await page.waitForSelector('[data-testid="api-tests-running"]', { timeout: 5000 });
    
    // Mock test results
    await page.evaluate(() => {
      setTimeout(() => {
        const testResults = {
          totalTests: 25,
          passedTests: 23,
          failedTests: 2,
          duration: '45.2s',
          coverage: '87%'
        };
        
        window.dispatchEvent(new CustomEvent('api-tests-complete', {
          detail: testResults
        }));
      }, 3000);
    });
    
    await page.waitForSelector('[data-testid="api-tests-complete"]', { timeout: 10000 });
    
    await expect(page.locator('[data-testid="test-results-summary"]')).toBeVisible();
    await expect(page.locator('[data-testid="passed-tests-count"]')).toContainText('23');
    await expect(page.locator('[data-testid="failed-tests-count"]')).toContainText('2');
    await expect(page.locator('[data-testid="test-coverage"]')).toContainText('87%');
    
    // Configure API load testing
    await page.click('[data-testid="setup-load-testing"]');
    await page.fill('[data-testid="concurrent-users"]', '100');
    await page.fill('[data-testid="test-duration"]', '300'); // 5 minutes
    await page.fill('[data-testid="ramp-up-time"]', '60'); // 1 minute
    
    // Select endpoints for load testing
    await page.check('[data-testid="load-test-auth-endpoint"]');
    await page.check('[data-testid="load-test-matches-endpoint"]');
    await page.check('[data-testid="load-test-messages-endpoint"]');
    
    await page.click('[data-testid="save-load-test-config"]');
    
    // Start load test
    await page.click('[data-testid="start-load-test"]');
    await page.waitForSelector('[data-testid="load-test-running"]', { timeout: 5000 });
    
    // Mock load test results
    await page.evaluate(() => {
      setTimeout(() => {
        const loadTestResults = {
          totalRequests: 15000,
          successfulRequests: 14850,
          failedRequests: 150,
          averageResponseTime: '245ms',
          p95ResponseTime: '580ms',
          maxResponseTime: '1.2s',
          requestsPerSecond: 125.5,
          errorRate: '1.0%'
        };
        
        window.dispatchEvent(new CustomEvent('load-test-complete', {
          detail: loadTestResults
        }));
      }, 5000);
    });
    
    await page.waitForSelector('[data-testid="load-test-complete"]', { timeout: 15000 });
    
    await expect(page.locator('[data-testid="load-test-results"]')).toBeVisible();
    await expect(page.locator('[data-testid="total-requests"]')).toContainText('15000');
    await expect(page.locator('[data-testid="average-response-time"]')).toContainText('245ms');
    await expect(page.locator('[data-testid="requests-per-second"]')).toContainText('125.5');
    
    await IntegrationTestUtils.takeScreenshot(page, 'api-documentation-testing');
  });

  // TC616: Integration Health Monitoring and Alerting
  test('TC616: Monitor integration health and set up alerting', async ({ page }) => {
    await page.goto('/integrations/health-monitoring');
    
    // View integration health dashboard
    await expect(page.locator('[data-testid="integration-health-dashboard"]')).toBeVisible();
    
    // Check status of all integrations
    const integrationServices = [
      'stripe-payments', 'sendgrid-email', 'twilio-sms', 'google-calendar',
      'zoom-meetings', 'aws-s3', 'redis-cache', 'elasticsearch-search'
    ];
    
    for (const service of integrationServices) {
      await expect(page.locator(`[data-testid="${service}-status"]`)).toBeVisible();
      const status = await page.locator(`[data-testid="${service}-status"]`).textContent();
      expect(status).toMatch(/(healthy|degraded|unhealthy)/);
    }
    
    // Configure health check settings
    await page.click('[data-testid="configure-health-checks"]');
    
    // Set up health check intervals
    await page.fill('[data-testid="health-check-interval"]', '300'); // 5 minutes
    await page.fill('[data-testid="timeout-threshold"]', '30'); // 30 seconds
    await page.fill('[data-testid="failure-threshold"]', '3'); // 3 consecutive failures
    
    await page.click('[data-testid="save-health-check-settings"]');
    await expect(page.locator('[data-testid="health-check-settings-saved"]')).toBeVisible();
    
    // Test integration failures and recovery
    await page.click('[data-testid="simulate-integration-failure"]');
    await page.selectOption('[data-testid="failing-service"]', 'stripe-payments');
    await page.click('[data-testid="trigger-failure"]');
    
    await page.waitForTimeout(2000);
    await expect(page.locator('[data-testid="stripe-payments-status"]')).toContainText('unhealthy');
    await expect(page.locator('[data-testid="integration-failure-alert"]')).toBeVisible();
    
    // Test automatic failover
    await page.click('[data-testid="test-failover"]');
    await expect(page.locator('[data-testid="failover-activated"]')).toBeVisible();
    await expect(page.locator('[data-testid="backup-service-active"]')).toBeVisible();
    
    // Configure integration monitoring alerts
    await page.click('[data-testid="setup-integration-alerts"]');
    
    // Service downtime alert
    await page.click('[data-testid="add-integration-alert"]');
    await page.fill('[data-testid="alert-name"]', 'Payment Service Down');
    await page.selectOption('[data-testid="monitored-service"]', 'stripe-payments');
    await page.selectOption('[data-testid="alert-condition"]', 'service-unhealthy');
    await page.fill('[data-testid="alert-threshold"]', '5'); // 5 minutes
    await page.fill('[data-testid="notification-email"]', 'integrations@heartconnect.com');
    await page.check('[data-testid="send-slack-alert"]');
    await page.click('[data-testid="save-integration-alert"]');
    
    // High latency alert
    await page.click('[data-testid="add-integration-alert"]');
    await page.fill('[data-testid="alert-name"]', 'High API Latency');
    await page.selectOption('[data-testid="monitored-service"]', 'all-services');
    await page.selectOption('[data-testid="alert-condition"]', 'high-latency');
    await page.fill('[data-testid="latency-threshold"]', '2000'); // 2 seconds
    await page.fill('[data-testid="notification-email"]', 'performance@heartconnect.com');
    await page.click('[data-testid="save-integration-alert"]');
    
    await expect(page.locator('[data-testid="integration-alerts-configured"]')).toBeVisible();
    
    // View integration metrics and trends
    await page.click('[data-testid="view-integration-metrics"]');
    
    await expect(page.locator('[data-testid="integration-uptime-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="response-time-trends"]')).toBeVisible();
    await expect(page.locator('[data-testid="error-rate-metrics"]')).toBeVisible();
    await expect(page.locator('[data-testid="throughput-statistics"]')).toBeVisible();
    
    // Generate integration health report
    await page.click('[data-testid="generate-health-report"]');
    await page.selectOption('[data-testid="report-period"]', 'last-30-days');
    await page.check('[data-testid="include-uptime-stats"]');
    await page.check('[data-testid="include-performance-metrics"]');
    await page.check('[data-testid="include-error-analysis"]');
    await page.check('[data-testid="include-cost-analysis"]');
    
    await page.click('[data-testid="create-health-report"]');
    await page.waitForSelector('[data-testid="health-report-generated"]', { timeout: 10000 });
    
    await expect(page.locator('[data-testid="report-download-link"]')).toBeVisible();
    await expect(page.locator('[data-testid="report-summary-stats"]')).toBeVisible();
    
    // Test integration recovery
    await page.click('[data-testid="test-integration-recovery"]');
    await page.selectOption('[data-testid="recovering-service"]', 'stripe-payments');
    await page.click('[data-testid="simulate-recovery"]');
    
    await page.waitForTimeout(3000);
    await expect(page.locator('[data-testid="stripe-payments-status"]')).toContainText('healthy');
    await expect(page.locator('[data-testid="integration-recovery-alert"]')).toBeVisible();
    
    // Configure integration backup and disaster recovery
    await page.click('[data-testid="setup-disaster-recovery"]');
    
    // Configure backup integrations
    await page.click('[data-testid="add-backup-integration"]');
    await page.selectOption('[data-testid="primary-service"]', 'stripe-payments');
    await page.selectOption('[data-testid="backup-service"]', 'paypal-payments');
    await page.check('[data-testid="auto-failover"]');
    await page.fill('[data-testid="failover-delay"]', '300'); // 5 minutes
    await page.click('[data-testid="save-backup-integration"]');
    
    await expect(page.locator('[data-testid="disaster-recovery-configured"]')).toBeVisible();
    
    await IntegrationTestUtils.takeScreenshot(page, 'integration-health-monitoring');
  });
});