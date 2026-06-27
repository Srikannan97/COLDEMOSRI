/**
 * Global Teardown for Visual Regression Testing
 * Handles cleanup, report generation, and baseline management
 */

import { FullConfig } from '@playwright/test';
import fs from 'fs/promises';
import path from 'path';

class VisualTestTeardown {
  private resultsDir = path.join(__dirname, '../../../test-results');
  private baselineDir = path.join(this.resultsDir, 'visual-baselines');
  private testDataDir = path.join(__dirname, '../test-data');

  async teardown(config: FullConfig) {
    console.log('🧹 Starting HeartConnect Visual Testing Global Teardown...');

    try {
      // 1. Generate visual regression summary report
      await this.generateSummaryReport();

      // 2. Clean up test data (but preserve baselines)
      await this.cleanupTestData();

      // 3. Archive test results if in CI
      if (process.env.CI) {
        await this.archiveTestResults();
      }

      // 4. Update baseline metadata
      await this.updateBaselineMetadata();

      // 5. Generate performance metrics
      await this.generatePerformanceMetrics();

      console.log('✅ Visual Testing Global Teardown Complete');
    } catch (error) {
      console.error('❌ Global Teardown Failed:', error);
      // Don't throw - teardown failures shouldn't fail the entire test suite
    }
  }

  private async generateSummaryReport() {
    try {
      const visualResultsPath = path.join(this.resultsDir, 'visual-results.json');
      
      // Check if results file exists
      try {
        await fs.access(visualResultsPath);
      } catch {
        console.log('📊 No visual test results found, skipping summary report');
        return;
      }

      const resultsData = await fs.readFile(visualResultsPath, 'utf-8');
      const results = JSON.parse(resultsData);

      const summary = {
        timestamp: new Date().toISOString(),
        totalTests: results.suites?.reduce((total: number, suite: any) => 
          total + (suite.specs?.length || 0), 0) || 0,
        passedTests: 0,
        failedTests: 0,
        skippedTests: 0,
        visualDifferences: 0,
        crossBrowserIssues: 0,
        responsiveIssues: 0,
        browsers: ['chromium', 'firefox', 'webkit'],
        viewports: ['desktop', 'tablet', 'mobile'],
        categories: {
          components: { total: 0, passed: 0, failed: 0 },
          pages: { total: 0, passed: 0, failed: 0 },
          responsive: { total: 0, passed: 0, failed: 0 },
          themes: { total: 0, passed: 0, failed: 0 },
          states: { total: 0, passed: 0, failed: 0 },
          spiritualAnalysis: { total: 0, passed: 0, failed: 0 },
          coachDashboard: { total: 0, passed: 0, failed: 0 },
          community: { total: 0, passed: 0, failed: 0 },
          anonymousMessaging: { total: 0, passed: 0, failed: 0 },
          aiChatbot: { total: 0, passed: 0, failed: 0 }
        }
      };

      // Process test results
      if (results.suites) {
        results.suites.forEach((suite: any) => {
          suite.specs?.forEach((spec: any) => {
            spec.tests?.forEach((test: any) => {
              test.results?.forEach((result: any) => {
                if (result.status === 'passed') summary.passedTests++;
                else if (result.status === 'failed') summary.failedTests++;
                else if (result.status === 'skipped') summary.skippedTests++;

                // Count visual differences
                if (result.status === 'failed' && 
                    result.error?.includes('screenshot')) {
                  summary.visualDifferences++;
                }
              });
            });
          });
        });
      }

      const summaryPath = path.join(this.resultsDir, 'visual-summary.json');
      await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2));

      // Generate human-readable summary
      const readableSummary = `
# HeartConnect Visual Regression Testing Summary

**Generated:** ${summary.timestamp}

## Overview
- **Total Tests:** ${summary.totalTests}
- **Passed:** ${summary.passedTests}
- **Failed:** ${summary.failedTests}
- **Skipped:** ${summary.skippedTests}
- **Visual Differences Found:** ${summary.visualDifferences}

## Test Coverage
- **Browsers:** ${summary.browsers.join(', ')}
- **Viewports:** ${summary.viewports.join(', ')}

## Category Breakdown
${Object.entries(summary.categories).map(([category, stats]: [string, any]) =>
  `- **${category}:** ${stats.passed}/${stats.total} passed`
).join('\n')}

## Recommendations
${summary.visualDifferences > 0 ? 
  `⚠️  ${summary.visualDifferences} visual differences detected. Review test-results/visual-html-report for details.` :
  '✅ No visual regressions detected.'
}

${summary.failedTests > 0 ?
  `🔍 ${summary.failedTests} tests failed. Check individual test results for details.` :
  '🎉 All tests passed successfully!'
}
`;

