# 🚀 HeartConnect Production Deployment Guide

## 📁 Repository Structure for Production

### ✅ FILES TO INCLUDE (Check into Repository)

#### Core Application Files
```
✓ src/                    # All React components and application logic
✓ public/                 # Static assets (images, logos)
✓ supabase/
  ✓ migrations/          # Database migration files (CRITICAL)
  ✓ functions/           # Edge functions
  ✓ config.toml          # Supabase configuration
✓ docs/                   # Documentation files
✓ tests/                  # Test suites
✓ ml-training/            # Machine learning models and training code
```

#### Configuration Files
```
✓ package.json            # Dependencies and scripts
✓ package-lock.json       # Locked dependency versions
✓ tsconfig.json           # TypeScript configuration
✓ tsconfig.app.json       # App-specific TypeScript config
✓ tsconfig.node.json      # Node TypeScript config
✓ vite.config.ts          # Vite build configuration
✓ tailwind.config.js      # Tailwind CSS configuration
✓ postcss.config.js       # PostCSS configuration
✓ eslint.config.js        # ESLint rules
✓ jest.config.js          # Jest test configuration
✓ playwright.config.ts    # E2E test configuration
✓ railway.toml            # Railway deployment config (if using Railway)
```

#### Documentation Files
```
✓ README.md               # Project overview
✓ CLAUDE.md               # AI assistant reference
✓ AGENTS.md               # Agent architecture
✓ MARKETING_PLAN.md       # Marketing strategy
✓ PROJECT-STATUS.md       # Current project status
```

#### Essential Scripts
```
✓ scripts/                # Utility scripts for deployment
✓ index.html              # Main HTML entry point
```

---

### ❌ FILES TO EXCLUDE (Add to .gitignore)

#### Build & Dependencies
```
✗ node_modules/           # NPM packages (auto-installed)
✗ dist/                   # Build output
✗ coverage/               # Test coverage reports
✗ .env                    # Environment variables (NEVER commit!)
✗ .env.local              # Local environment variables
```

#### Claude/AI Development Files
```
✗ .claude/                # Claude-specific settings
✗ claude-flow*            # Claude Flow files
✗ memory/                 # Memory store files
✗ coordination/           # Coordination files
✗ .mcp.json              # MCP configuration
✗ .swarm/                # Swarm files
✗ .hive-mind/            # Hive mind files
```

#### Temporary & Generated Files
```
✗ *.log                   # Log files
✗ *.db                    # Database files
✗ *.sqlite                # SQLite files
✗ .DS_Store               # macOS files
✗ *.local                 # Local configuration
✗ phase*.sh.bak*          # Backup files
✗ *-report.json           # Generated reports
```

#### Development-Only Files
```
✗ phase*.sh               # Phase implementation scripts
✗ implement-*.js          # Implementation scripts
✗ execute-*.sh            # Execution scripts
✗ test-*.js               # Test scripts
✗ verify-*.js             # Verification scripts
✗ dump-*.mjs              # Dump scripts
✗ probe-*.mjs             # Probe scripts
```

#### IDE Files
```
✗ .vscode/                # VS Code settings (except extensions.json)
✗ .idea/                  # IntelliJ IDEA settings
✗ *.suo, *.ntvs*, *.njsproj, *.sln  # Visual Studio files
```

---

## 📝 Updated .gitignore File

```gitignore
# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

# Dependencies
node_modules/
.pnp
.pnp.js

# Production build
dist/
dist-ssr/
build/

# Testing
coverage/
*.lcov
.nyc_output

# Environment Variables - CRITICAL!
.env
.env.local
.env.production.local
.env.development.local
.env.test.local
*.local

# Editor directories and files
.vscode/*
!.vscode/extensions.json
!.vscode/settings.json
.idea/
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?
*~

# Claude/AI Development Files
.claude/
.mcp.json
claude-flow*
.swarm/
.hive-mind/
memory/claude-flow-data.json
memory/sessions/*
!memory/sessions/README.md
memory/agents/*
!memory/agents/README.md
memory/memory-store.json
coordination/memory_bank/*
coordination/subtasks/*
coordination/orchestration/*
hive-mind-prompt-*.txt

# Database files
*.db
*.db-journal
*.db-wal
*.sqlite
*.sqlite-journal
*.sqlite-wal

# Temporary files
*.tmp
*.temp
*.bak
*.bak2
*.backup
*~
.cache/

# Development scripts (not needed in production)
phase*.sh
phase*.sh.bak*
implement-*.js
execute-*.sh
test-*.js
verify-*.js
dump-*.mjs
probe-*.mjs
inspect-*.mjs
apply-*.js
run-*.sh
*-report.json

# OS files
Thumbs.db
.DS_Store
.AppleDouble
.LSOverride
Icon
._*

# Package files
*.7z
*.dmg
*.gz
*.iso
*.jar
*.rar
*.tar
*.zip

# Supabase local development
supabase/.branches
supabase/.temp
```

