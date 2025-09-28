# HeartConnect Database Documentation

## Overview

HeartConnect uses a PostgreSQL database hosted on Supabase with comprehensive Row Level Security (RLS) policies. The database supports both couple-based and individual user functionality, spiritual analysis workflows, real-time communication, and advanced matchmaking capabilities.

---

## Database Schema Overview

### Core User Management
- **users** (Supabase Auth) - User authentication and basic profile
- **individual_user_profiles** - Comprehensive individual user profiles
- **user_spiritual_profiles** - Spiritual analysis preferences and status
- **consents** - User consent preferences for data sharing

### Analysis & Workflow
- **ai_analysis_status** - Tracks spiritual analysis processing status
- **analysis_workflow_status** - Advanced workflow management for analyses
- **agentic_processing_queue** - Queue system for AI agent tasks
- **personal_predictions** - Generated predictions and insights

### Relationships & Matching
- **partner_compatibility_matches** - Compatibility analysis results
- **couple_profiles** - Couple-specific profiles and settings
- **couple_messages** - Encrypted messaging between partners

### Real-time & Communication
- **realtime_status_updates** - Live status updates for users
- **encrypted_messages** - Secure message storage

### Miscellaneous
- **spiritual_data_submissions** - Raw spiritual analysis data
- **user_feedback** - Application feedback and ratings

---

## Detailed Table Specifications

### 1. individual_user_profiles

**Purpose**: Comprehensive individual user profiles for matchmaking and personal development

```sql
CREATE TABLE individual_user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

    -- Basic Information
    first_name TEXT,
    last_name TEXT,
    date_of_birth DATE,
    time_of_birth TIME,
    place_of_birth TEXT,
    gender TEXT CHECK (gender IN ('male', 'female', 'non-binary', 'prefer-not-to-say')),
    sexual_orientation TEXT,

    -- Demographics
    location_city TEXT,
    location_state TEXT,
    location_country TEXT,
    ethnicity TEXT[],
    languages_spoken TEXT[],
    education_level TEXT,
    occupation TEXT,
    annual_income_range TEXT,

    -- Physical Characteristics
    height_cm INTEGER,
    body_type TEXT,
    eye_color TEXT,
    hair_color TEXT,

    -- Lifestyle & Interests
    lifestyle_type TEXT,
    interests TEXT[],
    hobbies TEXT[],
    values TEXT[],
    personality_traits TEXT[],

    -- Relationship Preferences
    relationship_goals TEXT[],
    looking_for_age_min INTEGER,
    looking_for_age_max INTEGER,
    looking_for_distance_km INTEGER,
    deal_breakers TEXT[],
    preferred_communication_style TEXT,

    -- Profile Completeness
    profile_completion_score INTEGER DEFAULT 0,
    bio TEXT,
    photos TEXT[],

    -- Analysis Status
    has_palmistry_analysis BOOLEAN DEFAULT FALSE,
    has_astrology_analysis BOOLEAN DEFAULT FALSE,
    has_numerology_analysis BOOLEAN DEFAULT FALSE,
    has_handwriting_analysis BOOLEAN DEFAULT FALSE,

    -- Metadata
    is_profile_active BOOLEAN DEFAULT TRUE,
    last_active TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Indexes**:
- `idx_individual_profiles_user_id` ON user_id
- `idx_individual_profiles_location` ON (location_city, location_state, location_country)
- `idx_individual_profiles_active` ON is_profile_active
- `idx_individual_profiles_age` ON date_of_birth
- `idx_individual_profiles_last_active` ON last_active

**RLS Policies**:
- Users can only view and modify their own profiles
- Public profiles visible based on privacy settings

### 2. user_spiritual_profiles

**Purpose**: User preferences and status for spiritual analysis modules

```sql
CREATE TABLE user_spiritual_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

    -- Module Preferences
    palmistry_enabled BOOLEAN DEFAULT FALSE,
    astrology_enabled BOOLEAN DEFAULT FALSE,
    numerology_enabled BOOLEAN DEFAULT FALSE,
    handwriting_analysis_enabled BOOLEAN DEFAULT FALSE,

    -- Completion Status
    has_palmistry BOOLEAN DEFAULT FALSE,
    has_astrology BOOLEAN DEFAULT FALSE,
    has_numerology BOOLEAN DEFAULT FALSE,
    has_handwriting_analysis BOOLEAN DEFAULT FALSE,

    -- Completeness Score
    completeness_score INTEGER DEFAULT 0,

    -- Privacy Settings
    share_spiritual_insights BOOLEAN DEFAULT FALSE,

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(user_id)
);
```

**Indexes**:
- `idx_spiritual_profiles_user_id` ON user_id (unique)
- `idx_spiritual_profiles_completeness` ON completeness_score

**RLS Policies**:
- Users can only access their own spiritual profiles

### 3. consents

**Purpose**: User consent preferences for data sharing and spiritual analysis

```sql
CREATE TABLE consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

    -- Data Sharing Consents
    share_profile_for_matching BOOLEAN DEFAULT FALSE,
    share_spiritual_insights BOOLEAN DEFAULT FALSE,
    share_compatibility_data BOOLEAN DEFAULT FALSE,
    share_usage_analytics BOOLEAN DEFAULT FALSE,

    -- Communication Consents
    receive_match_notifications BOOLEAN DEFAULT TRUE,
    receive_spiritual_insights BOOLEAN DEFAULT TRUE,
    receive_relationship_tips BOOLEAN DEFAULT TRUE,
    receive_marketing_emails BOOLEAN DEFAULT FALSE,

    -- Privacy Consents
    data_processing_consent BOOLEAN DEFAULT FALSE,
    terms_of_service_accepted BOOLEAN DEFAULT FALSE,
    privacy_policy_accepted BOOLEAN DEFAULT FALSE,

    -- Consent Timestamps
    profile_sharing_consented_at TIMESTAMPTZ,
    spiritual_sharing_consented_at TIMESTAMPTZ,
    data_processing_consented_at TIMESTAMPTZ,

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(user_id)
);
```

### 4. ai_analysis_status

**Purpose**: Tracks spiritual analysis processing status

```sql
CREATE TABLE ai_analysis_status (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    analysis_type TEXT NOT NULL CHECK (analysis_type IN ('astrology', 'palmistry', 'numerology', 'handwriting')),

    -- Status Tracking
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),

    -- Analysis Data
    input_data JSONB,
    result_data JSONB,
    error_message TEXT,

    -- Processing Details
    processing_started_at TIMESTAMPTZ,
    processing_completed_at TIMESTAMPTZ,
    retry_count INTEGER DEFAULT 0,

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(user_id, analysis_type)
);
```

**Indexes**:
- `idx_ai_analysis_user_type` ON (user_id, analysis_type) (unique)
- `idx_ai_analysis_status` ON status
- `idx_ai_analysis_type` ON analysis_type

### 5. analysis_workflow_status

**Purpose**: Advanced workflow management for analyses

```sql
CREATE TABLE analysis_workflow_status (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    workflow_type TEXT NOT NULL,

    -- Workflow Status
    current_stage TEXT NOT NULL,
    stage_progress INTEGER DEFAULT 0,
    total_stages INTEGER DEFAULT 1,
    overall_progress INTEGER DEFAULT 0,

    -- Workflow Data
    workflow_config JSONB,
    stage_results JSONB,
    workflow_context JSONB,

    -- Status Information
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'failed', 'cancelled')),
    error_details JSONB,

    -- Timing
    started_at TIMESTAMPTZ DEFAULT NOW(),
    last_activity_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    estimated_completion_at TIMESTAMPTZ,

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 6. personal_predictions

**Purpose**: Generated predictions and insights

```sql
CREATE TABLE personal_predictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

    -- Prediction Details
    prediction_type TEXT NOT NULL,
    prediction_title TEXT NOT NULL,
    prediction_content TEXT NOT NULL,
    confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1),

    -- Categorization
    category TEXT,
    tags TEXT[],

    -- Validity
    valid_from DATE,
    valid_until DATE,
    is_active BOOLEAN DEFAULT TRUE,

    -- Source Information
    source_analysis_type TEXT,
    source_data_hash TEXT,

    -- Metadata
    generated_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 7. partner_compatibility_matches

**Purpose**: Compatibility analysis results

```sql
CREATE TABLE partner_compatibility_matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user1_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    user2_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

    -- Compatibility Scores
    overall_compatibility_score DECIMAL(4,2) CHECK (overall_compatibility_score >= 0 AND overall_compatibility_score <= 100),
    emotional_compatibility DECIMAL(4,2),
    intellectual_compatibility DECIMAL(4,2),
    physical_compatibility DECIMAL(4,2),
    spiritual_compatibility DECIMAL(4,2),
    lifestyle_compatibility DECIMAL(4,2),

    -- Detailed Analysis
    compatibility_factors JSONB,
    strength_areas TEXT[],
    growth_areas TEXT[],
    compatibility_notes TEXT,

    -- Match Status
    match_status TEXT DEFAULT 'potential' CHECK (match_status IN ('potential', 'mutual_interest', 'matched', 'declined', 'expired')),
    mutual_match BOOLEAN DEFAULT FALSE,

    -- Interaction Tracking
    user1_interest BOOLEAN,
    user2_interest BOOLEAN,
    user1_viewed_at TIMESTAMPTZ,
    user2_viewed_at TIMESTAMPTZ,

    -- Metadata
    calculated_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(user1_id, user2_id),
    CHECK (user1_id != user2_id)
);
```

### 8. realtime_status_updates

**Purpose**: Live status updates for users

```sql
CREATE TABLE realtime_status_updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

    -- Status Information
    status_type TEXT NOT NULL,
    status_message TEXT,
    status_data JSONB,

    -- Priority and Visibility
    priority INTEGER DEFAULT 0,
    is_public BOOLEAN DEFAULT FALSE,
    target_audience TEXT[],

    -- Lifecycle
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMPTZ,

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 9. agentic_processing_queue

**Purpose**: Queue system for AI agent tasks

