# HeartConnect Production Deployment Guide

## 🚀 Deployment on Railway.com

This guide provides step-by-step instructions for deploying HeartConnect to Railway.

### Prerequisites

1. **Railway Account**: Sign up at [railway.app](https://railway.app)
2. **GitHub Repository**: Ensure your code is pushed to GitHub
3. **Supabase Project**: Set up at [supabase.com](https://supabase.com)

### Step 1: Create Railway Project

1. Log in to Railway Dashboard
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your HeartConnect repository
5. Select the `main` branch

### Step 2: Configure Environment Variables

In Railway project settings, add these environment variables:

#### Required Variables

```bash
# Supabase Configuration (REQUIRED)
VITE_SUPABASE_URL=https://jfjxamnnmsleiozzuccj.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Application Settings
NODE_ENV=production
VITE_APP_NAME=HeartConnect
VITE_APP_URL=https://your-app.railway.app

# Port (Railway provides this automatically)
PORT=${{PORT}}
```

#### Optional Variables (if using these features)

```bash
# Email Service (if using contact forms)
RESEND_API_KEY=re_xxxxx

# Analytics (if tracking usage)
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX

# Error Tracking (if using Sentry)
VITE_SENTRY_DSN=https://xxx@sentry.io/xxx
```

### Step 3: Deploy

1. Railway will automatically detect the configuration files:
   - `railway.json` - Railway-specific configuration
   - `nixpacks.toml` - Build configuration
   - `package.json` - Node.js dependencies

2. The deployment process will:
   - Install dependencies: `npm ci`
   - Build the application: `npm run build`
   - Start the server: `npm run start:prod`

3. Monitor the deployment logs in Railway dashboard

### Step 4: Domain Configuration

1. In Railway project settings, go to "Settings" → "Domains"
2. Either use the provided Railway domain or add a custom domain
3. For custom domains:
   - Add CNAME record pointing to Railway's domain
   - Enable HTTPS (automatic with Railway)

### Step 5: Health Checks

Railway will automatically monitor your application:
- Health check endpoint: `/` (configured in railway.json)
- Restart policy: ON_FAILURE with 3 retries
- Monitoring interval: Every 5 minutes

## 🔧 Build Configuration

### Nixpacks Configuration

The `nixpacks.toml` file ensures consistent builds:
- Node.js 18.x
- npm 9.x
- Production dependencies installed
- TypeScript compilation
- Vite production build

### Vite Production Optimizations

The `vite.config.ts` includes:
- Code splitting for better loading performance
- Terser minification with console removal
- Vendor chunk optimization
- Disabled source maps for security

### Package Scripts

- `npm run build` - Builds for production
- `npm run start:prod` - Starts production server
- `npm run preview` - Preview production build locally

## 🔒 Security Considerations

1. **Environment Variables**: Never commit `.env` files
2. **API Keys**: Use Railway's environment variable management
3. **CORS**: Configure in Supabase dashboard for your Railway domain
4. **RLS Policies**: Ensure Supabase Row Level Security is enabled

## 📊 Monitoring

### Application Logs
- View in Railway dashboard under "Deployments" → "Logs"
- Filter by deployment, service, or time range

### Performance Metrics
- Monitor build times and deployment success rate
- Check memory and CPU usage in Railway metrics

### Error Tracking (Optional)
If using Sentry:
1. Add `VITE_SENTRY_DSN` environment variable
2. Errors will be automatically reported to Sentry dashboard

## 🔄 Continuous Deployment

Railway automatically deploys when:
1. Changes are pushed to the connected GitHub branch
2. Pull requests are merged (if configured)
3. Manual redeploy triggered in dashboard

### Rollback Strategy

If deployment fails:
1. Railway automatically attempts 3 retries
2. Previous successful deployment remains active
3. Manual rollback available in deployment history

## 📝 Troubleshooting

### Common Issues

1. **Build Failures**
   - Check Node version compatibility
   - Verify all dependencies in package.json
   - Review TypeScript errors in build logs

2. **Runtime Errors**
   - Verify environment variables are set correctly
   - Check Supabase connection and API keys
   - Review application logs for specific errors

3. **Performance Issues**
   - Monitor memory usage (should be under 512MB)
   - Check for memory leaks in long-running processes
   - Review bundle size and optimize if needed

### Debug Mode

For debugging production issues:
1. Temporarily set `VITE_DEBUG_MODE=true` in environment variables
2. Check application logs for detailed output
3. Remember to disable after debugging

## 📞 Support

- Railway Documentation: [docs.railway.app](https://docs.railway.app)
- Railway Discord: [discord.gg/railway](https://discord.gg/railway)
- Supabase Documentation: [supabase.com/docs](https://supabase.com/docs)

## ✅ Pre-Deployment Checklist

- [ ] All environment variables configured in Railway
- [ ] Supabase project created and RLS policies enabled
- [ ] GitHub repository connected to Railway
- [ ] Custom domain configured (optional)
- [ ] Health checks passing
- [ ] Test deployment successful
- [ ] Production build optimizations verified
- [ ] Security headers configured
- [ ] Monitoring and alerting set up

## 🎉 Post-Deployment

1. Verify application is accessible at Railway URL
2. Test critical user flows:
   - User registration/login
   - Assessment completion
   - Dashboard access
3. Monitor logs for any errors
4. Set up alerts for critical issues
5. Document deployment date and version