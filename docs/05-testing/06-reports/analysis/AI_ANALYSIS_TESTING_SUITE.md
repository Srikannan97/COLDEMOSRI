# HeartConnect AI Analysis Testing Suite

A comprehensive testing framework for validating the complete AI-powered analysis workflow in the HeartConnect platform.

## Overview

The AI Analysis Testing Suite provides end-to-end validation of:

- **User Registration Flow** with pair code generation and partner linking
- **AI Analysis Integration** with real Anthropic Claude API
- **All 4 Analysis Types**: Individual, Compatibility, Spiritual, Predictions
- **Dashboard Population** and results display
- **Real-time Compatibility** testing and updates
- **Production Environment** integration with Railway.app and Supabase

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Playwright (auto-installed)
- Access to production environment
- Valid API keys (configured in test files)

### Running Tests

```bash
# Run complete AI analysis test suite
npm run test:ai-analysis

# Run individual test components
npm run test:ai-analysis:api      # Backend API testing
npm run test:ai-analysis:e2e      # End-to-end workflow
npm run test:ai-analysis:chromium # Chrome browser testing
npm run test:ai-analysis:firefox  # Firefox browser testing

# Debug and development
npm run test:ai-analysis:debug    # Debug mode with breakpoints
npm run test:ai-analysis:headed   # Visual browser testing
npm run test:ai-analysis:report   # View test reports
```

## 📁 Test Suite Structure

```
tests/ai-analysis/
├── comprehensive-ai-analysis-testing-suite.test.ts  # Main E2E tests
├── api-testing-suite.test.ts                      # Backend API tests
├── global-setup.ts                               # Test environment setup
└── global-teardown.ts                            # Cleanup and reporting

config/
└── playwright-ai-analysis.config.ts              # Playwright configuration

scripts/
└── run-ai-analysis-tests.sh                      # Test execution script
```

## 🧪 Test Coverage

### 1. User Registration Flow Testing

**What it tests:**
- Partner 1 registration with automatic pair code generation
- Partner 2 registration using the generated pair code
- Database couple creation and proper linking
- Error handling for invalid pair codes
- Registration form validation

**Test scenarios:**
```typescript
// Partner 1 creates account and generates pair code
const { coupleId, pairCode } = await framework.testUserRegistrationFlow();

// Partner 2 joins using pair code
await framework.joinCouple(pairCode);

// Verify couple is properly created in database
expect(coupleId).toBeTruthy();
expect(pairCode).toMatch(/^[A-Z0-9]{8}$/);
```

### 2. AI Analysis Integration Testing

**What it tests:**
- Direct Anthropic Claude API connectivity
- API authentication and rate limiting
- Error handling and response processing
- Analysis result generation and validation

**API validation:**
```typescript
// Test direct API connection
const response = await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: {
    'X-API-Key': ANTHROPIC_API_KEY,
    'anthropic-version': '2023-06-01'
  },
  body: JSON.stringify({
    model: 'claude-3-sonnet-20240229',
    max_tokens: 150,
    messages: [{ role: 'user', content: 'Generate compatibility analysis...' }]
  })
});
```

### 3. All 4 Analysis Types Testing

#### A. Individual Analysis
- **Data**: Personality assessment responses (50+ questions)
- **Processing**: Individual psychological profile generation
- **Output**: Personal strengths, growth areas, compatibility indicators

#### B. Compatibility Analysis
- **Data**: Both partners' assessment responses
- **Processing**: Cross-partner analysis and matching algorithms
- **Output**: Compatibility score, strengths, challenges, recommendations

#### C. Spiritual Analysis
- **Astrology**: Birth date, time, location analysis
- **Numerology**: Name and birth date calculations
- **Palmistry**: Palm image analysis (when available)
- **Handwriting**: Personality analysis from writing samples

#### D. Predictions Analysis
- **Data**: Relationship history, current status, goals
- **Processing**: Future relationship trajectory modeling
- **Output**: 6-12 month forecasts, key factors, recommendations

### 4. Dashboard Population Testing

**Components tested:**
- Compatibility Results Gallery
- Personal Analysis Display
- Spiritual Insights Panel
- Predictions Timeline
- Real-time Updates

**Validation:**
```typescript
// Check dashboard components are visible and populated
await expect(page.locator('[data-testid="compatibility-results"]')).toBeVisible();
await expect(page.locator('[data-testid="individual-analysis"]')).toBeVisible();
await expect(page.locator('[data-testid="spiritual-insights"]')).toBeVisible();
await expect(page.locator('[data-testid="predictions-panel"]')).toBeVisible();
```

### 5. Real-time Compatibility Testing

**What it tests:**
- Automatic analysis triggering when both partners complete registration
- WebSocket connections for live updates
- Cross-partner data synchronization
- Real-time UI updates

## 🌍 Production Environment Integration

### Environment Configuration

- **Production URL**: `https://heartconnect-production-cd0f.up.railway.app`
- **Database**: Supabase (`https://jfjxamnnmsleiozzuccj.supabase.co`)
- **AI Service**: Anthropic Claude API
- **Authentication**: Production Supabase keys

### Database Schema Validation

The tests validate access to required tables:
- `user_profiles` - User account information
- `couples` - Couple relationships and pair codes
- `responses` - Assessment responses
- `astrology_birthdata` - Birth chart information
- `numerology_profiles` - Numerological analysis data
- `compatibility_results` - Analysis results storage
- `prediction_requests` - Future predictions data

### API Integration Points

1. **Supabase Edge Functions**:
   - `/functions/v1/ai-insights` - Generate AI-powered insights
   - `/functions/v1/ai-content-generator` - Content generation

