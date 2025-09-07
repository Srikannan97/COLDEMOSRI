#!/usr/bin/env node

/**
 * Direct Database Schema Check for HeartConnect
 * Uses the existing Supabase configuration to check schema alignment
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

// Load environment variables
dotenv.config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('Missing SUPABASE environment variables');
  console.log('VITE_SUPABASE_URL:', !!process.env.VITE_SUPABASE_URL);
  console.log('VITE_SUPABASE_ANON_KEY:', !!process.env.VITE_SUPABASE_ANON_KEY);
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

console.log('🚀 HeartConnect Database Schema Analysis');
console.log('='.repeat(50));
console.log(`📍 Database URL: ${SUPABASE_URL}`);

/**
 * Test key tables and their structure
 */
async function checkKeyTables() {
  const keyTables = [
    'user_profiles',
    'couples', 
    'couple_members',
    'individual_user_profiles',
    'individual_matchmaking_preferences',
    'individual_privacy_settings'
  ];

  const results = {
    timestamp: new Date().toISOString(),
    tables: {},
    summary: {
      tablesFound: 0,
      tablesMissing: 0,
      totalIssues: 0
    }
  };

  for (const tableName of keyTables) {
    console.log(`\n🔍 Checking table: ${tableName}`);
    
    try {
      // Try to get a single row to see the actual structure
      const { data, error, count } = await supabase
        .from(tableName)
        .select('*', { count: 'exact', head: true });

      if (error) {
        console.log(`❌ Error accessing ${tableName}:`, error.message);
        results.tables[tableName] = {
          status: 'error',
          error: error.message,
          exists: false
        };
        results.summary.tablesMissing++;
        continue;
      }

      console.log(`✅ ${tableName} exists (${count} rows)`);
      results.tables[tableName] = {
        status: 'found',
        exists: true,
        rowCount: count
      };
      results.summary.tablesFound++;

      // Try to get actual column structure by fetching one row
      const { data: sampleData, error: sampleError } = await supabase
        .from(tableName)
        .select('*')
        .limit(1);

      if (!sampleError && sampleData && sampleData.length > 0) {
        const columns = Object.keys(sampleData[0]);
        results.tables[tableName].columns = columns;
        console.log(`   Columns (${columns.length}): ${columns.slice(0, 5).join(', ')}${columns.length > 5 ? '...' : ''}`);
        
        // Check for common field name patterns
        const hasFirstName = columns.includes('first_name');
        const hasLastName = columns.includes('last_name');
        const hasFullName = columns.includes('full_name');
        
        if (tableName === 'user_profiles') {
          if (hasFirstName && hasLastName) {
            console.log('   ✅ Has first_name and last_name fields');
          } else if (hasFullName) {
            console.log('   ⚠️  Has full_name field instead of first_name/last_name');
            results.summary.totalIssues++;
          } else {
            console.log('   ❌ Missing name fields');
            results.summary.totalIssues++;
          }
        }
      } else if (!sampleError) {
        console.log('   📝 Table is empty');
        results.tables[tableName].empty = true;
      }

    } catch (err) {
      console.log(`❌ Failed to check ${tableName}:`, err.message);
      results.tables[tableName] = {
        status: 'failed',
        error: err.message,
        exists: false
      };
      results.summary.tablesMissing++;
    }
  }

  return results;
}

/**
 * Check specific database functions that are referenced in code
 */
async function checkDatabaseFunctions() {
  console.log('\n🔧 Checking Database Functions');
  console.log('-'.repeat(30));

  const functions = [
    'calculate_profile_completeness',
    'calculate_relationship_readiness',
    'assess_relationship_readiness',
    'generate_pair_code',
    'assign_coach_to_couple',
    'get_coach_assigned_couples'
  ];

  const results = {};

  for (const funcName of functions) {
    try {
      // Try to call the function with test parameters
      console.log(`🔍 Testing function: ${funcName}`);
      
      // Different test calls based on function
      let testResult;
      switch (funcName) {
        case 'calculate_profile_completeness':
          // This needs a user UUID
          console.log('   ⏭️  Requires user UUID - skipping actual test');
          results[funcName] = { status: 'exists_but_not_tested', reason: 'requires_user_uuid' };
          break;
          
        case 'generate_pair_code':
          const { data: pairCode, error: pairCodeError } = await supabase.rpc('generate_pair_code');
          if (pairCodeError) {
            console.log(`   ❌ ${funcName} error:`, pairCodeError.message);
            results[funcName] = { status: 'error', error: pairCodeError.message };
          } else {
            console.log(`   ✅ ${funcName} works, returned:`, pairCode);
            results[funcName] = { status: 'works', sample: pairCode };
          }
          break;
          
        default:
          console.log(`   ⏭️  ${funcName} - requires parameters, skipping test`);
          results[funcName] = { status: 'exists_but_not_tested', reason: 'requires_parameters' };
      }
      
    } catch (err) {
      console.log(`   ❌ ${funcName} failed:`, err.message);
      results[funcName] = { status: 'failed', error: err.message };
    }
  }

  return results;
}

