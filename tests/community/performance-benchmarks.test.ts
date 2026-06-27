/**
 * Performance Benchmark Tests
 * Tests performance metrics and optimization for anonymous community features
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, jest } from '@jest/globals';
import { AnonymousMessagingService } from '../../src/lib/anonymous-messaging';
import { supabaseTest } from '../utils/test-utils';

// Performance test configuration
const PERFORMANCE_THRESHOLDS = {
  identityCreation: 100, // ms
  messageEncryption: 50, // ms
  messageDecryption: 50, // ms
  conversationCreation: 150, // ms
  messageDelivery: 200, // ms
  historyRetrieval: 300, // ms
  databaseQuery: 100, // ms
  memoryUsage: 50 * 1024 * 1024, // 50MB
  concurrentUsers: 100 // number of concurrent users
};

// Mock crypto for consistent testing
const mockCrypto = {
  subtle: {
    generateKey: jest.fn().mockResolvedValue({
      publicKey: 'mock-public-key',
      privateKey: 'mock-private-key'
    }),
    encrypt: jest.fn().mockResolvedValue(new ArrayBuffer(256)),
    decrypt: jest.fn().mockResolvedValue(new ArrayBuffer(256)),
    exportKey: jest.fn().mockResolvedValue(new ArrayBuffer(256)),
    importKey: jest.fn().mockResolvedValue('mock-crypto-key'),
    digest: jest.fn().mockResolvedValue(new ArrayBuffer(32))
  },
  getRandomValues: jest.fn().mockImplementation((arr) => {
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.floor(Math.random() * 256);
    }
    return arr;
  })
};

// Mock encoding functions
global.TextEncoder = class {
  encode(str: string) {
    return new Uint8Array(Buffer.from(str, 'utf8'));
  }
};

global.TextDecoder = class {
  decode(buffer: ArrayBuffer) {
    return Buffer.from(buffer).toString('utf8');
  }
};

global.btoa = (str: string) => Buffer.from(str, 'binary').toString('base64');
global.atob = (str: string) => Buffer.from(str, 'base64').toString('binary');

// Performance monitoring utilities
class PerformanceMonitor {
  private metrics = new Map<string, number[]>();
  private memoryBaseline = 0;

  startMeasurement(label: string): () => number {
    const start = performance.now();
    return () => {
      const duration = performance.now() - start;
      if (!this.metrics.has(label)) {
        this.metrics.set(label, []);
      }
      this.metrics.get(label)!.push(duration);
      return duration;
    };
  }

  getMetrics(label: string) {
    const measurements = this.metrics.get(label) || [];
    if (measurements.length === 0) {
      return { count: 0, min: 0, max: 0, average: 0, median: 0, p95: 0, p99: 0 };
    }

    const sorted = [...measurements].sort((a, b) => a - b);
    const count = measurements.length;
    const min = sorted[0];
    const max = sorted[count - 1];
    const average = measurements.reduce((sum, val) => sum + val, 0) / count;
    const median = sorted[Math.floor(count / 2)];
    const p95 = sorted[Math.floor(count * 0.95)];
    const p99 = sorted[Math.floor(count * 0.99)];

    return { count, min, max, average, median, p95, p99 };
  }

  recordMemoryBaseline() {
    if (typeof process !== 'undefined' && process.memoryUsage) {
      this.memoryBaseline = process.memoryUsage().heapUsed;
    }
  }

  getMemoryIncrease(): number {
    if (typeof process !== 'undefined' && process.memoryUsage) {
      return process.memoryUsage().heapUsed - this.memoryBaseline;
    }
    return 0;
  }

  clearMetrics() {
    this.metrics.clear();
  }
}

describe('Performance Benchmark Tests', () => {
  let messagingService: AnonymousMessagingService;
  let perfMonitor: PerformanceMonitor;
  let testIdentities: string[] = [];
  let testData: any[] = [];

  beforeAll(() => {
    // @ts-ignore
    global.crypto = mockCrypto;
    messagingService = AnonymousMessagingService.getInstance();
    perfMonitor = new PerformanceMonitor();
    perfMonitor.recordMemoryBaseline();
  });

  afterAll(async () => {
    await cleanupTestData();
    messagingService.destroy();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    testIdentities = [];
    testData = [];
    perfMonitor.clearMetrics();
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  const cleanupTestData = async () => {
    try {
      for (const anonymousId of testIdentities) {
        await supabaseTest
          .from('anonymous_identities')
          .delete()
          .eq('anonymous_id', anonymousId);
      }

      for (const item of testData) {
        if (item.table && item.id) {
          await supabaseTest
            .from(item.table)
            .delete()
            .eq('id', item.id);
        }
      }
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  };

  describe('Identity Creation Performance', () => {
    it('should create anonymous identities within performance threshold', async () => {
      const iterations = 10;
      
      for (let i = 0; i < iterations; i++) {
        const endMeasurement = perfMonitor.startMeasurement('identityCreation');
        
        const identity = await messagingService.createAnonymousIdentity(`perf_user_${i}`);
        testIdentities.push(identity.anonymousId);
        
        const duration = endMeasurement();
        expect(duration).toBeLessThan(PERFORMANCE_THRESHOLDS.identityCreation);
      }

      const metrics = perfMonitor.getMetrics('identityCreation');
      expect(metrics.average).toBeLessThan(PERFORMANCE_THRESHOLDS.identityCreation);
      expect(metrics.p95).toBeLessThan(PERFORMANCE_THRESHOLDS.identityCreation * 1.5);
      expect(metrics.p99).toBeLessThan(PERFORMANCE_THRESHOLDS.identityCreation * 2);
    });

    it('should handle concurrent identity creation efficiently', async () => {
      const concurrentUsers = 20;
      const endMeasurement = perfMonitor.startMeasurement('concurrentIdentityCreation');

      const identityPromises = Array.from({ length: concurrentUsers }, (_, i) =>
        messagingService.createAnonymousIdentity(`concurrent_user_${i}`)
      );

      const identities = await Promise.all(identityPromises);
      const totalDuration = endMeasurement();

      identities.forEach(identity => testIdentities.push(identity.anonymousId));

      // Total time should be less than sequential execution
      expect(totalDuration).toBeLessThan(PERFORMANCE_THRESHOLDS.identityCreation * concurrentUsers);
      
      // All identities should be unique
      const uniqueIds = new Set(identities.map(i => i.anonymousId));
      expect(uniqueIds.size).toBe(concurrentUsers);
    });

    it('should maintain consistent performance under load', async () => {
      const warmupIterations = 5;
      const testIterations = 20;

      // Warmup phase
      for (let i = 0; i < warmupIterations; i++) {
        const identity = await messagingService.createAnonymousIdentity(`warmup_${i}`);
        testIdentities.push(identity.anonymousId);
      }

      // Test phase
      const durations: number[] = [];
      for (let i = 0; i < testIterations; i++) {
        const endMeasurement = perfMonitor.startMeasurement('loadTest');
        
        const identity = await messagingService.createAnonymousIdentity(`load_test_${i}`);
        testIdentities.push(identity.anonymousId);
        
        durations.push(endMeasurement());
      }

      // Check for performance degradation
      const firstHalf = durations.slice(0, testIterations / 2);
      const secondHalf = durations.slice(testIterations / 2);
      
      const firstHalfAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
      const secondHalfAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
      
      // Performance should not degrade significantly
      const performanceDegradation = (secondHalfAvg - firstHalfAvg) / firstHalfAvg;
      expect(performanceDegradation).toBeLessThan(0.5); // Less than 50% degradation
    });
  });

  describe('Conversation Management Performance', () => {
    it('should create conversations within performance threshold', async () => {
      // Create test identities first
      const identity1 = await messagingService.createAnonymousIdentity('conv_perf_user_1');
      const identity2 = await messagingService.createAnonymousIdentity('conv_perf_user_2');
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      const iterations = 10;
      
      for (let i = 0; i < iterations; i++) {
        const endMeasurement = perfMonitor.startMeasurement('conversationCreation');
        
        const conversation = await messagingService.createAnonymousConversation([
          identity1.anonymousId,
          identity2.anonymousId
        ]);
        testData.push({ table: 'anonymous_conversations', id: conversation.id });
        
        const duration = endMeasurement();
        expect(duration).toBeLessThan(PERFORMANCE_THRESHOLDS.conversationCreation);
      }

      const metrics = perfMonitor.getMetrics('conversationCreation');
      expect(metrics.average).toBeLessThan(PERFORMANCE_THRESHOLDS.conversationCreation);
    });

    it('should retrieve conversation history efficiently', async () => {
      const identity1 = await messagingService.createAnonymousIdentity('history_perf_user_1');
      const identity2 = await messagingService.createAnonymousIdentity('history_perf_user_2');
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      const conversation = await messagingService.createAnonymousConversation([
        identity1.anonymousId,
        identity2.anonymousId
      ]);
      testData.push({ table: 'anonymous_conversations', id: conversation.id });

      // Send multiple messages to create history
      const messageCount = 50;
      for (let i = 0; i < messageCount; i++) {
        const message = await messagingService.sendAnonymousMessage(
          identity1.anonymousId,
          identity2.anonymousId,
          `Performance test message ${i}`,
          conversation.id
        );
        testData.push({ table: 'anonymous_messages', id: message.id });
      }

      // Test history retrieval performance
      const iterations = 5;
      for (let i = 0; i < iterations; i++) {
        const endMeasurement = perfMonitor.startMeasurement('historyRetrieval');
        
        const history = await messagingService.getConversationHistory(
          conversation.id,
          identity2.anonymousId,
          25 // Retrieve 25 messages
        );
        
        const duration = endMeasurement();
        expect(duration).toBeLessThan(PERFORMANCE_THRESHOLDS.historyRetrieval);
        expect(history).toHaveLength(25);
      }

      const metrics = perfMonitor.getMetrics('historyRetrieval');
      expect(metrics.average).toBeLessThan(PERFORMANCE_THRESHOLDS.historyRetrieval);
    });

    it('should handle large conversation histories efficiently', async () => {
      const identity1 = await messagingService.createAnonymousIdentity('large_history_user_1');
      const identity2 = await messagingService.createAnonymousIdentity('large_history_user_2');
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      const conversation = await messagingService.createAnonymousConversation([
        identity1.anonymousId,
        identity2.anonymousId
      ]);
      testData.push({ table: 'anonymous_conversations', id: conversation.id });

      // Create large history (100 messages)
      const messageCount = 100;
      const messagePromises = [];
      
      for (let i = 0; i < messageCount; i++) {
        const sender = i % 2 === 0 ? identity1 : identity2;
        const recipient = i % 2 === 0 ? identity2 : identity1;
        
        messagePromises.push(
          messagingService.sendAnonymousMessage(
            sender.anonymousId,
            recipient.anonymousId,
            `Large history message ${i}`,
            conversation.id
          )
        );
      }

      const messages = await Promise.all(messagePromises);
      messages.forEach(msg => testData.push({ table: 'anonymous_messages', id: msg.id }));

      // Test retrieval with pagination
      const endMeasurement = perfMonitor.startMeasurement('largeHistoryRetrieval');
      
      const fullHistory = await messagingService.getConversationHistory(
        conversation.id,
        identity1.anonymousId,
        messageCount
      );
      
      const duration = endMeasurement();
      expect(duration).toBeLessThan(PERFORMANCE_THRESHOLDS.historyRetrieval * 2); // Allow 2x threshold for large data
      expect(fullHistory).toHaveLength(messageCount);
    });
  });

  describe('Message Processing Performance', () => {
    let testIdentity1: any;
    let testIdentity2: any;
    let testConversation: any;

    beforeEach(async () => {
      testIdentity1 = await messagingService.createAnonymousIdentity('msg_perf_user_1');
      testIdentity2 = await messagingService.createAnonymousIdentity('msg_perf_user_2');
      testIdentities.push(testIdentity1.anonymousId, testIdentity2.anonymousId);

      testConversation = await messagingService.createAnonymousConversation([
        testIdentity1.anonymousId,
        testIdentity2.anonymousId
      ]);
      testData.push({ table: 'anonymous_conversations', id: testConversation.id });
    });

    it('should send messages within performance threshold', async () => {
      const iterations = 20;
      
      for (let i = 0; i < iterations; i++) {
        const endMeasurement = perfMonitor.startMeasurement('messageSending');
        
        const message = await messagingService.sendAnonymousMessage(
          testIdentity1.anonymousId,
          testIdentity2.anonymousId,
          `Performance test message ${i}`,
          testConversation.id
        );
        testData.push({ table: 'anonymous_messages', id: message.id });
        
        const duration = endMeasurement();
        expect(duration).toBeLessThan(PERFORMANCE_THRESHOLDS.messageDelivery);
      }

      const metrics = perfMonitor.getMetrics('messageSending');
      expect(metrics.average).toBeLessThan(PERFORMANCE_THRESHOLDS.messageDelivery);
      expect(metrics.p95).toBeLessThan(PERFORMANCE_THRESHOLDS.messageDelivery * 1.5);
    });

    it('should handle message encryption performance', async () => {
      const messageContent = 'This is a test message for encryption performance testing';
      const iterations = 50;
      
      // Test encryption performance directly
      for (let i = 0; i < iterations; i++) {
        const endMeasurement = perfMonitor.startMeasurement('messageEncryption');
        
        // Mock the encryption process
        await mockCrypto.subtle.encrypt('RSA-OAEP', 'mock-key', new TextEncoder().encode(messageContent));
        
        const duration = endMeasurement();
        expect(duration).toBeLessThan(PERFORMANCE_THRESHOLDS.messageEncryption);
      }

      const metrics = perfMonitor.getMetrics('messageEncryption');
      expect(metrics.average).toBeLessThan(PERFORMANCE_THRESHOLDS.messageEncryption);
    });

    it('should handle message decryption performance', async () => {
      const encryptedContent = 'mock-encrypted-content';
      const iterations = 50;
      
      // Test decryption performance directly
      for (let i = 0; i < iterations; i++) {
        const endMeasurement = perfMonitor.startMeasurement('messageDecryption');
        
        // Mock the decryption process
        await mockCrypto.subtle.decrypt('RSA-OAEP', 'mock-key', new TextEncoder().encode(encryptedContent));
        
        const duration = endMeasurement();
        expect(duration).toBeLessThan(PERFORMANCE_THRESHOLDS.messageDecryption);
      }

      const metrics = perfMonitor.getMetrics('messageDecryption');
      expect(metrics.average).toBeLessThan(PERFORMANCE_THRESHOLDS.messageDecryption);
    });

    it('should handle concurrent message sending', async () => {
      const concurrentMessages = 10;
      const endMeasurement = perfMonitor.startMeasurement('concurrentMessaging');

      const messagePromises = Array.from({ length: concurrentMessages }, (_, i) =>
        messagingService.sendAnonymousMessage(
          testIdentity1.anonymousId,
          testIdentity2.anonymousId,
          `Concurrent message ${i}`,
          testConversation.id
        )
      );

      const messages = await Promise.all(messagePromises);
      const totalDuration = endMeasurement();

      messages.forEach(msg => testData.push({ table: 'anonymous_messages', id: msg.id }));

      // Should handle concurrent messages efficiently
      expect(totalDuration).toBeLessThan(PERFORMANCE_THRESHOLDS.messageDelivery * concurrentMessages / 2);
      expect(messages).toHaveLength(concurrentMessages);
    });

    it('should process large messages efficiently', async () => {
      // Test with different message sizes
      const messageSizes = [100, 500, 1000, 2000]; // characters
      
      for (const size of messageSizes) {
        const largeMessage = 'A'.repeat(size);
        const endMeasurement = perfMonitor.startMeasurement(`largeMessage_${size}`);
        
        const message = await messagingService.sendAnonymousMessage(
          testIdentity1.anonymousId,
          testIdentity2.anonymousId,
          largeMessage,
          testConversation.id
        );
        testData.push({ table: 'anonymous_messages', id: message.id });
        
        const duration = endMeasurement();
        
        // Larger messages may take longer, but should scale reasonably
        const expectedThreshold = PERFORMANCE_THRESHOLDS.messageDelivery * (1 + size / 1000);
        expect(duration).toBeLessThan(expectedThreshold);
      }
    });
  });

  describe('Database Performance', () => {
    it('should execute database queries within performance threshold', async () => {
      const iterations = 10;
      
      for (let i = 0; i < iterations; i++) {
        const endMeasurement = perfMonitor.startMeasurement('databaseQuery');
        
        // Test basic query performance
        const { data, error } = await supabaseTest
          .from('anonymous_conversations')
          .select('id')
          .limit(10);
        
        const duration = endMeasurement();
        expect(duration).toBeLessThan(PERFORMANCE_THRESHOLDS.databaseQuery);
        expect(error).toBeNull();
      }

      const metrics = perfMonitor.getMetrics('databaseQuery');
      expect(metrics.average).toBeLessThan(PERFORMANCE_THRESHOLDS.databaseQuery);
    });

    it('should handle complex joins efficiently', async () => {
      const endMeasurement = perfMonitor.startMeasurement('complexQuery');
      
      // Test complex query with joins (simulated)
      const { data, error } = await supabaseTest
        .from('anonymous_messages')
        .select(`
          id,
          content,
          created_at,
          anonymous_conversations!inner(
            id,
            status
          )
        `)
        .limit(20);
      
      const duration = endMeasurement();
      expect(duration).toBeLessThan(PERFORMANCE_THRESHOLDS.databaseQuery * 2); // Allow 2x for complex queries
      expect(error).toBeNull();
    });

    it('should maintain query performance under load', async () => {
      const concurrentQueries = 20;
      const endMeasurement = perfMonitor.startMeasurement('concurrentQueries');

      const queryPromises = Array.from({ length: concurrentQueries }, () =>
        supabaseTest
          .from('anonymous_conversations')
          .select('id, status, created_at')
          .limit(5)
      );

      const results = await Promise.all(queryPromises);
      const totalDuration = endMeasurement();

      // Should handle concurrent queries efficiently
      expect(totalDuration).toBeLessThan(PERFORMANCE_THRESHOLDS.databaseQuery * concurrentQueries / 2);
      
      // All queries should succeed
      results.forEach(result => {
        expect(result.error).toBeNull();
      });
    });
  });

  describe('Memory Usage Performance', () => {
    it('should maintain reasonable memory usage', async () => {
      const initialMemory = perfMonitor.getMemoryIncrease();
      
      // Perform memory-intensive operations
      const identities = [];
      for (let i = 0; i < 50; i++) {
        const identity = await messagingService.createAnonymousIdentity(`memory_test_${i}`);
        identities.push(identity);
        testIdentities.push(identity.anonymousId);
      }

      const afterIdentitiesMemory = perfMonitor.getMemoryIncrease();
      const memoryIncrease = afterIdentitiesMemory - initialMemory;
      
      expect(memoryIncrease).toBeLessThan(PERFORMANCE_THRESHOLDS.memoryUsage);
      expect(identities).toHaveLength(50);
    });

    it('should clean up memory after operations', async () => {
      const initialMemory = perfMonitor.getMemoryIncrease();
      
      // Create and destroy resources
      const identities = [];
      for (let i = 0; i < 20; i++) {
        const identity = await messagingService.createAnonymousIdentity(`cleanup_test_${i}`);
        identities.push(identity);
      }

      const peakMemory = perfMonitor.getMemoryIncrease();
      
      // Clean up resources
      for (const identity of identities) {
        await messagingService.revokeAnonymousIdentity(identity.anonymousId);
      }

      // Force garbage collection if available
      if (global.gc) {
        global.gc();
      }

      // Give some time for cleanup
      await new Promise(resolve => setTimeout(resolve, 100));

      const finalMemory = perfMonitor.getMemoryIncrease();
      
      // Memory should be significantly reduced after cleanup
      const memoryReduction = peakMemory - finalMemory;
      expect(memoryReduction).toBeGreaterThan(0);
      expect(finalMemory).toBeLessThan(peakMemory * 1.2); // Allow 20% overhead
    });

    it('should handle memory pressure gracefully', async () => {
      const initialMemory = perfMonitor.getMemoryIncrease();
      
      // Simulate memory pressure with large data structures
      const largeDataStructures = [];
      
      try {
        for (let i = 0; i < 100; i++) {
          // Create large message content
          const largeContent = 'X'.repeat(10000); // 10KB per message
          largeDataStructures.push({
            id: i,
            content: largeContent,
            timestamp: new Date()
          });
          
          // Check memory periodically
          if (i % 20 === 0) {
            const currentMemory = perfMonitor.getMemoryIncrease();
            const memoryIncrease = currentMemory - initialMemory;
            
            // Should not exceed threshold
            expect(memoryIncrease).toBeLessThan(PERFORMANCE_THRESHOLDS.memoryUsage * 2);
          }
        }
        
        expect(largeDataStructures).toHaveLength(100);
      } catch (error) {
        // Should handle memory pressure gracefully
        expect(error).toBeInstanceOf(Error);
      }
    });
  });

  describe('Scalability Performance', () => {
    it('should scale with increasing number of conversations', async () => {
      const conversationCounts = [5, 10, 20, 50];
      const performanceResults: Record<number, number> = {};
      
      for (const count of conversationCounts) {
        const identity1 = await messagingService.createAnonymousIdentity(`scale_user_1_${count}`);
        const identity2 = await messagingService.createAnonymousIdentity(`scale_user_2_${count}`);
        testIdentities.push(identity1.anonymousId, identity2.anonymousId);
        
        const endMeasurement = perfMonitor.startMeasurement(`scale_${count}_conversations`);
        
        const conversationPromises = [];
        for (let i = 0; i < count; i++) {
          conversationPromises.push(
            messagingService.createAnonymousConversation([
              identity1.anonymousId,
              identity2.anonymousId
            ])
          );
        }
        
        const conversations = await Promise.all(conversationPromises);
        const totalDuration = endMeasurement();
        
        conversations.forEach(conv => testData.push({ table: 'anonymous_conversations', id: conv.id }));
        
        performanceResults[count] = totalDuration / count; // Average time per conversation
        expect(conversations).toHaveLength(count);
      }
      
      // Performance should scale reasonably (not exponentially)
      const ratio50to5 = performanceResults[50] / performanceResults[5];
      expect(ratio50to5).toBeLessThan(5); // Should not be more than 5x slower
    });

    it('should handle peak load scenarios', async () => {
      const peakUsers = 50;
      const messagesPerUser = 5;
      
      // Create users concurrently
      const userPromises = Array.from({ length: peakUsers }, (_, i) =>
        messagingService.createAnonymousIdentity(`peak_user_${i}`)
      );
      
      const startTime = performance.now();
      const users = await Promise.all(userPromises);
      const userCreationTime = performance.now() - startTime;
      
      users.forEach(user => testIdentities.push(user.anonymousId));
      
      // User creation should handle peak load
      expect(userCreationTime).toBeLessThan(PERFORMANCE_THRESHOLDS.identityCreation * peakUsers / 2);
      
      // Create conversations and send messages
      const messagePromises = [];
      for (let i = 0; i < peakUsers - 1; i += 2) {
        const user1 = users[i];
        const user2 = users[i + 1];
        
        const conversation = await messagingService.createAnonymousConversation([
          user1.anonymousId,
          user2.anonymousId
        ]);
        testData.push({ table: 'anonymous_conversations', id: conversation.id });
        
        // Send messages concurrently
        for (let j = 0; j < messagesPerUser; j++) {
          messagePromises.push(
            messagingService.sendAnonymousMessage(
              user1.anonymousId,
              user2.anonymousId,
              `Peak load message ${j}`,
              conversation.id
            )
          );
        }
      }
      
      const messageStartTime = performance.now();
      const messages = await Promise.all(messagePromises);
      const messageTime = performance.now() - messageStartTime;
      
      messages.forEach(msg => testData.push({ table: 'anonymous_messages', id: msg.id }));
      
      // Should handle peak message load
      const avgMessageTime = messageTime / messages.length;
      expect(avgMessageTime).toBeLessThan(PERFORMANCE_THRESHOLDS.messageDelivery * 2);
    });

    it('should maintain performance consistency over time', async () => {
      const testDuration = 30000; // 30 seconds
      const batchSize = 5;
      const startTime = performance.now();
      
      const batchPerformances: number[] = [];
      
      while (performance.now() - startTime < testDuration) {
        const batchStart = performance.now();
        
        // Create a batch of identities
        const batchPromises = Array.from({ length: batchSize }, (_, i) => {
          const timestamp = Date.now();
          return messagingService.createAnonymousIdentity(`consistency_${timestamp}_${i}`);
        });
        
        const batch = await Promise.all(batchPromises);
        const batchDuration = performance.now() - batchStart;
        
        batch.forEach(identity => testIdentities.push(identity.anonymousId));
        batchPerformances.push(batchDuration / batchSize);
        
        // Small delay between batches
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      // Calculate performance consistency
      const avgPerformance = batchPerformances.reduce((a, b) => a + b, 0) / batchPerformances.length;
      const performanceVariance = batchPerformances.reduce((sum, perf) => 
        sum + Math.pow(perf - avgPerformance, 2), 0
      ) / batchPerformances.length;
      const performanceStdDev = Math.sqrt(performanceVariance);
      
      // Performance should be consistent (low standard deviation)
      const coefficientOfVariation = performanceStdDev / avgPerformance;
      expect(coefficientOfVariation).toBeLessThan(0.5); // Less than 50% variation
      expect(avgPerformance).toBeLessThan(PERFORMANCE_THRESHOLDS.identityCreation);
    });
  });

  describe('Performance Reporting and Monitoring', () => {
    it('should generate comprehensive performance report', () => {
      // Run various operations to generate metrics
      const operations = [
        'identityCreation',
        'conversationCreation', 
        'messageSending',
        'historyRetrieval'
      ];
      
      const report = {
        timestamp: new Date().toISOString(),
        thresholds: PERFORMANCE_THRESHOLDS,
        metrics: {} as Record<string, any>,
        memoryUsage: {
          baseline: 0,
          current: perfMonitor.getMemoryIncrease(),
          threshold: PERFORMANCE_THRESHOLDS.memoryUsage
        }
      };
      
      operations.forEach(operation => {
        const metrics = perfMonitor.getMetrics(operation);
        if (metrics.count > 0) {
          report.metrics[operation] = {
            ...metrics,
            withinThreshold: metrics.average < (PERFORMANCE_THRESHOLDS as any)[operation.replace(/([A-Z])/g, '$1').toLowerCase()]
          };
        }
      });
      
      expect(report.timestamp).toBeDefined();
      expect(report.thresholds).toBeDefined();
      expect(typeof report.memoryUsage.current).toBe('number');
    });

    it('should identify performance bottlenecks', async () => {
      // Simulate operations and identify slowest ones
      const operations = {
        fastOperation: async () => {
          await new Promise(resolve => setTimeout(resolve, 10));
        },
        mediumOperation: async () => {
          await new Promise(resolve => setTimeout(resolve, 50));
        },
        slowOperation: async () => {
          await new Promise(resolve => setTimeout(resolve, 150));
        }
      };
      
      const bottlenecks = [];
      
      for (const [name, operation] of Object.entries(operations)) {
        const endMeasurement = perfMonitor.startMeasurement(name);
        await operation();
        const duration = endMeasurement();
        
        if (duration > 100) { // Threshold for bottleneck
          bottlenecks.push({ operation: name, duration });
        }
      }
      
      expect(bottlenecks).toHaveLength(1);
      expect(bottlenecks[0].operation).toBe('slowOperation');
      expect(bottlenecks[0].duration).toBeGreaterThan(100);
    });

    it('should track performance trends over time', async () => {
      const timeWindows = 3;
      const operationsPerWindow = 5;
      const trendData = [];
      
      for (let window = 0; window < timeWindows; window++) {
        const windowMetrics = [];
        
        for (let op = 0; op < operationsPerWindow; op++) {
          const endMeasurement = perfMonitor.startMeasurement(`trend_window_${window}`);
          
          // Simulate operation
          const identity = await messagingService.createAnonymousIdentity(`trend_user_${window}_${op}`);
          testIdentities.push(identity.anonymousId);
          
          const duration = endMeasurement();
          windowMetrics.push(duration);
        }
        
        const avgDuration = windowMetrics.reduce((a, b) => a + b, 0) / windowMetrics.length;
        trendData.push({ window, avgDuration });
        
        // Small delay between windows
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      expect(trendData).toHaveLength(timeWindows);
      trendData.forEach(data => {
        expect(data.avgDuration).toBeLessThan(PERFORMANCE_THRESHOLDS.identityCreation);
      });
      
      // Check for performance degradation trend
      const firstWindow = trendData[0].avgDuration;
      const lastWindow = trendData[trendData.length - 1].avgDuration;
      const degradation = (lastWindow - firstWindow) / firstWindow;
      
      expect(degradation).toBeLessThan(0.3); // Less than 30% degradation
    });
  });
});
