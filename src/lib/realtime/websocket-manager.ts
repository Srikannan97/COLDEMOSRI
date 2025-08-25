/**
 * WebSocket Management Layer
 * Handles WebSocket connections with error recovery and graceful degradation
 */

import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from '../../types/database';
import { RealtimeSubscriptionManager } from './subscription-manager';

export interface WebSocketConfig {
  reconnectInterval: number;
  maxReconnectAttempts: number;
  heartbeatInterval: number;
  connectionTimeout: number;
  enableFallback: boolean;
  fallbackPollingInterval: number;
}

export interface ConnectionState {
  status: 'connecting' | 'connected' | 'reconnecting' | 'disconnected' | 'error';
  lastConnected: Date | null;
  reconnectAttempts: number;
  latency: number;
  bandwidth: number;
}

export interface WebSocketMetrics {
  totalConnections: number;
  failedConnections: number;
  averageLatency: number;
  dataTransferred: number;
  uptime: number;
  lastReconnect: Date | null;
}

export class WebSocketManager {
  private client: SupabaseClient<Database>;
  private subscriptionManager: RealtimeSubscriptionManager;
  private config: WebSocketConfig;
  private connectionState: ConnectionState;
  private metrics: WebSocketMetrics;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private fallbackTimer: NodeJS.Timeout | null = null;
  private connectionStartTime: Date;
  private fallbackMode = false;
  private listeners = new Map<string, Set<(data: any) => void>>();
  private fallbackCache = new Map<string, any>();

  constructor(
    client: SupabaseClient<Database>,
    subscriptionManager: RealtimeSubscriptionManager,
    config: Partial<WebSocketConfig> = {}
  ) {
    this.client = client;
    this.subscriptionManager = subscriptionManager;
    this.config = {
      reconnectInterval: 5000,
      maxReconnectAttempts: 10,
      heartbeatInterval: 30000,
      connectionTimeout: 10000,
      enableFallback: true,
      fallbackPollingInterval: 5000,
      ...config
    };

    this.connectionState = {
      status: 'disconnected',
      lastConnected: null,
      reconnectAttempts: 0,
      latency: 0,
      bandwidth: 0
    };

    this.metrics = {
      totalConnections: 0,
      failedConnections: 0,
      averageLatency: 0,
      dataTransferred: 0,
      uptime: 0,
      lastReconnect: null
    };

    this.connectionStartTime = new Date();
    this.setupConnectionMonitoring();
  }