/**
 * Analyze specific code-database mismatches
 */
function analyzeCodeMismatches(schemaResults) {
  console.log('\n🔍 Code-Database Alignment Analysis');
  console.log('-'.repeat(40));
  
  const issues = [];
  
  // Check user_profiles structure vs code expectations
  const userProfilesTable = schemaResults.tables['user_profiles'];
  if (userProfilesTable && userProfilesTable.columns) {
    const cols = userProfilesTable.columns;
    
    if (!cols.includes('first_name') || !cols.includes('last_name')) {
      issues.push({
        severity: 'HIGH',
        table: 'user_profiles',
        issue: 'Code expects first_name and last_name fields',
        actual: `Available columns: ${cols.join(', ')}`,
        locations: [
          'src/lib/database.ts:306-308',
          'src/lib/database.ts:600-602',
          'src/lib/database.ts:704-706'
        ]
      });
    }
  }

  // Check couple_members structure
  const coupleMembersTable = schemaResults.tables['couple_members'];
  if (coupleMembersTable && coupleMembersTable.columns) {
    console.log('✅ couple_members table structure looks correct');
  } else if (!coupleMembersTable || !coupleMembersTable.exists) {
    issues.push({
      severity: 'CRITICAL',
      table: 'couple_members',
      issue: 'Table missing but heavily referenced in code',
      actual: 'Table not found',
      locations: [
        'src/lib/database.ts:197',
        'src/lib/database.ts:285',
        'src/lib/database.ts:301'
      ]
    });
  }

  return issues;
}

/**
 * Main analysis function
 */
async function main() {
  try {
    // 1. Check key tables
    const schemaResults = await checkKeyTables();
    
    // 2. Check database functions
    const functionResults = await checkDatabaseFunctions();
    
    // 3. Analyze mismatches
    const codeIssues = analyzeCodeMismatches(schemaResults);
    
    // 4. Generate summary report
    console.log('\n📊 SUMMARY REPORT');
    console.log('='.repeat(50));
    console.log(`📋 Tables Found: ${schemaResults.summary.tablesFound}`);
    console.log(`❌ Tables Missing: ${schemaResults.summary.tablesMissing}`);
    console.log(`⚠️  Issues Detected: ${schemaResults.summary.totalIssues + codeIssues.length}`);
    
    if (codeIssues.length > 0) {
      console.log('\n🚨 CRITICAL ISSUES:');
      codeIssues.forEach((issue, index) => {
        console.log(`${index + 1}. [${issue.severity}] ${issue.table}: ${issue.issue}`);
        console.log(`   Actual: ${issue.actual}`);
        console.log(`   Code locations: ${issue.locations.slice(0, 2).join(', ')}`);
      });
    }
    
    // 5. Save full report
    const fullReport = {
      timestamp: schemaResults.timestamp,
      database: schemaResults,
      functions: functionResults,
      codeIssues: codeIssues,
      summary: {
        tablesFound: schemaResults.summary.tablesFound,
        tablesMissing: schemaResults.summary.tablesMissing,
        totalIssues: schemaResults.summary.totalIssues + codeIssues.length,
        criticalIssues: codeIssues.filter(i => i.severity === 'CRITICAL').length,
        highIssues: codeIssues.filter(i => i.severity === 'HIGH').length
      }
    };
    
    const reportPath = 'database-schema-analysis-report.json';
    fs.writeFileSync(reportPath, JSON.stringify(fullReport, null, 2));
    console.log(`\n📄 Full report saved to: ${reportPath}`);
    
    if (fullReport.summary.criticalIssues > 0) {
      console.log('\n🚨 ACTION REQUIRED: Critical database alignment issues detected!');
      process.exit(1);
    } else if (fullReport.summary.highIssues > 0) {
      console.log('\n⚠️  WARNING: High priority alignment issues detected!');
    } else {
      console.log('\n✅ Database schema alignment looks good!');
    }
    
  } catch (error) {
    console.error('❌ Analysis failed:', error);
    process.exit(1);
  }
}

main();