# CI/CD Integration

## 🔄 Continuous Integration & Deployment

HeartConnect's CI/CD pipeline ensures comprehensive testing at every stage of the development lifecycle. Our automated testing infrastructure validates code quality, security, and performance before deployment.

## 🏗️ CI/CD Pipeline Architecture

### Pipeline Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    CI/CD TESTING PIPELINE                   │
├─────────────────────────────────────────────────────────────┤
│  📥 CODE COMMIT TRIGGERS                                   │
│  ├── Push to main/develop branches                        │
│  ├── Pull Request creation/updates                        │
│  ├── Scheduled nightly builds                             │
│  └── Manual workflow dispatch                             │
├─────────────────────────────────────────────────────────────┤
│  🧪 PARALLEL TEST EXECUTION                                │
│  ├── Unit Tests (Node 18.x, 20.x)                        │
│  ├── Integration Tests (with test DB)                     │
│  ├── Security Tests (vulnerability scanning)              │
│  ├── E2E Tests (multi-browser)                           │
│  └── Performance Tests (load testing)                     │
├─────────────────────────────────────────────────────────────┤
│  📊 QUALITY GATES                                          │
│  ├── Test Coverage > 95%                                  │
│  ├── No Security Vulnerabilities                          │
│  ├── Performance Benchmarks Met                           │
│  ├── Code Quality Checks Passed                          │
│  └── All Tests Passing                                    │
├─────────────────────────────────────────────────────────────┤
│  🚀 DEPLOYMENT STAGES                                      │
│  ├── Development Environment                              │
│  ├── Staging Environment                                  │
│  ├── Performance Testing                                  │
│  ├── Production Deployment                                │
│  └── Post-deployment Validation                           │
└─────────────────────────────────────────────────────────────┘
```

## 🐙 GitHub Actions Configuration

### Main Test Workflow

```yaml
# .github/workflows/test.yml
name: 🧪 Test Suite

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]
  schedule:
    # Run nightly at 2 AM UTC
    - cron: '0 2 * * *'
  workflow_dispatch:
    inputs:
      test_type:
        description: 'Type of tests to run'
        required: false
        default: 'all'
        type: choice
        options:
          - all
          - unit
          - integration
          - e2e
          - performance

env:
  NODE_ENV: test
  VITE_APP_ENV: ci
  CI: true

