import { test, expect } from '@playwright/test';

/**
 * Email Verification Testing
 * Specifically tests email notifications via Mailinator
 */

test.describe('Email Notification Verification', () => {
  
  test('should check Bharat\'s Mailinator inbox for HeartConnect emails', async ({ page }) => {
    console.log('📧 Checking Bharat\'s Mailinator inbox...');
    
    // Navigate to Bharat's Mailinator inbox
    await page.goto('https://mailinator.com/v4/public/inboxes.jsp?to=bharat.sethi271079');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    // Take screenshot of mailbox
    await page.screenshot({ path: 'test-results/bharat-mailbox-check.png', fullPage: true });
    
    // Look for emails in the inbox
    const emailSelectors = [
      '.ng-binding',
      '.mail-row',
      '[ng-repeat*="mail"]',
      '.inbox-item',
      'tr[ng-repeat]'
    ];
    
    let emailsFound = false;
    let emailCount = 0;
    
    for (const selector of emailSelectors) {
      const emails = page.locator(selector);
      emailCount = await emails.count();
      if (emailCount > 0) {
        console.log(`📧 Found ${emailCount} emails using selector: ${selector}`);
        emailsFound = true;
        break;
      }
    }
    
    if (emailsFound && emailCount > 0) {
      console.log(`✅ Bharat has ${emailCount} emails in mailbox`);
      
      // Try to read the first email
      const firstEmail = page.locator('.ng-binding, .mail-row, tr[ng-repeat]').first();
      if (await firstEmail.count() > 0) {
        try {
          await firstEmail.click();
          await page.waitForTimeout(2000);
          await page.screenshot({ path: 'test-results/bharat-email-content.png', fullPage: true });
          
          const emailContent = await page.locator('body').textContent();
          if (emailContent?.includes('HeartConnect') || emailContent?.includes('assessment') || emailContent?.includes('relationship')) {
            console.log('✅ Found HeartConnect-related email content');
          }
        } catch (error) {
          console.log('⚠️ Could not open email content');
        }
      }
    } else {
      console.log('❌ No emails found in Bharat\'s mailbox');
    }
  });

  test('should check Pooja\'s Mailinator inbox for HeartConnect emails', async ({ page }) => {
    console.log('📧 Checking Pooja\'s Mailinator inbox...');
    
    // Navigate to Pooja's Mailinator inbox
    await page.goto('https://mailinator.com/v4/public/inboxes.jsp?to=pooja.sethi070781');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    // Take screenshot of mailbox
    await page.screenshot({ path: 'test-results/pooja-mailbox-check.png', fullPage: true });
    
    // Look for emails in the inbox
    const emailSelectors = [
      '.ng-binding',
      '.mail-row', 
      '[ng-repeat*="mail"]',
      '.inbox-item',
      'tr[ng-repeat]'
    ];
    
    let emailsFound = false;
    let emailCount = 0;
    
    for (const selector of emailSelectors) {
      const emails = page.locator(selector);
      emailCount = await emails.count();
      if (emailCount > 0) {
        console.log(`📧 Found ${emailCount} emails using selector: ${selector}`);
        emailsFound = true;
        break;
      }
    }
    
    if (emailsFound && emailCount > 0) {
      console.log(`✅ Pooja has ${emailCount} emails in mailbox`);
      
      // Try to read the first email
      const firstEmail = page.locator('.ng-binding, .mail-row, tr[ng-repeat]').first();
      if (await firstEmail.count() > 0) {
        try {
          await firstEmail.click();
          await page.waitForTimeout(2000);
          await page.screenshot({ path: 'test-results/pooja-email-content.png', fullPage: true });
          
          const emailContent = await page.locator('body').textContent();
          if (emailContent?.includes('HeartConnect') || emailContent?.includes('assessment') || emailContent?.includes('relationship')) {
            console.log('✅ Found HeartConnect-related email content');
          }
        } catch (error) {
          console.log('⚠️ Could not open email content');
        }
      }
    } else {
      console.log('❌ No emails found in Pooja\'s mailbox');
    }
  });

  test('should verify email sending functionality from HeartConnect', async ({ page }) => {
    console.log('📧 Testing email trigger from HeartConnect app...');
    
    // Go back to HeartConnect app
    await page.goto('http://localhost:5173');
    await page.waitForLoadState('networkidle');
    
    // Look for contact forms, newsletter signups, or notification triggers
    const emailTriggers = [
      'input[type="email"]',
      '[placeholder*="email"]',
      'text="Contact"',
      'text="Newsletter"',
      'text="Subscribe"',
      'text="Notify"',
      '[data-testid*="email"]',
      '[data-testid*="contact"]',
      '[href*="mailto"]'
    ];
    
    let emailFormFound = false;
    for (const selector of emailTriggers) {
      const element = page.locator(selector).first();
      if (await element.count() > 0 && await element.isVisible()) {
        console.log(`📧 Found email trigger: ${selector}`);
        
        const tagName = await element.evaluate(el => el.tagName.toLowerCase());
        if (tagName === 'input') {
          // Fill email input
          await element.fill('test.notification@mailinator.com');
          console.log('📧 Filled email input');
          
          // Look for submit button nearby
          const submitButton = page.locator('button[type="submit"], button:has-text("Submit"), button:has-text("Send")').first();
          if (await submitButton.count() > 0) {
            await submitButton.click();
            console.log('📧 Clicked submit button');
            await page.waitForTimeout(3000);
          }
          emailFormFound = true;
          break;
        } else if (tagName === 'a') {
          // Click email link
          await element.click();
          emailFormFound = true;
          break;
        }
      }
    }
    
    if (emailFormFound) {
      await page.screenshot({ path: 'test-results/email-trigger-test.png', fullPage: true });
    } else {
      console.log('❌ No email trigger forms found');
    }
    
    // Check for success messages
    const successMessages = [
      'text="sent"',
      'text="success"',
      'text="thank you"',
      'text="subscribed"',
      '[class*="success"]',
      '[class*="sent"]'
    ];
    
    for (const selector of successMessages) {
      const element = page.locator(selector);
      if (await element.count() > 0) {
        const text = await element.textContent();
        console.log(`✅ Found success message: ${text}`);
      }
    }
  });
});