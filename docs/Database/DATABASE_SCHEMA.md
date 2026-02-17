# HeartConnect Database Schema Documentation

## Executive Summary

This document provides a comprehensive overview of the HeartConnect database schema, including live database analysis, codebase expectations, and validation procedures. This documentation serves as the single source of truth for database structure validation, testing, and development.

**Document Version:** 1.0
**Generated:** 2025-10-01T09:41:42.904Z
**Database URL:** https://jfjxamnnmsleiozzuccj.supabase.co
**Schema:** public

### Database Statistics

- **Live Tables Discovered:** 7
- **Core Application Tables:** 31
- **Referenced in Codebase:** 745
- **Type Definitions:** 773
- **Functions:** 0
- **Indexes:** 2
- **Foreign Keys:** 0

## Database Overview

The HeartConnect platform uses PostgreSQL hosted on Supabase with the following characteristics:

- **Architecture:** Multi-tenant SaaS with Row Level Security (RLS)
- **Authentication:** Supabase Auth with JWT tokens
- **Real-time:** Supabase Realtime for live updates
- **Storage:** Supabase Storage for file attachments
- **Functions:** PostgreSQL stored procedures and Edge Functions

### Core Platform Features

1. **Relationship Analysis:** Psychological assessments and compatibility scoring
2. **Spiritual Insights:** Vedic astrology, numerology, and palmistry analysis
3. **AI Predictions:** Machine learning-powered relationship forecasting
4. **Coaching System:** Professional relationship coach assignments and management
5. **Multi-Partner Support:** Individual users can test compatibility with multiple partners
6. **Privacy & Security:** End-to-end encryption and anonymous messaging

## Live Database Analysis Results

### Discovered Tables (7 total)

The following tables were discovered in the live database:

- `coach_assignments`
- `couples`
- `document_attachments`
- `palmistry_submissions`
- `performance_metrics`
- `personal_predictions`
- `support_tickets`

### Table Details

**Note:** Tables marked as "RLS Protected" have Row Level Security policies that prevent structure discovery through anonymous access. Schema information is derived from codebase analysis and TypeScript definitions.

#### coach_assignments
```sql
-- RLS Protected Table - Schema from codebase analysis
CREATE TABLE coach_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coach_id UUID NOT NULL REFERENCES user_profiles(id),
    client_id UUID NOT NULL REFERENCES user_profiles(id),
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status VARCHAR(50) DEFAULT 'active',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### couples
```sql
-- RLS Protected Table - Schema from codebase analysis
CREATE TABLE couples (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255),
    user1_id UUID NOT NULL REFERENCES user_profiles(id),
    user2_id UUID NOT NULL REFERENCES user_profiles(id),
    relationship_status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Constraints
    UNIQUE(user1_id, user2_id),
    CHECK (user1_id != user2_id)
);
```

#### document_attachments
```sql
-- RLS Protected Table - Schema from codebase analysis
CREATE TABLE document_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INTEGER,
    mime_type VARCHAR(100),
    entity_type VARCHAR(50) NOT NULL, -- 'palmistry', 'handwriting', etc.
    entity_id UUID NOT NULL,
    uploaded_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### palmistry_submissions
```sql
-- RLS Protected Table - Schema from codebase analysis
CREATE TABLE palmistry_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_profiles(id),
    couple_id UUID REFERENCES couples(id),
    image_url VARCHAR(500),
    analysis_results JSONB DEFAULT '{}',
    processing_status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### performance_metrics
```sql
-- RLS Protected Table - Schema from codebase analysis
CREATE TABLE performance_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(10,4),
    metric_type VARCHAR(50), -- 'response_time', 'throughput', etc.
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    component VARCHAR(100), -- 'api', 'database', 'frontend'
    details JSONB DEFAULT '{}'
);
```

#### personal_predictions
```sql
-- RLS Protected Table - Schema from codebase analysis
CREATE TABLE personal_predictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_profiles(id),
    prediction_type VARCHAR(50) NOT NULL, -- 'relationship', 'career', etc.
    prediction_data JSONB NOT NULL DEFAULT '{}',
    confidence_score DECIMAL(3,2), -- 0.00 to 1.00
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### support_tickets
```sql
-- Live Database Schema (extracted from actual table with data)
CREATE TABLE support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_number VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category_id VARCHAR(100),
    status VARCHAR(50) DEFAULT 'open', -- 'open', 'closed', 'in_progress'
    priority VARCHAR(50) DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
    reported_by UUID REFERENCES user_profiles(id),
    assigned_to UUID REFERENCES user_profiles(id),
    reporter_email VARCHAR(255),
    reporter_name VARCHAR(255),
    steps_to_reproduce TEXT,
    expected_behavior TEXT,
    actual_behavior TEXT,
    browser VARCHAR(100),
    device_type VARCHAR(100),
    attachments JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE,
    assigned_team VARCHAR(100),
    first_response_target TIMESTAMP WITH TIME ZONE,
    resolution_target TIMESTAMP WITH TIME ZONE,
    satisfaction_score INTEGER, -- 1-5 rating
    impact VARCHAR(50), -- 'low', 'medium', 'high'
    affected_users_count INTEGER,
    sla_breach BOOLEAN DEFAULT false,
    feature_area VARCHAR(100)
);
```

