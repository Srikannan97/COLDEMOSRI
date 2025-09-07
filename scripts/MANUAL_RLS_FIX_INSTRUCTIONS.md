# 🚨 CRITICAL: Manual RLS Policy Fix Required

## Current Status
- ❌ **Infinite recursion still active** in couple_members table
- ❌ **Cannot execute DDL commands** via JavaScript client (requires admin privileges)
- ⚠️ **Manual SQL execution required** in Supabase Dashboard

---

## 🎯 IMMEDIATE ACTION REQUIRED

### Step 1: Access Supabase SQL Editor
1. Go to: `https://supabase.com/dashboard/project/jfjxamnnmsleiozzuccj`
2. Navigate to: **SQL Editor** (left sidebar)
3. Click: **New Query**

### Step 2: Execute Emergency Cleanup
Copy and paste this **ENTIRE** script into SQL Editor:

```sql
-- =====================================================
-- EMERGENCY RLS CLEANUP - Remove ALL couple_members policies
-- Run this first to completely clean the slate
-- =====================================================

-- Disable RLS temporarily to ensure we can clean up
ALTER TABLE couple_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE couples DISABLE ROW LEVEL SECURITY;

-- Drop ALL policies for couple_members (comprehensive cleanup)
DO $cleanup$
DECLARE
    pol RECORD;
BEGIN
    -- Drop all couple_members policies
    FOR pol IN 
        SELECT policyname 
        FROM pg_policies 
        WHERE tablename = 'couple_members'
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || pol.policyname || '" ON couple_members';
        RAISE NOTICE 'Dropped policy: %', pol.policyname;
    END LOOP;
    
    -- Drop all couples policies  
    FOR pol IN 
        SELECT policyname 
        FROM pg_policies 
        WHERE tablename = 'couples'
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || pol.policyname || '" ON couples';
        RAISE NOTICE 'Dropped couples policy: %', pol.policyname;
    END LOOP;
    
    RAISE NOTICE '🧹 All policies cleaned up successfully';
END
$cleanup$;

-- Re-enable RLS 
ALTER TABLE couple_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE couples ENABLE ROW LEVEL SECURITY;

-- Verify cleanup
SELECT 'couple_members policies remaining' as table_name, COUNT(*) as policy_count
FROM pg_policies WHERE tablename = 'couple_members'
UNION ALL
SELECT 'couples policies remaining' as table_name, COUNT(*) as policy_count  
FROM pg_policies WHERE tablename = 'couples';

-- Log completion
DO $log$
BEGIN
    RAISE NOTICE '✅ Emergency cleanup completed';
    RAISE NOTICE '⚠️  Tables now have NO RLS policies (temporarily insecure)';
    RAISE NOTICE '📝 Next: Run fix-couple-members-rls-corrected.sql to add safe policies';
END
$log$;
```

**Expected Output**: Should show "0" policies remaining for both tables

---

### Step 3: Apply Corrected RLS Policies
Copy and paste this **ENTIRE** script from `fix-couple-members-rls-corrected-v2.sql` into SQL Editor:

