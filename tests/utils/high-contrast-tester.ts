/**
 * High Contrast Mode Testing Utility
 * Tests accessibility in high contrast display modes
 */

import { Page } from '@playwright/test';

export interface HighContrastTestResult {
  passed: boolean;
  issues: string[];
  recommendations: string[];
  affectedElements: string[];
}

export class HighContrastTester {
  private originalStyles: string = '';
  private isHighContrastEnabled: boolean = false;

  /**
   * Enable high contrast mode simulation
   */
  async enableHighContrast(page: Page): Promise<void> {
    if (this.isHighContrastEnabled) return;

    // Store original styles for restoration
    this.originalStyles = await page.evaluate(() => {
      return document.documentElement.style.cssText;
    });

    // Apply high contrast CSS
    const highContrastCSS = `
      /* High Contrast Mode Simulation */
      *, *::before, *::after {
        background-color: black !important;
        color: white !important;
        border-color: white !important;
        box-shadow: none !important;
        text-shadow: none !important;
        background-image: none !important;
        background-gradient: none !important;
      }
      
      /* Form controls */
      input, textarea, select {
        background-color: black !important;
        color: white !important;
        border: 2px solid white !important;
      }
      
      /* Buttons */
      button, [role="button"] {
        background-color: black !important;
        color: white !important;
        border: 2px solid white !important;
      }
      
      /* Links */
      a {
        color: cyan !important;
        text-decoration: underline !important;
      }
      
      a:visited {
        color: magenta !important;
      }
      
      a:hover, a:focus {
        color: yellow !important;
        background-color: navy !important;
      }
      
      /* Focus indicators */
      *:focus {
        outline: 3px solid yellow !important;
        outline-offset: 2px !important;
      }
      
      /* Images - preserve alt text visibility */
      img {
        background-color: white !important;
        color: black !important;
        border: 2px solid white !important;
      }
      
      /* Hide decorative elements */
      .decoration, .ornament, .aesthetic {
        display: none !important;
      }
      
      /* Ensure text remains readable */
      h1, h2, h3, h4, h5, h6 {
        color: white !important;
        background-color: black !important;
      }
      
      /* Tables */
      table, th, td {
        border: 1px solid white !important;
        background-color: black !important;
        color: white !important;
      }
      
      /* Form validation */
      .error, [aria-invalid="true"] {
        color: red !important;
        background-color: black !important;
        border-color: red !important;
      }
      
      /* Success states */
      .success {
        color: lime !important;
        background-color: black !important;
        border-color: lime !important;
      }
      
      /* Warning states */
      .warning {
        color: yellow !important;
        background-color: black !important;
        border-color: yellow !important;
      }
    `;

    await page.addStyleTag({ content: highContrastCSS });
    
    // Also set high contrast media query
    await page.emulateMedia({ 
      colorScheme: 'dark',
      forcedColors: 'active'
    });

    this.isHighContrastEnabled = true;
    console.log('High contrast mode enabled');
  }

  /**
   * Disable high contrast mode and restore original styles
   */
  async disableHighContrast(page: Page): Promise<void> {
    if (!this.isHighContrastEnabled) return;

    // Remove high contrast styles
    await page.evaluate(() => {
      const highContrastStyles = document.querySelectorAll('style');
      highContrastStyles.forEach(style => {
        if (style.textContent?.includes('High Contrast Mode Simulation')) {
          style.remove();
        }
      });
    });

    // Reset media emulation
    await page.emulateMedia({ 
      colorScheme: null,
      forcedColors: null
    });

    // Restore original styles
    if (this.originalStyles) {
      await page.evaluate((styles) => {
        document.documentElement.style.cssText = styles;
      }, this.originalStyles);
    }

    this.isHighContrastEnabled = false;
    console.log('High contrast mode disabled');
  }

