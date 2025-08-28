import { chromium, FullConfig } from '@playwright/test';
import { DatabaseSeeder } from './database-seeder';
import { TestDataManager } from './test-data-manager';

async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting E2E Test Global Setup...');
  
  try {
    // Initialize test database
    const seeder = new DatabaseSeeder();
    await seeder.initialize();
    
    // Seed test data
    await seeder.seedTestData();
    
    // Initialize test data manager
    const dataManager = new TestDataManager();
    await dataManager.initialize();
    
    // Setup authentication tokens for tests
    const browser = await chromium.launch();
    const page = await browser.newPage();
    
    // Create test users and store auth tokens
    const testUsers = await dataManager.createTestUsers();
    
    // Store authentication state
    await dataManager.storeAuthStates(page, testUsers);
    
    await browser.close();
    
    console.log('✅ E2E Test Global Setup Complete');
    
    return {
      seeder,
      dataManager,
      testUsers
    };
    
  } catch (error) {
    console.error('❌ E2E Test Global Setup Failed:', error);
    throw error;
  }
}

export default globalSetup;