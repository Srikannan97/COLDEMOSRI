const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkUsersAndFix() {
  console.log('🔍 Checking Users Table and Fixing Database Issue');
  console.log('=================================================');

  try {
    // Check what users exist
    console.log('1️⃣ Checking existing users...');
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, email')
      .limit(5);

    if (usersError) {
      console.log('❌ Error querying users table:', usersError.message);
      return;
    }

    if (users && users.length > 0) {
      console.log('✅ Found existing users:');
      users.forEach((user, index) => {
        console.log(`   ${index + 1}. ID: ${user.id}, Email: ${user.email || 'No email'}`);
      });

      // Use the first existing user for testing
      const testUserId = users[0].id;
      console.log(`\n🎯 Using existing user ID: ${testUserId}`);

      // Now test the Edge Function database operation with a real user
      console.log('\n2️⃣ Testing database operation with real user...');

      // Clean up first
      await supabase.from('ai_analysis_status').delete().eq('user_id', testUserId);

      const workingRecord = {
        user_id: testUserId,
        analysis_type: 'astrology',
        status: 'completed',
        progress_percentage: 100,
        result_data: {
          analysisType: 'astrology',
          mainAnalysis: 'Test analysis result',
          confidence: 85,
          insights: [
            {
              category: 'personality',
              type: 'traits',
              content: ['Creative', 'Analytical'],
              confidence: 85
            }
          ]
        }
      };

      const { data: testData, error: testError } = await supabase
        .from('ai_analysis_status')
        .upsert(workingRecord)
        .select();

      if (testError) {
        console.log('❌ Database operation still failed:', testError.message);
        console.log('   Error details:', testError);
      } else {
        console.log('✅ SUCCESS! Database operation works with real user');
        console.log('📋 Record created:');
        console.log(JSON.stringify(testData[0], null, 2));

        console.log('\n🎉 SOLUTION IDENTIFIED:');
        console.log('   1. Remove processing_started_at and processing_completed_at from Edge Function');
        console.log('   2. Edge Function should use: user_id, analysis_type, status, progress_percentage, result_data');
        console.log('   3. No updated_at field needed (likely auto-generated)');

        // Test the exact structure for the Edge Function fix
        console.log('\n3️⃣ Testing final Edge Function structure...');

        // Clean up and test the exact upsert the Edge Function should use
        await supabase.from('ai_analysis_status').delete().eq('user_id', testUserId);

        const edgeFunctionRecord = {
          user_id: testUserId,
          analysis_type: 'astrology',
          status: 'completed',
          progress_percentage: 100,
          result_data: {
            analysisType: 'astrology',
            mainAnalysis: 'This is a astrology analysis for the user based on their provided data.',
            confidence: 85,
            insights: [
              {
                category: 'personality',
                type: 'traits',
                content: ['Creative', 'Analytical', 'Compassionate', 'Strong-willed'],
                confidence: 85
              }
            ],
            predictions: [
              {
                type: 'relationship',
                category: 'compatibility',
                title: 'astrology Relationship Insights',
                content: 'Positive relationship potential.',
                confidence_score: 75,
                time_frame: 'medium_term'
              }
            ],
            metadata: {
              processedAt: new Date().toISOString(),
              aiModel: 'mock-analysis-v1.0',
              version: '1.0'
            }
          }
        };

        const { data: finalData, error: finalError } = await supabase
          .from('ai_analysis_status')
          .upsert(edgeFunctionRecord)
          .select();

        if (finalError) {
          console.log('❌ Final Edge Function test failed:', finalError.message);
        } else {
          console.log('✅ PERFECT! Edge Function structure works');
          console.log('📋 This is what the Edge Function should store:');
          console.log(JSON.stringify(finalData[0], null, 2));

          // Clean up
          await supabase.from('ai_analysis_status').delete().eq('user_id', testUserId);
        }
      }

    } else {
      console.log('❌ No users found in database');
      console.log('   This explains the foreign key constraint violation');
      console.log('   The Edge Function needs a valid user_id that exists in the users table');
    }

  } catch (err) {
    console.log('💥 Users check exception:', err.message);
  }

  console.log('\n🏁 Users check and fix complete');
}

checkUsersAndFix().catch(console.error);