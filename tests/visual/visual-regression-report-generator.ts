/**
 * Visual Regression Report Generator
 * Creates comprehensive HTML reports with interactive comparison tools
 * for HeartConnect visual regression testing
 */

import fs from 'fs';
import path from 'path';
import { VisualComparisonResult } from './utils/visual-comparison-analyzer';

export interface ReportConfiguration {
  outputDir: string;
  templateDir: string;
  includeBaselines: boolean;
  includeDiffs: boolean;
  interactive: boolean;
  theme: 'light' | 'dark' | 'auto';
  groupBy: 'suite' | 'browser' | 'viewport' | 'status';
}

export interface ReportSection {
  title: string;
  description?: string;
  results: VisualComparisonResult[];
  screenshots?: string[];
  metadata?: Record<string, any>;
}

export class VisualRegressionReportGenerator {
  private config: ReportConfiguration;

  constructor(config: Partial<ReportConfiguration> = {}) {
    this.config = {
      outputDir: 'test-results/visual-reports',
      templateDir: 'tests/visual/templates',
      includeBaselines: true,
      includeDiffs: true,
      interactive: true,
      theme: 'auto',
      groupBy: 'suite',
      ...config
    };

    // Ensure output directory exists
    if (!fs.existsSync(this.config.outputDir)) {
      fs.mkdirSync(this.config.outputDir, { recursive: true });
    }
  }

  /**
   * Generate comprehensive visual regression report
   */
  async generateReport(results: VisualComparisonResult[], title = 'Visual Regression Test Report'): Promise<string> {
    const reportPath = path.join(this.config.outputDir, 'visual-regression-report.html');
    
    const sections = this.groupResults(results);
    const stats = this.calculateStats(results);
    
    const html = this.generateHTML({
      title,
      sections,
      stats,
      results,
      generatedAt: new Date()
    });

    fs.writeFileSync(reportPath, html, 'utf8');

    // Copy assets
    await this.copyAssets();

    // Generate JSON data for interactive features
    await this.generateJSONData(results);

    console.log(`📊 Visual regression report generated: ${reportPath}`);
    return reportPath;
  }

  /**
   * Group results based on configuration
   */
  private groupResults(results: VisualComparisonResult[]): ReportSection[] {
    const groups: { [key: string]: VisualComparisonResult[] } = {};

    results.forEach(result => {
      let groupKey: string;
      
      switch (this.config.groupBy) {
        case 'browser':
          groupKey = result.browser;
          break;
        case 'viewport':
          groupKey = `${result.viewport.width}x${result.viewport.height}`;
          break;
        case 'status':
          groupKey = result.passed ? 'Passed' : 'Failed';
          break;
        default: // 'suite'
          groupKey = this.extractSuiteName(result.testName);
      }

      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(result);
    });

    return Object.entries(groups).map(([title, results]) => ({
      title: this.formatGroupTitle(title),
      results: results.sort((a, b) => a.testName.localeCompare(b.testName))
    }));
  }

  /**
   * Extract suite name from test name
   */
  private extractSuiteName(testName: string): string {
    const parts = testName.split('-');
    return parts.slice(0, -3).join('-'); // Remove browser and viewport parts
  }

