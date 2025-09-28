const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testDatabaseIntegration() {
  console.log('🔍 Testing Database Integration for Spiritual Analysis');
  console.log('=====================================================');

  const testUserId = 'test-db-integration-456';

  // Step 1: Test function execution and capture response
  console.log('\n1️⃣ Testing function execution and response...');
  try {
    const startTime = Date.now();
    const { data: response, error } = await supabase.functions.invoke('spiritual-analysis', {
      body: {
        userId: testUserId,
        analysisType: 'astrology',
        data: {
          birthDate: '1990-01-01',
          birthTime: '12:00',
          birthLocation: 'New York, NY'
        }
      }
    });
    const duration = Date.now() - startTime;

    if (error) {
      console.log(`❌ Function error (${duration}ms):`, error.message);
      return;
    }

    console.log(`✅ Function completed (${duration}ms)`);
    console.log('📋 Response details:');
    console.log('   Success:', response?.success);
    console.log('   Analysis Type:', response?.analysisType);
    console.log('   Message:', response?.message);
    console.log('   Result Structure:', response?.result ? Object.keys(response.result) : 'No result');

  } catch (err) {
    console.log(`💥 Function exception:`, err.message);
    return;
  }

  // Step 2: Check ai_analysis_status table
  console.log('\n2️⃣ Checking ai_analysis_status table...');
  try {
    const { data: statusData, error: statusError } = await supabase
      .from('ai_analysis_status')
      .select('*')
      .eq('user_id', testUserId)
      .eq('analysis_type', 'astrology');

    if (statusError) {
      console.log('❌ Error querying ai_analysis_status:', statusError.message);
    } else if (!statusData || statusData.length === 0) {
      console.log('⚠️ No records found in ai_analysis_status table');
    } else {
      console.log(`✅ Found ${statusData.length} record(s) in ai_analysis_status:`);
      statusData.forEach((record, index) => {
        console.log(`   Record ${index + 1}:`);
        console.log(`     Status: ${record.status}`);
        console.log(`     Progress: ${record.progress_percentage}%`);
        console.log(`     Result Data: ${record.result_data ? 'Present' : 'Missing'}`);
        console.log(`     Updated: ${record.updated_at}`);
        console.log(`     Processing Started: ${record.processing_started_at || 'Not set'}`);
        console.log(`     Processing Completed: ${record.processing_completed_at || 'Not set'}`);
      });
    }
  } catch (err) {
    console.log(`💥 Database query exception:`, err.message);
  }

  // Step 3: Check user_spiritual_profiles table
  console.log('\n3️⃣ Checking user_spiritual_profiles table...');
  try {
    const { data: profileData, error: profileError } = await supabase
      .from('user_spiritual_profiles')
      .select('*')
      .eq('user_id', testUserId);

    if (profileError) {
      console.log('❌ Error querying user_spiritual_profiles:', profileError.message);
    } else if (!profileData || profileData.length === 0) {
      console.log('⚠️ No records found in user_spiritual_profiles table');
    } else {
      console.log(`✅ Found ${profileData.length} record(s) in user_spiritual_profiles:`);
      profileData.forEach((record, index) => {
        console.log(`   Record ${index + 1}:`);
        console.log(`     Has Astrology: ${record.has_astrology}`);
        console.log(`     Has Numerology: ${record.has_numerology}`);
        console.log(`     Has Palmistry: ${record.has_palmistry}`);
        console.log(`     Has Handwriting: ${record.has_handwriting_analysis}`);
        console.log(`     Updated: ${record.updated_at}`);
      });
    }
  } catch (err) {
    console.log(`💥 Database profile query exception:`, err.message);
  }

  // Step 4: Check personal_predictions table
  console.log('\n4️⃣ Checking personal_predictions table...');
  try {
    const { data: predictionsData, error: predictionsError } = await supabase
      .from('personal_predictions')
      .select('*')
      .eq('user_id', testUserId);

    if (predictionsError) {
      console.log('❌ Error querying personal_predictions:', predictionsError.message);
    } else if (!predictionsData || predictionsData.length === 0) {
      console.log('⚠️ No records found in personal_predictions table');
    } else {
      console.log(`✅ Found ${predictionsData.length} prediction(s) in personal_predictions:`);
      predictionsData.forEach((record, index) => {
        console.log(`   Prediction ${index + 1}:`);
        console.log(`     Type: ${record.prediction_type}`);
        console.log(`     Category: ${record.prediction_category}`);
        console.log(`     Title: ${record.prediction_title}`);
        console.log(`     Confidence: ${record.confidence_score}`);
        console.log(`     Generated: ${record.generated_at}`);
      });
    }
  } catch (err) {
    console.log(`💥 Database predictions query exception:`, err.message);
  }

  // Step 5: Test with another analysis type (numerology)
  console.log('\n5️⃣ Testing numerology analysis...');
  try {
    const startTime = Date.now();
    const { data: response, error } = await supabase.functions.invoke('spiritual-analysis', {
      body: {
        userId: testUserId,
        analysisType: 'numerology',
        data: {
          birthDate: '1990-01-01',
          fullBirthName: 'John Michael Smith'
        }
      }
    });
    const duration = Date.now() - startTime;

    if (error) {
      console.log(`❌ Numerology function error (${duration}ms):`, error.message);
    } else {
      console.log(`✅ Numerology function completed (${duration}ms)`);
      console.log('   Success:', response?.success);
    }
  } catch (err) {
    console.log(`💥 Numerology function exception:`, err.message);
  }

  // Step 6: Final status check
  console.log('\n6️⃣ Final database status check...');
  try {
    const { data: finalStatus, error: finalError } = await supabase
      .from('ai_analysis_status')
      .select('*')
      .eq('user_id', testUserId)
      .order('updated_at', { ascending: false });

    if (finalError) {
      console.log('❌ Error in final status check:', finalError.message);
    } else {
      console.log(`📊 Final Status Summary (${finalStatus?.length || 0} records):`);
      finalStatus?.forEach((record, index) => {
        console.log(`   ${record.analysis_type}: ${record.status} (${record.progress_percentage}%)`);
      });
    }
  } catch (err) {
    console.log(`💥 Final status check exception:`, err.message);
  }

  console.log('\n🏁 Database integration test complete');
}

testDatabaseIntegration().catch(console.error);