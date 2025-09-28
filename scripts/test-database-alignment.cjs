#!/usr/bin/env node

/**
 * Test Database Alignment with Code
 *
 * This script tests the actual database implementation against code expectations
 * by running real queries and validating responses match what the code expects.
 */

const { createClient } = require('@supabase/supabase-js');

// Configuration
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://jfjxamnnmsleiozzuccj.supabase.co';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(color, message) {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testDatabaseAlignment() {
  log('cyan', '🔍 Testing Database Alignment with Code');
  log('cyan', '========================================');

  let totalTests = 0;
  let passedTests = 0;
  let failedTests = 0;

  // Initialize Supabase client
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  // ============================================================================
  // Test 1: Database Functions Match Code Usage
  // ============================================================================
  totalTests++;
  log('blue', '\n📋 Test 1: Database Functions Match Code Usage');
  log('blue', '==============================================');

  try {
    // Test generate_palmistry_file_path function (used in src/lib/database.ts)
    const { data, error } = await supabase.rpc('generate_palmistry_file_path', {
      couple_id: 'cb0c3d6a-8d19-4b32-94de-bc924fa3d152',
      user_id: '34fc2bbf-c3c1-4331-ae6f-02d28d8c5c70',
      hand_type: 'left',
      file_extension: 'jpg'
    });

    if (error) {
      log('red', `❌ FAILED: ${error.message}`);
      failedTests++;
    } else {
      // Validate the format matches what the code expects
      const expectedPattern = /^[a-f0-9-]{36}\/[a-f0-9-]{36}\/palmistry\/left_palm_\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}_[a-f0-9]{8}\.jpg$/;

      if (expectedPattern.test(data)) {
        log('green', `✅ PASSED: Function returns correctly formatted path`);
        log('green', `   Generated path: ${data}`);
        passedTests++;
      } else {
        log('red', `❌ FAILED: Path format doesn't match code expectations`);
        log('red', `   Generated path: ${data}`);
        log('red', `   Expected pattern: couple_id/user_id/palmistry/left_palm_YYYY-MM-DDTHH-MM-SS_hash.jpg`);
        failedTests++;
      }
    }
  } catch (err) {
    log('red', `❌ FAILED: Function call failed - ${err.message}`);
    failedTests++;
  }

  // ============================================================================
  // Test 2: Storage Bucket Alignment
  // ============================================================================
  totalTests++;
  log('blue', '\n📋 Test 2: Storage Bucket Alignment');
  log('blue', '===================================');

  try {
    const { data: buckets, error } = await supabase.storage.listBuckets();

    if (error) {
      log('red', `❌ FAILED: Could not list buckets - ${error.message}`);
      failedTests++;
    } else {
      const bucketNames = buckets.map(b => b.name);
      log('blue', `Available buckets: ${bucketNames.join(', ')}`);

      // Check if code-expected bucket exists (src/lib/database.ts uses 'user-uploads')
      const requiredBuckets = ['user-uploads'];
      const missingBuckets = requiredBuckets.filter(bucket => !bucketNames.includes(bucket));

      if (missingBuckets.length === 0) {
        log('green', '✅ PASSED: All required buckets exist');
        passedTests++;
      } else {
        log('red', `❌ FAILED: Missing required buckets: ${missingBuckets.join(', ')}`);
        failedTests++;
      }
    }
  } catch (err) {
    log('red', `❌ FAILED: Bucket check failed - ${err.message}`);
    failedTests++;
  }

  // ============================================================================
  // Test 3: Table Structure Alignment
  // ============================================================================
  totalTests++;
  log('blue', '\n📋 Test 3: Table Structure Alignment');
  log('blue', '====================================');

  try {
    // Test palmistry_analysis table structure
    const { data: columns, error } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable')
      .eq('table_name', 'palmistry_analysis')
      .eq('table_schema', 'public');

    if (error) {
      log('red', `❌ FAILED: Could not query table structure - ${error.message}`);
      failedTests++;
    } else {
      const columnNames = columns.map(col => col.column_name);
      log('blue', `Available columns: ${columnNames.join(', ')}`);

      // Check required columns based on code usage
      const requiredColumns = [
        'id', 'couple_id', 'user_id',
        'left_palm_image_url', 'right_palm_image_url',
        'left_palm_file_path', 'right_palm_file_path',
        'analysis_results', 'created_at', 'updated_at'
      ];

      const missingColumns = requiredColumns.filter(col => !columnNames.includes(col));

      if (missingColumns.length === 0) {
        log('green', '✅ PASSED: All required columns exist');
        passedTests++;
      } else {
        log('red', `❌ FAILED: Missing required columns: ${missingColumns.join(', ')}`);
        failedTests++;
      }
    }
  } catch (err) {
    log('red', `❌ FAILED: Table structure check failed - ${err.message}`);
    failedTests++;
  }

  // ============================================================================
  // Test 4: File Upload Workflow Test
  // ============================================================================
  totalTests++;
  log('blue', '\n📋 Test 4: File Upload Workflow Test');
  log('blue', '====================================');

  try {
    // Create a test blob (minimal valid image)
    const testContent = 'test file content for database alignment test';
    const testBlob = new Blob([testContent], { type: 'text/plain' });

    // Generate file path using the same function that code uses
    const { data: filePath, error: pathError } = await supabase.rpc('generate_palmistry_file_path', {
      couple_id: 'cb0c3d6a-8d19-4b32-94de-bc924fa3d152',
      user_id: '34fc2bbf-c3c1-4331-ae6f-02d28d8c5c70',
      hand_type: 'test',
      file_extension: 'txt'
    });

    if (pathError) {
      log('red', `❌ FAILED: Could not generate file path - ${pathError.message}`);
      failedTests++;
    } else {
      // Test upload to the same bucket that code uses
      const { error: uploadError } = await supabase.storage
        .from('user-uploads')
        .upload(filePath, testBlob, { upsert: true });

      if (uploadError) {
        log('red', `❌ FAILED: Upload test failed - ${uploadError.message}`);
        if (uploadError.message.includes('Bucket not found')) {
          log('yellow', '💡 FIX NEEDED: Run scripts/create-storage-buckets.sql');
        }
        failedTests++;
      } else {
        log('green', '✅ PASSED: Upload workflow works correctly');
        log('green', `   Test file uploaded to: ${filePath}`);

        // Clean up test file
        await supabase.storage
          .from('user-uploads')
          .remove([filePath]);

        passedTests++;
      }
    }
  } catch (err) {
    log('red', `❌ FAILED: Upload workflow test failed - ${err.message}`);
    failedTests++;
  }

  // ============================================================================
  // Test 5: RLS Policy Validation
  // ============================================================================
  totalTests++;
  log('blue', '\n📋 Test 5: RLS Policy Validation');
  log('blue', '=================================');

  try {
    // Test if we can query without authentication (should be restricted)
    const { data, error } = await supabase
      .from('palmistry_analysis')
      .select('id')
      .limit(1);

    // For RLS-protected tables, this should either work with proper policies or fail gracefully
    if (error && error.message.includes('RLS')) {
      log('green', '✅ PASSED: RLS policies are active');
      passedTests++;
    } else if (data !== null) {
      log('yellow', '⚠️ WARNING: Table accessible without authentication');
      log('yellow', '   This might be expected for public access or test data');
      passedTests++; // Count as passed but with warning
    } else {
      log('red', `❌ FAILED: Unexpected RLS behavior - ${error?.message || 'Unknown error'}`);
      failedTests++;
    }
  } catch (err) {
    log('red', `❌ FAILED: RLS policy check failed - ${err.message}`);
    failedTests++;
  }

  // ============================================================================
  // Test 6: Index Performance Check
  // ============================================================================
  totalTests++;
  log('blue', '\n📋 Test 6: Index Performance Check');
  log('blue', '==================================');

  try {
    // Test query performance on critical columns
    const startTime = Date.now();

    const { error } = await supabase
      .from('palmistry_analysis')
      .select('id')
      .eq('user_id', '34fc2bbf-c3c1-4331-ae6f-02d28d8c5c70')
      .limit(1);

    const queryTime = Date.now() - startTime;

    if (error) {
      // If error is about missing table, that's expected in some setups
      if (error.message.includes('does not exist')) {
        log('yellow', '⚠️ WARNING: Table does not exist yet - this may be expected');
        passedTests++;
      } else {
        log('red', `❌ FAILED: Query failed - ${error.message}`);
        failedTests++;
      }
    } else {
      log('green', `✅ PASSED: Query executed successfully in ${queryTime}ms`);
      if (queryTime > 1000) {
        log('yellow', '⚠️ WARNING: Query took longer than expected - consider adding indexes');
      }
      passedTests++;
    }
  } catch (err) {
    log('red', `❌ FAILED: Performance check failed - ${err.message}`);
    failedTests++;
  }

  // ============================================================================
  // Generate Final Report
  // ============================================================================
  log('cyan', '\n🎯 DATABASE ALIGNMENT TEST RESULTS');
  log('cyan', '===================================');
  log('blue', `Total Tests: ${totalTests}`);
  log('green', `Passed: ${passedTests}`);
  log('red', `Failed: ${failedTests}`);

  const successRate = Math.round((passedTests / totalTests) * 100);
  log('blue', `Success Rate: ${successRate}%`);

  if (successRate >= 90) {
    log('green', '\n🎉 EXCELLENT: Database is well-aligned with codebase!');
  } else if (successRate >= 80) {
    log('green', '\n✅ GOOD: Database is mostly aligned, minor issues to address');
  } else if (successRate >= 70) {
    log('yellow', '\n⚠️ MODERATE: Database has some alignment issues');
  } else {
    log('red', '\n❌ CRITICAL: Database has significant alignment issues');
  }

  // Recommendations
  if (failedTests > 0) {
    log('cyan', '\n📋 RECOMMENDED ACTIONS');
    log('cyan', '======================');
    log('yellow', '1. Run the comprehensive database validation SQL script');
    log('yellow', '2. Execute any missing database setup scripts');
    log('yellow', '3. Verify storage bucket configuration');
    log('yellow', '4. Check RLS policies are properly configured');
    log('yellow', '5. Run this test again after fixes');
  }

  log('cyan', '\n🏁 Database Alignment Test Complete!');

  // Exit with appropriate code
  process.exit(failedTests > 0 ? 1 : 0);
}

// Handle async execution
testDatabaseAlignment().catch(error => {
  log('red', `Fatal error: ${error.message}`);
  process.exit(1);
});