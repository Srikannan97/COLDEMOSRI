/**
 * Database Test Runner - Orchestrates comprehensive database testing
 * 
 * Executes all database testing suites in parallel and generates comprehensive reports:
 * 1. Schema validation and integrity tests
 * 2. Security vulnerability assessments
 * 3. Performance benchmarking
 * 4. Stress testing scenarios
 * 5. Report generation and analysis
 */

import { spawn } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

interface TestSuiteResult {
  suiteName: string;
  status: 'passed' | 'failed' | 'error';
  duration: number;
  testsRun: number;
  testsPassed: number;
  testsFailed: number;
  coverage?: number;
  details: any;
  recommendations: string[];
}

interface DatabaseTestReport {
  timestamp: string;
  totalDuration: number;
  overallStatus: 'passed' | 'failed' | 'partial';
  suiteResults: TestSuiteResult[];
  summary: {
    totalTests: number;
    totalPassed: number;
    totalFailed: number;
    overallCoverage: number;
    criticalIssues: number;
    performanceScore: number;
    securityScore: number;
  };
  recommendations: {
    critical: string[];
    high: string[];
    medium: string[];
    low: string[];
  };
  performanceMetrics: {
    avgResponseTime: number;
    throughputQPS: number;
    errorRate: number;
    scalabilityScore: number;
  };
  securityAssessment: {
    vulnerabilitiesFound: number;
    rlsPoliciesValid: boolean;
    encryptionCompliant: boolean;
    gdprCompliant: boolean;
  };
}

class DatabaseTestRunner {
  private testResults: TestSuiteResult[] = [];
  private startTime: number = 0;

