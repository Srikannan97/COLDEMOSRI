/**
 * Comprehensive Mobile Test Suite for HeartConnect
 * Integration test using all mobile testing components
 */

import { test, expect } from '@playwright/test';
import MobileTestingDashboard from '../mobile/mobile-testing-dashboard';

test.describe('Comprehensive Mobile Testing Suite', () => {
  test('Run complete mobile testing suite on HeartConnect', async ({ page, context }) => {
    test.setTimeout(300000); // 5 minutes timeout for comprehensive testing

    const dashboard = new MobileTestingDashboard(page, context);
    const testUrl = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173';

    console.log('🚀 Starting comprehensive mobile testing suite...');
    
    // Run the comprehensive mobile test suite
    const testResults = await dashboard.runComprehensiveMobileTestSuite(testUrl);

    console.log('📊 Test Results Summary:');
    console.log(`Overall Score: ${testResults.overallScore}% (Grade ${testResults.grade})`);
    console.log(`Devices Tested: ${testResults.devicesCovered.join(', ')}`);
    console.log(`Total Recommendations: ${testResults.recommendations.length}`);

    // Assert minimum quality standards
    expect(testResults.overallScore).toBeGreaterThanOrEqual(70); // Minimum 70% score
    expect(testResults.grade).not.toBe('F'); // Should not fail completely
    expect(testResults.devicesCovered.length).toBeGreaterThan(0); // Should test some devices

    // Check individual test categories
    expect(testResults.testCategories.responsive.score).toBeGreaterThanOrEqual(60);
    expect(testResults.testCategories.performance.score).toBeGreaterThanOrEqual(60);
    expect(testResults.testCategories.accessibility.score).toBeGreaterThanOrEqual(70);
    expect(testResults.testCategories.console.score).toBeGreaterThanOrEqual(60);

    // Log detailed results for CI
    console.log('📱 Responsive Design:', {
      score: testResults.testCategories.responsive.score,
      passed: testResults.testCategories.responsive.passed,
      total: testResults.testCategories.responsive.total,
      criticalIssues: testResults.testCategories.responsive.criticalIssues
    });

    console.log('⚡ Performance:', {
      score: testResults.testCategories.performance.score,
      averageLoadTime: testResults.testCategories.performance.averageLoadTime,
      slowDevices: testResults.testCategories.performance.slowDevices.length
    });

    console.log('♿ Accessibility:', {
      score: testResults.testCategories.accessibility.score,
      wcagCompliance: testResults.testCategories.accessibility.wcagCompliance,
      violations: testResults.testCategories.accessibility.violations
    });

    console.log('🔧 Features:', {
      score: testResults.testCategories.features.score,
      supported: testResults.testCategories.features.supportedFeatures,
      total: testResults.testCategories.features.totalFeatures
    });

    console.log('🔍 Console Health:', {
      score: testResults.testCategories.console.score,
      totalErrors: testResults.testCategories.console.totalErrors,
      criticalErrors: testResults.testCategories.console.criticalErrors
    });

    // Export test results
    const htmlReport = await dashboard.exportTestResults(testResults, 'html');
    const jsonReport = await dashboard.exportTestResults(testResults, 'json');
    
    console.log(`📄 Reports generated: ${htmlReport.filename}, ${jsonReport.filename}`);

    // Generate insights
    const insights = dashboard.generateTestingInsights(testResults);
    
    console.log('💡 Key Insights:');
    if (insights.strengths.length > 0) {
      console.log('Strengths:', insights.strengths);
    }
    if (insights.criticalIssues.length > 0) {
      console.log('Critical Issues:', insights.criticalIssues);
    }
    if (insights.quickWins.length > 0) {
      console.log('Quick Wins:', insights.quickWins);
    }

    // Log high-priority recommendations
    const highPriorityRecs = testResults.recommendations.filter(r => r.priority === 'high');
    if (highPriorityRecs.length > 0) {
      console.log('🚨 High Priority Recommendations:');
      highPriorityRecs.forEach(rec => {
        console.log(`- ${rec.category}: ${rec.message}`);
      });
    }

    console.log('✅ Comprehensive mobile testing completed');
  });

  test('Generate device-specific mobile reports', async ({ page, context }) => {
    test.setTimeout(240000); // 4 minutes timeout

    const dashboard = new MobileTestingDashboard(page, context);
    const testUrl = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173';

    console.log('📱 Generating device-specific mobile reports...');

    const deviceReports = await dashboard.generateDeviceSpecificReports(testUrl);

    expect(deviceReports.length).toBeGreaterThan(0);

    deviceReports.forEach(report => {
      console.log(`📱 ${report.deviceName} (${report.platform} ${report.category}):`);
      console.log(`  Overall Score: ${report.overallScore}%`);
      console.log(`  Strengths: ${report.strengths.join(', ')}`);
      
      if (report.weaknesses.length > 0) {
        console.log(`  Weaknesses: ${report.weaknesses.join(', ')}`);
      }
      
      if (report.criticalIssues.length > 0) {
        console.log(`  Critical Issues: ${report.criticalIssues.length}`);
        report.criticalIssues.forEach(issue => {
          console.log(`    - ${issue.category}: ${issue.message}`);
        });
      }

      // Assert device-specific quality standards
      expect(report.overallScore).toBeGreaterThanOrEqual(60);
      expect(report.strengths.length).toBeGreaterThan(0);
    });

    console.log('✅ Device-specific mobile reports completed');
  });

  test('Test mobile responsive breakpoints', async ({ page, context }) => {
    const dashboard = new MobileTestingDashboard(page, context);
    const testUrl = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173';

    await page.goto(testUrl);

    console.log('📐 Testing responsive breakpoints...');

    const validator = dashboard['responsiveValidator']; // Access private property for testing
    const breakpointResults = await validator.testResponsiveBreakpoints();

    expect(breakpointResults.length).toBeGreaterThan(0);

    let passedBreakpoints = 0;
    
    breakpointResults.forEach((result, index) => {
      console.log(`📏 ${result.screenSize} (${result.width}x${result.height}): ${result.isValid ? '✅' : '❌'}`);
      
      if (result.issues && result.issues.length > 0) {
        console.log(`  Issues found: ${result.issues.length}`);
        result.issues.slice(0, 3).forEach(issue => {
          console.log(`    - ${issue.severity}: ${issue.message}`);
        });
      }

      if (result.isValid) passedBreakpoints++;
    });

    const passRate = (passedBreakpoints / breakpointResults.length) * 100;
    console.log(`📊 Responsive Design Pass Rate: ${Math.round(passRate)}%`);

    // Should pass at least 70% of breakpoint tests
    expect(passRate).toBeGreaterThanOrEqual(70);
  });

  test('Test mobile performance across devices', async ({ page, context }) => {
    const dashboard = new MobileTestingDashboard(page, context);
    const testUrl = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173';

    console.log('⚡ Testing mobile performance...');

    const performanceTester = dashboard['performanceTester']; // Access private property
    const performanceResults = await performanceTester.runComprehensivePerformanceTest(testUrl);

    expect(performanceResults.length).toBeGreaterThan(0);

    let goodPerformanceCount = 0;

    performanceResults.forEach(result => {
      console.log(`📱 ${result.deviceName} (${result.networkCondition}):`);
      console.log(`  Load Time: ${result.loadTime}ms`);
      console.log(`  Memory Usage: ${result.memoryUsage}MB`);
      console.log(`  Touch Response: ${result.touchResponseTime}ms`);

      // Consider performance good if load time < 5s and memory < 100MB
      if (result.loadTime < 5000 && result.memoryUsage < 100) {
        goodPerformanceCount++;
      }

      // Individual assertions for critical performance metrics
      expect(result.loadTime).toBeLessThan(10000); // Max 10 seconds load time
      expect(result.memoryUsage).toBeLessThan(200); // Max 200MB memory usage
    });

    const performancePassRate = (goodPerformanceCount / performanceResults.length) * 100;
    console.log(`📊 Performance Pass Rate: ${Math.round(performancePassRate)}%`);

    // At least 50% of device/network combinations should have good performance
    expect(performancePassRate).toBeGreaterThanOrEqual(50);
  });

  test('Test mobile accessibility compliance', async ({ page, context }) => {
    const dashboard = new MobileTestingDashboard(page, context);
    const testUrl = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173';

    console.log('♿ Testing mobile accessibility...');

    const accessibilityTester = dashboard['accessibilityTester']; // Access private property
    const accessibilityResults = await accessibilityTester.runMobileAccessibilityTest(testUrl);

    expect(accessibilityResults.length).toBeGreaterThan(0);

    accessibilityResults.forEach(result => {
      console.log(`📱 ${result.deviceName}:`);
      console.log(`  Accessibility Score: ${result.score}%`);
      console.log(`  WCAG Level: ${result.wcagLevel}`);
      console.log(`  Violations: ${result.violations.length}`);
      console.log(`  Mobile Issues: ${result.mobileSpecificIssues.length}`);

      // Log critical accessibility violations
      const criticalViolations = result.violations.filter(v => v.impact === 'critical');
      if (criticalViolations.length > 0) {
        console.log(`  Critical violations: ${criticalViolations.length}`);
      }

      // Accessibility standards
      expect(result.score).toBeGreaterThanOrEqual(70); // Minimum 70% accessibility score
      expect(criticalViolations.length).toBeLessThanOrEqual(2); // Max 2 critical violations
    });

    const averageScore = accessibilityResults.reduce((sum, r) => sum + r.score, 0) / accessibilityResults.length;
    console.log(`📊 Average Accessibility Score: ${Math.round(averageScore)}%`);

    expect(averageScore).toBeGreaterThanOrEqual(70);
  });

  test('Test mobile feature support', async ({ page, context }) => {
    const dashboard = new MobileTestingDashboard(page, context);
    const testUrl = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173';

    console.log('🔧 Testing mobile feature support...');

    const featureTester = dashboard['featureTester']; // Access private property
    const featureResults = await featureTester.testAllMobileFeatures(testUrl);

    expect(featureResults.length).toBeGreaterThan(0);

    const featuresByName = featureResults.reduce((acc, result) => {
      if (!acc[result.featureName]) {
        acc[result.featureName] = [];
      }
      acc[result.featureName].push(result);
      return acc;
    }, {});

    Object.entries(featuresByName).forEach(([featureName, results]: [string, any[]]) => {
      const supportedCount = results.filter(r => r.supported).length;
      const supportRate = (supportedCount / results.length) * 100;
      
      console.log(`🔧 ${featureName}: ${Math.round(supportRate)}% support (${supportedCount}/${results.length} devices)`);

      // Log devices with issues
      const unsupportedDevices = results.filter(r => !r.supported).map(r => r.deviceName);
      if (unsupportedDevices.length > 0) {
        console.log(`  Unsupported on: ${unsupportedDevices.join(', ')}`);
      }
    });

    // Calculate overall feature support
    const totalSupported = featureResults.filter(r => r.supported).length;
    const overallSupportRate = (totalSupported / featureResults.length) * 100;
    
    console.log(`📊 Overall Feature Support: ${Math.round(overallSupportRate)}%`);

    // Should support at least 70% of features across devices
    expect(overallSupportRate).toBeGreaterThanOrEqual(70);
  });

  test('Monitor mobile console for errors and warnings', async ({ page, context }) => {
    const dashboard = new MobileTestingDashboard(page, context);
    const testUrl = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173';

    console.log('🔍 Monitoring mobile console...');

    const consoleMonitor = dashboard['consoleMonitor']; // Access private property
    const monitoringResults = await consoleMonitor.testMobileConsoleMonitoring(testUrl);

    expect(monitoringResults.deviceResults).toBeDefined();
    expect(monitoringResults.deviceResults.length).toBeGreaterThan(0);

    monitoringResults.deviceResults.forEach((deviceResult: any) => {
      console.log(`📱 ${deviceResult.device}:`);
      console.log(`  Total Errors: ${deviceResult.summary.totalErrors}`);
      console.log(`  Critical Errors: ${deviceResult.summary.errorsBySeverity.critical}`);
      console.log(`  Network Issues: ${deviceResult.summary.networkStats.totalRequests}`);

      // Log error types if present
      if (deviceResult.summary.totalErrors > 0) {
        console.log('  Error breakdown:', deviceResult.summary.errorsByType);
      }

      // Should have minimal console errors
      expect(deviceResult.summary.errorsBySeverity.critical).toBeLessThanOrEqual(1); // Max 1 critical error
      expect(deviceResult.summary.totalErrors).toBeLessThanOrEqual(5); // Max 5 total errors
    });

    const overallQuality = monitoringResults.overallSummary.averageQualityScore;
    console.log(`📊 Overall Console Quality: ${overallQuality}% (Grade ${monitoringResults.overallSummary.grade})`);

    expect(overallQuality).toBeGreaterThanOrEqual(60);
    expect(monitoringResults.overallSummary.grade).not.toBe('F');
  });
});