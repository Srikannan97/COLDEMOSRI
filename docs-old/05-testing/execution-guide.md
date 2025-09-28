# HeartConnect Test Execution Guide
## Comprehensive Testing Workflow and Procedures

---

## 📋 Overview

This guide provides detailed instructions for executing tests across the HeartConnect platform, covering setup, execution, debugging, and reporting procedures.

---

## 🚀 Quick Start

### Prerequisites

```bash
# Verify Node.js version
node --version  # Should be 18+
npm --version   # Should be 9+

# Verify all dependencies are installed
npm ci

# Install Playwright browsers
npx playwright install
```

### Basic Test Commands

```bash
# Run all tests
npm test

# Run specific test types
npm run test:unit          # Unit tests only
npm run test:integration   # Integration tests only
npm run test:e2e          # End-to-end tests only
npm run test:api          # API tests only
npm run test:performance  # Performance tests
npm run test:security     # Security tests
npm run test:accessibility # Accessibility tests

# Run with coverage
npm run test:coverage

# Run in watch mode (development)
npm run test:watch

# Run CI mode (no watch, single run)
npm run test:ci
```

---

## 🏗️ Test Environment Setup

### Environment Variables

Create a `.env.test` file with the following variables:

```bash
# Database Configuration
SUPABASE_URL=your_test_supabase_url
SUPABASE_ANON_KEY=your_test_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_test_service_role_key

# Application Configuration
VITE_APP_ENV=test
VITE_APP_BASE_URL=http://localhost:5173

# Test Configuration
TEST_TIMEOUT=30000
CONCURRENT_WORKERS=4
ENABLE_COVERAGE=true

# Performance Testing
PERFORMANCE_THRESHOLD_MS=3000
LOAD_TEST_USERS=50

# Security Testing
SECURITY_SCAN_ENABLED=true
PENETRATION_TEST_ENABLED=false

# Debugging
DEBUG_MODE=false
VERBOSE_LOGGING=false
```

### Database Setup

```bash
# Start local Supabase (if using local development)
npx supabase start

# Run database migrations
npx supabase db reset

# Seed test data (if needed)
npm run db:seed:test
```

### Service Dependencies

```bash
# Start local development server
npm run dev &

# Wait for server to be ready
npx wait-on http://localhost:5173

# Verify all services are running
npm run health:check
```

---

## 🧪 Test Execution Workflows

### Development Workflow

#### 1. Pre-Development Setup
```bash
# Pull latest changes
git pull origin main

# Install/update dependencies
npm ci

# Run health check
npm run test:smoke
```

#### 2. During Development
```bash
# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- user-service.test.ts

# Run tests matching pattern
npm test -- --testNamePattern="registration"
```

#### 3. Pre-Commit Validation
```bash
# Run pre-commit checks
npm run pre-commit

# Or individually:
npm run lint
npm run type-check
npm run test:unit
npm run test:security:quick
```

### CI/CD Workflow

#### 1. Pull Request Validation
```bash
# Full test suite
npm run test:ci

# Performance regression check
npm run test:performance:regression

# Security validation
npm run test:security

# Accessibility compliance
npm run test:accessibility
```

#### 2. Pre-Deployment Testing
```bash
# Integration tests against staging
npm run test:integration:staging

# End-to-end smoke tests
npm run test:e2e:smoke

# Load testing
npm run test:load

# Security penetration testing
npm run test:security:full
```

#### 3. Post-Deployment Validation
```bash
# Production smoke tests
npm run test:e2e:production

# Health monitoring
npm run test:health:production

# Performance monitoring
npm run test:performance:monitor
```

---

## 🔍 Detailed Test Execution

### Unit Tests

#### Running Unit Tests
```bash
# All unit tests
npm run test:unit

# Specific component tests
npm run test:unit -- --testPathPattern=components

# Specific service tests
npm run test:unit -- --testPathPattern=services

# With coverage
npm run test:unit -- --coverage

# Watch mode for development
npm run test:unit -- --watch
```

#### Unit Test Configuration
```javascript
// jest.config.unit.js
module.exports = {
  displayName: 'Unit Tests',
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.test.{js,ts,tsx}',
    '<rootDir>/tests/unit/**/*.test.{js,ts,tsx}'
  ],
  coverageThreshold: {
    global: {
      branches: 85,
      functions: 90,
      lines: 85,
      statements: 85
    }
  }
};
```

