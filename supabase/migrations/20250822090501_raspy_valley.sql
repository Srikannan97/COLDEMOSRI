/*
# Fix RLS Policies for Assessment Tables

This migration fixes RLS policies for assessment-related tables to prevent
infinite recursion and ensure proper access control.

## Changes Made:
1. Fix responses table policies
2. Fix submissions table policies  
3. Ensure proper access control without recursion
4. Add coach access policies
*/

-- Fix responses table policies
DROP POLICY IF EXISTS "resp_select_owner" ON responses;
DROP POLICY IF EXISTS "resp_ins_owner" ON responses;
DROP POLICY IF EXISTS "resp_upd_owner" ON responses;
DROP POLICY IF EXISTS "responses_coach_select" ON responses;
DROP POLICY IF EXISTS "responses_owner_select" ON responses;
DROP POLICY IF EXISTS "responses_partner_select" ON responses;

-- Create simple policies for responses
CREATE POLICY "responses_own_access" ON responses
  FOR ALL 
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "responses_coach_read" ON responses
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() 
      AND role IN ('coach', 'admin')
    )
  );

-- Fix submissions table policies
DROP POLICY IF EXISTS "sub_select_owner" ON submissions;
DROP POLICY IF EXISTS "sub_ins_owner" ON submissions;
DROP POLICY IF EXISTS "sub_upd_owner" ON submissions;

-- Create simple policies for submissions
CREATE POLICY "submissions_own_access" ON submissions
  FOR ALL 
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "submissions_coach_read" ON submissions
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() 
      AND role IN ('coach', 'admin')
    )
  );

-- Ensure questions and assessments are readable
DROP POLICY IF EXISTS "questions_read_auth" ON questions;
DROP POLICY IF EXISTS "assessments_read_auth" ON assessments;

CREATE POLICY "questions_public_read" ON questions
  FOR SELECT 
  USING (true);

CREATE POLICY "assessments_public_read" ON assessments
  FOR SELECT 
  USING (true);