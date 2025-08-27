-- ============================================
-- MANUAL TESTING & SUPPORT TICKET SYSTEM (FIXED)
-- ============================================
-- This migration creates tables for:
-- 1. Manual test case management
-- 2. Test execution tracking
-- 3. Support ticket system
-- 4. Issue tracking and analysis
-- ============================================

-- PART 1: Manual Test Cases
-- ============================================

-- Test categories (Feature areas)
CREATE TABLE IF NOT EXISTS public.test_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  color VARCHAR(7) DEFAULT '#3B82F6', -- Hex color for UI
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Manual test cases
CREATE TABLE IF NOT EXISTS public.manual_test_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(500) NOT NULL,
  description TEXT NOT NULL,
  category_id UUID REFERENCES public.test_categories(id) ON DELETE SET NULL,
  
  -- Test details
  prerequisites TEXT,
  test_steps JSONB NOT NULL, -- Array of step objects
  expected_result TEXT NOT NULL,
  test_data JSONB, -- Any test data needed
  
  -- Classification
  priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  complexity VARCHAR(20) DEFAULT 'medium' CHECK (complexity IN ('simple', 'medium', 'complex')),
  test_type VARCHAR(50) DEFAULT 'functional' CHECK (test_type IN (
    'functional', 'ui', 'integration', 'performance', 'security', 'usability', 'compatibility'
  )),
  
  -- Environment requirements
  browser_requirements JSONB DEFAULT '["chrome", "firefox", "safari"]'::jsonb,
  device_requirements JSONB DEFAULT '["desktop", "tablet", "mobile"]'::jsonb,
  
  -- Metadata
  estimated_duration INTEGER DEFAULT 5, -- minutes
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Test executions (Individual runs of test cases)
CREATE TABLE IF NOT EXISTS public.test_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_case_id UUID NOT NULL REFERENCES public.manual_test_cases(id) ON DELETE CASCADE,
  executed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- Execution details
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'passed', 'failed', 'skipped', 'blocked')),
  
  -- Environment info (auto-detected)
  browser_name VARCHAR(100),
  browser_version VARCHAR(50),
  os_name VARCHAR(100),
  os_version VARCHAR(50),
  device_type VARCHAR(50),
  screen_resolution VARCHAR(20),
  
  -- Results
  actual_result TEXT,
  failure_reason TEXT,
  steps_completed INTEGER DEFAULT 0,
  total_steps INTEGER DEFAULT 0,
  
  -- Evidence
  screenshots JSONB DEFAULT '[]'::jsonb, -- Array of image URLs
  screen_recordings JSONB DEFAULT '[]'::jsonb, -- Array of video URLs
  logs TEXT,
  
  -- Timing
  execution_duration INTEGER, -- minutes
  
  -- Additional notes
  notes TEXT,
  severity VARCHAR(20) CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PART 2: Support Ticket System
-- ============================================

-- Support categories
CREATE TABLE IF NOT EXISTS public.support_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  color VARCHAR(7) DEFAULT '#10B981',
  sla_hours INTEGER DEFAULT 24, -- Service Level Agreement
  auto_assign_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Support tickets/issues
CREATE TABLE IF NOT EXISTS public.support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number VARCHAR(50) UNIQUE NOT NULL, -- Auto-generated HC-2025-0001 format
  
  -- Basic info
  title VARCHAR(500) NOT NULL,
  description TEXT NOT NULL,
  category_id UUID REFERENCES public.support_categories(id) ON DELETE SET NULL,
  
  -- User info
  reported_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- Status tracking
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'pending_user', 'resolved', 'closed', 'cancelled')),
  priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical', 'urgent')),
  severity VARCHAR(20) DEFAULT 'minor' CHECK (severity IN ('minor', 'major', 'critical', 'blocker')),
  
  -- Environment info (when issue occurred)
  browser_info JSONB DEFAULT '{}'::jsonb,
  device_info JSONB DEFAULT '{}'::jsonb,
  user_agent TEXT,
  page_url TEXT,
  
  -- Attachments
  attachments JSONB DEFAULT '[]'::jsonb, -- Array of file URLs
  
  -- SLA tracking
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  first_response_at TIMESTAMP WITH TIME ZONE,
  resolved_at TIMESTAMP WITH TIME ZONE,
  closed_at TIMESTAMP WITH TIME ZONE,
  sla_breach BOOLEAN DEFAULT false,
  
  -- Tags and metadata
  tags JSONB DEFAULT '[]'::jsonb,
  custom_fields JSONB DEFAULT '{}'::jsonb,
  
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ticket comments/conversation
CREATE TABLE IF NOT EXISTS public.ticket_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- Comment details
  content TEXT NOT NULL,
  comment_type VARCHAR(20) DEFAULT 'comment' CHECK (comment_type IN ('comment', 'status_change', 'assignment', 'resolution', 'escalation')),
  is_internal BOOLEAN DEFAULT false, -- Internal notes vs public comments
  
  -- Attachments
  attachments JSONB DEFAULT '[]'::jsonb,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PART 3: AI Analysis & Issue Tracking
