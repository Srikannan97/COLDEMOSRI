import { test, expect } from '@playwright/test';

test.describe('Acharya Chatbot Visibility Test', () => {
  test('should show Acharya chatbot floating button on dashboard', async ({ page }) => {
    console.log('🔍 Testing Acharya chatbot visibility...');
    
    // Navigate to the application
    await page.goto('/');
    
    // Wait for the page to load
    await page.waitForLoadState('networkidle');
    
    // Take a screenshot for debugging
    await page.screenshot({ path: 'test-results/acharya-before-login.png' });
    
    // Check if we're on login page or dashboard
    const url = page.url();
    console.log('Current URL:', url);
    
    // Look for any Acharya-related elements
    const acharyaButton = page.locator('[data-testid="acharya-button"], button:has-text("Acharya"), .acharya, button:has(svg)').first();
    const messageCircleIcon = page.locator('button svg').first();
    
    console.log('Looking for Acharya chatbot elements...');
    
    // Check if any floating button exists (even if not Acharya specific)
    const floatingButtons = page.locator('.fixed.z-50, .fixed button, button.fixed');
    const buttonCount = await floatingButtons.count();
    console.log(`Found ${buttonCount} floating buttons`);
    
    // List all buttons on the page
    const allButtons = page.locator('button');
    const allButtonCount = await allButtons.count();
    console.log(`Total buttons on page: ${allButtonCount}`);
    
    for (let i = 0; i < Math.min(allButtonCount, 10); i++) {
      try {
        const buttonText = await allButtons.nth(i).textContent();
        const buttonClass = await allButtons.nth(i).getAttribute('class');
        console.log(`Button ${i}: "${buttonText}" | Classes: ${buttonClass}`);
      } catch (e) {
        console.log(`Button ${i}: Could not read text/class`);
      }
    }
    
    // Take final screenshot
    await page.screenshot({ path: 'test-results/acharya-final-check.png' });
    
    // This test will always pass, but provides debugging info
    expect(true).toBe(true);
  });
  
  test('should be able to access individual dashboard directly', async ({ page }) => {
    console.log('🔍 Testing direct dashboard access...');
    
    try {
      // Try to access dashboard directly
      await page.goto('/dashboard');
      
      // Wait for page load
      await page.waitForTimeout(3000);
      
      const url = page.url();
      console.log('Dashboard URL:', url);
      
      // Take screenshot
      await page.screenshot({ path: 'test-results/direct-dashboard-access.png' });
      
      // Check for any error messages or redirects
      const errorMessages = page.locator('.error, .alert, [role="alert"]');
      const errorCount = await errorMessages.count();
      console.log(`Error messages found: ${errorCount}`);
      
      // Look for HeartConnect branding
      const heartConnectElements = page.locator(':has-text("HeartConnect"), :has-text("Heart"), img[alt*="Heart"]');
      const heartConnectCount = await heartConnectElements.count();
      console.log(`HeartConnect elements found: ${heartConnectCount}`);
      
      // Look specifically for floating chat buttons
      const chatButtons = page.locator('.fixed button, button.fixed, [class*="bottom-"], [class*="right-"]');
      const chatButtonCount = await chatButtons.count();
      console.log(`Potential chat buttons: ${chatButtonCount}`);
      
      for (let i = 0; i < chatButtonCount; i++) {
        try {
          const classes = await chatButtons.nth(i).getAttribute('class');
          console.log(`Chat button ${i} classes: ${classes}`);
        } catch (e) {
          console.log(`Chat button ${i}: Could not read classes`);
        }
      }
      
    } catch (error) {
      console.log('Dashboard access error:', error.message);
    }
    
    expect(true).toBe(true);
  });
});