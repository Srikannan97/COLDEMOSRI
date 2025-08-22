/*
  # Fix Infinite Recursion in responses Table Policies

  1. Problem Analysis
    - responses table policies are causing infinite recursion
    - Complex nested queries in RLS policies create circular references

  2. Solution
    - Simplify policies to avoid nested subqueries
    - Create direct, simple access patterns
    - Maintain security without recursion

  3. Security Changes
    - Users can only access their own responses
    - Coaches can access all responses for oversight
    - Simple, direct policy conditions
*/

-- Drop existing problematic policies on responses
DROP POLICY IF EXISTS "responses_coach_read_access" ON responses;
DROP POLICY IF EXISTS "responses_user_access" ON responses;

-- Create simple, non-recursive policies for responses
CREATE POLICY "Users can manage own responses"
  ON responses
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Coaches can read all responses (simple policy)
CREATE POLICY "Coaches can read all responses"
  ON responses
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() 
      AND role IN ('coach', 'admin')
    )
  );