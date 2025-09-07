/**
 * Accessibility Validation Framework for E2E Tests
 * WCAG 2.1 compliance testing and accessibility validation
 */

import { Page } from '@playwright/test';

export interface AccessibilityViolation {
  id: string;
  impact: 'minor' | 'moderate' | 'serious' | 'critical';
  description: string;
  helpUrl: string;
  nodes: Array<{
    html: string;
    target: string[];
    failureSummary: string;
  }>;
}

export interface AccessibilityTestResult {
  testName: string;
  passed: boolean;
  violations: AccessibilityViolation[];
  incomplete: AccessibilityViolation[];
  timestamp: number;
  wcagLevel: 'A' | 'AA' | 'AAA';
}

export interface AccessibilityConfig {
  wcagLevel: 'A' | 'AA' | 'AAA';
  tags: string[];
  rules: { [ruleId: string]: { enabled: boolean } };
  disabledRules: string[];
  context: {
    include?: string[];
    exclude?: string[];
  };
}

export class AccessibilityValidator {
  private page: Page;
  private config: AccessibilityConfig;
  private results: AccessibilityTestResult[] = [];

  constructor(page: Page, config?: Partial<AccessibilityConfig>) {
    this.page = page;
    this.config = {
      wcagLevel: 'AA',
      tags: ['wcag2a', 'wcag2aa', 'wcag21aa'],
      rules: {},
      disabledRules: [],
      context: {},
      ...config
    };
  }

  /**
   * Validate accessibility for current page state
   */
  async validateAccessibility(testName: string, options?: Partial<AccessibilityConfig>): Promise<AccessibilityTestResult> {
    const testConfig = { ...this.config, ...options };
    const timestamp = Date.now();
    
    try {
      // Inject axe-core library
      await this.injectAxeCore();
      
      // Run axe accessibility scan
      const axeResults = await this.page.evaluate((config) => {
        return (window as any).axe.run(document, {
          tags: config.tags,
          rules: config.rules,
          disabledRules: config.disabledRules.reduce((acc, rule) => {
            acc[rule] = { enabled: false };
            return acc;
          }, {})
        });
      }, testConfig);
      
      const result: AccessibilityTestResult = {
        testName,
        passed: axeResults.violations.length === 0,
        violations: axeResults.violations,
        incomplete: axeResults.incomplete,
        timestamp,
        wcagLevel: testConfig.wcagLevel
      };
      
      this.results.push(result);
      
      // Log violations if any
      if (result.violations.length > 0) {
        console.warn(`♿ Accessibility violations found in ${testName}:`, result.violations);
      }
      
      return result;
      
    } catch (error) {
      console.error(`Failed to run accessibility test for ${testName}:`, error);
      throw error;
    }
  }

