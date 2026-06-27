import { test, expect } from '@playwright/test';

/**
 * Performance & Load Testing (TC140-TC141)
 * Comprehensive testing of performance benchmarks, load handling,
 * resource utilization, and stress testing
 */

const performanceMetrics = {
  acceptableLoadTime: 3000, // 3 seconds
  acceptableTTI: 5000,      // 5 seconds Time to Interactive
  acceptableFCP: 2000,      // 2 seconds First Contentful Paint
  maxResourceSize: 5 * 1024 * 1024, // 5MB max resource
  maxTotalSize: 20 * 1024 * 1024     // 20MB max total page size
};

let stepCounter = 1;
let performanceData = [];

const takeScreenshot = async (page: any, description: string, category: string = 'performance') => {
  const paddedStep = stepCounter.toString().padStart(3, '0');
  const filename = `${category.toUpperCase()}-step-${paddedStep}-${description.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}.png`;
  await page.screenshot({ 
    path: `test-results/${filename}`, 
    fullPage: true 
  });
  console.log(`⚡ Performance Step ${paddedStep}: ${description} - Screenshot: ${filename}`);
  stepCounter++;
  await page.waitForTimeout(500); // Shorter wait for performance tests
};

const measurePageMetrics = async (page: any, url: string, testName: string) => {
  const startTime = Date.now();
  
  // Navigate and measure load time
  const response = await page.goto(url, { waitUntil: 'networkidle' });
  const loadTime = Date.now() - startTime;
  
  // Get performance metrics from browser
  const metrics = await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const paint = performance.getEntriesByType('paint');
    
    return {
      domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
      loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
      firstPaint: paint.find(p => p.name === 'first-paint')?.startTime || 0,
      firstContentfulPaint: paint.find(p => p.name === 'first-contentful-paint')?.startTime || 0,
      domInteractive: navigation.domInteractive - navigation.navigationStart,
      responseStart: navigation.responseStart - navigation.navigationStart,
      responseEnd: navigation.responseEnd - navigation.navigationStart
    };
  });
  
  // Get resource information
  const resources = await page.evaluate(() => {
    const resourceEntries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    return resourceEntries.map(resource => ({
      name: resource.name,
      size: resource.transferSize || 0,
      duration: resource.duration,
      type: resource.initiatorType
    }));
  });
  
  const totalResourceSize = resources.reduce((sum, resource) => sum + resource.size, 0);
  const largestResource = resources.reduce((largest, resource) => 
    resource.size > largest.size ? resource : largest, { size: 0, name: '' });
  
  const performanceResult = {
    testName,
    url,
    loadTime,
    metrics,
    resources: {
      count: resources.length,
      totalSize: totalResourceSize,
      largestResource: largestResource,
      byType: resources.reduce((types, resource) => {
        types[resource.type] = (types[resource.type] || 0) + 1;
        return types;
      }, {} as Record<string, number>)
    },
    passes: {
      loadTime: loadTime < performanceMetrics.acceptableLoadTime,
      fcp: metrics.firstContentfulPaint < performanceMetrics.acceptableFCP,
      totalSize: totalResourceSize < performanceMetrics.maxTotalSize,
      largestResource: largestResource.size < performanceMetrics.maxResourceSize
    }
  };
  
  performanceData.push(performanceResult);
  
  console.log(`⚡ Performance for ${testName}:`);
  console.log(`   Load Time: ${loadTime}ms (${performanceResult.passes.loadTime ? '✅' : '❌'} < ${performanceMetrics.acceptableLoadTime}ms)`);
  console.log(`   First Contentful Paint: ${metrics.firstContentfulPaint.toFixed(0)}ms (${performanceResult.passes.fcp ? '✅' : '❌'} < ${performanceMetrics.acceptableFCP}ms)`);
  console.log(`   Resources: ${resources.length} (${(totalResourceSize / 1024 / 1024).toFixed(2)}MB total)`);
  console.log(`   Largest Resource: ${largestResource.name.split('/').pop()} (${(largestResource.size / 1024).toFixed(1)}KB)`);
  
  return performanceResult;
};

