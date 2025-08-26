/**
 * Comprehensive HTML Test Report Generator
 * Generates detailed HTML reports with test steps, results, and analytics
 */

const fs = require('fs');
const path = require('path');

class DetailedHtmlReporter {
  constructor(globalConfig, options) {
    this.globalConfig = globalConfig;
    this.options = options || {};
    this.outputPath = options.outputPath || './test-results/detailed-html-report.html';
    this.testResults = [];
    this.testSteps = [];
    this.startTime = Date.now();
  }

  onRunStart(results, options) {
    console.log('📊 Starting detailed HTML report generation...');
    this.startTime = Date.now();
    this.testResults = [];
    this.testSteps = [];
  }

  onTestFileStart(test) {
    this.testSteps.push({
      type: 'file_start',
      file: test.path,
      timestamp: Date.now(),
      message: `Starting test file: ${path.basename(test.path)}`
    });
  }

  onTestCaseStart(test, testCaseStartInfo) {
    this.testSteps.push({
      type: 'test_start',
      file: test.path,
      testName: testCaseStartInfo.title,
      timestamp: Date.now(),
      message: `Starting test: ${testCaseStartInfo.title}`
    });
  }

  onTestCaseResult(test, testCaseResult) {
    const result = {
      file: test.path,
      testName: testCaseResult.title,
      status: testCaseResult.status,
      duration: testCaseResult.duration,
      failureMessages: testCaseResult.failureMessages || [],
      timestamp: Date.now(),
      steps: this.extractTestSteps(testCaseResult),
      coverage: testCaseResult.coverage,
      retryReasons: testCaseResult.retryReasons || []
    };

    this.testResults.push(result);
    
    this.testSteps.push({
      type: 'test_end',
      file: test.path,
      testName: testCaseResult.title,
      status: testCaseResult.status,
      duration: testCaseResult.duration,
      timestamp: Date.now(),
      message: `Completed test: ${testCaseResult.title} (${testCaseResult.status})`
    });
  }

  onTestFileResult(test, testResults) {
    this.testSteps.push({
      type: 'file_end',
      file: test.path,
      timestamp: Date.now(),
      passed: testResults.numPassingTests,
      failed: testResults.numFailingTests,
      skipped: testResults.numSkippedTests,
      message: `Completed file: ${path.basename(test.path)} - ${testResults.numPassingTests} passed, ${testResults.numFailingTests} failed`
    });
  }

  onRunComplete(contexts, results) {
    const endTime = Date.now();
    const duration = endTime - this.startTime;
    
    this.generateDetailedReport(results, duration);
    console.log(`✅ Detailed HTML report generated: ${this.outputPath}`);
  }

  extractTestSteps(testCaseResult) {
    const steps = [];
    
    // Extract console logs as steps
    if (testCaseResult.console) {
      testCaseResult.console.forEach(log => {
        steps.push({
          type: 'log',
          level: log.type,
          message: log.message,
          origin: log.origin,
          timestamp: Date.now()
        });
      });
    }

    // Extract assertion steps from failure messages
    if (testCaseResult.failureMessages && testCaseResult.failureMessages.length > 0) {
      testCaseResult.failureMessages.forEach(failure => {
        const assertionSteps = this.parseFailureMessage(failure);
        steps.push(...assertionSteps);
      });
    }

    return steps;
  }

