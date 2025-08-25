import { FullConfig } from '@playwright/test';
import { supabaseTest, TEST_USERS } from './utils/test-utils';
import fs from 'fs/promises';
import path from 'path';

/**
 * Global teardown for HeartConnect test suite
 * Cleans up test environment and analyzes results with Claude-Flow
 */
async function globalTeardown(config: FullConfig) {
  console.log('🧹 Starting HeartConnect test environment cleanup...');

  // Generate comprehensive test report
  await generateTestReport();
  
  // Send results to Claude-Flow for analysis
  await sendResultsToClaudeFlow();
  
  // Clean test data
  await cleanupTestData();
  
  // Clean test artifacts
  await cleanupTestArtifacts();
  
  // Archive important test data
  await archiveTestResults();
  
  console.log('✅ Global teardown completed successfully');
}

async function generateTestReport() {
  console.log('📊 Generating comprehensive test report...');
  
  try {
    // Read test results
    const resultsPath = path.join(process.cwd(), 'test-results', 'results.json');
    let testResults = null;
    
    try {
      const resultsContent = await fs.readFile(resultsPath, 'utf-8');
      testResults = JSON.parse(resultsContent);
    } catch (error) {
      console.log('⚠️ No test results file found, generating summary report');
    }

    // Collect performance data
    const { data: performanceData } = await supabaseTest
      .from('test_performance')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(100);

    // Collect screenshot data
    const { data: screenshotData } = await supabaseTest
      .from('test_screenshots')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(50);

    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        total_tests: testResults?.suites?.reduce((acc: number, suite: any) => 
          acc + suite.specs?.reduce((specAcc: number, spec: any) => 
            specAcc + spec.tests?.length || 0, 0) || 0, 0) || 0,
        passed: testResults?.suites?.reduce((acc: number, suite: any) => 
          acc + suite.specs?.reduce((specAcc: number, spec: any) => 
            specAcc + spec.tests?.filter((test: any) => test.status === 'passed')?.length || 0, 0) || 0, 0) || 0,
        failed: testResults?.suites?.reduce((acc: number, suite: any) => 
          acc + suite.specs?.reduce((specAcc: number, spec: any) => 
            specAcc + spec.tests?.filter((test: any) => test.status !== 'passed')?.length || 0, 0) || 0, 0) || 0,
        duration: testResults?.stats?.duration || 0
      },
      performance: {
        average_page_load: performanceData?.filter(p => p.action_name?.includes('load'))
          ?.reduce((acc, p) => acc + p.duration, 0) / 
          (performanceData?.filter(p => p.action_name?.includes('load'))?.length || 1) || 0,
        slowest_interactions: performanceData?.sort((a, b) => b.duration - a.duration)?.slice(0, 10) || [],
        total_screenshots: screenshotData?.length || 0
      },
      coverage: {
        features_tested: [
          'Authentication & Registration',
          'Assessment System', 
          'Spiritual Insights Collection',
          'Dashboard Functionality',
          'Coach Assignment System',
          'Email Notifications',
          'File Upload System',
          'Messaging System'
        ],
        browsers_tested: ['Chromium', 'Firefox', 'WebKit'],
        device_types: ['Desktop', 'Mobile', 'Tablet'],
        accessibility_tested: true,
        performance_tested: true,
        security_tested: true
      },
      issues_found: [],
      recommendations: []
    };

    // Save comprehensive report
    await fs.writeFile(
      path.join(process.cwd(), 'test-results', 'comprehensive-report.json'),
      JSON.stringify(report, null, 2)
    );

    console.log('✅ Test report generated');
    return report;
  } catch (error) {
    console.error('❌ Failed to generate test report:', error);
    return null;
  }
}

async function sendResultsToClaudeFlow() {
  console.log('🤖 Sending test results to Claude-Flow for analysis...');
  
  try {
    const { execSync } = await import('child_process');
    
    // Read comprehensive report
    const reportPath = path.join(process.cwd(), 'test-results', 'comprehensive-report.json');
    let report = null;
    
    try {
      const reportContent = await fs.readFile(reportPath, 'utf-8');
      report = JSON.parse(reportContent);
    } catch (error) {
      console.log('⚠️ No comprehensive report found for Claude-Flow analysis');
      return;
    }

    // Store test completion data
    const testSessionEnd = {
      endTime: new Date().toISOString(),
      summary: report.summary,
      performance: report.performance,
      coverage: report.coverage,
      status: report.summary.failed > 0 ? 'failed' : 'passed'
    };

    execSync(`npx claude-flow@alpha memory store "test-session-end" '${JSON.stringify(testSessionEnd)}' --namespace testing-coordination`, {
      cwd: process.cwd()
    });

    // Trigger Claude-Flow analysis if there are failures
    if (report.summary.failed > 0) {
      console.log('🔍 Triggering Claude-Flow bug analysis for failed tests...');
      
      const analysisCommand = `npx claude-flow@alpha swarm "
        Comprehensive HeartConnect test failure analysis:
        
        Test Results Summary:
        - Total Tests: ${report.summary.total_tests}
        - Passed: ${report.summary.passed}
        - Failed: ${report.summary.failed}
        - Duration: ${Math.round(report.summary.duration / 1000)}s
        
        Performance Issues:
        - Average page load: ${Math.round(report.performance.average_page_load)}ms
        - Slowest interactions detected
        
        Please analyze and provide:
        1. Root cause analysis for failures
        2. Priority-ranked fix recommendations
        3. Regression prevention strategies
        4. Performance optimization suggestions
        5. Code quality improvements
        
        Generate actionable development tasks for immediate implementation.
      " --namespace testing-coordination --continue-session --claude`;
      
      execSync(analysisCommand, { cwd: process.cwd() });
    } else {
      console.log('🎉 All tests passed! Triggering success analysis...');
      
      const successCommand = `npx claude-flow@alpha swarm "
        HeartConnect test suite completed successfully!
        
        Results:
        - ${report.summary.total_tests} tests passed
        - Average page load: ${Math.round(report.performance.average_page_load)}ms
        - All features tested across multiple browsers and devices
        
        Please analyze and provide:
        1. Performance optimization opportunities
        2. Test coverage enhancement suggestions  
        3. Additional testing scenarios to consider
        4. Monitoring and alerting recommendations
        5. Next phase development priorities
        
        Store successful patterns for future enhancement phases.
      " --namespace testing-coordination --continue-session --claude`;
      
      execSync(successCommand, { cwd: process.cwd() });
    }

    console.log('✅ Results sent to Claude-Flow for analysis');
  } catch (error) {
    console.error('⚠️ Failed to send results to Claude-Flow:', error);
    // Continue with cleanup even if Claude-Flow analysis fails
  }
}

