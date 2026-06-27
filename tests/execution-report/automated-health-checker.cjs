/**
 * Automated Health Checker for HeartConnect
 * Tests application health and generates detailed reports
 * Uses Node.js HTTP requests and basic analysis
 */

const http = require('http');
const https = require('https');
const fs = require('fs').promises;
const url = require('url');

class AutomatedHealthChecker {
  constructor() {
    this.baseUrl = 'http://localhost:5177';
    this.reportDir = '/Users/bharatsethi/projects/heartconnect/HeartConnect/tests/execution-report';
    this.testResults = {
      executionTime: new Date().toISOString(),
      overall: { passed: 0, failed: 0, warnings: 0 },
      routes: [],
      performance: {},
      security: {},
      health: {
        serverResponding: false,
        averageResponseTime: 0,
        errorRate: 0,
        uptime: 'unknown'
      }
    };
  }

  async initialize() {
    console.log('🚀 Initializing Automated Health Checker...');
    await fs.mkdir(`${this.reportDir}/health-reports`, { recursive: true });
  }

  async testRoute(routePath, routeName) {
    console.log(`🧪 Testing route: ${routeName} (${routePath})`);
    
    const testUrl = `${this.baseUrl}${routePath}`;
    const startTime = Date.now();
    
    try {
      const result = await this.makeHttpRequest(testUrl);
      const responseTime = Date.now() - startTime;
      
      const routeResult = {
        name: routeName,
        path: routePath,
        url: testUrl,
        status: 'passed',
        responseTime,
        statusCode: result.statusCode,
        contentLength: result.data.length,
        headers: result.headers,
        timestamp: new Date().toISOString()
      };

      // Analyze content for basic health indicators
      const content = result.data;
      routeResult.analysis = {
        hasHtml: content.includes('<html'),
        hasReact: content.includes('react') || content.includes('React'),
        hasErrors: content.toLowerCase().includes('error') || content.toLowerCase().includes('exception'),
        hasVite: content.includes('vite') || content.includes('/__vite'),
        titleExtracted: this.extractTitle(content),
        metaDescription: this.extractMetaDescription(content)
      };

      this.testResults.routes.push(routeResult);
      this.testResults.overall.passed++;
      
      console.log(`✅ ${routeName} - PASSED (${responseTime}ms, ${result.statusCode})`);
      return routeResult;

    } catch (error) {
      console.error(`❌ ${routeName} - FAILED:`, error.message);
      
      const routeResult = {
        name: routeName,
        path: routePath,
        url: testUrl,
        status: 'failed',
        error: error.message,
        timestamp: new Date().toISOString()
      };
      
      this.testResults.routes.push(routeResult);
      this.testResults.overall.failed++;
      return routeResult;
    }
  }

