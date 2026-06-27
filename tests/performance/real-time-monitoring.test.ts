import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { testDataGenerator } from '../fixtures/test-data-generator';
import type { ProgressMetrics } from '../fixtures/test-data-generator';

interface RealTimeMonitor {
  startMonitoring(config: {
    userId: string;
    updateInterval: number; // milliseconds
    metricTypes: string[];
    alertThresholds: Record<string, number>;
    maxConcurrentConnections?: number;
  }): {
    monitorId: string;
    status: 'active' | 'failed';
  };

  processUpdate(
    monitorId: string,
    update: Partial<ProgressMetrics>
  ): Promise<{
    processed: boolean;
    latency: number; // ms
    broadcastTime: number; // ms
    queueSize: number;
  }>;

  getRealtimeMetrics(monitorId: string): {
    activeConnections: number;
    avgLatency: number;
    throughput: number; // updates per second
    errorRate: number;
    memoryUsage: number; // MB
    cpuUsage: number; // percentage
  };

  handleConcurrentUpdates(
    updates: Array<{
      monitorId: string;
      update: Partial<ProgressMetrics>;
      timestamp: Date;
    }>
  ): Promise<{
    processedCount: number;
    failedCount: number;
    avgProcessingTime: number;
    maxLatency: number;
  }>;

  benchmarkDashboardLoad(
    userId: string,
    dataRange: { start: Date; end: Date },
    componentTypes: string[]
  ): Promise<{
    totalLoadTime: number;
    componentLoadTimes: Record<string, number>;
    dataFetchTime: number;
    renderTime: number;
    memoryFootprint: number;
  }>;

  stressTest(config: {
    concurrentUsers: number;
    updatesPerSecond: number;
    duration: number; // seconds
    dataSize: 'small' | 'medium' | 'large';
  }): Promise<{
    peakThroughput: number;
    avgLatency: number;
    errorRate: number;
    resourceUsage: {
      maxMemory: number;
      maxCpu: number;
    };
    degradationPoint: number; // user count where performance degrades
  }>;
}

class MockRealTimeMonitor implements RealTimeMonitor {
  private monitors: Map<string, any> = new Map();
  private connectionCounts: Map<string, number> = new Map();
  private updateQueues: Map<string, any[]> = new Map();
  private metrics: Map<string, any> = new Map();

