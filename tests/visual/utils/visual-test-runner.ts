/**
 * Visual Test Runner for HeartConnect
 * Orchestrates visual regression testing across all components and generates reports
 */

import { chromium, firefox, webkit, Browser, Page } from 'playwright';
import { VisualComparisonAnalyzer, VisualComparisonResult } from './visual-comparison-analyzer';
import fs from 'fs';
import path from 'path';

export interface TestConfiguration {
  browsers: ('chromium' | 'firefox' | 'webkit')[];
  viewports: { name: string; width: number; height: number }[];
  baseUrl: string;
  timeout: number;
  retries: number;
  parallel: boolean;
  generateReport: boolean;
  updateBaselines: boolean;
}

export interface TestSuite {
  name: string;
  tests: VisualTest[];
}

export interface VisualTest {
  name: string;
  url: string;
  selector?: string;
  setup?: (page: Page) => Promise<void>;
  interactions?: (page: Page) => Promise<void>;
  excludeRegions?: { x: number; y: number; width: number; height: number }[];
  threshold?: number;
}

export class VisualTestRunner {
  private config: TestConfiguration;
  private analyzer: VisualComparisonAnalyzer;
  private results: VisualComparisonResult[] = [];

  constructor(config: Partial<TestConfiguration> = {}) {
    this.config = {
      browsers: ['chromium', 'firefox', 'webkit'],
      viewports: [
        { name: 'mobile', width: 375, height: 667 },
        { name: 'tablet', width: 768, height: 1024 },
        { name: 'desktop', width: 1280, height: 720 },
        { name: 'large', width: 1920, height: 1080 }
      ],
      baseUrl: 'http://localhost:5173',
      timeout: 30000,
      retries: 1,
      parallel: true,
      generateReport: true,
      updateBaselines: false,
      ...config
    };

    this.analyzer = new VisualComparisonAnalyzer();
  }

  /**
   * Run comprehensive visual regression tests
   */
  async runFullSuite(): Promise<VisualComparisonResult[]> {
    console.log('🚀 Starting HeartConnect Visual Regression Testing Suite');
    console.log(`Testing ${this.config.browsers.length} browsers across ${this.config.viewports.length} viewports`);

    const testSuites = await this.loadTestSuites();
    
    if (this.config.parallel) {
      await this.runTestsInParallel(testSuites);
    } else {
      await this.runTestsSequentially(testSuites);
    }

    if (this.config.generateReport) {
      const reportPath = await this.generateComprehensiveReport();
      console.log(`📊 Visual regression report generated: ${reportPath}`);
    }

    const passedTests = this.results.filter(r => r.passed).length;
    const totalTests = this.results.length;
    const passRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;

    console.log(`\n✅ Visual regression testing completed:`);
    console.log(`   Total tests: ${totalTests}`);
    console.log(`   Passed: ${passedTests}`);
    console.log(`   Failed: ${totalTests - passedTests}`);
    console.log(`   Pass rate: ${passRate.toFixed(1)}%`);

    return this.results;
  }

