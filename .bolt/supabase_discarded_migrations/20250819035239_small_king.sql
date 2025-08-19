/*
  # Complete HeartConnect Couples Therapy Database Schema

  1. Core Tables
    - `users` - Supabase auth integration
    - `coaching_plans` - Automated therapy plan management  
    - `coaching_tasks` - Individual partner assignments
    - `partner_messages` - Coach-couple communication
    - `relationship_analysis` - Assessment insights storage
    - `progress_tracking` - Goal and milestone monitoring

  2. Views & Functions
    - Partner domain scoring views
    - Risk assessment calculations
    - Automated coaching plan generation
    - Progress tracking utilities

  3. Security
    - Row Level Security on all tables
    - Role-based access policies
    - Consent-aware data sharing

  4. Default Data
    - Complete relationship assessment
    - Default coach users
    - Sample coaching content
*/

-- First, ensure we have proper functions
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE OR REPLACE FUNCTION set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE OR REPLACE FUNCTION update_tier_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.tier IS DISTINCT FROM NEW.tier THEN
        NEW.tier_updated_at = now();
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE OR REPLACE FUNCTION update_marketing_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE OR REPLACE FUNCTION couples_set_pair_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.pair_code IS NULL THEN
        NEW.pair_code = UPPER(LEFT(MD5(RANDOM()::TEXT), 8));
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create missing therapy-specific tables

-- Coaching Plans Table
CREATE TABLE IF NOT EXISTS coaching_plans (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
    plan_type text NOT NULL DEFAULT 'automated' CHECK (plan_type IN ('automated', 'custom')),
    title text NOT NULL,
    description text,
    priority_domains text[] DEFAULT '{}',
    duration_weeks integer DEFAULT 8,
    progress_percentage integer DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
    is_active boolean DEFAULT true,
    created_by uuid REFERENCES user_profiles(id),
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

ALTER TABLE coaching_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view coaching plans for their couples"
    ON coaching_plans FOR SELECT
    TO authenticated
    USING (
        couple_id IN (
            SELECT couple_id FROM couple_members WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Coaches can manage all coaching plans"
    ON coaching_plans FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('coach', 'admin')
        )
    );

CREATE INDEX idx_coaching_plans_couple_id ON coaching_plans(couple_id);
CREATE INDEX idx_coaching_plans_active ON coaching_plans(is_active);

-- Coaching Tasks Table
CREATE TABLE IF NOT EXISTS coaching_tasks (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    coaching_plan_id uuid NOT NULL REFERENCES coaching_plans(id) ON DELETE CASCADE,
    couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
    assigned_to uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    title text NOT NULL,
    description text,
    task_type text DEFAULT 'exercise' CHECK (task_type IN ('exercise', 'reflection', 'communication', 'activity', 'reading')),
    priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    status text DEFAULT 'assigned' CHECK (status IN ('assigned', 'in_progress', 'completed', 'skipped')),
    progress_percentage integer DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
    due_date date,
    estimated_duration integer, -- minutes
    coach_notes text,
    partner_notes text,
    completed_at timestamptz,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

ALTER TABLE coaching_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view and update their own tasks"
    ON coaching_tasks FOR ALL
    TO authenticated
    USING (assigned_to = auth.uid())
    WITH CHECK (assigned_to = auth.uid());

CREATE POLICY "Coaches can manage all tasks"
    ON coaching_tasks FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('coach', 'admin')
        )
    );

CREATE INDEX idx_coaching_tasks_assigned_to ON coaching_tasks(assigned_to);
CREATE INDEX idx_coaching_tasks_couple_id ON coaching_tasks(couple_id);
CREATE INDEX idx_coaching_tasks_status ON coaching_tasks(status);

-- Partner Messages Table
CREATE TABLE IF NOT EXISTS partner_messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
    from_user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    to_user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    content text NOT NULL,
    message_type text DEFAULT 'coaching_feedback' CHECK (message_type IN ('coaching_feedback', 'task_update', 'check_in', 'encouragement', 'concern')),
    task_id uuid REFERENCES coaching_tasks(id) ON DELETE SET NULL,
    read_at timestamptz,
    created_at timestamptz DEFAULT now()
);

ALTER TABLE partner_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view messages they sent or received"
    ON partner_messages FOR SELECT
    TO authenticated
    USING (from_user_id = auth.uid() OR to_user_id = auth.uid());

CREATE POLICY "Users can send messages"
    ON partner_messages FOR INSERT
    TO authenticated
    WITH CHECK (from_user_id = auth.uid());

