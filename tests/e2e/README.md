# HeartConnect E2E Testing Framework

## Overview

This comprehensive End-to-End (E2E) testing framework for HeartConnect provides automated testing across all user journeys, API integrations, accessibility compliance, and performance metrics. Built with Playwright and TypeScript, it ensures the application works flawlessly across different browsers, devices, and usage scenarios.

## 🎯 Features

### ✅ Comprehensive Test Coverage
- **User Journey Testing**: Complete workflows from registration to dashboard usage
- **API Integration Testing**: Backend endpoints and database operations validation
- **Accessibility Testing**: WCAG 2.1 AA compliance verification
- **Performance Testing**: Core Web Vitals and load time measurements
- **Cross-Browser Testing**: Chrome, Firefox, Safari, and mobile devices
- **Support System Testing**: Help desk and ticket management workflows

### 🚀 Advanced Capabilities
- **Multi-Browser Parallel Execution**: Tests run simultaneously across browsers
- **Mobile Device Simulation**: iPhone, Android, and tablet testing
- **Network Condition Testing**: Slow 3G and WiFi performance validation
- **Accessibility Audit Integration**: Automated WCAG compliance checking
- **Performance Metrics**: Real-time Core Web Vitals monitoring
- **Visual Regression Testing**: Screenshot comparison and validation
- **Database Test Data Management**: Automated seeding and cleanup

### 📊 Detailed Reporting
- **HTML Reports**: Interactive test results with screenshots and videos
- **JSON Export**: Machine-readable results for CI/CD integration
- **JUnit XML**: Test management system compatibility
- **Custom Metrics**: Performance and accessibility compliance tracking
- **CI/CD Integration**: GitHub Actions workflow with artifact management

## 🛠 Quick Setup

### Prerequisites
```bash
# Node.js 18+ required
node --version  # Should be 18.0.0 or higher

# Install project dependencies
npm install

# Install Playwright browsers and system dependencies
npm run test:e2e:install
npm run test:e2e:install-deps
```

### Environment Configuration
Create `.env.test` file:
```bash
# Application URLs
PLAYWRIGHT_BASE_URL=http://localhost:5173
API_BASE_URL=http://localhost:5173/api

# Database Configuration  
SUPABASE_URL=http://localhost:54321
SUPABASE_ANON_KEY=your-test-anon-key
SUPABASE_SERVICE_KEY=your-test-service-key

# Test Credentials
TEST_USER_EMAIL=test.user@example.com
TEST_USER_PASSWORD=TestPassword123!
```

### Quick Start Commands
```bash
# Run all E2E tests
npm run test:e2e

# Run with interactive UI
npm run test:e2e:ui

# Run specific test suite
npm run test:e2e:journeys        # User journey tests
npm run test:e2e:accessibility   # Accessibility tests
npm run test:e2e:performance     # Performance tests
npm run test:e2e:api            # API integration tests

# Browser-specific testing
npm run test:e2e:chromium       # Chrome only
npm run test:e2e:firefox        # Firefox only
npm run test:e2e:webkit         # Safari only
npm run test:e2e:mobile         # Mobile devices

# Debug and development
npm run test:e2e:debug          # Step-through debugging
npm run test:e2e:headed         # Run with browser UI visible
npm run test:e2e:report         # View HTML test report
```

## 📁 Framework Architecture

