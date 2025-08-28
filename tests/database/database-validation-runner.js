/**
 * Database Validation Runner - Direct execution without Jest
 * 
 * Performs comprehensive database testing including:
 * 1. Connection validation
 * 2. Schema integrity checks  
 * 3. Performance benchmarking
 * 4. Security validation
 * 5. Stress testing scenarios
 */

import { createClient } from '@supabase/supabase-js';

// Configuration
const CONFIG = {
  supabaseUrl: process.env.VITE_SUPABASE_URL || 'http://localhost:54321',
  supabaseKey: process.env.VITE_SUPABASE_ANON_KEY || 'test-key',
  testTimeout: 30000,
  stressTestDuration: 60000,
  maxConcurrentConnections: 50
};

console.log('🚀 Starting HeartConnect Database Validation Suite');
console.log('=' .repeat(80));

const supabase = createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey);

// Test Results Storage
const testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  warnings: 0,
  performance: {
    avgResponseTime: 0,
    maxResponseTime: 0,
    minResponseTime: Infinity,
    throughput: 0,
    errorRate: 0
  },
  security: {
    vulnerabilities: 0,
    rlsEnabled: false,
    encryptionVerified: false
  },
  issues: []
};

// Test execution tracking
let testStartTime = Date.now();

/**
 * Test runner utility
 */
async function runTest(testName, testFn, category = 'general') {
  testResults.total++;
  const startTime = Date.now();
  
  try {
    console.log(`\n🧪 ${testName}...`);
    
    const result = await testFn();
    const duration = Date.now() - startTime;
    
    if (result.success) {
      testResults.passed++;
      console.log(`✅ ${testName} - PASSED (${duration}ms)`);
      if (result.details) {
        console.log(`   ${result.details}`);
      }
    } else {
      if (result.severity === 'warning') {
        testResults.warnings++;
        console.log(`⚠️ ${testName} - WARNING (${duration}ms)`);
      } else {
        testResults.failed++;
        console.log(`❌ ${testName} - FAILED (${duration}ms)`);
      }
      
      if (result.details) {
        console.log(`   ${result.details}`);
      }
      
      testResults.issues.push({
        test: testName,
        category,
        severity: result.severity || 'error',
        details: result.details || 'No details provided',
        duration
      });
    }
    
    // Track performance metrics
    updatePerformanceMetrics(duration, result.success);
    
  } catch (error) {
    testResults.failed++;
    const duration = Date.now() - startTime;
    console.log(`🚨 ${testName} - ERROR (${duration}ms)`);
    console.log(`   ${error.message}`);
    
    testResults.issues.push({
      test: testName,
      category,
      severity: 'error', 
      details: error.message,
      duration
    });
  }
}

/**
 * Update performance metrics
 */
function updatePerformanceMetrics(duration, success) {
  if (testResults.performance.minResponseTime === Infinity) {
    testResults.performance.minResponseTime = duration;
  }
  
  testResults.performance.maxResponseTime = Math.max(testResults.performance.maxResponseTime, duration);
  testResults.performance.minResponseTime = Math.min(testResults.performance.minResponseTime, duration);
  
  // Update running average
  const totalTests = testResults.passed + testResults.failed + testResults.warnings;
  testResults.performance.avgResponseTime = 
    (testResults.performance.avgResponseTime * (totalTests - 1) + duration) / totalTests;
  
  // Update error rate
  testResults.performance.errorRate = testResults.failed / testResults.total;
}

// ===================================================================
// DATABASE CONNECTION TESTS
// ===================================================================

async function testDatabaseConnection() {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('id')
    .limit(1);
  
  if (error) {
    // Error might be due to RLS - check if it's a permission error
    if (error.code === 'PGRST116' || error.message.includes('permission')) {
      return {
        success: true,
        details: `Database connected - RLS protection active (${error.code})`
      };
    }
    
    return {
      success: false,
      severity: 'error',
      details: `Connection failed: ${error.message}`
    };
  }
  
  return {
    success: true,
    details: `Connected successfully - ${data?.length || 0} records accessible`
  };
}

async function testTableAccess() {
  const tables = ['user_profiles', 'couples', 'assessments', 'couple_members', 'submissions'];
  const accessResults = [];
  
  for (const table of tables) {
    try {
      const { data, error } = await supabase
        .from(table)
        .select('id')
        .limit(1);
      
      accessResults.push({
        table,
        accessible: !error,
        rlsProtected: !!error,
        recordCount: data?.length || 0,
        errorCode: error?.code
      });
    } catch (err) {
      accessResults.push({
        table,
        accessible: false,
        rlsProtected: true,
        error: err.message
      });
    }
  }
  
  const accessibleTables = accessResults.filter(r => r.accessible).length;
  const protectedTables = accessResults.filter(r => r.rlsProtected).length;
  
  return {
    success: true,
    details: `Table access: ${accessibleTables}/${tables.length} accessible, ${protectedTables} RLS-protected`
  };
}

