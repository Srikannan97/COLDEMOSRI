/**
 * PersonalityAssessmentCard Component
 * HeartConnect: Dashboard card for personality assessment
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserIcon,
  PlayIcon,
  CheckCircleIcon,
  ChartBarIcon,
  ClockIcon,
  SparklesIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import PersonalityAssessmentService from '../../services/personalityAssessment';
import LoadingState from '../ui/LoadingState';
import { toast } from 'react-hot-toast';
import { logger } from '../../lib/logger';

import type { PersonalityAssessment } from '../../types/personalityAssessment';

interface PersonalityAssessmentCardProps {
  userId?: string;
  className?: string;
  variant?: 'default' | 'compact' | 'detailed';
}

const PersonalityAssessmentCard: React.FC<PersonalityAssessmentCardProps> = ({
  userId,
  className = '',
  variant = 'default'
}) => {
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState<PersonalityAssessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load user's assessment status
  useEffect(() => {
    const loadAssessment = async () => {
      if (!userId) {
        logger.warn('assessment', 'PersonalityAssessmentCard: No userId provided');
        return;
      }

      logger.componentMount('PersonalityAssessmentCard', { userId, variant });
      logger.startUserFlow('assessment_card_load', userId, { variant });
      
      const timerId = logger.startTimer('assessment_load');

      try {
        setLoading(true);
        logger.trackFlowStep('assessment_card_load', 'fetching_data', { userId });
        
        const assessmentData = await PersonalityAssessmentService.getUserAssessment(userId);
        
        logger.trackFlowStep('assessment_card_load', 'data_received', { 
          hasAssessment: !!assessmentData,
          status: assessmentData?.completion_status,
          progress: assessmentData?.progress_percentage
        });
        
        setAssessment(assessmentData);
        logger.endUserFlow('assessment_card_load', 'success', { assessmentStatus: assessmentData?.completion_status });
      } catch (err) {
        logger.error('assessment', 'Failed to load assessment', { 
          error: err, 
          userId, 
          variant,
          stackTrace: err instanceof Error ? err.stack : undefined
        });
        
        logger.trackFlowStep('assessment_card_load', 'error_occurred', { error: err });
        logger.endUserFlow('assessment_card_load', 'error', { error: err });
        
        setError('Failed to load assessment status');
      } finally {
        logger.endTimer(timerId, 'assessment');
        setLoading(false);
      }
    };

    loadAssessment();
  }, [userId]);

  // Handle start/continue assessment
  const handleStartAssessment = () => {
    logger.userAction('start_assessment', 'PersonalityAssessmentCard', {
      userId,
      currentStatus: assessment?.completion_status,
      variant
    });
    
    logger.navigation(window.location.pathname, '/dashboard/personality-assessment');
    navigate('/dashboard/personality-assessment');
  };

  // Handle view results
  const handleViewResults = () => {
    logger.userAction('view_results', 'PersonalityAssessmentCard', {
      userId,
      assessmentId: assessment?.id,
      variant
    });
    
    logger.navigation(window.location.pathname, '/dashboard/personality-results');
    navigate('/dashboard/personality-results', {
      state: { assessmentId: assessment?.id }
    });
  };

  // Handle retake assessment
  const handleRetakeAssessment = async () => {
    logger.userAction('retake_assessment', 'PersonalityAssessmentCard', {
      userId,
      previousAssessmentId: assessment?.id,
      variant
    });
    
    const timerId = logger.startTimer('assessment_retake');
    
    try {
      // Create new assessment
      if (userId) {
        logger.info('assessment', 'Creating new assessment for retake', { userId });
        await PersonalityAssessmentService.getOrCreateAssessment(userId);
        
        logger.navigation(window.location.pathname, '/dashboard/personality-assessment');
        navigate('/dashboard/personality-assessment');
        
        logger.analyticsEvent('assessment_retake_started', { userId, variant });
      }
    } catch (error) {
      logger.error('assessment', 'Failed to start new assessment', { 
        error, 
        userId, 
        variant,
        stackTrace: error instanceof Error ? error.stack : undefined
      });
      
      toast.error('Failed to start new assessment');
    } finally {
      logger.endTimer(timerId, 'assessment');
    }
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${className}`}>
        <div className="flex justify-center items-center h-40">
          <LoadingState />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${className}`}>
        <div className="text-center py-8">
          <UserIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">{error}</p>
        </div>
      </div>
    );
  }

  // Render based on assessment status
  const renderContent = () => {
    if (!assessment || assessment.completion_status === 'not_started') {
      return <NotStartedContent onStart={handleStartAssessment} variant={variant} />;
    }

    if (assessment.completion_status === 'in_progress') {
      return (
        <InProgressContent 
          assessment={assessment} 
          onContinue={handleStartAssessment}
          variant={variant}
        />
      );
    }

    if (assessment.completion_status === 'completed') {
      return (
        <CompletedContent 
          assessment={assessment} 
          onViewResults={handleViewResults}
          onRetake={handleRetakeAssessment}
          variant={variant}
        />
      );
    }

    return <NotStartedContent onStart={handleStartAssessment} variant={variant} />;
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {renderContent()}
    </div>
  );
};

// Not Started Component
interface ContentProps {
  variant: 'default' | 'compact' | 'detailed';
}

interface NotStartedContentProps extends ContentProps {
  onStart: () => void;
}

const NotStartedContent: React.FC<NotStartedContentProps> = ({ onStart, variant }) => (
  <div className={`p-6 ${variant === 'compact' ? 'p-4' : ''}`}>
    <div className="flex items-center space-x-4 mb-4">
      <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
        <UserIcon className="w-6 h-6 text-white" />
      </div>
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-gray-900">Personality Assessment</h3>
        <p className="text-gray-600 text-sm">
          Discover your relationship compatibility insights
        </p>
      </div>
    </div>

    {variant !== 'compact' && (
      <div className="mb-6">
        <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg p-4 mb-4">
          <h4 className="font-medium text-gray-900 mb-2">What You'll Learn:</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
              <span>Your personality type and key traits</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>Communication and conflict resolution styles</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
              <span>Love language and attachment patterns</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>Personalized relationship recommendations</span>
            </li>
          </ul>
        </div>

        <div className="flex items-center justify-between text-sm text-gray-500 mb-6">
          <div className="flex items-center space-x-2">
            <ClockIcon className="w-4 h-4" />
            <span>~25 minutes</span>
          </div>
          <div className="flex items-center space-x-2">
            <ChartBarIcon className="w-4 h-4" />
            <span>25 questions</span>
          </div>
        </div>
      </div>
    )}

    <button
      onClick={onStart}
      className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-3 rounded-lg hover:from-pink-600 hover:to-purple-600 transition-all duration-200 flex items-center justify-center space-x-2 group"
    >
      <PlayIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
      <span className="font-medium">Start Assessment</span>
    </button>
  </div>
);

// In Progress Component
interface InProgressContentProps extends ContentProps {
  assessment: PersonalityAssessment;
  onContinue: () => void;
}

const InProgressContent: React.FC<InProgressContentProps> = ({ 
  assessment, 
  onContinue, 
  variant 
}) => {
  const progress = assessment.progress_percentage || 0;
  const answeredQuestions = Object.keys(assessment.answers || {}).length;
  const totalQuestions = assessment.total_questions || 25;
  const remainingTime = Math.ceil((totalQuestions - answeredQuestions) * 1.5);

  return (
    <div className={`p-6 ${variant === 'compact' ? 'p-4' : ''}`}>
      <div className="flex items-center space-x-4 mb-6">
        <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center">
          <ClockIcon className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">Continue Assessment</h3>
          <p className="text-gray-600 text-sm">
            You're {Math.round(progress)}% complete
          </p>
        </div>
      </div>

      {/* Progress Visualization */}
      <div className="flex items-center space-x-6 mb-6">
        <div className="w-20 h-20">
          <CircularProgressbar
            value={progress}
            text={`${Math.round(progress)}%`}
            styles={buildStyles({
              textColor: '#f97316',
              pathColor: '#f97316',
              trailColor: '#fed7aa',
              textSize: '16px'
            })}
          />
        </div>
        <div className="flex-1">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Questions: {answeredQuestions} of {totalQuestions}</span>
            <span>~{remainingTime} min left</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-orange-500 to-yellow-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {variant !== 'compact' && (
        <div className="bg-orange-50 rounded-lg p-4 mb-6">
          <p className="text-orange-800 text-sm">
            <strong>Great progress!</strong> You've answered {answeredQuestions} questions. 
            Continue to unlock your full personality insights and relationship recommendations.
          </p>
        </div>
      )}

      <button
        onClick={onContinue}
        className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 text-white px-6 py-3 rounded-lg hover:from-orange-600 hover:to-yellow-600 transition-all duration-200 flex items-center justify-center space-x-2 group"
      >
        <span className="font-medium">Continue Assessment</span>
        <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
};

