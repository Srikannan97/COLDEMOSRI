/**
 * Screenshot Documentation Viewer Component
 * 
 * Visual test validation with screenshot documentation,
 * visual regression detection, and cross-browser comparison.
 */

import React, { useState, useEffect } from 'react';
import {
  Camera, Eye, Monitor, Smartphone, Tablet, Search, Filter,
  Download, RefreshCw, ZoomIn, ZoomOut, RotateCcw, Settings,
  CheckCircle, XCircle, AlertTriangle, Calendar, Tag, LayoutGrid
} from 'lucide-react';

interface Screenshot {
  id: string;
  name: string;
  url: string;
  thumbnailUrl: string;
  device: 'desktop' | 'tablet' | 'mobile';
  browser: string;
  resolution: string;
  timestamp: Date;
  testCase: string;
  status: 'passed' | 'failed' | 'baseline' | 'review';
  differences?: VisualDifference[];
  metadata: ScreenshotMetadata;
}

interface VisualDifference {
  type: 'layout' | 'color' | 'content' | 'size';
  severity: 'critical' | 'major' | 'minor';
  coordinates: { x: number; y: number; width: number; height: number };
  description: string;
  diffPercentage: number;
}

interface ScreenshotMetadata {
  pageUrl: string;
  viewport: string;
  userAgent: string;
  loadTime: number;
  elementCount: number;
  testSuite: string;
  tags: string[];
}

interface ScreenshotSession {
  id: string;
  name: string;
  timestamp: Date;
  screenshots: Screenshot[];
  summary: {
    total: number;
    passed: number;
    failed: number;
    baseline: number;
  };
}

