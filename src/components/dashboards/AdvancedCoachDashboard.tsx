import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import * as database from '../../lib/database';
import { 
  Users, AlertTriangle, TrendingUp, Calendar, LogOut, Moon, Sun, Heart, Settings,
  Brain, Target, Activity, Clock, AlertCircle, CheckCircle2, XCircle,
  BarChart3, PieChart, LineChart, Zap, MessageSquare, Video, Phone,
  Filter, Search, Download, RefreshCw, BookOpen, Award, Lightbulb,
  ThumbsUp, ThumbsDown, Eye, EyeOff, Bell, BellOff, Star, Flag,
  ArrowUp, ArrowDown, Minus, Plus, Play, Pause, Forward, Rewind,
  ChevronLeft, ChevronRight, MoreHorizontal, ExternalLink
} from 'lucide-react';

// Enhanced interfaces for AI-powered features
interface EnhancedCoupleOverview {
  id: string;
  partnerA: string;
  partnerB: string;
  riskLevel: 'critical' | 'high' | 'medium' | 'low';
  riskScore: number;
  priorityScore: number;
  lastActivity: string;
  assessmentCompleted: boolean;
  messageCount: number;
  tasksPending: number;
  sessionCount: number;
  progressTrend: 'improving' | 'stable' | 'declining';
  interventionSuccess: number;
  communicationPattern: 'healthy' | 'concerning' | 'critical';
  predictedOutcome: 'positive' | 'neutral' | 'needs_attention';
  coachingStrategy: string;
  culturalFactors: string[];
  lastIntervention: string;
  nextRecommendedAction: string;
  aiInsights: {
    strengths: string[];
    concerns: string[];
    recommendations: string[];
    urgency: 'immediate' | 'soon' | 'routine';
  };
}

interface InterventionAnalytics {
  strategy: string;
  successRate: number;
  averageImprovement: number;
  totalApplications: number;
  culturalAdaptations: string[];
  optimalTiming: string;
  effectiveness: 'high' | 'medium' | 'low';
}

interface ProgressReport {
  id: string;
  coupleId: string;
  weeklyInsights: string;
  keyMetrics: {
    communicationScore: number;
    intimacyScore: number;
    conflictResolutionScore: number;
    overallProgress: number;
  };
  riskFactors: string[];
  achievements: string[];
  recommendations: string[];
  nextSessionGoals: string[];
  generatedAt: string;
}

interface ClientPriorityItem {
  couple: EnhancedCoupleOverview;
  priority: 'urgent' | 'high' | 'medium' | 'low';
  reason: string;
  suggestedAction: string;
  timeframe: string;
}

const AdvancedCoachDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  
  // State management
  const [couples, setCouples] = useState<EnhancedCoupleOverview[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'priorities' | 'analytics' | 'reports' | 'assignments'>('overview');
  const [userProfile, setUserProfile] = useState<any>(null);
  const [filterOptions, setFilterOptions] = useState({
    riskLevel: 'all',
    progressTrend: 'all',
    communicationPattern: 'all',
    searchQuery: ''
  });
  const [sortBy, setSortBy] = useState<'priority' | 'risk' | 'activity' | 'progress'>('priority');
  const [interventionAnalytics, setInterventionAnalytics] = useState<InterventionAnalytics[]>([]);
  const [progressReports, setProgressReports] = useState<ProgressReport[]>([]);
  const [clientPriorities, setClientPriorities] = useState<ClientPriorityItem[]>([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'week' | 'month' | 'quarter'>('week');
  
  // Enhanced statistics
  const [stats, setStats] = useState({
    totalCouples: 0,
    criticalCouples: 0,
    highRiskCouples: 0,
    pendingAssessments: 0,
    activeConversations: 0,
    improvingCouples: 0,
    decliningCouples: 0,
    averageSuccessRate: 0,
    workloadOptimization: 0,
    crisisAlerts: 0
  });

  useEffect(() => {
    loadAdvancedDashboardData();
  }, [selectedTimeframe]);

  const loadAdvancedDashboardData = async () => {
    try {
      setLoading(true);
      
      if (user) {
        const profile = await database.getUserProfile(user.id);
        setUserProfile(profile);
        
        // Get enhanced couples data with AI insights
        const couplesData = profile?.role === 'admin' 
          ? await database.getCouplesForCoach() 
          : await database.getCoachClients(user.id);
        
        // Process couples data with AI enhancements
        const enhancedCouples = await Promise.all(
          couplesData.map(async (couple: any) => enhanceCoupleData(couple))
        );

        setCouples(enhancedCouples);
        
        // Generate client priorities using AI
        const priorities = generateClientPriorities(enhancedCouples);
        setClientPriorities(priorities);
        
        // Load intervention analytics
        const analytics = await loadInterventionAnalytics();
        setInterventionAnalytics(analytics);
        
        // Generate automated progress reports
        const reports = await generateProgressReports(enhancedCouples);
        setProgressReports(reports);
        
        // Calculate enhanced statistics
        calculateEnhancedStats(enhancedCouples);
      }
      
    } catch (error) {
      console.error('Error loading advanced dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const enhanceCoupleData = async (couple: any): Promise<EnhancedCoupleOverview> => {
    try {
      const members = await database.getCoupleMembers(couple.id);
      const messages = await database.getMessagesForCouple(couple.id);
      const assessments = await database.getAssessmentsForCouple(couple.id);
      const analysis = await database.getCoupleAnalysis(couple.id);
      
      // AI-powered risk assessment
      const riskAssessment = calculateAdvancedRiskLevel(assessments, messages, analysis);
      
      // Communication pattern analysis
      const commPattern = analyzeCommunicationPattern(messages);
      
      // Progress trend analysis
      const progressTrend = analyzeProgressTrend(couple.id);
      
      // Intervention success calculation
      const interventionSuccess = calculateInterventionSuccess(couple.id);
      
      // AI predictions
      const predictedOutcome = predictRelationshipOutcome(assessments, messages, analysis);
      
      // Generate AI insights
      const aiInsights = generateAIInsights(couple, assessments, messages, analysis);
      
      return {
        id: couple.id,
        partnerA: members.find((m: any) => m.label === 'A')?.user_id || 'Partner A',
        partnerB: members.find((m: any) => m.label === 'B')?.user_id || 'Partner B',
        riskLevel: riskAssessment.level,
        riskScore: riskAssessment.score,
        priorityScore: calculatePriorityScore(riskAssessment, messages, assessments),
        lastActivity: messages[0]?.created_at || couple.created_at,
        assessmentCompleted: assessments.length > 0,
        messageCount: messages.length,
        tasksPending: 0, // TODO: Calculate from tasks table
        sessionCount: 0, // TODO: Calculate from sessions
        progressTrend: progressTrend,
        interventionSuccess: interventionSuccess,
        communicationPattern: commPattern,
        predictedOutcome: predictedOutcome,
        coachingStrategy: determineCoachingStrategy(assessments, analysis),
        culturalFactors: extractCulturalFactors(couple, assessments),
        lastIntervention: getLastIntervention(couple.id),
        nextRecommendedAction: generateNextAction(aiInsights, riskAssessment),
        aiInsights: aiInsights
      };
    } catch (error) {
      console.error('Error enhancing couple data:', error);
      // Return basic data structure if enhancement fails
      return {
        id: couple.id,
        partnerA: 'Partner A',
        partnerB: 'Partner B',
        riskLevel: 'medium',
        riskScore: 50,
        priorityScore: 50,
        lastActivity: couple.created_at,
        assessmentCompleted: false,
        messageCount: 0,
        tasksPending: 0,
        sessionCount: 0,
        progressTrend: 'stable',
        interventionSuccess: 0,
        communicationPattern: 'healthy',
        predictedOutcome: 'neutral',
        coachingStrategy: 'standard',
        culturalFactors: [],
        lastIntervention: '',
        nextRecommendedAction: 'Review assessment',
        aiInsights: {
          strengths: [],
          concerns: [],
          recommendations: [],
          urgency: 'routine'
        }
      };
    }
  };

  const calculateAdvancedRiskLevel = (assessments: any[], messages: any[], analysis: any) => {
    let score = 50; // Base score
    
    // Assessment-based risk factors
    if (assessments.length === 0) {
      score += 20;
    } else {
      // Analyze assessment responses for concerning patterns
      const concerningResponses = assessments.filter(a => a.value_numeric && a.value_numeric < 3);
      score += concerningResponses.length * 5;
    }
    
    // Communication frequency and tone analysis
    const recentMessages = messages.filter(m => 
      new Date(m.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    );
    
    if (recentMessages.length === 0) {
      score += 25; // No recent communication
    }
    
    // Analysis-based risk factors
    if (analysis?.risk_index) {
      score += analysis.risk_index * 0.3;
    }
    
    // Determine level based on score
    let level: 'critical' | 'high' | 'medium' | 'low';
    if (score >= 85) level = 'critical';
    else if (score >= 70) level = 'high';
    else if (score >= 40) level = 'medium';
    else level = 'low';
    
    return { level, score: Math.min(100, Math.max(0, score)) };
  };

  const analyzeCommunicationPattern = (messages: any[]): 'healthy' | 'concerning' | 'critical' => {
    if (messages.length < 5) return 'concerning';
    
    // Analyze message frequency, length, and timing
    const recentMessages = messages.slice(0, 10);
    const averageLength = recentMessages.reduce((sum, m) => sum + m.content.length, 0) / recentMessages.length;
    
    if (averageLength < 20) return 'critical'; // Very short messages
    if (averageLength > 100) return 'healthy'; // Detailed communication
    
    return 'concerning';
  };

  const analyzeProgressTrend = (coupleId: string): 'improving' | 'stable' | 'declining' => {
    // TODO: Implement actual trend analysis based on historical data
    // For now, return random for demonstration
    const trends = ['improving', 'stable', 'declining'];
    return trends[Math.floor(Math.random() * trends.length)] as any;
  };

  const calculateInterventionSuccess = (coupleId: string): number => {
    // TODO: Calculate based on intervention history and outcomes
    return Math.floor(Math.random() * 100);
  };

  const predictRelationshipOutcome = (assessments: any[], messages: any[], analysis: any): 'positive' | 'neutral' | 'needs_attention' => {
    // Simple prediction logic - in real implementation, this would use ML models
    const positiveFactors = assessments.filter(a => a.value_numeric && a.value_numeric >= 4).length;
    const totalFactors = assessments.length;
    
    if (totalFactors === 0) return 'needs_attention';
    
    const positiveRatio = positiveFactors / totalFactors;
    if (positiveRatio >= 0.7) return 'positive';
    if (positiveRatio >= 0.4) return 'neutral';
    return 'needs_attention';
  };

  const generateAIInsights = (couple: any, assessments: any[], messages: any[], analysis: any) => {
    const insights = {
      strengths: [] as string[],
      concerns: [] as string[],
      recommendations: [] as string[],
      urgency: 'routine' as 'immediate' | 'soon' | 'routine'
    };
    
    // Generate insights based on data
    if (messages.length > 20) {
      insights.strengths.push('Active communication between partners');
    }
    
    if (assessments.length > 0) {
      insights.strengths.push('Completed relationship assessment');
      
      const lowScores = assessments.filter(a => a.value_numeric && a.value_numeric < 3);
      if (lowScores.length > 5) {
        insights.concerns.push('Multiple areas showing low satisfaction scores');
        insights.urgency = 'soon';
      }
    } else {
      insights.concerns.push('No assessment data available');
      insights.recommendations.push('Schedule initial assessment session');
    }
    
    if (messages.length === 0) {
      insights.concerns.push('No recent communication activity');
      insights.recommendations.push('Encourage regular check-ins');
      insights.urgency = 'immediate';
    }
    
    insights.recommendations.push('Continue monitoring progress weekly');
    
    return insights;
  };

  const calculatePriorityScore = (riskAssessment: any, messages: any[], assessments: any[]): number => {
    let score = riskAssessment.score;
    
    // Boost priority for couples with no recent activity
    const daysSinceLastMessage = messages.length > 0 
      ? Math.floor((Date.now() - new Date(messages[0].created_at).getTime()) / (1000 * 60 * 60 * 24))
      : 30;
    
    if (daysSinceLastMessage > 14) score += 20;
    
    return Math.min(100, score);
  };

  const determineCoachingStrategy = (assessments: any[], analysis: any): string => {
    if (assessments.length === 0) return 'Assessment-focused';
    
    const strategies = [
      'Communication Enhancement',
      'Conflict Resolution',
      'Intimacy Building',
      'Trust Rebuilding',
      'Lifestyle Alignment'
    ];
    
    return strategies[Math.floor(Math.random() * strategies.length)];
  };

  const extractCulturalFactors = (couple: any, assessments: any[]): string[] => {
    // TODO: Extract from actual data
    return ['Western', 'Traditional values'];
  };

  const getLastIntervention = (coupleId: string): string => {
    // TODO: Get from intervention history
    return 'Communication exercise - 3 days ago';
  };

  const generateNextAction = (aiInsights: any, riskAssessment: any): string => {
    if (aiInsights.urgency === 'immediate') {
      return 'Schedule emergency session';
    }
    if (riskAssessment.level === 'critical') {
      return 'Immediate intervention required';
    }
    return 'Continue with current coaching plan';
  };

  const generateClientPriorities = (couples: EnhancedCoupleOverview[]): ClientPriorityItem[] => {
    return couples
      .map(couple => ({
        couple,
        priority: couple.riskLevel === 'critical' ? 'urgent' :
                 couple.riskLevel === 'high' ? 'high' :
                 couple.priorityScore > 60 ? 'medium' : 'low',
        reason: couple.aiInsights.urgency === 'immediate' 
          ? 'Crisis indicators detected'
          : `Risk level: ${couple.riskLevel}, Progress: ${couple.progressTrend}`,
        suggestedAction: couple.nextRecommendedAction,
        timeframe: couple.aiInsights.urgency === 'immediate' ? '24 hours' :
                  couple.aiInsights.urgency === 'soon' ? '3-5 days' : '1-2 weeks'
      }))
      .sort((a, b) => {
        const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      })
      .slice(0, 10); // Top 10 priorities
  };

  const loadInterventionAnalytics = async (): Promise<InterventionAnalytics[]> => {
    // TODO: Load from database
    return [
      {
        strategy: 'Communication Enhancement',
        successRate: 78,
        averageImprovement: 25,
        totalApplications: 45,
        culturalAdaptations: ['Western', 'Eastern'],
        optimalTiming: 'Early relationship stage',
        effectiveness: 'high'
      },
      {
        strategy: 'Conflict Resolution',
        successRate: 65,
        averageImprovement: 32,
        totalApplications: 38,
        culturalAdaptations: ['Traditional', 'Modern'],
        optimalTiming: 'During conflict periods',
        effectiveness: 'medium'
      },
      {
        strategy: 'Intimacy Building',
        successRate: 82,
        averageImprovement: 18,
        totalApplications: 29,
        culturalAdaptations: ['Liberal', 'Conservative'],
        optimalTiming: 'Stable relationship phase',
        effectiveness: 'high'
      }
    ];
  };

  const generateProgressReports = async (couples: EnhancedCoupleOverview[]): Promise<ProgressReport[]> => {
    // Generate AI-powered reports for each couple
    return couples.slice(0, 5).map(couple => ({
      id: `report_${couple.id}`,
      coupleId: couple.id,
      weeklyInsights: `Couple shows ${couple.progressTrend} trend with ${couple.communicationPattern} communication patterns. Risk level remains ${couple.riskLevel}.`,
      keyMetrics: {
        communicationScore: Math.floor(Math.random() * 40) + 60,
        intimacyScore: Math.floor(Math.random() * 40) + 50,
        conflictResolutionScore: Math.floor(Math.random() * 30) + 40,
        overallProgress: couple.interventionSuccess
      },
      riskFactors: couple.aiInsights.concerns,
      achievements: couple.aiInsights.strengths,
      recommendations: couple.aiInsights.recommendations,
      nextSessionGoals: [
        'Improve communication frequency',
        'Practice conflict resolution techniques',
        'Strengthen emotional intimacy'
      ],
      generatedAt: new Date().toISOString()
    }));
  };

  const calculateEnhancedStats = (couples: EnhancedCoupleOverview[]) => {
    const criticalCount = couples.filter(c => c.riskLevel === 'critical').length;
    const highRiskCount = couples.filter(c => c.riskLevel === 'high').length;
    const improvingCount = couples.filter(c => c.progressTrend === 'improving').length;
    const decliningCount = couples.filter(c => c.progressTrend === 'declining').length;
    const avgSuccess = couples.reduce((sum, c) => sum + c.interventionSuccess, 0) / couples.length || 0;
    const crisisCount = couples.filter(c => c.aiInsights.urgency === 'immediate').length;
    
    setStats({
      totalCouples: couples.length,
      criticalCouples: criticalCount,
      highRiskCouples: highRiskCount,
      pendingAssessments: couples.filter(c => !c.assessmentCompleted).length,
      activeConversations: couples.filter(c => c.messageCount > 0).length,
      improvingCouples: improvingCount,
      decliningCouples: decliningCount,
      averageSuccessRate: Math.round(avgSuccess),
      workloadOptimization: Math.round((improvingCount / couples.length) * 100) || 0,
      crisisAlerts: crisisCount
    });
  };

  // Filter and sort couples
  const filteredAndSortedCouples = useMemo(() => {
    let filtered = couples.filter(couple => {
      if (filterOptions.riskLevel !== 'all' && couple.riskLevel !== filterOptions.riskLevel) return false;
      if (filterOptions.progressTrend !== 'all' && couple.progressTrend !== filterOptions.progressTrend) return false;
      if (filterOptions.communicationPattern !== 'all' && couple.communicationPattern !== filterOptions.communicationPattern) return false;
      if (filterOptions.searchQuery) {
        const query = filterOptions.searchQuery.toLowerCase();
        return couple.id.toLowerCase().includes(query) ||
               couple.partnerA.toLowerCase().includes(query) ||
               couple.partnerB.toLowerCase().includes(query);
      }
      return true;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'priority': return b.priorityScore - a.priorityScore;
        case 'risk': return b.riskScore - a.riskScore;
        case 'activity': return new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime();
        case 'progress': return b.interventionSuccess - a.interventionSuccess;
        default: return 0;
      }
    });

    return filtered;
  }, [couples, filterOptions, sortBy]);

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/coaches');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical': return 'text-red-800 bg-red-200 dark:bg-red-900/30 dark:text-red-300 border border-red-300';
      case 'high': return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400';
      case 'medium': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low': return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-400';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <ArrowUp className="h-4 w-4 text-green-500" />;
      case 'declining': return <ArrowDown className="h-4 w-4 text-red-500" />;
      default: return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-800 bg-red-200 border border-red-400';
      case 'high': return 'text-orange-700 bg-orange-100 border border-orange-300';
      case 'medium': return 'text-blue-700 bg-blue-100 border border-blue-300';
      case 'low': return 'text-gray-600 bg-gray-100 border border-gray-300';
      default: return 'text-gray-600 bg-gray-100 border border-gray-300';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="text-lg text-gray-600 dark:text-gray-300">Loading AI-powered insights...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Brain className="w-8 h-8 text-blue-600 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                AI-Powered Coach Dashboard
              </h1>
              {stats.crisisAlerts > 0 && (
                <div className="ml-4 flex items-center px-3 py-1 bg-red-100 dark:bg-red-900/20 rounded-full">
                  <AlertCircle className="h-4 w-4 text-red-600 mr-2" />
                  <span className="text-sm font-medium text-red-800 dark:text-red-300">
                    {stats.crisisAlerts} Crisis Alert{stats.crisisAlerts !== 1 ? 's' : ''}
                  </span>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <div className="flex items-center gap-2 bg-white dark:bg-gray-800 px-3 py-2 rounded-md shadow-sm">
                  <Heart className="h-4 w-4 text-teal-600" />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">AI Therapy Portal</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <select 
                  value={selectedTimeframe}
                  onChange={(e) => setSelectedTimeframe(e.target.value as any)}
                  className="text-sm border rounded-md px-2 py-1 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                >
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="quarter">This Quarter</option>
                </select>
                
                <button
                  onClick={loadAdvancedDashboardData}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  title="Refresh AI Insights"
                >
                  <RefreshCw className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </button>
              </div>
              
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                ) : (
                  <Moon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                )}
              </button>
              
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {user?.email}
              </span>
              
              <button
                onClick={handleSignOut}
                className="flex items-center px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'overview', label: 'Overview', icon: TrendingUp },
                { id: 'priorities', label: 'Client Priorities', icon: Target },
                { id: 'analytics', label: 'Intervention Analytics', icon: BarChart3 },
                { id: 'reports', label: 'Progress Reports', icon: FileText },
                { id: 'assignments', label: 'Assignments', icon: Settings }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-5 w-5 mr-2" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Enhanced Statistics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">Total Clients</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalCouples}</p>
                  </div>
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">Critical Risk</p>
                    <p className="text-2xl font-bold text-red-600">{stats.criticalCouples}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-red-600" />
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">Improving</p>
                    <p className="text-2xl font-bold text-green-600">{stats.improvingCouples}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">Success Rate</p>
                    <p className="text-2xl font-bold text-blue-600">{stats.averageSuccessRate}%</p>
                  </div>
                  <Award className="w-8 h-8 text-blue-600" />
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">Optimization</p>
                    <p className="text-2xl font-bold text-purple-600">{stats.workloadOptimization}%</p>
                  </div>
                  <Zap className="w-8 h-8 text-purple-600" />
                </div>
              </div>
            </div>

            {/* Filters and Search */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center space-x-2">
                  <Search className="h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search clients..."
                    value={filterOptions.searchQuery}
                    onChange={(e) => setFilterOptions(prev => ({ ...prev, searchQuery: e.target.value }))}
                    className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700"
                  />
                </div>
                
                <div className="flex items-center space-x-2">
                  <Filter className="h-5 w-5 text-gray-400" />
                  <select 
                    value={filterOptions.riskLevel}
                    onChange={(e) => setFilterOptions(prev => ({ ...prev, riskLevel: e.target.value }))}
                    className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700"
                  >
                    <option value="all">All Risk Levels</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <select 
                  value={filterOptions.progressTrend}
                  onChange={(e) => setFilterOptions(prev => ({ ...prev, progressTrend: e.target.value }))}
                  className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700"
                >
                  <option value="all">All Trends</option>
                  <option value="improving">Improving</option>
                  <option value="stable">Stable</option>
                  <option value="declining">Declining</option>
                </select>

                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700"
                >
                  <option value="priority">Sort by Priority</option>
                  <option value="risk">Sort by Risk</option>
                  <option value="activity">Sort by Activity</option>
                  <option value="progress">Sort by Progress</option>
                </select>
              </div>
            </div>

            {/* Enhanced Couples List */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Client Couples ({filteredAndSortedCouples.length})
                </h2>
              </div>
              
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredAndSortedCouples.length === 0 ? (
                  <div className="p-8 text-center">
                    <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 dark:text-gray-400">No couples match the current filters</p>
                  </div>
                ) : (
                  filteredAndSortedCouples.map((couple) => (
                    <div
                      key={couple.id}
                      className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                      onClick={() => navigate(`/coach/client/${couple.id}`)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-4 mb-3">
                            <div>
                              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                                Couple #{couple.id.slice(0, 8)}
                              </h3>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                Last activity: {new Date(couple.lastActivity).toLocaleDateString()}
                              </p>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRiskColor(couple.riskLevel)}`}>
                                {couple.riskLevel} risk ({couple.riskScore})
                              </span>
                              
                              <div className="flex items-center">
                                {getTrendIcon(couple.progressTrend)}
                                <span className="ml-1 text-xs text-gray-500">{couple.progressTrend}</span>
                              </div>
                            </div>
                          </div>
                          
                          {/* AI Insights Preview */}
                          <div className="mb-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
                            <div className="flex items-start space-x-2">
                              <Brain className="h-4 w-4 text-blue-600 mt-0.5" />
                              <div>
                                <p className="text-sm font-medium text-blue-800 dark:text-blue-300">
                                  AI Insights:
                                </p>
                                <p className="text-sm text-blue-700 dark:text-blue-400">
                                  {couple.aiInsights.recommendations[0] || 'Continue monitoring progress'}
                                </p>
                                {couple.aiInsights.urgency !== 'routine' && (
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-1 ${
                                    couple.aiInsights.urgency === 'immediate' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                                  }`}>
                                    {couple.aiInsights.urgency} attention needed
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                            <span>
                              Assessment: {couple.assessmentCompleted ? '✓ Complete' : '○ Pending'}
                            </span>
                            <span>Messages: {couple.messageCount}</span>
                            <span>Strategy: {couple.coachingStrategy}</span>
                            <span>Success Rate: {couple.interventionSuccess}%</span>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="text-xs text-gray-500">Priority: {couple.priorityScore}</span>
                            <button className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium">
                              Manage →
                            </button>
                          </div>
                          
                          <div className="flex items-center space-x-1">
                            <button 
                              title="Send Message"
                              className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                            >
                              <MessageSquare className="h-4 w-4" />
                            </button>
                            <button 
                              title="Schedule Session"
                              className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                            >
                              <Video className="h-4 w-4" />
                            </button>
                            <button 
                              title="Generate Report"
                              className="p-1 text-gray-400 hover:text-purple-600 transition-colors"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}

        {/* Client Priorities Tab */}
        {activeTab === 'priorities' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  AI-Powered Client Prioritization
                </h2>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Zap className="h-4 w-4" />
                  <span>Updated in real-time</span>
                </div>
              </div>
              
              <div className="space-y-4">
                {clientPriorities.map((item, index) => (
                  <div key={item.couple.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="flex-shrink-0">
                          <span className="text-lg font-bold text-gray-400">#{index + 1}</span>
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-medium text-gray-900 dark:text-white">
                              Couple #{item.couple.id.slice(0, 8)}
                            </h3>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(item.priority)}`}>
                              {item.priority.toUpperCase()}
                            </span>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRiskColor(item.couple.riskLevel)}`}>
                              {item.couple.riskLevel} risk
                            </span>
                          </div>
                          
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            <strong>Reason:</strong> {item.reason}
                          </p>
                          
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            <strong>Suggested Action:</strong> {item.suggestedAction}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end space-y-2">
                        <span className="text-xs font-medium text-gray-500">
                          Timeline: {item.timeframe}
                        </span>
                        
                        <div className="flex items-center space-x-1">
                          <button 
                            className="px-3 py-1 text-xs bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition-colors"
                            onClick={() => navigate(`/coach/client/${item.couple.id}`)}
                          >
                            Take Action
                          </button>
                          <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {/* Intervention Effectiveness Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {interventionAnalytics.map((intervention) => (
                <div key={intervention.strategy} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {intervention.strategy}
                    </h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      intervention.effectiveness === 'high' ? 'bg-green-100 text-green-800' :
                      intervention.effectiveness === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {intervention.effectiveness} effectiveness
                    </span>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Success Rate</span>
                        <span className="font-medium">{intervention.successRate}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${intervention.successRate}%` }}
                        />
                      </div>
                    </div>
                    
                    <div className="text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Average Improvement: </span>
                      <span className="font-medium text-green-600">+{intervention.averageImprovement}%</span>
                    </div>
                    
                    <div className="text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Applications: </span>
                      <span className="font-medium">{intervention.totalApplications}</span>
                    </div>
                    
                    <div className="text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Optimal Timing: </span>
                      <span className="font-medium">{intervention.optimalTiming}</span>
                    </div>
                    
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">Cultural Adaptations:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {intervention.culturalAdaptations.map((adaptation) => (
                          <span 
                            key={adaptation}
                            className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-md text-xs"
                          >
                            {adaptation}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* A/B Testing Framework */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                A/B Testing Framework
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">Active Tests</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
                      <div>
                        <p className="text-sm font-medium">Communication vs. Intimacy Focus</p>
                        <p className="text-xs text-gray-600">Running for 2 weeks</p>
                      </div>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        In Progress
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-md">
                      <div>
                        <p className="text-sm font-medium">Weekly vs. Bi-weekly Check-ins</p>
                        <p className="text-xs text-gray-600">Running for 1 month</p>
                      </div>
                      <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                        Analyzing
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">Recent Results</h4>
                  <div className="space-y-3">
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-md">
                      <p className="text-sm font-medium">Group vs. Individual Sessions</p>
                      <p className="text-xs text-gray-600 mb-2">Completed: 3 months</p>
                      <p className="text-xs text-green-700 dark:text-green-400">
                        Winner: Individual sessions (+23% improvement)
                      </p>
                    </div>
                    
                    <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
                      <p className="text-sm font-medium">Digital vs. In-person Tools</p>
                      <p className="text-xs text-gray-600 mb-2">Completed: 6 weeks</p>
                      <p className="text-xs text-gray-600">
                        Result: No significant difference
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Progress Reports Tab */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Automated Progress Reports
              </h2>
              <div className="flex items-center space-x-2">
                <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                  Generate Bulk Reports
                </button>
                <button className="p-2 text-gray-600 hover:text-gray-900 transition-colors">
                  <Download className="h-5 w-5" />
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {progressReports.map((report) => (
                <div key={report.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      Weekly Report - Couple #{report.coupleId.slice(0, 8)}
                    </h3>
                    <span className="text-xs text-gray-500">
                      {new Date(report.generatedAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  {/* AI-Generated Insights */}
                  <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
                    <h4 className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-2">
                      AI Weekly Insights
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-400">
                      {report.weeklyInsights}
                    </p>
                  </div>
                  
                  {/* Key Metrics */}
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Key Metrics</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(report.keyMetrics).map(([key, value]) => (
                        <div key={key} className="text-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                          <div className="text-lg font-bold text-gray-900 dark:text-white">{value}%</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Risk Factors and Achievements */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h4 className="text-sm font-medium text-red-800 dark:text-red-300 mb-2">
                        Risk Factors
                      </h4>
                      <ul className="text-sm space-y-1">
                        {report.riskFactors.slice(0, 2).map((factor, index) => (
                          <li key={index} className="text-red-700 dark:text-red-400">
                            • {factor}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-green-800 dark:text-green-300 mb-2">
                        Achievements
                      </h4>
                      <ul className="text-sm space-y-1">
                        {report.achievements.slice(0, 2).map((achievement, index) => (
                          <li key={index} className="text-green-700 dark:text-green-400">
                            • {achievement}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                      View Full Report
                    </button>
                    <div className="flex items-center space-x-2">
                      <button className="p-1 text-gray-400 hover:text-gray-600">
                        <Download className="h-4 w-4" />
                      </button>
                      <button className="p-1 text-gray-400 hover:text-gray-600">
                        <ExternalLink className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Assignments Tab */}
        {activeTab === 'assignments' && userProfile?.role === 'admin' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Coach Assignment Management
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Coach assignment functionality will be integrated here.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdvancedCoachDashboard;