/**
 * Responsive Design Validation Test Suite for HeartConnect
 * Comprehensive testing across all screen sizes and orientations
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import { MOBILE_DEVICE_MATRIX, RESPONSIVE_BREAKPOINTS, CRITICAL_SCREEN_SIZES } from './mobile-device-matrix';

export class ResponsiveDesignValidator {
  constructor(private page: Page, private context: BrowserContext) {}

  /**
   * Test responsive breakpoints across all critical screen sizes
   */
  async testResponsiveBreakpoints() {
    const results = [];

    for (const screenSize of CRITICAL_SCREEN_SIZES) {
      await this.page.setViewportSize({
        width: screenSize.width,
        height: screenSize.height
      });

      await this.page.waitForTimeout(1000); // Allow layout to stabilize

      const result = await this.validateLayoutAtScreenSize(screenSize);
      results.push({
        screenSize: screenSize.name,
        width: screenSize.width,
        height: screenSize.height,
        ...result
      });
    }

    return results;
  }

  /**
   * Validate layout behavior at specific screen size
   */
  private async validateLayoutAtScreenSize(screenSize: { name: string; width: number; height: number }) {
    const issues = [];

    // Test navigation responsiveness
    const navigationIssues = await this.testNavigationResponsiveness();
    if (navigationIssues.length > 0) {
      issues.push(...navigationIssues);
    }

    // Test content layout
    const contentIssues = await this.testContentLayout();
    if (contentIssues.length > 0) {
      issues.push(...contentIssues);
    }

    // Test form responsiveness
    const formIssues = await this.testFormResponsiveness();
    if (formIssues.length > 0) {
      issues.push(...formIssues);
    }

    // Test image scaling
    const imageIssues = await this.testImageScaling();
    if (imageIssues.length > 0) {
      issues.push(...imageIssues);
    }

    // Test button and touch target sizing
    const touchTargetIssues = await this.testTouchTargetSizing();
    if (touchTargetIssues.length > 0) {
      issues.push(...touchTargetIssues);
    }

    return {
      isValid: issues.length === 0,
      issues: issues,
      passedTests: [
        'Navigation layout',
        'Content wrapping',
        'Form field sizing',
        'Image scaling',
        'Touch targets'
      ].filter((_, index) => issues.filter(i => i.category === ['nav', 'content', 'form', 'image', 'touch'][index]).length === 0)
    };
  }

  /**
   * Test navigation menu responsiveness
   */
  private async testNavigationResponsiveness() {
    const issues = [];
    const viewport = this.page.viewportSize();
    
    try {
      // Check if mobile menu button appears on small screens
      if (viewport.width < RESPONSIVE_BREAKPOINTS.md) {
        const mobileMenuButton = this.page.locator('[data-testid="mobile-menu-button"], .hamburger-menu, button[aria-label*="menu"]');
        
        if (!(await mobileMenuButton.isVisible())) {
          issues.push({
            category: 'nav',
            severity: 'high',
            message: 'Mobile menu button not visible on small screen',
            element: 'mobile-menu-button'
          });
        }

        // Test mobile menu functionality
        if (await mobileMenuButton.isVisible()) {
          await mobileMenuButton.click();
          await this.page.waitForTimeout(500);
          
          const mobileMenu = this.page.locator('[data-testid="mobile-menu"], .mobile-navigation, .slide-menu');
          if (!(await mobileMenu.isVisible())) {
            issues.push({
              category: 'nav',
              severity: 'high', 
              message: 'Mobile menu does not open when clicked',
              element: 'mobile-menu'
            });
          }
        }
      }

      // Check desktop navigation on larger screens
      if (viewport.width >= RESPONSIVE_BREAKPOINTS.md) {
        const desktopNav = this.page.locator('[data-testid="desktop-nav"], .desktop-navigation, nav:not(.mobile-nav)');
        
        if (!(await desktopNav.isVisible())) {
          issues.push({
            category: 'nav',
            severity: 'medium',
            message: 'Desktop navigation not visible on large screen',
            element: 'desktop-navigation'
          });
        }
      }

      // Check navigation links accessibility
      const navLinks = this.page.locator('nav a, [role="navigation"] a');
      const navLinkCount = await navLinks.count();

      for (let i = 0; i < navLinkCount; i++) {
        const link = navLinks.nth(i);
        const boundingBox = await link.boundingBox();
        
        if (boundingBox && (boundingBox.width < 44 || boundingBox.height < 44)) {
          issues.push({
            category: 'nav',
            severity: 'medium',
            message: `Navigation link ${i + 1} too small for touch interaction`,
            element: `nav-link-${i + 1}`,
            dimensions: boundingBox
          });
        }
      }

    } catch (error) {
      issues.push({
        category: 'nav',
        severity: 'high',
        message: `Navigation test failed: ${error.message}`,
        element: 'navigation-error'
      });
    }

    return issues;
  }

  /**
   * Test content layout responsiveness
   */
  private async testContentLayout() {
    const issues = [];
    const viewport = this.page.viewportSize();

    try {
      // Check for horizontal scrolling (usually unwanted on mobile)
      const bodyWidth = await this.page.evaluate(() => document.body.scrollWidth);
      const viewportWidth = viewport.width;

      if (bodyWidth > viewportWidth + 10) { // Allow 10px tolerance
        issues.push({
          category: 'content',
          severity: 'high',
          message: `Horizontal scrolling detected: content width ${bodyWidth}px exceeds viewport width ${viewportWidth}px`,
          element: 'page-body'
        });
      }

      // Check for content overflow
      const overflowElements = await this.page.locator('*').evaluateAll((elements) => {
        return elements.filter(el => {
          const style = window.getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          return rect.width > window.innerWidth && 
                 style.overflow !== 'hidden' && 
                 style.overflowX !== 'hidden' &&
                 style.position !== 'fixed' &&
                 style.position !== 'absolute';
        }).map(el => ({
          tagName: el.tagName,
          className: el.className,
          id: el.id,
          width: el.getBoundingClientRect().width
        }));
      });

      if (overflowElements.length > 0) {
        issues.push({
          category: 'content',
          severity: 'medium',
          message: `${overflowElements.length} elements causing content overflow`,
          element: 'content-overflow',
          details: overflowElements
        });
      }

      // Test main content areas
      const mainContentSelectors = [
        'main',
        '[data-testid="main-content"]',
        '.main-content',
        '.content-area',
        '#content'
      ];

      for (const selector of mainContentSelectors) {
        const contentElement = this.page.locator(selector).first();
        if (await contentElement.isVisible()) {
          const boundingBox = await contentElement.boundingBox();
          
          if (boundingBox && boundingBox.width > viewport.width) {
            issues.push({
              category: 'content',
              severity: 'high',
              message: `Main content area too wide: ${boundingBox.width}px`,
              element: selector,
              dimensions: boundingBox
            });
          }
          break;
        }
      }

      // Check text readability
      const textElements = this.page.locator('p, span, div, h1, h2, h3, h4, h5, h6');
      const textCount = await textElements.count();
      
      for (let i = 0; i < Math.min(textCount, 20); i++) { // Check first 20 text elements
        const element = textElements.nth(i);
        const fontSize = await element.evaluate((el) => {
          return window.getComputedStyle(el).fontSize;
        });
        
        const fontSizePx = parseFloat(fontSize);
        
        // Check minimum font size for mobile readability
        const minFontSize = viewport.width < RESPONSIVE_BREAKPOINTS.md ? 14 : 12;
        
        if (fontSizePx < minFontSize) {
          issues.push({
            category: 'content',
            severity: 'low',
            message: `Text too small for mobile: ${fontSizePx}px (minimum: ${minFontSize}px)`,
            element: `text-element-${i + 1}`,
            fontSize: fontSizePx
          });
        }
      }

    } catch (error) {
      issues.push({
        category: 'content',
        severity: 'medium',
        message: `Content layout test failed: ${error.message}`,
        element: 'content-error'
      });
    }

    return issues;
  }

  /**
   * Test form responsiveness and mobile optimization
   */
  private async testFormResponsiveness() {
    const issues = [];
    const viewport = this.page.viewportSize();

    try {
      const forms = this.page.locator('form');
      const formCount = await forms.count();

      for (let i = 0; i < formCount; i++) {
        const form = forms.nth(i);
        
        // Check form width
        const formBox = await form.boundingBox();
        if (formBox && formBox.width > viewport.width) {
          issues.push({
            category: 'form',
            severity: 'high',
            message: `Form ${i + 1} too wide for viewport`,
            element: `form-${i + 1}`,
            dimensions: formBox
          });
        }

        // Check input field sizes
        const inputs = form.locator('input, textarea, select');
        const inputCount = await inputs.count();

        for (let j = 0; j < inputCount; j++) {
          const input = inputs.nth(j);
          const inputBox = await input.boundingBox();
          
          if (inputBox) {
            // Check minimum touch target size
            const minSize = viewport.width < RESPONSIVE_BREAKPOINTS.md ? 44 : 36;
            
            if (inputBox.height < minSize) {
              issues.push({
                category: 'form',
                severity: 'medium',
                message: `Input field ${j + 1} in form ${i + 1} too small for touch`,
                element: `input-${i + 1}-${j + 1}`,
                dimensions: inputBox,
                minRequired: minSize
              });
            }

            // Check input field types for mobile optimization
            const inputType = await input.getAttribute('type');
            const inputMode = await input.getAttribute('inputmode');
            
            // Suggest appropriate input modes for mobile keyboards
            if (inputType === 'email' && !inputMode) {
              issues.push({
                category: 'form',
                severity: 'low',
                message: `Email input should have inputmode="email" for better mobile keyboard`,
                element: `email-input-${i + 1}-${j + 1}`,
                suggestion: 'Add inputmode="email"'
              });
            }

            if (inputType === 'tel' && !inputMode) {
              issues.push({
                category: 'form',
                severity: 'low',
                message: `Phone input should have inputmode="tel" for numeric keyboard`,
                element: `tel-input-${i + 1}-${j + 1}`,
                suggestion: 'Add inputmode="tel"'
              });
            }
          }
        }

        // Check submit button accessibility
        const submitButtons = form.locator('button[type="submit"], input[type="submit"]');
        const submitCount = await submitButtons.count();

        for (let k = 0; k < submitCount; k++) {
          const button = submitButtons.nth(k);
          const buttonBox = await button.boundingBox();
          
          if (buttonBox && (buttonBox.width < 44 || buttonBox.height < 44)) {
            issues.push({
              category: 'form',
              severity: 'medium',
              message: `Submit button ${k + 1} in form ${i + 1} too small for touch`,
              element: `submit-${i + 1}-${k + 1}`,
              dimensions: buttonBox
            });
          }
        }
      }

    } catch (error) {
      issues.push({
        category: 'form',
        severity: 'medium',
        message: `Form responsiveness test failed: ${error.message}`,
        element: 'form-error'
      });
    }

    return issues;
  }

  /**
   * Test image scaling and responsive behavior
   */
  private async testImageScaling() {
    const issues = [];
    const viewport = this.page.viewportSize();

    try {
      const images = this.page.locator('img');
      const imageCount = await images.count();

      for (let i = 0; i < imageCount; i++) {
        const image = images.nth(i);
        
        // Wait for image to load
        await image.waitFor({ state: 'visible' });
        
        const imageBox = await image.boundingBox();
        const naturalDimensions = await image.evaluate((img: HTMLImageElement) => ({
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          currentWidth: img.offsetWidth,
          currentHeight: img.offsetHeight
        }));

        if (imageBox) {
          // Check if image exceeds viewport width
          if (imageBox.width > viewport.width) {
            issues.push({
              category: 'image',
              severity: 'high',
              message: `Image ${i + 1} exceeds viewport width`,
              element: `image-${i + 1}`,
              dimensions: imageBox,
              viewport: viewport
            });
          }

          // Check for appropriate responsive behavior
          const hasResponsiveClass = await image.evaluate((img) => {
            return img.className.includes('responsive') || 
                   img.style.maxWidth === '100%' ||
                   img.style.width === '100%';
          });

          if (!hasResponsiveClass && imageBox.width > viewport.width * 0.8) {
            issues.push({
              category: 'image',
              severity: 'medium',
              message: `Large image ${i + 1} should be made responsive`,
              element: `image-${i + 1}`,
              suggestion: 'Add responsive classes or CSS'
            });
          }

          // Check for loading optimization
          const loading = await image.getAttribute('loading');
          const src = await image.getAttribute('src');
          
          if (!loading && i > 2) { // First few images can load immediately
            issues.push({
              category: 'image',
              severity: 'low',
              message: `Image ${i + 1} should use lazy loading`,
              element: `image-${i + 1}`,
              suggestion: 'Add loading="lazy"'
            });
          }

          // Check alt text for accessibility
          const alt = await image.getAttribute('alt');
          if (!alt) {
            issues.push({
              category: 'image',
              severity: 'low',
              message: `Image ${i + 1} missing alt text`,
              element: `image-${i + 1}`,
              suggestion: 'Add descriptive alt text'
            });
          }
        }
      }

    } catch (error) {
      issues.push({
        category: 'image',
        severity: 'medium',
        message: `Image scaling test failed: ${error.message}`,
        element: 'image-error'
      });
    }

    return issues;
  }

  /**
   * Test touch target sizing for mobile accessibility
   */
  private async testTouchTargetSizing() {
    const issues = [];
    const viewport = this.page.viewportSize();
    const minTouchTarget = viewport.width < RESPONSIVE_BREAKPOINTS.md ? 44 : 36;

    try {
      const interactiveElements = this.page.locator(
        'button, a, input, select, textarea, [role="button"], [role="link"], [tabindex="0"]'
      );
      
      const elementCount = await interactiveElements.count();

      for (let i = 0; i < elementCount; i++) {
        const element = interactiveElements.nth(i);
        
        if (await element.isVisible()) {
          const boundingBox = await element.boundingBox();
          
          if (boundingBox) {
            const isTouchTargetValid = boundingBox.width >= minTouchTarget && 
                                     boundingBox.height >= minTouchTarget;

            if (!isTouchTargetValid) {
              const tagName = await element.evaluate((el) => el.tagName);
              const elementType = await element.getAttribute('type') || tagName;
              
              issues.push({
                category: 'touch',
                severity: 'medium',
                message: `Touch target too small: ${elementType} (${Math.round(boundingBox.width)}x${Math.round(boundingBox.height)}px, minimum: ${minTouchTarget}px)`,
                element: `touch-target-${i + 1}`,
                dimensions: boundingBox,
                minRequired: minTouchTarget,
                elementType: elementType
              });
            }

            // Check spacing between touch targets
            const adjacentElements = await this.page.locator(
              `button, a, input, select, [role="button"], [role="link"]`
            ).all();

            // Find nearby elements and check spacing
            for (const adjacent of adjacentElements.slice(0, 10)) { // Check first 10 for performance
              if (adjacent !== element) {
                const adjacentBox = await adjacent.boundingBox();
                
                if (adjacentBox && boundingBox) {
                  const distance = Math.sqrt(
                    Math.pow(adjacentBox.x - boundingBox.x, 2) + 
                    Math.pow(adjacentBox.y - boundingBox.y, 2)
                  );
                  
                  if (distance < 8 && distance > 0) { // Too close
                    issues.push({
                      category: 'touch',
                      severity: 'low',
                      message: `Touch targets too close together (${Math.round(distance)}px apart)`,
                      element: `touch-spacing-${i + 1}`,
                      distance: distance,
                      minRecommended: 8
                    });
                    break; // Only report once per element
                  }
                }
              }
            }
          }
        }
      }

    } catch (error) {
      issues.push({
        category: 'touch',
        severity: 'medium',
        message: `Touch target test failed: ${error.message}`,
        element: 'touch-error'
      });
    }

    return issues;
  }

  /**
   * Test orientation changes
   */
  async testOrientationChanges() {
    const results = [];

    // Test portrait orientation
    await this.page.setViewportSize({ width: 375, height: 667 });
    const portraitResult = await this.validateLayoutAtScreenSize({
      name: 'Portrait',
      width: 375,
      height: 667
    });

    // Test landscape orientation
    await this.page.setViewportSize({ width: 667, height: 375 });
    const landscapeResult = await this.validateLayoutAtScreenSize({
      name: 'Landscape',
      width: 667,
      height: 375
    });

    return {
      portrait: portraitResult,
      landscape: landscapeResult,
      orientationIssues: this.compareOrientationResults(portraitResult, landscapeResult)
    };
  }

  /**
   * Compare orientation test results
   */
  private compareOrientationResults(portrait: any, landscape: any) {
    const issues = [];

    if (portrait.issues.length > 0 && landscape.issues.length === 0) {
      issues.push({
        severity: 'medium',
        message: 'Layout issues in portrait mode that do not occur in landscape',
        details: portrait.issues
      });
    }

    if (landscape.issues.length > 0 && portrait.issues.length === 0) {
      issues.push({
        severity: 'medium',
        message: 'Layout issues in landscape mode that do not occur in portrait',
        details: landscape.issues
      });
    }

    return issues;
  }

  /**
   * Generate comprehensive responsive design report
   */
  async generateResponsiveDesignReport() {
    const report = {
      timestamp: new Date().toISOString(),
      testSuite: 'Responsive Design Validation',
      results: {
        breakpointTests: await this.testResponsiveBreakpoints(),
        orientationTests: await this.testOrientationChanges()
      },
      summary: {
        totalTests: 0,
        passedTests: 0,
        failedTests: 0,
        warnings: 0,
        issues: []
      }
    };

    // Calculate summary statistics
    const allIssues = [
      ...report.results.breakpointTests.flatMap(test => test.issues || []),
      ...report.results.orientationTests.orientationIssues
    ];

    report.summary.totalTests = report.results.breakpointTests.length;
    report.summary.passedTests = report.results.breakpointTests.filter(test => test.isValid).length;
    report.summary.failedTests = report.results.breakpointTests.filter(test => !test.isValid).length;
    report.summary.warnings = allIssues.filter(issue => issue.severity === 'low').length;
    report.summary.issues = allIssues;

    return report;
  }
}