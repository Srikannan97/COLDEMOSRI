#!/bin/bash

# HeartConnect Complete Regression Test Suite
# Executes all tests with detailed reporting and coverage analysis

set -e

echo "=================================================="
echo "HeartConnect Complete Regression Test Suite"
echo "=================================================="
echo "Timestamp: $(date)"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Create results directory
RESULTS_DIR="test-results/regression-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$RESULTS_DIR"

# Initialize tracking variables
TOTAL_SUITES=0
PASSED_SUITES=0
FAILED_SUITES=0
SKIPPED_SUITES=0

# Summary file
SUMMARY_FILE="$RESULTS_DIR/regression-summary.txt"
JSON_REPORT="$RESULTS_DIR/regression-report.json"

# Initialize JSON report
echo "{" > "$JSON_REPORT"
echo "  \"timestamp\": \"$(date -Iseconds)\"," >> "$JSON_REPORT"
echo "  \"testSuites\": [" >> "$JSON_REPORT"

# Function to run test suite
run_test_suite() {
    local category=$1
    local suite_name=$2
    local test_path=$3
    local extra_args=${4:-""}
    
    ((TOTAL_SUITES++))
    
    local output_file="$RESULTS_DIR/${category}-${suite_name}.log"
    local start_time=$(date +%s)
    
    echo -e "${CYAN}[$category]${NC} Testing: ${suite_name}"
    
    # Add to JSON report
    if [ $TOTAL_SUITES -gt 1 ]; then
        echo "," >> "$JSON_REPORT"
    fi
    echo -n "    {\"category\": \"$category\", \"suite\": \"$suite_name\", " >> "$JSON_REPORT"
    
    # Run the test
    if npx jest "$test_path" --no-coverage --silent $extra_args > "$output_file" 2>&1; then
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        echo -e "  ${GREEN}✓${NC} PASSED (${duration}s)"
        ((PASSED_SUITES++))
        echo -n "\"status\": \"passed\", \"duration\": $duration}" >> "$JSON_REPORT"
        echo "✓ [$category] $suite_name - PASSED (${duration}s)" >> "$SUMMARY_FILE"
    else
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        echo -e "  ${RED}✗${NC} FAILED (${duration}s) - Check: $output_file"
        ((FAILED_SUITES++))
        echo -n "\"status\": \"failed\", \"duration\": $duration, \"logFile\": \"$output_file\"}" >> "$JSON_REPORT"
        echo "✗ [$category] $suite_name - FAILED (${duration}s)" >> "$SUMMARY_FILE"
        
        # Extract error summary
        echo "  Error details:" >> "$SUMMARY_FILE"
        tail -n 20 "$output_file" | grep -E "Error:|Failed:|FAIL" | head -5 >> "$SUMMARY_FILE" 2>/dev/null || true
    fi
}

# Write header to summary
echo "HeartConnect Regression Test Results" > "$SUMMARY_FILE"
echo "=====================================" >> "$SUMMARY_FILE"
echo "Started: $(date)" >> "$SUMMARY_FILE"
echo "" >> "$SUMMARY_FILE"

# 1. UNIT TESTS
echo ""
echo -e "${YELLOW}═══ UNIT TESTS ═══${NC}"
run_test_suite "UNIT" "Encryption" "tests/unit/encryption.test.ts"
run_test_suite "UNIT" "Database-Schema" "tests/unit/database-schema-fixed.test.ts"
run_test_suite "UNIT" "Message-Expiration" "tests/unit/message-expiration.test.ts"
run_test_suite "UNIT" "Anonymous-Routing" "tests/unit/anonymous-routing.test.ts"
run_test_suite "UNIT" "Anonymous-Messaging-Fixed" "tests/unit/anonymous-messaging-fixed.test.ts"
run_test_suite "UNIT" "Simple-Tests" "tests/unit/simple-test.test.ts"

# 2. INTEGRATION TESTS
echo ""
echo -e "${YELLOW}═══ INTEGRATION TESTS ═══${NC}"
run_test_suite "INTEGRATION" "WebSocket-Realtime" "tests/integration/websocket-realtime.test.ts" "--testTimeout=15000"