  parseFailureMessage(failureMessage) {
    const steps = [];
    const lines = failureMessage.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.includes('expect(')) {
        steps.push({
          type: 'assertion',
          message: line,
          line: i + 1,
          timestamp: Date.now()
        });
      } else if (line.includes('at ')) {
        steps.push({
          type: 'stack_trace',
          message: line,
          line: i + 1,
          timestamp: Date.now()
        });
      }
    }

    return steps;
  }

  generateDetailedReport(results, duration) {
    const reportData = {
      metadata: {
        generatedAt: new Date().toISOString(),
        duration: duration,
        totalTests: results.numTotalTests,
        passedTests: results.numPassedTests,
        failedTests: results.numFailedTests,
        skippedTests: results.numSkippedTests,
        testSuites: results.numTotalTestSuites,
        passedSuites: results.numPassedTestSuites,
        failedSuites: results.numFailedTestSuites,
        coverage: results.coverageMap
      },
      testResults: this.testResults,
      testSteps: this.testSteps,
      summary: this.generateSummary(results)
    };

    const html = this.generateHtml(reportData);
    
    // Ensure output directory exists
    const outputDir = path.dirname(this.outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    fs.writeFileSync(this.outputPath, html);
    
    // Also generate JSON version for programmatic access
    const jsonPath = this.outputPath.replace('.html', '.json');
    fs.writeFileSync(jsonPath, JSON.stringify(reportData, null, 2));
  }

  generateSummary(results) {
    const failedTests = this.testResults.filter(t => t.status === 'failed');
    const passedTests = this.testResults.filter(t => t.status === 'passed');
    const skippedTests = this.testResults.filter(t => t.status === 'skipped');

    return {
      successRate: results.numTotalTests > 0 ? (results.numPassedTests / results.numTotalTests * 100).toFixed(2) : 0,
      averageDuration: results.numTotalTests > 0 ? (this.testResults.reduce((sum, t) => sum + (t.duration || 0), 0) / results.numTotalTests).toFixed(2) : 0,
      slowestTests: this.testResults
        .filter(t => t.duration)
        .sort((a, b) => b.duration - a.duration)
        .slice(0, 10),
      mostCommonFailures: this.analyzeFailurePatterns(failedTests),
      fileStatistics: this.generateFileStats()
    };
  }

  analyzeFailurePatterns(failedTests) {
    const patterns = {};
    
    failedTests.forEach(test => {
      test.failureMessages.forEach(message => {
        const pattern = this.extractFailurePattern(message);
        patterns[pattern] = (patterns[pattern] || 0) + 1;
      });
    });

    return Object.entries(patterns)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([pattern, count]) => ({ pattern, count }));
  }

  extractFailurePattern(message) {
    // Extract common failure patterns
    if (message.includes('expect(received).toBe(expected)')) return 'Equality Assertion Failed';
    if (message.includes('Cannot read property')) return 'Property Access Error';
    if (message.includes('timeout')) return 'Timeout Error';
    if (message.includes('import.meta')) return 'ES Module Import Error';
    if (message.includes('SyntaxError')) return 'Syntax Error';
    if (message.includes('ReferenceError')) return 'Reference Error';
    return 'Other Error';
  }

  generateFileStats() {
    const fileStats = {};
    
    this.testResults.forEach(test => {
      const fileName = path.basename(test.file);
      if (!fileStats[fileName]) {
        fileStats[fileName] = {
          file: fileName,
          path: test.file,
          total: 0,
          passed: 0,
          failed: 0,
          skipped: 0,
          totalDuration: 0
        };
      }
      
      fileStats[fileName].total++;
      fileStats[fileName][test.status]++;
      fileStats[fileName].totalDuration += test.duration || 0;
    });

    return Object.values(fileStats);
  }

  generateHtml(data) {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HeartConnect - Detailed Test Results Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            line-height: 1.6; 
            color: #333; 
            background: #f5f5f5; 
        }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .header { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
            color: white; 
            padding: 30px; 
            border-radius: 10px; 
            margin-bottom: 30px; 
            text-align: center;
        }
        .header h1 { font-size: 2.5em; margin-bottom: 10px; }
        .header .subtitle { font-size: 1.2em; opacity: 0.9; }
        .stats-grid { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
            gap: 20px; 
            margin-bottom: 30px; 
        }
        .stat-card { 
            background: white; 
            padding: 20px; 
            border-radius: 10px; 
            box-shadow: 0 2px 10px rgba(0,0,0,0.1); 
            text-align: center; 
        }
        .stat-card .number { 
            font-size: 2em; 
            font-weight: bold; 
            margin-bottom: 5px; 
        }
        .stat-card .label { 
            color: #666; 
            text-transform: uppercase; 
            font-size: 0.9em; 
            letter-spacing: 1px; 
        }
        .passed { color: #28a745; }
        .failed { color: #dc3545; }
        .skipped { color: #ffc107; }
        .section { 
            background: white; 
            margin-bottom: 30px; 
            border-radius: 10px; 
            overflow: hidden; 
            box-shadow: 0 2px 10px rgba(0,0,0,0.1); 
        }
        .section-header { 
            background: #f8f9fa; 
            padding: 20px; 
            border-bottom: 1px solid #dee2e6; 
            font-size: 1.3em; 
            font-weight: bold; 
        }
        .section-content { padding: 20px; }
        .test-item { 
            border-bottom: 1px solid #eee; 
            padding: 15px 0; 
            cursor: pointer; 
        }
        .test-item:last-child { border-bottom: none; }
        .test-item:hover { background: #f8f9fa; }
        .test-header { 
            display: flex; 
            justify-content: space-between; 
            align-items: center; 
            margin-bottom: 10px; 
        }
        .test-name { font-weight: bold; }
        .test-status { 
            padding: 4px 8px; 
            border-radius: 4px; 
            font-size: 0.8em; 
            font-weight: bold; 
            text-transform: uppercase; 
        }
        .test-status.passed { background: #d4edda; color: #155724; }
        .test-status.failed { background: #f8d7da; color: #721c24; }
        .test-status.skipped { background: #fff3cd; color: #856404; }
        .test-details { 
            display: none; 
            margin-top: 15px; 
            padding: 15px; 
            background: #f8f9fa; 
            border-radius: 5px; 
        }
        .test-details.show { display: block; }
        .test-steps { margin-top: 10px; }
        .test-step { 
            margin: 5px 0; 
            padding: 5px 10px; 
            border-left: 3px solid #dee2e6; 
            font-size: 0.9em; 
        }
        .test-step.log { border-left-color: #17a2b8; }
        .test-step.assertion { border-left-color: #ffc107; }
        .test-step.error { border-left-color: #dc3545; }
        .failure-message { 
            background: #f8d7da; 
            color: #721c24; 
            padding: 10px; 
            border-radius: 5px; 
            margin: 10px 0; 
            font-family: monospace; 
            white-space: pre-wrap; 
            font-size: 0.9em; 
        }
        .toggle-btn { 
            background: #007bff; 
            color: white; 
            border: none; 
            padding: 5px 10px; 
            border-radius: 3px; 
            cursor: pointer; 
            font-size: 0.8em; 
        }
        .toggle-btn:hover { background: #0056b3; }
        .file-stats-table { width: 100%; border-collapse: collapse; }
        .file-stats-table th, .file-stats-table td { 
            padding: 10px; 
            text-align: left; 
            border-bottom: 1px solid #dee2e6; 
        }
        .file-stats-table th { background: #f8f9fa; font-weight: bold; }
        .progress-bar { 
            height: 20px; 
            background: #e9ecef; 
            border-radius: 10px; 
            overflow: hidden; 
            margin: 10px 0; 
        }
        .progress-fill { 
            height: 100%; 
            background: linear-gradient(90deg, #28a745, #20c997); 
            transition: width 0.3s ease; 
        }
        .timestamp { color: #666; font-size: 0.8em; }
        .filters { 
            margin-bottom: 20px; 
            display: flex; 
            gap: 10px; 
            flex-wrap: wrap; 
        }
        .filter-btn { 
            padding: 8px 15px; 
            border: 1px solid #dee2e6; 
            background: white; 
            border-radius: 5px; 
            cursor: pointer; 
        }
        .filter-btn.active { background: #007bff; color: white; }
        .search-box { 
            padding: 8px 15px; 
            border: 1px solid #dee2e6; 
            border-radius: 5px; 
            width: 300px; 
        }
        @media (max-width: 768px) {
            .stats-grid { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
            .test-header { flex-direction: column; align-items: flex-start; }
            .filters { flex-direction: column; }
            .search-box { width: 100%; }
        }
    </style>
</head>
<body>
    <div class="container">
        <header class="header">
            <h1>🚀 HeartConnect Test Results</h1>
            <div class="subtitle">
                Detailed Test Execution Report - Generated ${new Date(data.metadata.generatedAt).toLocaleString()}
            </div>
        </header>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="number passed">${data.metadata.passedTests}</div>
                <div class="label">Passed Tests</div>
            </div>
            <div class="stat-card">
                <div class="number failed">${data.metadata.failedTests}</div>
                <div class="label">Failed Tests</div>
            </div>
            <div class="stat-card">
                <div class="number skipped">${data.metadata.skippedTests}</div>
                <div class="label">Skipped Tests</div>
            </div>
            <div class="stat-card">
                <div class="number">${data.summary.successRate}%</div>
                <div class="label">Success Rate</div>
            </div>
            <div class="stat-card">
                <div class="number">${(data.metadata.duration / 1000).toFixed(2)}s</div>
                <div class="label">Total Duration</div>
            </div>
            <div class="stat-card">
                <div class="number">${data.summary.averageDuration}ms</div>
                <div class="label">Avg Test Duration</div>
            </div>
        </div>

        <div class="section">
            <div class="section-header">📊 Test Suite Overview</div>
            <div class="section-content">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${data.summary.successRate}%"></div>
                </div>
                <p><strong>Test Execution Summary:</strong></p>
                <ul>
                    <li>Total Test Suites: ${data.metadata.testSuites}</li>
                    <li>Total Tests: ${data.metadata.totalTests}</li>
                    <li>Execution Time: ${(data.metadata.duration / 1000).toFixed(2)} seconds</li>
                    <li>Success Rate: ${data.summary.successRate}%</li>
                </ul>
            </div>
        </div>

        <div class="section">
            <div class="section-header">🔍 Test Results Filter</div>
            <div class="section-content">
                <div class="filters">
                    <button class="filter-btn active" onclick="filterTests('all')">All Tests</button>
                    <button class="filter-btn" onclick="filterTests('passed')">Passed Only</button>
                    <button class="filter-btn" onclick="filterTests('failed')">Failed Only</button>
                    <button class="filter-btn" onclick="filterTests('skipped')">Skipped Only</button>
                    <input type="text" class="search-box" placeholder="Search tests..." onkeyup="searchTests(this.value)">
                </div>
            </div>
        </div>

        <div class="section">
            <div class="section-header">📋 Individual Test Results</div>
            <div class="section-content" id="test-results">
                ${this.generateTestResultsHtml(data.testResults)}
            </div>
        </div>

        <div class="section">
            <div class="section-header">📁 File Statistics</div>
            <div class="section-content">
                <table class="file-stats-table">
                    <thead>
                        <tr>
                            <th>File</th>
                            <th>Total Tests</th>
                            <th>Passed</th>
                            <th>Failed</th>
                            <th>Skipped</th>
                            <th>Duration (ms)</th>
                            <th>Success Rate</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.summary.fileStatistics.map(file => `
                            <tr>
                                <td title="${file.path}">${file.file}</td>
                                <td>${file.total}</td>
                                <td class="passed">${file.passed}</td>
                                <td class="failed">${file.failed}</td>
                                <td class="skipped">${file.skipped}</td>
                                <td>${file.totalDuration.toFixed(2)}</td>
                                <td>${file.total > 0 ? (file.passed / file.total * 100).toFixed(1) : 0}%</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>

        ${data.summary.slowestTests.length > 0 ? `
        <div class="section">
            <div class="section-header">🐌 Slowest Tests</div>
            <div class="section-content">
                <table class="file-stats-table">
                    <thead>
                        <tr>
                            <th>Test Name</th>
                            <th>File</th>
                            <th>Duration (ms)</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.summary.slowestTests.map(test => `
                            <tr>
                                <td>${test.testName}</td>
                                <td>${path.basename(test.file)}</td>
                                <td>${test.duration}</td>
                                <td><span class="test-status ${test.status}">${test.status}</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
        ` : ''}

        ${data.summary.mostCommonFailures.length > 0 ? `
        <div class="section">
            <div class="section-header">⚠️ Most Common Failure Patterns</div>
            <div class="section-content">
                <table class="file-stats-table">
                    <thead>
                        <tr>
                            <th>Failure Pattern</th>
                            <th>Occurrences</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.summary.mostCommonFailures.map(failure => `
                            <tr>
                                <td>${failure.pattern}</td>
                                <td>${failure.count}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
        ` : ''}

        <div class="section">
            <div class="section-header">🔄 Test Execution Timeline</div>
            <div class="section-content">
                <div id="timeline">
                    ${data.testSteps.map(step => `
                        <div class="test-step ${step.type}">
                            <span class="timestamp">[${new Date(step.timestamp).toLocaleTimeString()}]</span>
                            ${step.message}
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    </div>

    <script>
        function toggleTestDetails(testId) {
            const details = document.getElementById('details-' + testId);
            if (details) {
                details.classList.toggle('show');
            }
        }

        function filterTests(status) {
            const testItems = document.querySelectorAll('.test-item');
            const filterBtns = document.querySelectorAll('.filter-btn');
            
            // Update active button
            filterBtns.forEach(btn => btn.classList.remove('active'));
            event.target.classList.add('active');
            
            // Filter tests
            testItems.forEach(item => {
                const testStatus = item.querySelector('.test-status').textContent.trim();
                if (status === 'all' || testStatus === status) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        }

        function searchTests(query) {
            const testItems = document.querySelectorAll('.test-item');
            const lowercaseQuery = query.toLowerCase();
            
            testItems.forEach(item => {
                const testName = item.querySelector('.test-name').textContent.toLowerCase();
                const fileName = item.querySelector('.test-file') ? 
                    item.querySelector('.test-file').textContent.toLowerCase() : '';
                
                if (testName.includes(lowercaseQuery) || fileName.includes(lowercaseQuery)) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        }

        // Auto-refresh page every 30 seconds if tests are running
        const isTestRunning = ${data.metadata.totalTests === 0 ? 'true' : 'false'};
        if (isTestRunning) {
            setTimeout(() => {
                location.reload();
            }, 30000);
        }
    </script>
</body>
</html>
    `;
  }

  generateTestResultsHtml(testResults) {
    return testResults.map((test, index) => `
      <div class="test-item" data-status="${test.status}">
        <div class="test-header">
          <div>
            <div class="test-name">${test.testName}</div>
            <div class="test-file">${path.basename(test.file)}</div>
          </div>
          <div>
            <span class="test-status ${test.status}">${test.status}</span>
            <button class="toggle-btn" onclick="toggleTestDetails(${index})">Details</button>
          </div>
        </div>
        <div class="test-details" id="details-${index}">
          <div><strong>Duration:</strong> ${test.duration || 0}ms</div>
          <div><strong>File:</strong> ${test.file}</div>
          <div><strong>Timestamp:</strong> ${new Date(test.timestamp).toLocaleString()}</div>
          
          ${test.failureMessages.length > 0 ? `
            <div><strong>Failure Messages:</strong></div>
            ${test.failureMessages.map(msg => `<div class="failure-message">${msg}</div>`).join('')}
          ` : ''}
          
          ${test.steps.length > 0 ? `
            <div><strong>Test Steps:</strong></div>
            <div class="test-steps">
              ${test.steps.map(step => `
                <div class="test-step ${step.type}">
                  [${step.type.toUpperCase()}] ${step.message}
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      </div>
    `).join('');
  }
}

module.exports = DetailedHtmlReporter;