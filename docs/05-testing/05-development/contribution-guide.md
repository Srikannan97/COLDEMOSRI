# Testing Contribution Guide

## Overview

This guide provides comprehensive instructions for contributors to the HeartConnect testing infrastructure. Whether you're adding new features, fixing bugs, or improving test coverage, this guide will help you contribute effectively to our testing ecosystem.

## Table of Contents

- [Getting Started](#getting-started)
- [Development Environment Setup](#development-environment-setup)
- [Contribution Workflow](#contribution-workflow)
- [Test Development Guidelines](#test-development-guidelines)
- [Code Review Process](#code-review-process)
- [Testing Standards](#testing-standards)
- [Troubleshooting](#troubleshooting)
- [Resources](#resources)

## Getting Started

### Prerequisites

Before contributing to the HeartConnect testing suite, ensure you have:

- Node.js 18+ installed
- npm or yarn package manager
- Git configured with your credentials
- Access to the HeartConnect repository
- Basic understanding of TypeScript and React

### Quick Setup

```bash
# Clone the repository
git clone https://github.com/your-org/heartconnect.git
cd heartconnect

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your configuration

# Run initial test suite to verify setup
npm run test:unit
npm run test:integration
```

## Development Environment Setup

### IDE Configuration

#### VS Code Extensions (Recommended)

```json
// .vscode/extensions.json
{
  "recommendations": [
    "ms-vscode.vscode-typescript-next",
    "bradlc.vscode-tailwindcss",
    "ms-playwright.playwright",
    "orta.vscode-jest",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-eslint"
  ]
}
```

#### VS Code Settings

```json
// .vscode/settings.json
{
  "typescript.preferences.importModuleSpecifier": "relative",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "jest.autoRun": "off",
  "jest.showCoverageOnLoad": true,
  "playwright.showTrace": true
}
```

### Environment Variables

```bash
# .env.local (for testing)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_APP_ENV=test

# Test database configuration
TEST_DATABASE_URL=postgresql://user:pass@localhost:5432/heartconnect_test
TEST_SUPABASE_URL=https://test-project.supabase.co
TEST_SUPABASE_ANON_KEY=test-anon-key

# Performance testing
PERFORMANCE_TEST_DURATION=30s
PERFORMANCE_MAX_CONCURRENT_USERS=100
```

## Contribution Workflow

### 1. Issue Assignment

```bash
# Check for existing issues
# https://github.com/your-org/heartconnect/issues?q=is%3Aopen+label%3Atesting

# Create new issue if needed
# Use template: Bug Report, Feature Request, or Test Improvement
```

### 2. Branch Creation

```bash
# Create feature branch
git checkout -b test/feature-name

# For bug fixes
git checkout -b test/fix-bug-description

# For test improvements
git checkout -b test/improve-coverage-component
```

### 3. Development Process

#### Write Tests First (TDD)

```typescript
// 1. Write failing test
describe('NewFeature', () => {
  it('should handle new functionality correctly', () => {
    // Arrange
    const input = createTestInput();
    
    // Act
    const result = newFeature(input);
    
    // Assert
    expect(result).toEqual(expectedOutput);
  });
});

// 2. Run test (should fail)
npm run test:unit -- --testNamePattern="NewFeature"

// 3. Implement feature
// 4. Run test (should pass)
// 5. Refactor if needed
```

#### Test Development Checklist

```typescript
// ✅ Test Development Checklist
- [ ] Test follows AAA pattern (Arrange, Act, Assert)
- [ ] Test has descriptive name explaining behavior
- [ ] Test is independent and can run in isolation
- [ ] Test data is created using factories/fixtures
- [ ] Mocks are used appropriately for external dependencies
- [ ] Edge cases and error conditions are tested
- [ ] Test cleanup is implemented (afterEach/afterAll)
- [ ] Performance considerations addressed
- [ ] Security aspects tested if applicable
- [ ] Accessibility tested for UI components
```

### 4. Testing Your Changes

```bash
# Run specific test file
npm run test:unit -- user-service.test.ts

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode during development
npm run test:watch

# Run full test suite
npm run test:all

# Run performance tests
npm run test:performance
```

### 5. Pre-Commit Validation

```bash
# Lint and format code
npm run lint
npm run format

# Type checking
npm run typecheck

# Run affected tests
npm run test:changed

# Security scan
npm run security:scan
```

## Test Development Guidelines

### Creating New Test Files

#### Unit Tests

```typescript
// tests/unit/services/user-service.test.ts
import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { UserService } from '../../../src/services/UserService';
import { TestDatabaseManager } from '../../utils/test-database-manager';
import { createMockUser } from '../../utils/mock-factories';

describe('UserService', () => {
  let userService: UserService;
  let testDb: TestDatabaseManager;

  beforeEach(() => {
    userService = new UserService();
    testDb = new TestDatabaseManager();
  });

  afterEach(async () => {
    await testDb.cleanupTestData();
  });

  describe('createUser', () => {
    it('should create user with valid data', async () => {
      // Arrange
      const userData = createMockUser({
        email: 'newuser@example.com',
        age: 25
      });

      // Act
      const result = await userService.createUser(userData);

      // Assert
      expect(result).toMatchObject({
        id: expect.any(String),
        email: userData.email,
        age: userData.age,
        created_at: expect.any(String)
      });
    });

    it('should throw ValidationError for invalid email', async () => {
      // Arrange
      const invalidUserData = createMockUser({
        email: 'invalid-email-format'
      });

      // Act & Assert
      await expect(
        userService.createUser(invalidUserData)
      ).rejects.toThrow('Invalid email format');
    });
  });
});
```

#### Integration Tests

```typescript
// tests/integration/auth/registration-flow.integration.test.ts
import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import { app } from '../../../src/app';
import { TestDatabaseManager } from '../../utils/test-database-manager';

describe('User Registration Flow', () => {
  let testDb: TestDatabaseManager;

  beforeAll(async () => {
    testDb = new TestDatabaseManager();
    await testDb.initialize();
  });

  afterAll(async () => {
    await testDb.cleanupTestData();
  });

  it('should complete full registration workflow', async () => {
    const userData = {
      email: 'integration@example.com',
      password: 'SecurePassword123!',
      age: 28,
      preferences: {
        age_range: [25, 35],
        interests: ['technology', 'travel']
      }
    };

    // Step 1: Registration
    const registrationResponse = await request(app)
      .post('/api/auth/register')
      .send(userData);

    expect(registrationResponse.status).toBe(201);
    expect(registrationResponse.body.user.id).toBeDefined();

    // Step 2: Email verification (mock)
    const verificationResponse = await request(app)
      .post('/api/auth/verify-email')
      .send({
        token: registrationResponse.body.verificationToken
      });

    expect(verificationResponse.status).toBe(200);

    // Step 3: Login
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: userData.email,
        password: userData.password
      });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.token).toBeDefined();
  });
});
```

#### E2E Tests

```typescript
// tests/e2e/user-journey/complete-profile.e2e.test.ts
import { test, expect } from '@playwright/test';

test.describe('Complete Profile Journey', () => {
  test('should guide user through complete profile setup', async ({ page }) => {
    // Setup test user
    const testEmail = `e2e-${Date.now()}@example.com`;
    
    // Navigate to registration
    await page.goto('/register');
    
    // Fill registration form
    await page.fill('[data-testid="email-input"]', testEmail);
    await page.fill('[data-testid="password-input"]', 'TestPassword123!');
    await page.fill('[data-testid="age-input"]', '28');
    await page.click('[data-testid="register-button"]');
    
    // Verify redirect to profile setup
    await expect(page).toHaveURL('/profile/setup');
    
    // Complete basic information
    await page.fill('[data-testid="first-name"]', 'Test');
    await page.fill('[data-testid="last-name"]', 'User');
    await page.selectOption('[data-testid="gender"]', 'male');
    await page.click('[data-testid="next-step"]');
    
    // Complete preferences
    await page.check('[data-testid="interest-technology"]');
    await page.check('[data-testid="interest-travel"]');
    await page.fill('[data-testid="age-min"]', '25');
    await page.fill('[data-testid="age-max"]', '35');
    await page.click('[data-testid="complete-setup"]');
    
    // Verify completion and redirect to dashboard
    await expect(page).toHaveURL('/dashboard');
    await expect(page.getByText('Welcome, Test!')).toBeVisible();
    
    // Verify profile completion indicator
    await expect(page.getByText('Profile 100% Complete')).toBeVisible();
  });
});
```

### Adding Test Utilities

#### Mock Factory

```typescript
// tests/utils/mock-factories.ts
export const createMockCompatibilityResult = (
  overrides: Partial<CompatibilityResult> = {}
): CompatibilityResult => ({
  id: `mock-compatibility-${Math.random().toString(36).substr(2, 9)}`,
  user1_id: 'user-1',
  user2_id: 'user-2',
  compatibility_score: 85,
  created_at: new Date().toISOString(),
  dimensions: {
    psychological: Math.random() * 0.4 + 0.6, // 0.6-1.0
    spiritual: Math.random() * 0.4 + 0.6,
    lifestyle: Math.random() * 0.4 + 0.6,
    communication: Math.random() * 0.4 + 0.6,
    cultural: Math.random() * 0.4 + 0.6
  },
  analysis: {
    strengths: ['Good communication', 'Shared values'],
    challenges: ['Different schedules', 'Distance'],
    recommendations: ['Schedule regular calls', 'Plan visits']
  },
  ...overrides
});
```

#### Custom Test Matchers

```typescript
// tests/utils/custom-matchers.ts
import { expect } from '@jest/globals';

declare global {
  namespace jest {
    interface Matchers<R> {
      toBeValidCompatibilityScore(): R;
      toHaveValidUserProfile(): R;
      toBeAnonymizedData(): R;
    }
  }
}

expect.extend({
  toBeValidCompatibilityScore(received: number) {
    const pass = received >= 0 && received <= 100;
    return {
      message: () =>
        `expected ${received} to be a valid compatibility score (0-100)`,
      pass
    };
  },

  toHaveValidUserProfile(received: any) {
    const requiredFields = ['id', 'email', 'created_at'];
    const hasAllFields = requiredFields.every(field => 
      received.hasOwnProperty(field) && received[field] !== null
    );
    
    return {
      message: () =>
        `expected user profile to have all required fields: ${requiredFields.join(', ')}`,
      pass: hasAllFields
    };
  },

  toBeAnonymizedData(received: any) {
    const sensitiveFields = ['email', 'phone', 'full_name', 'address'];
    const hasNoSensitiveData = !sensitiveFields.some(field =>
      received.hasOwnProperty(field)
    );

    return {
      message: () =>
        `expected data to be anonymized (no sensitive fields)`,
      pass: hasNoSensitiveData
    };
  }
});
```

## Code Review Process

### Pull Request Template

```markdown
## Test Changes Checklist

### Type of Testing Change
- [ ] New test coverage for existing feature
- [ ] Tests for new feature
- [ ] Bug fix with regression tests  
- [ ] Performance test improvements
- [ ] Security test enhancements
- [ ] E2E test additions
- [ ] Test infrastructure improvements

### Test Coverage
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] E2E tests added/updated if UI changes
- [ ] Performance tests updated if performance-critical
- [ ] Security tests added if security-relevant

### Quality Checks
- [ ] All tests pass locally
- [ ] Test names are descriptive and clear
- [ ] Test data is properly isolated
- [ ] Mocks are used appropriately
- [ ] Edge cases are covered
- [ ] Error scenarios are tested
- [ ] Performance impact considered

### Documentation
- [ ] Test documentation updated if needed
- [ ] README updated if new test commands added
- [ ] Comments added for complex test logic

### Verification
- [ ] Tests fail when feature is broken (negative testing)
- [ ] Code coverage maintained or improved
- [ ] No test data pollution
- [ ] CI/CD pipeline passes
```

### Review Guidelines for Reviewers

```typescript
// Review Checklist for Testing PRs

// 1. Test Quality
✓ Tests have clear, descriptive names
✓ Tests follow AAA pattern (Arrange, Act, Assert)
✓ Tests are focused and test one thing
✓ Test data is realistic and appropriate

// 2. Coverage
✓ New features have corresponding tests
✓ Edge cases are covered
✓ Error conditions are tested
✓ Critical business logic has high coverage

// 3. Maintainability
✓ Tests are easy to understand
✓ Test utilities are reusable
✓ Mocks are appropriate and not overused
✓ Test data cleanup is implemented

// 4. Performance
✓ Tests run in reasonable time
✓ No unnecessary delays or timeouts
✓ Database operations are efficient
✓ Test isolation is maintained
```

## Testing Standards

### Coverage Requirements

```javascript
// jest.config.js
module.exports = {
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 90,
      lines: 95,
      statements: 95
    },
    
    // Business-critical components
    './src/services/compatibility/': {
      branches: 95,
      functions: 95,
      lines: 98,
      statements: 98
    },
    
    './src/services/matching/': {
      branches: 95,
      functions: 95,
      lines: 98,
      statements: 98
    }
  }
};
```

### Performance Standards

```typescript
// Performance test standards
describe('Performance Standards', () => {
  it('should respond to API calls within 200ms', async () => {
    const startTime = Date.now();
    
    const response = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${validToken}`);
    
    const responseTime = Date.now() - startTime;
    
    expect(response.status).toBe(200);
    expect(responseTime).toBeLessThan(200);
  });

  it('should handle 100 concurrent users', async () => {
    const concurrentRequests = Array.from({ length: 100 }, () =>
      request(app)
        .get('/api/compatibility/results')
        .set('Authorization', `Bearer ${validToken}`)
    );
    
    const responses = await Promise.all(concurrentRequests);
    
    responses.forEach(response => {
      expect(response.status).toBe(200);
    });
  });
});
```

### Security Standards

```typescript
// Security test standards
describe('Security Standards', () => {
  it('should prevent SQL injection attacks', async () => {
    const maliciousInput = "'; DROP TABLE users; --";
    
    const response = await request(app)
      .post('/api/users/search')
      .send({ query: maliciousInput })
      .set('Authorization', `Bearer ${validToken}`);
    
    expect(response.status).toBe(400);
    expect(response.body.error).toContain('Invalid input');
    
    // Verify database integrity
    const userCount = await db.query('SELECT COUNT(*) FROM users');
    expect(userCount.rows[0].count).toBeGreaterThan(0);
  });

  it('should enforce proper authentication', async () => {
    const response = await request(app)
      .get('/api/users/profile');
    
    expect(response.status).toBe(401);
    expect(response.body.error).toBe('Authentication required');
  });
});
```

## Troubleshooting

### Common Issues

#### Test Timeouts

```typescript
// Problem: Tests timing out
// Solution: Adjust timeout or optimize test

// ❌ Bad: Arbitrary high timeout
it('should process data', async () => {
  // Don't do this
}, 60000);

// ✅ Good: Optimize the test or use appropriate timeout
it('should process data', async () => {
  const result = await processDataOptimized(smallDataset);
  expect(result).toBeDefined();
}, 5000); // Reasonable timeout
```

#### Memory Leaks in Tests

```typescript
// Problem: Memory growing during test runs
// Solution: Proper cleanup

afterEach(async () => {
  // Clear all mocks
  jest.clearAllMocks();
  
  // Clean test data
  await testDatabaseManager.cleanupTestData();
  
  // Clear caches
  userService.clearCache();
  compatibilityService.clearCache();
  
  // Reset singletons
  EmailService.reset();
});
```

#### Flaky Tests

```typescript
// Problem: Tests that sometimes pass, sometimes fail
// Solution: Identify and fix race conditions

// ❌ Bad: Race condition
it('should update user status', async () => {
  updateUserStatus(userId, 'active');
  const user = await getUser(userId);
  expect(user.status).toBe('active');
});

// ✅ Good: Wait for completion
it('should update user status', async () => {
  await updateUserStatus(userId, 'active');
  const user = await getUser(userId);
  expect(user.status).toBe('active');
});
```

### Debugging Tests

```bash
# Debug specific test
npm run test:debug -- --testNamePattern="user service"

# Debug with VS Code
# Set breakpoints and use "Jest: Debug" command

# Debug Playwright tests
npx playwright test --debug

# Debug with browser tools
npx playwright test --headed --slowMo=1000
```

## Resources

### Documentation

- [Jest Documentation](https://jestjs.io/docs)
- [Playwright Documentation](https://playwright.dev)
- [Testing Library Documentation](https://testing-library.com)
- [React Testing Patterns](https://react-testing-examples.com)

### Internal Resources

- [Testing Architecture Overview](../01-overview/architecture.md)
- [Writing Tests Guide](writing-tests.md)
- [Best Practices](best-practices.md)
- [Test Configuration](../02-configuration/jest-configuration.md)

### Community

- [HeartConnect Testing Slack Channel](#testing)
- [Weekly Testing Office Hours](calendar-link)
- [Testing Discussion Forum](forum-link)

### Getting Help

```bash
# Check test status
npm run test:status

# Get test help
npm run test:help

# Contact testing team
# Slack: #testing-help
# Email: testing-team@heartconnect.com
```

## Navigation

- [← Best Practices](best-practices.md)
- [→ Test Reports](../06-reports/README.md)
- [↑ Back to Testing Documentation](../README.md)

---

**Next**: [Test Reports](../06-reports/README.md)  
**Previous**: [Best Practices](best-practices.md)  
**Up**: [Testing Documentation](../README.md)