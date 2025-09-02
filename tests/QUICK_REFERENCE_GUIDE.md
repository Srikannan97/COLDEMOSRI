# HeartConnect Test Suite Quick Reference Guide

## 🚀 Quick Command Reference

### Essential Commands

#### Run All Tests
```bash
# Complete test suite (recommended)
npm run test:full-suite

# Quick test execution (unit + integration)
npm run test:quick

# Coverage analysis
npm run test:coverage
```

#### Test Categories
```bash
npm run test:unit                    # Unit tests only
npm run test:integration            # Integration tests  
npm run test:e2e                   # End-to-end tests
npm run test:security              # Security audit
npm run test:performance           # Performance benchmarks
```

#### Master Test Runner
```bash
npm run test:consolidated                      # All tests with orchestration
npm run test:consolidated:parallel            # Parallel execution
npm run test:consolidated:unit-integration    # Unit + Integration only
npm run test:consolidated:security-audit      # Security audit suite
npm run test:consolidated:performance-benchmark # Performance tests
```

## 🎭 Playwright E2E Commands

### Browser-Specific Testing
```bash
npm run test:e2e:chromium          # Chrome/Chromium
npm run test:e2e:firefox           # Firefox
npm run test:e2e:webkit            # Safari/WebKit
npm run test:e2e:mobile            # Mobile testing
```

### E2E Development
```bash
npm run test:e2e:headed            # Visual testing (watch tests run)
npm run test:e2e:debug             # Debug mode
npm run test:e2e:ui                # Playwright UI mode
npm run test:e2e:report            # View test reports
```

### Setup and Installation
```bash
npx playwright install             # Install browsers
npx playwright install --with-deps # Install with system dependencies
npm run test:e2e:install-deps      # Install dependencies
```

## 🔒 Security Testing Commands

### Complete Security Suite
```bash
npm run test:security:all          # Complete security audit
npm run security:report            # Generate security report
npm run security:scan              # Vulnerability scan
npm run security:fix               # Auto-fix vulnerabilities
```

### Individual Security Tests
```bash
npm run test:security:auth         # Authentication security
npm run test:security:data         # Data protection
npm run test:security:api          # API security
npm run test:security:db           # Database security
npm run test:security:compliance   # Compliance validation
npm run test:security:vuln         # Vulnerability scanning
npm run test:security:pentest      # Penetration testing
npm run test:security:monitoring   # Security monitoring
```

## ⚡ Performance Testing Commands

### Performance Benchmarks
```bash
npm run test:performance           # All performance tests
npm run test:bottlenecks          # Bottleneck detection
npm run test:benchmark            # Benchmark suite
npm run test:performance:watch    # Watch mode
```

### Specialized Performance Tests
```bash
npm run test:performance:load     # Load testing
npm run test:performance:stress   # Stress testing
npm run test:performance:memory   # Memory analysis
npm run test:performance:cpu      # CPU profiling
```

## 📊 Database Testing Commands

### Database Health Checks
```bash
npm run test:database:health       # Quick health check
npm run test:database:validation   # Complete validation
npm run test:database:quick        # Quick database tests
```

### Database Testing Scripts
```bash
node tests/database-quick-health-check.js           # Health check script
node tests/database-validation-comprehensive.js      # Validation script
```

## 🛠️ Development Workflow Commands

### Pre-Commit Hooks
```bash
npm run test:pre-commit            # Pre-commit validation
npm run test:pre-deploy            # Pre-deployment validation
```

### Continuous Testing
```bash
npm run test:watch                 # Watch mode
npm run test:ci                    # CI/CD optimized tests
```

### Fix and Test Cycles
```bash
npm run auto-fix                   # Auto-fix issues
npm run test:fix-cycle            # Fix + test cycle
npm run test:orchestrator         # Advanced orchestration
```

## 📱 AI Analysis Commands

### AI-Powered Testing
```bash
npm run test:ai-analysis           # Complete AI analysis
npm run test:ai-analysis:api      # API testing with AI
npm run test:ai-analysis:e2e      # E2E testing with AI
npm run test:production           # Production validation
```

### AI Analysis by Browser
```bash
npm run test:ai-analysis:chromium  # AI analysis on Chrome
npm run test:ai-analysis:firefox   # AI analysis on Firefox
npm run test:ai-analysis:mobile    # AI analysis on mobile
```

## 🔧 Configuration Commands

### Environment Setup
```bash
cp .env.example .env.test          # Copy test environment
npm install                        # Install dependencies
npx playwright install             # Install browsers
```

### Test Configuration
```bash
# Environment variables for testing
export NODE_ENV=test
export COLLECT_COVERAGE=true
export PLAYWRIGHT_BASE_URL=http://localhost:5173
```

## 🚨 Troubleshooting Quick Fixes

### Common Issues

#### Tests Hanging or Timing Out
```bash
# Increase timeout and reduce concurrency
npm run test -- --testTimeout=60000 --maxWorkers=1

# Debug hanging tests
npm run test:e2e:debug
```

#### Memory Issues
```bash
# Increase memory limit
NODE_OPTIONS="--max-old-space-size=4096" npm run test

# Run tests individually
npm run test:unit
npm run test:integration
npm run test:e2e
```

#### Database Connection Issues
```bash
# Check database health
npm run test:database:health

# Verify environment variables
echo $VITE_SUPABASE_URL
echo $VITE_SUPABASE_ANON_KEY
```

#### E2E Test Failures
```bash
# Run in headed mode to see what's happening
npm run test:e2e:headed

# Check specific browser
npm run test:e2e:chromium

# Clear browser data
npx playwright install --force
```

#### Performance Issues
```bash
# Enable parallel execution
npm run test:consolidated:parallel

# Run specific categories
npm run test:quick

# Check test performance
npm run test:benchmark
```

## 📋 File Locations Quick Reference

### Configuration Files
```
jest.config.cjs                               # Main Jest configuration
playwright.config.ts                          # Playwright configuration  
tests/config/master-test-config.ts           # Central test configuration
tests/setup/jest-setup-consolidated.ts       # Jest global setup
package.json                                 # NPM scripts and dependencies
```

### Key Test Directories
```
tests/unit/                    # Unit tests
tests/integration/             # Integration tests
tests/e2e/                    # End-to-end tests
tests/security/               # Security tests
tests/performance/            # Performance tests
tests/utils/                  # Test utilities
tests/__mocks__/              # Mock implementations
```

### Report Locations
```
test-results/                 # Test execution results
coverage/                     # Coverage reports
test-results/playwright-report/index.html    # E2E test reports
coverage/lcov-report/index.html              # Coverage reports
```

## 🎯 Testing Patterns Quick Reference

### Unit Test Pattern
```typescript
describe('ComponentName', () => {
  beforeEach(() => {
    // Setup
  });
  
  afterEach(() => {
    cleanup();
  });
  
  it('should render correctly', () => {
    render(<ComponentName />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });
});
```

### Integration Test Pattern
```typescript
describe('Workflow Integration', () => {
  let databaseManager: TestDatabaseManager;
  
  beforeAll(async () => {
    databaseManager = new TestDatabaseManager();
    await databaseManager.setupTestData();
  });
  
  afterAll(async () => {
    await databaseManager.cleanupTestData();
  });
  
  it('should complete workflow', async () => {
    // Test complete workflow
  });
});
```

### E2E Test Pattern
```typescript
test('User journey', async ({ page }) => {
  const auth = new AuthUtils(page);
  await auth.loginAsUser();
  
  await page.goto('/dashboard');
  await expect(page).toHaveURL('/dashboard');
});
```

### Security Test Pattern
```typescript
describe('Security Validation', () => {
  it('should prevent SQL injection', async () => {
    const maliciousInput = "'; DROP TABLE users; --";
    const response = await attemptSQLInjection(maliciousInput);
    expect(response.status).toBe(400);
  });
});
```

### Performance Test Pattern
```typescript
describe('Performance Benchmarks', () => {
  it('should load within time threshold', async () => {
    const performance = new PerformanceUtils(page);
    const metrics = await performance.measurePageLoad('/dashboard');
    expect(metrics.totalLoadTime).toBeLessThan(3000);
  });
});
```

## 🔍 Debugging Quick Reference

