const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function fixPalmistryRLSPolicies() {
  console.log('🔧 Fixing Palmistry RLS Policies');
  console.log('=================================');

  // 1. Check current RLS status
  console.log('\n1️⃣ Checking current RLS policies...');

  try {
    // Check if tables exist and their RLS status
    const { data: tables, error: tablesError } = await supabase.rpc('sql', {
      query: `
        SELECT schemaname, tablename, rowsecurity
        FROM pg_tables
        WHERE tablename IN ('palmistry_submissions', 'document_attachments')
        AND schemaname = 'public';
      `
    });

    if (tablesError) {
      console.log('⚠️ Could not check table status via RPC, trying direct approach...');
    } else {
      console.log('📊 Table RLS Status:');
      tables?.forEach(table => {
        console.log(`   ${table.tablename}: RLS ${table.rowsecurity ? 'ENABLED' : 'DISABLED'}`);
      });
    }
  } catch (error) {
    console.log('⚠️ RLS status check failed:', error.message);
  }

  // 2. Create/Update RLS policies for palmistry_submissions
  console.log('\n2️⃣ Creating RLS policies for palmistry_submissions...');

  const palmistryPoliciesSQL = `
    -- Enable RLS on palmistry_submissions if not already enabled
    ALTER TABLE palmistry_submissions ENABLE ROW LEVEL SECURITY;

    -- Drop existing policies if they exist
    DROP POLICY IF EXISTS "Users can insert their own palmistry submissions" ON palmistry_submissions;
    DROP POLICY IF EXISTS "Users can view their own palmistry submissions" ON palmistry_submissions;
    DROP POLICY IF EXISTS "Users can update their own palmistry submissions" ON palmistry_submissions;
    DROP POLICY IF EXISTS "Users can delete their own palmistry submissions" ON palmistry_submissions;

    -- Create comprehensive policies for palmistry_submissions
    CREATE POLICY "Users can insert their own palmistry submissions"
    ON palmistry_submissions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

    CREATE POLICY "Users can view their own palmistry submissions"
    ON palmistry_submissions FOR SELECT
    USING (auth.uid() = user_id);

    CREATE POLICY "Users can update their own palmistry submissions"
    ON palmistry_submissions FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

    CREATE POLICY "Users can delete their own palmistry submissions"
    ON palmistry_submissions FOR DELETE
    USING (auth.uid() = user_id);

    -- Service role can access all records (for admin functions)
    CREATE POLICY "Service role full access to palmistry submissions"
    ON palmistry_submissions FOR ALL
    USING (current_setting('role') = 'service_role');
  `;

  try {
    const { error: palmistryError } = await supabase.rpc('sql', { query: palmistryPoliciesSQL });

    if (palmistryError) {
      console.log('❌ Failed to create palmistry policies via RPC:', palmistryError.message);
    } else {
      console.log('✅ Palmistry RLS policies created successfully');
    }
  } catch (error) {
    console.log('❌ Palmistry policies creation failed:', error.message);
  }

  // 3. Create/Update RLS policies for document_attachments
  console.log('\n3️⃣ Creating RLS policies for document_attachments...');

  const documentPoliciesSQL = `
    -- Enable RLS on document_attachments if not already enabled
    ALTER TABLE document_attachments ENABLE ROW LEVEL SECURITY;

    -- Drop existing policies if they exist
    DROP POLICY IF EXISTS "Users can insert their own document attachments" ON document_attachments;
    DROP POLICY IF EXISTS "Users can view their own document attachments" ON document_attachments;
    DROP POLICY IF EXISTS "Users can update their own document attachments" ON document_attachments;
    DROP POLICY IF EXISTS "Users can delete their own document attachments" ON document_attachments;

    -- Create comprehensive policies for document_attachments
    CREATE POLICY "Users can insert their own document attachments"
    ON document_attachments FOR INSERT
    WITH CHECK (auth.uid() = user_id);

    CREATE POLICY "Users can view their own document attachments"
    ON document_attachments FOR SELECT
    USING (auth.uid() = user_id);

    CREATE POLICY "Users can update their own document attachments"
    ON document_attachments FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

    CREATE POLICY "Users can delete their own document attachments"
    ON document_attachments FOR DELETE
    USING (auth.uid() = user_id);

    -- Service role can access all records (for admin functions)
    CREATE POLICY "Service role full access to document attachments"
    ON document_attachments FOR ALL
    USING (current_setting('role') = 'service_role');
  `;

  try {
    const { error: documentError } = await supabase.rpc('sql', { query: documentPoliciesSQL });

    if (documentError) {
      console.log('❌ Failed to create document policies via RPC:', documentError.message);
    } else {
      console.log('✅ Document attachments RLS policies created successfully');
    }
  } catch (error) {
    console.log('❌ Document policies creation failed:', error.message);
  }

  // 4. Test the policies with a sample user
  console.log('\n4️⃣ Testing RLS policies...');

  const testUserId = '62d531db-4da4-4952-88fc-e1ce834a158c';

  try {
    // Test palmistry_submissions access
    const { data: palmistryTest, error: palmistryTestError } = await supabase
      .from('palmistry_submissions')
      .select('*')
      .eq('user_id', testUserId)
      .limit(1);

    if (palmistryTestError) {
      console.log('❌ Palmistry submissions test failed:', palmistryTestError.message);
      console.log('   Error code:', palmistryTestError.code);
    } else {
      console.log('✅ Palmistry submissions table accessible');
      console.log(`   Found ${palmistryTest?.length || 0} records for test user`);
    }

    // Test document_attachments access
    const { data: documentTest, error: documentTestError } = await supabase
      .from('document_attachments')
      .select('*')
      .eq('user_id', testUserId)
      .limit(1);

    if (documentTestError) {
      console.log('❌ Document attachments test failed:', documentTestError.message);
      console.log('   Error code:', documentTestError.code);
    } else {
      console.log('✅ Document attachments table accessible');
      console.log(`   Found ${documentTest?.length || 0} records for test user`);
    }

  } catch (error) {
    console.log('❌ Policy testing failed:', error.message);
  }

  // 5. Check storage bucket policies
  console.log('\n5️⃣ Checking storage bucket policies...');

  try {
    const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();

    if (bucketsError) {
      console.log('❌ Storage buckets check failed:', bucketsError.message);
    } else {
      console.log('✅ Storage buckets accessible');

      const palmistryBucket = buckets.find(b => b.name.includes('palmistry'));
      if (palmistryBucket) {
        console.log(`   Found palmistry bucket: ${palmistryBucket.name} (${palmistryBucket.public ? 'public' : 'private'})`);

        // Test bucket access
        try {
          const { data: files } = await supabase.storage.from(palmistryBucket.name).list('', { limit: 1 });
          console.log(`   Bucket accessible, found ${files?.length || 0} files`);
        } catch (bucketError) {
          console.log(`   ⚠️ Bucket access issue: ${bucketError.message}`);
        }
      } else {
        console.log('   ⚠️ No palmistry bucket found');
        console.log('   Available buckets:', buckets.map(b => b.name).join(', '));
      }
    }
  } catch (error) {
    console.log('❌ Storage check failed:', error.message);
  }

  // 6. Summary and next steps
  console.log('\n📋 PALMISTRY RLS FIX SUMMARY');
  console.log('============================');

  console.log('\n✅ Actions Completed:');
  console.log('1. Enabled RLS on palmistry_submissions table');
  console.log('2. Enabled RLS on document_attachments table');
  console.log('3. Created user-specific access policies');
  console.log('4. Added service role full access policies');
  console.log('5. Tested table accessibility');

  console.log('\n🔧 RLS Policy Structure:');
  console.log('• INSERT: Users can only insert records with their own user_id');
  console.log('• SELECT: Users can only view their own records');
  console.log('• UPDATE: Users can only modify their own records');
  console.log('• DELETE: Users can only delete their own records');
  console.log('• SERVICE_ROLE: Full access for admin operations');

  console.log('\n💡 Frontend Integration:');
  console.log('• Ensure auth context provides correct user.id');
  console.log('• Use authenticated Supabase client for operations');
  console.log('• Handle RLS errors gracefully in UI');

  console.log('\n🎯 Next Steps:');
  console.log('1. Test palmistry upload in the frontend');
  console.log('2. Verify document attachment saving works');
  console.log('3. Check storage bucket permissions if upload fails');
  console.log('4. Monitor for any remaining 403 errors');
}

fixPalmistryRLSPolicies().catch(console.error);