  /**
   * Load all test suites
   */
  private async loadTestSuites(): Promise<TestSuite[]> {
    return [
      // Core Pages Test Suite
      {
        name: 'Core Pages',
        tests: [
          {
            name: 'homepage',
            url: '/',
            setup: async (page) => {
              await page.goto('/');
              await page.waitForLoadState('networkidle');
            }
          },
          {
            name: 'login-page',
            url: '/login',
            setup: async (page) => {
              await page.goto('/login');
              await page.waitForLoadState('networkidle');
            }
          },
          {
            name: 'registration-page',
            url: '/register',
            setup: async (page) => {
              await page.goto('/register');
              await page.waitForLoadState('networkidle');
            }
          },
          {
            name: 'about-page',
            url: '/about',
            setup: async (page) => {
              await page.goto('/about');
              await page.waitForLoadState('networkidle');
            }
          }
        ]
      },

      // Dashboard Test Suite
      {
        name: 'Dashboard Components',
        tests: [
          {
            name: 'dashboard-overview',
            url: '/dashboard',
            setup: async (page) => {
              await this.mockAuthentication(page);
              await page.goto('/dashboard');
              await page.waitForLoadState('networkidle');
            }
          },
          {
            name: 'profile-page',
            url: '/profile',
            setup: async (page) => {
              await this.mockAuthentication(page);
              await page.goto('/profile');
              await page.waitForLoadState('networkidle');
            }
          },
          {
            name: 'compatibility-results',
            url: '/compatibility',
            setup: async (page) => {
              await this.mockAuthentication(page);
              await page.goto('/compatibility');
              await page.waitForLoadState('networkidle');
              await page.waitForTimeout(2000); // Allow results to load
            }
          }
        ]
      },

      // Spiritual Analysis Test Suite
      {
        name: 'Spiritual Analysis',
        tests: [
          {
            name: 'astrology-analysis',
            url: '/analysis/astrology',
            setup: async (page) => {
              await this.mockAuthentication(page);
              await this.mockSpiritualData(page);
              await page.goto('/analysis/astrology');
              await page.waitForLoadState('networkidle');
            }
          },
          {
            name: 'numerology-calculator',
            url: '/analysis/numerology',
            setup: async (page) => {
              await this.mockAuthentication(page);
              await page.goto('/analysis/numerology');
              await page.waitForLoadState('networkidle');
            }
          },
          {
            name: 'palmistry-upload',
            url: '/analysis/palmistry',
            setup: async (page) => {
              await this.mockAuthentication(page);
              await page.goto('/analysis/palmistry');
              await page.waitForLoadState('networkidle');
            }
          },
          {
            name: 'handwriting-analysis',
            url: '/analysis/handwriting',
            setup: async (page) => {
              await this.mockAuthentication(page);
              await page.goto('/analysis/handwriting');
              await page.waitForLoadState('networkidle');
            }
          }
        ]
      },

      // AI Features Test Suite
      {
        name: 'AI Features',
        tests: [
          {
            name: 'acharya-chatbot',
            url: '/acharya',
            setup: async (page) => {
              await this.mockAuthentication(page);
              await page.goto('/acharya');
              await page.waitForLoadState('networkidle');
              await page.waitForSelector('[data-testid="chat-interface"]', { timeout: 10000 });
            }
          },
          {
            name: 'ai-matchmaking',
            url: '/matchmaking',
            setup: async (page) => {
              await this.mockAuthentication(page);
              await page.goto('/matchmaking');
              await page.waitForLoadState('networkidle');
            }
          }
        ]
      },

      // Community Features Test Suite
      {
        name: 'Community Features',
        tests: [
          {
            name: 'community-forum',
            url: '/community',
            setup: async (page) => {
              await page.goto('/community');
              await page.waitForLoadState('networkidle');
            }
          },
          {
            name: 'workshops-page',
            url: '/workshops',
            setup: async (page) => {
              await page.goto('/workshops');
              await page.waitForLoadState('networkidle');
            }
          }
        ]
      },

      // Interactive States Test Suite
      {
        name: 'Interactive States',
        tests: [
          {
            name: 'modal-interactions',
            url: '/dashboard',
            setup: async (page) => {
              await this.mockAuthentication(page);
              await page.goto('/dashboard');
              await page.waitForLoadState('networkidle');
            },
            interactions: async (page) => {
              const modalTrigger = page.locator('[data-testid="create-pair-code"], button:has-text("Create")').first();
              if (await modalTrigger.isVisible()) {
                await modalTrigger.click();
                await page.waitForTimeout(500);
              }
            }
          },
          {
            name: 'form-validation-states',
            url: '/register',
            setup: async (page) => {
              await page.goto('/register');
              await page.waitForLoadState('networkidle');
            },
            interactions: async (page) => {
              const form = page.locator('form').first();
              const submitButton = form.locator('button[type="submit"]');
              if (await submitButton.isVisible()) {
                await submitButton.click();
                await page.waitForTimeout(500);
              }
            }
          }
        ]
      }
    ];
  }

  /**
   * Run tests in parallel across browsers and viewports
   */
  private async runTestsInParallel(testSuites: TestSuite[]): Promise<void> {
    const allTestPromises: Promise<void>[] = [];

    for (const browserName of this.config.browsers) {
      for (const viewport of this.config.viewports) {
        for (const testSuite of testSuites) {
          for (const test of testSuite.tests) {
            allTestPromises.push(
              this.runSingleTest(browserName, viewport, testSuite.name, test)
            );
          }
        }
      }
    }

    await Promise.allSettled(allTestPromises);
  }

  /**
   * Run tests sequentially
   */
  private async runTestsSequentially(testSuites: TestSuite[]): Promise<void> {
    for (const browserName of this.config.browsers) {
      for (const viewport of this.config.viewports) {
        for (const testSuite of testSuites) {
          for (const test of testSuite.tests) {
            await this.runSingleTest(browserName, viewport, testSuite.name, test);
          }
        }
      }
    }
  }

