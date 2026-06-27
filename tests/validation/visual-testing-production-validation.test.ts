/**
 * Production Validation for Visual Regression Testing Suite
 * Validates that the visual testing framework works with real browsers, real UI, and production-like conditions
 */

import { test, expect, Page, Browser, BrowserContext } from '@playwright/test';
import { promises as fs } from 'fs';
import path from 'path';

// Import the visual testing configuration
import { config as visualConfig } from '../visual/visual-regression.config';

describe('Visual Testing Framework Production Validation', () => {
  let browser: Browser;
  let context: BrowserContext;
  let page: Page;

  beforeAll(async () => {
    // Validate that all required directories exist
    const requiredDirs = [
      './tests/visual',
      './tests/visual/components',
      './tests/visual/pages', 
      './tests/visual/responsive',
      './tests/visual/themes',
      './tests/visual/interactions',
      './tests/visual/features'
    ];

    for (const dir of requiredDirs) {
      try {
        await fs.access(dir);
      } catch (error) {
        throw new Error(`Required directory missing: ${dir}`);
      }
    }
  });

  describe('Visual Testing Configuration Validation', () => {
    test('should have valid Playwright configuration', async () => {
      // Validate configuration structure
      expect(visualConfig.testDir).toBe('./tests/visual');
      expect(visualConfig.outputDir).toBe('./test-results/visual');
      expect(visualConfig.projects).toBeDefined();
      expect(visualConfig.projects.length).toBeGreaterThan(0);
      
      // Validate browser projects
      const projectNames = visualConfig.projects.map(p => p.name);
      expect(projectNames).toContain('chromium-desktop');
      expect(projectNames).toContain('firefox-desktop');
      expect(projectNames).toContain('webkit-desktop');
      
      // Validate mobile projects
      expect(projectNames).toContain('mobile-chrome');
      expect(projectNames).toContain('mobile-safari');
    });

    test('should have proper visual comparison settings', async () => {
      const firstProject = visualConfig.projects[0];
      
      expect(firstProject.use.screenshot).toBeDefined();
      expect(firstProject.use.screenshot.mode).toBe('only-on-failure');
      expect(firstProject.expect.toHaveScreenshot.threshold).toBeLessThanOrEqual(0.3);
      expect(firstProject.expect.toHaveScreenshot.maxDiffPixels).toBeDefined();
    });
  });

  describe('Real Browser Integration Validation', () => {
    test('should successfully launch Chromium browser', async () => {
      const { chromium } = await import('@playwright/test');
      
      const browser = await chromium.launch({
        headless: true,
        args: ['--disable-web-security', '--disable-features=VizDisplayCompositor']
      });
      
      expect(browser).toBeDefined();
      expect(browser.isConnected()).toBe(true);
      
      const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 }
      });
      
      const page = await context.newPage();
      
      // Test basic navigation
      await page.goto('data:text/html,<h1>Test</h1>');
      const title = await page.textContent('h1');
      expect(title).toBe('Test');
      
      await browser.close();
    });

    test('should successfully launch Firefox browser', async () => {
      const { firefox } = await import('@playwright/test');
      
      const browser = await firefox.launch({ headless: true });
      expect(browser).toBeDefined();
      expect(browser.isConnected()).toBe(true);
      
      await browser.close();
    });

    test('should successfully launch WebKit browser', async () => {
      const { webkit } = await import('@playwright/test');
      
      const browser = await webkit.launch({ headless: true });
      expect(browser).toBeDefined();
      expect(browser.isConnected()).toBe(true);
      
      await browser.close();
    });
  });

  describe('Screenshot Functionality Validation', () => {
    test('should capture full page screenshots', async () => {
      const { chromium } = await import('@playwright/test');
      const browser = await chromium.launch({ headless: true });
      const page = await browser.newPage();
      
      // Create a test page with content
      await page.setContent(`
        <html>
          <body style="margin: 0; padding: 20px; font-family: Arial, sans-serif;">
            <h1>Visual Testing Validation</h1>
            <div style="width: 300px; height: 200px; background: linear-gradient(45deg, #ff6b6b, #4ecdc4); margin: 20px 0;"></div>
            <button style="padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 4px;">Test Button</button>
          </body>
        </html>
      `);
      
      // Capture screenshot
      const screenshot = await page.screenshot({
        fullPage: true,
        animations: 'disabled'
      });
      
      expect(screenshot).toBeDefined();
      expect(screenshot.length).toBeGreaterThan(1000); // Should be a reasonable size
      
      await browser.close();
    });

    test('should capture element screenshots', async () => {
      const { chromium } = await import('@playwright/test');
      const browser = await chromium.launch({ headless: true });
      const page = await browser.newPage();
      
      await page.setContent(`
        <div id="test-element" style="width: 200px; height: 100px; background: #ff6b6b; padding: 20px;">
          Test Element
        </div>
      `);
      
      const element = page.locator('#test-element');
      const screenshot = await element.screenshot();
      
      expect(screenshot).toBeDefined();
      expect(screenshot.length).toBeGreaterThan(500);
      
      await browser.close();
    });
  });

  describe('Responsive Design Testing Validation', () => {
    test('should handle different viewport sizes', async () => {
      const { chromium } = await import('@playwright/test');
      const browser = await chromium.launch({ headless: true });
      
      const viewports = [
        { width: 390, height: 844, name: 'mobile' },
        { width: 768, height: 1024, name: 'tablet' },
        { width: 1920, height: 1080, name: 'desktop' }
      ];
      
      for (const viewport of viewports) {
        const context = await browser.newContext({ viewport });
        const page = await context.newPage();
        
        await page.setContent(`
          <div style="width: 100%; height: 100vh; background: #4ecdc4; display: flex; align-items: center; justify-content: center;">
            <h1>${viewport.name.toUpperCase()} - ${viewport.width}x${viewport.height}</h1>
          </div>
        `);
        
        const screenshot = await page.screenshot();
        expect(screenshot).toBeDefined();
        
        await context.close();
      }
      
      await browser.close();
    });
  });

  describe('Theme Testing Validation', () => {
    test('should handle CSS color scheme changes', async () => {
      const { chromium } = await import('@playwright/test');
      const browser = await chromium.launch({ headless: true });
      
      // Test light theme
      const lightContext = await browser.newContext({
        colorScheme: 'light'
      });
      const lightPage = await lightContext.newPage();
      
      await lightPage.setContent(`
        <style>
          :root { color-scheme: light; }
          body { 
            background: light-dark(white, black);
            color: light-dark(black, white);
            margin: 0;
            padding: 20px;
            font-family: Arial, sans-serif;
          }
          .card {
            background: light-dark(#f8f9fa, #343a40);
            border: 1px solid light-dark(#dee2e6, #495057);
            padding: 20px;
            border-radius: 8px;
          }
        </style>
        <div class="card">
          <h2>Light Theme Test</h2>
          <p>This content should render with light theme colors.</p>
        </div>
      `);
      
      const lightScreenshot = await lightPage.screenshot();
      expect(lightScreenshot).toBeDefined();
      
      // Test dark theme
      const darkContext = await browser.newContext({
        colorScheme: 'dark'
      });
      const darkPage = await darkContext.newPage();
      
      await darkPage.setContent(`
        <style>
          :root { color-scheme: dark; }
          body { 
            background: light-dark(white, black);
            color: light-dark(black, white);
            margin: 0;
            padding: 20px;
            font-family: Arial, sans-serif;
          }
          .card {
            background: light-dark(#f8f9fa, #343a40);
            border: 1px solid light-dark(#dee2e6, #495057);
            padding: 20px;
            border-radius: 8px;
          }
        </style>
        <div class="card">
          <h2>Dark Theme Test</h2>
          <p>This content should render with dark theme colors.</p>
        </div>
      `);
      
      const darkScreenshot = await darkPage.screenshot();
      expect(darkScreenshot).toBeDefined();
      
      // Screenshots should be different
      expect(Buffer.compare(lightScreenshot, darkScreenshot)).not.toBe(0);
      
      await lightContext.close();
      await darkContext.close();
      await browser.close();
    });
  });

  describe('Interactive State Testing Validation', () => {
    test('should capture hover states', async () => {
      const { chromium } = await import('@playwright/test');
      const browser = await chromium.launch({ headless: true });
      const page = await browser.newPage();
      
      await page.setContent(`
        <style>
          .hover-button {
            padding: 15px 30px;
            background: #007bff;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            transition: background-color 0.2s;
          }
          .hover-button:hover {
            background: #0056b3;
          }
        </style>
        <button class="hover-button">Hover Me</button>
      `);
      
      const button = page.locator('.hover-button');
      
      // Capture normal state
      const normalState = await button.screenshot();
      
      // Hover and capture hover state
      await button.hover();
      await page.waitForTimeout(300); // Wait for transition
      const hoverState = await button.screenshot();
      
      expect(normalState).toBeDefined();
      expect(hoverState).toBeDefined();
      
      // States should be different
      expect(Buffer.compare(normalState, hoverState)).not.toBe(0);
      
      await browser.close();
    });

    test('should capture focus states', async () => {
      const { chromium } = await import('@playwright/test');
      const browser = await chromium.launch({ headless: true });
      const page = await browser.newPage();
      
      await page.setContent(`
        <style>
          .focus-input {
            padding: 12px;
            border: 2px solid #ddd;
            border-radius: 4px;
            font-size: 16px;
          }
          .focus-input:focus {
            outline: none;
            border-color: #007bff;
            box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.25);
          }
        </style>
        <input class="focus-input" placeholder="Focus me" />
      `);
      
      const input = page.locator('.focus-input');
      
      // Capture normal state
      const normalState = await input.screenshot();
      
      // Focus and capture focus state
      await input.focus();
      const focusState = await input.screenshot();
      
      expect(normalState).toBeDefined();
      expect(focusState).toBeDefined();
      
      // States should be different
      expect(Buffer.compare(normalState, focusState)).not.toBe(0);
      
      await browser.close();
    });
  });

  describe('Mock Data Integration Validation', () => {
    test('should handle dynamic content with mock data', async () => {
      const { chromium } = await import('@playwright/test');
      const browser = await chromium.launch({ headless: true });
      const page = await browser.newPage();
      
      // Mock API responses
      await page.route('**/api/user/profile', async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            id: 'test-user-1',
            name: 'Test User',
            email: 'test@example.com',
            avatar: '/api/placeholder/150/150'
          })
        });
      });
      
      await page.setContent(`
        <div id="user-profile">
          <div class="loading">Loading...</div>
        </div>
        <script>
          fetch('/api/user/profile')
            .then(response => response.json())
            .then(user => {
              document.getElementById('user-profile').innerHTML = \`
                <div class="profile">
                  <img src="\${user.avatar}" alt="Avatar" width="50" height="50">
                  <h2>\${user.name}</h2>
                  <p>\${user.email}</p>
                </div>
              \`;
            });
        </script>
      `);
      
      // Wait for content to load
      await page.waitForSelector('.profile', { timeout: 5000 });
      
      const screenshot = await page.screenshot();
      expect(screenshot).toBeDefined();
      
      // Verify content is rendered
      const userName = await page.textContent('h2');
      expect(userName).toBe('Test User');
      
      await browser.close();
    });
  });

  describe('Performance and Reliability Validation', () => {
    test('should handle concurrent screenshot capture', async () => {
      const { chromium } = await import('@playwright/test');
      const browser = await chromium.launch({ headless: true });
      
      const promises = [];
      
      // Create multiple concurrent screenshot operations
      for (let i = 0; i < 5; i++) {
        promises.push((async () => {
          const context = await browser.newContext();
          const page = await context.newPage();
          
          await page.setContent(`
            <div style="padding: 20px; background: hsl(${i * 72}, 70%, 60%);">
              <h1>Concurrent Test ${i + 1}</h1>
              <p>This is test number ${i + 1} running concurrently.</p>
            </div>
          `);
          
          const screenshot = await page.screenshot();
          await context.close();
          
          return screenshot;
        })());
      }
      
      const screenshots = await Promise.all(promises);
      
      // All screenshots should be captured successfully
      expect(screenshots.length).toBe(5);
      screenshots.forEach(screenshot => {
        expect(screenshot).toBeDefined();
        expect(screenshot.length).toBeGreaterThan(500);
      });
      
      await browser.close();
    });

    test('should handle large page screenshots efficiently', async () => {
      const { chromium } = await import('@playwright/test');
      const browser = await chromium.launch({ headless: true });
      const page = await browser.newPage();
      
      // Create a large page with lots of content
      const largeContent = Array.from({ length: 100 }, (_, i) => 
        `<div style="padding: 20px; margin: 10px; background: linear-gradient(45deg, #${(i * 111111).toString(16).slice(0, 6)}, #${((i + 1) * 111111).toString(16).slice(0, 6)});">
          <h3>Section ${i + 1}</h3>
          <p>This is a large content section with lots of text and visual elements for performance testing.</p>
        </div>`
      ).join('');
      
      await page.setContent(`
        <html>
          <body style="margin: 0; font-family: Arial, sans-serif;">
            ${largeContent}
          </body>
        </html>
      `);
      
      const startTime = Date.now();
      const screenshot = await page.screenshot({
        fullPage: true,
        animations: 'disabled'
      });
      const endTime = Date.now();
      
      expect(screenshot).toBeDefined();
      expect(screenshot.length).toBeGreaterThan(10000); // Should be substantial
      
      // Should complete within reasonable time (10 seconds)
      expect(endTime - startTime).toBeLessThan(10000);
      
      await browser.close();
    });
  });

  describe('Error Handling Validation', () => {
    test('should handle navigation failures gracefully', async () => {
      const { chromium } = await import('@playwright/test');
      const browser = await chromium.launch({ headless: true });
      const page = await browser.newPage();
      
      // Try to navigate to invalid URL
      try {
        await page.goto('http://non-existent-domain-12345.com', { timeout: 5000 });
      } catch (error) {
        expect(error).toBeDefined();
      }
      
      // Should still be able to set content and capture screenshot
      await page.setContent('<h1>Fallback Content</h1>');
      const screenshot = await page.screenshot();
      
      expect(screenshot).toBeDefined();
      
      await browser.close();
    });

    test('should handle element not found scenarios', async () => {
      const { chromium } = await import('@playwright/test');
      const browser = await chromium.launch({ headless: true });
      const page = await browser.newPage();
      
      await page.setContent('<div>Test Content</div>');
      
      // Try to screenshot non-existent element
      try {
        const element = page.locator('#non-existent-element');
        await element.screenshot({ timeout: 1000 });
      } catch (error) {
        expect(error).toBeDefined();
      }
      
      // Should still be able to capture page screenshot
      const screenshot = await page.screenshot();
      expect(screenshot).toBeDefined();
      
      await browser.close();
    });
  });
});