/**
 * @test Message Expiration Mechanism Tests
 * @description Tests for automatic message expiration, cleanup, and retention policies
 * @author Testing Agent - Expiration Specialist
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals';

// Mock message expiration service
class MessageExpirationService {
  private messages: Map<string, any> = new Map();
  private expirationRules: Map<string, any> = new Map();
  private cleanupSchedule: NodeJS.Timer | null = null;
  private expirationCallbacks: Map<string, Function[]> = new Map();

  constructor() {
    this.setupDefaultRules();
  }

  private setupDefaultRules() {
    // Default expiration rules
    this.expirationRules.set('anonymous_message', {
      defaultTTL: 24 * 60 * 60 * 1000, // 24 hours
      maxTTL: 7 * 24 * 60 * 60 * 1000, // 7 days
      autoCleanup: true
    });

    this.expirationRules.set('temporary_share', {
      defaultTTL: 60 * 60 * 1000, // 1 hour
      maxTTL: 48 * 60 * 60 * 1000, // 48 hours
      autoCleanup: true
    });

    this.expirationRules.set('compatibility_result', {
      defaultTTL: 90 * 24 * 60 * 60 * 1000, // 90 days
      maxTTL: 365 * 24 * 60 * 60 * 1000, // 1 year
      autoCleanup: true
    });

    this.expirationRules.set('pair_code', {
      defaultTTL: 30 * 24 * 60 * 60 * 1000, // 30 days
      maxTTL: 90 * 24 * 60 * 60 * 1000, // 90 days
      autoCleanup: true
    });
  }

  // Store message with expiration
  storeMessage(messageId: string, content: any, messageType: string, customTTL?: number): {
    success: boolean;
    messageId: string;
    expiresAt: Date;
    ttl: number;
  } {
    const rule = this.expirationRules.get(messageType);
    if (!rule) {
      throw new Error(`Unknown message type: ${messageType}`);
    }

    let ttl = customTTL || rule.defaultTTL;
    
    // Enforce maximum TTL
    if (ttl > rule.maxTTL) {
      ttl = rule.maxTTL;
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + ttl);

    const messageRecord = {
      id: messageId,
      content,
      messageType,
      createdAt: now,
      expiresAt,
      ttl,
      accessed: false,
      accessCount: 0,
      lastAccessedAt: null
    };

    this.messages.set(messageId, messageRecord);

    return {
      success: true,
      messageId,
      expiresAt,
      ttl
    };
  }

  // Retrieve message (if not expired)
  getMessage(messageId: string): any | null {
    const messageRecord = this.messages.get(messageId);
    if (!messageRecord) {
      return null;
    }

    // Check if expired
    if (this.isExpired(messageRecord)) {
      this.expireMessage(messageId);
      return null;
    }

    // Update access tracking
    messageRecord.accessed = true;
    messageRecord.accessCount++;
    messageRecord.lastAccessedAt = new Date();

    return {
      id: messageRecord.id,
      content: messageRecord.content,
      messageType: messageRecord.messageType,
      createdAt: messageRecord.createdAt,
      expiresAt: messageRecord.expiresAt,
      accessCount: messageRecord.accessCount
    };
  }

  // Check if message is expired
  isExpired(messageRecord: any): boolean {
    return new Date() > messageRecord.expiresAt;
  }

  // Get time remaining until expiration
  getTimeToExpiration(messageId: string): number | null {
    const messageRecord = this.messages.get(messageId);
    if (!messageRecord || this.isExpired(messageRecord)) {
      return null;
    }

    return messageRecord.expiresAt.getTime() - Date.now();
  }

  // Extend message expiration
  extendExpiration(messageId: string, additionalTime: number): {
    success: boolean;
    newExpiresAt: Date;
  } {
    const messageRecord = this.messages.get(messageId);
    if (!messageRecord) {
      throw new Error('Message not found');
    }

    if (this.isExpired(messageRecord)) {
      throw new Error('Cannot extend expired message');
    }

    const rule = this.expirationRules.get(messageRecord.messageType);
    const maxExpirationTime = messageRecord.createdAt.getTime() + rule.maxTTL;
    const requestedTime = messageRecord.expiresAt.getTime() + additionalTime;
    
    const newExpiresAt = new Date(Math.min(requestedTime, maxExpirationTime));
    messageRecord.expiresAt = newExpiresAt;

    return {
      success: true,
      newExpiresAt
    };
  }

  // Manually expire message
  expireMessage(messageId: string): boolean {
    const messageRecord = this.messages.get(messageId);
    if (!messageRecord) {
      return false;
    }

    // Trigger expiration callbacks
    const callbacks = this.expirationCallbacks.get(messageId) || [];
    callbacks.forEach(callback => {
      try {
        callback(messageRecord);
      } catch (error) {
        console.error('Expiration callback error:', error);
      }
    });

    this.messages.delete(messageId);
    this.expirationCallbacks.delete(messageId);
    
    return true;
  }

  // Add expiration callback
  onExpiration(messageId: string, callback: Function): void {
    if (!this.expirationCallbacks.has(messageId)) {
      this.expirationCallbacks.set(messageId, []);
    }
    this.expirationCallbacks.get(messageId)!.push(callback);
  }

  // Cleanup expired messages
  cleanupExpiredMessages(): {
    cleaned: number;
    remaining: number;
  } {
    let cleaned = 0;
    const expiredIds: string[] = [];

    for (const [messageId, messageRecord] of this.messages.entries()) {
      if (this.isExpired(messageRecord)) {
        expiredIds.push(messageId);
      }
    }

    expiredIds.forEach(messageId => {
      if (this.expireMessage(messageId)) {
        cleaned++;
      }
    });

    return {
      cleaned,
      remaining: this.messages.size
    };
  }

  // Get expiration statistics
  getExpirationStats(): {
    totalMessages: number;
    expiredMessages: number;
    messagesByType: Map<string, number>;
    averageTTL: number;
    upcomingExpirations: Array<{ messageId: string; expiresAt: Date; timeRemaining: number }>;
  } {
    const stats = {
      totalMessages: this.messages.size,
      expiredMessages: 0,
      messagesByType: new Map<string, number>(),
      averageTTL: 0,
      upcomingExpirations: [] as Array<{ messageId: string; expiresAt: Date; timeRemaining: number }>
    };

    let totalTTL = 0;
    const now = Date.now();

    for (const [messageId, messageRecord] of this.messages.entries()) {
      // Count by type
      const currentCount = stats.messagesByType.get(messageRecord.messageType) || 0;
      stats.messagesByType.set(messageRecord.messageType, currentCount + 1);

      // Check if expired
      if (this.isExpired(messageRecord)) {
        stats.expiredMessages++;
      } else {
        // Calculate time remaining for upcoming expirations
        const timeRemaining = messageRecord.expiresAt.getTime() - now;
        if (timeRemaining < 24 * 60 * 60 * 1000) { // Less than 24 hours
          stats.upcomingExpirations.push({
            messageId,
            expiresAt: messageRecord.expiresAt,
            timeRemaining
          });
        }
      }

      totalTTL += messageRecord.ttl;
    }

    stats.averageTTL = this.messages.size > 0 ? totalTTL / this.messages.size : 0;
    stats.upcomingExpirations.sort((a, b) => a.timeRemaining - b.timeRemaining);

    return stats;
  }

  // Start automatic cleanup
  startAutoCleanup(intervalMs: number = 60000): void { // Default: 1 minute
    if (this.cleanupSchedule) {
      clearInterval(this.cleanupSchedule);
    }

    this.cleanupSchedule = setInterval(() => {
      this.cleanupExpiredMessages();
    }, intervalMs);
  }

  // Stop automatic cleanup
  stopAutoCleanup(): void {
    if (this.cleanupSchedule) {
      clearInterval(this.cleanupSchedule);
      this.cleanupSchedule = null;
    }
  }

  // Update expiration rules
  updateExpirationRule(messageType: string, rule: any): void {
    this.expirationRules.set(messageType, rule);
  }

  // Get all message IDs by type
  getMessagesByType(messageType: string): string[] {
    const messageIds: string[] = [];
    
    for (const [messageId, messageRecord] of this.messages.entries()) {
      if (messageRecord.messageType === messageType && !this.isExpired(messageRecord)) {
        messageIds.push(messageId);
      }
    }

    return messageIds;
  }

  // Batch expire messages
  batchExpire(messageIds: string[]): number {
    let expired = 0;
    
    messageIds.forEach(messageId => {
      if (this.expireMessage(messageId)) {
        expired++;
      }
    });

    return expired;
  }
}

describe('Message Expiration Mechanism Tests', () => {
  let expirationService: MessageExpirationService;

  beforeEach(() => {
    expirationService = new MessageExpirationService();
  });

  describe('Message Storage with Expiration', () => {
    it('should store message with default TTL', () => {
      const result = expirationService.storeMessage(
        'msg_001',
        { content: 'Test message' },
        'anonymous_message'
      );

      expect(result.success).toBe(true);
      expect(result.messageId).toBe('msg_001');
      expect(result.ttl).toBe(24 * 60 * 60 * 1000); // 24 hours
      expect(result.expiresAt).toBeInstanceOf(Date);
    });

    it('should store message with custom TTL', () => {
      const customTTL = 2 * 60 * 60 * 1000; // 2 hours
      
      const result = expirationService.storeMessage(
        'msg_002',
        { content: 'Custom TTL message' },
        'anonymous_message',
        customTTL
      );

      expect(result.ttl).toBe(customTTL);
    });

    it('should enforce maximum TTL limits', () => {
      const excessiveTTL = 365 * 24 * 60 * 60 * 1000; // 1 year
      
      const result = expirationService.storeMessage(
        'msg_003',
        { content: 'Excessive TTL message' },
        'anonymous_message',
        excessiveTTL
      );

      expect(result.ttl).toBe(7 * 24 * 60 * 60 * 1000); // Capped at max 7 days
    });

    it('should reject unknown message types', () => {
      expect(() => {
        expirationService.storeMessage(
          'msg_004',
          { content: 'Unknown type' },
          'unknown_message_type'
        );
      }).toThrow('Unknown message type: unknown_message_type');
    });
  });

  describe('Message Retrieval and Access Tracking', () => {
    beforeEach(() => {
      expirationService.storeMessage(
        'msg_access_001',
        { content: 'Trackable message' },
        'anonymous_message'
      );
    });

    it('should retrieve valid message and track access', () => {
      const message = expirationService.getMessage('msg_access_001');

      expect(message).toBeDefined();
      expect(message.content.content).toBe('Trackable message');
      expect(message.accessCount).toBe(1);
    });

    it('should increment access count on multiple retrievals', () => {
      expirationService.getMessage('msg_access_001');
      expirationService.getMessage('msg_access_001');
      const message = expirationService.getMessage('msg_access_001');

      expect(message.accessCount).toBe(3);
    });

    it('should return null for non-existent message', () => {
      const message = expirationService.getMessage('non_existent');

      expect(message).toBeNull();
    });
  });

  describe('Expiration Logic', () => {
    it('should detect expired messages', () => {
      const shortTTL = 10; // 10ms
      
      expirationService.storeMessage(
        'msg_expire_001',
        { content: 'Soon to expire' },
        'anonymous_message',
        shortTTL
      );

      // Use Jest fake timers for reliable testing
      jest.useFakeTimers();
      jest.advanceTimersByTime(20);
      
      const message = expirationService.getMessage('msg_expire_001');
      expect(message).toBeNull();
      
      jest.useRealTimers();
    });

    it('should calculate time to expiration correctly', () => {
      const ttl = 60000; // 1 minute
      
      expirationService.storeMessage(
        'msg_time_001',
        { content: 'Time test' },
        'anonymous_message',
        ttl
      );

      const timeRemaining = expirationService.getTimeToExpiration('msg_time_001');
      
      expect(timeRemaining).toBeGreaterThan(59000); // Close to 1 minute
      expect(timeRemaining).toBeLessThanOrEqual(60000);
    });

    it('should return null time remaining for expired messages', () => {
      const shortTTL = 1; // 1ms
      
      expirationService.storeMessage(
        'msg_time_002',
        { content: 'Expired time test' },
        'anonymous_message',
        shortTTL
      );

      jest.useFakeTimers();
      jest.advanceTimersByTime(10);
      
      const timeRemaining = expirationService.getTimeToExpiration('msg_time_002');
      expect(timeRemaining).toBeNull();
      
      jest.useRealTimers();
    });
  });

  describe('Expiration Extension', () => {
    beforeEach(() => {
      expirationService.storeMessage(
        'msg_extend_001',
        { content: 'Extendable message' },
        'anonymous_message',
        60000 // 1 minute
      );
    });

    it('should extend message expiration successfully', () => {
      const additionalTime = 30000; // 30 seconds
      
      const result = expirationService.extendExpiration('msg_extend_001', additionalTime);

      expect(result.success).toBe(true);
      expect(result.newExpiresAt).toBeInstanceOf(Date);

      const timeRemaining = expirationService.getTimeToExpiration('msg_extend_001');
      expect(timeRemaining).toBeGreaterThan(80000); // ~90 seconds
    });

    it('should not extend beyond maximum TTL', () => {
      const excessiveExtension = 10 * 24 * 60 * 60 * 1000; // 10 days
      
      const result = expirationService.extendExpiration('msg_extend_001', excessiveExtension);

      expect(result.success).toBe(true);
      
      // Should be capped at maximum TTL for anonymous_message (7 days from creation)
      const now = Date.now();
      const maxAllowedTime = 7 * 24 * 60 * 60 * 1000;
      expect(result.newExpiresAt.getTime()).toBeLessThanOrEqual(now + maxAllowedTime);
    });

    it('should not allow extension of expired messages', () => {
      const shortTTL = 1; // 1ms
      
      expirationService.storeMessage(
        'msg_extend_expired',
        { content: 'Already expired' },
        'anonymous_message',
        shortTTL
      );

      // Use Jest fake timers for reliable testing
      jest.useFakeTimers();
      
      // Fast-forward time to make message expire
      jest.advanceTimersByTime(10);
      
      expect(() => {
        expirationService.extendExpiration('msg_extend_expired', 60000);
      }).toThrow('Cannot extend expired message');
      
      jest.useRealTimers();
    });
  });

  describe('Manual Message Expiration', () => {
    it('should manually expire active message', () => {
      expirationService.storeMessage(
        'msg_manual_001',
        { content: 'Manually expired' },
        'anonymous_message'
      );

      const success = expirationService.expireMessage('msg_manual_001');
      expect(success).toBe(true);

      const message = expirationService.getMessage('msg_manual_001');
      expect(message).toBeNull();
    });

    it('should return false for non-existent message expiration', () => {
      const success = expirationService.expireMessage('non_existent');
      expect(success).toBe(false);
    });

    it('should trigger expiration callbacks', () => {
      const mockCallback = jest.fn();
      
      expirationService.storeMessage(
        'msg_callback_001',
        { content: 'Callback test' },
        'anonymous_message'
      );

      expirationService.onExpiration('msg_callback_001', mockCallback);
      expirationService.expireMessage('msg_callback_001');

      expect(mockCallback).toHaveBeenCalledTimes(1);
      expect(mockCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'msg_callback_001',
          content: { content: 'Callback test' }
        })
      );
    });
  });

  describe('Bulk Cleanup Operations', () => {
    it('should cleanup multiple expired messages', () => {
      const shortTTL = 10; // 10ms
      
      // Create multiple messages that will expire soon
      for (let i = 0; i < 5; i++) {
        expirationService.storeMessage(
          `msg_cleanup_${i}`,
          { content: `Message ${i}` },
          'anonymous_message',
          shortTTL
        );
      }

      // Create one long-lasting message
      expirationService.storeMessage(
        'msg_permanent',
        { content: 'Long lasting' },
        'anonymous_message',
        60000 // 1 minute
      );

      // Wait for short TTL messages to expire
      return new Promise((resolve) => {
        setTimeout(() => {
          const result = expirationService.cleanupExpiredMessages();
          
          expect(result.cleaned).toBe(5);
          expect(result.remaining).toBe(1);
          resolve(undefined);
        }, 20);
      });
    });

    it('should batch expire specific messages', () => {
      // Create test messages
      const messageIds = ['batch_001', 'batch_002', 'batch_003'];
      
      messageIds.forEach(id => {
        expirationService.storeMessage(
          id,
          { content: `Batch message ${id}` },
          'anonymous_message'
        );
      });

      const expired = expirationService.batchExpire(['batch_001', 'batch_003']);

      expect(expired).toBe(2);
      expect(expirationService.getMessage('batch_001')).toBeNull();
      expect(expirationService.getMessage('batch_002')).toBeDefined();
      expect(expirationService.getMessage('batch_003')).toBeNull();
    });
  });

  describe('Expiration Statistics and Monitoring', () => {
    beforeEach(() => {
      // Create sample messages
      expirationService.storeMessage('stats_001', { content: 'Anonymous 1' }, 'anonymous_message');
      expirationService.storeMessage('stats_002', { content: 'Share 1' }, 'temporary_share');
      expirationService.storeMessage('stats_003', { content: 'Anonymous 2' }, 'anonymous_message');
      expirationService.storeMessage('stats_004', { content: 'Code 1' }, 'pair_code');
    });

    it('should provide comprehensive statistics', () => {
      const stats = expirationService.getExpirationStats();

      expect(stats.totalMessages).toBe(4);
      expect(stats.messagesByType.get('anonymous_message')).toBe(2);
      expect(stats.messagesByType.get('temporary_share')).toBe(1);
      expect(stats.messagesByType.get('pair_code')).toBe(1);
      expect(stats.averageTTL).toBeGreaterThan(0);
    });

    it('should identify upcoming expirations', () => {
      // Add a message that expires soon
      const shortTTL = 23 * 60 * 60 * 1000; // 23 hours (within 24 hour window)
      
      expirationService.storeMessage(
        'upcoming_001',
        { content: 'Expires soon' },
        'anonymous_message',
        shortTTL
      );

      const stats = expirationService.getExpirationStats();
      
      expect(stats.upcomingExpirations.length).toBeGreaterThan(0);
      const upcoming = stats.upcomingExpirations.find(exp => 
        exp.messageId === 'upcoming_001'
      );
      expect(upcoming).toBeDefined();
      expect(upcoming?.timeRemaining).toBeLessThan(24 * 60 * 60 * 1000);
    });
  });

  describe('Different Message Types', () => {
    it('should handle temporary_share expiration', () => {
      const result = expirationService.storeMessage(
        'share_001',
        { filePath: '/temp/file.pdf', downloads: 0 },
        'temporary_share'
      );

      expect(result.ttl).toBe(60 * 60 * 1000); // 1 hour default
    });

    it('should handle compatibility_result expiration', () => {
      const result = expirationService.storeMessage(
        'compat_001',
        { compatibility: 85, analysis: 'High match' },
        'compatibility_result'
      );

      expect(result.ttl).toBe(90 * 24 * 60 * 60 * 1000); // 90 days default
    });

    it('should handle pair_code expiration', () => {
      const result = expirationService.storeMessage(
        'pair_001',
        { code: 'MATCH123', usageCount: 0 },
        'pair_code'
      );

      expect(result.ttl).toBe(30 * 24 * 60 * 60 * 1000); // 30 days default
    });
  });

  describe('Automatic Cleanup Scheduling', () => {
    it('should start and stop automatic cleanup', () => {
      expirationService.startAutoCleanup(100); // 100ms interval for testing
      
      // Verify cleanup is running (would need more sophisticated testing in real scenario)
      expect(expirationService['cleanupSchedule']).toBeDefined();
      
      expirationService.stopAutoCleanup();
      expect(expirationService['cleanupSchedule']).toBeNull();
    });

    it('should perform automatic cleanup on schedule', (done) => {
      const shortTTL = 50; // 50ms
      
      // Create messages that will expire
      expirationService.storeMessage('auto_001', { content: 'Auto expire 1' }, 'anonymous_message', shortTTL);
      expirationService.storeMessage('auto_002', { content: 'Auto expire 2' }, 'anonymous_message', shortTTL);
      
      // Start auto cleanup with short interval
      expirationService.startAutoCleanup(75); // 75ms interval
      
      // Check after cleanup should have run
      setTimeout(() => {
        const stats = expirationService.getExpirationStats();
        expect(stats.totalMessages).toBeLessThan(2);
        
        expirationService.stopAutoCleanup();
        done();
      }, 150);
    });
  });

  describe('Performance Tests', () => {
    it('should handle large number of messages efficiently', () => {
      const messageCount = 10000;
      const startTime = performance.now();

      // Store many messages
      for (let i = 0; i < messageCount; i++) {
        expirationService.storeMessage(
          `perf_${i}`,
          { content: `Performance message ${i}` },
          'anonymous_message'
        );
      }

      const endTime = performance.now();
      const avgStoreTime = (endTime - startTime) / messageCount;

      expect(avgStoreTime).toBeLessThan(1); // Less than 1ms per message

      // Test retrieval performance
      const retrieveStartTime = performance.now();
      
      for (let i = 0; i < 1000; i++) {
        expirationService.getMessage(`perf_${i}`);
      }

      const retrieveEndTime = performance.now();
      const avgRetrieveTime = (retrieveEndTime - retrieveStartTime) / 1000;

      expect(avgRetrieveTime).toBeLessThan(0.1); // Less than 0.1ms per retrieval
    });

    it('should cleanup large number of expired messages efficiently', () => {
      const expiredCount = 5000;
      const shortTTL = 1; // 1ms - will expire immediately
      
      // Create many expired messages
      for (let i = 0; i < expiredCount; i++) {
        expirationService.storeMessage(
          `expired_${i}`,
          { content: `Expired ${i}` },
          'anonymous_message',
          shortTTL
        );
      }

      // Wait for expiration
      setTimeout(() => {
        const cleanupStartTime = performance.now();
        const result = expirationService.cleanupExpiredMessages();
        const cleanupEndTime = performance.now();

        const cleanupTime = cleanupEndTime - cleanupStartTime;

        expect(result.cleaned).toBe(expiredCount);
        expect(cleanupTime).toBeLessThan(100); // Cleanup should complete in under 100ms
      }, 10);
    });
  });
});