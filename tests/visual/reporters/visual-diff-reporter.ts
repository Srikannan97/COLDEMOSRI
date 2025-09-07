/**
 * Custom Visual Diff Reporter for HeartConnect
 * Generates detailed visual regression reports with diff highlighting
 */

import type { FullConfig, FullResult, Reporter, Suite, TestCase, TestResult } from '@playwright/test/reporter';
import fs from 'fs/promises';
import path from 'path';

interface VisualTestResult {
  testName: string;
  projectName: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  screenshotPath?: string;
  diffPath?: string;
  expectedPath?: string;
  actualPath?: string;
  error?: string;
  visualDifferences: number;
  pixelDifference: number;
  threshold: number;
}

interface CategoryStats {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  visualDiffs: number;
}

class VisualDiffReporter implements Reporter {
  private results: VisualTestResult[] = [];
  private outputDir: string;
  private startTime: number = 0;

  constructor(options: { outputDir?: string } = {}) {
    this.outputDir = options.outputDir || './test-results/visual-reports';
  }

  onBegin(config: FullConfig, suite: Suite) {
    this.startTime = Date.now();
    console.log('\n🎨 Starting Visual Regression Testing...');
    console.log(`📊 Running ${suite.allTests().length} visual tests across ${config.projects.length} browsers\n`);
  }

  onTestEnd(test: TestCase, result: TestResult) {
    const visualResult: VisualTestResult = {
      testName: test.title,
      projectName: test.parent.project()?.name || 'unknown',
      status: result.status,
      duration: result.duration,
      visualDifferences: 0,
      pixelDifference: 0,
      threshold: 0
    };

    // Extract visual diff information from attachments
    if (result.attachments) {
      for (const attachment of result.attachments) {
        switch (attachment.name) {
          case 'screenshot':
            visualResult.screenshotPath = attachment.path;
            break;
          case 'expected':
            visualResult.expectedPath = attachment.path;
            break;
          case 'actual':
            visualResult.actualPath = attachment.path;
            break;
          case 'diff':
            visualResult.diffPath = attachment.path;
            break;
        }
      }
    }

    // Extract visual difference metrics from error message
    if (result.error?.message) {
      visualResult.error = result.error.message;
      
      // Parse pixel differences from error message
      const pixelMatch = result.error.message.match(/(\d+) pixels/);
      if (pixelMatch) {
        visualResult.pixelDifference = parseInt(pixelMatch[1]);
      }

      // Parse threshold from error message
      const thresholdMatch = result.error.message.match(/threshold (\d+\.?\d*)/);
      if (thresholdMatch) {
        visualResult.threshold = parseFloat(thresholdMatch[1]);
      }

      // Count visual differences
      if (result.error.message.includes('screenshot') && result.status === 'failed') {
        visualResult.visualDifferences = 1;
      }
    }

    this.results.push(visualResult);

    // Log test result with visual context
    const statusIcon = result.status === 'passed' ? '✅' : 
                      result.status === 'failed' ? '❌' : '⏭️';
    const duration = `${result.duration}ms`;
    const project = `[${visualResult.projectName}]`;
    
    console.log(`${statusIcon} ${project} ${test.title} (${duration})`);
    
    if (visualResult.pixelDifference > 0) {
      console.log(`   📸 Visual diff: ${visualResult.pixelDifference} pixels`);
    }
  }

  async onEnd(result: FullResult) {
    const duration = Date.now() - this.startTime;
    
    console.log('\n📊 Visual Regression Testing Summary:');
    console.log(`⏱️  Total duration: ${duration}ms`);
    console.log(`📈 Total tests: ${this.results.length}`);
    console.log(`✅ Passed: ${this.results.filter(r => r.status === 'passed').length}`);
    console.log(`❌ Failed: ${this.results.filter(r => r.status === 'failed').length}`);
    console.log(`⏭️  Skipped: ${this.results.filter(r => r.status === 'skipped').length}`);
    console.log(`👁️  Visual differences: ${this.results.filter(r => r.visualDifferences > 0).length}`);

    await this.generateDetailedReport();
    await this.generateHtmlReport();
    await this.generateCsvReport();
    
    console.log(`\n📁 Detailed reports generated in: ${this.outputDir}`);
  }

