/**
 * API Performance Testing Suite
 * Tests endpoint response times, throughput, and rate limiting validation
 */

import { performance } from 'perf_hooks';
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { PerformanceMetricsCollector } from '../utils/performance-metrics-collector';
import { APIPerformanceAnalyzer } from '../utils/api-performance-analyzer';

describe('API Performance Testing', () => {
  let apiClient: AxiosInstance;
  let metricsCollector: PerformanceMetricsCollector;
  let apiAnalyzer: APIPerformanceAnalyzer;
  let baseURL: string;

  beforeAll(async () => {
    baseURL = process.env.VITE_API_BASE_URL || 'http://localhost:3000';
    apiClient = axios.create({
      baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.TEST_API_TOKEN}`
      }
    });

    metricsCollector = new PerformanceMetricsCollector();
    apiAnalyzer = new APIPerformanceAnalyzer(apiClient);
  });

  afterAll(async () => {
    await metricsCollector.generateReport('api-performance');
  });

  describe('Endpoint Response Time Optimization', () => {
    test('should respond to authentication endpoints within performance thresholds', async () => {
      const authEndpoints = [
        { method: 'POST', path: '/auth/login', data: { email: 'test@example.com', password: 'test123' } },
        { method: 'POST', path: '/auth/register', data: { email: `test${Date.now()}@example.com`, password: 'test123', name: 'Test User' } },
        { method: 'GET', path: '/auth/profile' },
        { method: 'POST', path: '/auth/refresh', data: { refresh_token: 'test-refresh-token' } }
      ];

      const results = [];

      for (const endpoint of authEndpoints) {
        const startTime = performance.now();
        
        try {
          let response: AxiosResponse;
          
          switch (endpoint.method) {
            case 'GET':
              response = await apiClient.get(endpoint.path);
              break;
            case 'POST':
              response = await apiClient.post(endpoint.path, endpoint.data);
              break;
            default:
              throw new Error(`Unsupported method: ${endpoint.method}`);
          }

          const endTime = performance.now();
          const duration = endTime - startTime;

          results.push({
            endpoint: `${endpoint.method} ${endpoint.path}`,
            duration,
            status: response.status,
            success: response.status < 400
          });

          // Authentication endpoints should be very fast
          expect(duration).toBeLessThan(2000); // 2 seconds max
          
        } catch (error) {
          const endTime = performance.now();
          const duration = endTime - startTime;
          
          results.push({
            endpoint: `${endpoint.method} ${endpoint.path}`,
            duration,
            success: false,
            error: error.response?.status || error.message
          });
        }
      }

      await metricsCollector.recordMetric({
        testName: 'authentication_endpoints_performance',
        endpoints: results,
        averageResponseTime: results.reduce((sum, r) => sum + r.duration, 0) / results.length
      });
    }, 30000);

    test('should handle matchmaking API requests efficiently', async () => {
      const matchmakingEndpoints = [
        { 
          method: 'POST', 
          path: '/api/compatibility/analyze', 
          data: { user1_id: 'test-user-1', user2_id: 'test-user-2' },
          maxDuration: 5000 // AI processing can take longer
        },
        { 
          method: 'GET', 
          path: '/api/compatibility/results',
          maxDuration: 2000
        },
        { 
          method: 'POST', 
          path: '/api/spiritual/analyze', 
          data: { user_id: 'test-user', analysis_type: 'palmistry' },
          maxDuration: 8000 // Spiritual analysis is complex
        },
        { 
          method: 'GET', 
          path: '/api/recommendations/matches',
          maxDuration: 3000
        }
      ];

      const results = [];

      for (const endpoint of matchmakingEndpoints) {
        const iterations = 3; // Test multiple times for consistency
        const durations = [];

        for (let i = 0; i < iterations; i++) {
          const startTime = performance.now();
          
          try {
            let response: AxiosResponse;
            
            switch (endpoint.method) {
              case 'GET':
                response = await apiClient.get(endpoint.path);
                break;
              case 'POST':
                response = await apiClient.post(endpoint.path, endpoint.data);
                break;
            }

            const endTime = performance.now();
            const duration = endTime - startTime;
            durations.push(duration);

            expect(duration).toBeLessThan(endpoint.maxDuration);
            
          } catch (error) {
            const endTime = performance.now();
            const duration = endTime - startTime;
            durations.push(duration);
            
            // Log error but continue testing
            console.warn(`API test warning for ${endpoint.path}:`, error.response?.status || error.message);
          }
        }

        const avgDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length;
        const consistency = Math.max(...durations) - Math.min(...durations);

        results.push({
          endpoint: `${endpoint.method} ${endpoint.path}`,
          averageDuration: avgDuration,
          consistency,
          iterations,
          maxDuration: endpoint.maxDuration,
          performsWithinThreshold: avgDuration < endpoint.maxDuration
        });
      }

      await metricsCollector.recordMetric({
        testName: 'matchmaking_api_performance',
        endpoints: results,
        totalEndpoints: matchmakingEndpoints.length
      });
    }, 60000);

    test('should maintain performance under concurrent API requests', async () => {
      const concurrentRequests = 20;
      const testEndpoints = [
        { method: 'GET', path: '/api/users/profile' },
        { method: 'GET', path: '/api/compatibility/results' },
        { method: 'GET', path: '/api/community/forums' },
        { method: 'GET', path: '/api/recommendations/matches' }
      ];

      const requests = [];

      for (let i = 0; i < concurrentRequests; i++) {
        const randomEndpoint = testEndpoints[Math.floor(Math.random() * testEndpoints.length)];
        requests.push(performConcurrentRequest(randomEndpoint));
      }

      const startTime = performance.now();
      const results = await Promise.allSettled(requests);
      const endTime = performance.now();
      const totalDuration = endTime - startTime;

      const successful = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
      const failed = results.filter(r => r.status === 'rejected' || !r.value?.success).length;
      const successRate = (successful / concurrentRequests) * 100;

      expect(successRate).toBeGreaterThanOrEqual(90); // 90% success rate minimum
      expect(totalDuration).toBeLessThan(15000); // Should complete within 15 seconds

      await metricsCollector.recordMetric({
        testName: 'concurrent_api_requests',
        concurrentRequests,
        totalDuration,
        successRate,
        successful,
        failed,
        averageResponseTime: totalDuration / concurrentRequests,
        throughput: concurrentRequests / (totalDuration / 1000)
      });
    }, 30000);
  });

  describe('API Throughput Analysis', () => {
    test('should handle high-frequency requests efficiently', async () => {
      const requestsPerSecond = 50;
      const testDuration = 10000; // 10 seconds
      const totalRequests = (requestsPerSecond * testDuration) / 1000;
      
      const startTime = performance.now();
      const results = [];
      let requestCount = 0;

      const intervalId = setInterval(async () => {
        if (requestCount >= totalRequests) {
          clearInterval(intervalId);
          return;
        }

        const requestStart = performance.now();
        try {
          const response = await apiClient.get('/api/health');
          const requestEnd = performance.now();
          
          results.push({
            requestId: requestCount++,
            duration: requestEnd - requestStart,
            status: response.status,
            success: response.status === 200
          });
        } catch (error) {
          const requestEnd = performance.now();
          results.push({
            requestId: requestCount++,
            duration: requestEnd - requestStart,
            success: false,
            error: error.response?.status || error.message
          });
        }
      }, 1000 / requestsPerSecond);

      // Wait for test completion
      await new Promise(resolve => setTimeout(resolve, testDuration + 2000));
      
      const endTime = performance.now();
      const actualDuration = endTime - startTime;

      const successful = results.filter(r => r.success).length;
      const actualThroughput = results.length / (actualDuration / 1000);
      const successRate = (successful / results.length) * 100;

      expect(successRate).toBeGreaterThanOrEqual(95);
      expect(actualThroughput).toBeGreaterThanOrEqual(requestsPerSecond * 0.8); // Allow 20% deviation

      await metricsCollector.recordMetric({
        testName: 'high_frequency_requests',
        targetThroughput: requestsPerSecond,
        actualThroughput,
        successRate,
        totalRequests: results.length,
        testDuration: actualDuration
      });
    }, 20000);

    test('should maintain performance during traffic spikes', async () => {
      const trafficPattern = [
        { rps: 10, duration: 5000 },  // Normal traffic
        { rps: 50, duration: 3000 },  // Spike
        { rps: 100, duration: 2000 }, // Peak spike
        { rps: 10, duration: 5000 }   // Recovery
      ];

      const phaseResults = [];

      for (const phase of trafficPattern) {
        const phaseStart = performance.now();
        const requests = [];
        const requestCount = (phase.rps * phase.duration) / 1000;

        for (let i = 0; i < requestCount; i++) {
          requests.push(performLoadTestRequest(i));
          if (i < requestCount - 1) {
            await new Promise(resolve => setTimeout(resolve, 1000 / phase.rps));
          }
        }

        const results = await Promise.allSettled(requests);
        const phaseEnd = performance.now();
        const phaseDuration = phaseEnd - phaseStart;

        const successful = results.filter(r => r.status === 'fulfilled' && r.value?.success).length;
        const successRate = (successful / requestCount) * 100;
        const actualThroughput = requestCount / (phaseDuration / 1000);

        phaseResults.push({
          targetRPS: phase.rps,
          actualThroughput,
          successRate,
          duration: phaseDuration,
          requestCount: results.length
        });

        expect(successRate).toBeGreaterThanOrEqual(85); // Allow lower success rate during spikes
      }

      await metricsCollector.recordMetric({
        testName: 'traffic_spike_handling',
        phases: phaseResults,
        maxRPS: Math.max(...trafficPattern.map(p => p.rps))
      });
    }, 45000);
  });

  describe('Rate Limiting Validation', () => {
    test('should enforce rate limits correctly', async () => {
      const rateLimit = 100; // requests per minute
      const testRequests = rateLimit + 10; // Exceed the limit
      const requests = [];

      for (let i = 0; i < testRequests; i++) {
        requests.push(testRateLimit(i));
      }

      const results = await Promise.allSettled(requests);
      
      const successful = results.filter(r => r.status === 'fulfilled' && r.value?.success).length;
      const rateLimited = results.filter(r => 
        r.status === 'fulfilled' && 
        r.value?.status === 429
      ).length;

      // Should have some rate-limited requests
      expect(rateLimited).toBeGreaterThan(0);
      expect(successful).toBeLessThanOrEqual(rateLimit);

      await metricsCollector.recordMetric({
        testName: 'rate_limiting_enforcement',
        totalRequests: testRequests,
        successful,
        rateLimited,
        rateLimit,
        enforcementEffective: rateLimited > 0
      });
    }, 30000);

    test('should handle rate limit recovery gracefully', async () => {
      // First, trigger rate limit
      const rapidRequests = [];
      for (let i = 0; i < 50; i++) {
        rapidRequests.push(testRateLimit(i));
      }
      await Promise.allSettled(rapidRequests);

      // Wait for rate limit window reset
      await new Promise(resolve => setTimeout(resolve, 65000)); // Wait 65 seconds

      // Test recovery
      const recoveryStart = performance.now();
      const recoveryRequests = [];
      
      for (let i = 0; i < 10; i++) {
        recoveryRequests.push(testRateLimit(i));
      }

      const recoveryResults = await Promise.allSettled(recoveryRequests);
      const recoveryEnd = performance.now();
      const recoveryDuration = recoveryEnd - recoveryStart;

      const recoverySuccessful = recoveryResults.filter(r => 
        r.status === 'fulfilled' && r.value?.success
      ).length;
      const recoveryRate = (recoverySuccessful / recoveryRequests.length) * 100;

      expect(recoveryRate).toBeGreaterThanOrEqual(80); // Should recover well

      await metricsCollector.recordMetric({
        testName: 'rate_limit_recovery',
        recoveryTime: 65000,
        recoveryRate,
        recoveryDuration,
        testRequests: recoveryRequests.length
      });
    }, 90000);
  });

  describe('API Error Handling Performance', () => {
    test('should handle errors efficiently without performance degradation', async () => {
      const errorScenarios = [
        { path: '/api/nonexistent', expectedStatus: 404 },
        { path: '/api/users/invalid-id', expectedStatus: 404 },
        { path: '/api/compatibility/analyze', method: 'POST', data: { invalid: 'data' }, expectedStatus: 400 },
        { path: '/api/restricted', expectedStatus: 403 }
      ];

      const results = [];

      for (const scenario of errorScenarios) {
        const startTime = performance.now();
        
        try {
          let response: AxiosResponse;
          
          if (scenario.method === 'POST') {
            response = await apiClient.post(scenario.path, scenario.data);
          } else {
            response = await apiClient.get(scenario.path);
          }
          
          const endTime = performance.now();
          const duration = endTime - startTime;
          
          results.push({
            scenario: scenario.path,
            duration,
            actualStatus: response.status,
            expectedStatus: scenario.expectedStatus,
            handled: response.status === scenario.expectedStatus
          });
          
        } catch (error) {
          const endTime = performance.now();
          const duration = endTime - startTime;
          const actualStatus = error.response?.status;
          
          results.push({
            scenario: scenario.path,
            duration,
            actualStatus,
            expectedStatus: scenario.expectedStatus,
            handled: actualStatus === scenario.expectedStatus
          });
          
          // Error responses should still be fast
          expect(duration).toBeLessThan(3000);
        }
      }

      const avgErrorHandlingTime = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
      const correctlyHandled = results.filter(r => r.handled).length;

      expect(avgErrorHandlingTime).toBeLessThan(2000); // Errors should be handled quickly
      expect(correctlyHandled).toBe(errorScenarios.length); // All errors handled correctly

      await metricsCollector.recordMetric({
        testName: 'error_handling_performance',
        scenarios: results,
        averageErrorHandlingTime: avgErrorHandlingTime,
        correctlyHandled
      });
    }, 20000);
  });

  // Helper functions
  async function performConcurrentRequest(endpoint: any): Promise<any> {
    const startTime = performance.now();
    
    try {
      let response: AxiosResponse;
      
      switch (endpoint.method) {
        case 'GET':
          response = await apiClient.get(endpoint.path);
          break;
        case 'POST':
          response = await apiClient.post(endpoint.path, endpoint.data || {});
          break;
      }

      const endTime = performance.now();
      
      return {
        success: response.status < 400,
        duration: endTime - startTime,
        status: response.status,
        endpoint: `${endpoint.method} ${endpoint.path}`
      };
    } catch (error) {
      const endTime = performance.now();
      
      return {
        success: false,
        duration: endTime - startTime,
        status: error.response?.status || 0,
        error: error.message,
        endpoint: `${endpoint.method} ${endpoint.path}`
      };
    }
  }

  async function performLoadTestRequest(index: number): Promise<any> {
    const endpoints = ['/api/health', '/api/users/profile', '/api/community/stats'];
    const randomEndpoint = endpoints[index % endpoints.length];
    
    return performConcurrentRequest({ method: 'GET', path: randomEndpoint });
  }

  async function testRateLimit(index: number): Promise<any> {
    const startTime = performance.now();
    
    try {
      const response = await apiClient.get('/api/rate-limit-test');
      const endTime = performance.now();
      
      return {
        success: response.status === 200,
        duration: endTime - startTime,
        status: response.status,
        requestIndex: index
      };
    } catch (error) {
      const endTime = performance.now();
      
      return {
        success: false,
        duration: endTime - startTime,
        status: error.response?.status || 0,
        requestIndex: index,
        rateLimited: error.response?.status === 429
      };
    }
  }
});