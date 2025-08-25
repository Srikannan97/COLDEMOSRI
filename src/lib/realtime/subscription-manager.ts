/**
 * Real-time Subscription Manager for Supabase
 * Manages WebSocket connections, subscriptions, and reconnection logic
 */

import { SupabaseClient, RealtimeChannel, RealtimeChannelSendResponse } from '@supabase/supabase-js';
import { Database } from '../../types/database';

export interface SubscriptionConfig {
  table: string;
  event?: 'INSERT' | 'UPDATE' | 'DELETE' | '*';
  filter?: string;
  schema?: string;
}

export interface SubscriptionOptions {
  autoReconnect?: boolean;
  reconnectDelay?: number;
  maxReconnectAttempts?: number;
  heartbeatInterval?: number;
  bufferMessages?: boolean;
  bufferSize?: number;
}

export interface ConnectionMetrics {
  connectionCount: number;
  subscriptionCount: number;
  messagesReceived: number;
  reconnectAttempts: number;
  lastConnectionTime: Date | null;
  averageLatency: number;
}

export interface SubscriptionHandler<T = any> {
  onInsert?: (payload: T) => void;
  onUpdate?: (payload: { old: T; new: T }) => void;
  onDelete?: (payload: T) => void;
  onError?: (error: Error) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

export class RealtimeSubscriptionManager {
  private client: SupabaseClient<Database>;
  private subscriptions = new Map<string, RealtimeChannel>();
  private connectionStates = new Map<string, 'connecting' | 'connected' | 'disconnected' | 'error'>();
  private reconnectTimers = new Map<string, NodeJS.Timeout>();
  private reconnectAttempts = new Map<string, number>();
  private messageBuffer = new Map<string, any[]>();
  private metrics: ConnectionMetrics = {
    connectionCount: 0,
    subscriptionCount: 0,
    messagesReceived: 0,
    reconnectAttempts: 0,
    lastConnectionTime: null,
    averageLatency: 0
  };
  private latencyMeasurements: number[] = [];
  private heartbeatInterval: NodeJS.Timeout | null = null;

  constructor(client: SupabaseClient<Database>) {
    this.client = client;
    this.startHeartbeat();
  }

  /**
   * Subscribe to real-time changes on a table
   */
  async subscribe<T = any>(
    key: string,
    config: SubscriptionConfig,
    handler: SubscriptionHandler<T>,
    options: SubscriptionOptions = {}
  ): Promise<void> {
    const {
      autoReconnect = true,
      reconnectDelay = 1000,
      maxReconnectAttempts = 5,
      bufferMessages = true,
      bufferSize = 100
    } = options;

    // Clean up existing subscription if exists
    await this.unsubscribe(key);

    try {
      const channel = this.client
        .channel(`realtime:${config.table}:${key}`)
        .on(
          'postgres_changes',
          {
            event: config.event || '*',
            schema: config.schema || 'public',
            table: config.table,
            filter: config.filter
          },
          (payload) => {
            this.handleRealtimeEvent(key, payload, handler, bufferMessages);
          }
        )
        .subscribe((status) => {
          this.handleConnectionStatus(key, status, handler, {
            autoReconnect,
            reconnectDelay,
            maxReconnectAttempts,
            config,
            handler,
            options
          });
        });

      this.subscriptions.set(key, channel);
      this.connectionStates.set(key, 'connecting');
      this.metrics.subscriptionCount++;

      if (bufferMessages) {
        this.messageBuffer.set(key, []);
      }

    } catch (error) {
      console.error(`Failed to subscribe to ${key}:`, error);
      if (handler.onError) {
        handler.onError(error as Error);
      }
    }
  }

  /**
   * Unsubscribe from a real-time channel
   */
  async unsubscribe(key: string): Promise<void> {
    const channel = this.subscriptions.get(key);
    if (channel) {
      await this.client.removeChannel(channel);
      this.subscriptions.delete(key);
      this.connectionStates.delete(key);
      this.messageBuffer.delete(key);
      this.metrics.subscriptionCount = Math.max(0, this.metrics.subscriptionCount - 1);

      // Clear reconnect timer
      const timer = this.reconnectTimers.get(key);
      if (timer) {
        clearTimeout(timer);
        this.reconnectTimers.delete(key);
      }
    }
  }

