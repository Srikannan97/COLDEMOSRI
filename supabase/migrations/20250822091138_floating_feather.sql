/*
  # Fix Couples Table Policies

  1. Issue Analysis
    - couples table may have policy issues preventing access
    - Need to ensure users can access their own couple data
    - Coaches need read access to all couples

  2. Solution
    - Simplify policies to prevent recursion
    - Ensure proper access controls
*/

-- Drop existing policies to recreate them cleanly
DROP POLICY IF EXISTS "couples_coach_access" ON couples;
DROP POLICY IF EXISTS "couples_member_access" ON couples;

-- Create simple, direct policies for couples table
CREATE POLICY "couples_creator_access" ON couples
  FOR ALL
  TO authenticated
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "couples_member_read_access" ON couples
  FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT couple_id FROM couple_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "couples_coach_read_access" ON couples
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('coach', 'admin')
    )
  );

-- Allow updates for couple members
CREATE POLICY "couples_member_update" ON couples
  FOR UPDATE
  TO authenticated
  USING (
    id IN (
      SELECT couple_id FROM couple_members WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    id IN (
      SELECT couple_id FROM couple_members WHERE user_id = auth.uid()
    )
  );