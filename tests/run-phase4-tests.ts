#!/usr/bin/env ts-node

/**
 * Phase 4 Testing Suite Runner
 * 
 * Comprehensive test runner for Phase 4 monitoring and progress systems.
 * Executes all test categories in sequence with detailed reporting.
 */

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

interface TestResult {
  category: string;
  testFile: string;
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
  coverage?: {
    statements: number;
    branches: number;
    functions: number;
    lines: number;
  };
  errors: string[];
}

interface TestSuiteResult {
  totalTests: number;
  totalPassed: number;
  totalFailed: number;
  totalSkipped: number;
  totalDuration: number;
  overallCoverage: {
    statements: number;
    branches: number;
    functions: number;
    lines: number;
  };
  results: TestResult[];
  timestamp: Date;
}

class Phase4TestRunner {
  private testCategories = [
    {
      category: 'Progress Tracking',
      file: 'progress/progress-tracking.test.ts',
      description: 'Progress tracking algorithm accuracy and trend analysis'
    },
    {
      category: 'Regression Detection', 
      file: 'regression/detection-algorithms.test.ts',
      description: 'Regression detection sensitivity, specificity, and pattern recognition'
    },
    {
      category: 'Adaptive Planning',
      file: 'adaptive/plan-management.test.ts', 
      description: 'Adaptive plan modification logic and effectiveness evaluation'
    },
    {
      category: 'Comparative Analytics',
      file: 'analytics/comparative-analysis.test.ts',
      description: 'Privacy-preserving comparative analysis and peer benchmarking'
    },
    {
      category: 'Real-time Performance',
      file: 'performance/real-time-monitoring.test.ts',
      description: 'Real-time monitoring performance, scalability, and load testing'
    },
    {
      category: 'Privacy & Anonymization',
      file: 'privacy/anonymization.test.ts',
      description: 'Data anonymization, privacy compliance, and GDPR validation'
    },
    {
      category: 'AI/ML Validation',
      file: 'fixtures/ai-model-validation.test.ts',
      description: 'AI/ML model accuracy, bias detection, and explainability'
    },
    {
      category: 'Integration Workflows',
      file: 'integration/monitoring-workflows.test.ts',
      description: 'End-to-end monitoring workflow integration and system validation'
    }
  ];

  private testsDir = path.join(process.cwd(), 'tests');
  private outputDir = path.join(this.testsDir, 'reports');

