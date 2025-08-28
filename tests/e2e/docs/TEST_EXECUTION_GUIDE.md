# E2E Test Execution Guide for HeartConnect

## Quick Start

### Prerequisites Installation
```bash
# Install Playwright and dependencies
npm run test:e2e:install
npm run test:e2e:install-deps

# Verify installation
npx playwright --version
```

### Basic Test Execution
```bash
# Run all E2E tests
npm run test:e2e

# Run specific test suite
npm run test:e2e:journeys
npm run test:e2e:accessibility  
npm run test:e2e:performance
npm run test:e2e:api

# Run with UI mode (interactive)
npm run test:e2e:ui

# Run in headed mode (see browser)
npm run test:e2e:headed

# Debug mode (step through tests)
npm run test:e2e:debug
```

## Test Environment Setup

### Environment Variables
Create `.env.test` file in project root:
```bash
# Application URLs
PLAYWRIGHT_BASE_URL=http://localhost:5173
API_BASE_URL=http://localhost:5173/api

# Database Configuration
SUPABASE_URL=http://localhost:54321
SUPABASE_ANON_KEY=your-test-anon-key
SUPABASE_SERVICE_KEY=your-test-service-key

# Test Configuration
TEST_USER_EMAIL=test.user@example.com
TEST_USER_PASSWORD=TestPassword123!
TEST_COACH_EMAIL=test.coach@example.com
TEST_COACH_PASSWORD=CoachPassword123!

# Performance Thresholds
MAX_PAGE_LOAD_TIME=3000
MAX_API_RESPONSE_TIME=1000
```

### Local Development Server
```bash
# Start the application
npm run dev

# In another terminal, run tests
npm run test:e2e
```

### Database Setup for Testing
```bash
# Reset test database
npm run test:database:health

# Seed test data (automatically done by tests)
# Data is seeded in global-setup.ts
```

## Test Configuration

### Playwright Configuration Files

#### Main Config: `playwright.e2e.config.ts`
- **Browser Support**: Chromium, Firefox, WebKit
- **Mobile Testing**: Chrome Mobile, Safari Mobile, iPad
- **Network Simulation**: Slow 3G testing
- **Parallel Execution**: Optimized for CI/CD
- **Reporting**: HTML, JSON, JUnit formats

#### Browser-Specific Testing
```bash
# Test specific browsers
npm run test:e2e:chromium
npm run test:e2e:firefox  
npm run test:e2e:webkit

# Test mobile devices
npm run test:e2e:mobile
```

### Test Data Management

#### Test Database Seeding
The test suite automatically:
1. Creates test users with different roles
2. Seeds couples, coaches, and assessment data
3. Sets up support tickets and test cases
4. Configures authentication states

#### Test Data Structure
```typescript
interface TestData {
  users: TestUserData[];
  coaches: TestCoachData[];
  couples: CoupleData[];
  assessments: AssessmentData[];
  supportTickets: TicketData[];
}
```

## Test Suite Organization

### Directory Structure
```
tests/e2e/
├── fixtures/           # Test data and auth states
├── page-objects/       # Page Object Model classes
├── suites/            # Test specifications
│   ├── user-journeys/ # End-to-end user workflows
│   ├── api-integration/ # API and backend testing
│   ├── accessibility/ # WCAG compliance tests
│   └── performance/   # Load time and metrics
└── utils/             # Test utilities and helpers
```

### Test Suites Overview

#### 1. User Journey Tests (`user-journeys/`)
- **couple-registration-flow.spec.ts**: Complete registration workflow
- **dashboard-navigation.spec.ts**: Dashboard functionality and navigation
- **assessment-completion.spec.ts**: Assessment module testing

**Coverage**:
- Registration and onboarding flows
- Authentication and session management
- Dashboard functionality
- Assessment completion workflows
- Profile management
- Coach assignment and communication

#### 2. API Integration Tests (`api-integration/`)
- **authentication-api.spec.ts**: Auth endpoints testing
- **database-operations.spec.ts**: CRUD operations validation

**Coverage**:
- REST API endpoint validation
- Database CRUD operations
- Authentication and authorization
- Error handling and edge cases
- Request/response validation
- Rate limiting and security

