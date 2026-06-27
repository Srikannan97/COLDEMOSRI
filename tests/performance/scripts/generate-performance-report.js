const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const { createObjectCsvWriter } = require('csv-writer');

// Comprehensive Performance Report Generator
class PerformanceReportGenerator {
  constructor() {
    this.reportsDir = path.join(__dirname, '..', 'reports');
    this.outputDir = path.join(__dirname, '..', 'reports', 'comprehensive');
    this.reportData = {
      summary: {},
      load_tests: [],
      database_tests: [],
      frontend_tests: [],
      memory_tests: [],
      network_tests: [],
      regression_tests: [],
      monitoring_data: []
    };
  }

  async generateComprehensiveReport(options = {}) {
    console.log(chalk.blue('📊 Generating Comprehensive Performance Report'));
    
    const config = {
      format: options.format || 'all', // 'json', 'html', 'csv', 'all'
      includeCharts: options.includeCharts !== false,
      includeTrends: options.includeTrends !== false,
      timeRange: options.timeRange || '24h',
      ...options
    };

    try {
      // Ensure output directory exists
      this.ensureDirectories();
      
      // Collect all performance data
      await this.collectAllPerformanceData(config.timeRange);
      
      // Generate different report formats
      if (config.format === 'all' || config.format === 'json') {
        await this.generateJSONReport();
      }
      
      if (config.format === 'all' || config.format === 'html') {
        await this.generateHTMLReport(config);
      }
      
      if (config.format === 'all' || config.format === 'csv') {
        await this.generateCSVReports();
      }
      
      // Generate executive summary
      await this.generateExecutiveSummary();
      
      console.log(chalk.green('✅ Comprehensive performance reports generated'));
      
    } catch (error) {
      console.error(chalk.red('❌ Report generation failed:'), error.message);
      throw error;
    }
  }

