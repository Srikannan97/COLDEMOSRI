# HeartConnect Test Contribution Guide

## 👥 Contributing to the Test Suite

Welcome to the HeartConnect test contribution guide! This document provides comprehensive guidelines for developers, QA engineers, and contributors who want to add new tests, improve existing tests, or enhance the testing infrastructure.

## 🎯 Getting Started

### Prerequisites
- **Node.js**: Version 18 or higher
- **Git**: For version control
- **Test Environment**: Understanding of Jest, Playwright, and React Testing Library
- **HeartConnect Codebase**: Familiarity with the application architecture

### Initial Setup
```bash
# Clone the repository
git clone https://github.com/your-org/heartconnect.git
cd heartconnect

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install

# Set up test environment
cp .env.example .env.test
# Edit .env.test with appropriate test values

# Verify setup
npm run test:quick
```

## 📋 Test Writing Guidelines

### 1. Test Categories and When to Use Them

#### Unit Tests (`tests/unit/`)
**When to Write**: Testing individual components, functions, or modules in isolation

```typescript
// ✅ Good unit test example
describe('calculateCompatibility', () => {
  it('should return compatibility score for valid input', () => {
    const userA = { traits: ['creative', 'empathetic'] };
    const userB = { traits: ['creative', 'logical'] };
    
    const result = calculateCompatibility(userA, userB);
    
    expect(result.score).toBeGreaterThan(0);
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.commonTraits).toContain('creative');
  });
  
  it('should handle edge case with no common traits', () => {
    const userA = { traits: ['creative'] };
    const userB = { traits: ['logical'] };
    
    const result = calculateCompatibility(userA, userB);
    
    expect(result.score).toBe(0);
    expect(result.commonTraits).toHaveLength(0);
  });
});
```

#### Integration Tests (`tests/integration/`)
**When to Write**: Testing interaction between multiple components or systems

```typescript
// ✅ Good integration test example
describe('User Registration Workflow', () => {
  let testDatabase: TestDatabaseManager;
  
  beforeAll(async () => {
    testDatabase = new TestDatabaseManager();
    await testDatabase.setupTestData();
  });
  
  afterAll(async () => {
    await testDatabase.cleanupTestData();
  });
  
  it('should complete full user registration and profile setup', async () => {
    // 1. Register user
    const userData = TestDataFactory.createUser();
    const registrationResult = await userService.register(userData);
    expect(registrationResult.success).toBe(true);
    
    // 2. Verify email
    const verificationResult = await emailService.verify(
      registrationResult.user.id,
      registrationResult.verificationToken
    );
    expect(verificationResult.isVerified).toBe(true);
    
    // 3. Complete profile
    const profileData = TestDataFactory.createProfile();
    const profileResult = await profileService.complete(
      registrationResult.user.id,
      profileData
    );
    expect(profileResult.isComplete).toBe(true);
    
    // 4. Verify database state
    const dbUser = await testDatabase.getUser(registrationResult.user.id);
    expect(dbUser.emailVerified).toBe(true);
    expect(dbUser.profileCompleted).toBe(true);
  });
});
```

#### End-to-End Tests (`tests/e2e/`)
**When to Write**: Testing complete user journeys and workflows

```typescript
// ✅ Good E2E test example
import { test, expect } from '@playwright/test';
import { AuthUtils, DataUtils } from '../utils/test-utils';

test('Complete couple onboarding journey', async ({ page }) => {
  const auth = new AuthUtils(page);
  const data = new DataUtils(page);
  
  // Create couple and get pair code
  const { pairCode } = await data.createTestCouple();
  
  // Partner 2 joins using pair code
  await data.joinCouple(pairCode);
  
  // Both partners complete assessment
  await auth.loginAsCouple('partner1');
  await data.completeAssessment();
  await auth.logout();
  
  await auth.loginAsCouple('partner2');
  await data.completeAssessment();
  
  // Verify compatibility results are available
  await page.goto('/compatibility-results');
  await expect(page.locator('[data-testid="compatibility-score"]')).toBeVisible();
  await expect(page.locator('[data-testid="compatibility-analysis"]')).toContainText('Based on your responses');
});
```

#### Security Tests (`tests/security/`)
**When to Write**: Testing security vulnerabilities and compliance

