#!/usr/bin/env node

/**
 * HeartConnect Database Schema Alignment Analyzer
 * 
 * This script connects to the live Supabase database and analyzes:
 * 1. Current database schema
 * 2. Code alignment with database structure
 * 3. Mismatches between TypeScript interfaces and actual tables
 * 4. Usage of deprecated or incorrect field names
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// Load environment variables
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('Missing SUPABASE environment variables');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Get complete database schema information
 */
async function getDatabaseSchema() {
  console.log('🔍 Extracting database schema...');
  
  // Get all tables
  const { data: tables, error: tablesError } = await supabase
    .from('information_schema.tables')
    .select('table_name, table_type')
    .eq('table_schema', 'public')
    .order('table_name');

  if (tablesError) {
    console.error('Error fetching tables:', tablesError);
    return null;
  }

  const schema = {};
  
  for (const table of tables) {
    const tableName = table.table_name;
    
    // Get column information for each table
    const { data: columns, error: columnsError } = await supabase
      .from('information_schema.columns')
      .select(`
        column_name,
        data_type,
        is_nullable,
        column_default,
        character_maximum_length,
        numeric_precision,
        numeric_scale
      `)
      .eq('table_schema', 'public')
      .eq('table_name', tableName)
      .order('ordinal_position');

    if (columnsError) {
      console.error(`Error fetching columns for ${tableName}:`, columnsError);
      continue;
    }

    // Get constraints information
    const { data: constraints, error: constraintsError } = await supabase
      .from('information_schema.table_constraints')
      .select(`
        constraint_name,
        constraint_type
      `)
      .eq('table_schema', 'public')
      .eq('table_name', tableName);

    // Get foreign key information
    const { data: foreignKeys, error: fkError } = await supabase
      .from('information_schema.key_column_usage')
      .select(`
        column_name,
        referenced_table_name,
        referenced_column_name
      `)
      .eq('table_schema', 'public')
      .eq('table_name', tableName);

    schema[tableName] = {
      type: table.table_type,
      columns: columns || [],
      constraints: constraints || [],
      foreignKeys: foreignKeys || []
    };
  }

  console.log(`✅ Found ${Object.keys(schema).length} tables in database`);
  return schema;
}

/**
 * Analyze code files for database field usage
 */
function analyzeCodeFiles() {
  console.log('🔍 Analyzing code files for database usage...');
  
  const issues = [];
  const srcDir = path.join(process.cwd(), 'src');
  
  // Common problematic patterns to look for
  const patterns = {
    firstLastName: /\b(first_name|last_name)\b/g,
    fullName: /\bfull_name\b/g,
    coupleMembers: /couple_members/g,
    userProfiles: /user_profiles/g,
    couples: /couples\./g
  };

  function analyzeFile(filePath) {
    if (!filePath.endsWith('.ts') && !filePath.endsWith('.tsx')) return;
    
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const relativePath = path.relative(process.cwd(), filePath);
      
      // Check for pattern usage
      for (const [patternName, regex] of Object.entries(patterns)) {
        const matches = content.match(regex);
        if (matches) {
          matches.forEach(match => {
            const lines = content.split('\n');
            const lineNumbers = [];
            
            lines.forEach((line, index) => {
              if (line.includes(match)) {
                lineNumbers.push(index + 1);
              }
            });
            
            issues.push({
              file: relativePath,
              pattern: patternName,
              match: match,
              lines: lineNumbers,
              context: 'Field reference found'
            });
          });
        }
      }
      
      // Check for specific SQL queries or database calls
      const dbCallPatterns = [
        /\.from\(['"`]([^'"`]+)['"`]\)/g,
        /\.select\(['"`]([^'"`]*)\*([^'"`]*?)['"`]\)/g,
        /\.eq\(['"`]([^'"`]+)['"`]/g,
        /\.update\(\{([^}]+)\}\)/g,
        /\.insert\(\{([^}]+)\}\)/g
      ];

      dbCallPatterns.forEach((pattern, index) => {
        let match;
        while ((match = pattern.exec(content)) !== null) {
          const lineNumber = content.substring(0, match.index).split('\n').length;
          
          issues.push({
            file: relativePath,
            pattern: `db_call_${index}`,
            match: match[0],
            lines: [lineNumber],
            context: 'Database operation found'
          });
        }
      });
      
    } catch (error) {
      console.error(`Error analyzing file ${filePath}:`, error.message);
    }
  }

  function traverseDirectory(dir) {
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        traverseDirectory(fullPath);
      } else {
        analyzeFile(fullPath);
      }
    }
  }

  traverseDirectory(srcDir);
  
  console.log(`✅ Analyzed code files, found ${issues.length} potential issues`);
  return issues;
}

/**
 * Check specific key tables for common issues
 */
async function checkKeyTables(schema) {
  console.log('🔍 Checking key tables for common issues...');
  
  const keyTables = ['user_profiles', 'couples', 'couple_members', 'individual_user_profiles'];
  const results = {};
  
  for (const tableName of keyTables) {
    if (schema[tableName]) {
      results[tableName] = schema[tableName];
      
      // Check for sample data to understand actual structure
      try {
        const { data, error } = await supabase
          .from(tableName)
          .select('*')
          .limit(1);
          
        if (!error && data && data.length > 0) {
          results[tableName].sampleData = Object.keys(data[0]);
        }
      } catch (err) {
        console.warn(`Could not fetch sample data for ${tableName}:`, err.message);
      }
    } else {
      console.warn(`⚠️  Table '${tableName}' not found in database`);
      results[tableName] = { missing: true };
    }
  }
  
  return results;
}

/**
 * Generate comprehensive report
 */
function generateReport(schema, codeIssues, keyTables) {
  console.log('📊 Generating comprehensive alignment report...');
  
  const report = {
    timestamp: new Date().toISOString(),
    database: {
      totalTables: Object.keys(schema).length,
      tables: Object.keys(schema)
    },
    keyTables: keyTables,
    codeAnalysis: {
      totalIssues: codeIssues.length,
      issuesByType: {},
      issuesByFile: {}
    },
    recommendations: []
  };

  // Group issues by pattern
  codeIssues.forEach(issue => {
    if (!report.codeAnalysis.issuesByType[issue.pattern]) {
      report.codeAnalysis.issuesByType[issue.pattern] = [];
    }
    report.codeAnalysis.issuesByType[issue.pattern].push(issue);
    
    if (!report.codeAnalysis.issuesByFile[issue.file]) {
      report.codeAnalysis.issuesByFile[issue.file] = [];
    }
    report.codeAnalysis.issuesByFile[issue.file].push(issue);
  });

  // Generate recommendations
  if (report.codeAnalysis.issuesByType.firstLastName?.length > 0) {
    report.recommendations.push({
      priority: 'HIGH',
      issue: 'first_name/last_name usage detected',
      description: 'Code references first_name and last_name fields, but actual database structure may differ',
      action: 'Verify user_profiles table structure and update TypeScript interfaces'
    });
  }

  if (report.codeAnalysis.issuesByType.coupleMembers?.length > 0) {
    report.recommendations.push({
      priority: 'MEDIUM',
      issue: 'couple_members table references',
      description: 'Multiple references to couple_members table detected',
      action: 'Verify table structure and relationship mappings'
    });
  }

  // Check for missing key tables
  Object.entries(keyTables).forEach(([tableName, tableInfo]) => {
    if (tableInfo.missing) {
      report.recommendations.push({
        priority: 'CRITICAL',
        issue: `Missing table: ${tableName}`,
        description: `Expected table '${tableName}' not found in database`,
        action: 'Create missing table or update code to use correct table name'
      });
    }
  });

  return report;
}

/**
 * Main analysis function
 */
async function main() {
  console.log('🚀 Starting HeartConnect Database Schema Alignment Analysis');
  console.log('='.repeat(60));
  
  try {
    // 1. Extract database schema
    const schema = await getDatabaseSchema();
    if (!schema) {
      console.error('❌ Failed to extract database schema');
      process.exit(1);
    }

    // 2. Analyze code files
    const codeIssues = analyzeCodeFiles();

    // 3. Check key tables
    const keyTables = await checkKeyTables(schema);

    // 4. Generate report
    const report = generateReport(schema, codeIssues, keyTables);

    // 5. Write report to file
    const reportPath = path.join(process.cwd(), 'database-alignment-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log('\n📈 ANALYSIS COMPLETE');
    console.log('='.repeat(60));
    console.log(`📊 Database Tables: ${report.database.totalTables}`);
    console.log(`🔍 Code Issues Found: ${report.codeAnalysis.totalIssues}`);
    console.log(`⚠️  Recommendations: ${report.recommendations.length}`);
    console.log(`📄 Full report saved to: ${reportPath}`);
    
    // Print key findings
    console.log('\n🔥 KEY FINDINGS:');
    console.log('='.repeat(60));
    
    // Show key table status
    console.log('\n📋 Key Tables Status:');
    Object.entries(keyTables).forEach(([tableName, tableInfo]) => {
      if (tableInfo.missing) {
        console.log(`❌ ${tableName}: MISSING`);
      } else {
        console.log(`✅ ${tableName}: Found (${tableInfo.columns?.length || 0} columns)`);
        if (tableInfo.sampleData) {
          console.log(`   Actual fields: ${tableInfo.sampleData.join(', ')}`);
        }
      }
    });

    // Show top issues by type
    console.log('\n🚨 Top Issues by Type:');
    Object.entries(report.codeAnalysis.issuesByType)
      .sort(([,a], [,b]) => b.length - a.length)
      .slice(0, 5)
      .forEach(([type, issues]) => {
        console.log(`${type}: ${issues.length} occurrences`);
      });

    // Show critical recommendations
    console.log('\n🎯 Critical Recommendations:');
    report.recommendations
      .filter(rec => rec.priority === 'CRITICAL' || rec.priority === 'HIGH')
      .forEach(rec => {
        console.log(`${rec.priority}: ${rec.issue}`);
        console.log(`   Action: ${rec.action}`);
      });

  } catch (error) {
    console.error('❌ Analysis failed:', error);
    process.exit(1);
  }
}

// Run the analysis
main();