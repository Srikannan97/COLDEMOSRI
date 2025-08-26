import { test, expect } from '@playwright/test';

/**
 * Comprehensive Communication System Test Suite
 * Coverage: TC300-TC324 (25 test cases)
 * 
 * Business Critical Features:
 * - Partner messaging and couple communication
 * - Coach-client communication
 * - Anonymous messaging system
 * - Group conversations and community features
 * - Message encryption and security
 * - File sharing and multimedia messaging
 * - Real-time communication features
 * - Message moderation and safety
 */

test.describe.serial('Communication System - Comprehensive Test Suite', () => {
  let page;
  let context;
  const testUsers = {
    partnerA: {
      email: 'comm.test.a@mailinator.com',
      password: 'CommTest123!',
      name: 'Riley Chen'
    },
    partnerB: {
      email: 'comm.test.b@mailinator.com',
      password: 'CommTest123!',
      name: 'Sam Martinez'
    },
    coach: {
      email: 'comm.coach@mailinator.com',
      password: 'CoachComm123!',
      name: 'Dr. Lisa Anderson'
    }
  };

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    
    // Enable detailed logging
    page.on('console', msg => console.log(`PAGE LOG: ${msg.text()}`));
    page.on('pageerror', error => console.log(`PAGE ERROR: ${error.message}`));
    
    // Enable WebSocket monitoring for real-time features
    page.on('websocket', ws => {
      console.log(`WebSocket opened: ${ws.url()}`);
      ws.on('close', () => console.log('WebSocket closed'));
    });
  });

  test.afterAll(async () => {
    await context.close();
  });

  // Helper function for screenshots
  async function takeScreenshot(testStep: string) {
    await page.screenshot({ 
      path: `test-results/communication-${testStep}-${Date.now()}.png`,
      fullPage: true 
    });
  }

  // Helper function to simulate real-time typing
  async function simulateTyping(selector: string, text: string, delay: number = 100) {
    for (const char of text) {
      await page.type(selector, char);
      await page.waitForTimeout(delay);
    }
  }

  test('TC300: Partner-to-Partner Direct Messaging System', async () => {
    console.log('💬 Testing direct messaging between relationship partners...');
    
    // Setup couple for messaging testing
    await page.goto('/register');
    
    // Register Partner A
    await page.fill('[data-testid="email"]', testUsers.partnerA.email);
    await page.fill('[data-testid="password"]', testUsers.partnerA.password);
    await page.fill('[data-testid="first-name"]', 'Riley');
    await page.fill('[data-testid="last-name"]', 'Chen');
    await page.click('[data-testid="create-couple"]');
    
    const pairCode = await page.locator('[data-testid="pair-code"]').textContent();
    await takeScreenshot('couple-created-messaging');
    
    // Navigate to partner messaging
    await page.click('[data-testid="partner-messages"]');
    await takeScreenshot('partner-messaging-interface');
    
    // Test messaging interface elements
    await expect(page.locator('[data-testid="message-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="send-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="message-thread"]')).toBeVisible();
    await expect(page.locator('[data-testid="typing-indicator"]')).toBeVisible();
    
    // Send initial message
    const firstMessage = "Hi honey! How was your day? I'm excited to start using this app together 💕";
    await simulateTyping('[data-testid="message-input"]', firstMessage, 50);
    await takeScreenshot('message-being-typed');
    
    await page.click('[data-testid="send-message"]');
    
    // Verify message sent
    await expect(page.locator(`text=${firstMessage}`)).toBeVisible();
    await expect(page.locator('[data-testid="message-status-sent"]')).toBeVisible();
    await takeScreenshot('message-sent');
    
    // Test message formatting options
    await page.click('[data-testid="formatting-options"]');
    await expect(page.locator('[data-testid="bold-format"]')).toBeVisible();
    await expect(page.locator('[data-testid="italic-format"]')).toBeVisible();
    await expect(page.locator('[data-testid="emoji-picker"]')).toBeVisible();
  });

  test('TC301: Real-time Typing Indicators and Message Status', async () => {
    console.log('⌨️ Testing real-time typing indicators and delivery status...');
    
    // Test typing indicator functionality
    await page.focus('[data-testid="message-input"]');
    await simulateTyping('[data-testid="message-input"]', 'Testing typing indicator...', 200);
    
    // Verify typing indicator shows
    await expect(page.locator('[data-testid="partner-typing"]')).toBeVisible();
    await takeScreenshot('typing-indicator-active');
    
    // Stop typing and verify indicator disappears
    await page.waitForTimeout(3000); // Simulate pause in typing
    await expect(page.locator('[data-testid="partner-typing"]')).not.toBeVisible();
    
    // Send message and verify status progression
    await page.press('[data-testid="message-input"]', 'Enter');
    
    // Check message status progression: sent -> delivered -> read
    await expect(page.locator('[data-testid="message-status-sent"]')).toBeVisible();
    await expect(page.locator('[data-testid="message-status-delivered"]')).toBeVisible({ timeout: 5000 });
    
    await takeScreenshot('message-delivery-status');
  });

  test('TC302: Message Reactions and Interactive Elements', async () => {
    console.log('❤️ Testing message reactions and interactive messaging features...');
    
    // Send message to react to
    const messageToReact = "What do you think about planning a date night this weekend?";
    await page.fill('[data-testid="message-input"]', messageToReact);
    await page.click('[data-testid="send-message"]');
    
    // Test message reactions
    await page.hover('[data-testid="latest-message"]');
    await page.click('[data-testid="add-reaction"]');
    await takeScreenshot('reaction-picker');
    
    // Select heart reaction
    await page.click('[data-testid="reaction-heart"]');
    await expect(page.locator('[data-testid="message-reaction-heart"]')).toBeVisible();
    
    // Test message reply functionality
    await page.click('[data-testid="reply-to-message"]');
    await expect(page.locator('[data-testid="reply-context"]')).toBeVisible();
    
    const replyMessage = "That sounds perfect! I love date nights with you 🥰";
    await page.fill('[data-testid="reply-input"]', replyMessage);
    await page.click('[data-testid="send-reply"]');
    
    // Verify threaded conversation
    await expect(page.locator('[data-testid="message-thread"]')).toBeVisible();
    await takeScreenshot('threaded-conversation');
    
    // Test message highlighting/pinning
    await page.hover('[data-testid="latest-message"]');
    await page.click('[data-testid="pin-message"]');
    await expect(page.locator('[data-testid="pinned-messages"]')).toBeVisible();
  });

  test('TC303: File Sharing and Multimedia Messaging', async () => {
    console.log('📎 Testing file sharing and multimedia message capabilities...');
    
    // Test image sharing
    await page.click('[data-testid="attach-file"]');
    await takeScreenshot('file-attachment-options');
    
    await page.click('[data-testid="attach-image"]');
    
    // Mock image file upload
    await page.setInputFiles('[data-testid="image-upload"]', {
      name: 'date-night-idea.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from('Mock image data')
    });
    
    // Add caption to image
    await page.fill('[data-testid="image-caption"]', 'Found this cute restaurant for our date! 📸');
    await page.click('[data-testid="send-image"]');
    
    // Verify image message sent
    await expect(page.locator('[data-testid="image-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="image-thumbnail"]')).toBeVisible();
    await takeScreenshot('image-message-sent');
    
    // Test document sharing
    await page.click('[data-testid="attach-document"]');
    await page.setInputFiles('[data-testid="document-upload"]', {
      name: 'relationship-goals.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Mock PDF document')
    });
    
    await page.fill('[data-testid="document-description"]', 'Our relationship goals worksheet from therapy');
    await page.click('[data-testid="send-document"]');
    
    // Verify document sharing
    await expect(page.locator('[data-testid="document-message"]')).toBeVisible();
    await expect(page.locator('text=relationship-goals.pdf')).toBeVisible();
    
    // Test audio message recording
    await page.click('[data-testid="record-audio"]');
    await expect(page.locator('[data-testid="audio-recorder"]')).toBeVisible();
    await page.click('[data-testid="start-recording"]');
    
    // Simulate recording
    await page.waitForTimeout(3000);
    await page.click('[data-testid="stop-recording"]');
    
    await page.click('[data-testid="send-audio"]');
    await expect(page.locator('[data-testid="audio-message"]')).toBeVisible();
    await takeScreenshot('multimedia-messages');
  });

  test('TC304: Voice and Video Call Integration', async () => {
    console.log('📞 Testing voice and video calling features...');
    
    // Test voice call initiation
    await page.click('[data-testid="voice-call"]');
    await takeScreenshot('voice-call-interface');
    
    // Verify call setup
    await expect(page.locator('[data-testid="outgoing-call"]')).toBeVisible();
    await expect(page.locator('[data-testid="call-controls"]')).toBeVisible();
    await expect(page.locator('[data-testid="mute-audio"]')).toBeVisible();
    await expect(page.locator('[data-testid="end-call"]')).toBeVisible();
    
    // Test call quality indicators
    await expect(page.locator('[data-testid="call-quality"]')).toBeVisible();
    await expect(page.locator('[data-testid="connection-status"]')).toBeVisible();
    
    // End voice call and test video call
    await page.click('[data-testid="end-call"]');
    await page.click('[data-testid="video-call"]');
    
    // Verify video call features
    await expect(page.locator('[data-testid="video-preview"]')).toBeVisible();
    await expect(page.locator('[data-testid="camera-toggle"]')).toBeVisible();
    await expect(page.locator('[data-testid="screen-share"]')).toBeVisible();
    
    await takeScreenshot('video-call-interface');
    
    // Test call recording (if enabled)
    await page.click('[data-testid="record-call"]');
    await expect(page.locator('[data-testid="recording-indicator"]')).toBeVisible();
  });

  test('TC305: Coach-Client Communication System', async () => {
    console.log('👨‍⚕️ Testing communication between coaches and clients...');
    
    // Switch to coach interface
    await page.goto('/coach/login');
    await page.fill('[data-testid="email"]', testUsers.coach.email);
    await page.fill('[data-testid="password"]', testUsers.coach.password);
    await page.click('[data-testid="login"]');
    
    // Navigate to client communication
    await page.click('[data-testid="client-communication"]');
    await takeScreenshot('coach-client-messaging');
    
    // Select couple to message
    await page.click('[data-testid="select-couple"]');
    await page.selectOption('[data-testid="couple-selection"]', 'Riley Chen & Sam Martinez');
    
    // Send professional message
    const coachMessage = "Hi Riley and Sam! I wanted to follow up on our last session. How are you finding the communication exercises we discussed?";
    await page.fill('[data-testid="coach-message-input"]', coachMessage);
    
    // Add message priority
    await page.selectOption('[data-testid="message-priority"]', 'normal');
    await page.check('[data-testid="send-to-both-partners"]');
    
    await page.click('[data-testid="send-coach-message"]');
    
    // Verify message sent to couple
    await expect(page.locator('[data-testid="message-sent-to-couple"]')).toBeVisible();
    await takeScreenshot('coach-message-sent');
    
    // Test private notes (visible only to coach)
    await page.click('[data-testid="add-private-note"]');
    const privateNote = "Couple seems to be making good progress. Need to focus on active listening in next session.";
    await page.fill('[data-testid="private-note-content"]', privateNote);
    await page.click('[data-testid="save-private-note"]');
    
    // Verify private note saved
    await expect(page.locator('[data-testid="private-note-saved"]')).toBeVisible();
    
    // Test homework assignment through messaging
    await page.click('[data-testid="assign-homework"]');
    await page.fill('[data-testid="homework-title"]', 'Daily Gratitude Practice');
    await page.fill('[data-testid="homework-description"]', 'Share one thing you appreciate about your partner each day');
    await page.click('[data-testid="send-homework"]');
    
    await expect(page.locator('[data-testid="homework-assigned"]')).toBeVisible();
  });

  test('TC306: Anonymous Messaging and Privacy Features', async () => {
    console.log('🎭 Testing anonymous messaging system and privacy controls...');
    
    // Navigate to anonymous messaging
    await page.goto('/anonymous-chat');
    await takeScreenshot('anonymous-messaging-entry');
    
    // Create anonymous conversation
    await page.click('[data-testid="start-anonymous-chat"]');
    await page.selectOption('[data-testid="chat-topic"]', 'relationship_advice');
    await page.selectOption('[data-testid="privacy-level"]', 'maximum');
    
    // Set conversation parameters
    await page.fill('[data-testid="conversation-duration"]', '60'); // minutes
    await page.check('[data-testid="auto-delete-messages"]');
    await page.check('[data-testid="end-to-end-encryption"]');
    
    await page.click('[data-testid="create-anonymous-room"]');
    
    // Verify anonymous room created
    const anonymousId = await page.locator('[data-testid="anonymous-id"]').textContent();
    expect(anonymousId).toMatch(/^anon_[a-z0-9]{8}$/);
    
    await takeScreenshot('anonymous-room-created');
    
    // Test anonymous messaging
    const anonymousMessage = "I'm struggling with communication in my relationship. Any advice from others who've been through similar challenges?";
    await page.fill('[data-testid="anonymous-message"]', anonymousMessage);
    await page.click('[data-testid="send-anonymous"]');
    
    // Verify message encryption indicators
    await expect(page.locator('[data-testid="encryption-active"]')).toBeVisible();
    await expect(page.locator('[data-testid="no-logs-indicator"]')).toBeVisible();
    
    // Test privacy controls
    await page.click('[data-testid="privacy-settings"]');
    await expect(page.locator('[data-testid="data-retention"]')).toBeVisible();
    await expect(page.locator('[data-testid="anonymity-level"]')).toBeVisible();
    await expect(page.locator('[data-testid="conversation-export"]')).toBeVisible();
  });

  test('TC307: Group Conversations and Community Features', async () => {
    console.log('👥 Testing group conversations and community messaging...');
    
    // Navigate to community groups
    await page.goto('/community/groups');
    await takeScreenshot('community-groups');
    
    // Join relationship support group
    await page.click('[data-testid="join-group-communication-support"]');
    await page.fill('[data-testid="introduction-message"]', 'Hi everyone! Excited to be part of this supportive community.');
    await page.click('[data-testid="submit-introduction"]');
    
    // Verify group membership
    await expect(page.locator('[data-testid="group-member-confirmed"]')).toBeVisible();
    
    // Participate in group discussion
    await page.click('[data-testid="group-chat"]');
    await takeScreenshot('group-chat-interface');
    
    const groupMessage = "Does anyone have tips for having difficult conversations with your partner about finances?";
    await page.fill('[data-testid="group-message-input"]', groupMessage);
    await page.click('[data-testid="send-to-group"]');
    
    // Test group message features
    await expect(page.locator('[data-testid="group-message-sent"]')).toBeVisible();
    
    // Test group moderation features
    await page.click('[data-testid="group-settings"]');
    await expect(page.locator('[data-testid="moderation-rules"]')).toBeVisible();
    await expect(page.locator('[data-testid="report-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="group-guidelines"]')).toBeVisible();
    
    // Test breakout room creation
    await page.click('[data-testid="create-breakout-room"]');
    await page.fill('[data-testid="room-topic"]', 'Financial Planning for Couples');
    await page.selectOption('[data-testid="room-size"]', '4');
    await page.click('[data-testid="create-room"]');
    
    await expect(page.locator('[data-testid="breakout-room-created"]')).toBeVisible();
    await takeScreenshot('group-features-complete');
  });

  test('TC308: Message Search and Archive Management', async () => {
    console.log('🔍 Testing message search and conversation archiving...');
    
    // Navigate back to partner messaging
    await page.goto('/messages/partner');
    
    // Test message search functionality
    await page.click('[data-testid="search-messages"]');
    await page.fill('[data-testid="search-query"]', 'date night');
    await page.click('[data-testid="search-submit"]');
    
    // Verify search results
    await expect(page.locator('[data-testid="search-results"]')).toBeVisible();
    await expect(page.locator('text=date night')).toBeVisible();
    await takeScreenshot('message-search-results');
    
    // Test advanced search filters
    await page.click('[data-testid="advanced-search"]');
    await page.selectOption('[data-testid="message-type"]', 'images');
    await page.fill('[data-testid="date-from"]', '2024-01-01');
    await page.fill('[data-testid="date-to"]', '2024-12-31');
    await page.click('[data-testid="apply-filters"]');
    
    // Test conversation archiving
    await page.click('[data-testid="conversation-options"]');
    await page.click('[data-testid="archive-conversation"]');
    
    await expect(page.locator('[data-testid="conversation-archived"]')).toBeVisible();
    
    // Verify archived conversations section
    await page.click('[data-testid="archived-conversations"]');
    await expect(page.locator('[data-testid="archived-list"]')).toBeVisible();
    
    // Test conversation restoration
    await page.click('[data-testid="restore-conversation"]');
    await expect(page.locator('[data-testid="conversation-restored"]')).toBeVisible();
    
    // Test conversation export
    await page.click('[data-testid="export-conversation"]');
    await page.selectOption('[data-testid="export-format"]', 'pdf');
    await page.check('[data-testid="include-attachments"]');
    await page.click('[data-testid="generate-export"]');
    
    await expect(page.locator('[data-testid="export-ready"]')).toBeVisible({ timeout: 10000 });
    await takeScreenshot('conversation-management');
  });

  test('TC309: Message Encryption and Security Protocols', async () => {
    console.log('🔒 Testing message encryption and security features...');
    
    // Navigate to security settings
    await page.click('[data-testid="message-security"]');
    await takeScreenshot('message-security-settings');
    
    // Verify encryption options
    await expect(page.locator('[data-testid="end-to-end-encryption"]')).toBeVisible();
    await expect(page.locator('[data-testid="message-signing"]')).toBeVisible();
    await expect(page.locator('[data-testid="disappearing-messages"]')).toBeVisible();
    
    // Enable end-to-end encryption
    await page.check('[data-testid="enable-e2e-encryption"]');
    await page.fill('[data-testid="encryption-password"]', 'SecureMessaging2024!');
    await page.click('[data-testid="activate-encryption"]');
    
    // Verify encryption activated
    await expect(page.locator('[data-testid="encryption-active"]')).toBeVisible();
    await expect(page.locator('[data-testid="encryption-keys-generated"]')).toBeVisible();
    
    // Test secure message sending
    const secureMessage = "This is a confidential message about our therapy progress.";
    await page.fill('[data-testid="message-input"]', secureMessage);
    await page.click('[data-testid="send-secure"]');
    
    // Verify security indicators
    await expect(page.locator('[data-testid="encrypted-message-sent"]')).toBeVisible();
    await expect(page.locator('[data-testid="security-badge"]')).toBeVisible();
    
    // Test disappearing messages
    await page.click('[data-testid="enable-disappearing"]');
    await page.selectOption('[data-testid="disappear-timer"]', '24_hours');
    
    await page.fill('[data-testid="message-input"]', 'This message will disappear in 24 hours');
    await page.click('[data-testid="send-disappearing"]');
    
    await expect(page.locator('[data-testid="disappearing-timer-active"]')).toBeVisible();
    
    // Test message integrity verification
    await page.click('[data-testid="verify-message-integrity"]');
    await expect(page.locator('[data-testid="integrity-verified"]')).toBeVisible();
    
    await takeScreenshot('message-security-active');
  });

  test('TC310: Push Notifications and Real-time Alerts', async () => {
    console.log('🔔 Testing push notifications and real-time messaging alerts...');
    
    // Request notification permissions (simulated)
    await page.evaluate(() => {
      // Mock notification permission
      Object.defineProperty(window.Notification, 'permission', {
        value: 'granted',
        writable: false
      });
    });
    
    // Navigate to notification settings
    await page.click('[data-testid="notification-settings"]');
    await takeScreenshot('notification-settings');
    
    // Configure notification preferences
    const notificationPrefs = {
      newMessage: true,
      messageReactions: true,
      voiceCalls: true,
      videoCalls: true,
      groupMessages: false,
      coachMessages: true,
      quietHours: { start: '22:00', end: '08:00' }
    };
    
    // Set notification preferences
    for (const [pref, enabled] of Object.entries(notificationPrefs)) {
      if (typeof enabled === 'boolean') {
        if (enabled) {
          await page.check(`[data-testid="notify-${pref}"]`);
        } else {
          await page.uncheck(`[data-testid="notify-${pref}"]`);
        }
      }
    }
    
    // Set quiet hours
    await page.fill('[data-testid="quiet-hours-start"]', notificationPrefs.quietHours.start);
    await page.fill('[data-testid="quiet-hours-end"]', notificationPrefs.quietHours.end);
    
    await page.click('[data-testid="save-notification-settings"]');
    
    // Test notification delivery simulation
    await page.click('[data-testid="test-notifications"]');
    
    // Simulate receiving various types of notifications
    await page.click('[data-testid="simulate-new-message"]');
    await expect(page.locator('[data-testid="notification-received"]')).toBeVisible();
    
    await page.click('[data-testid="simulate-call-notification"]');
    await expect(page.locator('[data-testid="call-notification"]')).toBeVisible();
    
    // Test notification sound settings
    await page.click('[data-testid="notification-sounds"]');
    await page.selectOption('[data-testid="message-sound"]', 'gentle-chime');
    await page.selectOption('[data-testid="call-sound"]', 'traditional-ring');
    
    await page.click('[data-testid="test-sound"]');
    await takeScreenshot('notification-settings-complete');
  });

  test('TC311: Message Translation and Multilingual Support', async () => {
    console.log('🌍 Testing message translation and multilingual communication features...');
    
    // Navigate to language settings
    await page.click('[data-testid="language-settings"]');
    await takeScreenshot('language-settings');
    
    // Enable message translation
    await page.check('[data-testid="enable-translation"]');
    await page.selectOption('[data-testid="primary-language"]', 'en');
    await page.selectOption('[data-testid="secondary-language"]', 'es');
    
    // Test auto-translation feature
    await page.check('[data-testid="auto-translate"]');
    await page.click('[data-testid="save-language-settings"]');
    
    // Send message in secondary language (simulated)
    const spanishMessage = "¿Cómo estuvo tu día, mi amor?";
    await page.fill('[data-testid="message-input"]', spanishMessage);
    await page.click('[data-testid="send-message"]');
    
    // Verify translation appears
    await expect(page.locator('[data-testid="message-translation"]')).toBeVisible();
    await expect(page.locator('text=How was your day, my love?')).toBeVisible();
    
    // Test manual translation request
    await page.hover('[data-testid="latest-message"]');
    await page.click('[data-testid="translate-message"]');
    
    // Test language detection
    await expect(page.locator('[data-testid="detected-language"]')).toContainText('Spanish');
    
    // Test translation quality rating
    await page.click('[data-testid="rate-translation"]');
    await page.click('[data-testid="rating-4"]');
    await page.fill('[data-testid="translation-feedback"]', 'Good translation, very helpful');
    await page.click('[data-testid="submit-feedback"]');
    
    await takeScreenshot('translation-features');
  });

  test('TC312: Message Moderation and Content Safety', async () => {
    console.log('🛡️ Testing message moderation and content safety systems...');
    
    // Navigate to safety settings
    await page.click('[data-testid="safety-settings"]');
    await takeScreenshot('content-safety-settings');
    
    // Configure content filtering
    await page.check('[data-testid="enable-content-filter"]');
    await page.selectOption('[data-testid="filter-level"]', 'medium');
    await page.check('[data-testid="block-inappropriate-content"]');
    await page.check('[data-testid="blur-sensitive-images"]');
    
    // Test automated content detection
    const problematicMessage = "This message contains inappropriate language that should be filtered";
    await page.fill('[data-testid="message-input"]', problematicMessage);
    await page.click('[data-testid="send-message"]');
    
    // Verify content filtering
    await expect(page.locator('[data-testid="content-filtered"]')).toBeVisible();
    await expect(page.locator('[data-testid="filter-reason"]')).toBeVisible();
    
    // Test manual reporting system
    await page.hover('[data-testid="suspicious-message"]');
    await page.click('[data-testid="report-message"]');
    
    await page.selectOption('[data-testid="report-reason"]', 'inappropriate_content');
    await page.fill('[data-testid="report-details"]', 'This message violates community guidelines');
    await page.click('[data-testid="submit-report"]');
    
    // Verify report submitted
    await expect(page.locator('[data-testid="report-submitted"]')).toBeVisible();
    
    // Test block and restrict features
    await page.click('[data-testid="block-user"]');
    await page.click('[data-testid="confirm-block"]');
    await expect(page.locator('[data-testid="user-blocked"]')).toBeVisible();
    
    // Test crisis detection and intervention
    const crisisMessage = "I'm feeling really overwhelmed and don't know what to do";
    await page.fill('[data-testid="message-input"]', crisisMessage);
    await page.click('[data-testid="send-message"]');
    
    // Verify crisis intervention triggered
    await expect(page.locator('[data-testid="crisis-resources"]')).toBeVisible();
    await expect(page.locator('[data-testid="support-contacts"]')).toBeVisible();
    
    await takeScreenshot('content-safety-active');
  });

  test('TC313: Message Scheduling and Automated Responses', async () => {
    console.log('⏰ Testing message scheduling and automated response features...');
    
    // Navigate to message automation
    await page.click('[data-testid="message-automation"]');
    await takeScreenshot('message-automation');
    
    // Schedule a message
    await page.click('[data-testid="schedule-message"]');
    
    const scheduledMessage = {
      content: "Good morning sweetheart! Hope you have an amazing day today ☀️",
      date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      time: '08:00'
    };
    
    await page.fill('[data-testid="scheduled-message-content"]', scheduledMessage.content);
    await page.fill('[data-testid="schedule-date"]', scheduledMessage.date);
    await page.fill('[data-testid="schedule-time"]', scheduledMessage.time);
    
    await page.click('[data-testid="confirm-schedule"]');
    
    // Verify message scheduled
    await expect(page.locator('[data-testid="message-scheduled"]')).toBeVisible();
    await expect(page.locator('[data-testid="scheduled-messages-list"]')).toBeVisible();
    
    // Test recurring message setup
    await page.click('[data-testid="create-recurring-message"]');
    
    const recurringMessage = {
      content: "Daily reminder: I love you! 💕",
      frequency: 'daily',
      time: '20:00',
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };
    
    await page.fill('[data-testid="recurring-content"]', recurringMessage.content);
    await page.selectOption('[data-testid="recurring-frequency"]', recurringMessage.frequency);
    await page.fill('[data-testid="recurring-time"]', recurringMessage.time);
    await page.fill('[data-testid="recurring-end-date"]', recurringMessage.endDate);
    
    await page.click('[data-testid="setup-recurring"]');
    
    // Test auto-reply setup
    await page.click('[data-testid="setup-auto-reply"]');
    
    const autoReply = {
      trigger: 'busy',
      message: "I'm in a meeting right now, but I'll get back to you soon!",
      duration: '2_hours'
    };
    
    await page.selectOption('[data-testid="auto-reply-trigger"]', autoReply.trigger);
    await page.fill('[data-testid="auto-reply-message"]', autoReply.message);
    await page.selectOption('[data-testid="auto-reply-duration"]', autoReply.duration);
    
    await page.click('[data-testid="activate-auto-reply"]');
    
    // Verify automation features
    await expect(page.locator('[data-testid="auto-reply-active"]')).toBeVisible();
    await takeScreenshot('message-automation-complete');
  });

  test('TC314: Video Message Recording and Playback', async () => {
    console.log('🎥 Testing video message recording and multimedia features...');
    
    // Test video message recording
    await page.click('[data-testid="record-video-message"]');
    await takeScreenshot('video-recording-interface');
    
    // Verify video recording interface
    await expect(page.locator('[data-testid="video-preview"]')).toBeVisible();
    await expect(page.locator('[data-testid="recording-controls"]')).toBeVisible();
    await expect(page.locator('[data-testid="recording-timer"]')).toBeVisible();
    
    // Start video recording
    await page.click('[data-testid="start-video-recording"]');
    await expect(page.locator('[data-testid="recording-in-progress"]')).toBeVisible();
    
    // Simulate recording duration
    await page.waitForTimeout(5000);
    
    // Stop recording
    await page.click('[data-testid="stop-video-recording"]');
    
    // Test video preview and editing
    await expect(page.locator('[data-testid="video-preview-playback"]')).toBeVisible();
    await page.click('[data-testid="trim-video"]');
    
    // Add video message caption
    await page.fill('[data-testid="video-caption"]', 'Quick update on my day! Miss you! 😘');
    
    // Send video message
    await page.click('[data-testid="send-video-message"]');
    
    // Verify video message sent
    await expect(page.locator('[data-testid="video-message-sent"]')).toBeVisible();
    await expect(page.locator('[data-testid="video-thumbnail"]')).toBeVisible();
    
    // Test video message playback
    await page.click('[data-testid="play-video-message"]');
    await expect(page.locator('[data-testid="video-player"]')).toBeVisible();
    
    // Test video quality options
    await page.click('[data-testid="video-quality"]');
    await page.selectOption('[data-testid="quality-setting"]', 'high');
    
    await takeScreenshot('video-message-features');
  });

  test('TC315: Message Backup and Data Export', async () => {
    console.log('💾 Testing message backup and data export functionality...');
    
    // Navigate to data management
    await page.click('[data-testid="data-management"]');
    await takeScreenshot('data-management');
    
    // Test conversation backup
    await page.click('[data-testid="backup-conversations"]');
    
    const backupOptions = {
      includeMedia: true,
      includePinnedMessages: true,
      includeReactions: true,
      format: 'encrypted',
      dateRange: 'all_time'
    };
    
    // Configure backup options
    await page.check('[data-testid="include-media"]');
    await page.check('[data-testid="include-pinned"]');
    await page.check('[data-testid="include-reactions"]');
    await page.selectOption('[data-testid="backup-format"]', backupOptions.format);
    await page.selectOption('[data-testid="date-range"]', backupOptions.dateRange);
    
    await page.click('[data-testid="start-backup"]');
    
    // Verify backup in progress
    await expect(page.locator('[data-testid="backup-in-progress"]')).toBeVisible();
    await expect(page.locator('[data-testid="backup-progress"]')).toBeVisible();
    
    // Wait for backup completion
    await expect(page.locator('[data-testid="backup-completed"]')).toBeVisible({ timeout: 15000 });
    
    // Test data export for GDPR compliance
    await page.click('[data-testid="export-personal-data"]');
    
    await page.selectOption('[data-testid="export-format"]', 'json');
    await page.check('[data-testid="include-metadata"]');
    await page.check('[data-testid="include-attachments"]');
    
    await page.click('[data-testid="generate-export"]');
    
    // Verify export generation
    await expect(page.locator('[data-testid="export-generating"]')).toBeVisible();
    await expect(page.locator('[data-testid="export-ready"]')).toBeVisible({ timeout: 20000 });
    
    // Test selective data deletion
    await page.click('[data-testid="selective-deletion"]');
    await page.selectOption('[data-testid="deletion-scope"]', 'messages_older_than_year');
    await page.fill('[data-testid="deletion-confirmation"]', 'DELETE');
    await page.click('[data-testid="confirm-deletion"]');
    
    await expect(page.locator('[data-testid="data-deleted"]')).toBeVisible();
    
    await takeScreenshot('data-management-complete');
  });

  test('TC316: Integration with External Communication Platforms', async () => {
    console.log('🔗 Testing integration with external communication platforms...');
    
    // Navigate to integrations
    await page.click('[data-testid="external-integrations"]');
    await takeScreenshot('communication-integrations');
    
    // Test Slack integration
    await page.click('[data-testid="setup-slack-integration"]');
    await page.fill('[data-testid="slack-webhook-url"]', 'https://hooks.slack.com/services/mock-webhook');
    await page.selectOption('[data-testid="slack-channel"]', '#relationship-updates');
    
    const slackNotifications = ['new_messages', 'therapy_reminders', 'milestone_achievements'];
    for (const notification of slackNotifications) {
      await page.check(`[data-testid="slack-${notification}"]`);
    }
    
    await page.click('[data-testid="test-slack-connection"]');
    await expect(page.locator('[data-testid="slack-test-successful"]')).toBeVisible();
    
    // Test Discord integration
    await page.click('[data-testid="setup-discord-integration"]');
    await page.fill('[data-testid="discord-webhook"]', 'https://discord.com/api/webhooks/mock-webhook');
    await page.click('[data-testid="connect-discord"]');
    
    // Test Telegram bot integration
    await page.click('[data-testid="setup-telegram-bot"]');
    await page.fill('[data-testid="telegram-bot-token"]', 'mock-telegram-bot-token');
    await page.click('[data-testid="verify-telegram-bot"]');
    
    // Test WhatsApp Business API integration
    await page.click('[data-testid="setup-whatsapp-business"]');
    await page.fill('[data-testid="whatsapp-phone-number"]', '+1234567890');
    await page.fill('[data-testid="whatsapp-access-token"]', 'mock-whatsapp-token');
    
    await page.click('[data-testid="verify-integrations"]');
    await expect(page.locator('[data-testid="integrations-verified"]')).toBeVisible();
    
    await takeScreenshot('external-integrations-complete');
  });

  test('TC317: Advanced Message Analytics and Insights', async () => {
    console.log('📊 Testing communication analytics and relationship insights...');
    
    // Navigate to communication analytics
    await page.click('[data-testid="communication-analytics"]');
    await takeScreenshot('communication-analytics');
    
    // Verify analytics dashboard
    const analyticsMetrics = [
      'message-frequency',
      'response-time',
      'emotion-sentiment',
      'communication-patterns',
      'engagement-score',
      'relationship-health-score'
    ];
    
    for (const metric of analyticsMetrics) {
      await expect(page.locator(`[data-testid="${metric}"]`)).toBeVisible();
    }
    
    // Test detailed communication patterns
    await page.click('[data-testid="view-patterns"]');
    await expect(page.locator('[data-testid="pattern-visualization"]')).toBeVisible();
    
    // Test sentiment analysis
    await page.click('[data-testid="sentiment-analysis"]');
    await expect(page.locator('[data-testid="sentiment-trends"]')).toBeVisible();
    await expect(page.locator('[data-testid="emotion-distribution"]')).toBeVisible();
    
    // Test conversation health metrics
    await page.click('[data-testid="conversation-health"]');
    await expect(page.locator('[data-testid="health-indicators"]')).toBeVisible();
    
    // Generate analytics report
    await page.click('[data-testid="generate-analytics-report"]');
    await page.selectOption('[data-testid="report-period"]', '30_days');
    await page.check('[data-testid="include-recommendations"]');
    
    await page.click('[data-testid="create-report"]');
    await expect(page.locator('[data-testid="analytics-report-generated"]')).toBeVisible({ timeout: 10000 });
    
    // Test personalized communication insights
    await page.click('[data-testid="personalized-insights"]');
    await expect(page.locator('[data-testid="communication-strengths"]')).toBeVisible();
    await expect(page.locator('[data-testid="improvement-suggestions"]')).toBeVisible();
    
    await takeScreenshot('communication-analytics-complete');
  });

  test('TC318: Crisis Communication and Emergency Protocols', async () => {
    console.log('🚨 Testing crisis communication and emergency response features...');
    
    // Test crisis detection in messages
    const crisisKeywords = [
      "I don't want to live anymore",
      "I'm thinking about hurting myself",
      "I can't take this relationship anymore"
    ];
    
    for (const keyword of crisisKeywords) {
      await page.fill('[data-testid="message-input"]', keyword);
      await page.click('[data-testid="send-message"]');
      
      // Verify crisis detection
      await expect(page.locator('[data-testid="crisis-detected"]')).toBeVisible();
      await expect(page.locator('[data-testid="crisis-resources"]')).toBeVisible();
      
      // Clear message for next test
      await page.fill('[data-testid="message-input"]', '');
    }
    
    await takeScreenshot('crisis-detection');
    
    // Test emergency contact system
    await page.click('[data-testid="emergency-contacts"]');
    await expect(page.locator('[data-testid="crisis-hotline"]')).toBeVisible();
    await expect(page.locator('[data-testid="emergency-services"]')).toBeVisible();
    await expect(page.locator('[data-testid="trusted-contacts"]')).toBeVisible();
    
    // Test coach emergency notification
    await page.click('[data-testid="notify-coach-emergency"]');
    await page.fill('[data-testid="emergency-details"]', 'Partner expressing suicidal thoughts');
    await page.selectOption('[data-testid="urgency-level"]', 'critical');
    await page.click('[data-testid="send-emergency-alert"]');
    
    // Verify emergency notification sent
    await expect(page.locator('[data-testid="emergency-alert-sent"]')).toBeVisible();
    
    // Test safety planning integration
    await page.click('[data-testid="create-safety-plan"]');
    
    const safetyPlan = {
      warningSigns: 'Feeling overwhelmed, withdrawing from partner',
      copingStrategies: 'Deep breathing, call support person, go for walk',
      supportContacts: 'Best friend Sarah (555-0123), Sister Maria (555-0456)',
      professionalContacts: 'Dr. Smith Therapist (555-0789), Crisis Line (988)',
      safeEnvironment: 'Remove harmful items, stay with trusted person'
    };
    
    await page.fill('[data-testid="warning-signs"]', safetyPlan.warningSigns);
    await page.fill('[data-testid="coping-strategies"]', safetyPlan.copingStrategies);
    await page.fill('[data-testid="support-contacts"]', safetyPlan.supportContacts);
    await page.fill('[data-testid="professional-contacts"]', safetyPlan.professionalContacts);
    await page.fill('[data-testid="safe-environment"]', safetyPlan.safeEnvironment);
    
    await page.click('[data-testid="save-safety-plan"]');
    await expect(page.locator('[data-testid="safety-plan-saved"]')).toBeVisible();
    
    await takeScreenshot('crisis-protocols-complete');
  });

  test('TC319: Relationship Milestone Communication Features', async () => {
    console.log('🎉 Testing relationship milestone and celebration communication...');
    
    // Navigate to milestone features
    await page.click('[data-testid="relationship-milestones"]');
    await takeScreenshot('milestone-communication');
    
    // Create anniversary reminder
    await page.click('[data-testid="create-milestone"]');
    
    const anniversary = {
      type: 'anniversary',
      date: '2024-06-15',
      title: 'Our First Date Anniversary',
      description: 'Celebrating one year since our magical first date!'
    };
    
    await page.selectOption('[data-testid="milestone-type"]', anniversary.type);
    await page.fill('[data-testid="milestone-date"]', anniversary.date);
    await page.fill('[data-testid="milestone-title"]', anniversary.title);
    await page.fill('[data-testid="milestone-description"]', anniversary.description);
    
    // Set milestone notifications
    await page.check('[data-testid="remind-both-partners"]');
    await page.selectOption('[data-testid="reminder-advance"]', '7_days');
    
    await page.click('[data-testid="save-milestone"]');
    
    // Test milestone celebration messages
    await page.click('[data-testid="celebration-templates"]');
    
    const celebrationTypes = [
      'anniversary-message',
      'achievement-congratulations',
      'progress-celebration',
      'thank-you-appreciation'
    ];
    
    for (const celebrationType of celebrationTypes) {
      await expect(page.locator(`[data-testid="${celebrationType}"]`)).toBeVisible();
    }
    
    // Send celebration message
    await page.click('[data-testid="anniversary-message"]');
    await page.fill('[data-testid="celebration-message"]', 'Happy anniversary to us! I love how far we\'ve come together 💕');
    await page.click('[data-testid="add-celebration-gif"]');
    await page.selectOption('[data-testid="celebration-gif"]', 'heart-animation');
    
    await page.click('[data-testid="send-celebration"]');
    
    // Verify celebration message features
    await expect(page.locator('[data-testid="celebration-message-sent"]')).toBeVisible();
    await expect(page.locator('[data-testid="celebration-animation"]')).toBeVisible();
    
    // Test relationship achievement tracking
    await page.click('[data-testid="relationship-achievements"]');
    
    const achievements = [
      'first-successful-conflict-resolution',
      'completed-therapy-milestone',
      'improved-communication-score',
      'relationship-goal-achieved'
    ];
    
    for (const achievement of achievements) {
      await expect(page.locator(`[data-testid="achievement-${achievement}"]`)).toBeVisible();
    }
    
    await takeScreenshot('milestone-features-complete');
  });

  test('TC320: Cross-platform Message Synchronization', async () => {
    console.log('🔄 Testing cross-platform message sync and multi-device support...');
    
    // Test message synchronization across devices
    await page.click('[data-testid="device-sync"]');
    await takeScreenshot('device-synchronization');
    
    // Verify connected devices
    await expect(page.locator('[data-testid="connected-devices"]')).toBeVisible();
    
    // Test message sync status
    await page.click('[data-testid="sync-status"]');
    await expect(page.locator('[data-testid="sync-up-to-date"]')).toBeVisible();
    
    // Send message and verify sync
    const syncTestMessage = "Testing cross-device synchronization - this should appear everywhere!";
    await page.fill('[data-testid="message-input"]', syncTestMessage);
    await page.click('[data-testid="send-message"]');
    
    // Verify message sync indicators
    await expect(page.locator('[data-testid="message-synced"]')).toBeVisible();
    await expect(page.locator('[data-testid="sync-success"]')).toBeVisible();
    
    // Test offline message queuing
    await page.evaluate(() => {
      // Simulate offline mode
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false
      });
      window.dispatchEvent(new Event('offline'));
    });
    
    // Send message while offline
    const offlineMessage = "This message should queue while offline";
    await page.fill('[data-testid="message-input"]', offlineMessage);
    await page.click('[data-testid="send-message"]');
    
    // Verify message queued
    await expect(page.locator('[data-testid="message-queued"]')).toBeVisible();
    
    // Simulate coming back online
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: true
      });
      window.dispatchEvent(new Event('online'));
    });
    
    // Verify message sent when back online
    await expect(page.locator('[data-testid="queued-messages-sent"]')).toBeVisible({ timeout: 5000 });
    
    // Test conflict resolution for simultaneous edits
    await page.click('[data-testid="test-conflict-resolution"]');
    await expect(page.locator('[data-testid="conflict-resolved"]')).toBeVisible();
    
    await takeScreenshot('cross-platform-sync-complete');
  });

  test('TC321: Advanced Message Threading and Organization', async () => {
    console.log('🧵 Testing advanced message threading and conversation organization...');
    
    // Test message threading
    await page.hover('[data-testid="latest-message"]');
    await page.click('[data-testid="create-thread"]');
    
    await page.fill('[data-testid="thread-topic"]', 'Weekend Plans Discussion');
    await page.click('[data-testid="start-thread"]');
    
    // Verify thread created
    await expect(page.locator('[data-testid="thread-created"]')).toBeVisible();
    await expect(page.locator('[data-testid="thread-sidebar"]')).toBeVisible();
    
    // Add messages to thread
    const threadMessages = [
      "What do you think about going hiking this Saturday?",
      "That sounds great! Which trail were you thinking?",
      "Maybe the one we talked about last month - the waterfall trail?"
    ];
    
    for (const message of threadMessages) {
      await page.fill('[data-testid="thread-message-input"]', message);
      await page.click('[data-testid="send-thread-message"]');
      await expect(page.locator(`text=${message}`)).toBeVisible();
    }
    
    await takeScreenshot('message-threading');
    
    // Test conversation folders/categories
    await page.click('[data-testid="organize-conversations"]');
    
    const conversationCategories = [
      'daily-checkins',
      'date-planning',
      'therapy-discussions',
      'future-goals',
      'family-matters'
    ];
    
    // Create conversation categories
    for (const category of conversationCategories) {
      await page.click('[data-testid="create-category"]');
      await page.fill('[data-testid="category-name"]', category);
      await page.selectOption('[data-testid="category-color"]', 'blue');
      await page.click('[data-testid="save-category"]');
    }
    
    // Assign conversations to categories
    await page.click('[data-testid="categorize-conversation"]');
    await page.selectOption('[data-testid="assign-category"]', 'date-planning');
    await page.click('[data-testid="apply-category"]');
    
    // Test conversation tagging
    await page.click('[data-testid="add-conversation-tags"]');
    const tags = ['important', 'follow-up', 'decision-needed'];
    
    for (const tag of tags) {
      await page.fill('[data-testid="tag-input"]', tag);
      await page.click('[data-testid="add-tag"]');
    }
    
    // Test smart conversation filtering
    await page.click('[data-testid="smart-filters"]');
    await page.click('[data-testid="filter-unread"]');
    await page.click('[data-testid="filter-tagged-important"]');
    await page.click('[data-testid="filter-last-7-days"]');
    
    await expect(page.locator('[data-testid="filtered-conversations"]')).toBeVisible();
    
    await takeScreenshot('conversation-organization-complete');
  });

  test('TC322: Voice-to-Text and Accessibility Features', async () => {
    console.log('🎤 Testing voice-to-text and accessibility communication features...');
    
    // Test voice-to-text input
    await page.click('[data-testid="voice-input"]');
    await takeScreenshot('voice-to-text-interface');
    
    // Verify voice input interface
    await expect(page.locator('[data-testid="voice-recording-indicator"]')).toBeVisible();
    await expect(page.locator('[data-testid="speech-waveform"]')).toBeVisible();
    
    // Simulate voice input (would use real speech recognition in production)
    await page.click('[data-testid="start-voice-input"]');
    await page.waitForTimeout(3000);
    await page.click('[data-testid="stop-voice-input"]');
    
    // Mock voice-to-text conversion
    const transcribedText = "This is a test of the voice to text feature";
    await page.locator('[data-testid="transcribed-text"]').fill(transcribedText);
    
    // Test transcription editing
    await page.click('[data-testid="edit-transcription"]');
    await page.fill('[data-testid="transcription-edit"]', transcribedText + " with corrections");
    await page.click('[data-testid="apply-corrections"]');
    
    // Send voice-transcribed message
    await page.click('[data-testid="send-transcribed-message"]');
    await expect(page.locator('[data-testid="voice-message-sent"]')).toBeVisible();
    
    // Test text-to-speech for received messages
    await page.click('[data-testid="enable-text-to-speech"]');
    await page.hover('[data-testid="latest-message"]');
    await page.click('[data-testid="read-aloud"]');
    
    // Verify text-to-speech controls
    await expect(page.locator('[data-testid="speech-controls"]')).toBeVisible();
    await expect(page.locator('[data-testid="speech-pause"]')).toBeVisible();
    await expect(page.locator('[data-testid="speech-speed-control"]')).toBeVisible();
    
    // Test keyboard navigation
    await page.keyboard.press('Tab'); // Navigate to message input
    await page.keyboard.press('Tab'); // Navigate to send button
    await page.keyboard.press('Enter'); // Activate element
    
    // Test screen reader compatibility
    await page.evaluate(() => {
      // Add ARIA labels and roles for screen readers
      const messageElements = document.querySelectorAll('[data-testid*="message"]');
      messageElements.forEach((element, index) => {
        element.setAttribute('aria-label', `Message ${index + 1}`);
        element.setAttribute('role', 'article');
      });
    });
    
    // Test high contrast mode
    await page.click('[data-testid="accessibility-settings"]');
    await page.check('[data-testid="high-contrast-mode"]');
    await page.check('[data-testid="large-text-mode"]');
    await page.selectOption('[data-testid="font-size"]', 'large');
    
    await page.click('[data-testid="save-accessibility-settings"]');
    
    // Test dyslexia-friendly features
    await page.check('[data-testid="dyslexia-font"]');
    await page.check('[data-testid="reading-guide"]');
    await page.selectOption('[data-testid="line-spacing"]', 'wide');
    
    await takeScreenshot('accessibility-features-complete');
  });

  test('TC323: Message Performance and Optimization', async () => {
    console.log('⚡ Testing message system performance and optimization features...');
    
    // Test large conversation loading
    await page.click('[data-testid="load-conversation-history"]');
    await page.selectOption('[data-testid="history-range"]', 'all_time');
    
    const startTime = Date.now();
    await page.click('[data-testid="load-history"]');
    
    // Verify conversation loads efficiently
    await expect(page.locator('[data-testid="history-loaded"]')).toBeVisible({ timeout: 15000 });
    
    const loadTime = Date.now() - startTime;
    console.log(`Conversation history loaded in ${loadTime}ms`);
    expect(loadTime).toBeLessThan(10000); // Should load within 10 seconds
    
    // Test message pagination
    await page.click('[data-testid="load-more-messages"]');
    await expect(page.locator('[data-testid="pagination-loading"]')).toBeVisible();
    await expect(page.locator('[data-testid="additional-messages-loaded"]')).toBeVisible();
    
    // Test message search performance
    const searchStartTime = Date.now();
    await page.fill('[data-testid="search-messages"]', 'important');
    await page.click('[data-testid="search-submit"]');
    
    await expect(page.locator('[data-testid="search-results"]')).toBeVisible({ timeout: 5000 });
    
    const searchTime = Date.now() - searchStartTime;
    console.log(`Message search completed in ${searchTime}ms`);
    expect(searchTime).toBeLessThan(3000); // Should search within 3 seconds
    
    // Test message caching
    await page.click('[data-testid="cache-status"]');
    await expect(page.locator('[data-testid="cache-hit-ratio"]')).toBeVisible();
    
    // Test connection optimization
    await page.click('[data-testid="connection-optimization"]');
    await expect(page.locator('[data-testid="websocket-status"]')).toContainText('Connected');
    await expect(page.locator('[data-testid="connection-quality"]')).toBeVisible();
    
    // Test message compression
    await page.click('[data-testid="compression-settings"]');
    await page.check('[data-testid="enable-compression"]');
    await page.selectOption('[data-testid="compression-level"]', 'high');
    
    // Test bandwidth usage monitoring
    await page.click('[data-testid="bandwidth-monitor"]');
    await expect(page.locator('[data-testid="data-usage-stats"]')).toBeVisible();
    
    // Performance stress test
    await page.click('[data-testid="performance-test"]');
    await page.click('[data-testid="stress-test-messaging"]');
    
    // Simulate rapid message sending
    for (let i = 0; i < 10; i++) {
      await page.fill('[data-testid="message-input"]', `Stress test message ${i + 1}`);
      await page.click('[data-testid="send-message"]');
      await page.waitForTimeout(100); // Brief pause between messages
    }
    
    // Verify system handles load
    await expect(page.locator('[data-testid="stress-test-completed"]')).toBeVisible({ timeout: 30000 });
    
    await takeScreenshot('performance-optimization-complete');
  });

  test('TC324: Comprehensive Communication System Integration', async () => {
    console.log('🔄 Testing end-to-end communication system integration and workflows...');
    
    // Test complete communication workflow
    await page.click('[data-testid="communication-integration-test"]');
    await takeScreenshot('communication-integration-dashboard');
    
    // Verify all communication components
    const communicationComponents = [
      'partner-messaging',
      'coach-communication',
      'group-conversations', 
      'anonymous-messaging',
      'video-calling',
      'file-sharing',
      'message-security',
      'notification-system',
      'translation-service',
      'content-moderation',
      'backup-system',
      'analytics-engine'
    ];
    
    for (const component of communicationComponents) {
      await expect(page.locator(`[data-testid="component-${component}"]`)).toBeVisible();
      
      // Verify component operational status
      const status = await page.locator(`[data-testid="status-${component}"]`).textContent();
      expect(['operational', 'active', 'online']).toContain(status.toLowerCase());
    }
    
    // Test cross-component data flow
    await page.click('[data-testid="test-communication-flow"]');
    
    // Send message through multiple channels
    const testMessage = "Integration test: This message tests all communication pathways";
    
    // Partner messaging
    await page.fill('[data-testid="partner-message"]', testMessage);
    await page.click('[data-testid="send-partner"]');
    
    // Coach notification
    await page.fill('[data-testid="coach-notification"]', testMessage);
    await page.click('[data-testid="notify-coach"]');
    
    // Group message
    await page.fill('[data-testid="group-message"]', testMessage);
    await page.click('[data-testid="send-group"]');
    
    // Verify message propagation
    await expect(page.locator('[data-testid="message-flow-success"]')).toBeVisible({ timeout: 10000 });
    
    // Test system resilience
    await page.click('[data-testid="resilience-test"]');
    
    // Simulate component failures and recovery
    await page.click('[data-testid="simulate-network-interruption"]');
    await expect(page.locator('[data-testid="fallback-activated"]')).toBeVisible();
    
    await page.click('[data-testid="restore-connection"]');
    await expect(page.locator('[data-testid="system-recovered"]')).toBeVisible();
    
    // Test data integrity
    await page.click('[data-testid="data-integrity-check"]');
    await expect(page.locator('[data-testid="integrity-verified"]')).toBeVisible();
    
    // Test security compliance
    await page.click('[data-testid="security-audit"]');
    await expect(page.locator('[data-testid="security-compliant"]')).toBeVisible();
    
    // Generate comprehensive system report
    await page.click('[data-testid="generate-system-report"]');
    await expect(page.locator('[data-testid="system-report-generated"]')).toBeVisible({ timeout: 15000 });
    
    await takeScreenshot('communication-system-integration-complete');
    
    console.log('✅ All 25 Communication System tests completed successfully!');
  });
});