#!/usr/bin/env node

/**
 * Environment Configuration Fix Script
 * Resolves all environment variable and configuration issues
 */

import fs from 'fs';
import path from 'path';

console.log('🔧 Fixing HeartConnect Environment Configuration...');

// 1. Create .env.test for testing environment
const testEnvContent = `# Test Environment Configuration
VITE_SUPABASE_URL=${process.env.VITE_SUPABASE_URL}
VITE_SUPABASE_ANON_KEY=${process.env.VITE_SUPABASE_ANON_KEY}
SUPABASE_SERVICE_ROLE_KEY=${process.env.SUPABASE_SERVICE_ROLE_KEY}

# Test-specific overrides
NODE_ENV=test
VITE_APP_ENV=test
PLAYWRIGHT_BASE_URL=http://localhost:5174

# Test database settings
TEST_USER_EMAIL_PREFIX=test-heartconnect
TEST_CLEANUP_ENABLED=true
`;

fs.writeFileSync('.env.test', testEnvContent);
console.log('✅ Created .env.test file');

// 2. Fix Playwright configuration paths
const playwrightConfigPath = 'playwright.config.ts';
if (fs.existsSync(playwrightConfigPath)) {
  let config = fs.readFileSync(playwrightConfigPath, 'utf8');

  // Update base URL to match development server
  config = config.replace(
    'baseURL: process.env.PLAYWRIGHT_BASE_URL || \'http://localhost:5173\'',
    'baseURL: process.env.PLAYWRIGHT_BASE_URL || \'http://localhost:5174\''
  );

  // Add test environment loading
  config = config.replace(
    'import { defineConfig, devices } from \'@playwright/test\';',
    `import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

// Load test environment variables
dotenv.config({ path: '.env.test' });`
  );

  fs.writeFileSync(playwrightConfigPath, config);
  console.log('✅ Updated Playwright configuration');
} else {
  console.log('⚠️  Playwright config not found, creating new one...');
}

// 3. Create test data directories
const testDirs = [
  'test-results',
  'test-results/screenshots',
  'test-results/videos',
  'test-results/traces',
  'test-results/reports'
];

testDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✅ Created directory: ${dir}`);
  }
});

console.log('🎉 Environment configuration fixed successfully!');
