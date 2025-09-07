#!/usr/bin/env ts-node

/**
 * Live Integration Test Runner
 * 
 * Comprehensive test runner for HeartConnect live integration tests.
 * Executes tests against the live Supabase environment and provides
 * detailed reporting and diagnostics.
 */

import { spawn } from 'child_process';
import * as fs from 'fs/promises';
import * as path from 'path';
import { LIVE_TEST_CONFIG, validateLiveConfig } from '../tests/config/live-integration.config';

interface TestSuite {
  name: string;
  file: string;
  description: string;
  critical: boolean;
  estimatedDuration: number; // in seconds
}

const TEST_SUITES: TestSuite[] = [
  {
    name: 'Environment Validation',
    file: 'live-environment-validation.test.ts',
    description: 'Validates production environment configuration and infrastructure',
    critical: true,
    estimatedDuration: 120
  },
  {
    name: 'Database Schema & Functions',
    file: 'live-database-functions.test.ts', 
    description: 'Tests database schema, functions, and stored procedures',
    critical: true,
    estimatedDuration: 180
  },
  {
    name: 'Authentication Flow',
    file: 'live-auth-flow.test.ts',
    description: 'Tests user registration, login, and session management',
    critical: true,
    estimatedDuration: 150
  },
  {
    name: 'Core API Integration',
    file: 'live-api-integration.test.ts',
    description: 'Tests RLS policies, schema validation, and core API functionality',
    critical: true,
    estimatedDuration: 200
  },
  {
    name: 'End-to-End Flows',
    file: 'live-e2e-flows.test.ts',
    description: 'Tests complete user journeys and workflows',
    critical: false,
    estimatedDuration: 300
  },
  {
    name: 'Error Scenarios',
    file: 'live-error-scenarios.test.ts',
    description: 'Tests error handling and edge cases',
    critical: false,
    estimatedDuration: 240
  }
];

interface RunOptions {
  suites?: string[];
  criticalOnly?: boolean;
  skipCleanup?: boolean;
  verbose?: boolean;
  parallel?: boolean;
  generateReport?: boolean;
  dryRun?: boolean;
}

class LiveIntegrationTestRunner {
  private options: RunOptions;
  private startTime: number = 0;
  private results: Array<{
    suite: string;
    status: 'passed' | 'failed' | 'skipped';
    duration: number;
    output: string;
    error?: string;
  }> = [];

  constructor(options: RunOptions = {}) {
    this.options = {
      criticalOnly: false,
      skipCleanup: false,
      verbose: false,
      parallel: false,
      generateReport: true,
      dryRun: false,
      ...options
    };
  }

  async run(): Promise<void> {
    this.startTime = Date.now();
    
    console.log('🚀 HeartConnect Live Integration Test Runner');
    console.log('═══════════════════════════════════════════════════════════');
    
    // Pre-flight checks
    await this.performPreflightChecks();
    
    // Select test suites to run
    const suitesToRun = this.selectTestSuites();
    
    if (this.options.dryRun) {
      console.log('🔍 DRY RUN - Test suites that would be executed:');
      suitesToRun.forEach((suite, index) => {
        console.log(`   ${index + 1}. ${suite.name} (${suite.estimatedDuration}s)`);
      });
      return;
    }
    
    console.log(`📋 Running ${suitesToRun.length} test suite(s):`);
    suitesToRun.forEach((suite, index) => {
      console.log(`   ${index + 1}. ${suite.name} - ${suite.description}`);
    });
    
    const totalEstimatedTime = suitesToRun.reduce((total, suite) => total + suite.estimatedDuration, 0);
    console.log(`⏱️ Estimated total duration: ${Math.ceil(totalEstimatedTime / 60)} minutes`);
    console.log('═══════════════════════════════════════════════════════════\n');
    
    // Execute test suites
    if (this.options.parallel && suitesToRun.length > 1) {
      await this.runTestsInParallel(suitesToRun);
    } else {
      await this.runTestsSequentially(suitesToRun);
    }
    
    // Generate final report
    await this.generateFinalReport();
  }

  private async performPreflightChecks(): Promise<void> {
    console.log('🔧 Performing pre-flight checks...');
    
    // 1. Validate configuration
    const configValidation = validateLiveConfig();
    if (!configValidation.valid) {
      console.error('❌ Configuration validation failed:');
      configValidation.errors.forEach(error => {
        console.error(`   • ${error}`);
      });
      throw new Error('Invalid configuration');
    }
    console.log('✅ Configuration validated');
    
    // 2. Check environment variables
    const requiredEnvVars = [
      'VITE_SUPABASE_URL',
      'VITE_SUPABASE_ANON_KEY'
    ];
    
    for (const envVar of requiredEnvVars) {
      if (!process.env[envVar]) {
        console.warn(`⚠️ Environment variable ${envVar} not set - using config defaults`);
      }
    }
    
    // 3. Test basic connectivity
    console.log('🌐 Testing connectivity...');
    try {
      const response = await fetch(LIVE_TEST_CONFIG.supabase.url + '/rest/v1/', {
        headers: {
          'apikey': LIVE_TEST_CONFIG.supabase.anonKey
        }
      });
      
      if (response.ok || response.status === 400 || response.status === 404) {
        console.log('✅ Connectivity confirmed');
      } else {
        throw new Error(`Unexpected response: ${response.status} ${response.statusText}`);
      }
    } catch (error: any) {
      console.error(`❌ Connectivity test failed: ${error.message}`);
      throw error;
    }
    
    // 4. Ensure output directory exists
    const outputDir = path.resolve(LIVE_TEST_CONFIG.reporting.outputPath);
    await fs.mkdir(outputDir, { recursive: true });
    console.log('✅ Output directory prepared');
  }

  private selectTestSuites(): TestSuite[] {
    let suites = TEST_SUITES;
    
    // Filter by specified suites
    if (this.options.suites && this.options.suites.length > 0) {
      suites = suites.filter(suite => 
        this.options.suites!.some(name => 
          suite.name.toLowerCase().includes(name.toLowerCase()) ||
          suite.file.includes(name.toLowerCase())
        )
      );
    }
    
    // Filter by critical flag
    if (this.options.criticalOnly) {
      suites = suites.filter(suite => suite.critical);
    }
    
    return suites;
  }

  private async runTestsSequentially(suites: TestSuite[]): Promise<void> {
    console.log('🔄 Running tests sequentially...\n');
    
    for (let i = 0; i < suites.length; i++) {
      const suite = suites[i];
      const progress = `(${i + 1}/${suites.length})`;
      
      console.log(`📦 ${progress} Running: ${suite.name}`);
      console.log(`   Description: ${suite.description}`);
      console.log(`   Estimated duration: ${suite.estimatedDuration}s`);
      console.log('   ─'.repeat(50));
      
      const result = await this.runTestSuite(suite);
      this.results.push(result);
      
      console.log(`   ${result.status === 'passed' ? '✅' : '❌'} ${suite.name} ${result.status.toUpperCase()} in ${(result.duration / 1000).toFixed(2)}s`);
      
      if (result.status === 'failed') {
        console.log(`   Error: ${result.error}`);
        
        // Stop on critical test failure unless skipCleanup is set
        if (suite.critical && !this.options.skipCleanup) {
          console.log('🛑 Critical test failed - stopping execution');
          break;
        }
      }
      
      console.log('');
    }
  }

  private async runTestsInParallel(suites: TestSuite[]): Promise<void> {
    console.log('🔄 Running tests in parallel...\n');
    
    const promises = suites.map(suite => this.runTestSuite(suite));
    const results = await Promise.allSettled(promises);
    
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        this.results.push(result.value);
      } else {
        this.results.push({
          suite: suites[index].name,
          status: 'failed',
          duration: 0,
          output: '',
          error: result.reason?.message || 'Unknown error'
        });
      }
    });
  }

  private runTestSuite(suite: TestSuite): Promise<{
    suite: string;
    status: 'passed' | 'failed' | 'skipped';
    duration: number;
    output: string;
    error?: string;
  }> {
    return new Promise((resolve) => {
      const startTime = Date.now();
      const testFilePath = path.join(__dirname, '..', 'tests', 'integration', suite.file);
      
      const jestArgs = [
        testFilePath,
        '--verbose',
        '--no-cache',
        '--detectOpenHandles',
        '--forceExit',
        '--maxWorkers=1',
        `--testTimeout=${LIVE_TEST_CONFIG.timeouts.veryLong}`
      ];
      
      if (this.options.verbose) {
        jestArgs.push('--verbose');
      }
      
      const child = spawn('npx', ['jest', ...jestArgs], {
        stdio: 'pipe',
        cwd: path.resolve(__dirname, '..')
      });
      
      let output = '';
      let errorOutput = '';
      
      child.stdout?.on('data', (data) => {
        const text = data.toString();
        output += text;
        if (this.options.verbose) {
          process.stdout.write(text);
        }
      });
      
      child.stderr?.on('data', (data) => {
        const text = data.toString();
        errorOutput += text;
        if (this.options.verbose) {
          process.stderr.write(text);
        }
      });
      
      child.on('close', (code) => {
        const duration = Date.now() - startTime;
        const status = code === 0 ? 'passed' : 'failed';
        
        resolve({
          suite: suite.name,
          status,
          duration,
          output: output + errorOutput,
          error: status === 'failed' ? errorOutput || 'Test suite failed' : undefined
        });
      });
      
      child.on('error', (error) => {
        resolve({
          suite: suite.name,
          status: 'failed',
          duration: Date.now() - startTime,
          output: '',
          error: error.message
        });
      });
      
      // Handle timeout
      setTimeout(() => {
        if (!child.killed) {
          child.kill('SIGKILL');
          resolve({
            suite: suite.name,
            status: 'failed',
            duration: Date.now() - startTime,
            output: '',
            error: 'Test suite timed out'
          });
        }
      }, (suite.estimatedDuration + 60) * 1000); // Add 1 minute buffer
    });
  }

  private async generateFinalReport(): Promise<void> {
    const totalDuration = Date.now() - this.startTime;
    const passed = this.results.filter(r => r.status === 'passed').length;
    const failed = this.results.filter(r => r.status === 'failed').length;
    const skipped = this.results.filter(r => r.status === 'skipped').length;
    
    console.log('\n📊 LIVE INTEGRATION TEST SUMMARY');
    console.log('═'.repeat(60));
    console.log(`🕐 Total Duration: ${(totalDuration / 1000 / 60).toFixed(2)} minutes`);
    console.log(`📦 Test Suites: ${this.results.length}`);
    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`⏭️ Skipped: ${skipped}`);
    console.log(`📈 Success Rate: ${this.results.length > 0 ? ((passed / this.results.length) * 100).toFixed(1) : 0}%`);
    
    if (failed > 0) {
      console.log('\n❌ FAILED TESTS:');
      this.results
        .filter(r => r.status === 'failed')
        .forEach((result, index) => {
          console.log(`   ${index + 1}. ${result.suite}: ${result.error}`);
        });
    }
    
    console.log('\n📋 DETAILED RESULTS:');
    this.results.forEach((result, index) => {
      const statusIcon = result.status === 'passed' ? '✅' : result.status === 'failed' ? '❌' : '⏭️';
      console.log(`   ${index + 1}. ${statusIcon} ${result.suite} (${(result.duration / 1000).toFixed(2)}s)`);
    });
    
    if (this.options.generateReport) {
      await this.saveDetailedReport(totalDuration);
    }
    
    console.log('═'.repeat(60));
    
    if (failed > 0) {
      console.log('❌ Some tests failed. Check the detailed logs above.');
      process.exit(1);
    } else {
      console.log('🎉 All tests passed successfully!');
      process.exit(0);
    }
  }

  private async saveDetailedReport(totalDuration: number): Promise<void> {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const outputDir = path.resolve(LIVE_TEST_CONFIG.reporting.outputPath);
      const reportPath = path.join(outputDir, `live-integration-runner-report-${timestamp}.json`);
      
      const report = {
        timestamp: new Date().toISOString(),
        runner: 'Live Integration Test Runner',
        configuration: {
          parallel: this.options.parallel,
          criticalOnly: this.options.criticalOnly,
          suitesRequested: this.options.suites,
          environment: LIVE_TEST_CONFIG.environment
        },
        summary: {
          totalDuration,
          totalSuites: this.results.length,
          passed: this.results.filter(r => r.status === 'passed').length,
          failed: this.results.filter(r => r.status === 'failed').length,
          skipped: this.results.filter(r => r.status === 'skipped').length
        },
        suites: this.results.map(result => ({
          name: result.suite,
          status: result.status,
          duration: result.duration,
          error: result.error,
          outputLength: result.output.length
        }))
      };
      
      await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
      console.log(`💾 Detailed report saved: ${reportPath}`);
      
    } catch (error: any) {
      console.warn(`⚠️ Could not save detailed report: ${error.message}`);
    }
  }
}

// CLI Interface
async function main() {
  const args = process.argv.slice(2);
  const options: RunOptions = {};
  
  // Parse command line arguments
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    switch (arg) {
      case '--critical-only':
        options.criticalOnly = true;
        break;
      case '--skip-cleanup':
        options.skipCleanup = true;
        break;
      case '--verbose':
        options.verbose = true;
        break;
      case '--parallel':
        options.parallel = true;
        break;
      case '--no-report':
        options.generateReport = false;
        break;
      case '--dry-run':
        options.dryRun = true;
        break;
      case '--suites':
        i++;
        if (i < args.length) {
          options.suites = args[i].split(',').map(s => s.trim());
        }
        break;
      case '--help':
        printHelp();
        process.exit(0);
        break;
    }
  }
  
  const runner = new LiveIntegrationTestRunner(options);
  
  try {
    await runner.run();
  } catch (error: any) {
    console.error(`💥 Test runner failed: ${error.message}`);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

function printHelp() {
  console.log(`
🚀 HeartConnect Live Integration Test Runner

USAGE:
  npm run test:live [options]
  ts-node scripts/run-live-integration-tests.ts [options]

OPTIONS:
  --critical-only     Run only critical test suites
  --skip-cleanup      Skip cleanup on critical test failure
  --verbose           Show detailed output during test execution
  --parallel          Run test suites in parallel (faster but less isolated)
  --no-report         Skip generating detailed reports
  --dry-run           Show which tests would run without executing them
  --suites <names>    Run specific test suites (comma-separated)
  --help              Show this help message

EXAMPLES:
  npm run test:live                                    # Run all tests
  npm run test:live -- --critical-only                # Run only critical tests
  npm run test:live -- --suites "auth,database"       # Run specific suites
  npm run test:live -- --parallel --verbose           # Run in parallel with verbose output
  npm run test:live -- --dry-run                      # Preview test execution

AVAILABLE TEST SUITES:
  - Environment Validation (critical)
  - Database Schema & Functions (critical)
  - Authentication Flow (critical)
  - Core API Integration (critical)
  - End-to-End Flows
  - Error Scenarios
`);
}

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}

export { LiveIntegrationTestRunner, type RunOptions };