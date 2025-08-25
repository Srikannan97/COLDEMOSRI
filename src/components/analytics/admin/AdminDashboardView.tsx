import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  TrendingUp,
  DollarSign,
  Shield,
  Activity,
  AlertTriangle,
  CheckCircle,
  Calendar,
  BarChart3,
  PieChart,
  LineChart,
  Settings,
  Database,
  Server,
  Zap,
  Globe,
  UserCheck,
  Heart,
  Target
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  TimeScale
} from 'chart.js';
import { Line, Bar, Doughnut, Polar } from 'react-chartjs-2';
import 'chartjs-adapter-date-fns';
import { Card } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Progress } from '../../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  TimeScale
);

interface PlatformMetrics {
  total_users: number;
  active_users: number;
  total_couples: number;
  active_couples: number;
  total_coaches: number;
  active_coaches: number;
  total_sessions_completed: number;
  avg_session_duration: number;
  user_satisfaction_score: number;
  platform_uptime: number;
  monthly_revenue: number;
  churn_rate: number;
  new_signups_today: number;
  conversion_rate: number;
}

interface SystemHealth {
  cpu_usage: number;
  memory_usage: number;
  database_performance: number;
  api_response_time: number;
  error_rate: number;
  active_connections: number;
  storage_usage: number;
  backup_status: 'healthy' | 'warning' | 'error';
  last_backup: string;
}

interface UserEngagement {
  daily_active_users: { date: string; count: number }[];
  session_duration_avg: number;
  feature_usage: { feature: string; usage_count: number; growth_rate: number }[];
  user_journey_completion: number;
  support_ticket_volume: number;
  user_feedback_score: number;
}

interface RevenueMetrics {
  mrr: number;
  arr: number;
  ltv: number;
  cac: number;
  payback_period: number;
  revenue_growth: number;
  subscription_breakdown: { plan: string; count: number; revenue: number }[];
  churn_revenue_impact: number;
}

