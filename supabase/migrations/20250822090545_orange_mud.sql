/*
# Create Core Therapy Portal Tables

This migration creates the essential tables for the therapy portal
with proper structure and non-recursive RLS policies.

## Changes Made:
1. Create coaching_plans table
2. Create coaching_tasks table
3. Create partner_messages table
4. Create relationship_analysis table
5. Add proper RLS policies for all tables
*/

-- Create coaching_plans table
CREATE TABLE IF NOT EXISTS coaching_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  plan_type text DEFAULT 'automated' CHECK (plan_type IN ('automated', 'custom')),
  title text NOT NULL,
  description text,
  priority_domains text[] DEFAULT '{}',
  duration_weeks integer DEFAULT 8,
  progress_percentage integer DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
  is_active boolean DEFAULT true,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS and create policies for coaching_plans
ALTER TABLE coaching_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "coaching_plans_couple_access" ON coaching_plans
  FOR SELECT 
  USING (
    couple_id IN (
      SELECT couple_id FROM couple_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "coaching_plans_coach_access" ON coaching_plans
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() 
      AND role IN ('coach', 'admin')
    )
  );

-- Create coaching_tasks table
CREATE TABLE IF NOT EXISTS coaching_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coaching_plan_id uuid NOT NULL REFERENCES coaching_plans(id) ON DELETE CASCADE,
  couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  assigned_to uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  task_type text DEFAULT 'exercise' CHECK (task_type IN ('exercise', 'reflection', 'communication', 'activity', 'reading')),
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status text DEFAULT 'assigned' CHECK (status IN ('assigned', 'in_progress', 'completed', 'skipped')),
  progress_percentage integer DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
  due_date date,
  estimated_duration integer,
  coach_notes text,
  partner_notes text,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS and create policies for coaching_tasks
ALTER TABLE coaching_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "coaching_tasks_assigned_access" ON coaching_tasks
  FOR ALL 
  USING (assigned_to = auth.uid())
  WITH CHECK (assigned_to = auth.uid());

CREATE POLICY "coaching_tasks_coach_access" ON coaching_tasks
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() 
      AND role IN ('coach', 'admin')
    )
  );

-- Create partner_messages table
CREATE TABLE IF NOT EXISTS partner_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id uuid NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  from_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  to_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  message_type text DEFAULT 'coaching_feedback' CHECK (message_type IN ('coaching_feedback', 'task_update', 'check_in', 'encouragement', 'concern')),
  task_id uuid REFERENCES coaching_tasks(id) ON DELETE SET NULL,
  read_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS and create policies for partner_messages
ALTER TABLE partner_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "partner_messages_participant_access" ON partner_messages
  FOR ALL 
  USING (from_user_id = auth.uid() OR to_user_id = auth.uid())
  WITH CHECK (from_user_id = auth.uid());

-- Create relationship_analysis table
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

-- Enable RLS and create policies for relationship_analysis
ALTER TABLE relationship_analysis ENABLE ROW LEVEL SECURITY;

CREATE POLICY "relationship_analysis_couple_access" ON relationship_analysis
  FOR SELECT 
  USING (
    couple_id IN (
      SELECT couple_id FROM couple_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "relationship_analysis_coach_access" ON relationship_analysis
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() 
      AND role IN ('coach', 'admin')
    )
  );

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_coaching_plans_couple ON coaching_plans(couple_id);
CREATE INDEX IF NOT EXISTS idx_coaching_tasks_assigned ON coaching_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_coaching_tasks_couple ON coaching_tasks(couple_id);
CREATE INDEX IF NOT EXISTS idx_partner_messages_couple ON partner_messages(couple_id);
CREATE INDEX IF NOT EXISTS idx_partner_messages_participants ON partner_messages(from_user_id, to_user_id);
CREATE INDEX IF NOT EXISTS idx_relationship_analysis_couple ON relationship_analysis(couple_id);