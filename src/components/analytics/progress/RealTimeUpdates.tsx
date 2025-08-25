import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, WifiOff, Activity, Bell, BellOff, Clock, RefreshCw } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Card } from '../../ui/card';
import { Progress } from '../../ui/progress';

interface RealTimeUpdate {
  id: string;
  type: 'progress_update' | 'milestone_achieved' | 'health_change' | 'behavioral_change' | 'spiritual_insight';
  title: string;
  description: string;
  data: any;
  timestamp: string;
  severity: 'low' | 'medium' | 'high';
  is_read: boolean;
}

interface ConnectionStatus {
  isConnected: boolean;
  lastUpdate: string | null;
  reconnectAttempts: number;
  latency: number;
}

interface RealTimeUpdatesProps {
  userId?: string;
  coupleId?: string;
  onDataUpdate: (data: any) => void;
  enableNotifications?: boolean;
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const RealTimeUpdates: React.FC<RealTimeUpdatesProps> = ({
  userId,
  coupleId,
  onDataUpdate,
  enableNotifications = true
}) => {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    isConnected: false,
    lastUpdate: null,
    reconnectAttempts: 0,
    latency: 0
  });
  const [recentUpdates, setRecentUpdates] = useState<RealTimeUpdate[]>([]);
  const [isVisible, setIsVisible] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(enableNotifications);
  const [updateCount, setUpdateCount] = useState(0);
  const [lastConnectionTime, setLastConnectionTime] = useState<number>(0);

  const supabaseClient = useRef<any>(null);
  const heartbeatInterval = useRef<NodeJS.Timeout | null>(null);
  const reconnectTimeout = useRef<NodeJS.Timeout | null>(null);
  const latencyInterval = useRef<NodeJS.Timeout | null>(null);

  // Initialize Supabase client and real-time connection
  useEffect(() => {
    if (!supabaseUrl || !supabaseKey) {
      console.warn('Supabase credentials not found. Real-time updates disabled.');
      return;
    }

    supabaseClient.current = createClient(supabaseUrl, supabaseKey, {
      realtime: {
        params: {
          eventsPerSecond: 10
        }
      }
    });

    connectToRealTime();

    return () => {
      cleanup();
    };
  }, [userId, coupleId]);

  // Cleanup function
  const cleanup = useCallback(() => {
    if (heartbeatInterval.current) {
      clearInterval(heartbeatInterval.current);
    }
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current);
    }
    if (latencyInterval.current) {
      clearInterval(latencyInterval.current);
    }
    if (supabaseClient.current) {
      supabaseClient.current.removeAllChannels();
    }
  }, []);

  // Connect to real-time updates
  const connectToRealTime = useCallback(() => {
    if (!supabaseClient.current) return;

    const startTime = Date.now();

    // Create channel for analytics updates
    const analyticsChannel = supabaseClient.current
      .channel('analytics_updates')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'progress_tracking',
          filter: coupleId ? `couple_id=eq.${coupleId}` : `user_id=eq.${userId}`
        }, 
        (payload: any) => {
          handleProgressUpdate(payload);
        }
      )
      .on('postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'relationship_analysis',
          filter: coupleId ? `couple_id=eq.${coupleId}` : undefined
        },
        (payload: any) => {
          handleHealthUpdate(payload);
        }
      )
      .on('postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'coaching_tasks',
          filter: coupleId ? `couple_id=eq.${coupleId}` : `assigned_to=eq.${userId}`
        },
        (payload: any) => {
          handleBehavioralUpdate(payload);
        }
      )
      .subscribe((status: string) => {
        const connectionTime = Date.now() - startTime;
        setLastConnectionTime(connectionTime);
        
        if (status === 'SUBSCRIBED') {
          setConnectionStatus(prev => ({
            ...prev,
            isConnected: true,
            lastUpdate: new Date().toISOString(),
            reconnectAttempts: 0,
            latency: connectionTime
          }));
          
          // Start heartbeat
          startHeartbeat();
          // Start latency monitoring
          startLatencyMonitoring();
          
        } else if (status === 'CLOSED') {
          setConnectionStatus(prev => ({
            ...prev,
            isConnected: false
          }));
          
          // Attempt reconnection
          handleReconnect();
        }
      });

    // Spiritual insights channel (if applicable)
    if (userId) {
      const spiritualChannel = supabaseClient.current
        .channel('spiritual_updates')
        .on('postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'individual_spiritual_insights',
            filter: `user_id=eq.${userId}`
          },
          (payload: any) => {
            handleSpiritualUpdate(payload);
          }
        )
        .subscribe();
    }
  }, [userId, coupleId]);

  // Start heartbeat to monitor connection
  const startHeartbeat = useCallback(() => {
    if (heartbeatInterval.current) {
      clearInterval(heartbeatInterval.current);
    }
    
    heartbeatInterval.current = setInterval(() => {
      if (supabaseClient.current) {
        const startTime = Date.now();
        
        // Simple ping to test connection
        supabaseClient.current
          .from('progress_tracking')
          .select('count', { count: 'exact', head: true })
          .then(() => {
            const latency = Date.now() - startTime;
            setConnectionStatus(prev => ({
              ...prev,
              lastUpdate: new Date().toISOString(),
              latency
            }));
          })
          .catch(() => {
            setConnectionStatus(prev => ({
              ...prev,
              isConnected: false
            }));
            handleReconnect();
          });
      }
    }, 30000); // Check every 30 seconds
  }, []);

  // Monitor latency
  const startLatencyMonitoring = useCallback(() => {
    if (latencyInterval.current) {
      clearInterval(latencyInterval.current);
    }

    latencyInterval.current = setInterval(() => {
      if (supabaseClient.current && connectionStatus.isConnected) {
        const startTime = Date.now();
        
        supabaseClient.current
          .from('progress_tracking')
          .select('count', { count: 'exact', head: true })
          .then(() => {
            const latency = Date.now() - startTime;
            setConnectionStatus(prev => ({
              ...prev,
              latency
            }));
          });
      }
    }, 60000); // Check latency every minute
  }, [connectionStatus.isConnected]);

  // Handle reconnection
  const handleReconnect = useCallback(() => {
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current);
    }

    setConnectionStatus(prev => ({
      ...prev,
      reconnectAttempts: prev.reconnectAttempts + 1
    }));

    // Exponential backoff for reconnection
    const delay = Math.min(1000 * Math.pow(2, connectionStatus.reconnectAttempts), 30000);
    
    reconnectTimeout.current = setTimeout(() => {
      console.log(`Attempting to reconnect... (attempt ${connectionStatus.reconnectAttempts + 1})`);
      connectToRealTime();
    }, delay);
  }, [connectionStatus.reconnectAttempts]);

  // Handle progress updates
  const handleProgressUpdate = useCallback((payload: any) => {
    const update: RealTimeUpdate = {
      id: `progress_${Date.now()}`,
      type: 'progress_update',
      title: 'Progress Updated',
      description: `${payload.new.metric_name} has been updated`,
      data: payload.new,
      timestamp: new Date().toISOString(),
      severity: 'low',
      is_read: false
    };

    setRecentUpdates(prev => [update, ...prev.slice(0, 9)]);
    setUpdateCount(prev => prev + 1);
    onDataUpdate(payload.new);

    if (notificationsEnabled) {
      showNotification(update);
    }
  }, [notificationsEnabled, onDataUpdate]);

  // Handle health updates
  const handleHealthUpdate = useCallback((payload: any) => {
    const update: RealTimeUpdate = {
      id: `health_${Date.now()}`,
      type: 'health_change',
      title: 'Health Score Updated',
      description: `Relationship health score changed to ${payload.new.overall_compatibility}%`,
      data: payload.new,
      timestamp: new Date().toISOString(),
      severity: payload.new.overall_compatibility < 60 ? 'high' : 'medium',
      is_read: false
    };

    setRecentUpdates(prev => [update, ...prev.slice(0, 9)]);
    setUpdateCount(prev => prev + 1);
    onDataUpdate(payload.new);

    if (notificationsEnabled) {
      showNotification(update);
    }
  }, [notificationsEnabled, onDataUpdate]);

  // Handle behavioral updates
  const handleBehavioralUpdate = useCallback((payload: any) => {
    const update: RealTimeUpdate = {
      id: `behavioral_${Date.now()}`,
      type: 'behavioral_change',
      title: 'Task Progress Updated',
      description: `Task "${payload.new.title}" status changed to ${payload.new.status}`,
      data: payload.new,
      timestamp: new Date().toISOString(),
      severity: payload.new.status === 'completed' ? 'high' : 'low',
      is_read: false
    };

    setRecentUpdates(prev => [update, ...prev.slice(0, 9)]);
    setUpdateCount(prev => prev + 1);
    onDataUpdate(payload.new);

    if (notificationsEnabled && payload.new.status === 'completed') {
      showNotification(update);
    }
  }, [notificationsEnabled, onDataUpdate]);

  // Handle spiritual updates
  const handleSpiritualUpdate = useCallback((payload: any) => {
    const update: RealTimeUpdate = {
      id: `spiritual_${Date.now()}`,
      type: 'spiritual_insight',
      title: 'New Spiritual Insight',
      description: `New ${payload.new.insight_type} insight available`,
      data: payload.new,
      timestamp: new Date().toISOString(),
      severity: 'medium',
      is_read: false
    };

    setRecentUpdates(prev => [update, ...prev.slice(0, 9)]);
    setUpdateCount(prev => prev + 1);
    onDataUpdate(payload.new);

    if (notificationsEnabled) {
      showNotification(update);
    }
  }, [notificationsEnabled, onDataUpdate]);

  // Show browser notification
  const showNotification = useCallback((update: RealTimeUpdate) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(update.title, {
        body: update.description,
        icon: '/favicon.ico',
        tag: update.type
      });
    }
  }, []);

  // Request notification permission
  const requestNotificationPermission = useCallback(async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      setNotificationsEnabled(permission === 'granted');
    }
  }, []);

  // Toggle notifications
  const toggleNotifications = useCallback(async () => {
    if (!notificationsEnabled && 'Notification' in window) {
      await requestNotificationPermission();
    } else {
      setNotificationsEnabled(!notificationsEnabled);
    }
  }, [notificationsEnabled, requestNotificationPermission]);

  // Manual refresh
  const handleManualRefresh = useCallback(() => {
    cleanup();
    connectToRealTime();
    onDataUpdate({ type: 'manual_refresh', timestamp: new Date().toISOString() });
  }, [cleanup, connectToRealTime, onDataUpdate]);

  // Get connection quality
  const getConnectionQuality = () => {
    if (!connectionStatus.isConnected) return 'disconnected';
    if (connectionStatus.latency < 100) return 'excellent';
    if (connectionStatus.latency < 300) return 'good';
    if (connectionStatus.latency < 1000) return 'fair';
    return 'poor';
  };

  const connectionQuality = getConnectionQuality();
  const qualityColors = {
    excellent: 'text-green-600',
    good: 'text-blue-600', 
    fair: 'text-yellow-600',
    poor: 'text-red-600',
    disconnected: 'text-gray-500'
  };

  if (!isVisible) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className="fixed bottom-4 right-4 z-40"
        onClick={() => setIsVisible(true)}
      >
        <Activity className="h-4 w-4 mr-1" />
        {updateCount > 0 && (
          <Badge variant="destructive" className="ml-1 px-1 min-w-5 h-5 text-xs">
            {updateCount}
          </Badge>
        )}
      </Button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-80 max-w-sm">
      <Card className="bg-white/95 backdrop-blur-sm border shadow-lg">
        <div className="p-3">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {connectionStatus.isConnected ? (
                <Wifi className={`h-4 w-4 ${qualityColors[connectionQuality]}`} />
              ) : (
                <WifiOff className="h-4 w-4 text-red-500" />
              )}
              <span className="text-sm font-medium">
                Real-time Updates
              </span>
              {updateCount > 0 && (
                <Badge variant="secondary" className="text-xs px-2 py-0.5">
                  {updateCount}
                </Badge>
              )}
            </div>
            
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleNotifications}
                className="p-1 h-7 w-7"
              >
                {notificationsEnabled ? (
                  <Bell className="h-3 w-3" />
                ) : (
                  <BellOff className="h-3 w-3" />
                )}
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleManualRefresh}
                className="p-1 h-7 w-7"
              >
                <RefreshCw className="h-3 w-3" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsVisible(false)}
                className="p-1 h-7 w-7"
              >
                ✕
              </Button>
            </div>
          </div>

          {/* Connection Status */}
          <div className="flex items-center justify-between text-xs text-gray-600 mb-3">
            <div className="flex items-center gap-2">
              <span className={`inline-block w-2 h-2 rounded-full ${
                connectionStatus.isConnected ? 'bg-green-500' : 'bg-red-500'
              }`} />
              <span>
                {connectionStatus.isConnected ? 'Connected' : 'Disconnected'}
              </span>
              {connectionStatus.isConnected && (
                <span>({connectionStatus.latency}ms)</span>
              )}
            </div>
            {connectionStatus.lastUpdate && (
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>
                  {new Date(connectionStatus.lastUpdate).toLocaleTimeString()}
                </span>
              </div>
            )}
          </div>

          {/* Recent Updates */}
          <div className="space-y-2 max-h-48 overflow-y-auto">
            <AnimatePresence>
              {recentUpdates.slice(0, 5).map((update) => (
                <motion.div
                  key={update.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-2 bg-gray-50 rounded-lg text-sm"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-xs">{update.title}</div>
                      <div className="text-xs text-gray-600 mt-1">
                        {update.description}
                      </div>
                    </div>
                    <Badge 
                      variant={
                        update.severity === 'high' ? 'destructive' : 
                        update.severity === 'medium' ? 'default' : 'secondary'
                      }
                      className="text-xs ml-2"
                    >
                      {update.type.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(update.timestamp).toLocaleTimeString()}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {recentUpdates.length === 0 && (
              <div className="text-center py-4 text-xs text-gray-500">
                No recent updates
              </div>
            )}
          </div>

          {/* Reconnection indicator */}
          {!connectionStatus.isConnected && connectionStatus.reconnectAttempts > 0 && (
            <div className="mt-3 flex items-center gap-2 text-xs text-gray-600">
              <RefreshCw className="h-3 w-3 animate-spin" />
              <span>
                Reconnecting... (attempt {connectionStatus.reconnectAttempts})
              </span>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default RealTimeUpdates;