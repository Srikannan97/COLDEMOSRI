# Database Quick Reference

Quick-start guide for HeartConnect's Supabase PostgreSQL database.

---

## Database at a Glance

| Metric | Value |
|--------|-------|
| **Core tables** | 59 |
| **Primary schema doc** | `DATABASE_SCHEMA.md` |
| **Production backup** | `Database_backup.sql` |

### Table Categories

| Category | Tables | Key Tables |
|----------|--------|------------|
| User Management | 3 | `user_profiles`, `individual_user_profiles` |
| Couples & Relationships | 12 | `couples`, `couple_members`, `compatibility_results` |
| Assessment System | 11 | `assessments`, `assessment_questions`, `assessment_submissions` |
| Spiritual Analysis | 27 | `astrology_birthdata`, `palmistry_submissions`, `numerology_profiles` |
| Coaching System | 15 | `coach_assignments`, `coaching_plans`, `coaching_tasks` |
| AI & Messaging | 15 | `acharya_conversations`, `partner_messages` |

---

## Quick Lookups

### Find a table's columns
```sql
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'user_profiles'
ORDER BY ordinal_position;
```

### Check indexes on a table
```sql
SELECT indexname, indexdef
FROM pg_indexes
WHERE tablename = 'couples';
```

### Check RLS policies
```sql
SELECT schemaname, tablename, policyname, permissive, roles, cmd
FROM pg_policies
WHERE tablename = 'user_profiles';
```

### Analyse query performance
```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM couples WHERE status = 'active';
```

### Find empty tables
```sql
SELECT schemaname, tablename, n_live_tup
FROM pg_stat_user_tables
WHERE n_live_tup = 0
ORDER BY tablename;
```

---

## Common Queries by Use Case

### User data
```sql
-- Get user profile with couple membership
SELECT up.*, cm.couple_id, cm.label
FROM user_profiles up
LEFT JOIN couple_members cm ON cm.user_id = up.id
WHERE up.id = auth.uid();
```

### Couple registration
```sql
-- Get complete couple info
SELECT c.*, cm.user_id, cm.label, up.first_name
FROM couples c
JOIN couple_members cm ON cm.couple_id = c.id
JOIN user_profiles up ON up.id = cm.user_id
WHERE c.id = $1;
```

### Assessment progress
```sql
-- Get user's assessment completion status
SELECT a.assessment_type, s.status, s.completed_at
FROM assessment_submissions s
JOIN assessments a ON a.id = s.assessment_id
WHERE s.user_id = auth.uid();
```

### Spiritual analysis status
```sql
-- Check all analysis types for a user
SELECT analysis_type, status, updated_at
FROM ai_analysis_status
WHERE user_id = $1;
```

---

## RLS Best Practices

1. **Always use RLS-protected queries** - never bypass in application code
2. **Use `auth.uid()`** for user-scoped queries
3. **Use `callTherapyOperation()`** for server-side operations needing elevated permissions
4. **Verify couple membership** before accessing couple data

---

## Common Issues

| Issue | Solution |
|-------|----------|
| RLS policy blocking query | Ensure `auth.uid()` is set correctly; check couple membership |
| Infinite recursion in policy (42P17) | Contact DBA - circular policy dependency |
| Slow JSONB queries | Add GIN index: `CREATE INDEX ON table USING gin(jsonb_column)` |
| Foreign key violation (23503) | Verify referenced row exists before insert |

---

## File Locations

- **Schema documentation**: `docs/Database/DATABASE_SCHEMA.md`
- **Production backup**: `docs/Database/Database_backup.sql`
- **Migrations**: `supabase/migrations/`
- **TypeScript types**: `src/types/database.ts`
- **Database operations**: `src/lib/database.ts`

---

*Last updated: February 2026*