// Completed Component
interface CompletedContentProps extends ContentProps {
  assessment: PersonalityAssessment;
  onViewResults: () => void;
  onRetake: () => void;
}

const CompletedContent: React.FC<CompletedContentProps> = ({ 
  assessment, 
  onViewResults, 
  onRetake, 
  variant 
}) => {
  const completedDate = assessment.completed_at 
    ? new Date(assessment.completed_at).toLocaleDateString() 
    : 'Recently';

  const personalityType = assessment.personality_results?.personality_type || 'Unknown';
  const readinessScore = assessment.compatibility_insights?.relationship_readiness || 0;

  return (
    <div className={`p-6 ${variant === 'compact' ? 'p-4' : ''}`}>
      <div className="flex items-center space-x-4 mb-4">
        <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
          <CheckCircleIcon className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">Assessment Complete</h3>
          <p className="text-gray-600 text-sm">
            Completed on {completedDate}
          </p>
        </div>
      </div>

      {variant !== 'compact' && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-purple-600 mb-1">
              {personalityType}
            </div>
            <div className="text-sm text-gray-600">Personality Type</div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {readinessScore}%
            </div>
            <div className="text-sm text-gray-600">Relationship Readiness</div>
          </div>
        </div>
      )}

      <div className={`space-y-3 ${variant === 'compact' ? 'space-y-2' : ''}`}>
        <button
          onClick={onViewResults}
          className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all duration-200 flex items-center justify-center space-x-2 group"
        >
          <SparklesIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
          <span className="font-medium">View Results</span>
        </button>

        {variant !== 'compact' && (
          <button
            onClick={onRetake}
            className="w-full bg-white text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-50 transition-colors border border-gray-300 text-sm"
          >
            Retake Assessment
          </button>
        )}
      </div>
    </div>
  );
};

export default PersonalityAssessmentCard;