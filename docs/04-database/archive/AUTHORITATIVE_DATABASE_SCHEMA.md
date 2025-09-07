# HeartConnect Database Schema - AUTHORITATIVE REFERENCE
## Date: January 6, 2025
## Status: PRODUCTION READY

> **⚠️ CRITICAL**: This document is the SINGLE SOURCE OF TRUTH for database schema.  
> **ALL CODE CHANGES MUST REFERENCE THIS DOCUMENT BEFORE IMPLEMENTATION**

## 🎯 Core Database Tables

### 1. COUPLES TABLE
```sql
CREATE TABLE couples (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pair_code TEXT NOT NULL UNIQUE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**TypeScript Interface**:
```typescript
interface Couple {
  id: string;
  pair_code: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}
```

**⚠️ IMPORTANT**: 
- **NO** `user1_id` or `user2_id` columns
- **NO** `status` column
- Uses `created_by` to track creator
- Relationships managed via `couple_members` table

### 2. COUPLE_MEMBERS TABLE
```sql
CREATE TABLE couple_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  couple_id UUID REFERENCES couples(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  label partner_label NOT NULL, -- ENUM: 'A' | 'B' | 'Partner' | 'Spouse' | 'Person 1' | 'Person 2'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**TypeScript Interface**:
```typescript
interface CoupleMembers {
  id: string;
  couple_id: string;
  user_id: string;
  label: 'A' | 'B' | 'Partner' | 'Spouse' | 'Person 1' | 'Person 2';
  created_at: string;
}
```

### 3. USER_PROFILES TABLE
```sql
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT, -- NOTE: Uses full_name, NOT first_name/last_name
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  privacy_level INTEGER DEFAULT 1,
  tier TEXT DEFAULT 'free',
  tier_limits JSONB DEFAULT '{"couples": 10, "storage": 1000}',
  profile_completeness DECIMAL DEFAULT 0.00,
  relationship_readiness DECIMAL DEFAULT 0.00
);
```

**⚠️ CRITICAL SCHEMA NOTE**:
- Uses `full_name` field (TEXT)
- **NO** separate `first_name`/`last_name` fields
- Auto-created via auth trigger

## 🔧 Database Operations - CORRECT PATTERNS

### ✅ CORRECT: Creating a Couple
```typescript
// 1. Create couple record
const { data: coupleData, error: coupleError } = await supabase
  .from('couples')
  .insert({
    pair_code: generatePairCode(),
    created_by: authUser.id,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  })
  .select()
  .single();

// 2. Create couple member relationship
const { data: memberData, error: memberError } = await supabase
  .from('couple_members')
  .insert({
    couple_id: coupleData.id,
    user_id: authUser.id,
    label: 'A',
    created_at: new Date().toISOString()
  })
  .select()
  .single();
```

### ❌ INCORRECT: Old Schema Assumptions
```typescript
// NEVER DO THIS - These columns don't exist!
.insert({
  user1_id: authUser.id,  // ❌ Column doesn't exist
  user2_id: null,         // ❌ Column doesn't exist
  status: 'pending',      // ❌ Column doesn't exist
})
```

### ✅ CORRECT: User Registration (Auth)
```typescript
// Auth signup - NO metadata to avoid trigger conflicts
const { data: authData, error: signUpError } = await supabase.auth.signUp({
  email: formData.email,
  password: formData.password
  // NO user metadata - profile created by trigger
});

// Profile will be auto-created with:
// - full_name: defaults to email
// - other fields: default values
```

## 🚨 COMMON SCHEMA MISTAKES TO AVOID

### 1. User Profile Fields
- ❌ `first_name`, `last_name` - **Don't exist**
- ✅ `full_name` - **Correct field**

### 2. Couples Table Structure  
- ❌ `user1_id`, `user2_id` - **Don't exist**
- ✅ `created_by` + `couple_members` table - **Correct pattern**

### 3. Auth Metadata
- ❌ Adding `full_name` to auth.signUp metadata - **Causes conflicts**
- ✅ Let auth trigger create profile automatically - **Works correctly**

## 📋 Pre-Development Checklist

Before making ANY database-related code changes:

- [ ] ✅ Read this AUTHORITATIVE_DATABASE_SCHEMA.md
- [ ] ✅ Verify table structure matches TypeScript interfaces
- [ ] ✅ Check column names exist in actual schema
- [ ] ✅ Test with small query first
- [ ] ✅ Update this document if schema changes

## 🔍 Schema Verification Commands

Use these to verify schema before coding:

```sql
-- Verify couples table structure
\d couples

-- Verify couple_members table structure  
\d couple_members

-- Verify user_profiles table structure
\d user_profiles

-- Check enum values for partner_label
\dT+ partner_label
```

## 📊 Database Status Summary

| Component | Status | Notes |
|-----------|--------|-------|
| **Couples Table** | ✅ Production Ready | Uses `created_by`, `pair_code` |
| **Couple Members** | ✅ Production Ready | Links users to couples |  
| **User Profiles** | ✅ Production Ready | Uses `full_name` field |
| **TypeScript Types** | ✅ Synchronized | Matches actual schema |
| **Auth Integration** | ✅ Working | Auto-profile creation |

---

## 📝 Schema Change History

- **Jan 6, 2025**: Created authoritative schema document
- **Sep 1, 2024**: Applied comprehensive database fixes
- **Aug 26, 2024**: Completed core schema implementation

---

**🎯 REMEMBER: Always consult this document before ANY database code changes!**