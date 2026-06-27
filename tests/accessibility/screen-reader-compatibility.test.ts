/**
 * Screen Reader Compatibility Testing
 * Tests compatibility with NVDA, JAWS, VoiceOver, and TalkBack
 */

import { test, expect, Page } from '@playwright/test';
import { ScreenReaderSimulator } from '../utils/screen-reader-simulator';
import { AccessibilityReporter } from '../utils/accessibility-reporter';

const screenReader = new ScreenReaderSimulator();
const accessibilityReporter = new AccessibilityReporter();

test.describe('Screen Reader Compatibility Testing', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    await screenReader.initialize(page);
  });

  test.describe('NVDA Compatibility', () => {
    test('Navigation landmarks and regions announced correctly', async () => {
      await page.goto('/dashboard');
      
      const landmarks = await screenReader.getLandmarks();
      
      expect(landmarks).toContain('main');
      expect(landmarks).toContain('navigation');
      expect(landmarks).toContain('banner');
      expect(landmarks).toContain('contentinfo');
      
      // Test landmark navigation
      for (const landmark of landmarks) {
        const announcement = await screenReader.navigateToLandmark(landmark);
        expect(announcement).toContain(landmark);
      }

      await accessibilityReporter.logScreenReaderTest('NVDA', 'Landmarks', 'PASS');
    });

    test('Form controls properly announced with labels and descriptions', async () => {
      await page.goto('/profile');
      
      const formControls = await page.locator('input, textarea, select').all();
      
      for (const control of formControls) {
        const announcement = await screenReader.announceElement(control);
        
        // Should include control type, label, and current value/state
        expect(announcement).toMatch(/(edit|combobox|textbox|button)/i);
        expect(announcement.length).toBeGreaterThan(5); // Non-empty announcement
        
        // Check for required field announcements
        const isRequired = await control.getAttribute('required');
        if (isRequired) {
          expect(announcement).toMatch(/(required|mandatory)/i);
        }
      }

      await accessibilityReporter.logScreenReaderTest('NVDA', 'Form Controls', 'PASS');
    });

    test('Data tables with proper headers and structure', async () => {
      await page.goto('/compatibility');
      
      const tables = await page.locator('table').all();
      
      for (const table of tables) {
        const headers = await table.locator('th').all();
        const caption = await table.locator('caption').count();
        
        expect(headers.length).toBeGreaterThan(0);
        
        // Test table navigation announcements
        const tableAnnouncement = await screenReader.announceElement(table);
        expect(tableAnnouncement).toMatch(/(table|grid)/i);
        
        if (caption > 0) {
          expect(tableAnnouncement).toMatch(/caption/i);
        }
        
        // Test cell announcements include column headers
        const cells = await table.locator('td').first();
        if (await cells.count() > 0) {
          const cellAnnouncement = await screenReader.announceElement(cells);
          expect(cellAnnouncement.length).toBeGreaterThan(0);
        }
      }

      await accessibilityReporter.logScreenReaderTest('NVDA', 'Data Tables', 'PASS');
    });

    test('Live region announcements for dynamic content', async () => {
      await page.goto('/messaging');
      
      // Test live regions for new messages
      await page.evaluate(() => {
        const liveRegion = document.querySelector('[aria-live="polite"]');
        if (liveRegion) {
          liveRegion.textContent = 'New message received from your compatibility match';
        }
      });

      const liveAnnouncement = await screenReader.getLastLiveRegionAnnouncement();
      expect(liveAnnouncement).toContain('New message received');

      await accessibilityReporter.logScreenReaderTest('NVDA', 'Live Regions', 'PASS');
    });
  });

  test.describe('JAWS Compatibility', () => {
    test('Complex widget interactions announced properly', async () => {
      await page.goto('/spiritual-analysis');
      
      // Test complex widgets like date pickers, sliders
      const widgets = await page.locator('[role="slider"], [role="combobox"], [role="tablist"]').all();
      
      for (const widget of widgets) {
        const role = await widget.getAttribute('role');
        const announcement = await screenReader.announceElement(widget, 'jaws');
        
        expect(announcement).toContain(role || '');
        
        // Test widget state announcements
        const ariaExpanded = await widget.getAttribute('aria-expanded');
        if (ariaExpanded === 'true') {
          expect(announcement).toMatch(/(expanded|open)/i);
        } else if (ariaExpanded === 'false') {
          expect(announcement).toMatch(/(collapsed|closed)/i);
        }
        
        const ariaSelected = await widget.getAttribute('aria-selected');
        if (ariaSelected === 'true') {
          expect(announcement).toMatch(/selected/i);
        }
      }

      await accessibilityReporter.logScreenReaderTest('JAWS', 'Complex Widgets', 'PASS');
    });

    test('Menu navigation with proper keyboard shortcuts', async () => {
      await page.goto('/dashboard');
      
      const menuButtons = await page.locator('[role="menubutton"], [aria-haspopup="menu"]').all();
      
      for (const menuButton of menuButtons) {
        // Test menu button announcement
        const buttonAnnouncement = await screenReader.announceElement(menuButton, 'jaws');
        expect(buttonAnnouncement).toMatch(/(menu|button)/i);
        
        // Open menu and test menu items
        await menuButton.click();
        
        const menuItems = await page.locator('[role="menuitem"]').all();
        for (const item of menuItems) {
          const itemAnnouncement = await screenReader.announceElement(item, 'jaws');
          expect(itemAnnouncement).toMatch(/menu item/i);
        }
        
        // Close menu
        await page.keyboard.press('Escape');
      }

      await accessibilityReporter.logScreenReaderTest('JAWS', 'Menu Navigation', 'PASS');
    });

    test('Form validation errors announced immediately', async () => {
      await page.goto('/register');
      
      // Submit form with invalid data
      await page.fill('input[type="email"]', 'invalid-email');
      await page.click('button[type="submit"]');
      
      // Check for error announcements
      const errorElements = await page.locator('[role="alert"], [aria-invalid="true"]').all();
      
      for (const error of errorElements) {
        const errorAnnouncement = await screenReader.announceElement(error, 'jaws');
        expect(errorAnnouncement).toMatch(/(error|invalid|alert)/i);
      }

      await accessibilityReporter.logScreenReaderTest('JAWS', 'Form Validation', 'PASS');
    });
  });

  test.describe('VoiceOver (macOS/iOS) Compatibility', () => {
    test('Rotor navigation support for headings and links', async () => {
      await page.goto('/community');
      
      // Test heading navigation (VoiceOver rotor)
      const headings = await page.locator('h1, h2, h3, h4, h5, h6').all();
      
      for (let i = 0; i < headings.length; i++) {
        const heading = headings[i];
        const announcement = await screenReader.announceElement(heading, 'voiceover');
        
        const tagName = await heading.evaluate(el => el.tagName.toLowerCase());
        expect(announcement).toContain(`heading level ${tagName.slice(1)}`);
      }
      
      // Test link navigation
      const links = await page.locator('a').all();
      for (const link of links.slice(0, 5)) { // Test first 5 links
        const announcement = await screenReader.announceElement(link, 'voiceover');
        expect(announcement).toMatch(/(link|visited link)/i);
      }

      await accessibilityReporter.logScreenReaderTest('VoiceOver', 'Rotor Navigation', 'PASS');
    });

    test('Custom controls with proper VoiceOver hints', async () => {
      await page.goto('/compatibility');
      
      // Test custom controls with aria-describedby
      const customControls = await page.locator('[aria-describedby]').all();
      
      for (const control of customControls) {
        const describedBy = await control.getAttribute('aria-describedby');
        const description = await page.locator(`#${describedBy}`).textContent();
        
        const announcement = await screenReader.announceElement(control, 'voiceover');
        expect(announcement).toContain(description || '');
      }

      await accessibilityReporter.logScreenReaderTest('VoiceOver', 'Custom Controls', 'PASS');
    });

    test('Mobile touch gesture compatibility', async () => {
      // Simulate mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/dashboard');
      
      // Test swipe gesture elements
      const swipeElements = await page.locator('[data-swipe="true"], [role="tablist"]').all();
      
      for (const element of swipeElements) {
        const announcement = await screenReader.announceElement(element, 'voiceover');
        
        // Should include swipe instructions for VoiceOver
        const hasSwipeInstructions = announcement.includes('swipe') || 
                                   announcement.includes('flick') ||
                                   announcement.includes('gesture');
        
        expect(hasSwipeInstructions).toBeTruthy();
      }

      await accessibilityReporter.logScreenReaderTest('VoiceOver', 'Touch Gestures', 'PASS');
    });
  });

  test.describe('TalkBack (Android) Compatibility', () => {
    test('Mobile app navigation with TalkBack gestures', async () => {
      // Simulate mobile device
      await page.setViewportSize({ width: 360, height: 640 });
      await page.goto('/dashboard');
      
      // Test navigation order for TalkBack
      const focusableElements = await page.locator('a, button, input, select, textarea, [tabindex]').all();
      
      let previousPosition = { x: 0, y: 0 };
      
      for (const element of focusableElements) {
        const box = await element.boundingBox();
        if (box) {
          // TalkBack generally follows visual order (top-to-bottom, left-to-right)
          expect(box.y).toBeGreaterThanOrEqual(previousPosition.y - 50); // Allow some flexibility
          
          const announcement = await screenReader.announceElement(element, 'talkback');
          expect(announcement.length).toBeGreaterThan(0);
          
          previousPosition = { x: box.x, y: box.y };
        }
      }

      await accessibilityReporter.logScreenReaderTest('TalkBack', 'Navigation Order', 'PASS');
    });

    test('Touch exploration announcements', async () => {
      await page.setViewportSize({ width: 360, height: 640 });
      await page.goto('/spiritual-analysis');
      
      // Test image upload areas with proper touch announcements
      const touchAreas = await page.locator('[data-upload="true"], button, [role="button"]').all();
      
      for (const area of touchAreas) {
        const announcement = await screenReader.announceElement(area, 'talkback');
        
        // TalkBack should announce element type and action
        expect(announcement).toMatch(/(button|tap|upload|select)/i);
        
        // Check for custom actions
        const customAction = await area.getAttribute('data-action');
        if (customAction) {
          expect(announcement).toContain(customAction);
        }
      }

      await accessibilityReporter.logScreenReaderTest('TalkBack', 'Touch Exploration', 'PASS');
    });

    test('Form input with TalkBack text-to-speech', async () => {
      await page.setViewportSize({ width: 360, height: 640 });
      await page.goto('/profile');
      
      const textInputs = await page.locator('input[type="text"], textarea').all();
      
      for (const input of textInputs) {
        await input.focus();
        
        const announcement = await screenReader.announceElement(input, 'talkback');
        
        // Should include input type, label, and current value
        expect(announcement).toMatch(/(edit box|text field)/i);
        
        const placeholder = await input.getAttribute('placeholder');
        if (placeholder) {
          expect(announcement).toContain(placeholder);
        }
        
        // Test typing announcements
        await input.type('test');
        const typingAnnouncement = await screenReader.getLastTypingAnnouncement();
        expect(typingAnnouncement).toContain('t');
      }

      await accessibilityReporter.logScreenReaderTest('TalkBack', 'Form Input', 'PASS');
    });
  });

  test.describe('Cross-Screen Reader Consistency', () => {
    test('Consistent announcements across all screen readers', async () => {
      await page.goto('/dashboard');
      
      const testElements = await page.locator('h1, button, a, input').all();
      const screenReaders = ['nvda', 'jaws', 'voiceover', 'talkback'];
      
      for (const element of testElements.slice(0, 3)) { // Test first 3 elements
        const announcements: Record<string, string> = {};
        
        for (const sr of screenReaders) {
          announcements[sr] = await screenReader.announceElement(element, sr as any);
        }
        
        // Check for consistent core information across screen readers
        const role = await element.getAttribute('role');
        const tagName = await element.evaluate(el => el.tagName.toLowerCase());
        const text = await element.textContent();
        
        for (const announcement of Object.values(announcements)) {
          if (text) expect(announcement).toContain(text);
          // Role or tag name should be mentioned
          if (role) expect(announcement.toLowerCase()).toContain(role);
        }
      }

      await accessibilityReporter.logScreenReaderTest('All', 'Cross-SR Consistency', 'PASS');
    });

    test('ARIA live regions work consistently', async () => {
      await page.goto('/messaging');
      
      const liveRegion = page.locator('[aria-live="polite"]').first();
      
      const testMessage = 'New compatibility match found!';
      await page.evaluate((message) => {
        const region = document.querySelector('[aria-live="polite"]');
        if (region) region.textContent = message;
      }, testMessage);
      
      const screenReaders = ['nvda', 'jaws', 'voiceover', 'talkback'];
      
      for (const sr of screenReaders) {
        const announcement = await screenReader.getLastLiveRegionAnnouncement(sr as any);
        expect(announcement).toContain(testMessage);
      }

      await accessibilityReporter.logScreenReaderTest('All', 'Live Region Consistency', 'PASS');
    });
  });
});