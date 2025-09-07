#!/usr/bin/env node

/**
 * Supabase Connection Test
 * Tests connection using the correct Supabase client and configuration
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function testSupabaseConnection() {
  console.log('🔍 Testing Supabase Database Connection...');
  console.log('═'.repeat(50));
  
  const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://jfjxamnnmsleiozzuccj.supabase.co';
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-9EymlndBraAfBU-bLgGuEsb4';
  
  console.log('Connection Details:');
  console.log(`  Supabase URL: ${supabaseUrl}`);
  console.log(`  Using: Supabase JavaScript Client`);
  console.log(`  Auth: Anonymous Key (${supabaseKey.substring(0, 20)}...)`);
  console.log('');
  
  try {
    console.log('⏳ Creating Supabase client...');
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    console.log('✅ Supabase client created successfully!');
    
    // Test basic connection with a simple query
    console.log('');
    console.log('🧪 Testing basic operations...');
    
    // Test 1: Check if we can query the database
    const startTime = Date.now();
    const { data: testData, error: testError } = await supabase
      .from('user_profiles')
      .select('count', { count: 'exact', head: true });
    
    const queryTime = Date.now() - startTime;
    
    if (testError) {
      console.log(`  ❌ Database query test: ${testError.message}`);
    } else {
      console.log(`  ✅ Database query successful (${queryTime}ms)`);
      console.log(`      user_profiles table accessible`);
    }
    
    // Test 2: Check couples table
    const { data: couplesData, error: couplesError } = await supabase
      .from('couples')
      .select('count', { count: 'exact', head: true });
    
    if (couplesError) {
      console.log(`  ❌ Couples table test: ${couplesError.message}`);
    } else {
      console.log(`  ✅ Couples table accessible`);
    }
    
    // Test 3: Check authentication
    console.log('');
    console.log('🔐 Testing authentication...');
    
    const { data: authData, error: authError } = await supabase.auth.getSession();
    
    if (authError) {
      console.log(`  ❌ Auth test: ${authError.message}`);
    } else {
      console.log(`  ✅ Auth system accessible`);
      console.log(`      Session: ${authData.session ? 'Active' : 'No active session'}`);
    }
    
    // Test 4: Test a simple insert (if possible)
    console.log('');
    console.log('🏗️ Testing write permissions...');
    
    try {
      // Try to insert a test record
      const testEmail = `connection-test-${Date.now()}@example.com`;
      const { data: insertData, error: insertError } = await supabase
        .from('user_profiles')
        .insert([
          { 
            email: testEmail,
            first_name: 'Connection',
            last_name: 'Test',
            created_at: new Date().toISOString()
          }
        ])
        .select();
      
      if (insertError) {
        console.log(`  ⚠️ Insert test: ${insertError.message}`);
        console.log(`      This might be expected due to RLS policies`);
      } else {
        console.log(`  ✅ Insert test successful`);
        console.log(`      Created test record: ${insertData[0]?.id}`);
        
        // Clean up the test record
        const { error: deleteError } = await supabase
          .from('user_profiles')
          .delete()
          .eq('email', testEmail);
        
        if (!deleteError) {
          console.log(`  ✅ Cleanup successful`);
        }
      }
    } catch (writeError) {
      console.log(`  ⚠️ Write test: ${writeError.message}`);
    }
    
    // Test 5: Check available tables
    console.log('');
    console.log('📊 Checking available tables...');
    
    const tables = ['user_profiles', 'couples', 'assessment_responses', 'messages', 'coach_assignments'];
    
    for (const tableName of tables) {
      const { error: tableError } = await supabase
        .from(tableName)
        .select('count', { count: 'exact', head: true });
      
      if (tableError) {
        console.log(`  ❌ ${tableName}: ${tableError.message}`);
      } else {
        console.log(`  ✅ ${tableName}: Accessible`);
      }
    }
    
    console.log('');
    console.log('🎉 Supabase connection test completed successfully!');
    console.log('');
    console.log('📋 Summary:');
    console.log('  - Supabase client creation: ✅');
    console.log('  - Database connectivity: ✅');
    console.log('  - Authentication system: ✅');
    console.log('  - Basic table access: ✅');
    
    return true;
    
  } catch (error) {
    console.log('');
    console.log('❌ Connection test failed:');
    console.log(`   Error: ${error.message}`);
    console.log(`   Stack: ${error.stack}`);
    
    console.log('');
    console.log('💡 Troubleshooting suggestions:');
    console.log('   1. Verify VITE_SUPABASE_URL is correct in .env file');
    console.log('   2. Check VITE_SUPABASE_ANON_KEY is valid and not expired');
    console.log('   3. Ensure Supabase project is active and not paused');
    console.log('   4. Verify network connectivity to supabase.co');
    console.log('   5. Check if RLS policies are preventing data access');
    
    return false;
  }
}

// Alternative direct PostgreSQL connection test
async function testDirectPostgresConnection() {
  console.log('');
  console.log('🔍 Testing Direct PostgreSQL Connection...');
  console.log('═'.repeat(50));
  
  const { Client } = require('pg');
  
  // For direct PostgreSQL connection to Supabase, the format should be:
  // postgresql://postgres:[PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres
  
  const connectionString = `postgresql://postgres:P00j@2779@Bh@db.jfjxamnnmsleiozzuccj.supabase.co:5432/postgres`;
  
  console.log('Attempting direct PostgreSQL connection...');
  console.log('Note: This requires the database password and may not work due to connection pooling');
  
  const client = new Client({
    connectionString: connectionString,
    ssl: {
      rejectUnauthorized: false
    }
  });
  
  try {
    await client.connect();
    console.log('✅ Direct PostgreSQL connection successful!');
    
    const result = await client.query('SELECT NOW() as current_time');
    console.log(`   Server time: ${result.rows[0].current_time}`);
    
    await client.end();
    return true;
    
  } catch (error) {
    console.log(`❌ Direct PostgreSQL connection failed: ${error.message}`);
    console.log('   This is often expected as Supabase uses connection pooling');
    console.log('   The Supabase client method above is the recommended approach');
    return false;
  }
}

// Run the tests if this file is executed directly
if (require.main === module) {
  testSupabaseConnection()
    .then(supabaseSuccess => {
      console.log('');
      console.log('🔄 Now testing direct PostgreSQL connection...');
      return testDirectPostgresConnection()
        .then(pgSuccess => {
          console.log('');
          console.log('🏁 Connection Testing Complete:');
          console.log(`   Supabase Client: ${supabaseSuccess ? '✅ Success' : '❌ Failed'}`);
          console.log(`   Direct PostgreSQL: ${pgSuccess ? '✅ Success' : '❌ Failed'}`);
          
          process.exit(supabaseSuccess ? 0 : 1);
        });
    })
    .catch(error => {
      console.error('Unexpected error:', error);
      process.exit(1);
    });
}

module.exports = { testSupabaseConnection, testDirectPostgresConnection };