const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testValidAnalysisTypes() {
  console.log('🔍 Testing Valid Analysis Types');
  console.log('===============================');

  const testUserId = 'b6bbc357-c41d-4956-98d6-036d9179dcf7'; // Proper UUID
  const validTypes = ['astrology', 'numerology', 'palmistry', 'handwriting'];

  for (const analysisType of validTypes) {
    console.log(`\n🧪 Testing '${analysisType}' analysis type...`);

    try {
      const { data: testData, error: testError } = await supabase
        .from('ai_analysis_status')
        .insert({
          user_id: testUserId,
          analysis_type: analysisType,
          status: 'completed'
        })
        .select();

      if (testError) {
        console.log(`❌ '${analysisType}' failed:`, testError.message);
      } else {
        console.log(`✅ '${analysisType}' works!`);
        console.log('📋 Available columns:');
        console.log(Object.keys(testData[0]));

        if (analysisType === 'astrology') {
          console.log('📋 Full record structure (astrology):');
          console.log(JSON.stringify(testData[0], null, 2));
        }

        // Clean up
        await supabase.from('ai_analysis_status').delete().eq('user_id', testUserId).eq('analysis_type', analysisType);
      }
    } catch (err) {
      console.log(`💥 '${analysisType}' exception:`, err.message);
    }
  }

  // Now test with additional columns that the Edge Function uses
  console.log('\n🎯 Testing Edge Function compatible insert...');
  try {
    const workingRecord = {
      user_id: testUserId,
      analysis_type: 'astrology',
      status: 'completed',
      progress_percentage: 100,
      result_data: {
        analysisType: 'astrology',
        mainAnalysis: 'Test analysis',
        confidence: 85
      }
      // Don't include the problematic processing_started_at and processing_completed_at
    };

    const { data: finalData, error: finalError } = await supabase
      .from('ai_analysis_status')
      .upsert(workingRecord)
      .select();

    if (finalError) {
      console.log('❌ Edge Function compatible insert failed:', finalError.message);
    } else {
      console.log('✅ Edge Function compatible insert succeeded!');
      console.log('📋 Successfully stored record:');
      console.log(JSON.stringify(finalData[0], null, 2));

      // This is what the Edge Function should do!
      console.log('\n🎉 SOLUTION FOUND:');
      console.log('   Remove processing_started_at and processing_completed_at from Edge Function');
      console.log('   Use only: user_id, analysis_type, status, progress_percentage, result_data');

      // Clean up
      await supabase.from('ai_analysis_status').delete().eq('user_id', testUserId);
    }
  } catch (err) {
    console.log('💥 Final test exception:', err.message);
  }

  console.log('\n🏁 Valid analysis types test complete');
}

testValidAnalysisTypes().catch(console.error);