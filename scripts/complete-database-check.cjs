#!/usr/bin/env node

/**
 * Complete database table verification for HeartConnect
 * Checks all tables required by the application
 */

const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function checkAllDatabaseTables() {
  console.log('🔍 Checking all required database tables...\n');

  // List of all tables required by the application
  const requiredTables = [
    'analysis_workflow_status',
    'ai_analysis_status',
    'personal_predictions',
    'user_spiritual_profiles',
    'palmistry_analysis',
    'spiritual_analysis', // Fixed: underscore not hyphen for table names
    'astro_analysis',
    'personality_assessments',
    'assessment_question_bank',
    'compatibility_analysis',
    'individual_user_profiles',
    'couples',
    'user_profiles'
  ];

  const results = {
    existing: [],
    missing: [],
    errors: []
  };

  for (const tableName of requiredTables) {
    try {
      console.log(`📋 Checking table: ${tableName}`);

      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .limit(1);

      if (error) {
        if (error.code === 'PGRST116' || error.message.includes('does not exist')) {
          console.log(`❌ Missing: ${tableName}`);
          results.missing.push(tableName);
        } else {
          console.log(`⚠️ Error checking ${tableName}: ${error.message}`);
          results.errors.push({ table: tableName, error: error.message });
        }
      } else {
        console.log(`✅ Exists: ${tableName}`);
        results.existing.push(tableName);
      }
    } catch (error) {
      console.log(`⚠️ Exception checking ${tableName}: ${error.message}`);
      results.errors.push({ table: tableName, error: error.message });
    }
  }

  console.log('\n📊 SUMMARY:');
  console.log(`✅ Existing tables: ${results.existing.length}`);
  console.log(`❌ Missing tables: ${results.missing.length}`);
  console.log(`⚠️ Errors: ${results.errors.length}`);

  if (results.existing.length > 0) {
    console.log('\n✅ EXISTING TABLES:');
    results.existing.forEach(table => console.log(`  - ${table}`));
  }

  if (results.missing.length > 0) {
    console.log('\n❌ MISSING TABLES:');
    results.missing.forEach(table => console.log(`  - ${table}`));
  }

  if (results.errors.length > 0) {
    console.log('\n⚠️ ERRORS:');
    results.errors.forEach(({ table, error }) => console.log(`  - ${table}: ${error}`));
  }

  return results;
}

// Run the check
checkAllDatabaseTables()
  .then(results => {
    if (results.missing.length > 0) {
      console.log('\n🛠️ ACTION REQUIRED:');
      console.log('Missing tables need to be created. You can:');
      console.log('1. Run the existing schema creation scripts');
      console.log('2. Manually create tables in Supabase dashboard');
      console.log('3. Contact database administrator');
    } else {
      console.log('\n🎉 All required tables exist!');
    }
  })
  .catch(error => {
    console.error('❌ Database check failed:', error);
    process.exit(1);
  });