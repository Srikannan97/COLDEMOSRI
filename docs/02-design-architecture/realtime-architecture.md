# Real-time Data Pipeline and Subscription System

## Overview

This comprehensive real-time data pipeline system provides live dashboard updates with WebSocket management, database optimizations, and performance monitoring. The system is built using a modular architecture with hooks coordination for seamless data flow between all dashboard components.

## Architecture Components

### 1. Real-time Subscription Manager (`src/lib/realtime/subscription-manager.ts`)
- **Purpose**: Manages Supabase real-time subscriptions with connection state and reconnection logic
- **Features**:
  - Automatic reconnection with exponential backoff
  - Connection health monitoring
  - Message buffering during disconnections
  - Performance metrics tracking
  - Graceful error handling

### 2. Data Aggregation Service (`src/lib/analytics/data-aggregation.ts`)
- **Purpose**: ETL processes for analytics data with real-time metric calculations
- **Features**:
  - Configurable metric definitions
  - Automated data refresh
  - Caching layer for performance
  - Dashboard and coaching analytics
  - ETL job scheduling

### 3. Event Tracking System (`src/lib/tracking/event-tracker.ts`)
- **Purpose**: User interaction tracking and progress milestone detection
- **Features**:
  - Batch event processing
  - Milestone completion tracking
  - Automated celebration triggers
  - Analytics insights generation
  - Event pattern recognition

### 4. Performance Monitoring (`src/lib/monitoring/performance-monitor.ts`)
- **Purpose**: Dashboard loading time and API response monitoring
- **Features**:
  - Web Vitals tracking (LCP, FID, CLS)
  - Performance benchmarks
  - Alert system for performance issues
  - Comprehensive reporting
  - Real-time metric collection

### 5. WebSocket Management (`src/lib/realtime/websocket-manager.ts`)
- **Purpose**: WebSocket connection management with error recovery
- **Features**:
  - Connection quality testing
  - Fallback to HTTP polling
  - Graceful degradation
  - Network connectivity monitoring
  - Connection metrics tracking

### 6. Hooks Coordination (`src/lib/realtime/hooks-coordinator.ts`)
- **Purpose**: Coordinates real-time data flow between all components
- **Features**:
  - Unified data synchronization
  - Cross-component communication
  - Caching layer
  - Performance optimization
  - Event orchestration

## Database Optimizations

### Views and Materialized Views
```sql
-- Real-time analytics views
dashboard_user_analytics
dashboard_matchmaking_analytics  
dashboard_coaching_analytics
dashboard_engagement_metrics

-- Materialized views for heavy computations
daily_dashboard_metrics
user_engagement_trends
performance_metrics_summary
```

### Performance Indexes
```sql
-- Event tracking indexes
idx_user_events_user_timestamp
idx_user_events_type_timestamp
idx_user_events_session_timestamp

-- Performance monitoring indexes
idx_performance_metrics_type_timestamp
idx_performance_metrics_name_timestamp
idx_performance_metrics_user_timestamp

-- Real-time query optimization
idx_user_profiles_updated_at
idx_relationships_status_created
idx_coach_assignments_coach_status
```

### Automated Triggers
- **Cache Update Triggers**: Automatically refresh materialized views
- **Real-time Notification Triggers**: Broadcast changes to subscribers
- **Data Cleanup Triggers**: Remove old events and metrics

## Usage Examples

### Basic Initialization
```typescript
import { initializeRealtimeSystem } from '@/lib/realtime';
import { createClient } from '@supabase/supabase-js';

const client = createClient(supabaseUrl, supabaseKey);
const realtimeSystem = await initializeRealtimeSystem(client, {
  subscriptionManager: {
    autoReconnect: true,
    reconnectDelay: 1000,
    maxReconnectAttempts: 5
  },
  webSocketManager: {
    enableFallback: true,
    fallbackPollingInterval: 5000
  },
  hooksCoordinator: {
    autoStart: true,
    syncInterval: 1000,
    enableCaching: true
  }
});
```

### Dashboard Analytics Subscription
```typescript
// Subscribe to real-time dashboard updates
const unsubscribe = realtimeSystem.hooksCoordinator.subscribe(
  'user_analytics_updated',
  (analytics) => {
    // Update your dashboard UI
    setDashboardData(analytics);
  }
);
```

### Event Tracking
```typescript
// Track user interactions
await realtimeSystem.eventTracker.trackPageView(userId, '/dashboard');
await realtimeSystem.eventTracker.trackInteraction(userId, 'button', 'click', {
  buttonId: 'refresh-dashboard'
});
```

### Performance Monitoring
```typescript
// Track page performance
await realtimeSystem.performanceMonitor.trackPageLoad(userId, '/dashboard');

// Track API performance
await realtimeSystem.performanceMonitor.trackAPICall(
  '/api/user/profile',
  'GET',
  250, // response time
  200  // status code
);
```

### Custom Metrics
```typescript
// Register custom metrics
realtimeSystem.dataAggregationService.registerMetric({
  key: 'custom_engagement',
  name: 'Custom Engagement Score',
  query: 'SELECT AVG(engagement_score) FROM user_engagement',
  refreshInterval: 300000, // 5 minutes
  aggregationType: 'avg'
});
```

## React Integration

### Custom Hook Example
```typescript
function useRealtimeDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const initSystem = async () => {
      const system = await initializeRealtimeSystem(client);
      
      // Subscribe to updates
      const unsubscribe = system.hooksCoordinator.subscribe(
        'user_analytics_updated',
        setDashboardData
      );
      
      // Subscribe to connection status
      const unsubscribeConnection = system.webSocketManager.subscribe(
        'connection',
        (status) => setIsConnected(status.status === 'connected')
      );
      
      return () => {
        unsubscribe();
        unsubscribeConnection();
        destroyRealtimeSystem();
      };
    };

    return initSystem();
  }, []);

  return { dashboardData, isConnected };
}
```

