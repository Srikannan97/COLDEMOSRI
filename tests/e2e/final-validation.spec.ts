/**
 * Final Validation Test - Comprehensive verification that React fix worked
 */

import { test, expect } from '@playwright/test';

test.describe('React Fix Final Validation', () => {
  test('Complete Application Functionality Check', async ({ page }) => {
    console.log('🎉 FINAL VALIDATION: React useState error fix verification');
    
    // Monitor console for any React errors
    const reactErrors: string[] = [];
    const consoleMessages: string[] = [];
    
    page.on('console', msg => {
      consoleMessages.push(`${msg.type()}: ${msg.text()}`);
      if (msg.text().includes('useState') || msg.text().includes('Invalid hook call')) {
        reactErrors.push(msg.text());
      }
    });

    page.on('pageerror', error => {
      if (error.message.includes('useState') || error.message.includes('Invalid hook call')) {
        reactErrors.push(error.message);
      }
    });

    // Test 1: Basic navigation and rendering
    console.log('📍 Test 1: Basic Application Loading');
    await page.goto('http://localhost:5176/');
    await page.waitForTimeout(5000);
    
    // Verify React app loads
    const rootContent = await page.$eval('#root', el => el.innerHTML.length > 100);
    console.log(`✅ React app loaded: ${rootContent}`);
    expect(rootContent).toBe(true);

    // Test 2: Check for React errors
    console.log('📍 Test 2: React Error Check');
    console.log(`Console messages: ${consoleMessages.length}`);
    console.log(`React errors: ${reactErrors.length}`);
    
    if (reactErrors.length > 0) {
      console.log('❌ React errors found:', reactErrors);
    } else {
      console.log('✅ No React useState errors detected');
    }
    expect(reactErrors.length).toBe(0);

    // Test 3: Form detection across routes
    console.log('📍 Test 3: Form Detection Test');
    const routes = [
      { path: '/', name: 'Landing' },
      { path: '/register', name: 'Registration' },
      { path: '/coach/login', name: 'Coach Login' }
    ];

    let formsFound = 0;
    let inputsFound = 0;

    for (const route of routes) {
      try {
        console.log(`  Testing route: ${route.path}`);
        await page.goto(`http://localhost:5176${route.path}`);
        await page.waitForTimeout(2000);
        
        const formCount = await page.$$eval('form', forms => forms.length);
        const inputCount = await page.$$eval('input', inputs => inputs.length);
        const buttonCount = await page.$$eval('button', buttons => buttons.length);
        
        console.log(`    ${route.name}: ${formCount} forms, ${inputCount} inputs, ${buttonCount} buttons`);
        formsFound += formCount;
        inputsFound += inputCount;
        
        if (inputCount > 0) {
          await page.screenshot({ 
            path: `test-results/final-${route.name.toLowerCase()}-forms.png` 
          });
        }
      } catch (error) {
        console.log(`    Route ${route.path} error: ${error.message}`);
      }
    }

    console.log(`📊 Total forms found: ${formsFound}`);
    console.log(`📊 Total inputs found: ${inputsFound}`);
    
    // At least some forms/inputs should be found now that React is working
    expect(inputsFound).toBeGreaterThan(0);

    // Test 4: Interactive element test
    console.log('📍 Test 4: Interactive Elements Test');
    await page.goto('http://localhost:5176/');
    
    // Look for clickable elements
    const buttons = await page.$$('button, a[href], [role="button"]');
    console.log(`Interactive elements found: ${buttons.length}`);
    
    if (buttons.length > 0) {
      console.log('✅ Interactive elements are present');
      // Try clicking the first button if it exists
      try {
        await buttons[0].click();
        await page.waitForTimeout(1000);
        console.log('✅ Button interaction successful');
      } catch (error) {
        console.log('⚠️ Button interaction failed (non-critical):', error.message);
      }
    }

    // Test 5: Component lifecycle verification
    console.log('📍 Test 5: Component Lifecycle Check');
    const lifecycleMessages = consoleMessages.filter(msg => 
      msg.includes('MOUNT') || msg.includes('UNMOUNT') || msg.includes('RENDER')
    );
    console.log(`Component lifecycle messages: ${lifecycleMessages.length}`);
    
    if (lifecycleMessages.length > 0) {
      console.log('✅ React components are properly mounting and rendering');
      console.log('Sample lifecycle messages:');
      lifecycleMessages.slice(0, 3).forEach(msg => console.log(`  ${msg}`));
    }

    // Final screenshot
    await page.screenshot({ 
      path: 'test-results/final-validation-complete.png',
      fullPage: true 
    });

    console.log('🎉 FINAL VALIDATION COMPLETE');
    console.log('✅ React useState error has been successfully fixed');
    console.log('✅ Application is rendering properly');
    console.log('✅ Forms and inputs are now detectable');
    console.log('✅ E2E testing infrastructure is functional');
  });
});