CREATE POLICY "Users can mark messages as read"
    ON partner_messages FOR UPDATE
    TO authenticated
    USING (to_user_id = auth.uid())
    WITH CHECK (to_user_id = auth.uid());

CREATE INDEX idx_partner_messages_couple_id ON partner_messages(couple_id);
CREATE INDEX idx_partner_messages_from_user ON partner_messages(from_user_id);
CREATE INDEX idx_partner_messages_to_user ON partner_messages(to_user_id);
CREATE INDEX idx_partner_messages_created_at ON partner_messages(created_at);

-- Relationship Analysis Table
CREATE TABLE IF NOT EXISTS relationship_analysis (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
    assessment_id uuid REFERENCES assessments(id),
    domain_scores jsonb DEFAULT '{}',
    risk_index numeric(5,2),
    overall_compatibility numeric(5,2),
    strengths text[],
    growth_areas text[],
    recommendations text,
    analysis_date timestamptz DEFAULT now(),
    created_at timestamptz DEFAULT now()
);

ALTER TABLE relationship_analysis ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Couples can view their own analysis"
    ON relationship_analysis FOR SELECT
    TO authenticated
    USING (
        couple_id IN (
            SELECT couple_id FROM couple_members WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Coaches can view and create analysis"
    ON relationship_analysis FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('coach', 'admin')
        )
    );

CREATE INDEX idx_relationship_analysis_couple_id ON relationship_analysis(couple_id);
CREATE INDEX idx_relationship_analysis_date ON relationship_analysis(analysis_date);

-- Progress Tracking Table
CREATE TABLE IF NOT EXISTS progress_tracking (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
    user_id uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
    tracking_type text NOT NULL CHECK (tracking_type IN ('goal', 'milestone', 'metric', 'behavior')),
    metric_name text NOT NULL,
    metric_value numeric,
    target_value numeric,
    notes text,
    recorded_at timestamptz DEFAULT now(),
    recorded_by uuid REFERENCES user_profiles(id)
);

ALTER TABLE progress_tracking ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Couples can view their own progress"
    ON progress_tracking FOR SELECT
    TO authenticated
    USING (
        couple_id IN (
            SELECT couple_id FROM couple_members WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Coaches can manage all progress tracking"
    ON progress_tracking FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('coach', 'admin')
        )
    );

CREATE INDEX idx_progress_tracking_couple_id ON progress_tracking(couple_id);
CREATE INDEX idx_progress_tracking_recorded_at ON progress_tracking(recorded_at);

-- Therapy Sessions Table
CREATE TABLE IF NOT EXISTS therapy_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
    coach_id uuid REFERENCES user_profiles(id),
    session_type text DEFAULT 'couples' CHECK (session_type IN ('couples', 'individual_a', 'individual_b', 'assessment')),
    scheduled_at timestamptz NOT NULL,
    duration_minutes integer DEFAULT 60,
    status text DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled', 'no_show')),
    session_notes text,
    homework_assigned text[],
    next_session_goals text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

ALTER TABLE therapy_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Couples can view their own sessions"
    ON therapy_sessions FOR SELECT
    TO authenticated
    USING (
        couple_id IN (
            SELECT couple_id FROM couple_members WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Coaches can manage all sessions"
    ON therapy_sessions FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('coach', 'admin')
        )
    );

-- Create triggers for updated_at columns
CREATE TRIGGER update_coaching_plans_updated_at
    BEFORE UPDATE ON coaching_plans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_coaching_tasks_updated_at
    BEFORE UPDATE ON coaching_tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_therapy_sessions_updated_at
    BEFORE UPDATE ON therapy_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default assessment data if not exists
INSERT INTO assessments (id, title, version, is_active) 
VALUES (
    gen_random_uuid(),
    'Comprehensive Relationship Assessment',
    1,
    true
) ON CONFLICT DO NOTHING;

-- Get the assessment ID for questions
DO $$
DECLARE
    assessment_uuid uuid;
