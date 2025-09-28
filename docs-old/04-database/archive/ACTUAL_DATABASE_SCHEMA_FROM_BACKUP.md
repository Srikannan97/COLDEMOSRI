# HeartConnect Database Schema - ACTUAL BACKUP STRUCTURE
## Date: January 6, 2025 
## Source: Supabase Database Backup (db_cluster backup.sql)

> **🚨 CRITICAL**: This is the AUTHORITATIVE database schema from actual Supabase backup.
> **ALL CODE MUST ALIGN TO THIS EXACT STRUCTURE**

## 📊 ACTUAL DATABASE TABLES

### 1. USER_PROFILES TABLE ✅
```sql
CREATE TABLE public.user_profiles (
    id uuid NOT NULL,
    email text NOT NULL,
    role text DEFAULT 'user'::text,
    company_name text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    settings jsonb DEFAULT '{}'::jsonb,
    tier text DEFAULT 'free'::text,
    tier_limits jsonb,
    tier_updated_at timestamp with time zone DEFAULT now(),
    first_name text,                    -- ✅ CONFIRMED EXISTS
    last_name text,                     -- ✅ CONFIRMED EXISTS  
    phone text,
    logo_url text,
    branding_settings jsonb DEFAULT '{}'::jsonb
);
```

**TypeScript Interface**:
```typescript
interface UserProfile {
  id: string;
  email: string;
  role: string;
  company_name?: string;
  created_at: string;
  updated_at: string;
  settings: any;
  tier: string;
  tier_limits: any;
  tier_updated_at: string;
  first_name?: string;     // ✅ CORRECT FIELD
  last_name?: string;      // ✅ CORRECT FIELD
  phone?: string;
  logo_url?: string;
  branding_settings: any;
}
```

### 2. COUPLES TABLE ✅
```sql
CREATE TABLE public.couples (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    pair_code text,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    assigned_coach_id uuid,
    status character varying(50) DEFAULT 'pending'::character varying,  -- ✅ HAS STATUS COLUMN
    activated_at timestamp without time zone,
    metadata jsonb DEFAULT '{}'::jsonb
);
```

**TypeScript Interface**:
```typescript
interface Couple {
  id: string;
  pair_code?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  assigned_coach_id?: string;
  status: string;           // ✅ STATUS FIELD EXISTS
  activated_at?: string;
  metadata: any;
}
```

### 3. COUPLE_MEMBERS TABLE ✅
```sql
CREATE TABLE public.couple_members (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    couple_id uuid NOT NULL,
    user_id uuid NOT NULL,
    label public.partner_label NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    joined_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT couple_members_ids_check CHECK (((couple_id IS NOT NULL) AND (user_id IS NOT NULL))),
    CONSTRAINT couple_members_label_check CHECK ((label = ANY (ARRAY['A'::public.partner_label, 'B'::public.partner_label, 'Partner'::public.partner_label, 'Spouse'::public.partner_label, 'primary'::public.partner_label, 'secondary'::public.partner_label])))
);
```

**TypeScript Interface**:
```typescript
interface CoupleMembers {
  id: string;
  couple_id: string;
  user_id: string;
  label: 'A' | 'B' | 'Partner' | 'Spouse' | 'primary' | 'secondary';
  created_at: string;
  joined_at?: string;
}
```

## 🔧 CORRECT Database Operations

### ✅ CORRECT: Creating a Couple
```typescript
// 1. Create couple record
const { data: coupleData, error: coupleError } = await supabase
  .from('couples')
  .insert({
    pair_code: generatePairCode(),
    created_by: authUser.id,
    status: 'pending',          // ✅ STATUS COLUMN EXISTS
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    metadata: {}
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

### ✅ CORRECT: User Profile Queries
```typescript
// Query user profiles with correct field names
const { data } = await supabase
  .from('user_profiles')
  .select('id, first_name, last_name, email, role')  // ✅ CORRECT FIELDS
  .eq('id', userId);
```

### ❌ INCORRECT: What I Was Doing Before
```typescript
// WRONG - These were my mistakes:
.select('id, full_name, email, role')              // ❌ full_name doesn't exist
.insert({ /* no status field */ })                 // ❌ Missing status field
```

## 🚨 CRITICAL CORRECTIONS NEEDED

1. **Revert database.ts changes** - Change all `full_name` back to `first_name, last_name`
2. **Add status field** to couple creation
3. **Update TypeScript interfaces** to match actual schema
4. **Test couple registration** with corrected schema

## 📋 Schema Verification Checklist

- ✅ user_profiles has first_name, last_name (NOT full_name)
- ✅ couples has status column (DEFAULT 'pending')
- ✅ couple_members has proper label constraints
- ✅ All UUIDs use gen_random_uuid() as default

---

**🎯 NEXT ACTIONS:**
1. Fix database.ts to use first_name/last_name
2. Add status field back to couple creation
3. Update TypeScript types to match backup
4. Test registration flow

**Source**: `supabase/migrations/archive/db_cluster backup.sql`