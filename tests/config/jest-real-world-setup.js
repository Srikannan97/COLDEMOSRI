/**
 * Jest Setup for Real-World Integration Tests
 * Configures environment for testing against real APIs and databases
 */

import { validateEnvironment } from './test-environments.ts';

// Global test setup
beforeAll(async () => {
  // Validate environment before running any tests
  const environment = process.env.TEST_ENV || 'integration';
  console.log(`🔧 Setting up real-world tests for ${environment} environment`);
  
  const isValid = await validateEnvironment(environment);
  if (!isValid) {
    throw new Error(`Environment ${environment} is not properly configured for testing`);
  }
  
  // Set longer timeouts for real API calls
  jest.setTimeout(60000);
  
  console.log('✅ Real-world test environment validated and ready');
});

// Global test cleanup
afterAll(async () => {
  console.log('🧹 Real-world test cleanup complete');
});

// Increase test timeout for integration tests
jest.setTimeout(60000);

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Environment-specific configurations
const environment = process.env.TEST_ENV || 'integration';

if (environment === 'production-readonly') {
  // Extra safety for production testing
  console.warn('⚠️  Running tests against PRODUCTION environment (read-only)');
  console.warn('⚠️  Ensure no write operations are attempted');
}

if (environment === 'staging') {
  console.log('🎭 Running tests against STAGING environment');
}

if (environment === 'integration') {
  console.log('🔗 Running tests against INTEGRATION environment');
}

// Export environment for test files
global.testEnvironment = environment;