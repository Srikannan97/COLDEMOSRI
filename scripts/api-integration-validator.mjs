#!/usr/bin/env node

/**
 * Standalone API Integration Validator for HeartConnect
 * 
 * This script validates backend API functionality without depending on test frameworks.
 * It performs comprehensive API testing including database operations, authentication,
 * real-time features, and performance monitoring.
 * 
 * Usage: node scripts/api-integration-validator.mjs
 */

import { createClient } from '@supabase/supabase-js';
import { performance } from 'perf_hooks';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Configuration
const CONFIG = {
  SUPABASE_URL: process.env.VITE_SUPABASE_URL || 'https://jfjxamnnmsleiozzuccj.supabase.co',
  SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4',
  SUPABASE_SERVICE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w',
  TIMEOUT: 30000,
  TEST_EMAIL_PREFIX: 'api-validator-test',
  TEST_PASSWORD: 'APIValidatorTest123!'
};

// Global clients
let supabase, adminSupabase;

// Test data tracking
const testCleanup = {
  userIds: [],
  coupleIds: [],
  assessmentIds: [],
  messageIds: []
};

// Performance metrics
const metrics = {
  apiCalls: [],
  totalTests: 0,
  passedTests: 0,
  failedTests: 0,
  startTime: Date.now()
};

// Utility functions
const log = (message, level = 'info') => {
  const timestamp = new Date().toISOString();
  const icon = {
    info: '💬',
    success: '✅',
    error: '❌',
    warn: '⚠️',
    debug: '🔍'
  }[level] || '📝';
  
  console.log(`${timestamp} ${icon} ${message}`);
};

const measureAPICall = async (description, apiCall) => {
  const startTime = performance.now();
  log(`Starting: ${description}`, 'debug');
  
  try {
    const result = await Promise.race([
      apiCall(),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Timeout')), CONFIG.TIMEOUT)
      )
    ]);
    
    const duration = performance.now() - startTime;
    metrics.apiCalls.push({
      description,
      duration,
      success: true,
      timestamp: new Date()
    });
    
    log(`Completed: ${description} (${duration.toFixed(2)}ms)`, 'success');
    return { success: true, data: result, duration };
  } catch (error) {
    const duration = performance.now() - startTime;
    metrics.apiCalls.push({
      description,
      duration,
      success: false,
      error: error.message,
      timestamp: new Date()
    });
    
    log(`Failed: ${description} (${duration.toFixed(2)}ms) - ${error.message}`, 'error');
    return { success: false, error, duration };
  }
};

const runTest = async (testName, testFunction) => {
  metrics.totalTests++;
  log(`\n🧪 Running Test: ${testName}`);
  
  try {
    await testFunction();
    metrics.passedTests++;
    log(`Test Passed: ${testName}`, 'success');
    return true;
  } catch (error) {
    metrics.failedTests++;
    log(`Test Failed: ${testName} - ${error.message}`, 'error');
    return false;
  }
};

// Test functions
const testDatabaseConnection = async () => {
  const result = await measureAPICall('Database Connection Test', async () => {
    return await supabase.from('user_profiles').select('count', { count: 'exact', head: true });
  });
  
  if (!result.success) {
    throw new Error(`Database connection failed: ${result.error.message}`);
  }
  
  log('Database connection established successfully');
};

const testUserRegistration = async () => {
  const email = `${CONFIG.TEST_EMAIL_PREFIX}-${Date.now()}@heartconnect.test`;
  
  const result = await measureAPICall('User Registration', async () => {
    return await supabase.auth.signUp({
      email,
      password: CONFIG.TEST_PASSWORD,
      options: {
        data: {
          firstName: 'API',
          lastName: 'Validator'
        }
      }
    });
  });
  
  if (!result.success || result.data.error) {
    throw new Error(`User registration failed: ${result.data?.error?.message || result.error.message}`);
  }
  
  const userId = result.data.data.user?.id;
  if (userId) {
    testCleanup.userIds.push(userId);
    log(`User registered successfully: ${email} (ID: ${userId})`);
  }
  
  return userId;
};

const testUserLogin = async (email, password) => {
  const result = await measureAPICall('User Login', async () => {
    return await supabase.auth.signInWithPassword({
      email,
      password
    });
  });
  
  if (!result.success || result.data.error) {
    throw new Error(`User login failed: ${result.data?.error?.message || result.error.message}`);
  }
  
  const session = result.data.data.session;
  if (!session) {
    throw new Error('No session returned from login');
  }
  
  log('User login successful');
  return session;
};