  async makeHttpRequest(url) {
    return new Promise((resolve, reject) => {
      const parsedUrl = new URL(url);
      const client = parsedUrl.protocol === 'https:' ? https : http;
      
      const req = client.get(url, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: data
          });
        });
      });
      
      req.on('error', (error) => {
        reject(error);
      });
      
      req.setTimeout(30000, () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });
    });
  }

  extractTitle(html) {
    const match = html.match(/<title[^>]*>(.*?)<\/title>/i);
    return match ? match[1].trim() : 'No title found';
  }

  extractMetaDescription(html) {
    const match = html.match(/<meta[^>]*name=['"]description['"][^>]*content=['"]([^'"]*)['"]/i);
    return match ? match[1].trim() : 'No meta description found';
  }

  async performHealthChecks() {
    console.log('🏥 Performing Application Health Checks...');
    
    try {
      // Basic server health check
      const healthUrl = `${this.baseUrl}/`;
      const startTime = Date.now();
      const result = await this.makeHttpRequest(healthUrl);
      const responseTime = Date.now() - startTime;
      
      this.testResults.health = {
        serverResponding: result.statusCode >= 200 && result.statusCode < 400,
        averageResponseTime: responseTime,
        statusCode: result.statusCode,
        serverHeaders: result.headers,
        contentType: result.headers['content-type'] || 'unknown',
        lastChecked: new Date().toISOString()
      };

      // Check for common development indicators
      const content = result.data;
      this.testResults.health.developmentMode = {
        hasViteHMR: content.includes('/@vite/client') || content.includes('vite'),
        hasSourceMaps: content.includes('.map'),
        hasDevtools: content.includes('__REACT_DEVTOOLS_GLOBAL_HOOK__'),
        isMinified: !content.includes('\n  ') && content.length > 1000
      };

      console.log('✅ Health checks completed');
      
    } catch (error) {
      console.log('❌ Health check failed:', error.message);
      this.testResults.health.serverResponding = false;
      this.testResults.health.error = error.message;
    }
  }

  async performSecurityAnalysis() {
    console.log('🛡️ Performing Basic Security Analysis...');
    
    try {
      const result = await this.makeHttpRequest(this.baseUrl);
      const headers = result.headers;
      
      this.testResults.security = {
        https: this.baseUrl.startsWith('https://'),
        headers: {
          'x-frame-options': headers['x-frame-options'] || 'missing',
          'x-content-type-options': headers['x-content-type-options'] || 'missing',
          'x-xss-protection': headers['x-xss-protection'] || 'missing',
          'strict-transport-security': headers['strict-transport-security'] || 'missing',
          'content-security-policy': headers['content-security-policy'] || 'missing',
          'server': headers['server'] || 'hidden'
        },
        score: 0
      };
      
      // Calculate security score
      let score = 0;
      if (this.testResults.security.https) score += 20;
      if (this.testResults.security.headers['x-frame-options'] !== 'missing') score += 15;
      if (this.testResults.security.headers['x-content-type-options'] !== 'missing') score += 15;
      if (this.testResults.security.headers['x-xss-protection'] !== 'missing') score += 10;
      if (this.testResults.security.headers['strict-transport-security'] !== 'missing') score += 20;
      if (this.testResults.security.headers['content-security-policy'] !== 'missing') score += 20;
      
      this.testResults.security.score = score;
      this.testResults.security.grade = score >= 80 ? 'A' : score >= 60 ? 'B' : score >= 40 ? 'C' : 'D';
      
    } catch (error) {
      console.log('❌ Security analysis failed:', error.message);
      this.testResults.security = { error: error.message, score: 0, grade: 'F' };
    }
  }

  calculateMetrics() {
    const routes = this.testResults.routes.filter(r => r.responseTime);
    
    if (routes.length > 0) {
      const responseTimes = routes.map(r => r.responseTime);
      this.testResults.performance = {
        averageResponseTime: Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length),
        fastestResponse: Math.min(...responseTimes),
        slowestResponse: Math.max(...responseTimes),
        totalRoutesTested: routes.length,
        successfulRoutes: routes.filter(r => r.status === 'passed').length,
        failedRoutes: routes.filter(r => r.status === 'failed').length
      };
    }
  }

  async generateHealthReport() {
    console.log('📊 Generating Health Report...');
    
    const reportHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>HeartConnect - Automated Health Report</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; background: #f8fafc; }
        .container { max-width: 1400px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10B981 0%, #059669 100%); color: white; padding: 40px 20px; text-align: center; margin: -20px -20px 30px; border-radius: 10px; }
        .header h1 { font-size: 2.5rem; margin-bottom: 10px; }
        .header p { font-size: 1.1rem; opacity: 0.9; }
        .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 40px; }
        .summary-card { background: white; border-radius: 10px; padding: 25px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        .summary-card h3 { color: #374151; margin-bottom: 10px; font-size: 1.1rem; }
        .summary-card .metric { font-size: 2.2rem; font-weight: bold; margin-bottom: 5px; }
        .success { color: #10B981; }
        .error { color: #EF4444; }
        .warning { color: #F59E0B; }
        .info { color: #3B82F6; }
        .section { background: white; border-radius: 10px; padding: 30px; margin-bottom: 30px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
        .section h2 { color: #1F2937; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid #E5E7EB; font-size: 1.5rem; }
        .route-result { margin-bottom: 20px; padding: 20px; background: #F9FAFB; border-radius: 8px; border: 1px solid #E5E7EB; }
        .route-result h3 { color: #374151; margin-bottom: 10px; }
        .status-badge { padding: 6px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: bold; text-transform: uppercase; }
        .status-passed { background: #D1FAE5; color: #065F46; }
        .status-failed { background: #FEE2E2; color: #991B1B; }
        .metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 20px 0; }
        .metric-item { background: #F3F4F6; padding: 20px; border-radius: 8px; text-align: center; }
        .metric-item strong { display: block; color: #374151; margin-bottom: 5px; }
        .health-indicator { display: inline-block; width: 12px; height: 12px; border-radius: 50%; margin-right: 8px; }
        .health-good { background: #10B981; }
        .health-warning { background: #F59E0B; }
        .health-bad { background: #EF4444; }
        .security-score { font-size: 3rem; font-weight: bold; text-align: center; padding: 30px; }
        .grade-a { color: #10B981; }
        .grade-b { color: #3B82F6; }
        .grade-c { color: #F59E0B; }
        .grade-d { color: #EF4444; }
        .grade-f { color: #DC2626; }
        .timestamp { color: #6B7280; font-size: 0.9rem; }
        pre { background: #1F2937; color: #E5E7EB; padding: 15px; border-radius: 6px; overflow-x: auto; font-size: 0.85rem; }
        .alert { padding: 15px; border-radius: 8px; margin: 15px 0; }
        .alert-info { background: #DBEAFE; border: 1px solid #3B82F6; color: #1E40AF; }
        .alert-success { background: #D1FAE5; border: 1px solid #10B981; color: #065F46; }
        .alert-warning { background: #FEF3C7; border: 1px solid #F59E0B; color: #92400E; }
        .alert-error { background: #FEE2E2; border: 1px solid #EF4444; color: #991B1B; }
        .recommendations { background: #F0F9FF; border-left: 4px solid #3B82F6; padding: 20px; border-radius: 6px; }
        .recommendations ul { margin-left: 20px; }
        .recommendations li { margin: 8px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🏥 HeartConnect Health Report</h1>
          <p>Automated Application Health & Performance Analysis</p>
          <p class="timestamp">Generated: ${this.testResults.executionTime}</p>
        </div>

        <div class="summary-grid">
          <div class="summary-card">
            <h3>🎯 Routes Tested</h3>
            <div class="metric info">${this.testResults.routes.length}</div>
            <p>Application endpoints analyzed</p>
          </div>
          
          <div class="summary-card">
            <h3>✅ Successful Tests</h3>
            <div class="metric success">${this.testResults.overall.passed}</div>
            <p>Routes responding correctly</p>
          </div>
          
          <div class="summary-card">
            <h3>❌ Failed Tests</h3>
            <div class="metric error">${this.testResults.overall.failed}</div>
            <p>Routes with issues</p>
          </div>
          
          <div class="summary-card">
            <h3>⚡ Avg Response</h3>
            <div class="metric ${this.testResults.performance?.averageResponseTime < 1000 ? 'success' : this.testResults.performance?.averageResponseTime < 3000 ? 'warning' : 'error'}">${this.testResults.performance?.averageResponseTime || 0}ms</div>
            <p>Average response time</p>
          </div>
        </div>

        <div class="section">
          <h2>🏥 Application Health Status</h2>
          ${this.generateHealthStatusHtml()}
        </div>

        <div class="section">
          <h2>🗺️ Route Analysis Results</h2>
          ${this.generateRouteResultsHtml()}
        </div>

        <div class="section">
          <h2>⚡ Performance Metrics</h2>
          ${this.generatePerformanceHtml()}
        </div>

        <div class="section">
          <h2>🛡️ Security Analysis</h2>
          ${this.generateSecurityHtml()}
        </div>

        <div class="section">
          <h2>💡 Recommendations & Next Steps</h2>
          ${this.generateRecommendationsHtml()}
        </div>

        <div class="section">
          <h2>📊 Technical Summary</h2>
          ${this.generateTechnicalSummaryHtml()}
        </div>
      </div>
    </body>
    </html>`;

    await fs.writeFile(`${this.reportDir}/health-reports/automated-health-report.html`, reportHtml);
    
    // Also generate a JSON report for programmatic access
    const jsonReport = {
      ...this.testResults,
      summary: {
        totalTests: this.testResults.routes.length,
        passedTests: this.testResults.overall.passed,
        failedTests: this.testResults.overall.failed,
        healthScore: this.calculateHealthScore(),
        securityGrade: this.testResults.security?.grade || 'Unknown',
        averageResponseTime: this.testResults.performance?.averageResponseTime || 0
      }
    };
    
    await fs.writeFile(`${this.reportDir}/health-reports/automated-health-report.json`, JSON.stringify(jsonReport, null, 2));
    
    console.log('✅ Health report generated!');
    console.log(`📊 HTML Report: file://${this.reportDir}/health-reports/automated-health-report.html`);
    console.log(`📋 JSON Report: ${this.reportDir}/health-reports/automated-health-report.json`);
  }

  calculateHealthScore() {
    const total = this.testResults.overall.passed + this.testResults.overall.failed;
    if (total === 0) return 0;
    
    let baseScore = Math.round((this.testResults.overall.passed / total) * 100);
    
    // Adjust based on performance
    if (this.testResults.performance?.averageResponseTime > 3000) baseScore -= 10;
    else if (this.testResults.performance?.averageResponseTime < 1000) baseScore += 5;
    
    // Adjust based on security
    if (this.testResults.security?.score) {
      const securityAdjustment = (this.testResults.security.score - 50) / 10;
      baseScore += Math.round(securityAdjustment);
    }
    
    return Math.max(0, Math.min(100, baseScore));
  }

  generateHealthStatusHtml() {
    const health = this.testResults.health;
    const serverStatus = health.serverResponding;
    
    return `
      <div class="alert ${serverStatus ? 'alert-success' : 'alert-error'}">
        <h4>
          <span class="health-indicator ${serverStatus ? 'health-good' : 'health-bad'}"></span>
          Server Status: ${serverStatus ? 'Online & Responding' : 'Offline or Not Responding'}
        </h4>
        ${serverStatus ? `
          <p><strong>Response Time:</strong> ${health.averageResponseTime}ms</p>
          <p><strong>Status Code:</strong> ${health.statusCode}</p>
          <p><strong>Content Type:</strong> ${health.contentType}</p>
        ` : `
          <p><strong>Error:</strong> ${health.error || 'Server not responding'}</p>
        `}
      </div>

      ${health.developmentMode ? `
        <div class="alert alert-info">
          <h4>🛠️ Development Environment Detected</h4>
          <ul>
            <li>Vite HMR: ${health.developmentMode.hasViteHMR ? '✅ Active' : '❌ Not detected'}</li>
            <li>Source Maps: ${health.developmentMode.hasSourceMaps ? '✅ Available' : '❌ Not found'}</li>
            <li>React DevTools: ${health.developmentMode.hasDevtools ? '✅ Enabled' : '❌ Not found'}</li>
            <li>Code Minification: ${health.developmentMode.isMinified ? '✅ Minified' : '❌ Development build'}</li>
          </ul>
        </div>
      ` : ''}
    `;
  }

  generateRouteResultsHtml() {
    return this.testResults.routes.map(route => `
      <div class="route-result">
        <h3>
          ${route.name}
          <span class="status-badge status-${route.status}">${route.status}</span>
        </h3>
        
        <p><strong>URL:</strong> <code>${route.url}</code></p>
        
        ${route.status === 'passed' ? `
          <div class="metrics-grid">
            <div class="metric-item">
              <strong>Response Time</strong>
              <span class="${route.responseTime < 1000 ? 'success' : route.responseTime < 3000 ? 'warning' : 'error'}">${route.responseTime}ms</span>
            </div>
            <div class="metric-item">
              <strong>Status Code</strong>
              <span class="success">${route.statusCode}</span>
            </div>
            <div class="metric-item">
              <strong>Content Size</strong>
              <span>${(route.contentLength / 1024).toFixed(1)}KB</span>
            </div>
            <div class="metric-item">
              <strong>Content Type</strong>
              <span>${route.headers['content-type'] || 'Unknown'}</span>
            </div>
          </div>

          ${route.analysis ? `
            <h4>🔍 Content Analysis:</h4>
            <ul>
              <li>HTML Document: ${route.analysis.hasHtml ? '✅ Yes' : '❌ No'}</li>
              <li>React Application: ${route.analysis.hasReact ? '✅ Detected' : '❌ Not detected'}</li>
              <li>Vite Development: ${route.analysis.hasVite ? '✅ Active' : '❌ Not detected'}</li>
              <li>Error Indicators: ${route.analysis.hasErrors ? '⚠️ Found' : '✅ None detected'}</li>
              <li>Page Title: "${route.analysis.titleExtracted}"</li>
              <li>Meta Description: "${route.analysis.metaDescription}"</li>
            </ul>
          ` : ''}
        ` : `
          <div class="alert alert-error">
            <strong>❌ Error:</strong> ${route.error}
          </div>
        `}
        
        <p class="timestamp">Tested: ${new Date(route.timestamp).toLocaleString()}</p>
      </div>
    `).join('');
  }

  generatePerformanceHtml() {
    const perf = this.testResults.performance;
    
    if (!perf || Object.keys(perf).length === 0) {
      return '<p class="alert alert-warning">⚠️ No performance data available</p>';
    }

    return `
      <div class="metrics-grid">
        <div class="metric-item">
          <strong>Average Response Time</strong>
          <span class="metric ${perf.averageResponseTime < 1000 ? 'success' : perf.averageResponseTime < 3000 ? 'warning' : 'error'}">${perf.averageResponseTime}ms</span>
        </div>
        <div class="metric-item">
          <strong>Fastest Response</strong>
          <span class="metric success">${perf.fastestResponse}ms</span>
        </div>
        <div class="metric-item">
          <strong>Slowest Response</strong>
          <span class="metric ${perf.slowestResponse < 3000 ? 'warning' : 'error'}">${perf.slowestResponse}ms</span>
        </div>
        <div class="metric-item">
          <strong>Success Rate</strong>
          <span class="metric ${perf.successfulRoutes === perf.totalRoutesTested ? 'success' : 'warning'}">${Math.round((perf.successfulRoutes / perf.totalRoutesTested) * 100)}%</span>
        </div>
      </div>

      <div class="recommendations">
        <h4>⚡ Performance Recommendations:</h4>
        <ul>
          ${perf.averageResponseTime > 2000 ? '<li>Consider optimizing server response times</li>' : ''}
          ${perf.slowestResponse > 5000 ? '<li>Investigate slow-loading routes for optimization opportunities</li>' : ''}
          ${perf.failedRoutes > 0 ? '<li>Fix failed routes to improve overall reliability</li>' : ''}
          <li>Consider implementing caching strategies for improved performance</li>
          <li>Monitor performance trends over time</li>
        </ul>
      </div>
    `;
  }

  generateSecurityHtml() {
    const security = this.testResults.security;
    
    if (!security || security.error) {
      return `<p class="alert alert-error">❌ Security analysis failed: ${security?.error || 'Unknown error'}</p>`;
    }

    return `
      <div class="security-score grade-${security.grade.toLowerCase()}">
        Security Grade: ${security.grade}
        <div style="font-size: 1rem; font-weight: normal; margin-top: 10px;">Score: ${security.score}/100</div>
      </div>

      <h4>🔒 Security Headers Analysis:</h4>
      <div class="metrics-grid">
        ${Object.entries(security.headers).map(([header, value]) => `
          <div class="metric-item">
            <strong>${header.replace(/-/g, ' ').toUpperCase()}</strong>
            <span class="${value === 'missing' ? 'error' : 'success'}">${value === 'missing' ? '❌ Missing' : '✅ Present'}</span>
          </div>
        `).join('')}
      </div>

      <div class="alert ${security.grade === 'A' ? 'alert-success' : security.grade === 'B' ? 'alert-info' : 'alert-warning'}">
        <h4>🛡️ Security Assessment:</h4>
        <p><strong>HTTPS:</strong> ${security.https ? '✅ Enabled' : '❌ Not enabled (development)'}</p>
        <p><strong>Overall Security:</strong> ${security.grade === 'A' ? 'Excellent' : security.grade === 'B' ? 'Good' : security.grade === 'C' ? 'Needs improvement' : 'Poor'}</p>
      </div>

      ${security.score < 70 ? `
        <div class="recommendations">
          <h4>🔧 Security Improvements:</h4>
          <ul>
            ${security.headers['x-frame-options'] === 'missing' ? '<li>Add X-Frame-Options header to prevent clickjacking</li>' : ''}
            ${security.headers['x-content-type-options'] === 'missing' ? '<li>Add X-Content-Type-Options header to prevent MIME sniffing</li>' : ''}
            ${security.headers['content-security-policy'] === 'missing' ? '<li>Implement Content Security Policy (CSP)</li>' : ''}
            ${!security.https ? '<li>Enable HTTPS in production</li>' : ''}
            <li>Review and implement additional security headers</li>
            <li>Consider security testing tools for deeper analysis</li>
          </ul>
        </div>
      ` : ''}
    `;
  }

  generateRecommendationsHtml() {
    const recommendations = [];
    
    // Performance recommendations
    if (this.testResults.performance?.averageResponseTime > 2000) {
      recommendations.push('🚀 Optimize server response times - current average is above 2 seconds');
    }
    
    // Security recommendations
    if (this.testResults.security?.score < 70) {
      recommendations.push('🛡️ Improve security headers implementation');
    }
    
    // Health recommendations
    if (this.testResults.overall.failed > 0) {
      recommendations.push('❌ Fix failed route tests to improve application reliability');
    }
    
    // General recommendations
    recommendations.push(
      '📊 Implement comprehensive monitoring and alerting',
      '🔄 Set up automated health checks with regular intervals',
      '📱 Test mobile responsiveness and cross-browser compatibility',
      '♿ Perform accessibility audit using automated tools',
      '🧪 Add unit and integration tests for better coverage',
      '📈 Monitor performance trends over time',
      '🔒 Regular security audits and penetration testing',
      '📋 Document test procedures and results'
    );

    return `
      <div class="alert alert-info">
        <h4>🎯 Priority Actions:</h4>
        <ul>
          ${recommendations.slice(0, 5).map(rec => `<li>${rec}</li>`).join('')}
        </ul>
      </div>

      <div class="recommendations">
        <h4>💡 Additional Recommendations:</h4>
        <ul>
          ${recommendations.slice(5).map(rec => `<li>${rec}</li>`).join('')}
        </ul>
      </div>

      <div class="alert alert-success">
        <h4>📋 Next Steps:</h4>
        <ol>
          <li>Address any failed route tests immediately</li>
          <li>Implement missing security headers</li>
          <li>Optimize performance bottlenecks</li>
          <li>Set up continuous monitoring</li>
          <li>Schedule regular health check reports</li>
        </ol>
      </div>
    `;
  }

  generateTechnicalSummaryHtml() {
    const summary = {
      testExecution: {
        duration: 'Automated',
        timestamp: this.testResults.executionTime,
        routesTested: this.testResults.routes.length,
        successRate: this.testResults.routes.length > 0 ? Math.round((this.testResults.overall.passed / this.testResults.routes.length) * 100) : 0
      },
      serverInfo: {
        responding: this.testResults.health.serverResponding,
        averageResponse: this.testResults.health.averageResponseTime,
        contentType: this.testResults.health.contentType
      }
    };

    return `
      <pre>${JSON.stringify(summary, null, 2)}</pre>
      
      <div class="metrics-grid">
        <div class="metric-item">
          <strong>Health Score</strong>
          <span class="metric ${this.calculateHealthScore() >= 80 ? 'success' : this.calculateHealthScore() >= 60 ? 'warning' : 'error'}">${this.calculateHealthScore()}%</span>
        </div>
        <div class="metric-item">
          <strong>Test Coverage</strong>
          <span class="metric info">${this.testResults.routes.length} routes</span>
        </div>
        <div class="metric-item">
          <strong>Security Grade</strong>
          <span class="metric grade-${this.testResults.security?.grade?.toLowerCase() || 'unknown'}">${this.testResults.security?.grade || 'Unknown'}</span>
        </div>
        <div class="metric-item">
          <strong>Report Generated</strong>
          <span>${new Date(this.testResults.executionTime).toLocaleString()}</span>
        </div>
      </div>
    `;
  }

  async executeHealthCheck() {
    console.log('🎯 Starting Automated Health Check...');
    console.log(`🔗 Application URL: ${this.baseUrl}`);
    
    const routes = [
      { path: '/', name: 'Landing Page' },
      { path: '/test', name: 'Test Management' },
      { path: '/individual', name: 'Individual Dashboard' },
      { path: '/couples', name: 'Couples Dashboard' },
      { path: '/coaching', name: 'Coaching Interface' },
      { path: '/community', name: 'Community Features' }
    ];

    // Perform health checks
    await this.performHealthChecks();
    
    // Test each route
    for (const route of routes) {
      await this.testRoute(route.path, route.name);
      // Small delay between tests
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    // Security analysis
    await this.performSecurityAnalysis();
    
    // Calculate metrics
    this.calculateMetrics();

    // Generate report
    await this.generateHealthReport();
    
    console.log('🎉 Automated Health Check Complete!');
    console.log(`📊 Results: ${this.testResults.overall.passed} passed, ${this.testResults.overall.failed} failed`);
    console.log(`🏥 Health Score: ${this.calculateHealthScore()}%`);
    console.log(`🛡️ Security Grade: ${this.testResults.security?.grade || 'Unknown'}`);
  }
}

// Execute automated health check
(async () => {
  const checker = new AutomatedHealthChecker();
  try {
    await checker.initialize();
    await checker.executeHealthCheck();
  } catch (error) {
    console.error('❌ Health check execution failed:', error);
    process.exit(1);
  }
})();