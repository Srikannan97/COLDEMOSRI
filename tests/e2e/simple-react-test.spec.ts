/**
 * Simple React Test - Minimal test to check React rendering
 */

import { test, expect } from '@playwright/test';

test('Simple React rendering check', async ({ page }) => {
  console.log('🔍 Testing basic React rendering...');
  
  // Capture console logs and errors
  const logs: string[] = [];
  const errors: string[] = [];
  
  page.on('console', msg => {
    const text = `${msg.type()}: ${msg.text()}`;
    logs.push(text);
    console.log(text);
  });
  
  page.on('pageerror', error => {
    const errorText = `ERROR: ${error.message}`;
    errors.push(errorText);
    console.error(errorText);
  });
  
  // Navigate to root
  await page.goto('http://localhost:5173/');
  
  // Wait briefly for errors to appear
  await page.waitForTimeout(3000);
  
  // Check if there's any content in the root div
  const rootContent = await page.$eval('#root', el => ({
    hasContent: el.innerHTML.length > 0,
    innerHTML: el.innerHTML.substring(0, 200)
  }));
  
  console.log('Root has content:', rootContent.hasContent);
  console.log('Root HTML preview:', rootContent.innerHTML);
  
  // Log summary
  console.log(`Console messages: ${logs.length}`);
  console.log(`Page errors: ${errors.length}`);
  
  if (errors.length > 0) {
    console.log('🔴 Errors found:');
    errors.forEach(err => console.log(`  ${err}`));
  }
  
  // Take screenshot for analysis
  await page.screenshot({ 
    path: 'test-results/simple-react-test.png', 
    fullPage: true 
  });
  
  // Basic assertion
  expect(rootContent.hasContent).toBe(true);
});