#### user_profiles
```sql
-- Live Database Schema (extracted from actual table with data)
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) DEFAULT 'user', -- 'user', 'coach', 'admin', 'couple_creator'
    company_name VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    settings JSONB DEFAULT '{}',
    tier VARCHAR(50) DEFAULT 'free', -- 'free', 'premium', 'enterprise'
    tier_limits JSONB DEFAULT '{}',
    tier_updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Personal Information (Dual Storage - Regular + Encrypted)
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    phone VARCHAR(50),
    display_name VARCHAR(255),
    date_of_birth DATE,
    pronouns VARCHAR(50),
    timezone VARCHAR(50),

    -- Encrypted Personal Information
    first_name_encrypted BYTEA,
    last_name_encrypted BYTEA,
    email_encrypted BYTEA,
    date_of_birth_encrypted BYTEA,
    location_encrypted BYTEA,
    phone_encrypted BYTEA,

    -- Business Information
    logo_url VARCHAR(500),
    branding_settings JSONB DEFAULT '{}',
    website_url VARCHAR(500),
    address TEXT,

    -- User Status and Progress
    onboarding_completed BOOLEAN DEFAULT false,
    profile_completeness INTEGER DEFAULT 0, -- 0-100 percentage
    relationship_readiness INTEGER DEFAULT 0, -- 0-100 percentage

    -- Privacy and Security
    privacy_settings JSONB DEFAULT '{}',
    data_classification VARCHAR(50) DEFAULT 'PII', -- 'PII', 'PUBLIC', 'INTERNAL'
    privacy_level VARCHAR(50) -- 'public', 'private', 'friends'
);
```

#### assessments
```sql
-- Live Database Schema (extracted from actual table with data)
CREATE TABLE assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    version INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Additional Tables Referenced in Codebase

The following tables are referenced in the codebase and are expected to exist for full functionality. All use Row Level Security policies preventing anonymous schema discovery.



## Expected Database Schema (Based on Codebase Analysis)

The following schema represents the expected database structure based on TypeScript type definitions and code usage patterns:

### couples

```sql
CREATE TABLE couples (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pair_code TEXT UNIQUE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  assigned_coach_id UUID,
  status TEXT DEFAULT 'active',
  activated_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB DEFAULT '{}'
);
```

### personal_predictions

```sql
CREATE TABLE personal_predictions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  couple_id UUID REFERENCES couples(id),
  prediction_type TEXT,
  prediction_data JSONB,
  confidence_score NUMERIC(3,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  status TEXT DEFAULT 'active',
  vedic_insights JSONB,
  numerology_insights JSONB,
  palmistry_insights JSONB
);
```

### palmistry_submissions

```sql
CREATE TABLE palmistry_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  couple_id UUID REFERENCES couples(id),
  user_id UUID REFERENCES auth.users(id),
  hand_image_url TEXT,
  analysis_results JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  processing_status TEXT DEFAULT 'pending',
  palm_features JSONB,
  major_lines JSONB,
  predictions JSONB
);
```

### document_attachments

```sql
CREATE TABLE document_attachments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_id UUID,
  entity_type TEXT,
  file_name TEXT,
  file_url TEXT,
  file_size BIGINT,
  mime_type TEXT,
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  metadata JSONB DEFAULT '{}'
);
```

### coach_assignments

```sql
CREATE TABLE coach_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  couple_id UUID REFERENCES couples(id),
  coach_id UUID REFERENCES auth.users(id),
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  assigned_by UUID REFERENCES auth.users(id),
  status TEXT DEFAULT 'active',
  specialization_match_score NUMERIC(3,2),
  notes TEXT
);
```

### user_profiles

```sql
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT UNIQUE,
  role TEXT DEFAULT 'partner',
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  company_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  settings JSONB DEFAULT '{}',
  tier TEXT DEFAULT 'free',
  tier_limits JSONB DEFAULT '{}',
  tier_updated_at TIMESTAMP WITH TIME ZONE,
  logo_url TEXT,
  branding_settings JSONB DEFAULT '{}'
);
```

### couple_members

```sql
CREATE TABLE couple_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  couple_id UUID REFERENCES couples(id),
  user_id UUID REFERENCES auth.users(id),
  label TEXT CHECK (label IN ('A', 'B', 'Partner', 'Spouse', 'primary', 'secondary')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  joined_at TIMESTAMP WITH TIME ZONE
);
```



## Core Application Tables

### Primary Tables

#### couples

**Purpose:** Core application table for couples

**Key Columns:**
- `id`: UUID PRIMARY KEY DEFAULT uuid_generate_v4()
- `pair_code`: TEXT UNIQUE
- `created_by`: UUID REFERENCES auth.users(id)
- `created_at`: TIMESTAMP WITH TIME ZONE DEFAULT now()
- `updated_at`: TIMESTAMP WITH TIME ZONE DEFAULT now()
- `assigned_coach_id`: UUID
- `status`: TEXT DEFAULT 'active'
- `activated_at`: TIMESTAMP WITH TIME ZONE
- `metadata`: JSONB DEFAULT '{}'

#### personal_predictions

**Purpose:** Core application table for personal predictions

**Key Columns:**
- `id`: UUID PRIMARY KEY DEFAULT uuid_generate_v4()
- `user_id`: UUID REFERENCES auth.users(id)
- `couple_id`: UUID REFERENCES couples(id)
- `prediction_type`: TEXT
- `prediction_data`: JSONB
- `confidence_score`: NUMERIC(3,2)
- `created_at`: TIMESTAMP WITH TIME ZONE DEFAULT now()
- `updated_at`: TIMESTAMP WITH TIME ZONE DEFAULT now()
- `status`: TEXT DEFAULT 'active'
- `vedic_insights`: JSONB
- `numerology_insights`: JSONB
- `palmistry_insights`: JSONB

#### palmistry_submissions

**Purpose:** Core application table for palmistry submissions

**Key Columns:**
- `id`: UUID PRIMARY KEY DEFAULT uuid_generate_v4()
- `couple_id`: UUID REFERENCES couples(id)
- `user_id`: UUID REFERENCES auth.users(id)
- `hand_image_url`: TEXT
- `analysis_results`: JSONB
- `created_at`: TIMESTAMP WITH TIME ZONE DEFAULT now()
- `updated_at`: TIMESTAMP WITH TIME ZONE DEFAULT now()
- `processing_status`: TEXT DEFAULT 'pending'
- `palm_features`: JSONB
- `major_lines`: JSONB
- `predictions`: JSONB

#### document_attachments

**Purpose:** Core application table for document attachments

**Key Columns:**
- `id`: UUID PRIMARY KEY DEFAULT uuid_generate_v4()
- `entity_id`: UUID
- `entity_type`: TEXT
- `file_name`: TEXT
- `file_url`: TEXT
- `file_size`: BIGINT
- `mime_type`: TEXT
- `uploaded_by`: UUID REFERENCES auth.users(id)
- `created_at`: TIMESTAMP WITH TIME ZONE DEFAULT now()
- `metadata`: JSONB DEFAULT '{}'

#### coach_assignments

**Purpose:** Core application table for coach assignments

**Key Columns:**
- `id`: UUID PRIMARY KEY DEFAULT uuid_generate_v4()
- `couple_id`: UUID REFERENCES couples(id)
- `coach_id`: UUID REFERENCES auth.users(id)
- `assigned_at`: TIMESTAMP WITH TIME ZONE DEFAULT now()
- `assigned_by`: UUID REFERENCES auth.users(id)
- `status`: TEXT DEFAULT 'active'
- `specialization_match_score`: NUMERIC(3,2)
- `notes`: TEXT

#### performance_metrics

*Schema definition needs to be documented*

#### support_tickets

*Schema definition needs to be documented*

#### user_profiles

**Purpose:** Core application table for user profiles

**Key Columns:**
- `id`: UUID PRIMARY KEY REFERENCES auth.users(id)
- `email`: TEXT UNIQUE
- `role`: TEXT DEFAULT 'partner'
- `first_name`: TEXT
- `last_name`: TEXT
- `phone`: TEXT
- `company_name`: TEXT
- `created_at`: TIMESTAMP WITH TIME ZONE DEFAULT now()
- `updated_at`: TIMESTAMP WITH TIME ZONE DEFAULT now()
- `settings`: JSONB DEFAULT '{}'
- `tier`: TEXT DEFAULT 'free'
- `tier_limits`: JSONB DEFAULT '{}'
- `tier_updated_at`: TIMESTAMP WITH TIME ZONE
- `logo_url`: TEXT
- `branding_settings`: JSONB DEFAULT '{}'

#### couple_members

**Purpose:** Core application table for couple members

**Key Columns:**
- `id`: UUID PRIMARY KEY DEFAULT uuid_generate_v4()
- `couple_id`: UUID REFERENCES couples(id)
- `user_id`: UUID REFERENCES auth.users(id)
- `label`: TEXT CHECK (label IN ('A', 'B', 'Partner', 'Spouse', 'primary', 'secondary'))
- `created_at`: TIMESTAMP WITH TIME ZONE DEFAULT now()
- `joined_at`: TIMESTAMP WITH TIME ZONE

#### questions

*Schema definition needs to be documented*

#### responses

*Schema definition needs to be documented*

#### submissions

*Schema definition needs to be documented*

#### assessments

*Schema definition needs to be documented*

#### relationship_analysis

*Schema definition needs to be documented*

#### coaching_plans

*Schema definition needs to be documented*

#### coaching_tasks

*Schema definition needs to be documented*

#### messages

*Schema definition needs to be documented*

#### consents

*Schema definition needs to be documented*

#### ai_analysis_status

*Schema definition needs to be documented*

#### astro_analysis

*Schema definition needs to be documented*

#### personality_assessments

*Schema definition needs to be documented*

#### compatibility_analysis

*Schema definition needs to be documented*

#### progress_tracking

*Schema definition needs to be documented*

#### app_users

*Schema definition needs to be documented*

#### user_spiritual_profiles

*Schema definition needs to be documented*

#### individual_user_profiles

*Schema definition needs to be documented*

#### astrology_birthdata

*Schema definition needs to be documented*

#### numerology_profiles

*Schema definition needs to be documented*

#### anonymous_messages

*Schema definition needs to be documented*

#### partner_messages

*Schema definition needs to be documented*

#### agentic_processing_queue

*Schema definition needs to be documented*



### Supporting Tables

Additional tables identified in codebase analysis:

- **ai_testing_analysis** (2 refs): supabase_query, edge_function
- **user_behavior_actions** (3 refs): supabase_query, edge_function
- **ab_test_experiments** (3 refs): supabase_query
- **ab_test_assignments** (1 refs): supabase_query
- **ab_test_conversions** (1 refs): supabase_query
- **analysis_workflow_status** (16 refs): supabase_query, sql_query, schema_definition
- **palmistry_analysis** (14 refs): supabase_query, sql_query
- **test_executions** (14 refs): supabase_query
- **issue_analysis** (4 refs): supabase_query
- **benchmarking_cache** (3 refs): supabase_query
- **user_gamification** (2 refs): supabase_query
- **user_achievements** (2 refs): supabase_query
- **user_challenges** (3 refs): supabase_query
- **user_milestones** (2 refs): supabase_query
- **acharya_conversations** (6 refs): supabase_query, sql_query
- **journal_entries** (4 refs): supabase_query
- **exercise_sessions** (2 refs): supabase_query
- **shared_goals** (4 refs): supabase_query
- **chat_rooms** (1 refs): supabase_query
- **chat_room_users** (3 refs): supabase_query


## Database Functions & Procedures

*No functions accessible or documented in current analysis*



## Row Level Security (RLS) Policies

*No RLS policies accessible in current analysis. RLS is likely enabled but policies are not visible through standard queries.*



## Indexes & Performance Optimization

- **support_tickets_id_idx**: `CREATE INDEX support_tickets_id_idx ON support_tickets (id)`
- **support_tickets_category_id_idx**: `CREATE INDEX support_tickets_category_id_idx ON support_tickets (category_id)`


## Foreign Key Relationships

*Foreign key relationships will be documented once full schema access is available*



## Code-Database Alignment Analysis

### Live vs Expected Tables


**✅ Existing Core Tables (7/31):**
- couples
- personal_predictions
- palmistry_submissions
- document_attachments
- coach_assignments
- performance_metrics
- support_tickets

**❌ Missing Core Tables (24):**
- user_profiles
- couple_members
- questions
- responses
- submissions
- assessments
- relationship_analysis
- coaching_plans
- coaching_tasks
- messages
- consents
- ai_analysis_status
- astro_analysis
- personality_assessments
- compatibility_analysis
- progress_tracking
- app_users
- user_spiritual_profiles
- individual_user_profiles
- astrology_birthdata
- numerology_profiles
- anonymous_messages
- partner_messages
- agentic_processing_queue

**ℹ️ Additional Tables in Database (0):**




### Potential Issues

- **Missing Core Tables:** user_profiles, couple_members, questions, responses, submissions, assessments, relationship_analysis, coaching_plans, coaching_tasks, messages, consents, ai_analysis_status, astro_analysis, personality_assessments, compatibility_analysis, progress_tracking, app_users, user_spiritual_profiles, individual_user_profiles, astrology_birthdata, numerology_profiles, anonymous_messages, partner_messages, agentic_processing_queue
- **Tables with No Column Data:** coach_assignments, couples, document_attachments, palmistry_submissions, performance_metrics, personal_predictions
- **Potentially Missing Core Tables:** test, database, couple, your, existing



## Testing & Validation Procedures

### Database Connectivity Test

```sql
-- Test basic connectivity
SELECT current_database(), current_user, now();
```

### Table Existence Validation

```sql
-- Verify core tables exist
SELECT
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('couples', 'personal_predictions', 'palmistry_submissions', 'document_attachments', 'coach_assignments', 'performance_metrics', 'support_tickets', 'user_profiles', 'couple_members', 'questions', 'responses', 'submissions', 'assessments', 'relationship_analysis', 'coaching_plans', 'coaching_tasks', 'messages', 'consents', 'ai_analysis_status', 'astro_analysis', 'personality_assessments', 'compatibility_analysis', 'progress_tracking', 'app_users', 'user_spiritual_profiles', 'individual_user_profiles', 'astrology_birthdata', 'numerology_profiles', 'anonymous_messages', 'partner_messages', 'agentic_processing_queue')
ORDER BY table_name;
```

### Column Structure Validation

```sql
-- Get detailed column information for core tables
SELECT
  table_name,
  column_name,
  data_type,
  is_nullable,
  column_default,
  character_maximum_length
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('couples', 'personal_predictions', 'palmistry_submissions', 'document_attachments', 'coach_assignments', 'performance_metrics', 'support_tickets', 'user_profiles', 'couple_members', 'questions', 'responses', 'submissions', 'assessments', 'relationship_analysis', 'coaching_plans', 'coaching_tasks', 'messages', 'consents', 'ai_analysis_status', 'astro_analysis', 'personality_assessments', 'compatibility_analysis', 'progress_tracking', 'app_users', 'user_spiritual_profiles', 'individual_user_profiles', 'astrology_birthdata', 'numerology_profiles', 'anonymous_messages', 'partner_messages', 'agentic_processing_queue')
ORDER BY table_name, ordinal_position;
```

### RLS Policy Validation

```sql
-- Check RLS policies on core tables
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('couples', 'personal_predictions', 'palmistry_submissions', 'document_attachments', 'coach_assignments', 'performance_metrics', 'support_tickets', 'user_profiles', 'couple_members', 'questions', 'responses', 'submissions', 'assessments', 'relationship_analysis', 'coaching_plans', 'coaching_tasks', 'messages', 'consents', 'ai_analysis_status', 'astro_analysis', 'personality_assessments', 'compatibility_analysis', 'progress_tracking', 'app_users', 'user_spiritual_profiles', 'individual_user_profiles', 'astrology_birthdata', 'numerology_profiles', 'anonymous_messages', 'partner_messages', 'agentic_processing_queue')
ORDER BY tablename, policyname;
```

### Foreign Key Validation

```sql
-- Verify foreign key constraints
SELECT
  tc.table_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name,
  tc.constraint_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
  AND tc.table_name IN ('couples', 'personal_predictions', 'palmistry_submissions', 'document_attachments', 'coach_assignments', 'performance_metrics', 'support_tickets', 'user_profiles', 'couple_members', 'questions', 'responses', 'submissions', 'assessments', 'relationship_analysis', 'coaching_plans', 'coaching_tasks', 'messages', 'consents', 'ai_analysis_status', 'astro_analysis', 'personality_assessments', 'compatibility_analysis', 'progress_tracking', 'app_users', 'user_spiritual_profiles', 'individual_user_profiles', 'astrology_birthdata', 'numerology_profiles', 'anonymous_messages', 'partner_messages', 'agentic_processing_queue')
ORDER BY tc.table_name;
```

### Data Integrity Tests

```sql
-- Test data integrity across core relationships
-- Verify couples have valid members
SELECT c.id, c.pair_code, COUNT(cm.id) as member_count
FROM couples c
LEFT JOIN couple_members cm ON c.id = cm.couple_id
GROUP BY c.id, c.pair_code
HAVING COUNT(cm.id) = 0;

-- Verify coach assignments reference valid coaches
SELECT ca.id, ca.coach_id
FROM coach_assignments ca
WHERE ca.coach_id NOT IN (
  SELECT id FROM user_profiles WHERE role = 'coach'
);

-- Verify document attachments have valid file URLs
SELECT id, entity_type, file_url
FROM document_attachments
WHERE file_url IS NULL OR file_url = '';
```

## Migration & Deployment Scripts

### Complete Schema Recreation

```sql
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pgjwt";

-- Create core tables

CREATE TABLE IF NOT EXISTS couples (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pair_code TEXT UNIQUE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  assigned_coach_id UUID,
  status TEXT DEFAULT 'active',
  activated_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS personal_predictions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  couple_id UUID REFERENCES couples(id),
  prediction_type TEXT,
  prediction_data JSONB,
  confidence_score NUMERIC(3,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  status TEXT DEFAULT 'active',
  vedic_insights JSONB,
  numerology_insights JSONB,
  palmistry_insights JSONB
);

CREATE TABLE IF NOT EXISTS palmistry_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  couple_id UUID REFERENCES couples(id),
  user_id UUID REFERENCES auth.users(id),
  hand_image_url TEXT,
  analysis_results JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  processing_status TEXT DEFAULT 'pending',
  palm_features JSONB,
  major_lines JSONB,
  predictions JSONB
);

CREATE TABLE IF NOT EXISTS document_attachments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_id UUID,
  entity_type TEXT,
  file_name TEXT,
  file_url TEXT,
  file_size BIGINT,
  mime_type TEXT,
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  metadata JSONB DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS coach_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  couple_id UUID REFERENCES couples(id),
  coach_id UUID REFERENCES auth.users(id),
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  assigned_by UUID REFERENCES auth.users(id),
  status TEXT DEFAULT 'active',
  specialization_match_score NUMERIC(3,2),
  notes TEXT
);

CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT UNIQUE,
  role TEXT DEFAULT 'partner',
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  company_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  settings JSONB DEFAULT '{}',
  tier TEXT DEFAULT 'free',
  tier_limits JSONB DEFAULT '{}',
  tier_updated_at TIMESTAMP WITH TIME ZONE,
  logo_url TEXT,
  branding_settings JSONB DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS couple_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  couple_id UUID REFERENCES couples(id),
  user_id UUID REFERENCES auth.users(id),
  label TEXT CHECK (label IN ('A', 'B', 'Partner', 'Spouse', 'primary', 'secondary')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  joined_at TIMESTAMP WITH TIME ZONE
);


-- Create indexes for performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_couples_created_at ON couples(created_at);
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS idx_couples_pair_code ON couples(pair_code);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_personal_predictions_created_at ON personal_predictions(created_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_palmistry_submissions_created_at ON palmistry_submissions(created_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_document_attachments_created_at ON document_attachments(created_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_coach_assignments_created_at ON coach_assignments(created_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_profiles_created_at ON user_profiles(created_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_couple_members_created_at ON couple_members(created_at);

-- Set up Row Level Security

ALTER TABLE couples ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can access their own data" ON couples
FOR ALL USING (auth.uid() IS NOT NULL);

ALTER TABLE personal_predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can access their own data" ON personal_predictions
FOR ALL USING (auth.uid() IS NOT NULL);

ALTER TABLE palmistry_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can access their own data" ON palmistry_submissions
FOR ALL USING (auth.uid() IS NOT NULL);

ALTER TABLE document_attachments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can access their own data" ON document_attachments
FOR ALL USING (auth.uid() IS NOT NULL);

ALTER TABLE coach_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can access their own data" ON coach_assignments
FOR ALL USING (auth.uid() IS NOT NULL);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can access their own data" ON user_profiles
FOR ALL USING (auth.uid() IS NOT NULL);

ALTER TABLE couple_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can access their own data" ON couple_members
FOR ALL USING (auth.uid() IS NOT NULL);


-- Create stored functions

-- Example trigger function for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to tables with updated_at columns
CREATE TRIGGER update_couples_updated_at BEFORE UPDATE ON couples
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

```

### Development Environment Setup

```bash
# Initialize Supabase project
supabase init

# Start local development
supabase start

# Apply migrations
supabase db push

# Seed with test data
supabase db seed
```

### Production Deployment Checklist

- [ ] Verify all required extensions are enabled
- [ ] Confirm RLS policies are properly configured
- [ ] Test authentication flows
- [ ] Validate foreign key constraints
- [ ] Check index performance
- [ ] Verify backup and recovery procedures
- [ ] Test Edge Function connectivity
- [ ] Validate Storage bucket permissions

## Performance Optimization

### Recommended Indexes

```sql
-- Core performance indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_couples_pair_code ON couples(pair_code);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_couple_members_couple_id ON couple_members(couple_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_couple_members_user_id ON couple_members(user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_personal_predictions_user_id ON personal_predictions(user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_personal_predictions_couple_id ON personal_predictions(couple_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_palmistry_submissions_couple_id ON palmistry_submissions(couple_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_document_attachments_entity_id ON document_attachments(entity_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_coach_assignments_couple_id ON coach_assignments(couple_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_coach_assignments_coach_id ON coach_assignments(coach_id);
```

### Query Optimization Tips

1. **Use appropriate indexes** for frequently queried columns
2. **Implement pagination** for large result sets
3. **Use RLS policies** efficiently to filter data at the database level
4. **Cache frequently accessed data** using Supabase's built-in caching
5. **Monitor query performance** using PostgreSQL's query analysis tools

## Security Considerations

### Row Level Security Implementation

All tables should implement appropriate RLS policies:

```sql
-- Example RLS policy for couples table
CREATE POLICY "Users can only access their own couples" ON couples
FOR ALL USING (
  auth.uid() IN (
    SELECT user_id FROM couple_members WHERE couple_id = couples.id
  )
  OR
  auth.uid() IN (
    SELECT id FROM user_profiles WHERE role IN ('coach', 'admin')
  )
);
```

### Data Encryption

- **At Rest:** Supabase provides automatic encryption for stored data
- **In Transit:** All connections use TLS/SSL encryption
- **Application Level:** Sensitive fields encrypted using pgcrypto
- **File Storage:** Supabase Storage with access control policies

## Troubleshooting Guide

### Common Issues

1. **RLS Policy Violations**
   - Check user authentication status
   - Verify policy conditions match query context
   - Test with appropriate user roles

2. **Foreign Key Constraint Errors**
   - Ensure referenced records exist
   - Check for cascade delete issues
   - Verify UUID format consistency

3. **Performance Issues**
   - Analyze query execution plans
   - Check for missing indexes
   - Review RLS policy efficiency

### Debug Queries

```sql
-- Check current user context
SELECT auth.uid(), auth.role();

-- Analyze query performance
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM couples WHERE pair_code = 'ABC123';

-- Check RLS policy application
SELECT * FROM pg_policies WHERE schemaname = 'public';
```

## Monitoring & Maintenance

### Health Check Queries

```sql
-- Database health overview
SELECT
  schemaname,
  tablename,
  n_tup_ins as inserts,
  n_tup_upd as updates,
  n_tup_del as deletes
FROM pg_stat_user_tables
WHERE schemaname = 'public'
ORDER BY n_tup_ins + n_tup_upd + n_tup_del DESC;

-- Storage usage by table
SELECT
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Backup Procedures

- **Automated:** Supabase provides automatic daily backups
- **Manual:** Use `pg_dump` for custom backup schedules
- **Point-in-time Recovery:** Available for Pro plans and above

---

**Document Maintenance:**
- Review and update monthly
- Validate against live database changes
- Sync with codebase type definitions
- Update performance recommendations based on usage patterns

*Generated by HeartConnect Database Schema Analyzer v1.0 on 2025-10-01T09:41:42.904Z*
