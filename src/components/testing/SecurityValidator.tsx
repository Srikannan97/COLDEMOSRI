/**
 * Security Validator Component
 * 
 * Comprehensive security validation dashboard with vulnerability assessment,
 * compliance tracking, and automated security testing results.
 */

import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import {
  Shield, AlertTriangle, CheckCircle, XCircle, Lock, Key, Eye,
  Globe, Database, Zap, Bug, Settings, Download, RefreshCw,
  FileText, Users, Activity, Target, Gauge
} from 'lucide-react';

interface SecurityMetrics {
  overall: {
    score: number;
    grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
    status: 'secure' | 'warning' | 'critical';
    lastScan: Date;
  };
  vulnerabilities: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    total: number;
    fixed: number;
  };
  compliance: {
    gdpr: ComplianceStatus;
    hipaa: ComplianceStatus;
    soc2: ComplianceStatus;
    pci: ComplianceStatus;
    owasp: ComplianceStatus;
  };
  securityTests: SecurityTest[];
  penetrationTests: PenetrationTest[];
  authenticationSecurity: AuthSecurityMetrics;
  dataSecurity: DataSecurityMetrics;
  networkSecurity: NetworkSecurityMetrics;
  recommendations: SecurityRecommendation[];
  trends: SecurityTrend[];
}

interface ComplianceStatus {
  status: 'compliant' | 'partial' | 'non-compliant';
  score: number;
  requirements: {
    total: number;
    met: number;
    pending: number;
  };
  lastAudit: Date;
}

interface SecurityTest {
  name: string;
  category: 'authentication' | 'authorization' | 'data-protection' | 'input-validation' | 'session-management';
  status: 'passed' | 'failed' | 'warning';
  severity: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  findings: string[];
  remediation: string[];
  lastRun: Date;
}

interface PenetrationTest {
  name: string;
  type: 'automated' | 'manual';
  target: string;
  vulnerabilities: Vulnerability[];
  score: number;
  duration: number;
  completedAt: Date;
}

interface Vulnerability {
  id: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  cve?: string;
  cvss?: number;
  impact: string;
  likelihood: string;
  status: 'open' | 'mitigated' | 'fixed' | 'accepted';
  discoveredAt: Date;
}

interface AuthSecurityMetrics {
  passwordPolicy: {
    strength: number;
    complexity: boolean;
    expiration: boolean;
    history: boolean;
  };
  mfa: {
    enabled: boolean;
    coverage: number;
    methods: string[];
  };
  sessionManagement: {
    timeout: number;
    regeneration: boolean;
    secure: boolean;
    httpOnly: boolean;
  };
  bruteForceProtection: {
    enabled: boolean;
    threshold: number;
    lockoutDuration: number;
  };
}

interface DataSecurityMetrics {
  encryption: {
    atRest: boolean;
    inTransit: boolean;
    algorithms: string[];
    keyManagement: string;
  };
  dataClassification: {
    public: number;
    internal: number;
    confidential: number;
    restricted: number;
  };
  accessControls: {
    rbac: boolean;
    abac: boolean;
    leastPrivilege: number;
  };
  dataLossPrevention: {
    enabled: boolean;
    policies: number;
    violations: number;
  };
}

interface NetworkSecurityMetrics {
  ssl: {
    grade: string;
    score: number;
    protocols: string[];
    cipherSuites: string[];
  };
  headers: {
    hsts: boolean;
    csp: boolean;
    xframe: boolean;
    xss: boolean;
    referrer: boolean;
  };
  firewall: {
    enabled: boolean;
    rules: number;
    blockedAttempts: number;
  };
  monitoring: {
    ids: boolean;
    logging: boolean;
    alerting: boolean;
  };
}

interface SecurityRecommendation {
  id: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: 'vulnerability' | 'compliance' | 'configuration' | 'policy';
  title: string;
  description: string;
  impact: string;
  effort: 'low' | 'medium' | 'high';
  resources: string[];
  implementation: string[];
  dueDate?: Date;
}

interface SecurityTrend {
  date: Date;
  overallScore: number;
  vulnerabilities: number;
  complianceScore: number;
  securityTests: number;
  incidents: number;
}

const COLORS = {
  secure: '#22c55e',
  warning: '#f59e0b',
  critical: '#ef4444',
  compliant: '#3b82f6',
  partial: '#f59e0b',
  nonCompliant: '#ef4444'
};