  /**
   * Run a single visual test
   */
  private async runSingleTest(
    browserName: string,
    viewport: { name: string; width: number; height: number },
    suiteName: string,
    test: VisualTest
  ): Promise<void> {
    let browser: Browser | null = null;
    let page: Page | null = null;

    try {
      // Launch browser
      browser = await this.launchBrowser(browserName);
      page = await browser.newPage();

      // Set viewport
      await page.setViewportSize({ width: viewport.width, height: viewport.height });

      // Set timeout
      page.setDefaultTimeout(this.config.timeout);

      // Disable animations for consistent screenshots
      await page.addInitScript(() => {
        const style = document.createElement('style');
        style.textContent = `
          *, *::before, *::after {
            animation-duration: 0s !important;
            animation-delay: 0s !important;
            transition-duration: 0s !important;
            transition-delay: 0s !important;
          }
        `;
        document.head.appendChild(style);
      });

      // Run test setup
      if (test.setup) {
        await test.setup(page);
      }

      // Run interactions if specified
      if (test.interactions) {
        await test.interactions(page);
      }

      // Generate test name
      const testName = `${suiteName.replace(/\s+/g, '-').toLowerCase()}-${test.name}-${browserName}-${viewport.name}`;

      // Take screenshot and compare
      const result = await this.analyzer.compareScreenshot(page, testName, {
        threshold: test.threshold || 0.1,
        ignoreRegions: test.excludeRegions || [],
        enableDiffHighlighting: true,
        generateReport: true
      });

      this.results.push(result);

      console.log(`${result.passed ? '✅' : '❌'} ${testName}: ${result.passed ? 'PASSED' : 'FAILED'}`);
      
      if (!result.passed) {
        console.log(`   Difference: ${result.difference.percentageDifference.toFixed(2)}% (${result.difference.pixelDifference} pixels)`);
      }

    } catch (error) {
      console.error(`❌ Error in test ${suiteName}-${test.name}-${browserName}-${viewport.name}:`, error);
    } finally {
      if (page) await page.close();
      if (browser) await browser.close();
    }
  }

  /**
   * Launch browser based on name
   */
  private async launchBrowser(browserName: string): Promise<Browser> {
    const launchOptions = {
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    };

    switch (browserName) {
      case 'chromium':
        return await chromium.launch(launchOptions);
      case 'firefox':
        return await firefox.launch(launchOptions);
      case 'webkit':
        return await webkit.launch(launchOptions);
      default:
        throw new Error(`Unsupported browser: ${browserName}`);
    }
  }

