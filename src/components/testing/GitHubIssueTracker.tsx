/**
 * GitHub Issue Tracker Component
 * 
 * Automated GitHub issue creation, tracking, and management
 * integrated with test results and team coordination.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  GitBranch, Bug, AlertTriangle, CheckCircle, Clock, ExternalLink,
  Plus, Filter, Search, Tag, User, Calendar, ArrowUpRight,
  RefreshCw, Settings, Download, Upload
} from 'lucide-react';

interface GitHubIssue {
  id: number;
  number: number;
  title: string;
  body: string;
  state: 'open' | 'closed';
  labels: Label[];
  assignee?: User;
  milestone?: Milestone;
  createdAt: Date;
  updatedAt: Date;
  closedAt?: Date;
  htmlUrl: string;
  author: User;
  comments: number;
  priority: 'critical' | 'high' | 'medium' | 'low';
  testOrigin: {
    sessionId: string;
    team: string;
    testCase: string;
  };
}

interface Label {
  id: number;
  name: string;
  color: string;
  description?: string;
}

interface User {
  id: number;
  login: string;
  avatarUrl: string;
  htmlUrl: string;
}

interface Milestone {
  id: number;
  title: string;
  description?: string;
  state: 'open' | 'closed';
  dueOn?: Date;
}

interface IssueTemplate {
  name: string;
  title: string;
  body: string;
  labels: string[];
  assignees: string[];
}

const GitHubIssueTracker: React.FC = () => {
  const [issues, setIssues] = useState<GitHubIssue[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    state: 'all' as 'all' | 'open' | 'closed',
    priority: 'all' as 'all' | 'critical' | 'high' | 'medium' | 'low',
    labels: [] as string[],
    assignee: 'all',
    search: ''
  });
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<GitHubIssue | null>(null);

  useEffect(() => {
    loadGitHubIssues();
  }, [filters]);

  const loadGitHubIssues = async () => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call to GitHub
      const mockIssues = generateMockIssues();
      setIssues(mockIssues);
    } catch (err) {
      setError('Failed to load GitHub issues');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateMockIssues = (): GitHubIssue[] => {
    return [
      {
        id: 1,
        number: 123,
        title: 'Authentication tests failing on mobile devices',
        body: '## Issue Description\nMultiple authentication tests are failing when run on mobile device viewports.\n\n## Steps to Reproduce\n1. Run authentication test suite\n2. Set viewport to mobile size\n3. Observe failures\n\n## Test Results\n- Failed: 7 tests\n- Session: testing_1756785824878\n- Team: Functionality Testing Team',
        state: 'open',
        labels: [
          { id: 1, name: 'bug', color: 'd73a49', description: 'Something isn\'t working' },
          { id: 2, name: 'mobile', color: '0075ca', description: 'Mobile-specific issue' },
          { id: 3, name: 'authentication', color: 'a2eeef', description: 'Authentication system' }
        ],
        assignee: {
          id: 1,
          login: 'dev-team-lead',
          avatarUrl: 'https://github.com/identicons/dev-team-lead.png',
          htmlUrl: 'https://github.com/dev-team-lead'
        },
        createdAt: new Date('2025-09-02T04:05:00Z'),
        updatedAt: new Date('2025-09-02T04:05:00Z'),
        htmlUrl: 'https://github.com/heartconnect/issues/123',
        author: {
          id: 2,
          login: 'test-automation-bot',
          avatarUrl: 'https://github.com/identicons/test-automation-bot.png',
          htmlUrl: 'https://github.com/test-automation-bot'
        },
        comments: 3,
        priority: 'high',
        testOrigin: {
          sessionId: 'testing_1756785824878',
          team: 'functionality-team',
          testCase: 'authentication-mobile-tests'
        }
      },
      {
        id: 2,
        number: 124,
        title: 'Console warnings detected in React components',
        body: '## Issue Description\nMultiple React development warnings detected during testing.\n\n## Console Warnings\n- React dev mode warnings: 12\n- Performance issues: 2\n- Memory leak detected: 1\n\n## Affected Components\n- Chat component\n- Dashboard component\n\n## Test Results\n- Session: testing_1756785824878\n- Team: Console Analysis Team',
        state: 'open',
        labels: [
          { id: 4, name: 'enhancement', color: 'a2eeef', description: 'New feature or request' },
          { id: 5, name: 'console', color: 'f9d0c4', description: 'Console-related issue' },
          { id: 6, name: 'react', color: '61dafb', description: 'React-specific issue' }
        ],
        createdAt: new Date('2025-09-02T04:10:00Z'),
        updatedAt: new Date('2025-09-02T04:10:00Z'),
        htmlUrl: 'https://github.com/heartconnect/issues/124',
        author: {
          id: 2,
          login: 'test-automation-bot',
          avatarUrl: 'https://github.com/identicons/test-automation-bot.png',
          htmlUrl: 'https://github.com/test-automation-bot'
        },
        comments: 1,
        priority: 'medium',
        testOrigin: {
          sessionId: 'testing_1756785824878',
          team: 'console-analysis-team',
          testCase: 'console-monitoring'
        }
      },
      {
        id: 3,
        number: 125,
        title: 'Accessibility issues in mobile navigation',
        body: '## Issue Description\nAccessibility testing revealed issues with mobile navigation.\n\n## Issues Found\n- Color contrast below WCAG 2.1 standards\n- Missing keyboard navigation support\n- Screen reader compatibility issues\n\n## WCAG Compliance\n- Current score: 92%\n- Target score: 95%\n\n## Test Results\n- Session: testing_1756785824878\n- Team: Usability Testing Team',
        state: 'open',
        labels: [
          { id: 7, name: 'accessibility', color: 'b60205', description: 'Accessibility improvement' },
          { id: 2, name: 'mobile', color: '0075ca', description: 'Mobile-specific issue' },
          { id: 8, name: 'navigation', color: 'fbca04', description: 'Navigation-related' }
        ],
        assignee: {
          id: 3,
          login: 'accessibility-expert',
          avatarUrl: 'https://github.com/identicons/accessibility-expert.png',
          htmlUrl: 'https://github.com/accessibility-expert'
        },
        createdAt: new Date('2025-09-02T04:15:00Z'),
        updatedAt: new Date('2025-09-02T04:15:00Z'),
        htmlUrl: 'https://github.com/heartconnect/issues/125',
        author: {
          id: 2,
          login: 'test-automation-bot',
          avatarUrl: 'https://github.com/identicons/test-automation-bot.png',
          htmlUrl: 'https://github.com/test-automation-bot'
        },
        comments: 0,
        priority: 'high',
        testOrigin: {
          sessionId: 'testing_1756785824878',
          team: 'usability-team',
          testCase: 'accessibility-validation'
        }
      }
    ];
  };

  const createIssueFromTestFailure = async (testFailure: any) => {
    const issueTemplate: IssueTemplate = {
      name: 'Test Failure',
      title: `${testFailure.testName} - ${testFailure.errorMessage}`,
      body: generateIssueBody(testFailure),
      labels: ['bug', 'test-failure', testFailure.team],
      assignees: ['dev-team-lead']
    };

    try {
      // In a real implementation, this would call the GitHub API
      console.log('Creating GitHub issue:', issueTemplate);
      
      // Simulate API response
      const newIssue: GitHubIssue = {
        id: Date.now(),
        number: Math.floor(Math.random() * 1000) + 100,
        title: issueTemplate.title,
        body: issueTemplate.body,
        state: 'open',
        labels: issueTemplate.labels.map((label, index) => ({
          id: index,
          name: label,
          color: getRandomColor()
        })),
        createdAt: new Date(),
        updatedAt: new Date(),
        htmlUrl: `https://github.com/heartconnect/issues/${Math.floor(Math.random() * 1000) + 100}`,
        author: {
          id: 2,
          login: 'test-automation-bot',
          avatarUrl: 'https://github.com/identicons/test-automation-bot.png',
          htmlUrl: 'https://github.com/test-automation-bot'
        },
        comments: 0,
        priority: determinePriority(testFailure),
        testOrigin: {
          sessionId: testFailure.sessionId,
          team: testFailure.team,
          testCase: testFailure.testName
        }
      };

      setIssues(prev => [newIssue, ...prev]);
      return newIssue;
    } catch (error) {
      console.error('Failed to create GitHub issue:', error);
      throw error;
    }
  };

  const generateIssueBody = (testFailure: any): string => {
    return `## Issue Description
${testFailure.errorMessage}

## Test Information
- **Test Case**: ${testFailure.testName}
- **Team**: ${testFailure.team}
- **Session ID**: ${testFailure.sessionId}
- **Timestamp**: ${new Date(testFailure.timestamp).toLocaleString()}

## Error Details
\`\`\`
${testFailure.stackTrace || 'No stack trace available'}
\`\`\`

## Steps to Reproduce
1. Run test suite: ${testFailure.testSuite}
2. Execute test: ${testFailure.testName}
3. Observe failure

## Environment
- **Browser**: ${testFailure.browser || 'Chrome'}
- **Viewport**: ${testFailure.viewport || 'Desktop'}
- **OS**: ${testFailure.os || 'Unknown'}

## Priority Assessment
${getPriorityDescription(determinePriority(testFailure))}

## Automation Tags
<!-- DO NOT REMOVE - Used by automation -->
- test-origin: ${testFailure.sessionId}
- team: ${testFailure.team}
- auto-generated: true`;
  };

  const determinePriority = (testFailure: any): 'critical' | 'high' | 'medium' | 'low' => {
    if (testFailure.team === 'security' || testFailure.severity === 'critical') return 'critical';
    if (testFailure.team === 'functionality' || testFailure.severity === 'high') return 'high';
    if (testFailure.team === 'accessibility' || testFailure.severity === 'medium') return 'medium';
    return 'low';
  };

  const getPriorityDescription = (priority: string): string => {
    switch (priority) {
      case 'critical': return 'CRITICAL: Blocks deployment or causes data loss';
      case 'high': return 'HIGH: Significant impact on user experience';
      case 'medium': return 'MEDIUM: Moderate impact, should be addressed soon';
      case 'low': return 'LOW: Minor issue, can be addressed in future iterations';
      default: return 'Unknown priority';
    }
  };

  const getRandomColor = (): string => {
    const colors = ['d73a49', '0075ca', 'a2eeef', 'b60205', 'fbca04', 'f9d0c4', '61dafb'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const filteredIssues = issues.filter(issue => {
    const matchesState = filters.state === 'all' || issue.state === filters.state;
    const matchesPriority = filters.priority === 'all' || issue.priority === filters.priority;
    const matchesSearch = filters.search === '' || 
      issue.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      issue.body.toLowerCase().includes(filters.search.toLowerCase());
    
    return matchesState && matchesPriority && matchesSearch;
  });

  const getPriorityColor = (priority: string): string => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStateIcon = (state: string) => {
    return state === 'open' ? 
      <Bug className="h-4 w-4 text-red-500" /> : 
      <CheckCircle className="h-4 w-4 text-green-500" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <GitBranch className="h-6 w-6 mr-3" />
            GitHub Issue Tracker
          </h2>
          <p className="text-gray-600">
            Automated issue creation and tracking from test results
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Issue
          </button>
          
          <button
            onClick={loadGitHubIssues}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search issues..."
              className="pl-10 w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
            />
          </div>
          
          <select
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            value={filters.state}
            onChange={(e) => setFilters(prev => ({ ...prev, state: e.target.value as any }))}
          >
            <option value="all">All States</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
          
          <select
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            value={filters.priority}
            onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value as any }))}
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          
          <select
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            value={filters.assignee}
            onChange={(e) => setFilters(prev => ({ ...prev, assignee: e.target.value }))}
          >
            <option value="all">All Assignees</option>
            <option value="dev-team-lead">Dev Team Lead</option>
            <option value="accessibility-expert">Accessibility Expert</option>
            <option value="unassigned">Unassigned</option>
          </select>

          <button className="flex items-center justify-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
            <Filter className="h-4 w-4 mr-2" />
            More Filters
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Bug className="h-8 w-8 text-red-500" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Open Issues</p>
              <p className="text-2xl font-bold text-gray-900">
                {issues.filter(i => i.state === 'open').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <AlertTriangle className="h-8 w-8 text-orange-500" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Critical</p>
              <p className="text-2xl font-bold text-orange-600">
                {issues.filter(i => i.priority === 'critical').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <CheckCircle className="h-8 w-8 text-green-500" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Resolved</p>
              <p className="text-2xl font-bold text-green-600">
                {issues.filter(i => i.state === 'closed').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-blue-500" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-blue-600">
                {issues.filter(i => i.assignee && i.state === 'open').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Issues List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Issues ({filteredIssues.length})
          </h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {filteredIssues.map(issue => (
            <div key={issue.id} className="p-6 hover:bg-gray-50">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    {getStateIcon(issue.state)}
                    <a
                      href={issue.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-lg font-medium text-blue-600 hover:text-blue-800 flex items-center"
                    >
                      {issue.title}
                      <ExternalLink className="h-4 w-4 ml-2" />
                    </a>
                    <span className="text-gray-500">#{issue.number}</span>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                    <span>Opened {issue.createdAt.toLocaleDateString()}</span>
                    <span>by {issue.author.login}</span>
                    {issue.comments > 0 && (
                      <span className="flex items-center">
                        <span className="mr-1">{issue.comments}</span>
                        comments
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-2 mb-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(issue.priority)}`}>
                      {issue.priority.toUpperCase()}
                    </span>
                    
                    {issue.labels.map(label => (
                      <span
                        key={label.id}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-white"
                        style={{ backgroundColor: `#${label.color}` }}
                      >
                        {label.name}
                      </span>
                    ))}
                  </div>
                  
                  {issue.testOrigin && (
                    <div className="text-sm text-gray-600 bg-gray-50 rounded p-2">
                      <strong>Test Origin:</strong> {issue.testOrigin.team} • 
                      Session: {issue.testOrigin.sessionId}
                    </div>
                  )}
                </div>
                
                <div className="ml-4 flex-shrink-0">
                  {issue.assignee && (
                    <div className="flex items-center">
                      <img
                        src={issue.assignee.avatarUrl}
                        alt={issue.assignee.login}
                        className="h-8 w-8 rounded-full"
                      />
                      <span className="ml-2 text-sm text-gray-600">
                        {issue.assignee.login}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {filteredIssues.length === 0 && (
          <div className="text-center py-12">
            <GitBranch className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No issues found</h3>
            <p className="mt-1 text-sm text-gray-500">
              No issues match the current filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GitHubIssueTracker;