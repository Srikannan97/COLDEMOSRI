# HeartConnect Comprehensive Testing Guide

## Overview

HeartConnect implements a comprehensive testing strategy that ensures reliability, security, and performance across all user journeys. This guide covers both automated and manual testing procedures for the unified individual-first platform architecture.

## 🎯 Testing Philosophy

### Core Testing Principles

1. **Journey-Centric Testing**: Test complete user flows from entry to goal completion
2. **Privacy-First Validation**: Ensure all privacy controls and data protection work correctly
3. **Cross-Modal Integration**: Validate integration between psychological and spiritual analysis
4. **Real-World Scenarios**: Test with realistic user data and behavior patterns
5. **Performance-Aware**: Monitor response times and resource usage during testing

### Testing Pyramid Structure

```
                    /\
                   /  \
                  /E2E \     End-to-End Tests (10%)
                 /Tests\     • Complete user journeys
                /      \     • Cross-browser validation
               /--------\    • Mobile responsiveness
              /Integration\  Integration Tests (20%)
             /    Tests   \  • API endpoint testing
            /              \ • Database operations
           /----------------\ • Component integration
          /    Unit Tests    \ Unit Tests (70%)
         /                    \ • Component behavior
        /______________________\ • Utility functions
                                • Business logic
```

## 🧪 Automated Testing Framework

### Test Categories & Coverage

#### 1. Unit Tests (70% of test suite)

**Component Testing:**
```typescript
// Example: Individual Dashboard Component Test
describe('IndividualUserDashboard', () => {
  const mockUser = {
    id: 'user-123',
    email: 'test@example.com'
  };
  
  const mockProfile = {
    id: 'profile-123',
    user_id: 'user-123',
    display_name: 'Test User',
    profile_completeness_score: 65.5,
    matchmaking_status: 'available'
  };

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
    
    // Mock authentication context
    mockUseAuth.mockReturnValue({
      user: mockUser,
      isAuthenticated: true,
      signOut: jest.fn()
    });
  });

  it('displays profile completion percentage correctly', () => {
    render(
      <AuthContext.Provider value={{ user: mockUser }}>
        <IndividualUserDashboard />
      </AuthContext.Provider>
    );
    
    expect(screen.getByText('65.5%')).toBeInTheDocument();
    expect(screen.getByText('Profile Completeness')).toBeInTheDocument();
  });

  it('shows correct matchmaking status with appropriate styling', () => {
    render(
      <AuthContext.Provider value={{ user: mockUser }}>
        <IndividualUserDashboard />
      </AuthContext.Provider>
    );
    
    const statusElement = screen.getByText('available');
    expect(statusElement).toHaveClass('text-green-600', 'bg-green-50');
  });

  it('unlocks matchmaking features when profile completion >= 80%', () => {
    const completeProfile = { 
      ...mockProfile, 
      profile_completeness_score: 85.0 
    };
    
    mockDatabase.getIndividualUserProfile.mockResolvedValue(completeProfile);
    
    render(
      <AuthContext.Provider value={{ user: mockUser }}>
        <IndividualUserDashboard />
      </AuthContext.Provider>
    );
    
    expect(screen.getByText('Browse compatible singles')).toBeInTheDocument();
    expect(screen.getByText('Ready')).toBeInTheDocument();
  });
});
```

**Business Logic Testing:**
```typescript
// Example: Privacy Settings Validation
describe('PrivacySettingsManager', () => {
  it('enforces privacy controls for matchmaking data sharing', async () => {
    const privacySettings = {
      discoverable_in_search: false,
      psychological_data_sharing: 'none',
      spiritual_data_sharing: 'basic',
      allow_analysis_sharing: false
    };
    
    const requestedData = [
      'psychological_assessment',
      'palmistry_insights', 
      'detailed_analysis'
    ];
    
    const filteredData = await PrivacyManager.enforcePrivacySettings(
      'user-123',
      requestedData,
      'matchmaking',
      privacySettings
    );
    
    // Should exclude psychological and detailed analysis
    expect(filteredData).not.toContain('psychological_assessment');
    expect(filteredData).not.toContain('detailed_analysis');
    
    // Should include basic spiritual insights
    expect(filteredData).toContain('palmistry_insights');
  });
});
```