interface AdminDashboardViewProps {
  timeRange: string;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  timeRange
}) => {
  const [platformMetrics, setPlatformMetrics] = useState<PlatformMetrics | null>(null);
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);
  const [userEngagement, setUserEngagement] = useState<UserEngagement | null>(null);
  const [revenueMetrics, setRevenueMetrics] = useState<RevenueMetrics | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'system' | 'revenue' | 'analytics'>('overview');
  const [selectedMetric, setSelectedMetric] = useState('users');
  const [isLoading, setIsLoading] = useState(true);

  // Generate comprehensive mock admin data
  useEffect(() => {
    const generateMockAdminData = () => {
      // Platform metrics
      const platform: PlatformMetrics = {
        total_users: 12847,
        active_users: 8934,
        total_couples: 6423,
        active_couples: 4567,
        total_coaches: 89,
        active_coaches: 73,
        total_sessions_completed: 34521,
        avg_session_duration: 52.3,
        user_satisfaction_score: 4.7,
        platform_uptime: 99.97,
        monthly_revenue: 89430,
        churn_rate: 3.2,
        new_signups_today: 23,
        conversion_rate: 12.8
      };

      setPlatformMetrics(platform);

      // System health
      const system: SystemHealth = {
        cpu_usage: 23.5,
        memory_usage: 67.2,
        database_performance: 94.1,
        api_response_time: 145,
        error_rate: 0.02,
        active_connections: 1247,
        storage_usage: 78.4,
        backup_status: 'healthy',
        last_backup: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
      };

      setSystemHealth(system);

      // User engagement
      const engagement: UserEngagement = {
        daily_active_users: Array.from({ length: 30 }, (_, i) => ({
          date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString(),
          count: Math.floor(8000 + Math.random() * 2000)
        })),
        session_duration_avg: 52.3,
        feature_usage: [
          { feature: 'Progress Tracking', usage_count: 45234, growth_rate: 12.3 },
          { feature: 'Spiritual Insights', usage_count: 32145, growth_rate: 8.7 },
          { feature: 'Messaging', usage_count: 56789, growth_rate: 15.2 },
          { feature: 'Coach Sessions', usage_count: 12453, growth_rate: 22.1 },
          { feature: 'Goal Setting', usage_count: 38967, growth_rate: 9.8 }
        ],
        user_journey_completion: 73.5,
        support_ticket_volume: 123,
        user_feedback_score: 4.6
      };

      setUserEngagement(engagement);

      // Revenue metrics
      const revenue: RevenueMetrics = {
        mrr: 89430,
        arr: 1073160,
        ltv: 1247,
        cac: 89,
        payback_period: 2.3,
        revenue_growth: 18.7,
        subscription_breakdown: [
          { plan: 'Individual Basic', count: 3421, revenue: 20526 },
          { plan: 'Individual Premium', count: 2145, revenue: 32175 },
          { plan: 'Couples Standard', count: 1789, revenue: 26835 },
          { plan: 'Couples Premium', count: 945, revenue: 18900 }
        ],
        churn_revenue_impact: -3847
      };

      setRevenueMetrics(revenue);
      setIsLoading(false);
    };

    generateMockAdminData();
  }, [timeRange]);

  // User growth chart data
  const userGrowthData = useMemo(() => {
    if (!userEngagement) return null;

    return {
      labels: userEngagement.daily_active_users.map(d => 
        new Date(d.date).toLocaleDateString()
      ),
      datasets: [{
        label: 'Daily Active Users',
        data: userEngagement.daily_active_users.map(d => d.count),
        borderColor: '#8B5CF6',
        backgroundColor: '#8B5CF6' + '20',
        borderWidth: 2,
        fill: true,
        tension: 0.4
      }]
    };
  }, [userEngagement]);

  // System health overview
  const systemHealthData = useMemo(() => {
    if (!systemHealth) return null;

    return {
      labels: ['CPU', 'Memory', 'Database', 'Storage'],
      datasets: [{
        label: 'Usage %',
        data: [
          systemHealth.cpu_usage,
          systemHealth.memory_usage,
          100 - systemHealth.database_performance,
          systemHealth.storage_usage
        ],
        backgroundColor: [
          systemHealth.cpu_usage > 80 ? '#EF4444' : systemHealth.cpu_usage > 60 ? '#F59E0B' : '#10B981',
          systemHealth.memory_usage > 80 ? '#EF4444' : systemHealth.memory_usage > 60 ? '#F59E0B' : '#10B981',
          systemHealth.database_performance < 90 ? '#EF4444' : systemHealth.database_performance < 95 ? '#F59E0B' : '#10B981',
          systemHealth.storage_usage > 80 ? '#EF4444' : systemHealth.storage_usage > 60 ? '#F59E0B' : '#10B981'
        ],
        borderWidth: 0
      }]
    };
  }, [systemHealth]);

  // Feature usage distribution
  const featureUsageData = useMemo(() => {
    if (!userEngagement) return null;

    return {
      labels: userEngagement.feature_usage.map(f => f.feature),
      datasets: [{
        data: userEngagement.feature_usage.map(f => f.usage_count),
        backgroundColor: [
          '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'
        ],
        borderWidth: 0
      }]
    };
  }, [userEngagement]);

  // Revenue breakdown
  const revenueBreakdownData = useMemo(() => {
    if (!revenueMetrics) return null;

    return {
      labels: revenueMetrics.subscription_breakdown.map(s => s.plan),
      datasets: [{
        data: revenueMetrics.subscription_breakdown.map(s => s.revenue),
        backgroundColor: ['#8B5CF6', '#06B6D4', '#10B981', '#F59E0B'],
        borderWidth: 0
      }]
    };
  }, [revenueMetrics]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-gray-500 flex items-center gap-2">
          <Shield className="h-5 w-5 animate-pulse" />
          Loading admin dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <Card className="bg-gradient-to-r from-gray-900 via-purple-900 to-violet-900 text-white">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <Shield className="h-6 w-6" />
                Admin Dashboard
              </h2>
              <p className="opacity-90">Platform-wide analytics and system administration</p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold">
                {platformMetrics?.platform_uptime.toFixed(2) || 0}%
              </div>
              <div className="text-sm opacity-80">Platform Uptime</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-blue-600">
                {platformMetrics?.total_users.toLocaleString() || 0}
              </p>
              <p className="text-xs text-green-600">
                +{platformMetrics?.new_signups_today || 0} today
              </p>
            </div>
            <Users className="h-8 w-8 text-blue-500" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Couples</p>
              <p className="text-2xl font-bold text-pink-600">
                {platformMetrics?.active_couples.toLocaleString() || 0}
              </p>
              <p className="text-xs text-gray-500">
                of {platformMetrics?.total_couples.toLocaleString()}
              </p>
            </div>
            <Heart className="h-8 w-8 text-pink-500" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Coaches</p>
              <p className="text-2xl font-bold text-purple-600">
                {platformMetrics?.active_coaches || 0}
              </p>
              <p className="text-xs text-gray-500">
                of {platformMetrics?.total_coaches}
              </p>
            </div>
            <UserCheck className="h-8 w-8 text-purple-500" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Monthly Revenue</p>
              <p className="text-2xl font-bold text-green-600">
                ${platformMetrics?.monthly_revenue.toLocaleString() || 0}
              </p>
              <p className="text-xs text-green-600">
                +{revenueMetrics?.revenue_growth.toFixed(1)}%
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-green-500" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Satisfaction</p>
              <p className="text-2xl font-bold text-yellow-600">
                {platformMetrics?.user_satisfaction_score.toFixed(1) || 0}/5
              </p>
              <p className="text-xs text-gray-500">User rating</p>
            </div>
            <Target className="h-8 w-8 text-yellow-500" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Conversion</p>
              <p className="text-2xl font-bold text-indigo-600">
                {platformMetrics?.conversion_rate.toFixed(1) || 0}%
              </p>
              <p className="text-xs text-gray-500">Signup to paid</p>
            </div>
            <TrendingUp className="h-8 w-8 text-indigo-500" />
          </div>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Users
          </TabsTrigger>
          <TabsTrigger value="system" className="flex items-center gap-2">
            <Server className="h-4 w-4" />
            System
          </TabsTrigger>
          <TabsTrigger value="revenue" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Revenue
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* User Growth Trend */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">User Growth Trend</h3>
                <div className="h-64">
                  {userGrowthData && (
                    <Line
                      data={userGrowthData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false }
                        },
                        scales: {
                          x: {
                            display: false
                          },
                          y: {
                            beginAtZero: false,
                            title: {
                              display: true,
                              text: 'Active Users'
                            }
                          }
                        }
                      }}
                    />
                  )}
                </div>
              </div>
            </Card>

            {/* System Health Overview */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">System Health</h3>
                <div className="h-64">
                  {systemHealthData && (
                    <Doughnut
                      data={systemHealthData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'bottom' as const
                          }
                        }
                      }}
                    />
                  )}
                </div>
              </div>
            </Card>
          </div>

          {/* Critical Alerts */}
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-500" />
                System Alerts & Notifications
              </h3>
              <div className="space-y-3">
                {systemHealth?.memory_usage && systemHealth.memory_usage > 80 && (
                  <div className="flex items-center gap-3 p-3 bg-red-50 border-l-4 border-red-500 rounded">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <div>
                      <h4 className="font-medium text-red-800">High Memory Usage</h4>
                      <p className="text-sm text-red-600">
                        Memory usage at {systemHealth.memory_usage.toFixed(1)}% - consider scaling
                      </p>
                    </div>
                  </div>
                )}

                {systemHealth?.error_rate && systemHealth.error_rate > 0.1 && (
                  <div className="flex items-center gap-3 p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded">
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    <div>
                      <h4 className="font-medium text-yellow-800">Elevated Error Rate</h4>
                      <p className="text-sm text-yellow-600">
                        Error rate at {systemHealth.error_rate.toFixed(3)}% - monitoring required
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-3 bg-green-50 border-l-4 border-green-500 rounded">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <div>
                    <h4 className="font-medium text-green-800">System Healthy</h4>
                    <p className="text-sm text-green-600">
                      All core systems operating normally. Last backup: {
                        systemHealth ? new Date(systemHealth.last_backup).toLocaleString() : 'Unknown'
                      }
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Feature Usage */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Feature Usage Distribution</h3>
                <div className="h-64">
                  {featureUsageData && (
                    <Polar
                      data={featureUsageData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'bottom' as const
                          }
                        }
                      }}
                    />
                  )}
                </div>
              </div>
            </Card>

            {/* User Engagement Metrics */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Engagement Metrics</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Avg Session Duration</span>
                    <span className="font-bold">{userEngagement?.session_duration_avg.toFixed(1)} min</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span>User Journey Completion</span>
                    <div className="flex items-center gap-2">
                      <Progress value={userEngagement?.user_journey_completion || 0} className="w-20" />
                      <span className="font-bold">{userEngagement?.user_journey_completion.toFixed(1)}%</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Support Tickets (Open)</span>
                    <Badge variant={
                      (userEngagement?.support_ticket_volume || 0) > 150 ? 'destructive' : 'secondary'
                    }>
                      {userEngagement?.support_ticket_volume}
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>User Feedback Score</span>
                    <span className="font-bold">{userEngagement?.user_feedback_score.toFixed(1)}/5.0</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Churn Rate</span>
                    <Badge variant={
                      (platformMetrics?.churn_rate || 0) > 5 ? 'destructive' : 'secondary'
                    }>
                      {platformMetrics?.churn_rate.toFixed(1)}%
                    </Badge>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Feature Growth Analysis */}
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Feature Growth Analysis</h3>
              <div className="grid gap-4">
                {userEngagement?.feature_usage.map((feature, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium">{feature.feature}</h4>
                      <p className="text-sm text-gray-600">
                        {feature.usage_count.toLocaleString()} total uses
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge 
                        variant={feature.growth_rate > 15 ? 'default' : feature.growth_rate > 5 ? 'secondary' : 'outline'}
                      >
                        {feature.growth_rate > 0 ? '+' : ''}{feature.growth_rate.toFixed(1)}%
                      </Badge>
                      <p className="text-xs text-gray-500 mt-1">Growth rate</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* System Tab */}
        <TabsContent value="system" className="space-y-6">
          {/* System Status Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">CPU Usage</p>
                  <p className="text-2xl font-bold">{systemHealth?.cpu_usage.toFixed(1)}%</p>
                </div>
                <div className={`w-3 h-3 rounded-full ${
                  (systemHealth?.cpu_usage || 0) > 80 ? 'bg-red-500' : 
                  (systemHealth?.cpu_usage || 0) > 60 ? 'bg-yellow-500' : 'bg-green-500'
                }`} />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Memory Usage</p>
                  <p className="text-2xl font-bold">{systemHealth?.memory_usage.toFixed(1)}%</p>
                </div>
                <div className={`w-3 h-3 rounded-full ${
                  (systemHealth?.memory_usage || 0) > 80 ? 'bg-red-500' : 
                  (systemHealth?.memory_usage || 0) > 60 ? 'bg-yellow-500' : 'bg-green-500'
                }`} />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">DB Performance</p>
                  <p className="text-2xl font-bold">{systemHealth?.database_performance.toFixed(1)}%</p>
                </div>
                <div className={`w-3 h-3 rounded-full ${
                  (systemHealth?.database_performance || 0) < 90 ? 'bg-red-500' : 
                  (systemHealth?.database_performance || 0) < 95 ? 'bg-yellow-500' : 'bg-green-500'
                }`} />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">API Response</p>
                  <p className="text-2xl font-bold">{systemHealth?.api_response_time}ms</p>
                </div>
                <div className={`w-3 h-3 rounded-full ${
                  (systemHealth?.api_response_time || 0) > 500 ? 'bg-red-500' : 
                  (systemHealth?.api_response_time || 0) > 200 ? 'bg-yellow-500' : 'bg-green-500'
                }`} />
              </div>
            </Card>
          </div>

          {/* System Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Server className="h-5 w-5" />
                  Infrastructure Status
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Active Connections</span>
                    <span className="font-medium">{systemHealth?.active_connections.toLocaleString()}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span>Storage Usage</span>
                    <div className="flex items-center gap-2">
                      <Progress value={systemHealth?.storage_usage || 0} className="w-20" />
                      <span className="font-medium">{systemHealth?.storage_usage.toFixed(1)}%</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Error Rate</span>
                    <Badge variant={
                      (systemHealth?.error_rate || 0) > 0.1 ? 'destructive' : 'secondary'
                    }>
                      {systemHealth?.error_rate.toFixed(3)}%
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Backup Status</span>
                    <Badge variant={
                      systemHealth?.backup_status === 'healthy' ? 'default' :
                      systemHealth?.backup_status === 'warning' ? 'secondary' : 'destructive'
                    }>
                      {systemHealth?.backup_status}
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Last Backup</span>
                    <span className="text-sm text-gray-600">
                      {systemHealth ? new Date(systemHealth.last_backup).toLocaleString() : 'Unknown'}
                    </span>
                  </div>
                </div>
              </div>
            </Card>

            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Database Metrics
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Query Performance</span>
                    <div className="flex items-center gap-2">
                      <Progress value={systemHealth?.database_performance || 0} className="w-20" />
                      <span className="font-medium">{systemHealth?.database_performance.toFixed(1)}%</span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span>Connection Pool</span>
                    <span className="font-medium">85% utilized</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Cache Hit Rate</span>
                    <span className="font-medium">94.7%</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Avg Query Time</span>
                    <span className="font-medium">12.3ms</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Slow Queries</span>
                    <Badge variant="secondary">3</Badge>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* Revenue Tab */}
        <TabsContent value="revenue" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Breakdown */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Revenue by Subscription Plan</h3>
                <div className="h-64">
                  {revenueBreakdownData && (
                    <Doughnut
                      data={revenueBreakdownData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'bottom' as const
                          }
                        }
                      }}
                    />
                  )}
                </div>
              </div>
            </Card>

            {/* Key Revenue Metrics */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Revenue Metrics</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Monthly Recurring Revenue (MRR)</span>
                    <span className="font-bold text-green-600">
                      ${revenueMetrics?.mrr.toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span>Annual Recurring Revenue (ARR)</span>
                    <span className="font-bold">
                      ${revenueMetrics?.arr.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Customer Lifetime Value (LTV)</span>
                    <span className="font-bold">${revenueMetrics?.ltv}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Customer Acquisition Cost (CAC)</span>
                    <span className="font-bold">${revenueMetrics?.cac}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>LTV/CAC Ratio</span>
                    <Badge variant="default">
                      {revenueMetrics ? (revenueMetrics.ltv / revenueMetrics.cac).toFixed(1) : 0}:1
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Payback Period</span>
                    <span className="font-bold">{revenueMetrics?.payback_period.toFixed(1)} months</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Subscription Breakdown Details */}
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Subscription Plan Performance</h3>
              <div className="grid gap-4">
                {revenueMetrics?.subscription_breakdown.map((plan, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium">{plan.plan}</h4>
                      <p className="text-sm text-gray-600">
                        {plan.count.toLocaleString()} subscribers
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-600">
                        ${plan.revenue.toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-500">
                        ${Math.round(plan.revenue / plan.count)}/user
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Advanced Analytics & Insights</h3>
              <div className="text-center py-8 text-gray-500">
                <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <h4 className="text-lg font-medium mb-2">Advanced Analytics Coming Soon</h4>
                <p className="text-sm">
                  Deep dive analytics with AI-powered insights, predictive modeling, and custom reporting tools.
                </p>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboardView;