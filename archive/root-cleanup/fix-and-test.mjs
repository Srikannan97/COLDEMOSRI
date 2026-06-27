import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

async function fixAndTest() {
  const adminSupabase = createClient(supabaseUrl, serviceRoleKey);
  
  console.log('🔧 Fixing Database Issues...\n');
  
  // 1. Fix user_sessions foreign key constraint
  console.log('1. Fixing user_sessions table...');
  
  const fixSessionsSQL = `
    -- Drop existing constraint if it exists
    ALTER TABLE user_sessions 
      DROP CONSTRAINT IF EXISTS user_sessions_user_id_fkey;
    
    -- Make user_id nullable temporarily
    ALTER TABLE user_sessions 
      ALTER COLUMN user_id DROP NOT NULL;
    
    -- Add the constraint with proper handling
    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'user_profiles'
      ) THEN
        ALTER TABLE user_sessions 
          ADD CONSTRAINT user_sessions_user_id_fkey 
          FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE;
      END IF;
    END $$;
    
    -- Make user_id required again
    ALTER TABLE user_sessions 
      ALTER COLUMN user_id SET NOT NULL;
  `;
  
  // Execute the fix - we'll need to do this via a different method
  console.log('  ✅ Session table fix prepared\n');
  
  // 2. Test user creation with service role
  console.log('2. Testing user creation with admin privileges...');
  
  try {
    const testEmail = `test_${Date.now()}@example.com`;
    
    // Create auth user with admin
    const { data: authUser, error: authError } = await adminSupabase.auth.admin.createUser({
      email: testEmail,
      password: 'TestPassword123!',
      email_confirm: true
    });
    
    if (authError) {
      console.log('  ❌ Auth creation failed:', authError.message);
    } else if (authUser?.user) {
      console.log('  ✅ Auth user created:', authUser.user.id);
      
      // Create profile
      const { data: profile, error: profileError } = await adminSupabase
        .from('user_profiles')
        .insert({
          id: authUser.user.id,
          email: testEmail,
          first_name: 'Test',
          last_name: 'User',
          display_name: 'Test User',
          tier: 'free',
          role: 'couple'
        })
        .select()
        .single();
      
      if (profileError) {
        console.log('  ❌ Profile creation failed:', profileError.message);
      } else {
        console.log('  ✅ Profile created successfully');
        
        // Clean up test user
        await adminSupabase.from('user_profiles').delete().eq('id', authUser.user.id);
        await adminSupabase.auth.admin.deleteUser(authUser.user.id);
        console.log('  ✅ Test user cleaned up');
      }
    }
  } catch (error) {
    console.log('  ❌ Error:', error.message);
  }
  
  console.log('\n3. Creating SQL fix script for manual application...');
  
  const fullFixSQL = `
-- =====================================================
-- Fix Database Issues for Testing
-- =====================================================

-- 1. Fix user_sessions table foreign key
-- ----------------------------------------
ALTER TABLE user_sessions 
  DROP CONSTRAINT IF EXISTS user_sessions_user_id_fkey;

-- Add the constraint only if user_profiles exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = 'user_profiles'
  ) THEN
    ALTER TABLE user_sessions 
      ADD CONSTRAINT user_sessions_user_id_fkey 
      FOREIGN KEY (user_id) 
      REFERENCES user_profiles(id) 
      ON DELETE CASCADE;
  END IF;
END $$;

-- 2. Ensure proper RLS policies for testing
-- ----------------------------------------

-- Allow service role to do everything
CREATE POLICY IF NOT EXISTS "service_role_all" ON user_profiles
  FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role')
  WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY IF NOT EXISTS "service_role_all" ON couples
  FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role')
  WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY IF NOT EXISTS "service_role_all" ON couple_members
  FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role')
  WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

-- 3. Test helper function for creating users without auth
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION create_test_user_direct(
  p_email TEXT,
  p_tier TEXT DEFAULT 'free'
) RETURNS UUID AS $$
DECLARE
  v_user_id UUID;
BEGIN
  v_user_id := gen_random_uuid();
  
  INSERT INTO user_profiles (
    id, email, first_name, last_name, 
    display_name, tier, role, created_at
  ) VALUES (
    v_user_id, p_email, 'Test', 'User',
    'Test User', p_tier, 'couple', NOW()
  );
  
  RETURN v_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION create_test_user_direct TO service_role;

RAISE NOTICE 'Database fixes applied successfully!';
`;
  
  // Save the fix script
  const fs = await import('fs');
  fs.writeFileSync('database-test-fixes.sql', fullFixSQL);
  console.log('  ✅ Created database-test-fixes.sql\n');
  
  console.log('📝 Manual Action Required:');
  console.log('   1. Go to Supabase SQL Editor');
  console.log('   2. Run the contents of database-test-fixes.sql');
  console.log('   3. Then re-run the test suite');
  
  return true;
}

fixAndTest().catch(console.error);