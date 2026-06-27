# HTML Reports & Interactive Dashboards

## Overview

The HeartConnect testing infrastructure generates comprehensive HTML reports with interactive dashboards, providing detailed insights into test results, coverage analysis, and performance metrics. These reports offer visual analytics and drill-down capabilities for thorough testing analysis.

## Table of Contents

- [Report Generation](#report-generation)
- [Interactive Dashboard Features](#interactive-dashboard-features)
- [Coverage Visualization](#coverage-visualization)
- [Performance Analytics](#performance-analytics)
- [Report Types](#report-types)
- [Customization Options](#customization-options)
- [Integration & Automation](#integration--automation)

## Report Generation

### Quick Start Commands

```bash
# Generate comprehensive HTML report
npm run test:html-report

# Generate coverage-only HTML report
npm run test:coverage:html

# Generate performance HTML report
npm run test:performance:html

# Generate combined dashboard
npm run test:dashboard

# Serve reports locally
npm run test:serve-reports
# Opens http://localhost:8080/reports
```

### Report Generation Configuration

```javascript
// jest.config.js - HTML reporting configuration
module.exports = {
  reporters: [
    'default',
    ['./tests/reporters/detailed-html-reporter.cjs', {
      outputPath: './reports/test-results.html',
      includeConsoleLog: true,
      includeFailureMsg: true,
      includePassing: true,
      theme: 'heartconnect'
    }],
    ['jest-html-reporters', {
      publicPath: './reports',
      filename: 'jest-report.html',
      expand: true,
      hideIcon: false,
      pageTitle: 'HeartConnect Test Results',
      logoImgPath: './assets/heartconnect-logo.png'
    }]
  ],
  
  coverageReporters: [
    'html',
    'lcov',
    'text-summary',
    ['html', { subdir: 'coverage-html' }]
  ]
};
```

### Custom HTML Reporter

```typescript
// tests/reporters/detailed-html-reporter.cjs
class DetailedHTMLReporter {
  constructor(globalConfig, options) {
    this.globalConfig = globalConfig;
    this.options = options;
    this.results = [];
  }

  onRunComplete(contexts, results) {
    const htmlContent = this.generateHTML(results);
    const outputPath = this.options.outputPath || './reports/detailed-report.html';
    
    fs.writeFileSync(outputPath, htmlContent);
    console.log(`📊 Detailed HTML report generated: ${outputPath}`);
  }

  generateHTML(results) {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>HeartConnect Test Results</title>
        <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
        <style>${this.getCustomStyles()}</style>
      </head>
      <body class="bg-gray-50">
        ${this.generateHeader(results)}
        ${this.generateSummaryCards(results)}
        ${this.generateTestResults(results)}
        ${this.generateCoverageSection(results)}
        ${this.generatePerformanceCharts(results)}
        ${this.generateFooter()}
        <script>${this.getInteractiveScripts()}</script>
      </body>
      </html>
    `;
  }
}
```

## Interactive Dashboard Features

### Main Dashboard Overview

```html
<!-- Dashboard Layout Structure -->
<div class="dashboard-container">
  <!-- Header Section -->
  <header class="dashboard-header">
    <h1>HeartConnect Test Results Dashboard</h1>
    <div class="test-run-info">
      <span>Run: #${buildNumber}</span>
      <span>Date: ${new Date().toISOString()}</span>
      <span>Duration: ${totalTime}s</span>
    </div>
  </header>

  <!-- Summary Cards -->
  <section class="summary-cards">
    <div class="card success-card">
      <h3>Tests Passed</h3>
      <div class="metric">${passedTests}/${totalTests}</div>
      <div class="percentage">${successRate}%</div>
    </div>
    
    <div class="card coverage-card">
      <h3>Code Coverage</h3>
      <div class="metric">${coveragePercentage}%</div>
      <div class="progress-bar">
        <div class="progress" style="width: ${coveragePercentage}%"></div>
      </div>
    </div>
    
    <div class="card performance-card">
      <h3>Performance</h3>
      <div class="metric">${avgResponseTime}ms</div>
      <div class="trend ${performanceTrend}">
        ${performanceTrendIcon} ${performanceChange}%
      </div>
    </div>
  </section>

  <!-- Interactive Tabs -->
  <nav class="tab-navigation">
    <button class="tab-btn active" data-tab="overview">Overview</button>
    <button class="tab-btn" data-tab="coverage">Coverage</button>
    <button class="tab-btn" data-tab="performance">Performance</button>
    <button class="tab-btn" data-tab="details">Test Details</button>
  </nav>
</div>
```

### Test Results Interactive Table

```typescript
// Interactive test results table with filtering and sorting
const TestResultsTable = {
  data: testResults,
  filters: {
    status: 'all', // all, passed, failed, skipped
    category: 'all', // all, unit, integration, e2e
    duration: 'all' // all, fast, slow
  },

  generateTable() {
    return `
      <div class="test-results-section">
        <div class="filters-bar">
          <select id="status-filter" onchange="TestResultsTable.filter('status', this.value)">
            <option value="all">All Tests</option>
            <option value="passed">Passed (${this.getPassedCount()})</option>
            <option value="failed">Failed (${this.getFailedCount()})</option>
            <option value="skipped">Skipped (${this.getSkippedCount()})</option>
          </select>
          
          <select id="category-filter" onchange="TestResultsTable.filter('category', this.value)">
            <option value="all">All Categories</option>
            <option value="unit">Unit Tests</option>
            <option value="integration">Integration Tests</option>
            <option value="e2e">E2E Tests</option>
          </select>
          
          <input type="text" id="search-filter" placeholder="Search tests..." 
                 oninput="TestResultsTable.search(this.value)">
        </div>

        <table class="test-results-table sortable">
          <thead>
            <tr>
              <th onclick="TestResultsTable.sort('name')">Test Name ↕</th>
              <th onclick="TestResultsTable.sort('status')">Status ↕</th>
              <th onclick="TestResultsTable.sort('duration')">Duration ↕</th>
              <th onclick="TestResultsTable.sort('category')">Category ↕</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="test-results-tbody">
            ${this.generateTableRows()}
          </tbody>
        </table>
      </div>
    `;
  }
};
```

## Coverage Visualization

### Interactive Coverage Maps

```javascript
// Coverage visualization with interactive elements
const CoverageVisualizer = {
  generateCoverageSection() {
    return `
      <section class="coverage-section">
        <h2>Code Coverage Analysis</h2>
        
        <!-- Coverage Overview Charts -->
        <div class="coverage-charts">
          <div class="chart-container">
            <canvas id="coverage-donut-chart"></canvas>
            <h3>Overall Coverage</h3>
          </div>
          
          <div class="chart-container">
            <canvas id="coverage-by-type-chart"></canvas>
            <h3>Coverage by Test Type</h3>
          </div>
        </div>

        <!-- File Coverage Heatmap -->
        <div class="coverage-heatmap">
          <h3>File Coverage Heatmap</h3>
          <div class="heatmap-container" id="coverage-heatmap">
            ${this.generateCoverageHeatmap()}
          </div>
        </div>

        <!-- Detailed Coverage Table -->
        <div class="coverage-details">
          <h3>Detailed Coverage by Component</h3>
          <table class="coverage-table">
            <thead>
              <tr>
                <th>Component</th>
                <th>Lines</th>
                <th>Branches</th>
                <th>Functions</th>
                <th>Statements</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              ${this.generateCoverageRows()}
            </tbody>
          </table>
        </div>
      </section>
    `;
  },

  initializeCoverageCharts() {
    // Donut chart for overall coverage
    const coverageCtx = document.getElementById('coverage-donut-chart').getContext('2d');
    new Chart(coverageCtx, {
      type: 'doughnut',
      data: {
        labels: ['Covered Lines', 'Uncovered Lines'],
        datasets: [{
          data: [${coverageData.covered}, ${coverageData.total - coverageData.covered}],
          backgroundColor: ['#10B981', '#EF4444'],
          borderWidth: 2,
          borderColor: '#FFFFFF'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' },
          tooltip: {
            callbacks: {
              label: function(context) {
                const percentage = ((context.raw / ${coverageData.total}) * 100).toFixed(1);
                return context.label + ': ' + percentage + '%';
              }
            }
          }
        }
      }
    });
  }
};
```

### Coverage Drill-down Features

```typescript
// Interactive coverage drill-down functionality
const CoverageDrilldown = {
  showFileDetails(filename) {
    const fileData = this.getCoverageData(filename);
    const modal = this.createModal();
    
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h3>Coverage Details: ${filename}</h3>
          <button onclick="CoverageDrilldown.closeModal()">&times;</button>
        </div>
        
        <div class="modal-body">
          <div class="coverage-metrics">
            <div class="metric-item">
              <span class="metric-label">Lines:</span>
              <span class="metric-value">${fileData.lines.percentage}%</span>
              <span class="metric-detail">(${fileData.lines.covered}/${fileData.lines.total})</span>
            </div>
            
            <div class="metric-item">
              <span class="metric-label">Branches:</span>
              <span class="metric-value">${fileData.branches.percentage}%</span>
              <span class="metric-detail">(${fileData.branches.covered}/${fileData.branches.total})</span>
            </div>
          </div>

          <!-- Source code with coverage highlighting -->
          <div class="source-viewer">
            <h4>Source Code Coverage</h4>
            <pre class="source-code">
              ${this.generateAnnotatedSource(fileData)}
            </pre>
          </div>

          <!-- Uncovered lines highlight -->
          <div class="uncovered-lines">
            <h4>Uncovered Lines</h4>
            <ul>
              ${fileData.uncoveredLines.map(line => 
                `<li><a href="#line-${line}" onclick="CoverageDrilldown.highlightLine(${line})">Line ${line}</a></li>`
              ).join('')}
            </ul>
          </div>
        </div>
      </div>
    `;
    
    modal.classList.add('show');
  }
};
```

## Performance Analytics

### Performance Dashboard

```javascript
// Performance metrics visualization
const PerformanceDashboard = {
  generatePerformanceSection() {
    return `
      <section class="performance-section">
        <h2>Performance Analytics</h2>
        
        <!-- Performance KPIs -->
        <div class="performance-kpis">
          <div class="kpi-card">
            <h4>Average Response Time</h4>
            <div class="kpi-value">${this.data.avgResponseTime}ms</div>
            <div class="kpi-trend ${this.getTrendClass('responseTime')}">
              ${this.getTrendIcon('responseTime')} ${this.getTrendPercentage('responseTime')}%
            </div>
          </div>
          
          <div class="kpi-card">
            <h4>Throughput</h4>
            <div class="kpi-value">${this.data.throughput} req/s</div>
            <div class="kpi-trend ${this.getTrendClass('throughput')}">
              ${this.getTrendIcon('throughput')} ${this.getTrendPercentage('throughput')}%
            </div>
          </div>
          
          <div class="kpi-card">
            <h4>Error Rate</h4>
            <div class="kpi-value">${this.data.errorRate}%</div>
            <div class="kpi-trend ${this.getTrendClass('errorRate')}">
              ${this.getTrendIcon('errorRate')} ${this.getTrendPercentage('errorRate')}%
            </div>
          </div>
        </div>

        <!-- Performance Charts -->
        <div class="performance-charts">
          <div class="chart-container large">
            <canvas id="response-time-chart"></canvas>
            <h3>Response Time Trends</h3>
          </div>
          
          <div class="chart-container">
            <canvas id="throughput-chart"></canvas>
            <h3>Request Throughput</h3>
          </div>
          
          <div class="chart-container">
            <canvas id="memory-usage-chart"></canvas>
            <h3>Memory Usage</h3>
          </div>
        </div>

        <!-- Performance Details Table -->
        <div class="performance-details">
          <table class="performance-table">
            <thead>
              <tr>
                <th>Endpoint</th>
                <th>Avg Response</th>
                <th>P95</th>
                <th>P99</th>
                <th>Throughput</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${this.generatePerformanceRows()}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }
};
```

### Real-time Performance Monitoring

```typescript
// Real-time performance updates
const RealTimeMonitor = {
  websocket: null,
  
  initialize() {
    // Connect to performance monitoring WebSocket
    this.websocket = new WebSocket('ws://localhost:3001/performance-monitor');
    
    this.websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.updateDashboard(data);
    };
  },

  updateDashboard(performanceData) {
    // Update response time chart
    this.updateChart('response-time-chart', performanceData.responseTime);
    
    // Update memory usage
    this.updateMemoryGauge(performanceData.memoryUsage);
    
    // Update throughput indicator
    this.updateThroughputIndicator(performanceData.throughput);
    
    // Update alert indicators
    this.checkPerformanceAlerts(performanceData);
  }
};
```

## Report Types

### Test Execution Report

```typescript
// Comprehensive test execution report
const TestExecutionReport = {
  sections: [
    'Executive Summary',
    'Test Results Overview', 
    'Failed Tests Analysis',
    'Performance Metrics',
    'Coverage Analysis',
    'Trend Analysis',
    'Recommendations'
  ],

  generateExecutiveSummary() {
    return `
      <section class="executive-summary">
        <h2>Executive Summary</h2>
        
        <div class="summary-highlights">
          <div class="highlight success">
            <h3>✅ Test Success Rate</h3>
            <p><strong>${this.data.successRate}%</strong> of tests passed</p>
            <p class="detail">${this.data.passedTests} out of ${this.data.totalTests} tests</p>
          </div>
          
          <div class="highlight coverage">
            <h3>📊 Code Coverage</h3>
            <p><strong>${this.data.coveragePercentage}%</strong> code coverage achieved</p>
            <p class="detail">Target: 95% (${this.data.coverageStatus})</p>
          </div>
          
          <div class="highlight performance">
            <h3>⚡ Performance</h3>
            <p><strong>${this.data.avgResponseTime}ms</strong> average response time</p>
            <p class="detail">Target: <200ms (${this.data.performanceStatus})</p>
          </div>
        </div>

        <div class="summary-recommendations">
          <h4>Key Recommendations</h4>
          <ul>
            ${this.data.recommendations.map(rec => `<li>${rec}</li>`).join('')}
          </ul>
        </div>
      </section>
    `;
  }
};
```

### Security Assessment Report

```typescript
// Security testing report section
const SecurityReport = {
  generateSecuritySection() {
    return `
      <section class="security-section">
        <h2>Security Assessment</h2>
        
        <div class="security-overview">
          <div class="security-score">
            <div class="score-circle ${this.getSecurityScoreClass()}">
              <span class="score-value">${this.data.securityScore}</span>
              <span class="score-label">Security Score</span>
            </div>
          </div>
          
          <div class="security-metrics">
            <div class="metric">
              <h4>Vulnerabilities Found</h4>
              <div class="vulnerability-breakdown">
                <span class="critical">Critical: ${this.data.vulnerabilities.critical}</span>
                <span class="high">High: ${this.data.vulnerabilities.high}</span>
                <span class="medium">Medium: ${this.data.vulnerabilities.medium}</span>
                <span class="low">Low: ${this.data.vulnerabilities.low}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="security-tests">
          <h3>Security Test Results</h3>
          <table class="security-table">
            <thead>
              <tr>
                <th>Test Category</th>
                <th>Tests Run</th>
                <th>Passed</th>
                <th>Issues Found</th>
                <th>Severity</th>
              </tr>
            </thead>
            <tbody>
              ${this.generateSecurityTestRows()}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }
};
```

## Customization Options

### Theme Customization

```css
/* Custom HeartConnect theme */
:root {
  --primary-color: #E91E63;
  --secondary-color: #FF6B9D;
  --success-color: #4CAF50;
  --warning-color: #FF9800;
  --error-color: #F44336;
  --info-color: #2196F3;
  
  --bg-primary: #FFFFFF;
  --bg-secondary: #F5F5F5;
  --text-primary: #212121;
  --text-secondary: #757575;
  
  --border-radius: 8px;
  --box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.heartconnect-theme {
  .card {
    border-radius: var(--border-radius);
    box-shadow: var(--box-shadow);
    background: var(--bg-primary);
  }
  
  .success-indicator {
    color: var(--success-color);
  }
  
  .error-indicator {
    color: var(--error-color);
  }
  
  .performance-good {
    background: linear-gradient(135deg, var(--success-color), #81C784);
  }
  
  .performance-warning {
    background: linear-gradient(135deg, var(--warning-color), #FFB74D);
  }
}
```

### Report Configuration Options

```javascript
// Custom report configuration
const reportConfig = {
  theme: 'heartconnect',
  layout: 'dashboard', // dashboard, detailed, minimal
  sections: {
    summary: true,
    testResults: true,
    coverage: true,
    performance: true,
    security: true,
    trends: false,
    recommendations: true
  },
  
  charts: {
    showAnimations: true,
    colorScheme: 'heartconnect',
    responsive: true,
    exportOptions: ['png', 'svg', 'pdf']
  },
  
  filters: {
    enableSearch: true,
    enableSort: true,
    enableGrouping: true,
    defaultView: 'failed-first'
  },
  
  export: {
    formats: ['html', 'pdf', 'json'],
    includeRawData: false,
    compressAssets: true
  }
};
```

## Integration & Automation

### CI/CD Integration

```yaml
# GitHub Actions workflow for report generation
name: Test Reports Generation

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test-and-report:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests with HTML reporting
        run: |
          npm run test:all -- --coverage
          npm run test:html-report
      
      - name: Generate performance report
        run: npm run test:performance:html
      
      - name: Upload reports to artifacts
        uses: actions/upload-artifact@v3
        with:
          name: test-reports
          path: |
            reports/
            coverage/
          retention-days: 30
      
      - name: Deploy reports to GitHub Pages
        if: github.ref == 'refs/heads/main'
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./reports
          destination_dir: test-reports
```

### Automated Report Distribution

```typescript
// Automated report distribution system
class ReportDistributor {
  async distributeReports(reportData) {
    const actions = [
      this.uploadToS3(reportData),
      this.sendSlackNotification(reportData),
      this.updateDashboard(reportData),
      this.archiveResults(reportData)
    ];
    
    await Promise.all(actions);
  }
  
  async sendSlackNotification(reportData) {
    const message = {
      text: `Test Report Available: ${reportData.successRate}% passed`,
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*HeartConnect Test Results* 📊\n\n• Success Rate: ${reportData.successRate}%\n• Coverage: ${reportData.coverage}%\n• Duration: ${reportData.duration}s`
          }
        },
        {
          type: 'actions',
          elements: [
            {
              type: 'button',
              text: { type: 'plain_text', text: 'View Report' },
              url: reportData.reportUrl
            }
          ]
        }
      ]
    };
    
    await this.slackClient.chat.postMessage({
      channel: '#testing-results',
      ...message
    });
  }
}
```

### Report Commands Reference

```bash
# Basic report generation
npm run test:html-report              # Generate standard HTML report
npm run test:coverage:html           # Generate coverage HTML report
npm run test:performance:html        # Generate performance HTML report

# Advanced reporting
npm run test:dashboard               # Generate interactive dashboard
npm run test:report:detailed        # Generate detailed analysis report
npm run test:report:security        # Generate security assessment report

# Report serving and viewing
npm run test:serve-reports          # Serve reports locally (localhost:8080)
npm run test:open-reports           # Open reports in default browser

# Report export and sharing
npm run test:export:pdf             # Export reports as PDF
npm run test:export:zip             # Create shareable ZIP package
npm run test:deploy:reports         # Deploy reports to GitHub Pages

# Report automation
npm run test:watch:reports          # Watch mode with live report updates
npm run test:schedule:reports       # Schedule automated report generation
```

## Navigation

- [← Test Metrics](test-metrics.md)
- [→ Testing Documentation Home](../README.md)
- [↑ Back to Testing Documentation](../README.md)

---

**Previous**: [Test Metrics](test-metrics.md)  
**Up**: [Testing Documentation](../README.md)  
**Home**: [Testing Documentation](../README.md)