# Running Tests

## 🚀 Test Execution Guide

This guide covers all aspects of running tests in the HeartConnect platform, from basic test execution to advanced CI/CD integration. Our unified test runner system provides comprehensive commands for different testing scenarios.

## 📋 Quick Reference Commands

### Basic Test Commands

```bash
# Run all tests
npm test

# Run specific test suites
npm run test:unit              # Unit tests only
npm run test:integration       # Integration tests only
npm run test:e2e              # End-to-end tests only
npm run test:security         # Security tests only
npm run test:performance      # Performance tests only

# Run business-critical test suites
npm run test:coaching         # Coaching system tests
npm run test:matchmaking      # Matchmaking system tests
npm run test:communication    # Communication system tests
npm run test:spiritual        # Spiritual insights tests
```

### Development Commands

```bash
# Watch mode for development
npm run test:watch            # Auto-run tests on file changes
npm run test:unit:watch       # Watch unit tests only
npm run test:integration:watch # Watch integration tests only

# Coverage and reporting
npm run test:coverage         # Run tests with coverage
npm run test:html-report      # Generate HTML test report
npm run test:ci               # CI-optimized test run
```

## 🏗️ Test Suite Architecture

### Unified Test Runner System

```
┌─────────────────────────────────────────────────────────────┐
│                  UNIFIED TEST RUNNER                        │
├─────────────────────────────────────────────────────────────┤
│  📋 COMMAND INTERFACE                                       │
│  ├── npm test                    (All tests)              │
│  ├── npm run test:type          (Specific test types)      │
│  ├── npm run test:business      (Business-critical)       │
│  └── npm run test:environment   (Environment-specific)    │
├─────────────────────────────────────────────────────────────┤
│  🛠️ TEST ORCHESTRATION                                     │
│  ├── Jest Multi-Project Setup   (18 configurations)       │
│  ├── Playwright Test Runner     (Cross-browser)           │
│  ├── Custom Test Scripts        (Specialized runners)     │
│  └── Parallel Execution         (Performance optimized)   │
├─────────────────────────────────────────────────────────────┤
│  📊 REPORTING & MONITORING                                 │
│  ├── Real-time Test Progress    (Live updates)            │
│  ├── Coverage Analysis          (Detailed metrics)        │
│  ├── Performance Monitoring     (Resource usage)          │
│  └── Result Aggregation         (Unified reporting)       │
└─────────────────────────────────────────────────────────────┘
```

## 🧪 Running Unit Tests

### Basic Unit Test Execution

```bash
# Run all unit tests
npm run test:unit

# Run unit tests with coverage
npm run test:unit:coverage

# Run specific unit test files
npm run test:unit -- --testPathPattern=matchmaking
npm run test:unit -- components/auth

# Run unit tests in watch mode
npm run test:unit:watch

# Run unit tests with verbose output
npm run test:unit -- --verbose

# Run unit tests for specific components
npm run test:unit:components     # UI components only
npm run test:unit:services       # Business logic only
npm run test:unit:hooks          # React hooks only
```

### Unit Test Configuration Options

```bash
# Performance and debugging options
npm run test:unit -- --maxWorkers=4           # Limit parallel workers
npm run test:unit -- --runInBand              # Run tests serially
npm run test:unit -- --bail                   # Stop on first failure
npm run test:unit -- --detectOpenHandles      # Debug hanging tests

# Coverage options
npm run test:unit -- --coverage --coverageReporters=html,lcov,text
npm run test:unit -- --collectCoverageFrom="src/**/*.{ts,tsx}"

# Test filtering
npm run test:unit -- --testNamePattern="should calculate"
npm run test:unit -- --testPathIgnorePatterns="__mocks__"
```

### Example Unit Test Execution

