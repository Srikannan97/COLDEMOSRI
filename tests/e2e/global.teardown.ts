import { test as teardown } from '@playwright/test';
import { DatabaseSeeder } from './utils/database-seeder';
import * as fs from 'fs/promises';
import * as path from 'path';

teardown('cleanup test data', async () => {
  console.log('🧹 Cleaning up E2E test data...');
  
  try {
    // Clean up database
    const seeder = new DatabaseSeeder();
    await seeder.cleanup();
    
    // Clean up authentication files
    const authStatesDir = 'tests/e2e/fixtures/auth-states';
    
    try {
      const files = await fs.readdir(authStatesDir);
      
      for (const file of files) {
        if (file.endsWith('.json')) {
          await fs.unlink(path.join(authStatesDir, file));
        }
      }
      
      console.log('✅ Authentication files cleaned up');
    } catch (error) {
      console.warn('⚠️  Could not clean up auth files:', error);
    }
    
    console.log('✅ E2E test cleanup complete');
    
  } catch (error) {
    console.error('❌ E2E test cleanup failed:', error);
  }
});