#### 2. Integration Tests (20% of test suite)

**API Integration Testing:**
```typescript
describe('Individual Profile API Integration', () => {
  beforeEach(async () => {
    // Set up test database state
    await testDatabaseManager.setupTestUser();
    await testDatabaseManager.initializeIndividualProfile();
  });
  
  afterEach(async () => {
    // Clean up test data
    await testDatabaseManager.cleanupTestData();
  });

  it('creates complete individual profile with all related data', async () => {
    const profileData = {
      display_name: 'Integration Test User',
      location_city: 'San Francisco',
      location_state: 'California',
      interests: ['psychology', 'spirituality', 'personal_growth']
    };
    
    const response = await apiClient.post(
      `/individual/profile/${testUser.id}`,
      profileData,
      { headers: { Authorization: `Bearer ${testToken}` } }
    );
    
    expect(response.status).toBe(201);
    expect(response.data.profile).toMatchObject(profileData);
    
    // Verify related data was created
    const preferences = await database.getUserMatchmakingPreferences(testUser.id);
    const privacySettings = await database.getUserPrivacySettings(testUser.id);
    
    expect(preferences).toBeDefined();
    expect(privacySettings).toBeDefined();
    expect(privacySettings.discoverable_in_search).toBe(false); // Default
  });

  it('handles privacy settings updates with data cascade', async () => {
    const newPrivacySettings = {
      discoverable_in_search: true,
      psychological_data_sharing: 'summary_only',
      spiritual_data_sharing: 'comprehensive'
    };
    
    const response = await apiClient.put(
      `/privacy/settings/${testUser.id}`,
      newPrivacySettings,
      { headers: { Authorization: `Bearer ${testToken}` } }
    );
    
    expect(response.status).toBe(200);
    
    // Verify settings were applied
    const updatedSettings = await database.getUserPrivacySettings(testUser.id);
    expect(updatedSettings.discoverable_in_search).toBe(true);
    
    // Verify matchmaking visibility was updated
    const compatibility = await apiClient.get(
      `/matchmaking/compatibility/search?user_id=${testUser.id}`
    );
    
    // Should now appear in searches due to discoverable_in_search: true
    expect(compatibility.data.user_discoverable).toBe(true);
  });
});
```

**Database Operations Testing:**
```typescript
describe('Assessment Workflow Integration', () => {
  it('processes complete 76-question assessment with domain scoring', async () => {
    const assessmentId = 'assessment-76q-v1';
    const submissionId = uuid();
    
    // Submit responses across all 22 domains
    const responses = generateTestResponses(76); // Utility function
    
    const submission = await database.submitAssessmentResponses({
      submission_id: submissionId,
      user_id: testUser.id,
      assessment_id: assessmentId,
      responses: responses
    });
    
    expect(submission.success).toBe(true);
    expect(submission.completion_percentage).toBe(100);
    
    // Verify domain scoring was calculated
    const analysis = await database.getRelationshipAnalysis(testUser.id);
    
    expect(analysis.domain_scores).toHaveLength(22);
    expect(analysis.overall_compatibility_score).toBeGreaterThan(0);
    expect(analysis.relationship_readiness_score).toBeGreaterThan(0);
    
    // Verify profile completeness was updated
    const profile = await database.getIndividualUserProfile(testUser.id);
    expect(profile.psychological_assessment_completed).toBe(true);
    expect(profile.profile_completeness_score).toBeGreaterThan(30);
  });
});
```

#### 3. End-to-End Tests (10% of test suite)