---

## 🚀 Deployment Checklist

### Before Committing to Repository:

1. **Environment Variables**
   - [ ] Create `.env.example` with variable names (no values!)
   - [ ] Document all required environment variables
   - [ ] Never commit actual `.env` files

2. **Database Migrations**
   - [ ] Keep only essential migration files (7 files)
   - [ ] Remove redundant migrations
   - [ ] Test migration order

3. **Clean Up**
   - [ ] Remove all `phase*.sh` scripts
   - [ ] Remove backup files (`*.bak`, `*.bak2`)
   - [ ] Remove generated reports (`*-report.json`)
   - [ ] Remove test/debug scripts

4. **Documentation**
   - [ ] Update README.md with deployment instructions
   - [ ] Include environment variable documentation
   - [ ] Add database setup instructions

5. **Security Check**
   - [ ] No API keys in code
   - [ ] No hardcoded credentials
   - [ ] No sensitive URLs
   - [ ] No personal data

---

## 📦 Repository Size Optimization

### Current Folder Sizes (Approximate):
- `node_modules/`: ~500MB (excluded)
- `src/`: ~5MB (included)
- `public/`: ~2MB (included)
- `docs/`: ~1MB (included)
- `tests/`: ~3MB (included)
- `supabase/`: ~500KB (included)

### Final Repository Size: ~12-15MB (without node_modules)

---

## 🔧 Production Environment Variables

Create a `.env.example` file:

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key

# OpenAI Configuration (for Acharya chatbot)
OPENAI_API_KEY=your_openai_key

# Email Service (Resend)
RESEND_API_KEY=your_resend_key

# Production Domain
VITE_APP_URL=https://yourdomain.com

# Analytics (optional)
VITE_GA_TRACKING_ID=your_google_analytics_id
```

---

## 🎯 Clean Repository Commands

```bash
# Remove all backup files
find . -name "*.bak*" -type f -delete

# Remove all phase scripts
rm -f phase*.sh

# Remove implementation scripts
rm -f implement-*.js execute-*.sh verify-*.js

# Remove test scripts (keep tests/ folder)
rm -f test-*.js dump-*.mjs probe-*.mjs

# Remove generated reports
rm -f *-report.json

# Remove Claude Flow files
rm -rf .claude/ claude-flow* memory/ coordination/

# Clean git cache (if files were previously tracked)
git rm -r --cached node_modules/
git rm -r --cached dist/
git rm -r --cached coverage/
git rm -r --cached .env
git rm -r --cached .claude/
git rm -r --cached memory/
git rm -r --cached coordination/
```

---

## ✅ Final Repository Structure

```
HeartConnect/
├── src/                  # Application source code
├── public/               # Static assets
├── supabase/            # Database and backend
│   ├── migrations/      # SQL migrations
│   └── functions/       # Edge functions
├── docs/                # Documentation
├── tests/               # Test suites
├── ml-training/         # ML models
├── scripts/             # Utility scripts
├── package.json         # Dependencies
├── README.md            # Project overview
├── .gitignore           # Git ignore rules
└── .env.example         # Environment template
```

---

## 🔒 Security Reminders

1. **NEVER commit `.env` files**
2. **Use environment variables for all sensitive data**
3. **Review code for hardcoded secrets before pushing**
4. **Use GitHub Secrets for CI/CD pipelines**
5. **Enable branch protection on main/master**

---

*Last Updated: August 2025*
*Ready for Production Deployment*