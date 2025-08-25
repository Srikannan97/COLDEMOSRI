import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  TrendingUp, 
  TrendingDown,
  BarChart3, 
  PieChart, 
  Calendar,
  Clock,
  DollarSign,
  Heart,
  Star,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Settings,
  Download,
  Filter,
  Search,
  Briefcase,
  MessageSquare,
  Eye,
  Target,
  Lightbulb,
  Brain,
  Shield,
  Database,
  Zap,
  Globe,
  RefreshCw,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  FileText,
  Activity
} from 'lucide-react';
import { supabase } from '../../lib/database';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';

// Types and Interfaces
interface SystemAnalytics {
  users: {
    total: number;
    active: number;
    new: number;
    churn: number;
  };
  platform: {
    totalSessions: number;
    avgSessionDuration: number;
    bounceRate: number;
    featureAdoptionRate: number;
  };
  revenue: {
    mrr: number;
    arr: number;
    ltv: number;
    cac: number;
  };
  engagement: {
    dailyActiveUsers: number;
    weeklyActiveUsers: number;
    monthlyActiveUsers: number;
    retentionRate: number;
  };
}

interface CoachPerformance {
  id: string;
  name: string;
  clientCount: number;
  satisfactionScore: number;
  workloadPercentage: number;
  completedTasks: number;
  pendingTasks: number;
  avgResponseTime: number;
  specializations: string[];
  performanceTrend: 'up' | 'down' | 'stable';
  developmentAreas: string[];
  strengths: string[];
}

interface ContentMetrics {
  assessmentQuestions: {
    total: number;
    active: number;
    abtestVariants: number;
    conversionRates: Record<string, number>;
    effectivenessRatings: Record<string, number>;
  };
  coachingTasks: {
    total: number;
    completionRate: number;
    avgRating: number;
    categories: Record<string, number>;
  };
  spiritualContent: {
    uploadCount: number;
    analysisCompletionRate: number;
    insightAccuracy: number;
    userSatisfaction: number;
  };
  resources: {
    totalViews: number;
    downloadCount: number;
    shareCount: number;
    ratingDistribution: Record<string, number>;
  };
}

interface UserJourney {
  stage: string;
  userCount: number;
  conversionRate: number;
  avgTimeInStage: number;
  dropoffRate: number;
  nextStageActions: string[];
  optimizationOpportunities: string[];
}

interface BusinessIntelligence {
  predictiveAnalytics: {
    churnPrediction: { userId: string; riskScore: number; factors: string[] }[];
    revenueProjection: { month: string; projected: number; actual?: number }[];
    featureUsage: { feature: string; adoptionRate: number; trend: string }[];
  };
  marketingInsights: {
    acquisitionChannels: Record<string, { count: number; cost: number; quality: number }>;
    campaignPerformance: { campaign: string; roi: number; conversions: number }[];
    customerSegments: { segment: string; size: number; value: number; growth: number }[];
  };
  operationalMetrics: {
    systemHealth: { component: string; status: string; uptime: number }[];
    performance: { metric: string; value: number; threshold: number; trend: string }[];
    costs: { service: string; monthlyCost: number; trend: string }[];
  };
}