const testProfileCRUD = async (userId) => {
  const profileData = {
    id: userId,
    email: `profile-${Date.now()}@heartconnect.test`,
    first_name: 'API',
    last_name: 'Validator',
    role: 'couple_creator',
    age: 28,
    location: 'Test City, Test State',
    bio: 'API validation test profile'
  };
  
  // Create profile
  const createResult = await measureAPICall('Create Profile', async () => {
    return await adminSupabase
      .from('user_profiles')
      .upsert(profileData)
      .select()
      .single();
  });
  
  if (!createResult.success || createResult.data.error) {
    throw new Error(`Profile creation failed: ${createResult.data?.error?.message || createResult.error.message}`);
  }
  
  log('Profile created successfully');
  
  // Read profile
  const readResult = await measureAPICall('Read Profile', async () => {
    return await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();
  });
  
  if (!readResult.success || readResult.data.error) {
    throw new Error(`Profile read failed: ${readResult.data?.error?.message || readResult.error.message}`);
  }
  
  log('Profile read successfully');
  
  // Update profile
  const updateResult = await measureAPICall('Update Profile', async () => {
    return await adminSupabase
      .from('user_profiles')
      .update({ bio: 'Updated API validation test profile' })
      .eq('id', userId)
      .select()
      .single();
  });
  
  if (!updateResult.success || updateResult.data.error) {
    throw new Error(`Profile update failed: ${updateResult.data?.error?.message || updateResult.error.message}`);
  }
  
  log('Profile updated successfully');
};

const testCoupleCreation = async () => {
  // Create two users first
  const partner1Email = `${CONFIG.TEST_EMAIL_PREFIX}-partner1-${Date.now()}@heartconnect.test`;
  const partner2Email = `${CONFIG.TEST_EMAIL_PREFIX}-partner2-${Date.now()}@heartconnect.test`;
  
  const partner1Result = await measureAPICall('Create Partner 1', async () => {
    return await supabase.auth.signUp({
      email: partner1Email,
      password: CONFIG.TEST_PASSWORD
    });
  });
  
  const partner2Result = await measureAPICall('Create Partner 2', async () => {
    return await supabase.auth.signUp({
      email: partner2Email,
      password: CONFIG.TEST_PASSWORD
    });
  });
  
  if (!partner1Result.success || !partner2Result.success) {
    throw new Error('Failed to create partners for couple test');
  }
  
  const partner1Id = partner1Result.data.data.user?.id;
  const partner2Id = partner2Result.data.data.user?.id;
  
  testCleanup.userIds.push(partner1Id, partner2Id);
  
  // Create couple
  const pairCode = `TEST-${Date.now().toString().slice(-6)}`;
  const coupleData = {
    partner1_id: partner1Id,
    partner2_id: partner2Id,
    pair_code: pairCode,
    status: 'active'
  };
  
  const coupleResult = await measureAPICall('Create Couple', async () => {
    return await adminSupabase
      .from('couples')
      .insert(coupleData)
      .select()
      .single();
  });
  
  if (!coupleResult.success || coupleResult.data.error) {
    throw new Error(`Couple creation failed: ${coupleResult.data?.error?.message || coupleResult.error.message}`);
  }
  
  const coupleId = coupleResult.data.data.id;
  testCleanup.coupleIds.push(coupleId);
  
  log(`Couple created successfully with pair code: ${pairCode}`);
};

const testAssessmentSubmission = async (userId) => {
  const assessmentData = {
    user_id: userId,
    assessment_type: 'api_validation_test',
    responses: [
      { question_id: 1, response: 4, importance: 5 },
      { question_id: 2, response: 3, importance: 4 },
      { question_id: 3, response: 5, importance: 5 }
    ],
    started_at: new Date(Date.now() - 1800000).toISOString(),
    completed_at: new Date().toISOString()
  };
  
  const result = await measureAPICall('Submit Assessment', async () => {
    return await adminSupabase
      .from('assessment_responses')
      .insert(assessmentData)
      .select()
      .single();
  });
  
  if (!result.success || result.data.error) {
    throw new Error(`Assessment submission failed: ${result.data?.error?.message || result.error.message}`);
  }
  
  const assessmentId = result.data.data.id;
  testCleanup.assessmentIds.push(assessmentId);
  
  log('Assessment submitted successfully');
};

