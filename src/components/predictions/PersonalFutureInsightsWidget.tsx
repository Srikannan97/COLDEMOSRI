import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, Gem as Crystal, Target, Heart, Briefcase,
  Activity, Brain, Star, Clock, ChevronRight,
  Zap, Eye, AlertTriangle, Calendar, RefreshCw
} from 'lucide-react';
import * as database from '../../lib/database';
import type {
  IndividualUserProfile,
  IndividualSpiritualSummary
} from '../../types/database';

// Prediction types
interface PersonalPrediction {
  id: string;
  user_id: string;
  prediction_type: 'career' | 'health' | 'personal_growth' | 'life_goals';
  category: string;
  title: string;
  description: string;
  confidence_score: number; // 0-100
  probability: number; // 0-1
  time_horizon: 'short_term' | 'medium_term' | 'long_term';
  predicted_date?: string;
  spiritual_influences: SpiritualInfluence[];
  data_sources: string[];
  created_at: string;
  updated_at: string;
  expires_at?: string;
}

interface SpiritualInfluence {
  type: 'palmistry' | 'astrology' | 'numerology' | 'handwriting';
  influence_strength: number; // 0-1
  description: string;
  insights: any;
}

interface PersonalFutureInsightsWidgetProps {
  userId: string;
  profile: IndividualUserProfile | null;
  spiritualSummary: IndividualSpiritualSummary | null;
  timeHorizons?: ('short_term' | 'medium_term' | 'long_term')[];
  maxPredictions?: number;
  showConfidenceScores?: boolean;
  interactive?: boolean;
}

