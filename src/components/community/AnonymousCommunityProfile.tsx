import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Heart, 
  Award, 
  MessageCircle, 
  Eye, 
  EyeOff, 
  Star, 
  Shield, 
  Activity,
  Bookmark,
  ThumbsUp,
  Share2,
  Settings,
  ChevronRight,
  Zap,
  UserCheck,
  Crown,
  Calendar,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import * as database from '../../lib/database';

interface CommunityProfile {
  id: string;
  user_id: string;
  anonymous_handle: string;
  display_name?: string;
  bio?: string;
  reputation_score: number;
  contribution_level: 'newcomer' | 'contributor' | 'valued_member' | 'community_leader' | 'expert';
  role_badges: string[];
  total_posts: number;
  total_likes: number;
  helpful_votes: number;
  joined_date: string;
  last_active: string;
  privacy_level: 'full_anonymous' | 'pseudonymous' | 'verified_anonymous';
  interaction_preferences: {
    allow_direct_messages: boolean;
    allow_mentor_requests: boolean;
    share_success_stories: boolean;
    participate_in_discussions: boolean;
  };
  expertise_areas: string[];
  verified_achievements: string[];
}

interface CommunityStats {
  total_interactions: number;
  helpful_responses: number;
  community_impact_score: number;
  success_story_shares: number;
  mentor_sessions: number;
}

