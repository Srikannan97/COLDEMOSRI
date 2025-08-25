import React, { useState, useEffect } from 'react';
import {
  Brain,
  Sparkles,
  TrendingUp,
  Heart,
  MessageCircle,
  Sun,
  Moon,
  CloudRain,
  Wind,
  Thermometer,
  Calendar,
  Clock,
  Zap,
  Target,
  Award,
  Bell,
  RefreshCw,
  ChevronRight,
  BarChart3,
  Users,
  Activity,
  Lightbulb
} from 'lucide-react';

interface InsightData {
  id: string;
  type: 'ai_prediction' | 'pattern_recognition' | 'weather_correlation' | 'spiritual_guidance' | 'behavioral_trend' | 'optimization_tip';
  title: string;
  content: string;
  confidence_score: number;
  impact_level: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  metadata: any;
  created_at: string;
  expires_at?: string;
  actionable: boolean;
  action_suggestions?: string[];
}

interface WeatherCorrelation {
  weather_condition: string;
  relationship_metric: string;
  correlation_strength: number;
  pattern_description: string;
  suggested_timing: string;
  icon: React.ComponentType<any>;
}

interface RealTimeInsightsProps {
  coupleId: string;
  partnerLabel: 'A' | 'B';
  progressData: any[];
  spiritualInsights?: any;
  onInsightAction?: (insight: InsightData, action: string) => void;
}