#### 3. Accessibility Tests (`accessibility/`)
- **wcag-compliance.spec.ts**: WCAG 2.1 AA compliance testing

**Coverage**:
- WCAG 2.1 AA compliance
- Screen reader compatibility
- Keyboard navigation
- Color contrast and visual accessibility
- Focus management
- ARIA attributes and semantic HTML

#### 4. Performance Tests (`performance/`)
- **load-time-measurements.spec.ts**: Core Web Vitals and performance metrics

**Coverage**:
- Core Web Vitals (LCP, FID, CLS)
- Page load time measurements
- JavaScript bundle optimization
- Image loading performance
- Mobile performance testing
- Memory usage monitoring

## Running Tests

### Development Workflow

#### 1. Before Starting Development
```bash
# Ensure all tests pass
npm run test:e2e

# Run specific tests related to your changes
npm run test:e2e -- --grep "registration"
```

#### 2. During Development
```bash
# Run tests in watch mode (if implemented)
npm run test:e2e -- --watch

# Run specific test file
npx playwright test tests/e2e/suites/user-journeys/couple-registration-flow.spec.ts

# Debug specific test
npm run test:e2e:debug -- --grep "should complete registration"
```

#### 3. Before Committing
```bash
# Full test suite
npm run test:all

# Generate test report
npm run test:e2e:report
```

### CI/CD Integration

#### GitHub Actions Workflow
```yaml
name: E2E Tests
on: [push, pull_request]
jobs:
  e2e-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: npm ci
      - name: Install Playwright
        run: npm run test:e2e:install
      - name: Run E2E tests
        run: npm run test:ci
      - name: Upload test results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: test-results/
```

#### Docker Testing
```bash
# Run tests in Docker container
docker run --rm -it \
  -v $(pwd):/workspace \
  -w /workspace \
  mcr.microsoft.com/playwright:v1.40.0-focal \
  npm run test:e2e
```

## Debugging Tests

### Interactive Debugging

#### Playwright Inspector
```bash
# Debug with inspector
npm run test:e2e:debug

# Debug specific test
npx playwright test --debug tests/e2e/suites/user-journeys/couple-registration-flow.spec.ts
```

#### UI Mode
```bash
# Interactive test runner
npm run test:e2e:ui
```

Features:
- Visual test execution
- Step-by-step debugging
- Test result analysis
- Screenshot comparison

### Common Debugging Techniques

#### 1. Screenshots and Videos
Tests automatically capture:
- Screenshots on failure
- Videos for failed tests
- Full page screenshots for visual comparison

#### 2. Console Logs
```typescript
// Add debugging in tests
console.log('Current URL:', page.url());
console.log('Element text:', await element.textContent());

// Page console logs
page.on('console', msg => console.log('PAGE LOG:', msg.text()));
```

#### 3. Network Monitoring
```typescript
// Monitor API calls
page.on('response', response => {
  if (response.url().includes('/api/')) {
    console.log(`${response.status()} ${response.url()}`);
  }
});
```

### Test Analysis

#### HTML Reports
```bash
# Generate and open HTML report
npm run test:e2e:report
```

Report includes:
- Test execution timeline
- Screenshots and videos
- Error details and stack traces
- Performance metrics
- Cross-browser results

#### JSON Reports
```bash
# View JSON report
cat test-results/e2e-results.json | jq
```

## Best Practices

### Writing Maintainable Tests

#### 1. Use Page Object Model
```typescript
// Good: Using page objects
const loginPage = new LoginPage(page);
await loginPage.login('user@example.com', 'password');

// Bad: Direct page interactions
await page.fill('#email', 'user@example.com');
await page.fill('#password', 'password');
await page.click('#login-btn');
```

#### 2. Implement Proper Waiting
```typescript
// Good: Wait for specific conditions
await page.waitForSelector('[data-testid="dashboard"]');
await expect(page.locator('.loading')).not.toBeVisible();

// Bad: Arbitrary timeouts
await page.waitForTimeout(3000);
```

#### 3. Use Test Data Builders
```typescript
// Good: Structured test data
const coupleData = testDataManager.generateCoupleData({
  relationshipStart: '2023-01-01',
  goals: ['communication', 'trust']
});

// Bad: Inline test data
const coupleData = {
  partner_a_email: 'test1@example.com',
  partner_b_email: 'test2@example.com',
  // ... more properties
};
```