  /**
   * Test if content is visible and accessible in high contrast mode
   */
  async testContentVisibility(page: Page): Promise<HighContrastTestResult> {
    const result: HighContrastTestResult = {
      passed: true,
      issues: [],
      recommendations: [],
      affectedElements: []
    };

    if (!this.isHighContrastEnabled) {
      await this.enableHighContrast(page);
    }

    // Test text visibility
    const textElements = await page.locator('p, h1, h2, h3, h4, h5, h6, span, label').all();
    
    for (const element of textElements.slice(0, 20)) {
      const text = await element.textContent();
      if (!text?.trim()) continue;

      const isVisible = await element.isVisible();
      const boundingBox = await element.boundingBox();

      if (!isVisible || !boundingBox || boundingBox.width === 0 || boundingBox.height === 0) {
        result.passed = false;
        result.issues.push(`Text element not visible: "${text.substring(0, 30)}"`);
        result.affectedElements.push(`Text: ${text.substring(0, 30)}`);
      }
    }

    // Test interactive elements
    const interactiveElements = await page.locator('button, a, input, select, textarea').all();
    
    for (const element of interactiveElements.slice(0, 15)) {
      const isVisible = await element.isVisible();
      const tagName = await element.evaluate(el => el.tagName.toLowerCase());
      
      if (!isVisible) {
        result.passed = false;
        result.issues.push(`Interactive element not visible: ${tagName}`);
        result.affectedElements.push(`${tagName} element`);
      }

      // Test if element has distinguishable appearance
      const styles = await element.evaluate(el => {
        const computed = window.getComputedStyle(el);
        return {
          border: computed.border,
          backgroundColor: computed.backgroundColor,
          color: computed.color,
          outline: computed.outline
        };
      });

      const hasVisualDistinction = 
        styles.border !== 'none' ||
        styles.backgroundColor !== 'transparent' ||
        styles.outline !== 'none';

      if (!hasVisualDistinction) {
        result.issues.push(`Interactive element lacks visual distinction: ${tagName}`);
      }
    }

    if (result.issues.length > 0) {
      result.recommendations.push('Ensure all content remains visible in high contrast mode');
      result.recommendations.push('Test with Windows High Contrast mode and similar system settings');
      result.recommendations.push('Use system colors and respect user preferences');
      result.recommendations.push('Maintain sufficient contrast for borders and focus indicators');
    }

    return result;
  }

  /**
   * Test focus indicators in high contrast mode
   */
  async testFocusIndicators(page: Page): Promise<HighContrastTestResult> {
    const result: HighContrastTestResult = {
      passed: true,
      issues: [],
      recommendations: [],
      affectedElements: []
    };

    if (!this.isHighContrastEnabled) {
      await this.enableHighContrast(page);
    }

    const focusableElements = await page.locator('button, a, input, select, textarea').all();

    for (const element of focusableElements.slice(0, 10)) {
      await element.focus();

      const focusStyles = await element.evaluate(el => {
        const computed = window.getComputedStyle(el);
        return {
          outline: computed.outline,
          outlineWidth: computed.outlineWidth,
          outlineColor: computed.outlineColor,
          boxShadow: computed.boxShadow,
          border: computed.border
        };
      });

      const hasFocusIndicator = 
        focusStyles.outline !== 'none' ||
        parseFloat(focusStyles.outlineWidth) > 0 ||
        focusStyles.boxShadow !== 'none' ||
        focusStyles.border.includes('px');

      if (!hasFocusIndicator) {
        result.passed = false;
        const tagName = await element.evaluate(el => el.tagName.toLowerCase());
        result.issues.push(`Focus indicator not visible on ${tagName} element`);
        result.affectedElements.push(`${tagName} element`);
      }
    }

    if (result.issues.length > 0) {
      result.recommendations.push('Ensure focus indicators are visible in high contrast mode');
      result.recommendations.push('Use sufficient contrast ratios for focus indicators');
      result.recommendations.push('Consider using both outline and background changes for focus');
    }

    return result;
  }

