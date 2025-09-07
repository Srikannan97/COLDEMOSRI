/**
 * Visual Comparison Analyzer for HeartConnect
 * Analyzes screenshot differences and generates comparison reports
 */

import { Page, expect, Locator } from '@playwright/test';
import { createHash } from 'crypto';
import sharp from 'sharp';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import fs from 'fs';
import path from 'path';

export interface VisualComparisonOptions {
  threshold?: number;
  maxDiffPixels?: number;
  ignoreRegions?: { x: number; y: number; width: number; height: number }[];
  enableDiffHighlighting?: boolean;
  generateReport?: boolean;
}

export interface VisualDifference {
  pixelDifference: number;
  percentageDifference: number;
  isSignificant: boolean;
  diffImagePath?: string;
  regions: DifferenceRegion[];
}

export interface DifferenceRegion {
  x: number;
  y: number;
  width: number;
  height: number;
  significance: 'low' | 'medium' | 'high';
  description?: string;
}

export interface VisualComparisonResult {
  testName: string;
  baselinePath: string;
  currentPath: string;
  difference: VisualDifference;
  timestamp: string;
  viewport: { width: number; height: number };
  browser: string;
  passed: boolean;
}

export class VisualComparisonAnalyzer {
  private baselineDir: string;
  private currentDir: string;
  private diffDir: string;
  private reportDir: string;

