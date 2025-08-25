# HeartConnect Comprehensive Testing Suite

This comprehensive testing framework provides automated test data generation, lifecycle management, and comprehensive visualization testing for the HeartConnect application.

## 🎯 Latest Addition: Visualization Testing Suite

We've added comprehensive test suites for all data visualization and analytics components, ensuring robust Chart.js integration, responsive design, accessibility compliance, and performance optimization.

## Quick Start

### 1. Setup Test Environment

Create your test environment configuration:

```bash
# Copy test environment template
cp .env.test .env.test.local

# Edit .env.test.local with your test database credentials
# TEST_SUPABASE_URL=https://your-test-project.supabase.co
# TEST_SUPABASE_ANON_KEY=your-test-anon-key
# TEST_SUPABASE_SERVICE_ROLE_KEY=your-test-service-role-key
```

### 2. Run Tests

```bash
# Run all tests
npm test

# Run specific test types
npm run test:unit          # Unit tests only
npm run test:integration   # Integration tests only
npm run test:e2e          # End-to-end tests only

# Run with coverage
npm run test:coverage

# Run example scenarios
npm run test:scenarios

# Debug mode
npm run test:debug
```

## Test System Architecture

### Core Components

1. **DatabaseSetup** (`/tests/setup/database-setup.ts`)
   - Manages test database initialization
   - Handles test-specific storage buckets
   - Provides database clients for testing

2. **TestDataGenerator** (`/tests/fixtures/test-data-generator.ts`)
   - Generates realistic test data for all user types
   - Creates comprehensive test scenarios
   - Uses Faker.js for consistent fake data

3. **CleanupManager** (`/tests/utils/cleanup-manager.ts`)
   - Tracks generated test data
   - Provides automatic cleanup after tests
   - Handles cross-session cleanup persistence

4. **TestLifecycleManager** (`/tests/utils/test-lifecycle.ts`)
   - Manages test setup and teardown
   - Provides isolated test environments
   - Handles performance metrics

## Test Data Scenarios

### Available Scenarios

| Scenario | Description | Data Generated |
|----------|-------------|----------------|
| `basic_users` | Basic user accounts | 5 individuals, 3 couples, 1 coach, 1 admin |
| `matchmaking_flow` | Matchmaking system | Pair codes, compatibility results |
| `couples_dashboard` | Relationship data | Relationship histories, milestones |
| `community_engagement` | Social features | Groups, posts, messages |
| `marketplace_interactions` | Commerce system | Resources, transactions |
| `coaching_system` | Professional coaching | Assignments, sessions |
| `full_application` | Complete system | All features combined |

### Using Test Scenarios

```typescript
import { withTestEnvironment } from '../utils/test-lifecycle';

// Basic usage
await withTestEnvironment('my-test', 'basic_users', async (context) => {
  const { data, database } = context;
  
  // data.users contains generated users
  // database provides Supabase clients
  
  // Your test code here
});

// Isolated test helper
isolatedTest('should test user creation', 'basic_users', async (context) => {
  expect(context.data.users).toHaveLength(9);
});
```

## Test Configuration

### Environment Variables (.env.test.local)

```bash
# Required Database Configuration
TEST_SUPABASE_URL=https://your-test-project.supabase.co
TEST_SUPABASE_ANON_KEY=your-test-anon-key
TEST_SUPABASE_SERVICE_ROLE_KEY=your-test-service-role-key

# Optional Performance Settings
TEST_TIMEOUT=30000
TEST_MAX_CONCURRENT=4
TEST_ENABLE_PARALLEL=true

# Optional Debug Settings
TEST_DEBUG=false
TEST_LOG_LEVEL=info
TEST_PRESERVE_DATA_ON_ERROR=false
```

### Jest Configuration

Tests are organized by type:
- **Unit Tests**: `/tests/unit/` - Fast, isolated component tests
- **Integration Tests**: `/tests/integration/` - Database and API tests
- **E2E Tests**: `/tests/e2e/` - Full application workflow tests

## Writing Tests

### Simple Test Example

```typescript
describe('User Management', () => {
  isolatedTest('should create individual user', 'basic_users', async (context) => {
    const { data } = context;
    const individual = data.users.find(u => u.type === 'individual');
    
    expect(individual).toBeDefined();
    expect(individual.email).toBeValidEmail();
    expect(individual.profile.first_name).toBeTruthy();
  });
});
```

