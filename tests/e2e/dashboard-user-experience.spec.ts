import { test, expect, Page, Browser } from '@playwright/test';

// Test configuration and setup
test.describe.configure({ mode: 'parallel' });

// Test data
const testUsers = {
  validCouple: {
    email: 'john@testcouple.com',
    password: 'TestPassword123!',
    coupleId: 'couple-test-123',
    partnerNames: ['John', 'Jane'],
  },
  validCoach: {
    email: 'coach@heartconnect.com',
    password: 'CoachPassword123!',
    coachId: 'coach-test-456',
    name: 'Dr. Sarah Johnson',
  },
  adminUser: {
    email: 'admin@heartconnect.com',
    password: 'AdminPassword123!',
    userId: 'admin-test-789',
  },
};

const mockAnalyticsData = {
  communication_scores: [72, 75, 80, 85, 88, 92],
  trust_levels: [68, 72, 78, 82, 85, 88],
  intimacy_levels: [75, 78, 82, 88, 90, 93],
  session_count: 12,
  goal_completion_rate: 75,
};

// Helper functions
async function loginAsCouple(page: Page) {
  await page.goto('/login');
  await page.fill('[data-testid="email-input"]', testUsers.validCouple.email);
  await page.fill('[data-testid="password-input"]', testUsers.validCouple.password);
  await page.click('[data-testid="login-button"]');
  await page.waitForURL('/dashboard');
}

async function loginAsCoach(page: Page) {
  await page.goto('/login');
  await page.fill('[data-testid="email-input"]', testUsers.validCoach.email);
  await page.fill('[data-testid="password-input"]', testUsers.validCoach.password);
  await page.click('[data-testid="login-button"]');
  await page.waitForURL('/coach-dashboard');
}

async function mockAPIResponses(page: Page) {
  // Mock couple data
  await page.route('**/api/couples/**', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: testUsers.validCouple.coupleId,
        partner1_name: testUsers.validCouple.partnerNames[0],
        partner2_name: testUsers.validCouple.partnerNames[1],
        relationship_start: '2023-01-01',
        status: 'active',
      }),
    });
  });

  // Mock analytics data
  await page.route('**/api/analytics/**', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockAnalyticsData),
    });
  });

  // Mock AI insights
  await page.route('**/api/ai/insights/**', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        insights: [
          {
            id: '1',
            type: 'communication',
            title: 'Communication Improvement Trend',
            insight: 'Your communication scores show consistent improvement.',
            priority: 'medium',
            confidence: 0.87,
          },
        ],
      }),
    });
  });
}

