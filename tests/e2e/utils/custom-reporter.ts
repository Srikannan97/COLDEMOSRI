import { Reporter, TestCase, TestResult, FullConfig, Suite } from '@playwright/test/reporter';
import * as fs from 'fs/promises';
import * as path from 'path';

export interface E2ETestReport {
  summary: {
    totalTests: number;
    passed: number;
    failed: number;
    skipped: number;
    duration: number;
    passRate: string;
  };
  suites: Array<{
    name: string;
    tests: Array<{
      title: string;
      status: string;
      duration: number;
      error?: string;
      browser?: string;
      screenshots?: string[];
      videos?: string[];
    }>;
  }>;
  accessibility: {
    violations: any[];
    summary: string;
  };
  performance: {
    metrics: any[];
    summary: string;
  };
  coverage: {
    userJourneys: number;
    apiEndpoints: number;
    components: number;
  };
}

class E2ECustomReporter implements Reporter {
  private report: E2ETestReport = {
    summary: {
      totalTests: 0,
      passed: 0,
      failed: 0,
      skipped: 0,
      duration: 0,
      passRate: '0%'
    },
    suites: [],
    accessibility: {
      violations: [],
      summary: 'No accessibility tests run'
    },
    performance: {
      metrics: [],
      summary: 'No performance tests run'
    },
    coverage: {
      userJourneys: 0,
      apiEndpoints: 0,
      components: 0
    }
  };

  onBegin(config: FullConfig, suite: Suite) {
    console.log('🎭 Starting E2E Test Suite...');
    console.log(`Running ${suite.allTests().length} tests across ${config.projects.length} projects`);
  }

  onTestEnd(test: TestCase, result: TestResult) {
    this.report.summary.totalTests++;
    this.report.summary.duration += result.duration;

    switch (result.status) {
      case 'passed':
        this.report.summary.passed++;
        break;
      case 'failed':
        this.report.summary.failed++;
        break;
      case 'skipped':
        this.report.summary.skipped++;
        break;
    }

    // Find or create suite
    const suiteName = test.parent.title || 'Unknown Suite';
    let suite = this.report.suites.find(s => s.name === suiteName);
    if (!suite) {
      suite = { name: suiteName, tests: [] };
      this.report.suites.push(suite);
    }

    // Add test result
    suite.tests.push({
      title: test.title,
      status: result.status,
      duration: result.duration,
      error: result.error?.message,
      browser: this.extractBrowserFromTest(test),
      screenshots: result.attachments
        .filter(a => a.name === 'screenshot')
        .map(a => a.path || ''),
      videos: result.attachments
        .filter(a => a.name === 'video')
        .map(a => a.path || '')
    });

    // Track coverage
    this.updateCoverage(test);
  }

  async onEnd() {
    // Calculate pass rate
    const passRate = this.report.summary.totalTests > 0 
      ? ((this.report.summary.passed / this.report.summary.totalTests) * 100).toFixed(1)
      : '0';
    this.report.summary.passRate = `${passRate}%`;

    // Generate detailed report
    await this.generateDetailedReport();
    
    // Print summary
    this.printSummary();
  }

  private extractBrowserFromTest(test: TestCase): string {
    // Extract browser from test project name
    if (test.parent.project()) {
      return test.parent.project()!.name;
    }
    return 'unknown';
  }

  private updateCoverage(test: TestCase) {
    const title = test.title.toLowerCase();
    
    // Track user journey coverage
    if (title.includes('journey') || title.includes('flow') || title.includes('workflow')) {
      this.report.coverage.userJourneys++;
    }
    
    // Track API endpoint coverage
    if (title.includes('api') || title.includes('endpoint') || title.includes('request')) {
      this.report.coverage.apiEndpoints++;
    }
    
    // Track component coverage
    if (title.includes('component') || title.includes('dashboard') || title.includes('modal')) {
      this.report.coverage.components++;
    }
  }

  private async generateDetailedReport() {
    const reportPath = path.join('test-results', 'e2e-detailed-report.json');
    
    try {
      await fs.mkdir('test-results', { recursive: true });
      await fs.writeFile(reportPath, JSON.stringify(this.report, null, 2));
      console.log(`📊 Detailed E2E report saved to: ${reportPath}`);
    } catch (error) {
      console.error('Failed to generate detailed report:', error);
    }

    // Generate HTML report
    await this.generateHTMLReport();
  }

  private async generateHTMLReport() {
    const htmlReportPath = path.join('test-results', 'e2e-detailed-report.html');
    
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HeartConnect E2E Test Report</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
    .container { max-width: 1200px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { text-align: center; margin-bottom: 40px; }
    .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 40px; }
    .metric { background: #f8f9fa; padding: 20px; border-radius: 6px; text-align: center; }
    .metric h3 { margin: 0; color: #666; font-size: 14px; text-transform: uppercase; }
    .metric .value { font-size: 24px; font-weight: bold; margin: 10px 0; }
    .passed .value { color: #28a745; }
    .failed .value { color: #dc3545; }
    .skipped .value { color: #ffc107; }
    .suite { margin: 20px 0; border: 1px solid #ddd; border-radius: 6px; }
    .suite-header { background: #f8f9fa; padding: 15px; font-weight: bold; border-bottom: 1px solid #ddd; }
    .test { padding: 10px 15px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; }
    .test:last-child { border-bottom: none; }
    .test-status { padding: 4px 8px; border-radius: 4px; color: white; font-size: 12px; font-weight: bold; }
    .status-passed { background-color: #28a745; }
    .status-failed { background-color: #dc3545; }
    .status-skipped { background-color: #6c757d; }
    .error { color: #dc3545; font-size: 12px; margin-top: 5px; }
    .duration { color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎭 HeartConnect E2E Test Report</h1>
      <p>Generated on ${new Date().toLocaleString()}</p>
    </div>

    <div class="summary">
      <div class="metric">
        <h3>Total Tests</h3>
        <div class="value">${this.report.summary.totalTests}</div>
      </div>
      <div class="metric passed">
        <h3>Passed</h3>
        <div class="value">${this.report.summary.passed}</div>
      </div>
      <div class="metric failed">
        <h3>Failed</h3>
        <div class="value">${this.report.summary.failed}</div>
      </div>
      <div class="metric skipped">
        <h3>Skipped</h3>
        <div class="value">${this.report.summary.skipped}</div>
      </div>
      <div class="metric">
        <h3>Pass Rate</h3>
        <div class="value">${this.report.summary.passRate}</div>
      </div>
      <div class="metric">
        <h3>Duration</h3>
        <div class="value">${Math.round(this.report.summary.duration / 1000)}s</div>
      </div>
    </div>

    ${this.report.suites.map(suite => `
      <div class="suite">
        <div class="suite-header">${suite.name}</div>
        ${suite.tests.map(test => `
          <div class="test">
            <div>
              <div>${test.title}</div>
              ${test.browser ? `<div class="duration">Browser: ${test.browser}</div>` : ''}
              ${test.error ? `<div class="error">Error: ${test.error}</div>` : ''}
            </div>
            <div>
              <span class="test-status status-${test.status}">${test.status.toUpperCase()}</span>
              <div class="duration">${Math.round(test.duration)}ms</div>
            </div>
          </div>
        `).join('')}
      </div>
    `).join('')}

    <div style="margin-top: 40px;">
      <h3>Coverage Summary</h3>
      <p><strong>User Journeys:</strong> ${this.report.coverage.userJourneys} tested</p>
      <p><strong>API Endpoints:</strong> ${this.report.coverage.apiEndpoints} tested</p>
      <p><strong>Components:</strong> ${this.report.coverage.components} tested</p>
    </div>
  </div>
</body>
</html>
    `;

    try {
      await fs.writeFile(htmlReportPath, html);
      console.log(`📄 HTML report saved to: ${htmlReportPath}`);
    } catch (error) {
      console.error('Failed to generate HTML report:', error);
    }
  }

  private printSummary() {
    console.log('\n🎭 E2E Test Summary');
    console.log('====================');
    console.log(`✅ Passed: ${this.report.summary.passed}`);
    console.log(`❌ Failed: ${this.report.summary.failed}`);
    console.log(`⏭️  Skipped: ${this.report.summary.skipped}`);
    console.log(`📊 Pass Rate: ${this.report.summary.passRate}`);
    console.log(`⏱️  Duration: ${Math.round(this.report.summary.duration / 1000)}s`);
    console.log('====================\n');
  }
}

export default E2ECustomReporter;