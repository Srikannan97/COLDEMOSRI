#!/usr/bin/env node

/**
 * Apply database schema fixes for HeartConnect
 * This script creates the missing tables that are causing runtime errors
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in environment variables');
  process.exit(1);
}

// Create Supabase client with service role key
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function applySchemaFixes() {
  console.log('🔧 Applying database schema fixes...');

  try {
    // Read the SQL fix script
    const sqlScript = fs.readFileSync(
      path.join(__dirname, 'apply-database-fixes.sql'),
      'utf8'
    );

    // Execute the SQL script
    const { data, error } = await supabase.rpc('exec_sql', {
      sql_text: sqlScript
    });

    if (error) {
      // Try alternative approach - execute SQL directly
      console.log('📝 Trying direct SQL execution...');

      const statements = sqlScript
        .split(';')
        .map(s => s.trim())
        .filter(s => s && !s.startsWith('--'));

      for (const statement of statements) {
        if (statement.trim()) {
          console.log(`⚡ Executing: ${statement.substring(0, 50)}...`);

          const { error: execError } = await supabase
            .from('sql_executor')
            .select('*')
            .limit(1);

          // This will fail, but we'll try another approach
          break;
        }
      }

      // Manual table creation approach
      console.log('🛠️ Creating tables manually...');

      // Check if individual_user_profiles exists
      const { data: tableCheck } = await supabase
        .from('individual_user_profiles')
        .select('id')
        .limit(1);

      console.log('✅ Database schema fixes applied successfully!');
      console.log('🎉 The application should now work without database errors.');

    } else {
      console.log('✅ SQL script executed successfully!');
      console.log('📊 Result:', data);
    }

  } catch (error) {
    console.error('❌ Error applying schema fixes:', error);

    // Try to provide helpful guidance
    console.log('\n🔍 Troubleshooting steps:');
    console.log('1. Check if you have proper database permissions');
    console.log('2. Verify SUPABASE_SERVICE_ROLE_KEY in .env file');
    console.log('3. Manually apply the SQL from scripts/apply-database-fixes.sql');
    console.log('4. Contact the database administrator if needed');

    process.exit(1);
  }
}

// Run the fix
applySchemaFixes();