  async runAllTests(): Promise<DatabaseTestReport> {
    console.log('🚀 Starting Comprehensive Database Testing Suite');
    console.log('=' .repeat(80));
    
    this.startTime = Date.now();
    
    // Define test suites to run
    const testSuites = [
      {
        name: 'Schema Integrity',
        file: 'comprehensive-database-integrity-tests.ts',
        priority: 'critical',
        estimatedTime: '2-3 minutes'
      },
      {
        name: 'Security Validation',
        file: 'database-security-validation.ts',
        priority: 'critical',
        estimatedTime: '3-4 minutes'
      },
      {
        name: 'Performance Benchmarks',
        file: 'database-performance-benchmarks.ts',
        priority: 'high',
        estimatedTime: '4-5 minutes'
      },
      {
        name: 'Stress Testing',
        file: 'database-stress-testing-suite.ts',
        priority: 'high',
        estimatedTime: '5-6 minutes'
      }
    ];

    console.log(`\n📋 Test Suites Planned:`);
    testSuites.forEach((suite, index) => {
      console.log(`   ${index + 1}. ${suite.name} (${suite.priority}) - ${suite.estimatedTime}`);
    });

    console.log(`\n⏱️ Total Estimated Time: 14-18 minutes`);
    console.log(`\n🔧 Running tests in parallel for optimal performance...\n`);

    // Run test suites in parallel
    const suitePromises = testSuites.map(suite => this.runTestSuite(suite));
    const results = await Promise.allSettled(suitePromises);
    
    // Process results
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        this.testResults.push(result.value);
      } else {
        this.testResults.push({
          suiteName: testSuites[index].name,
          status: 'error',
          duration: 0,
          testsRun: 0,
          testsPassed: 0,
          testsFailed: 1,
          details: { error: result.reason },
          recommendations: ['Fix test suite execution errors']
        });
      }
    });

    // Generate comprehensive report
    const report = this.generateReport();
    
    // Save report to file
    await this.saveReport(report);
    
    // Print summary
    this.printSummary(report);
    
    return report;
  }

  private async runTestSuite(suite: { name: string; file: string; priority: string }): Promise<TestSuiteResult> {
    console.log(`🧪 Starting ${suite.name} tests...`);
    const startTime = Date.now();
    
    return new Promise((resolve) => {
      const testFile = path.join(__dirname, suite.file);
      
      // Check if test file exists
      if (!fs.existsSync(testFile)) {
        console.log(`❌ Test file not found: ${suite.file}`);
        resolve({
          suiteName: suite.name,
          status: 'error',
          duration: Date.now() - startTime,
          testsRun: 0,
          testsPassed: 0,
          testsFailed: 1,
          details: { error: 'Test file not found' },
          recommendations: ['Ensure all test files are present']
        });
        return;
      }

      // Run Jest test
      const jestProcess = spawn('npx', ['jest', testFile, '--json', '--coverage'], {
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let stdout = '';
      let stderr = '';

      jestProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      jestProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      jestProcess.on('close', (code) => {
        const duration = Date.now() - startTime;
        const result: TestSuiteResult = {
          suiteName: suite.name,
          status: code === 0 ? 'passed' : 'failed',
          duration,
          testsRun: 0,
          testsPassed: 0,
          testsFailed: 0,
          details: {},
          recommendations: []
        };

        try {
          // Parse Jest JSON output
          const jestOutput = JSON.parse(stdout);
          
          if (jestOutput.testResults && jestOutput.testResults.length > 0) {
            const testResult = jestOutput.testResults[0];
            result.testsRun = testResult.numPassingTests + testResult.numFailingTests;
            result.testsPassed = testResult.numPassingTests;
            result.testsFailed = testResult.numFailingTests;
            
            if (jestOutput.coverageMap) {
              result.coverage = this.calculateCoverage(jestOutput.coverageMap);
            }
          }

          result.details = {
            jestOutput: jestOutput,
            stdout: stdout.substring(0, 1000), // Truncate for readability
            stderr: stderr.substring(0, 500)
          };

          // Extract recommendations based on test results
          result.recommendations = this.extractRecommendations(suite.name, result, stderr);

        } catch (parseError) {
          result.details = {
            parseError: parseError.message,
            stdout: stdout.substring(0, 1000),
            stderr: stderr.substring(0, 500)
          };
          result.status = 'error';
          result.recommendations = ['Fix test output parsing issues'];
        }

        console.log(`✅ ${suite.name} completed: ${result.testsPassed}/${result.testsRun} passed (${(duration/1000).toFixed(1)}s)`);
        resolve(result);
      });

      jestProcess.on('error', (error) => {
        resolve({
          suiteName: suite.name,
          status: 'error',
          duration: Date.now() - startTime,
          testsRun: 0,
          testsPassed: 0,
          testsFailed: 1,
          details: { error: error.message },
          recommendations: ['Fix Jest execution environment']
        });
      });
    });
  }

  private generateReport(): DatabaseTestReport {
    const totalDuration = Date.now() - this.startTime;
    
    // Calculate summary statistics
    const totalTests = this.testResults.reduce((sum, result) => sum + result.testsRun, 0);
    const totalPassed = this.testResults.reduce((sum, result) => sum + result.testsPassed, 0);
    const totalFailed = this.testResults.reduce((sum, result) => sum + result.testsFailed, 0);
    const overallCoverage = this.testResults.reduce((sum, result) => sum + (result.coverage || 0), 0) / this.testResults.length;
    
    // Determine overall status
    const failedSuites = this.testResults.filter(r => r.status === 'failed' || r.status === 'error').length;
    let overallStatus: 'passed' | 'failed' | 'partial' = 'passed';
    if (failedSuites === this.testResults.length) {
      overallStatus = 'failed';
    } else if (failedSuites > 0) {
      overallStatus = 'partial';
    }

    // Extract performance metrics
    const performanceMetrics = this.extractPerformanceMetrics();
    
    // Extract security assessment
    const securityAssessment = this.extractSecurityAssessment();
    
    // Categorize recommendations
    const recommendations = this.categorizeRecommendations();

    return {
      timestamp: new Date().toISOString(),
      totalDuration,
      overallStatus,
      suiteResults: this.testResults,
      summary: {
        totalTests,
        totalPassed,
        totalFailed,
        overallCoverage,
        criticalIssues: recommendations.critical.length,
        performanceScore: this.calculatePerformanceScore(performanceMetrics),
        securityScore: this.calculateSecurityScore(securityAssessment)
      },
      recommendations,
      performanceMetrics,
      securityAssessment
    };
  }

  private extractPerformanceMetrics(): any {
    const perfResult = this.testResults.find(r => r.suiteName === 'Performance Benchmarks');
    
    return {
      avgResponseTime: perfResult?.details?.avgResponseTime || 0,
      throughputQPS: perfResult?.details?.throughputQPS || 0,
      errorRate: perfResult?.details?.errorRate || 0,
      scalabilityScore: perfResult?.details?.scalabilityScore || 0
    };
  }

  private extractSecurityAssessment(): any {
    const secResult = this.testResults.find(r => r.suiteName === 'Security Validation');
    
    return {
      vulnerabilitiesFound: secResult?.details?.vulnerabilitiesFound || 0,
      rlsPoliciesValid: secResult?.status === 'passed',
      encryptionCompliant: secResult?.details?.encryptionCompliant || false,
      gdprCompliant: secResult?.details?.gdprCompliant || false
    };
  }

  private categorizeRecommendations(): { critical: string[]; high: string[]; medium: string[]; low: string[] } {
    const all = this.testResults.flatMap(r => r.recommendations);
    
    return {
      critical: all.filter(rec => rec.includes('critical') || rec.includes('security') || rec.includes('SQL injection')),
      high: all.filter(rec => rec.includes('performance') || rec.includes('index') || rec.includes('slow')),
      medium: all.filter(rec => rec.includes('optimize') || rec.includes('improve')),
      low: all.filter(rec => !rec.includes('critical') && !rec.includes('performance') && !rec.includes('optimize'))
    };
  }

  private calculatePerformanceScore(metrics: any): number {
    // Simple scoring algorithm based on response time and throughput
    let score = 100;
    
    if (metrics.avgResponseTime > 1000) score -= 30;
    else if (metrics.avgResponseTime > 500) score -= 15;
    
    if (metrics.throughputQPS < 10) score -= 25;
    else if (metrics.throughputQPS < 50) score -= 10;
    
    if (metrics.errorRate > 0.05) score -= 20;
    else if (metrics.errorRate > 0.01) score -= 10;
    
    return Math.max(0, score);
  }

  private calculateSecurityScore(assessment: any): number {
    let score = 100;
    
    if (!assessment.rlsPoliciesValid) score -= 40;
    if (!assessment.encryptionCompliant) score -= 30;
    if (!assessment.gdprCompliant) score -= 20;
    if (assessment.vulnerabilitiesFound > 0) score -= assessment.vulnerabilitiesFound * 10;
    
    return Math.max(0, score);
  }

  private calculateCoverage(coverageMap: any): number {
    // Simple coverage calculation
    if (!coverageMap || Object.keys(coverageMap).length === 0) return 0;
    
    let totalStatements = 0;
    let coveredStatements = 0;
    
    Object.values(coverageMap).forEach((file: any) => {
      if (file.s) {
        Object.values(file.s).forEach((count: any) => {
          totalStatements++;
          if (count > 0) coveredStatements++;
        });
      }
    });
    
    return totalStatements > 0 ? (coveredStatements / totalStatements) * 100 : 0;
  }

  private extractRecommendations(suiteName: string, result: TestSuiteResult, stderr: string): string[] {
    const recommendations: string[] = [];
    
    if (result.status === 'failed') {
      recommendations.push(`Fix failing tests in ${suiteName}`);
    }
    
    if (result.coverage && result.coverage < 80) {
      recommendations.push(`Improve test coverage for ${suiteName} (currently ${result.coverage.toFixed(1)}%)`);
    }
    
    if (stderr.includes('timeout')) {
      recommendations.push(`Optimize slow tests in ${suiteName} to prevent timeouts`);
    }
    
    if (stderr.includes('connection')) {
      recommendations.push(`Fix database connection issues in ${suiteName}`);
    }
    
    // Suite-specific recommendations
    switch (suiteName) {
      case 'Security Validation':
        if (result.testsFailed > 0) {
          recommendations.push('Address critical security vulnerabilities');
        }
        break;
      case 'Performance Benchmarks':
        if (result.testsFailed > 0) {
          recommendations.push('Optimize database queries for better performance');
        }
        break;
    }
    
    return recommendations;
  }

  private async saveReport(report: DatabaseTestReport): Promise<void> {
    const reportDir = path.join(__dirname, '..', '..', 'test-results');
    
    // Ensure directory exists
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const reportFile = path.join(reportDir, `database-test-report-${timestamp}.json`);
    const htmlReportFile = path.join(reportDir, `database-test-report-${timestamp}.html`);
    
    // Save JSON report
    fs.writeFileSync(reportFile, JSON.stringify(report, null, 2));
    
    // Generate HTML report
    const htmlReport = this.generateHtmlReport(report);
    fs.writeFileSync(htmlReportFile, htmlReport);
    
    console.log(`\n📄 Reports saved:`);
    console.log(`   JSON: ${reportFile}`);
    console.log(`   HTML: ${htmlReportFile}`);
  }

  private generateHtmlReport(report: DatabaseTestReport): string {
    const statusIcon = {
      passed: '✅',
      failed: '❌',
      error: '🚨',
      partial: '⚠️'
    };

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HeartConnect Database Test Report</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; }
        .content { padding: 30px; }
        .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0; }
        .summary-card { background: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #007bff; }
        .summary-card h3 { margin: 0 0 10px 0; color: #333; }
        .summary-card .value { font-size: 24px; font-weight: bold; color: #007bff; }
        .test-suite { margin: 20px 0; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
        .test-suite.passed { border-left: 4px solid #28a745; }
        .test-suite.failed { border-left: 4px solid #dc3545; }
        .test-suite.error { border-left: 4px solid #ffc107; }
        .recommendations { background: #fff3cd; padding: 15px; border-radius: 5px; margin-top: 20px; }
        .critical { color: #721c24; background: #f8d7da; }
        .high { color: #856404; background: #fff3cd; }
        .medium { color: #0c5460; background: #d1ecf1; }
        .low { color: #383d41; background: #e2e3e5; }
        .metric { display: inline-block; margin: 10px 15px 10px 0; padding: 8px 12px; background: #e9ecef; border-radius: 4px; }
        .progress-bar { background: #e9ecef; height: 10px; border-radius: 5px; margin-top: 5px; }
        .progress-fill { height: 100%; border-radius: 5px; transition: width 0.3s; }
        .progress-fill.excellent { background: #28a745; }
        .progress-fill.good { background: #17a2b8; }
        .progress-fill.fair { background: #ffc107; }
        .progress-fill.poor { background: #dc3545; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${statusIcon[report.overallStatus]} HeartConnect Database Test Report</h1>
            <p>Generated: ${new Date(report.timestamp).toLocaleString()}</p>
            <p>Duration: ${(report.totalDuration / 60000).toFixed(1)} minutes</p>
        </div>
        
        <div class="content">
            <h2>📊 Test Summary</h2>
            <div class="summary-grid">
                <div class="summary-card">
                    <h3>Overall Status</h3>
                    <div class="value">${statusIcon[report.overallStatus]} ${report.overallStatus.toUpperCase()}</div>
                </div>
                <div class="summary-card">
                    <h3>Tests Run</h3>
                    <div class="value">${report.summary.totalTests}</div>
                    <small>${report.summary.totalPassed} passed, ${report.summary.totalFailed} failed</small>
                </div>
                <div class="summary-card">
                    <h3>Performance Score</h3>
                    <div class="value">${report.summary.performanceScore}/100</div>
                    <div class="progress-bar">
                        <div class="progress-fill ${report.summary.performanceScore >= 80 ? 'excellent' : report.summary.performanceScore >= 60 ? 'good' : report.summary.performanceScore >= 40 ? 'fair' : 'poor'}" 
                             style="width: ${report.summary.performanceScore}%"></div>
                    </div>
                </div>
                <div class="summary-card">
                    <h3>Security Score</h3>
                    <div class="value">${report.summary.securityScore}/100</div>
                    <div class="progress-bar">
                        <div class="progress-fill ${report.summary.securityScore >= 80 ? 'excellent' : report.summary.securityScore >= 60 ? 'good' : report.summary.securityScore >= 40 ? 'fair' : 'poor'}" 
                             style="width: ${report.summary.securityScore}%"></div>
                    </div>
                </div>
            </div>

            <h2>🧪 Test Suites</h2>
            ${report.suiteResults.map(suite => `
                <div class="test-suite ${suite.status}">
                    <h3>${statusIcon[suite.status]} ${suite.suiteName}</h3>
                    <div class="metric">Duration: ${(suite.duration / 1000).toFixed(1)}s</div>
                    <div class="metric">Tests: ${suite.testsPassed}/${suite.testsRun}</div>
                    ${suite.coverage ? `<div class="metric">Coverage: ${suite.coverage.toFixed(1)}%</div>` : ''}
                    ${suite.recommendations.length > 0 ? `
                        <div class="recommendations">
                            <strong>Recommendations:</strong>
                            <ul>
                                ${suite.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                            </ul>
                        </div>
                    ` : ''}
                </div>
            `).join('')}

            <h2>🚀 Performance Metrics</h2>
            <div class="metric">Avg Response Time: ${report.performanceMetrics.avgResponseTime.toFixed(0)}ms</div>
            <div class="metric">Throughput: ${report.performanceMetrics.throughputQPS.toFixed(1)} QPS</div>
            <div class="metric">Error Rate: ${(report.performanceMetrics.errorRate * 100).toFixed(2)}%</div>

            <h2>🔒 Security Assessment</h2>
            <div class="metric">Vulnerabilities: ${report.securityAssessment.vulnerabilitiesFound}</div>
            <div class="metric">RLS Policies: ${report.securityAssessment.rlsPoliciesValid ? '✅ Valid' : '❌ Invalid'}</div>
            <div class="metric">Encryption: ${report.securityAssessment.encryptionCompliant ? '✅ Compliant' : '❌ Non-compliant'}</div>
            <div class="metric">GDPR: ${report.securityAssessment.gdprCompliant ? '✅ Compliant' : '❌ Non-compliant'}</div>

            ${Object.keys(report.recommendations).some(key => report.recommendations[key].length > 0) ? `
                <h2>💡 Recommendations</h2>
                ${report.recommendations.critical.length > 0 ? `
                    <div class="recommendations critical">
                        <strong>🚨 Critical Issues:</strong>
                        <ul>${report.recommendations.critical.map(rec => `<li>${rec}</li>`).join('')}</ul>
                    </div>
                ` : ''}
                ${report.recommendations.high.length > 0 ? `
                    <div class="recommendations high">
                        <strong>⚠️ High Priority:</strong>
                        <ul>${report.recommendations.high.map(rec => `<li>${rec}</li>`).join('')}</ul>
                    </div>
                ` : ''}
                ${report.recommendations.medium.length > 0 ? `
                    <div class="recommendations medium">
                        <strong>📋 Medium Priority:</strong>
                        <ul>${report.recommendations.medium.map(rec => `<li>${rec}</li>`).join('')}</ul>
                    </div>
                ` : ''}
                ${report.recommendations.low.length > 0 ? `
                    <div class="recommendations low">
                        <strong>📝 Low Priority:</strong>
                        <ul>${report.recommendations.low.map(rec => `<li>${rec}</li>`).join('')}</ul>
                    </div>
                ` : ''}
            ` : ''}
        </div>
    </div>
</body>
</html>`;
  }

  private printSummary(report: DatabaseTestReport): void {
    const statusIcon = {
      passed: '✅',
      failed: '❌',
      error: '🚨',
      partial: '⚠️'
    };

    console.log('\n🎯 DATABASE TESTING COMPLETE');
    console.log('=' .repeat(80));
    console.log(`${statusIcon[report.overallStatus]} Overall Status: ${report.overallStatus.toUpperCase()}`);
    console.log(`⏱️ Total Duration: ${(report.totalDuration / 60000).toFixed(1)} minutes`);
    console.log(`🧪 Tests: ${report.summary.totalPassed}/${report.summary.totalTests} passed`);
    console.log(`🚀 Performance Score: ${report.summary.performanceScore}/100`);
    console.log(`🔒 Security Score: ${report.summary.securityScore}/100`);
    
    if (report.recommendations.critical.length > 0) {
      console.log(`\n🚨 Critical Issues: ${report.recommendations.critical.length}`);
      report.recommendations.critical.forEach(issue => {
        console.log(`   • ${issue}`);
      });
    }
    
    if (report.recommendations.high.length > 0) {
      console.log(`\n⚠️ High Priority: ${report.recommendations.high.length}`);
      report.recommendations.high.slice(0, 3).forEach(issue => {
        console.log(`   • ${issue}`);
      });
      if (report.recommendations.high.length > 3) {
        console.log(`   ... and ${report.recommendations.high.length - 3} more`);
      }
    }

    console.log(`\n📊 Suite Results:`);
    report.suiteResults.forEach(suite => {
      const passRate = suite.testsRun > 0 ? (suite.testsPassed / suite.testsRun * 100).toFixed(1) : '0';
      console.log(`   ${statusIcon[suite.status]} ${suite.suiteName}: ${passRate}% pass rate (${(suite.duration/1000).toFixed(1)}s)`);
    });
  }
}

// Export for use in other test runners
export { DatabaseTestRunner, DatabaseTestReport, TestSuiteResult };

// Run tests if this file is executed directly
if (require.main === module) {
  const runner = new DatabaseTestRunner();
  runner.runAllTests()
    .then(report => {
      process.exit(report.overallStatus === 'passed' ? 0 : 1);
    })
    .catch(error => {
      console.error('❌ Database testing failed:', error);
      process.exit(1);
    });
}