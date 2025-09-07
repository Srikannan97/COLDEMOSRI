#!/usr/bin/env tsx

/**
 * Production-Ready Visual Regression Test Execution Script
 * Comprehensive script for running visual regression tests with validation and reporting
 */

import { execSync, spawn } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.join(__dirname, '..');

interface TestExecutionConfig {
  browsers: string[];
  viewports: string[];
  parallel: boolean;
  maxWorkers: number;
  retries: number;
  timeout: number;
  updateSnapshots: boolean;
  generateReport: boolean;
  validateSetup: boolean;
  includeProduction: boolean;
}

interface TestResults {
  passed: number;
  failed: number;
  skipped: number;
  total: number;
  duration: number;
  failures: Array<{
    test: string;
    error: string;
    screenshot?: string;
  }>;
  reportPath?: string;
}

class VisualRegressionTestRunner {
  private config: TestExecutionConfig;
  private startTime: number = 0;
  private logFile: string;

  constructor(config: Partial<TestExecutionConfig> = {}) {
    this.config = {
      browsers: ['chromium', 'firefox', 'webkit'],
      viewports: ['desktop', 'tablet', 'mobile'],
      parallel: true,
      maxWorkers: 4,
      retries: 2,
      timeout: 30000,
      updateSnapshots: false,
      generateReport: true,
      validateSetup: true,
      includeProduction: false,
      ...config
    };

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    this.logFile = path.join(PROJECT_ROOT, 'logs', `visual-tests-${timestamp}.log`);
  }

  async run(): Promise<TestResults> {
    this.startTime = Date.now();
    
    console.log('🎬 Starting Visual Regression Test Suite');
    console.log('=====================================');
    
    try {
      await this.setupLogging();
      
      if (this.config.validateSetup) {
        await this.validateSetup();
      }
      
      const results = await this.executeTests();
      
      if (this.config.generateReport) {
        await this.generateComprehensiveReport(results);
      }
      
      await this.cleanup();
      
      return results;
      
    } catch (error) {
      await this.handleError(error);
      throw error;
    }
  }

  private async setupLogging(): Promise<void> {
    const logsDir = path.join(PROJECT_ROOT, 'logs');
    await fs.mkdir(logsDir, { recursive: true });
    
    const logHeader = `
Visual Regression Test Execution Log
====================================
Start Time: ${new Date().toISOString()}
Configuration: ${JSON.stringify(this.config, null, 2)}

`;
    await fs.writeFile(this.logFile, logHeader);
    
    console.log(`📝 Logging to: ${this.logFile}`);
  }

  private async validateSetup(): Promise<void> {
    this.log('🔍 Validating test environment setup...');
    
    // Check if Playwright is installed
    try {
      execSync('npx playwright --version', { stdio: 'pipe' });
    } catch (error) {
      throw new Error('Playwright is not installed. Run: npx playwright install');
    }
    
    // Check if browsers are installed
    try {
      execSync('npx playwright install --dry-run', { stdio: 'pipe' });
    } catch (error) {
      this.log('⚠️  Some browsers may need installation. Installing now...');
      execSync('npx playwright install', { stdio: 'inherit' });
    }
    
    // Validate test directories exist
    const requiredDirs = [
      'tests/visual',
      'tests/visual/components',
      'tests/visual/pages',
      'tests/visual/responsive',
      'tests/visual/themes',
      'tests/visual/interactions',
      'tests/visual/features'
    ];
    
    for (const dir of requiredDirs) {
      const fullPath = path.join(PROJECT_ROOT, dir);
      try {
        await fs.access(fullPath);
      } catch (error) {
        throw new Error(`Required test directory missing: ${dir}`);
      }
    }
    
    // Validate config files exist
    const configFiles = [
      'tests/visual/visual-regression.config.ts',
      'tests/visual/setup/global-setup.ts',
      'tests/visual/reporters/visual-diff-reporter.ts'
    ];
    
    for (const configFile of configFiles) {
      const fullPath = path.join(PROJECT_ROOT, configFile);
      try {
        await fs.access(fullPath);
      } catch (error) {
        throw new Error(`Required configuration file missing: ${configFile}`);
      }
    }
    
    this.log('✅ Environment validation complete');
  }

