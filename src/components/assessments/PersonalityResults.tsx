/**
 * PersonalityResults Component
 * HeartConnect: Comprehensive personality assessment results with radar chart visualization
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  UserIcon,
  HeartIcon,
  ChatBubbleLeftRightIcon,
  ScaleIcon,
  LightBulbIcon,
  ChartBarIcon,
  ShareIcon,
  ArrowDownTrayIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import PersonalityAssessmentService from '../../services/personalityAssessment';
import LoadingState from '../ui/LoadingState';
import { toast } from 'react-hot-toast';

import type {
  PersonalityAssessment,
  PersonalityResults as ResultsType,
  PersonalityType,
  CommunicationStyle,
  ConflictResolutionStyle,
  AttachmentStyle,
  LoveLanguage,
  ImprovementRecommendation
} from '../../types/personalityAssessment';

interface PersonalityResultsProps {
  assessmentId?: string;
  userId?: string;
  showActions?: boolean;
  compact?: boolean;
}

const PersonalityResults: React.FC<PersonalityResultsProps> = ({
  assessmentId,
  userId,
  showActions = true,
  compact = false
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [assessment, setAssessment] = useState<PersonalityAssessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'detailed' | 'compatibility' | 'growth'>('overview');
  const [sharing, setSharing] = useState(false);

  // Get assessment ID from props or location state
  const targetAssessmentId = assessmentId || location.state?.assessmentId;

  // Load assessment results
  useEffect(() => {
    const loadResults = async () => {
      try {
        setLoading(true);

        let assessmentData: PersonalityAssessment | null = null;

        if (targetAssessmentId) {
          // Load specific assessment (implement this in service if needed)
          // For now, we'll get user's latest assessment
          if (userId) {
            assessmentData = await PersonalityAssessmentService.getUserAssessment(userId);
          }
        } else if (userId) {
          assessmentData = await PersonalityAssessmentService.getUserAssessment(userId);
        }

        if (!assessmentData || assessmentData.completion_status !== 'completed') {
          toast.error('No completed assessment found');
          navigate('/dashboard');
          return;
        }

        setAssessment(assessmentData);
      } catch (error) {
        console.error('Error loading assessment results:', error);
        toast.error('Failed to load results');
      } finally {
        setLoading(false);
      }
    };

    loadResults();
  }, [targetAssessmentId, userId, navigate]);

  // Prepare radar chart data
  const radarData = useMemo(() => {
    if (!assessment?.personality_results) return [];
    
    const { big_five } = assessment.personality_results;
    return [
      { trait: 'Openness', score: big_five.openness, fullMark: 100 },
      { trait: 'Conscientiousness', score: big_five.conscientiousness, fullMark: 100 },
      { trait: 'Extraversion', score: big_five.extraversion, fullMark: 100 },
      { trait: 'Agreeableness', score: big_five.agreeableness, fullMark: 100 },
      { trait: 'Neuroticism', score: 100 - big_five.neuroticism, fullMark: 100 } // Invert for better visualization
    ];
  }, [assessment]);

  // Handle sharing
  const handleShare = async () => {
    if (!assessment) return;
    
    try {
      setSharing(true);
      
      const shareData = {
        title: 'My HeartConnect Personality Assessment Results',
        text: `I just completed my personality assessment on HeartConnect! My personality type is ${assessment.personality_results.personality_type}.`,
        url: window.location.href
      };

      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        // Fallback to clipboard
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        toast.success('Results link copied to clipboard');
      }
    } catch (error) {
      console.error('Error sharing:', error);
      toast.error('Failed to share results');
    } finally {
      setSharing(false);
    }
  };

  // Handle export
  const handleExport = () => {
    if (!assessment) return;
    
    const exportData = {
      personality_type: assessment.personality_results.personality_type,
      big_five_scores: assessment.personality_results.big_five,
      relationship_traits: assessment.personality_results.relationship_traits,
      compatibility_insights: assessment.compatibility_insights,
      recommendations: assessment.improvement_recommendations,
      assessment_date: assessment.completed_at
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `personality-assessment-results-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success('Results exported successfully');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingState />
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="text-center py-12">
        <UserIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Assessment Results</h3>
        <p className="text-gray-500 mb-4">Complete your personality assessment to see your results here.</p>
        <button
          onClick={() => navigate('/dashboard/personality-assessment')}
          className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-2 rounded-lg hover:from-pink-600 hover:to-purple-600"
        >
          Take Assessment
        </button>
      </div>
    );
  }

  const { personality_results, compatibility_insights, improvement_recommendations } = assessment;

  return (
    <div className={`max-w-6xl mx-auto ${compact ? '' : 'space-y-6'}`}>
      {/* Header */}
      {!compact && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
                <SparklesIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Your Personality Profile</h1>
                <p className="text-gray-600">
                  Completed on {new Date(assessment.completed_at!).toLocaleDateString()}
                </p>
              </div>
            </div>
            
            {showActions && (
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleExport}
                  className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  <ArrowDownTrayIcon className="w-5 h-5" />
                  <span>Export</span>
                </button>
                <button
                  onClick={handleShare}
                  disabled={sharing}
                  className="flex items-center space-x-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white px-4 py-2 rounded-lg hover:from-pink-600 hover:to-purple-600 disabled:opacity-50"
                >
                  {sharing ? (
                    <div className="animate-spin w-4 h-4 border-2 border-white/20 border-t-white rounded-full"></div>
                  ) : (
                    <ShareIcon className="w-5 h-5" />
                  )}
                  <span>Share</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      {!compact && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'overview', name: 'Overview', icon: UserIcon },
              { id: 'detailed', name: 'Detailed Analysis', icon: ChartBarIcon },
              { id: 'compatibility', name: 'Compatibility', icon: HeartIcon },
              { id: 'growth', name: 'Growth Areas', icon: LightBulbIcon }
            ].map(({ id, name, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === id
                    ? 'border-pink-500 text-pink-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{name}</span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* Tab Content */}
      {(compact || activeTab === 'overview') && (
        <OverviewTab 
          personalityResults={personality_results}
          compatibilityInsights={compatibility_insights}
          radarData={radarData}
          compact={compact}
        />
      )}

      {!compact && activeTab === 'detailed' && (
        <DetailedAnalysisTab 
          personalityResults={personality_results}
          assessment={assessment}
        />
      )}

      {!compact && activeTab === 'compatibility' && (
        <CompatibilityTab 
          compatibilityInsights={compatibility_insights}
          relationshipTraits={personality_results.relationship_traits}
        />
      )}

      {!compact && activeTab === 'growth' && (
        <GrowthAreasTab 
          recommendations={improvement_recommendations}
          growthAreas={personality_results.growth_areas}
        />
      )}
    </div>
  );
};

// Overview Tab Component
interface OverviewTabProps {
  personalityResults: ResultsType;
  compatibilityInsights: any;
  radarData: any[];
  compact?: boolean;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ 
  personalityResults, 
  compatibilityInsights, 
  radarData,
  compact = false 
}) => (
  <div className={`${compact ? 'space-y-4' : 'grid grid-cols-1 lg:grid-cols-2 gap-6'}`}>
    {/* Personality Type Card */}
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
          <UserIcon className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Your Personality Type</h3>
          <p className="text-2xl font-bold text-pink-600">{personalityResults.personality_type}</p>
        </div>
      </div>
      
      <p className="text-gray-600 mb-4">{personalityResults.type_description}</p>
      
      <div className="space-y-3">
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Key Traits</h4>
          <div className="flex flex-wrap gap-2">
            {personalityResults.key_traits.map((trait, index) => (
              <span key={index} className="bg-pink-100 text-pink-800 px-3 py-1 rounded-full text-sm">
                {trait}
              </span>
            ))}
          </div>
        </div>
        
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Strengths</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            {personalityResults.strengths.slice(0, compact ? 3 : undefined).map((strength, index) => (
              <li key={index} className="flex items-start space-x-2">
                <span className="text-green-500 mt-1">•</span>
                <span>{strength}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>

    {/* Radar Chart */}
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Big Five Personality Dimensions</h3>
      <div className={`${compact ? 'h-48' : 'h-64'}`}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={radarData}>
            <PolarGrid />
            <PolarAngleAxis 
              dataKey="trait" 
              className="text-xs"
              tick={{ fontSize: 12, fill: '#6b7280' }}
            />
            <PolarRadiusAxis 
              angle={90}
              domain={[0, 100]}
              tick={false}
              axisLine={false}
            />
            <Radar
              name="Personality Score"
              dataKey="score"
              stroke="#ec4899"
              fill="rgba(236, 72, 153, 0.3)"
              fillOpacity={0.3}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      
      {/* Score Legend */}
      <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
        {radarData.map((item) => (
          <div key={item.trait} className="flex justify-between">
            <span className="text-gray-600">{item.trait}:</span>
            <span className="font-medium text-gray-900">{item.score}%</span>
          </div>
        ))}
      </div>
    </div>

    {/* Relationship Insights */}
    {!compact && (
      <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
          <HeartIcon className="w-5 h-5 text-pink-500" />
          <span>Relationship Insights</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-2xl font-bold text-pink-600">
                {compatibilityInsights.relationship_readiness}%
              </span>
            </div>
            <h4 className="font-medium text-gray-900">Relationship Readiness</h4>
            <p className="text-sm text-gray-600 mt-1">Your readiness for a committed relationship</p>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Communication Style</h4>
            <p className="text-sm text-gray-600">{compatibilityInsights.communication_preference}</p>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Love Language</h4>
            <p className="text-sm text-pink-600 font-medium capitalize">
              {personalityResults.relationship_traits.love_language_primary.replace('_', ' ')}
            </p>
            {personalityResults.relationship_traits.love_language_secondary && (
              <p className="text-xs text-gray-500 capitalize">
                Secondary: {personalityResults.relationship_traits.love_language_secondary.replace('_', ' ')}
              </p>
            )}
          </div>
          
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Attachment Style</h4>
            <p className="text-sm text-purple-600 font-medium capitalize">
              {personalityResults.relationship_traits.attachment_style.replace('_', ' ')}
            </p>
          </div>
        </div>
      </div>
    )}
  </div>
);

// Detailed Analysis Tab Component
interface DetailedAnalysisTabProps {
  personalityResults: ResultsType;
  assessment: PersonalityAssessment;
}

const DetailedAnalysisTab: React.FC<DetailedAnalysisTabProps> = ({ personalityResults, assessment }) => (
  <div className="space-y-6">
    {/* Big Five Breakdown */}
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Big Five Personality Analysis</h3>
      
      <div className="space-y-6">
        {Object.entries(personalityResults.big_five).map(([dimension, score]) => {
          const dimensionInfo = getBigFiveDimensionInfo(dimension, score);
          return (
            <div key={dimension} className="space-y-2">
              <div className="flex justify-between items-center">
                <h4 className="font-medium text-gray-900 capitalize">{dimension}</h4>
                <span className="text-lg font-semibold text-gray-900">{score}%</span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full ${dimensionInfo.color}`}
                  style={{ width: `${score}%` }}
                />
              </div>
              
              <p className="text-sm text-gray-600">{dimensionInfo.description}</p>
              
              <div className="grid grid-cols-2 gap-4 mt-3">
                <div>
                  <h5 className="text-xs font-medium text-green-600 uppercase tracking-wide">Strengths</h5>
                  <ul className="text-xs text-gray-600 mt-1 space-y-1">
                    {dimensionInfo.strengths.map((strength, index) => (
                      <li key={index}>• {strength}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h5 className="text-xs font-medium text-orange-600 uppercase tracking-wide">Watch For</h5>
                  <ul className="text-xs text-gray-600 mt-1 space-y-1">
                    {dimensionInfo.challenges.map((challenge, index) => (
                      <li key={index}>• {challenge}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>

    {/* Relationship Traits Deep Dive */}
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Relationship Dynamics</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Communication Style</h4>
            <p className="text-lg font-semibold text-blue-700 capitalize mb-2">
              {personalityResults.relationship_traits.communication_style.replace('_', ' ')}
            </p>
            <p className="text-sm text-blue-800">
              {getCommunicationStyleDescription(personalityResults.relationship_traits.communication_style)}
            </p>
          </div>
          
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-medium text-green-900 mb-2">Conflict Resolution</h4>
            <p className="text-lg font-semibold text-green-700 capitalize mb-2">
              {personalityResults.relationship_traits.conflict_resolution_style.replace('_', ' ')}
            </p>
            <p className="text-sm text-green-800">
              {getConflictStyleDescription(personalityResults.relationship_traits.conflict_resolution_style)}
            </p>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="p-4 bg-purple-50 rounded-lg">
            <h4 className="font-medium text-purple-900 mb-2">Attachment Style</h4>
            <p className="text-lg font-semibold text-purple-700 capitalize mb-2">
              {personalityResults.relationship_traits.attachment_style.replace('_', ' ')}
            </p>
            <p className="text-sm text-purple-800">
              {getAttachmentStyleDescription(personalityResults.relationship_traits.attachment_style)}
            </p>
          </div>
          
          <div className="p-4 bg-pink-50 rounded-lg">
            <h4 className="font-medium text-pink-900 mb-2">Love Languages</h4>
            <p className="text-lg font-semibold text-pink-700 capitalize mb-1">
              Primary: {personalityResults.relationship_traits.love_language_primary.replace('_', ' ')}
            </p>
            {personalityResults.relationship_traits.love_language_secondary && (
              <p className="text-sm font-medium text-pink-600 capitalize mb-2">
                Secondary: {personalityResults.relationship_traits.love_language_secondary.replace('_', ' ')}
              </p>
            )}
            <p className="text-sm text-pink-800">
              {getLoveLanguageDescription(personalityResults.relationship_traits.love_language_primary)}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Compatibility Tab Component
interface CompatibilityTabProps {
  compatibilityInsights: any;
  relationshipTraits: any;
}

const CompatibilityTab: React.FC<CompatibilityTabProps> = ({ compatibilityInsights, relationshipTraits }) => (
  <div className="space-y-6">
    {/* Relationship Readiness */}
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Relationship Readiness Assessment</h3>
      
      <div className="flex items-center justify-center mb-6">
        <div className="relative w-32 h-32">
          <div className="w-32 h-32 rounded-full border-8 border-gray-200 flex items-center justify-center">
            <div className="text-center">
              <div className="text-3xl font-bold text-pink-600">
                {compatibilityInsights.relationship_readiness}%
              </div>
              <div className="text-sm text-gray-500">Ready</div>
            </div>
          </div>
          <svg className="absolute top-0 left-0 w-32 h-32 transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="#ec4899"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={`${(compatibilityInsights.relationship_readiness / 100) * 351.86} 351.86`}
              className="transition-all duration-1000"
            />
          </svg>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="text-center p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2">Emotional Needs</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            {compatibilityInsights.emotional_needs?.slice(0, 3).map((need: string, index: number) => (
              <li key={index}>• {need}</li>
            ))}
          </ul>
        </div>
        
        <div className="text-center p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2">Relationship Goals</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            {compatibilityInsights.relationship_goals?.slice(0, 3).map((goal: string, index: number) => (
              <li key={index}>• {goal}</li>
            ))}
          </ul>
        </div>
        
        <div className="text-center p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2">Deal Breakers</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            {compatibilityInsights.deal_breakers?.slice(0, 3).map((breaker: string, index: number) => (
              <li key={index}>• {breaker}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>

    {/* Ideal Partner Profile */}
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Ideal Partner Profile</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Preferred Traits</h4>
          <div className="space-y-2">
            {compatibilityInsights.ideal_partner_traits?.map((trait: string, index: number) => (
              <div key={index} className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-700">{trait}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Communication Preferences</h4>
          <p className="text-sm text-gray-600 mb-3">
            {compatibilityInsights.communication_preference}
          </p>
          
          <h4 className="font-medium text-gray-900 mb-3">Conflict Management</h4>
          <p className="text-sm text-gray-600">
            {compatibilityInsights.conflict_management}
          </p>
        </div>
      </div>
    </div>
  </div>
);

// Growth Areas Tab Component
interface GrowthAreasTabProps {
  recommendations: ImprovementRecommendation[];
  growthAreas: string[];
}

const GrowthAreasTab: React.FC<GrowthAreasTabProps> = ({ recommendations, growthAreas }) => (
  <div className="space-y-6">
    {/* Personal Growth Areas */}
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
        <LightBulbIcon className="w-5 h-5 text-yellow-500" />
        <span>Areas for Personal Growth</span>
      </h3>
      
      {growthAreas.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {growthAreas.map((area, index) => (
            <div key={index} className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-gray-800">{area}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-center py-8">
          Great job! Your personality assessment shows well-balanced traits across all dimensions.
        </p>
      )}
    </div>

    {/* Personalized Recommendations */}
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Personalized Recommendations</h3>
      
      <div className="space-y-6">
        {recommendations.map((rec, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-start space-x-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                rec.priority === 'high' ? 'bg-red-100 text-red-600' :
                rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                'bg-blue-100 text-blue-600'
              }`}>
                {rec.priority === 'high' && <ScaleIcon className="w-6 h-6" />}
                {rec.priority === 'medium' && <ChatBubbleLeftRightIcon className="w-6 h-6" />}
                {rec.priority === 'low' && <HeartIcon className="w-6 h-6" />}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h4 className="font-semibold text-gray-900">{rec.area}</h4>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    rec.priority === 'high' ? 'bg-red-100 text-red-800' :
                    rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {rec.priority} priority
                  </span>
                </div>
                
                <p className="text-gray-600 mb-4">{rec.recommendation}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="font-medium text-gray-900 mb-2">Resources</h5>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {rec.resources.map((resource, resourceIndex) => (
                        <li key={resourceIndex} className="flex items-start space-x-2">
                          <span className="text-blue-500 mt-1">•</span>
                          <span>{resource}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h5 className="font-medium text-gray-900 mb-2">Exercises</h5>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {rec.exercises.map((exercise, exerciseIndex) => (
                        <li key={exerciseIndex} className="flex items-start space-x-2">
                          <span className="text-green-500 mt-1">•</span>
                          <span>{exercise}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// Helper functions for descriptions
function getBigFiveDimensionInfo(dimension: string, score: number) {
  const isHigh = score >= 60;
  const isLow = score <= 40;
  
  const dimensionData: Record<string, any> = {
    openness: {
      high: {
        description: "You're creative, curious, and open to new experiences. You enjoy exploring ideas and trying new things.",
        strengths: ["Creative problem-solving", "Adaptability to change", "Intellectual curiosity"],
        challenges: ["May be seen as unpredictable", "Difficulty with routine tasks"],
        color: "bg-purple-500"
      },
      low: {
        description: "You prefer familiar experiences and traditional approaches. You value stability and predictability.",
        strengths: ["Reliability", "Practical approach", "Focus on proven methods"],
        challenges: ["Resistance to change", "Missing creative opportunities"],
        color: "bg-purple-300"
      },
      medium: {
        description: "You balance openness to new experiences with appreciation for tradition.",
        strengths: ["Balanced perspective", "Selective creativity", "Thoughtful decision-making"],
        challenges: ["May sometimes be indecisive", "Balancing stability with growth"],
        color: "bg-purple-400"
      }
    },
    conscientiousness: {
      high: {
        description: "You're organized, responsible, and goal-oriented. You plan ahead and follow through on commitments.",
        strengths: ["Reliability", "Strong work ethic", "Goal achievement"],
        challenges: ["May be seen as rigid", "Stress from perfectionism"],
        color: "bg-blue-500"
      },
      low: {
        description: "You're flexible and spontaneous. You prefer to keep your options open and go with the flow.",
        strengths: ["Adaptability", "Spontaneity", "Stress resilience"],
        challenges: ["Difficulty meeting deadlines", "Organization challenges"],
        color: "bg-blue-300"
      },
      medium: {
        description: "You balance organization with flexibility, planning ahead while staying adaptable.",
        strengths: ["Balanced approach", "Situational planning", "Moderate self-discipline"],
        challenges: ["Inconsistent follow-through", "Balancing structure with flexibility"],
        color: "bg-blue-400"
      }
    },
    extraversion: {
      high: {
        description: "You're outgoing, energetic, and social. You enjoy being around people and are often seen as enthusiastic.",
        strengths: ["Strong social skills", "Leadership abilities", "Networking"],
        challenges: ["May dominate conversations", "Need for constant stimulation"],
        color: "bg-green-500"
      },
      low: {
        description: "You're reflective and prefer smaller groups or one-on-one interactions. You recharge through quiet time.",
        strengths: ["Deep relationships", "Thoughtful communication", "Independent work"],
        challenges: ["Networking difficulties", "May be seen as aloof"],
        color: "bg-green-300"
      },
      medium: {
        description: "You're comfortable in both social and quiet settings, adapting your energy to the situation.",
        strengths: ["Social adaptability", "Balanced energy", "Versatile communication"],
        challenges: ["Energy management", "Balancing social and alone time"],
        color: "bg-green-400"
      }
    },
    agreeableness: {
      high: {
        description: "You're compassionate, trusting, and cooperative. You prioritize harmony and others' well-being.",
        strengths: ["Empathy", "Conflict resolution", "Team collaboration"],
        challenges: ["Difficulty saying no", "May be taken advantage of"],
        color: "bg-pink-500"
      },
      low: {
        description: "You're competitive and direct. You're willing to advocate for yourself and challenge others when needed.",
        strengths: ["Assertiveness", "Leadership", "Honest feedback"],
        challenges: ["May seem unsympathetic", "Relationship conflicts"],
        color: "bg-pink-300"
      },
      medium: {
        description: "You balance compassion with assertiveness, caring for others while maintaining your own boundaries.",
        strengths: ["Balanced empathy", "Selective cooperation", "Boundary setting"],
        challenges: ["Knowing when to be firm vs. gentle", "Managing competing priorities"],
        color: "bg-pink-400"
      }
    },
    neuroticism: {
      high: {
        description: "You're emotionally sensitive and may experience stress more intensely. You're attuned to potential problems.",
        strengths: ["Emotional awareness", "Risk detection", "Empathy for others' struggles"],
        challenges: ["Anxiety management", "Stress reactions", "Emotional overwhelm"],
        color: "bg-red-500"
      },
      low: {
        description: "You're emotionally stable and resilient. You handle stress well and maintain a calm demeanor.",
        strengths: ["Emotional stability", "Stress management", "Calm under pressure"],
        challenges: ["May miss emotional cues", "Underestimating risks"],
        color: "bg-red-300"
      },
      medium: {
        description: "You experience normal emotional reactions and have developing coping strategies for stress.",
        strengths: ["Emotional balance", "Moderate stress awareness", "Developing resilience"],
        challenges: ["Inconsistent emotional responses", "Building coping skills"],
        color: "bg-red-400"
      }
    }
  };

  const level = isHigh ? 'high' : isLow ? 'low' : 'medium';
  return dimensionData[dimension]?.[level] || dimensionData[dimension].medium;
}

function getCommunicationStyleDescription(style: CommunicationStyle): string {
  const descriptions: Record<CommunicationStyle, string> = {
    direct: "You communicate straightforwardly and prefer clear, honest conversations without beating around the bush.",
    indirect: "You tend to communicate subtly, often using hints and context rather than direct statements.",
    assertive: "You express yourself confidently while respecting others' perspectives and boundaries.",
    passive: "You tend to avoid conflict and may have difficulty expressing your needs directly.",
    aggressive: "You may dominate conversations and prioritize your own perspective over others'.",
    passive_aggressive: "You may express dissatisfaction indirectly rather than addressing issues head-on.",
    diplomatic: "You're skilled at tactful communication, finding ways to express difficult truths kindly.",
    expressive: "You communicate with enthusiasm and emotion, wearing your heart on your sleeve."
  };
  return descriptions[style] || descriptions.direct;
}

function getConflictStyleDescription(style: ConflictResolutionStyle): string {
  const descriptions: Record<ConflictResolutionStyle, string> = {
    collaborative: "You work with others to find win-win solutions that address everyone's concerns.",
    competitive: "You focus on winning arguments and may see conflicts as battles to be won.",
    accommodating: "You tend to yield to others' preferences, sometimes at the expense of your own needs.",
    avoiding: "You prefer to sidestep conflicts rather than address them directly.",
    compromising: "You seek middle-ground solutions where everyone gives up something.",
    confrontational: "You address issues head-on, sometimes more aggressively than necessary.",
    mediating: "You help facilitate resolution between other parties and seek balanced outcomes."
  };
  return descriptions[style] || descriptions.collaborative;
}

function getAttachmentStyleDescription(style: AttachmentStyle): string {
  const descriptions: Record<AttachmentStyle, string> = {
    secure: "You're comfortable with intimacy and independence, creating balanced, healthy relationships.",
    anxious_preoccupied: "You crave close relationships but may worry about your partner's feelings toward you.",
    dismissive_avoidant: "You value independence and may have difficulty with emotional intimacy.",
    fearful_avoidant: "You want close relationships but fear getting hurt, leading to mixed signals.",
    disorganized: "Your relationship patterns may be inconsistent, reflecting past relationship experiences."
  };
  return descriptions[style] || descriptions.secure;
}

function getLoveLanguageDescription(language: LoveLanguage): string {
  const descriptions: Record<LoveLanguage, string> = {
    words_of_affirmation: "You feel most loved when receiving verbal affection, compliments, and encouraging words.",
    quality_time: "You feel most loved when receiving undivided attention and meaningful time together.",
    receiving_gifts: "You feel most loved through thoughtful gifts that show care and consideration.",
    acts_of_service: "You feel most loved when others do helpful things for you without being asked.",
    physical_touch: "You feel most loved through appropriate physical affection and touch."
  };
  return descriptions[language] || descriptions.quality_time;
}

export default PersonalityResults;