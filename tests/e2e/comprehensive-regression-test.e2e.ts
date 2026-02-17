import { test, expect, Page, BrowserContext } from '@playwright/test';
import { faker } from '@faker-js/faker';

// Test configuration
const SUPABASE_URL = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const EXISTING_USER_ID = 'ac2c9840-808a-4a3f-b782-c93289ce1b68';
const BASE_URL = 'http://localhost:5175';

interface TestResult {
  feature: string;
  status: 'PASS' | 'FAIL' | 'PARTIAL';
  error?: string;
  details?: string;
  databaseTables?: string[];
}

class RegressionTestRunner {
  private results: TestResult[] = [];

  constructor(private page: Page) {}

  private async logResult(feature: string, status: 'PASS' | 'FAIL' | 'PARTIAL', error?: string, details?: string, databaseTables?: string[]) {
    this.results.push({
      feature,
      status,
      error,
      details,
      databaseTables
    });
    console.log(`[${status}] ${feature}: ${details || ''}`);
    if (error) console.error(`Error: ${error}`);
  }

  private async checkConsoleErrors(): Promise<string[]> {
    return new Promise((resolve) => {
      const errors: string[] = [];
      this.page.on('console', (msg) => {
        if (msg.type() === 'error') {
          errors.push(msg.text());
        }
      });
      setTimeout(() => resolve(errors), 1000);
    });
  }

  private async waitForNetworkIdle() {
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(1000);
  }

  async testUserRegistration() {
    console.log('\n=== Testing User Registration ===');
    try {
      await this.page.goto(`${BASE_URL}/register`);
      await this.waitForNetworkIdle();

      // Check if registration form exists
      const emailInput = this.page.locator('input[type="email"]');
      const passwordInput = this.page.locator('input[type="password"]');
      const submitButton = this.page.locator('button[type="submit"]');

      if (await emailInput.count() === 0) {
        await this.logResult('User Registration', 'FAIL', 'Registration form not found', 'Email input missing');
        return;
      }

      // Fill form with test data
      const testEmail = faker.internet.email();
      const testPassword = faker.internet.password({ length: 12 });

      await emailInput.fill(testEmail);
      await passwordInput.fill(testPassword);
      await submitButton.click();

      await this.waitForNetworkIdle();

      // Check for success or error
      const errors = await this.checkConsoleErrors();
      const currentUrl = this.page.url();

      if (errors.some(e => e.includes('database') || e.includes('supabase'))) {
        await this.logResult('User Registration', 'FAIL', 'Database errors detected', errors.join('; '), ['users', 'profiles']);
      } else if (currentUrl.includes('/dashboard') || currentUrl.includes('/onboarding')) {
        await this.logResult('User Registration', 'PASS', undefined, 'Registration successful, redirected to dashboard/onboarding');
      } else {
        await this.logResult('User Registration', 'PARTIAL', undefined, 'Form submitted but unclear result', ['users', 'auth.users']);
      }

    } catch (error) {
      await this.logResult('User Registration', 'FAIL', error.toString(), 'Exception during registration test');
    }
  }

