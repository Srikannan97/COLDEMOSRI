# 📋 HeartConnect Git Check-in Guide

## 🚦 Quick Reference: What to Commit vs Ignore

### ✅ **FILES TO COMMIT** (Safe for GitHub)

#### **Core Application Files**
- ✅ `src/**/*.tsx` (except *-debug.tsx, *-temp.tsx, Test.tsx)
- ✅ `src/**/*.ts` (except test-*.ts, debug-*.ts)
- ✅ `src/**/*.css`
- ✅ `public/` (all public assets)

#### **Configuration Files** (WITHOUT SECRETS)
- ✅ `package.json`
- ✅ `package-lock.json` 
- ✅ `tsconfig.json`
- ✅ `vite.config.ts`
- ✅ `tailwind.config.js`
- ✅ `postcss.config.js`
- ✅ `.eslintrc.json`
- ✅ `.prettierrc`

#### **Documentation**
- ✅ `README.md`
- ✅ `LICENSE`
- ✅ `CLAUDE.md`
- ✅ `AGENTS.md`
- ✅ `GIT_CHECKIN_GUIDE.md` (this file)

#### **Supabase Structure** (NO SECRETS)
- ✅ `supabase/migrations/*.sql`
- ✅ `supabase/functions/*/index.ts` (main function files)
- ✅ `supabase/config.toml` (if no secrets)

### ❌ **FILES TO NEVER COMMIT** (Security Risk or Development-Only)

#### **CRITICAL - SECURITY FILES**
- ❌ `.env` (CONTAINS API KEYS!)
- ❌ `.env.local`
- ❌ `.env.production`
- ❌ `*.pem`, `*.key`, `*.crt` (certificates)

#### **Development/Test Files**
- ❌ `test-logger-integration.js`
- ❌ `DEVELOPMENT_LOGGING.md`
- ❌ `App-simple.tsx`
- ❌ `App-debug.tsx`
- ❌ `App-progressive.tsx`
- ❌ `Test.tsx`

#### **Generated/Installed Files**
- ❌ `node_modules/`
- ❌ `dist/`
- ❌ `coverage/`
- ❌ `.vite/`

#### **Database Files**
- ❌ `*.sql` (database dumps)
- ❌ `*.db`
- ❌ `migrations_backup/`

#### **Temporary Files**
- ❌ `*.log`
- ❌ `*.tmp`
- ❌ `*.bak`
- ❌ `*~`

## 🔍 **How to Check What Will Be Committed**

### **1. Check Git Status**
```bash
git status
```
- **Green files** = staged for commit
- **Red files** = modified but not staged
- **Untracked files** = not in git yet

### **2. Check What's Ignored**
```bash
git check-ignore -v filename
```
This shows if a file is ignored and which .gitignore rule applies

### **3. List All Files That Would Be Committed**
```bash
git ls-files
```

### **4. See What's Actually Staged**
```bash
git diff --cached --name-only
```

## 🛡️ **Pre-Commit Checklist**

Before EVERY commit, verify:

- [ ] **No .env file is staged** 
  ```bash
  git diff --cached --name-only | grep -E "\.env"
  ```
  Should return NOTHING

- [ ] **No test/debug files**
  ```bash
  git diff --cached --name-only | grep -E "(test-|debug-|-temp\.)"
  ```
  Should return NOTHING

- [ ] **No sensitive data in files**
  ```bash
  git diff --cached | grep -E "(SECRET|KEY|TOKEN|PASSWORD)"
  ```
  Review any matches carefully

- [ ] **No large files**
  ```bash
  find . -type f -size +10M | grep -v node_modules
  ```

## 🎯 **GitHub Desktop Application**

In GitHub Desktop, you'll see:

### **Files to INCLUDE** (✅ Check these):
- Blue "M" = Modified application files (src/components/*, etc.)
- Green "+" = New application files
- Files in `src/`, `public/`, documentation

### **Files to EXCLUDE** (⚠️ Uncheck these):
- `.env` or any `.env.*` files
- Files starting with `test-`, `debug-`, `phase-`
- Files ending with `.tmp`, `.bak`, `.log`
- Any file showing passwords/keys in the diff

### **Already Ignored** (Won't appear):
- `node_modules/`
- `dist/`
- Files listed in .gitignore

## 📝 **Example Commit Process**

1. **Review changes:**
   ```bash
   git status
   git diff
   ```

2. **Add only production files:**
   ```bash
   # Add specific files
   git add src/components/MyComponent.tsx
   git add README.md
   
   # OR add all and remove sensitive
   git add .
   git reset .env
   git reset test-*.js
   ```

3. **Verify staged files:**
   ```bash
   git diff --cached --name-only
   ```

4. **Commit with clear message:**
   ```bash
   git commit -m "feat: add user authentication flow"
   ```

## 🚨 **Emergency: If You Accidentally Commit Sensitive Files**

**If you committed .env but haven't pushed:**
```bash
git reset --soft HEAD~1
git reset .env
git commit -m "your message"
```

**If you already pushed .env:**
1. **IMMEDIATELY** change all API keys/secrets
2. Remove from history:
   ```bash
   git filter-branch --tree-filter 'rm -f .env' HEAD
   git push --force
   ```
3. Contact team about the security breach

## 📂 **Project Structure for Git**

```
HeartConnect/
├── src/                    ✅ COMMIT (except test/debug files)
│   ├── components/         ✅ COMMIT
│   ├── contexts/          ✅ COMMIT
│   ├── hooks/             ✅ COMMIT
│   ├── lib/               ✅ COMMIT
│   ├── types/             ✅ COMMIT
│   └── test-*.ts          ❌ DON'T COMMIT
├── public/                ✅ COMMIT
├── supabase/
│   ├── migrations/        ✅ COMMIT
│   └── functions/         ✅ COMMIT (main files only)
├── .env                   ❌ NEVER COMMIT
├── .env.example           ✅ COMMIT (template only)
├── package.json           ✅ COMMIT
├── README.md              ✅ COMMIT
├── node_modules/          ❌ DON'T COMMIT (auto-ignored)
└── dist/                  ❌ DON'T COMMIT (auto-ignored)
```

## 💡 **Pro Tips**

1. **Create .env.example** with dummy values:
   ```bash
   cp .env .env.example
   # Edit .env.example to replace real values with placeholders
   ```

2. **Use git stash for temporary changes:**
   ```bash
   git stash push -m "development debugging code"
   ```

3. **Check file size before committing:**
   ```bash
   git ls-files | xargs du -sh | sort -h
   ```

4. **Use branches for experiments:**
   ```bash
   git checkout -b feature/experiment
   # Work on experimental code
   # Only merge cleaned production code to main
   ```

## ✅ **Final Verification Script**

Create this as `check-commit.sh`:
```bash
#!/bin/bash
echo "🔍 Checking for sensitive files..."

# Check for .env files
if git diff --cached --name-only | grep -q "\.env"; then
    echo "❌ ERROR: .env file is staged!"
    exit 1
fi

# Check for test files
if git diff --cached --name-only | grep -qE "(test-|debug-|-temp\.)"; then
    echo "⚠️  WARNING: Test/debug files are staged"
fi

# Check for large files
large_files=$(git diff --cached --name-only | xargs -I {} find {} -size +10M 2>/dev/null)
if [ ! -z "$large_files" ]; then
    echo "⚠️  WARNING: Large files detected: $large_files"
fi

echo "✅ Pre-commit check passed!"
```

Remember: **When in doubt, DON'T commit it!** It's better to exclude a file and add it later than to accidentally expose sensitive data.