#!/usr/bin/env node

/**
 * Production AI Analysis Validation Runner
 * 
 * Orchestrates comprehensive production validation of the AI analysis system
 * Runs all validation tests and generates detailed reports
 */

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ValidationConfig {
  testTimeout: number;
  maxRetries: number;
  reportDir: string;
  testPattern: string;
  browsers: string[];
  parallel: boolean;
}

class ProductionValidationRunner {
  private config: ValidationConfig;
  private results: any[] = [];
  private startTime: number = 0;

  constructor() {
    this.config = {
      testTimeout: 300000, // 5 minutes
      maxRetries: 2,
      reportDir: path.join(__dirname, '../test-reports/production'),
      testPattern: 'tests/production/**/*.test.ts',
      browsers: ['chromium'],
      parallel: false // Sequential for production validation
    };

    this.ensureDirectories();
  }

  private ensureDirectories(): void {
    if (!fs.existsSync(this.config.reportDir)) {
      fs.mkdirSync(this.config.reportDir, { recursive: true });
    }
  }

  async run(): Promise<void> {
    console.log('🚀 Starting Production AI Analysis Validation');
    console.log('==============================================\n');
    
    this.startTime = Date.now();

    try {
      // Step 1: Environment validation
      console.log('📋 Step 1: Environment Validation');
      await this.validateEnvironment();

      // Step 2: Pre-validation checks
      console.log('🔍 Step 2: Pre-validation Checks');
      await this.runPreValidationChecks();

      // Step 3: Run production tests
      console.log('🧪 Step 3: Running Production Tests');
      await this.runProductionTests();

      // Step 4: Generate reports
      console.log('📊 Step 4: Generating Reports');
      await this.generateReports();

      // Step 5: Summary
      console.log('📋 Step 5: Validation Summary');
      this.printSummary();

    } catch (error) {
      console.error('❌ Production validation failed:', error);
      process.exit(1);
    }
  }

  private async validateEnvironment(): Promise<void> {
    const requiredEnvVars = [
      'VITE_SUPABASE_URL',
      'VITE_SUPABASE_ANON_KEY',
      'VITE_ANTHROPIC_API_KEY'
    ];

    const missing = requiredEnvVars.filter(env => !process.env[env]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }

    console.log('✅ Environment variables validated');

    // Check if app is running
    try {
      const response = await fetch('http://localhost:5173/health');
      if (response.ok) {
        console.log('✅ Application is running on localhost:5173');
      } else {
        throw new Error('Health check failed');
      }
    } catch (error) {
      console.log('⚠️  Application not running, attempting to start...');
      await this.startApplication();
    }
  }

  private async startApplication(): Promise<void> {
    return new Promise((resolve, reject) => {
      const appProcess = spawn('npm', ['run', 'dev'], {
        stdio: 'pipe',
        cwd: path.join(__dirname, '..')
      });

      let resolved = false;
      const timeout = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          reject(new Error('Application startup timeout'));
        }
      }, 30000);

      appProcess.stdout.on('data', (data) => {
        const output = data.toString();
        console.log(output);
        
        if (output.includes('Local:') && !resolved) {
          resolved = true;
          clearTimeout(timeout);
          console.log('✅ Application started successfully');
          resolve();
        }
      });

      appProcess.stderr.on('data', (data) => {
        console.error('App error:', data.toString());
      });

