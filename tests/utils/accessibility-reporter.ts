/**
 * Accessibility Testing Reporter
 * Generates comprehensive accessibility test reports with metrics and recommendations
 */

import fs from 'fs/promises';
import path from 'path';

export interface AccessibilityTestResult {
  testType: string;
  guideline: string;
  status: 'PASS' | 'FAIL' | 'WARNING' | 'INFO';
  message: string;
  timestamp: string;
  details?: any;
  recommendations?: string[];
}

export interface ContrastFailure {
  element: string;
  ratio: number;
  colors: {
    text: string;
    background: string;
  };
  recommendations: string[];
}

export interface AxeResult {
  violations: any[];
  passes: any[];
  incomplete: any[];
  inapplicable: any[];
}

export class AccessibilityReporter {
  private results: AccessibilityTestResult[] = [];
  private startTime: Date;
  private reportDir: string;

  constructor() {
    this.startTime = new Date();
    this.reportDir = path.join(process.cwd(), 'accessibility-reports');
  }

  async initialize(): Promise<void> {
    try {
      await fs.mkdir(this.reportDir, { recursive: true });
    } catch (error) {
      console.error('Failed to create report directory:', error);
    }
  }

  async logResult(
    guideline: string,
    status: 'PASS' | 'FAIL' | 'WARNING' | 'INFO',
    message: string,
    details?: any,
    recommendations?: string[]
  ): Promise<void> {
    const result: AccessibilityTestResult = {
      testType: 'WCAG Compliance',
      guideline,
      status,
      message,
      timestamp: new Date().toISOString(),
      details,
      recommendations
    };

    this.results.push(result);
  }

  async logScreenReaderTest(
    screenReader: string,
    testType: string,
    status: 'PASS' | 'FAIL' | 'WARNING' | 'INFO',
    message?: string
  ): Promise<void> {
    const result: AccessibilityTestResult = {
      testType: 'Screen Reader Compatibility',
      guideline: `${screenReader} - ${testType}`,
      status,
      message: message || `${testType} test completed`,
      timestamp: new Date().toISOString()
    };

    this.results.push(result);
  }

  async logKeyboardTest(
    testType: string,
    status: 'PASS' | 'FAIL' | 'WARNING' | 'INFO',
    message: string,
    recommendations?: string[]
  ): Promise<void> {
    const result: AccessibilityTestResult = {
      testType: 'Keyboard Navigation',
      guideline: testType,
      status,
      message,
      timestamp: new Date().toISOString(),
      recommendations
    };

    this.results.push(result);
  }

  async logContrastTest(
    testType: string,
    status: 'PASS' | 'FAIL' | 'WARNING' | 'INFO',
    message: string,
    details?: any
  ): Promise<void> {
    const result: AccessibilityTestResult = {
      testType: 'Color Contrast',
      guideline: testType,
      status,
      message,
      timestamp: new Date().toISOString(),
      details
    };

    this.results.push(result);
  }

  async logContrastFailures(
    testType: string,
    failures: Array<{element: string, ratio: number, colors: any}>
  ): Promise<void> {
    const contrastFailures: ContrastFailure[] = failures.map(failure => ({
      element: failure.element,
      ratio: failure.ratio,
      colors: failure.colors,
      recommendations: this.generateContrastRecommendations(failure.ratio)
    }));

    const result: AccessibilityTestResult = {
      testType: 'Color Contrast',
      guideline: testType,
      status: 'FAIL',
      message: `${failures.length} elements failed contrast requirements`,
      timestamp: new Date().toISOString(),
      details: { failures: contrastFailures }
    };

    this.results.push(result);
  }

  async logColorBlindTest(
    colorBlindType: string,
    status: 'PASS' | 'FAIL' | 'WARNING' | 'INFO',
    message: string
  ): Promise<void> {
    const result: AccessibilityTestResult = {
      testType: 'Color Blind Accessibility',
      guideline: colorBlindType,
      status,
      message,
      timestamp: new Date().toISOString()
    };

    this.results.push(result);
  }

  async logHighContrastTest(
    testType: string,
    status: 'PASS' | 'FAIL' | 'WARNING' | 'INFO',
    message: string
  ): Promise<void> {
    const result: AccessibilityTestResult = {
      testType: 'High Contrast Mode',
      guideline: testType,
      status,
      message,
      timestamp: new Date().toISOString()
    };

    this.results.push(result);
  }

  async logAxeResults(pagePath: string, axeResults: AxeResult): Promise<void> {
    if (axeResults.violations.length > 0) {
      for (const violation of axeResults.violations) {
        const result: AccessibilityTestResult = {
          testType: 'Automated Scanning (axe-core)',
          guideline: `${violation.id} (${violation.impact})`,
          status: 'FAIL',
          message: violation.description,
          timestamp: new Date().toISOString(),
          details: {
            page: pagePath,
            help: violation.help,
            helpUrl: violation.helpUrl,
            nodes: violation.nodes.length,
            tags: violation.tags
          },
          recommendations: [violation.help]
        };

        this.results.push(result);
      }
    }

    // Log passes and incomplete for reference
    const summaryResult: AccessibilityTestResult = {
      testType: 'Automated Scanning (axe-core)',
      guideline: `Page Scan: ${pagePath}`,
      status: axeResults.violations.length > 0 ? 'FAIL' : 'PASS',
      message: `${axeResults.violations.length} violations, ${axeResults.passes.length} passes, ${axeResults.incomplete.length} incomplete`,
      timestamp: new Date().toISOString(),
      details: {
        violations: axeResults.violations.length,
        passes: axeResults.passes.length,
        incomplete: axeResults.incomplete.length,
        inapplicable: axeResults.inapplicable.length
      }
    };

    this.results.push(summaryResult);
  }

  async logComponentResults(componentName: string, axeResults: AxeResult): Promise<void> {
    const result: AccessibilityTestResult = {
      testType: 'Component Accessibility',
      guideline: componentName,
      status: axeResults.violations.length > 0 ? 'FAIL' : 'PASS',
      message: `Component scan: ${axeResults.violations.length} violations found`,
      timestamp: new Date().toISOString(),
      details: {
        violations: axeResults.violations,
        passes: axeResults.passes.length,
        incomplete: axeResults.incomplete.length
      }
    };

    this.results.push(result);
  }

  private generateContrastRecommendations(currentRatio: number): string[] {
    const recommendations: string[] = [];

    if (currentRatio < 3.0) {
      recommendations.push('Increase contrast significantly - current ratio is below minimum standards');
      recommendations.push('Consider using darker text colors or lighter background colors');
    } else if (currentRatio < 4.5) {
      recommendations.push('Increase contrast for AA compliance - ratio should be at least 4.5:1');
      recommendations.push('Adjust text or background color to improve readability');
    } else if (currentRatio < 7.0) {
      recommendations.push('Consider enhancing contrast for AAA compliance (7:1 ratio)');
    }

    recommendations.push('Test with actual users who have visual impairments');
    recommendations.push('Use color contrast tools to validate changes');

    return recommendations;
  }

  async generateReport(): Promise<void> {
    const reportData = {
      summary: this.generateSummary(),
      testResults: this.results,
      recommendations: this.generateRecommendations(),
      metadata: {
        startTime: this.startTime.toISOString(),
        endTime: new Date().toISOString(),
        duration: Date.now() - this.startTime.getTime(),
        totalTests: this.results.length
      }
    };

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const reportPath = path.join(this.reportDir, `accessibility-report-${timestamp}.json`);

    try {
      await fs.writeFile(reportPath, JSON.stringify(reportData, null, 2));
      console.log(`Accessibility report generated: ${reportPath}`);
    } catch (error) {
      console.error('Failed to write accessibility report:', error);
    }

    // Generate HTML report
    await this.generateHTMLReport(reportData, timestamp);
  }

  private generateSummary(): any {
    const summary = {
      totalTests: this.results.length,
      passed: this.results.filter(r => r.status === 'PASS').length,
      failed: this.results.filter(r => r.status === 'FAIL').length,
      warnings: this.results.filter(r => r.status === 'WARNING').length,
      info: this.results.filter(r => r.status === 'INFO').length,
      byTestType: {} as Record<string, any>
    };

    // Group by test type
    for (const result of this.results) {
      if (!summary.byTestType[result.testType]) {
        summary.byTestType[result.testType] = {
          total: 0,
          passed: 0,
          failed: 0,
          warnings: 0,
          info: 0
        };
      }

      summary.byTestType[result.testType].total++;
      summary.byTestType[result.testType][result.status.toLowerCase()]++;
    }

    return summary;
  }

  private generateRecommendations(): string[] {
    const recommendations: string[] = [];
    const failedResults = this.results.filter(r => r.status === 'FAIL');

    if (failedResults.length > 0) {
      recommendations.push('Address all FAIL status items immediately for WCAG compliance');
      
      const contrastFailures = failedResults.filter(r => r.testType === 'Color Contrast');
      if (contrastFailures.length > 0) {
        recommendations.push('Review and fix color contrast ratios across the application');
      }

      const keyboardFailures = failedResults.filter(r => r.testType === 'Keyboard Navigation');
      if (keyboardFailures.length > 0) {
        recommendations.push('Ensure all interactive elements are keyboard accessible');
      }

      const screenReaderFailures = failedResults.filter(r => r.testType === 'Screen Reader Compatibility');
      if (screenReaderFailures.length > 0) {
        recommendations.push('Test with actual screen reader software and users');
      }
    }

    const warningResults = this.results.filter(r => r.status === 'WARNING');
    if (warningResults.length > 0) {
      recommendations.push('Review WARNING items for potential accessibility improvements');
    }

    recommendations.push('Conduct regular accessibility audits with disabled users');
    recommendations.push('Implement accessibility testing in CI/CD pipeline');
    recommendations.push('Provide accessibility training for development team');

    return recommendations;
  }

  private async generateHTMLReport(reportData: any, timestamp: string): Promise<void> {
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HeartConnect Accessibility Report</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            line-height: 1.6;
            color: #333;
        }
        .header {
            border-bottom: 2px solid #007acc;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin: 20px 0;
        }
        .summary-card {
            border: 1px solid #ddd;
            border-radius: 8px;
            padding: 15px;
            text-align: center;
        }
        .status-pass { background-color: #d4edda; border-color: #c3e6cb; }
        .status-fail { background-color: #f8d7da; border-color: #f5c6cb; }
        .status-warning { background-color: #fff3cd; border-color: #ffeaa7; }
        .status-info { background-color: #d1ecf1; border-color: #bee5eb; }
        .test-result {
            margin: 15px 0;
            border: 1px solid #ddd;
            border-radius: 5px;
            padding: 15px;
        }
        .result-header {
            display: flex;
            justify-content: between;
            align-items: center;
            margin-bottom: 10px;
        }
        .status-badge {
            padding: 3px 8px;
            border-radius: 3px;
            font-weight: bold;
            color: white;
        }
        .badge-pass { background-color: #28a745; }
        .badge-fail { background-color: #dc3545; }
        .badge-warning { background-color: #ffc107; color: #212529; }
        .badge-info { background-color: #17a2b8; }
        .recommendations {
            background-color: #f8f9fa;
            border-left: 4px solid #007acc;
            padding: 15px;
            margin: 20px 0;
        }
        .collapsible {
            cursor: pointer;
            padding: 10px;
            background-color: #f1f1f1;
            border: none;
            width: 100%;
            text-align: left;
            outline: none;
        }
        .collapsible:hover { background-color: #ddd; }
        .content {
            padding: 0 15px;
            display: none;
            background-color: white;
        }
        .content.active { display: block; }
    </style>
</head>
<body>
    <div class="header">
        <h1>HeartConnect Accessibility Report</h1>
        <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
        <p><strong>Duration:</strong> ${Math.round(reportData.metadata.duration / 1000)}s</p>
    </div>

    <div class="summary-grid">
        <div class="summary-card status-pass">
            <h3>${reportData.summary.passed}</h3>
            <p>Passed</p>
        </div>
        <div class="summary-card status-fail">
            <h3>${reportData.summary.failed}</h3>
            <p>Failed</p>
        </div>
        <div class="summary-card status-warning">
            <h3>${reportData.summary.warnings}</h3>
            <p>Warnings</p>
        </div>
        <div class="summary-card status-info">
            <h3>${reportData.summary.info}</h3>
            <p>Info</p>
        </div>
    </div>

    <div class="recommendations">
        <h3>Key Recommendations</h3>
        <ul>
            ${reportData.recommendations.map((rec: string) => `<li>${rec}</li>`).join('')}
        </ul>
    </div>

    <h2>Test Results by Type</h2>
    ${Object.entries(reportData.summary.byTestType).map(([testType, stats]: [string, any]) => `
        <button class="collapsible">${testType} (${stats.total} tests)</button>
        <div class="content">
            <div class="summary-grid">
                <div class="summary-card status-pass">
                    <strong>${stats.passed}</strong> Passed
                </div>
                <div class="summary-card status-fail">
                    <strong>${stats.failed}</strong> Failed
                </div>
                <div class="summary-card status-warning">
                    <strong>${stats.warnings}</strong> Warnings
                </div>
                <div class="summary-card status-info">
                    <strong>${stats.info}</strong> Info
                </div>
            </div>
            ${reportData.testResults
              .filter((result: AccessibilityTestResult) => result.testType === testType)
              .map((result: AccessibilityTestResult) => `
                <div class="test-result">
                    <div class="result-header">
                        <strong>${result.guideline}</strong>
                        <span class="status-badge badge-${result.status.toLowerCase()}">${result.status}</span>
                    </div>
                    <p>${result.message}</p>
                    ${result.details ? `<pre>${JSON.stringify(result.details, null, 2)}</pre>` : ''}
                    ${result.recommendations ? `
                        <div class="recommendations">
                            <strong>Recommendations:</strong>
                            <ul>${result.recommendations.map(rec => `<li>${rec}</li>`).join('')}</ul>
                        </div>
                    ` : ''}
                </div>
              `).join('')}
        </div>
    `).join('')}

    <script>
        document.querySelectorAll('.collapsible').forEach(button => {
            button.addEventListener('click', function() {
                const content = this.nextElementSibling;
                content.classList.toggle('active');
            });
        });
    </script>
</body>
</html>
    `;

    const htmlPath = path.join(this.reportDir, `accessibility-report-${timestamp}.html`);
    
    try {
      await fs.writeFile(htmlPath, htmlContent);
      console.log(`HTML accessibility report generated: ${htmlPath}`);
    } catch (error) {
      console.error('Failed to write HTML accessibility report:', error);
    }
  }
}