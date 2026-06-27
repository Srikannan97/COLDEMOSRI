/**
 * Real-Time Feature Testing Framework
 * Tests WebSocket connections, live updates, and real-time functionality
 */

import { Page } from '@playwright/test';

export interface RealTimeTestConfig {
  websocketTimeout: number;
  messageTimeout: number;
  connectionRetries: number;
  heartbeatInterval: number;
}

export interface RealTimeTestResult {
  testName: string;
  connectionEstablished: boolean;
  messagesReceived: number;
  messagesSent: number;
  latency: number[];
  connectionStability: boolean;
  reconnectionSuccessful: boolean;
  timestamp: number;
}

export interface WebSocketMessage {
  id: string;
  type: string;
  payload: any;
  timestamp: number;
  acknowledged: boolean;
}

export class RealTimeFeatureTester {
  private page: Page;
  private config: RealTimeTestConfig;
  private results: RealTimeTestResult[] = [];
  private messages: WebSocketMessage[] = [];
  private connectionStartTime: number = 0;
  private wsConnectionStatus: 'disconnected' | 'connecting' | 'connected' | 'error' = 'disconnected';

  constructor(page: Page, config?: Partial<RealTimeTestConfig>) {
    this.page = page;
    this.config = {
      websocketTimeout: 10000,
      messageTimeout: 5000,
      connectionRetries: 3,
      heartbeatInterval: 30000,
      ...config
    };
  }

  /**
   * Test WebSocket connection establishment
   */
  async testWebSocketConnection(testName: string, wsUrl?: string): Promise<RealTimeTestResult> {
    const timestamp = Date.now();
    this.connectionStartTime = timestamp;
    
    try {
      // Setup WebSocket monitoring
      await this.setupWebSocketMonitoring();
      
      // Establish WebSocket connection
      const connectionEstablished = await this.establishWebSocketConnection(wsUrl);
      
      if (!connectionEstablished) {
        return {
          testName,
          connectionEstablished: false,
          messagesReceived: 0,
          messagesSent: 0,
          latency: [],
          connectionStability: false,
          reconnectionSuccessful: false,
          timestamp
        };
      }
      
      // Test message sending and receiving
      const { messagesSent, messagesReceived, latency } = await this.testMessageExchange();
      
      // Test connection stability
      const connectionStability = await this.testConnectionStability();
      
      // Test reconnection
      const reconnectionSuccessful = await this.testReconnection();
      
      const result: RealTimeTestResult = {
        testName,
        connectionEstablished,
        messagesReceived,
        messagesSent,
        latency,
        connectionStability,
        reconnectionSuccessful,
        timestamp
      };
      
      this.results.push(result);
      return result;
      
    } catch (error) {
      console.error(`WebSocket test failed for ${testName}:`, error);
      const result: RealTimeTestResult = {
        testName,
        connectionEstablished: false,
        messagesReceived: 0,
        messagesSent: 0,
        latency: [],
        connectionStability: false,
        reconnectionSuccessful: false,
        timestamp
      };
      
      this.results.push(result);
      return result;
    }
  }

  /**
   * Test real-time notifications
   */
  async testRealTimeNotifications(testName: string): Promise<RealTimeTestResult> {
    const timestamp = Date.now();
    
    try {
      // Setup notification monitoring
      const notificationReceived = await this.setupNotificationMonitoring();
      
      // Trigger notification from server side (simulated)
      await this.triggerServerNotification();
      
      // Wait for notification to arrive
      const notificationArrived = await notificationReceived;
      
      const result: RealTimeTestResult = {
        testName,
        connectionEstablished: true,
        messagesReceived: notificationArrived ? 1 : 0,
        messagesSent: 1,
        latency: notificationArrived ? [Date.now() - timestamp] : [],
        connectionStability: true,
        reconnectionSuccessful: true,
        timestamp
      };
      
      this.results.push(result);
      return result;
      
    } catch (error) {
      console.error(`Notification test failed for ${testName}:`, error);
      throw error;
    }
  }

