# HeartConnect Comprehensive Test Suite Documentation

## Overview

This document provides complete documentation for the HeartConnect consolidated test suite, designed to ensure maximum test coverage, reliability, and maintainability across all aspects of the application.

## Table of Contents

1. [Test Architecture](#test-architecture)
2. [Test Categories](#test-categories)
3. [Configuration and Setup](#configuration-and-setup)
4. [Running Tests](#running-tests)
5. [Test Development Guide](#test-development-guide)
6. [Performance Benchmarks](#performance-benchmarks)
7. [Security Testing](#security-testing)
8. [CI/CD Integration](#cicd-integration)
9. [Troubleshooting](#troubleshooting)
10. [Best Practices](#best-practices)

## Test Architecture

### Directory Structure

```
tests/
├── config/
│   └── master-test-config.ts          # Central configuration
├── setup/
│   ├── jest-setup-consolidated.ts     # Global Jest setup
│   ├── integration-setup.ts           # Integration test setup
│   ├── security-setup.ts             # Security test setup
│   └── performance-setup.ts          # Performance test setup
├── unit/
│   └── comprehensive-component-test-suite.test.tsx
├── integration/
│   └── comprehensive-workflow-integration.test.ts
├── e2e/
│   └── suites/
│       └── comprehensive-user-journeys.spec.ts
├── security/
│   └── comprehensive-security-test-suite.test.ts
├── performance/
│   └── comprehensive-performance-test-suite.test.ts
├── api/
│   └── [API test files]
├── accessibility/
│   └── [Accessibility test files]
├── visual/
│   └── [Visual regression test files]
├── __mocks__/
│   └── [Mock files]
├── fixtures/
│   └── [Test fixtures]
├── utils/
│   └── [Test utilities]
└── reporters/
    └── [Custom test reporters]
```

### Test Configuration Hierarchy

1. **Master Configuration** (`master-test-config.ts`): Central configuration for all test types
2. **Jest Configuration** (`jest.config.cjs`): Jest-specific settings
3. **Playwright Configuration** (`playwright.config.consolidated.ts`): E2E test settings
4. **Environment-specific Setup**: Different setups for different test categories

## Test Categories

### 1. Unit Tests

**Purpose**: Test individual components and functions in isolation.

**Coverage**:
- React components (rendering, props, state)
- Service functions and utilities
- Custom hooks
- Type validation
- Error handling
- Edge cases

**Location**: `tests/unit/`

**Example**:
```typescript
describe('AuthModal Component', () => {
  it('renders signin form correctly', () => {
    render(<AuthModal isOpen={true} mode="signin" onClose={jest.fn()} />);
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });
});
```

### 2. Integration Tests

**Purpose**: Test interaction between different parts of the application.

**Coverage**:
- API integration
- Database operations
- Authentication workflows
- File upload systems
- Real-time messaging
- Cross-component communication

**Location**: `tests/integration/`

**Key Features**:
- Mock Supabase client
- WebSocket simulation
- File upload mocking
- Database operation testing

### 3. End-to-End (E2E) Tests

**Purpose**: Test complete user journeys from start to finish.

**Coverage**:
- User registration and onboarding
- Dashboard functionality
- Spiritual analysis workflows
- Anonymous messaging
- Coach interaction
- Privacy settings

**Location**: `tests/e2e/suites/`

**Browsers Tested**:
- Desktop: Chrome, Firefox, Safari
- Mobile: Chrome (Pixel 5), Safari (iPhone 12)
- Tablet: iPad Pro

**Tags**:
- `@e2e`: All E2E tests
- `@critical`: Critical user journeys
- `@mobile`: Mobile-specific tests
- `@regression`: Regression test suite

### 4. Security Tests

**Purpose**: Validate security measures and identify vulnerabilities.

**Coverage**:
- OWASP Top 10 vulnerabilities
- Authentication and authorization
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CSRF protection
- Rate limiting
- Data encryption

**Location**: `tests/security/`

**Key Tests**:
- Injection attacks (SQL, NoSQL, Command)
- Authentication bypass attempts
- Privilege escalation
- Sensitive data exposure
- Session security
- File upload security

### 5. Performance Tests

**Purpose**: Ensure application performs within acceptable limits.

**Coverage**:
- Page load times
- API response times
- Component rendering performance
- Memory usage and leak detection
- CPU utilization
- Load testing
- Stress testing

**Location**: `tests/performance/`

**Benchmarks**:
- Page Load: <3s (acceptable), <1s (excellent)
- API Response: <500ms (acceptable), <100ms (excellent)
- Component Render: <100ms (acceptable), <16ms (excellent)

### 6. API Tests

**Purpose**: Test API endpoints independently.

**Coverage**:
- Authentication endpoints
- Database operations
- File upload/download
- Real-time subscriptions
- Edge functions

**Location**: `tests/api/`

### 7. Accessibility Tests

**Purpose**: Ensure application is accessible to users with disabilities.

**Coverage**:
- WCAG 2.1 compliance
- Screen reader compatibility
- Keyboard navigation
- Color contrast
- Focus management

**Location**: `tests/accessibility/`

### 8. Visual Regression Tests

**Purpose**: Detect unintended visual changes.

**Coverage**:
- Component screenshots
- Page layout validation
- Cross-browser visual consistency

**Location**: `tests/visual/`

## Configuration and Setup

### Master Test Configuration

The `master-test-config.ts` file contains:
- Test environment configurations
- Performance benchmarks
- Security patterns
- Test data fixtures
- Coverage thresholds

### Environment Variables

```bash
# Test Environment
NODE_ENV=test
REACT_APP_ENV=test
VITE_APP_ENV=test

# Supabase Test Configuration
VITE_SUPABASE_URL=https://test.supabase.co
VITE_SUPABASE_ANON_KEY=test-anon-key

# Playwright Configuration
PLAYWRIGHT_BASE_URL=http://localhost:5173
API_BASE_URL=http://localhost:54321

# Test Execution
COLLECT_COVERAGE=true
CI=true
```

### Test Setup Files

1. **Global Setup** (`jest-setup-consolidated.ts`):
   - DOM polyfills
   - Mock implementations
   - Global utilities
   - Environment configuration

2. **Integration Setup** (`integration-setup.ts`):
   - Supabase mocking
   - WebSocket simulation
   - File upload mocking
   - Database operation mocking

3. **Security Setup** (`security-setup.ts`):
   - Security test utilities
   - Vulnerability testing tools
   - Penetration testing helpers

4. **Performance Setup** (`performance-setup.ts`):
   - Performance monitoring tools
   - Benchmarking utilities
   - Memory profiling
   - Load testing helpers

## Running Tests

### Quick Commands

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test categories
npm run test:unit
npm run test:integration
npm run test:security
npm run test:performance

# Run E2E tests
npm run test:e2e
npm run test:e2e:headed
npm run test:e2e:debug

# Run E2E tests on specific browsers
npm run test:e2e:chromium
npm run test:e2e:firefox
npm run test:e2e:webkit

# Run mobile E2E tests
npm run test:e2e:mobile

# Run accessibility tests
npm run test:e2e:accessibility
```

### Master Test Runner

Use the master test runner for advanced execution:

```bash
# Run all test categories
ts-node scripts/test-runner-master.ts

# Run specific categories
ts-node scripts/test-runner-master.ts --categories unit,integration

# Run in parallel
ts-node scripts/test-runner-master.ts --parallel

# Continue on failure
ts-node scripts/test-runner-master.ts --continue-on-failure

# Skip dependencies
ts-node scripts/test-runner-master.ts --skip-dependencies
```

### Test Reports

Test reports are generated in multiple formats:
- **HTML Report**: `test-results/consolidated-html-report/`
- **JSON Report**: `test-results/consolidated-results.json`
- **JUnit XML**: `test-results/consolidated-junit.xml`
- **Coverage Report**: `coverage/`

## Test Development Guide

### Writing Unit Tests

1. **Component Tests**:
```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MyComponent } from './MyComponent';

describe('MyComponent', () => {
  const defaultProps = {
    title: 'Test Title',
    onSubmit: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with correct props', () => {
    render(<MyComponent {...defaultProps} />);
    expect(screen.getByText('Test Title')).toBeInTheDocument();
  });

  it('handles user interactions', async () => {
    const user = userEvent.setup();
    render(<MyComponent {...defaultProps} />);
    
    await user.click(screen.getByRole('button'));
    expect(defaultProps.onSubmit).toHaveBeenCalled();
  });
});
```

2. **Service Tests**:
```typescript
import { apiService } from './apiService';
import { integrationTestUtils } from '../setup/integration-setup';

describe('apiService', () => {
  beforeEach(() => {
    integrationTestUtils.resetAllMocks();
  });

  it('fetches user data successfully', async () => {
    const userData = { id: '1', name: 'Test User' };
    integrationTestUtils.mockSuccessfulDbOperation(userData);

    const result = await apiService.getUser('1');
    
    expect(result.error).toBeNull();
    expect(result.data).toEqual(userData);
  });
});
```

### Writing Integration Tests

```typescript
import { integrationTestUtils } from '../setup/integration-setup';

describe('User Registration Flow', () => {
  beforeEach(() => {
    integrationTestUtils.resetAllMocks();
  });

  it('completes full registration workflow', async () => {
    // Mock successful operations
    integrationTestUtils.mockAuthState(mockUser, mockSession);
    integrationTestUtils.mockSuccessfulDbOperation(profileData);
    
    // Execute workflow
    const result = await registrationWorkflow.execute(userData);
    
    // Verify results
    expect(result.success).toBe(true);
    expect(result.user).toBeDefined();
  });
});
```

### Writing E2E Tests

```typescript
import { test, expect } from '@playwright/test';

test.describe('User Journey', () => {
  test('complete registration and onboarding @e2e @critical', async ({ page }) => {
    // Navigate to application
    await page.goto('/');
    
    // Complete registration
    await page.click('[data-testid="sign-up-button"]');
    await page.fill('[data-testid="email-input"]', 'test@example.com');
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.click('[data-testid="submit-button"]');
    
    // Verify success
    await expect(page.locator('[data-testid="dashboard"]')).toBeVisible();
  });
});
```

### Writing Security Tests

```typescript
import { securityTestUtils } from '../setup/security-setup';

describe('Security Tests', () => {
  test('prevents SQL injection', () => {
    const maliciousInput = "'; DROP TABLE users; --";
    const sanitized = securityTestUtils.testInputSanitization(maliciousInput);
    
    expect(sanitized.isSafe).toBe(false);
    expect(sanitized.sanitized).not.toContain('DROP');
  });
});
```

### Writing Performance Tests

```typescript
import { performanceTestUtils } from '../setup/performance-setup';

describe('Performance Tests', () => {
  test('component renders within time limit', async () => {
    const { result, duration } = await performanceTestUtils.measureExecutionTime(
      () => renderComponent()
    );
    
    expect(duration).toBeLessThan(100); // 100ms limit
    expect(result.rendered).toBe(true);
  });
});
```

## Performance Benchmarks

### Response Time Targets

| Category | Excellent | Good | Acceptable | Poor |
|----------|-----------|------|------------|------|
| Page Load | <1s | <2s | <3s | >3s |
| API Response | <100ms | <300ms | <500ms | >500ms |
| Component Render | <16ms | <33ms | <50ms | >50ms |
| Database Query | <10ms | <50ms | <100ms | >100ms |

### Load Testing Targets

- **Concurrent Users**: Support 100+ concurrent users
- **API Requests**: Handle 1000+ requests per minute
- **Success Rate**: Maintain >95% success rate under load
- **Memory Usage**: Keep memory growth <50MB during operations

## Security Testing

### OWASP Top 10 Coverage

1. **Injection**: SQL, NoSQL, Command injection tests
2. **Broken Authentication**: Password policies, session management
3. **Sensitive Data Exposure**: Encryption, data masking
4. **XML External Entities**: XXE prevention
5. **Broken Access Control**: Authorization, privilege escalation
6. **Security Misconfiguration**: Headers, error handling
7. **Cross-Site Scripting**: XSS prevention, CSP
8. **Insecure Deserialization**: JSON payload validation
9. **Known Vulnerabilities**: Dependency scanning
10. **Insufficient Logging**: Security event logging

### Security Test Categories

- **Authentication Security**: Login, session, token validation
- **Authorization Testing**: Role-based access, privilege checks
- **Input Validation**: Sanitization, injection prevention
- **Data Protection**: Encryption, anonymization, GDPR compliance
- **Network Security**: HTTPS, CORS, rate limiting

## CI/CD Integration

### GitHub Actions Workflow

```yaml
name: Comprehensive Test Suite

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run test:unit
      - run: npm run test:coverage
      
  integration-tests:
    runs-on: ubuntu-latest
    needs: unit-tests
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run test:integration
      
  security-tests:
    runs-on: ubuntu-latest
    needs: unit-tests
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run test:security
      
  e2e-tests:
    runs-on: ubuntu-latest
    needs: [unit-tests, integration-tests]
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npx playwright install
      - run: npm run test:e2e
```

### Test Execution Strategy

1. **Parallel Execution**: Unit and integration tests run in parallel
2. **Dependency Management**: E2E tests only run after unit/integration pass
3. **Failure Fast**: Stop on critical test failures
4. **Comprehensive Reporting**: Aggregate results from all test types

## Troubleshooting

### Common Issues

#### Jest/Testing Library Issues

**Problem**: Tests fail with "Not implemented: HTMLCanvasElement.prototype.getContext"

**Solution**: Mock implementation is provided in `jest-setup-consolidated.ts`

**Problem**: ES Module import errors

**Solution**: 
- Check `transformIgnorePatterns` in Jest config
- Ensure ES module compatibility in setup

#### Playwright E2E Issues

**Problem**: Tests timeout waiting for elements

**Solution**:
- Increase timeouts for specific operations
- Use multiple selectors as fallbacks
- Check element visibility conditions

**Problem**: Browser launch failures in CI

**Solution**:
- Install browser dependencies
- Use headless mode in CI
- Configure proper display settings

#### Security Test Issues

**Problem**: Security tests fail due to missing dependencies

**Solution**: Ensure all security testing utilities are properly mocked

#### Performance Test Issues

**Problem**: Inconsistent performance measurements

**Solution**:
- Run tests multiple times and average
- Account for system load in CI environments
- Use relative performance comparisons

### Debug Commands

```bash
# Debug Jest tests
npm run test -- --verbose --no-cache

# Debug Playwright tests
npm run test:e2e:debug

# Run specific test file
npm run test -- tests/unit/specific-test.test.ts

# Run tests with logging
DEBUG=* npm run test
```

## Best Practices

### Test Organization

1. **Descriptive Test Names**: Use "should do X when Y" format
2. **Arrange-Act-Assert**: Structure tests clearly
3. **Single Responsibility**: One assertion per test when possible
4. **Test Independence**: Each test should be isolated
5. **Cleanup**: Always clean up after tests

### Mock Strategy

1. **Mock External Dependencies**: APIs, databases, third-party services
2. **Keep Mocks Simple**: Don't over-complicate mock implementations
3. **Reset Mocks**: Clear mocks between tests
4. **Mock Consistently**: Use consistent mocking patterns

### Performance Considerations

1. **Parallel Execution**: Run tests in parallel when possible
2. **Selective Testing**: Use focused test runs during development
3. **Resource Management**: Clean up resources after tests
4. **Timeout Management**: Set appropriate timeouts

### Security Testing

1. **Regular Updates**: Keep security tests updated with new threats
2. **Comprehensive Coverage**: Test all input vectors
3. **Real-world Scenarios**: Use actual attack patterns
4. **Continuous Monitoring**: Integrate with security scanning tools

### Documentation

1. **Test Documentation**: Document complex test scenarios
2. **Update Regularly**: Keep documentation current
3. **Example Code**: Provide examples for common patterns
4. **Troubleshooting**: Document common issues and solutions

## Coverage Goals

### Target Coverage Levels

- **Overall**: 80% line coverage
- **Unit Tests**: 85% line coverage
- **Integration Tests**: 75% line coverage
- **Critical Paths**: 95% line coverage
- **Security Features**: 90% line coverage

### Coverage Exclusions

- Configuration files
- Test files themselves
- Third-party integrations
- Development utilities
- Mock implementations

## Maintenance and Updates

### Regular Maintenance Tasks

1. **Update Dependencies**: Keep testing libraries current
2. **Review Test Performance**: Monitor test execution times
3. **Update Test Data**: Refresh fixtures and mock data
4. **Security Updates**: Update security test patterns
5. **Documentation Updates**: Keep documentation current

### Quarterly Reviews

- Analyze test coverage trends
- Review performance benchmarks
- Update security testing patterns
- Assess test suite effectiveness
- Plan improvements and optimizations

## Conclusion

This comprehensive test suite provides robust coverage across all aspects of the HeartConnect application. By following the guidelines and practices outlined in this documentation, developers can maintain high code quality, prevent regressions, and ensure the application meets performance and security requirements.

For additional support or questions about the test suite, refer to the troubleshooting section or consult with the development team.
