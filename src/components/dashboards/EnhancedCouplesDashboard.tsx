import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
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
  Star,
  Trophy,
  Lightbulb,
  Zap,
  Sun,
  Moon,
  CloudRain,
  Activity,
  Bell,
  ChevronRight,
  TrendingDown,
  Award,
  Sparkles,
  Brain,
  Timer,
  Flame,
  Loader
} from 'lucide-react';
import * as database from '../../lib/database';
import { Line, Radar, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  BarElement,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  BarElement
);

interface EnhancedCouplesDashboardProps {
  coupleId: string;
  partnerLabel: 'A' | 'B';
}

interface ProgressData {
  id: string;
  tracking_type: string;
  metric_name: string;
  metric_value: number;
  target_value?: number;
  notes?: string;
  recorded_at: string;
  recorded_by?: string;
}

interface CoachingTask {
  id: string;
  title: string;
  description: string;
  status: 'assigned' | 'in_progress' | 'completed' | 'skipped';
  progress_percentage: number;
  priority: 'low' | 'medium' | 'high';
  due_date?: string;
  created_at: string;
  updated_at: string;
}

interface DailyInsight {
  id: string;
  type: 'motivation' | 'tip' | 'celebration' | 'weather_correlation' | 'spiritual_insight';
  content: string;
  metadata: any;
  priority: 'low' | 'medium' | 'high';
  created_at: string;
}

interface Goal {
  id: string;
  title: string;
  description: string;
  category: string;
  target_value: number;
  current_value: number;
  target_date: string;
  priority: 'low' | 'medium' | 'high';
  is_shared: boolean;
  created_by: string;
  status: 'active' | 'paused' | 'completed' | 'archived';
  spiritual_alignment?: string;
  seasonal_factor?: string;
  created_at: string;
  updated_at: string;
}

