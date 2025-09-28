import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Heart, 
  Users, 
  Target, 
  MessageCircle, 
  Calendar, 
  BookOpen, 
  Settings,
  TrendingUp,
  Clock,
  ArrowRight,
  CheckCircle,
  AlertTriangle,
  User,
  LogOut,
  Play,
  BarChart3,
  Brain
} from 'lucide-react';
import { ChartBarIcon } from '@heroicons/react/24/outline';
import MonitoringDashboard from './couples/MonitoringDashboard';
import ActionDashboard from './couples/ActionDashboard';
// import { LivePredictionUpdates } from './realtime/LivePredictionUpdates';
// Temporarily disabled until RealtimePredictionProvider is properly configured
import { InteractiveVisualizationDashboard } from './visualization/InteractiveVisualizationDashboard';
import PersonalityInsightsDisplay from './personality/PersonalityInsightsDisplay';
import PersonalizationSettings from './personalization/PersonalizationSettings';
import { usePersonalization, useFeatureTracking } from '../hooks/usePersonalization';
import * as database from '../lib/database';
import PairCodeSetup from './couples/PairCodeSetup';
import { Copy, Sparkles } from 'lucide-react';
import AcharyaChatWidget from './chatbot/AcharyaChatWidget';
import SpiritualDataCollection from './spiritual/SpiritualDataCollection';
import PairCodeManagementCenter from './matchmaking/PairCodeManagementCenter';

const CouplesDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('monitoring');
  const [coupleData, setCoupleData] = useState<any>(null);
  const [partnerLabel, setPartnerLabel] = useState<'A' | 'B'>('A');
  const [members, setMembers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [showPersonalizationSettings, setShowPersonalizationSettings] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  
  // Personalization hooks
  const { recommendations, uiAdaptations } = usePersonalization();
  useFeatureTracking('couples-dashboard');

  // Remove automatic loading - let dashboard load first
  // Data will be loaded when user navigates to tabs that need it
  useEffect(() => {
    if (user?.id) {
      setIsLoading(false);
      setDataLoaded(true);
      setIsNewUser(true); // Show welcome message instead of trying to load couple data
    }
  }, [user?.id]);

  const loadCoupleData = async () => {
    if (!user) return;

    setError(null);
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('Loading couple data for user:', user.id);
      
      // Check if user has a couple relationship - use simple query to avoid foreign key issues
      const { data: memberData, error: memberError } = await database.supabase
        .from('couple_members')
        .select('couple_id, label')
        .eq('user_id', user.id)
        .maybeSingle();

      if (memberError) {
        // Handle missing table or RLS policy errors gracefully
        if (memberError.code === 'PGRST200' || memberError.code === '42P01') {
          console.warn('Database tables not properly configured, redirecting to setup');
          setIsNewUser(true);
          return;
        }
        if (memberError.code === '42P17') {
          setError('Database configuration error: Infinite recursion in policies. Please contact support.');
          return;
        }
        // For new users without couple data, don't show error
        if (memberError.code === 'PGRST116') {
          setIsNewUser(true);
          return;
        }
        throw memberError;
      }

      if (!memberData) {
        // New user without couple data - show onboarding
        setIsNewUser(true);
        return;
      }

      // Get couple information separately to avoid foreign key issues
      const { data: coupleInfo, error: coupleError } = await database.supabase
        .from('couples')
        .select('id, pair_code, created_at')
        .eq('id', memberData.couple_id)
        .single();

      if (coupleError) {
        console.warn('Could not load couple info:', coupleError);
        setIsNewUser(true);
        return;
      }

      setCoupleData(coupleInfo);
      setPartnerLabel(memberData.label);

      // Try to load additional data with fallbacks
      try {
        const membersList = await database.getCoupleMembers(memberData.couple_id);
        setMembers(membersList || []);
        
        let assessmentsList = [];
        try {
          assessmentsList = await database.getAssessmentsForCouple(memberData.couple_id);
        } catch (assessError) {
          console.warn('Could not load assessments:', assessError);
          // Continue without assessment data
        }
        
        const bothPartners = membersList.length === 2;
        const bothCompleted =
          bothPartners &&
          membersList.every(m =>
            assessmentsList.some(a => a.user_id === m.user_id && a.status === 'complete')
          );

        if (bothPartners && !bothCompleted) {
          setActiveTab('assessment');
        }
      } catch (dataError) {
        console.warn('Could not load supplementary data:', dataError);
        // Continue with basic couple info - set empty members array as fallback
        setMembers([]);
      }
      
    } catch (error) {
      console.error('Failed to load couple data:', error);
      
      // Handle specific database errors gracefully
      if (error.code === '42P17' || error.message?.includes('infinite recursion')) {
        setError('Database configuration error: RLS policies need to be fixed. Please contact support.');
      } else if (error.code === 'PGRST200' || error.message?.includes('relationship')) {
        // Database schema issue - treat as new user
        setIsNewUser(true);
      } else {
        setError(error instanceof Error ? error.message : 'Failed to load couple data');
      }
    } finally {
      setIsLoading(false);
      setDataLoaded(true);
    }
  };

  const retryLoadCoupleData = () => {
    setRetryCount(prev => prev + 1);
    setDataLoaded(false);
    loadCoupleData();
  };

  const handleLogout = async () => {
    try {
      await signOut();
      // Navigation handled by AuthContext
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const navigation = [
    { id: 'monitoring', label: 'Insights & Analytics', icon: BarChart3, description: 'View your relationship analysis' },
    { id: 'personality', label: 'Personality Insights', icon: Brain, description: 'MBTI, attachment style, and compatibility analysis' },
    { id: 'personalisation', label: 'Personalisation', icon: Sparkles, description: 'Customise your HeartConnect experience' },
    { id: 'predictions', label: 'Live Predictions', icon: TrendingUp, description: 'Real-time future insights and updates' },
    { id: 'visualizations', label: 'Interactive Charts', icon: ChartBarIcon, description: 'Dynamic visualizations and 3D compatibility' },
    { id: 'action', label: 'Tasks & Messages', icon: Play, description: 'Complete tasks and chat with coaches' },
    { id: 'assessment', label: 'Assessment', icon: Target, description: 'Take comprehensive personality & relationship assessment' },
    { id: 'spiritual', label: 'Spiritual Insights', icon: BookOpen, description: 'Optional palmistry, astrology, numerology' },
    { id: 'sessions', label: 'Partner & Sessions', icon: Calendar, description: 'Invite partners and manage therapy sessions' },
    { id: 'settings', label: 'Settings', icon: Settings, description: 'Privacy and account preferences' },
  ];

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

  // New user onboarding flow
  // New users should also see the dashboard with guidance, not a separate screen

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
          <AlertTriangle className="mx-auto h-16 w-16 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Unable to Load Dashboard</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <button
            onClick={retryLoadCoupleData}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry {retryCount > 0 && `(${retryCount})`}
          </button>
        </div>
      </div>
    );
  }
  // Show simple interface for new users without complex couple loading

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="logo">
                <img 
                  src="/PBlogoBlack.png" 
                  alt="PoojaBharat" 
                  className="dark:hidden"
                />
                <img 
                  src="/PBlogoWhite.png" 
                  alt="PoojaBharat" 
                  className="hidden dark:block"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Heart className="h-5 w-5 text-teal-600" />
                <span className="text-lg font-semibold text-gray-900 dark:text-white">HeartConnect</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* NEW: Portal switcher for coaches */}
              {(['coach', 'admin'].includes(user.role)) && (
                <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                  <div className="flex items-center gap-2 bg-white dark:bg-gray-800 px-3 py-2 rounded-md shadow-sm">
                    <Heart className="h-4 w-4 text-teal-600" />
                    <span className="text-sm font-medium text-gray-900 dark:text-white">Therapy Portal</span>
                  </div>
                  <a 
                    href="https://support.poojabharat.com"
                    className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-white dark:hover:bg-gray-800 transition-colors"
                  >
                    <TrendingUp className="h-4 w-4 text-gray-600" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Marketing Portal</span>
                  </a>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-gray-500" />
                <span className="text-gray-600 dark:text-gray-400">
                  {user?.profile?.first_name || user?.email?.split('@')[0] || 'User'}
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
            {/* Welcome banner for new users */}
            {isNewUser && (
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl p-6 mb-6 border border-purple-200 dark:border-purple-800">
                <div className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Heart className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    Welcome to HeartConnect! 💕
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                    Start your journey by exploring the different analysis types or create a pair code to connect with your partner.
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Browse the menu on the left to get started with personality insights, spiritual analysis, and more!
                  </p>
                </div>
              </div>
            )}
            
            {/* Show pair code for sharing when only one partner has joined */}
            {coupleData?.pair_code && members.length === 1 && (
              <div className="bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-2xl p-6 mb-6 border border-teal-200 dark:border-teal-800">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                      Waiting for Your Partner
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      Share this code with your partner to connect your accounts
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-white dark:bg-gray-800 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700">
                      <code className="text-xl font-bold text-teal-600 tracking-wider">
                        {coupleData.pair_code}
                      </code>
                    </div>
                    <button
                      onClick={() => navigator.clipboard.writeText(coupleData.pair_code)}
                      className="p-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors"
                      title="Copy pair code"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'monitoring' && coupleData && (
              <MonitoringDashboard coupleId={coupleData.id} partnerLabel={partnerLabel} />
            )}

            {activeTab === 'predictions' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Live Predictions</h2>
                      <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Real-time AI-powered insights for your personal growth and relationship journey
                      </p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-teal-600" />
                  </div>
                  {/* LivePredictionUpdates temporarily disabled */}
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 text-center">
                    <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <h4 className="font-medium text-gray-600 dark:text-gray-400 mb-2">Real-time Updates Coming Soon</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-500">
                      Live prediction updates will be available once the prediction system is fully configured.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'visualizations' && (
              <div className="space-y-6">
                <InteractiveVisualizationDashboard
                  data={{
                    personalPredictions: [],
                    relationshipPredictions: [],
                    spiritualInsights: [],
                    historicalData: [],
                    compatibilityScores: []
                  }}
                  theme="light"
                  autoRefresh={true}
                  refreshInterval={30000}
                />
              </div>
            )}

            {activeTab === 'personality' && coupleData && (
              <div className="space-y-6">
                <PersonalityInsightsDisplay 
                  coupleId={coupleData.id} 
                  showPartnerInsights={true}
                />
              </div>
            )}

            {activeTab === 'personalisation' && (
              <div className="space-y-6">
                {showPersonalizationSettings ? (
                  <PersonalizationSettings onClose={() => setShowPersonalizationSettings(false)} />
                ) : (
                  <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="text-center py-12">
                      <Sparkles className="h-16 w-16 text-rose-600 mx-auto mb-4" />
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Personalise Your Experience</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
                        Customise HeartConnect to match your preferences, learning style, and relationship goals.
                        Our AI adapts to your unique needs.
                      </p>
                      
                      {recommendations && recommendations.length > 0 && (
                        <div className="mb-8">
                          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recommended for You</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
                            {recommendations.slice(0, 4).map((rec: any, idx: number) => (
                              <div key={idx} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-left">
                                <h5 className="font-medium text-gray-900 dark:text-white mb-1">{rec.title}</h5>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{rec.reason}</p>
                                <div className="flex items-center justify-between mt-2">
                                  <span className="text-xs text-gray-500">{rec.estimatedTime} min</span>
                                  <span className="text-xs font-medium text-rose-600">
                                    {Math.round(rec.relevanceScore * 100)}% match
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <button
                        onClick={() => setShowPersonalizationSettings(true)}
                        className="px-8 py-3 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
                      >
                        Customise Settings
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'action' && coupleData && (
              <ActionDashboard coupleId={coupleData.id} partnerLabel={partnerLabel} />
            )}

            {activeTab === 'assessment' && (
              <div className="space-y-6">
                {/* Assessment Overview */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
                  <div className="text-center mb-8">
                    <Target className="h-16 w-16 text-purple-600 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Assessment Center</h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Complete comprehensive assessments to unlock deep personality and relationship insights.
                    </p>
                  </div>
                  
                  {/* Assessment Options */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Personality Assessment */}
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl p-6 border border-purple-200 dark:border-purple-700">
                      <div className="flex items-center gap-3 mb-4">
                        <Brain className="h-8 w-8 text-purple-600" />
                        <h4 className="text-xl font-semibold text-gray-900 dark:text-white">Personality Assessment</h4>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 mb-6">
                        Discover your MBTI type, attachment style, love languages, and core personality traits.
                      </p>
                      <div className="space-y-3">
                        <button 
                          onClick={() => navigate(`/enhanced-assessment?type=personality&couple=${coupleData?.id}&label=${partnerLabel}`)}
                          className="w-full bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200"
                        >
                          Enhanced Personality (126 Questions)
                        </button>
                        <button 
                          onClick={() => navigate(`/assessment?type=personality&couple=${coupleData?.id}&label=${partnerLabel}`)}
                          className="w-full bg-purple-100 hover:bg-purple-200 dark:bg-purple-800 dark:hover:bg-purple-700 text-purple-700 dark:text-purple-200 px-6 py-3 rounded-lg font-semibold transition-colors duration-200"
                        >
                          Quick Personality (45 Questions)
                        </button>
                      </div>
                    </div>

                    {/* Relationship Assessment */}
                    <div className="bg-gradient-to-br from-rose-50 to-rose-100 dark:from-rose-900/20 dark:to-rose-800/20 rounded-xl p-6 border border-rose-200 dark:border-rose-700">
                      <div className="flex items-center gap-3 mb-4">
                        <Heart className="h-8 w-8 text-rose-600" />
                        <h4 className="text-xl font-semibold text-gray-900 dark:text-white">Relationship Assessment</h4>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 mb-6">
                        Analyze compatibility, communication styles, and relationship dynamics with your partner.
                      </p>
                      <div className="space-y-3">
                        <button 
                          onClick={() => navigate(`/enhanced-assessment?type=relationship&couple=${coupleData?.id}&label=${partnerLabel}`)}
                          className="w-full bg-rose-600 hover:bg-rose-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200"
                        >
                          Enhanced Relationship (126 Questions)
                        </button>
                        <button 
                          onClick={() => navigate(`/assessment?type=relationship&couple=${coupleData?.id}&label=${partnerLabel}`)}
                          className="w-full bg-rose-100 hover:bg-rose-200 dark:bg-rose-800 dark:hover:bg-rose-700 text-rose-700 dark:text-rose-200 px-6 py-3 rounded-lg font-semibold transition-colors duration-200"
                        >
                          Quick Relationship (31 Questions)
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Additional Assessments */}
                  <div className="mt-8 p-6 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                    <h5 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Additional Assessments</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <button 
                        onClick={() => navigate('/resources/values-assessment')}
                        className="bg-white dark:bg-gray-600 hover:bg-gray-50 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200 px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-500 transition-colors duration-200"
                      >
                        Values Assessment
                      </button>
                      <button 
                        onClick={() => navigate('/resources/boundaries-assessment')}
                        className="bg-white dark:bg-gray-600 hover:bg-gray-50 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200 px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-500 transition-colors duration-200"
                      >
                        Boundaries Assessment
                      </button>
                      <button 
                        onClick={() => setActiveTab('spiritual')}
                        className="bg-white dark:bg-gray-600 hover:bg-gray-50 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200 px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-500 transition-colors duration-200"
                      >
                        Spiritual Analysis
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'spiritual' && (
              <div className="space-y-6">
                <SpiritualDataCollection />
              </div>
            )}

            {activeTab === 'sessions' && (
              <div className="space-y-6">
                {/* Partner Invitation Section */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                  <div className="flex items-center gap-3 mb-4">
                    <Users className="h-6 w-6 text-teal-600" />
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Partner Invitation</h3>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Create or join a pair to connect with your partner for compatibility analysis.
                  </p>
                  <PairCodeSetup />
                </div>
                
                {/* Partner Management */}
                <PairCodeManagementCenter />
                
                {/* Sessions Management */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                  <div className="flex items-center gap-3 mb-4">
                    <Calendar className="h-6 w-6 text-blue-600" />
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Therapy Sessions</h3>
                  </div>
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Session scheduling and management will be available soon.
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-500">
                      For now, focus on completing your analyses and connecting with partners.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                {showPersonalizationSettings ? (
                  <PersonalizationSettings onClose={() => setShowPersonalizationSettings(false)} />
                ) : (
                  <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Account Settings</h3>
                        <p className="text-gray-600 dark:text-gray-400">Manage your privacy, personalisation, and account preferences</p>
                      </div>
                      <button
                        onClick={() => setShowPersonalizationSettings(true)}
                        className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
                      >
                        Open Settings
                      </button>
                    </div>
                  </div>
                )}
              </div>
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

export default CouplesDashboard;