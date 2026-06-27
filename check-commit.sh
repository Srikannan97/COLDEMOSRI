#!/bin/bash

# ================================================================
# HeartConnect Pre-Commit Safety Check
# ================================================================
# Run this before every commit to ensure no sensitive files are staged

echo "🔍 HeartConnect Pre-Commit Safety Check"
echo "========================================"

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Track if we have any issues
HAS_ERRORS=0
HAS_WARNINGS=0

# 1. Check for .env files
echo -n "Checking for .env files... "
if git diff --cached --name-only | grep -qE "^\.env($|\.)" ; then
    echo -e "${RED}❌ CRITICAL ERROR!${NC}"
    echo -e "${RED}   Found .env file(s) staged for commit:${NC}"
    git diff --cached --name-only | grep -E "^\.env($|\.)"
    HAS_ERRORS=1
else
    echo -e "${GREEN}✅ Clean${NC}"
fi

# 2. Check for API keys and secrets in file contents
echo -n "Scanning for exposed secrets... "
SECRETS=$(git diff --cached | grep -E "(SUPABASE_URL|SUPABASE_ANON_KEY|API_KEY|SECRET|PASSWORD|TOKEN)" | grep -v "YOUR_" | grep -v "example" | grep -v "\.example")
if [ ! -z "$SECRETS" ]; then
    echo -e "${RED}❌ CRITICAL ERROR!${NC}"
    echo -e "${RED}   Found potential secrets in staged files${NC}"
    echo "$SECRETS" | head -5
    HAS_ERRORS=1
else
    echo -e "${GREEN}✅ Clean${NC}"
fi

# 3. Check for test/debug files
echo -n "Checking for test/debug files... "
TEST_FILES=$(git diff --cached --name-only | grep -E "(test-.*\.(js|ts|tsx)|debug-.*\.(js|ts|tsx)|-temp\.|App-(simple|debug|progressive)\.tsx|Test\.tsx|DEVELOPMENT_LOGGING\.md)")
if [ ! -z "$TEST_FILES" ]; then
    echo -e "${YELLOW}⚠️  Warning${NC}"
    echo -e "${YELLOW}   Found development/test files:${NC}"
    echo "$TEST_FILES"
    HAS_WARNINGS=1
else
    echo -e "${GREEN}✅ Clean${NC}"
fi

# 4. Check for backup files
echo -n "Checking for backup files... "
BACKUP_FILES=$(git diff --cached --name-only | grep -E "\.(bak|backup|tmp|temp|old)$|~$")
if [ ! -z "$BACKUP_FILES" ]; then
    echo -e "${YELLOW}⚠️  Warning${NC}"
    echo -e "${YELLOW}   Found backup/temporary files:${NC}"
    echo "$BACKUP_FILES"
    HAS_WARNINGS=1
else
    echo -e "${GREEN}✅ Clean${NC}"
fi

# 5. Check for large files (>10MB)
echo -n "Checking for large files... "
LARGE_FILES=""
for file in $(git diff --cached --name-only); do
    if [ -f "$file" ]; then
        SIZE=$(stat -f%z "$file" 2>/dev/null || stat -c%s "$file" 2>/dev/null)
        if [ "$SIZE" -gt 10485760 ]; then
            SIZE_MB=$((SIZE / 1048576))
            LARGE_FILES="${LARGE_FILES}${file} (${SIZE_MB}MB)\n"
        fi
    fi
done
if [ ! -z "$LARGE_FILES" ]; then
    echo -e "${YELLOW}⚠️  Warning${NC}"
    echo -e "${YELLOW}   Found large files:${NC}"
    echo -e "$LARGE_FILES"
    HAS_WARNINGS=1
else
    echo -e "${GREEN}✅ Clean${NC}"
fi

# 6. Check for SQL dump files
echo -n "Checking for database dumps... "
if git diff --cached --name-only | grep -qE "\.sql$" ; then
    echo -e "${YELLOW}⚠️  Warning${NC}"
    echo -e "${YELLOW}   Found SQL files - ensure these are migrations, not dumps:${NC}"
    git diff --cached --name-only | grep -E "\.sql$"
    HAS_WARNINGS=1
else
    echo -e "${GREEN}✅ Clean${NC}"
fi

# 7. List all staged files for review
echo ""
echo "📋 Files staged for commit:"
echo "=========================="
git diff --cached --name-only | head -20
TOTAL_FILES=$(git diff --cached --name-only | wc -l)
if [ "$TOTAL_FILES" -gt 20 ]; then
    echo "... and $((TOTAL_FILES - 20)) more files"
fi

# Final summary
echo ""
echo "========================================"
if [ "$HAS_ERRORS" -eq 1 ]; then
    echo -e "${RED}❌ COMMIT BLOCKED: Critical security issues found!${NC}"
    echo -e "${RED}   Remove sensitive files before committing.${NC}"
    echo ""
    echo "To unstage a file: git reset <filename>"
    echo "To unstage all:    git reset"
    exit 1
elif [ "$HAS_WARNINGS" -eq 1 ]; then
    echo -e "${YELLOW}⚠️  WARNINGS FOUND: Review before committing${NC}"
    echo ""
    echo "These files might not belong in the repository."
    echo "To continue anyway: git commit"
    echo "To unstage a file:  git reset <filename>"
    exit 0
else
    echo -e "${GREEN}✅ ALL CHECKS PASSED - Safe to commit!${NC}"
    echo ""
    echo "To commit: git commit -m \"your message\""
    exit 0
fi