```sql
CREATE TABLE agentic_processing_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,

    -- Task Information
    task_type TEXT NOT NULL,
    task_name TEXT NOT NULL,
    task_description TEXT,
    task_config JSONB,

    -- Queue Management
    queue_position INTEGER,
    priority INTEGER DEFAULT 0,
    assigned_agent_id TEXT,

    -- Processing Status
    status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'completed', 'failed', 'cancelled')),
    progress_percentage INTEGER DEFAULT 0,

    -- Results and Errors
    result_data JSONB,
    error_details JSONB,
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,

    -- Timing
    queued_at TIMESTAMPTZ DEFAULT NOW(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    estimated_duration_minutes INTEGER,

    -- Dependencies
    depends_on_tasks UUID[],
    blocking_tasks UUID[],

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Database Functions

### 1. update_individual_profile_completion()

**Purpose**: Automatically calculates profile completion score

```sql
CREATE OR REPLACE FUNCTION update_individual_profile_completion()
RETURNS TRIGGER AS $$
BEGIN
    NEW.profile_completion_score := (
        CASE WHEN NEW.first_name IS NOT NULL THEN 5 ELSE 0 END +
        CASE WHEN NEW.last_name IS NOT NULL THEN 5 ELSE 0 END +
        CASE WHEN NEW.date_of_birth IS NOT NULL THEN 10 ELSE 0 END +
        CASE WHEN NEW.gender IS NOT NULL THEN 10 ELSE 0 END +
        CASE WHEN NEW.location_city IS NOT NULL THEN 5 ELSE 0 END +
        CASE WHEN NEW.bio IS NOT NULL AND LENGTH(NEW.bio) > 50 THEN 15 ELSE 0 END +
        CASE WHEN NEW.photos IS NOT NULL AND array_length(NEW.photos, 1) > 0 THEN 15 ELSE 0 END +
        CASE WHEN NEW.interests IS NOT NULL AND array_length(NEW.interests, 1) >= 3 THEN 10 ELSE 0 END +
        CASE WHEN NEW.relationship_goals IS NOT NULL AND array_length(NEW.relationship_goals, 1) > 0 THEN 10 ELSE 0 END +
        CASE WHEN NEW.education_level IS NOT NULL THEN 5 ELSE 0 END +
        CASE WHEN NEW.occupation IS NOT NULL THEN 5 ELSE 0 END +
        CASE WHEN NEW.height_cm IS NOT NULL THEN 5 ELSE 0 END
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### 2. update_spiritual_completeness()

**Purpose**: Updates spiritual profile completeness based on completed analyses

```sql
CREATE OR REPLACE FUNCTION update_spiritual_completeness()
RETURNS TRIGGER AS $$
BEGIN
    NEW.completeness_score := (
        CASE WHEN NEW.has_palmistry THEN 25 ELSE 0 END +
        CASE WHEN NEW.has_astrology THEN 25 ELSE 0 END +
        CASE WHEN NEW.has_numerology THEN 25 ELSE 0 END +
        CASE WHEN NEW.has_handwriting_analysis THEN 25 ELSE 0 END
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### 3. calculate_compatibility_score()

**Purpose**: Calculates compatibility between two users

```sql
CREATE OR REPLACE FUNCTION calculate_compatibility_score(
    user1_uuid UUID,
    user2_uuid UUID
) RETURNS DECIMAL AS $$
DECLARE
    compatibility_score DECIMAL := 0;
    user1_profile RECORD;
    user2_profile RECORD;
BEGIN
    -- Get user profiles
    SELECT * INTO user1_profile FROM individual_user_profiles WHERE user_id = user1_uuid;
    SELECT * INTO user2_profile FROM individual_user_profiles WHERE user_id = user2_uuid;

    -- Age compatibility (20 points max)
    IF ABS(EXTRACT(YEAR FROM AGE(user1_profile.date_of_birth)) -
           EXTRACT(YEAR FROM AGE(user2_profile.date_of_birth))) <= 5 THEN
        compatibility_score := compatibility_score + 20;
    ELSIF ABS(EXTRACT(YEAR FROM AGE(user1_profile.date_of_birth)) -
              EXTRACT(YEAR FROM AGE(user2_profile.date_of_birth))) <= 10 THEN
        compatibility_score := compatibility_score + 10;
    END IF;

    -- Location compatibility (20 points max)
    IF user1_profile.location_city = user2_profile.location_city THEN
        compatibility_score := compatibility_score + 20;
    ELSIF user1_profile.location_state = user2_profile.location_state THEN
        compatibility_score := compatibility_score + 10;
    END IF;

    -- Interest overlap (30 points max)
    IF user1_profile.interests && user2_profile.interests THEN
        compatibility_score := compatibility_score +
            LEAST(30, cardinality(user1_profile.interests & user2_profile.interests) * 5);
    END IF;

    -- Values alignment (30 points max)
    IF user1_profile.values && user2_profile.values THEN
        compatibility_score := compatibility_score +
            LEAST(30, cardinality(user1_profile.values & user2_profile.values) * 7);
    END IF;

    RETURN compatibility_score;
END;
$$ LANGUAGE plpgsql;
```

### 4. get_user_analysis_status()

**Purpose**: Returns comprehensive analysis status for a user

```sql
CREATE OR REPLACE FUNCTION get_user_analysis_status(user_uuid UUID)
RETURNS TABLE(
    analysis_type TEXT,
    status TEXT,
    progress INTEGER,
    completed_at TIMESTAMPTZ,
    has_results BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        a.analysis_type,
        a.status,
        a.progress_percentage,
        a.processing_completed_at,
        (a.result_data IS NOT NULL) as has_results
    FROM ai_analysis_status a
    WHERE a.user_id = user_uuid
    ORDER BY a.created_at DESC;
END;
$$ LANGUAGE plpgsql;
```

---

## Database Triggers

### 1. Profile Completion Trigger

```sql
CREATE TRIGGER trigger_update_profile_completion
    BEFORE INSERT OR UPDATE ON individual_user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_individual_profile_completion();
```

### 2. Spiritual Completeness Trigger

```sql
CREATE TRIGGER trigger_update_spiritual_completeness
    BEFORE INSERT OR UPDATE ON user_spiritual_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_spiritual_completeness();
```

### 3. Updated At Triggers

```sql
-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at column
CREATE TRIGGER trigger_individual_profiles_updated_at
    BEFORE UPDATE ON individual_user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_spiritual_profiles_updated_at
    BEFORE UPDATE ON user_spiritual_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_consents_updated_at
    BEFORE UPDATE ON consents
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_ai_analysis_updated_at
    BEFORE UPDATE ON ai_analysis_status
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

---

## Row Level Security (RLS) Policies

### 1. individual_user_profiles Policies

```sql
-- Enable RLS
ALTER TABLE individual_user_profiles ENABLE ROW LEVEL SECURITY;

-- Users can view their own profiles
CREATE POLICY "Users can view own profile" ON individual_user_profiles
    FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own profiles
CREATE POLICY "Users can insert own profile" ON individual_user_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own profiles
CREATE POLICY "Users can update own profile" ON individual_user_profiles
    FOR UPDATE USING (auth.uid() = user_id);

-- Public profiles for matching (when profile is active and user consents)
CREATE POLICY "Public profiles for matching" ON individual_user_profiles
    FOR SELECT USING (
        is_profile_active = TRUE AND
        EXISTS (
            SELECT 1 FROM consents c
            WHERE c.user_id = individual_user_profiles.user_id
            AND c.share_profile_for_matching = TRUE
        )
    );
```

### 2. user_spiritual_profiles Policies

```sql
-- Enable RLS
ALTER TABLE user_spiritual_profiles ENABLE ROW LEVEL SECURITY;

-- Users can access their own spiritual profiles
CREATE POLICY "Users can manage own spiritual profile" ON user_spiritual_profiles
    FOR ALL USING (auth.uid() = user_id);
```

### 3. ai_analysis_status Policies

```sql
-- Enable RLS
ALTER TABLE ai_analysis_status ENABLE ROW LEVEL SECURITY;

-- Users can view their own analysis status
CREATE POLICY "Users can view own analysis status" ON ai_analysis_status
    FOR SELECT USING (auth.uid() = user_id);

-- Service role can manage all analysis status
CREATE POLICY "Service role can manage analysis status" ON ai_analysis_status
    FOR ALL USING (auth.role() = 'service_role');
```

### 4. consents Policies

```sql
-- Enable RLS
ALTER TABLE consents ENABLE ROW LEVEL SECURITY;

-- Users can manage their own consents
CREATE POLICY "Users can manage own consents" ON consents
    FOR ALL USING (auth.uid() = user_id);
```

### 5. partner_compatibility_matches Policies

```sql
-- Enable RLS
ALTER TABLE partner_compatibility_matches ENABLE ROW LEVEL SECURITY;

-- Users can view matches where they are involved
CREATE POLICY "Users can view own matches" ON partner_compatibility_matches
    FOR SELECT USING (auth.uid() = user1_id OR auth.uid() = user2_id);

-- Users can update their interest status
CREATE POLICY "Users can update own match interest" ON partner_compatibility_matches
    FOR UPDATE USING (auth.uid() = user1_id OR auth.uid() = user2_id);
```

---

## Indexes for Performance

### Primary Performance Indexes

```sql
-- User profile lookups
CREATE INDEX idx_individual_profiles_user_id ON individual_user_profiles(user_id);
CREATE INDEX idx_individual_profiles_active_location ON individual_user_profiles(is_profile_active, location_city, location_state) WHERE is_profile_active = TRUE;
CREATE INDEX idx_individual_profiles_age_gender ON individual_user_profiles(date_of_birth, gender) WHERE is_profile_active = TRUE;

-- Analysis status lookups
CREATE INDEX idx_ai_analysis_user_type ON ai_analysis_status(user_id, analysis_type);
CREATE INDEX idx_ai_analysis_status_type ON ai_analysis_status(status, analysis_type);

-- Compatibility matching
CREATE INDEX idx_compatibility_users ON partner_compatibility_matches(user1_id, user2_id);
CREATE INDEX idx_compatibility_score ON partner_compatibility_matches(overall_compatibility_score DESC) WHERE match_status = 'potential';

-- Real-time operations
CREATE INDEX idx_realtime_user_active ON realtime_status_updates(user_id, is_active) WHERE is_active = TRUE;
CREATE INDEX idx_agentic_queue_status ON agentic_processing_queue(status, priority DESC, queued_at);

-- Spiritual profiles
CREATE INDEX idx_spiritual_profiles_completeness ON user_spiritual_profiles(completeness_score DESC);
```

---

## Database Views

### 1. user_profile_summary

**Purpose**: Comprehensive view of user profile information

```sql
CREATE VIEW user_profile_summary AS
SELECT
    u.id as user_id,
    u.email,
    p.first_name,
    p.last_name,
    p.date_of_birth,
    p.gender,
    p.location_city,
    p.location_state,
    p.profile_completion_score,
    p.is_profile_active,
    s.completeness_score as spiritual_completeness,
    s.has_palmistry,
    s.has_astrology,
    s.has_numerology,
    s.has_handwriting_analysis,
    c.share_profile_for_matching,
    c.share_spiritual_insights,
    p.last_active,
    p.created_at
FROM auth.users u
LEFT JOIN individual_user_profiles p ON u.id = p.user_id
LEFT JOIN user_spiritual_profiles s ON u.id = s.user_id
LEFT JOIN consents c ON u.id = c.user_id;
```

### 2. analysis_progress_view

**Purpose**: Current analysis progress for all users

```sql
CREATE VIEW analysis_progress_view AS
SELECT
    user_id,
    COUNT(*) as total_analyses,
    COUNT(*) FILTER (WHERE status = 'completed') as completed_analyses,
    COUNT(*) FILTER (WHERE status = 'processing') as processing_analyses,
    COUNT(*) FILTER (WHERE status = 'failed') as failed_analyses,
    AVG(progress_percentage) as average_progress,
    MAX(updated_at) as last_activity
FROM ai_analysis_status
GROUP BY user_id;
```

---

## Missing Tables Identified from Application Code

Based on the application code analysis, the following tables are referenced but not found in the migration files:

### 1. couple_profiles
**Status**: Referenced in `CouplesDashboard.tsx` and `CoupleRegistration.tsx`
**Purpose**: Couple-specific profiles and relationship data

### 2. couple_messages
**Status**: Referenced in `CouplesDashboard.tsx`
**Purpose**: Encrypted messaging between partners

### 3. encrypted_messages
**Status**: Referenced in `message-encryption.ts`
**Purpose**: Secure message storage with encryption

### 4. spiritual_data_submissions
**Status**: Referenced in analysis services
**Purpose**: Raw spiritual analysis data storage

### 5. user_feedback
**Status**: Referenced in dashboard components
**Purpose**: Application feedback and ratings

---

## Security Considerations

### 1. Data Encryption
- All sensitive data encrypted at rest
- Message encryption using AES-256
- Personal information hashed where appropriate

### 2. Access Control
- Comprehensive RLS policies on all tables
- Service role access for backend operations
- User isolation enforced at database level

### 3. Privacy Compliance
- Consent tracking for all data usage
- Granular privacy controls
- Data retention policies implemented

### 4. Audit Trail
- All tables include created_at and updated_at
- Analysis status tracking with detailed logs
- User activity monitoring

---

## Performance Optimizations

### 1. Indexing Strategy
- Composite indexes for common query patterns
- Partial indexes for filtered queries
- Foreign key indexes for join optimization

### 2. Query Optimization
- Views for complex aggregations
- Function-based calculations
- Efficient compatibility matching algorithms

### 3. Caching Strategy
- Profile completion scores cached in table
- Analysis results stored for quick retrieval
- Real-time status updates optimized

---

## Backup and Recovery

### 1. Daily Backups
- Automated daily database backups
- Point-in-time recovery capability
- Cross-region backup replication

### 2. Data Retention
- User data retained per privacy policy
- Analysis results preserved for insights
- Audit logs maintained for compliance

---

## Future Enhancements

### 1. Planned Features
- Advanced compatibility algorithms
- Real-time chat functionality
- Video call integration
- Enhanced spiritual analysis modules

### 2. Performance Improvements
- Query optimization based on usage patterns
- Caching layer implementation
- Database sharding for scale

### 3. Security Enhancements
- End-to-end encryption for all communications
- Advanced threat detection
- Compliance with additional privacy regulations

---

This documentation represents the current state of the HeartConnect database as of the latest migration files and application code analysis. The database is designed to support both individual and couple-based functionality with comprehensive spiritual analysis capabilities.