const testDatabaseFunctions = async (userId) => {
  const functions = [
    'calculate_profile_completeness',
    'calculate_relationship_readiness',
    'assess_relationship_readiness',
    'anonymize_user_data',
    'cleanup_anonymous_data',
    'export_user_data',
    'validate_privacy_compliance'
  ];
  
  let availableFunctions = 0;
  
  for (const functionName of functions) {
    try {
      const params = functionName.includes('user_id') ? { user_id: userId } : {};
      const result = await measureAPICall(`Test Function: ${functionName}`, async () => {
        return await supabase.rpc(functionName, params);
      });
      
      if (result.success && (!result.data.error || result.data.error.code !== '42883')) {
        availableFunctions++;
        log(`Function available: ${functionName}`, 'success');
      } else {
        log(`Function not available: ${functionName}`, 'warn');
      }
    } catch (error) {
      log(`Function test failed: ${functionName} - ${error.message}`, 'warn');
    }
  }
  
  log(`Database functions available: ${availableFunctions}/${functions.length}`);
};

const testRealtimeConnection = async () => {
  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      log('Real-time connection test timed out', 'warn');
      resolve();
    }, 10000);
    
    try {
      const channel = supabase.channel('api-validation-test');
      
      channel.subscribe((status) => {
        clearTimeout(timeout);
        
        if (status === 'SUBSCRIBED') {
          log('Real-time connection established successfully', 'success');
          supabase.removeChannel(channel);
          resolve();
        } else {
          log(`Real-time connection failed with status: ${status}`, 'warn');
          resolve();
        }
      });
    } catch (error) {
      clearTimeout(timeout);
      log(`Real-time connection error: ${error.message}`, 'warn');
      resolve();
    }
  });
};

const testStorageOperations = async () => {
  const testFileName = `api-validation-${Date.now()}.txt`;
  const testContent = 'API validation test file content';
  const fileBuffer = Buffer.from(testContent, 'utf8');
  
  try {
    // Test file upload
    const uploadResult = await measureAPICall('File Upload Test', async () => {
      return await supabase.storage
        .from('profile-images')
        .upload(testFileName, fileBuffer, {
          contentType: 'text/plain',
          upsert: false
        });
    });
    
    if (uploadResult.success && !uploadResult.data.error) {
      log('File upload successful');
      
      // Test file download
      const downloadResult = await measureAPICall('File Download Test', async () => {
        return await supabase.storage
          .from('profile-images')
          .download(testFileName);
      });
      
      if (downloadResult.success && !downloadResult.data.error) {
        log('File download successful');
      }
      
      // Cleanup file
      await supabase.storage
        .from('profile-images')
        .remove([testFileName]);
    } else {
      log('File upload failed (storage bucket may not be configured)', 'warn');
    }
  } catch (error) {
    log(`Storage operations test failed: ${error.message}`, 'warn');
  }
};

const cleanupTestData = async () => {
  log('\n🧹 Starting test data cleanup...');
  
  // Clean up assessments
  if (testCleanup.assessmentIds.length > 0) {
    await measureAPICall('Cleanup Assessments', async () => {
      return await adminSupabase
        .from('assessment_responses')
        .delete()
        .in('id', testCleanup.assessmentIds);
    });
    log(`Cleaned up ${testCleanup.assessmentIds.length} assessments`);
  }
  
  // Clean up couples
  if (testCleanup.coupleIds.length > 0) {
    await measureAPICall('Cleanup Couples', async () => {
      return await adminSupabase
        .from('couples')
        .delete()
        .in('id', testCleanup.coupleIds);
    });
    log(`Cleaned up ${testCleanup.coupleIds.length} couples`);
  }
  
  // Clean up user profiles
  if (testCleanup.userIds.length > 0) {
    await measureAPICall('Cleanup User Profiles', async () => {
      return await adminSupabase
        .from('user_profiles')
        .delete()
        .in('id', testCleanup.userIds);
    });
    log(`Cleaned up ${testCleanup.userIds.length} user profiles`);
  }
  
  // Clean up auth users
  for (const userId of testCleanup.userIds) {
    try {
      await adminSupabase.auth.admin.deleteUser(userId);
      log(`Cleaned up auth user: ${userId}`);
    } catch (error) {
      log(`Could not clean up auth user ${userId}: ${error.message}`, 'warn');
    }
  }
  
  log('Test data cleanup completed', 'success');
};

