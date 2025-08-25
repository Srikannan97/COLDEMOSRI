// =====================================================
// Real-time Progress Tracking Widget
// Phase 4 Implementation
// =====================================================

import React, { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  TrendingUp,
  TrendingDown, 
  Activity,
  Target,
  Award,
  AlertTriangle,
  RefreshCw,
  Eye,
  BarChart3
} from 'lucide-react';
import { ProgressAnalyticsEngine } from '../../lib/progress/analytics-engine';
import { RelationshipHealthScore, ProgressOverview } from '../../lib/progress/types';

interface ProgressTrackingWidgetProps {
  coupleId: string;
  userId: string;
  variant?: 'compact' | 'detailed';
  showPredictions?: boolean;
  autoRefresh?: boolean;
  refreshInterval?: number;
  onExpand?: () => void;
}

export const ProgressTrackingWidget: React.FC<ProgressTrackingWidgetProps> = ({
  coupleId,
  userId,
  variant = 'compact',
  showPredictions = false,
  autoRefresh = true,
  refreshInterval = 300000, // 5 minutes
  onExpand
}) => {
  const [healthScore, setHealthScore] = useState<RelationshipHealthScore | null>(null);
  const [overview, setOverview] = useState<ProgressOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyticsEngine = new ProgressAnalyticsEngine();

  useEffect(() => {
    loadProgressData();
    
    if (autoRefresh) {
      const interval = setInterval(loadProgressData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [coupleId, autoRefresh, refreshInterval]);

  const loadProgressData = async () => {
    if (loading) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const [healthScoreData, analyticsData] = await Promise.all([
        analyticsEngine.calculateHealthScore(coupleId),
        analyticsEngine.getProgressAnalytics(coupleId, '30 days')
      ]);

      setHealthScore(healthScoreData);
      setOverview(analyticsData?.overview || null);
      setLastUpdated(new Date());
    } catch (err) {
      setError('Failed to load progress data');
      console.error('Error loading progress data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getHealthScoreColor = (score: number): string => {
    if (score >= 85) return 'text-green-600';
    if (score >= 70) return 'text-blue-600';
    if (score >= 55) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getProgressBarColor = (score: number): string => {
    if (score >= 85) return 'bg-green-500';
    if (score >= 70) return 'bg-blue-500';
    if (score >= 55) return 'bg-yellow-500';
    if (score >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getTrendIcon = (direction: string | undefined) => {
    switch (direction) {
      case 'improving':
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'declining':
        return <TrendingDown className="w-4 h-4 text-red-600" />;
      case 'stable':
        return <Activity className="w-4 h-4 text-blue-600" />;
      default:
        return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  if (error) {
    return (
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-red-600">
            <AlertTriangle className="w-5 h-5" />
            <span className="text-sm font-medium">Progress data unavailable</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={loadProgressData}
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </Card>
    );
  }

  if (variant === 'compact') {
    return (
      <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={onExpand}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <div className={`text-2xl font-bold ${getHealthScoreColor(healthScore?.overall_health_score || 0)}`}>
                {healthScore?.overall_health_score?.toFixed(0) || '--'}
              </div>
              <div className="text-xs text-gray-500">Health Score</div>
            </div>
            
            <div className="min-w-0 flex-1">
              <div className="flex items-center space-x-2 mb-2">
                {getTrendIcon(healthScore?.trend_direction)}
                <span className="text-sm font-medium text-gray-700">Relationship Health</span>
                {loading && <div className="animate-spin rounded-full h-3 w-3 border-b border-purple-600"></div>}
              </div>
              
              <Progress 
                value={healthScore?.overall_health_score || 0} 
                className="w-full h-2"
              />
              
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center space-x-4">
                  {overview?.recent_milestones ? (
                    <div className="flex items-center space-x-1">
                      <Award className="w-3 h-3 text-yellow-600" />
                      <span className="text-xs text-gray-600">
                        {overview.recent_milestones} recent
                      </span>
                    </div>
                  ) : null}
                  
                  {overview?.current_risk_level && overview.current_risk_level !== 'low' && (
                    <div className="flex items-center space-x-1">
                      <AlertTriangle className="w-3 h-3 text-orange-600" />
                      <span className="text-xs text-orange-600">
                        {overview.current_risk_level} risk
                      </span>
                    </div>
                  )}
                </div>
                
                {lastUpdated && (
                  <span className="text-xs text-gray-400">
                    {formatTimeAgo(lastUpdated)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex-shrink-0">
            <Button variant="ghost" size="sm">
              <Eye className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  // Detailed variant
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Progress Overview</h3>
          <p className="text-sm text-gray-600">Real-time relationship health tracking</p>
        </div>
        <div className="flex items-center space-x-2">
          {lastUpdated && (
            <span className="text-xs text-gray-400">
              Updated {formatTimeAgo(lastUpdated)}
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={loadProgressData}
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Overall Health Score */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="text-center">
          <div className={`text-4xl font-bold mb-2 ${getHealthScoreColor(healthScore?.overall_health_score || 0)}`}>
            {healthScore?.overall_health_score?.toFixed(1) || '--'}
          </div>
          <div className="text-sm text-gray-600 mb-3">Overall Health Score</div>
          <Progress 
            value={healthScore?.overall_health_score || 0} 
            className="w-full h-3"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Weekly Change</span>
            <div className="flex items-center space-x-1">
              {healthScore?.week_over_week_change && healthScore.week_over_week_change > 0 ? (
                <TrendingUp className="w-3 h-3 text-green-600" />
              ) : (
                <TrendingDown className="w-3 h-3 text-red-600" />
              )}
              <span className={`text-sm font-medium ${
                healthScore?.week_over_week_change && healthScore.week_over_week_change > 0
                  ? 'text-green-600' : 'text-red-600'
              }`}>
                {healthScore?.week_over_week_change?.toFixed(1) || '0.0'}%
              </span>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Monthly Change</span>
            <div className="flex items-center space-x-1">
              {healthScore?.month_over_month_change && healthScore.month_over_month_change > 0 ? (
                <TrendingUp className="w-3 h-3 text-green-600" />
              ) : (
                <TrendingDown className="w-3 h-3 text-red-600" />
              )}
              <span className={`text-sm font-medium ${
                healthScore?.month_over_month_change && healthScore.month_over_month_change > 0
                  ? 'text-green-600' : 'text-red-600'
              }`}>
                {healthScore?.month_over_month_change?.toFixed(1) || '0.0'}%
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Trend Direction</span>
            <div className="flex items-center space-x-1">
              {getTrendIcon(healthScore?.trend_direction)}
              <span className="text-sm font-medium capitalize">
                {healthScore?.trend_direction || 'stable'}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Recent Milestones</span>
            <div className="flex items-center space-x-1">
              <Award className="w-4 h-4 text-yellow-600" />
              <span className="text-sm font-medium">
                {overview?.recent_milestones || 0}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Risk Level</span>
            <Badge 
              variant="outline"
              className={`${
                overview?.current_risk_level === 'low' ? 'border-green-500 text-green-700' :
                overview?.current_risk_level === 'moderate' ? 'border-yellow-500 text-yellow-700' :
                overview?.current_risk_level === 'high' ? 'border-orange-500 text-orange-700' :
                overview?.current_risk_level === 'critical' ? 'border-red-500 text-red-700' :
                'border-gray-500 text-gray-700'
              }`}
            >
              {overview?.current_risk_level || 'unknown'}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Confidence</span>
            <span className="text-sm font-medium">
              {healthScore?.trend_confidence ? `${(healthScore.trend_confidence * 100).toFixed(0)}%` : '--'}
            </span>
          </div>
        </div>
      </div>

      {/* Component Health Breakdown */}
      {healthScore && (
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Health Breakdown</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { 
                label: 'Psychological Health', 
                score: healthScore.psychological_health_score,
                icon: <Target className="w-4 h-4" />
              },
              { 
                label: 'Spiritual Alignment', 
                score: healthScore.spiritual_alignment_score,
                icon: <Activity className="w-4 h-4" />
              },
              { 
                label: 'Behavioral Consistency', 
                score: healthScore.behavioral_consistency_score,
                icon: <TrendingUp className="w-4 h-4" />
              },
              { 
                label: 'Communication Effectiveness', 
                score: healthScore.communication_effectiveness_score,
                icon: <BarChart3 className="w-4 h-4" />
              }
            ].map((item) => (
              <div key={item.label} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {item.icon}
                    <span className="text-sm text-gray-600">{item.label}</span>
                  </div>
                  <span className={`text-sm font-medium ${getHealthScoreColor(item.score || 0)}`}>
                    {item.score?.toFixed(1) || '--'}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${getProgressBarColor(item.score || 0)}`}
                    style={{ width: `${item.score || 0}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Predictions Section */}
      {showPredictions && healthScore?.prediction_6_month && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h4 className="font-medium text-gray-900 mb-4">6-Month Trajectory</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Predicted Score</span>
                <span className={`text-lg font-bold ${getHealthScoreColor(healthScore.prediction_6_month)}`}>
                  {healthScore.prediction_6_month.toFixed(1)}
                </span>
              </div>
              <Progress value={healthScore.prediction_6_month} className="w-full h-2" />
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Confidence Level</span>
                <span className="text-lg font-bold text-blue-600">
                  {healthScore.prediction_confidence ? `${(healthScore.prediction_confidence * 100).toFixed(0)}%` : '--'}
                </span>
              </div>
              <Progress 
                value={healthScore.prediction_confidence ? healthScore.prediction_confidence * 100 : 0} 
                className="w-full h-2" 
              />
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3 mt-6">
        <Button variant="outline" onClick={onExpand}>
          <BarChart3 className="w-4 h-4 mr-2" />
          View Details
        </Button>
      </div>
    </Card>
  );
};