### Jest Debugging
```bash
# Debug specific test
npm run test -- --testNamePattern="test name"

# Verbose output
npm run test -- --verbose

# Watch mode
npm run test:watch
```

### Playwright Debugging
```bash
# Debug mode
npm run test:e2e:debug

# Headed mode (see browser)
npm run test:e2e:headed

# Slow motion
npm run test:e2e -- --slow-mo=1000
```

### Performance Debugging
```bash
# Detect bottlenecks
npm run test:bottlenecks

# Memory profiling
NODE_OPTIONS="--inspect" npm run test:performance

# CPU profiling
npm run test:performance -- --profile
```

## 📖 Documentation Quick Links

### Main Documentation
- [Master Test Suite Documentation](./MASTER_TEST_SUITE_DOCUMENTATION.md)
- [Test Coverage Analysis](./reports/COMPREHENSIVE_COVERAGE_ANALYSIS.md)
- [Test Architecture Guide](./ARCHITECTURE.md)
- [Configuration Reference](./CONFIGURATION_REFERENCE.md)

### Specialized Guides
- [Database Testing Guide](./DATABASE_TESTING_GUIDE.md)
- [Security Testing Guide](./security/README.md)
- [Performance Testing Guide](./performance/README.md)
- [E2E Testing Guide](./e2e/README.md)

## 🚀 CI/CD Quick Reference

### GitHub Actions Integration
```yaml
# Run tests in CI
- name: Run comprehensive tests
  run: npm run test:full-suite

# Security audit
- name: Security audit
  run: npm run test:security:all

# Performance benchmarks
- name: Performance tests
  run: npm run test:performance
```

### Test Result Analysis
```bash
# View test results
cat test-results/junit.xml
cat test-results/results.json

# View coverage
open coverage/lcov-report/index.html

# View E2E results
open test-results/playwright-report/index.html
```

## 🎯 Best Practices Quick Reference

### Writing Tests
- ✅ Use descriptive test names
- ✅ Follow AAA pattern (Arrange, Act, Assert)
- ✅ Test one thing per test
- ✅ Use appropriate test utilities
- ✅ Clean up after tests

### Test Organization
- ✅ Group related tests in describe blocks
- ✅ Use beforeEach/afterEach for setup/cleanup
- ✅ Keep tests independent
- ✅ Use meaningful variable names
- ✅ Add comments for complex test logic

### Performance
- ✅ Use parallel execution when possible
- ✅ Avoid unnecessary test data
- ✅ Clean up resources properly
- ✅ Use appropriate timeouts
- ✅ Monitor test execution time

## ⚡ Emergency Procedures

### Test Suite Completely Broken
```bash
# 1. Check environment
npm run test:database:health

# 2. Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# 3. Reinstall browsers
npx playwright install --force

# 4. Run minimal test
npm run test:unit -- --testPathPattern="simple-test"
```

### CI/CD Pipeline Failing
```bash
# 1. Run tests locally
npm run test:ci

# 2. Check specific failures
npm run test:consolidated:unit-integration

# 3. Run security audit
npm run test:security:all

# 4. Check performance
npm run test:performance
```

### Memory/Performance Issues
```bash
# 1. Reduce parallelism
npm run test -- --maxWorkers=1

# 2. Increase memory
NODE_OPTIONS="--max-old-space-size=8192" npm run test

# 3. Run categories individually
npm run test:unit
npm run test:integration
npm run test:e2e
```

## 📞 Getting Help

### Internal Resources
- **Test Suite Documentation**: Complete guides in `tests/` directory
- **Configuration Help**: Check `tests/config/` directory
- **Utility Documentation**: See `tests/utils/` directory

### External Resources
- **Jest Documentation**: https://jestjs.io/docs/getting-started
- **Playwright Documentation**: https://playwright.dev/
- **Testing Library**: https://testing-library.com/

### Support Channels
- **GitHub Issues**: For bug reports and feature requests
- **Team Slack**: #testing-support channel
- **Documentation**: Check existing docs before asking

---

**Quick Reference Status**: ✅ **Complete and Current**  
**Last Updated**: September 1, 2025  
**Version**: 1.0  
**Next Update**: October 1, 2025