```typescript
// ✅ Good security test example
describe('Input Validation Security', () => {
  describe('SQL Injection Prevention', () => {
    const maliciousInputs = [
      "'; DROP TABLE users; --",
      "' OR '1'='1",
      "'; INSERT INTO malicious_data (data) VALUES ('hacked'); --"
    ];
    
    maliciousInputs.forEach(input => {
      it(`should prevent SQL injection with input: ${input}`, async () => {
        const response = await request(app)
          .post('/api/auth/login')
          .send({ email: input, password: 'test123' });
          
        expect(response.status).toBe(400);
        expect(response.body.error).toMatch(/invalid input/i);
        
        // Verify database integrity
        const userCount = await testDatabase.getUserCount();
        expect(userCount).toBe(initialUserCount);
      });
    });
  });
});
```

#### Performance Tests (`tests/performance/`)
**When to Write**: Testing performance benchmarks and optimization

```typescript
// ✅ Good performance test example
describe('Dashboard Performance', () => {
  it('should load dashboard within performance budget', async ({ page }) => {
    const performanceUtils = new PerformanceUtils(page);
    
    const metrics = await performanceUtils.measurePageLoad('/dashboard');
    
    // Performance budgets
    expect(metrics.firstContentfulPaint).toBeLessThan(1500); // < 1.5s
    expect(metrics.largestContentfulPaint).toBeLessThan(2500); // < 2.5s
    expect(metrics.totalLoadTime).toBeLessThan(3000); // < 3s
    
    // Memory usage
    expect(metrics.memoryUsage).toBeLessThan(50 * 1024 * 1024); // < 50MB
  });
});
```

### 2. Test Structure and Naming

#### File Naming Conventions
```
tests/
├── unit/
│   ├── components/
│   │   └── user-profile.test.tsx
│   ├── services/
│   │   └── compatibility-service.test.ts
│   └── utils/
│       └── validation-utils.test.ts
├── integration/
│   ├── auth-workflow.test.ts
│   ├── assessment-processing.test.ts
│   └── messaging-integration.test.ts
├── e2e/
│   ├── user-registration-journey.spec.ts
│   ├── couple-onboarding-flow.spec.ts
│   └── coach-dashboard-workflow.spec.ts
└── security/
    ├── authentication-security.test.ts
    ├── data-protection.test.ts
    └── api-security.test.ts
```

#### Test Structure Pattern
```typescript
describe('ComponentName/FeatureName', () => {
  // Setup and configuration
  let testUtils: TestUtils;
  
  beforeAll(async () => {
    testUtils = new TestUtils();
    await testUtils.setup();
  });
  
  afterAll(async () => {
    await testUtils.cleanup();
  });
  
  beforeEach(() => {
    // Test-specific setup
  });
  
  afterEach(() => {
    // Test-specific cleanup
  });
  
  // Group related tests
  describe('Feature Group 1', () => {
    it('should do something specific', () => {
      // Test implementation
    });
    
    it('should handle edge cases', () => {
      // Edge case testing
    });
  });
  
  describe('Feature Group 2', () => {
    it('should handle error conditions', () => {
      // Error handling tests
    });
  });
});
```

#### Test Naming Best Practices
```typescript
// ✅ Good test names
it('should calculate compatibility score for users with common interests', () => {});
it('should return empty results when no matching criteria found', () => {});
it('should throw validation error for invalid email format', () => {});
it('should redirect to dashboard after successful login', () => {});

// ❌ Poor test names
it('should work', () => {});
it('test compatibility', () => {});
it('login test', () => {});
it('should pass', () => {});
```

## 🔧 Test Utilities and Helpers

### 1. Using Existing Test Utilities

#### Authentication Utilities
```typescript
import { AuthUtils } from '../utils/test-utils';

describe('Protected Route Test', () => {
  it('should access protected route as authenticated user', async ({ page }) => {
    const auth = new AuthUtils(page);
    
    // Login as different user types
    await auth.loginAsCouple('partner1');
    // or
    await auth.loginAsCoach();
    // or
    await auth.loginAsAdmin();
    
    // Navigate to protected route
    await page.goto('/protected-route');
    await expect(page).toHaveURL('/protected-route');
  });
});
```

#### Data Management Utilities
```typescript
import { DataUtils, TestDataFactory } from '../utils/test-utils';

describe('Data-Dependent Test', () => {
  it('should work with test data', async ({ page }) => {
    const data = new DataUtils(page);
    
    // Create test couple
    const { coupleId, pairCode } = await data.createTestCouple();
    
    // Create assessment data
    await data.createTestAssessment(coupleId);
    
    // Upload spiritual data
    await data.uploadSpiritualData('palmistry');
    
    // Use factory for complex data
    const testUser = TestDataFactory.createUser({
      email: 'specific-test@example.com',
      role: 'coach'
    });
  });
});
```

