#!/usr/bin/env node

/**
 * HeartConnect Live Testing Script
 * Comprehensive testing without Playwright dependencies
 */

const https = require('https');
const http = require('http');
const fs = require('fs').promises;
const path = require('path');
const { spawn } = require('child_process');

const BASE_URL = 'http://localhost:5177';
const RESULTS_DIR = path.join(process.cwd(), 'test-results', 'live-testing');

// Test configuration
const testConfig = {
  routes: [
    { path: '/', name: 'home', description: 'Home page' },
    { path: '/auth', name: 'auth', description: 'Authentication page' },
    { path: '/dashboard', name: 'dashboard', description: 'User dashboard' },
    { path: '/test', name: 'test', description: 'Enhanced test route' },
    { path: '/couple', name: 'couple', description: 'Couple management' },
    { path: '/coach', name: 'coach', description: 'Coach dashboard' },
    { path: '/community', name: 'community', description: 'Community platform' },
    { path: '/privacy', name: 'privacy', description: 'Privacy controls' }
  ],
  timeout: 10000,
  userAgent: 'HeartConnect-Live-Testing/1.0'
};

// Ensure results directory exists
async function ensureResultsDir() {
  try {
    await fs.mkdir(RESULTS_DIR, { recursive: true });
    console.log(`📁 Results directory created: ${RESULTS_DIR}`);
  } catch (error) {
    console.error('Failed to create results directory:', error.message);
  }
}

// Make HTTP request with performance monitoring
function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    const urlObj = new URL(url);
    const client = urlObj.protocol === 'https:' ? https : http;
    
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: {
        'User-Agent': testConfig.userAgent,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        ...options.headers
      },
      timeout: testConfig.timeout
    };

    const req = client.request(requestOptions, (res) => {
      let data = '';
      const responseTime = Date.now() - startTime;
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data,
          responseTime,
          size: data.length
        });
      });
    });

    req.on('error', (error) => {
      reject({
        error: error.message,
        responseTime: Date.now() - startTime
      });
    });

    req.on('timeout', () => {
      req.destroy();
      reject({
        error: 'Request timeout',
        responseTime: Date.now() - startTime
      });
    });

    req.end();
  });
}

// Analyze HTML content for features
function analyzeHTMLContent(html, routeName) {
  const analysis = {
    route: routeName,
    hasTitle: /<title[^>]*>([^<]+)<\/title>/i.test(html),
    hasNavigation: /<nav[^>]*>/i.test(html) || /class="[^"]*nav/i.test(html),
    hasMainContent: /<main[^>]*>/i.test(html) || /class="[^"]*main/i.test(html),
    hasFooter: /<footer[^>]*>/i.test(html),
    hasForms: /<form[^>]*>/i.test(html),
    hasButtons: /<button[^>]*>/i.test(html) || /type="submit"/i.test(html),
    hasInputs: /<input[^>]*>/i.test(html),
    hasFileUploads: /type="file"/i.test(html) || /upload/i.test(html),
    hasJavaScript: /<script[^>]*>/i.test(html),
    hasCSS: /<link[^>]*stylesheet/i.test(html) || /<style[^>]*>/i.test(html),
    hasImages: /<img[^>]*>/i.test(html),
    hasAIFeatures: /ai|acharya|chatbot|spiritual|guidance/i.test(html),
    hasPrivacyControls: /privacy|gdpr|consent|data protection/i.test(html),
    hasTestElements: /test|testing|debug|validation/i.test(html),
    responsiveDesign: /viewport|responsive|mobile/i.test(html),
    hasErrors: /error|404|not found|something went wrong/i.test(html),
    bodyLength: html.length,
    titleContent: (html.match(/<title[^>]*>([^<]+)<\/title>/i) || [])[1] || 'No title'
  };

  // Count specific elements
  analysis.elementCounts = {
    divs: (html.match(/<div[^>]*>/g) || []).length,
    buttons: (html.match(/<button[^>]*>/g) || []).length,
    inputs: (html.match(/<input[^>]*>/g) || []).length,
    forms: (html.match(/<form[^>]*>/g) || []).length,
    links: (html.match(/<a[^>]*>/g) || []).length,
    images: (html.match(/<img[^>]*>/g) || []).length,
    scripts: (html.match(/<script[^>]*>/g) || []).length
  };

  return analysis;
}

// Test a specific route
async function testRoute(route) {
  const url = `${BASE_URL}${route.path}`;
  console.log(`🧭 Testing route: ${route.path} (${route.description})`);
  
  try {
    const response = await makeRequest(url);
    const analysis = analyzeHTMLContent(response.body, route.name);
    
    const result = {
      route: route.path,
      name: route.name,
      description: route.description,
      timestamp: new Date().toISOString(),
      performance: {
        statusCode: response.statusCode,
        responseTime: response.responseTime,
        contentSize: response.size,
        contentType: response.headers['content-type'] || 'unknown'
      },
      analysis,
      status: response.statusCode === 200 ? 'passed' : 'warning',
      warnings: []
    };

    // Add warnings for potential issues
    if (response.statusCode !== 200) {
      result.warnings.push(`Non-200 status code: ${response.statusCode}`);
    }
    if (response.responseTime > 3000) {
      result.warnings.push(`Slow response time: ${response.responseTime}ms`);
    }
    if (analysis.hasErrors) {
      result.warnings.push('Error content detected in HTML');
    }
    if (!analysis.hasTitle) {
      result.warnings.push('No title element found');
    }
    if (!analysis.hasNavigation && route.name !== 'auth') {
      result.warnings.push('No navigation elements detected');
    }

    console.log(`${result.status === 'passed' ? '✅' : '⚠️'} ${route.path}: ${response.statusCode} (${response.responseTime}ms)`);
    
    if (result.warnings.length > 0) {
      console.log(`   Warnings: ${result.warnings.join(', ')}`);
    }

    return result;

  } catch (error) {
    console.log(`❌ ${route.path}: ${error.error || error.message}`);
    return {
      route: route.path,
      name: route.name,
      description: route.description,
      timestamp: new Date().toISOString(),
      status: 'failed',
      error: error.error || error.message,
      performance: {
        responseTime: error.responseTime || 0
      }
    };
  }
}

// Test application health
async function testApplicationHealth() {
  console.log('🏥 Testing application health...');
  
  try {
    const healthResult = await makeRequest(BASE_URL);
    
    return {
      isHealthy: healthResult.statusCode === 200,
      statusCode: healthResult.statusCode,
      responseTime: healthResult.responseTime,
      contentSize: healthResult.size,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      isHealthy: false,
      error: error.error || error.message,
      timestamp: new Date().toISOString()
    };
  }
}

// Performance benchmark test
async function runPerformanceBenchmark() {
  console.log('⚡ Running performance benchmark...');
  
  const benchmarkRoutes = ['/', '/dashboard', '/auth'];
  const benchmarkResults = [];
  
  for (const routePath of benchmarkRoutes) {
    const times = [];
    const iterations = 5;
    
    for (let i = 0; i < iterations; i++) {
      try {
        const result = await makeRequest(`${BASE_URL}${routePath}`);
        times.push(result.responseTime);
      } catch (error) {
        times.push(null);
      }
    }
    
    const validTimes = times.filter(t => t !== null);
    const avgTime = validTimes.length > 0 ? validTimes.reduce((a, b) => a + b, 0) / validTimes.length : 0;
    const minTime = validTimes.length > 0 ? Math.min(...validTimes) : 0;
    const maxTime = validTimes.length > 0 ? Math.max(...validTimes) : 0;
    
    benchmarkResults.push({
      route: routePath,
      iterations,
      successfulRequests: validTimes.length,
      averageTime: Math.round(avgTime),
      minTime,
      maxTime,
      times
    });
    
    console.log(`📊 ${routePath}: avg ${Math.round(avgTime)}ms (${minTime}-${maxTime}ms)`);
  }
  
  return benchmarkResults;
}

