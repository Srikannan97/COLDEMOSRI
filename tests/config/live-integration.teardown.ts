/**
 * Live Integration Test Teardown
 * 
 * Global teardown for live integration tests - runs once after all tests
 */

import { LIVE_TEST_CONFIG } from './live-integration.config';
import { liveTestDiagnostics } from '../utils/live-test-diagnostics';
import * as fs from 'fs/promises';
import * as path from 'path';

export default async function teardownLiveIntegration() {
  console.log('\n🏁 Starting Live Integration Test Teardown');
  console.log('═════════════════════════════════════════════');

  const teardownStartTime = Date.now();

  try {
    // 1. Generate comprehensive diagnostic report
    console.log('📊 Generating diagnostic report...');
    
    const report = await liveTestDiagnostics.generateReport('Live Integration Tests');
    
    // Print summary to console
    liveTestDiagnostics.printSummary(report);

    // 2. Save detailed diagnostic report
    if (LIVE_TEST_CONFIG.reporting.generateDiagnostics) {
      console.log('💾 Saving diagnostic report...');
      
      try {
        // Ensure output directory exists
        const outputDir = path.resolve(LIVE_TEST_CONFIG.reporting.outputPath);
        await fs.mkdir(outputDir, { recursive: true });

        // Save main report
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const reportPath = path.join(outputDir, `live-integration-report-${timestamp}.json`);
        
        await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
        console.log(`✅ Diagnostic report saved: ${reportPath}`);

        // Save summary file for quick reference
        const summaryPath = path.join(outputDir, `live-integration-summary-${timestamp}.txt`);
        const summaryContent = generateSummaryText(report);
        
        await fs.writeFile(summaryPath, summaryContent);
        console.log(`✅ Summary report saved: ${summaryPath}`);

        // Save failures-only report if there were failures
        if (report.failures.length > 0) {
          const failuresPath = path.join(outputDir, `live-integration-failures-${timestamp}.json`);
          const failuresReport = {
            timestamp: report.timestamp,
            testSuite: report.testSuite,
            summary: {
              totalFailures: report.failures.length,
              failureRate: (report.failures.length / report.summary.totalTests) * 100
            },
            failures: report.failures,
            recommendations: report.recommendations
          };
          
          await fs.writeFile(failuresPath, JSON.stringify(failuresReport, null, 2));
          console.log(`✅ Failures report saved: ${failuresPath}`);
        }

      } catch (error: any) {
        console.warn(`⚠️ Could not save diagnostic reports: ${error.message}`);
      }
    }

    // 3. Perform final test data cleanup
    if (LIVE_TEST_CONFIG.data.cleanupOnEnd) {
      console.log('🧹 Performing final test data cleanup...');
      
      const cleanupResult = await liveTestDiagnostics.performCleanup();
      
      if (cleanupResult.success) {
        console.log(`✅ Final cleanup completed in ${cleanupResult.duration}ms`);
        
        // Update report with cleanup info
        report.dataCleanup.totalRecordsDeleted = cleanupResult.details.deleted || 0;
        report.dataCleanup.orphanedRecords = cleanupResult.orphanedRecords;
        report.dataCleanup.cleanupDuration = cleanupResult.duration;
      } else {
        console.warn(`⚠️ Final cleanup had issues: ${cleanupResult.details.error || 'Unknown error'}`);
      }
    }

    // 4. Check for potential issues and generate alerts
    console.log('🔍 Checking for potential issues...');
    
    const issues = analyzeTestResults(report);
    
    if (issues.length > 0) {
      console.warn('\n⚠️ POTENTIAL ISSUES DETECTED:');
      issues.forEach((issue, index) => {
        console.warn(`   ${index + 1}. ${issue}`);
      });
    } else {
      console.log('✅ No significant issues detected');
    }

    // 5. Generate CI/CD friendly output
    if (process.env.CI) {
      console.log('🤖 Generating CI/CD output...');
      generateCIOutput(report);
    }

    // 6. Final statistics
    const teardownDuration = Date.now() - teardownStartTime;
    
    console.log('\n📈 Final Statistics:');
    console.log(`   Total Tests: ${report.summary.totalTests}`);
    console.log(`   Success Rate: ${((report.summary.passed / report.summary.totalTests) * 100).toFixed(1)}%`);
    console.log(`   Total Duration: ${(report.summary.totalDuration / 1000).toFixed(2)}s`);
    console.log(`   Avg Test Duration: ${(report.summary.avgTestDuration / 1000).toFixed(2)}s`);
    console.log(`   DB Queries: ${report.performance.totalDbQueries}`);
    console.log(`   Avg Query Time: ${report.performance.avgDbResponseTime.toFixed(2)}ms`);
    console.log(`   Teardown Duration: ${teardownDuration}ms`);

    console.log('═════════════════════════════════════════════');
    console.log('✅ Live Integration Test Teardown Complete');

    // 7. Exit with appropriate code
    if (report.summary.failed > 0) {
      console.log('❌ Some tests failed - check the diagnostic reports for details');
      process.exit(1);
    } else {
      console.log('🎉 All tests passed successfully!');
    }

  } catch (error: any) {
    console.error('💥 Teardown failed:', error);
    console.error('Stack:', error.stack);
    
    // Try to perform emergency cleanup
    try {
      console.log('🚨 Attempting emergency cleanup...');
      await liveTestDiagnostics.performCleanup();
      console.log('✅ Emergency cleanup completed');
    } catch (cleanupError: any) {
      console.error('💥 Emergency cleanup also failed:', cleanupError.message);
    }
    
    process.exit(1);
  }
}