```bash
# Terminal output example
$ npm run test:unit

> heartconnect@1.0.0 test:unit
> jest --config tests/jest.config.unit.cjs

🧪 Unit Tests
 PASS  tests/unit/components/auth/LoginForm.test.tsx (8.432 s)
 PASS  tests/unit/services/matchmaking/compatibility-engine.test.ts (5.821 s)
 PASS  tests/unit/hooks/useMatchmaking.test.ts (3.245 s)
 PASS  tests/unit/utils/validation/profile-validation.test.ts (2.104 s)

Test Suites: 45 passed, 45 total
Tests:       287 passed, 287 total
Snapshots:   12 passed, 12 total
Time:        32.847 s
Ran all test suites.

Coverage Summary:
=====================================
File      | % Stmts | % Branch | % Funcs | % Lines
----------|---------|----------|---------|--------
All files |   95.2  |   92.1   |   97.3  |   95.8
=====================================
```

## 🔗 Running Integration Tests

### Basic Integration Test Execution

```bash
# Run all integration tests
npm run test:integration

# Run specific integration test categories
npm run test:integration:api      # API integration tests
npm run test:integration:database # Database integration tests
npm run test:integration:auth     # Authentication flow tests
npm run test:integration:realtime # Real-time feature tests

# Run integration tests with database reset
npm run test:integration:clean    # Clean database before tests

# Run integration tests against staging
npm run test:integration:staging
```

### Integration Test Environment Setup

```bash
# Set up test environment
export NODE_ENV=test
export DATABASE_URL=postgresql://localhost/heartconnect_test
export REDIS_URL=redis://localhost:6380

# Start test services
docker-compose -f docker-compose.test.yml up -d

# Run integration tests
npm run test:integration

# Clean up test services
docker-compose -f docker-compose.test.yml down
```

### Integration Test Execution Example

```bash
# Terminal output example
$ npm run test:integration

> heartconnect@1.0.0 test:integration
> jest --config tests/jest.config.integration.cjs

🔗 Integration Tests
 PASS  tests/integration/api/matchmaking-api.test.ts (12.543 s)
   ✓ should generate pair code successfully
   ✓ should calculate compatibility between users
   ✓ should handle invalid pair codes
   
 PASS  tests/integration/database/user-operations.test.ts (8.921 s)
   ✓ should create user with complete profile
   ✓ should enforce email uniqueness
   ✓ should handle complex relationship queries

Setup: Database initialized ✅
Teardown: Test data cleaned up ✅

Test Suites: 18 passed, 18 total
Tests:       156 passed, 156 total
Time:        45.123 s

Integration Test Summary:
- API Endpoints: 45 tests passed
- Database Operations: 38 tests passed  
- Authentication Flows: 28 tests passed
- Real-time Features: 22 tests passed
- External Services: 23 tests passed
```

## 🎭 Running End-to-End Tests

### Playwright E2E Test Execution

```bash
# Run all E2E tests
npx playwright test

# Run E2E tests on specific browsers
npx playwright test --project=chromium-desktop
npx playwright test --project=firefox-desktop
npx playwright test --project=webkit-desktop

# Run mobile E2E tests
npx playwright test --project=mobile-chrome
npx playwright test --project=mobile-safari

# Run E2E tests in headed mode (visible browser)
npx playwright test --headed

# Run specific E2E test files
npx playwright test tests/e2e/user-journeys/registration-onboarding.spec.ts
npx playwright test tests/e2e/matchmaking/
```

### E2E Test Configuration Options

```bash
# Debugging and development
npx playwright test --debug                    # Debug mode
npx playwright codegen localhost:3000          # Record new tests
npx playwright test --trace=on                 # Enable tracing

# Test execution options
npx playwright test --workers=4                # Parallel execution
npx playwright test --repeat-each=3            # Run each test 3 times
npx playwright test --max-failures=5           # Stop after 5 failures

# Output and reporting
npx playwright test --reporter=html             # HTML reporter
npx playwright test --reporter=json             # JSON output
npx playwright show-report                     # View HTML report
```

### E2E Test Execution Example