  constructor(
    baselineDir = 'test-results/visual-baseline',
    currentDir = 'test-results/visual-current',
    diffDir = 'test-results/visual-diff',
    reportDir = 'test-results/visual-reports'
  ) {
    this.baselineDir = baselineDir;
    this.currentDir = currentDir;
    this.diffDir = diffDir;
    this.reportDir = reportDir;

    // Ensure directories exist
    [baselineDir, currentDir, diffDir, reportDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  /**
   * Capture and compare screenshot with baseline
   */
  async compareScreenshot(
    page: Page,
    testName: string,
    options: VisualComparisonOptions = {}
  ): Promise<VisualComparisonResult> {
    const {
      threshold = 0.1,
      maxDiffPixels = 1000,
      ignoreRegions = [],
      enableDiffHighlighting = true,
      generateReport = true
    } = options;

    const browserName = page.context().browser()?.browserType().name() || 'unknown';
    const viewport = page.viewportSize() || { width: 1280, height: 720 };
    
    const timestamp = new Date().toISOString();
    const screenshotName = `${testName}-${browserName}-${viewport.width}x${viewport.height}.png`;
    
    const baselinePath = path.join(this.baselineDir, screenshotName);
    const currentPath = path.join(this.currentDir, screenshotName);
    const diffPath = path.join(this.diffDir, screenshotName);

    // Capture current screenshot
    await page.screenshot({
      path: currentPath,
      fullPage: true,
      animations: 'disabled'
    });

    let difference: VisualDifference;
    let passed = true;

    if (fs.existsSync(baselinePath)) {
      // Compare with baseline
      difference = await this.analyzeImageDifference(
        baselinePath,
        currentPath,
        diffPath,
        { threshold, ignoreRegions, enableDiffHighlighting }
      );
      
      passed = !difference.isSignificant;
    } else {
      // No baseline exists, copy current as baseline
      fs.copyFileSync(currentPath, baselinePath);
      difference = {
        pixelDifference: 0,
        percentageDifference: 0,
        isSignificant: false,
        regions: []
      };
    }

    const result: VisualComparisonResult = {
      testName,
      baselinePath,
      currentPath,
      difference,
      timestamp,
      viewport,
      browser: browserName,
      passed
    };

    if (generateReport) {
      await this.generateComparisonReport(result);
    }

    return result;
  }

  /**
   * Compare locator screenshot with baseline
   */
  async compareLocatorScreenshot(
    locator: Locator,
    testName: string,
    options: VisualComparisonOptions = {}
  ): Promise<VisualComparisonResult> {
    const page = locator.page();
    const browserName = page.context().browser()?.browserType().name() || 'unknown';
    const viewport = page.viewportSize() || { width: 1280, height: 720 };
    
    const timestamp = new Date().toISOString();
    const screenshotName = `${testName}-${browserName}-${viewport.width}x${viewport.height}-component.png`;
    
    const baselinePath = path.join(this.baselineDir, screenshotName);
    const currentPath = path.join(this.currentDir, screenshotName);
    const diffPath = path.join(this.diffDir, screenshotName);

    // Capture component screenshot
    await locator.screenshot({
      path: currentPath,
      animations: 'disabled'
    });

    let difference: VisualDifference;
    let passed = true;

    if (fs.existsSync(baselinePath)) {
      difference = await this.analyzeImageDifference(
        baselinePath,
        currentPath,
        diffPath,
        options
      );
      passed = !difference.isSignificant;
    } else {
      fs.copyFileSync(currentPath, baselinePath);
      difference = {
        pixelDifference: 0,
        percentageDifference: 0,
        isSignificant: false,
        regions: []
      };
    }

    return {
      testName,
      baselinePath,
      currentPath,
      difference,
      timestamp,
      viewport,
      browser: browserName,
      passed
    };
  }

  /**
   * Analyze pixel-level differences between two images
   */
  private async analyzeImageDifference(
    baselinePath: string,
    currentPath: string,
    diffPath: string,
    options: { threshold?: number; ignoreRegions?: any[]; enableDiffHighlighting?: boolean } = {}
  ): Promise<VisualDifference> {
    const { threshold = 0.1, ignoreRegions = [], enableDiffHighlighting = true } = options;

    const baseline = PNG.sync.read(fs.readFileSync(baselinePath));
    const current = PNG.sync.read(fs.readFileSync(currentPath));

    const { width, height } = baseline;
    const diff = new PNG({ width, height });

    // Create mask for ignore regions
    const mask = new Uint8Array(width * height);
    mask.fill(0);

    for (const region of ignoreRegions) {
      for (let y = region.y; y < region.y + region.height && y < height; y++) {
        for (let x = region.x; x < region.x + region.width && x < width; x++) {
          mask[y * width + x] = 1;
        }
      }
    }

    // Compare pixels
    const pixelDifference = pixelmatch(
      baseline.data,
      current.data,
      diff.data,
      width,
      height,
      {
        threshold,
        includeAA: false,
        alpha: 0.1,
        aaColor: [255, 255, 0],
        diffColor: [255, 0, 0],
        diffColorAlt: [0, 255, 0]
      }
    );

    const totalPixels = width * height;
    const percentageDifference = (pixelDifference / totalPixels) * 100;
    const isSignificant = percentageDifference > threshold * 100;

    // Generate difference regions
    const regions = await this.identifyDifferenceRegions(baseline.data, current.data, width, height, threshold);

    let diffImagePath: string | undefined;
    if (enableDiffHighlighting && isSignificant) {
      fs.writeFileSync(diffPath, PNG.sync.write(diff));
      diffImagePath = diffPath;
    }

    return {
      pixelDifference,
      percentageDifference,
      isSignificant,
      diffImagePath,
      regions
    };
  }

  /**
   * Identify regions with significant differences
   */
  private async identifyDifferenceRegions(
    baseline: Uint8Array,
    current: Uint8Array,
    width: number,
    height: number,
    threshold: number
  ): Promise<DifferenceRegion[]> {
    const regions: DifferenceRegion[] = [];
    const visited = new Set<string>();
    const pixelThreshold = threshold * 255;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const key = `${x},${y}`;
        if (visited.has(key)) continue;

        const baseIdx = (y * width + x) * 4;
        const diffR = Math.abs(baseline[baseIdx] - current[baseIdx]);
        const diffG = Math.abs(baseline[baseIdx + 1] - current[baseIdx + 1]);
        const diffB = Math.abs(baseline[baseIdx + 2] - current[baseIdx + 2]);
        const avgDiff = (diffR + diffG + diffB) / 3;

        if (avgDiff > pixelThreshold) {
          // Found a difference, try to expand into a region
          const region = this.expandDifferenceRegion(
            baseline, current, width, height, x, y, pixelThreshold, visited
          );
          
          if (region.width > 5 && region.height > 5) { // Only include significant regions
            regions.push({
              ...region,
              significance: this.calculateRegionSignificance(region, avgDiff)
            });
          }
        }
      }
    }

    return regions;
  }

  /**
   * Expand a difference point into a region
   */
  private expandDifferenceRegion(
    baseline: Uint8Array,
    current: Uint8Array,
    width: number,
    height: number,
    startX: number,
    startY: number,
    threshold: number,
    visited: Set<string>
  ): { x: number; y: number; width: number; height: number } {
    let minX = startX, maxX = startX;
    let minY = startY, maxY = startY;
    const queue = [{ x: startX, y: startY }];

    while (queue.length > 0) {
      const { x, y } = queue.shift()!;
      const key = `${x},${y}`;
      
      if (visited.has(key) || x < 0 || x >= width || y < 0 || y >= height) {
        continue;
      }

      const baseIdx = (y * width + x) * 4;
      const diffR = Math.abs(baseline[baseIdx] - current[baseIdx]);
      const diffG = Math.abs(baseline[baseIdx + 1] - current[baseIdx + 1]);
      const diffB = Math.abs(baseline[baseIdx + 2] - current[baseIdx + 2]);
      const avgDiff = (diffR + diffG + diffB) / 3;

      if (avgDiff <= threshold) continue;

      visited.add(key);
      
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);

      // Add neighbors
      queue.push({ x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 });
    }

