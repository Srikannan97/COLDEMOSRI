/**
 * Visual Regression Testing Framework
 * Advanced screenshot comparison and visual validation
 */

import { Page, expect } from '@playwright/test';
import { createHash } from 'crypto';

export interface VisualTestConfig {
  threshold: number;
  mode: 'css' | 'viewport';
  animations: 'disabled' | 'allow';
  clip?: { x: number; y: number; width: number; height: number };
  mask?: string[];
  fullPage: boolean;
}

export interface VisualTestResult {
  testName: string;
  passed: boolean;
  diffPixels?: number;
  diffPercentage?: number;
  screenshotPath?: string;
  baselinePath?: string;
  diffPath?: string;
  timestamp: number;
}

export class VisualRegressionTester {
  private page: Page;
  private results: VisualTestResult[] = [];
  private config: VisualTestConfig;
  private baselineDir: string;
  private actualDir: string;
  private diffDir: string;

  constructor(page: Page, config: Partial<VisualTestConfig> = {}) {
    this.page = page;
    this.config = {
      threshold: 0.2,
      mode: 'css',
      animations: 'disabled',
      fullPage: true,
      ...config
    };
    
    this.baselineDir = 'test-results/visual-baselines';
    this.actualDir = 'test-results/visual-actual';
    this.diffDir = 'test-results/visual-diffs';
  }

  /**
   * Compare current page state with baseline screenshot
   */
  async compareScreen(testName: string, options: Partial<VisualTestConfig> = {}): Promise<VisualTestResult> {
    const testConfig = { ...this.config, ...options };
    const timestamp = Date.now();
    
    try {
      // Wait for page to stabilize
      await this.waitForPageStability();
      
      // Disable animations if configured
      if (testConfig.animations === 'disabled') {
        await this.disableAnimations();
      }
      
      // Apply masks to dynamic content
      if (testConfig.mask) {
        await this.applyMasks(testConfig.mask);
      }
      
      // Take screenshot and compare
      const screenshotOptions = {
        threshold: testConfig.threshold,
        mode: testConfig.mode,
        fullPage: testConfig.fullPage,
        clip: testConfig.clip,
        animations: testConfig.animations
      };
      
      await expect(this.page).toHaveScreenshot(`${testName}.png`, screenshotOptions);
      
      const result: VisualTestResult = {
        testName,
        passed: true,
        timestamp,
        screenshotPath: `${this.actualDir}/${testName}.png`,
        baselinePath: `${this.baselineDir}/${testName}.png`
      };
      
      this.results.push(result);
      return result;
      
    } catch (error) {
      // Handle visual regression failure
      const result: VisualTestResult = {
        testName,
        passed: false,
        timestamp,
        screenshotPath: `${this.actualDir}/${testName}.png`,
        baselinePath: `${this.baselineDir}/${testName}.png`,
        diffPath: `${this.diffDir}/${testName}.png`
      };
      
      // Extract diff information from error
      if (error.message.includes('pixels')) {
        const match = error.message.match(/(\d+) pixels? \((\d+\.\d+)%\)/);
        if (match) {
          result.diffPixels = parseInt(match[1]);
          result.diffPercentage = parseFloat(match[2]);
        }
      }
      
      this.results.push(result);
      throw error;
    }
  }

  /**
   * Compare specific element with baseline
   */
  async compareElement(selector: string, testName: string, options: Partial<VisualTestConfig> = {}): Promise<VisualTestResult> {
    const element = this.page.locator(selector);
    await expect(element).toBeVisible();
    
    const testConfig = { ...this.config, ...options };
    const timestamp = Date.now();
    
    try {
      await expect(element).toHaveScreenshot(`${testName}-element.png`, {
        threshold: testConfig.threshold,
        mode: testConfig.mode,
        animations: testConfig.animations
      });
      
      const result: VisualTestResult = {
        testName: `${testName}-element`,
        passed: true,
        timestamp
      };
      
      this.results.push(result);
      return result;
      
    } catch (error) {
      const result: VisualTestResult = {
        testName: `${testName}-element`,
        passed: false,
        timestamp
      };
      
      this.results.push(result);
      throw error;
    }
  }

