import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  User, 
  Heart, 
  Settings, 
  Star, 
  Target, 
  Shield, 
  TrendingUp,
  Calendar,
  MapPin,
  Eye,
  EyeOff,
  MessageCircle,
  Search,
  Users,
  CheckCircle,
  AlertCircle,
  Clock
} from 'lucide-react';
import * as database from '../../lib/database';
import type { 
  IndividualUserProfile, 
  IndividualMatchmakingPreferences,
  IndividualPrivacySettings,
  IndividualReadinessIndicators,
  IndividualSpiritualSummary
} from '../../types/database';

const IndividualProfileDashboard: React.FC = () => {
  const { user, getUserDisplayName } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Profile data states
  const [profile, setProfile] = useState<IndividualUserProfile | null>(null);
  const [preferences, setPreferences] = useState<IndividualMatchmakingPreferences | null>(null);
  const [privacySettings, setPrivacySettings] = useState<IndividualPrivacySettings | null>(null);
  const [readinessIndicators, setReadinessIndicators] = useState<IndividualReadinessIndicators | null>(null);
  const [spiritualSummary, setSpiritualSummary] = useState<IndividualSpiritualSummary | null>(null);

  useEffect(() => {
    if (user?.id) {
      loadProfileData();
    }
  }, [user?.id]);

  const loadProfileData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [
        profileData,
        preferencesData,
        privacyData,
        readinessData,
        spiritualData
      ] = await Promise.all([
        database.getIndividualUserProfile(user!.id),
        database.getUserMatchmakingPreferences(user!.id),
        database.getUserPrivacySettings(user!.id),
        database.getUserReadinessIndicators(user!.id),
        database.getUserSpiritualSummary(user!.id)
      ]);

      setProfile(profileData);
      setPreferences(preferencesData);
      setPrivacySettings(privacyData);
      setReadinessIndicators(readinessData);
      setSpiritualSummary(spiritualData);

      // Initialize profile if it doesn't exist
      if (!profileData) {
        const initialized = await database.initializeIndividualUserProfile(user!.id);
        setProfile(initialized.profile);
        setPreferences(initialized.preferences);
        setPrivacySettings(initialized.privacy);
      }

      // Update last active
      await database.updateUserLastActive(user!.id);

    } catch (error) {
      console.error('Error loading profile data:', error);
      setError('Failed to load profile data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'text-green-600 bg-green-50';
      case 'busy': return 'text-yellow-600 bg-yellow-50';
      case 'paused': return 'text-gray-600 bg-gray-50';
      case 'inactive': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getCompletenessColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Profile Summary Card */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Profile Overview</h3>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(profile?.matchmaking_status || 'inactive')}`}>
            {profile?.matchmaking_status || 'Not Set'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-2 flex items-center justify-center">
              {profile?.profile_image_url ? (
                <img src={profile.profile_image_url} alt="Profile" className="w-20 h-20 rounded-full object-cover" />
              ) : (
                <User className="w-10 h-10 text-gray-400" />
              )}
            </div>
            <h4 className="font-semibold text-gray-900">
              {getUserDisplayName() || 'Set Display Name'}
            </h4>
            <p className="text-sm text-gray-600">
              {profile?.location_city && profile?.location_state 
                ? `${profile.location_city}, ${profile.location_state}`
                : 'Location not set'
              }
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Profile Completeness</span>
              <span className={`font-semibold ${getCompletenessColor(profile?.profile_completeness_score || 0)}`}>
                {profile?.profile_completeness_score || 0}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${
                  (profile?.profile_completeness_score || 0) >= 80 ? 'bg-green-500' :
                  (profile?.profile_completeness_score || 0) >= 60 ? 'bg-yellow-500' :
                  (profile?.profile_completeness_score || 0) >= 40 ? 'bg-orange-500' :
                  'bg-red-500'
                }`}
                style={{ width: `${profile?.profile_completeness_score || 0}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Complete your profile to improve match quality
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Readiness Score</span>
              <span className={`font-semibold ${getCompletenessColor(Math.round((readinessIndicators?.overall_readiness_score || 0) * 10))}`}>
                {readinessIndicators ? Math.round(readinessIndicators.overall_readiness_score * 10) : 50}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${readinessIndicators ? readinessIndicators.overall_readiness_score * 10 : 50}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Relationship readiness assessment
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => setActiveTab('profile')}
          className="bg-white p-4 rounded-lg shadow-md border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all duration-200 text-left"
        >
          <User className="w-6 h-6 text-blue-600 mb-2" />
          <h4 className="font-semibold text-gray-900">Edit Profile</h4>
          <p className="text-sm text-gray-600">Update your personal information</p>
        </button>

        <button
          onClick={() => setActiveTab('preferences')}
          className="bg-white p-4 rounded-lg shadow-md border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all duration-200 text-left"
        >
          <Target className="w-6 h-6 text-purple-600 mb-2" />
          <h4 className="font-semibold text-gray-900">Preferences</h4>
          <p className="text-sm text-gray-600">Set your matchmaking criteria</p>
        </button>

        <button
          onClick={() => setActiveTab('spiritual')}
          className="bg-white p-4 rounded-lg shadow-md border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all duration-200 text-left"
        >
          <Star className="w-6 h-6 text-indigo-600 mb-2" />
          <h4 className="font-semibold text-gray-900">Spiritual Insights</h4>
          <p className="text-sm text-gray-600">Complete spiritual assessments</p>
        </button>

        <button
          onClick={() => setActiveTab('privacy')}
          className="bg-white p-4 rounded-lg shadow-md border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all duration-200 text-left"
        >
          <Shield className="w-6 h-6 text-green-600 mb-2" />
          <h4 className="font-semibold text-gray-900">Privacy</h4>
          <p className="text-sm text-gray-600">Control your data sharing</p>
        </button>
      </div>

      {/* Analysis Completion Status */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Analysis Completion</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className={`w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center ${
              profile?.psychological_assessment_completed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
            }`}>
              {profile?.psychological_assessment_completed ? <CheckCircle className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
            </div>
            <p className="text-sm font-medium">Assessment</p>
            <p className="text-xs text-gray-500">76 Questions</p>
          </div>

          <div className="text-center">
            <div className={`w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center ${
              profile?.palmistry_analysis_completed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
            }`}>
              {profile?.palmistry_analysis_completed ? <CheckCircle className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
            </div>
            <p className="text-sm font-medium">Palmistry</p>
            <p className="text-xs text-gray-500">Hand Analysis</p>
          </div>

          <div className="text-center">
            <div className={`w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center ${
              profile?.astrology_analysis_completed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
            }`}>
              {profile?.astrology_analysis_completed ? <CheckCircle className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
            </div>
            <p className="text-sm font-medium">Astrology</p>
            <p className="text-xs text-gray-500">Birth Chart</p>
          </div>

          <div className="text-center">
            <div className={`w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center ${
              profile?.numerology_analysis_completed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
            }`}>
              {profile?.numerology_analysis_completed ? <CheckCircle className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
            </div>
            <p className="text-sm font-medium">Numerology</p>
            <p className="text-xs text-gray-500">Life Path</p>
          </div>
        </div>

        {spiritualSummary && (
          <div className="mt-4 p-4 bg-indigo-50 rounded-lg">
            <p className="text-sm text-indigo-700">
              <strong>Spiritual Insights:</strong> {spiritualSummary.total_insights} analysis{spiritualSummary.total_insights !== 1 ? 'es' : ''} completed
              {spiritualSummary.avg_confidence && (
                <span className="ml-2">
                  • Average confidence: {Math.round(spiritualSummary.avg_confidence * 100)}%
                </span>
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={loadProfileData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Individual Profile Dashboard</h1>
              <p className="text-gray-600 mt-1">
                Manage your personal profile and matchmaking preferences
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(profile?.matchmaking_status || 'inactive')}`}>
                {profile?.matchmaking_status || 'Not Set'}
              </span>
              {privacySettings?.discoverable_in_search ? (
                <span className="flex items-center text-green-600 text-sm">
                  <Eye className="w-4 h-4 mr-1" />
                  Discoverable
                </span>
              ) : (
                <span className="flex items-center text-gray-600 text-sm">
                  <EyeOff className="w-4 h-4 mr-1" />
                  Hidden
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-8 border border-gray-200">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              {[
                { id: 'overview', label: 'Overview', icon: TrendingUp },
                { id: 'profile', label: 'Profile', icon: User },
                { id: 'preferences', label: 'Preferences', icon: Target },
                { id: 'spiritual', label: 'Spiritual Insights', icon: Star },
                { id: 'privacy', label: 'Privacy', icon: Shield },
                { id: 'history', label: 'Relationship History', icon: Calendar },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                    activeTab === id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="mb-8">
          {activeTab === 'overview' && renderOverviewTab()}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Editor</h3>
              <p className="text-gray-600">Profile editing component will be implemented here.</p>
            </div>
          )}
          {activeTab === 'preferences' && (
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Matchmaking Preferences</h3>
              <p className="text-gray-600">Preferences management component will be implemented here.</p>
            </div>
          )}
          {activeTab === 'spiritual' && (
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Spiritual Insights</h3>
              <p className="text-gray-600">Spiritual insights component will be implemented here.</p>
            </div>
          )}
          {activeTab === 'privacy' && (
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Privacy Settings</h3>
              <p className="text-gray-600">Privacy settings component will be implemented here.</p>
            </div>
          )}
          {activeTab === 'history' && (
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Relationship History</h3>
              <p className="text-gray-600">Relationship history component will be implemented here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IndividualProfileDashboard;