  /**
   * Format group title for display
   */
  private formatGroupTitle(title: string): string {
    return title
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  /**
   * Calculate statistics from results
   */
  private calculateStats(results: VisualComparisonResult[]) {
    const total = results.length;
    const passed = results.filter(r => r.passed).length;
    const failed = total - passed;
    const passRate = total > 0 ? (passed / total) * 100 : 0;

    const browserStats = this.groupBy(results, 'browser');
    const viewportStats = this.groupBy(results, 'viewport');
    const suiteStats = this.groupBy(results, 'suite');

    return {
      total,
      passed,
      failed,
      passRate,
      browserStats,
      viewportStats,
      suiteStats,
      averageDifference: this.calculateAverageDifference(results.filter(r => !r.passed)),
      mostProblematicTests: this.findMostProblematicTests(results, 5)
    };
  }

  /**
   * Group results by specified criteria
   */
  private groupBy(results: VisualComparisonResult[], criteria: 'browser' | 'viewport' | 'suite') {
    const groups: { [key: string]: { passed: number; failed: number; total: number } } = {};

    results.forEach(result => {
      let key: string;
      switch (criteria) {
        case 'browser':
          key = result.browser;
          break;
        case 'viewport':
          key = `${result.viewport.width}×${result.viewport.height}`;
          break;
        case 'suite':
          key = this.extractSuiteName(result.testName);
          break;
      }

      if (!groups[key]) {
        groups[key] = { passed: 0, failed: 0, total: 0 };
      }

      groups[key].total++;
      if (result.passed) {
        groups[key].passed++;
      } else {
        groups[key].failed++;
      }
    });

    return groups;
  }

  /**
   * Calculate average difference percentage for failed tests
   */
  private calculateAverageDifference(failedResults: VisualComparisonResult[]): number {
    if (failedResults.length === 0) return 0;
    
    const totalDifference = failedResults.reduce((sum, result) => 
      sum + result.difference.percentageDifference, 0
    );
    
    return totalDifference / failedResults.length;
  }

  /**
   * Find most problematic tests (highest differences)
   */
  private findMostProblematicTests(results: VisualComparisonResult[], count: number) {
    return results
      .filter(r => !r.passed)
      .sort((a, b) => b.difference.percentageDifference - a.difference.percentageDifference)
      .slice(0, count);
  }

  /**
   * Generate HTML report
   */
  private generateHTML(data: {
    title: string;
    sections: ReportSection[];
    stats: any;
    results: VisualComparisonResult[];
    generatedAt: Date;
  }): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.title}</title>
    <style>${this.getCSS()}</style>
</head>
<body class="${this.config.theme}">
    <div class="container">
        ${this.generateHeader(data.title, data.stats, data.generatedAt)}
        ${this.generateStatsSection(data.stats)}
        ${this.generateNavigationTabs(data.sections)}
        ${this.generateSectionsContent(data.sections)}
        ${this.generateFooter()}
    </div>
    
    <script>${this.getJavaScript()}</script>
</body>
</html>`;
  }

  /**
   * Generate report header
   */
  private generateHeader(title: string, stats: any, generatedAt: Date): string {
    return `
    <header class="report-header">
        <div class="header-content">
            <div class="header-left">
                <h1 class="report-title">${title}</h1>
                <p class="report-subtitle">HeartConnect Visual Regression Testing</p>
            </div>
            <div class="header-right">
                <div class="header-stats">
                    <div class="stat-item">
                        <span class="stat-value ${stats.passRate >= 95 ? 'success' : stats.passRate >= 80 ? 'warning' : 'error'}">${stats.passRate.toFixed(1)}%</span>
                        <span class="stat-label">Pass Rate</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-value">${stats.total}</span>
                        <span class="stat-label">Total Tests</span>
                    </div>
                </div>
            </div>
        </div>
        <div class="progress-bar">
            <div class="progress-fill" style="width: ${stats.passRate}%"></div>
        </div>
        <div class="header-meta">
            <span>Generated: ${generatedAt.toLocaleString()}</span>
            <span>•</span>
            <span>Passed: ${stats.passed}</span>
            <span>•</span>
            <span>Failed: ${stats.failed}</span>
        </div>
    </header>`;
  }

  /**
   * Generate statistics section
   */
  private generateStatsSection(stats: any): string {
    return `
    <section class="stats-section">
        <div class="stats-grid">
            <div class="stats-card">
                <h3>Browser Coverage</h3>
                <div class="browser-stats">
                    ${Object.entries(stats.browserStats).map(([browser, data]: [string, any]) => `
                    <div class="browser-stat">
                        <div class="browser-icon">${this.getBrowserIcon(browser)}</div>
                        <div class="browser-info">
                            <span class="browser-name">${browser}</span>
                            <span class="browser-results">${data.passed}/${data.total}</span>
                        </div>
                        <div class="browser-bar">
                            <div class="browser-bar-fill" style="width: ${(data.passed / data.total) * 100}%"></div>
                        </div>
                    </div>
                    `).join('')}
                </div>
            </div>

