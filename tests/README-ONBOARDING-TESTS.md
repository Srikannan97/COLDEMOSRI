# Enhanced User Onboarding Flow - Comprehensive Test Suite

This directory contains a comprehensive test suite for the enhanced user onboarding flow, covering all aspects of functionality, accessibility, performance, and user experience.

## Test Suite Overview

### 📁 Test Structure

```
tests/
├── e2e/
│   └── enhanced-user-onboarding.e2e.ts       # End-to-end flow tests
├── unit/
│   └── components/
│       └── UserOnboardingDashboard.test.tsx  # Component unit tests
├── integration/
│   ├── error-handling-onboarding.test.ts     # Error handling tests
│   └── dashboard-navigation.test.ts          # Navigation integration tests
├── visual/
│   └── onboarding-visual-regression.spec.ts  # Visual regression tests
├── accessibility/
│   └── onboarding-accessibility.spec.ts      # Accessibility compliance tests
├── utils/
│   ├── ai-analysis-simulation.ts             # AI analysis mocking utilities
│   └── database-mocking.ts                   # Database testing utilities
└── config/
    └── onboarding-test-config.ts             # Centralized test configuration
```

## 🚀 Quick Start

### Prerequisites

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install

# Install accessibility testing tools
npm install --save-dev axe-playwright @axe-core/playwright
```

### Running Tests

```bash
# Run all onboarding tests
npm test -- tests/e2e/enhanced-user-onboarding.e2e.ts
npm test -- tests/unit/components/UserOnboardingDashboard.test.tsx

# Run specific test categories
npx playwright test tests/e2e/enhanced-user-onboarding.e2e.ts
npx playwright test tests/visual/onboarding-visual-regression.spec.ts
npx playwright test tests/accessibility/onboarding-accessibility.spec.ts

# Run with specific browsers
npx playwright test --project="Desktop Chrome"
npx playwright test --project="Mobile Safari"

# Generate test reports
npx playwright test --reporter=html
npx playwright show-report
```

## 📊 Test Categories

### 1. End-to-End Tests (`e2e/enhanced-user-onboarding.e2e.ts`)

**Coverage**: Complete user journey from welcome page to dashboard navigation

**Key Test Areas**:
- Welcome page rendering and pair code display
- Personal details form validation and submission
- Analysis selection with real-time status tracking
- Background AI analysis simulation and status updates
- View Results modal functionality
- Navigation between steps and to dashboard
- Error handling and edge cases
- Mobile and responsive design
- Performance under different conditions

**Test Scenarios**:
```typescript
// Example test structure
describe('Welcome Page', () => {
  test('should display welcome message and pair code');
  test('should copy pair code to clipboard');
  test('should navigate to profile step');
});

describe('Analysis Status Tracking', () => {
  test('should show loading spinners for running analyses');
  test('should update status badges in real-time');
  test('should handle failed analysis gracefully');
});
```

### 2. Unit Tests (`unit/components/UserOnboardingDashboard.test.tsx`)

**Coverage**: Component logic and state management

**Key Test Areas**:
- Component rendering in different states
- Form validation and data handling
- Analysis status state management
- Navigation logic and parameter passing
- Error boundary behavior
- Props and context integration

**Mock Dependencies**:
- React Router hooks (`useNavigate`, `useSearchParams`)
- Authentication context
- AI Analysis Service
- Clipboard API

### 3. Visual Regression Tests (`visual/onboarding-visual-regression.spec.ts`)

**Coverage**: UI consistency across browsers and states

**Key Test Areas**:
- Welcome page layout and styling
- Profile form appearance and states
- Analysis selection cards and status badges
- Loading states and animations
- Modal dialogs and overlays
- Mobile and tablet responsive layouts
- Status color coding and visual indicators
- Cross-browser rendering consistency

**Visual Test Configuration**:
```typescript
// Disable animations for consistent screenshots
const visualConfig = {
  threshold: 0.3,
  maxDiffPixels: 100,
  animations: 'disabled'
};
```

### 4. Accessibility Tests (`accessibility/onboarding-accessibility.spec.ts`)

**Coverage**: WCAG 2.1 AA compliance and assistive technology support

**Key Test Areas**:
- Automated accessibility scanning with axe-core
- Keyboard navigation and focus management
- Screen reader compatibility and ARIA labels
- Form accessibility and labeling
- Color contrast and visual indicators
- Mobile accessibility and touch targets
- Cognitive accessibility and clear language

**Accessibility Standards**:
- WCAG 2.1 Level AA compliance
- 4.5:1 color contrast ratio minimum
- 44px minimum touch target size
- Proper heading hierarchy
- Keyboard navigation support
- Screen reader compatibility

### 5. Error Handling Tests (`integration/error-handling-onboarding.test.ts`)

**Coverage**: Graceful error handling and recovery

**Key Test Areas**:
- Network failure scenarios
- Database connection issues
- AI service downtime and rate limiting
- Form validation errors
- State corruption and recovery
- Browser compatibility issues
- Graceful degradation strategies

**Error Scenarios Tested**:
```typescript
// Network errors
test('should handle complete network failure gracefully');
test('should handle API timeouts with appropriate feedback');
test('should recover from intermittent network issues');

