/**
 * Comprehensive Test Execution Report Generator
 * Generates detailed, actionable test execution reports with insights and recommendations
 */

import { BugReport, globalBugTracker } from './BugTracker';
import { TestSuiteResult, globalTestManagement } from './TestManagementIntegration';
import { globalDeveloperCommunication } from './DeveloperCommunicationSystem';
import { globalConsoleLogAnalyzer } from './ConsoleLogAnalyzer';
import { globalRealtimeDashboard } from './RealtimeDashboard';
import * as fs from 'fs';
import * as path from 'path';

export interface TestExecutionReport {
  id: string;
  title: string;
  generatedAt: Date;
  reportPeriod: {
    start: Date;
    end: Date;
    description: string;
  };
  executionSummary: {
    totalExecutions: number;
    totalTests: number;
    passedTests: number;
    failedTests: number;
    skippedTests: number;
    flakyTests: number;
    successRate: number;
    averageExecutionTime: number;
    totalExecutionTime: number;
  };
  qualityMetrics: {
    codeCoverage: {
      lines: number;
      functions: number;
      branches: number;
      statements: number;
    };
    testStability: {
      flakyTestRate: number;
      consecutiveFailures: number;
      intermittentFailures: number;
    };
    performanceMetrics: {
      averageTestDuration: number;
      slowestTests: Array<{
        name: string;
        file: string;
        duration: number;
        threshold: number;
      }>;
      performanceRegression: boolean;
    };
  };
  bugAnalysis: {
    totalBugs: number;
    newBugsFromTests: number;
    criticalBugs: number;
    bugsByCategory: Record<string, number>;
    bugResolutionRate: number;
    averageResolutionTime: number;
    topBugPatterns: Array<{
      pattern: string;
      count: number;
      impact: string;
    }>;
  };
  testCategories: {
    unit: TestCategoryMetrics;
    integration: TestCategoryMetrics;
    e2e: TestCategoryMetrics;
    performance: TestCategoryMetrics;
    security: TestCategoryMetrics;
  };
  environmentMetrics: {
    environments: Array<{
      name: string;
      successRate: number;
      issues: string[];
    }>;
    crossEnvironmentConsistency: number;
  };
  trends: {
    successRateTrend: Array<{
      date: Date;
      rate: number;
    }>;
    executionTimeTrend: Array<{
      date: Date;
      time: number;
    }>;
    bugCreationTrend: Array<{
      date: Date;
      count: number;
    }>;
  };
  insights: {
    keyFindings: string[];
    riskAreas: Array<{
      area: string;
      risk: 'low' | 'medium' | 'high' | 'critical';
      description: string;
      impact: string;
    }>;
    improvementAreas: Array<{
      area: string;
      currentState: string;
      recommendedState: string;
      effort: 'low' | 'medium' | 'high';
    }>;
  };
  recommendations: {
    immediate: Array<{
      title: string;
      description: string;
      priority: 'low' | 'medium' | 'high' | 'critical';
      effort: 'low' | 'medium' | 'high';
      impact: 'low' | 'medium' | 'high';
      actionItems: string[];
    }>;
    shortTerm: Array<{
      title: string;
      description: string;
      timeframe: string;
      resources: string[];
    }>;
    longTerm: Array<{
      title: string;
      description: string;
      timeframe: string;
      strategicValue: string;
    }>;
  };
  appendices: {
    detailedTestResults: TestSuiteResult[];
    failureAnalysis: Array<{
      testName: string;
      failureMessage: string;
      frequency: number;
      pattern: string;
      suggestedFix: string;
    }>;
    performanceBaseline: Record<string, number>;
    coverageReport: any;
  };
}

export interface TestCategoryMetrics {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  successRate: number;
  averageDuration: number;
  issues: string[];
  recommendations: string[];
}

export interface ReportConfig {
  includeCoverage: boolean;
  includePerformanceBaseline: boolean;
  includeDetailedFailures: boolean;
  includeVisualCharts: boolean;
  outputFormats: ('html' | 'pdf' | 'json' | 'excel')[];
  customSections: Array<{
    title: string;
    content: string;
    order: number;
  }>;
}

export class TestExecutionReportGenerator {
  private reports: Map<string, TestExecutionReport> = new Map();
  private config: ReportConfig;

  constructor(config?: Partial<ReportConfig>) {
    this.config = {
      includeCoverage: true,
      includePerformanceBaseline: true,
      includeDetailedFailures: true,
      includeVisualCharts: true,
      outputFormats: ['html', 'json'],
      customSections: [],
      ...config
    };
  }

