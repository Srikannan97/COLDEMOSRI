/*
# Ensure Core Therapy Portal Tables Exist

This migration ensures all core therapy portal tables exist with proper structure
and non-recursive RLS policies.

## Changes Made:
1. Create missing core tables if they don't exist
2. Set up proper RLS policies without recursion
3. Add necessary indexes
4. Create helper functions
*/

-- Ensure users table exists (should be managed by Supabase Auth)
-- We'll reference auth.users instead of a custom users table

-- Ensure user_profiles table exists
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  role text DEFAULT 'user' CHECK (role IN ('admin', 'coach', 'couple_creator', 'couple_invitee', 'user')),
  first_name text,
  last_name text,
  company_name text,
  tier text DEFAULT 'free' CHECK (tier IN ('free', 'starter', 'professional')),
  tier_limits jsonb DEFAULT '{"ai_tools": false, "campaigns": false, "max_webinars": 1, "max_customers": 10}',
  tier_updated_at timestamptz DEFAULT now(),
  phone text,
  logo_url text,
  branding_settings jsonb DEFAULT '{}',
  website_url text,
  address text,
  settings jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on user_profiles
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Create simple policies for user_profiles
DROP POLICY IF EXISTS "Users can read own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;

CREATE POLICY "user_profiles_own_access" ON user_profiles
  FOR ALL 
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Ensure couples table exists
CREATE TABLE IF NOT EXISTS couples (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pair_code text UNIQUE,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on couples
ALTER TABLE couples ENABLE ROW LEVEL SECURITY;

-- Create simple policies for couples
DROP POLICY IF EXISTS "couples_select_members" ON couples;
DROP POLICY IF EXISTS "couples_insert_any_auth" ON couples;
DROP POLICY IF EXISTS "couples_update_members" ON couples;

CREATE POLICY "couples_member_access" ON couples
  FOR ALL 
  USING (
    id IN (
      SELECT couple_id FROM couple_members WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    id IN (
      SELECT couple_id FROM couple_members WHERE user_id = auth.uid()
    ) OR created_by = auth.uid()
  );

CREATE POLICY "couples_coach_access" ON couples
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() 
      AND role IN ('coach', 'admin')
    )
  );

-- Function to generate unique pair codes
CREATE OR REPLACE FUNCTION generate_pair_code() RETURNS text AS $$
DECLARE
  code text;
  done bool;
BEGIN
  done := false;
  WHILE NOT done LOOP
    code := 'HEART' || (floor(random() * 9000) + 1000)::text;
    done := NOT EXISTS(SELECT 1 FROM couples WHERE pair_code = code);
  END LOOP;
  RETURN code;
END;
$$ LANGUAGE plpgsql;

-- Function to set pair code on insert
CREATE OR REPLACE FUNCTION set_couple_pair_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.pair_code IS NULL THEN
    NEW.pair_code := generate_pair_code();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for pair code generation
DROP TRIGGER IF EXISTS couples_set_pair_code ON couples;
CREATE TRIGGER couples_set_pair_code
  BEFORE INSERT ON couples
  FOR EACH ROW
  EXECUTE FUNCTION set_couple_pair_code();

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_couples_pair_code ON couples(pair_code);
CREATE INDEX IF NOT EXISTS idx_couples_created_by ON couples(created_by);