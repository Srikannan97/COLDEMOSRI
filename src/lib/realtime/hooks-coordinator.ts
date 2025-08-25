/**
 * Real-time Hooks Coordination System
 * Coordinates real-time data flow between all dashboard components using hooks
 */

import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from '../../types/database';
import { RealtimeSubscriptionManager } from './subscription-manager';
import { WebSocketManager } from './websocket-manager';
import { DataAggregationService } from '../analytics/data-aggregation';
import { EventTracker } from '../tracking/event-tracker';
import { PerformanceMonitor } from '../monitoring/performance-monitor';

export interface HookConfig {
  autoStart: boolean;
  syncInterval: number;
  enableCaching: boolean;
  maxRetries: number;
  debounceMs: number;
}

export interface HookState {
  isActive: boolean;
  lastSync: Date | null;
  syncCount: number;
  errorCount: number;
  performance: {
    averageLatency: number;
    totalOperations: number;
    failedOperations: number;
  };
}

export interface DataFlow {
  source: string;
  target: string;
  data: any;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface SyncResult {
  success: boolean;
  timestamp: Date;
  dataFlows: DataFlow[];
  errors: Error[];
  metrics: {
    latency: number;
    dataSize: number;
    operationsCount: number;
  };
}

export class HooksCoordinator {
  private client: SupabaseClient<Database>;
  private subscriptionManager: RealtimeSubscriptionManager;
  private webSocketManager: WebSocketManager;
  private dataAggregationService: DataAggregationService;
  private eventTracker: EventTracker;
  private performanceMonitor: PerformanceMonitor;
  
  private config: HookConfig;
  private state: HookState;
  private syncTimer: NodeJS.Timeout | null = null;
  private dataFlows: DataFlow[] = [];
  private subscribers = new Map<string, Set<(data: any) => void>>();
  private cache = new Map<string, { data: any; timestamp: Date; ttl: number }>();
  private pendingOperations = new Map<string, Promise<any>>();

  constructor(
    client: SupabaseClient<Database>,
    dependencies: {
      subscriptionManager: RealtimeSubscriptionManager;
      webSocketManager: WebSocketManager;
      dataAggregationService: DataAggregationService;
      eventTracker: EventTracker;
      performanceMonitor: PerformanceMonitor;
    },
    config: Partial<HookConfig> = {}
  ) {
    this.client = client;
    this.subscriptionManager = dependencies.subscriptionManager;
    this.webSocketManager = dependencies.webSocketManager;
    this.dataAggregationService = dependencies.dataAggregationService;
    this.eventTracker = dependencies.eventTracker;
    this.performanceMonitor = dependencies.performanceMonitor;

    this.config = {
      autoStart: true,
      syncInterval: 1000, // 1 second
      enableCaching: true,
      maxRetries: 3,
      debounceMs: 100,
      ...config
    };

    this.state = {
      isActive: false,
      lastSync: null,
      syncCount: 0,
      errorCount: 0,
      performance: {
        averageLatency: 0,
        totalOperations: 0,
        failedOperations: 0
      }
    };

    if (this.config.autoStart) {
      this.start();
    }
  }

  /**
   * Start the hooks coordination system
   */
  async start(): Promise<void> {
    if (this.state.isActive) return;

    this.state.isActive = true;
    
    // Setup real-time subscriptions for coordination
    await this.setupRealtimeSubscriptions();
    
    // Setup WebSocket event handlers
    this.setupWebSocketHandlers();
    
    // Setup data aggregation hooks
    this.setupDataAggregationHooks();
    
    // Setup event tracking hooks
    this.setupEventTrackingHooks();
    
    // Setup performance monitoring hooks
    this.setupPerformanceMonitoringHooks();
    
    // Start synchronization loop
    this.startSyncLoop();

    await this.performanceMonitor.trackUserTiming('hooks_coordinator_start', performance.now());
  }

