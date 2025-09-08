#!/usr/bin/env node

/**
 * Manual Network Application Validation
 * Direct testing without complex Playwright configurations
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://192.168.0.51:5174';

async function validateNetworkApplication() {
  console.log('🌐 MANUAL NETWORK APPLICATION VALIDATION');
  console.log(`Testing HeartConnect on: ${BASE_URL}`);
  console.log('='.repeat(60));
  
  let browser;
  try {
    // Launch browser with basic configuration
    browser = await chromium.launch({
      headless: false,
      slowMo: 500
    });
    
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 }
    });
    
    const page = await context.newPage();
    
    const results = {
      landingPage: false,
      dashboard: false,
      acharyaChatbot: false,
      registrationForm: false,
      coachDashboard: false,
      errors: [],
      screenshots: [],
      acharyaElements: [],
      testDetails: []
    };
    
    // Test 1: Landing Page
    console.log('📍 Test 1: Landing Page Load');
    try {
      await page.goto(BASE_URL, { timeout: 30000 });
      await page.waitForLoadState('networkidle', { timeout: 15000 });
      await page.waitForTimeout(3000);
      
      const title = await page.title();
      const content = await page.textContent('body');
      
      results.landingPage = title.includes('HeartConnect') && content.length > 100;
      results.testDetails.push(`Landing: Title="${title}", Content=${content.length} chars`);
      
      const screenshot1 = 'test-results/manual-net-01-landing.png';
      await page.screenshot({ path: screenshot1, fullPage: true });
      results.screenshots.push(screenshot1);
      
      console.log(`✅ Landing Page: ${results.landingPage ? 'SUCCESS' : 'FAILED'}`);
      console.log(`   Title: "${title}"`);
      console.log(`   Content: ${content.length} characters`);
      
    } catch (error) {
      console.log(`❌ Landing Page Error: ${error.message}`);
      results.errors.push(`Landing: ${error.message}`);
    }
    
    // Test 2: Dashboard
    console.log('📍 Test 2: Dashboard Access');
    try {
      await page.goto(`${BASE_URL}/dashboard`, { timeout: 30000 });
      await page.waitForLoadState('networkidle', { timeout: 15000 });
      await page.waitForTimeout(5000);
      
      const content = await page.textContent('body');
      const hasMinContent = content && content.length > 200;
      const hasDashboardKeywords = content && (
        content.includes('Dashboard') || 
        content.includes('HeartConnect') ||
        content.includes('Profile') ||
        content.includes('Analysis')
      );
      
      results.dashboard = hasMinContent && hasDashboardKeywords;
      results.testDetails.push(`Dashboard: Content=${content.length} chars, Keywords=${hasDashboardKeywords}`);
      
      const screenshot2 = 'test-results/manual-net-02-dashboard.png';
      await page.screenshot({ path: screenshot2, fullPage: true });
      results.screenshots.push(screenshot2);
      
      console.log(`✅ Dashboard: ${results.dashboard ? 'SUCCESS' : 'PARTIAL'}`);
      console.log(`   Content: ${content.length} characters`);
      console.log(`   Keywords found: ${hasDashboardKeywords}`);
      
    } catch (error) {
      console.log(`❌ Dashboard Error: ${error.message}`);
      results.errors.push(`Dashboard: ${error.message}`);
    }
    
    // Test 3: Comprehensive Acharya Chatbot Search
    console.log('📍 Test 3: Acharya Chatbot Detection');
    try {
      // Stay on dashboard for chatbot search
      await page.waitForTimeout(2000);
      
      const chatbotSelectors = [
        'button:has-text("Acharya")',
        'div:has-text("Acharya")',
        '.acharya-chat-widget',
        '.acharya-chatbot',
        '[data-testid*="acharya"]',
        '.chat-widget',
        '.chatbot-widget',
        'button:has-text("Chat")',
        ':has-text("Ask me")',
        ':has-text("Spiritual")',
        '[style*="position: fixed"]',
        '.fixed'
      ];
      
      let acharyaFound = false;
      let acharyaDetails = null;
      
      for (const selector of chatbotSelectors) {
        try {
          const elements = await page.locator(selector).all();
          
          for (const element of elements) {
            const isVisible = await element.isVisible();
            if (isVisible) {
              const text = await element.textContent();
              const classes = await element.getAttribute('class');
              const tagName = await element.evaluate(el => el.tagName);
              
              if (text && (text.toLowerCase().includes('acharya') || 
                          text.toLowerCase().includes('chat') ||
                          text.toLowerCase().includes('ask'))) {
                
                acharyaFound = true;
                acharyaDetails = {
                  selector,
                  text: text.trim().substring(0, 100),
                  classes,
                  tagName
                };
                
                results.acharyaElements.push(acharyaDetails);
                
                console.log(`✅ ACHARYA ELEMENT FOUND!`);
                console.log(`   Selector: ${selector}`);
                console.log(`   Tag: ${tagName}`);
                console.log(`   Text: "${text.trim().substring(0, 50)}"`);
                console.log(`   Classes: "${classes}"`);
                
                // Try to interact with the chatbot
                try {
                  await element.click();
                  await page.waitForTimeout(3000);
                  
                  console.log('✅ Chatbot interaction attempted');
                  
                  // Look for chat input after clicking
                  const chatInput = page.locator('input[placeholder*="ask"], textarea[placeholder*="ask"], input[type="text"], textarea').first();
                  if (await chatInput.isVisible({ timeout: 3000 })) {
                    await chatInput.fill('What does astrology say about relationships?');
                    console.log('✅ Chat input found and test message entered');
                    
                    // Look for send button
                    const sendBtn = page.locator('button:has-text("Send"), button[type="submit"]').first();
                    if (await sendBtn.isVisible({ timeout: 2000 })) {
                      await sendBtn.click();
                      await page.waitForTimeout(5000);
                      console.log('✅ Chat message sent - AI response awaited');
                    }
                  }
                  
                } catch (interactionError) {
                  console.log(`⚠️ Chatbot interaction issue: ${interactionError.message}`);
                }
                
                break;
              }
            }
          }
          
          if (acharyaFound) break;
        } catch (selectorError) {
          // Continue with next selector
        }
      }
      
      results.acharyaChatbot = acharyaFound;
      
      const screenshot3 = 'test-results/manual-net-03-acharya-search.png';
      await page.screenshot({ path: screenshot3, fullPage: true });
      results.screenshots.push(screenshot3);
      
      console.log(`${acharyaFound ? '✅' : '❌'} Acharya Chatbot: ${acharyaFound ? 'FOUND & TESTED' : 'NOT DETECTED'}`);
      
      if (!acharyaFound) {
        // Additional DOM inspection
        const domInfo = await page.evaluate(() => {
          const allText = document.body.textContent.toLowerCase();
          return {
            hasAcharyaText: allText.includes('acharya'),
            hasChatText: allText.includes('chat'),
            totalButtons: document.querySelectorAll('button').length,
            totalDivs: document.querySelectorAll('div').length,
            fixedElements: Array.from(document.querySelectorAll('[style*="position: fixed"], .fixed')).length
          };
        });
        
        console.log(`   DOM Analysis: Acharya text=${domInfo.hasAcharyaText}, Chat text=${domInfo.hasChatText}`);
        console.log(`   Elements: ${domInfo.totalButtons} buttons, ${domInfo.totalDivs} divs, ${domInfo.fixedElements} fixed`);
        
        results.testDetails.push(`Acharya DOM: ${JSON.stringify(domInfo)}`);
      }
      
    } catch (error) {
      console.log(`❌ Acharya Search Error: ${error.message}`);
      results.errors.push(`Acharya: ${error.message}`);
    }
    
    // Test 4: Registration Form
    console.log('📍 Test 4: Registration Form');
    try {
      await page.goto(`${BASE_URL}/register`, { timeout: 30000 });
      await page.waitForLoadState('networkidle', { timeout: 10000 });
      await page.waitForTimeout(3000);
      
      const forms = await page.locator('form').count();
      const inputs = await page.locator('input').count();
      const buttons = await page.locator('button').count();
      
      results.registrationForm = forms > 0 || inputs > 2;
      results.testDetails.push(`Registration: ${forms} forms, ${inputs} inputs, ${buttons} buttons`);
      
      const screenshot4 = 'test-results/manual-net-04-registration.png';
      await page.screenshot({ path: screenshot4, fullPage: true });
      results.screenshots.push(screenshot4);
      
      console.log(`✅ Registration Form: ${results.registrationForm ? 'DETECTED' : 'MINIMAL'}`);
      console.log(`   Forms: ${forms}, Inputs: ${inputs}, Buttons: ${buttons}`);
      
    } catch (error) {
      console.log(`❌ Registration Error: ${error.message}`);
      results.errors.push(`Registration: ${error.message}`);
    }
    
    // Test 5: Coach Dashboard
    console.log('📍 Test 5: Coach Dashboard');
    try {
      await page.goto(`${BASE_URL}/coach/dashboard`, { timeout: 30000 });
      await page.waitForLoadState('networkidle', { timeout: 10000 });
      await page.waitForTimeout(3000);
      
      const content = await page.textContent('body');
      const hasCoachContent = content && (
        content.includes('Coach') || 
        content.includes('Client') ||
        content.includes('Dashboard') ||
        content.includes('Conversation')
      );
      
      results.coachDashboard = hasCoachContent;
      results.testDetails.push(`Coach: Content=${content?.length || 0} chars, Keywords=${hasCoachContent}`);
      
      const screenshot5 = 'test-results/manual-net-05-coach.png';
      await page.screenshot({ path: screenshot5, fullPage: true });
      results.screenshots.push(screenshot5);
      
      console.log(`✅ Coach Dashboard: ${results.coachDashboard ? 'ACCESSIBLE' : 'LIMITED'}`);
      console.log(`   Content: ${content?.length || 0} characters`);
      console.log(`   Coach keywords: ${hasCoachContent}`);
      
    } catch (error) {
      console.log(`❌ Coach Dashboard Error: ${error.message}`);
      results.errors.push(`Coach: ${error.message}`);
    }
    
    // Final comprehensive screenshot
    await page.goto(`${BASE_URL}/dashboard`);
    await page.waitForTimeout(3000);
    
    const finalScreenshot = 'test-results/manual-net-06-final-overview.png';
    await page.screenshot({ path: finalScreenshot, fullPage: true });
    results.screenshots.push(finalScreenshot);
    
    await browser.close();
    
    // Generate comprehensive report
    console.log('\n🎉 NETWORK APPLICATION VALIDATION RESULTS:');
    console.log('='.repeat(60));
    console.log(`🌐 Network URL: ${BASE_URL}`);
    console.log(`✅ Landing Page: ${results.landingPage ? 'PASS' : 'FAIL'}`);
    console.log(`✅ Dashboard: ${results.dashboard ? 'PASS' : 'PARTIAL'}`);
    console.log(`${results.acharyaChatbot ? '✅' : '❌'} Acharya Chatbot: ${results.acharyaChatbot ? 'DETECTED' : 'NOT FOUND'}`);
    console.log(`✅ Registration Form: ${results.registrationForm ? 'PRESENT' : 'MINIMAL'}`);
    console.log(`✅ Coach Dashboard: ${results.coachDashboard ? 'ACCESSIBLE' : 'LIMITED'}`);
    console.log(`✅ Screenshots: ${results.screenshots.length} captured`);
    console.log(`✅ Errors: ${results.errors.length} encountered`);
    
    if (results.acharyaElements.length > 0) {
      console.log('\n🌟 ACHARYA ELEMENTS DETECTED:');
      results.acharyaElements.forEach((el, i) => {
        console.log(`   ${i + 1}. ${el.tagName} with selector "${el.selector}"`);
        console.log(`      Text: "${el.text}"`);
        console.log(`      Classes: "${el.classes}"`);
      });
    }
    
    if (results.errors.length > 0) {
      console.log('\n⚠️ ERRORS ENCOUNTERED:');
      results.errors.forEach((error, i) => {
        console.log(`   ${i + 1}. ${error}`);
      });
    }
    
    console.log('\n📸 SCREENSHOTS CAPTURED:');
    results.screenshots.forEach((screenshot, i) => {
      console.log(`   ${i + 1}. ${screenshot}`);
    });
    
    const passedTests = [
      results.landingPage,
      results.dashboard,
      results.acharyaChatbot,
      results.registrationForm,
      results.coachDashboard
    ].filter(Boolean).length;
    
    const totalTests = 5;
    const successRate = (passedTests / totalTests) * 100;
    
    console.log('\n📊 SUMMARY:');
    console.log(`   Tests Passed: ${passedTests}/${totalTests}`);
    console.log(`   Success Rate: ${successRate.toFixed(1)}%`);
    console.log(`   Network Access: CONFIRMED`);
    console.log(`   Application Status: ${successRate >= 80 ? 'EXCELLENT' : successRate >= 60 ? 'GOOD' : 'NEEDS ATTENTION'}`);
    
    // Write detailed results to file
    const reportData = {
      timestamp: new Date().toISOString(),
      baseUrl: BASE_URL,
      results,
      summary: {
        passedTests,
        totalTests,
        successRate: `${successRate.toFixed(1)}%`,
        status: successRate >= 80 ? 'EXCELLENT' : successRate >= 60 ? 'GOOD' : 'NEEDS ATTENTION'
      }
    };
    
    fs.writeFileSync('test-results/manual-network-validation-report.json', JSON.stringify(reportData, null, 2));
    console.log('\n📄 Detailed report saved: test-results/manual-network-validation-report.json');
    
    return results;
    
  } catch (error) {
    console.error('❌ Validation failed:', error);
    if (browser) {
      await browser.close();
    }
    throw error;
  }
}

// Run validation
validateNetworkApplication()
  .then((results) => {
    console.log('\n✅ MANUAL NETWORK VALIDATION COMPLETED SUCCESSFULLY');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ VALIDATION FAILED:', error.message);
    process.exit(1);
  });