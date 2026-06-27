/**
 * Live Integration Test Setup
 * 
 * Global setup for live integration tests - runs once before all tests
 */

import { LIVE_TEST_CONFIG, validateLiveConfig } from './live-integration.config';
import { liveTestDiagnostics } from '../utils/live-test-diagnostics';
import { createClient } from '@supabase/supabase-js';

// Global setup function
beforeAll(async () => {
  console.log('🚀 Setting up Live Integration Test Environment');
  console.log('═══════════════════════════════════════════════');

  // 1. Validate configuration
  console.log('🔧 Validating test configuration...');
  const configValidation = validateLiveConfig();
  
  if (!configValidation.valid) {
    console.error('❌ Configuration validation failed:');
    configValidation.errors.forEach(error => {
      console.error(`   • ${error}`);
    });
    throw new Error('Invalid live test configuration');
  }
  console.log('✅ Configuration validated');

  // 2. Test connectivity to Supabase
  console.log('🌐 Testing Supabase connectivity...');
  
  try {
    const supabase = createClient(
      LIVE_TEST_CONFIG.supabase.url,
      LIVE_TEST_CONFIG.supabase.anonKey
    );

    const { data, error } = await supabase
      .from('user_profiles')
      .select('id')
      .limit(1);

    if (error && error.code !== 'PGRST301') { // PGRST301 is RLS restriction, which is expected
      throw new Error(`Database connectivity test failed: ${error.message}`);
    }
    
    console.log('✅ Supabase connectivity confirmed');
  } catch (error: any) {
    console.error(`❌ Connectivity test failed: ${error.message}`);
    throw error;
  }

  // 3. Check service availability
  console.log('🔍 Checking service availability...');
  
  const services = [
    { name: 'REST API', endpoint: '/rest/v1/' },
    { name: 'Auth API', endpoint: '/auth/v1/' },
    { name: 'Storage API', endpoint: '/storage/v1/' }
  ];

  for (const service of services) {
    try {
      const response = await fetch(`${LIVE_TEST_CONFIG.supabase.url}${service.endpoint}`, {
        headers: {
          'apikey': LIVE_TEST_CONFIG.supabase.anonKey
        }
      });

      if (response.ok || response.status === 404 || response.status === 400) {
        console.log(`✅ ${service.name} is available`);
      } else {
        console.warn(`⚠️ ${service.name} returned status ${response.status}`);
      }
    } catch (error: any) {
      console.warn(`⚠️ Could not check ${service.name}: ${error.message}`);
    }
  }

  // 4. Initial cleanup if configured
  if (LIVE_TEST_CONFIG.data.cleanupOnStart) {
    console.log('🧹 Performing initial test data cleanup...');
    
    try {
      const cleanupResult = await liveTestDiagnostics.performCleanup();
      
      if (cleanupResult.success) {
        console.log(`✅ Initial cleanup completed in ${cleanupResult.duration}ms`);
      } else {
        console.warn('⚠️ Initial cleanup had issues but continuing...');
      }
    } catch (error: any) {
      console.warn(`⚠️ Initial cleanup failed: ${error.message}`);
      // Don't fail setup if cleanup fails - tests might still work
    }
  }

  // 5. Initialize diagnostics
  console.log('📊 Initializing test diagnostics...');
  liveTestDiagnostics.reset();
  console.log('✅ Diagnostics initialized');

  // 6. Environment info
  console.log('📋 Environment Information:');
  console.log(`   Environment: ${LIVE_TEST_CONFIG.environment.name}`);
  console.log(`   Supabase URL: ${LIVE_TEST_CONFIG.supabase.url}`);
  console.log(`   Node.js: ${process.version}`);
  console.log(`   Platform: ${process.platform}`);
  console.log(`   Memory Limit: ${LIVE_TEST_CONFIG.performance.memoryLimitMB}MB`);
  console.log(`   Test Features: ${Object.entries(LIVE_TEST_CONFIG.features)
    .filter(([, enabled]) => enabled)
    .map(([feature]) => feature)
    .join(', ')}`);

  console.log('═══════════════════════════════════════════════');
  console.log('🎯 Live Integration Test Environment Ready');
}, LIVE_TEST_CONFIG.timeouts.long);

// Setup for individual tests
beforeEach(() => {
  // Get current test name from Jest
  const testName = expect.getState().currentTestName;
  
  if (testName) {
    liveTestDiagnostics.startTest(testName);
  }
});

// Teardown for individual tests
afterEach(async () => {
  const testName = expect.getState().currentTestName;
  
  if (testName) {
    const testState = expect.getState();
    
    if (testState.isExpectingAssertions || testState.expectedAssertionsNumber !== null) {
      // Test passed
      liveTestDiagnostics.endTest(testName);
    } else {
      // Check if test failed (this is a heuristic)
      const error = testState.suppressedErrors?.[0] || new Error('Test may have failed');
      liveTestDiagnostics.failTest(testName, error);
    }
  }

  // Memory monitoring
  if (process.memoryUsage && LIVE_TEST_CONFIG.performance.memoryLimitMB > 0) {
    const memoryUsage = process.memoryUsage();
    const memoryUsedMB = memoryUsage.heapUsed / 1024 / 1024;
    
    if (memoryUsedMB > LIVE_TEST_CONFIG.performance.memoryLimitMB) {
      console.warn(`⚠️ Memory usage (${memoryUsedMB.toFixed(2)}MB) exceeds limit (${LIVE_TEST_CONFIG.performance.memoryLimitMB}MB)`);
    }
  }
});

// Error handling for unhandled rejections
process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  console.error('🚨 Unhandled Rejection at:', promise, 'reason:', reason);
  
  // Log to diagnostics if available
  try {
    const testName = expect.getState().currentTestName || 'Unknown Test';
    liveTestDiagnostics.failTest(testName, reason, { type: 'unhandledRejection' });
  } catch (err) {
    // Ignore if diagnostics not available
  }
});

// Graceful shutdown handler
process.on('SIGINT', async () => {
  console.log('\n🛑 Received SIGINT, performing graceful shutdown...');
  
  try {
    if (LIVE_TEST_CONFIG.data.cleanupOnEnd) {
      console.log('🧹 Performing cleanup...');
      await liveTestDiagnostics.performCleanup();
    }
    
    console.log('✅ Graceful shutdown completed');
    process.exit(0);
  } catch (error: any) {
    console.error(`❌ Shutdown cleanup failed: ${error.message}`);
    process.exit(1);
  }
});

export default async function setupLiveIntegration() {
  // Additional setup logic can go here if needed
  return Promise.resolve();
}