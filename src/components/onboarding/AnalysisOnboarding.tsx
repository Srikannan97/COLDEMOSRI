import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  User,
  Star,
  Hand,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Clock,
  Shield,
  Brain,
  Sparkles,
  Target,
  X,
  Play,
  BarChart3
} from 'lucide-react';

interface AnalysisOnboardingProps {
  isOpen: boolean;
  onClose: () => void;
  onStart: (analysisType: 'personality' | 'astro' | 'palmistry') => void;
}

const AnalysisOnboarding: React.FC<AnalysisOnboardingProps> = ({
  isOpen,
  onClose,
  onStart
}) => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      title: "Welcome to Your Analysis Journey",
      subtitle: "Discover your true self for deeper connections",
      content: (
        <div className="text-center">
          <div className="w-24 h-24 bg-gradient-to-r from-pink-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Heart className="w-12 h-12 text-white" />
          </div>
          <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed mb-6">
            Our comprehensive analysis system combines psychology, astrology, and palmistry to create 
            your unique personality profile for more meaningful connections.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2 justify-center text-green-600 dark:text-green-400">
              <CheckCircle className="w-4 h-4" />
              <span>Science-backed insights</span>
            </div>
            <div className="flex items-center gap-2 justify-center text-green-600 dark:text-green-400">
              <CheckCircle className="w-4 h-4" />
              <span>Privacy protected</span>
            </div>
            <div className="flex items-center gap-2 justify-center text-green-600 dark:text-green-400">
              <CheckCircle className="w-4 h-4" />
              <span>Better matches</span>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Recommended Analysis Order",
      subtitle: "Follow this sequence for best results",
      content: (
        <div className="space-y-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium">
                    Step 1 - Start Here
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">Personality Assessment</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
                  Foundation for all other analyses. Reveals your core traits and relationship patterns.
                </p>
                <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>15-20 min</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <BarChart3 className="w-3 h-3" />
                    <span>25 questions</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <Star className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full text-xs font-medium">
                    Step 2 - Then
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">Astrological Analysis</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
                  Cosmic influences on your personality and relationship compatibility patterns.
                </p>
                <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>5-10 min</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    <span>Birth details</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-6 border border-amber-200 dark:border-amber-800">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <Hand className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded-full text-xs font-medium">
                    Step 3 - Finally
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">Palmistry Reading</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
                  Hand lines reveal life patterns and relationship tendencies for deeper insights.
                </p>
                <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>10-15 min</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Hand className="w-3 h-3" />
                    <span>Palm photos</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "What Makes This Special?",
      subtitle: "Why our multi-dimensional approach works",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Comprehensive Profile</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Three different analysis methods create a complete picture of your personality, 
              beyond what any single approach can reveal.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Target className="w-8 h-8 text-white" />
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Precise Matching</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              More data points mean more accurate compatibility calculations and 
              better match suggestions tailored to your unique profile.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Personalised Insights</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Get customised relationship advice, communication tips, and compatibility 
              factors specific to your combined analysis results.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-red-400 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Privacy Protected</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Your detailed analysis stays private. Only anonymous compatibility scores 
              are shared for matching while protecting your personal data.
            </p>
          </div>
        </div>
      )
    },
    {
      title: "Ready to Begin?",
      subtitle: "Choose where you'd like to start",
      content: (
        <div className="space-y-6">
          <div className="text-center mb-6">
            <p className="text-gray-600 dark:text-gray-300">
              While we recommend starting with the Personality Assessment, you can begin with any analysis that interests you most.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => onStart('personality')}
              className="p-6 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-xl border border-blue-200 dark:border-blue-800 transition-colors group text-center"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
                <User className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Personality First</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400">Recommended starting point</p>
            </button>
            
            <button
              onClick={() => onStart('astro')}
              className="p-6 bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-xl border border-purple-200 dark:border-purple-800 transition-colors group text-center"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
                <Star className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Astrology First</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400">If you love cosmic insights</p>
            </button>
            
            <button
              onClick={() => onStart('palmistry')}
              className="p-6 bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/30 rounded-xl border border-amber-200 dark:border-amber-800 transition-colors group text-center"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
                <Hand className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Palmistry First</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400">If you prefer hands-on approach</p>
            </button>
          </div>
          
          <div className="text-center">
            <button
              onClick={() => navigate('/analysis-hub')}
              className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white text-sm transition-colors"
            >
              Or browse all analyses in the Analysis Hub →
            </button>
          </div>
        </div>
      )
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStartPersonality = () => {
    onStart('personality');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{steps[currentStep].title}</h2>
            <p className="text-gray-600 dark:text-gray-300 mt-1">{steps[currentStep].subtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Step {currentStep + 1} of {steps.length}
            </span>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {Math.round(((currentStep + 1) / steps.length) * 100)}% complete
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {steps[currentStep].content}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex gap-2">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            {currentStep === steps.length - 1 ? (
              <div className="flex gap-3">
                <button
                  onClick={() => navigate('/analysis-hub')}
                  className="px-6 py-3 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg font-medium transition-colors"
                >
                  Browse All
                </button>
                <button
                  onClick={handleStartPersonality}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
                >
                  <Play className="w-4 h-4" />
                  <span>Start Assessment</span>
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => {
                    onClose();
                    navigate('/analysis-hub');
                  }}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Skip Guide
                </button>
                <button
                  onClick={handleNext}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisOnboarding;