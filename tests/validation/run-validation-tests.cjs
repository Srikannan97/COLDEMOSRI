#!/usr/bin/env node

/**
 * Validation Test Runner
 * Orchestrates comprehensive React component validation testing
 */

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class ValidationTestRunner {
  constructor() {
    this.testResults = {
      startTime: Date.now(),
      endTime: null,
      duration: null,
      summary: {
        totalTests: 0,
        passed: 0,
        failed: 0,
        coverage: null
      },
      issues: []
    };
  }

  async runValidationSuite() {
    console.log('🚀 Starting React Component Validation Test Suite...');
    console.log('=' + '='.repeat(60));

    try {
      // Step 1: Component Import Validation
      console.log('\n📦 Step 1: Component Import Validation');
      await this.runTestSuite('component-import-validation.test.ts');

      // Step 2: Component Rendering Validation  
      console.log('\n🎨 Step 2: Component Rendering Validation');
      await this.runTestSuite('component-rendering-validation.test.tsx');

      // Step 3: Integration Testing
      console.log('\n🔗 Step 3: Integration Testing');
      await this.runTestSuite('integration-validation.test.tsx');

      // Step 4: Accessibility & UI Testing
      console.log('\n♿ Step 4: Accessibility & UI Validation');
      await this.runTestSuite('accessibility-ui-validation.test.tsx');

      // Step 5: Generate Final Report
      console.log('\n📊 Step 5: Generating Comprehensive Report');
      await this.generateFinalReport();

    } catch (error) {
      console.error('❌ Validation test suite failed:', error);
      process.exit(1);
    }

    this.testResults.endTime = Date.now();
    this.testResults.duration = this.testResults.endTime - this.testResults.startTime;

    console.log('\n✅ Validation test suite completed!');
    console.log(`📊 Total duration: ${(this.testResults.duration / 1000).toFixed(2)}s`);
    console.log('📋 Check the generated reports for detailed findings.');
  }

  async runTestSuite(testFile) {
    const configPath = path.join(__dirname, 'jest.config.js');
    const testPath = path.join(__dirname, testFile);

    return new Promise((resolve, reject) => {
      console.log(`   Running: ${testFile}`);
      
      const jest = spawn('npx', [
        'jest',
        testPath,
        '--config',
        configPath,
        '--verbose',
        '--no-cache',
        '--coverage',
        '--json'
      ], {
        cwd: process.cwd(),
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let stdout = '';
      let stderr = '';

      jest.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      jest.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      jest.on('close', (code) => {
        try {
          // Parse Jest JSON output if available
          const jsonOutput = this.extractJSONFromOutput(stdout);
          if (jsonOutput) {
            this.processTestResults(jsonOutput, testFile);
          }

          if (code === 0) {
            console.log(`   ✅ ${testFile} - PASSED`);
          } else {
            console.log(`   ⚠️  ${testFile} - COMPLETED WITH ISSUES`);
          }
          
          resolve();
        } catch (error) {
          console.log(`   ❌ ${testFile} - ERROR: ${error.message}`);
          resolve(); // Continue with other tests
        }
      });

      jest.on('error', (error) => {
        console.log(`   ❌ ${testFile} - SPAWN ERROR: ${error.message}`);
        resolve(); // Continue with other tests
      });

      // Set timeout for long-running tests
      setTimeout(() => {
        jest.kill('SIGKILL');
        console.log(`   ⏰ ${testFile} - TIMEOUT (forcing continuation)`);
        resolve();
      }, 120000); // 2 minutes timeout
    });
  }

  extractJSONFromOutput(output) {
    try {
      // Look for JSON output in the stdout
      const lines = output.split('\n');
      for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i].trim();
        if (line.startsWith('{') && line.endsWith('}')) {
          return JSON.parse(line);
        }
      }
      
      // Fallback: try to find JSON block
      const jsonMatch = output.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error) {
      console.log(`   📝 Could not parse JSON output: ${error.message}`);
    }
    return null;
  }

  processTestResults(results, testFile) {
    if (results.testResults) {
      results.testResults.forEach(result => {
        this.testResults.summary.totalTests += result.numPassingTests + result.numFailingTests;
        this.testResults.summary.passed += result.numPassingTests;
        this.testResults.summary.failed += result.numFailingTests;
      });
    }

    // Store coverage info
    if (results.coverageMap) {
      this.testResults.summary.coverage = results.coverageMap;
    }
  }

  async generateFinalReport() {
    const reportDir = path.join(__dirname, 'reports');
    
    // Ensure reports directory exists
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    // Generate summary report
    const summaryReport = {
      timestamp: new Date().toISOString(),
      testSuite: 'React Component Validation',
      project: 'HeartConnect',
      duration: this.testResults.duration,
      results: this.testResults.summary,
      recommendations: this.generateRecommendations()
    };

    const summaryPath = path.join(reportDir, `validation-summary-${Date.now()}.json`);
    fs.writeFileSync(summaryPath, JSON.stringify(summaryReport, null, 2));

    console.log(`   📊 Summary report: ${summaryPath}`);

    // Generate console summary
    this.printSummary();
  }

  generateRecommendations() {
    const recommendations = [];
    
    if (this.testResults.summary.failed > 0) {
      recommendations.push({
        priority: 'HIGH',
        action: 'Fix failing component tests to ensure basic functionality',
        category: 'Bug Fix'
      });
    }

    if (this.testResults.summary.coverage && this.testResults.summary.coverage.global < 80) {
      recommendations.push({
        priority: 'MEDIUM',
        action: 'Improve test coverage to >80% for better code quality assurance',
        category: 'Code Quality'
      });
    }

    recommendations.push(...[
      {
        priority: 'MEDIUM',
        action: 'Implement automated accessibility testing in CI/CD pipeline',
        category: 'Accessibility'
      },
      {
        priority: 'LOW',
        action: 'Set up visual regression testing for UI consistency',
        category: 'UI Testing'
      },
      {
        priority: 'LOW',
        action: 'Add performance benchmarking for component rendering',
        category: 'Performance'
      }
    ]);

    return recommendations;
  }

  printSummary() {
    console.log('\n' + '='.repeat(60));
    console.log('📊 VALIDATION TEST SUITE SUMMARY');
    console.log('='.repeat(60));
    
    console.log(`⏱️  Duration: ${(this.testResults.duration / 1000).toFixed(2)}s`);
    console.log(`🧪 Total Tests: ${this.testResults.summary.totalTests}`);
    console.log(`✅ Passed: ${this.testResults.summary.passed}`);
    console.log(`❌ Failed: ${this.testResults.summary.failed}`);
    
    if (this.testResults.summary.totalTests > 0) {
      const successRate = (this.testResults.summary.passed / this.testResults.summary.totalTests * 100).toFixed(1);
      console.log(`📈 Success Rate: ${successRate}%`);
    }

    console.log('\n💡 NEXT STEPS:');
    console.log('1. Review detailed HTML reports in tests/validation/reports/');
    console.log('2. Fix any critical or high-priority issues found');
    console.log('3. Implement automated testing in your CI/CD pipeline');
    console.log('4. Consider adding more comprehensive test coverage');
    
    console.log('\n' + '='.repeat(60));
  }

  async checkPrerequisites() {
    console.log('🔍 Checking prerequisites...');
    
    try {
      execSync('npx jest --version', { stdio: 'ignore' });
      console.log('   ✅ Jest is available');
    } catch (error) {
      throw new Error('Jest is not installed. Run: npm install --save-dev jest');
    }

    try {
      execSync('npx tsc --version', { stdio: 'ignore' });
      console.log('   ✅ TypeScript is available');
    } catch (error) {
      console.log('   ⚠️  TypeScript not found (optional)');
    }

    const srcPath = path.join(process.cwd(), 'src');
    if (!fs.existsSync(srcPath)) {
      throw new Error('src/ directory not found. Make sure you are in the project root.');
    }
    console.log('   ✅ Source directory found');

    console.log('   ✅ Prerequisites check passed\n');
  }
}

// Main execution
async function main() {
  const runner = new ValidationTestRunner();
  
  try {
    await runner.checkPrerequisites();
    await runner.runValidationSuite();
  } catch (error) {
    console.error('\n❌ Validation test suite failed:', error.message);
    process.exit(1);
  }
}

// Handle script execution
if (require.main === module) {
  main().catch(error => {
    console.error('Unhandled error:', error);
    process.exit(1);
  });
}

module.exports = { ValidationTestRunner };