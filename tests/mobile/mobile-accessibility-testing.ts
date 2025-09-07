/**
 * Mobile Accessibility Testing Utilities for HeartConnect
 * Comprehensive accessibility validation for mobile devices
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import { MOBILE_DEVICE_MATRIX } from './mobile-device-matrix';

export interface AccessibilityViolation {
  id: string;
  impact: 'minor' | 'moderate' | 'serious' | 'critical';
  description: string;
  help: string;
  helpUrl: string;
  nodes: Array<{
    html: string;
    target: string[];
    failureSummary: string;
  }>;
}

export interface MobileAccessibilityResult {
  deviceName: string;
  violations: AccessibilityViolation[];
  passes: number;
  incomplete: number;
  wcagLevel: 'AA' | 'AAA';
  score: number;
  mobileSpecificIssues: Array<{
    category: string;
    severity: string;
    message: string;
    element?: string;
    recommendation: string;
  }>;
}

export class MobileAccessibilityTester {
  constructor(private page: Page, private context: BrowserContext) {}

  /**
   * Run comprehensive mobile accessibility tests
   */
  async runMobileAccessibilityTest(url: string): Promise<MobileAccessibilityResult[]> {
    const results: MobileAccessibilityResult[] = [];

    // Test on key mobile devices
    const testDevices = MOBILE_DEVICE_MATRIX.filter(device => 
      ['iPhone 15', 'Samsung Galaxy S24 Ultra', 'iPad Air'].includes(device.name)
    );

    for (const device of testDevices) {
      await this.configureDeviceForAccessibilityTesting(device);
      await this.page.goto(url);

      const result = await this.performMobileAccessibilityAudit(device.name);
      results.push(result);
    }

    return results;
  }

  /**
   * Configure device for accessibility testing
   */
  private async configureDeviceForAccessibilityTesting(device: any) {
    await this.page.setViewportSize(device.viewport);
    
    // Enable accessibility features
    await this.page.evaluate((deviceInfo) => {
      // Mock screen reader presence
      Object.defineProperty(navigator, 'userAgent', {
        value: deviceInfo.userAgent + ' VoiceOver/1.0',
        writable: false
      });

      // Enable high contrast mode simulation
      if (deviceInfo.platform === 'ios') {
        document.documentElement.style.filter = 'contrast(1.5)';
      }

      // Mock reduced motion preference
      Object.defineProperty(window, 'matchMedia', {
        value: (query: string) => ({
          matches: query.includes('prefers-reduced-motion'),
          media: query,
          onchange: null,
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => true
        }),
        writable: true
      });
    }, device);
  }

  /**
   * Perform comprehensive mobile accessibility audit
   */
  private async performMobileAccessibilityAudit(deviceName: string): Promise<MobileAccessibilityResult> {
    // Inject axe-core for accessibility testing
    await this.page.addScriptTag({
      url: 'https://unpkg.com/axe-core@4.7.0/axe.min.js'
    });

    // Run axe accessibility tests
    const axeResults = await this.page.evaluate(() => {
      return (window as any).axe.run({
        rules: {
          // Mobile-specific rules
          'color-contrast-enhanced': { enabled: true },
          'focus-order-semantics': { enabled: true },
          'target-size': { enabled: true },
          'touch-target': { enabled: true }
        },
        tags: ['wcag2a', 'wcag2aa', 'wcag21aa', 'mobile']
      });
    });

    // Perform mobile-specific accessibility tests
    const mobileSpecificIssues = await this.testMobileSpecificAccessibility();

    // Calculate accessibility score
    const score = this.calculateAccessibilityScore(axeResults, mobileSpecificIssues);

    return {
      deviceName,
      violations: axeResults.violations,
      passes: axeResults.passes.length,
      incomplete: axeResults.incomplete.length,
      wcagLevel: axeResults.violations.some((v: any) => v.tags.includes('wcag2aaa')) ? 'AAA' : 'AA',
      score,
      mobileSpecificIssues
    };
  }

  /**
   * Test mobile-specific accessibility features
   */
  private async testMobileSpecificAccessibility() {
    const issues = [];

    // Test touch target sizes
    const touchTargetIssues = await this.testTouchTargetAccessibility();
    issues.push(...touchTargetIssues);

    // Test screen reader compatibility
    const screenReaderIssues = await this.testScreenReaderCompatibility();
    issues.push(...screenReaderIssues);

    // Test voice control compatibility
    const voiceControlIssues = await this.testVoiceControlCompatibility();
    issues.push(...voiceControlIssues);

    // Test high contrast mode
    const contrastIssues = await this.testHighContrastMode();
    issues.push(...contrastIssues);

    // Test zoom and magnification
    const zoomIssues = await this.testZoomMagnification();
    issues.push(...zoomIssues);

    // Test gesture accessibility
    const gestureIssues = await this.testGestureAccessibility();
    issues.push(...gestureIssues);

    // Test orientation accessibility
    const orientationIssues = await this.testOrientationAccessibility();
    issues.push(...orientationIssues);

    return issues;
  }

  /**
   * Test touch target accessibility
   */
  private async testTouchTargetAccessibility() {
    const issues = [];

    const interactiveElements = await this.page.locator(
      'button, a, input, select, textarea, [role="button"], [role="link"], [tabindex="0"]'
    ).all();

    for (let i = 0; i < interactiveElements.length; i++) {
      const element = interactiveElements[i];
      
      if (await element.isVisible()) {
        const boundingBox = await element.boundingBox();
        
        if (boundingBox) {
          // WCAG 2.1 Level AAA requires 44x44px minimum
          const minSize = 44;
          
          if (boundingBox.width < minSize || boundingBox.height < minSize) {
            const tagName = await element.evaluate((el) => el.tagName);
            const ariaLabel = await element.getAttribute('aria-label');
            const textContent = await element.textContent();
            
            issues.push({
              category: 'touch-target',
              severity: 'serious',
              message: `Touch target too small: ${Math.round(boundingBox.width)}x${Math.round(boundingBox.height)}px (minimum: 44x44px)`,
              element: `${tagName.toLowerCase()}${ariaLabel ? `[aria-label="${ariaLabel}"]` : ''}`,
              recommendation: 'Increase touch target size to at least 44x44px or add adequate padding'
            });
          }

          // Check spacing between touch targets
          for (let j = i + 1; j < Math.min(interactiveElements.length, i + 5); j++) {
            const otherElement = interactiveElements[j];
            const otherBox = await otherElement.boundingBox();
            
            if (otherBox) {
              const distance = Math.sqrt(
                Math.pow(otherBox.x - boundingBox.x, 2) + 
                Math.pow(otherBox.y - boundingBox.y, 2)
              );
              
              if (distance < 8 && distance > 0) {
                issues.push({
                  category: 'touch-spacing',
                  severity: 'moderate',
                  message: `Touch targets too close: ${Math.round(distance)}px apart (minimum: 8px)`,
                  element: `touch-targets-${i}-${j}`,
                  recommendation: 'Add more spacing between interactive elements'
                });
              }
            }
          }
        }
      }
    }

    return issues;
  }

  /**
   * Test screen reader compatibility
   */
  private async testScreenReaderCompatibility() {
    const issues = [];

    // Test for proper heading structure
    const headings = await this.page.locator('h1, h2, h3, h4, h5, h6').all();
    let previousLevel = 0;
    
    for (let i = 0; i < headings.length; i++) {
      const heading = headings[i];
      const tagName = await heading.evaluate((el) => el.tagName);
      const level = parseInt(tagName[1]);
      
      if (i === 0 && level !== 1) {
        issues.push({
          category: 'screen-reader',
          severity: 'moderate',
          message: 'Page should start with h1 heading for screen reader navigation',
          element: tagName.toLowerCase(),
          recommendation: 'Use h1 as the first heading on the page'
        });
      }
      
      if (level > previousLevel + 1) {
        issues.push({
          category: 'screen-reader',
          severity: 'moderate',
          message: `Heading level skip: ${tagName} follows h${previousLevel}`,
          element: tagName.toLowerCase(),
          recommendation: 'Use sequential heading levels (don\'t skip levels)'
        });
      }
      
      previousLevel = level;
    }

    // Test for alternative text on images
    const images = await this.page.locator('img').all();
    
    for (let i = 0; i < images.length; i++) {
      const image = images[i];
      const alt = await image.getAttribute('alt');
      const role = await image.getAttribute('role');
      
      if (alt === null && role !== 'presentation' && role !== 'none') {
        issues.push({
          category: 'screen-reader',
          severity: 'serious',
          message: `Image missing alternative text`,
          element: `img-${i + 1}`,
          recommendation: 'Add descriptive alt text or role="presentation" for decorative images'
        });
      }
      
      if (alt === '') {
        // Empty alt is okay for decorative images, but check context
        const parentLink = await image.locator('..').locator('a').first();
        if (await parentLink.count() > 0) {
          issues.push({
            category: 'screen-reader',
            severity: 'moderate',
            message: 'Image inside link should have descriptive alt text',
            element: `img-in-link-${i + 1}`,
            recommendation: 'Provide alt text describing the link destination'
          });
        }
      }
    }

    // Test for form labels
    const inputs = await this.page.locator('input:not([type="hidden"]), textarea, select').all();
    
    for (let i = 0; i < inputs.length; i++) {
      const input = inputs[i];
      const id = await input.getAttribute('id');
      const ariaLabel = await input.getAttribute('aria-label');
      const ariaLabelledby = await input.getAttribute('aria-labelledby');
      
      if (id) {
        const label = this.page.locator(`label[for="${id}"]`);
        if (!(await label.count() > 0) && !ariaLabel && !ariaLabelledby) {
          issues.push({
            category: 'screen-reader',
            severity: 'serious',
            message: 'Form input missing label',
            element: `input-${i + 1}`,
            recommendation: 'Add a label element, aria-label, or aria-labelledby attribute'
          });
        }
      } else if (!ariaLabel && !ariaLabelledby) {
        issues.push({
          category: 'screen-reader',
          severity: 'serious',
          message: 'Form input missing id and label',
          element: `input-${i + 1}`,
          recommendation: 'Add id and corresponding label, or use aria-label'
        });
      }
    }

    // Test for skip navigation links
    const skipLink = this.page.locator('a[href="#main"], a[href="#content"], [class*="skip"]').first();
    if (!(await skipLink.count() > 0)) {
      issues.push({
        category: 'screen-reader',
        severity: 'moderate',
        message: 'Missing skip navigation link',
        element: 'skip-link',
        recommendation: 'Add a "skip to main content" link for screen reader users'
      });
    }

    return issues;
  }

  /**
   * Test voice control compatibility
   */
  private async testVoiceControlCompatibility() {
    const issues = [];

    // Test for voice control labels
    const interactiveElements = await this.page.locator('button, a, input').all();
    
    for (let i = 0; i < interactiveElements.length; i++) {
      const element = interactiveElements[i];
      const textContent = (await element.textContent())?.trim();
      const ariaLabel = await element.getAttribute('aria-label');
      const title = await element.getAttribute('title');
      
      if (!textContent && !ariaLabel && !title) {
        const tagName = await element.evaluate((el) => el.tagName);
        issues.push({
          category: 'voice-control',
          severity: 'moderate',
          message: `Interactive element has no voice control label`,
          element: `${tagName.toLowerCase()}-${i + 1}`,
          recommendation: 'Add visible text, aria-label, or title for voice control recognition'
        });
      }

      // Check for unique voice control commands
      if (textContent && textContent.length < 3) {
        issues.push({
          category: 'voice-control',
          severity: 'minor',
          message: `Voice control label too short: "${textContent}"`,
          element: `${element}-${i + 1}`,
          recommendation: 'Use descriptive labels that are easy to speak'
        });
      }
    }

    return issues;
  }

  /**
   * Test high contrast mode compatibility
   */
  private async testHighContrastMode() {
    const issues = [];

    // Enable high contrast mode
    await this.page.addStyleTag({
      content: `
        @media (prefers-contrast: high) {
          * { 
            background: transparent !important; 
            color: inherit !important; 
            border-color: inherit !important; 
          }
        }
      `
    });

    // Check for elements that might become invisible
    const visibleElements = await this.page.locator('*:visible').all();
    
    for (let i = 0; i < Math.min(visibleElements.length, 50); i++) { // Limit for performance
      const element = visibleElements[i];
      
      const styles = await element.evaluate((el) => {
        const computed = window.getComputedStyle(el);
        return {
          backgroundColor: computed.backgroundColor,
          color: computed.color,
          borderColor: computed.borderColor
        };
      });

      // Check if element might be invisible in high contrast
      if (styles.backgroundColor === 'rgba(0, 0, 0, 0)' && 
          styles.color === 'rgba(0, 0, 0, 0)' && 
          styles.borderColor === 'rgba(0, 0, 0, 0)') {
        
        const tagName = await element.evaluate((el) => el.tagName);
        const hasText = (await element.textContent())?.trim().length > 0;
        
        if (hasText) {
          issues.push({
            category: 'high-contrast',
            severity: 'moderate',
            message: `Element may be invisible in high contrast mode`,
            element: `${tagName.toLowerCase()}-${i + 1}`,
            recommendation: 'Ensure elements have visible borders or backgrounds in high contrast mode'
          });
        }
      }
    }

    return issues;
  }

  /**
   * Test zoom and magnification accessibility
   */
  private async testZoomMagnification() {
    const issues = [];

    // Test at different zoom levels
    const zoomLevels = [1.5, 2, 3]; // 150%, 200%, 300%

    for (const zoomLevel of zoomLevels) {
      await this.page.evaluate((zoom) => {
        document.body.style.zoom = zoom.toString();
      }, zoomLevel);

      await this.page.waitForTimeout(500); // Allow layout to stabilize

      // Check for horizontal scrolling at zoom level
      const bodyWidth = await this.page.evaluate(() => document.body.scrollWidth);
      const viewportWidth = this.page.viewportSize()?.width || 0;

      if (bodyWidth > viewportWidth * zoomLevel + 10) { // Allow 10px tolerance
        issues.push({
          category: 'zoom-magnification',
          severity: 'moderate',
          message: `Horizontal scrolling at ${zoomLevel * 100}% zoom`,
          element: `zoom-${zoomLevel}x`,
          recommendation: 'Ensure content adapts to zoom without horizontal scrolling'
        });
      }

      // Check if interactive elements are still accessible
      const buttons = await this.page.locator('button:visible').all();
      
      for (let i = 0; i < Math.min(buttons.length, 10); i++) {
        const button = buttons[i];
        const boundingBox = await button.boundingBox();
        
        if (boundingBox && (boundingBox.width < 44 || boundingBox.height < 44)) {
          issues.push({
            category: 'zoom-magnification',
            severity: 'minor',
            message: `Button too small at ${zoomLevel * 100}% zoom`,
            element: `button-zoom-${zoomLevel}x-${i + 1}`,
            recommendation: 'Ensure interactive elements maintain adequate size when zoomed'
          });
        }
      }
    }

    // Reset zoom
    await this.page.evaluate(() => {
      document.body.style.zoom = '1';
    });

    return issues;
  }

  /**
   * Test gesture accessibility
   */
  private async testGestureAccessibility() {
    const issues = [];

    // Look for elements that might require complex gestures
    const swipeElements = await this.page.locator('[class*="swipe"], [data-swipe], .carousel, .slider').all();
    
    for (let i = 0; i < swipeElements.length; i++) {
      const element = swipeElements[i];
      
      // Check if alternative navigation is provided
      const hasButtons = await element.locator('button, [role="button"]').count() > 0;
      const hasArrows = await element.locator('[class*="arrow"], [class*="nav"]').count() > 0;
      
      if (!hasButtons && !hasArrows) {
        issues.push({
          category: 'gesture-accessibility',
          severity: 'moderate',
          message: 'Swipe/gesture interface lacks alternative navigation',
          element: `swipe-element-${i + 1}`,
          recommendation: 'Provide button alternatives for swipe gestures'
        });
      }
    }

    // Check for pinch-zoom conflicts
    const zoomableElements = await this.page.locator('[style*="transform"], .zoomable, .scalable').all();
    
    for (let i = 0; i < zoomableElements.length; i++) {
      const element = zoomableElements[i];
      
      const preventsPinchZoom = await element.evaluate((el) => {
        return el.addEventListener && 
               window.getComputedStyle(el).touchAction === 'none';
      });

      if (preventsPinchZoom) {
        issues.push({
          category: 'gesture-accessibility',
          severity: 'minor',
          message: 'Element may interfere with pinch-zoom gesture',
          element: `zoomable-${i + 1}`,
          recommendation: 'Allow pinch-zoom gesture or provide alternative zoom controls'
        });
      }
    }

    return issues;
  }

  /**
   * Test orientation accessibility
   */
  private async testOrientationAccessibility() {
    const issues = [];

    const currentViewport = this.page.viewportSize()!;
    
    // Test landscape orientation
    await this.page.setViewportSize({ 
      width: currentViewport.height, 
      height: currentViewport.width 
    });

    await this.page.waitForTimeout(1000);

    // Check if content is still accessible in landscape
    const bodyWidth = await this.page.evaluate(() => document.body.scrollWidth);
    const viewportWidth = currentViewport.height; // Swapped for landscape

    if (bodyWidth > viewportWidth + 10) {
      issues.push({
        category: 'orientation',
        severity: 'moderate',
        message: 'Content not fully accessible in landscape orientation',
        element: 'landscape-layout',
        recommendation: 'Ensure content adapts properly to landscape orientation'
      });
    }

    // Check if navigation is still usable
    const mobileNav = this.page.locator('[data-testid="mobile-menu"], .mobile-nav').first();
    if (await mobileNav.isVisible()) {
      const navBox = await mobileNav.boundingBox();
      if (navBox && navBox.height > currentViewport.width * 0.8) { // Takes up more than 80% of height
        issues.push({
          category: 'orientation',
          severity: 'minor',
          message: 'Mobile navigation takes up too much screen space in landscape',
          element: 'mobile-nav-landscape',
          recommendation: 'Optimize mobile navigation for landscape orientation'
        });
      }
    }

    // Restore original orientation
    await this.page.setViewportSize(currentViewport);

    return issues;
  }

  /**
   * Calculate accessibility score
   */
  private calculateAccessibilityScore(axeResults: any, mobileSpecificIssues: any[]) {
    const violationPenalty = {
      critical: -25,
      serious: -15,
      moderate: -10,
      minor: -5
    };

    const mobileIssuePenalty = {
      critical: -20,
      serious: -12,
      moderate: -8,
      minor: -4
    };

    let score = 100;

    // Deduct for axe violations
    for (const violation of axeResults.violations) {
      const penalty = violationPenalty[violation.impact] || -5;
      score += penalty * violation.nodes.length;
    }

    // Deduct for mobile-specific issues
    for (const issue of mobileSpecificIssues) {
      const penalty = mobileIssuePenalty[issue.severity] || -4;
      score += penalty;
    }

    return Math.max(0, Math.min(100, Math.round(score)));
  }

  /**
   * Generate comprehensive accessibility report
   */
  async generateAccessibilityReport(url: string) {
    const results = await this.runMobileAccessibilityTest(url);
    
    const report = {
      timestamp: new Date().toISOString(),
      url,
      testSuite: 'Mobile Accessibility Testing',
      results,
      summary: {
        overallScore: Math.round(
          results.reduce((sum, r) => sum + r.score, 0) / results.length
        ),
        totalViolations: results.reduce((sum, r) => sum + r.violations.length, 0),
        totalMobileIssues: results.reduce((sum, r) => sum + r.mobileSpecificIssues.length, 0),
        wcagCompliance: results.every(r => r.wcagLevel === 'AA') ? 'AA' : 'Below AA',
        devicesTested: results.length,
        recommendations: this.generateAccessibilityRecommendations(results)
      }
    };

    return report;
  }

  /**
   * Generate accessibility recommendations
   */
  private generateAccessibilityRecommendations(results: MobileAccessibilityResult[]) {
    const allIssues = results.flatMap(r => [
      ...r.violations.map(v => ({ type: 'axe', impact: v.impact, description: v.description, help: v.help })),
      ...r.mobileSpecificIssues.map(i => ({ type: 'mobile', impact: i.severity, description: i.message, help: i.recommendation }))
    ]);

    // Group by issue type and severity
    const groupedIssues = allIssues.reduce((acc, issue) => {
      const key = `${issue.type}-${issue.impact}`;
      if (!acc[key]) acc[key] = [];
      acc[key].push(issue);
      return acc;
    }, {} as any);

    // Generate top recommendations
    const recommendations = [];

    // Critical issues first
    const criticalIssues = allIssues.filter(i => i.impact === 'critical' || i.impact === 'serious');
    if (criticalIssues.length > 0) {
      recommendations.push({
        priority: 'high',
        category: 'Critical Accessibility Issues',
        count: criticalIssues.length,
        actions: [...new Set(criticalIssues.map(i => i.help))]
      });
    }

    // Mobile-specific issues
    const mobileIssues = allIssues.filter(i => i.type === 'mobile');
    if (mobileIssues.length > 0) {
      recommendations.push({
        priority: 'medium',
        category: 'Mobile Accessibility Optimization',
        count: mobileIssues.length,
        actions: [...new Set(mobileIssues.map(i => i.help))]
      });
    }

    // General improvements
    recommendations.push({
      priority: 'low',
      category: 'General Accessibility Improvements',
      actions: [
        'Regularly test with screen readers on mobile devices',
        'Validate touch target sizes meet WCAG 2.1 AAA standards',
        'Test with high contrast mode enabled',
        'Ensure all functionality works with voice control',
        'Verify content adapts well to zoom levels up to 300%'
      ]
    });

    return recommendations;
  }
}