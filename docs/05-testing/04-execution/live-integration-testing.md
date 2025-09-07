# Live Integration Testing Guide

This guide covers the comprehensive live integration testing suite for HeartConnect, designed to test against the actual Supabase environment instead of mocks to catch real-world issues.

## 🎯 Overview

The live integration testing suite addresses the critical gap between mock-based tests (which may pass) and real-world usage (which may fail). These tests make actual API calls to the live Supabase environment to validate:

- **Database Schema & Functions**: All tables, constraints, and stored procedures
- **RLS Policy Enforcement**: Row Level Security with real permission checks  
- **Authentication Flows**: Real user registration, login, and session management
- **API Error Scenarios**: Actual 500 errors, network failures, and edge cases
- **End-to-End Workflows**: Complete user journeys without mocks
- **Performance Validation**: Real query times and response benchmarks
- **Data Integrity**: Referential integrity and constraint enforcement

## 🏗️ Test Suite Architecture

### Test Categories

1. **Environment Validation** (Critical)
   - Infrastructure health checks
   - API endpoint availability
   - Performance benchmarking
   - Security configuration validation

2. **Database Schema & Functions** (Critical)
   - Table existence and structure validation
   - Stored procedure testing with real data
   - Constraint and index verification
   - Function performance benchmarking

3. **Authentication Flow** (Critical)
   - User registration with real API calls
   - Login and session management
   - Password reset workflows
   - JWT token validation
   - Rate limiting and security measures

4. **Core API Integration** (Critical)
   - Database operations with RLS policies
   - Schema validation against live database
   - Anonymous data access restrictions
   - Real error scenario handling

5. **End-to-End Flows**
   - Complete couple registration workflow
   - Assessment completion and compatibility calculation
   - Real-time messaging with actual WebSocket connections
   - Coach assignment and management workflows
   - Privacy settings and data export functionality

6. **Error Scenarios**
   - Network timeout handling
   - Database constraint violations
   - Invalid data type handling
   - SQL injection prevention
   - Rate limiting enforcement
   - Connection failure recovery

## 🚀 Getting Started

### Prerequisites

1. **Environment Variables**: Ensure your `.env` file contains:
   ```bash
   VITE_SUPABASE_URL=https://jfjxamnnmsleiozzuccj.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```

2. **Database Access**: Tests require access to the live Supabase environment

3. **Node.js Dependencies**: All dependencies should be installed (`npm install`)

### Quick Start

```bash
# Run all live integration tests
npm run test:live

# Run only critical tests (faster, essential validation)
npm run test:live:critical

# Preview which tests would run without executing
npm run test:live:dry-run

# Run with detailed output
npm run test:live:verbose
```

## 📋 Available Test Commands

### Basic Commands

```bash
# Full test suite (recommended for comprehensive validation)
npm run test:live

# Critical tests only (essential for CI/CD)
npm run test:live:critical

# Dry run (preview without execution)
npm run test:live:dry-run

# Verbose output (detailed logging)
npm run test:live:verbose

# Parallel execution (faster, less isolated)
npm run test:live:parallel
```

### Targeted Test Suites

```bash
# Authentication and user management tests
npm run test:live:auth

# Database schema and function tests  
npm run test:live:database

# End-to-end workflow tests
npm run test:live:e2e
```

### Advanced Usage

```bash
# Run specific test suites
npm run test:live -- --suites "auth,database"

# Skip cleanup on critical test failure
npm run test:live -- --skip-cleanup

# Disable diagnostic report generation
npm run test:live -- --no-report

# Combine options
npm run test:live -- --critical-only --verbose --parallel
```

## 🔧 Configuration

### Test Configuration File

The live integration tests are configured via `/tests/config/live-integration.config.ts`:

```typescript
export const LIVE_TEST_CONFIG = {
  supabase: {
    url: 'https://jfjxamnnmsleiozzuccj.supabase.co',
    anonKey: 'your_anon_key',
    serviceKey: 'your_service_key'
  },
  
  timeouts: {
    short: 5000,      // Simple operations
    medium: 15000,    // Database operations  
    long: 45000,      // Complex operations
    veryLong: 120000  // End-to-end flows
  },
  
  performance: {
    maxQueryTime: 5000,     // 5 seconds max per query
    maxTestDuration: 60000, // 1 minute max per test
    memoryLimitMB: 512      // Memory monitoring
  },
  
  data: {
    cleanupOnStart: true,   // Clean existing test data
    cleanupOnEnd: true,     // Clean up after completion
    retainOnFailure: false, // Don't retain data on failure
    batchSize: 50          // Cleanup batch size
  }
};
```