// Generate comprehensive test report
async function generateTestReport(results) {
  const report = {
    testExecution: {
      timestamp: new Date().toISOString(),
      baseUrl: BASE_URL,
      userAgent: testConfig.userAgent,
      environment: {
        platform: process.platform,
        nodeVersion: process.version,
        architecture: process.arch
      }
    },
    summary: {
      totalRoutes: results.routeTests.length,
      passedRoutes: results.routeTests.filter(r => r.status === 'passed').length,
      warningRoutes: results.routeTests.filter(r => r.status === 'warning').length,
      failedRoutes: results.routeTests.filter(r => r.status === 'failed').length,
      averageResponseTime: Math.round(
        results.routeTests
          .filter(r => r.performance?.responseTime)
          .reduce((sum, r) => sum + r.performance.responseTime, 0) / 
        results.routeTests.filter(r => r.performance?.responseTime).length
      ) || 0
    },
    applicationHealth: results.healthCheck,
    routeTests: results.routeTests,
    performanceBenchmark: results.performanceBenchmarkResults,
    featureAnalysis: {
      routesWithAI: results.routeTests.filter(r => r.analysis?.hasAIFeatures).map(r => r.route),
      routesWithForms: results.routeTests.filter(r => r.analysis?.hasForms).map(r => r.route),
      routesWithUploads: results.routeTests.filter(r => r.analysis?.hasFileUploads).map(r => r.route),
      routesWithPrivacyControls: results.routeTests.filter(r => r.analysis?.hasPrivacyControls).map(r => r.route),
      routesWithTestElements: results.routeTests.filter(r => r.analysis?.hasTestElements).map(r => r.route)
    },
    recommendations: []
  };

  // Generate recommendations
  const slowRoutes = results.routeTests.filter(r => r.performance?.responseTime > 2000);
  if (slowRoutes.length > 0) {
    report.recommendations.push({
      type: 'performance',
      priority: 'high',
      message: `Optimize slow routes: ${slowRoutes.map(r => r.route).join(', ')}`,
      details: slowRoutes.map(r => `${r.route}: ${r.performance.responseTime}ms`)
    });
  }

  const failedRoutes = results.routeTests.filter(r => r.status === 'failed');
  if (failedRoutes.length > 0) {
    report.recommendations.push({
      type: 'reliability',
      priority: 'critical',
      message: `Fix failed routes: ${failedRoutes.map(r => r.route).join(', ')}`,
      details: failedRoutes.map(r => `${r.route}: ${r.error}`)
    });
  }

  if (!results.healthCheck.isHealthy) {
    report.recommendations.push({
      type: 'availability',
      priority: 'critical',
      message: 'Application health check failed',
      details: results.healthCheck.error
    });
  }

  // Save report
  const reportPath = path.join(RESULTS_DIR, 'live-testing-report.json');
  await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
  console.log(`📊 Test report saved: ${reportPath}`);

  // Generate human-readable summary
  const summaryPath = path.join(RESULTS_DIR, 'test-summary.md');
  const summaryContent = generateMarkdownSummary(report);
  await fs.writeFile(summaryPath, summaryContent);
  console.log(`📋 Test summary saved: ${summaryPath}`);

  return report;
}

