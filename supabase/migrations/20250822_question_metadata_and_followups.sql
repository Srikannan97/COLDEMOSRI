-- Add metadata column to questions and seed conditional follow-ups
ALTER TABLE questions
  ADD COLUMN IF NOT EXISTS metadata jsonb DEFAULT '{}'::jsonb;

DO $$
DECLARE
  a_id uuid;
  q_id uuid;
  pos int;
  base_q uuid;
BEGIN
  SELECT id INTO a_id FROM assessments WHERE is_active = true ORDER BY created_at DESC LIMIT 1;
  IF a_id IS NULL THEN
    RAISE NOTICE 'No active assessment found — skipping follow-ups';
    RETURN;
  END IF;
  SELECT COALESCE(MAX(position), 0) INTO pos FROM questions WHERE assessment_id = a_id;

  -- Helper: get question id by prompt
  -- Sexual tension frequency
  SELECT id INTO base_q FROM questions 
    WHERE assessment_id = a_id AND prompt = 'How often do sexual concerns cause tension?' LIMIT 1;
  IF base_q IS NOT NULL THEN
    -- Pain/discomfort follow-up (show if value >= 4)
    IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Are you experiencing pain or discomfort during sex?') THEN
      pos := pos + 1;
      INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position, metadata)
      VALUES (a_id, 'sexual_intimacy', 'multi', 'Are you experiencing pain or discomfort during sex?', 4, false, pos,
        jsonb_build_object('tags', to_jsonb(ARRAY['sensitive']), 'show_if', jsonb_build_object('question_id', base_q, 'operator','>=','value',4)))
      RETURNING id INTO q_id;
      INSERT INTO question_options(question_id, label, value) VALUES
        (q_id, 'No', 1), (q_id, 'Sometimes', 3), (q_id, 'Yes', 5);
    END IF;

    -- Sexual challenges open text
    IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Briefly describe what feels most challenging sexually (optional).') THEN
      pos := pos + 1;
      INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position, metadata)
      VALUES (a_id, 'sexual_intimacy', 'text', 'Briefly describe what feels most challenging sexually (optional).', 2, false, pos,
        jsonb_build_object('tags', to_jsonb(ARRAY['sensitive']), 'show_if', jsonb_build_object('question_id', base_q, 'operator','>=','value',4)));
    END IF;
  END IF;

  -- Safety escalation
  SELECT id INTO base_q FROM questions 
    WHERE assessment_id = a_id AND prompt = 'There has been pushing, blocking, destroying property, or threats.' LIMIT 1;
  IF base_q IS NOT NULL THEN
    -- Private outreach
    IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Would you like private coach-only support for safety planning?') THEN
      pos := pos + 1;
      INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position, metadata)
      VALUES (a_id, 'safety', 'multi', 'Would you like private coach-only support for safety planning?', 5, false, pos,
        jsonb_build_object('tags', to_jsonb(ARRAY['safety','sensitive']), 'show_if', jsonb_build_object('question_id', base_q, 'operator','>=','value',3)))
      RETURNING id INTO q_id;
      INSERT INTO question_options(question_id, label, value) VALUES
        (q_id, 'Yes', 5), (q_id, 'No', 1), (q_id, 'Unsure', 3);
    END IF;

    -- Awareness
    IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Is your partner aware you are seeking support?') THEN
      pos := pos + 1;
      INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position, metadata)
      VALUES (a_id, 'safety', 'multi', 'Is your partner aware you are seeking support?', 4, false, pos,
        jsonb_build_object('tags', to_jsonb(ARRAY['safety','sensitive']), 'show_if', jsonb_build_object('question_id', base_q, 'operator','>=','value',3)))
      RETURNING id INTO q_id;
      INSERT INTO question_options(question_id, label, value) VALUES
        (q_id, 'Yes', 5), (q_id, 'No', 1), (q_id, 'Unsure', 3);
    END IF;
  END IF;

  -- Substance use
  SELECT id INTO base_q FROM questions 
    WHERE assessment_id = a_id AND prompt = 'I am concerned about my partner''s use (alcohol, drugs, gambling, porn, gaming).' LIMIT 1;
  IF base_q IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Which areas are of concern? (briefly)') THEN
      pos := pos + 1;
      INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position, metadata)
      VALUES (a_id, 'substance_use', 'text', 'Which areas are of concern? (briefly)', 3, false, pos,
        jsonb_build_object('tags', to_jsonb(ARRAY['sensitive']), 'show_if', jsonb_build_object('question_id', base_q, 'operator','>=','value',4)));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Would you consider professional help options?') THEN
      pos := pos + 1;
      INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position, metadata)
      VALUES (a_id, 'substance_use', 'multi', 'Would you consider professional help options?', 3, false, pos,
        jsonb_build_object('tags', to_jsonb(ARRAY['sensitive']), 'show_if', jsonb_build_object('question_id', base_q, 'operator','>=','value',4)))
      RETURNING id INTO q_id;
      INSERT INTO question_options(question_id, label, value) VALUES
        (q_id, 'Yes', 5), (q_id, 'No', 1), (q_id, 'Maybe', 3);
    END IF;
  END IF;

  -- Digital life porn tension
  SELECT id INTO base_q FROM questions 
    WHERE assessment_id = a_id AND prompt = 'Pornography or online content causes tension between us.' LIMIT 1;
  IF base_q IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Is this discussed openly or is it hidden?') THEN
      pos := pos + 1;
      INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position, metadata)
      VALUES (a_id, 'digital_life', 'multi', 'Is this discussed openly or is it hidden?', 2, false, pos,
        jsonb_build_object('tags', to_jsonb(ARRAY['sensitive']), 'show_if', jsonb_build_object('question_id', base_q, 'operator','>=','value',3)))
      RETURNING id INTO q_id;
      INSERT INTO question_options(question_id, label, value) VALUES
        (q_id, 'Discussed openly', 2), (q_id, 'Hidden/secretive', 5), (q_id, 'Mixed', 3);
    END IF;
  END IF;

  -- Jealousy triggers
  SELECT id INTO base_q FROM questions 
    WHERE assessment_id = a_id AND prompt = 'Jealousy creates conflict between us.' LIMIT 1;
  IF base_q IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'What are the top triggers for jealousy? (optional)') THEN
      pos := pos + 1;
      INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position, metadata)
      VALUES (a_id, 'boundaries', 'text', 'What are the top triggers for jealousy? (optional)', 2, false, pos,
        jsonb_build_object('show_if', jsonb_build_object('question_id', base_q, 'operator','>=','value',4)));
    END IF;
  END IF;

END $$;

