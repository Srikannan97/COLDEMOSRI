import { test as setup, expect } from '@playwright/test';
import { DatabaseSeeder, TestUserData } from './utils/database-seeder';

const authFile = 'tests/e2e/fixtures/auth-states/auth.json';

setup('authenticate users', async ({ page }) => {
  console.log('🔐 Setting up authentication for E2E tests...');
  
  // Initialize database seeder
  const seeder = new DatabaseSeeder();
  await seeder.initialize();
  await seeder.seedTestData();
  
  // Get test users
  const testUsers = seeder.getTestUsers();
  const coupleUser = testUsers.find(user => user.role === 'couple_creator');
  
  if (coupleUser) {
    // Perform authentication for couple user
    await page.goto('/');
    
    // Click login button
    await page.click('text=Login');
    
    // Fill in credentials  
    await page.fill('[data-testid="email-input"], [name="email"], input[type="email"]', coupleUser.email);
    await page.fill('[data-testid="password-input"], [name="password"], input[type="password"]', coupleUser.password);
    
    // Submit login
    await page.click('[data-testid="auth-submit"], button[type="submit"]');
    
    // Wait for successful authentication
    await page.waitForURL(/\/dashboard|\/consents/, { timeout: 30000 });
    
    // Save authentication state
    await page.context().storageState({ path: authFile });
    
    console.log('✅ Authentication setup complete');
  } else {
    console.warn('⚠️  No test couple user found for authentication setup');
  }
});