### Directory Structure
```
tests/e2e/
├── docs/                       # Documentation
│   ├── MANUAL_TEST_CASES.md    # Manual testing procedures
│   └── TEST_EXECUTION_GUIDE.md # Detailed execution guide
├── fixtures/                   # Test data and configurations
│   ├── auth-states/            # Authentication state storage
│   └── test-data.json         # Static test data definitions
├── page-objects/               # Page Object Model classes
│   ├── base-page.ts           # Base page functionality
│   ├── auth-pages.ts          # Authentication pages
│   ├── dashboard-pages.ts     # Dashboard and navigation
│   ├── support-pages.ts       # Support system pages
│   └── index.ts               # Page object exports
├── suites/                     # Test specifications
│   ├── user-journeys/         # End-to-end user workflows
│   │   ├── couple-registration-flow.spec.ts
│   │   ├── dashboard-navigation.spec.ts
│   │   └── assessment-completion.spec.ts
│   ├── api-integration/       # Backend API testing
│   │   ├── authentication-api.spec.ts
│   │   └── database-operations.spec.ts
│   ├── accessibility/         # WCAG compliance testing
│   │   └── wcag-compliance.spec.ts
│   └── performance/           # Performance and metrics
│       └── load-time-measurements.spec.ts
├── utils/                      # Testing utilities
│   ├── database-seeder.ts     # Test data seeding
│   ├── test-data-manager.ts   # Test data management
│   ├── custom-reporter.ts     # Custom test reporting
│   ├── global-setup.ts        # Global test setup
│   └── global-teardown.ts     # Global cleanup
├── global.setup.ts            # Playwright global setup
├── global.teardown.ts         # Playwright global teardown
└── README.md                   # This file
```

### Key Components

#### Page Object Model
```typescript
// Example: Using page objects for maintainable tests
const pageManager = new PageObjectManager(page);
await pageManager.registrationPage.registerCouple(testData);
await pageManager.couplesDashboard.navigateToAssessment();
```

#### Test Data Management
```typescript
// Automated test data seeding and cleanup
const testDataManager = new TestDataManager();
const testUsers = await testDataManager.createTestUsers();
```

#### Custom Reporting
```typescript
// Detailed reporting with metrics and artifacts
interface E2ETestReport {
  summary: TestSummary;
  accessibility: AccessibilityResults;
  performance: PerformanceMetrics;
  coverage: CoverageData;
}
```

## 🧪 Test Suites

### 1. User Journey Tests (`user-journeys/`)

**Purpose**: Validate complete user workflows from start to finish

**Test Cases**:
- **Couple Registration Flow**: Complete registration, consent management, and onboarding
- **Dashboard Navigation**: Dashboard functionality, navigation, and user interactions
- **Assessment Completion**: Full assessment workflow with progress tracking and results

**Coverage**:
- User registration and authentication
- Onboarding and consent management  
- Dashboard functionality and navigation
- Assessment module completion
- Profile management and settings
- Coach assignment and communication

### 2. API Integration Tests (`api-integration/`)

**Purpose**: Validate backend API endpoints and database operations

**Test Cases**:
- **Authentication API**: Login, registration, token management, and security
- **Database Operations**: CRUD operations, data validation, and integrity

**Coverage**:
- REST API endpoint validation
- Authentication and authorization flows
- Database CRUD operations and transactions
- Data validation and constraint enforcement
- Error handling and edge cases
- Rate limiting and security measures

### 3. Accessibility Tests (`accessibility/`)

**Purpose**: Ensure WCAG 2.1 AA compliance and assistive technology compatibility

**Test Cases**:
- **WCAG Compliance**: Automated accessibility auditing with axe-core
- **Screen Reader Compatibility**: Proper labeling and ARIA attributes
- **Keyboard Navigation**: Full keyboard accessibility verification
- **Focus Management**: Proper focus handling and visual indicators

**Coverage**:
- WCAG 2.1 Level AA compliance
- Screen reader compatibility (NVDA/JAWS/VoiceOver)
- Keyboard navigation and interaction
- Color contrast and visual accessibility
- Focus management in modals and dynamic content
- Semantic HTML and ARIA attribute validation

### 4. Performance Tests (`performance/`)

**Purpose**: Validate application performance and Core Web Vitals

**Test Cases**:
- **Load Time Measurements**: Page load times and Core Web Vitals
- **Memory Usage Monitoring**: JavaScript heap size and memory leaks
- **Network Optimization**: Bundle size and caching strategies

