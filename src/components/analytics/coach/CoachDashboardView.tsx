import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  TrendingUp, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Calendar, 
  MessageCircle,
  Target,
  BarChart3,
  Heart,
  BookOpen,
  FileText,
  Settings
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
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
  Title,
  Tooltip,
  Legend
);

interface ClientProgress {
  couple_id: string;
  couple_name: string;
  coach_assigned_date: string;
  sessions_completed: number;
  total_sessions_planned: number;
  overall_progress: number;
  current_health_score: number;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  last_session_date: string;
  next_session_date: string;
  active_interventions: number;
  completed_tasks: number;
  pending_tasks: number;
  engagement_level: 'high' | 'medium' | 'low';
}

interface InterventionEffectiveness {
  intervention_type: string;
  success_rate: number;
  avg_improvement: number;
  client_satisfaction: number;
  completion_rate: number;
  recommended_usage: string[];
}

interface CoachMetrics {
  total_clients: number;
  active_clients: number;
  avg_client_progress: number;
  client_retention_rate: number;
  intervention_success_rate: number;
  sessions_this_month: number;
  client_satisfaction_score: number;
  response_time_hours: number;
}

interface CoachDashboardViewProps {
  coachId?: string;
  timeRange: string;
}

const riskColors = {
  low: '#10B981',
  medium: '#F59E0B',
  high: '#EF4444',
  critical: '#7C2D12'
};

const engagementColors = {
  high: '#10B981',
  medium: '#F59E0B',
  low: '#EF4444'
};

