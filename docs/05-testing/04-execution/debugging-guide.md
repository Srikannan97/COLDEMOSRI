# Debugging Guide

## 🔍 Test Debugging Strategies

This guide provides comprehensive strategies for debugging failing tests, diagnosing issues, and maintaining test reliability in the HeartConnect platform. From basic debugging techniques to advanced troubleshooting methods.

## 🚨 Common Test Failures

### Test Failure Categories

```
┌─────────────────────────────────────────────────────────────┐
│                   TEST FAILURE TYPES                        │
├─────────────────────────────────────────────────────────────┤
│  🔴 ASSERTION FAILURES                                     │
│  ├── Expected vs Actual Mismatches                        │
│  ├── Timing Issues (Race Conditions)                      │
│  ├── State Management Problems                            │
│  └── Data Validation Errors                               │
├─────────────────────────────────────────────────────────────┤
│  ⏱️ TIMEOUT FAILURES                                       │
│  ├── Slow Database Operations                             │
│  ├── Network Request Timeouts                             │
│  ├── Resource Loading Delays                              │
│  └── Infinite Loops/Hanging Processes                     │
├─────────────────────────────────────────────────────────────┤
│  💥 RUNTIME ERRORS                                         │
│  ├── Unhandled Promise Rejections                         │
│  ├── Memory Leaks and Resource Issues                     │
│  ├── Environment Configuration Errors                     │
│  └── External Service Dependencies                        │
├─────────────────────────────────────────────────────────────┤
│  🌐 ENVIRONMENT ISSUES                                     │
│  ├── Database Connection Failures                         │
│  ├── Missing Environment Variables                        │
│  ├── Port Conflicts and Resource Contention               │
│  └── Test Data Pollution                                  │
└─────────────────────────────────────────────────────────────┘
```

## 🔧 Basic Debugging Techniques

### Enable Verbose Output

```bash
# Jest verbose mode
npm run test -- --verbose

# Show detailed test information
npm run test -- --verbose --no-coverage

# Display individual test results
npm run test:unit -- --verbose --testNamePattern="CompatibilityEngine"

# Playwright verbose mode
npx playwright test --reporter=line --verbose
```

### Debug Specific Tests

```bash
# Run single test file
npm run test -- tests/unit/services/matchmaking/compatibility-engine.test.ts

# Run specific test by name
npm run test -- --testNamePattern="should calculate compatibility score"

# Run tests matching pattern
npm run test -- --testPathPattern="matchmaking" --testNamePattern="should"

# Debug mode with Node.js inspector
npm run test:debug -- --testPathPattern="compatibility"
```

### Example Verbose Output Analysis

```bash
# Terminal output with verbose debugging
$ npm run test -- --verbose --testPathPattern="compatibility"

FAIL tests/unit/services/matchmaking/compatibility-engine.test.ts
  CompatibilityEngine
    calculateCompatibility
      ✓ should return compatibility score between 0 and 100 (15 ms)
      ✗ should calculate psychological compatibility correctly (23 ms)

        expect(received).toBeCloseTo(expected, precision)

        Expected: 0.85
        Received: 0.73
        Precision: 2

          32 |     const result = engine.calculatePsychologicalCompatibility(user1, user2);
          33 |     
        > 34 |     expect(result).toBeCloseTo(0.85, 2);
             |                    ^
          35 |   });

        at Object.<anonymous> (tests/unit/services/matchmaking/compatibility-engine.test.ts:34:20)

      ✓ should handle edge cases with missing data (8 ms)

Debug Information:
- Test file: compatibility-engine.test.ts
- Failed assertion: Line 34
- Expected value: 0.85
- Actual value: 0.73
- Difference: -0.12 (14% lower than expected)
```

## 🐛 Debugging Jest Tests

### Interactive Debugging Setup

```javascript
// jest.config.debug.js
module.exports = {
  ...require('./jest.config.cjs'),
  testTimeout: 300000, // 5 minutes for debugging
  verbose: true,
  detectOpenHandles: true,
  forceExit: true,
  runInBand: true, // Run tests serially for easier debugging
};
```

### Add Debug Logging

