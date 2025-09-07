/**
 * Comprehensive Testing Analysis Dashboard
 * 
 * React component for visualizing AI-powered testing insights,
 * bug analysis, and system health metrics.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, ScatterChart, Scatter 
} from 'recharts';
import {
  AlertTriangle, Activity, TrendingUp, TrendingDown,
  Brain, Bug, Users, Clock, Target, Zap,
  CheckCircle, XCircle, AlertCircle, Info
} from 'lucide-react';

import AITestingAnalysisSystem, { TestResult, BugAnalysis } from './AITestingAnalysisSystem';
import TestManagementIntegration, { TestSession } from './TestManagementIntegration';
import ConsoleLogAnalyzer from './ConsoleLogAnalyzer';
import UserBehaviorAnalyzer from './UserBehaviorAnalyzer';

interface DashboardState {
  currentSession: TestSession | null;
  recentSessions: TestSession[];
  realTimeMetrics: {
    testsRunning: number;
    totalTests: number;
    passRate: number;
    criticalBugs: number;
    aiWorkflowHealth: number;
  };
  analysisResults: {
    bugs: BugAnalysis[];
    patterns: any[];
    recommendations: string[];
    agenticImpacts: any[];
  } | null;
  logAnalysis: any;
  behaviorAnalysis: any;
  loading: boolean;
  error: string | null;
}

const COLORS = {
  primary: '#3b82f6',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#06b6d4',
  purple: '#8b5cf6'
};

const TestingDashboard: React.FC = () => {
  const [state, setState] = useState<DashboardState>({
    currentSession: null,
    recentSessions: [],
    realTimeMetrics: {
      testsRunning: 0,
      totalTests: 0,
      passRate: 0,
      criticalBugs: 0,
      aiWorkflowHealth: 0
    },
    analysisResults: null,
    logAnalysis: null,
    behaviorAnalysis: null,
    loading: false,
    error: null
  });

  const [selectedTab, setSelectedTab] = useState<'overview' | 'bugs' | 'patterns' | 'behavior' | 'logs'>('overview');
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Initialize systems
  const [systems] = useState(() => ({
    analysisSystem: new AITestingAnalysisSystem(),
    testManagement: new TestManagementIntegration(),
    logAnalyzer: new ConsoleLogAnalyzer(),
    behaviorAnalyzer: new UserBehaviorAnalyzer()
  }));

  /**
   * Load dashboard data
   */
  const loadDashboardData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      // Load recent test sessions
      const recentSessions = await loadRecentTestSessions();
      const currentSession = recentSessions[0] || null;

      // Load real-time metrics
      const realTimeMetrics = await loadRealTimeMetrics();

      // Load analysis results if we have a current session
      let analysisResults = null;
      if (currentSession?.analysis) {
        analysisResults = currentSession.analysis;
      }

      setState(prev => ({
        ...prev,
        currentSession,
        recentSessions,
        realTimeMetrics,
        analysisResults,
        loading: false
      }));

    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setState(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to load dashboard data'
      }));
    }
  }, []);

  /**
   * Load recent test sessions
   */
  const loadRecentTestSessions = async (): Promise<TestSession[]> => {
    // Mock data for demonstration - would load from actual storage
    return [
      {
        id: `session-${Date.now()}`,
        startTime: new Date(Date.now() - 3600000), // 1 hour ago
        endTime: new Date(),
        config: {
          testSuite: 'all',
          environment: 'development',
          coverage: true,
          parallel: true,
          retryCount: 2,
          aiAnalysis: true
        },
        results: Array.from({ length: 156 }, (_, i) => ({
          id: `test-${i}`,
          testName: `Test ${i + 1}`,
          status: Math.random() > 0.15 ? 'passed' : Math.random() > 0.5 ? 'failed' : 'skipped',
          duration: Math.random() * 5000,
          timestamp: new Date(),
          metadata: {}
        })) as TestResult[],
        analysis: {
          bugs: Array.from({ length: 12 }, (_, i) => ({
            id: `bug-${i}`,
            testId: `test-${i}`,
            category: ['critical', 'high', 'medium', 'low'][Math.floor(Math.random() * 4)] as any,
            priority: Math.random() * 100,
            rootCause: `Root cause ${i + 1}`,
            impact: `Impact description ${i + 1}`,
            fixSuggestions: [`Fix suggestion ${i + 1}`],
            relatedIssues: [],
            confidence: Math.random() * 100,
            agenticImpact: Math.random() * 100
          })) as BugAnalysis[],
          patterns: [
            { pattern: 'Authentication timeout', frequency: 8, category: 'error' },
            { pattern: 'API rate limiting', frequency: 5, category: 'warning' },
            { pattern: 'Memory leak in AI processing', frequency: 3, category: 'critical' }
          ],
          recommendations: [
            'Optimize authentication flow timeout handling',
            'Implement better API rate limit management',
            'Review AI processing memory allocation',
            'Add more comprehensive error boundaries',
            'Improve test data cleanup procedures'
          ]
        }
      }
    ];
  };

  /**
   * Load real-time metrics
   */
  const loadRealTimeMetrics = async () => {
    // Mock real-time metrics - would connect to actual monitoring
    return {
      testsRunning: Math.floor(Math.random() * 10),
      totalTests: 156,
      passRate: 85.3 + Math.random() * 5,
      criticalBugs: 2 + Math.floor(Math.random() * 3),
      aiWorkflowHealth: 78 + Math.random() * 15
    };
  };

  /**
   * Execute new test session
   */
  const executeTestSession = async () => {
    setState(prev => ({ ...prev, loading: true }));

    try {
      const config = {
        testSuite: 'all' as const,
        environment: 'development' as const,
        coverage: true,
        parallel: true,
        retryCount: 2,
        aiAnalysis: true
      };

      const session = await systems.testManagement.executeTestSuite(config);
      
      setState(prev => ({
        ...prev,
        currentSession: session,
        recentSessions: [session, ...prev.recentSessions.slice(0, 9)],
        loading: false
      }));

      // Refresh metrics after test completion
      setTimeout(loadDashboardData, 2000);

    } catch (error) {
      console.error('Test execution failed:', error);
      setState(prev => ({
        ...prev,
        loading: false,
        error: 'Test execution failed'
      }));
    }
  };

  // Auto-refresh effect
  useEffect(() => {
    loadDashboardData();
    
    if (autoRefresh) {
      const interval = setInterval(loadDashboardData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [loadDashboardData, autoRefresh, refreshInterval]);

  /**
   * Render metric card
   */
  const renderMetricCard = (
    title: string,
    value: number | string,
    icon: React.ReactNode,
    color: string,
    trend?: { value: number; positive: boolean }
  ) => (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {trend && (
            <div className={`flex items-center mt-2 text-sm ${
              trend.positive ? 'text-green-600' : 'text-red-600'
            }`}>
              {trend.positive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              <span className="ml-1">{Math.abs(trend.value)}%</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  /**
   * Render bug analysis section
   */
  const renderBugAnalysis = () => {
    if (!state.analysisResults?.bugs.length) return null;

    const bugs = state.analysisResults.bugs;
    const criticalBugs = bugs.filter(b => b.category === 'critical');
    const highImpactBugs = bugs.filter(b => b.agenticImpact > 70);

    const priorityData = [
      { name: 'Critical', value: bugs.filter(b => b.category === 'critical').length, color: COLORS.danger },
      { name: 'High', value: bugs.filter(b => b.category === 'high').length, color: COLORS.warning },
      { name: 'Medium', value: bugs.filter(b => b.category === 'medium').length, color: COLORS.info },
      { name: 'Low', value: bugs.filter(b => b.category === 'low').length, color: COLORS.success }
    ];

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Priority Distribution */}
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold mb-4">Bug Priority Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Agentic Impact vs Confidence */}
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold mb-4">Bug Impact vs Confidence</h3>
            <ResponsiveContainer width="100%" height={250}>
              <ScatterChart data={bugs.slice(0, 20)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="confidence" 
                  domain={[0, 100]}
                  name="Confidence"
                  unit="%"
                />
                <YAxis 
                  dataKey="agenticImpact" 
                  domain={[0, 100]}
                  name="Agentic Impact"
                  unit="%"
                />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter dataKey="priority" fill={COLORS.primary} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Critical Bugs List */}
        {criticalBugs.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <AlertTriangle className="text-red-500 mr-2" size={20} />
              Critical Bugs ({criticalBugs.length})
            </h3>
            <div className="space-y-3">
              {criticalBugs.slice(0, 5).map((bug) => (
                <div key={bug.id} className="border-l-4 border-red-500 pl-4 py-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">{bug.testId}</p>
                      <p className="text-sm text-gray-600">{bug.rootCause}</p>
                      <p className="text-sm text-gray-500 mt-1">{bug.impact}</p>
                    </div>
                    <div className="flex space-x-2 text-xs">
                      <span className="bg-red-100 text-red-800 px-2 py-1 rounded">
                        Priority: {bug.priority.toFixed(0)}
                      </span>
                      <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded">
                        AI Impact: {bug.agenticImpact.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  {bug.fixSuggestions.length > 0 && (
                    <div className="mt-2 text-sm">
                      <strong>Fix Suggestions:</strong>
                      <ul className="list-disc list-inside ml-4 text-gray-600">
                        {bug.fixSuggestions.slice(0, 2).map((suggestion, idx) => (
                          <li key={idx}>{suggestion}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* High Agentic Impact Bugs */}
        {highImpactBugs.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Brain className="text-purple-500 mr-2" size={20} />
              High AI Workflow Impact ({highImpactBugs.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {highImpactBugs.slice(0, 6).map((bug) => (
                <div key={bug.id} className="border border-purple-200 rounded p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900">{bug.testId}</h4>
                    <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                      {bug.agenticImpact.toFixed(0)}% Impact
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{bug.impact}</p>
                  <div className="text-xs text-gray-500">
                    Confidence: {bug.confidence.toFixed(0)}% | Priority: {bug.priority.toFixed(0)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  /**
   * Render pattern analysis section
   */
  const renderPatternAnalysis = () => {
    if (!state.analysisResults?.patterns.length) return null;

    const patterns = state.analysisResults.patterns;
    
    const patternChartData = patterns.slice(0, 8).map(p => ({
      name: p.pattern.length > 30 ? p.pattern.substring(0, 30) + '...' : p.pattern,
      frequency: p.frequency,
      category: p.category
    }));

    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold mb-4">Pattern Frequency Analysis</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={patternChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                angle={-45}
                textAnchor="end"
                height={100}
                fontSize={12}
              />
              <YAxis />
              <Tooltip />
              <Bar dataKey="frequency" fill={COLORS.primary} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {patterns.slice(0, 6).map((pattern, index) => (
            <div key={index} className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-medium text-gray-900">{pattern.pattern}</h4>
                <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  {pattern.frequency}x
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">
                Category: <span className="font-medium">{pattern.category}</span>
              </p>
              {pattern.recommendation && (
                <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded">
                  <strong>Recommendation:</strong> {pattern.recommendation}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  /**
   * Render main dashboard content
   */
  const renderTabContent = () => {
    switch (selectedTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            {/* Metrics Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              {renderMetricCard(
                'Total Tests',
                state.realTimeMetrics.totalTests,
                <Target size={24} className="text-white" />,
                'bg-blue-500'
              )}
              {renderMetricCard(
                'Pass Rate',
                `${state.realTimeMetrics.passRate.toFixed(1)}%`,
                <CheckCircle size={24} className="text-white" />,
                'bg-green-500',
                { value: 2.3, positive: true }
              )}
              {renderMetricCard(
                'Critical Bugs',
                state.realTimeMetrics.criticalBugs,
                <Bug size={24} className="text-white" />,
                'bg-red-500'
              )}
              {renderMetricCard(
                'AI Health Score',
                `${state.realTimeMetrics.aiWorkflowHealth.toFixed(0)}%`,
                <Brain size={24} className="text-white" />,
                'bg-purple-500'
              )}
              {renderMetricCard(
                'Tests Running',
                state.realTimeMetrics.testsRunning,
                <Activity size={24} className="text-white" />,
                'bg-yellow-500'
              )}
            </div>

            {/* Recent Test Sessions */}
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-lg font-semibold mb-4">Recent Test Sessions</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full table-auto">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Session ID</th>
                      <th className="text-left py-2">Duration</th>
                      <th className="text-left py-2">Tests</th>
                      <th className="text-left py-2">Pass Rate</th>
                      <th className="text-left py-2">Critical Issues</th>
                      <th className="text-left py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.recentSessions.slice(0, 10).map((session) => {
                      const passRate = session.results.length > 0 ? 
                        (session.results.filter(r => r.status === 'passed').length / session.results.length * 100) : 0;
                      const criticalIssues = session.analysis?.bugs.filter(b => b.category === 'critical').length || 0;
                      
                      return (
                        <tr key={session.id} className="border-b hover:bg-gray-50">
                          <td className="py-2 font-mono text-sm">{session.id.substring(0, 12)}...</td>
                          <td className="py-2">
                            {session.endTime ? 
                              `${Math.round((session.endTime.getTime() - session.startTime.getTime()) / 60000)}m` : 
                              'Running...'
                            }
                          </td>
                          <td className="py-2">{session.results.length}</td>
                          <td className="py-2">
                            <span className={`px-2 py-1 rounded text-sm ${
                              passRate >= 90 ? 'bg-green-100 text-green-800' :
                              passRate >= 75 ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {passRate.toFixed(1)}%
                            </span>
                          </td>
                          <td className="py-2">
                            {criticalIssues > 0 ? (
                              <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-sm">
                                {criticalIssues}
                              </span>
                            ) : (
                              <span className="text-green-600">None</span>
                            )}
                          </td>
                          <td className="py-2">
                            {session.endTime ? (
                              <CheckCircle className="text-green-500" size={16} />
                            ) : (
                              <Clock className="text-yellow-500" size={16} />
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recommendations */}
            {state.analysisResults?.recommendations && (
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <h3 className="text-lg font-semibold mb-4">AI Recommendations</h3>
                <div className="space-y-3">
                  {state.analysisResults.recommendations.slice(0, 5).map((rec, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <Info className="text-blue-500 mt-0.5 flex-shrink-0" size={16} />
                      <p className="text-sm text-gray-700">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'bugs':
        return renderBugAnalysis();

      case 'patterns':
        return renderPatternAnalysis();

      case 'behavior':
        return (
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold mb-4">User Behavior Analysis</h3>
            <p className="text-gray-600">User behavior analysis coming soon...</p>
          </div>
        );

      case 'logs':
        return (
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold mb-4">Log Analysis</h3>
            <p className="text-gray-600">Console log analysis coming soon...</p>
          </div>
        );

      default:
        return null;
    }
  };

  if (state.loading && !state.currentSession) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading testing dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Brain className="text-blue-500 mr-3" size={32} />
              <h1 className="text-xl font-bold text-gray-900">
                HeartConnect AI Testing Dashboard
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-600">Auto Refresh</span>
                </label>
              </div>
              <button
                onClick={executeTestSession}
                disabled={state.loading}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
              >
                <Zap size={16} />
                <span>Run Tests</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex space-x-8 py-4">
          {[
            { id: 'overview', name: 'Overview', icon: Activity },
            { id: 'bugs', name: 'Bug Analysis', icon: Bug },
            { id: 'patterns', name: 'Patterns', icon: TrendingUp },
            { id: 'behavior', name: 'User Behavior', icon: Users },
            { id: 'logs', name: 'Logs', icon: AlertCircle }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id as any)}
                className={`flex items-center space-x-2 px-3 py-2 font-medium text-sm rounded-lg transition-colors ${
                  selectedTab === tab.id
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon size={16} />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {state.error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <XCircle className="text-red-500 mr-2" size={16} />
              <p className="text-red-800">{state.error}</p>
            </div>
          </div>
        )}

        {renderTabContent()}
      </div>
    </div>
  );
};

export default TestingDashboard;