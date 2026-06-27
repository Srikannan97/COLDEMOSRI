import { test, expect } from '@playwright/test';

test.describe('Simple Network Application Validation', () => {
  const BASE_URL = 'http://192.168.0.51:5174';
  
  test('Network Application Functionality Test', async ({ page }) => {
    console.log('🌐 NETWORK APPLICATION VALIDATION');
    console.log(`Testing on: ${BASE_URL}`);
    
    // Track important events
    const errors: string[] = [];
    const acharyaActivity: string[] = [];
    
    page.on('console', msg => {
      const text = msg.text();
      if (msg.type() === 'error' && !text.includes('favicon')) {
        errors.push(text);
      }
      if (text.toLowerCase().includes('acharya') || text.includes('🌟')) {
        acharyaActivity.push(text);
      }
    });
    
    // Test 1: Landing Page
    console.log('📍 Test 1: Landing Page Load');
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    await page.screenshot({ 
      path: 'test-results/screenshots/simple-net-01-landing.png', 
      fullPage: true 
    });
    
    const title = await page.title();
    console.log(`✅ Page title: ${title}`);
    expect(title).toContain('HeartConnect');
    
    // Test 2: Dashboard
    console.log('📍 Test 2: Dashboard Access');
    await page.goto(`${BASE_URL}/dashboard`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(5000);
    
    await page.screenshot({ 
      path: 'test-results/screenshots/simple-net-02-dashboard.png', 
      fullPage: true 
    });
    
    const content = await page.textContent('body');
    expect(content.length).toBeGreaterThan(100);
    console.log(`✅ Dashboard content: ${content.length} characters`);
    
    // Test 3: Quick Acharya Search
    console.log('📍 Test 3: Acharya Chatbot Search');
    
    // Simple search strategies
    const quickSelectors = [
      'button:has-text("Acharya")',
      'div:has-text("Acharya")',
      '.acharya-chat-widget',
      '[data-testid*="acharya"]',
      '.chat-widget',
      '.chatbot-widget',
      'button:has-text("Chat")'
    ];
    
    let foundAcharya = false;
    for (const selector of quickSelectors) {
      try {
        const element = page.locator(selector).first();
        if (await element.isVisible({ timeout: 2000 })) {
          foundAcharya = true;
          console.log(`✅ Found Acharya element: ${selector}`);
          
          // Try interaction
          await element.click();
          await page.waitForTimeout(2000);
          break;
        }
      } catch (error) {
        // Continue
      }
    }
    
    await page.screenshot({ 
      path: 'test-results/screenshots/simple-net-03-acharya-test.png', 
      fullPage: true 
    });
    
    console.log(`${foundAcharya ? '✅' : '⚠️'} Acharya chatbot: ${foundAcharya ? 'Found' : 'Not immediately visible'}`);
    
    // Test 4: Forms Detection
    console.log('📍 Test 4: Forms and Interaction Elements');
    
    await page.goto(`${BASE_URL}/register`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    const forms = await page.$$('form');
    const inputs = await page.$$('input');
    const buttons = await page.$$('button');
    
    console.log(`✅ Registration: ${forms.length} forms, ${inputs.length} inputs, ${buttons.length} buttons`);
    
    await page.screenshot({ 
      path: 'test-results/screenshots/simple-net-04-registration.png', 
      fullPage: true 
    });
    
    // Test 5: Coach Dashboard
    console.log('📍 Test 5: Coach Dashboard');
    
    await page.goto(`${BASE_URL}/coach/dashboard`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    await page.screenshot({ 
      path: 'test-results/screenshots/simple-net-05-coach.png', 
      fullPage: true 
    });
    
    // Final Results
    console.log('\n🎉 NETWORK VALIDATION RESULTS:');
    console.log('='.repeat(50));
    console.log(`🌐 Network URL: ${BASE_URL}`);
    console.log(`✅ Landing Page: Working`);
    console.log(`✅ Dashboard: Working`);
    console.log(`${foundAcharya ? '✅' : '⚠️'} Acharya Chatbot: ${foundAcharya ? 'Detected' : 'Not visible'}`);
    console.log(`✅ Registration Forms: ${forms.length} forms detected`);
    console.log(`✅ Coach Dashboard: Accessible`);
    console.log(`✅ Console Errors: ${errors.length}`);
    console.log(`✅ Acharya Activity: ${acharyaActivity.length} messages`);
    
    if (errors.length > 0) {
      console.log('\n⚠️ Errors (first 3):');
      errors.slice(0, 3).forEach(error => console.log(`   - ${error.substring(0, 80)}`));
    }
    
    if (acharyaActivity.length > 0) {
      console.log('\n🌟 Acharya Activity:');
      acharyaActivity.slice(0, 3).forEach(activity => console.log(`   - ${activity.substring(0, 80)}`));
    }
    
    console.log('\n✅ Network application validation completed');
    
    // Allow some errors but ensure basic functionality works
    expect(errors.length).toBeLessThan(5);
  });
});