test.describe('Dashboard User Experience - Couples Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await mockAPIResponses(page);
  });

  test('should load dashboard with all components within performance budget', async ({ page }) => {
    // Start performance monitoring
    const performanceMetrics: any[] = [];
    page.on('response', response => {
      performanceMetrics.push({
        url: response.url(),
        status: response.status(),
        size: response.headers()['content-length'],
        timing: response.timing(),
      });
    });

    await loginAsCouple(page);

    // Verify dashboard loads within 3 seconds
    const startTime = Date.now();
    await expect(page.locator('[data-testid="couples-dashboard"]')).toBeVisible();
    const loadTime = Date.now() - startTime;
    expect(loadTime).toBeLessThan(3000);

    // Verify all main components are visible
    await expect(page.locator('text=John & Jane')).toBeVisible();
    await expect(page.locator('[data-testid="communication-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="goals-section"]')).toBeVisible();
    await expect(page.locator('[data-testid="ai-insights"]')).toBeVisible();

    // Verify performance metrics
    const totalTransferSize = performanceMetrics.reduce((sum, metric) => 
      sum + (parseInt(metric.size) || 0), 0);
    expect(totalTransferSize).toBeLessThan(2 * 1024 * 1024); // Under 2MB
  });

  test('should display relationship analytics with interactive charts', async ({ page }) => {
    await loginAsCouple(page);

    // Wait for charts to load
    await expect(page.locator('[data-testid="communication-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="trust-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="intimacy-chart"]')).toBeVisible();

    // Test chart interactivity
    const communicationChart = page.locator('[data-testid="communication-chart"]');
    await communicationChart.hover();
    
    // Should show tooltip on hover
    await expect(page.locator('.chart-tooltip')).toBeVisible();

    // Test time range filter
    await page.click('[data-testid="time-filter-6months"]');
    await page.waitForTimeout(500); // Wait for chart update

    // Chart should update with new data range
    await expect(page.locator('[data-testid="communication-chart"]')).toBeVisible();
  });

  test('should handle goal management workflow', async ({ page }) => {
    await loginAsCouple(page);

    // Add new goal
    await page.click('[data-testid="add-goal-button"]');
    
    const goalModal = page.locator('[data-testid="goal-modal"]');
    await expect(goalModal).toBeVisible();

    await page.fill('[data-testid="goal-title-input"]', 'Improve Date Night Frequency');
    await page.fill('[data-testid="goal-description-input"]', 'Schedule weekly date nights');
    await page.selectOption('[data-testid="goal-category-select"]', 'Quality Time');
    await page.click('[data-testid="save-goal-button"]');

    // Goal should appear in dashboard
    await expect(page.locator('text=Improve Date Night Frequency')).toBeVisible();

    // Update goal progress
    const goalProgressSlider = page.locator('[data-testid="goal-progress-slider"]').first();
    await goalProgressSlider.fill('75');

    // Progress should be reflected in the UI
    await expect(page.locator('text=75%')).toBeVisible();

    // Mark goal as complete
    await page.click('[data-testid="complete-goal-button"]').first();
    await expect(page.locator('.goal-completed')).toBeVisible();
  });

  test('should display and interact with AI insights', async ({ page }) => {
    await loginAsCouple(page);

    // Wait for AI insights to load
    await expect(page.locator('[data-testid="ai-insights"]')).toBeVisible();
    await expect(page.locator('text=Communication Improvement Trend')).toBeVisible();

    // Test insight interaction
    const firstInsight = page.locator('[data-testid="ai-insight-card"]').first();
    await firstInsight.click();

    // Expanded insight should show more details
    await expect(page.locator('[data-testid="insight-details"]')).toBeVisible();
    await expect(page.locator('text=87% confidence')).toBeVisible();

    // Test insight action buttons
    await page.click('[data-testid="implement-suggestion-button"]');
    
    const confirmationModal = page.locator('[data-testid="implement-modal"]');
    await expect(confirmationModal).toBeVisible();
    
    await page.click('[data-testid="confirm-implement-button"]');
    await expect(page.locator('text=Suggestion implemented successfully')).toBeVisible();
  });

  test('should handle real-time updates smoothly', async ({ page }) => {
    await loginAsCouple(page);

    // Simulate real-time analytics update
    await page.evaluate(() => {
      const event = new CustomEvent('realtime-update', {
        detail: {
          type: 'analytics_update',
          data: {
            communication_scores: [72, 75, 80, 85, 88, 95],
          },
        },
      });
      window.dispatchEvent(event);
    });

    // Chart should update with new data
    await page.waitForTimeout(1000);
    await expect(page.locator('[data-testid="communication-chart"]')).toBeVisible();

    // Simulate goal progress update
    await page.evaluate(() => {
      const event = new CustomEvent('realtime-update', {
        detail: {
          type: 'goal_progress',
          data: {
            goal_id: 'goal-1',
            progress: 85,
          },
        },
      });
      window.dispatchEvent(event);
    });

    // Goal progress should update
    await expect(page.locator('text=85%')).toBeVisible({ timeout: 2000 });
  });

  test('should be responsive across different screen sizes', async ({ page }) => {
    await loginAsCouple(page);

    // Test desktop view (default)
    await expect(page.locator('[data-testid="desktop-layout"]')).toBeVisible();

    // Test tablet view
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(500);
    await expect(page.locator('[data-testid="tablet-layout"]')).toBeVisible();

    // Navigation should be collapsible
    await page.click('[data-testid="mobile-menu-toggle"]');
    await expect(page.locator('[data-testid="mobile-menu"]')).toBeVisible();

    // Test mobile view
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(500);
    await expect(page.locator('[data-testid="mobile-layout"]')).toBeVisible();

    // Charts should stack vertically on mobile
    const charts = page.locator('[data-testid*="chart"]');
    const chartCount = await charts.count();
    
    for (let i = 0; i < chartCount; i++) {
      await expect(charts.nth(i)).toBeVisible();
    }
  });

  test('should meet accessibility standards', async ({ page }) => {
    await loginAsCouple(page);

    // Test keyboard navigation
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toBeVisible();

    // Test screen reader compatibility
    const mainContent = page.locator('[role="main"]');
    await expect(mainContent).toBeVisible();

    // Test color contrast (simulated)
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const backgroundColor = await button.evaluate(el => 
        window.getComputedStyle(el).backgroundColor
      );
      const color = await button.evaluate(el => 
        window.getComputedStyle(el).color
      );
      
      // Basic contrast check (simplified)
      expect(backgroundColor).not.toBe(color);
    }

    // Test ARIA labels
    const chartElements = page.locator('[data-testid*="chart"]');
    const chartElementCount = await chartElements.count();
    
    for (let i = 0; i < chartElementCount; i++) {
      const chart = chartElements.nth(i);
      const ariaLabel = await chart.getAttribute('aria-label');
      expect(ariaLabel).toBeTruthy();
    }

    // Test focus management in modals
    await page.click('[data-testid="add-goal-button"]');
    const modal = page.locator('[data-testid="goal-modal"]');
    
    // Focus should be trapped in modal
    await page.keyboard.press('Tab');
    const focusedElement = page.locator(':focus');
    const isInsideModal = await focusedElement.evaluate(el => {
      const modal = document.querySelector('[data-testid="goal-modal"]');
      return modal?.contains(el) || false;
    });
    expect(isInsideModal).toBe(true);
  });

  test('should handle error states gracefully', async ({ page }) => {
    // Mock API error
    await page.route('**/api/analytics/**', async route => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Service unavailable' }),
      });
    });

    await loginAsCouple(page);

    // Should show error state for failed components
    await expect(page.locator('[data-testid="analytics-error"]')).toBeVisible();
    await expect(page.locator('text=Unable to load analytics data')).toBeVisible();

    // Retry button should be available
    await page.click('[data-testid="retry-analytics-button"]');
    
    // Loading state should appear
    await expect(page.locator('[data-testid="analytics-loading"]')).toBeVisible();

    // Other components should still work
    await expect(page.locator('text=John & Jane')).toBeVisible();
  });

  test('should handle offline scenarios', async ({ page, context }) => {
    await loginAsCouple(page);

    // Go offline
    await context.setOffline(true);
    
    // Should detect offline state
    await expect(page.locator('[data-testid="offline-indicator"]')).toBeVisible();
    await expect(page.locator('text=You are currently offline')).toBeVisible();

    // Should show cached data
    await expect(page.locator('text=John & Jane')).toBeVisible();

    // Actions should be queued
    await page.click('[data-testid="add-goal-button"]');
    await page.fill('[data-testid="goal-title-input"]', 'Offline Goal');
    await page.click('[data-testid="save-goal-button"]');
    
    await expect(page.locator('text=Changes will be saved when online')).toBeVisible();

    // Go back online
    await context.setOffline(false);
    
    // Should sync queued changes
    await expect(page.locator('[data-testid="sync-indicator"]')).toBeVisible();
    await expect(page.locator('text=Syncing changes...')).toBeVisible();
    
    // Eventually should show success
    await expect(page.locator('text=All changes synced')).toBeVisible({ timeout: 5000 });
  });
});