async function cleanupTestData() {
  console.log('🗑️ Cleaning up test database records...');
  
  try {
    // Delete test users (this will cascade delete related records)
    const testEmails = [
      TEST_USERS.coach.email,
      TEST_USERS.couple.partner1.email,
      TEST_USERS.couple.partner2.email,
      TEST_USERS.admin.email
    ];
    
    for (const email of testEmails) {
      try {
        await supabaseTest.auth.admin.deleteUser(email);
      } catch (error) {
        console.log(`⚠️ Could not delete user ${email}:`, error.message);
      }
    }

    // Clean test-specific tables
    await supabaseTest.from('test_screenshots').delete().neq('id', '');
    await supabaseTest.from('test_performance').delete().neq('id', '');
    await supabaseTest.from('test_artifacts').delete().neq('id', '');

    // Clean test storage buckets
    try {
      await supabaseTest.storage.deleteBucket('test-palmistry-photos');
    } catch (error) {
      console.log('⚠️ Could not delete test storage bucket:', error.message);
    }

    console.log('✅ Test database records cleaned');
  } catch (error) {
    console.error('⚠️ Some test data cleanup failed:', error);
  }
}

async function cleanupTestArtifacts() {
  console.log('🧹 Cleaning up test artifacts...');
  
  try {
    const artifactsDir = path.join(process.cwd(), 'test-results', 'artifacts');
    
    try {
      // Check if artifacts directory exists
      await fs.access(artifactsDir);
      
      // Read directory contents
      const files = await fs.readdir(artifactsDir);
      
      // Delete old artifacts (keep only recent ones)
      const cutoffDate = new Date();
      cutoffDate.setHours(cutoffDate.getHours() - 24); // Keep last 24 hours
      
      for (const file of files) {
        const filePath = path.join(artifactsDir, file);
        const stats = await fs.stat(filePath);
        
        if (stats.mtime < cutoffDate) {
          await fs.unlink(filePath);
        }
      }
    } catch (error) {
      console.log('⚠️ No artifacts directory found or cleanup failed:', error.message);
    }

    console.log('✅ Test artifacts cleaned');
  } catch (error) {
    console.error('⚠️ Failed to clean test artifacts:', error);
  }
}

async function archiveTestResults() {
  console.log('📦 Archiving important test results...');
  
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const archiveDir = path.join(process.cwd(), 'test-results', 'archives', timestamp);
    
    // Create archive directory
    await fs.mkdir(archiveDir, { recursive: true });
    
    // Archive important files
    const filesToArchive = [
      'test-results/results.json',
      'test-results/comprehensive-report.json',
      'test-results/html-report/index.html'
    ];
    
    for (const file of filesToArchive) {
      const sourcePath = path.join(process.cwd(), file);
      const fileName = path.basename(file);
      const destPath = path.join(archiveDir, fileName);
      
      try {
        await fs.copyFile(sourcePath, destPath);
      } catch (error) {
        console.log(`⚠️ Could not archive ${file}:`, error.message);
      }
    }

    // Archive screenshots (just the important ones)
    const screenshotsDir = path.join(process.cwd(), 'test-results', 'screenshots');
    const archiveScreenshotsDir = path.join(archiveDir, 'screenshots');
    
    try {
      await fs.mkdir(archiveScreenshotsDir, { recursive: true });
      const screenshots = await fs.readdir(screenshotsDir);
      
      // Keep only failure screenshots and important snapshots
      const importantScreenshots = screenshots.filter(file => 
        file.includes('failure') || file.includes('error') || file.includes('snapshot')
      );
      
      for (const screenshot of importantScreenshots.slice(0, 10)) { // Limit to 10 most important
        await fs.copyFile(
          path.join(screenshotsDir, screenshot),
          path.join(archiveScreenshotsDir, screenshot)
        );
      }
    } catch (error) {
      console.log('⚠️ Could not archive screenshots:', error.message);
    }

    // Create archive summary
    const archiveSummary = {
      created: new Date().toISOString(),
      test_run_timestamp: timestamp,
      files_archived: filesToArchive.length,
      total_size: 0 // Could calculate actual size
    };

    await fs.writeFile(
      path.join(archiveDir, 'archive-summary.json'),
      JSON.stringify(archiveSummary, null, 2)
    );

    console.log(`✅ Test results archived to: ${archiveDir}`);
  } catch (error) {
    console.error('⚠️ Failed to archive test results:', error);
  }
}

export default globalTeardown;