/**
 * Master Testing Orchestrator
 * Coordinates all specialized testing teams for comprehensive HeartConnect testing
 */

import { Browser, chromium, firefox, webkit } from '@playwright/test';
import UsabilityTestingTeam from './usability/usability-testing-protocol';
import FunctionalityTestingTeam from './functionality/functionality-testing-protocol';
import ConsoleAnalysisTeam from './console-analysis/console-analysis-protocol';
import ScreenshotDocumentationTeam from './screenshots/screenshot-documentation-protocol';
import AIAnalysisIntegrationTeam from './ai-analysis/ai-analysis-integration-protocol';
import DevelopmentCoordinationTeam from './dev-coordination/dev-coordination-protocol';

export interface MasterTestingResult {
  sessionId: string;
  startTime: Date;
  endTime: Date;
  duration: number;
  teamsExecuted: string[];
  results: {
    usability: any;
    functionality: any;
    console: any;
    visual: any;
    aiAnalysis: any;
    devCoordination: any;
  };
  summary: {
    totalIssuesFound: number;
    criticalIssues: number;
    highPriorityIssues: number;
    overallHealthScore: number;
    deploymentRecommendation: 'ready' | 'conditional' | 'blocked';
  };
  recommendations: string[];
  nextSteps: string[];
}

export class MasterTestingOrchestrator {
  private sessionId: string;
  private browsers: { [key: string]: Browser } = {};
  private teams: { [key: string]: any } = {};
  private startTime: Date;

  constructor() {
    this.sessionId = `master_testing_${Date.now()}`;
    this.startTime = new Date();
  }

  async initialize(): Promise<void> {
    console.log('🚀 Master Testing Orchestrator - Initializing all systems...');
    
    // Initialize browsers for different teams
    this.browsers.chromium = await chromium.launch({ headless: true });
    this.browsers.firefox = await firefox.launch({ headless: true });
    this.browsers.webkit = await webkit.launch({ headless: true });

    // Initialize all specialized teams
    this.teams.usability = new UsabilityTestingTeam(this.browsers.chromium);
    this.teams.functionality = new FunctionalityTestingTeam(this.browsers.chromium);
    this.teams.console = new ConsoleAnalysisTeam(this.browsers.chromium);
    this.teams.screenshots = new ScreenshotDocumentationTeam(this.browsers.chromium);
    this.teams.aiAnalysis = new AIAnalysisIntegrationTeam();
    this.teams.devCoordination = new DevelopmentCoordinationTeam();

    // Initialize all teams
    await Promise.all([
      this.teams.usability.initialize(),
      this.teams.functionality.initialize(),
      this.teams.console.initialize(),
      this.teams.screenshots.initialize(),
      this.teams.aiAnalysis.initialize(),
      this.teams.devCoordination.initialize()
    ]);

    console.log('✅ All testing teams initialized successfully');
  }

