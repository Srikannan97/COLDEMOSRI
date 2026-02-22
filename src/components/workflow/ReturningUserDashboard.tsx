import React, { useState, useEffect } from 'react';
import { safeDecrypt } from '../../lib/encryption/user-data-encryption';
import {
  BarChart3,
  Star,
  Target,
  Heart,
  TrendingUp,
  CheckCircle,
  Clock,
  AlertTriangle,
  RefreshCw,
  Play,
  ArrowRight,
  Users,
  Zap,
  Calendar,
  Award,
  Share,
  Eye,
  Brain,
  Hash,
  PenTool
} from 'lucide-react';
import { analysisManager } from '../../lib/workflow/AgenticAnalysisManager';
import * as database from '../../lib/database';
import AnalysisStatusTracker from './AnalysisStatusTracker';
import AnalysisProgressBanner from './AnalysisProgressBanner';
import PartnerCompatibilityHub from './PartnerCompatibilityHub';
import type { AnalysisWorkflowStatus, PartnerCompatibilityMatch, UserAnalysisProgress } from '../../types/workflow';
import type { IndividualUserProfile, IndividualPrivacySettings, IndividualSpiritualInsights, IndividualSpiritualSummary } from '../../types/database';

interface ReturningUserDashboardProps {
  userId: string;
  profile: IndividualUserProfile | null;
  privacySettings: IndividualPrivacySettings | null;
  onAnalysisStart?: (analysisType: string) => void;
}

