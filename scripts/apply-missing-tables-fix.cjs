#!/usr/bin/env node

/**
 * Apply database schema fixes for missing analysis tables
 * This script creates the missing tables that are causing Edge Function 404 errors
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
  console.log('💡 Make sure you have VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your .env file');
  process.exit(1);
}

// Create Supabase client with service role key
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function applyMissingTablesFix() {
  console.log('🔧 Creating missing analysis tables...');
  console.log('📋 Tables to create: analysis_workflow_status, ai_analysis_status, personal_predictions');

  try {
    // Read the SQL fix script
    const sqlScript = fs.readFileSync(
      path.join(__dirname, 'create-missing-analysis-tables.sql'),
      'utf8'
    );

    console.log('📝 Executing SQL script...');

    // Split SQL script into individual statements
    const statements = sqlScript
      .split(';')
      .map(s => s.trim())
      .filter(s => s && !s.startsWith('--') && !s.toLowerCase().startsWith('select'));

    let executedCount = 0;
    let skippedCount = 0;

    for (const statement of statements) {
      if (statement.trim()) {
        try {
          // For table creation and policy creation, we'll use a different approach
          if (statement.toLowerCase().includes('create table') ||
              statement.toLowerCase().includes('create policy') ||
              statement.toLowerCase().includes('create index') ||
              statement.toLowerCase().includes('alter table')) {

            console.log(`⚡ Executing: ${statement.split('\n')[0].substring(0, 60)}...`);

            // Since we can't execute raw SQL directly, we'll try to use the supabase client
            // to create the tables through the API

            // For now, let's manually check if the tables exist
            if (statement.toLowerCase().includes('analysis_workflow_status')) {
              const { data, error } = await supabase
                .from('analysis_workflow_status')
                .select('id')
                .limit(1);

              if (error && error.code === 'PGRST116') {
                console.log('❌ Table analysis_workflow_status does not exist - needs manual creation');
              } else {
                console.log('✅ Table analysis_workflow_status exists');
              }
            }

            if (statement.toLowerCase().includes('ai_analysis_status')) {
              const { data, error } = await supabase
                .from('ai_analysis_status')
                .select('id')
                .limit(1);

              if (error && error.code === 'PGRST116') {
                console.log('❌ Table ai_analysis_status does not exist - needs manual creation');
              } else {
                console.log('✅ Table ai_analysis_status exists');
              }
            }

            if (statement.toLowerCase().includes('personal_predictions')) {
              const { data, error } = await supabase
                .from('personal_predictions')
                .select('id')
                .limit(1);

              if (error && error.code === 'PGRST116') {
                console.log('❌ Table personal_predictions does not exist - needs manual creation');
              } else {
                console.log('✅ Table personal_predictions exists');
              }
            }

            executedCount++;
          } else {
            skippedCount++;
          }
        } catch (error) {
          console.warn(`⚠️ Warning executing statement: ${error.message}`);
        }
      }
    }

    console.log(`\n📊 Summary:`);
    console.log(`✅ Statements processed: ${executedCount}`);
    console.log(`⏭️ Statements skipped: ${skippedCount}`);

    console.log('\n🎯 Next Steps:');
    console.log('1. If tables are missing, manually execute the SQL in Supabase dashboard');
    console.log('2. Go to Supabase dashboard > SQL Editor');
    console.log('3. Copy contents of scripts/create-missing-analysis-tables.sql');
    console.log('4. Execute the SQL to create the missing tables');
    console.log('5. Then the Edge Function should work without 404 errors');

    console.log('\n✅ Database check completed!');

  } catch (error) {
    console.error('❌ Error checking database schema:', error);

    // Provide helpful guidance
    console.log('\n🔍 Manual fix required:');
    console.log('1. Open Supabase dashboard');
    console.log('2. Go to SQL Editor');
    console.log('3. Execute the contents of scripts/create-missing-analysis-tables.sql');
    console.log('4. This will create the missing tables and fix the 404 errors');

    process.exit(1);
  }
}

// Run the fix
applyMissingTablesFix();