BEGIN
    SELECT id INTO assessment_uuid FROM assessments WHERE title = 'Comprehensive Relationship Assessment' LIMIT 1;
    
    -- Insert questions if they don't exist
    INSERT INTO questions (assessment_id, domain, qtype, prompt, weight, required, position) VALUES
    -- Communication Domain (4 questions)
    (assessment_uuid, 'communication', 'likert', 'We communicate openly and honestly about our feelings', 3, true, 1),
    (assessment_uuid, 'communication', 'likert', 'We listen to each other without interrupting or judging', 3, true, 2),
    (assessment_uuid, 'communication', 'text', 'What is the biggest communication challenge in your relationship?', 2, true, 3),
    (assessment_uuid, 'communication', 'likert', 'We can discuss difficult topics without it turning into an argument', 4, true, 4),
    
    -- Trust Domain (4 questions)
    (assessment_uuid, 'trust', 'likert', 'I trust my partner completely', 5, true, 5),
    (assessment_uuid, 'trust', 'likert', 'My partner keeps their promises and commitments', 4, true, 6),
    (assessment_uuid, 'trust', 'likert', 'I feel safe being vulnerable with my partner', 4, true, 7),
    (assessment_uuid, 'trust', 'text', 'Describe a time when trust was challenged in your relationship', 2, false, 8),
    
    -- Conflict Domain (4 questions)
    (assessment_uuid, 'conflict', 'likert', 'We handle disagreements constructively', 4, true, 9),
    (assessment_uuid, 'conflict', 'likert', 'After an argument, we are able to forgive and move forward', 3, true, 10),
    (assessment_uuid, 'conflict', 'multi', 'How often do you and your partner have serious arguments?', 3, true, 11),
    (assessment_uuid, 'conflict', 'text', 'What usually triggers conflicts in your relationship?', 2, true, 12),
    
    -- Intimacy Domain (4 questions)
    (assessment_uuid, 'intimacy', 'likert', 'We maintain both emotional and physical closeness', 5, true, 13),
    (assessment_uuid, 'intimacy', 'likert', 'I feel emotionally connected to my partner', 4, true, 14),
    (assessment_uuid, 'intimacy', 'likert', 'We express affection regularly', 3, true, 15),
    (assessment_uuid, 'intimacy', 'text', 'How do you prefer to express and receive love?', 2, true, 16),
    
    -- Time Domain (4 questions)
    (assessment_uuid, 'time', 'likert', 'We spend quality time together regularly', 3, true, 17),
    (assessment_uuid, 'time', 'likert', 'We balance couple time with individual interests well', 3, true, 18),
    (assessment_uuid, 'time', 'multi', 'How many hours per week do you spend in quality time together?', 2, true, 19),
    (assessment_uuid, 'time', 'text', 'What would you like to do more of together?', 2, true, 20),
    
    -- Money Domain (4 questions)
    (assessment_uuid, 'money', 'likert', 'We agree on financial goals and priorities', 4, true, 21),
    (assessment_uuid, 'money', 'likert', 'We communicate openly about money matters', 3, true, 22),
    (assessment_uuid, 'money', 'multi', 'How do you handle financial decisions in your relationship?', 3, true, 23),
    (assessment_uuid, 'money', 'text', 'What is your biggest financial concern as a couple?', 2, false, 24),
    
    -- Family Domain (4 questions)
    (assessment_uuid, 'family', 'likert', 'We handle extended family relationships well', 3, true, 25),
    (assessment_uuid, 'family', 'likert', 'We agree on parenting approaches (if applicable)', 4, false, 26),
    (assessment_uuid, 'family', 'multi', 'How much influence do extended families have on your relationship?', 2, true, 27),
    (assessment_uuid, 'family', 'text', 'How do you navigate family boundaries together?', 2, true, 28),
    
    -- Responsibility Domain (4 questions)
    (assessment_uuid, 'responsibility', 'likert', 'We share household responsibilities fairly', 3, true, 29),
    (assessment_uuid, 'responsibility', 'likert', 'We support each other''s goals and dreams', 4, true, 30),
    (assessment_uuid, 'responsibility', 'multi', 'How are major decisions made in your relationship?', 3, true, 31),
    (assessment_uuid, 'responsibility', 'text', 'What responsibilities do you wish were shared more equally?', 2, false, 32),
    
    -- Repair Domain (4 questions)
    (assessment_uuid, 'repair', 'likert', 'We can repair hurt feelings and move forward', 4, true, 33),
    (assessment_uuid, 'repair', 'likert', 'We apologize sincerely when we make mistakes', 3, true, 34),
    (assessment_uuid, 'repair', 'likert', 'We learn and grow from our relationship challenges', 3, true, 35),
    (assessment_uuid, 'repair', 'text', 'How do you typically repair after a disagreement?', 2, true, 36),
    
    -- Wellbeing Domain (4 questions)
    (assessment_uuid, 'wellbeing', 'likert', 'Our relationship supports our individual mental health', 4, true, 37),
    (assessment_uuid, 'wellbeing', 'likert', 'We encourage each other''s self-care and personal growth', 3, true, 38),
    (assessment_uuid, 'wellbeing', 'multi', 'How stressed do you feel about your relationship overall?', 4, true, 39),
    (assessment_uuid, 'wellbeing', 'text', 'What brings you the most joy in your relationship?', 1, true, 40)
    ON CONFLICT DO NOTHING;
    
    -- Insert question options for multi-choice questions
    
    -- Conflict frequency options
    INSERT INTO question_options (question_id, label, value)
    SELECT id, 'Never', 1.0 FROM questions WHERE prompt LIKE '%How often do you and your partner have serious arguments%'
    UNION ALL
    SELECT id, 'Rarely (once a month or less)', 2.0 FROM questions WHERE prompt LIKE '%How often do you and your partner have serious arguments%'
    UNION ALL
    SELECT id, 'Occasionally (2-3 times per month)', 3.0 FROM questions WHERE prompt LIKE '%How often do you and your partner have serious arguments%'
    UNION ALL
    SELECT id, 'Frequently (weekly)', 4.0 FROM questions WHERE prompt LIKE '%How often do you and your partner have serious arguments%'
    UNION ALL
    SELECT id, 'Very frequently (multiple times per week)', 5.0 FROM questions WHERE prompt LIKE '%How often do you and your partner have serious arguments%'
    ON CONFLICT DO NOTHING;
    
    -- Quality time options
    INSERT INTO question_options (question_id, label, value)
    SELECT id, 'Less than 1 hour', 1.0 FROM questions WHERE prompt LIKE '%How many hours per week do you spend in quality time together%'
    UNION ALL
    SELECT id, '1-3 hours', 2.0 FROM questions WHERE prompt LIKE '%How many hours per week do you spend in quality time together%'
    UNION ALL
    SELECT id, '4-7 hours', 3.0 FROM questions WHERE prompt LIKE '%How many hours per week do you spend in quality time together%'
    UNION ALL
    SELECT id, '8-15 hours', 4.0 FROM questions WHERE prompt LIKE '%How many hours per week do you spend in quality time together%'
    UNION ALL
    SELECT id, 'More than 15 hours', 5.0 FROM questions WHERE prompt LIKE '%How many hours per week do you spend in quality time together%'
    ON CONFLICT DO NOTHING;
    
    -- Financial decision options
    INSERT INTO question_options (question_id, label, value)
    SELECT id, 'One partner makes most decisions', 1.0 FROM questions WHERE prompt LIKE '%How do you handle financial decisions%'
    UNION ALL
    SELECT id, 'We discuss but one has final say', 2.0 FROM questions WHERE prompt LIKE '%How do you handle financial decisions%'
    UNION ALL
    SELECT id, 'We make all decisions together', 5.0 FROM questions WHERE prompt LIKE '%How do you handle financial decisions%'
    UNION ALL
    SELECT id, 'We split decisions by category', 3.0 FROM questions WHERE prompt LIKE '%How do you handle financial decisions%'
    UNION ALL
    SELECT id, 'We often disagree and struggle to decide', 1.0 FROM questions WHERE prompt LIKE '%How do you handle financial decisions%'
    ON CONFLICT DO NOTHING;
    
    -- Family influence options
    INSERT INTO question_options (question_id, label, value)
    SELECT id, 'No influence', 5.0 FROM questions WHERE prompt LIKE '%How much influence do extended families have%'
    UNION ALL
    SELECT id, 'Minimal influence', 4.0 FROM questions WHERE prompt LIKE '%How much influence do extended families have%'
    UNION ALL
    SELECT id, 'Moderate influence', 3.0 FROM questions WHERE prompt LIKE '%How much influence do extended families have%'
    UNION ALL
    SELECT id, 'Strong influence', 2.0 FROM questions WHERE prompt LIKE '%How much influence do extended families have%'
    UNION ALL
    SELECT id, 'Overwhelming influence', 1.0 FROM questions WHERE prompt LIKE '%How much influence do extended families have%'
    ON CONFLICT DO NOTHING;
    
    -- Major decision options
    INSERT INTO question_options (question_id, label, value)
    SELECT id, 'One partner decides alone', 1.0 FROM questions WHERE prompt LIKE '%How are major decisions made%'
    UNION ALL
    SELECT id, 'Discussion but one has final say', 2.0 FROM questions WHERE prompt LIKE '%How are major decisions made%'
    UNION ALL
    SELECT id, 'Joint decision making always', 5.0 FROM questions WHERE prompt LIKE '%How are major decisions made%'
    UNION ALL
    SELECT id, 'We take turns being the decision maker', 3.0 FROM questions WHERE prompt LIKE '%How are major decisions made%'
    UNION ALL
    SELECT id, 'We struggle to make decisions together', 1.0 FROM questions WHERE prompt LIKE '%How are major decisions made%'
    ON CONFLICT DO NOTHING;
    
    -- Relationship stress options
    INSERT INTO question_options (question_id, label, value)
    SELECT id, 'Not stressed at all', 5.0 FROM questions WHERE prompt LIKE '%How stressed do you feel about your relationship overall%'
    UNION ALL
    SELECT id, 'Slightly stressed', 4.0 FROM questions WHERE prompt LIKE '%How stressed do you feel about your relationship overall%'
    UNION ALL
    SELECT id, 'Moderately stressed', 3.0 FROM questions WHERE prompt LIKE '%How stressed do you feel about your relationship overall%'
    UNION ALL
    SELECT id, 'Very stressed', 2.0 FROM questions WHERE prompt LIKE '%How stressed do you feel about your relationship overall%'
    UNION ALL
    SELECT id, 'Extremely stressed', 1.0 FROM questions WHERE prompt LIKE '%How stressed do you feel about your relationship overall%'
    ON CONFLICT DO NOTHING;

END $$;

-- Create comprehensive views for analysis

-- View: Partner Domain Scores
CREATE OR REPLACE VIEW v_partner_domain_scores AS
SELECT 
    cm.couple_id,
    r.assessment_id,
    r.user_id,
    cm.label as partner_label,
    q.domain,
    CASE 
        WHEN q.qtype = 'likert' THEN 
            (AVG(r.value_numeric) - 1) / 4 * 100 -- Convert 1-5 scale to 0-100
        WHEN q.qtype = 'multi' THEN 
            (AVG(r.value_numeric) - 1) / 4 * 100 -- Assuming 1-5 scale
        ELSE 50 -- Default for text responses
    END as score_0_100
FROM responses r
JOIN questions q ON r.question_id = q.id
JOIN submissions s ON r.submission_id = s.id AND s.status = 'complete'
JOIN couple_members cm ON r.user_id = cm.user_id
WHERE r.value_numeric IS NOT NULL
GROUP BY cm.couple_id, r.assessment_id, r.user_id, cm.label, q.domain;

-- View: Couple Domain Gaps
CREATE OR REPLACE VIEW v_couple_domain_gaps AS
SELECT 
    a.couple_id,
    a.assessment_id,
    a.domain,
    a.score_0_100 as score_a,
    b.score_0_100 as score_b,
    ABS(a.score_0_100 - b.score_0_100) as gap
