/**
 * Mock WebSocket Services for Testing
 * Provides comprehensive WebSocket mocking for real-time features
 */

export class MockWebSocket implements WebSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;

  readonly CONNECTING = 0;
  readonly OPEN = 1;
  readonly CLOSING = 2;
  readonly CLOSED = 3;

  url: string;
  readyState: number;
  protocol: string = '';
  extensions: string = '';
  binaryType: BinaryType = 'blob';
  bufferedAmount: number = 0;

  onopen: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;

  private listeners: { [key: string]: ((event: any) => void)[] } = {};
  private messageQueue: any[] = [];
  private closeTimeout?: NodeJS.Timeout;

  constructor(url: string, protocols?: string | string[]) {
    this.url = url;
    this.readyState = MockWebSocket.CONNECTING;
    
    // Simulate connection after a short delay
    setTimeout(() => {
      this.readyState = MockWebSocket.OPEN;
      const openEvent = new Event('open');
      this.dispatchEvent(openEvent);
      if (this.onopen) {
        this.onopen(openEvent);
      }

      // Process any queued messages
      this.processMessageQueue();
    }, 50);
  }

  send(data: string | ArrayBufferLike | Blob | ArrayBufferView): void {
    if (this.readyState !== MockWebSocket.OPEN) {
      throw new Error('WebSocket is not open');
    }

    // Simulate message being sent
    const message = typeof data === 'string' ? JSON.parse(data) : data;
    
    // Echo back for certain message types (simulating server response)
    if (typeof data === 'string') {
      this.queueIncomingMessage(this.generateServerResponse(message));
    }
  }

  close(code?: number, reason?: string): void {
    if (this.readyState === MockWebSocket.CLOSING || this.readyState === MockWebSocket.CLOSED) {
      return;
    }

    this.readyState = MockWebSocket.CLOSING;
    
    setTimeout(() => {
      this.readyState = MockWebSocket.CLOSED;
      const closeEvent = new CloseEvent('close', {
        code: code || 1000,
        reason: reason || 'Normal closure',
        wasClean: true
      });
      this.dispatchEvent(closeEvent);
      if (this.onclose) {
        this.onclose(closeEvent);
      }
    }, 10);
  }

  addEventListener(type: string, listener: (event: any) => void): void {
    if (!this.listeners[type]) {
      this.listeners[type] = [];
    }
    this.listeners[type].push(listener);
  }

  removeEventListener(type: string, listener: (event: any) => void): void {
    if (!this.listeners[type]) return;
    
    const index = this.listeners[type].indexOf(listener);
    if (index > -1) {
      this.listeners[type].splice(index, 1);
    }
  }

  dispatchEvent(event: Event): boolean {
    const listeners = this.listeners[event.type] || [];
    listeners.forEach(listener => listener(event));
    return true;
  }

  // Mock-specific methods for testing
  simulateMessage(data: any): void {
    this.queueIncomingMessage(data);
  }

  simulateError(error: string = 'Connection error'): void {
    const errorEvent = new Event('error');
    (errorEvent as any).error = error;
    this.dispatchEvent(errorEvent);
    if (this.onerror) {
      this.onerror(errorEvent);
    }
  }

  simulateClose(code: number = 1000, reason: string = 'Test close'): void {
    this.close(code, reason);
  }

  simulateConnectionFailure(): void {
    this.readyState = MockWebSocket.CLOSED;
    this.simulateError('Connection failed');
  }

  simulateLatency(ms: number): void {
    // Add artificial delay to all operations
    const originalSend = this.send.bind(this);
    this.send = (data) => {
      setTimeout(() => originalSend(data), ms);
    };
  }

  private queueIncomingMessage(data: any): void {
    this.messageQueue.push(data);
    this.processMessageQueue();
  }

  private processMessageQueue(): void {
    if (this.readyState !== MockWebSocket.OPEN) return;

    while (this.messageQueue.length > 0) {
      const data = this.messageQueue.shift();
      setTimeout(() => {
        const messageEvent = new MessageEvent('message', { data: JSON.stringify(data) });
        this.dispatchEvent(messageEvent);
        if (this.onmessage) {
          this.onmessage(messageEvent);
        }
      }, 10);
    }
  }

  private generateServerResponse(clientMessage: any): any {
    const { type, data } = clientMessage;

    switch (type) {
      case 'typing_start':
        return {
          type: 'typing_indicator',
          data: { user_id: data.user_id, typing: true }
        };

      case 'typing_stop':
        return {
          type: 'typing_indicator',
          data: { user_id: data.user_id, typing: false }
        };

      case 'message':
        return {
          type: 'message_delivered',
          data: { message_id: data.id, status: 'delivered', timestamp: new Date().toISOString() }
        };

      case 'heartbeat':
        return {
          type: 'heartbeat_response',
          data: { timestamp: new Date().toISOString() }
        };

      case 'subscribe_predictions':
        setTimeout(() => {
          this.queueIncomingMessage({
            type: 'prediction_update',
            data: {
              prediction: 'Sample prediction update',
              confidence: 0.85,
              category: 'relationship'
            }
          });
        }, 100);
        return {
          type: 'subscription_confirmed',
          data: { channel: 'predictions', status: 'subscribed' }
        };

      default:
        return {
          type: 'ack',
          data: { original_message: clientMessage.type }
        };
    }
  }
}

