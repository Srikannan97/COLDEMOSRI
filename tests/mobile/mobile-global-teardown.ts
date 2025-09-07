/**
 * Mobile Testing Global Teardown
 * Cleans up the testing environment and generates final reports
 */

import { FullConfig } from '@playwright/test';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

async function globalTeardown(config: FullConfig) {
  console.log('🧹 Cleaning up mobile testing environment...');
  
  const endTime = Date.now();
  const testDuration = endTime - (global.mobileTestEnvironment?.testStartTime || endTime);
  
  // Generate final test summary
  await generateFinalSummary(testDuration);
  
  // Cleanup performance monitoring
  await cleanupPerformanceMonitoring();
  
  // Generate accessibility summary
  await generateAccessibilitySummary();
  
  // Create test completion report
  await createCompletionReport(testDuration);
  
  // Cleanup temporary files and resources
  await cleanupTempResources();
  
  console.log(`✅ Mobile testing cleanup complete (Duration: ${(testDuration / 1000).toFixed(2)}s)`);
  
  // Display final results summary
  displayFinalSummary();
}

async function generateFinalSummary(duration: number) {
  console.log('📊 Generating final test summary...');
  
  const summary = {
    metadata: {
      endTime: new Date().toISOString(),
      totalDuration: duration,
      environment: global.mobileTestEnvironment || {},
      testConfiguration: {
        devicesConfigured: global.mobileTestEnvironment?.deviceCount || 0,
        networkConditions: global.mobileTestEnvironment?.networkConditions?.length || 0
      }
    },
    performance: global.mobileTestPerformance || {
      testMetrics: [],
      deviceMetrics: {}
    },
    accessibility: global.mobileTestAccessibility || {
      violations: [],
      complianceScores: {},
      deviceAccessibility: {}
    },
    results: global.mobileTestResults || {
      tests: [],
      devices: {},
      categories: {},
      metrics: {
        performance: [],
        accessibility: [],
        security: [],
        usability: []
      }
    }
  };
  
  // Calculate summary statistics
  const stats = calculateSummaryStatistics(summary);
  summary.statistics = stats;
  
  const reportsDir = join(process.cwd(), 'test-results', 'mobile-reports');
  if (!existsSync(reportsDir)) {
    mkdirSync(reportsDir, { recursive: true });
  }
  
  const summaryPath = join(reportsDir, 'final-test-summary.json');
  writeFileSync(summaryPath, JSON.stringify(summary, null, 2));
  
  // Generate human-readable summary
  const readableSummary = generateReadableSummary(summary, stats);
  const readablePath = join(reportsDir, 'test-summary-report.md');
  writeFileSync(readablePath, readableSummary);
}