## Performance Features

### Memory Management
- **Connection Pooling**: Efficient WebSocket connection reuse
- **Message Buffering**: Smart buffering during connection issues
- **Cache Management**: Intelligent TTL-based caching
- **Resource Cleanup**: Automatic cleanup of unused resources

### Query Optimization
- **Materialized Views**: Pre-computed heavy calculations
- **Selective Indexes**: Optimized for real-time queries
- **Query Batching**: Batch similar operations
- **Result Caching**: Cache frequently accessed data

### Error Recovery
- **Automatic Reconnection**: Exponential backoff strategy
- **Fallback Mechanisms**: HTTP polling when WebSocket fails
- **Graceful Degradation**: Continue with cached data
- **Error Boundaries**: Isolate component failures

## Monitoring and Alerts

### System Health Monitoring
```typescript
// Get system health status
const health = await realtimeSystem.performanceMonitor.getPerformanceStatus();
console.log('System Status:', health.status); // 'good', 'warning', 'critical'
```

### Performance Alerts
```typescript
// Subscribe to performance alerts
realtimeSystem.performanceMonitor.subscribeToAlerts('all', (alert) => {
  if (alert.severity === 'critical') {
    showCriticalAlert(alert.message);
  }
});
```

### Connection Quality Testing
```typescript
// Test connection quality
const quality = await realtimeSystem.webSocketManager.testConnection();
console.log('Connection Quality:', quality.quality); // 'excellent', 'good', 'fair', 'poor'
```

## Database Schema

### Core Tables
- `user_events` - User interaction tracking
- `performance_metrics` - Performance monitoring data
- `user_milestones` - Achievement tracking
- `system_alerts` - System alerts and notifications
- `realtime_data_flows` - Data flow logging
- `dashboard_cache` - Dashboard data caching

### Support Tables
- `realtime_fallback` - Fallback message storage
- `daily_dashboard_metrics` - Daily metrics cache

## Configuration Options

### Subscription Manager Config
```typescript
{
  autoReconnect: boolean;        // Enable automatic reconnection
  reconnectDelay: number;        // Initial reconnection delay (ms)
  maxReconnectAttempts: number;  // Maximum reconnection attempts
  heartbeatInterval: number;     // Heartbeat interval (ms)
  bufferMessages: boolean;       // Enable message buffering
  bufferSize: number;           // Buffer size limit
}
```

### WebSocket Manager Config
```typescript
{
  reconnectInterval: number;      // Reconnection interval (ms)
  maxReconnectAttempts: number;   // Maximum reconnection attempts
  heartbeatInterval: number;      // Heartbeat interval (ms)
  connectionTimeout: number;      // Connection timeout (ms)
  enableFallback: boolean;        // Enable HTTP fallback
  fallbackPollingInterval: number; // Fallback polling interval (ms)
}
```

### Hooks Coordinator Config
```typescript
{
  autoStart: boolean;    // Auto-start coordination
  syncInterval: number;  // Synchronization interval (ms)
  enableCaching: boolean; // Enable data caching
  maxRetries: number;    // Maximum retry attempts
  debounceMs: number;    // Debounce delay (ms)
}
```

## Security Features

### Row Level Security (RLS)
- User events: Users can only access their own events
- Performance metrics: Scoped to user or anonymous
- Milestones: Users can view their own achievements
- Coach access: Coaches can view assigned client data

### Data Validation
- Query sanitization for aggregation functions
- Input validation for all tracking events
- Type checking for performance metrics
- Secure function execution contexts

## Deployment Considerations

### Environment Variables
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### Migration Deployment
1. Apply database migrations: `supabase db push`
2. Verify materialized views are created
3. Check indexes are properly created
4. Test real-time subscriptions

### Monitoring Setup
1. Configure alert thresholds
2. Set up performance baselines
3. Enable error tracking
4. Monitor connection metrics

## Troubleshooting

### Common Issues
1. **Connection Failures**: Check network connectivity and fallback mode
2. **High Memory Usage**: Review subscription cleanup and cache settings
3. **Slow Performance**: Check materialized view refresh and index usage
4. **Missing Data**: Verify RLS policies and subscription configurations

### Debug Mode
```typescript
// Enable debug logging
const realtimeSystem = await initializeRealtimeSystem(client, {
  debug: true
});
```

### Health Checks
```typescript
// Check system health
const health = await realtimeSystem.getSystemHealth();
console.log('System Health:', health);
```

## Future Enhancements

### Planned Features
1. **Advanced Analytics**: ML-powered insights and predictions
2. **Multi-tenant Support**: Isolated real-time streams per tenant
3. **Edge Deployment**: CDN-based real-time updates
4. **Advanced Caching**: Redis integration for distributed caching
5. **Monitoring Dashboard**: Dedicated system monitoring interface

### Performance Improvements
1. **Connection Optimization**: HTTP/3 and QUIC protocol support
2. **Data Compression**: Message compression for large payloads
3. **Smart Polling**: Adaptive polling based on data patterns
4. **Resource Scaling**: Auto-scaling based on connection load

---

## Support and Maintenance

For questions or issues with the real-time system:
1. Check the usage examples in `src/lib/realtime/usage-example.ts`
2. Review the system health monitoring tools
3. Monitor performance metrics and alerts
4. Consult the troubleshooting guide above