  /**
   * Test form controls in high contrast mode
   */
  async testFormControls(page: Page): Promise<HighContrastTestResult> {
    const result: HighContrastTestResult = {
      passed: true,
      issues: [],
      recommendations: [],
      affectedElements: []
    };

    if (!this.isHighContrastEnabled) {
      await this.enableHighContrast(page);
    }

    const formControls = await page.locator('input, select, textarea, button').all();

    for (const control of formControls) {
      const isVisible = await control.isVisible();
      const tagName = await control.evaluate(el => el.tagName.toLowerCase());
      const type = await control.getAttribute('type') || 'default';

      if (!isVisible) {
        result.passed = false;
        result.issues.push(`Form control not visible: ${tagName}[${type}]`);
        result.affectedElements.push(`${tagName}[${type}] element`);
        continue;
      }

      // Test if form control has proper boundaries
      const styles = await control.evaluate(el => {
        const computed = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return {
          border: computed.border,
          backgroundColor: computed.backgroundColor,
          width: rect.width,
          height: rect.height
        };
      });

      const hasBoundary = 
        styles.border !== 'none' ||
        styles.backgroundColor !== 'transparent';

      if (!hasBoundary) {
        result.issues.push(`Form control lacks visible boundary: ${tagName}[${type}]`);
      }

      // Test if form control is properly sized
      if (styles.width < 20 || styles.height < 20) {
        result.issues.push(`Form control too small in high contrast: ${tagName}[${type}]`);
      }
    }

    if (result.issues.length > 0) {
      result.recommendations.push('Ensure form controls have visible boundaries in high contrast mode');
      result.recommendations.push('Maintain adequate sizing for form controls');
      result.recommendations.push('Use system colors for form control styling');
    }

    return result;
  }

  /**
   * Test images and media in high contrast mode
   */
  async testImagesAndMedia(page: Page): Promise<HighContrastTestResult> {
    const result: HighContrastTestResult = {
      passed: true,
      issues: [],
      recommendations: [],
      affectedElements: []
    };

    if (!this.isHighContrastEnabled) {
      await this.enableHighContrast(page);
    }

    // Test images
    const images = await page.locator('img').all();

    for (const img of images) {
      const alt = await img.getAttribute('alt');
      const isVisible = await img.isVisible();
      const src = await img.getAttribute('src');

      // Images should either be visible or have meaningful alt text
      if (!isVisible && !alt) {
        result.passed = false;
        result.issues.push(`Image not accessible in high contrast: ${src?.substring(0, 30) || 'unknown'}`);
        result.affectedElements.push(`Image: ${src?.substring(0, 30) || 'unknown'}`);
      }

      // Check for decorative images that might be hidden
      if (alt === '' && !isVisible) {
        // This is likely intentional for decorative images
        continue;
      }

      if (alt && alt.trim() && !isVisible) {
        result.issues.push(`Important image hidden in high contrast: ${alt}`);
      }
    }

    // Test SVG graphics
    const svgs = await page.locator('svg').all();

    for (const svg of svgs.slice(0, 10)) {
      const isVisible = await svg.isVisible();
      const hasTitle = await svg.locator('title').count() > 0;
      const hasAriaLabel = await svg.getAttribute('aria-label');

      if (!isVisible && (hasTitle || hasAriaLabel)) {
        result.issues.push('Important SVG graphic hidden in high contrast mode');
        result.affectedElements.push('SVG graphic');
      }
    }

    if (result.issues.length > 0) {
      result.recommendations.push('Ensure important images remain visible or have text alternatives');
      result.recommendations.push('Use alt text appropriately for all meaningful images');
      result.recommendations.push('Consider high contrast alternatives for complex graphics');
    }

    return result;
  }