### Integration Tests

#### Running Integration Tests
```bash
# All integration tests
npm run test:integration

# Database integration tests
npm run test:integration:database

# API integration tests
npm run test:integration:api

# External service integration
npm run test:integration:services

# With verbose output
npm run test:integration -- --verbose
```

#### Integration Test Setup
```javascript
// Example integration test setup
beforeAll(async () => {
  // Start test database
  await startTestDatabase();
  
  // Seed test data
  await seedTestData();
  
  // Start mock services
  await startMockServices();
});

afterAll(async () => {
  // Cleanup test data
  await cleanupTestData();
  
  // Stop services
  await stopMockServices();
  await stopTestDatabase();
});
```

### End-to-End Tests

#### Running E2E Tests
```bash
# All E2E tests
npm run test:e2e

# Specific browser
npm run test:e2e -- --project=chromium

# Mobile tests
npm run test:e2e -- --project=mobile-chrome

# Headed mode (visible browser)
npm run test:e2e -- --headed

# Debug mode
npm run test:e2e -- --debug

# Specific test file
npm run test:e2e -- auth-flow.spec.ts
```

#### E2E Test Environment
```bash
# Start application in test mode
VITE_APP_ENV=e2e npm run dev &

# Wait for application
npx wait-on http://localhost:5173

# Run tests
npm run test:e2e

# Cleanup
kill %1  # Stop background dev server
```

### Performance Tests

#### Running Performance Tests
```bash
# Basic performance tests
npm run test:performance

# Load testing
npm run test:load

# Stress testing
npm run test:stress

# Performance regression testing
npm run test:performance:regression

# Memory leak testing
npm run test:memory
```

#### Performance Test Configuration
```javascript
// k6 load test example
import http from 'k6/http';
import { check } from 'k6';

export let options = {
  stages: [
    { duration: '2m', target: 10 },   // Ramp up
    { duration: '5m', target: 10 },   // Stay at 10 users
    { duration: '2m', target: 20 },   // Ramp up
    { duration: '5m', target: 20 },   // Stay at 20 users
    { duration: '2m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests under 500ms
    http_req_failed: ['rate<0.1'],    // Less than 10% failures
  },
};

export default function() {
  let response = http.get('http://localhost:5173/api/health');
  check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });
}
```

### Security Tests

#### Running Security Tests
```bash
# Basic security tests
npm run test:security

# Vulnerability scanning
npm run test:security:vuln

# Penetration testing
npm run test:security:pentest

# Dependency security audit
npm audit
npx snyk test

# Static security analysis
npm run lint:security
```

#### Security Test Examples
```javascript
// XSS prevention test
test('should prevent XSS in user input', async ({ page }) => {
  await page.goto('/login');
  
  // Attempt XSS injection
  await page.fill('[data-testid="email"]', '<script>alert("XSS")</script>');
  await page.click('[data-testid="login-button"]');
  
  // Verify script is not executed
  const alerts = [];
  page.on('dialog', dialog => {
    alerts.push(dialog.message());
    dialog.accept();
  });
  
  await page.waitForTimeout(1000);
  expect(alerts).toHaveLength(0);
});

// SQL injection prevention test
test('should prevent SQL injection', async ({ request }) => {
  const response = await request.post('/api/auth/login', {
    data: {
      email: "' OR '1'='1",
      password: "' OR '1'='1"
    }
  });
  
  expect(response.status()).toBe(400); // Bad request, not server error
});
```

### Accessibility Tests

#### Running Accessibility Tests
```bash
# All accessibility tests
npm run test:accessibility

# Specific components
npm run test:a11y:components

# Page-level accessibility
npm run test:a11y:pages

# Generate accessibility report
npm run test:a11y:report
```

#### Accessibility Test Setup
```javascript
import { injectAxe, checkA11y } from 'axe-playwright';

test.describe('Accessibility Tests', () => {
  test.beforeEach(async ({ page }) => {
    await injectAxe(page);
  });

  test('login form should be accessible', async ({ page }) => {
    await page.goto('/login');
    await checkA11y(page, null, {
      detailedReport: true,
      detailedReportOptions: { html: true }
    });
  });

  test('navigation should support keyboard', async ({ page }) => {
    await page.goto('/');
    
    // Test tab navigation
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => document.activeElement?.tagName);
    expect(['A', 'BUTTON', 'INPUT']).toContain(focused);
  });
});
```

