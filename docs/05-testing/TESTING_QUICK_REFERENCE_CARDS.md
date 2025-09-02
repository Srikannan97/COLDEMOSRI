# HeartConnect Testing Quick Reference Cards
*Instant Access to Essential Testing Commands and Procedures*

---

## 🚀 Quick Start Commands

### Essential Test Execution
```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- tests/path/to/test.test.ts

# Run tests matching pattern
npm test -- --testNamePattern="authentication"

# Watch mode (re-run on file changes)
npm test -- --watch
```

### Framework-Specific Commands
```bash
# Jest Unit Testing
npm run test:unit
npm run test:integration
npm run test:coverage

# Playwright E2E Testing
npx playwright test
npx playwright test --headed
npx playwright test --project=chromium
npx playwright show-report

# Security Testing
npm run test:security
npm run test:accessibility
npm run test:performance
```

---

## 🧪 Testing Framework Overview

### 8-Layer Testing Architecture
```
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   Unit Tests    │  │ Integration     │  │  E2E Tests      │
│   (Jest)        │  │ Tests (Jest)    │  │ (Playwright)    │
└─────────────────┘  └─────────────────┘  └─────────────────┘

┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│ Security Tests  │  │ Performance     │  │ Database Tests  │
│ (Custom Utils)  │  │ Tests (Jest)    │  │ (Jest)          │
└─────────────────┘  └─────────────────┘  └─────────────────┘

┌─────────────────┐  ┌─────────────────┐
│ Accessibility   │  │ Mobile/         │
│ Tests (axe)     │  │ Responsive      │
└─────────────────┘  └─────────────────┘
```

### Test File Organization
```
tests/
├── unit/           # Fast, isolated tests
├── integration/    # Component interaction tests  
├── e2e/           # End-to-end user flows
├── security/      # Security validations
├── performance/   # Performance benchmarks
├── accessibility/ # WCAG compliance
├── utils/         # Testing utilities
├── mocks/         # Mock data/services
└── reports/       # Generated reports
```

---

## ⚡ Debug Commands

### Jest Debugging
```bash
# Debug mode with verbose output
npm test -- --runInBand --verbose

# Find memory leaks and open handles
npm test -- --detectOpenHandles --forceExit

# Debug specific test with detailed output
npm test -- tests/specific.test.ts --verbose

# Run single test worker (easier debugging)
npm test -- --maxWorkers=1
```

### Playwright Debugging
```bash
# Debug mode with browser visible
npx playwright test --debug

# Run with headed browser
npx playwright test --headed

# Trace viewer for detailed analysis
npx playwright test --trace on

# Screenshot on failure
npx playwright test --screenshot only-on-failure
```

### Common Issues Quick Fixes
```bash
# Module import errors
# Check: jest.env.js configuration

# Port conflicts
lsof -ti:5173 | xargs kill -9

# Database connection issues
npm run db:test-connection

# Test data not cleaning up
npm run test:cleanup-force
```

---

## 📊 Test Results & Reporting

### Report Generation
```bash
# HTML report with detailed analysis
npm test -- --reporters=default,./tests/reporters/detailed-html-reporter.cjs

# Coverage report
npm test -- --coverage --coverageReporters=html

# Performance report
npm run test:performance-report

# Security assessment report
npm run test:security-report
```

### View Generated Reports
```bash
# View HTML test report
open tests/reports/detailed-html-report.html

# View coverage report
open coverage/index.html

# View Playwright report
npx playwright show-report

# View performance report
open tests/reports/performance-analysis.html
```

---

## 🔒 Security Testing Quick Reference

### Security Test Types
```bash
# Authentication security
npm test -- tests/security/authentication-security.test.ts

# Data protection validation
npm test -- tests/security/data-protection.test.ts

# API security testing
npm test -- tests/security/api-security.test.ts

# Penetration testing
npm test -- tests/security/penetration-testing.test.ts

# OWASP compliance check
npm run test:owasp-compliance
```

### Security Utilities
```javascript
// Race condition testing
import { RaceConditionTester } from './tests/utils/security-test-utilities';

// GDPR compliance validation
import { GDPRComplianceTester } from './tests/utils/security-test-utilities';

// File upload security
import { FileUploadSecurityTester } from './tests/utils/security-test-utilities';
```

---

## 📈 Performance Testing Cheat Sheet

### Performance Commands
```bash
# Basic performance test
npm run test:performance

# Load testing
npm run test:load-testing

# Memory usage analysis
npm run test:memory-analysis

# Database performance
npm run test:database-performance

# API response time testing
npm run test:api-performance
```

### Performance Metrics
| Metric | Target | Command |
|--------|--------|---------|
| Test Execution | <45s | `npm run test:execution-time` |
| Memory Usage | <2GB | `npm run test:memory-check` |
| Database Queries | <100ms | `npm run test:query-performance` |
| API Response | <200ms | `npm run test:api-response` |

---

## 🗄️ Database Testing Quick Guide

### Database Test Commands
```bash
# Database health check
npm test -- tests/database/database-health-check.test.ts

# Database integrity tests
npm run test:database-integrity

# Test data cleanup verification
npm run test:cleanup-verification

# Database performance tests
npm run test:database-performance
```

### Test Data Management
```bash
# Create test users/couples
npm run test:create-test-data

# Manual cleanup (emergency)
npm run test:cleanup-force

# Verify cleanup success
npm run test:verify-cleanup

# Database state verification
npm run test:db-state-check
```

---

## 🌐 E2E Testing Essentials

