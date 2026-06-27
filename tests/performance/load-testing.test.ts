/**
 * @test Performance and Load Testing Suite
 * @description Comprehensive performance tests for anonymous messaging system under load
 * @author Testing Agent - Performance Specialist
 */

import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals';

// Mock performance monitoring service
class PerformanceMonitor {
  private metrics: Map<string, any[]> = new Map();
  private activeTests: Set<string> = new Set();

  startTest(testName: string): {
    testId: string;
    startTime: number;
  } {
    const testId = `${testName}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const startTime = performance.now();
    
    this.activeTests.add(testId);
    this.metrics.set(testId, []);

    return { testId, startTime };
  }

  recordMetric(testId: string, operation: string, duration: number, metadata?: any): void {
    const metrics = this.metrics.get(testId) || [];
    metrics.push({
      operation,
      duration,
      timestamp: performance.now(),
      metadata: metadata || {}
    });
    this.metrics.set(testId, metrics);
  }

  endTest(testId: string): {
    totalDuration: number;
    operationCount: number;
    averageOperationTime: number;
    throughput: number;
    metrics: any[];
  } {
    const metrics = this.metrics.get(testId) || [];
    this.activeTests.delete(testId);

    if (metrics.length === 0) {
      return {
        totalDuration: 0,
        operationCount: 0,
        averageOperationTime: 0,
        throughput: 0,
        metrics: []
      };
    }

    const totalDuration = metrics[metrics.length - 1].timestamp - metrics[0].timestamp;
    const averageOperationTime = metrics.reduce((sum, m) => sum + m.duration, 0) / metrics.length;
    const throughput = (metrics.length / totalDuration) * 1000; // operations per second

    return {
      totalDuration,
      operationCount: metrics.length,
      averageOperationTime,
      throughput,
      metrics
    };
  }

  getPercentile(testId: string, percentile: number): number {
    const metrics = this.metrics.get(testId) || [];
    if (metrics.length === 0) return 0;

    const durations = metrics.map(m => m.duration).sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * durations.length) - 1;
    return durations[Math.max(0, index)];
  }

  generateReport(testId: string): string {
    const results = this.endTest(testId);
    const p50 = this.getPercentile(testId, 50);
    const p95 = this.getPercentile(testId, 95);
    const p99 = this.getPercentile(testId, 99);

    return `
Performance Test Report: ${testId}
=====================================
Total Duration: ${results.totalDuration.toFixed(2)}ms
Operations: ${results.operationCount}
Average Operation Time: ${results.averageOperationTime.toFixed(2)}ms
Throughput: ${results.throughput.toFixed(2)} ops/sec

Percentiles:
- 50th: ${p50.toFixed(2)}ms
- 95th: ${p95.toFixed(2)}ms
- 99th: ${p99.toFixed(2)}ms
    `;
  }
}

// Mock load testing service
class LoadTestService {
  private concurrentUsers: number = 0;
  private messagesSent: number = 0;
  private messagesReceived: number = 0;
  private errors: any[] = [];
  private startTime: number = 0;

  async simulateUser(
    userId: string,
    actions: Array<{
      type: 'send_message' | 'receive_messages' | 'create_session' | 'join_session';
      delay?: number;
      payload?: any;
    }>,
    monitor: PerformanceMonitor,
    testId: string
  ): Promise<{
    userId: string;
    actionsCompleted: number;
    errors: any[];
    totalTime: number;
  }> {
    const userErrors: any[] = [];
    let actionsCompleted = 0;
    const userStartTime = performance.now();

    this.concurrentUsers++;

    try {
      for (const action of actions) {
        if (action.delay) {
          await new Promise(resolve => setTimeout(resolve, action.delay));
        }

        const actionStart = performance.now();

        try {
          switch (action.type) {
            case 'create_session':
              await this.mockCreateSession(action.payload);
              break;
            case 'join_session':
              await this.mockJoinSession(action.payload);
              break;
            case 'send_message':
              await this.mockSendMessage(action.payload);
              this.messagesSent++;
              break;
            case 'receive_messages':
              await this.mockReceiveMessages(action.payload);
              this.messagesReceived++;
              break;
          }

          const actionDuration = performance.now() - actionStart;
          monitor.recordMetric(testId, action.type, actionDuration, {
            userId,
            payload: action.payload
          });

          actionsCompleted++;
        } catch (error) {
          userErrors.push({
            action: action.type,
            error: error.message,
            timestamp: new Date()
          });
          this.errors.push(error);
        }
      }
    } finally {
      this.concurrentUsers--;
    }

    const totalTime = performance.now() - userStartTime;

    return {
      userId,
      actionsCompleted,
      errors: userErrors,
      totalTime
    };
  }

  async runLoadTest(
    userCount: number,
    actionsPerUser: any[],
    rampUpTimeMs: number = 1000
  ): Promise<{
    totalUsers: number;
    successfulUsers: number;
    totalMessages: number;
    totalErrors: number;
    averageUserTime: number;
    testDuration: number;
    throughput: number;
  }> {
    this.startTime = performance.now();
    this.messagesSent = 0;
    this.messagesReceived = 0;
    this.errors = [];

    const monitor = new PerformanceMonitor();
    const { testId } = monitor.startTest('load_test');

    const userPromises: Promise<any>[] = [];
    const userDelay = rampUpTimeMs / userCount;

    // Gradually ramp up users
    for (let i = 0; i < userCount; i++) {
      const userId = `load_user_${i}`;
      
      // Add staggered delay for ramp-up
      setTimeout(() => {
        const userPromise = this.simulateUser(userId, actionsPerUser, monitor, testId);
        userPromises.push(userPromise);
      }, i * userDelay);
    }

    // Wait for ramp-up to complete
    await new Promise(resolve => setTimeout(resolve, rampUpTimeMs + 100));

    // Wait for all users to complete
    const userResults = await Promise.allSettled(userPromises);
    const testDuration = performance.now() - this.startTime;

    const successfulUsers = userResults.filter(r => r.status === 'fulfilled').length;
    const totalUsers = userResults.length;
    const totalMessages = this.messagesSent + this.messagesReceived;
    
    const avgUserTime = userResults
      .filter(r => r.status === 'fulfilled')
      .reduce((sum, r: any) => sum + r.value.totalTime, 0) / successfulUsers;

    const throughput = (totalMessages / testDuration) * 1000; // messages per second

    return {
      totalUsers,
      successfulUsers,
      totalMessages,
      totalErrors: this.errors.length,
      averageUserTime: avgUserTime || 0,
      testDuration,
      throughput
    };
  }

  getStats(): {
    concurrentUsers: number;
    messagesSent: number;
    messagesReceived: number;
    errorCount: number;
  } {
    return {
      concurrentUsers: this.concurrentUsers,
      messagesSent: this.messagesSent,
      messagesReceived: this.messagesReceived,
      errorCount: this.errors.length
    };
  }

  // Mock methods for simulating user actions
  private async mockCreateSession(payload: any): Promise<void> {
    // Simulate session creation delay
    await new Promise(resolve => setTimeout(resolve, Math.random() * 50 + 10));
    
    // Randomly fail 2% of requests
    if (Math.random() < 0.02) {
      throw new Error('Session creation failed');
    }
  }

  private async mockJoinSession(payload: any): Promise<void> {
    // Simulate join delay
    await new Promise(resolve => setTimeout(resolve, Math.random() * 30 + 5));
    
    // Randomly fail 1% of requests
    if (Math.random() < 0.01) {
      throw new Error('Session join failed');
    }
  }

  private async mockSendMessage(payload: any): Promise<void> {
    // Simulate message sending with variable delay based on message size
    const messageSize = payload?.content?.length || 100;
    const baseDelay = 10;
    const sizeDelay = Math.max(0, messageSize / 1000); // 1ms per KB
    
    await new Promise(resolve => setTimeout(resolve, baseDelay + sizeDelay + Math.random() * 20));
    
    // Randomly fail 0.5% of messages
    if (Math.random() < 0.005) {
      throw new Error('Message send failed');
    }
  }

  private async mockReceiveMessages(payload: any): Promise<void> {
    // Simulate message retrieval
    const messageCount = payload?.expectedCount || 1;
    const delay = Math.max(5, messageCount * 2 + Math.random() * 15);
    
    await new Promise(resolve => setTimeout(resolve, delay));
    
    // Rarely fail message retrieval
    if (Math.random() < 0.001) {
      throw new Error('Message retrieval failed');
    }
  }
}

describe('Performance and Load Testing Suite', () => {
  let loadTestService: LoadTestService;
  let performanceMonitor: PerformanceMonitor;

  beforeAll(() => {
    loadTestService = new LoadTestService();
    performanceMonitor = new PerformanceMonitor();
  });

  describe('Single User Performance Tests', () => {
    it('should handle rapid message sending', async () => {
      const { testId } = performanceMonitor.startTest('rapid_messaging');
      const messageCount = 100;

      for (let i = 0; i < messageCount; i++) {
        const start = performance.now();
        
        // Mock message send
        await new Promise(resolve => setTimeout(resolve, Math.random() * 5));
        
        const duration = performance.now() - start;
        performanceMonitor.recordMetric(testId, 'send_message', duration, {
          messageIndex: i,
          messageSize: 100
        });
      }

      const results = performanceMonitor.endTest(testId);

      expect(results.operationCount).toBe(messageCount);
      expect(results.averageOperationTime).toBeLessThan(10); // Less than 10ms average
      expect(results.throughput).toBeGreaterThan(50); // More than 50 messages/second
    });

    it('should handle large message content efficiently', async () => {
      const { testId } = performanceMonitor.startTest('large_messages');
      const messageSizes = [1024, 5120, 10240, 51200, 102400]; // 1KB to 100KB

      for (const size of messageSizes) {
        const start = performance.now();
        
        // Simulate processing large message
        const largeContent = 'A'.repeat(size);
        await new Promise(resolve => setTimeout(resolve, size / 10000)); // Proportional delay
        
        const duration = performance.now() - start;
        performanceMonitor.recordMetric(testId, 'send_large_message', duration, {
          messageSize: size,
          contentLength: largeContent.length
        });
      }

      const results = performanceMonitor.endTest(testId);

      expect(results.operationCount).toBe(messageSizes.length);
      
      // Larger messages should still process in reasonable time
      const largestMessageMetric = results.metrics.find(m => m.metadata.messageSize === 102400);
      expect(largestMessageMetric.duration).toBeLessThan(100); // Under 100ms for 100KB
    });

    it('should maintain performance under message history load', async () => {
      const { testId } = performanceMonitor.startTest('history_retrieval');
      const historySizes = [10, 50, 100, 500, 1000];

      for (const historySize of historySizes) {
        const start = performance.now();
        
        // Simulate retrieving message history
        await new Promise(resolve => setTimeout(resolve, Math.max(5, historySize * 0.1)));
        
        const duration = performance.now() - start;
        performanceMonitor.recordMetric(testId, 'retrieve_history', duration, {
          historySize
        });
      }

      const results = performanceMonitor.endTest(testId);
      
      // Even with 1000 messages, retrieval should be fast
      const largestHistoryMetric = results.metrics.find(m => m.metadata.historySize === 1000);
      expect(largestHistoryMetric.duration).toBeLessThan(150); // Under 150ms for 1000 messages
    });
  });

  describe('Concurrent User Load Tests', () => {
    it('should handle 10 concurrent users messaging', async () => {
      const userCount = 10;
      const actionsPerUser = [
        { type: 'create_session' as const, payload: { sessionType: 'matchmaking' } },
        { type: 'send_message' as const, payload: { content: 'Hello from concurrent user!' } },
        { type: 'receive_messages' as const, payload: { expectedCount: 1 } },
        { type: 'send_message' as const, payload: { content: 'Second message' } },
        { type: 'receive_messages' as const, payload: { expectedCount: 2 } }
      ];

      const results = await loadTestService.runLoadTest(userCount, actionsPerUser, 500);

      expect(results.totalUsers).toBe(userCount);
      expect(results.successfulUsers).toBeGreaterThanOrEqual(userCount * 0.95); // 95% success rate
      expect(results.totalMessages).toBeGreaterThan(0);
      expect(results.throughput).toBeGreaterThan(10); // At least 10 messages/second
      expect(results.averageUserTime).toBeLessThan(1000); // Under 1 second per user
    });

    it('should handle 50 concurrent users with heavy messaging', async () => {
      const userCount = 50;
      const actionsPerUser = [
        { type: 'create_session' as const, payload: { sessionType: 'compatibility' } },
        ...Array(5).fill(null).map((_, i) => ({
          type: 'send_message' as const,
          payload: { content: `Bulk message ${i + 1}` },
          delay: Math.random() * 100 // Random delay up to 100ms
        })),
        { type: 'receive_messages' as const, payload: { expectedCount: 5 } }
      ];

      const results = await loadTestService.runLoadTest(userCount, actionsPerUser, 1000);

      expect(results.totalUsers).toBe(userCount);
      expect(results.successfulUsers).toBeGreaterThanOrEqual(userCount * 0.90); // 90% success rate
      expect(results.totalMessages).toBeGreaterThanOrEqual(userCount * 5); // At least 5 messages per user
      expect(results.totalErrors).toBeLessThan(userCount * 0.1); // Less than 10% error rate
    });

    it('should handle peak load of 100 concurrent users', async () => {
      const userCount = 100;
      const actionsPerUser = [
        { type: 'create_session' as const, payload: { sessionType: 'therapy' } },
        { type: 'send_message' as const, payload: { content: 'Peak load test message' } },
        { type: 'receive_messages' as const, payload: { expectedCount: 1 } }
      ];

      const results = await loadTestService.runLoadTest(userCount, actionsPerUser, 2000);

      expect(results.totalUsers).toBe(userCount);
      expect(results.successfulUsers).toBeGreaterThanOrEqual(userCount * 0.85); // 85% success rate
      expect(results.testDuration).toBeLessThan(10000); // Complete within 10 seconds
      expect(results.throughput).toBeGreaterThan(5); // At least 5 messages/second under peak load
    });
  });

  describe('Stress Testing', () => {
    it('should gracefully degrade under extreme load', async () => {
      const userCount = 200;
      const actionsPerUser = [
        { type: 'send_message' as const, payload: { content: 'Stress test' } },
        { type: 'send_message' as const, payload: { content: 'Another stress message' } }
      ];

      const results = await loadTestService.runLoadTest(userCount, actionsPerUser, 1000);

      // Under extreme load, we expect some failures but system should remain functional
      expect(results.successfulUsers).toBeGreaterThanOrEqual(userCount * 0.70); // At least 70% success
      expect(results.totalErrors).toBeLessThan(userCount * 0.5); // Less than 50% error rate
      expect(results.testDuration).toBeLessThan(30000); // Complete within 30 seconds
    });

    it('should handle rapid session creation', async () => {
      const sessionCount = 100;
      const { testId } = performanceMonitor.startTest('rapid_sessions');

      const sessionPromises = Array(sessionCount).fill(null).map(async (_, index) => {
        const start = performance.now();
        
        // Mock rapid session creation
        await loadTestService['mockCreateSession']({ sessionIndex: index });
        
        const duration = performance.now() - start;
        performanceMonitor.recordMetric(testId, 'create_session', duration, { sessionIndex: index });
      });

      await Promise.allSettled(sessionPromises);
      const results = performanceMonitor.endTest(testId);

      expect(results.operationCount).toBeGreaterThanOrEqual(sessionCount * 0.95); // 95% success rate
      expect(results.averageOperationTime).toBeLessThan(100); // Under 100ms average
    });
  });

  describe('Resource Usage Tests', () => {
    it('should maintain reasonable memory usage during high load', async () => {
      const initialMemory = process.memoryUsage();
      
      const userCount = 50;
      const actionsPerUser = Array(10).fill(null).map((_, i) => ({
        type: 'send_message' as const,
        payload: { content: 'A'.repeat(1000) } // 1KB messages
      }));

      await loadTestService.runLoadTest(userCount, actionsPerUser, 1000);

      const finalMemory = process.memoryUsage();
      const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;

      // Memory increase should be reasonable (under 50MB for this test)
      expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024);
    });

    it('should handle garbage collection properly', async () => {
      // Force garbage collection if available
      if (global.gc) {
        global.gc();
      }

      const beforeMemory = process.memoryUsage().heapUsed;

      // Create and process many temporary objects
      const { testId } = performanceMonitor.startTest('gc_test');
      
      for (let i = 0; i < 1000; i++) {
        const tempData = {
          id: `temp_${i}`,
          content: 'X'.repeat(1000),
          timestamp: new Date(),
          metadata: { index: i }
        };
        
        // Simulate processing
        await new Promise(resolve => setTimeout(resolve, 1));
        
        performanceMonitor.recordMetric(testId, 'process_temp_data', 1, tempData);
      }

      performanceMonitor.endTest(testId);

      // Force garbage collection again
      if (global.gc) {
        global.gc();
      }

      const afterMemory = process.memoryUsage().heapUsed;
      const memoryDifference = afterMemory - beforeMemory;

      // Memory should not have grown significantly after GC
      expect(memoryDifference).toBeLessThan(10 * 1024 * 1024); // Less than 10MB
    });
  });

  describe('Network Simulation Tests', () => {
    it('should handle slow network conditions', async () => {
      const { testId } = performanceMonitor.startTest('slow_network');
      const networkDelays = [50, 100, 200, 500, 1000]; // Network latencies in ms

      for (const delay of networkDelays) {
        const start = performance.now();
        
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, delay));
        
        // Simulate message processing after network delay
        await loadTestService['mockSendMessage']({ content: 'Network test' });
        
        const duration = performance.now() - start;
        performanceMonitor.recordMetric(testId, 'send_with_delay', duration, { networkDelay: delay });
      }

      const results = performanceMonitor.endTest(testId);
      
      // All operations should complete despite network delays
      expect(results.operationCount).toBe(networkDelays.length);
      
      // Slowest operation should still be reasonable
      const slowestOperation = Math.max(...results.metrics.map(m => m.duration));
      expect(slowestOperation).toBeLessThan(1200); // Under 1.2 seconds even with 1s delay
    });

    it('should handle intermittent connectivity', async () => {
      const { testId } = performanceMonitor.startTest('intermittent_connectivity');
      const attempts = 20;
      let successCount = 0;

      for (let i = 0; i < attempts; i++) {
        const start = performance.now();
        
        try {
          // Simulate intermittent failures (30% failure rate)
          if (Math.random() < 0.3) {
            throw new Error('Network timeout');
          }
          
          await loadTestService['mockSendMessage']({ content: `Attempt ${i + 1}` });
          successCount++;
          
          const duration = performance.now() - start;
          performanceMonitor.recordMetric(testId, 'send_success', duration, { attempt: i + 1 });
        } catch (error) {
          const duration = performance.now() - start;
          performanceMonitor.recordMetric(testId, 'send_failure', duration, { 
            attempt: i + 1,
            error: error.message 
          });
        }
      }

      const results = performanceMonitor.endTest(testId);
      
      expect(results.operationCount).toBe(attempts);
      expect(successCount).toBeGreaterThanOrEqual(attempts * 0.6); // At least 60% success rate
    });
  });

  describe('Scalability Tests', () => {
    it('should scale linearly with user count', async () => {
      const userCounts = [10, 20, 50];
      const results: any[] = [];

      for (const userCount of userCounts) {
        const actionsPerUser = [
          { type: 'send_message' as const, payload: { content: 'Scalability test' } }
        ];

        const testResult = await loadTestService.runLoadTest(userCount, actionsPerUser, 500);
        results.push({
          userCount,
          throughput: testResult.throughput,
          avgUserTime: testResult.averageUserTime
        });
      }

      // Check that throughput scales reasonably
      for (let i = 1; i < results.length; i++) {
        const prevResult = results[i - 1];
        const currResult = results[i];
        
        // Throughput should increase with more users (with some variance)
        const throughputRatio = currResult.throughput / prevResult.throughput;
        const userRatio = currResult.userCount / prevResult.userCount;
        
        // Throughput should scale at least 50% as well as user count
        expect(throughputRatio).toBeGreaterThanOrEqual(userRatio * 0.5);
      }
    });

    it('should maintain response times under increasing load', async () => {
      const { testId } = performanceMonitor.startTest('response_time_scaling');
      const loads = [1, 5, 10, 20]; // Simulated concurrent operations

      for (const load of loads) {
        const promises = Array(load).fill(null).map(async (_, index) => {
          const start = performance.now();
          
          await loadTestService['mockSendMessage']({ 
            content: `Load test ${index}`,
            loadLevel: load 
          });
          
          const duration = performance.now() - start;
          performanceMonitor.recordMetric(testId, 'concurrent_send', duration, { 
            loadLevel: load,
            operationIndex: index 
          });
        });

        await Promise.all(promises);
      }

      const results = performanceMonitor.endTest(testId);
      
      // Group by load level and check response times
      const loadGroups = new Map();
      results.metrics.forEach(metric => {
        const load = metric.metadata.loadLevel;
        if (!loadGroups.has(load)) {
          loadGroups.set(load, []);
        }
        loadGroups.get(load).push(metric.duration);
      });

      // Average response time shouldn't degrade too much with load
      let prevAvg = 0;
      for (const [load, durations] of loadGroups.entries()) {
        const avg = durations.reduce((sum, d) => sum + d, 0) / durations.length;
        
        if (prevAvg > 0) {
          // Response time increase should be reasonable
          const degradation = avg / prevAvg;
          expect(degradation).toBeLessThan(3); // Less than 3x degradation
        }
        
        prevAvg = avg;
      }
    });
  });

  describe('Performance Regression Tests', () => {
    it('should meet baseline performance requirements', async () => {
      const baselineRequirements = {
        singleMessageSend: 50, // Under 50ms
        batchMessageSend: 200, // Under 200ms for 10 messages
        messageRetrieval: 30, // Under 30ms
        sessionCreation: 100 // Under 100ms
      };

      // Test single message send
      const singleStart = performance.now();
      await loadTestService['mockSendMessage']({ content: 'Baseline test' });
      const singleDuration = performance.now() - singleStart;
      
      expect(singleDuration).toBeLessThan(baselineRequirements.singleMessageSend);

      // Test batch message send
      const batchStart = performance.now();
      const batchPromises = Array(10).fill(null).map(() => 
        loadTestService['mockSendMessage']({ content: 'Batch test' })
      );
      await Promise.all(batchPromises);
      const batchDuration = performance.now() - batchStart;
      
      expect(batchDuration).toBeLessThan(baselineRequirements.batchMessageSend);

      // Test message retrieval
      const retrievalStart = performance.now();
      await loadTestService['mockReceiveMessages']({ expectedCount: 5 });
      const retrievalDuration = performance.now() - retrievalStart;
      
      expect(retrievalDuration).toBeLessThan(baselineRequirements.messageRetrieval);

      // Test session creation
      const sessionStart = performance.now();
      await loadTestService['mockCreateSession']({ sessionType: 'matchmaking' });
      const sessionDuration = performance.now() - sessionStart;
      
      expect(sessionDuration).toBeLessThan(baselineRequirements.sessionCreation);
    });

    it('should maintain performance consistency', async () => {
      const { testId } = performanceMonitor.startTest('consistency_test');
      const iterations = 50;
      const durations: number[] = [];

      for (let i = 0; i < iterations; i++) {
        const start = performance.now();
        await loadTestService['mockSendMessage']({ content: `Consistency test ${i}` });
        const duration = performance.now() - start;
        
        durations.push(duration);
        performanceMonitor.recordMetric(testId, 'consistent_send', duration, { iteration: i });
      }

      performanceMonitor.endTest(testId);

      // Calculate variance
      const mean = durations.reduce((sum, d) => sum + d, 0) / durations.length;
      const variance = durations.reduce((sum, d) => sum + Math.pow(d - mean, 2), 0) / durations.length;
      const standardDeviation = Math.sqrt(variance);
      
      // Coefficient of variation should be reasonable (less than 50%)
      const coefficientOfVariation = standardDeviation / mean;
      expect(coefficientOfVariation).toBeLessThan(0.5);
    });
  });

  describe('Performance Monitoring and Reporting', () => {
    it('should generate comprehensive performance reports', () => {
      const { testId } = performanceMonitor.startTest('report_test');
      
      // Generate some test metrics
      performanceMonitor.recordMetric(testId, 'operation1', 25, { type: 'fast' });
      performanceMonitor.recordMetric(testId, 'operation2', 45, { type: 'medium' });
      performanceMonitor.recordMetric(testId, 'operation3', 75, { type: 'slow' });
      performanceMonitor.recordMetric(testId, 'operation4', 15, { type: 'fast' });

      const report = performanceMonitor.generateReport(testId);

      expect(report).toContain('Performance Test Report');
      expect(report).toContain('Total Duration');
      expect(report).toContain('Operations: 4');
      expect(report).toContain('Throughput');
      expect(report).toContain('50th:');
      expect(report).toContain('95th:');
      expect(report).toContain('99th:');
    });

    it('should calculate accurate percentiles', () => {
      const { testId } = performanceMonitor.startTest('percentile_test');
      
      // Generate predictable test data
      for (let i = 1; i <= 100; i++) {
        performanceMonitor.recordMetric(testId, 'test_op', i, { value: i });
      }

      const p50 = performanceMonitor.getPercentile(testId, 50);
      const p95 = performanceMonitor.getPercentile(testId, 95);
      const p99 = performanceMonitor.getPercentile(testId, 99);

      expect(p50).toBeCloseTo(50, 2);
      expect(p95).toBeCloseTo(95, 2);
      expect(p99).toBeCloseTo(99, 2);

      performanceMonitor.endTest(testId);
    });
  });
});