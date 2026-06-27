/**
 * WebSocket & Real-Time Functionality Integration Tests
 * Comprehensive testing for HeartConnect real-time features
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { createMockSupabaseClient, resetSupabaseMocks } from '../__mocks__/supabase-mock';
import { WebSocketSecurityTester, WebSocketConnection, WebSocketMessage } from '../security/utils/websocket-security-tester';

// Mock WebSocket for testing
class MockWebSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;

  readyState = MockWebSocket.CONNECTING;
  url: string;
  protocol: string;
  onopen: ((event: Event) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  
  private listeners: Map<string, ((event: any) => void)[]> = new Map();

  constructor(url: string, protocols?: string | string[]) {
    this.url = url;
    this.protocol = Array.isArray(protocols) ? protocols[0] : protocols || '';
    
    // Simulate connection opening
    setTimeout(() => {
      this.readyState = MockWebSocket.OPEN;
      if (this.onopen) {
        this.onopen(new Event('open'));
      }
      this.dispatchEvent('open', new Event('open'));
    }, 10);
  }

  send(data: string | ArrayBufferLike | Blob | ArrayBufferView): void {
    if (this.readyState !== MockWebSocket.OPEN) {
      throw new Error('WebSocket is not open');
    }
    
    // Simulate echo for testing
    setTimeout(() => {
      const message = typeof data === 'string' ? data : '[binary data]';
      const messageEvent = new MessageEvent('message', { data: message });
      
      if (this.onmessage) {
        this.onmessage(messageEvent);
      }
      this.dispatchEvent('message', messageEvent);
    }, 5);
  }

  close(code?: number, reason?: string): void {
    this.readyState = MockWebSocket.CLOSING;
    
    setTimeout(() => {
      this.readyState = MockWebSocket.CLOSED;
      const closeEvent = new CloseEvent('close', { code: code || 1000, reason: reason || '' });
      
      if (this.onclose) {
        this.onclose(closeEvent);
      }
      this.dispatchEvent('close', closeEvent);
    }, 5);
  }

  addEventListener(type: string, listener: (event: any) => void): void {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, []);
    }
    this.listeners.get(type)!.push(listener);
  }

  removeEventListener(type: string, listener: (event: any) => void): void {
    const typeListeners = this.listeners.get(type);
    if (typeListeners) {
      const index = typeListeners.indexOf(listener);
      if (index !== -1) {
        typeListeners.splice(index, 1);
      }
    }
  }

  private dispatchEvent(type: string, event: any): void {
    const typeListeners = this.listeners.get(type);
    if (typeListeners) {
      typeListeners.forEach(listener => listener(event));
    }
  }
}

// Real-time message handler for testing
class RealTimeMessageHandler {
  private connections: Map<string, MockWebSocket> = new Map();
  private messageQueue: WebSocketMessage[] = [];
  private subscribers: Map<string, ((message: WebSocketMessage) => void)[]> = new Map();

  connect(url: string, protocols?: string[]): Promise<MockWebSocket> {
    return new Promise((resolve, reject) => {
      try {
        const ws = new MockWebSocket(url, protocols);
        const connectionId = `${url}_${Date.now()}`;
        
        ws.onopen = () => {
          this.connections.set(connectionId, ws);
          resolve(ws);
        };
        
        ws.onerror = (error) => {
          reject(error);
        };

        ws.onmessage = (event) => {
          const message: WebSocketMessage = {
            id: `msg_${Date.now()}_${Math.random()}`,
            type: 'chat',
            payload: JSON.parse(event.data),
            timestamp: new Date(),
            sender: 'test-sender',
            encrypted: false
          };
          
          this.handleIncomingMessage(message);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  subscribe(channel: string, callback: (message: WebSocketMessage) => void): () => void {
    if (!this.subscribers.has(channel)) {
      this.subscribers.set(channel, []);
    }
    this.subscribers.get(channel)!.push(callback);
    
    // Return unsubscribe function
    return () => {
      const callbacks = this.subscribers.get(channel);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index !== -1) {
          callbacks.splice(index, 1);
        }
      }
    };
  }

  sendMessage(channel: string, message: any): void {
    const wsMessage: WebSocketMessage = {
      id: `msg_${Date.now()}_${Math.random()}`,
      type: 'broadcast',
      payload: { channel, data: message },
      timestamp: new Date(),
      sender: 'test-client',
      encrypted: false
    };

    // Simulate message distribution
    setTimeout(() => {
      this.handleIncomingMessage(wsMessage);
    }, 10);
  }

  private handleIncomingMessage(message: WebSocketMessage): void {
    this.messageQueue.push(message);
    
    // Notify subscribers
    const channel = message.payload?.channel || 'default';
    const callbacks = this.subscribers.get(channel) || [];
    callbacks.forEach(callback => callback(message));
  }

  getMessageHistory(): WebSocketMessage[] {
    return [...this.messageQueue];
  }

  disconnect(connectionId?: string): void {
    if (connectionId) {
      const ws = this.connections.get(connectionId);
      if (ws) {
        ws.close(1000, 'Normal closure');
        this.connections.delete(connectionId);
      }
    } else {
      // Disconnect all
      this.connections.forEach((ws, id) => {
        ws.close(1000, 'Normal closure');
        this.connections.delete(id);
      });
    }
  }
}

describe('WebSocket & Real-Time Functionality Tests', () => {
  let supabase: any;
  let messageHandler: RealTimeMessageHandler;
  let securityTester: WebSocketSecurityTester;
  
  beforeEach(async () => {
    resetSupabaseMocks();
    supabase = createMockSupabaseClient();
    messageHandler = new RealTimeMessageHandler();
    securityTester = new WebSocketSecurityTester();
    
    // Mock global WebSocket
    (global as any).WebSocket = MockWebSocket;
  });

  afterEach(async () => {
    messageHandler.disconnect();
  });

  describe('WebSocket Connection Management', () => {
    it('should establish secure WebSocket connections', async () => {
      const connection = await messageHandler.connect('wss://localhost:3000/ws', ['heartconnect-v1']);
      
      expect(connection.readyState).toBe(MockWebSocket.OPEN);
      expect(connection.url).toBe('wss://localhost:3000/ws');
      expect(connection.protocol).toBe('heartconnect-v1');
    });

    it('should handle connection failures gracefully', async () => {
      // Mock a connection that fails
      const originalConnect = messageHandler.connect;
      messageHandler.connect = jest.fn().mockRejectedValue(new Error('Connection failed'));
      
      await expect(
        messageHandler.connect('ws://invalid-host:9999/ws')
      ).rejects.toThrow('Connection failed');
      
      // Restore original method
      messageHandler.connect = originalConnect;
    });

    it('should validate connection security', async () => {
      const secureConnection: WebSocketConnection = {
        url: 'wss://heartconnect.com/ws',
        origin: 'https://heartconnect.com',
        subprotocols: ['heartconnect-v1']
      };

      const result = securityTester.testConnectionSecurity(secureConnection);
      
      expect(result.passed).toBe(true);
      expect(result.vulnerabilities).toHaveLength(0);
      expect(result.riskLevel).toBe('low');
    });

    it('should detect insecure connection attempts', async () => {
      const insecureConnection: WebSocketConnection = {
        url: 'ws://heartconnect.com/ws', // Insecure protocol
        origin: '*', // Wildcard origin
        headers: {
          'X-Forwarded-For': '127.0.0.1'
        }
      };

      const result = securityTester.testConnectionSecurity(insecureConnection);
      
      expect(result.passed).toBe(false);
      expect(result.vulnerabilities.length).toBeGreaterThan(0);
      expect(result.riskLevel).toBe('high');
    });
  });

  describe('Real-Time Message Processing', () => {
    it('should handle real-time chat messages', async () => {
      const connection = await messageHandler.connect('wss://localhost:3000/chat');
      const receivedMessages: WebSocketMessage[] = [];
      
      const unsubscribe = messageHandler.subscribe('chat', (message) => {
        receivedMessages.push(message);
      });

      // Send test message
      messageHandler.sendMessage('chat', {
        from: 'user1',
        to: 'user2',
        content: 'Hello, how are you?',
        timestamp: new Date().toISOString()
      });

      // Wait for message processing
      await new Promise(resolve => setTimeout(resolve, 50));

      expect(receivedMessages).toHaveLength(1);
      expect(receivedMessages[0].payload.data.content).toBe('Hello, how are you?');
      
      unsubscribe();
    });

    it('should validate message integrity', async () => {
      const testMessage: WebSocketMessage = {
        id: 'test-msg-001',
        type: 'chat',
        payload: {
          content: 'Test message content',
          sender: 'user1',
          recipient: 'user2'
        },
        timestamp: new Date(),
        sender: 'user1',
        encrypted: true
      };

      const validationResult = securityTester.testMessageAuthentication(
        testMessage,
        'user1',
        'valid-auth-token'
      );

      expect(validationResult.passed).toBe(true);
      expect(validationResult.vulnerabilities).toHaveLength(0);
    });

    it('should detect message injection attempts', async () => {
      const maliciousMessage: WebSocketMessage = {
        id: 'malicious-msg-001',
        type: 'chat',
        payload: {
          content: '<script>alert("XSS")</script>',
          sender: 'attacker'
        },
        timestamp: new Date(),
        sender: 'malicious-user'
      };

      const injectionResult = securityTester.testMessageInjection(maliciousMessage);

      expect(injectionResult.passed).toBe(false);
      expect(injectionResult.vulnerabilities).toContain('Script injection detected in message payload');
      expect(injectionResult.riskLevel).toBe('critical');
    });
  });

  describe('Supabase Real-Time Integration', () => {
    it('should handle Supabase real-time subscriptions', async () => {
      const channelMock = {
        on: jest.fn().mockReturnThis(),
        subscribe: jest.fn().mockResolvedValue({ status: 'SUBSCRIBED' }),
        unsubscribe: jest.fn().mockResolvedValue({ status: 'CLOSED' })
      };

      supabase.channel = jest.fn().mockReturnValue(channelMock);

      // Subscribe to real-time changes
      const channel = supabase
        .channel('couple_messages')
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'couple_messages'
        }, (payload: any) => {
          console.log('New message:', payload);
        });

      await channel.subscribe();

      expect(supabase.channel).toHaveBeenCalledWith('couple_messages');
      expect(channelMock.on).toHaveBeenCalled();
      expect(channelMock.subscribe).toHaveBeenCalled();
    });

    it('should handle presence tracking', async () => {
      const presenceChannelMock = {
        on: jest.fn().mockReturnThis(),
        track: jest.fn().mockResolvedValue({ status: 'ok' }),
        untrack: jest.fn().mockResolvedValue({ status: 'ok' }),
        subscribe: jest.fn().mockResolvedValue({ status: 'SUBSCRIBED' })
      };

      supabase.channel = jest.fn().mockReturnValue(presenceChannelMock);

      const presenceChannel = supabase
        .channel('online_users')
        .on('presence', { event: 'sync' }, () => {
          console.log('Presence sync');
        });

      await presenceChannel.track({
        user_id: 'test-user-123',
        online_at: new Date().toISOString()
      });

      expect(presenceChannelMock.track).toHaveBeenCalledWith({
        user_id: 'test-user-123',
        online_at: expect.any(String)
      });
    });
  });

  describe('Performance & Load Testing', () => {
    it('should handle multiple concurrent connections', async () => {
      const connections: MockWebSocket[] = [];
      const connectionPromises: Promise<MockWebSocket>[] = [];

      // Create 10 concurrent connections
      for (let i = 0; i < 10; i++) {
        connectionPromises.push(
          messageHandler.connect(`wss://localhost:3000/ws${i}`)
        );
      }

      const results = await Promise.allSettled(connectionPromises);
      const successfulConnections = results.filter(r => r.status === 'fulfilled');

      expect(successfulConnections.length).toBe(10);
    });

    it('should detect connection flooding attacks', async () => {
      const attackConnections: WebSocketConnection[] = [];
      
      // Simulate 100 connections from same origin (attack scenario)
      for (let i = 0; i < 100; i++) {
        attackConnections.push({
          url: 'wss://heartconnect.com/ws',
          origin: 'https://malicious-site.com'
        });
      }

      const floodingResult = securityTester.testConnectionFlooding(attackConnections);

      expect(floodingResult.passed).toBe(false);
      expect(floodingResult.vulnerabilities.length).toBeGreaterThan(0);
      expect(['high', 'critical']).toContain(floodingResult.riskLevel);
    });

    it('should maintain message throughput under load', async () => {
      const connection = await messageHandler.connect('wss://localhost:3000/load-test');
      const messageCount = 50;
      const receivedMessages: WebSocketMessage[] = [];

      const unsubscribe = messageHandler.subscribe('load-test', (message) => {
        receivedMessages.push(message);
      });

      const startTime = Date.now();

      // Send multiple messages rapidly
      for (let i = 0; i < messageCount; i++) {
        messageHandler.sendMessage('load-test', {
          id: i,
          content: `Load test message ${i}`,
          timestamp: new Date().toISOString()
        });
      }

      // Wait for all messages to be processed
      await new Promise(resolve => setTimeout(resolve, 200));

      const endTime = Date.now();
      const duration = endTime - startTime;
      const throughput = (receivedMessages.length / duration) * 1000; // messages per second

      expect(receivedMessages.length).toBe(messageCount);
      expect(throughput).toBeGreaterThan(100); // Should handle at least 100 msg/sec
      
      unsubscribe();
    });
  });

  describe('Error Handling & Recovery', () => {
    it('should handle connection drops gracefully', async () => {
      const connection = await messageHandler.connect('wss://localhost:3000/ws');
      let reconnectAttempted = false;

      connection.onclose = (event) => {
        if (event.code !== 1000) { // Not normal closure
          reconnectAttempted = true;
          // Simulate reconnection logic
          messageHandler.connect('wss://localhost:3000/ws');
        }
      };

      // Simulate unexpected connection drop
      connection.close(1006, 'Connection lost');
      
      await new Promise(resolve => setTimeout(resolve, 20));

      expect(reconnectAttempted).toBe(true);
    });

    it('should queue messages during disconnection', async () => {
      const messageQueue: any[] = [];
      let isConnected = false;

      const queueMessage = (message: any) => {
        if (isConnected) {
          // Send immediately
          messageHandler.sendMessage('test', message);
        } else {
          // Queue for later
          messageQueue.push(message);
        }
      };

      const flushQueue = () => {
        while (messageQueue.length > 0) {
          const message = messageQueue.shift();
          messageHandler.sendMessage('test', message);
        }
      };

      // Queue messages while disconnected
      queueMessage({ content: 'Message 1' });
      queueMessage({ content: 'Message 2' });
      
      expect(messageQueue.length).toBe(2);

      // Connect and flush queue
      const connection = await messageHandler.connect('wss://localhost:3000/ws');
      isConnected = true;
      flushQueue();

      expect(messageQueue.length).toBe(0);
    });
  });

  describe('Security Monitoring', () => {
    it('should monitor for suspicious message patterns', async () => {
      const suspiciousMessages: WebSocketMessage[] = [
        {
          id: 'sus-1',
          type: 'chat',
          payload: { content: 'SELECT * FROM users' },
          timestamp: new Date(),
          sender: 'attacker'
        },
        {
          id: 'sus-2',
          type: 'chat',
          payload: { content: '<iframe src="javascript:alert(1)"></iframe>' },
          timestamp: new Date(),
          sender: 'attacker'
        }
      ];

      const detectedThreats: any[] = [];
      
      // Test each suspicious message individually
      suspiciousMessages.forEach((message) => {
        const result = securityTester.testMessageInjection(message);
        if (!result.passed) {
          detectedThreats.push(result);
        }
      });

      await new Promise(resolve => setTimeout(resolve, 200));

      expect(detectedThreats.length).toBeGreaterThan(0);
      expect(detectedThreats.some(t => t.vulnerabilities.includes('Potential SQL injection detected'))).toBe(true);
      expect(detectedThreats.some(t => t.vulnerabilities.includes('XSS pattern detected in message'))).toBe(true);
    });
  });
});