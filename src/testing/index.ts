/**
 * HeartConnect Bug Tracking and Reporting System
 * Main entry point and orchestration for the comprehensive testing infrastructure
 */

// Core Components
export { BugTracker, BugReport, globalBugTracker } from './BugTracker';
export { BugReporter, TestExecutionContext, globalBugReporter } from './BugReporter';
export { TestManagementIntegration, TestSuiteResult, globalTestManagement } from './TestManagementIntegration';
export { DeveloperCommunicationSystem, globalDeveloperCommunication } from './DeveloperCommunicationSystem';
export { RealtimeDashboard, DashboardMetrics, globalRealtimeDashboard } from './RealtimeDashboard';
export { ConsoleLogAnalyzer, LogEntry, LogAnalysis, globalConsoleLogAnalyzer } from './ConsoleLogAnalyzer';
export { TestExecutionReportGenerator, TestExecutionReport, globalTestReportGenerator } from './TestExecutionReportGenerator';
export { ExecutiveSummarySystem, ExecutiveMetrics, ExecutiveSummary, globalExecutiveSummary } from './ExecutiveSummarySystem';
export { BugTrackingSystemIntegration, SystemHealth, globalBugTrackingSystem } from './BugTrackingSystemIntegration';

// Type Exports
export type {
  BugClassificationResult,
  TestFailurePattern,
  BugReportConfig,
  EvidenceCapture,
  TestResult,
  TestExecutionPlan,
  DeveloperNotification,
  DeveloperTicket,
  FixVerificationRequest,
  DashboardAlert,
  DashboardConfig,
  LogPattern,
  ComponentHealth,
  IntegrationTest,
  ValidationResult,
  KPITarget,
  BusinessImpactEvent
} from './BugTracker';

/**
 * Initialize the complete bug tracking system
 * This is the main entry point for setting up the entire testing infrastructure
 */
export async function initializeBugTrackingSystem(): Promise<{
  success: boolean;
  message: string;
  components: string[];
  validation?: any;
}> {
  try {
    console.log('🚀 Initializing HeartConnect Bug Tracking System...');
    
    // Initialize the integrated system
    await globalBugTrackingSystem.initialize();
    
    const status = globalBugTrackingSystem.getSystemStatus();
    
    return {
      success: true,
      message: 'Bug tracking system initialized successfully',
      components: status.components,
      validation: status.latestValidation
    };
    
  } catch (error) {
    console.error('❌ Failed to initialize bug tracking system:', error);
    
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown initialization error',
      components: []
    };
  }
}

/**
 * Get comprehensive system status
 */
export function getBugTrackingSystemStatus() {
  return {
    system: globalBugTrackingSystem.getSystemStatus(),
    bugTracker: globalBugTracker.getStatistics(),
    testManagement: globalTestManagement.getStatistics(),
    communication: globalDeveloperCommunication.getStatistics(),
    dashboard: globalRealtimeDashboard.getStatus(),
    logAnalyzer: globalConsoleLogAnalyzer.getStatistics(),
    executiveSummary: globalExecutiveSummary.getExecutiveDashboardData()
  };
}

/**
 * Run system validation
 */
export async function validateBugTrackingSystem() {
  return await globalBugTrackingSystem.runFullValidation();
}

/**
 * Generate comprehensive test report
 */
export async function generateComprehensiveTestReport(
  title: string = 'HeartConnect Test Execution Report',
  periodDays: number = 7
) {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - periodDays);

  return await globalTestReportGenerator.generateReport(
    title,
    {
      start: startDate,
      end: endDate,
      description: `${periodDays}-day test execution report`
    }
  );
}

/**
 * Generate executive summary
 */
export async function generateExecutiveReport(
  title: string = 'HeartConnect Executive Quality Summary',
  periodDays: number = 30
) {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - periodDays);

  return await globalExecutiveSummary.generateExecutiveSummary(
    title,
    {
      start: startDate,
      end: endDate,
      description: `${periodDays}-day executive quality summary`
    }
  );
}

/**
 * Create test plan and execute
 */
export async function createAndExecuteTestPlan(
  name: string,
  suites: string[],
  configuration?: any
) {
  const planId = `plan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const testPlan = {
    planId,
    name,
    description: `Generated test plan: ${name}`,
    suites,
    configuration: {
      parallel: true,
      maxWorkers: 4,
      timeout: 30000,
      retries: 1,
      environment: 'test',
      ...configuration
    },
    notifications: {
      onSuccess: true,
      onFailure: true,
      recipients: ['dev-team'],
      channels: ['email', 'slack'] as ('email' | 'slack' | 'teams')[]
    }
  };

  globalTestManagement.createTestPlan(testPlan);
  
  return await globalTestManagement.executeTestPlan(planId);
}

/**
 * Shutdown system gracefully
 */
export async function shutdownBugTrackingSystem(): Promise<void> {
  await globalBugTrackingSystem.shutdown();
}

// Quick access functions for common operations

/**
 * Create a bug from test failure (simplified interface)
 */
export async function createBugFromTest(
  testName: string,
  testFile: string,
  errorMessage: string,
  stackTrace?: string
) {
  return await globalBugTracker.createBugFromTestFailure({
    testName,
    testFile,
    failureMessage: errorMessage,
    stackTrace,
    duration: 0,
    environment: { source: 'manual' }
  });
}

/**
 * Send developer notification (simplified interface)
 */
export async function notifyDeveloper(
  recipient: string,
  title: string,
  message: string,
  priority: 'low' | 'medium' | 'high' | 'critical' = 'medium'
) {
  return await globalDeveloperCommunication.sendNotification({
    type: 'bug_assigned',
    title,
    message,
    priority,
    recipient,
    data: {},
    channels: ['email', 'slack']
  });
}

/**
 * Add console log for analysis
 */
export function logError(message: string, context?: any) {
  return globalConsoleLogAnalyzer.addLogEntry({
    level: 'error',
    message,
    source: 'application',
    context: context || {},
    metadata: {
      category: 'error',
      component: 'application'
    }
  });
}

/**
 * Get dashboard metrics
 */
export async function getDashboardMetrics() {
  return await globalRealtimeDashboard.collectMetrics();
}

/**
 * Get recent bug reports
 */
export function getRecentBugs(hours: number = 24) {
  const cutoff = new Date();
  cutoff.setHours(cutoff.getHours() - hours);
  
  return globalBugTracker.getBugs({
    dateRange: { start: cutoff, end: new Date() }
  });
}

/**
 * Export system data for backup or analysis
 */
export function exportSystemData() {
  return {
    bugs: globalBugTracker.exportBugs('json'),
    logs: globalConsoleLogAnalyzer.exportLogs('json'),
    reports: globalTestReportGenerator.getReports(),
    summaries: globalExecutiveSummary.getAllSummaries(),
    systemStatus: getBugTrackingSystemStatus(),
    exportedAt: new Date().toISOString()
  };
}

// Default export for main integration class
export default globalBugTrackingSystem;

/**
 * System Information
 */
export const SYSTEM_INFO = {
  name: 'HeartConnect Bug Tracking and Reporting System',
  version: '1.0.0',
  description: 'Comprehensive bug tracking, reporting, and quality management system',
  components: [
    'Bug Tracker',
    'Bug Reporter',
    'Test Management Integration', 
    'Developer Communication System',
    'Real-time Dashboard',
    'Console Log Analyzer',
    'Test Execution Report Generator',
    'Executive Summary System',
    'System Integration & Validation'
  ],
  features: [
    'Automated bug detection and classification',
    'Evidence capture and analysis',
    'Real-time monitoring and alerts',
    'Developer communication and ticketing',
    'Comprehensive test reporting',
    'Executive-level quality metrics',
    'Console log analysis and pattern detection',
    'Integration testing and validation',
    'Performance monitoring and optimization',
    'Security and privacy compliance'
  ],
  author: 'HeartConnect Testing Team',
  license: 'MIT'
};

console.log(`
🚀 ${SYSTEM_INFO.name} v${SYSTEM_INFO.version}
   ${SYSTEM_INFO.description}
   
📦 Components: ${SYSTEM_INFO.components.length}
✨ Features: ${SYSTEM_INFO.features.length}
🏗️ Ready for initialization

Usage:
  import { initializeBugTrackingSystem } from './src/testing';
  await initializeBugTrackingSystem();
`);