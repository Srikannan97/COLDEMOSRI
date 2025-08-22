-- Expand active assessment with additional domains and items
-- Safe to run multiple times: checks for existing prompts before insert
DO $$
DECLARE
  a_id uuid;
  pos int;
BEGIN
  SELECT id INTO a_id FROM assessments WHERE is_active = true ORDER BY created_at DESC LIMIT 1;
  IF a_id IS NULL THEN
    RAISE NOTICE 'No active assessment found — skipping expansion';
    RETURN;
  END IF;

  SELECT COALESCE(MAX(position), 0) INTO pos FROM questions WHERE assessment_id = a_id;

  -- helper to insert a question if not exists (by prompt)
  -- returns question id
  -- qtype in ('likert','multi','text')
  -- weight smallint, required boolean
  -- domain text
  --
  -- Note: Using EXECUTE with parameters
  --
  PERFORM 1;

  -- Sexual Intimacy & Consent (3)
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'I feel comfortable saying no to sex without consequences.') THEN
    pos := pos + 1;
    INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position)
    VALUES (a_id, 'sexual_intimacy', 'likert', 'I feel comfortable saying no to sex without consequences.', 5, true, pos);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Our sexual frequency and desire feel aligned.') THEN
    pos := pos + 1;
    INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position)
    VALUES (a_id, 'sexual_intimacy', 'likert', 'Our sexual frequency and desire feel aligned.', 4, true, pos);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'How often do sexual concerns cause tension?') THEN
    pos := pos + 1;
    INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position)
    VALUES (a_id, 'sexual_intimacy', 'multi', 'How often do sexual concerns cause tension?', 3, true, pos)
    RETURNING id INTO STRICT a_id; -- reuse a_id var temporarily to hold question id
    INSERT INTO question_options(question_id, label, value) VALUES
      (a_id, 'Never', 1),
      (a_id, 'Rarely', 2),
      (a_id, 'Sometimes', 3),
      (a_id, 'Often', 4),
      (a_id, 'Very often', 5);
    -- restore a_id to assessment id
    SELECT id INTO a_id FROM assessments WHERE is_active = true ORDER BY created_at DESC LIMIT 1;
  END IF;

  -- Affection & Admiration (3)
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'We regularly express appreciation and affection.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'affection', 'likert', 'We regularly express appreciation and affection.', 3, true, pos);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'I can easily recall recent things I admire about my partner.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'affection', 'likert', 'I can easily recall recent things I admire about my partner.', 3, true, pos);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Share one thing you appreciate about your partner this week.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'affection', 'text', 'Share one thing you appreciate about your partner this week.', 2, false, pos);
  END IF;

  -- Power & Equity (3)
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'We make important decisions together and fairly.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'power_equity', 'likert', 'We make important decisions together and fairly.', 4, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'I feel I have equal influence in our relationship.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'power_equity', 'likert', 'I feel I have equal influence in our relationship.', 4, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'I carry more than my fair share of the mental load.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'power_equity', 'likert', 'I carry more than my fair share of the mental load.', 3, true, pos);
  END IF;

  -- Boundaries & Jealousy (3)
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'We are aligned on boundaries with friends and ex-partners.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'boundaries', 'likert', 'We are aligned on boundaries with friends and ex-partners.', 3, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Jealousy creates conflict between us.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'boundaries', 'likert', 'Jealousy creates conflict between us.', 3, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'If your partner checked your phone without asking, how would you feel?') THEN
    pos := pos + 1;
    INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position)
    VALUES (a_id, 'boundaries', 'multi', 'If your partner checked your phone without asking, how would you feel?', 2, true, pos)
    RETURNING id INTO STRICT a_id;
    INSERT INTO question_options(question_id, label, value) VALUES
      (a_id, 'Totally fine', 1), (a_id, 'Mildly uneasy', 2), (a_id, 'Bothered', 3), (a_id, 'Angry', 4), (a_id, 'Deal-breaker', 5);
    SELECT id INTO a_id FROM assessments WHERE is_active = true ORDER BY created_at DESC LIMIT 1;
  END IF;

  -- Digital Life & Privacy (3)
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Our phone/social media habits negatively affect our relationship.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'digital_life', 'likert', 'Our phone/social media habits negatively affect our relationship.', 3, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'We have clear expectations around privacy (passwords, DMs, location).') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'digital_life', 'likert', 'We have clear expectations around privacy (passwords, DMs, location).', 3, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Pornography or online content causes tension between us.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'digital_life', 'likert', 'Pornography or online content causes tension between us.', 3, true, pos);
  END IF;

  -- Parenting & Co-Parenting (3)
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'We agree on boundaries and discipline for children (current or future).') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'parenting', 'likert', 'We agree on boundaries and discipline for children (current or future).', 3, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Co-parenting with an ex impacts our relationship.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'parenting', 'likert', 'Co-parenting with an ex impacts our relationship.', 2, false, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'We present a united front to children.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'parenting', 'likert', 'We present a united front to children.', 3, true, pos);
  END IF;

  -- Household Management & Roles (3)
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Our division of chores feels fair to both of us.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'household', 'likert', 'Our division of chores feels fair to both of us.', 3, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'We reliably follow through on agreed tasks without reminders.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'household', 'likert', 'We reliably follow through on agreed tasks without reminders.', 3, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'We have a clear weekly plan for tasks and logistics.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'household', 'likert', 'We have a clear weekly plan for tasks and logistics.', 2, false, pos);
  END IF;

  -- Culture & Spirituality (3)
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'We respect and integrate each other''s cultural/religious practices.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'culture_spirituality', 'likert', 'We respect and integrate each other''s cultural/religious practices.', 3, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Family/cultural expectations create pressure on our relationship.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'culture_spirituality', 'likert', 'Family/cultural expectations create pressure on our relationship.', 2, false, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Spiritual beliefs influence our major life decisions.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'culture_spirituality', 'likert', 'Spiritual beliefs influence our major life decisions.', 2, false, pos);
  END IF;

  -- Mental Health & Stress (3)
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'My mental health currently affects our relationship.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'mental_health', 'likert', 'My mental health currently affects our relationship.', 3, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'My partner responds supportively when I am stressed.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'mental_health', 'likert', 'My partner responds supportively when I am stressed.', 3, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'I am open to therapy or other support if needed.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'mental_health', 'likert', 'I am open to therapy or other support if needed.', 2, false, pos);
  END IF;

  -- Substance Use & Addictions (3)
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'Substance or behavioral habits have impacted trust, finances, or safety.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'substance_use', 'likert', 'Substance or behavioral habits have impacted trust, finances, or safety.', 4, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'I am concerned about my partner''s use (alcohol, drugs, gambling, porn, gaming).') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'substance_use', 'likert', 'I am concerned about my partner''s use (alcohol, drugs, gambling, porn, gaming).', 4, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'We are willing to seek help if use becomes problematic.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'substance_use', 'likert', 'We are willing to seek help if use becomes problematic.', 3, true, pos);
  END IF;

  -- Safety & Escalation (3)
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'During conflict, I feel physically or emotionally unsafe.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'safety', 'likert', 'During conflict, I feel physically or emotionally unsafe.', 5, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'There has been pushing, blocking, destroying property, or threats.') THEN
    pos := pos + 1;
    INSERT INTO questions(assessment_id, domain, qtype, prompt, weight, required, position)
    VALUES (a_id, 'safety', 'multi', 'There has been pushing, blocking, destroying property, or threats.', 5, true, pos)
    RETURNING id INTO STRICT a_id;
    INSERT INTO question_options(question_id, label, value) VALUES
      (a_id, 'Never', 1), (a_id, 'Over a year ago', 2), (a_id, 'In the past year', 3), (a_id, 'In the past month', 4), (a_id, 'In the past week', 5);
    SELECT id INTO a_id FROM assessments WHERE is_active = true ORDER BY created_at DESC LIMIT 1;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'I have a personal safety plan and support resources.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'safety', 'likert', 'I have a personal safety plan and support resources.', 5, false, pos);
  END IF;

  -- Commitment & Future Vision (3)
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'We are aligned on marriage/kids/timing and long-term plans.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'commitment', 'likert', 'We are aligned on marriage/kids/timing and long-term plans.', 3, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'I worry my partner might leave the relationship.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'commitment', 'likert', 'I worry my partner might leave the relationship.', 3, true, pos);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM questions WHERE assessment_id = a_id AND prompt = 'List your top 3 shared goals for the next 12 months.') THEN
    pos := pos + 1;
    INSERT INTO questions VALUES (a_id, 'commitment', 'text', 'List your top 3 shared goals for the next 12 months.', 2, false, pos);
  END IF;

END $$;

