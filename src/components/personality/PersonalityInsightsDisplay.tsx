import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  Heart, 
  Lock, 
  Unlock, 
  Users, 
  MessageCircle,
  TrendingUp,
  Shield,
  Sparkles,
  ChevronRight,
  Info
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface PersonalityInsight {
  mbti_type?: string;
  attachment_style?: string;
  primary_love_language?: string;
  secondary_love_language?: string;
  eq_total_score?: number;
  family_health_score?: number;
  primary_stress_response?: string;
  values_alignment_score?: number;
}

interface CompatibilityInsight {
  mbti_compatibility_score?: number;
  attachment_compatibility_score?: number;
  love_language_compatibility_score?: number;
  eq_balance_score?: number;
  overall_personality_compatibility?: number;
  personality_based_risks?: any[];
  personality_based_strengths?: any[];
  personalized_coaching_focus?: any[];
}

interface PersonalityInsightsDisplayProps {
  coupleId: string;
  showPartnerInsights?: boolean;
}

// MBTI descriptions
const mbtiDescriptions: Record<string, { title: string; traits: string[]; relationship: string }> = {
  'INTJ': {
    title: 'The Architect',
    traits: ['Strategic', 'Independent', 'Decisive', 'Innovative'],
    relationship: 'Values deep intellectual connection and long-term planning in relationships'
  },
  'INTP': {
    title: 'The Thinker',
    traits: ['Analytical', 'Objective', 'Creative', 'Logical'],
    relationship: 'Seeks intellectual stimulation and values honesty and independence'
  },
  'ENTJ': {
    title: 'The Commander',
    traits: ['Bold', 'Strategic', 'Efficient', 'Leadership-oriented'],
    relationship: 'Direct communicator who values growth and achievement in partnerships'
  },
  'ENTP': {
    title: 'The Debater',
    traits: ['Quick', 'Original', 'Verbal', 'Innovative'],
    relationship: 'Enjoys intellectual debates and needs mental stimulation in relationships'
  },
  'INFJ': {
    title: 'The Advocate',
    traits: ['Insightful', 'Principled', 'Passionate', 'Altruistic'],
    relationship: 'Seeks deep emotional connection and meaningful relationships'
  },
  'INFP': {
    title: 'The Mediator',
    traits: ['Idealistic', 'Empathetic', 'Creative', 'Open-minded'],
    relationship: 'Values authenticity and emotional depth in relationships'
  },
  'ENFJ': {
    title: 'The Protagonist',
    traits: ['Charismatic', 'Inspiring', 'Reliable', 'Altruistic'],
    relationship: 'Natural relationship builders who prioritize harmony and growth'
  },
  'ENFP': {
    title: 'The Campaigner',
    traits: ['Enthusiastic', 'Creative', 'Sociable', 'Free-spirited'],
    relationship: 'Brings passion and spontaneity, needs emotional connection and freedom'
  },
  'ISTJ': {
    title: 'The Logistician',
    traits: ['Practical', 'Reliable', 'Dutiful', 'Traditional'],
    relationship: 'Values stability, loyalty, and clear expectations in relationships'
  },
  'ISFJ': {
    title: 'The Defender',
    traits: ['Supportive', 'Reliable', 'Patient', 'Observant'],
    relationship: 'Nurturing partner who shows love through acts of service'
  },
  'ESTJ': {
    title: 'The Executive',
    traits: ['Organized', 'Practical', 'Direct', 'Responsible'],
    relationship: 'Values commitment and takes relationship responsibilities seriously'
  },
  'ESFJ': {
    title: 'The Consul',
    traits: ['Caring', 'Social', 'Dutiful', 'Harmonious'],
    relationship: 'Creates warm, supportive relationships and values tradition'
  },
  'ISTP': {
    title: 'The Virtuoso',
    traits: ['Practical', 'Observant', 'Calm', 'Adaptable'],
    relationship: 'Values independence but shows love through practical actions'
  },
  'ISFP': {
    title: 'The Adventurer',
    traits: ['Artistic', 'Flexible', 'Charming', 'Passionate'],
    relationship: 'Seeks authentic connections and expresses love through actions'
  },
  'ESTP': {
    title: 'The Entrepreneur',
    traits: ['Energetic', 'Perceptive', 'Direct', 'Rational'],
    relationship: 'Brings excitement and spontaneity, values physical connection'
  },
  'ESFP': {
    title: 'The Entertainer',
    traits: ['Spontaneous', 'Energetic', 'Enthusiastic', 'Practical'],
    relationship: 'Creates fun, passionate relationships full of shared experiences'
  }
};