### Performance Optimization

#### 1. Parallel Execution
```typescript
// Configure parallel execution
test.describe.configure({ mode: 'parallel' });

// Run independent tests in parallel
test.describe('Independent Tests', () => {
  test('test 1', async ({ page }) => { /* */ });
  test('test 2', async ({ page }) => { /* */ });
});
```

#### 2. Efficient Test Data Setup
```typescript
// Use beforeAll for expensive setup
test.beforeAll(async () => {
  await setupTestDatabase();
  await seedTestData();
});

// Use beforeEach for lightweight setup
test.beforeEach(async ({ page }) => {
  await page.goto('/dashboard');
});
```

#### 3. Smart Test Isolation
```typescript
// Isolate tests properly
test.describe('User Management', () => {
  test.beforeEach(async ({ context }) => {
    // Clear storage state
    await context.clearCookies();
    await context.clearPermissions();
  });
});
```

## Troubleshooting

### Common Issues

#### 1. Tests Timeout
```bash
# Increase timeout globally
npx playwright test --timeout=60000

# Or in specific test
test('slow test', async ({ page }) => {
  test.setTimeout(60000);
  // test implementation
});
```

#### 2. Element Not Found
```typescript
// Better element selection
await page.waitForSelector('[data-testid="submit-btn"]');
const submitBtn = page.locator('[data-testid="submit-btn"]');
await expect(submitBtn).toBeVisible();
await submitBtn.click();
```

#### 3. Authentication Issues
```bash
# Clear auth states
rm -rf tests/e2e/fixtures/auth-states/*.json

# Regenerate auth states
npm run test:e2e -- --project=setup
```

#### 4. Database State Issues
```bash
# Reset test database
npm run test:database:health

# Verify database connections
node test-db-connection.js
```

### Getting Help

#### Documentation Resources
- [Playwright Documentation](https://playwright.dev/docs/)
- [Testing Best Practices](https://playwright.dev/docs/best-practices)
- [Page Object Model Guide](https://playwright.dev/docs/pom)

#### Internal Resources
- **Test Issues**: Create GitHub issue with `test` label
- **Flaky Tests**: Tag with `flaky-test` label
- **Performance Issues**: Include performance metrics in report

#### Contact Information
- **QA Team**: [qa-team@heartconnect.com]
- **DevOps**: [devops@heartconnect.com]
- **Engineering**: [engineering@heartconnect.com]

---

## Appendix

### Useful Commands Cheat Sheet

```bash
# Installation
npm run test:e2e:install     # Install Playwright browsers
npm run test:e2e:install-deps # Install system dependencies

# Execution
npm run test:e2e             # Run all tests
npm run test:e2e:headed      # Run with browser UI
npm run test:e2e:debug       # Debug mode
npm run test:e2e:ui          # Interactive UI mode

# Browser-specific
npm run test:e2e:chromium    # Chrome only
npm run test:e2e:firefox     # Firefox only
npm run test:e2e:webkit      # Safari only
npm run test:e2e:mobile      # Mobile devices

# Test suites
npm run test:e2e:journeys    # User journey tests
npm run test:e2e:accessibility # Accessibility tests
npm run test:e2e:performance # Performance tests
npm run test:e2e:api         # API integration tests

# Reporting
npm run test:e2e:report      # Open HTML report
cat test-results/e2e-results.json # View JSON results

# Maintenance
npm run test:all             # All tests (unit + e2e)
npm run test:ci              # CI pipeline tests
```

### Environment Configuration Template

```bash
# .env.test
PLAYWRIGHT_BASE_URL=http://localhost:5173
API_BASE_URL=http://localhost:5173/api
SUPABASE_URL=http://localhost:54321
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key
TEST_USER_EMAIL=test@example.com
TEST_USER_PASSWORD=TestPassword123!
HEADLESS=true
SLOW_MO=0
TIMEOUT=30000
RETRIES=2
```

This comprehensive guide provides everything needed to effectively run, debug, and maintain the HeartConnect E2E testing framework.