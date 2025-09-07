#!/usr/bin/env node

/**
 * Visual Regression Test Runner CLI
 * Command-line interface for running HeartConnect visual regression tests
 */

import { Command } from 'commander';
import { VisualTestRunner } from './utils/visual-test-runner';
import { VisualRegressionReportGenerator } from './visual-regression-report-generator';
import { VisualComparisonAnalyzer } from './utils/visual-comparison-analyzer';
import fs from 'fs';
import path from 'path';

const program = new Command();

program
  .name('visual-tests')
  .description('HeartConnect Visual Regression Testing CLI')
  .version('1.0.0');

// Run full visual regression suite
program
  .command('run')
  .description('Run visual regression tests')
  .option('-b, --browsers <browsers>', 'Browsers to test (chromium,firefox,webkit)', 'chromium,firefox,webkit')
  .option('-v, --viewports <viewports>', 'Viewport names to test (mobile,tablet,desktop)', 'mobile,tablet,desktop')
  .option('--base-url <url>', 'Base URL for testing', 'http://localhost:5173')
  .option('--parallel', 'Run tests in parallel', true)
  .option('--sequential', 'Run tests sequentially')
  .option('--timeout <ms>', 'Test timeout in milliseconds', '30000')
  .option('--retries <count>', 'Number of retries for failed tests', '1')
  .option('--threshold <percentage>', 'Pixel difference threshold', '0.1')
  .option('--update-baselines', 'Update baseline screenshots')
  .option('--report-only', 'Generate report from existing results')
  .option('--output-dir <dir>', 'Output directory for results', 'test-results/visual')
  .action(async (options) => {
    console.log('🎨 Starting HeartConnect Visual Regression Tests\n');

    try {
      const config = {
        browsers: options.browsers.split(','),
        baseUrl: options.baseUrl,
        parallel: options.sequential ? false : options.parallel,
        timeout: parseInt(options.timeout),
        retries: parseInt(options.retries),
        updateBaselines: options.updateBaselines,
        generateReport: true,
        viewports: parseViewports(options.viewports)
      };

      console.log('Configuration:', config);
      console.log(''); // Empty line

      const runner = new VisualTestRunner(config);
      
      if (options.reportOnly) {
        console.log('📊 Generating report from existing results...');
        await generateReportFromExisting(options.outputDir);
      } else {
        const results = await runner.runFullSuite();
        
        // Generate comprehensive report
        const reportGenerator = new VisualRegressionReportGenerator({
          outputDir: path.join(options.outputDir, 'reports'),
          interactive: true
        });
        
        await reportGenerator.generateReport(results, 'HeartConnect Visual Regression Test Results');
        
        // Exit with error code if tests failed
        const failedTests = results.filter(r => !r.passed);
        if (failedTests.length > 0) {
          console.log(`\n❌ ${failedTests.length} test(s) failed`);
          process.exit(1);
        } else {
          console.log('\n🎉 All visual regression tests passed!');
        }
      }
    } catch (error) {
      console.error('❌ Visual regression testing failed:', error);
      process.exit(1);
    }
  });

// Update baselines
program
  .command('update-baselines')
  .description('Update baseline screenshots')
  .option('--pattern <pattern>', 'Update baselines matching pattern')
  .action(async (options) => {
    console.log('🔄 Updating baseline screenshots...');
    
    try {
      const analyzer = new VisualComparisonAnalyzer();
      
      if (options.pattern) {
        // Update specific baselines matching pattern
        const testNames = getTestNamesMatchingPattern(options.pattern);
        await analyzer.updateBaselines(testNames);
        console.log(`✅ Updated ${testNames.length} baseline(s) matching pattern: ${options.pattern}`);
      } else {
        // Update all baselines
        await analyzer.updateBaselines();
        console.log('✅ All baseline screenshots updated');
      }
    } catch (error) {
      console.error('❌ Failed to update baselines:', error);
      process.exit(1);
    }
  });