/**
 * Generate human-readable summary text
 */
function generateSummaryText(report: any): string {
  const lines = [
    'LIVE INTEGRATION TEST SUMMARY',
    '=' .repeat(50),
    '',
    `Test Suite: ${report.testSuite}`,
    `Timestamp: ${report.timestamp}`,
    `Environment: ${report.environment.supabaseUrl}`,
    '',
    'RESULTS:',
    `-`.repeat(20),
    `Total Tests: ${report.summary.totalTests}`,
    `Passed: ${report.summary.passed}`,
    `Failed: ${report.summary.failed}`,
    `Timeouts: ${report.summary.timeouts}`,
    `Success Rate: ${((report.summary.passed / report.summary.totalTests) * 100).toFixed(1)}%`,
    '',
    'PERFORMANCE:',
    `-`.repeat(20),
    `Total Duration: ${(report.summary.totalDuration / 1000).toFixed(2)}s`,
    `Average Test Duration: ${(report.summary.avgTestDuration / 1000).toFixed(2)}s`,
    `Database Queries: ${report.performance.totalDbQueries}`,
    `Average Query Time: ${report.performance.avgDbResponseTime.toFixed(2)}ms`,
    ''
  ];

  if (report.failures.length > 0) {
    lines.push('FAILURES:');
    lines.push('-'.repeat(20));
    report.failures.forEach((failure: any, index: number) => {
      lines.push(`${index + 1}. ${failure.testName}: ${failure.error}`);
    });
    lines.push('');
  }

  if (report.performance.slowestOperations.length > 0) {
    lines.push('SLOWEST OPERATIONS:');
    lines.push('-'.repeat(20));
    report.performance.slowestOperations.slice(0, 5).forEach((op: any, index: number) => {
      lines.push(`${index + 1}. ${op.operation}: ${op.duration}ms (${op.test})`);
    });
    lines.push('');
  }

  if (report.recommendations.length > 0) {
    lines.push('RECOMMENDATIONS:');
    lines.push('-'.repeat(20));
    report.recommendations.forEach((rec: string, index: number) => {
      lines.push(`${index + 1}. ${rec}`);
    });
    lines.push('');
  }

  lines.push(`Report generated at: ${new Date().toISOString()}`);

  return lines.join('\n');
}

/**
 * Analyze test results for potential issues
 */
function analyzeTestResults(report: any): string[] {
  const issues: string[] = [];

  // High failure rate
  const failureRate = (report.summary.failed / report.summary.totalTests) * 100;
  if (failureRate > 10) {
    issues.push(`High failure rate: ${failureRate.toFixed(1)}% - investigate test stability`);
  }

  // Slow tests
  if (report.summary.avgTestDuration > 30000) {
    issues.push(`Slow average test duration: ${(report.summary.avgTestDuration / 1000).toFixed(2)}s - consider optimization`);
  }

  // Slow database queries
  if (report.performance.avgDbResponseTime > 2000) {
    issues.push(`Slow database queries: ${report.performance.avgDbResponseTime.toFixed(2)}ms average - check indexing`);
  }

  // Memory issues
  if (report.performance.memoryPeaks.length > 0) {
    const maxMemory = Math.max(...report.performance.memoryPeaks.map(peak => peak.heapUsed));
    if (maxMemory > 500 * 1024 * 1024) { // 500MB
      issues.push(`High memory usage detected: ${(maxMemory / 1024 / 1024).toFixed(2)}MB peak`);
    }
  }

  // Frequent errors
  const errorPatterns: { [key: string]: number } = {};
  report.failures.forEach((failure: any) => {
    const errorType = failure.error.split(':')[0] || 'Unknown';
    errorPatterns[errorType] = (errorPatterns[errorType] || 0) + 1;
  });

  for (const [errorType, count] of Object.entries(errorPatterns)) {
    if (count > 2) {
      issues.push(`Frequent error pattern: ${errorType} (${count} occurrences) - investigate root cause`);
    }
  }

  // Data cleanup issues
  if (report.dataCleanup.orphanedRecords.length > 0) {
    issues.push(`Orphaned records detected: ${report.dataCleanup.orphanedRecords.length} issues - check data integrity`);
  }

  return issues;
}

/**
 * Generate CI/CD friendly output
 */
function generateCIOutput(report: any): void {
  // GitHub Actions output format
  if (process.env.GITHUB_ACTIONS) {
    console.log(`::notice title=Test Results::${report.summary.passed} passed, ${report.summary.failed} failed`);
    
    if (report.summary.failed > 0) {
      console.log(`::error title=Test Failures::${report.summary.failed} tests failed`);
    }
    
    // Set output variables
    console.log(`::set-output name=tests-total::${report.summary.totalTests}`);
    console.log(`::set-output name=tests-passed::${report.summary.passed}`);
    console.log(`::set-output name=tests-failed::${report.summary.failed}`);
    console.log(`::set-output name=success-rate::${((report.summary.passed / report.summary.totalTests) * 100).toFixed(1)}`);
  }

  // Jenkins/Generic CI output
  console.log(`\nCI_TEST_RESULTS_TOTAL=${report.summary.totalTests}`);
  console.log(`CI_TEST_RESULTS_PASSED=${report.summary.passed}`);
  console.log(`CI_TEST_RESULTS_FAILED=${report.summary.failed}`);
  console.log(`CI_TEST_SUCCESS_RATE=${((report.summary.passed / report.summary.totalTests) * 100).toFixed(1)}`);
  console.log(`CI_TEST_DURATION=${Math.round(report.summary.totalDuration / 1000)}`);
}