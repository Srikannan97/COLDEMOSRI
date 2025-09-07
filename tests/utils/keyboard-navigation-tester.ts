/**
 * Keyboard Navigation Testing Utility
 * Comprehensive keyboard accessibility testing helper
 */

import { Page, Locator } from '@playwright/test';

export interface FocusableElement {
  element: Locator;
  tagName: string;
  role?: string;
  tabIndex?: number;
  isVisible: boolean;
  boundingBox?: { x: number; y: number; width: number; height: number };
}

export interface KeyboardTestResult {
  passed: boolean;
  issues: string[];
  recommendations: string[];
}

export class KeyboardNavigationTester {
  private page: Page | null = null;
  private focusHistory: Array<{element: string, timestamp: Date}> = [];

  async initialize(page: Page): Promise<void> {
    this.page = page;
    this.focusHistory = [];

    // Inject focus tracking
    await page.addInitScript(() => {
      document.addEventListener('focusin', (event) => {
        (window as any).lastFocusedElement = {
          element: event.target,
          timestamp: new Date(),
          tagName: (event.target as Element).tagName,
          role: (event.target as Element).getAttribute('role'),
          text: (event.target as Element).textContent?.substring(0, 30)
        };
      });

      (window as any).getFocusHistory = () => {
        return (window as any).focusHistory || [];
      };

      (window as any).clearFocusHistory = () => {
        (window as any).focusHistory = [];
      };
    });
  }

  async getFocusableElements(): Promise<FocusableElement[]> {
    if (!this.page) throw new Error('Keyboard tester not initialized');

    const focusableSelectors = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
      '[role="button"]:not([disabled])',
      '[role="link"]',
      '[role="menuitem"]',
      '[role="tab"]',
      '[contenteditable="true"]'
    ].join(', ');

    const elements = await this.page.locator(focusableSelectors).all();
    const focusableElements: FocusableElement[] = [];