```typescript
// tests/unit/services/matchmaking/compatibility-engine.test.ts
describe('CompatibilityEngine Debug', () => {
  it('should calculate psychological compatibility with debug info', () => {
    const engine = new CompatibilityEngine();
    
    const user1 = {
      personalityTraits: {
        openness: 0.8,
        conscientiousness: 0.7,
        extraversion: 0.6,
        agreeableness: 0.9,
        neuroticism: 0.3
      }
    };
    
    const user2 = {
      personalityTraits: {
        openness: 0.7,
        conscientiousness: 0.8,
        extraversion: 0.5,
        agreeableness: 0.8,
        neuroticism: 0.4
      }
    };

    console.log('🔍 Debug Info:');
    console.log('User 1 traits:', JSON.stringify(user1.personalityTraits, null, 2));
    console.log('User 2 traits:', JSON.stringify(user2.personalityTraits, null, 2));

    const result = engine.calculatePsychologicalCompatibility(user1, user2);
    
    console.log('📊 Calculation Result:', result);
    console.log('📈 Expected Range: 0.80 - 0.90');
    console.log('🎯 Actual Result:', result);
    console.log('📏 Difference from expected (0.85):', Math.abs(result - 0.85));

    // Detailed compatibility breakdown
    const breakdown = engine.getCompatibilityBreakdown(user1, user2);
    console.log('🧮 Compatibility Breakdown:', JSON.stringify(breakdown, null, 2));

    expect(result).toBeCloseTo(0.85, 1); // Allow more tolerance for debugging
  });
});
```

### Using Jest Debug Commands

```bash
# Debug with Node.js inspector
node --inspect-brk node_modules/.bin/jest --runInBand --testPathPattern="compatibility"

# Debug with Chrome DevTools
node --inspect-brk --inspect-port=9229 node_modules/.bin/jest --runInBand

# VS Code debugging setup in launch.json
{
  "type": "node",
  "request": "launch",
  "name": "Debug Jest Tests",
  "program": "${workspaceFolder}/node_modules/.bin/jest",
  "args": [
    "--runInBand",
    "--testPathPattern=compatibility",
    "--no-cache"
  ],
  "console": "integratedTerminal",
  "internalConsoleOptions": "neverOpen"
}
```

### Memory Leak Debugging

```bash
# Detect memory leaks and open handles
npm run test -- --detectOpenHandles --logHeapUsage

# Monitor memory usage during tests
npm run test:memory-debug

# Generate heap snapshot for analysis
node --heapsnapshot-near-heap-limit=3 --max-old-space-size=4096 npm test
```

## 🎭 Debugging Playwright Tests

### Enable Playwright Debug Mode

```bash
# Debug mode with browser visible
npx playwright test --debug

# Debug specific test
npx playwright test --debug tests/e2e/matchmaking/compatibility-flow.spec.ts

# Debug with specific browser
npx playwright test --debug --project=chromium

# Debug with trace
npx playwright test --trace=on
```

### Playwright Debug Configuration

```typescript
// playwright.config.debug.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  use: {
    // Slow down operations for debugging
    actionTimeout: 10000,
    navigationTimeout: 30000,
    
    // Enable tracing and screenshots
    trace: 'on',
    screenshot: 'on',
    video: 'on',
    
    // Slow motion for debugging
    launchOptions: {
      slowMo: 1000, // 1 second delay between actions
    },
  },
  
  // Run tests serially for debugging
  workers: 1,
  
  // Increase timeout for debugging
  timeout: 300000, // 5 minutes
  
  // Keep browser open after tests
  use: {
    ...use,
    // headless: false, // Uncomment to see browser
  },
});
```

### Add Debug Information to E2E Tests

