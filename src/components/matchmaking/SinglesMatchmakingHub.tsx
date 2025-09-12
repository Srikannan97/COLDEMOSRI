import React, { useState, useEffect } from 'react';
import {
  Heart,
  User,
  Search,
  Filter,
  Star,
  Shield,
  Eye,
  EyeOff,
  Users,
  MapPin,
  Calendar,
  Sparkles,
  Target,
  MessageCircle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Sliders,
  RefreshCw,
  Loader,
  AlertCircle,
  Info,
  Award,
  Zap,
  Clock,
  CheckCircle,
  BookOpen
} from 'lucide-react';
import * as database from '../../lib/database';
import type { 
  IndividualUserProfile,
  IndividualMatchmakingPreferences,
  IndividualPrivacySettings
} from '../../types/database';

interface SinglesMatchmakingHubProps {
  userId: string;
  preferences?: IndividualMatchmakingPreferences | null;
  privacySettings?: IndividualPrivacySettings | null;
}

interface AnonymousSingleProfile {
  id: string;
  anonymous_id: string;
  age_range: string;
  location_region: string;
  last_active: string;
  
  // Compatibility scores
  overall_compatibility: number;
  psychological_compatibility: number;
  spiritual_compatibility: number;
  lifestyle_compatibility: number;
  values_compatibility: number;
  
  // Profile highlights (anonymized)
  personality_highlights: string[];
  values_summary: string[];
  interest_categories: string[];
  relationship_goals: string[];
  
  // Spiritual insights (if shared)
  spiritual_insights?: {
    palmistry_insight: number;
    astrology_insight: number;
    numerology_insight: number;
    handwriting_insight: number;
  };
  
  // Availability and preferences
  looking_for: string;
  relationship_readiness: number;
  communication_style: string;
  date_preferences: string[];
  
  // Connection info
  connection_available: boolean;
  privacy_level: 'anonymous' | 'limited_info' | 'open_profile';
  shared_interests_count: number;
  mutual_goals_count: number;
  
  // Quality indicators
  profile_completeness: number;
  verification_status: string;
  response_rate: number;
  average_response_time: string;
}

interface FilterOptions {
  minAge: number;
  maxAge: number;
  maxDistance: number;
  minCompatibility: number;
  relationshipGoal: 'all' | 'casual' | 'serious' | 'marriage';
  hasPhotos: boolean;
  isActive: 'all' | 'today' | 'week' | 'month';
  spiritualImportance: 'all' | 'important' | 'very_important';
  sortBy: 'compatibility' | 'activity' | 'distance' | 'profile_quality';
  sortOrder: 'asc' | 'desc';
}

