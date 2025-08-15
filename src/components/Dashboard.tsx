import React, { useState } from 'react';
import { 
  Target, 
  Calendar, 
  BookOpen, 
  TrendingUp, 
  Heart, 
  Clock,
  ArrowRight,
  CheckCircle,
  Circle,
  LogOut
} from 'lucide-react';

interface DashboardProps {
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('overview');

  const goals = [
    { id: 1, title: 'Improve daily communication', completed: true, progress: 100 },
    { id: 2, title: 'Schedule weekly date nights', completed: true, progress: 100 },
    { id: 3, title: 'Practice active listening', completed: false, progress: 75 },
    { id: 4, title: 'Express appreciation daily', completed: false, progress: 60 },
  ];

  const upcomingSessions = [
    { id: 1, title: 'Communication Workshop', date: '2025-01-15', time: '2:00 PM', type: 'Group' },
    { id: 2, title: 'Individual Session', date: '2025-01-18', time: '10:00 AM', type: 'One-on-One' },
    { id: 3, title: 'Couples Check-in', date: '2025-01-22', time: '6:00 PM', type: 'Couples' },
  ];

  const recentProgress = [
    { week: 'Week 1', score: 65 },
    { week: 'Week 2', score: 72 },
    { week: 'Week 3', score: 78 },
    { week: 'Week 4', score: 85 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <Heart className="h-8 w-8 text-teal-600" />
              <span className="text-xl font-bold text-gray-900">HeartConnect</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gray-600">Welcome back, Sarah!</span>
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
                {[
                  { id: 'overview', label: 'Overview', icon: TrendingUp },
                  { id: 'goals', label: 'Goals', icon: Target },
                  { id: 'sessions', label: 'Sessions', icon: Calendar },
                  { id: 'resources', label: 'Resources', icon: BookOpen },
                ].map(({ id, label, icon: Icon }) => (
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
                {/* Progress Overview */}
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                  <h2 className="text-2xl font-semibold text-gray-900 mb-6">Your Progress</h2>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="bg-teal-50 rounded-xl p-6 text-center">
                      <div className="text-3xl font-bold text-teal-600 mb-2">85%</div>
                      <div className="text-sm text-gray-600">Overall Progress</div>
                    </div>
                    <div className="bg-rose-50 rounded-xl p-6 text-center">
                      <div className="text-3xl font-bold text-rose-600 mb-2">12</div>
                      <div className="text-sm text-gray-600">Sessions Completed</div>
                    </div>
                    <div className="bg-amber-50 rounded-xl p-6 text-center">
                      <div className="text-3xl font-bold text-amber-600 mb-2">8</div>
                      <div className="text-sm text-gray-600">Goals Achieved</div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Next Session</h3>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Communication Workshop</p>
                        <p className="text-sm text-gray-600">Jan 15, 2025 at 2:00 PM</p>
                      </div>
                      <Calendar className="h-8 w-8 text-teal-600" />
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Exercise</h3>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Gratitude Practice</p>
                        <p className="text-sm text-gray-600">5 minutes remaining</p>
                      </div>
                      <ArrowRight className="h-8 w-8 text-teal-600" />
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Activity</h3>
                  <div className="space-y-4">
                    {[
                      { action: 'Completed weekly reflection', time: '2 days ago', type: 'exercise' },
                      { action: 'Attended communication workshop', time: '5 days ago', type: 'session' },
                      { action: 'Set new relationship goal', time: '1 week ago', type: 'goal' },
                    ].map((activity, index) => (
                      <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                        <div className={`w-2 h-2 rounded-full ${
                          activity.type === 'exercise' ? 'bg-teal-500' :
                          activity.type === 'session' ? 'bg-rose-500' : 'bg-amber-500'
                        }`}></div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{activity.action}</p>
                          <p className="text-sm text-gray-600">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'goals' && (
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-semibold text-gray-900">Your Goals</h2>
                  <button className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition-colors duration-200">
                    Add Goal
                  </button>
                </div>
                <div className="space-y-4">
                  {goals.map((goal) => (
                    <div key={goal.id} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-teal-200 transition-colors duration-200">
                      <button className="flex-shrink-0">
                        {goal.completed ? (
                          <CheckCircle className="h-6 w-6 text-teal-600" />
                        ) : (
                          <Circle className="h-6 w-6 text-gray-400" />
                        )}
                      </button>
                      <div className="flex-1">
                        <p className={`font-medium ${goal.completed ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                          {goal.title}
                        </p>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div
                            className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${goal.progress}%` }}
                          ></div>
                        </div>
                      </div>
                      <span className="text-sm text-gray-500">{goal.progress}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'sessions' && (
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-semibold text-gray-900">Upcoming Sessions</h2>
                  <button className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition-colors duration-200">
                    Book Session
                  </button>
                </div>
                <div className="space-y-4">
                  {upcomingSessions.map((session) => (
                    <div key={session.id} className="flex items-center justify-between p-6 border border-gray-200 rounded-lg hover:border-teal-200 transition-colors duration-200">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center">
                          <Calendar className="h-6 w-6 text-teal-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{session.title}</p>
                          <p className="text-sm text-gray-600">{session.date} at {session.time}</p>
                          <span className="text-xs font-medium text-teal-600 bg-teal-50 px-2 py-1 rounded-full">
                            {session.type}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-gray-400" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'resources' && (
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">Your Resources</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  {[
                    { title: 'Communication Exercises', type: 'Interactive', status: 'In Progress' },
                    { title: 'Relationship Assessment', type: 'Quiz', status: 'Completed' },
                    { title: 'Love Languages Guide', type: 'Article', status: 'New' },
                    { title: 'Conflict Resolution Toolkit', type: 'Worksheet', status: 'Available' },
                  ].map((resource, index) => (
                    <div key={index} className="p-6 border border-gray-200 rounded-lg hover:border-teal-200 transition-colors duration-200 cursor-pointer">
                      <div className="flex items-start justify-between mb-3">
                        <BookOpen className="h-6 w-6 text-teal-600" />
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                          resource.status === 'Completed' ? 'bg-green-100 text-green-600' :
                          resource.status === 'In Progress' ? 'bg-amber-100 text-amber-600' :
                          resource.status === 'New' ? 'bg-rose-100 text-rose-600' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {resource.status}
                        </span>
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-2">{resource.title}</h3>
                      <p className="text-sm text-gray-600">{resource.type}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;