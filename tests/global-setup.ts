/**
 * Global Setup for Playwright Tests
 * Handles test environment initialization and cleanup
 */

import { chromium, FullConfig } from '@playwright/test';
import { setupTestDatabase } from './setup/database-setup';

async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting Playwright global setup...');

  try {
    // Set up test database
    await setupTestDatabase();

    // Start the development server if not already running
    const browser = await chromium.launch();
    const page = await browser.newPage();
    
    try {
      await page.goto('http://localhost:5173', { timeout: 10000 });
      console.log('✅ Development server is running');
    } catch (error) {
      console.warn('⚠️ Development server may not be running. E2E tests may fail.');
      console.warn('Please run "npm run dev" in another terminal.');
    } finally {
      await browser.close();
    }

    console.log('✅ Playwright global setup completed');
  } catch (error) {
    console.error('❌ Playwright global setup failed:', error);
    throw error;
  }
}

export default globalSetup;
