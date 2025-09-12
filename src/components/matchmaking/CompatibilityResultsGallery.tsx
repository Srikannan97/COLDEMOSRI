import React, { useState, useEffect } from 'react';
import {
  Image as Gallery,
  Filter,
  Search,
  Heart,
  Star,
  Users,
  Eye,
  EyeOff,
  Shield,
  Sliders,
  SortAsc,
  SortDesc,
  MapPin,
  Calendar,
  Sparkles,
  TrendingUp,
  MessageCircle,
  Lock,
  Unlock,
  RefreshCw,
  Loader,
  AlertCircle,
  Info,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Clock,
  Award,
  Target,
  BookOpen,
  Zap
} from 'lucide-react';
import * as database from '../../lib/database';
import SinglesMatchmakingHub from './SinglesMatchmakingHub';

interface CompatibilityResultsGalleryProps {
  userId?: string;
  preferences?: any | null;
  privacySettings?: any | null;
}

interface AnonymousCompatibilityResult {
  id: string;
  anonymous_id: string;
  overall_compatibility: number;
  psychological_compatibility: number;
  spiritual_compatibility: number;
  lifestyle_compatibility: number;
  values_compatibility: number;
  
  // Key compatibility insights (anonymized)
  shared_strengths: string[];
  complementary_areas: string[];
  growth_opportunities: string[];
  compatibility_highlights: string[];
  
  // Spiritual insights breakdown
  spiritual_insights: {
    palmistry_compatibility: number;
    astrology_compatibility: number;
    numerology_compatibility: number;
    handwriting_compatibility: number;
  };
  
  // Anonymous demographic data
  demographic_summary: {
    age_range: string; // e.g., "25-30 & 28-33"
    location_region: string; // e.g., "San Francisco Bay Area"
    relationship_duration: string; // e.g., "2-3 years"
  };
  
  // Therapy plan insights (anonymized)
  recommended_focus_areas: string[];
  coaching_plan_summary: string;
  estimated_progress_timeline: string;
  
  // Connection opportunity
  connection_available: boolean;
  privacy_level: 'anonymous' | 'limited_sharing' | 'open_connection';
  
  // Metadata
  assessment_completed_date: string;
  analysis_confidence_score: number;
  total_assessment_questions: number;
  spiritual_modalities_count: number;
}

interface FilterOptions {
  minCompatibility: number;
  maxCompatibility: number;
  spiritualAnalysisRequired: boolean;
  connectionAvailable: boolean;
  ageRange: 'all' | '18-25' | '26-35' | '36-45' | '46+';
  dateRange: 'all' | 'week' | 'month' | 'quarter' | 'year';
  sortBy: 'compatibility' | 'spiritual' | 'recent' | 'confidence';
  sortOrder: 'asc' | 'desc';
}

