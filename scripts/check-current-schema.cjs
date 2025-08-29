#!/usr/bin/env node

/**
 * HeartConnect - Check Current Database Schema
 * Determine the actual current schema structure for test cases
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('🔍 HeartConnect Current Database Schema Check');
console.log('==============================================');

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: { persistSession: false }
});

async function checkSchema() {
  try {
    console.log('📋 Checking existing test categories...');
    const { data: categories } = await supabase
      .from('test_categories')
      .select('*')
      .limit(1);
    
    if (categories && categories.length > 0) {
      console.log('✅ test_categories table structure:');
      Object.keys(categories[0]).forEach(col => {
        console.log(`   • ${col}`);
      });
    }
    
    console.log('');
    console.log('📝 Checking existing test cases...');
    const { data: testCases } = await supabase
      .from('manual_test_cases')
      .select('*')
      .limit(1);
    
    if (testCases && testCases.length > 0) {
      console.log('✅ manual_test_cases table structure:');
      Object.keys(testCases[0]).forEach(col => {
        console.log(`   • ${col}`);
      });
    }
    
    console.log('');
    console.log('🎫 Checking support tickets...');
    const { data: tickets } = await supabase
      .from('support_tickets')
      .select('*')
      .limit(1);
    
    if (tickets && tickets.length > 0) {
      console.log('✅ support_tickets table structure:');
      Object.keys(tickets[0]).forEach(col => {
        console.log(`   • ${col}`);
      });
    } else {
      console.log('⚠️  No support tickets found');
    }
    
    console.log('');
    console.log('📊 Checking all available tables...');
    
    const tables = [
      'test_categories',
      'manual_test_cases', 
      'test_executions',
      'support_categories',
      'support_tickets',
      'ticket_comments',
      'test_plans',
      'test_execution_sessions',
      'ticket_activity_log',
      'issue_pattern_analysis',
      'quality_metrics'
    ];
    
    for (const tableName of tables) {
      try {
        const { data, error } = await supabase
          .from(tableName)
          .select('*', { count: 'exact', head: true });
        
        if (!error) {
          const count = data?.length || 0;
          console.log(`   ✅ ${tableName}: accessible (count not available via head)`);
        } else {
          console.log(`   ❌ ${tableName}: ${error.message}`);
        }
      } catch (err) {
        console.log(`   ❌ ${tableName}: ${err.message}`);
      }
    }
    
  } catch (error) {
    console.error('💥 Schema check failed:', error);
  }
}

checkSchema();