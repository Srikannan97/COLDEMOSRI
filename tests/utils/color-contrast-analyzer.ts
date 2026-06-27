/**
 * Color Contrast Analyzer Utility
 * Analyzes color contrast ratios for WCAG compliance
 */

import { Page, Locator } from '@playwright/test';

export interface ColorInfo {
  red: number;
  green: number;
  blue: number;
  alpha?: number;
}

export interface ContrastResult {
  contrastRatio: number;
  textColor: ColorInfo;
  backgroundColor: ColorInfo;
  fontSize: number;
  fontWeight: number;
  isLargeText: boolean;
  wcagLevel: 'AAA' | 'AA' | 'A' | 'FAIL';
  recommendations: string[];
}

export class ColorContrastAnalyzer {
  private page: Page | null = null;

  async initialize(): Promise<void> {
    // Color contrast analyzer is ready to use
  }

  /**
   * Parse CSS color string to ColorInfo object
   */
  private parseColor(colorString: string): ColorInfo {
    // Handle rgb/rgba values
    const rgbaMatch = colorString.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (rgbaMatch) {
      return {
        red: parseInt(rgbaMatch[1]),
        green: parseInt(rgbaMatch[2]),
        blue: parseInt(rgbaMatch[3]),
        alpha: rgbaMatch[4] ? parseFloat(rgbaMatch[4]) : 1
      };
    }

    // Handle hex values
    const hexMatch = colorString.match(/^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
    if (hexMatch) {
      return {
        red: parseInt(hexMatch[1], 16),
        green: parseInt(hexMatch[2], 16),
        blue: parseInt(hexMatch[3], 16),
        alpha: 1
      };
    }

    // Handle named colors (simplified)
    const namedColors: Record<string, ColorInfo> = {
      'white': { red: 255, green: 255, blue: 255, alpha: 1 },
      'black': { red: 0, green: 0, blue: 0, alpha: 1 },
      'red': { red: 255, green: 0, blue: 0, alpha: 1 },
      'green': { red: 0, green: 128, blue: 0, alpha: 1 },
      'blue': { red: 0, green: 0, blue: 255, alpha: 1 },
      'transparent': { red: 255, green: 255, blue: 255, alpha: 0 }
    };

    return namedColors[colorString.toLowerCase()] || { red: 0, green: 0, blue: 0, alpha: 1 };
  }

  /**
   * Calculate relative luminance of a color
   */
  private getRelativeLuminance(color: ColorInfo): number {
    const sRGB = [color.red, color.green, color.blue].map(channel => {
      const c = channel / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });

    return 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2];
  }

  /**
   * Calculate contrast ratio between two colors
   */
  private getContrastRatio(color1: ColorInfo, color2: ColorInfo): number {
    const l1 = this.getRelativeLuminance(color1);
    const l2 = this.getRelativeLuminance(color2);
    
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    
    return (lighter + 0.05) / (darker + 0.05);
  }

  /**
   * Get effective background color considering parent elements
   */
  private async getEffectiveBackgroundColor(element: Locator): Promise<ColorInfo> {
    return await element.evaluate((el) => {
      let currentElement: Element | null = el;
      let backgroundColor = 'transparent';

      while (currentElement && backgroundColor === 'transparent') {
        const computed = window.getComputedStyle(currentElement);
        backgroundColor = computed.backgroundColor;
        
        if (backgroundColor === 'transparent' || backgroundColor === 'rgba(0, 0, 0, 0)') {
          currentElement = currentElement.parentElement;
        } else {
          break;
        }
      }

      // If no background color found, default to white
      if (!backgroundColor || backgroundColor === 'transparent') {
        backgroundColor = 'rgb(255, 255, 255)';
      }

      return backgroundColor;
    }).then(bgColor => this.parseColor(bgColor));
  }

  /**
   * Calculate contrast for a given element
   */
  async calculateContrast(
    textColor: string, 
    backgroundColor: string, 
    element: Locator
  ): Promise<ContrastResult> {
    const textColorInfo = this.parseColor(textColor);
    let backgroundColorInfo = this.parseColor(backgroundColor);

    // If background is transparent, get effective background
    if (backgroundColorInfo.alpha === 0) {
      backgroundColorInfo = await this.getEffectiveBackgroundColor(element);
    }

    const contrastRatio = this.getContrastRatio(textColorInfo, backgroundColorInfo);

    // Get font size and weight to determine if it's large text
    const fontInfo = await element.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        fontSize: parseFloat(computed.fontSize),
        fontWeight: parseInt(computed.fontWeight) || 400
      };
    });

    const isLargeText = fontInfo.fontSize >= 18 || 
                      (fontInfo.fontSize >= 14 && fontInfo.fontWeight >= 700);

    // Determine WCAG level
    let wcagLevel: 'AAA' | 'AA' | 'A' | 'FAIL';
    if (isLargeText) {
      if (contrastRatio >= 4.5) wcagLevel = 'AAA';
      else if (contrastRatio >= 3.0) wcagLevel = 'AA';
      else wcagLevel = 'FAIL';
    } else {
      if (contrastRatio >= 7.0) wcagLevel = 'AAA';
      else if (contrastRatio >= 4.5) wcagLevel = 'AA';
      else wcagLevel = 'FAIL';
    }

    const recommendations = this.generateRecommendations(contrastRatio, isLargeText, wcagLevel);

    return {
      contrastRatio,
      textColor: textColorInfo,
      backgroundColor: backgroundColorInfo,
      fontSize: fontInfo.fontSize,
      fontWeight: fontInfo.fontWeight,
      isLargeText,
      wcagLevel,
      recommendations
    };
  }

  /**
   * Analyze contrast for all text elements on a page
   */
  async analyzePageContrast(page: Page): Promise<ContrastResult[]> {
    const textElements = await page.locator('p, h1, h2, h3, h4, h5, h6, span, label, button, a, li, td, th').all();
    const results: ContrastResult[] = [];

    for (const element of textElements.slice(0, 30)) { // Limit to first 30 for performance
      const text = await element.textContent();
      if (!text?.trim()) continue;

      const styles = await element.evaluate((el) => {
        const computed = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        
        return {
          color: computed.color,
          backgroundColor: computed.backgroundColor,
          fontSize: parseFloat(computed.fontSize),
          fontWeight: computed.fontWeight,
          isVisible: rect.width > 0 && rect.height > 0
        };
      });

      if (!styles.isVisible) continue;

      try {
        const contrastResult = await this.calculateContrast(
          styles.color,
          styles.backgroundColor,
          element
        );
        results.push(contrastResult);
      } catch (error) {
        console.warn('Could not analyze contrast for element:', error);
      }
    }

    return results;
  }

  /**
   * Generate recommendations based on contrast analysis
   */
  private generateRecommendations(
    contrastRatio: number, 
    isLargeText: boolean, 
    wcagLevel: string
  ): string[] {
    const recommendations: string[] = [];

    if (wcagLevel === 'FAIL') {
      recommendations.push('CRITICAL: Text does not meet minimum contrast requirements');
      
      if (isLargeText) {
        recommendations.push(`Increase contrast ratio from ${contrastRatio.toFixed(2)}:1 to at least 3:1 for large text`);
      } else {
        recommendations.push(`Increase contrast ratio from ${contrastRatio.toFixed(2)}:1 to at least 4.5:1 for normal text`);
      }
      
      recommendations.push('Consider using darker text colors or lighter background colors');
      recommendations.push('Test with users who have visual impairments');
    } else if (wcagLevel === 'AA') {
      if (isLargeText && contrastRatio < 4.5) {
        recommendations.push('Consider improving contrast for AAA compliance (4.5:1 for large text)');
      } else if (!isLargeText && contrastRatio < 7.0) {
        recommendations.push('Consider improving contrast for AAA compliance (7:1 for normal text)');
      }
    }

    // General recommendations
    if (contrastRatio < 5.0) {
      recommendations.push('Test readability in different lighting conditions');
      recommendations.push('Consider user preferences for high contrast mode');
    }

    return recommendations;
  }

  /**
   * Test color combinations for optimal contrast
   */
  generateOptimalColors(baseColor: ColorInfo, targetRatio: number = 4.5): ColorInfo[] {
    const suggestions: ColorInfo[] = [];
    
    // Try darkening/lightening the base color
    for (let adjustment = 0; adjustment <= 255; adjustment += 25) {
      // Darker version
      const darker: ColorInfo = {
        red: Math.max(0, baseColor.red - adjustment),
        green: Math.max(0, baseColor.green - adjustment),
        blue: Math.max(0, baseColor.blue - adjustment),
        alpha: 1
      };
      
      // Lighter version
      const lighter: ColorInfo = {
        red: Math.min(255, baseColor.red + adjustment),
        green: Math.min(255, baseColor.green + adjustment),
        blue: Math.min(255, baseColor.blue + adjustment),
        alpha: 1
      };

      // Test against white and black backgrounds
      const whiteBackground = { red: 255, green: 255, blue: 255, alpha: 1 };
      const blackBackground = { red: 0, green: 0, blue: 0, alpha: 1 };

      if (this.getContrastRatio(darker, whiteBackground) >= targetRatio) {
        suggestions.push(darker);
      }
      if (this.getContrastRatio(lighter, blackBackground) >= targetRatio) {
        suggestions.push(lighter);
      }
    }

    return suggestions.slice(0, 5); // Return top 5 suggestions
  }

  /**
   * Batch analyze multiple element selectors
   */
  async batchAnalyzeContrast(page: Page, selectors: string[]): Promise<Record<string, ContrastResult[]>> {
    const results: Record<string, ContrastResult[]> = {};

    for (const selector of selectors) {
      const elements = await page.locator(selector).all();
      const selectorResults: ContrastResult[] = [];

      for (const element of elements.slice(0, 10)) { // Limit per selector
        const styles = await element.evaluate((el) => {
          const computed = window.getComputedStyle(el);
          return {
            color: computed.color,
            backgroundColor: computed.backgroundColor
          };
        });

        try {
          const result = await this.calculateContrast(
            styles.color,
            styles.backgroundColor,
            element
          );
          selectorResults.push(result);
        } catch (error) {
          console.warn(`Could not analyze contrast for selector ${selector}:`, error);
        }
      }

      results[selector] = selectorResults;
    }

    return results;
  }

  /**
   * Generate contrast report for the entire page
   */
  async generateContrastReport(page: Page): Promise<{
    summary: {
      total: number;
      passed: number;
      failed: number;
      averageRatio: number;
    };
    details: ContrastResult[];
    recommendations: string[];
  }> {
    const results = await this.analyzePageContrast(page);
    
    const passed = results.filter(r => r.wcagLevel === 'AA' || r.wcagLevel === 'AAA').length;
    const failed = results.filter(r => r.wcagLevel === 'FAIL').length;
    const averageRatio = results.reduce((sum, r) => sum + r.contrastRatio, 0) / results.length;

    const allRecommendations = results.flatMap(r => r.recommendations);
    const uniqueRecommendations = [...new Set(allRecommendations)];

    return {
      summary: {
        total: results.length,
        passed,
        failed,
        averageRatio: Number(averageRatio.toFixed(2))
      },
      details: results,
      recommendations: uniqueRecommendations
    };
  }
}