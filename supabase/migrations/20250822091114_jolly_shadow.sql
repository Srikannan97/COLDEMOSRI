/*
  # Fix Responses and Submissions Table Policies

  1. Issue Analysis
    - Responses table queries are failing with infinite recursion
    - Submissions table may have similar policy issues
    - Need to create simple, direct policies

  2. Solution
    - Drop problematic policies
    - Create direct, non-recursive policies
    - Ensure coaches can read responses when authorized
*/

-- Fix submissions table policies
DROP POLICY IF EXISTS "submissions_coach_read" ON submissions;
DROP POLICY IF EXISTS "submissions_own_access" ON submissions;

CREATE POLICY "submissions_user_access" ON submissions
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "submissions_coach_read_access" ON submissions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('coach', 'admin')
    )
  );

-- Fix responses table policies  
DROP POLICY IF EXISTS "responses_coach_read" ON responses;
DROP POLICY IF EXISTS "responses_own_access" ON responses;

CREATE POLICY "responses_user_access" ON responses
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "responses_coach_read_access" ON responses
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('coach', 'admin')
    )
  );