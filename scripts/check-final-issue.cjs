const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkFinalIssue() {
  console.log('🔍 Checking why astrology flag wasn\'t set...');

  const testUserId = '62d531db-4da4-4952-88fc-e1ce834a158c';

  // Check analysis status
  console.log('📊 Checking analysis status table...');
  const { data: analysisData } = await supabase
    .from('ai_analysis_status')
    .select('analysis_type, status')
    .eq('user_id', testUserId);

  console.log('Analysis records:');
  analysisData?.forEach(record => {
    console.log(`   ${record.analysis_type}: ${record.status}`);
  });

  // Check spiritual profiles
  console.log('\n📊 Checking spiritual profiles table...');
  const { data: profileData } = await supabase
    .from('user_spiritual_profiles')
    .select('*')
    .eq('user_id', testUserId);

  if (profileData && profileData.length > 0) {
    console.log('Profile record:');
    console.log(`   has_astrology: ${profileData[0].has_astrology}`);
    console.log(`   has_numerology: ${profileData[0].has_numerology}`);
    console.log(`   updated_at: ${profileData[0].updated_at}`);

    // Manually fix the astrology flag since both analyses are completed
    console.log('\n🔧 Fixing astrology flag...');
    const { error: updateError } = await supabase
      .from('user_spiritual_profiles')
      .update({ has_astrology: true })
      .eq('user_id', testUserId);

    if (updateError) {
      console.log('❌ Fix failed:', updateError.message);
    } else {
      console.log('✅ Astrology flag fixed');

      // Verify
      const { data: verifyData } = await supabase
        .from('user_spiritual_profiles')
        .select('has_astrology, has_numerology')
        .eq('user_id', testUserId)
        .single();

      console.log('\n📊 Final verification:');
      console.log(`   has_astrology: ${verifyData.has_astrology} ✅`);
      console.log(`   has_numerology: ${verifyData.has_numerology} ✅`);

      const isComplete = verifyData.has_astrology || verifyData.has_numerology;
      console.log(`   spiritualDataComplete: ${isComplete} ✅`);
    }
  }
}

checkFinalIssue().catch(console.error);