  /**
   * Unsubscribe from all channels
   */
  async unsubscribeAll(): Promise<void> {
    const promises = Array.from(this.subscriptions.keys()).map(key => this.unsubscribe(key));
    await Promise.all(promises);
    this.stopHeartbeat();
  }

  /**
   * Get subscription status
   */
  getSubscriptionStatus(key: string): {
    exists: boolean;
    state: string;
    reconnectAttempts: number;
    bufferedMessages: number;
  } {
    return {
      exists: this.subscriptions.has(key),
      state: this.connectionStates.get(key) || 'disconnected',
      reconnectAttempts: this.reconnectAttempts.get(key) || 0,
      bufferedMessages: this.messageBuffer.get(key)?.length || 0
    };
  }

  /**
   * Get connection metrics
   */
  getMetrics(): ConnectionMetrics {
    return {
      ...this.metrics,
      averageLatency: this.calculateAverageLatency()
    };
  }

  /**
   * Force reconnect a subscription
   */
  async reconnect(key: string): Promise<void> {
    const channel = this.subscriptions.get(key);
    if (channel) {
      await channel.unsubscribe();
      // Subscription will be recreated by the reconnect logic
    }
  }

  /**
   * Broadcast a message to a channel
   */
  async broadcast(
    key: string,
    event: string,
    payload: any
  ): Promise<RealtimeChannelSendResponse> {
    const channel = this.subscriptions.get(key);
    if (!channel) {
      throw new Error(`No subscription found for key: ${key}`);
    }

    const startTime = performance.now();
    const response = await channel.send({
      type: 'broadcast',
      event,
      payload
    });
    const latency = performance.now() - startTime;
    this.recordLatency(latency);

    return response;
  }

  /**
   * Send presence update
   */
  async updatePresence(key: string, presence: any): Promise<RealtimeChannelSendResponse> {
    const channel = this.subscriptions.get(key);
    if (!channel) {
      throw new Error(`No subscription found for key: ${key}`);
    }

    return await channel.send({
      type: 'presence',
      event: 'sync',
      payload: presence
    });
  }

  /**
   * Handle real-time events
   */
  private handleRealtimeEvent<T>(
    key: string,
    payload: any,
    handler: SubscriptionHandler<T>,
    bufferMessages: boolean
  ): void {
    this.metrics.messagesReceived++;
    
    const state = this.connectionStates.get(key);
    
    // Buffer messages if connection is not stable
    if (bufferMessages && state !== 'connected') {
      const buffer = this.messageBuffer.get(key) || [];
      buffer.push({ payload, timestamp: Date.now() });
      this.messageBuffer.set(key, buffer.slice(-100)); // Keep last 100 messages
      return;
    }

    try {
      switch (payload.eventType) {
        case 'INSERT':
          if (handler.onInsert) {
            handler.onInsert(payload.new);
          }
          break;
        case 'UPDATE':
          if (handler.onUpdate) {
            handler.onUpdate({ old: payload.old, new: payload.new });
          }
          break;
        case 'DELETE':
          if (handler.onDelete) {
            handler.onDelete(payload.old);
          }
          break;
      }
    } catch (error) {
      console.error(`Error handling realtime event for ${key}:`, error);
      if (handler.onError) {
        handler.onError(error as Error);
      }
    }
  }

