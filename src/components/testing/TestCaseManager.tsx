import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, Edit, Trash2, Copy, Play, FileText, Save, X, Upload, 
  BarChart3, Users, Clock, CheckCircle, AlertCircle, Filter,
  Settings, Database, TrendingUp, Activity, Bug, TestTube
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

// Import all the comprehensive components
import TestCaseList from './TestCaseList';
import TestCaseEditor from './TestCaseEditor';
import TestExecutionRunner from './TestExecutionRunner';
import TestResultsViewer from './TestResultsViewer';
import TicketIntegration from './TicketIntegration';
import { ManualTestCase, TestExecutionSession, TestExecution, SupportTicket } from '../../types/testing-system';

// Navigation types
type NavigationView = 'overview' | 'test-cases' | 'executions' | 'results' | 'tickets' | 'analytics';

interface NavigationItem {
  id: NavigationView;
  label: string;
  icon: React.ComponentType<any>;
  description: string;
}

interface DashboardStats {
  totalTestCases: number;
  activeTestCases: number;
  executionsToday: number;
  passRate: number;
  openTickets: number;
  avgExecutionTime: number;
}

interface TestCategory {
  id: string;
  name: string;
  description: string;
  color: string;
}

export const TestCaseManager: React.FC = () => {
  const { user } = useAuth();
  
  // Navigation and UI state
  const [currentView, setCurrentView] = useState<NavigationView>('overview');
  const [loading, setLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    totalTestCases: 0,
    activeTestCases: 0,
    executionsToday: 0,
    passRate: 0,
    openTickets: 0,
    avgExecutionTime: 0
  });
  
  // Data state
  const [testCases, setTestCases] = useState<ManualTestCase[]>([]);
  const [categories, setCategories] = useState<TestCategory[]>([]);
  const [executions, setExecutions] = useState<TestExecution[]>([]);
  const [sessions, setSessions] = useState<TestExecutionSession[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  
  // Component state
  const [selectedTestCase, setSelectedTestCase] = useState<ManualTestCase | null>(null);
  const [activeSession, setActiveSession] = useState<TestExecutionSession | null>(null);
  const [showTestCaseEditor, setShowTestCaseEditor] = useState(false);
  const [showExecutionRunner, setShowExecutionRunner] = useState(false);
  const [showTicketIntegration, setShowTicketIntegration] = useState(false);
  
  // Real-time subscriptions
  const [realTimeSubscriptions, setRealTimeSubscriptions] = useState<any[]>([]);

  // Navigation items
  const navigationItems: NavigationItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: BarChart3,
      description: 'Dashboard overview and key metrics'
    },
    {
      id: 'test-cases',
      label: 'Test Cases',
      icon: TestTube,
      description: 'Manage manual test cases'
    },
    {
      id: 'executions',
      label: 'Executions',
      icon: Play,
      description: 'Execute and monitor test runs'
    },
    {
      id: 'results',
      label: 'Results',
      icon: TrendingUp,
      description: 'View test results and analytics'
    },
    {
      id: 'tickets',
      label: 'Tickets',
      icon: Bug,
      description: 'Support tickets and bug reports'
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: Activity,
      description: 'Advanced analytics and insights'
    }
  ];

  useEffect(() => {
    loadData();
    setupRealTimeSubscriptions();
    return () => {
      // Cleanup subscriptions
      realTimeSubscriptions.forEach(subscription => {
        if (subscription && typeof subscription.unsubscribe === 'function') {
          subscription.unsubscribe();
        }
      });
    };
  }, []);

  // Real-time data updates
  useEffect(() => {
    if (testCases.length > 0) {
      calculateDashboardStats();
    }
  }, [testCases, executions, tickets]);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadTestCases(),
        loadCategories(),
        loadExecutions(),
        loadSessions(),
        loadTickets()
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupRealTimeSubscriptions = useCallback(() => {
    const subscriptions = [];
    
    // Subscribe to test case changes
    const testCaseSubscription = supabase
      .channel('manual_test_cases')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'manual_test_cases' },
        () => loadTestCases()
      )
      .subscribe();
    
    // Subscribe to execution changes
    const executionSubscription = supabase
      .channel('test_executions')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'test_executions' },
        () => loadExecutions()
      )
      .subscribe();
    
    // Subscribe to ticket changes
    const ticketSubscription = supabase
      .channel('support_tickets')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'support_tickets' },
        () => loadTickets()
      )
      .subscribe();
    
    subscriptions.push(testCaseSubscription, executionSubscription, ticketSubscription);
    setRealTimeSubscriptions(subscriptions);
  }, []);

  const loadTestCases = async () => {
    try {
      const { data, error } = await supabase
        .from('manual_test_cases')
        .select(`
          *,
          category:test_categories(id, name, color),
          executions:test_executions(id, status, executed_at)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTestCases(data || []);
    } catch (error) {
      console.error('Error loading test cases:', error);
    }
  };

  const loadExecutions = async () => {
    try {
      const { data, error } = await supabase
        .from('test_executions')
        .select(`
          *,
          test_case:manual_test_cases(id, title, category_id),
          session:test_execution_sessions(id, name, status)
        `)
        .order('executed_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      setExecutions(data || []);
    } catch (error) {
      console.error('Error loading executions:', error);
    }
  };

  const loadSessions = async () => {
    try {
      const { data, error } = await supabase
        .from('test_execution_sessions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setSessions(data || []);
    } catch (error) {
      console.error('Error loading sessions:', error);
    }
  };

  const loadTickets = async () => {
    try {
      const { data, error } = await supabase
        .from('support_tickets')
        .select(`
          *,
          category:support_categories(id, name, color),
          test_execution:test_executions(id, test_case_id)
        `)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      setTickets(data || []);
    } catch (error) {
      console.error('Error loading tickets:', error);
    }
  };

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('test_categories')
        .select('*')
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const calculateDashboardStats = useCallback(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const executionsToday = executions.filter(exec => 
      new Date(exec.executed_at) >= today
    ).length;
    
    const passedExecutions = executions.filter(exec => exec.status === 'passed').length;
    const passRate = executions.length > 0 ? (passedExecutions / executions.length) * 100 : 0;
    
    const openTickets = tickets.filter(ticket => 
      ['open', 'in_progress'].includes(ticket.status)
    ).length;
    
    const avgExecutionTime = executions.length > 0 
      ? executions.reduce((sum, exec) => sum + (exec.execution_time || 0), 0) / executions.length
      : 0;
    
    setDashboardStats({
      totalTestCases: testCases.length,
      activeTestCases: testCases.filter(tc => tc.is_active).length,
      executionsToday,
      passRate: Math.round(passRate),
      openTickets,
      avgExecutionTime: Math.round(avgExecutionTime)
    });
  }, [testCases, executions, tickets]);

  // Component handlers
  const handleTestCaseSelect = (testCase: ManualTestCase) => {
    setSelectedTestCase(testCase);
  };

  const handleTestCaseEdit = (testCase: ManualTestCase) => {
    setSelectedTestCase(testCase);
    setShowTestCaseEditor(true);
  };

  const handleTestCaseCreate = () => {
    setSelectedTestCase(null);
    setShowTestCaseEditor(true);
  };

  const handleTestCaseSave = async (testCase: Partial<ManualTestCase>) => {
    try {
      if (selectedTestCase?.id) {
        // Update existing test case
        const { error } = await supabase
          .from('manual_test_cases')
          .update({ ...testCase, updated_at: new Date().toISOString() })
          .eq('id', selectedTestCase.id);
        if (error) throw error;
      } else {
        // Create new test case
        const { error } = await supabase
          .from('manual_test_cases')
          .insert([{ ...testCase, created_by: user?.id }]);
        if (error) throw error;
      }
      
      await loadTestCases();
      setShowTestCaseEditor(false);
      setSelectedTestCase(null);
    } catch (error) {
      console.error('Error saving test case:', error);
      throw error;
    }
  };

  const handleExecuteTestCase = (testCase: ManualTestCase, session?: TestExecutionSession) => {
    setSelectedTestCase(testCase);
    setActiveSession(session || null);
    setShowExecutionRunner(true);
  };

  const handleExecutionComplete = async (execution: Partial<TestExecution>) => {
    try {
      const { error } = await supabase
        .from('test_executions')
        .insert([{ ...execution, executed_by: user?.id }]);
      if (error) throw error;
      
      await loadExecutions();
      setShowExecutionRunner(false);
      setSelectedTestCase(null);
      setActiveSession(null);
    } catch (error) {
      console.error('Error saving execution:', error);
    }
  };

  const handleCreateTicket = (testCase?: ManualTestCase, execution?: TestExecution) => {
    setSelectedTestCase(testCase || null);
    setShowTicketIntegration(true);
  };

  const handleTicketSave = async (ticket: Partial<SupportTicket>) => {
    try {
      const { error } = await supabase
        .from('support_tickets')
        .insert([{ ...ticket, created_by: user?.id }]);
      if (error) throw error;
      
      await loadTickets();
      setShowTicketIntegration(false);
    } catch (error) {
      console.error('Error creating ticket:', error);
      throw error;
    }
  };

  // Dashboard overview component
  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Test Cases</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalTestCases}</p>
            </div>
            <TestTube className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Cases</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardStats.activeTestCases}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Executions Today</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardStats.executionsToday}</p>
            </div>
            <Play className="h-8 w-8 text-purple-600" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pass Rate</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardStats.passRate}%</p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-600" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Open Tickets</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardStats.openTickets}</p>
            </div>
            <Bug className="h-8 w-8 text-red-600" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Time</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardStats.avgExecutionTime}m</p>
            </div>
            <Clock className="h-8 w-8 text-yellow-600" />
          </div>
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={handleTestCaseCreate}
            className="flex items-center gap-3 p-4 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span className="font-medium">New Test Case</span>
          </button>
          
          <button
            onClick={() => setCurrentView('executions')}
            className="flex items-center gap-3 p-4 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <Play className="h-5 w-5" />
            <span className="font-medium">Run Tests</span>
          </button>
          
          <button
            onClick={() => setCurrentView('results')}
            className="flex items-center gap-3 p-4 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
          >
            <BarChart3 className="h-5 w-5" />
            <span className="font-medium">View Results</span>
          </button>
          
          <button
            onClick={() => handleCreateTicket()}
            className="flex items-center gap-3 p-4 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
          >
            <Bug className="h-5 w-5" />
            <span className="font-medium">Report Bug</span>
          </button>
        </div>
      </div>
      
      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Executions</h3>
          <div className="space-y-3">
            {executions.slice(0, 5).map((execution) => (
              <div key={execution.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{execution.test_case?.title}</p>
                  <p className="text-sm text-gray-600">{new Date(execution.executed_at).toLocaleString()}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  execution.status === 'passed' ? 'bg-green-100 text-green-700' :
                  execution.status === 'failed' ? 'bg-red-100 text-red-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {execution.status}
                </span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Open Tickets</h3>
          <div className="space-y-3">
            {tickets.filter(t => ['open', 'in_progress'].includes(t.status)).slice(0, 5).map((ticket) => (
              <div key={ticket.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{ticket.title}</p>
                  <p className="text-sm text-gray-600">{ticket.priority} priority</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  ticket.status === 'open' ? 'bg-blue-100 text-blue-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {ticket.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Render current view
  const renderCurrentView = () => {
    switch (currentView) {
      case 'overview':
        return renderOverview();
      case 'test-cases':
        return (
          <TestCaseList
            testCases={testCases}
            categories={categories}
            onSelectTestCase={handleTestCaseSelect}
            onEditTestCase={handleTestCaseEdit}
            onExecuteTestCase={handleExecuteTestCase}
            onCreateTestCase={handleTestCaseCreate}
            onCreateTicket={handleCreateTicket}
          />
        );
      case 'executions':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Test Executions</h2>
              <button
                onClick={() => setCurrentView('test-cases')}
                className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
              >
                <Play className="h-4 w-4" />
                Execute Tests
              </button>
            </div>
            {/* Execution list would go here */}
            <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200 text-center">
              <Play className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">No active test executions</p>
              <p className="text-gray-500 text-sm">Select test cases to execute from the Test Cases tab</p>
            </div>
          </div>
        );
      case 'results':
        return (
          <TestResultsViewer
            executions={executions}
            testCases={testCases}
            onCreateTicket={handleCreateTicket}
          />
        );
      case 'tickets':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Support Tickets</h2>
              <button
                onClick={() => handleCreateTicket()}
                className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
              >
                <Bug className="h-4 w-4" />
                New Ticket
              </button>
            </div>
            
            <div className="grid gap-4">
              {tickets.map((ticket) => (
                <div key={ticket.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900">{ticket.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{ticket.description}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          ticket.priority === 'critical' ? 'bg-red-100 text-red-700' :
                          ticket.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                          ticket.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {ticket.priority} priority
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(ticket.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      ticket.status === 'open' ? 'bg-blue-100 text-blue-700' :
                      ticket.status === 'in_progress' ? 'bg-yellow-100 text-yellow-700' :
                      ticket.status === 'resolved' ? 'bg-green-100 text-green-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {ticket.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'analytics':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Analytics & Insights</h2>
            <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200 text-center">
              <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">Advanced Analytics Coming Soon</p>
              <p className="text-gray-500 text-sm">Detailed insights and reporting features will be available here</p>
            </div>
          </div>
        );
      default:
        return renderOverview();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        <span className="ml-3 text-gray-600">Loading test management system...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-6 py-4">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Test Management System</h1>
                <p className="text-gray-600 mt-1">Comprehensive manual testing and quality assurance platform</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-sm text-gray-500">
                  Last updated: {new Date().toLocaleTimeString()}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-6">
            <nav className="flex space-x-8">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id)}
                    className={`flex items-center gap-2 px-3 py-4 border-b-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-purple-500 text-purple-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-6">
          {renderCurrentView()}
        </div>
      </div>

      {/* Modals */}
      {showTestCaseEditor && (
        <TestCaseEditor
          testCase={selectedTestCase}
          categories={categories}
          isOpen={showTestCaseEditor}
          onClose={() => {
            setShowTestCaseEditor(false);
            setSelectedTestCase(null);
          }}
          onSave={handleTestCaseSave}
          mode={selectedTestCase ? 'edit' : 'create'}
        />
      )}

      {showExecutionRunner && selectedTestCase && (
        <TestExecutionRunner
          testCase={selectedTestCase}
          session={activeSession}
          isOpen={showExecutionRunner}
          onClose={() => {
            setShowExecutionRunner(false);
            setSelectedTestCase(null);
            setActiveSession(null);
          }}
          onExecutionComplete={handleExecutionComplete}
          onCreateTicket={(execution) => {
            setShowExecutionRunner(false);
            handleCreateTicket(selectedTestCase, execution);
          }}
        />
      )}

      {showTicketIntegration && (
        <TicketIntegration
          testCase={selectedTestCase}
          isOpen={showTicketIntegration}
          onClose={() => {
            setShowTicketIntegration(false);
            setSelectedTestCase(null);
          }}
          onTicketCreate={handleTicketSave}
          mode="create"
        />
      )}
    </div>
  );
};