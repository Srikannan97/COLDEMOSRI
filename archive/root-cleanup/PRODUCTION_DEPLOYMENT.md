# 🚀 HeartConnect Production Deployment Guide

## ✅ Database Connection Verified

Your production database is successfully connected and operational:
- **Project**: jfjxamnnmsleiozzuccj
- **URL**: https://jfjxamnnmsleiozzuccj.supabase.co
- **Status**: ✅ All tables accessible

## 📊 Current Production Status

### Database Statistics
- **Total Users**: 4 existing profiles
- **Total Couples**: 10 couples created
- **Auth Users**: 5 registered users
- **Assessment Submissions**: 0 (ready for data)

### Table Structure Confirmed
✅ **user_profiles**: Uses `id` as primary key (matches auth.users.id)
✅ **couples**: Complete with pair_code generation
✅ **couple_members**: Has required `label` field
✅ **All 23 tables**: Verified and accessible

## 🔧 Required: Deploy Edge Function Fix

### Manual Deployment Steps (Via Supabase Dashboard)

1. **Access Your Function**
   ```
   https://app.supabase.com/project/jfjxamnnmsleiozzuccj/functions
   ```

2. **Edit therapy-portal-operations Function**
   - Click on `therapy-portal-operations`
   - Click "Edit"

3. **Update the Code**
   Copy the entire content from:
   ```
   supabase/functions/therapy-portal-operations/index.ts
   ```
   
   **Critical Fix (Lines 183-189):**
   ```typescript
   // Check for existing profile with correct column name
   const { data: existingProfile } = await supabaseAdmin
     .from('user_profiles')
     .select('*')
     .eq('id', user.id)  // Changed from 'user_id' to 'id'
     .single();
   
   let profile = existingProfile;
   
   if (!existingProfile) {
     console.log('Edge function - Creating new profile');
     // Create user_profiles entry
     const { data: newProfile, error: profileError } = await supabaseAdmin
       .from('user_profiles')
       .insert({
         id: user.id,  // Use 'id' not 'user_id'
         email: user.email,
         first_name: partner1_first_name,
         last_name: partner1_last_name,
         role: 'couple'
       })
       .select()
       .single();
   } else {
     console.log('Edge function - Profile already exists:', existingProfile.id);
   }
   ```

4. **Deploy the Changes**
   - Click "Deploy"
   - Wait for confirmation

## 🧪 Test Registration After Deployment

Run the test script to verify:
```bash
node test-registration-flow.js
```

Expected Output:
- ✅ User Authentication: Working
- ✅ Edge Function: Working
- ✅ Profile Creation: Working
- ✅ Couple Creation: Working

## 🚂 Deploy to Railway

### Prerequisites
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login to Railway
railway login
```

### Deployment Steps

1. **Initialize Railway Project**
   ```bash
   railway init
   ```

2. **Set Environment Variables in Railway Dashboard**
   ```env
   VITE_SUPABASE_URL=https://jfjxamnnmsleiozzuccj.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4
   ```

3. **Deploy to Railway**
   ```bash
   railway up
   ```

Railway will automatically:
- Detect Node.js project
- Use Nixpacks for building
- Run `npm ci && npm run build`
- Start with `npm run start:prod`

## 📋 Production Checklist

### Before Deployment
- [x] Database connected and verified
- [x] All tables and RLS policies configured
- [x] Frontend code updated (AI → research-based)
- [x] Landing pages simplified
- [x] Navigation updated (Start → /assessment)
- [ ] Edge function fix deployed
- [ ] Registration flow tested

### After Deployment
- [ ] Test registration on production URL
- [ ] Verify couple creation works
- [ ] Check assessment flow
- [ ] Monitor error logs
- [ ] Test WebSocket connections
- [ ] Verify email notifications

## 🔍 Monitoring

### Check Edge Function Logs
```
https://app.supabase.com/project/jfjxamnnmsleiozzuccj/logs/edge-functions
```

### Database Monitoring
```
https://app.supabase.com/project/jfjxamnnmsleiozzuccj/editor
```

### Application Health
- Registration success rate
- Edge function response times
- Database query performance
- WebSocket connection stability

## 🆘 Troubleshooting

### Registration Shows "Unexpected Error"
**Cause**: Edge function not deployed or using wrong column names
**Fix**: Deploy the edge function fix with correct `id` column

### Profile Not Created
**Cause**: Column name mismatch (using `user_id` instead of `id`)
**Fix**: Edge function must use `id` as primary key

### Couple Creation Fails
**Cause**: Missing required `label` field in couple_members
**Fix**: Ensure edge function provides label when creating couple_members

## 📊 Success Metrics

After successful deployment:
- ✅ 100% Registration success rate
- ✅ 0 console errors
- ✅ < 2s page load times
- ✅ Real-time WebSocket working
- ✅ All test suites passing

## 🎉 Ready for Production!

Once the edge function is deployed and tested:
1. Your application is fully functional
2. All core features are working
3. Database is properly configured
4. Ready for user traffic

---

**Support Resources:**
- Supabase Dashboard: https://app.supabase.com/project/jfjxamnnmsleiozzuccj
- Railway Status: https://railway.app
- Application URL: (will be provided after Railway deployment)

*Last Updated: August 26, 2025*