-- ============================================

-- Issue analysis (Claude-Flow integration)
CREATE TABLE IF NOT EXISTS public.issue_analysis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Reference (can be test execution or support ticket)
  reference_type VARCHAR(20) NOT NULL CHECK (reference_type IN ('test_execution', 'support_ticket')),
  reference_id UUID NOT NULL,
  
  -- AI Analysis results
  root_cause_analysis JSONB DEFAULT '{}'::jsonb,
  suggested_solutions JSONB DEFAULT '[]'::jsonb,
  confidence_score DECIMAL(3,2) DEFAULT 0.0,
  analysis_model VARCHAR(100),
  
  -- Pattern detection
  similar_issues JSONB DEFAULT '[]'::jsonb,
  issue_patterns JSONB DEFAULT '{}'::jsonb,
  frequency_data JSONB DEFAULT '{}'::jsonb,
  
  -- Performance impact
  performance_impact JSONB DEFAULT '{}'::jsonb,
  user_impact_score INTEGER DEFAULT 1 CHECK (user_impact_score >= 1 AND user_impact_score <= 10),
  
  -- Status
  analysis_status VARCHAR(20) DEFAULT 'pending' CHECK (analysis_status IN ('pending', 'analyzing', 'completed', 'failed')),
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PART 4: Indexes for Performance
-- ============================================

-- Test cases indexes
CREATE INDEX IF NOT EXISTS idx_manual_test_cases_category ON public.manual_test_cases(category_id);
CREATE INDEX IF NOT EXISTS idx_manual_test_cases_active ON public.manual_test_cases(is_active);
CREATE INDEX IF NOT EXISTS idx_manual_test_cases_priority ON public.manual_test_cases(priority);
CREATE INDEX IF NOT EXISTS idx_manual_test_cases_created ON public.manual_test_cases(created_at DESC);

-- Test executions indexes
CREATE INDEX IF NOT EXISTS idx_test_executions_test_case ON public.test_executions(test_case_id);
CREATE INDEX IF NOT EXISTS idx_test_executions_status ON public.test_executions(status);
CREATE INDEX IF NOT EXISTS idx_test_executions_executed_by ON public.test_executions(executed_by);
CREATE INDEX IF NOT EXISTS idx_test_executions_created ON public.test_executions(created_at DESC);

