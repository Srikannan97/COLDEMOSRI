/**
 * HeartConnect-Specific Mobile Workflow Testing Suite
 * Tests mobile spiritual analysis, dashboard, chat, community, and coach workflows
 */

import { test, expect, Page } from '@playwright/test';
import { allDevices, deviceCategories, touchTargets } from './mobile-device-config';

// HeartConnect mobile workflow utilities
class HeartConnectMobileUtils {
  constructor(private page: Page) {}

  async navigateToSpiritualAnalysis() {
    await this.page.goto('/spiritual-analysis');
    await this.page.waitForSelector('[data-testid="spiritual-analysis-container"]', { timeout: 10000 });
  }

  async navigateToDashboard() {
    await this.page.goto('/dashboard');
    await this.page.waitForSelector('[data-testid="main-content"]', { timeout: 10000 });
  }

  async navigateToCompatibilityResults() {
    await this.page.goto('/compatibility-results');
    await this.page.waitForSelector('[data-testid="compatibility-grid"]', { timeout: 10000 });
  }

  async navigateToCommunity() {
    await this.page.goto('/community');
    await this.page.waitForSelector('[data-testid="community-feed"]', { timeout: 10000 });
  }

  async navigateToMessages() {
    await this.page.goto('/messages');
    await this.page.waitForSelector('[data-testid="messages-container"]', { timeout: 10000 });
  }

  async testMobileCameraIntegration() {
    // Simulate camera access for palm reading or handwriting analysis
    const cameraSupported = await this.page.evaluate(() => {
      return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    });

    if (cameraSupported) {
      // Mock camera permissions for testing
      await this.page.evaluate(() => {
        // Mock getUserMedia for testing
        Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
          writable: true,
          value: async (constraints: any) => {
            if (constraints.video) {
              // Return mock video stream
              const canvas = document.createElement('canvas');
              canvas.width = 640;
              canvas.height = 480;
              const ctx = canvas.getContext('2d')!;
              ctx.fillStyle = 'lightblue';
              ctx.fillRect(0, 0, 640, 480);
              ctx.fillStyle = 'black';
              ctx.font = '20px Arial';
              ctx.fillText('Mock Camera Feed', 200, 240);
              
              const stream = (canvas as any).captureStream();
              return stream;
            }
            throw new Error('Camera not available');
          }
        });
      });
    }

    return cameraSupported;
  }

  async testTouchBasedSpiritualAnalysis() {
    const analysisCards = this.page.locator('[data-testid^="analysis-card-"]');
    const cardCount = await analysisCards.count();
    
    const interactions = [];
    
    for (let i = 0; i < Math.min(cardCount, 3); i++) {
      const card = analysisCards.nth(i);
      if (await card.isVisible()) {
        const startTime = performance.now();
        await card.tap();
        await this.page.waitForTimeout(300);
        const responseTime = performance.now() - startTime;
        
        interactions.push({
          cardIndex: i,
          responseTime,
          successful: true
        });
      }
    }
    
    return interactions;
  }

  async testMobileDataVisualization() {
    // Test how spiritual analysis charts render and interact on mobile
    const charts = this.page.locator('[data-testid^="spiritual-chart-"], [data-testid^="compatibility-chart-"]');
    const chartCount = await charts.count();
    
    const chartMetrics = [];
    
    for (let i = 0; i < Math.min(chartCount, 3); i++) {
      const chart = charts.nth(i);
      if (await chart.isVisible()) {
        const box = await chart.boundingBox();
        const isInteractive = await chart.evaluate(el => {
          return el.style.cursor === 'pointer' || 
                 el.onclick !== null || 
                 el.getAttribute('role') === 'button';
        });
        
        // Test zoom/pan on mobile charts
        if (isInteractive && box) {
          await this.page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
          await this.page.waitForTimeout(200);
        }
        
        chartMetrics.push({
          chartIndex: i,
          width: box?.width || 0,
          height: box?.height || 0,
          isInteractive,
          aspectRatio: box ? box.width / box.height : 0
        });
      }
    }
    
    return chartMetrics;
  }

  async testMobileChatInterface() {
    const messageInput = this.page.locator('[data-testid="message-input"]');
    const sendButton = this.page.locator('[data-testid="send-button"]');
    
    if (await messageInput.isVisible()) {
      await messageInput.tap();
      await this.page.waitForTimeout(300); // Wait for keyboard
      
      await messageInput.fill('Testing mobile chat interface');
      
      const inputBox = await messageInput.boundingBox();
      const sendBox = await sendButton.boundingBox();
      
      return {
        inputVisible: await messageInput.isVisible(),
        sendButtonVisible: await sendButton.isVisible(),
        inputTouchTargetSize: inputBox ? { width: inputBox.width, height: inputBox.height } : null,
        sendButtonTouchTargetSize: sendBox ? { width: sendBox.width, height: sendBox.height } : null,
        keyboardTriggered: inputBox ? inputBox.y < 500 : false // Rough keyboard detection
      };
    }
    
    return null;
  }

  async testCoachMobileInterface() {
    // Test mobile coach dashboard and session management
    const coachElements = {
      dashboard: this.page.locator('[data-testid="coach-dashboard"]'),
      sessionList: this.page.locator('[data-testid="coach-sessions"]'),
      clientProfiles: this.page.locator('[data-testid="client-profile"]'),
      mobileActions: this.page.locator('[data-testid="mobile-coach-actions"]')
    };
    
    const coachMetrics = {
      dashboardVisible: false,
      sessionListVisible: false,
      clientProfilesCount: 0,
      mobileActionsVisible: false,
      touchTargetsAdequate: false
    };
    
    for (const [key, element] of Object.entries(coachElements)) {
      if (await element.first().isVisible()) {
        coachMetrics[key.includes('Count') ? key : `${key}Visible`] = 
          key === 'clientProfiles' ? await element.count() : true;
      }
    }
    
    // Check touch target sizes for coach actions
    const actionButtons = this.page.locator('[data-testid^="coach-action-"]');
    const buttonCount = await actionButtons.count();
    let adequateTargets = 0;
    
    for (let i = 0; i < Math.min(buttonCount, 5); i++) {
      const button = actionButtons.nth(i);
      const box = await button.boundingBox();
      if (box && box.width >= touchTargets.minimum && box.height >= touchTargets.minimum) {
        adequateTargets++;
      }
    }
    
    coachMetrics.touchTargetsAdequate = adequateTargets > 0;
    
    return coachMetrics;
  }
}

