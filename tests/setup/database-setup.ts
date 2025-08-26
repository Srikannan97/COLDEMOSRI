/**
 * Database Setup and Teardown for Testing
 * Ensures clean database state before and after test runs
 */

import { testDatabaseManager, verifyDatabaseState } from '../utils/test-database-manager';

/**
 * Global setup for database testing
 */
export async function setupTestDatabase() {
  console.log('🚀 Setting up test database environment...');
  
  try {
    const initialState = await verifyDatabaseState();
    if (initialState) {
      console.log('📊 Initial database state verified');
      
      if (initialState.users.testUsers > 0 || initialState.couples.testCouples > 0) {
        console.log('🧹 Cleaning up residual test data from previous runs...');
        await testDatabaseManager.cleanupTestData();
      }
    }
    
    console.log('✅ Test database setup completed successfully');
    return true;
  } catch (error) {
    console.error('💥 Test database setup failed:', error);
    return false;
  }
}

/**
 * Global teardown for database testing
 */
export async function teardownTestDatabase() {
  console.log('🧹 Starting test database teardown...');
  
  try {
    const cleanupSuccess = await testDatabaseManager.cleanupTestData();
    
    const finalState = await verifyDatabaseState();
    if (finalState) {
      console.log('📊 Final database state:');
      console.log(`   Test users remaining: ${finalState.users.testUsers}`);
      console.log(`   Test couples remaining: ${finalState.couples.testCouples}`);
      
      if (finalState.users.testUsers === 0 && finalState.couples.testCouples === 0) {
        console.log('✅ All test data successfully removed from database');
      } else {
        console.warn('⚠️ Some test data may still exist in database');
      }
    }
    
    console.log('✅ Test database teardown completed');
    return cleanupSuccess;
  } catch (error) {
    console.error('💥 Test database teardown failed:', error);
    return false;
  }
}
