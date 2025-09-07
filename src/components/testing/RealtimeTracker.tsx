/**
 * Realtime Tracker Component
 * 
 * Real-time monitoring of test execution, system health,
 * and live metrics with WebSocket integration.
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
  Activity, Wifi, WifiOff, Circle, Pause, Play, AlertTriangle,
  CheckCircle, Clock, TrendingUp, TrendingDown, Zap, Eye,
  Monitor, Settings, Download, RefreshCw
} from 'lucide-react';

interface RealtimeMetrics {
  testsRunning: number;
  totalTests: number;
  passRate: number;
  criticalBugs: number;
  securityScore: number;
  accessibilityScore: number;
  performanceScore: number;
  coveragePercent: number;
}

interface LiveTestExecution {
  id: string;
  name: string;
  status: 'running' | 'passed' | 'failed' | 'pending';
  duration: number;
  startTime: Date;
  progress: number;
  team: string;
}

interface SystemHealth {
  cpu: number;
  memory: number;
  network: number;
  storage: number;
  database: number;
  apiResponse: number;
}

interface LiveEvent {
  id: string;
  type: 'test-start' | 'test-complete' | 'test-fail' | 'system-alert' | 'coverage-update';
  message: string;
  timestamp: Date;
  severity: 'info' | 'warning' | 'error' | 'success';
  details?: any;
}

interface RealtimeTrackerProps {
  metrics: RealtimeMetrics;
}

const RealtimeTracker: React.FC<RealtimeTrackerProps> = ({ metrics }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [liveTests, setLiveTests] = useState<LiveTestExecution[]>([]);
  const [systemHealth, setSystemHealth] = useState<SystemHealth>({
    cpu: 45,
    memory: 67,
    network: 89,
    storage: 34,
    database: 92,
    apiResponse: 156
  });
  const [liveEvents, setLiveEvents] = useState<LiveEvent[]>([]);
  const [metricsHistory, setMetricsHistory] = useState<Array<RealtimeMetrics & { timestamp: Date }>>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const eventIdCounter = useRef(0);

  useEffect(() => {
    // Simulate WebSocket connection
    simulateWebSocketConnection();
    
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    if (!isPaused) {
      const interval = setInterval(updateRealtimeData, 2000); // Update every 2 seconds
      return () => clearInterval(interval);
    }
  }, [isPaused]);

  const simulateWebSocketConnection = () => {
    setIsConnected(true);
    
    // Simulate periodic updates
    const interval = setInterval(() => {
      if (!isPaused) {
        generateLiveEvent();
        updateLiveTests();
        updateSystemHealth();
      }
    }, 3000 + Math.random() * 2000); // Random interval between 3-5 seconds

    return () => clearInterval(interval);
  };

  const updateRealtimeData = () => {
    // Update metrics history
    setMetricsHistory(prev => {
      const newEntry = { ...metrics, timestamp: new Date() };
      const updated = [...prev, newEntry];
      return updated.slice(-30); // Keep last 30 entries
    });
  };

  const generateLiveEvent = () => {
    const eventTypes = ['test-start', 'test-complete', 'test-fail', 'system-alert', 'coverage-update'] as const;
    const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    
    const events = {
      'test-start': {
        message: `Started test: ${generateTestName()}`,
        severity: 'info' as const
      },
      'test-complete': {
        message: `Completed test: ${generateTestName()} (✓)`,
        severity: 'success' as const
      },
      'test-fail': {
        message: `Failed test: ${generateTestName()} (✗)`,
        severity: 'error' as const
      },
      'system-alert': {
        message: 'High memory usage detected in test environment',
        severity: 'warning' as const
      },
      'coverage-update': {
        message: `Coverage updated: ${(85 + Math.random() * 10).toFixed(1)}%`,
        severity: 'info' as const
      }
    };

    const eventData = events[type];
    const newEvent: LiveEvent = {
      id: `event-${++eventIdCounter.current}`,
      type,
      message: eventData.message,
      timestamp: new Date(),
      severity: eventData.severity
    };

    setLiveEvents(prev => [newEvent, ...prev.slice(0, 49)]); // Keep last 50 events
  };

  const generateTestName = () => {
    const testNames = [
      'Authentication Flow Test',
      'Dashboard Integration Test',
      'API Security Test',
      'Performance Benchmark',
      'Accessibility Validation',
      'Mobile Responsiveness Test',
      'Database Connection Test',
      'WebSocket Communication Test'
    ];
    return testNames[Math.floor(Math.random() * testNames.length)];
  };

  const updateLiveTests = () => {
    setLiveTests(prev => {
      // Simulate test lifecycle
      const updated = prev.map(test => {
        if (test.status === 'running') {
          const newProgress = Math.min(test.progress + Math.random() * 15, 100);
          if (newProgress >= 100) {
            return {
              ...test,
              status: Math.random() > 0.8 ? 'failed' : 'passed' as const,
              progress: 100,
              duration: Date.now() - test.startTime.getTime()
            };
          }
          return { ...test, progress: newProgress };
        }
        return test;
      });

      // Occasionally add new tests
      if (Math.random() < 0.3 && updated.filter(t => t.status === 'running').length < 5) {
        const newTest: LiveTestExecution = {
          id: `test-${Date.now()}`,
          name: generateTestName(),
          status: 'running',
          duration: 0,
          startTime: new Date(),
          progress: Math.random() * 20,
          team: ['Functionality', 'Security', 'Performance', 'Accessibility'][Math.floor(Math.random() * 4)]
        };
        updated.push(newTest);
      }

      return updated.slice(0, 10); // Keep max 10 tests
    });
  };

  const updateSystemHealth = () => {
    setSystemHealth(prev => ({
      cpu: Math.max(10, Math.min(90, prev.cpu + (Math.random() - 0.5) * 10)),
      memory: Math.max(20, Math.min(95, prev.memory + (Math.random() - 0.5) * 8)),
      network: Math.max(50, Math.min(100, prev.network + (Math.random() - 0.5) * 5)),
      storage: Math.max(10, Math.min(80, prev.storage + (Math.random() - 0.5) * 3)),
      database: Math.max(60, Math.min(100, prev.database + (Math.random() - 0.5) * 5)),
      apiResponse: Math.max(50, Math.min(500, prev.apiResponse + (Math.random() - 0.5) * 20))
    }));
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running': return <Circle className="h-4 w-4 text-blue-500 animate-pulse" />;
      case 'passed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'pending': return <Clock className="h-4 w-4 text-gray-500" />;
      default: return <Circle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error': return 'text-red-600';
      case 'warning': return 'text-yellow-600';
      case 'success': return 'text-green-600';
      case 'info': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const getHealthColor = (value: number, metric: string) => {
    if (metric === 'apiResponse') {
      // Lower is better for response time
      if (value <= 100) return 'text-green-600';
      if (value <= 200) return 'text-yellow-600';
      return 'text-red-600';
    } else {
      // Higher is better for other metrics
      if (value >= 80) return 'text-green-600';
      if (value >= 60) return 'text-yellow-600';
      return 'text-red-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Activity className="h-6 w-6 mr-3 text-green-500" />
            Real-time Test Monitor
          </h2>
          <div className="flex items-center space-x-4 mt-2">
            <div className="flex items-center">
              {isConnected ? (
                <Wifi className="h-4 w-4 text-green-500 mr-2" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-500 mr-2" />
              )}
              <span className={`text-sm ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            <div className="flex items-center">
              <Circle className="h-3 w-3 text-green-500 animate-pulse mr-2" />
              <span className="text-sm text-gray-600">Live Updates</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsPaused(!isPaused)}
            className={`flex items-center px-4 py-2 rounded-lg ${
              isPaused 
                ? 'bg-green-600 text-white hover:bg-green-700' 
                : 'bg-yellow-600 text-white hover:bg-yellow-700'
            }`}
          >
            {isPaused ? <Play className="h-4 w-4 mr-2" /> : <Pause className="h-4 w-4 mr-2" />}
            {isPaused ? 'Resume' : 'Pause'}
          </button>
          
          <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Download className="h-4 w-4 mr-2" />
            Export Live Data
          </button>
          
          <button className="p-2 text-gray-400 hover:text-gray-600">
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Real-time Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Tests Running</p>
              <p className="text-2xl font-bold text-blue-600">{liveTests.filter(t => t.status === 'running').length}</p>
            </div>
            <Activity className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pass Rate</p>
              <p className="text-2xl font-bold text-green-600">{metrics.passRate}%</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Critical Issues</p>
              <p className="text-2xl font-bold text-red-600">{metrics.criticalBugs}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Coverage</p>
              <p className="text-2xl font-bold text-purple-600">{metrics.coveragePercent}%</p>
            </div>
            <Eye className="h-8 w-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Live Test Execution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Monitor className="h-5 w-5 mr-2" />
            Live Test Execution
          </h3>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {liveTests.length === 0 ? (
              <div className="text-center py-8">
                <Circle className="mx-auto h-12 w-12 text-gray-400" />
                <p className="text-gray-500 mt-2">No tests currently running</p>
              </div>
            ) : (
              liveTests.map(test => (
                <div key={test.id} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      {getStatusIcon(test.status)}
                      <span className="ml-2 font-medium text-gray-900 text-sm">{test.name}</span>
                    </div>
                    <span className="text-xs text-gray-500">{test.team}</span>
                  </div>
                  
                  {test.status === 'running' && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-gray-600 mb-1">
                        <span>Progress</span>
                        <span>{test.progress.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${test.progress}%` }}
                        ></div>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Duration: {Math.floor((Date.now() - test.startTime.getTime()) / 1000)}s
                      </div>
                    </div>
                  )}
                  
                  {test.status !== 'running' && (
                    <div className="text-xs text-gray-500 mt-1">
                      Completed in {Math.floor(test.duration / 1000)}s
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* System Health */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">System Health</h3>
          <div className="space-y-4">
            {Object.entries(systemHealth).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 capitalize">
                  {key === 'apiResponse' ? 'API Response (ms)' : `${key} ${key === 'apiResponse' ? '' : '(%)'}`}
                </span>
                <div className="flex items-center space-x-3">
                  <div className="w-24 bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        key === 'apiResponse' 
                          ? value <= 100 ? 'bg-green-500' : value <= 200 ? 'bg-yellow-500' : 'bg-red-500'
                          : value >= 80 ? 'bg-green-500' : value >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ 
                        width: key === 'apiResponse' 
                          ? `${Math.min(100, (500 - value) / 500 * 100)}%`
                          : `${value}%` 
                      }}
                    ></div>
                  </div>
                  <span className={`text-sm font-medium ${getHealthColor(value, key)}`}>
                    {key === 'apiResponse' ? Math.round(value) : Math.round(value)}
                    {key === 'apiResponse' ? 'ms' : '%'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Metrics History Chart */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Real-time Metrics</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={metricsHistory}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="timestamp" 
              tickFormatter={(timestamp) => new Date(timestamp).toLocaleTimeString()}
            />
            <YAxis domain={[0, 100]} />
            <Tooltip 
              labelFormatter={(timestamp) => new Date(timestamp).toLocaleTimeString()}
              formatter={(value: number) => [`${value.toFixed(1)}%`]}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="passRate" 
              stroke="#22c55e" 
              strokeWidth={2}
              name="Pass Rate"
              dot={false}
            />
            <Line 
              type="monotone" 
              dataKey="coveragePercent" 
              stroke="#3b82f6" 
              strokeWidth={2}
              name="Coverage"
              dot={false}
            />
            <Line 
              type="monotone" 
              dataKey="performanceScore" 
              stroke="#f59e0b" 
              strokeWidth={2}
              name="Performance"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Live Event Stream */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Live Event Stream</h3>
        <div className="max-h-64 overflow-y-auto space-y-2">
          {liveEvents.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="mx-auto h-12 w-12 text-gray-400" />
              <p className="text-gray-500 mt-2">No recent events</p>
            </div>
          ) : (
            liveEvents.map(event => (
              <div key={event.id} className="flex items-start space-x-3 py-2 border-b border-gray-100 last:border-b-0">
                <div className="flex-shrink-0 mt-1">
                  {event.severity === 'error' && <AlertTriangle className="h-4 w-4 text-red-500" />}
                  {event.severity === 'warning' && <AlertTriangle className="h-4 w-4 text-yellow-500" />}
                  {event.severity === 'success' && <CheckCircle className="h-4 w-4 text-green-500" />}
                  {event.severity === 'info' && <Circle className="h-4 w-4 text-blue-500" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${getSeverityColor(event.severity)}`}>
                    {event.message}
                  </p>
                  <p className="text-xs text-gray-500">
                    {event.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default RealtimeTracker;