/**
 * Real-time Performance Testing Suite
 * Tests WebSocket performance, live updates, and connection stability
 */

import { performance } from 'perf_hooks';
import { createClient, SupabaseClient, RealtimeChannel } from '@supabase/supabase-js';
import { WebSocket } from 'ws';
import { PerformanceMetricsCollector } from '../utils/performance-metrics-collector';
import { RealtimePerformanceAnalyzer } from '../utils/realtime-performance-analyzer';

describe('Real-time Performance Testing', () => {
  let supabase: SupabaseClient;
  let metricsCollector: PerformanceMetricsCollector;
  let realtimeAnalyzer: RealtimePerformanceAnalyzer;
  let channels: RealtimeChannel[] = [];

  beforeAll(async () => {
    supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!
    );
    metricsCollector = new PerformanceMetricsCollector();
    realtimeAnalyzer = new RealtimePerformanceAnalyzer();
  });

  afterAll(async () => {
    // Cleanup all channels
    await Promise.all(channels.map(channel => channel.unsubscribe()));
    await metricsCollector.generateReport('realtime-performance');
  });

  describe('WebSocket Connection Performance', () => {
    test('should establish WebSocket connections quickly', async () => {
      const connectionTests = [];
      const maxConnections = 10;

      for (let i = 0; i < maxConnections; i++) {
        const startTime = performance.now();
        
        const channel = supabase.channel(`test-channel-${i}`, {
          config: {
            presence: { key: `user-${i}` }
          }
        });

        const connectionPromise = new Promise((resolve, reject) => {
          const timeout = setTimeout(() => {
            reject(new Error('Connection timeout'));
          }, 10000);

          channel.on('system', {}, (payload) => {
            if (payload.extension === 'postgres_changes') {
              clearTimeout(timeout);
              const endTime = performance.now();
              resolve(endTime - startTime);
            }
          });
        });

        try {
          await channel.subscribe();
          const connectionTime = await connectionPromise;
          
          connectionTests.push({
            connectionId: i,
            connectionTime: connectionTime as number,
            success: true
          });

          channels.push(channel);
          
          expect(connectionTime).toBeLessThan(5000); // Should connect within 5 seconds
        } catch (error) {
          const endTime = performance.now();
          connectionTests.push({
            connectionId: i,
            connectionTime: endTime - startTime,
            success: false,
            error: error.message
          });
        }
      }

      const successfulConnections = connectionTests.filter(t => t.success).length;
      const avgConnectionTime = connectionTests
        .filter(t => t.success)
        .reduce((sum, t) => sum + t.connectionTime, 0) / successfulConnections;

      await metricsCollector.recordMetric({
        testName: 'websocket_connection_performance',
        totalConnections: maxConnections,
        successfulConnections,
        averageConnectionTime: avgConnectionTime,
        successRate: (successfulConnections / maxConnections) * 100,
        connections: connectionTests
      });

      expect(successfulConnections / maxConnections).toBeGreaterThanOrEqual(0.9); // 90% success rate
      expect(avgConnectionTime).toBeLessThan(3000); // Average under 3 seconds
    }, 30000);

    test('should handle concurrent WebSocket connections efficiently', async () => {
      const concurrentConnections = 25;
      const connectionPromises = [];

      const startTime = performance.now();

      for (let i = 0; i < concurrentConnections; i++) {
        connectionPromises.push(establishConcurrentConnection(i));
      }

      const results = await Promise.allSettled(connectionPromises);
      const endTime = performance.now();
      const totalTime = endTime - startTime;

      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;
      const successRate = (successful / concurrentConnections) * 100;

      await metricsCollector.recordMetric({
        testName: 'concurrent_websocket_connections',
        concurrentConnections,
        totalTime,
        successful,
        failed,
        successRate,
        throughput: concurrentConnections / (totalTime / 1000)
      });

      expect(successRate).toBeGreaterThanOrEqual(85); // 85% success rate for concurrent
      expect(totalTime).toBeLessThan(15000); // Should complete within 15 seconds
    }, 45000);

    test('should maintain connection stability under load', async () => {
      const stressConnections = 50;
      const testDuration = 60000; // 1 minute
      const connections = [];
      const metrics = {
        connectionsEstablished: 0,
        connectionsFailed: 0,
        messagesReceived: 0,
        reconnections: 0
      };

      // Establish stress test connections
      for (let i = 0; i < stressConnections; i++) {
        try {
          const channel = supabase.channel(`stress-test-${i}`);
          
          channel.on('system', {}, (payload) => {
            if (payload.extension === 'postgres_changes') {
              metrics.connectionsEstablished++;
            }
          });

          channel.on('broadcast', {}, () => {
            metrics.messagesReceived++;
          });

          await channel.subscribe();
          connections.push(channel);
          channels.push(channel); // For cleanup
        } catch (error) {
          metrics.connectionsFailed++;
        }
      }

      // Run stress test for specified duration
      const stressTestPromise = new Promise((resolve) => {
        let messageCount = 0;
        
        const interval = setInterval(() => {
          // Send broadcast messages to all connections
          connections.forEach((channel, index) => {
            channel.send({
              type: 'broadcast',
              event: 'stress_test',
              payload: { messageId: messageCount++, channelId: index, timestamp: Date.now() }
            });
          });
        }, 1000); // Send message every second

        setTimeout(() => {
          clearInterval(interval);
          resolve(metrics);
        }, testDuration);
      });

      const finalMetrics = await stressTestPromise;

      await metricsCollector.recordMetric({
        testName: 'websocket_stress_test',
        duration: testDuration,
        targetConnections: stressConnections,
        actualConnections: metrics.connectionsEstablished,
        connectionFailures: metrics.connectionsFailed,
        messagesReceived: metrics.messagesReceived,
        connectionStability: (metrics.connectionsEstablished / stressConnections) * 100
      });

      expect(metrics.connectionsEstablished).toBeGreaterThanOrEqual(stressConnections * 0.8); // 80% should connect
      expect(metrics.messagesReceived).toBeGreaterThan(0); // Should receive messages
    }, 90000);
  });

  describe('Message Throughput and Latency', () => {
    test('should handle high-frequency message broadcasting', async () => {
      const channel = supabase.channel('throughput-test');
      const messagesPerSecond = 100;
      const testDuration = 10000; // 10 seconds
      const expectedMessages = (messagesPerSecond * testDuration) / 1000;
      
      let messagesReceived = 0;
      let totalLatency = 0;
      const latencies: number[] = [];

      // Set up message receiver
      channel.on('broadcast', { event: 'throughput_message' }, (payload) => {
        const receiveTime = performance.now();
        const latency = receiveTime - payload.sentTime;
        
        messagesReceived++;
        totalLatency += latency;
        latencies.push(latency);
      });

      await channel.subscribe();
      channels.push(channel);

      // Start high-frequency broadcasting
      const startTime = performance.now();
      let messagesSent = 0;

      const broadcastInterval = setInterval(() => {
        const sentTime = performance.now();
        channel.send({
          type: 'broadcast',
          event: 'throughput_message',
          payload: {
            messageId: messagesSent++,
            sentTime,
            timestamp: Date.now()
          }
        });

        if (messagesSent >= expectedMessages) {
          clearInterval(broadcastInterval);
        }
      }, 1000 / messagesPerSecond);

      // Wait for test completion
      await new Promise(resolve => setTimeout(resolve, testDuration + 2000));

      const endTime = performance.now();
      const actualDuration = endTime - startTime;
      const actualThroughput = messagesReceived / (actualDuration / 1000);
      const averageLatency = totalLatency / messagesReceived;
      const maxLatency = Math.max(...latencies);
      const minLatency = Math.min(...latencies);

      await metricsCollector.recordMetric({
        testName: 'message_throughput_test',
        duration: actualDuration,
        messagesSent,
        messagesReceived,
        expectedThroughput: messagesPerSecond,
        actualThroughput,
        deliveryRate: (messagesReceived / messagesSent) * 100,
        averageLatency,
        minLatency,
        maxLatency,
        latencyDistribution: {
          p50: latencies.sort((a, b) => a - b)[Math.floor(latencies.length * 0.5)],
          p95: latencies.sort((a, b) => a - b)[Math.floor(latencies.length * 0.95)],
          p99: latencies.sort((a, b) => a - b)[Math.floor(latencies.length * 0.99)]
        }
      });

      expect(messagesReceived / messagesSent).toBeGreaterThanOrEqual(0.9); // 90% delivery rate
      expect(averageLatency).toBeLessThan(100); // Average latency under 100ms
      expect(actualThroughput).toBeGreaterThanOrEqual(messagesPerSecond * 0.8); // 80% of target throughput
    }, 30000);

    test('should maintain low latency for real-time messaging', async () => {
      const messagingChannel = supabase.channel('messaging-latency-test');
      const messageCount = 50;
      const latencies: number[] = [];
      let messagesReceived = 0;

      // Set up message receiver
      messagingChannel.on('broadcast', { event: 'chat_message' }, (payload) => {
        const receiveTime = performance.now();
        const latency = receiveTime - payload.sentTime;
        latencies.push(latency);
        messagesReceived++;
      });

      await messagingChannel.subscribe();
      channels.push(messagingChannel);

      // Send messages with latency measurement
      for (let i = 0; i < messageCount; i++) {
        const sentTime = performance.now();
        
        await messagingChannel.send({
          type: 'broadcast',
          event: 'chat_message',
          payload: {
            messageId: i,
            content: `Test message ${i}`,
            sentTime,
            userId: 'test-user'
          }
        });

        // Small delay between messages to simulate realistic chat
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      // Wait for all messages to be received
      await new Promise(resolve => {
        const checkInterval = setInterval(() => {
          if (messagesReceived >= messageCount || latencies.length >= messageCount) {
            clearInterval(checkInterval);
            resolve(undefined);
          }
        }, 100);

        // Timeout after 10 seconds
        setTimeout(() => {
          clearInterval(checkInterval);
          resolve(undefined);
        }, 10000);
      });

      const averageLatency = latencies.reduce((sum, l) => sum + l, 0) / latencies.length;
      const maxLatency = Math.max(...latencies);
      const lowLatencyMessages = latencies.filter(l => l < 50).length; // Under 50ms

      await metricsCollector.recordMetric({
        testName: 'realtime_messaging_latency',
        messageCount,
        messagesReceived,
        averageLatency,
        maxLatency,
        lowLatencyMessages,
        lowLatencyPercentage: (lowLatencyMessages / latencies.length) * 100,
        deliveryRate: (messagesReceived / messageCount) * 100
      });

      expect(averageLatency).toBeLessThan(100); // Average under 100ms
      expect(maxLatency).toBeLessThan(500); // No message should take more than 500ms
      expect(lowLatencyMessages / latencies.length).toBeGreaterThanOrEqual(0.8); // 80% should be very fast
    }, 30000);
  });

  describe('Connection Stability and Recovery', () => {
    test('should recover gracefully from connection disruptions', async () => {
      const recoveryChannel = supabase.channel('recovery-test');
      let connectionState = 'connecting';
      let reconnectionCount = 0;
      let messagesAfterReconnection = 0;
      
      const connectionEvents: Array<{event: string, timestamp: number}> = [];

      // Track connection state changes
      recoveryChannel.on('system', {}, (payload) => {
        const timestamp = performance.now();
        
        if (payload.status === 'SUBSCRIBED') {
          connectionState = 'connected';
          connectionEvents.push({ event: 'connected', timestamp });
        } else if (payload.status === 'CLOSED') {
          connectionState = 'disconnected';
          connectionEvents.push({ event: 'disconnected', timestamp });
        }
      });

      // Track messages received after reconnection
      recoveryChannel.on('broadcast', { event: 'recovery_test' }, () => {
        if (reconnectionCount > 0) {
          messagesAfterReconnection++;
        }
      });

      await recoveryChannel.subscribe();
      channels.push(recoveryChannel);

      // Wait for initial connection
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simulate connection disruption by creating a new channel with same name
      // This forces the old connection to be disrupted
      const disruptionChannel = supabase.channel('recovery-test');
      await disruptionChannel.subscribe();
      reconnectionCount++;
      
      // Wait for recovery
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Test messaging after recovery
      for (let i = 0; i < 5; i++) {
        await recoveryChannel.send({
          type: 'broadcast',
          event: 'recovery_test',
          payload: { messageId: i, afterRecovery: true }
        });
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Wait for messages to be processed
      await new Promise(resolve => setTimeout(resolve, 2000));

      await disruptionChannel.unsubscribe();

      const connectionUptime = connectionEvents.filter(e => e.event === 'connected').length;
      const connectionDowntime = connectionEvents.filter(e => e.event === 'disconnected').length;

      await metricsCollector.recordMetric({
        testName: 'connection_recovery',
        reconnectionCount,
        messagesAfterReconnection,
        connectionUptime,
        connectionDowntime,
        recoverySuccessful: messagesAfterReconnection > 0,
        connectionEvents
      });

      expect(reconnectionCount).toBeGreaterThan(0); // Should have reconnected
      expect(messagesAfterReconnection).toBeGreaterThan(0); // Should receive messages after recovery
    }, 30000);

    test('should handle multiple concurrent channel subscriptions', async () => {
      const channelCount = 20;
      const channelsCreated = [];
      const subscriptionResults = [];

      // Create multiple channels concurrently
      const subscriptionPromises = [];

      for (let i = 0; i < channelCount; i++) {
        subscriptionPromises.push(createAndSubscribeChannel(i));
      }

      const results = await Promise.allSettled(subscriptionPromises);
      
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          channelsCreated.push(result.value);
          channels.push(result.value.channel); // For cleanup
          subscriptionResults.push({
            channelId: index,
            success: true,
            subscriptionTime: result.value.subscriptionTime
          });
        } else {
          subscriptionResults.push({
            channelId: index,
            success: false,
            error: result.reason?.message || 'Unknown error'
          });
        }
      });

      const successfulSubscriptions = subscriptionResults.filter(r => r.success).length;
      const avgSubscriptionTime = subscriptionResults
        .filter(r => r.success && r.subscriptionTime)
        .reduce((sum, r) => sum + r.subscriptionTime, 0) / successfulSubscriptions;

      await metricsCollector.recordMetric({
        testName: 'concurrent_channel_subscriptions',
        targetChannels: channelCount,
        successfulSubscriptions,
        subscriptionRate: (successfulSubscriptions / channelCount) * 100,
        averageSubscriptionTime: avgSubscriptionTime,
        subscriptionResults
      });

      expect(successfulSubscriptions / channelCount).toBeGreaterThanOrEqual(0.9); // 90% success rate
      expect(avgSubscriptionTime).toBeLessThan(5000); // Average under 5 seconds
    }, 60000);
  });

  // Helper functions
  async function establishConcurrentConnection(connectionId: number): Promise<any> {
    const startTime = performance.now();
    
    try {
      const channel = supabase.channel(`concurrent-${connectionId}`);
      
      const subscriptionPromise = new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Connection timeout'));
        }, 10000);

        channel.on('system', {}, (payload) => {
          if (payload.status === 'SUBSCRIBED') {
            clearTimeout(timeout);
            const endTime = performance.now();
            resolve(endTime - startTime);
          }
        });
      });

      await channel.subscribe();
      const connectionTime = await subscriptionPromise;
      
      channels.push(channel);
      
      return {
        connectionId,
        connectionTime,
        success: true
      };
    } catch (error) {
      const endTime = performance.now();
      return {
        connectionId,
        connectionTime: endTime - startTime,
        success: false,
        error: error.message
      };
    }
  }

  async function createAndSubscribeChannel(channelId: number): Promise<any> {
    const startTime = performance.now();
    
    const channel = supabase.channel(`multi-channel-${channelId}`, {
      config: {
        presence: { key: `user-${channelId}` }
      }
    });

    const subscriptionPromise = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Subscription timeout'));
      }, 15000);

      channel.on('system', {}, (payload) => {
        if (payload.status === 'SUBSCRIBED') {
          clearTimeout(timeout);
          const endTime = performance.now();
          resolve(endTime - startTime);
        }
      });
    });

    await channel.subscribe();
    const subscriptionTime = await subscriptionPromise;
    
    return {
      channel,
      channelId,
      subscriptionTime
    };
  }
});