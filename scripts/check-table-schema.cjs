const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkTableSchema() {
  console.log('🔍 Checking ai_analysis_status Table Schema');
  console.log('============================================');

  try {
    // Check table columns by trying to select with specific fields
    const { data, error } = await supabase
      .from('ai_analysis_status')
      .select('*')
      .limit(1);

    if (error) {
      console.log('❌ Error querying table:', error.message);
      console.log('   Error code:', error.code);
      return;
    }

    console.log('✅ Table exists and is accessible');

    // If we have data, show the structure
    if (data && data.length > 0) {
      console.log('📋 Table columns from existing data:');
      console.log(Object.keys(data[0]));
    } else {
      console.log('📋 Table is empty, cannot determine columns from data');
    }

    // Try to insert a minimal record to see what columns are required
    console.log('\n🧪 Testing minimal insert to identify required columns...');

    const testUserId = 'schema-test-uuid-123';

    // Clean up first
    await supabase.from('ai_analysis_status').delete().eq('user_id', testUserId);

    // Try minimal insert
    const { data: insertData, error: insertError } = await supabase
      .from('ai_analysis_status')
      .insert({
        user_id: testUserId,
        analysis_type: 'test',
        status: 'completed'
      })
      .select();

    if (insertError) {
      console.log('❌ Minimal insert failed:', insertError.message);
      console.log('   This helps us understand the table requirements');
    } else {
      console.log('✅ Minimal insert succeeded');
      console.log('📋 Actual table structure:');
      console.log(JSON.stringify(insertData[0], null, 2));

      // Clean up
      await supabase.from('ai_analysis_status').delete().eq('user_id', testUserId);
    }

    // Test the exact fields the Edge Function is trying to use
    console.log('\n🎯 Testing Edge Function fields...');
    const edgeFunctionFields = {
      user_id: 'test-edge-fields-uuid',
      analysis_type: 'astrology',
      status: 'completed',
      progress_percentage: 100,
      result_data: { test: 'data' },
      processing_started_at: new Date().toISOString(),
      processing_completed_at: new Date().toISOString(),  // This is the problematic field
      updated_at: new Date().toISOString()
    };

    const { data: edgeTestData, error: edgeTestError } = await supabase
      .from('ai_analysis_status')
      .insert(edgeFunctionFields)
      .select();

    if (edgeTestError) {
      console.log('❌ Edge Function fields test failed:', edgeTestError.message);
      console.log('   Missing or invalid columns:', edgeTestError.code);

      // Test each field individually to identify which ones are missing
      console.log('\n🔬 Testing individual fields...');
      const fieldTests = [
        { user_id: 'test-field-1', analysis_type: 'test', status: 'completed' },
        { user_id: 'test-field-2', analysis_type: 'test', status: 'completed', progress_percentage: 100 },
        { user_id: 'test-field-3', analysis_type: 'test', status: 'completed', result_data: { test: 'data' } },
        { user_id: 'test-field-4', analysis_type: 'test', status: 'completed', processing_started_at: new Date().toISOString() },
        { user_id: 'test-field-5', analysis_type: 'test', status: 'completed', updated_at: new Date().toISOString() }
      ];

      for (let i = 0; i < fieldTests.length; i++) {
        const { error: fieldError } = await supabase
          .from('ai_analysis_status')
          .insert(fieldTests[i]);

        if (fieldError) {
          console.log(`   Field test ${i + 1} failed:`, fieldError.message);
        } else {
          console.log(`   Field test ${i + 1} passed`);
          // Clean up
          await supabase.from('ai_analysis_status').delete().eq('user_id', fieldTests[i].user_id);
        }
      }

    } else {
      console.log('✅ All Edge Function fields are valid');
      // Clean up
      await supabase.from('ai_analysis_status').delete().eq('user_id', 'test-edge-fields-uuid');
    }

  } catch (err) {
    console.log('💥 Schema check exception:', err.message);
  }

  console.log('\n🏁 Schema check complete');
}

checkTableSchema().catch(console.error);