---

## 🔧 Test Environment Configuration

### Jest Configuration

#### Main Configuration (`jest.config.js`)
```javascript
module.exports = {
  projects: [
    '<rootDir>/jest.config.unit.js',
    '<rootDir>/jest.config.integration.js',
    '<rootDir>/jest.config.e2e.js'
  ],
  collectCoverageFrom: [
    'src/**/*.{js,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{js,ts,tsx}',
    '!src/**/__tests__/**'
  ],
  coverageReporters: ['text', 'lcov', 'html', 'json'],
  coverageDirectory: 'coverage',
  reporters: [
    'default',
    ['jest-junit', { outputDirectory: 'test-results' }],
    ['jest-html-reporters', { 
      publicPath: 'test-results',
      filename: 'test-report.html'
    }]
  ]
};
```

#### Environment-Specific Configurations

```javascript
// jest.config.unit.js
module.exports = {
  displayName: 'Unit Tests',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/tests/setup/unit.setup.js'],
  testMatch: ['<rootDir>/src/**/*.test.{js,ts,tsx}'],
  coverageThreshold: {
    global: { branches: 85, functions: 90, lines: 85, statements: 85 }
  }
};

// jest.config.integration.js
module.exports = {
  displayName: 'Integration Tests',
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/tests/setup/integration.setup.js'],
  testMatch: ['<rootDir>/tests/integration/**/*.test.{js,ts}'],
  testTimeout: 30000
};
```

### Playwright Configuration

#### Main Configuration (`playwright.config.ts`)
```typescript
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  
  reporter: [
    ['html', { outputFolder: 'test-results/playwright-report' }],
    ['json', { outputFile: 'test-results/playwright-results.json' }],
    ['junit', { outputFile: 'test-results/playwright-junit.xml' }]
  ],
  
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },
  
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 5'] } },
    { name: 'mobile-safari', use: { ...devices['iPhone 12'] } }
  ]
});
```

---

## 📊 Test Reporting and Analysis

### Generated Reports

#### 1. HTML Coverage Report
```bash
# Generate coverage report
npm run test:coverage

# View in browser
open coverage/lcov-report/index.html
```

#### 2. Test Results Summary
```bash
# Generate comprehensive report
npm run test:report

# View results
open test-results/test-report.html
```

#### 3. Performance Report
```bash
# Generate performance report
npm run test:performance:report

# View metrics
open test-results/performance-report.html
```

### CI/CD Integration

#### GitHub Actions Example
```yaml
name: Test Suite

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        node-version: [18, 20]
        
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run unit tests
        run: npm run test:unit
        
      - name: Run integration tests
        run: npm run test:integration
        
      - name: Run E2E tests
        run: npm run test:e2e
        
      - name: Upload test results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: test-results
          path: test-results/
          
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          file: ./coverage/lcov.info
```

### Monitoring and Alerting

#### Test Quality Monitoring
```javascript
// Custom test quality metrics
const testMetrics = {
  totalTests: testResults.numTotalTests,
  passedTests: testResults.numPassedTests,
  failedTests: testResults.numFailedTests,
  testCoverage: coverageData.coverage,
  testDuration: testResults.testDuration,
  flakyTests: identifyFlakyTests(testResults)
};

// Send metrics to monitoring system
await sendMetrics(testMetrics);
```

#### Automated Alerts
```bash
# Setup alerts for test failures
# Slack notification
curl -X POST -H 'Content-type: application/json' \
  --data '{"text":"Test suite failed: $TEST_FAILURE_REASON"}' \
  $SLACK_WEBHOOK_URL

# Email notification
echo "Test failure details: $TEST_RESULTS" | \
  mail -s "Test Suite Failure Alert" team@heartconnect.com
```

---

## 🚽 Debugging Test Failures

### Common Debugging Techniques

#### 1. Debug Mode Execution
```bash
# Run tests in debug mode
npm run test:debug

# Debug specific test
npm test -- --testNamePattern="failing test" --verbose

# Debug with breakpoints
node --inspect-brk node_modules/.bin/jest --runInBand
```

