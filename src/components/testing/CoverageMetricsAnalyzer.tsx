/**
 * Coverage Metrics Analyzer Component
 * 
 * Comprehensive test coverage analysis and visualization with
 * code coverage metrics, gap analysis, and improvement recommendations.
 */

import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, LineChart, Line, AreaChart, Area, TreeMap,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import {
  Shield, Target, TrendingUp, TrendingDown, FileText, Code,
  CheckCircle, XCircle, AlertTriangle, Eye, Search, Filter,
  Download, RefreshCw, Settings, BarChart3, Activity
} from 'lucide-react';

interface CoverageData {
  overall: {
    lines: CoverageStat;
    functions: CoverageStat;
    branches: CoverageStat;
    statements: CoverageStat;
  };
  byFile: FileCoverage[];
  byDirectory: DirectoryCoverage[];
  trends: CoverageTrend[];
  uncoveredAreas: UncoveredArea[];
  recommendations: Recommendation[];
}

interface CoverageStat {
  total: number;
  covered: number;
  percentage: number;
}

interface FileCoverage {
  path: string;
  name: string;
  lines: CoverageStat;
  functions: CoverageStat;
  branches: CoverageStat;
  statements: CoverageStat;
  complexity: number;
  size: number;
  lastModified: Date;
}

interface DirectoryCoverage {
  name: string;
  path: string;
  files: number;
  lines: CoverageStat;
  functions: CoverageStat;
  branches: CoverageStat;
  statements: CoverageStat;
}

interface CoverageTrend {
  date: Date;
  overall: number;
  lines: number;
  functions: number;
  branches: number;
  statements: number;
}

interface UncoveredArea {
  file: string;
  startLine: number;
  endLine: number;
  type: 'function' | 'branch' | 'statement';
  complexity: number;
  priority: 'high' | 'medium' | 'low';
  reason: string;
}

interface Recommendation {
  type: 'coverage' | 'quality' | 'performance';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  affectedFiles: string[];
  estimatedEffort: string;
}

const COLORS = {
  excellent: '#22c55e',  // 90%+
  good: '#3b82f6',       // 75-89%
  fair: '#f59e0b',       // 60-74%
  poor: '#ef4444'        // <60%
};

