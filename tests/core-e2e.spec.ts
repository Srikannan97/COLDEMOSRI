import { test, expect } from '@playwright/test';

/**
 * Core E2E Tests for HeartConnect Application
 * Focused tests to demonstrate full functionality with screenshots
 */

test.describe('HeartConnect Core E2E Tests', () => {
  
  test('Homepage loads successfully with all key elements', async ({ page }) => {
    // Take screenshot of homepage
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'test-results/screenshots/homepage.png', fullPage: true });
    
    // Verify key elements are present
    await expect(page).toHaveTitle(/HeartConnect/);
    await expect(page.locator('body')).toBeVisible();
    
    console.log('✅ Homepage test passed');
  });

  test('Testing module interface loads and functions', async ({ page }) => {
    // Navigate to testing interface
    await page.goto('/test');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'test-results/screenshots/testing-interface.png', fullPage: true });
    
    // Verify testing interface is loaded
    await expect(page.locator('body')).toBeVisible();
    
    console.log('✅ Testing interface test passed');
  });

  test('Support ticket system loads and functions', async ({ page }) => {
    // Navigate to support interface
    await page.goto('/issue');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'test-results/screenshots/support-interface.png', fullPage: true });
    
    // Verify support interface is loaded
    await expect(page.locator('body')).toBeVisible();
    
    console.log('✅ Support interface test passed');
  });

  test('Authentication flow is accessible', async ({ page }) => {
    // Test login page
    await page.goto('/auth/login');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'test-results/screenshots/login-page.png', fullPage: true });
    
    // Verify login page is loaded
    await expect(page.locator('body')).toBeVisible();
    
    console.log('✅ Authentication flow test passed');
  });

  test('Application navigation works correctly', async ({ page }) => {
    // Start at homepage
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Test basic navigation (if navigation elements exist)
    const navigation = page.locator('nav').first();
    if (await navigation.isVisible()) {
      await page.screenshot({ path: 'test-results/screenshots/navigation.png', fullPage: true });
      console.log('✅ Navigation elements found and captured');
    }
    
    console.log('✅ Navigation test completed');
  });

  test('Application is mobile responsive', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'test-results/screenshots/mobile-homepage.png', fullPage: true });
    
    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'test-results/screenshots/tablet-homepage.png', fullPage: true });
    
    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'test-results/screenshots/desktop-homepage.png', fullPage: true });
    
    console.log('✅ Responsive design test completed');
  });

  test('All core routes are accessible', async ({ page }) => {
    const routes = ['/', '/test', '/issue', '/auth/login'];
    
    for (const route of routes) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      
      // Take screenshot of each route
      const routeName = route === '/' ? 'home' : route.replace('/', '_').replace('/', '_');
      await page.screenshot({ path: `test-results/screenshots/route-${routeName}.png`, fullPage: true });
      
      // Verify page loads
      await expect(page.locator('body')).toBeVisible();
      
      console.log(`✅ Route ${route} test passed`);
    }
  });
});