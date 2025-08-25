// Daily AI-powered insights feed component

import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  TrendingUp, 
  Heart, 
  Brain, 
  Sun, 
  Moon,
  ChevronRight,
  Clock,
  Star,
  Lightbulb,
  Target,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import type { 
  DailyInsight, 
  InsightCorrelation, 
  SuggestedAction,
  InsightCategory,
  InsightType
} from '../../types/ai-insights';

interface DailyInsightsFeedProps {
  coupleId: string;
  userId?: string;
  onInsightAction?: (insightId: string, action: string) => void;
  onGoalCreate?: (insight: DailyInsight) => void;
  className?: string;
}

interface InsightFeedState {
  insights: DailyInsight[];
  loading: boolean;
  error: string | null;
  filter: {
    category?: InsightCategory;
    type?: InsightType;
    priority?: 'low' | 'medium' | 'high' | 'critical';
  };
  viewedInsights: Set<string>;
}

export const DailyInsightsFeed: React.FC<DailyInsightsFeedProps> = ({
  coupleId,
  userId,
  onInsightAction,
  onGoalCreate,
  className = ''
}) => {
  const [state, setState] = useState<InsightFeedState>({
    insights: [],
    loading: true,
    error: null,
    filter: {},
    viewedInsights: new Set()
  });

  const [selectedInsight, setSelectedInsight] = useState<DailyInsight | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadInsights();
    // Set up real-time updates every 30 minutes
    const interval = setInterval(loadInsights, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [coupleId, userId, state.filter]);

  const loadInsights = async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const response = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          coupleId,
          userId,
          filter: state.filter,
          include_correlations: true
        })
      });

      if (!response.ok) throw new Error('Failed to load insights');
      
      const data = await response.json();
      
      setState(prev => ({
        ...prev,
        insights: data.insights || [],
        loading: false
      }));
    } catch (error) {
      console.error('Error loading insights:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to load insights',
        loading: false
      }));
    }
  };

  const markInsightAsViewed = (insightId: string) => {
    setState(prev => ({
      ...prev,
      viewedInsights: new Set([...prev.viewedInsights, insightId])
    }));
    
    // Track view in backend
    fetch('/api/ai/insights/view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ insightId, userId })
    }).catch(console.error);
  };

  const handleActionClick = (insight: DailyInsight, action: SuggestedAction) => {
    onInsightAction?.(insight.id, action.action_type);
    
    // Track action engagement
    fetch('/api/ai/insights/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        insightId: insight.id, 
        actionType: action.action_type,
        userId 
      })
    }).catch(console.error);
  };

  const handleCreateGoal = (insight: DailyInsight) => {
    onGoalCreate?.(insight);
  };

  const getInsightIcon = (type: InsightType) => {
    const icons = {
      pattern_recognition: Brain,
      progress_trend: TrendingUp,
      relationship_milestone: Heart,
      behavioral_insight: Lightbulb,
      compatibility_analysis: Star,
      spiritual_correlation: Moon,
      seasonal_adaptation: Sun,
      weather_correlation: Sun,
      communication_pattern: Brain,
      conflict_prediction: AlertCircle,
      growth_opportunity: Target,
      celebration_reminder: Star
    };
    
    const Icon = icons[type] || Lightbulb;
    return <Icon className="w-5 h-5" />;
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      critical: 'bg-red-100 text-red-800 border-red-200',
      high: 'bg-orange-100 text-orange-800 border-orange-200',
      medium: 'bg-blue-100 text-blue-800 border-blue-200',
      low: 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[priority as keyof typeof colors] || colors.medium;
  };

  const getCategoryColor = (category: InsightCategory) => {
    const colors = {
      communication: 'bg-blue-50 border-blue-200',
      intimacy: 'bg-pink-50 border-pink-200',
      trust: 'bg-green-50 border-green-200',
      conflict_resolution: 'bg-yellow-50 border-yellow-200',
      personal_growth: 'bg-purple-50 border-purple-200',
      spiritual_connection: 'bg-indigo-50 border-indigo-200',
      life_events: 'bg-teal-50 border-teal-200',
      seasonal: 'bg-orange-50 border-orange-200',
      health_wellness: 'bg-emerald-50 border-emerald-200',
      financial: 'bg-cyan-50 border-cyan-200',
      family: 'bg-rose-50 border-rose-200',
      career: 'bg-violet-50 border-violet-200'
    };
    return colors[category] || colors.communication;
  };

  const filteredInsights = state.insights.filter(insight => {
    if (state.filter.category && insight.category !== state.filter.category) return false;
    if (state.filter.type && insight.type !== state.filter.type) return false;
    if (state.filter.priority && insight.priority !== state.filter.priority) return false;
    return true;
  });

  if (state.loading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="flex items-center justify-between mb-6">
            <div className="h-6 bg-gray-200 rounded w-48"></div>
            <div className="h-8 bg-gray-200 rounded w-24"></div>
          </div>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="mb-4 p-4 border rounded-lg">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (state.error) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="text-center py-8">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">{state.error}</p>
          <button
            onClick={loadInsights}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border ${className}`}>
      {/* Header */}
      <div className="p-6 border-b">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Brain className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Daily Insights</h2>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="text-gray-500 hover:text-gray-700"
            >
              {showFilters ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
            <button
              onClick={loadInsights}
              className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={state.filter.category || ''}
                  onChange={(e) => setState(prev => ({
                    ...prev,
                    filter: { ...prev.filter, category: e.target.value as InsightCategory }
                  }))}
                  className="w-full border rounded-md px-3 py-2 text-sm"
                >
                  <option value="">All Categories</option>
                  <option value="communication">Communication</option>
                  <option value="intimacy">Intimacy</option>
                  <option value="trust">Trust</option>
                  <option value="conflict_resolution">Conflict Resolution</option>
                  <option value="personal_growth">Personal Growth</option>
                  <option value="spiritual_connection">Spiritual Connection</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select
                  value={state.filter.priority || ''}
                  onChange={(e) => setState(prev => ({
                    ...prev,
                    filter: { ...prev.filter, priority: e.target.value as any }
                  }))}
                  className="w-full border rounded-md px-3 py-2 text-sm"
                >
                  <option value="">All Priorities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Insights Feed */}
      <div className="p-6">
        {filteredInsights.length === 0 ? (
          <div className="text-center py-8">
            <Lightbulb className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No insights available at the moment.</p>
            <p className="text-gray-400 text-sm mt-2">
              Check back later for personalized relationship insights!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredInsights.map((insight) => (
              <InsightCard
                key={insight.id}
                insight={insight}
                isViewed={state.viewedInsights.has(insight.id)}
                onView={() => markInsightAsViewed(insight.id)}
                onAction={(action) => handleActionClick(insight, action)}
                onCreateGoal={() => handleCreateGoal(insight)}
                onDetails={() => setSelectedInsight(insight)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Detailed Insight Modal */}
      {selectedInsight && (
        <InsightDetailsModal
          insight={selectedInsight}
          onClose={() => setSelectedInsight(null)}
          onCreateGoal={() => {
            handleCreateGoal(selectedInsight);
            setSelectedInsight(null);
          }}
        />
      )}
    </div>
  );
};

// Individual insight card component
const InsightCard: React.FC<{
  insight: DailyInsight;
  isViewed: boolean;
  onView: () => void;
  onAction: (action: SuggestedAction) => void;
  onCreateGoal: () => void;
  onDetails: () => void;
}> = ({ insight, isViewed, onView, onAction, onCreateGoal, onDetails }) => {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (expanded && !isViewed) {
      onView();
    }
  }, [expanded, isViewed, onView]);

  const getInsightIcon = (type: InsightType) => {
    const icons = {
      pattern_recognition: Brain,
      progress_trend: TrendingUp,
      relationship_milestone: Heart,
      behavioral_insight: Lightbulb,
      compatibility_analysis: Star,
      spiritual_correlation: Moon,
      seasonal_adaptation: Sun,
      weather_correlation: Sun,
      communication_pattern: Brain,
      conflict_prediction: AlertCircle,
      growth_opportunity: Target,
      celebration_reminder: Star
    };
    
    const Icon = icons[type] || Lightbulb;
    return <Icon className="w-5 h-5" />;
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      critical: 'bg-red-100 text-red-800 border-red-200',
      high: 'bg-orange-100 text-orange-800 border-orange-200',
      medium: 'bg-blue-100 text-blue-800 border-blue-200',
      low: 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[priority as keyof typeof colors] || colors.medium;
  };

  const getCategoryColor = (category: InsightCategory) => {
    const colors = {
      communication: 'bg-blue-50 border-blue-200',
      intimacy: 'bg-pink-50 border-pink-200',
      trust: 'bg-green-50 border-green-200',
      conflict_resolution: 'bg-yellow-50 border-yellow-200',
      personal_growth: 'bg-purple-50 border-purple-200',
      spiritual_connection: 'bg-indigo-50 border-indigo-200',
      life_events: 'bg-teal-50 border-teal-200',
      seasonal: 'bg-orange-50 border-orange-200',
      health_wellness: 'bg-emerald-50 border-emerald-200',
      financial: 'bg-cyan-50 border-cyan-200',
      family: 'bg-rose-50 border-rose-200',
      career: 'bg-violet-50 border-violet-200'
    };
    return colors[category] || colors.communication;
  };

  return (
    <div className={`border rounded-lg transition-all duration-200 hover:shadow-md ${
      getCategoryColor(insight.category)
    } ${!isViewed ? 'ring-2 ring-blue-200' : ''}`}>
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="text-gray-600">
              {getInsightIcon(insight.type)}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-gray-900 truncate">{insight.title}</h3>
              <div className="flex items-center space-x-2 mt-1">
                <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium border ${
                  getPriorityColor(insight.priority)
                }`}>
                  {insight.priority}
                </span>
                <span className="text-xs text-gray-500">
                  {insight.confidence_score}% confident
                </span>
                <span className="text-xs text-gray-400">
                  <Clock className="w-3 h-3 inline mr-1" />
                  {new Date(insight.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-gray-400 hover:text-gray-600"
          >
            <ChevronRight className={`w-5 h-5 transform transition-transform ${
              expanded ? 'rotate-90' : ''
            }`} />
          </button>
        </div>

        {/* Description */}
        <p className="text-gray-700 text-sm mb-3">{insight.description}</p>

        {/* Expanded Content */}
        {expanded && (
          <div className="space-y-4 pt-4 border-t">
            {/* Correlations */}
            {insight.correlations?.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Correlations Found</h4>
                <div className="space-y-2">
                  {insight.correlations.map((correlation, index) => (
                    <div key={index} className="bg-white rounded p-3 border">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700">
                          {correlation.factor_1} ↔ {correlation.factor_2}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded ${
                          Math.abs(correlation.correlation_strength) > 0.6
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {(correlation.correlation_strength * 100).toFixed(0)}%
                        </span>
                      </div>
                      <p className="text-xs text-gray-600">{correlation.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Suggested Actions */}
            {insight.suggested_actions?.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Suggested Actions</h4>
                <div className="space-y-2">
                  {insight.suggested_actions.map((action, index) => (
                    <div key={index} className="bg-white rounded p-3 border">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700">
                          {action.description}
                        </span>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-500">
                            {action.estimated_time_minutes}min
                          </span>
                          <button
                            onClick={() => onAction(action)}
                            className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
                          >
                            Try It
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <span>Difficulty: {action.difficulty_level}</span>
                        <span>•</span>
                        <span>Success rate: {action.success_probability}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center space-x-2 pt-2 border-t">
              <button
                onClick={onDetails}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                View Details
              </button>
              {insight.actionable && (
                <button
                  onClick={onCreateGoal}
                  className="text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                >
                  Create Goal
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Detailed insight modal component
const InsightDetailsModal: React.FC<{
  insight: DailyInsight;
  onClose: () => void;
  onCreateGoal: () => void;
}> = ({ insight, onClose, onCreateGoal }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">{insight.title}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Description</h3>
            <p className="text-gray-700">{insight.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Type</h3>
              <p className="text-gray-700 capitalize">{insight.type.replace('_', ' ')}</p>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Category</h3>
              <p className="text-gray-700 capitalize">{insight.category.replace('_', ' ')}</p>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Priority</h3>
              <p className="text-gray-700 capitalize">{insight.priority}</p>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Confidence</h3>
              <p className="text-gray-700">{insight.confidence_score}%</p>
            </div>
          </div>

          <div>
            <h3 className="font-medium text-gray-900 mb-2">Data Sources</h3>
            <div className="flex flex-wrap gap-2">
              {insight.data_sources.map((source, index) => (
                <span
                  key={index}
                  className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm"
                >
                  {source.replace('_', ' ')}
                </span>
              ))}
            </div>
          </div>

          {insight.actionable && (
            <div className="flex justify-end space-x-2">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
              <button
                onClick={onCreateGoal}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Create Goal from This Insight
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DailyInsightsFeed;