  /**
   * Validate keyboard navigation
   */
  async validateKeyboardNavigation(testName: string): Promise<AccessibilityTestResult> {
    const timestamp = Date.now();
    const violations: AccessibilityViolation[] = [];
    
    try {
      // Test tab navigation through all focusable elements
      const focusableElements = await this.page.locator('[tabindex]:not([tabindex="-1"]), button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [contenteditable="true"]').all();
      
      console.log(`Testing keyboard navigation on ${focusableElements.length} focusable elements`);
      
      let previousElement = null;
      for (let i = 0; i < focusableElements.length; i++) {
        // Press Tab to move to next element
        await this.page.keyboard.press('Tab');
        
        // Check if focus moved to expected element
        const focusedElement = await this.page.evaluate(() => document.activeElement);
        
        // Validate focus indicator visibility
        const hasFocusIndicator = await this.page.evaluate(() => {
          const element = document.activeElement as HTMLElement;
          if (!element) return false;
          
          const styles = window.getComputedStyle(element);
          const pseudoStyles = window.getComputedStyle(element, ':focus');
          
          // Check for visible focus indicators
          return (
            styles.outline !== 'none' ||
            styles.outlineWidth !== '0px' ||
            pseudoStyles.outline !== 'none' ||
            pseudoStyles.boxShadow !== 'none' ||
            pseudoStyles.borderColor !== styles.borderColor
          );
        });
        
        if (!hasFocusIndicator) {
          violations.push({
            id: 'focus-indicator-missing',
            impact: 'serious',
            description: 'Interactive element lacks visible focus indicator',
            helpUrl: 'https://www.w3.org/WAI/WCAG21/Understanding/focus-visible.html',
            nodes: [{
              html: await focusableElements[i].innerHTML(),
              target: [await this.getElementSelector(focusableElements[i])],
              failureSummary: 'Element does not have a visible focus indicator when focused'
            }]
          });
        }
      }
      
      // Test Escape key functionality on modals/dropdowns
      await this.validateEscapeKeyFunctionality();
      
      // Test Enter/Space key activation on buttons
      await this.validateKeyboardActivation();
      
      const result: AccessibilityTestResult = {
        testName: `${testName}-keyboard-navigation`,
        passed: violations.length === 0,
        violations,
        incomplete: [],
        timestamp,
        wcagLevel: this.config.wcagLevel
      };
      
      this.results.push(result);
      return result;
      
    } catch (error) {
      console.error(`Failed to validate keyboard navigation:`, error);
      throw error;
    }
  }

  /**
   * Validate screen reader compatibility
   */
  async validateScreenReaderCompatibility(testName: string): Promise<AccessibilityTestResult> {
    const timestamp = Date.now();
    const violations: AccessibilityViolation[] = [];
    
    try {
      // Check for proper heading structure
      await this.validateHeadingStructure(violations);
      
      // Check for alt text on images
      await this.validateImageAltText(violations);
      
      // Check for form labels
      await this.validateFormLabels(violations);
      
      // Check for ARIA labels and descriptions
      await this.validateAriaLabels(violations);
      
      // Check for landmarks
      await this.validateLandmarks(violations);
      
      const result: AccessibilityTestResult = {
        testName: `${testName}-screen-reader`,
        passed: violations.length === 0,
        violations,
        incomplete: [],
        timestamp,
        wcagLevel: this.config.wcagLevel
      };
      
      this.results.push(result);
      return result;
      
    } catch (error) {
      console.error(`Failed to validate screen reader compatibility:`, error);
      throw error;
    }
  }

  /**
   * Validate color contrast ratios
   */
  async validateColorContrast(testName: string): Promise<AccessibilityTestResult> {
    const timestamp = Date.now();
    
    try {
      await this.injectAxeCore();
      
      const contrastResults = await this.page.evaluate(() => {
        return (window as any).axe.run(document, {
          tags: ['cat.colour'],
          rules: {
            'color-contrast': { enabled: true },
            'color-contrast-enhanced': { enabled: true }
          }
        });
      });
      
      const result: AccessibilityTestResult = {
        testName: `${testName}-color-contrast`,
        passed: contrastResults.violations.length === 0,
        violations: contrastResults.violations,
        incomplete: contrastResults.incomplete,
        timestamp,
        wcagLevel: this.config.wcagLevel
      };
      
      this.results.push(result);
      return result;
      
    } catch (error) {
      console.error(`Failed to validate color contrast:`, error);
      throw error;
    }
  }

  /**
   * Validate with different accessibility settings
   */
  async validateWithAccessibilitySettings(testName: string, settings: {
    highContrast?: boolean;
    reducedMotion?: boolean;
    largeText?: boolean;
  }): Promise<AccessibilityTestResult> {
    const timestamp = Date.now();
    
    try {
      // Apply accessibility settings
      if (settings.highContrast) {
        await this.page.emulateMedia({ colorScheme: 'dark' });
        await this.page.addStyleTag({
          content: `
            * {
              background-color: black !important;
              color: white !important;
              border-color: white !important;
            }
          `
        });
      }
      
      if (settings.reducedMotion) {
        await this.page.emulateMedia({ reducedMotion: 'reduce' });
      }
      
      if (settings.largeText) {
        await this.page.addStyleTag({
          content: `
            * {
              font-size: 1.5em !important;
              line-height: 1.6 !important;
            }
          `
        });
      }
      
      // Wait for changes to take effect
      await this.page.waitForTimeout(1000);
      
      // Run accessibility validation with these settings
      const result = await this.validateAccessibility(`${testName}-accessibility-settings`);
      
      return result;
      
    } catch (error) {
      console.error(`Failed to validate with accessibility settings:`, error);
      throw error;
    }
  }

