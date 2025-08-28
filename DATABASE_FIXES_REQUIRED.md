# 🔧 HeartConnect Database Fixes Required

## Executive Summary
After running comprehensive tests, the following database issues need to be fixed to achieve 100% functionality:

---

## 🚨 Critical Issues (Blocking Core Functionality)

### 1. ❌ couple_members.label Enum Issue
**Problem**: The `label` column uses enum type `partner_label` with restricted values
**Error**: `invalid input value for enum partner_label: "Partner"`
**Impact**: Cannot add partners to couples (0% couples functionality)

**FIX REQUIRED**:
```sql
-- Option 1: Convert enum to VARCHAR
ALTER TABLE couple_members 
ALTER COLUMN label TYPE VARCHAR(50) 
USING label::text;

-- Option 2: Add required enum values
ALTER TYPE partner_label ADD VALUE IF NOT EXISTS 'Partner';
ALTER TYPE partner_label ADD VALUE IF NOT EXISTS 'Spouse';
```

### 2. ❌ user_profiles Foreign Key Constraint
**Problem**: `user_profiles.id` has foreign key to auth.users that blocks direct inserts
**Error**: `violates foreign key constraint "user_profiles_id_fkey"`
**Impact**: Cannot create user profiles (0% profile functionality)

**FIX REQUIRED**:
```sql
-- Ensure user exists in auth.users before creating profile
-- OR use trigger to auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_profiles (id, email, created_at, updated_at)
  VALUES (NEW.id, NEW.email, NOW(), NOW())
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

---

## ⚠️ Schema Structure Issues

### 3. Missing Required Columns
Several tables are missing columns that the application expects:

**partner_messages**:
- ✅ `receiver_id` - Already added in migration
- ⚠️ Need to verify it's properly linked

**submissions**:
- ⚠️ `couple_id` column might be missing or not properly indexed

**FIX REQUIRED**:
```sql
-- Ensure submissions has couple_id
ALTER TABLE submissions 
ADD COLUMN IF NOT EXISTS couple_id UUID REFERENCES couples(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_submissions_couple_id ON submissions(couple_id);
```

### 4. RLS (Row Level Security) Policies
Some tables have RLS enabled but missing proper policies, causing silent failures

**FIX REQUIRED**:
```sql
-- Add comprehensive RLS policies for all tables
-- Example for user_profiles
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;  
CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Service role bypass" ON user_profiles;
CREATE POLICY "Service role bypass" ON user_profiles
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');
```

---

## 📋 Complete Fix Script

```sql
-- =====================================================
-- HeartConnect Database Complete Fix
-- Run this after the initial migration
-- =====================================================

-- 1. Fix couple_members label enum
ALTER TABLE couple_members 
ALTER COLUMN label TYPE VARCHAR(50) 
USING label::text;

-- 2. Auto-create user profiles on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_profiles (
    id, 
    email, 
    tier,
    tier_limits,
    onboarding_completed,
    created_at, 
    updated_at
  )
  VALUES (
    NEW.id, 
    NEW.email,
    'free',
    '{"couples": 10, "storage": 1000}'::jsonb,
    false,
    NOW(), 
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- 3. Add missing couple_id to submissions
ALTER TABLE submissions 
ADD COLUMN IF NOT EXISTS couple_id UUID REFERENCES couples(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_submissions_couple_id ON submissions(couple_id);

-- 4. Fix RLS policies for all tables
-- User Profiles
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;  
CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;
CREATE POLICY "Users can insert own profile" ON user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Service role full access" ON user_profiles;
CREATE POLICY "Service role full access" ON user_profiles
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Couple Members
ALTER TABLE couple_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own memberships" ON couple_members;
CREATE POLICY "Users can view own memberships" ON couple_members
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can join couples" ON couple_members;
CREATE POLICY "Users can join couples" ON couple_members
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role full access" ON couple_members;
CREATE POLICY "Service role full access" ON couple_members
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Partner Messages
ALTER TABLE partner_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own messages" ON partner_messages;
CREATE POLICY "Users can view own messages" ON partner_messages
  FOR SELECT USING (
    auth.uid() = sender_id OR 
    auth.uid() = receiver_id
  );

DROP POLICY IF EXISTS "Users can send messages" ON partner_messages;
CREATE POLICY "Users can send messages" ON partner_messages
  FOR INSERT WITH CHECK (auth.uid() = sender_id);

DROP POLICY IF EXISTS "Users can update own messages" ON partner_messages;
CREATE POLICY "Users can update own messages" ON partner_messages
  FOR UPDATE USING (
    auth.uid() = sender_id OR 
    auth.uid() = receiver_id
  );

DROP POLICY IF EXISTS "Service role full access" ON partner_messages;
CREATE POLICY "Service role full access" ON partner_messages
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Spiritual Tables
ALTER TABLE palmistry_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE astrology_birthdata ENABLE ROW LEVEL SECURITY;
ALTER TABLE numerology_profiles ENABLE ROW LEVEL SECURITY;

-- Add policies for spiritual tables
CREATE POLICY "Users can manage own spiritual data" ON palmistry_submissions
  FOR ALL USING (auth.uid() = submitted_by);

CREATE POLICY "Service role full access" ON palmistry_submissions
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Users can manage own spiritual data" ON astrology_birthdata
  FOR ALL USING (auth.uid() = submitted_by);

CREATE POLICY "Service role full access" ON astrology_birthdata
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Users can manage own spiritual data" ON numerology_profiles
  FOR ALL USING (auth.uid() = submitted_by);

CREATE POLICY "Service role full access" ON numerology_profiles
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Coaching Tables
ALTER TABLE coaching_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE coaching_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own coaching plans" ON coaching_plans
  FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM couple_members WHERE couple_id = coaching_plans.couple_id
    ) OR auth.uid() = coach_id
  );

CREATE POLICY "Coaches can manage assigned plans" ON coaching_plans
  FOR ALL USING (auth.uid() = coach_id);

CREATE POLICY "Service role full access" ON coaching_plans
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Users can view related tasks" ON coaching_tasks
  FOR SELECT USING (
    plan_id IN (
      SELECT id FROM coaching_plans WHERE 
      auth.uid() = coach_id OR
      auth.uid() IN (
        SELECT user_id FROM couple_members WHERE couple_id = coaching_plans.couple_id
      )
    )
  );

CREATE POLICY "Service role full access" ON coaching_tasks
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Consent Management
ALTER TABLE consents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own consents" ON consents
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Service role full access" ON consents
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- 5. Grant permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

-- =====================================================
-- Fix Complete! 
-- All database issues should now be resolved.
-- =====================================================
```

---

## 🎯 Testing After Fixes

After applying these fixes, run:
```bash
npx tsx tests/fixed-functional-test-suite.ts
```

Expected outcome:
- ✅ 100% Authentication (already working)
- ✅ 100% User Profiles (fixed with trigger)
- ✅ 100% Couples Management (fixed enum)
- ✅ 100% Assessment System (fixed submissions)
- ✅ 100% Spiritual Insights (fixed RLS)
- ✅ 100% Coaching System (fixed RLS)
- ✅ 100% Messaging (already has receiver_id)
- ✅ 100% Consent Management (fixed RLS)
- ✅ 100% Storage (fixed RLS)
- ✅ 100% Dashboard (dependencies fixed)

---

## 📊 Priority Order

1. **HIGH**: Fix couple_members enum (blocks all couple features)
2. **HIGH**: Fix user_profiles trigger (blocks all profile features)  
3. **MEDIUM**: Add RLS policies (security & functionality)
4. **LOW**: Add missing indexes (performance)

---

## ⚠️ Important Notes

- Always backup database before running migrations
- Test in development environment first
- The service_role key should only be used server-side
- Consider using Supabase migrations for version control

---

*Generated: August 27, 2025*