function calculateSummaryStatistics(summary: any) {
  const stats = {
    totalTests: 0,
    testsByStatus: {
      passed: 0,
      failed: 0,
      skipped: 0,
      timedOut: 0
    },
    testsByCategory: {},
    testsByDevice: {},
    performance: {
      averageLoadTime: 0,
      averageMemoryUsage: 0,
      batteryEfficiencyScore: 0
    },
    accessibility: {
      overallScore: 0,
      violationCount: 0,
      complianceLevel: 'Unknown'
    },
    coverage: {
      devicesCovered: 0,
      categoriesCovered: 0,
      featuresCovered: 0
    }
  };
  
  // Calculate test statistics
  const results = summary.results.tests || [];
  stats.totalTests = results.length;
  
  results.forEach((test: any) => {
    stats.testsByStatus[test.status] = (stats.testsByStatus[test.status] || 0) + 1;
    
    const category = test.category || 'Other';
    stats.testsByCategory[category] = (stats.testsByCategory[category] || 0) + 1;
    
    const device = test.device || 'Unknown';
    stats.testsByDevice[device] = (stats.testsByDevice[device] || 0) + 1;
  });
  
  // Calculate performance statistics
  const performanceMetrics = summary.performance.testMetrics || [];
  if (performanceMetrics.length > 0) {
    stats.performance.averageLoadTime = performanceMetrics.reduce((sum: number, metric: any) => 
      sum + (metric.loadTime || 0), 0) / performanceMetrics.length;
    
    stats.performance.averageMemoryUsage = performanceMetrics.reduce((sum: number, metric: any) => 
      sum + (metric.memoryUsage || 0), 0) / performanceMetrics.length;
    
    stats.performance.batteryEfficiencyScore = performanceMetrics.reduce((sum: number, metric: any) => 
      sum + (metric.batteryScore || 0), 0) / performanceMetrics.length;
  }
  
  // Calculate accessibility statistics
  const accessibility = summary.accessibility;
  stats.accessibility.violationCount = accessibility.violations?.length || 0;
  
  const complianceScores = Object.values(accessibility.complianceScores || {});
  if (complianceScores.length > 0) {
    stats.accessibility.overallScore = complianceScores.reduce((sum: number, score: any) => 
      sum + (score || 0), 0) / complianceScores.length;
    
    if (stats.accessibility.overallScore >= 95) stats.accessibility.complianceLevel = 'AAA';
    else if (stats.accessibility.overallScore >= 85) stats.accessibility.complianceLevel = 'AA';
    else if (stats.accessibility.overallScore >= 75) stats.accessibility.complianceLevel = 'A';
    else stats.accessibility.complianceLevel = 'Non-compliant';
  }
  
  // Calculate coverage statistics
  stats.coverage.devicesCovered = Object.keys(stats.testsByDevice).length;
  stats.coverage.categoriesCovered = Object.keys(stats.testsByCategory).length;
  
  return stats;
}

function generateReadableSummary(summary: any, stats: any): string {
  const duration = (summary.metadata.totalDuration / 1000).toFixed(2);
  const passRate = stats.totalTests > 0 ? ((stats.testsByStatus.passed / stats.totalTests) * 100).toFixed(1) : '0';
  
  return `# HeartConnect Mobile Testing Summary Report

## Test Execution Overview
- **Execution Date**: ${summary.metadata.endTime}
- **Total Duration**: ${duration} seconds
- **Total Tests**: ${stats.totalTests}
- **Pass Rate**: ${passRate}%
- **Platform**: ${summary.metadata.environment.platform || 'Unknown'}
- **Node.js Version**: ${summary.metadata.environment.nodeVersion || 'Unknown'}

## Test Results by Status
- ✅ **Passed**: ${stats.testsByStatus.passed}
- ❌ **Failed**: ${stats.testsByStatus.failed}
- ⏭️ **Skipped**: ${stats.testsByStatus.skipped}
- ⏰ **Timed Out**: ${stats.testsByStatus.timedOut}

## Device Coverage
- **Devices Tested**: ${stats.coverage.devicesCovered}
- **Device Breakdown**:
${Object.entries(stats.testsByDevice).map(([device, count]) => `  - ${device}: ${count} tests`).join('\n')}

## Test Categories
- **Categories Covered**: ${stats.coverage.categoriesCovered}
- **Category Breakdown**:
${Object.entries(stats.testsByCategory).map(([category, count]) => `  - ${category}: ${count} tests`).join('\n')}

## Performance Metrics
- **Average Load Time**: ${stats.performance.averageLoadTime.toFixed(0)}ms
- **Average Memory Usage**: ${stats.performance.averageMemoryUsage.toFixed(1)}MB
- **Battery Efficiency Score**: ${stats.performance.batteryEfficiencyScore.toFixed(1)}/100

## Accessibility Compliance
- **Overall Score**: ${stats.accessibility.overallScore.toFixed(1)}/100
- **Compliance Level**: ${stats.accessibility.complianceLevel}
- **Violations Found**: ${stats.accessibility.violationCount}

## Key Insights
${generateKeyInsights(stats)}

## Next Steps
${generateNextSteps(stats)}

---
*Report generated by HeartConnect Mobile Testing Suite*
*${new Date().toISOString()}*
`;
}

