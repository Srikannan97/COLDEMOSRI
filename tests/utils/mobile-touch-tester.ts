/**
 * Mobile Touch Accessibility Tester
 * Tests mobile-specific accessibility features and touch interactions
 */

import { Page, Locator } from '@playwright/test';

export interface TouchTargetInfo {
  element: Locator;
  size: { width: number; height: number };
  position: { x: number; y: number };
  tagName: string;
  role?: string;
  isInteractive: boolean;
  hasAccessibleName: boolean;
}

export interface TouchTestResult {
  passed: boolean;
  issues: string[];
  warnings: string[];
  recommendations: string[];
}

export class MobileTouchTester {
  private page: Page | null = null;

  async initialize(): Promise<void> {
    // Mobile touch tester is ready to use
  }

  /**
   * Get all touch targets on the page
   */
  async getAllTouchTargets(page: Page): Promise<TouchTargetInfo[]> {
    this.page = page;

    const touchSelectors = [
      'button',
      'a[href]',
      'input',
      'select',
      'textarea',
      '[role="button"]',
      '[role="link"]',
      '[role="tab"]',
      '[role="menuitem"]',
      '[onclick]',
      '[onkeydown]',
      '[tabindex]:not([tabindex="-1"])'
    ];

    const allElements = await page.locator(touchSelectors.join(', ')).all();
    const touchTargets: TouchTargetInfo[] = [];

    for (const element of allElements) {
      const isVisible = await element.isVisible();
      if (!isVisible) continue;

      const box = await element.boundingBox();
      if (!box) continue;

      const elementInfo = await element.evaluate(el => ({
        tagName: el.tagName.toLowerCase(),
        role: el.getAttribute('role'),
        hasText: !!el.textContent?.trim(),
        hasAriaLabel: !!el.getAttribute('aria-label'),
        hasAriaLabelledBy: !!el.getAttribute('aria-labelledby'),
        isInteractive: ['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName) ||
                      !!el.getAttribute('onclick') ||
                      !!el.getAttribute('role')
      }));

      touchTargets.push({
        element,
        size: { width: box.width, height: box.height },
        position: { x: box.x, y: box.y },
        tagName: elementInfo.tagName,
        role: elementInfo.role,
        isInteractive: elementInfo.isInteractive,
        hasAccessibleName: elementInfo.hasText || elementInfo.hasAriaLabel || elementInfo.hasAriaLabelledBy
      });
    }

    return touchTargets;
  }

  /**
   * Test touch target sizes against WCAG guidelines
   */
  async testTouchTargetSizes(page: Page): Promise<TouchTestResult> {
    const result: TouchTestResult = {
      passed: true,
      issues: [],
      warnings: [],
      recommendations: []
    };

    const touchTargets = await this.getAllTouchTargets(page);
    const minSize = 44; // WCAG AAA guideline
    const recommendedSize = 48; // Better for usability

    let smallTargets = 0;
    let verySmallTargets = 0;

    for (const target of touchTargets) {
      if (target.size.width < minSize || target.size.height < minSize) {
        if (target.size.width < 24 || target.size.height < 24) {
          verySmallTargets++;
          result.passed = false;
          result.issues.push(`Very small touch target: ${target.tagName} (${target.size.width}x${target.size.height}px)`);
        } else {
          smallTargets++;
          result.warnings.push(`Small touch target: ${target.tagName} (${target.size.width}x${target.size.height}px)`);
        }
      }
    }

    if (smallTargets > 0) {
      result.recommendations.push(`Consider increasing size of ${smallTargets} touch targets to at least 44x44px`);
    }

    if (verySmallTargets > 0) {
      result.recommendations.push(`Critical: ${verySmallTargets} touch targets are too small (under 24px)`);
    }

    result.recommendations.push('Ideal touch target size is 48x48px or larger');
    result.recommendations.push('Ensure adequate spacing between touch targets (at least 8px)');

    return result;
  }

  /**
   * Test spacing between touch targets
   */
  async testTouchTargetSpacing(page: Page): Promise<TouchTestResult> {
    const result: TouchTestResult = {
      passed: true,
      issues: [],
      warnings: [],
      recommendations: []
    };

    const touchTargets = await this.getAllTouchTargets(page);
    const minSpacing = 8; // Minimum recommended spacing
    let tooCloseCount = 0;

    for (let i = 0; i < touchTargets.length; i++) {
      const current = touchTargets[i];
      
      for (let j = i + 1; j < touchTargets.length; j++) {
        const next = touchTargets[j];
        
        // Calculate minimum distance between elements
        const xDistance = Math.max(0, 
          Math.max(current.position.x, next.position.x) - 
          Math.min(current.position.x + current.size.width, next.position.x + next.size.width)
        );
        
        const yDistance = Math.max(0,
          Math.max(current.position.y, next.position.y) - 
          Math.min(current.position.y + current.size.height, next.position.y + next.size.height)
        );

        // If elements don't overlap, use actual distance
        const distance = Math.sqrt(xDistance ** 2 + yDistance ** 2);

        if (distance < minSpacing && distance > 0) {
          tooCloseCount++;
          
          if (distance < 4) {
            result.passed = false;
            result.issues.push(`Touch targets too close: ${current.tagName} and ${next.tagName} (${distance.toFixed(1)}px apart)`);
          } else {
            result.warnings.push(`Touch targets close: ${current.tagName} and ${next.tagName} (${distance.toFixed(1)}px apart)`);
          }
        }
      }
    }

    if (tooCloseCount > 0) {
      result.recommendations.push(`Increase spacing between ${tooCloseCount} pairs of touch targets`);
    }

    result.recommendations.push('Maintain at least 8px spacing between touch targets');
    result.recommendations.push('Consider using visual separators for closely spaced controls');

    return result;
  }

  /**
   * Test mobile form accessibility
   */
  async testMobileFormAccessibility(page: Page): Promise<TouchTestResult> {
    const result: TouchTestResult = {
      passed: true,
      issues: [],
      warnings: [],
      recommendations: []
    };

    const formControls = await page.locator('input, textarea, select').all();
    let inappropriateInputTypes = 0;
    let smallControls = 0;

    for (const control of formControls) {
      const isVisible = await control.isVisible();
      if (!isVisible) continue;

      const box = await control.boundingBox();
      const type = await control.getAttribute('type') || 'text';
      const name = await control.getAttribute('name') || '';
      const placeholder = await control.getAttribute('placeholder') || '';

      // Test touch target size
      if (box && box.height < 44) {
        smallControls++;
        result.warnings.push(`Form control too small for touch: ${type} (${box.height}px height)`);
      }

      // Test appropriate input types for mobile
      const fieldContext = (name + placeholder).toLowerCase();
      
      if (type === 'text' || !type) {
        if (fieldContext.includes('email')) {
          inappropriateInputTypes++;
          result.warnings.push(`Email field should use type="email" for better mobile keyboard`);
        }
        if (fieldContext.includes('phone') || fieldContext.includes('tel')) {
          inappropriateInputTypes++;
          result.warnings.push(`Phone field should use type="tel" for numeric keyboard`);
        }
        if (fieldContext.includes('number') || fieldContext.includes('zip')) {
          inappropriateInputTypes++;
          result.warnings.push(`Numeric field should use type="number" for numeric keyboard`);
        }
      }
    }

    if (smallControls > 0) {
      result.recommendations.push(`Increase height of ${smallControls} form controls to at least 44px`);
    }

    if (inappropriateInputTypes > 0) {
      result.recommendations.push(`Use appropriate input types for ${inappropriateInputTypes} fields to optimize mobile keyboards`);
    }

    result.recommendations.push('Use semantic input types (email, tel, number, url) for mobile keyboard optimization');
    result.recommendations.push('Ensure form controls are at least 44px tall for comfortable touch interaction');

    return result;
  }

  /**
   * Test mobile navigation accessibility
   */
  async testMobileNavigation(page: Page): Promise<TouchTestResult> {
    const result: TouchTestResult = {
      passed: true,
      issues: [],
      warnings: [],
      recommendations: []
    };

    // Test mobile menu
    const mobileMenu = await page.locator('.mobile-menu, .hamburger, [data-mobile-menu]').first();
    
    if (await mobileMenu.count() > 0) {
      const box = await mobileMenu.boundingBox();
      if (box && (box.width < 44 || box.height < 44)) {
        result.issues.push('Mobile menu button too small for touch');
        result.passed = false;
      }

      const hasAccessibleName = await mobileMenu.evaluate(el => {
        return el.getAttribute('aria-label') ||
               el.getAttribute('aria-labelledby') ||
               el.textContent?.trim();
      });

      if (!hasAccessibleName) {
        result.issues.push('Mobile menu button lacks accessible name');
        result.passed = false;
      }
    }

    // Test tab navigation
    const tabs = await page.locator('[role="tab"], .tab-bar a, .bottom-nav a').all();
    
    for (const tab of tabs) {
      const box = await tab.boundingBox();
      if (box && box.height < 44) {
        result.warnings.push('Tab navigation item may be too small for touch');
      }
    }

    result.recommendations.push('Ensure mobile navigation elements are at least 44px in both dimensions');
    result.recommendations.push('Provide clear labels for all navigation elements');
    result.recommendations.push('Test mobile navigation with actual touch devices');

    return result;
  }

  /**
   * Test gesture accessibility
   */
  async testGestureAccessibility(page: Page): Promise<TouchTestResult> {
    const result: TouchTestResult = {
      passed: true,
      issues: [],
      warnings: [],
      recommendations: []
    };

    // Test swipe elements
    const swipeElements = await page.locator('[data-swipe="true"], .carousel, .slider').all();
    
    for (const element of swipeElements) {
      const hasKeyboardAlternative = await element.evaluate(el => {
        return el.hasAttribute('tabindex') ||
               el.querySelector('button') !== null ||
               el.getAttribute('data-keyboard') === 'true';
      });

      if (!hasKeyboardAlternative) {
        result.issues.push('Swipe element lacks keyboard alternative');
        result.passed = false;
      }

      const hasInstructions = await element.evaluate(el => {
        return el.getAttribute('aria-label')?.includes('swipe') ||
               el.textContent?.toLowerCase().includes('swipe') ||
               el.querySelector('.instructions') !== null;
      });

      if (!hasInstructions) {
        result.warnings.push('Swipe element may need usage instructions');
      }
    }

    // Test drag and drop elements
    const dragElements = await page.locator('[draggable="true"], [data-drag="true"]').all();
    
    for (const element of dragElements) {
      const hasAlternative = await element.evaluate(el => {
        return el.getAttribute('role') === 'button' ||
               el.tagName === 'BUTTON' ||
               el.querySelector('button') !== null;
      });

      if (!hasAlternative) {
        result.issues.push('Drag and drop element lacks alternative interaction method');
        result.passed = false;
      }
    }

    if (swipeElements.length > 0 || dragElements.length > 0) {
      result.recommendations.push('Provide keyboard alternatives for all gesture-based interactions');
      result.recommendations.push('Include clear instructions for gesture interactions');
      result.recommendations.push('Test gesture interactions with assistive technology users');
    }

    return result;
  }

  /**
   * Test mobile-specific accessibility features
   */
  async testMobileSpecificFeatures(page: Page): Promise<TouchTestResult> {
    const result: TouchTestResult = {
      passed: true,
      issues: [],
      warnings: [],
      recommendations: []
    };

    // Test viewport meta tag
    const hasViewportMeta = await page.evaluate(() => {
      const viewport = document.querySelector('meta[name="viewport"]');
      return viewport?.getAttribute('content')?.includes('width=device-width') || false;
    });

    if (!hasViewportMeta) {
      result.issues.push('Missing or incorrect viewport meta tag for mobile');
      result.passed = false;
    }

    // Test for mobile-optimized fonts
    const hasAppropriateTextSize = await page.evaluate(() => {
      const elements = document.querySelectorAll('p, span, div, a, button');
      let smallTextCount = 0;
      
      for (const el of elements) {
        const computed = window.getComputedStyle(el);
        const fontSize = parseFloat(computed.fontSize);
        if (fontSize < 16 && el.textContent?.trim()) {
          smallTextCount++;
        }
      }
      
      return smallTextCount < elements.length * 0.5; // Less than 50% small text
    });

    if (!hasAppropriateTextSize) {
      result.warnings.push('Many text elements may be too small for mobile reading');
    }

    // Test for focus management on mobile
    const hasFocusManagement = await page.evaluate(() => {
      return document.querySelector('[data-focus-management="true"]') !== null ||
             document.querySelector('[aria-live]') !== null;
    });

    result.recommendations.push('Ensure viewport meta tag includes width=device-width');
    result.recommendations.push('Use minimum 16px font size for body text on mobile');
    result.recommendations.push('Implement proper focus management for dynamic content');
    result.recommendations.push('Test with mobile screen readers (TalkBack, VoiceOver)');

    return result;
  }

  /**
   * Generate comprehensive mobile touch accessibility report
   */
  async generateMobileTouchReport(page: Page): Promise<{
    summary: {
      totalTouchTargets: number;
      touchTargetIssues: number;
      overallPassed: boolean;
    };
    testResults: {
      touchTargetSizes: TouchTestResult;
      touchTargetSpacing: TouchTestResult;
      mobileFormAccessibility: TouchTestResult;
      mobileNavigation: TouchTestResult;
      gestureAccessibility: TouchTestResult;
      mobileSpecificFeatures: TouchTestResult;
    };
    recommendations: string[];
  }> {
    const touchTargets = await this.getAllTouchTargets(page);

    const testResults = {
      touchTargetSizes: await this.testTouchTargetSizes(page),
      touchTargetSpacing: await this.testTouchTargetSpacing(page),
      mobileFormAccessibility: await this.testMobileFormAccessibility(page),
      mobileNavigation: await this.testMobileNavigation(page),
      gestureAccessibility: await this.testGestureAccessibility(page),
      mobileSpecificFeatures: await this.testMobileSpecificFeatures(page)
    };

    const overallPassed = Object.values(testResults).every(result => result.passed);
    const touchTargetIssues = Object.values(testResults).reduce((sum, result) => sum + result.issues.length, 0);

    const allRecommendations = Object.values(testResults).flatMap(result => result.recommendations);
    const uniqueRecommendations = [...new Set(allRecommendations)];

    const generalRecommendations = [
      'Test on actual mobile devices with various screen sizes',
      'Verify accessibility with mobile screen readers',
      'Consider user preferences for larger touch targets',
      'Provide clear visual feedback for touch interactions',
      'Ensure all functionality is available without gestures',
      'Test with users who have motor impairments'
    ];

    return {
      summary: {
        totalTouchTargets: touchTargets.length,
        touchTargetIssues,
        overallPassed
      },
      testResults,
      recommendations: [...uniqueRecommendations, ...generalRecommendations]
    };
  }
}