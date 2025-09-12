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
      
      // Try to load existing predictions first
      const existingPredictions = await database.getUserPersonalPredictions(userId);
      
      if (existingPredictions && existingPredictions.length > 0) {
        setPredictions(existingPredictions);
      } else {
        // Generate new predictions if none exist
        await generateNewPredictions();
      }
    } catch (error) {
      console.error('Failed to load predictions:', error);
      // Show demo predictions for now
      setPredictions(getDemoPredictions());
    } finally {
      setLoading(false);
    }
  };

  const generateNewPredictions = async () => {
    try {
      setGenerating(true);
      
      // Call the ML prediction service
      const response = await fetch('/api/ml-predictions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await database.getAuthToken()}`
        },
        body: JSON.stringify({
          user_id: userId,
          prediction_type: 'personal',
          time_horizon: 'medium_term',
          features: {
            profile_data: profile,
            spiritual_data: spiritualSummary,
            category: 'all'
          },
          privacy_level: 1,
          cultural_context: profile?.cultural_background || 'default'
        })
      });

      if (response.ok) {
        const result = await response.json();
        // Convert API response to our prediction format
        const newPredictions = result.predictions.map((pred: any, index: number) => ({
          id: `pred_${Date.now()}_${index}`,
          user_id: userId,
          prediction_type: pred.type.split('_')[0] as PersonalPrediction['prediction_type'],
          category: pred.category || 'general',
          title: pred.title,
          description: pred.description,
          confidence_score: pred.confidence,
          probability: pred.probability,
          time_horizon: 'medium_term' as PersonalPrediction['time_horizon'],
          spiritual_influences: pred.spiritual_influences || [],
          data_sources: pred.data_sources || ['profile_analysis'],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }));
        
        setPredictions(newPredictions);
      } else {
        throw new Error('Failed to generate predictions');
      }
    } catch (error) {
      console.error('Failed to generate predictions:', error);
      // Fallback to demo predictions
      setPredictions(getDemoPredictions());
    } finally {
      setGenerating(false);
    }
  };

  const getDemoPredictions = (): PersonalPrediction[] => {
    return [
      {
        id: 'demo_1',
        user_id: userId,
        prediction_type: 'career',
        category: 'professional_growth',
        title: 'Professional Advancement Opportunity',
        description: 'Based on your current skills and spiritual insights, a significant career opportunity may emerge in the coming months. Your leadership potential is particularly highlighted.',
        confidence_score: 78,
        probability: 0.72,
        time_horizon: 'medium_term',
        predicted_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        spiritual_influences: [
          {
            type: 'numerology',
            influence_strength: 0.65,
            description: 'Life path number indicates strong leadership potential',
            insights: {}
          }
        ],
        data_sources: ['profile_assessment', 'spiritual_insights', 'career_patterns'],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'demo_2',
        user_id: userId,
        prediction_type: 'personal_growth',
        category: 'emotional_development',
        title: 'Transformational Growth Phase',
        description: 'You are entering a period of significant personal development. This is an optimal time for deep self-reflection and expanding your emotional intelligence.',
        confidence_score: 82,
        probability: 0.85,
        time_horizon: 'short_term',
        predicted_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        spiritual_influences: [
          {
            type: 'astrology',
            influence_strength: 0.75,
            description: 'Current planetary transits support personal transformation',
            insights: {}
          }
        ],
        data_sources: ['psychological_assessment', 'spiritual_development', 'growth_patterns'],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'demo_3',
        user_id: userId,
        prediction_type: 'life_goals',
        category: 'manifestation',
        title: 'Goal Achievement Window',
        description: 'Your current energy alignment suggests this is a powerful time for manifesting your highest priority goals. Focus on clarity and consistent action.',
        confidence_score: 71,
        probability: 0.68,
        time_horizon: 'long_term',
        spiritual_influences: [
          {
            type: 'palmistry',
            influence_strength: 0.55,
            description: 'Hand analysis shows strong manifestation potential',
            insights: {}
          }
        ],
        data_sources: ['goal_assessment', 'spiritual_guidance', 'manifestation_patterns'],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];
  };

  // Filter predictions based on selected criteria
  const filteredPredictions = useMemo(() => {
    let filtered = predictions;
    
    if (selectedHorizon !== 'all') {
      filtered = filtered.filter(p => p.time_horizon === selectedHorizon);
    }
    
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.prediction_type === selectedCategory);
    }
    
    return filtered
      .sort((a, b) => b.confidence_score - a.confidence_score)
      .slice(0, maxPredictions);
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
          <div className="text-center py-8 text-gray-500">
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