/*
  # Create Basic Assessment Content

  1. Purpose
    - Create a basic assessment so users can actually take the assessment
    - Add sample questions across relationship domains
    - Ensure assessment data exists for the application to function

  2. Content
    - Create active assessment
    - Add questions for key relationship domains
    - Add question options for multi-choice questions
*/

-- Create a basic active assessment if none exists
INSERT INTO assessments (title, version, is_active) 
SELECT 'Relationship Assessment', 1, true
WHERE NOT EXISTS (SELECT 1 FROM assessments WHERE is_active = true);

-- Get the assessment ID for adding questions
DO $$
DECLARE
  assessment_uuid uuid;
BEGIN
  -- Get the active assessment ID
  SELECT id INTO assessment_uuid FROM assessments WHERE is_active = true LIMIT 1;
  
  IF assessment_uuid IS NOT NULL THEN
    -- Insert basic questions if they don't exist
    
    -- Communication domain questions
    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position)
    SELECT assessment_uuid, 'communication', 'likert', 'We communicate openly and honestly with each other', 3, true, 1
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = assessment_uuid AND prompt = 'We communicate openly and honestly with each other');

    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position)
    SELECT assessment_uuid, 'communication', 'likert', 'We listen to each other without interrupting', 2, true, 2
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = assessment_uuid AND prompt = 'We listen to each other without interrupting');

    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position)
    SELECT assessment_uuid, 'communication', 'likert', 'We can discuss difficult topics without it becoming an argument', 4, true, 3
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = assessment_uuid AND prompt = 'We can discuss difficult topics without it becoming an argument');

    -- Trust domain questions
    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position)
    SELECT assessment_uuid, 'trust', 'likert', 'I trust my partner completely', 5, true, 4
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = assessment_uuid AND prompt = 'I trust my partner completely');

    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position)
    SELECT assessment_uuid, 'trust', 'likert', 'My partner keeps their promises to me', 3, true, 5
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = assessment_uuid AND prompt = 'My partner keeps their promises to me');

    -- Conflict domain questions  
    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position)
    SELECT assessment_uuid, 'conflict', 'likert', 'We handle disagreements constructively', 4, true, 6
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = assessment_uuid AND prompt = 'We handle disagreements constructively');

    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position)
    SELECT assessment_uuid, 'conflict', 'likert', 'We can resolve conflicts without hurting each other', 4, true, 7
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = assessment_uuid AND prompt = 'We can resolve conflicts without hurting each other');

    -- Intimacy domain questions
    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position)
    SELECT assessment_uuid, 'intimacy', 'likert', 'We are emotionally close and connected', 4, true, 8
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = assessment_uuid AND prompt = 'We are emotionally close and connected');

    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position)
    SELECT assessment_uuid, 'intimacy', 'likert', 'We express physical affection regularly', 3, true, 9
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = assessment_uuid AND prompt = 'We express physical affection regularly');

    -- Time domain questions
    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position)
    SELECT assessment_uuid, 'time', 'likert', 'We spend quality time together regularly', 3, true, 10
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = assessment_uuid AND prompt = 'We spend quality time together regularly');

    -- Money domain questions
    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position)
    SELECT assessment_uuid, 'money', 'likert', 'We agree on financial priorities and goals', 3, true, 11
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = assessment_uuid AND prompt = 'We agree on financial priorities and goals');

    -- Family domain questions
    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position)
    SELECT assessment_uuid, 'family', 'likert', 'We have clear boundaries with extended family', 2, true, 12
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = assessment_uuid AND prompt = 'We have clear boundaries with extended family');

    -- Responsibility domain questions
    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position)
    SELECT assessment_uuid, 'responsibility', 'likert', 'We share household and life responsibilities fairly', 3, true, 13
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = assessment_uuid AND prompt = 'We share household and life responsibilities fairly');

    -- Repair domain questions
    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position)
    SELECT assessment_uuid, 'repair', 'likert', 'We can forgive each other and move forward from mistakes', 4, true, 14
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = assessment_uuid AND prompt = 'We can forgive each other and move forward from mistakes');

    -- Wellbeing domain questions
    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position)
    SELECT assessment_uuid, 'wellbeing', 'likert', 'We support each other''s individual growth and wellbeing', 3, true, 15
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = assessment_uuid AND prompt = 'We support each other''s individual growth and wellbeing');

  END IF;
END $$;