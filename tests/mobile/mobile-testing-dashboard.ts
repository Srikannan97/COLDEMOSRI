/**
 * Mobile Testing Dashboard and Comprehensive Reporting System for HeartConnect
 * Unified dashboard for all mobile testing results and analytics
 */

import { Page, BrowserContext } from '@playwright/test';
import { ResponsiveDesignValidator } from './responsive-design-validation';
import { MobilePerformanceTester } from './mobile-performance-testing';
import { MobileAccessibilityTester } from './mobile-accessibility-testing';
import { MobileFeatureTester } from './mobile-feature-testing';
import { MobileConsoleMonitor } from './mobile-console-monitoring';
import { MOBILE_DEVICE_MATRIX } from './mobile-device-matrix';

export interface MobileTestingSummary {
  timestamp: string;
  testSuite: string;
  url: string;
  overallScore: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  devicesCovered: string[];
  testCategories: {
    responsive: {
      score: number;
      passed: number;
      total: number;
      criticalIssues: number;
    };
    performance: {
      score: number;
      averageLoadTime: number;
      slowDevices: string[];
      memoryIssues: number;
    };
    accessibility: {
      score: number;
      wcagCompliance: string;
      violations: number;
      touchTargetIssues: number;
    };
    features: {
      score: number;
      supportedFeatures: number;
      totalFeatures: number;
      deviceCompatibility: number;
    };
    console: {
      score: number;
      totalErrors: number;
      criticalErrors: number;
      networkIssues: number;
    };
  };
  recommendations: Array<{
    category: string;
    priority: 'high' | 'medium' | 'low';
    message: string;
    impact: string;
    effort: string;
  }>;
  trends: {
    improvementAreas: string[];
    performanceTrends: Array<{
      device: string;
      metric: string;
      value: number;
      trend: 'improving' | 'declining' | 'stable';
    }>;
  };
}

export interface DeviceTestReport {
  deviceName: string;
  category: 'phone' | 'tablet' | 'phablet';
  platform: 'ios' | 'android';
  overallScore: number;
  testResults: {
    responsive: any;
    performance: any;
    accessibility: any;
    features: any;
    console: any;
  };
  criticalIssues: Array<{
    category: string;
    severity: string;
    message: string;
    recommendation: string;
  }>;
  strengths: string[];
  weaknesses: string[];
}

export class MobileTestingDashboard {
  private responsiveValidator: ResponsiveDesignValidator;
  private performanceTester: MobilePerformanceTester;
  private accessibilityTester: MobileAccessibilityTester;
  private featureTester: MobileFeatureTester;
  private consoleMonitor: MobileConsoleMonitor;

  constructor(private page: Page, private context: BrowserContext) {
    this.responsiveValidator = new ResponsiveDesignValidator(page, context);
    this.performanceTester = new MobilePerformanceTester(page, context);
    this.accessibilityTester = new MobileAccessibilityTester(page, context);
    this.featureTester = new MobileFeatureTester(page, context);
    this.consoleMonitor = new MobileConsoleMonitor(page, context);
  }

  /**
   * Run comprehensive mobile testing suite
   */
  async runComprehensiveMobileTestSuite(url: string): Promise<MobileTestingSummary> {
    console.log('🚀 Starting comprehensive mobile testing suite...');
    const startTime = Date.now();

    const results = {
      responsive: null,
      performance: null,
      accessibility: null,
      features: null,
      console: null
    };

    try {
      // Run responsive design tests
      console.log('📱 Testing responsive design...');
      results.responsive = await this.responsiveValidator.generateResponsiveDesignReport();

      // Run performance tests  
      console.log('⚡ Testing performance...');
      results.performance = await this.performanceTester.generatePerformanceReport(url);

      // Run accessibility tests
      console.log('♿ Testing accessibility...');
      results.accessibility = await this.accessibilityTester.generateAccessibilityReport(url);

      // Run feature tests
      console.log('🔧 Testing mobile features...');
      results.features = await this.featureTester.generateMobileFeatureReport(url);

      // Run console monitoring
      console.log('🔍 Monitoring console and errors...');
      results.console = await this.consoleMonitor.testMobileConsoleMonitoring(url);

    } catch (error) {
      console.error('❌ Error during testing:', error);
    }

    const endTime = Date.now();
    console.log(`✅ Mobile testing completed in ${(endTime - startTime) / 1000}s`);

    return this.generateComprehensiveSummary(url, results);
  }