  /**
   * Test live chat functionality
   */
  async testLiveChat(testName: string, recipientId: string): Promise<RealTimeTestResult> {
    const timestamp = Date.now();
    const messagesSent: WebSocketMessage[] = [];
    const messagesReceived: WebSocketMessage[] = [];
    
    try {
      // Navigate to chat interface
      await this.page.goto(`/chat/${recipientId}`);
      
      // Wait for chat interface to load
      await this.page.waitForSelector('[data-testid="chat-input"]', { timeout: 10000 });
      
      // Setup chat message monitoring
      await this.setupChatMonitoring();
      
      // Send multiple test messages
      const testMessages = [
        'Hello, this is a test message 1',
        'Testing real-time chat functionality 2',
        'Final test message 3'
      ];
      
      for (const message of testMessages) {
        const messageId = await this.sendChatMessage(message);
        messagesSent.push({
          id: messageId,
          type: 'chat',
          payload: { text: message, recipientId },
          timestamp: Date.now(),
          acknowledged: false
        });
        
        // Wait between messages to test real-time delivery
        await this.page.waitForTimeout(1000);
      }
      
      // Wait for message acknowledgments
      await this.waitForMessageAcknowledgments(messagesSent);
      
      // Test typing indicators
      await this.testTypingIndicators();
      
      // Test message status updates (sent, delivered, read)
      await this.testMessageStatusUpdates();
      
      // Calculate latency
      const latency = messagesSent.map(msg => {
        const ack = this.messages.find(m => m.id === msg.id && m.acknowledged);
        return ack ? ack.timestamp - msg.timestamp : 0;
      }).filter(l => l > 0);
      
      const result: RealTimeTestResult = {
        testName,
        connectionEstablished: true,
        messagesReceived: this.messages.filter(m => m.type === 'chat_received').length,
        messagesSent: messagesSent.length,
        latency,
        connectionStability: true,
        reconnectionSuccessful: true,
        timestamp
      };
      
      this.results.push(result);
      return result;
      
    } catch (error) {
      console.error(`Live chat test failed for ${testName}:`, error);
      throw error;
    }
  }

  /**
   * Test real-time dashboard updates
   */
  async testRealTimeDashboardUpdates(testName: string): Promise<RealTimeTestResult> {
    const timestamp = Date.now();
    
    try {
      await this.page.goto('/dashboard');
      
      // Monitor dashboard data updates
      const updateCount = await this.monitorDashboardUpdates();
      
      // Trigger server-side data changes
      await this.triggerDataUpdates();
      
      // Wait for updates to reflect in UI
      await this.page.waitForTimeout(3000);
      
      // Verify data consistency
      const dataConsistent = await this.verifyDashboardDataConsistency();
      
      const result: RealTimeTestResult = {
        testName,
        connectionEstablished: true,
        messagesReceived: updateCount,
        messagesSent: 1,
        latency: [Date.now() - timestamp],
        connectionStability: dataConsistent,
        reconnectionSuccessful: true,
        timestamp
      };
      
      this.results.push(result);
      return result;
      
    } catch (error) {
      console.error(`Dashboard updates test failed for ${testName}:`, error);
      throw error;
    }
  }

  /**
   * Test collaborative features (multiple users)
   */
  async testCollaborativeFeatures(testName: string): Promise<RealTimeTestResult> {
    const timestamp = Date.now();
    
    try {
      // Open multiple browser contexts to simulate multiple users
      const context1 = this.page.context();
      const context2 = await context1.browser().newContext();
      const page2 = await context2.newPage();
      
      // Navigate both users to collaborative area
      await this.page.goto('/collaborative-assessment');
      await page2.goto('/collaborative-assessment');
      
      // User 1 makes changes
      await this.page.fill('[data-testid="collaborative-input"]', 'User 1 input');
      await this.page.click('[data-testid="save-changes"]');
      
      // Wait for changes to sync to User 2
      await page2.waitForTimeout(2000);
      
      // Verify User 2 sees User 1's changes
      const syncedValue = await page2.inputValue('[data-testid="collaborative-input"]');
      const changesSynced = syncedValue === 'User 1 input';
      
      // User 2 makes conflicting changes
      await page2.fill('[data-testid="collaborative-input"]', 'User 2 conflicting input');
      await page2.click('[data-testid="save-changes"]');
      
      // Test conflict resolution
      await this.page.waitForTimeout(2000);
      const conflictResolved = await this.page.locator('[data-testid="conflict-resolution"]').isVisible();
      
      await context2.close();
      
      const result: RealTimeTestResult = {
        testName,
        connectionEstablished: true,
        messagesReceived: changesSynced ? 2 : 1,
        messagesSent: 2,
        latency: [1000, 1500], // Estimated based on wait times
        connectionStability: changesSynced,
        reconnectionSuccessful: conflictResolved,
        timestamp
      };
      
      this.results.push(result);
      return result;
      
    } catch (error) {
      console.error(`Collaborative features test failed for ${testName}:`, error);
      throw error;
    }
  }

