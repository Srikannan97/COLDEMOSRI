# 🔄 Database Configuration Update Required

## ⚠️ IMPORTANT: Update Supabase Configuration

Your application is currently using the old database configuration. You need to update it to use the new database where the test tables were created.

## 📋 Required Changes

### Update `src/lib/supabase.ts`

Replace the current configuration with:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

### Update Environment Variables (if using)

If you're using environment variables in `.env` file:

```env
VITE_SUPABASE_URL=https://jfjxamnnmsleiozzuccj.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4
```

## 🔧 Steps to Update

1. **Update supabase.ts file** with new database credentials
2. **Restart development server**: `npm run dev` 
3. **Test the application**: Visit http://localhost:5176/test
4. **Verify database connection**: Check that test cases now load from database

## ✅ Verification Steps

After updating:
1. Navigate to http://localhost:5176/test
2. You should see test categories: Authentication, Dashboard, Profile Management, Assessment Module, Coach Features, Support System
3. You should see 3 existing test cases with real data
4. The manual testing interface should be fully functional

## 🎯 What This Enables

Once updated, your application will have:
- ✅ **Working test interface** with real database connection
- ✅ **3 existing test cases** ready for execution
- ✅ **Support ticket system** fully functional
- ✅ **Comprehensive test coverage** as documented in the manual test suite

The comprehensive manual test suite documentation is available at:
`docs/COMPREHENSIVE_MANUAL_TEST_SUITE.md`