### Performance Test Example

```typescript
it('should generate data quickly', async () => {
  await performanceTest(
    'data-generation',
    'full_application',
    async (context) => {
      expect(context.data.users).toBeDefined();
    },
    5000 // Max 5 seconds
  );
});
```

### Custom Matchers

The framework provides custom Jest matchers:

```typescript
expect(userId).toBeValidUUID();
expect(email).toBeValidEmail();
expect(timestamp).toBeRecentDate(5); // Within 5 minutes
```

## Data Cleanup

### Automatic Cleanup

- **Per Test**: Each test automatically cleans up its data
- **Per Suite**: Test suites clean up shared resources
- **Global**: Full database reset after all tests

### Manual Cleanup

```bash
# Force cleanup all test data
npm run test:cleanup

# Verify environment before testing
npm run test:setup
```

### Cleanup Verification

```typescript
// In tests
afterEach(async () => {
  const cleanupManager = getTestDatabase().getClients().cleanupManager;
  const isClean = await cleanupManager.verifyCleanup();
  expect(isClean).toBe(true);
});
```

## Test Data Examples

### Generated User Data

```typescript
// Individual User
{
  id: "uuid",
  email: "john.doe@example.com",
  type: "individual",
  profile: {
    first_name: "John",
    last_name: "Doe",
    gender: "male",
    location: "San Francisco",
    interests: ["travel", "cooking", "music"]
  }
}

// Couple User
{
  id: "uuid",
  email: "couple@example.com", 
  type: "couple",
  profile: {
    couple_names: ["Alice", "Bob"],
    relationship_duration: 3,
    shared_interests: ["hiking", "movies"]
  }
}
```

### Generated Relationship Data

```typescript
{
  milestones: [
    {
      date: "2022-06-15",
      event: "First Date",
      description: "Met at coffee shop"
    }
  ],
  challenges: ["Communication during stress"],
  strengths: ["Strong emotional support"]
}
```

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   ```bash
   # Check environment variables
   npm run test:setup
   ```

2. **Cleanup Failed**
   ```bash
   # Force cleanup
   npm run test:cleanup
   ```

3. **Tests Timeout**
   ```bash
   # Run with debug mode
   npm run test:debug
   ```

### Performance Issues

1. **Slow Test Generation**
   - Reduce scenario complexity
   - Use `basic_users` for simple tests
   - Enable parallel execution

2. **Memory Issues**
   - Limit concurrent tests
   - Ensure cleanup is working
   - Check for data leaks

### Debug Mode

```bash
TEST_DEBUG=true npm test
```

Debug mode provides:
- Verbose console output
- Detailed timing information
- Database query logging
- Cleanup verification

## CI/CD Integration

### GitHub Actions Example

```yaml
- name: Run Tests
  run: |
    npm run test:setup
    npm run test:ci
  env:
    TEST_SUPABASE_URL: ${{ secrets.TEST_SUPABASE_URL }}
    TEST_SUPABASE_ANON_KEY: ${{ secrets.TEST_SUPABASE_ANON_KEY }}
    TEST_SUPABASE_SERVICE_ROLE_KEY: ${{ secrets.TEST_SUPABASE_SERVICE_ROLE_KEY }}
```

### Test Reports

- **Coverage**: Generated in `/coverage/`
- **JUnit**: Generated in `/test-results/junit.xml`
- **HTML Reports**: Generated in `/coverage/report.html`

## Best Practices

1. **Use Appropriate Scenarios**: Match scenario complexity to test needs
2. **Isolate Tests**: Use `isolatedTest` for data isolation
3. **Clean Up**: Always use cleanup utilities
4. **Performance**: Monitor test execution times
5. **Debugging**: Use debug mode for troubleshooting

## Contributing

When adding new test scenarios:

1. Add scenario to `TestDataGenerator.generateScenario()`
2. Create corresponding data generation methods
3. Add cleanup tracking in `CleanupManager`
4. Write example tests demonstrating usage
5. Update this documentation

## Support

For issues with the test system:
1. Check environment configuration
2. Run diagnostic commands
3. Enable debug mode
4. Review generated test data
5. Verify cleanup completion