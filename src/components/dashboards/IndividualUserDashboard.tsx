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
  Gem as Crystal,
  Zap
} from 'lucide-react';
import * as database from '../../lib/database';
import { logger } from '../../lib/logger';
import PersonalAnalysisDisplay from '../personal/PersonalAnalysisDisplay';
import PairCodeManagementCenter from '../matchmaking/PairCodeManagementCenter';
import CompatibilityResultsGallery from '../matchmaking/CompatibilityResultsGallery';
import PersonalFutureInsightsWidget from '../predictions/PersonalFutureInsightsWidget';
import PredictionPrivacyControls from '../predictions/PredictionPrivacyControls';
import PredictionTimelineVisualization from '../predictions/PredictionTimelineVisualization';
import AcharyaChatWidget from '../chatbot/AcharyaChatWidget';
import PersonalizationSettings from '../personalization/PersonalizationSettings';
import JanamPatriReport from '../janampatri/JanamPatriReport';
import ReturningUserDashboard from '../workflow/ReturningUserDashboard';
import AnalysisStatusTracker from '../workflow/AnalysisStatusTracker';
import AnalysisProgressBanner from '../workflow/AnalysisProgressBanner';
import { analysisManager } from '../../lib/workflow/AgenticAnalysisManager';
import type { AnalysisWorkflowStatus } from '../../types/workflow';
import { calculateModalityConfidence, type ModalityConfidence } from '../../lib/confidence-scoring';
import type {
  IndividualUserProfile,
  IndividualMatchmakingPreferences,
  IndividualPrivacySettings,
  IndividualReadinessIndicators,
  IndividualSpiritualSummary
} from '../../types/database';
import type { CompatibilityPartner } from '../../lib/database';

