/**
 * Mock Realtime Channel for Testing Supabase Real-time Functionality
 * Provides comprehensive simulation of Supabase realtime channels
 */

export interface RealtimeMessage {
  type: string;
  data: any;
  timestamp?: string;
  channel?: string;
}

export interface PresenceState {
  [key: string]: {
    presence_ref: string;
    user_data: any;
  }[];
}

export interface MockChannelOptions {
  enablePresence?: boolean;
  enableBroadcast?: boolean;
  autoSubscribe?: boolean;
  simulateLatency?: boolean;
  latencyRange?: [number, number];
}

/**
 * Mock implementation of Supabase RealtimeChannel
 */
export class MockRealtimeChannel {
  private channelName: string;
  private eventHandlers: Map<string, Function[]> = new Map();
  private presenceState: PresenceState = {};
  private isSubscribed: boolean = false;
  private connectionState: 'connecting' | 'connected' | 'disconnected' | 'error' = 'disconnected';
  private options: MockChannelOptions;
  private messageQueue: RealtimeMessage[] = [];
  private connectionHealthMetrics = {
    messagesSent: 0,
    messagesReceived: 0,
    connectionAttempts: 0,
    lastHeartbeat: null as Date | null,
  };

  // Mock functions for Jest
  public subscribe = jest.fn();
  public unsubscribe = jest.fn();
  public send = jest.fn();
  public on = jest.fn();
  public off = jest.fn();
  public track = jest.fn();
  public untrack = jest.fn();

  constructor(channelName: string = 'test_channel', options: MockChannelOptions = {}) {
    this.channelName = channelName;
    this.options = {
      enablePresence: true,
      enableBroadcast: true,
      autoSubscribe: false,
      simulateLatency: false,
      latencyRange: [10, 100],
      ...options,
    };

    this.setupMockImplementations();
  }

  private setupMockImplementations() {
    // Mock subscribe method
    this.subscribe.mockImplementation(async (callback?: Function) => {
      this.connectionHealthMetrics.connectionAttempts++;
      
      if (this.options.simulateLatency) {
        const delay = this.getRandomLatency();
        await new Promise(resolve => setTimeout(resolve, delay));
      }

      this.isSubscribed = true;
      this.connectionState = 'connected';
      this.connectionHealthMetrics.lastHeartbeat = new Date();

      if (callback) {
        callback('SUBSCRIBED', null);
      }

      // Process any queued messages
      this.processQueuedMessages();

      return 'ok';
    });

    // Mock unsubscribe method
    this.unsubscribe.mockImplementation(async () => {
      this.isSubscribed = false;
      this.connectionState = 'disconnected';
      this.eventHandlers.clear();
      return 'ok';
    });

    // Mock on method for event handling
    this.on.mockImplementation((event: string, callback: Function) => {
      if (!this.eventHandlers.has(event)) {
        this.eventHandlers.set(event, []);
      }
      this.eventHandlers.get(event)!.push(callback);
      return this;
    });

    // Mock off method for removing event handlers
    this.off.mockImplementation((event: string, callback?: Function) => {
      if (callback) {
        const handlers = this.eventHandlers.get(event) || [];
        const index = handlers.indexOf(callback);
        if (index > -1) {
          handlers.splice(index, 1);
        }
      } else {
        this.eventHandlers.delete(event);
      }
      return this;
    });

    // Mock send method for broadcasting
    this.send.mockImplementation(async (event: string, payload: any) => {
      if (!this.options.enableBroadcast) {
        throw new Error('Broadcast not enabled on this channel');
      }

      this.connectionHealthMetrics.messagesSent++;

      if (this.options.simulateLatency) {
        const delay = this.getRandomLatency();
        await new Promise(resolve => setTimeout(resolve, delay));
      }

      // Echo the message back to simulate broadcast
      this.triggerUpdate(event, payload);

      return 'ok';
    });

    // Mock track method for presence
    this.track.mockImplementation((state: any, opts?: any) => {
      if (!this.options.enablePresence) {
        return { error: 'Presence not enabled on this channel' };
      }

      const presenceRef = `presence_${Date.now()}_${Math.random()}`;
      const userId = opts?.userId || 'anonymous';

      if (!this.presenceState[userId]) {
        this.presenceState[userId] = [];
      }

      this.presenceState[userId].push({
        presence_ref: presenceRef,
        user_data: state,
      });

      // Trigger presence update
      this.triggerPresenceUpdate('join', userId, state);

      return { error: null };
    });

    // Mock untrack method for presence
    this.untrack.mockImplementation((opts?: any) => {
      const userId = opts?.userId || 'anonymous';

      if (this.presenceState[userId]) {
        const userPresence = this.presenceState[userId];
        delete this.presenceState[userId];

        // Trigger presence update
        this.triggerPresenceUpdate('leave', userId, userPresence[0]?.user_data);
      }

      return { error: null };
    });
  }

