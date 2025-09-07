/**
 * Test Management System Integration
 * 
 * Integrates AI testing analysis with Jest, Playwright, and HeartConnect's 
 * existing testing infrastructure.
 */

import fs from 'fs/promises';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import AITestingAnalysisSystem, { TestResult, BugAnalysis } from './AITestingAnalysisSystem';

const execAsync = promisify(exec);

export interface TestExecutionConfig {
  testSuite: 'jest' | 'playwright' | 'all';
  environment: 'development' | 'staging' | 'production';
  coverage: boolean;
  parallel: boolean;
  retryCount: number;
  aiAnalysis: boolean;
}

export interface TestSession {
  id: string;
  startTime: Date;
  endTime?: Date;
  config: TestExecutionConfig;
  results: TestResult[];
  analysis?: {
    bugs: BugAnalysis[];
    patterns: any[];
    recommendations: string[];
  };
  claudeFlowSessionId?: string;
}

export class TestManagementIntegration {
  private analysisSystem: AITestingAnalysisSystem;
  private currentSession: TestSession | null = null;
  private testResultsDir: string;

  constructor() {
    this.analysisSystem = new AITestingAnalysisSystem();
    this.testResultsDir = path.join(process.cwd(), 'test-results');
  }

  /**
   * Execute comprehensive test suite with AI analysis
   */
  async executeTestSuite(config: TestExecutionConfig): Promise<TestSession> {
    const sessionId = `test-session-${Date.now()}`;
    console.log(`🚀 Starting test execution session: ${sessionId}`);

    // Initialize Claude-Flow session for coordination
    await this.initializeClaudeFlowSession(sessionId);

    this.currentSession = {
      id: sessionId,
      startTime: new Date(),
      config,
      results: [],
      claudeFlowSessionId: sessionId
    };

    try {
      // Execute test suites based on configuration
      const results = await this.runTestSuites(config);
      this.currentSession.results = results;

      // Perform AI analysis if enabled
      if (config.aiAnalysis) {
        console.log('🧠 Performing AI analysis on test results...');
        const analysis = await this.analysisSystem.analyzeTestResults(results);
        this.currentSession.analysis = analysis;

        // Generate intelligent reports
        await this.generateIntelligentReports(this.currentSession);
      }

      this.currentSession.endTime = new Date();
      
      // Store session data
      await this.storeTestSession(this.currentSession);

      console.log(`✅ Test session completed: ${sessionId}`);
      return this.currentSession;

    } catch (error) {
      console.error(`❌ Test session failed: ${sessionId}`, error);
      this.currentSession.endTime = new Date();
      throw error;
    }
  }

  /**
   * Initialize Claude-Flow session for agent coordination
   */
  private async initializeClaudeFlowSession(sessionId: string): Promise<void> {
    try {
      const { exec } = await import('child_process');
      exec(`npx claude-flow@alpha hooks session-start --session-id "${sessionId}" --type "testing-analysis"`);
    } catch (error) {
      console.warn('Claude-Flow hooks not available, continuing without coordination');
    }
  }

  /**
   * Run test suites based on configuration
   */
  private async runTestSuites(config: TestExecutionConfig): Promise<TestResult[]> {
    const results: TestResult[] = [];

    if (config.testSuite === 'jest' || config.testSuite === 'all') {
      console.log('🧪 Running Jest tests...');
      const jestResults = await this.runJestTests(config);
      results.push(...jestResults);
    }

    if (config.testSuite === 'playwright' || config.testSuite === 'all') {
      console.log('🎭 Running Playwright tests...');
      const playwrightResults = await this.runPlaywrightTests(config);
      results.push(...playwrightResults);
    }

    return results;
  }