  /**
   * Generate device-specific test reports
   */
  async generateDeviceSpecificReports(url: string): Promise<DeviceTestReport[]> {
    const deviceReports: DeviceTestReport[] = [];

    // Test on priority devices
    const priorityDevices = MOBILE_DEVICE_MATRIX.filter(device => 
      ['iPhone 15 Pro Max', 'iPhone 15', 'Samsung Galaxy S24 Ultra', 'Google Pixel 8 Pro', 'iPad Air'].includes(device.name)
    );

    for (const device of priorityDevices) {
      console.log(`📱 Testing on ${device.name}...`);
      
      await this.page.setViewportSize(device.viewport);
      await this.page.goto(url);

      const deviceReport = await this.generateSingleDeviceReport(device, url);
      deviceReports.push(deviceReport);
    }

    return deviceReports;
  }

  /**
   * Generate single device comprehensive report
   */
  private async generateSingleDeviceReport(device: any, url: string): Promise<DeviceTestReport> {
    const testResults = {
      responsive: null,
      performance: null,
      accessibility: null,
      features: null,
      console: null
    };

    try {
      // Test responsive design on this device
      testResults.responsive = await this.responsiveValidator.testResponsiveBreakpoints();

      // Test performance on this device  
      testResults.performance = await this.performanceTester.measurePerformanceMetrics(url, device, {
        name: 'wifi',
        downloadThroughput: 30000,
        uploadThroughput: 15000,
        latency: 2,
        description: 'Fast WiFi'
      });

      // Test accessibility on this device
      testResults.accessibility = await this.accessibilityTester.runMobileAccessibilityTest(url);

      // Test features on this device
      testResults.features = await this.featureTester.testAllMobileFeatures(url);

      // Monitor console on this device
      await this.consoleMonitor.startMonitoring(device.name);
      await this.page.waitForTimeout(5000); // Monitor for 5 seconds
      testResults.console = await this.consoleMonitor.stopMonitoring();

    } catch (error) {
      console.error(`Error testing ${device.name}:`, error);
    }

    return this.analyzeDeviceResults(device, testResults);
  }

  /**
   * Analyze device test results
   */
  private analyzeDeviceResults(device: any, testResults: any): DeviceTestReport {
    const criticalIssues = [];
    const strengths = [];
    const weaknesses = [];

    // Analyze responsive design
    if (testResults.responsive?.some((test: any) => !test.isValid)) {
      criticalIssues.push({
        category: 'Responsive Design',
        severity: 'high',
        message: 'Layout issues detected at various screen sizes',
        recommendation: 'Fix responsive breakpoints and layout adaptation'
      });
      weaknesses.push('Responsive design issues');
    } else {
      strengths.push('Good responsive design');
    }

    // Analyze performance
    if (testResults.performance?.loadTime > 5000) {
      criticalIssues.push({
        category: 'Performance',
        severity: 'critical',
        message: 'Slow loading performance on mobile',
        recommendation: 'Optimize resources and reduce bundle size'
      });
      weaknesses.push('Slow performance');
    } else {
      strengths.push('Good performance');
    }

    // Analyze accessibility
    if (testResults.accessibility?.some((result: any) => result.violations.length > 0)) {
      const totalViolations = testResults.accessibility.reduce((sum: number, r: any) => sum + r.violations.length, 0);
      
      criticalIssues.push({
        category: 'Accessibility',
        severity: 'high',
        message: `${totalViolations} accessibility violations found`,
        recommendation: 'Fix accessibility issues for better mobile experience'
      });
      weaknesses.push('Accessibility violations');
    } else {
      strengths.push('Good accessibility');
    }

    // Analyze features
    if (testResults.features?.some((feature: any) => !feature.supported)) {
      const unsupportedFeatures = testResults.features.filter((f: any) => !f.supported).length;
      
      criticalIssues.push({
        category: 'Features',
        severity: 'medium',
        message: `${unsupportedFeatures} mobile features not supported`,
        recommendation: 'Implement proper mobile feature support'
      });
      weaknesses.push('Limited feature support');
    } else {
      strengths.push('Comprehensive feature support');
    }

    // Analyze console errors
    if (testResults.console?.summary?.totalErrors > 0) {
      const errorCount = testResults.console.summary.totalErrors;
      
      criticalIssues.push({
        category: 'Console Errors',
        severity: testResults.console.summary.errorsBySeverity.critical > 0 ? 'critical' : 'high',
        message: `${errorCount} console errors detected`,
        recommendation: 'Fix JavaScript and network errors'
      });
      weaknesses.push('Console errors present');
    } else {
      strengths.push('Clean console output');
    }

    // Calculate overall score
    const scores = {
      responsive: testResults.responsive?.every((test: any) => test.isValid) ? 100 : 60,
      performance: testResults.performance?.loadTime < 3000 ? 100 : Math.max(0, 100 - (testResults.performance.loadTime - 3000) / 100),
      accessibility: testResults.accessibility?.[0]?.score || 80,
      features: testResults.features?.every((f: any) => f.supported) ? 100 : 70,
      console: testResults.console?.summary?.totalErrors === 0 ? 100 : Math.max(0, 100 - testResults.console.summary.totalErrors * 10)
    };

    const overallScore = Object.values(scores).reduce((sum, score) => sum + score, 0) / Object.keys(scores).length;

    return {
      deviceName: device.name,
      category: device.category,
      platform: device.platform,
      overallScore: Math.round(overallScore),
      testResults,
      criticalIssues,
      strengths,
      weaknesses
    };
  }