const CoverageMetricsAnalyzer: React.FC = () => {
  const [coverageData, setCoverageData] = useState<CoverageData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedView, setSelectedView] = useState<'overview' | 'files' | 'trends' | 'gaps' | 'recommendations'>('overview');
  const [filters, setFilters] = useState({
    threshold: 75,
    directory: 'all',
    fileType: 'all',
    sortBy: 'coverage'
  });

  useEffect(() => {
    loadCoverageData();
  }, []);

  const loadCoverageData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Simulate loading coverage data from multiple sources
      const mockData = generateMockCoverageData();
      setCoverageData(mockData);
    } catch (err) {
      setError('Failed to load coverage data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateMockCoverageData = (): CoverageData => {
    return {
      overall: {
        lines: { total: 12450, covered: 10611, percentage: 85.2 },
        functions: { total: 1240, covered: 1089, percentage: 87.8 },
        branches: { total: 2890, covered: 2234, percentage: 77.3 },
        statements: { total: 11200, covered: 9632, percentage: 86.0 }
      },
      byFile: [
        {
          path: 'src/components/testing/TestManagementDashboard.tsx',
          name: 'TestManagementDashboard.tsx',
          lines: { total: 450, covered: 383, percentage: 85.1 },
          functions: { total: 24, covered: 21, percentage: 87.5 },
          branches: { total: 68, covered: 52, percentage: 76.5 },
          statements: { total: 420, covered: 357, percentage: 85.0 },
          complexity: 15,
          size: 15680,
          lastModified: new Date('2025-09-02')
        },
        {
          path: 'src/components/testing/GitHubIssueTracker.tsx',
          name: 'GitHubIssueTracker.tsx',
          lines: { total: 380, covered: 342, percentage: 90.0 },
          functions: { total: 18, covered: 17, percentage: 94.4 },
          branches: { total: 45, covered: 41, percentage: 91.1 },
          statements: { total: 360, covered: 324, percentage: 90.0 },
          complexity: 12,
          size: 12450,
          lastModified: new Date('2025-09-02')
        },
        {
          path: 'src/lib/auth-helpers.ts',
          name: 'auth-helpers.ts',
          lines: { total: 125, covered: 78, percentage: 62.4 },
          functions: { total: 8, covered: 5, percentage: 62.5 },
          branches: { total: 24, covered: 15, percentage: 62.5 },
          statements: { total: 118, covered: 73, percentage: 61.9 },
          complexity: 18,
          size: 3240,
          lastModified: new Date('2025-08-28')
        }
      ],
      byDirectory: [
        {
          name: 'components/testing',
          path: 'src/components/testing',
          files: 12,
          lines: { total: 2450, covered: 2089, percentage: 85.3 },
          functions: { total: 156, covered: 138, percentage: 88.5 },
          branches: { total: 345, covered: 278, percentage: 80.6 },
          statements: { total: 2240, covered: 1917, percentage: 85.6 }
        },
        {
          name: 'lib',
          path: 'src/lib',
          files: 24,
          lines: { total: 3200, covered: 2560, percentage: 80.0 },
          functions: { total: 240, covered: 192, percentage: 80.0 },
          branches: { total: 480, covered: 360, percentage: 75.0 },
          statements: { total: 3000, covered: 2400, percentage: 80.0 }
        }
      ],
      trends: [
        {
          date: new Date('2025-08-26'),
          overall: 82.1,
          lines: 83.5,
          functions: 85.2,
          branches: 74.8,
          statements: 84.1
        },
        {
          date: new Date('2025-08-28'),
          overall: 83.8,
          lines: 84.2,
          functions: 86.1,
          branches: 76.1,
          statements: 85.3
        },
        {
          date: new Date('2025-09-01'),
          overall: 84.9,
          lines: 85.0,
          functions: 87.2,
          branches: 76.8,
          statements: 85.8
        },
        {
          date: new Date('2025-09-02'),
          overall: 85.2,
          lines: 85.2,
          functions: 87.8,
          branches: 77.3,
          statements: 86.0
        }
      ],
      uncoveredAreas: [
        {
          file: 'src/lib/auth-helpers.ts',
          startLine: 45,
          endLine: 62,
          type: 'function',
          complexity: 8,
          priority: 'high',
          reason: 'Error handling functions not tested'
        },
        {
          file: 'src/components/dashboard/Analytics.tsx',
          startLine: 128,
          endLine: 145,
          type: 'branch',
          complexity: 5,
          priority: 'medium',
          reason: 'Edge case branches not covered'
        }
      ],
      recommendations: [
        {
          type: 'coverage',
          priority: 'high',
          title: 'Improve Authentication Test Coverage',
          description: 'Auth helper functions have low coverage (62.4%). Focus on error handling scenarios.',
          affectedFiles: ['src/lib/auth-helpers.ts'],
          estimatedEffort: '2-3 hours'
        },
        {
          type: 'quality',
          priority: 'medium',
          title: 'Add Edge Case Testing',
          description: 'Several components have untested edge cases that could cause runtime errors.',
          affectedFiles: ['src/components/dashboard/Analytics.tsx'],
          estimatedEffort: '4-5 hours'
        }
      ]
    };
  };

  const getCoverageColor = (percentage: number): string => {
    if (percentage >= 90) return COLORS.excellent;
    if (percentage >= 75) return COLORS.good;
    if (percentage >= 60) return COLORS.fair;
    return COLORS.poor;
  };

  const getCoverageLabel = (percentage: number): string => {
    if (percentage >= 90) return 'Excellent';
    if (percentage >= 75) return 'Good';
    if (percentage >= 60) return 'Fair';
    return 'Needs Improvement';
  };

  const renderOverview = () => {
    if (!coverageData) return null;

    const radarData = [
      { subject: 'Lines', coverage: coverageData.overall.lines.percentage, fullMark: 100 },
      { subject: 'Functions', coverage: coverageData.overall.functions.percentage, fullMark: 100 },
      { subject: 'Branches', coverage: coverageData.overall.branches.percentage, fullMark: 100 },
      { subject: 'Statements', coverage: coverageData.overall.statements.percentage, fullMark: 100 }
    ];

    return (
      <div className="space-y-6">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Object.entries(coverageData.overall).map(([key, stat]) => (
            <div key={key} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900 capitalize">{key}</h3>
                  <p className="text-2xl font-bold" style={{ color: getCoverageColor(stat.percentage) }}>
                    {stat.percentage.toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-500">
                    {stat.covered.toLocaleString()} / {stat.total.toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <Shield className="h-8 w-8" style={{ color: getCoverageColor(stat.percentage) }} />
                  <p className="text-xs text-gray-500 mt-1">
                    {getCoverageLabel(stat.percentage)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Coverage Visualization */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Radar Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Coverage Radar</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" />
                <PolarRadiusAxis domain={[0, 100]} />
                <Radar
                  name="Coverage"
                  dataKey="coverage"
                  stroke={COLORS.good}
                  fill={COLORS.good}
                  fillOpacity={0.1}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Directory Coverage */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Coverage by Directory</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={coverageData.byDirectory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="lines.percentage" fill={COLORS.good} name="Lines" />
                <Bar dataKey="functions.percentage" fill={COLORS.excellent} name="Functions" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Coverage Distribution */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Coverage Distribution</h3>
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            {['90-100%', '75-89%', '60-74%', '<60%'].map((range, index) => {
              const colors = [COLORS.excellent, COLORS.good, COLORS.fair, COLORS.poor];
              const count = coverageData.byFile.filter(file => {
                if (range === '90-100%') return file.lines.percentage >= 90;
                if (range === '75-89%') return file.lines.percentage >= 75 && file.lines.percentage < 90;
                if (range === '60-74%') return file.lines.percentage >= 60 && file.lines.percentage < 75;
                return file.lines.percentage < 60;
              }).length;

              return (
                <div key={range} className="text-center">
                  <div
                    className="w-16 h-16 rounded-full mx-auto mb-2 flex items-center justify-center text-white text-lg font-bold"
                    style={{ backgroundColor: colors[index] }}
                  >
                    {count}
                  </div>
                  <p className="text-sm font-medium text-gray-900">{range}</p>
                  <p className="text-xs text-gray-500">Files</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderFileDetails = () => {
    if (!coverageData) return null;

    const sortedFiles = [...coverageData.byFile].sort((a, b) => {
      switch (filters.sortBy) {
        case 'coverage':
          return a.lines.percentage - b.lines.percentage;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'size':
          return b.size - a.size;
        default:
          return 0;
      }
    });

    return (
      <div className="space-y-4">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Min Coverage:</label>
              <input
                type="range"
                min="0"
                max="100"
                value={filters.threshold}
                onChange={(e) => setFilters(prev => ({ ...prev, threshold: parseInt(e.target.value) }))}
                className="w-24"
              />
              <span className="text-sm text-gray-600">{filters.threshold}%</span>
            </div>
            
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
              className="border border-gray-300 rounded px-3 py-1 text-sm"
            >
              <option value="coverage">Sort by Coverage</option>
              <option value="name">Sort by Name</option>
              <option value="size">Sort by Size</option>
            </select>
          </div>
        </div>

        {/* Files Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">File Coverage Details</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    File
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Lines
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Functions
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Branches
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Complexity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Size
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedFiles
                  .filter(file => file.lines.percentage >= filters.threshold)
                  .map(file => (
                  <tr key={file.path} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{file.name}</div>
                        <div className="text-sm text-gray-500">{file.path}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-3">
                          <div
                            className="h-2 rounded-full"
                            style={{
                              width: `${file.lines.percentage}%`,
                              backgroundColor: getCoverageColor(file.lines.percentage)
                            }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{file.lines.percentage.toFixed(1)}%</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        {file.lines.covered}/{file.lines.total}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium">{file.functions.percentage.toFixed(1)}%</span>
                      <div className="text-xs text-gray-500">
                        {file.functions.covered}/{file.functions.total}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium">{file.branches.percentage.toFixed(1)}%</span>
                      <div className="text-xs text-gray-500">
                        {file.branches.covered}/{file.branches.total}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        file.complexity > 15 ? 'bg-red-100 text-red-800' :
                        file.complexity > 10 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {file.complexity}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {(file.size / 1024).toFixed(1)}KB
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderTrends = () => {
    if (!coverageData) return null;

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Coverage Trends Over Time</h3>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={coverageData.trends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tickFormatter={(date) => new Date(date).toLocaleDateString()} />
              <YAxis domain={[70, 100]} />
              <Tooltip 
                labelFormatter={(date) => new Date(date).toLocaleDateString()}
                formatter={(value: number) => [`${value.toFixed(1)}%`]}
              />
              <Legend />
              <Line type="monotone" dataKey="overall" stroke={COLORS.good} strokeWidth={3} name="Overall" />
              <Line type="monotone" dataKey="lines" stroke={COLORS.excellent} strokeWidth={2} name="Lines" />
              <Line type="monotone" dataKey="functions" stroke="#8b5cf6" strokeWidth={2} name="Functions" />
              <Line type="monotone" dataKey="branches" stroke={COLORS.fair} strokeWidth={2} name="Branches" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Trend Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Trend Analysis</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Overall Trend:</span>
                <span className="flex items-center text-green-600">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  +3.1% (7 days)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Best Performing:</span>
                <span className="text-sm font-medium">Functions Coverage</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Needs Attention:</span>
                <span className="text-sm font-medium">Branch Coverage</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Coverage Goals</h4>
            <div className="space-y-4">
              {[
                { name: 'Lines', current: 85.2, target: 90 },
                { name: 'Functions', current: 87.8, target: 90 },
                { name: 'Branches', current: 77.3, target: 85 },
                { name: 'Statements', current: 86.0, target: 90 }
              ].map(goal => (
                <div key={goal.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{goal.name}</span>
                    <span>{goal.current}% / {goal.target}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full relative"
                      style={{ width: `${(goal.current / goal.target) * 100}%` }}
                    >
                      <div
                        className="absolute right-0 top-0 h-2 w-1 bg-red-500 rounded-full"
                        style={{ right: `${100 - (goal.target / goal.target) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderViewContent = () => {
    switch (selectedView) {
      case 'overview':
        return renderOverview();
      case 'files':
        return renderFileDetails();
      case 'trends':
        return renderTrends();
      case 'gaps':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Coverage Gaps Analysis</h3>
            <p className="text-gray-600">Detailed analysis of uncovered code areas coming soon...</p>
          </div>
        );
      case 'recommendations':
        return (
          <div className="space-y-4">
            {coverageData?.recommendations.map((rec, index) => (
              <div key={index} className="bg-white rounded-lg shadow p-6">
                <div className="flex items-start">
                  <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5 mr-3" />
                  <div>
                    <h4 className="font-medium text-gray-900">{rec.title}</h4>
                    <p className="text-gray-600 mt-1">{rec.description}</p>
                    <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                      <span>Priority: {rec.priority}</span>
                      <span>Effort: {rec.estimatedEffort}</span>
                      <span>Files: {rec.affectedFiles.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      default:
        return renderOverview();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Shield className="h-6 w-6 mr-3" />
            Coverage Metrics Analyzer
          </h2>
          <p className="text-gray-600">
            Comprehensive test coverage analysis and gap identification
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={loadCoverageData}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          
          <button className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: BarChart3 },
            { id: 'files', name: 'File Details', icon: FileText },
            { id: 'trends', name: 'Trends', icon: TrendingUp },
            { id: 'gaps', name: 'Coverage Gaps', icon: Target },
            { id: 'recommendations', name: 'Recommendations', icon: AlertTriangle }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedView(tab.id as any)}
                className={`${
                  selectedView === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <AlertTriangle className="h-5 w-5 text-red-400 mr-3 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Error Loading Coverage Data</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        </div>
      ) : (
        renderViewContent()
      )}
    </div>
  );
};

export default CoverageMetricsAnalyzer;