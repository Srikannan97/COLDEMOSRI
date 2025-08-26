import React, { useState } from 'react';
import { useAuth } from '../auth/AuthProvider';
import { useAnalyticsData } from '../../hooks/useAnalyticsData';
import {
  RelationshipCompatibilityRadar,
  ProgressVisualization,
  PartnerComparisonCharts,
  GoalTrackingDashboard,
  RelationshipHealthMeter
} from './index';
import { 
  ChartBarIcon, 
  HeartIcon, 
  ArrowTrendingUpIcon as TrendingUpIcon, 
  UserGroupIcon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline';

interface AnalyticsDashboardProps {
  className?: string;
  defaultView?: 'overview' | 'compatibility' | 'progress' | 'goals' | 'health';
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  className = '',
  defaultView = 'overview'
}) => {
  const { user } = useAuth();
  const [activeView, setActiveView] = useState(defaultView);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | '3months' | '6months' | 'year'>('month');

  const { 
    compatibilityData, 
    progressData, 
    goalData, 
    healthScore, 
    loading, 
    error,
    refreshData 
  } = useAnalyticsData(user?.id || '');

  const navigationTabs = [
    { id: 'overview', name: 'Overview', icon: ChartBarIcon },
    { id: 'compatibility', name: 'Compatibility', icon: HeartIcon },
    { id: 'progress', name: 'Progress', icon: TrendingUpIcon },
    { id: 'goals', name: 'Goals', icon: UserGroupIcon },
    { id: 'health', name: 'Health', icon: Cog6ToothIcon },
  ];

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <ChartBarIcon className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to Load Analytics</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={refreshData}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow-lg">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {navigationTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveView(tab.id as any)}
                  className={`${
                    activeView === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
                  aria-current={activeView === tab.id ? 'page' : undefined}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Time Range Selector for applicable views */}
        {(activeView === 'progress' || activeView === 'overview') && (
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-700">Time Range:</span>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="week">Last Week</option>
                <option value="month">Last Month</option>
                <option value="3months">Last 3 Months</option>
                <option value="6months">Last 6 Months</option>
                <option value="year">Last Year</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="space-y-6">
        {activeView === 'overview' && (
          <>
            {/* Health Score and Key Metrics */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                {healthScore && (
                  <RelationshipHealthMeter
                    healthScore={healthScore}
                    showExportButton={true}
                    showDetails={true}
                  />
                )}
              </div>
              <div className="space-y-6">
                {compatibilityData && (
                  <div className="bg-white rounded-lg shadow-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-2">Quick Stats</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Compatibility:</span>
                        <span className="font-medium text-blue-600">
                          {compatibilityData.overallScore.toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Active Goals:</span>
                        <span className="font-medium text-green-600">{goalData.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Progress Points:</span>
                        <span className="font-medium text-purple-600">{progressData.length}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Progress */}
            {progressData.length > 0 && (
              <ProgressVisualization
                data={progressData}
                timeRange={timeRange}
                height={350}
                showExportButton={true}
              />
            )}
          </>
        )}

        {activeView === 'compatibility' && compatibilityData && (
          <RelationshipCompatibilityRadar
            data={compatibilityData}
            height={500}
            showExportButton={true}
            interactive={true}
          />
        )}

        {activeView === 'progress' && (
          <ProgressVisualization
            data={progressData}
            timeRange={timeRange}
            height={500}
            showExportButton={true}
            showTargetLines={true}
          />
        )}

        {activeView === 'goals' && (
          <GoalTrackingDashboard
            goals={goalData}
            showExportButton={true}
            viewType="detailed"
          />
        )}

        {activeView === 'health' && healthScore && (
          <div className="space-y-6">
            <RelationshipHealthMeter
              healthScore={healthScore}
              size={400}
              showExportButton={true}
              showDetails={true}
              animated={true}
            />
            
            {/* Additional Health Insights */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h4 className="text-lg font-medium text-gray-900 mb-4">Health Trends</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Current Trend:</span>
                    <span className={`font-medium ${
                      healthScore.trend === 'improving' ? 'text-green-600' :
                      healthScore.trend === 'declining' ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {healthScore.trend.charAt(0).toUpperCase() + healthScore.trend.slice(1)}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600">
                    Last assessment: {healthScore.lastCalculated.toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6">
                <h4 className="text-lg font-medium text-gray-900 mb-4">Recommendations</h4>
                <div className="space-y-2 text-sm text-gray-700">
                  {healthScore.overall < 60 && (
                    <p className="text-amber-600">• Consider scheduling regular check-ins</p>
                  )}
                  {Object.entries(healthScore.categories)
                    .filter(([, score]) => score < 50)
                    .slice(0, 2)
                    .map(([category], index) => (
                      <p key={index} className="text-blue-600">
                        • Focus on improving {category} skills
                      </p>
                    ))}
                  <p className="text-green-600">• Maintain current strengths</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {((activeView === 'compatibility' && !compatibilityData) ||
          (activeView === 'progress' && progressData.length === 0) ||
          (activeView === 'goals' && goalData.length === 0) ||
          (activeView === 'health' && !healthScore)) && (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <ChartBarIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
            <p className="text-gray-600 mb-6">
              Start using HeartConnect to generate analytics and insights for your relationship.
            </p>
            <button
              onClick={refreshData}
              className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Refresh Data
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;