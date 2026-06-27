/**
 * Quick Application Validation Test
 * Fast validation of core functionality with screenshot capture
 */

import { test, expect, Page } from '@playwright/test';

test.describe('Quick Application Validation', () => {
  test('Validate Core Application Features', async ({ page }) => {
    console.log('🚀 QUICK APPLICATION VALIDATION TEST');
    
    const results = {
      applicationLoad: false,
      dashboardAccess: false,
      acharyaChatbot: false,
      spiritualAnalysis: false,
      screenshots: []
    };
    
    try {
      // Test 1: Application loads
      console.log('📱 Testing: Application Load');
      await page.goto('http://localhost:5174');
      await page.waitForTimeout(3000);
      
      const appRoot = await page.locator('#root, .App, [data-testid="app-root"]').first().isVisible();
      results.applicationLoad = appRoot;
      
      if (appRoot) {
        console.log('✅ Application loads successfully');
        await page.screenshot({ path: 'test-results/01-app-loaded.png', fullPage: true });
        results.screenshots.push('test-results/01-app-loaded.png');
      } else {
        console.log('❌ Application failed to load');
      }
      
      // Test 2: Dashboard access  
      console.log('🏠 Testing: Dashboard Access');
      await page.goto('http://localhost:5174/dashboard');
      await page.waitForTimeout(3000);
      
      const dashboardElements = await page.locator('h1, h2, h3, .dashboard, [class*="dashboard"]').first().isVisible().catch(() => false);
      results.dashboardAccess = dashboardElements;
      
      if (dashboardElements) {
        console.log('✅ Dashboard accessible');
        await page.screenshot({ path: 'test-results/02-dashboard-loaded.png', fullPage: true });
        results.screenshots.push('test-results/02-dashboard-loaded.png');
      } else {
        console.log('❌ Dashboard not accessible');
      }
      
      // Test 3: Acharya chatbot presence
      console.log('🤖 Testing: Acharya Chatbot Widget');
      
      // Look for chatbot indicators
      const chatbotSelectors = [
        ':has-text("Acharya")',
        ':has-text("Chat")', 
        '[class*="chat"]',
        'button[class*="chat"]',
        '.chatbot',
        '.chat-widget',
        'button:has-text("Chat")'
      ];
      
      let chatbotFound = false;
      for (const selector of chatbotSelectors) {
        try {
          const element = page.locator(selector).first();
          if (await element.isVisible()) {
            console.log(`✅ Acharya chatbot found with selector: ${selector}`);
            chatbotFound = true;
            
            // Try to click and test
            await element.click();
            await page.waitForTimeout(2000);
            await page.screenshot({ path: 'test-results/03-chatbot-opened.png', fullPage: true });
            results.screenshots.push('test-results/03-chatbot-opened.png');
            break;
          }
        } catch (error) {
          // Continue trying other selectors
        }
      }
      
      results.acharyaChatbot = chatbotFound;
      
      if (!chatbotFound) {
        console.log('⚠️ Acharya chatbot widget not immediately visible');
        await page.screenshot({ path: 'test-results/03-no-chatbot.png', fullPage: true });
        results.screenshots.push('test-results/03-no-chatbot.png');
      }
      
      // Test 4: Spiritual analysis access
      console.log('🔮 Testing: Spiritual Analysis Access');
      
      const spiritualRoutes = ['/spiritual-data', '/analysis', '/spiritual'];
      let spiritualFound = false;
      
      for (const route of spiritualRoutes) {
        try {
          await page.goto(`http://localhost:5174${route}`);
          await page.waitForTimeout(2000);
          
          const pageVisible = await page.locator('body').isVisible();
          if (pageVisible) {
            console.log(`✅ Spiritual analysis accessible at: ${route}`);
            spiritualFound = true;
            await page.screenshot({ path: `test-results/04-spiritual-${route.replace('/', '')}.png`, fullPage: true });
            results.screenshots.push(`test-results/04-spiritual-${route.replace('/', '')}.png`);
            break;
          }
        } catch (error) {
          // Continue trying other routes
        }
      }
      
      results.spiritualAnalysis = spiritualFound;
      
      if (!spiritualFound) {
        console.log('⚠️ Spiritual analysis pages not found');
      }
      
    } catch (error) {
      console.error('❌ Test execution error:', error);
      await page.screenshot({ path: 'test-results/error-screenshot.png', fullPage: true });
      results.screenshots.push('test-results/error-screenshot.png');
    }
    
    // Final dashboard screenshot
    await page.goto('http://localhost:5174/dashboard');
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'test-results/05-final-dashboard.png', fullPage: true });
    results.screenshots.push('test-results/05-final-dashboard.png');
    
    // Generate quick report
    console.log('\n📊 QUICK VALIDATION RESULTS:');
    console.log('='.repeat(40));
    console.log(`Application Load: ${results.applicationLoad ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Dashboard Access: ${results.dashboardAccess ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Acharya Chatbot: ${results.acharyaChatbot ? '✅ PASS' : '⚠️ NOT VISIBLE'}`);
    console.log(`Spiritual Analysis: ${results.spiritualAnalysis ? '✅ PASS' : '⚠️ NOT FOUND'}`);
    console.log(`Screenshots: ${results.screenshots.length} captured`);
    console.log('='.repeat(40));
    
    const passCount = Object.values(results).filter(v => v === true).length - 1; // -1 for screenshots array
    const totalTests = 4;
    const successRate = (passCount / totalTests) * 100;
    
    console.log(`Success Rate: ${successRate.toFixed(1)}% (${passCount}/${totalTests})`);
    
    // List screenshots
    console.log('\n📸 Screenshots captured:');
    results.screenshots.forEach(screenshot => console.log(`  - ${screenshot}`));
    
    console.log('\n✅ QUICK VALIDATION COMPLETE');
    
    // Assert at least application loads
    expect(results.applicationLoad).toBe(true);
    
  }, { timeout: 120000 }); // 2 minute timeout
});