test.describe('Dashboard User Experience - Coach Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await mockAPIResponses(page);
    
    // Mock coach-specific data
    await page.route('**/api/coaches/**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: testUsers.validCoach.coachId,
          name: testUsers.validCoach.name,
          specializations: ['Communication', 'Trust Building'],
          active_clients: 15,
          performance_metrics: {
            success_rate: 87,
            client_satisfaction: 4.8,
            session_completion_rate: 94,
          },
        }),
      });
    });

    await page.route('**/api/coach-clients/**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'couple-1',
            partner1_name: 'John',
            partner2_name: 'Jane',
            progress_score: 85,
            priority: 'high',
            next_session: '2024-05-27',
          },
          {
            id: 'couple-2',
            partner1_name: 'Mike',
            partner2_name: 'Lisa',
            progress_score: 72,
            priority: 'medium',
            next_session: '2024-05-25',
          },
        ]),
      });
    });
  });

  test('should display coach overview with performance metrics', async ({ page }) => {
    await loginAsCoach(page);

    // Verify coach profile
    await expect(page.locator('text=Dr. Sarah Johnson')).toBeVisible();
    await expect(page.locator('text=15 active clients')).toBeVisible();

    // Verify performance metrics
    await expect(page.locator('text=87%')).toBeVisible(); // Success rate
    await expect(page.locator('text=4.8')).toBeVisible(); // Client satisfaction
    await expect(page.locator('text=94%')).toBeVisible(); // Session completion

    // Verify performance charts
    await expect(page.locator('[data-testid="coach-performance-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="monthly-sessions-chart"]')).toBeVisible();
  });

  test('should manage client list and interactions', async ({ page }) => {
    await loginAsCoach(page);

    // Verify client list
    await expect(page.locator('text=John & Jane')).toBeVisible();
    await expect(page.locator('text=Mike & Lisa')).toBeVisible();

    // Test client filtering
    await page.selectOption('[data-testid="client-filter"]', 'high-priority');
    await expect(page.locator('text=John & Jane')).toBeVisible();
    await expect(page.locator('text=Mike & Lisa')).not.toBeVisible();

    // Reset filter
    await page.selectOption('[data-testid="client-filter"]', 'all');

    // Test client quick actions
    await page.click('[data-testid="client-quick-actions"]');
    const actionMenu = page.locator('[data-testid="client-action-menu"]');
    await expect(actionMenu).toBeVisible();
    await expect(page.locator('text=Schedule Session')).toBeVisible();
    await expect(page.locator('text=Send Message')).toBeVisible();

    // Test session scheduling
    await page.click('text=Schedule Session');
    const scheduleModal = page.locator('[data-testid="schedule-session-modal"]');
    await expect(scheduleModal).toBeVisible();
    
    await page.fill('[data-testid="session-date"]', '2024-06-01');
    await page.fill('[data-testid="session-time"]', '14:00');
    await page.click('[data-testid="schedule-confirm"]');
    
    await expect(page.locator('text=Session scheduled successfully')).toBeVisible();
  });

  test('should display and create AI recommendations', async ({ page }) => {
    // Mock AI recommendations
    await page.route('**/api/ai/coach-recommendations/**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'rec-1',
            couple_id: 'couple-1',
            type: 'intervention',
            priority: 'high',
            title: 'Consider Trust Building Workshop',
            description: 'Based on recent communication patterns.',
            confidence_score: 0.87,
          },
        ]),
      });
    });

    await loginAsCoach(page);

    // Verify AI recommendations section
    await expect(page.locator('[data-testid="ai-recommendations"]')).toBeVisible();
    await expect(page.locator('text=Consider Trust Building Workshop')).toBeVisible();
    await expect(page.locator('text=87% confidence')).toBeVisible();

    // Test recommendation implementation
    await page.click('[data-testid="implement-recommendation"]');
    const implementModal = page.locator('[data-testid="implement-modal"]');
    await expect(implementModal).toBeVisible();
    
    await page.click('[data-testid="confirm-implementation"]');
    await expect(page.locator('text=Recommendation implemented')).toBeVisible();
  });

  test('should handle calendar and session management', async ({ page }) => {
    await loginAsCoach(page);

    // Switch to calendar view
    await page.click('[data-testid="calendar-view-toggle"]');
    await expect(page.locator('[data-testid="sessions-calendar"]')).toBeVisible();

    // Test calendar navigation
    await page.click('[data-testid="calendar-next-month"]');
    await expect(page.locator('text=June 2024')).toBeVisible();

    await page.click('[data-testid="calendar-prev-month"]');
    await expect(page.locator('text=May 2024')).toBeVisible();

    // Test session creation from calendar
    await page.click('[data-testid="calendar-day-15"]');
    const quickSchedule = page.locator('[data-testid="quick-schedule-popup"]');
    await expect(quickSchedule).toBeVisible();
    
    await page.selectOption('[data-testid="select-client"]', 'couple-1');
    await page.fill('[data-testid="session-time"]', '10:00');
    await page.click('[data-testid="quick-schedule-save"]');
    
    // Session should appear on calendar
    await expect(page.locator('[data-testid="session-event"]')).toBeVisible();
  });

  test('should handle real-time client notifications', async ({ page }) => {
    await loginAsCoach(page);

    // Simulate urgent client notification
    await page.evaluate(() => {
      const event = new CustomEvent('realtime-update', {
        detail: {
          type: 'urgent_client_update',
          data: {
            couple_id: 'couple-1',
            priority: 'urgent',
            message: 'Client requested emergency session',
          },
        },
      });
      window.dispatchEvent(event);
    });

    // Urgent notification should appear
    await expect(page.locator('[data-testid="urgent-notification"]')).toBeVisible();
    await expect(page.locator('text=Client requested emergency session')).toBeVisible();

    // Test notification interaction
    await page.click('[data-testid="view-urgent-client"]');
    await expect(page.locator('[data-testid="client-detail-modal"]')).toBeVisible();

    // Test quick response
    await page.click('[data-testid="quick-response-button"]');
    await page.fill('[data-testid="response-message"]', 'I can schedule an emergency session today at 3 PM');
    await page.click('[data-testid="send-response"]');
    
    await expect(page.locator('text=Response sent successfully')).toBeVisible();
  });
});