  /**
   * Simulate receiving a real-time update
   */
  public triggerUpdate(eventType: string, data: any, options: { delay?: number } = {}) {
    const message: RealtimeMessage = {
      type: eventType,
      data,
      timestamp: new Date().toISOString(),
      channel: this.channelName,
    };

    if (options.delay) {
      setTimeout(() => this.processMessage(message), options.delay);
    } else if (this.options.simulateLatency) {
      const delay = this.getRandomLatency();
      setTimeout(() => this.processMessage(message), delay);
    } else {
      this.processMessage(message);
    }
  }

  /**
   * Simulate malformed message for error testing
   */
  public triggerMalformedMessage(invalidData: any) {
    try {
      this.processMessage({
        type: 'malformed',
        data: invalidData,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      this.triggerError('message_parse_error', error);
    }
  }

  /**
   * Simulate connection loss
   */
  public triggerConnectionLoss() {
    this.connectionState = 'disconnected';
    this.isSubscribed = false;
    this.triggerError('connection_lost', new Error('Connection lost'));
  }

  /**
   * Simulate successful reconnection
   */
  public triggerReconnection() {
    this.connectionState = 'connected';
    this.isSubscribed = true;
    this.connectionHealthMetrics.lastHeartbeat = new Date();
    this.processQueuedMessages();
    this.triggerSystemEvent('reconnected', { timestamp: new Date().toISOString() });
  }

  /**
   * Simulate reconnection with missed updates
   */
  public triggerReconnectionWithSync(missedUpdates: RealtimeMessage[]) {
    this.triggerReconnection();
    
    // Process missed updates in order
    missedUpdates.forEach((update, index) => {
      setTimeout(() => this.processMessage(update), index * 10);
    });
  }

  /**
   * Simulate presence state changes
   */
  public triggerPresenceUpdate(event: 'join' | 'leave' | 'sync', userId: string, userData: any) {
    if (!this.options.enablePresence) return;

    const handlers = this.eventHandlers.get('presence') || [];
    handlers.forEach(handler => {
      handler({
        event,
        key: userId,
        currentPresences: this.presenceState[userId] || [],
        newPresences: event === 'join' ? [{ presence_ref: `ref_${Date.now()}`, user_data: userData }] : [],
      });
    });
  }

  /**
   * Simulate connection errors
   */
  public triggerConnectionError(error: Error) {
    this.connectionState = 'error';
    this.triggerError('connection_error', error);
  }

  /**
   * Simulate system events
   */
  public triggerSystemEvent(event: string, data: any) {
    const handlers = this.eventHandlers.get('system') || [];
    handlers.forEach(handler => handler({ event, data }));
  }

  /**
   * Get current connection status
   */
  public getConnectionStatus() {
    return {
      state: this.connectionState,
      subscribed: this.isSubscribed,
      channel: this.channelName,
      lastHeartbeat: this.connectionHealthMetrics.lastHeartbeat,
    };
  }

  /**
   * Get connection health metrics
   */
  public getHealthMetrics() {
    return { ...this.connectionHealthMetrics };
  }

  /**
   * Get current presence state
   */
  public getPresenceState(): PresenceState {
    return { ...this.presenceState };
  }

  /**
   * Get active connection count (for testing concurrent connections)
   */
  public getActiveConnectionCount(): number {
    return this.isSubscribed ? 1 : 0;
  }

  /**
   * Simulate high load conditions
   */
  public simulateHighLoad(messageCount: number, interval: number = 10) {
    for (let i = 0; i < messageCount; i++) {
      setTimeout(() => {
        this.triggerUpdate('load_test', {
          sequence: i,
          timestamp: Date.now(),
          data: `Message ${i}`,
        });
      }, i * interval);
    }
  }

  /**
   * Add message to queue for processing after reconnection
   */
  public queueMessage(message: RealtimeMessage) {
    this.messageQueue.push(message);
  }

  /**
   * Process queued messages (called after reconnection)
   */
  private processQueuedMessages() {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift()!;
      this.processMessage(message);
    }
  }

  /**
   * Process a single message
   */
  private processMessage(message: RealtimeMessage) {
    if (!this.isSubscribed) {
      this.queueMessage(message);
      return;
    }

    this.connectionHealthMetrics.messagesReceived++;

    // Trigger specific event handlers
    const handlers = this.eventHandlers.get(message.type) || [];
    handlers.forEach(handler => {
      try {
        handler(message.data, message);
      } catch (error) {
        this.triggerError('handler_error', error);
      }
    });

    // Trigger wildcard handlers
    const wildcardHandlers = this.eventHandlers.get('*') || [];
    wildcardHandlers.forEach(handler => {
      try {
        handler(message.type, message.data, message);
      } catch (error) {
        this.triggerError('handler_error', error);
      }
    });
  }

  /**
   * Trigger error handlers
   */
  private triggerError(errorType: string, error: any) {
    const errorHandlers = this.eventHandlers.get('error') || [];
    errorHandlers.forEach(handler => {
      handler({
        type: errorType,
        error: error instanceof Error ? error.message : error,
        timestamp: new Date().toISOString(),
      });
    });
  }

  /**
   * Get random latency within configured range
   */
  private getRandomLatency(): number {
    const [min, max] = this.options.latencyRange!;
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Reset mock state for clean testing
   */
  public reset() {
    this.eventHandlers.clear();
    this.presenceState = {};
    this.messageQueue = [];
    this.isSubscribed = false;
    this.connectionState = 'disconnected';
    this.connectionHealthMetrics = {
      messagesSent: 0,
      messagesReceived: 0,
      connectionAttempts: 0,
      lastHeartbeat: null,
    };

    // Reset all jest mocks
    this.subscribe.mockReset();
    this.unsubscribe.mockReset();
    this.send.mockReset();
    this.on.mockReset();
    this.off.mockReset();
    this.track.mockReset();
    this.untrack.mockReset();

    this.setupMockImplementations();
  }

  /**
   * Create a new instance with different configuration
   */
  public static create(channelName?: string, options?: MockChannelOptions): MockRealtimeChannel {
    return new MockRealtimeChannel(channelName, options);
  }
}

/**
 * Factory function for creating mock channels with common configurations
 */
export const createMockRealtimeChannel = {
  /**
   * Create a basic channel for simple testing
   */
  basic: (channelName?: string) => new MockRealtimeChannel(channelName),

  /**
   * Create a channel with presence enabled
   */
  withPresence: (channelName?: string) => new MockRealtimeChannel(channelName, {
    enablePresence: true,
    enableBroadcast: true,
  }),

  /**
   * Create a channel with latency simulation
   */
  withLatency: (channelName?: string, latencyRange?: [number, number]) => new MockRealtimeChannel(channelName, {
    simulateLatency: true,
    latencyRange: latencyRange || [50, 200],
  }),

  /**
   * Create a channel that auto-subscribes
   */
  autoSubscribe: (channelName?: string) => {
    const channel = new MockRealtimeChannel(channelName, { autoSubscribe: true });
    // Automatically subscribe after creation
    setTimeout(() => channel.subscribe(), 0);
    return channel;
  },

  /**
   * Create a channel for error testing
   */
  withErrors: (channelName?: string) => {
    const channel = new MockRealtimeChannel(channelName);
    
    // Override subscribe to sometimes fail
    const originalSubscribe = channel.subscribe;
    channel.subscribe.mockImplementation(async (callback?: Function) => {
      if (Math.random() < 0.3) { // 30% chance of failure
        throw new Error('Subscription failed');
      }
      return originalSubscribe(callback);
    });

    return channel;
  },
};

/**
 * Utility functions for testing real-time functionality
 */
export const realtimeTestUtils = {
  /**
   * Wait for a specific number of messages
   */
  waitForMessages: (channel: MockRealtimeChannel, count: number, timeout: number = 5000): Promise<void> => {
    return new Promise((resolve, reject) => {
      let receivedCount = 0;
      const timeoutId = setTimeout(() => {
        reject(new Error(`Timeout waiting for ${count} messages`));
      }, timeout);

      channel.on('*', () => {
        receivedCount++;
        if (receivedCount >= count) {
          clearTimeout(timeoutId);
          resolve();
        }
      });
    });
  },

  /**
   * Wait for connection state change
   */
  waitForConnection: (channel: MockRealtimeChannel, state: string, timeout: number = 5000): Promise<void> => {
    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error(`Timeout waiting for connection state: ${state}`));
      }, timeout);