  /**
   * Run comprehensive high contrast accessibility test
   */
  async runFullHighContrastTest(page: Page): Promise<{
    overall: HighContrastTestResult;
    details: Record<string, HighContrastTestResult>;
  }> {
    await this.enableHighContrast(page);

    const tests = {
      'Content Visibility': await this.testContentVisibility(page),
      'Focus Indicators': await this.testFocusIndicators(page),
      'Form Controls': await this.testFormControls(page),
      'Images and Media': await this.testImagesAndMedia(page)
    };

    const overall: HighContrastTestResult = {
      passed: Object.values(tests).every(test => test.passed),
      issues: Object.values(tests).flatMap(test => test.issues),
      recommendations: [
        ...new Set(Object.values(tests).flatMap(test => test.recommendations))
      ],
      affectedElements: [
        ...new Set(Object.values(tests).flatMap(test => test.affectedElements))
      ]
    };

    await this.disableHighContrast(page);

    return { overall, details: tests };
  }

  /**
   * Test compatibility with Windows High Contrast mode
   */
  async testWindowsHighContrastCompat(page: Page): Promise<HighContrastTestResult> {
    const result: HighContrastTestResult = {
      passed: true,
      issues: [],
      recommendations: [],
      affectedElements: []
    };

    // Simulate Windows High Contrast mode more accurately
    const windowsHighContrastCSS = `
      @media (prefers-contrast: high) {
        * {
          background-color: ButtonFace !important;
          color: ButtonText !important;
        }
        
        a {
          color: LinkText !important;
        }
        
        button, input[type="button"], input[type="submit"] {
          background-color: ButtonFace !important;
          color: ButtonText !important;
          border: ButtonBorder !important;
        }
        
        input, textarea, select {
          background-color: Field !important;
          color: FieldText !important;
          border: FieldBorder !important;
        }
      }
    `;

    await page.addStyleTag({ content: windowsHighContrastCSS });

    // Test system color compatibility
    const systemColorElements = await page.locator('button, input, a').all();

    for (const element of systemColorElements.slice(0, 10)) {
      const computedStyles = await element.evaluate(el => {
        return window.getComputedStyle(el).color;
      });

      // Check if element responds to system colors
      // This is a simplified check - in practice, you'd need more sophisticated testing
      const usesSystemColors = 
        computedStyles.includes('ButtonText') ||
        computedStyles.includes('FieldText') ||
        computedStyles.includes('LinkText');

      if (!usesSystemColors) {
        const tagName = await element.evaluate(el => el.tagName.toLowerCase());
        result.issues.push(`Element may not respect system high contrast colors: ${tagName}`);
      }
    }

    if (result.issues.length > 0) {
      result.recommendations.push('Use CSS system colors for Windows High Contrast compatibility');
      result.recommendations.push('Test with actual Windows High Contrast themes');
      result.recommendations.push('Respect prefers-contrast media query');
    }

    return result;
  }

  /**
   * Generate high contrast accessibility report
   */
  async generateHighContrastReport(page: Page): Promise<{
    summary: {
      totalTests: number;
      passedTests: number;
      failedTests: number;
    };
    testResults: Record<string, HighContrastTestResult>;
    overallRecommendations: string[];
  }> {
    const testResults = await this.runFullHighContrastTest(page);
    const windowsCompat = await this.testWindowsHighContrastCompat(page);

    const allResults = {
      ...testResults.details,
      'Windows High Contrast Compatibility': windowsCompat
    };

    const passedTests = Object.values(allResults).filter(r => r.passed).length;
    const failedTests = Object.values(allResults).filter(r => !r.passed).length;

    const overallRecommendations = [
      'Test with actual high contrast system settings',
      'Use CSS system colors and respect user preferences',
      'Ensure all interactive elements remain visible and usable',
      'Maintain sufficient contrast for focus indicators',
      'Provide text alternatives for visual information',
      'Test with users who rely on high contrast modes',
      'Consider implementing a high contrast theme option'
    ];

    return {
      summary: {
        totalTests: Object.keys(allResults).length,
        passedTests,
        failedTests
      },
      testResults: allResults,
      overallRecommendations
    };
  }
}