**Coverage**:
- Core Web Vitals (LCP, FID, CLS, FCP, TTFB)
- Page load time measurements
- JavaScript bundle optimization
- Image loading and optimization
- Mobile performance validation
- Memory usage and leak detection

## 🔧 Configuration

### Playwright Configuration (`playwright.e2e.config.ts`)

```typescript
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  
  // Multi-browser testing
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
    { name: 'Mobile Safari', use: { ...devices['iPhone 12'] } },
  ],
  
  // Advanced reporting
  reporter: [
    ['html', { open: 'never' }],
    ['json', { outputFile: 'test-results/e2e-results.json' }],
    ['junit', { outputFile: 'test-results/e2e-junit.xml' }],
    ['./tests/e2e/utils/custom-reporter.ts']
  ]
});
```

### Browser Support Matrix

| Browser | Desktop | Mobile | Accessibility | Performance |
|---------|---------|---------|---------------|-------------|
| Chrome | ✅ | ✅ | ✅ | ✅ |
| Firefox | ✅ | ❌ | ✅ | ✅ |
| Safari | ✅ | ✅ | ✅ | ✅ |
| Edge | ✅* | ❌ | ✅* | ✅* |

*Edge testing uses Chromium engine

### Device Testing Matrix

| Device Type | Resolution | Orientation | Network | Tests |
|-------------|------------|-------------|---------|-------|
| Desktop | 1920x1080 | Landscape | WiFi | All |
| Laptop | 1366x768 | Landscape | WiFi | All |
| Tablet | 768x1024 | Both | WiFi/3G | Core |
| Mobile | 375x667 | Both | 3G/WiFi | Core |

## 🚀 CI/CD Integration

### GitHub Actions Workflow

The framework includes a complete CI/CD setup with:

- **Multi-browser parallel execution**
- **Mobile device testing**
- **Accessibility audit reporting**
- **Performance benchmarking**
- **Artifact management and retention**
- **PR comment integration**
- **Failure screenshot/video capture**

```yaml
# .github/workflows/e2e-tests.yml
name: E2E Tests
on: [push, pull_request]
jobs:
  e2e-tests:
    strategy:
      matrix:
        browser: [chromium, firefox, webkit]
        shard: [1/4, 2/4, 3/4, 4/4]
```

### Test Execution Strategy

1. **Build Phase**: Application build and artifact preparation
2. **Parallel Testing**: Sharded execution across browsers
3. **Mobile Testing**: Device-specific test execution
4. **Specialty Testing**: Accessibility and performance audits
5. **Result Consolidation**: Report generation and artifact management
6. **Cleanup**: Old workflow run and artifact cleanup

## 📈 Metrics and Reporting

### Test Execution Metrics
- **Total Test Count**: 50+ comprehensive test cases
- **Cross-Browser Coverage**: 3 desktop + 2 mobile browsers
- **Execution Time**: ~15 minutes parallel execution
- **Success Rate**: Target >95% pass rate
- **Coverage**: User journeys, API, accessibility, performance

### Performance Thresholds
- **Page Load Time**: <3 seconds
- **Largest Contentful Paint**: <2.5 seconds
- **First Input Delay**: <100ms
- **Cumulative Layout Shift**: <0.1
- **API Response Time**: <1 second

### Accessibility Standards
- **WCAG Level**: 2.1 AA compliance
- **Color Contrast**: 4.5:1 minimum ratio
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader**: NVDA/JAWS/VoiceOver compatible
- **Focus Management**: Proper focus indicators

## 🐛 Debugging and Troubleshooting

### Interactive Debugging
```bash
# Playwright Inspector for step-by-step debugging
npm run test:e2e:debug

# UI mode for interactive test execution
npm run test:e2e:ui

# Headed mode to see browser actions
npm run test:e2e:headed
```

### Common Issues and Solutions