  /**
   * Perform multi-viewport visual regression testing
   */
  async compareAcrossViewports(testName: string, viewports: Array<{width: number, height: number, name: string}>): Promise<VisualTestResult[]> {
    const results: VisualTestResult[] = [];
    
    for (const viewport of viewports) {
      await this.page.setViewportSize({ width: viewport.width, height: viewport.height });
      await this.waitForPageStability();
      
      try {
        const result = await this.compareScreen(`${testName}-${viewport.name}`);
        results.push(result);
      } catch (error) {
        console.warn(`Visual regression failed for ${testName} at ${viewport.name}:`, error.message);
        results.push({
          testName: `${testName}-${viewport.name}`,
          passed: false,
          timestamp: Date.now()
        });
      }
    }
    
    return results;
  }

  /**
   * Compare with hover states and interactions
   */
  async compareInteractionStates(selector: string, testName: string, interactions: string[]): Promise<VisualTestResult[]> {
    const results: VisualTestResult[] = [];
    const element = this.page.locator(selector);
    
    // Baseline state
    results.push(await this.compareElement(selector, `${testName}-baseline`));
    
    for (const interaction of interactions) {
      try {
        switch (interaction) {
          case 'hover':
            await element.hover();
            break;
          case 'focus':
            await element.focus();
            break;
          case 'active':
            await element.dispatchEvent('mousedown');
            break;
          case 'disabled':
            await this.page.evaluate((sel) => {
              document.querySelector(sel)?.setAttribute('disabled', 'true');
            }, selector);
            break;
        }
        
        await this.page.waitForTimeout(500); // Allow state change to render
        results.push(await this.compareElement(selector, `${testName}-${interaction}`));
        
      } catch (error) {
        console.warn(`Failed to test ${interaction} state for ${testName}:`, error.message);
        results.push({
          testName: `${testName}-${interaction}`,
          passed: false,
          timestamp: Date.now()
        });
      }
    }
    
    return results;
  }

  /**
   * Generate visual regression test report
   */
  async generateVisualReport(): Promise<string> {
    const totalTests = this.results.length;
    const passedTests = this.results.filter(r => r.passed).length;
    const failedTests = totalTests - passedTests;
    
    const report = {
      summary: {
        total: totalTests,
        passed: passedTests,
        failed: failedTests,
        passRate: totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(2) + '%' : '0%'
      },
      results: this.results,
      timestamp: new Date().toISOString(),
      config: this.config
    };
    
    const reportPath = `test-results/visual-regression-report-${Date.now()}.json`;
    // In a real implementation, this would write to file system
    console.log(`Visual regression report would be saved to: ${reportPath}`);
    
    return JSON.stringify(report, null, 2);
  }

  /**
   * Get all visual test results
   */
  getResults(): VisualTestResult[] {
    return [...this.results];
  }

  /**
   * Wait for page to be stable (no animations, network requests)
   */
  private async waitForPageStability() {
    // Wait for network idle
    await this.page.waitForLoadState('networkidle');
    
    // Wait for fonts to load
    await this.page.evaluate(() => document.fonts.ready);
    
    // Wait for any remaining animations to complete
    await this.page.waitForTimeout(500);
  }

  /**
   * Disable CSS animations and transitions
   */
  private async disableAnimations() {
    await this.page.addStyleTag({
      content: `
        *, *::before, *::after {
          animation-duration: 0s !important;
          animation-delay: 0s !important;
          transition-duration: 0s !important;
          transition-delay: 0s !important;
        }
      `
    });
  }

  /**
   * Apply masks to dynamic content areas
   */
  private async applyMasks(selectors: string[]) {
    for (const selector of selectors) {
      await this.page.evaluate((sel) => {
        const elements = document.querySelectorAll(sel);
        elements.forEach(el => {
          (el as HTMLElement).style.backgroundColor = '#000000';
          (el as HTMLElement).style.color = 'transparent';
        });
      }, selector);
    }
  }

  /**
   * Reset visual regression testing state
   */
  reset() {
    this.results = [];
  }
}

export default VisualRegressionTester;
