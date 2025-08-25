import { test, expect } from '@playwright/test';

/**
 * Live Application Testing Suite
 * Tests the running HeartConnect application on localhost:5173
 */

test.describe('HeartConnect Live Application Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Navigate to the live application
    await page.goto('http://localhost:5173');
  });

  test('should load the application homepage', async ({ page }) => {
    // Wait for the page to load
    await page.waitForLoadState('networkidle');
    
    // Check if the title is correct
    await expect(page).toHaveTitle(/HeartConnect/);
    
    // Take a screenshot of the homepage
    await page.screenshot({ path: 'test-results/homepage.png', fullPage: true });
    
    // Check for main navigation elements
    const navigation = page.locator('nav, header, [data-testid*="nav"]');
    if (await navigation.count() > 0) {
      await expect(navigation.first()).toBeVisible();
      console.log('✅ Navigation found');
    } else {
      console.log('❌ Navigation not found');
    }
  });

  test('should display landing page content', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Look for common landing page elements
    const headings = page.locator('h1, h2, h3');
    const headingCount = await headings.count();
    
    console.log(`Found ${headingCount} headings on the page`);
    
    if (headingCount > 0) {
      const firstHeading = await headings.first().textContent();
      console.log(`First heading: ${firstHeading}`);
      expect(firstHeading).toBeTruthy();
    }
    
    // Look for buttons
    const buttons = page.locator('button, a[role="button"], [data-testid*="button"]');
    const buttonCount = await buttons.count();
    console.log(`Found ${buttonCount} buttons on the page`);
    
    // Check for common therapy/relationship terms
    const bodyText = await page.locator('body').textContent();
    const relationshipTerms = ['heart', 'connect', 'love', 'relationship', 'therapy', 'couple', 'partner'];
    const foundTerms = relationshipTerms.filter(term => 
      bodyText?.toLowerCase().includes(term.toLowerCase())
    );
    console.log(`Found relationship terms: ${foundTerms.join(', ')}`);
  });

  test('should handle authentication flows', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Look for login/signup elements
    const authElements = page.locator('[data-testid*="login"], [data-testid*="signup"], [data-testid*="auth"], [href*="login"], [href*="signup"], [href*="sign"]');
    const authCount = await authElements.count();
    
    console.log(`Found ${authCount} authentication elements`);
    
    if (authCount > 0) {
      console.log('✅ Authentication elements found');
      
      // Try to click on first auth element
      try {
        await authElements.first().click();
        await page.waitForTimeout(2000);
        
        // Check if we navigated to a login/signup page
        const currentUrl = page.url();
        console.log(`Navigated to: ${currentUrl}`);
        
        // Take screenshot of auth page
        await page.screenshot({ path: 'test-results/auth-page.png', fullPage: true });
        
      } catch (error) {
        console.log(`Auth navigation failed: ${error}`);
      }
    } else {
      console.log('❌ No authentication elements found');
    }
  });

  test('should check responsive design', async ({ page }) => {
    // Test desktop view
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'test-results/desktop-view.png', fullPage: true });
    
    // Test tablet view
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'test-results/tablet-view.png', fullPage: true });
    
    // Test mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'test-results/mobile-view.png', fullPage: true });
    
    console.log('✅ Responsive design screenshots captured');
  });

  test('should check page performance', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto('http://localhost:5173');
    await page.waitForLoadState('networkidle');
    
    const loadTime = Date.now() - startTime;
    console.log(`Page load time: ${loadTime}ms`);
    
    // Performance should be under 3 seconds
    expect(loadTime).toBeLessThan(3000);
    
    // Check for console errors
    const logs: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        logs.push(`Console error: ${msg.text()}`);
      }
    });
    
    // Wait a bit to catch any console errors
    await page.waitForTimeout(2000);
    
    if (logs.length > 0) {
      console.log('Console errors detected:');
      logs.forEach(log => console.log(log));
    } else {
      console.log('✅ No console errors detected');
    }
  });

  test('should test basic functionality', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Test form interactions if any forms exist
    const forms = page.locator('form');
    const formCount = await forms.count();
    console.log(`Found ${formCount} forms on the page`);
    
    if (formCount > 0) {
      const form = forms.first();
      
      // Look for input fields
      const inputs = form.locator('input, select, textarea');
      const inputCount = await inputs.count();
      console.log(`Found ${inputCount} form inputs`);
      
      if (inputCount > 0) {
        try {
          // Try to interact with the first input
          const firstInput = inputs.first();
          await firstInput.click();
          await firstInput.fill('test@example.com');
          console.log('✅ Form interaction successful');
        } catch (error) {
          console.log(`Form interaction failed: ${error}`);
        }
      }
    }
    
    // Test link navigation
    const links = page.locator('a[href]');
    const linkCount = await links.count();
    console.log(`Found ${linkCount} links on the page`);
    
    // Check for broken images
    const images = page.locator('img');
    const imageCount = await images.count();
    console.log(`Found ${imageCount} images on the page`);
    
    if (imageCount > 0) {
      for (let i = 0; i < Math.min(imageCount, 5); i++) {
        const img = images.nth(i);
        const src = await img.getAttribute('src');
        if (src) {
          try {
            const response = await page.request.get(src);
            if (response.status() !== 200) {
              console.log(`❌ Broken image: ${src} (Status: ${response.status()})`);
            }
          } catch (error) {
            console.log(`❌ Image load error: ${src}`);
          }
        }
      }
    }
  });

  test('should check accessibility basics', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Check for basic accessibility elements
    const hasLandmarks = await page.locator('[role="main"], main, [role="banner"], header, [role="navigation"], nav').count();
    console.log(`Found ${hasLandmarks} landmark elements`);
    
    // Check for heading structure
    const headings = page.locator('h1, h2, h3, h4, h5, h6');
    const headingTexts = await headings.allTextContents();
    console.log('Heading structure:');
    for (let i = 0; i < headingTexts.length; i++) {
      const tagName = await headings.nth(i).evaluate(el => el.tagName.toLowerCase());
      console.log(`  ${tagName}: ${headingTexts[i]}`);
    }
    
    // Check for alt text on images
    const imagesWithoutAlt = await page.locator('img:not([alt])').count();
    if (imagesWithoutAlt > 0) {
      console.log(`❌ Found ${imagesWithoutAlt} images without alt text`);
    } else {
      console.log('✅ All images have alt text');
    }
    
    // Test keyboard navigation
    await page.keyboard.press('Tab');
    const focusedElement = page.locator(':focus');
    if (await focusedElement.count() > 0) {
      console.log('✅ Keyboard navigation working');
    } else {
      console.log('❌ No keyboard focus detected');
    }
  });

  test('should capture application state', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Capture current application state
    const url = page.url();
    const title = await page.title();
    const bodyText = await page.locator('body').textContent();
    
    console.log(`Current URL: ${url}`);
    console.log(`Page Title: ${title}`);
    console.log(`Page content length: ${bodyText?.length} characters`);
    
    // Get all interactive elements
    const buttons = await page.locator('button').count();
    const links = await page.locator('a').count();
    const inputs = await page.locator('input').count();
    const selects = await page.locator('select').count();
    
    console.log(`Interactive elements: ${buttons} buttons, ${links} links, ${inputs} inputs, ${selects} selects`);
    
    // Capture local storage and session storage if accessible
    try {
      const localStorage = await page.evaluate(() => {
        const items: { [key: string]: string } = {};
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key) {
            items[key] = localStorage.getItem(key) || '';
          }
        }
        return items;
      });
      console.log('Local Storage:', Object.keys(localStorage));
    } catch (error) {
      console.log('Could not access localStorage');
    }
  });
});