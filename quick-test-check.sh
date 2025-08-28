#!/bin/bash

# Quick Test Health Check Script
# Runs a subset of tests to verify test suite health

echo "=========================================="
echo "HeartConnect Quick Test Health Check"
echo "=========================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

PASSED=0
FAILED=0

# Function to run test with timeout
run_test() {
    local name=$1
    local path=$2
    echo -ne "${YELLOW}Testing $name...${NC} "
    
    if timeout 10s npx jest "$path" --no-coverage --silent --forceExit > /dev/null 2>&1; then
        echo -e "${GREEN}✓ PASSED${NC}"
        ((PASSED++))
    else
        echo -e "${RED}✗ FAILED${NC}"
        ((FAILED++))
    fi
}

echo "Running quick health check on key test files..."
echo ""

# Test key files
run_test "Encryption" "tests/unit/encryption.test.ts"
run_test "Database Schema" "tests/unit/database-schema-fixed.test.ts"
run_test "Simple Test" "tests/unit/simple-test.test.ts"
run_test "Anonymous Messaging Fixed" "tests/unit/anonymous-messaging-fixed.test.ts"
run_test "Message Expiration" "tests/unit/message-expiration.test.ts"
run_test "Anonymous Routing" "tests/unit/anonymous-routing.test.ts"
run_test "WebSocket Integration" "tests/integration/websocket-realtime.test.ts"
run_test "Authentication Security" "tests/security/authentication-security.test.ts"
run_test "Certification Management" "tests/professional/certification-management.test.ts"

echo ""
echo "=========================================="
echo "QUICK CHECK SUMMARY"
echo "=========================================="
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ All quick checks passed!${NC}"
else
    echo -e "${YELLOW}⚠️ Some tests are failing. Run full regression for details.${NC}"
fi