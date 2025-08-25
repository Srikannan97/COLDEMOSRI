import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../auth/AuthProvider';
import { useMatchmakingMetrics } from '../../hooks/useMatchmakingMetrics';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ScatterPlot,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import {
  ChartBarIcon,
  HeartIcon,
  TrendingUpIcon,
  UserGroupIcon,
  BeakerIcon,
  ChatBubbleLeftRightIcon,
  EyeIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowTrendingUpIcon,
  CpuChipIcon,
  SparklesIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import { Card } from '../ui/card';
import { Tabs } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Button } from '../ui/button';

interface MatchmakingSuccessMetricsProps {
  className?: string;
  timeframe?: '7d' | '30d' | '90d' | '180d' | '1y' | 'all';
  showExport?: boolean;
}

interface SuccessMetrics {
  totalMatches: number;
  successfulMatches: number;
  successRate: number;
  averageResponseTime: number;
  userSatisfactionScore: number;
  retentionRate: number;
}

interface CohortData {
  cohort: string;
  users: number;
  retention1w: number;
  retention1m: number;
  retention3m: number;
  retention6m: number;
  successRate: number;
}

interface ABTest {
  id: string;
  name: string;
  status: 'running' | 'completed' | 'paused';
  startDate: Date;
  endDate?: Date;
  variants: Array<{
    name: string;
    participants: number;
    conversionRate: number;
    successRate: number;
  }>;
  significance: number;
  winner?: string;
}

interface SuccessFactors {
  factor: string;
  correlation: number;
  impact: 'high' | 'medium' | 'low';
  trend: 'increasing' | 'stable' | 'decreasing';
}

interface PredictiveInsight {
  id: string;
  type: 'success_probability' | 'match_quality' | 'user_churn' | 'engagement';
  title: string;
  prediction: number;
  confidence: number;
  factors: string[];
  recommendation: string;
  impact: 'high' | 'medium' | 'low';
}

interface SuccessStory {
  id: string;
  anonymizedData: {
    matchDate: Date;
    relationshipDuration: number;
    compatibilityScore: number;
    successFactors: string[];
  };
  outcome: 'engaged' | 'married' | 'long_term_relationship' | 'ongoing';
  aggregatedMetrics: Record<string, number>;
}