  /**
   * Mock authentication for protected routes
   */
  private async mockAuthentication(page: Page): Promise<void> {
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('supabase.auth.token', JSON.stringify({
        access_token: 'mock-token',
        user: {
          id: 'test-user-visual',
          email: 'visual-test@heartconnect.app',
          user_metadata: {
            full_name: 'Visual Test User'
          }
        }
      }));
    });
  }

  /**
   * Mock spiritual analysis data
   */
  private async mockSpiritualData(page: Page): Promise<void> {
    await page.addInitScript(() => {
      window.mockSpiritualData = {
        astrology: {
          sun_sign: 'Taurus',
          moon_sign: 'Cancer',
          rising_sign: 'Virgo',
          compatibility_score: 85
        },
        numerology: {
          life_path: 7,
          destiny: 3,
          soul_urge: 9,
          compatibility_score: 78
        },
        palmistry: {
          life_line: 'strong',
          heart_line: 'curved',
          compatibility_score: 82
        }
      };
    });
  }

  /**
   * Generate comprehensive HTML report
   */
  private async generateComprehensiveReport(): Promise<string> {
    const reportPath = path.join('test-results', 'visual-regression-comprehensive-report.html');
    
    // Ensure directory exists
    const reportDir = path.dirname(reportPath);
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    // Group results by test suite and browser
    const groupedResults = this.groupResults();
    
    const html = this.generateReportHTML(groupedResults);
    
    fs.writeFileSync(reportPath, html, 'utf8');
    
    // Also generate summary report
    await this.analyzer.generateSummaryReport(this.results);
    
    return reportPath;
  }

  /**
   * Group results by test suite and browser
   */
  private groupResults() {
    const grouped: { [key: string]: { [key: string]: VisualComparisonResult[] } } = {};
    
    for (const result of this.results) {
      const parts = result.testName.split('-');
      const suite = parts.slice(0, -3).join('-'); // Remove browser and viewport parts
      const browser = result.browser;
      
      if (!grouped[suite]) {
        grouped[suite] = {};
      }
      
      if (!grouped[suite][browser]) {
        grouped[suite][browser] = [];
      }
      
      grouped[suite][browser].push(result);
    }
    
    return grouped;
  }

  /**
   * Generate comprehensive HTML report
   */
  private generateReportHTML(groupedResults: { [key: string]: { [key: string]: VisualComparisonResult[] } }): string {
    const totalTests = this.results.length;
    const passedTests = this.results.filter(r => r.passed).length;
    const failedTests = totalTests - passedTests;
    const passRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HeartConnect Visual Regression Testing - Comprehensive Report</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        
        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: white;
            border-radius: 15px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px;
            text-align: center;
        }
        
        .header h1 {
            font-size: 3em;
            font-weight: 300;
            margin-bottom: 10px;
        }
        
        .header .subtitle {
            font-size: 1.2em;
            opacity: 0.9;
            margin-bottom: 30px;
        }
        
        .stats-container {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 30px;
            margin-top: 30px;
        }
        
        .stat-card {
            background: rgba(255,255,255,0.1);
            padding: 20px;
            border-radius: 10px;
            text-align: center;
            backdrop-filter: blur(10px);
        }
        
        .stat-number {
            font-size: 2.5em;
            font-weight: bold;
            margin-bottom: 5px;
        }
        
        .stat-label {
            font-size: 1.1em;
            opacity: 0.9;
        }
        
        .progress-bar {
            width: 100%;
            height: 10px;
            background: rgba(255,255,255,0.2);
            border-radius: 5px;
            margin: 20px 0;
            overflow: hidden;
        }
        
        .progress-fill {
            height: 100%;
            background: rgba(255,255,255,0.8);
            width: ${passRate}%;
            border-radius: 5px;
        }
        
        .content {
            padding: 40px;
        }
        
        .test-suite {
            margin-bottom: 50px;
            border: 1px solid #e0e0e0;
            border-radius: 10px;
            overflow: hidden;
        }
        
        .test-suite-header {
            background: #f8f9fa;
            padding: 20px;
            border-bottom: 1px solid #e0e0e0;
        }
        
        .test-suite-title {
            font-size: 1.5em;
            font-weight: bold;
            color: #333;
            margin-bottom: 10px;
        }
        
        .browser-results {
            padding: 20px;
        }
        
        .browser-section {
            margin-bottom: 30px;
        }
        
        .browser-header {
            font-size: 1.2em;
            font-weight: bold;
            color: #555;
            margin-bottom: 15px;
            padding-bottom: 10px;
            border-bottom: 2px solid #007bff;
        }
        
        .results-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
        }
        
        .result-card {
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            padding: 15px;
            background: white;
            box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        }
        
        .result-card.passed {
            border-left: 5px solid #28a745;
        }
        
        .result-card.failed {
            border-left: 5px solid #dc3545;
        }
        
        .result-header {
            display: flex;
            justify-content: between;
            align-items: center;
            margin-bottom: 10px;
        }
        
        .result-name {
            font-weight: bold;
            color: #333;
        }
        
        .result-status {
            padding: 4px 8px;
            border-radius: 15px;
            font-size: 0.8em;
            font-weight: bold;
            text-transform: uppercase;
        }
        
        .result-status.passed {
            background: #d4edda;
            color: #155724;
        }
        
        .result-status.failed {
            background: #f8d7da;
            color: #721c24;
        }
        
        .result-details {
            font-size: 0.9em;
            color: #666;
            line-height: 1.5;
        }
        
        .result-viewport {
            background: #e9ecef;
            padding: 2px 8px;
            border-radius: 10px;
            font-size: 0.8em;
            margin-right: 5px;
            display: inline-block;
        }
        
        .difference-info {
            margin-top: 10px;
            font-size: 0.9em;
        }
        
        .difference-high {
            color: #dc3545;
            font-weight: bold;
        }
        
        .difference-medium {
            color: #ffc107;
            font-weight: bold;
        }
        
        .difference-low {
            color: #28a745;
        }
        
        .view-details-btn {
            background: #007bff;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 5px;
            cursor: pointer;
            text-decoration: none;
            font-size: 0.9em;
            margin-top: 10px;
            display: inline-block;
        }
        
        .view-details-btn:hover {
            background: #0056b3;
            color: white;
            text-decoration: none;
        }
        
        .footer {
            background: #f8f9fa;
            padding: 30px;
            text-align: center;
            color: #666;
            border-top: 1px solid #e0e0e0;
        }
        
        @media (max-width: 768px) {
            .stats-container {
                grid-template-columns: repeat(2, 1fr);
            }
            
            .results-grid {
                grid-template-columns: 1fr;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>HeartConnect</h1>
            <div class="subtitle">Visual Regression Testing - Comprehensive Report</div>
            
            <div class="stats-container">
                <div class="stat-card">
                    <div class="stat-number">${totalTests}</div>
                    <div class="stat-label">Total Tests</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">${passedTests}</div>
                    <div class="stat-label">Passed</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">${failedTests}</div>
                    <div class="stat-label">Failed</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">${passRate.toFixed(1)}%</div>
                    <div class="stat-label">Pass Rate</div>
                </div>
            </div>
            
            <div class="progress-bar">
                <div class="progress-fill"></div>
            </div>
        </div>
        
        <div class="content">
            ${Object.keys(groupedResults).map(suiteName => `
            <div class="test-suite">
                <div class="test-suite-header">
                    <div class="test-suite-title">${suiteName.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}</div>
                </div>
                <div class="browser-results">
                    ${Object.keys(groupedResults[suiteName]).map(browserName => `
                    <div class="browser-section">
                        <div class="browser-header">
                            ${browserName.charAt(0).toUpperCase() + browserName.slice(1)} Browser Results
                        </div>
                        <div class="results-grid">
                            ${groupedResults[suiteName][browserName].map(result => `
                            <div class="result-card ${result.passed ? 'passed' : 'failed'}">
                                <div class="result-header">
                                    <div class="result-name">${result.testName.split('-').slice(-2, -1)[0]}</div>
                                    <div class="result-status ${result.passed ? 'passed' : 'failed'}">
                                        ${result.passed ? 'PASSED' : 'FAILED'}
                                    </div>
                                </div>
                                <div class="result-details">
                                    <div>
                                        <span class="result-viewport">${result.viewport.width} × ${result.viewport.height}</span>
                                        <span style="font-size: 0.8em; color: #999;">
                                            ${new Date(result.timestamp).toLocaleString()}
                                        </span>
                                    </div>
                                    ${!result.passed ? `
                                    <div class="difference-info">
                                        <span class="${
                                          result.difference.percentageDifference > 5 ? 'difference-high' :
                                          result.difference.percentageDifference > 1 ? 'difference-medium' : 'difference-low'
                                        }">
                                            ${result.difference.percentageDifference.toFixed(2)}% different
                                        </span>
                                        (${result.difference.pixelDifference.toLocaleString()} pixels)
                                    </div>
                                    ` : ''}
                                    <a href="${result.testName}-comparison-report.html" class="view-details-btn">
                                        View Details
                                    </a>
                                </div>
                            </div>
                            `).join('')}
                        </div>
                    </div>
                    `).join('')}
                </div>
            </div>
            `).join('')}
        </div>
        
        <div class="footer">
            <p><strong>HeartConnect Visual Regression Testing Suite</strong></p>
            <p>Generated on ${new Date().toLocaleString()}</p>
            <p>Testing across ${this.config.browsers.length} browsers and ${this.config.viewports.length} viewports</p>
        </div>
    </div>
</body>
</html>`;
  }

  /**
   * Update baseline screenshots
   */
  async updateBaselines(): Promise<void> {
    await this.analyzer.updateBaselines();
    console.log('✅ Baseline screenshots updated');
  }

  /**
   * Clean up old test artifacts
   */
  async cleanup(): Promise<void> {
    await this.analyzer.cleanup(7); // Clean files older than 7 days
    console.log('✅ Old test artifacts cleaned up');
  }
}

/**
 * CLI runner for visual regression tests
 */
export async function runVisualRegressionSuite(config?: Partial<TestConfiguration>): Promise<void> {
  const runner = new VisualTestRunner(config);
  
  try {
    const results = await runner.runFullSuite();
    
    const failedTests = results.filter(r => !r.passed);
    if (failedTests.length > 0) {
      console.error(`\n❌ ${failedTests.length} visual regression test(s) failed:`);
      failedTests.forEach(test => {
        console.error(`   ${test.testName}: ${test.difference.percentageDifference.toFixed(2)}% difference`);
      });
      process.exit(1);
    } else {
      console.log('\n🎉 All visual regression tests passed!');
    }
  } catch (error) {
    console.error('❌ Visual regression testing failed:', error);
    process.exit(1);
  }
}

// Export for use as CLI
if (require.main === module) {
  const config: Partial<TestConfiguration> = {
    baseUrl: process.env.BASE_URL || 'http://localhost:5173',
    updateBaselines: process.argv.includes('--update-baselines'),
    browsers: process.argv.includes('--chromium-only') ? ['chromium'] : ['chromium', 'firefox', 'webkit'],
    parallel: !process.argv.includes('--sequential')
  };
  
  runVisualRegressionSuite(config);
}