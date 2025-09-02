import React, { useState, useEffect } from 'react';
import { 
  BarChart3, TrendingUp, Calendar, Filter, Search, Download, 
  CheckCircle, XCircle, Clock, AlertCircle, Eye, FileText 
} from 'lucide-react';

export interface TestResult {
  id: string;
  testCaseId: string;
  testCaseTitle: string;
  executionDate: Date;
  executedBy: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  browser: string;
  device: string;
  passedSteps: number;
  totalSteps: number;
  failureReason?: string;
  notes?: string;
  screenshots: string[];
}

export interface TestResultsViewerProps {
  results?: TestResult[];
  onViewDetails?: (resultId: string) => void;
}

const TestResultsViewer: React.FC<TestResultsViewerProps> = ({
  results = [],
  onViewDetails
}) => {
  const [filteredResults, setFilteredResults] = useState<TestResult[]>(results);
  const [filters, setFilters] = useState({
    status: 'all',
    browser: 'all',
    device: 'all',
    dateRange: '7days'
  });
  const [searchTerm, setSearchTerm] = useState('');

  // Mock data if no results provided
  const mockResults: TestResult[] = [
    {
      id: '1',
      testCaseId: 'TC001',
      testCaseTitle: 'User Registration Flow - Happy Path',
      executionDate: new Date(Date.now() - 2 * 60 * 60 * 1000),
      executedBy: 'john.tester',
      status: 'passed',
      duration: 245,
      browser: 'chrome',
      device: 'desktop',
      passedSteps: 8,
      totalSteps: 8,
      notes: 'All steps completed successfully',
      screenshots: ['screenshot1.png', 'screenshot2.png']
    },
    {
      id: '2',
      testCaseId: 'TC002',
      testCaseTitle: 'Login Functionality - Invalid Credentials',
      executionDate: new Date(Date.now() - 4 * 60 * 60 * 1000),
      executedBy: 'jane.qa',
      status: 'failed',
      duration: 180,
      browser: 'firefox',
      device: 'desktop',
      passedSteps: 4,
      totalSteps: 6,
      failureReason: 'Error message not displayed correctly',
      notes: 'Steps 5-6 failed due to UI issue',
      screenshots: ['error_screenshot.png']
    },
    {
      id: '3',
      testCaseId: 'TC003',
      testCaseTitle: 'Profile Update - Mobile View',
      executionDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      executedBy: 'mike.mobile',
      status: 'passed',
      duration: 320,
      browser: 'safari',
      device: 'mobile',
      passedSteps: 10,
      totalSteps: 10,
      notes: 'Mobile layout works perfectly',
      screenshots: []
    }
  ];

  const displayResults = results.length > 0 ? results : mockResults;

  // Apply filters
  useEffect(() => {
    let filtered = displayResults;

    if (filters.status !== 'all') {
      filtered = filtered.filter(result => result.status === filters.status);
    }

    if (filters.browser !== 'all') {
      filtered = filtered.filter(result => result.browser === filters.browser);
    }

    if (filters.device !== 'all') {
      filtered = filtered.filter(result => result.device === filters.device);
    }

    if (searchTerm) {
      filtered = filtered.filter(result => 
        result.testCaseTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        result.testCaseId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Date range filter
    const now = new Date();
    if (filters.dateRange === '24hours') {
      filtered = filtered.filter(result => 
        now.getTime() - result.executionDate.getTime() <= 24 * 60 * 60 * 1000
      );
    } else if (filters.dateRange === '7days') {
      filtered = filtered.filter(result => 
        now.getTime() - result.executionDate.getTime() <= 7 * 24 * 60 * 60 * 1000
      );
    } else if (filters.dateRange === '30days') {
      filtered = filtered.filter(result => 
        now.getTime() - result.executionDate.getTime() <= 30 * 24 * 60 * 60 * 1000
      );
    }

    setFilteredResults(filtered);
  }, [filters, searchTerm, displayResults]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'skipped':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-2 py-1 text-xs font-medium rounded-full";
    switch (status) {
      case 'passed':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'failed':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'skipped':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  // Calculate statistics
  const totalResults = filteredResults.length;
  const passedResults = filteredResults.filter(r => r.status === 'passed').length;
  const failedResults = filteredResults.filter(r => r.status === 'failed').length;
  const passRate = totalResults > 0 ? Math.round((passedResults / totalResults) * 100) : 0;
  const avgDuration = totalResults > 0 
    ? Math.round(filteredResults.reduce((sum, r) => sum + r.duration, 0) / totalResults)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header with Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Executions</p>
              <p className="text-2xl font-bold text-gray-900">{totalResults}</p>
            </div>
            <BarChart3 className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pass Rate</p>
              <p className="text-2xl font-bold text-gray-900">{passRate}%</p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Failed Tests</p>
              <p className="text-2xl font-bold text-gray-900">{failedResults}</p>
            </div>
            <XCircle className="h-8 w-8 text-red-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Duration</p>
              <p className="text-2xl font-bold text-gray-900">{formatDuration(avgDuration)}</p>
            </div>
            <Clock className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search by test case..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="passed">Passed</option>
              <option value="failed">Failed</option>
              <option value="skipped">Skipped</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Browser</label>
            <select
              value={filters.browser}
              onChange={(e) => setFilters({ ...filters, browser: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Browsers</option>
              <option value="chrome">Chrome</option>
              <option value="firefox">Firefox</option>
              <option value="safari">Safari</option>
              <option value="edge">Edge</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Device</label>
            <select
              value={filters.device}
              onChange={(e) => setFilters({ ...filters, device: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Devices</option>
              <option value="desktop">Desktop</option>
              <option value="tablet">Tablet</option>
              <option value="mobile">Mobile</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
            <select
              value={filters.dateRange}
              onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Time</option>
              <option value="24hours">Last 24 Hours</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">Test Results</h3>
            <button className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700">
              <Download size={16} />
              Export
            </button>
          </div>
        </div>

        {filteredResults.length === 0 ? (
          <div className="p-8 text-center">
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-600">No test results found matching the current filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Test Case
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Environment
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Steps
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Executed By
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredResults.map((result) => (
                  <tr key={result.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{result.testCaseTitle}</div>
                        <div className="text-sm text-gray-500">{result.testCaseId}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(result.status)}
                        <span className={getStatusBadge(result.status)}>
                          {result.status.charAt(0).toUpperCase() + result.status.slice(1)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDuration(result.duration)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 capitalize">{result.browser}</div>
                      <div className="text-sm text-gray-500 capitalize">{result.device}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {result.passedSteps}/{result.totalSteps}
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                        <div 
                          className={`h-1.5 rounded-full ${
                            result.status === 'passed' ? 'bg-green-600' : 'bg-red-600'
                          }`}
                          style={{ width: `${(result.passedSteps / result.totalSteps) * 100}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {result.executedBy}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(result.executionDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => onViewDetails?.(result.id)}
                        className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TestResultsViewer;