test.describe('Performance and Load Testing', () => {
  test('should handle multiple dashboard instances efficiently', async ({ browser }) => {
    const contexts = [];
    const pages = [];

    try {
      // Create 5 concurrent dashboard instances
      for (let i = 0; i < 5; i++) {
        const context = await browser.newContext();
        const page = await context.newPage();
        contexts.push(context);
        pages.push(page);
      }

      const startTime = Date.now();

      // Login to all dashboards concurrently
      const loginPromises = pages.map(async (page, index) => {
        await mockAPIResponses(page);
        await loginAsCouple(page);
        return page;
      });

      await Promise.all(loginPromises);

      const loadTime = Date.now() - startTime;
      expect(loadTime).toBeLessThan(10000); // Under 10 seconds for 5 concurrent loads

      // Verify all dashboards loaded correctly
      for (const page of pages) {
        await expect(page.locator('text=John & Jane')).toBeVisible();
      }

    } finally {
      // Cleanup
      for (const context of contexts) {
        await context.close();
      }
    }
  });

  test('should maintain performance with high-frequency updates', async ({ page }) => {
    await mockAPIResponses(page);
    await loginAsCouple(page);

    const startTime = Date.now();

    // Simulate 50 rapid real-time updates
    for (let i = 0; i < 50; i++) {
      await page.evaluate((updateIndex) => {
        const event = new CustomEvent('realtime-update', {
          detail: {
            type: 'analytics_update',
            data: {
              communication_scores: [72, 75, 80, 85, 88 + updateIndex % 10],
              timestamp: Date.now(),
            },
          },
        });
        window.dispatchEvent(event);
      }, i);
    }

    const updateTime = Date.now() - startTime;
    expect(updateTime).toBeLessThan(5000); // Under 5 seconds for 50 updates

    // Dashboard should still be responsive
    await page.click('[data-testid="add-goal-button"]');
    await expect(page.locator('[data-testid="goal-modal"]')).toBeVisible();
  });

  test('should handle large datasets without performance degradation', async ({ page }) => {
    // Mock large dataset
    const largeDataset = {
      communication_scores: Array(1000).fill(0).map((_, i) => 70 + (i % 30)),
      trust_levels: Array(1000).fill(0).map((_, i) => 65 + (i % 35)),
      dates: Array(1000).fill(0).map((_, i) => `2024-${String(i % 12 + 1).padStart(2, '0')}-${String(i % 28 + 1).padStart(2, '0')}`),
    };

    await page.route('**/api/analytics/**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(largeDataset),
      });
    });

    const startTime = Date.now();
    await loginAsCouple(page);

    // Should still load within acceptable time
    await expect(page.locator('[data-testid="communication-chart"]')).toBeVisible();
    const loadTime = Date.now() - startTime;
    expect(loadTime).toBeLessThan(5000); // Under 5 seconds even with large dataset

    // Charts should be interactive
    await page.hover('[data-testid="communication-chart"]');
    await expect(page.locator('.chart-tooltip')).toBeVisible();
  });
});