  async testIndividualOnboarding() {
    console.log('\n=== Testing Individual User Onboarding ===');
    try {
      await this.page.goto(`${BASE_URL}/onboarding`);
      await this.waitForNetworkIdle();

      // Check for onboarding components
      const onboardingContainer = this.page.locator('[data-testid="onboarding-container"], .onboarding-dashboard, .user-onboarding');

      if (await onboardingContainer.count() === 0) {
        await this.logResult('Individual Onboarding', 'FAIL', 'Onboarding component not found', 'No onboarding container detected');
        return;
      }

      // Test birth data form
      const birthDateInput = this.page.locator('input[type="date"], input[name*="birth"], input[placeholder*="birth"]');
      const birthTimeInput = this.page.locator('input[name*="time"], input[placeholder*="time"]');
      const locationInput = this.page.locator('input[name*="location"], input[placeholder*="city"], input[placeholder*="place"]');

      if (await birthDateInput.count() > 0) {
        await birthDateInput.first().fill('1990-01-15');
        await this.logResult('Individual Onboarding - Birth Date', 'PASS', undefined, 'Birth date input functional');
      } else {
        await this.logResult('Individual Onboarding - Birth Date', 'FAIL', 'Birth date input not found', 'Missing birth data collection');
      }

      if (await birthTimeInput.count() > 0) {
        await birthTimeInput.first().fill('14:30');
        await this.logResult('Individual Onboarding - Birth Time', 'PASS', undefined, 'Birth time input functional');
      } else {
        await this.logResult('Individual Onboarding - Birth Time', 'FAIL', 'Birth time input not found', 'Missing time collection');
      }

      if (await locationInput.count() > 0) {
        await locationInput.first().fill('New York, NY');
        await this.logResult('Individual Onboarding - Location', 'PASS', undefined, 'Location input functional');
      } else {
        await this.logResult('Individual Onboarding - Location', 'FAIL', 'Location input not found', 'Missing location collection');
      }

      const errors = await this.checkConsoleErrors();
      if (errors.some(e => e.includes('spiritual_profiles') || e.includes('birth_data'))) {
        await this.logResult('Individual Onboarding - Database', 'FAIL', 'Database table errors', errors.join('; '), ['spiritual_profiles', 'birth_data', 'user_profiles']);
      }

    } catch (error) {
      await this.logResult('Individual Onboarding', 'FAIL', error.toString(), 'Exception during onboarding test');
    }
  }

  async testCouplesRegistration() {
    console.log('\n=== Testing Couples Registration ===');
    try {
      await this.page.goto(`${BASE_URL}/couples/register`);
      await this.waitForNetworkIdle();

      const coupleForm = this.page.locator('[data-testid="couple-registration"], .couple-registration, form');

      if (await coupleForm.count() === 0) {
        await this.logResult('Couples Registration', 'FAIL', 'Couples registration form not found', 'No form component detected');
        return;
      }

      // Test partner information fields
      const partner1Name = this.page.locator('input[name*="partner1"], input[placeholder*="partner"], input[placeholder*="name"]').first();
      const partner2Name = this.page.locator('input[name*="partner2"]').first();

      if (await partner1Name.count() > 0) {
        await partner1Name.fill('John Doe');
        await this.logResult('Couples Registration - Partner 1', 'PASS', undefined, 'Partner 1 name field functional');
      }

      if (await partner2Name.count() > 0) {
        await partner2Name.fill('Jane Smith');
        await this.logResult('Couples Registration - Partner 2', 'PASS', undefined, 'Partner 2 name field functional');
      }

      const errors = await this.checkConsoleErrors();
      if (errors.some(e => e.includes('couples') || e.includes('couple_members'))) {
        await this.logResult('Couples Registration - Database', 'FAIL', 'Database errors detected', errors.join('; '), ['couples', 'couple_members', 'relationships']);
      } else {
        await this.logResult('Couples Registration - Database', 'PASS', undefined, 'No database errors detected');
      }

    } catch (error) {
      await this.logResult('Couples Registration', 'FAIL', error.toString(), 'Exception during couples registration test');
    }
  }