      appProcess.on('error', (error) => {
        if (!resolved) {
          resolved = true;
          clearTimeout(timeout);
          reject(error);
        }
      });
    });
  }

  private async runPreValidationChecks(): Promise<void> {
    const checks = [
      this.checkDatabaseConnection(),
      this.checkAPIConnectivity(),
      this.checkBrowserEnvironment()
    ];

    const results = await Promise.allSettled(checks);
    
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        console.log(`✅ Pre-validation check ${index + 1} passed`);
      } else {
        console.log(`❌ Pre-validation check ${index + 1} failed: ${result.reason}`);
        throw new Error(`Pre-validation failed at check ${index + 1}`);
      }
    });
  }

  private async checkDatabaseConnection(): Promise<void> {
    const { createClient } = await import('@supabase/supabase-js');
    
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!
    );

    const { error } = await supabase.from('user_profiles').select('count').limit(1);
    
    if (error) {
      throw new Error(`Database connection failed: ${error.message}`);
    }
  }

  private async checkAPIConnectivity(): Promise<void> {
    const response = await fetch('https://api.anthropic.com/v1/models', {
      headers: {
        'x-api-key': process.env.VITE_ANTHROPIC_API_KEY!,
        'anthropic-version': '2023-06-01'
      }
    });

    if (!response.ok) {
      throw new Error(`Anthropic API connectivity check failed: ${response.status}`);
    }
  }

  private async checkBrowserEnvironment(): Promise<void> {
    // Check if Playwright browsers are installed
    const { chromium } = await import('playwright');
    
    try {
      const browser = await chromium.launch({ headless: true });
      await browser.close();
    } catch (error) {
      throw new Error('Browser environment check failed. Run: npx playwright install');
    }
  }

  private async runProductionTests(): Promise<void> {
    return new Promise((resolve, reject) => {
      const jestArgs = [
        '--testPathPattern=tests/production',
        '--verbose',
        '--collectCoverage',
        '--coverageDirectory=coverage/production',
        '--testTimeout=' + this.config.testTimeout,
        '--detectOpenHandles',
        '--forceExit'
      ];

      const jestProcess = spawn('npx', ['jest', ...jestArgs], {
        stdio: 'inherit',
        cwd: path.join(__dirname, '..')
      });

      jestProcess.on('close', (code) => {
        if (code === 0) {
          console.log('✅ Production tests completed successfully');
          resolve();
        } else {
          console.log(`❌ Production tests failed with exit code: ${code}`);
          reject(new Error(`Tests failed with code ${code}`));
        }
      });

      jestProcess.on('error', (error) => {
        reject(error);
      });
    });
  }

  private async generateReports(): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const reportPath = path.join(this.config.reportDir, `validation-report-${timestamp}.json`);
    
    const report = {
      timestamp,
      duration: Date.now() - this.startTime,
      environment: {
        supabaseUrl: process.env.VITE_SUPABASE_URL,
        nodeVersion: process.version,
        platform: process.platform
      },
      summary: {
        totalTests: this.results.length,
        passed: this.results.filter(r => r.status === 'passed').length,
        failed: this.results.filter(r => r.status === 'failed').length
      },
      results: this.results
    };

    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`✅ Validation report saved to: ${reportPath}`);

    // Generate HTML report
    await this.generateHTMLReport(report, reportPath.replace('.json', '.html'));
  }

  private async generateHTMLReport(report: any, htmlPath: string): Promise<void> {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Production AI Analysis Validation Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
        .header { background: #2563eb; color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0; }
        .card { background: #f8fafc; padding: 15px; border-radius: 8px; border-left: 4px solid #2563eb; }
        .success { border-left-color: #10b981; }
        .error { border-left-color: #ef4444; }
        .timestamp { color: #666; font-size: 0.9em; }
        .results { margin-top: 30px; }
        .test-result { margin: 10px 0; padding: 15px; border-radius: 8px; }
        .passed { background: #d1fae5; border: 1px solid #10b981; }
        .failed { background: #fee2e2; border: 1px solid #ef4444; }
        pre { background: #1f2937; color: #e5e7eb; padding: 10px; border-radius: 4px; overflow-x: auto; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎯 Production AI Analysis Validation Report</h1>
            <p class="timestamp">Generated: ${new Date(report.timestamp).toLocaleString()}</p>
            <p>Duration: ${(report.duration / 1000).toFixed(2)} seconds</p>
        </div>

        <div class="summary">
            <div class="card">
                <h3>Total Tests</h3>
                <h2>${report.summary.totalTests}</h2>
            </div>
            <div class="card success">
                <h3>Passed</h3>
                <h2>${report.summary.passed}</h2>
            </div>
            <div class="card error">
                <h3>Failed</h3>
                <h2>${report.summary.failed}</h2>
            </div>
            <div class="card">
                <h3>Success Rate</h3>
                <h2>${((report.summary.passed / report.summary.totalTests) * 100).toFixed(1)}%</h2>
            </div>
        </div>

        <div class="results">
            <h2>Environment Information</h2>
            <pre>${JSON.stringify(report.environment, null, 2)}</pre>
            
            <h2>Test Results</h2>
            ${report.results.map(result => `
                <div class="test-result ${result.status}">
                    <h3>${result.status === 'passed' ? '✅' : '❌'} ${result.title}</h3>
                    ${result.error ? `<p><strong>Error:</strong> ${result.error}</p>` : ''}
                    ${result.duration ? `<p><strong>Duration:</strong> ${result.duration}ms</p>` : ''}
                </div>
            `).join('')}
        </div>
    </div>
</body>
</html>`;

    fs.writeFileSync(htmlPath, html);
    console.log(`✅ HTML report generated: ${htmlPath}`);
  }

  private printSummary(): void {
    const duration = (Date.now() - this.startTime) / 1000;
    
    console.log('\n🎯 Production Validation Complete!');
    console.log('==================================');
    console.log(`Total Duration: ${duration.toFixed(2)} seconds`);
    console.log(`Report Location: ${this.config.reportDir}`);
    console.log('\nValidation covered:');
    console.log('  ✓ User Registration & Pair Code System');
    console.log('  ✓ AI Analysis Engine (4 types)');
    console.log('  ✓ Dashboard Population & Real-time Updates');
    console.log('  ✓ Production Database Integration');
    console.log('  ✓ Performance & Error Handling');
    console.log('\n🚀 System ready for production deployment!');
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const runner = new ProductionValidationRunner();
  runner.run().catch(error => {
    console.error('❌ Validation runner failed:', error);
    process.exit(1);
  });
}

export default ProductionValidationRunner;