// Service errors
test('should handle AI service downtime');
test('should handle AI rate limiting');
test('should handle database connection failures');
```

### 6. Navigation Integration Tests (`integration/dashboard-navigation.test.ts`)

**Coverage**: Complete navigation flow and parameter preservation

**Key Test Areas**:
- URL parameter handling and preservation
- Navigation between onboarding steps
- Dashboard routing with correct parameters
- Back navigation and state recovery
- Deep linking and external navigation
- Multi-partner navigation scenarios

## 🛠️ Test Utilities

### AI Analysis Simulation (`utils/ai-analysis-simulation.ts`)

Provides realistic simulation of AI analysis processes:

```typescript
import { AIAnalysisSimulator, globalSimulator } from '../utils/ai-analysis-simulation';

// Simulate analysis progression
const simulator = new AIAnalysisSimulator();
await simulator.startAnalysis('astrology', {
  runningDuration: 2000,
  successProbability: 0.9,
  includeProgress: true
});

// Mock service for testing
const mockService = new AnalysisServiceMock();
const mockedService = mockService.mockAnalysisService();
```

### Database Mocking (`utils/database-mocking.ts`)

Comprehensive database mocking for Supabase operations:

```typescript
import { DatabaseMocker, createDatabaseTestEnvironment } from '../utils/database-mocking';

// Setup test environment
const { mocker, utils, supabaseMock } = createDatabaseTestEnvironment();

// Simulate realistic scenarios
mocker.setupRealisticScenarios();

// Test analysis progression
await mocker.simulateAnalysisProgression('user-id', 'astrology', 3000);
```

## ⚙️ Configuration

### Test Configuration (`config/onboarding-test-config.ts`)

Centralized configuration for all test types:

```typescript
import { defaultOnboardingConfig, accessibilityConfig, visualConfig } from '../config/onboarding-test-config';

// Use different configs for different test types
const config = mergeConfig(defaultOnboardingConfig, {
  timeout: 60000,
  retries: 2
});
```

**Available Configurations**:
- `defaultOnboardingConfig` - Standard E2E testing
- `accessibilityConfig` - Accessibility testing with extended timeouts
- `visualConfig` - Visual regression with animation disabled
- `performanceConfig` - Performance testing with single worker

### Test Data and Constants

```typescript
import { testData, selectors, mockRoutes } from '../config/onboarding-test-config';

// Use predefined test data
const user = testData.validUser;
const pairCode = testData.pairCodes.valid;

// Use standardized selectors
await page.click(selectors.welcome.getStartedButton);
await page.fill(selectors.profile.dateField, '1990-05-15');
```

## 📈 Running Different Test Types

### Smoke Tests (Critical Path)
```bash
npx playwright test --grep "@smoke"
```

### Full Regression Suite
```bash
npx playwright test tests/e2e/ tests/integration/
```

### Accessibility Compliance
```bash
npx playwright test tests/accessibility/
```

### Visual Regression
```bash
npx playwright test tests/visual/ --update-snapshots  # Update baselines
npx playwright test tests/visual/                     # Compare against baselines
```

### Performance Testing
```bash
npx playwright test tests/performance/ --workers=1
```

### Cross-Browser Testing
```bash
npx playwright test --project="Desktop Chrome" --project="Desktop Firefox" --project="Desktop Safari"
```

### Mobile Testing
```bash
npx playwright test --project="Mobile Chrome" --project="Mobile Safari"
```

## 🐛 Debugging Tests

### Running in Debug Mode
```bash
# Debug specific test
npx playwright test tests/e2e/enhanced-user-onboarding.e2e.ts --debug

