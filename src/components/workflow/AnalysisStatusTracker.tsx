import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  Loader, 
  Play, 
  Pause, 
  X, 
  BarChart3,
  Brain,
  Star,
  Hash,
  PenTool,
  Zap,
  RefreshCw
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { analysisManager } from '../../lib/workflow/AgenticAnalysisManager';
import type { AnalysisWorkflowStatus } from '../../types/workflow';

interface AnalysisStatusTrackerProps {
  userId: string;
  onStatusChange?: (status: AnalysisWorkflowStatus[]) => void;
  compact?: boolean;
  showControls?: boolean;
}

const AnalysisStatusTracker: React.FC<AnalysisStatusTrackerProps> = ({
  userId,
  onStatusChange,
  compact = false,
  showControls = true
}) => {
  const [analysisStatuses, setAnalysisStatuses] = useState<AnalysisWorkflowStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [realtimeChannel, setRealtimeChannel] = useState<any>(null);

  useEffect(() => {
    if (userId) {
      loadAnalysisStatuses();
      setupRealtimeUpdates();
    }

    return () => {
      if (realtimeChannel) {
        realtimeChannel.unsubscribe();
      }
    };
  }, [userId]);

  const loadAnalysisStatuses = async () => {
    try {
      setIsLoading(true);
      const statuses = await analysisManager.getUserAnalysisProgress(userId);
      setAnalysisStatuses(statuses);
      onStatusChange?.(statuses);
    } catch (error: any) {
      console.error('Error loading analysis statuses:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setupRealtimeUpdates = () => {
    const channel = supabase
      .channel(`user_${userId}`)
      .on('broadcast', { event: 'analysis_started' }, (payload) => {
        console.log('Analysis started:', payload);
        loadAnalysisStatuses();
      })
      .on('broadcast', { event: 'analysis_progress' }, (payload) => {
        console.log('Analysis progress:', payload);
        updateAnalysisProgress(payload.payload);
      })
      .on('broadcast', { event: 'analysis_completed' }, (payload) => {
        console.log('Analysis completed:', payload);
        loadAnalysisStatuses();
      })
      .subscribe();

    setRealtimeChannel(channel);
  };

  const updateAnalysisProgress = (progressData: any) => {
    setAnalysisStatuses(prev => 
      prev.map(status => 
        status.analysis_type === progressData.analysis_type
          ? {
              ...status,
              progress_percentage: progressData.progress,
              status: progressData.status,
              updated_at: new Date().toISOString()
            }
          : status
      )
    );
  };

  const getAnalysisIcon = (analysisType: string) => {
    switch (analysisType) {
      case 'psychological': return Brain;
      case 'palmistry': return {
        icon: () => <div className="text-lg">🖐️</div>,
        className: 'w-5 h-5'
      };
      case 'astrology': return Star;
      case 'numerology': return Hash;
      case 'handwriting': return PenTool;
      default: return BarChart3;
    }
  };

  const getStatusIcon = (status: string, progress: number) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'processing':
        return <Loader className="w-4 h-4 text-blue-600 animate-spin" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'failed':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'paused':
        return <Pause className="w-4 h-4 text-gray-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-50 text-yellow-800 border-yellow-200';
      case 'processing': return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'completed': return 'bg-green-50 text-green-800 border-green-200';
      case 'failed': return 'bg-red-50 text-red-800 border-red-200';
      case 'paused': return 'bg-gray-50 text-gray-800 border-gray-200';
      default: return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  const getProgressBarColor = (status: string) => {
    switch (status) {
      case 'processing': return 'bg-blue-500';
      case 'completed': return 'bg-green-500';
      case 'failed': return 'bg-red-500';
      default: return 'bg-gray-300';
    }
  };

  const formatAnalysisName = (analysisType: string) => {
    return analysisType.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
  };

  const handleCancelAnalysis = async (analysisType: string) => {
    try {
      await analysisManager.cancelAnalysis(userId, analysisType);
      await loadAnalysisStatuses();
    } catch (error: any) {
      console.error('Error cancelling analysis:', error);
    }
  };

  const handleRetryAnalysis = async (analysisType: string) => {
    try {
      console.log('Retrying analysis:', analysisType);

      // Reset analysis status to pending and increment retry count
      const { error: updateError } = await supabase
        .from('analysis_workflow_status')
        .update({
          status: 'pending',
          progress_percentage: 0,
          error_message: null,
          retry_count: supabase.sql`COALESCE(retry_count, 0) + 1`,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .eq('analysis_type', analysisType);

      if (updateError) {
        console.error('Error updating analysis status:', updateError);
        throw updateError;
      }

      // Call the analysis manager to restart the analysis
      await analysisManager.retryAnalysis(userId, analysisType);

      // Reload statuses to reflect changes
      await loadAnalysisStatuses();
    } catch (error: any) {
      console.error('Error retrying analysis:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader className="w-6 h-6 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">Loading analysis status...</span>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="space-y-2">
        {analysisStatuses.map((status) => {
          const IconComponent = getAnalysisIcon(status.analysis_type);
          return (
            <div key={status.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border">
              <div className="flex items-center gap-3">
                {typeof IconComponent === 'object' && 'icon' in IconComponent ? (
                  <IconComponent.icon />
                ) : (
                  React.createElement(IconComponent as any, { className: 'w-4 h-4 text-gray-600' })
                )}
                <span className="text-sm font-medium">{formatAnalysisName(status.analysis_type)}</span>
              </div>
              <div className="flex items-center gap-2">
                {getStatusIcon(status.status, status.progress_percentage)}
                <span className="text-xs text-gray-500">{status.progress_percentage}%</span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Analysis Progress</h3>
        <button
          onClick={loadAnalysisStatuses}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="space-y-3">
        {analysisStatuses.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <BarChart3 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No analyses in progress</p>
            <p className="text-sm">Start an analysis to see progress here</p>
          </div>
        ) : (
          analysisStatuses.map((status) => {
            const IconComponent = getAnalysisIcon(status.analysis_type);
            return (
              <div key={status.id} className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {typeof IconComponent === 'object' && 'icon' in IconComponent ? (
                      <IconComponent.icon />
                    ) : (
                      React.createElement(IconComponent as any, { className: 'w-5 h-5 text-gray-600' })
                    )}
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {formatAnalysisName(status.analysis_type)}
                      </h4>
                      <p className="text-xs text-gray-500">
                        {status.started_at && new Date(status.started_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(status.status)}`}>
                      {status.status.charAt(0).toUpperCase() + status.status.slice(1)}
                    </span>
                    {getStatusIcon(status.status, status.progress_percentage)}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Progress</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">{status.progress_percentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${getProgressBarColor(status.status)}`}
                      style={{ width: `${status.progress_percentage}%` }}
                    />
                  </div>
                </div>

                {/* Estimated Time */}
                {status.estimated_completion_time && status.status === 'processing' && (
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                    <Clock className="w-3 h-3" />
                    <span>Est. completion: {new Date(status.estimated_completion_time).toLocaleTimeString()}</span>
                  </div>
                )}

                {/* Error Message */}
                {status.error_message && (
                  <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg mb-3">
                    <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-red-800">
                      <p className="font-medium mb-1">Analysis Failed</p>
                      <p>{status.error_message}</p>
                    </div>
                  </div>
                )}

                {/* Controls */}
                {showControls && (
                  <div className="flex gap-2">
                    {status.status === 'processing' && (
                      <button
                        onClick={() => handleCancelAnalysis(status.analysis_type)}
                        className="flex items-center gap-1 px-3 py-1 text-xs text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 rounded transition-colors"
                      >
                        <X className="w-3 h-3" />
                        Cancel
                      </button>
                    )}
                    {status.status === 'failed' && (
                      <button
                        onClick={() => handleRetryAnalysis(status.analysis_type)}
                        className="flex items-center gap-1 px-3 py-1 text-xs text-blue-600 hover:text-blue-700 border border-blue-200 hover:border-blue-300 rounded transition-colors"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Retry
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default AnalysisStatusTracker;