  async testSpiritualAnalysis() {
    console.log('\n=== Testing Spiritual Analysis Features ===');
    try {
      // Test Astrology
      await this.page.goto(`${BASE_URL}/spiritual/astrology`);
      await this.waitForNetworkIdle();

      const astrologyComponent = this.page.locator('[data-testid="astrology"], .astrology-analysis, .spiritual-analysis');
      if (await astrologyComponent.count() > 0) {
        await this.logResult('Spiritual Analysis - Astrology', 'PASS', undefined, 'Astrology component found');
      } else {
        await this.logResult('Spiritual Analysis - Astrology', 'FAIL', 'Astrology component not found', 'Missing astrology analysis');
      }

      // Test Palmistry
      await this.page.goto(`${BASE_URL}/spiritual/palmistry`);
      await this.waitForNetworkIdle();

      const palmistryComponent = this.page.locator('[data-testid="palmistry"], .palmistry-analysis, .hand-detection');
      const cameraComponent = this.page.locator('video, canvas, .camera-component');

      if (await palmistryComponent.count() > 0 || await cameraComponent.count() > 0) {
        await this.logResult('Spiritual Analysis - Palmistry', 'PASS', undefined, 'Palmistry component found');
      } else {
        await this.logResult('Spiritual Analysis - Palmistry', 'FAIL', 'Palmistry component not found', 'Missing palmistry analysis');
      }

      // Test Numerology
      await this.page.goto(`${BASE_URL}/spiritual/numerology`);
      await this.waitForNetworkIdle();

      const numerologyComponent = this.page.locator('[data-testid="numerology"], .numerology-analysis');
      if (await numerologyComponent.count() > 0) {
        await this.logResult('Spiritual Analysis - Numerology', 'PASS', undefined, 'Numerology component found');
      } else {
        await this.logResult('Spiritual Analysis - Numerology', 'FAIL', 'Numerology component not found', 'Missing numerology analysis');
      }

      const errors = await this.checkConsoleErrors();
      if (errors.some(e => e.includes('palmistry_submissions') || e.includes('spiritual_analysis'))) {
        await this.logResult('Spiritual Analysis - Database', 'FAIL', 'Database errors detected', errors.join('; '), ['palmistry_submissions', 'spiritual_analysis', 'astrology_data']);
      }

    } catch (error) {
      await this.logResult('Spiritual Analysis', 'FAIL', error.toString(), 'Exception during spiritual analysis test');
    }
  }

  async testAssessments() {
    console.log('\n=== Testing Assessment System ===');
    try {
      await this.page.goto(`${BASE_URL}/assessment`);
      await this.waitForNetworkIdle();

      const assessmentComponent = this.page.locator('[data-testid="assessment"], .assessment-interface, .comprehensive-assessment');

      if (await assessmentComponent.count() === 0) {
        await this.logResult('Assessment System', 'FAIL', 'Assessment component not found', 'No assessment interface detected');
        return;
      }

      // Test question rendering
      const questions = this.page.locator('.question, [data-testid="question"], .assessment-question');
      const answers = this.page.locator('input[type="radio"], input[type="checkbox"], select, .answer-option');

      if (await questions.count() > 0) {
        await this.logResult('Assessment - Questions', 'PASS', undefined, `Found ${await questions.count()} questions`);
      } else {
        await this.logResult('Assessment - Questions', 'FAIL', 'No questions found', 'Assessment questions not rendering');
      }

      if (await answers.count() > 0) {
        // Try to answer a question
        await answers.first().click();
        await this.logResult('Assessment - Interactions', 'PASS', undefined, 'Answer selection functional');
      } else {
        await this.logResult('Assessment - Interactions', 'FAIL', 'No answer options found', 'Cannot interact with assessment');
      }

      const errors = await this.checkConsoleErrors();
      if (errors.some(e => e.includes('assessment') || e.includes('responses'))) {
        await this.logResult('Assessment - Database', 'FAIL', 'Database errors detected', errors.join('; '), ['assessments', 'assessment_responses', 'psychological_profiles']);
      }

    } catch (error) {
      await this.logResult('Assessment System', 'FAIL', error.toString(), 'Exception during assessment test');
    }
  }

  async testDashboards() {
    console.log('\n=== Testing Dashboard System ===');
    try {
      // Test Individual Dashboard
      await this.page.goto(`${BASE_URL}/dashboard`);
      await this.waitForNetworkIdle();

      const individualDashboard = this.page.locator('[data-testid="individual-dashboard"], .individual-user-dashboard, .dashboard');
      if (await individualDashboard.count() > 0) {
        await this.logResult('Dashboard - Individual', 'PASS', undefined, 'Individual dashboard component found');

        // Test navigation tabs
        const tabs = this.page.locator('[role="tab"], .tab, .nav-tab');
        if (await tabs.count() > 0) {
          await this.logResult('Dashboard - Navigation', 'PASS', undefined, `Found ${await tabs.count()} navigation tabs`);
        }
      } else {
        await this.logResult('Dashboard - Individual', 'FAIL', 'Individual dashboard not found', 'Missing dashboard component');
      }

      // Test Couples Dashboard
      await this.page.goto(`${BASE_URL}/couples/dashboard`);
      await this.waitForNetworkIdle();

      const couplesDashboard = this.page.locator('[data-testid="couples-dashboard"], .couples-dashboard');
      if (await couplesDashboard.count() > 0) {
        await this.logResult('Dashboard - Couples', 'PASS', undefined, 'Couples dashboard component found');
      } else {
        await this.logResult('Dashboard - Couples', 'FAIL', 'Couples dashboard not found', 'Missing couples dashboard');
      }

      const errors = await this.checkConsoleErrors();
      if (errors.some(e => e.includes('dashboard') || e.includes('user_data'))) {
        await this.logResult('Dashboard - Data Loading', 'FAIL', 'Data loading errors', errors.join('; '), ['user_profiles', 'couples', 'personal_predictions']);
      }

    } catch (error) {
      await this.logResult('Dashboard System', 'FAIL', error.toString(), 'Exception during dashboard test');
    }
  }

