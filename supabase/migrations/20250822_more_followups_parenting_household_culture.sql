DO $$
DECLARE
  a_id uuid;
  pos int;
  base_q uuid;
  q_id uuid;
BEGIN
  SELECT id INTO a_id FROM assessments WHERE is_active = true ORDER BY created_at DESC LIMIT 1;
  IF a_id IS NULL THEN RETURN; END IF;
  SELECT COALESCE(MAX(position), 0) INTO pos FROM questions WHERE assessment_id = a_id;

  -- Parenting: co-parenting impact follow-ups
  SELECT id INTO base_q FROM questions WHERE assessment_id = a_id AND prompt = 'Co-parenting with an ex impacts our relationship.' LIMIT 1;
  IF base_q IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'What co-parenting challenges affect you most? (optional)') THEN
      pos := pos + 1;
      INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position, metadata)
      VALUES (a_id, 'parenting', 'text', 'What co-parenting challenges affect you most? (optional)', 2, false, pos,
        jsonb_build_object('show_if', jsonb_build_object('question_id', base_q, 'operator','>=','value',3)));
    END IF;
  END IF;

  -- Household: fairness negative follow-up
  SELECT id INTO base_q FROM questions WHERE assessment_id = a_id AND prompt = 'Our division of chores feels fair to both of us.' LIMIT 1;
  IF base_q IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Which areas of household work feel most imbalanced?') THEN
      pos := pos + 1;
      INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position, metadata)
      VALUES (a_id, 'household', 'text', 'Which areas of household work feel most imbalanced?', 2, false, pos,
        jsonb_build_object('show_if', jsonb_build_object('question_id', base_q, 'operator','<=','value',2)));
    END IF;
  END IF;

  -- Culture: pressure follow-up
  SELECT id INTO base_q FROM questions WHERE assessment_id = a_id AND prompt = 'Family/cultural expectations create pressure on our relationship.' LIMIT 1;
  IF base_q IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'What cultural/family expectations are most challenging? (optional)') THEN
      pos := pos + 1;
      INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position, metadata)
      VALUES (a_id, 'culture_spirituality', 'text', 'What cultural/family expectations are most challenging? (optional)', 2, false, pos,
        jsonb_build_object('show_if', jsonb_build_object('question_id', base_q, 'operator','>=','value',3)));
    END IF;
  END IF;

END $$;