test.describe('HeartConnect Mobile Workflow Testing', () => {
  let mobileUtils: HeartConnectMobileUtils;

  test.beforeEach(async ({ page }) => {
    mobileUtils = new HeartConnectMobileUtils(page);
  });

  test.describe('Spiritual Analysis Mobile Workflows', () => {
    Object.entries(deviceCategories.phones).slice(0, 2).forEach(([deviceName, device]) => {
      test(`${deviceName} - Spiritual analysis touch interactions`, async ({ page }) => {
        await page.setViewportSize(device.viewport);
        await mobileUtils.navigateToSpiritualAnalysis();
        
        const touchInteractions = await mobileUtils.testTouchBasedSpiritualAnalysis();
        
        // Should have responsive touch interactions
        expect(touchInteractions.length).toBeGreaterThan(0);
        
        const avgResponseTime = touchInteractions.reduce((sum, interaction) => 
          sum + interaction.responseTime, 0) / touchInteractions.length;
        
        expect(avgResponseTime).toBeLessThan(300); // Quick touch response
        
        console.log(`${deviceName} spiritual analysis interactions:`, {
          count: touchInteractions.length,
          avgResponseTime: avgResponseTime.toFixed(2)
        });
      });

      test(`${deviceName} - Camera integration for palm/handwriting analysis`, async ({ page }) => {
        await page.setViewportSize(device.viewport);
        await mobileUtils.navigateToSpiritualAnalysis();
        
        const cameraSupported = await mobileUtils.testMobileCameraIntegration();
        
        if (cameraSupported) {
          // Test camera trigger buttons
          const cameraButtons = page.locator('[data-testid*="camera"], [data-testid*="photo"], [data-testid*="capture"]');
          const cameraButtonCount = await cameraButtons.count();
          
          if (cameraButtonCount > 0) {
            const firstCameraButton = cameraButtons.first();
            await expect(firstCameraButton).toBeVisible();
            
            const box = await firstCameraButton.boundingBox();
            expect(box?.width).toBeGreaterThanOrEqual(touchTargets.minimum);
            expect(box?.height).toBeGreaterThanOrEqual(touchTargets.minimum);
            
            await firstCameraButton.tap();
            await page.waitForTimeout(1000);
            
            // Check if camera interface appeared
            const cameraInterface = page.locator('[data-testid="camera-interface"], [data-testid="camera-preview"]');
            const cameraUIVisible = await cameraInterface.isVisible({ timeout: 3000 });
            
            console.log(`${deviceName} camera integration:`, {
              supported: cameraSupported,
              buttonsFound: cameraButtonCount,
              uiVisible: cameraUIVisible
            });
          }
        }
      });

      test(`${deviceName} - Data visualization on mobile`, async ({ page }) => {
        await page.setViewportSize(device.viewport);
        await mobileUtils.navigateToSpiritualAnalysis();
        
        const chartMetrics = await mobileUtils.testMobileDataVisualization();
        
        if (chartMetrics.length > 0) {
          // Charts should be mobile-optimized
          chartMetrics.forEach(chart => {
            expect(chart.width).toBeGreaterThan(200); // Minimum readable width
            expect(chart.width).toBeLessThanOrEqual(device.viewport.width);
            expect(chart.aspectRatio).toBeGreaterThan(0.5); // Reasonable aspect ratio
          });
          
          const interactiveCharts = chartMetrics.filter(chart => chart.isInteractive).length;
          expect(interactiveCharts).toBeGreaterThan(0); // Should have interactive elements
          
          console.log(`${deviceName} chart visualization:`, {
            totalCharts: chartMetrics.length,
            interactiveCharts,
            avgWidth: chartMetrics.reduce((sum, c) => sum + c.width, 0) / chartMetrics.length
          });
        }
      });
    });

    test('Spiritual analysis mobile accessibility', async ({ page }) => {
      const device = allDevices['iPhone 14 Pro'];
      await page.setViewportSize(device.viewport);
      await mobileUtils.navigateToSpiritualAnalysis();
      
      // Test screen reader support for spiritual content
      const spiritualContent = page.locator('[data-testid*="spiritual"], [data-testid*="analysis"]');
      const contentCount = await spiritualContent.count();
      
      let accessibleContent = 0;
      
      for (let i = 0; i < Math.min(contentCount, 10); i++) {
        const element = spiritualContent.nth(i);
        
        const hasAccessibleText = await element.evaluate(el => {
          return !!(
            el.textContent?.trim() ||
            el.getAttribute('aria-label') ||
            el.getAttribute('alt') ||
            el.getAttribute('title')
          );
        });
        
        if (hasAccessibleText) accessibleContent++;
      }
      
      expect(accessibleContent / Math.min(contentCount, 10)).toBeGreaterThan(0.8);
    });
  });

  test.describe('Mobile Dashboard Layout and Navigation', () => {
    test('Dashboard mobile responsiveness', async ({ page }) => {
      const devices = [
        allDevices['iPhone SE'],    // Small screen
        allDevices['iPhone 14 Pro'], // Medium screen
        allDevices['Samsung Galaxy S24 Ultra'] // Large screen
      ];
      
      for (const device of devices) {
        await page.setViewportSize(device.viewport);
        await mobileUtils.navigateToDashboard();
        
        // Test dashboard components adapt to screen size
        const dashboardComponents = {
          navigation: page.locator('[data-testid*="nav"]'),
          cards: page.locator('[data-testid*="card"]'),
          charts: page.locator('[data-testid*="chart"]'),
          actions: page.locator('[data-testid*="action"], [data-testid*="button"]')
        };
        
        const componentMetrics = {
          device: device.name,
          screenWidth: device.viewport.width,
          components: {}
        };
        
        for (const [name, locator] of Object.entries(dashboardComponents)) {
          const count = await locator.count();
          const visibleCount = await locator.filter({ hasText: /.+/ }).count();
          
          componentMetrics.components[name] = {
            total: count,
            visible: visibleCount,
            ratio: count > 0 ? visibleCount / count : 0
          };
        }
        
        // Most components should be visible
        Object.values(componentMetrics.components).forEach((comp: any) => {
          if (comp.total > 0) {
            expect(comp.ratio).toBeGreaterThan(0.5);
          }
        });
        
        console.log(`Dashboard responsiveness:`, componentMetrics);
      }
    });

    test('Mobile navigation menu functionality', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S22'];
      await page.setViewportSize(device.viewport);
      await mobileUtils.navigateToDashboard();
      
      // Test mobile navigation (hamburger menu)
      const mobileNav = {
        hamburger: page.locator('[data-testid="hamburger-menu"], [data-testid="mobile-menu-toggle"]'),
        mobileMenu: page.locator('[data-testid="mobile-menu"], [data-testid="navigation-drawer"]'),
        navItems: page.locator('[data-testid="mobile-menu"] a, [data-testid="navigation-drawer"] a')
      };
      
      if (await mobileNav.hamburger.isVisible()) {
        await mobileNav.hamburger.tap();
        await page.waitForTimeout(500);
        
        await expect(mobileNav.mobileMenu).toBeVisible();
        
        const navItemCount = await mobileNav.navItems.count();
        expect(navItemCount).toBeGreaterThan(3);
        
        // Test navigation item touch targets
        for (let i = 0; i < Math.min(navItemCount, 5); i++) {
          const navItem = mobileNav.navItems.nth(i);
          const box = await navItem.boundingBox();
          
          if (box) {
            expect(box.height).toBeGreaterThanOrEqual(touchTargets.minimum);
          }
        }
        
        // Test menu close
        await mobileNav.hamburger.tap();
        await page.waitForTimeout(500);
        await expect(mobileNav.mobileMenu).toBeHidden();
      }
    });
  });

  test.describe('Mobile Chat and Messaging Interface', () => {
    test('Mobile chat interface usability', async ({ page }) => {
      const device = allDevices['iPhone 12'];
      await page.setViewportSize(device.viewport);
      await mobileUtils.navigateToMessages();
      
      const chatMetrics = await mobileUtils.testMobileChatInterface();
      
      if (chatMetrics) {
        expect(chatMetrics.inputVisible).toBe(true);
        expect(chatMetrics.sendButtonVisible).toBe(true);
        
        // Touch targets should be adequate
        if (chatMetrics.inputTouchTargetSize) {
          expect(chatMetrics.inputTouchTargetSize.height).toBeGreaterThanOrEqual(touchTargets.minimum);
        }
        
        if (chatMetrics.sendButtonTouchTargetSize) {
          expect(chatMetrics.sendButtonTouchTargetSize.width).toBeGreaterThanOrEqual(touchTargets.minimum);
          expect(chatMetrics.sendButtonTouchTargetSize.height).toBeGreaterThanOrEqual(touchTargets.minimum);
        }
        
        console.log('Mobile chat interface metrics:', chatMetrics);
      }
    });

    test('Anonymous messaging on mobile', async ({ page }) => {
      const device = allDevices['Pixel 7 Pro'];
      await page.setViewportSize(device.viewport);
      await mobileUtils.navigateToMessages();
      
      // Test anonymous messaging features
      const anonymousFeatures = page.locator('[data-testid*="anonymous"], [data-testid*="private"]');
      const anonymousCount = await anonymousFeatures.count();
      
      if (anonymousCount > 0) {
        const firstFeature = anonymousFeatures.first();
        await expect(firstFeature).toBeVisible();
        
        // Test privacy toggle on mobile
        const privacyToggle = page.locator('[data-testid*="privacy-toggle"], [data-testid*="anonymous-toggle"]');
        if (await privacyToggle.isVisible()) {
          const toggleBox = await privacyToggle.boundingBox();
          expect(toggleBox?.width).toBeGreaterThanOrEqual(touchTargets.minimum);
          
          await privacyToggle.tap();
          await page.waitForTimeout(300);
        }
      }
    });

    test('Message thread navigation on mobile', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S24 Ultra'];
      await page.setViewportSize(device.viewport);
      await mobileUtils.navigateToMessages();
      
      // Test mobile message thread navigation
      const messageThreads = page.locator('[data-testid^="message-thread-"], [data-testid^="conversation-"]');
      const threadCount = await messageThreads.count();
      
      if (threadCount > 0) {
        // Test thread selection on mobile
        const firstThread = messageThreads.first();
        await firstThread.tap();
        await page.waitForTimeout(500);
        
        // Check if message detail view opened
        const messageDetail = page.locator('[data-testid="message-detail"], [data-testid="conversation-view"]');
        const detailVisible = await messageDetail.isVisible({ timeout: 3000 });
        
        if (detailVisible) {
          // Test back navigation on mobile
          const backButton = page.locator('[data-testid="back-button"], [data-testid="close-conversation"]');
          if (await backButton.isVisible()) {
            await backButton.tap();
            await page.waitForTimeout(300);
            
            // Should return to message list
            await expect(messageThreads.first()).toBeVisible();
          }
        }
      }
    });
  });

  test.describe('Mobile Community Features', () => {
    test('Community feed mobile interaction', async ({ page }) => {
      const device = allDevices['iPhone 14 Pro'];
      await page.setViewportSize(device.viewport);
      await mobileUtils.navigateToCommunity();
      
      // Test mobile community feed
      const feedItems = page.locator('[data-testid^="feed-item-"], [data-testid^="community-post-"]');
      const itemCount = await feedItems.count();
      
      if (itemCount > 0) {
        // Test scroll performance on feed
        const initialScrollTop = await page.evaluate(() => window.scrollY);
        
        await page.mouse.wheel(0, 500);
        await page.waitForTimeout(300);
        
        const newScrollTop = await page.evaluate(() => window.scrollY);
        expect(newScrollTop).toBeGreaterThan(initialScrollTop);
        
        // Test feed item interactions
        const firstItem = feedItems.first();
        if (await firstItem.isVisible()) {
          await firstItem.tap();
          await page.waitForTimeout(500);
          
          // Check for item expansion or navigation
          const expandedContent = page.locator('[data-testid="expanded-post"], [data-testid="post-detail"]');
          const isExpanded = await expandedContent.isVisible({ timeout: 2000 });
          
          console.log('Community feed interaction:', {
            feedItems: itemCount,
            scrollWorking: newScrollTop > initialScrollTop,
            itemInteractionWorking: isExpanded
          });
        }
      }
    });

    test('Mobile community participation', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S22'];
      await page.setViewportSize(device.viewport);
      await mobileUtils.navigateToCommunity();
      
      // Test mobile posting/commenting interface
      const participationElements = {
        postButton: page.locator('[data-testid*="post"], [data-testid*="create"]'),
        commentButton: page.locator('[data-testid*="comment"], [data-testid*="reply"]'),
        likeButton: page.locator('[data-testid*="like"], [data-testid*="heart"]'),
        shareButton: page.locator('[data-testid*="share"]')
      };
      
      const participationMetrics = {};
      
      for (const [name, locator] of Object.entries(participationElements)) {
        const isVisible = await locator.first().isVisible();
        const count = await locator.count();
        
        participationMetrics[name] = {
          visible: isVisible,
          count,
          touchTargetAdequate: false
        };
        
        if (isVisible) {
          const box = await locator.first().boundingBox();
          participationMetrics[name].touchTargetAdequate = 
            box ? (box.width >= touchTargets.minimum && box.height >= touchTargets.minimum) : false;
        }
      }
      
      // Most participation elements should be accessible
      const accessibleElements = Object.values(participationMetrics).filter((metrics: any) => 
        metrics.visible && metrics.touchTargetAdequate
      ).length;
      
      expect(accessibleElements).toBeGreaterThan(1);
      console.log('Community participation on mobile:', participationMetrics);
    });
  });

  test.describe('Coach Mobile Interface', () => {
    test('Coach dashboard mobile optimization', async ({ page }) => {
      const device = allDevices['iPad Pro 11']; // Coach might prefer tablet
      await page.setViewportSize(device.viewport);
      await page.goto('/coach-dashboard');
      
      const coachMetrics = await mobileUtils.testCoachMobileInterface();
      
      // Coach interface should be functional on mobile
      expect(coachMetrics.touchTargetsAdequate).toBe(true);
      
      console.log('Coach mobile interface metrics:', coachMetrics);
    });

    test('Mobile session management for coaches', async ({ page }) => {
      const device = allDevices['Samsung Galaxy S24 Ultra'];
      await page.setViewportSize(device.viewport);
      await page.goto('/coach-sessions');
      
      // Test mobile session scheduling and management
      const sessionElements = {
        sessionList: page.locator('[data-testid="session-list"]'),
        scheduleButton: page.locator('[data-testid="schedule-session"]'),
        sessionActions: page.locator('[data-testid^="session-action-"]'),
        clientInfo: page.locator('[data-testid="client-info"]')
      };
      
      let mobileOptimized = 0;
      
      for (const [name, locator] of Object.entries(sessionElements)) {
        if (await locator.first().isVisible()) {
          const box = await locator.first().boundingBox();
          if (box && box.width <= device.viewport.width && box.height >= touchTargets.minimum) {
            mobileOptimized++;
          }
        }
      }
      
      expect(mobileOptimized).toBeGreaterThan(1); // At least 2 elements should be mobile-optimized
    });
  });

  test.describe('Mobile Payment and Subscription', () => {
    test('Mobile payment interface', async ({ page }) => {
      const device = allDevices['iPhone 12'];
      await page.setViewportSize(device.viewport);
      await page.goto('/pricing');
      
      // Test mobile payment flow
      const paymentElements = page.locator('[data-testid*="payment"], [data-testid*="subscription"], [data-testid*="plan"]');
      const paymentCount = await paymentElements.count();
      
      if (paymentCount > 0) {
        const firstPaymentElement = paymentElements.first();
        await expect(firstPaymentElement).toBeVisible();
        
        const box = await firstPaymentElement.boundingBox();
        expect(box?.width).toBeLessThanOrEqual(device.viewport.width);
        
        // Test payment button touch targets
        const paymentButtons = page.locator('[data-testid*="buy"], [data-testid*="subscribe"], [data-testid*="upgrade"]');
        const buttonCount = await paymentButtons.count();
        
        for (let i = 0; i < Math.min(buttonCount, 3); i++) {
          const button = paymentButtons.nth(i);
          const buttonBox = await button.boundingBox();
          
          if (buttonBox) {
            expect(buttonBox.width).toBeGreaterThanOrEqual(touchTargets.recommended);
            expect(buttonBox.height).toBeGreaterThanOrEqual(touchTargets.minimum);
          }
        }
      }
    });

    test('Mobile subscription management', async ({ page }) => {
      const device = allDevices['Pixel 6'];
      await page.setViewportSize(device.viewport);
      await page.goto('/account/subscription');
      
      // Test mobile subscription management interface
      const subscriptionControls = page.locator('[data-testid*="subscription"], [data-testid*="cancel"], [data-testid*="upgrade"]');
      const controlCount = await subscriptionControls.count();
      
      if (controlCount > 0) {
        for (let i = 0; i < Math.min(controlCount, 3); i++) {
          const control = subscriptionControls.nth(i);
          
          if (await control.isVisible()) {
            const box = await control.boundingBox();
            expect(box?.height).toBeGreaterThanOrEqual(touchTargets.minimum);
            
            // Test that controls are not too close together
            if (i > 0) {
              const prevControl = subscriptionControls.nth(i - 1);
              const prevBox = await prevControl.boundingBox();
              
              if (box && prevBox) {
                const distance = Math.abs(box.y - prevBox.y);
                expect(distance).toBeGreaterThan(8); // Minimum spacing
              }
            }
          }
        }
      }
    });
  });
});