const SinglesMatchmakingHub: React.FC<SinglesMatchmakingHubProps> = ({
  userId,
  preferences,
  privacySettings
}) => {
  const [profiles, setProfiles] = useState<AnonymousSingleProfile[]>([]);
  const [filteredProfiles, setFilteredProfiles] = useState<AnonymousSingleProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<AnonymousSingleProfile | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [filters, setFilters] = useState<FilterOptions>({
    minAge: 22,
    maxAge: 45,
    maxDistance: 50,
    minCompatibility: 70,
    relationshipGoal: 'all',
    hasPhotos: false,
    isActive: 'all',
    spiritualImportance: 'all',
    sortBy: 'compatibility',
    sortOrder: 'desc'
  });

  useEffect(() => {
    loadSinglesProfiles();
  }, [userId]);

  useEffect(() => {
    applyFilters();
  }, [profiles, filters, searchTerm]);

  const loadSinglesProfiles = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // TODO: Replace with actual database call
      // const profiles = await database.getMatchingSingles(userId, preferences);
      
      // Mock data for anonymous singles profiles
      const mockProfiles: AnonymousSingleProfile[] = [
        {
          id: '1',
          anonymous_id: 'Anonymous#3847',
          age_range: '28-32',
          location_region: 'San Francisco Bay Area',
          last_active: new Date().toISOString(),
          overall_compatibility: 94,
          psychological_compatibility: 91,
          spiritual_compatibility: 97,
          lifestyle_compatibility: 88,
          values_compatibility: 96,
          personality_highlights: ['Empathetic', 'Creative', 'Adventurous', 'Thoughtful'],
          values_summary: ['Family-oriented', 'Personal growth', 'Environmental consciousness', 'Authenticity'],
          interest_categories: ['Hiking', 'Photography', 'Meditation', 'Cooking', 'Travel'],
          relationship_goals: ['Long-term commitment', 'Emotional intimacy', 'Shared adventures', 'Building together'],
          spiritual_insights: {
            palmistry_insight: 89,
            astrology_insight: 94,
            numerology_insight: 91,
            handwriting_insight: 87
          },
          looking_for: 'Serious relationship leading to marriage',
          relationship_readiness: 92,
          communication_style: 'Direct and compassionate',
          date_preferences: ['Coffee dates', 'Nature walks', 'Cultural events', 'Home cooking'],
          connection_available: true,
          privacy_level: 'limited_info',
          shared_interests_count: 8,
          mutual_goals_count: 6,
          profile_completeness: 96,
          verification_status: 'verified',
          response_rate: 85,
          average_response_time: '4 hours'
        },
        {
          id: '2',
          anonymous_id: 'Anonymous#5612',
          age_range: '25-29',
          location_region: 'Seattle Metropolitan',
          last_active: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          overall_compatibility: 87,
          psychological_compatibility: 89,
          spiritual_compatibility: 78,
          lifestyle_compatibility: 92,
          values_compatibility: 89,
          personality_highlights: ['Ambitious', 'Caring', 'Intellectual', 'Active'],
          values_summary: ['Career growth', 'Health & wellness', 'Social justice', 'Continuous learning'],
          interest_categories: ['Rock climbing', 'Reading', 'Volunteering', 'Board games', 'Fitness'],
          relationship_goals: ['Partnership', 'Mutual support', 'Shared goals', 'Fun and laughter'],
          looking_for: 'Committed relationship with growth potential',
          relationship_readiness: 88,
          communication_style: 'Analytical and warm',
          date_preferences: ['Active dates', 'Museums', 'Casual dining', 'Game nights'],
          connection_available: true,
          privacy_level: 'open_profile',
          shared_interests_count: 5,
          mutual_goals_count: 4,
          profile_completeness: 89,
          verification_status: 'verified',
          response_rate: 92,
          average_response_time: '2 hours'
        },
        {
          id: '3',
          anonymous_id: 'Anonymous#2934',
          age_range: '30-34',
          location_region: 'Austin Metro Area',
          last_active: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          overall_compatibility: 82,
          psychological_compatibility: 85,
          spiritual_compatibility: 88,
          lifestyle_compatibility: 76,
          values_compatibility: 79,
          personality_highlights: ['Spiritual', 'Artistic', 'Independent', 'Intuitive'],
          values_summary: ['Spiritual growth', 'Creative expression', 'Authenticity', 'Connection'],
          interest_categories: ['Yoga', 'Art', 'Music', 'Spirituality', 'Nature'],
          relationship_goals: ['Deep connection', 'Spiritual partnership', 'Creative collaboration', 'Inner growth'],
          spiritual_insights: {
            palmistry_insight: 92,
            astrology_insight: 89,
            numerology_insight: 95,
            handwriting_insight: 91
          },
          looking_for: 'Soulmate connection',
          relationship_readiness: 85,
          communication_style: 'Intuitive and deep',
          date_preferences: ['Art galleries', 'Spiritual events', 'Music venues', 'Nature retreats'],
          connection_available: true,
          privacy_level: 'anonymous',
          shared_interests_count: 7,
          mutual_goals_count: 5,
          profile_completeness: 84,
          verification_status: 'verified',
          response_rate: 78,
          average_response_time: '8 hours'
        }
      ];

      setProfiles(mockProfiles);

    } catch (error: any) {
      console.error('Error loading singles profiles:', error);
      setError('Failed to load potential matches. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...profiles];

    // Age range filter
    filtered = filtered.filter(profile => {
      const [minAge, maxAge] = profile.age_range.split('-').map(Number);
      return maxAge >= filters.minAge && minAge <= filters.maxAge;
    });

    // Compatibility filter
    filtered = filtered.filter(profile => 
      profile.overall_compatibility >= filters.minCompatibility
    );

    // Relationship goal filter
    if (filters.relationshipGoal !== 'all') {
      filtered = filtered.filter(profile => {
        const lookingFor = profile.looking_for.toLowerCase();
        switch (filters.relationshipGoal) {
          case 'casual':
            return lookingFor.includes('casual') || lookingFor.includes('dating');
          case 'serious':
            return lookingFor.includes('serious') || lookingFor.includes('committed');
          case 'marriage':
            return lookingFor.includes('marriage') || lookingFor.includes('soulmate');
          default:
            return true;
        }
      });
    }

    // Activity filter
    if (filters.isActive !== 'all') {
      const now = Date.now();
      const thresholds = {
        'today': 24 * 60 * 60 * 1000,
        'week': 7 * 24 * 60 * 60 * 1000,
        'month': 30 * 24 * 60 * 60 * 1000
      };
      
      const threshold = thresholds[filters.isActive];
      filtered = filtered.filter(profile => 
        now - new Date(profile.last_active).getTime() <= threshold
      );
    }

    // Spiritual importance filter
    if (filters.spiritualImportance !== 'all') {
      filtered = filtered.filter(profile => {
        const spiritualScore = profile.spiritual_compatibility;
        switch (filters.spiritualImportance) {
          case 'important':
            return spiritualScore >= 70;
          case 'very_important':
            return spiritualScore >= 85;
          default:
            return true;
        }
      });
    }

    // Search term filter
    if (searchTerm) {
      filtered = filtered.filter(profile =>
        profile.personality_highlights.some(trait => 
          trait.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        profile.values_summary.some(value => 
          value.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        profile.interest_categories.some(interest => 
          interest.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        profile.location_region.toLowerCase().includes(searchTerm.toLowerCase())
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
        case 'activity':
          aValue = new Date(a.last_active).getTime();
          bValue = new Date(b.last_active).getTime();
          break;
        case 'profile_quality':
          aValue = a.profile_completeness;
          bValue = b.profile_completeness;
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

    setFilteredProfiles(filtered);
  };

  const getCompatibilityColor = (score: number) => {
    if (score >= 90) return 'text-green-700 bg-green-100 border-green-200';
    if (score >= 80) return 'text-blue-700 bg-blue-100 border-blue-200';
    if (score >= 70) return 'text-purple-700 bg-purple-100 border-purple-200';
    if (score >= 60) return 'text-yellow-700 bg-yellow-100 border-yellow-200';
    return 'text-orange-700 bg-orange-100 border-orange-200';
  };

  const getCompatibilityLabel = (score: number) => {
    if (score >= 90) return 'Exceptional Match';
    if (score >= 80) return 'Great Match';
    if (score >= 70) return 'Good Match';
    if (score >= 60) return 'Potential Match';
    return 'Consider Match';
  };

  const formatLastActive = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) return 'Online now';
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    if (diffInMinutes < 10080) return `${Math.floor(diffInMinutes / 1440)}d ago`;
    return `${Math.floor(diffInMinutes / 10080)}w ago`;
  };

  const renderProfileCard = (profile: AnonymousSingleProfile) => (
    <div 
      key={profile.id} 
      className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-600 hover:shadow-xl transition-all duration-300 cursor-pointer group"
      onClick={() => setSelectedProfile(profile)}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
            <User className="h-8 w-8" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-gray-900 dark:text-white">{profile.anonymous_id}</h3>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <span>{profile.age_range}</span>
              <span>•</span>
              <MapPin className="h-3 w-3" />
              <span>{profile.location_region}</span>
            </div>
            <p className="text-xs text-green-600 font-medium">
              {formatLastActive(profile.last_active)}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className={`px-3 py-1 rounded-full text-sm font-bold border ${getCompatibilityColor(profile.overall_compatibility)}`}>
            {profile.overall_compatibility}%
          </div>
          <p className="text-xs text-gray-500 mt-1">{getCompatibilityLabel(profile.overall_compatibility)}</p>
        </div>
      </div>

      {/* Looking For */}
      <div className="mb-4">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Looking for:</p>
        <p className="text-sm font-medium text-gray-900 dark:text-white">{profile.looking_for}</p>
      </div>

      {/* Compatibility Breakdown */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {[
          { label: 'Psychology', score: profile.psychological_compatibility, color: 'purple', icon: '🧠' },
          { label: 'Spiritual', score: profile.spiritual_compatibility, color: 'indigo', icon: '✨' },
          { label: 'Lifestyle', score: profile.lifestyle_compatibility, color: 'green', icon: '🏃' },
          { label: 'Values', score: profile.values_compatibility, color: 'blue', icon: '💎' }
        ].map(({ label, score, color, icon }) => (
          <div key={label} className="text-center">
            <div className="text-sm mb-1">{icon}</div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mb-1">
              <div 
                className={`bg-${color}-500 h-1.5 rounded-full transition-all duration-500`}
                style={{ width: `${score}%` }}
              />
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">{label}</p>
            <p className="text-xs font-bold text-gray-900 dark:text-white">{score}%</p>
          </div>
        ))}
      </div>

      {/* Personality Highlights */}
      <div className="mb-4">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Personality</p>
        <div className="flex flex-wrap gap-1">
          {profile.personality_highlights.slice(0, 3).map((trait, index) => (
            <span key={index} className="px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-xs rounded-full">
              {trait}
            </span>
          ))}
          {profile.personality_highlights.length > 3 && (
            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-full">
              +{profile.personality_highlights.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* Mutual Interests */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1">
            <Heart className="h-3 w-3 text-red-500" />
            <span className="text-gray-600 dark:text-gray-400">Shared interests:</span>
            <span className="font-semibold text-gray-900 dark:text-white">{profile.shared_interests_count}</span>
          </div>
          <div className="flex items-center gap-1">
            <Target className="h-3 w-3 text-green-500" />
            <span className="text-gray-600 dark:text-gray-400">Mutual goals:</span>
            <span className="font-semibold text-gray-900 dark:text-white">{profile.mutual_goals_count}</span>
          </div>
        </div>
      </div>

      {/* Quality Indicators */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 text-xs text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <CheckCircle className="h-3 w-3 text-green-500" />
            <span>{profile.verification_status}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>Responds in {profile.average_response_time}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {profile.connection_available && (
            <div className="flex items-center gap-1 text-xs text-purple-600 font-medium">
              <MessageCircle className="h-3 w-3" />
              <span>Can Connect</span>
            </div>
          )}
          <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-purple-500 transition-colors" />
        </div>
      </div>
    </div>
  );

  const renderDetailModal = () => {
    if (!selectedProfile) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* Modal Header */}
          <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white">
                  <User className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {selectedProfile.anonymous_id}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    {selectedProfile.age_range} • {selectedProfile.location_region}
                  </p>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold border mt-2 ${getCompatibilityColor(selectedProfile.overall_compatibility)}`}>
                    <Heart className="h-4 w-4 mr-1" />
                    {selectedProfile.overall_compatibility}% Compatible
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedProfile(null)}
                className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Detailed compatibility and connection actions would go here */}
            <div className="text-center">
              <p className="text-gray-600 dark:text-gray-400 mb-4">Detailed profile view coming soon...</p>
              <button className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 mx-auto">
                <MessageCircle className="h-4 w-4" />
                Express Interest
              </button>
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
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Finding Your Matches</h3>
          <p className="text-gray-600 dark:text-gray-400">Analyzing compatibility with available singles...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl p-12 border border-gray-100 dark:border-gray-700 text-center">
        <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-6" />
        <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-4">Unable to Load Matches</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-8">{error}</p>
        <button
          onClick={loadSinglesProfiles}
          className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl p-8 border border-purple-200 dark:border-purple-800">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
              <Users className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Your Potential Matches
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-lg mt-1">
                Discover compatible singles based on deep compatibility analysis
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white dark:bg-gray-800 px-4 py-2 rounded-full">
            <Shield className="h-5 w-5 text-green-600" />
            <span className="text-sm text-green-600 font-bold">Anonymous & Safe</span>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-purple-600">{filteredProfiles.length}</div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Compatible Matches</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-green-600">
              {filteredProfiles.filter(p => p.overall_compatibility >= 85).length}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Great Matches (85%+)</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-blue-600">
              {filteredProfiles.filter(p => formatLastActive(p.last_active).includes('Online') || formatLastActive(p.last_active).includes('h ago')).length}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Recently Active</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-pink-600">
              {filteredProfiles.filter(p => p.connection_available).length}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Available to Connect</p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by personality, interests, or values..."
              className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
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
            {/* Filter controls would be implemented here */}
            <p className="col-span-full text-gray-500 text-center">Advanced filters coming soon...</p>
          </div>
        )}
      </div>

      {/* Matches Grid */}
      {filteredProfiles.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredProfiles.map(renderProfileCard)}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-16 border border-gray-100 dark:border-gray-700 text-center">
          <Users className="h-20 w-20 text-gray-300 mx-auto mb-6" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">No Matches Found</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
            No compatible matches found with your current preferences. Try adjusting your filters or completing more of your profile.
          </p>
          <button
            onClick={() => {
              setFilters({
                minAge: 22,
                maxAge: 45,
                maxDistance: 50,
                minCompatibility: 60,
                relationshipGoal: 'all',
                hasPhotos: false,
                isActive: 'all',
                spiritualImportance: 'all',
                sortBy: 'compatibility',
                sortOrder: 'desc'
              });
              setSearchTerm('');
            }}
            className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Detail Modal */}
      {renderDetailModal()}
    </div>
  );
};

export default SinglesMatchmakingHub;