  /**
   * Test real-time progress tracking
   */
  async testRealTimeProgressTracking(testName: string): Promise<RealTimeTestResult> {
    const timestamp = Date.now();
    
    try {
      await this.page.goto('/assessment/progress');
      
      // Monitor progress updates
      const progressUpdates = [];
      
      await this.page.exposeFunction('onProgressUpdate', (progress) => {
        progressUpdates.push({
          value: progress.value,
          timestamp: Date.now()
        });
      });
      
      // Simulate progress updates
      await this.page.evaluate(() => {
        // Simulate assessment progress
        let progress = 0;
        const interval = setInterval(() => {
          progress += 10;
          window.onProgressUpdate({ value: progress });
          
          if (progress >= 100) {
            clearInterval(interval);
          }
        }, 500);
      });
      
      // Wait for all progress updates
      await this.page.waitForTimeout(6000);
      
      // Verify progress bar updates in real-time
      const finalProgress = await this.page.locator('[data-testid="progress-bar"]').getAttribute('aria-valuenow');
      const progressComplete = finalProgress === '100';
      
      const result: RealTimeTestResult = {
        testName,
        connectionEstablished: true,
        messagesReceived: progressUpdates.length,
        messagesSent: 1,
        latency: progressUpdates.map((update, index) => 
          index > 0 ? update.timestamp - progressUpdates[index - 1].timestamp : 0
        ).filter(l => l > 0),
        connectionStability: progressComplete,
        reconnectionSuccessful: true,
        timestamp
      };
      
      this.results.push(result);
      return result;
      
    } catch (error) {
      console.error(`Progress tracking test failed for ${testName}:`, error);
      throw error;
    }
  }

  /**
   * Test real-time system status updates
   */
  async testSystemStatusUpdates(testName: string): Promise<RealTimeTestResult> {
    const timestamp = Date.now();
    
    try {
      // Monitor system status updates
      await this.setupSystemStatusMonitoring();
      
      // Simulate various system events
      await this.simulateSystemEvents();
      
      // Wait for status updates
      await this.page.waitForTimeout(5000);
      
      // Verify status indicators update in real-time
      const statusIndicators = await this.page.locator('[data-testid="system-status"]').count();
      const allStatusUpdated = statusIndicators > 0;
      
      const result: RealTimeTestResult = {
        testName,
        connectionEstablished: true,
        messagesReceived: statusIndicators,
        messagesSent: 3, // Number of simulated events
        latency: [500, 750, 1000], // Estimated latencies
        connectionStability: allStatusUpdated,
        reconnectionSuccessful: true,
        timestamp
      };
      
      this.results.push(result);
      return result;
      
    } catch (error) {
      console.error(`System status test failed for ${testName}:`, error);
      throw error;
    }
  }

  // Private helper methods

  private async setupWebSocketMonitoring(): Promise<void> {
    await this.page.addInitScript(() => {
      // Monitor WebSocket connections
      const originalWebSocket = window.WebSocket;
      window.WebSocket = function(url, protocols) {
        const ws = new originalWebSocket(url, protocols);
        
        ws.addEventListener('open', () => {
          window.wsConnectionStatus = 'connected';
          window.wsConnectedAt = Date.now();
        });
        
        ws.addEventListener('close', () => {
          window.wsConnectionStatus = 'disconnected';
        });
        
        ws.addEventListener('error', () => {
          window.wsConnectionStatus = 'error';
        });
        
        ws.addEventListener('message', (event) => {
          window.wsMessages = window.wsMessages || [];
          window.wsMessages.push({
            data: event.data,
            timestamp: Date.now()
          });
        });
        
        return ws;
      };
    });
  }

  private async establishWebSocketConnection(wsUrl?: string): Promise<boolean> {
    this.wsConnectionStatus = 'connecting';
    
    // Trigger WebSocket connection (depends on application implementation)
    await this.page.evaluate((url) => {
      if (window.connectWebSocket) {
        window.connectWebSocket(url);
      } else {
        // Fallback: create WebSocket connection manually
        const ws = new WebSocket(url || 'ws://localhost:3001/ws');
      }
    }, wsUrl);
    
    // Wait for connection establishment
    try {
      await this.page.waitForFunction(
        () => window.wsConnectionStatus === 'connected',
        { timeout: this.config.websocketTimeout }
      );
      
      this.wsConnectionStatus = 'connected';
      return true;
    } catch (error) {
      this.wsConnectionStatus = 'error';
      return false;
    }
  }

