/**
 * Real-time Data Pipeline and Subscription System
 * Main entry point for all real-time functionality
 */

import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from '../../types/database';
import { 
  RealtimeSubscriptionManager, 
  getSubscriptionManager, 
  initializeSubscriptionManager 
} from './subscription-manager';
import { 
  WebSocketManager, 
  getWebSocketManager, 
  initializeWebSocketManager 
} from './websocket-manager';
import { 
  HooksCoordinator, 
  getHooksCoordinator, 
  initializeHooksCoordinator 
} from './hooks-coordinator';
import { 
  DataAggregationService 
} from '../analytics/data-aggregation';
import { 
  EventTracker, 
  getEventTracker, 
  initializeEventTracker 
} from '../tracking/event-tracker';
import { 
  PerformanceMonitor, 
  getPerformanceMonitor, 
  initializePerformanceMonitor 
} from '../monitoring/performance-monitor';

export interface RealtimeConfig {
  subscriptionManager?: {
    autoReconnect?: boolean;
    reconnectDelay?: number;
    maxReconnectAttempts?: number;
    heartbeatInterval?: number;
  };
  webSocketManager?: {
    reconnectInterval?: number;
    maxReconnectAttempts?: number;
    heartbeatInterval?: number;
    connectionTimeout?: number;
    enableFallback?: boolean;
    fallbackPollingInterval?: number;
  };
  hooksCoordinator?: {
    autoStart?: boolean;
    syncInterval?: number;
    enableCaching?: boolean;
    maxRetries?: number;
    debounceMs?: number;
  };
}

export interface RealtimeSystem {
  subscriptionManager: RealtimeSubscriptionManager;
  webSocketManager: WebSocketManager;
  hooksCoordinator: HooksCoordinator;
  dataAggregationService: DataAggregationService;
  eventTracker: EventTracker;
  performanceMonitor: PerformanceMonitor;
}

/**
 * Initialize the complete real-time data pipeline system
 */
export async function initializeRealtimeSystem(
  client: SupabaseClient<Database>,
  config: RealtimeConfig = {}
): Promise<RealtimeSystem> {
  try {
    // Initialize core services
    const subscriptionManager = initializeSubscriptionManager(client);
    const dataAggregationService = new DataAggregationService(client);
    const eventTracker = initializeEventTracker(client);
    const performanceMonitor = initializePerformanceMonitor(client);
    
    // Initialize WebSocket manager
    const webSocketManager = initializeWebSocketManager(
      client,
      subscriptionManager,
      config.webSocketManager
    );
    
    // Initialize hooks coordinator with all dependencies
    const hooksCoordinator = initializeHooksCoordinator(
      client,
      {
        subscriptionManager,
        webSocketManager,
        dataAggregationService,
        eventTracker,
        performanceMonitor
      },
      config.hooksCoordinator
    );
    
    // Connect WebSocket
    await webSocketManager.connect();
    
    // Start hooks coordination
    await hooksCoordinator.start();
    
    // Track initialization performance
    await performanceMonitor.trackUserTiming(
      'realtime_system_init',
      performance.now()
    );
    
    return {
      subscriptionManager,
      webSocketManager,
      hooksCoordinator,
      dataAggregationService,
      eventTracker,
      performanceMonitor
    };
  } catch (error) {
    console.error('Failed to initialize realtime system:', error);
    throw error;
  }
}

/**
 * Get existing real-time system instances
 */
export function getRealtimeSystem(): RealtimeSystem | null {
  try {
    const subscriptionManager = getSubscriptionManager();
    const dataAggregationService = new DataAggregationService(subscriptionManager['client']);
    const eventTracker = getEventTracker();
    const performanceMonitor = getPerformanceMonitor();
    const webSocketManager = getWebSocketManager();
    const hooksCoordinator = getHooksCoordinator();
    
    return {
      subscriptionManager,
      webSocketManager,
      hooksCoordinator,
      dataAggregationService,
      eventTracker,
      performanceMonitor
    };
  } catch (error) {
    return null;
  }
}

/**
 * Cleanup real-time system resources
 */
export async function destroyRealtimeSystem(): Promise<void> {
  const system = getRealtimeSystem();
  if (!system) return;
  
  try {
    // Stop hooks coordinator
    await system.hooksCoordinator.stop();
    
    // Disconnect WebSocket
    await system.webSocketManager.disconnect();
    
    // Unsubscribe from all real-time channels
    await system.subscriptionManager.unsubscribeAll();
    
    // Cleanup resources
    system.hooksCoordinator.destroy();
    system.webSocketManager.destroy();
    system.dataAggregationService.destroy();
    system.eventTracker.destroy();
    system.performanceMonitor.destroy();
    
  } catch (error) {
    console.error('Error destroying realtime system:', error);
    throw error;
  }
}

// Re-export all types and classes for convenience
export {
  RealtimeSubscriptionManager,
  getSubscriptionManager,
  initializeSubscriptionManager
} from './subscription-manager';

export {
  WebSocketManager,
  getWebSocketManager,
  initializeWebSocketManager
} from './websocket-manager';

export {
  HooksCoordinator,
  getHooksCoordinator,
  initializeHooksCoordinator
} from './hooks-coordinator';

export * from './subscription-manager';
export * from './websocket-manager';
export * from './hooks-coordinator';

// Export related services
export { DataAggregationService, DEFAULT_METRICS } from '../analytics/data-aggregation';
export { EventTracker, getEventTracker, initializeEventTracker } from '../tracking/event-tracker';
export { PerformanceMonitor, getPerformanceMonitor, initializePerformanceMonitor } from '../monitoring/performance-monitor';