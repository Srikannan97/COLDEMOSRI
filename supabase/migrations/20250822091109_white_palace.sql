/*
  # Fix Consents Table and Policies

  1. Issue Analysis
    - Consents table exists but may have policy issues
    - Need to ensure proper RLS policies for privacy controls
    - Ensure table structure matches application requirements

  2. Solution
    - Verify consents table structure
    - Fix RLS policies to be simple and direct
    - Add missing columns if needed
*/

-- Ensure consents table has all required columns
DO $$
BEGIN
  -- Check if allow_handwriting column exists and add if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'consents' AND column_name = 'allow_handwriting'
  ) THEN
    ALTER TABLE consents ADD COLUMN allow_handwriting boolean DEFAULT false;
  END IF;

  -- Check if share_media_with_coach column exists and add if missing  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'consents' AND column_name = 'share_media_with_coach'
  ) THEN
    ALTER TABLE consents ADD COLUMN share_media_with_coach boolean DEFAULT false;
  END IF;
END $$;

-- Drop existing policies to recreate them cleanly
DROP POLICY IF EXISTS "consents_coach_read" ON consents;
DROP POLICY IF EXISTS "consents_own_access" ON consents;

-- Create simple, direct policies for consents
CREATE POLICY "consents_user_full_access" ON consents
  FOR ALL 
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "consents_coach_read_only" ON consents
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('coach', 'admin')
    )
  );