  ensureDirectories() {
    [this.outputDir, path.join(this.outputDir, 'assets')].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  async collectAllPerformanceData(timeRange) {
    console.log(chalk.gray('📂 Collecting performance data...'));
    
    const cutoffTime = this.getCutoffTime(timeRange);
    
    // Collect data from different test types
    await this.collectLoadTestData(cutoffTime);
    await this.collectDatabaseTestData(cutoffTime);
    await this.collectFrontendTestData(cutoffTime);
    await this.collectMemoryTestData(cutoffTime);
    await this.collectNetworkTestData(cutoffTime);
    await this.collectRegressionTestData(cutoffTime);
    await this.collectMonitoringData(cutoffTime);
    
    // Calculate summary statistics
    this.calculateSummaryStatistics();
  }

  getCutoffTime(timeRange) {
    const now = new Date();
    const ranges = {
      '1h': 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000
    };
    
    return new Date(now.getTime() - (ranges[timeRange] || ranges['24h']));
  }

  async collectLoadTestData(cutoffTime) {
    // Collect K6 load test results
    const loadTestFiles = fs.readdirSync(this.reportsDir)
      .filter(file => file.startsWith('load-test-') || file.startsWith('api-load-'))
      .map(file => ({
        file,
        path: path.join(this.reportsDir, file),
        mtime: fs.statSync(path.join(this.reportsDir, file)).mtime
      }))
      .filter(item => item.mtime > cutoffTime)
      .sort((a, b) => b.mtime - a.mtime);

    loadTestFiles.forEach(item => {
      try {
        const data = JSON.parse(fs.readFileSync(item.path, 'utf8'));
        this.reportData.load_tests.push({
          timestamp: item.mtime.toISOString(),
          filename: item.file,
          ...data
        });
      } catch (error) {
        console.warn(`Failed to parse ${item.file}:`, error.message);
      }
    });
  }

  async collectDatabaseTestData(cutoffTime) {
    const dbTestFiles = fs.readdirSync(this.reportsDir)
      .filter(file => file.startsWith('db-benchmark-'))
      .map(file => ({
        file,
        path: path.join(this.reportsDir, file),
        mtime: fs.statSync(path.join(this.reportsDir, file)).mtime
      }))
      .filter(item => item.mtime > cutoffTime)
      .sort((a, b) => b.mtime - a.mtime);

    dbTestFiles.forEach(item => {
      try {
        const data = JSON.parse(fs.readFileSync(item.path, 'utf8'));
        this.reportData.database_tests.push({
          timestamp: item.mtime.toISOString(),
          filename: item.file,
          ...data
        });
      } catch (error) {
        console.warn(`Failed to parse ${item.file}:`, error.message);
      }
    });
  }

  async collectFrontendTestData(cutoffTime) {
    // Collect Lighthouse reports
    const lighthouseDir = path.join(this.reportsDir, 'lighthouse');
    if (fs.existsSync(lighthouseDir)) {
      const lighthouseFiles = fs.readdirSync(lighthouseDir)
        .filter(file => file.startsWith('lighthouse-summary-'))
        .map(file => ({
          file,
          path: path.join(lighthouseDir, file),
          mtime: fs.statSync(path.join(lighthouseDir, file)).mtime
        }))
        .filter(item => item.mtime > cutoffTime)
        .sort((a, b) => b.mtime - a.mtime);

      lighthouseFiles.forEach(item => {
        try {
          const data = JSON.parse(fs.readFileSync(item.path, 'utf8'));
          this.reportData.frontend_tests.push({
            timestamp: item.mtime.toISOString(),
            filename: item.file,
            type: 'lighthouse',
            ...data
          });
        } catch (error) {
          console.warn(`Failed to parse ${item.file}:`, error.message);
        }
      });
    }

    // Collect component performance tests
    const componentFiles = fs.readdirSync(this.reportsDir)
      .filter(file => file.startsWith('component-performance-'))
      .map(file => ({
        file,
        path: path.join(this.reportsDir, file),
        mtime: fs.statSync(path.join(this.reportsDir, file)).mtime
      }))
      .filter(item => item.mtime > cutoffTime)
      .sort((a, b) => b.mtime - a.mtime);

    componentFiles.forEach(item => {
      try {
        const data = JSON.parse(fs.readFileSync(item.path, 'utf8'));
        this.reportData.frontend_tests.push({
          timestamp: item.mtime.toISOString(),
          filename: item.file,
          type: 'component',
          ...data
        });
      } catch (error) {
        console.warn(`Failed to parse ${item.file}:`, error.message);
      }
    });
  }

  async collectMemoryTestData(cutoffTime) {
    const memoryFiles = fs.readdirSync(this.reportsDir)
      .filter(file => file.startsWith('memory-leak-report-'))
      .map(file => ({
        file,
        path: path.join(this.reportsDir, file),
        mtime: fs.statSync(path.join(this.reportsDir, file)).mtime
      }))
      .filter(item => item.mtime > cutoffTime)
      .sort((a, b) => b.mtime - a.mtime);

    memoryFiles.forEach(item => {
      try {
        const data = JSON.parse(fs.readFileSync(item.path, 'utf8'));
        this.reportData.memory_tests.push({
          timestamp: item.mtime.toISOString(),
          filename: item.file,
          ...data
        });
      } catch (error) {
        console.warn(`Failed to parse ${item.file}:`, error.message);
      }
    });
  }

  async collectNetworkTestData(cutoffTime) {
    const networkFiles = fs.readdirSync(this.reportsDir)
      .filter(file => file.startsWith('network-simulation-'))
      .map(file => ({
        file,
        path: path.join(this.reportsDir, file),
        mtime: fs.statSync(path.join(this.reportsDir, file)).mtime
      }))
      .filter(item => item.mtime > cutoffTime)
      .sort((a, b) => b.mtime - a.mtime);

    networkFiles.forEach(item => {
      try {
        const data = JSON.parse(fs.readFileSync(item.path, 'utf8'));
        this.reportData.network_tests.push({
          timestamp: item.mtime.toISOString(),
          filename: item.file,
          ...data
        });
      } catch (error) {
        console.warn(`Failed to parse ${item.file}:`, error.message);
      }
    });
  }

  async collectRegressionTestData(cutoffTime) {
    const regressionFiles = fs.readdirSync(this.reportsDir)
      .filter(file => file.startsWith('regression-test-'))
      .map(file => ({
        file,
        path: path.join(this.reportsDir, file),
        mtime: fs.statSync(path.join(this.reportsDir, file)).mtime
      }))
      .filter(item => item.mtime > cutoffTime)
      .sort((a, b) => b.mtime - a.mtime);

    regressionFiles.forEach(item => {
      try {
        const data = JSON.parse(fs.readFileSync(item.path, 'utf8'));
        this.reportData.regression_tests.push({
          timestamp: item.mtime.toISOString(),
          filename: item.file,
          ...data
        });
      } catch (error) {
        console.warn(`Failed to parse ${item.file}:`, error.message);
      }
    });
  }

  async collectMonitoringData(cutoffTime) {
    const monitoringFiles = fs.readdirSync(this.reportsDir)
      .filter(file => file.startsWith('performance-monitor-'))
      .map(file => ({
        file,
        path: path.join(this.reportsDir, file),
        mtime: fs.statSync(path.join(this.reportsDir, file)).mtime
      }))
      .filter(item => item.mtime > cutoffTime)
      .sort((a, b) => b.mtime - a.mtime);

    monitoringFiles.forEach(item => {
      try {
        const data = JSON.parse(fs.readFileSync(item.path, 'utf8'));
        this.reportData.monitoring_data.push({
          timestamp: item.mtime.toISOString(),
          filename: item.file,
          ...data
        });
      } catch (error) {
        console.warn(`Failed to parse ${item.file}:`, error.message);
      }
    });
  }

  calculateSummaryStatistics() {
    console.log(chalk.gray('🧮 Calculating summary statistics...'));
    
    const summary = {
      report_generated_at: new Date().toISOString(),
      data_collection_period: {
        total_load_tests: this.reportData.load_tests.length,
        total_database_tests: this.reportData.database_tests.length,
        total_frontend_tests: this.reportData.frontend_tests.length,
        total_memory_tests: this.reportData.memory_tests.length,
        total_network_tests: this.reportData.network_tests.length,
        total_regression_tests: this.reportData.regression_tests.length,
        total_monitoring_sessions: this.reportData.monitoring_data.length
      }
    };

    // Calculate performance trends
    summary.performance_trends = {
      load_performance: this.calculateLoadPerformanceTrend(),
      database_performance: this.calculateDatabasePerformanceTrend(),
      frontend_performance: this.calculateFrontendPerformanceTrend(),
      memory_usage: this.calculateMemoryUsageTrend()
    };

    // Calculate health scores
    summary.health_scores = {
      overall_score: this.calculateOverallHealthScore(),
      api_performance_score: this.calculateAPIPerformanceScore(),
      database_performance_score: this.calculateDatabasePerformanceScore(),
      frontend_performance_score: this.calculateFrontendPerformanceScore(),
      stability_score: this.calculateStabilityScore()
    };

    // Identify key issues
    summary.key_issues = this.identifyKeyIssues();
    summary.recommendations = this.generateRecommendations();

    this.reportData.summary = summary;
  }

  calculateLoadPerformanceTrend() {
    if (this.reportData.load_tests.length < 2) return { trend: 'insufficient_data' };
    
    const latestTests = this.reportData.load_tests.slice(0, 5); // Last 5 tests
    const responseTimes = latestTests
      .map(test => test.key_metrics?.http_req_duration_avg || 0)
      .filter(time => time > 0);
    
    if (responseTimes.length < 2) return { trend: 'insufficient_data' };
    
    const avgResponseTime = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
    const firstTime = responseTimes[responseTimes.length - 1];
    const lastTime = responseTimes[0];
    const changePercent = ((lastTime - firstTime) / firstTime) * 100;
    
    return {
      trend: changePercent > 10 ? 'degrading' : changePercent < -10 ? 'improving' : 'stable',
      avg_response_time_ms: Math.round(avgResponseTime),
      change_percent: Math.round(changePercent * 100) / 100,
      data_points: responseTimes.length
    };
  }

  calculateDatabasePerformanceTrend() {
    if (this.reportData.database_tests.length === 0) return { trend: 'no_data' };
    
    const latestTest = this.reportData.database_tests[0];
    if (!latestTest.summary) return { trend: 'insufficient_data' };
    
    const passRate = (latestTest.summary.passed_tests / latestTest.summary.total_tests) * 100;
    
    return {
      trend: passRate >= 90 ? 'excellent' : passRate >= 75 ? 'good' : 'needs_attention',
      pass_rate_percent: Math.round(passRate),
      total_tests: latestTest.summary.total_tests,
      failed_tests: latestTest.summary.failed_tests
    };
  }

  calculateFrontendPerformanceTrend() {
    const lighthouseTests = this.reportData.frontend_tests.filter(test => test.type === 'lighthouse');
    if (lighthouseTests.length === 0) return { trend: 'no_data' };
    
    const latestTest = lighthouseTests[0];
    const avgScore = latestTest.summary?.average_scores?.performance || 0;
    
    return {
      trend: avgScore >= 90 ? 'excellent' : avgScore >= 70 ? 'good' : avgScore >= 50 ? 'needs_improvement' : 'poor',
      avg_performance_score: avgScore,
      total_audits: latestTest.summary?.total_audits || 0,
      passed_audits: latestTest.summary?.passed || 0
    };
  }

  calculateMemoryUsageTrend() {
    if (this.reportData.memory_tests.length === 0) return { trend: 'no_data' };
    
    const latestTest = this.reportData.memory_tests[0];
    const leakDetected = latestTest.results?.browser_memory_tests?.some(test => 
      test.analysis?.leak_detected
    ) || false;
    
    return {
      trend: leakDetected ? 'memory_leaks_detected' : 'stable',
      leak_patterns_detected: latestTest.summary?.leak_patterns_detected || 0,
      browser_tests_passed: latestTest.summary?.browser_tests?.passed || 0,
      node_tests_passed: latestTest.summary?.node_tests?.passed || 0
    };
  }

  calculateOverallHealthScore() {
    let score = 100;
    let factors = 0;
    
    // API Performance factor (25%)
    const apiScore = this.calculateAPIPerformanceScore();
    score += apiScore * 0.25;
    factors += 0.25;
    
    // Database Performance factor (25%)
    const dbScore = this.calculateDatabasePerformanceScore();
    score += dbScore * 0.25;
    factors += 0.25;
    
    // Frontend Performance factor (30%)
    const frontendScore = this.calculateFrontendPerformanceScore();
    score += frontendScore * 0.30;
    factors += 0.30;
    
    // Stability factor (20%)
    const stabilityScore = this.calculateStabilityScore();
    score += stabilityScore * 0.20;
    factors += 0.20;
    
    return Math.round(score / (factors + 1)); // +1 for the initial 100
  }

  calculateAPIPerformanceScore() {
    if (this.reportData.load_tests.length === 0) return 50; // Default middle score
    
    const latestTest = this.reportData.load_tests[0];
    if (!latestTest.key_metrics) return 50;
    
    const avgResponseTime = latestTest.key_metrics.http_req_duration_avg;
    const errorRate = latestTest.key_metrics.http_req_failed_rate || 0;
    
    let score = 100;
    
    // Response time scoring
    if (avgResponseTime > 1000) score -= 40; // > 1s
    else if (avgResponseTime > 500) score -= 20; // > 500ms
    else if (avgResponseTime > 200) score -= 10; // > 200ms
    
    // Error rate scoring
    if (errorRate > 0.05) score -= 30; // > 5%
    else if (errorRate > 0.01) score -= 15; // > 1%
    
    return Math.max(0, score);
  }

  calculateDatabasePerformanceScore() {
    if (this.reportData.database_tests.length === 0) return 50;
    
    const latestTest = this.reportData.database_tests[0];
    if (!latestTest.summary) return 50;
    
    const passRate = (latestTest.summary.passed_tests / latestTest.summary.total_tests) * 100;
    return Math.round(passRate);
  }

  calculateFrontendPerformanceScore() {
    const lighthouseTests = this.reportData.frontend_tests.filter(test => test.type === 'lighthouse');
    if (lighthouseTests.length === 0) return 50;
    
    const latestTest = lighthouseTests[0];
    return latestTest.summary?.average_scores?.performance || 50;
  }

  calculateStabilityScore() {
    let score = 100;
    
    // Check for memory leaks
    if (this.reportData.memory_tests.length > 0) {
      const latestMemoryTest = this.reportData.memory_tests[0];
      const leakDetected = latestMemoryTest.results?.browser_memory_tests?.some(test => 
        test.analysis?.leak_detected
      ) || false;
      
      if (leakDetected) score -= 30;
    }
    
    // Check for regressions
    if (this.reportData.regression_tests.length > 0) {
      const latestRegressionTest = this.reportData.regression_tests[0];
      const criticalRegressions = latestRegressionTest.summary?.critical_regressions || 0;
      const totalRegressions = latestRegressionTest.summary?.total_regressions || 0;
      
      score -= criticalRegressions * 20;
      score -= totalRegressions * 5;
    }
    
    return Math.max(0, score);
  }

  identifyKeyIssues() {
    const issues = [];
    
    // Check API performance issues
    if (this.reportData.load_tests.length > 0) {
      const latestTest = this.reportData.load_tests[0];
      if (latestTest.key_metrics?.http_req_duration_avg > 1000) {
        issues.push({
          category: 'API Performance',
          severity: 'HIGH',
          description: `Average API response time is ${latestTest.key_metrics.http_req_duration_avg}ms (threshold: 1000ms)`,
          recommendation: 'Optimize API endpoints and database queries'
        });
      }
      
      if (latestTest.key_metrics?.http_req_failed_rate > 0.05) {
        issues.push({
          category: 'API Reliability',
          severity: 'CRITICAL',
          description: `API error rate is ${(latestTest.key_metrics.http_req_failed_rate * 100).toFixed(2)}% (threshold: 5%)`,
          recommendation: 'Investigate and fix API failures'
        });
      }
    }
    
    // Check frontend performance issues
    const lighthouseTests = this.reportData.frontend_tests.filter(test => test.type === 'lighthouse');
    if (lighthouseTests.length > 0) {
      const latestTest = lighthouseTests[0];
      if (latestTest.summary?.average_scores?.performance < 50) {
        issues.push({
          category: 'Frontend Performance',
          severity: 'HIGH',
          description: `Average Lighthouse performance score is ${latestTest.summary.average_scores.performance}/100`,
          recommendation: 'Optimize bundle size, images, and critical rendering path'
        });
      }
    }
    
    // Check memory leak issues
    if (this.reportData.memory_tests.length > 0) {
      const latestTest = this.reportData.memory_tests[0];
      if (latestTest.summary?.leak_patterns_detected > 0) {
        issues.push({
          category: 'Memory Management',
          severity: 'MEDIUM',
          description: `${latestTest.summary.leak_patterns_detected} memory leak patterns detected`,
          recommendation: 'Review memory management practices and fix identified leaks'
        });
      }
    }
    
    // Check regression issues
    if (this.reportData.regression_tests.length > 0) {
      const latestTest = this.reportData.regression_tests[0];
      if (latestTest.summary?.critical_regressions > 0) {
        issues.push({
          category: 'Performance Regression',
          severity: 'CRITICAL',
          description: `${latestTest.summary.critical_regressions} critical performance regressions detected`,
          recommendation: 'Investigate recent changes and revert problematic commits'
        });
      }
    }
    
    return issues;
  }

  generateRecommendations() {
    const recommendations = [];
    const summary = this.reportData.summary;
    
    // API Performance recommendations
    if (summary.health_scores.api_performance_score < 80) {
      recommendations.push({
        priority: 'HIGH',
        category: 'API Performance',
        title: 'Optimize API Response Times',
        description: 'Implement caching, optimize database queries, and consider API rate limiting',
        estimated_impact: 'High',
        effort: 'Medium'
      });
    }
    
    // Database recommendations
    if (summary.health_scores.database_performance_score < 90) {
      recommendations.push({
        priority: 'MEDIUM',
        category: 'Database Performance',
        title: 'Database Optimization',
        description: 'Review slow queries, add missing indexes, and optimize connection pooling',
        estimated_impact: 'Medium',
        effort: 'Medium'
      });
    }
    
    // Frontend recommendations
    if (summary.health_scores.frontend_performance_score < 70) {
      recommendations.push({
        priority: 'HIGH',
        category: 'Frontend Performance',
        title: 'Frontend Optimization',
        description: 'Implement code splitting, optimize images, and improve loading strategies',
        estimated_impact: 'High',
        effort: 'High'
      });
    }
    
    // Stability recommendations
    if (summary.health_scores.stability_score < 90) {
      recommendations.push({
        priority: 'HIGH',
        category: 'System Stability',
        title: 'Address Stability Issues',
        description: 'Fix memory leaks, resolve performance regressions, and improve error handling',
        estimated_impact: 'High',
        effort: 'Medium'
      });
    }
    
    // General recommendations
    recommendations.push({
      priority: 'LOW',
      category: 'Monitoring',
      title: 'Continuous Performance Monitoring',
      description: 'Set up automated performance monitoring and alerting for proactive issue detection',
      estimated_impact: 'Medium',
      effort: 'Low'
    });
    
    return recommendations;
  }

  async generateJSONReport() {
    const reportPath = path.join(this.outputDir, 'performance-report.json');
    
    fs.writeFileSync(reportPath, JSON.stringify(this.reportData, null, 2));
    console.log(chalk.green(`✅ JSON report generated: ${reportPath}`));
  }

  async generateHTMLReport(config) {
    const htmlTemplate = this.createHTMLTemplate(config);
    const reportPath = path.join(this.outputDir, 'performance-report.html');
    
    fs.writeFileSync(reportPath, htmlTemplate);
    console.log(chalk.green(`✅ HTML report generated: ${reportPath}`));
  }

  createHTMLTemplate(config) {
    const summary = this.reportData.summary;
    
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HeartConnect Performance Report</title>
    <style>
        ${this.getHTMLStyles()}
    </style>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body>
    <div class="container">
        <header class="report-header">
            <h1>HeartConnect Performance Report</h1>
            <div class="report-meta">
                <p>Generated: ${new Date(summary.report_generated_at).toLocaleString()}</p>
                <div class="health-score">
                    <h2>Overall Health Score</h2>
                    <div class="score ${this.getScoreClass(summary.health_scores.overall_score)}">
                        ${summary.health_scores.overall_score}/100
                    </div>
                </div>
            </div>
        </header>

        <section class="executive-summary">
            <h2>Executive Summary</h2>
            <div class="summary-grid">
                <div class="summary-card">
                    <h3>API Performance</h3>
                    <div class="score ${this.getScoreClass(summary.health_scores.api_performance_score)}">
                        ${summary.health_scores.api_performance_score}/100
                    </div>
                    <p class="trend">${summary.performance_trends.load_performance.trend}</p>
                </div>
                <div class="summary-card">
                    <h3>Database Performance</h3>
                    <div class="score ${this.getScoreClass(summary.health_scores.database_performance_score)}">
                        ${summary.health_scores.database_performance_score}/100
                    </div>
                    <p class="trend">${summary.performance_trends.database_performance.trend}</p>
                </div>
                <div class="summary-card">
                    <h3>Frontend Performance</h3>
                    <div class="score ${this.getScoreClass(summary.health_scores.frontend_performance_score)}">
                        ${summary.health_scores.frontend_performance_score}/100
                    </div>
                    <p class="trend">${summary.performance_trends.frontend_performance.trend}</p>
                </div>
                <div class="summary-card">
                    <h3>System Stability</h3>
                    <div class="score ${this.getScoreClass(summary.health_scores.stability_score)}">
                        ${summary.health_scores.stability_score}/100
                    </div>
                    <p class="trend">${summary.performance_trends.memory_usage.trend}</p>
                </div>
            </div>
        </section>

        ${this.generateKeyIssuesSection(summary.key_issues)}
        ${this.generateRecommendationsSection(summary.recommendations)}
        ${this.generateTestResultsSection()}
        
        ${config.includeCharts ? this.generateChartsSection() : ''}
    </div>

    <script>
        ${this.getJavaScriptForCharts()}
    </script>
</body>
</html>`;
  }

  getHTMLStyles() {
    return `
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .report-header { background: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .report-header h1 { color: #2c3e50; margin-bottom: 10px; }
        .report-meta { display: flex; justify-content: space-between; align-items: center; }
        .health-score { text-align: right; }
        .health-score h2 { font-size: 16px; color: #666; margin-bottom: 10px; }
        .score { font-size: 48px; font-weight: bold; padding: 20px; border-radius: 10px; text-align: center; }
        .score.excellent { background: #d4edda; color: #155724; }
        .score.good { background: #fff3cd; color: #856404; }
        .score.poor { background: #f8d7da; color: #721c24; }
        .executive-summary { background: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-top: 20px; }
        .summary-card { padding: 20px; border: 1px solid #ddd; border-radius: 8px; text-align: center; }
        .summary-card h3 { margin-bottom: 15px; color: #2c3e50; }
        .summary-card .score { font-size: 32px; margin: 10px 0; }
        .trend { font-style: italic; color: #666; text-transform: capitalize; }
        .section { background: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .issues-list, .recommendations-list { list-style: none; }
        .issue-item, .recommendation-item { padding: 15px; margin: 10px 0; border-left: 4px solid #ddd; background: #f8f9fa; border-radius: 4px; }
        .issue-item.critical { border-color: #dc3545; }
        .issue-item.high { border-color: #fd7e14; }
        .issue-item.medium { border-color: #ffc107; }
        .recommendation-item.HIGH { border-color: #dc3545; }
        .recommendation-item.MEDIUM { border-color: #ffc107; }
        .recommendation-item.LOW { border-color: #28a745; }
        .chart-container { margin: 20px 0; height: 400px; }
        .test-results-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
        .test-result-card { padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
        .test-result-card h4 { color: #2c3e50; margin-bottom: 10px; }
    `;
  }

  generateKeyIssuesSection(issues) {
    if (issues.length === 0) {
      return '<section class="section"><h2>Key Issues</h2><p>No critical issues identified.</p></section>';
    }
    
    return `
        <section class="section">
            <h2>Key Issues (${issues.length})</h2>
            <ul class="issues-list">
                ${issues.map(issue => `
                    <li class="issue-item ${issue.severity.toLowerCase()}">
                        <h4>${issue.category} - ${issue.severity}</h4>
                        <p>${issue.description}</p>
                        <p><strong>Recommendation:</strong> ${issue.recommendation}</p>
                    </li>
                `).join('')}
            </ul>
        </section>
    `;
  }

  generateRecommendationsSection(recommendations) {
    return `
        <section class="section">
            <h2>Recommendations (${recommendations.length})</h2>
            <ul class="recommendations-list">
                ${recommendations.map(rec => `
                    <li class="recommendation-item ${rec.priority}">
                        <h4>${rec.title} - ${rec.priority} Priority</h4>
                        <p><strong>Category:</strong> ${rec.category}</p>
                        <p>${rec.description}</p>
                        <p><strong>Estimated Impact:</strong> ${rec.estimated_impact} | <strong>Effort:</strong> ${rec.effort}</p>
                    </li>
                `).join('')}
            </ul>
        </section>
    `;
  }

  generateTestResultsSection() {
    return `
        <section class="section">
            <h2>Test Results Summary</h2>
            <div class="test-results-grid">
                <div class="test-result-card">
                    <h4>Load Tests</h4>
                    <p>Total runs: ${this.reportData.load_tests.length}</p>
                </div>
                <div class="test-result-card">
                    <h4>Database Tests</h4>
                    <p>Total runs: ${this.reportData.database_tests.length}</p>
                </div>
                <div class="test-result-card">
                    <h4>Frontend Tests</h4>
                    <p>Total runs: ${this.reportData.frontend_tests.length}</p>
                </div>
                <div class="test-result-card">
                    <h4>Memory Tests</h4>
                    <p>Total runs: ${this.reportData.memory_tests.length}</p>
                </div>
            </div>
        </section>
    `;
  }

  generateChartsSection() {
    return `
        <section class="section">
            <h2>Performance Charts</h2>
            <div class="chart-container">
                <canvas id="performanceChart"></canvas>
            </div>
        </section>
    `;
  }

  getJavaScriptForCharts() {
    return `
        document.addEventListener('DOMContentLoaded', function() {
            const ctx = document.getElementById('performanceChart');
            if (ctx) {
                new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: ['API Performance', 'Database', 'Frontend', 'Stability'],
                        datasets: [{
                            label: 'Health Score',
                            data: [
                                ${this.reportData.summary.health_scores.api_performance_score},
                                ${this.reportData.summary.health_scores.database_performance_score},
                                ${this.reportData.summary.health_scores.frontend_performance_score},
                                ${this.reportData.summary.health_scores.stability_score}
                            ],
                            backgroundColor: [
                                'rgba(54, 162, 235, 0.8)',
                                'rgba(255, 99, 132, 0.8)',
                                'rgba(255, 205, 86, 0.8)',
                                'rgba(75, 192, 192, 0.8)'
                            ]
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            y: {
                                beginAtZero: true,
                                max: 100
                            }
                        }
                    }
                });
            }
        });
    `;
  }

  getScoreClass(score) {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    return 'poor';
  }

  async generateCSVReports() {
    // Generate CSV for different data types
    await this.generateLoadTestCSV();
    await this.generateDatabaseTestCSV();
    await this.generateFrontendTestCSV();
  }

  async generateLoadTestCSV() {
    if (this.reportData.load_tests.length === 0) return;
    
    const csvWriter = createObjectCsvWriter({
      path: path.join(this.outputDir, 'load_tests.csv'),
      header: [
        { id: 'timestamp', title: 'Timestamp' },
        { id: 'http_req_duration_avg', title: 'Avg Response Time (ms)' },
        { id: 'http_req_duration_p95', title: 'P95 Response Time (ms)' },
        { id: 'http_reqs_rate', title: 'Request Rate (req/s)' },
        { id: 'http_req_failed_rate', title: 'Error Rate' }
      ]
    });
    
    const records = this.reportData.load_tests.map(test => ({
      timestamp: test.timestamp,
      http_req_duration_avg: test.key_metrics?.http_req_duration_avg || 0,
      http_req_duration_p95: test.key_metrics?.http_req_duration_p95 || 0,
      http_reqs_rate: test.key_metrics?.http_reqs_rate || 0,
      http_req_failed_rate: test.key_metrics?.http_req_failed_rate || 0
    }));
    
    await csvWriter.writeRecords(records);
    console.log(chalk.green('✅ Load test CSV generated'));
  }

  async generateDatabaseTestCSV() {
    if (this.reportData.database_tests.length === 0) return;
    
    const csvWriter = createObjectCsvWriter({
      path: path.join(this.outputDir, 'database_tests.csv'),
      header: [
        { id: 'timestamp', title: 'Timestamp' },
        { id: 'total_tests', title: 'Total Tests' },
        { id: 'passed_tests', title: 'Passed Tests' },
        { id: 'failed_tests', title: 'Failed Tests' },
        { id: 'pass_rate', title: 'Pass Rate (%)' }
      ]
    });
    
    const records = this.reportData.database_tests.map(test => ({
      timestamp: test.timestamp,
      total_tests: test.summary?.total_tests || 0,
      passed_tests: test.summary?.passed_tests || 0,
      failed_tests: test.summary?.failed_tests || 0,
      pass_rate: test.summary ? Math.round((test.summary.passed_tests / test.summary.total_tests) * 100) : 0
    }));
    
    await csvWriter.writeRecords(records);
    console.log(chalk.green('✅ Database test CSV generated'));
  }

  async generateFrontendTestCSV() {
    const lighthouseTests = this.reportData.frontend_tests.filter(test => test.type === 'lighthouse');
    if (lighthouseTests.length === 0) return;
    
    const csvWriter = createObjectCsvWriter({
      path: path.join(this.outputDir, 'frontend_tests.csv'),
      header: [
        { id: 'timestamp', title: 'Timestamp' },
        { id: 'performance_score', title: 'Performance Score' },
        { id: 'accessibility_score', title: 'Accessibility Score' },
        { id: 'best_practices_score', title: 'Best Practices Score' },
        { id: 'seo_score', title: 'SEO Score' },
        { id: 'total_audits', title: 'Total Audits' },
        { id: 'passed_audits', title: 'Passed Audits' }
      ]
    });
    
    const records = lighthouseTests.map(test => ({
      timestamp: test.timestamp,
      performance_score: test.summary?.average_scores?.performance || 0,
      accessibility_score: test.summary?.average_scores?.accessibility || 0,
      best_practices_score: test.summary?.average_scores?.best_practices || 0,
      seo_score: test.summary?.average_scores?.seo || 0,
      total_audits: test.summary?.total_audits || 0,
      passed_audits: test.summary?.passed || 0
    }));
    
    await csvWriter.writeRecords(records);
    console.log(chalk.green('✅ Frontend test CSV generated'));
  }

  async generateExecutiveSummary() {
    const summaryPath = path.join(this.outputDir, 'executive_summary.md');
    const summary = this.reportData.summary;
    
    const content = `
# HeartConnect Performance Executive Summary

**Report Generated:** ${new Date(summary.report_generated_at).toLocaleString()}

## Overall Health Score: ${summary.health_scores.overall_score}/100

### Performance Breakdown
- **API Performance:** ${summary.health_scores.api_performance_score}/100 (${summary.performance_trends.load_performance.trend})
- **Database Performance:** ${summary.health_scores.database_performance_score}/100 (${summary.performance_trends.database_performance.trend})
- **Frontend Performance:** ${summary.health_scores.frontend_performance_score}/100 (${summary.performance_trends.frontend_performance.trend})
- **System Stability:** ${summary.health_scores.stability_score}/100 (${summary.performance_trends.memory_usage.trend})

## Key Metrics
- Total Load Tests: ${summary.data_collection_period.total_load_tests}
- Total Database Tests: ${summary.data_collection_period.total_database_tests}
- Total Frontend Tests: ${summary.data_collection_period.total_frontend_tests}
- Total Memory Tests: ${summary.data_collection_period.total_memory_tests}

## Critical Issues (${summary.key_issues.filter(issue => issue.severity === 'CRITICAL').length})
${summary.key_issues.filter(issue => issue.severity === 'CRITICAL').map(issue => 
  `- **${issue.category}:** ${issue.description}`
).join('\n') || 'None identified'}

## High Priority Recommendations (${summary.recommendations.filter(rec => rec.priority === 'HIGH').length})
${summary.recommendations.filter(rec => rec.priority === 'HIGH').map(rec => 
  `- **${rec.title}:** ${rec.description}`
).join('\n') || 'None required'}

## Next Steps
1. Address all critical issues immediately
2. Implement high-priority recommendations
3. Continue regular performance monitoring
4. Review and update performance baselines

---
*This report was generated automatically by the HeartConnect Performance Testing Suite.*
`;
    
    fs.writeFileSync(summaryPath, content);
    console.log(chalk.green(`✅ Executive summary generated: ${summaryPath}`));
  }
}

// CLI interface
if (require.main === module) {
  const generator = new PerformanceReportGenerator();
  
  // Parse command line arguments
  const args = process.argv.slice(2);
  const options = {};
  
  args.forEach(arg => {
    if (arg.startsWith('--format=')) {
      options.format = arg.split('=')[1];
    }
    if (arg.startsWith('--time-range=')) {
      options.timeRange = arg.split('=')[1];
    }
    if (arg === '--no-charts') options.includeCharts = false;
    if (arg === '--no-trends') options.includeTrends = false;
  });
  
  console.log(chalk.blue('📊 HeartConnect Performance Report Generator'));
  console.log(chalk.gray(`Format: ${options.format || 'all'}`));
  console.log(chalk.gray(`Time Range: ${options.timeRange || '24h'}`));
  
  generator.generateComprehensiveReport(options).catch(error => {
    console.error(chalk.red('❌ Report generation failed:'), error.message);
    process.exit(1);
  });
}

module.exports = PerformanceReportGenerator;