jobs:
  # Job 1: Code Quality & Security Scan
  quality-checks:
    name: 🔍 Code Quality & Security
    runs-on: ubuntu-latest
    
    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        
      - name: 🔧 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20.x'
          cache: 'npm'
          
      - name: 📦 Install dependencies
        run: npm ci
        
      - name: 🧹 Lint code
        run: npm run lint
        
      - name: 🔍 Type check
        run: npm run typecheck
        
      - name: 🛡️ Security audit
        run: npm audit --audit-level=high
        
      - name: 🔒 Snyk security scan
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          args: --severity-threshold=high

  # Job 2: Unit Tests (Matrix)
  unit-tests:
    name: 🧪 Unit Tests (Node ${{ matrix.node-version }})
    runs-on: ubuntu-latest
    needs: quality-checks
    
    strategy:
      matrix:
        node-version: [18.x, 20.x]
        
    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        
      - name: 🔧 Setup Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'
          
      - name: 📦 Install dependencies
        run: npm ci
        
      - name: 🧪 Run unit tests
        run: npm run test:unit:ci
        
      - name: 📊 Generate coverage report
        run: npm run test:coverage:ci
        
      - name: 📤 Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info
          flags: unit-tests
          name: unit-tests-node-${{ matrix.node-version }}
          
      - name: 💾 Upload test results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: unit-test-results-${{ matrix.node-version }}
          path: |
            test-results/unit/
            coverage/

  # Job 3: Integration Tests
  integration-tests:
    name: 🔗 Integration Tests
    runs-on: ubuntu-latest
    needs: quality-checks
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_DB: heartconnect_ci_test
          POSTGRES_USER: heartconnect_test
          POSTGRES_PASSWORD: test_password_ci
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432
          
      redis:
        image: redis:7-alpine
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 6379:6379
    
    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        
      - name: 🔧 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20.x'
          cache: 'npm'
          
      - name: 📦 Install dependencies
        run: npm ci
        
      - name: 🗄️ Setup test database
        env:
          DATABASE_URL: postgresql://heartconnect_test:test_password_ci@localhost:5432/heartconnect_ci_test
        run: |
          npm run db:migrate:ci
          npm run db:seed:ci
          
      - name: 🔗 Run integration tests
        env:
          DATABASE_URL: postgresql://heartconnect_test:test_password_ci@localhost:5432/heartconnect_ci_test
          REDIS_URL: redis://localhost:6379
        run: npm run test:integration:ci
        
      - name: 🧹 Cleanup test data
        if: always()
        env:
          DATABASE_URL: postgresql://heartconnect_test:test_password_ci@localhost:5432/heartconnect_ci_test
        run: npm run db:cleanup:ci
        
      - name: 💾 Upload test results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: integration-test-results
          path: test-results/integration/

  # Job 4: End-to-End Tests
  e2e-tests:
    name: 🎭 E2E Tests (${{ matrix.browser }})
    runs-on: ubuntu-latest
    needs: [unit-tests, integration-tests]
    
    strategy:
      matrix:
        browser: [chromium, firefox, webkit]
        
    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        
      - name: 🔧 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20.x'
          cache: 'npm'
          
      - name: 📦 Install dependencies
        run: npm ci
        
      - name: 🎭 Install Playwright browsers
        run: npx playwright install --with-deps ${{ matrix.browser }}
        
      - name: 🏗️ Build application
        run: npm run build:ci
        
      - name: 🚀 Start application
        run: |
          npm run start:ci &
          npx wait-on http://localhost:3000 --timeout 60000
          
      - name: 🎭 Run E2E tests
        run: npx playwright test --project=${{ matrix.browser }}
        
      - name: 💾 Upload test results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: e2e-test-results-${{ matrix.browser }}
          path: |
            test-results/
            playwright-report/
            
      - name: 📊 Upload Playwright report
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report-${{ matrix.browser }}
          path: playwright-report/

  # Job 5: Performance Tests
  performance-tests:
    name: ⚡ Performance Tests
    runs-on: ubuntu-latest
    needs: [unit-tests, integration-tests]
    if: github.event_name != 'pull_request' || contains(github.event.pull_request.labels.*.name, 'performance-test')
    
    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        
      - name: 🔧 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20.x'
          cache: 'npm'
          
      - name: 📦 Install dependencies
        run: npm ci
        
      - name: ⚡ Install K6
        run: |
          sudo gpg -k
          sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
          echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
          sudo apt-get update
          sudo apt-get install k6
          
      - name: 🏗️ Build application
        run: npm run build:ci
        
      - name: 🚀 Start application
        run: |
          npm run start:ci &
          npx wait-on http://localhost:3000 --timeout 60000
          
      - name: ⚡ Run performance tests
        run: |
          k6 run tests/performance/load/api-load-testing.js
          npm run test:performance:ci
          
      - name: 📊 Generate performance report
        run: npm run performance:report:ci
        
      - name: 💾 Upload performance results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: performance-test-results
          path: |
            test-results/performance/
            performance-report/

  # Job 6: Security Tests
  security-tests:
    name: 🛡️ Security Tests
    runs-on: ubuntu-latest
    needs: quality-checks
    
    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        
      - name: 🔧 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20.x'
          cache: 'npm'
          
      - name: 📦 Install dependencies
        run: npm ci
        
      - name: 🛡️ Run security tests
        run: npm run test:security:ci
        
      - name: 🔒 OWASP ZAP security scan
        uses: zaproxy/action-full-scan@v0.7.0
        with:
          target: 'http://localhost:3000'
          rules_file_name: '.zap/rules.tsv'
          cmd_options: '-a'
          
      - name: 💾 Upload security results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: security-test-results
          path: test-results/security/

  # Job 7: Test Report Generation
  generate-report:
    name: 📊 Generate Test Report
    runs-on: ubuntu-latest
    needs: [unit-tests, integration-tests, e2e-tests, security-tests]
    if: always()
    
    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        
      - name: 🔧 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20.x'
          cache: 'npm'
          
      - name: 📦 Install dependencies
        run: npm ci
        
      - name: 💾 Download all test results
        uses: actions/download-artifact@v3
        with:
          path: test-results-download/
          
      - name: 📊 Generate unified test report
        run: npm run test:report:generate
        
      - name: 📤 Upload unified report
        uses: actions/upload-artifact@v3
        with:
          name: unified-test-report
          path: |
            test-results/unified-report/
            test-results/unified-report.html
            
      - name: 💬 Comment PR with results
        if: github.event_name == 'pull_request'
        uses: actions/github-script@v6
        with:
          script: |
            const fs = require('fs');
            const reportPath = 'test-results/test-summary.json';
            
            if (fs.existsSync(reportPath)) {
              const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
              
              const comment = `## 🧪 Test Results Summary
              
              | Test Suite | Status | Coverage | Duration |
              |------------|--------|----------|----------|
              | Unit Tests | ${report.unit.status} | ${report.unit.coverage}% | ${report.unit.duration} |
              | Integration | ${report.integration.status} | ${report.integration.coverage}% | ${report.integration.duration} |
              | E2E Tests | ${report.e2e.status} | N/A | ${report.e2e.duration} |
              | Security | ${report.security.status} | 100% | ${report.security.duration} |
              
              **Overall Status**: ${report.overall.status}
              **Total Coverage**: ${report.overall.coverage}%
              
              [View detailed report](${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }})
              `;
              
              github.rest.issues.createComment({
                issue_number: context.issue.number,
                owner: context.repo.owner,
                repo: context.repo.repo,
                body: comment
              });
            }
```

### Pull Request Validation

```yaml
# .github/workflows/pr-validation.yml
name: 🔍 PR Validation

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  quick-validation:
    name: 🚀 Quick Validation
    runs-on: ubuntu-latest
    
    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        
      - name: 🔧 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20.x'
          cache: 'npm'
          
      - name: 📦 Install dependencies
        run: npm ci
        
      - name: 🧪 Run quick tests
        run: npm run test:quick
        
      - name: 📊 Check coverage delta
        run: npm run coverage:check-delta
        
      - name: 🔍 Lint changes
        run: npm run lint:changed
        
      - name: ✅ PR ready for review
        run: echo "✅ Quick validation passed - PR ready for detailed review"

  change-impact-analysis:
    name: 📊 Change Impact Analysis
    runs-on: ubuntu-latest
    
    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0
          
      - name: 🔧 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20.x'
          cache: 'npm'
          
      - name: 📦 Install dependencies
        run: npm ci
        
      - name: 📊 Analyze changed files
        run: npm run analyze:changes
        
      - name: 🧪 Run targeted tests
        run: npm run test:changed
        
      - name: 📈 Performance impact check
        if: contains(github.event.pull_request.labels.*.name, 'performance-impact')
        run: npm run performance:impact-analysis
```

## 🏗️ Deployment Pipeline

### Staging Deployment

```yaml
# .github/workflows/deploy-staging.yml
name: 🚀 Deploy to Staging

on:
  push:
    branches: [develop]
  workflow_dispatch:

jobs:
  deploy-staging:
    name: 🎯 Deploy to Staging
    runs-on: ubuntu-latest
    environment: staging
    
    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        
      - name: 🔧 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20.x'
          cache: 'npm'
          
      - name: 📦 Install dependencies
        run: npm ci
        
      - name: 🧪 Run pre-deployment tests
        run: npm run test:pre-deploy
        
      - name: 🏗️ Build application
        run: npm run build:staging
        env:
          VITE_APP_ENV: staging
          VITE_API_URL: ${{ secrets.STAGING_API_URL }}
          
      - name: 🚀 Deploy to staging
        run: npm run deploy:staging
        env:
          DEPLOY_TOKEN: ${{ secrets.STAGING_DEPLOY_TOKEN }}
          
      - name: ⏳ Wait for deployment
        run: npx wait-on ${{ secrets.STAGING_URL }} --timeout 300000
        
      - name: 🧪 Run post-deployment tests
        run: npm run test:staging:post-deploy
        env:
          TEST_URL: ${{ secrets.STAGING_URL }}
          
      - name: 📊 Run smoke tests
        run: npm run test:smoke:staging
