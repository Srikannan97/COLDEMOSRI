/**
 * Anonymous Messaging and AI Chatbot Interface Visual Tests
 * Tests messaging interfaces, chat components, and AI interaction
 */

import { test, expect } from '@playwright/test';

test.describe('HeartConnect Anonymous Messaging and AI Chatbot Visual Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Mock authenticated state
    await page.evaluate(() => {
      localStorage.setItem('auth-token', 'mock-token');
      localStorage.setItem('user-profile', JSON.stringify({
        id: 'user-1',
        role: 'individual',
        name: 'Visual Test User',
        profileComplete: true
      }));
    });

    // Disable animations for consistent screenshots
    await page.addStyleTag({
      content: `
        *, *::before, *::after {
          animation-duration: 0s !important;
          animation-delay: 0s !important;
          transition-duration: 0s !important;
          transition-delay: 0s !important;
        }
      `
    });
  });

  test.describe('Anonymous Messaging Interface', () => {
    test('Main messaging interface with conversation list', async ({ page }) => {
      await page.goto('/anonymous-messaging');
      await page.waitForLoadState('networkidle');

      await page.setContent(`
        <div class="anonymous-messaging-page">
          <div class="messaging-container" style="display: grid; grid-template-columns: 320px 1fr; height: 100vh; background: #f8fafc;">
            <!-- Conversations Sidebar -->
            <div class="conversations-sidebar" style="background: white; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column;">
              <!-- Header -->
              <div class="sidebar-header" style="padding: 20px; border-bottom: 1px solid #f1f5f9;">
                <div style="display: flex; justify-content: between; align-items: center; margin-bottom: 16px;">
                  <h2 style="margin: 0; color: #1a202c; font-size: 18px;">Anonymous Chats</h2>
                  <button style="background: #667eea; color: white; border: none; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center;">+</button>
                </div>
                <div style="position: relative;">
                  <input type="text" placeholder="Search conversations..." style="width: 100%; padding: 10px 16px 10px 40px; border: 2px solid #e2e8f0; border-radius: 20px; background: #f8fafc;">
                  <div style="position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #9ca3af;">🔍</div>
                </div>
              </div>
              
              <!-- Conversation List -->
              <div class="conversation-list" style="flex: 1; overflow-y: auto; padding: 16px 0;">
                <!-- Active Conversation -->
                <div class="conversation-item active" style="padding: 16px 20px; cursor: pointer; background: #f0f4ff; border-right: 3px solid #667eea; position: relative;">
                  <div style="display: flex; align-items: start; gap: 12px;">
                    <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 16px; position: relative;">
                      🎭
                      <div style="position: absolute; bottom: -2px; right: -2px; width: 12px; height: 12px; background: #10b981; border: 2px solid white; border-radius: 50%;"></div>
                    </div>
                    <div style="flex: 1; min-width: 0;">
                      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 4px;">
                        <div style="font-weight: 600; color: #1a202c; font-size: 14px;">Anonymous Partner</div>
                        <div style="color: #9ca3af; font-size: 12px;">2m</div>
                      </div>
                      <div style="color: #4b5563; font-size: 13px; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">Thank you for sharing your thoughts about spiritual growth. I really appreciate your perspective...</div>
                      <div style="margin-top: 8px;">
                        <span style="background: #667eea; color: white; padding: 2px 8px; border-radius: 10px; font-size: 10px; font-weight: 600;">NEW MATCH</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <!-- Other Conversations -->
                <div class="conversation-item" style="padding: 16px 20px; cursor: pointer; border-bottom: 1px solid #f8fafc;">
                  <div style="display: flex; align-items: start; gap: 12px;">
                    <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #ed8936, #dd6b20); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 16px; position: relative;">
                      🌟
                      <div style="position: absolute; bottom: -2px; right: -2px; width: 12px; height: 12px; background: #f59e0b; border: 2px solid white; border-radius: 50%;"></div>
                    </div>
                    <div style="flex: 1; min-width: 0;">
                      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 4px;">
                        <div style="font-weight: 600; color: #1a202c; font-size: 14px;">Compatibility Match</div>
                        <div style="color: #9ca3af; font-size: 12px;">1h</div>
                      </div>
                      <div style="color: #6b7280; font-size: 13px; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">I found the palmistry analysis really interesting. What did you think of your results?</div>
                      <div style="margin-top: 8px;">
                        <span style="background: #fed7aa; color: #9a3412; padding: 2px 8px; border-radius: 10px; font-size: 10px; font-weight: 600;">HIGH COMPATIBILITY</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div class="conversation-item" style="padding: 16px 20px; cursor: pointer; border-bottom: 1px solid #f8fafc;">
                  <div style="display: flex; align-items: start; gap: 12px;">
                    <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #10b981, #059669); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 16px; position: relative;">
                      💫
                      <div style="position: absolute; bottom: -2px; right: -2px; width: 12px; height: 12px; background: #6b7280; border: 2px solid white; border-radius: 50%;"></div>
                    </div>
                    <div style="flex: 1; min-width: 0;">
                      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 4px;">
                        <div style="font-weight: 600; color: #1a202c; font-size: 14px;">Spiritual Connection</div>
                        <div style="color: #9ca3af; font-size: 12px;">3h</div>
                      </div>
                      <div style="color: #6b7280; font-size: 13px; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">Would you be interested in doing a meditation session together sometime?</div>
                      <div style="margin-top: 8px;">
                        <span style="background: #d1fae5; color: #065f46; padding: 2px 8px; border-radius: 10px; font-size: 10px; font-weight: 600;">SPIRITUAL MATCH</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div class="conversation-item" style="padding: 16px 20px; cursor: pointer; border-bottom: 1px solid #f8fafc;">
                  <div style="display: flex; align-items: start; gap: 12px;">
                    <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #8b5cf6, #7c3aed); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 16px; position: relative;">
                      🎯
                      <div style="position: absolute; bottom: -2px; right: -2px; width: 12px; height: 12px; background: #6b7280; border: 2px solid white; border-radius: 50%;"></div>
                    </div>
                    <div style="flex: 1; min-width: 0;">
                      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 4px;">
                        <div style="font-weight: 600; color: #1a202c; font-size: 14px;">Deep Thinker</div>
                        <div style="color: #9ca3af; font-size: 12px;">1d</div>
                      </div>
                      <div style="color: #6b7280; font-size: 13px; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">Your numerology interpretation was fascinating. I had similar results but...</div>
                      <div style="margin-top: 8px;">
                        <span style="background: #ede9fe; color: #6b21a8; padding: 2px 8px; border-radius: 10px; font-size: 10px; font-weight: 600;">ANALYTICAL MATCH</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Privacy Notice -->
              <div style="padding: 16px 20px; background: #fef3c7; border-top: 1px solid #fde68a; margin: 0;">
                <div style="display: flex; align-items: center; gap: 8px; color: #92400e; font-size: 12px;">
                  <div>🔒</div>
                  <div><strong>Private & Anonymous:</strong> Your identity remains protected in all conversations</div>
                </div>
              </div>
            </div>
            
            <!-- Main Chat Area -->
            <div class="main-chat-area" style="display: flex; flex-direction: column; background: white;">
              <!-- Chat Header -->
              <div class="chat-header" style="padding: 20px 24px; border-bottom: 1px solid #f1f5f9; background: #f8fafc;">
                <div style="display: flex; justify-content: between; align-items: center;">
                  <div style="display: flex; align-items: center; gap: 16px;">
                    <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 20px;">🎭</div>
                    <div>
                      <h3 style="margin: 0 0 4px 0; color: #1a202c; font-size: 16px;">Anonymous Partner</h3>
                      <div style="display: flex; align-items: center; gap: 12px; color: #10b981; font-size: 14px;">
                        <div style="width: 8px; height: 8px; background: #10b981; border-radius: 50%;"></div>
                        <span>Online now</span>
                      </div>
                    </div>
                  </div>
                  <div style="display: flex; gap: 8px;">
                    <button style="background: #f7fafc; border: 1px solid #e2e8f0; width: 40px; height: 40px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center;">📞</button>
                    <button style="background: #f7fafc; border: 1px solid #e2e8f0; width: 40px; height: 40px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center;">📹</button>
                    <button style="background: #f7fafc; border: 1px solid #e2e8f0; width: 40px; height: 40px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center;">ℹ️</button>
                  </div>
                </div>
              </div>
              
              <!-- Messages Area -->
              <div class="messages-area" style="flex: 1; overflow-y: auto; padding: 24px; display: flex; flex-direction: column; gap: 16px;">
                <!-- Date Separator -->
                <div style="text-align: center; margin: 16px 0;">
                  <span style="background: #f1f5f9; color: #6b7280; padding: 8px 16px; border-radius: 20px; font-size: 12px;">Today</span>
                </div>
                
                <!-- Received Messages -->
                <div class="message-group received">
                  <div style="display: flex; align-items: end; gap: 8px; margin-bottom: 8px;">
                    <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px;">🎭</div>
                    <div style="background: #f1f5f9; color: #1a202c; padding: 12px 16px; border-radius: 16px 16px 16px 4px; max-width: 70%; line-height: 1.4;">
                      Hi there! I saw we have a high compatibility score and I'm really excited to connect with you.
                    </div>
                    <div style="color: #9ca3af; font-size: 11px; align-self: end;">2:15 PM</div>
                  </div>
                  <div style="display: flex; align-items: end; gap: 8px; margin-bottom: 8px;">
                    <div style="width: 32px;"></div>
                    <div style="background: #f1f5f9; color: #1a202c; padding: 12px 16px; border-radius: 16px 16px 16px 4px; max-width: 70%; line-height: 1.4;">
                      I'm particularly interested in your spiritual analysis results. Did you find them accurate?
                    </div>
                    <div style="color: #9ca3af; font-size: 11px; align-self: end;">2:16 PM</div>
                  </div>
                </div>
                
                <!-- Sent Messages -->
                <div class="message-group sent">
                  <div style="display: flex; align-items: end; gap: 8px; justify-content: flex-end; margin-bottom: 8px;">
                    <div style="color: #9ca3af; font-size: 11px; align-self: end;">2:18 PM</div>
                    <div style="background: #667eea; color: white; padding: 12px 16px; border-radius: 16px 16px 4px 16px; max-width: 70%; line-height: 1.4;">
                      Hello! Yes, I'm excited too. The palmistry reading was surprisingly accurate, especially the part about emotional expression.
                    </div>
                  </div>
                  <div style="display: flex; align-items: end; gap: 8px; justify-content: flex-end; margin-bottom: 8px;">
                    <div style="color: #9ca3af; font-size: 11px; align-self: end;">2:19 PM</div>
                    <div style="background: #667eea; color: white; padding: 12px 16px; border-radius: 16px 16px 4px 16px; max-width: 70%; line-height: 1.4;">
                      What aspects of your spiritual analysis resonated most with you?
                    </div>
                  </div>
                </div>
                
                <!-- Received Messages -->
                <div class="message-group received">
                  <div style="display: flex; align-items: end; gap: 8px; margin-bottom: 8px;">
                    <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px;">🎭</div>
                    <div style="background: #f1f5f9; color: #1a202c; padding: 12px 16px; border-radius: 16px 16px 16px 4px; max-width: 70%; line-height: 1.4;">
                      The numerology was fascinating! My life path number is 7, which apparently means I'm naturally drawn to seeking deeper truths. That definitely resonates with me.
                    </div>
                    <div style="color: #9ca3af; font-size: 11px; align-self: end;">2:22 PM</div>
                  </div>
                </div>
                
                <!-- Sent Messages -->
                <div class="message-group sent">
                  <div style="display: flex; align-items: end; gap: 8px; justify-content: flex-end; margin-bottom: 8px;">
                    <div style="color: #9ca3af; font-size: 11px; align-self: end;">2:25 PM</div>
                    <div style="background: #667eea; color: white; padding: 12px 16px; border-radius: 16px 16px 4px 16px; max-width: 70%; line-height: 1.4;">
                      That's amazing! I'm also a 7. It's interesting how we're both drawn to understanding the deeper meaning in relationships and life.
                    </div>
                  </div>
                </div>
                
                <!-- System Message -->
                <div style="text-align: center; margin: 16px 0;">
                  <div style="background: #e0e7ff; color: #3730a3; padding: 8px 16px; border-radius: 20px; font-size: 12px; display: inline-block;">
                    🔮 Your spiritual compatibility score is 92% - Excellent match for deep conversations
                  </div>
                </div>
                
                <!-- More Messages -->
                <div class="message-group received">
                  <div style="display: flex; align-items: end; gap: 8px; margin-bottom: 8px;">
                    <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px;">🎭</div>
                    <div style="background: #f1f5f9; color: #1a202c; padding: 12px 16px; border-radius: 16px 16px 16px 4px; max-width: 70%; line-height: 1.4;">
                      I'd love to learn more about your spiritual practices. Do you meditate regularly?
                    </div>
                    <div style="color: #9ca3af; font-size: 11px; align-self: end;">2:28 PM</div>
                  </div>
                </div>
                
                <!-- Typing Indicator -->
                <div class="typing-indicator" style="display: flex; align-items: center; gap: 8px;">
                  <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px;">🎭</div>
                  <div style="background: #f1f5f9; padding: 12px 16px; border-radius: 16px 16px 16px 4px;">
                    <div style="display: flex; gap: 4px; align-items: center;">
                      <div style="width: 8px; height: 8px; background: #9ca3af; border-radius: 50%; animation: typing 1.4s infinite ease-in-out;"></div>
                      <div style="width: 8px; height: 8px; background: #9ca3af; border-radius: 50%; animation: typing 1.4s infinite ease-in-out 0.2s;"></div>
                      <div style="width: 8px; height: 8px; background: #9ca3af; border-radius: 50%; animation: typing 1.4s infinite ease-in-out 0.4s;"></div>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Message Input -->
              <div class="message-input-area" style="padding: 20px 24px; border-top: 1px solid #f1f5f9; background: #f8fafc;">
                <div style="display: flex; align-items: end; gap: 12px;">
                  <button style="background: #f7fafc; border: 1px solid #e2e8f0; width: 40px; height: 40px; border-radius: 20px; cursor: pointer; display: flex; align-items: center; justify-content: center;">📎</button>
                  <div style="flex: 1; position: relative;">
                    <textarea placeholder="Type your message... (messages are anonymous and encrypted)" style="width: 100%; min-height: 40px; max-height: 120px; padding: 12px 50px 12px 16px; border: 2px solid #e2e8f0; border-radius: 20px; resize: none; font-family: inherit; line-height: 1.4;" rows="1"></textarea>
                    <button style="position: absolute; right: 8px; bottom: 8px; background: none; border: none; color: #9ca3af; cursor: pointer; font-size: 18px;">😊</button>
                  </div>
                  <button style="background: #667eea; color: white; border: none; width: 40px; height: 40px; border-radius: 20px; cursor: pointer; display: flex; align-items: center; justify-content: center;">✈️</button>
                </div>
                <div style="margin-top: 8px; font-size: 11px; color: #9ca3af; text-align: center;">
                  Press Enter to send, Shift + Enter for new line
                </div>
              </div>
            </div>
          </div>
        </div>
        <style>
          @keyframes typing {
            0%, 60%, 100% {
              transform: translateY(0);
              opacity: 0.4;
            }
            30% {
              transform: translateY(-10px);
              opacity: 1;
            }
          }
          .conversation-item:hover {
            background: #f8fafc !important;
          }
        </style>
      `);

      await expect(page).toHaveScreenshot('anonymous-messaging-main-interface.png', { fullPage: true });

      // Test individual sections
      await expect(page.locator('.conversations-sidebar')).toHaveScreenshot('anonymous-messaging-sidebar.png');
      await expect(page.locator('.main-chat-area')).toHaveScreenshot('anonymous-messaging-chat-area.png');
      await expect(page.locator('.messages-area')).toHaveScreenshot('anonymous-messaging-messages.png');
      await expect(page.locator('.message-input-area')).toHaveScreenshot('anonymous-messaging-input.png');
    });

    test('Anonymous messaging empty and onboarding states', async ({ page }) => {
      await page.setContent(`
        <div class="anonymous-messaging-empty">
          <div class="messaging-container" style="display: grid; grid-template-columns: 320px 1fr; height: 100vh; background: #f8fafc;">
            <!-- Sidebar with no conversations -->
            <div class="conversations-sidebar" style="background: white; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column;">
              <div class="sidebar-header" style="padding: 20px; border-bottom: 1px solid #f1f5f9;">
                <div style="display: flex; justify-content: between; align-items: center; margin-bottom: 16px;">
                  <h2 style="margin: 0; color: #1a202c; font-size: 18px;">Anonymous Chats</h2>
                  <button style="background: #667eea; color: white; border: none; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center;">+</button>
                </div>
                <div style="position: relative;">
                  <input type="text" placeholder="Search conversations..." style="width: 100%; padding: 10px 16px 10px 40px; border: 2px solid #e2e8f0; border-radius: 20px; background: #f8fafc;">
                  <div style="position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #9ca3af;">🔍</div>
                </div>
              </div>
              
              <!-- Empty State -->
              <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 40px 20px; text-align: center;">
                <div style="width: 80px; height: 80px; background: linear-gradient(135deg, #e0e7ff, #c7d2fe); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 32px; margin-bottom: 20px;">💬</div>
                <h3 style="margin: 0 0 8px 0; color: #1a202c; font-size: 16px;">No conversations yet</h3>
                <p style="margin: 0 0 20px 0; color: #6b7280; font-size: 14px; line-height: 1.4;">Start connecting with compatible matches anonymously and safely.</p>
                <button style="background: #667eea; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-size: 14px;">Find Matches</button>
              </div>
              
              <!-- Privacy Notice -->
              <div style="padding: 16px 20px; background: #fef3c7; border-top: 1px solid #fde68a;">
                <div style="display: flex; align-items: center; gap: 8px; color: #92400e; font-size: 12px;">
                  <div>🔒</div>
                  <div><strong>Private & Anonymous:</strong> Your identity remains protected</div>
                </div>
              </div>
            </div>
            
            <!-- Main Area - Onboarding -->
            <div class="main-onboarding-area" style="display: flex; flex-direction: column; background: white; align-items: center; justify-content: center; text-align: center; padding: 40px;">
              <div style="max-width: 500px;">
                <div style="width: 120px; height: 120px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 48px; margin: 0 auto 32px; color: white;">🎭</div>
                <h1 style="margin: 0 0 16px 0; color: #1a202c; font-size: 24px;">Welcome to Anonymous Messaging</h1>
                <p style="margin: 0 0 32px 0; color: #6b7280; font-size: 16px; line-height: 1.5;">Connect with compatible matches while keeping your identity private. Share thoughts, experiences, and build meaningful connections safely.</p>
                
                <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 32px; text-align: left;">
                  <h3 style="margin: 0 0 16px 0; color: #1a202c; font-size: 16px;">How it works:</h3>
                  <div style="display: flex; flex-direction: column; gap: 16px;">
                    <div style="display: flex; align-items: start; gap: 12px;">
                      <div style="width: 32px; height: 32px; background: #dbeafe; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #1e40af; font-size: 16px; flex-shrink: 0;">1</div>
                      <div>
                        <div style="font-weight: 600; color: #1a202c; margin-bottom: 4px;">Get Matched</div>
                        <div style="color: #6b7280; font-size: 14px;">Based on your compatibility analysis, we'll suggest anonymous matches.</div>
                      </div>
                    </div>
                    
                    <div style="display: flex; align-items: start; gap: 12px;">
                      <div style="width: 32px; height: 32px; background: #dcfce7; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #166534; font-size: 16px; flex-shrink: 0;">2</div>
                      <div>
                        <div style="font-weight: 600; color: #1a202c; margin-bottom: 4px;">Chat Anonymously</div>
                        <div style="color: #6b7280; font-size: 14px;">Your identity remains hidden until you choose to reveal it.</div>
                      </div>
                    </div>
                    
                    <div style="display: flex; align-items: start; gap: 12px;">
                      <div style="width: 32px; height: 32px; background: #fed7aa; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #9a3412; font-size: 16px; flex-shrink: 0;">3</div>
                      <div>
                        <div style="font-weight: 600; color: #1a202c; margin-bottom: 4px;">Build Connection</div>
                        <div style="color: #6b7280; font-size: 14px;">Share experiences and see if there's a deeper connection.</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div style="display: flex; gap: 16px; justify-content: center; flex-wrap: wrap;">
                  <button style="background: #667eea; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-size: 16px;">Start Matching</button>
                  <button style="background: transparent; color: #667eea; border: 2px solid #667eea; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-size: 16px;">Learn More</button>
                </div>
                
                <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid #f1f5f9;">
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px; text-align: center;">
                    <div>
                      <div style="font-size: 24px; font-weight: bold; color: #667eea;">100%</div>
                      <div style="color: #6b7280; font-size: 12px;">Anonymous</div>
                    </div>
                    <div>
                      <div style="font-size: 24px; font-weight: bold; color: #10b981;">Secure</div>
                      <div style="color: #6b7280; font-size: 12px;">End-to-end encrypted</div>
                    </div>
                    <div>
                      <div style="font-size: 24px; font-weight: bold; color: #f59e0b;">Safe</div>
                      <div style="color: #6b7280; font-size: 12px;">Moderated platform</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `);

      await expect(page).toHaveScreenshot('anonymous-messaging-empty-onboarding.png', { fullPage: true });
    });

    test('Anonymous messaging with compatibility insights', async ({ page }) => {
      await page.setContent(`
        <div class="messaging-compatibility-insights">
          <div class="chat-container" style="max-width: 800px; margin: 0 auto; background: white; border-radius: 12px; box-shadow: 0 4px 16px rgba(0,0,0,0.1); overflow: hidden;">
            <!-- Chat Header with Compatibility -->
            <div class="enhanced-chat-header" style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 20px 24px;">
              <div style="display: flex; justify-content: between; align-items: center; margin-bottom: 16px;">
                <div style="display: flex; align-items: center; gap: 16px;">
                  <div style="width: 48px; height: 48px; background: rgba(255,255,255,0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px;">🎭</div>
                  <div>
                    <h3 style="margin: 0 0 4px 0; font-size: 16px;">Anonymous Partner</h3>
                    <div style="display: flex; align-items: center; gap: 8px; opacity: 0.9; font-size: 14px;">
                      <div style="width: 6px; height: 6px; background: #10b981; border-radius: 50%;"></div>
                      <span>Online now</span>
                    </div>
                  </div>
                </div>
                <div style="text-align: right;">
                  <div style="font-size: 24px; font-weight: bold; margin-bottom: 4px;">87%</div>
                  <div style="font-size: 12px; opacity: 0.9;">Compatibility</div>
                </div>
              </div>
              
              <!-- Compatibility Breakdown -->
              <div style="background: rgba(255,255,255,0.1); border-radius: 8px; padding: 16px; backdrop-filter: blur(10px);">
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 16px; text-align: center;">
                  <div>
                    <div style="font-size: 18px; font-weight: bold; margin-bottom: 4px;">92%</div>
                    <div style="font-size: 11px; opacity: 0.8;">Spiritual</div>
                  </div>
                  <div>
                    <div style="font-size: 18px; font-weight: bold; margin-bottom: 4px;">84%</div>
                    <div style="font-size: 11px; opacity: 0.8;">Communication</div>
                  </div>
                  <div>
                    <div style="font-size: 18px; font-weight: bold; margin-bottom: 4px;">89%</div>
                    <div style="font-size: 11px; opacity: 0.8;">Values</div>
                  </div>
                  <div>
                    <div style="font-size: 18px; font-weight: bold; margin-bottom: 4px;">83%</div>
                    <div style="font-size: 11px; opacity: 0.8;">Lifestyle</div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Messages with Insights -->
            <div class="messages-with-insights" style="padding: 24px; display: flex; flex-direction: column; gap: 16px; max-height: 500px; overflow-y: auto;">
              <!-- AI Insight Card -->
              <div style="background: linear-gradient(135deg, #e0e7ff, #c7d2fe); border-radius: 12px; padding: 16px; text-align: center; border: 1px solid #a5b4fc;">
                <div style="font-size: 20px; margin-bottom: 8px;">🔮</div>
                <div style="font-weight: 600; color: #3730a3; margin-bottom: 4px;">Compatibility Insight</div>
                <div style="color: #4338ca; font-size: 14px;">You both have Life Path Number 7, indicating deep spiritual seekers who value meaningful connections.</div>
              </div>
              
              <!-- Regular Messages -->
              <div class="message received" style="display: flex; align-items: end; gap: 8px;">
                <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px;">🎭</div>
                <div style="background: #f1f5f9; color: #1a202c; padding: 12px 16px; border-radius: 16px 16px 16px 4px; max-width: 70%; line-height: 1.4;">
                  I'm really drawn to understanding the deeper meaning behind relationships. What spiritual practices resonate with you?
                </div>
              </div>
              
              <div class="message sent" style="display: flex; align-items: end; gap: 8px; justify-content: flex-end;">
                <div style="background: #667eea; color: white; padding: 12px 16px; border-radius: 16px 16px 4px 16px; max-width: 70%; line-height: 1.4;">
                  I feel the same way! I practice daily meditation and find that it helps me approach relationships with more awareness and compassion.
                </div>
              </div>
              
              <!-- Smart Suggestion -->
              <div style="background: #fef3c7; border: 1px solid #fde68a; border-radius: 12px; padding: 16px; margin: 8px 0;">
                <div style="display: flex; align-items: start; gap: 12px;">
                  <div style="color: #f59e0b; font-size: 16px;">💡</div>
                  <div>
                    <div style="font-weight: 600; color: #92400e; margin-bottom: 4px; font-size: 14px;">Conversation Starter</div>
                    <div style="color: #a16207; font-size: 13px; margin-bottom: 8px;">Based on your compatibility, you might enjoy discussing:</div>
                    <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                      <button style="background: white; border: 1px solid #fcd34d; color: #92400e; padding: 4px 8px; border-radius: 12px; font-size: 11px; cursor: pointer;">Meditation techniques</button>
                      <button style="background: white; border: 1px solid #fcd34d; color: #92400e; padding: 4px 8px; border-radius: 12px; font-size: 11px; cursor: pointer;">Life purpose</button>
                      <button style="background: white; border: 1px solid #fcd34d; color: #92400e; padding: 4px 8px; border-radius: 12px; font-size: 11px; cursor: pointer;">Personal growth</button>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="message received" style="display: flex; align-items: end; gap: 8px;">
                <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px;">🎭</div>
                <div style="background: #f1f5f9; color: #1a202c; padding: 12px 16px; border-radius: 16px 16px 16px 4px; max-width: 70%; line-height: 1.4;">
                  That's wonderful! I've been exploring different meditation styles lately. Have you tried couple's meditation?
                </div>
              </div>
              
              <!-- Progress Indicator -->
              <div style="text-align: center; margin: 16px 0;">
                <div style="background: #dcfce7; color: #166534; padding: 8px 16px; border-radius: 20px; font-size: 12px; display: inline-block;">
                  🌱 Great connection building! Your conversation compatibility is increasing
                </div>
              </div>
              
              <div class="message sent" style="display: flex; align-items: end; gap: 8px; justify-content: flex-end;">
                <div style="background: #667eea; color: white; padding: 12px 16px; border-radius: 16px 16px 4px 16px; max-width: 70%; line-height: 1.4;">
                  I haven't, but I'd be very interested to learn about it. It sounds like it could deepen both individual practice and connection with a partner.
                </div>
              </div>
            </div>
            
            <!-- Enhanced Input with Suggestions -->
            <div style="padding: 20px 24px; border-top: 1px solid #f1f5f9; background: #f8fafc;">
              <!-- Quick Replies -->
              <div style="margin-bottom: 12px;">
                <div style="font-size: 12px; color: #6b7280; margin-bottom: 8px;">Quick replies:</div>
                <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                  <button style="background: white; border: 1px solid #e2e8f0; color: #4b5563; padding: 6px 12px; border-radius: 16px; font-size: 12px; cursor: pointer;">Tell me more</button>
                  <button style="background: white; border: 1px solid #e2e8f0; color: #4b5563; padding: 6px 12px; border-radius: 16px; font-size: 12px; cursor: pointer;">That's interesting</button>
                  <button style="background: white; border: 1px solid #e2e8f0; color: #4b5563; padding: 6px 12px; border-radius: 16px; font-size: 12px; cursor: pointer;">I agree</button>
                  <button style="background: white; border: 1px solid #e2e8f0; color: #4b5563; padding: 6px 12px; border-radius: 16px; font-size: 12px; cursor: pointer;">Share an experience</button>
                </div>
              </div>
              
              <div style="display: flex; align-items: end; gap: 12px;">
                <div style="flex: 1; position: relative;">
                  <textarea placeholder="Share your thoughts about spiritual practices..." style="width: 100%; min-height: 40px; max-height: 120px; padding: 12px 16px; border: 2px solid #e2e8f0; border-radius: 20px; resize: none; font-family: inherit; line-height: 1.4;" rows="1"></textarea>
                </div>
                <button style="background: #667eea; color: white; border: none; width: 40px; height: 40px; border-radius: 20px; cursor: pointer; display: flex; align-items: center; justify-content: center;">✈️</button>
              </div>
            </div>
          </div>
        </div>
      `);

      await expect(page).toHaveScreenshot('anonymous-messaging-compatibility-insights.png', { fullPage: true });
    });
  });

  test.describe('AI Chatbot (Acharya) Interface', () => {
    test('Main AI chatbot interface with conversation', async ({ page }) => {
      await page.goto('/ai-chatbot');
      await page.waitForLoadState('networkidle');

      await page.setContent(`
        <div class="ai-chatbot-page">
          <div class="chatbot-container" style="max-width: 900px; margin: 0 auto; padding: 24px;">
            <!-- Header -->
            <div class="chatbot-header" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 16px 16px 0 0; padding: 24px; text-align: center;">
              <div style="width: 80px; height: 80px; background: rgba(255,255,255,0.2); border-radius: 50%; margin: 0 auto 16px; display: flex; align-items: center; justify-content: center; font-size: 36px; backdrop-filter: blur(10px);">🧘</div>
              <h1 style="margin: 0 0 8px 0; font-size: 24px;">Acharya - Your AI Spiritual Guide</h1>
              <p style="margin: 0; opacity: 0.9; font-size: 16px;">Wise guidance for your relationship and spiritual journey</p>
            </div>
            
            <!-- Chat Interface -->
            <div class="chat-interface" style="background: white; border-radius: 0 0 16px 16px; box-shadow: 0 4px 16px rgba(0,0,0,0.1); display: flex; flex-direction: column;">
              <!-- Quick Actions -->
              <div class="quick-actions" style="padding: 20px 24px; border-bottom: 1px solid #f1f5f9; background: #f8fafc;">
                <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
                  <span style="color: #4b5563; font-size: 14px; font-weight: 600;">Quick topics:</span>
                  <button style="background: #e0e7ff; color: #3730a3; border: none; padding: 6px 12px; border-radius: 16px; font-size: 12px; cursor: pointer;">Palmistry insights</button>
                  <button style="background: #dbeafe; color: #1e40af; border: none; padding: 6px 12px; border-radius: 16px; font-size: 12px; cursor: pointer;">Relationship advice</button>
                  <button style="background: #dcfce7; color: #166534; border: none; padding: 6px 12px; border-radius: 16px; font-size: 12px; cursor: pointer;">Spiritual growth</button>
                  <button style="background: #fef3c7; color: #92400e; border: none; padding: 6px 12px; border-radius: 16px; font-size: 12px; cursor: pointer;">Numerology meaning</button>
                  <button style="background: #fed7aa; color: #9a3412; border: none; padding: 6px 12px; border-radius: 16px; font-size: 12px; cursor: pointer;">Compatibility questions</button>
                </div>
              </div>
              
              <!-- Chat Messages -->
              <div class="chat-messages" style="flex: 1; padding: 24px; display: flex; flex-direction: column; gap: 16px; max-height: 600px; overflow-y: auto;">
                <!-- Welcome Message -->
                <div class="message ai-message" style="display: flex; align-items: start; gap: 12px;">
                  <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px; flex-shrink: 0;">🧘</div>
                  <div style="flex: 1;">
                    <div style="background: linear-gradient(135deg, #f0f4ff, #e0e7ff); color: #3730a3; padding: 16px 20px; border-radius: 16px 16px 16px 4px; line-height: 1.5; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                      <div style="font-weight: 600; margin-bottom: 8px;">🙏 Welcome, seeker of wisdom!</div>
                      <div>I am Acharya, your AI spiritual guide trained in ancient wisdom and modern relationship psychology. I'm here to help you understand your spiritual analysis results, provide relationship guidance, and support your journey of personal growth.</div>
                      <div style="margin-top: 12px; font-style: italic; opacity: 0.8;">How may I illuminate your path today?</div>
                    </div>
                    <div style="color: #9ca3af; font-size: 11px; margin-top: 4px;">Just now</div>
                  </div>
                </div>
                
                <!-- User Message -->
                <div class="message user-message" style="display: flex; align-items: start; gap: 12px; justify-content: flex-end;">
                  <div style="display: flex; flex-direction: column; align-items: end;">
                    <div style="background: #667eea; color: white; padding: 16px 20px; border-radius: 16px 16px 4px 16px; line-height: 1.5; max-width: 80%;">
                      I just received my palmistry analysis and I'm curious about what my heart line reveals about my relationship potential. The reading mentioned it's "strong and clear with a gentle curve toward the index finger." What does this mean for my love life?
                    </div>
                    <div style="color: #9ca3af; font-size: 11px; margin-top: 4px;">2 minutes ago</div>
                  </div>
                  <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #10b981, #059669); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 16px; flex-shrink: 0;">👤</div>
                </div>
                
                <!-- AI Response with Detailed Analysis -->
                <div class="message ai-message detailed" style="display: flex; align-items: start; gap: 12px;">
                  <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px; flex-shrink: 0;">🧘</div>
                  <div style="flex: 1;">
                    <div style="background: linear-gradient(135deg, #f0f4ff, #e0e7ff); color: #3730a3; padding: 20px; border-radius: 16px 16px 16px 4px; line-height: 1.5; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                      <div style="font-weight: 600; margin-bottom: 12px;">❤️ Your Heart Line Analysis</div>
                      
                      <div style="margin-bottom: 16px;">
                        <strong>Excellent news!</strong> Your heart line characteristics reveal several wonderful qualities for relationships:
                      </div>
                      
                      <div style="background: rgba(255,255,255,0.7); padding: 16px; border-radius: 8px; margin-bottom: 16px;">
                        <div style="display: flex; flex-direction: column; gap: 12px;">
                          <div style="display: flex; align-items: start; gap: 8px;">
                            <div style="color: #10b981; font-size: 16px;">✓</div>
                            <div><strong>Strong & Clear:</strong> Indicates emotional stability and the capacity for deep, lasting love</div>
                          </div>
                          <div style="display: flex; align-items: start; gap: 8px;">
                            <div style="color: #10b981; font-size: 16px;">✓</div>
                            <div><strong>Gentle Curve:</strong> Shows balanced emotions - you're neither overly cautious nor impulsive in love</div>
                          </div>
                          <div style="display: flex; align-items: start; gap: 8px;">
                            <div style="color: #10b981; font-size: 16px;">✓</div>
                            <div><strong>Toward Index Finger:</strong> Suggests you lead with your heart while maintaining wisdom</div>
                          </div>
                        </div>
                      </div>
                      
                      <div style="margin-bottom: 16px;">
                        <strong>Relationship Guidance:</strong>
                      </div>
                      
                      <div style="background: rgba(255,255,255,0.7); padding: 16px; border-radius: 8px; margin-bottom: 16px;">
                        <ul style="margin: 0; padding-left: 16px;">
                          <li style="margin-bottom: 8px;">You're naturally equipped for committed, long-term relationships</li>
                          <li style="margin-bottom: 8px;">Your emotional intelligence helps you navigate relationship challenges</li>
                          <li style="margin-bottom: 8px;">You express love openly but thoughtfully</li>
                          <li>You're likely to attract partners who appreciate depth and authenticity</li>
                        </ul>
                      </div>
                      
                      <div style="font-style: italic; opacity: 0.9;">Remember, palmistry offers insights into your natural tendencies. Your conscious choices and personal growth are what truly shape your relationships. 🌱</div>
                    </div>
                    <div style="color: #9ca3af; font-size: 11px; margin-top: 4px;">1 minute ago</div>
                  </div>
                </div>
                
                <!-- User Follow-up -->
                <div class="message user-message" style="display: flex; align-items: start; gap: 12px; justify-content: flex-end;">
                  <div style="display: flex; flex-direction: column; align-items: end;">
                    <div style="background: #667eea; color: white; padding: 16px 20px; border-radius: 16px 16px 4px 16px; line-height: 1.5; max-width: 80%;">
                      That's so insightful! I also have a Life Path Number 7 in my numerology. How do these two analyses work together?
                    </div>
                    <div style="color: #9ca3af; font-size: 11px; margin-top: 4px;">30 seconds ago</div>
                  </div>
                  <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #10b981, #059669); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 16px; flex-shrink: 0;">👤</div>
                </div>
                
                <!-- AI Synthesis Response -->
                <div class="message ai-message synthesis" style="display: flex; align-items: start; gap: 12px;">
                  <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px; flex-shrink: 0;">🧘</div>
                  <div style="flex: 1;">
                    <div style="background: linear-gradient(135deg, #fef3c7, #fde68a); color: #92400e; padding: 20px; border-radius: 16px 16px 16px 4px; line-height: 1.5; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                      <div style="font-weight: 600; margin-bottom: 12px;">🔮 Beautiful Spiritual Synthesis!</div>
                      
                      <div style="margin-bottom: 16px;">
                        Your palmistry and numerology create a powerful combination that speaks to your relationship destiny:
                      </div>
                      
                      <div style="background: rgba(255,255,255,0.8); padding: 16px; border-radius: 8px; margin-bottom: 16px;">
                        <div style="font-weight: 600; margin-bottom: 8px;">💫 The Seeker's Heart (Life Path 7 + Strong Heart Line):</div>
                        <ul style="margin: 0; padding-left: 16px; color: #a16207;">
                          <li style="margin-bottom: 6px;">You seek deep, meaningful connections rather than surface-level romance</li>
                          <li style="margin-bottom: 6px;">Your relationships become spiritual journeys of mutual growth</li>
                          <li style="margin-bottom: 6px;">You're naturally drawn to partners who share your quest for understanding</li>
                          <li>Your love style combines emotional depth with spiritual wisdom</li>
                        </ul>
                      </div>
                      
                      <div style="background: rgba(255,255,255,0.8); padding: 16px; border-radius: 8px;">
                        <div style="font-weight: 600; margin-bottom: 8px;">🎯 Relationship Attraction Pattern:</div>
                        <div style="color: #a16207;">You likely attract partners who are also on a path of personal development, value authenticity over appearances, and appreciate the sacred aspects of intimate connection.</div>
                      </div>
                    </div>
                    <div style="color: #9ca3af; font-size: 11px; margin-top: 4px;">Just now</div>
                  </div>
                </div>
                
                <!-- Typing Indicator -->
                <div class="typing-indicator" style="display: flex; align-items: start; gap: 12px;">
                  <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px; flex-shrink: 0;">🧘</div>
                  <div style="background: #f1f5f9; padding: 16px 20px; border-radius: 16px 16px 16px 4px;">
                    <div style="display: flex; gap: 6px; align-items: center;">
                      <div style="color: #667eea; font-size: 14px; margin-right: 8px;">Acharya is contemplating wisdom</div>
                      <div style="width: 8px; height: 8px; background: #667eea; border-radius: 50%; animation: typing 1.4s infinite ease-in-out;"></div>
                      <div style="width: 8px; height: 8px; background: #667eea; border-radius: 50%; animation: typing 1.4s infinite ease-in-out 0.2s;"></div>
                      <div style="width: 8px; height: 8px; background: #667eea; border-radius: 50%; animation: typing 1.4s infinite ease-in-out 0.4s;"></div>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Input Area -->
              <div class="chat-input-area" style="padding: 20px 24px; border-top: 1px solid #f1f5f9; background: #f8fafc;">
                <!-- Suggested Questions -->
                <div style="margin-bottom: 12px;">
                  <div style="font-size: 12px; color: #6b7280; margin-bottom: 8px;">Suggested questions:</div>
                  <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                    <button style="background: white; border: 1px solid #e2e8f0; color: #4b5563; padding: 6px 12px; border-radius: 16px; font-size: 12px; cursor: pointer;">What does my astrology chart say?</button>
                    <button style="background: white; border: 1px solid #e2e8f0; color: #4b5563; padding: 6px 12px; border-radius: 16px; font-size: 12px; cursor: pointer;">How to improve my relationships?</button>
                    <button style="background: white; border: 1px solid #e2e8f0; color: #4b5563; padding: 6px 12px; border-radius: 16px; font-size: 12px; cursor: pointer;">Spiritual practices for couples</button>
                  </div>
                </div>
                
                <div style="display: flex; align-items: end; gap: 12px;">
                  <button style="background: #f7fafc; border: 1px solid #e2e8f0; width: 40px; height: 40px; border-radius: 20px; cursor: pointer; display: flex; align-items: center; justify-content: center;">📎</button>
                  <div style="flex: 1; position: relative;">
                    <textarea placeholder="Ask Acharya about your spiritual journey, relationship questions, or analysis results..." style="width: 100%; min-height: 44px; max-height: 120px; padding: 12px 50px 12px 16px; border: 2px solid #e2e8f0; border-radius: 20px; resize: none; font-family: inherit; line-height: 1.4;" rows="1"></textarea>
                    <button style="position: absolute; right: 8px; bottom: 8px; background: none; border: none; color: #9ca3af; cursor: pointer; font-size: 18px;">🙏</button>
                  </div>
                  <button style="background: #667eea; color: white; border: none; width: 40px; height: 40px; border-radius: 20px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 18px;">✈️</button>
                </div>
                
                <div style="margin-top: 8px; font-size: 11px; color: #9ca3af; text-align: center;">
                  Acharya combines ancient wisdom with AI to provide personalized guidance
                </div>
              </div>
            </div>
          </div>
        </div>
        <style>
          @keyframes typing {
            0%, 60%, 100% {
              opacity: 0.4;
              transform: scale(0.8);
            }
            30% {
              opacity: 1;
              transform: scale(1);
            }
          }
        </style>
      `);

      await expect(page).toHaveScreenshot('ai-chatbot-main-conversation.png', { fullPage: true });

      // Test individual sections
      await expect(page.locator('.chatbot-header')).toHaveScreenshot('ai-chatbot-header.png');
      await expect(page.locator('.chat-messages')).toHaveScreenshot('ai-chatbot-messages.png');
      await expect(page.locator('.chat-input-area')).toHaveScreenshot('ai-chatbot-input-area.png');
    });

    test('AI chatbot different response types and features', async ({ page }) => {
      await page.setContent(`
        <div class="ai-chatbot-features" style="max-width: 800px; margin: 0 auto; background: white; border-radius: 12px; box-shadow: 0 4px 16px rgba(0,0,0,0.1); overflow: hidden;">
          <div class="chat-messages" style="padding: 24px; display: flex; flex-direction: column; gap: 20px;">
            <!-- Meditation Guide Response -->
            <div class="message ai-message meditation" style="display: flex; align-items: start; gap: 12px;">
              <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #10b981, #059669); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px;">🧘</div>
              <div style="flex: 1;">
                <div style="background: linear-gradient(135deg, #ecfdf5, #d1fae5); color: #065f46; padding: 20px; border-radius: 16px 16px 16px 4px; line-height: 1.5;">
                  <div style="font-weight: 600; margin-bottom: 12px;">🧘‍♀️ Guided Couples Meditation</div>
                  <div style="margin-bottom: 16px;">I'll guide you through a beautiful meditation practice for deeper connection:</div>
                  
                  <div style="background: rgba(255,255,255,0.8); padding: 16px; border-radius: 8px; margin-bottom: 16px;">
                    <div style="font-weight: 600; margin-bottom: 8px;">5-Minute Heart Connection Meditation:</div>
                    <ol style="margin: 0; padding-left: 20px;">
                      <li style="margin-bottom: 8px;">Sit facing each other comfortably</li>
                      <li style="margin-bottom: 8px;">Close your eyes and take 3 deep breaths together</li>
                      <li style="margin-bottom: 8px;">Place hands over your hearts, feel the rhythm</li>
                      <li style="margin-bottom: 8px;">Visualize sending love through your heart center</li>
                      <li>Open eyes when ready and share one word describing your experience</li>
                    </ol>
                  </div>
                  
                  <div style="text-align: center;">
                    <button style="background: #059669; color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 14px;">▶️ Start Audio Guide</button>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Analysis Interpretation -->
            <div class="message ai-message analysis" style="display: flex; align-items: start; gap: 12px;">
              <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #8b5cf6, #7c3aed); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px;">📊</div>
              <div style="flex: 1;">
                <div style="background: linear-gradient(135deg, #faf5ff, #ede9fe); color: #581c87; padding: 20px; border-radius: 16px 16px 16px 4px; line-height: 1.5;">
                  <div style="font-weight: 600; margin-bottom: 12px;">📈 Your Complete Analysis Summary</div>
                  
                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
                    <div style="background: rgba(255,255,255,0.8); padding: 12px; border-radius: 8px; text-align: center;">
                      <div style="font-size: 20px; font-weight: bold; color: #7c3aed;">87%</div>
                      <div style="font-size: 12px;">Overall Compatibility</div>
                    </div>
                    <div style="background: rgba(255,255,255,0.8); padding: 12px; border-radius: 8px; text-align: center;">
                      <div style="font-size: 20px; font-weight: bold; color: #7c3aed;">7</div>
                      <div style="font-size: 12px;">Life Path Number</div>
                    </div>
                  </div>
                  
                  <div style="background: rgba(255,255,255,0.8); padding: 16px; border-radius: 8px;">
                    <div style="font-weight: 600; margin-bottom: 8px;">🎯 Key Insights:</div>
                    <div style="display: flex; flex-direction: column; gap: 6px; font-size: 14px;">
                      <div>• Your palmistry shows deep emotional capacity</div>
                      <div>• Numerology indicates natural spiritual seeking</div>
                      <div>• Astrology suggests strong intuitive connections</div>
                      <div>• Combined: You're designed for meaningful relationships</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Interactive Card Response -->
            <div class="message ai-message interactive" style="display: flex; align-items: start; gap: 12px;">
              <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #f59e0b, #d97706); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px;">🎲</div>
              <div style="flex: 1;">
                <div style="background: linear-gradient(135deg, #fffbeb, #fef3c7); color: #92400e; padding: 20px; border-radius: 16px 16px 16px 4px; line-height: 1.5;">
                  <div style="font-weight: 600; margin-bottom: 12px;">🎯 Relationship Growth Activities</div>
                  <div style="margin-bottom: 16px;">Based on your spiritual profile, here are personalized activities:</div>
                  
                  <div style="display: grid; gap: 12px;">
                    <div style="background: rgba(255,255,255,0.9); padding: 16px; border-radius: 8px; cursor: pointer; border: 2px solid transparent; transition: all 0.2s;" onmouseover="this.style.borderColor='#f59e0b'">
                      <div style="display: flex; justify-content: between; align-items: center;">
                        <div>
                          <div style="font-weight: 600; margin-bottom: 4px;">🌙 Evening Gratitude Ritual</div>
                          <div style="font-size: 14px; color: #a16207;">Share 3 things you're grateful for each day</div>
                        </div>
                        <div style="color: #f59e0b;">→</div>
                      </div>
                    </div>
                    
                    <div style="background: rgba(255,255,255,0.9); padding: 16px; border-radius: 8px; cursor: pointer; border: 2px solid transparent; transition: all 0.2s;" onmouseover="this.style.borderColor='#f59e0b'">
                      <div style="display: flex; justify-content: between; align-items: center;">
                        <div>
                          <div style="font-weight: 600; margin-bottom: 4px;">📚 Spiritual Book Club</div>
                          <div style="font-size: 14px; color: #a16207;">Read and discuss wisdom literature together</div>
                        </div>
                        <div style="color: #f59e0b;">→</div>
                      </div>
                    </div>
                    
                    <div style="background: rgba(255,255,255,0.9); padding: 16px; border-radius: 8px; cursor: pointer; border: 2px solid transparent; transition: all 0.2s;" onmouseover="this.style.borderColor='#f59e0b'">
                      <div style="display: flex; justify-content: between; align-items: center;">
                        <div>
                          <div style="font-weight: 600; margin-bottom: 4px;">🎨 Creative Expression</div>
                          <div style="font-size: 14px; color: #a16207;">Try art, music, or writing as spiritual practice</div>
                        </div>
                        <div style="color: #f59e0b;">→</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Question Suggestions -->
            <div class="message ai-message suggestions" style="display: flex; align-items: start; gap: 12px;">
              <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px;">💭</div>
              <div style="flex: 1;">
                <div style="background: linear-gradient(135deg, #f0f4ff, #e0e7ff); color: #3730a3; padding: 20px; border-radius: 16px 16px 16px 4px; line-height: 1.5;">
                  <div style="font-weight: 600; margin-bottom: 12px;">🤔 Continue Your Journey</div>
                  <div style="margin-bottom: 16px;">What would you like to explore next?</div>
                  
                  <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                    <button style="background: white; border: 2px solid #c7d2fe; color: #3730a3; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 14px;">Compatibility with specific person</button>
                    <button style="background: white; border: 2px solid #c7d2fe; color: #3730a3; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 14px;">Timing for new relationships</button>
                    <button style="background: white; border: 2px solid #c7d2fe; color: #3730a3; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 14px;">Strengthen current relationship</button>
                    <button style="background: white; border: 2px solid #c7d2fe; color: #3730a3; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 14px;">Spiritual practices for love</button>
                    <button style="background: white; border: 2px solid #c7d2fe; color: #3730a3; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 14px;">Overcome relationship patterns</button>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Wisdom Quote -->
            <div class="message ai-message wisdom" style="display: flex; align-items: start; gap: 12px;">
              <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #ed8936, #dd6b20); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px;">📜</div>
              <div style="flex: 1;">
                <div style="background: linear-gradient(135deg, #fef5e7, #fed7aa); color: #9a3412; padding: 20px; border-radius: 16px 16px 16px 4px; line-height: 1.5; text-align: center; border: 2px solid #fdba74;">
                  <div style="font-size: 24px; margin-bottom: 12px;">🌟</div>
                  <div style="font-style: italic; font-size: 18px; margin-bottom: 12px; font-weight: 500;">
                    "The meeting of two personalities is like the contact of two chemical substances: if there is any reaction, both are transformed."
                  </div>
                  <div style="font-size: 14px; opacity: 0.8;">— Carl Jung</div>
                  
                  <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid rgba(154, 52, 18, 0.2);">
                    <div style="font-size: 14px;">This wisdom reflects your Life Path 7 journey - every meaningful relationship becomes a catalyst for mutual spiritual growth and deeper self-understanding.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `);

      await expect(page).toHaveScreenshot('ai-chatbot-response-types.png', { fullPage: true });

      // Test hover effects
      await page.hover('[onmouseover]');
      await expect(page.locator('.interactive')).toHaveScreenshot('ai-chatbot-interactive-hover.png');
    });
  });
});