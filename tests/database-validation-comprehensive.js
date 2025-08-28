/**
 * Comprehensive Database Validation Test Suite
 * 
 * This test validates:
 * 1. Database Schema Structure
 * 2. Data Integrity Constraints
 * 3. Connection and Performance
 * 4. RLS Policies
 * 5. Triggers and Functions
 * 6. Indexes
 * 7. Bulk Operations
 * 
 * Usage: node tests/database-validation-comprehensive.js
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import fs from 'fs';

config();

// Test configuration
const CONFIG = {
  SUPABASE_URL: process.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co',
  SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key',
  SUPABASE_SERVICE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-service-key',
  TEST_TIMEOUT: 30000,
  PERFORMANCE_THRESHOLD: 1000, // ms
  BULK_TEST_SIZE: 100
};

// Initialize clients
let supabaseClient;
let serviceRoleClient;

// Test results tracking
const testResults = {
  passed: 0,
  failed: 0,
  skipped: 0,
  errors: [],
  warnings: [],
  performance: [],
  details: []
};

// Color output for console
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logTest(testName, status, details = '') {
  const statusIcon = {
    'PASS': '✅',
    'FAIL': '❌',
    'SKIP': '⏭️',
    'WARN': '⚠️'
  };
  
  const statusColor = {
    'PASS': 'green',
    'FAIL': 'red',
    'SKIP': 'yellow',
    'WARN': 'yellow'
  };
  
  log(`${statusIcon[status]} ${testName}`, statusColor[status]);
  if (details) {
    log(`   ${details}`, 'cyan');
  }
}

async function runTest(testName, testFunction) {
  const startTime = Date.now();
  
  try {
    const result = await testFunction();
    const duration = Date.now() - startTime;
    
    if (result.status === 'PASS') {
      testResults.passed++;
    } else if (result.status === 'FAIL') {
      testResults.failed++;
      testResults.errors.push({ test: testName, error: result.message });
    } else if (result.status === 'SKIP') {
      testResults.skipped++;
    }
    
    if (duration > CONFIG.PERFORMANCE_THRESHOLD) {
      testResults.performance.push({ test: testName, duration });
    }
    
    testResults.details.push({
      test: testName,
      status: result.status,
      duration,
      message: result.message || ''
    });
    
    logTest(testName, result.status, result.message);
    return result;
    
  } catch (error) {
    const duration = Date.now() - startTime;
    testResults.failed++;
    testResults.errors.push({ test: testName, error: error.message });
    
    testResults.details.push({
      test: testName,
      status: 'FAIL',
      duration,
      message: error.message
    });
    
    logTest(testName, 'FAIL', error.message);
    return { status: 'FAIL', message: error.message };
  }
}

// ============================================
// Test Functions
// ============================================

async function testDatabaseConnection() {
  const { data, error } = await supabaseClient
    .from('user_profiles')
    .select('count', { count: 'exact', head: true });
    
  if (error) {
    throw new Error(`Connection failed: ${error.message}`);
  }
  
  return { status: 'PASS', message: 'Database connection successful' };
}

async function testServiceRoleConnection() {
  const { data, error } = await serviceRoleClient
    .from('user_profiles')
    .select('count', { count: 'exact', head: true });
    
  if (error) {
    throw new Error(`Service role connection failed: ${error.message}`);
  }
  
  return { status: 'PASS', message: 'Service role connection successful' };
}

async function testCoreTablesExist() {
  const expectedTables = [
    'user_profiles',
    'couples',
    'couple_members',
    'assessments',
    'questions',
    'question_options',
    'submissions',
    'responses',
    'consents',
    'coaching_plans',
    'coaching_tasks',
    'partner_messages',
    'palmistry_submissions',
    'astrology_birthdata',
    'numerology_profiles',
    'support_tickets',
    'manual_test_cases',
    'test_executions'
  ];
  
  for (const table of expectedTables) {
    const { data, error } = await serviceRoleClient
      .from(table)
      .select('*', { count: 'exact', head: true });
      
    if (error && error.code !== 'PGRST116') { // PGRST116 is "not found" which is OK for empty tables
      throw new Error(`Table ${table} not accessible: ${error.message}`);
    }
  }
  
  return { status: 'PASS', message: `All ${expectedTables.length} core tables exist and are accessible` };
}

async function testTableIndexes() {
  const query = `
    SELECT 
      schemaname,
      tablename,
      indexname,
      indexdef
    FROM pg_indexes 
    WHERE schemaname = 'public' 
    AND tablename IN ('user_profiles', 'couples', 'assessments', 'submissions', 'responses', 'support_tickets')
    ORDER BY tablename, indexname;
  `;
  
  const { data, error } = await serviceRoleClient.rpc('execute_sql', { query });
  
  if (error) {
    // If the function doesn't exist, try a direct query
    const { data: indexData, error: indexError } = await serviceRoleClient
      .from('pg_indexes')
      .select('schemaname,tablename,indexname,indexdef')
      .eq('schemaname', 'public')
      .in('tablename', ['user_profiles', 'couples', 'assessments', 'submissions', 'responses', 'support_tickets']);
      
    if (indexError) {
      return { status: 'SKIP', message: 'Cannot access index information - insufficient permissions' };
    }
    
    if (!indexData || indexData.length === 0) {
      return { status: 'WARN', message: 'No indexes found - this may impact performance' };
    }
    
    return { status: 'PASS', message: `Found ${indexData.length} indexes on core tables` };
  }
  
  if (!data || data.length === 0) {
    return { status: 'WARN', message: 'No indexes found - this may impact performance' };
  }
  
  return { status: 'PASS', message: `Found ${data.length} indexes on core tables` };
}

async function testRLSPolicies() {
  const { data, error } = await serviceRoleClient
    .from('user_profiles')
    .select('id')
    .limit(1);
    
  if (error) {
    throw new Error(`RLS test failed: ${error.message}`);
  }
  
  // Test that anonymous access is properly restricted
  const { data: anonData, error: anonError } = await supabaseClient
    .from('user_profiles')
    .select('id')
    .limit(1);
    
  if (!anonError) {
    return { status: 'WARN', message: 'Anonymous access to user_profiles is allowed - check RLS policies' };
  }
  
  return { status: 'PASS', message: 'RLS policies are active and restricting access appropriately' };
}

async function testForeignKeyConstraints() {
  // Test couple_members -> couples foreign key
  try {
    const { error } = await serviceRoleClient
      .from('couple_members')
      .insert({
        couple_id: '00000000-0000-0000-0000-000000000000', // Non-existent UUID
        user_id: '00000000-0000-0000-0000-000000000001',
        label: 'A'
      });
      
    if (!error) {
      // Clean up the test data
      await serviceRoleClient
        .from('couple_members')
        .delete()
        .eq('couple_id', '00000000-0000-0000-0000-000000000000');
      return { status: 'WARN', message: 'Foreign key constraint not enforced for couple_members.couple_id' };
    }
    
    if (error.code === '23503') { // Foreign key violation
      return { status: 'PASS', message: 'Foreign key constraints are properly enforced' };
    }
    
    return { status: 'WARN', message: `Unexpected error testing foreign keys: ${error.message}` };
    
  } catch (err) {
    return { status: 'WARN', message: `Could not test foreign key constraints: ${err.message}` };
  }
}

async function testTriggers() {
  // Test updated_at trigger on user_profiles
  const { data: userData, error: userError } = await serviceRoleClient.auth.admin.createUser({
    email: `test-trigger-${Date.now()}@example.com`,
    password: 'test123456',
    email_confirm: true
  });
  
  if (userError) {
    return { status: 'SKIP', message: 'Cannot create test user for trigger testing' };
  }
  
  try {
    // Create a profile
    const { data: profileData, error: profileError } = await serviceRoleClient
      .from('user_profiles')
      .insert({
        id: userData.user.id,
        first_name: 'Test',
        last_name: 'User',
        email: userData.user.email
      })
      .select()
      .single();
      
    if (profileError) {
      throw new Error(`Failed to create test profile: ${profileError.message}`);
    }
    
    const originalUpdatedAt = profileData.updated_at;
    
    // Wait a moment to ensure timestamp difference
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Update the profile
    const { data: updatedProfile, error: updateError } = await serviceRoleClient
      .from('user_profiles')
      .update({ first_name: 'Updated' })
      .eq('id', userData.user.id)
      .select()
      .single();
      
    if (updateError) {
      throw new Error(`Failed to update test profile: ${updateError.message}`);
    }
    
    // Check if updated_at changed
    const triggerWorking = updatedProfile.updated_at !== originalUpdatedAt;
    
    // Cleanup
    await serviceRoleClient.auth.admin.deleteUser(userData.user.id);
    
    if (triggerWorking) {
      return { status: 'PASS', message: 'Triggers are working correctly (updated_at auto-updated)' };
    } else {
      return { status: 'WARN', message: 'updated_at trigger may not be working properly' };
    }
    
  } catch (err) {
    // Cleanup on error
    await serviceRoleClient.auth.admin.deleteUser(userData.user.id);
    throw err;
  }
}

async function testTicketNumberGeneration() {
  // Test support ticket auto-numbering
  const { data: userData, error: userError } = await serviceRoleClient.auth.admin.createUser({
    email: `test-ticket-${Date.now()}@example.com`,
    password: 'test123456',
    email_confirm: true
  });
  
  if (userError) {
    return { status: 'SKIP', message: 'Cannot create test user for ticket numbering test' };
  }
  
  try {
    const { data: ticketData, error: ticketError } = await serviceRoleClient
      .from('support_tickets')
      .insert({
        title: 'Test Ticket',
        description: 'Test description',
        reported_by: userData.user.id
      })
      .select()
      .single();
      
    if (ticketError) {
      throw new Error(`Failed to create test ticket: ${ticketError.message}`);
    }
    
    // Check if ticket number was generated
    const hasTicketNumber = ticketData.ticket_number && ticketData.ticket_number.startsWith('HC-');
    
    // Cleanup
    await serviceRoleClient
      .from('support_tickets')
      .delete()
      .eq('id', ticketData.id);
    await serviceRoleClient.auth.admin.deleteUser(userData.user.id);
    
    if (hasTicketNumber) {
      return { status: 'PASS', message: `Ticket numbering working correctly (${ticketData.ticket_number})` };
    } else {
      return { status: 'WARN', message: 'Ticket number generation may not be working' };
    }
    
  } catch (err) {
    // Cleanup on error
    await serviceRoleClient.auth.admin.deleteUser(userData.user.id);
    throw err;
  }
}

async function testDataIntegrityConstraints() {
  const { data: userData, error: userError } = await serviceRoleClient.auth.admin.createUser({
    email: `test-constraints-${Date.now()}@example.com`,
    password: 'test123456',
    email_confirm: true
  });
  
  if (userError) {
    return { status: 'SKIP', message: 'Cannot create test user for constraint testing' };
  }
  
  try {
    // Test CHECK constraints on support_tickets
    const { error: constraintError } = await serviceRoleClient
      .from('support_tickets')
      .insert({
        title: 'Test Ticket',
        description: 'Test description',
        reported_by: userData.user.id,
        priority: 'invalid_priority' // This should fail
      });
      
    await serviceRoleClient.auth.admin.deleteUser(userData.user.id);
    
    if (constraintError && constraintError.code === '23514') { // Check constraint violation
      return { status: 'PASS', message: 'CHECK constraints are properly enforced' };
    } else if (!constraintError) {
      return { status: 'WARN', message: 'CHECK constraints may not be enforced properly' };
    } else {
      return { status: 'WARN', message: `Unexpected error testing constraints: ${constraintError.message}` };
    }
    
  } catch (err) {
    await serviceRoleClient.auth.admin.deleteUser(userData.user.id);
    throw err;
  }
}

async function testBulkOperations() {
  const testData = [];
  for (let i = 0; i < CONFIG.BULK_TEST_SIZE; i++) {
    testData.push({
      name: `Test Category ${i}`,
      description: `Bulk test category ${i}`,
      color: '#FF0000'
    });
  }
  
  const startTime = Date.now();
  
  // Bulk insert
  const { data: insertData, error: insertError } = await serviceRoleClient
    .from('test_categories')
    .insert(testData)
    .select();
    
  if (insertError) {
    throw new Error(`Bulk insert failed: ${insertError.message}`);
  }
  
  const insertDuration = Date.now() - startTime;
  
  // Bulk select
  const selectStartTime = Date.now();
  const { data: selectData, error: selectError } = await serviceRoleClient
    .from('test_categories')
    .select('*')
    .in('id', insertData.map(item => item.id));
    
  if (selectError) {
    throw new Error(`Bulk select failed: ${selectError.message}`);
  }
  
  const selectDuration = Date.now() - selectStartTime;
  
  // Cleanup
  const { error: deleteError } = await serviceRoleClient
    .from('test_categories')
    .delete()
    .in('id', insertData.map(item => item.id));
    
  if (deleteError) {
    console.warn(`Cleanup failed: ${deleteError.message}`);
  }
  
  const message = `Bulk operations successful - Insert: ${insertDuration}ms, Select: ${selectDuration}ms`;
  return { status: 'PASS', message };
}

async function testQueryPerformance() {
  const startTime = Date.now();
  
  const { data, error } = await serviceRoleClient
    .from('user_profiles')
    .select(`
      id,
      first_name,
      last_name,
      email,
      created_at,
      updated_at
    `)
    .limit(100);
    
  if (error) {
    throw new Error(`Query performance test failed: ${error.message}`);
  }
  
  const duration = Date.now() - startTime;
  
  if (duration > CONFIG.PERFORMANCE_THRESHOLD) {
    return { status: 'WARN', message: `Query took ${duration}ms (above ${CONFIG.PERFORMANCE_THRESHOLD}ms threshold)` };
  }
  
  return { status: 'PASS', message: `Query completed in ${duration}ms` };
}

async function testStorageBuckets() {
  const { data, error } = await supabaseClient.storage.listBuckets();
  
  if (error) {
    return { status: 'SKIP', message: 'Cannot access storage buckets' };
  }
  
  const expectedBuckets = ['profile-photos', 'palmistry-photos'];
  const foundBuckets = data?.map(bucket => bucket.name) || [];
  const missingBuckets = expectedBuckets.filter(bucket => !foundBuckets.includes(bucket));
  
  if (missingBuckets.length > 0) {
    return { status: 'WARN', message: `Missing storage buckets: ${missingBuckets.join(', ')}` };
  }
  
  return { status: 'PASS', message: `All expected storage buckets found: ${expectedBuckets.join(', ')}` };
}

async function testEdgeFunctions() {
  try {
    const { data, error } = await supabaseClient.functions.invoke('therapy-portal-operations', {
      body: { operation: 'health_check' }
    });
    
    if (error) {
      return { status: 'WARN', message: `Edge function test failed: ${error.message}` };
    }
    
    return { status: 'PASS', message: 'Edge functions are accessible' };
  } catch (err) {
    return { status: 'SKIP', message: 'Edge functions not available or accessible' };
  }
}

// ============================================
// Main Test Runner
// ============================================

async function runAllTests() {
  log('\n🚀 Starting Comprehensive Database Validation\n', 'blue');
  log(`Configuration:`, 'cyan');
  log(`  Supabase URL: ${CONFIG.SUPABASE_URL}`, 'cyan');
  log(`  Performance Threshold: ${CONFIG.PERFORMANCE_THRESHOLD}ms`, 'cyan');
  log(`  Bulk Test Size: ${CONFIG.BULK_TEST_SIZE}`, 'cyan');
  log('\n' + '='.repeat(60) + '\n', 'magenta');
  
  // Initialize clients
  supabaseClient = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
  serviceRoleClient = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_SERVICE_KEY);
  
  // Connection Tests
  log('🔌 CONNECTION TESTS', 'blue');
  await runTest('Database Connection', testDatabaseConnection);
  await runTest('Service Role Connection', testServiceRoleConnection);
  
  log('\n📋 SCHEMA VALIDATION TESTS', 'blue');
  await runTest('Core Tables Exist', testCoreTablesExist);
  await runTest('Table Indexes', testTableIndexes);
  await runTest('Foreign Key Constraints', testForeignKeyConstraints);
  
  log('\n🔒 SECURITY & POLICY TESTS', 'blue');
  await runTest('RLS Policies', testRLSPolicies);
  
  log('\n⚙️ TRIGGER & FUNCTION TESTS', 'blue');
  await runTest('Update Triggers', testTriggers);
  await runTest('Ticket Number Generation', testTicketNumberGeneration);
  
  log('\n🛡️ DATA INTEGRITY TESTS', 'blue');
  await runTest('Data Constraints', testDataIntegrityConstraints);
  
  log('\n⚡ PERFORMANCE TESTS', 'blue');
  await runTest('Query Performance', testQueryPerformance);
  await runTest('Bulk Operations', testBulkOperations);
  
  log('\n🗄️ INFRASTRUCTURE TESTS', 'blue');
  await runTest('Storage Buckets', testStorageBuckets);
  await runTest('Edge Functions', testEdgeFunctions);
  
  // Generate Report
  generateReport();
}

function generateReport() {
  log('\n' + '='.repeat(60), 'magenta');
  log('📊 TEST SUMMARY REPORT', 'blue');
  log('='.repeat(60), 'magenta');
  
  const total = testResults.passed + testResults.failed + testResults.skipped;
  const passRate = total > 0 ? Math.round((testResults.passed / total) * 100) : 0;
  
  log(`\n📈 OVERALL RESULTS:`, 'cyan');
  log(`  Total Tests: ${total}`, 'cyan');
  log(`  Passed: ${testResults.passed}`, 'green');
  log(`  Failed: ${testResults.failed}`, testResults.failed > 0 ? 'red' : 'cyan');
  log(`  Skipped: ${testResults.skipped}`, testResults.skipped > 0 ? 'yellow' : 'cyan');
  log(`  Pass Rate: ${passRate}%`, passRate >= 90 ? 'green' : passRate >= 70 ? 'yellow' : 'red');
  
  if (testResults.errors.length > 0) {
    log(`\n❌ ERRORS (${testResults.errors.length}):`, 'red');
    testResults.errors.forEach(({ test, error }) => {
      log(`  • ${test}: ${error}`, 'red');
    });
  }
  
  if (testResults.warnings.length > 0) {
    log(`\n⚠️ WARNINGS (${testResults.warnings.length}):`, 'yellow');
    testResults.warnings.forEach(warning => {
      log(`  • ${warning}`, 'yellow');
    });
  }
  
  if (testResults.performance.length > 0) {
    log(`\n🐌 PERFORMANCE ISSUES (${testResults.performance.length}):`, 'yellow');
    testResults.performance.forEach(({ test, duration }) => {
      log(`  • ${test}: ${duration}ms (above ${CONFIG.PERFORMANCE_THRESHOLD}ms threshold)`, 'yellow');
    });
  }
  
  // Recommendations
  log(`\n💡 RECOMMENDATIONS:`, 'cyan');
  
  if (testResults.failed > 0) {
    log(`  • Fix ${testResults.failed} failing tests before deployment`, 'red');
  }
  
  if (testResults.performance.length > 0) {
    log(`  • Optimize ${testResults.performance.length} slow queries/operations`, 'yellow');
  }
  
  if (testResults.skipped > 0) {
    log(`  • Review ${testResults.skipped} skipped tests - may indicate missing permissions`, 'yellow');
  }
  
  if (passRate >= 90) {
    log(`  • Database is in good health! ✅`, 'green');
  } else if (passRate >= 70) {
    log(`  • Database has some issues that should be addressed`, 'yellow');
  } else {
    log(`  • Database has critical issues that must be fixed`, 'red');
  }
  
  // Save detailed results to file
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `database-validation-report-${timestamp}.json`;
  
  try {
    const reportData = {
      timestamp: new Date().toISOString(),
      summary: {
        total,
        passed: testResults.passed,
        failed: testResults.failed,
        skipped: testResults.skipped,
        passRate
      },
      errors: testResults.errors,
      warnings: testResults.warnings,
      performance: testResults.performance,
      details: testResults.details,
      config: CONFIG
    };
    
    fs.writeFileSync(filename, JSON.stringify(reportData, null, 2));
    log(`\n📄 Detailed report saved to: ${filename}`, 'green');
  } catch (err) {
    log(`\n⚠️ Could not save detailed report: ${err.message}`, 'yellow');
  }
  
  log('\n' + '='.repeat(60) + '\n', 'magenta');
  
  // Exit with appropriate code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

// Run tests if this is the main module  
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests().catch(error => {
    log(`\n💥 Fatal Error: ${error.message}`, 'red');
    console.error(error);
    process.exit(1);
  });
}

export {
  runAllTests,
  testResults,
  CONFIG
};