### 2. Creating New Test Utilities

#### Creating a New Utility Class
```typescript
// tests/utils/new-feature-utils.ts
export class NewFeatureUtils {
  constructor(private page: Page) {}
  
  async setupFeatureTestData(): Promise<FeatureTestData> {
    // Implementation
  }
  
  async verifyFeatureBehavior(expectedBehavior: string): Promise<boolean> {
    // Implementation
  }
  
  async cleanupFeatureData(): Promise<void> {
    // Implementation
  }
}
```

#### Registering Utilities in Main Test Utils
```typescript
// tests/utils/test-utils.ts
export { NewFeatureUtils } from './new-feature-utils';

// Or extend main utils
export class TestUtils {
  // existing utilities
  
  newFeature = new NewFeatureUtils(this.page);
}
```

## 📊 Test Data Management

### 1. Using Test Data Factory

#### Creating Test Data
```typescript
import { TestDataFactory } from '../utils/test-utils';

describe('Component with Data Dependencies', () => {
  it('should work with generated test data', () => {
    // Create user with defaults
    const user = TestDataFactory.createUser();
    
    // Create user with overrides
    const coach = TestDataFactory.createUser({
      role: 'coach',
      firstName: 'Test',
      lastName: 'Coach'
    });
    
    // Create couple
    const couple = TestDataFactory.createCouple({
      status: 'active'
    });
    
    // Create assessment responses
    const responses = TestDataFactory.createAssessmentResponse();
  });
});
```

#### Extending Test Data Factory
```typescript
// Add new factory method
export class TestDataFactory {
  // existing methods...
  
  static createNewFeatureData(overrides?: Partial<NewFeatureData>): NewFeatureData {
    return {
      id: faker.datatype.uuid(),
      name: faker.name.findName(),
      description: faker.lorem.paragraph(),
      createdAt: faker.date.recent(),
      ...overrides
    };
  }
}
```

### 2. Database Test Management

#### Using Database Manager
```typescript
import { TestDatabaseManager } from '../utils/test-database-manager';

describe('Database-Dependent Test', () => {
  let dbManager: TestDatabaseManager;
  
  beforeAll(async () => {
    dbManager = new TestDatabaseManager();
    await dbManager.setupTestData();
  });
  
  afterAll(async () => {
    await dbManager.cleanupTestData();
  });
  
  it('should interact with database correctly', async () => {
    // Create test user in database
    const user = await dbManager.createTestUser({
      email: 'test@example.com'
    });
    
    // Verify user exists
    const dbUser = await dbManager.getUser(user.id);
    expect(dbUser.email).toBe('test@example.com');
  });
});
```

## 🎨 Mock Implementation Guidelines

### 1. Service Mocking

#### Mock External Services
```typescript
// tests/__mocks__/external-service.ts
export class MockExternalService {
  async processData(data: any): Promise<ProcessResult> {
    // Mock implementation
    return {
      success: true,
      processedData: { ...data, processed: true }
    };
  }
  
  async validateInput(input: any): Promise<ValidationResult> {
    return {
      isValid: true,
      errors: []
    };
  }
}
```

#### Using Mocks in Tests
```typescript
import { MockExternalService } from '../__mocks__/external-service';

// Mock the service
jest.mock('../services/external-service', () => ({
  ExternalService: MockExternalService
}));

describe('Feature using external service', () => {
  it('should work with mocked service', async () => {
    const service = new ExternalService();
    const result = await service.processData({ test: 'data' });
    
    expect(result.success).toBe(true);
    expect(result.processedData.processed).toBe(true);
  });
});
```

### 2. API Mocking

#### Mock API Responses
```typescript
// Setup API mocks
beforeEach(() => {
  // Mock successful API calls
  fetchMock
    .get('/api/users', { users: [mockUser] })
    .post('/api/users', { user: mockUser })
    .put('/api/users/123', { user: updatedMockUser })
    .delete('/api/users/123', { success: true });
});

afterEach(() => {
  fetchMock.restore();
});
```

## 🚀 Performance and Optimization

### 1. Writing Efficient Tests

