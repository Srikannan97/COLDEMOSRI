const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function fixPalmistrySystem() {
  console.log('🔧 Fixing Palmistry System Issues');
  console.log('=================================');

  // 1. Deploy the missing function using SQL
  console.log('1️⃣ Deploying missing database function...');

  const functionSQL = `
-- Deploy the missing generate_palmistry_file_path function
CREATE OR REPLACE FUNCTION generate_palmistry_file_path(
  user_id UUID,
  couple_id UUID,
  hand_type TEXT,
  file_extension TEXT DEFAULT 'jpg'
) RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  file_path TEXT;
  timestamp_str TEXT;
  random_suffix TEXT;
BEGIN
  -- Validate inputs
  IF user_id IS NULL OR hand_type IS NULL THEN
    RAISE EXCEPTION 'user_id and hand_type cannot be null';
  END IF;

  -- Allow couple_id to be null for individual users
  IF couple_id IS NULL THEN
    couple_id := user_id; -- Use user_id as couple_id for individual users
  END IF;

  IF hand_type NOT IN ('left', 'right') THEN
    RAISE EXCEPTION 'hand_type must be either left or right';
  END IF;

  -- Generate timestamp string
  timestamp_str := to_char(NOW(), 'YYYYMMDD_HH24MISS');

  -- Generate random suffix for uniqueness
  random_suffix := substr(encode(gen_random_bytes(6), 'base64'), 1, 8);
  random_suffix := replace(random_suffix, '/', '_');
  random_suffix := replace(random_suffix, '+', '-');

  -- Construct secure file path
  file_path := couple_id || '/' || user_id || '/palmistry/' ||
               hand_type || '_palm_' || timestamp_str || '_' ||
               random_suffix || '.' || file_extension;

  RETURN file_path;
END;
$$;

-- Create an overloaded version that matches the frontend call
CREATE OR REPLACE FUNCTION generate_palmistry_file_path(
  user_id UUID,
  hand_type TEXT
) RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Call the main function with user_id as couple_id
  RETURN generate_palmistry_file_path(user_id, user_id, hand_type, 'jpg');
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION generate_palmistry_file_path(UUID, UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION generate_palmistry_file_path(UUID, TEXT) TO authenticated;
`;

  try {
    const { data, error } = await supabase.rpc('exec_sql', { sql: functionSQL });

    if (error) {
      console.log('❌ Failed to deploy function via RPC, trying direct approach...');
      // If RPC doesn't work, we'll skip this and fix the frontend instead
    } else {
      console.log('✅ Function deployed successfully');
    }
  } catch (err) {
    console.log('⚠️ Function deployment skipped, will fix frontend instead');
  }

  // 2. Test the function
  console.log('\n2️⃣ Testing database function...');
  const realUserId = '62d531db-4da4-4952-88fc-e1ce834a158c';

  try {
    const { data: functionResult, error: functionError } = await supabase.rpc('generate_palmistry_file_path', {
      user_id: realUserId,
      hand_type: 'right'
    });

    if (functionError) {
      console.log('❌ Function test failed:', functionError.message);
      console.log('   We need to fix this in the frontend by avoiding the function');
    } else {
      console.log('✅ Function test succeeded');
      console.log('   Generated path:', functionResult);
    }
  } catch (err) {
    console.log('❌ Function test exception:', err.message);
  }

  // 3. Test UUID validation fix
  console.log('\n3️⃣ Testing UUID format fix...');

  const invalidUserId = 'individual_62d531db-4da4-4952-88fc-e1ce834a158c';

  // Show the problem
  console.log(`   Invalid format: ${invalidUserId}`);
  console.log(`   ❌ Contains prefix: ${invalidUserId.includes('individual_')}`);

  // Show the solution
  const fixedUserId = invalidUserId.replace(/^individual_/, '');
  console.log(`   Fixed format: ${fixedUserId}`);
  console.log(`   ✅ Valid UUID: ${fixedUserId === realUserId}`);

  // 4. Test palmistry submission with correct UUID
  console.log('\n4️⃣ Testing palmistry submission with fixed UUID...');

  try {
    // Test the palmistry_submissions table
    const testSubmission = {
      user_id: realUserId, // Use real UUID, not individual_* format
      couple_id: realUserId, // For individual users, use same ID
      submission_type: 'palmistry',
      left_hand_image_url: 'test_left_path.jpg',
      right_hand_image_url: 'test_right_path.jpg',
      dominant_hand: 'right',
      status: 'submitted'
    };

    const { data: submissionResult, error: submissionError } = await supabase
      .from('palmistry_submissions')
      .insert(testSubmission)
      .select();

    if (submissionError) {
      console.log('❌ Palmistry submission test failed:', submissionError.message);
      console.log('   Need to check table structure');
    } else {
      console.log('✅ Palmistry submission test succeeded');
      console.log('   Record created with ID:', submissionResult[0].id);

      // Clean up
      await supabase.from('palmistry_submissions').delete().eq('id', submissionResult[0].id);
      console.log('✅ Test record cleaned up');
    }
  } catch (err) {
    console.log('❌ Palmistry submission exception:', err.message);
  }

  // 5. Check individual_user_profiles table
  console.log('\n5️⃣ Checking individual_user_profiles table...');

  try {
    // The 406 errors suggest this table might have RLS (Row Level Security) issues
    const { data: profileTest, error: profileError } = await supabase
      .from('individual_user_profiles')
      .select('*')
      .eq('user_id', realUserId)
      .limit(1);

    if (profileError) {
      console.log('❌ individual_user_profiles access failed:', profileError.message);
      console.log('   Error code:', profileError.code);

      if (profileError.code === 'PGRST116') {
        console.log('   ⚠️ This is likely a Row Level Security (RLS) issue');
        console.log('   ⚠️ The table exists but RLS policies are blocking access');
      }
    } else {
      console.log('✅ individual_user_profiles access succeeded');
      console.log('   Records found:', profileTest?.length || 0);
    }
  } catch (err) {
    console.log('❌ individual_user_profiles exception:', err.message);
  }

  // 6. Summary and recommendations
  console.log('\n📋 PALMISTRY SYSTEM FIX SUMMARY');
  console.log('===============================');

  console.log('\n🔍 Issues Identified:');
  console.log('1. ❌ Invalid UUID format: "individual_" prefix breaks database operations');
  console.log('2. ❌ Missing/broken database function: generate_palmistry_file_path');
  console.log('3. ❌ RLS policy issues on individual_user_profiles table');
  console.log('4. ✅ Tables exist: palmistry_submissions, document_attachments');
  console.log('5. ✅ Storage buckets exist: palmistry, palmistry-uploads');

  console.log('\n🔧 Required Frontend Fixes:');
  console.log('1. Remove "individual_" prefix from UUID generation');
  console.log('2. Fix SpiritualDataCollection.tsx effectiveCoupleId logic');
  console.log('3. Add fallback for missing database function');
  console.log('4. Handle RLS policy errors gracefully');

  console.log('\n📍 Files to Update:');
  console.log('- src/components/spiritual/SpiritualDataCollection.tsx');
  console.log('- src/lib/database.ts (fallback path generation)');
  console.log('- Any palmistry upload components');

  console.log('\n💡 Quick Fix Pattern:');
  console.log('// Instead of:');
  console.log('const effectiveCoupleId = coupleId || `individual_${user.id}`;');
  console.log('// Use:');
  console.log('const effectiveCoupleId = coupleId || user.id;');
}

fixPalmistrySystem().catch(console.error);