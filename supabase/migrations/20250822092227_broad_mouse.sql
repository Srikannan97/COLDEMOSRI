/*
  # Fix Couple Members Infinite Recursion Policies

  1. Security Changes
    - Drop all existing RLS policies on couple_members table
    - Create simple, non-recursive policies
    - Ensure no circular references that cause infinite recursion

  2. Policy Updates
    - Simple user access based on direct user_id matching
    - Coach access without complex subqueries
    - No self-referential policy conditions
*/

-- Drop all existing policies that might be causing recursion
DROP POLICY IF EXISTS "Coaches can read all couple members" ON couple_members;
DROP POLICY IF EXISTS "Users can delete own couple membership" ON couple_members;
DROP POLICY IF EXISTS "Users can insert own couple membership" ON couple_members;
DROP POLICY IF EXISTS "Users can read own couple membership" ON couple_members;
DROP POLICY IF EXISTS "Users can update own couple membership" ON couple_members;

-- Create simple, non-recursive policies
CREATE POLICY "couple_members_own_access"
  ON couple_members
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Separate coach access policy that doesn't cause recursion
CREATE POLICY "couple_members_coach_access"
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