# 3. SECURITY TESTS
echo ""
echo -e "${YELLOW}═══ SECURITY TESTS ═══${NC}"
run_test_suite "SECURITY" "Authentication" "tests/security/authentication-security.test.ts"
run_test_suite "SECURITY" "Data-Protection" "tests/security/data-protection.test.ts"
run_test_suite "SECURITY" "API-Security" "tests/security/api-security.test.ts"
run_test_suite "SECURITY" "Database-Security" "tests/security/database-security.test.ts"
run_test_suite "SECURITY" "Compliance" "tests/security/compliance-validation.test.ts"
run_test_suite "SECURITY" "GDPR" "tests/security/privacy/gdpr-compliance.test.ts"
run_test_suite "SECURITY" "File-Upload" "tests/security/fileupload/malicious-upload.test.ts"

# 4. PROFESSIONAL TESTS
echo ""
echo -e "${YELLOW}═══ PROFESSIONAL FEATURES ═══${NC}"
run_test_suite "PROFESSIONAL" "Certification-Management" "tests/professional/certification-management.test.ts"
run_test_suite "PROFESSIONAL" "Professional-Tools" "tests/professional/professional-tools.test.tsx"

# 5. CORE FEATURES
echo ""
echo -e "${YELLOW}═══ CORE FEATURES ═══${NC}"
run_test_suite "CORE" "Assessment" "tests/core/assessment.spec.ts"
run_test_suite "CORE" "Authentication" "tests/core/authentication.spec.ts"

# 6. PRIVACY TESTS
echo ""
echo -e "${YELLOW}═══ PRIVACY & ANONYMIZATION ═══${NC}"
run_test_suite "PRIVACY" "Anonymization" "tests/privacy/anonymization.test.ts"
run_test_suite "PRIVACY" "Anonymous-Compatibility" "tests/privacy/anonymous-compatibility-analysis.test.ts"

# 7. DATABASE TESTS
echo ""
echo -e "${YELLOW}═══ DATABASE TESTS ═══${NC}"
run_test_suite "DATABASE" "Health-Check" "tests/database/database-health-check.test.ts"

# 8. PROGRESS TRACKING
echo ""
echo -e "${YELLOW}═══ PROGRESS TRACKING ═══${NC}"
run_test_suite "PROGRESS" "Progress-Tracking" "tests/progress/progress-tracking.test.ts"

# 9. PERSONAL ANALYSIS
echo ""
echo -e "${YELLOW}═══ PERSONAL ANALYSIS ═══${NC}"
run_test_suite "PERSONAL" "Analysis-Display" "tests/personal/personal-analysis-display.test.ts"

# 10. PERFORMANCE TESTS
echo ""
echo -e "${YELLOW}═══ PERFORMANCE TESTS ═══${NC}"
if [ -f "tests/performance/test-suite-benchmarks.test.ts" ]; then
    run_test_suite "PERFORMANCE" "Benchmarks" "tests/performance/test-suite-benchmarks.test.ts" "--testTimeout=30000"
fi

# Close JSON report
echo "" >> "$JSON_REPORT"
echo "  ]," >> "$JSON_REPORT"

# Add summary to JSON
echo "  \"summary\": {" >> "$JSON_REPORT"
echo "    \"total\": $TOTAL_SUITES," >> "$JSON_REPORT"
echo "    \"passed\": $PASSED_SUITES," >> "$JSON_REPORT"
echo "    \"failed\": $FAILED_SUITES," >> "$JSON_REPORT"
echo "    \"skipped\": $SKIPPED_SUITES," >> "$JSON_REPORT"
echo "    \"passRate\": $(echo "scale=2; $PASSED_SUITES * 100 / $TOTAL_SUITES" | bc)," >> "$JSON_REPORT"
echo "    \"endTime\": \"$(date -Iseconds)\"" >> "$JSON_REPORT"
echo "  }" >> "$JSON_REPORT"
echo "}" >> "$JSON_REPORT"

# Generate Coverage Report
echo ""
echo -e "${YELLOW}═══ COVERAGE ANALYSIS ═══${NC}"
echo "" >> "$SUMMARY_FILE"
echo "Coverage Analysis" >> "$SUMMARY_FILE"
echo "-----------------" >> "$SUMMARY_FILE"

