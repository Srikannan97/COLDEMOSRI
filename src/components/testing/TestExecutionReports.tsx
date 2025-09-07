/**
 * Test Execution Reports Component
 * 
 * Detailed test execution reports with pass/fail status tracking,
 * historical analysis, and actionable insights.
 */

import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';
import {
  CheckCircle, XCircle, AlertTriangle, Clock, Target, TrendingUp,
  Filter, Download, Eye, ChevronDown, ChevronRight, Search,
  Calendar, Tag, Users, Activity
} from 'lucide-react';

interface TestSession {
  sessionId: string;
  timestamp: Date;
  duration: number;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  teams: TeamResult[];
  issues: Issue[];
  metrics: SessionMetrics;
  artifacts: string[];
}

interface TeamResult {
  id: string;
  name: string;
  emoji: string;
  testsExecuted: number;
  testsPass: number;
  testsFailed: number;
  issuesFound: number;
  duration: number;
  recommendations: string[];
  metrics: any;
}

interface Issue {
  id: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  type: 'bug' | 'performance' | 'security' | 'accessibility' | 'usability';
  team: string;
  status: 'open' | 'in-progress' | 'resolved';
}

interface SessionMetrics {
  overallHealthScore: number;
  qualityScore: number;
  riskAssessment: 'Low' | 'Medium' | 'High' | 'Critical';
  deploymentRecommendation: 'ready' | 'conditional' | 'blocked';
}

interface TestExecutionReportsProps {
  sessions: TestSession[];
}

const COLORS = {
  success: '#22c55e',
  error: '#ef4444', 
  warning: '#f59e0b',
  info: '#06b6d4',
  primary: '#3b82f6'
};

const TestExecutionReports: React.FC<TestExecutionReportsProps> = ({ sessions }) => {
  const [selectedSession, setSelectedSession] = useState<TestSession | null>(null);
  const [expandedTeams, setExpandedTeams] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState({
    dateRange: 'all',
    status: 'all',
    teams: 'all'
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (sessions.length > 0 && !selectedSession) {
      setSelectedSession(sessions[0]);
    }
  }, [sessions, selectedSession]);

  const filteredSessions = sessions.filter(session => {
    const matchesSearch = searchTerm === '' || 
      session.sessionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.teams.some(team => team.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    // Add more filter logic as needed
    return matchesSearch;
  });

  const toggleTeamExpansion = (teamId: string) => {
    const newExpanded = new Set(expandedTeams);
    if (newExpanded.has(teamId)) {
      newExpanded.delete(teamId);
    } else {
      newExpanded.add(teamId);
    }
    setExpandedTeams(newExpanded);
  };

  const generatePassFailData = (session: TestSession) => {
    return session.teams.map(team => ({
      name: team.name.replace(' Team', ''),
      passed: team.testsPass,
      failed: team.testsFailed,
      total: team.testsExecuted
    }));
  };

  const generateTrendData = () => {
    return sessions.map(session => ({
      date: session.timestamp.toLocaleDateString(),
      passRate: (session.passedTests / session.totalTests) * 100,
      totalTests: session.totalTests,
      duration: session.duration / 1000 // Convert to seconds
    }));
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return COLORS.error;
      case 'high': return '#fb7185';
      case 'medium': return COLORS.warning;
      case 'low': return COLORS.info;
      default: return '#6b7280';
    }
  };

  const renderSessionOverview = (session: TestSession) => {
    const passFailData = generatePassFailData(session);
    const pieData = [
      { name: 'Passed', value: session.passedTests, color: COLORS.success },
      { name: 'Failed', value: session.failedTests, color: COLORS.error }
    ];

    return (
      <div className="space-y-6">
        {/* Session Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Target className="h-8 w-8 text-blue-500" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Tests</p>
                <p className="text-2xl font-bold text-gray-900">{session.totalTests}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-500" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Passed</p>
                <p className="text-2xl font-bold text-green-600">{session.passedTests}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <XCircle className="h-8 w-8 text-red-500" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Failed</p>
                <p className="text-2xl font-bold text-red-600">{session.failedTests}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-purple-500" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Duration</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(session.duration / 1000)}s
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pass/Fail by Team Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Test Results by Team</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={passFailData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="passed" fill={COLORS.success} name="Passed" />
                <Bar dataKey="failed" fill={COLORS.error} name="Failed" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Overall Pass/Fail Pie Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Overall Test Results</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quality Metrics */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quality Metrics</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {session.metrics.overallHealthScore}
              </div>
              <div className="text-sm text-gray-600">Health Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {session.metrics.qualityScore}
              </div>
              <div className="text-sm text-gray-600">Quality Score</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${
                session.metrics.riskAssessment === 'Low' ? 'text-green-600' :
                session.metrics.riskAssessment === 'Medium' ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {session.metrics.riskAssessment}
              </div>
              <div className="text-sm text-gray-600">Risk Level</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${
                session.metrics.deploymentRecommendation === 'ready' ? 'text-green-600' :
                session.metrics.deploymentRecommendation === 'conditional' ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {session.metrics.deploymentRecommendation.charAt(0).toUpperCase() + 
                 session.metrics.deploymentRecommendation.slice(1)}
              </div>
              <div className="text-sm text-gray-600">Deployment</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTeamDetails = (session: TestSession) => {
    return (
      <div className="space-y-4">
        {session.teams.map(team => (
          <div key={team.id} className="bg-white rounded-lg shadow">
            <div 
              className="p-6 cursor-pointer flex items-center justify-between"
              onClick={() => toggleTeamExpansion(team.id)}
            >
              <div className="flex items-center">
                <span className="text-2xl mr-3">{team.emoji}</span>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">{team.name}</h3>
                  <p className="text-sm text-gray-600">
                    {team.testsExecuted} tests • {team.testsPass} passed • {team.testsFailed} failed
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  team.testsPass / team.testsExecuted >= 0.9 ? 'bg-green-100 text-green-800' :
                  team.testsPass / team.testsExecuted >= 0.8 ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {Math.round((team.testsPass / team.testsExecuted) * 100)}% Pass Rate
                </div>
                {expandedTeams.has(team.id) ? 
                  <ChevronDown className="h-5 w-5 text-gray-400" /> :
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                }
              </div>
            </div>
            
            {expandedTeams.has(team.id) && (
              <div className="border-t border-gray-200 p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Team Metrics */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Performance Metrics</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Duration:</span>
                        <span className="text-sm font-medium">{Math.round(team.duration / 1000)}s</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Issues Found:</span>
                        <span className="text-sm font-medium text-red-600">{team.issuesFound}</span>
                      </div>
                      {team.metrics && Object.entries(team.metrics).map(([key, value]) => (
                        <div key={key} className="flex justify-between">
                          <span className="text-sm text-gray-600 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}:
                          </span>
                          <span className="text-sm font-medium">
                            {typeof value === 'number' ? 
                              (key.includes('Score') || key.includes('Percent') ? `${value}%` : value) : 
                              String(value)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Recommendations</h4>
                    <ul className="space-y-2">
                      {team.recommendations.map((rec, index) => (
                        <li key={index} className="text-sm text-gray-700 flex items-start">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderHistoricalTrends = () => {
    const trendData = generateTrendData();

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Pass Rate Trends</h3>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="passRate" 
                stroke={COLORS.primary} 
                strokeWidth={2}
                name="Pass Rate (%)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Test Volume Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="totalTests" fill={COLORS.info} name="Total Tests" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Execution Time Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="duration" 
                  stroke={COLORS.warning} 
                  strokeWidth={2}
                  name="Duration (s)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header with Session Selector and Controls */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-900">Test Execution Reports</h2>
          <p className="text-gray-600">Detailed analysis of test runs and results</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search sessions..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select 
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            value={selectedSession?.sessionId || ''}
            onChange={(e) => {
              const session = sessions.find(s => s.sessionId === e.target.value);
              setSelectedSession(session || null);
            }}
          >
            {sessions.map(session => (
              <option key={session.sessionId} value={session.sessionId}>
                {session.sessionId} ({session.timestamp.toLocaleDateString()})
              </option>
            ))}
          </select>

          <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview' },
            { id: 'teams', name: 'Team Details' },
            { id: 'trends', name: 'Historical Trends' }
          ].map(tab => (
            <button
              key={tab.id}
              className="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm"
            >
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      {selectedSession ? (
        <div className="space-y-6">
          {renderSessionOverview(selectedSession)}
          {renderTeamDetails(selectedSession)}
          {renderHistoricalTrends()}
        </div>
      ) : (
        <div className="text-center py-12">
          <Target className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No test sessions</h3>
          <p className="mt-1 text-sm text-gray-500">
            Test execution reports will appear here once tests are run.
          </p>
        </div>
      )}
    </div>
  );
};

export default TestExecutionReports;