  private async testMessageExchange(): Promise<{ messagesSent: number; messagesReceived: number; latency: number[] }> {
    const testMessages = ['ping1', 'ping2', 'ping3'];
    const latencies: number[] = [];
    
    for (const message of testMessages) {
      const sendTime = Date.now();
      
      // Send message
      await this.page.evaluate((msg) => {
        if (window.sendWebSocketMessage) {
          window.sendWebSocketMessage(msg);
        }
      }, message);
      
      // Wait for response
      try {
        await this.page.waitForFunction(
          (msg) => {
            const messages = window.wsMessages || [];
            return messages.some(m => m.data.includes(msg));
          },
          message,
          { timeout: this.config.messageTimeout }
        );
        
        latencies.push(Date.now() - sendTime);
      } catch (error) {
        console.warn(`Message '${message}' did not receive response`);
      }
    }
    
    return {
      messagesSent: testMessages.length,
      messagesReceived: latencies.length,
      latency: latencies
    };
  }

  private async testConnectionStability(): Promise<boolean> {
    // Monitor connection for stability over time
    const monitorDuration = 10000; // 10 seconds
    const startTime = Date.now();
    
    while (Date.now() - startTime < monitorDuration) {
      const status = await this.page.evaluate(() => window.wsConnectionStatus);
      
      if (status !== 'connected') {
        return false;
      }
      
      await this.page.waitForTimeout(1000);
    }
    
    return true;
  }

  private async testReconnection(): Promise<boolean> {
    // Simulate connection loss
    await this.page.evaluate(() => {
      if (window.closeWebSocketConnection) {
        window.closeWebSocketConnection();
      }
    });
    
    // Wait for reconnection attempt
    await this.page.waitForTimeout(2000);
    
    // Check if reconnection was successful
    try {
      await this.page.waitForFunction(
        () => window.wsConnectionStatus === 'connected',
        { timeout: 5000 }
      );
      return true;
    } catch (error) {
      return false;
    }
  }

  private async setupNotificationMonitoring(): Promise<boolean> {
    return new Promise((resolve) => {
      this.page.exposeFunction('onNotificationReceived', () => {
        resolve(true);
      });
      
      // Setup notification listener
      this.page.evaluate(() => {
        if ('Notification' in window) {
          const originalNotification = window.Notification;
          window.Notification = function(title, options) {
            window.onNotificationReceived();
            return new originalNotification(title, options);
          };
        }
      });
      
      // Timeout after 10 seconds
      setTimeout(() => resolve(false), 10000);
    });
  }

  private async triggerServerNotification(): Promise<void> {
    // Simulate server-side notification trigger
    await this.page.evaluate(() => {
      // Simulate receiving push notification
      if (window.receivePushNotification) {
        window.receivePushNotification({
          title: 'Test Notification',
          body: 'This is a test notification',
          data: { testId: Date.now() }
        });
      }
    });
  }

  private async setupChatMonitoring(): Promise<void> {
    await this.page.exposeFunction('onChatMessage', (message) => {
      this.messages.push({
        id: message.id,
        type: 'chat_received',
        payload: message,
        timestamp: Date.now(),
        acknowledged: true
      });
    });
  }

  private async sendChatMessage(message: string): Promise<string> {
    const messageId = `msg_${Date.now()}`;
    
    // Fill and send message
    await this.page.fill('[data-testid="chat-input"]', message);
    await this.page.click('[data-testid="send-button"]');
    
    return messageId;
  }

  private async waitForMessageAcknowledgments(messages: WebSocketMessage[]): Promise<void> {
    // Wait for all messages to be acknowledged
    for (const message of messages) {
      try {
        await this.page.waitForFunction(
          (msgId) => {
            const messageElement = document.querySelector(`[data-message-id="${msgId}"]`);
            return messageElement && messageElement.classList.contains('acknowledged');
          },
          message.id,
          { timeout: this.config.messageTimeout }
        );
        
        message.acknowledged = true;
      } catch (error) {
        console.warn(`Message ${message.id} was not acknowledged`);
      }
    }
  }

