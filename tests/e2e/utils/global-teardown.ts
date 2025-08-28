import { FullConfig } from '@playwright/test';
import { DatabaseSeeder } from './database-seeder';
import { TestDataManager } from './test-data-manager';

async function globalTeardown(config: FullConfig) {
  console.log('🧹 Starting E2E Test Global Teardown...');
  
  try {
    // Clean up test data
    const seeder = new DatabaseSeeder();
    await seeder.cleanup();
    
    // Clean up test data manager
    const dataManager = new TestDataManager();
    await dataManager.cleanup();
    
    // Remove authentication states
    await dataManager.cleanupAuthStates();
    
    console.log('✅ E2E Test Global Teardown Complete');
    
  } catch (error) {
    console.error('❌ E2E Test Global Teardown Failed:', error);
    // Don't throw error to prevent test failures
    console.error(error);
  }
}

export default globalTeardown;