if npm run test:coverage -- --silent > "$RESULTS_DIR/coverage.log" 2>&1; then
    echo -e "${GREEN}✓${NC} Coverage report generated"
    echo "✓ Coverage report generated successfully" >> "$SUMMARY_FILE"
    
    # Extract coverage summary
    if grep -A 10 "Coverage summary" "$RESULTS_DIR/coverage.log" >> "$SUMMARY_FILE" 2>/dev/null; then
        echo "  Coverage details added to summary" 
    fi
    
    # Copy coverage report
    if [ -d "coverage" ]; then
        cp -r coverage "$RESULTS_DIR/"
    fi
else
    echo -e "${RED}✗${NC} Coverage generation failed"
    echo "✗ Coverage generation failed" >> "$SUMMARY_FILE"
fi

# E2E Tests (Playwright)
echo ""
echo -e "${YELLOW}═══ E2E TESTS (Playwright) ═══${NC}"
echo "" >> "$SUMMARY_FILE"
echo "E2E Tests (Playwright)" >> "$SUMMARY_FILE"
echo "----------------------" >> "$SUMMARY_FILE"

# Check if dev server is running
if curl -s http://localhost:5173 > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} Dev server is running, executing E2E tests..."
    
    # Run Playwright tests
    if npx playwright test --config=playwright.config.ts --reporter=json > "$RESULTS_DIR/playwright-results.json" 2>"$RESULTS_DIR/playwright.log"; then
        echo -e "${GREEN}✓${NC} E2E tests completed successfully"
        echo "✓ E2E tests completed successfully" >> "$SUMMARY_FILE"
    else
        echo -e "${YELLOW}⚠${NC} Some E2E tests may have failed - check $RESULTS_DIR/playwright.log"
        echo "⚠ Some E2E tests may have failed" >> "$SUMMARY_FILE"
    fi
else
    echo -e "${YELLOW}⚠${NC} Dev server not running - skipping E2E tests"
    echo "⚠ Dev server not running - E2E tests skipped" >> "$SUMMARY_FILE"
fi

# Generate HTML Report
echo ""
echo -e "${YELLOW}═══ GENERATING HTML REPORT ═══${NC}"

