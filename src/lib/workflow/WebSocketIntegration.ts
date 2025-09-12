import { supabase } from '../supabase';
import { logger } from '../logger';
import type { RealtimeStatusUpdate } from '../../types/workflow';

export class WebSocketIntegration {
  private static instance: WebSocketIntegration;
  private channels: Map<string, any> = new Map();
  private subscribers: Map<string, Function[]> = new Map();
  private isConnected: boolean = false;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 1000;

  private constructor() {
    this.setupGlobalErrorHandler();
  }

  public static getInstance(): WebSocketIntegration {
    if (!WebSocketIntegration.instance) {
      WebSocketIntegration.instance = new WebSocketIntegration();
    }
    return WebSocketIntegration.instance;
  }

  /**
   * Subscribe to real-time updates for a specific user
   */
  public subscribeToUserUpdates(
    userId: string, 
    onUpdate: (update: RealtimeStatusUpdate) => void,
    eventTypes?: string[]
  ): () => void {
    const channelName = `user_${userId}`;
    
    // Add subscriber
    if (!this.subscribers.has(channelName)) {
      this.subscribers.set(channelName, []);
    }
    this.subscribers.get(channelName)!.push(onUpdate);

    // Create or get existing channel
    if (!this.channels.has(channelName)) {
      this.createUserChannel(userId, eventTypes);
    }

    // Return unsubscribe function
    return () => {
      const subs = this.subscribers.get(channelName);
      if (subs) {
        const index = subs.indexOf(onUpdate);
        if (index > -1) {
          subs.splice(index, 1);
        }
        
        // If no more subscribers, remove channel
        if (subs.length === 0) {
          this.removeChannel(channelName);
        }
      }
    };
  }

  /**
   * Subscribe to analysis progress updates
   */
  public subscribeToAnalysisUpdates(
    userId: string,
    onProgress: (data: any) => void,
    onComplete: (data: any) => void,
    onError: (error: any) => void
  ): () => void {
    return this.subscribeToUserUpdates(userId, (update) => {
      switch (update.event_type) {
        case 'analysis_progress':
          onProgress(update.payload);
          break;
        case 'analysis_completed':
          onComplete(update.payload);
          break;
        case 'analysis_started':
          logger.info('websocket', 'Analysis started', update.payload);
          break;
        default:
          if (update.payload.error) {
            onError(update.payload);
          }
          break;
      }
    }, ['analysis_started', 'analysis_progress', 'analysis_completed']);
  }

  /**
   * Subscribe to partner compatibility updates
   */
  public subscribeToPartnerUpdates(
    userId: string,
    onPartnerRequest: (data: any) => void,
    onCompatibilityReady: (data: any) => void
  ): () => void {
    return this.subscribeToUserUpdates(userId, (update) => {
      switch (update.event_type) {
        case 'partner_request':
          onPartnerRequest(update.payload);
          break;
        case 'compatibility_ready':
          onCompatibilityReady(update.payload);
          break;
      }
    }, ['partner_request', 'compatibility_ready']);
  }

  /**
   * Send real-time update to a user
   */
  public async sendUserUpdate(
    userId: string,
    eventType: string,
    payload: any
  ): Promise<void> {
    try {
      const channelName = `user_${userId}`;
      const channel = this.channels.get(channelName);
      
      if (channel) {
        await channel.send({
          type: 'broadcast',
          event: eventType,
          payload: {
            user_id: userId,
            timestamp: new Date().toISOString(),
            ...payload
          }
        });
      }

      // Store in database for persistence
      await supabase
        .from('realtime_status_updates')
        .insert({
          user_id: userId,
          event_type: eventType,
          payload: payload,
          timestamp: new Date().toISOString()
        });

      logger.info('websocket', `Sent update to user ${userId}`, { eventType, payload });
    } catch (error: any) {
      logger.error('websocket', `Failed to send update to user ${userId}`, error);
      throw error;
    }
  }

  /**
   * Broadcast to multiple users
   */
  public async broadcastToUsers(
    userIds: string[],
    eventType: string,
    payload: any
  ): Promise<void> {
    const promises = userIds.map(userId => 
      this.sendUserUpdate(userId, eventType, payload)
    );
    
    await Promise.allSettled(promises);
  }

  /**
   * Get connection status
   */
  public getConnectionStatus(): {
    isConnected: boolean;
    activeChannels: number;
    reconnectAttempts: number;
  } {
    return {
      isConnected: this.isConnected,
      activeChannels: this.channels.size,
      reconnectAttempts: this.reconnectAttempts
    };
  }

  /**
   * Force reconnect all channels
   */
  public async reconnectAll(): Promise<void> {
    logger.info('websocket', 'Reconnecting all channels');
    
    const channelNames = Array.from(this.channels.keys());
    
    // Remove all existing channels
    for (const channelName of channelNames) {
      await this.removeChannel(channelName);
    }
    
    // Recreate channels
    for (const channelName of channelNames) {
      if (channelName.startsWith('user_')) {
        const userId = channelName.replace('user_', '');
        this.createUserChannel(userId);
      }
    }
    
    this.reconnectAttempts = 0;
  }

