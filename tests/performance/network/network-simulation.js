const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const ora = require('ora');
const config = require('../config/performance-config');

// Network Condition Simulation and Testing
class NetworkSimulator {
  constructor() {
    this.results = {
      network_condition_tests: [],
      geographic_latency_tests: [],
      connection_quality_tests: [],
      offline_behavior_tests: []
    };
    this.browser = null;
  }

  async runAllTests() {
    console.log(chalk.blue('🌐 Starting Network Condition Simulation Tests'));
    
    try {
      this.browser = await puppeteer.launch({
        headless: 'new',
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-background-timer-throttling',
          '--disable-backgrounding-occluded-windows',
          '--disable-renderer-backgrounding'
        ]
      });
      
      await this.testNetworkConditions();
      await this.testGeographicLatency();
      await this.testConnectionQuality();
      await this.testOfflineBehavior();
      
      await this.generateReport();
      
    } catch (error) {
      console.error(chalk.red('❌ Network simulation failed:'), error.message);
    } finally {
      if (this.browser) {
        await this.browser.close();
      }
    }
  }

  async testNetworkConditions() {
    const spinner = ora('Testing different network conditions...').start();
    
    const networkConditions = {
      'wifi': {
        offline: false,
        downloadThroughput: 10 * 1024 * 1024 / 8, // 10 Mbps
        uploadThroughput: 10 * 1024 * 1024 / 8,   // 10 Mbps
        latency: 10
      },
      '4g': config.networkConditions['4g'],
      '3g': config.networkConditions['3g'],
      'slow3g': config.networkConditions['slow3g'],
      'edge': {
        offline: false,
        downloadThroughput: 250 * 1024 / 8,  // 250 kbps
        uploadThroughput: 250 * 1024 / 8,   // 250 kbps  
        latency: 840
      }
    };

    const testPages = [
      { name: 'Landing Page', url: '/', priority: 'high' },
      { name: 'Login', url: '/login', priority: 'high' },
      { name: 'Dashboard Individual', url: '/dashboard/individual', priority: 'high' },
      { name: 'Messages', url: '/messages', priority: 'medium' },
      { name: 'Profile', url: '/profile', priority: 'medium' }
    ];

    for (const [conditionName, condition] of Object.entries(networkConditions)) {
      spinner.text = `Testing ${conditionName.toUpperCase()} network condition`;
      
      for (const testPage of testPages) {
        try {
          const result = await this.testPageWithNetworkCondition(testPage, conditionName, condition);
          this.results.network_condition_tests.push(result);
        } catch (error) {
          this.results.network_condition_tests.push({
            page: testPage.name,
            url: testPage.url,
            network_condition: conditionName,
            status: 'FAILED',
            error: error.message,
            timestamp: new Date().toISOString()
          });
        }
      }
    }
    
    spinner.succeed(chalk.green('Network condition tests completed'));
  }

  async testPageWithNetworkCondition(testPage, conditionName, condition) {
    const page = await this.browser.newPage();
    
    try {
      // Set network conditions
      const client = await page.target().createCDPSession();
      await client.send('Network.enable');
      await client.send('Network.emulateNetworkConditions', condition);

      // Set up performance monitoring
      await page.evaluateOnNewDocument(() => {
        window.performanceData = {
          navigationStart: 0,
          domContentLoaded: 0,
          loadComplete: 0,
          firstPaint: 0,
          firstContentfulPaint: 0
        };

        document.addEventListener('DOMContentLoaded', () => {
          window.performanceData.domContentLoaded = Date.now();
        });

        window.addEventListener('load', () => {
          window.performanceData.loadComplete = Date.now();
          
          // Get paint timings
          const paintEntries = performance.getEntriesByType('paint');
          paintEntries.forEach(entry => {
            if (entry.name === 'first-paint') {
              window.performanceData.firstPaint = entry.startTime;
            }
            if (entry.name === 'first-contentful-paint') {
              window.performanceData.firstContentfulPaint = entry.startTime;
            }
          });
        });
      });

      const navigationStart = Date.now();
      
      // Navigate with timeout based on network condition
      const timeout = this.getTimeoutForCondition(conditionName);
      await page.goto(`http://localhost:3000${testPage.url}`, {
        waitUntil: 'networkidle2',
        timeout
      });
      
      const navigationEnd = Date.now();
      
      // Wait for additional content to load
      await page.waitForTimeout(2000);
      
      // Get performance metrics
      const performanceMetrics = await page.evaluate(() => {
        return {
          ...window.performanceData,
          resourceCount: performance.getEntriesByType('resource').length,
          totalTransferSize: performance.getEntriesByType('resource')
            .reduce((sum, resource) => sum + (resource.transferSize || 0), 0),
          connectionInfo: navigator.connection ? {
            effectiveType: navigator.connection.effectiveType,
            downlink: navigator.connection.downlink,
            rtt: navigator.connection.rtt
          } : null
        };
      });

      // Test key interactions
      const interactionMetrics = await this.testInteractionsWithNetwork(page, conditionName);
      
      // Calculate metrics
      const totalLoadTime = navigationEnd - navigationStart;
      const timeToInteractive = performanceMetrics.loadComplete - navigationStart;
      
      // Determine status based on thresholds
      const status = this.evaluateNetworkPerformance(
        conditionName, 
        totalLoadTime, 
        performanceMetrics.firstContentfulPaint,
        timeToInteractive
      );

      return {
        page: testPage.name,
        url: testPage.url,
        priority: testPage.priority,
        network_condition: conditionName,
        network_settings: condition,
        total_load_time_ms: totalLoadTime,
        time_to_interactive_ms: timeToInteractive,
        first_contentful_paint_ms: performanceMetrics.firstContentfulPaint,
        dom_content_loaded_ms: performanceMetrics.domContentLoaded - navigationStart,
        resource_count: performanceMetrics.resourceCount,
        total_transfer_size_kb: Math.round(performanceMetrics.totalTransferSize / 1024),
        connection_info: performanceMetrics.connectionInfo,
        interaction_metrics: interactionMetrics,
        status,
        timestamp: new Date().toISOString()
      };

    } finally {
      await page.close();
    }
  }

  async testInteractionsWithNetwork(page, conditionName) {
    const interactions = [];
    
    try {
      // Test button click responsiveness
      const buttons = await page.$$('button:not([disabled])');
      if (buttons.length > 0) {
        const startTime = Date.now();
        await buttons[0].click();
        await page.waitForTimeout(100);
        const endTime = Date.now();
        
        interactions.push({
          type: 'button_click',
          duration_ms: endTime - startTime,
          network_condition: conditionName
        });
      }
      
      // Test form input
      const inputs = await page.$$('input[type="text"], input[type="email"]');
      if (inputs.length > 0) {
        const startTime = Date.now();
        await inputs[0].click();
        await inputs[0].type('test input');
        const endTime = Date.now();
        
        interactions.push({
          type: 'form_input',
          duration_ms: endTime - startTime,
          network_condition: conditionName
        });
      }
      
      // Test navigation (if applicable)
      const navLinks = await page.$$('a[href^="/"], .nav-link');
      if (navLinks.length > 0) {
        const startTime = Date.now();
        await Promise.race([
          navLinks[0].click(),
          page.waitForTimeout(5000) // Max 5 seconds wait
        ]);
        const endTime = Date.now();
        
        interactions.push({
          type: 'navigation',
          duration_ms: endTime - startTime,
          network_condition: conditionName
        });
      }
      
    } catch (error) {
      console.warn(`Interaction test failed for ${conditionName}:`, error.message);
    }
    
    return interactions;
  }

  async testGeographicLatency() {
    const spinner = ora('Testing geographic latency simulation...').start();
    
    // Simulate different geographic locations with varying latency
    const locations = {
      'local': { latency: 10, description: 'Local server (same city)' },
      'regional': { latency: 50, description: 'Regional server (same country)' },
      'continental': { latency: 150, description: 'Continental server (different country)' },
      'intercontinental': { latency: 300, description: 'Intercontinental server' },
      'satellite': { latency: 600, description: 'Satellite connection' }
    };

    for (const [locationName, locationData] of Object.entries(locations)) {
      try {
        const page = await this.browser.newPage();
        const client = await page.target().createCDPSession();
        
        await client.send('Network.enable');
        await client.send('Network.emulateNetworkConditions', {
          offline: false,
          downloadThroughput: 4 * 1024 * 1024 / 8, // 4 Mbps
          uploadThroughput: 1 * 1024 * 1024 / 8,   // 1 Mbps
          latency: locationData.latency
        });

        // Test API calls with geographic latency
        const apiTests = await this.testAPICallsWithLatency(page, locationData.latency);
        
        // Test WebSocket connections
        const websocketTests = await this.testWebSocketLatency(page, locationData.latency);
        
        this.results.geographic_latency_tests.push({
          location: locationName,
          description: locationData.description,
          simulated_latency_ms: locationData.latency,
          api_tests: apiTests,
          websocket_tests: websocketTests,
          status: this.evaluateLatencyPerformance(apiTests, websocketTests, locationData.latency),
          timestamp: new Date().toISOString()
        });
        
        await page.close();
        
      } catch (error) {
        this.results.geographic_latency_tests.push({
          location: locationName,
          description: locationData.description,
          status: 'FAILED',
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
    }
    
    spinner.succeed(chalk.green('Geographic latency tests completed'));
  }

  async testAPICallsWithLatency(page, expectedLatency) {
    await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle0' });
    
    const apiResults = [];
    
    // Test various API endpoints
    const apiEndpoints = [
      '/auth/v1/token',
      '/rest/v1/user_profiles',
      '/rest/v1/couple_profiles',
      '/functions/v1/calculate-compatibility'
    ];

    for (const endpoint of apiEndpoints) {
      try {
        const result = await page.evaluate(async (endpoint, baseUrl) => {
          const startTime = Date.now();
          
          try {
            const response = await fetch(`${baseUrl}${endpoint}`, {
              method: 'GET',
              headers: {
                'Authorization': 'Bearer test-token',
                'apikey': 'test-key'
              }
            });
            
            const endTime = Date.now();
            
            return {
              endpoint,
              status: response.status,
              response_time_ms: endTime - startTime,
              success: response.ok
            };
          } catch (error) {
            return {
              endpoint,
              status: 'ERROR',
              response_time_ms: Date.now() - startTime,
              success: false,
              error: error.message
            };
          }
        }, endpoint, process.env.VITE_SUPABASE_URL || 'http://localhost:54321');
        
        apiResults.push(result);
        
      } catch (error) {
        apiResults.push({
          endpoint,
          status: 'FAILED',
          error: error.message,
          success: false
        });
      }
    }
    
    return apiResults;
  }

  async testWebSocketLatency(page, expectedLatency) {
    try {
      const websocketResult = await page.evaluate(async (expectedLatency) => {
        return new Promise((resolve) => {
          const startTime = Date.now();
          const ws = new WebSocket('ws://localhost:3001');
          
          const timeout = setTimeout(() => {
            ws.close();
            resolve({
              connection_established: false,
              connection_time_ms: Date.now() - startTime,
              error: 'Connection timeout'
            });
          }, 10000);
          
          ws.onopen = () => {
            clearTimeout(timeout);
            const connectionTime = Date.now() - startTime;
            
            // Test message round trip
            const messageStart = Date.now();
            ws.send(JSON.stringify({ type: 'ping', timestamp: messageStart }));
            
            ws.onmessage = (event) => {
              const messageEnd = Date.now();
              const data = JSON.parse(event.data);
              
              ws.close();
              resolve({
                connection_established: true,
                connection_time_ms: connectionTime,
                message_round_trip_ms: messageEnd - messageStart,
                expected_latency_ms: expectedLatency
              });
            };
            
            // Fallback if no message response
            setTimeout(() => {
              ws.close();
              resolve({
                connection_established: true,
                connection_time_ms: connectionTime,
                message_round_trip_ms: null,
                note: 'No message response received'
              });
            }, 5000);
          };
          
          ws.onerror = (error) => {
            clearTimeout(timeout);
            resolve({
              connection_established: false,
              connection_time_ms: Date.now() - startTime,
              error: 'WebSocket error'
            });
          };
        });
      }, expectedLatency);
      
      return websocketResult;
      
    } catch (error) {
      return {
        connection_established: false,
        error: error.message
      };
    }
  }

  async testConnectionQuality() {
    const spinner = ora('Testing connection quality variations...').start();
    
    // Test unstable network conditions
    const qualityScenarios = [
      {
        name: 'Stable Connection',
        conditions: [
          { latency: 50, downloadThroughput: 4 * 1024 * 1024 / 8, duration: 10000 }
        ]
      },
      {
        name: 'Variable Latency',
        conditions: [
          { latency: 50, downloadThroughput: 4 * 1024 * 1024 / 8, duration: 3000 },
          { latency: 200, downloadThroughput: 4 * 1024 * 1024 / 8, duration: 3000 },
          { latency: 100, downloadThroughput: 4 * 1024 * 1024 / 8, duration: 4000 }
        ]
      },
      {
        name: 'Bandwidth Fluctuation',
        conditions: [
          { latency: 50, downloadThroughput: 8 * 1024 * 1024 / 8, duration: 2000 },
          { latency: 50, downloadThroughput: 1 * 1024 * 1024 / 8, duration: 4000 },
          { latency: 50, downloadThroughput: 4 * 1024 * 1024 / 8, duration: 4000 }
        ]
      },
      {
        name: 'Connection Drops',
        conditions: [
          { latency: 50, downloadThroughput: 4 * 1024 * 1024 / 8, duration: 3000 },
          { offline: true, duration: 2000 },
          { latency: 50, downloadThroughput: 4 * 1024 * 1024 / 8, duration: 5000 }
        ]
      }
    ];

    for (const scenario of qualityScenarios) {
      try {
        const result = await this.testConnectionQualityScenario(scenario);
        this.results.connection_quality_tests.push(result);
      } catch (error) {
        this.results.connection_quality_tests.push({
          scenario_name: scenario.name,
          status: 'FAILED',
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
    }
    
    spinner.succeed(chalk.green('Connection quality tests completed'));
  }

  async testConnectionQualityScenario(scenario) {
    const page = await this.browser.newPage();
    
    try {
      const client = await page.target().createCDPSession();
      await client.send('Network.enable');
      
      // Navigate to test page
      await page.goto('http://localhost:3000/dashboard/individual', { waitUntil: 'networkidle0' });
      
      const testResults = [];
      let totalTestTime = 0;
      
      for (const condition of scenario.conditions) {
        const conditionStart = Date.now();
        
        // Apply network condition
        await client.send('Network.emulateNetworkConditions', {
          offline: condition.offline || false,
          downloadThroughput: condition.downloadThroughput || 0,
          uploadThroughput: condition.uploadThroughput || condition.downloadThroughput || 0,
          latency: condition.latency || 0
        });
        
        // Test application behavior during this condition
        const behaviorResult = await this.testApplicationBehavior(page, condition);
        
        // Wait for condition duration
        await page.waitForTimeout(condition.duration);
        
        const conditionEnd = Date.now();
        testResults.push({
          condition,
          duration_ms: conditionEnd - conditionStart,
          behavior_result: behaviorResult
        });
        
        totalTestTime += condition.duration;
      }
      
      // Reset network to stable condition
      await client.send('Network.emulateNetworkConditions', {
        offline: false,
        downloadThroughput: 4 * 1024 * 1024 / 8,
        uploadThroughput: 1 * 1024 * 1024 / 8,
        latency: 50
      });
      
      // Test recovery
      const recoveryResult = await this.testApplicationBehavior(page, { name: 'recovery' });
      
      return {
        scenario_name: scenario.name,
        total_test_time_ms: totalTestTime,
        condition_results: testResults,
        recovery_result: recoveryResult,
        status: this.evaluateConnectionQuality(testResults, recoveryResult),
        timestamp: new Date().toISOString()
      };
      
    } finally {
      await page.close();
    }
  }

  async testApplicationBehavior(page, condition) {
    const behaviorTests = [];
    
    try {
      // Test if page is responsive
      const isResponsive = await page.evaluate(() => {
        return document.readyState === 'complete' && document.body !== null;
      });
      
      behaviorTests.push({
        test: 'page_responsive',
        result: isResponsive,
        condition: condition.name || 'network_condition'
      });
      
      // Test if critical elements are present
      const criticalElements = await page.evaluate(() => {
        const elements = document.querySelectorAll('[data-critical], .dashboard-section, main');
        return elements.length > 0;
      });
      
      behaviorTests.push({
        test: 'critical_elements_present',
        result: criticalElements,
        condition: condition.name || 'network_condition'
      });
      
      // Test user interaction if not offline
      if (!condition.offline) {
        try {
          const buttons = await page.$$('button:not([disabled])');
          if (buttons.length > 0) {
            const interactionStart = Date.now();
            await buttons[0].click();
            await page.waitForTimeout(100);
            const interactionEnd = Date.now();
            
            behaviorTests.push({
              test: 'user_interaction',
              result: true,
              response_time_ms: interactionEnd - interactionStart,
              condition: condition.name || 'network_condition'
            });
          }
        } catch (error) {
          behaviorTests.push({
            test: 'user_interaction',
            result: false,
            error: error.message,
            condition: condition.name || 'network_condition'
          });
        }
      }
      
    } catch (error) {
      behaviorTests.push({
        test: 'application_behavior',
        result: false,
        error: error.message,
        condition: condition.name || 'network_condition'
      });
    }
    
    return behaviorTests;
  }

  async testOfflineBehavior() {
    const spinner = ora('Testing offline behavior and recovery...').start();
    
    const page = await this.browser.newPage();
    
    try {
      const client = await page.target().createCDPSession();
      await client.send('Network.enable');
      
      // Load page normally first
      await page.goto('http://localhost:3000/dashboard/individual', { waitUntil: 'networkidle0' });
      
      const onlineState = await this.captureApplicationState(page);
      
      // Go offline
      await client.send('Network.emulateNetworkConditions', { offline: true });
      
      // Wait and test offline behavior
      await page.waitForTimeout(2000);
      const offlineState = await this.captureApplicationState(page);
      
      // Test offline interactions
      const offlineInteractions = await this.testOfflineInteractions(page);
      
      // Go back online
      await client.send('Network.emulateNetworkConditions', {
        offline: false,
        downloadThroughput: 4 * 1024 * 1024 / 8,
        uploadThroughput: 1 * 1024 * 1024 / 8,
        latency: 50
      });
      
      // Test recovery
      await page.waitForTimeout(3000);
      const recoveryState = await this.captureApplicationState(page);
      
      // Test post-recovery interactions
      const recoveryInteractions = await this.testOfflineInteractions(page);
      
      this.results.offline_behavior_tests.push({
        test_name: 'Offline Behavior and Recovery',
        online_state: onlineState,
        offline_state: offlineState,
        offline_interactions: offlineInteractions,
        recovery_state: recoveryState,
        recovery_interactions: recoveryInteractions,
        status: this.evaluateOfflineBehavior(onlineState, offlineState, recoveryState),
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      this.results.offline_behavior_tests.push({
        test_name: 'Offline Behavior and Recovery',
        status: 'FAILED',
        error: error.message,
        timestamp: new Date().toISOString()
      });
    } finally {
      await page.close();
    }
    
    spinner.succeed(chalk.green('Offline behavior tests completed'));
  }

  async captureApplicationState(page) {
    return await page.evaluate(() => {
      return {
        page_title: document.title,
        url: window.location.href,
        navigation_online: navigator.onLine,
        dom_elements_count: document.querySelectorAll('*').length,
        visible_elements_count: document.querySelectorAll(':not([style*="display: none"])').length,
        error_messages: document.querySelectorAll('.error, [role="alert"]').length,
        loading_indicators: document.querySelectorAll('.loading, .spinner').length,
        interactive_elements: document.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href]').length,
        connection_status: navigator.connection ? {
          effectiveType: navigator.connection.effectiveType,
          downlink: navigator.connection.downlink
        } : null
      };
    });
  }

  async testOfflineInteractions(page) {
    const interactions = [];
    
    try {
      // Test button clicks
      const buttons = await page.$$('button:not([disabled])');
      for (let i = 0; i < Math.min(3, buttons.length); i++) {
        try {
          const startTime = Date.now();
          await buttons[i].click();
          await page.waitForTimeout(100);
          const endTime = Date.now();
          
          interactions.push({
            type: 'button_click',
            element_index: i,
            response_time_ms: endTime - startTime,
            success: true
          });
        } catch (error) {
          interactions.push({
            type: 'button_click',
            element_index: i,
            success: false,
            error: error.message
          });
        }
      }
      
      // Test form inputs
      const inputs = await page.$$('input, textarea');
      for (let i = 0; i < Math.min(2, inputs.length); i++) {
        try {
          await inputs[i].click();
          await inputs[i].type('offline test');
          
          interactions.push({
            type: 'form_input',
            element_index: i,
            success: true
          });
        } catch (error) {
          interactions.push({
            type: 'form_input',
            element_index: i,
            success: false,
            error: error.message
          });
        }
      }
      
    } catch (error) {
      interactions.push({
        type: 'general_interaction',
        success: false,
        error: error.message
      });
    }
    
    return interactions;
  }

  getTimeoutForCondition(conditionName) {
    const timeouts = {
      'wifi': 10000,
      '4g': 15000,
      '3g': 30000,
      'slow3g': 60000,
      'edge': 90000
    };
    
    return timeouts[conditionName] || 30000;
  }

  evaluateNetworkPerformance(conditionName, totalLoadTime, firstContentfulPaint, timeToInteractive) {
    const thresholds = {
      'wifi': { load: 3000, fcp: 1000, tti: 3000 },
      '4g': { load: 5000, fcp: 1500, tti: 5000 },
      '3g': { load: 10000, fcp: 2500, tti: 8000 },
      'slow3g': { load: 20000, fcp: 4000, tti: 15000 },
      'edge': { load: 30000, fcp: 6000, tti: 25000 }
    };
    
    const threshold = thresholds[conditionName] || thresholds['3g'];
    
    if (totalLoadTime <= threshold.load && 
        firstContentfulPaint <= threshold.fcp && 
        timeToInteractive <= threshold.tti) {
      return 'PASS';
    } else if (totalLoadTime <= threshold.load * 1.5) {
      return 'WARN';
    } else {
      return 'FAIL';
    }
  }

  evaluateLatencyPerformance(apiTests, websocketTests, expectedLatency) {
    const apiSuccess = apiTests.filter(test => test.success).length / apiTests.length;
    const avgApiResponseTime = apiTests
      .filter(test => test.response_time_ms && test.success)
      .reduce((sum, test) => sum + test.response_time_ms, 0) / apiTests.length;
    
    const websocketSuccess = websocketTests.connection_established;
    
    if (apiSuccess >= 0.8 && websocketSuccess && avgApiResponseTime <= expectedLatency * 3) {
      return 'PASS';
    } else if (apiSuccess >= 0.6) {
      return 'WARN';
    } else {
      return 'FAIL';
    }
  }

  evaluateConnectionQuality(testResults, recoveryResult) {
    const stableConditions = testResults.filter(result => !result.condition.offline);
    const offlineConditions = testResults.filter(result => result.condition.offline);
    
    let stableSuccess = 0;
    let offlineHandled = true;
    
    stableConditions.forEach(result => {
      const successfulBehaviors = result.behavior_result.filter(b => b.result).length;
      const totalBehaviors = result.behavior_result.length;
      if (successfulBehaviors / totalBehaviors >= 0.7) stableSuccess++;
    });
    
    if (offlineConditions.length > 0) {
      offlineConditions.forEach(result => {
        const gracefulDegradation = result.behavior_result.some(b => 
          b.test === 'page_responsive' && b.result
        );
        if (!gracefulDegradation) offlineHandled = false;
      });
    }
    
    const recoverySuccess = recoveryResult.filter(r => r.result).length / recoveryResult.length >= 0.8;
    
    if (stableSuccess === stableConditions.length && offlineHandled && recoverySuccess) {
      return 'PASS';
    } else if (stableSuccess >= stableConditions.length * 0.7) {
      return 'WARN';
    } else {
      return 'FAIL';
    }
  }

  evaluateOfflineBehavior(onlineState, offlineState, recoveryState) {
    // Check if app maintains basic functionality offline
    const offlineFunctionality = offlineState.interactive_elements > 0 && 
                                offlineState.error_messages === 0;
    
    // Check if app recovers properly
    const recoverySuccess = recoveryState.interactive_elements >= onlineState.interactive_elements * 0.9 &&
                           recoveryState.error_messages === 0;
    
    if (offlineFunctionality && recoverySuccess) {
      return 'PASS';
    } else if (recoverySuccess) {
      return 'WARN';
    } else {
      return 'FAIL';
    }
  }

  async generateReport() {
    const reportPath = path.join(__dirname, '..', 'reports', `network-simulation-${Date.now()}.json`);
    
    const summary = {
      network_condition_tests: {
        total: this.results.network_condition_tests.length,
        passed: this.results.network_condition_tests.filter(t => t.status === 'PASS').length,
        warnings: this.results.network_condition_tests.filter(t => t.status === 'WARN').length,
        failed: this.results.network_condition_tests.filter(t => t.status === 'FAIL').length
      },
      geographic_latency_tests: {
        total: this.results.geographic_latency_tests.length,
        passed: this.results.geographic_latency_tests.filter(t => t.status === 'PASS').length,
        warnings: this.results.geographic_latency_tests.filter(t => t.status === 'WARN').length,
        failed: this.results.geographic_latency_tests.filter(t => t.status === 'FAIL').length
      },
      connection_quality_tests: {
        total: this.results.connection_quality_tests.length,
        passed: this.results.connection_quality_tests.filter(t => t.status === 'PASS').length,
        warnings: this.results.connection_quality_tests.filter(t => t.status === 'WARN').length,
        failed: this.results.connection_quality_tests.filter(t => t.status === 'FAIL').length
      },
      offline_behavior_tests: {
        total: this.results.offline_behavior_tests.length,
        passed: this.results.offline_behavior_tests.filter(t => t.status === 'PASS').length,
        warnings: this.results.offline_behavior_tests.filter(t => t.status === 'WARN').length,
        failed: this.results.offline_behavior_tests.filter(t => t.status === 'FAIL').length
      }
    };

    const report = {
      timestamp: new Date().toISOString(),
      summary,
      results: this.results,
      recommendations: this.generateNetworkRecommendations()
    };

    // Ensure reports directory exists
    const reportsDir = path.dirname(reportPath);
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }

    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    console.log(chalk.blue('\n🌐 Network Simulation Test Results:'));
    console.log(chalk.green(`✅ Network Condition Tests: ${summary.network_condition_tests.passed}/${summary.network_condition_tests.total}`));
    console.log(chalk.green(`✅ Geographic Latency Tests: ${summary.geographic_latency_tests.passed}/${summary.geographic_latency_tests.total}`));
    console.log(chalk.green(`✅ Connection Quality Tests: ${summary.connection_quality_tests.passed}/${summary.connection_quality_tests.total}`));
    console.log(chalk.green(`✅ Offline Behavior Tests: ${summary.offline_behavior_tests.passed}/${summary.offline_behavior_tests.total}`));
    console.log(chalk.gray(`📁 Report saved: ${reportPath}`));
  }

  generateNetworkRecommendations() {
    const recommendations = [];
    
    const failedNetworkTests = this.results.network_condition_tests.filter(t => t.status === 'FAIL');
    if (failedNetworkTests.length > 0) {
      recommendations.push('Optimize for slow network conditions with code splitting, lazy loading, and image compression');
    }
    
    const failedLatencyTests = this.results.geographic_latency_tests.filter(t => t.status === 'FAIL');
    if (failedLatencyTests.length > 0) {
      recommendations.push('Implement CDN, edge caching, and optimize API response times for high latency connections');
    }
    
    const failedQualityTests = this.results.connection_quality_tests.filter(t => t.status === 'FAIL');
    if (failedQualityTests.length > 0) {
      recommendations.push('Add retry mechanisms, progressive loading, and graceful degradation for unstable connections');
    }
    
    const failedOfflineTests = this.results.offline_behavior_tests.filter(t => t.status === 'FAIL');
    if (failedOfflineTests.length > 0) {
      recommendations.push('Implement service workers, offline caching, and offline-first functionality');
    }
    
    return recommendations;
  }
}

// Run tests if called directly
if (require.main === module) {
  const simulator = new NetworkSimulator();
  simulator.runAllTests().catch(console.error);
}

module.exports = NetworkSimulator;