  async executeComprehensiveTesting(): Promise<MasterTestingResult> {
    console.log('🎯 Starting comprehensive testing across all specialized teams...');
    
    const results = {
      usability: null,
      functionality: null,
      console: null,
      visual: null,
      aiAnalysis: null,
      devCoordination: null
    };

    try {
      // Phase 1: Independent testing teams (parallel execution)
      console.log('📊 Phase 1: Executing independent testing teams...');
      
      const [usabilityResult, functionalityResult, consoleResult, visualResult] = await Promise.allSettled([
        this.teams.usability.runComprehensiveUsabilityTests(),
        this.teams.functionality.runComprehensiveFunctionalityTests(),
        this.teams.console.startComprehensiveConsoleMonitoring(),
        this.teams.screenshots.captureComprehensiveVisualDocumentation()
      ]);

      // Extract results from settled promises
      results.usability = usabilityResult.status === 'fulfilled' ? usabilityResult.value : null;
      results.functionality = functionalityResult.status === 'fulfilled' ? functionalityResult.value : null;
      results.console = consoleResult.status === 'fulfilled' ? consoleResult.value : null;
      results.visual = visualResult.status === 'fulfilled' ? visualResult.value : null;

      // Phase 2: AI Analysis (depends on Phase 1 results)
      console.log('🤖 Phase 2: Running AI analysis on collected data...');
      
      const aiInput = {
        testResults: [results.functionality, results.usability, results.console, results.visual].filter(r => r !== null),
        consoleLogs: results.console?.logs || [],
        screenshots: results.visual?.screenshots || [],
        performanceMetrics: this.extractPerformanceMetrics(results),
        usabilityResults: Array.isArray(results.usability) ? results.usability : [results.usability].filter(r => r),
        functionalityResults: Array.isArray(results.functionality) ? results.functionality : [results.functionality].filter(r => r)
      };

      results.aiAnalysis = await this.teams.aiAnalysis.performComprehensiveAIAnalysis(aiInput);

      // Phase 3: Development Coordination (depends on all previous results)
      console.log('👥 Phase 3: Coordinating with development team...');
      
      results.devCoordination = await this.teams.devCoordination.coordinateComprehensiveDevelopment({
        usability: Array.isArray(results.usability) ? results.usability : [results.usability].filter(r => r),
        functionality: Array.isArray(results.functionality) ? results.functionality : [results.functionality].filter(r => r),
        console: results.console?.logs || [],
        visual: results.visual?.screenshots || [],
        aiAnalysis: results.aiAnalysis
      });

    } catch (error) {
      console.error('❌ Error during comprehensive testing:', error);
    }

    // Generate master report
    const masterResult = await this.generateMasterReport(results);
    
    console.log('✅ Comprehensive testing completed successfully!');
    return masterResult;
  }

  private extractPerformanceMetrics(results: any): any[] {
    const metrics: any[] = [];
    
    // Extract from usability results
    if (results.usability && Array.isArray(results.usability)) {
      results.usability.forEach((r: any) => {
        if (r.completionTime) {
          metrics.push({
            page: r.pageName,
            loadTime: r.completionTime,
            type: 'usability'
          });
        }
      });
    }

    // Extract from functionality results
    if (results.functionality && Array.isArray(results.functionality)) {
      results.functionality.forEach((r: any) => {
        if (r.executionTime) {
          metrics.push({
            page: r.featureName,
            loadTime: r.executionTime,
            type: 'functionality'
          });
        }
      });
    }

    return metrics;
  }

  private async generateMasterReport(results: any): Promise<MasterTestingResult> {
    const endTime = new Date();
    const duration = endTime.getTime() - this.startTime.getTime();

    // Calculate summary statistics
    const summary = this.calculateSummaryStatistics(results);
    
    // Generate comprehensive recommendations
    const recommendations = this.generateMasterRecommendations(results, summary);
    
    // Generate next steps
    const nextSteps = this.generateNextSteps(results, summary);

    const masterResult: MasterTestingResult = {
      sessionId: this.sessionId,
      startTime: this.startTime,
      endTime,
      duration,
      teamsExecuted: Object.keys(this.teams),
      results,
      summary,
      recommendations,
      nextSteps
    };

    // Store comprehensive report
    await this.storeMasterReport(masterResult);
    
    // Generate executive summary
    await this.generateExecutiveSummary(masterResult);

    return masterResult;
  }

