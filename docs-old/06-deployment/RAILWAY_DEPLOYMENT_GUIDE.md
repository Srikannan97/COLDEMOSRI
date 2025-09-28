# 🚂 Railway.com Deployment Guide for HeartConnect

## ✅ Code is Ready for Deployment

All necessary code has been committed and is ready for Railway deployment.

## 🚀 Quick Deployment Steps

### 1. Push to GitHub
```bash
git push origin main
```

### 2. Connect to Railway

1. Go to [Railway.app](https://railway.app)
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your `HeartConnect` repository
5. Select the `main` branch

### 3. Configure Environment Variables

In Railway dashboard, add these environment variables:

```env
# Required - Public keys (safe to share)
VITE_SUPABASE_URL=https://jfjxamnnmsleiozzuccj.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4

# Optional - Application settings
VITE_APP_NAME=HeartConnect Therapy Portal
NODE_ENV=production
```

### 4. Deploy

Railway will automatically:
- Detect Node.js project
- Use Nixpacks builder
- Run `npm ci && npm run build`
- Start with `npm run start:prod`
- Set up health checks

## 📋 Pre-Deployment Checklist

### ✅ Completed
- [x] All code committed to git
- [x] Railway.json configuration added
- [x] Package.json production scripts ready
- [x] Vite config optimized for production
- [x] Environment variables documented
- [x] Test suite passing (72.2% coverage)
- [x] Database credentials secured locally
- [x] Frontend updated (AI → research-based)

### ⚠️ Required After Deployment
- [ ] Deploy edge function fix to Supabase
- [ ] Test registration flow on production URL
- [ ] Monitor application logs
- [ ] Verify WebSocket connections

## 🔧 Edge Function Deployment (Required)

After Railway deployment, you must update the edge function:

1. Go to: https://app.supabase.com/project/jfjxamnnmsleiozzuccj/functions
2. Click on `therapy-portal-operations`
3. Click "Edit"
4. Update line 186: Change `.eq('user_id', user.id)` to `.eq('id', user.id)`
5. Click "Deploy"

## 📊 What's Included in This Deployment

### Core Features ✅
- User registration and authentication
- Couple management with pair codes
- Assessment system (174 questions)
- Coach portal
- Spiritual insights collection
- Messaging system
- Privacy consent management

### Configuration Files ✅
- `railway.json` - Railway deployment config
- `.env.example` - Environment template with production URLs
- `package.json` - Production build scripts
- `vite.config.ts` - Optimized build settings

### Security ✅
- Database credentials in `.env.local` (not in git)
- RLS policies active
- Secure authentication flow
- CORS properly configured

## 🎯 Post-Deployment Testing

Once deployed, test these critical paths:

1. **Registration Flow**
   - Navigate to `/register`
   - Create new account
   - Should redirect to dashboard

2. **Authentication**
   - Sign in/out
   - Session persistence
   - Password reset

3. **Core Features**
   - Couple creation
   - Assessment access
   - Coach dashboard

## 📈 Monitoring

Railway provides:
- Deployment logs
- Application metrics
- Health check status
- Resource usage

Access at: https://railway.app/project/[your-project-id]

## 🆘 Troubleshooting

### If registration shows "unexpected error"
- Deploy the edge function fix (see above)
- Check Supabase function logs

### If build fails
- Check Node version (requires 18+)
- Verify all dependencies in package.json
- Check Railway build logs

### If app doesn't start
- Verify environment variables are set
- Check start command: `npm run start:prod`
- Review application logs

## 🎉 Success Indicators

Your deployment is successful when:
- ✅ Railway shows "Deployed" status
- ✅ Health checks are passing
- ✅ Application loads at provided URL
- ✅ Users can register and sign in
- ✅ No console errors in production

## 📝 Important URLs

- **Production App**: [Will be provided by Railway]
- **Supabase Dashboard**: https://app.supabase.com/project/jfjxamnnmsleiozzuccj
- **Edge Functions**: https://app.supabase.com/project/jfjxamnnmsleiozzuccj/functions
- **Database**: https://app.supabase.com/project/jfjxamnnmsleiozzuccj/editor

---

*Ready for deployment! Just push to GitHub and connect to Railway.*