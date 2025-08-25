const lighthouse = require('lighthouse');
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const ora = require('ora');
const config = require('../config/performance-config');

// Lighthouse Performance Auditor
class LighthouseAuditor {
  constructor() {
    this.results = {
      audits: [],
      summary: {}
    };
    this.reportDir = path.join(__dirname, '..', 'reports', 'lighthouse');
  }

  async runAudits() {
    console.log(chalk.blue('🔍 Starting Lighthouse Performance Audits'));
    
    // Ensure reports directory exists
    if (!fs.existsSync(this.reportDir)) {
      fs.mkdirSync(this.reportDir, { recursive: true });
    }

    // Pages to audit
    const pages = [
      { name: 'Landing Page', url: '/', category: 'marketing' },
      { name: 'Login Page', url: '/login', category: 'auth' },
      { name: 'Dashboard - Individual', url: '/dashboard/individual', category: 'app', requiresAuth: true },
      { name: 'Dashboard - Couple', url: '/dashboard/couple', category: 'app', requiresAuth: true },
      { name: 'Coach Dashboard', url: '/dashboard/coach', category: 'app', requiresAuth: true },
      { name: 'Profile Page', url: '/profile', category: 'app', requiresAuth: true },
      { name: 'Messages', url: '/messages', category: 'app', requiresAuth: true },
      { name: 'Spiritual Analysis', url: '/spiritual', category: 'app', requiresAuth: true }
    ];

    // Test different network conditions
    const networkConditions = ['4g', '3g', 'slow3g'];
    
    let browser;
    try {
      browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
      });

      for (const condition of networkConditions) {
        await this.auditPagesWithNetworkCondition(pages, condition, browser);
      }