// Main Component
export default function ComprehensiveAdminDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  
  // State for different data sections
  const [systemAnalytics, setSystemAnalytics] = useState<SystemAnalytics | null>(null);
  const [coachPerformance, setCoachPerformance] = useState<CoachPerformance[]>([]);
  const [contentMetrics, setContentMetrics] = useState<ContentMetrics | null>(null);
  const [userJourneys, setUserJourneys] = useState<UserJourney[]>([]);
  const [businessIntelligence, setBusinessIntelligence] = useState<BusinessIntelligence | null>(null);
  
  // Filters and controls
  const [dateRange, setDateRange] = useState('30d');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCoach, setSelectedCoach] = useState<string>('all');
  const [refreshInterval, setRefreshInterval] = useState(300000); // 5 minutes
  
  // Auto-refresh
  useEffect(() => {
    const interval = setInterval(() => {
      refreshDashboardData();
    }, refreshInterval);
    
    return () => clearInterval(interval);
  }, [refreshInterval]);

  // Initial data load
  useEffect(() => {
    loadDashboardData();
  }, [dateRange]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadSystemAnalytics(),
        loadCoachPerformance(),
        loadContentMetrics(),
        loadUserJourneys(),
        loadBusinessIntelligence()
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const refreshDashboardData = async () => {
    // Run hooks for data aggregation
    try {
      // Parallel data refresh without blocking UI
      Promise.all([
        loadSystemAnalytics(),
        loadCoachPerformance(),
        loadContentMetrics(),
        loadUserJourneys(),
        loadBusinessIntelligence()
      ]);
    } catch (err) {
      console.warn('Background refresh failed:', err);
    }
  };

  const loadSystemAnalytics = async () => {
    // Simulate comprehensive system analytics loading
    // In real implementation, this would call multiple Supabase queries
    const mockAnalytics: SystemAnalytics = {
      users: {
        total: 2847,
        active: 1923,
        new: 147,
        churn: 23
      },
      platform: {
        totalSessions: 8392,
        avgSessionDuration: 1247, // seconds
        bounceRate: 0.23,
        featureAdoptionRate: 0.67
      },
      revenue: {
        mrr: 24750,
        arr: 297000,
        ltv: 1847,
        cac: 89
      },
      engagement: {
        dailyActiveUsers: 487,
        weeklyActiveUsers: 1204,
        monthlyActiveUsers: 1923,
        retentionRate: 0.78
      }
    };
    setSystemAnalytics(mockAnalytics);
  };

  const loadCoachPerformance = async () => {
    // Simulate coach performance data loading
    const mockCoaches: CoachPerformance[] = [
      {
        id: '1',
        name: 'Dr. Sarah Wilson',
        clientCount: 23,
        satisfactionScore: 4.8,
        workloadPercentage: 85,
        completedTasks: 147,
        pendingTasks: 12,
        avgResponseTime: 2.3,
        specializations: ['Conflict Resolution', 'Communication'],
        performanceTrend: 'up',
        developmentAreas: ['Time Management'],
        strengths: ['Client Rapport', 'Session Effectiveness']
      },
      {
        id: '2',
        name: 'Dr. Michael Chen',
        clientCount: 19,
        satisfactionScore: 4.6,
        workloadPercentage: 72,
        completedTasks: 134,
        pendingTasks: 8,
        avgResponseTime: 3.1,
        specializations: ['Intimacy', 'Trust Building'],
        performanceTrend: 'stable',
        developmentAreas: ['Technology Integration'],
        strengths: ['Empathy', 'Results-Oriented']
      }
    ];
    setCoachPerformance(mockCoaches);
  };

  const loadContentMetrics = async () => {
    // Simulate content management metrics
    const mockContent: ContentMetrics = {
      assessmentQuestions: {
        total: 157,
        active: 134,
        abtestVariants: 23,
        conversionRates: {
          'original': 0.78,
          'variant_a': 0.82,
          'variant_b': 0.75
        },
        effectivenessRatings: {
          'communication': 4.6,
          'trust': 4.4,
          'intimacy': 4.7
        }
      },
      coachingTasks: {
        total: 492,
        completionRate: 0.84,
        avgRating: 4.5,
        categories: {
          'communication': 123,
          'conflict': 87,
          'intimacy': 98,
          'trust': 184
        }
      },
      spiritualContent: {
        uploadCount: 1247,
        analysisCompletionRate: 0.91,
        insightAccuracy: 0.87,
        userSatisfaction: 4.3
      },
      resources: {
        totalViews: 18743,
        downloadCount: 3847,
        shareCount: 1204,
        ratingDistribution: {
          '5': 0.62,
          '4': 0.23,
          '3': 0.11,
          '2': 0.03,
          '1': 0.01
        }
      }
    };
    setContentMetrics(mockContent);
  };

  const loadUserJourneys = async () => {
    // Simulate user journey analytics
    const mockJourneys: UserJourney[] = [
      {
        stage: 'Registration',
        userCount: 1247,
        conversionRate: 0.78,
        avgTimeInStage: 3.2,
        dropoffRate: 0.22,
        nextStageActions: ['Complete Profile', 'Take Assessment'],
        optimizationOpportunities: ['Simplify onboarding', 'Add progress indicators']
      },
      {
        stage: 'Profile Completion',
        userCount: 973,
        conversionRate: 0.84,
        avgTimeInStage: 8.7,
        dropoffRate: 0.16,
        nextStageActions: ['Upload Spiritual Data', 'Set Preferences'],
        optimizationOpportunities: ['Guided tour', 'Incentivize completion']
      },
      {
        stage: 'Assessment',
        userCount: 817,
        conversionRate: 0.92,
        avgTimeInStage: 15.3,
        dropoffRate: 0.08,
        nextStageActions: ['View Results', 'Match with Coach'],
        optimizationOpportunities: ['Progress saving', 'Better instructions']
      }
    ];
    setUserJourneys(mockJourneys);
  };

  const loadBusinessIntelligence = async () => {
    // Simulate business intelligence data
    const mockBI: BusinessIntelligence = {
      predictiveAnalytics: {
        churnPrediction: [
          { userId: 'u1', riskScore: 0.87, factors: ['Low engagement', 'Support tickets'] },
          { userId: 'u2', riskScore: 0.73, factors: ['Subscription issues', 'Feature confusion'] }
        ],
        revenueProjection: [
          { month: 'Jan', projected: 25000, actual: 24750 },
          { month: 'Feb', projected: 26500, actual: 26200 },
          { month: 'Mar', projected: 28000 }
        ],
        featureUsage: [
          { feature: 'Spiritual Analysis', adoptionRate: 0.67, trend: 'up' },
          { feature: 'Coach Messaging', adoptionRate: 0.84, trend: 'stable' }
        ]
      },
      marketingInsights: {
        acquisitionChannels: {
          'Organic Search': { count: 487, cost: 0, quality: 8.2 },
          'Social Media': { count: 234, cost: 1247, quality: 6.8 },
          'Referrals': { count: 123, cost: 347, quality: 9.1 }
        },
        campaignPerformance: [
          { campaign: 'Valentine Special', roi: 3.2, conversions: 84 },
          { campaign: 'Spring Wellness', roi: 2.7, conversions: 67 }
        ],
        customerSegments: [
          { segment: 'New Couples', size: 847, value: 89, growth: 0.23 },
          { segment: 'Established Relationships', size: 1204, value: 147, growth: 0.15 }
        ]
      },
      operationalMetrics: {
        systemHealth: [
          { component: 'Database', status: 'healthy', uptime: 99.9 },
          { component: 'API', status: 'healthy', uptime: 99.7 },
          { component: 'Storage', status: 'warning', uptime: 98.2 }
        ],
        performance: [
          { metric: 'Response Time', value: 247, threshold: 500, trend: 'improving' },
          { metric: 'Error Rate', value: 0.02, threshold: 0.05, trend: 'stable' }
        ],
        costs: [
          { service: 'Supabase', monthlyCost: 1247, trend: 'increasing' },
          { service: 'Vercel', monthlyCost: 347, trend: 'stable' }
        ]
      }
    };
    setBusinessIntelligence(mockBI);
  };

  // Utility functions
  const formatCurrency = (amount: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

  const formatNumber = (num: number) => 
    new Intl.NumberFormat('en-US').format(num);

  const formatPercentage = (decimal: number) => 
    `${(decimal * 100).toFixed(1)}%`;

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    return `${minutes}m ${seconds % 60}s`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600';
      case 'warning': return 'text-yellow-600';
      case 'error': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-red-500" />;
      default: return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-300 rounded-lg"></div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-64 bg-gray-300 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Shield className="h-8 w-8 text-indigo-600" />
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                  <SelectItem value="1y">Last year</SelectItem>
                </SelectContent>
              </Select>
              
              <Button
                variant="outline"
                size="sm"
                onClick={refreshDashboardData}
                className="flex items-center space-x-2"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Refresh</span>
              </Button>
              
              <Button variant="outline" size="sm" className="flex items-center space-x-2">
                <Download className="h-4 w-4" />
                <span>Export</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="coaches">Coaches</TabsTrigger>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="intelligence">Intelligence</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            {systemAnalytics && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatNumber(systemAnalytics.users.total)}</div>
                    <p className="text-xs text-muted-foreground">
                      +{systemAnalytics.users.new} new this period
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(systemAnalytics.revenue.mrr)}</div>
                    <p className="text-xs text-muted-foreground">
                      ARR: {formatCurrency(systemAnalytics.revenue.arr)}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatNumber(systemAnalytics.users.active)}</div>
                    <p className="text-xs text-muted-foreground">
                      {formatPercentage(systemAnalytics.users.active / systemAnalytics.users.total)} of total
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Retention Rate</CardTitle>
                    <Heart className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatPercentage(systemAnalytics.engagement.retentionRate)}</div>
                    <p className="text-xs text-muted-foreground">
                      {systemAnalytics.users.churn} churned users
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Button className="flex items-center space-x-2 h-auto py-4">
                    <Users className="h-5 w-5" />
                    <span>User Management</span>
                  </Button>
                  <Button variant="outline" className="flex items-center space-x-2 h-auto py-4">
                    <Briefcase className="h-5 w-5" />
                    <span>Coach Assignment</span>
                  </Button>
                  <Button variant="outline" className="flex items-center space-x-2 h-auto py-4">
                    <FileText className="h-5 w-5" />
                    <span>Content Review</span>
                  </Button>
                  <Button variant="outline" className="flex items-center space-x-2 h-auto py-4">
                    <Settings className="h-5 w-5" />
                    <span>System Settings</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* System Health */}
            {businessIntelligence && (
              <Card>
                <CardHeader>
                  <CardTitle>System Health</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {businessIntelligence.operationalMetrics.systemHealth.map((component) => (
                      <div key={component.component} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-3 h-3 rounded-full ${
                            component.status === 'healthy' ? 'bg-green-500' :
                            component.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                          }`} />
                          <span className="font-medium">{component.component}</span>
                        </div>
                        <div className="text-right">
                          <div className={`text-sm font-medium ${getStatusColor(component.status)}`}>
                            {component.status.toUpperCase()}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {component.uptime}% uptime
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            {/* User Journey Analytics */}
            <Card>
              <CardHeader>
                <CardTitle>User Journey Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {userJourneys.map((journey, index) => (
                    <div key={journey.stage} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-medium">{journey.stage}</h3>
                        <Badge variant={journey.conversionRate > 0.8 ? 'default' : 'secondary'}>
                          {formatPercentage(journey.conversionRate)} conversion
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                        <div>
                          <div className="text-2xl font-bold">{formatNumber(journey.userCount)}</div>
                          <div className="text-xs text-muted-foreground">Users in stage</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold">{journey.avgTimeInStage}d</div>
                          <div className="text-xs text-muted-foreground">Avg time in stage</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-red-600">
                            {formatPercentage(journey.dropoffRate)}
                          </div>
                          <div className="text-xs text-muted-foreground">Drop-off rate</div>
                        </div>
                      </div>
                      
                      <Progress value={journey.conversionRate * 100} className="mb-3" />
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="font-medium mb-2">Next Stage Actions:</div>
                          <ul className="space-y-1">
                            {journey.nextStageActions.map((action, i) => (
                              <li key={i} className="flex items-center space-x-2">
                                <ChevronRight className="h-3 w-3" />
                                <span>{action}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="font-medium mb-2">Optimization Opportunities:</div>
                          <ul className="space-y-1">
                            {journey.optimizationOpportunities.map((opportunity, i) => (
                              <li key={i} className="flex items-center space-x-2">
                                <Lightbulb className="h-3 w-3" />
                                <span>{opportunity}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Platform Usage Metrics */}
            {systemAnalytics && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Engagement Metrics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span>Daily Active Users</span>
                        <span className="font-bold">{formatNumber(systemAnalytics.engagement.dailyActiveUsers)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Weekly Active Users</span>
                        <span className="font-bold">{formatNumber(systemAnalytics.engagement.weeklyActiveUsers)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Monthly Active Users</span>
                        <span className="font-bold">{formatNumber(systemAnalytics.engagement.monthlyActiveUsers)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Avg Session Duration</span>
                        <span className="font-bold">{formatTime(systemAnalytics.platform.avgSessionDuration)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Bounce Rate</span>
                        <span className="font-bold">{formatPercentage(systemAnalytics.platform.bounceRate)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Revenue Metrics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span>Customer Lifetime Value</span>
                        <span className="font-bold">{formatCurrency(systemAnalytics.revenue.ltv)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Customer Acquisition Cost</span>
                        <span className="font-bold">{formatCurrency(systemAnalytics.revenue.cac)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>LTV / CAC Ratio</span>
                        <span className="font-bold">
                          {(systemAnalytics.revenue.ltv / systemAnalytics.revenue.cac).toFixed(1)}x
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Monthly Recurring Revenue</span>
                        <span className="font-bold">{formatCurrency(systemAnalytics.revenue.mrr)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Annual Recurring Revenue</span>
                        <span className="font-bold">{formatCurrency(systemAnalytics.revenue.arr)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          {/* Coaches Tab */}
          <TabsContent value="coaches" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Coach Performance Management</CardTitle>
                <div className="flex items-center space-x-2">
                  <Select value={selectedCoach} onValueChange={setSelectedCoach}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Select coach" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Coaches</SelectItem>
                      {coachPerformance.map((coach) => (
                        <SelectItem key={coach.id} value={coach.id}>
                          {coach.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {coachPerformance.map((coach) => (
                    <div key={coach.id} className="border rounded-lg p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-semibold">{coach.name}</h3>
                          <div className="flex items-center space-x-4 mt-2">
                            <Badge variant="outline">{coach.clientCount} clients</Badge>
                            <div className="flex items-center space-x-1">
                              <Star className="h-4 w-4 text-yellow-500" />
                              <span>{coach.satisfactionScore.toFixed(1)}</span>
                            </div>
                            {getTrendIcon(coach.performanceTrend)}
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-sm text-muted-foreground">Workload</div>
                          <Progress value={coach.workloadPercentage} className="w-24 mt-1" />
                          <div className="text-xs text-muted-foreground mt-1">
                            {coach.workloadPercentage}%
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <div className="text-2xl font-bold text-green-600">{coach.completedTasks}</div>
                          <div className="text-xs text-muted-foreground">Completed Tasks</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-orange-600">{coach.pendingTasks}</div>
                          <div className="text-xs text-muted-foreground">Pending Tasks</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold">{coach.avgResponseTime}h</div>
                          <div className="text-xs text-muted-foreground">Avg Response Time</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold">{coach.specializations.length}</div>
                          <div className="text-xs text-muted-foreground">Specializations</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <div className="font-medium mb-2">Specializations</div>
                          <div className="flex flex-wrap gap-2">
                            {coach.specializations.map((spec) => (
                              <Badge key={spec} variant="secondary">{spec}</Badge>
                            ))}
                          </div>
                        </div>
                        
                        <div>
                          <div className="font-medium mb-2">Strengths</div>
                          <ul className="space-y-1 text-sm">
                            {coach.strengths.map((strength, i) => (
                              <li key={i} className="flex items-center space-x-2">
                                <CheckCircle className="h-3 w-3 text-green-500" />
                                <span>{strength}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div>
                          <div className="font-medium mb-2">Development Areas</div>
                          <ul className="space-y-1 text-sm">
                            {coach.developmentAreas.map((area, i) => (
                              <li key={i} className="flex items-center space-x-2">
                                <Target className="h-3 w-3 text-blue-500" />
                                <span>{area}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Content Tab */}
          <TabsContent value="content" className="space-y-6">
            {contentMetrics && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Assessment Questions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span>Total Questions</span>
                        <span className="font-bold">{contentMetrics.assessmentQuestions.total}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Active Questions</span>
                        <span className="font-bold">{contentMetrics.assessmentQuestions.active}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>A/B Test Variants</span>
                        <span className="font-bold">{contentMetrics.assessmentQuestions.abtestVariants}</span>
                      </div>
                      
                      <div className="pt-4">
                        <div className="font-medium mb-2">Conversion Rates by Variant</div>
                        {Object.entries(contentMetrics.assessmentQuestions.conversionRates).map(([variant, rate]) => (
                          <div key={variant} className="flex justify-between mb-2">
                            <span className="capitalize">{variant.replace('_', ' ')}</span>
                            <span className="font-bold">{formatPercentage(rate)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Coaching Tasks Library</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span>Total Tasks</span>
                        <span className="font-bold">{contentMetrics.coachingTasks.total}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Completion Rate</span>
                        <span className="font-bold">{formatPercentage(contentMetrics.coachingTasks.completionRate)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Average Rating</span>
                        <span className="font-bold">{contentMetrics.coachingTasks.avgRating.toFixed(1)}</span>
                      </div>
                      
                      <div className="pt-4">
                        <div className="font-medium mb-2">Tasks by Category</div>
                        {Object.entries(contentMetrics.coachingTasks.categories).map(([category, count]) => (
                          <div key={category} className="flex justify-between mb-2">
                            <span className="capitalize">{category}</span>
                            <span className="font-bold">{count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Spiritual Content</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span>Total Uploads</span>
                        <span className="font-bold">{formatNumber(contentMetrics.spiritualContent.uploadCount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Analysis Completion</span>
                        <span className="font-bold">{formatPercentage(contentMetrics.spiritualContent.analysisCompletionRate)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Insight Accuracy</span>
                        <span className="font-bold">{formatPercentage(contentMetrics.spiritualContent.insightAccuracy)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>User Satisfaction</span>
                        <span className="font-bold">{contentMetrics.spiritualContent.userSatisfaction.toFixed(1)}/5</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Resource Library</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span>Total Views</span>
                        <span className="font-bold">{formatNumber(contentMetrics.resources.totalViews)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Downloads</span>
                        <span className="font-bold">{formatNumber(contentMetrics.resources.downloadCount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shares</span>
                        <span className="font-bold">{formatNumber(contentMetrics.resources.shareCount)}</span>
                      </div>
                      
                      <div className="pt-4">
                        <div className="font-medium mb-2">Rating Distribution</div>
                        {Object.entries(contentMetrics.resources.ratingDistribution).map(([rating, percentage]) => (
                          <div key={rating} className="flex items-center space-x-2 mb-2">
                            <span>{rating} stars</span>
                            <Progress value={percentage * 100} className="flex-1" />
                            <span className="text-xs">{formatPercentage(percentage)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">User Management</h2>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
                <Button>Add User</Button>
              </div>
            </div>

            {/* User Stats */}
            {systemAnalytics && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>User Activity</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="text-3xl font-bold text-green-600">
                          {formatNumber(systemAnalytics.users.active)}
                        </div>
                        <div className="text-sm text-muted-foreground">Active Users</div>
                      </div>
                      <Progress 
                        value={(systemAnalytics.users.active / systemAnalytics.users.total) * 100}
                        className="w-full"
                      />
                      <div className="text-xs text-muted-foreground">
                        {formatPercentage(systemAnalytics.users.active / systemAnalytics.users.total)} of total users
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>New Registrations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="text-3xl font-bold text-blue-600">
                          {formatNumber(systemAnalytics.users.new)}
                        </div>
                        <div className="text-sm text-muted-foreground">This Period</div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <TrendingUp className="h-4 w-4 text-green-500" />
                        <span className="text-sm text-green-600">12% increase</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>User Churn</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="text-3xl font-bold text-red-600">
                          {formatNumber(systemAnalytics.users.churn)}
                        </div>
                        <div className="text-sm text-muted-foreground">Churned Users</div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatPercentage(systemAnalytics.users.churn / systemAnalytics.users.total)} churn rate
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* User Table Placeholder */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Users</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>User table would be implemented here with</p>
                  <p>sorting, filtering, and management actions</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Intelligence Tab */}
          <TabsContent value="intelligence" className="space-y-6">
            {businessIntelligence && (
              <div className="space-y-6">
                {/* Predictive Analytics */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Brain className="h-5 w-5" />
                      <span>Predictive Analytics</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div>
                        <h3 className="font-medium mb-3">Churn Risk Analysis</h3>
                        <div className="space-y-3">
                          {businessIntelligence.predictiveAnalytics.churnPrediction.slice(0, 3).map((prediction) => (
                            <div key={prediction.userId} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                              <div>
                                <div className="font-medium">User {prediction.userId}</div>
                                <div className="text-xs text-muted-foreground">
                                  {prediction.factors.join(', ')}
                                </div>
                              </div>
                              <Badge variant="destructive">
                                {Math.round(prediction.riskScore * 100)}% risk
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="font-medium mb-3">Revenue Projection</h3>
                        <div className="space-y-3">
                          {businessIntelligence.predictiveAnalytics.revenueProjection.map((projection) => (
                            <div key={projection.month} className="flex justify-between">
                              <span>{projection.month}</span>
                              <div className="text-right">
                                <div className="font-medium">{formatCurrency(projection.projected)}</div>
                                {projection.actual && (
                                  <div className="text-xs text-muted-foreground">
                                    Actual: {formatCurrency(projection.actual)}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="font-medium mb-3">Feature Usage Trends</h3>
                        <div className="space-y-3">
                          {businessIntelligence.predictiveAnalytics.featureUsage.map((feature) => (
                            <div key={feature.feature} className="flex items-center justify-between">
                              <span className="text-sm">{feature.feature}</span>
                              <div className="flex items-center space-x-2">
                                <span className="text-sm font-medium">
                                  {formatPercentage(feature.adoptionRate)}
                                </span>
                                {getTrendIcon(feature.trend)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Marketing Insights */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Target className="h-5 w-5" />
                      <span>Marketing Intelligence</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div>
                        <h3 className="font-medium mb-3">Acquisition Channels</h3>
                        <div className="space-y-3">
                          {Object.entries(businessIntelligence.marketingInsights.acquisitionChannels).map(([channel, data]) => (
                            <div key={channel} className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-sm font-medium">{channel}</span>
                                <Badge variant="outline">Quality: {data.quality}/10</Badge>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {data.count} users • {data.cost > 0 ? formatCurrency(data.cost) + ' cost' : 'Free'}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="font-medium mb-3">Campaign Performance</h3>
                        <div className="space-y-3">
                          {businessIntelligence.marketingInsights.campaignPerformance.map((campaign) => (
                            <div key={campaign.campaign} className="flex items-center justify-between">
                              <div>
                                <div className="font-medium text-sm">{campaign.campaign}</div>
                                <div className="text-xs text-muted-foreground">
                                  {campaign.conversions} conversions
                                </div>
                              </div>
                              <Badge variant={campaign.roi > 3 ? 'default' : 'secondary'}>
                                {campaign.roi.toFixed(1)}x ROI
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="font-medium mb-3">Customer Segments</h3>
                        <div className="space-y-3">
                          {businessIntelligence.marketingInsights.customerSegments.map((segment) => (
                            <div key={segment.segment} className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-sm font-medium">{segment.segment}</span>
                                <div className="flex items-center space-x-1">
                                  <TrendingUp className="h-3 w-3 text-green-500" />
                                  <span className="text-xs">{formatPercentage(segment.growth)}</span>
                                </div>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {segment.size} users • {formatCurrency(segment.value)} avg value
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Operational Intelligence */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Database className="h-5 w-5" />
                      <span>Operational Intelligence</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div>
                        <h3 className="font-medium mb-3">Performance Metrics</h3>
                        <div className="space-y-3">
                          {businessIntelligence.operationalMetrics.performance.map((metric) => (
                            <div key={metric.metric} className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-sm">{metric.metric}</span>
                                {getTrendIcon(metric.trend)}
                              </div>
                              <div className="flex items-center space-x-2">
                                <Progress 
                                  value={Math.min((metric.value / metric.threshold) * 100, 100)}
                                  className="flex-1"
                                />
                                <span className="text-xs">
                                  {metric.metric === 'Response Time' ? `${metric.value}ms` : 
                                   metric.metric === 'Error Rate' ? formatPercentage(metric.value) :
                                   metric.value.toString()}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="font-medium mb-3">Cost Analysis</h3>
                        <div className="space-y-3">
                          {businessIntelligence.operationalMetrics.costs.map((cost) => (
                            <div key={cost.service} className="flex items-center justify-between">
                              <span className="text-sm">{cost.service}</span>
                              <div className="text-right">
                                <div className="font-medium">{formatCurrency(cost.monthlyCost)}</div>
                                <div className="flex items-center space-x-1">
                                  {getTrendIcon(cost.trend)}
                                  <span className="text-xs text-muted-foreground">{cost.trend}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="font-medium mb-3">System Recommendations</h3>
                        <div className="space-y-3 text-sm">
                          <div className="flex items-start space-x-2 p-3 bg-blue-50 rounded-lg">
                            <Lightbulb className="h-4 w-4 text-blue-600 mt-0.5" />
                            <div>
                              <div className="font-medium">Optimize Database Queries</div>
                              <div className="text-xs text-muted-foreground">
                                Response time can be improved by 15%
                              </div>
                            </div>
                          </div>
                          <div className="flex items-start space-x-2 p-3 bg-green-50 rounded-lg">
                            <Zap className="h-4 w-4 text-green-600 mt-0.5" />
                            <div>
                              <div className="font-medium">Scale Storage Capacity</div>
                              <div className="text-xs text-muted-foreground">
                                Consider upgrade before reaching 90% capacity
                              </div>
                            </div>
                          </div>
                          <div className="flex items-start space-x-2 p-3 bg-yellow-50 rounded-lg">
                            <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                            <div>
                              <div className="font-medium">Monitor Churn Indicators</div>
                              <div className="text-xs text-muted-foreground">
                                23 users showing early churn signals
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}