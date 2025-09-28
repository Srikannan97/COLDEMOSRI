const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function investigatePalmistryErrors() {
  console.log('🔍 Investigating Palmistry System Errors');
  console.log('=======================================');

  const realUserId = '62d531db-4da4-4952-88fc-e1ce834a158c';
  const invalidUserId = 'individual_62d531db-4da4-4952-88fc-e1ce834a158c';

  console.log(`✅ Valid User ID: ${realUserId}`);
  console.log(`❌ Invalid User ID: ${invalidUserId}`);

  // 1. Check if tables exist
  console.log('\n1️⃣ Checking table existence...');
  const tablesToCheck = [
    'palmistry_submissions',
    'document_attachments',
    'individual_user_profiles'
  ];

  for (const tableName of tablesToCheck) {
    try {
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .limit(1);

      if (error) {
        if (error.message.includes('does not exist')) {
          console.log(`❌ Table '${tableName}': Does not exist`);
        } else {
          console.log(`⚠️ Table '${tableName}': ${error.message}`);
        }
      } else {
        console.log(`✅ Table '${tableName}': Exists and accessible`);

        // Check if it has records
        const { count } = await supabase
          .from(tableName)
          .select('*', { count: 'exact', head: true });
        console.log(`   Records: ${count}`);
      }
    } catch (err) {
      console.log(`💥 Table '${tableName}': Exception - ${err.message}`);
    }
  }

  // 2. Check database functions
  console.log('\n2️⃣ Checking database functions...');
  try {
    const { data, error } = await supabase.rpc('generate_palmistry_file_path', {
      user_id: realUserId,
      hand_type: 'right'
    });

    if (error) {
      console.log('❌ generate_palmistry_file_path function:', error.message);
      console.log('   Error code:', error.code);
    } else {
      console.log('✅ generate_palmistry_file_path function works');
      console.log('   Sample output:', data);
    }
  } catch (err) {
    console.log('💥 Function test exception:', err.message);
  }

  // 3. Test UUID validation
  console.log('\n3️⃣ Testing UUID validation...');
  try {
    // Test with real UUID
    const { data: validTest, error: validError } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('id', realUserId)
      .single();

    if (validError) {
      console.log(`❌ Valid UUID test failed: ${validError.message}`);
    } else {
      console.log(`✅ Valid UUID test passed: User exists`);
    }

    // Test with invalid UUID format
    const { data: invalidTest, error: invalidError } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('id', invalidUserId)
      .single();

    if (invalidError) {
      console.log(`❌ Invalid UUID test (expected): ${invalidError.message}`);
    } else {
      console.log(`⚠️ Invalid UUID test unexpectedly passed`);
    }

  } catch (err) {
    console.log('💥 UUID validation exception:', err.message);
  }

  // 4. Check user profile completeness
  console.log('\n4️⃣ Checking user profile completeness...');
  try {
    const { data: profileData, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', realUserId)
      .single();

    if (profileError) {
      console.log('❌ User profile query failed:', profileError.message);
    } else {
      console.log('✅ User profile found');
      console.log(`   Email: ${profileData.email}`);
      console.log(`   First name: ${profileData.first_name || 'Missing'}`);
      console.log(`   Date of birth: ${profileData.date_of_birth || 'Missing'}`);
      console.log(`   Onboarding completed: ${profileData.onboarding_completed}`);
      console.log(`   Profile completeness: ${profileData.profile_completeness_score || 0}%`);
    }
  } catch (err) {
    console.log('💥 Profile check exception:', err.message);
  }

  // 5. Check storage buckets
  console.log('\n5️⃣ Checking storage buckets...');
  try {
    const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();

    if (bucketsError) {
      console.log('❌ Storage buckets query failed:', bucketsError.message);
    } else {
      console.log('✅ Storage buckets accessible');
      buckets.forEach(bucket => {
        console.log(`   Bucket: ${bucket.name} (${bucket.public ? 'public' : 'private'})`);
      });

      // Check if palmistry bucket exists
      const palmistryBucket = buckets.find(b => b.name.includes('palmistry') || b.name.includes('palm'));
      if (palmistryBucket) {
        console.log(`✅ Palmistry bucket found: ${palmistryBucket.name}`);
      } else {
        console.log('❌ No palmistry-specific bucket found');
        console.log('   Available buckets:', buckets.map(b => b.name).join(', '));
      }
    }
  } catch (err) {
    console.log('💥 Storage check exception:', err.message);
  }

  // 6. Summary and recommendations
  console.log('\n📋 DIAGNOSIS & RECOMMENDATIONS');
  console.log('==============================');

  console.log('\n🔍 Issues Identified:');
  console.log('1. Invalid UUID format: "individual_" prefix being added incorrectly');
  console.log('2. Missing database tables: palmistry_submissions, document_attachments, individual_user_profiles');
  console.log('3. Database function generate_palmistry_file_path may be missing or broken');
  console.log('4. Storage bucket configuration may be incomplete');

  console.log('\n🔧 Recommended Fixes:');
  console.log('1. Fix UUID generation - remove "individual_" prefix');
  console.log('2. Create missing database tables');
  console.log('3. Deploy/fix generate_palmistry_file_path function');
  console.log('4. Verify storage bucket setup for palmistry images');
  console.log('5. Update frontend code to use correct UUID format');

  console.log('\n📍 Code Locations to Check:');
  console.log('- HandDetectionCamera.tsx: UUID generation logic');
  console.log('- database.ts: Fallback path generation');
  console.log('- Palmistry upload/save functions');
}

investigatePalmistryErrors().catch(console.error);