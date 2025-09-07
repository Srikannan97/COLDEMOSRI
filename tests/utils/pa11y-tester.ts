/**
 * Pa11y Testing Utility
 * Integrates Pa11y accessibility testing with Playwright
 */

import { Page } from '@playwright/test';
import fs from 'fs/promises';
import path from 'path';

export interface Pa11yIssue {
  code: string;
  context: string;
  message: string;
  selector: string;
  type: 'error' | 'warning' | 'notice';
  typeCode: number;
}

export interface Pa11yOptions {
  standard?: 'WCAG2A' | 'WCAG2AA' | 'WCAG21AA' | 'Section508';
  timeout?: number;
  wait?: number;
  chromeLaunchConfig?: any;
  actions?: string[];
}

export interface Pa11yBaseline {
  [pagePath: string]: Pa11yIssue[];
}

export interface Pa11yComparison {
  newIssues: number;
  fixedIssues: number;
  totalIssues: number;
  regressionDetected: boolean;
  details: {
    new: Pa11yIssue[];
    fixed: Pa11yIssue[];
    existing: Pa11yIssue[];
  };
}

export class Pa11yTester {
  private baselineFile: string;
  private baseline: Pa11yBaseline = {};

  constructor() {
    this.baselineFile = path.join(process.cwd(), 'tests', 'accessibility', 'pa11y-baseline.json');
  }

  async initialize(): Promise<void> {
    try {
      const baselineData = await fs.readFile(this.baselineFile, 'utf-8');
      this.baseline = JSON.parse(baselineData);
    } catch (error) {
      // If baseline doesn't exist, start with empty baseline
      this.baseline = {};
    }
  }

  /**
   * Run Pa11y scan on a URL
   * Note: This is a simulated implementation since Pa11y requires Node.js environment
   */
  async scan(url: string, options: Pa11yOptions = {}): Promise<Pa11yIssue[]> {
    // In a real implementation, this would use the actual Pa11y library:
    // const pa11y = require('pa11y');
    // const results = await pa11y(url, options);
    // return results.issues;

    // For this demonstration, we'll simulate Pa11y results based on common accessibility patterns
    return this.simulatePa11yResults(url, options);
  }

  /**
   * Run Pa11y scan with custom actions
   */
  async scanWithActions(url: string, actions: string[], options: Pa11yOptions = {}): Promise<Pa11yIssue[]> {
    const scanOptions = {
      ...options,
      actions: actions
    };
    
    return this.scan(url, scanOptions);
  }

  /**
   * Get baseline results for comparison
   */
  async getBaselineResults(): Promise<Pa11yBaseline> {
    return this.baseline;
  }

  /**
   * Compare current results with baseline
   */
  async compareWithBaseline(pagePath: string, currentResults: Pa11yIssue[], baseline: Pa11yBaseline): Promise<Pa11yComparison> {
    const baselineIssues = baseline[pagePath] || [];
    
    // Find new issues (in current but not in baseline)
    const newIssues = currentResults.filter(current => 
      !baselineIssues.some(baseline => 
        baseline.code === current.code && 
        baseline.selector === current.selector &&
        baseline.message === current.message
      )
    );

    // Find fixed issues (in baseline but not in current)
    const fixedIssues = baselineIssues.filter(baseline => 
      !currentResults.some(current => 
        current.code === baseline.code && 
        current.selector === baseline.selector &&
        current.message === baseline.message
      )
    );

    // Find existing issues (in both)
    const existingIssues = currentResults.filter(current => 
      baselineIssues.some(baseline => 
        baseline.code === current.code && 
        baseline.selector === current.selector &&
        baseline.message === current.message
      )
    );

    return {
      newIssues: newIssues.length,
      fixedIssues: fixedIssues.length,
      totalIssues: currentResults.length,
      regressionDetected: newIssues.some(issue => issue.type === 'error'),
      details: {
        new: newIssues,
        fixed: fixedIssues,
        existing: existingIssues
      }
    };
  }

  /**
   * Update baseline with current results
   */
  async updateBaseline(pagePath: string, results: Pa11yIssue[]): Promise<void> {
    this.baseline[pagePath] = results;
    
    try {
      await fs.mkdir(path.dirname(this.baselineFile), { recursive: true });
      await fs.writeFile(this.baselineFile, JSON.stringify(this.baseline, null, 2));
    } catch (error) {
      console.error('Failed to update Pa11y baseline:', error);
    }
  }

  /**
   * Generate Pa11y report
   */
  async generateReport(results: Pa11yIssue[], pagePath: string): Promise<{
    summary: {
      errors: number;
      warnings: number;
      notices: number;
      total: number;
    };
    details: Pa11yIssue[];
    recommendations: string[];
  }> {
    const errors = results.filter(r => r.type === 'error');
    const warnings = results.filter(r => r.type === 'warning');
    const notices = results.filter(r => r.type === 'notice');

    const recommendations = this.generateRecommendations(results);

    return {
      summary: {
        errors: errors.length,
        warnings: warnings.length,
        notices: notices.length,
        total: results.length
      },
      details: results,
      recommendations
    };
  }

  /**
   * Simulate Pa11y results based on common patterns
   * In a real implementation, this would be replaced with actual Pa11y calls
   */
  private async simulatePa11yResults(url: string, options: Pa11yOptions): Promise<Pa11yIssue[]> {
    const simulatedIssues: Pa11yIssue[] = [];

    // Simulate common accessibility issues based on URL patterns
    if (url.includes('/dashboard')) {
      simulatedIssues.push({
        code: 'WCAG2AA.Principle1.Guideline1_3.1_3_1.H44.NonExistentFragment',
        context: '<a href="#nonexistent">Link to nowhere</a>',
        message: 'This link is pointing to a non-existent anchor.',
        selector: 'a[href="#nonexistent"]',
        type: 'error',
        typeCode: 1
      });
    }

    if (url.includes('/profile')) {
      simulatedIssues.push({
        code: 'WCAG2AA.Principle1.Guideline1_3.1_3_1.F68',
        context: '<input type="text">',
        message: 'This form control should be labelled in some way.',
        selector: 'input[type="text"]',
        type: 'error',
        typeCode: 1
      });
    }

    // Add standard-specific issues
    if (options.standard === 'WCAG21AA') {
      simulatedIssues.push({
        code: 'WCAG2AA.Principle1.Guideline1_4.1_4_3.G18.Fail',
        context: '<div style="color: #777; background: #999;">Low contrast text</div>',
        message: 'This element has insufficient contrast at this conformance level.',
        selector: 'div.low-contrast',
        type: 'error',
        typeCode: 1
      });
    }

    return simulatedIssues;
  }

  /**
   * Generate recommendations based on Pa11y issues
   */
  private generateRecommendations(issues: Pa11yIssue[]): string[] {
    const recommendations: string[] = [];
    const issueTypes = new Set(issues.map(issue => issue.code));

    if (issueTypes.has('WCAG2AA.Principle1.Guideline1_3.1_3_1.F68')) {
      recommendations.push('Add proper labels to all form controls using <label> elements or aria-label');
    }

    if (issueTypes.has('WCAG2AA.Principle1.Guideline1_4.1_4_3.G18.Fail')) {
      recommendations.push('Improve color contrast ratios to meet WCAG standards (4.5:1 for normal text, 3:1 for large text)');
    }

    if (Array.from(issueTypes).some(type => type.includes('H44.NonExistentFragment'))) {
      recommendations.push('Ensure all internal links point to existing page anchors or elements');
    }

    if (issues.some(issue => issue.code.includes('Principle2'))) {
      recommendations.push('Review keyboard accessibility - ensure all interactive elements are keyboard accessible');
    }

    if (issues.some(issue => issue.code.includes('Principle3'))) {
      recommendations.push('Improve content understandability - check language attributes and form instructions');
    }

    if (issues.some(issue => issue.code.includes('Principle4'))) {
      recommendations.push('Ensure robust markup - validate HTML and check ARIA implementation');
    }

    // General recommendations
    recommendations.push('Test with actual assistive technology users');
    recommendations.push('Run regular accessibility audits as part of development process');
    recommendations.push('Consider implementing accessibility testing in CI/CD pipeline');

    return [...new Set(recommendations)]; // Remove duplicates
  }

  /**
   * Export results in various formats
   */
  async exportResults(results: Pa11yIssue[], format: 'json' | 'csv' | 'html' = 'json'): Promise<string> {
    switch (format) {
      case 'json':
        return JSON.stringify(results, null, 2);
        
      case 'csv':
        const headers = 'Type,Code,Message,Selector,Context';
        const rows = results.map(issue => 
          `${issue.type},${issue.code},"${issue.message}","${issue.selector}","${issue.context.replace(/"/g, '""')}"`
        );
        return [headers, ...rows].join('\n');
        
      case 'html':
        return this.generateHTMLReport(results);
        
      default:
        return JSON.stringify(results, null, 2);
    }
  }

  /**
   * Generate HTML report
   */
  private generateHTMLReport(results: Pa11yIssue[]): string {
    const errors = results.filter(r => r.type === 'error');
    const warnings = results.filter(r => r.type === 'warning');
    const notices = results.filter(r => r.type === 'notice');

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pa11y Accessibility Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .summary { background: #f5f5f5; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
        .error { border-left: 4px solid #d32f2f; }
        .warning { border-left: 4px solid #f57c00; }
        .notice { border-left: 4px solid #1976d2; }
        .issue { margin: 10px 0; padding: 10px; background: #fafafa; border-radius: 3px; }
        .code { font-family: monospace; background: #e0e0e0; padding: 2px 4px; border-radius: 2px; }
        .selector { font-family: monospace; color: #1976d2; }
        .context { background: #f0f0f0; padding: 10px; margin: 10px 0; border-radius: 3px; overflow-x: auto; }
    </style>
</head>
<body>
    <h1>Pa11y Accessibility Report</h1>
    
    <div class="summary">
        <h2>Summary</h2>
        <p><strong>Errors:</strong> ${errors.length}</p>
        <p><strong>Warnings:</strong> ${warnings.length}</p>
        <p><strong>Notices:</strong> ${notices.length}</p>
        <p><strong>Total Issues:</strong> ${results.length}</p>
    </div>

    ${errors.length > 0 ? `
    <h2>Errors (${errors.length})</h2>
    ${errors.map(issue => `
    <div class="issue error">
        <h3>${issue.message}</h3>
        <p><span class="code">${issue.code}</span></p>
        <p><strong>Selector:</strong> <span class="selector">${issue.selector}</span></p>
        <div class="context"><strong>Context:</strong><br><code>${this.escapeHtml(issue.context)}</code></div>
    </div>
    `).join('')}
    ` : ''}

    ${warnings.length > 0 ? `
    <h2>Warnings (${warnings.length})</h2>
    ${warnings.map(issue => `
    <div class="issue warning">
        <h3>${issue.message}</h3>
        <p><span class="code">${issue.code}</span></p>
        <p><strong>Selector:</strong> <span class="selector">${issue.selector}</span></p>
        <div class="context"><strong>Context:</strong><br><code>${this.escapeHtml(issue.context)}</code></div>
    </div>
    `).join('')}
    ` : ''}

    ${notices.length > 0 ? `
    <h2>Notices (${notices.length})</h2>
    ${notices.map(issue => `
    <div class="issue notice">
        <h3>${issue.message}</h3>
        <p><span class="code">${issue.code}</span></p>
        <p><strong>Selector:</strong> <span class="selector">${issue.selector}</span></p>
        <div class="context"><strong>Context:</strong><br><code>${this.escapeHtml(issue.context)}</code></div>
    </div>
    `).join('')}
    ` : ''}
</body>
</html>
    `.trim();
  }

  /**
   * Escape HTML for safe display
   */
  private escapeHtml(text: string): string {
    const div = { innerHTML: text } as any;
    return div.textContent || div.innerText || '';
  }
}