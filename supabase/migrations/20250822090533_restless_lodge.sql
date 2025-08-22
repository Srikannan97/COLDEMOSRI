/*
# Create Basic Assessment Data

This migration creates a basic assessment with sample questions
for the therapy portal to function properly.

## Changes Made:
1. Create a basic relationship assessment
2. Add sample questions across key domains
3. Add question options for multi-choice questions
4. Ensure data exists for testing
*/

-- Insert a basic assessment if none exists
INSERT INTO assessments (id, title, version, is_active)
VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  'Relationship Health Assessment',
  1,
  true
) ON CONFLICT (id) DO NOTHING;

-- Insert basic questions if they don't exist
INSERT INTO questions (id, assessment_id, domain, qtype, prompt, weight, required, position, metadata)
VALUES 
  -- Communication questions
  ('q1', '550e8400-e29b-41d4-a716-446655440000', 'communication', 'likert', 'My partner and I communicate openly and honestly with each other', 3, true, 1, '{}'),
  ('q2', '550e8400-e29b-41d4-a716-446655440000', 'communication', 'likert', 'I feel heard and understood when I share my thoughts with my partner', 3, true, 2, '{}'),
  ('q3', '550e8400-e29b-41d4-a716-446655440000', 'communication', 'likert', 'We are able to discuss difficult topics without getting defensive', 4, true, 3, '{}'),
  
  -- Trust questions
  ('q4', '550e8400-e29b-41d4-a716-446655440000', 'trust', 'likert', 'I trust my partner completely', 4, true, 4, '{}'),
  ('q5', '550e8400-e29b-41d4-a716-446655440000', 'trust', 'likert', 'My partner is reliable and keeps their promises', 3, true, 5, '{}'),
  
  -- Conflict questions
  ('q6', '550e8400-e29b-41d4-a716-446655440000', 'conflict', 'likert', 'We handle disagreements in a healthy way', 4, true, 6, '{}'),
  ('q7', '550e8400-e29b-41d4-a716-446655440000', 'conflict', 'likert', 'After conflicts, we are able to repair and reconnect', 3, true, 7, '{}'),
  
  -- Intimacy questions
  ('q8', '550e8400-e29b-41d4-a716-446655440000', 'intimacy', 'likert', 'I feel emotionally close to my partner', 4, true, 8, '{}'),
  ('q9', '550e8400-e29b-41d4-a716-446655440000', 'intimacy', 'likert', 'We maintain physical affection in our relationship', 3, true, 9, '{}'),
  
  -- Time questions
  ('q10', '550e8400-e29b-41d4-a716-446655440000', 'time', 'likert', 'We spend quality time together regularly', 3, true, 10, '{}')
ON CONFLICT (id) DO NOTHING;

-- Insert question options for Likert scale questions
INSERT INTO question_options (question_id, label, value)
SELECT q.id, opt.label, opt.value
FROM questions q
CROSS JOIN (
  VALUES 
    ('Strongly Disagree', 1.00),
    ('Disagree', 2.00),
    ('Neutral', 3.00),
    ('Agree', 4.00),
    ('Strongly Agree', 5.00)
) AS opt(label, value)
WHERE q.qtype = 'likert'
ON CONFLICT (question_id, label) DO NOTHING;