const MatchmakingSuccessMetrics: React.FC<MatchmakingSuccessMetricsProps> = ({
  className = '',
  timeframe = '30d',
  showExport = true
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'cohorts' | 'abtests' | 'correlations' | 'predictions' | 'stories' | 'performance'>('dashboard');
  const [selectedTimeframe, setSelectedTimeframe] = useState(timeframe);

  const {
    successMetrics,
    cohortData,
    abTests,
    successFactors,
    predictiveInsights,
    successStories,
    performanceMetrics,
    loading,
    error,
    refreshData,
    exportData
  } = useMatchmakingMetrics(selectedTimeframe);

  // Real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      refreshData();
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, [refreshData]);

  const navigationTabs = [
    { id: 'dashboard', name: 'Success Dashboard', icon: ChartBarIcon },
    { id: 'cohorts', name: 'Cohort Analysis', icon: UserGroupIcon },
    { id: 'abtests', name: 'A/B Testing', icon: BeakerIcon },
    { id: 'correlations', name: 'Success Factors', icon: TrendingUpIcon },
    { id: 'predictions', name: 'Predictive Insights', icon: CpuChipIcon },
    { id: 'stories', name: 'Success Stories', icon: HeartIcon },
    { id: 'performance', name: 'Performance', icon: ArrowTrendingUpIcon },
  ];

  const formatSuccessRate = (rate: number) => `${(rate * 100).toFixed(1)}%`;
  const formatNumber = (num: number) => num.toLocaleString();
  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-80 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
        <div className="text-center">
          <ExclamationTriangleIcon className="h-12 w-12 mx-auto text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to Load Metrics</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={refreshData} variant="outline">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header with Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <SparklesIcon className="h-8 w-8 text-purple-600 mr-2" />
            Matchmaking Success Metrics
          </h2>
          <p className="text-gray-600 mt-1">
            Real-time analytics and insights for matchmaking performance
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value as typeof timeframe)}
            className="text-sm border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="180d">Last 6 months</option>
            <option value="1y">Last year</option>
            <option value="all">All time</option>
          </select>
          {showExport && (
            <Button onClick={() => exportData(activeTab)} variant="outline" size="sm">
              Export
            </Button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {navigationTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Success Dashboard */}
        {activeTab === 'dashboard' && successMetrics && (
          <div className="space-y-6 pt-6">
            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <HeartIcon className="h-8 w-8 text-red-500" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-600">Success Rate</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatSuccessRate(successMetrics.successRate)}
                    </p>
                    <p className="text-xs text-green-600">
                      +2.3% from last period
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <UserGroupIcon className="h-8 w-8 text-blue-500" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-600">Total Matches</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatNumber(successMetrics.totalMatches)}
                    </p>
                    <p className="text-xs text-blue-600">
                      {formatNumber(successMetrics.successfulMatches)} successful
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <ClockIcon className="h-8 w-8 text-yellow-500" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-600">Avg Response Time</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatDuration(successMetrics.averageResponseTime)}
                    </p>
                    <p className="text-xs text-green-600">
                      -15% from last period
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <StarIcon className="h-8 w-8 text-purple-500" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-600">Satisfaction</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {successMetrics.userSatisfactionScore.toFixed(1)}
                    </p>
                    <p className="text-xs text-purple-600">
                      out of 5.0
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Success Rate Trend */}
            <Card className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Success Rate Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={successMetrics.trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="successRate"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    dot={{ fill: '#8b5cf6' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="averageSuccessRate"
                    stroke="#6b7280"
                    strokeDasharray="5 5"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </div>
        )}

        {/* Cohort Analysis */}
        {activeTab === 'cohorts' && cohortData && (
          <div className="space-y-6 pt-6">
            <Card className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">User Retention by Cohort</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Cohort
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Users
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        1 Week
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        1 Month
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        3 Months
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        6 Months
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Success Rate
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {cohortData.map((cohort) => (
                      <tr key={cohort.cohort}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {cohort.cohort}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatNumber(cohort.users)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${cohort.retention1w}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-500">
                              {cohort.retention1w.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                              <div
                                className="bg-green-600 h-2 rounded-full"
                                style={{ width: `${cohort.retention1m}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-500">
                              {cohort.retention1m.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                              <div
                                className="bg-yellow-600 h-2 rounded-full"
                                style={{ width: `${cohort.retention3m}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-500">
                              {cohort.retention3m.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                              <div
                                className="bg-purple-600 h-2 rounded-full"
                                style={{ width: `${cohort.retention6m}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-500">
                              {cohort.retention6m.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge
                            variant={cohort.successRate > 0.7 ? 'success' : cohort.successRate > 0.5 ? 'warning' : 'destructive'}
                          >
                            {formatSuccessRate(cohort.successRate)}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Cohort Visualization */}
            <Card className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Retention Heat Map</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={cohortData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="cohort" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="retention1w"
                    stackId="1"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.6}
                  />
                  <Area
                    type="monotone"
                    dataKey="retention1m"
                    stackId="1"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.6}
                  />
                  <Area
                    type="monotone"
                    dataKey="retention3m"
                    stackId="1"
                    stroke="#f59e0b"
                    fill="#f59e0b"
                    fillOpacity={0.6}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </div>
        )}

        {/* A/B Testing Framework */}
        {activeTab === 'abtests' && abTests && (
          <div className="space-y-6 pt-6">
            {abTests.map((test) => (
              <Card key={test.id} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">{test.name}</h3>
                    <p className="text-sm text-gray-500">
                      Started: {test.startDate.toLocaleDateString()}
                      {test.endDate && ` • Ended: ${test.endDate.toLocaleDateString()}`}
                    </p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <Badge
                      variant={
                        test.status === 'running' ? 'default' :
                        test.status === 'completed' ? 'success' : 'secondary'
                      }
                    >
                      {test.status}
                    </Badge>
                    {test.significance && (
                      <Badge variant={test.significance > 0.95 ? 'success' : 'warning'}>
                        {(test.significance * 100).toFixed(1)}% confidence
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {test.variants.map((variant, index) => (
                    <div
                      key={variant.name}
                      className={`p-4 rounded-lg border-2 ${
                        test.winner === variant.name
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{variant.name}</h4>
                        {test.winner === variant.name && (
                          <CheckCircleIcon className="h-5 w-5 text-green-500" />
                        )}
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Participants:</span>
                          <span className="font-medium">{formatNumber(variant.participants)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Conversion:</span>
                          <span className="font-medium">
                            {formatSuccessRate(variant.conversionRate)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Success Rate:</span>
                          <span className="font-medium">
                            {formatSuccessRate(variant.successRate)}
                          </span>
                        </div>
                      </div>
                      <Progress
                        value={variant.successRate * 100}
                        className="mt-3"
                        color={test.winner === variant.name ? 'green' : 'blue'}
                      />
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Success Factor Correlations */}
        {activeTab === 'correlations' && successFactors && (
          <div className="space-y-6 pt-6">
            <Card className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Success Factor Correlation</h3>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={successFactors} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[-1, 1]} />
                  <YAxis dataKey="factor" type="category" width={150} />
                  <Tooltip />
                  <Bar dataKey="correlation" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              {successFactors.slice(0, 6).map((factor, index) => (
                <Card key={factor.factor} className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900">{factor.factor}</h4>
                    <Badge
                      variant={
                        factor.impact === 'high' ? 'destructive' :
                        factor.impact === 'medium' ? 'warning' : 'secondary'
                      }
                    >
                      {factor.impact} impact
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Correlation:</span>
                    <span className={`font-medium ${
                      factor.correlation > 0.5 ? 'text-green-600' :
                      factor.correlation > 0.2 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {factor.correlation.toFixed(3)}
                    </span>
                  </div>
                  <Progress
                    value={Math.abs(factor.correlation) * 100}
                    className="mb-2"
                    color={factor.correlation > 0 ? 'green' : 'red'}
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Trend:</span>
                    <div className="flex items-center">
                      <ArrowTrendingUpIcon 
                        className={`h-4 w-4 mr-1 ${
                          factor.trend === 'increasing' ? 'text-green-500' :
                          factor.trend === 'decreasing' ? 'text-red-500' : 'text-gray-500'
                        }`}
                      />
                      <span className="text-sm font-medium capitalize">{factor.trend}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Predictive Model Insights */}
        {activeTab === 'predictions' && predictiveInsights && (
          <div className="space-y-6 pt-6">
            <div className="grid gap-6">
              {predictiveInsights.map((insight) => (
                <Card key={insight.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <CpuChipIcon className="h-5 w-5 text-purple-500 mr-2" />
                        <h3 className="text-lg font-medium text-gray-900">{insight.title}</h3>
                        <Badge
                          variant={
                            insight.impact === 'high' ? 'destructive' :
                            insight.impact === 'medium' ? 'warning' : 'secondary'
                          }
                          className="ml-2"
                        >
                          {insight.impact} impact
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">{insight.recommendation}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-purple-600">
                        {(insight.prediction * 100).toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-500">
                        {(insight.confidence * 100).toFixed(1)}% confidence
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Prediction Score</h4>
                      <Progress value={insight.prediction * 100} className="mb-2" />
                      <div className="text-xs text-gray-500">
                        Based on historical data and current trends
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Key Factors</h4>
                      <div className="flex flex-wrap gap-1">
                        {insight.factors.map((factor, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {factor}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Anonymous Success Stories */}
        {activeTab === 'stories' && successStories && (
          <div className="space-y-6 pt-6">
            <div className="grid gap-6">
              {successStories.map((story) => (
                <Card key={story.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <HeartIcon className="h-8 w-8 text-red-500 mr-3" />
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">Success Story</h3>
                        <p className="text-sm text-gray-500">
                          Matched: {story.anonymizedData.matchDate.toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={
                        story.outcome === 'married' ? 'success' :
                        story.outcome === 'engaged' ? 'default' :
                        story.outcome === 'long_term_relationship' ? 'secondary' : 'outline'
                      }
                    >
                      {story.outcome.replace(/_/g, ' ')}
                    </Badge>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {story.anonymizedData.relationshipDuration}
                      </div>
                      <div className="text-xs text-gray-500">months together</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {(story.anonymizedData.compatibilityScore * 100).toFixed(0)}%
                      </div>
                      <div className="text-xs text-gray-500">compatibility score</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">
                        {story.anonymizedData.successFactors.length}
                      </div>
                      <div className="text-xs text-gray-500">success factors</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Success Factors</h4>
                    <div className="flex flex-wrap gap-1">
                      {story.anonymizedData.successFactors.map((factor, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {factor}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Performance Monitoring */}
        {activeTab === 'performance' && performanceMetrics && (
          <div className="space-y-6 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="p-6">
                <div className="flex items-center">
                  <ClockIcon className="h-8 w-8 text-blue-500 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Avg Processing Time</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {performanceMetrics.averageProcessingTime}ms
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center">
                  <CpuChipIcon className="h-8 w-8 text-green-500 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">System Throughput</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatNumber(performanceMetrics.throughput)}
                    </p>
                    <p className="text-xs text-gray-500">matches/hour</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center">
                  <CheckCircleIcon className="h-8 w-8 text-green-500 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Uptime</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {(performanceMetrics.uptime * 100).toFixed(2)}%
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center">
                  <ExclamationTriangleIcon className="h-8 w-8 text-yellow-500 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Error Rate</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {(performanceMetrics.errorRate * 100).toFixed(3)}%
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Performance Trends */}
            <Card className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Trends</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={performanceMetrics.trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="timestamp" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="responseTime"
                    stroke="#3b82f6"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="throughput"
                    stroke="#10b981"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </div>
        )}
      </Tabs>
    </div>
  );
};

export default MatchmakingSuccessMetrics;