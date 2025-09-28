const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function getActualSchema() {
  console.log('🔍 Getting Actual Table Schema');
  console.log('==============================');

  const testUserId = 'b6bbc357-c41d-4956-98d6-036d9179dcf7'; // Proper UUID

  try {
    // Insert a minimal working record to see what columns exist
    console.log('1️⃣ Testing basic columns...');

    const { data: basicData, error: basicError } = await supabase
      .from('ai_analysis_status')
      .insert({
        user_id: testUserId,
        analysis_type: 'schema_test',
        status: 'completed'
      })
      .select();

    if (basicError) {
      console.log('❌ Basic insert failed:', basicError.message);
      return;
    }

    console.log('✅ Basic insert succeeded');
    console.log('📋 Available columns:');
    console.log(Object.keys(basicData[0]));
    console.log('📋 Full record structure:');
    console.log(JSON.stringify(basicData[0], null, 2));

    // Clean up
    await supabase.from('ai_analysis_status').delete().eq('user_id', testUserId);

    // Test additional columns one by one
    console.log('\n2️⃣ Testing additional columns...');

    const columnsToTest = [
      'progress_percentage',
      'result_data',
      'updated_at',
      'created_at'
    ];

    for (const column of columnsToTest) {
      const testRecord = {
        user_id: testUserId,
        analysis_type: 'schema_test',
        status: 'completed',
        [column]: column === 'progress_percentage' ? 100 :
                 column === 'result_data' ? { test: 'data' } :
                 new Date().toISOString()
      };

      const { data: testData, error: testError } = await supabase
        .from('ai_analysis_status')
        .insert(testRecord)
        .select();

      if (testError) {
        console.log(`❌ Column '${column}' failed:`, testError.message);
      } else {
        console.log(`✅ Column '${column}' exists and works`);
        // Clean up
        await supabase.from('ai_analysis_status').delete().eq('user_id', testUserId);
      }
    }

  } catch (err) {
    console.log('💥 Schema discovery exception:', err.message);
  }

  console.log('\n🏁 Schema discovery complete');
}

getActualSchema().catch(console.error);