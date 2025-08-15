import React, { useState } from 'react';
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
  LogOut
} from 'lucide-react';

interface CouplesDashboardProps {
  coupleId: string;
  partnerLabel: 'A' | 'B';
  onLogout: () => void;
}

const CouplesDashboard: React.FC<CouplesDashboardProps> = ({ coupleId, partnerLabel, onLogout }) => {
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data - in real app, this would come from API
  const mockData = {
    partnerName: partnerLabel === 'A' ? 'Sarah' : 'Michael',
    otherPartnerName: partnerLabel === 'A' ? 'Michael' : 'Sarah',
    assessmentComplete: partnerLabel === 'A' ? true : false,
    otherAssessmentComplete: partnerLabel === 'A' ? false : true,
    domainScores: [
      { domain: 'Communication', myScore: 78, partnerScore: 65, gap: 13 },
      { domain: 'Trust', myScore: 85, partnerScore: 82, gap: 3 },
      { domain: 'Conflict Resolution', myScore: 60, partnerScore: 70, gap: 10 },
      { domain: 'Intimacy', myScore: 72, partnerScore: 75, gap: 3 },
      { domain: 'Time Together', myScore: 68, partnerScore: 71, gap: 3 },
    ],
    riskIndex: 32,
    upcomingSessions: [
      { id: 1, title: 'Communication Workshop', date: '2025-01-15', time: '2:00 PM' },
      { id: 2, title: 'Individual Check-in', date: '2025-01-18', time: '10:00 AM' },
    ]
  };

  const navigation = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'assessment', label: 'Assessment', icon: Target },
    { id: 'insights', label: 'Insights', icon: BookOpen },
    { id: 'sessions', label: 'Sessions', icon: Calendar },
    { id: 'messages', label: 'Messages', icon: MessageCircle },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <Heart className="h-8 w-8 text-teal-600" />
              <span className="text-xl font-bold text-gray-900">Couple Insights</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-gray-500" />
                <span className="text-gray-600">Partner {partnerLabel} - {mockData.partnerName}</span>
              </div>
              <button
                onClick={onLogout}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors duration-200"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <nav className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <ul className="space-y-2">
                {navigation.map(({ id, label, icon: Icon }) => (
                  <li key={id}>
                    <button
                      onClick={() => setActiveTab(id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                        activeTab === id
                          ? 'bg-teal-50 text-teal-600 border border-teal-200'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Assessment Status */}
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                  <h2 className="text-2xl font-semibold text-gray-900 mb-6">Assessment Progress</h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className={`p-6 rounded-xl ${mockData.assessmentComplete ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'}`}>
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          mockData.assessmentComplete ? 'bg-green-600' : 'bg-amber-600'
                        }`}>
                          {mockData.assessmentComplete ? (
                            <CheckCircle className="h-5 w-5 text-white" />
                          ) : (
                            <Clock className="h-5 w-5 text-white" />
                          )}
                        </div>
                        <h3 className="font-semibold text-gray-900">Your Assessment</h3>
                      </div>
                      <p className={`text-sm ${mockData.assessmentComplete ? 'text-green-700' : 'text-amber-700'}`}>
                        {mockData.assessmentComplete ? 'Complete' : 'In Progress - 7 of 20 questions remaining'}
                      </p>
                    </div>

                    <div className={`p-6 rounded-xl ${mockData.otherAssessmentComplete ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'}`}>
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          mockData.otherAssessmentComplete ? 'bg-green-600' : 'bg-amber-600'
                        }`}>
                          {mockData.otherAssessmentComplete ? (
                            <CheckCircle className="h-5 w-5 text-white" />
                          ) : (
                            <Clock className="h-5 w-5 text-white" />
                          )}
                        </div>
                        <h3 className="font-semibold text-gray-900">{mockData.otherPartnerName}'s Assessment</h3>
                      </div>
                      <p className={`text-sm ${mockData.otherAssessmentComplete ? 'text-green-700' : 'text-amber-700'}`}>
                        {mockData.otherAssessmentComplete ? 'Complete' : 'Waiting for completion'}
                      </p>
                    </div>
                  </div>

                  {!(mockData.assessmentComplete && mockData.otherAssessmentComplete) && (
                    <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-700">
                        💡 Your complete relationship report will be available once both partners finish their assessments.
                      </p>
                    </div>
                  )}
                </div>

                {/* Quick Stats */}
                {mockData.assessmentComplete && mockData.otherAssessmentComplete && (
                  <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-6">Relationship Overview</h2>
                    <div className="grid md:grid-cols-3 gap-6 mb-6">
                      <div className="text-center p-6 bg-teal-50 rounded-xl">
                        <div className="text-3xl font-bold text-teal-600 mb-2">
                          {Math.round(mockData.domainScores.reduce((sum, d) => sum + (d.myScore + d.partnerScore) / 2, 0) / mockData.domainScores.length)}
                        </div>
                        <div className="text-sm text-gray-600">Overall Compatibility</div>
                      </div>
                      <div className="text-center p-6 bg-rose-50 rounded-xl">
                        <div className="text-3xl font-bold text-rose-600 mb-2">{mockData.riskIndex}</div>
                        <div className="text-sm text-gray-600">Risk Index</div>
                      </div>
                      <div className="text-center p-6 bg-amber-50 rounded-xl">
                        <div className="text-3xl font-bold text-amber-600 mb-2">
                          {Math.round(mockData.domainScores.reduce((sum, d) => sum + d.gap, 0) / mockData.domainScores.length)}
                        </div>
                        <div className="text-sm text-gray-600">Avg Gap Score</div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold text-gray-900">Domain Scores</h3>
                      {mockData.domainScores.map((domain, index) => (
                        <div key={index} className="p-4 border border-gray-200 rounded-lg">
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-medium text-gray-900">{domain.domain}</span>
                            <span className={`text-sm px-2 py-1 rounded-full ${
                              domain.gap <= 5 ? 'bg-green-100 text-green-700' :
                              domain.gap <= 15 ? 'bg-amber-100 text-amber-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {domain.gap} point gap
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-600">You: </span>
                              <span className="font-medium">{domain.myScore}%</span>
                            </div>
                            <div>
                              <span className="text-gray-600">{mockData.otherPartnerName}: </span>
                              <span className="font-medium">{domain.partnerScore}%</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Upcoming Sessions */}
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-semibold text-gray-900">Upcoming Sessions</h2>
                    <button className="text-teal-600 hover:text-teal-700 font-medium">
                      View All
                    </button>
                  </div>
                  <div className="space-y-4">
                    {mockData.upcomingSessions.map((session) => (
                      <div key={session.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-teal-200 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center">
                            <Calendar className="h-6 w-6 text-teal-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{session.title}</p>
                            <p className="text-sm text-gray-600">{session.date} at {session.time}</p>
                          </div>
                        </div>
                        <ArrowRight className="h-5 w-5 text-gray-400" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'assessment' && (
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">Assessment Center</h2>
                <div className="text-center py-12">
                  <Target className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Assessment Module</h3>
                  <p className="text-gray-600 mb-6">
                    Complete your relationship assessment to unlock insights and recommendations.
                  </p>
                  <button className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200">
                    {mockData.assessmentComplete ? 'Review Assessment' : 'Continue Assessment'}
                  </button>
                </div>
              </div>
            )}

            {/* Other tabs would be implemented similarly */}
            {activeTab !== 'overview' && activeTab !== 'assessment' && (
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                  {navigation.find(n => n.id === activeTab)?.label}
                </h2>
                <div className="text-center py-12">
                  <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    {React.createElement(navigation.find(n => n.id === activeTab)?.icon || TrendingUp, {
                      className: "h-8 w-8 text-gray-400"
                    })}
                  </div>
                  <p className="text-gray-600">This section is coming soon!</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CouplesDashboard;