```bash
# Terminal output example
$ npx playwright test

Running 67 tests using 4 workers
  67 passed (2.3m)

To open last HTML report run:
  npx playwright show-report

✨ E2E Test Summary:
┌──────────────────────┬─────────┬─────────┬─────────┐
│ Browser              │ Passed  │ Failed  │ Skipped │
├──────────────────────┼─────────┼─────────┼─────────┤
│ Chromium Desktop     │   25    │    0    │    0    │
│ Firefox Desktop      │   23    │    2    │    0    │
│ WebKit Desktop       │   24    │    1    │    0    │
│ Mobile Chrome        │   12    │    0    │    1    │
│ Mobile Safari        │   13    │    0    │    0    │
└──────────────────────┴─────────┴─────────┴─────────┘

Failed Tests:
- [firefox] › user-journeys/coaching-platform.spec.ts:45:5 › should complete coach booking
- [webkit] › responsive/mobile-experience.spec.ts:23:3 › should provide optimal mobile experience

View detailed report: playwright-report/index.html
```

## 🛡️ Running Security Tests

### Security Test Execution

```bash
# Run all security tests
npm run test:security

# Run specific security test categories
npm run test:security:auth           # Authentication security
npm run test:security:data-protection # Data protection tests
npm run test:security:api            # API security tests
npm run test:security:privacy        # Privacy compliance tests

# Run penetration tests
npm run test:security:pentest

# Run OWASP security scanning
npm run security:owasp-scan

# Run dependency vulnerability scan
npm audit
npm run security:snyk-test
```

### Security Test Execution Example

```bash
# Terminal output example
$ npm run test:security

> heartconnect@1.0.0 test:security
> jest --config tests/jest.config.security.cjs

🛡️ Security Tests
 PASS  tests/security/authentication-security.test.ts (15.234 s)
   ✓ should enforce strong password requirements
   ✓ should implement secure session management
   ✓ should implement rate limiting on login attempts
   
 PASS  tests/security/data-protection.test.ts (12.876 s)
   ✓ should sanitize user input to prevent XSS attacks
   ✓ should prevent SQL injection in user queries
   ✓ should encrypt sensitive data at rest

🔍 Security Scan Results:
- Authentication & Authorization: 28 tests ✅
- Data Protection: 22 tests ✅
- API Security: 18 tests ✅
- Privacy Compliance: 15 tests ✅

🎯 Vulnerability Assessment: CLEAR
- No critical vulnerabilities detected
- No high-risk security issues found
- All OWASP Top 10 protections verified

Security Score: 🟢 EXCELLENT (100/100)
```

## ⚡ Running Performance Tests

### Performance Test Execution

```bash
# Run performance tests with Jest
npm run test:performance

# Run K6 load tests
k6 run tests/performance/load/api-load-testing.js
k6 run --vus 100 --duration 5m tests/performance/load/database-load-testing.js

# Run stress tests
npm run test:stress:memory
npm run test:stress:cpu
npm run test:stress:all

# Run benchmarking tests
npm run test:performance:benchmark
```

### K6 Load Testing Example

```bash
# Terminal output example
$ k6 run tests/performance/load/api-load-testing.js

          /\      |‾‾| /‾‾/   /‾‾/   
     /\  /  \     |  |/  /   /  /    
    /  \/    \    |     (   /   ‾‾\  
   /          \   |  |\  \ |  (‾)  | 
  / __________ \  |__| \__\ \_____/ .io

  execution: local
     script: tests/performance/load/api-load-testing.js
     output: -

  scenarios: (100.00%) 1 scenario, 200 max VUs, 16m30s max duration (incl. graceful stop):
           * default: Up to 200 looping VUs for 16m0s over 5 stages (gracefulRampDown: 30s, gracefulStop: 30s)

running (16m00.1s), 000/200 VUs, 28543 complete and 0 interrupted iterations
default ✓ [======================================] 000/200 VUs  16m0s

     ✓ login successful
     ✓ login response time OK
     ✓ dashboard load successful
     ✓ dashboard response time OK
     ✓ pair code generation successful
     ✓ pair code response time OK

     checks.........................: 100.00% ✓ 171258      ✗ 0     
     data_received..................: 45 MB   47 kB/s
     data_sent......................: 12 MB   13 kB/s
     http_req_blocked...............: avg=2.3ms    min=1μs      med=1.8ms    max=1.2s   p(90)=4.2ms   p(95)=6.1ms  
     http_req_connecting............: avg=1.1ms    min=0s       med=843μs    max=1.1s   p(90)=2.1ms   p(95)=3.2ms  
     http_req_duration..............: avg=287ms    min=45ms     med=231ms    max=3.2s   p(90)=456ms   p(95)=623ms  
     http_req_failed................: 0.83%   ✓ 238         ✗ 28305
     http_req_receiving.............: avg=1.2ms    min=43μs     med=876μs    max=45ms   p(90)=2.1ms   p(95)=3.4ms  
     http_req_sending...............: avg=543μs    min=23μs     med=234μs    max=23ms   p(90)=1.2ms   p(95)=1.8ms  
     http_req_waiting...............: avg=285ms    min=44ms     med=229ms    max=3.1s   p(90)=453ms   p(95)=619ms  
     http_reqs......................: 28543   29.7/s
     iteration_duration.............: avg=3.2s     min=1.8s     med=2.9s     max=18.5s  p(90)=4.1s    p(95)=4.8s   
     iterations.....................: 28543   29.7/s
     vus............................: 1       min=1         max=200
     vus_max........................: 200     min=200       max=200

🎯 Performance Test Results: ✅ PASSED
- Average response time: 287ms (target: <500ms)
- Error rate: 0.83% (target: <1.0%)
- Throughput: 29.7 requests/second
- 95th percentile: 623ms (target: <1000ms)
```