// Mock WebSocket Manager
export const mockWebSocketManager = {
  connections: new Map<string, MockWebSocket>(),

  connect: jest.fn((url: string, options?: any) => {
    const ws = new MockWebSocket(url);
    mockWebSocketManager.connections.set(url, ws);
    return Promise.resolve(ws);
  }),

  disconnect: jest.fn((url: string) => {
    const ws = mockWebSocketManager.connections.get(url);
    if (ws) {
      ws.close();
      mockWebSocketManager.connections.delete(url);
    }
    return Promise.resolve();
  }),

  send: jest.fn((url: string, data: any) => {
    const ws = mockWebSocketManager.connections.get(url);
    if (ws && ws.readyState === MockWebSocket.OPEN) {
      ws.send(JSON.stringify(data));
      return Promise.resolve();
    }
    return Promise.reject(new Error('WebSocket not connected'));
  }),

  subscribe: jest.fn((url: string, channel: string, callback: (data: any) => void) => {
    const ws = mockWebSocketManager.connections.get(url);
    if (ws) {
      ws.addEventListener('message', (event) => {
        const message = JSON.parse(event.data);
        if (message.type === channel || message.data?.channel === channel) {
          callback(message.data);
        }
      });
      return `subscription_${channel}_${Date.now()}`;
    }
    throw new Error('WebSocket not connected');
  }),

  unsubscribe: jest.fn((subscriptionId: string) => {
    // Mock implementation - in real app would remove specific listeners
    return Promise.resolve();
  }),

  isConnected: jest.fn((url: string) => {
    const ws = mockWebSocketManager.connections.get(url);
    return ws ? ws.readyState === MockWebSocket.OPEN : false;
  }),

  getConnectionState: jest.fn((url: string) => {
    const ws = mockWebSocketManager.connections.get(url);
    if (!ws) return 'disconnected';
    
    switch (ws.readyState) {
      case MockWebSocket.CONNECTING: return 'connecting';
      case MockWebSocket.OPEN: return 'connected';
      case MockWebSocket.CLOSING: return 'closing';
      case MockWebSocket.CLOSED: return 'disconnected';
      default: return 'unknown';
    }
  }),

  // Test utilities
  simulateMessage: (url: string, data: any) => {
    const ws = mockWebSocketManager.connections.get(url);
    if (ws) {
      (ws as MockWebSocket).simulateMessage(data);
    }
  },

  simulateError: (url: string, error?: string) => {
    const ws = mockWebSocketManager.connections.get(url);
    if (ws) {
      (ws as MockWebSocket).simulateError(error);
    }
  },

  simulateConnectionFailure: (url: string) => {
    const ws = mockWebSocketManager.connections.get(url);
    if (ws) {
      (ws as MockWebSocket).simulateConnectionFailure();
    }
  },

  reset: () => {
    mockWebSocketManager.connections.forEach(ws => ws.close());
    mockWebSocketManager.connections.clear();
    jest.clearAllMocks();
  }
};