  /**
   * Handle connection status changes
   */
  private handleConnectionStatus(
    key: string,
    status: string,
    handler: SubscriptionHandler,
    reconnectConfig: any
  ): void {
    const previousState = this.connectionStates.get(key);
    this.connectionStates.set(key, status as any);

    switch (status) {
      case 'SUBSCRIBED':
        this.connectionStates.set(key, 'connected');
        this.metrics.connectionCount++;
        this.metrics.lastConnectionTime = new Date();
        this.reconnectAttempts.set(key, 0);
        
        // Process buffered messages
        this.processBufferedMessages(key, handler);
        
        if (handler.onConnect) {
          handler.onConnect();
        }
        break;

      case 'CHANNEL_ERROR':
      case 'TIMED_OUT':
        this.connectionStates.set(key, 'error');
        this.metrics.connectionCount = Math.max(0, this.metrics.connectionCount - 1);
        
        if (reconnectConfig.autoReconnect) {
          this.scheduleReconnect(key, reconnectConfig);
        }
        
        if (handler.onError) {
          handler.onError(new Error(`Connection ${status} for ${key}`));
        }
        break;

      case 'CLOSED':
        this.connectionStates.set(key, 'disconnected');
        this.metrics.connectionCount = Math.max(0, this.metrics.connectionCount - 1);
        
        if (previousState === 'connected' && handler.onDisconnect) {
          handler.onDisconnect();
        }
        break;
    }
  }

  /**
   * Schedule automatic reconnection
   */
  private scheduleReconnect(key: string, reconnectConfig: any): void {
    const attempts = this.reconnectAttempts.get(key) || 0;
    
    if (attempts >= reconnectConfig.maxReconnectAttempts) {
      console.error(`Max reconnect attempts reached for ${key}`);
      return;
    }

    const delay = reconnectConfig.reconnectDelay * Math.pow(2, attempts); // Exponential backoff
    
    const timer = setTimeout(async () => {
      this.reconnectAttempts.set(key, attempts + 1);
      this.metrics.reconnectAttempts++;
      
      try {
        await this.subscribe(
          key,
          reconnectConfig.config,
          reconnectConfig.handler,
          reconnectConfig.options
        );
      } catch (error) {
        console.error(`Reconnection failed for ${key}:`, error);
        this.scheduleReconnect(key, reconnectConfig);
      }
    }, delay);

    this.reconnectTimers.set(key, timer);
  }

  /**
   * Process buffered messages when connection is restored
   */
  private processBufferedMessages(key: string, handler: SubscriptionHandler): void {
    const buffer = this.messageBuffer.get(key);
    if (!buffer || buffer.length === 0) return;

    buffer.forEach(({ payload }) => {
      this.handleRealtimeEvent(key, payload, handler, false);
    });

    // Clear processed messages
    this.messageBuffer.set(key, []);
  }

  /**
   * Start connection heartbeat
   */
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      this.subscriptions.forEach((channel, key) => {
        const state = this.connectionStates.get(key);
        if (state === 'connected') {
          // Send ping to maintain connection
          channel.send({
            type: 'heartbeat',
            event: 'ping',
            payload: { timestamp: Date.now() }
          });
        }
      });
    }, 30000); // 30 seconds
  }

  /**
   * Stop connection heartbeat
   */
  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  /**
   * Record latency measurement
   */
  private recordLatency(latency: number): void {
    this.latencyMeasurements.push(latency);
    if (this.latencyMeasurements.length > 100) {
      this.latencyMeasurements.shift();
    }
  }

  /**
   * Calculate average latency
   */
  private calculateAverageLatency(): number {
    if (this.latencyMeasurements.length === 0) return 0;
    
    const sum = this.latencyMeasurements.reduce((acc, val) => acc + val, 0);
    return sum / this.latencyMeasurements.length;
  }
}

// Singleton instance for global access
let subscriptionManager: RealtimeSubscriptionManager | null = null;

export const getSubscriptionManager = (client?: SupabaseClient<Database>): RealtimeSubscriptionManager => {
  if (!subscriptionManager && client) {
    subscriptionManager = new RealtimeSubscriptionManager(client);
  }
  if (!subscriptionManager) {
    throw new Error('SubscriptionManager not initialized. Provide a Supabase client.');
  }
  return subscriptionManager;
};

export const initializeSubscriptionManager = (client: SupabaseClient<Database>): RealtimeSubscriptionManager => {
  subscriptionManager = new RealtimeSubscriptionManager(client);
  return subscriptionManager;
};