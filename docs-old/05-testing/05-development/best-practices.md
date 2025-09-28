# Testing Best Practices

## Overview

This guide outlines the testing best practices for the HeartConnect platform, ensuring consistent, maintainable, and reliable test suites across all components.

## Table of Contents

- [General Testing Principles](#general-testing-principles)
- [Test Organization](#test-organization)
- [Naming Conventions](#naming-conventions)
- [Test Data Management](#test-data-management)
- [Performance Best Practices](#performance-best-practices)
- [Security Testing Guidelines](#security-testing-guidelines)
- [Code Coverage Standards](#code-coverage-standards)
- [CI/CD Integration](#ci-cd-integration)
- [Common Pitfalls](#common-pitfalls)

## General Testing Principles

### Test Pyramid Implementation

```typescript
// Unit Tests (70% of test suite)
describe('UserService', () => {
  it('should validate email format correctly', () => {
    const service = new UserService();
    expect(service.validateEmail('user@example.com')).toBe(true);
    expect(service.validateEmail('invalid-email')).toBe(false);
  });
});

// Integration Tests (20% of test suite)
describe('Authentication Flow', () => {
  it('should complete login process with valid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'validPassword' });
    
    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
  });
});

// E2E Tests (10% of test suite)
describe('User Registration Journey', () => {
  it('should allow new user to complete registration', async () => {
    await page.goto('/register');
    await page.fill('[data-testid="email-input"]', 'newuser@example.com');
    await page.fill('[data-testid="password-input"]', 'securePassword123!');
    await page.click('[data-testid="submit-button"]');
    
    await expect(page).toHaveURL('/dashboard');
  });
});
```

### Testing Philosophy

1. **Test Behavior, Not Implementation**
2. **Write Tests Before Code (TDD)**
3. **Keep Tests Simple and Focused**
4. **Make Tests Independent**
5. **Use Descriptive Test Names**

## Test Organization

### Directory Structure

```
tests/
├── __mocks__/              # Global mocks
├── fixtures/               # Test data fixtures
├── utils/                  # Test utilities
├── unit/                   # Unit tests
│   ├── components/
│   ├── services/
│   └── utils/
├── integration/            # Integration tests
│   ├── api/
│   ├── database/
│   └── workflows/
├── e2e/                   # End-to-end tests
│   ├── auth/
│   ├── matching/
│   └── communication/
└── performance/           # Performance tests
```

### File Naming Conventions

```typescript
// Unit test files
UserService.test.ts
CompatibilityScorer.spec.ts
utils.unit.test.ts

// Integration test files  
auth-flow.integration.test.ts
database-operations.integration.spec.ts

// E2E test files
user-registration.e2e.test.ts
matching-workflow.e2e.spec.ts

// Performance test files
api-load.performance.test.ts
database-stress.performance.spec.ts
```

## Naming Conventions

### Test Suite Names

```typescript
// ✅ Good: Descriptive and specific
describe('UserRegistrationService', () => {});
describe('CompatibilityScoring Algorithm', () => {});
describe('Anonymous Messaging System', () => {});

// ❌ Bad: Vague or generic
describe('User stuff', () => {});
describe('Tests', () => {});
describe('Component', () => {});
```

### Test Case Names

```typescript
// ✅ Good: Describes behavior and expected outcome
it('should return compatibility score between 0 and 100 for valid profiles', () => {});
it('should throw ValidationError when email format is invalid', () => {});
it('should preserve user anonymity in anonymous messaging', () => {});

// ❌ Bad: Unclear or implementation-focused
it('should work', () => {});
it('tests the function', () => {});
it('calls the API', () => {});
```

### Test Data Naming

```typescript
// ✅ Good: Descriptive test data
const validUserProfile = {
  email: 'test.user@example.com',
  age: 25,
  preferences: ['reading', 'hiking']
};

const invalidEmailFormats = [
  'notanemail',
  '@domain.com',
  'user@',
  'user@domain'
];

// ❌ Bad: Generic or confusing names
const data1 = { email: 'test@test.com' };
const stuff = ['a', 'b', 'c'];
```

## Test Data Management

### Test Fixtures

```typescript
// fixtures/user-profiles.ts
export const testUserProfiles = {
  completeProfile: {
    id: 'test-user-1',
    email: 'complete@example.com',
    profile_completion: 100,
    preferences: {
      age_range: [25, 35],
      interests: ['technology', 'travel']
    }
  },
  
  incompleteProfile: {
    id: 'test-user-2',
    email: 'incomplete@example.com',
    profile_completion: 45,
    preferences: null
  },
  
  spiritualProfile: {
    id: 'test-user-3',
    email: 'spiritual@example.com',
    spiritual_preferences: {
      practices: ['meditation', 'yoga'],
      beliefs: ['hinduism', 'buddhism']
    }
  }
};
```

### Database Test Management

```typescript
// utils/test-database-manager.ts
export class TestDatabaseManager {
  private testUsers: string[] = [];
  
  async createTestUser(userData: Partial<User>): Promise<User> {
    const user = await userService.create({
      ...testUserDefaults,
      ...userData,
      email: `test-${Date.now()}@example.com`
    });
    
    this.testUsers.push(user.id);
    return user;
  }
  
  async cleanupTestData(): Promise<void> {
    // Clean up test users
    for (const userId of this.testUsers) {
      await userService.delete(userId);
    }
    this.testUsers = [];
    
    // Clean up test couples
    await coupleService.deleteTestCouples();
    
    // Clean up test messages
    await messageService.deleteTestMessages();
  }
}
```

### Mock Data Factories

```typescript
// utils/mock-factories.ts
export const createMockUser = (overrides: Partial<User> = {}): User => ({
  id: `mock-user-${Math.random().toString(36).substr(2, 9)}`,
  email: `mock${Date.now()}@example.com`,
  created_at: new Date().toISOString(),
  profile_completion: 75,
  ...overrides
});

export const createMockCompatibilityResult = (
  overrides: Partial<CompatibilityResult> = {}
): CompatibilityResult => ({
  id: `mock-result-${Math.random().toString(36).substr(2, 9)}`,
  user1_id: 'user-1',
  user2_id: 'user-2',
  compatibility_score: 85,
  dimensions: {
    psychological: 0.8,
    spiritual: 0.9,
    lifestyle: 0.7,
    communication: 0.85,
    cultural: 0.75
  },
  ...overrides
});
```

## Performance Best Practices

### Test Execution Optimization

```typescript
// ✅ Good: Parallel test execution
describe.concurrent('User Service Performance', () => {
  it.concurrent('should handle multiple user creations', async () => {
    const promises = Array.from({ length: 10 }, () => 
      userService.create(createMockUser())
    );
    const users = await Promise.all(promises);
    expect(users).toHaveLength(10);
  });
});

// ✅ Good: Efficient setup and teardown
beforeAll(async () => {
  // One-time expensive setup
  await testDatabase.initialize();
});

beforeEach(() => {
  // Fast, lightweight setup
  mockService.reset();
});
```

### Memory Management

```typescript
// ✅ Good: Proper cleanup
afterEach(async () => {
  // Clear test data
  await testDatabaseManager.cleanupTestData();
  
  // Reset mocks
  jest.clearAllMocks();
  
  // Clear memory caches
  userService.clearCache();
});

// ✅ Good: Limited test data size
const generateLargeDataset = () => {
  // Limit size for performance
  return Array.from({ length: 100 }, createMockUser); // Not 10,000
};
```

### Timeout Configuration

```typescript
// jest.config.js
module.exports = {
  testTimeout: 30000, // 30 seconds for integration tests
  
  projects: [
    {
      displayName: 'unit',
      testMatch: ['**/unit/**/*.test.ts'],
      testTimeout: 5000 // 5 seconds for unit tests
    },
    {
      displayName: 'integration', 
      testMatch: ['**/integration/**/*.test.ts'],
      testTimeout: 30000 // 30 seconds for integration tests
    }
  ]
};
```

## Security Testing Guidelines

### Input Validation Testing

```typescript
describe('Input Security Validation', () => {
  const maliciousInputs = [
    '<script>alert("xss")</script>',
    '"; DROP TABLE users; --',
    '../../../etc/passwd',
    'javascript:alert("xss")',
    '${7*7}', // Template injection
    '\0\0\0\0', // Null bytes
  ];
  
  it.each(maliciousInputs)(
    'should sanitize malicious input: %s',
    async (maliciousInput) => {
      const result = await userService.updateProfile(userId, {
        bio: maliciousInput
      });
      
      expect(result.bio).not.toContain('<script>');
      expect(result.bio).not.toContain('DROP TABLE');
    }
  );
});
```

### Authentication Security

```typescript
describe('Authentication Security', () => {
  it('should enforce rate limiting on login attempts', async () => {
    const attempts = Array.from({ length: 6 }, () =>
      request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com', password: 'wrong' })
    );
    
    const responses = await Promise.all(attempts);
    const lastResponse = responses[responses.length - 1];
    
    expect(lastResponse.status).toBe(429); // Too Many Requests
  });
  
  it('should invalidate sessions after password change', async () => {
    // Create session
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send(validCredentials);
    
    const token = loginResponse.body.token;
    
    // Change password
    await request(app)
      .post('/api/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ newPassword: 'newSecurePassword' });
    
    // Try to use old token
    const protectedResponse = await request(app)
      .get('/api/profile')
      .set('Authorization', `Bearer ${token}`);
    
    expect(protectedResponse.status).toBe(401);
  });
});
```

## Code Coverage Standards

### Coverage Thresholds

```javascript
// jest.config.js
module.exports = {
  collectCoverageFrom: [
    'src/**/*.{js,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/types/**/*',
    '!src/**/*.stories.*'
  ],
  
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 90,
      lines: 95,
      statements: 95
    },
    
    // Critical business logic requires higher coverage
    './src/services/compatibility/': {
      branches: 95,
      functions: 95,
      lines: 98,
      statements: 98
    }
  }
};
```

### Coverage Analysis

```typescript
// Critical business logic - 98% coverage required
describe('CompatibilityScorer', () => {
  it('should cover all scoring dimensions', () => {
    const scorer = new CompatibilityScorer();
    const result = scorer.calculateCompatibility(profile1, profile2);
    
    // Test all dimension calculations
    expect(result.psychological).toBeDefined();
    expect(result.spiritual).toBeDefined();
    expect(result.lifestyle).toBeDefined();
    expect(result.communication).toBeDefined();
    expect(result.cultural).toBeDefined();
  });
  
  // Test edge cases for complete coverage
  it('should handle missing profile data gracefully', () => {
    const scorer = new CompatibilityScorer();
    const incompleteProfile = { id: 'test', email: 'test@example.com' };
    
    expect(() => 
      scorer.calculateCompatibility(incompleteProfile, validProfile)
    ).not.toThrow();
  });
});
```

## CI/CD Integration

### GitHub Actions Configuration

```yaml
# .github/workflows/test.yml
name: Test Suite

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run unit tests
        run: npm run test:unit
      
      - name: Run integration tests
        run: npm run test:integration
        env:
          SUPABASE_URL: ${{ secrets.TEST_SUPABASE_URL }}
          SUPABASE_ANON_KEY: ${{ secrets.TEST_SUPABASE_ANON_KEY }}
      
      - name: Run E2E tests
        run: npm run test:e2e
      
      - name: Upload coverage reports
        uses: codecov/codecov-action@v3
        with:
          file: ./coverage/lcov.info
```

### Pre-commit Hooks

```json
// package.json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged && npm run test:unit",
      "pre-push": "npm run test:integration"
    }
  },
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write",
      "git add"
    ]
  }
}
```

## Common Pitfalls

### Anti-Patterns to Avoid

```typescript
// ❌ Bad: Testing implementation details
it('should call getUserById method', () => {
  const spy = jest.spyOn(userService, 'getUserById');
  component.loadUser('123');
  expect(spy).toHaveBeenCalledWith('123');
});

// ✅ Good: Testing behavior
it('should display user information when user is loaded', async () => {
  mockUserService.getUserById.mockResolvedValue(testUser);
  
  await component.loadUser('123');
  
  expect(screen.getByText(testUser.name)).toBeInTheDocument();
});

// ❌ Bad: Shared mutable state between tests
let sharedUser = { id: '1', name: 'Test' };

it('should update user name', () => {
  sharedUser.name = 'Updated';
  expect(updateUser(sharedUser)).toBeTruthy();
});

// ✅ Good: Isolated test data
it('should update user name', () => {
  const user = createMockUser({ name: 'Test' });
  user.name = 'Updated';
  expect(updateUser(user)).toBeTruthy();
});
```

### Timing Issues

```typescript
// ❌ Bad: Arbitrary waits
it('should show success message', async () => {
  await submitForm();
  await new Promise(resolve => setTimeout(resolve, 1000)); // Arbitrary wait
  expect(screen.getByText('Success!')).toBeInTheDocument();
});

// ✅ Good: Wait for specific conditions
it('should show success message', async () => {
  await submitForm();
  await waitFor(() => {
    expect(screen.getByText('Success!')).toBeInTheDocument();
  });
});
```

### Test Data Pollution

```typescript
// ❌ Bad: Global test data that affects other tests
beforeAll(() => {
  global.testDatabase.seed([
    { id: '1', email: 'test@example.com' },
    { id: '2', email: 'test2@example.com' }
  ]);
});

// ✅ Good: Isolated test data per test
beforeEach(() => {
  testDatabaseManager.reset();
});

it('should create new user', async () => {
  const userData = createMockUser();
  const user = await userService.create(userData);
  expect(user.id).toBeDefined();
});
```

## Navigation

- [← Writing Tests](writing-tests.md)
- [→ Contribution Guide](contribution-guide.md)
- [↑ Back to Testing Documentation](../README.md)

---

**Next**: [Contribution Guide](contribution-guide.md)  
**Previous**: [Writing Tests](writing-tests.md)  
**Up**: [Testing Documentation](../README.md)