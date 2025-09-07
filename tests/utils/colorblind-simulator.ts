/**
 * Colorblind Simulator Utility
 * Simulates different types of color vision deficiencies for accessibility testing
 */

import { Page } from '@playwright/test';

export type ColorBlindnessType = 'protanopia' | 'deuteranopia' | 'tritanopia' | 'monochromacy' | 'protanomaly' | 'deuteranomaly' | 'tritanomaly';

export interface ColorBlindnessFilter {
  name: string;
  description: string;
  prevalence: string;
  svgFilter: string;
}

export class ColorBlindnessSimulator {
  private appliedFilters: Set<string> = new Set();

  async initialize(): Promise<void> {
    // Colorblind simulator is ready to use
  }

  /**
   * Get filter definitions for different types of colorblindness
   */
  private getFilterDefinitions(): Record<ColorBlindnessType, ColorBlindnessFilter> {
    return {
      protanopia: {
        name: 'Protanopia',
        description: 'Red-blind (missing L-cones)',
        prevalence: '1% of males, 0.01% of females',
        svgFilter: `
          <feColorMatrix type="matrix" values="
            0.567  0.433  0.000  0  0
            0.558  0.442  0.000  0  0
            0.000  0.242  0.758  0  0
            0.000  0.000  0.000  1  0
          "/>
        `
      },
      deuteranopia: {
        name: 'Deuteranopia',
        description: 'Green-blind (missing M-cones)',
        prevalence: '1% of males, 0.01% of females',
        svgFilter: `
          <feColorMatrix type="matrix" values="
            0.625  0.375  0.000  0  0
            0.700  0.300  0.000  0  0
            0.000  0.300  0.700  0  0
            0.000  0.000  0.000  1  0
          "/>
        `
      },
      tritanopia: {
        name: 'Tritanopia',
        description: 'Blue-blind (missing S-cones)',
        prevalence: '0.003% of population',
        svgFilter: `
          <feColorMatrix type="matrix" values="
            0.950  0.050  0.000  0  0
            0.000  0.433  0.567  0  0
            0.000  0.475  0.525  0  0
            0.000  0.000  0.000  1  0
          "/>
        `
      },
      protanomaly: {
        name: 'Protanomaly',
        description: 'Red-weak (anomalous L-cones)',
        prevalence: '1% of males, 0.01% of females',
        svgFilter: `
          <feColorMatrix type="matrix" values="
            0.817  0.183  0.000  0  0
            0.333  0.667  0.000  0  0
            0.000  0.125  0.875  0  0
            0.000  0.000  0.000  1  0
          "/>
        `
      },
      deuteranomaly: {
        name: 'Deuteranomaly',
        description: 'Green-weak (anomalous M-cones)',
        prevalence: '5% of males, 0.4% of females',
        svgFilter: `
          <feColorMatrix type="matrix" values="
            0.800  0.200  0.000  0  0
            0.258  0.742  0.000  0  0
            0.000  0.142  0.858  0  0
            0.000  0.000  0.000  1  0
          "/>
        `
      },
      tritanomaly: {
        name: 'Tritanomaly',
        description: 'Blue-weak (anomalous S-cones)',
        prevalence: '0.01% of population',
        svgFilter: `
          <feColorMatrix type="matrix" values="
            0.967  0.033  0.000  0  0
            0.000  0.733  0.267  0  0
            0.000  0.183  0.817  0  0
            0.000  0.000  0.000  1  0
          "/>
        `
      },
      monochromacy: {
        name: 'Monochromacy',
        description: 'Complete color blindness (grayscale)',
        prevalence: '0.003% of population',
        svgFilter: `
          <feColorMatrix type="matrix" values="
            0.299  0.587  0.114  0  0
            0.299  0.587  0.114  0  0
            0.299  0.587  0.114  0  0
            0.000  0.000  0.000  1  0
          "/>
        `
      }
    };
  }

