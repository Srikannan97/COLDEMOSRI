const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function debugDatabaseError() {
  console.log('🔍 Debugging Database Error in Edge Function');
  console.log('==============================================');

  const testUserId = 'b6bbc357-c41d-4956-98d6-036d9179dcf7';
  const testData = {
    userId: testUserId,
    analysisType: 'astrology',
    data: {
      birthDate: '1990-01-01',
      birthTime: '12:00',
      birthLocation: 'New York, NY'
    }
  };

  // Clean up first
  console.log('🧹 Cleaning up test data...');
  try {
    await supabase.from('ai_analysis_status').delete().eq('user_id', testUserId);
    console.log('✅ Test data cleaned');
  } catch (err) {
    console.log('⚠️ Cleanup error:', err.message);
  }

  // Step 1: Test direct database operation (what the function should do)
  console.log('\n1️⃣ Testing direct database upsert operation...');
  try {
    const mockAnalysisResult = {
      analysisType: 'astrology',
      mainAnalysis: 'Test analysis result',
      confidence: 85,
      insights: [
        {
          category: 'personality',
          type: 'traits',
          content: ['Test trait'],
          confidence: 85
        }
      ],
      predictions: [
        {
          type: 'relationship',
          category: 'compatibility',
          title: 'Test Insights',
          content: 'Test prediction content',
          confidence_score: 75,
          time_frame: 'medium_term'
        }
      ],
      metadata: {
        processedAt: new Date().toISOString(),
        aiModel: 'test-v1.0',
        version: '1.0'
      }
    };

    const { data: insertResult, error: insertError } = await supabase
      .from('ai_analysis_status')
      .upsert({
        user_id: testUserId,
        analysis_type: 'astrology',
        status: 'completed',
        progress_percentage: 100,
        result_data: mockAnalysisResult,
        processing_started_at: new Date().toISOString(),
        processing_completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

    if (insertError) {
      console.log('❌ Direct database upsert failed:', insertError.message);
      console.log('   Error details:', insertError);
      console.log('   Error code:', insertError.code);
      console.log('   Error hint:', insertError.hint);
    } else {
      console.log('✅ Direct database upsert succeeded');
      console.log('   Result:', insertResult);
    }

  } catch (err) {
    console.log('💥 Direct database operation exception:', err.message);
  }

  // Step 2: Check if record was created
  console.log('\n2️⃣ Checking if record was created...');
  try {
    const { data: checkData, error: checkError } = await supabase
      .from('ai_analysis_status')
      .select('*')
      .eq('user_id', testUserId);

    if (checkError) {
      console.log('❌ Error checking record:', checkError.message);
    } else if (!checkData || checkData.length === 0) {
      console.log('❌ No record found - database operation failed');
    } else {
      console.log('✅ Record found successfully');
      console.log('   Record count:', checkData.length);
      console.log('   Record data:', JSON.stringify(checkData[0], null, 2));
    }
  } catch (err) {
    console.log('💥 Record check exception:', err.message);
  }

  // Step 3: Test function call and compare
  console.log('\n3️⃣ Testing Edge Function call...');
  try {
    // Clean up again
    await supabase.from('ai_analysis_status').delete().eq('user_id', testUserId);

    const startTime = Date.now();
    const { data: functionResult, error: functionError } = await supabase.functions.invoke('spiritual-analysis', {
      body: testData
    });
    const duration = Date.now() - startTime;

    if (functionError) {
      console.log(`❌ Function call failed (${duration}ms):`, functionError.message);
    } else {
      console.log(`✅ Function call succeeded (${duration}ms)`);
      console.log('   Function success:', functionResult?.success);
      console.log('   Function message:', functionResult?.message);
    }

    // Wait and check database again
    await new Promise(resolve => setTimeout(resolve, 1000));

    const { data: finalCheck, error: finalError } = await supabase
      .from('ai_analysis_status')
      .select('*')
      .eq('user_id', testUserId);

    if (finalError) {
      console.log('❌ Final check error:', finalError.message);
    } else if (!finalCheck || finalCheck.length === 0) {
      console.log('❌ CONFIRMED: Edge Function does NOT write to database');
      console.log('   Function returns success but database remains empty');
      console.log('   This explains why UI stays in processing state');
    } else {
      console.log('✅ Edge Function successfully wrote to database');
    }

  } catch (err) {
    console.log('💥 Function test exception:', err.message);
  }

  console.log('\n🎯 DIAGNOSIS:');
  console.log('   If direct database operation works but Edge Function doesn\'t,');
  console.log('   the issue is in the Edge Function\'s database operation code.');
  console.log('   Check the upsert syntax, environment variables, or RLS policies.');
}

debugDatabaseError().catch(console.error);