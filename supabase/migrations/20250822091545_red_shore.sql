/*
  # Fix Infinite Recursion in couple_members Table Policies

  1. Problem Analysis
    - Current policies on couple_members table create circular references
    - couple_members_partner_read policy queries couple_members within couple_members context
    - This causes infinite recursion during policy evaluation

  2. Solution
    - Remove recursive policies that reference couple_members from within couple_members
    - Create simple, direct policies that don't create circular dependencies
    - Maintain security while avoiding recursion

  3. Security Changes
    - Users can only access their own couple_member records
    - Coaches can read all couple_member records 
    - No circular policy references
*/

-- Drop existing problematic policies
DROP POLICY IF EXISTS "couple_members_coach_read" ON couple_members;
DROP POLICY IF EXISTS "couple_members_partner_read" ON couple_members;
DROP POLICY IF EXISTS "couple_members_user_access" ON couple_members;

-- Create simple, non-recursive policies for couple_members
CREATE POLICY "Users can read own couple membership"
  ON couple_members
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own couple membership"
  ON couple_members
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own couple membership"
  ON couple_members
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own couple membership"
  ON couple_members
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Coaches can read all couple members (non-recursive)
CREATE POLICY "Coaches can read all couple members"
  ON couple_members
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() 
      AND role IN ('coach', 'admin')
    )
  );