const RealTimeInsights: React.FC<RealTimeInsightsProps> = ({
  coupleId,
  partnerLabel,
  progressData,
  spiritualInsights,
  onInsightAction
}) => {
  const [insights, setInsights] = useState<InsightData[]>([]);
  const [weatherCorrelations, setWeatherCorrelations] = useState<WeatherCorrelation[]>([]);
  const [currentWeather, setCurrentWeather] = useState<any>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    generateRealTimeInsights();
    loadWeatherCorrelations();
    
    // Set up real-time updates every 30 minutes
    const interval = setInterval(() => {
      generateRealTimeInsights();
    }, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, [progressData, spiritualInsights]);

  const generateRealTimeInsights = async () => {
    setIsRefreshing(true);
    
    // Simulate AI-generated insights based on current data
    const newInsights: InsightData[] = [
      // AI Predictions
      {
        id: 'ai_pred_1',
        type: 'ai_prediction',
        title: 'Communication Peak Time Detected',
        content: 'Based on your interaction patterns, you both are most engaged in conversations between 7-9 PM. This is an optimal time for important discussions.',
        confidence_score: 87,
        impact_level: 'medium',
        category: 'communication',
        metadata: { optimal_time: '19:00-21:00', engagement_score: 87 },
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        actionable: true,
        action_suggestions: ['Schedule important talks for evenings', 'Set daily 7 PM check-in reminder']
      },
      
      // Pattern Recognition
      {
        id: 'pattern_1',
        type: 'pattern_recognition',
        title: 'Weekly Relationship Rhythm Identified',
        content: 'Your relationship shows a consistent pattern: highest intimacy scores on weekends, peak communication on Wednesday evenings, and most growth-oriented activities on Sunday mornings.',
        confidence_score: 92,
        impact_level: 'high',
        category: 'patterns',
        metadata: { 
          weekend_intimacy: 94, 
          wednesday_communication: 89,
          sunday_growth: 86 
        },
        created_at: new Date().toISOString(),
        actionable: true,
        action_suggestions: ['Plan important conversations for Wednesday', 'Schedule relationship activities for weekends', 'Use Sunday mornings for goal setting']
      },

      // Weather Correlation
      {
        id: 'weather_1',
        type: 'weather_correlation',
        title: 'Rainy Day Connection Boost',
        content: 'Your intimacy scores increase by an average of 15% on rainy days. Today\'s weather forecast suggests perfect conditions for deeper connection.',
        confidence_score: 78,
        impact_level: 'medium',
        category: 'environmental',
        metadata: { 
          correlation: 0.15, 
          weather_today: 'rain_expected',
          suggested_activities: ['indoor_bonding', 'deep_conversations', 'physical_intimacy']
        },
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
        actionable: true,
        action_suggestions: ['Plan cozy indoor evening', 'Practice gratitude together', 'Share deeper feelings']
      },

      // Spiritual Guidance
      {
        id: 'spiritual_1',
        type: 'spiritual_guidance',
        title: 'Mercury Retrograde Communication Alert',
        content: 'Mercury retrograde period suggests extra patience in communication. Your numerology paths indicate this is a time for listening rather than major decisions.',
        confidence_score: 65,
        impact_level: 'medium',
        category: 'spiritual',
        metadata: { 
          mercury_retrograde: true,
          numerology_guidance: 'patience_period',
          recommended_focus: 'active_listening'
        },
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        actionable: true,
        action_suggestions: ['Practice extra patience', 'Focus on listening skills', 'Avoid major relationship decisions']
      },

      // Behavioral Trend
      {
        id: 'trend_1',
        type: 'behavioral_trend',
        title: 'Positive Momentum Building',
        content: 'Your relationship health scores have improved by 23% over the past two weeks, with communication showing the strongest growth. Keep up the current practices!',
        confidence_score: 95,
        impact_level: 'high',
        category: 'progress',
        metadata: { 
          improvement_rate: 23,
          strongest_domain: 'communication',
          trend_duration: 14
        },
        created_at: new Date().toISOString(),
        actionable: true,
        action_suggestions: ['Continue current communication practices', 'Celebrate progress together', 'Set next milestone goal']
      },

      // Optimization Tip
      {
        id: 'opt_1',
        type: 'optimization_tip',
        title: 'Task Completion Strategy',
        content: 'You complete 40% more relationship tasks when you work on them together rather than separately. Consider scheduling joint task sessions.',
        confidence_score: 81,
        impact_level: 'high',
        category: 'efficiency',
        metadata: { 
          joint_completion_rate: 1.4,
          individual_completion_rate: 1.0,
          recommendation: 'joint_sessions'
        },
        created_at: new Date().toISOString(),
        actionable: true,
        action_suggestions: ['Schedule weekly task sessions together', 'Create shared accountability', 'Celebrate joint completions']
      }
    ];

    // Filter insights based on relevance and recency
    const relevantInsights = newInsights.filter(insight => {
      if (insight.expires_at && new Date(insight.expires_at) < new Date()) {
        return false;
      }
      return true;
    });

    setInsights(relevantInsights);
    setLastUpdated(new Date());
    setIsRefreshing(false);
  };

  const loadWeatherCorrelations = () => {
    const correlations: WeatherCorrelation[] = [
      {
        weather_condition: 'rain',
        relationship_metric: 'intimacy',
        correlation_strength: 0.78,
        pattern_description: 'Rainy weather increases intimacy scores by 15% on average',
        suggested_timing: 'Plan cozy indoor activities during rainy days',
        icon: CloudRain
      },
      {
        weather_condition: 'sunny',
        relationship_metric: 'communication',
        correlation_strength: 0.65,
        pattern_description: 'Sunny days correlate with more positive communication',
        suggested_timing: 'Schedule important conversations on sunny mornings',
        icon: Sun
      },
      {
        weather_condition: 'evening',
        relationship_metric: 'quality_time',
        correlation_strength: 0.82,
        pattern_description: 'Evening hours show highest quality time engagement',
        suggested_timing: 'Plan meaningful activities after 6 PM',
        icon: Moon
      },
      {
        weather_condition: 'cool',
        relationship_metric: 'physical_affection',
        correlation_strength: 0.71,
        pattern_description: 'Cooler temperatures increase physical closeness',
        suggested_timing: 'Use cool evenings for physical bonding',
        icon: Wind
      }
    ];

    setWeatherCorrelations(correlations);
  };

  const getInsightIcon = (type: InsightData['type']) => {
    switch (type) {
      case 'ai_prediction': return Brain;
      case 'pattern_recognition': return BarChart3;
      case 'weather_correlation': return CloudRain;
      case 'spiritual_guidance': return Sparkles;
      case 'behavioral_trend': return TrendingUp;
      case 'optimization_tip': return Lightbulb;
      default: return Brain;
    }
  };

  const getImpactColor = (level: InsightData['impact_level']) => {
    switch (level) {
      case 'critical': return 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-900 dark:text-red-100';
      case 'high': return 'border-orange-500 bg-orange-50 dark:bg-orange-900/20 text-orange-900 dark:text-orange-100';
      case 'medium': return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-900 dark:text-yellow-100';
      case 'low': return 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-900 dark:text-blue-100';
    }
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-300';
    if (score >= 70) return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-300';
    return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-300';
  };

  const handleRefresh = () => {
    generateRealTimeInsights();
  };

  const filteredInsights = selectedCategory === 'all' 
    ? insights 
    : insights.filter(insight => insight.category === selectedCategory);

  const categories = ['all', ...new Set(insights.map(i => i.category))];

  return (
    <div className="space-y-6">
      {/* Header with real-time indicator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Brain className="h-6 w-6 text-purple-600" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Real-Time AI Insights</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1).replace('_', ' ')}
              </option>
            ))}
          </select>
          
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-3 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Active Insights Feed */}
      <div className="space-y-4">
        {filteredInsights.map((insight) => {
          const IconComponent = getInsightIcon(insight.type);
          
          return (
            <div
              key={insight.id}
              className={`p-6 rounded-2xl border-l-4 shadow-sm ${getImpactColor(insight.impact_level)}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <IconComponent className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {insight.title}
                      </h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(insight.confidence_score)}`}>
                        {insight.confidence_score}% confident
                      </span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      {insight.content}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    insight.impact_level === 'critical' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300' :
                    insight.impact_level === 'high' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-300' :
                    insight.impact_level === 'medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300' :
                    'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                  }`}>
                    {insight.impact_level} impact
                  </span>
                  {insight.expires_at && (
                    <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                      <Clock className="h-3 w-3" />
                      <span>
                        Expires {new Date(insight.expires_at).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Suggestions */}
              {insight.actionable && insight.action_suggestions && (
                <div className="mt-4 p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                    <Target className="h-4 w-4 text-green-600" />
                    Suggested Actions
                  </h4>
                  <div className="space-y-2">
                    {insight.action_suggestions.map((action, index) => (
                      <button
                        key={index}
                        onClick={() => onInsightAction?.(insight, action)}
                        className="flex items-center justify-between w-full p-3 text-left bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 rounded-lg border border-gray-200 dark:border-gray-600 transition-colors group"
                      >
                        <span className="text-sm text-gray-700 dark:text-gray-300">{action}</span>
                        <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Metadata badges */}
              <div className="flex items-center gap-2 mt-4">
                <span className="text-xs px-2 py-1 bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-full">
                  {insight.type.replace('_', ' ')}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Generated {new Date(insight.created_at).toLocaleString()}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Weather & Environmental Correlations */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-2xl p-6 border border-blue-200 dark:border-blue-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Thermometer className="h-5 w-5 text-blue-600" />
          Environmental Pattern Analysis
        </h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          {weatherCorrelations.map((correlation, index) => (
            <div key={index} className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/20">
                  <correlation.icon className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white capitalize">
                    {correlation.weather_condition} → {correlation.relationship_metric}
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      correlation.correlation_strength > 0.8 ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300' :
                      correlation.correlation_strength > 0.6 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300' :
                      'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                    }`}>
                      {Math.round(correlation.correlation_strength * 100)}% correlation
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                {correlation.pattern_description}
              </p>
              <p className="text-xs text-blue-700 dark:text-blue-300 font-medium">
                💡 {correlation.suggested_timing}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Insights Summary Stats */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Activity className="h-5 w-5 text-green-600" />
          Insights Performance
        </h3>
        
        <div className="grid md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600 mb-1">
              {insights.length}
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">Active Insights</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">Currently available</p>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {Math.round(insights.reduce((sum, i) => sum + i.confidence_score, 0) / insights.length)}%
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">Avg Confidence</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">AI prediction accuracy</p>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600 mb-1">
              {insights.filter(i => i.actionable).length}
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">Actionable</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">With specific actions</p>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600 mb-1">
              {insights.filter(i => i.impact_level === 'high' || i.impact_level === 'critical').length}
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">High Impact</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">Priority insights</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealTimeInsights;