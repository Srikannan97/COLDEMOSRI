import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Brain, AlertTriangle, CheckCircle, Clock, Users, Zap, 
  TrendingUp, Filter, Search, Eye, MessageSquare, Settings, Download,
  RefreshCw, Play, Pause, RotateCcw
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface DashboardStats {
  totalTickets: number;
  openTickets: number;
  criticalTickets: number;
  testFailures: number;
  avgResolutionTime: number;
  slaBreaches: number;
  aiAnalysisCount: number;
  patternDetectionCount: number;
}

interface TicketWithAnalysis {
  id: string;
  ticket_number: string;
  title: string;
  status: string;
  priority: string;
  severity: string;
  category: any;
  created_at: string;
  due_date: string;
  sla_breached: boolean;
  analysis?: {
    confidence: number;
    rootCause?: string;
    suggestedSolution?: string;
    suggestedPriority?: string;
  };
}

interface TestFailureWithAnalysis {
  id: string;
  test_case: any;
  status: string;
  failure_reason: string;
  severity: string;
  executed_at: string;
  analysis?: {
    confidence: number;
    rootCause?: string;
    suggestedSolution?: string;
  };
}

export const IssueManagementDashboard: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalTickets: 0,
    openTickets: 0,
    criticalTickets: 0,
    testFailures: 0,
    avgResolutionTime: 0,
    slaBreaches: 0,
    aiAnalysisCount: 0,
    patternDetectionCount: 0
  });

  const [tickets, setTickets] = useState<TicketWithAnalysis[]>([]);
  const [testFailures, setTestFailures] = useState<TestFailureWithAnalysis[]>([]);
  const [patterns, setPatterns] = useState<any[]>([]);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'tickets' | 'tests' | 'patterns' | 'analytics'>('overview');

  const [filters, setFilters] = useState({
    timeframe: '7d',
    priority: 'all',
    status: 'all',
    category: 'all',
    search: ''
  });

  useEffect(() => {
    loadDashboardData();
  }, [filters.timeframe]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadStats(),
        loadTickets(),
        loadTestFailures(),
        loadPatterns()
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      // Get date range based on timeframe
      const cutoffDate = new Date();
      const days = filters.timeframe === '24h' ? 1 : filters.timeframe === '7d' ? 7 : 30;
      cutoffDate.setDate(cutoffDate.getDate() - days);

      // Load ticket stats
      const { data: ticketStats } = await supabase
        .from('support_tickets')
        .select('status, priority, severity, sla_breached, created_at, resolved_at')
        .gte('created_at', cutoffDate.toISOString());

      // Load test stats
      const { data: testStats } = await supabase
        .from('test_executions')
        .select('status, severity, executed_at')
        .eq('status', 'fail')
        .gte('executed_at', cutoffDate.toISOString());

      // Load AI analysis stats
      const { data: analysisStats } = await supabase
        .from('issue_analysis')
        .select('id, analysis_type')
        .gte('analyzed_at', cutoffDate.toISOString());

      // Calculate stats
      const totalTickets = ticketStats?.length || 0;
      const openTickets = ticketStats?.filter(t => ['open', 'in_progress'].includes(t.status)).length || 0;
      const criticalTickets = ticketStats?.filter(t => ['urgent', 'critical'].includes(t.priority || t.severity)).length || 0;
      const testFailures = testStats?.length || 0;
      const slaBreaches = ticketStats?.filter(t => t.sla_breached).length || 0;

      // Calculate average resolution time
      const resolvedTickets = ticketStats?.filter(t => t.resolved_at) || [];
      const avgResolutionTime = resolvedTickets.length > 0 
        ? resolvedTickets.reduce((sum, ticket) => {
            const created = new Date(ticket.created_at);
            const resolved = new Date(ticket.resolved_at);
            return sum + (resolved.getTime() - created.getTime());
          }, 0) / (resolvedTickets.length * 1000 * 60 * 60) // Convert to hours
        : 0;

      setStats({
        totalTickets,
        openTickets,
        criticalTickets,
        testFailures,
        avgResolutionTime: Math.round(avgResolutionTime),
        slaBreaches,
        aiAnalysisCount: analysisStats?.length || 0,
        patternDetectionCount: analysisStats?.filter(a => a.analysis_type === 'pattern_detection').length || 0
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadTickets = async () => {
    try {
      const { data: ticketsData } = await supabase
        .from('support_tickets')
        .select(`
          *,
          category:support_categories(*),
          analysis:issue_analysis(
            confidence_score,
            analysis_result,
            suggested_priority
          )
        `)
        .order('created_at', { ascending: false })
        .limit(100);

      const formattedTickets = (ticketsData || []).map(ticket => ({
        ...ticket,
        analysis: ticket.analysis?.[0] ? {
          confidence: ticket.analysis[0].confidence_score,
          rootCause: ticket.analysis[0].analysis_result?.rootCause,
          suggestedSolution: ticket.analysis[0].analysis_result?.suggestedSolution,
          suggestedPriority: ticket.analysis[0].suggested_priority
        } : undefined
      }));

      setTickets(formattedTickets);
    } catch (error) {
      console.error('Error loading tickets:', error);
    }
  };

  const loadTestFailures = async () => {
    try {
      const { data: failuresData } = await supabase
        .from('test_executions')
        .select(`
          *,
          test_case:manual_test_cases(
            *,
            category:test_categories(*)
          ),
          analysis:issue_analysis(
            confidence_score,
            analysis_result
          )
        `)
        .eq('status', 'fail')
        .order('executed_at', { ascending: false })
        .limit(50);

      const formattedFailures = (failuresData || []).map(failure => ({
        ...failure,
        analysis: failure.analysis?.[0] ? {
          confidence: failure.analysis[0].confidence_score,
          rootCause: failure.analysis[0].analysis_result?.rootCause,
          suggestedSolution: failure.analysis[0].analysis_result?.suggestedSolution
        } : undefined
      }));

      setTestFailures(formattedFailures);
    } catch (error) {
      console.error('Error loading test failures:', error);
    }
  };

  const loadPatterns = async () => {
    try {
      // const detectedPatterns = await claudeFlowIntegration.detectPatterns(filters.timeframe as any);
      const detectedPatterns: any[] = []; // Temporarily disabled
      setPatterns(detectedPatterns);
    } catch (error) {
      console.error('Error loading patterns:', error);
      setPatterns([]);
    }
  };

  const runAIAnalysis = async (type: 'tickets' | 'tests' | 'patterns' = 'patterns') => {
    setAiAnalyzing(true);
    try {
      switch (type) {
        case 'tickets':
          // Analyze recent unanalyzed tickets
          const unanalyzedTickets = tickets.filter(t => !t.analysis).slice(0, 5);
          for (const ticket of unanalyzedTickets) {
            // await claudeFlowIntegration.analyzeTicket(ticket.id);
            console.log('AI analysis temporarily disabled for ticket:', ticket.id);
          }
          break;

        case 'tests':
          // Analyze recent test failures
          const unanalyzedFailures = testFailures.filter(t => !t.analysis).slice(0, 5);
          for (const failure of unanalyzedFailures) {
            // await claudeFlowIntegration.analyzeTestFailure(failure.id);
            console.log('AI analysis temporarily disabled for test failure:', failure.id);
          }
          break;

        case 'patterns':
          // Detect new patterns
          // const newPatterns = await claudeFlowIntegration.detectPatterns(filters.timeframe as any);
          const newPatterns: any[] = []; // Temporarily disabled
          setPatterns(newPatterns);
          break;
      }

      // Reload data to show analysis results
      await loadDashboardData();
    } catch (error) {
      console.error('Error running AI analysis:', error);
      alert('Error running AI analysis. Please try again.');
    } finally {
      setAiAnalyzing(false);
    }
  };

  const exportData = async (type: 'tickets' | 'tests' | 'patterns') => {
    try {
      let data: any[] = [];
      let filename = '';

      switch (type) {
        case 'tickets':
          data = tickets;
          filename = `tickets-export-${new Date().toISOString().split('T')[0]}.json`;
          break;
        case 'tests':
          data = testFailures;
          filename = `test-failures-export-${new Date().toISOString().split('T')[0]}.json`;
          break;
        case 'patterns':
          data = patterns;
          filename = `patterns-export-${new Date().toISOString().split('T')[0]}.json`;
          break;
      }

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting data:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      open: 'text-blue-600 bg-blue-100',
      in_progress: 'text-yellow-600 bg-yellow-100',
      pending: 'text-orange-600 bg-orange-100',
      resolved: 'text-green-600 bg-green-100',
      closed: 'text-gray-600 bg-gray-100',
      fail: 'text-red-600 bg-red-100',
      pass: 'text-green-600 bg-green-100'
    };
    return colors[status] || 'text-gray-600 bg-gray-100';
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      urgent: 'text-red-700 bg-red-200',
      critical: 'text-red-700 bg-red-200',
      high: 'text-orange-700 bg-orange-200',
      major: 'text-orange-700 bg-orange-200',
      medium: 'text-yellow-700 bg-yellow-200',
      minor: 'text-yellow-700 bg-yellow-200',
      low: 'text-green-700 bg-green-200',
      cosmetic: 'text-green-700 bg-green-200'
    };
    return colors[priority] || 'text-gray-700 bg-gray-200';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Issue Management Dashboard</h1>
            <p className="text-gray-600">AI-powered issue tracking and pattern analysis</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => runAIAnalysis('patterns')}
              disabled={aiAnalyzing}
              className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50"
            >
              {aiAnalyzing ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Brain size={16} />
                  Run AI Analysis
                </>
              )}
            </button>
            <button
              onClick={loadDashboardData}
              className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Open Tickets</p>
              <p className="text-2xl font-bold text-gray-900">{stats.openTickets}</p>
              <p className="text-xs text-gray-500">of {stats.totalTickets} total</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Critical Issues</p>
              <p className="text-2xl font-bold text-red-600">{stats.criticalTickets}</p>
              <p className="text-xs text-gray-500">requires attention</p>
            </div>
            <Zap className="h-8 w-8 text-red-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Test Failures</p>
              <p className="text-2xl font-bold text-orange-600">{stats.testFailures}</p>
              <p className="text-xs text-gray-500">in {filters.timeframe}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-orange-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Resolution</p>
              <p className="text-2xl font-bold text-green-600">{stats.avgResolutionTime}h</p>
              <p className="text-xs text-gray-500">SLA: {stats.slaBreaches} breaches</p>
            </div>
            <Clock className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">AI Analysis</p>
              <p className="text-2xl font-bold text-purple-600">{stats.aiAnalysisCount}</p>
              <p className="text-xs text-gray-500">insights generated</p>
            </div>
            <Brain className="h-8 w-8 text-purple-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Patterns Found</p>
              <p className="text-2xl font-bold text-indigo-600">{stats.patternDetectionCount}</p>
              <p className="text-xs text-gray-500">by AI detection</p>
            </div>
            <TrendingUp className="h-8 w-8 text-indigo-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-2xl font-bold text-teal-600">247</p>
              <p className="text-xs text-gray-500">reporting issues</p>
            </div>
            <Users className="h-8 w-8 text-teal-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-green-600">94.2%</p>
              <p className="text-xs text-gray-500">issue resolution</p>
            </div>
            <BarChart3 className="h-8 w-8 text-green-600" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Timeframe</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              value={filters.timeframe}
              onChange={(e) => setFilters(prev => ({ ...prev, timeframe: e.target.value }))}
            >
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              value={filters.priority}
              onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
            >
              <option value="all">All Status</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Search size={16} className="inline mr-1" />
              Search
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              placeholder="Search issues..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
            />
          </div>

          <div className="flex items-end gap-2">
            <button
              onClick={() => exportData('tickets')}
              className="flex items-center gap-2 bg-gray-100 text-gray-700 px-3 py-2 rounded-md hover:bg-gray-200 text-sm"
            >
              <Download size={16} />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          {[
            { key: 'overview', label: 'Overview', icon: BarChart3 },
            { key: 'tickets', label: 'Support Tickets', icon: MessageSquare },
            { key: 'tests', label: 'Test Failures', icon: CheckCircle },
            { key: 'patterns', label: 'AI Patterns', icon: Brain },
            { key: 'analytics', label: 'Analytics', icon: TrendingUp }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setSelectedTab(tab.key as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                  selectedTab === tab.key
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {selectedTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Critical Issues */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <AlertTriangle className="text-red-600" size={20} />
              Critical Issues Requiring Attention
            </h3>
            <div className="space-y-3">
              {tickets
                .filter(t => ['urgent', 'critical'].includes(t.priority) && ['open', 'in_progress'].includes(t.status))
                .slice(0, 5)
                .map(ticket => (
                  <div key={ticket.id} className="border border-red-200 rounded-lg p-3 bg-red-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-xs text-purple-600">{ticket.ticket_number}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                            {ticket.priority}
                          </span>
                          {ticket.sla_breached && (
                            <span className="text-red-600 text-xs font-medium">SLA BREACH</span>
                          )}
                        </div>
                        <h4 className="font-medium text-sm text-gray-900 mb-1">{ticket.title}</h4>
                        {ticket.analysis && (
                          <div className="text-xs text-gray-600">
                            <div className="flex items-center gap-1">
                              <Brain size={12} />
                              AI Confidence: {Math.round(ticket.analysis.confidence * 100)}%
                            </div>
                            {ticket.analysis.rootCause && (
                              <div className="mt-1 text-gray-800">
                                Root Cause: {ticket.analysis.rootCause}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        Due: {new Date(ticket.due_date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* AI Pattern Insights */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Brain className="text-purple-600" size={20} />
              AI Pattern Detection
            </h3>
            <div className="space-y-3">
              {patterns.slice(0, 5).map((pattern, index) => (
                <div key={index} className="border border-purple-200 rounded-lg p-3 bg-purple-50">
                  <h4 className="font-medium text-sm text-gray-900 mb-2">{pattern.pattern}</h4>
                  <div className="text-xs text-gray-600 mb-2">
                    Frequency: {pattern.frequency} occurrences
                  </div>
                  <div className="text-xs text-gray-700">
                    <strong>Suggested Actions:</strong>
                    <ul className="list-disc list-inside ml-2 mt-1">
                      {pattern.suggestedActions.slice(0, 2).map((action: string, actionIndex: number) => (
                        <li key={actionIndex}>{action}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedTab === 'tickets' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Support Tickets</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => runAIAnalysis('tickets')}
                  disabled={aiAnalyzing}
                  className="flex items-center gap-2 bg-purple-600 text-white px-3 py-2 rounded-md hover:bg-purple-700 disabled:opacity-50 text-sm"
                >
                  <Brain size={14} />
                  Analyze Selected
                </button>
                <button
                  onClick={() => exportData('tickets')}
                  className="flex items-center gap-2 bg-gray-100 text-gray-700 px-3 py-2 rounded-md hover:bg-gray-200 text-sm"
                >
                  <Download size={14} />
                  Export
                </button>
              </div>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ticket
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    AI Analysis
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {tickets
                  .filter(ticket => {
                    const matchesPriority = filters.priority === 'all' || ticket.priority === filters.priority;
                    const matchesStatus = filters.status === 'all' || ticket.status === filters.status;
                    const matchesSearch = !filters.search || 
                      ticket.title.toLowerCase().includes(filters.search.toLowerCase()) ||
                      ticket.ticket_number.toLowerCase().includes(filters.search.toLowerCase());
                    
                    return matchesPriority && matchesStatus && matchesSearch;
                  })
                  .slice(0, 50)
                  .map(ticket => (
                    <tr key={ticket.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-mono text-sm text-purple-600 mb-1">{ticket.ticket_number}</div>
                          <div className="text-sm font-medium text-gray-900 line-clamp-1">{ticket.title}</div>
                          {ticket.sla_breached && (
                            <div className="text-xs text-red-600 font-medium">SLA BREACHED</div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                          {ticket.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: ticket.category?.color }}
                          ></span>
                          <span className="text-sm text-gray-700">{ticket.category?.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {ticket.analysis ? (
                          <div className="text-xs">
                            <div className="flex items-center gap-1 text-purple-600 mb-1">
                              <Brain size={12} />
                              {Math.round(ticket.analysis.confidence * 100)}% confidence
                            </div>
                            {ticket.analysis.suggestedPriority && ticket.analysis.suggestedPriority !== ticket.priority && (
                              <div className="text-orange-600">
                                Suggested: {ticket.analysis.suggestedPriority}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">Not analyzed</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(ticket.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button className="text-purple-600 hover:text-purple-700">
                            <Eye size={16} />
                          </button>
                          <button className="text-gray-600 hover:text-gray-700">
                            <Settings size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedTab === 'patterns' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Brain className="text-purple-600" size={20} />
              AI-Detected Patterns
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => runAIAnalysis('patterns')}
                disabled={aiAnalyzing}
                className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 disabled:opacity-50"
              >
                {aiAnalyzing ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Brain size={16} />
                    Detect New Patterns
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {patterns.map((pattern, index) => (
              <div key={index} className="border border-purple-200 rounded-lg p-6 bg-gradient-to-br from-purple-50 to-white">
                <div className="flex items-start justify-between mb-4">
                  <h4 className="font-semibold text-lg text-gray-900">{pattern.pattern}</h4>
                  <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-sm font-medium">
                    {pattern.frequency} occurrences
                  </span>
                </div>

                <div className="mb-4">
                  <h5 className="font-medium text-sm text-gray-700 mb-2">Affected Tickets:</h5>
                  <div className="flex flex-wrap gap-2">
                    {pattern.affectedTickets.map((ticketId: string) => (
                      <span key={ticketId} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-mono">
                        {ticketId}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="font-medium text-sm text-gray-700 mb-2">Suggested Actions:</h5>
                  <ul className="space-y-1">
                    {pattern.suggestedActions.map((action: string, actionIndex: number) => (
                      <li key={actionIndex} className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="text-purple-600 mt-1">•</span>
                        {action}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {patterns.length === 0 && (
            <div className="text-center py-12">
              <Brain size={48} className="text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">No patterns detected yet</p>
              <p className="text-gray-400">Run AI analysis to discover issue patterns and trends.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};