// =====================================================
// Enhanced Couples Dashboard with Advanced Progress Tracking
// Phase 4 Integration
// =====================================================

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  ProgressDashboard,
  MilestoneCelebration,
  ProgressTrackingWidget
} from '../progress';
import {
  useProgressSubscription,
  useMilestoneCelebrations
} from '../../lib/progress/realtime-subscriptions';
import {
  Heart,
  Users,
  Target,
  MessageCircle,
  Calendar,
  Settings,
  TrendingUp,
  Award,
  Brain,
  Activity,
  Bell,
  Sparkles,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Zap
} from 'lucide-react';
import * as database from '../../lib/database';
import {
  RelationshipMilestone,
  ProgressDomainTracking,
  RelationshipHealthScore,
  RelationshipRiskMonitoring
} from '../../lib/progress/types';

interface ProgressIntegratedDashboardProps {
  coupleId?: string;
}

export const ProgressIntegratedDashboard: React.FC<ProgressIntegratedDashboardProps> = ({
  coupleId: propCoupleId
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // State management
  const [coupleData, setCoupleData] = useState<database.Couple | null>(null);
  const [coupleId, setCoupleId] = useState<string | null>(propCoupleId || null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Progress tracking state
  const [celebrationMilestone, setCelebrationMilestone] = useState<RelationshipMilestone | null>(null);
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    type: 'milestone' | 'risk' | 'improvement';
    message: string;
    timestamp: Date;
  }>>([]);

  // Load couple data
  useEffect(() => {
    loadCoupleData();
  }, [user]);

  const loadCoupleData = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setLoading(true);
      const couple = await database.getCoupleForUser(user.id);
      
      if (!couple) {
        navigate('/couple-registration');
        return;
      }
      
      setCoupleData(couple);
      setCoupleId(couple.id);
    } catch (error) {
      console.error('Error loading couple data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Progress subscription callbacks
  const progressCallbacks = {
    onDomainUpdate: useCallback((data: ProgressDomainTracking) => {
      if (data.improvement_percentage && data.improvement_percentage > 10) {
        setNotifications(prev => [{
          id: `domain_${Date.now()}`,
          type: 'improvement',
          message: `Great progress in ${data.domain.replace(/_/g, ' ')}! ${data.improvement_percentage.toFixed(1)}% improvement`,
          timestamp: new Date()
        }, ...prev.slice(0, 9)]);
      }
    }, []),
    
    onHealthScoreUpdate: useCallback((data: RelationshipHealthScore) => {
      if (data.week_over_week_change && data.week_over_week_change > 5) {
        setNotifications(prev => [{
          id: `health_${Date.now()}`,
          type: 'improvement',
          message: `Your relationship health score improved by ${data.week_over_week_change.toFixed(1)}% this week!`,
          timestamp: new Date()
        }, ...prev.slice(0, 9)]);
      }
    }, []),
    
    onMilestoneAchieved: useCallback((data: RelationshipMilestone) => {
      setNotifications(prev => [{
        id: `milestone_${Date.now()}`,
        type: 'milestone',
        message: `🎉 New milestone achieved: ${data.milestone_title}`,
        timestamp: new Date()
      }, ...prev.slice(0, 9)]);
      
      // Trigger celebration for major milestones
      if (['major', 'transformational'].includes(data.significance_level)) {
        setTimeout(() => setCelebrationMilestone(data), 500);
      }
    }, []),
    
    onRiskDetected: useCallback((data: RelationshipRiskMonitoring) => {
      setNotifications(prev => [{
        id: `risk_${Date.now()}`,
        type: 'risk',
        message: `⚠️ ${data.risk_level} risk detected in ${data.risk_category}`,
        timestamp: new Date()
      }, ...prev.slice(0, 9)]);
    }, [])
  };

  // Set up real-time subscriptions
  useProgressSubscription(coupleId || '', progressCallbacks, !!coupleId);
  useMilestoneCelebrations(
    coupleId || '', 
    (milestone) => setCelebrationMilestone(milestone),
    !!coupleId
  );

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'milestone':
        return <Award className="w-4 h-4 text-yellow-600" />;
      case 'risk':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'improvement':
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      default:
        return <Bell className="w-4 h-4 text-blue-600" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <h2 className="text-2xl font-semibold text-gray-700">Loading your relationship dashboard...</h2>
          <p className="text-gray-500 mt-2">Preparing your progress insights</p>
        </div>
      </div>
    );
  }

  if (!coupleData || !coupleId) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-purple-50 to-pink-50">
        <Card className="p-8 max-w-md w-full mx-4 text-center">
          <Heart className="w-16 h-16 text-purple-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to HeartConnect</h2>
          <p className="text-gray-600 mb-6">
            Ready to begin your relationship journey with advanced progress tracking?
          </p>
          <Button
            onClick={() => navigate('/couple-registration')}
            className="w-full bg-purple-600 hover:bg-purple-700"
          >
            Get Started
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Heart className="w-8 h-8 text-purple-600" />
                <div>
                  <h1 className="text-xl font-bold text-gray-900">HeartConnect</h1>
                  <p className="text-sm text-gray-500">Advanced Relationship Dashboard</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              {notifications.length > 0 && (
                <div className="relative">
                  <Button variant="ghost" size="sm" className="relative">
                    <Bell className="w-5 h-5" />
                    {notifications.length > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">
                        {notifications.length}
                      </span>
                    )}
                  </Button>
                  
                  {/* Notification Dropdown (simplified) */}
                  <Card className="absolute right-0 top-full mt-2 w-80 p-4 shadow-lg z-50 max-h-96 overflow-y-auto">
                    <h3 className="font-medium text-gray-900 mb-3">Recent Updates</h3>
                    <div className="space-y-3">
                      {notifications.slice(0, 5).map((notification) => (
                        <div key={notification.id} className="flex items-start space-x-3 p-2 rounded-lg hover:bg-gray-50">
                          {getNotificationIcon(notification.type)}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-700">{notification.message}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {notification.timestamp.toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              )}
              
              <Button variant="ghost" size="sm">
                <Settings className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Progress Overview */}
        <div className="mb-8">
          <ProgressTrackingWidget
            coupleId={coupleId}
            userId={user?.id || ''}
            variant="detailed"
            showPredictions={true}
            onExpand={() => setActiveTab('progress')}
          />
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-6 mb-8">
            <TabsTrigger value="overview" className="flex items-center space-x-2">
              <Activity className="w-4 h-4" />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger value="progress" className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4" />
              <span>Progress</span>
            </TabsTrigger>
            <TabsTrigger value="insights" className="flex items-center space-x-2">
              <Brain className="w-4 h-4" />
              <span>AI Insights</span>
            </TabsTrigger>
            <TabsTrigger value="goals" className="flex items-center space-x-2">
              <Target className="w-4 h-4" />
              <span>Goals</span>
            </TabsTrigger>
            <TabsTrigger value="communication" className="flex items-center space-x-2">
              <MessageCircle className="w-4 h-4" />
              <span>Messages</span>
            </TabsTrigger>
            <TabsTrigger value="sessions" className="flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>Sessions</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="p-6 text-center bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                <Heart className="w-8 h-8 mx-auto mb-3" />
                <div className="text-2xl font-bold mb-1">Connected</div>
                <div className="text-purple-100">Relationship Status</div>
              </Card>
              
              <Card className="p-6 text-center bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                <TrendingUp className="w-8 h-8 mx-auto mb-3" />
                <div className="text-2xl font-bold mb-1">Growing</div>
                <div className="text-blue-100">Progress Trend</div>
              </Card>
              
              <Card className="p-6 text-center bg-gradient-to-br from-green-500 to-green-600 text-white">
                <Award className="w-8 h-8 mx-auto mb-3" />
                <div className="text-2xl font-bold mb-1">
                  {notifications.filter(n => n.type === 'milestone').length}
                </div>
                <div className="text-green-100">Recent Milestones</div>
              </Card>
              
              <Card className="p-6 text-center bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
                <Sparkles className="w-8 h-8 mx-auto mb-3" />
                <div className="text-2xl font-bold mb-1">Active</div>
                <div className="text-yellow-100">AI Coaching</div>
              </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Activity className="w-5 h-5 mr-2 text-purple-600" />
                  Recent Activity
                </h3>
                <div className="space-y-3">
                  {notifications.slice(0, 3).map((notification) => (
                    <div key={notification.id} className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50">
                      {getNotificationIcon(notification.type)}
                      <div className="flex-1">
                        <p className="text-sm text-gray-700">{notification.message}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {notification.timestamp.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Target className="w-5 h-5 mr-2 text-blue-600" />
                  Quick Actions
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" className="h-20 flex-col space-y-2">
                    <MessageCircle className="w-6 h-6" />
                    <span className="text-sm">Message Partner</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col space-y-2">
                    <Calendar className="w-6 h-6" />
                    <span className="text-sm">Schedule Session</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col space-y-2">
                    <Award className="w-6 h-6" />
                    <span className="text-sm">View Milestones</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col space-y-2">
                    <BarChart3 className="w-6 h-6" />
                    <span className="text-sm">Track Progress</span>
                  </Button>
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="progress">
            <ProgressDashboard
              coupleId={coupleId}
              userId={user?.id || ''}
              onMilestoneClick={(milestone) => setCelebrationMilestone(milestone)}
            />
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Brain className="w-5 h-5 mr-2 text-purple-600" />
                AI-Powered Insights
              </h3>
              <p className="text-gray-600 mb-4">
                Get personalized insights based on your progress data and relationship patterns.
              </p>
              <Button className="bg-purple-600 hover:bg-purple-700">
                <Zap className="w-4 h-4 mr-2" />
                Generate New Insights
              </Button>
            </Card>
          </TabsContent>

          <TabsContent value="goals" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Target className="w-5 h-5 mr-2 text-green-600" />
                Relationship Goals
              </h3>
              <p className="text-gray-600 mb-4">
                Set and track meaningful goals for your relationship journey.
              </p>
              <Button className="bg-green-600 hover:bg-green-700">
                Set New Goal
              </Button>
            </Card>
          </TabsContent>

          <TabsContent value="communication" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <MessageCircle className="w-5 h-5 mr-2 text-blue-600" />
                Communication Hub
              </h3>
              <p className="text-gray-600 mb-4">
                Secure messaging and communication tools for you and your partner.
              </p>
              <Button className="bg-blue-600 hover:bg-blue-700">
                Open Messages
              </Button>
            </Card>
          </TabsContent>

          <TabsContent value="sessions" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-indigo-600" />
                Coaching Sessions
              </h3>
              <p className="text-gray-600 mb-4">
                Schedule and manage your coaching sessions and assessments.
              </p>
              <Button className="bg-indigo-600 hover:bg-indigo-700">
                Schedule Session
              </Button>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Milestone Celebration Modal */}
      {celebrationMilestone && (
        <MilestoneCelebration
          milestone={celebrationMilestone}
          coupleId={coupleId}
          userId={user?.id || ''}
          onClose={() => setCelebrationMilestone(null)}
          onShare={(milestone) => {
            console.log('Sharing milestone:', milestone);
            // Handle sharing logic
          }}
        />
      )}
    </div>
  );
};