/**
 * Adaptive Planning Dashboard
 * Main UI component for managing adaptive coaching plans
 */

import React, { useState, useEffect } from 'react';
import { 
  CoachingPlan, 
  ProgressAnalysis, 
  PlanHealthScore,
  AdaptationRecommendation,
  SeasonalPattern,
  ObstacleRecord
} from '../types';

interface AdaptivePlanningDashboardProps {
  coupleId: string;
  currentPlan: CoachingPlan;
  onPlanUpdate: (plan: CoachingPlan) => void;
  onAdaptationApproved: (recommendation: AdaptationRecommendation) => void;
}

interface DashboardState {
  progressAnalysis: ProgressAnalysis | null;
  healthScore: PlanHealthScore | null;
  recommendations: AdaptationRecommendation[];
  seasonalInsights: SeasonalPattern[];
  activeObstacles: ObstacleRecord[];
  loading: boolean;
  selectedTimeframe: '7d' | '30d' | '90d';
  viewMode: 'overview' | 'progress' | 'patterns' | 'obstacles' | 'seasonal';
}

const AdaptivePlanningDashboard: React.FC<AdaptivePlanningDashboardProps> = ({
  coupleId,
  currentPlan,
  onPlanUpdate,
  onAdaptationApproved
}) => {
  const [state, setState] = useState<DashboardState>({
    progressAnalysis: null,
    healthScore: null,
    recommendations: [],
    seasonalInsights: [],
    activeObstacles: [],
    loading: true,
    selectedTimeframe: '30d',
    viewMode: 'overview'
  });

  useEffect(() => {
    loadDashboardData();
  }, [coupleId, currentPlan, state.selectedTimeframe]);

  const loadDashboardData = async () => {
    setState(prev => ({ ...prev, loading: true }));

    try {
      // Load all dashboard data in parallel
      const [
        progressAnalysis,
        healthScore, 
        recommendations,
        seasonalInsights,
        activeObstacles
      ] = await Promise.all([
        analyzeProgress(),
        calculateHealthScore(),
        getRecommendations(),
        getSeasonalInsights(),
        getActiveObstacles()
      ]);

      setState(prev => ({
        ...prev,
        progressAnalysis,
        healthScore,
        recommendations,
        seasonalInsights,
        activeObstacles,
        loading: false
      }));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  const analyzeProgress = async (): Promise<ProgressAnalysis> => {
    // This would call the SmartPlanAdjustmentEngine
    return {
      overallProgress: 0.65,
      velocityTrend: 'steady',
      engagementLevel: 0.78,
      obstacleImpact: 0.3,
      seasonalInfluence: 0.2,
      partnerSyncStatus: 'good',
      recommendations: []
    };
  };

  const calculateHealthScore = async (): Promise<PlanHealthScore> => {
    return {
      score: 78,
      factors: {
        progressVelocity: 0.7,
        goalAlignment: 0.85,
        taskEngagement: 0.78,
        obstacleManagement: 0.6,
        seasonalAdaptation: 0.8,
        partnerSynchronization: 0.82
      },
      alerts: [
        {
          id: 'alert_1',
          type: 'warning',
          title: 'Obstacle Impact Increasing',
          description: 'Recent obstacles are taking longer to resolve',
          suggestedAction: 'Consider alternative approaches for current challenges',
          priority: 'medium',
          timestamp: new Date(),
          dismissed: false
        }
      ],
      strengths: [
        'Strong partner alignment',
        'High task engagement',
        'Good seasonal adaptation'
      ],
      concerns: [
        'Increasing obstacle resolution time',
        'Slightly declining progress velocity'
      ]
    };
  };

  const getRecommendations = async (): Promise<AdaptationRecommendation[]> => {
    return [
      {
        type: 'approach_change',
        confidence: 0.85,
        reasoning: [
          'Current communication tasks showing low engagement',
          'Partner feedback suggests need for more structured approach',
          'Similar couples have succeeded with guided exercises'
        ],
        suggestedChanges: {
          addStructure: true,
          useGuidedExercises: true,
          increaseCheckpoints: true
        },
        expectedImprovement: 0.4,
        riskAssessment: 'Low risk - builds on existing strengths',
        implementationPlan: [
          'Introduce structured communication templates',
          'Schedule weekly guided exercises',
          'Add progress checkpoints after each exercise'
        ]
      },
      {
        type: 'timeline_change',
        confidence: 0.7,
        reasoning: [
          'Current pace may be too aggressive for upcoming busy season',
          'Historical data shows slower progress during this period',
          'Partner schedules indicating reduced availability'
        ],
        suggestedChanges: {
          extendTimeline: 0.25,
          addBufferTime: true,
          adjustMilestones: true
        },
        expectedImprovement: 0.3,
        riskAssessment: 'Very low risk - prevents future stress',
        implementationPlan: [
          'Extend goal deadlines by 25%',
          'Add 2-day buffer to each milestone',
          'Reschedule non-critical tasks'
        ]
      }
    ];
  };

  const getSeasonalInsights = async (): Promise<SeasonalPattern[]> => {
    return currentPlan.seasonalPatterns.filter(pattern => 
      isUpcomingPattern(pattern)
    );
  };

  const getActiveObstacles = async (): Promise<ObstacleRecord[]> => {
    return currentPlan.obstacleLog.filter(obstacle => 
      obstacle.frequency !== 'rare' && obstacle.severity !== 'low'
    );
  };

  const isUpcomingPattern = (pattern: SeasonalPattern): boolean => {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    return pattern.startDate >= now && pattern.startDate <= thirtyDaysFromNow;
  };

  const handleRecommendationApproval = (recommendation: AdaptationRecommendation) => {
    onAdaptationApproved(recommendation);
    setState(prev => ({
      ...prev,
      recommendations: prev.recommendations.filter(r => r !== recommendation)
    }));
  };

  const handleRecommendationDismiss = (recommendation: AdaptationRecommendation) => {
    setState(prev => ({
      ...prev,
      recommendations: prev.recommendations.filter(r => r !== recommendation)
    }));
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Health Score Card */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Plan Health Score</h3>
          <div className="flex items-center">
            <span className="text-3xl font-bold text-blue-600">
              {state.healthScore?.score || 0}
            </span>
            <span className="text-gray-500 ml-1">/100</span>
          </div>
        </div>
        
        {state.healthScore && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Object.entries(state.healthScore.factors).map(([key, value]) => (
              <div key={key} className="text-center">
                <div className="text-sm text-gray-600 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </div>
                <div className="text-lg font-medium text-gray-900">
                  {Math.round(value * 100)}%
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${value * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Progress Overview */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Progress Overview</h3>
        {state.progressAnalysis && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {Math.round(state.progressAnalysis.overallProgress * 100)}%
              </div>
              <div className="text-sm text-gray-600">Overall Progress</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-medium text-gray-900 capitalize">
                {state.progressAnalysis.velocityTrend}
              </div>
              <div className="text-sm text-gray-600">Velocity Trend</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-medium text-gray-900">
                {Math.round(state.progressAnalysis.engagementLevel * 100)}%
              </div>
              <div className="text-sm text-gray-600">Engagement Level</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-medium text-gray-900 capitalize">
                {state.progressAnalysis.partnerSyncStatus}
              </div>
              <div className="text-sm text-gray-600">Partner Sync</div>
            </div>
          </div>
        )}
      </div>

      {/* Active Alerts */}
      {state.healthScore?.alerts && state.healthScore.alerts.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Active Alerts</h3>
          <div className="space-y-3">
            {state.healthScore.alerts.map(alert => (
              <div key={alert.id} className={`p-4 rounded-lg border-l-4 ${
                alert.type === 'critical' ? 'bg-red-50 border-red-400' :
                alert.type === 'warning' ? 'bg-yellow-50 border-yellow-400' :
                'bg-blue-50 border-blue-400'
              }`}>
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium text-gray-900">{alert.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">{alert.description}</p>
                    <p className="text-sm text-gray-700 mt-2 font-medium">
                      Suggested: {alert.suggestedAction}
                    </p>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                    alert.priority === 'high' ? 'bg-red-100 text-red-800' :
                    alert.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {alert.priority}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {state.recommendations.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Smart Recommendations ({state.recommendations.length})
          </h3>
          <div className="space-y-4">
            {state.recommendations.map((recommendation, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900 capitalize">
                      {recommendation.type.replace('_', ' ')}
                    </h4>
                    <div className="flex items-center mt-1">
                      <span className="text-sm text-gray-500">Confidence:</span>
                      <span className="ml-2 text-sm font-medium text-green-600">
                        {Math.round(recommendation.confidence * 100)}%
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    Expected improvement: +{Math.round(recommendation.expectedImprovement * 100)}%
                  </div>
                </div>
                
                <div className="mb-3">
                  <h5 className="text-sm font-medium text-gray-700 mb-2">Reasoning:</h5>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {recommendation.reasoning.map((reason, i) => (
                      <li key={i} className="flex items-start">
                        <span className="text-blue-500 mr-2">•</span>
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mb-3">
                  <h5 className="text-sm font-medium text-gray-700 mb-2">Implementation Plan:</h5>
                  <ol className="text-sm text-gray-600 space-y-1">
                    {recommendation.implementationPlan.map((step, i) => (
                      <li key={i} className="flex items-start">
                        <span className="text-blue-500 mr-2 font-medium">{i + 1}.</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-500">
                    Risk: {recommendation.riskAssessment}
                  </div>
                  <div className="space-x-2">
                    <button
                      onClick={() => handleRecommendationDismiss(recommendation)}
                      className="px-3 py-1 text-sm border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
                    >
                      Dismiss
                    </button>
                    <button
                      onClick={() => handleRecommendationApproval(recommendation)}
                      className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Apply Changes
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderProgressView = () => (
    <div className="space-y-6">
      {/* Progress Charts would go here */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Progress Trends</h3>
        <div className="h-64 bg-gray-100 rounded flex items-center justify-center">
          <p className="text-gray-500">Progress charts would be rendered here</p>
        </div>
      </div>

      {/* Goal Progress */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Goal Progress</h3>
        <div className="space-y-4">
          {currentPlan.goals.map(goal => (
            <div key={goal.id} className="border rounded-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-medium text-gray-900">{goal.title}</h4>
                <div className="text-sm text-gray-500">
                  {Math.round(goal.progressPercentage * 100)}%
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full" 
                  style={{ width: `${goal.progressPercentage * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Target: {goal.targetDate.toLocaleDateString()}</span>
                <span className={`capitalize px-2 py-1 rounded text-xs ${
                  goal.status === 'completed' ? 'bg-green-100 text-green-800' :
                  goal.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {goal.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderObstaclesView = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Active Obstacles</h3>
        {state.activeObstacles.length > 0 ? (
          <div className="space-y-4">
            {state.activeObstacles.map(obstacle => (
              <div key={obstacle.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-gray-900">{obstacle.title}</h4>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                    obstacle.severity === 'critical' ? 'bg-red-100 text-red-800' :
                    obstacle.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                    obstacle.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {obstacle.severity}
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-3">{obstacle.description}</p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Type:</span>
                    <span className="ml-2 capitalize">{obstacle.type}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Frequency:</span>
                    <span className="ml-2 capitalize">{obstacle.frequency}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Occurrences:</span>
                    <span className="ml-2">{obstacle.occurrenceCount}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Last Seen:</span>
                    <span className="ml-2">{obstacle.lastEncountered.toLocaleDateString()}</span>
                  </div>
                </div>
                {obstacle.successfulInterventions.length > 0 && (
                  <div className="mt-3">
                    <span className="text-sm font-medium text-gray-700">Successful Interventions:</span>
                    <div className="mt-1 text-sm text-gray-600">
                      {obstacle.successfulInterventions.map(intervention => 
                        intervention.description
                      ).join(', ')}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No active obstacles detected.</p>
        )}
      </div>
    </div>
  );

  const renderSeasonalView = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Upcoming Seasonal Patterns</h3>
        {state.seasonalInsights.length > 0 ? (
          <div className="space-y-4">
            {state.seasonalInsights.map(pattern => (
              <div key={pattern.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-gray-900">{pattern.name}</h4>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                    pattern.impact === 'positive' ? 'bg-green-100 text-green-800' :
                    pattern.impact === 'negative' ? 'bg-red-100 text-red-800' :
                    pattern.impact === 'mixed' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {pattern.impact}
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-3">{pattern.description}</p>
                <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                  <div>
                    <span className="font-medium text-gray-700">Start Date:</span>
                    <span className="ml-2">{pattern.startDate.toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Severity:</span>
                    <span className="ml-2 capitalize">{pattern.severity}</span>
                  </div>
                </div>
                {pattern.proactiveActions.length > 0 && (
                  <div>
                    <span className="text-sm font-medium text-gray-700">Proactive Actions:</span>
                    <ul className="mt-1 text-sm text-gray-600 list-disc list-inside">
                      {pattern.proactiveActions.map((action, i) => (
                        <li key={i}>{action}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No upcoming seasonal patterns identified.</p>
        )}
      </div>
    </div>
  );

  const renderViewContent = () => {
    switch (state.viewMode) {
      case 'progress':
        return renderProgressView();
      case 'obstacles':
        return renderObstaclesView();
      case 'seasonal':
        return renderSeasonalView();
      default:
        return renderOverview();
    }
  };

  if (state.loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Adaptive Planning Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Intelligent coaching plan management with continuous adaptation
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'overview', label: 'Overview' },
            { key: 'progress', label: 'Progress' },
            { key: 'obstacles', label: 'Obstacles' },
            { key: 'seasonal', label: 'Seasonal' }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setState(prev => ({ ...prev, viewMode: tab.key as any }))}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                state.viewMode === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Timeframe Selector */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">Timeframe:</label>
          <select
            value={state.selectedTimeframe}
            onChange={(e) => setState(prev => ({ 
              ...prev, 
              selectedTimeframe: e.target.value as '7d' | '30d' | '90d'
            }))}
            className="border border-gray-300 rounded-md px-3 py-1 text-sm"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
        
        <button
          onClick={loadDashboardData}
          className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
        >
          Refresh Data
        </button>
      </div>

      {/* Main Content */}
      {renderViewContent()}
    </div>
  );
};

export default AdaptivePlanningDashboard;