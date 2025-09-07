/**
 * Performance Benchmarker Component
 * 
 * Comprehensive performance analysis with benchmarking, optimization recommendations,
 * and real-time monitoring capabilities.
 */

import React, { useState, useEffect } from 'react';
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import {
  Zap, Clock, TrendingUp, TrendingDown, AlertTriangle, CheckCircle,
  Monitor, Cpu, HardDrive, Wifi, Eye, Settings, Download, RefreshCw,
  Target, BarChart3, Activity, Gauge
} from 'lucide-react';

interface PerformanceMetrics {
  overall: {
    score: number;
    grade: 'A' | 'B' | 'C' | 'D' | 'F';
    recommendations: string[];
  };
  webVitals: {
    lcp: number; // Largest Contentful Paint
    fid: number; // First Input Delay
    cls: number; // Cumulative Layout Shift
    fcp: number; // First Contentful Paint
    ttfb: number; // Time to First Byte
  };
  loadTimes: {
    domContentLoaded: number;
    loadComplete: number;
    firstPaint: number;
    firstContentfulPaint: number;
  };
  resourceMetrics: {
    totalSize: number;
    totalRequests: number;
    cacheHitRate: number;
    compressionRatio: number;
  };
  runtimeMetrics: {
    jsHeapSize: number;
    jsExecutionTime: number;
    layoutThrashing: number;
    longTasks: number;
  };
  networkMetrics: {
    bandwidth: number;
    latency: number;
    packetLoss: number;
    connectionType: string;
  };
  benchmarks: BenchmarkResult[];
  trends: PerformanceTrend[];
  optimizations: OptimizationRecommendation[];
}

interface BenchmarkResult {
  name: string;
  type: 'load' | 'interaction' | 'rendering' | 'memory';
  duration: number;
  iterations: number;
  score: number;
  baseline: number;
  trend: 'improving' | 'stable' | 'degrading';
  details: {
    min: number;
    max: number;
    median: number;
    p95: number;
    p99: number;
  };
}

interface PerformanceTrend {
  timestamp: Date;
  overallScore: number;
  lcp: number;
  fid: number;
  cls: number;
  loadTime: number;
  memoryUsage: number;
}

interface OptimizationRecommendation {
  category: 'critical' | 'high' | 'medium' | 'low';
  type: 'code' | 'network' | 'rendering' | 'memory';
  title: string;
  description: string;
  impact: number; // Expected improvement in score
  effort: 'low' | 'medium' | 'high';
  resources: string[];
  implementation: string[];
}

const COLORS = {
  excellent: '#22c55e',  // 90-100
  good: '#3b82f6',       // 75-89
  fair: '#f59e0b',       // 50-74
  poor: '#ef4444'        // 0-49
};

const WEB_VITALS_THRESHOLDS = {
  lcp: { good: 2500, poor: 4000 },
  fid: { good: 100, poor: 300 },
  cls: { good: 0.1, poor: 0.25 },
  fcp: { good: 1800, poor: 3000 },
  ttfb: { good: 600, poor: 1500 }
};