// Attachment style descriptions
const attachmentDescriptions: Record<string, { title: string; description: string; needs: string[] }> = {
  'secure': {
    title: 'Secure Attachment',
    description: 'Comfortable with intimacy and independence',
    needs: ['Consistent communication', 'Mutual respect', 'Shared growth']
  },
  'anxious': {
    title: 'Anxious Attachment',
    description: 'Seeks closeness but worries about the relationship',
    needs: ['Regular reassurance', 'Clear communication', 'Consistency']
  },
  'avoidant': {
    title: 'Avoidant Attachment',
    description: 'Values independence and may struggle with closeness',
    needs: ['Respect for space', 'Gradual intimacy', 'Patient understanding']
  },
  'anxious-avoidant': {
    title: 'Anxious-Avoidant Attachment',
    description: 'Desires close relationships but fears getting hurt',
    needs: ['Stable environment', 'Clear boundaries', 'Therapeutic support']
  }
};

export const PersonalityInsightsDisplay: React.FC<PersonalityInsightsDisplayProps> = ({
  coupleId,
  showPartnerInsights = true
}) => {
  const { user } = useAuth();
  const [personalityData, setPersonalityData] = useState<PersonalityInsight | null>(null);
  const [partnerData, setPartnerData] = useState<PersonalityInsight | null>(null);
  const [compatibilityData, setCompatibilityData] = useState<CompatibilityInsight | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'detailed' | 'compatibility'>('overview');

  useEffect(() => {
    loadPersonalityData();
  }, [coupleId, user]);

  const loadPersonalityData = async () => {
    if (!user || !coupleId) return;

    try {
      setIsLoading(true);

      // Load user's personality assessment
      const { data: userData, error: userError } = await supabase
        .from('personality_assessments')
        .select('*')
        .eq('user_id', user.id)
        .eq('couple_id', coupleId)
        .single();

      if (userData) {
        setPersonalityData(userData);
      }

      // Load partner's personality if consented
      if (showPartnerInsights) {
        const { data: partnerAssessment } = await supabase
          .from('personality_assessments')
          .select('*')
          .eq('couple_id', coupleId)
          .neq('user_id', user.id)
          .single();

        if (partnerAssessment) {
          setPartnerData(partnerAssessment);
        }
      }

      // Load compatibility analysis
      const { data: compatibility } = await supabase
        .from('personality_compatibility')
        .select('*')
        .eq('couple_id', coupleId)
        .single();

      if (compatibility) {
        setCompatibilityData(compatibility);
      }

    } catch (error) {
      console.error('Error loading personality data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCompatibilityColor = (score?: number) => {
    if (!score) return 'text-gray-500';
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getCompatibilityLabel = (score?: number) => {
    if (!score) return 'Not assessed';
    if (score >= 0.8) return 'Excellent Match';
    if (score >= 0.6) return 'Good Compatibility';
    if (score >= 0.4) return 'Moderate Compatibility';
    return 'Growth Opportunity';
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl p-8 text-center">
        <div className="animate-spin h-8 w-8 border-b-2 border-teal-600 rounded-full mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading personality insights...</p>
      </div>
    );
  }

  if (!personalityData) {
    return (
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-8">
        <div className="text-center">
          <Brain className="h-16 w-16 text-purple-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Unlock Your Personality Insights
          </h3>
          <p className="text-gray-600 mb-6">
            Complete the personality assessment sections to discover your MBTI type, attachment style, and more!
          </p>
          <button className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
            Start Personality Assessment
          </button>
        </div>
      </div>
    );
  }

  const mbtiInfo = personalityData.mbti_type ? mbtiDescriptions[personalityData.mbti_type] : null;
  const attachmentInfo = personalityData.attachment_style ? attachmentDescriptions[personalityData.attachment_style] : null;

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
            activeTab === 'overview' 
              ? 'bg-white text-teal-600 shadow-sm' 
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('detailed')}
          className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
            activeTab === 'detailed' 
              ? 'bg-white text-teal-600 shadow-sm' 
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Detailed Analysis
        </button>
        {compatibilityData && (
          <button
            onClick={() => setActiveTab('compatibility')}
            className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
              activeTab === 'compatibility' 
                ? 'bg-white text-teal-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Compatibility
          </button>
        )}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* MBTI Card */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Personality Type</h3>
                <p className="text-3xl font-bold text-purple-600 mt-1">
                  {personalityData.mbti_type || 'Not assessed'}
                </p>
                {mbtiInfo && (
                  <p className="text-sm text-purple-700 mt-1">{mbtiInfo.title}</p>
                )}
              </div>
              <Brain className="h-8 w-8 text-purple-500" />
            </div>
            {mbtiInfo && (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {mbtiInfo.traits.map((trait, idx) => (
                    <span key={idx} className="px-2 py-1 bg-white rounded-full text-xs text-purple-700">
                      {trait}
                    </span>
                  ))}
                </div>
                <p className="text-sm text-gray-700 mt-3">{mbtiInfo.relationship}</p>
              </div>
            )}
          </div>

          {/* Attachment Style Card */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Attachment Style</h3>
                <p className="text-xl font-bold text-blue-600 mt-1 capitalize">
                  {personalityData.attachment_style?.replace('-', ' ') || 'Not assessed'}
                </p>
              </div>
              {personalityData.attachment_style === 'secure' ? (
                <Unlock className="h-8 w-8 text-blue-500" />
              ) : (
                <Lock className="h-8 w-8 text-blue-500" />
              )}
            </div>
            {attachmentInfo && (
              <div className="space-y-3">
                <p className="text-sm text-gray-700">{attachmentInfo.description}</p>
                <div>
                  <p className="text-xs font-semibold text-blue-700 mb-1">Your needs:</p>
                  <div className="flex flex-wrap gap-1">
                    {attachmentInfo.needs.map((need, idx) => (
                      <span key={idx} className="px-2 py-1 bg-white rounded text-xs text-blue-700">
                        {need}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Love Languages Card */}
          <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Love Languages</h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-600">Primary:</p>
                  <p className="text-lg font-semibold text-pink-600 capitalize">
                    {personalityData.primary_love_language?.replace('_', ' ') || 'Not assessed'}
                  </p>
                </div>
              </div>
              <Heart className="h-8 w-8 text-pink-500" />
            </div>
            {personalityData.secondary_love_language && (
              <div>
                <p className="text-sm text-gray-600">Secondary:</p>
                <p className="text-md font-medium text-pink-500 capitalize">
                  {personalityData.secondary_love_language.replace('_', ' ')}
                </p>
              </div>
            )}
          </div>

          {/* EQ Score Card */}
          <div className="bg-gradient-to-br from-teal-50 to-teal-100 rounded-xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Emotional Intelligence</h3>
                <p className="text-3xl font-bold text-teal-600 mt-1">
                  {personalityData.eq_total_score || 'N/A'}
                  <span className="text-lg text-teal-500">/50</span>
                </p>
              </div>
              <Sparkles className="h-8 w-8 text-teal-500" />
            </div>
            {personalityData.eq_total_score && (
              <div className="mt-4">
                <div className="flex justify-between text-xs text-gray-600 mb-1">
                  <span>EQ Level</span>
                  <span>{Math.round((personalityData.eq_total_score / 50) * 100)}%</span>
                </div>
                <div className="w-full bg-teal-200 rounded-full h-2">
                  <div 
                    className="bg-teal-600 h-2 rounded-full"
                    style={{ width: `${(personalityData.eq_total_score / 50) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Detailed Analysis Tab */}
      {activeTab === 'detailed' && (
        <div className="space-y-6">
          {/* Stress Response */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Stress & Coping</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600 mb-1">Primary Stress Response</p>
                <p className="text-lg font-medium text-gray-900 capitalize">
                  {personalityData.primary_stress_response?.replace('_', ' ') || 'Not assessed'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Coping Strategy</p>
                <p className="text-md text-gray-700">
                  {personalityData.primary_stress_response === 'withdraw' && 'Needs space to process'}
                  {personalityData.primary_stress_response === 'seek' && 'Seeks support from others'}
                  {personalityData.primary_stress_response === 'distract' && 'Uses activities to cope'}
                  {personalityData.primary_stress_response === 'solve' && 'Focuses on problem-solving'}
                </p>
              </div>
            </div>
          </div>

          {/* Family Patterns */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Family Influence</h3>
            {personalityData.family_health_score && (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Family Pattern Health</span>
                    <span>{personalityData.family_health_score}/40</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        personalityData.family_health_score >= 30 ? 'bg-green-500' :
                        personalityData.family_health_score >= 20 ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                      style={{ width: `${(personalityData.family_health_score / 40) * 100}%` }}
                    />
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  {personalityData.family_health_score >= 30 && 
                    'Positive family patterns that support healthy relationships'}
                  {personalityData.family_health_score >= 20 && personalityData.family_health_score < 30 &&
                    'Mixed family patterns with both strengths and growth areas'}
                  {personalityData.family_health_score < 20 &&
                    'Challenging family patterns that may require conscious work to overcome'}
                </p>
              </div>
            )}
          </div>

          {/* Values Alignment */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Values & Goals</h3>
            {personalityData.values_alignment_score && (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Values Clarity</span>
                    <span>{personalityData.values_alignment_score}/40</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-indigo-500 h-2 rounded-full"
                      style={{ width: `${(personalityData.values_alignment_score / 40) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Compatibility Tab */}
      {activeTab === 'compatibility' && compatibilityData && (
        <div className="space-y-6">
          {/* Overall Compatibility Score */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-8 text-center">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Overall Personality Compatibility
            </h3>
            <div className="text-5xl font-bold mb-2">
              <span className={getCompatibilityColor(compatibilityData.overall_personality_compatibility)}>
                {Math.round((compatibilityData.overall_personality_compatibility || 0) * 100)}%
              </span>
            </div>
            <p className="text-lg text-gray-600">
              {getCompatibilityLabel(compatibilityData.overall_personality_compatibility)}
            </p>
          </div>

          {/* Compatibility Breakdown */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* MBTI Compatibility */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900">Personality Type Match</h4>
                <Brain className="h-5 w-5 text-purple-500" />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">MBTI Compatibility</span>
                  <span className={`font-semibold ${getCompatibilityColor(compatibilityData.mbti_compatibility_score)}`}>
                    {Math.round((compatibilityData.mbti_compatibility_score || 0) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-purple-500 h-2 rounded-full"
                    style={{ width: `${(compatibilityData.mbti_compatibility_score || 0) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Attachment Compatibility */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900">Attachment Security</h4>
                <Shield className="h-5 w-5 text-blue-500" />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Attachment Match</span>
                  <span className={`font-semibold ${getCompatibilityColor(compatibilityData.attachment_compatibility_score)}`}>
                    {Math.round((compatibilityData.attachment_compatibility_score || 0) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: `${(compatibilityData.attachment_compatibility_score || 0) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Love Language Compatibility */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900">Love Language Sync</h4>
                <Heart className="h-5 w-5 text-pink-500" />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Language Match</span>
                  <span className={`font-semibold ${getCompatibilityColor(compatibilityData.love_language_compatibility_score)}`}>
                    {Math.round((compatibilityData.love_language_compatibility_score || 0) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-pink-500 h-2 rounded-full"
                    style={{ width: `${(compatibilityData.love_language_compatibility_score || 0) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* EQ Balance */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900">Emotional Balance</h4>
                <Sparkles className="h-5 w-5 text-teal-500" />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">EQ Harmony</span>
                  <span className={`font-semibold ${getCompatibilityColor(compatibilityData.eq_balance_score)}`}>
                    {Math.round((compatibilityData.eq_balance_score || 0) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-teal-500 h-2 rounded-full"
                    style={{ width: `${(compatibilityData.eq_balance_score || 0) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Strengths and Growth Areas */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Strengths */}
            {compatibilityData.personality_based_strengths && compatibilityData.personality_based_strengths.length > 0 && (
              <div className="bg-green-50 rounded-xl p-6">
                <h4 className="font-semibold text-green-900 mb-4 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Personality Strengths
                </h4>
                <ul className="space-y-2">
                  {compatibilityData.personality_based_strengths.map((strength: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <ChevronRight className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-green-800">{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Growth Areas */}
            {compatibilityData.personalized_coaching_focus && compatibilityData.personalized_coaching_focus.length > 0 && (
              <div className="bg-amber-50 rounded-xl p-6">
                <h4 className="font-semibold text-amber-900 mb-4 flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  Growth Opportunities
                </h4>
                <ul className="space-y-2">
                  {compatibilityData.personalized_coaching_focus.map((focus: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <ChevronRight className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-amber-800">{focus}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonalityInsightsDisplay;