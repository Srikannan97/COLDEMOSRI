/**
 * Test Management Route Page
 * 
 * Central testing hub with comprehensive test management, reporting,
 * and real-time monitoring capabilities.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Activity, Bell, Settings, HelpCircle, ArrowLeft } from 'lucide-react';

// Import all testing components
import TestManagementDashboard from '../components/testing/TestManagementDashboard';
import TestExecutionReports from '../components/testing/TestExecutionReports';
import GitHubIssueTracker from '../components/testing/GitHubIssueTracker';
import CoverageMetricsAnalyzer from '../components/testing/CoverageMetricsAnalyzer';
import PerformanceBenchmarker from '../components/testing/PerformanceBenchmarker';
import SecurityValidator from '../components/testing/SecurityValidator';
import AccessibilityComplianceReporter from '../components/testing/AccessibilityComplianceReporter';
import AIInsightsIntegrator from '../components/testing/AIInsightsIntegrator';
import ScreenshotDocumentationViewer from '../components/testing/ScreenshotDocumentationViewer';
import ExecutiveSummaryGenerator from '../components/testing/ExecutiveSummaryGenerator';
import TechnicalReportsGenerator from '../components/testing/TechnicalReportsGenerator';
import RealtimeTracker from '../components/testing/RealtimeTracker';

interface TestManagementPageProps {}

const TestManagement: React.FC<TestManagementPageProps> = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [selectedComponent, setSelectedComponent] = useState<string>('dashboard');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  interface Notification {
    id: string;
    type: 'test-complete' | 'issue-created' | 'security-alert' | 'coverage-threshold';
    title: string;
    message: string;
    timestamp: Date;
    read: boolean;
    severity: 'info' | 'warning' | 'error' | 'success';
  }

  // Parse URL hash for component selection
  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash) {
      setSelectedComponent(hash);
    }
  }, [location.hash]);

  // Update URL when component changes
  const handleComponentChange = (component: string) => {
    setSelectedComponent(component);
    navigate(`/test#${component}`, { replace: true });
  };

  // Load notifications
  useEffect(() => {
    loadNotifications();
    
    // Set up real-time notification polling
    const interval = setInterval(loadNotifications, 30000); // Every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadNotifications = async () => {
    // Simulate loading real-time notifications
    const mockNotifications: Notification[] = [
      {
        id: 'notif-1',
        type: 'test-complete',
        title: 'Test Suite Completed',
        message: 'Comprehensive testing suite finished with 86.5% pass rate',
        timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
        read: false,
        severity: 'success'
      },
      {
        id: 'notif-2',
        type: 'issue-created',
        title: 'New GitHub Issue Created',
        message: 'SQL injection vulnerability found in search functionality',
        timestamp: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
        read: false,
        severity: 'error'
      },
      {
        id: 'notif-3',
        type: 'coverage-threshold',
        title: 'Coverage Threshold Alert',
        message: 'Code coverage dropped below 85% threshold',
        timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        read: true,
        severity: 'warning'
      }
    ];
    
    setNotifications(mockNotifications);
  };

  const markNotificationAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
  };

  const renderSelectedComponent = () => {
    switch (selectedComponent) {
      case 'dashboard':
        return <TestManagementDashboard />;
      case 'execution':
        return <TestExecutionReports sessions={[]} />;
      case 'github':
        return <GitHubIssueTracker />;
      case 'coverage':
        return <CoverageMetricsAnalyzer />;
      case 'performance':
        return <PerformanceBenchmarker />;
      case 'security':
        return <SecurityValidator />;
      case 'accessibility':
        return <AccessibilityComplianceReporter />;
      case 'ai-insights':
        return <AIInsightsIntegrator />;
      case 'screenshots':
        return <ScreenshotDocumentationViewer />;
      case 'executive-reports':
        return <ExecutiveSummaryGenerator sessions={[]} />;
      case 'technical-reports':
        return <TechnicalReportsGenerator sessions={[]} />;
      case 'realtime':
        return <RealtimeTracker metrics={{
          testsRunning: 0,
          totalTests: 104,
          passRate: 86.5,
          criticalBugs: 3,
          securityScore: 92,
          accessibilityScore: 89,
          performanceScore: 78,
          coveragePercent: 85.2
        }} />;
      default:
        return <TestManagementDashboard />;
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'test-complete': return '✅';
      case 'issue-created': return '🐛';
      case 'security-alert': return '🔒';
      case 'coverage-threshold': return '📊';
      default: return '📝';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error': return 'text-red-600 bg-red-50';
      case 'warning': return 'text-yellow-600 bg-yellow-50';
      case 'success': return 'text-green-600 bg-green-50';
      case 'info': return 'text-blue-600 bg-blue-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  // Redirect if not authenticated
  if (!user) {
    navigate('/auth');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <button
                onClick={() => navigate(-1)}
                className="mr-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                  <Activity className="h-6 w-6 mr-3 text-blue-600" />
                  Test Management Hub
                </h1>
                <p className="text-sm text-gray-600">
                  Comprehensive testing analysis and monitoring dashboard
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Bell className="h-6 w-6" />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {notifications.filter(n => !n.read).length}
                    </span>
                  )}
                </button>
                
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-200">
                      <h3 className="text-lg font-medium text-gray-900">Notifications</h3>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.map(notification => (
                        <div 
                          key={notification.id}
                          className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                            !notification.read ? 'bg-blue-50' : ''
                          }`}
                          onClick={() => markNotificationAsRead(notification.id)}
                        >
                          <div className="flex items-start">
                            <span className="text-lg mr-3">
                              {getNotificationIcon(notification.type)}
                            </span>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h4 className={`text-sm font-medium ${!notification.read ? 'text-gray-900' : 'text-gray-700'}`}>
                                  {notification.title}
                                </h4>
                                <span className={`text-xs px-2 py-1 rounded-full ${getSeverityColor(notification.severity)}`}>
                                  {notification.severity}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 mt-1">
                                {notification.message}
                              </p>
                              <p className="text-xs text-gray-500 mt-2">
                                {notification.timestamp.toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    {notifications.length === 0 && (
                      <div className="p-8 text-center">
                        <p className="text-gray-500">No notifications</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Settings */}
              <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                <Settings className="h-6 w-6" />
              </button>

              {/* Help */}
              <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                <HelpCircle className="h-6 w-6" />
              </button>

              {/* User Info */}
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{user.email}</p>
                  <p className="text-xs text-gray-500">Test Manager</p>
                </div>
                <div className="h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {user.email?.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8 overflow-x-auto scrollbar-hide">
            {[
              { id: 'dashboard', name: 'Dashboard', description: 'Overview and metrics' },
              { id: 'execution', name: 'Test Execution', description: 'Test results and reports' },
              { id: 'github', name: 'GitHub Issues', description: 'Issue tracking integration' },
              { id: 'coverage', name: 'Coverage Analysis', description: 'Code coverage metrics' },
              { id: 'performance', name: 'Performance', description: 'Performance benchmarks' },
              { id: 'security', name: 'Security', description: 'Security validation' },
              { id: 'accessibility', name: 'Accessibility', description: 'WCAG compliance' },
              { id: 'ai-insights', name: 'AI Insights', description: 'Intelligent analysis' },
              { id: 'screenshots', name: 'Visual Testing', description: 'Screenshot validation' },
              { id: 'executive-reports', name: 'Executive Reports', description: 'Stakeholder summaries' },
              { id: 'technical-reports', name: 'Technical Reports', description: 'Developer insights' },
              { id: 'realtime', name: 'Real-time Monitor', description: 'Live monitoring' }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => handleComponentChange(item.id)}
                className={`${
                  selectedComponent === item.id
                    ? 'border-blue-500 text-blue-600 bg-blue-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-4 border-b-2 font-medium text-sm rounded-t-md transition-all duration-200 group`}
              >
                <div className="text-center">
                  <div className="font-medium">{item.name}</div>
                  <div className="text-xs text-gray-500 group-hover:text-gray-600 mt-1">
                    {item.description}
                  </div>
                </div>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderSelectedComponent()}
      </div>

      {/* Click outside to close notifications */}
      {showNotifications && (
        <div 
          className="fixed inset-0 z-30" 
          onClick={() => setShowNotifications(false)}
        />
      )}
    </div>
  );
};

export default TestManagement;