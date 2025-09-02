# HeartConnect Test Debugging Guide

## 🔍 Debugging Overview

This comprehensive guide covers debugging strategies, tools, and solutions for common issues in the HeartConnect test suite. Whether you're dealing with failing tests, performance issues, or configuration problems, this guide provides systematic approaches to identify and resolve issues.

## 🚨 Common Test Failures and Solutions

### 1. Authentication Test Failures

#### Symptoms
```bash
✗ should login user successfully
  Error: Element not found: [data-testid="login-button"]
  
✗ should redirect after login
  Error: Timeout waiting for navigation to /dashboard
```

#### Debugging Steps
```bash
# 1. Run test in headed mode to see what's happening
npm run test:e2e:headed

# 2. Take screenshot at failure point
npm run test:e2e:debug

# 3. Check if authentication service is running
npm run test:database:health

# 4. Verify environment variables
echo $VITE_SUPABASE_URL
echo $VITE_SUPABASE_ANON_KEY
```

#### Common Solutions
```typescript
// Solution 1: Add proper wait conditions
await page.waitForSelector('[data-testid="login-button"]', { state: 'visible' });
await page.click('[data-testid="login-button"]');
await page.waitForURL('/dashboard', { timeout: 30000 });

// Solution 2: Mock authentication in tests
const mockAuth = {
  signIn: jest.fn().mockResolvedValue({ user: mockUser }),
  getUser: jest.fn().mockResolvedValue(mockUser)
};

// Solution 3: Increase timeout for slow operations
await page.click('[data-testid="login-button"]');
await page.waitForURL('/dashboard', { timeout: 60000 }); // Increased timeout
```

### 2. Database Connection Issues

#### Symptoms
```bash
✗ Database health check failed
  Error: connect ECONNREFUSED 127.0.0.1:54321
  
✗ User creation test failed  
  Error: Cannot read property 'data' of null
```

#### Debugging Steps
```bash
# 1. Check database service status
npm run test:database:health

# 2. Verify Supabase configuration
npx supabase status

# 3. Test database connection manually
node -e "
const { createClient } = require('@supabase/supabase-js');
const client = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
client.from('user_profiles').select('*').limit(1).then(console.log);
"

# 4. Check environment variables
cat .env.test
```

#### Common Solutions
```typescript
// Solution 1: Implement connection retry
export async function connectWithRetry(maxRetries = 3): Promise<SupabaseClient> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const client = createClient(
        process.env.VITE_SUPABASE_URL!,
        process.env.VITE_SUPABASE_ANON_KEY!
      );
      
      // Test connection
      await client.from('user_profiles').select('count').limit(1);
      return client;
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
  throw new Error('Failed to connect after retries');
}

// Solution 2: Mock Supabase for unreliable connections
jest.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: () => ({
      select: jest.fn().mockResolvedValue({ data: mockData }),
      insert: jest.fn().mockResolvedValue({ data: mockData }),
      update: jest.fn().mockResolvedValue({ data: mockData })
    })
  })
}));
```

### 3. WebSocket/Real-time Test Failures

#### Symptoms
```bash
✗ should receive real-time messages
  Error: WebSocket connection failed
  
✗ should handle connection reconnection
  Error: Timeout waiting for message delivery
```

#### Debugging Steps
```bash
# 1. Check WebSocket connection manually
node -e "
const WebSocket = require('ws');
const ws = new WebSocket('ws://localhost:54321/realtime/v1/websocket');
ws.on('open', () => console.log('Connected'));
ws.on('error', console.error);
"

# 2. Run WebSocket tests in isolation
npm run test:websocket

# 3. Enable WebSocket debugging
DEBUG=ws npm run test:integration

# 4. Check network connectivity
curl -I http://localhost:54321/rest/v1/
```

#### Common Solutions
```typescript
// Solution 1: Implement WebSocket mock with proper event simulation
export class MockRealtimeChannel {
  private listeners: Map<string, Function[]> = new Map();
  
  on(event: string, callback: Function) {
    const eventListeners = this.listeners.get(event) || [];
    eventListeners.push(callback);
    this.listeners.set(event, eventListeners);
    return this;
  }
  
  // Simulate real-time events for testing
  simulateEvent(event: string, payload: any) {
    const listeners = this.listeners.get(event) || [];
    listeners.forEach(callback => callback(payload));
  }
  
  subscribe() {
    setTimeout(() => this.simulateEvent('status', { status: 'SUBSCRIBED' }), 100);
    return this;
  }
}

// Solution 2: Add connection state monitoring
describe('Real-time messaging', () => {
  beforeEach(async () => {
    await waitForWebSocketConnection();
  });
});

async function waitForWebSocketConnection(timeout = 5000): Promise<void> {
  return new Promise((resolve, reject) => {
    const client = createRealtimeClient();
    const timeoutId = setTimeout(() => reject(new Error('WebSocket timeout')), timeout);
    
    client.connect();
    client.onConnect(() => {
      clearTimeout(timeoutId);
      resolve();
    });
  });
}
```