const AnonymousCommunityProfile: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<CommunityProfile | null>(null);
  const [stats, setStats] = useState<CommunityStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    if (user?.id) {
      loadCommunityProfile();
      loadCommunityStats();
    }
  }, [user?.id]);

  const loadCommunityProfile = async () => {
    try {
      setIsLoading(true);
      
      // Check if community profile exists
      let communityProfile = await database.getCommunityProfile(user!.id);
      
      if (!communityProfile) {
        // Initialize new community profile
        communityProfile = await database.initializeCommunityProfile(user!.id);
      }
      
      setProfile(communityProfile);
    } catch (error) {
      console.error('Failed to load community profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadCommunityStats = async () => {
    try {
      const communityStats = await database.getCommunityStats(user!.id);
      setStats(communityStats);
    } catch (error) {
      console.error('Failed to load community stats:', error);
    }
  };

  const getContributionLevelInfo = (level: string) => {
    const levels = {
      newcomer: { 
        color: 'bg-gray-100 text-gray-800', 
        icon: UserCheck,
        description: 'Just getting started',
        nextLevel: 'contributor'
      },
      contributor: { 
        color: 'bg-blue-100 text-blue-800', 
        icon: Activity,
        description: 'Active participant',
        nextLevel: 'valued_member'
      },
      valued_member: { 
        color: 'bg-green-100 text-green-800', 
        icon: Star,
        description: 'Trusted community member',
        nextLevel: 'community_leader'
      },
      community_leader: { 
        color: 'bg-purple-100 text-purple-800', 
        icon: Crown,
        description: 'Inspiring others',
        nextLevel: 'expert'
      },
      expert: { 
        color: 'bg-gold-100 text-gold-800', 
        icon: Award,
        description: 'Community expert',
        nextLevel: null
      }
    };
    return levels[level as keyof typeof levels] || levels.newcomer;
  };

  const getPrivacyLevelDisplay = (level: string) => {
    const displays = {
      full_anonymous: { text: 'Fully Anonymous', icon: EyeOff, color: 'text-gray-600' },
      pseudonymous: { text: 'Pseudonymous', icon: Eye, color: 'text-blue-600' },
      verified_anonymous: { text: 'Verified Anonymous', icon: Shield, color: 'text-green-600' }
    };
    return displays[level as keyof typeof displays] || displays.full_anonymous;
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Profile Summary Card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-r from-teal-500 to-blue-500 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-white">
                {profile?.anonymous_handle?.charAt(0)?.toUpperCase() || 'A'}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {profile?.display_name || profile?.anonymous_handle || 'Anonymous Member'}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getContributionLevelInfo(profile?.contribution_level || 'newcomer').color}`}>
                  {profile?.contribution_level?.replace('_', ' ') || 'newcomer'}
                </span>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  {React.createElement(getPrivacyLevelDisplay(profile?.privacy_level || 'full_anonymous').icon, { className: 'h-4 w-4' })}
                  <span>{getPrivacyLevelDisplay(profile?.privacy_level || 'full_anonymous').text}</span>
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={() => setShowEditModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
          >
            <Settings className="h-4 w-4" />
            Edit Profile
          </button>
        </div>

        {/* Bio */}
        {profile?.bio && (
          <div className="mb-6">
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {profile.bio}
            </p>
          </div>
        )}

        {/* Community Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="h-6 w-6 text-teal-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {profile?.reputation_score || 0}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Reputation</div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
            <div className="flex items-center justify-center mb-2">
              <MessageCircle className="h-6 w-6 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {profile?.total_posts || 0}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Posts</div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
            <div className="flex items-center justify-center mb-2">
              <ThumbsUp className="h-6 w-6 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {profile?.total_likes || 0}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Likes</div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
            <div className="flex items-center justify-center mb-2">
              <Award className="h-6 w-6 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {profile?.helpful_votes || 0}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Helpful</div>
          </div>
        </div>
      </div>

      {/* Achievements and Badges */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Achievements & Badges
        </h3>
        
        {profile?.role_badges && profile.role_badges.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {profile.role_badges.map((badge, index) => (
              <div
                key={index}
                className="flex items-center gap-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800"
              >
                <Award className="h-8 w-8 text-yellow-600" />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {badge}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Community recognition
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Award className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400 mb-2">
              No badges yet
            </p>
            <p className="text-sm text-gray-400">
              Participate in the community to earn recognition!
            </p>
          </div>
        )}
      </div>

      {/* Expertise Areas */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Expertise Areas
        </h3>
        
        {profile?.expertise_areas && profile.expertise_areas.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {profile.expertise_areas.map((area, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-teal-100 dark:bg-teal-900/20 text-teal-800 dark:text-teal-300 rounded-full text-sm font-medium"
              >
                {area}
              </span>
            ))}
          </div>
        ) : (
          <div className="text-center py-6">
            <Zap className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              Share your expertise areas to help others!
            </p>
          </div>
        )}
      </div>
    </div>
  );

  const renderActivityTab = () => (
    <div className="space-y-6">
      {/* Recent Activity Overview */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Community Impact
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {stats?.total_interactions || 0}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Total Interactions
            </div>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <Heart className="h-8 w-8 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {stats?.helpful_responses || 0}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Helpful Responses
            </div>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <Star className="h-8 w-8 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {stats?.community_impact_score || 0}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Impact Score
            </div>
          </div>
        </div>
      </div>

      {/* Activity Timeline Placeholder */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Recent Activity
        </h3>
        
        <div className="text-center py-8">
          <Activity className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            Activity timeline will be displayed here
          </p>
        </div>
      </div>
    </div>
  );

  const renderSettingsTab = () => (
    <div className="space-y-6">
      {/* Privacy Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Privacy Settings
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <div>
              <div className="font-medium text-gray-900 dark:text-white">
                Direct Messages
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Allow other members to send you direct messages
              </div>
            </div>
            <input
              type="checkbox"
              checked={profile?.interaction_preferences?.allow_direct_messages || false}
              className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
              readOnly
            />
          </div>
          
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <div>
              <div className="font-medium text-gray-900 dark:text-white">
                Mentor Requests
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Allow requests for mentoring support
              </div>
            </div>
            <input
              type="checkbox"
              checked={profile?.interaction_preferences?.allow_mentor_requests || false}
              className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
              readOnly
            />
          </div>
        </div>
      </div>

      {/* Interaction Preferences */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Community Participation
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <div>
              <div className="font-medium text-gray-900 dark:text-white">
                Share Success Stories
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Contribute your positive experiences to help others
              </div>
            </div>
            <input
              type="checkbox"
              checked={profile?.interaction_preferences?.share_success_stories || false}
              className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
              readOnly
            />
          </div>
          
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <div>
              <div className="font-medium text-gray-900 dark:text-white">
                Participate in Discussions
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Join community discussions and forums
              </div>
            </div>
            <input
              type="checkbox"
              checked={profile?.interaction_preferences?.participate_in_discussions || false}
              className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
              readOnly
            />
          </div>
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center animate-pulse mx-auto mb-4">
            <Users className="h-8 w-8 text-white" />
          </div>
          <p className="text-gray-600 dark:text-gray-400">Loading your community profile...</p>
        </div>
      </div>
    );
  }

  const navigation = [
    { id: 'overview', label: 'Overview', icon: Users },
    { id: 'activity', label: 'Activity', icon: Activity },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Community Profile
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Your anonymous presence in the HeartConnect community
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-gray-400" />
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Joined {profile ? new Date(profile.joined_date).toLocaleDateString() : 'Recently'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <nav className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <ul className="space-y-2">
                {navigation.map(({ id, label, icon: Icon }) => (
                  <li key={id}>
                    <button
                      onClick={() => setActiveTab(id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-left ${
                        activeTab === id
                          ? 'bg-teal-50 dark:bg-teal-900/20 text-teal-600 border border-teal-200 dark:border-teal-800'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-5 w-5 flex-shrink-0" />
                      <span className="font-medium">{label}</span>
                      <ChevronRight className="h-4 w-4 ml-auto" />
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === 'overview' && renderOverviewTab()}
            {activeTab === 'activity' && renderActivityTab()}
            {activeTab === 'settings' && renderSettingsTab()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnonymousCommunityProfile;