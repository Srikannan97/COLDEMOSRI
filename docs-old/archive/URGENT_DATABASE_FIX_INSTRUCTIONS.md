# 🚨 URGENT: Fix Registration Database Error

## **Problem Identified**
The automated tests were only testing the **UI layer** but missed the critical **backend database issue**:

- **Error**: `500 Internal Server Error` on user registration
- **Root Cause**: Missing database trigger to create `user_profiles` when user signs up via `auth.users`
- **Impact**: Users cannot register - application is broken in production

## **Immediate Solution Required**

### Step 1: Apply Database Fix (MANUAL - URGENT)

1. **Go to your Supabase Dashboard**: https://supabase.com/dashboard/project/jfjxamnnmsleiozzuccj
2. **Navigate to**: SQL Editor
3. **Run the SQL from**: `fix-registration-database-error.sql`

Or copy/paste this SQL and run it:

```sql
-- URGENT FIX: User Registration Database Error
CREATE OR REPLACE FUNCTION handle_new_user_registration()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_profiles (
    id, email, first_name, last_name, role, tier, tier_limits, created_at, updated_at
  ) VALUES (
    NEW.id, NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'couple'),
    'free', '{"couples": 10, "storage": 1000}'::jsonb, NOW(), NOW()
  );
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Failed to create user profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user_registration();
```

### Step 2: Test the Fix

After applying the SQL:

1. Try registering a new user at: https://connect.poojabharat.com/register
2. You should no longer see the `500 Internal Server Error`
3. Registration should either succeed or show proper validation errors (not database errors)

### Step 3: Validate with Automated Test

Run the database validation test:

```bash
npx playwright test tests/e2e/database-registration-fix-validation.spec.ts --reporter=line
```

## **What This Fix Does**

1. **Creates missing trigger function**: `handle_new_user_registration()`
2. **Automatically creates user_profiles row**: When someone signs up via `auth.users`
3. **Maps metadata properly**: `first_name`, `last_name`, `role` from signup form
4. **Sets defaults**: `tier='free'`, proper timestamps
5. **Error handling**: Won't break signup if user_profiles creation fails

## **Root Cause Analysis**

- **UI Tests Passed**: Forms, buttons, styling all worked ✅
- **Backend Integration Missing**: No trigger to create `user_profiles` after `auth.users` signup ❌
- **Result**: Supabase could create auth user but failed on `user_profiles` → 500 error

## **Lesson Learned**

Automated tests must include **real database integration testing**, not just UI validation. The new test `database-registration-fix-validation.spec.ts` specifically tests for 500 errors and database connectivity.

---

**Status**: 🟡 **MANUAL INTERVENTION REQUIRED** - Apply SQL fix then test registration