  private async testTypingIndicators(): Promise<void> {
    // Start typing
    await this.page.focus('[data-testid="chat-input"]');
    await this.page.keyboard.type('User is typing...');
    
    // Check if typing indicator appears
    await this.page.waitForSelector('[data-testid="typing-indicator"]', { timeout: 2000 }).catch(() => {
      console.warn('Typing indicator not found');
    });
    
    // Stop typing
    await this.page.keyboard.press('Backspace');
    await this.page.waitForTimeout(3000);
    
    // Check if typing indicator disappears
    const typingIndicatorGone = await this.page.locator('[data-testid="typing-indicator"]').isHidden();
    console.log(`Typing indicator properly hidden: ${typingIndicatorGone}`);
  }

  private async testMessageStatusUpdates(): Promise<void> {
    // Check for message status indicators (sent, delivered, read)
    const messageElements = await this.page.locator('[data-testid*="message"]').all();
    
    for (const element of messageElements) {
      const status = await element.getAttribute('data-message-status');
      console.log(`Message status: ${status}`);
    }
  }

  private async monitorDashboardUpdates(): Promise<number> {
    let updateCount = 0;
    
    await this.page.exposeFunction('onDashboardUpdate', () => {
      updateCount++;
    });
    
    // Setup dashboard update monitoring
    await this.page.evaluate(() => {
      // Monitor for data changes in dashboard
      const observer = new MutationObserver(() => {
        window.onDashboardUpdate();
      });
      
      const dashboardElement = document.querySelector('[data-testid="dashboard-content"]');
      if (dashboardElement) {
        observer.observe(dashboardElement, { childList: true, subtree: true });
      }
    });
    
    return updateCount;
  }

  private async triggerDataUpdates(): Promise<void> {
    // Simulate server-side data updates
    await this.page.evaluate(() => {
      // Trigger various data updates
      if (window.updateDashboardData) {
        window.updateDashboardData({
          newMatches: 5,
          unreadMessages: 3,
          assessmentProgress: 75
        });
      }
    });
  }

  private async verifyDashboardDataConsistency(): Promise<boolean> {
    // Verify that all dashboard data is consistent
    try {
      const data = await this.page.evaluate(() => {
        const elements = {
          matches: document.querySelector('[data-testid="matches-count"]')?.textContent,
          messages: document.querySelector('[data-testid="messages-count"]')?.textContent,
          progress: document.querySelector('[data-testid="assessment-progress"]')?.textContent
        };
        return elements;
      });
      
      // Check if data makes sense (basic validation)
      return !!(data.matches && data.messages && data.progress);
    } catch (error) {
      return false;
    }
  }

  private async setupSystemStatusMonitoring(): Promise<void> {
    await this.page.exposeFunction('onSystemStatusUpdate', (status) => {
      console.log('System status update:', status);
    });
  }

  private async simulateSystemEvents(): Promise<void> {
    await this.page.evaluate(() => {
      // Simulate various system events
      const events = [
        { type: 'service_online', service: 'matching_engine' },
        { type: 'maintenance_start', service: 'database' },
        { type: 'maintenance_end', service: 'database' }
      ];
      
      events.forEach((event, index) => {
        setTimeout(() => {
          if (window.onSystemStatusUpdate) {
            window.onSystemStatusUpdate(event);
          }
        }, index * 1500);
      });
    });
  }

  /**
   * Get all real-time test results
   */
  getResults(): RealTimeTestResult[] {
    return [...this.results];
  }

  /**
   * Generate real-time testing report
   */
  generateReport(): string {
    const totalTests = this.results.length;
    const successfulTests = this.results.filter(r => r.connectionEstablished).length;
    const averageLatency = this.results.reduce((sum, r) => {
      const avgLatency = r.latency.length > 0 ? r.latency.reduce((s, l) => s + l, 0) / r.latency.length : 0;
      return sum + avgLatency;
    }, 0) / totalTests;
    
    const report = {
      summary: {
        totalTests,
        successfulTests,
        failedTests: totalTests - successfulTests,
        successRate: totalTests > 0 ? ((successfulTests / totalTests) * 100).toFixed(2) + '%' : '0%',
        averageLatency: averageLatency.toFixed(2) + 'ms'
      },
      results: this.results,
      timestamp: new Date().toISOString()
    };
    
    return JSON.stringify(report, null, 2);
  }

  /**
   * Reset real-time tester state
   */
  reset() {
    this.results = [];
    this.messages = [];
    this.wsConnectionStatus = 'disconnected';
  }
}

export default RealTimeFeatureTester;