#### Optimize Test Execution
```typescript
describe('Optimized Test Suite', () => {
  // Use static data when possible
  const staticTestData = {
    user: { id: '123', name: 'Test User' },
    settings: { theme: 'dark', language: 'en' }
  };
  
  // Avoid unnecessary async operations
  it('should process data efficiently', () => {
    // Synchronous operations when possible
    const result = processDataSync(staticTestData.user);
    expect(result.processed).toBe(true);
  });
  
  // Batch database operations
  it('should handle multiple operations efficiently', async () => {
    // Batch operations instead of individual calls
    const operations = [
      { type: 'create', data: userData1 },
      { type: 'create', data: userData2 },
      { type: 'update', data: updateData }
    ];
    
    const results = await databaseService.batchOperations(operations);
    expect(results).toHaveLength(3);
  });
});
```

### 2. Memory Management

#### Prevent Memory Leaks
```typescript
describe('Memory-Conscious Test', () => {
  let largeDataSet: any[];
  
  beforeEach(() => {
    largeDataSet = createLargeTestDataSet();
  });
  
  afterEach(() => {
    // Clean up large objects
    largeDataSet = undefined;
    
    // Force garbage collection in test environment
    if (global.gc) {
      global.gc();
    }
  });
});
```

## 📋 Code Review Guidelines

### 1. Test Review Checklist

#### For Test Authors
- [ ] Tests follow the AAA pattern (Arrange, Act, Assert)
- [ ] Test names clearly describe what is being tested
- [ ] Tests are properly isolated and don't depend on external state
- [ ] Proper setup and cleanup are implemented
- [ ] Edge cases and error conditions are covered
- [ ] Tests are efficient and don't have unnecessary delays
- [ ] Mock implementations are accurate and realistic
- [ ] Documentation is updated if new patterns are introduced

#### For Reviewers
- [ ] Tests actually test the intended functionality
- [ ] Test coverage is adequate for the feature
- [ ] Tests will catch regressions if the feature breaks
- [ ] No hardcoded values that should be configurable
- [ ] Proper error handling is tested
- [ ] Performance implications are considered
- [ ] Tests follow established patterns and conventions
- [ ] New test utilities are properly documented

### 2. Common Review Issues

#### Issues to Flag
```typescript
// ❌ Issues to flag in review
describe('Bad Test Examples', () => {
  it('should work', () => {
    // Non-descriptive test name
  });
  
  it('should test multiple things', () => {
    // Testing multiple concerns in one test
    expect(userService.create()).toBeTruthy();
    expect(emailService.send()).toBeTruthy();
    expect(databaseService.save()).toBeTruthy();
  });
  
  it('should use hardcoded values', () => {
    // Hardcoded values instead of constants
    const result = processUser('12345', 'john@example.com');
  });
  
  it('should not clean up', async () => {
    await createTestData();
    // No cleanup - will affect other tests
  });
});
```

#### Preferred Alternatives
```typescript
// ✅ Preferred patterns
describe('Good Test Examples', () => {
  const TEST_USER_ID = '12345';
  const TEST_EMAIL = 'john@example.com';
  
  afterEach(async () => {
    await cleanupTestData();
  });
  
  it('should create user with valid data', () => {
    const result = userService.create(testUserData);
    expect(result.success).toBe(true);
  });
  
  it('should send welcome email after user creation', () => {
    const emailSent = emailService.sendWelcomeEmail(TEST_EMAIL);
    expect(emailSent).toBe(true);
  });
});
```

## 🔄 Continuous Integration Guidelines

### 1. CI-Optimized Tests

#### Write CI-Friendly Tests
```typescript
describe('CI-Optimized Tests', () => {
  it('should handle CI environment differences', async () => {
    // Adjust timeouts for CI
    const timeout = process.env.CI ? 60000 : 30000;
    
    // More lenient performance expectations in CI
    const performanceThreshold = process.env.CI ? 5000 : 3000;
    
    const result = await performOperation(timeout);
    expect(result.duration).toBeLessThan(performanceThreshold);
  });
  
  it('should be stable in parallel execution', async () => {
    // Ensure test works when run in parallel with others
    const uniqueId = `test-${Date.now()}-${Math.random()}`;
    const result = await createUniqueResource(uniqueId);
    
    expect(result.id).toBe(uniqueId);
  });
});
```

### 2. Test Reporting

#### Add Meaningful Test Descriptions
```typescript
describe('User Authentication', () => {
  it('should successfully authenticate user with valid credentials', async () => {
    // This description will appear in CI reports
    // Make it clear what the test validates
  });
  
  it('should reject authentication with invalid password', async () => {
    // Clear failure descriptions help with CI debugging
  });
});
```