## 💼 Running Business-Critical Tests

### Business Domain Test Suites

```bash
# Run coaching system tests (22 tests)
npm run test:coaching

# Run matchmaking system tests (27 tests)  
npm run test:matchmaking

# Run communication system tests (25 tests)
npm run test:communication

# Run spiritual insights tests (19 tests)
npm run test:spiritual

# Run integration & API tests (17 tests)
npm run test:integration:apis

# Run advanced user management tests (10 tests)
npm run test:advanced-user

# Run dashboard tests (11 tests)
npm run test:dashboard

# Run advanced security tests (12 tests)
npm run test:security:advanced
```

### Business-Critical Test Execution Example

```bash
# Terminal output example
$ npm run test:matchmaking

> heartconnect@1.0.0 test:matchmaking
> jest --config tests/jest.config.matchmaking.cjs

💕 Matchmaking System Tests
 PASS  tests/business-critical/matchmaking/pair-code-generation.test.ts (6.543 s)
   ✓ should generate unique pair codes
   ✓ should enforce pair code expiration
   ✓ should prevent duplicate active codes
   
 PASS  tests/business-critical/matchmaking/compatibility-calculation.test.ts (12.876 s)
   ✓ should calculate psychological compatibility
   ✓ should calculate spiritual compatibility  
   ✓ should calculate lifestyle compatibility
   ✓ should generate meaningful insights

 PASS  tests/business-critical/matchmaking/privacy-controls.test.ts (4.234 s)
   ✓ should anonymize compatibility results
   ✓ should respect privacy settings
   ✓ should handle data sharing preferences

Test Suites: 8 passed, 8 total
Tests:       27 passed, 27 total
Time:        23.653 s

💕 Matchmaking Test Coverage: 97%
- Pair Code System: 100% ✅
- Compatibility Engine: 98% ✅  
- Privacy Controls: 94% ✅
- Algorithm Accuracy: 96% ✅
```

## 🔄 Continuous Integration Testing

### CI/CD Test Execution

```bash
# CI-optimized test run
npm run test:ci

# Parallel test execution for CI
npm run test:parallel

# Generate CI reports
npm run test:ci:report

# Quality gate validation
npm run test:quality-gate

# Performance regression testing
npm run test:performance:regression
```

### GitHub Actions Integration

```yaml
# .github/workflows/test.yml
name: Test Suite

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        node-version: [18.x, 20.x]
        
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: ${{ matrix.node-version }}
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Setup test database
      run: |
        docker-compose -f docker-compose.test.yml up -d
        npm run db:migrate:test
        
    - name: Run unit tests
      run: npm run test:unit:ci
      
    - name: Run integration tests
      run: npm run test:integration:ci
      
    - name: Run security tests
      run: npm run test:security
      
    - name: Run E2E tests
      run: npx playwright test
      
    - name: Generate test report
      run: npm run test:report:ci
      
    - name: Upload coverage
      uses: codecov/codecov-action@v3
```