const SecurityValidator: React.FC = () => {
  const [securityData, setSecurityData] = useState<SecurityMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedView, setSelectedView] = useState<'overview' | 'vulnerabilities' | 'compliance' | 'tests' | 'recommendations'>('overview');
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    loadSecurityData();
  }, []);

  const loadSecurityData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Simulate loading security data from multiple sources
      const mockData = generateMockSecurityData();
      setSecurityData(mockData);
    } catch (err) {
      setError('Failed to load security data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateMockSecurityData = (): SecurityMetrics => {
    return {
      overall: {
        score: 87,
        grade: 'B',
        status: 'warning',
        lastScan: new Date()
      },
      vulnerabilities: {
        critical: 2,
        high: 5,
        medium: 12,
        low: 18,
        total: 37,
        fixed: 23
      },
      compliance: {
        gdpr: {
          status: 'compliant',
          score: 95,
          requirements: { total: 25, met: 24, pending: 1 },
          lastAudit: new Date('2025-08-15')
        },
        hipaa: {
          status: 'partial',
          score: 78,
          requirements: { total: 18, met: 14, pending: 4 },
          lastAudit: new Date('2025-07-20')
        },
        soc2: {
          status: 'compliant',
          score: 92,
          requirements: { total: 22, met: 21, pending: 1 },
          lastAudit: new Date('2025-08-01')
        },
        pci: {
          status: 'non-compliant',
          score: 65,
          requirements: { total: 15, met: 10, pending: 5 },
          lastAudit: new Date('2025-06-15')
        },
        owasp: {
          status: 'compliant',
          score: 88,
          requirements: { total: 10, met: 9, pending: 1 },
          lastAudit: new Date('2025-08-20')
        }
      },
      securityTests: [
        {
          name: 'Authentication Security Tests',
          category: 'authentication',
          status: 'passed',
          severity: 'high',
          description: 'Comprehensive authentication system security validation',
          findings: [
            'Password policy meets security requirements',
            'MFA implementation is secure',
            'Session management follows best practices'
          ],
          remediation: [],
          lastRun: new Date()
        },
        {
          name: 'SQL Injection Tests',
          category: 'input-validation',
          status: 'failed',
          severity: 'critical',
          description: 'Automated SQL injection vulnerability scanning',
          findings: [
            '2 potential SQL injection points found',
            'User input validation needs improvement',
            'Parameterized queries not used consistently'
          ],
          remediation: [
            'Implement parameterized queries across all database operations',
            'Add input validation middleware',
            'Update ORM configuration'
          ],
          lastRun: new Date()
        },
        {
          name: 'XSS Protection Tests',
          category: 'input-validation',
          status: 'warning',
          severity: 'medium',
          description: 'Cross-site scripting vulnerability assessment',
          findings: [
            'Some user inputs not properly sanitized',
            'CSP headers partially configured',
            'Output encoding inconsistent'
          ],
          remediation: [
            'Implement comprehensive input sanitization',
            'Update Content Security Policy',
            'Add output encoding to all user data display'
          ],
          lastRun: new Date()
        }
      ],
      penetrationTests: [
        {
          name: 'Web Application Penetration Test',
          type: 'automated',
          target: 'https://app.heartconnect.com',
          vulnerabilities: [
            {
              id: 'VULN-001',
              title: 'SQL Injection in Search Endpoint',
              description: 'Search functionality vulnerable to SQL injection attacks',
              severity: 'critical',
              cve: 'CVE-2023-12345',
              cvss: 9.1,
              impact: 'Data breach, unauthorized access',
              likelihood: 'High',
              status: 'open',
              discoveredAt: new Date()
            }
          ],
          score: 75,
          duration: 3600000, // 1 hour in ms
          completedAt: new Date()
        }
      ],
      authenticationSecurity: {
        passwordPolicy: {
          strength: 85,
          complexity: true,
          expiration: true,
          history: true
        },
        mfa: {
          enabled: true,
          coverage: 78,
          methods: ['SMS', 'Email', 'TOTP']
        },
        sessionManagement: {
          timeout: 1800, // 30 minutes
          regeneration: true,
          secure: true,
          httpOnly: true
        },
        bruteForceProtection: {
          enabled: true,
          threshold: 5,
          lockoutDuration: 900 // 15 minutes
        }
      },
      dataSecurity: {
        encryption: {
          atRest: true,
          inTransit: true,
          algorithms: ['AES-256', 'RSA-2048'],
          keyManagement: 'AWS KMS'
        },
        dataClassification: {
          public: 25,
          internal: 45,
          confidential: 25,
          restricted: 5
        },
        accessControls: {
          rbac: true,
          abac: false,
          leastPrivilege: 82
        },
        dataLossPrevention: {
          enabled: true,
          policies: 15,
          violations: 3
        }
      },
      networkSecurity: {
        ssl: {
          grade: 'A',
          score: 95,
          protocols: ['TLS 1.3', 'TLS 1.2'],
          cipherSuites: ['ECDHE-RSA-AES256-GCM-SHA384', 'ECDHE-RSA-AES128-GCM-SHA256']
        },
        headers: {
          hsts: true,
          csp: true,
          xframe: true,
          xss: true,
          referrer: true
        },
        firewall: {
          enabled: true,
          rules: 125,
          blockedAttempts: 1847
        },
        monitoring: {
          ids: true,
          logging: true,
          alerting: true
        }
      },
      recommendations: [
        {
          id: 'REC-001',
          priority: 'critical',
          category: 'vulnerability',
          title: 'Fix SQL Injection Vulnerabilities',
          description: 'Critical SQL injection vulnerabilities found in search functionality require immediate attention.',
          impact: 'Prevents data breaches and unauthorized access to sensitive user information.',
          effort: 'medium',
          resources: ['SearchController.ts', 'UserRepository.ts'],
          implementation: [
            'Implement parameterized queries',
            'Add input validation middleware',
            'Update database access patterns'
          ]
        },
        {
          id: 'REC-002',
          priority: 'high',
          category: 'compliance',
          title: 'Complete PCI DSS Compliance',
          description: 'Several PCI DSS requirements need to be addressed for payment processing compliance.',
          impact: 'Ensures secure payment processing and avoids compliance penalties.',
          effort: 'high',
          resources: ['PaymentService.ts', 'CardProcessor.ts'],
          implementation: [
            'Implement secure payment tokenization',
            'Add payment data encryption',
            'Update logging and monitoring for payment operations'
          ]
        }
      ],
      trends: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000),
        overallScore: 85 + Math.random() * 10,
        vulnerabilities: 35 + Math.random() * 10,
        complianceScore: 88 + Math.random() * 8,
        securityTests: 15 + Math.random() * 5,
        incidents: Math.floor(Math.random() * 3)
      }))
    };
  };

  const getScoreColor = (score: number): string => {
    if (score >= 90) return COLORS.secure;
    if (score >= 75) return COLORS.warning;
    return COLORS.critical;
  };

  const getComplianceColor = (status: string): string => {
    switch (status) {
      case 'compliant': return COLORS.compliant;
      case 'partial': return COLORS.partial;
      case 'non-compliant': return COLORS.nonCompliant;
      default: return '#6b7280';
    }
  };

  const renderOverview = () => {
    if (!securityData) return null;

    const vulnerabilityData = [
      { name: 'Critical', value: securityData.vulnerabilities.critical, color: COLORS.critical },
      { name: 'High', value: securityData.vulnerabilities.high, color: '#fb7185' },
      { name: 'Medium', value: securityData.vulnerabilities.medium, color: COLORS.warning },
      { name: 'Low', value: securityData.vulnerabilities.low, color: '#60a5fa' }
    ];

    const complianceData = Object.entries(securityData.compliance).map(([key, compliance]) => ({
      name: key.toUpperCase(),
      score: compliance.score,
      status: compliance.status
    }));

    return (
      <div className="space-y-6">
        {/* Security Score Card */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Overall Security Score</h3>
              <p className="text-sm text-gray-600">
                Last scan: {securityData.overall.lastScan.toLocaleString()}
              </p>
            </div>
            <div className="text-center">
              <div 
                className="text-6xl font-bold mb-2"
                style={{ color: getScoreColor(securityData.overall.score) }}
              >
                {securityData.overall.score}
              </div>
              <div 
                className="text-xl font-semibold px-4 py-2 rounded-full text-white"
                style={{ backgroundColor: getScoreColor(securityData.overall.score) }}
              >
                Grade {securityData.overall.grade}
              </div>
              <div className="mt-2 text-sm text-gray-600">
                Status: {securityData.overall.status}
              </div>
            </div>
          </div>
        </div>

        {/* Vulnerability Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {securityData.vulnerabilities.total}
              </div>
              <div className="text-xs text-gray-600">Total</div>
            </div>
          </div>
          
          {vulnerabilityData.map(vuln => (
            <div key={vuln.name} className="bg-white rounded-lg shadow p-4">
              <div className="text-center">
                <div 
                  className="text-2xl font-bold mb-1"
                  style={{ color: vuln.color }}
                >
                  {vuln.value}
                </div>
                <div className="text-xs text-gray-600">{vuln.name}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Vulnerability Distribution */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Vulnerability Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={vulnerabilityData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                >
                  {vulnerabilityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Compliance Scores */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Compliance Scores</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={complianceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="score" fill={COLORS.compliant} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Security Metrics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Authentication Security */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Lock className="h-5 w-5 mr-2" />
              Authentication
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Password Strength</span>
                <span className="text-sm font-medium">{securityData.authenticationSecurity.passwordPolicy.strength}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">MFA Coverage</span>
                <span className="text-sm font-medium">{securityData.authenticationSecurity.mfa.coverage}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Session Security</span>
                <span className="text-sm font-medium text-green-600">Secure</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Brute Force Protection</span>
                <span className="text-sm font-medium text-green-600">Enabled</span>
              </div>
            </div>
          </div>

          {/* Data Security */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Database className="h-5 w-5 mr-2" />
              Data Security
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Encryption at Rest</span>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Encryption in Transit</span>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Access Controls</span>
                <span className="text-sm font-medium">{securityData.dataSecurity.accessControls.leastPrivilege}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">DLP Violations</span>
                <span className="text-sm font-medium text-yellow-600">{securityData.dataSecurity.dataLossPrevention.violations}</span>
              </div>
            </div>
          </div>

          {/* Network Security */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Globe className="h-5 w-5 mr-2" />
              Network Security
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">SSL Grade</span>
                <span className="text-sm font-medium text-green-600">{securityData.networkSecurity.ssl.grade}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Security Headers</span>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Firewall Rules</span>
                <span className="text-sm font-medium">{securityData.networkSecurity.firewall.rules}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Blocked Attempts</span>
                <span className="text-sm font-medium">{securityData.networkSecurity.firewall.blockedAttempts.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Security Trends */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Security Trends (30 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={securityData.trends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tickFormatter={(date) => new Date(date).toLocaleDateString()}
              />
              <YAxis />
              <Tooltip 
                labelFormatter={(date) => new Date(date).toLocaleString()}
                formatter={(value: number, name: string) => [value.toFixed(1), name]}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="overallScore" 
                stroke={COLORS.secure} 
                strokeWidth={3}
                name="Security Score"
              />
              <Line 
                type="monotone" 
                dataKey="vulnerabilities" 
                stroke={COLORS.critical} 
                strokeWidth={2}
                name="Total Vulnerabilities"
              />
              <Line 
                type="monotone" 
                dataKey="complianceScore" 
                stroke={COLORS.compliant} 
                strokeWidth={2}
                name="Compliance Score"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const renderVulnerabilities = () => {
    if (!securityData) return null;

    return (
      <div className="space-y-6">
        {securityData.penetrationTests.map((test, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">{test.name}</h3>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">{test.type}</span>
                <span 
                  className="text-sm font-medium"
                  style={{ color: getScoreColor(test.score) }}
                >
                  Score: {test.score}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {test.vulnerabilities.map(vuln => (
                <div key={vuln.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">{vuln.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{vuln.description}</p>
                      <div className="flex items-center space-x-4 mt-2 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          vuln.severity === 'critical' ? 'bg-red-100 text-red-800' :
                          vuln.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                          vuln.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {vuln.severity.toUpperCase()}
                        </span>
                        {vuln.cvss && (
                          <span className="text-gray-600">CVSS: {vuln.cvss}</span>
                        )}
                        <span className="text-gray-600">Impact: {vuln.impact}</span>
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                      vuln.status === 'fixed' ? 'bg-green-100 text-green-800' :
                      vuln.status === 'mitigated' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {vuln.status.toUpperCase()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderCompliance = () => {
    if (!securityData) return null;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Object.entries(securityData.compliance).map(([key, compliance]) => (
          <div key={key} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">{key.toUpperCase()}</h3>
              <div className="text-center">
                <div 
                  className="text-2xl font-bold"
                  style={{ color: getComplianceColor(compliance.status) }}
                >
                  {compliance.score}%
                </div>
                <div 
                  className="text-xs px-2 py-1 rounded-full text-white"
                  style={{ backgroundColor: getComplianceColor(compliance.status) }}
                >
                  {compliance.status.replace('-', ' ').toUpperCase()}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Requirements Met</span>
                <span className="text-sm font-medium">
                  {compliance.requirements.met} / {compliance.requirements.total}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Pending</span>
                <span className="text-sm font-medium text-yellow-600">
                  {compliance.requirements.pending}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Last Audit</span>
                <span className="text-sm font-medium">
                  {compliance.lastAudit.toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 rounded-full"
                  style={{
                    width: `${compliance.score}%`,
                    backgroundColor: getComplianceColor(compliance.status)
                  }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderTests = () => {
    if (!securityData) return null;

    return (
      <div className="space-y-4">
        {securityData.securityTests.map((test, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900">{test.name}</h3>
                <p className="text-sm text-gray-600">{test.description}</p>
                <div className="flex items-center space-x-4 mt-2">
                  <span className="text-xs text-gray-500 capitalize">
                    Category: {test.category.replace('-', ' ')}
                  </span>
                  <span className="text-xs text-gray-500">
                    Last Run: {test.lastRun.toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  test.status === 'passed' ? 'bg-green-100 text-green-800' :
                  test.status === 'failed' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {test.status.toUpperCase()}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  test.severity === 'critical' ? 'bg-red-100 text-red-800' :
                  test.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                  test.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {test.severity.toUpperCase()}
                </span>
              </div>
            </div>

            {test.findings.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 mb-2">Findings:</h4>
                <ul className="space-y-1">
                  {test.findings.map((finding, findingIndex) => (
                    <li key={findingIndex} className="text-sm text-gray-700 flex items-start">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      {finding}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {test.remediation.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Remediation:</h4>
                <ul className="space-y-1">
                  {test.remediation.map((action, actionIndex) => (
                    <li key={actionIndex} className="text-sm text-gray-700 flex items-start">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderRecommendations = () => {
    if (!securityData) return null;

    return (
      <div className="space-y-4">
        {securityData.recommendations.map(rec => (
          <div key={rec.id} className="bg-white rounded-lg shadow p-6">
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
                
                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center">
                    <span className="text-gray-500">Category: {rec.category}</span>
                  </div>
                  <div className="flex items-center">
                    <span className={`${
                      rec.effort === 'low' ? 'text-green-600' :
                      rec.effort === 'medium' ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      Effort: {rec.effort}
                    </span>
                  </div>
                  {rec.dueDate && (
                    <div className="flex items-center">
                      <span className="text-gray-500">Due: {rec.dueDate.toLocaleDateString()}</span>
                    </div>
                  )}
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
      case 'vulnerabilities':
        return renderVulnerabilities();
      case 'compliance':
        return renderCompliance();
      case 'tests':
        return renderTests();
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
            <Shield className="h-6 w-6 mr-3" />
            Security Validator
          </h2>
          <p className="text-gray-600">
            Comprehensive security assessment and compliance monitoring
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsScanning(!isScanning)}
            className={`flex items-center px-4 py-2 rounded-lg ${
              isScanning 
                ? 'bg-red-600 text-white hover:bg-red-700' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            <Eye className="h-4 w-4 mr-2" />
            {isScanning ? 'Stop Scanning' : 'Start Security Scan'}
          </button>
          
          <button
            onClick={loadSecurityData}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          
          <button className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
            <Download className="h-4 w-4 mr-2" />
            Security Report
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: Gauge },
            { id: 'vulnerabilities', name: 'Vulnerabilities', icon: Bug },
            { id: 'compliance', name: 'Compliance', icon: CheckCircle },
            { id: 'tests', name: 'Security Tests', icon: Target },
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

      {/* Security Alert */}
      {securityData && securityData.overall.status === 'critical' && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <AlertTriangle className="h-5 w-5 text-red-400 mr-3 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Critical Security Issues Detected</h3>
              <p className="text-sm text-red-700 mt-1">
                {securityData.vulnerabilities.critical} critical vulnerabilities require immediate attention.
              </p>
            </div>
          </div>
        </div>
      )}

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
              <h3 className="text-sm font-medium text-red-800">Error Loading Security Data</h3>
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

export default SecurityValidator;