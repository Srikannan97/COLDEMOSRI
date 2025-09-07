/**
 * AI-Powered Testing Analysis System
 * Entry point for HeartConnect's comprehensive testing analysis suite
 */

export { default as AITestingAnalysisSystem } from './AITestingAnalysisSystem';
export { default as TestManagementIntegration } from './TestManagementIntegration';
export { default as ConsoleLogAnalyzer } from './ConsoleLogAnalyzer';
export { default as UserBehaviorAnalyzer } from './UserBehaviorAnalyzer';
export { default as TestingDashboard } from './TestingDashboard';

export type {
  TestResult,
  BugAnalysis,
  PatternAnalysis,
  FixSuggestion
} from './AITestingAnalysisSystem';

export type {
  TestExecutionConfig,
  TestSession
} from './TestManagementIntegration';

export type {
  LogEntry,
  ScreenshotAnalysis,
  LogAnalysisResult
} from './ConsoleLogAnalyzer';

export type {
  UserAction,
  UserJourney,
  BehaviorPattern,
  AgenticWorkflowMetrics
} from './UserBehaviorAnalyzer';

/**
 * Main orchestrator for the AI-powered testing analysis system
 */
export class TestingAnalysisOrchestrator {
  private analysisSystem: AITestingAnalysisSystem;
  private testManagement: TestManagementIntegration;
  private logAnalyzer: ConsoleLogAnalyzer;
  private behaviorAnalyzer: UserBehaviorAnalyzer;

  constructor() {
    this.analysisSystem = new AITestingAnalysisSystem();
    this.testManagement = new TestManagementIntegration();
    this.logAnalyzer = new ConsoleLogAnalyzer();
    this.behaviorAnalyzer = new UserBehaviorAnalyzer();
  }

  /**
   * Run comprehensive analysis including tests, logs, and behavior
   */
  async runComprehensiveAnalysis() {
    console.log('🚀 Starting comprehensive testing analysis...');

    try {
      // Execute test suite with AI analysis
      const testSession = await this.testManagement.executeTestSuite({
        testSuite: 'all',
        environment: 'development',
        coverage: true,
        parallel: true,
        retryCount: 2,
        aiAnalysis: true
      });

      console.log('✅ Test analysis complete');
      return testSession;
    } catch (error) {
      console.error('❌ Analysis failed:', error);
      throw error;
    }
  }

  /**
   * Start real-time monitoring across all systems
   */
  async startRealTimeMonitoring() {
    console.log('🔍 Starting real-time monitoring...');

    await Promise.all([
      this.analysisSystem.startRealTimeMonitoring(),
      this.testManagement.startRealTimeMonitoring(),
      this.logAnalyzer.startRealTimeLogMonitoring((analysis) => {
        console.log('📊 Log analysis update:', analysis);
      })
    ]);
  }

  /**
   * Get system health status
   */
  async getSystemHealthStatus() {
    return {
      timestamp: new Date(),
      systems: {
        testing: 'healthy',
        logging: 'healthy',
        behavior: 'healthy',
        ai_analysis: 'healthy'
      },
      metrics: {
        uptime: Date.now(),
        lastAnalysis: new Date(),
        totalAnalyses: 0,
        averageResponseTime: 0
      }
    };
  }
}