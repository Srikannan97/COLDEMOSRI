import { test, expect, Page } from '@playwright/test';

// Advanced Dashboard Comprehensive Test Suite
// Test Coverage: TC800-TC810 (11 test cases)
// Supporting Feature: Dashboard Systems, Analytics, Personalization

class DashboardTestUtils {
  static async takeScreenshot(page: Page, name: string): Promise<void> {
    await page.screenshot({ path: `test-results/dashboard-${name}-${Date.now()}.png`, fullPage: true });
  }

  static async simulateRealTimeUpdate(page: Page, updateType: string, data: any): Promise<void> {
    await page.evaluate((args) => {
      window.dispatchEvent(new CustomEvent('dashboard-real-time-update', {
        detail: { type: args.updateType, data: args.data }
      }));
    }, { updateType, data });
  }

  static async dragAndDropWidget(page: Page, sourceSelector: string, targetSelector: string): Promise<void> {
    await page.dragAndDrop(sourceSelector, targetSelector);
    await page.waitForTimeout(1000); // Wait for drag animation
  }

  static async mockDashboardData(page: Page): Promise<void> {
    await page.evaluate(() => {
      window.mockDashboardData = {
        matches: { count: 15, new: 3, pending: 2 },
        messages: { unread: 8, total: 127 },
        sessions: { upcoming: 2, completed: 12 },
        profile: { views: 89, completeness: 92 }
      };
    });
  }
}

