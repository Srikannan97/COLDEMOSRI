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
import { LivePredictionUpdates } from './realtime/LivePredictionUpdates';
import { InteractiveVisualizationDashboard } from './visualization/InteractiveVisualizationDashboard';
import PersonalityInsightsDisplay from './personality/PersonalityInsightsDisplay';
import PersonalizationSettings from './personalization/PersonalizationSettings';
import { usePersonalization, useFeatureTracking } from '../hooks/usePersonalization';
import * as database from '../lib/database';
import PairCodeSetup from './couples/PairCodeSetup';
import { Copy, Sparkles } from 'lucide-react';
import AcharyaChatWidget from './chatbot/AcharyaChatWidget';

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
  
  // Personalization hooks
  const { recommendations, uiAdaptations } = usePersonalization();
  useFeatureTracking('couples-dashboard');

  useEffect(() => {
    if (user) {
      loadCoupleData();
    }
  }, [user]);

  const loadCoupleData = async () => {
    if (!user) return;

    setError(null);
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('Loading couple data for user:', user.id);
      // Get couple information for current user
      const { data: member, error } = await database.supabase
        .from('couple_members')
        .select(`
          couple_id,
          label,
          couples (
            id,
            pair_code,
            created_at
          )
        `)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        if (error.code === '42P17') {
          setError('Database configuration error: Infinite recursion in policies. Please contact support.');
          return;
        }
        throw error;
      }

      if (!member) {
        // User is not part of any couple yet, redirect to registration
        navigate('/register');
        return;
      }
      setCoupleData(member.couples);
      setPartnerLabel(member.label);

      const coupleId = member.couples.id;
      const membersList = await database.getCoupleMembers(coupleId);
      setMembers(membersList);
      const assessmentsList = await database.getAssessmentsForCouple(coupleId);

      const bothPartners = membersList.length === 2;
      const bothCompleted =
        bothPartners &&
        membersList.every(m =>
          assessmentsList.some(a => a.user_id === m.user_id && a.status === 'complete')
        );

      if (bothPartners && !bothCompleted) {
        setActiveTab('assessment');
      }
    } catch (error) {
      console.error('Failed to load couple data:', error);
      
      // Handle specific infinite recursion error
      if (error.code === '42P17' || error.message?.includes('infinite recursion')) {
        setError('Database configuration error: RLS policies need to be fixed. Please contact support.');
      } else {
        setError(error instanceof Error ? error.message : 'Failed to load couple data');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const retryLoadCoupleData = () => {
    setRetryCount(prev => prev + 1);
    loadCoupleData();
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const navigation = [
    { id: 'monitoring', label: 'Insights & Analytics', icon: BarChart3, description: 'View your relationship analysis' },
    { id: 'personality', label: 'Personality Insights', icon: Brain, description: 'MBTI, attachment style, and compatibility analysis' },
    { id: 'personalization', label: 'Personalization', icon: Sparkles, description: 'Customize your HeartConnect experience' },
    { id: 'predictions', label: 'Live Predictions', icon: TrendingUp, description: 'Real-time future insights and updates' },
    { id: 'visualizations', label: 'Interactive Charts', icon: ChartBarIcon, description: 'Dynamic visualizations and 3D compatibility' },
    { id: 'action', label: 'Tasks & Messages', icon: Play, description: 'Complete tasks and chat with coaches' },
    { id: 'assessment', label: 'Assessment', icon: Target, description: 'Take comprehensive personality & relationship assessment' },
    { id: 'spiritual', label: 'Spiritual Insights', icon: BookOpen, description: 'Optional palmistry, astrology, numerology' },
    { id: 'sessions', label: 'Sessions', icon: Calendar, description: 'Schedule and manage therapy sessions' },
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

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 text-center">
          <AlertTriangle className="mx-auto h-16 w-16 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to Load Dashboard</h3>
          <p className="text-gray-600 mb-4">{error}</p>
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
  if (members.length === 1 && coupleData) {
    return <PairCodeSetup pairCode={coupleData.pair_code} />;
  }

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
                  Partner {partnerLabel} - {user?.profile?.first_name || 'User'}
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
                  <LivePredictionUpdates
                    showPersonal={true}
                    showRelationship={true}
                    maxUpdates={15}
                    animationDuration={400}
                  />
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

            {activeTab === 'personalization' && (
              <div className="space-y-6">
                {showPersonalizationSettings ? (
                  <PersonalizationSettings onClose={() => setShowPersonalizationSettings(false)} />
                ) : (
                  <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="text-center py-12">
                      <Sparkles className="h-16 w-16 text-rose-600 mx-auto mb-4" />
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Personalize Your Experience</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
                        Customize HeartConnect to match your preferences, learning style, and relationship goals.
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
                        Customize Settings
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
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="text-center py-12">
                  <Target className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Enhanced Assessment Center</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Complete our comprehensive 126+ question assessment including personality type (MBTI), 
                    attachment style, love languages, and more to unlock deep relationship insights.
                  </p>
                  <div className="flex flex-col items-center gap-4">
                    <button 
                      onClick={() => navigate(`/enhanced-assessment?couple=${coupleData?.id}&label=${partnerLabel}`)}
                      className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200"
                    >
                      Start Enhanced Assessment
                    </button>
                    <button 
                      onClick={() => navigate(`/assessment?couple=${coupleData?.id}&label=${partnerLabel}`)}
                      className="text-teal-600 hover:text-teal-700 underline text-sm"
                    >
                      Or take the basic assessment (76 questions)
                    </button>
                  </div>
                </div>
              </div>
            )}

            {(activeTab === 'spiritual' || activeTab === 'sessions' || activeTab === 'settings') && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
                  {navigation.find(n => n.id === activeTab)?.label}
                </h2>
                <div className="text-center py-12">
                  <div className="h-16 w-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    {React.createElement(navigation.find(n => n.id === activeTab)?.icon || TrendingUp, {
                      className: "h-8 w-8 text-gray-400"
                    })}
                  </div>
                  <p className="text-gray-600 dark:text-gray-400">This section is coming soon!</p>
                </div>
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