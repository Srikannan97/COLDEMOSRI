import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  AlertTriangle,
  Activity,
  TrendingDown,
  TrendingUp,
  Users,
  Bell,
  Shield,
  Brain,
  LineChart,
  CheckCircle,
  AlertCircle,
  XCircle,
  Clock,
  Target,
  Zap
} from 'lucide-react';

interface RegressionDashboardProps {
  coupleId?: string;
  isCoach?: boolean;
  className?: string;
}

interface AlertSummary {
  total: number;
  mild: number;
  moderate: number;
  severe: number;
  critical: number;
  trend: 'up' | 'down' | 'stable';
}

interface SystemStatus {
  isActive: boolean;
  detectorsEnabled: number;
  totalDetectors: number;
  lastAnalysis: Date;
  accuracy: number;
  responseTime: number;
}

interface ActiveAlert {
  id: string;
  severity: 'mild' | 'moderate' | 'severe' | 'critical';
  confidence: number;
  description: string;
  detectedAt: Date;
  riskFactors: string[];
  status: 'pending' | 'acknowledged' | 'in_progress' | 'resolved';
  assignedCoach?: string;
}

interface RecoveryProgress {
  planId: string;
  overallProgress: number;
  activePhase: string;
  goalsCompleted: number;
  totalGoals: number;
  nextMilestone: string;
  estimatedCompletion: Date;
}

