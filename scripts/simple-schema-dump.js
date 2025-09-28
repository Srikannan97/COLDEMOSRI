#!/usr/bin/env node

/**
 * Simple HeartConnect Database Schema Dump
 *
 * Extracts basic database schema information using standard SQL queries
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
  console.error('❌ Missing required environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function generateSimpleSchemaDump() {
  console.log('🗄️  Starting Simple Database Schema Dump...');

  const schemaDump = {
    metadata: {
      generated_at: new Date().toISOString(),
      database_url: supabaseUrl.replace(/\/[^\/]*$/, '/***'), // Hide project details
      tool: 'HeartConnect Schema Dump v1.0'
    },
    tables: [],
    views: [],
    summary: {}
  };

  try {
    // Get all tables and views
    console.log('📋 Fetching tables and views...');

    const { data: tablesAndViews, error } = await supabase
      .rpc('exec_sql', {
        sql: `
          SELECT
            table_name,
            table_type,
            table_schema
          FROM information_schema.tables
          WHERE table_schema = 'public'
          ORDER BY table_type, table_name
        `
      });

    if (error) {
      console.log('⚠️  Using fallback method to get table information...');

      // Fallback: Direct table queries
      const tableList = [
        // Core tables we know exist
        'user_profiles', 'individual_user_profiles', 'couples', 'assessments',
        'spiritual_data_submissions', 'personal_predictions', 'messages',
        'coach_assignments', 'support_tickets', 'community_members'
      ];

      for (const tableName of tableList) {
        try {
          const { data, error: tableError } = await supabase
            .from(tableName)
            .select('*', { count: 'exact', head: true });

          if (!tableError) {
            schemaDump.tables.push({
              table_name: tableName,
              table_type: 'BASE TABLE',
              row_count: data?.length || 0,
              status: 'accessible'
            });
            console.log(`  ✅ ${tableName}: accessible`);
          }
        } catch (err) {
          schemaDump.tables.push({
            table_name: tableName,
            table_type: 'BASE TABLE',
            row_count: 'unknown',
            status: 'error'
          });
          console.log(`  ❌ ${tableName}: ${err.message}`);
        }
      }
    } else {
      // Process successful results
      for (const item of tablesAndViews) {
        if (item.table_type === 'VIEW') {
          schemaDump.views.push(item);
        } else {
          schemaDump.tables.push(item);
        }
        console.log(`  📄 ${item.table_name} (${item.table_type})`);
      }
    }

    // Generate manual table list from code analysis
    console.log('🔍 Adding tables found in codebase...');
    const codebaseTables = [
      // User Management
      'auth.users', 'user_profiles', 'individual_user_profiles', 'user_spiritual_profiles', 'consents',
      'user_privacy_settings', 'individual_privacy_settings', 'user_key_pairs', 'active_individual_profiles',
      'anonymous_identities', 'anonymous_profile_roles',

      // Spiritual Analysis
      'spiritual_data_submissions', 'ai_analysis_status', 'analysis_workflow_status', 'agentic_processing_queue',
      'astrology_birthdata', 'astro_analysis', 'palmistry_submissions', 'palmistry_analysis', 'palmistry',
      'numerology_profiles', 'voice_analysis_results', 'voice-recordings', 'individual_spiritual_insights',
      'individual_spiritual_summaries', 'individual_spiritual_summary', 'spiritual_predictions', 'spiritual_cycle_tracking',

      // Predictions & AI
      'personal_predictions', 'partner_compatibility_matches', 'relationship_predictions', 'churn_predictions',
      'prediction_models', 'prediction_accuracy_metrics', 'prediction_bias_monitoring', 'prediction_interactions',
      'prediction_privacy_settings', 'prediction_ab_tests', 'ml_model_outputs', 'success_predictions', 'active_predictions_summary',

      // Assessment & Psychology
      'assessments', 'assessment_submissions', 'assessment_question_bank', 'responses', 'assessment_responses',
      'personality_assessments', 'personality_compatibility', 'comprehensive_personality_profiles', 'questions',
      'submissions', 'quality_assessments', 'quality_metrics',

      // Matchmaking & Compatibility
      'individual_matchmaking_preferences', 'user_matchmaking_preferences', 'active_matchmaking_users',
      'compatibility_analyses', 'compatibility_analysis', 'compatibility_results', 'compatibility_accuracy_analysis',
      'matchmaking_audit_log', 'matchmaking_feedback', 'matchmaking_relationship_insights', 'match_outcome_tracking',
      'anonymous_compatibility_results', 'v_matchmaking_system_health',

      // Couples & Relationships
      'couples', 'couple_members', 'enhanced_pair_codes', 'couple_compatibility_analysis', 'relationship_analysis',
      'relationship_health_scores', 'relationship_metrics', 'relationship_goals', 'relationship_milestones',
      'relationship_milestone_tracking', 'relationship_progression_tracking', 'relationship_risk_monitoring',
      'relationship_benchmarking', 'v_couple_domain_gaps', 'v_couple_risk_index', 'v_partner_domain_scores',

      // Coaching & Professional
      'coach_assignments', 'available_coaches_for_assignment', 'coaching_plans', 'coaching_tasks',
      'ai_coaching_sessions', 'therapy_sessions', 'coach_availability', 'coach_alerts', 'coach_alert_settings',
      'coaching_relationship_patterns',

      // Messaging & Communication
      'messages', 'secure_messages', 'partner_messages', 'couple_messages', 'group_messages', 'chat_messages',
      'chat_rooms', 'chat_room_users', 'conversations', 'conversation_participants', 'message_attachments',
      'message-attachments', 'message_reactions', 'message_flags', 'typing_indicators', 'user_active_conversations',
      'anonymous_messages', 'anonymous_conversations'
    ];

    // Add any missing tables from codebase analysis
    const existingTableNames = new Set(schemaDump.tables.map(t => t.table_name));
    codebaseTables.forEach(tableName => {
      if (!existingTableNames.has(tableName)) {
        schemaDump.tables.push({
          table_name: tableName,
          table_type: 'BASE TABLE',
          source: 'codebase_analysis',
          status: 'referenced_in_code'
        });
      }
    });

    // Generate summary
    schemaDump.summary = {
      total_tables: schemaDump.tables.length,
      total_views: schemaDump.views.length,
      accessible_tables: schemaDump.tables.filter(t => t.status === 'accessible').length,
      code_referenced_tables: schemaDump.tables.filter(t => t.source === 'codebase_analysis').length
    };

    // Save results
    const timestamp = new Date().toISOString().split('T')[0];
    const dumpPath = path.join(__dirname, '..', 'docs', `schema-dump-${timestamp}.json`);
    const summaryPath = path.join(__dirname, '..', 'docs', `schema-summary-${timestamp}.md`);

    // Ensure docs directory exists
    const docsDir = path.dirname(dumpPath);
    if (!fs.existsSync(docsDir)) {
      fs.mkdirSync(docsDir, { recursive: true });
    }

    // Write JSON dump
    fs.writeFileSync(dumpPath, JSON.stringify(schemaDump, null, 2));

    // Write markdown summary
    const markdown = generateSummaryMarkdown(schemaDump);
    fs.writeFileSync(summaryPath, markdown);

    console.log('');
    console.log('✅ Schema dump completed!');
    console.log('');
    console.log('📄 Generated files:');
    console.log(`   📋 JSON Dump: ${dumpPath}`);
    console.log(`   📖 Summary: ${summaryPath}`);
    console.log('');
    console.log('📊 Database statistics:');
    console.log(`   📋 Total tables: ${schemaDump.summary.total_tables}`);
    console.log(`   👁️  Total views: ${schemaDump.summary.total_views}`);
    console.log(`   ✅ Accessible tables: ${schemaDump.summary.accessible_tables}`);
    console.log(`   🔍 Code-referenced tables: ${schemaDump.summary.code_referenced_tables}`);

    return { schemaDump, files: { dump: dumpPath, summary: summaryPath } };

  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  }
}

function generateSummaryMarkdown(schemaDump) {
  const { metadata, tables, views, summary } = schemaDump;

  return `# HeartConnect Database Schema Summary

**Generated:** ${metadata.generated_at}
**Tool:** ${metadata.tool}

## 📊 Overview

- **Total Tables:** ${summary.total_tables}
- **Total Views:** ${summary.total_views}
- **Accessible Tables:** ${summary.accessible_tables}
- **Code-Referenced Tables:** ${summary.code_referenced_tables}

## 📋 All Tables

${tables.map(t => `- \`${t.table_name}\` (${t.table_type}) ${t.status ? `- ${t.status}` : ''}`).join('\n')}

## 👁️ Views

${views.map(v => `- \`${v.table_name}\``).join('\n')}

## 🏷️ Table Categories

### User Management & Authentication
- \`auth.users\`, \`user_profiles\`, \`individual_user_profiles\`
- \`user_spiritual_profiles\`, \`consents\`, \`user_privacy_settings\`

### Spiritual Analysis & Vedic Systems
- \`spiritual_data_submissions\`, \`ai_analysis_status\`, \`analysis_workflow_status\`
- \`astrology_birthdata\`, \`palmistry_submissions\`, \`numerology_profiles\`

### Psychology & Assessment
- \`assessments\`, \`assessment_submissions\`, \`responses\`
- \`personality_assessments\`, \`comprehensive_personality_profiles\`

### AI/ML Predictions & Intelligence
- \`personal_predictions\`, \`relationship_predictions\`, \`prediction_models\`
- \`ml_model_outputs\`, \`prediction_accuracy_metrics\`

### Matchmaking & Compatibility
- \`partner_compatibility_matches\`, \`compatibility_analyses\`
- \`matchmaking_audit_log\`, \`individual_matchmaking_preferences\`

### Couples & Relationship Management
- \`couples\`, \`couple_members\`, \`enhanced_pair_codes\`
- \`relationship_analysis\`, \`relationship_health_scores\`

### Professional Services & Coaching
- \`coach_assignments\`, \`coaching_plans\`, \`therapy_sessions\`
- \`ai_coaching_sessions\`, \`coaching_relationship_patterns\`

### Communication & Messaging
- \`messages\`, \`secure_messages\`, \`conversations\`
- \`chat_rooms\`, \`message_attachments\`

### Community & Social Features
- \`community_members\`, \`forum_posts\`, \`peer_support_groups\`
- \`community_activity\`, \`community_leaderboard\`

### Analytics & Engagement
- \`usage_analytics\`, \`user_engagement\`, \`performance_metrics\`
- \`engagement_score_tracking\`, \`user_behavior_actions\`

---

*This summary provides an overview of the HeartConnect database schema for development and maintenance purposes.*
`;
}

// Execute if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  generateSimpleSchemaDump()
    .then(() => {
      console.log('🎉 Schema dump completed successfully!');
      process.exit(0);
    })
    .catch(error => {
      console.error('💥 Failed:', error);
      process.exit(1);
    });
}

export { generateSimpleSchemaDump };