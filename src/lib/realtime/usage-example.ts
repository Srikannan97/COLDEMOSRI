/**
 * Real-time Data Pipeline Usage Example
 * Demonstrates how to use the complete real-time system
 */

import { createClient } from '@supabase/supabase-js';
import { Database } from '../../types/database';
import { initializeRealtimeSystem, destroyRealtimeSystem } from './index';

// Example usage of the real-time data pipeline system
export async function exampleRealtimeSystemUsage() {
  // Initialize Supabase client
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const client = createClient<Database>(supabaseUrl, supabaseKey);

  try {
    // Initialize the complete real-time system
    const realtimeSystem = await initializeRealtimeSystem(client, {
      subscriptionManager: {
        autoReconnect: true,
        reconnectDelay: 1000,
        maxReconnectAttempts: 5,
        heartbeatInterval: 30000
      },
      webSocketManager: {
        reconnectInterval: 5000,
        maxReconnectAttempts: 10,
        enableFallback: true,
        fallbackPollingInterval: 5000
      },
      hooksCoordinator: {
        autoStart: true,
        syncInterval: 1000,
        enableCaching: true,
        maxRetries: 3
      }
    });

    console.log('✅ Real-time system initialized successfully');

    // Example 1: Subscribe to user analytics updates
    const unsubscribeUserAnalytics = realtimeSystem.hooksCoordinator.subscribe(
      'user_analytics_updated',
      (analytics) => {
        console.log('📊 User analytics updated:', analytics);
        // Update your dashboard UI here
      }
    );

    // Example 2: Subscribe to performance alerts
    const unsubscribePerformanceAlerts = realtimeSystem.hooksCoordinator.subscribe(
      'performance_alert',
      (alert) => {
        console.log('⚠️ Performance alert:', alert);
        // Handle performance issues in your UI
        if (alert.severity === 'critical') {
          // Show critical alert banner
          console.log('🚨 CRITICAL: Show alert banner to user');
        }
      }
    );

    // Example 3: Track user events
    const userId = 'example-user-id';
    await realtimeSystem.eventTracker.trackPageView(userId, '/dashboard', 'Dashboard');
    await realtimeSystem.eventTracker.trackInteraction(userId, 'button', 'click', { 
      buttonId: 'refresh-dashboard',
      context: 'dashboard'
    });

    // Example 4: Monitor performance
    await realtimeSystem.performanceMonitor.trackPageLoad(userId, '/dashboard');
    await realtimeSystem.performanceMonitor.trackAPICall(
      '/api/user/profile',
      'GET',
      250, // 250ms response time
      200, // HTTP 200 OK
      1024, // 1KB request size
      4096, // 4KB response size
      false, // not cached
      userId
    );

    // Example 5: Register custom metrics
    realtimeSystem.dataAggregationService.registerMetric({
      key: 'custom_engagement_score',
      name: 'Custom Engagement Score',
      query: `
        SELECT AVG(
          CASE 
            WHEN event_category = 'interaction' THEN 2
            WHEN event_category = 'navigation' THEN 1
            ELSE 0
          END
        ) as score
        FROM user_events 
        WHERE timestamp >= NOW() - INTERVAL '24 hours'
      `,
      refreshInterval: 300000, // 5 minutes
      aggregationType: 'avg',
      cacheTTL: 300000
    });

    // Example 6: Subscribe to real-time database changes
    await realtimeSystem.subscriptionManager.subscribe(
      'user_profiles_live',
      {
        table: 'user_profiles',
        event: '*'
      },
      {
        onInsert: (payload) => {
          console.log('👤 New user profile created:', payload);
        },
        onUpdate: (payload) => {
          console.log('✏️ User profile updated:', payload.new);
        },
        onDelete: (payload) => {
          console.log('🗑️ User profile deleted:', payload);
        },
        onError: (error) => {
          console.error('❌ Subscription error:', error);
        }
      }
    );

    // Example 7: Get real-time dashboard data
    const dashboardData = await realtimeSystem.dataAggregationService.getDashboardAnalytics();
    console.log('📈 Dashboard data:', dashboardData);

    // Example 8: Get performance report
    const performanceReport = await realtimeSystem.performanceMonitor.generateReport('24h');
    console.log('📊 Performance report:', performanceReport);

    // Example 9: Test connection quality
    const connectionTest = await realtimeSystem.webSocketManager.testConnection();
    console.log('🔌 Connection quality:', connectionTest);

    // Example 10: Subscribe to connection status
    const unsubscribeConnection = realtimeSystem.webSocketManager.subscribe(
      'connection',
      (status) => {
        console.log('🔗 Connection status changed:', status);
        if (status.status === 'disconnected') {
          // Show offline indicator
          console.log('📡 Connection lost - showing offline indicator');
        } else if (status.status === 'connected') {
          // Hide offline indicator
          console.log('✅ Connection restored - hiding offline indicator');
        }
      }
    );

    // Simulate running for a while
    console.log('🔄 System running... (simulating 30 seconds)');
    await new Promise(resolve => setTimeout(resolve, 30000));

    // Cleanup when done
    unsubscribeUserAnalytics();
    unsubscribePerformanceAlerts();
    unsubscribeConnection();

    console.log('🧹 Cleaning up real-time system...');
    await destroyRealtimeSystem();
    console.log('✅ Real-time system cleanup completed');

  } catch (error) {
    console.error('❌ Error in real-time system:', error);
    
    // Ensure cleanup even if there's an error
    try {
      await destroyRealtimeSystem();
    } catch (cleanupError) {
      console.error('❌ Error during cleanup:', cleanupError);
    }
  }
}