            <div class="stats-card">
                <h3>Viewport Coverage</h3>
                <div class="viewport-stats">
                    ${Object.entries(stats.viewportStats).map(([viewport, data]: [string, any]) => `
                    <div class="viewport-stat">
                        <span class="viewport-name">${viewport}</span>
                        <span class="viewport-results">${data.passed}/${data.total}</span>
                        <div class="viewport-bar">
                            <div class="viewport-bar-fill" style="width: ${(data.passed / data.total) * 100}%"></div>
                        </div>
                    </div>
                    `).join('')}
                </div>
            </div>

            <div class="stats-card">
                <h3>Test Suites</h3>
                <div class="suite-stats">
                    ${Object.entries(stats.suiteStats).map(([suite, data]: [string, any]) => `
                    <div class="suite-stat">
                        <span class="suite-name">${this.formatGroupTitle(suite)}</span>
                        <span class="suite-results">${data.passed}/${data.total}</span>
                        <div class="suite-bar">
                            <div class="suite-bar-fill" style="width: ${(data.passed / data.total) * 100}%"></div>
                        </div>
                    </div>
                    `).join('')}
                </div>
            </div>

            ${stats.mostProblematicTests.length > 0 ? `
            <div class="stats-card">
                <h3>Most Problematic Tests</h3>
                <div class="problematic-tests">
                    ${stats.mostProblematicTests.map((test: VisualComparisonResult) => `
                    <div class="problematic-test">
                        <span class="test-name">${test.testName.split('-').slice(-3, -2)[0]}</span>
                        <span class="test-difference">${test.difference.percentageDifference.toFixed(2)}%</span>
                    </div>
                    `).join('')}
                </div>
            </div>
            ` : ''}
        </div>
    </section>`;
  }

  /**
   * Generate navigation tabs
   */
  private generateNavigationTabs(sections: ReportSection[]): string {
    return `
    <nav class="report-nav">
        <div class="nav-tabs">
            <button class="nav-tab active" data-section="all">All Results</button>
            ${sections.map(section => `
            <button class="nav-tab" data-section="${this.slugify(section.title)}">${section.title}</button>
            `).join('')}
        </div>
        <div class="nav-filters">
            <select class="filter-select" data-filter="status">
                <option value="">All Status</option>
                <option value="passed">Passed Only</option>
                <option value="failed">Failed Only</option>
            </select>
            <select class="filter-select" data-filter="browser">
                <option value="">All Browsers</option>
                <option value="chromium">Chromium</option>
                <option value="firefox">Firefox</option>
                <option value="webkit">WebKit</option>
            </select>
            <input type="search" class="search-input" placeholder="Search tests..." />
        </div>
    </nav>`;
  }

  /**
   * Generate sections content
   */
  private generateSectionsContent(sections: ReportSection[]): string {
    return `
    <main class="report-content">
        ${sections.map(section => `
        <section class="results-section" data-section="${this.slugify(section.title)}">
            <div class="section-header">
                <h2 class="section-title">${section.title}</h2>
                <div class="section-stats">
                    <span class="stat-badge success">${section.results.filter(r => r.passed).length} Passed</span>
                    <span class="stat-badge error">${section.results.filter(r => !r.passed).length} Failed</span>
                </div>
            </div>
            
            <div class="results-grid">
                ${section.results.map(result => this.generateResultCard(result)).join('')}
            </div>
        </section>
        `).join('')}
    </main>`;
  }

  /**
   * Generate individual result card
   */
  private generateResultCard(result: VisualComparisonResult): string {
    const relativeBaseline = path.relative(this.config.outputDir, result.baselinePath);
    const relativeCurrent = path.relative(this.config.outputDir, result.currentPath);
    const relativeDiff = result.difference.diffImagePath 
      ? path.relative(this.config.outputDir, result.difference.diffImagePath)
      : null;

    return `
    <div class="result-card ${result.passed ? 'passed' : 'failed'}" 
         data-test="${result.testName}" 
         data-browser="${result.browser}"
         data-status="${result.passed ? 'passed' : 'failed'}">
        