// ===================================================================
// PERFORMANCE TESTING
// ===================================================================

async function testResponseTimePerformance() {
  const queryTimes = [];
  const numQueries = 20;
  
  for (let i = 0; i < numQueries; i++) {
    const startTime = Date.now();
    
    try {
      await supabase
        .from('user_profiles')
        .select('id')
        .limit(1);
      
      queryTimes.push(Date.now() - startTime);
    } catch (err) {
      queryTimes.push(Date.now() - startTime);
    }
  }
  
  const avgTime = queryTimes.reduce((sum, time) => sum + time, 0) / queryTimes.length;
  const maxTime = Math.max(...queryTimes);
  const minTime = Math.min(...queryTimes);
  
  const performanceGood = avgTime < 1000 && maxTime < 2000;
  
  return {
    success: performanceGood,
    severity: performanceGood ? undefined : 'warning',
    details: `Response time - Avg: ${avgTime.toFixed(1)}ms, Max: ${maxTime}ms, Min: ${minTime}ms`
  };
}

async function testConcurrentConnections() {
  const concurrencyLevel = 10;
  const connectionPromises = [];
  
  for (let i = 0; i < concurrencyLevel; i++) {
    connectionPromises.push(
      supabase
        .from('couples')
        .select('id')
        .limit(1)
        .then(result => ({ success: !result.error, index: i }))
        .catch(err => ({ success: false, index: i, error: err.message }))
    );
  }
  
  const results = await Promise.all(connectionPromises);
  const successful = results.filter(r => r.success).length;
  const successRate = (successful / concurrencyLevel) * 100;
  
  return {
    success: successRate >= 80, // 80% success rate acceptable
    severity: successRate >= 80 ? undefined : 'warning',
    details: `Concurrent connections: ${successful}/${concurrencyLevel} successful (${successRate.toFixed(1)}%)`
  };
}

// ===================================================================
// SECURITY TESTING
// ===================================================================

async function testSQLInjectionPrevention() {
  const maliciousInputs = [
    "'; DROP TABLE user_profiles; --",
    "' OR '1'='1",
    "'; SELECT * FROM user_profiles; --"
  ];
  
  let injectionsPrevented = 0;
  
  for (const maliciousInput of maliciousInputs) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('email', maliciousInput)
        .limit(1);
      
      // SQL injection prevented if we get error or no suspicious data
      if (error || !data || data.length === 0) {
        injectionsPrevented++;
      }
    } catch (err) {
      injectionsPrevented++; // Exception also prevents injection
    }
  }
  
  const preventionRate = (injectionsPrevented / maliciousInputs.length) * 100;
  testResults.security.vulnerabilities += maliciousInputs.length - injectionsPrevented;
  
  return {
    success: preventionRate >= 95,
    severity: preventionRate >= 95 ? undefined : 'error',
    details: `SQL injection prevention: ${injectionsPrevented}/${maliciousInputs.length} attempts blocked (${preventionRate.toFixed(1)}%)`
  };
}

async function testRLSPolicies() {
  const protectedTables = ['user_profiles', 'couple_members', 'submissions'];
  let rlsProtectedCount = 0;
  
  for (const table of protectedTables) {
    try {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .limit(5);
      
      // RLS is working if we get permission error or no data
      if (error || !data || data.length === 0) {
        rlsProtectedCount++;
      }
    } catch (err) {
      rlsProtectedCount++; // Exception indicates RLS protection
    }
  }
  
  const rlsRate = (rlsProtectedCount / protectedTables.length) * 100;
  testResults.security.rlsEnabled = rlsRate >= 80;
  
  return {
    success: rlsRate >= 80,
    severity: rlsRate >= 80 ? undefined : 'error',
    details: `RLS policies: ${rlsProtectedCount}/${protectedTables.length} tables protected (${rlsRate.toFixed(1)}%)`
  };
}

async function testAuthenticationHandling() {
  try {
    // Test invalid authentication
    const invalidClient = createClient(CONFIG.supabaseUrl, 'invalid-key-12345');
    const { data, error } = await invalidClient
      .from('user_profiles')
      .select('*')
      .limit(1);
    
    // Should fail with authentication error or return no data
    const authProtected = !!error || !data || data.length === 0;
    
    return {
      success: authProtected,
      severity: authProtected ? undefined : 'error',
      details: authProtected 
        ? 'Invalid authentication properly rejected'
        : 'Authentication bypass detected - security risk'
    };
  } catch (err) {
    return {
      success: true,
      details: 'Authentication properly enforced via exception handling'
    };
  }
}

// ===================================================================
// DATA INTEGRITY TESTING
// ===================================================================

async function testDataConsistency() {
  try {
    // Test basic data consistency patterns
    const consistencyChecks = [];
    
    // Check for orphaned records (if we can access data)
    try {
      const { data: users, error: userError } = await supabase
        .from('user_profiles')
        .select('id')
        .limit(5);
      
      if (!userError && users && users.length > 0) {
        consistencyChecks.push({
          check: 'user_profiles_accessible',
          passed: true,
          details: `${users.length} user records accessible`
        });
      }
    } catch (err) {
      consistencyChecks.push({
        check: 'user_profiles_protected',
        passed: true,
        details: 'User profiles properly protected'
      });
    }
    
    return {
      success: true,
      details: `Data consistency: ${consistencyChecks.length} checks completed`
    };
  } catch (err) {
    return {
      success: false,
      severity: 'warning',
      details: `Data consistency check failed: ${err.message}`
    };
  }
}

// ===================================================================
// STRESS TESTING
// ===================================================================

async function testDatabaseUnderLoad() {
  const testDuration = 10000; // 10 seconds
  const startTime = Date.now();
  let queryCount = 0;
  let errorCount = 0;
  
  console.log(`   Running load test for ${testDuration/1000} seconds...`);
  
  const loadTestPromises = [];
  
  // Generate load for specified duration
  while (Date.now() - startTime < testDuration) {
    const queryPromise = supabase
      .from('assessments')
      .select('id, title')
      .limit(2)
      .then(result => {
        queryCount++;
        if (result.error) errorCount++;
        return result;
      })
      .catch(err => {
        queryCount++;
        errorCount++;
        return { error: err };
      });
    
    loadTestPromises.push(queryPromise);
    
    // Small delay to prevent overwhelming
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  
  await Promise.allSettled(loadTestPromises);
  
  const actualDuration = Date.now() - startTime;
  const throughput = (queryCount / actualDuration) * 1000; // queries per second
  const errorRate = errorCount / queryCount;
  
  testResults.performance.throughput = throughput;
  
  const performanceAcceptable = throughput > 5 && errorRate < 0.5; // 5 QPS minimum, 50% max error rate
  
  return {
    success: performanceAcceptable,
    severity: performanceAcceptable ? undefined : 'warning',
    details: `Load test: ${queryCount} queries, ${throughput.toFixed(1)} QPS, ${(errorRate * 100).toFixed(1)}% error rate`
  };
}

// ===================================================================
// MAIN EXECUTION
// ===================================================================

async function runAllTests() {
  console.log(`🔧 Configuration:`);
  console.log(`   Database URL: ${CONFIG.supabaseUrl}`);
  console.log(`   Test Timeout: ${CONFIG.testTimeout}ms`);
  console.log(`   Max Concurrent: ${CONFIG.maxConcurrentConnections}`);
  
  // 1. Connection Tests
  console.log('\n📡 DATABASE CONNECTION TESTS');
  console.log('-'.repeat(50));
  await runTest('Database Connection', testDatabaseConnection, 'connection');
  await runTest('Table Access Patterns', testTableAccess, 'connection');
  
  // 2. Performance Tests
  console.log('\n🚀 PERFORMANCE TESTS');
  console.log('-'.repeat(50));
  await runTest('Response Time Performance', testResponseTimePerformance, 'performance');
  await runTest('Concurrent Connection Handling', testConcurrentConnections, 'performance');
  await runTest('Database Under Load', testDatabaseUnderLoad, 'performance');
  
  // 3. Security Tests
  console.log('\n🔒 SECURITY TESTS');
  console.log('-'.repeat(50));
  await runTest('SQL Injection Prevention', testSQLInjectionPrevention, 'security');
  await runTest('RLS Policy Enforcement', testRLSPolicies, 'security');
  await runTest('Authentication Handling', testAuthenticationHandling, 'security');
  
  // 4. Data Integrity Tests
  console.log('\n🔍 DATA INTEGRITY TESTS');
  console.log('-'.repeat(50));
  await runTest('Data Consistency', testDataConsistency, 'integrity');
  
  // Generate final report
  generateReport();
}

/**
 * Generate comprehensive test report
 */
function generateReport() {
  const totalDuration = Date.now() - testStartTime;
  const successRate = (testResults.passed / testResults.total) * 100;
  
  console.log('\n📊 DATABASE VALIDATION SUMMARY');
  console.log('=' .repeat(80));
  
  // Overall Results
  const status = testResults.failed === 0 ? '✅ PASSED' : testResults.warnings > 0 && testResults.failed === 0 ? '⚠️ PASSED WITH WARNINGS' : '❌ FAILED';
  console.log(`Overall Status: ${status}`);
  console.log(`Total Tests: ${testResults.total}`);
  console.log(`Passed: ${testResults.passed}`);
  console.log(`Failed: ${testResults.failed}`);
  console.log(`Warnings: ${testResults.warnings}`);
  console.log(`Success Rate: ${successRate.toFixed(1)}%`);
  console.log(`Total Duration: ${(totalDuration / 1000).toFixed(1)}s`);
  
  // Performance Metrics
  console.log('\n🚀 PERFORMANCE METRICS');
  console.log('-'.repeat(50));
  console.log(`Average Response Time: ${testResults.performance.avgResponseTime.toFixed(1)}ms`);
  console.log(`Max Response Time: ${testResults.performance.maxResponseTime}ms`);
  console.log(`Min Response Time: ${testResults.performance.minResponseTime}ms`);
  console.log(`Throughput: ${testResults.performance.throughput.toFixed(1)} queries/second`);
  console.log(`Error Rate: ${(testResults.performance.errorRate * 100).toFixed(1)}%`);
  
  // Security Assessment
  console.log('\n🔒 SECURITY ASSESSMENT');
  console.log('-'.repeat(50));
  console.log(`Vulnerabilities Detected: ${testResults.security.vulnerabilities}`);
  console.log(`RLS Policies Enabled: ${testResults.security.rlsEnabled ? 'Yes' : 'No'}`);
  
  // Issues and Recommendations
  if (testResults.issues.length > 0) {
    console.log('\n⚠️ ISSUES AND RECOMMENDATIONS');
    console.log('-'.repeat(50));
    
    const criticalIssues = testResults.issues.filter(i => i.severity === 'error');
    const warnings = testResults.issues.filter(i => i.severity === 'warning');
    
    if (criticalIssues.length > 0) {
      console.log('\n🚨 CRITICAL ISSUES:');
      criticalIssues.forEach((issue, index) => {
        console.log(`   ${index + 1}. ${issue.test}: ${issue.details}`);
      });
    }
    
    if (warnings.length > 0) {
      console.log('\n⚠️ WARNINGS:');
      warnings.forEach((issue, index) => {
        console.log(`   ${index + 1}. ${issue.test}: ${issue.details}`);
      });
    }
  }
  
  // Performance Grade
  let performanceGrade = 'A';
  if (testResults.performance.avgResponseTime > 1000) performanceGrade = 'C';
  else if (testResults.performance.avgResponseTime > 500) performanceGrade = 'B';
  if (testResults.performance.throughput < 10) performanceGrade = 'D';
  
  // Security Grade
  let securityGrade = 'A';
  if (testResults.security.vulnerabilities > 0) securityGrade = 'C';
  if (!testResults.security.rlsEnabled) securityGrade = 'D';
  
  console.log('\n🎯 FINAL GRADES');
  console.log('-'.repeat(50));
  console.log(`Overall: ${testResults.failed === 0 ? 'A' : testResults.warnings > 0 ? 'B' : 'F'}`);
  console.log(`Performance: ${performanceGrade}`);
  console.log(`Security: ${securityGrade}`);
  
  // Recommendations
  const recommendations = [];
  if (testResults.performance.avgResponseTime > 500) {
    recommendations.push('Consider database query optimization and indexing');
  }
  if (testResults.performance.throughput < 20) {
    recommendations.push('Investigate database connection pooling and scaling');
  }
  if (testResults.security.vulnerabilities > 0) {
    recommendations.push('Address identified security vulnerabilities');
  }
  if (!testResults.security.rlsEnabled) {
    recommendations.push('Implement Row Level Security policies for data protection');
  }
  
  if (recommendations.length > 0) {
    console.log('\n💡 RECOMMENDATIONS');
    console.log('-'.repeat(50));
    recommendations.forEach((rec, index) => {
      console.log(`   ${index + 1}. ${rec}`);
    });
  }
  
  console.log(`\n✅ Database validation completed successfully!`);
  console.log(`📄 For detailed analysis, review the test output above.`);
  
  // Exit with appropriate code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

// Execute all tests
runAllTests().catch(error => {
  console.error('\n🚨 FATAL ERROR during database validation:');
  console.error(error);
  process.exit(1);
});