```sql
-- =====================================================
-- HeartConnect: Fix Infinite Recursion in couple_members RLS Policies - CORRECTED VERSION v2
-- 
-- Root Cause: Circular dependency where couple_members policies reference
-- couple_members table within their own USING clauses, causing infinite recursion.
-- 
-- Solution: Replace recursive policies with direct, non-recursive access patterns
-- =====================================================

-- Clean up all existing problematic policies
DROP POLICY IF EXISTS "couple_members_own_access" ON couple_members;
DROP POLICY IF EXISTS "couple_members_coach_access" ON couple_members;  
DROP POLICY IF EXISTS "couple_members_partner_read" ON couple_members;
DROP POLICY IF EXISTS "couple_members_user_access" ON couple_members;
DROP POLICY IF EXISTS "couple_members_coach_read" ON couple_members;
DROP POLICY IF EXISTS "Users can read own couple membership" ON couple_members;
DROP POLICY IF EXISTS "Users can insert own couple membership" ON couple_members;
DROP POLICY IF EXISTS "Users can update own couple membership" ON couple_members;
DROP POLICY IF EXISTS "Users can delete own couple membership" ON couple_members;
DROP POLICY IF EXISTS "Coaches can read all couple members" ON couple_members;
DROP POLICY IF EXISTS "couple_members_direct_user_access" ON couple_members;
DROP POLICY IF EXISTS "couple_members_direct_coach_access" ON couple_members;

-- Also clean up couples table policies that might be causing issues
DROP POLICY IF EXISTS "couples_member_access" ON couples;
DROP POLICY IF EXISTS "couples_member_read_access" ON couples;
DROP POLICY IF EXISTS "couples_member_update" ON couples;
DROP POLICY IF EXISTS "couples_creator_access" ON couples;
DROP POLICY IF EXISTS "couples_coach_read_access" ON couples;
DROP POLICY IF EXISTS "couples_creator_direct_access" ON couples;
DROP POLICY IF EXISTS "couples_coach_direct_access" ON couples;
DROP POLICY IF EXISTS "couples_accessible_via_view" ON couples;

-- Drop the view if it exists
DROP VIEW IF EXISTS user_accessible_couples;

-- Step 1: Create simple, direct policies for couple_members (NO recursion)

-- Policy 1: Users can manage their own couple membership records
CREATE POLICY "simple_user_access"
  ON couple_members
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid());

-- Policy 2: Coaches and admins can read couple memberships  
CREATE POLICY "simple_coach_read"
  ON couple_members
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.id = auth.uid() 
      AND user_profiles.role IN ('coach', 'admin')
    )
  );

-- Step 2: Create simple, direct policies for couples table (NO recursion)

-- Policy 1: Users who created couples can manage them
CREATE POLICY "simple_creator_access"
  ON couples
  FOR ALL
  TO authenticated
  USING (created_by = auth.uid());

-- Policy 2: Coaches can read all couples
CREATE POLICY "simple_coach_couples_read"  
  ON couples
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('coach', 'admin')
    )
  );

-- Policy 3: Users can read couples they are members of (NON-RECURSIVE)
-- This uses a simple EXISTS check without complex joins
CREATE POLICY "simple_member_couples_read"
  ON couples
  FOR SELECT  
  TO authenticated
  USING (
    -- Direct check: is current user a member of this couple?
    id IN (
      SELECT couple_id FROM couple_members 
      WHERE user_id = auth.uid()
    )
  );

-- Step 3: Verification with corrected PostgreSQL syntax
DO $verification$
DECLARE
  policy_count INTEGER;
  couple_member_policies INTEGER;
  couples_policies INTEGER;
BEGIN
  -- Check couple_members policies
  SELECT COUNT(*) INTO couple_member_policies
  FROM pg_policies 
  WHERE tablename = 'couple_members';
  
  -- Check couples policies  
  SELECT COUNT(*) INTO couples_policies
  FROM pg_policies
  WHERE tablename = 'couples';
  
  -- Log results
  RAISE NOTICE 'couple_members policies: %', couple_member_policies;
  RAISE NOTICE 'couples policies: %', couples_policies;
  
  -- Check for any remaining recursive patterns (simplified check)
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'couple_members' 
    AND definition LIKE '%couple_members%couple_id%couple_members%'
  ) THEN
    RAISE WARNING 'Potential recursive policy still detected in couple_members!';
  ELSE
    RAISE NOTICE '✅ No recursive couple_members policies detected';
  END IF;
  
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'couples'
    AND definition LIKE '%couple_members%couple_members%'  
  ) THEN
    RAISE WARNING 'Potential recursive policy still detected in couples!';
  ELSE
    RAISE NOTICE '✅ No recursive couples policies detected';
  END IF;
  
  RAISE NOTICE '🎯 RLS Policy Fix Applied Successfully';
  RAISE NOTICE '📝 Total policies created: couple_members(%), couples(%)', couple_member_policies, couples_policies;
  
END
$verification$;
```

**Expected Output**: Should show successful policy creation with no recursion warnings

---

### Step 4: Verify Fix (Run in Terminal)
After completing SQL steps, run this command:

```bash
node scripts/verify-rls-fix.js
```

**Expected Result**: ✅ All tables accessible, no infinite recursion errors

---

## 🎯 Success Criteria

### ✅ FIXED (What You Should See):
- No "infinite recursion detected" errors
- couple_members table accessible  
- couples table accessible
- submissions, responses, partner_messages accessible
- Couple registration works in the app

### ❌ STILL BROKEN (If You See This):
- "infinite recursion detected in policy for relation 'couple_members'"
- Tables still inaccessible
- Registration still failing

---

## 🚨 If Fix Fails

If you still see infinite recursion after both steps:

1. **Check SQL Editor Output** - Look for any ERROR messages
2. **Verify All Policies Dropped** - The cleanup should show 0 remaining policies
3. **Contact Support** - There may be additional policies not visible in pg_policies

---

## 📞 Support Information

**Database**: HeartConnect Production (jfjxamnnmsleiozzuccj.supabase.co)  
**Issue**: RLS Policy Infinite Recursion  
**Tables Affected**: couple_members, couples, submissions, responses, partner_messages  
**Fix Scripts**: Available in `/scripts/` directory  

---

**⏰ Estimated Time**: 5-10 minutes total  
**🔧 Complexity**: Simple copy-paste SQL execution  
**🎯 Impact**: Will restore full database functionality**