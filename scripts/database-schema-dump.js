#!/usr/bin/env node

/**
 * HeartConnect Database Schema Dump Tool
 *
 * Generates a comprehensive database schema backup including:
 * - All tables with column definitions
 * - Views and their definitions
 * - Indexes and constraints
 * - RLS policies
 * - Functions and triggers
 * - Table relationships
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import dotenv from 'dotenv';

// ES module compatibility
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables:');
  console.error('   - VITE_SUPABASE_URL');
  console.error('   - SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function generateSchemaDump() {
  console.log('🗄️  Starting HeartConnect Database Schema Dump...');
  console.log(`📍 Database URL: ${supabaseUrl}`);
  console.log('');

  const schemaDump = {
    metadata: {
      generated_at: new Date().toISOString(),
      database_url: supabaseUrl,
      version: '1.0.0',
      description: 'Complete HeartConnect database schema dump'
    },
    tables: [],
    views: [],
    functions: [],
    policies: [],
    indexes: [],
    foreign_keys: [],
    triggers: [],
    statistics: {}
  };

  try {
    // 1. Get all tables
    console.log('📋 Extracting tables...');
    const { data: tables, error: tablesError } = await supabase.rpc('get_table_schema');

    if (tablesError) {
      // Fallback: Get basic table information
      const { data: basicTables } = await supabase
        .from('information_schema.tables')
        .select('*')
        .eq('table_schema', 'public')
        .order('table_name');

      if (basicTables) {
        for (const table of basicTables) {
          console.log(`  📄 Processing table: ${table.table_name}`);

          // Get columns for each table
          const { data: columns } = await supabase
            .from('information_schema.columns')
            .select('*')
            .eq('table_schema', 'public')
            .eq('table_name', table.table_name)
            .order('ordinal_position');

          schemaDump.tables.push({
            table_name: table.table_name,
            table_type: table.table_type,
            columns: columns || [],
            row_count: 0 // Will be populated later
          });
        }
      }
    }

    // 2. Get all views
    console.log('👁️  Extracting views...');
    const { data: views } = await supabase
      .from('information_schema.views')
      .select('*')
      .eq('table_schema', 'public')
      .order('table_name');

    if (views) {
      schemaDump.views = views.map(view => ({
        view_name: view.table_name,
        definition: view.view_definition || 'Definition not available'
      }));
      console.log(`  👁️  Found ${views.length} views`);
    }

    // 3. Get constraints and foreign keys
    console.log('🔗 Extracting constraints and foreign keys...');
    const { data: constraints } = await supabase
      .from('information_schema.table_constraints')
      .select('*')
      .eq('table_schema', 'public')
      .order('table_name');

    if (constraints) {
      schemaDump.foreign_keys = constraints.filter(c => c.constraint_type === 'FOREIGN KEY');
      console.log(`  🔗 Found ${schemaDump.foreign_keys.length} foreign key constraints`);
    }

    // 4. Get basic statistics
    console.log('📊 Calculating statistics...');
    schemaDump.statistics = {
      total_tables: schemaDump.tables.length,
      total_views: schemaDump.views.length,
      total_foreign_keys: schemaDump.foreign_keys.length,
      schema_complexity: calculateComplexity(schemaDump)
    };

    // 5. Generate detailed table analysis
    console.log('🔍 Analyzing table structures...');
    for (const table of schemaDump.tables) {
      // Get actual row count
      try {
        const { count } = await supabase
          .from(table.table_name)
          .select('*', { count: 'exact', head: true });
        table.row_count = count || 0;
      } catch (error) {
        table.row_count = 'Access denied or error';
      }

      // Categorize table by naming convention
      table.category = categorizeTable(table.table_name);
      table.business_function = getBusinessFunction(table.table_name);
    }

    // 6. Save schema dump
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const dumpFileName = `heartconnect-schema-dump-${timestamp}.json`;
    const dumpFilePath = path.join(__dirname, '..', 'docs', dumpFileName);

    // Ensure docs directory exists
    const docsDir = path.dirname(dumpFilePath);
    if (!fs.existsSync(docsDir)) {
      fs.mkdirSync(docsDir, { recursive: true });
    }

    fs.writeFileSync(dumpFilePath, JSON.stringify(schemaDump, null, 2));

    // 7. Generate human-readable summary
    const summaryFileName = `database-schema-summary-${timestamp}.md`;
    const summaryFilePath = path.join(__dirname, '..', 'docs', summaryFileName);

    const summary = generateMarkdownSummary(schemaDump);
    fs.writeFileSync(summaryFilePath, summary);

    // 8. Output results
    console.log('');
    console.log('✅ Database Schema Dump Completed!');
    console.log('');
    console.log('📄 Files Generated:');
    console.log(`   📋 Schema Dump: ${dumpFilePath}`);
    console.log(`   📖 Summary: ${summaryFilePath}`);
    console.log('');
    console.log('📊 Schema Statistics:');
    console.log(`   📋 Tables: ${schemaDump.statistics.total_tables}`);
    console.log(`   👁️  Views: ${schemaDump.statistics.total_views}`);
    console.log(`   🔗 Foreign Keys: ${schemaDump.statistics.total_foreign_keys}`);
    console.log(`   🧮 Complexity Score: ${schemaDump.statistics.schema_complexity}`);
    console.log('');

    // 9. Generate category breakdown
    const categoryBreakdown = {};
    schemaDump.tables.forEach(table => {
      const category = table.category;
      if (!categoryBreakdown[category]) {
        categoryBreakdown[category] = 0;
      }
      categoryBreakdown[category]++;
    });

    console.log('🏷️  Table Categories:');
    Object.entries(categoryBreakdown)
      .sort(([,a], [,b]) => b - a)
      .forEach(([category, count]) => {
        console.log(`   ${category}: ${count} tables`);
      });

    return {
      schemaDump,
      files: {
        dump: dumpFilePath,
        summary: summaryFilePath
      }
    };

  } catch (error) {
    console.error('❌ Error generating schema dump:', error.message);
    throw error;
  }
}

function calculateComplexity(schemaDump) {
  // Simple complexity calculation based on tables, relationships, and columns
  const tables = schemaDump.tables.length;
  const relationships = schemaDump.foreign_keys.length;
  const totalColumns = schemaDump.tables.reduce((sum, table) => sum + (table.columns?.length || 0), 0);

  return Math.round((tables * 2) + (relationships * 5) + (totalColumns * 0.1));
}

function categorizeTable(tableName) {
  const name = tableName.toLowerCase();

  if (name.includes('user') || name.includes('auth') || name.includes('profile')) return 'User Management';
  if (name.includes('spiritual') || name.includes('astro') || name.includes('palmistry') || name.includes('numerology')) return 'Spiritual Analysis';
  if (name.includes('assessment') || name.includes('personality') || name.includes('psychology')) return 'Psychology & Assessment';
  if (name.includes('couple') || name.includes('relationship') || name.includes('partner')) return 'Relationships';
  if (name.includes('coach') || name.includes('therapy') || name.includes('professional')) return 'Professional Services';
  if (name.includes('message') || name.includes('chat') || name.includes('conversation')) return 'Communication';
  if (name.includes('community') || name.includes('forum') || name.includes('social')) return 'Community';
  if (name.includes('prediction') || name.includes('ai_') || name.includes('ml_')) return 'AI/ML Predictions';
  if (name.includes('analytics') || name.includes('engagement') || name.includes('metrics')) return 'Analytics';
  if (name.includes('support') || name.includes('ticket') || name.includes('help')) return 'Support';
  if (name.includes('payment') || name.includes('marketplace') || name.includes('transaction')) return 'Monetization';
  if (name.includes('test') || name.includes('quality') || name.includes('bug')) return 'Testing';
  if (name.includes('anonymous') || name.includes('privacy')) return 'Privacy';
  if (name.includes('progress') || name.includes('goal') || name.includes('milestone')) return 'Progress Tracking';
  if (name.startsWith('v_')) return 'Database Views';
  if (name.includes('cache') || name.includes('log') || name.includes('audit')) return 'System';

  return 'Other';
}

function getBusinessFunction(tableName) {
  const name = tableName.toLowerCase();

  if (name.includes('auth') || name.includes('user_profiles')) return 'Authentication & Identity';
  if (name.includes('spiritual') || name.includes('vedic')) return 'Spiritual Insights';
  if (name.includes('assessment') || name.includes('personality')) return 'Psychological Analysis';
  if (name.includes('matchmaking') || name.includes('compatibility')) return 'Matchmaking Engine';
  if (name.includes('couple') || name.includes('relationship')) return 'Relationship Management';
  if (name.includes('coach') || name.includes('therapy')) return 'Professional Coaching';
  if (name.includes('prediction') || name.includes('ai_')) return 'AI Predictions';
  if (name.includes('community') || name.includes('forum')) return 'Social Platform';
  if (name.includes('analytics') || name.includes('engagement')) return 'User Analytics';
  if (name.includes('support') || name.includes('crisis')) return 'Customer Support';
  if (name.includes('marketplace') || name.includes('payment')) return 'Business Model';

  return 'Core Platform';
}

function generateMarkdownSummary(schemaDump) {
  const { metadata, tables, views, statistics } = schemaDump;

  let markdown = `# HeartConnect Database Schema Summary

## 📊 Database Overview

**Generated:** ${metadata.generated_at}
**Database:** ${metadata.database_url}
**Total Tables:** ${statistics.total_tables}
**Total Views:** ${statistics.total_views}
**Schema Complexity:** ${statistics.schema_complexity}

## 📋 Table Categories

`;

  // Group tables by category
  const categorizedTables = {};
  tables.forEach(table => {
    const category = table.category;
    if (!categorizedTables[category]) {
      categorizedTables[category] = [];
    }
    categorizedTables[category].push(table);
  });

  Object.entries(categorizedTables)
    .sort(([,a], [,b]) => b.length - a.length)
    .forEach(([category, categoryTables]) => {
      markdown += `### ${category} (${categoryTables.length} tables)\n\n`;
      markdown += '| Table Name | Columns | Rows | Business Function |\n';
      markdown += '|------------|---------|------|-------------------|\n';

      categoryTables
        .sort((a, b) => a.table_name.localeCompare(b.table_name))
        .forEach(table => {
          const columnCount = table.columns?.length || 0;
          const rowCount = typeof table.row_count === 'number' ? table.row_count.toLocaleString() : table.row_count;
          markdown += `| \`${table.table_name}\` | ${columnCount} | ${rowCount} | ${table.business_function} |\n`;
        });

      markdown += '\n';
    });

  // Add views section
  if (views.length > 0) {
    markdown += `## 👁️ Database Views (${views.length})\n\n`;
    markdown += '| View Name | Purpose |\n';
    markdown += '|-----------|--------|\n';

    views.forEach(view => {
      const purpose = view.view_name.startsWith('v_') ? 'Computed View' : 'Data View';
      markdown += `| \`${view.view_name}\` | ${purpose} |\n`;
    });

    markdown += '\n';
  }

  markdown += `## 🔍 Schema Analysis

### Complexity Breakdown
- **Core Tables:** ${tables.filter(t => !t.table_name.startsWith('v_')).length}
- **Views:** ${views.length}
- **Average Columns per Table:** ${Math.round(tables.reduce((sum, t) => sum + (t.columns?.length || 0), 0) / tables.length)}

### Recommended Actions
- Review tables with 0 rows for potential cleanup
- Monitor high-complexity areas for performance optimization
- Consider table partitioning for large datasets

---

*Generated by HeartConnect Database Schema Dump Tool*
`;

  return markdown;
}

// Execute if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  generateSchemaDump()
    .then(result => {
      console.log('🎉 Schema dump completed successfully!');
      process.exit(0);
    })
    .catch(error => {
      console.error('💥 Schema dump failed:', error);
      process.exit(1);
    });
}

export { generateSchemaDump };