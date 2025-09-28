const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkSpiritualProfileTable() {
  console.log('🔍 Checking user_spiritual_profiles Table');
  console.log('=========================================');

  const testUserId = '62d531db-4da4-4952-88fc-e1ce834a158c'; // From the logs

  try {
    // Check if user has spiritual profile data
    console.log(`1️⃣ Checking spiritual profile for user: ${testUserId}`);
    const { data: spiritualData, error: spiritualError } = await supabase
      .from('user_spiritual_profiles')
      .select('*')
      .eq('user_id', testUserId);

    if (spiritualError) {
      console.log('❌ Error querying spiritual profiles:', spiritualError.message);
    } else if (!spiritualData || spiritualData.length === 0) {
      console.log('❌ No spiritual profile found for this user');
      console.log('   This explains why spiritualDataComplete is false!');

      // Check what the table structure should be
      console.log('\n2️⃣ Testing spiritual profile creation...');

      const testSpiritualProfile = {
        user_id: testUserId,
        has_astrology: true,
        has_numerology: true,
        has_palmistry: false,
        has_handwriting_analysis: false
      };

      const { data: createResult, error: createError } = await supabase
        .from('user_spiritual_profiles')
        .upsert(testSpiritualProfile)
        .select();

      if (createError) {
        console.log('❌ Failed to create spiritual profile:', createError.message);
        console.log('   Error details:', createError);
      } else {
        console.log('✅ Created spiritual profile successfully!');
        console.log('📋 Spiritual profile structure:');
        console.log(JSON.stringify(createResult[0], null, 2));

        console.log('\n🎉 SOLUTION:');
        console.log('   The Edge Function must also update user_spiritual_profiles table');
        console.log('   to mark which analyses are completed (has_astrology, has_numerology, etc.)');
      }

    } else {
      console.log('✅ Found existing spiritual profile:');
      console.log(JSON.stringify(spiritualData[0], null, 2));

      console.log('\n📊 Analysis:');
      console.log(`   has_astrology: ${spiritualData[0].has_astrology}`);
      console.log(`   has_numerology: ${spiritualData[0].has_numerology}`);
      console.log(`   has_palmistry: ${spiritualData[0].has_palmistry}`);
      console.log(`   has_handwriting_analysis: ${spiritualData[0].has_handwriting_analysis}`);

      const isComplete = spiritualData[0].has_palmistry || spiritualData[0].has_astrology ||
                        spiritualData[0].has_numerology || spiritualData[0].has_handwriting_analysis;
      console.log(`   spiritualDataComplete should be: ${isComplete}`);
    }

    // Check ai_analysis_status for comparison
    console.log('\n3️⃣ Checking ai_analysis_status for comparison...');
    const { data: analysisData, error: analysisError } = await supabase
      .from('ai_analysis_status')
      .select('analysis_type, status')
      .eq('user_id', testUserId)
      .eq('status', 'completed');

    if (analysisError) {
      console.log('❌ Error querying analysis status:', analysisError.message);
    } else {
      console.log('✅ Completed analyses in ai_analysis_status:');
      analysisData?.forEach(analysis => {
        console.log(`   ${analysis.analysis_type}: ${analysis.status}`);
      });

      console.log('\n🔧 SYNCHRONIZATION NEEDED:');
      console.log('   user_spiritual_profiles needs to be updated when analyses complete');
      console.log('   to reflect the completed analyses from ai_analysis_status');
    }

  } catch (err) {
    console.log('💥 Spiritual profile check exception:', err.message);
  }

  console.log('\n🏁 Spiritual profile check complete');
}

checkSpiritualProfileTable().catch(console.error);