const ReturningUserDashboard: React.FC<ReturningUserDashboardProps> = ({
  userId,
  profile,
  privacySettings,
  onAnalysisStart
}) => {
  const [activeView, setActiveView] = useState<'overview' | 'analyses' | 'partners' | 'history'>('overview');
  const [analysisStatuses, setAnalysisStatuses] = useState<AnalysisWorkflowStatus[]>([]);
  const [partnerMatches, setPartnerMatches] = useState<PartnerCompatibilityMatch[]>([]);
  const [analysisProgress, setAnalysisProgress] = useState<UserAnalysisProgress | null>(null);
  const [spiritualInsights, setSpiritualInsights] = useState<IndividualSpiritualInsights[]>([]);
  const [spiritualSummary, setSpiritualSummary] = useState<IndividualSpiritualSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const analysisTypes = [
    {
      key: 'psychological',
      name: 'Psychological Assessment',
      icon: Brain,
      description: 'Deep personality and behavioral analysis',
      color: 'blue',
      estimatedTime: '15 min'
    },
    {
      key: 'palmistry',
      name: 'Palmistry Reading',
      icon: () => <div className="text-lg">🖐️</div>,
      description: 'Hand-based life path insights',
      color: 'purple',
      estimatedTime: '20 min'
    },
    {
      key: 'astrology',
      name: 'Astrological Chart',
      icon: Star,
      description: 'Celestial influences on personality',
      color: 'yellow',
      estimatedTime: '18 min'
    },
    {
      key: 'numerology',
      name: 'Numerological Profile',
      icon: Hash,
      description: 'Numbers-based life insights',
      color: 'green',
      estimatedTime: '12 min'
    },
    {
      key: 'handwriting',
      name: 'Handwriting Analysis',
      icon: PenTool,
      description: 'Character traits from writing style',
      color: 'indigo',
      estimatedTime: '25 min'
    }
  ];

  useEffect(() => {
    if (userId) {
      loadReturningUserData();
    }
  }, [userId]);

  const loadReturningUserData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('🔄 ReturningUserDashboard: Loading user data for userId:', userId);

      // Load spiritual insights and try to load workflow status (if table exists)
      const [spiritualData, spiritualSummaryData] = await Promise.all([
        database.getUserSpiritualInsights(userId),
        database.getUserSpiritualSummary(userId)
      ]);

      setSpiritualInsights(spiritualData || []);
      setSpiritualSummary(spiritualSummaryData);

      console.log('✅ ReturningUserDashboard: Loaded spiritual insights:', spiritualData?.length || 0);
      console.log('✅ ReturningUserDashboard: Loaded spiritual summary:', spiritualSummaryData);

      // Try to load workflow statuses, but don't fail if table doesn't exist
      try {
        const statuses = await analysisManager.getUserAnalysisProgress(userId);
        setAnalysisStatuses(statuses || []);

        // Calculate analysis progress based on spiritual insights instead of workflow status
        const progress = calculateUserProgressFromSpiritualData(spiritualData || [], spiritualSummaryData);
        setAnalysisProgress(progress);

        console.log('✅ ReturningUserDashboard: Loaded workflow status');
      } catch (workflowError) {
        console.warn('⚠️ ReturningUserDashboard: Workflow status table not available, using spiritual insights only:', workflowError);

        // Fallback: Calculate progress from spiritual insights
        const progress = calculateUserProgressFromSpiritualData(spiritualData || [], spiritualSummaryData);
        setAnalysisProgress(progress);
      }

    } catch (error: any) {
      console.error('❌ ReturningUserDashboard: Error loading user data:', error);
      setError('Failed to load your dashboard data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateUserProgress = (statuses: AnalysisWorkflowStatus[]): UserAnalysisProgress => {
    const totalAnalyses = analysisTypes.length;
    const completedAnalyses = statuses.filter(s => s.status === 'completed').length;
    const progressPercentage = Math.round((completedAnalyses / totalAnalyses) * 100);

    const analysisStatusMap = {} as any;
    statuses.forEach(status => {
      analysisStatusMap[status.analysis_type] = status;
    });

    return {
      user_id: userId,
      total_analyses: totalAnalyses,
      completed_analyses: completedAnalyses,
      progress_percentage: progressPercentage,
      analysis_statuses: analysisStatusMap,
      partner_matches: partnerMatches,
      last_updated: new Date().toISOString()
    };
  };

  const calculateUserProgressFromSpiritualData = (
    insights: IndividualSpiritualInsights[],
    summary: IndividualSpiritualSummary | null
  ): UserAnalysisProgress => {
    const totalAnalyses = 4; // palmistry, astrology, numerology, handwriting
    const completedAnalyses = summary?.total_insights || 0;
    const progressPercentage = Math.round((completedAnalyses / totalAnalyses) * 100);

    // Create analysis status map based on spiritual insights
    const analysisStatusMap = {} as any;

    // Check for each analysis type
    const analysisTypeMap = {
      'palmistry': summary?.has_palmistry || false,
      'astrology': summary?.has_astrology || false,
      'numerology': summary?.has_numerology || false,
      'handwriting': summary?.has_handwriting || false
    };

    Object.entries(analysisTypeMap).forEach(([type, completed]) => {
      analysisStatusMap[type] = {
        analysis_type: type,
        status: completed ? 'completed' : 'not_started',
        progress_percentage: completed ? 100 : 0,
        started_at: completed ? new Date().toISOString() : null,
        completed_at: completed ? new Date().toISOString() : null
      };
    });

    console.log('📊 Calculated progress from spiritual data:', {
      totalAnalyses,
      completedAnalyses,
      progressPercentage,
      analysisStatusMap
    });

    return {
      user_id: userId,
      total_analyses: totalAnalyses,
      completed_analyses: completedAnalyses,
      progress_percentage: progressPercentage,
      analysis_statuses: analysisStatusMap,
      partner_matches: partnerMatches,
      last_updated: new Date().toISOString()
    };
  };

  const getAnalysisStatus = (analysisType: string) => {
    // Try to get from workflow statuses first
    const workflowStatus = analysisStatuses.find(s => s.analysis_type === analysisType);
    if (workflowStatus) {
      return workflowStatus;
    }

    // Fallback to spiritual insights data
    if (analysisProgress?.analysis_statuses) {
      return analysisProgress.analysis_statuses[analysisType];
    }

    return null;
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50 border-green-200';
      case 'processing': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'failed': return 'text-red-600 bg-red-50 border-red-200';
      case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'processing': return <Clock className="w-4 h-4 text-blue-600" />;
      case 'failed': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'pending': return <Clock className="w-4 h-4 text-yellow-600" />;
      default: return <div className="w-4 h-4 rounded-full border-2 border-gray-300" />;
    }
  };

  const handleStartAnalysis = async (analysisType: string) => {
    try {
      // Mock input data - replace with actual form data collection
      const mockInputData = {
        timestamp: new Date().toISOString(),
        user_preferences: {}
      };

      await analysisManager.initializeUserAnalysis(userId, analysisType as any, mockInputData, 'medium');
      onAnalysisStart?.(analysisType);
      await loadReturningUserData();
    } catch (error: any) {
      console.error(`Error starting ${analysisType} analysis:`, error);
      setError(`Failed to start ${analysisType} analysis. Please try again.`);
    }
  };

  const handleRestartAnalysis = async (analysisType: string) => {
    try {
      // Cancel existing analysis first
      await analysisManager.cancelAnalysis(userId, analysisType);
      
      // Wait a moment then restart
      setTimeout(() => {
        handleStartAnalysis(analysisType);
      }, 1000);
    } catch (error: any) {
      console.error(`Error restarting ${analysisType} analysis:`, error);
    }
  };

  const renderOverviewSection = () => (
    <div className="space-y-6">
      {/* Welcome Back Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Welcome back, {safeDecrypt(profile?.display_name || '') || 'User'}!
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {analysisProgress?.completed_analyses === analysisProgress?.total_analyses
                ? 'All your analyses are complete! Review your results and explore partner compatibility.'
                : `Continue your journey - you've completed ${analysisProgress?.completed_analyses || 0} of ${analysisProgress?.total_analyses || 5} analyses.`
              }
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-blue-600 mb-1">
              {analysisProgress?.progress_percentage || 0}%
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Complete</p>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Overall Progress</span>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {analysisProgress?.completed_analyses} / {analysisProgress?.total_analyses} completed
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-blue-500 to-indigo-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${analysisProgress?.progress_percentage || 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => setActiveView('analyses')}
          className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-blue-300 hover:shadow-lg transition-all duration-200 text-left group"
        >
          <div className="flex items-center justify-between mb-3">
            <BarChart3 className="w-8 h-8 text-blue-600 group-hover:scale-110 transition-transform" />
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Continue Analyses</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">Resume or start new assessments</p>
        </button>

        <button
          onClick={() => setActiveView('partners')}
          className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-purple-300 hover:shadow-lg transition-all duration-200 text-left group"
        >
          <div className="flex items-center justify-between mb-3">
            <Users className="w-8 h-8 text-purple-600 group-hover:scale-110 transition-transform" />
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transition-colors" />
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Partner Matches</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">View compatibility results</p>
        </button>

        <button
          onClick={() => setActiveView('history')}
          className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-green-300 hover:shadow-lg transition-all duration-200 text-left group"
        >
          <div className="flex items-center justify-between mb-3">
            <Calendar className="w-8 h-8 text-green-600 group-hover:scale-110 transition-transform" />
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-green-600 transition-colors" />
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Analysis History</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">Review past results</p>
        </button>

        <button
          onClick={() => window.open('/acharya', '_blank')}
          className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-yellow-300 hover:shadow-lg transition-all duration-200 text-left group"
        >
          <div className="flex items-center justify-between mb-3">
            <Award className="w-8 h-8 text-yellow-600 group-hover:scale-110 transition-transform" />
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-yellow-600 transition-colors" />
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Acharya Guidance</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">Get spiritual insights</p>
        </button>
      </div>
    </div>
  );

  const renderAnalysesSection = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Your Analysis Journey</h3>
        <button
          onClick={loadReturningUserData}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {analysisTypes.map((analysisType) => {
          const status = getAnalysisStatus(analysisType.key);
          const IconComponent = analysisType.icon;
          
          return (
            <div key={analysisType.key} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {typeof IconComponent === 'function' && IconComponent.name === '' ? (
                    <IconComponent />
                  ) : (
                    React.createElement(IconComponent as any, { className: `w-6 h-6 text-${analysisType.color}-600` })
                  )}
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">{analysisType.name}</h4>
                    <p className="text-xs text-gray-500">{analysisType.estimatedTime}</p>
                  </div>
                </div>
                {getStatusIcon(status?.status)}
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{analysisType.description}</p>

              {status && status.status === 'processing' && (
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Progress</span>
                    <span className="text-xs text-gray-500">{status.progress_percentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className={`bg-${analysisType.color}-500 h-2 rounded-full transition-all duration-300`}
                      style={{ width: `${status.progress_percentage}%` }}
                    />
                  </div>
                </div>
              )}

              {status && (
                <div className={`text-xs px-2 py-1 rounded-full border mb-4 ${getStatusColor(status.status)}`}>
                  {status.status.charAt(0).toUpperCase() + status.status.slice(1)}
                  {status.completed_at && (
                    <span className="ml-2">
                      ({new Date(status.completed_at).toLocaleDateString()})
                    </span>
                  )}
                </div>
              )}

              <div className="flex gap-2">
                {!status || status.status === 'failed' ? (
                  <button
                    onClick={() => handleStartAnalysis(analysisType.key)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-${analysisType.color}-600 hover:bg-${analysisType.color}-700 text-white rounded-lg transition-colors text-sm`}
                  >
                    <Play className="w-3 h-3" />
                    {status?.status === 'failed' ? 'Retry' : 'Start'}
                  </button>
                ) : status.status === 'completed' ? (
                  <>
                    <button
                      onClick={() => console.log('View results for', analysisType.key)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors text-sm"
                    >
                      <Eye className="w-3 h-3" />
                      View
                    </button>
                    <button
                      onClick={() => console.log('Share results for', analysisType.key)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors text-sm"
                    >
                      <Share className="w-3 h-3" />
                      Share
                    </button>
                  </>
                ) : status.status === 'processing' ? (
                  <button
                    onClick={() => analysisManager.cancelAnalysis(userId, analysisType.key)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors text-sm"
                  >
                    Cancel
                  </button>
                ) : (
                  <button
                    onClick={() => handleRestartAnalysis(analysisType.key)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-${analysisType.color}-600 hover:bg-${analysisType.color}-700 text-white rounded-lg transition-colors text-sm`}
                  >
                    <RefreshCw className="w-3 h-3" />
                    Restart
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
        <span className="ml-3 text-gray-600">Loading your dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-12">
        <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-red-500" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Something went wrong</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
        <button
          onClick={loadReturningUserData}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  const navigation = [
    { key: 'overview', label: 'Overview', icon: TrendingUp },
    { key: 'analyses', label: 'Analyses', icon: BarChart3 },
    { key: 'partners', label: 'Partners', icon: Users },
    { key: 'history', label: 'History', icon: Calendar }
  ];

  return (
    <div className="space-y-6">
      {/* Analysis Progress Banner */}
      <AnalysisProgressBanner 
        analysisStatuses={analysisStatuses} 
        position="top"
        autoHide={true}
        autoHideDelay={10000}
      />

      {/* Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8">
          {navigation.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveView(key as any)}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeView === key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      {activeView === 'overview' && renderOverviewSection()}
      {activeView === 'analyses' && renderAnalysesSection()}
      {activeView === 'partners' && (
        <PartnerCompatibilityHub 
          userId={userId} 
          profile={profile} 
          privacySettings={privacySettings} 
        />
      )}
      {activeView === 'history' && (
        <AnalysisStatusTracker 
          userId={userId}
          onStatusChange={setAnalysisStatuses}
          compact={false}
          showControls={true}
        />
      )}
    </div>
  );
};

export default ReturningUserDashboard;