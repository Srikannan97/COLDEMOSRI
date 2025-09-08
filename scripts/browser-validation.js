#!/usr/bin/env node

/**
 * Browser-based Application Validation
 * Uses Playwright directly to test application functionality with screenshots
 */

import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const projectRoot = '/Users/bharatsethi/projects/heartconnect/HeartConnect';

// Ensure results directory exists
try {
  mkdirSync(join(projectRoot, 'test-results/screenshots'), { recursive: true });
} catch (e) {}

async function runBrowserValidation() {
  console.log('🚀 BROWSER-BASED APPLICATION VALIDATION');
  console.log('Testing HeartConnect with real browser interaction');
  console.log('='.repeat(60));
  
  const browser = await chromium.launch({ headless: false, slowMo: 1000 });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });
  const page = await context.newPage();
  
  const results = {
    applicationLoad: false,
    dashboardAccess: false,
    acharyaChatbot: false,
    coachDashboard: false,
    spiritualAnalysis: false,
    screenshots: [],
    errors: []
  };
  
  let screenshotCounter = 1;
  
  try {
    // Test 1: Application Load
    console.log('1️⃣ Testing application load...');
    await page.goto('http://192.168.0.51:5174');
    await page.waitForTimeout(5000);
    
    const screenshot1 = `test-results/screenshots/${screenshotCounter++}-app-load.png`;
    await page.screenshot({ path: screenshot1, fullPage: true });
    results.screenshots.push(screenshot1);
    
    const reactRoot = await page.locator('#root').isVisible();
    const hasContent = await page.locator('body').textContent();
    
    if (reactRoot && hasContent && hasContent.length > 100) {
      console.log('✅ Application loads successfully');
      results.applicationLoad = true;
    } else {
      console.log('❌ Application failed to load');
      results.errors.push('Application did not load properly');
    }
    
    // Test 2: Dashboard Access
    console.log('2️⃣ Testing dashboard access...');
    await page.goto('http://192.168.0.51:5174/dashboard');
    await page.waitForTimeout(3000);
    
    const screenshot2 = `test-results/screenshots/${screenshotCounter++}-dashboard.png`;
    await page.screenshot({ path: screenshot2, fullPage: true });
    results.screenshots.push(screenshot2);
    
    const dashboardContent = await page.textContent('body');
    const hasDashboard = dashboardContent && (
      dashboardContent.includes('Dashboard') ||
      dashboardContent.includes('HeartConnect') ||
      dashboardContent.includes('Profile') ||
      dashboardContent.includes('Analysis')
    );
    
    if (hasDashboard) {
      console.log('✅ Dashboard accessible');
      results.dashboardAccess = true;
    } else {
      console.log('❌ Dashboard not accessible');
      results.errors.push('Dashboard content not found');
    }
    
    // Test 3: Acharya Chatbot Search
    console.log('3️⃣ Searching for Acharya chatbot...');
    
    const chatbotSelectors = [
      ':has-text("Acharya")',
      ':has-text("Chat")',
      'button:has-text("Chat")',
      '[class*="chat"]',
      'button[class*="chat"]',
      '.chatbot-widget',
      '.chat-widget'
    ];
    
    let chatbotFound = false;
    let chatbotElement = null;
    
    for (const selector of chatbotSelectors) {
      try {
        chatbotElement = page.locator(selector).first();
        if (await chatbotElement.isVisible({ timeout: 2000 })) {
          console.log(`✅ Found chatbot element with selector: ${selector}`);
          chatbotFound = true;
          break;
        }
      } catch (error) {
        // Continue trying other selectors
      }
    }
    
    const screenshot3 = `test-results/screenshots/${screenshotCounter++}-chatbot-search.png`;
    await page.screenshot({ path: screenshot3, fullPage: true });
    results.screenshots.push(screenshot3);
    
    if (chatbotFound) {
      results.acharyaChatbot = true;
      
      // Try to interact with chatbot
      console.log('💬 Testing chatbot interaction...');
      try {
        await chatbotElement.click();
        await page.waitForTimeout(3000);
        
        const screenshot3b = `test-results/screenshots/${screenshotCounter++}-chatbot-opened.png`;
        await page.screenshot({ path: screenshot3b, fullPage: true });
        results.screenshots.push(screenshot3b);
        
        // Look for chat input
        const chatInput = page.locator('input[placeholder*="ask"], textarea[placeholder*="ask"], input[placeholder*="message"]').first();
        if (await chatInput.isVisible({ timeout: 2000 })) {
          await chatInput.fill('What does my birth chart say about love?');
          await page.waitForTimeout(1000);
          
          const sendButton = page.locator('button:has-text("Send"), button[type="submit"]').first();
          if (await sendButton.isVisible({ timeout: 2000 })) {
            await sendButton.click();
            await page.waitForTimeout(5000);
            
            const screenshot3c = `test-results/screenshots/${screenshotCounter++}-chatbot-interaction.png`;
            await page.screenshot({ path: screenshot3c, fullPage: true });
            results.screenshots.push(screenshot3c);
            
            console.log('✅ Chatbot interaction completed');
          } else {
            console.log('⚠️ Send button not found');
          }
        } else {
          console.log('⚠️ Chat input not found');
        }
      } catch (error) {
        console.log('⚠️ Chatbot interaction error:', error.message);
      }
    } else {
      console.log('❌ Acharya chatbot not found');
      results.errors.push('Acharya chatbot widget not located');
    }
    
    // Test 4: Spiritual Analysis Pages
    console.log('4️⃣ Testing spiritual analysis pages...');
    
    const spiritualRoutes = ['/spiritual-data', '/spiritual', '/analysis-hub'];
    let spiritualFound = false;
    
    for (const route of spiritualRoutes) {
      try {
        await page.goto(`http://192.168.0.51:5174${route}`);
        await page.waitForTimeout(3000);
        
        const pageContent = await page.textContent('body');
        const hasContent = pageContent && pageContent.length > 100;
        
        if (hasContent) {
          console.log(`✅ Spiritual analysis page found at: ${route}`);
          spiritualFound = true;
          
          const screenshot4 = `test-results/screenshots/${screenshotCounter++}-spiritual-${route.replace('/', '')}.png`;
          await page.screenshot({ path: screenshot4, fullPage: true });
          results.screenshots.push(screenshot4);
          
          // Look for Acharya chatbot on spiritual pages too
          const acharyaOnSpiritual = await page.locator(':has-text("Acharya"), [class*="chat"]').first().isVisible({ timeout: 2000 }).catch(() => false);
          if (acharyaOnSpiritual) {
            console.log(`✅ Acharya chatbot also available on ${route}`);
          }
          
          break;
        }
      } catch (error) {
        console.log(`⚠️ Route ${route} error:`, error.message);
      }
    }
    
    results.spiritualAnalysis = spiritualFound;
    
    // Test 5: Coach Dashboard
    console.log('5️⃣ Testing coach dashboard...');
    
    try {
      await page.goto('http://192.168.0.51:5174/coach/dashboard');
      await page.waitForTimeout(3000);
      
      const screenshot5 = `test-results/screenshots/${screenshotCounter++}-coach-dashboard.png`;
      await page.screenshot({ path: screenshot5, fullPage: true });
      results.screenshots.push(screenshot5);
      
      const coachContent = await page.textContent('body');
      const hasCoachContent = coachContent && (
        coachContent.includes('Coach') ||
        coachContent.includes('Dashboard') ||
        coachContent.includes('Acharya') ||
        coachContent.includes('Conversation')
      );
      
      if (hasCoachContent) {
        console.log('✅ Coach dashboard accessible');
        results.coachDashboard = true;
        
        // Look for Acharya conversations tab
        const acharyaTab = page.locator('button:has-text("Acharya"), :has-text("Conversation")').first();
        if (await acharyaTab.isVisible({ timeout: 2000 })) {
          await acharyaTab.click();
          await page.waitForTimeout(2000);
          
          const screenshot5b = `test-results/screenshots/${screenshotCounter++}-coach-acharya-tab.png`;
          await page.screenshot({ path: screenshot5b, fullPage: true });
          results.screenshots.push(screenshot5b);
          
          console.log('✅ Coach Acharya monitoring tab found');
        } else {
          console.log('⚠️ Coach Acharya tab not immediately visible');
        }
      } else {
        console.log('⚠️ Coach dashboard may require authentication');
        results.coachDashboard = false;
      }
    } catch (error) {
      console.log('❌ Coach dashboard error:', error.message);
      results.errors.push(`Coach dashboard error: ${error.message}`);
    }
    
    // Final screenshot - complete dashboard
    await page.goto('http://192.168.0.51:5174/dashboard');
    await page.waitForTimeout(2000);
    
    const finalScreenshot = `test-results/screenshots/${screenshotCounter++}-final-complete-view.png`;
    await page.screenshot({ path: finalScreenshot, fullPage: true });
    results.screenshots.push(finalScreenshot);
    
  } catch (error) {
    console.error('❌ Browser validation error:', error);
    results.errors.push(`Browser validation error: ${error.message}`);
    
    const errorScreenshot = `test-results/screenshots/error-${Date.now()}.png`;
    await page.screenshot({ path: errorScreenshot, fullPage: true });
    results.screenshots.push(errorScreenshot);
  } finally {
    await browser.close();
  }
  
  // Generate Report
  console.log('\n📊 BROWSER VALIDATION RESULTS:');
  console.log('='.repeat(60));
  
  const testResults = [
    { name: 'Application Load', status: results.applicationLoad },
    { name: 'Dashboard Access', status: results.dashboardAccess },
    { name: 'Acharya Chatbot', status: results.acharyaChatbot },
    { name: 'Spiritual Analysis', status: results.spiritualAnalysis },
    { name: 'Coach Dashboard', status: results.coachDashboard }
  ];
  
  testResults.forEach(test => {
    const emoji = test.status ? '✅' : '❌';
    console.log(`${emoji} ${test.name}: ${test.status ? 'PASS' : 'FAIL'}`);
  });
  
  const passedTests = testResults.filter(t => t.status).length;
  const totalTests = testResults.length;
  const successRate = (passedTests / totalTests) * 100;
  
  console.log('='.repeat(60));
  console.log(`📈 SUMMARY:`);
  console.log(`   Tests Passed: ${passedTests}/${totalTests}`);
  console.log(`   Success Rate: ${successRate.toFixed(1)}%`);
  console.log(`   Screenshots: ${results.screenshots.length} captured`);
  console.log(`   Errors: ${results.errors.length}`);
  
  if (results.errors.length > 0) {
    console.log('\n⚠️ ERRORS:');
    results.errors.forEach(error => console.log(`   - ${error}`));
  }
  
  console.log('\n📸 SCREENSHOTS CAPTURED:');
  results.screenshots.forEach(screenshot => console.log(`   - ${screenshot}`));
  
  // Generate HTML Report
  const htmlReport = `
<!DOCTYPE html>
<html>
<head>
    <title>HeartConnect Browser Validation Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; margin-bottom: 20px; }
        .summary { background: white; padding: 20px; border-radius: 10px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .test-result { margin: 10px 0; padding: 15px; border-radius: 8px; }
        .pass { background: #d4edda; border-left: 4px solid #28a745; }
        .fail { background: #f8d7da; border-left: 4px solid #dc3545; }
        .screenshots { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 20px; margin: 20px 0; }
        .screenshot { background: white; padding: 15px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); text-align: center; }
        .screenshot img { max-width: 100%; height: auto; border: 2px solid #ddd; border-radius: 8px; }
        .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 20px 0; }
        .stat { background: white; padding: 20px; border-radius: 10px; text-align: center; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .stat-number { font-size: 2em; font-weight: bold; color: #667eea; }
        .errors { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🚀 HeartConnect Browser Validation Report</h1>
        <p>Comprehensive browser-based testing with real user interactions</p>
        <p>Generated: ${new Date().toISOString()}</p>
    </div>

    <div class="stats">
        <div class="stat">
            <div class="stat-number">${passedTests}/${totalTests}</div>
            <div>Tests Passed</div>
        </div>
        <div class="stat">
            <div class="stat-number">${successRate.toFixed(1)}%</div>
            <div>Success Rate</div>
        </div>
        <div class="stat">
            <div class="stat-number">${results.screenshots.length}</div>
            <div>Screenshots</div>
        </div>
        <div class="stat">
            <div class="stat-number">${results.errors.length}</div>
            <div>Errors</div>
        </div>
    </div>

    <div class="summary">
        <h2>🔍 Test Results</h2>
        ${testResults.map(test => `
            <div class="test-result ${test.status ? 'pass' : 'fail'}">
                <strong>${test.status ? '✅' : '❌'} ${test.name}</strong>
                <p>Status: ${test.status ? 'PASSED' : 'FAILED'}</p>
            </div>
        `).join('')}
    </div>

    ${results.errors.length > 0 ? `
    <div class="errors">
        <h3>⚠️ Issues Found</h3>
        <ul>
            ${results.errors.map(error => `<li>${error}</li>`).join('')}
        </ul>
    </div>
    ` : ''}

    <div class="screenshots">
        <h2 style="grid-column: 1 / -1;">📸 Application Screenshots</h2>
        ${results.screenshots.map((screenshot, index) => `
            <div class="screenshot">
                <h4>Screenshot ${index + 1}</h4>
                <img src="${screenshot.replace('test-results/', '')}" alt="Screenshot ${index + 1}">
                <p><small>${screenshot}</small></p>
            </div>
        `).join('')}
    </div>

    <div style="text-align: center; margin: 40px 0; color: #666;">
        <p>HeartConnect Application - Browser Validation Report</p>
        <p>All screenshots and detailed results available in test-results/ directory</p>
    </div>
</body>
</html>`;
  
  writeFileSync(join(projectRoot, 'test-results/browser-validation-report.html'), htmlReport);
  console.log('\n📄 Detailed HTML report saved to: test-results/browser-validation-report.html');
  
  console.log('\n✅ BROWSER VALIDATION COMPLETE');
  
  if (successRate >= 80) {
    console.log('🎉 Application is healthy and functional!');
  } else if (successRate >= 60) {
    console.log('⚠️ Application is mostly functional with some issues to address.');
  } else {
    console.log('❌ Application has significant issues that need attention.');
  }
  
  return { passedTests, totalTests, successRate, results };
}

// Run the validation
runBrowserValidation().catch(console.error);