test.describe('Security and Privacy E2E', () => {
  test('should protect against XSS attacks in user inputs', async ({ page }) => {
    await mockAPIResponses(page);
    await loginAsCouple(page);

    // Try to inject script in goal input
    await page.click('[data-testid="add-goal-button"]');
    const maliciousInput = '<script>alert("XSS")</script>';
    await page.fill('[data-testid="goal-title-input"]', maliciousInput);
    await page.click('[data-testid="save-goal-button"]');

    // Script should be escaped, not executed
    await expect(page.locator('text=&lt;script&gt;alert("XSS")&lt;/script&gt;')).toBeVisible();
    
    // No alert should have appeared
    const dialogs: string[] = [];
    page.on('dialog', dialog => {
      dialogs.push(dialog.message());
      dialog.accept();
    });
    
    expect(dialogs).toHaveLength(0);
  });

  test('should implement proper session management', async ({ page, context }) => {
    await mockAPIResponses(page);
    await loginAsCouple(page);

    // Should be logged in
    await expect(page.locator('text=John & Jane')).toBeVisible();

    // Clear session cookies
    await context.clearCookies();

    // Reload page - should redirect to login
    await page.reload();
    await expect(page.locator('[data-testid="login-form"]')).toBeVisible();
  });

  test('should handle concurrent sessions appropriately', async ({ browser }) => {
    const context1 = await browser.newContext();
    const context2 = await browser.newContext();
    const page1 = await context1.newPage();
    const page2 = await context2.newPage();

    try {
      await mockAPIResponses(page1);
      await mockAPIResponses(page2);

      // Login with same user in two different contexts
      await loginAsCouple(page1);
      await loginAsCouple(page2);

      // Both should initially work
      await expect(page1.locator('text=John & Jane')).toBeVisible();
      await expect(page2.locator('text=John & Jane')).toBeVisible();

      // Simulate concurrent session detection
      await page1.evaluate(() => {
        const event = new CustomEvent('concurrent-session-detected');
        window.dispatchEvent(event);
      });

      // Should show warning about concurrent session
      await expect(page1.locator('text=Another session detected')).toBeVisible();

    } finally {
      await context1.close();
      await context2.close();
    }
  });
});

