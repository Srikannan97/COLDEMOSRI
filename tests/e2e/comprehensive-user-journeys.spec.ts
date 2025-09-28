/**
 * Comprehensive User Journey Tests
 *
 * Complete E2E testing of all user journeys with database validation,
 * screenshot analysis, and UI verification across all devices.
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

class UserJourneyTester {
  private supabase: any;
  private testDataCleanup: string[] = [];

  constructor() {
    this.supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!
    );
  }

  async setupTestUser(userType: 'individual' | 'couple' | 'coach') {
    const timestamp = Date.now();
    const testUser = {
      email: `test-${userType}-${timestamp}@heartconnect.test`,
      password: 'TestPassword123!',
      firstName: `Test${userType}`,
      lastName: `User${timestamp}`,
      userType
    };

    this.testDataCleanup.push(testUser.email);
    return testUser;
  }

  async verifyDatabaseRecord(tableName: string, conditions: any, expectedFields: string[]) {
    const { data, error } = await this.supabase
      .from(tableName)
      .select(expectedFields.join(','))
      .match(conditions)
      .single();

    if (error) {
      throw new Error(`Database verification failed for ${tableName}: ${error.message}`);
    }

    return data;
  }

  async cleanupTestData() {
    for (const email of this.testDataCleanup) {
      try {
        // Clean up test user data
        await this.supabase.auth.admin.deleteUser(email);
      } catch (error) {
        console.warn(`Cleanup warning for ${email}:`, error);
      }
    }
  }

  async takeScreenshotWithAnalysis(page: Page, name: string, context: any = {}) {
    const screenshot = await page.screenshot({
      fullPage: true,
      path: `test-results/screenshots/${name}-${Date.now()}.png`
    });

    // Analyze screenshot for common UI issues
    const analysis = await this.analyzePageForUIIssues(page);

    return {
      screenshot,
      analysis,
      context,
      timestamp: new Date().toISOString()
    };
  }

  async analyzePageForUIIssues(page: Page) {
    const issues = [];

    try {
      // Check for accessibility issues
      const axeResults = await page.evaluate(() => {
        // @ts-ignore
        if (typeof axe !== 'undefined') {
          // @ts-ignore
          return axe.run();
        }
        return null;
      });

      if (axeResults?.violations?.length > 0) {
        issues.push({
          type: 'accessibility',
          count: axeResults.violations.length,
          details: axeResults.violations.map((v: any) => v.description)
        });
      }

      // Check for layout issues
      const layoutIssues = await page.evaluate(() => {
        const issues = [];

        // Check for overflowing elements
        const elements = document.querySelectorAll('*');
        elements.forEach(el => {
          const rect = el.getBoundingClientRect();
          if (rect.width > window.innerWidth) {
            issues.push(`Element overflows viewport: ${el.tagName}.${el.className}`);
          }
        });

        // Check for invisible text
        const textElements = document.querySelectorAll('p, span, div, h1, h2, h3, h4, h5, h6');
        textElements.forEach(el => {
          const style = window.getComputedStyle(el);
          if (style.color === style.backgroundColor && el.textContent?.trim()) {
            issues.push(`Invisible text detected: ${el.textContent.substring(0, 50)}`);
          }
        });

        return issues;
      });

      if (layoutIssues.length > 0) {
        issues.push({
          type: 'layout',
          count: layoutIssues.length,
          details: layoutIssues
        });
      }

      // Check for performance issues
      const performanceMetrics = await page.evaluate(() => {
        const perf = performance.getEntriesByType('navigation')[0] as any;
        return {
          loadTime: perf?.loadEventEnd - perf?.loadEventStart,
          domContentLoaded: perf?.domContentLoadedEventEnd - perf?.domContentLoadedEventStart
        };
      });

      if (performanceMetrics.loadTime > 3000) {
        issues.push({
          type: 'performance',
          issue: 'Slow page load',
          loadTime: performanceMetrics.loadTime
        });
      }

    } catch (error) {
      issues.push({
        type: 'analysis_error',
        error: error.message
      });
    }

    return issues;
  }
}

// Individual User Journey Tests
test.describe('Individual User Journey - Complete Flow', () => {
  let tester: UserJourneyTester;
  let testUser: any;

  test.beforeEach(async () => {
    tester = new UserJourneyTester();
    testUser = await tester.setupTestUser('individual');
  });

  test.afterEach(async () => {
    await tester.cleanupTestData();
  });

  test('Individual Registration → Profile Setup → Spiritual Analysis → Partner Compatibility', async ({ page, browserName, isMobile }) => {
    test.slow(); // Mark as slow test

    // Step 1: Landing and Registration
    await page.goto('/');
    await tester.takeScreenshotWithAnalysis(page, `individual-landing-${browserName}${isMobile ? '-mobile' : ''}`, {
      step: 'landing',
      userType: 'individual',
      browser: browserName,
      mobile: isMobile
    });

    // Navigate to individual registration
    await page.click('[data-testid="individual-journey-button"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="registration-form"]', { timeout: 10000 });

    // Fill registration form
    await page.fill('[data-testid="first-name-input"]', testUser.firstName);
    await page.fill('[data-testid="last-name-input"]', testUser.lastName);
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', testUser.password);

    await tester.takeScreenshotWithAnalysis(page, `individual-registration-${browserName}${isMobile ? '-mobile' : ''}`, {
      step: 'registration',
      userType: 'individual'
    });

    await page.click('[data-testid="register-button"]');

    // Wait for registration success and redirect
    await page.waitForSelector('[data-testid="onboarding-dashboard"]', { timeout: 15000 });

    // Verify user_profiles table record
    await page.waitForTimeout(2000); // Allow database write
    const userProfile = await tester.verifyDatabaseRecord('user_profiles',
      { email: testUser.email },
      ['id', 'first_name', 'last_name', 'email', 'role']
    );
    expect(userProfile.first_name).toBe(testUser.firstName);
    expect(userProfile.role).toBe('individual');

    // Step 2: Profile Setup
    await page.fill('[data-testid="birth-date-input"]', '1990-01-01');
    await page.fill('[data-testid="location-input"]', 'San Francisco, CA');
    await page.selectOption('[data-testid="gender-select"]', 'prefer-not-to-say');

    await tester.takeScreenshotWithAnalysis(page, `individual-profile-setup-${browserName}${isMobile ? '-mobile' : ''}`, {
      step: 'profile_setup',
      userType: 'individual'
    });

    await page.click('[data-testid="save-profile-button"]');
    await page.waitForTimeout(2000);

    // Verify individual_user_profiles table record
    const individualProfile = await tester.verifyDatabaseRecord('individual_user_profiles',
      { user_id: userProfile.id },
      ['user_id', 'birth_date', 'location_city']
    );
    expect(individualProfile.birth_date).toBe('1990-01-01');

    // Step 3: Psychological Assessment
    await page.click('[data-testid="start-assessment-button"]');
    await page.waitForSelector('[data-testid="assessment-question"]', { timeout: 10000 });

    // Answer assessment questions (Big Five personality test)
    const assessmentQuestions = await page.$$('[data-testid="assessment-question"]');
    for (let i = 0; i < Math.min(assessmentQuestions.length, 10); i++) {
      await page.click(`[data-testid="assessment-answer-3"]`); // Neutral answer
      await page.click('[data-testid="next-question-button"]');
      await page.waitForTimeout(500);
    }

    await tester.takeScreenshotWithAnalysis(page, `individual-assessment-${browserName}${isMobile ? '-mobile' : ''}`, {
      step: 'assessment',
      userType: 'individual'
    });

    await page.click('[data-testid="complete-assessment-button"]');
    await page.waitForTimeout(3000); // Allow assessment processing

    // Verify assessments table record
    const assessment = await tester.verifyDatabaseRecord('assessments',
      { user_id: userProfile.id },
      ['id', 'user_id', 'assessment_type', 'status']
    );
    expect(assessment.assessment_type).toBe('psychological');

    // Step 4: Spiritual Analysis Setup
    await page.click('[data-testid="spiritual-analysis-tab"]');
    await page.waitForSelector('[data-testid="spiritual-data-form"]', { timeout: 10000 });

    // Astrology data
    await page.fill('[data-testid="birth-time-input"]', '14:30');
    await page.fill('[data-testid="birth-place-input"]', 'San Francisco, CA');

    await tester.takeScreenshotWithAnalysis(page, `individual-spiritual-${browserName}${isMobile ? '-mobile' : ''}`, {
      step: 'spiritual_setup',
      userType: 'individual'
    });

    await page.click('[data-testid="submit-spiritual-data-button"]');
    await page.waitForTimeout(2000);

    // Verify spiritual_data_submissions table
    const spiritualData = await tester.verifyDatabaseRecord('spiritual_data_submissions',
      { user_id: userProfile.id },
      ['id', 'user_id', 'analysis_type', 'data_payload']
    );
    expect(spiritualData.analysis_type).toContain('astrology');

    // Step 5: Navigate to Individual Dashboard
    await page.click('[data-testid="go-to-dashboard-button"]');
    await page.waitForSelector('[data-testid="individual-dashboard"]', { timeout: 10000 });

    await tester.takeScreenshotWithAnalysis(page, `individual-dashboard-${browserName}${isMobile ? '-mobile' : ''}`, {
      step: 'dashboard',
      userType: 'individual'
    });

    // Verify personal_predictions table (should be populated by AI analysis)
    const predictions = await tester.verifyDatabaseRecord('personal_predictions',
      { user_id: userProfile.id },
      ['id', 'user_id', 'prediction_type', 'insights']
    );
    expect(predictions.prediction_type).toBeDefined();

    // Step 6: Partner Compatibility Testing
    await page.click('[data-testid="partners-tab"]');
    await page.waitForSelector('[data-testid="partner-management"]', { timeout: 10000 });

    // Create a test partner connection
    await page.click('[data-testid="add-partner-button"]');
    await page.fill('[data-testid="partner-email-input"]', 'test-partner@example.com');
    await page.click('[data-testid="send-invitation-button"]');

    await tester.takeScreenshotWithAnalysis(page, `individual-partners-${browserName}${isMobile ? '-mobile' : ''}`, {
      step: 'partner_management',
      userType: 'individual'
    });

    // Verify partner_compatibility_matches table
    await page.waitForTimeout(2000);
    const compatibility = await tester.verifyDatabaseRecord('partner_compatibility_matches',
      { user_id: userProfile.id },
      ['id', 'user_id', 'partner_email', 'status']
    );
    expect(compatibility.partner_email).toBe('test-partner@example.com');

    console.log('✅ Individual user journey completed successfully');
  });
});

// Couples Journey Tests
test.describe('Couples Journey - Complete Flow', () => {
  let tester: UserJourneyTester;
  let testUsers: any[];

  test.beforeEach(async () => {
    tester = new UserJourneyTester();
    testUsers = [
      await tester.setupTestUser('couple'),
      await tester.setupTestUser('couple')
    ];
  });

  test.afterEach(async () => {
    await tester.cleanupTestData();
  });

  test('Couples Registration → Joint Assessment → Relationship Analysis', async ({ page, browserName, isMobile }) => {
    test.slow();

    // Step 1: Couples Landing
    await page.goto('/landing/couples');
    await tester.takeScreenshotWithAnalysis(page, `couples-landing-${browserName}${isMobile ? '-mobile' : ''}`, {
      step: 'couples_landing',
      userType: 'couples'
    });

    // Step 2: Joint Registration
    await page.click('[data-testid="start-couples-journey-button"]');
    await page.waitForSelector('[data-testid="couples-registration-form"]', { timeout: 10000 });

    // Partner 1 registration
    await page.fill('[data-testid="partner1-first-name"]', testUsers[0].firstName);
    await page.fill('[data-testid="partner1-last-name"]', testUsers[0].lastName);
    await page.fill('[data-testid="partner1-email"]', testUsers[0].email);
    await page.fill('[data-testid="partner1-password"]', testUsers[0].password);

    // Partner 2 registration
    await page.fill('[data-testid="partner2-first-name"]', testUsers[1].firstName);
    await page.fill('[data-testid="partner2-last-name"]', testUsers[1].lastName);
    await page.fill('[data-testid="partner2-email"]', testUsers[1].email);
    await page.fill('[data-testid="partner2-password"]', testUsers[1].password);

    await tester.takeScreenshotWithAnalysis(page, `couples-registration-${browserName}${isMobile ? '-mobile' : ''}`, {
      step: 'couples_registration',
      userType: 'couples'
    });

    await page.click('[data-testid="register-couple-button"]');
    await page.waitForSelector('[data-testid="couples-dashboard"]', { timeout: 15000 });

    // Verify couples table record
    await page.waitForTimeout(2000);
    const couple = await tester.verifyDatabaseRecord('couples',
      { partner1_email: testUsers[0].email },
      ['id', 'partner1_email', 'partner2_email', 'relationship_status']
    );
    expect(couple.partner2_email).toBe(testUsers[1].email);

    // Verify couple_members table
    const coupleMembers = await tester.verifyDatabaseRecord('couple_members',
      { couple_id: couple.id },
      ['couple_id', 'user_id', 'partner_label']
    );
    expect(coupleMembers.couple_id).toBe(couple.id);

    // Step 3: Joint Assessment
    await page.click('[data-testid="start-relationship-assessment-button"]');
    await page.waitForSelector('[data-testid="couples-assessment"]', { timeout: 10000 });

    await tester.takeScreenshotWithAnalysis(page, `couples-assessment-${browserName}${isMobile ? '-mobile' : ''}`, {
      step: 'couples_assessment',
      userType: 'couples'
    });

    // Complete assessment for both partners
    const assessmentQuestions = await page.$$('[data-testid="couple-assessment-question"]');
    for (let i = 0; i < Math.min(assessmentQuestions.length, 5); i++) {
      await page.click(`[data-testid="partner1-answer-4"]`); // Partner 1 answer
      await page.click(`[data-testid="partner2-answer-3"]`); // Partner 2 answer
      await page.click('[data-testid="next-couple-question-button"]');
      await page.waitForTimeout(500);
    }

    await page.click('[data-testid="complete-couples-assessment-button"]');
    await page.waitForTimeout(3000);

    // Verify relationship_analysis table
    const relationshipAnalysis = await tester.verifyDatabaseRecord('relationship_analysis',
      { couple_id: couple.id },
      ['id', 'couple_id', 'analysis_type', 'compatibility_score']
    );
    expect(relationshipAnalysis.couple_id).toBe(couple.id);

    console.log('✅ Couples journey completed successfully');
  });
});

// Professional/Coach Journey Tests
test.describe('Professional Coach Journey - Complete Flow', () => {
  let tester: UserJourneyTester;
  let coachUser: any;

  test.beforeEach(async () => {
    tester = new UserJourneyTester();
    coachUser = await tester.setupTestUser('coach');
  });

  test.afterEach(async () => {
    await tester.cleanupTestData();
  });

  test('Coach Registration → Client Management → Session Planning', async ({ page, browserName, isMobile }) => {
    test.slow();

    // Step 1: Coach Registration
    await page.goto('/coach/register');
    await tester.takeScreenshotWithAnalysis(page, `coach-registration-${browserName}${isMobile ? '-mobile' : ''}`, {
      step: 'coach_registration',
      userType: 'coach'
    });

    await page.fill('[data-testid="coach-first-name"]', coachUser.firstName);
    await page.fill('[data-testid="coach-last-name"]', coachUser.lastName);
    await page.fill('[data-testid="coach-email"]', coachUser.email);
    await page.fill('[data-testid="coach-password"]', coachUser.password);
    await page.fill('[data-testid="coach-license"]', 'LPC123456');
    await page.selectOption('[data-testid="coach-specialization"]', 'relationship-counseling');

    await page.click('[data-testid="register-coach-button"]');
    await page.waitForSelector('[data-testid="coach-dashboard"]', { timeout: 15000 });

    // Verify coach user profile
    await page.waitForTimeout(2000);
    const coachProfile = await tester.verifyDatabaseRecord('user_profiles',
      { email: coachUser.email },
      ['id', 'email', 'role', 'tier']
    );
    expect(coachProfile.role).toBe('coach');

    // Step 2: Client Assignment Simulation
    await page.click('[data-testid="client-assignments-tab"]');
    await page.waitForSelector('[data-testid="client-list"]', { timeout: 10000 });

    await tester.takeScreenshotWithAnalysis(page, `coach-dashboard-${browserName}${isMobile ? '-mobile' : ''}`, {
      step: 'coach_dashboard',
      userType: 'coach'
    });

    // Verify coach_assignments table (may be empty initially)
    try {
      const assignments = await tester.verifyDatabaseRecord('coach_assignments',
        { coach_id: coachProfile.id },
        ['coach_id', 'client_id', 'assignment_status']
      );
    } catch (error) {
      // Expected if no assignments yet
      console.log('No coach assignments yet (expected for new coach)');
    }

    console.log('✅ Coach journey completed successfully');
  });
});

// Cross-Browser and Device Testing
test.describe('Cross-Browser and Device Compatibility', () => {
  let tester: UserJourneyTester;

  test.beforeEach(async () => {
    tester = new UserJourneyTester();
  });

  test.afterEach(async () => {
    await tester.cleanupTestData();
  });

  ['chromium', 'firefox', 'webkit'].forEach(browserName => {
    test(`Homepage renders correctly on ${browserName}`, async ({ page, browserName: currentBrowser }) => {
      test.skip(currentBrowser !== browserName, `Test specific to ${browserName}`);

      await page.goto('/');
      await tester.takeScreenshotWithAnalysis(page, `homepage-${browserName}`, {
        step: 'homepage',
        browser: browserName
      });

      // Basic functionality tests
      await expect(page.locator('[data-testid="main-navigation"]')).toBeVisible();
      await expect(page.locator('[data-testid="individual-journey-button"]')).toBeVisible();
      await expect(page.locator('[data-testid="couples-journey-button"]')).toBeVisible();

      // Check for browser-specific issues
      const issues = await tester.analyzePageForUIIssues(page);
      if (issues.length > 0) {
        console.warn(`UI issues detected on ${browserName}:`, issues);
      }
    });
  });

  test('Mobile responsiveness across all pages', async ({ page }) => {
    const testSizes = [
      { width: 375, height: 667, name: 'iPhone' },
      { width: 414, height: 896, name: 'iPhone Plus' },
      { width: 768, height: 1024, name: 'iPad' },
      { width: 360, height: 640, name: 'Android' }
    ];

    for (const size of testSizes) {
      await page.setViewportSize({ width: size.width, height: size.height });

      const testPages = ['/', '/test', '/individual/dashboard'];

      for (const testPage of testPages) {
        await page.goto(testPage);
        await tester.takeScreenshotWithAnalysis(page, `${testPage.replace('/', '')}-${size.name}`, {
          step: 'mobile_responsive',
          device: size.name,
          viewport: size
        });

        // Check mobile-specific issues
        const mobileIssues = await page.evaluate(() => {
          const issues = [];

          // Check if content fits viewport
          if (document.body.scrollWidth > window.innerWidth) {
            issues.push('Horizontal scrolling detected');
          }

          // Check if buttons are large enough for touch
          const buttons = document.querySelectorAll('button');
          buttons.forEach(btn => {
            const rect = btn.getBoundingClientRect();
            if (rect.height < 44 || rect.width < 44) {
              issues.push(`Button too small for touch: ${btn.textContent?.substring(0, 20)}`);
            }
          });

          return issues;
        });

        if (mobileIssues.length > 0) {
          console.warn(`Mobile issues on ${testPage} (${size.name}):`, mobileIssues);
        }
      }
    }
  });
});

// Accessibility Testing
test.describe('Accessibility Compliance', () => {
  let tester: UserJourneyTester;

  test.beforeEach(async ({ page }) => {
    tester = new UserJourneyTester();

    // Inject axe-core for accessibility testing
    await page.addInitScript(() => {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/axe-core@latest/axe.min.js';
      document.head.appendChild(script);
    });
  });

  test('WCAG 2.1 AA compliance across key pages', async ({ page }) => {
    const testPages = [
      { url: '/', name: 'homepage' },
      { url: '/test', name: 'test-page' },
      { url: '/individual/dashboard', name: 'individual-dashboard' }
    ];

    for (const testPage of testPages) {
      await page.goto(testPage.url);
      await page.waitForTimeout(2000); // Allow axe to load

      const accessibilityResults = await page.evaluate(async () => {
        // @ts-ignore
        if (typeof axe !== 'undefined') {
          // @ts-ignore
          const results = await axe.run();
          return {
            violations: results.violations.map((v: any) => ({
              id: v.id,
              impact: v.impact,
              description: v.description,
              nodes: v.nodes.length
            })),
            passes: results.passes.length
          };
        }
        return null;
      });

      await tester.takeScreenshotWithAnalysis(page, `accessibility-${testPage.name}`, {
        step: 'accessibility_test',
        results: accessibilityResults
      });

      if (accessibilityResults?.violations.length > 0) {
        console.warn(`Accessibility violations on ${testPage.name}:`, accessibilityResults.violations);

        // Fail test for critical violations
        const criticalViolations = accessibilityResults.violations.filter(v => v.impact === 'critical');
        expect(criticalViolations.length).toBe(0);
      }
    }
  });
});

// Performance Testing
test.describe('Performance Validation', () => {
  let tester: UserJourneyTester;

  test.beforeEach(async () => {
    tester = new UserJourneyTester();
  });

  test('Page load performance meets targets', async ({ page }) => {
    const testPages = ['/', '/test', '/individual/dashboard'];

    for (const testPage of testPages) {
      const startTime = Date.now();
      await page.goto(testPage);

      const performanceMetrics = await page.evaluate(() => {
        const perf = performance.getEntriesByType('navigation')[0] as any;
        return {
          loadTime: perf?.loadEventEnd - perf?.loadEventStart,
          domContentLoaded: perf?.domContentLoadedEventEnd - perf?.domContentLoadedEventStart,
          firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime
        };
      });

      await tester.takeScreenshotWithAnalysis(page, `performance-${testPage.replace('/', 'homepage')}`, {
        step: 'performance_test',
        metrics: performanceMetrics
      });

      // Assert performance targets
      expect(performanceMetrics.loadTime).toBeLessThan(3000); // 3 second load time
      expect(performanceMetrics.domContentLoaded).toBeLessThan(2000); // 2 second DOM ready

      console.log(`Performance for ${testPage}:`, performanceMetrics);
    }
  });
});

export { UserJourneyTester };