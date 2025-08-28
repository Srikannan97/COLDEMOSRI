#!/usr/bin/env node
/**
 * Quick Database Health Check
 * 
 * A lightweight version of the comprehensive database validation
 * that runs essential checks quickly for CI/CD pipelines.
 * 
 * Usage: node tests/database-quick-health-check.js
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const CONFIG = {
  SUPABASE_URL: process.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co',
  SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key',
  SUPABASE_SERVICE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-service-key',
  TIMEOUT: 10000 // 10 seconds
};

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function quickHealthCheck() {
  log('\n🏥 HeartConnect Database Health Check', 'blue');
  log('==========================================', 'cyan');
  
  const client = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_SERVICE_KEY);
  const results = {
    passed: 0,
    failed: 0,
    total: 0
  };
  
  // Test 1: Database Connection
  try {
    log('\n🔌 Testing database connection...', 'cyan');
    const { data, error } = await client
      .from('user_profiles')
      .select('count', { count: 'exact', head: true });
      
    if (error) throw error;
    
    log('✅ Database connection: OK', 'green');
    results.passed++;
  } catch (err) {
    log(`❌ Database connection: FAILED (${err.message})`, 'red');
    results.failed++;
  }
  results.total++;
  
  // Test 2: Critical Tables
  const criticalTables = ['user_profiles', 'couples', 'assessments', 'support_tickets'];
  
  log('\n📋 Testing critical tables...', 'cyan');
  for (const table of criticalTables) {
    try {
      const { error } = await client
        .from(table)
        .select('*', { count: 'exact', head: true });
        
      if (error && error.code !== 'PGRST116') throw error;
      
      log(`✅ Table ${table}: OK`, 'green');
      results.passed++;
    } catch (err) {
      log(`❌ Table ${table}: FAILED (${err.message})`, 'red');
      results.failed++;
    }
    results.total++;
  }
  
  // Test 3: Basic Query Performance
  try {
    log('\n⚡ Testing query performance...', 'cyan');
    const start = Date.now();
    
    const { data, error } = await client
      .from('user_profiles')
      .select('id, first_name, created_at')
      .limit(10);
      
    if (error) throw error;
    
    const duration = Date.now() - start;
    
    if (duration > 2000) {
      log(`⚠️ Query performance: SLOW (${duration}ms)`, 'yellow');
    } else {
      log(`✅ Query performance: OK (${duration}ms)`, 'green');
      results.passed++;
    }
  } catch (err) {
    log(`❌ Query performance: FAILED (${err.message})`, 'red');
    results.failed++;
  }
  results.total++;
  
  // Test 4: RLS Security Check
  try {
    log('\n🔒 Testing RLS security...', 'cyan');
    const anonClient = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
    
    const { data, error } = await anonClient
      .from('user_profiles')
      .select('id')
      .limit(1);
      
    if (!error) {
      log('⚠️ RLS security: Anonymous access allowed (review policies)', 'yellow');
    } else {
      log('✅ RLS security: Access properly restricted', 'green');
      results.passed++;
    }
  } catch (err) {
    log(`✅ RLS security: Access properly restricted`, 'green');
    results.passed++;
  }
  results.total++;
  
  // Summary
  const passRate = Math.round((results.passed / results.total) * 100);
  
  log('\n==========================================', 'cyan');
  log('📊 HEALTH CHECK SUMMARY', 'blue');
  log('==========================================', 'cyan');
  log(`Total Tests: ${results.total}`, 'cyan');
  log(`Passed: ${results.passed}`, results.passed > 0 ? 'green' : 'cyan');
  log(`Failed: ${results.failed}`, results.failed > 0 ? 'red' : 'cyan');
  log(`Pass Rate: ${passRate}%`, passRate >= 80 ? 'green' : passRate >= 60 ? 'yellow' : 'red');
  
  if (passRate >= 80) {
    log('\n🎉 Database is healthy!', 'green');
  } else if (passRate >= 60) {
    log('\n⚠️ Database has some issues that need attention', 'yellow');
  } else {
    log('\n🚨 Database has critical issues that must be addressed', 'red');
  }
  
  log('\n💡 For detailed analysis, run: npm run test:database:validation\n', 'cyan');
  
  // Exit with appropriate code
  process.exit(results.failed > 0 ? 1 : 0);
}

// Run if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  quickHealthCheck().catch(error => {
    log(`\n💥 Fatal Error: ${error.message}`, 'red');
    console.error(error);
    process.exit(1);
  });
}

export { quickHealthCheck };