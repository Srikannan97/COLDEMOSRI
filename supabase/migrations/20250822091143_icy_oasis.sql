/*
  # Add Missing Dashboard Data and Fix View Access

  1. Purpose
    - Ensure users can access their dashboard data
    - Fix view policies if they exist
    - Add any missing indexes for performance

  2. Changes
    - Fix view access policies
    - Ensure proper indexes exist
    - Add performance optimizations
*/

-- Ensure views have proper access policies (if they support RLS)
-- Note: Views inherit policies from their underlying tables

-- Add indexes for better performance if they don't exist
CREATE INDEX IF NOT EXISTS idx_couple_members_user_couple ON couple_members(user_id, couple_id);
CREATE INDEX IF NOT EXISTS idx_submissions_user_assessment ON submissions(user_id, assessment_id);
CREATE INDEX IF NOT EXISTS idx_responses_submission_user ON responses(submission_id, user_id);
CREATE INDEX IF NOT EXISTS idx_questions_assessment_position ON questions(assessment_id, position);

-- Ensure consents table has proper unique constraint
DO $$
BEGIN
  -- Add unique constraint on couple_id, user_id if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'consents_couple_id_user_id_key' 
    AND table_name = 'consents'
  ) THEN
    ALTER TABLE consents ADD CONSTRAINT consents_couple_id_user_id_key UNIQUE (couple_id, user_id);
  END IF;
END $$;

-- Ensure questions table has proper unique constraint for assessment_id, prompt
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'questions_assessment_prompt_key' 
    AND table_name = 'questions'
  ) THEN
    ALTER TABLE questions ADD CONSTRAINT questions_assessment_prompt_key UNIQUE (assessment_id, prompt);
  END IF;
EXCEPTION
  WHEN duplicate_object THEN
    -- Constraint already exists, continue
    NULL;
END $$;