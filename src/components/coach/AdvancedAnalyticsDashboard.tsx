import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  Users,
  Heart,
  Clock,
  Star,
  AlertTriangle,
  CheckCircle,
  Target,
  Brain,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  Settings,
  Eye,
  MessageSquare,
  Activity,
  Zap,
  Globe,
  PieChart,
  LineChart
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import * as database from '../../lib/database';

interface AnalyticsMetrics {
  totalCouples: number;
  activeCouples: number;
  completedAssessments: number;
  averageCompatibility: number;
  improvementRate: number;
  sessionCompletion: number;
  clientSatisfaction: number;
  riskCouples: number;
}

interface CoupleInsight {
  id: string;
  partnerAName: string;
  partnerBName: string;
  compatibilityScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  lastActivity: Date;
  sessionsCompleted: number;
  nextMilestone: string;
  progressTrend: 'improving' | 'stable' | 'declining';
  criticalAreas: string[];
  strengths: string[];
}

interface PerformanceData {
  period: string;
  couples: number;
  sessions: number;
  satisfaction: number;
  retention: number;
}

export const AdvancedAnalyticsDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'couples' | 'performance' | 'insights'>('overview');
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [isLoading, setIsLoading] = useState(true);
  
  const [metrics, setMetrics] = useState<AnalyticsMetrics>({
    totalCouples: 0,
    activeCouples: 0,
    completedAssessments: 0,
    averageCompatibility: 0,
    improvementRate: 0,
    sessionCompletion: 0,
    clientSatisfaction: 0,
    riskCouples: 0
  });
  
  const [coupleInsights, setCoupleInsights] = useState<CoupleInsight[]>([]);
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([]);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);

  useEffect(() => {
    if (user) {
      loadAnalyticsData();
    }
  }, [user, timeRange]);

  const loadAnalyticsData = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      // Load coach's assigned couples and generate analytics
      const assignedCouples = await database.getCoachAssignments(user.id);
      
      // Generate mock analytics data based on assigned couples
      const mockMetrics = generateMockMetrics(assignedCouples.length);
      const mockInsights = generateMockCoupleInsights(assignedCouples);
      const mockPerformance = generateMockPerformanceData(timeRange);
      
      setMetrics(mockMetrics);
      setCoupleInsights(mockInsights);
      setPerformanceData(mockPerformance);
      
    } catch (error) {
      console.error('Failed to load analytics data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateMockMetrics = (coupleCount: number): AnalyticsMetrics => {
    return {
      totalCouples: coupleCount || 24,
      activeCouples: Math.floor((coupleCount || 24) * 0.75),
      completedAssessments: Math.floor((coupleCount || 24) * 0.85),
      averageCompatibility: 0.72 + Math.random() * 0.15,
      improvementRate: 0.68 + Math.random() * 0.2,
      sessionCompletion: 0.82 + Math.random() * 0.1,
      clientSatisfaction: 0.89 + Math.random() * 0.08,
      riskCouples: Math.floor((coupleCount || 24) * 0.15)
    };
  };

  const generateMockCoupleInsights = (couples: any[]): CoupleInsight[] => {
    const mockNames = [
      ['Alex', 'Jamie'], ['Sam', 'Taylor'], ['Jordan', 'Casey'], ['Avery', 'Riley'],
      ['Dakota', 'Sage'], ['Phoenix', 'River'], ['Blake', 'Cameron'], ['Hayden', 'Logan'],
      ['Quinn', 'Parker'], ['Reese', 'Skyler'], ['Rowan', 'Emery'], ['Finley', 'Peyton']
    ];

    return mockNames.slice(0, Math.min(couples.length || 12, 12)).map((names, index) => ({
      id: `couple-${index + 1}`,
      partnerAName: names[0],
      partnerBName: names[1],
      compatibilityScore: 0.5 + Math.random() * 0.4,
      riskLevel: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as any,
      lastActivity: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      sessionsCompleted: Math.floor(Math.random() * 12) + 1,
      nextMilestone: ['Communication Skills', 'Conflict Resolution', 'Intimacy Building', 'Goal Setting'][Math.floor(Math.random() * 4)],
      progressTrend: ['improving', 'stable', 'declining'][Math.floor(Math.random() * 3)] as any,
      criticalAreas: ['Communication', 'Trust', 'Intimacy', 'Conflict Resolution', 'Financial Planning'].slice(0, Math.floor(Math.random() * 3) + 1),
      strengths: ['Emotional Support', 'Shared Values', 'Physical Affection', 'Quality Time', 'Common Interests'].slice(0, Math.floor(Math.random() * 3) + 2)
    }));
  };

  const generateMockPerformanceData = (range: string): PerformanceData[] => {
    const periods = range === '7d' ? 7 : range === '30d' ? 4 : range === '90d' ? 12 : 12;
    const data = [];
    
    for (let i = 0; i < periods; i++) {
      data.push({
        period: range === '7d' ? `Day ${i + 1}` : 
                range === '30d' ? `Week ${i + 1}` :
                range === '90d' ? `Month ${i + 1}` : `Q${i + 1}`,
        couples: Math.floor(Math.random() * 10) + 15,
        sessions: Math.floor(Math.random() * 25) + 20,
        satisfaction: 0.8 + Math.random() * 0.15,
        retention: 0.85 + Math.random() * 0.1
      });
    }
    
    return data;
  };

  const getProgressIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'declining': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default: return <Target className="w-4 h-4 text-blue-500" />;
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-orange-600 bg-orange-50 border-orange-200';
      default: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
            <p className="text-indigo-100 mt-2">Advanced insights for coaching excellence</p>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as any)}
              className="bg-white/20 border border-white/30 text-white rounded-lg px-3 py-2"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
            <button
              onClick={loadAnalyticsData}
              className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Couples</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.totalCouples}</p>
              <p className="text-xs text-green-600 mt-1">
                +{Math.round((metrics.activeCouples / metrics.totalCouples) * 100)}% active
              </p>
            </div>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Compatibility</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(metrics.averageCompatibility * 100)}%
              </p>
              <p className="text-xs text-green-600 mt-1">
                +{Math.round(metrics.improvementRate * 100)}% improvement
              </p>
            </div>
            <Heart className="w-8 h-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Session Completion</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(metrics.sessionCompletion * 100)}%
              </p>
              <p className="text-xs text-blue-600 mt-1">
                {metrics.completedAssessments} assessments
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Client Satisfaction</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(metrics.clientSatisfaction * 100)}%
              </p>
              <p className="text-xs text-orange-600 mt-1">
                {metrics.riskCouples} at-risk couples
              </p>
            </div>
            <Star className="w-8 h-8 text-yellow-500" />
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'couples', label: 'Couple Insights', icon: Users },
            { id: 'performance', label: 'Performance', icon: TrendingUp },
            { id: 'insights', label: 'AI Insights', icon: Brain }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Performance Chart */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Performance Trends</h3>
              <div className="flex items-center space-x-2">
                <LineChart className="w-5 h-5 text-gray-400" />
                <span className="text-sm text-gray-600">Interactive Chart</span>
              </div>
            </div>
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
              <div className="text-center">
                <Activity className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600">Performance visualization would appear here</p>
                <p className="text-sm text-gray-500">Showing trends for {performanceData.length} periods</p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <Calendar className="w-8 h-8 text-blue-500" />
                <div>
                  <h4 className="font-medium text-blue-900">Schedule Sessions</h4>
                  <p className="text-sm text-blue-700">Book appointments with couples</p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <MessageSquare className="w-8 h-8 text-green-500" />
                <div>
                  <h4 className="font-medium text-green-900">Send Updates</h4>
                  <p className="text-sm text-green-700">Communicate with couples</p>
                </div>
              </div>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <Download className="w-8 h-8 text-purple-500" />
                <div>
                  <h4 className="font-medium text-purple-900">Export Reports</h4>
                  <p className="text-sm text-purple-700">Generate detailed analytics</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'couples' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Filter className="w-5 h-5 text-gray-400" />
                <div className="flex space-x-2">
                  {['All', 'High Risk', 'Improving', 'New Couples'].map(filter => (
                    <button
                      key={filter}
                      onClick={() => {
                        if (selectedFilters.includes(filter)) {
                          setSelectedFilters(selectedFilters.filter(f => f !== filter));
                        } else {
                          setSelectedFilters([...selectedFilters, filter]);
                        }
                      }}
                      className={`px-3 py-1 rounded-full text-sm transition-colors ${
                        selectedFilters.includes(filter)
                          ? 'bg-blue-100 text-blue-700 border border-blue-300'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>
              <button className="text-sm text-blue-600 hover:text-blue-700 flex items-center space-x-1">
                <Eye className="w-4 h-4" />
                <span>View All</span>
              </button>
            </div>
          </div>

          {/* Couple Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {coupleInsights.map(couple => (
              <div key={couple.id} className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-semibold text-gray-900">
                      {couple.partnerAName} & {couple.partnerBName}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {couple.sessionsCompleted} sessions • Last active{' '}
                      {Math.floor((Date.now() - couple.lastActivity.getTime()) / (1000 * 60 * 60 * 24))} days ago
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getProgressIcon(couple.progressTrend)}
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getRiskColor(couple.riskLevel)}`}>
                      {couple.riskLevel} risk
                    </span>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Compatibility Score</span>
                    <span className="text-sm font-bold text-gray-900">
                      {Math.round(couple.compatibilityScore * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        couple.compatibilityScore > 0.7 ? 'bg-green-500' :
                        couple.compatibilityScore > 0.5 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${couple.compatibilityScore * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-1">Next Milestone</h5>
                    <p className="text-sm text-blue-600">{couple.nextMilestone}</p>
                  </div>

                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-1">Critical Areas</h5>
                    <div className="flex flex-wrap gap-1">
                      {couple.criticalAreas.map(area => (
                        <span key={area} className="bg-red-100 text-red-700 px-2 py-1 rounded-md text-xs">
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-1">Strengths</h5>
                    <div className="flex flex-wrap gap-1">
                      {couple.strengths.map(strength => (
                        <span key={strength} className="bg-green-100 text-green-700 px-2 py-1 rounded-md text-xs">
                          {strength}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'performance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Session Analytics</h3>
              <div className="h-48 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center">
                  <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">Session completion rates</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Satisfaction Trends</h3>
              <div className="h-48 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center">
                  <PieChart className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">Client satisfaction breakdown</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Performance Indicators</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">92%</div>
                <div className="text-sm text-gray-600">Goal Achievement Rate</div>
                <div className="text-xs text-green-600 mt-1">↑ 5% from last month</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">4.8</div>
                <div className="text-sm text-gray-600">Average Session Rating</div>
                <div className="text-xs text-blue-600 mt-1">↑ 0.2 from last month</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">87%</div>
                <div className="text-sm text-gray-600">Client Retention Rate</div>
                <div className="text-xs text-purple-600 mt-1">→ Stable</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'insights' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Brain className="w-6 h-6 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">AI-Powered Insights</h3>
            </div>
            <div className="space-y-4">
              <div className="bg-white rounded-lg p-4 border border-purple-100">
                <div className="flex items-start space-x-3">
                  <Zap className="w-5 h-5 text-yellow-500 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-gray-900">Intervention Opportunity</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      3 couples showing declining communication scores. Consider scheduling focused communication workshops.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 border border-blue-100">
                <div className="flex items-start space-x-3">
                  <Globe className="w-5 h-5 text-blue-500 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-gray-900">Success Pattern Identified</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Couples completing spiritual insights assessment show 23% higher long-term satisfaction rates.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 border border-green-100">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-gray-900">Milestone Achievement</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      85% of couples are meeting their quarterly relationship goals, exceeding the 75% target.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Predictive Analytics</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Risk of relationship challenges</span>
                  <span className="text-sm font-medium text-orange-600">Medium (15%)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Session completion likelihood</span>
                  <span className="text-sm font-medium text-green-600">High (87%)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Goal achievement probability</span>
                  <span className="text-sm font-medium text-blue-600">Very High (92%)</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommendations</h3>
              <div className="space-y-3">
                <div className="text-sm">
                  <div className="font-medium text-gray-900">Focus Areas</div>
                  <div className="text-gray-600">Communication skills, conflict resolution</div>
                </div>
                <div className="text-sm">
                  <div className="font-medium text-gray-900">Optimal Session Frequency</div>
                  <div className="text-gray-600">Bi-weekly sessions for maximum impact</div>
                </div>
                <div className="text-sm">
                  <div className="font-medium text-gray-900">Resource Suggestions</div>
                  <div className="text-gray-600">Mindfulness exercises, goal-setting worksheets</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};