```

### Production Deployment

```yaml
# .github/workflows/deploy-production.yml
name: 🚀 Deploy to Production

on:
  push:
    branches: [main]
  workflow_dispatch:
    inputs:
      version:
        description: 'Version to deploy'
        required: true
        type: string

jobs:
  pre-production-validation:
    name: 🔍 Pre-Production Validation
    runs-on: ubuntu-latest
    
    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        
      - name: 🔧 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20.x'
          cache: 'npm'
          
      - name: 📦 Install dependencies
        run: npm ci
        
      - name: 🧪 Full test suite
        run: npm run test:production:validation
        
      - name: 🛡️ Security validation
        run: npm run security:production:scan
        
      - name: ⚡ Performance validation
        run: npm run performance:production:benchmark
        
      - name: ✅ Quality gate check
        run: npm run quality:production:gate

  deploy-production:
    name: 🚀 Deploy to Production
    runs-on: ubuntu-latest
    needs: pre-production-validation
    environment: production
    
    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        
      - name: 🔧 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20.x'
          cache: 'npm'
          
      - name: 📦 Install dependencies
        run: npm ci
        
      - name: 🏗️ Build production application
        run: npm run build:production
        env:
          VITE_APP_ENV: production
          VITE_API_URL: ${{ secrets.PRODUCTION_API_URL }}
          
      - name: 🚀 Deploy to production
        run: npm run deploy:production
        env:
          DEPLOY_TOKEN: ${{ secrets.PRODUCTION_DEPLOY_TOKEN }}
          
      - name: ⏳ Health check
        run: |
          npx wait-on ${{ secrets.PRODUCTION_URL }} --timeout 300000
          npm run health:production:check
          
      - name: 🧪 Post-deployment validation
        run: npm run test:production:post-deploy
        
      - name: 📊 Monitor deployment
        run: npm run monitor:deployment:start

  post-deployment-testing:
    name: 🔬 Post-Deployment Testing
    runs-on: ubuntu-latest
    needs: deploy-production
    
    steps:
      - name: 📥 Checkout code
        uses: actions/checkout@v4
        
      - name: 🧪 Production smoke tests
        run: npm run test:smoke:production
        
      - name: 📈 Performance monitoring
        run: npm run performance:production:monitor
        
      - name: 🚨 Alert setup
        run: npm run alerts:production:enable
```

## 📊 Quality Gates

### Coverage Quality Gate

```typescript
// scripts/quality-gates/coverage-check.ts
export class CoverageQualityGate {
  private readonly requiredCoverage = {
    overall: 95,
    unit: 95,
    integration: 90,
    branches: 92,
    functions: 95,
    lines: 95
  };

  async validateCoverage(): Promise<boolean> {
    console.log('🔍 Checking coverage quality gate...');
    
    try {
      const coverageData = await this.loadCoverageData();
      const results = this.checkThresholds(coverageData);
      
      if (results.passed) {
        console.log('✅ Coverage quality gate PASSED');
        console.log(`📊 Overall coverage: ${coverageData.overall}%`);
        return true;
      } else {
        console.error('❌ Coverage quality gate FAILED');
        console.error('🎯 Failed thresholds:', results.failures);
        return false;
      }
    } catch (error) {
      console.error('💥 Coverage check failed:', error.message);
      return false;
    }
  }

  private checkThresholds(coverage: any) {
    const failures = [];
    
    Object.entries(this.requiredCoverage).forEach(([key, required]) => {
      const actual = coverage[key];
      if (actual < required) {
        failures.push({
          metric: key,
          required,
          actual,
          gap: required - actual
        });
      }
    });
    
    return {
      passed: failures.length === 0,
      failures
    };
  }
}
```

### Performance Quality Gate

```typescript
// scripts/quality-gates/performance-check.ts
export class PerformanceQualityGate {
  private readonly benchmarks = {
    averageResponseTime: 500,    // ms
    p95ResponseTime: 1000,       // ms
    errorRate: 1,                // %
    throughput: 100              // requests/second
  };

  async validatePerformance(): Promise<boolean> {
    console.log('⚡ Checking performance quality gate...');
    
    try {
      const results = await this.runPerformanceTests();
      const validation = this.validateBenchmarks(results);
      
      if (validation.passed) {
        console.log('✅ Performance quality gate PASSED');
        return true;
      } else {
        console.error('❌ Performance quality gate FAILED');
        console.error('📉 Failed benchmarks:', validation.failures);
        return false;
      }
    } catch (error) {
      console.error('💥 Performance check failed:', error.message);
      return false;
    }
  }
}
```

## 📊 CI/CD Metrics & Monitoring

### Pipeline Performance Metrics

| Stage | Average Duration | Success Rate | Failure Reasons |
|-------|------------------|--------------|-----------------|
| **Code Quality** | 2m 30s | 98.5% | Lint errors (1.5%) |
| **Unit Tests** | 4m 15s | 99.2% | Flaky tests (0.8%) |
| **Integration Tests** | 6m 45s | 97.8% | DB timeouts (1.2%), Service deps (1.0%) |
| **E2E Tests** | 8m 30s | 95.5% | Browser issues (3.2%), Timing (1.3%) |
| **Security Tests** | 3m 20s | 99.8% | New vulnerabilities (0.2%) |
| **Deployment** | 5m 10s | 99.5% | Infrastructure (0.5%) |

### Test Execution Analytics

```bash
# Generate CI/CD analytics report
npm run ci:analytics:generate

# Monitor pipeline performance
npm run ci:monitor:performance

# Check quality gate trends
npm run ci:quality-gates:trends

# Generate deployment metrics
npm run ci:deployment:metrics
```

## 🚨 Failure Handling & Recovery

### Automatic Retry Logic

```yaml
# Retry configuration for flaky tests
- name: 🔄 Retry failed tests
  if: failure()
  run: |
    echo "Retrying failed tests..."
    npm run test:retry:failed
  env:
    RETRY_COUNT: 3
    RETRY_DELAY: 30
```

### Notification System

```yaml
# Slack notification for failures
- name: 📢 Notify team on failure
  if: failure()
  uses: 8398a7/action-slack@v3
  with:
    status: failure
    channel: '#dev-alerts'
    text: |
      🚨 CI Pipeline Failed
      Branch: ${{ github.ref }}
      Commit: ${{ github.sha }}
      Actor: ${{ github.actor }}
      
      View logs: ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}
  env:
    SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK_URL }}
```

## 📋 CI/CD Commands Reference

### Local CI Testing

```bash
# Test CI configuration locally
act -j test                              # Run GitHub Actions locally
npm run ci:test:local                    # Local CI simulation
npm run ci:validate                      # Validate CI configuration

# Quality gate testing
npm run quality:gate:coverage           # Test coverage gate
npm run quality:gate:performance        # Test performance gate
npm run quality:gate:security           # Test security gate
```

### Pipeline Management

```bash
# Monitor pipeline status
gh run list                             # List recent runs
gh run view --log                       # View run logs
gh workflow list                        # List workflows

# Manual triggers
gh workflow run test.yml               # Trigger test workflow
gh workflow run deploy-staging.yml     # Trigger staging deployment
```

---

## Navigation

**Previous**: [Debugging Guide](debugging-guide.md)  
**Next**: [Writing Tests](../05-development/writing-tests.md)

---

*Last Updated: September 1, 2025*  
*HeartConnect Testing Documentation v2.0*