## 📚 Documentation Standards

### 1. Test Documentation

#### Document Complex Tests
```typescript
/**
 * Integration test for the complete couple onboarding workflow.
 * 
 * This test verifies:
 * 1. Partner 1 can create a couple profile and receive a pair code
 * 2. Partner 2 can join using the pair code
 * 3. Both partners can complete the assessment
 * 4. Compatibility results are generated and accessible
 * 5. Both partners can view their anonymous compatibility analysis
 * 
 * @requires Database connection
 * @requires Email service mock
 * @requires File upload capabilities
 */
describe('Complete Couple Onboarding Workflow', () => {
  // Test implementation
});
```

### 2. Utility Documentation

#### Document New Utilities
```typescript
/**
 * Utility class for managing spiritual analysis test data
 * 
 * @example
 * ```typescript
 * const spiritualUtils = new SpiritualAnalysisUtils(page);
 * await spiritualUtils.uploadPalmistryImages();
 * const analysis = await spiritualUtils.getAnalysisResults();
 * ```
 */
export class SpiritualAnalysisUtils {
  /**
   * Uploads palmistry test images and completes the palmistry form
   * 
   * @param options - Configuration options for palmistry upload
   * @returns Promise resolving to upload confirmation
   */
  async uploadPalmistryImages(options?: PalmistryUploadOptions): Promise<UploadResult> {
    // Implementation
  }
}
```

## 🎯 Advanced Contribution Topics

### 1. Custom Test Reporters

#### Creating Custom Reporters
```typescript
// tests/reporters/custom-reporter.js
class CustomReporter {
  constructor(globalConfig, options) {
    this._globalConfig = globalConfig;
    this._options = options;
  }
  
  onRunComplete(contexts, results) {
    // Custom reporting logic
    console.log(`Custom Report: ${results.numPassedTests} passed, ${results.numFailedTests} failed`);
  }
}

module.exports = CustomReporter;
```

### 2. Test Infrastructure Improvements

#### Adding New Test Categories
```typescript
// 1. Create new test directory
mkdir tests/accessibility

// 2. Create category-specific configuration
// tests/jest.config.accessibility.js
module.exports = {
  displayName: 'Accessibility Tests',
  testMatch: ['<rootDir>/tests/accessibility/**/*.test.{js,ts,tsx}'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup/accessibility-setup.ts']
};

// 3. Add npm script
// package.json
{
  "scripts": {
    "test:accessibility": "jest --config=tests/jest.config.accessibility.js"
  }
}
```

### 3. Performance Optimization

#### Contributing Performance Improvements
```typescript
// Example: Optimized test data creation
export class OptimizedTestDataFactory {
  private static dataCache = new Map();
  
  static createUser(overrides?: Partial<User>): User {
    const cacheKey = JSON.stringify(overrides || {});
    
    if (this.dataCache.has(cacheKey)) {
      return { ...this.dataCache.get(cacheKey) };
    }
    
    const userData = {
      id: faker.datatype.uuid(),
      // ... other properties
      ...overrides
    };
    
    this.dataCache.set(cacheKey, userData);
    return userData;
  }
}
```

## 📝 Contribution Workflow

### 1. Development Process

```bash
# 1. Create feature branch
git checkout -b feature/new-test-category

# 2. Write tests following guidelines
# Create test files
# Update configuration if needed
# Add documentation

# 3. Test your changes
npm run test:full-suite

# 4. Create pull request
git add .
git commit -m "Add new test category for accessibility testing"
git push origin feature/new-test-category

# 5. Create PR with description
```

### 2. Pull Request Template

```markdown
## Test Contribution PR

### Description
Brief description of the test changes

### Type of Change
- [ ] New test category
- [ ] New test cases
- [ ] Test utility improvement
- [ ] Bug fix in existing tests
- [ ] Documentation update

### Test Categories Affected
- [ ] Unit tests
- [ ] Integration tests
- [ ] E2E tests
- [ ] Security tests
- [ ] Performance tests

### Checklist
- [ ] Tests follow established patterns
- [ ] All tests pass locally
- [ ] Documentation updated
- [ ] No hardcoded values
- [ ] Proper cleanup implemented
- [ ] Performance impact considered
```

---

**Contribution Guide Status**: ✅ **Complete and Ready**  
**Last Updated**: September 1, 2025  
**Version**: 1.0  
**Next Review**: October 1, 2025