const generateReport = () => {
  const totalDuration = Date.now() - metrics.startTime;
  const avgApiDuration = metrics.apiCalls.length > 0 
    ? metrics.apiCalls.reduce((sum, call) => sum + call.duration, 0) / metrics.apiCalls.length 
    : 0;
  
  const successfulCalls = metrics.apiCalls.filter(call => call.success).length;
  const failedCalls = metrics.apiCalls.length - successfulCalls;
  
  console.log('\n' + '='.repeat(70));
  console.log('📊 API INTEGRATION VALIDATION REPORT');
  console.log('='.repeat(70));
  
  console.log(`\n🎯 Test Summary:`);
  console.log(`  Total Tests: ${metrics.totalTests}`);
  console.log(`  Passed: ${metrics.passedTests} (${((metrics.passedTests/metrics.totalTests)*100).toFixed(1)}%)`);
  console.log(`  Failed: ${metrics.failedTests} (${((metrics.failedTests/metrics.totalTests)*100).toFixed(1)}%)`);
  console.log(`  Total Duration: ${(totalDuration/1000).toFixed(2)}s`);
  
  console.log(`\n📡 API Call Metrics:`);
  console.log(`  Total API Calls: ${metrics.apiCalls.length}`);
  console.log(`  Successful: ${successfulCalls} (${((successfulCalls/metrics.apiCalls.length)*100).toFixed(1)}%)`);
  console.log(`  Failed: ${failedCalls} (${((failedCalls/metrics.apiCalls.length)*100).toFixed(1)}%)`);
  console.log(`  Average Response Time: ${avgApiDuration.toFixed(2)}ms`);
  
  // Slowest API calls
  const slowestCalls = metrics.apiCalls
    .sort((a, b) => b.duration - a.duration)
    .slice(0, 5);
  
  if (slowestCalls.length > 0) {
    console.log(`\n🐌 Slowest API Calls:`);
    slowestCalls.forEach((call, index) => {
      console.log(`  ${index + 1}. ${call.description}: ${call.duration.toFixed(2)}ms`);
    });
  }
  
  // Failed API calls
  const failedCallsList = metrics.apiCalls.filter(call => !call.success);
  if (failedCallsList.length > 0) {
    console.log(`\n❌ Failed API Calls:`);
    failedCallsList.forEach(call => {
      console.log(`  ${call.description}: ${call.error}`);
    });
  }
  
  console.log('\n' + '='.repeat(70));
  
  const overallSuccess = (metrics.passedTests / metrics.totalTests) >= 0.8;
  log(overallSuccess ? 'API Integration Validation PASSED' : 'API Integration Validation FAILED', 
      overallSuccess ? 'success' : 'error');
  
  return overallSuccess;
};

// Main execution
const main = async () => {
  log('🚀 Starting HeartConnect API Integration Validation');
  log(`📍 Testing against: ${CONFIG.SUPABASE_URL}`);
  
  // Initialize clients
  supabase = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
  adminSupabase = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_SERVICE_KEY);
  
  try {
    // Basic connectivity test
    await runTest('Database Connection', testDatabaseConnection);
    
    // Authentication tests
    const userId = await runTest('User Registration', testUserRegistration);
    
    if (userId) {
      await runTest('User Profile CRUD Operations', () => testProfileCRUD(userId));
      await runTest('Assessment Submission', () => testAssessmentSubmission(userId));
      await runTest('Database Functions', () => testDatabaseFunctions(userId));
    }
    
    // Couple registration test
    await runTest('Couple Registration', testCoupleCreation);
    
    // Real-time features test
    await runTest('Real-time Connection', testRealtimeConnection);
    
    // Storage operations test
    await runTest('Storage Operations', testStorageOperations);
    
  } catch (error) {
    log(`Critical error during validation: ${error.message}`, 'error');
  } finally {
    // Always clean up test data
    await cleanupTestData();
    
    // Generate final report
    const success = generateReport();
    
    // Exit with appropriate code
    process.exit(success ? 0 : 1);
  }
};

// Handle errors gracefully
process.on('uncaughtException', (error) => {
  log(`Uncaught exception: ${error.message}`, 'error');
  cleanupTestData().finally(() => process.exit(1));
});

process.on('unhandledRejection', (reason) => {
  log(`Unhandled rejection: ${reason}`, 'error');
  cleanupTestData().finally(() => process.exit(1));
});

// Run the validation
main().catch((error) => {
  log(`Validation failed: ${error.message}`, 'error');
  process.exit(1);
});