  private async generateDetailedReport() {
    await fs.mkdir(this.outputDir, { recursive: true });

    const categoryStats = this.calculateCategoryStats();
    const browserStats = this.calculateBrowserStats();
    
    const report = {
      summary: {
        timestamp: new Date().toISOString(),
        totalTests: this.results.length,
        passed: this.results.filter(r => r.status === 'passed').length,
        failed: this.results.filter(r => r.status === 'failed').length,
        skipped: this.results.filter(r => r.status === 'skipped').length,
        visualDifferences: this.results.filter(r => r.visualDifferences > 0).length,
        totalDuration: this.results.reduce((sum, r) => sum + r.duration, 0),
        averageDuration: this.results.reduce((sum, r) => sum + r.duration, 0) / this.results.length
      },
      categoryBreakdown: categoryStats,
      browserBreakdown: browserStats,
      failedTests: this.results.filter(r => r.status === 'failed'),
      visualDifferences: this.results.filter(r => r.visualDifferences > 0),
      results: this.results
    };

    await fs.writeFile(
      path.join(this.outputDir, 'visual-regression-detailed.json'),
      JSON.stringify(report, null, 2)
    );
  }

  private async generateHtmlReport() {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HeartConnect Visual Regression Report</title>
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            margin: 0; 
            padding: 20px; 
            background: #f5f5f5; 
        }
        .container { max-width: 1200px; margin: 0 auto; }
        .header { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
            color: white; 
            padding: 30px; 
            border-radius: 10px; 
            margin-bottom: 30px; 
        }
        .stats { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
            gap: 20px; 
            margin-bottom: 30px; 
        }
        .stat-card { 
            background: white; 
            padding: 20px; 
            border-radius: 10px; 
            box-shadow: 0 2px 10px rgba(0,0,0,0.1); 
        }
        .stat-number { font-size: 2em; font-weight: bold; margin-bottom: 5px; }
        .stat-label { color: #666; }
        .test-results { background: white; border-radius: 10px; overflow: hidden; }
        .test-result { 
            padding: 15px 20px; 
            border-bottom: 1px solid #eee; 
            display: flex; 
            justify-content: space-between; 
            align-items: center; 
        }
        .test-result:last-child { border-bottom: none; }
        .test-result.passed { border-left: 4px solid #4CAF50; }
        .test-result.failed { border-left: 4px solid #f44336; }
        .test-result.skipped { border-left: 4px solid #ff9800; }
        .test-name { font-weight: 500; }
        .test-project { color: #666; font-size: 0.9em; }
        .test-duration { color: #999; font-size: 0.9em; }
        .visual-diff { 
            background: #ffebee; 
            color: #c62828; 
            padding: 4px 8px; 
            border-radius: 4px; 
            font-size: 0.8em; 
        }
        .diff-images { 
            display: grid; 
            grid-template-columns: 1fr 1fr 1fr; 
            gap: 10px; 
            margin-top: 10px; 
        }
        .diff-image { text-align: center; }
        .diff-image img { max-width: 100%; height: auto; border-radius: 5px; }
        .diff-image label { font-size: 0.8em; color: #666; }
        .error-details { 
            background: #ffebee; 
            padding: 10px; 
            border-radius: 5px; 
            margin-top: 10px; 
            font-family: monospace; 
            font-size: 0.8em; 
        }
        .filter-buttons { 
            margin-bottom: 20px; 
            display: flex; 
            gap: 10px; 
        }
        .filter-btn { 
            padding: 8px 16px; 
            border: 1px solid #ddd; 
            background: white; 
            border-radius: 5px; 
            cursor: pointer; 
        }
        .filter-btn.active { background: #667eea; color: white; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎨 HeartConnect Visual Regression Report</h1>
            <p>Generated on ${new Date().toLocaleString()}</p>
        </div>

        <div class="stats">
            <div class="stat-card">
                <div class="stat-number">${this.results.length}</div>
                <div class="stat-label">Total Tests</div>
            </div>
            <div class="stat-card">
                <div class="stat-number" style="color: #4CAF50">${this.results.filter(r => r.status === 'passed').length}</div>
                <div class="stat-label">Passed</div>
            </div>
            <div class="stat-card">
                <div class="stat-number" style="color: #f44336">${this.results.filter(r => r.status === 'failed').length}</div>
                <div class="stat-label">Failed</div>
            </div>
            <div class="stat-card">
                <div class="stat-number" style="color: #ff9800">${this.results.filter(r => r.status === 'skipped').length}</div>
                <div class="stat-label">Skipped</div>
            </div>
            <div class="stat-card">
                <div class="stat-number" style="color: #9c27b0">${this.results.filter(r => r.visualDifferences > 0).length}</div>
                <div class="stat-label">Visual Diffs</div>
            </div>
        </div>

        <div class="filter-buttons">
            <button class="filter-btn active" onclick="filterResults('all')">All</button>
            <button class="filter-btn" onclick="filterResults('failed')">Failed Only</button>
            <button class="filter-btn" onclick="filterResults('visual-diff')">Visual Diffs Only</button>
        </div>

        <div class="test-results" id="test-results">
            ${this.results.map(result => this.generateTestResultHtml(result)).join('')}
        </div>
    </div>

    <script>
        function filterResults(filter) {
            const results = document.querySelectorAll('.test-result');
            const buttons = document.querySelectorAll('.filter-btn');
            
            buttons.forEach(btn => btn.classList.remove('active'));
            event.target.classList.add('active');
            
            results.forEach(result => {
                switch(filter) {
                    case 'all':
                        result.style.display = 'flex';
                        break;
                    case 'failed':
                        result.style.display = result.classList.contains('failed') ? 'flex' : 'none';
                        break;
                    case 'visual-diff':
                        result.style.display = result.querySelector('.visual-diff') ? 'flex' : 'none';
                        break;
                }
            });
        }
    </script>
</body>
</html>`;

    await fs.writeFile(path.join(this.outputDir, 'visual-regression-report.html'), html);
  }

  private generateTestResultHtml(result: VisualTestResult): string {
    const diffImages = this.generateDiffImagesHtml(result);
    const errorDetails = result.error ? `<div class="error-details">${result.error}</div>` : '';
    const visualDiffBadge = result.visualDifferences > 0 ? 
      `<span class="visual-diff">${result.pixelDifference} pixels diff</span>` : '';

    return `
        <div class="test-result ${result.status}">
            <div>
                <div class="test-name">${result.testName}</div>
                <div class="test-project">[${result.projectName}]</div>
                ${errorDetails}
                ${diffImages}
            </div>
            <div style="text-align: right;">
                <div class="test-duration">${result.duration}ms</div>
                ${visualDiffBadge}
            </div>
        </div>`;
  }

  private generateDiffImagesHtml(result: VisualTestResult): string {
    if (!result.expectedPath && !result.actualPath && !result.diffPath) {
      return '';
    }

    const images = [];
    if (result.expectedPath) {
      images.push(`<div class="diff-image"><label>Expected</label><img src="${result.expectedPath}" /></div>`);
    }
    if (result.actualPath) {
      images.push(`<div class="diff-image"><label>Actual</label><img src="${result.actualPath}" /></div>`);
    }
    if (result.diffPath) {
      images.push(`<div class="diff-image"><label>Difference</label><img src="${result.diffPath}" /></div>`);
    }

    return images.length > 0 ? `<div class="diff-images">${images.join('')}</div>` : '';
  }

  private async generateCsvReport() {
    const headers = ['Test Name', 'Project', 'Status', 'Duration (ms)', 'Visual Differences', 'Pixel Difference', 'Error'];
    const rows = this.results.map(result => [
      result.testName,
      result.projectName,
      result.status,
      result.duration.toString(),
      result.visualDifferences.toString(),
      result.pixelDifference.toString(),
      result.error || ''
    ]);

    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    
    await fs.writeFile(path.join(this.outputDir, 'visual-regression-results.csv'), csv);
  }

  private calculateCategoryStats(): Record<string, CategoryStats> {
    const categories = ['components', 'pages', 'responsive', 'themes', 'states', 'spiritual-analysis', 
                      'coach-dashboard', 'community', 'anonymous-messaging', 'ai-chatbot'];
    const stats: Record<string, CategoryStats> = {};

    categories.forEach(category => {
      const categoryResults = this.results.filter(r => 
        r.testName.toLowerCase().includes(category.replace('-', '')) ||
        r.testName.toLowerCase().includes(category)
      );

      stats[category] = {
        total: categoryResults.length,
        passed: categoryResults.filter(r => r.status === 'passed').length,
        failed: categoryResults.filter(r => r.status === 'failed').length,
        skipped: categoryResults.filter(r => r.status === 'skipped').length,
        visualDiffs: categoryResults.filter(r => r.visualDifferences > 0).length
      };
    });

    return stats;
  }

  private calculateBrowserStats(): Record<string, CategoryStats> {
    const browsers = ['chromium', 'firefox', 'webkit'];
    const stats: Record<string, CategoryStats> = {};

    browsers.forEach(browser => {
      const browserResults = this.results.filter(r => r.projectName.includes(browser));

      stats[browser] = {
        total: browserResults.length,
        passed: browserResults.filter(r => r.status === 'passed').length,
        failed: browserResults.filter(r => r.status === 'failed').length,
        skipped: browserResults.filter(r => r.status === 'skipped').length,
        visualDiffs: browserResults.filter(r => r.visualDifferences > 0).length
      };
    });

    return stats;
  }
}

export default VisualDiffReporter;