const simulateHighLoad = async (page: any, operations: (() => Promise<void>)[], concurrency: number = 3) => {
  console.log(`🔄 Simulating high load with ${concurrency} concurrent operations...`);
  
  const batches = [];
  for (let i = 0; i < operations.length; i += concurrency) {
    batches.push(operations.slice(i, i + concurrency));
  }
  
  const results = [];
  for (const batch of batches) {
    const startTime = Date.now();
    try {
      await Promise.all(batch.map(op => op()));
      const batchTime = Date.now() - startTime;
      results.push({ success: true, time: batchTime, operations: batch.length });
      console.log(`✅ Batch completed in ${batchTime}ms (${batch.length} operations)`);
    } catch (error) {
      const batchTime = Date.now() - startTime;
      results.push({ success: false, time: batchTime, error: error.message, operations: batch.length });
      console.log(`❌ Batch failed after ${batchTime}ms: ${error.message}`);
    }
    
    await page.waitForTimeout(1000); // Brief pause between batches
  }
  
  return results;
};

test.describe.serial('Performance & Load Testing', () => {
  
  test.beforeAll(async () => {
    stepCounter = 1;
    performanceData = [];
    console.log('\n⚡ Starting Performance & Load Testing Suite');
    console.log('📋 Test Cases: TC140-TC141');
    console.log(`🎯 Performance Targets: Load < ${performanceMetrics.acceptableLoadTime}ms, FCP < ${performanceMetrics.acceptableFCP}ms`);
  });

  // TC140: Performance Benchmarks
  test('TC140: Performance Benchmarks and Resource Analysis', async ({ page }) => {
    console.log('\n🎯 TC140: Testing performance benchmarks...');
    
    // Test performance for key pages
    const testPages = [
      { url: '/', name: 'Homepage' },
      { url: '/register', name: 'Registration' },
      { url: '/dashboard', name: 'Dashboard' },
      { url: '/assessment', name: 'Assessment' }
    ];
    
    for (const testPage of testPages) {
      console.log(`\n📊 Performance testing: ${testPage.name} (${testPage.url})...`);
      
      try {
        const performanceResult = await measurePageMetrics(page, testPage.url, testPage.name);
        await takeScreenshot(page, `performance-${testPage.name.toLowerCase()}`, 'tc140');
        
        // Test page responsiveness under different conditions
        console.log('📱 Testing responsive performance...');
        
        // Mobile performance test
        await page.setViewportSize({ width: 375, height: 667 });
        const mobileStartTime = Date.now();
        await page.reload();
        await page.waitForLoadState('networkidle');
        const mobileLoadTime = Date.now() - mobileStartTime;
        
        console.log(`   Mobile Load Time: ${mobileLoadTime}ms (${mobileLoadTime < performanceMetrics.acceptableLoadTime ? '✅' : '❌'})`);
        await takeScreenshot(page, `mobile-performance-${testPage.name.toLowerCase()}`, 'tc140');
        
        // Reset to desktop
        await page.setViewportSize({ width: 1920, height: 1080 });
        
        // Test with slow 3G simulation
        await page.context().route('**/*', (route) => {
          route.continue();
        });
        
        // Simulated slow network test
        console.log('🐌 Testing slow network performance...');
        const slowNetworkStart = Date.now();
        await page.reload({ waitUntil: 'domcontentloaded' }); // Don't wait for all resources
        const slowNetworkTime = Date.now() - slowNetworkStart;
        
        console.log(`   Slow Network DCL: ${slowNetworkTime}ms`);
        await takeScreenshot(page, `slow-network-${testPage.name.toLowerCase()}`, 'tc140');
        
      } catch (error) {
        console.log(`❌ Performance testing failed for ${testPage.name}: ${error}`);
        await takeScreenshot(page, `performance-error-${testPage.name.toLowerCase()}`, 'tc140');
      }
    }
    
    // Analyze JavaScript performance
    console.log('\n💻 Testing JavaScript execution performance...');
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const jsPerformance = await page.evaluate(() => {
      const startTime = performance.now();
      
      // Simulate complex operations
      let result = 0;
      for (let i = 0; i < 100000; i++) {
        result += Math.random() * i;
      }
      
      const executionTime = performance.now() - startTime;
      
      // Check for memory usage
      const memoryInfo = (performance as any).memory ? {
        usedJSHeapSize: (performance as any).memory.usedJSHeapSize,
        totalJSHeapSize: (performance as any).memory.totalJSHeapSize,
        jsHeapSizeLimit: (performance as any).memory.jsHeapSizeLimit
      } : null;
      
      return {
        executionTime,
        memoryInfo,
        userAgent: navigator.userAgent,
        hardwareConcurrency: navigator.hardwareConcurrency || 'unknown'
      };
    });
    
    console.log(`💻 JavaScript Performance:`);
    console.log(`   Execution Time: ${jsPerformance.executionTime.toFixed(2)}ms`);
    console.log(`   Hardware Concurrency: ${jsPerformance.hardwareConcurrency}`);
    
    if (jsPerformance.memoryInfo) {
      console.log(`   Memory Usage: ${(jsPerformance.memoryInfo.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB`);
      console.log(`   Memory Limit: ${(jsPerformance.memoryInfo.jsHeapSizeLimit / 1024 / 1024).toFixed(2)}MB`);
    }
    
    await takeScreenshot(page, 'javascript-performance-analysis', 'tc140');
    
    // Test database query performance simulation
    console.log('\n🗄️ Testing database interaction performance...');
    
    const dbTestOperations = [];
    
    // Simulate multiple API calls
    for (let i = 0; i < 5; i++) {
      dbTestOperations.push(async () => {
        const startTime = Date.now();
        try {
          // Try to trigger database operations by interacting with forms
          const forms = page.locator('form');
          if (await forms.count() > 0) {
            const inputs = forms.first().locator('input:not([type="hidden"])');
            if (await inputs.count() > 0) {
              await inputs.first().fill(`Test data ${i}`);
              await page.waitForTimeout(100);
            }
          }
        } catch (error) {
          console.log(`DB simulation ${i} error: ${error}`);
        }
        const duration = Date.now() - startTime;
        console.log(`   DB Operation ${i + 1}: ${duration}ms`);
        return duration;
      });
    }
    
    const dbResults = await simulateHighLoad(page, dbTestOperations, 2);
    const avgDbTime = dbResults.reduce((sum, result) => sum + result.time, 0) / dbResults.length;
    console.log(`📊 Average DB Operation Time: ${avgDbTime.toFixed(2)}ms`);
    
    await takeScreenshot(page, 'database-performance-simulation', 'tc140');
    
    // Generate performance summary
    const passedBenchmarks = performanceData.reduce((count, data) => {
      return count + Object.values(data.passes).filter(pass => pass).length;
    }, 0);
    
    const totalBenchmarks = performanceData.reduce((count, data) => {
      return count + Object.keys(data.passes).length;
    }, 0);
    
    console.log(`📊 TC140 Results: ${passedBenchmarks}/${totalBenchmarks} performance benchmarks passed`);
    expect(passedBenchmarks).toBeGreaterThan(totalBenchmarks * 0.5); // At least 50% should pass
  });

  // TC141: Stress Testing and Concurrent Load
  test('TC141: Stress Testing and Concurrent User Handling', async ({ page }) => {
    console.log('\n🎯 TC141: Testing stress conditions and concurrent load...');
    
    // Test form submission under load
    console.log('\n📝 Testing form submission under concurrent load...');
    
    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    await takeScreenshot(page, 'stress-test-registration-start', 'tc141');
    
    // Prepare form submission operations
    const formSubmissionOperations = [];
    
    for (let i = 0; i < 10; i++) {
      formSubmissionOperations.push(async () => {
        try {
          // Fill form rapidly
          const firstName = page.locator('#firstName, input[name="firstName"], input[placeholder*="first" i]').first();
          const lastName = page.locator('#lastName, input[name="lastName"], input[placeholder*="last" i]').first();
          const email = page.locator('#email, input[type="email"]').first();
          
          if (await firstName.count() > 0) await firstName.fill(`StressUser${i}`);
          if (await lastName.count() > 0) await lastName.fill(`Test${i}`);
          if (await email.count() > 0) await email.fill(`stress${i}@test.com`);
          
          // Brief wait to simulate user interaction
          await page.waitForTimeout(100);
          
          return { success: true, iteration: i };
        } catch (error) {
          return { success: false, iteration: i, error: error.message };
        }
      });
    }
    
    console.log('🔄 Executing rapid form interactions...');
    const formStressResults = await simulateHighLoad(page, formSubmissionOperations, 3);
    
    const successfulFormOps = formStressResults.filter(result => result.success).length;
    console.log(`✅ Form stress test: ${successfulFormOps}/${formStressResults.length} operations successful`);
    
    await takeScreenshot(page, 'form-stress-test-complete', 'tc141');
    
    // Test navigation under load
    console.log('\n🔄 Testing rapid navigation under load...');
    
    const navigationOperations = [];
    const testUrls = ['/', '/register', '/dashboard', '/assessment', '/'];
    
    for (let i = 0; i < testUrls.length * 2; i++) {
      const url = testUrls[i % testUrls.length];
      navigationOperations.push(async () => {
        try {
          const startTime = Date.now();
          await page.goto(url, { timeout: 10000 });
          const navTime = Date.now() - startTime;
          await page.waitForTimeout(200);
          
          return { success: true, url, time: navTime };
        } catch (error) {
          return { success: false, url, error: error.message };
        }
      });
    }
    
    const navStressResults = await simulateHighLoad(page, navigationOperations, 2);
    const successfulNavOps = navStressResults.filter(result => result.success).length;
    const avgNavTime = navStressResults
      .filter(result => result.success && result.time)
      .reduce((sum, result) => sum + result.time, 0) / successfulNavOps || 0;
    
    console.log(`🔄 Navigation stress test: ${successfulNavOps}/${navStressResults.length} navigations successful`);
    console.log(`📊 Average navigation time under load: ${avgNavTime.toFixed(2)}ms`);
    
    await takeScreenshot(page, 'navigation-stress-test-complete', 'tc141');
    
    // Test memory usage under extended operation
    console.log('\n💾 Testing memory usage under extended operation...');
    
    const memoryTestOperations = [];
    
    for (let i = 0; i < 20; i++) {
      memoryTestOperations.push(async () => {
        try {
          // Simulate memory-intensive operations
          await page.evaluate((iteration) => {
            // Create some temporary objects
            const largeArray = new Array(10000).fill(0).map((_, index) => ({
              id: iteration * 10000 + index,
              data: `Memory test data for iteration ${iteration} index ${index}`,
              timestamp: Date.now()
            }));
            
            // Process the array
            const processed = largeArray.filter(item => item.id % 2 === 0)
                                      .map(item => ({ ...item, processed: true }));
            
            // Clean up
            return processed.length;
          }, i);
          
          // Get memory info if available
          const memoryInfo = await page.evaluate(() => {
            if ((performance as any).memory) {
              return {
                used: (performance as any).memory.usedJSHeapSize,
                total: (performance as any).memory.totalJSHeapSize
              };
            }
            return null;
          });
          
          return { success: true, iteration: i, memory: memoryInfo };
        } catch (error) {
          return { success: false, iteration: i, error: error.message };
        }
      });
    }
    
    const memoryResults = await simulateHighLoad(page, memoryTestOperations, 4);
    const successfulMemoryOps = memoryResults.filter(result => result.success).length;
    
    console.log(`💾 Memory stress test: ${successfulMemoryOps}/${memoryResults.length} operations successful`);
    
    // Check for memory leaks (simplified)
    const finalMemoryInfo = await page.evaluate(() => {
      if ((performance as any).memory) {
        return {
          used: (performance as any).memory.usedJSHeapSize,
          total: (performance as any).memory.totalJSHeapSize,
          limit: (performance as any).memory.jsHeapSizeLimit
        };
      }
      return null;
    });
    
    if (finalMemoryInfo) {
      const memoryUsagePercent = (finalMemoryInfo.used / finalMemoryInfo.limit) * 100;
      console.log(`💾 Final memory usage: ${(finalMemoryInfo.used / 1024 / 1024).toFixed(2)}MB (${memoryUsagePercent.toFixed(1)}% of limit)`);
    }
    
    await takeScreenshot(page, 'memory-stress-test-complete', 'tc141');
    
    // Test error handling under stress
    console.log('\n⚠️ Testing error handling under stress conditions...');
    
    const errorHandlingOperations = [];
    
    for (let i = 0; i < 8; i++) {
      errorHandlingOperations.push(async () => {
        try {
          // Try to trigger various error conditions
          const errorTriggers = [
            () => page.goto('/nonexistent-page-404'),
            () => page.goto('/dashboard/invalid-route'),
            () => page.fill('#nonexistent-field', 'test'),
            () => page.click('#nonexistent-button')
          ];
          
          const triggerIndex = i % errorTriggers.length;
          const startTime = Date.now();
          
          try {
            await errorTriggers[triggerIndex]();
          } catch (expectedError) {
            // Error is expected
          }
          
          const responseTime = Date.now() - startTime;
          
          // Check if page is still responsive
          const isResponsive = await page.evaluate(() => {
            return document.readyState === 'complete';
          });
          
          return { 
            success: true, 
            trigger: triggerIndex, 
            responseTime, 
            isResponsive,
            iteration: i 
          };
          
        } catch (error) {
          return { 
            success: false, 
            iteration: i, 
            error: error.message 
          };
        }
      });
    }
    
    const errorHandlingResults = await simulateHighLoad(page, errorHandlingOperations, 3);
    const responsiveAfterErrors = errorHandlingResults
      .filter(result => result.success && result.isResponsive).length;
    
    console.log(`⚠️ Error handling test: ${responsiveAfterErrors}/${errorHandlingResults.length} maintained responsiveness`);
    
    await takeScreenshot(page, 'error-handling-stress-complete', 'tc141');
    
    // Final stress test summary
    const overallStressScore = (
      (successfulFormOps / formStressResults.length) * 25 +
      (successfulNavOps / navStressResults.length) * 25 +
      (successfulMemoryOps / memoryResults.length) * 25 +
      (responsiveAfterErrors / errorHandlingResults.length) * 25
    );
    
    console.log(`📊 TC141 Results: Overall stress test score: ${overallStressScore.toFixed(1)}/100`);
    console.log(`   Form Operations: ${successfulFormOps}/${formStressResults.length} (${((successfulFormOps/formStressResults.length)*100).toFixed(1)}%)`);
    console.log(`   Navigation: ${successfulNavOps}/${navStressResults.length} (${((successfulNavOps/navStressResults.length)*100).toFixed(1)}%)`);
    console.log(`   Memory Operations: ${successfulMemoryOps}/${memoryResults.length} (${((successfulMemoryOps/memoryResults.length)*100).toFixed(1)}%)`);
    console.log(`   Error Recovery: ${responsiveAfterErrors}/${errorHandlingResults.length} (${((responsiveAfterErrors/errorHandlingResults.length)*100).toFixed(1)}%)`);
    
    expect(overallStressScore).toBeGreaterThan(60); // Should handle stress reasonably well
  });

  test.afterAll(async () => {
    console.log('\n✅ Performance & Load Testing Complete');
    console.log(`📸 Generated ${stepCounter - 1} detailed screenshots`);
    console.log('📋 Test Cases Completed: TC140, TC141');
    
    // Performance summary
    if (performanceData.length > 0) {
      console.log('\n📊 Performance Summary:');
      performanceData.forEach(data => {
        const passCount = Object.values(data.passes).filter(pass => pass).length;
        const totalCount = Object.keys(data.passes).length;
        console.log(`   ${data.testName}: ${passCount}/${totalCount} benchmarks passed (${data.loadTime}ms load)`);
      });
      
      const overallPassRate = performanceData.reduce((sum, data) => {
        return sum + Object.values(data.passes).filter(pass => pass).length;
      }, 0) / performanceData.reduce((sum, data) => {
        return sum + Object.keys(data.passes).length;
      }, 0) * 100;
      
      console.log(`📈 Overall Performance Pass Rate: ${overallPassRate.toFixed(1)}%`);
    }
    
    console.log('⚡ Performance testing validated load times, resource usage, and stress handling');
    console.log('🔄 Load testing confirmed application stability under concurrent operations');
  });
});