# Run with headed browser
npx playwright test --headed

# Generate detailed trace
npx playwright test --trace=on
```

### Viewing Test Results
```bash
# Generate HTML report
npx playwright test --reporter=html

# Show report
npx playwright show-report

# View trace files
npx playwright show-trace trace.zip
```

### Common Debug Patterns
```typescript
// Add debugging breakpoints
await page.pause(); // Pauses execution for manual inspection

// Take screenshots at specific points
await page.screenshot({ path: 'debug-screenshot.png' });

// Log page content for debugging
console.log(await page.content());

// Check element visibility
console.log('Button visible:', await page.locator('button').isVisible());
```

## 📋 Test Coverage Reports

### Generating Coverage
```bash
# Run tests with coverage
npm test -- --coverage

# Generate detailed HTML coverage report
npm run test:coverage
```

### Coverage Targets
- **Statements**: >80%
- **Branches**: >75%
- **Functions**: >80%
- **Lines**: >80%

## 🔧 Maintenance and Updates

### Adding New Tests

1. **Identify test category** (E2E, unit, visual, accessibility)
2. **Use appropriate utilities** from `utils/` directory
3. **Follow existing patterns** and naming conventions
4. **Add to CI pipeline** if needed

### Updating Visual Baselines
```bash
# Update all visual baselines
npx playwright test tests/visual/ --update-snapshots

# Update specific test baselines
npx playwright test tests/visual/onboarding-visual-regression.spec.ts --update-snapshots
```

### Performance Baseline Updates
```bash
# Run performance tests and update thresholds
npx playwright test tests/performance/ --reporter=json > performance-results.json
```

## 🎯 Test Best Practices

### 1. Test Organization
- Group related tests in `describe` blocks
- Use descriptive test names that explain behavior
- Follow AAA pattern (Arrange, Act, Assert)

### 2. Test Data Management
- Use test utilities for consistent data
- Clean up test data after tests
- Use realistic but safe test data

### 3. Error Handling
- Test both happy path and error scenarios
- Use proper assertions with meaningful messages
- Handle async operations correctly

### 4. Performance
- Use appropriate timeouts
- Minimize test execution time
- Run tests in parallel where possible

### 5. Maintainability
- Use page object model for complex flows
- Extract common operations to utilities
- Keep tests focused and atomic

## 🔍 Troubleshooting

### Common Issues

1. **Flaky Tests**
   - Use proper waits instead of fixed timeouts
   - Ensure test isolation
   - Check for timing issues

2. **Visual Test Failures**
   - Check for animation interference
   - Verify consistent test environment
   - Update baselines if UI intentionally changed

3. **Accessibility Test Failures**
   - Review WCAG guidelines
   - Test with actual assistive technology
   - Check for proper ARIA implementation

4. **Performance Test Variations**
   - Run on consistent hardware
   - Consider network conditions
   - Account for system load

### Getting Help

- Check test logs and traces
- Use debugging tools and breakpoints
- Review similar test implementations
- Check browser developer tools during test execution

## 🚀 Continuous Integration

The test suite is designed to run in CI/CD pipelines with:
- Automatic retry on flaky tests
- Parallel execution for faster results
- Comprehensive reporting and artifact storage
- Integration with quality gates

### CI Configuration Example
```yaml
- name: Run Onboarding Tests
  run: |
    npx playwright test tests/e2e/enhanced-user-onboarding.e2e.ts
    npx playwright test tests/accessibility/onboarding-accessibility.spec.ts

- name: Upload Test Results
  uses: actions/upload-artifact@v2
  with:
    name: test-results
    path: test-results/
```

This comprehensive test suite ensures the enhanced user onboarding flow is reliable, accessible, performant, and provides an excellent user experience across all supported platforms and browsers.