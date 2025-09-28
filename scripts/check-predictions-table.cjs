const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkPredictionsTable() {
  console.log('🔍 Checking predictions table and manual insertion...');

  const testUserId = '62d531db-4da4-4952-88fc-e1ce834a158c';

  // 1. Check if table exists by trying to query it
  console.log('\n1️⃣ Testing table accessibility...');
  try {
    const { data, error } = await supabase
      .from('personal_predictions')
      .select('*')
      .limit(1);

    if (error) {
      console.log('❌ Table access error:', error.message);
      console.log('   Error code:', error.code);
      return;
    } else {
      console.log('✅ personal_predictions table exists and is accessible');
      console.log(`   Current records: ${data?.length || 0}`);
    }
  } catch (err) {
    console.log('💥 Table access exception:', err.message);
    return;
  }

  // 2. Try manual prediction insertion
  console.log('\n2️⃣ Testing manual prediction insertion...');
  try {
    const testPrediction = {
      user_id: testUserId,
      couple_id: null,
      prediction_type: 'personal',
      category: 'love',
      title: 'Test Love Prediction',
      description: 'A test prediction for debugging',
      prediction_text: 'This is a test prediction to verify the table structure.',
      confidence_score: 0.85,
      time_frame: 'Test timeframe',
      source_analysis: ['astrology'],
      enhancement_history: []
    };

    const { data: insertResult, error: insertError } = await supabase
      .from('personal_predictions')
      .insert(testPrediction)
      .select()
      .single();

    if (insertError) {
      console.log('❌ Manual insertion failed:', insertError.message);
      console.log('   Error details:', insertError);
    } else {
      console.log('✅ Manual insertion successful');
      console.log('   Inserted prediction ID:', insertResult.id);

      // Clean up
      await supabase.from('personal_predictions').delete().eq('id', insertResult.id);
      console.log('✅ Test record cleaned up');
    }
  } catch (err) {
    console.log('💥 Manual insertion exception:', err.message);
  }

  // 3. Test the spiritual analysis function with debug output
  console.log('\n3️⃣ Testing spiritual analysis function with debug...');
  try {
    const { data: response, error } = await supabase.functions.invoke('spiritual-analysis', {
      body: {
        userId: testUserId,
        analysisType: 'astrology',
        data: {
          birthDate: '1979-10-27',
          birthTime: '21:00',
          birthLocation: 'Delhi, India'
        }
      }
    });

    if (error) {
      console.log('❌ Function call failed:', error.message);
    } else {
      console.log('✅ Function call successful');
      console.log('   Response:', JSON.stringify(response, null, 2));
    }

    // Check if any predictions were created
    await new Promise(resolve => setTimeout(resolve, 3000)); // Wait 3 seconds

    const { data: predictions } = await supabase
      .from('personal_predictions')
      .select('*')
      .eq('user_id', testUserId);

    console.log(`🔮 Predictions found after function call: ${predictions?.length || 0}`);
    if (predictions && predictions.length > 0) {
      predictions.forEach(pred => {
        console.log(`   📜 ${pred.title} (${pred.category})`);
      });
    }

  } catch (err) {
    console.log('💥 Function test exception:', err.message);
  }

  // 4. Check analysis status table
  console.log('\n4️⃣ Checking analysis status...');
  try {
    const { data: analysisData } = await supabase
      .from('ai_analysis_status')
      .select('*')
      .eq('user_id', testUserId);

    console.log(`📊 Analysis records: ${analysisData?.length || 0}`);
    analysisData?.forEach(record => {
      console.log(`   ${record.analysis_type}: ${record.status}`);
    });
  } catch (err) {
    console.log('💥 Analysis status check failed:', err.message);
  }
}

checkPredictionsTable().catch(console.error);