import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  User,
  Target,
  Star,
  Shield,
  Settings,
  TrendingUp,
  Users,
  Search,
  QrCode,
  Image as Gallery,
  BarChart3,
  CheckCircle,
  AlertTriangle,
  Clock,
  LogOut,
  Loader,
  Plus,
  Eye,
  EyeOff,
  RefreshCw,
  ArrowRight,
  Crystal
} from 'lucide-react';
import * as database from '../../lib/database';
import PersonalAnalysisDisplay from '../personal/PersonalAnalysisDisplay';
import PairCodeManagementCenter from '../matchmaking/PairCodeManagementCenter';
import CompatibilityResultsGallery from '../matchmaking/CompatibilityResultsGallery';
import PersonalFutureInsightsWidget from '../predictions/PersonalFutureInsightsWidget';
import PredictionPrivacyControls from '../predictions/PredictionPrivacyControls';
import PredictionTimelineVisualization from '../predictions/PredictionTimelineVisualization';
import AcharyaChatWidget from '../chatbot/AcharyaChatWidget';
import type { 
  IndividualUserProfile,
  IndividualMatchmakingPreferences,
  IndividualPrivacySettings,
  IndividualReadinessIndicators,
  IndividualSpiritualSummary
} from '../../types/database';

const IndividualUserDashboard: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Profile data states
  const [profile, setProfile] = useState<IndividualUserProfile | null>(null);
  const [preferences, setPreferences] = useState<IndividualMatchmakingPreferences | null>(null);
  const [privacySettings, setPrivacySettings] = useState<IndividualPrivacySettings | null>(null);
  const [readinessIndicators, setReadinessIndicators] = useState<IndividualReadinessIndicators | null>(null);
  const [spiritualSummary, setSpiritualSummary] = useState<IndividualSpiritualSummary | null>(null);

  useEffect(() => {
    if (user?.id) {
      loadDashboardData();
    }
  }, [user?.id]);

  const loadDashboardData = async (showRefreshing = false) => {
    if (!user?.id) return;

    try {
      if (showRefreshing) {
        setRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      // Load all profile data in parallel
      const [
        profileData,
        preferencesData,
        privacyData,
        readinessData,
        spiritualData
      ] = await Promise.all([
        database.getIndividualUserProfile(user.id),
        database.getUserMatchmakingPreferences(user.id),
        database.getUserPrivacySettings(user.id),
        database.getUserReadinessIndicators(user.id),
        database.getUserSpiritualSummary(user.id)
      ]);

      // Initialize profile if it doesn't exist
      if (!profileData) {
        const initialized = await database.initializeIndividualUserProfile(user.id);
        setProfile(initialized.profile);
        setPreferences(initialized.preferences);
        setPrivacySettings(initialized.privacy);
      } else {
        setProfile(profileData);
        setPreferences(preferencesData);
        setPrivacySettings(privacyData);
      }

      setReadinessIndicators(readinessData);
      setSpiritualSummary(spiritualData);

      // Update last active timestamp
      await database.updateUserLastActive(user.id);

    } catch (error: any) {
      console.error('Error loading dashboard data:', error);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    loadDashboardData(true);
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'available': return 'text-green-600 bg-green-50';
      case 'busy': return 'text-yellow-600 bg-yellow-50';
      case 'paused': return 'text-gray-600 bg-gray-50';
      case 'inactive': return 'text-red-600 bg-red-50';
      case 'in_relationship': return 'text-blue-600 bg-blue-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getCompletenessColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-500';
    if (score >= 60) return 'text-yellow-600 bg-yellow-500';
    if (score >= 40) return 'text-orange-600 bg-orange-500';
    return 'text-red-600 bg-red-500';
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Profile Status Card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Profile Status</h3>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Profile Overview */}
          <div className="text-center">
            <div className="w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-4 flex items-center justify-center overflow-hidden">
              {profile?.profile_image_url ? (
                <img 
                  src={profile.profile_image_url} 
                  alt="Profile" 
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <User className="w-10 h-10 text-gray-400" />
              )}
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">
              {profile?.display_name || user?.profile?.first_name || 'Complete Profile'}
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              {profile?.location_city && profile?.location_state 
                ? `${profile.location_city}, ${profile.location_state}`
                : 'Location not set'
              }
            </p>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(profile?.matchmaking_status)}`}>
              {profile?.matchmaking_status || 'Not Set'}
            </span>
          </div>

          {/* Profile Completeness */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Profile Completeness</span>
              <span className={`text-sm font-semibold ${getCompletenessColor(profile?.profile_completeness_score || 0).split(' ')[0]}`}>
                {profile?.profile_completeness_score || 0}%
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-3">
              <div 
                className={`h-3 rounded-full transition-all duration-300 ${getCompletenessColor(profile?.profile_completeness_score || 0).split(' ')[1]}`}
                style={{ width: `${profile?.profile_completeness_score || 0}%` }}
              />
            </div>
            <div className="space-y-2">
              <div className={`flex items-center gap-2 text-xs ${profile?.psychological_assessment_completed ? 'text-green-600' : 'text-gray-500'}`}>
                {profile?.psychological_assessment_completed ? <CheckCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                Psychological Assessment
              </div>
              <div className={`flex items-center gap-2 text-xs ${(spiritualSummary?.total_insights || 0) > 0 ? 'text-green-600' : 'text-gray-500'}`}>
                {(spiritualSummary?.total_insights || 0) > 0 ? <CheckCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                Spiritual Insights ({spiritualSummary?.total_insights || 0}/4)
              </div>
            </div>
          </div>

          {/* Readiness Score */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Readiness Score</span>
              <span className="text-sm font-semibold text-blue-600">
                {readinessIndicators ? Math.round(readinessIndicators.overall_readiness_score * 10) : 'N/A'}%
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-3">
              <div 
                className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${readinessIndicators ? readinessIndicators.overall_readiness_score * 10 : 0}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Emotional readiness: {readinessIndicators ? Math.round(readinessIndicators.emotional_healing_score * 10) : 'N/A'}%
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Communication skills: {readinessIndicators ? Math.round(readinessIndicators.communication_skills_score * 10) : 'N/A'}%
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => setActiveTab('personal-analysis')}
          className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-blue-300 hover:shadow-lg transition-all duration-200 text-left group"
        >
          <div className="flex items-center justify-between mb-3">
            <BarChart3 className="w-8 h-8 text-blue-600 group-hover:scale-110 transition-transform" />
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Personal Analysis</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">View your comprehensive analysis results</p>
        </button>

        <button
          onClick={() => setActiveTab('pair-code-management')}
          className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-purple-300 hover:shadow-lg transition-all duration-200 text-left group"
        >
          <div className="flex items-center justify-between mb-3">
            <QrCode className="w-8 h-8 text-purple-600 group-hover:scale-110 transition-transform" />
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transition-colors" />
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Pair Code Center</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">Generate codes to connect with matches</p>
        </button>

        <button
          onClick={() => setActiveTab('compatibility-gallery')}
          className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-green-300 hover:shadow-lg transition-all duration-200 text-left group"
        >
          <div className="flex items-center justify-between mb-3">
            <Gallery className="w-8 h-8 text-green-600 group-hover:scale-110 transition-transform" />
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-green-600 transition-colors" />
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Compatibility Gallery</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">Browse anonymous compatibility results</p>
        </button>

        <button
          onClick={() => navigate('/profile')}
          className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-teal-300 hover:shadow-lg transition-all duration-200 text-left group"
        >
          <div className="flex items-center justify-between mb-3">
            <Settings className="w-8 h-8 text-teal-600 group-hover:scale-110 transition-transform" />
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-teal-600 transition-colors" />
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Profile Settings</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">Edit profile and privacy settings</p>
        </button>
      </div>

      {/* Profile Completion Prompt */}
      {profile && profile.profile_completeness_score < 80 && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl p-6 border border-amber-200 dark:border-amber-800">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <Target className="h-8 w-8 text-amber-600" />
            </div>
            <div className="flex-grow">
              <h4 className="font-semibold text-amber-900 dark:text-amber-300 mb-2">
                Complete Your Profile for Better Matches
              </h4>
              <p className="text-amber-800 dark:text-amber-200 text-sm mb-4">
                Complete at least 80% of your profile to unlock full matchmaking features and get more accurate compatibility results.
              </p>
              <button
                onClick={() => navigate('/profile')}
                className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
              >
                Complete Profile
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Status */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Privacy & Visibility</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3">
            {privacySettings?.discoverable_in_search ? (
              <Eye className="h-5 w-5 text-green-600" />
            ) : (
              <EyeOff className="h-5 w-5 text-red-600" />
            )}
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Profile Discovery</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {privacySettings?.discoverable_in_search ? 'Visible to others' : 'Hidden from search'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-blue-600" />
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Data Sharing</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {privacySettings?.psychological_data_sharing || 'Not configured'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Star className="h-5 w-5 text-purple-600" />
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Spiritual Insights</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {privacySettings?.spiritual_data_sharing || 'Not configured'}
              </p>
            </div>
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
            <Heart className="h-8 w-8 text-white" />
          </div>
          <p className="text-gray-600 dark:text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
          <AlertTriangle className="mx-auto h-16 w-16 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Unable to Load Dashboard</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => loadDashboardData()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const navigation = [
    { id: 'overview', label: 'Overview', icon: TrendingUp, description: 'Dashboard summary and status' },
    { id: 'personal-analysis', label: 'Personal Analysis', icon: BarChart3, description: 'Your comprehensive analysis results' },
    { id: 'future-insights', label: 'Future Insights', icon: Crystal, description: 'AI-powered personal predictions' },
    { id: 'pair-code-management', label: 'Pair Code Center', icon: QrCode, description: 'Generate and manage connection codes' },
    { id: 'compatibility-gallery', label: 'Compatibility Gallery', icon: Gallery, description: 'Browse anonymous compatibility results' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="logo logo--on-light dark:logo--on-dark">
                <img 
                  src="/PBlogoBlack.png" 
                  alt="PoojaBharat" 
                  className="h-6 w-auto dark:hidden"
                />
                <img 
                  src="/PBlogoWhite.png" 
                  alt="PoojaBharat" 
                  className="h-6 w-auto hidden dark:block"
                />
              </div>
              <div className="h-6 w-px bg-gray-300 dark:bg-gray-600"></div>
              <div className="flex items-center space-x-2">
                <Heart className="h-6 w-6 text-teal-600" />
                <span className="text-lg font-bold text-gray-900 dark:text-white">HeartConnect</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-gray-500" />
                <span className="text-gray-600 dark:text-gray-400">
                  {profile?.display_name || user?.profile?.first_name || 'Individual User'}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(profile?.matchmaking_status)}`}>
                  {profile?.matchmaking_status || 'Not Set'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors duration-200"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <nav className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <ul className="space-y-2">
                {navigation.map(({ id, label, icon: Icon, description }) => (
                  <li key={id}>
                    <button
                      onClick={() => setActiveTab(id)}
                      className={`w-full flex items-start gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-left ${
                        activeTab === id
                          ? 'bg-teal-50 dark:bg-teal-900/20 text-teal-600 border border-teal-200 dark:border-teal-800'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-5 w-5 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium">{label}</div>
                        <div className="text-xs opacity-75">{description}</div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === 'overview' && renderOverviewTab()}
            
            {activeTab === 'personal-analysis' && (
              <PersonalAnalysisDisplay 
                userId={user!.id}
                profile={profile}
                spiritualSummary={spiritualSummary}
                readinessIndicators={readinessIndicators}
              />
            )}

            {activeTab === 'future-insights' && (
              <div className="space-y-6">
                <PersonalFutureInsightsWidget
                  userId={user!.id}
                  profile={profile}
                  spiritualSummary={spiritualSummary}
                  timeHorizons={['short_term', 'medium_term', 'long_term']}
                  maxPredictions={8}
                  showConfidenceScores={true}
                  interactive={true}
                />
                
                <PredictionTimelineVisualization
                  predictions={[]} // Will be populated with actual predictions
                  userId={user!.id}
                  timeRange="1year"
                  showConfidenceIntervals={true}
                  interactive={true}
                />
                
                <PredictionPrivacyControls
                  userId={user!.id}
                  onPrivacyChange={(settings) => {
                    console.log('Privacy settings updated:', settings);
                  }}
                />
              </div>
            )}

            {activeTab === 'pair-code-management' && (
              <PairCodeManagementCenter 
                userId={user!.id}
                profile={profile}
                privacySettings={privacySettings}
              />
            )}

            {activeTab === 'compatibility-gallery' && (
              <CompatibilityResultsGallery 
                userId={user!.id}
                preferences={preferences}
                privacySettings={privacySettings}
              />
            )}
          </div>
        </div>
      </div>
      
      {/* Acharya Spiritual Advisor Chat Widget */}
      <AcharyaChatWidget 
        position="bottom-right"
        theme="traditional"
      />
    </div>
  );
};

export default IndividualUserDashboard;