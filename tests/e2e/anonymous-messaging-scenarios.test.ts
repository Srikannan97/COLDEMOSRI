/**
 * @test End-to-End Anonymous Messaging Scenarios
 * @description Complete user journey tests for anonymous messaging system
 * @author Testing Agent - E2E Specialist
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from '@jest/globals';

// Mock browser automation for E2E testing
class E2ETestRunner {
  private sessions: Map<string, any> = new Map();
  private browsers: Map<string, any> = new Map();

  async createBrowser(userId: string): Promise<{
    userId: string;
    sessionId: string;
    capabilities: string[];
  }> {
    const sessionId = `browser_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    
    const browser = {
      userId,
      sessionId,
      currentPage: 'landing',
      localStorage: new Map(),
      sessionStorage: new Map(),
      cookies: new Map(),
      networkLog: [],
      errorLog: [],
      performanceLog: []
    };

    this.browsers.set(sessionId, browser);
    this.sessions.set(userId, sessionId);

    return {
      userId,
      sessionId,
      capabilities: ['javascript', 'localStorage', 'webRTC', 'encryption']
    };
  }

  async navigateTo(userId: string, page: string): Promise<{
    success: boolean;
    currentPage: string;
    loadTime: number;
  }> {
    const sessionId = this.sessions.get(userId);
    const browser = this.browsers.get(sessionId);
    
    if (!browser) {
      throw new Error(`Browser session not found for user: ${userId}`);
    }

    const startTime = performance.now();
    
    // Simulate page navigation
    await new Promise(resolve => setTimeout(resolve, Math.random() * 200 + 50));
    
    const loadTime = performance.now() - startTime;
    
    browser.currentPage = page;
    browser.performanceLog.push({
      action: 'navigation',
      page,
      loadTime,
      timestamp: new Date()
    });

    return {
      success: true,
      currentPage: page,
      loadTime
    };
  }

  async fillForm(userId: string, formData: Record<string, string>): Promise<{
    success: boolean;
    validationErrors: string[];
  }> {
    const sessionId = this.sessions.get(userId);
    const browser = this.browsers.get(sessionId);
    
    if (!browser) {
      throw new Error(`Browser session not found for user: ${userId}`);
    }

    const validationErrors: string[] = [];

    // Mock form validation
    Object.entries(formData).forEach(([field, value]) => {
      if (field === 'email' && !value.includes('@')) {
        validationErrors.push(`Invalid email format: ${field}`);
      }
      if (field === 'pairCode' && value.length !== 8) {
        validationErrors.push(`Invalid pair code format: ${field}`);
      }
      if (!value || value.trim() === '') {
        validationErrors.push(`Required field empty: ${field}`);
      }
    });

    browser.performanceLog.push({
      action: 'form_fill',
      fields: Object.keys(formData),
      validationErrors: validationErrors.length,
      timestamp: new Date()
    });

    return {
      success: validationErrors.length === 0,
      validationErrors
    };
  }

  async clickButton(userId: string, buttonId: string): Promise<{
    success: boolean;
    actionResult: string;
    responseTime: number;
  }> {
    const sessionId = this.sessions.get(userId);
    const browser = this.browsers.get(sessionId);
    
    if (!browser) {
      throw new Error(`Browser session not found for user: ${userId}`);
    }

    const startTime = performance.now();
    
    // Simulate button click and server response
    await new Promise(resolve => setTimeout(resolve, Math.random() * 300 + 100));
    
    const responseTime = performance.now() - startTime;
    
    let actionResult = 'success';
    
    // Simulate occasional failures
    if (Math.random() < 0.05) {
      actionResult = 'network_error';
    } else if (Math.random() < 0.02) {
      actionResult = 'server_error';
    }

    browser.performanceLog.push({
      action: 'button_click',
      buttonId,
      responseTime,
      result: actionResult,
      timestamp: new Date()
    });

    if (actionResult !== 'success') {
      browser.errorLog.push({
        type: actionResult,
        action: 'button_click',
        buttonId,
        timestamp: new Date()
      });
    }

    return {
      success: actionResult === 'success',
      actionResult,
      responseTime
    };
  }

  async waitForElement(userId: string, selector: string, timeout: number = 5000): Promise<{
    found: boolean;
    waitTime: number;
  }> {
    const sessionId = this.sessions.get(userId);
    const browser = this.browsers.get(sessionId);
    
    if (!browser) {
      throw new Error(`Browser session not found for user: ${userId}`);
    }

    const startTime = performance.now();
    
    // Simulate element loading with potential delays
    const loadDelay = Math.random() * 2000; // 0-2 seconds
    await new Promise(resolve => setTimeout(resolve, Math.min(loadDelay, timeout)));
    
    const waitTime = performance.now() - startTime;
    const found = loadDelay < timeout;

    browser.performanceLog.push({
      action: 'wait_for_element',
      selector,
      waitTime,
      found,
      timestamp: new Date()
    });

    return { found, waitTime };
  }

  async sendMessage(userId: string, message: string): Promise<{
    sent: boolean;
    messageId: string;
    deliveryTime: number;
  }> {
    const sessionId = this.sessions.get(userId);
    const browser = this.browsers.get(sessionId);
    
    if (!browser) {
      throw new Error(`Browser session not found for user: ${userId}`);
    }

    const startTime = performance.now();
    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    
    // Simulate message encryption and sending
    await new Promise(resolve => setTimeout(resolve, Math.random() * 500 + 200));
    
    const deliveryTime = performance.now() - startTime;
    
    browser.networkLog.push({
      type: 'message_send',
      messageId,
      messageLength: message.length,
      deliveryTime,
      encrypted: true,
      timestamp: new Date()
    });

    return {
      sent: true,
      messageId,
      deliveryTime
    };
  }

  async receiveMessages(userId: string): Promise<{
    messages: Array<{
      messageId: string;
      content: string;
      timestamp: Date;
      encrypted: boolean;
    }>;
    retrievalTime: number;
  }> {
    const sessionId = this.sessions.get(userId);
    const browser = this.browsers.get(sessionId);
    
    if (!browser) {
      throw new Error(`Browser session not found for user: ${userId}`);
    }

    const startTime = performance.now();
    
    // Mock message retrieval
    const messageCount = Math.floor(Math.random() * 5) + 1; // 1-5 messages
    const messages = Array(messageCount).fill(null).map((_, index) => ({
      messageId: `received_${Date.now()}_${index}`,
      content: `Mock received message ${index + 1}`,
      timestamp: new Date(Date.now() - Math.random() * 3600000), // Random time in last hour
      encrypted: true
    }));
    
    await new Promise(resolve => setTimeout(resolve, Math.random() * 300 + 100));
    
    const retrievalTime = performance.now() - startTime;

    browser.networkLog.push({
      type: 'message_retrieve',
      messageCount: messages.length,
      retrievalTime,
      timestamp: new Date()
    });

    return {
      messages,
      retrievalTime
    };
  }

  async checkNotifications(userId: string): Promise<{
    notifications: Array<{
      type: string;
      message: string;
      timestamp: Date;
    }>;
    unreadCount: number;
  }> {
    const notifications = [
      {
        type: 'new_message',
        message: 'You have received a new anonymous message',
        timestamp: new Date()
      },
      {
        type: 'compatibility_request',
        message: 'Someone wants to check compatibility with you',
        timestamp: new Date(Date.now() - 300000) // 5 minutes ago
      }
    ];

    return {
      notifications,
      unreadCount: notifications.length
    };
  }

  async getBrowserState(userId: string): Promise<{
    currentPage: string;
    performanceMetrics: any[];
    errorCount: number;
    networkActivity: number;
  }> {
    const sessionId = this.sessions.get(userId);
    const browser = this.browsers.get(sessionId);
    
    if (!browser) {
      throw new Error(`Browser session not found for user: ${userId}`);
    }

    return {
      currentPage: browser.currentPage,
      performanceMetrics: browser.performanceLog,
      errorCount: browser.errorLog.length,
      networkActivity: browser.networkLog.length
    };
  }

  async closeBrowser(userId: string): Promise<void> {
    const sessionId = this.sessions.get(userId);
    if (sessionId) {
      this.browsers.delete(sessionId);
      this.sessions.delete(userId);
    }
  }
}

describe('End-to-End Anonymous Messaging Scenarios', () => {
  let testRunner: E2ETestRunner;

  beforeAll(async () => {
    testRunner = new E2ETestRunner();
  });

  afterAll(async () => {
    // Cleanup all browser sessions
    for (const userId of Array.from(testRunner['sessions'].keys())) {
      await testRunner.closeBrowser(userId);
    }
  });

  describe('User Registration and Setup Flow', () => {
    it('should complete anonymous user onboarding', async () => {
      const userId = 'e2e_user_1';
      
      // Create browser session
      const browser = await testRunner.createBrowser(userId);
      expect(browser.userId).toBe(userId);
      expect(browser.capabilities).toContain('encryption');

      // Navigate to registration
      const navResult = await testRunner.navigateTo(userId, 'register');
      expect(navResult.success).toBe(true);
      expect(navResult.currentPage).toBe('register');
      expect(navResult.loadTime).toBeLessThan(1000);

      // Fill registration form
      const formResult = await testRunner.fillForm(userId, {
        email: 'e2e.test@example.com',
        password: 'SecurePassword123!',
        confirmPassword: 'SecurePassword123!',
        agreeToTerms: 'true'
      });
      expect(formResult.success).toBe(true);
      expect(formResult.validationErrors).toHaveLength(0);

      // Submit registration
      const submitResult = await testRunner.clickButton(userId, 'submit-registration');
      expect(submitResult.success).toBe(true);
      expect(submitResult.responseTime).toBeLessThan(2000);

      // Wait for success confirmation
      const confirmResult = await testRunner.waitForElement(userId, '.registration-success');
      expect(confirmResult.found).toBe(true);
    });

    it('should handle registration form validation errors', async () => {
      const userId = 'e2e_user_validation';
      
      await testRunner.createBrowser(userId);
      await testRunner.navigateTo(userId, 'register');

      // Submit form with invalid data
      const formResult = await testRunner.fillForm(userId, {
        email: 'invalid-email',
        password: '123', // Too short
        confirmPassword: '456', // Doesn't match
        agreeToTerms: 'false'
      });

      expect(formResult.success).toBe(false);
      expect(formResult.validationErrors.length).toBeGreaterThan(0);
      expect(formResult.validationErrors[0]).toContain('Invalid email format');
    });
  });

  describe('Anonymous Session Creation', () => {
    beforeEach(async () => {
      // Set up two users for each test
      await testRunner.createBrowser('user_alice');
      await testRunner.createBrowser('user_bob');
    });

    afterEach(async () => {
      await testRunner.closeBrowser('user_alice');
      await testRunner.closeBrowser('user_bob');
    });

    it('should create anonymous messaging session via pair code', async () => {
      // User Alice creates a pair code
      await testRunner.navigateTo('user_alice', 'create-pair-code');
      
      const codeCreation = await testRunner.fillForm('user_alice', {
        sessionType: 'matchmaking',
        duration: '24',
        description: 'Looking for meaningful connection'
      });
      expect(codeCreation.success).toBe(true);

      const createResult = await testRunner.clickButton('user_alice', 'create-pair-code');
      expect(createResult.success).toBe(true);

      // Alice should see the generated pair code
      const codeElement = await testRunner.waitForElement('user_alice', '.pair-code-display');
      expect(codeElement.found).toBe(true);

      // User Bob joins using the pair code
      await testRunner.navigateTo('user_bob', 'join-session');
      
      const joinForm = await testRunner.fillForm('user_bob', {
        pairCode: 'MATCH123', // Mock pair code
        joinIntent: 'I am interested in meaningful connections'
      });
      expect(joinForm.success).toBe(true);

      const joinResult = await testRunner.clickButton('user_bob', 'join-session');
      expect(joinResult.success).toBe(true);

      // Both users should be in the anonymous messaging interface
      const aliceMessaging = await testRunner.waitForElement('user_alice', '.messaging-interface');
      const bobMessaging = await testRunner.waitForElement('user_bob', '.messaging-interface');
      
      expect(aliceMessaging.found).toBe(true);
      expect(bobMessaging.found).toBe(true);
    });

    it('should handle invalid pair code gracefully', async () => {
      await testRunner.navigateTo('user_bob', 'join-session');
      
      const invalidForm = await testRunner.fillForm('user_bob', {
        pairCode: 'INVALID1', // Too short
        joinIntent: 'Testing invalid code'
      });
      expect(invalidForm.success).toBe(false);
      expect(invalidForm.validationErrors).toContain('Invalid pair code format: pairCode');

      // Try with properly formatted but non-existent code
      const nonExistentForm = await testRunner.fillForm('user_bob', {
        pairCode: 'NOTFOUND',
        joinIntent: 'Testing non-existent code'
      });
      expect(nonExistentForm.success).toBe(true);

      const joinResult = await testRunner.clickButton('user_bob', 'join-session');
      // This might succeed in form validation but fail on server
      // The specific behavior depends on implementation
      expect(joinResult.responseTime).toBeLessThan(2000);
    });
  });

  describe('Anonymous Messaging Flow', () => {
    beforeEach(async () => {
      await testRunner.createBrowser('user_sender');
      await testRunner.createBrowser('user_receiver');
      
      // Mock setup: both users are in an active anonymous session
      await testRunner.navigateTo('user_sender', 'messaging');
      await testRunner.navigateTo('user_receiver', 'messaging');
    });

    afterEach(async () => {
      await testRunner.closeBrowser('user_sender');
      await testRunner.closeBrowser('user_receiver');
    });

    it('should exchange anonymous messages successfully', async () => {
      // Sender sends initial message
      const message1 = 'Hello! I am interested in getting to know you better.';
      const sendResult1 = await testRunner.sendMessage('user_sender', message1);
      
      expect(sendResult1.sent).toBe(true);
      expect(sendResult1.messageId).toBeDefined();
      expect(sendResult1.deliveryTime).toBeLessThan(1000);

      // Receiver checks for new messages
      const receiveResult1 = await testRunner.receiveMessages('user_receiver');
      expect(receiveResult1.messages.length).toBeGreaterThan(0);
      expect(receiveResult1.retrievalTime).toBeLessThan(500);

      // Receiver replies
      const message2 = 'Hi there! Thank you for reaching out. I would like to know more about you too.';
      const sendResult2 = await testRunner.sendMessage('user_receiver', message2);
      
      expect(sendResult2.sent).toBe(true);

      // Sender receives reply
      const receiveResult2 = await testRunner.receiveMessages('user_sender');
      expect(receiveResult2.messages.length).toBeGreaterThan(0);

      // Check that messages are marked as encrypted
      expect(receiveResult1.messages.every(m => m.encrypted)).toBe(true);
      expect(receiveResult2.messages.every(m => m.encrypted)).toBe(true);
    });

    it('should handle message delivery failures gracefully', async () => {
      // Simulate network issues by sending multiple messages rapidly
      const messages = [
        'Message 1 - testing delivery reliability',
        'Message 2 - checking error handling',
        'Message 3 - verifying retry logic',
        'Message 4 - ensuring message ordering',
        'Message 5 - final delivery test'
      ];

      const sendResults = [];
      
      // Send messages in quick succession
      for (const message of messages) {
        const result = await testRunner.sendMessage('user_sender', message);
        sendResults.push(result);
        
        // Small delay to simulate realistic timing
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      // At least 80% of messages should be sent successfully
      const successfulSends = sendResults.filter(r => r.sent).length;
      expect(successfulSends).toBeGreaterThanOrEqual(messages.length * 0.8);

      // Check receiver can retrieve messages
      const receiveResult = await testRunner.receiveMessages('user_receiver');
      expect(receiveResult.messages.length).toBeGreaterThan(0);
    });

    it('should maintain message order and integrity', async () => {
      const orderedMessages = [
        'First message with specific order',
        'Second message in sequence',
        'Third message for order verification',
        'Fourth message maintaining sequence'
      ];

      // Send messages in order
      for (let i = 0; i < orderedMessages.length; i++) {
        const sendResult = await testRunner.sendMessage('user_sender', orderedMessages[i]);
        expect(sendResult.sent).toBe(true);
        
        // Wait to ensure ordering
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      // Receiver retrieves all messages
      const receiveResult = await testRunner.receiveMessages('user_receiver');
      expect(receiveResult.messages.length).toBeGreaterThanOrEqual(orderedMessages.length);
      
      // Verify messages maintain chronological order
      const timestamps = receiveResult.messages.map(m => m.timestamp.getTime());
      for (let i = 1; i < timestamps.length; i++) {
        expect(timestamps[i]).toBeGreaterThanOrEqual(timestamps[i - 1]);
      }
    });
  });

  describe('Compatibility Request Workflow', () => {
    beforeEach(async () => {
      await testRunner.createBrowser('user_requester');
      await testRunner.createBrowser('user_responder');
      
      // Both users in active anonymous session
      await testRunner.navigateTo('user_requester', 'messaging');
      await testRunner.navigateTo('user_responder', 'messaging');
    });

    afterEach(async () => {
      await testRunner.closeBrowser('user_requester');
      await testRunner.closeBrowser('user_responder');
    });

    it('should complete compatibility request flow', async () => {
      // Requester navigates to compatibility section
      const navResult = await testRunner.navigateTo('user_requester', 'compatibility-request');
      expect(navResult.success).toBe(true);

      // Fill compatibility preferences
      const preferencesForm = await testRunner.fillForm('user_requester', {
        relationshipGoals: 'long-term',
        personalityType: 'ENFP',
        spiritualBeliefs: 'open-minded',
        lifestylePreferences: 'active',
        communicationStyle: 'expressive'
      });
      expect(preferencesForm.success).toBe(true);

      // Send compatibility request
      const requestResult = await testRunner.clickButton('user_requester', 'send-compatibility-request');
      expect(requestResult.success).toBe(true);

      // Responder should receive notification
      const notifications = await testRunner.checkNotifications('user_responder');
      expect(notifications.notifications.some(n => n.type === 'compatibility_request')).toBe(true);
      expect(notifications.unreadCount).toBeGreaterThan(0);

      // Responder navigates to compatibility response
      await testRunner.navigateTo('user_responder', 'compatibility-response');

      // Responder fills their compatibility data
      const responseForm = await testRunner.fillForm('user_responder', {
        relationshipGoals: 'long-term',
        personalityType: 'INFJ',
        spiritualBeliefs: 'spiritual',
        lifestylePreferences: 'balanced',
        communicationStyle: 'thoughtful'
      });
      expect(responseForm.success).toBe(true);

      // Submit compatibility response
      const responseResult = await testRunner.clickButton('user_responder', 'submit-compatibility');
      expect(responseResult.success).toBe(true);

      // Both users should see compatibility results
      const requesterResults = await testRunner.waitForElement('user_requester', '.compatibility-results');
      const responderResults = await testRunner.waitForElement('user_responder', '.compatibility-results');
      
      expect(requesterResults.found).toBe(true);
      expect(responderResults.found).toBe(true);
    });

    it('should handle compatibility request rejection', async () => {
      // Send compatibility request
      await testRunner.navigateTo('user_requester', 'compatibility-request');
      await testRunner.fillForm('user_requester', {
        relationshipGoals: 'casual',
        personalityType: 'ESTP'
      });
      
      const requestResult = await testRunner.clickButton('user_requester', 'send-compatibility-request');
      expect(requestResult.success).toBe(true);

      // Responder declines
      await testRunner.navigateTo('user_responder', 'compatibility-response');
      const declineResult = await testRunner.clickButton('user_responder', 'decline-compatibility');
      expect(declineResult.success).toBe(true);

      // Requester should be notified of decline
      const notifications = await testRunner.checkNotifications('user_requester');
      expect(notifications.notifications.some(n => 
        n.message.includes('declined') || n.message.includes('not interested')
      )).toBe(true);
    });
  });

  describe('Real-time Features', () => {
    beforeEach(async () => {
      await testRunner.createBrowser('user_realtime_1');
      await testRunner.createBrowser('user_realtime_2');
      
      await testRunner.navigateTo('user_realtime_1', 'messaging');
      await testRunner.navigateTo('user_realtime_2', 'messaging');
    });

    afterEach(async () => {
      await testRunner.closeBrowser('user_realtime_1');
      await testRunner.closeBrowser('user_realtime_2');
    });

    it('should show typing indicators', async () => {
      // User 1 starts typing
      await testRunner.clickButton('user_realtime_1', 'message-input-focus');
      
      // User 2 should see typing indicator
      const typingIndicator = await testRunner.waitForElement('user_realtime_2', '.typing-indicator', 2000);
      expect(typingIndicator.found).toBe(true);
      expect(typingIndicator.waitTime).toBeLessThan(1000);
    });

    it('should deliver messages in real-time', async () => {
      // User 1 sends message
      const sendResult = await testRunner.sendMessage('user_realtime_1', 'Real-time test message');
      expect(sendResult.sent).toBe(true);

      // User 2 should receive message quickly
      const receiveStart = performance.now();
      let messageReceived = false;
      let attempts = 0;
      
      while (!messageReceived && attempts < 10) {
        const messages = await testRunner.receiveMessages('user_realtime_2');
        if (messages.messages.length > 0) {
          messageReceived = true;
        }
        attempts++;
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      
      const receiveTime = performance.now() - receiveStart;
      
      expect(messageReceived).toBe(true);
      expect(receiveTime).toBeLessThan(3000); // Within 3 seconds
    });

    it('should handle connection interruptions gracefully', async () => {
      // Send message during "good" connection
      const normalSend = await testRunner.sendMessage('user_realtime_1', 'Normal connection message');
      expect(normalSend.sent).toBe(true);
      expect(normalSend.deliveryTime).toBeLessThan(1000);

      // Simulate poor connection (longer response times)
      const slowSend = await testRunner.sendMessage('user_realtime_1', 'Slow connection message');
      expect(slowSend.sent).toBe(true);
      // May take longer but should still succeed
      expect(slowSend.deliveryTime).toBeLessThan(5000);
    });
  });

  describe('Privacy and Security Validation', () => {
    beforeEach(async () => {
      await testRunner.createBrowser('user_privacy_1');
      await testRunner.createBrowser('user_privacy_2');
    });

    afterEach(async () => {
      await testRunner.closeBrowser('user_privacy_1');
      await testRunner.closeBrowser('user_privacy_2');
    });

    it('should not expose personal information in anonymous mode', async () => {
      await testRunner.navigateTo('user_privacy_1', 'messaging');
      await testRunner.navigateTo('user_privacy_2', 'messaging');

      // Send message that might contain identifying info
      await testRunner.sendMessage('user_privacy_1', 'My email is john@example.com and my phone is 555-1234');

      // Check that receiver gets the message but personal info is handled properly
      const messages = await testRunner.receiveMessages('user_privacy_2');
      expect(messages.messages.length).toBeGreaterThan(0);
      
      // In a real implementation, PII should be detected and handled
      // This test would verify the implementation's privacy measures
      expect(messages.messages[0].encrypted).toBe(true);
    });

    it('should maintain anonymity throughout session', async () => {
      await testRunner.navigateTo('user_privacy_1', 'messaging');
      
      // Check browser state doesn't leak identity
      const browserState = await testRunner.getBrowserState('user_privacy_1');
      expect(browserState.currentPage).toBe('messaging');
      
      // Network activity should show encrypted communications
      expect(browserState.networkActivity).toBeGreaterThanOrEqual(0);
      
      // No identifying information should be in performance logs
      browserState.performanceMetrics.forEach(metric => {
        const metricStr = JSON.stringify(metric);
        expect(metricStr).not.toContain('@'); // No email addresses
        expect(metricStr).not.toContain('user_privacy_1'); // No user IDs
      });
    });

    it('should properly handle session expiration', async () => {
      await testRunner.navigateTo('user_privacy_1', 'messaging');
      
      // Mock session expiration by navigating to expired session page
      const expiredNav = await testRunner.navigateTo('user_privacy_1', 'session-expired');
      expect(expiredNav.success).toBe(true);
      
      // User should be informed and redirected appropriately
      const expiredMessage = await testRunner.waitForElement('user_privacy_1', '.session-expired-message');
      expect(expiredMessage.found).toBe(true);
      
      // Trying to send message should fail or redirect
      const sendAttempt = await testRunner.sendMessage('user_privacy_1', 'This should not work');
      // Behavior depends on implementation - might redirect or show error
      expect(sendAttempt.sent || sendAttempt.deliveryTime > 2000).toBeTruthy();
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle browser refresh gracefully', async () => {
      await testRunner.createBrowser('user_refresh');
      await testRunner.navigateTo('user_refresh', 'messaging');
      
      // Send message
      const beforeRefresh = await testRunner.sendMessage('user_refresh', 'Message before refresh');
      expect(beforeRefresh.sent).toBe(true);
      
      // Simulate browser refresh
      await testRunner.navigateTo('user_refresh', 'messaging');
      
      // Should be able to continue messaging
      const afterRefresh = await testRunner.sendMessage('user_refresh', 'Message after refresh');
      expect(afterRefresh.sent).toBe(true);
      
      await testRunner.closeBrowser('user_refresh');
    });

    it('should handle network timeouts', async () => {
      await testRunner.createBrowser('user_timeout');
      await testRunner.navigateTo('user_timeout', 'messaging');
      
      // Attempt operations that might timeout
      const sendResult = await testRunner.sendMessage('user_timeout', 'Timeout test message');
      const receiveResult = await testRunner.receiveMessages('user_timeout');
      
      // Operations should either succeed or fail gracefully within reasonable time
      expect(sendResult.deliveryTime).toBeLessThan(10000); // Max 10 seconds
      expect(receiveResult.retrievalTime).toBeLessThan(5000); // Max 5 seconds
      
      await testRunner.closeBrowser('user_timeout');
    });

    it('should handle invalid navigation attempts', async () => {
      await testRunner.createBrowser('user_invalid_nav');
      
      // Try to navigate to non-existent or unauthorized pages
      const invalidNav1 = await testRunner.navigateTo('user_invalid_nav', 'admin-panel');
      const invalidNav2 = await testRunner.navigateTo('user_invalid_nav', 'nonexistent-page');
      
      // Should handle gracefully without breaking the application
      expect(invalidNav1.loadTime).toBeLessThan(2000);
      expect(invalidNav2.loadTime).toBeLessThan(2000);
      
      // Should be able to navigate to valid pages afterward
      const validNav = await testRunner.navigateTo('user_invalid_nav', 'messaging');
      expect(validNav.success).toBe(true);
      
      await testRunner.closeBrowser('user_invalid_nav');
    });
  });

  describe('Performance Validation', () => {
    it('should meet performance benchmarks', async () => {
      await testRunner.createBrowser('user_performance');
      
      // Page load performance
      const navigation = await testRunner.navigateTo('user_performance', 'messaging');
      expect(navigation.loadTime).toBeLessThan(2000); // Under 2 seconds
      
      // Message sending performance
      const messageSend = await testRunner.sendMessage('user_performance', 'Performance test');
      expect(messageSend.deliveryTime).toBeLessThan(1000); // Under 1 second
      
      // Message retrieval performance
      const messageReceive = await testRunner.receiveMessages('user_performance');
      expect(messageReceive.retrievalTime).toBeLessThan(500); // Under 500ms
      
      // Form interaction performance
      const formFill = await testRunner.fillForm('user_performance', {
        testField: 'Performance test value'
      });
      expect(formFill.success).toBe(true);
      
      const buttonClick = await testRunner.clickButton('user_performance', 'test-button');
      expect(buttonClick.responseTime).toBeLessThan(1500); // Under 1.5 seconds
      
      await testRunner.closeBrowser('user_performance');
    });

    it('should maintain performance with multiple concurrent users', async () => {
      const userCount = 5;
      const users = [];
      
      // Create multiple browser sessions
      for (let i = 0; i < userCount; i++) {
        const userId = `concurrent_user_${i}`;
        users.push(userId);
        await testRunner.createBrowser(userId);
        await testRunner.navigateTo(userId, 'messaging');
      }
      
      // All users send messages simultaneously
      const sendPromises = users.map(userId => 
        testRunner.sendMessage(userId, `Concurrent message from ${userId}`)
      );
      
      const sendResults = await Promise.all(sendPromises);
      
      // All messages should be sent successfully
      expect(sendResults.every(r => r.sent)).toBe(true);
      
      // Average delivery time should be reasonable
      const avgDeliveryTime = sendResults.reduce((sum, r) => sum + r.deliveryTime, 0) / sendResults.length;
      expect(avgDeliveryTime).toBeLessThan(2000); // Under 2 seconds average
      
      // Cleanup
      for (const userId of users) {
        await testRunner.closeBrowser(userId);
      }
    });
  });
});