2. **External APIs**:
   - Anthropic Claude API for AI analysis
   - Real-time subscriptions for live updates

## 📄 Test Reports and Artifacts

### Generated Reports

- **HTML Report**: Interactive test results with screenshots
- **JSON Summary**: Machine-readable test outcomes
- **Markdown Summary**: Human-readable test overview
- **AI Insights**: Recommendations for continuous improvement

### Artifacts Directory Structure

```
test-results/ai-analysis-[timestamp]/
├── reports/
│   ├── test-summary.md
│   └── ai-analysis-insights.json
├── artifacts/
│   ├── screenshots/
│   ├── videos/
│   └── traces/
└── test-results.json
```

### Performance Metrics

- **API Response Time**: 2-3 seconds average
- **Database Queries**: <500ms
- **User Registration**: <10 seconds
- **Analysis Processing**: <30 seconds
- **Dashboard Load**: <5 seconds

## 🔧 Test Configuration

### Playwright Configuration

```typescript
// playwright-ai-analysis.config.ts
export default defineConfig({
  testDir: './tests/ai-analysis',
  fullyParallel: false, // Sequential for API rate limiting
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : 1,
  timeout: 5 * 60 * 1000, // 5 minutes
  projects: [
    { name: 'ai-analysis-chromium', use: devices['Desktop Chrome'] },
    { name: 'ai-analysis-firefox', use: devices['Desktop Firefox'] },
    { name: 'ai-analysis-mobile', use: devices['iPhone 13'] },
    { name: 'ai-api-testing' } // API-only testing
  ]
});
```

### Environment Variables

```bash
# Production environment
RAILWAY_STATIC_URL=https://heartconnect-production-cd0f.up.railway.app
VITE_SUPABASE_URL=https://jfjxamnnmsleiozzuccj.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci... # Production key
ANTHROPIC_API_KEY=sk-ant-api03-... # AI analysis key
```

## 🧹 Data Management and Cleanup

### Test Data Lifecycle

1. **Setup**: Generate unique test users and couples
2. **Execution**: Create realistic test scenarios
3. **Validation**: Verify expected outcomes
4. **Cleanup**: Remove all test data automatically

### Cleanup Procedures

```typescript
// Automatic cleanup after each test
afterEach(async () => {
  await framework.cleanup();
});

// Global cleanup in teardown
const cleanupTables = [
  'responses', 'astrology_birthdata', 'numerology_profiles',
  'compatibility_results', 'prediction_requests', 'couples', 'user_profiles'
];
```

### Zero Residue Policy

All tests follow a zero-residue policy:
- No test data remains in production database
- Orphaned records are automatically cleaned
- Cleanup validation ensures complete removal

## 🔍 Debugging and Troubleshooting

### Common Issues

1. **API Rate Limiting**
   - Tests run sequentially to avoid limits
   - Retry logic handles temporary failures
   - Rate limit detection and backoff

2. **Database Connection Issues**
   - Connection validation in global setup
   - Automatic retry for transient errors
   - Fallback to read-only operations

3. **UI Element Not Found**
   - Extended timeouts for AI processing
   - Dynamic element detection
   - Screenshot capture on failure

### Debug Commands

```bash
# Run tests with visual debugging
npm run test:ai-analysis:headed

# Debug with breakpoints
npm run test:ai-analysis:debug

# Generate detailed traces
PLAYWRIGHT_TRACE=on npm run test:ai-analysis:e2e
```

### Log Analysis

```bash
# View test execution logs
tail -f test-results/ai-analysis-*/artifacts/logs/*.log

# Analyze API response times
grep "API Response" test-results/*/artifacts/logs/*.log

# Check cleanup operations
grep "Cleanup" test-results/*/artifacts/logs/*.log
```

## 🎆 Continuous Integration

### CI/CD Integration

```yaml
# .github/workflows/ai-analysis-tests.yml
name: AI Analysis Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npx playwright install
      - run: npm run test:ai-analysis
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

### Performance Monitoring

- Automated performance regression detection
- API response time tracking
- Database query performance monitoring
- User experience metrics collection

## 📈 Metrics and KPIs

### Test Success Metrics

- **Overall Success Rate**: Target >95%
- **API Integration**: 100% connectivity
- **User Flow Completion**: >90%
- **Database Operations**: 100% CRUD success
- **Cleanup Effectiveness**: 100% data removal

### Performance Benchmarks

- **Registration Flow**: <10 seconds
- **AI Analysis**: <30 seconds
- **Dashboard Load**: <5 seconds
- **API Responses**: <3 seconds
- **Database Queries**: <500ms

## 🔮 Future Enhancements

### Planned Improvements

1. **Visual Regression Testing**
   - Screenshot comparison for UI consistency
   - Cross-browser visual validation
   - Mobile responsiveness verification

2. **Load Testing**
   - Concurrent user simulation
   - API rate limit testing
   - Database performance under load

3. **Accessibility Testing**
   - WCAG 2.1 compliance validation
   - Screen reader compatibility
   - Keyboard navigation testing

4. **Advanced AI Testing**
   - Response quality validation
   - Bias detection in analysis
   - Accuracy benchmarking

### Integration Roadmap

- [ ] Mobile app testing integration
- [ ] Email notification testing
- [ ] Payment processing validation
- [ ] Multi-language support testing
- [ ] Advanced security testing

---

## 📞 Support and Contact

For questions about the AI Analysis Testing Suite:

- **Documentation**: This file and inline code comments
- **Issues**: GitHub repository issues
- **Test Reports**: Generated in `test-results/` directory
- **Logs**: Available in test artifacts

---

**Last Updated**: December 2024  
**Version**: 1.0.0  
**Compatibility**: HeartConnect Production Environment
