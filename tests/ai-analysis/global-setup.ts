/**
 * Global Setup for AI Analysis Testing Suite
 * 
 * Prepares the testing environment for comprehensive AI analysis testing
 * including database connections, API validations, and test data setup.
 */

import { createClient } from '@supabase/supabase-js';
import { chromium } from '@playwright/test';

// Production configuration
const PRODUCTION_CONFIG = {
  supabase: {
    url: 'https://jfjxamnnmsleiozzuccj.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhcbW5ubXNsZWlvenpvdWNjaiIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzI0Njk5NjYzLCJleHAiOjIwNDAyNzU2NjN9.2wlkHwFZZ4QSqx4hbKz8yJqQo0GE1eeHwWZpYKh4C84'
  },
  anthropic: {
    apiKey: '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'
  },
  baseUrl: process.env.RAILWAY_STATIC_URL || 'https://heartconnect-production-cd0f.up.railway.app'
};

/**
 * Global setup function
 */
export default async function globalSetup() {
  console.log('🚀 Starting AI Analysis Testing Suite Global Setup...');
  
  // 1. Validate production environment accessibility
  await validateProductionEnvironment();
  
  // 2. Validate AI API connections
  await validateAIConnections();
  
  // 3. Validate database connections and schema
  await validateDatabaseConnections();
  
  // 4. Setup test data cleanup procedures
  await setupTestDataManagement();
  
  // 5. Initialize browser context for shared operations
  await initializeBrowserContext();
  
  console.log('✅ Global setup completed successfully!');
}

/**
 * Validate that production environment is accessible
 */
async function validateProductionEnvironment(): Promise<void> {
  console.log('🌍 Validating production environment...');
  
  try {
    const response = await fetch(`${PRODUCTION_CONFIG.baseUrl}/health`, {
      method: 'GET',
      headers: {
        'User-Agent': 'HeartConnect-AI-Testing-Suite/1.0'
      }
    });
    
    if (!response.ok) {
      // Try main page if health endpoint doesn't exist
      const mainResponse = await fetch(PRODUCTION_CONFIG.baseUrl);
      if (!mainResponse.ok) {
        throw new Error(`Production environment not accessible: ${mainResponse.status}`);
      }
    }
    
    console.log('✅ Production environment is accessible');
  } catch (error) {
    console.error('❌ Production environment validation failed:', error);
    throw error;
  }
}

/**
 * Validate AI API connections
 */
async function validateAIConnections(): Promise<void> {
  console.log('🧠 Validating AI API connections...');
  
  try {
    // Test Anthropic Claude API
    const anthropicResponse = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': PRODUCTION_CONFIG.anthropic.apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 50,
        messages: [{
          role: 'user',
          content: 'Test connection for HeartConnect AI analysis. Respond with "OK" if working.'
        }]
      })
    });
    
    if (!anthropicResponse.ok) {
      const errorText = await anthropicResponse.text();
      throw new Error(`Anthropic API error: ${anthropicResponse.status} - ${errorText}`);
    }
    
    const result = await anthropicResponse.json();
    console.log('✅ Anthropic Claude API connection verified');
    console.log('💬 API Response:', result.content?.[0]?.text || 'No content');
    
  } catch (error) {
    console.error('❌ AI API validation failed:', error);
    throw error;
  }
}

/**
 * Validate database connections and required schema
 */
async function validateDatabaseConnections(): Promise<void> {
  console.log('💾 Validating database connections...');
  
  const supabase = createClient(
    PRODUCTION_CONFIG.supabase.url,
    PRODUCTION_CONFIG.supabase.anonKey
  );
  
  try {
    // Test basic connection
    const { data, error } = await supabase
      .from('user_profiles')
      .select('id')
      .limit(1);
    
    if (error) {
      throw new Error(`Database connection error: ${error.message}`);
    }
    
    console.log('✅ Supabase database connection verified');
    
    // Validate required tables exist
    const requiredTables = [
      'user_profiles',
      'couples',
      'responses',
      'astrology_birthdata',
      'numerology_profiles',
      'compatibility_results',
      'prediction_requests'
    ];
    
    for (const table of requiredTables) {
      const { error: tableError } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      if (tableError) {
        console.warn(`⚠️ Warning: Table '${table}' may not exist or is not accessible:`, tableError.message);
      } else {
        console.log(`✓ Table '${table}' is accessible`);
      }
    }
    
    console.log('✅ Database schema validation completed');
    
  } catch (error) {
    console.error('❌ Database validation failed:', error);
    throw error;
  }
}

/**
 * Setup test data management procedures
 */
async function setupTestDataManagement(): Promise<void> {
  console.log('🧹 Setting up test data management...');
  
  // Create a global test session identifier
  const testSessionId = `ai-test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // Store session ID for cleanup
  process.env.AI_TEST_SESSION_ID = testSessionId;
  
  console.log(`✅ Test session ID created: ${testSessionId}`);
  
  // Setup cleanup procedures in global scope
  global.AITestCleanupQueue = [];
  
  console.log('✅ Test data management setup completed');
}

/**
 * Initialize browser context for shared operations
 */
async function initializeBrowserContext(): Promise<void> {
  console.log('🌍 Initializing browser context...');
  
  try {
    const browser = await chromium.launch();
    const context = await browser.newContext({
      baseURL: PRODUCTION_CONFIG.baseUrl,
      userAgent: 'HeartConnect-AI-Testing-Suite/1.0',
      viewport: { width: 1366, height: 768 },
      // Store browser instance for potential reuse
      extraHTTPHeaders: {
        'X-Test-Session': process.env.AI_TEST_SESSION_ID || 'unknown'
      }
    });
    
    // Test basic page load
    const page = await context.newPage();
    await page.goto('/');
    await page.waitForLoadState('networkidle', { timeout: 30000 });
    
    await page.close();
    await context.close();
    await browser.close();
    
    console.log('✅ Browser context initialization completed');
    
  } catch (error) {
    console.error('❌ Browser context initialization failed:', error);
    throw error;
  }
}

/**
 * Cleanup function for graceful shutdown
 */
process.on('SIGINT', async () => {
  console.log('💫 Graceful shutdown initiated...');
  // Cleanup procedures will be handled by global teardown
  process.exit(0);
});

// Export configuration for use in tests
export { PRODUCTION_CONFIG };
