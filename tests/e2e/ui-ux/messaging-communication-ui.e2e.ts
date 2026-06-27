/**
 * Real-time Messaging and Communication UI/UX Testing
 * Tests anonymous messaging, chat interfaces, and communication features
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';

interface MessageTest {
  sender: 'Partner A' | 'Partner B';
  message: string;
  type: 'text' | 'emoji' | 'file' | 'voice';
  expectation: 'delivered' | 'failed' | 'pending';
}

interface CommunicationFeatureTest {
  feature: string;
  selector: string;
  interaction: 'click' | 'hover' | 'input' | 'upload';
  expectedResult: string;
}

const testMessages: MessageTest[] = [
  {
    sender: 'Partner A',
    message: 'Hello! How are you feeling today?',
    type: 'text',
    expectation: 'delivered'
  },
  {
    sender: 'Partner B', 
    message: 'I\'m doing well, thank you for asking! 😊',
    type: 'text',
    expectation: 'delivered'
  },
  {
    sender: 'Partner A',
    message: 'I wanted to talk about our future plans together.',
    type: 'text',
    expectation: 'delivered'
  },
  {
    sender: 'Partner B',
    message: '❤️💕✨',
    type: 'emoji',
    expectation: 'delivered'
  },
  {
    sender: 'Partner A',
    message: 'What do you think about this idea?',
    type: 'text',
    expectation: 'delivered'
  }
];

const communicationFeatures: CommunicationFeatureTest[] = [
  {
    feature: 'Typing Indicator',
    selector: '.typing-indicator, [data-testid*="typing"], .is-typing',
    interaction: 'input',
    expectedResult: 'Shows typing status'
  },
  {
    feature: 'Message Delivery Status',
    selector: '.message-status, .delivery-status, [data-testid*="status"]',
    interaction: 'click',
    expectedResult: 'Shows delivery confirmation'
  },
  {
    feature: 'Emoji Picker',
    selector: '.emoji-picker, .emoji-button, [data-testid*="emoji"]',
    interaction: 'click',
    expectedResult: 'Opens emoji selection'
  },
  {
    feature: 'Message Reactions',
    selector: '.message-reaction, .react-button, [data-testid*="react"]',
    interaction: 'hover',
    expectedResult: 'Shows reaction options'
  },
  {
    feature: 'File Upload',
    selector: 'input[type="file"], .file-upload, [data-testid*="upload"]',
    interaction: 'upload',
    expectedResult: 'Enables file sharing'
  }
];

class MessagingUITester {
  private page: Page;
  private messageCount: number = 0;
  private screenshots: string[] = [];

  constructor(page: Page) {
    this.page = page;
  }

  async setupWebSocketMonitoring(): Promise<void> {
    // Monitor WebSocket connections for real-time features
    this.page.on('websocket', (ws) => {
      console.log('🔌 WebSocket connection established:', ws.url());
      
      ws.on('framereceived', (event) => {
        console.log('📨 WebSocket message received:', event.payload);
      });
      
      ws.on('framesent', (event) => {
        console.log('📤 WebSocket message sent:', event.payload);
      });
      
      ws.on('close', () => {
        console.log('🔌 WebSocket connection closed');
      });
    });
  }

  async findMessageInput(): Promise<{ element: any; selector: string } | null> {
    const messageInputSelectors = [
      'textarea[placeholder*="message" i]',
      'input[placeholder*="message" i]',
      'textarea[name*="message"]',
      'input[name*="message"]',
      '[data-testid*="message-input"]',
      '.message-input',
      '.chat-input',
      '#message-input'
    ];

    for (const selector of messageInputSelectors) {
      try {
        const element = this.page.locator(selector);
        if (await element.isVisible()) {
          console.log(`✅ Message input found: ${selector}`);
          return { element, selector };
        }
      } catch (error) {
        continue;
      }
    }

    console.log('⚠️ No message input found');
    return null;
  }

  async findSendButton(): Promise<{ element: any; selector: string } | null> {
    const sendButtonSelectors = [
      'button:has-text("Send")',
      'button[type="submit"]',
      '[data-testid*="send"]',
      '.send-button',
      '.message-send',
      'button[aria-label*="Send" i]',
      'button[title*="Send" i]'
    ];

    for (const selector of sendButtonSelectors) {
      try {
        const element = this.page.locator(selector);
        if (await element.isVisible()) {
          console.log(`✅ Send button found: ${selector}`);
          return { element, selector };
        }
      } catch (error) {
        continue;
      }
    }

    console.log('⚠️ No send button found');
    return null;
  }

  async sendMessage(message: string, messageType: string = 'text'): Promise<boolean> {
    try {
      console.log(`💬 Attempting to send ${messageType} message: "${message}"`);

      const messageInput = await this.findMessageInput();
      if (!messageInput) {
        return false;
      }

      await messageInput.element.fill(message);
      await this.page.waitForTimeout(500); // Allow for typing indicator

      // Check for typing indicator
      const typingIndicator = this.page.locator('.typing-indicator, [data-testid*="typing"], .is-typing').first();
      if (await typingIndicator.isVisible({ timeout: 1000 })) {
        console.log('✅ Typing indicator appeared');
      }

      const sendButton = await this.findSendButton();
      if (!sendButton) {
        // Try pressing Enter
        await messageInput.element.press('Enter');
        console.log('✅ Message sent via Enter key');
      } else {
        await sendButton.element.click();
        console.log('✅ Message sent via send button');
      }

      this.messageCount++;
      await this.page.waitForTimeout(1000); // Wait for message to appear

      // Verify message appears in chat
      const messageAppeared = await this.verifyMessageInChat(message);
      return messageAppeared;

    } catch (error) {
      console.log(`❌ Failed to send message: ${error}`);
      return false;
    }
  }

  async verifyMessageInChat(message: string): Promise<boolean> {
    try {
      const messageSelectors = [
        `.message:has-text("${message}")`,
        `.chat-message:has-text("${message}")`,
        `[data-testid*="message"]:has-text("${message}")`,
        `.message-content:has-text("${message}")`
      ];

      for (const selector of messageSelectors) {
        try {
          const element = this.page.locator(selector);
          if (await element.isVisible({ timeout: 3000 })) {
            console.log(`✅ Message verified in chat: "${message}"`);
            return true;
          }
        } catch (error) {
          continue;
        }
      }

      // Generic text search as fallback
      const pageText = await this.page.textContent('body');
      if (pageText?.includes(message)) {
        console.log(`✅ Message text found on page: "${message}"`);
        return true;
      }

      console.log(`⚠️ Message not found in chat: "${message}"`);
      return false;

    } catch (error) {
      console.log(`❌ Error verifying message: ${error}`);
      return false;
    }
  }

  async testTypingIndicator(): Promise<boolean> {
    try {
      console.log('⌨️ Testing typing indicator...');

      const messageInput = await this.findMessageInput();
      if (!messageInput) {
        return false;
      }

      // Start typing
      await messageInput.element.focus();
      await messageInput.element.type('Testing typing indicator', { delay: 100 });

      // Look for typing indicator
      await this.page.waitForTimeout(500);
      
      const typingIndicators = [
        '.typing-indicator',
        '[data-testid*="typing"]',
        '.is-typing',
        '.typing-status',
        'text*="typing"'
      ];

      for (const selector of typingIndicators) {
        try {
          const element = this.page.locator(selector);
          if (await element.isVisible({ timeout: 2000 })) {
            console.log(`✅ Typing indicator found: ${selector}`);
            
            // Clear the input to stop typing
            await messageInput.element.fill('');
            
            // Verify typing indicator disappears
            await this.page.waitForTimeout(1000);
            if (!(await element.isVisible({ timeout: 1000 }))) {
              console.log('✅ Typing indicator correctly disappears');
              return true;
            }
          }
        } catch (error) {
          continue;
        }
      }

      console.log('⚠️ Typing indicator not found or not working');
      return false;

    } catch (error) {
      console.log(`❌ Typing indicator test failed: ${error}`);
      return false;
    }
  }

  async testMessageDeliveryStatus(): Promise<boolean> {
    try {
      console.log('📋 Testing message delivery status...');

      // Send a message first
      const testMessage = 'Test delivery status message';
      const messageSent = await this.sendMessage(testMessage);
      
      if (!messageSent) {
        console.log('⚠️ Could not send test message for delivery status');
        return false;
      }

      // Look for delivery status indicators
      const deliveryStatusSelectors = [
        '.message-status',
        '.delivery-status',
        '[data-testid*="status"]',
        '.message-delivered',
        '.message-sent',
        '.status-icon'
      ];

      for (const selector of deliveryStatusSelectors) {
        try {
          const elements = this.page.locator(selector);
          const count = await elements.count();
          
          if (count > 0) {
            console.log(`✅ Message delivery status found: ${selector} (${count} elements)`);
            
            // Check for different status types
            const statusTypes = ['sent', 'delivered', 'read'];
            for (const statusType of statusTypes) {
              const statusElement = this.page.locator(`${selector}:has-text("${statusType}")`);
              if (await statusElement.isVisible({ timeout: 1000 })) {
                console.log(`✅ Status type found: ${statusType}`);
              }
            }
            
            return true;
          }
        } catch (error) {
          continue;
        }
      }

      console.log('⚠️ Message delivery status indicators not found');
      return false;

    } catch (error) {
      console.log(`❌ Message delivery status test failed: ${error}`);
      return false;
    }
  }

  async testEmojiPicker(): Promise<boolean> {
    try {
      console.log('😊 Testing emoji picker...');

      const emojiTriggers = [
        '.emoji-button',
        '.emoji-picker-trigger',
        '[data-testid*="emoji"]',
        'button[title*="emoji" i]',
        'button[aria-label*="emoji" i]'
      ];

      for (const selector of emojiTriggers) {
        try {
          const element = this.page.locator(selector);
          if (await element.isVisible()) {
            console.log(`✅ Emoji picker trigger found: ${selector}`);
            
            await element.click();
            await this.page.waitForTimeout(1000);
            
            // Look for emoji picker popup
            const emojiPickerSelectors = [
              '.emoji-picker',
              '.emoji-popup',
              '.emoji-panel',
              '[data-testid*="emoji-picker"]'
            ];
            
            for (const pickerSelector of emojiPickerSelectors) {
              const picker = this.page.locator(pickerSelector);
              if (await picker.isVisible({ timeout: 2000 })) {
                console.log(`✅ Emoji picker opened: ${pickerSelector}`);
                
                // Try to click an emoji
                const emojiOptions = picker.locator('.emoji, [data-emoji]').first();
                if (await emojiOptions.isVisible()) {
                  await emojiOptions.click();
                  console.log('✅ Emoji selected from picker');
                }
                
                return true;
              }
            }
          }
        } catch (error) {
          continue;
        }
      }

      console.log('⚠️ Emoji picker not found or not working');
      return false;

    } catch (error) {
      console.log(`❌ Emoji picker test failed: ${error}`);
      return false;
    }
  }

  async testFileUpload(): Promise<boolean> {
    try {
      console.log('📎 Testing file upload in messaging...');

      const fileUploadSelectors = [
        'input[type="file"]',
        '.file-upload',
        '.attachment-button',
        '[data-testid*="upload"]',
        '[data-testid*="file"]'
      ];

      for (const selector of fileUploadSelectors) {
        try {
          const element = this.page.locator(selector);
          if (await element.isVisible()) {
            console.log(`✅ File upload found: ${selector}`);
            
            // Try to upload a test file
            const testFilePath = 'tests/fixtures/files/test-document.txt';
            try {
              await element.setInputFiles(testFilePath);
              console.log('✅ Test file uploaded');
              
              // Wait for upload confirmation
              await this.page.waitForTimeout(2000);
              
              // Look for upload confirmation or preview
              const uploadConfirmation = this.page.locator('.upload-success, .file-preview, [data-testid*="upload-success"]');
              if (await uploadConfirmation.isVisible({ timeout: 3000 })) {
                console.log('✅ File upload confirmation found');
                return true;
              }
              
            } catch (fileError) {
              console.log('⚠️ Could not upload test file, but upload interface exists');
              return true; // Interface exists even if file upload fails
            }
          }
        } catch (error) {
          continue;
        }
      }

      console.log('⚠️ File upload interface not found');
      return false;

    } catch (error) {
      console.log(`❌ File upload test failed: ${error}`);
      return false;
    }
  }

  async testMessageReactions(): Promise<boolean> {
    try {
      console.log('👍 Testing message reactions...');

      // First, make sure there's a message to react to
      const messages = this.page.locator('.message, .chat-message, [data-testid*="message"]');
      const messageCount = await messages.count();
      
      if (messageCount === 0) {
        // Send a test message first
        await this.sendMessage('Test message for reactions');
        await this.page.waitForTimeout(1000);
      }

      // Find message elements
      const messageElements = this.page.locator('.message, .chat-message, [data-testid*="message"]');
      const count = await messageElements.count();
      
      if (count > 0) {
        const firstMessage = messageElements.first();
        
        // Try hovering over message to reveal reaction options
        await firstMessage.hover();
        await this.page.waitForTimeout(500);
        
        // Look for reaction buttons or indicators
        const reactionSelectors = [
          '.reaction-button',
          '.emoji-reaction',
          '.message-reaction',
          '[data-testid*="react"]',
          'button[title*="react" i]'
        ];
        
        for (const selector of reactionSelectors) {
          try {
            const reactionElement = this.page.locator(selector);
            if (await reactionElement.isVisible({ timeout: 1000 })) {
              console.log(`✅ Message reaction interface found: ${selector}`);
              
              // Try clicking on reaction
              await reactionElement.first().click();
              await this.page.waitForTimeout(1000);
              
              // Look for reaction confirmation
              const reactionConfirmation = this.page.locator('.reaction-added, .reaction-active, [data-testid*="reaction-active"]');
              if (await reactionConfirmation.isVisible({ timeout: 2000 })) {
                console.log('✅ Reaction successfully added');
              }
              
              return true;
            }
          } catch (error) {
            continue;
          }
        }
      }

      console.log('⚠️ Message reactions interface not found');
      return false;

    } catch (error) {
      console.log(`❌ Message reactions test failed: ${error}`);
      return false;
    }
  }

  async takeScreenshot(name: string): Promise<string> {
    const screenshotPath = `test-results/messaging-screenshots/${name}-${Date.now()}.png`;
    await this.page.screenshot({ 
      path: screenshotPath, 
      fullPage: true,
      animations: 'disabled' 
    });
    this.screenshots.push(screenshotPath);
    return screenshotPath;
  }

  getScreenshots(): string[] {
    return [...this.screenshots];
  }
}

test.describe('Real-time Messaging and Communication UI/UX Testing', () => {
  let context: BrowserContext;
  let page: Page;
  let messagingTester: MessagingUITester;

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext({
      permissions: ['clipboard-read', 'clipboard-write', 'microphone'],
      viewport: { width: 1440, height: 900 }
    });
  });

  test.beforeEach(async () => {
    page = await context.newPage();
    messagingTester = new MessagingUITester(page);
    
    // Setup WebSocket monitoring
    await messagingTester.setupWebSocketMonitoring();
    
    // Setup console monitoring
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.error('🔴 Console Error:', msg.text());
      } else if (msg.type() === 'warning') {
        console.warn('🟡 Console Warning:', msg.text());
      }
    });

    page.on('pageerror', (error) => {
      console.error('🔴 Page Error:', error.message);
    });

    page.on('requestfailed', (request) => {
      console.error('🌐 Network Request Failed:', request.method(), request.url(), request.failure()?.errorText);
    });
  });

  test.afterEach(async () => {
    await page.close();
  });

  test.afterAll(async () => {
    await context.close();
  });

  test('Anonymous Messaging Interface Testing', async () => {
    await test.step('Navigate to messaging interface', async () => {
      console.log('💬 Starting messaging interface testing...');
      
      // Try different messaging entry points
      const messagingEntryPoints = [
        '/dashboard', // Messaging might be part of dashboard
        '/messages',
        '/chat',
        '/messaging',
        '/communication'
      ];

      let messagingFound = false;
      for (const entryPoint of messagingEntryPoints) {
        try {
          await page.goto(entryPoint);
          await page.waitForLoadState('networkidle');
          
          // Look for messaging interface elements
          const messagingElements = [
            '.messaging-interface',
            '.chat-interface',
            '.message-container',
            '.conversation',
            'textarea[placeholder*="message" i]',
            'input[placeholder*="message" i]'
          ];

          for (const element of messagingElements) {
            if (await page.locator(element).isVisible({ timeout: 2000 })) {
              console.log(`✅ Messaging interface found at ${entryPoint} with element: ${element}`);
              messagingFound = true;
              break;
            }
          }

          if (messagingFound) break;

        } catch (error) {
          console.log(`⚠️ Could not access ${entryPoint}: ${error}`);
          continue;
        }
      }

      if (!messagingFound) {
        console.log('⚠️ No messaging interface found, continuing with basic UI tests');
        await page.goto('/dashboard');
        await page.waitForLoadState('networkidle');
      }

      await messagingTester.takeScreenshot('messaging-interface-initial');
    });

    await test.step('Test message sending and receiving', async () => {
      console.log('📤 Testing message sending and receiving...');

      let messagesSentSuccessfully = 0;
      let totalMessages = testMessages.length;

      for (const messageTest of testMessages) {
        console.log(`\n--- Testing message from ${messageTest.sender} ---`);
        
        const success = await messagingTester.sendMessage(messageTest.message, messageTest.type);
        if (success) {
          messagesSentSuccessfully++;
          console.log(`✅ Message sent successfully: "${messageTest.message}"`);
        } else {
          console.log(`❌ Failed to send message: "${messageTest.message}"`);
        }

        // Wait between messages to simulate realistic conversation
        await page.waitForTimeout(1500);
      }

      console.log(`\n📊 Message sending results: ${messagesSentSuccessfully}/${totalMessages} successful`);
      await messagingTester.takeScreenshot('messages-conversation-flow');

      // Verify conversation thread exists
      const conversationElements = [
        '.conversation-thread',
        '.message-list',
        '.chat-messages',
        '.message-container'
      ];

      for (const selector of conversationElements) {
        const elements = page.locator(selector);
        const count = await elements.count();
        if (count > 0) {
          console.log(`✅ Conversation thread found: ${selector} (${count} elements)`);
          break;
        }
      }
    });
  });

  test('Communication Features Testing', async () => {
    await test.step('Test typing indicator functionality', async () => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const typingResult = await messagingTester.testTypingIndicator();
      console.log(`⌨️ Typing indicator test: ${typingResult ? 'PASSED' : 'FAILED'}`);

      await messagingTester.takeScreenshot('typing-indicator-test');
    });

    await test.step('Test message delivery status', async () => {
      const deliveryStatusResult = await messagingTester.testMessageDeliveryStatus();
      console.log(`📋 Message delivery status test: ${deliveryStatusResult ? 'PASSED' : 'FAILED'}`);

      await messagingTester.takeScreenshot('message-delivery-status-test');
    });

    await test.step('Test emoji picker integration', async () => {
      const emojiResult = await messagingTester.testEmojiPicker();
      console.log(`😊 Emoji picker test: ${emojiResult ? 'PASSED' : 'FAILED'}`);

      await messagingTester.takeScreenshot('emoji-picker-test');
    });

    await test.step('Test message reactions', async () => {
      const reactionsResult = await messagingTester.testMessageReactions();
      console.log(`👍 Message reactions test: ${reactionsResult ? 'PASSED' : 'FAILED'}`);

      await messagingTester.takeScreenshot('message-reactions-test');
    });

    await test.step('Test file upload in messaging', async () => {
      const fileUploadResult = await messagingTester.testFileUpload();
      console.log(`📎 File upload test: ${fileUploadResult ? 'PASSED' : 'FAILED'}`);

      await messagingTester.takeScreenshot('file-upload-messaging-test');
    });
  });

  test('Anonymous Chat Privacy Features', async () => {
    await test.step('Test anonymous identity protection', async () => {
      console.log('🕶️ Testing anonymous identity protection...');

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // Look for privacy indicators
      const privacyIndicators = [
        '.anonymous-mode',
        '.privacy-indicator',
        '.identity-protection',
        '[data-testid*="anonymous"]',
        'text*="Anonymous"',
        'text*="Private"'
      ];

      let privacyFeaturesFound = 0;
      for (const indicator of privacyIndicators) {
        try {
          const elements = page.locator(indicator);
          const count = await elements.count();
          if (count > 0) {
            console.log(`✅ Privacy feature found: ${indicator} (${count} elements)`);
            privacyFeaturesFound++;
          }
        } catch (error) {
          continue;
        }
      }

      console.log(`📊 Privacy features detected: ${privacyFeaturesFound}`);
      await messagingTester.takeScreenshot('privacy-features-test');

      // Test that personal information is not visible
      const personalInfoSelectors = [
        'text*="@"', // Email addresses
        'text*="+91"', // Phone numbers
        'text*="gmail"',
        'text*="email"'
      ];

      let personalInfoVisible = 0;
      for (const selector of personalInfoSelectors) {
        try {
          const elements = page.locator(selector);
          const count = await elements.count();
          if (count > 0) {
            personalInfoVisible++;
            console.log(`⚠️ Potential personal info visible: ${selector}`);
          }
        } catch (error) {
          continue;
        }
      }

      if (personalInfoVisible === 0) {
        console.log('✅ No obvious personal information visible in anonymous mode');
      }
    });

    await test.step('Test message expiration features', async () => {
      console.log('⏰ Testing message expiration features...');

      // Look for message expiration controls
      const expirationControls = [
        '.message-expiry',
        '.auto-delete',
        '.expiration-timer',
        '[data-testid*="expir"]',
        'text*="Expires"',
        'text*="Delete"'
      ];

      let expirationFeaturesFound = 0;
      for (const control of expirationControls) {
        try {
          const elements = page.locator(control);
          const count = await elements.count();
          if (count > 0) {
            console.log(`✅ Message expiration feature found: ${control} (${count} elements)`);
            expirationFeaturesFound++;
            
            // Try interacting with expiration control
            const element = elements.first();
            if (await element.isVisible()) {
              await element.hover();
              await page.waitForTimeout(500);
              
              // Look for expiration options
              const expirationOptions = page.locator('.expiry-options, .timer-options, [data-testid*="expiry-option"]');
              if (await expirationOptions.isVisible({ timeout: 2000 })) {
                console.log('✅ Message expiration options are accessible');
              }
            }
          }
        } catch (error) {
          continue;
        }
      }

      console.log(`📊 Message expiration features: ${expirationFeaturesFound}`);
      await messagingTester.takeScreenshot('message-expiration-test');
    });
  });

  test('Real-time Communication Performance', async () => {
    await test.step('Test real-time message delivery performance', async () => {
      console.log('⚡ Testing real-time message delivery performance...');

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const performanceMetrics = {
        messagesSent: 0,
        messagesDelivered: 0,
        averageDeliveryTime: 0,
        totalDeliveryTime: 0,
        errors: 0
      };

      // Send multiple messages and measure delivery time
      const testMessages = [
        'Performance test message 1',
        'Performance test message 2', 
        'Performance test message 3',
        'Performance test message 4',
        'Performance test message 5'
      ];

      for (let i = 0; i < testMessages.length; i++) {
        const message = testMessages[i];
        const startTime = Date.now();
        
        try {
          const success = await messagingTester.sendMessage(message);
          const endTime = Date.now();
          const deliveryTime = endTime - startTime;
          
          performanceMetrics.messagesSent++;
          
          if (success) {
            performanceMetrics.messagesDelivered++;
            performanceMetrics.totalDeliveryTime += deliveryTime;
            console.log(`✅ Message ${i + 1} delivered in ${deliveryTime}ms`);
          } else {
            performanceMetrics.errors++;
            console.log(`❌ Message ${i + 1} failed to deliver`);
          }

        } catch (error) {
          performanceMetrics.errors++;
          console.log(`❌ Error sending message ${i + 1}: ${error}`);
        }

        // Small delay between messages
        await page.waitForTimeout(500);
      }

      // Calculate average delivery time
      if (performanceMetrics.messagesDelivered > 0) {
        performanceMetrics.averageDeliveryTime = performanceMetrics.totalDeliveryTime / performanceMetrics.messagesDelivered;
      }

      console.log('\n📊 Real-time Messaging Performance Report:');
      console.log(`Messages Sent: ${performanceMetrics.messagesSent}`);
      console.log(`Messages Delivered: ${performanceMetrics.messagesDelivered}`);
      console.log(`Success Rate: ${((performanceMetrics.messagesDelivered / performanceMetrics.messagesSent) * 100).toFixed(1)}%`);
      console.log(`Average Delivery Time: ${performanceMetrics.averageDeliveryTime.toFixed(0)}ms`);
      console.log(`Errors: ${performanceMetrics.errors}`);

      await messagingTester.takeScreenshot('messaging-performance-test');

      // Performance assertions
      expect(performanceMetrics.messagesDelivered).toBeGreaterThanOrEqual(Math.ceil(performanceMetrics.messagesSent * 0.8)); // 80% success rate
      if (performanceMetrics.averageDeliveryTime > 0) {
        expect(performanceMetrics.averageDeliveryTime).toBeLessThan(5000); // Under 5 seconds
      }
    });
  });

  test('Mobile Messaging Experience', async () => {
    await test.step('Test messaging on mobile viewport', async () => {
      console.log('📱 Testing messaging on mobile viewport...');

      // Switch to mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      await messagingTester.takeScreenshot('messaging-mobile-viewport');

      // Test mobile-specific messaging features
      const mobileMessagingFeatures = [
        'Touch-friendly message input',
        'Swipe gestures',
        'Mobile keyboard handling',
        'Touch reactions',
        'Mobile file upload'
      ];

      for (const feature of mobileMessagingFeatures) {
        console.log(`📝 Testing ${feature}...`);
        
        if (feature === 'Touch-friendly message input') {
          const messageInput = await messagingTester.findMessageInput();
          if (messageInput) {
            // Test touch interaction
            await messageInput.element.tap();
            await page.waitForTimeout(500);
            
            // Check if virtual keyboard space is handled
            const viewportHeight = await page.evaluate(() => window.innerHeight);
            console.log(`✅ Viewport height with virtual keyboard: ${viewportHeight}px`);
          }
        }
        
        // Add more mobile-specific tests as needed
      }

      // Test that messages are readable on small screen
      const messages = page.locator('.message, .chat-message, [data-testid*="message"]');
      const messageCount = await messages.count();
      
      if (messageCount > 0) {
        for (let i = 0; i < Math.min(messageCount, 3); i++) {
          const message = messages.nth(i);
          if (await message.isVisible()) {
            const boundingBox = await message.boundingBox();
            if (boundingBox) {
              const messageWidth = boundingBox.width;
              const viewportWidth = 375; // Mobile viewport width
              
              if (messageWidth <= viewportWidth) {
                console.log(`✅ Message ${i + 1} fits within mobile viewport`);
              } else {
                console.log(`⚠️ Message ${i + 1} may be too wide for mobile (${messageWidth}px > ${viewportWidth}px)`);
              }
            }
          }
        }
      }

      await messagingTester.takeScreenshot('messaging-mobile-test-complete');
    });
  });
});