/**
 * React Hook example for using the real-time system in components
 */
export function useRealtimeDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [performanceStatus, setPerformanceStatus] = useState(null);

  useEffect(() => {
    const initializeSystem = async () => {
      try {
        const client = createClient<Database>(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );

        const realtimeSystem = await initializeRealtimeSystem(client);

        // Subscribe to dashboard updates
        const unsubscribeDashboard = realtimeSystem.hooksCoordinator.subscribe(
          'user_analytics_updated',
          setDashboardData
        );

        // Subscribe to connection status
        const unsubscribeConnection = realtimeSystem.webSocketManager.subscribe(
          'connection',
          (status) => setIsConnected(status.status === 'connected')
        );

        // Subscribe to performance status
        const unsubscribePerformance = realtimeSystem.hooksCoordinator.subscribe(
          'performance_status_updated',
          setPerformanceStatus
        );

        // Initial data load
        const initialData = await realtimeSystem.dataAggregationService.getDashboardAnalytics();
        setDashboardData(initialData);

        // Cleanup function
        return () => {
          unsubscribeDashboard();
          unsubscribeConnection();
          unsubscribePerformance();
          destroyRealtimeSystem();
        };

      } catch (error) {
        console.error('Failed to initialize realtime dashboard:', error);
      }
    };

    const cleanup = initializeSystem();

    return () => {
      cleanup.then(cleanupFn => {
        if (cleanupFn) cleanupFn();
      });
    };
  }, []);

  return {
    dashboardData,
    isConnected,
    performanceStatus
  };
}

/**
 * Dashboard Component Example
 */
export function RealtimeDashboardExample() {
  const { dashboardData, isConnected, performanceStatus } = useRealtimeDashboard();

  if (!dashboardData) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Loading dashboard data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <div className={`p-3 rounded-lg ${
        isConnected ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
      }`}>
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${
            isConnected ? 'bg-green-500' : 'bg-red-500'
          }`}></div>
          <span className="text-sm font-medium">
            {isConnected ? 'Connected - Live Updates' : 'Disconnected - Using Cached Data'}
          </span>
        </div>
      </div>

      {/* Dashboard Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Total Users</h3>
          <div className="text-2xl font-bold text-gray-900">
            {dashboardData.totalUsers?.toLocaleString() || 0}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Active Users</h3>
          <div className="text-2xl font-bold text-blue-600">
            {dashboardData.activeUsers?.toLocaleString() || 0}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Successful Matches</h3>
          <div className="text-2xl font-bold text-green-600">
            {dashboardData.successfulMatches?.toLocaleString() || 0}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Growth Rate</h3>
          <div className="text-2xl font-bold text-purple-600">
            {dashboardData.growthRate?.toFixed(1) || 0}%
          </div>
        </div>
      </div>

      {/* Performance Status */}
      {performanceStatus && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">System Performance</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <span className="text-sm text-gray-500">Status</span>
              <div className={`mt-1 px-2 py-1 rounded text-xs font-medium ${
                performanceStatus.status === 'good' ? 'bg-green-100 text-green-800' :
                performanceStatus.status === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {performanceStatus.status.toUpperCase()}
              </div>
            </div>
            <div>
              <span className="text-sm text-gray-500">Avg Load Time</span>
              <div className="mt-1 font-medium">
                {performanceStatus.averageLoadTime?.toFixed(0) || 0}ms
              </div>
            </div>
            <div>
              <span className="text-sm text-gray-500">Active Alerts</span>
              <div className="mt-1 font-medium">
                {performanceStatus.activeAlerts || 0}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// For testing purposes
if (require.main === module) {
  exampleRealtimeSystemUsage().catch(console.error);
}