test.describe('Accessibility E2E Tests', () => {
  test('should be navigable using only keyboard', async ({ page }) => {
    await mockAPIResponses(page);
    await loginAsCouple(page);

    // Test tab navigation
    await page.keyboard.press('Tab');
    let focusedElement = page.locator(':focus');
    await expect(focusedElement).toBeVisible();

    // Navigate through all interactive elements
    const tabPresses = 10;
    for (let i = 0; i < tabPresses; i++) {
      await page.keyboard.press('Tab');
      focusedElement = page.locator(':focus');
      await expect(focusedElement).toBeVisible();
    }

    // Test modal keyboard navigation
    await page.keyboard.press('Enter'); // Should open modal if focused on button
    
    // Focus should be trapped in modal when opened
    const modal = page.locator('[data-testid="goal-modal"]');
    if (await modal.isVisible()) {
      await page.keyboard.press('Tab');
      const modalFocus = page.locator(':focus');
      const isInModal = await modalFocus.evaluate(el => {
        const modal = document.querySelector('[data-testid="goal-modal"]');
        return modal?.contains(el) || false;
      });
      expect(isInModal).toBe(true);
    }
  });

  test('should work with screen reader simulation', async ({ page }) => {
    await mockAPIResponses(page);
    await loginAsCouple(page);

    // Check for proper ARIA labels
    const charts = page.locator('[data-testid*="chart"]');
    const chartCount = await charts.count();
    
    for (let i = 0; i < chartCount; i++) {
      const chart = charts.nth(i);
      const ariaLabel = await chart.getAttribute('aria-label');
      expect(ariaLabel).toBeTruthy();
      expect(ariaLabel).toContain('chart');
    }

    // Check for proper heading structure
    const headings = page.locator('h1, h2, h3, h4, h5, h6');
    const headingCount = await headings.count();
    expect(headingCount).toBeGreaterThan(0);

    // First heading should be h1
    const firstHeading = headings.first();
    const tagName = await firstHeading.evaluate(el => el.tagName.toLowerCase());
    expect(tagName).toBe('h1');

    // Check for proper form labels
    const inputs = page.locator('input, select, textarea');
    const inputCount = await inputs.count();
    
    for (let i = 0; i < inputCount; i++) {
      const input = inputs.nth(i);
      const hasLabel = await input.evaluate(el => {
        const id = el.getAttribute('id');
        const ariaLabel = el.getAttribute('aria-label');
        const ariaLabelledby = el.getAttribute('aria-labelledby');
        const label = id ? document.querySelector(`label[for="${id}"]`) : null;
        
        return !!(label || ariaLabel || ariaLabelledby);
      });
      
      expect(hasLabel).toBe(true);
    }
  });

  test('should maintain focus management in dynamic content', async ({ page }) => {
    await mockAPIResponses(page);
    await loginAsCouple(page);

    // Open modal and check focus
    await page.click('[data-testid="add-goal-button"]');
    const modal = page.locator('[data-testid="goal-modal"]');
    await expect(modal).toBeVisible();

    // Focus should be on first focusable element in modal
    const focusedElement = page.locator(':focus');
    const isInModal = await focusedElement.evaluate(el => {
      const modal = document.querySelector('[data-testid="goal-modal"]');
      return modal?.contains(el) || false;
    });
    expect(isInModal).toBe(true);

    // Close modal and check focus return
    await page.keyboard.press('Escape');
    await expect(modal).not.toBeVisible();

    // Focus should return to trigger button
    const returnedFocus = page.locator(':focus');
    const buttonText = await returnedFocus.textContent();
    expect(buttonText).toContain('Add Goal');
  });
});