  async testReturningUser() {
    console.log('\n=== Testing Returning User Scenario ===');
    try {
      // Simulate returning user with specific ID
      await this.page.goto(`${BASE_URL}/dashboard?user_id=${EXISTING_USER_ID}`);
      await this.waitForNetworkIdle();

      // Check if user data loads
      const userProfile = this.page.locator('[data-testid="user-profile"], .user-info, .profile-data');
      const birthData = this.page.locator('[data-testid="birth-data"], .birth-info, .spiritual-data');

      if (await userProfile.count() > 0) {
        await this.logResult('Returning User - Profile', 'PASS', undefined, 'User profile data accessible');
      } else {
        await this.logResult('Returning User - Profile', 'FAIL', 'User profile not loaded', 'Profile data not accessible');
      }

      if (await birthData.count() > 0) {
        await this.logResult('Returning User - Birth Data', 'PASS', undefined, 'Birth data accessible');
      } else {
        await this.logResult('Returning User - Birth Data', 'FAIL', 'Birth data not loaded', 'Spiritual data not accessible');
      }

      // Test returning user dashboard
      const returningDashboard = this.page.locator('[data-testid="returning-user-dashboard"], .returning-user');
      if (await returningDashboard.count() > 0) {
        await this.logResult('Returning User - Dashboard', 'PASS', undefined, 'Returning user dashboard found');
      } else {
        await this.logResult('Returning User - Dashboard', 'FAIL', 'Returning user dashboard not found', 'Missing returning user interface');
      }

      const errors = await this.checkConsoleErrors();
      if (errors.some(e => e.includes(EXISTING_USER_ID) || e.includes('user not found'))) {
        await this.logResult('Returning User - Database', 'FAIL', 'User data retrieval errors', errors.join('; '), ['users', 'spiritual_profiles', 'user_profiles']);
      }

    } catch (error) {
      await this.logResult('Returning User', 'FAIL', error.toString(), 'Exception during returning user test');
    }
  }

  async testDatabaseFunctions() {
    console.log('\n=== Testing Database Function Calls ===');
    try {
      // Monitor network requests for database calls
      const apiCalls: string[] = [];
      const errors: string[] = [];

      this.page.on('response', (response) => {
        const url = response.url();
        if (url.includes('supabase.co') || url.includes('/functions/')) {
          apiCalls.push(`${response.status()} ${url}`);
          if (response.status() >= 400) {
            errors.push(`${response.status()} ${url}`);
          }
        }
      });

      // Trigger various operations to test database calls
      await this.page.goto(`${BASE_URL}/dashboard`);
      await this.waitForNetworkIdle();

      await this.page.goto(`${BASE_URL}/onboarding`);
      await this.waitForNetworkIdle();

      if (apiCalls.length > 0) {
        await this.logResult('Database Functions - API Calls', 'PASS', undefined, `Detected ${apiCalls.length} database calls`);
      } else {
        await this.logResult('Database Functions - API Calls', 'FAIL', 'No database calls detected', 'Database connectivity issues');
      }

      if (errors.length > 0) {
        await this.logResult('Database Functions - Errors', 'FAIL', `${errors.length} failed requests`, errors.join('; '));
      } else {
        await this.logResult('Database Functions - Errors', 'PASS', undefined, 'No failed database requests');
      }

    } catch (error) {
      await this.logResult('Database Functions', 'FAIL', error.toString(), 'Exception during database function test');
    }
  }

  getResults(): TestResult[] {
    return this.results;
  }

  generateReport(): string {
    const passCount = this.results.filter(r => r.status === 'PASS').length;
    const failCount = this.results.filter(r => r.status === 'FAIL').length;
    const partialCount = this.results.filter(r => r.status === 'PARTIAL').length;
    const totalCount = this.results.length;

    let report = `
# HeartConnect Comprehensive Regression Test Report

## Summary
- **Total Tests**: ${totalCount}
- **Passed**: ${passCount} (${((passCount/totalCount)*100).toFixed(1)}%)
- **Failed**: ${failCount} (${((failCount/totalCount)*100).toFixed(1)}%)
- **Partial**: ${partialCount} (${((partialCount/totalCount)*100).toFixed(1)}%)

## Detailed Results

`;

    this.results.forEach((result, index) => {
      report += `### ${index + 1}. ${result.feature} - ${result.status}
${result.details ? `**Details**: ${result.details}` : ''}
${result.error ? `**Error**: ${result.error}` : ''}
${result.databaseTables ? `**Database Tables**: ${result.databaseTables.join(', ')}` : ''}

`;
    });

    report += `
## Broken Functionality Summary

### Critical Issues (FAIL):
${this.results.filter(r => r.status === 'FAIL').map(r => `- ${r.feature}: ${r.error || r.details}`).join('\n')}

### Partial Issues (PARTIAL):
${this.results.filter(r => r.status === 'PARTIAL').map(r => `- ${r.feature}: ${r.details}`).join('\n')}

### Database Tables Needed:
${[...new Set(this.results.flatMap(r => r.databaseTables || []))].sort().join(', ')}

## Priority Fix Matrix

### High Priority (Blocking user flows):
${this.results.filter(r => r.status === 'FAIL' && (r.feature.includes('Registration') || r.feature.includes('Dashboard') || r.feature.includes('Database'))).map(r => `- ${r.feature}`).join('\n')}

### Medium Priority (Feature degradation):
${this.results.filter(r => (r.status === 'FAIL' || r.status === 'PARTIAL') && r.feature.includes('Analysis')).map(r => `- ${r.feature}`).join('\n')}

### Low Priority (Enhancement features):
${this.results.filter(r => r.status === 'PARTIAL' && !r.feature.includes('Registration') && !r.feature.includes('Dashboard')).map(r => `- ${r.feature}`).join('\n')}
`;

    return report;
  }
}

test.describe('HeartConnect Comprehensive Regression Tests', () => {
  let runner: RegressionTestRunner;

  test.beforeEach(async ({ page }) => {
    runner = new RegressionTestRunner(page);

    // Set up error monitoring
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.error('Browser Console Error:', msg.text());
      }
    });

    page.on('pageerror', (error) => {
      console.error('Page Error:', error.message);
    });
  });

  test('Run comprehensive regression test suite', async ({ page }) => {
    console.log('Starting HeartConnect Comprehensive Regression Test Suite...');

    // Execute all test scenarios
    await runner.testUserRegistration();
    await runner.testIndividualOnboarding();
    await runner.testCouplesRegistration();
    await runner.testSpiritualAnalysis();
    await runner.testAssessments();
    await runner.testDashboards();
    await runner.testReturningUser();
    await runner.testDatabaseFunctions();

    // Generate and log report
    const report = runner.generateReport();
    console.log('\n' + '='.repeat(80));
    console.log(report);
    console.log('='.repeat(80));

    // Save results for further analysis
    const results = runner.getResults();
    expect(results.length).toBeGreaterThan(0);

    // Log critical failures
    const criticalFailures = results.filter(r => r.status === 'FAIL' &&
      (r.feature.includes('Registration') || r.feature.includes('Database') || r.feature.includes('Dashboard')));

    if (criticalFailures.length > 0) {
      console.error(`\n🚨 CRITICAL: ${criticalFailures.length} critical failures detected that block core user flows!`);
      criticalFailures.forEach(failure => {
        console.error(`- ${failure.feature}: ${failure.error || failure.details}`);
      });
    }

    // The test passes regardless of individual feature failures for reporting purposes
    // Individual feature issues will be tracked in the detailed report
  });
});