const IndividualUserDashboard: React.FC = () => {
  const { user, signOut, getUserDisplayName } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  console.log('🔄 Current activeTab:', activeTab);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [analysisStatuses, setAnalysisStatuses] = useState<AnalysisWorkflowStatus[]>([]);
  const [showProgressBanner, setShowProgressBanner] = useState(true);
  const [isReturningUser, setIsReturningUser] = useState(false);
  const [showIncompleteOnboarding, setShowIncompleteOnboarding] = useState(false);

  // Profile data states
  const [profile, setProfile] = useState<IndividualUserProfile | null>(null);
  const [preferences, setPreferences] = useState<IndividualMatchmakingPreferences | null>(null);
  const [privacySettings, setPrivacySettings] = useState<IndividualPrivacySettings | null>(null);
  const [readinessIndicators, setReadinessIndicators] = useState<IndividualReadinessIndicators | null>(null);
  const [spiritualSummary, setSpiritualSummary] = useState<IndividualSpiritualSummary | null>(null);

  // Partner compatibility states
  const [partners, setPartners] = useState<CompatibilityPartner[]>([]);
  const [partnerCodeInput, setPartnerCodeInput] = useState('');
  const [redeemingCode, setRedeemingCode] = useState(false);
  const [codeRedeemError, setCodeRedeemError] = useState<string | null>(null);
  const [codeRedeemSuccess, setCodeRedeemSuccess] = useState<string | null>(null);
  const [modalityConfidence, setModalityConfidence] = useState<ModalityConfidence[]>([]);
  const [dashboardPredictions, setDashboardPredictions] = useState<any[]>([]);

  useEffect(() => {
    if (user?.id) {
      logger.componentMount('IndividualUserDashboard', { userId: user.id });
      logger.startUserFlow('dashboard_load', user.id, { activeTab: 'overview' });
      loadDashboardData();
    }
    
    return () => {
      logger.componentUnmount('IndividualUserDashboard');
    };
  }, [user?.id]);

  const loadDashboardData = async (showRefreshing = false) => {
    if (!user?.id) return;

    const loadTimerId = logger.startTimer('dashboard_data_load');
    logger.info('dashboard', 'Starting dashboard data load', { 
      userId: user.id, 
      showRefreshing,
      activeTab 
    });

    try {
      if (showRefreshing) {
        logger.userAction('refresh_dashboard', 'IndividualUserDashboard', { userId: user.id });
        setRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);
      
      logger.trackFlowStep('dashboard_load', 'data_fetching_started', { showRefreshing });

      // Load all profile data in parallel with timeout protection
      logger.group('Dashboard Data Parallel Load', true);

      // Add timeout protection for each database call
      const timeoutPromise = (ms: number) => new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database timeout')), ms)
      );

      const [
        profileData,
        preferencesData,
        privacyData,
        readinessData,
        spiritualData
      ] = await Promise.all([
        Promise.race([database.getUserProfile(user.id), timeoutPromise(3000)]).catch(() => null),
        Promise.race([database.getUserMatchmakingPreferences(user.id), timeoutPromise(3000)]).catch(() => null),
        Promise.race([database.getUserPrivacySettings(user.id), timeoutPromise(3000)]).catch(() => null),
        Promise.race([database.getUserReadinessIndicators(user.id), timeoutPromise(3000)]).catch(() => null),
        Promise.race([database.getUserSpiritualSummary(user.id), timeoutPromise(3000)]).catch(() => null)
      ]);
      
      logger.groupEnd();
      
      logger.trackFlowStep('dashboard_load', 'profile_data_received', {
        hasProfile: !!profileData,
        hasPreferences: !!preferencesData,
        hasPrivacy: !!privacyData,
        hasReadiness: !!readinessData,
        hasSpiritual: !!spiritualData
      });

      // Initialize profile if it doesn't exist
      if (!profileData) {
        try {
          const initialized = await database.initializeIndividualUserProfile(user.id);
          setProfile(initialized.profile);
          setPreferences(initialized.preferences);
          setPrivacySettings(initialized.privacy);
        } catch (initError) {
          logger.warn('dashboard', 'Failed to initialize profile, using defaults', { initError });
          // Set default values when database initialization fails
          setProfile({
            id: '',
            user_id: user.id,
            display_name: getUserDisplayName(),
            bio: '',
            birth_date: null,
            matchmaking_status: 'available',
            relationship_status: 'single',
            looking_for: 'long_term',
            profile_completeness_score: 0,
            profile_completion_steps: {},
            psychological_assessment_completed: false,
            palmistry_analysis_completed: false,
            astrology_analysis_completed: false,
            numerology_analysis_completed: false,
            handwriting_analysis_completed: false,
            analysis_completion_status: {},
            spiritual_insights_preferences: {},
            coaching_preferences: {},
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
          setPreferences(null);
          setPrivacySettings(null);
        }
      } else {
        setProfile(profileData);
        setPreferences(preferencesData);
        setPrivacySettings(privacyData);
      }

      setReadinessIndicators(readinessData);
      setSpiritualSummary(spiritualData);

      // Load compatibility partners
      try {
        const partnersData = await Promise.race([
          database.getCompatibilityPartners(user.id),
          timeoutPromise(3000)
        ]).catch(() => []);
        setPartners(partnersData as CompatibilityPartner[]);
      } catch {
        logger.warn('dashboard', 'Failed to load compatibility partners');
        setPartners([]);
      }

      // Load analysis workflow status with timeout protection
      let statuses: any[] = [];
      try {
        logger.trackFlowStep('dashboard_load', 'loading_analysis_status');
        statuses = await Promise.race([
          analysisManager.getUserAnalysisProgress(user.id),
          timeoutPromise(5000)
        ]).catch(() => []);
        setAnalysisStatuses(statuses);
        setIsReturningUser(statuses.length > 0);

        logger.info('dashboard', 'Analysis statuses loaded', {
          statusCount: statuses.length,
          isReturningUser: statuses.length > 0
        });
      } catch (error) {
        logger.warn('dashboard', 'Failed to load analysis statuses', { error });
        console.warn('Failed to load analysis statuses:', error);
        statuses = []; // Set empty array as fallback
      }

      // Load modality confidence scores
      try {
        const confidenceData = await calculateModalityConfidence(user.id);
        setModalityConfidence(confidenceData);
      } catch {
        // Non-critical
      }

      // Load predictions for timeline visualization
      try {
        const preds = await database.getUserPersonalPredictions(user.id);
        setDashboardPredictions(preds || []);
      } catch {
        // Non-critical
      }

      // Check for incomplete onboarding flow (non-critical)
      try {
        const hasIncompleteFlow = checkIncompleteOnboardingFlow();
        if (hasIncompleteFlow) {
          setShowIncompleteOnboarding(true);
          logger.info('dashboard', 'Detected incomplete onboarding flow', {
            userId: user.id,
            profileCompleteness: profile?.profile_completeness_score,
            hasConsents: !!(sessionStorage.getItem('consentsCompleted')),
            hasSpiritual: !!(spiritualData && (spiritualData.has_astrology || spiritualData.has_palmistry))
          });
        }
      } catch {
        // Non-critical — onboarding check failure should not break dashboard
      }

      // Update last active timestamp (non-critical)
      try {
        await database.updateUserLastActive(user.id);
      } catch {
        // Non-critical, continue with dashboard loading
      }

      try {
        logger.trackFlowStep('dashboard_load', 'data_load_complete');
        logger.endUserFlow('dashboard_load', 'success', {
          profileCompleteness: profileData?.profile_completeness_score,
          hasAnalysisStatus: statuses.length > 0
        });

        logger.analyticsEvent('dashboard_loaded', {
          userId: user.id,
          profileCompleteness: profileData?.profile_completeness_score,
          matchmakingStatus: profileData?.matchmaking_status,
          isReturningUser: statuses.length > 0
        });
      } catch {
        // Logger failure should never break dashboard
      }

    } catch (error: any) {
      logger.error('dashboard', 'Error loading dashboard data', { 
        error, 
        userId: user.id,
        stackTrace: error.stack
      });
      
      logger.trackFlowStep('dashboard_load', 'data_load_error', { error });
      logger.endUserFlow('dashboard_load', 'error', { error });
      
      console.error('Error loading dashboard data:', error);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      logger.endTimer(loadTimerId, 'dashboard');
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    loadDashboardData(true);
  };

  const handleLogout = async () => {
    logger.userAction('logout', 'IndividualUserDashboard', { userId: user?.id });

    try {
      logger.info('auth', 'User initiating logout from dashboard');
      await signOut();
      // Navigation handled by AuthContext

      logger.analyticsEvent('user_logout', { source: 'dashboard', userId: user?.id });
    } catch (error) {
      logger.error('auth', 'Logout failed from dashboard', { error, userId: user?.id });
      console.error('Logout failed:', error);
    }
  };

  const handleRedeemCode = async () => {
    if (!user?.id || !partnerCodeInput.trim()) return;
    setRedeemingCode(true);
    setCodeRedeemError(null);
    setCodeRedeemSuccess(null);

    try {
      await database.redeemCompatibilityCode(user.id, partnerCodeInput.trim());
      setCodeRedeemSuccess('Code redeemed successfully! Partner added.');
      setPartnerCodeInput('');
      // Reload partners
      const updatedPartners = await database.getCompatibilityPartners(user.id);
      setPartners(updatedPartners);
    } catch (err: any) {
      setCodeRedeemError(err.message || 'Failed to redeem code');
    } finally {
      setRedeemingCode(false);
    }
  };

  const checkIncompleteOnboardingFlow = (): boolean => {
    if (!profile) return false;

    // Check for various incomplete flow indicators
    const indicators = {
      lowProfileCompleteness: (profile.profile_completeness_score || 0) < 30,
      noConsents: !sessionStorage.getItem('consentsCompleted'),
      noSpiritualData: !(profile.astrology_analysis_completed || profile.palmistry_analysis_completed || profile.numerology_analysis_completed),
      firstTimeUser: !localStorage.getItem(`userOnboardingCompleted_${user?.id}`),
      hasRegistrationSession: !!sessionStorage.getItem('registrationContext')
    };

    // User has incomplete flow if they have multiple indicators
    const incompleteCount = Object.values(indicators).filter(Boolean).length;
    return incompleteCount >= 2;
  };

  const handleCompleteOnboarding = () => {
    logger.userAction('complete_onboarding_from_dashboard', 'IndividualUserDashboard', {
      userId: user?.id,
      profileCompleteness: profile?.profile_completeness_score
    });

    // Check if user needs to complete consent first
    if (!sessionStorage.getItem('consentsCompleted')) {
      navigate('/consents');
    } else {
      navigate('/onboarding');
    }
  };

  const dismissIncompleteFlow = () => {
    setShowIncompleteOnboarding(false);
    if (user?.id) {
      localStorage.setItem(`dismissedIncompleteFlow_${user.id}`, Date.now().toString());
    }
    logger.userAction('dismiss_incomplete_flow', 'IndividualUserDashboard', { userId: user?.id });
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
              {getUserDisplayName() || 'Complete Profile'}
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
          onClick={() => {
            logger.userAction('navigate_to_personal_analysis', 'IndividualUserDashboard', { from: activeTab });
            logger.analyticsEvent('dashboard_tab_click', { tab: 'personal-analysis', userId: user?.id });
            setActiveTab('personal-analysis');
          }}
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
          onClick={() => {
            logger.userAction('navigate_to_pair_code_management', 'IndividualUserDashboard', { from: activeTab });
            logger.analyticsEvent('dashboard_tab_click', { tab: 'pair-code-management', userId: user?.id });
            setActiveTab('pair-code-management');
          }}
          className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-purple-300 hover:shadow-lg transition-all duration-200 text-left group"
        >
          <div className="flex items-center justify-between mb-3">
            <QrCode className="w-8 h-8 text-purple-600 group-hover:scale-110 transition-transform" />
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transition-colors" />
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Pair Code Centre</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">Generate codes to connect with matches</p>
        </button>

        <button
          onClick={() => {
            logger.userAction('navigate_to_compatibility_gallery', 'IndividualUserDashboard', { 
              from: activeTab,
              profileComplete: profile?.profile_completeness_score >= 80,
              matchmakingStatus: profile?.matchmaking_status
            });
            logger.analyticsEvent('dashboard_tab_click', { tab: 'compatibility-gallery', userId: user?.id });
            setActiveTab('compatibility-gallery');
          }}
          className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-6 rounded-2xl shadow-sm border border-purple-200 dark:border-purple-700 hover:border-purple-400 hover:shadow-lg transition-all duration-200 text-left group relative"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Gallery className="w-8 h-8 text-purple-600 group-hover:scale-110 transition-transform" />
              {user?.id && profile?.profile_completeness_score && profile.profile_completeness_score >= 80 && (
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              )}
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transition-colors" />
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Find Your Match</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {user?.id && profile?.profile_completeness_score && profile.profile_completeness_score >= 80
              ? 'Browse compatible singles and couple insights'
              : 'Explore compatibility insights and examples'
            }
          </p>
          {user?.id && profile?.profile_completeness_score && profile.profile_completeness_score >= 80 && (
            <div className="absolute top-2 right-2">
              <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Ready</span>
            </div>
          )}
        </button>

        <button
          onClick={() => {
            logger.userAction('navigate_to_profile_settings', 'IndividualUserDashboard', { from: activeTab });
            logger.navigation('/individual/dashboard', '/profile');
            logger.analyticsEvent('profile_settings_click', { source: 'dashboard', userId: user?.id });
            navigate('/profile');
          }}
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

      {/* Matchmaking Insights */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl shadow-sm border border-purple-200 dark:border-purple-800 p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Heart className="h-5 w-5 text-purple-600" />
            Matchmaking Insights
          </h4>
          <button
            onClick={() => setActiveTab('compatibility-gallery')}
            className="text-purple-600 hover:text-purple-700 text-sm font-medium transition-colors flex items-center gap-1"
          >
            View Matches
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg text-center">
            <div className="text-xl font-bold text-purple-600">
              {user?.id && profile?.profile_completeness_score && profile.profile_completeness_score >= 80 ? '12-18' : '0-3'}
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Potential Matches</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg text-center">
            <div className="text-xl font-bold text-green-600">
              {readinessIndicators ? Math.round(readinessIndicators.overall_readiness_score * 100) : 0}%
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Relationship Readiness</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg text-center">
            <div className="text-xl font-bold text-blue-600">
              {privacySettings?.discoverable_in_search ? 'Visible' : 'Hidden'}
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Profile Visibility</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg text-center">
            <div className="text-xl font-bold text-pink-600">
              {(spiritualSummary?.total_insights || 0) > 2 ? 'High' : 'Basic'}
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Matching Depth</p>
          </div>
        </div>

        {/* Matchmaking Status */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
          <div className="flex items-center gap-3 mb-2">
            <div className={`w-3 h-3 rounded-full ${
              profile?.matchmaking_status === 'available' ? 'bg-green-500' :
              profile?.matchmaking_status === 'busy' ? 'bg-yellow-500' :
              profile?.matchmaking_status === 'paused' ? 'bg-gray-500' :
              'bg-red-500'
            }`} />
            <span className="font-medium text-gray-900 dark:text-white">
              Matchmaking Status: {profile?.matchmaking_status || 'Not Set'}
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {profile?.matchmaking_status === 'available' && 'You\'re actively looking for matches. Your profile is discoverable.'}
            {profile?.matchmaking_status === 'busy' && 'You\'re casually browsing but not actively seeking matches.'}
            {profile?.matchmaking_status === 'paused' && 'Your profile is hidden from new matches.'}
            {!profile?.matchmaking_status && 'Set your availability to start receiving match suggestions.'}
          </p>
        </div>
      </div>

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

  const renderInsightsAnalyticsTab = () => {
    console.log('🔍 renderInsightsAnalyticsTab called', {
      profile,
      spiritualSummary,
      hasAnyAnalysis: profile?.psychological_assessment_completed || (spiritualSummary && spiritualSummary.total_insights > 0)
    });

    const hasAnyAnalysis = profile?.psychological_assessment_completed ||
                          (spiritualSummary && spiritualSummary.total_insights > 0);

    return (
      <div className="space-y-6">
        {/* Analytics Header */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <BarChart3 className="h-8 w-8 text-blue-600" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Insights & Analytics</h2>
              <p className="text-gray-600 dark:text-gray-400">Track your progress and understand your relationship patterns</p>
            </div>
          </div>

          {!hasAnyAnalysis && (
            <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
                <p className="font-medium text-amber-900 dark:text-amber-100">No Analysis Data Available</p>
              </div>
              <p className="text-sm text-amber-800 dark:text-amber-200 mb-3">
                Complete your assessments and spiritual analyses to see detailed insights and analytics here.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => navigate('/assessment')}
                  className="text-sm bg-amber-600 hover:bg-amber-700 text-white px-3 py-1 rounded-lg transition-colors"
                >
                  Start Assessment
                </button>
                <button
                  onClick={() => navigate('/spiritual-data')}
                  className="text-sm bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded-lg transition-colors"
                >
                  Start Spiritual Analysis
                </button>
              </div>
            </div>
          )}
        </div>

      {/* Ready for Analysis Alert */}
      {profile?.dob && (spiritualSummary?.total_insights || 0) === 0 && (
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl p-6 border border-purple-200 dark:border-purple-800">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
              <Crystal className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                Your Spiritual Analysis is Ready!
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-3">
                We have your birth details. Complete your astrology and numerology analysis now to unlock deep insights about your personality and compatibility.
              </p>
              <button
                onClick={() => navigate('/spiritual-data')}
                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-colors flex items-center gap-2 font-medium"
              >
                <Crystal className="h-5 w-5" />
                Start Your Analysis
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Profile Completeness */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <User className="h-6 w-6 text-blue-600" />
            </div>
            <span className="text-2xl font-bold text-blue-600">{profile?.profile_completeness_score || 0}%</span>
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Profile Complete</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Your profile completion progress</p>
        </div>

        {/* Analysis Progress */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
              <Star className="h-6 w-6 text-purple-600" />
            </div>
            <span className="text-2xl font-bold text-purple-600">{spiritualSummary?.total_insights || 0}/4</span>
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Analyses Done</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Spiritual insights completed</p>
        </div>

        {/* Readiness Score */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <Heart className="h-6 w-6 text-green-600" />
            </div>
            <span className="text-2xl font-bold text-green-600">
              {readinessIndicators ? Math.round(readinessIndicators.overall_readiness_score * 100) : 0}%
            </span>
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Relationship Ready</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Your relationship readiness</p>
        </div>

        {/* Activity Score */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-teal-100 dark:bg-teal-900/20 rounded-lg">
              <TrendingUp className="h-6 w-6 text-teal-600" />
            </div>
            <span className="text-2xl font-bold text-teal-600">Active</span>
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Activity Level</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Your engagement status</p>
        </div>
      </div>

      {/* Progress Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Completion Progress */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Profile Completion Progress</h3>
          <div className="space-y-4">
            {[
              { label: 'Basic Info', completed: (profile?.profile_completeness_score || 0) > 20, score: Math.min((profile?.profile_completeness_score || 0), 25) },
              { label: 'Preferences', completed: (profile?.profile_completeness_score || 0) > 50, score: Math.min((profile?.profile_completeness_score || 0) - 25, 25) },
              { label: 'Assessment', completed: profile?.psychological_assessment_completed || false, score: profile?.psychological_assessment_completed ? 25 : 0 },
              { label: 'Spiritual Data', completed: (spiritualSummary?.total_insights || 0) > 0, score: ((spiritualSummary?.total_insights || 0) / 4) * 25 }
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {item.completed ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <Clock className="h-5 w-5 text-gray-400" />
                  )}
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${item.completed ? 'bg-green-500' : 'bg-gray-400'}`}
                      style={{ width: `${Math.max(item.score, 0)}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 w-8">{Math.round(item.score)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Readiness Breakdown */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Relationship Readiness Breakdown</h3>
          <div className="space-y-4">
            {[
              {
                label: 'Emotional Healing',
                score: readinessIndicators ? readinessIndicators.emotional_healing_score * 100 : 0,
                color: 'bg-blue-500'
              },
              {
                label: 'Communication Skills',
                score: readinessIndicators ? readinessIndicators.communication_skills_score * 100 : 0,
                color: 'bg-purple-500'
              },
              {
                label: 'Self Awareness',
                score: readinessIndicators ? readinessIndicators.self_awareness_score * 100 : 0,
                color: 'bg-pink-500'
              },
              {
                label: 'Commitment Level',
                score: readinessIndicators ? readinessIndicators.commitment_readiness_score * 100 : 0,
                color: 'bg-green-500'
              }
            ].map((item, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{item.label}</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">{Math.round(item.score)}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${item.color}`}
                    style={{ width: `${item.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Insights Summary */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Personal Insights Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              type: 'Astrology',
              completed: profile?.astrology_analysis_completed || false,
              icon: Star,
              color: 'text-purple-600'
            },
            {
              type: 'Palmistry',
              completed: profile?.palmistry_analysis_completed || false,
              icon: User,
              color: 'text-blue-600'
            },
            {
              type: 'Numerology',
              completed: profile?.numerology_analysis_completed || false,
              icon: Target,
              color: 'text-green-600'
            },
            {
              type: 'Handwriting',
              completed: profile?.handwriting_analysis_completed || false,
              icon: Settings,
              color: 'text-orange-600'
            }
          ].map((insight, index) => (
            <div key={index} className={`p-4 rounded-lg border-2 transition-all duration-200 ${
              insight.completed
                ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
                : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800'
            }`}>
              <div className="flex items-center gap-3 mb-2">
                <insight.icon className={`h-5 w-5 ${insight.completed ? 'text-green-600' : insight.color}`} />
                <span className="font-medium text-gray-900 dark:text-white">{insight.type}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {insight.completed ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <Clock className="h-4 w-4 text-gray-400" />
                  )}
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {insight.completed ? 'Completed' : 'Pending'}
                  </span>
                </div>
                {!insight.completed && (
                  <button
                    onClick={() => navigate('/spiritual-data')}
                    className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-full transition-colors"
                  >
                    Start
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-2xl p-6 border border-teal-200 dark:border-teal-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Personalised Recommendations</h3>
        <div className="space-y-3">
          {profile && profile.profile_completeness_score < 80 && (
            <div className="flex items-start gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg">
              <Target className="h-5 w-5 text-amber-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Complete Your Profile</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Reach 80% completion to unlock better matches and insights.
                </p>
              </div>
            </div>
          )}

          {!profile?.psychological_assessment_completed && (
            <div className="flex items-start gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg">
              <BarChart3 className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-white">Take Psychological Assessment</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Understanding your personality will improve match quality.
                </p>
                <button
                  onClick={() => navigate('/assessment')}
                  className="text-sm bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
                >
                  <BarChart3 className="h-4 w-4" />
                  Start Assessment
                </button>
              </div>
            </div>
          )}

          {(spiritualSummary?.total_insights || 0) < 2 && (
            <div className="flex items-start gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg">
              <Crystal className="h-5 w-5 text-purple-600 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-white">Complete Spiritual Insights</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  {profile?.dob
                    ? 'Use your birth details for astrology and numerology analysis for deeper self-understanding.'
                    : 'Add your birth details to unlock astrology and numerology insights.'
                  }
                </p>
                <button
                  onClick={() => navigate('/spiritual-data')}
                  className="text-sm bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
                >
                  <Crystal className="h-4 w-4" />
                  {profile?.dob ? 'Start Analysis' : 'Add Birth Details'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center animate-pulse mx-auto mb-4">
            <Heart className="h-8 w-8 text-white" />
          </div>
          <p className="text-gray-600 dark:text-gray-400 mb-4">Loading your dashboard...</p>

          {/* Enhanced loading indicators */}
          <div className="space-y-2">
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div className="bg-teal-600 h-2 rounded-full animate-pulse" style={{width: '60%'}}></div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Setting up your profile...
            </p>
          </div>

          {/* Timeout warning after 5 seconds */}
          <div className="mt-6">
            <p className="text-xs text-gray-400">
              If this takes too long, we'll set up basic defaults for you
            </p>
          </div>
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
    { id: 'insights-analytics', label: 'Insights & Analytics', icon: BarChart3, description: 'Personal insights and progress analytics' },
    { id: 'workflow-dashboard', label: 'Analysis Journey', icon: Zap, description: 'Complete analysis workflow management' },
    { id: 'personal-analysis', label: 'Personal Analysis', icon: Star, description: 'Your comprehensive analysis results' },
    { id: 'future-insights', label: 'Future Insights', icon: Crystal, description: 'AI-powered personal predictions' },
    { id: 'janam-patri', label: 'Janam Patri', icon: Star, description: 'Complete birth chart & life report' },
    { id: 'pair-code-management', label: 'Pair Code Centre', icon: QrCode, description: 'Generate and manage connection codes' },
    { id: 'partners-hub', label: 'My Partners', icon: Users, description: 'Manage all your partner connections and compatibility results' },
    { id: 'compatibility-gallery', label: 'Compatibility Gallery', icon: Gallery, description: 'Browse anonymous compatibility results' },
    { id: 'personalization', label: 'Personalisation', icon: Settings, description: 'Customise your experience and preferences' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Incomplete Onboarding Banner */}
      {showIncompleteOnboarding && (
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-medium">Complete Your Setup</p>
                  <p className="text-sm opacity-90">
                    Finish your profile setup to unlock all features and get better matches
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCompleteOnboarding}
                  className="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Continue Setup
                </button>
                <button
                  onClick={dismissIncompleteFlow}
                  className="text-white/70 hover:text-white p-1"
                >
                  <span className="sr-only">Dismiss</span>
                  ×
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analysis Progress Banner */}
      {showProgressBanner && analysisStatuses.length > 0 && (
        <AnalysisProgressBanner
          analysisStatuses={analysisStatuses}
          position="top"
          autoHide={false}
          onClose={() => setShowProgressBanner(false)}
        />
      )}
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
                  {getUserDisplayName()}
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
                      onClick={() => {
                        logger.userAction('tab_navigation', 'IndividualUserDashboard', {
                          from: activeTab,
                          to: id,
                          userId: user?.id
                        });
                        
                        logger.analyticsEvent('dashboard_tab_change', {
                          previousTab: activeTab,
                          newTab: id,
                          userId: user?.id
                        });
                        
                        setActiveTab(id);
                      }}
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
            {activeTab === 'overview' && (() => {
              logger.renderCycle('IndividualUserDashboard', 'overview_tab_render');
              return renderOverviewTab();
            })()}

            {activeTab === 'insights-analytics' && (() => {
              console.log('🎯 Rendering insights-analytics tab');
              logger.renderCycle('IndividualUserDashboard', 'insights_analytics_render');
              return renderInsightsAnalyticsTab();
            })()}

            {activeTab === 'workflow-dashboard' && (() => {
              logger.renderCycle('IndividualUserDashboard', 'workflow_dashboard_render', { isReturningUser });
              return isReturningUser ? (
                <ReturningUserDashboard
                  userId={user!.id}
                  profile={profile}
                  privacySettings={privacySettings}
                  onAnalysisStart={(analysisType) => {
                    logger.userAction('analysis_start', 'ReturningUserDashboard', {
                      analysisType,
                      userId: user?.id
                    });
                    logger.analyticsEvent('analysis_started_from_dashboard', {
                      analysisType,
                      userId: user?.id
                    });
                    console.log('Analysis started:', analysisType);
                    loadDashboardData();
                  }}
                />
              ) : (
                <div className="space-y-6">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-8 text-center">
                    <Zap className="w-16 h-16 mx-auto mb-4 text-blue-600" />
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      Welcome to Your Analysis Journey!
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
                      Start your personalised analysis journey with our AI-powered insights. 
                      Each analysis runs in the background, so you can continue with other activities while we process your results.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
                      {['Psychological', 'Palmistry', 'Astrology', 'Numerology', 'Handwriting'].map((type) => (
                        <div key={type} className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-2">{type} Analysis</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            Deep insights into your {type.toLowerCase()} profile
                          </p>
                          <button className="w-full bg-blue-100 hover:bg-blue-200 text-blue-700 py-2 px-4 rounded-lg transition-colors text-sm">
                            Start Analysis
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <AnalysisStatusTracker
                    userId={user!.id}
                    onStatusChange={setAnalysisStatuses}
                    compact={false}
                    showControls={true}
                  />
                </div>
              );
            })()}
            
            {activeTab === 'personal-analysis' && (
              <div className="space-y-6">
                {/* Confidence Badges */}
                {modalityConfidence.length > 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <Shield className="h-5 w-5 text-blue-600" />
                      Analysis Confidence Scores
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {modalityConfidence.map((mc) => (
                        <div key={mc.modality} className="text-center p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                          <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full mb-2 ${
                            mc.score >= 80 ? 'bg-green-100 text-green-700' :
                            mc.score >= 50 ? 'bg-amber-100 text-amber-700' :
                            mc.score > 0 ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-400'
                          }`}>
                            <span className="text-sm font-bold">{mc.score > 0 ? mc.score : '\u2014'}</span>
                          </div>
                          <p className="text-xs font-medium text-gray-900 dark:text-white capitalize">{mc.modality}</p>
                          {mc.recommendation && (
                            <p className="text-xs text-gray-500 mt-1">{mc.recommendation}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <PersonalAnalysisDisplay
                  userId={user!.id}
                  profile={profile}
                  spiritualSummary={spiritualSummary}
                  readinessIndicators={readinessIndicators}
                />
              </div>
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
                  predictions={dashboardPredictions}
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

            {activeTab === 'pair-code-management' && (() => {
              logger.renderCycle('IndividualUserDashboard', 'pair_code_management_render');
              return (
                <PairCodeManagementCenter 
                  userId={user!.id}
                  profile={profile}
                  privacySettings={privacySettings}
                />
              );
            })()}

            {activeTab === 'compatibility-gallery' && (() => {
              logger.renderCycle('IndividualUserDashboard', 'compatibility_gallery_render');
              return (
                <CompatibilityResultsGallery
                  userId={user!.id}
                  preferences={preferences}
                  privacySettings={privacySettings}
                />
              );
            })()}

            {activeTab === 'partners-hub' && (() => {
              logger.renderCycle('IndividualUserDashboard', 'partners_hub_render');
              return (
                <div className="space-y-6">
                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">My Partners Hub</h2>
                        <p className="text-gray-600 dark:text-gray-400">
                          Manage all your partner connections and compatibility analyses
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab('pair-code-management')}
                        className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
                      >
                        <Plus className="h-4 w-4" />
                        Add New Partner
                      </button>
                    </div>

                    {/* Navigation Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                      {/* Personal Dashboard */}
                      <button
                        onClick={() => setActiveTab('personal-analysis')}
                        className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-xl border border-blue-200 dark:border-blue-700 hover:border-blue-400 hover:shadow-lg transition-all duration-200 text-left group"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-blue-600 rounded-lg">
                            <User className="h-6 w-6 text-white" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                              My Personal Analysis
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400">
                              View your individual analysis, insights, and predictions
                            </p>
                          </div>
                          <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                        </div>
                      </button>

                      {/* Compatibility Gallery */}
                      <button
                        onClick={() => setActiveTab('compatibility-gallery')}
                        className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-6 rounded-xl border border-purple-200 dark:border-purple-700 hover:border-purple-400 hover:shadow-lg transition-all duration-200 text-left group"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-purple-600 rounded-lg">
                            <Users className="h-6 w-6 text-white" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                              All Compatibility Results
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400">
                              Browse all your partner compatibility analyses
                            </p>
                          </div>
                          <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-purple-600 transition-colors" />
                        </div>
                      </button>
                    </div>

                    {/* Enter Partner Code */}
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-6 mb-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Enter Partner Code</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        Got a code from someone? Enter it below to connect and check compatibility.
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={partnerCodeInput}
                          onChange={(e) => setPartnerCodeInput(e.target.value.toUpperCase())}
                          placeholder="Enter pair code (e.g. ABC123)"
                          className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                          maxLength={20}
                        />
                        <button
                          onClick={handleRedeemCode}
                          disabled={redeemingCode || !partnerCodeInput.trim()}
                          className="bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                        >
                          {redeemingCode ? (
                            <Loader className="h-4 w-4 animate-spin" />
                          ) : (
                            <Plus className="h-4 w-4" />
                          )}
                          Connect
                        </button>
                      </div>
                      {codeRedeemError && (
                        <p className="text-sm text-red-600 mt-2 flex items-center gap-1">
                          <AlertTriangle className="h-4 w-4" /> {codeRedeemError}
                        </p>
                      )}
                      {codeRedeemSuccess && (
                        <p className="text-sm text-green-600 mt-2 flex items-center gap-1">
                          <CheckCircle className="h-4 w-4" /> {codeRedeemSuccess}
                        </p>
                      )}
                    </div>

                    {/* Partner List */}
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Your Partners ({partners.length})
                      </h3>
                      <div className="space-y-3">
                        {partners.length === 0 ? (
                          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                            <Users className="h-12 w-12 mx-auto mb-3 opacity-40" />
                            <p className="font-medium">No partners yet</p>
                            <p className="text-sm">Generate a pair code or enter someone else's code to connect.</p>
                          </div>
                        ) : (
                          partners.map((partner) => (
                            <div
                              key={partner.matchId}
                              className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600"
                            >
                              <div className={`p-2 rounded-lg ${
                                partner.compatibilityScore !== null
                                  ? 'bg-green-100 dark:bg-green-900/30'
                                  : partner.analysisStatus === 'processing'
                                  ? 'bg-yellow-100 dark:bg-yellow-900/30'
                                  : 'bg-blue-100 dark:bg-blue-900/30'
                              }`}>
                                {partner.compatibilityScore !== null ? (
                                  <CheckCircle className="h-5 w-5 text-green-600" />
                                ) : partner.analysisStatus === 'processing' ? (
                                  <Loader className="h-5 w-5 text-yellow-600 animate-spin" />
                                ) : (
                                  <Clock className="h-5 w-5 text-blue-600" />
                                )}
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                  {partner.partnerName || 'Partner'}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {partner.compatibilityScore !== null
                                    ? `${partner.compatibilityScore}% compatibility`
                                    : partner.analysisStatus === 'processing'
                                    ? 'Calculating compatibility...'
                                    : 'Pending — both need assessments'}
                                  {' • '}
                                  {new Date(partner.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                              <button
                                onClick={() => navigate(`/compatibility/${partner.partnerId}`)}
                                className={`text-sm font-medium px-3 py-1 rounded-lg transition-colors ${
                                  partner.compatibilityScore !== null
                                    ? 'text-teal-600 hover:text-teal-700 bg-teal-50 dark:bg-teal-900/30'
                                    : 'text-blue-600 hover:text-blue-700 bg-blue-50 dark:bg-blue-900/30'
                                }`}
                              >
                                {partner.compatibilityScore !== null ? 'View Results' : 'View Details'}
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {activeTab === 'personalization' && (() => {
              logger.renderCycle('IndividualUserDashboard', 'personalization_render');
              return <PersonalizationSettings />;
            })()}

            {activeTab === 'janam-patri' && (() => {
              logger.renderCycle('IndividualUserDashboard', 'janam_patri_render');
              return <JanamPatriReport userId={user!.id} />;
            })()}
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