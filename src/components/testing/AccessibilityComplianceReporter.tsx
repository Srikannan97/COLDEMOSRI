/**
 * Accessibility Compliance Reporter Component
 * 
 * WCAG 2.1 compliance reporting with automated testing results,
 * accessibility metrics, and remediation recommendations.
 */

import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import {
  Eye, Users, AlertTriangle, CheckCircle, XCircle, MousePointer,
  Headphones, Keyboard, Monitor, Smartphone, Download, RefreshCw,
  Settings, FileText, Target, BarChart3, Gauge, Activity
} from 'lucide-react';

interface AccessibilityMetrics {
  overall: {
    score: number;
    grade: 'AA+' | 'AA' | 'A' | 'B' | 'C' | 'F';
    wcagLevel: '2.1 AA' | '2.1 A' | 'Non-compliant';
    lastAudit: Date;
  };
  wcagGuidelines: {
    perceivable: WCAGCategory;
    operable: WCAGCategory;
    understandable: WCAGCategory;
    robust: WCAGCategory;
  };
  userGroups: UserGroupMetrics[];
  deviceTesting: DeviceAccessibility[];
  automatedTests: AccessibilityTest[];
  manualTests: ManualAccessibilityTest[];
  violations: AccessibilityViolation[];
  recommendations: AccessibilityRecommendation[];
  trends: AccessibilityTrend[];
}

interface WCAGCategory {
  name: string;
  score: number;
  totalCriteria: number;
  metCriteria: number;
  failedCriteria: number;
  guidelines: WCAGGuideline[];
}

interface WCAGGuideline {
  id: string;
  title: string;
  level: 'A' | 'AA' | 'AAA';
  status: 'pass' | 'fail' | 'not-applicable';
  impact: 'critical' | 'serious' | 'moderate' | 'minor';
  description: string;
  testResults: string[];
}

interface UserGroupMetrics {
  group: 'visual-impairment' | 'hearing-impairment' | 'motor-impairment' | 'cognitive-impairment';
  name: string;
  score: number;
  population: string;
  assistiveTechnologies: string[];
  keyIssues: string[];
  testingMethods: string[];
}

interface DeviceAccessibility {
  device: 'desktop' | 'tablet' | 'mobile';
  platform: string;
  assistiveTech: string[];
  score: number;
  issues: number;
  testingCoverage: number;
}

interface AccessibilityTest {
  name: string;
  tool: 'axe-core' | 'wave' | 'lighthouse' | 'pa11y' | 'custom';
  category: 'automated' | 'semi-automated';
  status: 'passed' | 'failed' | 'warning';
  issues: number;
  coverage: number;
  lastRun: Date;
  results: TestResult[];
}

interface ManualAccessibilityTest {
  name: string;
  tester: string;
  userGroup: string;
  assistiveTech?: string;
  score: number;
  duration: number;
  completedTasks: number;
  totalTasks: number;
  issues: string[];
  feedback: string;
  completedAt: Date;
}

interface TestResult {
  rule: string;
  impact: 'critical' | 'serious' | 'moderate' | 'minor';
  description: string;
  element: string;
  fix: string;
}

interface AccessibilityViolation {
  id: string;
  rule: string;
  wcagGuideline: string;
  level: 'A' | 'AA' | 'AAA';
  impact: 'critical' | 'serious' | 'moderate' | 'minor';
  element: string;
  page: string;
  description: string;
  fix: string;
  status: 'open' | 'fixed' | 'deferred';
  assignee?: string;
  dueDate?: Date;
  discoveredAt: Date;
}

interface AccessibilityRecommendation {
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: 'color-contrast' | 'keyboard-navigation' | 'screen-reader' | 'focus-management' | 'content-structure';
  title: string;
  description: string;
  wcagGuidelines: string[];
  affectedUserGroups: string[];
  impact: string;
  effort: 'low' | 'medium' | 'high';
  implementation: string[];
  resources: string[];
}

interface AccessibilityTrend {
  date: Date;
  overallScore: number;
  perceivableScore: number;
  operableScore: number;
  understandableScore: number;
  robustScore: number;
  violations: number;
}

