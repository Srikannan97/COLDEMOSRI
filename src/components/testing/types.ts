// Type definitions for the comprehensive test management system

export interface TestExecution {
  id: string;
  name: string;
  status: 'passed' | 'failed' | 'pending' | 'skipped' | 'running';
  duration: number;
  timestamp: string;
  suite: string;
  browser?: string;
  device?: string;
  error?: string;
  screenshots?: string[];
}

export interface TestResult {
  id: string;
  sessionId: string;
  testId: string;
  name: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  startTime: string;
  endTime: string;
  browser: string;
  device: string;
  error?: {
    message: string;
    stack: string;
    type: string;
  };
  screenshots: Screenshot[];
  logs: LogEntry[];
  performance: PerformanceEntry[];
}

export interface TestSession {
  id: string;
  name: string;
  startTime: string;
  endTime?: string;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  duration: number;
  coverage: CoverageData;
  results: TestResult[];
  environment: {
    browser: string;
    version: string;
    platform: string;
    device: string;
  };
}

export interface CoverageData {
  statements: {
    total: number;
    covered: number;
    percentage: number;
  };
  branches: {
    total: number;
    covered: number;
    percentage: number;
  };
  functions: {
    total: number;
    covered: number;
    percentage: number;
  };
  lines: {
    total: number;
    covered: number;
    percentage: number;
  };
  files: FileCoverage[];
}

export interface FileCoverage {
  path: string;
  statements: number;
  branches: number;
  functions: number;
  lines: number;
  uncoveredLines: number[];
  complexity: number;
}

export interface PerformanceMetrics {
  id: string;
  timestamp: string;
  url: string;
  metrics: {
    firstContentfulPaint: number;
    largestContentfulPaint: number;
    firstInputDelay: number;
    cumulativeLayoutShift: number;
    timeToInteractive: number;
    totalBlockingTime: number;
  };
  recommendations: PerformanceRecommendation[];
  score: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
}

export interface PerformanceRecommendation {
  type: 'critical' | 'major' | 'minor';
  title: string;
  description: string;
  impact: number;
  solution: string;
  documentation?: string;
}

export interface SecurityAssessment {
  id: string;
  timestamp: string;
  type: 'vulnerability-scan' | 'penetration-test' | 'code-analysis';
  status: 'completed' | 'in-progress' | 'failed';
  score: number;
  risk: 'low' | 'medium' | 'high' | 'critical';
  vulnerabilities: Vulnerability[];
  compliance: ComplianceCheck[];
  summary: {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    resolved: number;
  };
}

export interface Vulnerability {
  id: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  cwe?: string;
  cvss?: number;
  location: {
    file?: string;
    line?: number;
    url?: string;
  };
  remediation: string;
  status: 'open' | 'in-progress' | 'resolved' | 'false-positive';
}

export interface ComplianceCheck {
  framework: 'OWASP' | 'GDPR' | 'SOC2' | 'PCI-DSS' | 'HIPAA';
  status: 'compliant' | 'non-compliant' | 'partial';
  score: number;
  requirements: {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
  };
  details: ComplianceDetail[];
}

export interface ComplianceDetail {
  id: string;
  requirement: string;
  status: 'passed' | 'failed' | 'skipped';
  description: string;
  evidence?: string;
  remediation?: string;
}

export interface AccessibilityResult {
  id: string;
  timestamp: string;
  url: string;
  standard: 'WCAG-2.0' | 'WCAG-2.1' | 'WCAG-2.2';
  level: 'A' | 'AA' | 'AAA';
  score: number;
  violations: AccessibilityViolation[];
  passes: AccessibilityPass[];
  summary: {
    total: number;
    violations: number;
    passes: number;
    incomplete: number;
  };
  userTesting: UserTestingResult[];
}

export interface AccessibilityViolation {
  id: string;
  impact: 'minor' | 'moderate' | 'serious' | 'critical';
  tags: string[];
  description: string;
  help: string;
  helpUrl: string;
  nodes: {
    target: string[];
    html: string;
    failureSummary: string;
  }[];
}

export interface AccessibilityPass {
  id: string;
  impact: string;
  tags: string[];
  description: string;
  nodes: {
    target: string[];
    html: string;
  }[];
}

export interface UserTestingResult {
  id: string;
  userType: 'screen-reader' | 'keyboard-only' | 'motor-impaired' | 'cognitive-impaired';
  assistiveTechnology?: string;
  tasks: UserTask[];
  overallRating: number;
  feedback: string;
  timestamp: string;
}

export interface UserTask {
  id: string;
  description: string;
  completed: boolean;
  difficulty: number; // 1-5 scale
  time: number; // seconds
  errors: number;
  feedback: string;
}

export interface AIInsight {
  id: string;
  type: 'pattern-detection' | 'anomaly' | 'root-cause' | 'recommendation' | 'prediction';
  title: string;
  description: string;
  confidence: number; // 0-1
  priority: 'low' | 'medium' | 'high' | 'critical';
  category: 'performance' | 'security' | 'accessibility' | 'functionality' | 'user-experience';
  evidence: AIEvidence[];
  recommendations: string[];
  impact: string;
  timestamp: string;
  status: 'new' | 'investigating' | 'resolved' | 'dismissed';
}

export interface AIEvidence {
  type: 'log' | 'metric' | 'test-result' | 'user-feedback';
  description: string;
  data: any;
  timestamp: string;
  relevance: number; // 0-1
}

export interface GitHubIssue {
  id: number;
  number: number;
  title: string;
  body: string;
  state: 'open' | 'closed';
  assignee?: {
    login: string;
    avatar_url: string;
  };
  labels: GitHubLabel[];
  milestone?: {
    title: string;
    due_on: string;
  };
  created_at: string;
  updated_at: string;
  closed_at?: string;
  html_url: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  source: 'test-failure' | 'user-report' | 'automated-scan';
  linkedTests?: string[];
}

export interface GitHubLabel {
  id: number;
  name: string;
  color: string;
  description: string;
}

export interface Screenshot {
  id: string;
  testId: string;
  type: 'baseline' | 'actual' | 'diff';
  url: string;
  timestamp: string;
  metadata: {
    browser: string;
    device: string;
    viewport: {
      width: number;
      height: number;
    };
    pixelRatio: number;
  };
  comparison?: {
    baselineId: string;
    diffPercentage: number;
    mismatchedPixels: number;
    totalPixels: number;
    threshold: number;
  };
}

export interface LogEntry {
  timestamp: string;
  level: 'error' | 'warn' | 'info' | 'debug';
  message: string;
  source: string;
  category?: string;
  context?: Record<string, any>;
}

export interface PerformanceEntry {
  name: string;
  entryType: string;
  startTime: number;
  duration: number;
  initiatorType?: string;
  transferSize?: number;
  encodedBodySize?: number;
  decodedBodySize?: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
  performance: {
    testsRun: number;
    passRate: number;
    avgDuration: number;
    specialties: string[];
  };
}

export interface NotificationItem {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  action?: {
    label: string;
    url: string;
  };
}

// Event types for real-time updates
export interface RealtimeEvent {
  type: 'test-started' | 'test-completed' | 'test-failed' | 'coverage-updated' | 'issue-created' | 'system-alert';
  payload: any;
  timestamp: string;
  sessionId?: string;
}

// Filter and sorting options
export interface FilterOptions {
  status?: ('passed' | 'failed' | 'pending' | 'skipped')[];
  browser?: string[];
  device?: string[];
  suite?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  priority?: ('low' | 'medium' | 'high' | 'critical')[];
}

export interface SortOptions {
  field: string;
  direction: 'asc' | 'desc';
}