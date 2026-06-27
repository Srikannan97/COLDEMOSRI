/**
 * TypeScript type definitions for comprehensive testing strategy
 */

export interface TestCase {
  id: string;
  name: string;
  description: string;
  category: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  type: 'unit' | 'integration' | 'e2e' | 'performance' | 'security' | 'accessibility' | 'automated' | 'manual';
  expectedResult: string;
  testSteps: string[];
  assertions: string[];
  tags?: string[];
  prerequisites?: string[];
  cleanup?: string[];
  estimatedDuration?: number;
  browser?: string[];
  device?: string[];
}

export interface TestCategory {
  name: string;
  description: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  estimatedDuration: string;
  testCases: TestCase[];
  dependencies?: string[];
  parallelExecution?: boolean;
}

export interface TestCoverage {
  totalTests: number;
  automatedTests: number;
  manualTests: number;
  coveragePercentage: number;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  estimatedDuration: string;
  lastUpdated?: string;
}

export interface TestExecutionPlan {
  metadata: {
    strategy: string;
    currentTestCount: number;
    targetTestCount: number;
    coverageGoal: string;
    executionTimeLimit: string;
    parallelExecution: boolean;
    aiAnalysisEnabled: boolean;
  };
  phases: TestCategory[];
  testCategories: { [key: string]: TestCoverage };
  coverageMatrix: { [key: string]: number };
  automationStrategy: AutomationStrategy;
  manualTestingProcedures: ManualTestingProcedures;
}

export interface AutomationStrategy {
  automationTarget: string;
  testFrameworks: {
    unit: string;
    integration: string;
    e2e: string;
    performance: string;
    security: string;
  };
  cicdIntegration: {
    platform: string;
    triggers: string[];
    parallelExecution: boolean;
    failureNotification: boolean;
  };
  reporting: {
    htmlReports: boolean;
    coverageReports: boolean;
    performanceMetrics: boolean;
    trendAnalysis: boolean;
    aiAnalysis: boolean;
  };
}

export interface ManualTestingProcedures {
  usabilityTesting: {
    testUsers: string;
    scenarios: string;
    documentation: string;
    duration: string;
  };
  exploratoryTesting: {
    approach: string;
    areas: string;
    documentation: string;
    duration: string;
  };
  acceptanceTesting: {
    stakeholders: string;
    criteria: string;
    documentation: string;
    duration: string;
  };
}

export interface TestResult {
  testId: string;
  name: string;
  status: 'PASSED' | 'FAILED' | 'SKIPPED' | 'ERROR';
  duration: number;
  errorMessage?: string;
  screenshots?: string[];
  logs?: string[];
  performance?: PerformanceMetrics;
  timestamp: string;
}

export interface PerformanceMetrics {
  responseTime: number;
  memoryUsage: number;
  cpuUsage: number;
  networkRequests: number;
  loadTime: number;
  renderTime?: number;
}

export interface TestSuiteResult {
  suiteName: string;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  duration: number;
  coverage: number;
  testResults: TestResult[];
  timestamp: string;
}

export interface ManualTestCase {
  id: string;
  name: string;
  description: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
  preconditions: string[];
  testSteps: ManualTestStep[];
  expectedResults: string[];
  actualResults?: string[];
  status?: 'NOT_EXECUTED' | 'PASSED' | 'FAILED' | 'BLOCKED';
  testerId?: string;
  executionDate?: string;
  screenshots?: string[];
  notes?: string;
  defects?: string[];
}

export interface ManualTestStep {
  stepNumber: number;
  action: string;
  expectedResult: string;
  actualResult?: string;
  status?: 'PASSED' | 'FAILED' | 'SKIPPED';
  screenshot?: string;
  notes?: string;
}

export interface CrossBrowserTestConfig {
  browsers: BrowserConfig[];
  viewports: ViewportConfig[];
  operatingSystems: string[];
  testUrls: string[];
  excludeTests?: string[];
}

export interface BrowserConfig {
  name: string;
  version: string;
  platform: string;
  userAgent?: string;
  capabilities?: { [key: string]: any };
}

export interface ViewportConfig {
  name: string;
  width: number;
  height: number;
  deviceScaleFactor?: number;
  isMobile?: boolean;
  hasTouch?: boolean;
}

export interface AccessibilityTestResult {
  testId: string;
  url: string;
  violations: AccessibilityViolation[];
  passes: AccessibilityPass[];
  incomplete: AccessibilityIncomplete[];
  inapplicable: AccessibilityInapplicable[];
  summary: {
    violationCount: number;
    passCount: number;
    incompleteCount: number;
    inapplicableCount: number;
  };
  timestamp: string;
}

export interface AccessibilityViolation {
  id: string;
  impact: 'minor' | 'moderate' | 'serious' | 'critical';
  tags: string[];
  description: string;
  help: string;
  helpUrl: string;
  nodes: AccessibilityNode[];
}

export interface AccessibilityPass {
  id: string;
  impact: string | null;
  tags: string[];
  description: string;
  help: string;
  helpUrl: string;
  nodes: AccessibilityNode[];
}

export interface AccessibilityIncomplete {
  id: string;
  impact: string | null;
  tags: string[];
  description: string;
  help: string;
  helpUrl: string;
  nodes: AccessibilityNode[];
}

export interface AccessibilityInapplicable {
  id: string;
  impact: string | null;
  tags: string[];
  description: string;
  help: string;
  helpUrl: string;
}

export interface AccessibilityNode {
  html: string;
  impact: string;
  target: string[];
  xpath: string[];
  ancestry: string[];
  boundingRect: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
}

export interface SecurityTestResult {
  testId: string;
  category: 'authentication' | 'authorization' | 'input_validation' | 'session_management' | 'data_protection' | 'communication' | 'error_handling';
  vulnerability: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  impact: string;
  remediation: string;
  evidence: string[];
  cwe?: string;
  owasp?: string;
  timestamp: string;
}

export interface LoadTestResult {
  testId: string;
  name: string;
  duration: number;
  virtualUsers: number;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  maxResponseTime: number;
  minResponseTime: number;
  throughput: number;
  errorRate: number;
  percentiles: {
    p50: number;
    p90: number;
    p95: number;
    p99: number;
  };
  timestamp: string;
}

export interface TestEnvironment {
  name: string;
  url: string;
  database: string;
  credentials: {
    username: string;
    password: string;
  };
  apiKeys: { [service: string]: string };
  features: string[];
  limitations: string[];
}

export interface TestDataSet {
  name: string;
  description: string;
  category: string;
  data: { [key: string]: any }[];
  schema: { [key: string]: string };
  size: number;
  lastUpdated: string;
}

export interface AITestAnalysis {
  testRunId: string;
  analysisType: 'failure_pattern' | 'performance_regression' | 'coverage_gap' | 'flaky_test';
  insights: string[];
  recommendations: string[];
  confidence: number;
  patterns: { [key: string]: number };
  timestamp: string;
}

export interface TestMetrics {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  flakyTests: number;
  averageDuration: number;
  coveragePercentage: number;
  automationPercentage: number;
  defectDensity: number;
  testEfficiency: number;
  timeToFeedback: number;
}

export interface TestReportConfig {
  includeScreenshots: boolean;
  includeVideos: boolean;
  includeLogs: boolean;
  includePerformanceMetrics: boolean;
  includeAccessibilityResults: boolean;
  includeSecurityFindings: boolean;
  includeCoverageReport: boolean;
  includeAIAnalysis: boolean;
  outputFormat: 'html' | 'json' | 'xml' | 'pdf';
  outputPath: string;
}