  private async executeTests(): Promise<TestResults> {
    this.log('🚀 Executing visual regression tests...');
    
    const results: TestResults = {
      passed: 0,
      failed: 0,
      skipped: 0,
      total: 0,
      duration: 0,
      failures: []
    };
    
    // Build Playwright command
    const playwrightCmd = this.buildPlaywrightCommand();
    
    this.log(`Executing: ${playwrightCmd.join(' ')}`);
    
    try {
      // Run production validation tests first
      if (this.config.includeProduction) {
        this.log('🔧 Running production validation tests...');
        await this.runProductionValidation();
      }
      
      // Run main visual regression tests
      const testOutput = await this.executePlaywrightTests(playwrightCmd);
      const parsedResults = this.parseTestResults(testOutput);
      
      Object.assign(results, parsedResults);
      
      this.log(`✅ Test execution complete. Passed: ${results.passed}, Failed: ${results.failed}`);
      
    } catch (error) {
      this.log(`❌ Test execution failed: ${error.message}`);
      results.failed = 1;
      results.total = 1;
      results.failures.push({
        test: 'Test Suite Execution',
        error: error.message
      });
    }
    
    results.duration = Date.now() - this.startTime;
    return results;
  }

  private buildPlaywrightCommand(): string[] {
    const cmd = ['npx', 'playwright', 'test'];
    
    // Add configuration file
    cmd.push('--config', 'tests/visual/visual-regression.config.ts');
    
    // Add browser projects
    if (this.config.browsers.length > 0 && this.config.browsers.length < 3) {
      this.config.browsers.forEach(browser => {
        cmd.push('--project', `${browser}-desktop`);
        if (this.config.viewports.includes('mobile')) {
          cmd.push('--project', `mobile-${browser === 'webkit' ? 'safari' : 'chrome'}`);
        }
      });
    }
    
    // Add parallelization settings
    if (this.config.parallel) {
      cmd.push('--workers', this.config.maxWorkers.toString());
    } else {
      cmd.push('--workers', '1');
    }
    
    // Add retry settings
    cmd.push('--retries', this.config.retries.toString());
    
    // Add timeout
    cmd.push('--timeout', this.config.timeout.toString());
    
    // Add update snapshots flag
    if (this.config.updateSnapshots) {
      cmd.push('--update-snapshots');
    }
    
    // Add reporter
    if (this.config.generateReport) {
      cmd.push('--reporter', 'html,./tests/visual/reporters/visual-diff-reporter.ts');
    }
    
    return cmd;
  }

  private async executePlaywrightTests(cmd: string[]): Promise<string> {
    return new Promise((resolve, reject) => {
      let output = '';
      let errorOutput = '';
      
      const process = spawn(cmd[0], cmd.slice(1), {
        cwd: PROJECT_ROOT,
        stdio: ['inherit', 'pipe', 'pipe']
      });
      
      process.stdout?.on('data', (data) => {
        const text = data.toString();
        output += text;
        console.log(text.trim());
        this.log(text.trim());
      });
      
      process.stderr?.on('data', (data) => {
        const text = data.toString();
        errorOutput += text;
        console.error(text.trim());
        this.log(`ERROR: ${text.trim()}`);
      });
      
      process.on('close', (code) => {
        if (code === 0) {
          resolve(output);
        } else {
          reject(new Error(`Playwright tests failed with code ${code}: ${errorOutput}`));
        }
      });
      
      process.on('error', (error) => {
        reject(new Error(`Failed to execute Playwright: ${error.message}`));
      });
    });
  }