  constructor() {
    // Ensure output directory exists
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  async runAllTests(): Promise<TestSuiteResult> {
    console.log('🚀 Starting Phase 4 Comprehensive Testing Suite');
    console.log('='.repeat(60));
    console.log(`📅 Started at: ${new Date().toISOString()}`);
    console.log(`📁 Tests directory: ${this.testsDir}`);
    console.log(`📊 Output directory: ${this.outputDir}`);
    console.log('='.repeat(60));

    const startTime = Date.now();
    const results: TestResult[] = [];
    let totalPassed = 0;
    let totalFailed = 0;
    let totalSkipped = 0;

    // Run each test category
    for (const testCategory of this.testCategories) {
      console.log(`\n🧪 Running ${testCategory.category}...`);
      console.log(`📝 ${testCategory.description}`);
      
      const result = await this.runTestCategory(testCategory);
      results.push(result);
      
      totalPassed += result.passed;
      totalFailed += result.failed;
      totalSkipped += result.skipped;

      this.printTestResult(result);
    }

    const totalDuration = Date.now() - startTime;
    const totalTests = totalPassed + totalFailed + totalSkipped;

    // Calculate overall coverage
    const overallCoverage = this.calculateOverallCoverage(results);

    const suiteResult: TestSuiteResult = {
      totalTests,
      totalPassed,
      totalFailed,
      totalSkipped,
      totalDuration,
      overallCoverage,
      results,
      timestamp: new Date()
    };

    // Generate reports
    await this.generateReports(suiteResult);
    this.printSummary(suiteResult);

    return suiteResult;
  }

  private async runTestCategory(testCategory: any): Promise<TestResult> {
    const testFile = path.join(this.testsDir, testCategory.file);
    const startTime = Date.now();
    
    let passed = 0;
    let failed = 0;
    let skipped = 0;
    let coverage: any = undefined;
    const errors: string[] = [];

    try {
      // Check if test file exists
      if (!fs.existsSync(testFile)) {
        throw new Error(`Test file not found: ${testFile}`);
      }

      // Run Jest on the specific test file with coverage
      const jestCommand = [
        'npx jest',
        `"${testFile}"`,
        '--coverage',
        '--coverageReporters=json',
        '--coverageDirectory=coverage/temp',
        '--verbose',
        '--json'
      ].join(' ');

      const output = execSync(jestCommand, { 
        cwd: process.cwd(),
        encoding: 'utf8',
        timeout: 300000 // 5 minutes timeout
      });

      // Parse Jest JSON output
      const jestResult = JSON.parse(output);
      
      if (jestResult.testResults && jestResult.testResults.length > 0) {
        const testResult = jestResult.testResults[0];
        passed = testResult.numPassingTests || 0;
        failed = testResult.numFailingTests || 0;
        skipped = testResult.numSkippedTests || 0;

        // Extract errors if any
        if (testResult.message) {
          errors.push(testResult.message);
        }
      }

      // Read coverage data if available
      const coverageFile = path.join(process.cwd(), 'coverage/temp/coverage-final.json');
      if (fs.existsSync(coverageFile)) {
        const coverageData = JSON.parse(fs.readFileSync(coverageFile, 'utf8'));
        coverage = this.extractCoverageMetrics(coverageData);
      }

    } catch (error: any) {
      // Handle test execution errors
      failed = 1;
      errors.push(error.message || 'Unknown test execution error');
      
      console.error(`❌ Error running ${testCategory.category}:`, error.message);
    }

    const duration = Date.now() - startTime;

    return {
      category: testCategory.category,
      testFile: testCategory.file,
      passed,
      failed,
      skipped,
      duration,
      coverage,
      errors
    };
  }

  private extractCoverageMetrics(coverageData: any): any {
    // Extract overall coverage metrics from Jest coverage data
    let totalStatements = 0;
    let coveredStatements = 0;
    let totalBranches = 0;
    let coveredBranches = 0;
    let totalFunctions = 0;
    let coveredFunctions = 0;
    let totalLines = 0;
    let coveredLines = 0;

    Object.values(coverageData).forEach((fileData: any) => {
      if (fileData.s) {
        totalStatements += Object.keys(fileData.s).length;
        coveredStatements += Object.values(fileData.s).filter((hit: any) => hit > 0).length;
      }
      if (fileData.b) {
        const branches = Object.values(fileData.b).flat();
        totalBranches += branches.length;
        coveredBranches += branches.filter((hit: any) => hit > 0).length;
      }
      if (fileData.f) {
        totalFunctions += Object.keys(fileData.f).length;
        coveredFunctions += Object.values(fileData.f).filter((hit: any) => hit > 0).length;
      }
      if (fileData.l) {
        totalLines += Object.keys(fileData.l).length;
        coveredLines += Object.values(fileData.l).filter((hit: any) => hit > 0).length;
      }
    });

    return {
      statements: totalStatements > 0 ? (coveredStatements / totalStatements) * 100 : 0,
      branches: totalBranches > 0 ? (coveredBranches / totalBranches) * 100 : 0,
      functions: totalFunctions > 0 ? (coveredFunctions / totalFunctions) * 100 : 0,
      lines: totalLines > 0 ? (coveredLines / totalLines) * 100 : 0
    };
  }

  private calculateOverallCoverage(results: TestResult[]): any {
    const coverageResults = results.filter(r => r.coverage);
    
    if (coverageResults.length === 0) {
      return { statements: 0, branches: 0, functions: 0, lines: 0 };
    }

    return {
      statements: coverageResults.reduce((sum, r) => sum + r.coverage!.statements, 0) / coverageResults.length,
      branches: coverageResults.reduce((sum, r) => sum + r.coverage!.branches, 0) / coverageResults.length,
      functions: coverageResults.reduce((sum, r) => sum + r.coverage!.functions, 0) / coverageResults.length,
      lines: coverageResults.reduce((sum, r) => sum + r.coverage!.lines, 0) / coverageResults.length
    };
  }

  private printTestResult(result: TestResult): void {
    const total = result.passed + result.failed + result.skipped;
    const successRate = total > 0 ? (result.passed / total) * 100 : 0;
    const durationSeconds = (result.duration / 1000).toFixed(2);

    console.log(`   📊 Results: ${result.passed} passed, ${result.failed} failed, ${result.skipped} skipped`);
    console.log(`   ✅ Success Rate: ${successRate.toFixed(1)}%`);
    console.log(`   ⏱️  Duration: ${durationSeconds}s`);
    
    if (result.coverage) {
      console.log(`   📈 Coverage: ${result.coverage.statements.toFixed(1)}% statements, ${result.coverage.branches.toFixed(1)}% branches`);
    }
    
    if (result.errors.length > 0) {
      console.log(`   ⚠️  Errors: ${result.errors.length}`);
      result.errors.forEach((error, idx) => {
        console.log(`      ${idx + 1}. ${error.substring(0, 100)}...`);
      });
    }
  }

  private printSummary(suiteResult: TestSuiteResult): void {
    const successRate = suiteResult.totalTests > 0 ? 
      (suiteResult.totalPassed / suiteResult.totalTests) * 100 : 0;
    const durationMinutes = (suiteResult.totalDuration / 1000 / 60).toFixed(2);

    console.log('\n' + '='.repeat(60));
    console.log('📋 PHASE 4 TESTING SUITE SUMMARY');
    console.log('='.repeat(60));
    console.log(`⏰ Completed at: ${suiteResult.timestamp.toISOString()}`);
    console.log(`🕐 Total Duration: ${durationMinutes} minutes`);
    console.log(`🧪 Total Tests: ${suiteResult.totalTests}`);
    console.log(`✅ Passed: ${suiteResult.totalPassed}`);
    console.log(`❌ Failed: ${suiteResult.totalFailed}`);
    console.log(`⏭️  Skipped: ${suiteResult.totalSkipped}`);
    console.log(`📊 Success Rate: ${successRate.toFixed(1)}%`);
    
    console.log('\n📈 OVERALL COVERAGE:');
    console.log(`   Statements: ${suiteResult.overallCoverage.statements.toFixed(1)}%`);
    console.log(`   Branches: ${suiteResult.overallCoverage.branches.toFixed(1)}%`);
    console.log(`   Functions: ${suiteResult.overallCoverage.functions.toFixed(1)}%`);
    console.log(`   Lines: ${suiteResult.overallCoverage.lines.toFixed(1)}%`);

    console.log('\n🏆 CATEGORY PERFORMANCE:');
    suiteResult.results.forEach((result, idx) => {
      const total = result.passed + result.failed + result.skipped;
      const rate = total > 0 ? (result.passed / total) * 100 : 0;
      const status = rate === 100 ? '🟢' : rate >= 80 ? '🟡' : '🔴';
      console.log(`   ${status} ${result.category}: ${rate.toFixed(1)}% (${result.passed}/${total})`);
    });

    // Recommendations
    console.log('\n💡 RECOMMENDATIONS:');
    if (successRate >= 95) {
      console.log('   ✨ Excellent! All systems performing optimally.');
    } else if (successRate >= 85) {
      console.log('   👍 Good performance. Address any failing tests for optimal results.');
    } else if (successRate >= 70) {
      console.log('   ⚠️  Some issues detected. Review failing tests and improve coverage.');
    } else {
      console.log('   🚨 Critical issues detected. Immediate attention required.');
    }

    if (suiteResult.overallCoverage.statements < 80) {
      console.log('   📈 Increase test coverage to at least 80% for production readiness.');
    }

    console.log('\n📁 Detailed reports generated in: ' + this.outputDir);
    console.log('='.repeat(60));
  }

  private async generateReports(suiteResult: TestSuiteResult): Promise<void> {
    // Generate JSON report
    const jsonReport = path.join(this.outputDir, 'phase4-test-results.json');
    fs.writeFileSync(jsonReport, JSON.stringify(suiteResult, null, 2));

    // Generate HTML report
    const htmlReport = path.join(this.outputDir, 'phase4-test-report.html');
    const htmlContent = this.generateHtmlReport(suiteResult);
    fs.writeFileSync(htmlReport, htmlContent);

    // Generate CSV report for data analysis
    const csvReport = path.join(this.outputDir, 'phase4-test-metrics.csv');
    const csvContent = this.generateCsvReport(suiteResult);
    fs.writeFileSync(csvReport, csvContent);

    console.log(`\n📄 Reports generated:`);
    console.log(`   📊 JSON: ${jsonReport}`);
    console.log(`   🌐 HTML: ${htmlReport}`);  
    console.log(`   📈 CSV: ${csvReport}`);
  }

  private generateHtmlReport(suiteResult: TestSuiteResult): string {
    const successRate = suiteResult.totalTests > 0 ? 
      (suiteResult.totalPassed / suiteResult.totalTests) * 100 : 0;

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Phase 4 Testing Suite Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .header { text-align: center; color: #333; margin-bottom: 30px; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .metric { background: #f8f9fa; padding: 15px; border-radius: 6px; text-align: center; }
        .metric h3 { margin: 0 0 10px 0; color: #666; font-size: 14px; }
        .metric .value { font-size: 24px; font-weight: bold; color: #333; }
        .success { color: #28a745; }
        .warning { color: #ffc107; }
        .error { color: #dc3545; }
        .results-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        .results-table th, .results-table td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        .results-table th { background: #f8f9fa; font-weight: bold; }
        .coverage-bar { height: 20px; background: #e9ecef; border-radius: 10px; overflow: hidden; }
        .coverage-fill { height: 100%; background: linear-gradient(to right, #dc3545 0%, #ffc107 50%, #28a745 100%); transition: width 0.3s; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🧪 Phase 4 Monitoring Systems Test Report</h1>
            <p>Generated on ${suiteResult.timestamp.toLocaleString()}</p>
        </div>
        
        <div class="summary">
            <div class="metric">
                <h3>Total Tests</h3>
                <div class="value">${suiteResult.totalTests}</div>
            </div>
            <div class="metric">
                <h3>Success Rate</h3>
                <div class="value ${successRate >= 90 ? 'success' : successRate >= 70 ? 'warning' : 'error'}">${successRate.toFixed(1)}%</div>
            </div>
            <div class="metric">
                <h3>Duration</h3>
                <div class="value">${(suiteResult.totalDuration / 1000 / 60).toFixed(1)}m</div>
            </div>
            <div class="metric">
                <h3>Coverage</h3>
                <div class="value">${suiteResult.overallCoverage.statements.toFixed(1)}%</div>
            </div>
        </div>

        <h2>📊 Test Results by Category</h2>
        <table class="results-table">
            <thead>
                <tr>
                    <th>Category</th>
                    <th>Passed</th>
                    <th>Failed</th>
                    <th>Success Rate</th>
                    <th>Duration</th>
                    <th>Coverage</th>
                </tr>
            </thead>
            <tbody>
                ${suiteResult.results.map(result => {
                  const total = result.passed + result.failed + result.skipped;
                  const rate = total > 0 ? (result.passed / total) * 100 : 0;
                  const status = rate === 100 ? 'success' : rate >= 80 ? 'warning' : 'error';
                  const coverage = result.coverage ? result.coverage.statements : 0;
                  
                  return `
                    <tr>
                        <td><strong>${result.category}</strong></td>
                        <td class="success">${result.passed}</td>
                        <td class="error">${result.failed}</td>
                        <td class="${status}">${rate.toFixed(1)}%</td>
                        <td>${(result.duration / 1000).toFixed(1)}s</td>
                        <td>
                            <div class="coverage-bar">
                                <div class="coverage-fill" style="width: ${coverage}%"></div>
                            </div>
                            <small>${coverage.toFixed(1)}%</small>
                        </td>
                    </tr>
                  `;
                }).join('')}
            </tbody>
        </table>

        <h2>🎯 Test Categories Overview</h2>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px;">
            ${this.testCategories.map((category, idx) => {
              const result = suiteResult.results[idx];
              const total = result.passed + result.failed + result.skipped;
              const rate = total > 0 ? (result.passed / total) * 100 : 0;
              const status = rate === 100 ? 'success' : rate >= 80 ? 'warning' : 'error';
              
              return `
                <div style="border: 1px solid #ddd; border-radius: 6px; padding: 15px;">
                    <h3 class="${status}">${category.category}</h3>
                    <p style="color: #666; font-size: 14px;">${category.description}</p>
                    <div style="margin-top: 10px;">
                        <span class="${status}" style="font-weight: bold;">${rate.toFixed(1)}% Success</span>
                        <span style="color: #666; margin-left: 10px;">(${result.passed}/${total})</span>
                    </div>
                </div>
              `;
            }).join('')}
        </div>
    </div>
</body>
</html>`;
  }

  private generateCsvReport(suiteResult: TestSuiteResult): string {
    const headers = [
      'Category',
      'Test_File',
      'Passed',
      'Failed', 
      'Skipped',
      'Success_Rate',
      'Duration_Ms',
      'Coverage_Statements',
      'Coverage_Branches',
      'Coverage_Functions',
      'Coverage_Lines',
      'Errors'
    ].join(',');

    const rows = suiteResult.results.map(result => {
      const total = result.passed + result.failed + result.skipped;
      const successRate = total > 0 ? (result.passed / total) * 100 : 0;
      
      return [
        `"${result.category}"`,
        `"${result.testFile}"`,
        result.passed,
        result.failed,
        result.skipped,
        successRate.toFixed(2),
        result.duration,
        result.coverage ? result.coverage.statements.toFixed(2) : '0',
        result.coverage ? result.coverage.branches.toFixed(2) : '0',
        result.coverage ? result.coverage.functions.toFixed(2) : '0',
        result.coverage ? result.coverage.lines.toFixed(2) : '0',
        result.errors.length
      ].join(',');
    });

    return [headers, ...rows].join('\n');
  }
}

// Main execution
async function main(): Promise<void> {
  try {
    const runner = new Phase4TestRunner();
    const results = await runner.runAllTests();
    
    // Exit with appropriate code
    process.exit(results.totalFailed > 0 ? 1 : 0);
    
  } catch (error) {
    console.error('💥 Test suite execution failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}

export { Phase4TestRunner };