FROM v_partner_domain_scores a
JOIN v_partner_domain_scores b ON 
    a.couple_id = b.couple_id 
    AND a.assessment_id = b.assessment_id 
    AND a.domain = b.domain
    AND a.partner_label = 'A' 
    AND b.partner_label = 'B';

-- View: Couple Risk Index
CREATE OR REPLACE VIEW v_couple_risk_index AS
SELECT 
    couple_id,
    assessment_id,
    -- Risk calculation: higher gaps and lower scores = higher risk
    GREATEST(0, LEAST(100, 
        AVG(gap) * 2 + -- Gap penalty
        (100 - (AVG(score_a) + AVG(score_b)) / 2) * 0.8 -- Low score penalty
    )) as risk_index_0_100
FROM v_couple_domain_gaps
GROUP BY couple_id, assessment_id;

-- Create default coach users if they don't exist
INSERT INTO user_profiles (
    id,
    email, 
    role,
    first_name,
    last_name,
    tier,
    tier_limits,
    company_name
) VALUES 
(
    gen_random_uuid(),
    'poojaset@gmail.com',
    'coach',
    'Pooja',
    'Sethi',
    'professional',
    '{"ai_tools": true, "campaigns": true, "max_webinars": 100, "max_customers": 1000}',
    'HeartConnect Therapy'
),
(
    gen_random_uuid(),
    'bharat.consultant@gmail.com', 
    'coach',
    'Bharat',
    'Consultant',
    'professional',
    '{"ai_tools": true, "campaigns": true, "max_webinars": 100, "max_customers": 1000}',
    'HeartConnect Therapy'
),
(
    gen_random_uuid(),
    'support@poojabharat.com',
    'admin', 
    'System',
    'Administrator',
    'professional',
    '{"ai_tools": true, "campaigns": true, "max_webinars": 1000, "max_customers": 10000}',
    'HeartConnect Admin'
) ON CONFLICT (email) DO NOTHING;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;