# HeartConnect Database Scripts

This directory contains diagnostic and fix scripts for resolving database issues, particularly the Supabase registration error.

## Quick Fix Guide

### ⚠️ URGENT: Registration Error Fix

If you're experiencing "Database error saving new user" during registration:

1. **Run Emergency Fix** (in Supabase SQL Editor):
   ```sql
   -- Copy and paste the contents of emergency-registration-fix.sql
   ```

2. **Verify Fix Works**:
   ```bash
   node scripts/verify-registration-fix.js
   ```

3. **Test in App**: Try registering a new user through your application

## Script Overview

### 🚨 Emergency Scripts
- `emergency-registration-fix.sql` - **USE THIS FIRST** for immediate resolution
- `verify-registration-fix.js` - Test that the fix worked

### 🔍 Diagnostic Scripts  
- `database-diagnostics.sql` - Comprehensive database analysis
- `test-registration.js` - Node.js registration testing tool

### 🔧 Comprehensive Fixes
- `fix-registration-database-error.sql` - Full database restoration (alternative to emergency fix)

### 📚 Documentation
- `../docs/registration-fix-documentation.md` - Complete technical documentation

## Usage Instructions

### 1. Emergency Registration Fix (Recommended)

```bash
# Step 1: Apply emergency fix in Supabase SQL Editor
# Copy contents of emergency-registration-fix.sql and run it

# Step 2: Verify the fix worked
node scripts/verify-registration-fix.js

# Expected output:
# ✅ Emergency Fix Status: Trigger ✅, Function ✅, RLS ✅
# ✅ Single Registration: PASS
# ✅ Multiple Registrations: PASS
# 🎉 REGISTRATION FIX VERIFICATION: SUCCESSFUL!
```

### 2. Diagnostic Testing (Troubleshooting)

```bash
# Test current registration status
node scripts/test-registration.js

# Run comprehensive database diagnostics in Supabase SQL Editor
# Copy contents of database-diagnostics.sql and run it
```

## File Permissions

Make scripts executable:
```bash
chmod +x scripts/test-registration.js
chmod +x scripts/verify-registration-fix.js
```

## Error Patterns

### "Database error saving new user"
- **Cause**: Missing or broken database trigger
- **Fix**: Use `emergency-registration-fix.sql`
- **Verification**: Run `verify-registration-fix.js`

### "Row Level Security" errors
- **Cause**: RLS policies blocking auth service
- **Fix**: Emergency fix includes permissive RLS policies
- **Note**: Tighten security after confirming registration works

### Constraint violation errors
- **Cause**: Strict database constraints blocking valid data
- **Fix**: Emergency fix temporarily removes problematic constraints
- **Note**: Re-add constraints gradually after testing

## Security Notes

⚠️ **The emergency fix temporarily relaxes security to ensure registration works**

After confirming registration is working:
1. Test thoroughly in your application
2. Monitor registration for 24 hours  
3. Consider re-implementing stricter RLS policies
4. Gradually re-add database constraints

## Support

If issues persist after running the emergency fix:

1. **Check Supabase Logs**: Dashboard → Logs → Look for auth/database errors
2. **Run Diagnostics**: Use the diagnostic scripts to identify remaining issues
3. **Review Documentation**: See `../docs/registration-fix-documentation.md`
4. **Contact Support**: Provide diagnostic results and error logs

## Script Dependencies

All scripts require:
- Node.js (for .js files)
- Environment variables configured (.env.local)
- Supabase client library (`@supabase/supabase-js`)
- Database access (SQL scripts run in Supabase SQL Editor)

---

**Emergency Contact**: If registration is completely broken and affecting users, run `emergency-registration-fix.sql` immediately, then verify with the test script.