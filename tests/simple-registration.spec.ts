import { test, expect } from '@playwright/test';

test.describe('Registration Flow', () => {
  test('should load registration page', async ({ page }) => {
    // First try to load the main page
    console.log('Navigating to main page...');
    await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 10000 });
    
    console.log('Main page loaded, now navigating to registration...');
    // Navigate to registration
    await page.goto('http://localhost:5173/register', { waitUntil: 'domcontentloaded', timeout: 10000 });
    
    // Wait for the page to load
    await page.waitForLoadState('networkidle', { timeout: 5000 });
    
    // Check if we're on the registration page
    const title = await page.title();
    console.log('Page title:', title);
    
    // Look for registration form elements
    const heading = await page.textContent('h1, h2');
    console.log('Page heading:', heading);
    
    // Check for the choose option buttons
    const createButton = page.locator('text=Create New Couple Account');
    const joinButton = page.locator('text=Join Your Partner');
    
    await expect(createButton).toBeVisible();
    await expect(joinButton).toBeVisible();
  });
  
  test('should create a new couple account', async ({ page }) => {
    // Capture console messages
    page.on('console', msg => {
      if (msg.type() === 'error') {
        console.log('Browser console error:', msg.text());
      }
      if (msg.type() === 'log' && msg.text().includes('[database')) {
        console.log('Database log:', msg.text());
      }
    });
    
    // Capture network failures
    page.on('requestfailed', request => {
      console.log('Request failed:', request.url(), request.failure()?.errorText);
    });
    
    // Capture responses with errors
    page.on('response', response => {
      if (response.status() >= 400) {
        console.log('Error response:', response.status(), response.url());
      }
    });
    
    // Navigate to registration
    await page.goto('http://localhost:5173/register');
    
    // Click on "Create New Couple Account"
    await page.click('text=Create New Couple Account');
    
    // Wait for the form to appear
    await page.waitForSelector('input[name="firstName"]');
    
    // Fill in the registration form
    const timestamp = Date.now();
    const testEmail = `test-${timestamp}@example.com`;
    
    await page.fill('input[name="firstName"]', 'Test');
    await page.fill('input[name="lastName"]', 'User');
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', 'TestPassword123!');
    await page.fill('input[name="confirmPassword"]', 'TestPassword123!');
    
    console.log('Submitting registration for:', testEmail);
    
    // Submit the form
    await page.click('button[type="submit"]');
    
    // Wait for response - either success (pair code) or error
    await page.waitForTimeout(5000);
    
    // Check what happened
    const pageContent = await page.content();
    
    // Check for pair code (success)
    const pairCodeElement = page.locator('text=Your Pair Code');
    const errorElement = page.locator('[class*="red"]');
    
    if (await pairCodeElement.isVisible()) {
      console.log('Success! Registration completed.');
      const codeElement = await page.locator('code').textContent();
      console.log('Pair code:', codeElement);
    } else if (await errorElement.isVisible()) {
      const errorText = await errorElement.textContent();
      console.error('Registration failed with error:', errorText);
      throw new Error(`Registration failed: ${errorText}`);
    } else {
      console.log('Unexpected state after registration');
      // Take a screenshot for debugging
      await page.screenshot({ path: 'registration-debug.png' });
      throw new Error('Registration did not complete as expected');
    }
  });
});