#### Test Timeouts
```typescript
// Increase timeout for slow operations
test.setTimeout(60000);
await page.waitForLoadState('networkidle', { timeout: 30000 });
```

#### Element Selection Issues
```typescript
// Use data-testid attributes for reliable selection
await page.locator('[data-testid="submit-button"]').click();

// Wait for elements to be available
await page.waitForSelector('[data-testid="dashboard"]');
```

#### Authentication State Issues
```bash
# Clear and regenerate authentication states
rm -rf tests/e2e/fixtures/auth-states/*.json
npm run test:e2e -- --project=setup
```

#### Database State Issues
```bash
# Reset test database to clean state
npm run test:database:health
```

### Debugging Tools and Resources

- **Playwright Inspector**: Step-by-step test execution
- **Browser DevTools**: Console logs and network monitoring
- **Video Recording**: Automatic failure video capture
- **Screenshot Comparison**: Visual regression detection
- **Performance Profiling**: Chrome DevTools integration

## 📚 Documentation

### Available Documentation
- **[Manual Test Cases](docs/MANUAL_TEST_CASES.md)**: Comprehensive manual testing procedures
- **[Test Execution Guide](docs/TEST_EXECUTION_GUIDE.md)**: Detailed setup and execution instructions
- **[Playwright Documentation](https://playwright.dev/docs/)**: Official Playwright resources

### Test Case Documentation Template
```markdown
### TC001: Test Case Title
**Objective**: What this test validates
**Priority**: High/Medium/Low
**Estimated Time**: X minutes

**Pre-conditions**: Required setup
**Test Steps**: 
1. Step one
2. Step two
3. Step three

**Expected Results**: What should happen
**Test Data**: Required data inputs
```

## 🤝 Contributing

### Adding New Tests

1. **Create Test File**: Follow naming convention `feature-name.spec.ts`
2. **Use Page Objects**: Leverage existing page object model
3. **Add Test Data**: Update fixtures with required test data
4. **Document Test Cases**: Add manual test case documentation
5. **Update CI/CD**: Include new tests in appropriate workflow

### Test Development Guidelines

- **Use Page Object Model**: Maintain separation of concerns
- **Implement Proper Waiting**: Avoid arbitrary timeouts
- **Create Reusable Utilities**: Share common functionality
- **Follow Naming Conventions**: Clear, descriptive test names
- **Add Comprehensive Assertions**: Verify expected outcomes
- **Handle Edge Cases**: Test error conditions and boundaries

### Code Review Checklist

- [ ] Tests are deterministic and reliable
- [ ] Page objects are used appropriately
- [ ] Test data is properly managed
- [ ] Assertions are comprehensive
- [ ] Error handling is implemented
- [ ] Documentation is updated

## 📞 Support

### Getting Help

**Technical Issues**:
- Create GitHub issue with `test` label
- Include error logs and screenshots
- Specify browser and environment details

**Flaky Tests**:
- Tag issue with `flaky-test` label
- Provide execution history and patterns
- Include environment and timing information

**Performance Issues**:
- Include performance metrics and comparison data
- Specify test environment and network conditions
- Provide browser DevTools profiles if available

### Contact Information
- **QA Team**: [qa-team@heartconnect.com]
- **Development Team**: [dev-team@heartconnect.com]
- **DevOps Support**: [devops@heartconnect.com]

---

## 🎉 Conclusion

This comprehensive E2E testing framework ensures HeartConnect delivers a high-quality, accessible, and performant experience across all supported browsers and devices. With automated testing for user journeys, API integration, accessibility compliance, and performance metrics, teams can confidently develop and deploy features knowing they maintain the application's quality standards.

The framework's modular architecture, detailed documentation, and CI/CD integration provide a solid foundation for maintaining and expanding test coverage as the application evolves. Regular execution of these tests helps catch regressions early and ensures a consistently excellent user experience.

Happy Testing! 🎭