  /**
   * Execute Jest tests and parse results
   */
  private async runJestTests(config: TestExecutionConfig): Promise<TestResult[]> {
    const jestConfig = {
      coverage: config.coverage,
      maxWorkers: config.parallel ? '50%' : 1,
      testTimeout: 45000, // Optimized timeout
      reporters: [
        'default',
        ['jest-html-reporter', {
          pageTitle: 'HeartConnect Test Results',
          outputPath: path.join(this.testResultsDir, 'jest-report.html'),
          includeFailureMsg: true,
          includeConsoleLog: true
        }]
      ]
    };

    // Create Jest command
    const jestCommand = [
      'npx jest',
      config.coverage ? '--coverage' : '',
      config.parallel ? `--maxWorkers=${jestConfig.maxWorkers}` : '',
      '--json',
      '--outputFile=' + path.join(this.testResultsDir, 'jest-results.json')
    ].filter(Boolean).join(' ');

    try {
      const { stdout, stderr } = await execAsync(jestCommand);
      
      // Parse Jest JSON output
      const resultsPath = path.join(this.testResultsDir, 'jest-results.json');
      const jestOutput = JSON.parse(await fs.readFile(resultsPath, 'utf8'));

      return this.parseJestResults(jestOutput);
    } catch (error: any) {
      console.error('Jest execution error:', error.message);
      
      // Try to parse partial results even on failure
      try {
        const resultsPath = path.join(this.testResultsDir, 'jest-results.json');
        const jestOutput = JSON.parse(await fs.readFile(resultsPath, 'utf8'));
        return this.parseJestResults(jestOutput);
      } catch {
        return [];
      }
    }
  }

  /**
   * Execute Playwright tests and parse results
   */
  private async runPlaywrightTests(config: TestExecutionConfig): Promise<TestResult[]> {
    const playwrightCommand = [
      'npx playwright test',
      '--reporter=html,json',
      config.parallel ? '--workers=4' : '--workers=1',
      config.retryCount ? `--retries=${config.retryCount}` : '',
      '--output=' + path.join(this.testResultsDir, 'playwright')
    ].filter(Boolean).join(' ');

    try {
      const { stdout, stderr } = await execAsync(playwrightCommand);
      
      // Parse Playwright JSON output
      const resultsPath = path.join(this.testResultsDir, 'playwright/results.json');
      const playwrightOutput = JSON.parse(await fs.readFile(resultsPath, 'utf8'));

      return this.parsePlaywrightResults(playwrightOutput);
    } catch (error: any) {
      console.error('Playwright execution error:', error.message);
      return [];
    }
  }

  /**
   * Parse Jest results into standard format
   */
  private parseJestResults(jestOutput: any): TestResult[] {
    const results: TestResult[] = [];

    for (const testResult of jestOutput.testResults || []) {
      for (const assertionResult of testResult.assertionResults || []) {
        results.push({
          id: `jest-${Date.now()}-${Math.random()}`,
          testName: `${testResult.name}: ${assertionResult.title}`,
          status: assertionResult.status === 'passed' ? 'passed' : 
                  assertionResult.status === 'failed' ? 'failed' : 'skipped',
          duration: assertionResult.duration || 0,
          error: assertionResult.failureMessages?.[0],
          stackTrace: assertionResult.failureMessages?.join('\n'),
          consoleLogs: testResult.console?.map((c: any) => c.message) || [],
          timestamp: new Date(),
          metadata: {
            suite: 'jest',
            file: testResult.name,
            ancestorTitles: assertionResult.ancestorTitles
          }
        });
      }
    }

    return results;
  }

  /**
   * Parse Playwright results into standard format
   */
  private parsePlaywrightResults(playwrightOutput: any): TestResult[] {
    const results: TestResult[] = [];

    for (const suite of playwrightOutput.suites || []) {
      for (const test of suite.tests || []) {
        for (const result of test.results || []) {
          results.push({
            id: `playwright-${Date.now()}-${Math.random()}`,
            testName: `${suite.title}: ${test.title}`,
            status: result.status === 'passed' ? 'passed' : 
                    result.status === 'failed' ? 'failed' : 'skipped',
            duration: result.duration || 0,
            error: result.error?.message,
            stackTrace: result.error?.stack,
            screenshot: result.attachments?.find((a: any) => a.contentType.includes('image'))?.path,
            consoleLogs: [],
            timestamp: new Date(),
            metadata: {
              suite: 'playwright',
              project: result.workerIndex,
              retry: result.retry,
              browser: suite.title
            }
          });
        }
      }
    }

    return results;
  }

  /**
   * Generate intelligent reports with AI insights
   */
  private async generateIntelligentReports(session: TestSession): Promise<void> {
    if (!session.analysis) return;

    // Generate comprehensive HTML report
    const htmlReport = await this.generateHTMLReport(session);
    await fs.writeFile(
      path.join(this.testResultsDir, `intelligent-report-${session.id}.html`),
      htmlReport
    );

    // Generate executive summary
    const summary = await this.generateExecutiveSummary(session);
    await fs.writeFile(
      path.join(this.testResultsDir, `executive-summary-${session.id}.json`),
      JSON.stringify(summary, null, 2)
    );

    // Generate action items
    const actionItems = await this.generateActionItems(session);
    await fs.writeFile(
      path.join(this.testResultsDir, `action-items-${session.id}.json`),
      JSON.stringify(actionItems, null, 2)
    );

    console.log(`📊 Intelligent reports generated for session: ${session.id}`);
  }