// Generate markdown summary
function generateMarkdownSummary(report) {
  const { summary, applicationHealth, routeTests, performanceBenchmark, featureAnalysis } = report;
  
  return `# HeartConnect Live Testing Report

## 🎯 Test Execution Summary

- **Timestamp**: ${report.testExecution.timestamp}
- **Base URL**: ${report.testExecution.baseUrl}
- **Platform**: ${report.testExecution.environment.platform}
- **Node Version**: ${report.testExecution.environment.nodeVersion}

## 📊 Results Overview

- **Total Routes Tested**: ${summary.totalRoutes}
- **✅ Passed**: ${summary.passedRoutes}
- **⚠️ Warnings**: ${summary.warningRoutes}
- **❌ Failed**: ${summary.failedRoutes}
- **Average Response Time**: ${summary.averageResponseTime}ms

## 🏥 Application Health

- **Status**: ${applicationHealth.isHealthy ? '✅ Healthy' : '❌ Unhealthy'}
- **Response Time**: ${applicationHealth.responseTime || 0}ms
- **Status Code**: ${applicationHealth.statusCode || 'N/A'}
${applicationHealth.error ? `- **Error**: ${applicationHealth.error}` : ''}

## 🧭 Route Testing Results

${routeTests.map(route => `
### ${route.route} (${route.description})

- **Status**: ${route.status === 'passed' ? '✅' : route.status === 'warning' ? '⚠️' : '❌'} ${route.status.toUpperCase()}
- **Response Time**: ${route.performance?.responseTime || 0}ms
- **Status Code**: ${route.performance?.statusCode || 'N/A'}
- **Content Size**: ${route.performance?.contentSize || 0} bytes
- **Title**: ${route.analysis?.titleContent || 'No title'}
${route.warnings && route.warnings.length > 0 ? `- **Warnings**: ${route.warnings.join(', ')}` : ''}
${route.error ? `- **Error**: ${route.error}` : ''}

**Features Detected:**
${route.analysis ? `
- Has Navigation: ${route.analysis.hasNavigation ? '✅' : '❌'}
- Has Forms: ${route.analysis.hasForms ? '✅' : '❌'}
- Has AI Features: ${route.analysis.hasAIFeatures ? '✅' : '❌'}
- Has Privacy Controls: ${route.analysis.hasPrivacyControls ? '✅' : '❌'}
- Has File Uploads: ${route.analysis.hasFileUploads ? '✅' : '❌'}
- Has Test Elements: ${route.analysis.hasTestElements ? '✅' : '❌'}
- JavaScript Elements: ${route.analysis.elementCounts?.scripts || 0}
- Input Elements: ${route.analysis.elementCounts?.inputs || 0}
- Button Elements: ${route.analysis.elementCounts?.buttons || 0}
` : 'No analysis available'}
`).join('\n')}

## ⚡ Performance Benchmark

${performanceBenchmark.map(bench => `
### ${bench.route}
- **Average**: ${bench.averageTime}ms
- **Min**: ${bench.minTime}ms
- **Max**: ${bench.maxTime}ms
- **Success Rate**: ${bench.successfulRequests}/${bench.iterations}
`).join('\n')}

## 🔍 Feature Analysis

- **Routes with AI Features**: ${featureAnalysis.routesWithAI.join(', ') || 'None detected'}
- **Routes with Forms**: ${featureAnalysis.routesWithForms.join(', ') || 'None detected'}
- **Routes with File Uploads**: ${featureAnalysis.routesWithUploads.join(', ') || 'None detected'}
- **Routes with Privacy Controls**: ${featureAnalysis.routesWithPrivacyControls.join(', ') || 'None detected'}
- **Routes with Test Elements**: ${featureAnalysis.routesWithTestElements.join(', ') || 'None detected'}

## 📋 Recommendations

${report.recommendations.map(rec => `
### ${rec.type.toUpperCase()} - Priority: ${rec.priority.toUpperCase()}

**${rec.message}**

${Array.isArray(rec.details) ? rec.details.map(detail => `- ${detail}`).join('\n') : rec.details}
`).join('\n')}

---

*Report generated on ${new Date().toISOString()}*
`;
}

// Main test execution
async function runLiveTests() {
  console.log('🚀 Starting HeartConnect Live Testing Suite...');
  console.log(`📍 Target URL: ${BASE_URL}`);
  console.log('═'.repeat(60));

  await ensureResultsDir();

  // Test application health first
  const healthCheck = await testApplicationHealth();
  
  if (!healthCheck.isHealthy) {
    console.log('❌ Application health check failed. Aborting tests.');
    console.log(`Error: ${healthCheck.error}`);
    process.exit(1);
  }

  console.log(`✅ Application is healthy (${healthCheck.responseTime}ms)`);
  console.log('═'.repeat(60));

  // Test all routes
  const routeTests = [];
  for (const route of testConfig.routes) {
    const result = await testRoute(route);
    routeTests.push(result);
    
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 200));
  }

  console.log('═'.repeat(60));

  // Run performance benchmark
  const performanceBenchmarkResults = await runPerformanceBenchmark();

  console.log('═'.repeat(60));

  // Generate and save report
  const results = {
    healthCheck,
    routeTests,
    performanceBenchmarkResults
  };

  const report = await generateTestReport(results);

  console.log('✅ Live testing completed successfully!');
  console.log(`📊 Results saved to: ${RESULTS_DIR}`);
  console.log(`📋 Summary: ${report.summary.passedRoutes}/${report.summary.totalRoutes} routes passed`);

  // Display quick summary
  console.log('\n🎯 Quick Summary:');
  routeTests.forEach(route => {
    const icon = route.status === 'passed' ? '✅' : route.status === 'warning' ? '⚠️' : '❌';
    const time = route.performance?.responseTime || 0;
    console.log(`  ${icon} ${route.route.padEnd(15)} ${time}ms`);
  });

  return report;
}

// Execute if run directly
if (require.main === module) {
  runLiveTests()
    .then(() => {
      console.log('\n🎉 All tests completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Test execution failed:', error.message);
      process.exit(1);
    });
}

module.exports = {
  runLiveTests,
  testRoute,
  testApplicationHealth,
  runPerformanceBenchmark,
  generateTestReport
};