  /**
   * Get unprocessed updates for a user (fallback for missed real-time updates)
   */
  public async getUnprocessedUpdates(userId: string, since?: string): Promise<RealtimeStatusUpdate[]> {
    try {
      let query = supabase
        .from('realtime_status_updates')
        .select('*')
        .eq('user_id', userId)
        .eq('processed', false)
        .order('timestamp', { ascending: true });

      if (since) {
        query = query.gt('timestamp', since);
      }

      const { data, error } = await query;

      if (error) throw error;

      return data || [];
    } catch (error: any) {
      logger.error('websocket', `Failed to get unprocessed updates for user ${userId}`, error);
      throw error;
    }
  }

  /**
   * Mark updates as processed
   */
  public async markUpdatesAsProcessed(updateIds: string[]): Promise<void> {
    try {
      await supabase
        .from('realtime_status_updates')
        .update({ processed: true })
        .in('id', updateIds);

    } catch (error: any) {
      logger.error('websocket', 'Failed to mark updates as processed', error);
    }
  }

  private createUserChannel(userId: string, eventTypes?: string[]): void {
    const channelName = `user_${userId}`;
    
    try {
      const channel = supabase.channel(channelName);
      
      // Set up event listeners
      const events = eventTypes || [
        'analysis_started',
        'analysis_progress', 
        'analysis_completed',
        'partner_request',
        'compatibility_ready'
      ];
      
      events.forEach(eventType => {
        channel.on('broadcast', { event: eventType }, (payload) => {
          this.handleChannelMessage(channelName, eventType, payload);
        });
      });

      // Set up connection status listeners
      channel.on('presence', { event: 'sync' }, () => {
        this.isConnected = true;
        this.reconnectAttempts = 0;
        logger.info('websocket', `Channel ${channelName} connected`);
      });

      channel.on('presence', { event: 'leave' }, () => {
        this.isConnected = false;
        logger.warn('websocket', `Channel ${channelName} disconnected`);
        this.handleReconnect(channelName, userId, eventTypes);
      });

      // Subscribe to the channel
      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          logger.info('websocket', `Successfully subscribed to ${channelName}`);
          this.isConnected = true;
        } else if (status === 'CHANNEL_ERROR') {
          logger.error('websocket', `Channel error for ${channelName}`);
          this.handleReconnect(channelName, userId, eventTypes);
        }
      });

      this.channels.set(channelName, channel);

    } catch (error: any) {
      logger.error('websocket', `Failed to create channel ${channelName}`, error);
      this.handleReconnect(channelName, userId, eventTypes);
    }
  }

  private handleChannelMessage(channelName: string, eventType: string, payload: any): void {
    const subscribers = this.subscribers.get(channelName);
    if (subscribers) {
      const update: RealtimeStatusUpdate = {
        id: payload.id || `${Date.now()}-${Math.random()}`,
        user_id: payload.user_id,
        event_type: eventType,
        payload: payload,
        timestamp: payload.timestamp || new Date().toISOString()
      };

      subscribers.forEach(callback => {
        try {
          callback(update);
        } catch (error) {
          logger.error('websocket', 'Error in subscriber callback', error);
        }
      });
    }
  }

  private async removeChannel(channelName: string): Promise<void> {
    const channel = this.channels.get(channelName);
    if (channel) {
      await channel.unsubscribe();
      this.channels.delete(channelName);
      this.subscribers.delete(channelName);
      logger.info('websocket', `Removed channel ${channelName}`);
    }
  }

  private handleReconnect(channelName: string, userId: string, eventTypes?: string[]): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts);
      this.reconnectAttempts++;
      
      logger.info('websocket', `Attempting to reconnect ${channelName} in ${delay}ms (attempt ${this.reconnectAttempts})`);
      
      setTimeout(() => {
        this.removeChannel(channelName);
        this.createUserChannel(userId, eventTypes);
      }, delay);
    } else {
      logger.error('websocket', `Max reconnection attempts reached for ${channelName}`);
    }
  }

  private setupGlobalErrorHandler(): void {
    // Handle global WebSocket errors
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        logger.info('websocket', 'Network connection restored, reconnecting...');
        this.reconnectAll();
      });

      window.addEventListener('offline', () => {
        logger.warn('websocket', 'Network connection lost');
        this.isConnected = false;
      });
    }
  }

  /**
   * Cleanup all connections
   */
  public async cleanup(): Promise<void> {
    logger.info('websocket', 'Cleaning up WebSocket connections');
    
    const channelNames = Array.from(this.channels.keys());
    for (const channelName of channelNames) {
      await this.removeChannel(channelName);
    }
    
    this.isConnected = false;
    this.reconnectAttempts = 0;
  }
}

export const websocketIntegration = WebSocketIntegration.getInstance();

// React Hook for easy integration
export function useWebSocketIntegration() {
  return {
    subscribeToUserUpdates: websocketIntegration.subscribeToUserUpdates.bind(websocketIntegration),
    subscribeToAnalysisUpdates: websocketIntegration.subscribeToAnalysisUpdates.bind(websocketIntegration),
    subscribeToPartnerUpdates: websocketIntegration.subscribeToPartnerUpdates.bind(websocketIntegration),
    sendUserUpdate: websocketIntegration.sendUserUpdate.bind(websocketIntegration),
    getConnectionStatus: websocketIntegration.getConnectionStatus.bind(websocketIntegration),
    reconnectAll: websocketIntegration.reconnectAll.bind(websocketIntegration)
  };
}