const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function analyzeDatabaseStructure() {
  console.log('🔍 Analyzing Spiritual Analysis Database Structure');
  console.log('=================================================');

  const tablesToAnalyze = [
    'spiritual_analysis',
    'ai_analysis_status',
    'user_spiritual_profiles',
    'personal_predictions'
  ];

  for (const tableName of tablesToAnalyze) {
    console.log(`\n📊 Analyzing table: ${tableName}`);
    console.log('=' .repeat(40 + tableName.length));

    try {
      // Test if table exists and get sample data
      const { data: sampleData, error: sampleError } = await supabase
        .from(tableName)
        .select('*')
        .limit(1);

      if (sampleError) {
        if (sampleError.message.includes('does not exist')) {
          console.log(`❌ Table '${tableName}' does not exist`);
        } else {
          console.log(`❌ Error accessing '${tableName}':`, sampleError.message);
        }
        continue;
      }

      console.log(`✅ Table '${tableName}' exists and is accessible`);

      if (sampleData && sampleData.length > 0) {
        console.log('📋 Sample record structure:');
        const record = sampleData[0];
        Object.keys(record).forEach(key => {
          const value = record[key];
          const type = typeof value;
          const preview = type === 'object' ? JSON.stringify(value).substring(0, 100) + '...' :
                         type === 'string' && value.length > 50 ? value.substring(0, 50) + '...' :
                         value;
          console.log(`   ${key}: ${type} = ${preview}`);
        });

        // Check total records
        const { count } = await supabase
          .from(tableName)
          .select('*', { count: 'exact', head: true });
        console.log(`📈 Total records: ${count}`);

      } else {
        console.log('📋 Table is empty - attempting to determine structure...');

        // Try to get schema information by attempting an insert
        try {
          const { error: insertError } = await supabase
            .from(tableName)
            .insert({});

          if (insertError) {
            console.log('💡 Schema hints from insert error:');
            console.log(`   ${insertError.message}`);
          }
        } catch (err) {
          console.log('⚠️ Could not determine schema structure');
        }
      }

    } catch (err) {
      console.log(`💥 Exception analyzing '${tableName}':`, err.message);
    }
  }

  // Test relationships between tables
  console.log('\n🔗 Testing Table Relationships');
  console.log('==============================');

  const testUserId = '62d531db-4da4-4952-88fc-e1ce834a158c';

  try {
    // Check if user exists in user_profiles (referenced by spiritual tables)
    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('id', testUserId)
      .single();

    if (userProfile) {
      console.log(`✅ User ${testUserId} exists in user_profiles`);

      // Check data across spiritual analysis tables
      console.log('\n📊 Cross-table analysis for this user:');

      const tables = ['ai_analysis_status', 'user_spiritual_profiles', 'personal_predictions'];

      for (const table of tables) {
        try {
          const { data, error } = await supabase
            .from(table)
            .select('*')
            .eq('user_id', testUserId);

          if (!error) {
            console.log(`   ${table}: ${data?.length || 0} records`);
            if (data && data.length > 0) {
              // Show key fields for each table
              if (table === 'ai_analysis_status') {
                data.forEach(record => {
                  console.log(`     - ${record.analysis_type}: ${record.status} (${record.progress_percentage}%)`);
                });
              } else if (table === 'user_spiritual_profiles') {
                const record = data[0];
                console.log(`     - astrology: ${record.has_astrology}, numerology: ${record.has_numerology}`);
                console.log(`     - palmistry: ${record.has_palmistry}, handwriting: ${record.has_handwriting_analysis}`);
              } else if (table === 'personal_predictions') {
                data.forEach(record => {
                  console.log(`     - ${record.prediction_type}: ${record.prediction_category}`);
                });
              }
            }
          }
        } catch (err) {
          console.log(`     ${table}: Error - ${err.message}`);
        }
      }

    } else {
      console.log(`❌ User ${testUserId} not found in user_profiles`);
    }

  } catch (err) {
    console.log('💥 Relationship analysis failed:', err.message);
  }

  // Recommendations
  console.log('\n💡 Database Structure Analysis & Recommendations');
  console.log('================================================');

  console.log('\n📋 Current Understanding:');
  console.log('1. ai_analysis_status: Stores analysis progress and detailed results');
  console.log('2. user_spiritual_profiles: Stores completion flags and profile settings');
  console.log('3. personal_predictions: Stores generated predictions from analyses');
  console.log('4. spiritual_analysis: Purpose unclear - needs investigation');

  console.log('\n🔧 Recommended Data Flow:');
  console.log('1. User requests analysis → Create record in ai_analysis_status');
  console.log('2. Analysis completes → Update ai_analysis_status + user_spiritual_profiles');
  console.log('3. Generate predictions → Store in personal_predictions');
  console.log('4. UI queries → Read from ai_analysis_status for results');

  console.log('\n⚠️ Potential Issues to Investigate:');
  console.log('- Is spiritual_analysis table redundant or serves different purpose?');
  console.log('- Are we storing data in correct tables?');
  console.log('- Should predictions be generated automatically or separately?');
}

analyzeDatabaseStructure().catch(console.error);