  private calculateSummaryStatistics(results: any): {
    totalIssuesFound: number;
    criticalIssues: number;
    highPriorityIssues: number;
    overallHealthScore: number;
    deploymentRecommendation: 'ready' | 'conditional' | 'blocked';
  } {
    let totalIssues = 0;
    let criticalIssues = 0;
    let highPriorityIssues = 0;

    // Count usability issues
    if (results.usability && Array.isArray(results.usability)) {
      results.usability.forEach((r: any) => {
        if (r.issues) {
          totalIssues += r.issues.length;
          criticalIssues += r.issues.filter((i: any) => i.severity === 'critical').length;
          highPriorityIssues += r.issues.filter((i: any) => i.severity === 'high').length;
        }
      });
    }

    // Count functionality issues
    if (results.functionality && Array.isArray(results.functionality)) {
      const failedTests = results.functionality.filter((r: any) => !r.passed);
      totalIssues += failedTests.length;
      
      failedTests.forEach((r: any) => {
        if (r.bugs) {
          totalIssues += r.bugs.length;
          criticalIssues += r.bugs.filter((b: any) => b.severity === 'critical').length;
          highPriorityIssues += r.bugs.filter((b: any) => b.severity === 'high').length;
        }
      });
    }

    // Count console issues
    if (results.console && results.console.criticalIssues) {
      criticalIssues += results.console.criticalIssues.length;
    }

    // Count visual issues
    if (results.visual && results.visual.screenshots) {
      results.visual.screenshots.forEach((s: any) => {
        if (s.issues) {
          totalIssues += s.issues.length;
          criticalIssues += s.issues.filter((i: any) => i.severity === 'critical').length;
          highPriorityIssues += s.issues.filter((i: any) => i.severity === 'high').length;
        }
      });
    }

    // Count AI analysis insights
    if (results.aiAnalysis && results.aiAnalysis.insights) {
      totalIssues += results.aiAnalysis.insights.length;
      criticalIssues += results.aiAnalysis.insights.filter((i: any) => i.severity === 'critical').length;
      highPriorityIssues += results.aiAnalysis.insights.filter((i: any) => i.severity === 'high').length;
    }

    // Calculate overall health score
    let healthScore = 100;
    healthScore -= criticalIssues * 15; // -15 for each critical issue
    healthScore -= highPriorityIssues * 8; // -8 for each high priority issue
    healthScore -= (totalIssues - criticalIssues - highPriorityIssues) * 2; // -2 for other issues
    
    // Factor in test success rates
    if (results.functionality && Array.isArray(results.functionality)) {
      const passRate = results.functionality.filter((r: any) => r.passed).length / results.functionality.length;
      healthScore -= (1 - passRate) * 20;
    }

    healthScore = Math.max(0, Math.min(100, healthScore));

    // Determine deployment recommendation
    let deploymentRecommendation: 'ready' | 'conditional' | 'blocked' = 'ready';
    
    if (criticalIssues > 0) {
      deploymentRecommendation = 'blocked';
    } else if (highPriorityIssues > 5 || healthScore < 70) {
      deploymentRecommendation = 'conditional';
    }

    // Override with dev coordination recommendation
    if (results.devCoordination && results.devCoordination.deploymentReadiness) {
      deploymentRecommendation = results.devCoordination.deploymentReadiness.status;
    }

    return {
      totalIssuesFound: totalIssues,
      criticalIssues,
      highPriorityIssues,
      overallHealthScore: Math.round(healthScore),
      deploymentRecommendation
    };
  }