```typescript
// tests/e2e/matchmaking/compatibility-flow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Compatibility Flow Debug', () => {
  test('should complete compatibility calculation with debug info', async ({ page }) => {
    // Enable console logging
    page.on('console', msg => {
      console.log('🌐 Browser Console:', msg.text());
    });
    
    // Catch page errors
    page.on('pageerror', error => {
      console.error('💥 Page Error:', error.message);
    });
    
    // Monitor network requests
    page.on('request', request => {
      console.log('📡 Request:', request.method(), request.url());
    });
    
    page.on('response', response => {
      console.log('📨 Response:', response.status(), response.url());
    });

    console.log('🚀 Starting compatibility flow test...');
    
    await page.goto('/matchmaking');
    console.log('✅ Navigated to matchmaking page');
    
    // Take screenshot for debugging
    await page.screenshot({ path: 'debug-matchmaking-start.png' });
    
    const generateButton = page.locator('[data-testid="generate-code-button"]');
    console.log('🔍 Looking for generate button...');
    
    await expect(generateButton).toBeVisible({ timeout: 10000 });
    console.log('✅ Generate button is visible');
    
    await generateButton.click();
    console.log('🖱️ Clicked generate button');
    
    const pairCodeElement = page.locator('[data-testid="generated-pair-code"]');
    await expect(pairCodeElement).toBeVisible({ timeout: 15000 });
    
    const pairCode = await pairCodeElement.textContent();
    console.log('🎫 Generated pair code:', pairCode);
    
    // Validate pair code format
    const pairCodeRegex = /^[A-Z0-9]{6}$/;
    expect(pairCode).toMatch(pairCodeRegex);
    console.log('✅ Pair code format validation passed');
    
    // Take screenshot of success state
    await page.screenshot({ path: 'debug-pair-code-generated.png' });
    
    console.log('🎉 Compatibility flow test completed successfully');
  });
});
```

### Playwright Trace Debugging

```bash
# Run test with trace
npx playwright test --trace=on

# View trace in browser
npx playwright show-trace test-results/trace.zip

# Generate trace for failed tests only
npx playwright test --trace=retain-on-failure
```

## 🗄️ Database Debugging

### Database Connection Issues

```typescript
// tests/utils/database-debug.ts
export class DatabaseDebugger {
  async diagnoseConnection() {
    console.log('🔍 Database Connection Diagnosis:');
    
    try {
      const client = await this.getTestClient();
      console.log('✅ Database connection successful');
      
      // Test basic query
      const result = await client.query('SELECT NOW()');
      console.log('✅ Basic query successful:', result.rows[0]);
      
      // Check database name
      const dbResult = await client.query('SELECT current_database()');
      console.log('📊 Connected to database:', dbResult.rows[0].current_database);
      
      // Check table existence
      const tablesResult = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
        ORDER BY table_name
      `);
      console.log('📋 Available tables:', tablesResult.rows.map(r => r.table_name));
      
      return { success: true, tables: tablesResult.rows.length };
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      console.error('🔧 Connection string:', process.env.TEST_DATABASE_URL?.replace(/:[^:]*@/, ':***@'));
      
      return { success: false, error: error.message };
    }
  }

  async diagnoseTestData() {
    console.log('🔍 Test Data Diagnosis:');
    
    try {
      const client = await this.getTestClient();
      
      // Check test user count
      const userCountResult = await client.query('SELECT COUNT(*) FROM user_profiles');
      console.log('👥 Test users in database:', userCountResult.rows[0].count);
      
      // Check recent test data
      const recentUsersResult = await client.query(`
        SELECT id, email, created_at 
        FROM user_profiles 
        WHERE created_at > NOW() - INTERVAL '1 hour'
        ORDER BY created_at DESC 
        LIMIT 5
      `);
      console.log('📅 Recent test users:', recentUsersResult.rows);
      
      // Check for data pollution
      const oldTestDataResult = await client.query(`
        SELECT COUNT(*) 
        FROM user_profiles 
        WHERE email LIKE '%test%' OR email LIKE '%example%'
        AND created_at < NOW() - INTERVAL '1 day'
      `);
      console.log('🧹 Old test data count:', oldTestDataResult.rows[0].count);
      
      return { 
        success: true, 
        userCount: parseInt(userCountResult.rows[0].count),
        oldTestData: parseInt(oldTestDataResult.rows[0].count)
      };
    } catch (error) {
      console.error('❌ Test data diagnosis failed:', error.message);
      return { success: false, error: error.message };
    }
  }
}

