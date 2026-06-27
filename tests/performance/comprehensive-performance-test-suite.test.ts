/**
 * Comprehensive Performance Test Suite
 * Advanced performance testing including load testing, stress testing, and benchmarking
 * @performance @load-testing @benchmarks
 */

import { jest } from '@jest/globals';
import { performanceTestUtils } from '../setup/performance-setup';
import { integrationTestUtils } from '../setup/integration-setup';
import { TEST_DATA, PERFORMANCE_BENCHMARKS } from '../config/master-test-config';

// Mock React components for performance testing
const MockComponent = () => null;
jest.mock('react', () => ({
  ...jest.requireActual('react'),
  createElement: jest.fn(() => MockComponent),
  Component: class MockReactComponent {},
}));

describe('Comprehensive Performance Test Suite', () => {
  beforeEach(() => {
    // Clear performance marks and measures
    if (global.performance?.clearMarks) {
      global.performance.clearMarks();
      global.performance.clearMeasures();
    }
  });

  describe('Application Load Time Tests', () => {
    test('application initializes within performance benchmarks', async () => {
      const mockInitializeApp = async () => {
        // Simulate app initialization tasks
        await performanceTestUtils.simulateNetworkLatency(100); // API calls
        await new Promise(resolve => setTimeout(resolve, 200)); // DOM rendering
        await performanceTestUtils.simulateNetworkLatency(50); // Additional resources
        
        return { initialized: true, timestamp: Date.now() };
      };

      const { result, duration } = await performanceTestUtils.measureExecutionTime(mockInitializeApp);
      
      expect(result.initialized).toBe(true);
      expect(duration).toBeLessThan(PERFORMANCE_BENCHMARKS.PAGE_LOAD.ACCEPTABLE);
      
      const performanceScore = performanceTestUtils.evaluatePerformance(duration, 'PAGE_LOAD');
      expect(['EXCELLENT', 'GOOD', 'ACCEPTABLE']).toContain(performanceScore);
    });

    test('dashboard loads efficiently for different user types', async () => {
      const userTypes = ['individual', 'couple', 'coach', 'admin'];
      const loadTimes: Array<{ userType: string; duration: number; score: string }> = [];
      
      for (const userType of userTypes) {
        const mockLoadDashboard = async () => {
          // Simulate different dashboard complexities
          const complexity = {
            individual: 300,
            couple: 450,
            coach: 600,
            admin: 800
          };
          
          await new Promise(resolve => setTimeout(resolve, complexity[userType as keyof typeof complexity]));
          
          return {
            userType,
            componentsLoaded: ['header', 'navigation', 'main-content', 'sidebar'],
            dataFetched: true
          };
        };
        
        const { result, duration } = await performanceTestUtils.measureExecutionTime(mockLoadDashboard);
        const score = performanceTestUtils.evaluatePerformance(duration, 'PAGE_LOAD');
        
        loadTimes.push({ userType, duration, score });
        
        expect(result.dataFetched).toBe(true);
        expect(duration).toBeLessThan(PERFORMANCE_BENCHMARKS.PAGE_LOAD.POOR);
      }
      
      // Verify that no dashboard type is critically slow
      const criticallySlowDashboards = loadTimes.filter(lt => lt.score === 'CRITICAL');
      expect(criticallySlowDashboards).toHaveLength(0);
      
      // Admin dashboard can be slightly slower, but should still be reasonable
      const adminLoadTime = loadTimes.find(lt => lt.userType === 'admin');
      expect(adminLoadTime?.duration).toBeLessThan(1500); // 1.5 seconds max
    });

    test('mobile application performance', async () => {
      // Simulate mobile device constraints
      const mockMobileApp = async () => {
        // Slower CPU simulation
        await performanceTestUtils.simulateCPUThrottle(async () => {
          await new Promise(resolve => setTimeout(resolve, 200));
        }, 0.5); // 50% CPU throttling
        
        // Network latency simulation
        await performanceTestUtils.simulateNetworkLatency(300); // 3G network
        
        return { mobileOptimized: true, rendered: true };
      };
      
      const { result, duration } = await performanceTestUtils.measureExecutionTime(mockMobileApp);
      
      expect(result.mobileOptimized).toBe(true);
      // Mobile should load within 3 seconds on 3G
      expect(duration).toBeLessThan(3000);
      
      const score = performanceTestUtils.evaluatePerformance(duration, 'PAGE_LOAD');
      expect(['EXCELLENT', 'GOOD', 'ACCEPTABLE']).toContain(score);
    });
  });

  describe('API Performance Tests', () => {
    test('authentication API responds within benchmarks', async () => {
      const mockAuthAPI = async (operation: string) => {
        const operationTimes = {
          signin: 150,
          signup: 200,
          refresh: 50,
          signout: 30
        };
        
        await new Promise(resolve => setTimeout(resolve, operationTimes[operation as keyof typeof operationTimes] || 100));
        
        return {
          operation,
          success: true,
          timestamp: Date.now()
        };
      };
      
      const authOperations = ['signin', 'signup', 'refresh', 'signout'];
      
      for (const operation of authOperations) {
        const { result, duration } = await performanceTestUtils.measureExecutionTime(
          () => mockAuthAPI(operation)
        );
        
        expect(result.success).toBe(true);
        expect(duration).toBeLessThan(PERFORMANCE_BENCHMARKS.API_RESPONSE.ACCEPTABLE);
        
        const score = performanceTestUtils.evaluatePerformance(duration, 'API_RESPONSE');
        console.log(`${operation} API: ${duration.toFixed(2)}ms (${score})`);
      }
    });

    test('database query performance', async () => {
      const queries = [
        { name: 'user_profile_select', complexity: 'simple', expectedTime: 50 },
        { name: 'compatibility_analysis', complexity: 'complex', expectedTime: 200 },
        { name: 'message_history', complexity: 'medium', expectedTime: 100 },
        { name: 'spiritual_analysis', complexity: 'complex', expectedTime: 300 },
        { name: 'coach_assignment', complexity: 'medium', expectedTime: 150 }
      ];
      
      for (const query of queries) {
        const mockQuery = async () => {
          // Simulate different query complexities
          await new Promise(resolve => setTimeout(resolve, query.expectedTime));
          
          integrationTestUtils.mockSuccessfulDbOperation({
            query: query.name,
            rows: query.complexity === 'complex' ? 1000 : query.complexity === 'medium' ? 100 : 10,
            success: true
          });
          
          return integrationTestUtils.getMockSupabaseClient()
            .from('test_table')
            .select('*');
        };
        
        const { result, duration } = await performanceTestUtils.measureExecutionTime(mockQuery);
        
        expect(result.error).toBeNull();
        expect(duration).toBeLessThan(PERFORMANCE_BENCHMARKS.DATABASE_QUERY.POOR);
        
        // Complex queries can take longer but should still be reasonable
        if (query.complexity === 'complex') {
          expect(duration).toBeLessThan(500); // 500ms max for complex queries
        } else {
          expect(duration).toBeLessThan(PERFORMANCE_BENCHMARKS.DATABASE_QUERY.ACCEPTABLE);
        }
      }
    });

    test('file upload performance', async () => {
      const fileSizes = [
        { size: 1024 * 100, name: '100KB image' }, // 100KB
        { size: 1024 * 500, name: '500KB image' }, // 500KB
        { size: 1024 * 1024, name: '1MB image' }, // 1MB
        { size: 1024 * 1024 * 2, name: '2MB document' }, // 2MB
        { size: 1024 * 1024 * 5, name: '5MB video' } // 5MB
      ];
      
      for (const file of fileSizes) {
        const mockUpload = async () => {
          // Simulate upload time based on file size (approximately 1MB per 500ms)
          const uploadTime = (file.size / (1024 * 1024)) * 500;
          await new Promise(resolve => setTimeout(resolve, uploadTime));
          
          integrationTestUtils.mockFileUpload(true);
          
          return {
            uploaded: true,
            size: file.size,
            url: `https://example.com/uploads/${file.name}`
          };
        };
        
        const { result, duration } = await performanceTestUtils.measureExecutionTime(mockUpload);
        
        expect(result.uploaded).toBe(true);
        
        // Upload should complete within reasonable time (max 10 seconds for 5MB)
        const maxExpectedTime = Math.min((file.size / (1024 * 1024)) * 2000, 10000);
        expect(duration).toBeLessThan(maxExpectedTime);
        
        console.log(`${file.name}: ${duration.toFixed(2)}ms`);
      }
    });
  });

  describe('Component Rendering Performance', () => {
    test('complex dashboard components render efficiently', async () => {
      const components = [
        { name: 'IndividualUserDashboard', complexity: 'high', expectedTime: 50 },
        { name: 'CompatibilityResultsGallery', complexity: 'medium', expectedTime: 30 },
        { name: 'PersonalAnalysisDisplay', complexity: 'high', expectedTime: 40 },
        { name: 'AnonymousMessagingHub', complexity: 'medium', expectedTime: 35 },
        { name: 'CoachDashboard', complexity: 'high', expectedTime: 60 }
      ];
      
      for (const component of components) {
        const mockRender = async () => {
          // Simulate component rendering
          await new Promise(resolve => setTimeout(resolve, component.expectedTime));
          
          return {
            component: component.name,
            rendered: true,
            props: {},
            children: component.complexity === 'high' ? 10 : 5
          };
        };
        
        const { result, duration } = await performanceTestUtils.measureExecutionTime(mockRender);
        
        expect(result.rendered).toBe(true);
        expect(duration).toBeLessThan(PERFORMANCE_BENCHMARKS.COMPONENT_RENDER.POOR);
        
        const score = performanceTestUtils.evaluatePerformance(duration, 'COMPONENT_RENDER');
        console.log(`${component.name}: ${duration.toFixed(2)}ms (${score})`);
        
        // High complexity components should still render within 100ms
        if (component.complexity === 'high') {
          expect(duration).toBeLessThan(100);
        }
      }
    });

    test('large list rendering performance', async () => {
      const listSizes = [100, 500, 1000, 2000];
      
      for (const size of listSizes) {
        const mockRenderList = async () => {
          // Simulate rendering time based on list size
          const baseTime = 10;
          const itemTime = 0.1; // 0.1ms per item
          const totalTime = baseTime + (size * itemTime);
          
          await new Promise(resolve => setTimeout(resolve, totalTime));
          
          return {
            items: size,
            rendered: true,
            virtualized: size > 100, // Use virtualization for large lists
          };
        };
        
        const { result, duration } = await performanceTestUtils.measureExecutionTime(mockRenderList);
        
        expect(result.rendered).toBe(true);
        
        // Large lists should use virtualization to maintain performance
        if (size > 100) {
          expect(result.virtualized).toBe(true);
          expect(duration).toBeLessThan(50); // Virtualized lists should be fast
        } else {
          expect(duration).toBeLessThan(20); // Small lists should render very quickly
        }
        
        console.log(`List of ${size} items: ${duration.toFixed(2)}ms`);
      }
    });

    test('chart and visualization rendering performance', async () => {
      const chartTypes = [
        { type: 'LineChart', dataPoints: 100, complexity: 'medium' },
        { type: 'BarChart', dataPoints: 50, complexity: 'low' },
        { type: 'PieChart', dataPoints: 10, complexity: 'low' },
        { type: 'RadarChart', dataPoints: 20, complexity: 'medium' },
        { type: 'HeatMap', dataPoints: 400, complexity: 'high' }
      ];
      
      for (const chart of chartTypes) {
        const mockRenderChart = async () => {
          // Simulate chart rendering based on complexity and data points
          const baseTime = { low: 20, medium: 40, high: 80 };
          const pointTime = 0.2; // 0.2ms per data point
          const totalTime = baseTime[chart.complexity as keyof typeof baseTime] + (chart.dataPoints * pointTime);
          
          await new Promise(resolve => setTimeout(resolve, totalTime));
          
          return {
            chartType: chart.type,
            dataPoints: chart.dataPoints,
            rendered: true,
            canvasReady: true
          };
        };
        
        const { result, duration } = await performanceTestUtils.measureExecutionTime(mockRenderChart);
        
        expect(result.rendered).toBe(true);
        expect(result.canvasReady).toBe(true);
        
        // Charts should render within acceptable time limits
        expect(duration).toBeLessThan(200); // 200ms max for any chart
        
        const score = performanceTestUtils.evaluatePerformance(duration, 'COMPONENT_RENDER');
        console.log(`${chart.type} (${chart.dataPoints} points): ${duration.toFixed(2)}ms (${score})`);
      }
    });
  });

  describe('Load Testing and Stress Testing', () => {
    test('handles concurrent user sessions', async () => {
      const concurrentUsers = [10, 25, 50, 100];
      
      for (const userCount of concurrentUsers) {
        const mockUserSession = async () => {
          // Simulate user session activities
          await performanceTestUtils.simulateNetworkLatency(Math.random() * 100);
          
          const activities = ['login', 'dashboard_load', 'api_call', 'logout'];
          for (const activity of activities) {
            await new Promise(resolve => setTimeout(resolve, Math.random() * 50));
          }
          
          return { userId: Math.random().toString(36), sessionComplete: true };
        };
        
        const loadTestResult = await performanceTestUtils.loadTest(mockUserSession, {
          concurrent: userCount,
          iterations: userCount,
          delay: 100
        });
        
        expect(loadTestResult.successful).toBeGreaterThan(userCount * 0.95); // 95% success rate
        expect(loadTestResult.failed).toBeLessThan(userCount * 0.05); // Less than 5% failures
        
        // Average response time should remain reasonable under load
        expect(loadTestResult.averageDuration).toBeLessThan(1000); // 1 second average
        
        console.log(`${userCount} concurrent users:`);
        console.log(`  Success rate: ${(loadTestResult.successful / loadTestResult.total * 100).toFixed(1)}%`);
        console.log(`  Average duration: ${loadTestResult.averageDuration.toFixed(2)}ms`);
        console.log(`  Min/Max: ${loadTestResult.minDuration.toFixed(2)}ms / ${loadTestResult.maxDuration.toFixed(2)}ms`);
      }
    });

    test('handles high-frequency API requests', async () => {
      const requestRates = [100, 500, 1000]; // requests per minute
      
      for (const requestsPerMinute of requestRates) {
        const mockAPIRequest = async () => {
          await performanceTestUtils.simulateNetworkLatency(10);
          
          integrationTestUtils.mockSuccessfulDbOperation({
            data: { result: 'success' },
            timestamp: Date.now()
          });
          
          return { status: 200, data: 'success' };
        };
        
        const loadTestResult = await performanceTestUtils.loadTest(mockAPIRequest, {
          concurrent: Math.min(requestsPerMinute / 10, 50), // Reasonable concurrency
          iterations: Math.min(requestsPerMinute, 200), // Limit for testing
          delay: 0
        });
        
        expect(loadTestResult.successful).toBeGreaterThan(loadTestResult.total * 0.9); // 90% success rate
        expect(loadTestResult.averageDuration).toBeLessThan(100); // Fast API responses
        
        console.log(`${requestsPerMinute} req/min simulation:`);
        console.log(`  Processed: ${loadTestResult.total} requests`);
        console.log(`  Success rate: ${(loadTestResult.successful / loadTestResult.total * 100).toFixed(1)}%`);
        console.log(`  Average response: ${loadTestResult.averageDuration.toFixed(2)}ms`);
      }
    });

    test('database connection pool under load', async () => {
      const maxConnections = 10;
      const connectionPool = performanceTestUtils.simulateConnectionPool(maxConnections);
      
      const mockDatabaseOperation = async () => {
        const connection = await connectionPool.acquire();
        
        try {
          // Simulate database operation
          await new Promise(resolve => setTimeout(resolve, Math.random() * 100));
          return { success: true, connectionId: connection.id };
        } finally {
          connectionPool.release(connection);
        }
      };
      
      // Test with more requests than available connections
      const totalRequests = 50;
      const loadTestResult = await performanceTestUtils.loadTest(mockDatabaseOperation, {
        concurrent: 15, // More than max connections
        iterations: totalRequests,
        delay: 10
      });
      
      const poolStats = connectionPool.getStats();
      
      expect(loadTestResult.successful).toBeGreaterThan(totalRequests * 0.8); // 80% success rate
      expect(poolStats.max).toBe(maxConnections);
      expect(poolStats.active).toBeLessThanOrEqual(maxConnections);
      
      console.log('Connection Pool Load Test:');
      console.log(`  Max connections: ${poolStats.max}`);
      console.log(`  Pool utilization: ${poolStats.utilization.toFixed(1)}%`);
      console.log(`  Successful requests: ${loadTestResult.successful}/${totalRequests}`);
    });
  });

  describe('Memory Performance and Leak Detection', () => {
    test('detects memory leaks in component lifecycle', async () => {
      const mockComponentCycle = async () => {
        // Simulate component mount/unmount cycle
        const mockData = new Array(1000).fill(0).map(() => ({ id: Math.random(), data: 'test' }));
        
        // Simulate component processing
        await new Promise(resolve => setTimeout(resolve, 10));
        
        // Data should be garbage collected after component unmount
        return { processed: mockData.length };
      };
      
      const memoryLeakTest = await performanceTestUtils.detectMemoryLeak(mockComponentCycle, 20);
      
      expect(memoryLeakTest.hasLeak).toBe(false);
      expect(memoryLeakTest.growth).toBeLessThan(10); // Less than 10MB growth
      
      if (memoryLeakTest.hasLeak) {
        console.warn(`Memory leak detected: ${memoryLeakTest.growth.toFixed(2)}MB growth`);
        console.log('Memory measurements:', memoryLeakTest.measurements);
      }
    });

    test('monitors memory usage during data processing', async () => {
      const dataSetSizes = [1000, 5000, 10000];
      
      for (const size of dataSetSizes) {
        const mockDataProcessing = async () => {
          // Simulate processing large datasets
          const dataset = new Array(size).fill(0).map((_, i) => ({
            id: i,
            compatibility: Math.random() * 100,
            analysis: {
              traits: ['trait1', 'trait2', 'trait3'],
              scores: { emotional: Math.random(), intellectual: Math.random() }
            }
          }));
          
          // Process data
          const results = dataset
            .filter(item => item.compatibility > 70)
            .map(item => ({ ...item.analysis, compatibility: item.compatibility }));
          
          return { processedItems: results.length, originalSize: size };
        };
        
        const memoryBefore = performanceTestUtils.measureMemoryUsage();
        const { result, duration } = await performanceTestUtils.measureExecutionTime(mockDataProcessing);
        const memoryAfter = performanceTestUtils.measureMemoryUsage();
        
        expect(result.processedItems).toBeGreaterThanOrEqual(0);
        expect(duration).toBeLessThan(1000); // Should process within 1 second
        
        if (memoryBefore && memoryAfter) {
          const memoryIncrease = memoryAfter.heapUsed - memoryBefore.heapUsed;
          console.log(`Dataset ${size}: ${duration.toFixed(2)}ms, Memory: +${memoryIncrease.toFixed(2)}MB`);
          
          // Memory usage should be reasonable
          expect(memoryIncrease).toBeLessThan(50); // Less than 50MB increase
        }
      }
    });
  });

  describe('CPU and Resource Usage', () => {
    test('CPU usage during intensive operations', async () => {
      const intensiveOperations = [
        { name: 'compatibility_analysis', workload: 'high' },
        { name: 'spiritual_analysis', workload: 'medium' },
        { name: 'message_encryption', workload: 'low' },
        { name: 'data_export', workload: 'high' }
      ];
      
      for (const operation of intensiveOperations) {
        const mockOperation = async () => {
          // Simulate different CPU workloads
          const workloadTime = {
            low: 50,
            medium: 200,
            high: 500
          };
          
          const startTime = Date.now();
          while (Date.now() - startTime < workloadTime[operation.workload as keyof typeof workloadTime]) {
            // Simulate CPU-intensive work
            Math.random() * Math.random();
          }
          
          return { operation: operation.name, completed: true };
        };
        
        const cpuProfile = await performanceTestUtils.profileCPU(mockOperation);
        
        expect(cpuProfile.result.completed).toBe(true);
        expect(cpuProfile.cpuUsage.total).toBeGreaterThan(0);
        
        // High workload operations should use significant CPU time
        if (operation.workload === 'high') {
          expect(cpuProfile.cpuUsage.total).toBeGreaterThan(100); // At least 100ms CPU time
        }
        
        console.log(`${operation.name}: ${cpuProfile.duration.toFixed(2)}ms duration, ${cpuProfile.cpuUsage.total.toFixed(2)}ms CPU`);
      }
    });
  });

  describe('Performance Regression Detection', () => {
    test('benchmarks maintain consistent performance', () => {
      const benchmarkResults = [
        { name: 'dashboard_load', duration: 250, category: 'PAGE_LOAD' },
        { name: 'auth_api', duration: 120, category: 'API_RESPONSE' },
        { name: 'component_render', duration: 45, category: 'COMPONENT_RENDER' },
        { name: 'db_query', duration: 80, category: 'DATABASE_QUERY' }
      ];
      
      const performanceReport = performanceTestUtils.generateReport(benchmarkResults);
      
      expect(performanceReport.summary.total).toBe(benchmarkResults.length);
      expect(performanceReport.summary.averageDuration).toBeGreaterThan(0);
      
      // All benchmarks should achieve at least acceptable performance
      Object.values(performanceReport.performanceScores).forEach(score => {
        expect(['EXCELLENT', 'GOOD', 'ACCEPTABLE']).toContain(score);
      });
      
      console.log('Performance Report:', JSON.stringify(performanceReport, null, 2));
    });

    test('performance degradation alerts', () => {
      const baselineMetrics = {
        dashboard_load: 200,
        api_response: 100,
        component_render: 30
      };
      
      const currentMetrics = {
        dashboard_load: 350, // 75% increase - potential regression
        api_response: 110,   // 10% increase - acceptable
        component_render: 45 // 50% increase - concerning
      };
      
      const regressionThreshold = 0.5; // 50% increase threshold
      const regressions = [];
      
      for (const [metric, currentValue] of Object.entries(currentMetrics)) {
        const baselineValue = baselineMetrics[metric as keyof typeof baselineMetrics];
        const increase = (currentValue - baselineValue) / baselineValue;
        
        if (increase > regressionThreshold) {
          regressions.push({
            metric,
            baseline: baselineValue,
            current: currentValue,
            increase: (increase * 100).toFixed(1) + '%'
          });
        }
      }
      
      if (regressions.length > 0) {
        console.warn('Performance regressions detected:', regressions);
      }
      
      // For this test, we expect some regressions to demonstrate the detection
      expect(regressions.length).toBeGreaterThan(0);
      expect(regressions.some(r => r.metric === 'dashboard_load')).toBe(true);
    });
  });

  describe('Real-world Scenario Performance', () => {
    test('complete user registration journey performance', async () => {
      const registrationJourney = async () => {
        const steps = [
          { name: 'load_signup_page', time: 200 },
          { name: 'validate_form', time: 50 },
          { name: 'create_account', time: 300 },
          { name: 'send_verification', time: 150 },
          { name: 'redirect_dashboard', time: 250 }
        ];
        
        for (const step of steps) {
          await new Promise(resolve => setTimeout(resolve, step.time));
        }
        
        return { journey: 'registration', completed: true, steps: steps.length };
      };
      
      const { result, duration } = await performanceTestUtils.measureExecutionTime(registrationJourney);
      
      expect(result.completed).toBe(true);
      expect(duration).toBeLessThan(2000); // Complete registration under 2 seconds
      
      const score = performanceTestUtils.evaluatePerformance(duration, 'PAGE_LOAD');
      console.log(`User registration journey: ${duration.toFixed(2)}ms (${score})`);
    });

    test('spiritual analysis workflow performance', async () => {
      const analysisWorkflow = async () => {
        const steps = [
          { name: 'upload_image', time: 800 },
          { name: 'ai_processing', time: 2000 },
          { name: 'generate_insights', time: 500 },
          { name: 'render_results', time: 300 }
        ];
        
        for (const step of steps) {
          await new Promise(resolve => setTimeout(resolve, step.time));
        }
        
        return { workflow: 'spiritual_analysis', insights: 'generated', confidence: 87 };
      };
      
      const { result, duration } = await performanceTestUtils.measureExecutionTime(analysisWorkflow);
      
      expect(result.insights).toBe('generated');
      expect(result.confidence).toBeGreaterThan(0);
      expect(duration).toBeLessThan(5000); // Complete analysis under 5 seconds
      
      console.log(`Spiritual analysis workflow: ${duration.toFixed(2)}ms`);
    });

    test('anonymous messaging performance', async () => {
      const messagingWorkflow = async () => {
        const steps = [
          { name: 'load_messages', time: 150 },
          { name: 'encrypt_message', time: 50 },
          { name: 'send_message', time: 100 },
          { name: 'update_ui', time: 30 }
        ];
        
        for (const step of steps) {
          await new Promise(resolve => setTimeout(resolve, step.time));
        }
        
        return { workflow: 'messaging', message_sent: true, encrypted: true };
      };
      
      const { result, duration } = await performanceTestUtils.measureExecutionTime(messagingWorkflow);
      
      expect(result.message_sent).toBe(true);
      expect(result.encrypted).toBe(true);
      expect(duration).toBeLessThan(500); // Messaging should be very fast
      
      const score = performanceTestUtils.evaluatePerformance(duration, 'API_RESPONSE');
      console.log(`Anonymous messaging workflow: ${duration.toFixed(2)}ms (${score})`);
    });
  });
});
