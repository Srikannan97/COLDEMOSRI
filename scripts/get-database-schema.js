import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

async function getDatabaseSchema() {
  console.log('🔍 Fetching HeartConnect Database Schema...');
  console.log('══════════════════════════════════════════════════');

  try {
    // Test core tables that should exist
    const tables = [
      'user_profiles',
      'couples', 
      'couple_members',
      'assessments',
      'questions',
      'submissions',
      'responses',
      'coach_assignments',
      'partner_messages',
      'individual_user_profiles'
    ];

    const schemaInfo = {};

    for (const table of tables) {
      console.log(`\n📋 Checking table: ${table}`);
      try {
        // Try to get a sample row to understand the structure
        const { data, error } = await supabase
          .from(table)
          .select('*')
          .limit(1);

        if (error) {
          console.log(`  ❌ ${table}: ${error.message}`);
          schemaInfo[table] = { error: error.message, accessible: false };
        } else {
          console.log(`  ✅ ${table}: Accessible (${data ? data.length : 0} sample rows)`);
          if (data && data.length > 0) {
            const columns = Object.keys(data[0]);
            console.log(`     Columns: ${columns.join(', ')}`);
            schemaInfo[table] = { 
              accessible: true, 
              columns: columns,
              sampleData: data[0]
            };
          } else {
            // Try to get just column info by inserting/selecting with no data
            const { error: schemaError } = await supabase
              .from(table)
              .select('*')
              .limit(0);
            
            schemaInfo[table] = { 
              accessible: true, 
              columns: 'Unknown - no sample data',
              isEmpty: true 
            };
          }
        }
      } catch (err) {
        console.log(`  ❌ ${table}: ${err.message}`);
        schemaInfo[table] = { error: err.message, accessible: false };
      }
    }

    console.log('\n📊 SCHEMA SUMMARY');
    console.log('══════════════════════════════════════════════════');
    
    Object.entries(schemaInfo).forEach(([table, info]) => {
      if (info.accessible) {
        console.log(`✅ ${table}:`);
        if (info.columns) {
          if (typeof info.columns === 'string') {
            console.log(`   ${info.columns}`);
          } else {
            console.log(`   Columns (${info.columns.length}): ${info.columns.join(', ')}`);
          }
        }
      } else {
        console.log(`❌ ${table}: ${info.error}`);
      }
    });

    // Try to get information about user_profiles specifically since it's critical
    console.log('\n🎯 DETAILED USER_PROFILES ANALYSIS');
    console.log('══════════════════════════════════════════════════');
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .limit(1);
      
      if (data && data.length > 0) {
        console.log('Sample user_profiles record structure:');
        console.log(JSON.stringify(data[0], null, 2));
      } else {
        console.log('No sample data available, but table is accessible');
      }
    } catch (err) {
      console.log(`Error getting user_profiles details: ${err.message}`);
    }

    console.log('\n🎯 DETAILED COUPLES ANALYSIS');
    console.log('══════════════════════════════════════════════════');
    try {
      const { data, error } = await supabase
        .from('couples')
        .select('*')
        .limit(1);
      
      if (error) {
        console.log(`Couples table error: ${error.message}`);
      } else if (data && data.length > 0) {
        console.log('Sample couples record structure:');
        console.log(JSON.stringify(data[0], null, 2));
      } else {
        console.log('Couples table is accessible but empty');
      }
    } catch (err) {
      console.log(`Error getting couples details: ${err.message}`);
    }

  } catch (error) {
    console.error('❌ Failed to fetch database schema:', error);
  }
}

getDatabaseSchema();