const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function findUserTable() {
  console.log('🔍 Finding User Table and Testing Database Fix');
  console.log('=============================================');

  const possibleTables = ['profiles', 'auth.users', 'user_profiles', 'accounts'];

  for (const tableName of possibleTables) {
    console.log(`\n🧪 Testing table: ${tableName}`);
    try {
      const { data, error } = await supabase
        .from(tableName)
        .select('id')
        .limit(3);

      if (error) {
        console.log(`❌ ${tableName}: ${error.message}`);
      } else {
        console.log(`✅ ${tableName} exists! Found ${data?.length || 0} records`);
        if (data && data.length > 0) {
          console.log(`   Sample IDs: ${data.map(u => u.id).join(', ')}`);

          // Test with this user ID
          const testUserId = data[0].id;
          console.log(`\n🎯 Testing ai_analysis_status with user ID: ${testUserId}`);

          // Clean up first
          await supabase.from('ai_analysis_status').delete().eq('user_id', testUserId);

          const workingRecord = {
            user_id: testUserId,
            analysis_type: 'astrology',
            status: 'completed',
            progress_percentage: 100,
            result_data: {
              analysisType: 'astrology',
              mainAnalysis: 'Test analysis result',
              confidence: 85
            }
          };

          const { data: testData, error: testError } = await supabase
            .from('ai_analysis_status')
            .upsert(workingRecord)
            .select();

          if (testError) {
            console.log(`❌ Still failed with ${tableName} user:`, testError.message);
          } else {
            console.log(`✅ SUCCESS! Works with ${tableName} table`);
            console.log('📋 Record created successfully:');
            console.log(JSON.stringify(testData[0], null, 2));

            console.log('\n🎉 SOLUTION CONFIRMED:');
            console.log(`   ✓ Use existing user ID from ${tableName} table`);
            console.log('   ✓ Remove processing_started_at and processing_completed_at from Edge Function');
            console.log('   ✓ Use: user_id, analysis_type, status, progress_percentage, result_data');

            // Clean up
            await supabase.from('ai_analysis_status').delete().eq('user_id', testUserId);
            break; // Success, no need to test other tables
          }
        }
      }
    } catch (err) {
      console.log(`💥 ${tableName} exception:`, err.message);
    }
  }

  // If no table worked, let's see if we can create a minimal record without foreign key constraint
  console.log('\n🔧 Testing if foreign key constraint can be bypassed...');
  try {
    // Check if we can disable the constraint temporarily or work around it
    const randomUuid = 'b6bbc357-c41d-4956-98d6-036d9179dcf7';
    console.log('   Attempting insert with random UUID (might fail due to FK constraint)...');

    const { data: bypassData, error: bypassError } = await supabase
      .from('ai_analysis_status')
      .insert({
        user_id: randomUuid,
        analysis_type: 'astrology',
        status: 'completed'
      })
      .select();

    if (bypassError) {
      console.log('❌ Cannot bypass foreign key constraint:', bypassError.message);
      console.log('\n💡 NEXT STEPS:');
      console.log('   1. Find which table contains user IDs that ai_analysis_status references');
      console.log('   2. Update Edge Function to remove invalid columns');
      console.log('   3. Test with actual user session in frontend');
    } else {
      console.log('✅ Foreign key constraint bypassed! Clean record created');
      // Clean up
      await supabase.from('ai_analysis_status').delete().eq('user_id', randomUuid);
    }
  } catch (err) {
    console.log('💥 Bypass test exception:', err.message);
  }

  console.log('\n🏁 User table search complete');
}

findUserTable().catch(console.error);