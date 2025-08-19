import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Users, 
  MessageCircle, 
  Target, 
  BarChart3, 
  Calendar,
  User,
  Heart,
  Loader,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getCoupleAnalysis, getPartnerDomainScores, getCoupleRiskIndex } from '../../lib/database';

const CoachClientDashboard: React.FC = () => {
  const { coupleId } = useParams<{ coupleId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [coupleData, setCoupleData] = useState<any>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [domainScores, setDomainScores] = useState<any[]>([]);
  const [riskIndex, setRiskIndex] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (coupleId) {
      loadCoupleData();
    }
  }, [coupleId]);

  const loadCoupleData = async () => {
    if (!coupleId) return;
    
    try {
      setIsLoading(true);
      
      const [analysisData, scoresData, riskData] = await Promise.all([
        getCoupleAnalysis(coupleId),
        getPartnerDomainScores(coupleId),
        getCoupleRiskIndex(coupleId)
      ]);

      setAnalysis(analysisData);
      setDomainScores(scoresData || []);
      setRiskIndex(riskData);

    } catch (error) {
      console.error('Failed to load couple data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user || (!user.isCoach && !user.isAdmin)) {
    navigate('/coaches');
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading client data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/coach/dashboard')}
                className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
                Back to Dashboard
              </button>
              <div className="flex items-center space-x-3">
                <div className="logo logo--on-light dark:logo--on-dark">
                  <img 
                    src="/PBlogoBlack.png" 
                    alt="PoojaaBharat" 
                    className="h-8 w-auto dark:hidden"
                  />
                  <img 
                    src="/PBlogoWhite.png" 
                    alt="PoojaaBharat" 
                    className="h-8 w-auto hidden dark:block"
                  />
                </div>
                <div className="h-6 w-px bg-gray-300 dark:bg-gray-600"></div>
                <div className="flex items-center space-x-2">
                  <Heart className="h-6 w-6 text-teal-600" />
                  <span className="text-lg font-bold text-gray-900 dark:text-white">Client Management</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Client Overview Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <Users className="h-8 w-8 text-teal-600" />
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                {riskIndex ? Math.round(riskIndex.risk_index_0_100) : '--'}
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Risk Index</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Relationship stability indicator</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <BarChart3 className="h-8 w-8 text-rose-600" />
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                {domainScores.length ? Math.round(domainScores.reduce((sum, s) => sum + s.score_0_100, 0) / domainScores.length) : '--'}%
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Avg Score</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Overall compatibility</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <Target className="h-8 w-8 text-amber-600" />
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                {domainScores.length ? domainScores.length / 2 : '--'}
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Domains</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Areas assessed</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <Calendar className="h-8 w-8 text-purple-600" />
              <span className="text-2xl font-bold text-gray-900 dark:text-white">12</span>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Sessions</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Total scheduled</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-2 shadow-sm border border-gray-100 dark:border-gray-700 mb-8">
          <div className="flex">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'analysis', label: 'Analysis', icon: Target },
              { id: 'communication', label: 'Communication', icon: MessageCircle },
              { id: 'sessions', label: 'Sessions', icon: Calendar }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
                  activeTab === id
                    ? 'bg-teal-600 text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Based on Active Tab */}
        {activeTab === 'overview' && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Assessment Status */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Assessment Status</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-gray-900 dark:text-white">Partner A</span>
                  </div>
                  <span className="text-sm text-green-600">Complete</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-amber-600" />
                    <span className="font-medium text-gray-900 dark:text-white">Partner B</span>
                  </div>
                  <span className="text-sm text-amber-600">In Progress</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full bg-teal-600 hover:bg-teal-700 text-white p-3 rounded-lg transition-colors text-left">
                  Schedule Session
                </button>
                <button className="w-full bg-rose-600 hover:bg-rose-700 text-white p-3 rounded-lg transition-colors text-left">
                  Send Message to Partner A
                </button>
                <button className="w-full bg-amber-600 hover:bg-amber-700 text-white p-3 rounded-lg transition-colors text-left">
                  Assign Custom Task
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analysis' && analysis && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Relationship Analysis</h3>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-semibold text-green-600 mb-4">Strengths</h4>
                <div className="space-y-2">
                  {analysis.strengths?.map((strength: string, index: number) => (
                    <div key={index} className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                      <span className="text-sm text-gray-800 dark:text-gray-200">{strength}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-amber-600 mb-4">Growth Areas</h4>
                <div className="space-y-2">
                  {analysis.growth_areas?.map((area: string, index: number) => (
                    <div key={index} className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                      <Target className="h-4 w-4 text-amber-600 flex-shrink-0" />
                      <span className="text-sm text-gray-800 dark:text-gray-200">{area}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Other tabs would show relevant content */}
        {(activeTab === 'communication' || activeTab === 'sessions') && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                {activeTab === 'communication' ? (
                  <MessageCircle className="h-8 w-8 text-gray-400" />
                ) : (
                  <Calendar className="h-8 w-8 text-gray-400" />
                )}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {activeTab === 'communication' ? 'Communication Center' : 'Session Management'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {activeTab === 'communication' 
                  ? 'Message individual partners and track communication history'
                  : 'Schedule and manage therapy sessions with this couple'
                }
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoachClientDashboard;