/*
  # Fix Infinite Recursion in submissions Table Policies

  1. Problem Analysis
    - submissions table policies creating infinite recursion
    - Complex policy conditions with nested queries cause circular references

  2. Solution
    - Create simple, direct policies
    - Remove complex nested subqueries
    - Maintain proper access control without recursion

  3. Security Changes
    - Users can only manage their own submissions
    - Coaches can read all submissions for oversight
    - Simple policy conditions
*/

-- Drop existing problematic policies on submissions
DROP POLICY IF EXISTS "submissions_coach_read_access" ON submissions;
DROP POLICY IF EXISTS "submissions_user_access" ON submissions;

-- Create simple, non-recursive policies for submissions
CREATE POLICY "Users can manage own submissions"
  ON submissions
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Coaches can read all submissions (simple policy)
CREATE POLICY "Coaches can read all submissions"
  ON submissions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() 
      AND role IN ('coach', 'admin')
    )
  );