    return {
      x: minX,
      y: minY,
      width: maxX - minX + 1,
      height: maxY - minY + 1
    };
  }

  /**
   * Calculate significance of a difference region
   */
  private calculateRegionSignificance(
    region: { width: number; height: number },
    avgDiff: number
  ): 'low' | 'medium' | 'high' {
    const area = region.width * region.height;
    const diffIntensity = avgDiff / 255;

    if (area > 10000 || diffIntensity > 0.8) return 'high';
    if (area > 1000 || diffIntensity > 0.5) return 'medium';
    return 'low';
  }

  /**
   * Generate HTML comparison report
   */
  private async generateComparisonReport(result: VisualComparisonResult): Promise<void> {
    const reportPath = path.join(this.reportDir, `${result.testName}-comparison-report.html`);
    
    const baselineExists = fs.existsSync(result.baselinePath);
    const currentExists = fs.existsSync(result.currentPath);
    const diffExists = result.difference.diffImagePath && fs.existsSync(result.difference.diffImagePath);

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Visual Comparison Report - ${result.testName}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            border-bottom: 2px solid #e0e0e0;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .test-info {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 15px;
            margin-bottom: 20px;
        }
        .info-card {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #007bff;
        }
        .status {
            display: inline-block;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: bold;
            text-transform: uppercase;
            font-size: 12px;
        }
        .status.passed {
            background: #d4edda;
            color: #155724;
        }
        .status.failed {
            background: #f8d7da;
            color: #721c24;
        }
        .comparison-grid {
            display: grid;
            grid-template-columns: 1fr 1fr ${diffExists ? '1fr' : ''};
            gap: 20px;
            margin: 30px 0;
        }
        .image-container {
            text-align: center;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            padding: 15px;
        }
        .image-container h3 {
            margin-top: 0;
            color: #333;
        }
        .image-container img {
            max-width: 100%;
            height: auto;
            border: 1px solid #ddd;
            border-radius: 4px;
        }
        .difference-stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin: 30px 0;
        }
        .stat-card {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 10px;
            text-align: center;
        }
        .stat-value {
            font-size: 2em;
            font-weight: bold;
        }
        .regions-table {
            margin-top: 30px;
            width: 100%;
            border-collapse: collapse;
        }
        .regions-table th,
        .regions-table td {
            border: 1px solid #ddd;
            padding: 12px;
            text-align: left;
        }
        .regions-table th {
            background: #f8f9fa;
            font-weight: bold;
        }
        .significance-high { background: #ffebee; color: #c62828; }
        .significance-medium { background: #fff3e0; color: #ef6c00; }
        .significance-low { background: #f3e5f5; color: #7b1fa2; }
        .toggle-button {
            background: #007bff;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            margin: 10px 5px;
        }
        .toggle-button:hover {
            background: #0056b3;
        }
        .image-overlay {
            position: relative;
            display: inline-block;
        }
        .overlay-controls {
            margin: 15px 0;
            text-align: center;
        }
        @media (max-width: 768px) {
            .comparison-grid {
                grid-template-columns: 1fr;
            }
            .test-info {
                grid-template-columns: 1fr;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Visual Comparison Report</h1>
            <div class="status ${result.passed ? 'passed' : 'failed'}">
                ${result.passed ? 'PASSED' : 'FAILED'}
            </div>
        </div>

        <div class="test-info">
            <div class="info-card">
                <strong>Test Name:</strong><br>${result.testName}
            </div>
            <div class="info-card">
                <strong>Browser:</strong><br>${result.browser}
            </div>
            <div class="info-card">
                <strong>Viewport:</strong><br>${result.viewport.width} × ${result.viewport.height}
            </div>
            <div class="info-card">
                <strong>Timestamp:</strong><br>${new Date(result.timestamp).toLocaleString()}
            </div>
        </div>

        <div class="difference-stats">
            <div class="stat-card">
                <div class="stat-value">${result.difference.pixelDifference.toLocaleString()}</div>
                <div>Different Pixels</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${result.difference.percentageDifference.toFixed(2)}%</div>
                <div>Difference Percentage</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${result.difference.regions.length}</div>
                <div>Different Regions</div>
            </div>
        </div>

        <div class="comparison-grid">
            ${baselineExists ? `
            <div class="image-container">
                <h3>Baseline</h3>
                <img src="${path.relative(this.reportDir, result.baselinePath)}" alt="Baseline Screenshot" />
            </div>
            ` : '<div class="image-container"><h3>No Baseline Available</h3></div>'}
            
            ${currentExists ? `
            <div class="image-container">
                <h3>Current</h3>
                <img src="${path.relative(this.reportDir, result.currentPath)}" alt="Current Screenshot" />
            </div>
            ` : '<div class="image-container"><h3>Current Screenshot Missing</h3></div>'}
            
            ${diffExists ? `
            <div class="image-container">
                <h3>Difference</h3>
                <img src="${path.relative(this.reportDir, result.difference.diffImagePath!)}" alt="Difference Visualization" />
            </div>
            ` : ''}
        </div>

        ${result.difference.regions.length > 0 ? `
        <h2>Difference Regions</h2>
        <table class="regions-table">
            <thead>
                <tr>
                    <th>Region</th>
                    <th>Position</th>
                    <th>Size</th>
                    <th>Significance</th>
                </tr>
            </thead>
            <tbody>
                ${result.difference.regions.map((region, index) => `
                <tr>
                    <td>Region ${index + 1}</td>
                    <td>(${region.x}, ${region.y})</td>
                    <td>${region.width} × ${region.height}</td>
                    <td class="significance-${region.significance}">${region.significance.toUpperCase()}</td>
                </tr>
                `).join('')}
            </tbody>
        </table>
        ` : ''}

        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e0e0e0; color: #666; font-size: 14px;">
            Generated by HeartConnect Visual Regression Testing Suite
        </div>
    </div>

    <script>
        // Add interactive features for image comparison
        document.addEventListener('DOMContentLoaded', function() {
            // Add click handlers for image zooming
            const images = document.querySelectorAll('.image-container img');
            images.forEach(img => {
                img.style.cursor = 'zoom-in';
                img.addEventListener('click', function() {
                    if (this.style.transform === 'scale(2)') {
                        this.style.transform = 'scale(1)';
                        this.style.cursor = 'zoom-in';
                    } else {
                        this.style.transform = 'scale(2)';
                        this.style.cursor = 'zoom-out';
                    }
                });
            });
        });
    </script>
</body>
</html>`;

    fs.writeFileSync(reportPath, html, 'utf8');
  }

  /**
   * Generate comprehensive visual regression report for multiple tests
   */
  async generateSummaryReport(results: VisualComparisonResult[]): Promise<string> {
    const reportPath = path.join(this.reportDir, 'visual-regression-summary.html');
    
    const totalTests = results.length;
    const passedTests = results.filter(r => r.passed).length;
    const failedTests = totalTests - passedTests;
    const passRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Visual Regression Testing Summary</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: white;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 3em;
            font-weight: 300;
        }
        .header p {
            margin: 10px 0 0;
            font-size: 1.2em;
            opacity: 0.9;
        }
        .summary-stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 30px;
            padding: 40px;
            background: #f8f9fa;
        }
        .stat-card {
            background: white;
            padding: 30px;
            border-radius: 10px;
            text-align: center;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            transition: transform 0.3s ease;
        }
        .stat-card:hover {
            transform: translateY(-5px);
        }
        .stat-number {
            font-size: 3em;
            font-weight: bold;
            margin-bottom: 10px;
        }
        .stat-label {
            color: #666;
            font-size: 1.1em;
        }
        .passed { color: #28a745; }
        .failed { color: #dc3545; }
        .total { color: #007bff; }
        .rate { color: #17a2b8; }
        .results-table {
            margin: 40px;
            background: white;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        .results-table h2 {
            background: #343a40;
            color: white;
            margin: 0;
            padding: 20px;
            font-size: 1.5em;
        }
        .table-container {
            overflow-x: auto;
        }
        table {
            width: 100%;
            border-collapse: collapse;
        }
        th, td {
            padding: 15px;
            text-align: left;
            border-bottom: 1px solid #e9ecef;
        }
        th {
            background: #f8f9fa;
            font-weight: bold;
        }
        tr:hover {
            background: #f5f5f5;
        }
        .status-badge {
            padding: 5px 12px;
            border-radius: 20px;
            font-size: 0.9em;
            font-weight: bold;
        }
        .status-passed {
            background: #d4edda;
            color: #155724;
        }
        .status-failed {
            background: #f8d7da;
            color: #721c24;
        }
        .view-report {
            color: #007bff;
            text-decoration: none;
            font-weight: bold;
        }
        .view-report:hover {
            text-decoration: underline;
        }
        .footer {
            text-align: center;
            padding: 30px;
            color: #666;
            background: #f8f9fa;
        }
        .progress-bar {
            width: 100%;
            height: 10px;
            background: #e9ecef;
            border-radius: 5px;
            overflow: hidden;
            margin: 20px 0;
        }
        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #28a745, #20c997);
            width: ${passRate}%;
            transition: width 2s ease;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Visual Regression Testing</h1>
            <p>HeartConnect UI Consistency Report</p>
            <div class="progress-bar">
                <div class="progress-fill"></div>
            </div>
            <p>${passRate.toFixed(1)}% Pass Rate</p>
        </div>

        <div class="summary-stats">
            <div class="stat-card">
                <div class="stat-number total">${totalTests}</div>
                <div class="stat-label">Total Tests</div>
            </div>
            <div class="stat-card">
                <div class="stat-number passed">${passedTests}</div>
                <div class="stat-label">Passed</div>
            </div>
            <div class="stat-card">
                <div class="stat-number failed">${failedTests}</div>
                <div class="stat-label">Failed</div>
            </div>
            <div class="stat-card">
                <div class="stat-number rate">${passRate.toFixed(1)}%</div>
                <div class="stat-label">Pass Rate</div>
            </div>
        </div>

        <div class="results-table">
            <h2>Test Results Details</h2>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Test Name</th>
                            <th>Status</th>
                            <th>Browser</th>
                            <th>Viewport</th>
                            <th>Difference %</th>
                            <th>Timestamp</th>
                            <th>Report</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${results.map(result => `
                        <tr>
                            <td>${result.testName}</td>
                            <td>
                                <span class="status-badge ${result.passed ? 'status-passed' : 'status-failed'}">
                                    ${result.passed ? 'PASSED' : 'FAILED'}
                                </span>
                            </td>
                            <td>${result.browser}</td>
                            <td>${result.viewport.width} × ${result.viewport.height}</td>
                            <td>${result.difference.percentageDifference.toFixed(2)}%</td>
                            <td>${new Date(result.timestamp).toLocaleString()}</td>
                            <td>
                                <a href="${result.testName}-comparison-report.html" class="view-report">
                                    View Details
                                </a>
                            </td>
                        </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>

        <div class="footer">
            <p>Generated by HeartConnect Visual Regression Testing Suite</p>
            <p>Timestamp: ${new Date().toLocaleString()}</p>
        </div>
    </div>
</body>
</html>`;

    fs.writeFileSync(reportPath, html, 'utf8');
    return reportPath;
  }

  /**
   * Update baseline screenshots
   */
  async updateBaselines(testNames?: string[]): Promise<void> {
    const currentFiles = fs.readdirSync(this.currentDir);
    
    for (const file of currentFiles) {
      if (testNames && !testNames.some(name => file.includes(name))) {
        continue;
      }
      
      const currentPath = path.join(this.currentDir, file);
      const baselinePath = path.join(this.baselineDir, file);
      
      fs.copyFileSync(currentPath, baselinePath);
    }
  }

  /**
   * Clean up old test artifacts
   */
  async cleanup(olderThanDays = 7): Promise<void> {
    const cutoffTime = Date.now() - (olderThanDays * 24 * 60 * 60 * 1000);
    
    [this.currentDir, this.diffDir].forEach(dir => {
      if (fs.existsSync(dir)) {
        const files = fs.readdirSync(dir);
        files.forEach(file => {
          const filePath = path.join(dir, file);
          const stats = fs.statSync(filePath);
          
          if (stats.mtime.getTime() < cutoffTime) {
            fs.unlinkSync(filePath);
          }
        });
      }
    });
  }
}

/**
 * Utility function to create visual comparison matcher for Playwright
 */
export function createVisualMatcher(analyzer: VisualComparisonAnalyzer) {
  return {
    async toMatchVisualBaseline(
      page: Page,
      testName: string,
      options: VisualComparisonOptions = {}
    ) {
      const result = await analyzer.compareScreenshot(page, testName, options);
      
      return {
        pass: result.passed,
        message: () => 
          result.passed 
            ? `Expected ${testName} to have visual differences, but none found`
            : `Visual regression detected in ${testName}: ${result.difference.percentageDifference.toFixed(2)}% difference (${result.difference.pixelDifference} pixels)`
      };
    }
  };
}