function generateKeyInsights(stats: any): string {
  const insights = [];
  
  // Performance insights
  if (stats.performance.averageLoadTime > 3000) {
    insights.push('⚠️ Average load time exceeds 3 seconds - consider performance optimization');
  } else if (stats.performance.averageLoadTime < 1500) {
    insights.push('✅ Excellent load time performance across devices');
  }
  
  // Accessibility insights
  if (stats.accessibility.complianceLevel === 'AAA') {
    insights.push('✅ Excellent accessibility compliance achieved');
  } else if (stats.accessibility.violationCount > 10) {
    insights.push('⚠️ Multiple accessibility violations detected - review WCAG compliance');
  }
  
  // Coverage insights
  if (stats.coverage.devicesCovered >= 10) {
    insights.push('✅ Comprehensive device coverage achieved');
  } else if (stats.coverage.devicesCovered < 5) {
    insights.push('⚠️ Limited device coverage - consider testing on more devices');
  }
  
  // Pass rate insights
  const passRate = stats.totalTests > 0 ? (stats.testsByStatus.passed / stats.totalTests) * 100 : 0;
  if (passRate >= 95) {
    insights.push('✅ Excellent test pass rate - mobile experience is highly reliable');
  } else if (passRate < 80) {
    insights.push('⚠️ Low test pass rate - significant mobile issues detected');
  }
  
  return insights.length > 0 ? insights.join('\n') : '- All metrics within acceptable ranges';
}

function generateNextSteps(stats: any): string {
  const steps = [];
  
  // Performance recommendations
  if (stats.performance.averageLoadTime > 3000) {
    steps.push('1. Optimize application loading performance for mobile devices');
  }
  
  if (stats.performance.averageMemoryUsage > 100) {
    steps.push('2. Investigate memory usage patterns and implement optimizations');
  }
  
  // Accessibility recommendations
  if (stats.accessibility.violationCount > 5) {
    steps.push('3. Address accessibility violations to improve WCAG compliance');
  }
  
  // Testing recommendations
  if (stats.coverage.devicesCovered < 8) {
    steps.push('4. Expand testing to include more device types and screen sizes');
  }
  
  const passRate = stats.totalTests > 0 ? (stats.testsByStatus.passed / stats.totalTests) * 100 : 0;
  if (passRate < 90) {
    steps.push('5. Investigate and fix failing tests to improve mobile reliability');
  }
  
  // General recommendations
  steps.push('6. Continue regular mobile testing as part of development workflow');
  steps.push('7. Monitor real-world mobile performance with analytics');
  
  return steps.join('\n');
}

async function cleanupPerformanceMonitoring() {
  console.log('📊 Finalizing performance monitoring...');
  
  const performanceData = global.mobileTestPerformance;
  if (performanceData) {
    const performanceSummary = {
      duration: Date.now() - performanceData.startTime,
      totalMetrics: performanceData.testMetrics.length,
      deviceMetrics: performanceData.deviceMetrics,
      aggregatedData: {
        averageLoadTime: calculateAverage(performanceData.testMetrics, 'loadTime'),
        averageMemoryUsage: calculateAverage(performanceData.testMetrics, 'memoryUsage'),
        averageBatteryScore: calculateAverage(performanceData.testMetrics, 'batteryScore')
      }
    };
    
    const performancePath = join(process.cwd(), 'test-results', 'mobile-reports', 'performance-summary.json');
    writeFileSync(performancePath, JSON.stringify(performanceSummary, null, 2));
  }
}

