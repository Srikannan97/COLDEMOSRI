/**
 * Real-World Integration Tests
 * Tests that replace mocks with actual API calls and database operations
 */

import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { RealIntegrationTestFramework } from './config/real-integration-test-framework';
import ContractTestingFramework from './config/contract-testing-framework';
import ErrorRecoveryTestingFramework from './config/error-recovery-testing-framework';
import { validateEnvironment, getCurrentTestEnvironment } from './config/test-environments';

describe('Real-World Integration Tests', () => {
  let integrationFramework: RealIntegrationTestFramework;
  let contractFramework: ContractTestingFramework;
  let errorRecoveryFramework: ErrorRecoveryTestingFramework;
  let environment = getCurrentTestEnvironment();

  beforeAll(async () => {
    // Validate environment before starting tests
    const isValid = await validateEnvironment(environment);
    if (!isValid) {
      throw new Error(`Environment ${environment} is not properly configured`);
    }

    integrationFramework = new RealIntegrationTestFramework(environment);
    contractFramework = new ContractTestingFramework(environment);
    errorRecoveryFramework = new ErrorRecoveryTestingFramework(environment);

    console.log(`🧪 Initialized real-world integration tests for ${environment} environment`);
  }, 30000);

  describe('Real API Integration Tests', () => {
    it('should successfully connect to and query the database', async () => {
      const result = await integrationFramework.testRealDatabaseOperations();
      
      expect(result.passed).toBe(true);
      expect(result.details).toBeDefined();
      
      if (environment === 'integration') {
        // For writable environments, expect full CRUD operations
        expect(result.details.created).toBe(true);
        expect(result.details.read).toBe(true);
        expect(result.details.updated).toBe(true);
        expect(result.details.deleted).toBe(true);
      } else {
        // For read-only environments, expect read operations only
        expect(result.details.operation).toBe('read-only');
        expect(result.details.tableAccessible).toBe(true);
      }
    }, 45000);

    it('should handle real authentication flows', async () => {
      if (environment === 'production-readonly') {
        // Skip authentication tests in production
        return;
      }

      const result = await integrationFramework.testRealAuthentication();
      
      expect(result.passed).toBe(true);
      expect(result.details.userId).toBeDefined();
      expect(result.details.profileCreated).toBe(true);
      expect(result.details.email).toMatch(/@heartconnect\.test$/);
    }, 30000);

    it('should validate real storage operations', async () => {
      const result = await integrationFramework.testRealStorageOperations();
      
      expect(result.passed).toBe(true);
      expect(result.details).toBeDefined();
      
      if (environment === 'integration') {
        expect(result.details.uploaded).toBe(true);
        expect(result.details.downloaded).toBe(true);
        expect(result.details.publicUrl).toContain('supabase');
      } else {
        expect(result.details.bucketAccessible).toBe(true);
      }
    }, 20000);

    it('should test real-time WebSocket connections', async () => {
      const result = await integrationFramework.testRealTimeConnections();
      
      expect(result.passed).toBe(true);
      expect(result.details.connected).toBe(true);
      expect(result.details.messageReceived).toBe(true);
    }, 15000);

    it('should validate environment configuration', async () => {
      const result = await integrationFramework.validateConfiguration();
      
      expect(result.passed).toBe(true);
      expect(result.details.environmentVariables).toBeDefined();
      expect(result.details.databaseConnection).toBe(true);
      expect(result.details.authConfigured).toBe(true);
      expect(result.details.environment).toBe(environment);
    }, 10000);
  });

  describe('Database Schema Validation', () => {
    it('should validate user_profiles table schema', async () => {
      const expectedColumns = [
        'id', 'first_name', 'last_name', 'email', 'created_at',
        'profile_completeness', 'relationship_readiness'
      ];
      
      const result = await integrationFramework.validateTableSchema('user_profiles', expectedColumns);
      
      expect(result.tableExists).toBe(true);
      expect(result.missingColumns).toHaveLength(0);
      expect(result.constraintsValid).toBe(true);
    }, 15000);

    it('should validate couples table schema', async () => {
      const expectedColumns = [
        'id', 'pair_code', 'partner1_id', 'partner2_id', 'status', 'created_at'
      ];
      
      const result = await integrationFramework.validateTableSchema('couples', expectedColumns);
      
      expect(result.tableExists).toBe(true);
      expect(result.missingColumns).toHaveLength(0);
    }, 15000);

    it('should validate assessment_submissions table schema', async () => {
      const expectedColumns = [
        'id', 'couple_id', 'user_id', 'responses', 'status', 'created_at'
      ];
      
      const result = await integrationFramework.validateTableSchema('assessment_submissions', expectedColumns);
      
      expect(result.tableExists).toBe(true);
      expect(result.missingColumns).toHaveLength(0);
    }, 15000);
  });

  describe('Contract Testing', () => {
    it('should validate API contracts match implementations', async () => {
      const results = await contractFramework.runAllContractTests();
      
      expect(results).toBeInstanceOf(Array);
      expect(results.length).toBeGreaterThan(0);
      
      // Check for critical contract violations
      const criticalFailures = results.filter(r => 
        !r.passed && r.violations.some(v => v.severity === 'critical')
      );
      
      expect(criticalFailures).toHaveLength(0);
    }, 60000);

    it('should validate database contracts', async () => {
      const report = contractFramework.generateReport();
      
      expect(report.summary.total).toBeGreaterThan(0);
      expect(report.summary.criticalViolations).toBe(0);
      
      // Ensure at least 80% of contracts pass
      const successRate = (report.summary.passed / report.summary.total) * 100;
      expect(successRate).toBeGreaterThanOrEqual(80);
    }, 30000);
  });

  describe('Error Recovery Testing', () => {
    it('should handle and recover from database connection errors', async () => {
      const results = await errorRecoveryFramework.runAllRecoveryTests();
      
      expect(results).toBeInstanceOf(Array);
      expect(results.length).toBeGreaterThan(0);
      
      // At least 70% of error scenarios should have successful recovery
      const successfulRecoveries = results.filter(r => r.overallSuccess);
      const successRate = (successfulRecoveries.length / results.length) * 100;
      
      expect(successRate).toBeGreaterThanOrEqual(70);
    }, 120000);

    it('should test authentication error recovery', async () => {
      const scenarios = errorRecoveryFramework.getErrorScenarios();
      const authScenarios = scenarios.filter(s => s.category === 'auth');
      
      expect(authScenarios.length).toBeGreaterThan(0);
      
      for (const scenario of authScenarios) {
        const result = await errorRecoveryFramework.testErrorRecovery(scenario);
        
        // Authentication recovery should work in integration environment
        if (environment === 'integration') {
          expect(result.phases.trigger.success).toBe(true);
          expect(result.phases.recovery.success).toBe(true);
        }
      }
    }, 60000);

    it('should test storage error recovery', async () => {
      const scenarios = errorRecoveryFramework.getErrorScenarios();
      const storageScenarios = scenarios.filter(s => s.category === 'storage');
      
      expect(storageScenarios.length).toBeGreaterThan(0);
      
      for (const scenario of storageScenarios) {
        const result = await errorRecoveryFramework.testErrorRecovery(scenario);
        
        // Storage error scenarios should trigger expected errors
        expect(result.phases.trigger.success).toBe(true);
        
        // Recovery should work
        expect(result.phases.recovery.success).toBe(true);
      }
    }, 45000);
  });

  describe('Performance Under Real Load', () => {
    it('should measure real database query performance', async () => {
      const startTime = Date.now();
      
      const result = await integrationFramework.testRealDatabaseOperations();
      
      const duration = Date.now() - startTime;
      
      expect(result.passed).toBe(true);
      expect(duration).toBeLessThan(10000); // Should complete within 10 seconds
    }, 15000);

    it('should measure real storage operation performance', async () => {
      const startTime = Date.now();
      
      const result = await integrationFramework.testRealStorageOperations();
      
      const duration = Date.now() - startTime;
      
      expect(result.passed).toBe(true);
      expect(duration).toBeLessThan(15000); // Should complete within 15 seconds
    }, 20000);
  });

  describe('Data Persistence Validation', () => {
    it('should verify data persists correctly across operations', async () => {
      if (environment !== 'integration') return; // Only test in writable environment

      // This test creates, modifies, and verifies data persistence
      const testData = {
        email: `persistence-test-${Date.now()}@example.com`,
        first_name: 'Persistence',
        last_name: 'Test',
      };

      // Create record
      const { client } = integrationFramework as any;
      const { data: createData, error: createError } = await client
        .from('user_profiles')
        .insert(testData)
        .select()
        .single();

      expect(createError).toBeNull();
      expect(createData).toBeDefined();
      expect(createData.email).toBe(testData.email);

      // Verify persistence by reading in separate operation
      const { data: readData, error: readError } = await client
        .from('user_profiles')
        .select('*')
        .eq('id', createData.id)
        .single();

      expect(readError).toBeNull();
      expect(readData).toBeDefined();
      expect(readData.email).toBe(testData.email);
      expect(readData.first_name).toBe(testData.first_name);

      // Update and verify persistence
      const updatedName = 'Updated';
      const { data: updateData, error: updateError } = await client
        .from('user_profiles')
        .update({ first_name: updatedName })
        .eq('id', createData.id)
        .select()
        .single();

      expect(updateError).toBeNull();
      expect(updateData.first_name).toBe(updatedName);

      // Final verification
      const { data: finalData, error: finalError } = await client
        .from('user_profiles')
        .select('*')
        .eq('id', createData.id)
        .single();

      expect(finalError).toBeNull();
      expect(finalData.first_name).toBe(updatedName);

      // Cleanup
      await client
        .from('user_profiles')
        .delete()
        .eq('id', createData.id);
    }, 30000);
  });

  afterAll(async () => {
    // Generate comprehensive report
    const integrationReport = integrationFramework.generateReport();
    const contractReport = contractFramework.generateReport();
    const errorReport = errorRecoveryFramework.generateReport();

    console.log('\\n📊 REAL-WORLD INTEGRATION TEST SUMMARY');
    console.log('=' .repeat(60));
    console.log(`Environment: ${environment}`);
    console.log(`Integration Tests: ${integrationReport.summary.passed}/${integrationReport.summary.total} passed`);
    console.log(`Contract Tests: ${contractReport.summary.passed}/${contractReport.summary.total} passed`);
    console.log(`Error Recovery Tests: ${errorReport.summary.passed}/${errorReport.summary.total} passed`);
    console.log('=' .repeat(60));

    // Save results for analysis
    await integrationFramework.saveResults();
  }, 10000);
});

// Export for standalone usage
export {
  RealIntegrationTestFramework,
  ContractTestingFramework,
  ErrorRecoveryTestingFramework,
};