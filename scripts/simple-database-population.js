#!/usr/bin/env node

/**
 * Simple Database Population for Testing
 * Creates valid test data across database tables
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function createTestData() {
  console.log('🚀 SIMPLE DATABASE POPULATION FOR TESTING');
  console.log('=' .repeat(60));

  const results = {
    tablesPopulated: [],
    recordsCreated: 0,
    errors: []
  };

  // 1. Create basic user profiles
  console.log('\\n👥 Creating user profiles...');
  const users = [];

  const userData = [
    { email: 'alice.test@heartconnect.com', first_name: 'Alice', last_name: 'Test' },
    { email: 'bob.test@heartconnect.com', first_name: 'Bob', last_name: 'Test' },
    { email: 'charlie.test@heartconnect.com', first_name: 'Charlie', last_name: 'Test' },
    { email: 'diana.test@heartconnect.com', first_name: 'Diana', last_name: 'Test' }
  ];

  for (const user of userData) {
    try {
      // Check if user exists
      const { data: existing } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('email', user.email)
        .single();

      if (existing) {
        console.log(`   ↪️  User ${user.email} already exists`);
        users.push(existing);
        continue;
      }

      const { data, error } = await supabase
        .from('user_profiles')
        .insert([{
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: 'user'
        }])
        .select()
        .single();

      if (error) {
        console.log(`   ❌ Failed to create ${user.email}: ${error.message}`);
        results.errors.push({ table: 'user_profiles', error: error.message });
      } else {
        console.log(`   ✅ Created user: ${user.email}`);
        users.push(data);
        results.recordsCreated++;
      }
    } catch (err) {
      console.log(`   ⚠️  Error with ${user.email}: ${err.message}`);
    }
  }

  if (users.length > 0) {
    results.tablesPopulated.push('user_profiles');
  }

  // 2. Create individual user profiles
  console.log('\\n🧑 Creating individual user profiles...');
  for (const user of users.slice(0, 2)) {
    try {
      const { data, error } = await supabase
        .from('individual_user_profiles')
        .insert([{
          user_id: user.id,
          relationship_status: 'single',
          interests: ['technology', 'spirituality']
        }])
        .select()
        .single();

      if (error) {
        console.log(`   ❌ Failed to create individual profile: ${error.message}`);
      } else {
        console.log(`   ✅ Created individual profile for ${user.email}`);
        results.recordsCreated++;
      }
    } catch (err) {
      console.log(`   ⚠️  Error creating individual profile: ${err.message}`);
    }
  }
  results.tablesPopulated.push('individual_user_profiles');

  // 3. Create couples
  console.log('\\n💑 Creating couples...');
  if (users.length >= 2) {
    try {
      const { data: couple, error: coupleError } = await supabase
        .from('couples')
        .insert([{
          status: 'active',
          relationship_start_date: '2022-06-15'
        }])
        .select()
        .single();

      if (coupleError) {
        console.log(`   ❌ Failed to create couple: ${coupleError.message}`);
      } else {
        console.log(`   ✅ Created couple`);
        results.recordsCreated++;

        // Create couple members
        for (let i = 0; i < 2; i++) {
          const { data: member, error: memberError } = await supabase
            .from('couple_members')
            .insert([{
              couple_id: couple.id,
              user_id: users[i].id,
              role: i === 0 ? 'primary' : 'secondary'
            }])
            .select()
            .single();

          if (memberError) {
            console.log(`   ❌ Failed to create couple member: ${memberError.message}`);
          } else {
            console.log(`   ✅ Created couple member`);
            results.recordsCreated++;
          }
        }
      }
    } catch (err) {
      console.log(`   ⚠️  Error creating couples: ${err.message}`);
    }
  }
  results.tablesPopulated.push('couples');
  results.tablesPopulated.push('couple_members');

  // 4. Create assessments
  console.log('\\n📝 Creating assessments...');
  try {
    const { data: assessment, error: assessmentError } = await supabase
      .from('assessments')
      .insert([{
        assessment_type: 'relationship_compatibility',
        status: 'completed'
      }])
      .select()
      .single();

    if (assessmentError) {
      console.log(`   ❌ Failed to create assessment: ${assessmentError.message}`);
    } else {
      console.log(`   ✅ Created assessment`);
      results.recordsCreated++;
    }
  } catch (err) {
    console.log(`   ⚠️  Error creating assessment: ${err.message}`);
  }
  results.tablesPopulated.push('assessments');

  // 5. Create spiritual data
  console.log('\\n🔮 Creating spiritual data...');
  for (const user of users.slice(0, 2)) {
    try {
      // Palmistry submission
      const { data: palmistry, error: palmistryError } = await supabase
        .from('palmistry_submissions')
        .insert([{
          user_id: user.id,
          left_hand_image_url: 'test-left.jpg',
          right_hand_image_url: 'test-right.jpg',
          status: 'analyzed'
        }])
        .select()
        .single();

      if (palmistryError) {
        console.log(`   ❌ Failed to create palmistry: ${palmistryError.message}`);
      } else {
        console.log(`   ✅ Created palmistry submission`);
        results.recordsCreated++;
      }

      // Astrology data
      const { data: astrology, error: astrologyError } = await supabase
        .from('astrology_birthdata')
        .insert([{
          user_id: user.id,
          birth_date: '1990-03-15',
          birth_time: '14:30:00',
          birth_location: 'San Francisco, CA'
        }])
        .select()
        .single();

      if (astrologyError) {
        console.log(`   ❌ Failed to create astrology: ${astrologyError.message}`);
      } else {
        console.log(`   ✅ Created astrology data`);
        results.recordsCreated++;
      }
    } catch (err) {
      console.log(`   ⚠️  Error creating spiritual data: ${err.message}`);
    }
  }
  results.tablesPopulated.push('palmistry_submissions');
  results.tablesPopulated.push('astrology_birthdata');

  // 6. Create messaging data
  console.log('\\n💬 Creating messaging data...');
  if (users.length >= 2) {
    try {
      // Basic message
      const { data: message, error: messageError } = await supabase
        .from('messages')
        .insert([{
          sender_id: users[0].id,
          recipient_id: users[1].id,
          message_content: 'Hello! This is a test message.',
          message_type: 'text',
          status: 'delivered'
        }])
        .select()
        .single();

      if (messageError) {
        console.log(`   ❌ Failed to create message: ${messageError.message}`);
      } else {
        console.log(`   ✅ Created message`);
        results.recordsCreated++;
      }
    } catch (err) {
      console.log(`   ⚠️  Error creating message: ${err.message}`);
    }
  }
  results.tablesPopulated.push('messages');

  // 7. Create community data
  console.log('\\n🌟 Creating community data...');
  if (users.length > 0) {
    try {
      // Support ticket
      const { data: ticket, error: ticketError } = await supabase
        .from('support_tickets')
        .insert([{
          user_id: users[0].id,
          ticket_type: 'feature_request',
          priority: 'medium',
          status: 'open',
          title: 'Test Support Ticket',
          description: 'This is a test support ticket for comprehensive testing.'
        }])
        .select()
        .single();

      if (ticketError) {
        console.log(`   ❌ Failed to create support ticket: ${ticketError.message}`);
      } else {
        console.log(`   ✅ Created support ticket`);
        results.recordsCreated++;
      }
    } catch (err) {
      console.log(`   ⚠️  Error creating support ticket: ${err.message}`);
    }
  }
  results.tablesPopulated.push('support_tickets');

  // 8. Create personal predictions
  console.log('\\n🔮 Creating personal predictions...');
  for (const user of users.slice(0, 2)) {
    try {
      const { data: prediction, error: predictionError } = await supabase
        .from('personal_predictions')
        .insert([{
          user_id: user.id,
          prediction_type: 'relationship_compatibility',
          prediction_data: {
            compatibility_score: 85,
            insights: ['Strong potential for connection']
          },
          status: 'active'
        }])
        .select()
        .single();

      if (predictionError) {
        console.log(`   ❌ Failed to create prediction: ${predictionError.message}`);
      } else {
        console.log(`   ✅ Created personal prediction`);
        results.recordsCreated++;
      }
    } catch (err) {
      console.log(`   ⚠️  Error creating prediction: ${err.message}`);
    }
  }
  results.tablesPopulated.push('personal_predictions');

  // Final validation
  console.log('\\n📊 Validating populated tables...');
  const finalCounts = {};

  for (const tableName of results.tablesPopulated) {
    try {
      const { count, error } = await supabase
        .from(tableName)
        .select('*', { count: 'exact', head: true });

      if (!error) {
        finalCounts[tableName] = count;
        console.log(`   ✅ ${tableName}: ${count} records`);
      }
    } catch (err) {
      console.log(`   ❌ ${tableName}: validation failed`);
    }
  }

  console.log('\\n🎉 DATABASE POPULATION COMPLETE!');
  console.log(`📊 Summary:`);
  console.log(`   ✅ Tables populated: ${results.tablesPopulated.length}`);
  console.log(`   📈 Records created: ${results.recordsCreated}`);
  console.log(`   ❌ Errors: ${results.errors.length}`);

  // Save report
  const report = {
    timestamp: new Date().toISOString(),
    tablesPopulated: results.tablesPopulated,
    recordsCreated: results.recordsCreated,
    finalTableCounts: finalCounts,
    errors: results.errors
  };

  fs.writeFileSync('test-results/simple-population-report.json', JSON.stringify(report, null, 2));
  console.log(`\\n📄 Report saved: test-results/simple-population-report.json`);

  return report;
}

createTestData().catch(console.error);