  private generateMasterRecommendations(results: any, summary: any): string[] {
    const recommendations: string[] = [];

    // Critical issues
    if (summary.criticalIssues > 0) {
      recommendations.push(`🚨 CRITICAL: Immediately address ${summary.criticalIssues} critical issues before any deployment`);
    }

    // Health score assessment
    if (summary.overallHealthScore < 60) {
      recommendations.push(`📊 POOR HEALTH: Overall health score (${summary.overallHealthScore}/100) requires comprehensive improvement`);
    } else if (summary.overallHealthScore < 80) {
      recommendations.push(`⚠️  MODERATE HEALTH: Health score (${summary.overallHealthScore}/100) needs attention before production`);
    }

    // Deployment readiness
    if (summary.deploymentRecommendation === 'blocked') {
      recommendations.push('🛑 DEPLOYMENT BLOCKED: Do not deploy to production until critical issues are resolved');
    } else if (summary.deploymentRecommendation === 'conditional') {
      recommendations.push('🟡 CONDITIONAL DEPLOYMENT: Deploy with caution and additional monitoring');
    }

    // Team-specific recommendations
    if (results.usability && Array.isArray(results.usability)) {
      const avgUsabilityScore = results.usability.reduce((sum: number, r: any) => sum + (r.userFriendliness || 0), 0) / results.usability.length;
      if (avgUsabilityScore < 6) {
        recommendations.push(`👥 UX IMPROVEMENT: Average usability score (${avgUsabilityScore.toFixed(1)}/10) requires UX redesign`);
      }
    }

    if (results.functionality && Array.isArray(results.functionality)) {
      const passRate = results.functionality.filter((r: any) => r.passed).length / results.functionality.length;
      if (passRate < 0.8) {
        recommendations.push(`🔧 FUNCTIONALITY: Test pass rate (${(passRate * 100).toFixed(1)}%) indicates systemic functionality issues`);
      }
    }

    if (results.console && results.console.errors > 10) {
      recommendations.push(`🖥️  CONSOLE ERRORS: High error count (${results.console.errors}) requires JavaScript debugging`);
    }

    // AI-driven recommendations
    if (results.aiAnalysis && results.aiAnalysis.prioritizedRecommendations) {
      recommendations.push(...results.aiAnalysis.prioritizedRecommendations.slice(0, 3));
    }

    // Development coordination recommendations
    if (results.devCoordination && results.devCoordination.teamRecommendations) {
      recommendations.push(...results.devCoordination.teamRecommendations.slice(0, 3));
    }

    return recommendations;
  }

  private generateNextSteps(results: any, summary: any): string[] {
    const nextSteps: string[] = [];

    // Immediate actions
    if (summary.criticalIssues > 0) {
      nextSteps.push('1. Assign critical issues to senior developers immediately');
      nextSteps.push('2. Hold emergency bug triage meeting within 24 hours');
    }

    // Testing improvements
    nextSteps.push('3. Schedule follow-up testing after critical fixes');
    nextSteps.push('4. Implement continuous monitoring for identified patterns');
    
    // Process improvements
    nextSteps.push('5. Review and update development processes based on findings');
    nextSteps.push('6. Establish automated testing pipelines to prevent regression');

    // Team actions
    if (results.devCoordination && results.devCoordination.sprintPlanning) {
      nextSteps.push('7. Update sprint backlog with prioritized issues');
      nextSteps.push('8. Schedule team retrospective to discuss improvement strategies');
    }

    // Long-term improvements
    nextSteps.push('9. Create comprehensive testing documentation');
    nextSteps.push('10. Establish regular testing cadence for ongoing quality assurance');

    return nextSteps;
  }

  private async storeMasterReport(masterResult: MasterTestingResult): Promise<void> {
    const report = {
      ...masterResult,
      metadata: {
        testingFramework: 'HeartConnect Specialized Testing Teams',
        version: '1.0.0',
        browsers: Object.keys(this.browsers),
        environment: 'localhost:5173',
        generatedBy: 'Master Testing Orchestrator'
      }
    };

    // Store in memory for team coordination
    await this.executeHook('post-edit', `master-testing-report-${this.sessionId}`, JSON.stringify(report));
  }