// Usage in test setup
beforeAll(async () => {
  const debugger = new DatabaseDebugger();
  const connectionDiag = await debugger.diagnoseConnection();
  const dataDiag = await debugger.diagnoseTestData();
  
  if (!connectionDiag.success) {
    console.error('🚨 Database setup required before running tests');
    process.exit(1);
  }
  
  if (dataDiag.oldTestData > 100) {
    console.warn('⚠️ High amount of old test data detected, consider cleanup');
  }
});
```

### SQL Query Debugging

```typescript
// tests/utils/query-debugger.ts
export class QueryDebugger {
  async debugQuery(query: string, params: any[] = []) {
    console.log('🔍 SQL Query Debug:');
    console.log('📝 Query:', query);
    console.log('🎯 Parameters:', params);
    
    const startTime = performance.now();
    
    try {
      const result = await this.client.query(query, params);
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      console.log('✅ Query successful');
      console.log('⏱️ Execution time:', `${duration.toFixed(2)}ms`);
      console.log('📊 Rows returned:', result.rows.length);
      console.log('📋 First few rows:', result.rows.slice(0, 3));
      
      return result;
    } catch (error) {
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      console.error('❌ Query failed after', `${duration.toFixed(2)}ms`);
      console.error('💥 Error:', error.message);
      console.error('🔧 Error code:', error.code);
      
      throw error;
    }
  }
  
  async explainQuery(query: string, params: any[] = []) {
    console.log('📊 Query Execution Plan:');
    
    const explainQuery = `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) ${query}`;
    const result = await this.client.query(explainQuery, params);
    
    const plan = result.rows[0]['QUERY PLAN'][0];
    console.log('⚡ Execution Time:', plan['Execution Time'], 'ms');
    console.log('📈 Total Cost:', plan['Plan']['Total Cost']);
    console.log('🧮 Planning Time:', plan['Planning Time'], 'ms');
    
    return plan;
  }
}
```

## 🌐 Network and API Debugging

### API Request Debugging

```typescript
// tests/utils/api-debugger.ts
export class APIDebugger {
  constructor(private baseUrl: string = 'http://localhost:3000') {}

  async debugRequest(endpoint: string, options: RequestInit = {}) {
    console.log('🔍 API Request Debug:');
    console.log('🌐 URL:', `${this.baseUrl}${endpoint}`);
    console.log('📝 Method:', options.method || 'GET');
    console.log('📤 Headers:', JSON.stringify(options.headers, null, 2));
    
    if (options.body) {
      console.log('📦 Body:', options.body);
    }

    const startTime = performance.now();
    
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, options);
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      console.log('✅ Response received');
      console.log('⏱️ Response time:', `${duration.toFixed(2)}ms`);
      console.log('📊 Status:', response.status, response.statusText);
      console.log('📥 Headers:', JSON.stringify([...response.headers.entries()], null, 2));
      
      let responseData;
      const contentType = response.headers.get('content-type');
      
      if (contentType?.includes('application/json')) {
        responseData = await response.json();
        console.log('📋 JSON Response:', JSON.stringify(responseData, null, 2));
      } else {
        responseData = await response.text();
        console.log('📄 Text Response:', responseData.substring(0, 500));
      }
      
      return { response, data: responseData, duration };
    } catch (error) {
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      console.error('❌ Request failed after', `${duration.toFixed(2)}ms`);
      console.error('💥 Error:', error.message);
      
      throw error;
    }
  }
}

// Usage in integration tests
it('should debug API request issues', async () => {
  const apiDebugger = new APIDebugger();
  
  const { response, data, duration } = await apiDebugger.debugRequest('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: 'debug@example.com',
      password: 'DebugPassword123!'
    })
  });
  
  expect(response.status).toBe(200);
  expect(data.token).toBeTruthy();
  expect(duration).toBeLessThan(1000);
});
```

## 🔄 Async Operation Debugging

### Promise and Async/Await Issues

```typescript
// tests/utils/async-debugger.ts
export class AsyncDebugger {
  static async debugAsyncOperation(operation: () => Promise<any>, name: string) {
    console.log(`🔄 Starting async operation: ${name}`);
    const startTime = performance.now();
    
    try {
      const result = await Promise.race([
        operation(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Operation timeout')), 30000)
        )
      ]);
      
      const endTime = performance.now();
      console.log(`✅ ${name} completed in ${(endTime - startTime).toFixed(2)}ms`);
      
      return result;
    } catch (error) {
      const endTime = performance.now();
      console.error(`❌ ${name} failed after ${(endTime - startTime).toFixed(2)}ms`);
      console.error('💥 Error:', error.message);
      
      throw error;
    }
  }
  
  static trackUnhandledPromises() {
    let unhandledCount = 0;
    
    process.on('unhandledRejection', (reason, promise) => {
      unhandledCount++;
      console.error('🚨 Unhandled Promise Rejection #' + unhandledCount);
      console.error('💥 Reason:', reason);
      console.error('🔍 Promise:', promise);
    });
    
    return () => {
      console.log(`📊 Total unhandled promises: ${unhandledCount}`);
      return unhandledCount;
    };
  }
}

// Usage in tests
describe('Async Operation Debug', () => {
  let getUnhandledCount: () => number;
  
  beforeAll(() => {
    getUnhandledCount = AsyncDebugger.trackUnhandledPromises();
  });
  
  afterAll(() => {
    const unhandledCount = getUnhandledCount();
    expect(unhandledCount).toBe(0);
  });
  
  it('should debug matchmaking calculation', async () => {
    const result = await AsyncDebugger.debugAsyncOperation(
      async () => {
        const user1 = await createTestUser();
        const user2 = await createTestUser();
        return calculateCompatibility(user1, user2);
      },
      'Compatibility Calculation'
    );
    
    expect(result.overallScore).toBeGreaterThan(0);
  });
});
```

## 📊 Test Environment Debugging

### Environment Variable Issues

```typescript
// tests/utils/environment-debugger.ts
export class EnvironmentDebugger {
  static diagnoseEnvironment() {
    console.log('🔍 Environment Diagnosis:');
    console.log('🌍 NODE_ENV:', process.env.NODE_ENV);
    console.log('🎯 Test Environment:', process.env.VITE_APP_ENV);
    
    // Database connection
    const dbUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;
    console.log('🗄️ Database URL:', dbUrl?.replace(/:[^:]*@/, ':***@'));
    
    // API URLs
    console.log('🌐 API URL:', process.env.VITE_API_URL);
    console.log('📱 App URL:', process.env.VITE_APP_URL);
    
    // Required environment variables
    const requiredVars = [
      'NODE_ENV',
      'TEST_DATABASE_URL',
      'VITE_SUPABASE_URL',
      'VITE_SUPABASE_ANON_KEY'
    ];
    
    const missingVars = requiredVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
      console.error('❌ Missing required environment variables:', missingVars);
      return { valid: false, missing: missingVars };
    }
    
    console.log('✅ All required environment variables present');
    return { valid: true, missing: [] };
  }
  
  static validateTestPorts() {
    const ports = [3000, 5432, 6379]; // App, PostgreSQL, Redis
    
    return Promise.all(
      ports.map(async port => {
        try {
          const net = require('net');
          const server = net.createServer();
          
          return new Promise((resolve) => {
            server.listen(port, () => {
              server.close();
              resolve({ port, available: true });
            });
            
            server.on('error', () => {
              resolve({ port, available: false });
            });
          });
        } catch (error) {
          return { port, available: false, error: error.message };
        }
      })
    );
  }
}
```

## 📋 Test Debugging Commands Reference

### Jest Debugging Commands

```bash
# Basic debugging
npm run test:debug                           # Debug mode
npm run test -- --verbose                   # Verbose output
npm run test -- --no-cache                  # Disable cache
npm run test -- --runInBand                 # Serial execution

# Advanced debugging
npm run test -- --detectOpenHandles         # Find resource leaks
npm run test -- --logHeapUsage             # Monitor memory
npm run test -- --maxWorkers=1             # Single worker
node --inspect-brk npm test                 # Node.js debugger

# Test isolation
npm run test -- --testNamePattern="specific test"
npm run test -- --testPathPattern="specific/path"
npm run test -- --testTimeout=300000       # 5 minute timeout
```

### Playwright Debugging Commands

```bash
# Debug mode
npx playwright test --debug                 # Interactive debugging
npx playwright test --headed               # Visible browser
npx playwright codegen localhost:3000      # Record interactions

# Tracing and analysis
npx playwright test --trace=on             # Enable tracing
npx playwright show-trace trace.zip        # View trace
npx playwright test --video=on             # Record video

# Browser-specific debugging
npx playwright test --project=chromium --debug
npx playwright test --browser=firefox --headed
```

---

## Navigation

**Previous**: [Running Tests](running-tests.md)  
**Next**: [CI/CD Integration](ci-cd-integration.md)

---

*Last Updated: September 1, 2025*  
*HeartConnect Testing Documentation v2.0*