      await fs.writeFile(
        path.join(this.resultsDir, 'visual-summary.md'),
        readableSummary
      );

      console.log('📊 Generated visual regression summary report');
    } catch (error) {
      console.warn('⚠️ Could not generate summary report:', error);
    }
  }

  private async cleanupTestData() {
    try {
      // Clean up temporary test data but preserve important results
      const tempFiles = [
        path.join(this.testDataDir, 'test-users.json'),
        path.join(this.testDataDir, 'seed-data.json')
      ];

      for (const file of tempFiles) {
        try {
          await fs.unlink(file);
        } catch (error) {
          // File might not exist, that's ok
        }
      }

      console.log('🧹 Cleaned up temporary test data');
    } catch (error) {
      console.warn('⚠️ Could not clean up test data:', error);
    }
  }

  private async archiveTestResults() {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const archiveDir = path.join(this.resultsDir, `visual-archive-${timestamp}`);
      
      await fs.mkdir(archiveDir, { recursive: true });

      // Copy important files to archive
      const filesToArchive = [
        'visual-results.json',
        'visual-summary.json', 
        'visual-summary.md'
      ];

      for (const file of filesToArchive) {
        const sourcePath = path.join(this.resultsDir, file);
        const destPath = path.join(archiveDir, file);
        
        try {
          await fs.copyFile(sourcePath, destPath);
        } catch (error) {
          // File might not exist, continue
        }
      }

      console.log(`📦 Archived test results to: ${archiveDir}`);
    } catch (error) {
      console.warn('⚠️ Could not archive test results:', error);
    }
  }

  private async updateBaselineMetadata() {
    try {
      const metadataPath = path.join(this.baselineDir, 'baseline-metadata.json');
      
      let metadata: any = {
        version: '1.0.0',
        created: new Date().toISOString(),
        categories: [],
        browsers: ['chromium', 'firefox', 'webkit'],
        viewports: {}
      };

      try {
        const existingData = await fs.readFile(metadataPath, 'utf-8');
        metadata = { ...metadata, ...JSON.parse(existingData) };
      } catch {
        // File doesn't exist, use defaults
      }

      metadata.lastUpdated = new Date().toISOString();
      metadata.lastTestRun = new Date().toISOString();

      await fs.writeFile(metadataPath, JSON.stringify(metadata, null, 2));

      console.log('📝 Updated baseline metadata');
    } catch (error) {
      console.warn('⚠️ Could not update baseline metadata:', error);
    }
  }

  private async generatePerformanceMetrics() {
    try {
      const metrics = {
        timestamp: new Date().toISOString(),
        testDuration: process.hrtime.bigint(), // Would need to be calculated properly
        memoryUsage: process.memoryUsage(),
        screenshotCount: 0,
        averageScreenshotTime: 0,
        totalFileSize: 0,
        recommendations: []
      };

      // Count screenshots in results directory
      try {
        const screenshotDirs = [
          'visual-screenshots',
          'visual-baselines', 
          'visual-diffs'
        ];

        for (const dir of screenshotDirs) {
          const dirPath = path.join(this.resultsDir, dir);
          try {
            const files = await fs.readdir(dirPath, { recursive: true });
            metrics.screenshotCount += files.filter(f => 
              typeof f === 'string' && f.endsWith('.png')
            ).length;
          } catch {
            // Directory might not exist
          }
        }
      } catch (error) {
        // Continue without screenshot count
      }

      // Add performance recommendations
      if (metrics.screenshotCount > 1000) {
        metrics.recommendations.push(
          'Consider reducing screenshot count or implementing cleanup strategy'
        );
      }

      if (metrics.memoryUsage.heapUsed > 1024 * 1024 * 1024) { // 1GB
        metrics.recommendations.push(
          'High memory usage detected, consider optimizing test parallelization'
        );
      }

      await fs.writeFile(
        path.join(this.resultsDir, 'visual-performance-metrics.json'),
        JSON.stringify(metrics, null, 2)
      );

      console.log('⚡ Generated performance metrics');
    } catch (error) {
      console.warn('⚠️ Could not generate performance metrics:', error);
    }
  }
}

async function globalTeardown(config: FullConfig) {
  const teardown = new VisualTestTeardown();
  await teardown.teardown(config);
}

export default globalTeardown;