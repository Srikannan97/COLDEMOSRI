#!/usr/bin/env node

/**
 * Quick Validation Test for HeartConnect Palmistry Issue
 *
 * This script tests the specific issues you encountered:
 * 1. Database function existence
 * 2. Storage bucket existence
 * 3. Basic application health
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

async function validateApplication() {
  log('cyan', '🚀 HeartConnect Quick Validation Test');
  log('cyan', '=====================================');

  let totalTests = 0;
  let passedTests = 0;
  let failedTests = 0;

  // Initialize Supabase client
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  // Test 1: Database Function Validation
  totalTests++;
  log('blue', '\n📋 Test 1: Database Function - generate_palmistry_file_path');
  log('blue', '========================================================');

  try {
    const { data, error } = await supabase.rpc('generate_palmistry_file_path', {
      couple_id: 'cb0c3d6a-8d19-4b32-94de-bc924fa3d152',
      user_id: '34fc2bbf-c3c1-4331-ae6f-02d28d8c5c70',
      hand_type: 'left',
      file_extension: 'jpg'
    });

    if (error) {
      log('red', `❌ FAILED: ${error.message}`);
      if (error.message.includes('function')) {
        log('yellow', '💡 FIX NEEDED: Run the database fix script in Supabase SQL Editor');
        log('yellow', '   File: scripts/fix-palmistry-table-structure.sql');
      }
      failedTests++;
    } else {
      log('green', `✅ PASSED: Function returned: ${data}`);

      // Validate path format
      const expectedPattern = /^[a-f0-9-]{36}\/[a-f0-9-]{36}\/palmistry\/left_palm_\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}_[a-f0-9]{8}\.jpg$/;
      if (expectedPattern.test(data)) {
        log('green', '✅ Path format is correct');
      } else {
        log('yellow', '⚠️ Path format may be incorrect');
      }

      passedTests++;
    }
  } catch (err) {
    log('red', `❌ FAILED: ${err.message}`);
    failedTests++;
  }

  // Test 2: Storage Bucket Validation
  totalTests++;
  log('blue', '\n📋 Test 2: Storage Bucket - user-uploads');
  log('blue', '========================================');

  try {
    const { data: buckets, error } = await supabase.storage.listBuckets();

    if (error) {
      log('red', `❌ FAILED: ${error.message}`);
      failedTests++;
    } else {
      const bucketNames = buckets.map(b => b.name);
      log('blue', `Available buckets: ${bucketNames.join(', ')}`);

      if (bucketNames.includes('user-uploads')) {
        log('green', '✅ PASSED: user-uploads bucket exists');
        passedTests++;
      } else {
        log('red', '❌ FAILED: user-uploads bucket not found');
        log('yellow', '💡 FIX NEEDED: Run the storage bucket creation script');
        log('yellow', '   File: scripts/create-storage-buckets.sql');
        failedTests++;
      }
    }
  } catch (err) {
    log('red', `❌ FAILED: ${err.message}`);
    failedTests++;
  }

  // Test 3: File Upload Test
  totalTests++;
  log('blue', '\n📋 Test 3: File Upload Test');
  log('blue', '===========================');

  try {
    // Create a test blob
    const testContent = 'test file content for palmistry upload';
    const testBlob = new Blob([testContent], { type: 'text/plain' });

    // Generate a test file path
    const testPath = `test-${Date.now()}/palmistry/test_palm.txt`;

    const { error: uploadError } = await supabase.storage
      .from('user-uploads')
      .upload(testPath, testBlob, { upsert: true });

    if (uploadError) {
      log('red', `❌ FAILED: ${uploadError.message}`);

      if (uploadError.message.includes('Bucket not found')) {
        log('yellow', '💡 FIX NEEDED: Create the user-uploads bucket');
        log('yellow', '   Run: scripts/create-storage-buckets.sql');
      }

      failedTests++;
    } else {
      log('green', '✅ PASSED: File upload successful');

      // Clean up test file
      await supabase.storage
        .from('user-uploads')
        .remove([testPath]);

      passedTests++;
    }
  } catch (err) {
    log('red', `❌ FAILED: ${err.message}`);
    failedTests++;
  }

  // Test 4: Fallback Function Test
  totalTests++;
  log('blue', '\n📋 Test 4: Fallback Function - generate_user_file_path');
  log('blue', '====================================================');

  try {
    const { data, error } = await supabase.rpc('generate_user_file_path', {
      user_id: '34fc2bbf-c3c1-4331-ae6f-02d28d8c5c70',
      file_type: 'palmistry',
      file_extension: 'jpg'
    });

    if (error) {
      log('red', `❌ FAILED: ${error.message}`);
      failedTests++;
    } else {
      log('green', `✅ PASSED: Fallback function returned: ${data}`);
      passedTests++;
    }
  } catch (err) {
    log('red', `❌ FAILED: ${err.message}`);
    failedTests++;
  }

  // Test 5: Table Structure Validation
  totalTests++;
  log('blue', '\n📋 Test 5: Table Structure - palmistry_analysis');
  log('blue', '================================================');

  try {
    const { data: columns, error } = await supabase
      .from('information_schema.columns')
      .select('column_name')
      .eq('table_name', 'palmistry_analysis');

    if (error) {
      log('red', `❌ FAILED: ${error.message}`);
      failedTests++;
    } else {
      const columnNames = columns.map(col => col.column_name);
      const requiredColumns = [
        'couple_id',
        'user_id',
        'left_palm_image_url',
        'right_palm_image_url',
        'left_palm_file_path',
        'right_palm_file_path'
      ];

      const missingColumns = requiredColumns.filter(col => !columnNames.includes(col));

      if (missingColumns.length === 0) {
        log('green', '✅ PASSED: All required columns exist');
        log('blue', `Available columns: ${columnNames.join(', ')}`);
        passedTests++;
      } else {
        log('red', `❌ FAILED: Missing columns: ${missingColumns.join(', ')}`);
        log('yellow', '💡 FIX NEEDED: Run the table structure fix script');
        log('yellow', '   File: scripts/fix-palmistry-table-structure.sql');
        failedTests++;
      }
    }
  } catch (err) {
    log('red', `❌ FAILED: ${err.message}`);
    failedTests++;
  }

  // Generate Final Report
  log('cyan', '\n🎯 VALIDATION RESULTS');
  log('cyan', '=====================');
  log('blue', `Total Tests: ${totalTests}`);
  log('green', `Passed: ${passedTests}`);
  log('red', `Failed: ${failedTests}`);

  const successRate = Math.round((passedTests / totalTests) * 100);
  log('blue', `Success Rate: ${successRate}%`);

  if (successRate >= 90) {
    log('green', '\n🎉 EXCELLENT: Palmistry functionality should work correctly!');
  } else if (successRate >= 80) {
    log('green', '\n✅ GOOD: Minor issues remain but core functionality should work');
  } else if (successRate >= 60) {
    log('yellow', '\n⚠️ MODERATE: Some critical issues need to be fixed');
  } else {
    log('red', '\n❌ CRITICAL: Major issues detected - palmistry upload will fail');
  }

  // Action Plan
  if (failedTests > 0) {
    log('cyan', '\n📋 ACTION PLAN');
    log('cyan', '===============');
    log('yellow', '1. Run the database scripts in Supabase SQL Editor:');
    log('yellow', '   - scripts/fix-palmistry-table-structure.sql');
    log('yellow', '   - scripts/create-storage-buckets.sql');
    log('yellow', '2. After running scripts, test palmistry upload manually');
    log('yellow', '3. Re-run this validation script to confirm fixes');
  }

  log('cyan', '\n🏁 Validation Complete!');

  // Exit with appropriate code
  process.exit(failedTests > 0 ? 1 : 0);
}

// Handle async execution
validateApplication().catch(error => {
  log('red', `Fatal error: ${error.message}`);
  process.exit(1);
});