  /**
   * Generate comprehensive test execution report
   */
  async generateReport(
    title: string,
    period: { start: Date; end: Date; description?: string },
    options?: Partial<ReportConfig>
  ): Promise<TestExecutionReport> {
    const reportId = `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const generatedAt = new Date();

    console.log(`📊 Generating comprehensive test execution report: ${title}`);

    try {
      // Collect data from all systems
      const executionSummary = await this.generateExecutionSummary(period);
      const qualityMetrics = await this.generateQualityMetrics(period);
      const bugAnalysis = await this.generateBugAnalysis(period);
      const testCategories = await this.generateTestCategoryMetrics(period);
      const environmentMetrics = await this.generateEnvironmentMetrics(period);
      const trends = await this.generateTrends(period);
      const insights = await this.generateInsights(executionSummary, qualityMetrics, bugAnalysis);
      const recommendations = await this.generateRecommendations(insights, trends);
      const appendices = await this.generateAppendices(period);

      const report: TestExecutionReport = {
        id: reportId,
        title,
        generatedAt,
        reportPeriod: {
          start: period.start,
          end: period.end,
          description: period.description || `Report for ${period.start.toDateString()} to ${period.end.toDateString()}`
        },
        executionSummary,
        qualityMetrics,
        bugAnalysis,
        testCategories,
        environmentMetrics,
        trends,
        insights,
        recommendations,
        appendices
      };

      this.reports.set(reportId, report);

      // Generate output files
      const outputConfig = { ...this.config, ...options };
      await this.generateOutputFiles(report, outputConfig);

      console.log(`✅ Test execution report generated: ${reportId}`);
      return report;

    } catch (error) {
      console.error('Error generating test execution report:', error);
      throw error;
    }
  }

  /**
   * Generate execution summary
   */
  private async generateExecutionSummary(period: { start: Date; end: Date }) {
    const testStats = globalTestManagement.getStatistics();
    const executionHistory = globalTestManagement.getExecutionHistory();
    
    // Filter executions within the period
    const periodExecutions = executionHistory.filter(exec =>
      exec.startTime >= period.start && exec.startTime <= period.end
    );

    const totalTests = periodExecutions.reduce((sum, exec) => sum + exec.result.totalTests, 0);
    const passedTests = periodExecutions.reduce((sum, exec) => sum + exec.result.passedTests, 0);
    const failedTests = periodExecutions.reduce((sum, exec) => sum + exec.result.failedTests, 0);
    const skippedTests = periodExecutions.reduce((sum, exec) => sum + exec.result.skippedTests, 0);

    // Calculate flaky tests (tests that sometimes pass, sometimes fail)
    const flakyTests = this.calculateFlakyTests(periodExecutions);

    const successRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;
    const totalExecutionTime = periodExecutions.reduce((sum, exec) => sum + exec.result.duration, 0);
    const averageExecutionTime = periodExecutions.length > 0 ? totalExecutionTime / periodExecutions.length : 0;

    return {
      totalExecutions: periodExecutions.length,
      totalTests,
      passedTests,
      failedTests,
      skippedTests,
      flakyTests,
      successRate,
      averageExecutionTime,
      totalExecutionTime
    };
  }

  /**
   * Generate quality metrics
   */
  private async generateQualityMetrics(period: { start: Date; end: Date }) {
    // Mock coverage data - in real implementation, this would come from coverage reports
    const codeCoverage = {
      lines: 85.2,
      functions: 78.4,
      branches: 72.1,
      statements: 84.8
    };

    // Calculate test stability metrics
    const executionHistory = globalTestManagement.getExecutionHistory();
    const periodExecutions = executionHistory.filter(exec =>
      exec.startTime >= period.start && exec.startTime <= period.end
    );

    const allTests = periodExecutions.flatMap(exec => exec.result.testResults);
    const testStability = this.calculateTestStability(allTests);
    const performanceMetrics = this.calculatePerformanceMetrics(allTests);

    return {
      codeCoverage,
      testStability,
      performanceMetrics
    };
  }

  /**
   * Generate bug analysis
   */
  private async generateBugAnalysis(period: { start: Date; end: Date }) {
    const allBugs = globalBugTracker.getBugs({
      dateRange: { start: period.start, end: period.end }
    });

    const testBugs = allBugs.filter(bug => bug.reporter === 'automated-test-system');
    const criticalBugs = allBugs.filter(bug => bug.severity === 'Critical');
    const resolvedBugs = allBugs.filter(bug => bug.status === 'Closed');

    // Group bugs by category
    const bugsByCategory = allBugs.reduce((acc, bug) => {
      acc[bug.category] = (acc[bug.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Calculate resolution metrics
    const bugResolutionRate = allBugs.length > 0 ? (resolvedBugs.length / allBugs.length) * 100 : 0;
    const averageResolutionTime = this.calculateAverageResolutionTime(resolvedBugs);

    // Get top bug patterns
    const failurePatterns = globalBugTracker.getFailurePatterns();
    const topBugPatterns = failurePatterns.slice(0, 10).map(pattern => ({
      pattern: pattern.pattern,
      count: pattern.count,
      impact: pattern.commonCause || 'Unknown impact'
    }));

    return {
      totalBugs: allBugs.length,
      newBugsFromTests: testBugs.length,
      criticalBugs: criticalBugs.length,
      bugsByCategory,
      bugResolutionRate,
      averageResolutionTime,
      topBugPatterns
    };
  }

  /**
   * Generate test category metrics
   */
  private async generateTestCategoryMetrics(period: { start: Date; end: Date }) {
    const executionHistory = globalTestManagement.getExecutionHistory();
    const periodExecutions = executionHistory.filter(exec =>
      exec.startTime >= period.start && exec.startTime <= period.end
    );

    const allTests = periodExecutions.flatMap(exec => exec.result.testResults);

    // Categorize tests based on file paths and tags
    const categories = {
      unit: this.categorizeTests(allTests, 'unit'),
      integration: this.categorizeTests(allTests, 'integration'),
      e2e: this.categorizeTests(allTests, 'e2e'),
      performance: this.categorizeTests(allTests, 'performance'),
      security: this.categorizeTests(allTests, 'security')
    };

    return categories;
  }

  /**
   * Generate environment metrics
   */
  private async generateEnvironmentMetrics(period: { start: Date; end: Date }) {
    // Mock environment data - in real implementation, this would track different environments
    const environments = [
      {
        name: 'Development',
        successRate: 87.5,
        issues: ['Flaky database connections', 'Mock data inconsistencies']
      },
      {
        name: 'Staging',
        successRate: 92.1,
        issues: ['Occasional timeout issues']
      },
      {
        name: 'Production-like',
        successRate: 94.8,
        issues: []
      }
    ];

    const crossEnvironmentConsistency = this.calculateConsistency(environments);

    return {
      environments,
      crossEnvironmentConsistency
    };
  }

  /**
   * Generate trends analysis
   */
  private async generateTrends(period: { start: Date; end: Date }) {
    const executionHistory = globalTestManagement.getExecutionHistory();
    const periodExecutions = executionHistory.filter(exec =>
      exec.startTime >= period.start && exec.startTime <= period.end
    );

    // Group by day for trend analysis
    const dailyStats = this.groupExecutionsByDay(periodExecutions);

    const successRateTrend = dailyStats.map(day => ({
      date: day.date,
      rate: day.successRate
    }));

    const executionTimeTrend = dailyStats.map(day => ({
      date: day.date,
      time: day.averageDuration
    }));

    // Get bug creation trend
    const bugs = globalBugTracker.getBugs({
      dateRange: { start: period.start, end: period.end }
    });

    const bugCreationTrend = this.groupBugsByDay(bugs);

    return {
      successRateTrend,
      executionTimeTrend,
      bugCreationTrend
    };
  }

  /**
   * Generate insights from collected data
   */
  private async generateInsights(
    executionSummary: any,
    qualityMetrics: any,
    bugAnalysis: any
  ) {
    const keyFindings: string[] = [];
    const riskAreas: Array<{
      area: string;
      risk: 'low' | 'medium' | 'high' | 'critical';
      description: string;
      impact: string;
    }> = [];
    const improvementAreas: Array<{
      area: string;
      currentState: string;
      recommendedState: string;
      effort: 'low' | 'medium' | 'high';
    }> = [];

    // Analyze success rate
    if (executionSummary.successRate < 80) {
      keyFindings.push(`Test success rate (${executionSummary.successRate.toFixed(1)}%) is below acceptable threshold`);
      riskAreas.push({
        area: 'Test Reliability',
        risk: executionSummary.successRate < 60 ? 'critical' : 'high',
        description: 'Low test success rate indicates systemic issues',
        impact: 'Reduced confidence in releases, increased debugging time'
      });
    }

    // Analyze flaky tests
    if (executionSummary.flakyTests > 0) {
      keyFindings.push(`${executionSummary.flakyTests} flaky tests detected affecting reliability`);
      riskAreas.push({
        area: 'Test Stability',
        risk: executionSummary.flakyTests > 10 ? 'high' : 'medium',
        description: 'Flaky tests reduce confidence and waste developer time',
        impact: 'False positives/negatives, reduced productivity'
      });
    }

    // Analyze coverage
    if (qualityMetrics.codeCoverage.lines < 80) {
      keyFindings.push(`Code coverage (${qualityMetrics.codeCoverage.lines}%) is below recommended 80%`);
      improvementAreas.push({
        area: 'Test Coverage',
        currentState: `${qualityMetrics.codeCoverage.lines}% line coverage`,
        recommendedState: '80%+ line coverage',
        effort: 'medium'
      });
    }

    // Analyze bugs
    if (bugAnalysis.criticalBugs > 0) {
      keyFindings.push(`${bugAnalysis.criticalBugs} critical bugs require immediate attention`);
      riskAreas.push({
        area: 'Critical Issues',
        risk: 'critical',
        description: 'Critical bugs in production can cause system failures',
        impact: 'System downtime, data loss, security vulnerabilities'
      });
    }

    // Analyze performance
    if (qualityMetrics.performanceMetrics.performanceRegression) {
      keyFindings.push('Performance regression detected in test execution times');
      riskAreas.push({
        area: 'Performance',
        risk: 'medium',
        description: 'Test execution times are increasing',
        impact: 'Slower feedback cycles, reduced developer productivity'
      });
    }

    return {
      keyFindings,
      riskAreas,
      improvementAreas
    };
  }

  /**
   * Generate recommendations
   */
  private async generateRecommendations(insights: any, trends: any) {
    const immediate: Array<{
      title: string;
      description: string;
      priority: 'low' | 'medium' | 'high' | 'critical';
      effort: 'low' | 'medium' | 'high';
      impact: 'low' | 'medium' | 'high';
      actionItems: string[];
    }> = [];

    const shortTerm: Array<{
      title: string;
      description: string;
      timeframe: string;
      resources: string[];
    }> = [];

    const longTerm: Array<{
      title: string;
      description: string;
      timeframe: string;
      strategicValue: string;
    }> = [];

    // Generate immediate recommendations based on critical risks
    insights.riskAreas.forEach((risk: any) => {
      if (risk.risk === 'critical') {
        immediate.push({
          title: `Address ${risk.area} Issues`,
          description: risk.description,
          priority: 'critical',
          effort: 'high',
          impact: 'high',
          actionItems: this.generateActionItems(risk.area)
        });
      }
    });

    // Generate improvement-based recommendations
    insights.improvementAreas.forEach((area: any) => {
      if (area.effort === 'low') {
        immediate.push({
          title: `Improve ${area.area}`,
          description: `Move from ${area.currentState} to ${area.recommendedState}`,
          priority: 'medium',
          effort: 'low',
          impact: 'medium',
          actionItems: this.generateActionItems(area.area)
        });
      } else {
        shortTerm.push({
          title: `Enhance ${area.area}`,
          description: `Systematic improvement from ${area.currentState} to ${area.recommendedState}`,
          timeframe: '1-3 months',
          resources: ['Development team', 'QA team']
        });
      }
    });

    // Generate long-term strategic recommendations
    longTerm.push({
      title: 'Implement Advanced Testing Strategies',
      description: 'Move towards predictive testing and AI-driven quality assurance',
      timeframe: '6-12 months',
      strategicValue: 'Significant reduction in defect escape rate and faster delivery cycles'
    });

    return {
      immediate,
      shortTerm,
      longTerm
    };
  }

  /**
   * Generate appendices
   */
  private async generateAppendices(period: { start: Date; end: Date }) {
    const executionHistory = globalTestManagement.getExecutionHistory();
    const detailedTestResults = executionHistory
      .filter(exec => exec.startTime >= period.start && exec.startTime <= period.end)
      .map(exec => exec.result);

    const failureAnalysis = this.generateFailureAnalysis(detailedTestResults);
    const performanceBaseline = this.generatePerformanceBaseline(detailedTestResults);
    const coverageReport = this.generateCoverageReport();

    return {
      detailedTestResults,
      failureAnalysis,
      performanceBaseline,
      coverageReport
    };
  }

  /**
   * Generate output files in different formats
   */
  private async generateOutputFiles(report: TestExecutionReport, config: ReportConfig): Promise<void> {
    const outputDir = './test-reports';
    await this.ensureDirectoryExists(outputDir);

    const baseFilename = `${report.id}_${report.title.replace(/\s+/g, '_').toLowerCase()}`;

    // Generate JSON report
    if (config.outputFormats.includes('json')) {
      const jsonPath = path.join(outputDir, `${baseFilename}.json`);
      fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2));
      console.log(`📄 JSON report generated: ${jsonPath}`);
    }

    // Generate HTML report
    if (config.outputFormats.includes('html')) {
      const htmlPath = path.join(outputDir, `${baseFilename}.html`);
      const htmlContent = this.generateHTMLReport(report, config);
      fs.writeFileSync(htmlPath, htmlContent);
      console.log(`📄 HTML report generated: ${htmlPath}`);
    }

    // Generate PDF report (placeholder)
    if (config.outputFormats.includes('pdf')) {
      console.log('📄 PDF report generation would be implemented with a PDF library');
    }

    // Generate Excel report (placeholder)
    if (config.outputFormats.includes('excel')) {
      console.log('📄 Excel report generation would be implemented with an Excel library');
    }
  }

  /**
   * Generate HTML report content
   */
  private generateHTMLReport(report: TestExecutionReport, config: ReportConfig): string {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${report.title} - Test Execution Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6; 
            color: #333; 
            background: #f5f7fa;
        }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .header { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white; 
            padding: 30px; 
            border-radius: 10px; 
            margin-bottom: 30px;
            text-align: center;
        }
        .header h1 { font-size: 2.5em; margin-bottom: 10px; }
        .header .meta { opacity: 0.9; font-size: 1.1em; }
        
        .executive-summary { 
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            margin-bottom: 30px;
        }
        
        .metrics-grid { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); 
            gap: 20px; 
            margin: 30px 0;
        }
        
        .metric-card { 
            background: white; 
            padding: 25px; 
            border-radius: 10px; 
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            text-align: center;
        }
        
        .metric-card .number { 
            font-size: 2.5em; 
            font-weight: bold; 
            margin-bottom: 10px;
        }
        
        .metric-card .label { 
            color: #666; 
            font-size: 0.9em;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        
        .success { color: #28a745; }
        .warning { color: #ffc107; }
        .danger { color: #dc3545; }
        .info { color: #17a2b8; }
        
        .section { 
            background: white; 
            margin-bottom: 30px; 
            border-radius: 10px; 
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        
        .section-header { 
            background: #f8f9fa; 
            padding: 20px; 
            border-bottom: 1px solid #dee2e6;
            font-size: 1.3em; 
            font-weight: bold;
        }
        
        .section-content { padding: 25px; }
        
        .recommendations { 
            display: grid; 
            gap: 20px;
        }
        
        .recommendation { 
            border-left: 4px solid #007bff; 
            padding: 20px; 
            background: #f8f9fa;
            border-radius: 0 5px 5px 0;
        }
        
        .recommendation.critical { border-left-color: #dc3545; }
        .recommendation.high { border-left-color: #fd7e14; }
        .recommendation.medium { border-left-color: #ffc107; }
        .recommendation.low { border-left-color: #28a745; }
        
        .recommendation h4 { margin-bottom: 10px; }
        .recommendation .priority { 
            display: inline-block;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 0.8em;
            font-weight: bold;
            text-transform: uppercase;
            margin-bottom: 10px;
        }
        
        .priority.critical { background: #dc3545; color: white; }
        .priority.high { background: #fd7e14; color: white; }
        .priority.medium { background: #ffc107; color: black; }
        .priority.low { background: #28a745; color: white; }
        
        .chart-placeholder { 
            height: 300px; 
            background: #f8f9fa; 
            border: 2px dashed #dee2e6;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #6c757d;
            font-style: italic;
            border-radius: 5px;
        }
        
        .risk-areas { display: grid; gap: 15px; }
        .risk-area { 
            padding: 15px; 
            border-radius: 5px;
            border-left: 4px solid;
        }
        .risk-area.critical { border-left-color: #dc3545; background: #f8d7da; }
        .risk-area.high { border-left-color: #fd7e14; background: #fff3cd; }
        .risk-area.medium { border-left-color: #ffc107; background: #fff3cd; }
        .risk-area.low { border-left-color: #28a745; background: #d4edda; }
        
        .trends-container { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; }
        
        @media (max-width: 768px) {
            .metrics-grid { grid-template-columns: 1fr; }
            .trends-container { grid-template-columns: 1fr; }
        }
        
        .bug-patterns { 
            display: grid; 
            gap: 10px;
        }
        
        .bug-pattern { 
            display: flex; 
            justify-content: space-between; 
            padding: 10px 15px; 
            background: #f8f9fa; 
            border-radius: 5px;
        }
        
        .test-categories { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
            gap: 20px;
        }
        
        .category-card { 
            text-align: center; 
            padding: 20px; 
            border-radius: 8px;
            background: linear-gradient(45deg, #f8f9fa, #e9ecef);
        }
        
        .category-card h4 { margin-bottom: 15px; color: #495057; }
        .category-success-rate { 
            font-size: 2em; 
            font-weight: bold; 
            margin-bottom: 10px;
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <h1>📊 ${report.title}</h1>
            <div class="meta">
                Generated on ${report.generatedAt.toLocaleString()}<br>
                ${report.reportPeriod.description}
            </div>
        </div>

        <!-- Executive Summary -->
        <div class="executive-summary">
            <h2>📋 Executive Summary</h2>
            <div class="metrics-grid">
                <div class="metric-card">
                    <div class="number ${report.executionSummary.successRate >= 90 ? 'success' : report.executionSummary.successRate >= 70 ? 'warning' : 'danger'}">
                        ${report.executionSummary.successRate.toFixed(1)}%
                    </div>
                    <div class="label">Success Rate</div>
                </div>
                <div class="metric-card">
                    <div class="number info">${report.executionSummary.totalTests}</div>
                    <div class="label">Total Tests</div>
                </div>
                <div class="metric-card">
                    <div class="number ${report.bugAnalysis.criticalBugs > 0 ? 'danger' : 'success'}">
                        ${report.bugAnalysis.criticalBugs}
                    </div>
                    <div class="label">Critical Bugs</div>
                </div>
                <div class="metric-card">
                    <div class="number info">${(report.executionSummary.averageExecutionTime / 1000).toFixed(1)}s</div>
                    <div class="label">Avg Execution Time</div>
                </div>
            </div>
        </div>

        <!-- Key Findings -->
        <div class="section">
            <div class="section-header">🔍 Key Findings</div>
            <div class="section-content">
                ${report.insights.keyFindings.length > 0 ? 
                    '<ul>' + report.insights.keyFindings.map(finding => `<li>${finding}</li>`).join('') + '</ul>' : 
                    '<p>No significant issues found in this reporting period.</p>'
                }
            </div>
        </div>

        <!-- Risk Areas -->
        <div class="section">
            <div class="section-header">⚠️ Risk Areas</div>
            <div class="section-content">
                <div class="risk-areas">
                    ${report.insights.riskAreas.map(risk => `
                        <div class="risk-area ${risk.risk}">
                            <h4>${risk.area} (${risk.risk.toUpperCase()} Risk)</h4>
                            <p><strong>Description:</strong> ${risk.description}</p>
                            <p><strong>Impact:</strong> ${risk.impact}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <!-- Test Categories Performance -->
        <div class="section">
            <div class="section-header">📊 Test Categories Performance</div>
            <div class="section-content">
                <div class="test-categories">
                    ${Object.entries(report.testCategories).map(([category, metrics]: [string, any]) => `
                        <div class="category-card">
                            <h4>${category.charAt(0).toUpperCase() + category.slice(1)} Tests</h4>
                            <div class="category-success-rate ${metrics.successRate >= 90 ? 'success' : metrics.successRate >= 70 ? 'warning' : 'danger'}">
                                ${metrics.successRate.toFixed(1)}%
                            </div>
                            <p>${metrics.passedTests}/${metrics.totalTests} tests passed</p>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <!-- Bug Analysis -->
        <div class="section">
            <div class="section-header">🐛 Bug Analysis</div>
            <div class="section-content">
                <div class="metrics-grid">
                    <div class="metric-card">
                        <div class="number info">${report.bugAnalysis.totalBugs}</div>
                        <div class="label">Total Bugs</div>
                    </div>
                    <div class="metric-card">
                        <div class="number warning">${report.bugAnalysis.newBugsFromTests}</div>
                        <div class="label">From Test Failures</div>
                    </div>
                    <div class="metric-card">
                        <div class="number ${report.bugAnalysis.bugResolutionRate >= 80 ? 'success' : 'warning'}">
                            ${report.bugAnalysis.bugResolutionRate.toFixed(1)}%
                        </div>
                        <div class="label">Resolution Rate</div>
                    </div>
                    <div class="metric-card">
                        <div class="number info">${report.bugAnalysis.averageResolutionTime.toFixed(1)}h</div>
                        <div class="label">Avg Resolution Time</div>
                    </div>
                </div>
                
                <h4>Top Bug Patterns</h4>
                <div class="bug-patterns">
                    ${report.bugAnalysis.topBugPatterns.slice(0, 5).map((pattern: any) => `
                        <div class="bug-pattern">
                            <span>${pattern.pattern}</span>
                            <span><strong>${pattern.count}</strong> occurrences</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <!-- Recommendations -->
        <div class="section">
            <div class="section-header">💡 Immediate Recommendations</div>
            <div class="section-content">
                <div class="recommendations">
                    ${report.recommendations.immediate.map((rec: any) => `
                        <div class="recommendation ${rec.priority}">
                            <div class="priority ${rec.priority}">${rec.priority}</div>
                            <h4>${rec.title}</h4>
                            <p>${rec.description}</p>
                            <p><strong>Effort:</strong> ${rec.effort} | <strong>Impact:</strong> ${rec.impact}</p>
                            <ul>
                                ${rec.actionItems.map((item: string) => `<li>${item}</li>`).join('')}
                            </ul>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <!-- Quality Metrics -->
        <div class="section">
            <div class="section-header">📈 Quality Metrics</div>
            <div class="section-content">
                <h4>Code Coverage</h4>
                <div class="metrics-grid">
                    <div class="metric-card">
                        <div class="number ${report.qualityMetrics.codeCoverage.lines >= 80 ? 'success' : 'warning'}">
                            ${report.qualityMetrics.codeCoverage.lines.toFixed(1)}%
                        </div>
                        <div class="label">Line Coverage</div>
                    </div>
                    <div class="metric-card">
                        <div class="number ${report.qualityMetrics.codeCoverage.functions >= 80 ? 'success' : 'warning'}">
                            ${report.qualityMetrics.codeCoverage.functions.toFixed(1)}%
                        </div>
                        <div class="label">Function Coverage</div>
                    </div>
                    <div class="metric-card">
                        <div class="number ${report.qualityMetrics.codeStability.flakyTestRate < 5 ? 'success' : 'warning'}">
                            ${report.qualityMetrics.testStability.flakyTestRate.toFixed(1)}%
                        </div>
                        <div class="label">Flaky Test Rate</div>
                    </div>
                </div>

                <h4>Performance Metrics</h4>
                ${report.qualityMetrics.performanceMetrics.slowestTests.length > 0 ? `
                    <p>Slowest Tests:</p>
                    <ul>
                        ${report.qualityMetrics.performanceMetrics.slowestTests.slice(0, 5).map((test: any) => `
                            <li>${test.name} - ${test.duration}ms (threshold: ${test.threshold}ms)</li>
                        `).join('')}
                    </ul>
                ` : '<p>No performance issues detected.</p>'}
            </div>
        </div>

        <!-- Trends -->
        <div class="section">
            <div class="section-header">📊 Trends</div>
            <div class="section-content">
                <div class="trends-container">
                    <div>
                        <h4>Success Rate Trend</h4>
                        <div class="chart-placeholder">Success rate trend chart would be displayed here</div>
                    </div>
                    <div>
                        <h4>Bug Creation Trend</h4>
                        <div class="chart-placeholder">Bug creation trend chart would be displayed here</div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Footer -->
        <div style="text-align: center; color: #6c757d; margin-top: 30px; padding: 20px;">
            <p>Generated by HeartConnect Test Execution Report Generator</p>
            <p>Report ID: ${report.id}</p>
        </div>
    </div>
</body>
</html>
    `;
  }

  // Utility methods for calculations

  private calculateFlakyTests(executions: any[]): number {
    // Mock implementation - would analyze test result patterns
    return Math.floor(Math.random() * 5);
  }

  private calculateTestStability(tests: any[]) {
    // Mock implementation
    return {
      flakyTestRate: Math.random() * 10,
      consecutiveFailures: Math.floor(Math.random() * 3),
      intermittentFailures: Math.floor(Math.random() * 5)
    };
  }

  private calculatePerformanceMetrics(tests: any[]) {
    const slowTests = tests
      .filter(test => test.duration > 5000)
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 10)
      .map(test => ({
        name: test.testName,
        file: test.testFile,
        duration: test.duration,
        threshold: 5000
      }));

    return {
      averageTestDuration: tests.length > 0 ? tests.reduce((sum, t) => sum + (t.duration || 0), 0) / tests.length : 0,
      slowestTests: slowTests,
      performanceRegression: slowTests.length > 5
    };
  }

  private calculateAverageResolutionTime(bugs: BugReport[]): number {
    const resolvedBugs = bugs.filter(bug => bug.metadata.resolvedAt);
    if (resolvedBugs.length === 0) return 0;

    const totalTime = resolvedBugs.reduce((sum, bug) => {
      const created = bug.metadata.createdAt.getTime();
      const resolved = bug.metadata.resolvedAt!.getTime();
      return sum + (resolved - created);
    }, 0);

    return totalTime / resolvedBugs.length / (1000 * 60 * 60); // Convert to hours
  }

  private categorizeTests(tests: any[], category: string): TestCategoryMetrics {
    const categoryTests = tests.filter(test => 
      test.tags?.includes(category) || 
      test.testFile?.includes(category) ||
      (category === 'unit' && !test.testFile?.includes('integration') && !test.testFile?.includes('e2e'))
    );

    const passed = categoryTests.filter(test => test.status === 'passed').length;
    const failed = categoryTests.filter(test => test.status === 'failed').length;
    const successRate = categoryTests.length > 0 ? (passed / categoryTests.length) * 100 : 0;
    const avgDuration = categoryTests.length > 0 ? 
      categoryTests.reduce((sum, test) => sum + (test.duration || 0), 0) / categoryTests.length : 0;

    return {
      totalTests: categoryTests.length,
      passedTests: passed,
      failedTests: failed,
      successRate,
      averageDuration: avgDuration,
      issues: failed > 0 ? [`${failed} tests failing`] : [],
      recommendations: successRate < 80 ? ['Improve test reliability in this category'] : []
    };
  }

  private calculateConsistency(environments: any[]): number {
    if (environments.length === 0) return 100;
    
    const rates = environments.map(env => env.successRate);
    const max = Math.max(...rates);
    const min = Math.min(...rates);
    
    return ((min / max) * 100);
  }

  private groupExecutionsByDay(executions: any[]) {
    const dayGroups = new Map();
    
    executions.forEach(exec => {
      const day = exec.startTime.toDateString();
      if (!dayGroups.has(day)) {
        dayGroups.set(day, []);
      }
      dayGroups.get(day).push(exec);
    });

    return Array.from(dayGroups.entries()).map(([day, execs]: [string, any[]]) => ({
      date: new Date(day),
      successRate: execs.reduce((sum, exec) => sum + exec.result.passedTests / exec.result.totalTests, 0) / execs.length * 100,
      averageDuration: execs.reduce((sum, exec) => sum + exec.result.duration, 0) / execs.length
    }));
  }

  private groupBugsByDay(bugs: BugReport[]) {
    const dayGroups = new Map();
    
    bugs.forEach(bug => {
      const day = bug.metadata.createdAt.toDateString();
      dayGroups.set(day, (dayGroups.get(day) || 0) + 1);
    });

    return Array.from(dayGroups.entries()).map(([day, count]) => ({
      date: new Date(day),
      count
    }));
  }

  private generateActionItems(area: string): string[] {
    const actionMap: Record<string, string[]> = {
      'Test Reliability': [
        'Review and fix consistently failing tests',
        'Analyze root causes of test failures',
        'Improve test environment stability',
        'Enhance error handling in tests'
      ],
      'Test Stability': [
        'Identify and quarantine flaky tests',
        'Add better wait conditions and timeouts',
        'Improve test data management',
        'Enhance test cleanup procedures'
      ],
      'Test Coverage': [
        'Add unit tests for uncovered code paths',
        'Implement integration tests for critical flows',
        'Add edge case testing',
        'Review and improve existing test assertions'
      ],
      'Critical Issues': [
        'Assign critical bugs to senior developers',
        'Conduct root cause analysis',
        'Implement immediate fixes',
        'Add regression tests'
      ]
    };

    return actionMap[area] || ['Review and address the identified issues'];
  }

  private generateFailureAnalysis(results: TestSuiteResult[]) {
    const failures = results.flatMap(result => 
      result.testResults.filter(test => test.status === 'failed')
    );

    const failureGroups = new Map();
    failures.forEach(failure => {
      const message = failure.error?.message || 'Unknown error';
      const normalized = message.split('\n')[0]; // First line only
      
      if (!failureGroups.has(normalized)) {
        failureGroups.set(normalized, {
          testName: failure.testName,
          failureMessage: normalized,
          frequency: 0,
          pattern: 'Unknown',
          suggestedFix: 'Manual investigation required'
        });
      }
      
      failureGroups.get(normalized).frequency++;
    });

    return Array.from(failureGroups.values());
  }

  private generatePerformanceBaseline(results: TestSuiteResult[]): Record<string, number> {
    const baseline: Record<string, number> = {};
    
    results.forEach(result => {
      result.testResults.forEach(test => {
        if (test.duration) {
          const key = `${test.testFile}:${test.testName}`;
          baseline[key] = test.duration;
        }
      });
    });

    return baseline;
  }

  private generateCoverageReport(): any {
    // Mock coverage report - would integrate with actual coverage tools
    return {
      summary: {
        lines: { total: 1000, covered: 852, percentage: 85.2 },
        functions: { total: 200, covered: 157, percentage: 78.5 },
        branches: { total: 150, covered: 108, percentage: 72.0 }
      },
      details: 'Detailed coverage report would be integrated from coverage tools'
    };
  }

  private async ensureDirectoryExists(dir: string): Promise<void> {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  /**
   * Get generated reports
   */
  getReports(): TestExecutionReport[] {
    return Array.from(this.reports.values());
  }

  /**
   * Get report by ID
   */
  getReport(reportId: string): TestExecutionReport | undefined {
    return this.reports.get(reportId);
  }

  /**
   * Delete old reports
   */
  cleanupOldReports(daysToKeep: number = 30): void {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    for (const [id, report] of this.reports) {
      if (report.generatedAt < cutoffDate) {
        this.reports.delete(id);
      }
    }
  }
}

// Global test execution report generator instance
export const globalTestReportGenerator = new TestExecutionReportGenerator();