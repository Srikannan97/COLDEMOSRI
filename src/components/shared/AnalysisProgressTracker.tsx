import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  Clock,
  User,
  Star,
  Hand,
  ArrowRight,
  Award,
  TrendingUp
} from 'lucide-react';

interface AnalysisStatus {
  personalityCompleted: boolean;
  astroCompleted: boolean;
  palmistryCompleted: boolean;
}

interface AnalysisProgressTrackerProps {
  analysisStatus: AnalysisStatus;
  variant?: 'compact' | 'full' | 'card';
  showRecommendation?: boolean;
  className?: string;
}

const AnalysisProgressTracker: React.FC<AnalysisProgressTrackerProps> = ({
  analysisStatus,
  variant = 'full',
  showRecommendation = true,
  className = ''
}) => {
  const navigate = useNavigate();

  const analyses = [
    {
      id: 'personality',
      name: 'Personality Assessment',
      shortName: 'Personality',
      icon: User,
      color: 'blue',
      path: '/dashboard/personality-assessment',
      completed: analysisStatus.personalityCompleted,
      step: 1
    },
    {
      id: 'astro',
      name: 'Astrological Analysis',
      shortName: 'Astrology',
      icon: Star,
      color: 'purple',
      path: '/astro-analysis',
      completed: analysisStatus.astroCompleted,
      step: 2
    },
    {
      id: 'palmistry',
      name: 'Palmistry Reading',
      shortName: 'Palmistry',
      icon: Hand,
      color: 'amber',
      path: '/palmistry-analysis',
      completed: analysisStatus.palmistryCompleted,
      step: 3
    }
  ];

  const completedCount = analyses.filter(analysis => analysis.completed).length;
  const totalCount = analyses.length;
  const completionPercentage = Math.round((completedCount / totalCount) * 100);
  const nextAnalysis = analyses.find(analysis => !analysis.completed);

  const getColorClasses = (color: string, type: 'bg' | 'text' | 'border') => {
    const colorMap = {
      blue: {
        bg: 'bg-blue-500',
        text: 'text-blue-600',
        border: 'border-blue-200'
      },
      purple: {
        bg: 'bg-purple-500',
        text: 'text-purple-600',
        border: 'border-purple-200'
      },
      amber: {
        bg: 'bg-amber-500',
        text: 'text-amber-600',
        border: 'border-amber-200'
      }
    };
    return colorMap[color as keyof typeof colorMap]?.[type] || colorMap.blue[type];
  };

  if (variant === 'compact') {
    return (
      <div className={`flex items-center space-x-3 ${className}`}>
        <div className="flex items-center space-x-1">
          {analyses.map((analysis, index) => {
            const IconComponent = analysis.icon;
            return (
              <div
                key={analysis.id}
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  analysis.completed
                    ? 'bg-green-100 dark:bg-green-900/30'
                    : 'bg-gray-100 dark:bg-gray-700'
                }`}
              >
                {analysis.completed ? (
                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                ) : (
                  <IconComponent className={`w-4 h-4 ${getColorClasses(analysis.color, 'text')} dark:text-gray-400`} />
                )}
              </div>
            );
          })}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">Analysis Progress</span>
            <span className="font-medium text-gray-900 dark:text-white">{completionPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className={`bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 ${className}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Analysis Progress</h3>
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-yellow-500" />
            <span className="text-lg font-bold text-gray-900 dark:text-white">{completionPercentage}%</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-4">
          {analyses.map((analysis) => {
            const IconComponent = analysis.icon;
            return (
              <div
                key={analysis.id}
                className={`text-center p-3 rounded-lg border-2 ${
                  analysis.completed
                    ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20'
                    : `${getColorClasses(analysis.color, 'border')} dark:border-gray-700 bg-gray-50 dark:bg-gray-800`
                }`}
              >
                <div className={`w-8 h-8 mx-auto mb-2 rounded-full flex items-center justify-center ${
                  analysis.completed
                    ? 'bg-green-100 dark:bg-green-900/30'
                    : `${getColorClasses(analysis.color, 'bg').replace('500', '100')} dark:bg-gray-700`
                }`}>
                  {analysis.completed ? (
                    <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                  ) : (
                    <IconComponent className={`w-5 h-5 ${getColorClasses(analysis.color, 'text')} dark:text-gray-400`} />
                  )}
                </div>
                <div className="text-xs font-medium text-gray-900 dark:text-white">
                  {analysis.shortName}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Step {analysis.step}
                </div>
              </div>
            );
          })}
        </div>

        {showRecommendation && nextAnalysis && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Recommended next:</p>
                <p className="font-medium text-gray-900 dark:text-white">{nextAnalysis.name}</p>
              </div>
              <button
                onClick={() => navigate(nextAnalysis.path)}
                className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-200"
              >
                <span>Start</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Full variant
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Analysis Progress</h2>
          <p className="text-gray-600 dark:text-gray-300">
            {completedCount} of {totalCount} analyses completed
          </p>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{completionPercentage}%</div>
          <div className="text-gray-500 dark:text-gray-400 text-sm">Complete</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
        <div 
          className="bg-gradient-to-r from-blue-500 to-purple-600 h-4 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
          style={{ width: `${Math.max(completionPercentage, 10)}%` }}
        >
          {completionPercentage > 15 && (
            <TrendingUp className="w-3 h-3 text-white" />
          )}
        </div>
      </div>

      {/* Analysis Steps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {analyses.map((analysis, index) => {
          const IconComponent = analysis.icon;
          const isAvailable = index === 0 || analyses[index - 1].completed;
          
          return (
            <div
              key={analysis.id}
              className={`relative p-6 rounded-xl border-2 transition-all duration-200 ${
                analysis.completed
                  ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20'
                  : isAvailable
                  ? `${getColorClasses(analysis.color, 'border')} dark:border-gray-700 bg-white dark:bg-gray-800 hover:shadow-lg`
                  : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 opacity-75'
              }`}
            >
              {/* Step indicator */}
              <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  analysis.completed
                    ? 'bg-green-100 dark:bg-green-900/30'
                    : isAvailable
                    ? `${getColorClasses(analysis.color, 'bg').replace('500', '100')} dark:${getColorClasses(analysis.color, 'bg').replace('500', '900/30')}`
                    : 'bg-gray-100 dark:bg-gray-700'
                }`}>
                  {analysis.completed ? (
                    <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                  ) : (
                    <IconComponent className={`w-6 h-6 ${
                      isAvailable 
                        ? `${getColorClasses(analysis.color, 'text')} dark:text-gray-300` 
                        : 'text-gray-400 dark:text-gray-500'
                    }`} />
                  )}
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  analysis.completed
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                    : `${getColorClasses(analysis.color, 'bg').replace('500', '100')} dark:${getColorClasses(analysis.color, 'bg').replace('500', '900/30')} ${getColorClasses(analysis.color, 'text')} dark:text-gray-300`
                }`}>
                  Step {analysis.step}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {analysis.name}
              </h3>

              <div className="flex items-center justify-between">
                <span className={`text-sm ${
                  analysis.completed
                    ? 'text-green-600 dark:text-green-400 font-medium'
                    : 'text-gray-500 dark:text-gray-400'
                }`}>
                  {analysis.completed ? 'Completed' : isAvailable ? 'Available' : 'Locked'}
                </span>
                
                {isAvailable && (
                  <button
                    onClick={() => navigate(analysis.path)}
                    className={`text-sm font-medium transition-colors ${
                      analysis.completed
                        ? 'text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300'
                        : `${getColorClasses(analysis.color, 'text')} dark:text-gray-300 hover:text-gray-900 dark:hover:text-white`
                    }`}
                  >
                    {analysis.completed ? 'View Results' : 'Start Now'} →
                  </button>
                )}
              </div>

              {/* Connection line */}
              {index < analyses.length - 1 && (
                <div className="hidden md:block absolute top-1/2 -right-6 w-6 h-0.5 bg-gray-200 dark:bg-gray-700 transform -translate-y-1/2">
                  <ArrowRight className="w-4 h-4 text-gray-400 absolute right-0 top-1/2 transform translate-x-2 -translate-y-1/2" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Next Recommendation */}
      {showRecommendation && nextAnalysis && (
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                <nextAnalysis.icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h4 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-1">
                  Ready for your next step?
                </h4>
                <p className="text-blue-800 dark:text-blue-200">
                  Continue with <strong>{nextAnalysis.name}</strong> to complete your profile
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate(nextAnalysis.path)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center space-x-2"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisProgressTracker;