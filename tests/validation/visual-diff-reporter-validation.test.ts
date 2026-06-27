/**
 * Visual Diff Reporter Production Validation
 * Tests the custom HTML reporter with real visual differences and report generation
 */

import { test, expect } from '@playwright/test';
import { promises as fs } from 'fs';
import path from 'path';
import { VisualDiffReporter } from '../visual/reporters/visual-diff-reporter';

describe('Visual Diff Reporter Production Validation', () => {
  let reporter: VisualDiffReporter;
  let tempReportDir: string;

  beforeEach(async () => {
    tempReportDir = path.join(__dirname, '../temp-reports', Date.now().toString());
    await fs.mkdir(tempReportDir, { recursive: true });
    
    reporter = new VisualDiffReporter({
      outputDir: tempReportDir,
      includeScreenshots: true,
      includeDiffs: true
    });
  });

  afterEach(async () => {
    // Cleanup temp reports
    try {
      await fs.rm(tempReportDir, { recursive: true, force: true });
    } catch (error) {
      console.warn('Failed to cleanup temp reports:', error);
    }
  });

  describe('Report Generation Validation', () => {
    test('should generate HTML report with visual differences', async () => {
      // Create mock test results with visual differences
      const mockTestResults = {
        suites: [
          {
            title: 'Visual Component Tests',
            tests: [
              {
                title: 'Button component visual test',
                status: 'failed',
                duration: 1200,
                attachments: [
                  {
                    name: 'expected',
                    path: await this.createMockScreenshot('button-expected.png', '#007bff'),
                    contentType: 'image/png'
                  },
                  {
                    name: 'actual',
                    path: await this.createMockScreenshot('button-actual.png', '#0056b3'),
                    contentType: 'image/png'
                  },
                  {
                    name: 'diff',
                    path: await this.createMockDiffImage('button-diff.png'),
                    contentType: 'image/png'
                  }
                ],
                error: {
                  message: 'Screenshot comparison failed',
                  stack: 'Visual difference detected in button component'
                }
              }
            ]
          }
        ],
        stats: {
          total: 1,
          passed: 0,
          failed: 1,
          skipped: 0,
          duration: 1200
        }
      };

      // Generate report
      const reportPath = await reporter.generateReport(mockTestResults);
      
      expect(reportPath).toBeDefined();
      expect(await fs.access(reportPath)).resolves.toBeUndefined();
      
      // Validate report content
      const reportContent = await fs.readFile(reportPath, 'utf8');
      
      expect(reportContent).toContain('Visual Regression Test Report');
      expect(reportContent).toContain('Button component visual test');
      expect(reportContent).toContain('Screenshot comparison failed');
      expect(reportContent).toContain('button-expected.png');
      expect(reportContent).toContain('button-actual.png');
      expect(reportContent).toContain('button-diff.png');
    });

    test('should handle successful tests without visual differences', async () => {
      const mockSuccessResults = {
        suites: [
          {
            title: 'Passing Visual Tests',
            tests: [
              {
                title: 'Header component visual test',
                status: 'passed',
                duration: 800,
                attachments: [],
                error: null
              }
            ]
          }
        ],
        stats: {
          total: 1,
          passed: 1,
          failed: 0,
          skipped: 0,
          duration: 800
        }
      };

      const reportPath = await reporter.generateReport(mockSuccessResults);
      const reportContent = await fs.readFile(reportPath, 'utf8');
      
      expect(reportContent).toContain('Header component visual test');
      expect(reportContent).toContain('status: passed');
      expect(reportContent).not.toContain('Visual difference');
    });

    test('should generate summary statistics correctly', async () => {
      const mockMixedResults = {
        suites: [
          {
            title: 'Mixed Results Suite',
            tests: [
              { title: 'Test 1', status: 'passed', duration: 500 },
              { title: 'Test 2', status: 'failed', duration: 1000 },
              { title: 'Test 3', status: 'passed', duration: 750 },
              { title: 'Test 4', status: 'skipped', duration: 0 }
            ]
          }
        ],
        stats: {
          total: 4,
          passed: 2,
          failed: 1,
          skipped: 1,
          duration: 2250
        }
      };

      const reportPath = await reporter.generateReport(mockMixedResults);
      const reportContent = await fs.readFile(reportPath, 'utf8');
      
      expect(reportContent).toContain('Total Tests: 4');
      expect(reportContent).toContain('Passed: 2');
      expect(reportContent).toContain('Failed: 1');
      expect(reportContent).toContain('Skipped: 1');
      expect(reportContent).toContain('Duration: 2250ms');
    });
  });

  describe('Screenshot Handling Validation', () => {
    test('should properly embed screenshot images', async () => {
      const mockScreenshotPath = await this.createMockScreenshot('test-screenshot.png', '#28a745');
      
      const mockResults = {
        suites: [
          {
            title: 'Screenshot Test',
            tests: [
              {
                title: 'Screenshot embedding test',
                status: 'failed',
                attachments: [
                  {
                    name: 'screenshot',
                    path: mockScreenshotPath,
                    contentType: 'image/png'
                  }
                ]
              }
            ]
          }
        ],
        stats: { total: 1, passed: 0, failed: 1, skipped: 0, duration: 1000 }
      };

      const reportPath = await reporter.generateReport(mockResults);
      const reportContent = await fs.readFile(reportPath, 'utf8');
      
      // Should contain base64 encoded image
      expect(reportContent).toContain('data:image/png;base64,');
      expect(reportContent).toContain('<img');
    });

    test('should handle missing screenshot files gracefully', async () => {
      const mockResults = {
        suites: [
          {
            title: 'Missing Screenshot Test',
            tests: [
              {
                title: 'Missing screenshot test',
                status: 'failed',
                attachments: [
                  {
                    name: 'missing-screenshot',
                    path: '/non/existent/screenshot.png',
                    contentType: 'image/png'
                  }
                ]
              }
            ]
          }
        ],
        stats: { total: 1, passed: 0, failed: 1, skipped: 0, duration: 1000 }
      };

      const reportPath = await reporter.generateReport(mockResults);
      const reportContent = await fs.readFile(reportPath, 'utf8');
      
      expect(reportContent).toContain('Screenshot not available');
      expect(reportContent).not.toContain('data:image/png;base64,');
    });
  });

  describe('Visual Diff Analysis Validation', () => {
    test('should analyze and categorize visual differences', async () => {
      const expectedPath = await this.createMockScreenshot('expected.png', '#ff0000');
      const actualPath = await this.createMockScreenshot('actual.png', '#00ff00');
      const diffPath = await this.createMockDiffImage('diff.png');

      const analysis = await reporter.analyzeVisualDifference({
        expected: expectedPath,
        actual: actualPath,
        diff: diffPath
      });

      expect(analysis).toBeDefined();
      expect(analysis.differenceType).toBeDefined();
      expect(analysis.severity).toBeDefined();
      expect(analysis.affectedAreas).toBeDefined();
      expect(analysis.recommendations).toBeDefined();
    });

    test('should provide actionable recommendations for differences', async () => {
      const mockDiffData = {
        expected: await this.createMockScreenshot('layout-expected.png', '#007bff'),
        actual: await this.createMockScreenshot('layout-actual.png', '#6c757d'),
        diff: await this.createMockDiffImage('layout-diff.png')
      };

      const analysis = await reporter.analyzeVisualDifference(mockDiffData);

      expect(analysis.recommendations).toBeInstanceOf(Array);
      expect(analysis.recommendations.length).toBeGreaterThan(0);
      
      // Should provide specific actionable recommendations
      const recommendations = analysis.recommendations.join(' ');
      expect(recommendations).toMatch(/check|verify|review|update|ensure/i);
    });
  });

  describe('Report Accessibility Validation', () => {
    test('should generate accessible HTML report', async () => {
      const mockResults = {
        suites: [
          {
            title: 'Accessibility Test Suite',
            tests: [
              { title: 'Accessibility test', status: 'passed', duration: 600 }
            ]
          }
        ],
        stats: { total: 1, passed: 1, failed: 0, skipped: 0, duration: 600 }
      };

      const reportPath = await reporter.generateReport(mockResults);
      const reportContent = await fs.readFile(reportPath, 'utf8');
      
      // Validate basic accessibility features
      expect(reportContent).toContain('<!DOCTYPE html>');
      expect(reportContent).toContain('<html lang="en">');
      expect(reportContent).toContain('<title>');
      expect(reportContent).toContain('<meta charset="utf-8">');
      expect(reportContent).toContain('<meta name="viewport"');
      
      // Should have proper heading structure
      expect(reportContent).toMatch(/<h[1-6]/);
      
      // Should have alt text for images (if any)
      const imageMatches = reportContent.match(/<img[^>]*>/g);
      if (imageMatches) {
        imageMatches.forEach(img => {
          expect(img).toMatch(/alt\s*=/i);
        });
      }
    });

    test('should include skip links for screen readers', async () => {
      const mockResults = {
        suites: [{ title: 'Test', tests: [] }],
        stats: { total: 0, passed: 0, failed: 0, skipped: 0, duration: 0 }
      };

      const reportPath = await reporter.generateReport(mockResults);
      const reportContent = await fs.readFile(reportPath, 'utf8');
      
      expect(reportContent).toMatch(/skip.*content/i);
    });
  });

  describe('Performance Validation', () => {
    test('should generate large reports efficiently', async () => {
      // Create a large mock result set
      const largeMockResults = {
        suites: Array.from({ length: 20 }, (_, suiteIndex) => ({
          title: `Suite ${suiteIndex + 1}`,
          tests: Array.from({ length: 25 }, (_, testIndex) => ({
            title: `Test ${testIndex + 1}`,
            status: Math.random() > 0.8 ? 'failed' : 'passed',
            duration: Math.floor(Math.random() * 2000) + 100,
            attachments: Math.random() > 0.9 ? [
              {
                name: 'screenshot',
                path: await this.createMockScreenshot(`test-${suiteIndex}-${testIndex}.png`, `#${Math.floor(Math.random() * 16777215).toString(16)}`),
                contentType: 'image/png'
              }
            ] : []
          }))
        })),
        stats: {
          total: 500,
          passed: 400,
          failed: 100,
          skipped: 0,
          duration: 150000
        }
      };

      const startTime = Date.now();
      const reportPath = await reporter.generateReport(largeMockResults);
      const endTime = Date.now();
      
      expect(reportPath).toBeDefined();
      expect(await fs.access(reportPath)).resolves.toBeUndefined();
      
      // Should complete within reasonable time (15 seconds for 500 tests)
      expect(endTime - startTime).toBeLessThan(15000);
      
      // Validate file size is reasonable
      const stats = await fs.stat(reportPath);
      expect(stats.size).toBeGreaterThan(10000); // Should be substantial
      expect(stats.size).toBeLessThan(50000000); // But not excessively large (50MB)
    });
  });

  // Helper method to create mock screenshots
  private async createMockScreenshot(filename: string, backgroundColor: string): Promise<string> {
    const { chromium } = await import('@playwright/test');
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    await page.setContent(`
      <div style="width: 200px; height: 100px; background: ${backgroundColor}; display: flex; align-items: center; justify-content: center; font-family: Arial, sans-serif; color: white; text-shadow: 1px 1px 2px rgba(0,0,0,0.5);">
        Mock Screenshot
      </div>
    `);
    
    const screenshotPath = path.join(tempReportDir, filename);
    await page.screenshot({ path: screenshotPath });
    
    await browser.close();
    return screenshotPath;
  }

  // Helper method to create mock diff images
  private async createMockDiffImage(filename: string): Promise<string> {
    const { chromium } = await import('@playwright/test');
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    // Create a diff-like visualization
    await page.setContent(`
      <div style="width: 200px; height: 100px; background: repeating-linear-gradient(45deg, #ff0000 0px, #ff0000 10px, transparent 10px, transparent 20px); display: flex; align-items: center; justify-content: center; font-family: Arial, sans-serif;">
        <div style="background: rgba(255,255,255,0.9); padding: 10px; border-radius: 4px;">
          DIFF
        </div>
      </div>
    `);
    
    const diffPath = path.join(tempReportDir, filename);
    await page.screenshot({ path: diffPath });
    
    await browser.close();
    return diffPath;
  }
});