  /**
   * Initialize WebSocket connection
   */
  async connect(): Promise<void> {
    if (this.connectionState.status === 'connected') return;

    this.connectionState.status = 'connecting';
    this.connectionStartTime = new Date();

    try {
      // Monitor Supabase realtime connection
      const channel = this.client.channel('connection-monitor')
        .on('presence', { event: 'sync' }, () => {
          this.handleConnection();
        })
        .on('presence', { event: 'join' }, () => {
          this.handleConnection();
        })
        .on('presence', { event: 'leave' }, () => {
          this.handleDisconnection();
        })
        .subscribe((status) => {
          this.handleConnectionStatus(status);
        });

      // Set connection timeout
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => {
          reject(new Error('Connection timeout'));
        }, this.config.connectionTimeout);
      });

      await Promise.race([
        this.waitForConnection(),
        timeoutPromise
      ]);

    } catch (error) {
      console.error('WebSocket connection failed:', error);
      this.handleConnectionError(error as Error);
    }
  }

  /**
   * Disconnect WebSocket
   */
  async disconnect(): Promise<void> {
    this.connectionState.status = 'disconnected';
    
    // Clear all timers
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    
    if (this.fallbackTimer) {
      clearInterval(this.fallbackTimer);
      this.fallbackTimer = null;
    }

    // Disconnect from Supabase realtime
    await this.client.removeAllChannels();
    
    this.fallbackMode = false;
    this.notifyListeners('connection', { status: 'disconnected' });
  }

  /**
   * Subscribe to WebSocket events
   */
  subscribe(event: string, callback: (data: any) => void): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    
    this.listeners.get(event)!.add(callback);
    
    return () => {
      const eventListeners = this.listeners.get(event);
      if (eventListeners) {
        eventListeners.delete(callback);
        if (eventListeners.size === 0) {
          this.listeners.delete(event);
        }
      }
    };
  }

  /**
   * Send data through WebSocket
   */
  async send(channel: string, event: string, data: any): Promise<void> {
    if (this.fallbackMode) {
      await this.sendViaFallback(channel, event, data);
      return;
    }

    try {
      const startTime = performance.now();
      
      await this.subscriptionManager.broadcast(channel, event, data);
      
      const latency = performance.now() - startTime;
      this.updateLatencyMetrics(latency);
      this.updateBandwidthMetrics(JSON.stringify(data).length);
      
    } catch (error) {
      console.error('Failed to send data via WebSocket:', error);
      
      if (this.config.enableFallback) {
        await this.sendViaFallback(channel, event, data);
      } else {
        throw error;
      }
    }
  }

  /**
   * Get connection state
   */
  getConnectionState(): ConnectionState {
    return { ...this.connectionState };
  }

  /**
   * Get WebSocket metrics
   */
  getMetrics(): WebSocketMetrics {
    const currentTime = new Date();
    const uptime = currentTime.getTime() - this.connectionStartTime.getTime();
    
    return {
      ...this.metrics,
      uptime
    };
  }

  /**
   * Force reconnection
   */
  async forceReconnect(): Promise<void> {
    await this.disconnect();
    await this.connect();
  }

  /**
   * Enable fallback mode
   */
  enableFallbackMode(): void {
    if (!this.config.enableFallback) return;
    
    this.fallbackMode = true;
    this.startFallbackPolling();
    this.notifyListeners('fallback', { enabled: true });
  }

  /**
   * Disable fallback mode
   */
  disableFallbackMode(): void {
    this.fallbackMode = false;
    
    if (this.fallbackTimer) {
      clearInterval(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    
    this.notifyListeners('fallback', { enabled: false });
  }

  /**
   * Test connection quality
   */
  async testConnection(): Promise<{
    latency: number;
    bandwidth: number;
    quality: 'excellent' | 'good' | 'fair' | 'poor';
  }> {
    const startTime = performance.now();
    const testData = { timestamp: Date.now(), size: 'x'.repeat(1024) }; // 1KB test data
    
    try {
      await this.send('connection-test', 'ping', testData);
      
      const latency = performance.now() - startTime;
      const bandwidth = 1024 / (latency / 1000); // bytes per second
      
      let quality: 'excellent' | 'good' | 'fair' | 'poor' = 'excellent';
      
      if (latency > 1000 || bandwidth < 1024) {
        quality = 'poor';
      } else if (latency > 500 || bandwidth < 10240) {
        quality = 'fair';
      } else if (latency > 200 || bandwidth < 102400) {
        quality = 'good';
      }
      
      return { latency, bandwidth, quality };
      
    } catch (error) {
      return { latency: -1, bandwidth: 0, quality: 'poor' };
    }
  }

  /**
   * Handle connection established
   */
  private handleConnection(): void {
    this.connectionState.status = 'connected';
    this.connectionState.lastConnected = new Date();
    this.connectionState.reconnectAttempts = 0;
    this.metrics.totalConnections++;
    
    // Disable fallback mode if enabled
    if (this.fallbackMode) {
      this.disableFallbackMode();
    }
    
    // Start heartbeat
    this.startHeartbeat();
    
    this.notifyListeners('connection', { status: 'connected' });
  }

  /**
   * Handle connection lost
   */
  private handleDisconnection(): void {
    if (this.connectionState.status === 'connected') {
      this.connectionState.status = 'disconnected';
      this.notifyListeners('connection', { status: 'disconnected' });
      
      // Start reconnection process
      this.attemptReconnection();
    }
  }

  /**
   * Handle connection status changes
   */
  private handleConnectionStatus(status: string): void {
    switch (status) {
      case 'SUBSCRIBED':
        this.handleConnection();
        break;
      case 'CHANNEL_ERROR':
      case 'TIMED_OUT':
      case 'CLOSED':
        this.handleDisconnection();
        break;
    }
  }

  /**
   * Handle connection errors
   */
  private handleConnectionError(error: Error): void {
    this.connectionState.status = 'error';
    this.metrics.failedConnections++;
    
    this.notifyListeners('error', { error: error.message });
    
    // Enable fallback mode if available
    if (this.config.enableFallback) {
      this.enableFallbackMode();
    }
    
    // Attempt reconnection
    this.attemptReconnection();
  }

  /**
   * Attempt reconnection with exponential backoff
   */
  private attemptReconnection(): void {
    if (this.connectionState.reconnectAttempts >= this.config.maxReconnectAttempts) {
      this.connectionState.status = 'error';
      this.notifyListeners('error', { 
        error: 'Max reconnection attempts reached',
        attempts: this.connectionState.reconnectAttempts 
      });
      
      // Enable fallback mode as last resort
      if (this.config.enableFallback) {
        this.enableFallbackMode();
      }
      
      return;
    }
    
    this.connectionState.status = 'reconnecting';
    this.connectionState.reconnectAttempts++;
    this.metrics.lastReconnect = new Date();
    
    // Exponential backoff
    const delay = Math.min(
      this.config.reconnectInterval * Math.pow(2, this.connectionState.reconnectAttempts - 1),
      30000 // Max 30 seconds
    );
    
    this.reconnectTimer = setTimeout(async () => {
      try {
        await this.connect();
      } catch (error) {
        console.error('Reconnection attempt failed:', error);
        this.attemptReconnection();
      }
    }, delay);
    
    this.notifyListeners('reconnecting', { 
      attempt: this.connectionState.reconnectAttempts,
      delay 
    });
  }

  /**
   * Wait for connection to be established
   */
  private waitForConnection(): Promise<void> {
    return new Promise((resolve, reject) => {
      const checkConnection = () => {
        if (this.connectionState.status === 'connected') {
          resolve();
        } else if (this.connectionState.status === 'error') {
          reject(new Error('Connection failed'));
        } else {
          setTimeout(checkConnection, 100);
        }
      };
      
      checkConnection();
    });
  }

  /**
   * Start heartbeat to maintain connection
   */
  private startHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
    }
    
    this.heartbeatTimer = setInterval(async () => {
      if (this.connectionState.status === 'connected') {
        try {
          const startTime = performance.now();
          await this.send('heartbeat', 'ping', { timestamp: Date.now() });
          const latency = performance.now() - startTime;
          this.connectionState.latency = latency;
        } catch (error) {
          console.warn('Heartbeat failed:', error);
          this.handleDisconnection();
        }
      }
    }, this.config.heartbeatInterval);
  }

  /**
   * Start fallback polling
   */
  private startFallbackPolling(): void {
    if (this.fallbackTimer) return;
    
    this.fallbackTimer = setInterval(async () => {
      try {
        // Poll for updates via HTTP
        await this.pollForUpdates();
      } catch (error) {
        console.error('Fallback polling failed:', error);
      }
    }, this.config.fallbackPollingInterval);
  }

  /**
   * Send data via fallback mechanism (HTTP)
   */
  private async sendViaFallback(channel: string, event: string, data: any): Promise<void> {
    try {
      // Store in cache for polling clients
      const cacheKey = `${channel}:${event}`;
      this.fallbackCache.set(cacheKey, {
        data,
        timestamp: Date.now()
      });
      
      // Send via HTTP API
      const { error } = await this.client
        .from('realtime_fallback')
        .insert({
          channel,
          event,
          data,
          timestamp: new Date().toISOString()
        });
      
      if (error) {
        throw error;
      }
      
    } catch (error) {
      console.error('Fallback send failed:', error);
      throw error;
    }
  }

  /**
   * Poll for updates in fallback mode
   */
  private async pollForUpdates(): Promise<void> {
    try {
      const { data, error } = await this.client
        .from('realtime_fallback')
        .select('*')
        .gte('timestamp', new Date(Date.now() - this.config.fallbackPollingInterval).toISOString())
        .order('timestamp', { ascending: true });
      
      if (error) {
        throw error;
      }
      
      // Process polled data
      data?.forEach((item) => {
        this.notifyListeners(`${item.channel}:${item.event}`, item.data);
      });
      
    } catch (error) {
      console.error('Polling failed:', error);
    }
  }

  /**
   * Setup connection monitoring
   */
  private setupConnectionMonitoring(): void {
    // Monitor network connectivity
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        if (this.connectionState.status !== 'connected') {
          this.connect();
        }
      });
      
      window.addEventListener('offline', () => {
        this.handleDisconnection();
        if (this.config.enableFallback) {
          this.enableFallbackMode();
        }
      });
    }
  }

  /**
   * Update latency metrics
   */
  private updateLatencyMetrics(latency: number): void {
    this.connectionState.latency = latency;
    
    // Update rolling average
    const alpha = 0.1; // Smoothing factor
    this.metrics.averageLatency = this.metrics.averageLatency === 0 
      ? latency 
      : (alpha * latency) + ((1 - alpha) * this.metrics.averageLatency);
  }

  /**
   * Update bandwidth metrics
   */
  private updateBandwidthMetrics(bytes: number): void {
    this.metrics.dataTransferred += bytes;
    
    // Calculate bandwidth (bytes per second)
    const elapsedSeconds = (Date.now() - this.connectionStartTime.getTime()) / 1000;
    this.connectionState.bandwidth = this.metrics.dataTransferred / elapsedSeconds;
  }

  /**
   * Notify event listeners
   */
  private notifyListeners(event: string, data: any): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in WebSocket listener for ${event}:`, error);
        }
      });
    }
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.disconnect();
    this.listeners.clear();
    this.fallbackCache.clear();
  }
}

// Singleton instance
let webSocketManager: WebSocketManager | null = null;

export const getWebSocketManager = (
  client?: SupabaseClient<Database>,
  subscriptionManager?: RealtimeSubscriptionManager,
  config?: Partial<WebSocketConfig>
): WebSocketManager => {
  if (!webSocketManager && client && subscriptionManager) {
    webSocketManager = new WebSocketManager(client, subscriptionManager, config);
  }
  if (!webSocketManager) {
    throw new Error('WebSocketManager not initialized. Provide required dependencies.');
  }
  return webSocketManager;
};

export const initializeWebSocketManager = (
  client: SupabaseClient<Database>,
  subscriptionManager: RealtimeSubscriptionManager,
  config?: Partial<WebSocketConfig>
): WebSocketManager => {
  webSocketManager = new WebSocketManager(client, subscriptionManager, config);
  return webSocketManager;
};