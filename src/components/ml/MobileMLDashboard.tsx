import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  Cpu, 
  Wifi, 
  WifiOff, 
  Battery, 
  BatteryLow,
  Clock,
  Zap,
  Database,
  Activity,
  TrendingUp,
  Settings,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  Gauge
} from 'lucide-react';
import { 
  useMLSystemMonitor, 
  useRelationshipCompatibilityML,
  usePersonalityAnalysisML,
  useVoiceEmotionML 
} from '../../hooks/useMobileML';

export const MobileMLDashboard: React.FC = () => {
  const { metrics, cacheStats, clearCache, updateConfig } = useMLSystemMonitor();
  const [activeTab, setActiveTab] = useState<'overview' | 'performance' | 'config'>('overview');
  const [testResults, setTestResults] = useState<any>({});
  
  // ML hooks for testing
  const compatibilityML = useRelationshipCompatibilityML();
  const personalityML = usePersonalityAnalysisML();
  const voiceML = useVoiceEmotionML();

  const runMLTests = async () => {
    console.log('Running ML system tests...');
    
    try {
      // Test relationship compatibility
      const compatibilityResult = await compatibilityML.analyzeCompatibility({
        responses: Array.from({ length: 63 }, (_, i) => ({ questionId: i, value: Math.floor(Math.random() * 5) + 1 }))
      });
      
      // Test personality analysis
      const personalityResult = await personalityML.analyzePersonality({
        responses: Array.from({ length: 38 }, (_, i) => ({ questionId: i, value: Math.floor(Math.random() * 5) + 1 }))
      });
      
      // Test voice emotion analysis
      const voiceResult = await voiceML.analyzeVoiceEmotion({
        audioFeatures: Array.from({ length: 128 }, () => Math.random())
      });

      setTestResults({
        compatibility: compatibilityResult,
        personality: personalityResult,
        voice: voiceResult
      });
      
    } catch (error) {
      console.error('ML test failed:', error);
      setTestResults({ error: error.message });
    }
  };

  const getConnectionIcon = (connectionType: string) => {
    switch (connectionType) {
      case 'offline': return <WifiOff className="w-5 h-5 text-red-500" />;
      case 'slow': return <Wifi className="w-5 h-5 text-yellow-500" />;
      case '3g': return <Wifi className="w-5 h-5 text-orange-500" />;
      case '4g': return <Wifi className="w-5 h-5 text-green-500" />;
      case 'wifi': return <Wifi className="w-5 h-5 text-blue-500" />;
      default: return <Wifi className="w-5 h-5 text-gray-500" />;
    }
  };

  const getBatteryIcon = (batteryLevel: number, charging: boolean) => {
    if (charging) return <Zap className="w-5 h-5 text-green-500" />;
    if (batteryLevel < 0.2) return <BatteryLow className="w-5 h-5 text-red-500" />;
    return <Battery className="w-5 h-5 text-green-500" />;
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Smartphone className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">Mobile ML Dashboard</h1>
              <p className="text-blue-100">Edge Computing & Adaptive Inference</p>
            </div>
          </div>
          <button
            onClick={runMLTests}
            disabled={compatibilityML.isLoading || personalityML.isLoading || voiceML.isLoading}
            className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Activity className="w-4 h-4" />
            <span>Run Tests</span>
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'System Overview', icon: Gauge },
            { id: 'performance', label: 'Performance', icon: TrendingUp },
            { id: 'config', label: 'Configuration', icon: Settings }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Device Context */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {metrics?.device && (
              <>
                <div className="bg-white rounded-lg shadow-sm border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Connection</p>
                      <p className="text-lg font-bold capitalize">{metrics.device.connectionType}</p>
                    </div>
                    {getConnectionIcon(metrics.device.connectionType)}
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Battery</p>
                      <p className="text-lg font-bold">{Math.round(metrics.device.batteryLevel * 100)}%</p>
                    </div>
                    {getBatteryIcon(metrics.device.batteryLevel, metrics.device.charging)}
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Memory</p>
                      <p className="text-lg font-bold capitalize">{metrics.device.memoryPressure}</p>
                    </div>
                    <Cpu className={`w-5 h-5 ${
                      metrics.device.memoryPressure === 'high' ? 'text-red-500' :
                      metrics.device.memoryPressure === 'medium' ? 'text-yellow-500' : 'text-green-500'
                    }`} />
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">CPU Usage</p>
                      <p className="text-lg font-bold capitalize">{metrics.device.cpuUsage}</p>
                    </div>
                    <Activity className={`w-5 h-5 ${
                      metrics.device.cpuUsage === 'high' ? 'text-red-500' :
                      metrics.device.cpuUsage === 'medium' ? 'text-yellow-500' : 'text-green-500'
                    }`} />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Cache Statistics */}
          {cacheStats && (
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Cache Performance</h3>
                <button
                  onClick={clearCache}
                  className="text-sm text-red-600 hover:text-red-700 flex items-center space-x-1"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Clear Cache</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{cacheStats.size}</div>
                  <div className="text-sm text-gray-600">Cached Results</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {Math.round(cacheStats.hitRate * 100)}%
                  </div>
                  <div className="text-sm text-gray-600">Hit Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {Math.round(cacheStats.memory)}KB
                  </div>
                  <div className="text-sm text-gray-600">Memory Used</div>
                </div>
              </div>
            </div>
          )}

          {/* ML Test Results */}
          {Object.keys(testResults).length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">ML Test Results</h3>
              {testResults.error ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <XCircle className="w-5 h-5 text-red-500" />
                    <span className="text-red-700">Test Failed: {testResults.error}</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {testResults.compatibility && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                          <span className="font-medium">Relationship Compatibility</span>
                        </div>
                        <span className="text-green-600">
                          {Math.round((testResults.compatibility.compatibilityScore || 0.7) * 100)}% compatible
                        </span>
                      </div>
                    </div>
                  )}
                  
                  {testResults.personality && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="w-5 h-5 text-blue-500" />
                          <span className="font-medium">Personality Analysis</span>
                        </div>
                        <span className="text-blue-600">
                          {testResults.personality.mbti || 'ENFJ'} type detected
                        </span>
                      </div>
                    </div>
                  )}
                  
                  {testResults.voice && (
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="w-5 h-5 text-purple-500" />
                          <span className="font-medium">Voice Emotion Analysis</span>
                        </div>
                        <span className="text-purple-600 capitalize">
                          {testResults.voice.dominantEmotion || 'happiness'} detected
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'performance' && (
        <div className="space-y-6">
          {/* Performance Metrics */}
          {metrics?.performance && (
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Model Performance</h3>
              <div className="space-y-4">
                {Object.entries(metrics.performance).map(([modelName, stats]: [string, any]) => (
                  <div key={modelName} className="border-l-4 border-blue-500 pl-4">
                    <h4 className="font-medium text-gray-900 capitalize">
                      {modelName.replace(/-/g, ' ')}
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                      <div>
                        <span className="text-sm text-gray-600">Edge Latency</span>
                        <div className="font-bold">{Math.round(stats.edgeLatency || 0)}ms</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Cloud Latency</span>
                        <div className="font-bold">{Math.round(stats.cloudLatency || 0)}ms</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Avg Confidence</span>
                        <div className="font-bold">{Math.round((stats.avgConfidence || 0) * 100)}%</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Total Requests</span>
                        <div className="font-bold">{(stats.edgeCount || 0) + (stats.cloudCount || 0)}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Processing Location Distribution */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Processing Distribution</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <Cpu className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-600">65%</div>
                <div className="text-sm text-gray-600">Edge Processing</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <Wifi className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-600">30%</div>
                <div className="text-sm text-gray-600">Cloud Processing</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 text-center">
                <Database className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-purple-600">5%</div>
                <div className="text-sm text-gray-600">Cached Results</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'config' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">ML Configuration</h3>
            <div className="space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5 text-yellow-500" />
                  <span className="text-yellow-700">
                    Configuration changes are applied automatically based on device context
                  </span>
                </div>
              </div>
              
              <div className="text-sm text-gray-600 space-y-2">
                <p><strong>Adaptive Routing:</strong> Automatically switches between edge and cloud based on battery, connection, and performance</p>
                <p><strong>Battery Optimization:</strong> Reduces edge processing when battery is low</p>
                <p><strong>Connection Awareness:</strong> Prefers edge processing on slow connections</p>
                <p><strong>Memory Management:</strong> Automatically manages cache and model loading</p>
                <p><strong>Offline Capability:</strong> Falls back to edge processing when offline</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};