async function generateAccessibilitySummary() {
  console.log('♿ Finalizing accessibility analysis...');
  
  const accessibilityData = global.mobileTestAccessibility;
  if (accessibilityData) {
    const accessibilitySummary = {
      totalViolations: accessibilityData.violations.length,
      violationsByType: accessibilityData.violations.reduce((acc: any, violation: any) => {
        acc[violation.type] = (acc[violation.type] || 0) + 1;
        return acc;
      }, {}),
      complianceScores: accessibilityData.complianceScores,
      deviceAccessibility: accessibilityData.deviceAccessibility,
      overallCompliance: calculateOverallCompliance(accessibilityData.complianceScores)
    };
    
    const accessibilityPath = join(process.cwd(), 'test-results', 'mobile-reports', 'accessibility-summary.json');
    writeFileSync(accessibilityPath, JSON.stringify(accessibilitySummary, null, 2));
  }
}

async function createCompletionReport(duration: number) {
  console.log('📋 Creating test completion report...');
  
  const completionReport = {
    timestamp: new Date().toISOString(),
    duration,
    status: 'completed',
    environment: global.mobileTestEnvironment || {},
    summary: {
      testsExecuted: global.mobileTestResults?.tests?.length || 0,
      devicesCovered: Object.keys(global.mobileTestResults?.devices || {}).length,
      categoriesTested: Object.keys(global.mobileTestResults?.categories || {}).length
    },
    artifacts: {
      reports: [
        'mobile-testing-dashboard.html',
        'final-test-summary.json',
        'test-summary-report.md',
        'performance-summary.json',
        'accessibility-summary.json'
      ],
      screenshots: 'Available for failed tests',
      videos: 'Available for failed tests',
      traces: 'Available for failed tests'
    },
    nextRun: {
      recommendations: [
        'Review failed tests and fix issues',
        'Expand device coverage if needed',
        'Update test scenarios based on new features',
        'Monitor performance trends over time'
      ]
    }
  };
  
  const completionPath = join(process.cwd(), 'test-results', 'mobile-reports', 'test-completion-report.json');
  writeFileSync(completionPath, JSON.stringify(completionReport, null, 2));
}

async function cleanupTempResources() {
  console.log('🧹 Cleaning up temporary resources...');
  
  // Clear global test data
  delete global.mobileTestResults;
  delete global.mobileTestPerformance;
  delete global.mobileTestAccessibility;
  delete global.mobileTestEnvironment;
  
  // Run garbage collection if available
  if (global.gc) {
    global.gc();
  }
  
  console.log('✅ Temporary resources cleaned up');
}

function displayFinalSummary() {
  console.log('\n📊 MOBILE TESTING FINAL SUMMARY');
  console.log('=====================================');
  
  const reportsDir = join(process.cwd(), 'test-results', 'mobile-reports');
  console.log(`📁 Reports Location: ${reportsDir}`);
  console.log('');
  console.log('📋 Generated Reports:');
  console.log('   • mobile-testing-dashboard.html - Interactive dashboard');
  console.log('   • test-summary-report.md - Readable summary');
  console.log('   • final-test-summary.json - Detailed JSON report');
  console.log('   • performance-summary.json - Performance metrics');
  console.log('   • accessibility-summary.json - Accessibility analysis');
  console.log('');
  console.log('🚀 Next Steps:');
  console.log('   1. Review the interactive dashboard for insights');
  console.log('   2. Address any failing tests or performance issues');
  console.log('   3. Implement recommended optimizations');
  console.log('   4. Schedule regular mobile testing runs');
  console.log('=====================================');
}

// Helper functions
function calculateAverage(metrics: any[], property: string): number {
  if (!metrics || metrics.length === 0) return 0;
  const values = metrics.map(m => m[property]).filter(v => typeof v === 'number');
  return values.length > 0 ? values.reduce((sum, v) => sum + v, 0) / values.length : 0;
}

function calculateOverallCompliance(scores: any): string {
  if (!scores || Object.keys(scores).length === 0) return 'Unknown';
  
  const values = Object.values(scores).filter(v => typeof v === 'number') as number[];
  if (values.length === 0) return 'Unknown';
  
  const average = values.reduce((sum, v) => sum + v, 0) / values.length;
  
  if (average >= 95) return 'AAA';
  if (average >= 85) return 'AA';
  if (average >= 75) return 'A';
  return 'Non-compliant';
}

export default globalTeardown;