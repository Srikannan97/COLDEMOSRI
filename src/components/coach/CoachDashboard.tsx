import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import * as database from '../../lib/database';
import { Users, AlertTriangle, TrendingUp, Calendar, LogOut, Moon, Sun, Heart, Settings, MessageCircle } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import CoachAssignmentManager from './CoachAssignmentManager';
import AcharyaConversationMonitor from './AcharyaConversationMonitor';

interface CoupleOverview {
  id: string;
  partnerA: string;
  partnerB: string;
  riskLevel: 'low' | 'medium' | 'high';
  lastActivity: string;
  assessmentCompleted: boolean;
  messageCount: number;
  tasksPending: number;
}

const CoachDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { effectiveTheme, toggleTheme } = useTheme();
  const [couples, setCouples] = useState<CoupleOverview[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'assignments' | 'acharya-conversations'>('dashboard');
  const [userProfile, setUserProfile] = useState<any>(null);
  const [stats, setStats] = useState({
    totalCouples: 0,
    highRiskCouples: 0,
    pendingAssessments: 0,
    activeConversations: 0
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load user profile to check role
      if (user) {
        const profile = await database.getUserProfile(user.id);
        setUserProfile(profile);
        
        // Get couples based on role - admins see all, coaches see assigned
        const couplesData = profile?.role === 'admin' 
          ? await database.getCouplesForCoach() 
          : await database.getCoachClients(user.id);
        
        // Process couples data for overview
        const processedCouples: CoupleOverview[] = await Promise.all(
          couplesData.map(async (couple: any) => {
          const members = await database.getCoupleMembers(couple.id);
          const messages = await database.getMessagesForCouple(couple.id);
          const assessments = await database.getAssessmentsForCouple(couple.id);
          
          // Calculate risk level based on assessment scores and activity
          const riskLevel = calculateRiskLevel(assessments, messages);
          
          return {
            id: couple.id,
            partnerA: members.find((m: any) => m.label === 'A')?.user_id || 'Partner A',
            partnerB: members.find((m: any) => m.label === 'B')?.user_id || 'Partner B',
            riskLevel,
            lastActivity: messages[0]?.created_at || couple.created_at,
            assessmentCompleted: assessments.length > 0,
            messageCount: messages.length,
            tasksPending: 0 // TODO: Calculate from tasks table
          };
        })
      );

        setCouples(processedCouples);
        
        // Calculate stats
        setStats({
          totalCouples: processedCouples.length,
          highRiskCouples: processedCouples.filter(c => c.riskLevel === 'high').length,
          pendingAssessments: processedCouples.filter(c => !c.assessmentCompleted).length,
          activeConversations: processedCouples.filter(c => c.messageCount > 0).length
        });
      }
      
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateRiskLevel = (assessments: any[], messages: any[]): 'low' | 'medium' | 'high' => {
    if (assessments.length === 0) return 'medium'; // No assessment = medium risk
    
    // Calculate based on assessment scores and communication patterns
    const lastMessage = messages[0]?.created_at;
    const daysSinceLastMessage = lastMessage 
      ? Math.floor((Date.now() - new Date(lastMessage).getTime()) / (1000 * 60 * 60 * 24))
      : 30;
    
    if (daysSinceLastMessage > 14) return 'high';
    if (daysSinceLastMessage > 7) return 'medium';
    return 'low';
  };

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
      case 'high': return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400';
      case 'medium': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low': return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-400';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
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
              <Users className="w-8 h-8 text-blue-600 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                Coach Dashboard
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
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
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'dashboard'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <TrendingUp className="h-5 w-5 inline mr-2" />
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('acharya-conversations')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'acharya-conversations'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <MessageCircle className="h-5 w-5 inline mr-2" />
                Acharya Conversations
              </button>
              {userProfile?.role === 'admin' && (
                <button
                  onClick={() => setActiveTab('assignments')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'assignments'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Settings className="h-5 w-5 inline mr-2" />
                  Coach Assignments
                </button>
              )}
            </nav>
          </div>
        </div>

        {activeTab === 'dashboard' && (
          <>
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Couples</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalCouples}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">High Risk</p>
                <p className="text-2xl font-bold text-red-600">{stats.highRiskCouples}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending Assessments</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pendingAssessments}</p>
              </div>
              <Calendar className="w-8 h-8 text-yellow-600" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Chats</p>
                <p className="text-2xl font-bold text-green-600">{stats.activeConversations}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        {/* Couples List */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Client Couples</h2>
          </div>
          
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {couples.length === 0 ? (
              <div className="p-8 text-center">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400">No couples assigned yet</p>
              </div>
            ) : (
              couples.map((couple) => (
                <div
                  key={couple.id}
                  className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                  onClick={() => navigate(`/coach/client/${couple.id}`)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4">
                        <div>
                          <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                            Couple #{couple.id.slice(0, 8)}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Last activity: {new Date(couple.lastActivity).toLocaleDateString()}
                          </p>
                        </div>
                        
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRiskColor(couple.riskLevel)}`}>
                          {couple.riskLevel} risk
                        </span>
                      </div>
                      
                      <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                        <span>
                          Assessment: {couple.assessmentCompleted ? '✓ Complete' : '○ Pending'}
                        </span>
                        <span>Messages: {couple.messageCount}</span>
                        <span>Tasks: {couple.tasksPending} pending</span>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <button className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium">
                        Manage →
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full text-left p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <p className="text-sm font-medium text-gray-900 dark:text-white">Review High-Risk Couples</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Prioritize urgent interventions</p>
              </button>
              <button className="w-full text-left p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <p className="text-sm font-medium text-gray-900 dark:text-white">Send Bulk Messages</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Communicate with multiple couples</p>
              </button>
              <button className="w-full text-left p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <p className="text-sm font-medium text-gray-900 dark:text-white">Generate Reports</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Progress and outcome analysis</p>
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h3>
            <div className="space-y-3">
              <div className="text-sm">
                <p className="font-medium text-gray-900 dark:text-white">New couple registered</p>
                <p className="text-gray-500 dark:text-gray-400">2 hours ago</p>
              </div>
              <div className="text-sm">
                <p className="font-medium text-gray-900 dark:text-white">Assessment completed</p>
                <p className="text-gray-500 dark:text-gray-400">4 hours ago</p>
              </div>
              <div className="text-sm">
                <p className="font-medium text-gray-900 dark:text-white">Message received</p>
                <p className="text-gray-500 dark:text-gray-400">6 hours ago</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">This Week</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">New couples</span>
                <span className="font-medium text-gray-900 dark:text-white">3</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Assessments completed</span>
                <span className="font-medium text-gray-900 dark:text-white">5</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Messages exchanged</span>
                <span className="font-medium text-gray-900 dark:text-white">24</span>
              </div>
            </div>
          </div>
        </div>
          </>
        )}

        {activeTab === 'acharya-conversations' && (
          <AcharyaConversationMonitor 
            showAllConversations={userProfile?.role === 'admin'}
            clientIds={couples.map(couple => [couple.partnerA, couple.partnerB]).flat()}
          />
        )}

        {activeTab === 'assignments' && userProfile?.role === 'admin' && (
          <CoachAssignmentManager />
        )}
      </main>
    </div>
  );
};

export default CoachDashboard;