/**
 * Hybrid Testing Orchestrator
 * Coordinates unit, integration, contract, and user journey tests
 */

import { TestEnvironment } from './test-environments';
import { RealIntegrationTestFramework } from './real-integration-test-framework';
import ContractTestingFramework from './contract-testing-framework';
import ErrorRecoveryTestingFramework from './error-recovery-testing-framework';
import UserJourneyValidationFramework from './user-journey-validation-framework';

// Test Suite Types
export type TestSuite = 'unit' | 'integration' | 'contract' | 'error-recovery' | 'user-journey' | 'all';

export interface TestExecutionOptions {
  environment: TestEnvironment;
  suites: TestSuite[];
  parallel: boolean;
  continueOnFailure: boolean;
  generateReport: boolean;
  saveResults: boolean;
  maxRetries: number;
}

export interface HybridTestResults {
  summary: {
    totalTests: number;
    passedTests: number;
    failedTests: number;
    skippedTests: number;
    successRate: number;
    totalDuration: number;
    environment: TestEnvironment;
    executedSuites: TestSuite[];
    timestamp: string;
  };
  suiteResults: {
    unit?: any;
    integration?: any;
    contract?: any;
    errorRecovery?: any;
    userJourney?: any;
  };
  recommendations: string[];
  criticalIssues: string[];
}

// Hybrid Testing Orchestrator
export class HybridTestingOrchestrator {
  private environment: TestEnvironment;
  private results: HybridTestResults;

  constructor(environment: TestEnvironment = 'integration') {
    this.environment = environment;
    this.results = this.initializeResults();
  }