test.describe('Advanced Dashboard - Comprehensive Test Suite', () => {
  test.beforeEach(async ({ page }) => {
    await DashboardTestUtils.mockDashboardData(page);
    await page.goto('/');
    await page.fill('[data-testid="email-input"]', 'individual@test.com');
    await page.fill('[data-testid="password-input"]', 'NewSecureP@ssw0rd456!');
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard/couple');
    await DashboardTestUtils.takeScreenshot(page, 'setup-complete');
  });

  // TC800: Personalized Dashboard Layout and Customization
  test('TC800: Customize dashboard layout with drag-and-drop widgets', async ({ page }) => {
    await page.goto('/dashboard/customize');
    
    // Enter dashboard edit mode
    await page.click('[data-testid="edit-dashboard-layout"]');
    await expect(page.locator('[data-testid="dashboard-edit-mode"]')).toBeVisible();
    
    // Available widgets panel
    await expect(page.locator('[data-testid="available-widgets"]')).toBeVisible();
    await expect(page.locator('[data-testid="widget-library"]')).toBeVisible();
    
    // Default dashboard widgets
    await expect(page.locator('[data-testid="matches-widget"]')).toBeVisible();
    await expect(page.locator('[data-testid="messages-widget"]')).toBeVisible();
    await expect(page.locator('[data-testid="profile-stats-widget"]')).toBeVisible();
    
    // Add new widgets from library
    await page.dragAndDrop('[data-testid="upcoming-sessions-widget-library"]', '[data-testid="dashboard-grid"]');
    await page.dragAndDrop('[data-testid="activity-feed-widget-library"]', '[data-testid="dashboard-grid"]');
    await page.dragAndDrop('[data-testid="compatibility-insights-widget-library"]', '[data-testid="dashboard-grid"]');
    
    await expect(page.locator('[data-testid="upcoming-sessions-widget"]')).toBeVisible();
    await expect(page.locator('[data-testid="activity-feed-widget"]')).toBeVisible();
    await expect(page.locator('[data-testid="compatibility-insights-widget"]')).toBeVisible();
    
    // Rearrange existing widgets
    await DashboardTestUtils.dragAndDropWidget(page, '[data-testid="messages-widget"]', '[data-testid="grid-position-top-right"]');
    await DashboardTestUtils.dragAndDropWidget(page, '[data-testid="matches-widget"]', '[data-testid="grid-position-top-left"]');
    
    // Resize widgets
    await page.hover('[data-testid="profile-stats-widget"]');
    await page.dragAndDrop('[data-testid="widget-resize-handle"]', '[data-testid="resize-target-large"]');
    await expect(page.locator('[data-testid="profile-stats-widget"]')).toHaveClass(/widget-large/);
    
    // Configure widget settings
    await page.click('[data-testid="configure-matches-widget"]');
    await expect(page.locator('[data-testid="widget-settings-modal"]')).toBeVisible();
    
    await page.selectOption('[data-testid="matches-display-count"]', '10');
    await page.check('[data-testid="show-compatibility-scores"]');
    await page.check('[data-testid="show-last-active"]');
    await page.selectOption('[data-testid="sorting-preference"]', 'compatibility-desc');
    
    await page.click('[data-testid="save-widget-settings"]');
    await expect(page.locator('[data-testid="widget-settings-saved"]')).toBeVisible();
    
    // Save dashboard layout
    await page.click('[data-testid="save-dashboard-layout"]');
    await expect(page.locator('[data-testid="layout-saved-success"]')).toBeVisible();
    
    // Exit edit mode and verify changes
    await page.click('[data-testid="exit-edit-mode"]');
    await expect(page.locator('[data-testid="dashboard-edit-mode"]')).not.toBeVisible();
    
    // Verify widget positions and configurations
    await expect(page.locator('[data-testid="matches-widget"]')).toBeVisible();
    await expect(page.locator('[data-testid="compatibility-scores"]')).toBeVisible();
    
    // Create multiple dashboard layouts
    await page.click('[data-testid="dashboard-layout-manager"]');
    
    // Save current layout as "Work Focus"
    await page.click('[data-testid="save-current-layout"]');
    await page.fill('[data-testid="layout-name"]', 'Work Focus');
    await page.fill('[data-testid="layout-description"]', 'Focused on coaching sessions and professional activities');
    await page.click('[data-testid="confirm-save-layout"]');
    
    // Create "Social Focus" layout
    await page.click('[data-testid="create-new-layout"]');
    await page.fill('[data-testid="new-layout-name"]', 'Social Focus');
    
    // Add social-focused widgets
    await page.click('[data-testid="edit-new-layout"]');
    await page.dragAndDrop('[data-testid="social-activity-widget-library"]', '[data-testid="dashboard-grid"]');
    await page.dragAndDrop('[data-testid="community-feed-widget-library"]', '[data-testid="dashboard-grid"]');
    await page.dragAndDrop('[data-testid="events-widget-library"]', '[data-testid="dashboard-grid"]');
    
    await page.click('[data-testid="save-social-layout"]');
    
    // Switch between layouts
    await page.selectOption('[data-testid="layout-selector"]', 'Social Focus');
    await expect(page.locator('[data-testid="social-activity-widget"]')).toBeVisible();
    await expect(page.locator('[data-testid="community-feed-widget"]')).toBeVisible();
    
    await page.selectOption('[data-testid="layout-selector"]', 'Work Focus');
    await expect(page.locator('[data-testid="upcoming-sessions-widget"]')).toBeVisible();
    
    await DashboardTestUtils.takeScreenshot(page, 'customized-dashboard-layout');
  });

  // TC801: Real-time Dashboard Updates and Notifications
  test('TC801: Real-time dashboard updates and notification system', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Enable real-time updates
    await page.click('[data-testid="enable-real-time-updates"]');
    await expect(page.locator('[data-testid="real-time-indicator"]')).toBeVisible();
    await expect(page.locator('[data-testid="connection-status"]')).toContainText('Connected');
    
    // Simulate new match notification
    await DashboardTestUtils.simulateRealTimeUpdate(page, 'new_match', {
      matchId: 'match_789',
      name: 'Emma Wilson',
      compatibilityScore: 91,
      profileImage: 'https://example.com/emma.jpg'
    });
    
    await page.waitForTimeout(1000);
    await expect(page.locator('[data-testid="new-match-notification"]')).toBeVisible();
    await expect(page.locator('[data-testid="notification-content"]')).toContainText('Emma Wilson');
    await expect(page.locator('[data-testid="compatibility-score"]')).toContainText('91%');
    
    // Update matches widget in real-time
    await expect(page.locator('[data-testid="matches-count"]')).toContainText('16'); // Increased from 15
    await expect(page.locator('[data-testid="new-matches-indicator"]')).toBeVisible();
    
    // Simulate new message notification
    await DashboardTestUtils.simulateRealTimeUpdate(page, 'new_message', {
      senderId: 'user_456',
      senderName: 'Alex Johnson',
      message: 'Hi! I loved reading about your hiking adventures.',
      timestamp: Date.now()
    });
    
    await page.waitForTimeout(1000);
    await expect(page.locator('[data-testid="new-message-notification"]')).toBeVisible();
    await expect(page.locator('[data-testid="message-preview"]')).toContainText('Alex Johnson');
    
    // Update messages widget
    await expect(page.locator('[data-testid="unread-messages-count"]')).toContainText('9'); // Increased from 8
    
    // Notification center
    await page.click('[data-testid="notification-center"]');
    await expect(page.locator('[data-testid="notification-history"]')).toBeVisible();
    await expect(page.locator('[data-testid="recent-notifications"]')).toBeVisible();
    
    // Filter notifications
    await page.selectOption('[data-testid="notification-filter"]', 'matches-only');
    await expect(page.locator('[data-testid="filtered-notifications"]')).toBeVisible();
    
    // Notification preferences
    await page.click('[data-testid="notification-settings"]');
    
    // Configure notification types
    await page.check('[data-testid="enable-match-notifications"]');
    await page.check('[data-testid="enable-message-notifications"]');
    await page.check('[data-testid="enable-session-reminders"]');
    await page.uncheck('[data-testid="enable-marketing-notifications"]');
    
    // Notification delivery methods
    await page.check('[data-testid="browser-notifications"]');
    await page.check('[data-testid="email-notifications"]');
    await page.uncheck('[data-testid="sms-notifications"]');
    
    // Quiet hours
    await page.check('[data-testid="enable-quiet-hours"]');
    await page.fill('[data-testid="quiet-hours-start"]', '22:00');
    await page.fill('[data-testid="quiet-hours-end"]', '07:00');
    
    await page.click('[data-testid="save-notification-preferences"]');
    await expect(page.locator('[data-testid="preferences-saved"]')).toBeVisible();
    
    // Test notification actions
    await page.click('[data-testid="notification-new-match"]');
    await page.click('[data-testid="notification-action-view-profile"]');
    await expect(page.locator('[data-testid="match-profile-modal"]')).toBeVisible();
    
    await page.click('[data-testid="close-profile-modal"]');
    
    // Mark notifications as read
    await page.click('[data-testid="mark-all-notifications-read"]');
    await expect(page.locator('[data-testid="all-notifications-read"]')).toBeVisible();
    
    await DashboardTestUtils.takeScreenshot(page, 'real-time-dashboard-updates');
  });

  // TC802: Multi-User Dashboard (Couple Dashboard)
  test('TC802: Couple dashboard with shared and individual sections', async ({ page }) => {
    await page.goto('/dashboard/couple');
    
    // Couple dashboard main view
    await expect(page.locator('[data-testid="couple-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="partner-1-section"]')).toBeVisible();
    await expect(page.locator('[data-testid="partner-2-section"]')).toBeVisible();
    await expect(page.locator('[data-testid="shared-section"]')).toBeVisible();
    
    // Individual partner sections
    await expect(page.locator('[data-testid="partner-1-name"]')).toContainText('Jane');
    await expect(page.locator('[data-testid="partner-2-name"]')).toContainText('Michael');
    
    // Partner 1 individual metrics
    await expect(page.locator('[data-testid="partner-1-profile-views"]')).toBeVisible();
    await expect(page.locator('[data-testid="partner-1-individual-matches"]')).toBeVisible();
    await expect(page.locator('[data-testid="partner-1-messages"]')).toBeVisible();
    
    // Partner 2 individual metrics
    await expect(page.locator('[data-testid="partner-2-profile-views"]')).toBeVisible();
    await expect(page.locator('[data-testid="partner-2-individual-matches"]')).toBeVisible();
    await expect(page.locator('[data-testid="partner-2-messages"]')).toBeVisible();
    
    // Shared couple metrics
    await expect(page.locator('[data-testid="couple-profile-views"]')).toBeVisible();
    await expect(page.locator('[data-testid="couple-matches"]')).toBeVisible();
    await expect(page.locator('[data-testid="shared-conversations"]')).toBeVisible();
    
    // Relationship health dashboard
    await page.click('[data-testid="relationship-health-widget"]');
    await expect(page.locator('[data-testid="relationship-health-score"]')).toContainText(/\d+%/);
    await expect(page.locator('[data-testid="compatibility-factors"]')).toBeVisible();
    await expect(page.locator('[data-testid="growth-areas"]')).toBeVisible();
    
    // Joint activities and goals
    await expect(page.locator('[data-testid="shared-goals-widget"]')).toBeVisible();
    await expect(page.locator('[data-testid="upcoming-couple-sessions"]')).toBeVisible();
    await expect(page.locator('[data-testid="relationship-milestones"]')).toBeVisible();
    
    // Switch to individual partner view
    await page.click('[data-testid="switch-to-partner-1-view"]');
    await expect(page.locator('[data-testid="individual-partner-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="partner-specific-widgets"]')).toBeVisible();
    
    // Partner 1 individual widgets
    await expect(page.locator('[data-testid="individual-coaching-sessions"]')).toBeVisible();
    await expect(page.locator('[data-testid="personal-growth-tracker"]')).toBeVisible();
    await expect(page.locator('[data-testid="individual-preferences"]')).toBeVisible();
    
    // Communication between partners
    await page.click('[data-testid="partner-communication-widget"]');
    await expect(page.locator('[data-testid="partner-chat"]')).toBeVisible();
    
    // Send message to partner
    await page.fill('[data-testid="partner-message-input"]', 'Hey honey, how was your coaching session today?');
    await page.click('[data-testid="send-partner-message"]');
    await expect(page.locator('[data-testid="message-sent"]')).toBeVisible();
    
    // Shared calendar view
    await page.click('[data-testid="shared-calendar-widget"]');
    await expect(page.locator('[data-testid="couple-calendar"]')).toBeVisible();
    await expect(page.locator('[data-testid="joint-sessions"]')).toBeVisible();
    await expect(page.locator('[data-testid="individual-sessions"]')).toBeVisible();
    await expect(page.locator('[data-testid="date-nights"]')).toBeVisible();
    
    // Privacy controls for couple dashboard
    await page.click('[data-testid="couple-privacy-settings"]');
    
    // Individual privacy settings
    await page.selectOption('[data-testid="partner-1-visibility"]', 'partner-only');
    await page.selectOption('[data-testid="partner-2-visibility"]', 'partner-only');
    
    // Shared information controls
    await page.check('[data-testid="show-combined-stats"]');
    await page.uncheck('[data-testid="show-individual-activity"]');
    await page.check('[data-testid="sync-preferences"]');
    
    await page.click('[data-testid="save-couple-privacy"]');
    await expect(page.locator('[data-testid="couple-privacy-saved"]')).toBeVisible();
    
    // Partner permissions management
    await page.click('[data-testid="partner-permissions"]');
    
    // Set what each partner can access
    await page.check('[data-testid="partner-1-can-edit-shared-profile"]');
    await page.check('[data-testid="partner-1-can-view-messages"]');
    await page.uncheck('[data-testid="partner-1-can-book-sessions"]');
    
    await page.check('[data-testid="partner-2-can-edit-shared-profile"]');
    await page.uncheck('[data-testid="partner-2-can-view-messages"]');
    await page.check('[data-testid="partner-2-can-book-sessions"]');
    
    await page.click('[data-testid="save-partner-permissions"]');
    await expect(page.locator('[data-testid="permissions-updated"]')).toBeVisible();
    
    await DashboardTestUtils.takeScreenshot(page, 'couple-dashboard-complete');
  });

  // TC803: Dashboard Analytics and Performance Metrics
  test('TC803: Comprehensive dashboard analytics and insights', async ({ page }) => {
    await page.goto('/dashboard/analytics');
    
    // Analytics overview
    await expect(page.locator('[data-testid="analytics-overview"]')).toBeVisible();
    await expect(page.locator('[data-testid="key-metrics-summary"]')).toBeVisible();
    
    // Profile performance analytics
    await page.click('[data-testid="profile-performance-tab"]');
    
    // Profile views over time
    await expect(page.locator('[data-testid="profile-views-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="total-profile-views"]')).toContainText(/\d+/);
    await expect(page.locator('[data-testid="unique-viewers"]')).toBeVisible();
    
    // Profile completeness impact
    await expect(page.locator('[data-testid="completeness-impact-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="completeness-vs-views-correlation"]')).toBeVisible();
    
    // Photo performance
    await expect(page.locator('[data-testid="photo-performance"]')).toBeVisible();
    await expect(page.locator('[data-testid="most-viewed-photo"]')).toBeVisible();
    await expect(page.locator('[data-testid="photo-engagement-rates"]')).toBeVisible();
    
    // Matching analytics
    await page.click('[data-testid="matching-analytics-tab"]');
    
    // Match success rates
    await expect(page.locator('[data-testid="match-success-rate"]')).toContainText(/\d+%/);
    await expect(page.locator('[data-testid="mutual-match-rate"]')).toContainText(/\d+%/);
    await expect(page.locator('[data-testid="conversation-start-rate"]')).toContainText(/\d+%/);
    
    // Compatibility score distribution
    await expect(page.locator('[data-testid="compatibility-distribution-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="average-compatibility-score"]')).toContainText(/\d+%/);
    
    // Matching algorithm performance
    await expect(page.locator('[data-testid="algorithm-accuracy"]')).toBeVisible();
    await expect(page.locator('[data-testid="recommendation-relevance"]')).toContainText(/\d+%/);
    
    // Communication analytics
    await page.click('[data-testid="communication-analytics-tab"]');
    
    // Message statistics
    await expect(page.locator('[data-testid="messages-sent-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="response-time-average"]')).toBeVisible();
    await expect(page.locator('[data-testid="conversation-length-average"]')).toBeVisible();
    
    // Communication patterns
    await expect(page.locator('[data-testid="peak-messaging-times"]')).toBeVisible();
    await expect(page.locator('[data-testid="communication-frequency"]')).toBeVisible();
    
    // Engagement quality metrics
    await expect(page.locator('[data-testid="engagement-quality-score"]')).toContainText(/\d+%/);
    await expect(page.locator('[data-testid="meaningful-conversation-rate"]')).toBeVisible();
    
    // Time period filtering
    await page.selectOption('[data-testid="analytics-time-period"]', 'last-6-months');
    await page.click('[data-testid="apply-time-filter"]');
    
    // Verify charts update with new time period
    await expect(page.locator('[data-testid="updated-chart-data"]')).toBeVisible();
    
    // Comparative analytics
    await page.click('[data-testid="comparative-analytics-tab"]');
    
    // Performance vs. similar profiles
    await expect(page.locator('[data-testid="peer-comparison-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="percentile-ranking"]')).toContainText(/\d+th percentile/);
    
    // Industry benchmarks
    await expect(page.locator('[data-testid="industry-benchmarks"]')).toBeVisible();
    await expect(page.locator('[data-testid="benchmark-comparison"]')).toBeVisible();
    
    // Goal tracking
    await page.click('[data-testid="goal-tracking-tab"]');
    
    // Current goals progress
    await expect(page.locator('[data-testid="active-goals"]')).toBeVisible();
    await expect(page.locator('[data-testid="goal-progress-bars"]')).toBeVisible();
    
    // Add new goal
    await page.click('[data-testid="add-new-goal"]');
    await page.selectOption('[data-testid="goal-type"]', 'increase-mutual-matches');
    await page.fill('[data-testid="goal-target"]', '10');
    await page.selectOption('[data-testid="goal-timeframe"]', '30-days');
    await page.click('[data-testid="save-new-goal"]');
    
    await expect(page.locator('[data-testid="goal-added-successfully"]')).toBeVisible();
    
    // Export analytics report
    await page.click('[data-testid="export-analytics-report"]');
    await page.selectOption('[data-testid="report-type"]', 'comprehensive');
    await page.selectOption('[data-testid="report-format"]', 'pdf');
    await page.check('[data-testid="include-charts"]');
    await page.check('[data-testid="include-recommendations"]');
    
    await page.click('[data-testid="generate-analytics-report"]');
    await page.waitForSelector('[data-testid="report-ready"]', { timeout: 10000 });
    await expect(page.locator('[data-testid="download-report"]')).toBeVisible();
    
    await DashboardTestUtils.takeScreenshot(page, 'dashboard-analytics-complete');
  });

  // TC804: Quick Actions and Shortcuts Dashboard
  test('TC804: Quick actions and keyboard shortcuts functionality', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Quick actions panel
    await expect(page.locator('[data-testid="quick-actions-panel"]')).toBeVisible();
    
    // Default quick actions
    await expect(page.locator('[data-testid="quick-action-view-matches"]')).toBeVisible();
    await expect(page.locator('[data-testid="quick-action-send-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="quick-action-book-session"]')).toBeVisible();
    await expect(page.locator('[data-testid="quick-action-edit-profile"]')).toBeVisible();
    
    // Test quick action - View Matches
    await page.click('[data-testid="quick-action-view-matches"]');
    await expect(page.locator('[data-testid="matches-modal"]')).toBeVisible();
    await expect(page.locator('[data-testid="quick-matches-list"]')).toBeVisible();
    
    // Quick like/pass from modal
    await page.click('[data-testid="quick-like-first-match"]');
    await expect(page.locator('[data-testid="match-liked"]')).toBeVisible();
    
    await page.click('[data-testid="close-matches-modal"]');
    
    // Test quick action - Send Message
    await page.click('[data-testid="quick-action-send-message"]');
    await expect(page.locator('[data-testid="quick-message-modal"]')).toBeVisible();
    
    // Select recipient
    await page.click('[data-testid="select-message-recipient"]');
    await page.click('[data-testid="recipient-alex-johnson"]');
    
    // Send quick message
    await page.fill('[data-testid="quick-message-text"]', 'Hi! How was your day?');
    await page.click('[data-testid="send-quick-message"]');
    await expect(page.locator('[data-testid="quick-message-sent"]')).toBeVisible();
    
    await page.click('[data-testid="close-message-modal"]');
    
    // Customize quick actions
    await page.click('[data-testid="customize-quick-actions"]');
    await expect(page.locator('[data-testid="quick-actions-customization"]')).toBeVisible();
    
    // Add new quick action
    await page.click('[data-testid="add-quick-action"]');
    await page.selectOption('[data-testid="new-quick-action-type"]', 'view-calendar');
    await page.fill('[data-testid="quick-action-label"]', 'My Calendar');
    await page.selectOption('[data-testid="quick-action-icon"]', 'calendar');
    await page.click('[data-testid="save-quick-action"]');
    
    // Reorder quick actions
    await DashboardTestUtils.dragAndDropWidget(page, '[data-testid="quick-action-book-session"]', '[data-testid="quick-actions-position-1"]');
    
    // Remove quick action
    await page.click('[data-testid="remove-quick-action-edit-profile"]');
    await page.click('[data-testid="confirm-remove-action"]');
    
    await page.click('[data-testid="save-quick-actions-customization"]');
    await expect(page.locator('[data-testid="quick-actions-updated"]')).toBeVisible();
    
    // Keyboard shortcuts
    await page.click('[data-testid="keyboard-shortcuts-help"]');
    await expect(page.locator('[data-testid="shortcuts-help-modal"]')).toBeVisible();
    
    // Test keyboard shortcuts
    await page.click('[data-testid="close-shortcuts-help"]');
    
    // Alt+M for matches
    await page.keyboard.press('Alt+M');
    await expect(page.locator('[data-testid="matches-modal"]')).toBeVisible();
    await page.keyboard.press('Escape');
    
    // Alt+N for new message
    await page.keyboard.press('Alt+N');
    await expect(page.locator('[data-testid="quick-message-modal"]')).toBeVisible();
    await page.keyboard.press('Escape');
    
    // Alt+P for profile
    await page.keyboard.press('Alt+P');
    await page.waitForURL('/profile/edit');
    await page.goBack();
    
    // Search functionality with keyboard
    await page.keyboard.press('Control+K'); // Global search
    await expect(page.locator('[data-testid="global-search-modal"]')).toBeVisible();
    
    await page.fill('[data-testid="global-search-input"]', 'Alex Johnson');
    await page.waitForTimeout(1000); // Wait for search results
    await expect(page.locator('[data-testid="search-results"]')).toBeVisible();
    
    // Navigate search results with arrow keys
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('[data-testid="search-result-selected"]')).toBeVisible();
    
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-testid="user-profile-modal"]')).toBeVisible();
    
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape'); // Close search modal
    
    // Command palette
    await page.keyboard.press('Control+Shift+P');
    await expect(page.locator('[data-testid="command-palette"]')).toBeVisible();
    
    await page.fill('[data-testid="command-search"]', 'book session');
    await expect(page.locator('[data-testid="command-book-session"]')).toBeVisible();
    
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-testid="session-booking-modal"]')).toBeVisible();
    
    await page.keyboard.press('Escape');
    
    await DashboardTestUtils.takeScreenshot(page, 'quick-actions-shortcuts');
  });

  // TC805: Dashboard Mobile Responsiveness
  test('TC805: Mobile responsive dashboard design and functionality', async ({ page }) => {
    // Test tablet view
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/dashboard');
    
    // Verify tablet layout
    await expect(page.locator('[data-testid="tablet-dashboard-layout"]')).toBeVisible();
    await expect(page.locator('[data-testid="collapsible-sidebar"]')).toBeVisible();
    
    // Test widget stacking on tablet
    await expect(page.locator('[data-testid="stacked-widgets"]')).toBeVisible();
    await expect(page.locator('[data-testid="two-column-grid"]')).toBeVisible();
    
    // Test mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    
    // Verify mobile layout
    await expect(page.locator('[data-testid="mobile-dashboard-layout"]')).toBeVisible();
    await expect(page.locator('[data-testid="hamburger-menu"]')).toBeVisible();
    
    // Mobile navigation
    await page.click('[data-testid="hamburger-menu"]');
    await expect(page.locator('[data-testid="mobile-nav-menu"]')).toBeVisible();
    await expect(page.locator('[data-testid="nav-matches"]')).toBeVisible();
    await expect(page.locator('[data-testid="nav-messages"]')).toBeVisible();
    await expect(page.locator('[data-testid="nav-profile"]')).toBeVisible();
    
    await page.click('[data-testid="close-mobile-nav"]');
    
    // Mobile widget layout (single column)
    await expect(page.locator('[data-testid="single-column-widgets"]')).toBeVisible();
    
    // Swipeable widget cards
    await expect(page.locator('[data-testid="swipeable-widget-container"]')).toBeVisible();
    
    // Test swipe gesture
    await page.touchscreen.tap(200, 300); // Start touch
    await page.mouse.move(200, 300);
    await page.mouse.down();
    await page.mouse.move(100, 300); // Swipe left
    await page.mouse.up();
    
    await expect(page.locator('[data-testid="next-widget-visible"]')).toBeVisible();
    
    // Mobile quick actions (bottom navigation)
    await expect(page.locator('[data-testid="mobile-bottom-nav"]')).toBeVisible();
    await expect(page.locator('[data-testid="bottom-nav-home"]')).toBeVisible();
    await expect(page.locator('[data-testid="bottom-nav-matches"]')).toBeVisible();
    await expect(page.locator('[data-testid="bottom-nav-messages"]')).toBeVisible();
    await expect(page.locator('[data-testid="bottom-nav-profile"]')).toBeVisible();
    
    // Test bottom navigation
    await page.click('[data-testid="bottom-nav-matches"]');
    await page.waitForURL('/matches');
    
    await page.click('[data-testid="bottom-nav-home"]');
    await page.waitForURL('/dashboard');
    
    // Mobile pull-to-refresh
    await page.evaluate(() => {
      window.scrollTo(0, 0);
    });
    
    // Simulate pull-to-refresh gesture
    await page.touchscreen.tap(200, 50);
    await page.mouse.move(200, 50);
    await page.mouse.down();
    await page.mouse.move(200, 150); // Pull down
    await page.mouse.up();
    
    await expect(page.locator('[data-testid="refresh-indicator"]')).toBeVisible();
    await page.waitForTimeout(2000);
    await expect(page.locator('[data-testid="dashboard-refreshed"]')).toBeVisible();
    
    // Mobile modal adaptations
    await page.click('[data-testid="matches-widget"]');
    await expect(page.locator('[data-testid="mobile-fullscreen-modal"]')).toBeVisible();
    await expect(page.locator('[data-testid="modal-close-button-mobile"]')).toBeVisible();
    
    // Mobile gesture navigation in modal
    await page.swipeRight({ 
      startPosition: { x: 50, y: 300 }, 
      endPosition: { x: 300, y: 300 } 
    });
    
    // Test orientation changes
    await page.setViewportSize({ width: 667, height: 375 }); // Landscape
    await expect(page.locator('[data-testid="landscape-mobile-layout"]')).toBeVisible();
    
    await page.setViewportSize({ width: 375, height: 667 }); // Portrait
    await expect(page.locator('[data-testid="portrait-mobile-layout"]')).toBeVisible();
    
    // Mobile accessibility features
    await expect(page.locator('[data-testid="accessibility-skip-nav"]')).toBeVisible();
    await expect(page.locator('[data-testid="high-contrast-toggle"]')).toBeVisible();
    await expect(page.locator('[data-testid="font-size-controls"]')).toBeVisible();
    
    // Test voice control activation
    await page.click('[data-testid="voice-control-button"]');
    await expect(page.locator('[data-testid="voice-listening-indicator"]')).toBeVisible();
    
    await DashboardTestUtils.takeScreenshot(page, 'mobile-responsive-dashboard');
    
    // Reset to desktop view
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  // TC806: Dashboard Performance Monitoring
  test('TC806: Dashboard performance metrics and optimization', async ({ page }) => {
    // Enable performance monitoring
    await page.addInitScript(() => {
      window.performance.mark('dashboard-load-start');
    });
    
    await page.goto('/dashboard');
    
    // Measure dashboard load time
    const loadTime = await page.evaluate(() => {
      window.performance.mark('dashboard-load-end');
      window.performance.measure('dashboard-load', 'dashboard-load-start', 'dashboard-load-end');
      const measure = window.performance.getEntriesByName('dashboard-load')[0];
      return measure.duration;
    });
    
    // Verify load time is acceptable (under 3 seconds)
    expect(loadTime).toBeLessThan(3000);
    
    // Test lazy loading of widgets
    await expect(page.locator('[data-testid="above-fold-widgets"]')).toBeVisible();
    
    // Scroll down to trigger lazy loading
    await page.evaluate(() => {
      window.scrollTo(0, 1000);
    });
    
    await page.waitForTimeout(1000);
    await expect(page.locator('[data-testid="lazy-loaded-widgets"]')).toBeVisible();
    
    // Performance metrics dashboard
    await page.goto('/dashboard/performance');
    
    // Real-time performance metrics
    await expect(page.locator('[data-testid="performance-metrics"]')).toBeVisible();
    await expect(page.locator('[data-testid="load-time-metric"]')).toContainText(/\d+ms/);
    await expect(page.locator('[data-testid="memory-usage"]')).toContainText(/\d+MB/);
    await expect(page.locator('[data-testid="cpu-usage"]')).toContainText(/\d+%/);
    
    // Network performance
    await expect(page.locator('[data-testid="network-requests-count"]')).toContainText(/\d+ requests/);
    await expect(page.locator('[data-testid="total-transfer-size"]')).toContainText(/\d+KB/);
    
    // Core Web Vitals
    await expect(page.locator('[data-testid="largest-contentful-paint"]')).toBeVisible();
    await expect(page.locator('[data-testid="first-input-delay"]')).toBeVisible();
    await expect(page.locator('[data-testid="cumulative-layout-shift"]')).toBeVisible();
    
    // Widget performance analysis
    await page.click('[data-testid="widget-performance-analysis"]');
    
    // Individual widget load times
    await expect(page.locator('[data-testid="matches-widget-load-time"]')).toContainText(/\d+ms/);
    await expect(page.locator('[data-testid="messages-widget-load-time"]')).toContainText(/\d+ms/);
    await expect(page.locator('[data-testid="profile-widget-load-time"]')).toContainText(/\d+ms/);
    
    // Slowest widgets identification
    await expect(page.locator('[data-testid="slowest-widgets-list"]')).toBeVisible();
    
    // Performance optimization suggestions
    await expect(page.locator('[data-testid="optimization-suggestions"]')).toBeVisible();
    await expect(page.locator('[data-testid="suggestion-enable-caching"]')).toBeVisible();
    await expect(page.locator('[data-testid="suggestion-reduce-widgets"]')).toBeVisible();
    
    // Test performance under load
    await page.click('[data-testid="simulate-heavy-load"]');
    
    // Simulate multiple rapid interactions
    for (let i = 0; i < 10; i++) {
      await page.click('[data-testid="matches-widget"]');
      await page.click('[data-testid="close-matches-modal"]');
      await page.waitForTimeout(100);
    }
    
    // Check if dashboard remains responsive
    const responseTime = await page.evaluate(() => {
      const start = performance.now();
      document.querySelector('[data-testid="matches-widget"]').click();
      const end = performance.now();
      return end - start;
    });
    
    expect(responseTime).toBeLessThan(200); // Should respond within 200ms
    
    // Memory leak detection
    await page.click('[data-testid="memory-leak-test"]');
    
    const initialMemory = await page.evaluate(() => {
      return window.performance.memory?.usedJSHeapSize || 0;
    });
    
    // Perform memory-intensive operations
    for (let i = 0; i < 5; i++) {
      await page.reload();
      await page.waitForTimeout(1000);
    }
    
    const finalMemory = await page.evaluate(() => {
      return window.performance.memory?.usedJSHeapSize || 0;
    });
    
    // Memory growth should be reasonable (less than 50% increase)
    const memoryGrowth = (finalMemory - initialMemory) / initialMemory;
    expect(memoryGrowth).toBeLessThan(0.5);
    
    await DashboardTestUtils.takeScreenshot(page, 'dashboard-performance-metrics');
  });

  // TC807: Dashboard Data Export and Import
  test('TC807: Dashboard configuration export and import functionality', async ({ page }) => {
    await page.goto('/dashboard/settings');
    
    // Current dashboard configuration
    await expect(page.locator('[data-testid="dashboard-configuration"]')).toBeVisible();
    
    // Export dashboard configuration
    await page.click('[data-testid="export-dashboard-config"]');
    
    // Export options
    await page.selectOption('[data-testid="export-format"]', 'json');
    await page.check('[data-testid="include-widget-settings"]');
    await page.check('[data-testid="include-layout-preferences"]');
    await page.check('[data-testid="include-notification-settings"]');
    await page.check('[data-testid="include-quick-actions"]');
    
    await page.click('[data-testid="generate-config-export"]');
    await page.waitForSelector('[data-testid="export-ready"]', { timeout: 5000 });
    
    // Verify export contains expected data
    const exportData = await page.evaluate(() => {
      return window.lastExportedConfig || {};
    });
    
    expect(exportData).toHaveProperty('widgets');
    expect(exportData).toHaveProperty('layout');
    expect(exportData).toHaveProperty('notifications');
    expect(exportData).toHaveProperty('quickActions');
    
    // Import dashboard configuration
    await page.click('[data-testid="import-dashboard-config"]');
    
    // Upload configuration file
    const configData = {
      widgets: [
        { type: 'matches', position: { x: 0, y: 0 }, size: 'medium' },
        { type: 'messages', position: { x: 1, y: 0 }, size: 'large' },
        { type: 'calendar', position: { x: 0, y: 1 }, size: 'small' }
      ],
      layout: 'grid',
      notifications: { enabled: true, sound: false },
      quickActions: ['view-matches', 'send-message', 'book-session']
    };
    
    await page.setInputFiles('[data-testid="config-import-file"]', {
      name: 'dashboard-config.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(configData))
    });
    
    // Preview import changes
    await page.click('[data-testid="preview-import"]');
    await expect(page.locator('[data-testid="import-preview"]')).toBeVisible();
    await expect(page.locator('[data-testid="widgets-to-add"]')).toBeVisible();
    await expect(page.locator('[data-testid="settings-to-change"]')).toBeVisible();
    
    // Selective import options
    await page.check('[data-testid="import-widget-layout"]');
    await page.check('[data-testid="import-notification-settings"]');
    await page.uncheck('[data-testid="import-quick-actions"]');
    
    await page.click('[data-testid="execute-import"]');
    await expect(page.locator('[data-testid="import-successful"]')).toBeVisible();
    
    // Verify imported configuration is applied
    await page.goto('/dashboard');
    await expect(page.locator('[data-testid="calendar-widget"]')).toBeVisible();
    
    // Template configurations
    await page.goto('/dashboard/templates');
    
    // Predefined dashboard templates
    await expect(page.locator('[data-testid="template-minimal"]')).toBeVisible();
    await expect(page.locator('[data-testid="template-power-user"]')).toBeVisible();
    await expect(page.locator('[data-testid="template-coach-focused"]')).toBeVisible();
    
    // Apply template
    await page.click('[data-testid="apply-template-power-user"]');
    await expect(page.locator('[data-testid="template-preview"]')).toBeVisible();
    
    await page.click('[data-testid="confirm-apply-template"]');
    await expect(page.locator('[data-testid="template-applied"]')).toBeVisible();
    
    // Create custom template
    await page.click('[data-testid="create-custom-template"]');
    await page.fill('[data-testid="template-name"]', 'My Custom Dashboard');
    await page.fill('[data-testid="template-description"]', 'Optimized for relationship coaching');
    
    // Configure template widgets
    await page.dragAndDrop('[data-testid="sessions-widget-template"]', '[data-testid="template-canvas"]');
    await page.dragAndDrop('[data-testid="client-progress-widget-template"]', '[data-testid="template-canvas"]');
    await page.dragAndDrop('[data-testid="analytics-widget-template"]', '[data-testid="template-canvas"]');
    
    await page.click('[data-testid="save-custom-template"]');
    await expect(page.locator('[data-testid="custom-template-saved"]')).toBeVisible();
    
    // Share template with community
    await page.click('[data-testid="share-template"]');
    await page.fill('[data-testid="sharing-description"]', 'Perfect for relationship coaches who want to track client progress');
    await page.selectOption('[data-testid="sharing-category"]', 'coaching');
    
    await page.click('[data-testid="publish-template"]');
    await expect(page.locator('[data-testid="template-published"]')).toBeVisible();
    
    await DashboardTestUtils.takeScreenshot(page, 'dashboard-export-import');
  });

  // TC808: Dashboard Integration with External Tools
  test('TC808: External tool integrations within dashboard', async ({ page }) => {
    await page.goto('/dashboard/integrations');
    
    // Available integrations
    await expect(page.locator('[data-testid="available-integrations"]')).toBeVisible();
    
    // Calendar integration widget
    await page.click('[data-testid="setup-calendar-integration"]');
    await page.selectOption('[data-testid="calendar-provider"]', 'google-calendar');
    
    // Mock OAuth flow
    await page.click('[data-testid="connect-google-calendar"]');
    await expect(page.locator('[data-testid="oauth-success"]')).toBeVisible();
    
    // Configure calendar widget
    await page.check('[data-testid="show-upcoming-appointments"]');
    await page.check('[data-testid="show-coaching-sessions"]');
    await page.check('[data-testid="show-personal-events"]');
    
    await page.click('[data-testid="add-calendar-widget-to-dashboard"]');
    await expect(page.locator('[data-testid="calendar-widget-added"]')).toBeVisible();
    
    // Task management integration
    await page.click('[data-testid="setup-task-integration"]');
    await page.selectOption('[data-testid="task-provider"]', 'todoist');
    
    await page.click('[data-testid="connect-todoist"]');
    await expect(page.locator('[data-testid="todoist-connected"]')).toBeVisible();
    
    // Configure task widget
    await page.check('[data-testid="show-relationship-goals"]');
    await page.check('[data-testid="show-coaching-homework"]');
    await page.selectOption('[data-testid="task-filter"]', 'due-this-week');
    
    await page.click('[data-testid="add-tasks-widget"]');
    
    // Email integration
    await page.click('[data-testid="setup-email-integration"]');
    await page.selectOption('[data-testid="email-provider"]', 'gmail');
    
    await page.click('[data-testid="connect-gmail"]');
    await expect(page.locator('[data-testid="gmail-connected"]')).toBeVisible();
    
    // Email widget configuration
    await page.check('[data-testid="show-unread-count"]');
    await page.check('[data-testid="show-important-emails"]');
    await page.fill('[data-testid="email-filter-keywords"]', 'HeartConnect, coaching, session');
    
    await page.click('[data-testid="add-email-widget"]');
    
    // Note-taking integration
    await page.click('[data-testid="setup-notes-integration"]');
    await page.selectOption('[data-testid="notes-provider"]', 'notion');
    
    await page.click('[data-testid="connect-notion"]');
    await expect(page.locator('[data-testid="notion-connected"]')).toBeVisible();
    
    // Configure notes widget
    await page.fill('[data-testid="notes-database-id"]', 'coaching-notes-db-123');
    await page.check('[data-testid="sync-session-notes"]');
    await page.check('[data-testid="create-client-pages"]');
    
    await page.click('[data-testid="add-notes-widget"]');
    
    // View integrated dashboard
    await page.goto('/dashboard');
    
    // Verify all integrated widgets are present
    await expect(page.locator('[data-testid="calendar-integration-widget"]')).toBeVisible();
    await expect(page.locator('[data-testid="tasks-integration-widget"]')).toBeVisible();
    await expect(page.locator('[data-testid="email-integration-widget"]')).toBeVisible();
    await expect(page.locator('[data-testid="notes-integration-widget"]')).toBeVisible();
    
    // Test calendar widget functionality
    await page.click('[data-testid="calendar-integration-widget"]');
    await expect(page.locator('[data-testid="upcoming-events"]')).toBeVisible();
    await expect(page.locator('[data-testid="coaching-sessions"]')).toBeVisible();
    
    // Create event from widget
    await page.click('[data-testid="create-event-from-widget"]');
    await page.fill('[data-testid="event-title"]', 'Client Check-in Session');
    await page.fill('[data-testid="event-date"]', '2024-09-15');
    await page.fill('[data-testid="event-time"]', '14:00');
    
    await page.click('[data-testid="save-event"]');
    await expect(page.locator('[data-testid="event-created-in-calendar"]')).toBeVisible();
    
    // Test task widget functionality
    await page.click('[data-testid="tasks-integration-widget"]');
    await expect(page.locator('[data-testid="task-list"]')).toBeVisible();
    
    // Complete task from widget
    await page.click('[data-testid="complete-task-1"]');
    await expect(page.locator('[data-testid="task-completed"]')).toBeVisible();
    
    // Add new task
    await page.fill('[data-testid="new-task-input"]', 'Follow up with John about session homework');
    await page.click('[data-testid="add-task-button"]');
    await expect(page.locator('[data-testid="task-added-to-todoist"]')).toBeVisible();
    
    // Test email widget
    await page.click('[data-testid="email-integration-widget"]');
    await expect(page.locator('[data-testid="unread-emails-count"]')).toContainText(/\d+/);
    
    // Quick email actions
    await page.click('[data-testid="first-unread-email"]');
    await expect(page.locator('[data-testid="email-preview"]')).toBeVisible();
    
    await page.click('[data-testid="mark-email-read"]');
    await expect(page.locator('[data-testid="email-marked-read"]')).toBeVisible();
    
    // Test notes widget
    await page.click('[data-testid="notes-integration-widget"]');
    await expect(page.locator('[data-testid="recent-notes"]')).toBeVisible();
    
    // Create quick note
    await page.click('[data-testid="create-quick-note"]');
    await page.fill('[data-testid="note-title"]', 'Session Insights - Jane & Michael');
    await page.fill('[data-testid="note-content"]', 'Made breakthrough in communication patterns. Need to follow up on homework exercises.');
    
    await page.click('[data-testid="save-note-to-notion"]');
    await expect(page.locator('[data-testid="note-saved-to-notion"]')).toBeVisible();
    
    await DashboardTestUtils.takeScreenshot(page, 'dashboard-external-integrations');
  });

  // TC809: Dashboard Accessibility and Usability
  test('TC809: Dashboard accessibility compliance and usability features', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Accessibility audit
    await page.evaluate(() => {
      // Mock accessibility checker
      window.accessibilityScore = 95;
      window.accessibilityIssues = [
        { type: 'contrast', severity: 'low', count: 2 },
        { type: 'alt-text', severity: 'medium', count: 1 }
      ];
    });
    
    // High contrast mode
    await page.click('[data-testid="accessibility-settings"]');
    await page.check('[data-testid="enable-high-contrast"]');
    
    await expect(page.locator('body')).toHaveClass(/high-contrast-mode/);
    await expect(page.locator('[data-testid="matches-widget"]')).toHaveCSS('border', /3px solid/);
    
    // Font size adjustment
    await page.click('[data-testid="increase-font-size"]');
    await page.click('[data-testid="increase-font-size"]');
    
    await expect(page.locator('body')).toHaveClass(/large-text/);
    
    // Screen reader support
    await expect(page.locator('[data-testid="matches-widget"]')).toHaveAttribute('aria-label');
    await expect(page.locator('[data-testid="messages-widget"]')).toHaveAttribute('role', 'region');
    
    // Keyboard navigation
    await page.keyboard.press('Tab');
    await expect(page.locator('[data-testid="matches-widget"]')).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(page.locator('[data-testid="messages-widget"]')).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(page.locator('[data-testid="profile-stats-widget"]')).toBeFocused();
    
    // Enter key activation
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-testid="profile-stats-modal"]')).toBeVisible();
    
    // Escape key to close
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-testid="profile-stats-modal"]')).not.toBeVisible();
    
    // Skip navigation
    await page.keyboard.press('Tab'); // Focus skip link
    await expect(page.locator('[data-testid="skip-to-main-content"]')).toBeFocused();
    
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-testid="main-dashboard-content"]')).toBeFocused();
    
    // Voice commands (simulation)
    await page.click('[data-testid="voice-control-button"]');
    await expect(page.locator('[data-testid="voice-listening"]')).toBeVisible();
    
    // Simulate voice command
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('voice-command', {
        detail: { command: 'show matches', confidence: 0.9 }
      }));
    });
    
    await expect(page.locator('[data-testid="matches-modal"]')).toBeVisible();
    
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('voice-command', {
        detail: { command: 'close', confidence: 0.8 }
      }));
    });
    
    await expect(page.locator('[data-testid="matches-modal"]')).not.toBeVisible();
    
    // Motion sensitivity options
    await page.click('[data-testid="motion-settings"]');
    await page.check('[data-testid="reduce-motion"]');
    
    await expect(page.locator('body')).toHaveClass(/reduce-motion/);
    
    // Color blind accessibility
    await page.selectOption('[data-testid="color-vision-filter"]', 'deuteranopia');
    
    await expect(page.locator('body')).toHaveClass(/deuteranopia-filter/);
    
    // Focus indicators
    await page.keyboard.press('Tab');
    const focusElement = await page.locator(':focus');
    const focusOutlineColor = await focusElement.evaluate(el => 
      getComputedStyle(el).outlineColor
    );
    
    expect(focusOutlineColor).toBe('rgb(0, 123, 255)'); // Should have visible focus outline
    
    // Usability testing
    await page.click('[data-testid="usability-test-mode"]');
    
    // Task completion tracking
    await page.evaluate(() => {
      window.usabilityMetrics = {
        taskCompletionRate: 0,
        averageTaskTime: 0,
        errorRate: 0
      };
    });
    
    // Measure task completion: "Send a message to a match"
    const taskStartTime = Date.now();
    
    await page.click('[data-testid="matches-widget"]');
    await page.click('[data-testid="first-match"]');
    await page.click('[data-testid="send-message-button"]');
    await page.fill('[data-testid="message-input"]', 'Hi there! Great profile.');
    await page.click('[data-testid="send-message"]');
    
    const taskEndTime = Date.now();
    const taskDuration = taskEndTime - taskStartTime;
    
    expect(taskDuration).toBeLessThan(10000); // Should complete within 10 seconds
    
    // User experience metrics
    await page.click('[data-testid="ux-feedback"]');
    await page.click('[data-testid="rate-ease-of-use-5"]');
    await page.click('[data-testid="rate-visual-design-4"]');
    await page.fill('[data-testid="ux-suggestions"]', 'Dashboard is intuitive and well-designed');
    
    await page.click('[data-testid="submit-ux-feedback"]');
    await expect(page.locator('[data-testid="feedback-submitted"]')).toBeVisible();
    
    await DashboardTestUtils.takeScreenshot(page, 'dashboard-accessibility-usability');
  });

  // TC810: Dashboard Error Handling and Recovery
  test('TC810: Dashboard error handling and graceful degradation', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Simulate network failure
    await page.setOffline(true);
    
    // Attempt to refresh data
    await page.click('[data-testid="refresh-dashboard"]');
    
    // Should show offline indicator
    await expect(page.locator('[data-testid="offline-indicator"]')).toBeVisible();
    await expect(page.locator('[data-testid="offline-message"]')).toContainText('You are currently offline');
    
    // Cached data should still be available
    await expect(page.locator('[data-testid="matches-widget"]')).toBeVisible();
    await expect(page.locator('[data-testid="cached-data-indicator"]')).toBeVisible();
    
    // Offline functionality
    await expect(page.locator('[data-testid="sync-when-online-message"]')).toBeVisible();
    
    // Re-enable network
    await page.setOffline(false);
    
    // Wait for connection recovery
    await page.waitForSelector('[data-testid="online-indicator"]', { timeout: 10000 });
    await expect(page.locator('[data-testid="connection-restored"]')).toBeVisible();
    
    // Data sync after reconnection
    await expect(page.locator('[data-testid="data-syncing"]')).toBeVisible();
    await page.waitForSelector('[data-testid="sync-complete"]', { timeout: 15000 });
    
    // API error handling
    await page.route('**/api/matches', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' })
      });
    });
    
    await page.click('[data-testid="refresh-matches"]');
    
    // Should show error state
    await expect(page.locator('[data-testid="matches-widget-error"]')).toBeVisible();
    await expect(page.locator('[data-testid="error-message"]')).toContainText('Unable to load matches');
    
    // Retry mechanism
    await page.click('[data-testid="retry-loading-matches"]');
    await expect(page.locator('[data-testid="retrying-indicator"]')).toBeVisible();
    
    // Fix API and test recovery
    await page.unroute('**/api/matches');
    
    await page.click('[data-testid="retry-loading-matches"]');
    await expect(page.locator('[data-testid="matches-loaded-successfully"]')).toBeVisible();
    
    // Widget-specific error handling
    await page.route('**/api/messages', (route) => {
      route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Not Found' })
      });
    });
    
    await page.reload();
    
    // Messages widget should show error state
    await expect(page.locator('[data-testid="messages-widget-error"]')).toBeVisible();
    
    // Other widgets should continue to work
    await expect(page.locator('[data-testid="matches-widget"]')).toBeVisible();
    await expect(page.locator('[data-testid="profile-stats-widget"]')).toBeVisible();
    
    // Global error boundary
    await page.evaluate(() => {
      // Trigger JavaScript error
      throw new Error('Simulated runtime error');
    });
    
    await page.waitForTimeout(1000);
    
    // Should show error boundary
    await expect(page.locator('[data-testid="error-boundary"]')).toBeVisible();
    await expect(page.locator('[data-testid="error-recovery-options"]')).toBeVisible();
    
    // Error recovery
    await page.click('[data-testid="reload-dashboard"]');
    await page.waitForURL('/dashboard');
    
    // Dashboard should load normally
    await expect(page.locator('[data-testid="dashboard-loaded"]')).toBeVisible();
    
    // Performance degradation handling
    await page.evaluate(() => {
      // Simulate slow network
      window.performance.mark('slow-network-start');
    });
    
    // Simulate slow API responses
    await page.route('**/api/**', (route) => {
      setTimeout(() => {
        route.continue();
      }, 5000); // 5 second delay
    });
    
    await page.click('[data-testid="refresh-all-widgets"]');
    
    // Should show loading states
    await expect(page.locator('[data-testid="dashboard-loading"]')).toBeVisible();
    await expect(page.locator('[data-testid="performance-warning"]')).toBeVisible();
    
    // Should offer reduced functionality mode
    await page.click('[data-testid="enable-lite-mode"]');
    await expect(page.locator('[data-testid="lite-mode-enabled"]')).toBeVisible();
    
    // Verify essential widgets still work
    await expect(page.locator('[data-testid="essential-widgets-only"]')).toBeVisible();
    
    // Error reporting
    await page.click('[data-testid="report-error"]');
    await page.fill('[data-testid="error-description"]', 'Dashboard was running slowly and some widgets failed to load');
    await page.click('[data-testid="submit-error-report"]');
    await expect(page.locator('[data-testid="error-report-submitted"]')).toBeVisible();
    
    await DashboardTestUtils.takeScreenshot(page, 'dashboard-error-handling');
  });
});