  /**
   * Generate accessibility report
   */
  async generateAccessibilityReport(): Promise<string> {
    const totalTests = this.results.length;
    const passedTests = this.results.filter(r => r.passed).length;
    const failedTests = totalTests - passedTests;
    
    const allViolations = this.results.flatMap(r => r.violations);
    const violationsBySeverity = {
      critical: allViolations.filter(v => v.impact === 'critical').length,
      serious: allViolations.filter(v => v.impact === 'serious').length,
      moderate: allViolations.filter(v => v.impact === 'moderate').length,
      minor: allViolations.filter(v => v.impact === 'minor').length
    };
    
    const report = {
      summary: {
        total: totalTests,
        passed: passedTests,
        failed: failedTests,
        passRate: totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(2) + '%' : '0%',
        wcagLevel: this.config.wcagLevel
      },
      violations: {
        total: allViolations.length,
        bySeverity: violationsBySeverity
      },
      results: this.results,
      timestamp: new Date().toISOString(),
      config: this.config
    };
    
    return JSON.stringify(report, null, 2);
  }

  /**
   * Get accessibility test results
   */
  getResults(): AccessibilityTestResult[] {
    return [...this.results];
  }

  // Private helper methods
  
  private async injectAxeCore() {
    await this.page.addScriptTag({
      url: 'https://unpkg.com/axe-core@4.7.0/axe.min.js'
    });
  }

  private async validateHeadingStructure(violations: AccessibilityViolation[]) {
    const headingStructure = await this.page.evaluate(() => {
      const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
      return headings.map(h => ({
        level: parseInt(h.tagName.charAt(1)),
        text: h.textContent?.trim() || '',
        element: h
      }));
    });
    
    // Check for proper heading hierarchy
    for (let i = 1; i < headingStructure.length; i++) {
      const current = headingStructure[i];
      const previous = headingStructure[i - 1];
      
      if (current.level > previous.level + 1) {
        violations.push({
          id: 'heading-order',
          impact: 'moderate',
          description: 'Heading levels should increase by one',
          helpUrl: 'https://www.w3.org/WAI/WCAG21/Understanding/headings-and-labels.html',
          nodes: [{
            html: `<h${current.level}>${current.text}</h${current.level}>`,
            target: [`h${current.level}`],
            failureSummary: `Heading level jumps from h${previous.level} to h${current.level}`
          }]
        });
      }
    }
  }

  private async validateImageAltText(violations: AccessibilityViolation[]) {
    const imagesWithoutAlt = await this.page.locator('img:not([alt])').all();
    
    for (const img of imagesWithoutAlt) {
      const src = await img.getAttribute('src');
      violations.push({
        id: 'image-alt',
        impact: 'critical',
        description: 'Images must have alternate text',
        helpUrl: 'https://www.w3.org/WAI/WCAG21/Understanding/non-text-content.html',
        nodes: [{
          html: await img.innerHTML(),
          target: [`img[src="${src}"]`],
          failureSummary: 'Image does not have an alt attribute'
        }]
      });
    }
  }

