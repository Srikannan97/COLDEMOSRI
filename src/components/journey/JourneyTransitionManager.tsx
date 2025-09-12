import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Heart,
  Users,
  User,
  CheckCircle,
  AlertTriangle,
  X,
  Info
} from 'lucide-react';

interface JourneyTransitionManagerProps {
  currentJourney: 'individual' | 'couples' | 'matchmaking';
  suggestedJourney?: 'individual' | 'couples' | 'matchmaking';
  reason?: string;
  onClose?: () => void;
  showAsModal?: boolean;
}

const JourneyTransitionManager: React.FC<JourneyTransitionManagerProps> = ({
  currentJourney,
  suggestedJourney,
  reason,
  onClose,
  showAsModal = false
}) => {
  const { updateUserJourney, userJourney } = useAuth();
  const navigate = useNavigate();
  const [isTransitioning, setIsTransitioning] = useState(false);

  const journeyInfo = {
    individual: {
      title: 'Individual Journey',
      description: 'Focus on self-discovery and personal growth',
      icon: User,
      color: 'sky',
      features: ['Personal analysis', 'Self-awareness tools', 'Growth tracking']
    },
    couples: {
      title: 'Couples Journey', 
      description: 'Strengthen your relationship with your partner',
      icon: Users,
      color: 'baltic',
      features: ['Relationship assessment', 'Couples coaching', 'Conflict resolution']
    },
    matchmaking: {
      title: 'Matchmaking Journey',
      description: 'Find your perfect match based on deep compatibility',
      icon: Heart,
      color: 'coral',
      features: ['Compatibility matching', 'Partner discovery', 'Relationship readiness']
    }
  };

  const handleTransition = async (newJourney: 'individual' | 'couples' | 'matchmaking') => {
    try {
      setIsTransitioning(true);
      
      // Update user journey preference
      updateUserJourney(newJourney);
      
      // Navigate to appropriate dashboard
      const dashboardPath = newJourney === 'couples' ? '/dashboard' : '/individual/dashboard';
      navigate(`${dashboardPath}?source=journey_transition&from=${currentJourney}&to=${newJourney}`);
      
      if (onClose) {
        onClose();
      }
      
    } catch (error) {
      console.error('Failed to transition journey:', error);
    } finally {
      setIsTransitioning(false);
    }
  };

  const getTransitionMessage = () => {
    if (!suggestedJourney || suggestedJourney === currentJourney) return null;

    const reasons = {
      couples_detected: "We detected you're part of a couple. Would you like to switch to the couples journey for relationship-focused features?",
      matchmaking_ready: "Your profile is complete and you're marked as available for matching. Ready to find your perfect match?",
      individual_focus: "Based on your activity, you might prefer focusing on individual growth and self-discovery.",
      assessment_complete: "Now that you've completed your assessment, we can recommend the best journey for your goals."
    };

    return reasons[reason as keyof typeof reasons] || "We have a journey recommendation based on your profile and activity.";
  };

  const content = (
    <div className={`${showAsModal ? 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50' : ''}`}>
      <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-xl ${showAsModal ? 'max-w-2xl w-full max-h-[90vh] overflow-y-auto' : ''} p-6`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
              <ArrowRight className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Journey Transition
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Choose the path that best fits your goals
              </p>
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Transition Message */}
        {getTransitionMessage() && (
          <div className="mb-6 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <p className="text-blue-800 dark:text-blue-300 text-sm">
                {getTransitionMessage()}
              </p>
            </div>
          </div>
        )}

        {/* Current Journey */}
        <div className="mb-6">
          <h4 className="font-medium text-gray-900 dark:text-white mb-3">Current Journey</h4>
          <div className="border-2 border-gray-300 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700">
            <div className="flex items-center gap-3">
              {React.createElement(journeyInfo[currentJourney].icon, {
                className: `h-6 w-6 text-${journeyInfo[currentJourney].color}-600`
              })}
              <div>
                <div className="font-semibold text-gray-900 dark:text-white">
                  {journeyInfo[currentJourney].title}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {journeyInfo[currentJourney].description}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Journey Options */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900 dark:text-white">Choose Your Journey</h4>
          
          {Object.entries(journeyInfo).map(([key, info]) => {
            const journeyKey = key as 'individual' | 'couples' | 'matchmaking';
            const isSelected = journeyKey === currentJourney;
            const isSuggested = journeyKey === suggestedJourney;
            
            return (
              <button
                key={key}
                onClick={() => !isSelected && handleTransition(journeyKey)}
                disabled={isSelected || isTransitioning}
                className={`w-full p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                  isSelected
                    ? 'border-gray-300 bg-gray-100 dark:border-gray-600 dark:bg-gray-700 cursor-not-allowed'
                    : isSuggested
                    ? `border-${info.color}-400 bg-${info.color}-50 dark:bg-${info.color}-900/20 hover:border-${info.color}-500 hover:shadow-md`
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-md'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    {React.createElement(info.icon, {
                      className: `h-6 w-6 text-${info.color}-600 flex-shrink-0`
                    })}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {info.title}
                        </span>
                        {isSelected && (
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                            Current
                          </span>
                        )}
                        {isSuggested && !isSelected && (
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                            Suggested
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {info.description}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {info.features.map((feature, idx) => (
                          <span
                            key={idx}
                            className={`text-xs px-2 py-1 rounded-full ${
                              isSuggested
                                ? `bg-${info.color}-100 text-${info.color}-700 dark:bg-${info.color}-800 dark:text-${info.color}-300`
                                : 'bg-gray-100 text-gray-600 dark:bg-gray-600 dark:text-gray-300'
                            }`}
                          >
                            {feature}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  {!isSelected && (
                    <ArrowRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
                  )}
                  {isSelected && (
                    <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        {!showAsModal && (
          <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              You can change your journey type at any time from your dashboard settings.
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return content;
};

export default JourneyTransitionManager;