const PerformanceBenchmarker: React.FC = () => {
  const [performanceData, setPerformanceData] = useState<PerformanceMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedView, setSelectedView] = useState<'overview' | 'vitals' | 'benchmarks' | 'trends' | 'optimizations'>('overview');
  const [isMonitoring, setIsMonitoring] = useState(false);

  useEffect(() => {
    loadPerformanceData();
    
    // Set up real-time monitoring
    if (isMonitoring) {
      const interval = setInterval(loadPerformanceData, 10000); // Update every 10 seconds
      return () => clearInterval(interval);
    }
  }, [isMonitoring]);

  const loadPerformanceData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Simulate loading performance data from multiple sources
      const mockData = generateMockPerformanceData();
      setPerformanceData(mockData);
    } catch (err) {
      setError('Failed to load performance data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateMockPerformanceData = (): PerformanceMetrics => {
    return {
      overall: {
        score: 78,
        grade: 'B',
        recommendations: [
          'Optimize largest contentful paint',
          'Reduce JavaScript execution time',
          'Improve caching strategy'
        ]
      },
      webVitals: {
        lcp: 2850, // ms
        fid: 85,   // ms
        cls: 0.08, // score
        fcp: 1950, // ms
        ttfb: 450  // ms
      },
      loadTimes: {
        domContentLoaded: 1200,
        loadComplete: 3400,
        firstPaint: 1180,
        firstContentfulPaint: 1950
      },
      resourceMetrics: {
        totalSize: 2.4, // MB
        totalRequests: 45,
        cacheHitRate: 85.2, // %
        compressionRatio: 72.1 // %
      },
      runtimeMetrics: {
        jsHeapSize: 12.8, // MB
        jsExecutionTime: 890, // ms
        layoutThrashing: 3,
        longTasks: 2
      },
      networkMetrics: {
        bandwidth: 12.5, // Mbps
        latency: 45, // ms
        packetLoss: 0.1, // %
        connectionType: '4g'
      },
      benchmarks: [
        {
          name: 'Page Load Performance',
          type: 'load',
          duration: 2850,
          iterations: 100,
          score: 82,
          baseline: 3000,
          trend: 'improving',
          details: {
            min: 2100,
            max: 4200,
            median: 2850,
            p95: 3800,
            p99: 4100
          }
        },
        {
          name: 'Dashboard Interaction',
          type: 'interaction',
          duration: 120,
          iterations: 50,
          score: 75,
          baseline: 150,
          trend: 'stable',
          details: {
            min: 45,
            max: 280,
            median: 120,
            p95: 220,
            p99: 250
          }
        },
        {
          name: 'Chart Rendering',
          type: 'rendering',
          duration: 85,
          iterations: 75,
          score: 88,
          baseline: 100,
          trend: 'improving',
          details: {
            min: 35,
            max: 150,
            median: 85,
            p95: 135,
            p99: 145
          }
        }
      ],
      trends: Array.from({ length: 30 }, (_, i) => ({
        timestamp: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000),
        overallScore: 75 + Math.random() * 10,
        lcp: 2500 + Math.random() * 800,
        fid: 70 + Math.random() * 60,
        cls: 0.05 + Math.random() * 0.1,
        loadTime: 2800 + Math.random() * 800,
        memoryUsage: 10 + Math.random() * 5
      })),
      optimizations: [
        {
          category: 'critical',
          type: 'rendering',
          title: 'Optimize Largest Contentful Paint',
          description: 'LCP is currently 2.85s, above the recommended 2.5s threshold. Consider optimizing hero images and critical rendering path.',
          impact: 12,
          effort: 'medium',
          resources: ['hero-image.jpg', 'critical.css'],
          implementation: [
            'Implement image optimization and WebP format',
            'Preload critical resources',
            'Optimize critical CSS delivery'
          ]
        },
        {
          category: 'high',
          type: 'memory',
          title: 'Reduce Memory Usage',
          description: 'JavaScript heap size is 12.8MB with potential memory leaks detected in chat components.',
          impact: 8,
          effort: 'high',
          resources: ['ChatComponent.tsx', 'MessageList.tsx'],
          implementation: [
            'Fix memory leaks in WebSocket connections',
            'Implement proper cleanup in useEffect',
            'Optimize large data structures'
          ]
        },
        {
          category: 'medium',
          type: 'network',
          title: 'Improve Caching Strategy',
          description: 'Cache hit rate is 85.2%, can be improved to 90%+ with better caching headers.',
          impact: 5,
          effort: 'low',
          resources: ['nginx.conf', 'service-worker.js'],
          implementation: [
            'Configure long-term caching for static assets',
            'Implement service worker caching',
            'Optimize CDN cache policies'
          ]
        }
      ]
    };
  };

  const getScoreColor = (score: number): string => {
    if (score >= 90) return COLORS.excellent;
    if (score >= 75) return COLORS.good;
    if (score >= 50) return COLORS.fair;
    return COLORS.poor;
  };

  const getWebVitalColor = (metric: keyof typeof WEB_VITALS_THRESHOLDS, value: number): string => {
    const thresholds = WEB_VITALS_THRESHOLDS[metric];
    if (value <= thresholds.good) return COLORS.excellent;
    if (value <= thresholds.poor) return COLORS.fair;
    return COLORS.poor;
  };

  const formatMetric = (value: number, unit: string): string => {
    if (unit === 'ms' && value >= 1000) {
      return `${(value / 1000).toFixed(2)}s`;
    }
    return `${value.toFixed(value < 10 ? 2 : 0)}${unit}`;
  };

  const renderOverview = () => {
    if (!performanceData) return null;

    return (
      <div className="space-y-6">
        {/* Performance Score Card */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Overall Performance Score</h3>
              <p className="text-sm text-gray-600">Based on Core Web Vitals and custom benchmarks</p>
            </div>
            <div className="text-center">
              <div 
                className="text-6xl font-bold mb-2"
                style={{ color: getScoreColor(performanceData.overall.score) }}
              >
                {performanceData.overall.score}
              </div>
              <div 
                className="text-xl font-semibold px-4 py-2 rounded-full text-white"
                style={{ backgroundColor: getScoreColor(performanceData.overall.score) }}
              >
                Grade {performanceData.overall.grade}
              </div>
            </div>
          </div>
        </div>

        {/* Core Web Vitals */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {Object.entries(performanceData.webVitals).map(([key, value]) => {
            const upperKey = key.toUpperCase();
            const color = getWebVitalColor(key as keyof typeof WEB_VITALS_THRESHOLDS, value);
            const unit = key === 'cls' ? '' : 'ms';
            
            return (
              <div key={key} className="bg-white rounded-lg shadow p-4">
                <div className="text-center">
                  <div className="text-xs font-medium text-gray-600 mb-1">{upperKey}</div>
                  <div 
                    className="text-2xl font-bold mb-2"
                    style={{ color }}
                  >
                    {formatMetric(value, unit)}
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${Math.min(100, (value / (WEB_VITALS_THRESHOLDS[key as keyof typeof WEB_VITALS_THRESHOLDS]?.poor || value)) * 100)}%`,
                        backgroundColor: color
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Performance Metrics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Load Times */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Load Times</h3>
            <div className="space-y-3">
              {Object.entries(performanceData.loadTimes).map(([key, value]) => (
                <div key={key} className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                  <span className="text-sm font-medium">
                    {formatMetric(value, 'ms')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Resource Metrics */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Resource Metrics</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Size</span>
                <span className="text-sm font-medium">{performanceData.resourceMetrics.totalSize}MB</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Requests</span>
                <span className="text-sm font-medium">{performanceData.resourceMetrics.totalRequests}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Cache Hit Rate</span>
                <span className="text-sm font-medium">{performanceData.resourceMetrics.cacheHitRate}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Compression Ratio</span>
                <span className="text-sm font-medium">{performanceData.resourceMetrics.compressionRatio}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Trends Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Trends (30 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData.trends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="timestamp" 
                tickFormatter={(timestamp) => new Date(timestamp).toLocaleDateString()}
              />
              <YAxis yAxisId="score" domain={[0, 100]} />
              <YAxis yAxisId="lcp" orientation="right" />
              <Tooltip 
                labelFormatter={(timestamp) => new Date(timestamp).toLocaleString()}
                formatter={(value: number, name: string) => [
                  typeof value === 'number' ? value.toFixed(1) : value,
                  name
                ]}
              />
              <Legend />
              <Line 
                yAxisId="score"
                type="monotone" 
                dataKey="overallScore" 
                stroke={COLORS.good} 
                strokeWidth={3}
                name="Overall Score"
              />
              <Line 
                yAxisId="lcp"
                type="monotone" 
                dataKey="lcp" 
                stroke={COLORS.fair} 
                strokeWidth={2}
                name="LCP (ms)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const renderBenchmarks = () => {
    if (!performanceData) return null;

    return (
      <div className="space-y-6">
        {performanceData.benchmarks.map(benchmark => (
          <div key={benchmark.name} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900">{benchmark.name}</h3>
                <p className="text-sm text-gray-600">
                  {benchmark.iterations} iterations • Type: {benchmark.type}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <div 
                    className="text-2xl font-bold"
                    style={{ color: getScoreColor(benchmark.score) }}
                  >
                    {benchmark.score}
                  </div>
                  <div className="text-xs text-gray-500">Score</div>
                </div>
                <div className="flex items-center">
                  {benchmark.trend === 'improving' && (
                    <TrendingUp className="h-5 w-5 text-green-500" />
                  )}
                  {benchmark.trend === 'degrading' && (
                    <TrendingDown className="h-5 w-5 text-red-500" />
                  )}
                  {benchmark.trend === 'stable' && (
                    <Activity className="h-5 w-5 text-blue-500" />
                  )}
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 text-center">
              <div>
                <div className="text-lg font-semibold">{formatMetric(benchmark.details.min, 'ms')}</div>
                <div className="text-xs text-gray-500">Min</div>
              </div>
              <div>
                <div className="text-lg font-semibold">{formatMetric(benchmark.details.median, 'ms')}</div>
                <div className="text-xs text-gray-500">Median</div>
              </div>
              <div>
                <div className="text-lg font-semibold">{formatMetric(benchmark.details.max, 'ms')}</div>
                <div className="text-xs text-gray-500">Max</div>
              </div>
              <div>
                <div className="text-lg font-semibold">{formatMetric(benchmark.details.p95, 'ms')}</div>
                <div className="text-xs text-gray-500">95th %ile</div>
              </div>
              <div>
                <div className="text-lg font-semibold">{formatMetric(benchmark.details.p99, 'ms')}</div>
                <div className="text-xs text-gray-500">99th %ile</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderOptimizations = () => {
    if (!performanceData) return null;

    const getCategoryColor = (category: string) => {
      switch (category) {
        case 'critical': return 'bg-red-100 text-red-800 border-red-200';
        case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
        case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
        default: return 'bg-gray-100 text-gray-800 border-gray-200';
      }
    };

    const getEffortColor = (effort: string) => {
      switch (effort) {
        case 'low': return 'text-green-600';
        case 'medium': return 'text-yellow-600';
        case 'high': return 'text-red-600';
        default: return 'text-gray-600';
      }
    };

    return (
      <div className="space-y-6">
        {performanceData.optimizations.map((opt, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-medium text-gray-900">{opt.title}</h3>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCategoryColor(opt.category)}`}>
                    {opt.category.toUpperCase()}
                  </span>
                </div>
                <p className="text-gray-700 mb-3">{opt.description}</p>
                
                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center">
                    <Target className="h-4 w-4 text-green-500 mr-1" />
                    <span>Impact: +{opt.impact} points</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className={`h-4 w-4 mr-1 ${getEffortColor(opt.effort)}`} />
                    <span className={getEffortColor(opt.effort)}>
                      Effort: {opt.effort}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-gray-500">Type: {opt.type}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <h4 className="font-medium text-gray-900 mb-2">Implementation Steps:</h4>
              <ul className="space-y-1">
                {opt.implementation.map((step, stepIndex) => (
                  <li key={stepIndex} className="text-sm text-gray-700 flex items-start">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    {step}
                  </li>
                ))}
              </ul>
              
              {opt.resources.length > 0 && (
                <div className="mt-3">
                  <h5 className="font-medium text-gray-900 text-sm mb-1">Affected Resources:</h5>
                  <div className="flex flex-wrap gap-2">
                    {opt.resources.map((resource, resourceIndex) => (
                      <span 
                        key={resourceIndex}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-gray-100 text-gray-800"
                      >
                        {resource}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderViewContent = () => {
    switch (selectedView) {
      case 'overview':
        return renderOverview();
      case 'vitals':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Core Web Vitals Deep Dive</h3>
            <p className="text-gray-600">Detailed Web Vitals analysis coming soon...</p>
          </div>
        );
      case 'benchmarks':
        return renderBenchmarks();
      case 'trends':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Trends Analysis</h3>
            <p className="text-gray-600">Advanced trend analysis coming soon...</p>
          </div>
        );
      case 'optimizations':
        return renderOptimizations();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Zap className="h-6 w-6 mr-3" />
            Performance Benchmarker
          </h2>
          <p className="text-gray-600">
            Comprehensive performance analysis and optimization recommendations
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsMonitoring(!isMonitoring)}
            className={`flex items-center px-4 py-2 rounded-lg ${
              isMonitoring 
                ? 'bg-red-600 text-white hover:bg-red-700' 
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            <Monitor className="h-4 w-4 mr-2" />
            {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
          </button>
          
          <button
            onClick={loadPerformanceData}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Run Benchmark
          </button>
          
          <button className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: BarChart3 },
            { id: 'vitals', name: 'Web Vitals', icon: Gauge },
            { id: 'benchmarks', name: 'Benchmarks', icon: Target },
            { id: 'trends', name: 'Trends', icon: TrendingUp },
            { id: 'optimizations', name: 'Optimizations', icon: Settings }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedView(tab.id as any)}
                className={`${
                  selectedView === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Real-time Status */}
      {isMonitoring && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></div>
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-800">
                Real-time performance monitoring is active. Data updates every 10 seconds.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      {loading && !performanceData ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <AlertTriangle className="h-5 w-5 text-red-400 mr-3 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Error Loading Performance Data</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        </div>
      ) : (
        renderViewContent()
      )}
    </div>
  );
};

export default PerformanceBenchmarker;