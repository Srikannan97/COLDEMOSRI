const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testPalmistryUpload() {
  console.log('🤲 Testing Palmistry Upload Flow');
  console.log('================================');

  const testUserId = '62d531db-4da4-4952-88fc-e1ce834a158c';

  // 1. Test table permissions with service role
  console.log('\n1️⃣ Testing table access with service role...');

  try {
    // Test palmistry_submissions table
    const { data: palmistryData, error: palmistryError } = await supabase
      .from('palmistry_submissions')
      .select('*')
      .eq('user_id', testUserId)
      .limit(1);

    if (palmistryError) {
      console.log('❌ Palmistry submissions access failed:', palmistryError.message);
      console.log('   Error code:', palmistryError.code);
    } else {
      console.log('✅ Palmistry submissions table accessible via service role');
      console.log(`   Found ${palmistryData?.length || 0} existing records`);
    }

    // Test document_attachments table
    const { data: documentsData, error: documentsError } = await supabase
      .from('document_attachments')
      .select('*')
      .eq('user_id', testUserId)
      .limit(1);

    if (documentsError) {
      console.log('❌ Document attachments access failed:', documentsError.message);
      console.log('   Error code:', documentsError.code);
    } else {
      console.log('✅ Document attachments table accessible via service role');
      console.log(`   Found ${documentsData?.length || 0} existing records`);
    }

  } catch (error) {
    console.log('❌ Table access test failed:', error.message);
    return;
  }

  // 2. Test palmistry submission insertion
  console.log('\n2️⃣ Testing palmistry submission insertion...');

  // First create a couple record for the test user
  console.log('   Creating test couple record...');
  const testCouple = {
    id: testUserId,
    couple_name: `Test Individual User ${testUserId.slice(0, 8)}`,
    status: 'individual'
  };

  const { data: coupleResult, error: coupleCreateError } = await supabase
    .from('couples')
    .upsert(testCouple, { onConflict: 'id' })
    .select()
    .single();

  if (coupleCreateError) {
    console.log('   ⚠️ Couple creation failed:', coupleCreateError.message);
  } else {
    console.log('   ✅ Test couple record created/updated');
  }

  const testSubmission = {
    user_id: testUserId,
    couple_id: testUserId, // Now this should work since we have a couple record
    dominant_hand: 'right',
    left_palm_path: 'test_left_palm.jpg',
    right_palm_path: 'test_right_palm.jpg',
    notes: 'Test submission for debugging',
    experience_level: 'beginner',
    context: 'spiritual_analysis'
  };

  try {
    const { data: submissionResult, error: submissionError } = await supabase
      .from('palmistry_submissions')
      .insert(testSubmission)
      .select()
      .single();

    if (submissionError) {
      console.log('❌ Palmistry submission insertion failed:', submissionError.message);
      console.log('   Error code:', submissionError.code);
      console.log('   Error details:', submissionError);

      if (submissionError.code === '42501') {
        console.log('   🔍 This is an RLS policy violation');
        console.log('   💡 Need to check/create proper RLS policies for palmistry_submissions');
      }
    } else {
      console.log('✅ Palmistry submission inserted successfully');
      console.log('   Submission ID:', submissionResult.id);

      // Clean up the test record
      await supabase.from('palmistry_submissions').delete().eq('id', submissionResult.id);
      console.log('✅ Test submission cleaned up');
    }

  } catch (error) {
    console.log('❌ Submission insertion exception:', error.message);
  }

  // 3. Test document attachment insertion
  console.log('\n3️⃣ Testing document attachment insertion...');

  const testAttachment = {
    user_id: testUserId,
    entity_type: 'palmistry_photo',
    entity_id: testUserId,
    file_name: 'test_palm_photo.jpg',
    file_url: 'test/path/palm_photo.jpg',
    description: 'Test palmistry photo attachment'
  };

  try {
    const { data: attachmentResult, error: attachmentError } = await supabase
      .from('document_attachments')
      .insert(testAttachment)
      .select()
      .single();

    if (attachmentError) {
      console.log('❌ Document attachment insertion failed:', attachmentError.message);
      console.log('   Error code:', attachmentError.code);
      console.log('   Error details:', attachmentError);

      if (attachmentError.code === '42501') {
        console.log('   🔍 This is an RLS policy violation');
        console.log('   💡 Need to check/create proper RLS policies for document_attachments');
      }
    } else {
      console.log('✅ Document attachment inserted successfully');
      console.log('   Attachment ID:', attachmentResult.id);

      // Clean up the test record
      await supabase.from('document_attachments').delete().eq('id', attachmentResult.id);
      console.log('✅ Test attachment cleaned up');
    }

  } catch (error) {
    console.log('❌ Attachment insertion exception:', error.message);
  }

  // 4. Test storage bucket access
  console.log('\n4️⃣ Testing storage bucket access...');

  try {
    const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();

    if (bucketsError) {
      console.log('❌ Storage buckets listing failed:', bucketsError.message);
    } else {
      console.log('✅ Storage buckets accessible');

      const palmistryBucket = buckets.find(b => b.name.includes('palmistry'));
      if (palmistryBucket) {
        console.log(`   Found palmistry bucket: ${palmistryBucket.name}`);

        // Test file listing in bucket
        try {
          const { data: files, error: filesError } = await supabase.storage
            .from(palmistryBucket.name)
            .list('', { limit: 5 });

          if (filesError) {
            console.log(`   ⚠️ Bucket listing failed: ${filesError.message}`);
          } else {
            console.log(`   ✅ Bucket accessible, contains ${files?.length || 0} files`);
          }
        } catch (bucketError) {
          console.log(`   ❌ Bucket access exception: ${bucketError.message}`);
        }
      } else {
        console.log('   ⚠️ No palmistry bucket found');
        console.log('   Available buckets:', buckets.map(b => b.name).join(', '));
      }
    }

  } catch (error) {
    console.log('❌ Storage access test failed:', error.message);
  }

  // 5. Summary and recommendations
  console.log('\n📋 PALMISTRY UPLOAD TEST SUMMARY');
  console.log('================================');

  console.log('\n🔍 Issues to Address:');
  console.log('1. Ensure RLS policies are properly configured for both tables');
  console.log('2. Verify user authentication is working in frontend');
  console.log('3. Check that user.id matches the UUID format expected');
  console.log('4. Ensure storage bucket permissions allow authenticated uploads');

  console.log('\n🔧 Required RLS Policies:');
  console.log('• palmistry_submissions: INSERT/SELECT/UPDATE/DELETE for auth.uid() = user_id');
  console.log('• document_attachments: INSERT/SELECT/UPDATE/DELETE for auth.uid() = user_id');
  console.log('• service_role: Full access for admin operations');

  console.log('\n💡 Frontend Checklist:');
  console.log('• Use authenticated supabase client (not anon key)');
  console.log('• Ensure user is logged in before palmistry operations');
  console.log('• Pass correct user.id (UUID format without prefixes)');
  console.log('• Handle RLS errors gracefully with user-friendly messages');

  console.log('\n🎯 Next Steps:');
  console.log('1. Apply RLS migration if not already done');
  console.log('2. Test palmistry upload in frontend with authenticated user');
  console.log('3. Monitor browser console for any remaining 403 errors');
  console.log('4. Verify prediction enhancement works after palmistry submission');
}

testPalmistryUpload().catch(console.error);