  /**
   * Stop the hooks coordination system
   */
  async stop(): Promise<void> {
    if (!this.state.isActive) return;

    this.state.isActive = false;
    
    // Clear sync timer
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
    
    // Cleanup subscriptions
    await this.cleanupSubscriptions();
    
    await this.performanceMonitor.trackUserTiming('hooks_coordinator_stop', performance.now());
  }

  /**
   * Subscribe to coordinated data updates
   */
  subscribe(dataType: string, callback: (data: any) => void): () => void {
    if (!this.subscribers.has(dataType)) {
      this.subscribers.set(dataType, new Set());
    }
    
    this.subscribers.get(dataType)!.add(callback);
    
    // Return unsubscribe function
    return () => {
      const subs = this.subscribers.get(dataType);
      if (subs) {
        subs.delete(callback);
        if (subs.size === 0) {
          this.subscribers.delete(dataType);
        }
      }
    };
  }

  /**
   * Manually trigger data synchronization
   */
  async sync(): Promise<SyncResult> {
    const startTime = performance.now();
    const dataFlows: DataFlow[] = [];
    const errors: Error[] = [];

    try {
      // Sync user analytics
      const userAnalytics = await this.syncUserAnalytics();
      if (userAnalytics) {
        dataFlows.push({
          source: 'database',
          target: 'user_analytics',
          data: userAnalytics,
          timestamp: new Date()
        });
      }

      // Sync matchmaking analytics
      const matchmakingAnalytics = await this.syncMatchmakingAnalytics();
      if (matchmakingAnalytics) {
        dataFlows.push({
          source: 'database',
          target: 'matchmaking_analytics',
          data: matchmakingAnalytics,
          timestamp: new Date()
        });
      }

      // Sync coaching analytics
      const coachingAnalytics = await this.syncCoachingAnalytics();
      if (coachingAnalytics) {
        dataFlows.push({
          source: 'database',
          target: 'coaching_analytics',
          data: coachingAnalytics,
          timestamp: new Date()
        });
      }

      // Sync performance metrics
      const performanceMetrics = await this.syncPerformanceMetrics();
      if (performanceMetrics) {
        dataFlows.push({
          source: 'performance_monitor',
          target: 'performance_metrics',
          data: performanceMetrics,
          timestamp: new Date()
        });
      }

      // Sync real-time events
      const realtimeEvents = await this.syncRealtimeEvents();
      if (realtimeEvents) {
        dataFlows.push({
          source: 'event_tracker',
          target: 'realtime_events',
          data: realtimeEvents,
          timestamp: new Date()
        });
      }

      // Update state
      this.state.lastSync = new Date();
      this.state.syncCount++;
      this.dataFlows.push(...dataFlows);

      const latency = performance.now() - startTime;
      this.updatePerformanceMetrics(latency, dataFlows.length, 0);

      return {
        success: true,
        timestamp: new Date(),
        dataFlows,
        errors,
        metrics: {
          latency,
          dataSize: this.calculateDataSize(dataFlows),
          operationsCount: dataFlows.length
        }
      };

    } catch (error) {
      this.state.errorCount++;
      errors.push(error as Error);
      
      const latency = performance.now() - startTime;
      this.updatePerformanceMetrics(latency, dataFlows.length, 1);

      return {
        success: false,
        timestamp: new Date(),
        dataFlows,
        errors,
        metrics: {
          latency,
          dataSize: 0,
          operationsCount: 0
        }
      };
    }
  }

  /**
   * Get current coordination state
   */
  getState(): HookState {
    return { ...this.state };
  }

  /**
   * Get recent data flows
   */
  getDataFlows(limit = 50): DataFlow[] {
    return this.dataFlows.slice(-limit);
  }

  /**
   * Cache data with TTL
   */
  setCache(key: string, data: any, ttlMs = 60000): void {
    if (!this.config.enableCaching) return;
    
    this.cache.set(key, {
      data,
      timestamp: new Date(),
      ttl: ttlMs
    });
  }

