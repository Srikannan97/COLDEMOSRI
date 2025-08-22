/*
# Ensure Consents Table Exists with Proper RLS Policies

This migration ensures the consents table exists and has proper RLS policies
for privacy control in the therapy portal.

## Changes Made:
1. Create consents table if it doesn't exist
2. Add proper RLS policies for user privacy control
3. Ensure proper foreign key constraints
4. Add indexes for performance
*/

-- Create consents table if it doesn't exist
CREATE TABLE IF NOT EXISTS consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  share_with_partner boolean DEFAULT false NOT NULL,
  share_with_coach boolean DEFAULT false NOT NULL,
  allow_raw_text boolean DEFAULT false NOT NULL,
  allow_palmistry boolean DEFAULT false NOT NULL,
  allow_astrology boolean DEFAULT false NOT NULL,
  allow_numerology boolean DEFAULT false NOT NULL,
  allow_handwriting boolean DEFAULT false NOT NULL,
  share_media_with_coach boolean DEFAULT false NOT NULL,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(couple_id, user_id)
);

-- Enable RLS
ALTER TABLE consents ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "consent_rw_owner" ON consents;
DROP POLICY IF EXISTS "consents_own_access" ON consents;

-- Create simple, non-recursive policies
CREATE POLICY "consents_own_access" ON consents
  FOR ALL 
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "consents_coach_read" ON consents
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() 
      AND role IN ('coach', 'admin')
    )
  );

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_consents_couple_user ON consents(couple_id, user_id);
CREATE INDEX IF NOT EXISTS idx_consents_user ON consents(user_id);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_consents_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_consents_updated_at ON consents;
CREATE TRIGGER update_consents_updated_at
    BEFORE UPDATE ON consents
    FOR EACH ROW
    EXECUTE FUNCTION update_consents_updated_at();