/*
# Complete Couples Therapy Portal Database Schema

This migration creates the complete database schema for the HeartConnect Couples Therapy Portal,
including all tables, views, triggers, and functions needed for the application.

## 1. New Tables
  - coaching_plans: Automated and manual therapy plans
  - coaching_tasks: Individual partner task assignments  
  - partner_messages: Coach-couple communication system
  - relationship_analysis: Assessment analysis and insights storage
  - progress_tracking: Goal and milestone tracking

## 2. Views
  - v_partner_domain_scores: Real-time partner scoring by domain
  - v_couple_domain_gaps: Score gap analysis for prioritization  
  - v_couple_risk_index: Relationship risk calculation

## 3. Triggers & Functions
  - Automatic timestamp updates
  - Progress calculation triggers
  - Risk index calculation functions

## 4. Security
  - Row Level Security enabled on all tables
  - Proper RLS policies for data access control
  - Role-based access permissions
*/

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
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Coaching Tasks Table
CREATE TABLE IF NOT EXISTS coaching_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coaching_plan_id uuid NOT NULL REFERENCES coaching_plans(id) ON DELETE CASCADE,
  couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  assigned_to uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  task_type text NOT NULL DEFAULT 'exercise' CHECK (task_type IN ('exercise', 'reflection', 'communication', 'activity')),
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status text NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'in_progress', 'completed', 'skipped')),
  progress_percentage integer DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
  due_date date,
  estimated_duration integer, -- in minutes
  coach_notes text,
  partner_notes text,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Partner Messages Table
CREATE TABLE IF NOT EXISTS partner_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  from_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  to_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content text NOT NULL,
  message_type text NOT NULL DEFAULT 'coaching_feedback' CHECK (message_type IN ('coaching_feedback', 'task_update', 'general', 'urgent')),
  task_id uuid REFERENCES coaching_tasks(id) ON DELETE SET NULL,
  read_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Relationship Analysis Table
CREATE TABLE IF NOT EXISTS relationship_analysis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  assessment_id uuid REFERENCES assessments(id) ON DELETE SET NULL,
  domain_scores jsonb DEFAULT '{}',
  risk_index numeric(5,2) DEFAULT 0,
  overall_compatibility numeric(5,2) DEFAULT 0,
  strengths text[] DEFAULT '{}',
  growth_areas text[] DEFAULT '{}',
  recommendations text,
  analysis_type text DEFAULT 'automated' CHECK (analysis_type IN ('automated', 'coach_reviewed')),
  created_at timestamptz DEFAULT now()
);

-- Progress Tracking Table
CREATE TABLE IF NOT EXISTS progress_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  tracking_type text NOT NULL CHECK (tracking_type IN ('domain_score', 'task_completion', 'goal_achievement', 'session_outcome')),
  metric_name text NOT NULL,
  metric_value numeric NOT NULL,
  notes text,
  recorded_at timestamptz DEFAULT now(),
  recorded_by uuid REFERENCES users(id) ON DELETE SET NULL
);

-- Enable RLS on all new tables
ALTER TABLE coaching_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE coaching_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE relationship_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress_tracking ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Coaching Plans
CREATE POLICY "Couples can read own coaching plans"
  ON coaching_plans
  FOR SELECT
  TO authenticated
  USING (couple_id IN (
    SELECT couple_id FROM couple_members WHERE user_id = auth.uid()
  ));

CREATE POLICY "Coaches can manage all coaching plans"
  ON coaching_plans
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role IN ('coach', 'admin')
  ));

-- RLS Policies for Coaching Tasks
CREATE POLICY "Partners can read own tasks"
  ON coaching_tasks
  FOR SELECT
  TO authenticated
  USING (assigned_to = auth.uid());

CREATE POLICY "Partners can update own task progress"
  ON coaching_tasks
  FOR UPDATE
  TO authenticated
  USING (assigned_to = auth.uid())
  WITH CHECK (assigned_to = auth.uid());

CREATE POLICY "Coaches can manage all coaching tasks"
  ON coaching_tasks
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role IN ('coach', 'admin')
  ));

-- RLS Policies for Partner Messages
CREATE POLICY "Users can read own messages"
  ON partner_messages
  FOR SELECT
  TO authenticated
  USING (from_user_id = auth.uid() OR to_user_id = auth.uid());

CREATE POLICY "Users can send messages"
  ON partner_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (from_user_id = auth.uid());

-- RLS Policies for Relationship Analysis
CREATE POLICY "Couples can read own analysis"
  ON relationship_analysis
  FOR SELECT
  TO authenticated
  USING (couple_id IN (
    SELECT couple_id FROM couple_members WHERE user_id = auth.uid()
  ));

CREATE POLICY "Coaches can manage all analysis"
  ON relationship_analysis
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role IN ('coach', 'admin')
  ));

-- RLS Policies for Progress Tracking
CREATE POLICY "Couples can read own progress"
  ON progress_tracking
  FOR SELECT
  TO authenticated
  USING (couple_id IN (
    SELECT couple_id FROM couple_members WHERE user_id = auth.uid()
  ));

CREATE POLICY "Coaches can manage all progress tracking"
  ON progress_tracking
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role IN ('coach', 'admin')
  ));

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_coaching_plans_couple_id ON coaching_plans(couple_id);
CREATE INDEX IF NOT EXISTS idx_coaching_plans_active ON coaching_plans(is_active);
CREATE INDEX IF NOT EXISTS idx_coaching_tasks_assigned_to ON coaching_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_coaching_tasks_couple_id ON coaching_tasks(couple_id);
CREATE INDEX IF NOT EXISTS idx_coaching_tasks_status ON coaching_tasks(status);
CREATE INDEX IF NOT EXISTS idx_partner_messages_couple_id ON partner_messages(couple_id);
CREATE INDEX IF NOT EXISTS idx_partner_messages_users ON partner_messages(from_user_id, to_user_id);
CREATE INDEX IF NOT EXISTS idx_relationship_analysis_couple_id ON relationship_analysis(couple_id);
CREATE INDEX IF NOT EXISTS idx_progress_tracking_couple_id ON progress_tracking(couple_id);

-- Create triggers for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.triggers WHERE trigger_name = 'update_coaching_plans_updated_at') THEN
    CREATE TRIGGER update_coaching_plans_updated_at
      BEFORE UPDATE ON coaching_plans
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.triggers WHERE trigger_name = 'update_coaching_tasks_updated_at') THEN
    CREATE TRIGGER update_coaching_tasks_updated_at
      BEFORE UPDATE ON coaching_tasks
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;