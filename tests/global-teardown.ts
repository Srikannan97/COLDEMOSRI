/**
 * Global Teardown for Playwright Tests
 * Handles cleanup after all tests complete
 */

import { FullConfig } from '@playwright/test';
import { teardownTestDatabase } from './setup/database-setup';

async function globalTeardown(config: FullConfig) {
  console.log('🧹 Starting Playwright global teardown...');

  try {
    // Clean up test database
    await teardownTestDatabase();

    console.log('✅ Playwright global teardown completed');
  } catch (error) {
    console.error('❌ Playwright global teardown failed:', error);
    // Don't throw error to avoid masking test results
  }
}

export default globalTeardown;
