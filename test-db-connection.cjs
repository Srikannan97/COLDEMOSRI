#!/usr/bin/env node

/**
 * Database Connection Test
 * Tests connection to the provided PostgreSQL connection string
 */

const { Client } = require('pg');

async function testDatabaseConnection() {
  console.log('🔍 Testing PostgreSQL Database Connection...');
  console.log('═'.repeat(50));
  
  // Parse the connection string
  const connectionString = 'postgresql://postgres:P00j@2779@Bh@db.jfjxamnnmsleiozzuccj.supabase.co:5432/postgres';
  
  console.log('Connection Details:');
  console.log('  Host: db.jfjxamnnmsleiozzuccj.supabase.co');
  console.log('  Port: 5432');
  console.log('  Database: postgres');
  console.log('  User: postgres');
  console.log('  Password: [REDACTED]');
  console.log('');
  
  const client = new Client({
    connectionString: connectionString,
    ssl: {
      rejectUnauthorized: false // Required for Supabase hosted databases
    }
  });

  try {
    console.log('⏳ Attempting connection...');
    const startTime = Date.now();
    
    await client.connect();
    const connectionTime = Date.now() - startTime;
    
    console.log(`✅ Connected successfully! (${connectionTime}ms)`);
    
    // Test basic query
    console.log('');
    console.log('🧪 Testing basic queries...');
    
    // Get database version
    const versionResult = await client.query('SELECT version()');
    console.log(`  Database Version: ${versionResult.rows[0].version.split(' ').slice(0, 2).join(' ')}`);
    
    // Get current timestamp
    const timeResult = await client.query('SELECT NOW() as current_time');
    console.log(`  Server Time: ${timeResult.rows[0].current_time}`);
    
    // Test if we can access basic tables
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name 
      LIMIT 10
    `);
    
    console.log(`  Public Tables Found: ${tablesResult.rows.length}`);
    if (tablesResult.rows.length > 0) {
      console.log('  Sample Tables:');
      tablesResult.rows.forEach(row => {
        console.log(`    - ${row.table_name}`);
      });
    }
    
    // Test HeartConnect specific tables
    console.log('');
    console.log('🏥 Testing HeartConnect specific tables...');
    
    const heartConnectTables = ['user_profiles', 'couples', 'assessment_responses'];
    
    for (const tableName of heartConnectTables) {
      try {
        const result = await client.query(`
          SELECT COUNT(*) as count 
          FROM information_schema.tables 
          WHERE table_schema = 'public' AND table_name = $1
        `, [tableName]);
        
        const exists = result.rows[0].count > 0;
        console.log(`  ${exists ? '✅' : '❌'} Table '${tableName}': ${exists ? 'EXISTS' : 'NOT FOUND'}`);
        
        if (exists) {
          // Get row count
          try {
            const countResult = await client.query(`SELECT COUNT(*) as rows FROM ${tableName}`);
            console.log(`      Records: ${countResult.rows[0].rows}`);
          } catch (countError) {
            console.log(`      Records: Unable to count (${countError.message})`);
          }
        }
      } catch (error) {
        console.log(`  ❌ Table '${tableName}': ERROR - ${error.message}`);
      }
    }
    
    // Test permissions
    console.log('');
    console.log('🔒 Testing permissions...');
    
    try {
      // Try to create a test table
      await client.query(`
        CREATE TEMP TABLE connection_test (
          id SERIAL PRIMARY KEY,
          test_data VARCHAR(100),
          created_at TIMESTAMP DEFAULT NOW()
        )
      `);
      
      await client.query(`
        INSERT INTO connection_test (test_data) 
        VALUES ('Connection test successful')
      `);
      
      const testResult = await client.query('SELECT * FROM connection_test');
      console.log(`  ✅ CREATE/INSERT permissions: Working (${testResult.rows.length} rows)`);
      
      await client.query('DROP TABLE connection_test');
      console.log(`  ✅ DROP permissions: Working`);
      
    } catch (permError) {
      console.log(`  ❌ Database permissions: ${permError.message}`);
    }
    
    console.log('');
    console.log('🎉 Database connection test completed successfully!');
    
  } catch (error) {
    console.log('');
    console.log('❌ Connection failed:');
    console.log(`   Error: ${error.message}`);
    console.log(`   Code: ${error.code}`);
    console.log(`   Detail: ${error.detail || 'No additional details'}`);
    
    // Common troubleshooting suggestions
    console.log('');
    console.log('💡 Troubleshooting suggestions:');
    console.log('   1. Check if the password contains special characters that need URL encoding');
    console.log('   2. Verify the database server is running and accessible');
    console.log('   3. Confirm firewall settings allow connections on port 5432');
    console.log('   4. Ensure SSL/TLS configuration is correct for Supabase');
    console.log('   5. Validate the connection string format and credentials');
    
    return false;
    
  } finally {
    try {
      await client.end();
      console.log('🔌 Connection closed.');
    } catch (closeError) {
      console.log('⚠️ Warning: Error closing connection:', closeError.message);
    }
  }
  
  return true;
}

// Run the test if this file is executed directly
if (require.main === module) {
  testDatabaseConnection()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Unexpected error:', error);
      process.exit(1);
    });
}

module.exports = { testDatabaseConnection };