// Mock real-time subscription manager
export const mockSubscriptionManager = {
  subscriptions: new Map<string, any>(),

  subscribeToUpdates: jest.fn((callback: (data: any) => void, options?: any) => {
    const subscriptionId = `sub_${Date.now()}_${Math.random()}`;
    
    // Simulate subscription setup
    mockSubscriptionManager.subscriptions.set(subscriptionId, {
      callback,
      options,
      active: true
    });

    // Simulate initial data after a delay
    setTimeout(() => {
      if (options?.type?.includes('personal')) {
        callback({
          type: 'personal_prediction',
          data: {
            prediction: 'Your stress levels may decrease over the next 3 days',
            confidence: 0.84,
            category: 'wellbeing'
          }
        });
      }

      if (options?.type?.includes('relationship')) {
        setTimeout(() => {
          callback({
            type: 'relationship_prediction',
            data: {
              prediction: 'Communication quality likely to improve this week',
              confidence: 0.78,
              category: 'communication'
            }
          });
        }, 100);
      }
    }, 50);

    return subscriptionId;
  }),

  unsubscribeFromUpdates: jest.fn((subscriptionId: string) => {
    const subscription = mockSubscriptionManager.subscriptions.get(subscriptionId);
    if (subscription) {
      subscription.active = false;
      mockSubscriptionManager.subscriptions.delete(subscriptionId);
    }
  }),

  sendUpdate: jest.fn((subscriptionId: string, data: any) => {
    const subscription = mockSubscriptionManager.subscriptions.get(subscriptionId);
    if (subscription && subscription.active) {
      subscription.callback(data);
    }
  }),

  // Test utilities
  simulateUpdates: (type: string, count: number = 3, interval: number = 1000) => {
    let updateCount = 0;
    const intervalId = setInterval(() => {
      mockSubscriptionManager.subscriptions.forEach((sub, id) => {
        if (sub.active) {
          sub.callback({
            type,
            data: {
              prediction: `Simulated ${type} update ${updateCount + 1}`,
              confidence: 0.5 + Math.random() * 0.4,
              timestamp: new Date().toISOString()
            }
          });
        }
      });

      updateCount++;
      if (updateCount >= count) {
        clearInterval(intervalId);
      }
    }, interval);
  },

  reset: () => {
    mockSubscriptionManager.subscriptions.clear();
    jest.clearAllMocks();
  }
};

// Mock typing indicator service
export const mockTypingIndicatorService = {
  activeTypers: new Map<string, Set<string>>(),

  startTyping: jest.fn((coupleId: string, userId: string) => {
    if (!mockTypingIndicatorService.activeTypers.has(coupleId)) {
      mockTypingIndicatorService.activeTypers.set(coupleId, new Set());
    }
    mockTypingIndicatorService.activeTypers.get(coupleId)!.add(userId);

    // Simulate WebSocket message
    const url = `ws://localhost:3000/couples/${coupleId}`;
    mockWebSocketManager.simulateMessage(url, {
      type: 'typing_start',
      data: { user_id: userId, couple_id: coupleId }
    });

    // Auto-stop after 3 seconds (simulating real behavior)
    setTimeout(() => {
      mockTypingIndicatorService.stopTyping(coupleId, userId);
    }, 3000);
  }),

  stopTyping: jest.fn((coupleId: string, userId: string) => {
    const typers = mockTypingIndicatorService.activeTypers.get(coupleId);
    if (typers) {
      typers.delete(userId);
      
      // Simulate WebSocket message
      const url = `ws://localhost:3000/couples/${coupleId}`;
      mockWebSocketManager.simulateMessage(url, {
        type: 'typing_stop',
        data: { user_id: userId, couple_id: coupleId }
      });
    }
  }),

  getActiveTypers: jest.fn((coupleId: string) => {
    return Array.from(mockTypingIndicatorService.activeTypers.get(coupleId) || []);
  }),

  reset: () => {
    mockTypingIndicatorService.activeTypers.clear();
    jest.clearAllMocks();
  }
};

// Global WebSocket mock setup
(global as any).WebSocket = MockWebSocket;

// Export everything
export default {
  WebSocket: MockWebSocket,
  manager: mockWebSocketManager,
  subscriptions: mockSubscriptionManager,
  typing: mockTypingIndicatorService
};