  private async validateFormLabels(violations: AccessibilityViolation[]) {
    const unlabeledInputs = await this.page.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll('input, select, textarea'));
      return inputs.filter(input => {
        const hasLabel = document.querySelector(`label[for="${input.id}"]`);
        const hasAriaLabel = input.hasAttribute('aria-label');
        const hasAriaLabelledby = input.hasAttribute('aria-labelledby');
        
        return !hasLabel && !hasAriaLabel && !hasAriaLabelledby;
      }).map(input => ({
        tagName: input.tagName.toLowerCase(),
        type: (input as HTMLInputElement).type || '',
        id: input.id
      }));
    });
    
    unlabeledInputs.forEach(input => {
      violations.push({
        id: 'label',
        impact: 'critical',
        description: 'Form elements must have labels',
        helpUrl: 'https://www.w3.org/WAI/WCAG21/Understanding/labels-or-instructions.html',
        nodes: [{
          html: `<${input.tagName}${input.type ? ` type="${input.type}"` : ''}${input.id ? ` id="${input.id}"` : ''}/>`,
          target: [input.id ? `#${input.id}` : input.tagName],
          failureSummary: 'Form element does not have an associated label'
        }]
      });
    });
  }

  private async validateAriaLabels(violations: AccessibilityViolation[]) {
    // Implementation for ARIA label validation
    const elementsWithAriaLabelledby = await this.page.locator('[aria-labelledby]').all();
    
    for (const element of elementsWithAriaLabelledby) {
      const labelledbyId = await element.getAttribute('aria-labelledby');
      const referencedElement = await this.page.locator(`#${labelledbyId}`).count();
      
      if (referencedElement === 0) {
        violations.push({
          id: 'aria-labelledby',
          impact: 'serious',
          description: 'aria-labelledby attribute must reference an existing element',
          helpUrl: 'https://www.w3.org/WAI/WCAG21/Understanding/name-role-value.html',
          nodes: [{
            html: await element.innerHTML(),
            target: [await this.getElementSelector(element)],
            failureSummary: `aria-labelledby references non-existent element with id "${labelledbyId}"`
          }]
        });
      }
    }
  }

  private async validateLandmarks(violations: AccessibilityViolation[]) {
    const hasMain = await this.page.locator('main, [role="main"]').count() > 0;
    const hasNav = await this.page.locator('nav, [role="navigation"]').count() > 0;
    
    if (!hasMain) {
      violations.push({
        id: 'landmark-main',
        impact: 'moderate',
        description: 'Page should have a main landmark',
        helpUrl: 'https://www.w3.org/WAI/WCAG21/Understanding/bypass-blocks.html',
        nodes: [{
          html: '<body>',
          target: ['body'],
          failureSummary: 'Page does not contain a main landmark'
        }]
      });
    }
  }

  private async validateEscapeKeyFunctionality() {
    // Test modals and dropdowns respond to Escape key
    const modals = await this.page.locator('[role="dialog"], .modal, [data-modal]').all();
    
    for (const modal of modals) {
      const isVisible = await modal.isVisible();
      if (isVisible) {
        await this.page.keyboard.press('Escape');
        await this.page.waitForTimeout(500);
        
        const stillVisible = await modal.isVisible();
        if (stillVisible) {
          console.warn('Modal does not close with Escape key');
        }
      }
    }
  }

  private async validateKeyboardActivation() {
    // Test buttons respond to Enter and Space keys
    const buttons = await this.page.locator('button, [role="button"]').all();
    
    for (const button of buttons) {
      await button.focus();
      
      // Test Enter key
      let activated = false;
      button.click = () => { activated = true; };
      
      await this.page.keyboard.press('Enter');
      if (!activated) {
        console.warn('Button does not activate with Enter key');
      }
      
      // Test Space key
      activated = false;
      await this.page.keyboard.press('Space');
      if (!activated) {
        console.warn('Button does not activate with Space key');
      }
    }
  }

  private async getElementSelector(element: any): Promise<string> {
    return element.evaluate((el: Element) => {
      if (el.id) return `#${el.id}`;
      if (el.className) return `.${el.className.split(' ')[0]}`;
      return el.tagName.toLowerCase();
    });
  }

  /**
   * Reset accessibility validator state
   */
  reset() {
    this.results = [];
  }
}

export default AccessibilityValidator;