export const PersonalFutureInsightsWidget: React.FC<PersonalFutureInsightsWidgetProps> = ({
  userId,
  profile,
  spiritualSummary,
  timeHorizons = ['short_term', 'medium_term', 'long_term'],
  maxPredictions = 6,
  showConfidenceScores = true,
  interactive = true
}) => {
  const [predictions, setPredictions] = useState<PersonalPrediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedHorizon, setSelectedHorizon] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedPrediction, setExpandedPrediction] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  // Load predictions on mount
  useEffect(() => {
    loadPersonalPredictions();
  }, [userId, timeHorizons]);

  const loadPersonalPredictions = async () => {
    try {
      setLoading(true);
      console.log('🔮 PersonalFutureInsightsWidget: Starting prediction load for user:', userId);
      console.log('📊 User Profile Data:', profile);
      console.log('✨ Spiritual Summary:', spiritualSummary);

      // Try to load existing predictions first
      const existingPredictions = await database.getUserPersonalPredictions(userId);
      console.log('💾 Existing predictions from database:', existingPredictions);

      if (existingPredictions && existingPredictions.length > 0) {
        // Check if predictions are recent (less than 7 days old)
        const recentPredictions = existingPredictions.filter(pred => {
          const createdDate = new Date(pred.created_at);
          const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
          return createdDate > weekAgo;
        });

        if (recentPredictions.length > 0) {
          console.log('✅ Using recent predictions:', recentPredictions);
          setPredictions(recentPredictions);
        } else {
          console.log('⏰ Existing predictions are old, generating new ones');
          // Generate new predictions if existing ones are old
          await generateNewPredictions();
        }
      } else {
        console.log('🆕 No existing predictions found, generating new ones');
        // Generate new predictions if none exist
        await generateNewPredictions();
      }
    } catch (error) {
      console.error('Failed to load predictions:', error);
      // Generate AI predictions even if database fails
      try {
        const aiPredictions = await generateAIBasedPredictions();
        setPredictions(aiPredictions);
      } catch (aiError) {
        console.error('Failed to generate AI predictions:', aiError);
        setPredictions([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const generateNewPredictions = async () => {
    try {
      setGenerating(true);

      // Generate AI-based predictions using actual user data
      const aiPredictions = await generateAIBasedPredictions();
      setPredictions(aiPredictions);

    } catch (error) {
      console.error('Failed to generate predictions:', error);
      // Fallback to empty predictions if AI generation fails
      setPredictions([]);
    } finally {
      setGenerating(false);
    }
  };

  const generateAIBasedPredictions = async (): Promise<PersonalPrediction[]> => {
    console.log('🤖 generateAIBasedPredictions: Starting AI prediction generation');

    // Load user's spiritual insights for AI analysis
    const spiritualInsights = await database.getUserSpiritualInsights(userId);
    console.log('🔍 Spiritual insights loaded:', spiritualInsights);

    const spiritualAnalysisCount = spiritualSummary?.total_insights || 0;
    const hasAssessment = profile?.psychological_assessment_completed || false;

    console.log('📊 Analysis data:', {
      spiritualAnalysisCount,
      hasAssessment,
      userId,
      spiritualSummary,
      profile: profile ? 'loaded' : 'missing'
    });

    const predictions: PersonalPrediction[] = [];

    // Only generate predictions if user has sufficient data
    if (spiritualAnalysisCount === 0 && !hasAssessment) {
      console.log('⚠️ Insufficient data for predictions:', {
        spiritualAnalysisCount,
        hasAssessment
      });
      return [];
    }

    // Career Predictions based on Palmistry and Numerology
    const hasPalmistryOrNumerology = spiritualInsights?.some(insight => insight.insight_type === 'palmistry' || insight.insight_type === 'numerology');
    console.log('💼 Career prediction check:', { hasPalmistryOrNumerology, spiritualInsights });

    if (hasPalmistryOrNumerology) {
      console.log('🎯 Generating career prediction...');
      const careerPrediction = await generateCareerPrediction(spiritualInsights, profile);
      console.log('📈 Career prediction result:', careerPrediction);
      if (careerPrediction) predictions.push(careerPrediction);
    }

    // Personal Growth based on Astrology and Psychological Assessment
    const hasAstrologyOrAssessment = spiritualInsights?.some(insight => insight.insight_type === 'astrology') || hasAssessment;
    console.log('🌱 Personal growth prediction check:', { hasAstrologyOrAssessment, hasAssessment });

    if (hasAstrologyOrAssessment) {
      console.log('🧠 Generating personal growth prediction...');
      const growthPrediction = await generatePersonalGrowthPrediction(spiritualInsights, profile);
      console.log('✨ Growth prediction result:', growthPrediction);
      if (growthPrediction) predictions.push(growthPrediction);
    }

    // Relationship predictions based on multiple spiritual insights
    console.log('💕 Relationship prediction check:', { spiritualAnalysisCount });
    if (spiritualAnalysisCount >= 2) {
      console.log('💖 Generating relationship prediction...');
      const relationshipPrediction = await generateRelationshipPrediction(spiritualInsights, profile);
      console.log('🥰 Relationship prediction result:', relationshipPrediction);
      if (relationshipPrediction) predictions.push(relationshipPrediction);
    }

    // Life Goals based on comprehensive analysis
    const qualifiesForGoals = spiritualAnalysisCount >= 3 || (hasAssessment && spiritualAnalysisCount >= 1);
    console.log('🎯 Life goals prediction check:', { qualifiesForGoals, spiritualAnalysisCount, hasAssessment });

    if (qualifiesForGoals) {
      console.log('🌟 Generating life goals prediction...');
      const goalsPrediction = await generateLifeGoalsPrediction(spiritualInsights, profile);
      console.log('🎪 Goals prediction result:', goalsPrediction);
      if (goalsPrediction) predictions.push(goalsPrediction);
    }

    console.log('🎉 Final generated predictions:', predictions);
    console.log('📊 Prediction summary:', {
      totalPredictions: predictions.length,
      types: predictions.map(p => p.prediction_type),
      averageConfidence: predictions.length > 0 ? predictions.reduce((sum, p) => sum + p.confidence_score, 0) / predictions.length : 0
    });

    return predictions;
  };

  // AI-based prediction generators using real spiritual analysis data
  const generateCareerPrediction = async (spiritualInsights: any[], profile: any): Promise<PersonalPrediction | null> => {
    console.log('💼 generateCareerPrediction: Starting career prediction');
    const palmistryInsight = spiritualInsights?.find(insight => insight.insight_type === 'palmistry');
    const numerologyInsight = spiritualInsights?.find(insight => insight.insight_type === 'numerology');

    console.log('🔍 Career prediction insights:', {
      palmistryInsight: palmistryInsight ? 'found' : 'missing',
      numerologyInsight: numerologyInsight ? 'found' : 'missing',
      palmistryData: palmistryInsight?.personality_insights,
      numerologyData: numerologyInsight?.personality_insights
    });

    if (!palmistryInsight && !numerologyInsight) {
      console.log('❌ No suitable insights for career prediction');
      return null;
    }

    // Extract relevant insights for career prediction
    let careerInsights = '';
    let confidenceBoost = 0;
    let spiritualInfluences: SpiritualInfluence[] = [];

    if (palmistryInsight) {
      const palmData = palmistryInsight.personality_insights || {};
      careerInsights += `Your palm analysis reveals ${palmData.leadership_style || 'strong'} leadership qualities and ${palmData.career_aptitude || 'diverse'} career potential. `;
      confidenceBoost += 25;
      spiritualInfluences.push({
        type: 'palmistry',
        influence_strength: palmistryInsight.analysis_confidence_score || 0.7,
        description: `Palm lines indicate ${palmData.success_potential || 'high'} success potential in professional endeavors`,
        insights: palmData
      });
    }

    if (numerologyInsight) {
      const numData = numerologyInsight.personality_insights || {};
      careerInsights += `Numerological analysis shows your life path supports ${numData.career_direction || 'entrepreneurial'} ventures and ${numData.timing_insights || 'optimal timing for growth'}.`;
      confidenceBoost += 20;
      spiritualInfluences.push({
        type: 'numerology',
        influence_strength: numerologyInsight.analysis_confidence_score || 0.65,
        description: `Life path numbers indicate favorable period for ${numData.opportunity_type || 'professional advancement'}`,
        insights: numData
      });
    }

    const baseConfidence = 50 + confidenceBoost + (profile?.psychological_assessment_completed ? 15 : 0);

    console.log('📊 Career prediction calculation:', {
      careerInsights,
      confidenceBoost,
      baseConfidence,
      spiritualInfluences,
      profileAssessmentBonus: profile?.psychological_assessment_completed ? 15 : 0
    });

    const careerPredictionResult = {
      id: `career_pred_${Date.now()}`,
      user_id: userId,
      prediction_type: 'career' as const,
      category: 'professional_growth',
      title: 'Professional Advancement Period',
      description: careerInsights + ' This period favors taking calculated risks and pursuing new opportunities that align with your natural talents.',
      confidence_score: Math.min(baseConfidence, 92),
      probability: Math.min(0.6 + (confidenceBoost * 0.005), 0.85),
      time_horizon: 'medium_term' as const,
      predicted_date: new Date(Date.now() + (60 + Math.random() * 90) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      spiritual_influences: spiritualInfluences,
      data_sources: ['palmistry_analysis', 'numerology_analysis', ...(profile?.psychological_assessment_completed ? ['psychological_assessment'] : [])],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    console.log('✅ Career prediction generated:', careerPredictionResult);
    return careerPredictionResult;
  };

  const generatePersonalGrowthPrediction = async (spiritualInsights: any[], profile: any): Promise<PersonalPrediction | null> => {
    console.log('🌱 generatePersonalGrowthPrediction: Starting growth prediction');
    const astrologyInsight = spiritualInsights?.find(insight => insight.insight_type === 'astrology');
    const hasAssessment = profile?.psychological_assessment_completed;

    console.log('🔍 Growth prediction insights:', {
      astrologyInsight: astrologyInsight ? 'found' : 'missing',
      hasAssessment,
      astrologyData: astrologyInsight?.personality_insights
    });

    if (!astrologyInsight && !hasAssessment) {
      console.log('❌ No suitable insights for growth prediction');
      return null;
    }

    let growthInsights = '';
    let confidenceBoost = 0;
    let spiritualInfluences: SpiritualInfluence[] = [];

    if (astrologyInsight) {
      const astroData = astrologyInsight.personality_insights || {};
      growthInsights += `Your astrological profile indicates a ${astroData.growth_phase || 'transformational'} period ahead. ${astroData.planetary_influences || 'Current planetary alignments'} support deep personal reflection and emotional expansion. `;
      confidenceBoost += 30;
      spiritualInfluences.push({
        type: 'astrology',
        influence_strength: astrologyInsight.analysis_confidence_score || 0.75,
        description: `Astrological transits favor ${astroData.development_area || 'emotional and spiritual growth'}`,
        insights: astroData
      });
    }

    if (hasAssessment) {
      growthInsights += 'Your psychological profile supports this growth phase through enhanced self-awareness and communication skills development.';
      confidenceBoost += 20;
    }

    const baseConfidence = 55 + confidenceBoost;

    console.log('📊 Growth prediction calculation:', {
      growthInsights,
      confidenceBoost,
      baseConfidence,
      spiritualInfluences
    });

    const growthPredictionResult = {
      id: `growth_pred_${Date.now()}`,
      user_id: userId,
      prediction_type: 'personal_growth' as const,
      category: 'emotional_development',
      title: 'Deep Personal Transformation Phase',
      description: growthInsights + ' Focus on meditation, journaling, and meaningful conversations to maximize this growth opportunity.',
      confidence_score: Math.min(baseConfidence, 90),
      probability: Math.min(0.7 + (confidenceBoost * 0.004), 0.88),
      time_horizon: 'short_term' as const,
      predicted_date: new Date(Date.now() + (20 + Math.random() * 40) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      spiritual_influences: spiritualInfluences,
      data_sources: ['astrology_analysis', ...(hasAssessment ? ['psychological_assessment'] : []), 'personal_development_patterns'],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    console.log('✅ Growth prediction generated:', growthPredictionResult);
    return growthPredictionResult;
  };

  const generateRelationshipPrediction = async (spiritualInsights: any[], profile: any): Promise<PersonalPrediction | null> => {
    console.log('💕 generateRelationshipPrediction: Starting relationship prediction');
    console.log('🔍 Available insights for relationships:', {
      insightsCount: spiritualInsights?.length || 0,
      insightTypes: spiritualInsights?.map(insight => insight.insight_type)
    });

    if (!spiritualInsights || spiritualInsights.length < 2) {
      console.log('❌ Insufficient insights for relationship prediction (need 2+)');
      return null;
    }

    let relationshipInsights = '';
    let confidenceBoost = 0;
    let spiritualInfluences: SpiritualInfluence[] = [];

    // Combine insights from multiple spiritual analyses
    spiritualInsights.forEach(insight => {
      const relData = insight.relationship_insights || {};
      if (insight.insight_type === 'astrology') {
        relationshipInsights += `Astrologically, you're entering a ${relData.relationship_phase || 'favorable'} period for relationships. `;
        spiritualInfluences.push({
          type: 'astrology',
          influence_strength: insight.analysis_confidence_score || 0.7,
          description: `Venus and relationship houses indicate ${relData.compatibility_timing || 'optimal timing for connection'}`,
          insights: relData
        });
        confidenceBoost += 15;
      } else if (insight.insight_type === 'palmistry') {
        relationshipInsights += `Your heart line reveals ${relData.emotional_capacity || 'deep emotional capacity'} and ${relData.relationship_patterns || 'positive relationship patterns'}. `;
        spiritualInfluences.push({
          type: 'palmistry',
          influence_strength: insight.analysis_confidence_score || 0.65,
          description: `Heart line patterns show ${relData.love_potential || 'strong potential for lasting love'}`,
          insights: relData
        });
        confidenceBoost += 12;
      }
    });

    if (!relationshipInsights) {
      console.log('❌ No relationship insights generated');
      return null;
    }

    const baseConfidence = 45 + confidenceBoost + (profile?.psychological_assessment_completed ? 18 : 0);

    console.log('📊 Relationship prediction calculation:', {
      relationshipInsights,
      confidenceBoost,
      baseConfidence,
      spiritualInfluences,
      profileAssessmentBonus: profile?.psychological_assessment_completed ? 18 : 0
    });

    const relationshipPredictionResult = {
      id: `relationship_pred_${Date.now()}`,
      user_id: userId,
      prediction_type: 'personal_growth' as const,
      category: 'relationship_development',
      title: 'Relationship Harmony Period',
      description: relationshipInsights + ' This is an excellent time to deepen existing relationships or attract meaningful new connections.',
      confidence_score: Math.min(baseConfidence, 87),
      probability: Math.min(0.55 + (confidenceBoost * 0.006), 0.82),
      time_horizon: 'medium_term' as const,
      predicted_date: new Date(Date.now() + (45 + Math.random() * 60) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      spiritual_influences: spiritualInfluences,
      data_sources: spiritualInsights.map(insight => `${insight.insight_type}_analysis`),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    console.log('✅ Relationship prediction generated:', relationshipPredictionResult);
    return relationshipPredictionResult;
  };

  const generateLifeGoalsPrediction = async (spiritualInsights: any[], profile: any): Promise<PersonalPrediction | null> => {
    console.log('🎯 generateLifeGoalsPrediction: Starting life goals prediction');
    console.log('🔍 Available insights for life goals:', {
      insightsCount: spiritualInsights?.length || 0,
      insightTypes: spiritualInsights?.map(insight => insight.insight_type)
    });

    if (!spiritualInsights || spiritualInsights.length < 1) {
      console.log('❌ No insights available for life goals prediction');
      return null;
    }

    let goalsInsights = '';
    let confidenceBoost = 0;
    let spiritualInfluences: SpiritualInfluence[] = [];

    // Comprehensive analysis for life goals
    const allInsightTypes = spiritualInsights.map(insight => insight.insight_type);

    if (allInsightTypes.includes('numerology')) {
      const numInsight = spiritualInsights.find(insight => insight.insight_type === 'numerology');
      const numData = numInsight?.personality_insights || {};
      goalsInsights += `Your life path number suggests ${numData.life_purpose || 'a purpose-driven period'} ahead. `;
      confidenceBoost += 20;
      spiritualInfluences.push({
        type: 'numerology',
        influence_strength: numInsight?.analysis_confidence_score || 0.7,
        description: `Life path calculations indicate ${numData.manifestation_power || 'strong manifestation capabilities'}`,
        insights: numData
      });
    }

    if (allInsightTypes.includes('palmistry')) {
      const palmInsight = spiritualInsights.find(insight => insight.insight_type === 'palmistry');
      const palmData = palmInsight?.personality_insights || {};
      goalsInsights += `Your fate line reveals ${palmData.destiny_path || 'a clear path to achievement'}. `;
      confidenceBoost += 15;
      spiritualInfluences.push({
        type: 'palmistry',
        influence_strength: palmInsight?.analysis_confidence_score || 0.65,
        description: `Fate and success lines show ${palmData.achievement_timing || 'favorable timing for goal achievement'}`,
        insights: palmData
      });
    }

    const baseConfidence = 40 + confidenceBoost + (profile?.psychological_assessment_completed ? 20 : 0);

    console.log('📊 Life goals prediction calculation:', {
      goalsInsights,
      confidenceBoost,
      baseConfidence,
      spiritualInfluences,
      allInsightTypes,
      profileAssessmentBonus: profile?.psychological_assessment_completed ? 20 : 0
    });

    const goalsPredictionResult = {
      id: `goals_pred_${Date.now()}`,
      user_id: userId,
      prediction_type: 'life_goals' as const,
      category: 'manifestation',
      title: 'Goal Manifestation Window',
      description: goalsInsights + 'Focus your energy on your highest priority goals. The cosmic alignment supports manifestation through consistent action and clear intention.',
      confidence_score: Math.min(baseConfidence, 85),
      probability: Math.min(0.5 + (confidenceBoost * 0.007), 0.8),
      time_horizon: 'long_term' as const,
      predicted_date: new Date(Date.now() + (120 + Math.random() * 180) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      spiritual_influences: spiritualInfluences,
      data_sources: spiritualInsights.map(insight => `${insight.insight_type}_analysis`),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    console.log('✅ Life goals prediction generated:', goalsPredictionResult);
    return goalsPredictionResult;
  };

  // Filter predictions based on selected criteria
  const filteredPredictions = useMemo(() => {
    console.log('🔍 Filtering predictions:', {
      totalPredictions: predictions.length,
      selectedHorizon,
      selectedCategory,
      maxPredictions
    });

    let filtered = predictions;

    if (selectedHorizon !== 'all') {
      filtered = filtered.filter(p => p.time_horizon === selectedHorizon);
      console.log(`⏰ Filtered by horizon '${selectedHorizon}':`, filtered.length);
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.prediction_type === selectedCategory);
      console.log(`📂 Filtered by category '${selectedCategory}':`, filtered.length);
    }

    const sortedAndLimited = filtered
      .sort((a, b) => b.confidence_score - a.confidence_score)
      .slice(0, maxPredictions);

    console.log('📊 Final filtered predictions:', {
      count: sortedAndLimited.length,
      predictions: sortedAndLimited.map(p => ({
        title: p.title,
        type: p.prediction_type,
        confidence: p.confidence_score,
        horizon: p.time_horizon
      }))
    });

    return sortedAndLimited;
  }, [predictions, selectedHorizon, selectedCategory, maxPredictions]);

  // Get prediction icon
  const getPredictionIcon = (type: string) => {
    switch (type) {
      case 'career': return Briefcase;
      case 'health': return Activity;
      case 'personal_growth': return Brain;
      case 'life_goals': return Target;
      default: return Star;
    }
  };

  // Get confidence color
  const getConfidenceColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    if (score >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  // Get time horizon label
  const getTimeHorizonLabel = (horizon: string) => {
    switch (horizon) {
      case 'short_term': return '1-3 Months';
      case 'medium_term': return '3-12 Months';
      case 'long_term': return '1-5 Years';
      default: return horizon;
    }
  };

  if (loading) {
    console.log('⏳ PersonalFutureInsightsWidget: Showing loading state');
    return (
      <div className="personal-predictions-widget loading">
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse flex items-center gap-3">
            <Crystal className="h-8 w-8 text-purple-600 animate-spin" />
            <span className="text-gray-600">Generating your future insights...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="personal-predictions-widget bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Widget Header */}
      <div className="widget-header p-6 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
              <Crystal className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Personal Future Insights
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                AI-powered predictions based on your spiritual profile
              </p>
            </div>
          </div>

          {interactive && (
            <div className="flex items-center gap-2">
              <button
                onClick={generateNewPredictions}
                disabled={generating}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
                title="Generate New Predictions"
              >
                <RefreshCw className={`h-5 w-5 ${generating ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={loadPersonalPredictions}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                title="View Predictions"
              >
                <Eye className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>

        {/* Filter Controls */}
        <div className="mt-4 flex flex-wrap gap-2">
          <select
            value={selectedHorizon}
            onChange={(e) => setSelectedHorizon(e.target.value)}
            className="px-3 py-1 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            <option value="all">All Time Horizons</option>
            {timeHorizons.map(horizon => (
              <option key={horizon} value={horizon}>
                {getTimeHorizonLabel(horizon)}
              </option>
            ))}
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            <option value="all">All Categories</option>
            <option value="career">Career</option>
            <option value="health">Health & Wellness</option>
            <option value="personal_growth">Personal Growth</option>
            <option value="life_goals">Life Goals</option>
          </select>
        </div>
      </div>

      {/* Predictions List */}
      <div className="predictions-list p-6 space-y-4 max-h-96 overflow-y-auto">
        <AnimatePresence>
          {filteredPredictions.map((prediction, index) => {
            const Icon = getPredictionIcon(prediction.prediction_type);
            const isExpanded = expandedPrediction === prediction.id;

            return (
              <motion.div
                key={prediction.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.1 }}
                className={`prediction-item p-4 border border-gray-100 dark:border-gray-700 rounded-lg hover:border-purple-200 transition-colors cursor-pointer ${
                  isExpanded ? 'bg-purple-50 dark:bg-purple-900/20' : ''
                }`}
                onClick={() => setExpandedPrediction(isExpanded ? null : prediction.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                      <Icon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    </div>

                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 dark:text-white mb-1">
                        {prediction.title}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {prediction.description}
                      </p>

                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-gray-500">
                          {getTimeHorizonLabel(prediction.time_horizon)}
                        </span>

                        {showConfidenceScores && (
                          <span className={`px-2 py-1 rounded-full font-medium ${getConfidenceColor(prediction.confidence_score)}`}>
                            {prediction.confidence_score}% confident
                          </span>
                        )}

                        {prediction.spiritual_influences.length > 0 && (
                          <div className="flex items-center gap-1">
                            <Zap className="h-3 w-3 text-purple-500" />
                            <span className="text-purple-600">
                              {prediction.spiritual_influences.length} spiritual insight{prediction.spiritual_influences.length > 1 ? 's' : ''}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <ChevronRight className={`h-5 w-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                </div>

                {/* Expanded Details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
                    >
                      <PredictionDetails prediction={prediction} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredPredictions.length === 0 && (
          <div className="text-center py-8">
            {/* Check if user needs more data for better predictions */}
            {(() => {
              const needsMoreData = !profile?.psychological_assessment_completed && (spiritualSummary?.total_insights || 0) < 2;
              console.log('🚫 No predictions to display:', {
                filteredCount: filteredPredictions.length,
                totalPredictions: predictions.length,
                needsMoreData,
                hasAssessment: profile?.psychological_assessment_completed,
                totalInsights: spiritualSummary?.total_insights || 0
              });
              return needsMoreData;
            })() ? (
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-xl p-8 border border-purple-200 dark:border-purple-800">
                <Crystal className="h-16 w-16 mx-auto mb-4 text-purple-500" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  Unlock Your Future Insights
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                  Complete your spiritual analysis and psychological assessment to receive personalized predictions about your future.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-lg mx-auto mb-6">
                  {!profile?.psychological_assessment_completed && (
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-100 dark:border-gray-700">
                      <Brain className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">Assessment</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        Complete your psychological assessment
                      </p>
                      <button
                        onClick={() => window.open('/assessment', '_blank')}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors"
                      >
                        Start Assessment
                      </button>
                    </div>
                  )}

                  {(spiritualSummary?.total_insights || 0) < 2 && (
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-100 dark:border-gray-700">
                      <Star className="h-8 w-8 text-indigo-600 mx-auto mb-2" />
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">Spiritual Analysis</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        Complete spiritual insights ({spiritualSummary?.total_insights || 0}/4)
                      </p>
                      <button
                        onClick={() => window.open('/spiritual-data', '_blank')}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors"
                      >
                        Add Analysis
                      </button>
                    </div>
                  )}
                </div>

                <div className="text-xs text-gray-500 space-y-1">
                  <p>✨ More data = More accurate predictions</p>
                  <p>🔮 Predictions become available with basic profile completion</p>
                </div>
              </div>
            ) : (
              <div className="text-gray-500">
                <Crystal className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No predictions available for the selected criteria.</p>
                <button
                  onClick={generateNewPredictions}
                  disabled={generating}
                  className="mt-2 text-purple-600 hover:text-purple-700 text-sm font-medium disabled:opacity-50"
                >
                  {generating ? 'Generating...' : 'Generate New Insights'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

// Prediction details component
const PredictionDetails: React.FC<{ prediction: PersonalPrediction }> = ({ prediction }) => {
  return (
    <div className="space-y-3">
      {/* Spiritual Influences */}
      {prediction.spiritual_influences.length > 0 && (
        <div>
          <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
            Spiritual Influences
          </h5>
          <div className="space-y-2">
            {prediction.spiritual_influences.map((influence, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="capitalize font-medium">{influence.type}:</span>
                <span className="text-gray-600 dark:text-gray-400">{influence.description}</span>
                <span className="text-xs text-purple-600">
                  ({Math.round(influence.influence_strength * 100)}% influence)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Data Sources */}
      <div>
        <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
          Based On
        </h5>
        <div className="flex flex-wrap gap-1">
          {prediction.data_sources.map((source, index) => (
            <span
              key={index}
              className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded"
            >
              {source.replace('_', ' ')}
            </span>
          ))}
        </div>
      </div>

      {/* Probability Meter */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            Likelihood
          </span>
          <span className="text-sm text-gray-600">
            {Math.round(prediction.probability * 100)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="bg-purple-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${prediction.probability * 100}%` }}
          />
        </div>
      </div>

      {/* Predicted Date */}
      {prediction.predicted_date && (
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Calendar className="h-4 w-4" />
          <span>Optimal timing: {new Date(prediction.predicted_date).toLocaleDateString()}</span>
        </div>
      )}
    </div>
  );
};

export default PersonalFutureInsightsWidget;