      const checkState = () => {
        if (channel.getConnectionStatus().state === state) {
          clearTimeout(timeoutId);
          resolve();
        } else {
          setTimeout(checkState, 50);
        }
      };

      checkState();
    });
  },

  /**
   * Create multiple channels for load testing
   */
  createMultipleChannels: (count: number, options?: MockChannelOptions): MockRealtimeChannel[] => {
    return Array.from({ length: count }, (_, index) => 
      new MockRealtimeChannel(`channel_${index}`, options)
    );
  },

  /**
   * Simulate network partition between channels
   */
  simulateNetworkPartition: (channels: MockRealtimeChannel[], duration: number = 1000) => {
    channels.forEach(channel => channel.triggerConnectionLoss());
    
    setTimeout(() => {
      channels.forEach(channel => channel.triggerReconnection());
    }, duration);
  },
};

/**
 * Mock for the entire Supabase realtime client
 */
export class MockRealtimeClient {
  private channels: Map<string, MockRealtimeChannel> = new Map();

  channel(name: string, options?: MockChannelOptions): MockRealtimeChannel {
    if (!this.channels.has(name)) {
      this.channels.set(name, new MockRealtimeChannel(name, options));
    }
    return this.channels.get(name)!;
  }

  getChannel(name: string): MockRealtimeChannel | undefined {
    return this.channels.get(name);
  }

  removeChannel(name: string): boolean {
    const channel = this.channels.get(name);
    if (channel) {
      channel.unsubscribe();
      return this.channels.delete(name);
    }
    return false;
  }

  removeAllChannels(): void {
    this.channels.forEach(channel => channel.unsubscribe());
    this.channels.clear();
  }

  getActiveChannels(): string[] {
    return Array.from(this.channels.keys()).filter(name => {
      const channel = this.channels.get(name);
      return channel?.getConnectionStatus().subscribed;
    });
  }

  connect(): Promise<void> {
    return Promise.resolve();
  }

  disconnect(): Promise<void> {
    this.channels.forEach(channel => channel.triggerConnectionLoss());
    return Promise.resolve();
  }
}