### Performance Benchmarks

Tests validate against these performance expectations:

```typescript
const PERFORMANCE_BENCHMARKS = {
  database: {
    simpleQuery: { max: 1000, target: 500 },    // milliseconds
    complexQuery: { max: 3000, target: 1500 },
    functionCall: { max: 2000, target: 1000 }
  },
  api: {
    authentication: { max: 2000, target: 1000 },
    dataInsertion: { max: 4000, target: 2000 }
  }
};
```

## 📊 Test Results and Reporting

### Console Output

Tests provide real-time feedback:

```
🚀 HeartConnect Live Integration Test Runner
═══════════════════════════════════════════════════════════
✅ Configuration validated
🌐 Testing connectivity...
✅ Supabase connectivity confirmed

📋 Running 6 test suite(s):
   1. Environment Validation - Validates production environment
   2. Database Schema & Functions - Tests database operations
   3. Authentication Flow - Tests user management
   4. Core API Integration - Tests API functionality
   5. End-to-End Flows - Tests complete workflows
   6. Error Scenarios - Tests error handling

📦 (1/6) Running: Environment Validation
   ✅ Environment Validation PASSED in 45.23s

📊 LIVE INTEGRATION TEST SUMMARY
═════════════════════════════════════════════════════════
🕐 Total Duration: 12.45 minutes
✅ Passed: 6
❌ Failed: 0
📈 Success Rate: 100.0%
```

### Detailed Reports

Tests generate comprehensive diagnostic reports in `./test-results/live-integration/`:

1. **Main Report** (`live-integration-report-TIMESTAMP.json`):
   - Complete test results with performance metrics
   - Failure analysis with suggested fixes
   - Database operation statistics
   - Memory usage patterns

2. **Summary Report** (`live-integration-summary-TIMESTAMP.txt`):
   - Human-readable test summary
   - Performance highlights
   - Key recommendations

3. **Failures Report** (`live-integration-failures-TIMESTAMP.json`):
   - Detailed failure analysis
   - Root cause suggestions
   - Recovery recommendations

### Diagnostic Features

- **Performance Monitoring**: Query times, memory usage, response latencies
- **Error Analysis**: Categorizes failures with fix suggestions
- **Data Tracking**: Monitors test data creation and cleanup
- **Bottleneck Detection**: Identifies slow operations and optimization opportunities

## 🧹 Test Data Management

### Automatic Cleanup

The test suite includes comprehensive cleanup mechanisms:

1. **Pre-Test Cleanup**: Removes existing test data before starting
2. **Post-Test Cleanup**: Removes all test data after completion
3. **Failure Recovery**: Can retain test data for debugging if needed
4. **Orphaned Record Detection**: Finds and reports data integrity issues

### Test Data Patterns

Test data follows specific patterns for easy identification:

- **Emails**: `*@heartconnect.test` (e.g., `e2e-test-1234567890@heartconnect.test`)
- **Pair Codes**: `TEST_*` or `E2E_*` (e.g., `E2E_1234567890_abc123`)
- **Messages**: Start with "Test message" or "E2E message"

### Manual Cleanup

If needed, you can manually clean test data:

```bash
# The diagnostic system provides cleanup utilities
npm run test:live -- --dry-run  # Shows what would be cleaned
```

## 🔍 Troubleshooting

### Common Issues

1. **Connection Timeouts**
   ```
   Error: timeout of 45000ms exceeded
   ```
   - **Cause**: Slow network or API response
   - **Solution**: Check internet connection, try again, or increase timeout in config

2. **Authentication Failures**
   ```
   Error: Invalid API key
   ```
   - **Cause**: Incorrect or expired API keys
   - **Solution**: Verify `.env` file has correct `VITE_SUPABASE_ANON_KEY`

3. **Database Permission Errors**
   ```
   Error: permission denied for table user_profiles
   ```
   - **Cause**: RLS policies blocking test operations
   - **Solution**: This is often expected behavior - tests validate proper security

4. **Test Data Conflicts**
   ```
   Error: duplicate key value violates unique constraint
   ```
   - **Cause**: Previous test data not cleaned up
   - **Solution**: Run cleanup or use unique test data generation

5. **Memory Issues**
   ```
   Warning: Memory usage (512MB) exceeds limit
   ```
   - **Cause**: Large test operations or memory leaks
   - **Solution**: Monitor memory usage, reduce batch sizes, check for leaks

### Debug Mode

For detailed debugging:

```bash
# Run with maximum verbosity
npm run test:live:verbose

# Run single test suite for focused debugging
npm run test:live -- --suites "auth" --verbose

# Skip cleanup to examine test data
npm run test:live -- --skip-cleanup
```

### Log Analysis

Check the detailed logs in test reports for:
- Exact error messages and stack traces
- Performance metrics for each operation
- Database query execution times
- Memory usage patterns
- Cleanup operation results

## 🛡️ Security Considerations

### Data Protection

- **No Production Data**: Tests use isolated test data with `.test` domain
- **Automatic Cleanup**: All test data is automatically removed
- **Temporary Users**: Test users are created and deleted within test lifecycle
- **Anonymous Testing**: Compatibility tests use anonymized data

### API Key Management

- **Environment Variables**: API keys stored in `.env` files (not committed)
- **Limited Scope**: Uses anonymous key with restricted permissions
- **Service Key**: Only used for admin operations like cleanup

### Rate Limiting

- **Respectful Testing**: Tests include delays to avoid overwhelming the API
- **Batch Operations**: Cleanup operations are batched to prevent rate limits
- **Retry Logic**: Built-in retry for transient failures

## 📈 Performance Monitoring

### Real-Time Metrics

Tests track and report:
- Database query execution times
- API response latencies  
- Memory usage patterns
- Network request durations
- Test execution times

### Benchmarks and Alerts

Tests alert on:
- Queries slower than 5 seconds
- Tests longer than 60 seconds
- Memory usage over 512MB
- Error rates above 10%
- Performance degradation trends

### Optimization Recommendations

Based on test results, the system provides:
- Query optimization suggestions
- Index recommendations
- Memory usage optimization
- Network performance improvements
- Test suite optimization opportunities

## 🤖 CI/CD Integration

### GitHub Actions

Add to your workflow:

```yaml
- name: Run Live Integration Tests
  run: npm run test:live:critical
  env:
    VITE_SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
    VITE_SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}

- name: Upload Test Reports
  uses: actions/upload-artifact@v3
  if: always()
  with:
    name: live-integration-reports
    path: test-results/live-integration/
```

### Environment Variables

Set these secrets in your CI/CD:
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_ANON_KEY`: Your Supabase anonymous key
- `SUPABASE_SERVICE_KEY`: Your Supabase service role key (for admin operations)

### Exit Codes

- `0`: All tests passed
- `1`: One or more tests failed

## 💡 Best Practices

### Running Tests

1. **Start with Critical**: Run `npm run test:live:critical` first
2. **Use Dry Run**: Preview tests with `--dry-run` before full execution
3. **Monitor Resources**: Watch memory and network usage during tests
4. **Regular Execution**: Run tests regularly to catch regressions early

### Debugging Failures

1. **Check Reports**: Always examine the detailed diagnostic reports
2. **Isolate Issues**: Run specific test suites to narrow down problems
3. **Verify Environment**: Ensure API keys and connectivity are correct
4. **Check Logs**: Look at both test logs and Supabase logs

### Maintenance

1. **Update Benchmarks**: Adjust performance expectations as system evolves
2. **Monitor Trends**: Track test duration and failure patterns over time
3. **Clean Up Orphans**: Regularly check for and clean orphaned test data
4. **Review Reports**: Use diagnostic reports to optimize tests and application

## 🆘 Support and Troubleshooting

### Getting Help

1. **Check Documentation**: Review this guide and inline code comments
2. **Examine Reports**: Diagnostic reports contain detailed failure analysis
3. **Verify Environment**: Ensure all prerequisites are met
4. **Test Isolation**: Run individual test suites to isolate issues

### Common Solutions

- **Network Issues**: Check connectivity, try different network
- **Permission Errors**: Often expected - tests validate proper security
- **Performance Issues**: May indicate system load or optimization needs
- **Data Conflicts**: Usually resolved by cleanup mechanisms

### Reporting Issues

When reporting issues, include:
1. Full command run and arguments used
2. Complete error output
3. Diagnostic report files (if generated)
4. Environment details (OS, Node.js version, etc.)
5. Network/connectivity information

---

*This live integration testing suite ensures HeartConnect works correctly in real-world conditions, catching issues that mock-based tests miss and providing confidence in production deployments.*