        <div class="card-header">
            <div class="card-title">
                <h3>${this.getDisplayName(result.testName)}</h3>
                <div class="card-meta">
                    <span class="browser-badge">${result.browser}</span>
                    <span class="viewport-badge">${result.viewport.width}×${result.viewport.height}</span>
                    <span class="status-badge ${result.passed ? 'passed' : 'failed'}">
                        ${result.passed ? '✓ PASSED' : '✗ FAILED'}
                    </span>
                </div>
            </div>
            ${!result.passed ? `
            <div class="difference-info">
                <span class="difference-percent ${this.getDifferenceClass(result.difference.percentageDifference)}">
                    ${result.difference.percentageDifference.toFixed(2)}%
                </span>
                <span class="difference-pixels">
                    ${result.difference.pixelDifference.toLocaleString()} pixels
                </span>
            </div>
            ` : ''}
        </div>

        ${this.config.interactive ? `
        <div class="image-comparison">
            <div class="image-tabs">
                <button class="image-tab active" data-image="baseline">Baseline</button>
                <button class="image-tab" data-image="current">Current</button>
                ${relativeDiff ? '<button class="image-tab" data-image="diff">Difference</button>' : ''}
            </div>
            
            <div class="image-container">
                <div class="image-viewer active" data-image="baseline">
                    ${fs.existsSync(result.baselinePath) ? 
                      `<img src="${relativeBaseline}" alt="Baseline" class="comparison-image" />` :
                      '<div class="no-image">No baseline image</div>'
                    }
                </div>
                <div class="image-viewer" data-image="current">
                    <img src="${relativeCurrent}" alt="Current" class="comparison-image" />
                </div>
                ${relativeDiff ? `
                <div class="image-viewer" data-image="diff">
                    <img src="${relativeDiff}" alt="Difference" class="comparison-image" />
                </div>
                ` : ''}
            </div>
            
            <div class="image-controls">
                <button class="control-btn" data-action="zoom-in">🔍+</button>
                <button class="control-btn" data-action="zoom-out">🔍-</button>
                <button class="control-btn" data-action="reset">⟲</button>
                <button class="control-btn" data-action="fullscreen">⛶</button>
            </div>
        </div>
        ` : ''}

        <div class="card-footer">
            <div class="test-info">
                <span class="test-timestamp">${new Date(result.timestamp).toLocaleString()}</span>
                <span class="regions-count">${result.difference.regions.length} regions</span>
            </div>
            <div class="card-actions">
                <button class="action-btn" onclick="showDetails('${result.testName}')">Details</button>
                ${!result.passed ? '<button class="action-btn" onclick="acceptBaseline(\'' + result.testName + '\')">Accept</button>' : ''}
            </div>
        </div>
    </div>`;
  }

  /**
   * Get display name for test
   */
  private getDisplayName(testName: string): string {
    const parts = testName.split('-');
    return parts.slice(0, -3).join(' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  /**
   * Get CSS class for difference percentage
   */
  private getDifferenceClass(percentage: number): string {
    if (percentage > 10) return 'high';
    if (percentage > 5) return 'medium';
    if (percentage > 1) return 'low';
    return 'minimal';
  }

  /**
   * Get browser icon
   */
  private getBrowserIcon(browser: string): string {
    const icons = {
      chromium: '🌐',
      firefox: '🦊',
      webkit: '🧭'
    };
    return icons[browser as keyof typeof icons] || '🌐';
  }

  /**
   * Generate footer
   */
  private generateFooter(): string {
    return `
    <footer class="report-footer">
        <div class="footer-content">
            <div class="footer-left">
                <p>HeartConnect Visual Regression Testing Suite</p>
                <p>Powered by Playwright and Production Validation</p>
            </div>
            <div class="footer-right">
                <button class="footer-btn" onclick="exportReport()">Export JSON</button>
                <button class="footer-btn" onclick="printReport()">Print Report</button>
            </div>
        </div>
    </footer>`;
  }

  /**
   * Slugify string for IDs
   */
  private slugify(text: string): string {
    return text.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  }

  /**
   * Copy static assets
   */
  private async copyAssets(): Promise<void> {
    // Copy any required static assets (images, icons, etc.)
    // This would copy from a templates directory if it exists
  }

  /**
   * Generate JSON data for interactive features
   */
  private async generateJSONData(results: VisualComparisonResult[]): Promise<void> {
    const jsonPath = path.join(this.config.outputDir, 'report-data.json');
    const data = {
      results,
      metadata: {
        generatedAt: new Date().toISOString(),
        totalTests: results.length,
        passedTests: results.filter(r => r.passed).length,
        failedTests: results.filter(r => !r.passed).length
      }
    };
    
    fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2), 'utf8');
  }

  /**
   * Get CSS styles
   */
  private getCSS(): string {
    return `
      /* Reset and base styles */
      * { margin: 0; padding: 0; box-sizing: border-box; }
      
      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        line-height: 1.6;
        color: #333;
        background: #f5f7fa;
      }
      
      .container { max-width: 1400px; margin: 0 auto; background: white; box-shadow: 0 0 20px rgba(0,0,0,0.1); }
      
      /* Header styles */
      .report-header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 2rem;
      }
      
      .header-content { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; }
      .report-title { font-size: 2.5rem; font-weight: 300; margin-bottom: 0.5rem; }
      .report-subtitle { opacity: 0.9; font-size: 1.1rem; }
      
      .header-stats { display: flex; gap: 2rem; }
      .stat-item { text-align: center; }
      .stat-value { display: block; font-size: 2rem; font-weight: bold; }
      .stat-value.success { color: #4ade80; }
      .stat-value.warning { color: #fbbf24; }
      .stat-value.error { color: #f87171; }
      .stat-label { font-size: 0.9rem; opacity: 0.8; }
      
      .progress-bar { width: 100%; height: 6px; background: rgba(255,255,255,0.2); border-radius: 3px; overflow: hidden; margin: 1rem 0; }
      .progress-fill { height: 100%; background: rgba(255,255,255,0.8); transition: width 2s ease; }
      
      .header-meta { display: flex; gap: 1rem; font-size: 0.9rem; opacity: 0.8; }
      
      /* Stats section */
      .stats-section { padding: 2rem; background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
      .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; }
      .stats-card { background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
      .stats-card h3 { margin-bottom: 1rem; color: #374151; font-size: 1.1rem; }
      
      /* Navigation */
      .report-nav { padding: 1rem 2rem; background: white; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; }
      .nav-tabs { display: flex; gap: 0.5rem; }
      .nav-tab { padding: 0.5rem 1rem; border: none; background: #f1f5f9; border-radius: 4px; cursor: pointer; transition: background 0.2s; }
      .nav-tab.active { background: #3b82f6; color: white; }
      .nav-tab:hover { background: #e2e8f0; }
      .nav-tab.active:hover { background: #2563eb; }
      
      .nav-filters { display: flex; gap: 1rem; align-items: center; }
      .filter-select, .search-input { padding: 0.5rem; border: 1px solid #d1d5db; border-radius: 4px; }
      
      /* Results grid */
      .report-content { padding: 2rem; }
      .results-section { margin-bottom: 3rem; }
      .results-section[style*="none"] { display: none; }
      .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
      .section-title { color: #374151; font-size: 1.5rem; }
      .section-stats { display: flex; gap: 0.5rem; }
      .stat-badge { padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.8rem; font-weight: 500; }
      .stat-badge.success { background: #dcfce7; color: #166534; }
      .stat-badge.error { background: #fef2f2; color: #dc2626; }
      
      .results-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(400px, 1fr)); gap: 1.5rem; }
      
      /* Result cards */
      .result-card { background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); overflow: hidden; transition: transform 0.2s; }
      .result-card:hover { transform: translateY(-2px); }
      .result-card.failed { border-left: 4px solid #ef4444; }
      .result-card.passed { border-left: 4px solid #10b981; }
      
      .card-header { padding: 1rem; border-bottom: 1px solid #f1f5f9; }
      .card-title h3 { font-size: 1rem; margin-bottom: 0.5rem; }
      .card-meta { display: flex; gap: 0.5rem; flex-wrap: wrap; }
      .browser-badge, .viewport-badge, .status-badge { padding: 0.15rem 0.5rem; border-radius: 4px; font-size: 0.8rem; }
      .browser-badge { background: #e0f2fe; color: #0369a1; }
      .viewport-badge { background: #f0fdf4; color: #166534; }
      .status-badge.passed { background: #dcfce7; color: #166534; }
      .status-badge.failed { background: #fef2f2; color: #dc2626; }
      
      .difference-info { margin-top: 0.5rem; }
      .difference-percent.high { color: #dc2626; font-weight: bold; }
      .difference-percent.medium { color: #ea580c; font-weight: bold; }
      .difference-percent.low { color: #ca8a04; }
      .difference-percent.minimal { color: #65a30d; }
      
      /* Image comparison */
      .image-comparison { padding: 1rem; }
      .image-tabs { display: flex; border-bottom: 1px solid #e5e7eb; margin-bottom: 1rem; }
      .image-tab { padding: 0.5rem 1rem; border: none; background: none; cursor: pointer; border-bottom: 2px solid transparent; }
      .image-tab.active { border-bottom-color: #3b82f6; color: #3b82f6; }
      
      .image-container { position: relative; min-height: 200px; border: 1px solid #e5e7eb; border-radius: 4px; overflow: hidden; }
      .image-viewer { display: none; width: 100%; height: 100%; }
      .image-viewer.active { display: block; }
      .comparison-image { width: 100%; height: auto; display: block; }
      .no-image { display: flex; align-items: center; justify-content: center; height: 200px; color: #6b7280; }
      
      .image-controls { display: flex; gap: 0.5rem; margin-top: 1rem; justify-content: center; }
      .control-btn { padding: 0.5rem; border: 1px solid #d1d5db; background: white; border-radius: 4px; cursor: pointer; }
      .control-btn:hover { background: #f9fafb; }
      
      /* Card footer */
      .card-footer { padding: 1rem; background: #f9fafb; display: flex; justify-content: space-between; align-items: center; }
      .test-info { display: flex; gap: 1rem; font-size: 0.9rem; color: #6b7280; }
      .card-actions { display: flex; gap: 0.5rem; }
      .action-btn { padding: 0.5rem 1rem; border: 1px solid #d1d5db; background: white; border-radius: 4px; cursor: pointer; font-size: 0.9rem; }
      .action-btn:hover { background: #f9fafb; }
      
      /* Footer */
      .report-footer { padding: 2rem; background: #f8fafc; border-top: 1px solid #e2e8f0; }
      .footer-content { display: flex; justify-content: space-between; align-items: center; }
      .footer-left p { margin: 0; color: #6b7280; }
      .footer-right { display: flex; gap: 1rem; }
      .footer-btn { padding: 0.5rem 1rem; border: 1px solid #d1d5db; background: white; border-radius: 4px; cursor: pointer; }
      .footer-btn:hover { background: #f9fafb; }
      
      /* Responsive */
      @media (max-width: 768px) {
        .results-grid { grid-template-columns: 1fr; }
        .header-content { flex-direction: column; }
        .report-nav { flex-direction: column; gap: 1rem; }
        .nav-filters { flex-wrap: wrap; }
      }
    `;
  }

  /**
   * Get JavaScript for interactive features
   */
  private getJavaScript(): string {
    return `
      // Tab switching
      document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
          document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
          e.target.classList.add('active');
          
          const section = e.target.dataset.section;
          document.querySelectorAll('.results-section').forEach(s => {
            if (section === 'all' || s.dataset.section === section) {
              s.style.display = 'block';
            } else {
              s.style.display = 'none';
            }
          });
        });
      });
      
      // Filtering
      document.querySelectorAll('.filter-select').forEach(select => {
        select.addEventListener('change', applyFilters);
      });
      
      document.querySelector('.search-input').addEventListener('input', applyFilters);
      
      function applyFilters() {
        const statusFilter = document.querySelector('[data-filter="status"]').value;
        const browserFilter = document.querySelector('[data-filter="browser"]').value;
        const searchTerm = document.querySelector('.search-input').value.toLowerCase();
        
        document.querySelectorAll('.result-card').forEach(card => {
          const status = card.dataset.status;
          const browser = card.dataset.browser;
          const testName = card.dataset.test.toLowerCase();
          
          const statusMatch = !statusFilter || status === statusFilter;
          const browserMatch = !browserFilter || browser === browserFilter;
          const searchMatch = !searchTerm || testName.includes(searchTerm);
          
          if (statusMatch && browserMatch && searchMatch) {
            card.style.display = 'block';
          } else {
            card.style.display = 'none';
          }
        });
      }
      
      // Image comparison
      document.querySelectorAll('.image-tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
          const container = e.target.closest('.image-comparison');
          const imageType = e.target.dataset.image;
          
          container.querySelectorAll('.image-tab').forEach(t => t.classList.remove('active'));
          e.target.classList.add('active');
          
          container.querySelectorAll('.image-viewer').forEach(v => v.classList.remove('active'));
          container.querySelector(\`[data-image="\${imageType}"]\`).classList.add('active');
        });
      });
      
      // Image controls
      document.querySelectorAll('.control-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const action = e.target.dataset.action;
          const container = e.target.closest('.image-comparison');
          const activeImage = container.querySelector('.image-viewer.active .comparison-image');
          
          if (!activeImage) return;
          
          let currentScale = activeImage.style.transform.match(/scale\\(([^)]+)\\)/);
          currentScale = currentScale ? parseFloat(currentScale[1]) : 1;
          
          switch (action) {
            case 'zoom-in':
              activeImage.style.transform = \`scale(\${currentScale * 1.2})\`;
              break;
            case 'zoom-out':
              activeImage.style.transform = \`scale(\${currentScale / 1.2})\`;
              break;
            case 'reset':
              activeImage.style.transform = 'scale(1)';
              break;
            case 'fullscreen':
              activeImage.requestFullscreen?.();
              break;
          }
        });
      });
      
      // Global functions
      function showDetails(testName) {
        alert('Details for: ' + testName);
      }
      
      function acceptBaseline(testName) {
        if (confirm('Accept current image as new baseline for: ' + testName + '?')) {
          // This would trigger a server-side action in a real implementation
          alert('Baseline accepted (mock)');
        }
      }
      
      function exportReport() {
        const data = {
          exportedAt: new Date().toISOString(),
          results: Array.from(document.querySelectorAll('.result-card')).map(card => ({
            testName: card.dataset.test,
            status: card.dataset.status,
            browser: card.dataset.browser
          }))
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'visual-regression-report.json';
        a.click();
      }
      
      function printReport() {
        window.print();
      }
    `;
  }
}