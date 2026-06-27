# 🔐 HeartConnect Environment Setup Guide

## 🚨 Security First Approach

This guide ensures **NO hardcoded credentials** in your codebase and proper environment variable management.

## 📋 Quick Setup Steps

### 1. Environment File Setup
```bash
# Copy the template
cp .env.example .env

# Edit with your actual credentials
nano .env  # or use your preferred editor
```

### 2. Required Environment Variables

Fill in these **REQUIRED** variables in your `.env` file:

```env
# ========================================
# SUPABASE CONFIGURATION (REQUIRED)
# ========================================
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_actual_anon_key_here

# ========================================
# APPLICATION CONFIGURATION
# ========================================
VITE_APP_NAME=HeartConnect Therapy Portal
VITE_APP_URL=https://your-domain.com
VITE_MARKETING_PORTAL_URL=https://marketing.your-domain.com
VITE_EMAIL_SERVICE_URL=https://your-project.supabase.co/functions/v1/send-contact-email
```

### 3. Get Your Supabase Credentials

1. **Go to**: [Supabase Dashboard](https://app.supabase.com)
2. **Select your project**
3. **Navigate to**: Settings → API
4. **Copy**:
   - Project URL → `VITE_SUPABASE_URL`
   - Anon/Public key → `VITE_SUPABASE_ANON_KEY`

## 🔒 Security Best Practices

### ✅ DO
- Use environment variables for ALL credentials
- Keep `.env` file in `.gitignore` (already configured)
- Use different credentials for development/staging/production
- Regularly rotate API keys and secrets
- Only expose client-safe variables with `VITE_` prefix

### ❌ DON'T
- Hardcode credentials in source code
- Commit `.env` files to version control
- Share credentials in chat/email/documentation
- Use production credentials in development
- Expose service role keys to client-side code

## 📂 Environment Files Structure

```
├── .env                    # Your actual credentials (NEVER commit)
├── .env.example           # Template without real credentials (safe to commit)
├── .env.local             # Local overrides (optional, not committed)
├── .env.production        # Production config (deploy only)
└── .env.development       # Development config (optional)
```

## 🧪 Testing the Configuration

### Verify Environment Loading
```bash
# Start the development server
npm run dev

# Check that no hardcoded credentials appear in browser console
# All config should load from environment variables
```

### Check Browser Network Tab
1. Open DevTools → Network
2. Verify all requests use URLs from environment variables
3. Ensure no credentials appear in request headers/URLs

## 🚀 Deployment Considerations

### Development
- Use development database for testing
- Enable debug logging if needed
- Use localhost URLs for local services

### Staging
- Use staging database (separate from production)
- Mirror production configuration
- Test with production-like data

### Production
- Use production database credentials
- Disable debug logging
- Use HTTPS for all endpoints
- Enable error monitoring (Sentry, etc.)

## 🔧 Environment Variable Types

### Client-Side Variables (`VITE_` prefix)
These are **exposed to the browser** - only put public information:
```env
VITE_SUPABASE_URL=https://project.supabase.co          # OK - Public endpoint
VITE_SUPABASE_ANON_KEY=eyJ...                          # OK - Designed for browser
VITE_APP_NAME=HeartConnect                             # OK - Public app name
```

### Server-Side Variables (NO prefix)
These are **server-only** - never exposed to browser:
```env
SUPABASE_SERVICE_ROLE_KEY=eyJ...                       # SECRET - Server only
DATABASE_PASSWORD=secret123                            # SECRET - Server only
JWT_SECRET=random_secret_key                           # SECRET - Server only
```

## 🛠️ Troubleshooting

### Problem: "supabaseUrl is required" Error
**Solution**: Ensure `.env` file exists and contains `VITE_SUPABASE_URL`

### Problem: Database Connection Failed  
**Solution**: 
1. Check `VITE_SUPABASE_URL` is correct
2. Verify `VITE_SUPABASE_ANON_KEY` is valid
3. Restart development server after changes

### Problem: Environment Variables Not Loading
**Solution**:
1. Restart development server
2. Check variable names have correct `VITE_` prefix for client-side
3. Verify no spaces around `=` in `.env` file

### Problem: Testing Interface Shows "No Data"
**Solution**:
1. Verify database credentials in `.env`
2. Check that database migration was applied
3. Ensure RLS policies allow data access

## 📋 Environment Checklist

Before deploying, ensure:
- [ ] `.env` file contains all required variables
- [ ] No hardcoded credentials in source code  
- [ ] `.env` is in `.gitignore` (not committed)
- [ ] Production uses separate database
- [ ] All URLs use HTTPS in production
- [ ] Service role keys are server-side only
- [ ] Regular credential rotation schedule set up

## 🎯 Current Configuration Status

✅ **Secure Configuration**: No hardcoded credentials in codebase  
✅ **Environment Variables**: All credentials loaded from `.env` file  
✅ **Git Security**: `.env` file excluded from version control  
✅ **Template Available**: `.env.example` provides secure template  
✅ **Type Safety**: Configuration validates required variables  

## 📞 Support

If you encounter issues:
1. Check this guide first
2. Verify your `.env` file matches the template
3. Ensure development server was restarted after changes
4. Check browser console for configuration errors

---

**Remember: Security is not optional - always use environment variables for credentials! 🔐**