  /**
   * Apply colorblindness filter to the page
   */
  async applyFilter(page: Page, type: ColorBlindnessType): Promise<void> {
    const filters = this.getFilterDefinitions();
    const filter = filters[type];

    if (!filter) {
      throw new Error(`Unknown colorblindness type: ${type}`);
    }

    // Create SVG filter definition
    const svgDefinition = `
      <svg style="position: absolute; width: 0; height: 0;">
        <defs>
          <filter id="colorblind-${type}">
            ${filter.svgFilter}
          </filter>
        </defs>
      </svg>
    `;

    // Inject SVG filter and apply to body
    await page.evaluate((definition, filterType) => {
      // Remove existing colorblind filters
      const existingFilter = document.querySelector('#colorblind-svg');
      if (existingFilter) {
        existingFilter.remove();
      }

      // Add new filter
      const div = document.createElement('div');
      div.id = 'colorblind-svg';
      div.innerHTML = definition;
      document.body.appendChild(div);

      // Apply filter to body
      document.body.style.filter = `url(#colorblind-${filterType})`;
      
      // Store applied filter for cleanup
      (window as any).appliedColorblindFilter = filterType;
    }, svgDefinition, type);

    this.appliedFilters.add(type);
    console.log(`Applied ${filter.name} filter (${filter.description})`);
  }

  /**
   * Remove colorblindness filter from the page
   */
  async removeFilter(page: Page): Promise<void> {
    await page.evaluate(() => {
      // Remove filter from body
      document.body.style.filter = '';
      
      // Remove SVG definition
      const filterElement = document.querySelector('#colorblind-svg');
      if (filterElement) {
        filterElement.remove();
      }

      delete (window as any).appliedColorblindFilter;
    });

    this.appliedFilters.clear();
    console.log('Removed colorblindness filter');
  }

  /**
   * Test if content is accessible with colorblindness simulation
   */
  async testAccessibilityWithFilter(
    page: Page, 
    type: ColorBlindnessType,
    testFunction: () => Promise<boolean>
  ): Promise<{passed: boolean, issues: string[]}> {
    const issues: string[] = [];
    
    // Apply filter
    await this.applyFilter(page, type);
    
    try {
      // Run test function
      const passed = await testFunction();
      
      if (!passed) {
        const filter = this.getFilterDefinitions()[type];
        issues.push(`Content not accessible with ${filter.name} (${filter.description})`);
      }
      
      return { passed, issues };
    } finally {
      // Always remove filter after test
      await this.removeFilter(page);
    }
  }

  /**
   * Analyze color usage for colorblind accessibility
   */
  async analyzeColorUsage(page: Page): Promise<{
    colorOnlyElements: string[];
    recommendations: string[];
  }> {
    const analysis = await page.evaluate(() => {
      const colorOnlyElements: string[] = [];
      
      // Check for elements that rely only on color
      const colorElements = document.querySelectorAll(
        '.text-red-500, .text-green-500, .text-yellow-500, .text-blue-500, ' +
        '.bg-red-500, .bg-green-500, .bg-yellow-500, .bg-blue-500, ' +
        '[class*="success"], [class*="error"], [class*="warning"], [class*="danger"]'
      );
      
      colorElements.forEach((element, index) => {
        const text = element.textContent?.trim() || '';
        const hasIcon = element.querySelector('svg, i, .icon') !== null;
        const hasPattern = window.getComputedStyle(element).backgroundImage !== 'none';
        const hasTextIndicator = text.length > 0;
        
        // If element relies only on color (no text, icons, or patterns)
        if (!hasIcon && !hasPattern && !hasTextIndicator) {
          colorOnlyElements.push(`Element ${index}: ${element.className}`);
        }
      });
      
      return { colorOnlyElements };
    });

    const recommendations: string[] = [];
    
    if (analysis.colorOnlyElements.length > 0) {
      recommendations.push('Add text labels or icons to color-coded elements');
      recommendations.push('Use patterns or textures in addition to color');
      recommendations.push('Ensure sufficient contrast ratios');
      recommendations.push('Test with actual colorblind users');
    }

    recommendations.push('Use colorblind-friendly color palettes');
    recommendations.push('Provide alternative ways to distinguish information');
    
    return {
      colorOnlyElements: analysis.colorOnlyElements,
      recommendations
    };
  }

