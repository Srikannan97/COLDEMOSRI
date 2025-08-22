-- Tag existing core/sensitive questions with metadata
DO $$
DECLARE
  a_id uuid;
BEGIN
  SELECT id INTO a_id FROM assessments WHERE is_active = true ORDER BY created_at DESC LIMIT 1;
  IF a_id IS NULL THEN RETURN; END IF;

  -- Default tag: core
  UPDATE questions SET metadata = COALESCE(metadata,'{}'::jsonb) || jsonb_build_object('tags', to_jsonb(ARRAY['core']))
   WHERE assessment_id = a_id AND (metadata->'tags') IS NULL;

  -- Mark text answers in sensitive-ish domains as sensitive_text
  UPDATE questions SET metadata = metadata || jsonb_build_object('tags', to_jsonb(ARRAY['sensitive_text']))
   WHERE assessment_id = a_id AND qtype = 'text' AND domain IN ('communication','trust','conflict','intimacy','money','family','repair','wellbeing');

  -- Specifically mark a few known prompts as sensitive
  UPDATE questions SET metadata = metadata || jsonb_build_object('tags', to_jsonb(ARRAY['sensitive_text']))
   WHERE assessment_id = a_id AND prompt IN (
     'What is the biggest communication challenge in your relationship?',
     'Describe a time when trust was challenged in your relationship',
     'What usually triggers conflicts in your relationship?',
     'How do you prefer to express and receive love?'
   );
END $$;