  /**
   * Get cached data
   */
  getCache(key: string): any | null {
    if (!this.config.enableCaching) return null;
    
    const cached = this.cache.get(key);
    if (!cached) return null;
    
    const now = Date.now();
    const age = now - cached.timestamp.getTime();
    
    if (age > cached.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return cached.data;
  }

  /**
   * Setup real-time subscriptions for coordination
   */
  private async setupRealtimeSubscriptions(): Promise<void> {
    // Subscribe to user profile updates
    await this.subscriptionManager.subscribe(
      'user_profiles_coordination',
      {
        table: 'user_profiles',
        event: '*'
      },
      {
        onInsert: (payload) => this.handleUserProfileUpdate('insert', payload),
        onUpdate: (payload) => this.handleUserProfileUpdate('update', payload.new),
        onDelete: (payload) => this.handleUserProfileUpdate('delete', payload)
      }
    );

    // Subscribe to relationship updates
    await this.subscriptionManager.subscribe(
      'relationships_coordination',
      {
        table: 'relationships',
        event: '*'
      },
      {
        onInsert: (payload) => this.handleRelationshipUpdate('insert', payload),
        onUpdate: (payload) => this.handleRelationshipUpdate('update', payload.new),
        onDelete: (payload) => this.handleRelationshipUpdate('delete', payload)
      }
    );

    // Subscribe to coaching session updates
    await this.subscriptionManager.subscribe(
      'coaching_sessions_coordination',
      {
        table: 'coaching_sessions',
        event: '*'
      },
      {
        onInsert: (payload) => this.handleCoachingSessionUpdate('insert', payload),
        onUpdate: (payload) => this.handleCoachingSessionUpdate('update', payload.new),
        onDelete: (payload) => this.handleCoachingSessionUpdate('delete', payload)
      }
    );

    // Subscribe to performance metrics updates
    await this.subscriptionManager.subscribe(
      'performance_metrics_coordination',
      {
        table: 'performance_metrics',
        event: 'INSERT'
      },
      {
        onInsert: (payload) => this.handlePerformanceMetricUpdate(payload)
      }
    );
  }

  /**
   * Setup WebSocket event handlers
   */
  private setupWebSocketHandlers(): void {
    this.webSocketManager.subscribe('connection', (data) => {
      this.notifySubscribers('connection_status', data);
      
      if (data.status === 'connected') {
        // Trigger a sync when connection is restored
        this.sync();
      }
    });

    this.webSocketManager.subscribe('error', (data) => {
      this.notifySubscribers('connection_error', data);
      this.state.errorCount++;
    });

    this.webSocketManager.subscribe('fallback', (data) => {
      this.notifySubscribers('fallback_mode', data);
    });
  }

  /**
   * Setup data aggregation hooks
   */
  private setupDataAggregationHooks(): void {
    // Subscribe to metric updates from data aggregation service
    this.dataAggregationService.subscribeToMetric('active_users_24h', (metric) => {
      this.setCache('active_users_24h', metric);
      this.notifySubscribers('user_metrics', { activeUsers: metric });
    });

    this.dataAggregationService.subscribeToMetric('new_registrations_24h', (metric) => {
      this.setCache('new_registrations_24h', metric);
      this.notifySubscribers('user_metrics', { newRegistrations: metric });
    });

    this.dataAggregationService.subscribeToMetric('successful_matches_24h', (metric) => {
      this.setCache('successful_matches_24h', metric);
      this.notifySubscribers('matchmaking_metrics', { successfulMatches: metric });
    });
  }

  /**
   * Setup event tracking hooks
   */
  private setupEventTrackingHooks(): void {
    // Subscribe to milestone completions
    this.eventTracker.subscribeToEvents('milestone_completed', (event) => {
      this.notifySubscribers('milestone_completed', event);
      
      // Update user engagement metrics
      this.triggerUserEngagementUpdate(event.userId);
    });

    // Subscribe to high engagement events
    this.eventTracker.subscribeToEvents('high_engagement_detected', (event) => {
      this.notifySubscribers('high_engagement', event);
    });

    // Subscribe to error events
    this.eventTracker.subscribeToEvents('error_occurred', (event) => {
      this.notifySubscribers('user_error', event);
      this.state.errorCount++;
    });
  }

  /**
   * Setup performance monitoring hooks
   */
  private setupPerformanceMonitoringHooks(): void {
    // Subscribe to performance alerts
    this.performanceMonitor.subscribeToAlerts('all', (alert) => {
      this.notifySubscribers('performance_alert', alert);
      
      if (alert.severity === 'critical') {
        // Trigger immediate dashboard update for critical alerts
        this.sync();
      }
    });
  }

  /**
   * Start synchronization loop
   */
  private startSyncLoop(): void {
    this.syncTimer = setInterval(async () => {
      if (this.state.isActive) {
        try {
          await this.sync();
        } catch (error) {
          console.error('Sync loop error:', error);
          this.state.errorCount++;
        }
      }
    }, this.config.syncInterval);
  }

  /**
   * Handle user profile updates
   */
  private handleUserProfileUpdate(operation: string, payload: any): void {
    this.notifySubscribers('user_profile_update', { operation, data: payload });
    
    // Invalidate related cache entries
    this.cache.delete('user_analytics');
    this.cache.delete('active_users_24h');
  }

  /**
   * Handle relationship updates
   */
  private handleRelationshipUpdate(operation: string, payload: any): void {
    this.notifySubscribers('relationship_update', { operation, data: payload });
    
    // Invalidate related cache entries
    this.cache.delete('matchmaking_analytics');
    this.cache.delete('successful_matches_24h');
  }

  /**
   * Handle coaching session updates
   */
  private handleCoachingSessionUpdate(operation: string, payload: any): void {
    this.notifySubscribers('coaching_session_update', { operation, data: payload });
    
    // Invalidate related cache entries
    this.cache.delete('coaching_analytics');
  }

  /**
   * Handle performance metric updates
   */
  private handlePerformanceMetricUpdate(payload: any): void {
    this.notifySubscribers('performance_metric_update', payload);
    
    // Update performance metrics cache
    const cacheKey = `performance_${payload.metric_name}`;
    this.setCache(cacheKey, payload, 30000); // 30 seconds TTL
  }

  /**
   * Sync user analytics data
   */
  private async syncUserAnalytics(): Promise<any> {
    const cacheKey = 'user_analytics';
    const cached = this.getCache(cacheKey);
    
    if (cached) return null;

    try {
      const analytics = await this.dataAggregationService.getDashboardAnalytics();
      this.setCache(cacheKey, analytics, 60000); // 1 minute TTL
      
      this.notifySubscribers('user_analytics_updated', analytics);
      return analytics;
    } catch (error) {
      console.error('Error syncing user analytics:', error);
      throw error;
    }
  }

  /**
   * Sync matchmaking analytics data
   */
  private async syncMatchmakingAnalytics(): Promise<any> {
    const cacheKey = 'matchmaking_analytics';
    const cached = this.getCache(cacheKey);
    
    if (cached) return null;

    try {
      // Get matchmaking metrics
      const metrics = await this.dataAggregationService.getMetrics([
        'successful_matches_24h',
        'new_registrations_24h'
      ]);
      
      const analytics = {
        successfulMatches: metrics.get('successful_matches_24h'),
        newRegistrations: metrics.get('new_registrations_24h'),
        timestamp: new Date()
      };
      
      this.setCache(cacheKey, analytics, 60000);
      this.notifySubscribers('matchmaking_analytics_updated', analytics);
      
      return analytics;
    } catch (error) {
      console.error('Error syncing matchmaking analytics:', error);
      throw error;
    }
  }

  /**
   * Sync coaching analytics data
   */
  private async syncCoachingAnalytics(): Promise<any> {
    const cacheKey = 'coaching_analytics';
    const cached = this.getCache(cacheKey);
    
    if (cached) return null;

    try {
      const analytics = await this.dataAggregationService.getCoachingAnalytics();
      this.setCache(cacheKey, analytics, 60000);
      
      this.notifySubscribers('coaching_analytics_updated', analytics);
      return analytics;
    } catch (error) {
      console.error('Error syncing coaching analytics:', error);
      throw error;
    }
  }

  /**
   * Sync performance metrics
   */
  private async syncPerformanceMetrics(): Promise<any> {
    const cacheKey = 'performance_metrics';
    const cached = this.getCache(cacheKey);
    
    if (cached) return null;

    try {
      const status = await this.performanceMonitor.getPerformanceStatus();
      this.setCache(cacheKey, status, 30000); // 30 seconds TTL
      
      this.notifySubscribers('performance_status_updated', status);
      return status;
    } catch (error) {
      console.error('Error syncing performance metrics:', error);
      throw error;
    }
  }

  /**
   * Sync real-time events
   */
  private async syncRealtimeEvents(): Promise<any> {
    const cacheKey = 'realtime_events';
    const cached = this.getCache(cacheKey);
    
    if (cached) return null;

    try {
      const insights = await this.eventTracker.getAnalyticsInsights('1h');
      this.setCache(cacheKey, insights, 300000); // 5 minutes TTL
      
      this.notifySubscribers('realtime_events_updated', insights);
      return insights;
    } catch (error) {
      console.error('Error syncing realtime events:', error);
      throw error;
    }
  }

  /**
   * Trigger user engagement update
   */
  private async triggerUserEngagementUpdate(userId: string): Promise<void> {
    try {
      const progress = await this.eventTracker.getUserProgress(userId);
      this.notifySubscribers('user_engagement_updated', { userId, progress });
    } catch (error) {
      console.error('Error updating user engagement:', error);
    }
  }

  /**
   * Notify subscribers
   */
  private notifySubscribers(dataType: string, data: any): void {
    const subscribers = this.subscribers.get(dataType);
    if (subscribers) {
      subscribers.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in hooks coordinator subscriber for ${dataType}:`, error);
        }
      });
    }
  }

  /**
   * Update performance metrics
   */
  private updatePerformanceMetrics(latency: number, operations: number, errors: number): void {
    this.state.performance.totalOperations += operations;
    this.state.performance.failedOperations += errors;
    
    // Update rolling average latency
    const alpha = 0.1;
    this.state.performance.averageLatency = this.state.performance.averageLatency === 0
      ? latency
      : (alpha * latency) + ((1 - alpha) * this.state.performance.averageLatency);
  }

  /**
   * Calculate data size for metrics
   */
  private calculateDataSize(dataFlows: DataFlow[]): number {
    return dataFlows.reduce((total, flow) => {
      return total + JSON.stringify(flow.data).length;
    }, 0);
  }

  /**
   * Cleanup subscriptions
   */
  private async cleanupSubscriptions(): Promise<void> {
    await this.subscriptionManager.unsubscribeAll();
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.stop();
    this.subscribers.clear();
    this.cache.clear();
    this.dataFlows = [];
    this.pendingOperations.clear();
  }
}

// Singleton instance
let hooksCoordinator: HooksCoordinator | null = null;

export const getHooksCoordinator = (
  client?: SupabaseClient<Database>,
  dependencies?: {
    subscriptionManager: RealtimeSubscriptionManager;
    webSocketManager: WebSocketManager;
    dataAggregationService: DataAggregationService;
    eventTracker: EventTracker;
    performanceMonitor: PerformanceMonitor;
  },
  config?: Partial<HookConfig>
): HooksCoordinator => {
  if (!hooksCoordinator && client && dependencies) {
    hooksCoordinator = new HooksCoordinator(client, dependencies, config);
  }
  if (!hooksCoordinator) {
    throw new Error('HooksCoordinator not initialized. Provide required dependencies.');
  }
  return hooksCoordinator;
};

export const initializeHooksCoordinator = (
  client: SupabaseClient<Database>,
  dependencies: {
    subscriptionManager: RealtimeSubscriptionManager;
    webSocketManager: WebSocketManager;
    dataAggregationService: DataAggregationService;
    eventTracker: EventTracker;
    performanceMonitor: PerformanceMonitor;
  },
  config?: Partial<HookConfig>
): HooksCoordinator => {
  hooksCoordinator = new HooksCoordinator(client, dependencies, config);
  return hooksCoordinator;
};