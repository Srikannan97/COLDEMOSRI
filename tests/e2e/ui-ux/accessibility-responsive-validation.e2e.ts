/**
 * Accessibility and Responsive Design Validation Tests
 * Comprehensive WCAG 2.1 compliance and cross-device testing
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';

interface AccessibilityViolation {
  type: 'error' | 'warning' | 'info';
  element: string;
  issue: string;
  suggestion: string;
  wcagLevel: 'A' | 'AA' | 'AAA';
  impact: 'critical' | 'serious' | 'moderate' | 'minor';
}

interface ResponsiveBreakpoint {
  name: string;
  width: number;
  height: number;
  device: string;
  orientation?: 'portrait' | 'landscape';
}

interface AccessibilityReport {
  page: string;
  timestamp: number;
  violations: AccessibilityViolation[];
  passedTests: string[];
  warningsCount: number;
  errorsCount: number;
  wcagCompliance: {
    levelA: boolean;
    levelAA: boolean;
    levelAAA: boolean;
  };
}

const responsiveBreakpoints: ResponsiveBreakpoint[] = [
  { name: 'Mobile Portrait', width: 375, height: 667, device: 'iPhone SE' },
  { name: 'Mobile Landscape', width: 667, height: 375, device: 'iPhone SE', orientation: 'landscape' },
  { name: 'Large Mobile', width: 414, height: 896, device: 'iPhone 11 Pro' },
  { name: 'Tablet Portrait', width: 768, height: 1024, device: 'iPad' },
  { name: 'Tablet Landscape', width: 1024, height: 768, device: 'iPad', orientation: 'landscape' },
  { name: 'Small Desktop', width: 1280, height: 720, device: 'Small Desktop' },
  { name: 'Desktop', width: 1440, height: 900, device: 'Desktop' },
  { name: 'Large Desktop', width: 1920, height: 1080, device: 'Large Desktop' },
  { name: 'Ultrawide', width: 2560, height: 1440, device: 'Ultrawide Monitor' }
];

class AccessibilityTester {
  constructor(private page: Page) {}

  async checkImageAltText(): Promise<AccessibilityViolation[]> {
    const violations: AccessibilityViolation[] = [];
    
    console.log('🖼️ Checking image alt text compliance...');
    
    const images = await this.page.locator('img').all();
    
    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      const src = await img.getAttribute('src');
      const alt = await img.getAttribute('alt');
      const ariaLabel = await img.getAttribute('aria-label');
      const role = await img.getAttribute('role');
      
      // Skip decorative images
      if (role === 'presentation' || alt === '' || role === 'none') {
        console.log(`✅ Image ${i + 1} correctly marked as decorative`);
        continue;
      }
      
      if (!alt && !ariaLabel) {
        violations.push({
          type: 'error',
          element: `img[src="${src}"]`,
          issue: 'Missing alt attribute',
          suggestion: 'Add descriptive alt text or mark as decorative with alt=""',
          wcagLevel: 'A',
          impact: 'serious'
        });
        console.log(`❌ Image ${i + 1} missing alt text: ${src}`);
      } else if (alt && alt.length < 3) {
        violations.push({
          type: 'warning',
          element: `img[src="${src}"]`,
          issue: 'Alt text too short',
          suggestion: 'Provide more descriptive alt text (at least 3 characters)',
          wcagLevel: 'A',
          impact: 'moderate'
        });
        console.log(`⚠️ Image ${i + 1} alt text too short: "${alt}"`);
      } else {
        console.log(`✅ Image ${i + 1} has proper alt text: "${alt || ariaLabel}"`);
      }
    }
    
    return violations;
  }

  async checkHeadingStructure(): Promise<AccessibilityViolation[]> {
    const violations: AccessibilityViolation[] = [];
    
    console.log('📝 Checking heading structure...');
    
    const headings = await this.page.locator('h1, h2, h3, h4, h5, h6').all();
    let previousLevel = 0;
    let hasH1 = false;
    
    for (let i = 0; i < headings.length; i++) {
      const heading = headings[i];
      const tagName = await heading.evaluate(el => el.tagName.toLowerCase());
      const level = parseInt(tagName.charAt(1));
      const text = await heading.textContent();
      
      if (level === 1) {
        hasH1 = true;
        if (i > 0) {
          violations.push({
            type: 'warning',
            element: tagName,
            issue: 'Multiple H1 elements found',
            suggestion: 'Use only one H1 per page for better SEO and accessibility',
            wcagLevel: 'AA',
            impact: 'moderate'
          });
        }
      }
      
      if (previousLevel > 0 && level > previousLevel + 1) {
        violations.push({
          type: 'error',
          element: tagName,
          issue: `Heading level jumps from H${previousLevel} to H${level}`,
          suggestion: 'Heading levels should increase by only one level at a time',
          wcagLevel: 'AA',
          impact: 'serious'
        });
        console.log(`❌ Heading structure violation: H${previousLevel} to H${level}`);
      }
      
      if (!text || text.trim().length === 0) {
        violations.push({
          type: 'error',
          element: tagName,
          issue: 'Empty heading element',
          suggestion: 'Remove empty heading or add descriptive text',
          wcagLevel: 'A',
          impact: 'serious'
        });
      }
      
      previousLevel = level;
      console.log(`📋 ${tagName.toUpperCase()}: "${text?.substring(0, 50)}..."`);
    }
    
    if (!hasH1) {
      violations.push({
        type: 'error',
        element: 'page',
        issue: 'No H1 element found',
        suggestion: 'Add an H1 element to provide page structure',
        wcagLevel: 'AA',
        impact: 'serious'
      });
      console.log('❌ No H1 element found on page');
    }
    
    return violations;
  }

  async checkColorContrast(): Promise<AccessibilityViolation[]> {
    const violations: AccessibilityViolation[] = [];
    
    console.log('🎨 Checking color contrast...');
    
    // Check text elements for sufficient contrast
    const textElements = await this.page.locator('p, span, div, a, button, label, h1, h2, h3, h4, h5, h6').all();
    
    for (let i = 0; i < Math.min(textElements.length, 20); i++) { // Limit to prevent timeout
      const element = textElements[i];
      
      try {
        const styles = await element.evaluate((el) => {
          const computed = getComputedStyle(el);
          return {
            color: computed.color,
            backgroundColor: computed.backgroundColor,
            fontSize: computed.fontSize
          };
        });
        
        // Basic contrast check (simplified)
        if (styles.color && styles.backgroundColor) {
          const textIsLight = styles.color.includes('rgb(255') || styles.color.includes('#fff');
          const backgroundIsLight = styles.backgroundColor.includes('rgb(255') || styles.backgroundColor.includes('#fff');
          
          if (textIsLight === backgroundIsLight) {
            violations.push({
              type: 'warning',
              element: `Element ${i + 1}`,
              issue: 'Potential low color contrast',
              suggestion: 'Verify contrast ratio meets WCAG AA standards (4.5:1 for normal text)',
              wcagLevel: 'AA',
              impact: 'moderate'
            });
          }
        }
      } catch (error) {
        // Skip elements that can't be evaluated
        continue;
      }
    }
    
    return violations;
  }

  async checkKeyboardNavigation(): Promise<AccessibilityViolation[]> {
    const violations: AccessibilityViolation[] = [];
    
    console.log('⌨️ Checking keyboard navigation...');
    
    // Test tab navigation
    let focusableElements = 0;
    let tabIndex = 0;
    const maxTabs = 20; // Limit to prevent infinite loop
    
    try {
      // Start from beginning
      await this.page.keyboard.press('Tab');
      
      while (tabIndex < maxTabs) {
        const activeElement = await this.page.evaluate(() => {
          const el = document.activeElement;
          return el ? {
            tagName: el.tagName.toLowerCase(),
            type: (el as HTMLInputElement).type || null,
            hasTabIndex: el.hasAttribute('tabindex'),
            tabIndex: el.tabIndex,
            isVisible: el.offsetWidth > 0 && el.offsetHeight > 0
          } : null;
        });
        
        if (activeElement) {
          if (activeElement.isVisible) {
            focusableElements++;
            console.log(`📍 Tab ${tabIndex + 1}: ${activeElement.tagName}${activeElement.type ? `[type="${activeElement.type}"]` : ''}`);
            
            // Check if element has proper focus indicator
            const hasFocusOutline = await this.page.evaluate(() => {
              const el = document.activeElement;
              if (el) {
                const styles = getComputedStyle(el);
                return styles.outline !== 'none' && styles.outline !== '0px' && 
                       styles.outline !== 'initial' || 
                       styles.boxShadow !== 'none';
              }
              return false;
            });
            
            if (!hasFocusOutline) {
              violations.push({
                type: 'warning',
                element: activeElement.tagName,
                issue: 'No visible focus indicator',
                suggestion: 'Add CSS focus outline or box-shadow for keyboard users',
                wcagLevel: 'AA',
                impact: 'moderate'
              });
            }
          }
          
          await this.page.keyboard.press('Tab');
          tabIndex++;
        } else {
          break;
        }
      }
      
      console.log(`✅ Found ${focusableElements} keyboard-accessible elements`);
      
    } catch (error) {
      console.log(`⚠️ Keyboard navigation test error: ${error}`);
    }
    
    return violations;
  }

  async checkAriaLabels(): Promise<AccessibilityViolation[]> {
    const violations: AccessibilityViolation[] = [];
    
    console.log('🏷️ Checking ARIA labels and roles...');
    
    // Check buttons without text
    const buttons = await this.page.locator('button').all();
    for (let i = 0; i < buttons.length; i++) {
      const button = buttons[i];
      const text = await button.textContent();
      const ariaLabel = await button.getAttribute('aria-label');
      const ariaLabelledby = await button.getAttribute('aria-labelledby');
      const title = await button.getAttribute('title');
      
      if (!text?.trim() && !ariaLabel && !ariaLabelledby && !title) {
        violations.push({
          type: 'error',
          element: `button[${i}]`,
          issue: 'Button without accessible name',
          suggestion: 'Add aria-label, aria-labelledby, or visible text content',
          wcagLevel: 'A',
          impact: 'serious'
        });
        console.log(`❌ Button ${i + 1} has no accessible name`);
      } else {
        console.log(`✅ Button ${i + 1} has accessible name: "${text || ariaLabel || title}"`);
      }
    }
    
    // Check form inputs
    const inputs = await this.page.locator('input, textarea, select').all();
    for (let i = 0; i < inputs.length; i++) {
      const input = inputs[i];
      const id = await input.getAttribute('id');
      const ariaLabel = await input.getAttribute('aria-label');
      const ariaLabelledby = await input.getAttribute('aria-labelledby');
      const placeholder = await input.getAttribute('placeholder');
      
      let hasLabel = false;
      if (id) {
        const label = await this.page.locator(`label[for="${id}"]`).count();
        hasLabel = label > 0;
      }
      
      if (!hasLabel && !ariaLabel && !ariaLabelledby) {
        const inputType = await input.getAttribute('type');
        violations.push({
          type: 'error',
          element: `input[type="${inputType}"]`,
          issue: 'Form input without label',
          suggestion: 'Add a label element or aria-label attribute',
          wcagLevel: 'A',
          impact: 'serious'
        });
        console.log(`❌ Input ${i + 1} (${inputType}) has no accessible label`);
      } else {
        console.log(`✅ Input ${i + 1} has proper labeling`);
      }
    }
    
    return violations;
  }

  async generateReport(pageName: string): Promise<AccessibilityReport> {
    const violations: AccessibilityViolation[] = [];
    const passedTests: string[] = [];
    
    console.log(`\n🔍 Starting accessibility audit for: ${pageName}`);
    
    // Run all accessibility checks
    const imageViolations = await this.checkImageAltText();
    const headingViolations = await this.checkHeadingStructure();
    const contrastViolations = await this.checkColorContrast();
    const keyboardViolations = await this.checkKeyboardNavigation();
    const ariaViolations = await this.checkAriaLabels();
    
    violations.push(...imageViolations, ...headingViolations, ...contrastViolations, 
                    ...keyboardViolations, ...ariaViolations);
    
    // Determine passed tests
    if (imageViolations.length === 0) passedTests.push('Image Alt Text');
    if (headingViolations.length === 0) passedTests.push('Heading Structure');
    if (contrastViolations.length === 0) passedTests.push('Color Contrast');
    if (keyboardViolations.length === 0) passedTests.push('Keyboard Navigation');
    if (ariaViolations.length === 0) passedTests.push('ARIA Labels');
    
    // Count violations by type
    const errorsCount = violations.filter(v => v.type === 'error').length;
    const warningsCount = violations.filter(v => v.type === 'warning').length;
    
    // Determine WCAG compliance levels
    const levelA = violations.filter(v => v.wcagLevel === 'A' && v.type === 'error').length === 0;
    const levelAA = levelA && violations.filter(v => v.wcagLevel === 'AA' && v.type === 'error').length === 0;
    const levelAAA = levelAA && violations.filter(v => v.wcagLevel === 'AAA' && v.type === 'error').length === 0;
    
    return {
      page: pageName,
      timestamp: Date.now(),
      violations,
      passedTests,
      warningsCount,
      errorsCount,
      wcagCompliance: {
        levelA,
        levelAA,
        levelAAA
      }
    };
  }
}

class ResponsiveTester {
  constructor(private page: Page) {}

  async testBreakpoint(breakpoint: ResponsiveBreakpoint): Promise<{
    breakpoint: ResponsiveBreakpoint;
    hasHorizontalScroll: boolean;
    elementsOverflow: boolean;
    navigationAccessible: boolean;
    textReadable: boolean;
    buttonsAccessible: boolean;
  }> {
    console.log(`📱 Testing ${breakpoint.name} (${breakpoint.width}x${breakpoint.height})`);
    
    await this.page.setViewportSize({ 
      width: breakpoint.width, 
      height: breakpoint.height 
    });
    
    await this.page.waitForTimeout(1000); // Allow layout to adjust
    
    // Check for horizontal scroll
    const hasHorizontalScroll = await this.page.evaluate(() => {
      return document.body.scrollWidth > window.innerWidth;
    });
    
    // Check for elements overflowing viewport
    const elementsOverflow = await this.page.evaluate(() => {
      const elements = document.querySelectorAll('*');
      for (let el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.right > window.innerWidth && rect.width > 50) { // Ignore very small elements
          return true;
        }
      }
      return false;
    });
    
    // Check navigation accessibility
    const navigationAccessible = await this.checkNavigationAccessibility();
    
    // Check text readability
    const textReadable = await this.checkTextReadability();
    
    // Check button accessibility
    const buttonsAccessible = await this.checkButtonAccessibility();
    
    console.log(`  📊 Results for ${breakpoint.name}:`);
    console.log(`    Horizontal Scroll: ${hasHorizontalScroll ? '❌' : '✅'}`);
    console.log(`    Elements Overflow: ${elementsOverflow ? '❌' : '✅'}`);
    console.log(`    Navigation: ${navigationAccessible ? '✅' : '❌'}`);
    console.log(`    Text Readable: ${textReadable ? '✅' : '❌'}`);
    console.log(`    Buttons Accessible: ${buttonsAccessible ? '✅' : '❌'}`);
    
    return {
      breakpoint,
      hasHorizontalScroll,
      elementsOverflow,
      navigationAccessible,
      textReadable,
      buttonsAccessible
    };
  }

  private async checkNavigationAccessibility(): Promise<boolean> {
    try {
      // Look for navigation menu
      const navElements = await this.page.locator('nav, .navigation, .menu, .nav-menu').count();
      
      if (navElements === 0) {
        return true; // No navigation to test
      }
      
      // Check if navigation is accessible (not hidden or too small)
      const navAccessible = await this.page.evaluate(() => {
        const navs = document.querySelectorAll('nav, .navigation, .menu, .nav-menu');
        for (let nav of navs) {
          const rect = nav.getBoundingClientRect();
          const styles = getComputedStyle(nav);
          
          if (styles.display === 'none' || styles.visibility === 'hidden') {
            continue; // Hidden navigation might be intentional (hamburger menu)
          }
          
          if (rect.width > 0 && rect.height > 0) {
            return true; // Found accessible navigation
          }
        }
        return false;
      });
      
      return navAccessible;
    } catch (error) {
      return false;
    }
  }

  private async checkTextReadability(): Promise<boolean> {
    try {
      const textElements = await this.page.locator('p, span, div:has-text(), h1, h2, h3, h4, h5, h6').all();
      const sampleSize = Math.min(textElements.length, 10);
      
      let readableCount = 0;
      
      for (let i = 0; i < sampleSize; i++) {
        const element = textElements[i];
        
        const isReadable = await element.evaluate((el) => {
          const styles = getComputedStyle(el);
          const fontSize = parseFloat(styles.fontSize);
          const textContent = el.textContent?.trim();
          
          // Check minimum font size (12px for mobile, 14px for desktop)
          const minFontSize = window.innerWidth < 768 ? 12 : 14;
          
          return fontSize >= minFontSize && 
                 textContent && textContent.length > 0 &&
                 styles.display !== 'none' &&
                 styles.visibility !== 'hidden';
        });
        
        if (isReadable) {
          readableCount++;
        }
      }
      
      return sampleSize === 0 || (readableCount / sampleSize) >= 0.8; // 80% of text should be readable
    } catch (error) {
      return false;
    }
  }

  private async checkButtonAccessibility(): Promise<boolean> {
    try {
      const buttons = await this.page.locator('button, input[type="button"], input[type="submit"], .btn, [role="button"]').all();
      
      if (buttons.length === 0) {
        return true; // No buttons to test
      }
      
      let accessibleButtons = 0;
      
      for (const button of buttons) {
        const isAccessible = await button.evaluate((btn) => {
          const rect = btn.getBoundingClientRect();
          const styles = getComputedStyle(btn);
          
          // Check minimum touch target size (44px x 44px for mobile)
          const minSize = window.innerWidth < 768 ? 44 : 32;
          
          return rect.width >= minSize && 
                 rect.height >= minSize &&
                 styles.display !== 'none' &&
                 styles.visibility !== 'hidden';
        });
        
        if (isAccessible) {
          accessibleButtons++;
        }
      }
      
      return (accessibleButtons / buttons.length) >= 0.8; // 80% of buttons should be accessible
    } catch (error) {
      return false;
    }
  }

  async takeScreenshot(name: string): Promise<string> {
    const screenshotPath = `test-results/responsive-screenshots/${name}-${Date.now()}.png`;
    await this.page.screenshot({ 
      path: screenshotPath, 
      fullPage: true,
      animations: 'disabled' 
    });
    return screenshotPath;
  }
}

test.describe('Accessibility and Responsive Design Validation', () => {
  let context: BrowserContext;
  let page: Page;
  let accessibilityTester: AccessibilityTester;
  let responsiveTester: ResponsiveTester;
  let accessibilityReports: AccessibilityReport[] = [];

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext({
      viewport: { width: 1440, height: 900 }
    });
  });

  test.beforeEach(async () => {
    page = await context.newPage();
    accessibilityTester = new AccessibilityTester(page);
    responsiveTester = new ResponsiveTester(page);
    
    // Setup console monitoring for accessibility warnings
    page.on('console', (msg) => {
      if (msg.type() === 'error' && msg.text().toLowerCase().includes('accessibility')) {
        console.error('🔴 Accessibility Console Error:', msg.text());
      }
    });
  });

  test.afterEach(async () => {
    await page.close();
  });

  test.afterAll(async () => {
    await context.close();
    
    // Generate comprehensive accessibility report
    console.log('\n📊 COMPREHENSIVE ACCESSIBILITY REPORT');
    console.log('=====================================');
    
    let totalViolations = 0;
    let totalErrors = 0;
    let totalWarnings = 0;
    
    for (const report of accessibilityReports) {
      console.log(`\n📄 ${report.page}:`);
      console.log(`  ✅ Passed Tests: ${report.passedTests.join(', ')}`);
      console.log(`  ❌ Errors: ${report.errorsCount}`);
      console.log(`  ⚠️  Warnings: ${report.warningsCount}`);
      console.log(`  🏆 WCAG Level A: ${report.wcagCompliance.levelA ? '✅' : '❌'}`);
      console.log(`  🏆 WCAG Level AA: ${report.wcagCompliance.levelAA ? '✅' : '❌'}`);
      console.log(`  🏆 WCAG Level AAA: ${report.wcagCompliance.levelAAA ? '✅' : '❌'}`);
      
      totalViolations += report.violations.length;
      totalErrors += report.errorsCount;
      totalWarnings += report.warningsCount;
    }
    
    console.log(`\n📊 TOTAL SUMMARY:`);
    console.log(`  Pages Tested: ${accessibilityReports.length}`);
    console.log(`  Total Violations: ${totalViolations}`);
    console.log(`  Total Errors: ${totalErrors}`);
    console.log(`  Total Warnings: ${totalWarnings}`);
    
    // Save detailed report
    await require('fs').promises.writeFile(
      'test-results/accessibility-detailed-report.json',
      JSON.stringify(accessibilityReports, null, 2)
    );
  });

  test('Landing Page Accessibility Audit', async () => {
    await test.step('Navigate and audit landing page', async () => {
      console.log('🏠 Auditing landing page accessibility...');
      
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const report = await accessibilityTester.generateReport('Landing Page');
      accessibilityReports.push(report);
      
      console.log(`\n📊 Landing Page Accessibility Results:`);
      console.log(`Passed Tests: ${report.passedTests.length}`);
      console.log(`Errors: ${report.errorsCount}`);
      console.log(`Warnings: ${report.warningsCount}`);
      console.log(`WCAG AA Compliant: ${report.wcagCompliance.levelAA ? 'Yes' : 'No'}`);
      
      // Assert minimum accessibility standards
      expect(report.errorsCount).toBeLessThan(10); // Allow some errors but not too many
      expect(report.wcagCompliance.levelA).toBeTruthy(); // Must meet Level A
    });
  });

  test('Registration Form Accessibility', async () => {
    await test.step('Navigate and audit registration form', async () => {
      console.log('📝 Auditing registration form accessibility...');
      
      await page.goto('/register');
      await page.waitForLoadState('networkidle');
      
      const report = await accessibilityTester.generateReport('Registration Form');
      accessibilityReports.push(report);
      
      // Additional form-specific checks
      console.log('🔍 Performing additional form accessibility checks...');
      
      // Check for proper form structure
      const formElements = await page.locator('form').count();
      const labelElements = await page.locator('label').count();
      const inputElements = await page.locator('input, textarea, select').count();
      
      console.log(`📊 Form Structure Analysis:`);
      console.log(`  Forms: ${formElements}`);
      console.log(`  Labels: ${labelElements}`);
      console.log(`  Inputs: ${inputElements}`);
      
      // Check for fieldsets in complex forms
      const fieldsets = await page.locator('fieldset').count();
      if (inputElements > 5 && fieldsets === 0) {
        console.log('⚠️ Complex form without fieldsets - consider grouping related fields');
      }
      
      console.log(`\n📊 Registration Form Accessibility Results:`);
      console.log(`Passed Tests: ${report.passedTests.length}`);
      console.log(`Errors: ${report.errorsCount}`);
      console.log(`Warnings: ${report.warningsCount}`);
      
      expect(report.errorsCount).toBeLessThan(5); // Forms should have fewer errors
    });
  });

  test('Dashboard Accessibility Audit', async () => {
    await test.step('Navigate and audit dashboard', async () => {
      console.log('🎛️ Auditing dashboard accessibility...');
      
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      
      const report = await accessibilityTester.generateReport('Dashboard');
      accessibilityReports.push(report);
      
      // Dashboard-specific accessibility checks
      console.log('🔍 Checking dashboard-specific accessibility features...');
      
      // Check for skip navigation links
      const skipLinks = await page.locator('a[href*="#main"], a[href*="#content"], .skip-link').count();
      console.log(`🔗 Skip navigation links: ${skipLinks}`);
      
      // Check for landmark roles
      const landmarks = await page.evaluate(() => {
        const roles = ['main', 'navigation', 'banner', 'contentinfo', 'complementary'];
        const found: string[] = [];
        
        roles.forEach(role => {
          if (document.querySelector(`[role="${role}"], ${role}`)) {
            found.push(role);
          }
        });
        
        return found;
      });
      
      console.log(`🏛️ Page landmarks found: ${landmarks.join(', ')}`);
      
      console.log(`\n📊 Dashboard Accessibility Results:`);
      console.log(`Passed Tests: ${report.passedTests.length}`);
      console.log(`Errors: ${report.errorsCount}`);
      console.log(`Warnings: ${report.warningsCount}`);
    });
  });

  test('Assessment Module Accessibility', async () => {
    await test.step('Navigate and audit assessment module', async () => {
      console.log('📋 Auditing assessment module accessibility...');
      
      await page.goto('/assessment');
      await page.waitForLoadState('networkidle');
      
      const report = await accessibilityTester.generateReport('Assessment Module');
      accessibilityReports.push(report);
      
      // Assessment-specific checks
      console.log('🔍 Checking assessment-specific accessibility features...');
      
      // Check for progress indicators with ARIA labels
      const progressIndicators = await page.locator('[role="progressbar"], .progress, .step-indicator').count();
      console.log(`📊 Progress indicators: ${progressIndicators}`);
      
      // Check radio button groups have proper fieldset/legend
      const radioGroups = await page.evaluate(() => {
        const radioButtons = document.querySelectorAll('input[type="radio"]');
        const radioNames = new Set();
        radioButtons.forEach(radio => {
          if (radio.getAttribute('name')) {
            radioNames.add(radio.getAttribute('name'));
          }
        });
        return radioNames.size;
      });
      
      const fieldsets = await page.locator('fieldset').count();
      console.log(`🔘 Radio button groups: ${radioGroups}`);
      console.log(`📦 Fieldsets for grouping: ${fieldsets}`);
      
      if (radioGroups > 0 && fieldsets === 0) {
        console.log('⚠️ Radio button groups without fieldset grouping');
      }
      
      console.log(`\n📊 Assessment Module Accessibility Results:`);
      console.log(`Passed Tests: ${report.passedTests.length}`);
      console.log(`Errors: ${report.errorsCount}`);
      console.log(`Warnings: ${report.warningsCount}`);
    });
  });

  test('Comprehensive Responsive Design Testing', async () => {
    const testPages = [
      { url: '/', name: 'Landing Page' },
      { url: '/register', name: 'Registration' },
      { url: '/dashboard', name: 'Dashboard' },
      { url: '/assessment', name: 'Assessment' }
    ];

    for (const testPage of testPages) {
      await test.step(`Test ${testPage.name} responsiveness`, async () => {
        console.log(`📱 Testing ${testPage.name} across all breakpoints...`);
        
        await page.goto(testPage.url);
        await page.waitForLoadState('networkidle');
        
        const results = [];
        
        for (const breakpoint of responsiveBreakpoints) {
          const result = await responsiveTester.testBreakpoint(breakpoint);
          results.push(result);
          
          // Take screenshot for visual verification
          await responsiveTester.takeScreenshot(`${testPage.name.toLowerCase()}-${breakpoint.name.toLowerCase().replace(/\s+/g, '-')}`);
          
          // Wait a moment before next test
          await page.waitForTimeout(500);
        }
        
        // Analyze results
        const problemBreakpoints = results.filter(r => 
          r.hasHorizontalScroll || r.elementsOverflow || 
          !r.navigationAccessible || !r.textReadable || !r.buttonsAccessible
        );
        
        console.log(`\n📊 ${testPage.name} Responsive Results:`);
        console.log(`  Total Breakpoints Tested: ${results.length}`);
        console.log(`  Breakpoints with Issues: ${problemBreakpoints.length}`);
        
        if (problemBreakpoints.length > 0) {
          console.log(`  Problematic Breakpoints:`);
          problemBreakpoints.forEach(bp => {
            console.log(`    - ${bp.breakpoint.name}: Issues detected`);
          });
        } else {
          console.log(`  ✅ All breakpoints passed responsive tests`);
        }
        
        // Assert acceptable responsive performance
        expect(problemBreakpoints.length).toBeLessThan(results.length / 2); // Less than 50% should have issues
      });
    }
  });

  test('Touch Target Size Validation', async () => {
    await test.step('Test touch target sizes on mobile devices', async () => {
      console.log('👆 Testing touch target sizes...');
      
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      
      // Check all interactive elements
      const interactiveElements = await page.locator('button, a, input[type="button"], input[type="submit"], [role="button"], .btn').all();
      
      let conformingElements = 0;
      let nonConformingElements = 0;
      
      for (let i = 0; i < interactiveElements.length; i++) {
        const element = interactiveElements[i];
        
        const size = await element.evaluate((el) => {
          const rect = el.getBoundingClientRect();
          return { width: rect.width, height: rect.height };
        });
        
        // WCAG AA standard: 44x44px minimum for touch targets
        const meetsStandard = size.width >= 44 && size.height >= 44;
        
        if (meetsStandard) {
          conformingElements++;
          console.log(`✅ Element ${i + 1}: ${size.width}x${size.height}px`);
        } else {
          nonConformingElements++;
          console.log(`❌ Element ${i + 1}: ${size.width}x${size.height}px (too small)`);
        }
      }
      
      const totalElements = interactiveElements.length;
      const conformanceRate = totalElements > 0 ? (conformingElements / totalElements) * 100 : 100;
      
      console.log(`\n📊 Touch Target Size Results:`);
      console.log(`  Total Interactive Elements: ${totalElements}`);
      console.log(`  Conforming Elements: ${conformingElements}`);
      console.log(`  Non-conforming Elements: ${nonConformingElements}`);
      console.log(`  Conformance Rate: ${conformanceRate.toFixed(1)}%`);
      
      expect(conformanceRate).toBeGreaterThan(75); // At least 75% should meet standards
    });
  });

  test('Screen Reader Compatibility Test', async () => {
    await test.step('Test screen reader compatibility features', async () => {
      console.log('👁️ Testing screen reader compatibility...');
      
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Check for ARIA live regions
      const liveRegions = await page.locator('[aria-live], [aria-atomic], [aria-relevant]').count();
      console.log(`📢 ARIA live regions: ${liveRegions}`);
      
      // Check for proper page title
      const pageTitle = await page.title();
      console.log(`📄 Page title: "${pageTitle}"`);
      expect(pageTitle).toBeTruthy();
      expect(pageTitle.length).toBeGreaterThan(10);
      
      // Check for language declaration
      const langAttribute = await page.locator('html[lang]').count();
      console.log(`🌐 Language declaration: ${langAttribute > 0 ? 'Present' : 'Missing'}`);
      
      // Check for descriptive link text
      const links = await page.locator('a').all();
      let descriptiveLinks = 0;
      let genericLinks = 0;
      
      for (const link of links) {
        const linkText = await link.textContent();
        const ariaLabel = await link.getAttribute('aria-label');
        const title = await link.getAttribute('title');
        
        const text = linkText || ariaLabel || title || '';
        const genericTerms = ['click here', 'read more', 'more', 'here', 'link'];
        
        if (genericTerms.some(term => text.toLowerCase().includes(term))) {
          genericLinks++;
        } else if (text.length > 3) {
          descriptiveLinks++;
        }
      }
      
      console.log(`🔗 Link analysis:`);
      console.log(`  Descriptive links: ${descriptiveLinks}`);
      console.log(`  Generic links: ${genericLinks}`);
      
      // Check for table headers (if tables exist)
      const tables = await page.locator('table').count();
      const tableHeaders = await page.locator('th, table [role="columnheader"]').count();
      
      if (tables > 0) {
        console.log(`📊 Tables: ${tables}, Headers: ${tableHeaders}`);
        if (tableHeaders === 0) {
          console.log('⚠️ Tables without proper headers detected');
        }
      }
      
      console.log(`\n📊 Screen Reader Compatibility Summary:`);
      console.log(`  Page Title: ${pageTitle ? '✅' : '❌'}`);
      console.log(`  Language Declaration: ${langAttribute > 0 ? '✅' : '❌'}`);
      console.log(`  Live Regions: ${liveRegions > 0 ? '✅' : '⚠️'}`);
      console.log(`  Descriptive Links: ${descriptiveLinks > genericLinks ? '✅' : '⚠️'}`);
    });
  });
});