#### 2. Verbose Logging
```bash
# Enable verbose logging
DEBUG=* npm test

# Specific debug namespaces
DEBUG=app:* npm test
DEBUG=database:* npm run test:integration
```

#### 3. Playwright Debug Tools
```bash
# Debug E2E tests
npm run test:e2e -- --debug

# Run with Playwright Inspector
PWDEBUG=1 npm run test:e2e

# Generate trace files
npm run test:e2e -- --trace=on

# View trace
npx playwright show-trace trace.zip
```

### Debugging Specific Issues

#### 1. Async/Promise Issues
```javascript
// Debug async operations
test('async operation', async () => {
  console.log('Starting async test');
  
  const result = await someAsyncOperation();
  console.log('Async result:', result);
  
  expect(result).toBeDefined();
});

// Use fake timers for time-dependent tests
jest.useFakeTimers();
test('timer dependent function', () => {
  const callback = jest.fn();
  timerFunction(callback, 1000);
  
  jest.advanceTimersByTime(1000);
  expect(callback).toHaveBeenCalled();
});
```

#### 2. DOM/Component Issues
```javascript
// Debug component rendering
test('component renders correctly', () => {
  const { debug } = render(<MyComponent />);
  
  // Print DOM tree
  debug();
  
  // Or specific element
  debug(screen.getByTestId('my-element'));
});
```

#### 3. Network/API Issues
```javascript
// Mock network requests for debugging
beforeEach(() => {
  // Log all API calls
  jest.spyOn(console, 'log');
  
  // Mock API responses
  server.use(
    rest.get('/api/users', (req, res, ctx) => {
      console.log('API call intercepted:', req.url);
      return res(ctx.json({ users: [] }));
    })
  );
});
```

### Test Environment Issues

#### 1. Database Connection Issues
```bash
# Check database connectivity
npm run db:health

# Reset test database
npm run db:reset:test

# View database logs
npx supabase logs
```

#### 2. Port Conflicts
```bash
# Find processes using ports
lsof -i :5173
lsof -i :3000

# Kill conflicting processes
kill -9 $(lsof -t -i:5173)
```

#### 3. Permission Issues
```bash
# Fix file permissions
chmod +x scripts/*.sh

# Fix npm permissions
npm config set user 0
npm config set unsafe-perm true
```

---

## 📚 Best Practices

### Test Execution Best Practices

#### 1. Test Isolation
- Run tests in parallel when possible
- Ensure tests don't depend on each other
- Clean up resources after each test
- Use fresh test data for each run

#### 2. Test Reliability
- Implement proper wait strategies
- Handle flaky tests promptly
- Use deterministic test data
- Avoid time-sensitive assertions

#### 3. Performance Optimization
- Run only relevant tests during development
- Use test categorization and filtering
- Implement test sharding for large suites
- Cache dependencies and build artifacts

### Continuous Integration Best Practices

#### 1. Pipeline Structure
- Run fastest tests first
- Fail fast on critical issues
- Parallelize test execution
- Cache test artifacts

#### 2. Test Data Management
- Use isolated test databases
- Implement proper data cleanup
- Seed consistent test data
- Manage test user accounts securely

#### 3. Reporting and Monitoring
- Generate comprehensive reports
- Track test quality metrics
- Set up failure notifications
- Monitor test execution trends

---

## 🎯 Success Metrics

### Test Execution Metrics

| Metric | Target | Current | Action Needed |
|--------|--------|---------|---------------|
| Test Suite Duration | < 10 minutes | - | Monitor and optimize |
| Test Success Rate | > 95% | - | Investigate failures |
| Flaky Test Rate | < 2% | - | Fix unstable tests |
| Coverage | > 85% | - | Add missing tests |
| Performance Tests Pass Rate | > 90% | - | Optimize slow components |

### Quality Indicators

- **Test Coverage Trend**: Should increase over time
- **Bug Escape Rate**: Should be < 1%
- **Mean Time to Detection**: Should be < 2 hours
- **Mean Time to Resolution**: Should be < 30 minutes
- **Developer Satisfaction**: High confidence in test suite

---

**This test execution guide ensures consistent, reliable, and efficient testing across the HeartConnect platform, supporting confident development and deployment practices.**