export const RegressionDashboard: React.FC<RegressionDashboardProps> = ({
  coupleId,
  isCoach = false,
  className
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [alertSummary, setAlertSummary] = useState<AlertSummary | null>(null);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [activeAlerts, setActiveAlerts] = useState<ActiveAlert[]>([]);
  const [recoveryProgress, setRecoveryProgress] = useState<RecoveryProgress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [coupleId]);

  const loadDashboardData = async () => {
    try {
      // Simulate API calls (replace with actual API integration)
      setAlertSummary({
        total: 12,
        mild: 3,
        moderate: 6,
        severe: 2,
        critical: 1,
        trend: 'down'
      });

      setSystemStatus({
        isActive: true,
        detectorsEnabled: 3,
        totalDetectors: 3,
        lastAnalysis: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
        accuracy: 94.2,
        responseTime: 2.1
      });

      setActiveAlerts([
        {
          id: 'alert_001',
          severity: 'severe',
          confidence: 0.87,
          description: 'Significant decline in communication quality and trust levels',
          detectedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
          riskFactors: ['communication', 'trust_erosion', 'conflict_escalation'],
          status: 'in_progress',
          assignedCoach: 'Dr. Sarah Johnson'
        },
        {
          id: 'alert_002',
          severity: 'moderate',
          confidence: 0.74,
          description: 'Declining intimacy levels and emotional connection',
          detectedAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
          riskFactors: ['intimacy_withdrawal', 'emotional_disconnection'],
          status: 'acknowledged',
          assignedCoach: 'Michael Chen'
        }
      ]);

      setRecoveryProgress({
        planId: 'plan_001',
        overallProgress: 65,
        activePhase: 'Foundation Building',
        goalsCompleted: 4,
        totalGoals: 8,
        nextMilestone: 'Improve communication scores to 7.5+',
        estimatedCompletion: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000) // 21 days
      });

      setLoading(false);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string): string => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'severe': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'moderate': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'mild': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <XCircle className="h-4 w-4" />;
      case 'severe': return <AlertCircle className="h-4 w-4" />;
      case 'moderate': return <AlertTriangle className="h-4 w-4" />;
      case 'mild': return <Clock className="h-4 w-4" />;
      default: return <CheckCircle className="h-4 w-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in_progress': return <Activity className="h-4 w-4 text-blue-500" />;
      case 'acknowledged': return <Bell className="h-4 w-4 text-yellow-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isCoach ? 'Regression Monitoring Dashboard' : 'Relationship Health Monitor'}
          </h1>
          <p className="text-gray-600 mt-1">
            AI-powered regression detection and prevention system
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={systemStatus?.isActive ? 'default' : 'destructive'} className="px-3 py-1">
            <Activity className="h-3 w-3 mr-1" />
            {systemStatus?.isActive ? 'Active' : 'Inactive'}
          </Badge>
          {systemStatus?.lastAnalysis && (
            <span className="text-sm text-gray-500">
              Last check: {formatTimeAgo(systemStatus.lastAnalysis)}
            </span>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Total Alerts</p>
                <p className="text-2xl font-bold text-gray-900">{alertSummary?.total || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">AI Accuracy</p>
                <p className="text-2xl font-bold text-gray-900">{systemStatus?.accuracy || 0}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Response Time</p>
                <p className="text-2xl font-bold text-gray-900">{systemStatus?.responseTime || 0}min</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Recovery Progress</p>
                <p className="text-2xl font-bold text-gray-900">{recoveryProgress?.overallProgress || 0}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="alerts">Active Alerts</TabsTrigger>
          <TabsTrigger value="recovery">Recovery Plan</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Alert Severity Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <LineChart className="h-5 w-5 mr-2" />
                Alert Severity Distribution
              </CardTitle>
              <CardDescription>
                Current distribution of alerts by severity level
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alertSummary && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Critical</span>
                      <span className="text-sm text-gray-500">{alertSummary.critical}</span>
                    </div>
                    <Progress value={(alertSummary.critical / alertSummary.total) * 100} className="h-2" />
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Severe</span>
                      <span className="text-sm text-gray-500">{alertSummary.severe}</span>
                    </div>
                    <Progress value={(alertSummary.severe / alertSummary.total) * 100} className="h-2" />
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Moderate</span>
                      <span className="text-sm text-gray-500">{alertSummary.moderate}</span>
                    </div>
                    <Progress value={(alertSummary.moderate / alertSummary.total) * 100} className="h-2" />
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Mild</span>
                      <span className="text-sm text-gray-500">{alertSummary.mild}</span>
                    </div>
                    <Progress value={(alertSummary.mild / alertSummary.total) * 100} className="h-2" />
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* System Health */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                System Health
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Detectors Active</span>
                    <span className="text-sm text-gray-500">
                      {systemStatus?.detectorsEnabled}/{systemStatus?.totalDetectors}
                    </span>
                  </div>
                  <Progress 
                    value={(systemStatus?.detectorsEnabled || 0) / (systemStatus?.totalDetectors || 1) * 100} 
                    className="h-2"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Accuracy Rate</span>
                    <span className="text-sm text-gray-500">{systemStatus?.accuracy}%</span>
                  </div>
                  <Progress value={systemStatus?.accuracy || 0} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Active Alerts</h2>
            <Button variant="outline" size="sm">
              <Bell className="h-4 w-4 mr-2" />
              Mark All Read
            </Button>
          </div>

          {activeAlerts.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Alerts</h3>
                <p className="text-gray-500">
                  All relationship metrics are within healthy ranges. Great work!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {activeAlerts.map((alert) => (
                <Card key={alert.id} className={`border-l-4 ${getSeverityColor(alert.severity)}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          {getSeverityIcon(alert.severity)}
                          <Badge variant="outline" className={getSeverityColor(alert.severity)}>
                            {alert.severity.toUpperCase()}
                          </Badge>
                          <span className="text-sm text-gray-500">
                            {(alert.confidence * 100).toFixed(0)}% confidence
                          </span>
                          {getStatusIcon(alert.status)}
                        </div>
                        <h3 className="font-medium text-gray-900 mb-2">{alert.description}</h3>
                        <div className="flex flex-wrap gap-1 mb-2">
                          {alert.riskFactors.map((factor) => (
                            <Badge key={factor} variant="secondary" className="text-xs">
                              {factor.replace('_', ' ')}
                            </Badge>
                          ))}
                        </div>
                        <div className="text-sm text-gray-500">
                          Detected {formatTimeAgo(alert.detectedAt)}
                          {alert.assignedCoach && (
                            <span> • Assigned to {alert.assignedCoach}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col space-y-2">
                        <Button size="sm" variant="outline">
                          View Details
                        </Button>
                        {isCoach && alert.status === 'pending' && (
                          <Button size="sm">
                            Acknowledge
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="recovery" className="space-y-4">
          {recoveryProgress ? (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Recovery Plan Progress</CardTitle>
                  <CardDescription>
                    Current phase: {recoveryProgress.activePhase}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Overall Progress</span>
                        <span className="text-sm text-gray-500">{recoveryProgress.overallProgress}%</span>
                      </div>
                      <Progress value={recoveryProgress.overallProgress} className="h-3" />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Goals Completed</p>
                        <p className="text-lg font-semibold">
                          {recoveryProgress.goalsCompleted} / {recoveryProgress.totalGoals}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Estimated Completion</p>
                        <p className="text-lg font-semibold">
                          {recoveryProgress.estimatedCompletion.toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Next Milestone</p>
                      <p className="text-sm text-gray-900">{recoveryProgress.nextMilestone}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recovery Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Button className="w-full" variant="outline">
                      View Detailed Progress Report
                    </Button>
                    <Button className="w-full" variant="outline">
                      Access Recovery Resources
                    </Button>
                    <Button className="w-full" variant="outline">
                      Schedule Check-in Session
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Target className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Recovery Plan</h3>
                <p className="text-gray-500 mb-4">
                  No recovery plan is currently active for this relationship.
                </p>
                <Button>
                  Create Recovery Plan
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Analytics Overview</CardTitle>
              <CardDescription>
                Comprehensive analysis and insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-600">Detection Accuracy</p>
                  <p className="text-2xl font-bold text-gray-900">{systemStatus?.accuracy}%</p>
                  <div className="flex items-center text-sm text-green-600">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    Improving over last 30 days
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-600">Average Response Time</p>
                  <p className="text-2xl font-bold text-gray-900">{systemStatus?.responseTime} min</p>
                  <div className="flex items-center text-sm text-green-600">
                    <TrendingDown className="h-4 w-4 mr-1" />
                    Faster than target
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>System Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Alert>
                  <Brain className="h-4 w-4" />
                  <AlertTitle>AI Model Performance</AlertTitle>
                  <AlertDescription>
                    The ML detection model is performing within optimal parameters with 94.2% accuracy.
                    Pattern recognition has identified 3 key relationship stress indicators.
                  </AlertDescription>
                </Alert>
                <Alert>
                  <Users className="h-4 w-4" />
                  <AlertTitle>Coach Efficiency</AlertTitle>
                  <AlertDescription>
                    Current average coach response time is 2.1 minutes, well below the target of 5 minutes.
                    85% of alerts are being resolved within the expected timeframe.
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>

          <div className="flex space-x-4">
            <Button variant="outline" className="flex-1">
              Generate Full Report
            </Button>
            <Button variant="outline" className="flex-1">
              Export Data
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};