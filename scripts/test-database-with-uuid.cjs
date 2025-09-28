const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testWithUUID() {
  console.log('🔍 Testing Spiritual Analysis with Valid UUID');
  console.log('============================================');

  // Use a valid UUID
  const testUserId = 'b6bbc357-c41d-4956-98d6-036d9179dcf7';

  // Step 1: Clear any existing data for this test user
  console.log('\n🧹 Cleaning up existing test data...');
  try {
    await supabase.from('ai_analysis_status').delete().eq('user_id', testUserId);
    await supabase.from('user_spiritual_profiles').delete().eq('user_id', testUserId);
    await supabase.from('personal_predictions').delete().eq('user_id', testUserId);
    console.log('✅ Test data cleared');
  } catch (err) {
    console.log('⚠️ Error clearing test data (continuing):', err.message);
  }

  // Step 2: Test function execution
  console.log('\n1️⃣ Testing function execution...');
  let functionResponse;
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

    functionResponse = response;
    console.log(`✅ Function completed (${duration}ms)`);
    console.log('📋 Response:', JSON.stringify(response, null, 2));

  } catch (err) {
    console.log(`💥 Function exception:`, err.message);
    return;
  }

  // Step 3: Wait a moment for database writes
  console.log('\n⏳ Waiting 2 seconds for database writes...');
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Step 4: Check ai_analysis_status table
  console.log('\n2️⃣ Checking ai_analysis_status table...');
  try {
    const { data: statusData, error: statusError } = await supabase
      .from('ai_analysis_status')
      .select('*')
      .eq('user_id', testUserId);

    if (statusError) {
      console.log('❌ Error querying ai_analysis_status:', statusError.message);
    } else if (!statusData || statusData.length === 0) {
      console.log('❌ No records found in ai_analysis_status table - DATABASE UPDATE FAILED');

      // Let's check what error might have occurred
      console.log('\n🔍 Debugging database issue...');
      console.log('   Function returned success:', functionResponse?.success);
      console.log('   Function message:', functionResponse?.message);

    } else {
      console.log(`✅ Found ${statusData.length} record(s) in ai_analysis_status - DATABASE UPDATE SUCCESSFUL!`);
      statusData.forEach((record, index) => {
        console.log(`   Record ${index + 1}:`);
        console.log(`     Status: ${record.status}`);
        console.log(`     Progress: ${record.progress_percentage}%`);
        console.log(`     Result Data: ${record.result_data ? 'Present' : 'Missing'}`);
        console.log(`     Created: ${record.created_at}`);
        console.log(`     Updated: ${record.updated_at}`);
      });
    }
  } catch (err) {
    console.log(`💥 Database query exception:`, err.message);
  }

  // Step 5: Test another analysis type to confirm pattern
  console.log('\n3️⃣ Testing numerology analysis...');
  try {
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

    if (error) {
      console.log('❌ Numerology function error:', error.message);
    } else {
      console.log('✅ Numerology function completed');
      console.log('   Success:', response?.success);
    }

    // Wait and check database again
    await new Promise(resolve => setTimeout(resolve, 1000));

    const { data: finalStatus } = await supabase
      .from('ai_analysis_status')
      .select('analysis_type, status, progress_percentage')
      .eq('user_id', testUserId);

    console.log('\n📊 Final Status Summary:');
    if (finalStatus && finalStatus.length > 0) {
      finalStatus.forEach(record => {
        console.log(`   ${record.analysis_type}: ${record.status} (${record.progress_percentage}%)`);
      });
    } else {
      console.log('   ❌ No records found - database updates are failing');
    }

  } catch (err) {
    console.log(`💥 Numerology test exception:`, err.message);
  }

  console.log('\n🏁 UUID-based database test complete');
}

testWithUUID().catch(console.error);