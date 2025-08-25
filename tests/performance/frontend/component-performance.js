const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const ora = require('ora');

// Component Performance Testing
class ComponentPerformanceTester {
  constructor() {
    this.results = {
      rendering_tests: [],
      interaction_tests: [],
      memory_tests: [],
      bundle_analysis: []
    };
    this.browser = null;
    this.page = null;
  }

  async runAllTests() {
    console.log(chalk.blue('🔬 Starting Component Performance Tests'));
    
    try {
      this.browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-precise-memory-info']
      });
      
      this.page = await this.browser.newPage();
      
      // Set up performance monitoring
      await this.setupPerformanceMonitoring();
      
      // Run test suites
      await this.testComponentRendering();
      await this.testUserInteractions();
      await this.testMemoryUsage();
      await this.analyzeBundlePerformance();
      
      await this.generateReport();
      
    } catch (error) {
      console.error(chalk.red('❌ Component performance test failed:'), error.message);
    } finally {
      if (this.browser) {
        await this.browser.close();
      }
    }
  }

  async setupPerformanceMonitoring() {
    // Enable performance monitoring
    await this.page.setCacheEnabled(false);
    await this.page.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15');
    
    // Inject performance monitoring script
    await this.page.evaluateOnNewDocument(() => {
      window.performanceObserver = new PerformanceObserver((list) => {
        window.performanceEntries = window.performanceEntries || [];
        window.performanceEntries.push(...list.getEntries());
      });
      
      window.performanceObserver.observe({ 
        entryTypes: ['navigation', 'resource', 'paint', 'measure', 'mark'] 
      });
      
      // Custom metrics tracking
      window.componentMetrics = {
        renderTimes: [],
        interactionTimes: [],
        memoryUsage: [],
        rerenderCount: 0
      };
      
      // Track React renders (if React DevTools is available)
      if (window.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
        const hook = window.__REACT_DEVTOOLS_GLOBAL_HOOK__;
        hook.onCommitFiberRoot = (id, root, priorityLevel) => {
          window.componentMetrics.rerenderCount++;
        };
      }
    });
  }

  async testComponentRendering() {
    const spinner = ora('Testing component rendering performance...').start();
    
    const testComponents = [
      { name: 'Dashboard - Individual', url: '/dashboard/individual', expectedElements: 5 },
      { name: 'Dashboard - Couple', url: '/dashboard/couple', expectedElements: 8 },
      { name: 'Coach Dashboard', url: '/dashboard/coach', expectedElements: 6 },
      { name: 'Profile Form', url: '/profile', expectedElements: 10 },
      { name: 'Messages List', url: '/messages', expectedElements: 3 },
      { name: 'Spiritual Analysis', url: '/spiritual', expectedElements: 4 }
    ];

    for (const component of testComponents) {
      try {
        // Navigate to component
        const navigationStart = Date.now();
        await this.page.goto(`http://localhost:3000${component.url}`, { 
          waitUntil: 'networkidle0',
          timeout: 30000
        });
        const navigationEnd = Date.now();

        // Wait for component to fully render
        await this.page.waitForFunction(
          (expectedElements) => {
            const elements = document.querySelectorAll('[data-testid], .component-root, .dashboard-section');
            return elements.length >= expectedElements;
          },
          { timeout: 10000 },
          component.expectedElements
        );

        // Measure rendering performance
        const renderingMetrics = await this.page.evaluate(() => {
          const paintEntries = performance.getEntriesByType('paint');
          const firstContentfulPaint = paintEntries.find(entry => entry.name === 'first-contentful-paint');
          const largestContentfulPaint = performance.getEntriesByType('largest-contentful-paint')[0];
          
          // Check for memory info
          const memInfo = performance.memory ? {
            usedJSHeapSize: performance.memory.usedJSHeapSize,
            totalJSHeapSize: performance.memory.totalJSHeapSize,
            jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
          } : null;

          // Count DOM nodes
          const domNodeCount = document.querySelectorAll('*').length;
          
          // Check for React components
          const reactComponents = document.querySelectorAll('[data-reactroot] *').length;
          
          return {
            firstContentfulPaint: firstContentfulPaint ? firstContentfulPaint.startTime : null,
            largestContentfulPaint: largestContentfulPaint ? largestContentfulPaint.startTime : null,
            domNodeCount,
            reactComponents,
            memoryInfo: memInfo,
            customMetrics: window.componentMetrics || {}
          };
        });

        // Test component-specific interactions
        const interactionTimes = await this.measureComponentInteractions(component);

        this.results.rendering_tests.push({
          component: component.name,
          url: component.url,
          navigation_time_ms: navigationEnd - navigationStart,
          first_contentful_paint_ms: renderingMetrics.firstContentfulPaint,
          largest_contentful_paint_ms: renderingMetrics.largestContentfulPaint,
          dom_node_count: renderingMetrics.domNodeCount,
          react_component_count: renderingMetrics.reactComponents,
          memory_usage_mb: renderingMetrics.memoryInfo ? 
            Math.round(renderingMetrics.memoryInfo.usedJSHeapSize / 1024 / 1024) : null,
          interaction_times: interactionTimes,
          status: this.evaluateRenderingPerformance(renderingMetrics, navigationEnd - navigationStart),
          timestamp: new Date().toISOString()
        });

      } catch (error) {
        this.results.rendering_tests.push({
          component: component.name,
          url: component.url,
          status: 'FAILED',
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
    }
    
    spinner.succeed(chalk.green('Component rendering tests completed'));
  }

  async measureComponentInteractions(component) {
    const interactions = [];
    
    try {
      // Test common interactions based on component type
      if (component.name.includes('Dashboard')) {
        // Test navigation clicks
        const navButtons = await this.page.$$('button[data-testid*="nav"], .nav-item, .tab-button');
        if (navButtons.length > 0) {
          const startTime = Date.now();
          await navButtons[0].click();
          await this.page.waitForTimeout(100); // Allow for state updates
          const endTime = Date.now();
          interactions.push({
            type: 'navigation_click',
            duration_ms: endTime - startTime
          });
        }
        
        // Test data refresh
        const refreshButton = await this.page.$('button[data-testid="refresh"], [aria-label*="refresh"]');
        if (refreshButton) {
          const startTime = Date.now();
          await refreshButton.click();
          await this.page.waitForTimeout(200);
          const endTime = Date.now();
          interactions.push({
            type: 'data_refresh',
            duration_ms: endTime - startTime
          });
        }
      }
      
      if (component.name.includes('Form') || component.name.includes('Profile')) {
        // Test form interactions
        const inputs = await this.page.$$('input, textarea, select');
        if (inputs.length > 0) {
          const startTime = Date.now();
          await inputs[0].click();
          await inputs[0].type('Performance Test Input');
          const endTime = Date.now();
          interactions.push({
            type: 'form_input',
            duration_ms: endTime - startTime
          });
        }
      }
      
      if (component.name.includes('Messages')) {
        // Test message list scrolling
        const messageContainer = await this.page.$('.messages-container, .message-list');
        if (messageContainer) {
          const startTime = Date.now();
          await this.page.evaluate(() => {
            const container = document.querySelector('.messages-container, .message-list');
            if (container) container.scrollTop = container.scrollHeight;
          });
          await this.page.waitForTimeout(100);
          const endTime = Date.now();
          interactions.push({
            type: 'scroll_to_bottom',
            duration_ms: endTime - startTime
          });
        }
      }
      
    } catch (error) {
      console.warn(`Interaction test failed for ${component.name}:`, error.message);
    }
    
    return interactions;
  }

  async testUserInteractions() {
    const spinner = ora('Testing user interaction performance...').start();
    
    // Test high-frequency interactions
    const interactionTests = [
      {
        name: 'Button Click Response',
        test: async () => {
          const buttons = await this.page.$$('button:not([disabled])');
          if (buttons.length === 0) return { duration_ms: 0, status: 'SKIPPED' };
          
          const times = [];
          const testCount = Math.min(5, buttons.length);
          
          for (let i = 0; i < testCount; i++) {
            const startTime = Date.now();
            await buttons[i].click();
            await this.page.waitForTimeout(50); // Allow for visual feedback
            const endTime = Date.now();
            times.push(endTime - startTime);
          }
          
          const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
          return {
            duration_ms: avgTime,
            status: avgTime < 100 ? 'PASS' : 'FAIL',
            details: { individual_times: times }
          };
        }
      },
      {
        name: 'Form Input Responsiveness',
        test: async () => {
          const inputs = await this.page.$$('input[type="text"], textarea');
          if (inputs.length === 0) return { duration_ms: 0, status: 'SKIPPED' };
          
          const input = inputs[0];
          const testText = 'Performance Test Input Text';
          
          const startTime = Date.now();
          await input.click();
          await input.type(testText);
          const endTime = Date.now();
          
          const totalTime = endTime - startTime;
          const timePerChar = totalTime / testText.length;
          
          return {
            duration_ms: totalTime,
            time_per_character_ms: timePerChar,
            status: timePerChar < 10 ? 'PASS' : 'FAIL'
          };
        }
      },
      {
        name: 'Scroll Performance',
        test: async () => {
          const scrollableElements = await this.page.$$('[style*="overflow"], .scrollable, .overflow-auto');
          if (scrollableElements.length === 0) {
            // Test body scroll
            const startTime = Date.now();
            await this.page.evaluate(() => {
              window.scrollTo({ top: 1000, behavior: 'smooth' });
            });
            await this.page.waitForTimeout(500);
            await this.page.evaluate(() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            });
            await this.page.waitForTimeout(500);
            const endTime = Date.now();
            
            return {
              duration_ms: endTime - startTime,
              status: (endTime - startTime) < 1200 ? 'PASS' : 'FAIL'
            };
          }
          
          return { duration_ms: 0, status: 'SKIPPED' };
        }
      }
    ];

    for (const interactionTest of interactionTests) {
      try {
        const result = await interactionTest.test();
        this.results.interaction_tests.push({
          interaction: interactionTest.name,
          ...result,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        this.results.interaction_tests.push({
          interaction: interactionTest.name,
          status: 'FAILED',
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
    }
    
    spinner.succeed(chalk.green('User interaction tests completed'));
  }

  async testMemoryUsage() {
    const spinner = ora('Testing memory usage and leak detection...').start();
    
    try {
      // Initial memory measurement
      let initialMemory = await this.page.evaluate(() => {
        if (!performance.memory) return null;
        return {
          usedJSHeapSize: performance.memory.usedJSHeapSize,
          totalJSHeapSize: performance.memory.totalJSHeapSize,
          timestamp: Date.now()
        };
      });

      // Simulate user activity to detect memory leaks
      const activities = [
        () => this.page.goto('http://localhost:3000/dashboard/individual'),
        () => this.page.goto('http://localhost:3000/dashboard/couple'),
        () => this.page.goto('http://localhost:3000/profile'),
        () => this.page.goto('http://localhost:3000/messages'),
        () => this.page.goto('http://localhost:3000/spiritual'),
      ];

      const memoryReadings = [initialMemory];
      
      for (let cycle = 0; cycle < 3; cycle++) {
        for (const activity of activities) {
          try {
            await activity();
            await this.page.waitForTimeout(1000); // Allow for memory allocation
            
            const memory = await this.page.evaluate(() => {
              if (!performance.memory) return null;
              
              // Force garbage collection if available
              if (window.gc) window.gc();
              
              return {
                usedJSHeapSize: performance.memory.usedJSHeapSize,
                totalJSHeapSize: performance.memory.totalJSHeapSize,
                timestamp: Date.now()
              };
            });
            
            if (memory) memoryReadings.push(memory);
          } catch (error) {
            console.warn('Memory test activity failed:', error.message);
          }
        }
      }

      // Analyze memory trend
      if (memoryReadings.length > 1 && memoryReadings[0]) {
        const initialUsed = initialMemory.usedJSHeapSize;
        const finalUsed = memoryReadings[memoryReadings.length - 1].usedJSHeapSize;
        const memoryIncrease = finalUsed - initialUsed;
        const memoryIncreasePercent = (memoryIncrease / initialUsed) * 100;

        // Calculate memory usage trend
        const usageOverTime = memoryReadings.map((reading, index) => ({
          time: index,
          usedMB: Math.round(reading.usedJSHeapSize / 1024 / 1024),
          totalMB: Math.round(reading.totalJSHeapSize / 1024 / 1024)
        }));

        this.results.memory_tests.push({
          test_name: 'Memory Leak Detection',
          initial_memory_mb: Math.round(initialUsed / 1024 / 1024),
          final_memory_mb: Math.round(finalUsed / 1024 / 1024),
          memory_increase_mb: Math.round(memoryIncrease / 1024 / 1024),
          memory_increase_percent: memoryIncreasePercent.toFixed(2),
          usage_over_time: usageOverTime,
          status: memoryIncreasePercent < 50 ? 'PASS' : memoryIncreasePercent < 100 ? 'WARN' : 'FAIL',
          total_readings: memoryReadings.length,
          timestamp: new Date().toISOString()
        });
      }

    } catch (error) {
      this.results.memory_tests.push({
        test_name: 'Memory Leak Detection',
        status: 'FAILED',
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
    
    spinner.succeed(chalk.green('Memory usage tests completed'));
  }

  async analyzeBundlePerformance() {
    const spinner = ora('Analyzing bundle performance...').start();
    
    try {
      // Go to a page and analyze loaded resources
      await this.page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
      
      const resourceAnalysis = await this.page.evaluate(() => {
        const resources = performance.getEntriesByType('resource');
        const scripts = resources.filter(r => r.name.includes('.js'));
        const styles = resources.filter(r => r.name.includes('.css'));
        const fonts = resources.filter(r => r.name.includes('.woff') || r.name.includes('.ttf'));
        const images = resources.filter(r => r.name.includes('.png') || r.name.includes('.jpg') || r.name.includes('.svg'));
        
        const calculateStats = (items) => {
          if (items.length === 0) return { count: 0, totalSize: 0, avgLoadTime: 0 };
          const totalSize = items.reduce((sum, item) => sum + (item.transferSize || 0), 0);
          const avgLoadTime = items.reduce((sum, item) => sum + item.duration, 0) / items.length;
          return { count: items.length, totalSize, avgLoadTime };
        };
        
        return {
          scripts: calculateStats(scripts),
          styles: calculateStats(styles),
          fonts: calculateStats(fonts),
          images: calculateStats(images),
          total_resources: resources.length,
          largest_resources: resources
            .sort((a, b) => (b.transferSize || 0) - (a.transferSize || 0))
            .slice(0, 10)
            .map(r => ({
              name: r.name.split('/').pop(),
              size_kb: Math.round((r.transferSize || 0) / 1024),
              load_time_ms: Math.round(r.duration)
            }))
        };
      });
      
      // Analyze bundle composition
      const bundleAnalysis = {
        ...resourceAnalysis,
        total_js_size_kb: Math.round(resourceAnalysis.scripts.totalSize / 1024),
        total_css_size_kb: Math.round(resourceAnalysis.styles.totalSize / 1024),
        total_font_size_kb: Math.round(resourceAnalysis.fonts.totalSize / 1024),
        total_image_size_kb: Math.round(resourceAnalysis.images.totalSize / 1024),
        performance_score: this.calculateBundlePerformanceScore(resourceAnalysis),
        recommendations: this.generateBundleRecommendations(resourceAnalysis)
      };
      
      this.results.bundle_analysis.push({
        test_name: 'Bundle Performance Analysis',
        ...bundleAnalysis,
        status: bundleAnalysis.performance_score > 80 ? 'PASS' : 
                bundleAnalysis.performance_score > 60 ? 'WARN' : 'FAIL',
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      this.results.bundle_analysis.push({
        test_name: 'Bundle Performance Analysis',
        status: 'FAILED',
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
    
    spinner.succeed(chalk.green('Bundle performance analysis completed'));
  }

  calculateBundlePerformanceScore(analysis) {
    let score = 100;
    
    // Penalize large JavaScript bundles
    const jsSize = analysis.scripts.totalSize / 1024; // KB
    if (jsSize > 1000) score -= 30; // > 1MB
    else if (jsSize > 500) score -= 15; // > 500KB
    else if (jsSize > 250) score -= 5; // > 250KB
    
    // Penalize slow loading resources
    if (analysis.scripts.avgLoadTime > 1000) score -= 20; // > 1s
    else if (analysis.scripts.avgLoadTime > 500) score -= 10; // > 500ms
    
    // Penalize too many requests
    if (analysis.total_resources > 100) score -= 20;
    else if (analysis.total_resources > 50) score -= 10;
    
    // Penalize large individual resources
    const largeResources = analysis.largest_resources.filter(r => r.size_kb > 100).length;
    score -= largeResources * 5;
    
    return Math.max(0, score);
  }

  generateBundleRecommendations(analysis) {
    const recommendations = [];
    
    if (analysis.scripts.totalSize > 1024 * 1024) { // > 1MB
      recommendations.push('Consider code splitting to reduce JavaScript bundle size');
    }
    
    if (analysis.scripts.count > 10) {
      recommendations.push('Bundle JavaScript files to reduce HTTP requests');
    }
    
    if (analysis.images.totalSize > 1024 * 1024) { // > 1MB
      recommendations.push('Optimize images with compression and modern formats (WebP, AVIF)');
    }
    
    if (analysis.fonts.totalSize > 500 * 1024) { // > 500KB
      recommendations.push('Optimize font loading with font-display: swap and subset fonts');
    }
    
    const slowResources = analysis.largest_resources.filter(r => r.load_time_ms > 1000);
    if (slowResources.length > 0) {
      recommendations.push('Optimize slow-loading resources or implement lazy loading');
    }
    
    return recommendations;
  }

  evaluateRenderingPerformance(metrics, navigationTime) {
    let score = 'PASS';
    
    if (navigationTime > 3000 || 
        (metrics.firstContentfulPaint && metrics.firstContentfulPaint > 1500) ||
        (metrics.largestContentfulPaint && metrics.largestContentfulPaint > 2500) ||
        metrics.domNodeCount > 2000) {
      score = 'FAIL';
    } else if (navigationTime > 2000 || 
               (metrics.firstContentfulPaint && metrics.firstContentfulPaint > 1000) ||
               metrics.domNodeCount > 1500) {
      score = 'WARN';
    }
    
    return score;
  }

  async generateReport() {
    const reportPath = path.join(__dirname, '..', 'reports', `component-performance-${Date.now()}.json`);
    
    // Calculate summary
    const summary = {
      rendering_tests: {
        total: this.results.rendering_tests.length,
        passed: this.results.rendering_tests.filter(t => t.status === 'PASS').length,
        warnings: this.results.rendering_tests.filter(t => t.status === 'WARN').length,
        failed: this.results.rendering_tests.filter(t => t.status === 'FAIL').length
      },
      interaction_tests: {
        total: this.results.interaction_tests.length,
        passed: this.results.interaction_tests.filter(t => t.status === 'PASS').length,
        failed: this.results.interaction_tests.filter(t => t.status === 'FAIL').length
      },
      memory_tests: {
        total: this.results.memory_tests.length,
        passed: this.results.memory_tests.filter(t => t.status === 'PASS').length,
        warnings: this.results.memory_tests.filter(t => t.status === 'WARN').length,
        failed: this.results.memory_tests.filter(t => t.status === 'FAIL').length
      },
      bundle_analysis: {
        total: this.results.bundle_analysis.length,
        passed: this.results.bundle_analysis.filter(t => t.status === 'PASS').length,
        warnings: this.results.bundle_analysis.filter(t => t.status === 'WARN').length,
        failed: this.results.bundle_analysis.filter(t => t.status === 'FAIL').length
      }
    };

    const report = {
      timestamp: new Date().toISOString(),
      summary,
      results: this.results,
      recommendations: this.generateOverallRecommendations()
    };

    // Ensure reports directory exists
    const reportsDir = path.dirname(reportPath);
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }

    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    // Console output
    console.log(chalk.blue('\n🧪 Component Performance Test Results:'));
    console.log(chalk.green(`✅ Rendering Tests Passed: ${summary.rendering_tests.passed}/${summary.rendering_tests.total}`));
    console.log(chalk.green(`✅ Interaction Tests Passed: ${summary.interaction_tests.passed}/${summary.interaction_tests.total}`));
    console.log(chalk.green(`✅ Memory Tests Passed: ${summary.memory_tests.passed}/${summary.memory_tests.total}`));
    console.log(chalk.green(`✅ Bundle Analysis Passed: ${summary.bundle_analysis.passed}/${summary.bundle_analysis.total}`));
    console.log(chalk.gray(`📁 Report saved: ${reportPath}`));
  }

  generateOverallRecommendations() {
    const recommendations = [];
    
    // Analyze failing tests for recommendations
    const failedRendering = this.results.rendering_tests.filter(t => t.status === 'FAIL');
    if (failedRendering.length > 0) {
      recommendations.push('Optimize component rendering performance with React.memo, useMemo, and useCallback');
    }
    
    const failedInteractions = this.results.interaction_tests.filter(t => t.status === 'FAIL');
    if (failedInteractions.length > 0) {
      recommendations.push('Improve interaction responsiveness by debouncing input handlers and optimizing event listeners');
    }
    
    const memoryIssues = this.results.memory_tests.filter(t => t.status === 'FAIL');
    if (memoryIssues.length > 0) {
      recommendations.push('Address memory leaks by cleaning up event listeners, subscriptions, and timers in useEffect cleanup');
    }
    
    return recommendations;
  }
}

// Run tests if called directly
if (require.main === module) {
  const tester = new ComponentPerformanceTester();
  tester.runAllTests().catch(console.error);
}

module.exports = ComponentPerformanceTester;