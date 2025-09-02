import React, { useState } from 'react';
import { 
  TestTube, MessageCircle, BarChart3, Settings, Users, 
  ClipboardList, Play, Brain, AlertTriangle, HelpCircle,
  Activity, Shield, Accessibility, TrendingUp, FileText
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { ManualTestDashboard } from './ManualTestDashboard';
import { TestCaseManager } from './TestCaseManager';
import { SupportTicketSystem } from '../support/SupportTicketSystem';
import { IssueManagementDashboard } from '../admin/IssueManagementDashboard';
import TestManagementDashboard from './TestManagementDashboard';
import { TestingErrorBoundary } from './TestingErrorBoundary';

type TabKey = 'comprehensive' | 'dashboard' | 'test-cases' | 'test-execution' | 'support' | 'admin' | 'help';

interface TabConfig {
  key: TabKey;
  label: string;
  icon: React.ComponentType<any>;
  description: string;
  roles?: string[]; // Restrict access to certain roles
}

const tabs: TabConfig[] = [
  {
    key: 'comprehensive',
    label: 'Test Management',
    icon: Activity,
    description: 'Comprehensive test execution reports and analytics',
    roles: ['admin', 'tester', 'developer']
  },
  {
    key: 'dashboard',
    label: 'Overview',
    icon: BarChart3,
    description: 'Testing and support overview'
  },
  {
    key: 'test-cases',
    label: 'Test Cases',
    icon: ClipboardList,
    description: 'Manage manual test cases',
    roles: ['admin', 'tester', 'developer']
  },
  {
    key: 'test-execution',
    label: 'Test Execution',
    icon: Play,
    description: 'Execute manual tests',
    roles: ['admin', 'tester']
  },
  {
    key: 'support',
    label: 'Support Tickets',
    icon: MessageCircle,
    description: 'Report issues and get help'
  },
  {
    key: 'admin',
    label: 'Issue Management',
    icon: Brain,
    description: 'AI-powered issue analysis',
    roles: ['admin', 'support', 'developer']
  },
  {
    key: 'help',
    label: 'Help & Guide',
    icon: HelpCircle,
    description: 'Testing and support documentation'
  }
];

export const TestingSupport: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>('comprehensive');
  
  // Mock user role check - replace with actual role checking logic
  const getUserRoles = (): string[] => {
    // Allow demo access for unauthenticated users
    if (!user) return ['user', 'tester']; // Demo access
    
    // This would typically come from user metadata or a roles table
    if (user?.email?.includes('admin')) return ['admin', 'tester', 'developer', 'support'];
    if (user?.email?.includes('tester')) return ['tester'];
    if (user?.email?.includes('dev')) return ['developer', 'tester'];
    return ['user']; // Default user role
  };

  const userRoles = getUserRoles();
  
  const hasAccess = (tabRoles?: string[]): boolean => {
    if (!tabRoles) return true; // No role restriction
    return tabRoles.some(role => userRoles.includes(role));
  };

  const availableTabs = tabs.filter(tab => hasAccess(tab.roles));

  const renderTabContent = () => {
    switch (activeTab) {
      case 'comprehensive':
        return <TestManagementDashboard />;
      case 'dashboard':
        return <DashboardOverview />;
      case 'test-cases':
        return <TestCaseManager />;
      case 'test-execution':
        return <ManualTestDashboard />;
      case 'support':
        return <SupportTicketSystem />;
      case 'admin':
        return <IssueManagementDashboard />;
      case 'help':
        return <HelpGuide />;
      default:
        return <TestManagementDashboard />;
    }
  };

  return (
    <TestingErrorBoundary componentName="TestingSupport">
      <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <TestTube className="text-purple-600" size={28} />
                Testing & Support Center
              </h1>
              <p className="text-gray-600 mt-1">Comprehensive quality assurance and customer support</p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                {userRoles.includes('admin') ? 'Admin' : 
                 userRoles.includes('tester') ? 'Tester' : 
                 userRoles.includes('developer') ? 'Developer' : 'User'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8">
            {availableTabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 whitespace-nowrap ${
                    activeTab === tab.key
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
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {renderTabContent()}
      </div>
    </div>
    </TestingErrorBoundary>
  );
};

// Dashboard Overview Component
const DashboardOverview: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg shadow-lg p-8 text-white">
        <h2 className="text-3xl font-bold mb-4">Welcome to Testing & Support</h2>
        <p className="text-lg mb-6 opacity-90">
          Comprehensive quality assurance and customer support for HeartConnect
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white bg-opacity-20 rounded-lg p-4">
            <TestTube size={32} className="mb-2" />
            <h3 className="font-semibold text-lg">Manual Testing</h3>
            <p className="text-sm opacity-90">Execute test cases and track quality metrics</p>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg p-4">
            <MessageCircle size={32} className="mb-2" />
            <h3 className="font-semibold text-lg">Support Tickets</h3>
            <p className="text-sm opacity-90">Report issues and get help from our team</p>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg p-4">
            <Brain size={32} className="mb-2" />
            <h3 className="font-semibold text-lg">AI Analysis</h3>
            <p className="text-sm opacity-90">Smart issue detection and resolution</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Test Cases</p>
              <p className="text-2xl font-bold text-gray-900">247</p>
            </div>
            <ClipboardList className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Test Runs</p>
              <p className="text-2xl font-bold text-gray-900">1,432</p>
            </div>
            <Play className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Open Tickets</p>
              <p className="text-2xl font-bold text-gray-900">23</p>
            </div>
            <MessageCircle className="h-8 w-8 text-orange-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-gray-900">94.2%</p>
            </div>
            <BarChart3 className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="text-red-600" size={20} />
            Recent Issues
          </h3>
          <div className="space-y-3">
            {[
              { id: 'HC-2025-0001', title: 'Login fails on Safari browser', priority: 'high', time: '2 hours ago' },
              { id: 'HC-2025-0002', title: 'Assessment not saving progress', priority: 'critical', time: '4 hours ago' },
              { id: 'HC-2025-0003', title: 'UI alignment issues on mobile', priority: 'medium', time: '1 day ago' }
            ].map(issue => (
              <div key={issue.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-mono text-xs text-purple-600 mb-1">{issue.id}</div>
                  <div className="font-medium text-sm">{issue.title}</div>
                </div>
                <div className="text-right">
                  <div className={`text-xs font-medium px-2 py-1 rounded-full ${
                    issue.priority === 'critical' ? 'bg-red-200 text-red-700' :
                    issue.priority === 'high' ? 'bg-orange-200 text-orange-700' :
                    'bg-yellow-200 text-yellow-700'
                  }`}>
                    {issue.priority}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">{issue.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Brain className="text-purple-600" size={20} />
            AI Insights
          </h3>
          <div className="space-y-4">
            <div className="border border-purple-200 rounded-lg p-4 bg-purple-50">
              <h4 className="font-medium text-sm mb-2">Pattern Detected</h4>
              <p className="text-sm text-gray-700 mb-2">
                Authentication failures are increasing on Safari browsers (12 occurrences in 24h)
              </p>
              <div className="text-xs text-purple-600 font-medium">
                Suggested: Update cookie handling for Safari compatibility
              </div>
            </div>
            
            <div className="border border-green-200 rounded-lg p-4 bg-green-50">
              <h4 className="font-medium text-sm mb-2">Resolution Success</h4>
              <p className="text-sm text-gray-700 mb-2">
                Assessment timeout issues resolved - 0 new reports in 48h
              </p>
              <div className="text-xs text-green-600 font-medium">
                Database optimization successful
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Help Guide Component
const HelpGuide: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Testing & Support Guide</h2>
        
        <div className="space-y-8">
          {/* For Testers */}
          <section>
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TestTube className="text-blue-600" size={24} />
              For Manual Testers
            </h3>
            <div className="bg-blue-50 rounded-lg p-6">
              <h4 className="font-semibold mb-3">Getting Started</h4>
              <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
                <li>Navigate to <strong>Test Cases</strong> to view available test cases</li>
                <li>Use <strong>Test Execution</strong> to run manual tests and record results</li>
                <li>Document failures with screenshots and detailed descriptions</li>
                <li>Track test coverage and success rates in the dashboard</li>
              </ol>
              
              <h4 className="font-semibold mt-6 mb-3">Best Practices</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                <li>Always test on multiple browsers and devices as specified</li>
                <li>Include clear reproduction steps for any failures</li>
                <li>Upload screenshots or videos when reporting issues</li>
                <li>Use the provided test data and follow prerequisites</li>
              </ul>
            </div>
          </section>

          {/* For Users */}
          <section>
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MessageCircle className="text-green-600" size={24} />
              For Application Users
            </h3>
            <div className="bg-green-50 rounded-lg p-6">
              <h4 className="font-semibold mb-3">Reporting Issues</h4>
              <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
                <li>Go to <strong>Support Tickets</strong> to create a new issue report</li>
                <li>Choose the appropriate category and priority</li>
                <li>Provide detailed steps to reproduce the problem</li>
                <li>Include screenshots or attachments if helpful</li>
                <li>Monitor your ticket status and respond to any follow-up questions</li>
              </ol>
              
              <h4 className="font-semibold mt-6 mb-3">What to Include</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                <li>Exact error messages or unexpected behavior</li>
                <li>Steps you took before the issue occurred</li>
                <li>Browser and device information (automatically captured)</li>
                <li>Your expected vs. actual results</li>
              </ul>
            </div>
          </section>

          {/* For Admins */}
          <section>
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Brain className="text-purple-600" size={24} />
              For Administrators
            </h3>
            <div className="bg-purple-50 rounded-lg p-6">
              <h4 className="font-semibold mb-3">Issue Management</h4>
              <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
                <li>Use <strong>Issue Management</strong> for AI-powered analysis of tickets and test failures</li>
                <li>Run pattern detection to identify systemic issues</li>
                <li>Review AI suggestions for root causes and solutions</li>
                <li>Export data for external analysis or reporting</li>
                <li>Monitor SLA compliance and resolution times</li>
              </ol>
              
              <h4 className="font-semibold mt-6 mb-3">AI Features</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                <li>Automatic root cause analysis for issues</li>
                <li>Pattern detection across multiple tickets</li>
                <li>Solution suggestions based on similar resolved issues</li>
                <li>Priority recommendations based on impact analysis</li>
              </ul>
            </div>
          </section>

          {/* Contact Information */}
          <section className="border-t pt-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Need Help?</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-700 mb-2">
                If you need assistance with the testing and support system:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                <li>Create a support ticket with category "General Support"</li>
                <li>Email: support@heartconnect.com</li>
                <li>Internal Slack: #quality-assurance channel</li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TestingSupport;