-- Support tickets indexes
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON public.support_tickets(status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_priority ON public.support_tickets(priority);
CREATE INDEX IF NOT EXISTS idx_support_tickets_category ON public.support_tickets(category_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_assigned ON public.support_tickets(assigned_to);
CREATE INDEX IF NOT EXISTS idx_support_tickets_reporter ON public.support_tickets(reported_by);
CREATE INDEX IF NOT EXISTS idx_support_tickets_created ON public.support_tickets(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_tickets_number ON public.support_tickets(ticket_number);

-- Comments indexes
CREATE INDEX IF NOT EXISTS idx_ticket_comments_ticket ON public.ticket_comments(ticket_id);
CREATE INDEX IF NOT EXISTS idx_ticket_comments_created ON public.ticket_comments(created_at DESC);

-- Analysis indexes
CREATE INDEX IF NOT EXISTS idx_issue_analysis_reference ON public.issue_analysis(reference_type, reference_id);
CREATE INDEX IF NOT EXISTS idx_issue_analysis_status ON public.issue_analysis(analysis_status);
CREATE INDEX IF NOT EXISTS idx_issue_analysis_created ON public.issue_analysis(created_at DESC);

-- PART 5: RLS Policies (Simplified - No user_roles dependency)
-- ============================================

-- Enable RLS
ALTER TABLE public.test_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manual_test_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issue_analysis ENABLE ROW LEVEL SECURITY;

-- Test categories - Read access for all authenticated users
CREATE POLICY "test_categories_select" ON public.test_categories
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Test categories - Admin/tester can modify (simplified - check user email)
CREATE POLICY "test_categories_manage" ON public.test_categories
  FOR ALL USING (
    auth.uid() IS NOT NULL AND (
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@admin.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@tester.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%admin%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%tester%'
    )
  );

-- Manual test cases - Read for authenticated users
CREATE POLICY "manual_test_cases_select" ON public.manual_test_cases
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Manual test cases - Manage for testers/admins
CREATE POLICY "manual_test_cases_manage" ON public.manual_test_cases
  FOR ALL USING (
    auth.uid() IS NOT NULL AND (
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@admin.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@tester.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%admin%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%tester%'
    )
  );

-- Test executions - Users can view all, create their own
CREATE POLICY "test_executions_select" ON public.test_executions
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "test_executions_insert" ON public.test_executions
  FOR INSERT WITH CHECK (auth.uid() = executed_by);

CREATE POLICY "test_executions_update" ON public.test_executions
  FOR UPDATE USING (auth.uid() = executed_by);

-- Support categories - Read for all
CREATE POLICY "support_categories_select" ON public.support_categories
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Support categories - Admin/support can manage
CREATE POLICY "support_categories_manage" ON public.support_categories
  FOR ALL USING (
    auth.uid() IS NOT NULL AND (
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@admin.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@support.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%admin%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%support%'
    )
  );

-- Support tickets - Users can see their own, staff can see all
CREATE POLICY "support_tickets_select" ON public.support_tickets
  FOR SELECT USING (
    auth.uid() IS NOT NULL AND (
      reported_by = auth.uid() OR 
      assigned_to = auth.uid() OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@admin.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@support.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%admin%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%support%'
    )
  );

-- Support tickets - Users can create, staff can manage
CREATE POLICY "support_tickets_insert" ON public.support_tickets
  FOR INSERT WITH CHECK (auth.uid() = reported_by);

CREATE POLICY "support_tickets_update" ON public.support_tickets
  FOR UPDATE USING (
    auth.uid() IS NOT NULL AND (
      reported_by = auth.uid() OR 
      assigned_to = auth.uid() OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@admin.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@support.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%admin%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%support%'
    )
  );

-- Ticket comments - Same as tickets
CREATE POLICY "ticket_comments_select" ON public.ticket_comments
  FOR SELECT USING (
    auth.uid() IS NOT NULL AND (
      author_id = auth.uid() OR
      ticket_id IN (
        SELECT id FROM public.support_tickets 
        WHERE reported_by = auth.uid() OR assigned_to = auth.uid()
      ) OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@admin.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@support.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%admin%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%support%'
    )
  );

CREATE POLICY "ticket_comments_insert" ON public.ticket_comments
  FOR INSERT WITH CHECK (auth.uid() = author_id);

-- Issue analysis - Staff can manage
CREATE POLICY "issue_analysis_select" ON public.issue_analysis
  FOR SELECT USING (
    auth.uid() IS NOT NULL AND (
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@admin.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@support.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@tester.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%admin%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%support%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%tester%'
    )
  );

CREATE POLICY "issue_analysis_manage" ON public.issue_analysis
  FOR ALL USING (
    auth.uid() IS NOT NULL AND (
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@admin.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%@support.%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%admin%' OR
      (SELECT email FROM auth.users WHERE id = auth.uid()) LIKE '%support%'
    )
  );

-- PART 6: Functions and Triggers
-- ============================================

-- Function to generate ticket numbers
CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS TRIGGER AS $$
DECLARE
  year_part TEXT := TO_CHAR(NOW(), 'YYYY');
  sequence_num INTEGER;
  ticket_num TEXT;
BEGIN
  -- Get next sequence number for current year
  SELECT COALESCE(MAX(CAST(SPLIT_PART(ticket_number, '-', 3) AS INTEGER)), 0) + 1
  INTO sequence_num
  FROM public.support_tickets
  WHERE ticket_number LIKE 'HC-' || year_part || '-%';
  
  -- Generate ticket number: HC-YYYY-NNNN
  ticket_num := 'HC-' || year_part || '-' || LPAD(sequence_num::TEXT, 4, '0');
  
  NEW.ticket_number := ticket_num;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate ticket numbers
DROP TRIGGER IF EXISTS support_tickets_generate_number ON public.support_tickets;
CREATE TRIGGER support_tickets_generate_number
  BEFORE INSERT ON public.support_tickets
  FOR EACH ROW EXECUTE FUNCTION generate_ticket_number();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add update triggers to all tables
DROP TRIGGER IF EXISTS update_test_categories_updated_at ON public.test_categories;
CREATE TRIGGER update_test_categories_updated_at
  BEFORE UPDATE ON public.test_categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_manual_test_cases_updated_at ON public.manual_test_cases;
CREATE TRIGGER update_manual_test_cases_updated_at
  BEFORE UPDATE ON public.manual_test_cases
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_test_executions_updated_at ON public.test_executions;
CREATE TRIGGER update_test_executions_updated_at
  BEFORE UPDATE ON public.test_executions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_support_categories_updated_at ON public.support_categories;
CREATE TRIGGER update_support_categories_updated_at
  BEFORE UPDATE ON public.support_categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_support_tickets_updated_at ON public.support_tickets;
CREATE TRIGGER update_support_tickets_updated_at
  BEFORE UPDATE ON public.support_tickets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_ticket_comments_updated_at ON public.ticket_comments;
CREATE TRIGGER update_ticket_comments_updated_at
  BEFORE UPDATE ON public.ticket_comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_issue_analysis_updated_at ON public.issue_analysis;
CREATE TRIGGER update_issue_analysis_updated_at
  BEFORE UPDATE ON public.issue_analysis
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- PART 7: Sample Data
-- ============================================

-- Insert sample test categories
INSERT INTO public.test_categories (name, description, color) VALUES
  ('Authentication', 'User login, registration, and auth flows', '#F59E0B'),
  ('Dashboard', 'Main dashboard functionality', '#3B82F6'),
  ('Assessment', 'Relationship assessment features', '#10B981'),
  ('Coaching', 'Coach-related features', '#8B5CF6'),
  ('Communication', 'Messaging and communication tools', '#EF4444'),
  ('Profile Management', 'User profile and settings', '#6366F1')
ON CONFLICT (name) DO NOTHING;

-- Insert sample support categories
INSERT INTO public.support_categories (name, description, color, sla_hours) VALUES
  ('Technical Issues', 'Bugs, errors, and technical problems', '#EF4444', 4),
  ('Feature Requests', 'New feature suggestions', '#3B82F6', 48),
  ('Account Issues', 'Login, billing, and account problems', '#F59E0B', 8),
  ('General Support', 'Questions and general help', '#10B981', 24),
  ('Privacy & Security', 'Privacy concerns and security issues', '#8B5CF6', 2),
  ('Content Issues', 'Issues with content or assessments', '#6366F1', 12)
ON CONFLICT (name) DO NOTHING;

-- Insert a few sample test cases
INSERT INTO public.manual_test_cases (title, description, category_id, test_steps, expected_result, priority) 
SELECT 
  'User Login Functionality',
  'Test the basic login flow for registered users',
  (SELECT id FROM public.test_categories WHERE name = 'Authentication' LIMIT 1),
  '[
    {"step": 1, "action": "Navigate to login page", "data": "/login"},
    {"step": 2, "action": "Enter valid email", "data": "test@example.com"},
    {"step": 3, "action": "Enter valid password", "data": "********"},
    {"step": 4, "action": "Click login button", "data": null},
    {"step": 5, "action": "Verify redirect to dashboard", "data": "/dashboard"}
  ]'::jsonb,
  'User should be successfully logged in and redirected to dashboard',
  'high'
WHERE NOT EXISTS (
  SELECT 1 FROM public.manual_test_cases WHERE title = 'User Login Functionality'
);

-- ============================================
-- MIGRATION COMPLETE
-- ============================================

-- Show completion message
DO $$
BEGIN
  RAISE NOTICE '✅ Manual Testing & Support System migration completed successfully!';
  RAISE NOTICE '📊 Created tables: test_categories, manual_test_cases, test_executions, support_categories, support_tickets, ticket_comments, issue_analysis';
  RAISE NOTICE '🔐 RLS policies enabled with email-based role checking';
  RAISE NOTICE '🎫 Auto ticket numbering enabled (HC-YYYY-NNNN format)';
  RAISE NOTICE '📈 Performance indexes created';
  RAISE NOTICE '🚀 System ready for testing and support operations!';
END $$;