const ScreenshotDocumentationViewer: React.FC = () => {
  const [sessions, setSessions] = useState<ScreenshotSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<ScreenshotSession | null>(null);
  const [selectedScreenshot, setSelectedScreenshot] = useState<Screenshot | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'comparison'>('grid');
  const [filters, setFilters] = useState({
    device: 'all',
    browser: 'all',
    status: 'all',
    testCase: 'all'
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [zoomLevel, setZoomLevel] = useState(100);
  const [showDifferences, setShowDifferences] = useState(true);

  useEffect(() => {
    loadScreenshotSessions();
  }, []);

  const loadScreenshotSessions = () => {
    // Simulate loading screenshot sessions
    const mockSessions: ScreenshotSession[] = [
      {
        id: 'session-1',
        name: 'Comprehensive UI Testing - Sep 2, 2025',
        timestamp: new Date(),
        screenshots: generateMockScreenshots(),
        summary: {
          total: 24,
          passed: 18,
          failed: 4,
          baseline: 2
        }
      },
      {
        id: 'session-2',
        name: 'Mobile Responsiveness Tests - Sep 1, 2025',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        screenshots: [],
        summary: {
          total: 16,
          passed: 14,
          failed: 2,
          baseline: 0
        }
      }
    ];

    setSessions(mockSessions);
    if (mockSessions.length > 0) {
      setSelectedSession(mockSessions[0]);
    }
  };

  const generateMockScreenshots = (): Screenshot[] => {
    const testCases = [
      'Dashboard Loading State',
      'User Authentication Flow',
      'Profile Settings Page',
      'Chat Interface',
      'Mobile Navigation Menu',
      'Error Page Display'
    ];

    const browsers = ['Chrome', 'Firefox', 'Safari', 'Edge'];
    const devices: Array<'desktop' | 'tablet' | 'mobile'> = ['desktop', 'tablet', 'mobile'];
    
    return testCases.flatMap((testCase, index) =>
      devices.map((device, deviceIndex) => ({
        id: `screenshot-${index}-${deviceIndex}`,
        name: `${testCase} - ${device}`,
        url: `https://picsum.photos/800/600?random=${index * 3 + deviceIndex}`,
        thumbnailUrl: `https://picsum.photos/200/150?random=${index * 3 + deviceIndex}`,
        device,
        browser: browsers[Math.floor(Math.random() * browsers.length)],
        resolution: device === 'desktop' ? '1920x1080' : device === 'tablet' ? '1024x768' : '375x667',
        timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        testCase,
        status: Math.random() > 0.8 ? 'failed' : Math.random() > 0.9 ? 'baseline' : 'passed',
        differences: Math.random() > 0.7 ? [
          {
            type: 'layout',
            severity: 'minor',
            coordinates: { x: 100, y: 150, width: 200, height: 50 },
            description: 'Button position shifted by 5px',
            diffPercentage: 2.3
          },
          {
            type: 'color',
            severity: 'major',
            coordinates: { x: 300, y: 200, width: 150, height: 30 },
            description: 'Background color changed',
            diffPercentage: 8.7
          }
        ] : undefined,
        metadata: {
          pageUrl: `/test-page-${index}`,
          viewport: device === 'desktop' ? '1920x1080' : device === 'tablet' ? '1024x768' : '375x667',
          userAgent: `${browsers[Math.floor(Math.random() * browsers.length)]} Test Agent`,
          loadTime: 1200 + Math.random() * 800,
          elementCount: 45 + Math.floor(Math.random() * 30),
          testSuite: 'Visual Regression Tests',
          tags: ['ui-test', device, testCase.toLowerCase().replace(/\s+/g, '-')]
        }
      }))
    );
  };

  const filteredScreenshots = selectedSession?.screenshots.filter(screenshot => {
    const matchesDevice = filters.device === 'all' || screenshot.device === filters.device;
    const matchesBrowser = filters.browser === 'all' || screenshot.browser === filters.browser;
    const matchesStatus = filters.status === 'all' || screenshot.status === filters.status;
    const matchesTestCase = filters.testCase === 'all' || screenshot.testCase === filters.testCase;
    const matchesSearch = searchTerm === '' || 
      screenshot.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      screenshot.testCase.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesDevice && matchesBrowser && matchesStatus && matchesTestCase && matchesSearch;
  }) || [];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'baseline': return <Camera className="h-4 w-4 text-blue-500" />;
      case 'review': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default: return <Eye className="h-4 w-4 text-gray-500" />;
    }
  };

  const getDeviceIcon = (device: string) => {
    switch (device) {
      case 'desktop': return <Monitor className="h-4 w-4 text-blue-500" />;
      case 'tablet': return <Tablet className="h-4 w-4 text-green-500" />;
      case 'mobile': return <Smartphone className="h-4 w-4 text-purple-500" />;
      default: return <Monitor className="h-4 w-4 text-gray-500" />;
    }
  };

  const renderGridView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {filteredScreenshots.map(screenshot => (
        <div
          key={screenshot.id}
          className="bg-white rounded-lg shadow cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => setSelectedScreenshot(screenshot)}
        >
          <div className="relative">
            <img
              src={screenshot.thumbnailUrl}
              alt={screenshot.name}
              className="w-full h-32 object-cover rounded-t-lg"
            />
            <div className="absolute top-2 left-2">
              {getStatusIcon(screenshot.status)}
            </div>
            <div className="absolute top-2 right-2">
              {getDeviceIcon(screenshot.device)}
            </div>
            {screenshot.differences && (
              <div className="absolute bottom-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
                {screenshot.differences.length} diff{screenshot.differences.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>
          <div className="p-3">
            <h3 className="font-medium text-gray-900 text-sm truncate">{screenshot.name}</h3>
            <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
              <span>{screenshot.browser}</span>
              <span>{screenshot.resolution}</span>
            </div>
            <div className="mt-2 text-xs text-gray-500">
              {screenshot.timestamp.toLocaleDateString()}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderListView = () => (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Screenshot
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Test Case
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Device/Browser
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Differences
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Date
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {filteredScreenshots.map(screenshot => (
            <tr
              key={screenshot.id}
              className="hover:bg-gray-50 cursor-pointer"
              onClick={() => setSelectedScreenshot(screenshot)}
            >
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <img
                    src={screenshot.thumbnailUrl}
                    alt={screenshot.name}
                    className="h-10 w-10 object-cover rounded"
                  />
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900">{screenshot.name}</div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {screenshot.testCase}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div className="flex items-center">
                  {getDeviceIcon(screenshot.device)}
                  <span className="ml-2">{screenshot.device} / {screenshot.browser}</span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  {getStatusIcon(screenshot.status)}
                  <span className="ml-2 text-sm text-gray-900 capitalize">{screenshot.status}</span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {screenshot.differences ? screenshot.differences.length : 0}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {screenshot.timestamp.toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderScreenshotModal = () => {
    if (!selectedScreenshot) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-6xl w-full max-h-full flex flex-col">
          {/* Modal Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{selectedScreenshot.name}</h2>
              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                <div className="flex items-center">
                  {getDeviceIcon(selectedScreenshot.device)}
                  <span className="ml-1">{selectedScreenshot.device}</span>
                </div>
                <span>{selectedScreenshot.browser}</span>
                <span>{selectedScreenshot.resolution}</span>
                <div className="flex items-center">
                  {getStatusIcon(selectedScreenshot.status)}
                  <span className="ml-1 capitalize">{selectedScreenshot.status}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setZoomLevel(prev => Math.max(25, prev - 25))}
                  className="p-2 text-gray-400 hover:text-gray-600"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="text-sm text-gray-600">{zoomLevel}%</span>
                <button
                  onClick={() => setZoomLevel(prev => Math.min(200, prev + 25))}
                  className="p-2 text-gray-400 hover:text-gray-600"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setZoomLevel(100)}
                  className="p-2 text-gray-400 hover:text-gray-600"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={() => setSelectedScreenshot(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="flex-1 overflow-auto p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Screenshot */}
              <div className="lg:col-span-2">
                <div className="bg-gray-100 rounded-lg p-4 relative overflow-auto" style={{ maxHeight: '600px' }}>
                  <img
                    src={selectedScreenshot.url}
                    alt={selectedScreenshot.name}
                    className="max-w-none"
                    style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top left' }}
                  />
                  
                  {/* Visual Differences Overlay */}
                  {selectedScreenshot.differences && showDifferences && (
                    <>
                      {selectedScreenshot.differences.map((diff, index) => (
                        <div
                          key={index}
                          className="absolute border-2 border-red-500 bg-red-500 bg-opacity-20"
                          style={{
                            left: diff.coordinates.x * (zoomLevel / 100),
                            top: diff.coordinates.y * (zoomLevel / 100),
                            width: diff.coordinates.width * (zoomLevel / 100),
                            height: diff.coordinates.height * (zoomLevel / 100),
                          }}
                          title={diff.description}
                        />
                      ))}
                    </>
                  )}
                </div>
              </div>

              {/* Metadata and Differences */}
              <div className="space-y-6">
                {/* Screenshot Metadata */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-3">Metadata</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Page URL:</span>
                      <div className="text-gray-600">{selectedScreenshot.metadata.pageUrl}</div>
                    </div>
                    <div>
                      <span className="font-medium">Load Time:</span>
                      <span className="text-gray-600 ml-2">{selectedScreenshot.metadata.loadTime}ms</span>
                    </div>
                    <div>
                      <span className="font-medium">Elements:</span>
                      <span className="text-gray-600 ml-2">{selectedScreenshot.metadata.elementCount}</span>
                    </div>
                    <div>
                      <span className="font-medium">Test Suite:</span>
                      <div className="text-gray-600">{selectedScreenshot.metadata.testSuite}</div>
                    </div>
                    <div>
                      <span className="font-medium">Tags:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedScreenshot.metadata.tags.map((tag, index) => (
                          <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Visual Differences */}
                {selectedScreenshot.differences && (
                  <div className="bg-red-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-medium text-red-900">Visual Differences</h3>
                      <button
                        onClick={() => setShowDifferences(!showDifferences)}
                        className={`text-xs px-2 py-1 rounded ${
                          showDifferences 
                            ? 'bg-red-200 text-red-800' 
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {showDifferences ? 'Hide' : 'Show'}
                      </button>
                    </div>
                    <div className="space-y-3">
                      {selectedScreenshot.differences.map((diff, index) => (
                        <div key={index} className="border-l-4 border-red-400 pl-3">
                          <div className="flex items-center justify-between">
                            <span className={`text-xs px-2 py-1 rounded ${
                              diff.severity === 'critical' ? 'bg-red-100 text-red-800' :
                              diff.severity === 'major' ? 'bg-orange-100 text-orange-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {diff.severity}
                            </span>
                            <span className="text-xs text-gray-600">{diff.diffPercentage}% diff</span>
                          </div>
                          <div className="text-sm text-red-800 mt-1">{diff.description}</div>
                          <div className="text-xs text-gray-600 mt-1">
                            Type: {diff.type} • Position: {diff.coordinates.x},{diff.coordinates.y}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="space-y-2">
                  <button className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <Download className="h-4 w-4 mr-2" />
                    Download Screenshot
                  </button>
                  <button className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark as Baseline
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Camera className="h-6 w-6 mr-3 text-purple-600" />
            Screenshot Documentation Viewer
          </h2>
          <p className="text-gray-600">
            Visual test validation and screenshot comparison system
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
            <Camera className="h-4 w-4 mr-2" />
            Capture Screenshots
          </button>
          
          <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
          
          <button className="p-2 text-gray-400 hover:text-gray-600">
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Session Selector */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Screenshot Sessions</h3>
          <div className="flex items-center space-x-3">
            <select
              value={selectedSession?.id || ''}
              onChange={(e) => {
                const session = sessions.find(s => s.id === e.target.value);
                setSelectedSession(session || null);
              }}
              className="border border-gray-300 rounded px-3 py-2 text-sm"
            >
              {sessions.map(session => (
                <option key={session.id} value={session.id}>
                  {session.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedSession && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{selectedSession.summary.total}</div>
              <div className="text-sm text-blue-700">Total Screenshots</div>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{selectedSession.summary.passed}</div>
              <div className="text-sm text-green-700">Passed</div>
            </div>
            <div className="bg-red-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-red-600">{selectedSession.summary.failed}</div>
              <div className="text-sm text-red-700">Failed</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-gray-600">{selectedSession.summary.baseline}</div>
              <div className="text-sm text-gray-700">Baseline</div>
            </div>
          </div>
        )}
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-col lg:flex-row space-y-4 lg:space-y-0 lg:space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search screenshots..."
                className="pl-10 w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex space-x-3">
            <select
              value={filters.device}
              onChange={(e) => setFilters(prev => ({ ...prev, device: e.target.value }))}
              className="border border-gray-300 rounded px-3 py-2 text-sm"
            >
              <option value="all">All Devices</option>
              <option value="desktop">Desktop</option>
              <option value="tablet">Tablet</option>
              <option value="mobile">Mobile</option>
            </select>

            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="border border-gray-300 rounded px-3 py-2 text-sm"
            >
              <option value="all">All Status</option>
              <option value="passed">Passed</option>
              <option value="failed">Failed</option>
              <option value="baseline">Baseline</option>
            </select>

            <div className="flex items-center border rounded-lg">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-400'}`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-400'}`}
              >
                <Eye className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Screenshots Display */}
      {selectedSession && (
        <div>
          {viewMode === 'grid' ? renderGridView() : renderListView()}
          
          {filteredScreenshots.length === 0 && (
            <div className="text-center py-12">
              <Camera className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No screenshots found</h3>
              <p className="mt-1 text-sm text-gray-500">
                No screenshots match the current filters.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Screenshot Modal */}
      {renderScreenshotModal()}
    </div>
  );
};

export default ScreenshotDocumentationViewer;