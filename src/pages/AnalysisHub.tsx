import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  User,
  Star,
  Hand,
  BarChart3,
  CheckCircle,
  Clock,
  ArrowRight,
  Target,
  Shield,
  Brain,
  Sparkles,
  TrendingUp,
  Award,
  Lightbulb,
  MapPin
} from 'lucide-react';
import * as database from '../lib/database';
import type { 
  IndividualUserProfile,
  IndividualSpiritualSummary,
  IndividualReadinessIndicators
} from '../types/database';

const AnalysisHub: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<IndividualUserProfile | null>(null);
  const [spiritualSummary, setSpiritualSummary] = useState<IndividualSpiritualSummary | null>(null);
  const [readinessIndicators, setReadinessIndicators] = useState<IndividualReadinessIndicators | null>(null);

  useEffect(() => {
    if (user?.id) {
      loadData();
    }
  }, [user?.id]);

  const loadData = async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      const [profileData, spiritualData, readinessData] = await Promise.all([
        database.getIndividualUserProfile(user.id),
        database.getUserSpiritualSummary(user.id),
        database.getUserReadinessIndicators(user.id)
      ]);

      setProfile(profileData);
      setSpiritualSummary(spiritualData);
      setReadinessIndicators(readinessData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const analysisTypes = [
    {
      id: 'personality',
      title: 'Personality Assessment',
      subtitle: 'Discover Your Core Self',
      description: 'Explore your psychological makeup, behavioural patterns, and natural tendencies in relationships through comprehensive personality profiling.',
      icon: User,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      borderColor: 'border-blue-200 dark:border-blue-800',
      textColor: 'text-blue-700 dark:text-blue-300',
      estimatedTime: '15-20 minutes',
      questions: '25 comprehensive questions',
      benefits: [
        'Understand your communication style',
        'Identify relationship strengths & challenges', 
        'Get personalised compatibility insights',
        'Discover your love language preferences'
      ],
      path: '/dashboard/personality-assessment',
      completed: false,
      step: 1,
      isRecommended: true
    },
    {
      id: 'astro',
      title: 'Astrological Analysis',
      subtitle: 'Cosmic Influences on Love',
      description: 'Uncover how planetary positions at your birth influence your personality, relationship patterns, and romantic compatibility.',
      icon: Star,
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20',
      borderColor: 'border-purple-200 dark:border-purple-800',
      textColor: 'text-purple-700 dark:text-purple-300',
      estimatedTime: '5-10 minutes',
      questions: 'Birth details required',
      benefits: [
        'Discover astrological compatibility factors',
        'Learn about planetary influences on relationships',
        'Get insights into romantic timing',
        'Understand your emotional patterns'
      ],
      path: '/astro-analysis',
      completed: false,
      step: 2,
      isRecommended: true
    },
    {
      id: 'palmistry',
      title: 'Palmistry Reading',
      subtitle: 'Lines That Tell Your Story',
      description: 'Reveal insights from your palm lines and hand features to understand life patterns, relationship tendencies, and future possibilities.',
      icon: Hand,
      color: 'from-amber-500 to-orange-600',
      bgColor: 'bg-amber-50 dark:bg-amber-900/20',
      borderColor: 'border-amber-200 dark:border-amber-800',
      textColor: 'text-amber-700 dark:text-amber-300',
      estimatedTime: '10-15 minutes',
      questions: 'Palm photos & details',
      benefits: [
        'Understand your life path patterns',
        'Discover relationship line insights',
        'Learn about career and love intersections',
        'Get guidance on major life decisions'
      ],
      path: '/palmistry-analysis',
      completed: false,
      step: 3,
      isRecommended: true
    }
  ];

  // Update completion status
  if (profile && spiritualSummary) {
    analysisTypes[0].completed = profile.psychological_assessment_completed;
    analysisTypes[1].completed = (spiritualSummary.astrology_insights_count || 0) > 0;
    analysisTypes[2].completed = (spiritualSummary.palmistry_insights_count || 0) > 0;
  }

  const completedAnalyses = analysisTypes.filter(analysis => analysis.completed).length;
  const totalAnalyses = analysisTypes.length;
  const completionPercentage = Math.round((completedAnalyses / totalAnalyses) * 100);

  const getNextRecommendedAnalysis = () => {
    return analysisTypes.find(analysis => !analysis.completed);
  };

  const nextAnalysis = getNextRecommendedAnalysis();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center animate-pulse mx-auto mb-4">
            <Heart className="h-8 w-8 text-white" />
          </div>
          <p className="text-gray-600 dark:text-gray-400">Loading your analysis hub...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <nav className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400 mb-2">
                <button onClick={() => navigate('/dashboard')} className="hover:text-gray-700 dark:hover:text-gray-200">
                  Dashboard
                </button>
                <ArrowRight className="w-4 h-4" />
                <span className="text-gray-900 dark:text-white font-medium">Analysis Hub</span>
              </nav>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analysis Hub</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">
                Complete your journey to self-discovery and find deeper connections
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{completionPercentage}%</div>
              <div className="text-gray-500 dark:text-gray-400 text-sm">Complete</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Overview */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-2xl p-8 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Your Analysis Journey</h2>
              <p className="text-indigo-100 text-lg">
                {completionPercentage === 100 
                  ? "🎉 Congratulations! You've completed your full analysis profile!"
                  : `${completedAnalyses} of ${totalAnalyses} analyses completed - Keep going!`
                }
              </p>
            </div>
            <div className="text-right">
              <Award className="w-12 h-12 text-yellow-300 mb-2" />
              <div className="text-indigo-200 text-sm">Achievement Level</div>
              <div className="font-bold">
                {completionPercentage === 100 ? 'Master' 
                  : completionPercentage >= 66 ? 'Advanced'
                  : completionPercentage >= 33 ? 'Intermediate'
                  : 'Beginner'}
              </div>
            </div>
          </div>
          
          {/* Overall Progress Bar */}
          <div className="w-full bg-white/20 rounded-full h-3 mb-4">
            <div 
              className="bg-gradient-to-r from-yellow-400 to-orange-400 h-3 rounded-full transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
          
          <div className="flex items-center justify-between text-indigo-100 text-sm">
            <span>{completedAnalyses} of {totalAnalyses} analyses completed</span>
            <span>
              {completionPercentage === 100 
                ? "🌟 Journey Complete!" 
                : nextAnalysis 
                ? `Next: ${nextAnalysis.title}`
                : "Great progress!"
              }
            </span>
          </div>
        </div>

        {/* Recommended Next Step */}
        {nextAnalysis && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6 mb-8 border border-green-200 dark:border-green-800">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                  <Target className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-green-900 dark:text-green-100 mb-1">
                    Recommended Next: {nextAnalysis.title}
                  </h3>
                  <p className="text-green-800 dark:text-green-200 text-sm">
                    {nextAnalysis.description}
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate(nextAnalysis.path)}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
              >
                <span>Start Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Analysis Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {analysisTypes.map((analysis, index) => {
            const IconComponent = analysis.icon;
            const isAvailable = index === 0 || analysisTypes[index - 1].completed;
            
            return (
              <div
                key={analysis.id}
                className={`bg-white dark:bg-gray-800 rounded-2xl shadow-sm border-2 transition-all duration-300 hover:shadow-lg ${
                  analysis.completed 
                    ? 'border-green-200 dark:border-green-800' 
                    : isAvailable
                    ? `hover:${analysis.borderColor} ${analysis.borderColor}`
                    : 'border-gray-200 dark:border-gray-700 opacity-75'
                }`}
              >
                {/* Card Header */}
                <div className={`${analysis.bgColor} p-6 rounded-t-2xl border-b ${analysis.borderColor}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 bg-gradient-to-br ${analysis.color} rounded-xl flex items-center justify-center`}>
                        <IconComponent className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-1 ${analysis.bgColor} ${analysis.textColor} rounded-full text-xs font-medium border ${analysis.borderColor}`}>
                            Step {analysis.step}
                          </span>
                          {analysis.completed && (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          )}
                        </div>
                        <h3 className="font-bold text-gray-900 dark:text-white">{analysis.title}</h3>
                      </div>
                    </div>
                  </div>
                  
                  <h4 className={`text-lg font-semibold ${analysis.textColor} mb-2`}>
                    {analysis.subtitle}
                  </h4>
                  <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                    {analysis.description}
                  </p>
                </div>

                {/* Card Body */}
                <div className="p-6">
                  {/* Time & Requirements */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Clock className="w-4 h-4" />
                      <span>{analysis.estimatedTime}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <BarChart3 className="w-4 h-4" />
                      <span>{analysis.questions}</span>
                    </div>
                  </div>

                  {/* Benefits List */}
                  <div className="mb-6">
                    <h5 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <Lightbulb className="w-4 h-4" />
                      What You'll Discover
                    </h5>
                    <ul className="space-y-2">
                      {analysis.benefits.map((benefit, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => navigate(analysis.path)}
                    disabled={!isAvailable}
                    className={`w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                      !isAvailable
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-700 dark:text-gray-500'
                        : analysis.completed
                        ? 'bg-green-50 text-green-700 hover:bg-green-100 border-2 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:hover:bg-green-900/30 dark:border-green-800'
                        : `bg-gradient-to-r ${analysis.color} text-white hover:shadow-lg hover:shadow-gray-200 dark:hover:shadow-none`
                    }`}
                  >
                    {!isAvailable ? (
                      <>
                        <Clock className="w-4 h-4" />
                        <span>Complete Previous Step First</span>
                      </>
                    ) : analysis.completed ? (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        <span>View Results & Insights</span>
                      </>
                    ) : (
                      <>
                        <IconComponent className="w-4 h-4" />
                        <span>Start {analysis.title}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Why Complete All Analyses */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Why Complete Your Full Analysis Profile?
            </h3>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Each analysis reveals different aspects of your personality, creating a comprehensive picture for the most accurate compatibility matching.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Better Matches</h4>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                More data points mean more accurate compatibility scores and better match suggestions
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Deeper Insights</h4>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Multi-dimensional personality view combining psychology, astrology, and palmistry
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Heart className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Relationship Guidance</h4>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Personalised advice on communication styles, conflict resolution, and relationship growth
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Shield className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Privacy Focused</h4>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Your detailed analysis remains private while enabling anonymous compatibility matching
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisHub;