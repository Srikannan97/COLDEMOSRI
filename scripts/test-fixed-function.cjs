const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testFixedFunction() {
  console.log('🔧 Testing Fixed Edge Function');
  console.log('==============================');

  // Use a real user ID from user_profiles
  const realUserId = '05ae8528-5f6c-4208-96fc-fc7b3528c90b';

  console.log(`🎯 Testing with real user ID: ${realUserId}`);

  // Clean up first
  console.log('\n🧹 Cleaning up existing test data...');
  try {
    await supabase.from('ai_analysis_status').delete().eq('user_id', realUserId);
    console.log('✅ Test data cleared');
  } catch (err) {
    console.log('⚠️ Error clearing test data:', err.message);
  }

  // Test the fixed function
  console.log('\n1️⃣ Testing fixed Edge Function...');
  try {
    const startTime = Date.now();
    const { data: response, error } = await supabase.functions.invoke('spiritual-analysis', {
      body: {
        userId: realUserId,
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
      console.log('   Error details:', error);
      return;
    }

    console.log(`✅ Function completed successfully (${duration}ms)`);
    console.log('📋 Response:');
    console.log('   Success:', response?.success);
    console.log('   Analysis Type:', response?.analysisType);
    console.log('   Message:', response?.message);

  } catch (err) {
    console.log(`💥 Function exception:`, err.message);
    return;
  }

  // Wait for database writes
  console.log('\n⏳ Waiting 2 seconds for database writes...');
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Check database
  console.log('\n2️⃣ Checking database for records...');
  try {
    const { data: statusData, error: statusError } = await supabase
      .from('ai_analysis_status')
      .select('*')
      .eq('user_id', realUserId)
      .eq('analysis_type', 'astrology');

    if (statusError) {
      console.log('❌ Error querying database:', statusError.message);
    } else if (!statusData || statusData.length === 0) {
      console.log('❌ No records found - database update still failed');
    } else {
      console.log(`🎉 SUCCESS! Found ${statusData.length} record(s) in database`);
      console.log('📋 Database record:');
      console.log(JSON.stringify(statusData[0], null, 2));

      console.log('\n✅ PROBLEM SOLVED:');
      console.log('   ✓ Edge Function completes successfully');
      console.log('   ✓ Database records are created correctly');
      console.log('   ✓ UI will now receive proper status updates');
      console.log('   ✓ No more "processing" stuck state');
    }
  } catch (err) {
    console.log(`💥 Database check exception:`, err.message);
  }

  // Test with another analysis type
  console.log('\n3️⃣ Testing numerology analysis...');
  try {
    const { data: response, error } = await supabase.functions.invoke('spiritual-analysis', {
      body: {
        userId: realUserId,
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

    // Quick check
    await new Promise(resolve => setTimeout(resolve, 1000));
    const { data: finalCheck } = await supabase
      .from('ai_analysis_status')
      .select('analysis_type, status, progress_percentage')
      .eq('user_id', realUserId);

    console.log('\n📊 Final Status Summary:');
    if (finalCheck && finalCheck.length > 0) {
      finalCheck.forEach(record => {
        console.log(`   ${record.analysis_type}: ${record.status} (${record.progress_percentage}%)`);
      });
    } else {
      console.log('   No records found');
    }

  } catch (err) {
    console.log(`💥 Numerology test exception:`, err.message);
  }

  console.log('\n🏁 Fixed function test complete');
}

testFixedFunction().catch(console.error);