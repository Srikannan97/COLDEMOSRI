#!/usr/bin/env node

/**
 * Comprehensive Bottleneck Analysis for HeartConnect
 * Advanced performance bottleneck detection and optimization recommendations
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

class PerformanceBottleneckAnalyzer {
  constructor() {
    this.results = {
      timestamp: new Date().toISOString(),
      url: 'http://localhost:5174',
      bottlenecks: [],
      optimizations: [],
      criticalIssues: [],
      performanceScore: 0
    };
  }

  async runComprehensiveAnalysis() {
    console.log('🔍 HeartConnect Comprehensive Bottleneck Analysis');
    console.log('=' .repeat(60));

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
    });
    const page = await context.newPage();

    try {
      // Enable performance monitoring
      await page.addInitScript(() => {
        window.performanceMetrics = {
          resourceTimings: [],
          paintTimings: [],
          navigationTiming: {},
          memoryInfo: {},
          layoutShifts: []
        };

        // Collect resource timings
        new PerformanceObserver((entryList) => {
          window.performanceMetrics.resourceTimings.push(
            ...entryList.getEntries().map(entry => ({
              name: entry.name,
              duration: entry.duration,
              transferSize: entry.transferSize,
              startTime: entry.startTime,
              responseEnd: entry.responseEnd
            }))
          );
        }).observe({ entryTypes: ['resource'] });

        // Collect paint timings
        new PerformanceObserver((entryList) => {
          window.performanceMetrics.paintTimings.push(
            ...entryList.getEntries().map(entry => ({
              name: entry.name,
              startTime: entry.startTime
            }))
          );
        }).observe({ entryTypes: ['paint'] });

        // Collect layout shifts
        new PerformanceObserver((entryList) => {
          window.performanceMetrics.layoutShifts.push(
            ...entryList.getEntries().map(entry => ({
              value: entry.value,
              startTime: entry.startTime,
              hadRecentInput: entry.hadRecentInput
            }))
          );
        }).observe({ entryTypes: ['layout-shift'] });
      });

      console.log('📊 Loading page and collecting metrics...');
      const startTime = Date.now();
      
      await page.goto('http://localhost:5174', { 
        waitUntil: 'domcontentloaded',
        timeout: 20000 
      });

      // Wait for additional resources to load
      await page.waitForTimeout(3000);
      const loadTime = Date.now() - startTime;

      console.log(`✅ Page loaded in ${loadTime}ms\n`);

      // Collect comprehensive metrics
      const metrics = await this.collectDetailedMetrics(page);
      
      // Analyze bottlenecks
      await this.analyzeFrontendBottlenecks(metrics);
      await this.analyzeResourceBottlenecks(metrics);
      await this.analyzeRenderingBottlenecks(metrics);
      await this.analyzeMemoryBottlenecks(metrics);
      await this.analyzeBundleBottlenecks(metrics);

      // Calculate overall performance score
      this.calculatePerformanceScore();

      // Generate optimization plan
      this.generateOptimizationPlan();

      // Display results
      this.displayResults();

      // Save detailed report
      this.saveDetailedReport();

    } catch (error) {
      console.error('❌ Bottleneck analysis failed:', error.message);
      this.results.error = error.message;
    } finally {
      await browser.close();
    }

    return this.results;
  }

  async collectDetailedMetrics(page) {
    const metrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0];
      const resources = performance.getEntriesByType('resource');
      
      return {
        navigation: {
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.fetchStart,
          loadComplete: navigation.loadEventEnd - navigation.fetchStart,
          ttfb: navigation.responseStart - navigation.fetchStart,
          domProcessing: navigation.domContentLoadedEventStart - navigation.responseEnd,
          resourceLoading: navigation.loadEventStart - navigation.domContentLoadedEventEnd
        },
        resources: resources.map(r => ({
          name: r.name,
          duration: r.duration,
          transferSize: r.transferSize || 0,
          type: r.name.includes('.js') ? 'script' : 
                r.name.includes('.css') ? 'stylesheet' :
                r.name.match(/\.(png|jpg|jpeg|gif|svg|webp)$/) ? 'image' :
                r.name.match(/\.(woff|woff2|ttf|otf)$/) ? 'font' : 'other',
          startTime: r.startTime,
          responseEnd: r.responseEnd
        })),
        memory: performance.memory ? {
          used: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024 * 100) / 100,
          total: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024 * 100) / 100,
          limit: Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024 * 100) / 100
        } : null,
        customMetrics: window.performanceMetrics || {}
      };
    });

    return metrics;
  }

  async analyzeFrontendBottlenecks(metrics) {
    console.log('🔍 Analyzing Frontend Bottlenecks...');
    
    const issues = [];

    // DOM Content Loaded Analysis
    if (metrics.navigation.domContentLoaded > 2000) {
      issues.push({
        type: 'frontend',
        severity: 'high',
        issue: 'Slow DOM Content Loaded',
        value: `${metrics.navigation.domContentLoaded}ms`,
        threshold: '2000ms',
        impact: 'Users experience delayed interactivity',
        recommendations: [
          'Minimize render-blocking resources',
          'Optimize critical CSS delivery',
          'Reduce JavaScript execution time',
          'Implement resource hints (preload, prefetch)'
        ]
      });
    }

    // DOM Processing Time
    if (metrics.navigation.domProcessing > 500) {
      issues.push({
        type: 'frontend',
        severity: 'medium',
        issue: 'Slow DOM Processing',
        value: `${metrics.navigation.domProcessing}ms`,
        threshold: '500ms',
        impact: 'Delayed content rendering and user interaction',
        recommendations: [
          'Reduce DOM complexity',
          'Optimize JavaScript execution',
          'Use efficient CSS selectors',
          'Minimize layout thrashing'
        ]
      });
    }

    // Paint Timing Analysis
    const fcp = metrics.customMetrics.paintTimings?.find(p => p.name === 'first-contentful-paint');
    if (fcp && fcp.startTime > 1800) {
      issues.push({
        type: 'frontend',
        severity: 'high',
        issue: 'Slow First Contentful Paint',
        value: `${Math.round(fcp.startTime)}ms`,
        threshold: '1800ms',
        impact: 'Users see blank page for too long',
        recommendations: [
          'Optimize above-the-fold content',
          'Minimize render-blocking resources',
          'Use efficient image formats',
          'Implement critical CSS inlining'
        ]
      });
    }

    this.results.bottlenecks.push(...issues);
    console.log(`Found ${issues.length} frontend bottlenecks\n`);
  }

  async analyzeResourceBottlenecks(metrics) {
    console.log('🔍 Analyzing Resource Loading Bottlenecks...');
    
    const issues = [];
    const resources = metrics.resources;

    // Large resource analysis
    const largeResources = resources.filter(r => r.transferSize > 500000); // >500KB
    largeResources.forEach(resource => {
      issues.push({
        type: 'resource',
        severity: 'medium',
        issue: 'Large Resource Size',
        value: `${Math.round(resource.transferSize / 1024)}KB`,
        resource: resource.name.split('/').pop(),
        threshold: '500KB',
        impact: 'Increased loading time and bandwidth usage',
        recommendations: [
          'Implement code splitting',
          'Use compression (gzip/brotli)',
          'Optimize and minify resources',
          'Consider lazy loading'
        ]
      });
    });

    // Slow resource loading
    const slowResources = resources.filter(r => r.duration > 1000); // >1s
    slowResources.forEach(resource => {
      issues.push({
        type: 'resource',
        severity: 'high',
        issue: 'Slow Resource Loading',
        value: `${Math.round(resource.duration)}ms`,
        resource: resource.name.split('/').pop(),
        threshold: '1000ms',
        impact: 'Blocks page rendering and user interaction',
        recommendations: [
          'Optimize server response time',
          'Use CDN for static assets',
          'Implement resource caching',
          'Consider preloading critical resources'
        ]
      });
    });

    // Too many resources
    if (resources.length > 100) {
      issues.push({
        type: 'resource',
        severity: 'medium',
        issue: 'Excessive Resource Count',
        value: `${resources.length} resources`,
        threshold: '100 resources',
        impact: 'Increased HTTP overhead and connection management',
        recommendations: [
          'Bundle related resources',
          'Use HTTP/2 server push',
          'Implement resource concatenation',
          'Remove unused dependencies'
        ]
      });
    }

    this.results.bottlenecks.push(...issues);
    console.log(`Found ${issues.length} resource bottlenecks\n`);
  }

  async analyzeRenderingBottlenecks(metrics) {
    console.log('🔍 Analyzing Rendering Bottlenecks...');
    
    const issues = [];

    // Layout shift analysis
    const layoutShifts = metrics.customMetrics.layoutShifts || [];
    const clsScore = layoutShifts
      .filter(shift => !shift.hadRecentInput)
      .reduce((total, shift) => total + shift.value, 0);

    if (clsScore > 0.1) {
      issues.push({
        type: 'rendering',
        severity: clsScore > 0.25 ? 'high' : 'medium',
        issue: 'High Cumulative Layout Shift',
        value: clsScore.toFixed(3),
        threshold: '0.1',
        impact: 'Poor visual stability and user experience',
        recommendations: [
          'Set explicit dimensions for images and videos',
          'Reserve space for dynamic content',
          'Avoid inserting content above existing content',
          'Use CSS aspect-ratio for responsive images'
        ]
      });
    }

    // Resource loading time affecting rendering
    if (metrics.navigation.resourceLoading > 1000) {
      issues.push({
        type: 'rendering',
        severity: 'medium',
        issue: 'Slow Resource Loading After DOM',
        value: `${metrics.navigation.resourceLoading}ms`,
        threshold: '1000ms',
        impact: 'Delayed complete page rendering',
        recommendations: [
          'Prioritize critical resources',
          'Implement lazy loading for non-critical resources',
          'Use resource hints effectively',
          'Optimize asset delivery'
        ]
      });
    }

    this.results.bottlenecks.push(...issues);
    console.log(`Found ${issues.length} rendering bottlenecks\n`);
  }

  async analyzeMemoryBottlenecks(metrics) {
    console.log('🔍 Analyzing Memory Usage Bottlenecks...');
    
    const issues = [];
    const memory = metrics.memory;

    if (memory) {
      // High memory usage
      if (memory.used > 50) {
        issues.push({
          type: 'memory',
          severity: memory.used > 100 ? 'high' : 'medium',
          issue: 'High Memory Usage',
          value: `${memory.used}MB`,
          threshold: '50MB',
          impact: 'Potential memory leaks and performance degradation',
          recommendations: [
            'Profile and fix memory leaks',
            'Optimize data structures',
            'Remove unused variables and event listeners',
            'Use efficient algorithms and caching strategies'
          ]
        });
      }

      // Memory allocation ratio
      const memoryRatio = memory.used / memory.total;
      if (memoryRatio > 0.8) {
        issues.push({
          type: 'memory',
          severity: 'high',
          issue: 'High Memory Allocation Ratio',
          value: `${Math.round(memoryRatio * 100)}%`,
          threshold: '80%',
          impact: 'Risk of garbage collection pressure',
          recommendations: [
            'Implement object pooling',
            'Reduce memory allocations',
            'Optimize garbage collection patterns',
            'Use weak references where appropriate'
          ]
        });
      }
    }

    this.results.bottlenecks.push(...issues);
    console.log(`Found ${issues.length} memory bottlenecks\n`);
  }

  async analyzeBundleBottlenecks(metrics) {
    console.log('🔍 Analyzing Bundle Size Bottlenecks...');
    
    const issues = [];
    const jsResources = metrics.resources.filter(r => r.name.includes('.js'));
    const cssResources = metrics.resources.filter(r => r.name.includes('.css'));

    // Total JavaScript bundle size
    const totalJsSize = jsResources.reduce((total, r) => total + r.transferSize, 0);
    if (totalJsSize > 1000000) { // >1MB
      issues.push({
        type: 'bundle',
        severity: totalJsSize > 2000000 ? 'high' : 'medium',
        issue: 'Large JavaScript Bundle',
        value: `${Math.round(totalJsSize / 1024)}KB`,
        threshold: '1MB',
        impact: 'Increased download time and parsing cost',
        recommendations: [
          'Implement code splitting',
          'Remove unused code (tree shaking)',
          'Use dynamic imports for non-critical features',
          'Minimize and compress JavaScript bundles'
        ]
      });
    }

    // Multiple large JavaScript files
    const largeJsFiles = jsResources.filter(r => r.transferSize > 500000);
    if (largeJsFiles.length > 1) {
      issues.push({
        type: 'bundle',
        severity: 'medium',
        issue: 'Multiple Large JavaScript Files',
        value: `${largeJsFiles.length} files >500KB`,
        threshold: '1 large file',
        impact: 'Inefficient loading and caching',
        recommendations: [
          'Combine related modules',
          'Implement proper code splitting strategy',
          'Use webpack or similar bundler optimization',
          'Consider HTTP/2 multiplexing benefits'
        ]
      });
    }

    this.results.bottlenecks.push(...issues);
    console.log(`Found ${issues.length} bundle bottlenecks\n`);
  }

  calculatePerformanceScore() {
    let score = 100;
    
    this.results.bottlenecks.forEach(bottleneck => {
      switch (bottleneck.severity) {
        case 'high':
          score -= 15;
          break;
        case 'medium':
          score -= 8;
          break;
        case 'low':
          score -= 3;
          break;
      }
    });

    this.results.performanceScore = Math.max(0, Math.round(score));
  }

  generateOptimizationPlan() {
    const criticalIssues = this.results.bottlenecks.filter(b => b.severity === 'high');
    const mediumIssues = this.results.bottlenecks.filter(b => b.severity === 'medium');
    
    this.results.criticalIssues = criticalIssues;
    
    // Generate prioritized optimization plan
    const optimizations = [
      {
        priority: 'Critical (Immediate)',
        issues: criticalIssues.length,
        actions: this.getUniqueRecommendations(criticalIssues),
        expectedImprovement: '20-40% performance gain'
      },
      {
        priority: 'High (Within 1 week)',
        issues: mediumIssues.length,
        actions: this.getUniqueRecommendations(mediumIssues),
        expectedImprovement: '10-20% performance gain'
      }
    ];

    this.results.optimizations = optimizations;
  }

  getUniqueRecommendations(issues) {
    const allRecs = issues.flatMap(issue => issue.recommendations || []);
    return [...new Set(allRecs)];
  }

  displayResults() {
    console.log('🎯 Comprehensive Bottleneck Analysis Results');
    console.log('=' .repeat(60));
    console.log(`📊 Overall Performance Score: ${this.results.performanceScore}/100\n`);

    if (this.results.criticalIssues.length > 0) {
      console.log('🚨 CRITICAL ISSUES REQUIRING IMMEDIATE ATTENTION:');
      this.results.criticalIssues.forEach((issue, index) => {
        console.log(`${index + 1}. ${issue.issue}: ${issue.value} (threshold: ${issue.threshold})`);
        console.log(`   Impact: ${issue.impact}`);
        console.log(`   Top recommendation: ${issue.recommendations[0]}\n`);
      });
    }

    console.log('📋 OPTIMIZATION PRIORITIES:');
    this.results.optimizations.forEach((opt, index) => {
      console.log(`\n${index + 1}. ${opt.priority}`);
      console.log(`   Issues to address: ${opt.issues}`);
      console.log(`   Expected improvement: ${opt.expectedImprovement}`);
      console.log(`   Key actions:`);
      opt.actions.slice(0, 3).forEach(action => {
        console.log(`   • ${action}`);
      });
    });

    console.log(`\n📊 BOTTLENECK SUMMARY:`);
    const byType = this.results.bottlenecks.reduce((acc, b) => {
      acc[b.type] = (acc[b.type] || 0) + 1;
      return acc;
    }, {});
    
    Object.entries(byType).forEach(([type, count]) => {
      console.log(`   ${type}: ${count} issues`);
    });
  }

  saveDetailedReport() {
    const reportPath = path.join(__dirname, '../bottleneck-analysis-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(this.results, null, 2));
    console.log(`\n📄 Detailed bottleneck report saved to: ${reportPath}`);
  }
}

// Run the analysis if this file is executed directly
if (require.main === module) {
  const analyzer = new PerformanceBottleneckAnalyzer();
  analyzer.runComprehensiveAnalysis().then(results => {
    console.log('\n✅ Comprehensive bottleneck analysis completed!');
    process.exit(0);
  }).catch(error => {
    console.error('❌ Analysis execution failed:', error);
    process.exit(1);
  });
}

module.exports = { PerformanceBottleneckAnalyzer };