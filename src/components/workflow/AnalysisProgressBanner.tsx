import React, { useState, useEffect } from 'react';
import { 
  Loader, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  X,
  Minimize2,
  Maximize2,
  Brain,
  Star,
  Hash,
  PenTool
} from 'lucide-react';
import type { AnalysisWorkflowStatus } from '../../types/workflow';

interface AnalysisProgressBannerProps {
  analysisStatuses: AnalysisWorkflowStatus[];
  onClose?: () => void;
  position?: 'top' | 'bottom';
  autoHide?: boolean;
  autoHideDelay?: number;
}

const AnalysisProgressBanner: React.FC<AnalysisProgressBannerProps> = ({
  analysisStatuses,
  onClose,
  position = 'top',
  autoHide = false,
  autoHideDelay = 5000
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  // Filter to show only active analyses (not completed/failed)
  const activeAnalyses = analysisStatuses.filter(status => 
    status.status === 'processing' || status.status === 'pending'
  );

  // Filter completed analyses for recent notifications
  const recentCompletedAnalyses = analysisStatuses.filter(status => {
    if (status.status !== 'completed') return false;
    if (!status.completed_at) return false;
    
    const completedTime = new Date(status.completed_at).getTime();
    const now = Date.now();
    const timeDiff = now - completedTime;
    
    return timeDiff < autoHideDelay; // Show for the auto-hide delay period
  });

  const shouldShow = activeAnalyses.length > 0 || recentCompletedAnalyses.length > 0;

  useEffect(() => {
    if (autoHide && recentCompletedAnalyses.length > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, autoHideDelay);
      
      return () => clearTimeout(timer);
    }
  }, [recentCompletedAnalyses.length, autoHide, autoHideDelay]);

  const getAnalysisIcon = (analysisType: string) => {
    switch (analysisType) {
      case 'psychological': return Brain;
      case 'palmistry': return () => <div className="text-sm">🖐️</div>;
      case 'astrology': return Star;
      case 'numerology': return Hash;
      case 'handwriting': return PenTool;
      default: return Clock;
    }
  };

  const formatAnalysisName = (analysisType: string) => {
    return analysisType.charAt(0).toUpperCase() + analysisType.slice(1);
  };

  const handleClose = () => {
    setIsVisible(false);
    onClose?.();
  };

  if (!shouldShow || !isVisible) {
    return null;
  }

  const positionClasses = position === 'top' 
    ? 'top-0 border-b' 
    : 'bottom-0 border-t';

  return (
    <div className={`fixed left-0 right-0 z-50 ${positionClasses} bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-lg`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {!isMinimized ? (
          <div className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Loader className="w-5 h-5 text-blue-600 animate-spin" />
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {activeAnalyses.length > 0 ? 'Analyses in Progress' : 'Recently Completed'}
                  </span>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  {/* Active Analyses */}
                  {activeAnalyses.map((status) => {
                    const IconComponent = getAnalysisIcon(status.analysis_type);
                    return (
                      <div key={status.id} className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 px-3 py-1 rounded-full">
                        {typeof IconComponent === 'function' && IconComponent.name === '' ? (
                          <IconComponent />
                        ) : (
                          React.createElement(IconComponent as any, { className: 'w-4 h-4 text-blue-600' })
                        )}
                        <span className="text-sm font-medium text-blue-800 dark:text-blue-300">
                          {formatAnalysisName(status.analysis_type)}
                        </span>
                        <div className="flex items-center gap-1">
                          {status.status === 'processing' ? (
                            <>
                              <Loader className="w-3 h-3 text-blue-600 animate-spin" />
                              <span className="text-xs text-blue-600">{status.progress_percentage}%</span>
                            </>
                          ) : (
                            <Clock className="w-3 h-3 text-yellow-600" />
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Recently Completed Analyses */}
                  {recentCompletedAnalyses.map((status) => {
                    const IconComponent = getAnalysisIcon(status.analysis_type);
                    return (
                      <div key={status.id} className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 px-3 py-1 rounded-full">
                        {typeof IconComponent === 'function' && IconComponent.name === '' ? (
                          <IconComponent />
                        ) : (
                          React.createElement(IconComponent as any, { className: 'w-4 h-4 text-green-600' })
                        )}
                        <span className="text-sm font-medium text-green-800 dark:text-green-300">
                          {formatAnalysisName(status.analysis_type)}
                        </span>
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span className="text-xs text-green-600">Complete</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsMinimized(true)}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded transition-colors"
                  title="Minimize"
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
                <button
                  onClick={handleClose}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded transition-colors"
                  title="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Progress Details */}
            {activeAnalyses.length > 0 && (
              <div className="mt-3 space-y-2">
                {activeAnalyses.map((status) => (
                  <div key={status.id} className="flex items-center gap-3">
                    <span className="text-sm text-gray-600 dark:text-gray-400 w-20">
                      {formatAnalysisName(status.analysis_type)}
                    </span>
                    <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${status.progress_percentage}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 w-10 text-right">
                      {status.progress_percentage}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          // Minimized view
          <div className="py-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsMinimized(false)}
                  className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <Loader className="w-4 h-4 text-blue-600 animate-spin" />
                  <span className="text-sm font-medium">
                    {activeAnalyses.length} analysis{activeAnalyses.length !== 1 ? 'es' : ''} running
                  </span>
                  <Maximize2 className="w-3 h-3" />
                </button>
              </div>
              
              <button
                onClick={handleClose}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisProgressBanner;