/**
 * Secure Test Configuration
 * Loads credentials from environment variables only
 */

import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

// Load from .env.local if it exists (for local testing only)
const localEnvPath = path.join(process.cwd(), '.env.local');
if (fs.existsSync(localEnvPath)) {
  dotenv.config({ path: localEnvPath });
}

// Fall back to standard .env
dotenv.config();

export const secureConfig = {
  supabase: {
    url: process.env.VITE_SUPABASE_URL || '',
    anonKey: process.env.VITE_SUPABASE_ANON_KEY || '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  },
  database: {
    url: process.env.DATABASE_URL || ''
  }
};

// Validate configuration
export function validateConfig(): boolean {
  const required = [
    'VITE_SUPABASE_URL',
    'VITE_SUPABASE_ANON_KEY'
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:', missing);
    console.log('   Please ensure .env or .env.local file exists with required keys');
    return false;
  }
  
  return true;
}

// Clean up function to remove test data
export async function cleanupTestData(supabase: any): Promise<void> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.warn('⚠️  Service role key not available for cleanup');
    return;
  }
  
  try {
    // Get all test users (with test email pattern)
    const { data: testUsers } = await supabase.auth.admin.listUsers({
      page: 1,
      perPage: 1000
    });
    
    const testEmailPattern = /test-.*@(heartconnect\.test|example\.com)/;
    const usersToDelete = testUsers?.users?.filter((user: any) => 
      testEmailPattern.test(user.email)
    ) || [];
    
    console.log(`🧹 Found ${usersToDelete.length} test users to clean up`);
    
    for (const user of usersToDelete) {
      // Delete from auth
      await supabase.auth.admin.deleteUser(user.id);
      console.log(`   ✅ Deleted test user: ${user.email}`);
    }
    
  } catch (error) {
    console.error('❌ Error during cleanup:', error);
  }
}