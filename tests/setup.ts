import { test as base, expect } from '@playwright/test';
import { 
  AuthUtils, 
  DataUtils, 
  ScreenshotUtils, 
  PerformanceUtils, 
  AccessibilityUtils,
  ClaudeFlowUtils 
} from './utils/test-utils';

/**
 * HeartConnect Test Fixtures
 * Extended Playwright test with custom utilities and Claude-Flow integration
 */

type TestFixtures = {
  auth: AuthUtils;
  data: DataUtils;
  screenshot: ScreenshotUtils;
  performance: PerformanceUtils;
  accessibility: AccessibilityUtils;
  claudeFlow: typeof ClaudeFlowUtils;
  
  // Pre-configured test scenarios
  authenticatedCouple: { partner1User: any; partner2User: any; coupleData: any };
  authenticatedCoach: { coachUser: any };
  authenticatedAdmin: { adminUser: any };
  
  // Test data
  testCouple: { coupleId: string; pairCode: string };
  testAssessment: { assessmentId: string; responses: any[] };
};

// Extend Playwright test with our fixtures
export const test = base.extend<TestFixtures>({
  // Utility fixtures
  auth: async ({ page }, use) => {
    await use(new AuthUtils(page));
  },
  
  data: async ({ page }, use) => {
    await use(new DataUtils(page));
  },
  
  screenshot: async ({ page }, use) => {
    await use(new ScreenshotUtils(page));
  },
  
  performance: async ({ page }, use) => {
    await use(new PerformanceUtils(page));
  },
  
  accessibility: async ({ page }, use) => {
    await use(new AccessibilityUtils(page));
  },
  
  claudeFlow: async ({}, use) => {
    await use(ClaudeFlowUtils);
  },

  // Pre-configured authentication scenarios
  authenticatedCouple: async ({ page, auth, data }, use) => {
    // Create test couple
    const coupleData = await data.createTestCouple();
    
    // Login as partner 1
    const partner1User = await auth.loginAsCouple('partner1');
    
    // In a separate context, create partner 2
    const context2 = await page.context().browser()?.newContext();
    if (context2) {
      const page2 = await context2.newPage();
      const auth2 = new AuthUtils(page2);
      const data2 = new DataUtils(page2);
      
      // Join couple as partner 2
      await data2.joinCouple(coupleData.pairCode);
      const partner2User = await auth2.loginAsCouple('partner2');
      
      await context2.close();
      
      await use({ partner1User, partner2User, coupleData });
    } else {
      throw new Error('Could not create second browser context');
    }
  },
  
  authenticatedCoach: async ({ page, auth }, use) => {
    const coachUser = await auth.loginAsCoach();
    await use({ coachUser });
  },
  
  authenticatedAdmin: async ({ page, auth }, use) => {
    const adminUser = await auth.loginAsAdmin();
    await use({ adminUser });
  },

  // Test data fixtures
  testCouple: async ({ data }, use) => {
    const coupleData = await data.createTestCouple();
    await use(coupleData);
  },
  
  testAssessment: async ({ testCouple, data }, use) => {
    await data.createTestAssessment(testCouple.coupleId);
    await use({ 
      assessmentId: 'test-assessment-id', 
      responses: [] // Generated responses
    });
  }
});

// Custom expect matchers for HeartConnect
expect.extend({
  // Check if element is visible and accessible
  async toBeVisibleAndAccessible(locator: any) {
    const element = await locator.first();
    const isVisible = await element.isVisible();
    const isEnabled = await element.isEnabled();
    
    // Check basic accessibility
    const ariaHidden = await element.getAttribute('aria-hidden');
    const tabIndex = await element.getAttribute('tabindex');
    
    const isAccessible = ariaHidden !== 'true' && 
                        (tabIndex === null || parseInt(tabIndex) >= 0);
    
    return {
      message: () => `Expected element to be visible and accessible`,
      pass: isVisible && isEnabled && isAccessible
    };
  },

  // Check if page loaded within performance threshold
  async toLoadWithinThreshold(page: any, threshold: number = 3000) {
    const startTime = Date.now();
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;
    
    return {
      message: () => `Expected page to load within ${threshold}ms, but took ${loadTime}ms`,
      pass: loadTime <= threshold
    };
  },

  // Check if element has proper ARIA labeling
  async toHaveAccessibleName(locator: any) {
    const element = await locator.first();
    const ariaLabel = await element.getAttribute('aria-label');
    const ariaLabelledby = await element.getAttribute('aria-labelledby');
    const textContent = await element.textContent();
    const altText = await element.getAttribute('alt');
    
    const hasAccessibleName = !!(ariaLabel || ariaLabelledby || textContent?.trim() || altText);
    
    return {
      message: () => `Expected element to have an accessible name`,
      pass: hasAccessibleName
    };
  }
});

// Custom test annotations for Claude-Flow integration
export function withClaudeFlowAnalysis(testTitle: string) {
  return test.extend({
    testInfo: async ({ testInfo }, use) => {
      // Store test start info for Claude-Flow
      const testStart = {
        title: testTitle,
        startTime: Date.now(),
        project: testInfo.project.name,
        file: testInfo.file
      };
      
      await ClaudeFlowUtils.reportTestResults({
        type: 'test_start',
        data: testStart
      });
      
      await use(testInfo);
      
      // Store test completion info
      const testEnd = {
        title: testTitle,
        endTime: Date.now(),
        duration: Date.now() - testStart.startTime,
        status: testInfo.status,
        errors: testInfo.errors
      };
      
      await ClaudeFlowUtils.reportTestResults({
        type: 'test_end', 
        data: testEnd
      });
    }
  });
}

// Export configured test and expect
export { expect };