// Compare specific screenshots
program
  .command('compare <baseline> <current>')
  .description('Compare two specific screenshots')
  .option('--threshold <percentage>', 'Pixel difference threshold', '0.1')
  .option('--output <path>', 'Output path for difference image')
  .action(async (baseline, current, options) => {
    console.log(`🔍 Comparing screenshots:`);
    console.log(`  Baseline: ${baseline}`);
    console.log(`  Current:  ${current}`);
    
    try {
      const analyzer = new VisualComparisonAnalyzer();
      const result = await analyzer.analyzeImageDifference(
        baseline,
        current,
        options.output || 'comparison-diff.png',
        {
          threshold: parseFloat(options.threshold)
        }
      );
      
      console.log('\n📊 Comparison Results:');
      console.log(`  Pixel difference: ${result.pixelDifference.toLocaleString()}`);
      console.log(`  Percentage difference: ${result.percentageDifference.toFixed(2)}%`);
      console.log(`  Significant difference: ${result.isSignificant ? '❌ Yes' : '✅ No'}`);
      console.log(`  Different regions: ${result.regions.length}`);
      
      if (result.diffImagePath) {
        console.log(`  Difference image: ${result.diffImagePath}`);
      }
      
    } catch (error) {
      console.error('❌ Comparison failed:', error);
      process.exit(1);
    }
  });

// Generate report from existing results
program
  .command('report')
  .description('Generate report from existing test results')
  .option('--input-dir <dir>', 'Input directory with test results', 'test-results/visual')
  .option('--output-dir <dir>', 'Output directory for report', 'test-results/visual-reports')
  .option('--title <title>', 'Report title', 'HeartConnect Visual Regression Report')
  .action(async (options) => {
    console.log('📊 Generating visual regression report...');
    
    try {
      await generateReportFromExisting(options.inputDir, options.outputDir, options.title);
      console.log(`✅ Report generated in: ${options.outputDir}`);
    } catch (error) {
      console.error('❌ Report generation failed:', error);
      process.exit(1);
    }
  });

// Cleanup old test artifacts
program
  .command('cleanup')
  .description('Clean up old test artifacts')
  .option('--days <days>', 'Clean files older than X days', '7')
  .action(async (options) => {
    console.log(`🧹 Cleaning up test artifacts older than ${options.days} days...`);
    
    try {
      const analyzer = new VisualComparisonAnalyzer();
      await analyzer.cleanup(parseInt(options.days));
      console.log('✅ Cleanup completed');
    } catch (error) {
      console.error('❌ Cleanup failed:', error);
      process.exit(1);
    }
  });

// Serve interactive report
program
  .command('serve')
  .description('Serve interactive report on local server')
  .option('--port <port>', 'Server port', '8080')
  .option('--report-dir <dir>', 'Report directory', 'test-results/visual-reports')
  .action(async (options) => {
    console.log(`🌐 Starting report server on port ${options.port}...`);
    
    try {
      await startReportServer(options.reportDir, parseInt(options.port));
    } catch (error) {
      console.error('❌ Failed to start server:', error);
      process.exit(1);
    }
  });

// List available test suites
program
  .command('list')
  .description('List available test suites and tests')
  .action(async () => {
    console.log('📋 Available Test Suites:');
    console.log('');
    
    const testFiles = [
      'pages/page-screenshots.spec.ts',
      'components/component-screenshots.spec.ts',
      'states/interactive-states.spec.ts',
      'accessibility/accessibility-visual.spec.ts',
      'spiritual/spiritual-components.spec.ts',
      'ai-features/ai-visual-testing.spec.ts'
    ];
    
    testFiles.forEach(file => {
      const suiteName = path.basename(file, '.spec.ts').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      console.log(`  🧪 ${suiteName}`);
      console.log(`     📁 ${file}`);
      console.log('');
    });
  });