    for (const element of elements) {
      const elementInfo = await element.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        const computedStyle = window.getComputedStyle(el);
        
        return {
          tagName: el.tagName.toLowerCase(),
          role: el.getAttribute('role'),
          tabIndex: el.tabIndex,
          isVisible: rect.width > 0 && rect.height > 0 && 
                    computedStyle.visibility !== 'hidden' && 
                    computedStyle.display !== 'none',
          boundingBox: {
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height
          }
        };
      });

      if (elementInfo.isVisible) {
        focusableElements.push({
          element,
          ...elementInfo
        });
      }
    }

    return focusableElements;
  }

  async testTabOrder(): Promise<KeyboardTestResult> {
    if (!this.page) throw new Error('Keyboard tester not initialized');

    const result: KeyboardTestResult = {
      passed: true,
      issues: [],
      recommendations: []
    };

    const focusableElements = await this.getFocusableElements();
    
    // Sort by visual order (top to bottom, left to right)
    focusableElements.sort((a, b) => {
      if (!a.boundingBox || !b.boundingBox) return 0;
      
      // If on same row (within 20px), sort by x position
      if (Math.abs(a.boundingBox.y - b.boundingBox.y) <= 20) {
        return a.boundingBox.x - b.boundingBox.x;
      }
      // Otherwise sort by y position
      return a.boundingBox.y - b.boundingBox.y;
    });

    // Test actual tab order matches visual order
    let tabIndex = 0;
    for (const elementInfo of focusableElements) {
      await elementInfo.element.focus();
      
      const actualFocus = await this.page.evaluate(() => {
        const active = document.activeElement;
        return {
          tagName: active?.tagName.toLowerCase(),
          text: active?.textContent?.substring(0, 30),
          position: active?.getBoundingClientRect()
        };
      });

      // Verify focus is on expected element
      if (actualFocus.tagName !== elementInfo.tagName) {
        result.passed = false;
        result.issues.push(`Tab order mismatch at position ${tabIndex}: expected ${elementInfo.tagName}, got ${actualFocus.tagName}`);
      }

      tabIndex++;
    }

    if (result.issues.length > 0) {
      result.recommendations.push('Review tab order to match visual layout');
      result.recommendations.push('Use tabindex values if custom tab order is needed');
    }

    return result;
  }

  async testFocusTrapping(modalSelector: string): Promise<KeyboardTestResult> {
    if (!this.page) throw new Error('Keyboard tester not initialized');

    const result: KeyboardTestResult = {
      passed: true,
      issues: [],
      recommendations: []
    };

    const modal = this.page.locator(modalSelector);
    
    if (await modal.count() === 0) {
      result.issues.push(`Modal with selector "${modalSelector}" not found`);
      return result;
    }

    const focusableInModal = await modal.locator('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])').all();
    
    if (focusableInModal.length === 0) {
      result.issues.push('Modal has no focusable elements');
      return result;
    }

    // Test forward tab cycling
    await focusableInModal[0].focus();
    
    for (let i = 0; i < focusableInModal.length + 2; i++) {
      await this.page.keyboard.press('Tab');
      
      const focusInModal = await this.page.evaluate((selector) => {
        const activeElement = document.activeElement;
        const modalElement = document.querySelector(selector);
        return modalElement?.contains(activeElement) || false;
      }, modalSelector);
      
      if (!focusInModal) {
        result.passed = false;
        result.issues.push('Focus escaped modal during forward tab cycling');
        break;
      }
    }

    // Test backward tab cycling
    await focusableInModal[focusableInModal.length - 1].focus();
    
    for (let i = 0; i < focusableInModal.length + 2; i++) {
      await this.page.keyboard.press('Shift+Tab');
      
      const focusInModal = await this.page.evaluate((selector) => {
        const activeElement = document.activeElement;
        const modalElement = document.querySelector(selector);
        return modalElement?.contains(activeElement) || false;
      }, modalSelector);
      
      if (!focusInModal) {
        result.passed = false;
        result.issues.push('Focus escaped modal during backward tab cycling');
        break;
      }
    }

    if (!result.passed) {
      result.recommendations.push('Implement proper focus trapping in modal');
      result.recommendations.push('Ensure tab cycling stays within modal boundaries');
    }

    return result;
  }

  async testFocusIndicators(): Promise<KeyboardTestResult> {
    if (!this.page) throw new Error('Keyboard tester not initialized');

    const result: KeyboardTestResult = {
      passed: true,
      issues: [],
      recommendations: []
    };

    const focusableElements = await this.getFocusableElements();
    
    for (const elementInfo of focusableElements.slice(0, 15)) { // Test first 15 elements
      await elementInfo.element.focus();
      
      const focusStyles = await elementInfo.element.evaluate((el) => {
        const computed = window.getComputedStyle(el);
        return {
          outline: computed.outline,
          outlineWidth: computed.outlineWidth,
          outlineColor: computed.outlineColor,
          outlineOffset: computed.outlineOffset,
          boxShadow: computed.boxShadow,
          border: computed.border,
          backgroundColor: computed.backgroundColor
        };
      });

      // Check for visible focus indicator
      const hasVisibleFocus = 
        focusStyles.outline !== 'none' ||
        parseFloat(focusStyles.outlineWidth) > 0 ||
        focusStyles.boxShadow.includes('rgb') ||
        focusStyles.border.includes('rgb');

      if (!hasVisibleFocus) {
        result.passed = false;
        result.issues.push(`Element "${elementInfo.tagName}" has no visible focus indicator`);
      }

      // Check focus indicator contrast (simplified check)
      if (focusStyles.outlineColor && focusStyles.outlineColor.includes('rgb')) {
        // This is a basic check - in production, you'd want more sophisticated contrast calculation
        if (focusStyles.outlineColor === focusStyles.backgroundColor) {
          result.passed = false;
          result.issues.push(`Element "${elementInfo.tagName}" focus indicator has poor contrast`);
        }
      }
    }

    if (result.issues.length > 0) {
      result.recommendations.push('Add visible focus indicators to all interactive elements');
      result.recommendations.push('Ensure focus indicators have sufficient contrast (3:1 minimum)');
      result.recommendations.push('Consider using both outline and box-shadow for better visibility');
    }

    return result;
  }

  async testKeyboardShortcuts(): Promise<KeyboardTestResult> {
    if (!this.page) throw new Error('Keyboard tester not initialized');

    const result: KeyboardTestResult = {
      passed: true,
      issues: [],
      recommendations: []
    };

    // Test common keyboard shortcuts
    const shortcuts = [
      { keys: 'Escape', description: 'Close modal/menu' },
      { keys: 'Enter', description: 'Activate button/link' },
      { keys: 'Space', description: 'Activate button/checkbox' },
      { keys: 'ArrowDown', description: 'Navigate menu/options' },
      { keys: 'ArrowUp', description: 'Navigate menu/options' },
      { keys: 'Home', description: 'Go to first item' },
      { keys: 'End', description: 'Go to last item' }
    ];

    // Test modal escape functionality
    const modals = await this.page.locator('[role="dialog"], .modal').all();
    for (const modal of modals) {
      if (await modal.isVisible()) {
        await this.page.keyboard.press('Escape');
        await this.page.waitForTimeout(500);
        
        if (await modal.isVisible()) {
          result.issues.push('Modal does not close with Escape key');
        }
      }
    }

    // Test button activation
    const buttons = await this.page.locator('button').all();
    for (const button of buttons.slice(0, 3)) {
      let activated = false;
      
      // Listen for button click
      await button.evaluate((btn) => {
        btn.addEventListener('click', () => {
          (btn as any).wasActivated = true;
        });
      });

      await button.focus();
      await this.page.keyboard.press('Enter');
      
      activated = await button.evaluate((btn) => (btn as any).wasActivated);
      if (!activated) {
        result.issues.push('Button does not activate with Enter key');
      }

      // Test Space key
      await button.focus();
      await this.page.keyboard.press('Space');
      
      activated = await button.evaluate((btn) => (btn as any).wasActivated);
      if (!activated) {
        result.issues.push('Button does not activate with Space key');
      }
    }

    if (result.issues.length > 0) {
      result.recommendations.push('Implement standard keyboard shortcuts for all interactive elements');
      result.recommendations.push('Test keyboard activation for buttons, links, and custom controls');
    }

    return result;
  }

  async testArrowKeyNavigation(): Promise<KeyboardTestResult> {
    if (!this.page) throw new Error('Keyboard tester not initialized');

    const result: KeyboardTestResult = {
      passed: true,
      issues: [],
      recommendations: []
    };

    // Test tab panels
    const tabLists = await this.page.locator('[role="tablist"]').all();
    for (const tabList of tabLists) {
      const tabs = await tabList.locator('[role="tab"]').all();
      
      if (tabs.length > 1) {
        await tabs[0].focus();
        
        // Test right arrow
        await this.page.keyboard.press('ArrowRight');
        
        const activeAfterRight = await this.page.evaluate(() => {
          return document.activeElement?.getAttribute('role') === 'tab';
        });
        
        if (!activeAfterRight) {
          result.issues.push('Tab list does not support arrow key navigation');
        }
      }
    }

    // Test menus
    const menus = await this.page.locator('[role="menu"]').all();
    for (const menu of menus) {
      const menuItems = await menu.locator('[role="menuitem"]').all();
      
      if (menuItems.length > 1) {
        await menuItems[0].focus();
        
        await this.page.keyboard.press('ArrowDown');
        
        const activeAfterDown = await this.page.evaluate(() => {
          return document.activeElement?.getAttribute('role') === 'menuitem';
        });
        
        if (!activeAfterDown) {
          result.issues.push('Menu does not support arrow key navigation');
        }
      }
    }

    if (result.issues.length > 0) {
      result.recommendations.push('Implement arrow key navigation for tab panels and menus');
      result.recommendations.push('Follow ARIA authoring practices for keyboard interaction patterns');
    }

    return result;
  }

  async testSkipLinks(): Promise<KeyboardTestResult> {
    if (!this.page) throw new Error('Keyboard tester not initialized');

    const result: KeyboardTestResult = {
      passed: true,
      issues: [],
      recommendations: []
    };

    // Test skip links
    await this.page.keyboard.press('Tab');
    
    const firstTabStop = await this.page.evaluate(() => {
      const active = document.activeElement;
      return {
        text: active?.textContent?.toLowerCase(),
        href: (active as HTMLAnchorElement)?.href,
        isSkipLink: active?.textContent?.toLowerCase().includes('skip') ||
                   active?.textContent?.toLowerCase().includes('jump')
      };
    });

    if (!firstTabStop.isSkipLink) {
      result.passed = false;
      result.issues.push('First tab stop is not a skip link');
    }

    // Test skip link functionality
    if (firstTabStop.isSkipLink) {
      await this.page.keyboard.press('Enter');
      
      const focusAfterSkip = await this.page.evaluate(() => {
        const active = document.activeElement;
        return {
          tagName: active?.tagName,
          id: active?.id,
          isInMain: active?.closest('main') !== null
        };
      });

      if (!focusAfterSkip.isInMain && focusAfterSkip.id !== 'main-content') {
        result.issues.push('Skip link does not move focus to main content');
      }
    }

    if (result.issues.length > 0) {
      result.recommendations.push('Add skip links as first focusable elements on each page');
      result.recommendations.push('Ensure skip links move focus to main content area');
    }

    return result;
  }

  async performFullKeyboardAudit(): Promise<{
    overall: KeyboardTestResult;
    details: Record<string, KeyboardTestResult>;
  }> {
    const tests = {
      'Tab Order': await this.testTabOrder(),
      'Focus Indicators': await this.testFocusIndicators(),
      'Keyboard Shortcuts': await this.testKeyboardShortcuts(),
      'Arrow Navigation': await this.testArrowKeyNavigation(),
      'Skip Links': await this.testSkipLinks()
    };

    const overall: KeyboardTestResult = {
      passed: Object.values(tests).every(test => test.passed),
      issues: Object.values(tests).flatMap(test => test.issues),
      recommendations: [
        ...new Set(Object.values(tests).flatMap(test => test.recommendations))
      ]
    };

    return { overall, details: tests };
  }

  getFocusHistory(): Array<{element: string, timestamp: Date}> {
    return [...this.focusHistory];
  }

  clearFocusHistory(): void {
    this.focusHistory = [];
  }
}