### Playwright Essentials
```bash
# Install browsers
npx playwright install

# Run all E2E tests
npx playwright test

# Run specific browser
npx playwright test --project=chromium

# Mobile testing
npx playwright test --project=mobile

# Generate test code
npx playwright codegen localhost:5173
```

### E2E Test Categories
```bash
# User registration flow
npx playwright test tests/e2e/clean-registration-test.spec.ts

# Dashboard functionality
npx playwright test tests/e2e/dashboard-functionality-comprehensive.spec.ts

# Mobile responsive
npx playwright test tests/e2e/mobile-responsive-testing.spec.ts

# Security workflows
npx playwright test tests/e2e/security-privacy-testing.spec.ts
```

---

## 🔧 Configuration Quick Reference

### Key Configuration Files
```
jest.config.cjs           # Main Jest configuration
playwright.config.ts      # Playwright setup
jest.setup.js            # Global test setup
jest.env.js              # Environment variables
.env.test                # Test environment config
```

### Environment Variables
```bash
# Test Environment (.env.test)
VITE_SUPABASE_URL=https://test-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-test-key
VITE_APP_ENV=test
TEST_CLEANUP_ENABLED=true
PERFORMANCE_TIMEOUT=45000
```

### Timeout Configuration
```javascript
// jest.config.cjs
testTimeout: 45000        // 45 seconds per test

// playwright.config.ts  
timeout: 45000           // 45 seconds per E2E test
```

---

## 🚨 Emergency Procedures

### Critical Test Failures
```bash
# Stop all tests immediately
pkill -f "jest\|playwright"

# Emergency cleanup
npm run test:emergency-cleanup

# System health check
npm run test:health-check

# Notify team
npm run incident:notify-team --severity=critical
```

### Common Emergency Scenarios

#### All Tests Failing
```bash
# 1. Check recent changes
git log --oneline --since="2 hours ago"

# 2. Verify environment
npm run test:env-check

# 3. Reset to clean state
npm run test:reset-clean-state
```

#### Database Issues
```bash
# 1. Check database connectivity
npm run db:test-connection

# 2. Reset test database
npm run db:reset-test

# 3. Verify cleanup
npm run test:verify-cleanup
```

#### Performance Issues
```bash
# 1. Check resource usage
npm run test:resource-check

# 2. Kill hanging processes
npm run test:kill-hanging

# 3. Restart with clean state
npm run test:restart-clean
```

---

## 📞 Support Contacts

### Emergency Escalation
```
P1 - Critical: testing-emergency@heartconnect.dev
P2 - High: testing-lead@heartconnect.dev  
P3 - Medium: testing-team@heartconnect.dev
P4 - Low: testing-support@heartconnect.dev
```

### Team Roles
- **Testing Lead**: Strategic decisions, escalations
- **Senior Engineers**: Complex technical issues
- **DevOps**: Infrastructure and CI/CD issues
- **Security Team**: Security-related failures

---

## 📚 Documentation Links

### Primary Documentation
- [COMPREHENSIVE_TESTING_DOCUMENTATION_HUB.md](./COMPREHENSIVE_TESTING_DOCUMENTATION_HUB.md)
- [TESTING_IMPLEMENTATION_QUICKSTART.md](./TESTING_IMPLEMENTATION_QUICKSTART.md)
- [TEAM_ONBOARDING_PLAYBOOK.md](./TEAM_ONBOARDING_PLAYBOOK.md)
- [MAINTENANCE_AND_OPERATIONS_GUIDE.md](./MAINTENANCE_AND_OPERATIONS_GUIDE.md)

### External Resources
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Testing Library Docs](https://testing-library.com/docs/)

---

## 💡 Pro Tips

### Productivity Shortcuts
```bash
# Create test aliases in ~/.bashrc or ~/.zshrc
alias ht="npm test"                    # HeartConnect test
alias htu="npm run test:unit"          # Unit tests
alias hte="npx playwright test"       # E2E tests
alias hts="npm run test:security"     # Security tests
alias htc="npm run test:cleanup"      # Cleanup
```

### Test Writing Best Practices
1. **Arrange-Act-Assert**: Structure tests clearly
2. **Descriptive Names**: Test names explain what they verify
3. **Independent Tests**: Each test should run in isolation
4. **Mock External Dependencies**: Use mocks for APIs/services
5. **Clean Up**: Always clean test data after tests

### Common Patterns
```javascript
// Unit test pattern
describe('Feature: Authentication', () => {
  beforeEach(() => { /* setup */ });
  afterEach(() => { /* cleanup */ });
  
  it('should authenticate valid credentials', () => {
    // Arrange, Act, Assert
  });
});

// Integration test pattern
describe('Integration: API + Database', () => {
  beforeAll(async () => { /* test data setup */ });
  afterAll(async () => { /* cleanup */ });
});

// E2E test pattern
test('User can register and login', async ({ page }) => {
  // Navigate, interact, verify
});
```

---

## 📊 Current System Status

### Performance Metrics (Live)
```bash
# Get current metrics
npm run metrics:current

# Key metrics displayed:
# - Test Success Rate: 94.6%
# - Average Execution Time: 38s
# - Code Coverage: 87%
# - Security Score: 92%
# - System Uptime: 99.95%
```

### Quick Health Check
```bash
# 30-second health verification
npm run health:quick

# Expected output:
# ✅ Jest framework: Operational
# ✅ Playwright: Operational  
# ✅ Database: Connected
# ✅ Security utilities: Functional
# ✅ Test cleanup: Working
```

---

**Keep this reference handy for quick access to essential testing operations and procedures!**

---

*Quick Reference Cards Version: 1.0*
*Last Updated: August 29, 2025*
*Print-Friendly Format Available*