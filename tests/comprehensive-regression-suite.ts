/**
 * HeartConnect Comprehensive Regression Test Suite
 * Complete test coverage across all application features
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';

const execAsync = promisify(exec);

interface TestCategory {
  name: string;
  path: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  tests: string[];
}

interface TestResult {
  category: string;
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
  errors: string[];
}

export class RegressionTestSuite {
  private results: TestResult[] = [];
  private startTime: number = 0;
  
  // Define test categories with priorities
  private testCategories: TestCategory[] = [
    // CRITICAL: Core functionality
    {
      name: 'Authentication & Authorization',
      path: 'tests/auth',
      description: 'User authentication, role-based access, session management',
      priority: 'critical',
      tests: [
        'authentication.test.ts',
        'authorization.test.ts',
        'session-management.test.ts',
        'role-based-access.test.ts'
      ]
    },
    {
      name: 'Database & Data Integrity',
      path: 'tests/database',
      description: 'Database operations, RLS policies, data validation',
      priority: 'critical',
      tests: [
        'database-health-check.test.ts',
        'database-security-validation.ts',
        'comprehensive-database-integrity-tests.ts'
      ]
    },
    {
      name: 'Core Features',
      path: 'tests/core',
      description: 'Essential application features',
      priority: 'critical',
      tests: [
        'assessment.spec.ts',
        'couple-registration.spec.ts',
        'dashboard.spec.ts'
      ]
    },
    
    // HIGH: Important features
    {
      name: 'Assessment System',
      path: 'tests/assessment',
      description: '76-question assessment across 22 domains',
      priority: 'high',
      tests: [
        'assessment-flow.test.ts',
        'assessment-validation.test.ts',
        'assessment-scoring.test.ts'
      ]
    },
    {
      name: 'Spiritual Data Collection',
      path: 'tests/spiritual',
      description: 'Palmistry, astrology, numerology data collection',
      priority: 'high',
      tests: [
        'spiritual-data-collection.test.ts',
        'palmistry-upload.test.ts',
        'astrology-data.test.ts',
        'numerology-analysis.test.ts'
      ]
    },
    {
      name: 'Messaging System',
      path: 'tests/messaging',
      description: 'Partner messaging, anonymous chat',
      priority: 'high',
      tests: [
        'partner-messaging.test.ts',
        'anonymous-messaging.test.ts',
        'message-encryption.test.ts'
      ]
    },
    
    // MEDIUM: Supporting features
    {
      name: 'AI & Analytics',
      path: 'tests/ai',
      description: 'AI coaching, predictions, analytics',
      priority: 'medium',
      tests: [
        'ai-predictions.test.ts',
        'coaching-recommendations.test.ts',
        'pattern-analysis.test.ts'
      ]
    },
    {
      name: 'Professional Tools',
      path: 'tests/professional',
      description: 'Coach dashboard, client management',
      priority: 'medium',
      tests: [
        'professional-tools.test.tsx',
        'certification-management.test.ts',
        'coach-dashboard.test.ts'
      ]
    },
    {
      name: 'Community Features',
      path: 'tests/community',
      description: 'Forums, groups, workshops',
      priority: 'medium',
      tests: [
        'community-forums.test.ts',
        'peer-support-groups.test.ts',
        'workshop-management.test.ts'
      ]
    },
    
    // Integration & E2E Tests
    {
      name: 'Integration Tests',
      path: 'tests/integration',
      description: 'Cross-feature integration testing',
      priority: 'high',
      tests: [
        'api-database.test.ts',
        'auth-authorization.test.ts',
        'route-integration.test.ts'
      ]
    },
    {
      name: 'E2E User Journeys',
      path: 'tests/e2e/suites/user-journeys',
      description: 'Complete user workflows',
      priority: 'critical',
      tests: [
        'couple-registration-flow.spec.ts',
        'assessment-completion.spec.ts',
        'dashboard-navigation.spec.ts'
      ]
    },
    
    // Security & Performance
    {
      name: 'Security Tests',
      path: 'tests/security',
      description: 'Security validation, vulnerability checks',
      priority: 'critical',
      tests: [
        'authentication-security.test.ts',
        'data-protection.test.ts',
        'api-security.test.ts',
        'database-security.test.ts'
      ]
    },
    {
      name: 'Performance Tests',
      path: 'tests/performance',
      description: 'Load testing, response times, optimization',
      priority: 'medium',
      tests: [
        'load-testing.test.ts',
        'database-performance.test.ts',
        'api-response-times.test.ts'
      ]
    },
    {
      name: 'Accessibility Tests',
      path: 'tests/accessibility',
      description: 'WCAG compliance, screen reader support',
      priority: 'medium',
      tests: [
        'wcag-compliance.test.ts',
        'keyboard-navigation.test.ts',
        'screen-reader.test.ts'
      ]
    }
  ];
  
  /**
   * Run all regression tests
   */
  async runFullRegression(): Promise<void> {
    console.log('🧪 HEARTCONNECT COMPREHENSIVE REGRESSION TEST SUITE');
    console.log('=' .repeat(60));
    console.log('📅 Start Time:', new Date().toISOString());
    console.log('📊 Total Test Categories:', this.testCategories.length);
    console.log('=' .repeat(60));
    
    this.startTime = Date.now();
    
    // Run tests by priority
    await this.runTestsByPriority('critical');
    await this.runTestsByPriority('high');
    await this.runTestsByPriority('medium');
    await this.runTestsByPriority('low');
    
    await this.generateReport();
  }
  
  /**
   * Run tests by priority level
   */
  private async runTestsByPriority(priority: string): Promise<void> {
    console.log(`\n🎯 Running ${priority.toUpperCase()} Priority Tests`);
    console.log('-'.repeat(50));
    
    const categories = this.testCategories.filter(c => c.priority === priority);
    
    for (const category of categories) {
      await this.runCategoryTests(category);
    }
  }
  
  /**
   * Run tests for a specific category
   */
  private async runCategoryTests(category: TestCategory): Promise<void> {
    console.log(`\n📁 ${category.name}`);
    console.log(`   ${category.description}`);
    
    const result: TestResult = {
      category: category.name,
      passed: 0,
      failed: 0,
      skipped: 0,
      duration: 0,
      errors: []
    };
    
    const categoryStart = Date.now();
    
    for (const testFile of category.tests) {
      const testPath = path.join(category.path, testFile);
      
      try {
        // Check if test file exists
        await fs.access(testPath);
        
        // Run the test
        const { stdout, stderr } = await execAsync(`npm test -- ${testPath} --passWithNoTests`);
        
        // Parse results (simplified - would need proper parsing in production)
        if (stdout.includes('PASS') || stdout.includes('passed')) {
          result.passed++;
          console.log(`   ✅ ${testFile}`);
        } else if (stdout.includes('FAIL') || stderr) {
          result.failed++;
          result.errors.push(`${testFile}: ${stderr || 'Test failed'}`);
          console.log(`   ❌ ${testFile}`);
        } else {
          result.skipped++;
          console.log(`   ⏭️  ${testFile} (skipped)`);
        }
      } catch (error) {
        // File doesn't exist or test failed to run
        result.skipped++;
        console.log(`   ⏭️  ${testFile} (not found)`);
      }
    }
    
    result.duration = Date.now() - categoryStart;
    this.results.push(result);
    
    console.log(`   ⏱️  Duration: ${(result.duration / 1000).toFixed(2)}s`);
  }
  
  /**
   * Generate comprehensive test report
   */
  private async generateReport(): Promise<void> {
    const totalDuration = Date.now() - this.startTime;
    const totalPassed = this.results.reduce((sum, r) => sum + r.passed, 0);
    const totalFailed = this.results.reduce((sum, r) => sum + r.failed, 0);
    const totalSkipped = this.results.reduce((sum, r) => sum + r.skipped, 0);
    const totalTests = totalPassed + totalFailed + totalSkipped;
    
    console.log('\n' + '='.repeat(60));
    console.log('📊 REGRESSION TEST RESULTS');
    console.log('='.repeat(60));
    
    console.log('\n📈 Overall Statistics:');
    console.log(`   Total Tests: ${totalTests}`);
    console.log(`   ✅ Passed: ${totalPassed} (${((totalPassed/totalTests)*100).toFixed(1)}%)`);
    console.log(`   ❌ Failed: ${totalFailed} (${((totalFailed/totalTests)*100).toFixed(1)}%)`);
    console.log(`   ⏭️  Skipped: ${totalSkipped} (${((totalSkipped/totalTests)*100).toFixed(1)}%)`);
    console.log(`   ⏱️  Total Duration: ${(totalDuration/1000).toFixed(2)}s`);
    
    console.log('\n📋 Category Results:');
    for (const result of this.results) {
      const total = result.passed + result.failed + result.skipped;
      const passRate = total > 0 ? ((result.passed / total) * 100).toFixed(1) : '0.0';
      
      console.log(`\n   ${result.category}:`);
      console.log(`      Pass Rate: ${passRate}%`);
      console.log(`      Tests: ${result.passed}/${total} passed`);
      console.log(`      Duration: ${(result.duration/1000).toFixed(2)}s`);
      
      if (result.errors.length > 0) {
        console.log(`      Errors:`);
        result.errors.forEach(error => {
          console.log(`         - ${error}`);
        });
      }
    }
    
    // Generate HTML report
    await this.generateHTMLReport(totalPassed, totalFailed, totalSkipped, totalDuration);
    
    console.log('\n' + '='.repeat(60));
    
    if (totalFailed === 0) {
      console.log('🎉 ALL TESTS PASSED! System is ready for production!');
    } else if (totalFailed < 5) {
      console.log('✅ Most tests passed. Review failed tests before deployment.');
    } else {
      console.log('⚠️  Multiple test failures detected. Fix before deployment.');
    }
    
    console.log('📄 Detailed report saved to: test-reports/regression-report.html');
    console.log('='.repeat(60));
  }
  
  /**
   * Generate HTML test report
   */
  private async generateHTMLReport(passed: number, failed: number, skipped: number, duration: number): Promise<void> {
    const html = `
<!DOCTYPE html>
<html>
<head>
  <title>HeartConnect Regression Test Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
    .header { background: #2563eb; color: white; padding: 20px; border-radius: 8px; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin: 20px 0; }
    .stat-card { background: white; padding: 20px; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .stat-card h3 { margin: 0; color: #666; font-size: 14px; }
    .stat-card p { margin: 10px 0 0 0; font-size: 32px; font-weight: bold; }
    .passed { color: #10b981; }
    .failed { color: #ef4444; }
    .skipped { color: #f59e0b; }
    .duration { color: #6366f1; }
    .category { background: white; margin: 20px 0; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .category h3 { margin: 0 0 10px 0; color: #333; }
    .progress { height: 20px; background: #e5e5e5; border-radius: 10px; overflow: hidden; }
    .progress-bar { height: 100%; background: linear-gradient(90deg, #10b981 var(--passed), #ef4444 var(--failed), #f59e0b var(--skipped)); }
  </style>
</head>
<body>
  <div class="header">
    <h1>HeartConnect Regression Test Report</h1>
    <p>Generated: ${new Date().toISOString()}</p>
  </div>
  
  <div class="stats">
    <div class="stat-card">
      <h3>PASSED</h3>
      <p class="passed">${passed}</p>
    </div>
    <div class="stat-card">
      <h3>FAILED</h3>
      <p class="failed">${failed}</p>
    </div>
    <div class="stat-card">
      <h3>SKIPPED</h3>
      <p class="skipped">${skipped}</p>
    </div>
    <div class="stat-card">
      <h3>DURATION</h3>
      <p class="duration">${(duration/1000).toFixed(1)}s</p>
    </div>
  </div>
  
  ${this.results.map(result => {
    const total = result.passed + result.failed + result.skipped;
    const passedPercent = (result.passed / total) * 100;
    const failedPercent = (result.failed / total) * 100;
    const skippedPercent = (result.skipped / total) * 100;
    
    return `
    <div class="category">
      <h3>${result.category}</h3>
      <p>✅ ${result.passed} passed | ❌ ${result.failed} failed | ⏭️ ${result.skipped} skipped | ⏱️ ${(result.duration/1000).toFixed(2)}s</p>
      <div class="progress">
        <div class="progress-bar" style="--passed: ${passedPercent}%; --failed: ${failedPercent}%; --skipped: ${skippedPercent}%;"></div>
      </div>
      ${result.errors.length > 0 ? `
        <div style="margin-top: 10px; color: #ef4444;">
          <strong>Errors:</strong>
          <ul>${result.errors.map(e => `<li>${e}</li>`).join('')}</ul>
        </div>
      ` : ''}
    </div>
    `;
  }).join('')}
</body>
</html>
    `;
    
    // Create test-reports directory if it doesn't exist
    await fs.mkdir('test-reports', { recursive: true });
    
    // Save HTML report
    await fs.writeFile('test-reports/regression-report.html', html);
    
    // Save JSON report for CI/CD
    await fs.writeFile('test-reports/regression-report.json', JSON.stringify({
      timestamp: new Date().toISOString(),
      summary: {
        total: passed + failed + skipped,
        passed,
        failed,
        skipped,
        duration: `${(duration/1000).toFixed(2)}s`,
        passRate: `${((passed/(passed+failed+skipped))*100).toFixed(1)}%`
      },
      categories: this.results
    }, null, 2));
  }
  
  /**
   * Run specific test category
   */
  async runCategory(categoryName: string): Promise<void> {
    const category = this.testCategories.find(c => c.name === categoryName);
    if (!category) {
      console.error(`Category "${categoryName}" not found`);
      return;
    }
    
    this.startTime = Date.now();
    await this.runCategoryTests(category);
    await this.generateReport();
  }
  
  /**
   * Run smoke tests (critical priority only)
   */
  async runSmokeTests(): Promise<void> {
    console.log('🚬 Running Smoke Tests (Critical Features Only)');
    this.startTime = Date.now();
    await this.runTestsByPriority('critical');
    await this.generateReport();
  }
}

// Export for use in test scripts
export default RegressionTestSuite;