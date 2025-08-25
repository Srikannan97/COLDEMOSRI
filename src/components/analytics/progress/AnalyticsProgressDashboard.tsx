import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Download, Filter, Eye, TrendingUp, Heart, Users, BarChart3, Share2 } from 'lucide-react';
import { Card } from '../../ui/card';
import { Button } from '../../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Badge } from '../../ui/badge';

// Import analytics components
import { MultiDimensionalProgressViz } from '../charts/MultiDimensionalProgressViz';
import { SpiritualGrowthVisualization } from '../charts/SpiritualGrowthVisualization';
import { BehavioralChangeTracking } from '../charts/BehavioralChangeTracking';
import { RelationshipHealthMonitor } from '../health/RelationshipHealthMonitor';
import { InteractiveAnalytics } from './InteractiveAnalytics';
import { CoachDashboardView } from '../coach/CoachDashboardView';
import { AdminDashboardView } from '../admin/AdminDashboardView';
import { RealTimeUpdates } from './RealTimeUpdates';

interface AnalyticsProgressDashboardProps {
  userId?: string;
  coupleId?: string;
  userRole?: 'partner' | 'coach' | 'admin';
  initialTimeRange?: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

interface TimeRangeData {
  label: string;
  value: string;
  days: number;
}

interface FilterOptions {
  domains: string[];
  metrics: string[];
  timeRange: string;
  showPredictions: boolean;
  showComparisons: boolean;
}

const timeRangeOptions: TimeRangeData[] = [
  { label: '7 Days', value: 'weekly', days: 7 },
  { label: '30 Days', value: 'monthly', days: 30 },
  { label: '90 Days', value: 'quarterly', days: 90 },
  { label: '1 Year', value: 'yearly', days: 365 },
];

const psychologicalDomains = [
  'communication', 'trust', 'conflict', 'intimacy', 'time', 'money', 
  'family', 'responsibility', 'repair', 'wellbeing', 'sexual_intimacy',
  'affection', 'power_equity', 'boundaries', 'digital_life', 'parenting',
  'household', 'culture_spirituality', 'mental_health', 'substance_use',
  'safety', 'commitment'
];

export const AnalyticsProgressDashboard: React.FC<AnalyticsProgressDashboardProps> = ({
  userId,
  coupleId,
  userRole = 'partner',
  initialTimeRange = 'monthly'
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [timeRange, setTimeRange] = useState(initialTimeRange);
  const [filters, setFilters] = useState<FilterOptions>({
    domains: psychologicalDomains.slice(0, 10), // Show first 10 by default
    metrics: ['progress', 'health_score', 'trends'],
    timeRange: initialTimeRange,
    showPredictions: true,
    showComparisons: true
  });
  const [isExporting, setIsExporting] = useState(false);
  const [realTimeEnabled, setRealTimeEnabled] = useState(true);

  // Compute dashboard configuration based on user role
  const dashboardConfig = useMemo(() => {
    switch (userRole) {
      case 'coach':
        return {
          showClientOverview: true,
          showInterventionTracking: true,
          showResourceAllocation: true,
          allowExport: true,
          enableRealTime: true
        };
      case 'admin':
        return {
          showPlatformMetrics: true,
          showUserAnalytics: true,
          showPerformanceMetrics: true,
          allowExport: true,
          enableRealTime: true
        };
      default:
        return {
          showPersonalProgress: true,
          showRelationshipHealth: true,
          showGoalTracking: true,
          allowExport: false,
          enableRealTime: true
        };
    }
  }, [userRole]);

  const handleExportDashboard = async () => {
    if (!dashboardConfig.allowExport) return;
    
    setIsExporting(true);
    try {
      // Implementation for exporting dashboard data
      const exportData = {
        timestamp: new Date().toISOString(),
        timeRange,
        filters,
        userRole,
        userId,
        coupleId
      };
      
      // Convert to downloadable format
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `analytics-dashboard-${Date.now()}.json`;
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    } catch (error) {
      console.error('Failed to export dashboard:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleFilterChange = (key: keyof FilterOptions, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Real-time Updates Component */}
      {realTimeEnabled && (
        <RealTimeUpdates
          userId={userId}
          coupleId={coupleId}
          onDataUpdate={() => {
            // Force re-render of analytics components
            setActiveTab(prev => prev);
          }}
        />
      )}

      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Analytics Dashboard
            </h1>
            <p className="text-gray-600">
              Comprehensive progress monitoring and relationship insights
            </p>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Time Range Selector */}
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-40">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {timeRangeOptions.map((range) => (
                  <SelectItem key={range.value} value={range.value}>
                    {range.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Real-time Toggle */}
            <Button
              variant={realTimeEnabled ? "default" : "outline"}
              size="sm"
              onClick={() => setRealTimeEnabled(!realTimeEnabled)}
            >
              <Eye className="h-4 w-4 mr-1" />
              Real-time
            </Button>

            {/* Export Button */}
            {dashboardConfig.allowExport && (
              <Button
                onClick={handleExportDashboard}
                disabled={isExporting}
                size="sm"
                variant="outline"
              >
                <Download className="h-4 w-4 mr-1" />
                {isExporting ? 'Exporting...' : 'Export'}
              </Button>
            )}

            {/* Share Button */}
            <Button size="sm" variant="outline">
              <Share2 className="h-4 w-4 mr-1" />
              Share
            </Button>
          </div>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-6 gap-2 h-auto p-1 bg-white/50 backdrop-blur-sm">
            <TabsTrigger value="overview" className="flex items-center gap-2 py-3">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="progress" className="flex items-center gap-2 py-3">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Progress</span>
            </TabsTrigger>
            <TabsTrigger value="health" className="flex items-center gap-2 py-3">
              <Heart className="h-4 w-4" />
              <span className="hidden sm:inline">Health</span>
            </TabsTrigger>
            <TabsTrigger value="spiritual" className="flex items-center gap-2 py-3">
              <span className="text-xs">🔮</span>
              <span className="hidden sm:inline">Spiritual</span>
            </TabsTrigger>
            {(userRole === 'coach' || userRole === 'admin') && (
              <TabsTrigger value="management" className="flex items-center gap-2 py-3">
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">Management</span>
              </TabsTrigger>
            )}
            <TabsTrigger value="interactive" className="flex items-center gap-2 py-3">
              <Filter className="h-4 w-4" />
              <span className="hidden sm:inline">Interactive</span>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {/* Multi-Dimensional Progress Overview */}
              <Card className="col-span-full lg:col-span-2">
                <div className="p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Progress Overview
                  </h3>
                  <MultiDimensionalProgressViz
                    domains={filters.domains}
                    timeRange={timeRange}
                    userId={userId}
                    coupleId={coupleId}
                    showComparisons={filters.showComparisons}
                  />
                </div>
              </Card>

              {/* Relationship Health Score */}
              <Card>
                <div className="p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Heart className="h-5 w-5 text-red-500" />
                    Relationship Health
                  </h3>
                  <RelationshipHealthMonitor
                    coupleId={coupleId}
                    timeRange={timeRange}
                    compact={true}
                  />
                </div>
              </Card>
            </div>

            {/* Key Metrics Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600 mb-1">87%</div>
                <div className="text-sm text-gray-600">Overall Progress</div>
              </Card>
              <Card className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600 mb-1">12</div>
                <div className="text-sm text-gray-600">Active Goals</div>
              </Card>
              <Card className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600 mb-1">8.2</div>
                <div className="text-sm text-gray-600">Health Score</div>
              </Card>
              <Card className="p-4 text-center">
                <div className="text-2xl font-bold text-pink-600 mb-1">24</div>
                <div className="text-sm text-gray-600">Days Streak</div>
              </Card>
            </div>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-6">
            <Card>
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-6">Multi-Dimensional Progress Analysis</h3>
                <MultiDimensionalProgressViz
                  domains={psychologicalDomains}
                  timeRange={timeRange}
                  userId={userId}
                  coupleId={coupleId}
                  showPredictions={filters.showPredictions}
                  showComparisons={filters.showComparisons}
                  interactive={true}
                />
              </div>
            </Card>

            <Card>
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-6">Behavioral Change Tracking</h3>
                <BehavioralChangeTracking
                  userId={userId}
                  coupleId={coupleId}
                  timeRange={timeRange}
                />
              </div>
            </Card>
          </TabsContent>

          {/* Health Tab */}
          <TabsContent value="health">
            <RelationshipHealthMonitor
              coupleId={coupleId}
              timeRange={timeRange}
              showTrends={true}
              showPredictive={filters.showPredictions}
              showRiskFactors={true}
            />
          </TabsContent>

          {/* Spiritual Tab */}
          <TabsContent value="spiritual">
            <SpiritualGrowthVisualization
              userId={userId}
              coupleId={coupleId}
              timeRange={timeRange}
              showMultiModal={true}
            />
          </TabsContent>

          {/* Management Tab (Coach/Admin only) */}
          {(userRole === 'coach' || userRole === 'admin') && (
            <TabsContent value="management">
              {userRole === 'coach' ? (
                <CoachDashboardView
                  coachId={userId}
                  timeRange={timeRange}
                />
              ) : (
                <AdminDashboardView
                  timeRange={timeRange}
                />
              )}
            </TabsContent>
          )}

          {/* Interactive Tab */}
          <TabsContent value="interactive">
            <InteractiveAnalytics
              userId={userId}
              coupleId={coupleId}
              filters={filters}
              onFiltersChange={setFilters}
              timeRange={timeRange}
            />
          </TabsContent>
        </Tabs>

        {/* Mobile-friendly bottom navigation for smaller screens */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm border-t p-2">
          <div className="flex justify-around">
            {['overview', 'progress', 'health', 'spiritual'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`p-2 rounded-lg ${
                  activeTab === tab 
                    ? 'bg-purple-100 text-purple-600' 
                    : 'text-gray-500'
                }`}
              >
                <div className="text-xs capitalize">{tab}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsProgressDashboard;