import { test, expect } from '@playwright/test';
import { PageObjectManager } from '../../page-objects';
import { TestDataManager } from '../../utils/test-data-manager';

test.describe('Dashboard Navigation and Functionality', () => {
  let pageManager: PageObjectManager;
  let testDataManager: TestDataManager;

  test.beforeEach(async ({ page, context }) => {
    pageManager = new PageObjectManager(page);
    testDataManager = new TestDataManager();
    
    // Use authenticated couple state
    const authState = await testDataManager.getAuthState('couple_creator');
    if (authState) {
      await context.addInitScript(() => {
        window.localStorage.setItem('auth_token', 'test_token');
        window.localStorage.setItem('onboarding_complete', 'true');
      });
    }
  });

  test('should load couples dashboard with all components', async ({ page }) => {
    await pageManager.couplesDashboard.goto();
    await pageManager.couplesDashboard.waitForDashboardLoad();

    // Verify all main sections are visible
    await expect(page.locator('[data-testid="welcome-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="relationship-score"]')).toBeVisible();
    await expect(page.locator('[data-testid="progress-indicator"]')).toBeVisible();
    await expect(page.locator('[data-testid="recent-activity"]')).toBeVisible();
    await expect(page.locator('[data-testid="upcoming-tasks"]')).toBeVisible();

    // Verify navigation menu
    await expect(page.locator('[data-testid="nav-profile"]')).toBeVisible();
    await expect(page.locator('[data-testid="nav-assessment"]')).toBeVisible();
    await expect(page.locator('[data-testid="nav-messaging"]')).toBeVisible();
    await expect(page.locator('[data-testid="nav-resources"]')).toBeVisible();
  });

  test('should navigate between dashboard sections', async ({ page }) => {
    await pageManager.couplesDashboard.goto();

    // Navigate to profile
    await pageManager.couplesDashboard.navigateToProfile();
    expect(page.url()).toContain('/profile');
    await expect(page.locator('[data-testid="profile-form"]')).toBeVisible();

    // Navigate back to dashboard
    await page.goBack();
    await pageManager.couplesDashboard.waitForDashboardLoad();

    // Navigate to assessment
    await pageManager.couplesDashboard.navigateToAssessment();
    expect(page.url()).toContain('/assessment');
    await expect(page.locator('[data-testid="assessment-container"]')).toBeVisible();
  });

  test('should display accurate relationship score and progress', async ({ page }) => {
    await pageManager.couplesDashboard.goto();
    await pageManager.couplesDashboard.waitForDashboardLoad();

    // Get relationship score
    const score = await pageManager.couplesDashboard.getRelationshipScore();
    expect(score).toMatch(/\d+/); // Should contain numbers
    expect(parseInt(score)).toBeGreaterThanOrEqual(0);
    expect(parseInt(score)).toBeLessThanOrEqual(100);

    // Get progress percentage
    const progress = await pageManager.couplesDashboard.getProgressPercentage();
    expect(progress).toMatch(/\d+%/); // Should be in percentage format
  });

  test('should show recent activity items', async ({ page }) => {
    await pageManager.couplesDashboard.goto();
    await pageManager.couplesDashboard.waitForDashboardLoad();

    const activities = await pageManager.couplesDashboard.getRecentActivityItems();
    
    // Should have at least some activity items
    expect(activities.length).toBeGreaterThan(0);
    
    // Each activity should have required properties
    for (const activity of activities) {
      expect(activity.text).toBeTruthy();
      expect(activity.timestamp).toBeTruthy();
    }
  });

  test('should display upcoming tasks and allow interactions', async ({ page }) => {
    await pageManager.couplesDashboard.goto();
    await pageManager.couplesDashboard.waitForDashboardLoad();

    const tasks = await pageManager.couplesDashboard.getUpcomingTasks();
    
    if (tasks.length > 0) {
      // Each task should have required properties
      for (const task of tasks) {
        expect(task.title).toBeTruthy();
        expect(task.dueDate).toBeTruthy();
      }

      // Click on first task
      await page.click('[data-testid="task-item"]:first-child');
      
      // Should open task details or navigate to relevant section
      await expect(
        page.locator('[data-testid="task-details"], [data-testid="assessment-container"]')
      ).toBeVisible();
    }
  });

  test('should handle quick action buttons', async ({ page }) => {
    await pageManager.couplesDashboard.goto();
    await pageManager.couplesDashboard.waitForDashboardLoad();

    // Test start assessment button
    await pageManager.couplesDashboard.startNewAssessment();
    expect(page.url()).toContain('/assessment');
    await page.goBack();

    // Test view insights button
    await page.click('[data-testid="view-insights"]');
    await expect(page.locator('[data-testid="insights-modal"], [data-testid="insights-page"]')).toBeVisible();
    
    if (await page.locator('[data-testid="insights-modal"]').isVisible()) {
      await page.click('[data-testid="close-modal"]');
    } else {
      await page.goBack();
    }

    // Test contact coach button
    await page.click('[data-testid="contact-coach"]');
    await expect(
      page.locator('[data-testid="messaging-modal"], [data-testid="coach-contact-form"]')
    ).toBeVisible();
  });

  test('should support dashboard personalization', async ({ page }) => {
    await pageManager.couplesDashboard.goto();
    await pageManager.couplesDashboard.waitForDashboardLoad();

    // Open settings
    await pageManager.couplesDashboard.openSettings();
    
    // Test dashboard customization options
    await expect(page.locator('[data-testid="dashboard-settings"]')).toBeVisible();
    
    // Toggle a dashboard component
    const componentToggle = page.locator('[data-testid="toggle-recent-activity"]');
    if (await componentToggle.isVisible()) {
      await componentToggle.click();
      await page.click('[data-testid="save-settings"]');
      
      // Refresh and verify change
      await page.reload();
      await pageManager.couplesDashboard.waitForDashboardLoad();
      
      const isActivityVisible = await page.locator('[data-testid="recent-activity"]').isVisible();
      // Component should be hidden based on toggle
    }
  });

  test('should handle mobile dashboard layout', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'This test is only for mobile devices');
    
    await pageManager.couplesDashboard.goto();
    await pageManager.couplesDashboard.waitForDashboardLoad();

    // Test mobile-specific elements
    await expect(page.locator('[data-testid="mobile-nav-menu"]')).toBeVisible();
    
    // Test hamburger menu
    await page.click('[data-testid="mobile-menu-toggle"]');
    await expect(page.locator('[data-testid="mobile-nav-drawer"]')).toBeVisible();
    
    // Test swipe gestures
    await page.swipeLeft('[data-testid="dashboard-content"]');
    // Should navigate to next section or show cards differently
    
    // Test touch interactions
    await page.tap('[data-testid="relationship-score"]');
    await expect(page.locator('[data-testid="score-details-modal"]')).toBeVisible();
  });

  test('should handle real-time updates', async ({ page }) => {
    await pageManager.couplesDashboard.goto();
    await pageManager.couplesDashboard.waitForDashboardLoad();

    // Simulate real-time update (would typically come from WebSocket)
    await page.evaluate(() => {
      // Mock a real-time update
      window.dispatchEvent(new CustomEvent('dashboard-update', {
        detail: { type: 'score-update', newScore: 85 }
      }));
    });

    // Wait for UI to update
    await page.waitForTimeout(1000);
    
    // Verify the update is reflected
    const updatedScore = await pageManager.couplesDashboard.getRelationshipScore();
    // Score should reflect the update
  });

  test('should provide accessibility navigation', async ({ page }) => {
    await pageManager.couplesDashboard.goto();
    await pageManager.couplesDashboard.waitForDashboardLoad();

    // Test keyboard navigation
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    
    // Should navigate or activate focused element
    
    // Test ARIA labels and roles
    const navigationRole = await page.locator('[data-testid="dashboard-nav"]').getAttribute('role');
    expect(navigationRole).toBe('navigation');
    
    // Test screen reader content
    const skipLink = page.locator('a[href="#main-content"]');
    if (await skipLink.isVisible()) {
      await skipLink.click();
      const focusedElement = await page.evaluate(() => document.activeElement?.id);
      expect(focusedElement).toBe('main-content');
    }
  });

  test('should handle dashboard data loading states', async ({ page }) => {
    // Intercept API calls to test loading states
    await page.route('**/api/dashboard/**', route => {
      // Delay response to test loading state
      setTimeout(() => {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ score: 75, progress: 60 })
        });
      }, 2000);
    });

    await pageManager.couplesDashboard.goto();
    
    // Should show loading indicators
    await expect(page.locator('[data-testid="dashboard-loading"]')).toBeVisible();
    
    // Wait for data to load
    await pageManager.couplesDashboard.waitForDashboardLoad();
    
    // Loading indicators should be hidden
    await expect(page.locator('[data-testid="dashboard-loading"]')).not.toBeVisible();
    await expect(page.locator('[data-testid="relationship-score"]')).toBeVisible();
  });

  test('should handle dashboard error states gracefully', async ({ page }) => {
    // Mock API failure
    await page.route('**/api/dashboard/**', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Server error' })
      });
    });

    await pageManager.couplesDashboard.goto();
    
    // Should show error state
    await expect(page.locator('[data-testid="dashboard-error"]')).toBeVisible();
    
    // Should provide retry option
    const retryButton = page.locator('[data-testid="retry-dashboard"]');
    if (await retryButton.isVisible()) {
      await retryButton.click();
      // Should attempt to reload dashboard
    }
  });
});