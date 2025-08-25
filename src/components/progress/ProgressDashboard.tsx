// =====================================================
// Advanced Progress Dashboard Component
// Phase 4 Implementation
// =====================================================

import React, { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Award, 
  AlertTriangle, 
  Calendar,
  Target,
  Brain,
  Heart,
  MessageCircle,
  Zap,
  Star,
  Activity
} from 'lucide-react';
import { ProgressAnalyticsEngine } from '../../lib/progress/analytics-engine';
import { PredictiveModelingEngine } from '../../lib/progress/predictive-modeling';
import {
  ProgressAnalyticsResponse,
  RelationshipHealthScore,
  RelationshipMilestone,
  PredictiveAnalyticsResponse
} from '../../lib/progress/types';

interface ProgressDashboardProps {
  coupleId: string;
  userId: string;
  onMilestoneClick?: (milestone: RelationshipMilestone) => void;
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  coupleId,
  userId,
  onMilestoneClick
}) => {
  const [analytics, setAnalytics] = useState<ProgressAnalyticsResponse | null>(null);
  const [predictions, setPredictions] = useState<PredictiveAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30 days');
  const [activeTab, setActiveTab] = useState('overview');

  const analyticsEngine = new ProgressAnalyticsEngine();
  const predictiveEngine = new PredictiveModelingEngine();

  useEffect(() => {
    loadProgressData();
  }, [coupleId, timeRange]);

  const loadProgressData = async () => {
    setLoading(true);
    try {
      const [analyticsData, predictionsData] = await Promise.all([
        analyticsEngine.getProgressAnalytics(coupleId, timeRange),
        predictiveEngine.generatePredictiveAnalytics(coupleId)
      ]);

      setAnalytics(analyticsData);
      setPredictions(predictionsData);
    } catch (error) {
      console.error('Error loading progress data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getHealthScoreColor = (score: number): string => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getRiskLevelColor = (level: string): string => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'moderate': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTrendDirection = (direction: string): { icon: React.ReactNode; color: string } => {
    switch (direction) {
      case 'improving':
        return { icon: <TrendingUp className="w-4 h-4" />, color: 'text-green-600' };
      case 'declining':
        return { icon: <TrendingDown className="w-4 h-4" />, color: 'text-red-600' };
      default:
        return { icon: <Activity className="w-4 h-4" />, color: 'text-gray-600' };
    }
  };

  const renderHealthScoreRadar = () => {
    if (!analytics?.health_score) return null;

    const radarData = [
      {
        aspect: 'Psychological',
        current: analytics.health_score.psychological_health_score,
        optimal: 100
      },
      {
        aspect: 'Spiritual',
        current: analytics.health_score.spiritual_alignment_score,
        optimal: 100
      },
      {
        aspect: 'Behavioral',
        current: analytics.health_score.behavioral_consistency_score,
        optimal: 100
      },
      {
        aspect: 'Communication',
        current: analytics.health_score.communication_effectiveness_score,
        optimal: 100
      },
      {
        aspect: 'Growth',
        current: analytics.health_score.growth_trajectory_score,
        optimal: 100
      }
    ];

    return (
      <ResponsiveContainer width="100%" height={300}>
        <RadarChart data={radarData}>
          <PolarGrid />
          <PolarAngleAxis dataKey="aspect" />
          <PolarRadiusAxis angle={90} domain={[0, 100]} />
          <Radar
            name="Current Score"
            dataKey="current"
            stroke="#8B5CF6"
            fill="#8B5CF6"
            fillOpacity={0.3}
            strokeWidth={2}
          />
          <Radar
            name="Optimal"
            dataKey="optimal"
            stroke="#E5E7EB"
            fill="transparent"
            strokeWidth={1}
            strokeDasharray="5 5"
          />
          <Tooltip />
          <Legend />
        </RadarChart>
      </ResponsiveContainer>
    );
  };

  const renderProgressTrend = () => {
    if (!analytics?.overview.recent_domain_progress) return null;

    const trendData = analytics.overview.recent_domain_progress.map((item, index) => ({
      name: item.domain.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      score: item.current_score,
      improvement: item.improvement_percentage,
      date: new Date(item.last_measurement).toLocaleDateString()
    }));

    return (
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={trendData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="score"
            stroke="#8B5CF6"
            strokeWidth={3}
            dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  };

  const renderMilestoneTimeline = () => {
    if (!analytics?.recent_milestones.length) {
      return (
        <div className="text-center py-8">
          <Award className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No recent milestones achieved</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setActiveTab('achievements')}
          >
            View Achievement History
          </Button>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {analytics.recent_milestones.map((milestone) => (
          <Card key={milestone.id} className="p-4 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => onMilestoneClick?.(milestone)}>
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-full ${
                  milestone.significance_level === 'transformational' ? 'bg-purple-100' :
                  milestone.significance_level === 'major' ? 'bg-blue-100' :
                  milestone.significance_level === 'moderate' ? 'bg-green-100' :
                  'bg-yellow-100'
                }`}>
                  <Award className={`w-5 h-5 ${
                    milestone.significance_level === 'transformational' ? 'text-purple-600' :
                    milestone.significance_level === 'major' ? 'text-blue-600' :
                    milestone.significance_level === 'moderate' ? 'text-green-600' :
                    'text-yellow-600'
                  }`} />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">{milestone.milestone_title}</h4>
                  <p className="text-sm text-gray-500 mt-1">{milestone.milestone_description}</p>
                  <div className="flex items-center space-x-4 mt-2">
                    <Badge variant="outline">
                      {milestone.milestone_category.replace(/_/g, ' ')}
                    </Badge>
                    <Badge className={
                      milestone.significance_level === 'transformational' ? 'bg-purple-100 text-purple-800' :
                      milestone.significance_level === 'major' ? 'bg-blue-100 text-blue-800' :
                      milestone.significance_level === 'moderate' ? 'bg-green-100 text-green-800' :
                      'bg-yellow-100 text-yellow-800'
                    }>
                      {milestone.significance_level}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">
                  {new Date(milestone.achievement_date).toLocaleDateString()}
                </p>
                <div className="flex items-center space-x-2 mt-2">
                  {milestone.partner_a_acknowledged && (
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  )}
                  {milestone.partner_b_acknowledged && (
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  const renderRiskAlerts = () => {
    if (!analytics?.risk_alerts.length) {
      return (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Zap className="w-6 h-6 text-green-600" />
          </div>
          <p className="text-gray-500">No active risk alerts</p>
          <p className="text-sm text-gray-400 mt-1">Your relationship health is on track</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {analytics.risk_alerts.map((alert) => (
          <Card key={alert.id} className="p-4 border-l-4 border-l-orange-400">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-gray-900">{alert.risk_category}</h4>
                  <Badge className={getRiskLevelColor(alert.risk_level)}>
                    {alert.risk_level} risk
                  </Badge>
                  <div className="mt-2">
                    <p className="text-sm text-gray-600 mb-2">Risk Indicators:</p>
                    <ul className="text-sm text-gray-500 space-y-1">
                      {alert.risk_indicators.map((indicator, index) => (
                        <li key={index}>• {indicator}</li>
                      ))}
                    </ul>
                  </div>
                  {alert.mitigation_strategies.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm text-gray-600 mb-2">Suggested Actions:</p>
                      <ul className="text-sm text-gray-500 space-y-1">
                        {alert.mitigation_strategies.slice(0, 2).map((strategy, index) => (
                          <li key={index}>• {strategy}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">
                  {new Date(alert.risk_detected_date).toLocaleDateString()}
                </p>
                {alert.intervention_recommended && (
                  <Badge variant="outline" className="mt-2">
                    Intervention Suggested
                  </Badge>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  const renderPredictiveInsights = () => {
    if (!predictions) return null;

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">6-Month Projection</h3>
              <Brain className="w-5 h-5 text-purple-600" />
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Predicted Score</span>
                  <span className={`text-2xl font-bold ${getHealthScoreColor(predictions.predictions.six_month.overall_score)}`}>
                    {predictions.predictions.six_month.overall_score.toFixed(1)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${predictions.predictions.six_month.overall_score}%` }}
                  ></div>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Key Factors:</p>
                <ul className="text-sm text-gray-500 space-y-1">
                  {predictions.predictions.six_month.key_factors.map((factor, index) => (
                    <li key={index}>• {factor}</li>
                  ))}
                </ul>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Confidence</span>
                <span className="font-medium">
                  {(predictions.predictions.six_month.confidence * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">12-Month Projection</h3>
              <Target className="w-5 h-5 text-blue-600" />
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Predicted Score</span>
                  <span className={`text-2xl font-bold ${getHealthScoreColor(predictions.predictions.twelve_month.overall_score)}`}>
                    {predictions.predictions.twelve_month.overall_score.toFixed(1)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${predictions.predictions.twelve_month.overall_score}%` }}
                  ></div>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Key Factors:</p>
                <ul className="text-sm text-gray-500 space-y-1">
                  {predictions.predictions.twelve_month.key_factors.map((factor, index) => (
                    <li key={index}>• {factor}</li>
                  ))}
                </ul>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Confidence</span>
                <span className="font-medium">
                  {(predictions.predictions.twelve_month.confidence * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Recommendations */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">AI-Powered Recommendations</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                <Target className="w-4 h-4 mr-2 text-green-600" />
                Focus Areas
              </h4>
              <ul className="text-sm text-gray-600 space-y-1">
                {predictions.recommendations.focus_areas.map((area, index) => (
                  <li key={index}>• {area}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                <Zap className="w-4 h-4 mr-2 text-yellow-600" />
                Interventions
              </h4>
              <ul className="text-sm text-gray-600 space-y-1">
                {predictions.recommendations.intervention_suggestions.map((suggestion, index) => (
                  <li key={index}>• {suggestion}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                <Heart className="w-4 h-4 mr-2 text-red-600" />
                Coaching Priorities
              </h4>
              <ul className="text-sm text-gray-600 space-y-1">
                {predictions.recommendations.coaching_priorities.map((priority, index) => (
                  <li key={index}>• {priority}</li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Progress Dashboard</h1>
          <p className="text-gray-600 mt-1">Track your relationship journey and growth</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          >
            <option value="7 days">Last 7 days</option>
            <option value="30 days">Last 30 days</option>
            <option value="90 days">Last 90 days</option>
            <option value="1 year">Last year</option>
          </select>
          <Button onClick={loadProgressData} disabled={loading}>
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Health Score Overview */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Relationship Health Score</h2>
          {analytics?.health_score?.trend_direction && (
            <div className="flex items-center space-x-2">
              <span className={formatTrendDirection(analytics.health_score.trend_direction).color}>
                {formatTrendDirection(analytics.health_score.trend_direction).icon}
              </span>
              <span className="text-sm text-gray-600 capitalize">
                {analytics.health_score.trend_direction}
              </span>
            </div>
          )}
        </div>

        {analytics?.health_score && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="text-center">
                <div className={`text-6xl font-bold ${getHealthScoreColor(analytics.health_score.overall_health_score)}`}>
                  {analytics.health_score.overall_health_score.toFixed(1)}
                </div>
                <p className="text-gray-600 mt-2">Overall Health Score</p>
                <div className="w-full bg-gray-200 rounded-full h-3 mt-4">
                  <div
                    className="bg-purple-600 h-3 rounded-full transition-all duration-1000"
                    style={{ width: `${analytics.health_score.overall_health_score}%` }}
                  ></div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="text-center">
                  <div className="text-2xl font-semibold text-green-600">
                    {analytics.health_score.week_over_week_change?.toFixed(1) || 0}%
                  </div>
                  <p className="text-sm text-gray-600">Weekly Change</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-semibold text-blue-600">
                    {analytics.health_score.month_over_month_change?.toFixed(1) || 0}%
                  </div>
                  <p className="text-sm text-gray-600">Monthly Change</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-4">Health Breakdown</h3>
              {renderHealthScoreRadar()}
            </div>
          </div>
        )}
      </Card>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="risks">Risk Monitoring</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Domain Progress</h3>
              {renderProgressTrend()}
            </Card>
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Milestones</h3>
              {renderMilestoneTimeline()}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Progress Trends</h3>
            {renderProgressTrend()}
          </Card>
        </TabsContent>

        <TabsContent value="milestones">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Achievement Timeline</h3>
            {renderMilestoneTimeline()}
          </Card>
        </TabsContent>

        <TabsContent value="risks">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Risk Monitoring</h3>
            {renderRiskAlerts()}
          </Card>
        </TabsContent>

        <TabsContent value="predictions">
          {renderPredictiveInsights()}
        </TabsContent>
      </Tabs>
    </div>
  );
};