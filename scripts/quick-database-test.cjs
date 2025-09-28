#!/usr/bin/env node

/**
 * Quick Database Test - Post Setup Validation
 * Run this after executing the database setup scripts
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
  cyan: '\x1b[36m'
};

function log(color, message) {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function quickDatabaseTest() {
  log('cyan', '⚡ Quick Database Test - Post Setup Validation');
  log('cyan', '===============================================');

  let totalTests = 0;
  let passedTests = 0;

  // Initialize Supabase client
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  // Test 1: Database Function Test
  totalTests++;
  log('blue', '\n📋 Test 1: Database Function');
  try {
    const { data, error } = await supabase.rpc('generate_palmistry_file_path', {
      couple_id: 'cb0c3d6a-8d19-4b32-94de-bc924fa3d152',
      user_id: '34fc2bbf-c3c1-4331-ae6f-02d28d8c5c70',
      hand_type: 'left',
      file_extension: 'jpg'
    });

    if (error) {
      log('red', `❌ FAILED: ${error.message}`);
    } else {
      log('green', `✅ PASSED: ${data}`);
      passedTests++;
    }
  } catch (err) {
    log('red', `❌ FAILED: ${err.message}`);
  }

  // Test 2: Storage Buckets Test
  totalTests++;
  log('blue', '\n📋 Test 2: Storage Buckets');
  try {
    const { data: buckets, error } = await supabase.storage.listBuckets();

    if (error) {
      log('red', `❌ FAILED: ${error.message}`);
    } else {
      const bucketNames = buckets.map(b => b.name);
      log('blue', `Available buckets: ${bucketNames.join(', ')}`);

      if (bucketNames.includes('user-uploads')) {
        log('green', '✅ PASSED: user-uploads bucket exists');
        passedTests++;
      } else {
        log('red', '❌ FAILED: user-uploads bucket missing');
      }
    }
  } catch (err) {
    log('red', `❌ FAILED: ${err.message}`);
  }

  // Test 3: Quick Upload Test
  totalTests++;
  log('blue', '\n📋 Test 3: Quick Upload Test');
  try {
    const testContent = 'test content';
    const testBlob = new Blob([testContent], { type: 'text/plain' });
    const testPath = `test-${Date.now()}/test.txt`;

    const { error: uploadError } = await supabase.storage
      .from('user-uploads')
      .upload(testPath, testBlob, { upsert: true });

    if (uploadError) {
      log('red', `❌ FAILED: ${uploadError.message}`);
    } else {
      log('green', '✅ PASSED: Upload successful');

      // Clean up
      await supabase.storage
        .from('user-uploads')
        .remove([testPath]);

      passedTests++;
    }
  } catch (err) {
    log('red', `❌ FAILED: ${err.message}`);
  }

  // Results
  log('cyan', '\n🎯 QUICK TEST RESULTS');
  log('cyan', '====================');
  log('blue', `Total Tests: ${totalTests}`);
  log('green', `Passed: ${passedTests}`);
  log('red', `Failed: ${totalTests - passedTests}`);

  const successRate = Math.round((passedTests / totalTests) * 100);
  log('blue', `Success Rate: ${successRate}%`);

  if (successRate === 100) {
    log('green', '\n🎉 PERFECT: All database setup is working correctly!');
    log('green', 'Your palmistry upload functionality should now work optimally.');
  } else if (successRate >= 67) {
    log('yellow', '\n✅ GOOD: Most functionality working, minor issues remain');
  } else {
    log('red', '\n❌ ISSUES: Some database setup still needs attention');
  }

  log('cyan', '\n🏁 Quick Database Test Complete!');
  process.exit(totalTests - passedTests);
}

// Handle async execution
quickDatabaseTest().catch(error => {
  log('red', `Fatal error: ${error.message}`);
  process.exit(1);
});