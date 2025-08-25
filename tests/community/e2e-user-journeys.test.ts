/**
 * End-to-End User Journey Tests
 * Tests complete user workflows for anonymous community features using Playwright
 */

import { test, expect, Page, Browser } from '@playwright/test';
import { AuthUtils, DataUtils, PerformanceUtils } from '../utils/test-utils';

interface TestContext {
  browser: Browser;
  page1: Page;
  page2: Page;
  authUtils1: AuthUtils;
  authUtils2: AuthUtils;
  dataUtils1: DataUtils;
  dataUtils2: DataUtils;
  perfUtils: PerformanceUtils;
}

test.describe('End-to-End Anonymous Community User Journeys', () => {
  let context: TestContext;

  test.beforeAll(async ({ browser }) => {
    // Set up two browser contexts for multi-user testing
    const context1 = await browser.newContext();
    const context2 = await browser.newContext();
    
    const page1 = await context1.newPage();
    const page2 = await context2.newPage();

    context = {
      browser,
      page1,
      page2,
      authUtils1: new AuthUtils(page1),
      authUtils2: new AuthUtils(page2),
      dataUtils1: new DataUtils(page1),
      dataUtils2: new DataUtils(page2),
      perfUtils: new PerformanceUtils(page1)
    };
  });

  test.afterAll(async () => {
    await context.page1.close();
    await context.page2.close();
  });

  test.describe('Anonymous Identity Creation and Management', () => {
    test('should create anonymous identity and display masked information', async () => {
      // Navigate to anonymous messaging
      await context.page1.goto('/community/anonymous');

      // Should prompt for anonymous identity creation
      await expect(context.page1.getByText('Create Anonymous Identity')).toBeVisible();
      
      // Click create identity button
      await context.page1.getByRole('button', { name: 'Create Anonymous Identity' }).click();

      // Should show loading state
      await expect(context.page1.getByText('Creating identity...')).toBeVisible();

      // Wait for identity creation to complete
      await expect(context.page1.getByText('Anonymous ID:')).toBeVisible({ timeout: 10000 });
      
      // Should display masked anonymous ID
      const anonymousIdElement = context.page1.locator('[data-testid="anonymous-id-display"]');
      await expect(anonymousIdElement).toBeVisible();
      
      const anonymousIdText = await anonymousIdElement.textContent();
      expect(anonymousIdText).toMatch(/anon_\*\*\*_\*\*\*/);

      // Should show expiration information
      await expect(context.page1.getByText('Expires in:')).toBeVisible();
      
      // Should display available capabilities
      await expect(context.page1.getByText('Available Features:')).toBeVisible();
      await expect(context.page1.getByText('Anonymous Messaging')).toBeVisible();
    });

    test('should handle identity creation errors gracefully', async () => {
      // Simulate network error by intercepting request
      await context.page1.route('**/api/anonymous/identity', (route) => {
        route.abort('failed');
      });

      await context.page1.goto('/community/anonymous');
      await context.page1.getByRole('button', { name: 'Create Anonymous Identity' }).click();

      // Should display error message
      await expect(context.page1.getByText('Failed to create anonymous identity')).toBeVisible();
      await expect(context.page1.getByText('Please try again')).toBeVisible();
      
      // Should show retry button
      await expect(context.page1.getByRole('button', { name: 'Retry' })).toBeVisible();

      // Clear route interception
      await context.page1.unroute('**/api/anonymous/identity');
    });

    test('should validate identity expiration warnings', async () => {
      await context.page1.goto('/community/anonymous');
      await context.page1.getByRole('button', { name: 'Create Anonymous Identity' }).click();

      // Wait for identity creation
      await expect(context.page1.getByText('Anonymous ID:')).toBeVisible({ timeout: 10000 });

      // Should show time remaining
      const expirationElement = context.page1.locator('[data-testid="expiration-timer"]');
      await expect(expirationElement).toBeVisible();
      
      const expirationText = await expirationElement.textContent();
      expect(expirationText).toMatch(/\d{1,2}h \d{1,2}m/);

      // Should show warning when expiration is near (simulate by setting short expiration)
      await context.page1.evaluate(() => {
        // Mock short expiration time
        const event = new CustomEvent('identityExpiring', { detail: { minutesLeft: 5 } });
        window.dispatchEvent(event);
      });

      await expect(context.page1.getByText('Identity expires soon')).toBeVisible();
      await expect(context.page1.getByRole('button', { name: 'Renew Identity' })).toBeVisible();
    });
  });

  test.describe('Anonymous Conversation Creation', () => {
    test('should create anonymous conversation between two users', async () => {
      // User 1 creates anonymous identity
      await context.page1.goto('/community/anonymous');
      await context.page1.getByRole('button', { name: 'Create Anonymous Identity' }).click();
      await expect(context.page1.getByText('Anonymous ID:')).toBeVisible({ timeout: 10000 });

      // User 2 creates anonymous identity  
      await context.page2.goto('/community/anonymous');
      await context.page2.getByRole('button', { name: 'Create Anonymous Identity' }).click();
      await expect(context.page2.getByText('Anonymous ID:')).toBeVisible({ timeout: 10000 });

      // User 1 starts new conversation
      await context.page1.getByRole('button', { name: 'Start New Conversation' }).click();
      
      // Should show conversation creation modal
      await expect(context.page1.getByText('Create New Conversation')).toBeVisible();
      
      // Select conversation type
      await context.page1.getByRole('combobox', { name: 'Conversation Type' }).selectOption('anonymous_match');
      
      // Set expiration
      await context.page1.getByRole('combobox', { name: 'Expires In' }).selectOption('24h');
      
      // Create conversation
      await context.page1.getByRole('button', { name: 'Create Conversation' }).click();
      
      // Should generate conversation code
      await expect(context.page1.getByText('Conversation Code:')).toBeVisible();
      
      const conversationCodeElement = context.page1.locator('[data-testid="conversation-code"]');
      await expect(conversationCodeElement).toBeVisible();
      
      const conversationCode = await conversationCodeElement.textContent();
      expect(conversationCode).toMatch(/^CONV[A-Z0-9]{8}$/);

      // User 2 joins conversation using the code
      await context.page2.getByRole('button', { name: 'Join Conversation' }).click();
      await context.page2.getByPlaceholder('Enter conversation code').fill(conversationCode!);
      await context.page2.getByRole('button', { name: 'Join' }).click();
      
      // Both users should now be in the conversation
      await expect(context.page1.getByText('Connected to conversation')).toBeVisible();
      await expect(context.page2.getByText('Connected to conversation')).toBeVisible();
      
      // Should show participant count
      await expect(context.page1.getByText('2 participants')).toBeVisible();
      await expect(context.page2.getByText('2 participants')).toBeVisible();
    });

    test('should handle invalid conversation codes', async () => {
      await context.page1.goto('/community/anonymous');
      await context.page1.getByRole('button', { name: 'Create Anonymous Identity' }).click();
      await expect(context.page1.getByText('Anonymous ID:')).toBeVisible({ timeout: 10000 });

      // Try to join with invalid code
      await context.page1.getByRole('button', { name: 'Join Conversation' }).click();
      await context.page1.getByPlaceholder('Enter conversation code').fill('INVALID123');
      await context.page1.getByRole('button', { name: 'Join' }).click();
      
      // Should show error message
      await expect(context.page1.getByText('Invalid conversation code')).toBeVisible();
      await expect(context.page1.getByText('Please check the code and try again')).toBeVisible();
    });

    test('should prevent joining expired conversations', async () => {
      // This test would require setting up an expired conversation
      // For now, we simulate the error condition
      await context.page1.goto('/community/anonymous');
      await context.page1.getByRole('button', { name: 'Create Anonymous Identity' }).click();
      await expect(context.page1.getByText('Anonymous ID:')).toBeVisible({ timeout: 10000 });

      // Mock expired conversation response
      await context.page1.route('**/api/conversations/join', (route) => {
        route.fulfill({
          status: 410,
          body: JSON.stringify({ error: 'Conversation has expired' })
        });
      });

      await context.page1.getByRole('button', { name: 'Join Conversation' }).click();
      await context.page1.getByPlaceholder('Enter conversation code').fill('EXPIRED123');
      await context.page1.getByRole('button', { name: 'Join' }).click();
      
      await expect(context.page1.getByText('Conversation has expired')).toBeVisible();
    });
  });

  test.describe('Anonymous Messaging Flow', () => {
    test('should send and receive encrypted messages', async () => {
      // Set up two users in a conversation (reuse setup from previous test)
      await context.page1.goto('/community/anonymous');
      await context.page1.getByRole('button', { name: 'Create Anonymous Identity' }).click();
      await expect(context.page1.getByText('Anonymous ID:')).toBeVisible({ timeout: 10000 });

      await context.page2.goto('/community/anonymous');
      await context.page2.getByRole('button', { name: 'Create Anonymous Identity' }).click();
      await expect(context.page2.getByText('Anonymous ID:')).toBeVisible({ timeout: 10000 });

      // Create conversation
      await context.page1.getByRole('button', { name: 'Start New Conversation' }).click();
      await context.page1.getByRole('combobox', { name: 'Conversation Type' }).selectOption('anonymous_match');
      await context.page1.getByRole('button', { name: 'Create Conversation' }).click();
      
      const conversationCode = await context.page1.locator('[data-testid="conversation-code"]').textContent();
      
      // User 2 joins
      await context.page2.getByRole('button', { name: 'Join Conversation' }).click();
      await context.page2.getByPlaceholder('Enter conversation code').fill(conversationCode!);
      await context.page2.getByRole('button', { name: 'Join' }).click();
      
      await expect(context.page1.getByText('Connected to conversation')).toBeVisible();
      await expect(context.page2.getByText('Connected to conversation')).toBeVisible();

      // User 1 sends a message
      const message1 = 'Hello! This is an anonymous message from user 1.';
      await context.page1.getByPlaceholder('Type your message...').fill(message1);
      await context.page1.getByRole('button', { name: 'Send' }).click();
      
      // Message should appear in both users' chat interfaces
      await expect(context.page1.getByText(message1)).toBeVisible();
      await expect(context.page2.getByText(message1)).toBeVisible({ timeout: 5000 });
      
      // User 2 replies
      const message2 = 'Hi there! Nice to meet you anonymously!';
      await context.page2.getByPlaceholder('Type your message...').fill(message2);
      await context.page2.getByRole('button', { name: 'Send' }).click();
      
      // Reply should appear for both users
      await expect(context.page1.getByText(message2)).toBeVisible({ timeout: 5000 });
      await expect(context.page2.getByText(message2)).toBeVisible();
      
      // Should show message timestamps
      await expect(context.page1.locator('[data-testid^="message-timestamp"]').first()).toBeVisible();
      await expect(context.page2.locator('[data-testid^="message-timestamp"]').first()).toBeVisible();
    });

    test('should display typing indicators', async () => {
      // Assuming we have two users already in conversation from setup
      await context.page1.goto('/community/anonymous/conversation/test-conv-id');
      await context.page2.goto('/community/anonymous/conversation/test-conv-id');
      
      // User 1 starts typing
      await context.page1.getByPlaceholder('Type your message...').focus();
      await context.page1.getByPlaceholder('Type your message...').type('Hello');
      
      // User 2 should see typing indicator
      await expect(context.page2.getByText('Anonymous user is typing...')).toBeVisible({ timeout: 3000 });
      
      // User 1 stops typing (clears input)
      await context.page1.getByPlaceholder('Type your message...').fill('');
      
      // Typing indicator should disappear
      await expect(context.page2.getByText('Anonymous user is typing...')).not.toBeVisible({ timeout: 3000 });
    });

    test('should handle message delivery status', async () => {
      // Set up conversation context
      await context.page1.goto('/community/anonymous/conversation/test-conv-id');
      
      // Send message
      const testMessage = 'Test message for delivery tracking';
      await context.page1.getByPlaceholder('Type your message...').fill(testMessage);
      await context.page1.getByRole('button', { name: 'Send' }).click();
      
      // Should show sending status initially
      await expect(context.page1.getByText('Sending...')).toBeVisible();
      
      // Should change to sent status
      await expect(context.page1.getByText('Sent')).toBeVisible({ timeout: 5000 });
      
      // When recipient opens conversation, should show delivered
      await context.page2.goto('/community/anonymous/conversation/test-conv-id');
      await expect(context.page1.getByText('Delivered')).toBeVisible({ timeout: 5000 });
      
      // When recipient views message, should show read
      await context.page2.getByText(testMessage).scrollIntoViewIfNeeded();
      await expect(context.page1.getByText('Read')).toBeVisible({ timeout: 5000 });
    });

    test('should enforce message length limits', async () => {
      await context.page1.goto('/community/anonymous/conversation/test-conv-id');
      
      // Try to send very long message
      const longMessage = 'A'.repeat(1001); // Assuming 1000 character limit
      await context.page1.getByPlaceholder('Type your message...').fill(longMessage);
      
      // Should show character count warning
      await expect(context.page1.getByText('1001/1000 characters')).toBeVisible();
      await expect(context.page1.getByText('Message too long')).toBeVisible();
      
      // Send button should be disabled
      await expect(context.page1.getByRole('button', { name: 'Send' })).toBeDisabled();
      
      // Reduce to valid length
      const validMessage = 'A'.repeat(999);
      await context.page1.getByPlaceholder('Type your message...').fill(validMessage);
      
      // Should enable send button
      await expect(context.page1.getByRole('button', { name: 'Send' })).toBeEnabled();
    });

    test('should handle message expiration notifications', async () => {
      await context.page1.goto('/community/anonymous/conversation/test-conv-id');
      
      // Send message
      await context.page1.getByPlaceholder('Type your message...').fill('This message will expire');
      await context.page1.getByRole('button', { name: 'Send' }).click();
      
      // Should show expiration timer for the message
      await expect(context.page1.locator('[data-testid="message-expiry-timer"]').first()).toBeVisible();
      
      // Simulate approaching expiration
      await context.page1.evaluate(() => {
        const event = new CustomEvent('messageExpiring', { detail: { messageId: 'test-msg-id', minutesLeft: 1 } });
        window.dispatchEvent(event);
      });
      
      // Should show expiration warning
      await expect(context.page1.getByText('Message expires in 1 minute')).toBeVisible();
    });
  });

  test.describe('Privacy and Security Features', () => {
    test('should maintain anonymity throughout the session', async () => {
      await context.page1.goto('/community/anonymous');
      await context.page1.getByRole('button', { name: 'Create Anonymous Identity' }).click();
      await expect(context.page1.getByText('Anonymous ID:')).toBeVisible({ timeout: 10000 });
      
      // Check that no real user information is displayed
      const pageContent = await context.page1.textContent('body');
      
      // Should not contain real user identifiers (assuming test user email)
      expect(pageContent).not.toContain('test@example.com');
      expect(pageContent).not.toContain('TestUser');
      expect(pageContent).not.toContain('user-12345');
      
      // Should only show anonymous identifiers
      expect(pageContent).toContain('anon_');
      expect(pageContent).toContain('Anonymous User');
    });

    test('should handle session expiration gracefully', async () => {
      await context.page1.goto('/community/anonymous');
      await context.page1.getByRole('button', { name: 'Create Anonymous Identity' }).click();
      await expect(context.page1.getByText('Anonymous ID:')).toBeVisible({ timeout: 10000 });
      
      // Simulate session expiration
      await context.page1.evaluate(() => {
        const event = new CustomEvent('sessionExpired', { detail: { reason: 'timeout' } });
        window.dispatchEvent(event);
      });
      
      // Should show session expired message
      await expect(context.page1.getByText('Session expired')).toBeVisible();
      await expect(context.page1.getByText('Your anonymous session has ended')).toBeVisible();
      
      // Should offer to create new session
      await expect(context.page1.getByRole('button', { name: 'Create New Session' })).toBeVisible();
    });

    test('should prevent unauthorized access to conversations', async () => {
      // User 1 creates a private conversation
      await context.page1.goto('/community/anonymous');
      await context.page1.getByRole('button', { name: 'Create Anonymous Identity' }).click();
      await expect(context.page1.getByText('Anonymous ID:')).toBeVisible({ timeout: 10000 });
      
      await context.page1.getByRole('button', { name: 'Start New Conversation' }).click();
      await context.page1.getByRole('button', { name: 'Create Conversation' }).click();
      
      const conversationCode = await context.page1.locator('[data-testid="conversation-code"]').textContent();
      
      // User 2 without anonymous identity tries to access
      await context.page2.goto(`/community/anonymous/conversation/${conversationCode}`);
      
      // Should redirect to identity creation
      await expect(context.page2.getByText('Create Anonymous Identity')).toBeVisible();
      await expect(context.page2.getByText('You need an anonymous identity to join conversations')).toBeVisible();
    });

    test('should secure data transmission', async () => {
      // Monitor network requests to ensure they don't contain plaintext sensitive data
      const requests: string[] = [];
      
      context.page1.on('request', request => {
        if (request.url().includes('/api/')) {
          requests.push(request.postData() || '');
        }
      });
      
      await context.page1.goto('/community/anonymous');
      await context.page1.getByRole('button', { name: 'Create Anonymous Identity' }).click();
      await expect(context.page1.getByText('Anonymous ID:')).toBeVisible({ timeout: 10000 });
      
      // Send a test message in a conversation
      await context.page1.getByRole('button', { name: 'Start New Conversation' }).click();
      await context.page1.getByRole('button', { name: 'Create Conversation' }).click();
      
      const sensitiveMessage = 'This is a private message with sensitive information';
      await context.page1.getByPlaceholder('Type your message...').fill(sensitiveMessage);
      await context.page1.getByRole('button', { name: 'Send' }).click();
      
      // Check that the sensitive message content doesn't appear in network requests
      const hasPlaintextSensitive = requests.some(data => 
        data.includes('This is a private message with sensitive information')
      );
      
      expect(hasPlaintextSensitive).toBeFalsy();
    });
  });

  test.describe('Compatibility Results and Matchmaking', () => {
    test('should display anonymous compatibility results', async () => {
      await context.page1.goto('/community/compatibility-gallery');
      
      // Should show compatibility results without revealing identities
      await expect(context.page1.getByText('Anonymous Compatibility Results')).toBeVisible();
      
      // Should display compatibility scores
      await expect(context.page1.locator('[data-testid^="compatibility-score"]').first()).toBeVisible();
      
      // Should show anonymized pair codes
      const pairCodeElements = context.page1.locator('[data-testid^="pair-code"]');
      const firstPairCode = await pairCodeElements.first().textContent();
      expect(firstPairCode).toMatch(/^[A-Z0-9]{6}$/);
    });

    test('should filter compatibility results', async () => {
      await context.page1.goto('/community/compatibility-gallery');
      
      // Wait for results to load
      await expect(context.page1.getByText('Anonymous Compatibility Results')).toBeVisible();
      
      // Apply minimum score filter
      await context.page1.getByRole('combobox', { name: 'Minimum Score' }).selectOption('80');
      
      // Should update results
      await expect(context.page1.getByText('Filtering by score ≥ 80%')).toBeVisible();
      
      // All visible scores should be 80% or higher
      const scoreElements = context.page1.locator('[data-testid^="compatibility-score"]');
      const scores = await scoreElements.allTextContents();
      
      scores.forEach(scoreText => {
        const score = parseInt(scoreText.replace('%', ''));
        expect(score).toBeGreaterThanOrEqual(80);
      });
    });

    test('should view detailed compatibility analysis', async () => {
      await context.page1.goto('/community/compatibility-gallery');
      
      // Click on a compatibility result for details
      const detailButtons = context.page1.getByRole('button', { name: 'View Details' });
      await detailButtons.first().click();
      
      // Should show detailed analysis modal
      await expect(context.page1.getByText('Compatibility Analysis')).toBeVisible();
      await expect(context.page1.getByText('Strengths')).toBeVisible();
      await expect(context.page1.getByText('Growth Areas')).toBeVisible();
      await expect(context.page1.getByText('Compatibility Dimensions')).toBeVisible();
      
      // Should show scores for different dimensions
      await expect(context.page1.getByText('Communication')).toBeVisible();
      await expect(context.page1.getByText('Values Alignment')).toBeVisible();
      await expect(context.page1.getByText('Lifestyle Compatibility')).toBeVisible();
      
      // Should maintain anonymity in detailed view
      const modalContent = await context.page1.locator('[data-testid="compatibility-modal"]').textContent();
      expect(modalContent).not.toContain('test@example.com');
      expect(modalContent).toContain('Anonymous Pair');
    });
  });

  test.describe('Pair Code Management', () => {
    test('should generate and manage anonymous pair codes', async () => {
      await context.page1.goto('/community/pair-codes');
      
      // Should display pair code management interface
      await expect(context.page1.getByText('Pair Code Management')).toBeVisible();
      
      // Generate new pair code
      await context.page1.getByRole('button', { name: 'Generate New Code' }).click();
      
      // Configure pair code settings
      await context.page1.getByRole('combobox', { name: 'Expires In' }).selectOption('7d');
      await context.page1.getByRole('combobox', { name: 'Usage Limit' }).selectOption('1');
      
      // Create the code
      await context.page1.getByRole('button', { name: 'Create Code' }).click();
      
      // Should display the new pair code
      await expect(context.page1.getByText('New pair code created:')).toBeVisible();
      
      const newCodeElement = context.page1.locator('[data-testid="new-pair-code"]');
      await expect(newCodeElement).toBeVisible();
      
      const newCode = await newCodeElement.textContent();
      expect(newCode).toMatch(/^HC[A-Z0-9]{8}$/);
    });

    test('should share pair codes securely', async () => {
      await context.page1.goto('/community/pair-codes');
      
      // Assume we have existing pair codes
      await expect(context.page1.getByText('Pair Code Management')).toBeVisible();
      
      // Click share button for a pair code
      const shareButtons = context.page1.getByRole('button', { name: 'Share' });
      await shareButtons.first().click();
      
      // Should show sharing options
      await expect(context.page1.getByText('Share Pair Code')).toBeVisible();
      
      // Copy to clipboard
      await context.page1.getByRole('button', { name: 'Copy Code' }).click();
      
      // Should show success message
      await expect(context.page1.getByText('Code copied to clipboard')).toBeVisible();
      
      // Generate QR code
      await context.page1.getByRole('button', { name: 'Show QR Code' }).click();
      
      // Should display QR code
      await expect(context.page1.locator('[data-testid="qr-code"]')).toBeVisible();
    });

    test('should revoke pair codes when needed', async () => {
      await context.page1.goto('/community/pair-codes');
      
      // Find active pair code
      const activeCodeRow = context.page1.locator('[data-testid^="pair-code-row"]').filter({ hasText: 'Active' }).first();
      
      // Click revoke button
      await activeCodeRow.getByRole('button', { name: 'Revoke' }).click();
      
      // Should show confirmation dialog
      await expect(context.page1.getByText('Revoke Pair Code?')).toBeVisible();
      await expect(context.page1.getByText('This action cannot be undone')).toBeVisible();
      
      // Confirm revocation
      await context.page1.getByRole('button', { name: 'Confirm Revoke' }).click();
      
      // Should show success message
      await expect(context.page1.getByText('Pair code revoked successfully')).toBeVisible();
      
      // Status should update to revoked
      await expect(activeCodeRow.getByText('Revoked')).toBeVisible();
    });
  });

  test.describe('Performance and Accessibility', () => {
    test('should load anonymous features within performance budgets', async () => {
      // Measure page load performance
      const metrics = await context.perfUtils.measurePageLoad('/community/anonymous');
      
      // Should load within acceptable time limits
      expect(metrics.totalLoadTime).toBeLessThan(3000); // 3 seconds
      expect(metrics.domContentLoaded).toBeLessThan(2000); // 2 seconds
      expect(metrics.firstContentfulPaint).toBeLessThan(1500); // 1.5 seconds
    });

    test('should maintain performance with multiple concurrent users', async () => {
      // Simulate multiple users joining a conversation
      const startTime = Date.now();
      
      // Open multiple conversations concurrently
      const conversationPromises = [
        context.page1.goto('/community/anonymous'),
        context.page2.goto('/community/anonymous')
      ];
      
      await Promise.all(conversationPromises);
      
      const loadTime = Date.now() - startTime;
      expect(loadTime).toBeLessThan(5000); // Should handle concurrent load
    });

    test('should be accessible to users with disabilities', async () => {
      await context.page1.goto('/community/anonymous');
      
      // Check for proper heading structure
      const headings = context.page1.locator('h1, h2, h3, h4, h5, h6');
      const headingCount = await headings.count();
      expect(headingCount).toBeGreaterThan(0);
      
      // Check for alt text on images
      const images = context.page1.locator('img');
      const imageCount = await images.count();
      
      for (let i = 0; i < imageCount; i++) {
        const img = images.nth(i);
        const alt = await img.getAttribute('alt');
        expect(alt).not.toBeNull();
      }
      
      // Check for proper form labels
      const inputs = context.page1.locator('input, textarea, select');
      const inputCount = await inputs.count();
      
      for (let i = 0; i < inputCount; i++) {
        const input = inputs.nth(i);
        const hasLabel = await input.evaluate(el => {
          return !!el.labels?.length || !!el.getAttribute('aria-label') || !!el.getAttribute('aria-labelledby');
        });
        expect(hasLabel).toBeTruthy();
      }
      
      // Check keyboard navigation
      await context.page1.keyboard.press('Tab');
      const focusedElement = await context.page1.evaluate(() => document.activeElement?.tagName);
      expect(focusedElement).toBeDefined();
    });
  });

  test.describe('Error Handling and Edge Cases', () => {
    test('should handle network connectivity issues', async () => {
      await context.page1.goto('/community/anonymous');
      await context.page1.getByRole('button', { name: 'Create Anonymous Identity' }).click();
      await expect(context.page1.getByText('Anonymous ID:')).toBeVisible({ timeout: 10000 });
      
      // Simulate network disconnection
      await context.page1.context().setOffline(true);
      
      // Try to send a message
      await context.page1.getByPlaceholder('Type your message...').fill('Test message during offline');
      await context.page1.getByRole('button', { name: 'Send' }).click();
      
      // Should show offline message
      await expect(context.page1.getByText('You are currently offline')).toBeVisible();
      await expect(context.page1.getByText('Message will be sent when connection is restored')).toBeVisible();
      
      // Restore connection
      await context.page1.context().setOffline(false);
      
      // Should automatically retry and succeed
      await expect(context.page1.getByText('Connection restored')).toBeVisible();
      await expect(context.page1.getByText('Test message during offline')).toBeVisible({ timeout: 10000 });
    });

    test('should handle browser refresh gracefully', async () => {
      await context.page1.goto('/community/anonymous');
      await context.page1.getByRole('button', { name: 'Create Anonymous Identity' }).click();
      await expect(context.page1.getByText('Anonymous ID:')).toBeVisible({ timeout: 10000 });
      
      // Get the anonymous ID before refresh
      const originalIdElement = context.page1.locator('[data-testid="anonymous-id-display"]');
      const originalId = await originalIdElement.textContent();
      
      // Refresh the page
      await context.page1.reload();
      
      // Should restore session if still valid
      await expect(context.page1.getByText('Restoring anonymous session...')).toBeVisible();
      
      // If session is restored, should show same ID
      // If expired, should prompt for new identity creation
      try {
        await expect(context.page1.getByText('Anonymous ID:')).toBeVisible({ timeout: 5000 });
        const restoredIdElement = context.page1.locator('[data-testid="anonymous-id-display"]');
        const restoredId = await restoredIdElement.textContent();
        expect(restoredId).toBe(originalId);
      } catch {
        await expect(context.page1.getByText('Create Anonymous Identity')).toBeVisible();
      }
    });

    test('should handle concurrent operations safely', async () => {
      await context.page1.goto('/community/anonymous');
      await context.page1.getByRole('button', { name: 'Create Anonymous Identity' }).click();
      await expect(context.page1.getByText('Anonymous ID:')).toBeVisible({ timeout: 10000 });
      
      // Rapidly click multiple buttons to test race conditions
      const promises = [
        context.page1.getByRole('button', { name: 'Start New Conversation' }).click(),
        context.page1.getByRole('button', { name: 'Join Conversation' }).click(),
        context.page1.getByRole('button', { name: 'View History' }).click()
      ];
      
      // Should handle concurrent operations gracefully
      await Promise.allSettled(promises);
      
      // Should not show error states
      await expect(context.page1.getByText('Unexpected error')).not.toBeVisible();
      await expect(context.page1.getByText('Something went wrong')).not.toBeVisible();
    });
  });
});