  // Execute Test Suites
  async runTestSuites(options: Partial<TestExecutionOptions> = {}): Promise<HybridTestResults> {
    const config = this.mergeOptions(options);
    
    console.log(`🧪 Starting Hybrid Test Execution on ${config.environment} environment`);
    console.log(`📋 Test suites: ${config.suites.join(', ')}`);
    
    this.results = this.initializeResults();
    this.results.summary.environment = config.environment;
    this.results.summary.executedSuites = config.suites;

    const startTime = Date.now();

    try {
      if (config.parallel) {
        await this.runSuitesInParallel(config);
      } else {
        await this.runSuitesSequentially(config);
      }
    } catch (error) {
      console.error('❌ Test execution failed:', error);
      this.results.criticalIssues.push(`Test execution failed: ${error}`);\n    }\n\n    this.results.summary.totalDuration = Date.now() - startTime;\n    this.generateRecommendations();\n\n    if (config.generateReport) {\n      await this.generateDetailedReport();\n    }\n\n    if (config.saveResults) {\n      await this.saveResultsToDatabase();\n    }\n\n    this.printSummary();\n    return this.results;\n  }\n\n  // Run Suites in Parallel\n  private async runSuitesInParallel(config: TestExecutionOptions): Promise<void> {\n    const promises: Promise<any>[] = [];\n\n    for (const suite of config.suites) {\n      if (suite === 'all') continue; // 'all' is handled by expanding to other suites\n      \n      promises.push(\n        this.executeSuite(suite, config).catch(error => {\n          console.error(`❌ Suite ${suite} failed:`, error);\n          if (!config.continueOnFailure) {\n            throw error;\n          }\n          return null;\n        })\n      );\n    }\n\n    await Promise.allSettled(promises);\n  }\n\n  // Run Suites Sequentially\n  private async runSuitesSequentially(config: TestExecutionOptions): Promise<void> {\n    for (const suite of config.suites) {\n      if (suite === 'all') continue;\n      \n      try {\n        await this.executeSuite(suite, config);\n      } catch (error) {\n        console.error(`❌ Suite ${suite} failed:`, error);\n        if (!config.continueOnFailure) {\n          throw error;\n        }\n      }\n    }\n  }\n\n  // Execute Individual Suite\n  private async executeSuite(suite: TestSuite, config: TestExecutionOptions): Promise<any> {\n    console.log(`\\n🔬 Running ${suite} tests...`);\n    \n    try {\n      switch (suite) {\n        case 'unit':\n          return await this.runUnitTests(config);\n        \n        case 'integration':\n          return await this.runIntegrationTests(config);\n        \n        case 'contract':\n          return await this.runContractTests(config);\n        \n        case 'error-recovery':\n          return await this.runErrorRecoveryTests(config);\n        \n        case 'user-journey':\n          return await this.runUserJourneyTests(config);\n        \n        default:\n          throw new Error(`Unknown test suite: ${suite}`);\n      }\n    } catch (error) {\n      this.results.criticalIssues.push(`${suite} suite failed: ${error}`);\n      throw error;\n    }\n  }\n\n  // Unit Tests (using existing Jest configuration)\n  private async runUnitTests(config: TestExecutionOptions): Promise<any> {\n    const { execSync } = await import('child_process');\n    \n    try {\n      // Run Jest unit tests\n      const command = 'npm run test:unit -- --passWithNoTests --json --outputFile=test-results/unit-results.json';\n      \n      const output = execSync(command, { \n        cwd: process.cwd(),\n        encoding: 'utf8',\n        timeout: 300000, // 5 minutes\n      });\n\n      // Parse Jest output\n      const jestResults = JSON.parse(output);\n      \n      this.results.suiteResults.unit = {\n        numTotalTests: jestResults.numTotalTests || 0,\n        numPassedTests: jestResults.numPassedTests || 0,\n        numFailedTests: jestResults.numFailedTests || 0,\n        success: jestResults.success || false,\n        testResults: jestResults.testResults || [],\n      };\n\n      this.updateSummary('unit', this.results.suiteResults.unit);\n      \n      console.log(`✅ Unit tests: ${this.results.suiteResults.unit.numPassedTests}/${this.results.suiteResults.unit.numTotalTests} passed`);\n      \n      return this.results.suiteResults.unit;\n    } catch (error) {\n      console.error('Unit tests failed:', error);\n      this.results.suiteResults.unit = {\n        numTotalTests: 0,\n        numPassedTests: 0,\n        numFailedTests: 0,\n        success: false,\n        error: error instanceof Error ? error.message : String(error),\n      };\n      throw error;\n    }\n  }\n\n  // Integration Tests\n  private async runIntegrationTests(config: TestExecutionOptions): Promise<any> {\n    const framework = new RealIntegrationTestFramework(config.environment);\n    const results = await framework.runFullTestSuite();\n    \n    this.results.suiteResults.integration = framework.generateReport();\n    this.updateSummary('integration', this.results.suiteResults.integration);\n    \n    console.log(`✅ Integration tests: ${this.results.suiteResults.integration.summary.passed}/${this.results.suiteResults.integration.summary.total} passed`);\n    \n    return results;\n  }\n\n  // Contract Tests\n  private async runContractTests(config: TestExecutionOptions): Promise<any> {\n    const framework = new ContractTestingFramework(config.environment);\n    const results = await framework.runAllContractTests();\n    \n    this.results.suiteResults.contract = framework.generateReport();\n    this.updateSummary('contract', this.results.suiteResults.contract);\n    \n    console.log(`✅ Contract tests: ${this.results.suiteResults.contract.summary.passed}/${this.results.suiteResults.contract.summary.total} passed`);\n    \n    return results;\n  }\n\n  // Error Recovery Tests\n  private async runErrorRecoveryTests(config: TestExecutionOptions): Promise<any> {\n    const framework = new ErrorRecoveryTestingFramework(config.environment);\n    const results = await framework.runAllRecoveryTests();\n    \n    this.results.suiteResults.errorRecovery = framework.generateReport();\n    this.updateSummary('error-recovery', this.results.suiteResults.errorRecovery);\n    \n    console.log(`✅ Error recovery tests: ${this.results.suiteResults.errorRecovery.summary.passed}/${this.results.suiteResults.errorRecovery.summary.total} passed`);\n    \n    return results;\n  }\n\n  // User Journey Tests\n  private async runUserJourneyTests(config: TestExecutionOptions): Promise<any> {\n    const framework = new UserJourneyValidationFramework(config.environment);\n    const results = await framework.runAllJourneys();\n    \n    this.results.suiteResults.userJourney = framework.generateReport();\n    this.updateSummary('user-journey', this.results.suiteResults.userJourney);\n    \n    console.log(`✅ User journey tests: ${this.results.suiteResults.userJourney.summary.completed}/${this.results.suiteResults.userJourney.summary.total} completed`);\n    \n    return results;\n  }\n\n  // Update Summary\n  private updateSummary(suite: string, suiteResults: any): void {\n    let totalTests = 0;\n    let passedTests = 0;\n    let failedTests = 0;\n\n    switch (suite) {\n      case 'unit':\n        totalTests = suiteResults.numTotalTests || 0;\n        passedTests = suiteResults.numPassedTests || 0;\n        failedTests = suiteResults.numFailedTests || 0;\n        break;\n      \n      case 'integration':\n      case 'contract':\n      case 'error-recovery':\n        totalTests = suiteResults.summary?.total || 0;\n        passedTests = suiteResults.summary?.passed || 0;\n        failedTests = suiteResults.summary?.failed || 0;\n        break;\n      \n      case 'user-journey':\n        totalTests = suiteResults.summary?.total || 0;\n        passedTests = suiteResults.summary?.completed || 0;\n        failedTests = totalTests - passedTests;\n        break;\n    }\n\n    this.results.summary.totalTests += totalTests;\n    this.results.summary.passedTests += passedTests;\n    this.results.summary.failedTests += failedTests;\n    \n    this.results.summary.successRate = this.results.summary.totalTests > 0 \n      ? (this.results.summary.passedTests / this.results.summary.totalTests) * 100 \n      : 0;\n  }\n\n  // Generate Recommendations\n  private generateRecommendations(): void {\n    const recommendations: string[] = [];\n    const successRate = this.results.summary.successRate;\n\n    // Overall success rate recommendations\n    if (successRate < 70) {\n      recommendations.push('🚨 CRITICAL: Success rate below 70%. Review failed tests immediately.');\n    } else if (successRate < 85) {\n      recommendations.push('⚠️ WARNING: Success rate below 85%. Consider improving test reliability.');\n    } else if (successRate >= 95) {\n      recommendations.push('🎉 EXCELLENT: Success rate above 95%. Great job on test quality!');\n    }\n\n    // Suite-specific recommendations\n    if (this.results.suiteResults.integration?.summary?.failed > 0) {\n      recommendations.push('🔧 Integration tests failing - check API connections and database state.');\n    }\n\n    if (this.results.suiteResults.contract?.summary?.criticalViolations > 0) {\n      recommendations.push('📋 Contract violations detected - API/Database schema may have breaking changes.');\n    }\n\n    if (this.results.suiteResults.errorRecovery?.summary?.passed < this.results.suiteResults.errorRecovery?.summary?.total / 2) {\n      recommendations.push('🛡️ Error recovery tests failing - application may not handle failures gracefully.');\n    }\n\n    if (this.results.suiteResults.userJourney?.summary?.completed < this.results.suiteResults.userJourney?.summary?.total) {\n      recommendations.push('👤 User journey tests incomplete - critical user flows may be broken.');\n    }\n\n    // Environment-specific recommendations\n    if (this.environment === 'production-readonly' && this.results.summary.failedTests > 0) {\n      recommendations.push('🏭 Production issues detected - immediate attention required.');\n    }\n\n    if (this.environment === 'integration' && successRate < 80) {\n      recommendations.push('🔗 Integration environment unstable - consider infrastructure review.');\n    }\n\n    this.results.recommendations = recommendations;\n  }\n\n  // Generate Detailed Report\n  private async generateDetailedReport(): Promise<void> {\n    const reportPath = `test-results/hybrid-test-report-${Date.now()}.json`;\n    \n    try {\n      const fs = await import('fs/promises');\n      await fs.mkdir('test-results', { recursive: true });\n      await fs.writeFile(reportPath, JSON.stringify(this.results, null, 2));\n      \n      console.log(`📄 Detailed report saved: ${reportPath}`);\n    } catch (error) {\n      console.warn('Failed to save detailed report:', error);\n    }\n  }\n\n  // Save Results to Database\n  private async saveResultsToDatabase(): Promise<void> {\n    if (this.environment === 'production-readonly' || this.environment === 'unit') {\n      return; // Don't save to production or unit test environments\n    }\n\n    try {\n      const { createEnvironmentClient } = await import('./test-environments');\n      const client = createEnvironmentClient(this.environment);\n      \n      await client.from('hybrid_test_results').insert({\n        environment: this.environment,\n        summary: this.results.summary,\n        suite_results: this.results.suiteResults,\n        recommendations: this.results.recommendations,\n        critical_issues: this.results.criticalIssues,\n        created_at: new Date().toISOString(),\n      });\n      \n      console.log('💾 Results saved to database');\n    } catch (error) {\n      console.warn('Failed to save results to database:', error);\n    }\n  }\n\n  // Print Summary\n  private printSummary(): void {\n    const { summary } = this.results;\n    \n    console.log('\\n📊 HYBRID TEST EXECUTION SUMMARY');\n    console.log('=' .repeat(50));\n    console.log(`Environment: ${summary.environment}`);\n    console.log(`Total Tests: ${summary.totalTests}`);\n    console.log(`✅ Passed: ${summary.passedTests}`);\n    console.log(`❌ Failed: ${summary.failedTests}`);\n    console.log(`⏭️  Skipped: ${summary.skippedTests}`);\n    console.log(`📈 Success Rate: ${summary.successRate.toFixed(1)}%`);\n    console.log(`⏱️  Duration: ${(summary.totalDuration / 1000).toFixed(1)}s`);\n    console.log(`🕐 Timestamp: ${summary.timestamp}`);\n    \n    if (this.results.criticalIssues.length > 0) {\n      console.log('\\n🚨 CRITICAL ISSUES:');\n      this.results.criticalIssues.forEach(issue => console.log(`  • ${issue}`));\n    }\n    \n    if (this.results.recommendations.length > 0) {\n      console.log('\\n💡 RECOMMENDATIONS:');\n      this.results.recommendations.forEach(rec => console.log(`  • ${rec}`));\n    }\n    \n    console.log('=' .repeat(50));\n  }\n\n  // Helper Methods\n  private initializeResults(): HybridTestResults {\n    return {\n      summary: {\n        totalTests: 0,\n        passedTests: 0,\n        failedTests: 0,\n        skippedTests: 0,\n        successRate: 0,\n        totalDuration: 0,\n        environment: this.environment,\n        executedSuites: [],\n        timestamp: new Date().toISOString(),\n      },\n      suiteResults: {},\n      recommendations: [],\n      criticalIssues: [],\n    };\n  }\n\n  private mergeOptions(options: Partial<TestExecutionOptions>): TestExecutionOptions {\n    const defaults: TestExecutionOptions = {\n      environment: this.environment,\n      suites: ['all'],\n      parallel: false,\n      continueOnFailure: true,\n      generateReport: true,\n      saveResults: true,\n      maxRetries: 1,\n    };\n\n    const merged = { ...defaults, ...options };\n    \n    // Expand 'all' to specific suites\n    if (merged.suites.includes('all')) {\n      merged.suites = ['unit', 'integration', 'contract', 'error-recovery', 'user-journey'];\n    }\n\n    return merged;\n  }\n}\n\n// CLI Integration\nexport async function runHybridTests(\n  environment: TestEnvironment = 'integration',\n  suites: TestSuite[] = ['all'],\n  options: Partial<TestExecutionOptions> = {}\n): Promise<HybridTestResults> {\n  const orchestrator = new HybridTestingOrchestrator(environment);\n  \n  return orchestrator.runTestSuites({\n    ...options,\n    environment,\n    suites,\n  });\n}\n\n// Export for standalone usage\nexport default HybridTestingOrchestrator;"
      },
      {
        "old_string": "",
        "new_string": ""
      }
    ]
  }
]