      await this.generateSummaryReport();
      
    } catch (error) {
      console.error(chalk.red('❌ Lighthouse audit failed:'), error.message);
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }

  async auditPagesWithNetworkCondition(pages, networkCondition, browser) {
    const spinner = ora(`Auditing pages with ${networkCondition.toUpperCase()} network...`).start();
    
    const networkSettings = config.networkConditions[networkCondition];
    
    // Lighthouse configuration
    const lighthouseConfig = {
      extends: 'lighthouse:default',
      settings: {
        throttling: {
          rttMs: networkSettings.latency,
          throughputKbps: networkSettings.downloadThroughput / 1024 * 8,
          requestLatencyMs: networkSettings.latency * 0.9,
          downloadThroughputKbps: networkSettings.downloadThroughput / 1024 * 8,
          uploadThroughputKbps: networkSettings.uploadThroughput / 1024 * 8,
          cpuSlowdownMultiplier: networkCondition === 'slow3g' ? 4 : 1,
        },
        formFactor: 'mobile',
        screenEmulation: {
          mobile: true,
          width: 375,
          height: 667,
          deviceScaleFactor: 2,
        },
        emulatedUserAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15',
      },
    };

    for (const page of pages) {
      try {
        const url = `${config.environment.baseUrl}${page.url}`;
        
        // Handle authentication if required
        if (page.requiresAuth) {
          await this.simulateAuthentication(browser, url);
        }

        // Run Lighthouse audit
        const result = await lighthouse(url, {
          port: new URL(browser.wsEndpoint()).port,
          output: 'json',
          logLevel: 'error',
        }, lighthouseConfig);

        const auditResult = this.processLighthouseResult(result, page, networkCondition);
        this.results.audits.push(auditResult);

        // Save detailed report
        const reportPath = path.join(
          this.reportDir, 
          `${page.name.replace(/\s+/g, '_').toLowerCase()}_${networkCondition}_${Date.now()}.json`
        );
        fs.writeFileSync(reportPath, JSON.stringify(result.report, null, 2));

      } catch (error) {
        console.warn(chalk.yellow(`⚠️  Failed to audit ${page.name}:`, error.message));
        this.results.audits.push({
          page: page.name,
          url: page.url,
          network_condition: networkCondition,
          status: 'FAILED',
          error: error.message
        });
      }
    }
    
    spinner.succeed(chalk.green(`${networkCondition.toUpperCase()} network audits completed`));
  }

  async simulateAuthentication(browser, url) {
    // Simple authentication simulation
    // In a real scenario, you'd implement proper login flow
    const page = await browser.newPage();
    
    try {
      // Set authentication cookie or token
      await page.setCookie({
        name: 'supabase-auth-token',
        value: process.env.TEST_AUTH_TOKEN || 'test-token',
        domain: new URL(url).hostname
      });
      
      // Or set localStorage for SPA auth
      await page.evaluateOnNewDocument(() => {
        localStorage.setItem('supabase.auth.token', process.env.TEST_AUTH_TOKEN || 'test-token');
      });
      
    } finally {
      await page.close();
    }
  }

  processLighthouseResult(result, page, networkCondition) {
    const lhr = JSON.parse(result.report);
    const categories = lhr.categories;
    const audits = lhr.audits;

    // Extract key metrics
    const metrics = {
      first_contentful_paint: audits['first-contentful-paint']?.numericValue || 0,
      largest_contentful_paint: audits['largest-contentful-paint']?.numericValue || 0,
      first_meaningful_paint: audits['first-meaningful-paint']?.numericValue || 0,
      speed_index: audits['speed-index']?.numericValue || 0,
      time_to_interactive: audits['interactive']?.numericValue || 0,
      total_blocking_time: audits['total-blocking-time']?.numericValue || 0,
      cumulative_layout_shift: audits['cumulative-layout-shift']?.numericValue || 0,
    };

    // Calculate scores
    const scores = {
      performance: Math.round(categories.performance?.score * 100) || 0,
      accessibility: Math.round(categories.accessibility?.score * 100) || 0,
      best_practices: Math.round(categories['best-practices']?.score * 100) || 0,
      seo: Math.round(categories.seo?.score * 100) || 0,
      pwa: categories.pwa ? Math.round(categories.pwa.score * 100) : 0
    };

    // Determine status based on thresholds
    const thresholds = config.thresholds.frontend;
    let status = 'PASS';
    
    if (metrics.first_contentful_paint > thresholds.first_contentful_paint ||
        metrics.largest_contentful_paint > thresholds.largest_contentful_paint ||
        metrics.time_to_interactive > thresholds.time_to_interactive ||
        metrics.cumulative_layout_shift > thresholds.cumulative_layout_shift ||
        metrics.total_blocking_time > thresholds.total_blocking_time ||
        scores.performance < 80) {
      status = 'FAIL';
    } else if (scores.performance < 90) {
      status = 'WARN';
    }

    // Extract opportunities and diagnostics
    const opportunities = Object.values(audits)
      .filter(audit => audit.details?.type === 'opportunity' && audit.numericValue > 100)
      .map(audit => ({
        id: audit.id,
        title: audit.title,
        description: audit.description,
        estimated_savings_ms: Math.round(audit.numericValue),
        score: audit.score
      }))
      .sort((a, b) => b.estimated_savings_ms - a.estimated_savings_ms)
      .slice(0, 5); // Top 5 opportunities

    const diagnostics = Object.values(audits)
      .filter(audit => audit.details?.type === 'diagnostic' && audit.score !== null && audit.score < 0.9)
      .map(audit => ({
        id: audit.id,
        title: audit.title,
        description: audit.description,
        score: Math.round(audit.score * 100)
      }))
      .sort((a, b) => a.score - b.score)
      .slice(0, 5); // Top 5 issues

    return {
      page: page.name,
      url: page.url,
      category: page.category,
      network_condition: networkCondition,
      timestamp: new Date().toISOString(),
      metrics,
      scores,
      status,
      opportunities,
      diagnostics,
      overall_grade: this.calculateOverallGrade(scores, metrics, thresholds)
    };
  }

  calculateOverallGrade(scores, metrics, thresholds) {
    let points = 0;
    let maxPoints = 0;

    // Performance score (40% weight)
    points += (scores.performance / 100) * 40;
    maxPoints += 40;

    // Core Web Vitals (40% weight)
    const fcpPoints = metrics.first_contentful_paint <= thresholds.first_contentful_paint ? 15 : 
                     metrics.first_contentful_paint <= thresholds.first_contentful_paint * 1.5 ? 10 : 5;
    const lcpPoints = metrics.largest_contentful_paint <= thresholds.largest_contentful_paint ? 15 : 
                     metrics.largest_contentful_paint <= thresholds.largest_contentful_paint * 1.5 ? 10 : 5;
    const clsPoints = metrics.cumulative_layout_shift <= thresholds.cumulative_layout_shift ? 10 : 
                     metrics.cumulative_layout_shift <= thresholds.cumulative_layout_shift * 2 ? 5 : 0;

    points += fcpPoints + lcpPoints + clsPoints;
    maxPoints += 40;

    // Other categories (20% weight)
    const otherScores = (scores.accessibility + scores.best_practices + scores.seo) / 3;
    points += (otherScores / 100) * 20;
    maxPoints += 20;

    const grade = (points / maxPoints) * 100;

    if (grade >= 90) return 'A';
    if (grade >= 80) return 'B';
    if (grade >= 70) return 'C';
    if (grade >= 60) return 'D';
    return 'F';
  }

  async generateSummaryReport() {
    // Calculate summary statistics
    const summary = {
      total_audits: this.results.audits.length,
      passed: this.results.audits.filter(a => a.status === 'PASS').length,
      warnings: this.results.audits.filter(a => a.status === 'WARN').length,
      failed: this.results.audits.filter(a => a.status === 'FAIL').length,
      error: this.results.audits.filter(a => a.status === 'FAILED').length,
      
      average_scores: {},
      network_comparison: {},
      category_performance: {}
    };

    // Calculate average scores
    const validAudits = this.results.audits.filter(a => a.scores);
    if (validAudits.length > 0) {
      summary.average_scores = {
        performance: Math.round(validAudits.reduce((sum, a) => sum + a.scores.performance, 0) / validAudits.length),
        accessibility: Math.round(validAudits.reduce((sum, a) => sum + a.scores.accessibility, 0) / validAudits.length),
        best_practices: Math.round(validAudits.reduce((sum, a) => sum + a.scores.best_practices, 0) / validAudits.length),
        seo: Math.round(validAudits.reduce((sum, a) => sum + a.scores.seo, 0) / validAudits.length)
      };
    }

    // Network condition comparison
    ['4g', '3g', 'slow3g'].forEach(condition => {
      const conditionAudits = validAudits.filter(a => a.network_condition === condition);
      if (conditionAudits.length > 0) {
        summary.network_comparison[condition] = {
          avg_performance_score: Math.round(conditionAudits.reduce((sum, a) => sum + a.scores.performance, 0) / conditionAudits.length),
          avg_fcp: Math.round(conditionAudits.reduce((sum, a) => sum + a.metrics.first_contentful_paint, 0) / conditionAudits.length),
          avg_lcp: Math.round(conditionAudits.reduce((sum, a) => sum + a.metrics.largest_contentful_paint, 0) / conditionAudits.length),
          avg_tti: Math.round(conditionAudits.reduce((sum, a) => sum + a.metrics.time_to_interactive, 0) / conditionAudits.length)
        };
      }
    });

    // Category performance
    const categories = [...new Set(validAudits.map(a => a.category))];
    categories.forEach(category => {
      const categoryAudits = validAudits.filter(a => a.category === category);
      summary.category_performance[category] = {
        audit_count: categoryAudits.length,
        avg_performance_score: Math.round(categoryAudits.reduce((sum, a) => sum + a.scores.performance, 0) / categoryAudits.length),
        grade_distribution: {
          A: categoryAudits.filter(a => a.overall_grade === 'A').length,
          B: categoryAudits.filter(a => a.overall_grade === 'B').length,
          C: categoryAudits.filter(a => a.overall_grade === 'C').length,
          D: categoryAudits.filter(a => a.overall_grade === 'D').length,
          F: categoryAudits.filter(a => a.overall_grade === 'F').length
        }
      };
    });

    this.results.summary = summary;

    // Save comprehensive report
    const reportPath = path.join(this.reportDir, `lighthouse-summary-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(this.results, null, 2));

    // Console output
    console.log(chalk.blue('\n📊 Lighthouse Audit Summary:'));
    console.log(chalk.green(`✅ Passed: ${summary.passed}`));
    console.log(chalk.yellow(`⚠️  Warnings: ${summary.warnings}`));
    console.log(chalk.red(`❌ Failed: ${summary.failed}`));
    console.log(chalk.gray(`🔧 Errors: ${summary.error}`));
    
    if (summary.average_scores.performance) {
      console.log(chalk.blue(`📈 Average Performance Score: ${summary.average_scores.performance}/100`));
    }
    
    console.log(chalk.gray(`📁 Detailed report: ${reportPath}`));
  }
}

// Run audits if called directly
if (require.main === module) {
  const auditor = new LighthouseAuditor();
  auditor.runAudits().catch(console.error);
}

module.exports = LighthouseAuditor;