  /**
   * Generate comprehensive HTML report
   */
  private async generateHTMLReport(session: TestSession): Promise<string> {
    const { bugs, patterns, recommendations } = session.analysis!;

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HeartConnect AI Testing Analysis Report</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            margin: 0; 
            padding: 20px; 
            background: #f5f7fa; 
        }
        .container { 
            max-width: 1200px; 
            margin: 0 auto; 
            background: white; 
            border-radius: 12px; 
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07);
            padding: 30px; 
        }
        .header { 
            text-align: center; 
            margin-bottom: 40px; 
            padding-bottom: 20px;
            border-bottom: 3px solid #3b82f6;
        }
        .metric-grid { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); 
            gap: 20px; 
            margin-bottom: 40px; 
        }
        .metric-card { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
            color: white; 
            padding: 25px; 
            border-radius: 10px; 
            text-align: center;
        }
        .metric-value { 
            font-size: 2.5em; 
            font-weight: bold; 
            margin-bottom: 10px; 
        }
        .section { 
            margin-bottom: 40px; 
        }
        .section h2 { 
            color: #1f2937; 
            border-bottom: 2px solid #e5e7eb; 
            padding-bottom: 10px; 
        }
        .bug-item { 
            border: 1px solid #e5e7eb; 
            border-radius: 8px; 
            padding: 20px; 
            margin-bottom: 15px; 
            background: #fafafa;
        }
        .priority-critical { border-left: 5px solid #ef4444; }
        .priority-high { border-left: 5px solid #f97316; }
        .priority-medium { border-left: 5px solid #eab308; }
        .priority-low { border-left: 5px solid #22c55e; }
        .pattern-list { 
            list-style: none; 
            padding: 0; 
        }
        .pattern-item { 
            background: #f0f9ff; 
            padding: 15px; 
            margin-bottom: 10px; 
            border-radius: 6px;
            border-left: 4px solid #0ea5e9;
        }
        .recommendations { 
            background: #f0fdf4; 
            padding: 20px; 
            border-radius: 8px;
            border: 1px solid #bbf7d0;
        }
        .chart-container { 
            width: 100%; 
            height: 400px; 
            margin: 20px 0; 
        }
        .timestamp { 
            color: #6b7280; 
            font-size: 0.9em; 
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🤖 HeartConnect AI Testing Analysis Report</h1>
            <p class="timestamp">Generated: ${new Date().toLocaleString()}</p>
            <p>Session ID: ${session.id}</p>
        </div>

        <div class="metric-grid">
            <div class="metric-card">
                <div class="metric-value">${session.results.length}</div>
                <div>Total Tests</div>
            </div>
            <div class="metric-card">
                <div class="metric-value">${bugs.filter(b => b.category === 'critical').length}</div>
                <div>Critical Bugs</div>
            </div>
            <div class="metric-card">
                <div class="metric-value">${patterns.length}</div>
                <div>Patterns Found</div>
            </div>
            <div class="metric-card">
                <div class="metric-value">${bugs.filter(b => b.agenticImpact > 70).length}</div>
                <div>AI Workflow Impacts</div>
            </div>
        </div>

        <div class="section">
            <h2>🔍 Bug Analysis</h2>
            ${bugs.slice(0, 10).map(bug => `
                <div class="bug-item priority-${bug.category}">
                    <h3>${bug.testId}</h3>
                    <p><strong>Root Cause:</strong> ${bug.rootCause}</p>
                    <p><strong>Impact:</strong> ${bug.impact}</p>
                    <p><strong>Priority:</strong> ${bug.priority}/100</p>
                    <p><strong>Agentic Impact:</strong> ${bug.agenticImpact}/100</p>
                    <p><strong>Confidence:</strong> ${bug.confidence}%</p>
                    <div><strong>Fix Suggestions:</strong>
                        <ul>${bug.fixSuggestions.map(fix => `<li>${fix}</li>`).join('')}</ul>
                    </div>
                </div>
            `).join('')}
        </div>

        <div class="section">
            <h2>📊 Pattern Analysis</h2>
            <ul class="pattern-list">
                ${patterns.map(pattern => `
                    <li class="pattern-item">
                        <strong>${pattern.pattern}</strong>
                        <br>Frequency: ${pattern.frequency} | Category: ${pattern.category}
                        <br>Recommendation: ${pattern.recommendation}
                    </li>
                `).join('')}
            </ul>
        </div>

        <div class="section">
            <h2>💡 AI Recommendations</h2>
            <div class="recommendations">
                <ul>
                    ${recommendations.map(rec => `<li>${rec}</li>`).join('')}
                </ul>
            </div>
        </div>

        <div class="section">
            <h2>📈 Test Results Distribution</h2>
            <div class="chart-container">
                <canvas id="resultsChart"></canvas>
            </div>
        </div>
    </div>

    <script>
        // Create charts
        const ctx = document.getElementById('resultsChart').getContext('2d');
        const passed = ${session.results.filter(r => r.status === 'passed').length};
        const failed = ${session.results.filter(r => r.status === 'failed').length};
        const skipped = ${session.results.filter(r => r.status === 'skipped').length};

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Passed', 'Failed', 'Skipped'],
                datasets: [{
                    data: [passed, failed, skipped],
                    backgroundColor: ['#22c55e', '#ef4444', '#f59e0b']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Test Results Distribution'
                    }
                }
            }
        });
    </script>
</body>
</html>
    `;
  }

  private async generateExecutiveSummary(session: TestSession): Promise<any> {
    const { bugs, patterns, recommendations } = session.analysis!;

    return {
      sessionId: session.id,
      timestamp: session.startTime,
      duration: session.endTime ? 
        (session.endTime.getTime() - session.startTime.getTime()) / 1000 : null,
      summary: {
        totalTests: session.results.length,
        passRate: (session.results.filter(r => r.status === 'passed').length / session.results.length * 100).toFixed(2),
        criticalBugs: bugs.filter(b => b.category === 'critical').length,
        agenticImpactIssues: bugs.filter(b => b.agenticImpact > 70).length,
        patternsIdentified: patterns.length,
        topRecommendations: recommendations.slice(0, 3)
      },
      riskAssessment: {
        overall: bugs.filter(b => b.category === 'critical').length > 0 ? 'HIGH' : 
                bugs.filter(b => b.category === 'high').length > 5 ? 'MEDIUM' : 'LOW',
        agenticWorkflowRisk: bugs.filter(b => b.agenticImpact > 80).length > 0 ? 'CRITICAL' : 'ACCEPTABLE'
      }
    };
  }

  private async generateActionItems(session: TestSession): Promise<any> {
    const { bugs, recommendations } = session.analysis!;

    const criticalBugs = bugs.filter(b => b.category === 'critical');
    const agenticImpactBugs = bugs.filter(b => b.agenticImpact > 70);

    return {
      immediate: [
        ...criticalBugs.map(bug => ({
          type: 'critical_bug_fix',
          description: `Fix critical bug: ${bug.rootCause}`,
          priority: 'URGENT',
          estimatedEffort: 'HIGH',
          testId: bug.testId
        })),
        ...agenticImpactBugs.slice(0, 3).map(bug => ({
          type: 'agentic_workflow_fix',
          description: `Resolve AI workflow impact: ${bug.impact}`,
          priority: 'HIGH',
          estimatedEffort: 'MEDIUM',
          testId: bug.testId
        }))
      ],
      strategic: recommendations.map(rec => ({
        type: 'process_improvement',
        description: rec,
        priority: 'MEDIUM',
        estimatedEffort: 'MEDIUM'
      }))
    };
  }

  /**
   * Store test session data
   */
  private async storeTestSession(session: TestSession): Promise<void> {
    const sessionData = {
      ...session,
      results: session.results.slice(0, 100) // Limit stored results
    };

    await fs.writeFile(
      path.join(this.testResultsDir, `session-${session.id}.json`),
      JSON.stringify(sessionData, null, 2)
    );
  }

  /**
   * Get historical test data for trend analysis
   */
  async getTestTrends(days: number = 7): Promise<any> {
    // Implementation for retrieving historical test data
    // and analyzing trends over time
    return {};
  }

  /**
   * Real-time test monitoring
   */
  async startRealTimeMonitoring(): Promise<void> {
    console.log('🔍 Starting real-time test monitoring...');
    // Implementation for continuous monitoring
  }
}

export default TestManagementIntegration;