**Complete User Journey Testing:**
```typescript
// Playwright E2E Test
test.describe('Individual Self-Discovery Journey', () => {
  test('completes full individual journey from landing to matchmaking', async ({ page }) => {
    // Step 1: Land on individual landing page
    await page.goto('/landing/individual');
    
    await expect(page.locator('h1')).toContainText('For Individuals');
    await expect(page.locator('text=Discover yourself through personality analysis')).toBeVisible();
    
    // Step 2: Register new account
    await page.click('[data-testid="explore-self-discovery"]');
    await page.fill('[data-testid="email-input"]', 'e2e-test@example.com');
    await page.fill('[data-testid="password-input"]', 'SecurePass123!');
    await page.fill('[data-testid="first-name-input"]', 'E2E');
    await page.fill('[data-testid="last-name-input"]', 'Tester');
    await page.click('[data-testid="register-button"]');
    
    // Step 3: Navigate through consent management
    await expect(page.locator('[data-testid="consent-management"]')).toBeVisible();
    
    // Set privacy preferences
    await page.check('[data-testid="discoverable-in-search"]');
    await page.selectOption('[data-testid="psychological-data-sharing"]', 'summary_only');
    await page.selectOption('[data-testid="spiritual-data-sharing"]', 'basic');
    await page.click('[data-testid="save-privacy-settings"]');
    
    // Step 4: Complete psychological assessment
    await expect(page.locator('[data-testid="assessment-module"]')).toBeVisible();
    
    // Answer assessment questions (simulate realistic user behavior)
    await completeAssessmentQuestions(page, 76);
    
    await expect(page.locator('text=Assessment Complete')).toBeVisible();
    
    // Step 5: Complete spiritual analysis
    await page.click('[data-testid="spiritual-data-collection"]');
    
    // Palmistry
    await page.setInputFiles('[data-testid="left-palm-upload"]', 'test-files/left-palm.jpg');
    await page.setInputFiles('[data-testid="right-palm-upload"]', 'test-files/right-palm.jpg');
    await page.selectOption('[data-testid="dominant-hand"]', 'right');
    await page.fill('[data-testid="palmistry-interests"]', 'I want to understand my relationship patterns');
    await page.click('[data-testid="submit-palmistry"]');
    
    // Astrology
    await page.fill('[data-testid="birth-date"]', '1990-05-15');
    await page.fill('[data-testid="birth-time"]', '14:30');
    await page.fill('[data-testid="birth-place"]', 'San Francisco, CA');
    await page.click('[data-testid="submit-astrology"]');
    
    // Numerology  
    await page.fill('[data-testid="full-birth-name"]', 'E2E Test Tester');
    await page.click('[data-testid="submit-numerology"]');
    
    // Step 6: Access individual dashboard
    await expect(page.locator('[data-testid="individual-dashboard"]')).toBeVisible();
    
    // Verify profile completion
    const completionScore = await page.textContent('[data-testid="completion-percentage"]');
    expect(parseFloat(completionScore)).toBeGreaterThan(75);
    
    // Step 7: Access matchmaking features
    await page.click('[data-testid="compatibility-gallery-tab"]');
    
    // Should see matchmaking interface (profile completion >= 80%)
    await expect(page.locator('[data-testid="compatibility-results"]')).toBeVisible();
    await expect(page.locator('[data-testid="potential-matches"]')).toBeVisible();
    
    // Step 8: Generate pair code
    await page.click('[data-testid="pair-code-management-tab"]');
    await page.click('[data-testid="generate-pair-code"]');
    
    await page.fill('[data-testid="pair-code-description"]', 'Looking for meaningful connection');
    await page.click('[data-testid="create-pair-code"]');
    
    // Verify pair code was generated
    await expect(page.locator('[data-testid="pair-code-display"]')).toBeVisible();
    await expect(page.locator('[data-testid="qr-code"]')).toBeVisible();
  });

  test('enforces privacy controls in matchmaking', async ({ page }) => {
    // Set up test user with restrictive privacy settings
    await setupTestUserWithPrivacySettings({
      discoverable_in_search: false,
      psychological_data_sharing: 'none',
      spiritual_data_sharing: 'none'
    });
    
    await page.goto('/individual/dashboard');
    await page.click('[data-testid="compatibility-gallery-tab"]');
    
    // Should see limited matches due to privacy restrictions
    const matchCount = await page.locator('[data-testid="match-count"]').textContent();
    expect(parseInt(matchCount)).toBeLessThan(5);
    
    // Should not see detailed compatibility scores
    await expect(page.locator('[data-testid="detailed-compatibility"]')).not.toBeVisible();
    
    // Update privacy settings to be more open
    await page.click('[data-testid="profile-settings"]');
    await page.check('[data-testid="discoverable-in-search"]');
    await page.selectOption('[data-testid="spiritual-data-sharing"]', 'comprehensive');
    await page.click('[data-testid="save-privacy-settings"]');
    
    // Return to matchmaking - should see more matches
    await page.click('[data-testid="compatibility-gallery-tab"]');
    
    const updatedMatchCount = await page.locator('[data-testid="match-count"]').textContent();
    expect(parseInt(updatedMatchCount)).toBeGreaterThan(parseInt(matchCount));
  });
});
```