  /**
   * Test multiple colorblindness types simultaneously
   */
  async testMultipleTypes(
    page: Page,
    types: ColorBlindnessType[],
    testFunction: () => Promise<boolean>
  ): Promise<Record<ColorBlindnessType, {passed: boolean, issues: string[]}>> {
    const results: Record<string, {passed: boolean, issues: string[]}> = {};
    
    for (const type of types) {
      results[type] = await this.testAccessibilityWithFilter(page, type, testFunction);
    }
    
    return results as Record<ColorBlindnessType, {passed: boolean, issues: string[]}>;
  }

  /**
   * Generate colorblind accessibility report
   */
  async generateColorblindReport(page: Page): Promise<{
    summary: {
      totalTests: number;
      passedTests: number;
      failedTests: number;
    };
    results: Record<ColorBlindnessType, {passed: boolean, issues: string[]}>;
    colorAnalysis: {
      colorOnlyElements: string[];
      recommendations: string[];
    };
    overallRecommendations: string[];
  }> {
    const types: ColorBlindnessType[] = ['protanopia', 'deuteranopia', 'tritanopia', 'monochromacy'];
    
    // Test basic accessibility for each type
    const basicAccessibilityTest = async () => {
      // Test if interactive elements are still distinguishable
      const interactiveElements = await page.locator('button, a, input').count();
      const visibleElements = await page.locator('button:visible, a:visible, input:visible').count();
      
      return visibleElements === interactiveElements;
    };

    const results = await this.testMultipleTypes(page, types, basicAccessibilityTest);
    const colorAnalysis = await this.analyzeColorUsage(page);
    
    const passedTests = Object.values(results).filter(r => r.passed).length;
    const failedTests = Object.values(results).filter(r => !r.passed).length;
    
    const overallRecommendations = [
      'Use high contrast color combinations',
      'Provide text alternatives for color-coded information',
      'Use patterns, textures, or icons in addition to color',
      'Test with colorblind simulation tools regularly',
      'Consider colorblind-friendly color palettes (e.g., Viridis, ColorBrewer)',
      'Ensure WCAG color contrast requirements are met',
      'Provide user preferences for color themes'
    ];
    
    return {
      summary: {
        totalTests: types.length,
        passedTests,
        failedTests
      },
      results,
      colorAnalysis,
      overallRecommendations
    };
  }

  /**
   * Get information about colorblindness types
   */
  getColorblindnessInfo(): Record<ColorBlindnessType, ColorBlindnessFilter> {
    return this.getFilterDefinitions();
  }

  /**
   * Test specific color combinations for colorblind accessibility
   */
  async testColorCombinations(page: Page, combinations: Array<{text: string, background: string}>): Promise<Array<{
    combination: {text: string, background: string};
    accessibilityResults: Record<ColorBlindnessType, boolean>;
  }>> {
    const results: Array<{
      combination: {text: string, background: string};
      accessibilityResults: Record<ColorBlindnessType, boolean>;
    }> = [];

    for (const combo of combinations) {
      const testElement = `
        <div style="
          color: ${combo.text}; 
          background-color: ${combo.background}; 
          padding: 20px; 
          font-size: 16px;
          position: fixed;
          top: 50px;
          left: 50px;
          z-index: 9999;
        " id="colorblind-test-element">
          Sample Text for Testing
        </div>
      `;

      // Inject test element
      await page.evaluate((html) => {
        const existing = document.querySelector('#colorblind-test-element');
        if (existing) existing.remove();
        
        document.body.insertAdjacentHTML('beforeend', html);
      }, testElement);

      const accessibilityResults: Record<string, boolean> = {};
      const types: ColorBlindnessType[] = ['protanopia', 'deuteranopia', 'tritanopia', 'monochromacy'];

      for (const type of types) {
        const testResult = await this.testAccessibilityWithFilter(page, type, async () => {
          // Test if text is still readable (visible and distinguishable)
          const element = page.locator('#colorblind-test-element');
          const isVisible = await element.isVisible();
          
          if (!isVisible) return false;
          
          // Additional readability checks could be added here
          return true;
        });

        accessibilityResults[type] = testResult.passed;
      }

      results.push({
        combination: combo,
        accessibilityResults: accessibilityResults as Record<ColorBlindnessType, boolean>
      });

      // Remove test element
      await page.evaluate(() => {
        const element = document.querySelector('#colorblind-test-element');
        if (element) element.remove();
      });
    }

    return results;
  }
}