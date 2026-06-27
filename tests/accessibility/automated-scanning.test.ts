/**
 * Automated Accessibility Scanning
 * Comprehensive automated scanning using axe-core, Pa11y, and Playwright accessibility testing
 */

import { test, expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { Pa11yTester } from '../utils/pa11y-tester';
import { AccessibilityReporter } from '../utils/accessibility-reporter';
import { AutomatedScanAggregator } from '../utils/automated-scan-aggregator';

const pa11yTester = new Pa11yTester();
const accessibilityReporter = new AccessibilityReporter();
const scanAggregator = new AutomatedScanAggregator();

test.describe('Automated Accessibility Scanning', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    await pa11yTester.initialize();
    await scanAggregator.initialize();
  });

  test.describe('axe-core Integration', () => {
    test('Full axe-core scan of all main pages', async () => {
      const pages = [
        { path: '/', name: 'Home' },
        { path: '/dashboard', name: 'Dashboard' },
        { path: '/profile', name: 'Profile' },
        { path: '/compatibility', name: 'Compatibility' },
        { path: '/spiritual-analysis', name: 'Spiritual Analysis' },
        { path: '/coaching', name: 'Coaching' },
        { path: '/community', name: 'Community' },
        { path: '/messaging', name: 'Messaging' },
        { path: '/privacy-settings', name: 'Privacy Settings' }
      ];

      const allResults: Array<{path: string, name: string, violations: any[]}> = [];

      for (const pageInfo of pages) {
        await page.goto(pageInfo.path);
        await page.waitForLoadState('networkidle');

        const accessibilityScanResults = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'])
          .analyze();

        allResults.push({
          path: pageInfo.path,
          name: pageInfo.name,
          violations: accessibilityScanResults.violations
        });

        // Log individual page results
        await accessibilityReporter.logAxeResults(pageInfo.path, accessibilityScanResults);

        // Fail test if there are violations
        expect(accessibilityScanResults.violations, 
          `Accessibility violations found on ${pageInfo.name} (${pageInfo.path})`
        ).toHaveLength(0);
      }

      // Generate summary report
      const totalViolations = allResults.reduce((sum, result) => sum + result.violations.length, 0);
      await accessibilityReporter.logResult('Full Site Scan', 
        totalViolations === 0 ? 'PASS' : 'FAIL',
        `Scanned ${pages.length} pages, found ${totalViolations} total violations`
      );
    });

    test('Component-level axe-core scanning', async () => {
      await page.goto('/dashboard');
      
      const components = [
        { selector: '[data-testid="compatibility-results"]', name: 'Compatibility Results' },
        { selector: '[data-testid="spiritual-analysis"]', name: 'Spiritual Analysis' },
        { selector: '[data-testid="messaging-interface"]', name: 'Messaging Interface' },
        { selector: '[data-testid="navigation"]', name: 'Navigation' },
        { selector: '[data-testid="user-profile"]', name: 'User Profile' },
        { selector: 'form', name: 'Forms' },
        { selector: '[role="dialog"]', name: 'Dialogs' },
        { selector: '[role="tablist"]', name: 'Tab Lists' }
      ];

      for (const component of components) {
        const componentExists = await page.locator(component.selector).count() > 0;
        
        if (componentExists) {
          const scanResults = await new AxeBuilder({ page })
            .include(component.selector)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
            .analyze();

          await accessibilityReporter.logComponentResults(component.name, scanResults);

          expect(scanResults.violations, 
            `Component ${component.name} has accessibility violations`
          ).toHaveLength(0);
        }
      }
    });

    test('axe-core with custom rules and configuration', async () => {
      await page.goto('/dashboard');

      // Custom axe configuration for HeartConnect-specific needs
      const customAxeResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .configure({
          rules: {
            // Disable color-contrast temporarily for custom themes
            'color-contrast': { enabled: false },
            // Enable specific rules we want to emphasize
            'landmark-one-main': { enabled: true },
            'page-has-heading-one': { enabled: true },
            'region': { enabled: true }
          }
        })
        .analyze();

      // Log custom scan results
      await accessibilityReporter.logResult('Custom axe Scan', 
        customAxeResults.violations.length === 0 ? 'PASS' : 'FAIL',
        `Custom configuration found ${customAxeResults.violations.length} violations`
      );

      expect(customAxeResults.violations).toHaveLength(0);
    });

    test('axe-core mobile accessibility scanning', async () => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/dashboard');

      const mobileAxeResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'])
        .configure({
          rules: {
            // Add mobile-specific rules
            'target-size': { enabled: true },
            'meta-viewport': { enabled: true }
          }
        })
        .analyze();

      await accessibilityReporter.logResult('Mobile axe Scan', 
        mobileAxeResults.violations.length === 0 ? 'PASS' : 'FAIL',
        `Mobile scan found ${mobileAxeResults.violations.length} violations`
      );

      expect(mobileAxeResults.violations).toHaveLength(0);
    });
  });

  test.describe('Pa11y Integration', () => {
    test('Pa11y scanning with multiple standards', async () => {
      const pages = [
        '/dashboard',
        '/profile',
        '/compatibility'
      ];

      const standards = ['WCAG2A', 'WCAG2AA', 'WCAG21AA'];

      for (const pagePath of pages) {
        await page.goto(pagePath);
        
        for (const standard of standards) {
          const pa11yResults = await pa11yTester.scan(page.url(), {
            standard,
            timeout: 30000,
            chromeLaunchConfig: {
              ignoreHTTPSErrors: true
            }
          });

          const violations = pa11yResults.filter(issue => issue.type === 'error');
          
          await accessibilityReporter.logResult(`Pa11y ${standard}`, 
            violations.length === 0 ? 'PASS' : 'FAIL',
            `${pagePath} with ${standard}: ${violations.length} violations, ${pa11yResults.length - violations.length} warnings`
          );

          // Don't fail on warnings, only on errors
          expect(violations, 
            `Pa11y ${standard} violations on ${pagePath}: ${violations.map(v => v.message).join(', ')}`
          ).toHaveLength(0);
        }
      }
    });

    test('Pa11y with custom actions and wait conditions', async () => {
      await page.goto('/spiritual-analysis');

      // Pa11y with custom actions to interact with dynamic content
      const customActionResults = await pa11yTester.scanWithActions(page.url(), [
        'click element .tab:nth-child(2)', // Click second tab
        'wait for element .tab-content to be visible',
        'set field #birth-date to 1990-01-01',
        'wait for element .analysis-results to be visible'
      ]);

      const errors = customActionResults.filter(issue => issue.type === 'error');

      await accessibilityReporter.logResult('Pa11y Custom Actions', 
        errors.length === 0 ? 'PASS' : 'FAIL',
        `Dynamic content scan: ${errors.length} violations`
      );

      expect(errors).toHaveLength(0);
    });

    test('Pa11y accessibility monitoring over time', async () => {
      const monitoringPages = ['/dashboard', '/profile'];
      const baselineResults = await pa11yTester.getBaselineResults();

      for (const pagePath of monitoringPages) {
        await page.goto(pagePath);
        
        const currentResults = await pa11yTester.scan(page.url());
        const comparison = await pa11yTester.compareWithBaseline(pagePath, currentResults, baselineResults);

        await accessibilityReporter.logResult(`Pa11y Monitoring`, 'INFO',
          `${pagePath}: ${comparison.newIssues} new issues, ${comparison.fixedIssues} fixed issues`
        );

        // Save current results as new baseline
        await pa11yTester.updateBaseline(pagePath, currentResults);
      }
    });
  });

  test.describe('Playwright Native Accessibility', () => {
    test('Playwright accessibility tree validation', async () => {
      await page.goto('/dashboard');

      // Get accessibility tree
      const accessibilitySnapshot = await page.accessibility.snapshot();
      
      if (accessibilitySnapshot) {
        const flattenedTree = this.flattenAccessibilityTree(accessibilitySnapshot);
        
        // Validate accessibility tree structure
        const hasMain = flattenedTree.some(node => node.role === 'main');
        const hasNavigation = flattenedTree.some(node => node.role === 'navigation');
        const hasHeadings = flattenedTree.some(node => node.role?.startsWith('heading'));

        expect(hasMain, 'Page should have main landmark').toBeTruthy();
        expect(hasNavigation, 'Page should have navigation landmark').toBeTruthy();
        expect(hasHeadings, 'Page should have headings').toBeTruthy();
      }

      await accessibilityReporter.logResult('Accessibility Tree', 'PASS', 'Accessibility tree structure validated');
    });

    test('Playwright role and name validation', async () => {
      await page.goto('/dashboard');

      // Test all buttons have accessible names
      const buttons = await page.locator('button, [role="button"]').all();
      
      for (const button of buttons) {
        const accessibleName = await button.getAttribute('aria-label') ||
                              await button.textContent() ||
                              await button.getAttribute('title');
        
        expect(accessibleName?.trim(), 'All buttons must have accessible names').toBeTruthy();
      }

      // Test all form controls have labels
      const formControls = await page.locator('input, textarea, select').all();
      
      for (const control of formControls) {
        const id = await control.getAttribute('id');
        const ariaLabel = await control.getAttribute('aria-label');
        const ariaLabelledBy = await control.getAttribute('aria-labelledby');
        
        let hasLabel = !!ariaLabel || !!ariaLabelledBy;
        
        if (id && !hasLabel) {
          const explicitLabel = await page.locator(`label[for="${id}"]`).count();
          hasLabel = explicitLabel > 0;
        }
        
        if (!hasLabel) {
          const implicitLabel = await control.evaluate(el => !!el.closest('label'));
          hasLabel = implicitLabel;
        }
        
        expect(hasLabel, 'All form controls must have labels').toBeTruthy();
      }

      await accessibilityReporter.logResult('Role and Name Validation', 'PASS', 'All interactive elements have appropriate roles and names');
    });

    test('Playwright focus management validation', async () => {
      await page.goto('/dashboard');

      // Test focus is properly managed
      const focusableElements = await page.locator('button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])').all();
      
      for (const element of focusableElements.slice(0, 10)) { // Test first 10
        await element.focus();
        
        const isFocused = await element.evaluate(el => document.activeElement === el);
        expect(isFocused, 'Element should be focusable').toBeTruthy();
        
        // Check for visible focus indicator
        const focusStyles = await element.evaluate(el => {
          const computed = window.getComputedStyle(el);
          return {
            outline: computed.outline,
            outlineWidth: computed.outlineWidth,
            boxShadow: computed.boxShadow
          };
        });
        
        const hasVisibleFocus = focusStyles.outline !== 'none' || 
                               parseFloat(focusStyles.outlineWidth) > 0 ||
                               focusStyles.boxShadow !== 'none';
        
        expect(hasVisibleFocus, 'Focused elements should have visible focus indicators').toBeTruthy();
      }

      await accessibilityReporter.logResult('Focus Management', 'PASS', 'Focus management working correctly');
    });
  });

  test.describe('Cross-Tool Validation', () => {
    test('Compare results across all automated tools', async () => {
      await page.goto('/dashboard');

      // Run all tools on the same page
      const axeResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();

      const pa11yResults = await pa11yTester.scan(page.url());
      
      const playwrightResults = {
        hasAccessibilityTree: !!(await page.accessibility.snapshot()),
        focusableElementCount: await page.locator('button, a, input, select, textarea').count()
      };

      // Aggregate results
      const aggregatedResults = await scanAggregator.aggregateResults({
        axe: axeResults,
        pa11y: pa11yResults,
        playwright: playwrightResults
      });

      await accessibilityReporter.logResult('Cross-Tool Comparison', 'INFO',
        `Axe: ${axeResults.violations.length} violations, Pa11y: ${pa11yResults.filter(r => r.type === 'error').length} errors`
      );

      // Generate comprehensive report
      const reportData = await scanAggregator.generateComprehensiveReport();
      
      expect(aggregatedResults.criticalIssues, 'Critical accessibility issues found across tools').toBe(0);
    });

    test('Regression testing with historical data', async () => {
      const pages = ['/dashboard', '/profile'];
      
      for (const pagePath of pages) {
        await page.goto(pagePath);
        
        // Get current scan results
        const currentAxeResults = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa'])
          .analyze();

        // Compare with historical baseline
        const regressionResults = await scanAggregator.compareWithBaseline(
          pagePath, 
          currentAxeResults
        );

        await accessibilityReporter.logResult('Regression Testing', 
          regressionResults.hasRegressions ? 'FAIL' : 'PASS',
          `${pagePath}: ${regressionResults.newViolations} new violations, ${regressionResults.fixedViolations} fixed`
        );

        expect(regressionResults.hasRegressions, 
          `Accessibility regression detected on ${pagePath}`
        ).toBeFalsy();

        // Update baseline if no regressions
        if (!regressionResults.hasRegressions) {
          await scanAggregator.updateBaseline(pagePath, currentAxeResults);
        }
      }
    });
  });

  test.describe('Continuous Integration Integration', () => {
    test('CI/CD accessibility gate', async () => {
      const criticalPages = ['/dashboard', '/profile', '/register', '/login'];
      let totalCriticalViolations = 0;
      let totalWarnings = 0;

      const results: Array<{page: string, violations: number, warnings: number}> = [];

      for (const pagePath of criticalPages) {
        await page.goto(pagePath);

        const axeResults = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa'])
          .analyze();

        const criticalViolations = axeResults.violations.filter(
          v => v.impact === 'critical' || v.impact === 'serious'
        ).length;

        const warnings = axeResults.violations.filter(
          v => v.impact === 'moderate' || v.impact === 'minor'
        ).length;

        totalCriticalViolations += criticalViolations;
        totalWarnings += warnings;

        results.push({
          page: pagePath,
          violations: criticalViolations,
          warnings: warnings
        });
      }

      // Generate CI report
      const ciReport = {
        timestamp: new Date().toISOString(),
        totalPages: criticalPages.length,
        totalCriticalViolations,
        totalWarnings,
        passed: totalCriticalViolations === 0,
        results
      };

      await accessibilityReporter.logResult('CI/CD Gate', 
        totalCriticalViolations === 0 ? 'PASS' : 'FAIL',
        `${totalCriticalViolations} critical violations, ${totalWarnings} warnings across ${criticalPages.length} pages`
      );

      // Fail CI if critical violations found
      expect(totalCriticalViolations, 
        `CI/CD accessibility gate failed: ${totalCriticalViolations} critical violations found`
      ).toBe(0);

      // Log warning threshold
      if (totalWarnings > 10) {
        console.warn(`Warning: ${totalWarnings} accessibility warnings found. Consider addressing these.`);
      }
    });
  });

  /**
   * Helper method to flatten accessibility tree
   */
  private flattenAccessibilityTree(node: any): any[] {
    const result = [node];
    
    if (node.children) {
      for (const child of node.children) {
        result.push(...this.flattenAccessibilityTree(child));
      }
    }
    
    return result;
  }
});