### CI Test Execution Example

```bash
# GitHub Actions output example
✅ Node.js 18.x
  ✅ Unit Tests (287 passed, 0 failed) - 32s
  ✅ Integration Tests (156 passed, 0 failed) - 45s  
  ✅ Security Tests (83 passed, 0 failed) - 28s
  ✅ E2E Tests (67 passed, 0 failed) - 2m 15s
  
  📊 Coverage Report:
  - Overall: 95.2% ✅
  - Unit Tests: 95.8% ✅  
  - Integration: 94.6% ✅
  
  🎯 Quality Gates: ALL PASSED ✅
  - Test success rate: 100%
  - Coverage threshold: 95% (exceeded)
  - Performance benchmarks: Met
  - Security scan: Clean

✅ Node.js 20.x  
  [Similar results...]

🚀 Deployment Ready: All checks passed
```

## 🎯 Test Execution Best Practices

### Performance Optimization

```bash
# Optimize test execution speed
npm run test -- --maxWorkers=50%        # Use half CPU cores
npm run test -- --cache                 # Enable test caching
npm run test -- --onlyChanged           # Test only changed files
npm run test -- --passWithNoTests       # Don't fail on no tests

# Memory optimization
npm run test -- --logHeapUsage          # Monitor memory usage
npm run test -- --detectOpenHandles     # Find resource leaks
node --max-old-space-size=4096 npm test # Increase memory limit
```

### Debugging Test Failures

```bash
# Debug failing tests
npm run test -- --verbose               # Detailed output
npm run test -- --no-cache              # Disable caching
npm run test -- --runInBand             # Run serially
npm run test -- --detectOpenHandles     # Find hanging handles

# Debug specific tests
npm run test -- --testNamePattern="should calculate"
npm run test:debug                       # Debug mode
node --inspect-brk npm test             # Node.js debugger
```

### Test Result Analysis

```bash
# Generate comprehensive reports
npm run test:html-report                 # HTML test report
npm run test:coverage                    # Coverage report
npm run test:junit                       # JUnit XML report
npm run test:json                        # JSON test results

# View reports
open coverage/lcov-report/index.html     # Coverage report
open test-results/test-report.html       # Test results
npx playwright show-report              # E2E test report
```

## 📊 Test Execution Metrics

### Performance Metrics

| Test Type | Avg Duration | Success Rate | Coverage |
|-----------|--------------|--------------|----------|
| **Unit Tests** | 32s | 100% | 95.8% |
| **Integration Tests** | 45s | 99.4% | 94.6% |
| **E2E Tests** | 2m 15s | 95.5% | 90.3% |
| **Security Tests** | 28s | 100% | 100% |
| **Performance Tests** | 5m 30s | 94.2% | N/A |

### Resource Utilization

- **CPU Usage**: 65% average during test execution
- **Memory Usage**: 2.1GB peak, 1.4GB average
- **Disk I/O**: 150 MB/s peak read/write
- **Network**: 25 MB/s for integration tests

## 📋 Test Execution Troubleshooting

### Common Issues and Solutions

#### Test Timeouts
```bash
# Increase timeout for slow tests
npm run test -- --testTimeout=60000     # 60 second timeout
jest.setTimeout(30000)                   # In test file
```

#### Database Connection Issues
```bash
# Reset test database
npm run db:reset:test
docker-compose -f docker-compose.test.yml restart test-db
```

#### Memory Leaks
```bash
# Monitor memory usage
npm run test -- --logHeapUsage --detectOpenHandles
node --max-old-space-size=8192 npm test
```

#### Flaky Tests
```bash
# Run tests multiple times
npm run test -- --repeat-each=5
npm run test:flaky                       # Run known flaky tests
```

---

## Navigation

**Previous**: [Performance Testing](../03-test-types/performance-testing.md)  
**Next**: [Debugging Guide](debugging-guide.md)

---

*Last Updated: September 1, 2025*  
*HeartConnect Testing Documentation v2.0*