const COLORS = {
  excellent: '#22c55e',  // 95+
  good: '#3b82f6',       // 80-94
  fair: '#f59e0b',       // 65-79
  poor: '#ef4444'        // <65
};

const WCAG_COLORS = {
  perceivable: '#3b82f6',
  operable: '#22c55e',
  understandable: '#f59e0b',
  robust: '#8b5cf6'
};

const AccessibilityComplianceReporter: React.FC = () => {
  const [accessibilityData, setAccessibilityData] = useState<AccessibilityMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedView, setSelectedView] = useState<'overview' | 'wcag' | 'users' | 'devices' | 'violations' | 'recommendations'>('overview');
  const [isAuditing, setIsAuditing] = useState(false);

  useEffect(() => {
    loadAccessibilityData();
  }, []);

  const loadAccessibilityData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Simulate loading accessibility data from multiple sources
      const mockData = generateMockAccessibilityData();
      setAccessibilityData(mockData);
    } catch (err) {
      setError('Failed to load accessibility data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateMockAccessibilityData = (): AccessibilityMetrics => {
    return {
      overall: {
        score: 89,
        grade: 'AA',
        wcagLevel: '2.1 AA',
        lastAudit: new Date()
      },
      wcagGuidelines: {
        perceivable: {
          name: 'Perceivable',
          score: 92,
          totalCriteria: 12,
          metCriteria: 11,
          failedCriteria: 1,
          guidelines: [
            {
              id: '1.1.1',
              title: 'Non-text Content',
              level: 'A',
              status: 'pass',
              impact: 'critical',
              description: 'All images have appropriate alternative text',
              testResults: ['All 45 images have alt attributes', 'Decorative images properly marked']
            },
            {
              id: '1.4.3',
              title: 'Contrast (Minimum)',
              level: 'AA',
              status: 'fail',
              impact: 'serious',
              description: 'Some text does not meet minimum contrast requirements',
              testResults: ['3 instances of insufficient contrast found', 'Secondary text needs improvement']
            }
          ]
        },
        operable: {
          name: 'Operable',
          score: 85,
          totalCriteria: 15,
          metCriteria: 13,
          failedCriteria: 2,
          guidelines: [
            {
              id: '2.1.1',
              title: 'Keyboard',
              level: 'A',
              status: 'pass',
              impact: 'critical',
              description: 'All functionality is available from keyboard',
              testResults: ['Tab navigation works correctly', 'All interactive elements accessible']
            },
            {
              id: '2.4.7',
              title: 'Focus Visible',
              level: 'AA',
              status: 'fail',
              impact: 'moderate',
              description: 'Some elements lack visible focus indicators',
              testResults: ['5 custom buttons need focus styles', 'Modal dialogs need focus management']
            }
          ]
        },
        understandable: {
          name: 'Understandable',
          score: 88,
          totalCriteria: 8,
          metCriteria: 7,
          failedCriteria: 1,
          guidelines: [
            {
              id: '3.1.1',
              title: 'Language of Page',
              level: 'A',
              status: 'pass',
              impact: 'moderate',
              description: 'Page language is properly declared',
              testResults: ['HTML lang attribute present', 'Language changes marked appropriately']
            }
          ]
        },
        robust: {
          name: 'Robust',
          score: 91,
          totalCriteria: 3,
          metCriteria: 3,
          failedCriteria: 0,
          guidelines: [
            {
              id: '4.1.1',
              title: 'Parsing',
              level: 'A',
              status: 'pass',
              impact: 'critical',
              description: 'HTML is well-formed and valid',
              testResults: ['No parsing errors found', 'Valid HTML structure']
            }
          ]
        }
      },
      userGroups: [
        {
          group: 'visual-impairment',
          name: 'Visual Impairment',
          score: 87,
          population: '4.6% of users',
          assistiveTechnologies: ['Screen readers', 'Screen magnifiers', 'High contrast modes'],
          keyIssues: ['Missing alt text', 'Poor color contrast', 'Complex navigation'],
          testingMethods: ['Screen reader testing', 'Color blindness simulation', 'High contrast testing']
        },
        {
          group: 'motor-impairment',
          name: 'Motor Impairment',
          score: 92,
          population: '3.2% of users',
          assistiveTechnologies: ['Keyboard only', 'Switch devices', 'Voice control'],
          keyIssues: ['Small click targets', 'Keyboard traps', 'Time limits'],
          testingMethods: ['Keyboard-only navigation', 'Switch device simulation', 'Voice control testing']
        },
        {
          group: 'hearing-impairment',
          name: 'Hearing Impairment',
          score: 94,
          population: '2.8% of users',
          assistiveTechnologies: ['Captions', 'Visual alerts', 'Sign language'],
          keyIssues: ['Missing captions', 'Audio-only content', 'No visual alerts'],
          testingMethods: ['Caption review', 'Audio content audit', 'Visual alert testing']
        },
        {
          group: 'cognitive-impairment',
          name: 'Cognitive Impairment',
          score: 83,
          population: '5.1% of users',
          assistiveTechnologies: ['Simple interface', 'Clear navigation', 'Memory aids'],
          keyIssues: ['Complex language', 'Unclear navigation', 'Cognitive overload'],
          testingMethods: ['Plain language review', 'Navigation complexity analysis', 'Cognitive load testing']
        }
      ],
      deviceTesting: [
        {
          device: 'desktop',
          platform: 'Windows/Chrome',
          assistiveTech: ['NVDA', 'JAWS', 'Dragon NaturallySpeaking'],
          score: 90,
          issues: 5,
          testingCoverage: 95
        },
        {
          device: 'mobile',
          platform: 'iOS/Safari',
          assistiveTech: ['VoiceOver', 'Switch Control', 'Voice Control'],
          score: 85,
          issues: 8,
          testingCoverage: 85
        },
        {
          device: 'tablet',
          platform: 'Android/Chrome',
          assistiveTech: ['TalkBack', 'Switch Access'],
          score: 88,
          issues: 6,
          testingCoverage: 80
        }
      ],
      automatedTests: [
        {
          name: 'axe-core Accessibility Scan',
          tool: 'axe-core',
          category: 'automated',
          status: 'failed',
          issues: 12,
          coverage: 85,
          lastRun: new Date(),
          results: [
            {
              rule: 'color-contrast',
              impact: 'serious',
              description: 'Elements must have sufficient color contrast',
              element: '.secondary-text',
              fix: 'Increase contrast ratio to at least 4.5:1'
            }
          ]
        },
        {
          name: 'Lighthouse Accessibility Audit',
          tool: 'lighthouse',
          category: 'automated',
          status: 'passed',
          issues: 3,
          coverage: 70,
          lastRun: new Date(),
          results: []
        }
      ],
      manualTests: [
        {
          name: 'Screen Reader Navigation Test',
          tester: 'Accessibility Expert',
          userGroup: 'Visual Impairment',
          assistiveTech: 'NVDA',
          score: 85,
          duration: 120,
          completedTasks: 8,
          totalTasks: 10,
          issues: ['Heading structure needs improvement', 'Some forms lack proper labels'],
          feedback: 'Overall navigation is good, but some areas need better structure',
          completedAt: new Date()
        }
      ],
      violations: [
        {
          id: 'WCAG-001',
          rule: 'color-contrast',
          wcagGuideline: '1.4.3',
          level: 'AA',
          impact: 'serious',
          element: '.secondary-text',
          page: '/dashboard',
          description: 'Text color does not meet minimum contrast requirements',
          fix: 'Change text color to #666666 or darker',
          status: 'open',
          discoveredAt: new Date()
        },
        {
          id: 'WCAG-002',
          rule: 'focus-visible',
          wcagGuideline: '2.4.7',
          level: 'AA',
          impact: 'moderate',
          element: '.custom-button',
          page: '/settings',
          description: 'Interactive element lacks visible focus indicator',
          fix: 'Add outline or box-shadow on focus',
          status: 'open',
          assignee: 'UI Developer',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          discoveredAt: new Date()
        }
      ],
      recommendations: [
        {
          priority: 'high',
          category: 'color-contrast',
          title: 'Improve Color Contrast Ratios',
          description: 'Several text elements do not meet WCAG AA contrast requirements, affecting readability for users with visual impairments.',
          wcagGuidelines: ['1.4.3', '1.4.6'],
          affectedUserGroups: ['Visual Impairment', 'Cognitive Impairment'],
          impact: 'Improves readability for 4.6% of users and benefits all users in bright conditions',
          effort: 'medium',
          implementation: [
            'Audit all text/background color combinations',
            'Update design tokens for insufficient contrasts',
            'Implement automated contrast checking in CI/CD'
          ],
          resources: ['design-tokens.css', 'Button.tsx', 'Typography.tsx']
        },
        {
          priority: 'medium',
          category: 'keyboard-navigation',
          title: 'Enhance Focus Management',
          description: 'Improve keyboard navigation by adding proper focus indicators and managing focus in dynamic content.',
          wcagGuidelines: ['2.4.3', '2.4.7'],
          affectedUserGroups: ['Motor Impairment'],
          impact: 'Enables keyboard-only navigation for 3.2% of users',
          effort: 'medium',
          implementation: [
            'Add visible focus indicators to all interactive elements',
            'Implement focus management for modal dialogs',
            'Create consistent tab order throughout application'
          ],
          resources: ['Button.tsx', 'Modal.tsx', 'Navigation.tsx']
        }
      ],
      trends: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000),
        overallScore: 85 + Math.random() * 8,
        perceivableScore: 88 + Math.random() * 8,
        operableScore: 82 + Math.random() * 10,
        understandableScore: 87 + Math.random() * 6,
        robustScore: 90 + Math.random() * 5,
        violations: 8 + Math.floor(Math.random() * 8)
      }))
    };
  };

  const getScoreColor = (score: number): string => {
    if (score >= 95) return COLORS.excellent;
    if (score >= 80) return COLORS.good;
    if (score >= 65) return COLORS.fair;
    return COLORS.poor;
  };

  const getGradeDescription = (grade: string): string => {
    switch (grade) {
      case 'AA+': return 'Exceeds WCAG 2.1 AA standards';
      case 'AA': return 'Meets WCAG 2.1 AA standards';
      case 'A': return 'Meets WCAG 2.1 A standards';
      case 'B': return 'Good accessibility, some improvements needed';
      case 'C': return 'Basic accessibility, significant improvements needed';
      case 'F': return 'Poor accessibility, major issues present';
      default: return '';
    }
  };

  const renderOverview = () => {
    if (!accessibilityData) return null;

    const wcagData = Object.entries(accessibilityData.wcagGuidelines).map(([key, category]) => ({
      category: category.name,
      score: category.score,
      color: WCAG_COLORS[key as keyof typeof WCAG_COLORS]
    }));

    const userGroupData = accessibilityData.userGroups.map(group => ({
      name: group.name,
      score: group.score,
      population: group.population
    }));

    return (
      <div className="space-y-6">
        {/* Overall Score Card */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Accessibility Compliance Score</h3>
              <p className="text-sm text-gray-600">
                {getGradeDescription(accessibilityData.overall.grade)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Last audit: {accessibilityData.overall.lastAudit.toLocaleString()}
              </p>
            </div>
            <div className="text-center">
              <div 
                className="text-6xl font-bold mb-2"
                style={{ color: getScoreColor(accessibilityData.overall.score) }}
              >
                {accessibilityData.overall.score}
              </div>
              <div 
                className="text-xl font-semibold px-4 py-2 rounded-full text-white"
                style={{ backgroundColor: getScoreColor(accessibilityData.overall.score) }}
              >
                {accessibilityData.overall.wcagLevel}
              </div>
            </div>
          </div>
        </div>

        {/* WCAG Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(accessibilityData.wcagGuidelines).map(([key, category]) => (
            <div key={key} className="bg-white rounded-lg shadow p-6">
              <div className="text-center">
                <h3 className="text-sm font-medium text-gray-900 mb-2">{category.name}</h3>
                <div 
                  className="text-3xl font-bold mb-2"
                  style={{ color: getScoreColor(category.score) }}
                >
                  {category.score}
                </div>
                <div className="text-xs text-gray-600">
                  {category.metCriteria} / {category.totalCriteria} criteria met
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                  <div
                    className="h-2 rounded-full"
                    style={{
                      width: `${(category.metCriteria / category.totalCriteria) * 100}%`,
                      backgroundColor: getScoreColor(category.score)
                    }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* WCAG Categories Radar */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">WCAG 2.1 Categories</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={wcagData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="category" />
                <PolarRadiusAxis domain={[0, 100]} />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke={COLORS.good}
                  fill={COLORS.good}
                  fillOpacity={0.1}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* User Group Scores */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">User Group Accessibility</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={userGroupData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="score" fill={COLORS.good} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Device Testing Results */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Device & Platform Testing</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {accessibilityData.deviceTesting.map((device, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-center mb-3">
                  {device.device === 'desktop' && <Monitor className="h-5 w-5 mr-2 text-blue-500" />}
                  {device.device === 'mobile' && <Smartphone className="h-5 w-5 mr-2 text-green-500" />}
                  {device.device === 'tablet' && <Monitor className="h-5 w-5 mr-2 text-purple-500" />}
                  <div>
                    <div className="font-medium text-gray-900 capitalize">{device.device}</div>
                    <div className="text-sm text-gray-600">{device.platform}</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Score:</span>
                    <span 
                      className="text-sm font-medium"
                      style={{ color: getScoreColor(device.score) }}
                    >
                      {device.score}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Issues:</span>
                    <span className="text-sm font-medium text-red-600">{device.issues}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Coverage:</span>
                    <span className="text-sm font-medium">{device.testingCoverage}%</span>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-xs text-gray-500 mb-1">Assistive Technologies:</div>
                  <div className="flex flex-wrap gap-1">
                    {device.assistiveTech.map((tech, techIndex) => (
                      <span 
                        key={techIndex}
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Accessibility Trends */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Accessibility Trends (30 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={accessibilityData.trends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tickFormatter={(date) => new Date(date).toLocaleDateString()}
              />
              <YAxis domain={[70, 100]} />
              <Tooltip 
                labelFormatter={(date) => new Date(date).toLocaleString()}
                formatter={(value: number) => [`${value.toFixed(1)}%`]}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="overallScore" 
                stroke={COLORS.good} 
                strokeWidth={3}
                name="Overall Score"
              />
              <Line 
                type="monotone" 
                dataKey="perceivableScore" 
                stroke={WCAG_COLORS.perceivable} 
                strokeWidth={2}
                name="Perceivable"
              />
              <Line 
                type="monotone" 
                dataKey="operableScore" 
                stroke={WCAG_COLORS.operable} 
                strokeWidth={2}
                name="Operable"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const renderUserGroups = () => {
    if (!accessibilityData) return null;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {accessibilityData.userGroups.map((group, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900">{group.name}</h3>
                <p className="text-sm text-gray-600">{group.population} of total users</p>
              </div>
              <div className="text-center">
                <div 
                  className="text-3xl font-bold"
                  style={{ color: getScoreColor(group.score) }}
                >
                  {group.score}
                </div>
                <div className="text-xs text-gray-500">Score</div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Assistive Technologies</h4>
                <div className="flex flex-wrap gap-2">
                  {group.assistiveTechnologies.map((tech, techIndex) => (
                    <span 
                      key={techIndex}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-blue-100 text-blue-800"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Key Issues</h4>
                <ul className="space-y-1">
                  {group.keyIssues.map((issue, issueIndex) => (
                    <li key={issueIndex} className="text-sm text-gray-700 flex items-start">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      {issue}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Testing Methods</h4>
                <ul className="space-y-1">
                  {group.testingMethods.map((method, methodIndex) => (
                    <li key={methodIndex} className="text-sm text-gray-700 flex items-start">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      {method}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderViolations = () => {
    if (!accessibilityData) return null;

    return (
      <div className="space-y-4">
        {accessibilityData.violations.map(violation => (
          <div key={violation.id} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-medium text-gray-900">{violation.rule}</h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    violation.impact === 'critical' ? 'bg-red-100 text-red-800' :
                    violation.impact === 'serious' ? 'bg-orange-100 text-orange-800' :
                    violation.impact === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {violation.impact.toUpperCase()}
                  </span>
                  <span className="text-sm text-gray-600">
                    WCAG {violation.wcagGuideline} ({violation.level})
                  </span>
                </div>
                <p className="text-gray-700 mb-2">{violation.description}</p>
                <div className="text-sm text-gray-600 space-y-1">
                  <div><strong>Page:</strong> {violation.page}</div>
                  <div><strong>Element:</strong> <code className="bg-gray-100 px-1">{violation.element}</code></div>
                  <div><strong>Fix:</strong> {violation.fix}</div>
                </div>
              </div>
              <div className="ml-4 text-right">
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  violation.status === 'fixed' ? 'bg-green-100 text-green-800' :
                  violation.status === 'deferred' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {violation.status.toUpperCase()}
                </div>
                {violation.assignee && (
                  <div className="text-sm text-gray-600 mt-1">
                    Assigned: {violation.assignee}
                  </div>
                )}
                {violation.dueDate && (
                  <div className="text-sm text-gray-600">
                    Due: {violation.dueDate.toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderRecommendations = () => {
    if (!accessibilityData) return null;

    return (
      <div className="space-y-6">
        {accessibilityData.recommendations.map((rec, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-medium text-gray-900">{rec.title}</h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    rec.priority === 'critical' ? 'bg-red-100 text-red-800' :
                    rec.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                    rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {rec.priority.toUpperCase()}
                  </span>
                </div>
                <p className="text-gray-700 mb-3">{rec.description}</p>
                <p className="text-sm text-gray-600 mb-3">{rec.impact}</p>
                
                <div className="flex flex-wrap gap-4 text-sm mb-3">
                  <div>
                    <strong>WCAG Guidelines:</strong> {rec.wcagGuidelines.join(', ')}
                  </div>
                  <div>
                    <strong>Affected Groups:</strong> {rec.affectedUserGroups.join(', ')}
                  </div>
                  <div className={`${
                    rec.effort === 'low' ? 'text-green-600' :
                    rec.effort === 'medium' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    <strong>Effort:</strong> {rec.effort}
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <h4 className="font-medium text-gray-900 mb-2">Implementation Steps:</h4>
              <ul className="space-y-1 mb-4">
                {rec.implementation.map((step, stepIndex) => (
                  <li key={stepIndex} className="text-sm text-gray-700 flex items-start">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    {step}
                  </li>
                ))}
              </ul>
              
              {rec.resources.length > 0 && (
                <div>
                  <h5 className="font-medium text-gray-900 text-sm mb-1">Affected Resources:</h5>
                  <div className="flex flex-wrap gap-2">
                    {rec.resources.map((resource, resourceIndex) => (
                      <span 
                        key={resourceIndex}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-gray-100 text-gray-800"
                      >
                        {resource}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderViewContent = () => {
    switch (selectedView) {
      case 'overview':
        return renderOverview();
      case 'wcag':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">WCAG 2.1 Guidelines Analysis</h3>
            <p className="text-gray-600">Detailed WCAG compliance analysis coming soon...</p>
          </div>
        );
      case 'users':
        return renderUserGroups();
      case 'devices':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Device-Specific Testing</h3>
            <p className="text-gray-600">Device accessibility testing details coming soon...</p>
          </div>
        );
      case 'violations':
        return renderViolations();
      case 'recommendations':
        return renderRecommendations();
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
            <Eye className="h-6 w-6 mr-3" />
            Accessibility Compliance Reporter
          </h2>
          <p className="text-gray-600">
            WCAG 2.1 compliance monitoring and accessibility validation
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsAuditing(!isAuditing)}
            className={`flex items-center px-4 py-2 rounded-lg ${
              isAuditing 
                ? 'bg-red-600 text-white hover:bg-red-700' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            <Users className="h-4 w-4 mr-2" />
            {isAuditing ? 'Stop Audit' : 'Start Accessibility Audit'}
          </button>
          
          <button
            onClick={loadAccessibilityData}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          
          <button className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
            <Download className="h-4 w-4 mr-2" />
            WCAG Report
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: Gauge },
            { id: 'wcag', name: 'WCAG Guidelines', icon: FileText },
            { id: 'users', name: 'User Groups', icon: Users },
            { id: 'devices', name: 'Device Testing', icon: Monitor },
            { id: 'violations', name: 'Violations', icon: XCircle },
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
              <h3 className="text-sm font-medium text-red-800">Error Loading Accessibility Data</h3>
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

export default AccessibilityComplianceReporter;