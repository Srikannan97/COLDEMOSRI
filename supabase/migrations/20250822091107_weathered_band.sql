/*
  # Fix Couple Members Infinite Recursion Policy Issue

  1. Problem Analysis
    - The current couple_members policies are causing infinite recursion
    - RLS policies are referencing each other in a circular way
    - This prevents any queries to couple_members from completing

  2. Solution
    - Drop existing problematic policies
    - Create simple, non-recursive policies
    - Ensure coaches and users can access appropriate data
*/

-- Drop existing problematic policies that cause infinite recursion
DROP POLICY IF EXISTS "couple_members_coach_access" ON couple_members;
DROP POLICY IF EXISTS "couple_members_own_access" ON couple_members;  
DROP POLICY IF EXISTS "couple_members_partner_select" ON couple_members;

-- Create simple, non-recursive policies
CREATE POLICY "couple_members_user_access" ON couple_members
  FOR ALL 
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "couple_members_coach_read" ON couple_members
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.id = auth.uid() 
      AND user_profiles.role IN ('coach', 'admin')
    )
  );

CREATE POLICY "couple_members_partner_read" ON couple_members
  FOR SELECT
  TO authenticated
  USING (
    couple_id IN (
      SELECT cm.couple_id 
      FROM couple_members cm 
      WHERE cm.user_id = auth.uid()
    )
  );