  /**
   * Generate comprehensive summary
   */
  private generateComprehensiveSummary(url: string, results: any): MobileTestingSummary {
    const summary: MobileTestingSummary = {
      timestamp: new Date().toISOString(),
      testSuite: 'Comprehensive Mobile Testing',
      url,
      overallScore: 0,
      grade: 'F',
      devicesCovered: [],
      testCategories: {
        responsive: {
          score: 0,
          passed: 0,
          total: 0,
          criticalIssues: 0
        },
        performance: {
          score: 0,
          averageLoadTime: 0,
          slowDevices: [],
          memoryIssues: 0
        },
        accessibility: {
          score: 0,
          wcagCompliance: 'Unknown',
          violations: 0,
          touchTargetIssues: 0
        },
        features: {
          score: 0,
          supportedFeatures: 0,
          totalFeatures: 0,
          deviceCompatibility: 0
        },
        console: {
          score: 0,
          totalErrors: 0,
          criticalErrors: 0,
          networkIssues: 0
        }
      },
      recommendations: [],
      trends: {
        improvementAreas: [],
        performanceTrends: []
      }
    };

    // Analyze responsive design results
    if (results.responsive?.results?.breakpointTests) {
      const breakpointTests = results.responsive.results.breakpointTests;
      summary.testCategories.responsive.total = breakpointTests.length;
      summary.testCategories.responsive.passed = breakpointTests.filter((test: any) => test.isValid).length;
      summary.testCategories.responsive.criticalIssues = breakpointTests.reduce((sum: number, test: any) => 
        sum + (test.issues?.filter((i: any) => i.severity === 'high').length || 0), 0);
      summary.testCategories.responsive.score = Math.round(
        (summary.testCategories.responsive.passed / summary.testCategories.responsive.total) * 100
      );
    }

    // Analyze performance results
    if (results.performance?.deviceResults) {
      const deviceResults = results.performance.deviceResults;
      summary.devicesCovered = [...new Set(deviceResults.map((r: any) => r.deviceName))];
      
      summary.testCategories.performance.averageLoadTime = Math.round(
        deviceResults.reduce((sum: number, r: any) => sum + r.loadTime, 0) / deviceResults.length
      );
      summary.testCategories.performance.slowDevices = deviceResults
        .filter((r: any) => r.loadTime > 5000)
        .map((r: any) => r.deviceName);
      summary.testCategories.performance.memoryIssues = deviceResults
        .filter((r: any) => r.memoryUsage > 50).length;
      
      summary.testCategories.performance.score = results.performance.summary?.performanceGrade?.score || 70;
    }

    // Analyze accessibility results
    if (results.accessibility?.results) {
      const accessibilityResults = results.accessibility.results;
      summary.testCategories.accessibility.score = results.accessibility.summary?.overallScore || 80;
      summary.testCategories.accessibility.wcagCompliance = results.accessibility.summary?.wcagCompliance || 'AA';
      summary.testCategories.accessibility.violations = results.accessibility.summary?.totalViolations || 0;
      summary.testCategories.accessibility.touchTargetIssues = results.accessibility.summary?.totalMobileIssues || 0;
    }

    // Analyze feature results
    if (results.features?.results) {
      const featureResults = results.features.results;
      summary.testCategories.features.totalFeatures = featureResults.length;
      summary.testCategories.features.supportedFeatures = featureResults.filter((f: any) => f.supported).length;
      summary.testCategories.features.deviceCompatibility = Math.round(
        (summary.testCategories.features.supportedFeatures / summary.testCategories.features.totalFeatures) * 100
      );
      summary.testCategories.features.score = summary.testCategories.features.deviceCompatibility;
    }

    // Analyze console results
    if (results.console?.overallSummary) {
      const consoleSummary = results.console.overallSummary;
      summary.testCategories.console.totalErrors = consoleSummary.totalErrorsFound || 0;
      summary.testCategories.console.criticalErrors = consoleSummary.criticalErrors || 0;
      summary.testCategories.console.networkIssues = consoleSummary.totalNetworkIssues || 0;
      summary.testCategories.console.score = consoleSummary.averageQualityScore || 80;
    }

    // Calculate overall score
    const categoryScores = [
      summary.testCategories.responsive.score,
      summary.testCategories.performance.score,
      summary.testCategories.accessibility.score,
      summary.testCategories.features.score,
      summary.testCategories.console.score
    ].filter(score => score > 0);

    summary.overallScore = Math.round(
      categoryScores.reduce((sum, score) => sum + score, 0) / categoryScores.length
    );

    // Determine grade
    summary.grade = summary.overallScore >= 90 ? 'A' :
                   summary.overallScore >= 80 ? 'B' :
                   summary.overallScore >= 70 ? 'C' :
                   summary.overallScore >= 60 ? 'D' : 'F';

    // Generate recommendations
    summary.recommendations = this.generatePrioritizedRecommendations(summary, results);

    // Generate trends analysis
    summary.trends = this.analyzeTrends(summary);

    return summary;
  }

