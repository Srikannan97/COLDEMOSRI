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
import { ManualTestDashboard } from '../components/testing/ManualTestDashboard';
import GitHubIssueTracker from '../components/testing/GitHubIssueTracker';
import CoverageMetricsAnalyzer from '../components/testing/CoverageMetricsAnalyzer';
import PerformanceBenchmarker from '../components/testing/PerformanceBenchmarker';
import SecurityValidator from '../components/testing/SecurityValidator';
import AccessibilityComplianceReporter from '../components/testing/AccessibilityComplianceReporter';
import AIInsightsIntegrator from '../components/testing/AIInsightsIntegrator';
import ScreenshotDocumentationViewer from '../components/testing/ScreenshotDocumentationViewer';
import ExecutiveSummaryGenerator from '../components/testing/ExecutiveSummaryGenerator';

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
    // Generate session-specific notifications
    const sessionId = `dev_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    const mockNotifications: Notification[] = [
      {
        id: 'notif-1',
        type: 'test-complete',
        title: 'Testing Session Active',
        message: `Session ${sessionId} - Monitoring HeartConnect application for issues`,
        timestamp: new Date(Date.now() - 1 * 60 * 1000), // 1 minute ago
        read: false,
        severity: 'info'
      },
      {
        id: 'notif-2',
        type: 'issue-created',
        title: 'Router Warning Detected',
        message: 'React Router navigate() called during render - Fixed automatically',
        timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
        read: false,
        severity: 'warning'
      },
      {
        id: 'notif-3',
        type: 'security-alert',
        title: 'Auth State Monitored',
        message: 'Authentication flow tested - User sessions tracked successfully',
        timestamp: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
        read: true,
        severity: 'success'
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
        return <ManualTestDashboard />;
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

  // Handle authentication redirect properly
  useEffect(() => {
    if (!user) {
      // For testing purposes, allow unauthenticated access
      // In production, uncomment the line below to require authentication
      // navigate('/auth');
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <button
                onClick={() => navigate(-1)}
                className="mr-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                  <Activity className="h-8 w-8 mr-3 text-purple-600" />
                  HeartConnect Testing Center
                </h1>
                <div className="flex items-center gap-4">
                  <p className="text-gray-600">
                    Quality assurance and application testing platform
                  </p>
                  <div className="flex items-center gap-2 bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm">
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                    Testing Mode Active
                  </div>
                </div>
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
                  <p className="text-sm font-medium text-gray-900">
                    {user?.email || 'Test User'}
                  </p>
                  <p className="text-xs text-gray-500">Quality Assurance</p>
                </div>
                <div className="h-8 w-8 bg-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {user?.email?.charAt(0).toUpperCase() || 'T'}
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
          <nav className="flex space-x-6 overflow-x-auto scrollbar-hide">
            {[
              { id: 'dashboard', name: 'Overview', description: 'Test metrics & analytics', icon: '📊' },
              { id: 'execution', name: 'Test Cases', description: 'Manage and execute tests', icon: '✅' },
              { id: 'github', name: 'Issue Tracker', description: 'GitHub integration', icon: '🐛' },
              { id: 'coverage', name: 'Coverage', description: 'Code coverage analysis', icon: '🎯' },
              { id: 'performance', name: 'Performance', description: 'Speed & optimization', icon: '⚡' },
              { id: 'security', name: 'Security', description: 'Vulnerability scanning', icon: '🔒' },
              { id: 'accessibility', name: 'Accessibility', description: 'WCAG compliance', icon: '♿' },
              { id: 'ai-insights', name: 'AI Insights', description: 'Intelligent analysis', icon: '🤖' },
              { id: 'screenshots', name: 'Visual Tests', description: 'Screenshot comparison', icon: '📸' },
              { id: 'executive-reports', name: 'Reports', description: 'Executive summaries', icon: '📋' }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => handleComponentChange(item.id)}
                className={`${
                  selectedComponent === item.id
                    ? 'border-purple-500 text-purple-600 bg-purple-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-3 border-b-2 font-medium text-sm rounded-t-md transition-all duration-200 group`}
              >
                <div className="text-center min-w-[100px]">
                  <div className="text-lg mb-1">{item.icon}</div>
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