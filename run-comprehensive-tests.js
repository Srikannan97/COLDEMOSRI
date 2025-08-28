#!/usr/bin/env node

const { execSync, exec } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧪 HeartConnect Comprehensive Test Suite with Coverage');
console.log('=====================================================\n');

// Create test-results directory if it doesn't exist
const testResultsDir = path.join(__dirname, 'test-results');
if (!fs.existsSync(testResultsDir)) {
  fs.mkdirSync(testResultsDir, { recursive: true });
}

// Test configuration
const testConfig = {
  unit: {
    name: 'Unit Tests',
    command: 'npx jest tests/unit --coverage --coverageDirectory=test-results/unit-coverage --json --outputFile=test-results/unit-results.json',
    timeout: 120000
  },
  integration: {
    name: 'Integration Tests',
    command: 'npx jest tests/integration --coverage --coverageDirectory=test-results/integration-coverage --json --outputFile=test-results/integration-results.json',
    timeout: 180000
  },
  e2e: {
    name: 'E2E Tests',
    command: 'npx playwright test --reporter=html --reporter=json --reporter=list',
    timeout: 300000
  }
};

// Results collector
const results = {
  timestamp: new Date().toISOString(),
  summary: {
    total: 0,
    passed: 0,
    failed: 0,
    skipped: 0,
    coverage: {}
  },
  suites: {}
};

// Function to run tests
function runTestSuite(suiteName, config) {
  console.log(`\n📋 Running ${config.name}...`);
  console.log('━'.repeat(50));
  
  try {
    const output = execSync(config.command, {
      encoding: 'utf-8',
      stdio: 'pipe',
      timeout: config.timeout
    });
    
    console.log(`✅ ${config.name} completed`);
    results.suites[suiteName] = {
      status: 'passed',
      output: output
    };
    
    // Parse results if JSON file exists
    const jsonFile = `test-results/${suiteName}-results.json`;
    if (fs.existsSync(jsonFile)) {
      const testResults = JSON.parse(fs.readFileSync(jsonFile, 'utf-8'));
      results.suites[suiteName].details = testResults;
    }
    
    return true;
  } catch (error) {
    console.error(`❌ ${config.name} failed`);
    results.suites[suiteName] = {
      status: 'failed',
      error: error.message,
      output: error.stdout || error.stderr || ''
    };
    return false;
  }
}

// Function to generate comprehensive HTML report
function generateHTMLReport() {
  console.log('\n📊 Generating Comprehensive HTML Report...');
  
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HeartConnect Test Results - ${new Date().toLocaleString()}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            line-height: 1.6;
            color: #333;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #2CD5C4 0%, #59CBE8 100%);
            color: white;
            padding: 40px;
            text-align: center;
        }
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        .header p {
            font-size: 1.2em;
            opacity: 0.9;
        }
        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            padding: 30px;
            background: #f8f9fa;
        }
        .metric-card {
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            text-align: center;
        }
        .metric-card .value {
            font-size: 2.5em;
            font-weight: bold;
            color: #2CD5C4;
        }
        .metric-card .label {
            color: #666;
            margin-top: 5px;
        }
        .test-suites {
            padding: 30px;
        }
        .suite {
            margin-bottom: 30px;
            border: 1px solid #e0e0e0;
            border-radius: 10px;
            overflow: hidden;
        }
        .suite-header {
            background: #f5f5f5;
            padding: 15px 20px;
            cursor: pointer;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .suite-header:hover {
            background: #e8e8e8;
        }
        .suite-title {
            font-size: 1.3em;
            font-weight: 600;
        }
        .suite-status {
            padding: 5px 15px;
            border-radius: 20px;
            color: white;
            font-size: 0.9em;
            font-weight: 500;
        }
        .status-passed {
            background: #4CAF50;
        }
        .status-failed {
            background: #f44336;
        }
        .status-running {
            background: #FF9800;
        }
        .suite-content {
            padding: 20px;
            background: #fafafa;
            display: none;
        }
        .suite-content.active {
            display: block;
        }
        .test-list {
            list-style: none;
            margin-top: 15px;
        }
        .test-item {
            padding: 10px;
            margin-bottom: 5px;
            background: white;
            border-radius: 5px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .test-passed {
            border-left: 4px solid #4CAF50;
        }
        .test-failed {
            border-left: 4px solid #f44336;
        }
        .coverage-bar {
            width: 100%;
            height: 30px;
            background: #e0e0e0;
            border-radius: 15px;
            overflow: hidden;
            margin: 10px 0;
        }
        .coverage-fill {
            height: 100%;
            background: linear-gradient(90deg, #4CAF50, #8BC34A);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            transition: width 0.3s ease;
        }
        .footer {
            background: #333;
            color: white;
            text-align: center;
            padding: 20px;
        }
        .charts {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
            gap: 30px;
            padding: 30px;
        }
        .chart-container {
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        pre {
            background: #f4f4f4;
            padding: 15px;
            border-radius: 5px;
            overflow-x: auto;
            font-size: 0.9em;
        }
        .timestamp {
            color: #666;
            font-size: 0.9em;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🧪 HeartConnect Test Results</h1>
            <p>Comprehensive Test Coverage Report</p>
            <p class="timestamp">${new Date().toLocaleString()}</p>
        </div>
        
        <div class="summary">
            <div class="metric-card">
                <div class="value">${results.summary.total}</div>
                <div class="label">Total Tests</div>
            </div>
            <div class="metric-card">
                <div class="value" style="color: #4CAF50">${results.summary.passed}</div>
                <div class="label">Passed</div>
            </div>
            <div class="metric-card">
                <div class="value" style="color: #f44336">${results.summary.failed}</div>
                <div class="label">Failed</div>
            </div>
            <div class="metric-card">
                <div class="value" style="color: #FF9800">${results.summary.skipped}</div>
                <div class="label">Skipped</div>
            </div>
        </div>
        
        <div class="test-suites">
            <h2 style="margin-bottom: 20px;">Test Suite Results</h2>
            ${Object.entries(results.suites).map(([name, suite]) => `
                <div class="suite">
                    <div class="suite-header" onclick="toggleSuite('${name}')">
                        <div class="suite-title">${testConfig[name]?.name || name}</div>
                        <div class="suite-status status-${suite.status}">${suite.status.toUpperCase()}</div>
                    </div>
                    <div id="${name}" class="suite-content">
                        ${suite.error ? `<pre style="color: red">${suite.error}</pre>` : ''}
                        ${suite.output ? `<pre>${suite.output.substring(0, 1000)}...</pre>` : ''}
                    </div>
                </div>
            `).join('')}
        </div>
        
        <div class="charts">
            <div class="chart-container">
                <h3>Code Coverage</h3>
                <div class="coverage-bar">
                    <div class="coverage-fill" style="width: ${results.summary.coverage.percentage || 0}%">
                        ${results.summary.coverage.percentage || 0}%
                    </div>
                </div>
                <p>Lines: ${results.summary.coverage.lines || 'N/A'}</p>
                <p>Branches: ${results.summary.coverage.branches || 'N/A'}</p>
                <p>Functions: ${results.summary.coverage.functions || 'N/A'}</p>
                <p>Statements: ${results.summary.coverage.statements || 'N/A'}</p>
            </div>
            
            <div class="chart-container">
                <h3>Test Execution Time</h3>
                <canvas id="timeChart"></canvas>
            </div>
        </div>
        
        <div class="footer">
            <p>HeartConnect Testing Infrastructure © 2025</p>
            <p>Generated with comprehensive test runner</p>
        </div>
    </div>
    
    <script>
        function toggleSuite(suiteName) {
            const element = document.getElementById(suiteName);
            element.classList.toggle('active');
        }
        
        // Auto-expand failed suites
        document.addEventListener('DOMContentLoaded', () => {
            const failedSuites = document.querySelectorAll('.status-failed');
            failedSuites.forEach(suite => {
                suite.closest('.suite').querySelector('.suite-content').classList.add('active');
            });
        });
    </script>
</body>
</html>
  `;
  
  const reportPath = path.join(testResultsDir, 'comprehensive-test-report.html');
  fs.writeFileSync(reportPath, html);
  console.log(`✅ HTML report generated: ${reportPath}`);
  
  // Also create a JSON summary
  const jsonPath = path.join(testResultsDir, 'test-summary.json');
  fs.writeFileSync(jsonPath, JSON.stringify(results, null, 2));
  console.log(`✅ JSON summary saved: ${jsonPath}`);
}

// Main execution
async function main() {
  console.log('🔧 Preparing test environment...\n');
  
  // Clean previous results
  try {
    execSync('rm -rf test-results/*', { stdio: 'ignore' });
  } catch {}
  
  // Check if dev server is running
  try {
    execSync('curl -s http://localhost:5173', { stdio: 'ignore' });
    console.log('✅ Dev server is running\n');
  } catch {
    console.log('⚠️  Dev server not detected. E2E tests may fail.\n');
  }
  
  // Run test suites
  console.log('🚀 Starting comprehensive test execution...\n');
  
  // Run Unit Tests
  const unitSuccess = runTestSuite('unit', testConfig.unit);
  
  // Run Integration Tests  
  const integrationSuccess = runTestSuite('integration', testConfig.integration);
  
  // Run E2E Tests
  const e2eSuccess = runTestSuite('e2e', testConfig.e2e);
  
  // Calculate summary
  results.summary.total = Object.keys(results.suites).length;
  results.summary.passed = Object.values(results.suites).filter(s => s.status === 'passed').length;
  results.summary.failed = Object.values(results.suites).filter(s => s.status === 'failed').length;
  
  // Generate reports
  generateHTMLReport();
  
  // Print summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 TEST EXECUTION SUMMARY');
  console.log('='.repeat(50));
  console.log(`Total Test Suites: ${results.summary.total}`);
  console.log(`✅ Passed: ${results.summary.passed}`);
  console.log(`❌ Failed: ${results.summary.failed}`);
  console.log('\n📁 Reports generated in test-results/');
  console.log('   - comprehensive-test-report.html');
  console.log('   - test-summary.json');
  console.log('   - Coverage reports in */coverage directories');
  
  process.exit(results.summary.failed > 0 ? 1 : 0);
}

// Run the tests
main().catch(console.error);