  private parseTestResults(output: string): Partial<TestResults> {
    const results: Partial<TestResults> = {
      passed: 0,
      failed: 0,
      skipped: 0,
      total: 0,
      failures: []
    };
    
    // Parse Playwright output for test counts
    const passedMatch = output.match(/(\d+) passed/);
    if (passedMatch) {
      results.passed = parseInt(passedMatch[1]);
    }
    
    const failedMatch = output.match(/(\d+) failed/);
    if (failedMatch) {
      results.failed = parseInt(failedMatch[1]);
    }
    
    const skippedMatch = output.match(/(\d+) skipped/);
    if (skippedMatch) {
      results.skipped = parseInt(skippedMatch[1]);
    }
    
    results.total = (results.passed || 0) + (results.failed || 0) + (results.skipped || 0);
    
    // Parse failure information
    const failureRegex = /✘ \[([^\]]+)\] (.+?) › (.+)/g;
    let match;
    
    while ((match = failureRegex.exec(output)) !== null) {
      const [, browser, testSuite, testName] = match;
      results.failures?.push({
        test: `${testSuite} › ${testName} [${browser}]`,
        error: 'Visual regression detected'
      });
    }
    
    return results;
  }

  private async runProductionValidation(): Promise<void> {
    this.log('🔧 Running production validation tests...');
    
    const validationTests = [
      'tests/validation/visual-testing-production-validation.test.ts',
      'tests/validation/visual-diff-reporter-validation.test.ts',
      'tests/validation/heartconnect-feature-validation.test.ts'
    ];
    
    for (const testFile of validationTests) {
      try {
        this.log(`Running validation: ${testFile}`);
        execSync(`npx jest ${testFile}`, {
          cwd: PROJECT_ROOT,
          stdio: 'inherit'
        });
        this.log(`✅ Validation passed: ${testFile}`);
      } catch (error) {
        this.log(`⚠️  Validation warning: ${testFile} - ${error.message}`);
        // Continue with main tests even if validation has issues
      }
    }
  }

  private async generateComprehensiveReport(results: TestResults): Promise<void> {
    this.log('📊 Generating comprehensive test report...');
    
    const reportDir = path.join(PROJECT_ROOT, 'test-results', 'visual-regression');
    await fs.mkdir(reportDir, { recursive: true });
    
    const reportData = {
      executionSummary: {
        startTime: new Date(this.startTime).toISOString(),
        endTime: new Date().toISOString(),
        duration: results.duration,
        configuration: this.config,
        environment: {
          node: process.version,
          platform: process.platform,
          arch: process.arch
        }
      },
      testResults: {
        total: results.total,
        passed: results.passed,
        failed: results.failed,
        skipped: results.skipped,
        passRate: results.total > 0 ? (results.passed / results.total) * 100 : 0,
        failures: results.failures
      },
      performanceMetrics: {
        avgTestDuration: results.total > 0 ? results.duration / results.total : 0,
        testsPerSecond: results.duration > 0 ? (results.total / results.duration) * 1000 : 0
      },
      recommendations: this.generateRecommendations(results)
    };
    
    // Generate JSON report
    const jsonReportPath = path.join(reportDir, 'visual-regression-report.json');
    await fs.writeFile(jsonReportPath, JSON.stringify(reportData, null, 2));
    
    // Generate HTML summary
    const htmlReportPath = path.join(reportDir, 'visual-regression-summary.html');
    const htmlContent = this.generateHtmlReport(reportData);
    await fs.writeFile(htmlReportPath, htmlContent);
    
    results.reportPath = htmlReportPath;
    
    this.log(`📄 Reports generated:`);
    this.log(`  JSON: ${jsonReportPath}`);
    this.log(`  HTML: ${htmlReportPath}`);
    
    // Log summary to console
    console.log(`\n📊 Test Execution Summary:`);
    console.log(`   Total Tests: ${results.total}`);
    console.log(`   Passed: ${results.passed}`);
    console.log(`   Failed: ${results.failed}`);
    console.log(`   Skipped: ${results.skipped}`);
    console.log(`   Pass Rate: ${reportData.testResults.passRate.toFixed(1)}%`);
    console.log(`   Duration: ${(results.duration / 1000).toFixed(2)}s`);
  }

  private generateRecommendations(results: TestResults): string[] {
    const recommendations: string[] = [];
    
    if (results.failed > 0) {
      recommendations.push('🔍 Review failed visual regression tests and update baselines if changes are intentional');
      recommendations.push('🎨 Check for unintended UI changes in components with visual differences');
    }
    
    if (results.total === 0) {
      recommendations.push('⚠️  No tests were executed. Verify test file paths and configuration');
    }
    
    const passRate = results.total > 0 ? (results.passed / results.total) * 100 : 0;
    
    if (passRate < 90) {
      recommendations.push('📈 Consider improving test stability - pass rate is below 90%');
    }
    
    if (results.duration > 300000) { // 5 minutes
      recommendations.push('⚡ Consider optimizing test execution time or reducing test scope');
    }
    
    if (results.failures.length > 0) {
      recommendations.push('🛠️  Address specific test failures listed in the detailed report');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('✨ All visual regression tests are passing - maintain current quality standards!');
    }
    
    return recommendations;
  }

  private generateHtmlReport(reportData: any): string {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Visual Regression Test Report</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; }
        .header { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); margin-bottom: 20px; }
        .metric-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0; }
        .metric-card { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .metric-value { font-size: 2.5em; font-weight: bold; color: #2563eb; }
        .metric-label { color: #6b7280; font-size: 0.9em; }
        .status-pass { color: #10b981; }
        .status-fail { color: #ef4444; }
        .status-skip { color: #f59e0b; }
        .recommendations { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .rec-item { margin: 10px 0; padding: 10px; background: #f8fafc; border-left: 4px solid #3b82f6; }
        .failures-section { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .failure-item { background: #fef2f2; border: 1px solid #fecaca; padding: 15px; margin: 10px 0; border-radius: 6px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎬 Visual Regression Test Report</h1>
            <p><strong>Execution Time:</strong> ${reportData.executionSummary.startTime} - ${reportData.executionSummary.endTime}</p>
            <p><strong>Duration:</strong> ${(reportData.executionSummary.duration / 1000).toFixed(2)} seconds</p>
            <p><strong>Environment:</strong> ${reportData.executionSummary.environment.platform} ${reportData.executionSummary.environment.arch} (Node ${reportData.executionSummary.environment.node})</p>
        </div>
        
        <div class="metric-grid">
            <div class="metric-card">
                <div class="metric-value">${reportData.testResults.total}</div>
                <div class="metric-label">Total Tests</div>
            </div>
            <div class="metric-card">
                <div class="metric-value status-pass">${reportData.testResults.passed}</div>
                <div class="metric-label">Passed</div>
            </div>
            <div class="metric-card">
                <div class="metric-value status-fail">${reportData.testResults.failed}</div>
                <div class="metric-label">Failed</div>
            </div>
            <div class="metric-card">
                <div class="metric-value status-skip">${reportData.testResults.skipped}</div>
                <div class="metric-label">Skipped</div>
            </div>
            <div class="metric-card">
                <div class="metric-value">${reportData.testResults.passRate.toFixed(1)}%</div>
                <div class="metric-label">Pass Rate</div>
            </div>
        </div>
        
        <div class="recommendations">
            <h2>📋 Recommendations</h2>
            ${reportData.recommendations.map(rec => `<div class="rec-item">${rec}</div>`).join('')}
        </div>
        
        ${reportData.testResults.failures.length > 0 ? `
        <div class="failures-section">
            <h2>❌ Test Failures</h2>
            ${reportData.testResults.failures.map(failure => `
                <div class="failure-item">
                    <strong>${failure.test}</strong><br>
                    <small>${failure.error}</small>
                </div>
            `).join('')}
        </div>
        ` : ''}
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; color: #6b7280;">
            <p>Generated by HeartConnect Visual Regression Test Runner</p>
            <p>Report generated at: ${new Date().toISOString()}</p>
        </div>
    </div>
</body>
</html>
    `;
  }

  private async cleanup(): Promise<void> {
    this.log('🧹 Performing cleanup...');
    
    // Clean up temporary files if any
    const tempDirs = [
      path.join(PROJECT_ROOT, 'test-results', 'temp'),
      path.join(PROJECT_ROOT, 'tests', 'temp-reports')
    ];
    
    for (const dir of tempDirs) {
      try {
        await fs.rm(dir, { recursive: true, force: true });
      } catch (error) {
        // Ignore cleanup errors
      }
    }
    
    this.log('✨ Cleanup complete');
  }

  private async handleError(error: any): Promise<void> {
    this.log(`💥 Fatal error: ${error.message}`);
    
    if (error.stack) {
      this.log(`Stack trace: ${error.stack}`);
    }
    
    console.error('❌ Visual regression test execution failed');
    console.error(error.message);
  }

  private async log(message: string): Promise<void> {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${message}\n`;
    
    try {
      await fs.appendFile(this.logFile, logEntry);
    } catch (error) {
      console.warn('Failed to write to log file:', error.message);
    }
  }
}

// CLI Interface
async function main() {
  const args = process.argv.slice(2);
  
  const config: Partial<TestExecutionConfig> = {
    browsers: ['chromium'],
    parallel: true,
    maxWorkers: 2,
    retries: 1,
    generateReport: true,
    validateSetup: true,
    includeProduction: false
  };
  
  // Parse command line arguments
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    switch (arg) {
      case '--all-browsers':
        config.browsers = ['chromium', 'firefox', 'webkit'];
        break;
      case '--update-snapshots':
        config.updateSnapshots = true;
        break;
      case '--no-parallel':
        config.parallel = false;
        config.maxWorkers = 1;
        break;
      case '--workers':
        config.maxWorkers = parseInt(args[i + 1]) || 2;
        i++;
        break;
      case '--retries':
        config.retries = parseInt(args[i + 1]) || 1;
        i++;
        break;
      case '--timeout':
        config.timeout = parseInt(args[i + 1]) || 30000;
        i++;
        break;
      case '--no-validation':
        config.validateSetup = false;
        break;
      case '--include-production':
        config.includeProduction = true;
        break;
      case '--help':
        console.log(`
Visual Regression Test Runner

Usage: tsx scripts/run-visual-regression-tests.ts [options]

Options:
  --all-browsers         Run tests on all browsers (Chrome, Firefox, Safari)
  --update-snapshots     Update baseline screenshots
  --no-parallel          Run tests sequentially 
  --workers <number>     Number of parallel workers (default: 2)
  --retries <number>     Number of test retries (default: 1)
  --timeout <ms>         Test timeout in milliseconds (default: 30000)
  --no-validation        Skip environment validation
  --include-production   Run production validation tests
  --help                 Show this help message

Examples:
  tsx scripts/run-visual-regression-tests.ts
  tsx scripts/run-visual-regression-tests.ts --all-browsers --workers 4
  tsx scripts/run-visual-regression-tests.ts --update-snapshots
  tsx scripts/run-visual-regression-tests.ts --include-production
        `);
        process.exit(0);
    }
  }
  
  try {
    const runner = new VisualRegressionTestRunner(config);
    const results = await runner.run();
    
    // Exit with appropriate code
    process.exit(results.failed > 0 ? 1 : 0);
    
  } catch (error) {
    console.error('❌ Test execution failed:', error.message);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { VisualRegressionTestRunner, type TestExecutionConfig, type TestResults };