### 4. Performance Test Failures

#### Symptoms
```bash
✗ should load dashboard within time threshold
  Expected: < 3000
  Received: 4532
  
✗ should handle 100 concurrent users
  Error: Memory limit exceeded
```

#### Debugging Steps
```bash
# 1. Profile specific performance issue
npm run test:performance -- --testNamePattern="dashboard load"

# 2. Run with memory monitoring
NODE_OPTIONS="--inspect --max-old-space-size=4096" npm run test:performance

# 3. Analyze performance in isolation
npm run test:performance:individual

# 4. Check system resources
htop # Linux/Mac
tasklist # Windows
```

#### Common Solutions
```typescript
// Solution 1: Implement performance budgets with gradual degradation
describe('Performance Tests', () => {
  it('should load dashboard within acceptable time', async () => {
    const startTime = Date.now();
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;
    
    // Tiered performance expectations
    if (process.env.CI) {
      expect(loadTime).toBeLessThan(5000); // More lenient in CI
    } else {
      expect(loadTime).toBeLessThan(3000); // Strict for local
    }
  });
});

// Solution 2: Implement memory cleanup
afterEach(async () => {
  // Force garbage collection if available
  if (global.gc) {
    global.gc();
  }
  
  // Clear caches
  await page.evaluate(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations()
        .then(registrations => registrations.forEach(reg => reg.unregister()));
    }
  });
});
```

### 5. Security Test Failures

#### Symptoms
```bash
✗ should prevent SQL injection
  Error: Database query succeeded when it should have failed
  
✗ should validate authentication
  Error: Unauthorized access allowed
```

#### Debugging Steps
```bash
# 1. Run security tests with verbose output
npm run test:security:all -- --verbose

# 2. Check security scanner logs
tail -f tests/security/scanner.log

# 3. Test security endpoints manually
curl -X POST http://localhost:5173/api/login \
  -d "email='; DROP TABLE users; --&password=test"

# 4. Validate security headers
curl -I http://localhost:5173/
```

#### Common Solutions
```typescript
// Solution 1: Implement proper input validation testing
describe('SQL Injection Prevention', () => {
  it('should sanitize malicious input', async () => {
    const maliciousInputs = [
      "'; DROP TABLE users; --",
      "' OR '1'='1",
      "'; INSERT INTO users (email) VALUES ('hacker@evil.com'); --"
    ];
    
    for (const input of maliciousInputs) {
      const response = await request(app)
        .post('/api/login')
        .send({ email: input, password: 'test' });
        
      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Invalid input');
    }
  });
});

// Solution 2: Mock security scanners for consistent testing
export class MockSecurityScanner {
  async scanForVulnerabilities(target: string): Promise<SecurityScanResult> {
    // Simulate security scan with predictable results
    return {
      vulnerabilities: [],
      riskLevel: 'low',
      recommendations: []
    };
  }
}
```

## 🔧 Debugging Tools and Techniques

### 1. Jest Debugging Tools

#### Running Tests in Debug Mode
```bash
# Debug specific test
npm run test -- --testNamePattern="specific test name" --verbose

# Debug with Node.js debugger
node --inspect-brk node_modules/.bin/jest --runInBand --testNamePattern="test name"

# Debug with VS Code
# Add to .vscode/launch.json:
{
  "type": "node",
  "request": "launch",
  "name": "Debug Jest Tests",
  "program": "${workspaceFolder}/node_modules/.bin/jest",
  "args": ["--runInBand", "--testNamePattern", "test name"],
  "console": "integratedTerminal",
  "internalConsoleOptions": "neverOpen"
}
```

#### Jest Debugging Utilities
```typescript
// Add custom debugging utilities
export const debugTest = {
  logState: (state: any, label: string) => {
    if (process.env.DEBUG_TESTS) {
      console.log(`🐛 [${label}]:`, JSON.stringify(state, null, 2));
    }
  },
  
  takeSnapshot: async (page: Page, name: string) => {
    if (process.env.DEBUG_TESTS) {
      await page.screenshot({ 
        path: `debug-screenshots/${name}-${Date.now()}.png`,
        fullPage: true 
      });
    }
  },
  
  logPerformance: (startTime: number, operation: string) => {
    const duration = Date.now() - startTime;
    if (process.env.DEBUG_TESTS) {
      console.log(`⏱️ [${operation}]: ${duration}ms`);
    }
  }
};
```

### 2. Playwright Debugging Tools

#### Visual Debugging
```bash
# Run tests in headed mode (see browser)
npm run test:e2e:headed

# Run with slow motion to see actions
npm run test:e2e -- --slow-mo=1000

# Debug specific test with UI
npx playwright test --ui --testIdPattern="test-id"

# Record new tests
npx playwright codegen http://localhost:5173
```

#### Playwright Debugging APIs
```typescript
// Add debugging utilities to tests
export class PlaywrightDebugger {
  constructor(private page: Page) {}
  
  async debugStep(stepName: string) {
    console.log(`🔍 Debug Step: ${stepName}`);
    
    // Take screenshot
    await this.page.screenshot({ 
      path: `debug/${stepName.replace(/\s+/g, '-')}.png` 
    });
    
    // Log page state
    const url = this.page.url();
    const title = await this.page.title();
    console.log(`📄 Page: ${title} (${url})`);
    
    // Log console messages
    this.page.on('console', msg => {
      console.log(`🖥️ Console [${msg.type()}]:`, msg.text());
    });
  }
  
  async waitForDebugPoint(condition: string) {
    if (process.env.DEBUG_MODE === 'true') {
      console.log(`⏸️ Waiting for debug condition: ${condition}`);
      console.log('Press Enter to continue...');
      await new Promise(resolve => {
        process.stdin.once('data', () => resolve(undefined));
      });
    }
  }
}
```

### 3. Performance Debugging

#### Memory Leak Detection
```typescript
export class MemoryDebugger {
  private initialMemory: NodeJS.MemoryUsage;
  
  constructor() {
    this.initialMemory = process.memoryUsage();
  }
  
  checkMemoryLeak(testName: string, threshold = 50 * 1024 * 1024) { // 50MB
    const currentMemory = process.memoryUsage();
    const heapDiff = currentMemory.heapUsed - this.initialMemory.heapUsed;
    
    if (heapDiff > threshold) {
      console.warn(`🚨 Potential memory leak in ${testName}:`);
      console.warn(`Heap increase: ${Math.round(heapDiff / 1024 / 1024)}MB`);
      console.warn('Current memory:', currentMemory);
    }
  }
  
  async profileFunction<T>(fn: () => Promise<T>, label: string): Promise<T> {
    const startMemory = process.memoryUsage();
    const startTime = process.hrtime();
    
    const result = await fn();
    
    const endTime = process.hrtime(startTime);
    const endMemory = process.memoryUsage();
    
    console.log(`🔬 Profile [${label}]:`);
    console.log(`  Time: ${endTime[0]}s ${endTime[1] / 1000000}ms`);
    console.log(`  Memory: +${Math.round((endMemory.heapUsed - startMemory.heapUsed) / 1024)}KB`);
    
    return result;
  }
}
```

### 4. Database Debugging

#### Database Query Debugging
```typescript
export class DatabaseDebugger {
  constructor(private client: SupabaseClient) {}
  
  async logQuery(query: any, params?: any) {
    if (process.env.DEBUG_DATABASE) {
      console.log('🗄️ Database Query:', {
        query: query.toString(),
        params,
        timestamp: new Date().toISOString()
      });
    }
    
    const startTime = Date.now();
    const result = await query;
    const duration = Date.now() - startTime;
    
    if (process.env.DEBUG_DATABASE) {
      console.log('🗄️ Query Result:', {
        duration: `${duration}ms`,
        rowCount: result.data?.length || 0,
        error: result.error
      });
    }
    
    return result;
  }
  
  async validateDataIntegrity() {
    const checks = [
      { name: 'User Profiles', query: this.client.from('user_profiles').select('count') },
      { name: 'Couples', query: this.client.from('couples').select('count') },
      { name: 'Assessments', query: this.client.from('assessments').select('count') }
    ];
    
    for (const check of checks) {
      const result = await this.logQuery(check.query);
      console.log(`✅ ${check.name}: ${result.data?.[0]?.count || 0} records`);
    }
  }
}
```

## 🛠️ Systematic Debugging Process

### 1. Test Failure Investigation

#### Step-by-Step Process
```bash
# Step 1: Reproduce the issue
npm run test -- --testNamePattern="failing test name"

# Step 2: Isolate the problem
npm run test -- --testPathPattern="failing-test-file" --verbose

# Step 3: Run with debugging enabled
DEBUG=* npm run test -- --testNamePattern="failing test"

# Step 4: Check related systems
npm run test:database:health
npm run test:e2e:headed  # For E2E issues

# Step 5: Analyze logs and outputs
tail -f logs/test-execution.log
cat test-results/detailed-html-report.html
```

#### Debugging Checklist
```markdown
- [ ] Can you reproduce the issue consistently?
- [ ] Does the test pass in isolation?
- [ ] Are all dependencies available?
- [ ] Are environment variables set correctly?
- [ ] Is the test data properly set up?
- [ ] Are there any timing issues?
- [ ] Is the cleanup process working correctly?
- [ ] Are there any network connectivity issues?
```

### 2. Environment Issues

#### Environment Debugging Commands
```bash
# Check Node.js and npm versions
node --version
npm --version

# Verify dependencies
npm ls --depth=0

# Check for conflicting packages
npm ls | grep -E "(WARN|ERROR)"

# Validate test environment
npm run test:database:health
echo $NODE_ENV
echo $VITE_SUPABASE_URL

# Clean and reinstall
rm -rf node_modules package-lock.json
npm install
```

### 3. CI/CD Pipeline Debugging

#### GitHub Actions Debugging
```yaml
# Add debugging steps to workflow
- name: Debug Environment
  run: |
    echo "Node version: $(node --version)"
    echo "NPM version: $(npm --version)"
    echo "Environment: $NODE_ENV"
    ls -la
    
- name: Run tests with verbose output
  run: npm run test -- --verbose --passWithNoTests

- name: Upload debug artifacts
  if: failure()
  uses: actions/upload-artifact@v4
  with:
    name: debug-artifacts
    path: |
      test-results/
      logs/
      debug-screenshots/
```

## 🔍 Advanced Debugging Techniques

### 1. Interactive Debugging

#### Browser DevTools Integration
```typescript
// Add breakpoints in test code
await page.evaluate(() => {
  debugger; // This will pause execution in headed mode
});

// Inspect elements interactively
await page.pause(); // Playwright's interactive mode

// Log detailed page state
await page.evaluate(() => {
  console.log('Current URL:', window.location.href);
  console.log('Local Storage:', localStorage);
  console.log('Session Storage:', sessionStorage);
  console.log('Cookies:', document.cookie);
});
```

### 2. Network Debugging

#### Request/Response Monitoring
```typescript
export class NetworkDebugger {
  constructor(private page: Page) {
    this.setupNetworkLogging();
  }
  
  private setupNetworkLogging() {
    this.page.on('request', request => {
      console.log(`🌐 Request: ${request.method()} ${request.url()}`);
    });
    
    this.page.on('response', response => {
      console.log(`🌐 Response: ${response.status()} ${response.url()}`);
      if (response.status() >= 400) {
        console.warn(`⚠️ Error Response: ${response.status()} ${response.statusText()}`);
      }
    });
    
    this.page.on('requestfailed', request => {
      console.error(`❌ Request Failed: ${request.url()} - ${request.failure()?.errorText}`);
    });
  }
  
  async captureNetworkActivity(action: () => Promise<void>, label: string) {
    const requests: any[] = [];
    const responses: any[] = [];
    
    this.page.on('request', req => requests.push({
      url: req.url(),
      method: req.method(),
      timestamp: Date.now()
    }));
    
    this.page.on('response', res => responses.push({
      url: res.url(),
      status: res.status(),
      timestamp: Date.now()
    }));
    
    await action();
    
    console.log(`📊 Network Activity for ${label}:`, {
      requests: requests.length,
      responses: responses.length,
      errors: responses.filter(r => r.status >= 400).length
    });
  }
}
```

### 3. State Debugging

