/*
# Fix Assessment Tables and RLS Policies

This migration ensures assessment tables exist with proper non-recursive
RLS policies for the therapy portal assessment system.

## Changes Made:
1. Ensure assessments table exists with proper structure
2. Create questions and question_options tables
3. Fix submissions and responses tables
4. Add proper non-recursive RLS policies
*/

-- Ensure assessments table exists
CREATE TABLE IF NOT EXISTS assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  version integer DEFAULT 1 NOT NULL,
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS and create policies for assessments
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "assessments_read_auth" ON assessments;
CREATE POLICY "assessments_public_read" ON assessments
  FOR SELECT 
  USING (true);

-- Ensure questions table exists
CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id uuid NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  domain text NOT NULL,
  qtype text NOT NULL CHECK (qtype IN ('likert', 'multi', 'text')),
  prompt text NOT NULL,
  weight integer DEFAULT 1 NOT NULL CHECK (weight >= 1 AND weight <= 5),
  required boolean DEFAULT true NOT NULL,
  position integer DEFAULT 1 NOT NULL,
  metadata jsonb DEFAULT '{}'
);

-- Enable RLS and create policies for questions
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "questions_read_auth" ON questions;
CREATE POLICY "questions_public_read" ON questions
  FOR SELECT 
  USING (true);

-- Ensure question_options table exists
CREATE TABLE IF NOT EXISTS question_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  label text NOT NULL,
  value numeric(4,2) NOT NULL
);

-- Enable RLS and create policies for question_options
ALTER TABLE question_options ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "qopts_read_auth" ON question_options;
CREATE POLICY "question_options_public_read" ON question_options
  FOR SELECT 
  USING (true);

-- Ensure submissions table exists
CREATE TABLE IF NOT EXISTS submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id uuid NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text DEFAULT 'in_progress' NOT NULL CHECK (status IN ('in_progress', 'complete')),
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  UNIQUE(assessment_id, user_id)
);

-- Enable RLS on submissions
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;

-- Ensure responses table exists
CREATE TABLE IF NOT EXISTS responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id uuid NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  submission_id uuid NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  question_id uuid NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  value_numeric numeric(4,2),
  value_text text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(submission_id, question_id),
  CHECK ((value_numeric IS NOT NULL AND value_text IS NULL) OR (value_numeric IS NULL AND value_text IS NOT NULL))
);

-- Enable RLS on responses
ALTER TABLE responses ENABLE ROW LEVEL SECURITY;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_submissions_assessment ON submissions(assessment_id);
CREATE INDEX IF NOT EXISTS idx_submissions_user ON submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_responses_submission ON responses(submission_id);
CREATE INDEX IF NOT EXISTS idx_responses_question ON responses(question_id);
CREATE INDEX IF NOT EXISTS idx_responses_user ON responses(user_id);
CREATE INDEX IF NOT EXISTS idx_questions_assessment ON questions(assessment_id);
CREATE INDEX IF NOT EXISTS idx_question_options_question ON question_options(question_id);