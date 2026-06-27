# 🚂 Railway Deployment Fix Guide

## ❌ Error Fixed: `undefined variable 'npm-9_x'`

The Nixpacks builder was trying to use a non-existent npm package. This has been fixed.

---

## ✅ Files Created/Updated for Railway

### 1. **nixpacks.toml** (Main configuration)
```toml
[phases.setup]
nixPkgs = ["nodejs-18_x"]

[phases.install]
cmds = ["npm install --legacy-peer-deps"]

[phases.build]
cmds = ["npm run build"]

[start]
cmd = "npm run start"
```

### 2. **.node-version** (Specifies Node.js version)
```
18.20.0
```

### 3. **.nvmrc** (Node version for nvm)
```
18.20.0
```

### 4. **railway.toml** (Railway-specific config)
```toml
[build]
builder = "nixpacks"

[deploy]
startCommand = "npm run start"
healthcheckPath = "/"
healthcheckTimeout = 100
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 10
```

### 5. **railway.json** (Alternative config)
```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "numReplicas": 1,
    "startCommand": "npm run preview",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

---

## 📝 Environment Variables for Railway

Add these in Railway dashboard → Variables:

```bash
# Required - From your Supabase project
VITE_SUPABASE_URL=https://jfjxamnnmsleiozzuccj.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4

# Optional - Only if using server-side functions
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
RESEND_API_KEY=your_resend_key

# Application settings
VITE_APP_NAME=HeartConnect Therapy Portal
VITE_APP_URL=https://your-app.railway.app

# Port (Railway sets this automatically)
PORT=3000
```

---

## 🚀 Deployment Steps

### 1. **Commit the configuration files:**
```bash
git add nixpacks.toml railway.toml railway.json .node-version .nvmrc
git commit -m "Fix Railway deployment - resolve npm-9_x error"
git push
```

### 2. **In Railway Dashboard:**
1. Go to your project
2. Click "Settings" → "Environment"
3. Add the environment variables above
4. Click "Deploy" → "Deploy Now"

### 3. **Alternative: Deploy via CLI**
```bash
# Install Railway CLI if needed
npm install -g @railway/cli

# Login to Railway
railway login

# Link your project
railway link

# Deploy
railway up
```

---

## 🔍 Troubleshooting

### If deployment still fails:

**Option 1: Use Dockerfile instead**
Create a `Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --legacy-peer-deps

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "run", "start"]
```

**Option 2: Simpler nixpacks.toml**
```toml
[phases.setup]
nixPkgs = ["nodejs"]

[phases.install]
cmds = ["npm install"]

[phases.build]
cmds = ["npm run build"]

[start]
cmd = "npm run start"
```

**Option 3: Use buildpacks**
Create `project.toml`:
```toml
[build]
exclude = ["*.md", "tests/**", "docs/**"]

[[build.env]]
name = "NODE_VERSION"
value = "18"
```

---

## ✅ What Changed

1. **Removed `npm-9_x`** - This package doesn't exist in Nixpacks
2. **Simplified to just `nodejs-18_x`** - Node.js includes npm
3. **Added version files** - `.node-version` and `.nvmrc` for clarity
4. **Used `npm install`** instead of `npm ci` for better compatibility
5. **Added `--legacy-peer-deps`** flag to handle dependency conflicts

---

## 📊 Expected Result

After these changes, Railway should:
1. ✅ Successfully build with Node.js 18
2. ✅ Install all dependencies
3. ✅ Build the production bundle
4. ✅ Start the server on the assigned port
5. ✅ Pass health checks and be accessible

---

## 🔗 Useful Links

- [Railway Nixpacks Docs](https://nixpacks.com/docs/providers/node)
- [Railway Configuration](https://docs.railway.app/deploy/config-as-code)
- [Node.js on Railway](https://docs.railway.app/guides/node)

---

*Last Updated: August 28, 2025*