  /**
   * Generate prioritized recommendations
   */
  private generatePrioritizedRecommendations(summary: MobileTestingSummary, results: any): Array<{
    category: string;
    priority: 'high' | 'medium' | 'low';
    message: string;
    impact: string;
    effort: string;
  }> {
    const recommendations = [];

    // Critical performance issues
    if (summary.testCategories.performance.averageLoadTime > 5000) {
      recommendations.push({
        category: 'Performance',
        priority: 'high' as const,
        message: 'Page load times exceed mobile user expectations (>5s)',
        impact: 'High - Users likely to abandon slow pages',
        effort: 'Medium - Requires resource optimization'
      });
    }

    // Accessibility violations
    if (summary.testCategories.accessibility.violations > 0) {
      recommendations.push({
        category: 'Accessibility',
        priority: 'high' as const,
        message: `${summary.testCategories.accessibility.violations} accessibility violations found`,
        impact: 'High - Excludes users with disabilities',
        effort: 'Low to Medium - Most are quick fixes'
      });
    }

    // Responsive design issues
    if (summary.testCategories.responsive.criticalIssues > 0) {
      recommendations.push({
        category: 'Responsive Design',
        priority: 'high' as const,
        message: 'Critical responsive design issues affect user experience',
        impact: 'High - Poor mobile usability',
        effort: 'Medium - CSS and layout adjustments needed'
      });
    }

    // Console errors
    if (summary.testCategories.console.totalErrors > 0) {
      recommendations.push({
        category: 'Console Errors',
        priority: summary.testCategories.console.criticalErrors > 0 ? 'high' : 'medium' as const,
        message: `${summary.testCategories.console.totalErrors} JavaScript/network errors detected`,
        impact: summary.testCategories.console.criticalErrors > 0 ? 'High - May cause crashes' : 'Medium - Degrades experience',
        effort: 'Low to High - Depends on error complexity'
      });
    }

    // Feature support
    if (summary.testCategories.features.deviceCompatibility < 80) {
      recommendations.push({
        category: 'Feature Support',
        priority: 'medium' as const,
        message: 'Some mobile features not properly supported across devices',
        impact: 'Medium - Limits functionality on some devices',
        effort: 'Medium - Feature detection and polyfills needed'
      });
    }

    // Memory optimization
    if (summary.testCategories.performance.memoryIssues > 0) {
      recommendations.push({
        category: 'Memory Optimization',
        priority: 'medium' as const,
        message: 'High memory usage detected on mobile devices',
        impact: 'Medium - May cause performance degradation',
        effort: 'Medium - Code optimization required'
      });
    }

    // Network optimization
    if (summary.testCategories.console.networkIssues > 0) {
      recommendations.push({
        category: 'Network Optimization',
        priority: 'medium' as const,
        message: 'Network requests not optimized for mobile connections',
        impact: 'Medium - Slower loading on poor connections',
        effort: 'Low to Medium - Compression and caching improvements'
      });
    }

    // General mobile optimization
    if (summary.overallScore < 85) {
      recommendations.push({
        category: 'General Mobile Optimization',
        priority: 'low' as const,
        message: 'Overall mobile experience can be improved',
        impact: 'Medium - Better user satisfaction',
        effort: 'Ongoing - Continuous improvement process'
      });
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  /**
   * Analyze trends and improvement areas
   */
  private analyzeTrends(summary: MobileTestingSummary) {
    const improvementAreas = [];
    const performanceTrends = [];

    // Identify improvement areas based on scores
    const categoryScores = {
      'Responsive Design': summary.testCategories.responsive.score,
      'Performance': summary.testCategories.performance.score,
      'Accessibility': summary.testCategories.accessibility.score,
      'Features': summary.testCategories.features.score,
      'Console Health': summary.testCategories.console.score
    };

    // Areas needing most improvement
    const sortedCategories = Object.entries(categoryScores)
      .sort(([,a], [,b]) => a - b)
      .slice(0, 3);

    improvementAreas.push(...sortedCategories.map(([category]) => category));

    // Mock performance trends (in real implementation, you'd compare with historical data)
    Object.entries(categoryScores).forEach(([category, score]) => {
      performanceTrends.push({
        device: 'Overall',
        metric: category,
        value: score,
        trend: score >= 85 ? 'stable' : score >= 70 ? 'improving' : 'declining' as const
      });
    });

    return {
      improvementAreas,
      performanceTrends
    };
  }

  /**
   * Export test results in various formats
   */
  async exportTestResults(summary: MobileTestingSummary, format: 'json' | 'html' | 'pdf' | 'csv' = 'json') {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `mobile-testing-report-${timestamp}`;

    switch (format) {
      case 'json':
        return this.exportAsJSON(summary, filename);
      case 'html':
        return this.exportAsHTML(summary, filename);
      case 'csv':
        return this.exportAsCSV(summary, filename);
      default:
        return this.exportAsJSON(summary, filename);
    }
  }

  /**
   * Export as JSON
   */
  private exportAsJSON(summary: MobileTestingSummary, filename: string) {
    return {
      filename: `${filename}.json`,
      content: JSON.stringify(summary, null, 2),
      mimeType: 'application/json'
    };
  }

  /**
   * Export as HTML report
   */
  private exportAsHTML(summary: MobileTestingSummary, filename: string) {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Mobile Testing Report - ${summary.url}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 30px; }
        .score-badge { display: inline-block; padding: 10px 20px; border-radius: 50px; color: white; font-size: 20px; font-weight: bold; }
        .grade-A { background: #28a745; }
        .grade-B { background: #17a2b8; }
        .grade-C { background: #ffc107; color: #333; }
        .grade-D { background: #fd7e14; }
        .grade-F { background: #dc3545; }
        .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; margin: 20px 0; }
        .card { background: #f8f9fa; padding: 20px; border-radius: 6px; border-left: 4px solid #007bff; }
        .metric { display: flex; justify-content: space-between; margin: 10px 0; }
        .recommendations { margin: 20px 0; }
        .priority-high { border-left-color: #dc3545; }
        .priority-medium { border-left-color: #ffc107; }
        .priority-low { border-left-color: #28a745; }
        .devices-list { display: flex; flex-wrap: wrap; gap: 10px; }
        .device-tag { background: #007bff; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #f8f9fa; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📱 Mobile Testing Report</h1>
            <p><strong>URL:</strong> ${summary.url}</p>
            <p><strong>Tested:</strong> ${new Date(summary.timestamp).toLocaleString()}</p>
            <div class="score-badge grade-${summary.grade}">
                Overall Score: ${summary.overallScore}% (Grade ${summary.grade})
            </div>
        </div>

        <div class="grid">
            <div class="card">
                <h3>📐 Responsive Design</h3>
                <div class="metric">
                    <span>Score:</span>
                    <strong>${summary.testCategories.responsive.score}%</strong>
                </div>
                <div class="metric">
                    <span>Passed Tests:</span>
                    <strong>${summary.testCategories.responsive.passed}/${summary.testCategories.responsive.total}</strong>
                </div>
                <div class="metric">
                    <span>Critical Issues:</span>
                    <strong>${summary.testCategories.responsive.criticalIssues}</strong>
                </div>
            </div>

            <div class="card">
                <h3>⚡ Performance</h3>
                <div class="metric">
                    <span>Score:</span>
                    <strong>${summary.testCategories.performance.score}%</strong>
                </div>
                <div class="metric">
                    <span>Avg Load Time:</span>
                    <strong>${summary.testCategories.performance.averageLoadTime}ms</strong>
                </div>
                <div class="metric">
                    <span>Slow Devices:</span>
                    <strong>${summary.testCategories.performance.slowDevices.length}</strong>
                </div>
            </div>

            <div class="card">
                <h3>♿ Accessibility</h3>
                <div class="metric">
                    <span>Score:</span>
                    <strong>${summary.testCategories.accessibility.score}%</strong>
                </div>
                <div class="metric">
                    <span>WCAG Compliance:</span>
                    <strong>${summary.testCategories.accessibility.wcagCompliance}</strong>
                </div>
                <div class="metric">
                    <span>Violations:</span>
                    <strong>${summary.testCategories.accessibility.violations}</strong>
                </div>
            </div>

            <div class="card">
                <h3>🔧 Features</h3>
                <div class="metric">
                    <span>Score:</span>
                    <strong>${summary.testCategories.features.score}%</strong>
                </div>
                <div class="metric">
                    <span>Supported:</span>
                    <strong>${summary.testCategories.features.supportedFeatures}/${summary.testCategories.features.totalFeatures}</strong>
                </div>
                <div class="metric">
                    <span>Compatibility:</span>
                    <strong>${summary.testCategories.features.deviceCompatibility}%</strong>
                </div>
            </div>

            <div class="card">
                <h3>🔍 Console Health</h3>
                <div class="metric">
                    <span>Score:</span>
                    <strong>${summary.testCategories.console.score}%</strong>
                </div>
                <div class="metric">
                    <span>Total Errors:</span>
                    <strong>${summary.testCategories.console.totalErrors}</strong>
                </div>
                <div class="metric">
                    <span>Critical Errors:</span>
                    <strong>${summary.testCategories.console.criticalErrors}</strong>
                </div>
            </div>
        </div>

        <div class="devices-list">
            <h3>📱 Devices Tested</h3>
            ${summary.devicesCovered.map(device => `<span class="device-tag">${device}</span>`).join('')}
        </div>

        <div class="recommendations">
            <h3>💡 Recommendations</h3>
            ${summary.recommendations.map(rec => `
                <div class="card priority-${rec.priority}">
                    <h4>${rec.category} (${rec.priority.toUpperCase()} Priority)</h4>
                    <p><strong>Issue:</strong> ${rec.message}</p>
                    <p><strong>Impact:</strong> ${rec.impact}</p>
                    <p><strong>Effort:</strong> ${rec.effort}</p>
                </div>
            `).join('')}
        </div>

        <div class="trends">
            <h3>📈 Improvement Areas</h3>
            <p>Focus on: ${summary.trends.improvementAreas.join(', ')}</p>
        </div>

        <footer style="text-align: center; margin-top: 40px; color: #666;">
            <p>Generated by HeartConnect Mobile Testing Suite</p>
            <p>${new Date().toLocaleString()}</p>
        </footer>
    </div>
</body>
</html>`;

    return {
      filename: `${filename}.html`,
      content: html,
      mimeType: 'text/html'
    };
  }

  /**
   * Export as CSV
   */
  private exportAsCSV(summary: MobileTestingSummary, filename: string) {
    const csvRows = [
      ['Category', 'Score', 'Details', 'Issues'],
      ['Responsive Design', summary.testCategories.responsive.score, `${summary.testCategories.responsive.passed}/${summary.testCategories.responsive.total} passed`, summary.testCategories.responsive.criticalIssues],
      ['Performance', summary.testCategories.performance.score, `${summary.testCategories.performance.averageLoadTime}ms avg load`, summary.testCategories.performance.slowDevices.length],
      ['Accessibility', summary.testCategories.accessibility.score, summary.testCategories.accessibility.wcagCompliance, summary.testCategories.accessibility.violations],
      ['Features', summary.testCategories.features.score, `${summary.testCategories.features.supportedFeatures}/${summary.testCategories.features.totalFeatures} supported`, 0],
      ['Console Health', summary.testCategories.console.score, `${summary.testCategories.console.totalErrors} errors`, summary.testCategories.console.criticalErrors]
    ];

    const csv = csvRows.map(row => row.join(',')).join('\n');

    return {
      filename: `${filename}.csv`,
      content: csv,
      mimeType: 'text/csv'
    };
  }

  /**
   * Generate mobile testing insights and trends
   */
  generateTestingInsights(summary: MobileTestingSummary) {
    const insights = {
      strengths: [],
      weaknesses: [],
      criticalIssues: [],
      quickWins: [],
      longTermGoals: []
    };

    // Identify strengths
    if (summary.testCategories.responsive.score >= 90) {
      insights.strengths.push('Excellent responsive design implementation');
    }
    if (summary.testCategories.performance.score >= 90) {
      insights.strengths.push('Outstanding mobile performance');
    }
    if (summary.testCategories.accessibility.score >= 90) {
      insights.strengths.push('Strong accessibility compliance');
    }
    if (summary.testCategories.features.score >= 90) {
      insights.strengths.push('Comprehensive mobile feature support');
    }
    if (summary.testCategories.console.score >= 90) {
      insights.strengths.push('Clean, error-free implementation');
    }

    // Identify weaknesses and critical issues
    Object.entries(summary.testCategories).forEach(([category, data]) => {
      if (data.score < 60) {
        insights.criticalIssues.push(`Critical issues in ${category} (${data.score}% score)`);
      } else if (data.score < 80) {
        insights.weaknesses.push(`${category} needs improvement (${data.score}% score)`);
      }
    });

    // Identify quick wins
    if (summary.testCategories.accessibility.violations > 0) {
      insights.quickWins.push('Fix accessibility violations (often simple HTML/ARIA fixes)');
    }
    if (summary.testCategories.console.totalErrors > 0) {
      insights.quickWins.push('Resolve console errors and warnings');
    }
    if (summary.testCategories.responsive.criticalIssues > 0) {
      insights.quickWins.push('Fix responsive design layout issues');
    }

    // Long-term goals
    if (summary.testCategories.performance.averageLoadTime > 3000) {
      insights.longTermGoals.push('Comprehensive performance optimization');
    }
    if (summary.testCategories.features.deviceCompatibility < 85) {
      insights.longTermGoals.push('Improve mobile feature compatibility across devices');
    }
    if (summary.overallScore < 85) {
      insights.longTermGoals.push('Achieve consistently excellent mobile user experience');
    }

    return insights;
  }
}

export default MobileTestingDashboard;