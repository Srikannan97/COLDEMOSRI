import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Star,
  Target,
  Heart,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Clock,
  Shield,
  Eye,
  EyeOff,
  Download,
  Share,
  Loader,
  ArrowRight,
  Users,
  Brain,
  Zap,
  Sparkles
} from 'lucide-react';
import * as database from '../../lib/database';
import type { 
  IndividualUserProfile,
  IndividualSpiritualSummary,
  IndividualReadinessIndicators,
  IndividualSpiritualInsights
} from '../../types/database';

interface PersonalAnalysisDisplayProps {
  userId: string;
  profile: IndividualUserProfile | null;
  spiritualSummary: IndividualSpiritualSummary | null;
  readinessIndicators: IndividualReadinessIndicators | null;
}

const PersonalAnalysisDisplay: React.FC<PersonalAnalysisDisplayProps> = ({
  userId,
  profile,
  spiritualSummary,
  readinessIndicators
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [spiritualInsights, setSpiritualInsights] = useState<IndividualSpiritualInsights[]>([]);
  const [assessmentData, setAssessmentData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (userId) {
      loadAnalysisData();
    }
  }, [userId]);

  const loadAnalysisData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Load spiritual insights and assessment data
      const [spiritualData] = await Promise.all([
        database.getUserSpiritualInsights(userId),
        // TODO: Add assessment data loading when available
      ]);

      setSpiritualInsights(spiritualData);
      // TODO: Set assessment data when implemented

    } catch (error: any) {
      console.error('Error loading analysis data:', error);
      setError('Failed to load analysis data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getReadinessScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600 bg-green-100';
    if (score >= 6) return 'text-yellow-600 bg-yellow-100';
    if (score >= 4) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getSpiritualInsightIcon = (type: string) => {
    switch (type) {
      case 'palmistry': return '🖐️';
      case 'astrology': return '⭐';
      case 'numerology': return '#️⃣';
      case 'handwriting': return '✍️';
      default: return '🔮';
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Analysis Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Profile Completeness */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
              <Target className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900 dark:text-white">
              {profile?.profile_completeness_score || 0}%
            </span>
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Profile Complete</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Your profile completion score
          </p>
        </div>

        {/* Psychological Assessment */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
              <Brain className="w-6 h-6 text-purple-600" />
            </div>
            <div className="text-right">
              {profile?.psychological_assessment_completed ? (
                <CheckCircle className="w-8 h-8 text-green-600" />
              ) : (
                <Clock className="w-8 h-8 text-gray-400" />
              )}
            </div>
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Assessment</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {profile?.psychological_assessment_completed ? 'Complete' : 'Not started'}
          </p>
        </div>

        {/* Spiritual Insights */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/20 rounded-lg flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-indigo-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900 dark:text-white">
              {spiritualSummary?.total_insights || 0}/4
            </span>
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Spiritual Insights</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Analysis completed
          </p>
        </div>

        {/* Readiness Score */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900 dark:text-white">
              {readinessIndicators ? Math.round(readinessIndicators.overall_readiness_score * 10) : 'N/A'}%
            </span>
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Readiness</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Relationship readiness
          </p>
        </div>
      </div>

      {/* Readiness Indicators Detail */}
      {readinessIndicators && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Relationship Readiness Analysis
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Emotional Healing</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getReadinessScoreColor(readinessIndicators.emotional_healing_score * 10)}`}>
                  {Math.round(readinessIndicators.emotional_healing_score * 10)}/10
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${readinessIndicators.emotional_healing_score * 10}%` }}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Communication</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getReadinessScoreColor(readinessIndicators.communication_skills_score * 10)}`}>
                  {Math.round(readinessIndicators.communication_skills_score * 10)}/10
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${readinessIndicators.communication_skills_score * 10}%` }}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Self Awareness</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getReadinessScoreColor(readinessIndicators.self_awareness_score * 10)}`}>
                  {Math.round(readinessIndicators.self_awareness_score * 10)}/10
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${readinessIndicators.self_awareness_score * 10}%` }}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Trust Building</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getReadinessScoreColor(readinessIndicators.trust_building_ability * 10)}`}>
                  {Math.round(readinessIndicators.trust_building_ability * 10)}/10
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-teal-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${readinessIndicators.trust_building_ability * 10}%` }}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Life Stability</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getReadinessScoreColor(readinessIndicators.life_stability_score * 10)}`}>
                  {Math.round(readinessIndicators.life_stability_score * 10)}/10
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${readinessIndicators.life_stability_score * 10}%` }}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Intimacy Readiness</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getReadinessScoreColor(readinessIndicators.intimacy_readiness_score * 10)}`}>
                  {Math.round(readinessIndicators.intimacy_readiness_score * 10)}/10
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-rose-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${readinessIndicators.intimacy_readiness_score * 10}%` }}
                />
              </div>
            </div>
          </div>

          {readinessIndicators.attachment_style && (
            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-sm">
                <span className="font-semibold text-blue-900 dark:text-blue-300">Attachment Style:</span>
                <span className="ml-2 text-blue-800 dark:text-blue-200 capitalize">
                  {readinessIndicators.attachment_style.replace('_', ' ')}
                </span>
              </p>
            </div>
          )}
        </div>
      )}

      {/* Spiritual Insights Summary */}
      {spiritualSummary && spiritualSummary.total_insights > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Spiritual Insights Overview
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className={`text-center p-4 rounded-lg ${spiritualSummary.has_palmistry ? 'bg-amber-50 dark:bg-amber-900/20' : 'bg-gray-50 dark:bg-gray-700'}`}>
              <div className="text-2xl mb-2">🖐️</div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Palmistry</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {spiritualSummary.has_palmistry ? 'Complete' : 'Not done'}
              </p>
            </div>
            <div className={`text-center p-4 rounded-lg ${spiritualSummary.has_astrology ? 'bg-purple-50 dark:bg-purple-900/20' : 'bg-gray-50 dark:bg-gray-700'}`}>
              <div className="text-2xl mb-2">⭐</div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Astrology</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {spiritualSummary.has_astrology ? 'Complete' : 'Not done'}
              </p>
            </div>
            <div className={`text-center p-4 rounded-lg ${spiritualSummary.has_numerology ? 'bg-blue-50 dark:bg-blue-900/20' : 'bg-gray-50 dark:bg-gray-700'}`}>
              <div className="text-2xl mb-2">#️⃣</div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Numerology</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {spiritualSummary.has_numerology ? 'Complete' : 'Not done'}
              </p>
            </div>
            <div className={`text-center p-4 rounded-lg ${spiritualSummary.has_handwriting ? 'bg-green-50 dark:bg-green-900/20' : 'bg-gray-50 dark:bg-gray-700'}`}>
              <div className="text-2xl mb-2">✍️</div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Handwriting</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {spiritualSummary.has_handwriting ? 'Complete' : 'Not done'}
              </p>
            </div>
          </div>
          
          {spiritualSummary.avg_confidence && (
            <div className="mt-4 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
              <p className="text-sm text-indigo-700 dark:text-indigo-300">
                <span className="font-semibold">Average Confidence Score:</span>
                <span className="ml-2">{Math.round(spiritualSummary.avg_confidence * 100)}%</span>
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderSpiritualInsightsTab = () => (
    <div className="space-y-6">
      {spiritualInsights.length > 0 ? (
        spiritualInsights.map((insight) => (
          <div key={insight.id} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{getSpiritualInsightIcon(insight.insight_type)}</span>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white capitalize">
                    {insight.insight_type} Analysis
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Confidence: {Math.round(insight.analysis_confidence_score * 100)}%
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  insight.sharing_level === 'private' ? 'bg-red-100 text-red-700' :
                  insight.sharing_level === 'anonymous_analysis_only' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {insight.sharing_level.replace('_', ' ')}
                </span>
              </div>
            </div>

            {insight.analysis_summary && (
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Summary</h4>
                <p className="text-gray-700 dark:text-gray-300 text-sm">
                  {insight.analysis_summary}
                </p>
              </div>
            )}

            {insight.personality_insights && Object.keys(insight.personality_insights).length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Personality Insights</h4>
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                    {Object.entries(insight.personality_insights).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-blue-700 dark:text-blue-300 capitalize">
                          {key.replace('_', ' ')}:
                        </span>
                        <span className="text-blue-800 dark:text-blue-200 font-medium">
                          {typeof value === 'string' ? value : JSON.stringify(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {insight.relationship_insights && Object.keys(insight.relationship_insights).length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Relationship Insights</h4>
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                    {Object.entries(insight.relationship_insights).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-green-700 dark:text-green-300 capitalize">
                          {key.replace('_', ' ')}:
                        </span>
                        <span className="text-green-800 dark:text-green-200 font-medium">
                          {typeof value === 'string' ? value : JSON.stringify(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 border border-gray-100 dark:border-gray-700 text-center">
          <Sparkles className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Spiritual Insights Yet</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Complete your spiritual analyses to see detailed insights here.
          </p>
          <button
            onClick={() => window.open('/spiritual-data', '_blank')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Start Spiritual Analysis
          </button>
        </div>
      )}
    </div>
  );

  const renderAssessmentTab = () => (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-8 border border-gray-100 dark:border-gray-700 text-center">
      <Brain className="h-16 w-16 text-gray-300 mx-auto mb-4" />
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
        {profile?.psychological_assessment_completed ? 'Assessment Complete' : 'Assessment Pending'}
      </h3>
      <p className="text-gray-600 dark:text-gray-400 mb-6">
        {profile?.psychological_assessment_completed 
          ? 'Your psychological assessment results will be displayed here when analysis is complete.'
          : 'Complete the 76-question psychological assessment to see your detailed analysis.'
        }
      </p>
      {!profile?.psychological_assessment_completed && (
        <button
          onClick={() => window.open('/assessment', '_blank')}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >
          Start Assessment
        </button>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading analysis data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl p-8 border border-gray-100 dark:border-gray-700 text-center">
        <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Unable to Load Analysis</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
        <button
          onClick={loadAnalysisData}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'assessment', label: 'Assessment Results', icon: Brain },
    { id: 'spiritual', label: 'Spiritual Insights', icon: Sparkles },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Personal Analysis</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Comprehensive view of your psychological and spiritual analysis results
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-green-600" />
            <span className="text-sm text-green-600 font-medium">Private & Secure</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-8 border-b border-gray-200 dark:border-gray-700">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors flex items-center gap-2 ${
                activeTab === id
                  ? 'border-teal-500 text-teal-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'assessment' && renderAssessmentTab()}
        {activeTab === 'spiritual' && renderSpiritualInsightsTab()}
      </div>
    </div>
  );
};

export default PersonalAnalysisDisplay;