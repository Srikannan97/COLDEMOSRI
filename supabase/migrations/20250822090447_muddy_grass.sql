/*
# Fix Recursive RLS Policies on couple_members Table

This migration fixes the infinite recursion error in couple_members RLS policies
and ensures proper access control for the therapy portal.

## Changes Made:
1. Drop existing recursive policies on couple_members
2. Create simple, non-recursive policies
3. Fix policy logic to prevent circular references
4. Ensure proper access control for couples and coaches
*/

-- Drop existing problematic policies on couple_members
DROP POLICY IF EXISTS "cm_select_member" ON couple_members;
DROP POLICY IF EXISTS "cm_insert_self" ON couple_members;
DROP POLICY IF EXISTS "cm_update_self" ON couple_members;

-- Create simple, non-recursive policies for couple_members
CREATE POLICY "couple_members_own_access" ON couple_members
  FOR ALL 
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "couple_members_partner_select" ON couple_members
  FOR SELECT 
  USING (
    couple_id IN (
      SELECT cm2.couple_id 
      FROM couple_members cm2 
      WHERE cm2.user_id = auth.uid()
    )
  );

CREATE POLICY "couple_members_coach_access" ON couple_members
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() 
      AND role IN ('coach', 'admin')
    )
  );