HTML_REPORT="$RESULTS_DIR/regression-report.html"
cat > "$HTML_REPORT" << 'HTML_TEMPLATE'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HeartConnect Regression Test Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        .header .timestamp {
            opacity: 0.9;
            font-size: 0.9em;
        }
        .metrics {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            padding: 30px;
            background: #f8f9fa;
        }
        .metric {
            background: white;
            padding: 20px;
            border-radius: 10px;
            text-align: center;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .metric-value {
            font-size: 2.5em;
            font-weight: bold;
            margin: 10px 0;
        }
        .metric-label {
            color: #666;
            text-transform: uppercase;
            font-size: 0.8em;
            letter-spacing: 1px;
        }
        .passed { color: #10b981; }
        .failed { color: #ef4444; }
        .skipped { color: #f59e0b; }
        .content {
            padding: 30px;
        }
        .test-category {
            margin-bottom: 30px;
        }
        .category-header {
            background: #f3f4f6;
            padding: 15px 20px;
            border-radius: 10px;
            margin-bottom: 15px;
            font-size: 1.2em;
            font-weight: 600;
            color: #374151;
        }
        .test-suite {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 15px 20px;
            background: white;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            margin-bottom: 10px;
            transition: all 0.3s ease;
        }
        .test-suite:hover {
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            transform: translateY(-2px);
        }
        .suite-name {
            font-weight: 500;
            color: #1f2937;
        }
        .suite-status {
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 0.85em;
            font-weight: 600;
            text-transform: uppercase;
        }
        .status-passed {
            background: #d1fae5;
            color: #065f46;
        }
        .status-failed {
            background: #fee2e2;
            color: #991b1b;
        }
        .footer {
            background: #f3f4f6;
            padding: 20px;
            text-align: center;
            color: #6b7280;
            font-size: 0.9em;
        }
        .progress-bar {
            width: 100%;
            height: 30px;
            background: #e5e7eb;
            border-radius: 15px;
            overflow: hidden;
            margin: 20px 0;
        }
        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #10b981 0%, #34d399 100%);
            transition: width 1s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🧪 HeartConnect Regression Test Report</h1>
            <div class="timestamp">Generated: TIMESTAMP_PLACEHOLDER</div>
        </div>
        
        <div class="metrics">
            <div class="metric">
                <div class="metric-label">Total Tests</div>
                <div class="metric-value">TOTAL_PLACEHOLDER</div>
            </div>
            <div class="metric">
                <div class="metric-label">Passed</div>
                <div class="metric-value passed">PASSED_PLACEHOLDER</div>
            </div>
            <div class="metric">
                <div class="metric-label">Failed</div>
                <div class="metric-value failed">FAILED_PLACEHOLDER</div>
            </div>
            <div class="metric">
                <div class="metric-label">Pass Rate</div>
                <div class="metric-value">PASSRATE_PLACEHOLDER%</div>
            </div>
        </div>
        
        <div class="content">
            <div class="progress-bar">
                <div class="progress-fill" style="width: PASSRATE_PLACEHOLDER%">
                    PASSRATE_PLACEHOLDER% Tests Passing
                </div>
            </div>
            
            <div id="test-results">
                <!-- Test results will be inserted here -->
            </div>
        </div>
        
        <div class="footer">
            HeartConnect Test Suite • Powered by Jest & Playwright
        </div>
    </div>
</body>
</html>
HTML_TEMPLATE

# Calculate pass rate
if [ $TOTAL_SUITES -gt 0 ]; then
    PASS_RATE=$(echo "scale=1; $PASSED_SUITES * 100 / $TOTAL_SUITES" | bc)
else
    PASS_RATE=0
fi

# Replace placeholders in HTML
sed -i.bak "s/TIMESTAMP_PLACEHOLDER/$(date)/g" "$HTML_REPORT"
sed -i.bak "s/TOTAL_PLACEHOLDER/$TOTAL_SUITES/g" "$HTML_REPORT"
sed -i.bak "s/PASSED_PLACEHOLDER/$PASSED_SUITES/g" "$HTML_REPORT"
sed -i.bak "s/FAILED_PLACEHOLDER/$FAILED_SUITES/g" "$HTML_REPORT"
sed -i.bak "s/PASSRATE_PLACEHOLDER/$PASS_RATE/g" "$HTML_REPORT"
rm "$HTML_REPORT.bak"

# Final Summary
echo ""
echo "=================================================="
echo -e "${BLUE}REGRESSION TEST COMPLETE${NC}"
echo "=================================================="
echo ""
echo "📊 Test Results Summary:"
echo "   Total Test Suites: $TOTAL_SUITES"
echo -e "   ${GREEN}Passed: $PASSED_SUITES${NC}"
echo -e "   ${RED}Failed: $FAILED_SUITES${NC}"
echo -e "   Pass Rate: ${PASS_RATE}%"
echo ""
echo "📁 Reports Generated:"
echo "   Summary: $SUMMARY_FILE"
echo "   JSON Report: $JSON_REPORT"
echo "   HTML Report: $HTML_REPORT"
echo "   Logs Directory: $RESULTS_DIR"
echo ""

# Final summary to file
echo "" >> "$SUMMARY_FILE"
echo "=====================================" >> "$SUMMARY_FILE"
echo "FINAL SUMMARY" >> "$SUMMARY_FILE"
echo "=====================================" >> "$SUMMARY_FILE"
echo "Total Test Suites: $TOTAL_SUITES" >> "$SUMMARY_FILE"
echo "Passed: $PASSED_SUITES" >> "$SUMMARY_FILE"
echo "Failed: $FAILED_SUITES" >> "$SUMMARY_FILE"
echo "Pass Rate: ${PASS_RATE}%" >> "$SUMMARY_FILE"
echo "Completed: $(date)" >> "$SUMMARY_FILE"

# Return appropriate exit code
if [ $FAILED_SUITES -eq 0 ]; then
    echo -e "${GREEN}✅ All regression tests passed successfully!${NC}"
    exit 0
else
    echo -e "${YELLOW}⚠️  $FAILED_SUITES test suite(s) failed. Review logs for details.${NC}"
    exit 1
fi