### Cross-Browser & Device Testing

```typescript
// Playwright configuration for multiple browsers/devices
const config = {
  projects: [
    // Desktop browsers
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] }
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] }
    },
    
    // Mobile devices
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] }
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 12'] }
    },
    
    // Tablets
    {
      name: 'tablet',
      use: { ...devices['iPad Pro'] }
    }
  ]
};
```

## 📋 Manual Testing Procedures

### Critical User Journey Checklists

#### Individual Journey Manual Test Checklist

**Pre-conditions:**
- [ ] Clear browser data
- [ ] Use incognito/private browsing mode
- [ ] Test on target devices (desktop, tablet, mobile)

**Test Steps:**

**1. Landing Page & Registration (5-10 minutes)**
- [ ] Navigate to `/landing/individual`
- [ ] Verify individual-focused messaging is displayed
- [ ] Click "Explore Self-Discovery" button
- [ ] Complete registration form with valid data
- [ ] Verify email validation works correctly
- [ ] Verify password complexity requirements
- [ ] Confirm account creation success message

**2. Consent Management (3-5 minutes)**
- [ ] Verify all 8 privacy controls are displayed
- [ ] Test each privacy setting toggle
- [ ] Verify explanatory text is clear and helpful
- [ ] Set mixed privacy preferences
- [ ] Save settings and verify confirmation

**3. Psychological Assessment (15-20 minutes)**
- [ ] Verify assessment loads with 76 questions
- [ ] Complete assessment across all 22 domains
- [ ] Test auto-save functionality (close/reopen browser)
- [ ] Verify progress tracking updates correctly
- [ ] Test different question types (Likert, multiple choice, open-ended)
- [ ] Submit complete assessment
- [ ] Verify completion confirmation

**4. Spiritual Analysis Collection (10-15 minutes)**
- [ ] Access spiritual data collection interface
- [ ] Upload palmistry photos (test file validation)
- [ ] Complete palmistry questionnaire
- [ ] Submit astrology birth data with accurate location
- [ ] Complete numerology name information
- [ ] Upload handwriting samples (various formats)
- [ ] Verify all submissions are confirmed

**5. Individual Dashboard Access (5-10 minutes)**
- [ ] Navigate to individual dashboard
- [ ] Verify profile completion percentage is accurate
- [ ] Check all dashboard tabs are accessible
- [ ] Test navigation between dashboard sections
- [ ] Verify analysis status tracking
- [ ] Check Acharya AI chat widget functionality

**6. Matchmaking Features (10-15 minutes)**
- [ ] Access compatibility gallery (verify profile completion requirement)
- [ ] Browse anonymous compatibility results
- [ ] Test filtering and search functionality
- [ ] Generate pair code with custom settings
- [ ] Verify QR code generation and sharing URL
- [ ] Test pair code privacy controls

**Results Documentation:**
- [ ] Record any bugs or issues found
- [ ] Note performance problems or slow loading
- [ ] Document user experience friction points
- [ ] Verify all features work across test devices

#### Privacy & Security Manual Testing

**Privacy Controls Validation:**
```
Test Matrix: Privacy Settings Impact

Setting: discoverable_in_search = false
Expected: Profile not shown in matchmaking searches
Test: Create second user, search for first user
Result: [ Pass / Fail / Notes ]

Setting: psychological_data_sharing = 'none'  
Expected: No psychological data in compatibility results
Test: View compatibility with another user
Result: [ Pass / Fail / Notes ]

Setting: spiritual_data_sharing = 'basic'
Expected: Only basic spiritual insights shared
Test: Generate pair code, check shared data
Result: [ Pass / Fail / Notes ]
```

**Data Security Testing:**
- [ ] Test SQL injection attempts in form inputs
- [ ] Verify XSS protection in text fields
- [ ] Test file upload security (attempt malicious files)
- [ ] Verify session timeout and re-authentication
- [ ] Test unauthorized access to other user's data
- [ ] Verify HTTPS enforcement on all pages

### Performance Testing Procedures

**Page Load Performance:**
```
Target Metrics:
- Initial page load: < 3 seconds
- Subsequent navigation: < 1 second  
- Assessment loading: < 2 seconds
- Dashboard loading: < 2.5 seconds
- Image uploads: Progress tracking visible

Manual Testing Process:
1. Clear browser cache
2. Navigate to each major page
3. Record load times using browser dev tools
4. Test on different connection speeds (3G, WiFi)
5. Verify performance on mobile devices
```

**Memory Usage Monitoring:**
- [ ] Monitor memory consumption during long assessment sessions
- [ ] Test for memory leaks during dashboard navigation
- [ ] Verify cleanup after spiritual analysis uploads
- [ ] Check performance with large compatibility result sets

### Accessibility Testing Procedures

**WCAG 2.1 Compliance Testing:**

**Keyboard Navigation:**
- [ ] Tab through all interactive elements
- [ ] Verify focus indicators are visible
- [ ] Test keyboard shortcuts work correctly
- [ ] Ensure no keyboard traps

**Screen Reader Testing:**
- [ ] Test with VoiceOver (macOS) or NVDA (Windows)
- [ ] Verify all images have appropriate alt text
- [ ] Check form labels are properly associated
- [ ] Verify heading structure is logical

**Color & Contrast:**
- [ ] Test with color blindness simulators
- [ ] Verify sufficient color contrast ratios
- [ ] Ensure information isn't conveyed by color alone

**Mobile Accessibility:**
- [ ] Test touch targets are minimum 44px
- [ ] Verify gestures work with assistive touch
- [ ] Test voice control functionality

## 🔧 Test Data Management

### Test Database Setup

```typescript
// Test Database Manager
class TestDatabaseManager {
  async setupTestUser(): Promise<TestUser> {
    const testUser = await supabase.auth.signUp({
      email: `test-${Date.now()}@example.com`,
      password: 'TestPassword123!'
    });
    
    await this.initializeTestProfile(testUser.id);
    return testUser;
  }
  
  async initializeTestProfile(userId: string): Promise<void> {
    // Create individual profile
    await database.initializeIndividualUserProfile(userId);
    
    // Set test privacy settings  
    await database.updateUserPrivacySettings(userId, {
      discoverable_in_search: true,
      psychological_data_sharing: 'summary_only'
    });
    
    // Add test spiritual data
    await this.addTestSpiritualData(userId);
  }
  
  async cleanupTestData(): Promise<void> {
    // Remove all test users and related data
    await database.deleteTestUsers();
    await storage.deleteTestFiles();
    
    console.log('✅ Test database cleanup completed');
  }
}
```

### Test Data Sets

**Realistic User Profiles:**
```typescript
const testProfiles = {
  highlyCompatible: {
    interests: ['spirituality', 'psychology', 'meditation'],
    relationship_goals: ['long_term_commitment', 'spiritual_growth'],
    communication_style: 'direct_compassionate',
    spiritual_alignment: 'high'
  },
  
  moderateCompatibility: {
    interests: ['travel', 'fitness', 'career_growth'],
    relationship_goals: ['companionship', 'shared_adventures'],
    communication_style: 'balanced_approach',
    spiritual_alignment: 'medium'
  },
  
  lowCompatibility: {
    interests: ['nightlife', 'material_success'],
    relationship_goals: ['casual_dating', 'social_status'],
    communication_style: 'conflict_avoidant',
    spiritual_alignment: 'low'
  }
};
```

## 📊 Test Reporting & Analytics

### Automated Test Reports

```typescript
// Test Results Processor
interface TestResultsProcessor {
  generateCoverageReport(): Promise<CoverageReport>;
  generatePerformanceReport(): Promise<PerformanceReport>;
  generateSecurityTestReport(): Promise<SecurityReport>;
  generateAccessibilityReport(): Promise<AccessibilityReport>;
  
  // Executive summary for stakeholders
  generateExecutiveSummary(): Promise<ExecutiveSummary>;
}

// Example Executive Summary
interface ExecutiveSummary {
  overallHealth: 'Good' | 'Fair' | 'Needs Attention';
  testPassRate: number;
  criticalIssues: Issue[];
  performanceMetrics: {
    averagePageLoad: number;
    apiResponseTime: number;
    userJourneyCompletionRate: number;
  };
  recommendations: string[];
}
```

### Manual Test Reporting Template

```markdown
# Manual Test Execution Report

**Test Date**: [Date]
**Tester**: [Name]
**Environment**: [Production/Staging/Local]
**Browser/Device**: [Details]

## Test Summary
- Total Test Cases: X
- Passed: X (X%)  
- Failed: X (X%)
- Blocked: X (X%)

## Critical Issues Found
1. **Issue Title**
   - Severity: High/Medium/Low
   - Description: [Detailed description]
   - Steps to Reproduce: [Numbered steps]
   - Expected Result: [What should happen]
   - Actual Result: [What actually happened]
   - Screenshots/Video: [Attached]

## Performance Observations
- Page load times: [Measurements]
- Responsiveness issues: [Details]
- Memory usage concerns: [Details]

## Accessibility Findings
- Keyboard navigation issues: [Details]
- Screen reader problems: [Details]
- Color contrast concerns: [Details]

## Recommendations
1. [Priority fixes]
2. [Improvements]
3. [Future enhancements]
```

## 🚀 Continuous Integration Testing

### GitHub Actions Testing Pipeline

```yaml
name: HeartConnect Test Suite
on: [push, pull_request]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run test:unit -- --coverage
      - uses: codecov/codecov-action@v3

  integration-tests:
    runs-on: ubuntu-latest
    needs: unit-tests
    services:
      postgres:
        image: supabase/postgres:15.1.0.90
        env:
          POSTGRES_PASSWORD: postgres
    steps:
      - uses: actions/checkout@v3
      - run: npx supabase start
      - run: npm run test:integration

  e2e-tests:
    runs-on: ubuntu-latest
    needs: [unit-tests, integration-tests]
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npx playwright install
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v3
        if: failure()
        with:
          name: playwright-screenshots
          path: test-results/

  security-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm audit
      - run: npm run test:security
      - run: npx snyk test

  performance-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm run test:performance
      - run: npm run lighthouse-audit
```

## 📈 Quality Gates & Success Criteria

### Release Quality Gates

**Automated Testing Requirements:**
- [ ] Unit test coverage ≥ 85%
- [ ] Integration test pass rate ≥ 95%
- [ ] E2E test pass rate ≥ 90%
- [ ] Security tests all passing
- [ ] Performance benchmarks met

**Manual Testing Requirements:**
- [ ] All critical user journeys tested
- [ ] Cross-browser compatibility verified
- [ ] Mobile responsiveness confirmed
- [ ] Accessibility compliance validated
- [ ] Privacy controls functioning correctly

**Performance Requirements:**
- [ ] Page load times < 3 seconds
- [ ] API response times < 500ms
- [ ] No memory leaks detected
- [ ] Mobile performance acceptable

This comprehensive testing approach ensures HeartConnect maintains high quality, security, and user experience standards across all platform features and user journeys.

---

**Last Updated**: September 2025  
**Testing Framework Version**: 1.0.0  
**Contact**: support@poojabharat.com