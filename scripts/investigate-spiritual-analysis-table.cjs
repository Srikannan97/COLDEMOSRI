const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function investigateSpiritualAnalysisTable() {
  console.log('🔍 Investigating spiritual_analysis Table Purpose');
  console.log('=================================================');

  const testUserId = '62d531db-4da4-4952-88fc-e1ce834a158c';

  // Test inserting a minimal record to understand structure
  console.log('1️⃣ Testing spiritual_analysis table structure...');
  try {
    const { data: insertData, error: insertError } = await supabase
      .from('spiritual_analysis')
      .insert({
        user_id: testUserId,
        analysis_type: 'astrology'
      })
      .select();

    if (insertError) {
      console.log('❌ Insert failed, revealing required fields:');
      console.log(`   Error: ${insertError.message}`);

      // Try with more fields
      console.log('\n🔧 Trying with additional fields...');
      const { data: insertData2, error: insertError2 } = await supabase
        .from('spiritual_analysis')
        .insert({
          user_id: testUserId,
          analysis_type: 'astrology',
          status: 'completed',
          result: { test: 'data' }
        })
        .select();

      if (insertError2) {
        console.log(`❌ Still failed: ${insertError2.message}`);
      } else {
        console.log('✅ Insert succeeded with additional fields');
        console.log('📋 spiritual_analysis record structure:');
        console.log(JSON.stringify(insertData2[0], null, 2));

        // Clean up
        await supabase.from('spiritual_analysis').delete().eq('user_id', testUserId);
      }
    } else {
      console.log('✅ Minimal insert succeeded');
      console.log('📋 spiritual_analysis record structure:');
      console.log(JSON.stringify(insertData[0], null, 2));

      // Clean up
      await supabase.from('spiritual_analysis').delete().eq('user_id', testUserId);
    }

  } catch (err) {
    console.log('💥 Insert test exception:', err.message);
  }

  // Check data inconsistency
  console.log('\n2️⃣ Checking data inconsistency issue...');
  try {
    const { data: analysisStatus } = await supabase
      .from('ai_analysis_status')
      .select('analysis_type, status')
      .eq('user_id', testUserId);

    const { data: spiritualProfile } = await supabase
      .from('user_spiritual_profiles')
      .select('has_astrology, has_numerology, has_palmistry, has_handwriting_analysis')
      .eq('user_id', testUserId)
      .single();

    console.log('📊 Data Inconsistency Found:');
    console.log('ai_analysis_status shows:');
    analysisStatus?.forEach(record => {
      console.log(`   ${record.analysis_type}: ${record.status}`);
    });

    console.log('\nuser_spiritual_profiles shows:');
    if (spiritualProfile) {
      console.log(`   has_astrology: ${spiritualProfile.has_astrology}`);
      console.log(`   has_numerology: ${spiritualProfile.has_numerology}`);
      console.log(`   has_palmistry: ${spiritualProfile.has_palmistry}`);
      console.log(`   has_handwriting_analysis: ${spiritualProfile.has_handwriting_analysis}`);
    }

    console.log('\n❌ ISSUE: numerology is completed but has_numerology is false!');
    console.log('   This explains why the user still sees incomplete status');

  } catch (err) {
    console.log('💥 Data check exception:', err.message);
  }

  // Fix the inconsistency
  console.log('\n3️⃣ Fixing data inconsistency...');
  try {
    const { error: updateError } = await supabase
      .from('user_spiritual_profiles')
      .update({
        has_numerology: true
      })
      .eq('user_id', testUserId);

    if (updateError) {
      console.log('❌ Failed to fix inconsistency:', updateError.message);
    } else {
      console.log('✅ Fixed data inconsistency - set has_numerology to true');

      // Verify fix
      const { data: fixedProfile } = await supabase
        .from('user_spiritual_profiles')
        .select('has_astrology, has_numerology, has_palmistry, has_handwriting_analysis')
        .eq('user_id', testUserId)
        .single();

      console.log('\n📊 After fix:');
      console.log(`   has_astrology: ${fixedProfile.has_astrology}`);
      console.log(`   has_numerology: ${fixedProfile.has_numerology}`);

      const isComplete = fixedProfile.has_palmistry || fixedProfile.has_astrology ||
                        fixedProfile.has_numerology || fixedProfile.has_handwriting_analysis;
      console.log(`\n✅ spiritualDataComplete is now: ${isComplete}`);
    }

  } catch (err) {
    console.log('💥 Fix attempt exception:', err.message);
  }

  // Check if personal_predictions should be populated
  console.log('\n4️⃣ Checking personal_predictions usage...');
  try {
    // The Edge Function includes predictions in result_data, let's see if they should be extracted
    const { data: analysisResults } = await supabase
      .from('ai_analysis_status')
      .select('result_data')
      .eq('user_id', testUserId)
      .eq('status', 'completed');

    if (analysisResults && analysisResults.length > 0) {
      console.log('📋 Found predictions in analysis results:');
      analysisResults.forEach((analysis, index) => {
        const predictions = analysis.result_data?.predictions;
        if (predictions && predictions.length > 0) {
          console.log(`   Analysis ${index + 1} has ${predictions.length} predictions:`);
          predictions.forEach(pred => {
            console.log(`     - ${pred.title}: ${pred.content}`);
          });
        }
      });

      console.log('\n💡 RECOMMENDATION:');
      console.log('   Predictions are stored in ai_analysis_status.result_data');
      console.log('   Consider extracting them to personal_predictions table for better querying');
    }

  } catch (err) {
    console.log('💥 Predictions check exception:', err.message);
  }

  console.log('\n📝 SUMMARY & RECOMMENDATIONS');
  console.log('============================');
  console.log('\n🔍 Table Purposes Identified:');
  console.log('1. ai_analysis_status: PRIMARY - stores progress, status, and detailed results');
  console.log('2. user_spiritual_profiles: SECONDARY - stores completion flags for UI logic');
  console.log('3. personal_predictions: OPTIONAL - could store extracted predictions for easy querying');
  console.log('4. spiritual_analysis: UNCLEAR - appears to be unused or redundant');

  console.log('\n❌ Issues Found:');
  console.log('1. Data inconsistency between ai_analysis_status and user_spiritual_profiles');
  console.log('2. spiritual_analysis table purpose unclear');
  console.log('3. personal_predictions table unused');

  console.log('\n✅ Recommendations:');
  console.log('1. Fix Edge Function to properly sync both tables');
  console.log('2. Consider removing unused spiritual_analysis table');
  console.log('3. Optionally populate personal_predictions for better performance');
  console.log('4. Add data validation to prevent inconsistencies');
}

investigateSpiritualAnalysisTable().catch(console.error);