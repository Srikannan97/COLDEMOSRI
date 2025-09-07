# HeartConnect Database Documentation

## 📋 Current Documentation

### 🎯 Primary Reference (ALWAYS USE THIS)
- **[LIVE_DATABASE_SCHEMA.md](LIVE_DATABASE_SCHEMA.md)** - ⭐ **AUTHORITATIVE SCHEMA**
  - Live production database schema (January 6, 2025)
  - Real column names and structure verified
  - RLS policy status and issues identified
  - **USE THIS FOR ALL DEVELOPMENT**

### 📊 Supporting Documentation  
- **[DATABASE_INTEGRITY_AND_STRESS_TEST_REPORT.md](DATABASE_INTEGRITY_AND_STRESS_TEST_REPORT.md)** - Performance testing results
- **[migration-cleanup.md](migration-cleanup.md)** - Migration management guide

### 📁 Archive
- **[archive/](archive/)** - Outdated documentation (kept for reference only)
  - `AUTHORITATIVE_DATABASE_SCHEMA.md` (outdated)
  - `ACTUAL_DATABASE_SCHEMA_FROM_BACKUP.md` (outdated) 
  - `current-schema.md` (outdated)
  - `MIGRATION_CLEANUP_ANALYSIS.md` (outdated)
  - `UPDATE_DATABASE_CONFIG.md` (outdated)

---

## 🚨 CRITICAL DATABASE ISSUES (Current)

### 1. RLS Policy Infinite Recursion
**Status**: 🔥 CRITICAL  
**Affected Tables**: `couples`, `couple_members`, `submissions`, `responses`, `partner_messages`  
**Error**: `"infinite recursion detected in policy for relation 'couple_members'"`  
**Impact**: Couple registration is blocked  

### 2. Verified Schema Alignment  
**Status**: ✅ RESOLVED  
**Confirmation**: All database.ts code now correctly uses `first_name`, `last_name` (not `full_name`)

---

## 🔧 For Developers

### Before Making Any Database Changes:
1. ✅ Read [LIVE_DATABASE_SCHEMA.md](LIVE_DATABASE_SCHEMA.md) first
2. ✅ Verify column names against live schema  
3. ✅ Check table accessibility status
4. ✅ Test changes against live database

### Database Connection Testing:
```bash
# Test Supabase connection
node test-supabase-connection.cjs

# Get live schema information  
node scripts/get-database-schema.js
```

---

## 📈 Documentation Status

| File | Status | Last Updated | Purpose |
|------|---------|-------------|---------|
| `LIVE_DATABASE_SCHEMA.md` | 🟢 Current | Jan 6, 2025 | Primary reference |
| `DATABASE_INTEGRITY_AND_STRESS_TEST_REPORT.md` | 🟢 Current | Sep 1, 2024 | Testing results |
| `migration-cleanup.md` | 🟡 Review | Sep 1, 2024 | Migration guide |
| `README.md` | 🟢 Current | Jan 6, 2025 | This file |

**Archive Status**: 📁 5 files moved to archive (outdated/duplicate)

---

**Last Updated**: January 6, 2025  
**Next Review**: After RLS policy fixes