export const CoachDashboardView: React.FC<CoachDashboardViewProps> = ({
  coachId,
  timeRange
}) => {
  const [clientsData, setClientsData] = useState<ClientProgress[]>([]);
  const [coachMetrics, setCoachMetrics] = useState<CoachMetrics | null>(null);
  const [interventionData, setInterventionData] = useState<InterventionEffectiveness[]>([]);
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'clients' | 'interventions' | 'performance'>('overview');
  const [sortBy, setSortBy] = useState<'progress' | 'risk' | 'engagement' | 'last_session'>('risk');
  const [isLoading, setIsLoading] = useState(true);

  // Generate mock data for coach dashboard
  useEffect(() => {
    const generateMockCoachData = () => {
      // Generate client progress data
      const clients: ClientProgress[] = Array.from({ length: 12 }, (_, i) => ({
        couple_id: `couple_${i + 1}`,
        couple_name: `Couple ${String.fromCharCode(65 + i)} & ${String.fromCharCode(66 + i)}`,
        coach_assigned_date: new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000).toISOString(),
        sessions_completed: Math.floor(Math.random() * 15) + 1,
        total_sessions_planned: Math.floor(Math.random() * 8) + 12,
        overall_progress: Math.round((20 + Math.random() * 70) * 10) / 10,
        current_health_score: Math.round((50 + Math.random() * 45) * 10) / 10,
        risk_level: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)] as any,
        last_session_date: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString(),
        next_session_date: new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString(),
        active_interventions: Math.floor(Math.random() * 5) + 1,
        completed_tasks: Math.floor(Math.random() * 15) + 5,
        pending_tasks: Math.floor(Math.random() * 8) + 1,
        engagement_level: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)] as any
      }));

      setClientsData(clients);

      // Generate coach metrics
      const metrics: CoachMetrics = {
        total_clients: clients.length,
        active_clients: clients.filter(c => c.engagement_level !== 'low').length,
        avg_client_progress: Math.round((clients.reduce((sum, c) => sum + c.overall_progress, 0) / clients.length) * 10) / 10,
        client_retention_rate: 87.5,
        intervention_success_rate: 73.2,
        sessions_this_month: clients.reduce((sum, c) => sum + (c.sessions_completed > 0 ? 1 : 0), 0),
        client_satisfaction_score: 4.6,
        response_time_hours: 2.3
      };

      setCoachMetrics(metrics);

      // Generate intervention effectiveness data
      const interventions: InterventionEffectiveness[] = [
        {
          intervention_type: 'Communication Exercises',
          success_rate: 78.5,
          avg_improvement: 23.4,
          client_satisfaction: 4.7,
          completion_rate: 85.2,
          recommended_usage: ['New couples', 'Communication issues', 'Conflict resolution']
        },
        {
          intervention_type: 'Trust Building Activities',
          success_rate: 82.1,
          avg_improvement: 31.6,
          client_satisfaction: 4.8,
          completion_rate: 79.3,
          recommended_usage: ['Trust issues', 'Post-betrayal recovery', 'Emotional intimacy']
        },
        {
          intervention_type: 'Conflict Resolution Training',
          success_rate: 71.2,
          avg_improvement: 28.9,
          client_satisfaction: 4.3,
          completion_rate: 73.8,
          recommended_usage: ['High conflict couples', 'Pattern interruption', 'Anger management']
        },
        {
          intervention_type: 'Intimacy Enhancement',
          success_rate: 69.7,
          avg_improvement: 26.1,
          client_satisfaction: 4.5,
          completion_rate: 68.4,
          recommended_usage: ['Intimacy concerns', 'Long-term relationships', 'Post-children']
        },
        {
          intervention_type: 'Goal Setting & Planning',
          success_rate: 84.3,
          avg_improvement: 19.8,
          client_satisfaction: 4.4,
          completion_rate: 91.2,
          recommended_usage: ['Motivation building', 'Direction setting', 'Progress tracking']
        }
      ];

      setInterventionData(interventions);
      setIsLoading(false);
    };

    generateMockCoachData();
  }, [coachId, timeRange]);

  // Sort clients based on selected criteria
  const sortedClients = useMemo(() => {
    return [...clientsData].sort((a, b) => {
      switch (sortBy) {
        case 'progress':
          return b.overall_progress - a.overall_progress;
        case 'risk':
          const riskOrder = { critical: 4, high: 3, medium: 2, low: 1 };
          return riskOrder[b.risk_level] - riskOrder[a.risk_level];
        case 'engagement':
          const engagementOrder = { high: 3, medium: 2, low: 1 };
          return engagementOrder[b.engagement_level] - engagementOrder[a.engagement_level];
        case 'last_session':
          return new Date(b.last_session_date).getTime() - new Date(a.last_session_date).getTime();
        default:
          return 0;
      }
    });
  }, [clientsData, sortBy]);

  // Client progress distribution chart data
  const progressDistributionData = useMemo(() => {
    if (!clientsData.length) return null;

    const ranges = {
      'Excellent (80-100%)': 0,
      'Good (60-79%)': 0,
      'Fair (40-59%)': 0,
      'Needs Attention (0-39%)': 0
    };

    clientsData.forEach(client => {
      if (client.overall_progress >= 80) ranges['Excellent (80-100%)']++;
      else if (client.overall_progress >= 60) ranges['Good (60-79%)']++;
      else if (client.overall_progress >= 40) ranges['Fair (40-59%)']++;
      else ranges['Needs Attention (0-39%)']++;
    });

    return {
      labels: Object.keys(ranges),
      datasets: [{
        data: Object.values(ranges),
        backgroundColor: ['#10B981', '#06B6D4', '#F59E0B', '#EF4444'],
        borderWidth: 0
      }]
    };
  }, [clientsData]);

  // Intervention success trends
  const interventionTrendsData = useMemo(() => {
    if (!interventionData.length) return null;

    return {
      labels: interventionData.map(i => i.intervention_type),
      datasets: [
        {
          label: 'Success Rate %',
          data: interventionData.map(i => i.success_rate),
          backgroundColor: '#8B5CF6',
          borderRadius: 6
        },
        {
          label: 'Completion Rate %',
          data: interventionData.map(i => i.completion_rate),
          backgroundColor: '#06B6D4',
          borderRadius: 6
        }
      ]
    };
  }, [interventionData]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-gray-500 flex items-center gap-2">
          <BookOpen className="h-5 w-5 animate-pulse" />
          Loading coach dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Coach Metrics Header */}
      <Card className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <BookOpen className="h-6 w-6" />
                Coach Dashboard
              </h2>
              <p className="opacity-90">Client progress monitoring and intervention effectiveness</p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold">
                {coachMetrics?.total_clients || 0}
              </div>
              <div className="text-sm opacity-80">Total Clients</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Clients</p>
              <p className="text-2xl font-bold text-green-600">
                {coachMetrics?.active_clients || 0}
              </p>
            </div>
            <Users className="h-8 w-8 text-green-500" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Progress</p>
              <p className="text-2xl font-bold text-blue-600">
                {coachMetrics?.avg_client_progress.toFixed(1) || 0}%
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-blue-500" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-purple-600">
                {coachMetrics?.intervention_success_rate.toFixed(1) || 0}%
              </p>
            </div>
            <Target className="h-8 w-8 text-purple-500" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Satisfaction</p>
              <p className="text-2xl font-bold text-pink-600">
                {coachMetrics?.client_satisfaction_score.toFixed(1) || 0}/5
              </p>
            </div>
            <Heart className="h-8 w-8 text-pink-500" />
          </div>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="clients" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Clients
          </TabsTrigger>
          <TabsTrigger value="interventions" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Interventions
          </TabsTrigger>
          <TabsTrigger value="performance" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Performance
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Progress Distribution */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Client Progress Distribution</h3>
                <div className="h-64">
                  {progressDistributionData && (
                    <Doughnut
                      data={progressDistributionData}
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

            {/* High Priority Clients */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">High Priority Clients</h3>
                <div className="space-y-3">
                  {sortedClients
                    .filter(client => client.risk_level === 'critical' || client.risk_level === 'high')
                    .slice(0, 5)
                    .map((client) => (
                      <div key={client.couple_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium text-sm">{client.couple_name}</h4>
                          <p className="text-xs text-gray-600">
                            {client.sessions_completed}/{client.total_sessions_planned} sessions
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge 
                            style={{ backgroundColor: riskColors[client.risk_level] + '20', color: riskColors[client.risk_level] }}
                          >
                            {client.risk_level}
                          </Badge>
                          <span className="text-sm font-medium">
                            {client.overall_progress.toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
              <div className="grid gap-3">
                {clientsData
                  .sort((a, b) => new Date(b.last_session_date).getTime() - new Date(a.last_session_date).getTime())
                  .slice(0, 8)
                  .map((client) => (
                    <div key={client.couple_id} className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-600">
                          {new Date(client.last_session_date).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <span className="text-sm">
                          Session with <strong>{client.couple_name}</strong>
                        </span>
                      </div>
                      <Badge 
                        style={{ backgroundColor: engagementColors[client.engagement_level] + '20', color: engagementColors[client.engagement_level] }}
                        className="text-xs"
                      >
                        {client.engagement_level} engagement
                      </Badge>
                    </div>
                  ))}
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Clients Tab */}
        <TabsContent value="clients" className="space-y-6">
          {/* Client Controls */}
          <Card>
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Client Management</h3>
                  <p className="text-sm text-gray-600">
                    {clientsData.length} total clients
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Select value={sortBy} onValueChange={(value) => setSortBy(value as any)}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="risk">Sort by Risk Level</SelectItem>
                      <SelectItem value="progress">Sort by Progress</SelectItem>
                      <SelectItem value="engagement">Sort by Engagement</SelectItem>
                      <SelectItem value="last_session">Sort by Last Session</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </Card>

          {/* Clients Grid */}
          <div className="grid gap-4">
            {sortedClients.map((client) => (
              <motion.div
                key={client.couple_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="p-4 cursor-pointer hover:shadow-lg transition-shadow"
                      onClick={() => setSelectedClient(
                        selectedClient === client.couple_id ? null : client.couple_id
                      )}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold">{client.couple_name}</h4>
                        <Badge 
                          style={{ backgroundColor: riskColors[client.risk_level] + '20', color: riskColors[client.risk_level] }}
                        >
                          {client.risk_level} risk
                        </Badge>
                        <Badge 
                          style={{ backgroundColor: engagementColors[client.engagement_level] + '20', color: engagementColors[client.engagement_level] }}
                        >
                          {client.engagement_level} engagement
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Progress:</span>
                          <div className="flex items-center gap-2 mt-1">
                            <Progress value={client.overall_progress} className="flex-1 h-2" />
                            <span className="font-medium">{client.overall_progress.toFixed(0)}%</span>
                          </div>
                        </div>

                        <div>
                          <span className="text-gray-600">Health Score:</span>
                          <div className="font-medium mt-1">{client.current_health_score.toFixed(0)}/100</div>
                        </div>

                        <div>
                          <span className="text-gray-600">Sessions:</span>
                          <div className="font-medium mt-1">
                            {client.sessions_completed}/{client.total_sessions_planned}
                          </div>
                        </div>

                        <div>
                          <span className="text-gray-600">Tasks:</span>
                          <div className="font-medium mt-1">
                            {client.completed_tasks} done, {client.pending_tasks} pending
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs text-gray-500">Last Session</div>
                      <div className="font-medium">
                        {new Date(client.last_session_date).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">Next Session</div>
                      <div className="font-medium text-blue-600">
                        {new Date(client.next_session_date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <AnimatePresence>
                    {selectedClient === client.couple_id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <h5 className="font-medium mb-2">Active Interventions:</h5>
                            <span className="text-gray-600">{client.active_interventions} interventions running</span>
                          </div>
                          <div>
                            <h5 className="font-medium mb-2">Assigned Date:</h5>
                            <span className="text-gray-600">
                              {new Date(client.coach_assigned_date).toLocaleDateString()}
                            </span>
                          </div>
                          <div>
                            <h5 className="font-medium mb-2">Quick Actions:</h5>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline">
                                <MessageCircle className="h-3 w-3 mr-1" />
                                Message
                              </Button>
                              <Button size="sm" variant="outline">
                                <FileText className="h-3 w-3 mr-1" />
                                Notes
                              </Button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        {/* Interventions Tab */}
        <TabsContent value="interventions">
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-6">Intervention Effectiveness Analysis</h3>
              
              {/* Success Rate Chart */}
              <div className="mb-8">
                <h4 className="font-medium mb-4">Success & Completion Rates by Intervention</h4>
                <div className="h-64">
                  {interventionTrendsData && (
                    <Bar
                      data={interventionTrendsData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'top' as const
                          }
                        },
                        scales: {
                          y: {
                            beginAtZero: true,
                            max: 100,
                            title: {
                              display: true,
                              text: 'Percentage %'
                            }
                          }
                        }
                      }}
                    />
                  )}
                </div>
              </div>

              {/* Intervention Details */}
              <div className="space-y-4">
                {interventionData.map((intervention, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-semibold">{intervention.intervention_type}</h4>
                      <div className="flex gap-2">
                        <Badge variant="default">
                          {intervention.success_rate.toFixed(1)}% success
                        </Badge>
                        <Badge variant="outline">
                          {intervention.client_satisfaction.toFixed(1)}/5 satisfaction
                        </Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-3">
                      <div>
                        <span className="text-sm text-gray-600">Success Rate:</span>
                        <Progress value={intervention.success_rate} className="mt-1" />
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Completion Rate:</span>
                        <Progress value={intervention.completion_rate} className="mt-1" />
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Avg Improvement:</span>
                        <div className="font-medium mt-1">+{intervention.avg_improvement.toFixed(1)}%</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Satisfaction:</span>
                        <div className="font-medium mt-1">{intervention.client_satisfaction.toFixed(1)}/5.0</div>
                      </div>
                    </div>

                    <div>
                      <span className="text-sm font-medium text-gray-700">Recommended for:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {intervention.recommended_usage.map((usage, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {usage}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Performance Metrics */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Performance Metrics</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Client Retention Rate</span>
                    <div className="flex items-center gap-2">
                      <Progress value={coachMetrics?.client_retention_rate || 0} className="w-24 h-2" />
                      <span className="font-medium">{coachMetrics?.client_retention_rate.toFixed(1)}%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span>Intervention Success Rate</span>
                    <div className="flex items-center gap-2">
                      <Progress value={coachMetrics?.intervention_success_rate || 0} className="w-24 h-2" />
                      <span className="font-medium">{coachMetrics?.intervention_success_rate.toFixed(1)}%</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span>Avg Response Time</span>
                    <span className="font-medium">{coachMetrics?.response_time_hours.toFixed(1)} hours</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span>Sessions This Month</span>
                    <span className="font-medium">{coachMetrics?.sessions_this_month}</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Improvement Areas */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Areas for Improvement</h3>
                <div className="space-y-3">
                  <div className="p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded">
                    <h4 className="font-medium text-yellow-800">Response Time</h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      Consider reducing response time to under 2 hours for better client satisfaction
                    </p>
                  </div>

                  <div className="p-3 bg-blue-50 border-l-4 border-blue-400 rounded">
                    <h4 className="font-medium text-blue-800">Intervention Variety</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Try incorporating more diverse intervention types for different client needs
                    </p>
                  </div>

                  <div className="p-3 bg-green-50 border-l-4 border-green-400 rounded">
                    <h4 className="font-medium text-green-800">Client Engagement</h4>
                    <p className="text-sm text-green-700 mt-1">
                      Excellent engagement levels! Continue current practices
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CoachDashboardView;