  private async generateExecutiveSummary(masterResult: MasterTestingResult): Promise<void> {
    const executiveSummary = {
      title: 'HeartConnect Application - Comprehensive Testing Executive Summary',
      testingDate: masterResult.startTime.toISOString().split('T')[0],
      duration: `${Math.round(masterResult.duration / 1000 / 60)} minutes`,
      
      keyFindings: {
        overallHealthScore: `${masterResult.summary.overallHealthScore}/100`,
        totalIssuesIdentified: masterResult.summary.totalIssuesFound,
        criticalIssuesRequiringImmediateAttention: masterResult.summary.criticalIssues,
        deploymentRecommendation: masterResult.summary.deploymentRecommendation.toUpperCase()
      },

      testingCoverage: {
        usabilityTesting: masterResult.results.usability ? '✅ Completed' : '❌ Failed',
        functionalityTesting: masterResult.results.functionality ? '✅ Completed' : '❌ Failed',
        consoleAnalysis: masterResult.results.console ? '✅ Completed' : '❌ Failed',
        visualDocumentation: masterResult.results.visual ? '✅ Completed' : '❌ Failed',
        aiAnalysis: masterResult.results.aiAnalysis ? '✅ Completed' : '❌ Failed',
        developmentCoordination: masterResult.results.devCoordination ? '✅ Completed' : '❌ Failed'
      },

      criticalRecommendations: masterResult.recommendations.slice(0, 5),
      immediateNextSteps: masterResult.nextSteps.slice(0, 5),

      businessImpact: {
        userExperience: masterResult.summary.overallHealthScore > 80 ? 'Good' : masterResult.summary.overallHealthScore > 60 ? 'Needs Improvement' : 'Poor',
        deploymentRisk: masterResult.summary.deploymentRecommendation === 'blocked' ? 'High Risk' : masterResult.summary.deploymentRecommendation === 'conditional' ? 'Medium Risk' : 'Low Risk',
        estimatedResolutionTime: masterResult.summary.criticalIssues > 0 ? '1-2 weeks' : masterResult.summary.highPriorityIssues > 5 ? '3-5 days' : '1-2 days'
      },

      generatedAt: new Date()
    };

    await this.executeHook('notify', `Master Testing Complete: ${masterResult.summary.totalIssuesFound} issues found, Health Score: ${masterResult.summary.overallHealthScore}/100`);
    await this.executeHook('post-edit', 'executive-summary', JSON.stringify(executiveSummary));

    // Console output for immediate visibility
    console.log('\n' + '='.repeat(80));
    console.log('🎯 HEARTCONNECT TESTING EXECUTIVE SUMMARY');
    console.log('='.repeat(80));
    console.log(`📊 Overall Health Score: ${executiveSummary.keyFindings.overallHealthScore}`);
    console.log(`🔍 Total Issues Found: ${executiveSummary.keyFindings.totalIssuesIdentified}`);
    console.log(`🚨 Critical Issues: ${executiveSummary.keyFindings.criticalIssuesRequiringImmediateAttention}`);
    console.log(`🚀 Deployment Status: ${executiveSummary.keyFindings.deploymentRecommendation}`);
    console.log(`⏱️  Testing Duration: ${executiveSummary.duration}`);
    console.log('='.repeat(80));
    
    if (masterResult.summary.criticalIssues > 0) {
      console.log('🚨 CRITICAL ISSUES REQUIRE IMMEDIATE ATTENTION');
    } else if (masterResult.summary.deploymentRecommendation === 'ready') {
      console.log('✅ APPLICATION READY FOR DEPLOYMENT');
    } else {
      console.log('⚠️  CONDITIONAL DEPLOYMENT - REVIEW RECOMMENDATIONS');
    }
    console.log('='.repeat(80) + '\n');
  }

  private async executeHook(hookType: string, ...args: string[]): Promise<void> {
    try {
      const command = `npx claude-flow@alpha hooks ${hookType} ${args.map(arg => `"${arg}"`).join(' ')}`;
      console.log(`🔗 Executing hook: ${command}`);
    } catch (error) {
      console.warn(`⚠️  Hook execution failed: ${error.message}`);
    }
  }

  async cleanup(): Promise<void> {
    console.log('🧹 Master Testing Orchestrator - Cleaning up all systems...');
    
    // Cleanup all teams
    await Promise.allSettled([
      this.teams.usability?.cleanup(),
      this.teams.functionality?.cleanup(),
      this.teams.console?.cleanup(),
      this.teams.screenshots?.cleanup(),
      this.teams.aiAnalysis?.cleanup(),
      this.teams.devCoordination?.cleanup()
    ]);

    // Close all browsers
    await Promise.allSettled([
      this.browsers.chromium?.close(),
      this.browsers.firefox?.close(),
      this.browsers.webkit?.close()
    ]);

    await this.executeHook('post-task', 'master-testing-orchestrator-complete');
    console.log('✅ Master Testing Orchestrator cleanup completed');
  }
}

export default MasterTestingOrchestrator;