const CompatibilityResultsGallery: React.FC<CompatibilityResultsGalleryProps> = ({
  userId,
  preferences,
  privacySettings
}) => {
  const [results, setResults] = useState<AnonymousCompatibilityResult[]>([]);
  const [filteredResults, setFilteredResults] = useState<AnonymousCompatibilityResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedResult, setSelectedResult] = useState<AnonymousCompatibilityResult | null>(null);
  const [activeView, setActiveView] = useState<'couples' | 'singles'>('couples');

  const [filters, setFilters] = useState<FilterOptions>({
    minCompatibility: 60,
    maxCompatibility: 100,
    spiritualAnalysisRequired: false,
    connectionAvailable: false,
    ageRange: 'all',
    dateRange: 'all',
    sortBy: 'compatibility',
    sortOrder: 'desc'
  });

  useEffect(() => {
    loadAnonymousCompatibilityResults();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [results, filters, searchTerm]);

  const loadAnonymousCompatibilityResults = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // TODO: Replace with actual database call
      // const results = await database.getAnonymousCompatibilityResults();
      
      // Mock data for anonymous couple compatibility results
      const mockResults: AnonymousCompatibilityResult[] = [
        {
          id: '1',
          anonymous_id: 'Match #1247',
          overall_compatibility: 92,
          psychological_compatibility: 89,
          spiritual_compatibility: 96,
          lifestyle_compatibility: 87,
          values_compatibility: 91,
          shared_strengths: ['Deep Communication', 'Emotional Intelligence', 'Spiritual Growth', 'Conflict Resolution'],
          complementary_areas: ['Introversion/Extraversion Balance', 'Analytical/Intuitive Thinking', 'Structure/Flexibility'],
          growth_opportunities: ['Financial Planning Alignment', 'Social Energy Management'],
          compatibility_highlights: [
            'Exceptional spiritual connection and shared practices',
            'Strong emotional attunement and empathy',
            'Complementary communication styles that enhance understanding',
            'Aligned long-term relationship goals'
          ],
          spiritual_insights: {
            palmistry_compatibility: 94,
            astrology_compatibility: 97,
            numerology_compatibility: 98,
            handwriting_compatibility: 91
          },
          demographic_summary: {
            age_range: '28-32 & 26-30',
            location_region: 'San Francisco Bay Area',
            relationship_duration: '1.5-2 years'
          },
          recommended_focus_areas: ['Deepening Intimacy', 'Future Planning', 'Spiritual Practices Integration'],
          coaching_plan_summary: 'Focus on leveraging spiritual connection for deeper intimacy and aligned life planning',
          estimated_progress_timeline: '3-6 months for significant improvements',
          connection_available: true,
          privacy_level: 'open_connection',
          assessment_completed_date: new Date().toISOString(),
          analysis_confidence_score: 94,
          total_assessment_questions: 76,
          spiritual_modalities_count: 4
        },
        {
          id: '2',
          anonymous_id: 'Match #1832',
          overall_compatibility: 78,
          psychological_compatibility: 82,
          spiritual_compatibility: 71,
          lifestyle_compatibility: 84,
          values_compatibility: 76,
          shared_strengths: ['Adventure & Travel', 'Physical Fitness', 'Career Ambition', 'Social Connections'],
          complementary_areas: ['Detail-Oriented/Big Picture', 'Planned/Spontaneous', 'Reserved/Outgoing'],
          growth_opportunities: ['Spiritual Connection Building', 'Emotional Vulnerability', 'Conflict Resolution'],
          compatibility_highlights: [
            'Strong lifestyle compatibility with shared active interests',
            'Complementary professional skills and ambitions',
            'Similar social energy and friend group integration',
            'Aligned financial goals and spending habits'
          ],
          spiritual_insights: {
            palmistry_compatibility: 68,
            astrology_compatibility: 75,
            numerology_compatibility: 72,
            handwriting_compatibility: 69
          },
          demographic_summary: {
            age_range: '31-35 & 29-33',
            location_region: 'Austin Metro Area',
            relationship_duration: '6 months - 1 year'
          },
          recommended_focus_areas: ['Spiritual Exploration Together', 'Emotional Intimacy', 'Communication Deepening'],
          coaching_plan_summary: 'Build on lifestyle compatibility to develop deeper emotional and spiritual connection',
          estimated_progress_timeline: '4-8 months for meaningful growth',
          connection_available: true,
          privacy_level: 'limited_sharing',
          assessment_completed_date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          analysis_confidence_score: 87,
          total_assessment_questions: 76,
          spiritual_modalities_count: 3
        },
        {
          id: '3',
          anonymous_id: 'Match #2094',
          overall_compatibility: 85,
          psychological_compatibility: 91,
          spiritual_compatibility: 83,
          lifestyle_compatibility: 79,
          values_compatibility: 88,
          shared_strengths: ['Intellectual Connection', 'Personal Growth', 'Family Values', 'Community Service'],
          complementary_areas: ['Creative/Logical Processing', 'High Energy/Calm Presence', 'Risk-Taking/Security-Focused'],
          growth_opportunities: ['Lifestyle Synchronization', 'Leisure Activity Alignment', 'Work-Life Balance'],
          compatibility_highlights: [
            'Exceptional psychological compatibility with deep understanding',
            'Strong shared values around family and community',
            'Complementary intellectual and creative strengths',
            'High potential for long-term stability and growth'
          ],
          spiritual_insights: {
            palmistry_compatibility: 87,
            astrology_compatibility: 80,
            numerology_compatibility: 85,
            handwriting_compatibility: 79
          },
          demographic_summary: {
            age_range: '34-38 & 32-36',
            location_region: 'Seattle Metropolitan',
            relationship_duration: '3-4 years'
          },
          recommended_focus_areas: ['Lifestyle Integration', 'Recreational Planning', 'Stress Management'],
          coaching_plan_summary: 'Optimize lifestyle coordination while maintaining individual strengths and interests',
          estimated_progress_timeline: '2-4 months for lifestyle improvements',
          connection_available: false,
          privacy_level: 'anonymous',
          assessment_completed_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          analysis_confidence_score: 91,
          total_assessment_questions: 76,
          spiritual_modalities_count: 4
        }
      ];

      setResults(mockResults);

    } catch (error: any) {
      console.error('Error loading anonymous compatibility results:', error);
      setError('Failed to load compatibility results. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...results];

    // Compatibility range filter
    filtered = filtered.filter(result => 
      result.overall_compatibility >= filters.minCompatibility && 
      result.overall_compatibility <= filters.maxCompatibility
    );

    // Spiritual analysis filter
    if (filters.spiritualAnalysisRequired) {
      filtered = filtered.filter(result => result.spiritual_modalities_count >= 3);
    }

    // Connection availability filter
    if (filters.connectionAvailable) {
      filtered = filtered.filter(result => result.connection_available);
    }

    // Age range filter
    if (filters.ageRange !== 'all') {
      filtered = filtered.filter(result => {
        const ageRange = result.demographic_summary.age_range.toLowerCase();
        switch (filters.ageRange) {
          case '18-25':
            return ageRange.includes('18') || ageRange.includes('19') || ageRange.includes('2');
          case '26-35':
            return ageRange.includes('2') || ageRange.includes('3');
          case '36-45':
            return ageRange.includes('3') || ageRange.includes('4');
          case '46+':
            return ageRange.includes('4') || ageRange.includes('5') || ageRange.includes('6');
          default:
            return true;
        }
      });
    }

    // Date range filter
    if (filters.dateRange !== 'all') {
      const now = Date.now();
      const dateThresholds = {
        'week': 7 * 24 * 60 * 60 * 1000,
        'month': 30 * 24 * 60 * 60 * 1000,
        'quarter': 90 * 24 * 60 * 60 * 1000,
        'year': 365 * 24 * 60 * 60 * 1000
      };
      
      const threshold = dateThresholds[filters.dateRange];
      if (threshold) {
        filtered = filtered.filter(result => 
          now - new Date(result.assessment_completed_date).getTime() <= threshold
        );
      }
    }

    // Search term filter
    if (searchTerm) {
      filtered = filtered.filter(result =>
        result.shared_strengths.some(strength => 
          strength.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        result.recommended_focus_areas.some(area => 
          area.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        result.compatibility_highlights.some(highlight => 
          highlight.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        result.demographic_summary.location_region.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (filters.sortBy) {
        case 'compatibility':
          aValue = a.overall_compatibility;
          bValue = b.overall_compatibility;
          break;
        case 'spiritual':
          aValue = a.spiritual_compatibility;
          bValue = b.spiritual_compatibility;
          break;
        case 'recent':
          aValue = new Date(a.assessment_completed_date).getTime();
          bValue = new Date(b.assessment_completed_date).getTime();
          break;
        case 'confidence':
          aValue = a.analysis_confidence_score;
          bValue = b.analysis_confidence_score;
          break;
        default:
          aValue = a.overall_compatibility;
          bValue = b.overall_compatibility;
      }

      if (filters.sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredResults(filtered);
  };

  const getCompatibilityColor = (score: number) => {
    if (score >= 90) return 'text-green-700 bg-green-100 border-green-200';
    if (score >= 80) return 'text-blue-700 bg-blue-100 border-blue-200';
    if (score >= 70) return 'text-yellow-700 bg-yellow-100 border-yellow-200';
    if (score >= 60) return 'text-orange-700 bg-orange-100 border-orange-200';
    return 'text-red-700 bg-red-100 border-red-200';
  };

  const getCompatibilityLabel = (score: number) => {
    if (score >= 90) return 'Exceptional';
    if (score >= 80) return 'Strong';
    if (score >= 70) return 'Good';
    if (score >= 60) return 'Moderate';
    return 'Developing';
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    if (diffInHours < 720) return `${Math.floor(diffInHours / 168)}w ago`;
    return `${Math.floor(diffInHours / 720)}mo ago`;
  };

  const renderResultCard = (result: AnonymousCompatibilityResult) => (
    <div 
      key={result.id} 
      className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-600 hover:shadow-lg transition-all duration-300 cursor-pointer group"
      onClick={() => setSelectedResult(result)}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white">{result.anonymous_id}</h3>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <MapPin className="h-3 w-3" />
              {result.demographic_summary.location_region}
              <span>•</span>
              <Clock className="h-3 w-3" />
              {formatTimeAgo(result.assessment_completed_date)}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className={`px-3 py-1 rounded-full text-sm font-bold border ${getCompatibilityColor(result.overall_compatibility)}`}>
            {result.overall_compatibility}%
          </div>
          <p className="text-xs text-gray-500 mt-1">{getCompatibilityLabel(result.overall_compatibility)}</p>
        </div>
      </div>

      {/* Demographic Summary */}
      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 mb-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-gray-600 dark:text-gray-400">Ages:</span>
            <span className="ml-2 font-medium text-gray-900 dark:text-white">
              {result.demographic_summary.age_range}
            </span>
          </div>
          <div>
            <span className="text-gray-600 dark:text-gray-400">Together:</span>
            <span className="ml-2 font-medium text-gray-900 dark:text-white">
              {result.demographic_summary.relationship_duration}
            </span>
          </div>
        </div>
      </div>

      {/* Compatibility Breakdown */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        {[
          { label: 'Psychology', score: result.psychological_compatibility, color: 'purple', icon: '🧠' },
          { label: 'Spiritual', score: result.spiritual_compatibility, color: 'indigo', icon: '✨' },
          { label: 'Lifestyle', score: result.lifestyle_compatibility, color: 'green', icon: '🏃' },
          { label: 'Values', score: result.values_compatibility, color: 'blue', icon: '💎' }
        ].map(({ label, score, color, icon }) => (
          <div key={label} className="text-center">
            <div className="text-lg mb-1">{icon}</div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-1">
              <div 
                className={`bg-${color}-500 h-2 rounded-full transition-all duration-500`}
                style={{ width: `${score}%` }}
              />
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">{label}</p>
            <p className="text-xs font-bold text-gray-900 dark:text-white">{score}%</p>
          </div>
        ))}
      </div>

      {/* Key Strengths */}
      <div className="mb-4">
        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
          <Award className="h-4 w-4 text-yellow-500" />
          Key Strengths
        </p>
        <div className="flex flex-wrap gap-1">
          {result.shared_strengths.slice(0, 3).map((strength, index) => (
            <span key={index} className="px-2 py-1 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 text-xs rounded-full">
              {strength}
            </span>
          ))}
          {result.shared_strengths.length > 3 && (
            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-full">
              +{result.shared_strengths.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* Analysis Quality Indicators */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3 text-xs text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <BookOpen className="h-3 w-3" />
            <span>{result.total_assessment_questions} questions</span>
          </div>
          <div className="flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            <span>{result.spiritual_modalities_count} spiritual analyses</span>
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs">
          <Target className="h-3 w-3 text-blue-500" />
          <span className="font-medium text-blue-600">{result.analysis_confidence_score}% confident</span>
        </div>
      </div>

      {/* Connection Status & Privacy */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          {result.privacy_level === 'anonymous' && (
            <>
              <Shield className="h-4 w-4 text-gray-500" />
              <span className="text-xs text-gray-500">Anonymous Only</span>
            </>
          )}
          {result.privacy_level === 'limited_sharing' && (
            <>
              <Eye className="h-4 w-4 text-blue-500" />
              <span className="text-xs text-blue-600">Limited Sharing</span>
            </>
          )}
          {result.privacy_level === 'open_connection' && (
            <>
              <Users className="h-4 w-4 text-green-500" />
              <span className="text-xs text-green-600">Open to Connect</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          {result.connection_available && (
            <div className="flex items-center gap-1 text-xs text-purple-600 font-medium">
              <MessageCircle className="h-3 w-3" />
              <span>Connection Available</span>
            </div>
          )}
          <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-purple-500 transition-colors" />
        </div>
      </div>
    </div>
  );

  const renderDetailModal = () => {
    if (!selectedResult) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* Modal Header */}
          <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white">
                  <Users className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {selectedResult.anonymous_id}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    {selectedResult.demographic_summary.age_range} • {selectedResult.demographic_summary.location_region}
                  </p>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold border mt-2 ${getCompatibilityColor(selectedResult.overall_compatibility)}`}>
                    <Heart className="h-4 w-4 mr-1" />
                    {selectedResult.overall_compatibility}% Overall Compatibility
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedResult(null)}
                className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="p-6 space-y-8">
            {/* Comprehensive Compatibility Analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-purple-600" />
                    Compatibility Breakdown
                  </h3>
                  <div className="space-y-4">
                    {[
                      { label: 'Psychological Compatibility', score: selectedResult.psychological_compatibility, color: 'purple', icon: '🧠' },
                      { label: 'Spiritual Compatibility', score: selectedResult.spiritual_compatibility, color: 'indigo', icon: '✨' },
                      { label: 'Lifestyle Compatibility', score: selectedResult.lifestyle_compatibility, color: 'green', icon: '🏃' },
                      { label: 'Values Compatibility', score: selectedResult.values_compatibility, color: 'blue', icon: '💎' }
                    ].map(({ label, score, color, icon }) => (
                      <div key={label} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <span className="text-lg">{icon}</span>
                          <span className="font-medium text-gray-900 dark:text-white">{label}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                            <div 
                              className={`bg-${color}-500 h-3 rounded-full transition-all duration-500`}
                              style={{ width: `${score}%` }}
                            />
                          </div>
                          <span className="font-bold text-lg w-12 text-right text-gray-900 dark:text-white">
                            {score}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-indigo-600" />
                    Spiritual Insights Analysis
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(selectedResult.spiritual_insights).map(([key, score]) => (
                      <div key={key} className="bg-indigo-50 dark:bg-indigo-900/20 p-3 rounded-lg text-center">
                        <div className="text-sm font-medium text-indigo-900 dark:text-indigo-300 capitalize mb-1">
                          {key.replace('_compatibility', '').replace('_', ' ')}
                        </div>
                        <div className="text-xl font-bold text-indigo-600">{score}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Award className="h-5 w-5 text-green-600" />
                    Shared Strengths
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedResult.shared_strengths.map((strength, index) => (
                      <span key={index} className="px-3 py-2 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-full text-sm font-medium">
                        {strength}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Zap className="h-5 w-5 text-blue-600" />
                    Complementary Areas
                  </h4>
                  <div className="space-y-2">
                    {selectedResult.complementary_areas.map((area, index) => (
                      <div key={index} className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <span className="text-blue-800 dark:text-blue-200 text-sm">{area}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Target className="h-5 w-5 text-orange-600" />
                    Growth Opportunities
                  </h4>
                  <div className="space-y-2">
                    {selectedResult.growth_opportunities.map((opportunity, index) => (
                      <div key={index} className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                        <span className="text-orange-800 dark:text-orange-200 text-sm">{opportunity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Compatibility Highlights */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Star className="h-5 w-5 text-yellow-600" />
                Key Compatibility Highlights
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {selectedResult.compatibility_highlights.map((highlight, index) => (
                  <div key={index} className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                    <p className="text-purple-800 dark:text-purple-200">{highlight}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Therapy Plan Recommendations */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-xl border border-blue-200 dark:border-blue-800">
              <h3 className="text-lg font-bold text-blue-900 dark:text-blue-300 mb-4 flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Anonymous Therapy Plan Insights
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
                <div>
                  <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Recommended Focus Areas</h4>
                  <div className="space-y-1">
                    {selectedResult.recommended_focus_areas.map((area, index) => (
                      <div key={index} className="text-sm text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded">
                        {area}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Coaching Approach</h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    {selectedResult.coaching_plan_summary}
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Timeline Estimate</h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    {selectedResult.estimated_progress_timeline}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm text-blue-700 dark:text-blue-300">
                <div className="flex items-center gap-1">
                  <BookOpen className="h-4 w-4" />
                  <span>{selectedResult.total_assessment_questions} comprehensive questions analyzed</span>
                </div>
                <div className="flex items-center gap-1">
                  <Target className="h-4 w-4" />
                  <span>{selectedResult.analysis_confidence_score}% analysis confidence</span>
                </div>
              </div>
            </div>

            {/* Connection Actions */}
            <div className="bg-gray-50 dark:bg-gray-700/50 p-6 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2">Connection Opportunity</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {selectedResult.connection_available 
                      ? 'This couple is open to anonymous connections based on compatibility.'
                      : 'This couple prefers to keep their results completely private.'
                    }
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 mb-2">
                    {selectedResult.privacy_level === 'anonymous' && (
                      <>
                        <Shield className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">Anonymous Only</span>
                      </>
                    )}
                    {selectedResult.privacy_level === 'limited_sharing' && (
                      <>
                        <Eye className="h-4 w-4 text-blue-500" />
                        <span className="text-sm text-blue-600">Limited Sharing</span>
                      </>
                    )}
                    {selectedResult.privacy_level === 'open_connection' && (
                      <>
                        <Users className="h-4 w-4 text-green-500" />
                        <span className="text-sm text-green-600">Open to Connect</span>
                      </>
                    )}
                  </div>
                  {selectedResult.connection_available && (
                    <button className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
                      <MessageCircle className="h-4 w-4" />
                      Request Anonymous Connection
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <Loader className="h-12 w-12 animate-spin text-purple-600 mx-auto mb-6" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Loading Compatibility Gallery</h3>
          <p className="text-gray-600 dark:text-gray-400">Gathering anonymous compatibility results...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl p-12 border border-gray-100 dark:border-gray-700 text-center">
        <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-6" />
        <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-4">Unable to Load Gallery</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-8">{error}</p>
        <button
          onClick={loadAnonymousCompatibilityResults}
          className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Gallery Header with Tabs */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl p-8 border border-purple-200 dark:border-purple-800">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
              <Gallery className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {activeView === 'couples' ? 'Anonymous Compatibility Gallery' : 'Singles Matchmaking'}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-lg mt-1">
                {activeView === 'couples' 
                  ? 'Explore real compatibility results from couples who completed our comprehensive analysis'
                  : 'Discover compatible singles based on deep compatibility analysis'
                }
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white dark:bg-gray-800 px-4 py-2 rounded-full">
            <Shield className="h-5 w-5 text-green-600" />
            <span className="text-sm text-green-600 font-bold">100% Anonymous</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 bg-white dark:bg-gray-800 p-1 rounded-lg border border-purple-200 dark:border-purple-700">
          <button
            onClick={() => setActiveView('couples')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-200 font-medium ${
              activeView === 'couples'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/20'
            }`}
          >
            <Users className="h-4 w-4" />
            Couple Results
          </button>
          <button
            onClick={() => setActiveView('singles')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-200 font-medium ${
              activeView === 'singles'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/20'
            }`}
          >
            <Heart className="h-4 w-4" />
            Singles Matches
            {userId && <span className="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">For You</span>}
          </button>
        </div>

        {/* Privacy Promise */}
        <div className="bg-white dark:bg-gray-800 border border-purple-200 dark:border-purple-700 rounded-xl p-6 mt-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Info className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">
                Privacy-First {activeView === 'couples' ? 'Compatibility Browsing' : 'Singles Matching'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {activeView === 'couples' 
                  ? 'Every result shown here is completely anonymous with no identifying information. These are real compatibility analyses from couples who used our pair code system to complete comprehensive psychological and spiritual assessments together. All personal data has been removed while preserving valuable compatibility insights.'
                  : 'Browse compatible singles anonymously. All profiles are anonymized to protect privacy while showing genuine compatibility insights. Only when you both express mutual interest will identity information be shared according to your privacy preferences.'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Conditional Content Based on Active View */}
      {activeView === 'singles' && userId ? (
        <SinglesMatchmakingHub 
          userId={userId}
          preferences={preferences}
          privacySettings={privacySettings}
        />
      ) : activeView === 'singles' ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-12 border border-gray-100 dark:border-gray-700 text-center">
          <Users className="h-16 w-16 text-gray-300 mx-auto mb-6" />
          <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-4">Sign In Required</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Please sign in to access personalized singles matching and view compatible profiles.
          </p>
          <button
            onClick={() => setActiveView('couples')}
            className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
          >
            View Anonymous Couple Results
          </button>
        </div>
      ) : (
        <>
          {/* Original Couples Gallery Content */}

      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by strengths, focus areas, or insights..."
              className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white text-lg"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-3 px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
          >
            <Sliders className="h-5 w-5" />
            Filters
            {showFilters ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Compatibility Range
              </label>
              <div className="space-y-3">
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={filters.minCompatibility}
                  onChange={(e) => setFilters(prev => ({ ...prev, minCompatibility: parseInt(e.target.value) }))}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>{filters.minCompatibility}% - 100%</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Age Range
              </label>
              <select
                value={filters.ageRange}
                onChange={(e) => setFilters(prev => ({ ...prev, ageRange: e.target.value as any }))}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
              >
                <option value="all">All Ages</option>
                <option value="18-25">18-25</option>
                <option value="26-35">26-35</option>
                <option value="36-45">36-45</option>
                <option value="46+">46+</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Time Period
              </label>
              <select
                value={filters.dateRange}
                onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value as any }))}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
              >
                <option value="all">All Time</option>
                <option value="week">Past Week</option>
                <option value="month">Past Month</option>
                <option value="quarter">Past Quarter</option>
                <option value="year">Past Year</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Sort By
              </label>
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value as any }))}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
              >
                <option value="compatibility">Overall Compatibility</option>
                <option value="spiritual">Spiritual Compatibility</option>
                <option value="recent">Most Recent</option>
                <option value="confidence">Analysis Confidence</option>
              </select>
            </div>

            <div className="md:col-span-2 lg:col-span-4">
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filters.spiritualAnalysisRequired}
                    onChange={(e) => setFilters(prev => ({ ...prev, spiritualAnalysisRequired: e.target.checked }))}
                    className="w-4 h-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                    Comprehensive spiritual analysis required
                  </span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filters.connectionAvailable}
                    onChange={(e) => setFilters(prev => ({ ...prev, connectionAvailable: e.target.checked }))}
                    className="w-4 h-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                    Open to anonymous connections
                  </span>
                </label>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <p className="text-gray-600 dark:text-gray-400">
            <span className="font-semibold">{filteredResults.length}</span> of {results.length} compatibility results
          </p>
          <button
            onClick={loadAnonymousCompatibilityResults}
            className="flex items-center gap-2 text-purple-600 hover:text-purple-700 font-medium transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh Gallery
          </button>
        </div>
      </div>

      {/* Results Grid */}
      {filteredResults.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {filteredResults.map(renderResultCard)}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-16 border border-gray-100 dark:border-gray-700 text-center">
          <Gallery className="h-20 w-20 text-gray-300 mx-auto mb-6" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">No Compatible Results Found</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
            No compatibility results match your current filters. Try adjusting your criteria or search terms to discover more couples' anonymous analyses.
          </p>
          <button
            onClick={() => {
              setFilters({
                minCompatibility: 60,
                maxCompatibility: 100,
                spiritualAnalysisRequired: false,
                connectionAvailable: false,
                ageRange: 'all',
                dateRange: 'all',
                sortBy: 'compatibility',
                sortOrder: 'desc'
              });
              setSearchTerm('');
            }}
            className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      )}

          {/* Detail Modal */}
          {renderDetailModal()}
        </>
      )}
    </div>
  );
};

export default CompatibilityResultsGallery;