const EnhancedCouplesDashboard: React.FC<EnhancedCouplesDashboardProps> = ({ 
  coupleId, 
  partnerLabel 
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Core state management
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Data state
  const [progressData, setProgressData] = useState<ProgressData[]>([]);
  const [domainScores, setDomainScores] = useState<any[]>([]);
  const [riskIndex, setRiskIndex] = useState<any>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [tasks, setTasks] = useState<CoachingTask[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [dailyInsights, setDailyInsights] = useState<DailyInsight[]>([]);
  const [spiritualInsights, setSpiritualInsights] = useState<any>(null);
  const [weatherData, setWeatherData] = useState<any>(null);
  
  // UI state
  const [selectedDateRange, setSelectedDateRange] = useState('7d');
  const [showCelebration, setShowCelebration] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);

  // Load all dashboard data
  const loadDashboardData = useCallback(async () => {
    if (!user || !coupleId) return;

    try {
      setIsLoading(true);
      setError(null);

      // Load core data in parallel
      const [
        progressResponse,
        scoresResponse,
        riskResponse,
        analysisResponse,
        tasksResponse,
        spiritualResponse
      ] = await Promise.all([
        database.getCoupleProgress(coupleId),
        database.getPartnerDomainScores(coupleId),
        database.getCoupleRiskIndex(coupleId),
        database.getCoupleAnalysis(coupleId),
        database.getTasksForPartner(coupleId, user.id),
        database.getComprehensiveSpiritualInsights(coupleId)
      ]);

      setProgressData(progressResponse || []);
      setDomainScores(scoresResponse || []);
      setRiskIndex(riskResponse);
      setAnalysis(analysisResponse);
      setTasks(tasksResponse || []);
      setSpiritualInsights(spiritualResponse);

      // Generate mock goals and insights for demo
      setGoals(generateMockGoals());
      setDailyInsights(generateDailyInsights());
      
      // Check for achievements/celebrations
      checkForCelebrations(progressResponse || [], tasksResponse || []);

    } catch (error: any) {
      console.error('Failed to load dashboard data:', error);
      setError(error.message || 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  }, [coupleId, user]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Generate mock data for demo purposes
  const generateMockGoals = (): Goal[] => [
    {
      id: '1',
      title: 'Daily Appreciation Practice',
      description: 'Share one thing you appreciate about your partner each day',
      category: 'communication',
      target_value: 30,
      current_value: 22,
      target_date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
      priority: 'high',
      is_shared: true,
      created_by: user?.id || '',
      status: 'active',
      spiritual_alignment: 'gratitude_practice',
      seasonal_factor: 'winter_connection',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: '2',
      title: 'Quality Time Sessions',
      description: 'Dedicated 30 minutes of uninterrupted conversation',
      category: 'intimacy',
      target_value: 21,
      current_value: 18,
      target_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      priority: 'medium',
      is_shared: true,
      created_by: user?.id || '',
      status: 'active',
      spiritual_alignment: 'mindful_presence',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  const generateDailyInsights = (): DailyInsight[] => [
    {
      id: '1',
      type: 'motivation',
      content: 'Your communication scores have improved by 15% this week! Your consistent efforts are paying off.',
      metadata: { score_improvement: 15, domain: 'communication' },
      priority: 'high',
      created_at: new Date().toISOString()
    },
    {
      id: '2',
      type: 'spiritual_insight',
      content: 'Today\'s numerology suggests it\'s an ideal time for deep conversations and emotional connection.',
      metadata: { numerology_day: 7, energy_type: 'introspective' },
      priority: 'medium',
      created_at: new Date().toISOString()
    },
    {
      id: '3',
      type: 'weather_correlation',
      content: 'Rainy weather often correlates with increased intimacy scores in your relationship pattern.',
      metadata: { weather: 'rain', correlation: 'positive', domain: 'intimacy' },
      priority: 'low',
      created_at: new Date().toISOString()
    }
  ];

  const checkForCelebrations = (progress: ProgressData[], tasks: CoachingTask[]) => {
    // Check for completed tasks or milestones
    const recentCompletions = tasks.filter(task => 
      task.status === 'completed' && 
      new Date(task.updated_at) > new Date(Date.now() - 24 * 60 * 60 * 1000)
    );

    if (recentCompletions.length > 0) {
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 5000);
    }
  };

  // Real-time progress calculation
  const relationshipHealthScore = useMemo(() => {
    if (!domainScores.length) return 0;
    
    const scores = domainScores.reduce((acc, score) => {
      if (!acc[score.domain]) acc[score.domain] = {};
      acc[score.domain][score.partner_label] = score.score_0_100;
      return acc;
    }, {} as Record<string, Record<string, number>>);

    const domains = Object.keys(scores);
    const totalScore = domains.reduce((sum, domain) => {
      const domainScores = scores[domain];
      const avgScore = (domainScores.A + domainScores.B) / 2;
      return sum + avgScore;
    }, 0);

    return Math.round(totalScore / domains.length);
  }, [domainScores]);

  // Chart configurations
  const getCompatibilityRadarData = () => {
    if (!domainScores.length) return null;

    const domains = [...new Set(domainScores.map(s => s.domain))];
    const partnerAScores = domains.map(domain => {
      const score = domainScores.find(s => s.domain === domain && s.partner_label === 'A');
      return score ? score.score_0_100 : 0;
    });
    const partnerBScores = domains.map(domain => {
      const score = domainScores.find(s => s.domain === domain && s.partner_label === 'B');
      return score ? score.score_0_100 : 0;
    });

    return {
      labels: domains.map(d => d.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())),
      datasets: [
        {
          label: 'Partner A',
          data: partnerAScores,
          backgroundColor: 'rgba(20, 184, 166, 0.2)',
          borderColor: 'rgba(20, 184, 166, 1)',
          pointBackgroundColor: 'rgba(20, 184, 166, 1)',
          borderWidth: 2
        },
        {
          label: 'Partner B',
          data: partnerBScores,
          backgroundColor: 'rgba(244, 63, 94, 0.2)',
          borderColor: 'rgba(244, 63, 94, 1)',
          pointBackgroundColor: 'rgba(244, 63, 94, 1)',
          borderWidth: 2
        }
      ]
    };
  };

  const getProgressTrendData = () => {
    if (!progressData.length) return null;

    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      return date.toISOString().split('T')[0];
    });

    const healthScores = last30Days.map(date => {
      const dayProgress = progressData.filter(p => 
        p.recorded_at.startsWith(date) && p.metric_name === 'relationship_health'
      );
      return dayProgress.length ? dayProgress[dayProgress.length - 1].metric_value : null;
    });

    return {
      labels: last30Days.map(date => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [
        {
          label: 'Relationship Health',
          data: healthScores,
          borderColor: 'rgba(20, 184, 166, 1)',
          backgroundColor: 'rgba(20, 184, 166, 0.1)',
          tension: 0.4,
          fill: true
        }
      ]
    };
  };

  const getGoalProgressData = () => {
    return {
      labels: goals.map(g => g.title),
      datasets: [
        {
          label: 'Progress',
          data: goals.map(g => (g.current_value / g.target_value) * 100),
          backgroundColor: goals.map(g => 
            g.current_value >= g.target_value ? 'rgba(34, 197, 94, 0.6)' : 
            g.current_value >= g.target_value * 0.7 ? 'rgba(251, 191, 36, 0.6)' : 
            'rgba(239, 68, 68, 0.6)'
          ),
          borderColor: goals.map(g => 
            g.current_value >= g.target_value ? 'rgba(34, 197, 94, 1)' : 
            g.current_value >= g.target_value * 0.7 ? 'rgba(251, 191, 36, 1)' : 
            'rgba(239, 68, 68, 1)'
          ),
          borderWidth: 1
        }
      ]
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
      },
    },
    scales: {
      r: {
        angleLines: {
          display: false
        },
        suggestedMin: 0,
        suggestedMax: 100
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading your enhanced dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Unable to Load Dashboard</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
        <button
          onClick={loadDashboardData}
          className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Celebration Animation */}
      {showCelebration && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
          <div className="bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 text-white px-8 py-4 rounded-2xl shadow-2xl animate-bounce">
            <div className="flex items-center gap-3">
              <Sparkles className="h-6 w-6" />
              <span className="font-bold text-lg">Congratulations! Task Completed! 🎉</span>
              <Sparkles className="h-6 w-6" />
            </div>
          </div>
        </div>
      )}

      {/* Real-time Progress Header */}
      <div className="bg-gradient-to-r from-teal-500 via-blue-500 to-purple-600 text-white rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Heart className="h-8 w-8 text-white" />
              {notificationCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {notificationCount}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold">Your Relationship Journey</h1>
              <p className="text-white/80 text-sm">Live insights and real-time progress</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{relationshipHealthScore}%</div>
            <div className="text-white/80 text-sm">Health Score</div>
          </div>
        </div>

        {/* Progress milestones */}
        <div className="flex items-center gap-4 mb-4">
          {[
            { milestone: 25, label: 'Getting Started', icon: Timer },
            { milestone: 50, label: 'Building Momentum', icon: TrendingUp },
            { milestone: 75, label: 'Strong Foundation', icon: Award },
            { milestone: 90, label: 'Thriving Together', icon: Trophy }
          ].map(({ milestone, label, icon: Icon }) => (
            <div key={milestone} className="flex items-center gap-2">
              <div className={`p-2 rounded-full ${relationshipHealthScore >= milestone ? 'bg-white/20' : 'bg-white/10'}`}>
                <Icon className={`h-4 w-4 ${relationshipHealthScore >= milestone ? 'text-white' : 'text-white/50'}`} />
              </div>
              <div className="text-xs">
                <div className={relationshipHealthScore >= milestone ? 'text-white' : 'text-white/50'}>
                  {label}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Live progress bar */}
        <div className="w-full bg-white/20 rounded-full h-3">
          <div 
            className="bg-white h-3 rounded-full transition-all duration-1000 relative overflow-hidden"
            style={{ width: `${relationshipHealthScore}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* Daily Insights Feed */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Brain className="h-6 w-6 text-purple-600" />
            AI-Powered Daily Insights
          </h2>
          <span className="bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 px-3 py-1 rounded-full text-sm font-medium">
            Updated Today
          </span>
        </div>

        <div className="space-y-4">
          {dailyInsights.map((insight, index) => (
            <div key={insight.id} className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/10 dark:to-pink-900/10 border border-purple-200 dark:border-purple-800">
              <div className="flex-shrink-0">
                {insight.type === 'motivation' && <Zap className="h-5 w-5 text-yellow-500" />}
                {insight.type === 'spiritual_insight' && <Sparkles className="h-5 w-5 text-purple-500" />}
                {insight.type === 'weather_correlation' && <CloudRain className="h-5 w-5 text-blue-500" />}
                {insight.type === 'celebration' && <Trophy className="h-5 w-5 text-green-500" />}
                {insight.type === 'tip' && <Lightbulb className="h-5 w-5 text-orange-500" />}
              </div>
              <div className="flex-1">
                <p className="text-gray-900 dark:text-white font-medium text-sm">{insight.content}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    insight.priority === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300' :
                    insight.priority === 'medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300' :
                    'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                  }`}>
                    {insight.priority} priority
                  </span>
                  <span className="text-gray-500 text-xs">
                    {new Date(insight.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Analytics Grid */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Compatibility Radar Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-teal-600" />
            Compatibility Radar
          </h3>
          <div className="h-80">
            {getCompatibilityRadarData() ? (
              <Radar data={getCompatibilityRadarData()!} options={chartOptions} />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
                Complete assessments to see compatibility analysis
              </div>
            )}
          </div>
        </div>

        {/* Progress Trend Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-600" />
            Progress Trend (30 days)
          </h3>
          <div className="h-80">
            {getProgressTrendData() ? (
              <Line data={getProgressTrendData()!} options={{
                ...chartOptions,
                scales: {
                  y: {
                    beginAtZero: true,
                    max: 100
                  }
                }
              }} />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
                Progress data will appear as you complete tasks
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Smart Goal Setting Engine */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Target className="h-6 w-6 text-blue-600" />
            Smart Relationship Goals
          </h2>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            Add New Goal
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {goals.map((goal) => (
            <div key={goal.id} className="border border-gray-200 dark:border-gray-700 rounded-xl p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">{goal.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{goal.description}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  goal.priority === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300' :
                  goal.priority === 'medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300' :
                  'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                }`}>
                  {goal.priority}
                </span>
              </div>

              <div className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">Progress</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {goal.current_value} / {goal.target_value}
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((goal.current_value / goal.target_value) * 100, 100)}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>Due: {new Date(goal.target_date).toLocaleDateString()}</span>
                {goal.spiritual_alignment && (
                  <span className="flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    Spiritual aligned
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Goal Progress Chart */}
        <div className="h-64">
          <Bar data={getGoalProgressData()} options={{
            ...chartOptions,
            scales: {
              y: {
                beginAtZero: true,
                max: 100
              }
            }
          }} />
        </div>
      </div>

      {/* Task Completion & Milestones */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Play className="h-5 w-5 text-green-600" />
            Active Tasks & Progress
          </h3>
          
          <div className="space-y-4">
            {tasks.slice(0, 5).map((task) => (
              <div key={task.id} className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="flex-shrink-0">
                  {task.status === 'completed' ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : task.status === 'in_progress' ? (
                    <Clock className="h-5 w-5 text-yellow-500" />
                  ) : (
                    <div className="h-5 w-5 rounded-full border-2 border-gray-300" />
                  )}
                </div>
                
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 dark:text-white">{task.title}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{task.description}</p>
                  
                  {task.status !== 'completed' && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-600 dark:text-gray-400">Progress</span>
                        <span className="font-medium">{task.progress_percentage}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                        <div
                          className="bg-green-500 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${task.progress_percentage}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex-shrink-0">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    task.priority === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300' :
                    task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300' :
                    'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                  }`}>
                    {task.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Achievement Milestones */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Award className="h-5 w-5 text-yellow-600" />
            Achievements
          </h3>
          
          <div className="space-y-4">
            {[
              { title: '7-Day Streak', description: 'Completed daily check-ins', achieved: true, icon: Flame },
              { title: 'Communication Champion', description: '10 meaningful conversations', achieved: true, icon: MessageCircle },
              { title: 'Goal Setter', description: 'Set 3 shared goals', achieved: false, icon: Target },
              { title: 'Spiritual Explorer', description: 'Complete spiritual analysis', achieved: false, icon: Sparkles }
            ].map((achievement, index) => (
              <div key={index} className={`p-3 rounded-lg border ${
                achievement.achieved 
                  ? 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20' 
                  : 'border-gray-200 dark:border-gray-700 opacity-60'
              }`}>
                <div className="flex items-center gap-3">
                  <achievement.icon className={`h-5 w-5 ${
                    achievement.achieved ? 'text-yellow-600' : 'text-gray-400'
                  }`} />
                  <div>
                    <h4 className={`font-medium text-sm ${
                      achievement.achieved 
                        ? 'text-gray-900 dark:text-white' 
                        : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {achievement.title}
                    </h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {achievement.description}
                    </p>
                  </div>
                  {achievement.achieved && <Star className="h-4 w-4 text-yellow-500 ml-auto" />}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weather & Mood Correlation */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-2xl p-6 border border-blue-200 dark:border-blue-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Sun className="h-5 w-5 text-yellow-500" />
          Weather & Relationship Patterns
        </h3>
        
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="mb-2">
              <CloudRain className="h-8 w-8 text-blue-500 mx-auto" />
            </div>
            <h4 className="font-medium text-gray-900 dark:text-white">Rainy Days</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">+12% intimacy scores</p>
          </div>
          <div className="text-center">
            <div className="mb-2">
              <Sun className="h-8 w-8 text-yellow-500 mx-auto" />
            </div>
            <h4 className="font-medium text-gray-900 dark:text-white">Sunny Days</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">+8% activity completion</p>
          </div>
          <div className="text-center">
            <div className="mb-2">
              <Moon className="h-8 w-8 text-indigo-500 mx-auto" />
            </div>
            <h4 className="font-medium text-gray-900 dark:text-white">Evening Hours</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">Peak communication time</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedCouplesDashboard;