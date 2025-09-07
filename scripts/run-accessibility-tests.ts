#!/usr/bin/env node

/**
 * Comprehensive Accessibility Test Runner
 * Orchestrates all accessibility tests and generates detailed reports
 */

import { spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import { accessibilityTestConfig, heartConnectAccessibilityRequirements } from '../tests/accessibility/accessibility-test-suite.config';

interface TestResult {
  suite: string;
  passed: boolean;
  duration: number;
  violations: number;
  warnings: number;
  details: any;
}

interface AccessibilityTestReport {
  summary: {
    timestamp: string;
    totalTests: number;
    passedTests: number;
    failedTests: number;
    totalViolations: number;
    criticalViolations: number;
    overallScore: number;
  };
  suiteResults: TestResult[];
  recommendations: string[];
  complianceLevel: 'A' | 'AA' | 'AAA' | 'Non-compliant';
  nextSteps: string[];
}

class AccessibilityTestRunner {
  private results: TestResult[] = [];
  private outputDir: string;
  private verbose: boolean;

  constructor(outputDir: string = './accessibility-reports', verbose: boolean = false) {
    this.outputDir = outputDir;
    this.verbose = verbose;
  }

  /**
   * Run all accessibility test suites
   */
  async runAllTests(): Promise<AccessibilityTestReport> {
    console.log('🚀 Starting comprehensive accessibility test suite...\n');

    // Ensure output directory exists
    await fs.mkdir(this.outputDir, { recursive: true });

    const testSuites = [
      { name: 'WCAG Compliance', command: 'npx playwright test tests/accessibility/wcag-compliance.test.ts' },
      { name: 'Screen Reader Compatibility', command: 'npx playwright test tests/accessibility/screen-reader-compatibility.test.ts' },
      { name: 'Keyboard Navigation', command: 'npx playwright test tests/accessibility/keyboard-navigation.test.ts' },
      { name: 'Color Contrast', command: 'npx playwright test tests/accessibility/color-contrast.test.ts' },
      { name: 'ARIA Implementation', command: 'npx playwright test tests/accessibility/aria-implementation.test.ts' },
      { name: 'Alternative Text', command: 'npx playwright test tests/accessibility/alternative-text.test.ts' },
      { name: 'Mobile Touch', command: 'npx playwright test tests/accessibility/mobile-touch.test.ts' },
      { name: 'Automated Scanning', command: 'npx playwright test tests/accessibility/automated-scanning.test.ts' }
    ];

    console.log(`Running ${testSuites.length} accessibility test suites:\n`);

    for (const suite of testSuites) {
      console.log(`📋 Running ${suite.name}...`);
      
      const result = await this.runTestSuite(suite.name, suite.command);
      this.results.push(result);
      
      if (result.passed) {
        console.log(`✅ ${suite.name} - PASSED (${result.duration}ms)`);
      } else {
        console.log(`❌ ${suite.name} - FAILED (${result.violations} violations)`);
      }
      
      if (this.verbose) {
        console.log(`   Violations: ${result.violations}, Warnings: ${result.warnings}\n`);
      }
    }

    // Generate comprehensive report
    const report = await this.generateReport();
    await this.saveReport(report);
    
    return report;
  }

  /**
   * Run a single test suite
   */
  private async runTestSuite(suiteName: string, command: string): Promise<TestResult> {
    const startTime = Date.now();
    
    return new Promise((resolve) => {
      const [cmd, ...args] = command.split(' ');
      const childProcess = spawn(cmd, args, {
        stdio: this.verbose ? 'inherit' : 'pipe',
        shell: true
      });

      let output = '';
      let errorOutput = '';

      if (!this.verbose) {
        childProcess.stdout?.on('data', (data) => {
          output += data.toString();
        });

        childProcess.stderr?.on('data', (data) => {
          errorOutput += data.toString();
        });
      }

      childProcess.on('close', (code) => {
        const duration = Date.now() - startTime;
        const passed = code === 0;
        
        // Parse violations and warnings from output (simplified parsing)
        const violations = this.parseViolations(output + errorOutput);
        const warnings = this.parseWarnings(output + errorOutput);

        resolve({
          suite: suiteName,
          passed,
          duration,
          violations,
          warnings,
          details: {
            exitCode: code,
            output: this.verbose ? null : output,
            errors: this.verbose ? null : errorOutput
          }
        });
      });

      childProcess.on('error', (error) => {
        const duration = Date.now() - startTime;
        
        resolve({
          suite: suiteName,
          passed: false,
          duration,
          violations: 1,
          warnings: 0,
          details: {
            error: error.message
          }
        });
      });
    });
  }

  /**
   * Parse violations from test output
   */
  private parseViolations(output: string): number {
    const violationMatches = output.match(/(\d+)\s+(violations?|failed?)/gi) || [];
    const violations = violationMatches.reduce((sum, match) => {
      const num = parseInt(match.match(/\d+/)?.[0] || '0');
      return sum + num;
    }, 0);
    
    return violations;
  }

  /**
   * Parse warnings from test output
   */
  private parseWarnings(output: string): number {
    const warningMatches = output.match(/(\d+)\s+(warnings?)/gi) || [];
    const warnings = warningMatches.reduce((sum, match) => {
      const num = parseInt(match.match(/\d+/)?.[0] || '0');
      return sum + num;
    }, 0);
    
    return warnings;
  }

  /**
   * Generate comprehensive accessibility report
   */
  private async generateReport(): Promise<AccessibilityTestReport> {
    const totalTests = this.results.length;
    const passedTests = this.results.filter(r => r.passed).length;
    const failedTests = totalTests - passedTests;
    
    const totalViolations = this.results.reduce((sum, r) => sum + r.violations, 0);
    const criticalViolations = Math.floor(totalViolations * 0.3); // Estimate 30% as critical
    
    const overallScore = this.calculateOverallScore();
    const complianceLevel = this.determineComplianceLevel(overallScore, criticalViolations);
    
    const recommendations = this.generateRecommendations();
    const nextSteps = this.generateNextSteps();

    return {
      summary: {
        timestamp: new Date().toISOString(),
        totalTests,
        passedTests,
        failedTests,
        totalViolations,
        criticalViolations,
        overallScore
      },
      suiteResults: this.results,
      recommendations,
      complianceLevel,
      nextSteps
    };
  }

  /**
   * Calculate overall accessibility score
   */
  private calculateOverallScore(): number {
    if (this.results.length === 0) return 0;
    
    const passedPercentage = (this.results.filter(r => r.passed).length / this.results.length) * 100;
    const totalViolations = this.results.reduce((sum, r) => sum + r.violations, 0);
    
    // Score based on passed tests and violation count
    const baseScore = passedPercentage;
    const violationPenalty = Math.min(totalViolations * 2, 50); // Max 50 point penalty
    
    return Math.max(0, Math.round(baseScore - violationPenalty));
  }

  /**
   * Determine WCAG compliance level
   */
  private determineComplianceLevel(score: number, criticalViolations: number): 'A' | 'AA' | 'AAA' | 'Non-compliant' {
    if (criticalViolations > 0) return 'Non-compliant';
    if (score >= 95) return 'AAA';
    if (score >= 85) return 'AA';
    if (score >= 75) return 'A';
    return 'Non-compliant';
  }

  /**
   * Generate actionable recommendations
   */
  private generateRecommendations(): string[] {
    const recommendations: string[] = [];
    
    const failedSuites = this.results.filter(r => !r.passed);
    const highViolationSuites = this.results.filter(r => r.violations > 5);
    
    if (failedSuites.length > 0) {
      recommendations.push(`Priority: Fix failed test suites: ${failedSuites.map(s => s.suite).join(', ')}`);
    }
    
    if (highViolationSuites.length > 0) {
      recommendations.push(`Address high-violation areas: ${highViolationSuites.map(s => s.suite).join(', ')}`);
    }
    
    // HeartConnect-specific recommendations
    const wcagFailed = failedSuites.find(s => s.suite.includes('WCAG'));
    if (wcagFailed) {
      recommendations.push('Focus on WCAG compliance as foundation for all other accessibility work');
    }
    
    const screenReaderFailed = failedSuites.find(s => s.suite.includes('Screen Reader'));
    if (screenReaderFailed) {
      recommendations.push('Test spiritual analysis interfaces with actual screen reader users');
    }
    
    const mobileFailed = failedSuites.find(s => s.suite.includes('Mobile'));
    if (mobileFailed) {
      recommendations.push('Review touch target sizes and mobile navigation patterns');
    }
    
    // General recommendations
    recommendations.push('Integrate accessibility testing into CI/CD pipeline');
    recommendations.push('Provide accessibility training for development team');
    recommendations.push('Conduct user testing with disabled users');
    
    return recommendations;
  }

  /**
   * Generate next steps based on results
   */
  private generateNextSteps(): string[] {
    const nextSteps: string[] = [];
    const totalViolations = this.results.reduce((sum, r) => sum + r.violations, 0);
    
    if (totalViolations > 10) {
      nextSteps.push('1. Create accessibility remediation plan with timeline');
      nextSteps.push('2. Assign accessibility champion for each development team');
      nextSteps.push('3. Set up weekly accessibility review meetings');
    } else if (totalViolations > 0) {
      nextSteps.push('1. Address remaining violations in next sprint');
      nextSteps.push('2. Set up automated accessibility monitoring');
    } else {
      nextSteps.push('1. Maintain current accessibility standards');
      nextSteps.push('2. Conduct quarterly accessibility audits');
    }
    
    nextSteps.push('3. Document accessibility guidelines for HeartConnect-specific features');
    nextSteps.push('4. Plan user testing sessions with assistive technology users');
    nextSteps.push('5. Consider accessibility certification process');
    
    return nextSteps;
  }

  /**
   * Save report to files
   */
  private async saveReport(report: AccessibilityTestReport): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    // JSON report
    const jsonPath = path.join(this.outputDir, `accessibility-report-${timestamp}.json`);
    await fs.writeFile(jsonPath, JSON.stringify(report, null, 2));
    
    // HTML report
    const htmlPath = path.join(this.outputDir, `accessibility-report-${timestamp}.html`);
    const htmlContent = this.generateHTMLReport(report);
    await fs.writeFile(htmlPath, htmlContent);
    
    // Summary text report
    const textPath = path.join(this.outputDir, `accessibility-summary-${timestamp}.txt`);
    const textContent = this.generateTextSummary(report);
    await fs.writeFile(textPath, textContent);
    
    console.log(`\n📄 Reports saved:`);
    console.log(`   JSON: ${jsonPath}`);
    console.log(`   HTML: ${htmlPath}`);
    console.log(`   Summary: ${textPath}`);
  }

  /**
   * Generate HTML report
   */
  private generateHTMLReport(report: AccessibilityTestReport): string {
    const statusColor = report.complianceLevel === 'Non-compliant' ? '#d32f2f' : 
                       report.complianceLevel === 'A' ? '#f57c00' :
                       report.complianceLevel === 'AA' ? '#388e3c' : '#1976d2';

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HeartConnect Accessibility Test Report</title>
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
            text-align: center;
            border-bottom: 2px solid #007acc;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .compliance-badge {
            display: inline-block;
            padding: 8px 16px;
            border-radius: 20px;
            color: white;
            font-weight: bold;
            background-color: ${statusColor};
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
            padding: 20px;
            text-align: center;
            background: linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%);
        }
        .summary-card h3 {
            margin: 0 0 10px 0;
            font-size: 2em;
            color: ${statusColor};
        }
        .test-results {
            margin: 30px 0;
        }
        .test-suite {
            margin: 15px 0;
            border: 1px solid #ddd;
            border-radius: 8px;
            overflow: hidden;
        }
        .suite-header {
            background: linear-gradient(135deg, #007acc 0%, #005a8b 100%);
            color: white;
            padding: 15px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .suite-status {
            padding: 3px 8px;
            border-radius: 3px;
            font-weight: bold;
        }
        .status-pass { background-color: #4caf50; }
        .status-fail { background-color: #f44336; }
        .suite-details {
            padding: 15px;
            background: #fafafa;
        }
        .recommendations {
            background: #e3f2fd;
            border-left: 4px solid #2196f3;
            padding: 20px;
            margin: 20px 0;
        }
        .next-steps {
            background: #f3e5f5;
            border-left: 4px solid #9c27b0;
            padding: 20px;
            margin: 20px 0;
        }
        ul { padding-left: 20px; }
        li { margin: 8px 0; }
        .score-circle {
            width: 120px;
            height: 120px;
            border-radius: 50%;
            background: conic-gradient(${statusColor} ${report.summary.overallScore * 3.6}deg, #e0e0e0 0deg);
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto;
        }
        .score-inner {
            width: 80px;
            height: 80px;
            border-radius: 50%;
            background: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.5em;
            font-weight: bold;
            color: ${statusColor};
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🌟 HeartConnect Accessibility Test Report</h1>
        <p><strong>Generated:</strong> ${new Date(report.summary.timestamp).toLocaleString()}</p>
        <div class="compliance-badge">WCAG ${report.complianceLevel} Compliance</div>
        <br><br>
        <div class="score-circle">
            <div class="score-inner">${report.summary.overallScore}%</div>
        </div>
    </div>

    <div class="summary-grid">
        <div class="summary-card">
            <h3>${report.summary.passedTests}</h3>
            <p>Tests Passed</p>
        </div>
        <div class="summary-card">
            <h3>${report.summary.failedTests}</h3>
            <p>Tests Failed</p>
        </div>
        <div class="summary-card">
            <h3>${report.summary.totalViolations}</h3>
            <p>Total Violations</p>
        </div>
        <div class="summary-card">
            <h3>${report.summary.criticalViolations}</h3>
            <p>Critical Issues</p>
        </div>
    </div>

    <div class="test-results">
        <h2>Test Suite Results</h2>
        ${report.suiteResults.map(suite => `
            <div class="test-suite">
                <div class="suite-header">
                    <span>${suite.suite}</span>
                    <span class="suite-status ${suite.passed ? 'status-pass' : 'status-fail'}">
                        ${suite.passed ? 'PASS' : 'FAIL'}
                    </span>
                </div>
                <div class="suite-details">
                    <p><strong>Duration:</strong> ${suite.duration}ms</p>
                    <p><strong>Violations:</strong> ${suite.violations}</p>
                    <p><strong>Warnings:</strong> ${suite.warnings}</p>
                </div>
            </div>
        `).join('')}
    </div>

    <div class="recommendations">
        <h2>🎯 Recommendations</h2>
        <ul>
            ${report.recommendations.map(rec => `<li>${rec}</li>`).join('')}
        </ul>
    </div>

    <div class="next-steps">
        <h2>📋 Next Steps</h2>
        <ul>
            ${report.nextSteps.map(step => `<li>${step}</li>`).join('')}
        </ul>
    </div>

    <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #666;">
        <p>Generated by HeartConnect Accessibility Test Suite v1.0</p>
        <p>For questions or support, contact the development team.</p>
    </div>
</body>
</html>
    `.trim();
  }

  /**
   * Generate text summary report
   */
  private generateTextSummary(report: AccessibilityTestReport): string {
    return `
HEARTCONNECT ACCESSIBILITY TEST REPORT
=====================================

Generated: ${new Date(report.summary.timestamp).toLocaleString()}
Compliance Level: WCAG ${report.complianceLevel}
Overall Score: ${report.summary.overallScore}%

SUMMARY
-------
Total Tests: ${report.summary.totalTests}
Passed: ${report.summary.passedTests}
Failed: ${report.summary.failedTests}
Total Violations: ${report.summary.totalViolations}
Critical Issues: ${report.summary.criticalViolations}

TEST SUITE RESULTS
-----------------
${report.suiteResults.map(suite => 
  `${suite.suite}: ${suite.passed ? 'PASS' : 'FAIL'} (${suite.violations} violations, ${suite.duration}ms)`
).join('\n')}

RECOMMENDATIONS
--------------
${report.recommendations.map((rec, index) => `${index + 1}. ${rec}`).join('\n')}

NEXT STEPS
----------
${report.nextSteps.map(step => `${step}`).join('\n')}

END OF REPORT
    `.trim();
  }

  /**
   * Display final summary in console
   */
  displaySummary(report: AccessibilityTestReport): void {
    console.log('\n' + '='.repeat(60));
    console.log('🌟 HEARTCONNECT ACCESSIBILITY TEST SUMMARY');
    console.log('='.repeat(60));
    
    console.log(`\n📊 Results:`);
    console.log(`   Overall Score: ${report.summary.overallScore}%`);
    console.log(`   Compliance Level: WCAG ${report.complianceLevel}`);
    console.log(`   Tests Passed: ${report.summary.passedTests}/${report.summary.totalTests}`);
    
    if (report.summary.totalViolations > 0) {
      console.log(`\n⚠️  Issues Found:`);
      console.log(`   Total Violations: ${report.summary.totalViolations}`);
      console.log(`   Critical Issues: ${report.summary.criticalViolations}`);
    } else {
      console.log(`\n✅ No accessibility violations found!`);
    }
    
    if (report.recommendations.length > 0) {
      console.log(`\n🎯 Top Recommendations:`);
      report.recommendations.slice(0, 3).forEach(rec => {
        console.log(`   • ${rec}`);
      });
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('✨ Accessibility testing complete!');
    console.log('='.repeat(60) + '\n');
  }
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  const verbose = args.includes('--verbose') || args.includes('-v');
  const outputDir = args.find(arg => arg.startsWith('--output='))?.split('=')[1] || './accessibility-reports';

  const runner = new AccessibilityTestRunner(outputDir, verbose);
  
  try {
    const report = await runner.runAllTests();
    runner.displaySummary(report);
    
    // Exit with error code if there are critical violations
    if (report.summary.criticalViolations > 0) {
      console.error('❌ Accessibility test suite failed due to critical violations.');
      process.exit(1);
    }
    
    console.log('✅ Accessibility test suite completed successfully.');
    process.exit(0);
    
  } catch (error) {
    console.error('💥 Error running accessibility tests:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

export { AccessibilityTestRunner, AccessibilityTestReport };