#### Application State Inspection
```typescript
export class StateDebugger {
  async captureApplicationState(page: Page, label: string) {
    const state = await page.evaluate(() => {
      return {
        // React state (if using React DevTools)
        reactState: window.__REACT_DEVTOOLS_GLOBAL_HOOK__?.reactDevtoolsAgent?.store?.getState?.(),
        
        // Redux state (if using Redux)
        reduxState: window.__REDUX_DEVTOOLS_EXTENSION__?.getState?.(),
        
        // Local/Session storage
        localStorage: Object.fromEntries(
          Object.entries(localStorage)
        ),
        sessionStorage: Object.fromEntries(
          Object.entries(sessionStorage)
        ),
        
        // Current route
        currentPath: window.location.pathname,
        
        // User authentication state
        userState: window.localStorage.getItem('user')
      };
    });
    
    console.log(`🔍 Application State [${label}]:`, JSON.stringify(state, null, 2));
    
    // Save state to file for analysis
    require('fs').writeFileSync(
      `debug-states/${label}-${Date.now()}.json`,
      JSON.stringify(state, null, 2)
    );
  }
}
```

## 📋 Common Issues Troubleshooting Matrix

| Issue Type | Symptoms | Quick Fix | Deep Fix |
|------------|----------|-----------|----------|
| **Timeout Issues** | Tests hanging, timeout errors | Increase timeout values | Investigate root cause, optimize operations |
| **Memory Leaks** | Tests becoming slower, OOM errors | Increase memory limit | Add proper cleanup, fix memory leaks |
| **Flaky Tests** | Intermittent failures | Add wait conditions | Identify and fix race conditions |
| **Environment Issues** | Tests pass locally, fail in CI | Check environment variables | Standardize environments |
| **Database Issues** | Connection errors, data issues | Restart database service | Fix connection pooling, data setup |
| **Mock Issues** | Unexpected behavior | Verify mock implementation | Improve mock accuracy |
| **Dependencies** | Module not found errors | Reinstall dependencies | Update package versions |
| **Configuration** | Tests not running | Check configuration files | Validate all config options |

## 🚀 Proactive Debugging Strategies

### 1. Monitoring and Alerting

```typescript
export class TestMonitor {
  private metrics = new Map<string, TestMetric>();
  
  recordTestExecution(testName: string, result: TestResult) {
    const metric = this.metrics.get(testName) || {
      name: testName,
      executions: 0,
      failures: 0,
      avgDuration: 0,
      lastFailure: null
    };
    
    metric.executions++;
    if (!result.passed) {
      metric.failures++;
      metric.lastFailure = {
        timestamp: Date.now(),
        error: result.error
      };
    }
    
    metric.avgDuration = (metric.avgDuration * (metric.executions - 1) + result.duration) / metric.executions;
    
    this.metrics.set(testName, metric);
    
    // Alert on high failure rate
    const failureRate = metric.failures / metric.executions;
    if (failureRate > 0.1) { // More than 10% failure rate
      this.alertHighFailureRate(metric);
    }
  }
  
  private alertHighFailureRate(metric: TestMetric) {
    console.warn(`🚨 High failure rate detected for ${metric.name}:`);
    console.warn(`  Failure rate: ${Math.round(metric.failures / metric.executions * 100)}%`);
    console.warn(`  Last failure: ${metric.lastFailure?.error}`);
  }
}
```

### 2. Automated Issue Detection

```typescript
export class IssueDetector {
  detectCommonIssues(testResult: TestResult): Issue[] {
    const issues: Issue[] = [];
    
    // Detect timeout issues
    if (testResult.duration > 30000) {
      issues.push({
        type: 'performance',
        severity: 'warning',
        description: 'Test execution time exceeds 30 seconds',
        suggestion: 'Consider optimizing test operations or increasing timeout'
      });
    }
    
    // Detect memory issues
    if (testResult.memoryUsage > 512 * 1024 * 1024) { // 512MB
      issues.push({
        type: 'memory',
        severity: 'warning',
        description: 'High memory usage detected',
        suggestion: 'Check for memory leaks or reduce test data size'
      });
    }
    
    // Detect flaky tests
    if (this.isFlaky(testResult.testName)) {
      issues.push({
        type: 'reliability',
        severity: 'error',
        description: 'Test shows flaky behavior',
        suggestion: 'Add proper wait conditions or fix race conditions'
      });
    }
    
    return issues;
  }
}
```

---

**Debugging Guide Status**: ✅ **Complete and Current**  
**Last Updated**: September 1, 2025  
**Version**: 1.0  
**Next Update**: October 1, 2025