// Utility functions

function parseViewports(viewportString: string) {
  const viewportMap = {
    mobile: { name: 'mobile', width: 375, height: 667 },
    tablet: { name: 'tablet', width: 768, height: 1024 },
    desktop: { name: 'desktop', width: 1280, height: 720 },
    large: { name: 'large', width: 1920, height: 1080 }
  };
  
  return viewportString.split(',').map(name => viewportMap[name.trim()]).filter(Boolean);
}

function getTestNamesMatchingPattern(pattern: string): string[] {
  // This would scan test result files and return matching test names
  // For now, return empty array as a placeholder
  console.log(`Searching for tests matching pattern: ${pattern}`);
  return [];
}

async function generateReportFromExisting(inputDir: string, outputDir?: string, title?: string): Promise<void> {
  const resultsFile = path.join(inputDir, 'visual-regression.json');
  
  if (!fs.existsSync(resultsFile)) {
    throw new Error(`No results file found at: ${resultsFile}`);
  }
  
  const resultsData = JSON.parse(fs.readFileSync(resultsFile, 'utf8'));
  const results = resultsData.results || resultsData; // Handle different formats
  
  const reportGenerator = new VisualRegressionReportGenerator({
    outputDir: outputDir || path.join(inputDir, 'reports'),
    interactive: true
  });
  
  await reportGenerator.generateReport(results, title || 'Visual Regression Report');
}

async function startReportServer(reportDir: string, port: number): Promise<void> {
  const express = require('express');
  const app = express();
  
  // Serve static files
  app.use(express.static(reportDir));
  
  // Default to index.html
  app.get('/', (req, res) => {
    res.sendFile(path.join(reportDir, 'visual-regression-report.html'));
  });
  
  app.listen(port, () => {
    console.log(`✅ Report server running at http://localhost:${port}`);
    console.log('Press Ctrl+C to stop');
  });
}

// CI/CD integration helpers
program
  .command('ci')
  .description('Run visual regression tests in CI/CD mode')
  .option('--fail-threshold <percentage>', 'Fail if more than X% of tests fail', '5')
  .option('--artifact-dir <dir>', 'Artifact directory for CI', 'test-artifacts')
  .action(async (options) => {
    console.log('🔄 Running visual regression tests in CI/CD mode...');
    
    try {
      const runner = new VisualTestRunner({
        browsers: ['chromium'], // Use only Chromium in CI for speed
        parallel: false, // Sequential for stability in CI
        timeout: 60000, // Longer timeout for CI environment
        retries: 2, // More retries for CI stability
        generateReport: true
      });
      
      const results = await runner.runFullSuite();
      
      // Generate report
      const reportGenerator = new VisualRegressionReportGenerator({
        outputDir: options.artifactDir
      });
      
      await reportGenerator.generateReport(results, 'CI Visual Regression Report');
      
      // Check failure threshold
      const failedTests = results.filter(r => !r.passed);
      const failureRate = (failedTests.length / results.length) * 100;
      const threshold = parseFloat(options.failThreshold);
      
      console.log(`\n📊 CI Results:`);
      console.log(`  Total tests: ${results.length}`);
      console.log(`  Failed tests: ${failedTests.length}`);
      console.log(`  Failure rate: ${failureRate.toFixed(1)}%`);
      console.log(`  Threshold: ${threshold}%`);
      
      if (failureRate > threshold) {
        console.log(`❌ Failure rate exceeds threshold (${failureRate.toFixed(1)}% > ${threshold}%)`);
        process.exit(1);
      } else {
        console.log(`✅ Visual regression tests passed CI threshold`);
      }
      
    } catch (error) {
      console.error('❌ CI visual regression tests failed:', error);
      process.exit(1);
    }
  });

// Error handling
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Parse CLI arguments
program.parse();

// If no command provided, show help
if (!process.argv.slice(2).length) {
  program.outputHelp();
}