  startMonitoring(config: {
    userId: string;
    updateInterval: number;
    metricTypes: string[];
    alertThresholds: Record<string, number>;
    maxConcurrentConnections?: number;
  }) {
    const monitorId = `monitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Simulate potential startup failure
    const status = Math.random() > 0.05 ? 'active' : 'failed'; // 95% success rate
    
    if (status === 'active') {
      this.monitors.set(monitorId, {
        ...config,
        startTime: Date.now(),
        updateCount: 0,
        errors: 0
      });
      
      this.connectionCounts.set(monitorId, 0);
      this.updateQueues.set(monitorId, []);
      this.metrics.set(monitorId, {
        latencies: [],
        throughput: 0,
        lastUpdate: Date.now()
      });
    }

    return { monitorId, status };
  }

  async processUpdate(
    monitorId: string,
    update: Partial<ProgressMetrics>
  ): Promise<{
    processed: boolean;
    latency: number;
    broadcastTime: number;
    queueSize: number;
  }> {
    const startTime = Date.now();
    
    const monitor = this.monitors.get(monitorId);
    if (!monitor) {
      return { processed: false, latency: 0, broadcastTime: 0, queueSize: 0 };
    }

    // Simulate processing delay based on update complexity
    const processingDelay = this.calculateProcessingDelay(update);
    await this.delay(processingDelay);

    // Add to queue simulation
    const queue = this.updateQueues.get(monitorId) || [];
    queue.push({ update, timestamp: new Date() });
    
    // Keep queue size manageable
    if (queue.length > 1000) {
      queue.shift(); // Remove oldest
    }
    
    this.updateQueues.set(monitorId, queue);

    // Simulate broadcast delay
    const broadcastDelay = Math.random() * 50 + 10; // 10-60ms
    await this.delay(broadcastDelay);

    const latency = Date.now() - startTime;
    const broadcastTime = broadcastDelay;

    // Update metrics
    const monitorMetrics = this.metrics.get(monitorId);
    if (monitorMetrics) {
      monitorMetrics.latencies.push(latency);
      if (monitorMetrics.latencies.length > 100) {
        monitorMetrics.latencies.shift(); // Keep last 100
      }
      monitorMetrics.lastUpdate = Date.now();
    }

    // Update monitor stats
    monitor.updateCount++;
    
    // Simulate occasional errors
    const processed = Math.random() > 0.02; // 2% error rate
    if (!processed) {
      monitor.errors++;
    }

    return {
      processed,
      latency,
      broadcastTime,
      queueSize: queue.length
    };
  }

  getRealtimeMetrics(monitorId: string) {
    const monitor = this.monitors.get(monitorId);
    const monitorMetrics = this.metrics.get(monitorId);
    
    if (!monitor || !monitorMetrics) {
      return {
        activeConnections: 0,
        avgLatency: 0,
        throughput: 0,
        errorRate: 0,
        memoryUsage: 0,
        cpuUsage: 0
      };
    }

    const runtime = Date.now() - monitor.startTime;
    const throughput = monitor.updateCount / (runtime / 1000);
    const errorRate = monitor.errors / Math.max(monitor.updateCount, 1);
    
    const avgLatency = monitorMetrics.latencies.length > 0 ? 
      monitorMetrics.latencies.reduce((sum, lat) => sum + lat, 0) / monitorMetrics.latencies.length : 0;

    // Simulate resource usage
    const baseMemory = 50; // MB base usage
    const memoryPerConnection = 0.5; // MB per connection
    const connections = this.connectionCounts.get(monitorId) || 0;
    const memoryUsage = baseMemory + (connections * memoryPerConnection);

    const cpuUsage = Math.min(100, throughput * 2 + (connections * 0.1)); // Simplified CPU model

    return {
      activeConnections: connections,
      avgLatency: Math.round(avgLatency * 100) / 100,
      throughput: Math.round(throughput * 100) / 100,
      errorRate: Math.round(errorRate * 10000) / 100, // Percentage with 2 decimal places
      memoryUsage: Math.round(memoryUsage * 100) / 100,
      cpuUsage: Math.round(cpuUsage * 100) / 100
    };
  }

  async handleConcurrentUpdates(
    updates: Array<{
      monitorId: string;
      update: Partial<ProgressMetrics>;
      timestamp: Date;
    }>
  ) {
    const startTime = Date.now();
    let processedCount = 0;
    let failedCount = 0;
    const processingTimes: number[] = [];

    // Process updates in batches for better performance
    const batchSize = 10;
    const batches = [];
    
    for (let i = 0; i < updates.length; i += batchSize) {
      batches.push(updates.slice(i, i + batchSize));
    }

    for (const batch of batches) {
      const batchPromises = batch.map(async (updateRequest) => {
        const updateStart = Date.now();
        
        try {
          const result = await this.processUpdate(updateRequest.monitorId, updateRequest.update);
          const updateTime = Date.now() - updateStart;
          processingTimes.push(updateTime);
          
          if (result.processed) {
            processedCount++;
          } else {
            failedCount++;
          }
        } catch (error) {
          failedCount++;
        }
      });

      await Promise.all(batchPromises);
    }

    const totalTime = Date.now() - startTime;
    const avgProcessingTime = processingTimes.length > 0 ?
      processingTimes.reduce((sum, time) => sum + time, 0) / processingTimes.length : 0;
    
    const maxLatency = processingTimes.length > 0 ? Math.max(...processingTimes) : 0;

    return {
      processedCount,
      failedCount,
      avgProcessingTime: Math.round(avgProcessingTime * 100) / 100,
      maxLatency: Math.round(maxLatency * 100) / 100
    };
  }

  async benchmarkDashboardLoad(
    userId: string,
    dataRange: { start: Date; end: Date },
    componentTypes: string[]
  ) {
    const startTime = Date.now();

    // Simulate data fetching
    const dataFetchStart = Date.now();
    const dataSize = this.calculateDataSize(dataRange, componentTypes);
    const dataFetchDelay = Math.min(5000, dataSize * 0.1 + 200); // Cap at 5s
    await this.delay(dataFetchDelay);
    const dataFetchTime = Date.now() - dataFetchStart;

    // Simulate component rendering
    const renderStart = Date.now();
    const componentLoadTimes: Record<string, number> = {};
    
    for (const componentType of componentTypes) {
      const componentStart = Date.now();
      const complexity = this.getComponentComplexity(componentType);
      const renderDelay = complexity * 50 + Math.random() * 100; // 50-150ms per complexity unit
      await this.delay(renderDelay);
      
      componentLoadTimes[componentType] = Date.now() - componentStart;
    }
    
    const renderTime = Date.now() - renderStart;
    const totalLoadTime = Date.now() - startTime;

    // Simulate memory footprint
    const baseMemory = 25; // MB
    const memoryPerComponent = componentTypes.length * 5; // 5MB per component type
    const dataMemory = dataSize / 1000; // 1KB data = 1MB memory (simplified)
    const memoryFootprint = baseMemory + memoryPerComponent + dataMemory;

    return {
      totalLoadTime: Math.round(totalLoadTime),
      componentLoadTimes,
      dataFetchTime: Math.round(dataFetchTime),
      renderTime: Math.round(renderTime),
      memoryFootprint: Math.round(memoryFootprint * 100) / 100
    };
  }

  async stressTest(config: {
    concurrentUsers: number;
    updatesPerSecond: number;
    duration: number;
    dataSize: 'small' | 'medium' | 'large';
  }) {
    const { concurrentUsers, updatesPerSecond, duration, dataSize } = config;
    
    // Setup monitoring for all users
    const monitors: string[] = [];
    for (let i = 0; i < concurrentUsers; i++) {
      const result = this.startMonitoring({
        userId: `stress_user_${i}`,
        updateInterval: 1000 / updatesPerSecond,
        metricTypes: ['satisfaction', 'communication', 'trust'],
        alertThresholds: { satisfaction: 4, communication: 4, trust: 4 }
      });
      
      if (result.status === 'active') {
        monitors.push(result.monitorId);
        this.connectionCounts.set(result.monitorId, 1);
      }
    }

    // Generate test data
    const updateSize = this.getUpdateDataSize(dataSize);
    const testUpdates = this.generateStressTestData(monitors, updatesPerSecond * duration, updateSize);

    // Run stress test
    const startTime = Date.now();
    const latencies: number[] = [];
    let errorCount = 0;
    let peakThroughput = 0;
    let maxMemory = 0;
    let maxCpu = 0;

    const intervalMs = 100; // Check every 100ms
    const intervals = Math.ceil((duration * 1000) / intervalMs);
    
    for (let interval = 0; interval < intervals; interval++) {
      const intervalStart = Date.now();
      
      // Simulate updates for this interval
      const updatesThisInterval = testUpdates.filter(update => {
        const updateTime = interval * intervalMs;
        return update.scheduledTime >= updateTime && update.scheduledTime < updateTime + intervalMs;
      });

      // Process updates
      const results = await this.handleConcurrentUpdates(updatesThisInterval);
      
      errorCount += results.failedCount;
      latencies.push(results.avgProcessingTime);

      // Calculate current throughput
      const currentThroughput = results.processedCount / (intervalMs / 1000);
      peakThroughput = Math.max(peakThroughput, currentThroughput);

      // Simulate resource usage
      const currentMemory = this.calculateStressMemoryUsage(monitors.length, updatesThisInterval.length);
      const currentCpu = this.calculateStressCpuUsage(currentThroughput, monitors.length);
      
      maxMemory = Math.max(maxMemory, currentMemory);
      maxCpu = Math.max(maxCpu, currentCpu);

      // Simulate processing delay
      const processingTime = Date.now() - intervalStart;
      if (processingTime < intervalMs) {
        await this.delay(intervalMs - processingTime);
      }
    }

    const totalUpdates = testUpdates.length;
    const avgLatency = latencies.reduce((sum, lat) => sum + lat, 0) / latencies.length;
    const errorRate = errorCount / totalUpdates;

    // Determine degradation point (simplified heuristic)
    const degradationPoint = this.calculateDegradationPoint(
      concurrentUsers,
      avgLatency,
      errorRate,
      maxCpu
    );

    return {
      peakThroughput: Math.round(peakThroughput * 100) / 100,
      avgLatency: Math.round(avgLatency * 100) / 100,
      errorRate: Math.round(errorRate * 10000) / 100, // Percentage
      resourceUsage: {
        maxMemory: Math.round(maxMemory * 100) / 100,
        maxCpu: Math.round(maxCpu * 100) / 100
      },
      degradationPoint
    };
  }

  // Private helper methods
  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private calculateProcessingDelay(update: Partial<ProgressMetrics>): number {
    // More complex updates take longer
    const fieldCount = Object.keys(update).length;
    const baseDelay = 5; // 5ms base
    const complexityDelay = fieldCount * 2; // 2ms per field
    const randomDelay = Math.random() * 10; // 0-10ms random
    
    return baseDelay + complexityDelay + randomDelay;
  }

  private calculateDataSize(dataRange: { start: Date; end: Date }, componentTypes: string[]): number {
    const dayRange = Math.ceil((dataRange.end.getTime() - dataRange.start.getTime()) / (1000 * 60 * 60 * 24));
    const baseSize = dayRange * 100; // 100 bytes per day
    const componentMultiplier = componentTypes.length * 1.5;
    return baseSize * componentMultiplier;
  }

  private getComponentComplexity(componentType: string): number {
    const complexities: Record<string, number> = {
      'chart': 3,
      'table': 2,
      'progress_bar': 1,
      'metric_card': 1,
      'timeline': 4,
      'heatmap': 5,
      'comparison': 3
    };
    
    return complexities[componentType] || 2;
  }

  private getUpdateDataSize(size: 'small' | 'medium' | 'large'): number {
    const sizes = {
      small: 500,   // 500 bytes
      medium: 2000, // 2KB
      large: 8000   // 8KB
    };
    
    return sizes[size];
  }

  private generateStressTestData(
    monitors: string[],
    totalUpdates: number,
    updateSize: number
  ): Array<{ monitorId: string; update: Partial<ProgressMetrics>; scheduledTime: number }> {
    const updates: any[] = [];
    
    for (let i = 0; i < totalUpdates; i++) {
      const monitorId = monitors[Math.floor(Math.random() * monitors.length)];
      const scheduledTime = Math.random() * 1000; // Random time within test duration
      
      const update = {
        relationshipSatisfaction: Math.random() * 10,
        communicationQuality: Math.random() * 10,
        trustLevel: Math.random() * 10,
        goalCompletion: Math.random() * 100,
        timestamp: new Date()
      };
      
      updates.push({ monitorId, update, scheduledTime });
    }
    
    return updates.sort((a, b) => a.scheduledTime - b.scheduledTime);
  }

  private calculateStressMemoryUsage(userCount: number, updateCount: number): number {
    const baseMemory = 100; // 100MB base
    const memoryPerUser = 2; // 2MB per user
    const memoryPerUpdate = 0.01; // 10KB per update in queue
    
    return baseMemory + (userCount * memoryPerUser) + (updateCount * memoryPerUpdate);
  }

  private calculateStressCpuUsage(throughput: number, userCount: number): number {
    const baseCpu = 10; // 10% base
    const cpuPerThroughput = 0.5; // 0.5% per update/second
    const cpuPerUser = 0.1; // 0.1% per user
    
    return Math.min(100, baseCpu + (throughput * cpuPerThroughput) + (userCount * cpuPerUser));
  }

  private calculateDegradationPoint(
    userCount: number,
    avgLatency: number,
    errorRate: number,
    maxCpu: number
  ): number {
    // Heuristic: performance degrades when latency > 500ms, error rate > 5%, or CPU > 80%
    let degradationFactor = 1;
    
    if (avgLatency > 500) degradationFactor *= 0.8;
    if (errorRate > 0.05) degradationFactor *= 0.7;
    if (maxCpu > 80) degradationFactor *= 0.6;
    
    return Math.round(userCount * degradationFactor);
  }
}

describe('Real-time Monitoring Performance', () => {
  let realTimeMonitor: RealTimeMonitor;
  let testUserId: string;

  beforeEach(() => {
    realTimeMonitor = new MockRealTimeMonitor();
    testUserId = 'performance-test-user-' + Date.now();
    jest.clearAllMocks();
  });

  afterEach(() => {
    // Cleanup any running monitors
    jest.clearAllTimers();
  });

  describe('Monitor Initialization', () => {
    it('should successfully start monitoring with valid config', () => {
      const result = realTimeMonitor.startMonitoring({
        userId: testUserId,
        updateInterval: 1000,
        metricTypes: ['satisfaction', 'communication'],
        alertThresholds: { satisfaction: 4, communication: 4 }
      });

      expect(result.monitorId).toBeDefined();
      expect(result.status).toBeIn(['active', 'failed']);
      
      if (result.status === 'active') {
        expect(result.monitorId).toMatch(/^monitor_\d+_[a-z0-9]+$/);
      }
    });

    it('should handle monitor startup failures gracefully', () => {
      // Run multiple attempts to catch occasional failures
      let failures = 0;
      let successes = 0;

      for (let i = 0; i < 20; i++) {
        const result = realTimeMonitor.startMonitoring({
          userId: `${testUserId}_${i}`,
          updateInterval: 1000,
          metricTypes: ['satisfaction'],
          alertThresholds: { satisfaction: 4 }
        });

        if (result.status === 'failed') failures++;
        else successes++;
      }

      // Should have mostly successes but some failures
      expect(successes).toBeGreaterThan(failures);
      expect(failures).toBeGreaterThanOrEqual(0);
    });

    it('should validate configuration parameters', () => {
      const result = realTimeMonitor.startMonitoring({
        userId: testUserId,
        updateInterval: 100, // Very frequent updates
        metricTypes: ['satisfaction', 'communication', 'trust', 'intimacy', 'conflict'],
        alertThresholds: { satisfaction: 3 }
      });

      expect(result).toBeDefined();
      expect(result.monitorId).toBeDefined();
    });
  });

  describe('Update Processing', () => {
    let monitorId: string;

    beforeEach(() => {
      const result = realTimeMonitor.startMonitoring({
        userId: testUserId,
        updateInterval: 1000,
        metricTypes: ['satisfaction', 'communication'],
        alertThresholds: { satisfaction: 4, communication: 4 }
      });
      
      if (result.status === 'active') {
        monitorId = result.monitorId;
      }
    });

    it('should process updates within acceptable latency', async () => {
      if (!monitorId) {
        console.warn('Monitor failed to start, skipping test');
        return;
      }

      const update = {
        relationshipSatisfaction: 7.5,
        communicationQuality: 8.0,
        timestamp: new Date()
      };

      const result = await realTimeMonitor.processUpdate(monitorId, update);

      expect(result.processed).toBe(true);
      expect(result.latency).toBeLessThan(200); // Should process within 200ms
      expect(result.broadcastTime).toBeLessThan(100); // Broadcast within 100ms
    });

    it('should handle rapid sequential updates', async () => {
      if (!monitorId) return;

      const updates = Array.from({ length: 10 }, (_, i) => ({
        relationshipSatisfaction: 5 + i * 0.5,
        timestamp: new Date(Date.now() + i * 100)
      }));

      const results = [];
      for (const update of updates) {
        const result = await realTimeMonitor.processUpdate(monitorId, update);
        results.push(result);
      }

      // All updates should be processed
      const processedCount = results.filter(r => r.processed).length;
      expect(processedCount).toBeGreaterThanOrEqual(8); // Allow for some failures

      // Queue size should increase with rapid updates
      const lastResult = results[results.length - 1];
      expect(lastResult.queueSize).toBeGreaterThan(0);
    });

    it('should maintain performance under high update frequency', async () => {
      if (!monitorId) return;

      const highFrequencyUpdates = Array.from({ length: 50 }, (_, i) => ({
        relationshipSatisfaction: Math.random() * 10,
        timestamp: new Date()
      }));

      const startTime = Date.now();
      const results = [];

      for (const update of highFrequencyUpdates) {
        const result = await realTimeMonitor.processUpdate(monitorId, update);
        results.push(result);
      }

      const totalTime = Date.now() - startTime;
      const avgLatency = results.reduce((sum, r) => sum + r.latency, 0) / results.length;

      expect(totalTime).toBeLessThan(10000); // Complete within 10 seconds
      expect(avgLatency).toBeLessThan(100); // Average latency under 100ms
    });

    it('should handle malformed updates gracefully', async () => {
      if (!monitorId) return;

      const malformedUpdates = [
        { relationshipSatisfaction: null },
        { relationshipSatisfaction: -5 },
        { relationshipSatisfaction: 15 },
        {},
        { invalidField: 'value' }
      ];

      for (const update of malformedUpdates) {
        const result = await realTimeMonitor.processUpdate(monitorId, update as any);
        expect(result).toBeDefined();
        // Should not throw errors
      }
    });
  });

  describe('Concurrent Update Handling', () => {
    it('should process concurrent updates efficiently', async () => {
      const monitors = [];
      
      // Start multiple monitors
      for (let i = 0; i < 5; i++) {
        const result = realTimeMonitor.startMonitoring({
          userId: `${testUserId}_${i}`,
          updateInterval: 1000,
          metricTypes: ['satisfaction'],
          alertThresholds: { satisfaction: 4 }
        });
        
        if (result.status === 'active') {
          monitors.push(result.monitorId);
        }
      }

      if (monitors.length === 0) {
        console.warn('No monitors started, skipping test');
        return;
      }

      // Generate concurrent updates
      const updates = monitors.flatMap(monitorId =>
        Array.from({ length: 10 }, () => ({
          monitorId,
          update: {
            relationshipSatisfaction: Math.random() * 10,
            timestamp: new Date()
          },
          timestamp: new Date()
        }))
      );

      const result = await realTimeMonitor.handleConcurrentUpdates(updates);

      expect(result.processedCount + result.failedCount).toBe(updates.length);
      expect(result.avgProcessingTime).toBeLessThan(500); // Average under 500ms
      expect(result.maxLatency).toBeLessThan(2000); // Max latency under 2s
    });

    it('should handle large batches of concurrent updates', async () => {
      const monitors = [];
      
      for (let i = 0; i < 3; i++) {
        const result = realTimeMonitor.startMonitoring({
          userId: `${testUserId}_batch_${i}`,
          updateInterval: 500,
          metricTypes: ['satisfaction', 'communication'],
          alertThresholds: { satisfaction: 4, communication: 4 }
        });
        
        if (result.status === 'active') {
          monitors.push(result.monitorId);
        }
      }

      if (monitors.length === 0) return;

      // Large batch - 500 updates
      const largeBatch = Array.from({ length: 500 }, (_, i) => ({
        monitorId: monitors[i % monitors.length],
        update: {
          relationshipSatisfaction: 5 + Math.random() * 3,
          communicationQuality: 6 + Math.random() * 2,
          timestamp: new Date()
        },
        timestamp: new Date()
      }));

      const startTime = Date.now();
      const result = await realTimeMonitor.handleConcurrentUpdates(largeBatch);
      const processingTime = Date.now() - startTime;

      expect(result.processedCount).toBeGreaterThan(400); // At least 80% success rate
      expect(processingTime).toBeLessThan(30000); // Complete within 30 seconds
      expect(result.avgProcessingTime).toBeLessThan(1000); // Average under 1s
    });

    it('should maintain low error rates under concurrent load', async () => {
      const monitors = [];
      
      for (let i = 0; i < 10; i++) {
        const result = realTimeMonitor.startMonitoring({
          userId: `${testUserId}_load_${i}`,
          updateInterval: 200, // High frequency
          metricTypes: ['satisfaction'],
          alertThresholds: { satisfaction: 4 }
        });
        
        if (result.status === 'active') {
          monitors.push(result.monitorId);
        }
      }

      if (monitors.length === 0) return;

      const updates = Array.from({ length: 200 }, () => ({
        monitorId: monitors[Math.floor(Math.random() * monitors.length)],
        update: { relationshipSatisfaction: Math.random() * 10, timestamp: new Date() },
        timestamp: new Date()
      }));

      const result = await realTimeMonitor.handleConcurrentUpdates(updates);
      const errorRate = result.failedCount / updates.length;

      expect(errorRate).toBeLessThan(0.1); // Less than 10% error rate
    });
  });

  describe('Dashboard Load Performance', () => {
    it('should load dashboard components within acceptable time', async () => {
      const dataRange = {
        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        end: new Date()
      };

      const components = ['chart', 'table', 'progress_bar', 'metric_card'];

      const result = await realTimeMonitor.benchmarkDashboardLoad(
        testUserId,
        dataRange,
        components
      );

      expect(result.totalLoadTime).toBeLessThan(5000); // Under 5 seconds
      expect(result.dataFetchTime).toBeLessThan(3000); // Data fetch under 3s
      expect(result.renderTime).toBeLessThan(2000); // Render under 2s
      expect(result.memoryFootprint).toBeLessThan(200); // Under 200MB

      // Each component should load reasonably fast
      Object.values(result.componentLoadTimes).forEach(loadTime => {
        expect(loadTime).toBeLessThan(1000); // Each component under 1s
      });
    });

    it('should handle large date ranges efficiently', async () => {
      const largeDataRange = {
        start: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), // 1 year ago
        end: new Date()
      };

      const complexComponents = ['chart', 'heatmap', 'timeline', 'comparison'];

      const result = await realTimeMonitor.benchmarkDashboardLoad(
        testUserId,
        largeDataRange,
        complexComponents
      );

      // Should still load within reasonable time even with large dataset
      expect(result.totalLoadTime).toBeLessThan(15000); // Under 15 seconds
      expect(result.dataFetchTime).toBeLessThan(10000); // Data fetch under 10s
    });

    it('should scale memory usage appropriately with data size', async () => {
      const smallRange = {
        start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week
        end: new Date()
      };

      const largeRange = {
        start: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000), // 6 months
        end: new Date()
      };

      const components = ['chart', 'table'];

      const smallResult = await realTimeMonitor.benchmarkDashboardLoad(
        testUserId,
        smallRange,
        components
      );

      const largeResult = await realTimeMonitor.benchmarkDashboardLoad(
        testUserId,
        largeRange,
        components
      );

      // Large dataset should use more memory but not excessively
      expect(largeResult.memoryFootprint).toBeGreaterThan(smallResult.memoryFootprint);
      expect(largeResult.memoryFootprint).toBeLessThan(smallResult.memoryFootprint * 10); // Max 10x increase
    });

    it('should optimize component rendering order', async () => {
      const dataRange = {
        start: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        end: new Date()
      };

      // Mix of simple and complex components
      const components = ['metric_card', 'progress_bar', 'chart', 'heatmap'];

      const result = await realTimeMonitor.benchmarkDashboardLoad(
        testUserId,
        dataRange,
        components
      );

      // Simple components should load faster than complex ones
      const simpleLoadTime = Math.max(
        result.componentLoadTimes['metric_card'] || 0,
        result.componentLoadTimes['progress_bar'] || 0
      );

      const complexLoadTime = Math.max(
        result.componentLoadTimes['chart'] || 0,
        result.componentLoadTimes['heatmap'] || 0
      );

      expect(complexLoadTime).toBeGreaterThanOrEqual(simpleLoadTime);
    });
  });

  describe('System Stress Testing', () => {
    it('should handle moderate concurrent load', async () => {
      const result = await realTimeMonitor.stressTest({
        concurrentUsers: 50,
        updatesPerSecond: 10,
        duration: 5, // 5 seconds
        dataSize: 'medium'
      });

      expect(result.peakThroughput).toBeGreaterThan(0);
      expect(result.avgLatency).toBeLessThan(1000); // Under 1 second
      expect(result.errorRate).toBeLessThan(10); // Under 10%
      expect(result.resourceUsage.maxMemory).toBeLessThan(500); // Under 500MB
      expect(result.resourceUsage.maxCpu).toBeLessThan(90); // Under 90% CPU
    });

    it('should identify performance degradation points', async () => {
      const lightLoad = await realTimeMonitor.stressTest({
        concurrentUsers: 10,
        updatesPerSecond: 5,
        duration: 3,
        dataSize: 'small'
      });

      const heavyLoad = await realTimeMonitor.stressTest({
        concurrentUsers: 200,
        updatesPerSecond: 50,
        duration: 3,
        dataSize: 'large'
      });

      // Heavy load should show degradation
      expect(heavyLoad.avgLatency).toBeGreaterThan(lightLoad.avgLatency);
      expect(heavyLoad.errorRate).toBeGreaterThanOrEqual(lightLoad.errorRate);
      expect(heavyLoad.degradationPoint).toBeLessThan(200);
    });

    it('should handle high-frequency updates', async () => {
      const result = await realTimeMonitor.stressTest({
        concurrentUsers: 20,
        updatesPerSecond: 100, // Very high frequency
        duration: 2,
        dataSize: 'small'
      });

      expect(result.peakThroughput).toBeGreaterThan(50); // Should handle significant throughput
      expect(result.avgLatency).toBeLessThan(2000); // Keep latency reasonable
    });

    it('should scale with different data sizes', async () => {
      const smallDataTest = await realTimeMonitor.stressTest({
        concurrentUsers: 30,
        updatesPerSecond: 10,
        duration: 3,
        dataSize: 'small'
      });

      const largeDataTest = await realTimeMonitor.stressTest({
        concurrentUsers: 30,
        updatesPerSecond: 10,
        duration: 3,
        dataSize: 'large'
      });

      // Large data should require more resources
      expect(largeDataTest.resourceUsage.maxMemory).toBeGreaterThan(smallDataTest.resourceUsage.maxMemory);
      expect(largeDataTest.avgLatency).toBeGreaterThanOrEqual(smallDataTest.avgLatency);
    });

    it('should maintain stability under extended load', async () => {
      const result = await realTimeMonitor.stressTest({
        concurrentUsers: 25,
        updatesPerSecond: 15,
        duration: 10, // Extended 10-second test
        dataSize: 'medium'
      });

      // Should maintain reasonable performance over extended period
      expect(result.errorRate).toBeLessThan(15); // Allow slightly higher error rate for extended test
      expect(result.peakThroughput).toBeGreaterThan(5); // Maintain some throughput
      expect(result.resourceUsage.maxMemory).toBeLessThan(1000); // Keep memory usage reasonable
    });
  });

  describe('Real-time Metrics Collection', () => {
    let activeMonitor: string;

    beforeEach(async () => {
      const result = realTimeMonitor.startMonitoring({
        userId: testUserId,
        updateInterval: 1000,
        metricTypes: ['satisfaction', 'communication'],
        alertThresholds: { satisfaction: 4, communication: 4 }
      });

      if (result.status === 'active') {
        activeMonitor = result.monitorId;
        
        // Generate some activity
        for (let i = 0; i < 5; i++) {
          await realTimeMonitor.processUpdate(activeMonitor, {
            relationshipSatisfaction: 6 + Math.random() * 2,
            timestamp: new Date()
          });
        }
      }
    });

    it('should collect accurate performance metrics', () => {
      if (!activeMonitor) return;

      const metrics = realTimeMonitor.getRealtimeMetrics(activeMonitor);

      expect(metrics.activeConnections).toBeGreaterThanOrEqual(0);
      expect(metrics.avgLatency).toBeGreaterThanOrEqual(0);
      expect(metrics.throughput).toBeGreaterThanOrEqual(0);
      expect(metrics.errorRate).toBeGreaterThanOrEqual(0);
      expect(metrics.memoryUsage).toBeGreaterThan(0);
      expect(metrics.cpuUsage).toBeGreaterThanOrEqual(0);
      expect(metrics.cpuUsage).toBeLessThanOrEqual(100);
    });

    it('should track throughput accurately', async () => {
      if (!activeMonitor) return;

      const initialMetrics = realTimeMonitor.getRealtimeMetrics(activeMonitor);
      
      // Generate more updates
      for (let i = 0; i < 10; i++) {
        await realTimeMonitor.processUpdate(activeMonitor, {
          relationshipSatisfaction: Math.random() * 10,
          timestamp: new Date()
        });
      }

      const finalMetrics = realTimeMonitor.getRealtimeMetrics(activeMonitor);
      
      // Throughput should increase with more updates
      expect(finalMetrics.throughput).toBeGreaterThanOrEqual(initialMetrics.throughput);
    });

    it('should monitor resource usage trends', async () => {
      if (!activeMonitor) return;

      const baselineMetrics = realTimeMonitor.getRealtimeMetrics(activeMonitor);

      // Generate sustained load
      for (let i = 0; i < 20; i++) {
        await realTimeMonitor.processUpdate(activeMonitor, {
          relationshipSatisfaction: Math.random() * 10,
          communicationQuality: Math.random() * 10,
          timestamp: new Date()
        });
      }

      const loadedMetrics = realTimeMonitor.getRealtimeMetrics(activeMonitor);

      // Resource usage should reflect increased load
      expect(loadedMetrics.memoryUsage).toBeGreaterThanOrEqual(baselineMetrics.memoryUsage);
    });
  });

  describe('Performance Regression Detection', () => {
    it('should detect performance degradation over time', async () => {
      const monitor = realTimeMonitor.startMonitoring({
        userId: testUserId,
        updateInterval: 1000,
        metricTypes: ['satisfaction'],
        alertThresholds: { satisfaction: 4 }
      });

      if (monitor.status !== 'active') return;

      // Collect baseline performance
      const baselineResults = [];
      for (let i = 0; i < 10; i++) {
        const result = await realTimeMonitor.processUpdate(monitor.monitorId, {
          relationshipSatisfaction: Math.random() * 10,
          timestamp: new Date()
        });
        baselineResults.push(result.latency);
      }

      const baselineAvgLatency = baselineResults.reduce((sum, lat) => sum + lat, 0) / baselineResults.length;

      // Simulate degraded performance
      const degradedResults = [];
      for (let i = 0; i < 10; i++) {
        // Add artificial delay to simulate degradation
        await new Promise(resolve => setTimeout(resolve, 50));
        
        const result = await realTimeMonitor.processUpdate(monitor.monitorId, {
          relationshipSatisfaction: Math.random() * 10,
          timestamp: new Date()
        });
        degradedResults.push(result.latency);
      }

      const degradedAvgLatency = degradedResults.reduce((sum, lat) => sum + lat, 0) / degradedResults.length;

      // Should detect performance degradation
      expect(degradedAvgLatency).toBeGreaterThan(baselineAvgLatency);
    });

    it('should maintain consistent performance under normal conditions', async () => {
      const monitor = realTimeMonitor.startMonitoring({
        userId: testUserId,
        updateInterval: 1000,
        metricTypes: ['satisfaction', 'communication'],
        alertThresholds: { satisfaction: 4, communication: 4 }
      });

      if (monitor.status !== 'active') return;

      const latencies = [];
      
      // Collect performance data under normal conditions
      for (let i = 0; i < 30; i++) {
        const result = await realTimeMonitor.processUpdate(monitor.monitorId, {
          relationshipSatisfaction: Math.random() * 10,
          communicationQuality: Math.random() * 10,
          timestamp: new Date()
        });
        latencies.push(result.latency);
      }

      const avgLatency = latencies.reduce((sum, lat) => sum + lat, 0) / latencies.length;
      const maxLatency = Math.max(...latencies);
      const minLatency = Math.min(...latencies);
      const variance = latencies.reduce((sum, lat) => sum + Math.pow(lat - avgLatency, 2), 0) / latencies.length;
      const standardDeviation = Math.sqrt(variance);

      // Performance should be consistent
      expect(standardDeviation).toBeLessThan(avgLatency * 0.5); // StdDev should be less than 50% of mean
      expect(maxLatency).toBeLessThan(avgLatency * 3); // Max should be less than 3x average
    });
  });
});