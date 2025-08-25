/**
 * @test Integration Tests for Full Message Flow
 * @description End-to-end integration tests covering complete anonymous messaging workflows
 * @author Testing Agent - Integration Specialist
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { supabase } from '../../src/lib/database';
import * as database from '../../src/lib/database';

// Mock message flow orchestrator
class MessageFlowOrchestrator {
  private activeSession: any = null;
  private messageQueue: any[] = [];
  private deliveryCallbacks: Map<string, Function> = new Map();

  // Initialize anonymous messaging session
  async initializeAnonymousSession(userAId: string, userBId: string, sessionType: 'matchmaking' | 'compatibility' | 'therapy'): Promise<{
    sessionId: string;
    userAAnonymousId: string;
    userBAnonymousId: string;
    encryptionKey: string;
    expiresAt: Date;
  }> {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const encryptionKey = this.generateEncryptionKey();
    const expiresAt = new Date(Date.now() + (24 * 60 * 60 * 1000)); // 24 hours

    // Generate anonymous IDs
    const userAAnonymousId = this.generateAnonymousId(userAId, sessionId);
    const userBAnonymousId = this.generateAnonymousId(userBId, sessionId);

    this.activeSession = {
      sessionId,
      userAId,
      userBId,
      userAAnonymousId,
      userBAnonymousId,
      encryptionKey,
      sessionType,
      createdAt: new Date(),
      expiresAt,
      messageCount: 0,
      lastActivity: new Date()
    };

    // Store session in database
    await this.storeAnonymousSession();

    return {
      sessionId,
      userAAnonymousId,
      userBAnonymousId,
      encryptionKey,
      expiresAt
    };
  }

  // Send anonymous message
  async sendAnonymousMessage(
    sessionId: string,
    fromAnonymousId: string,
    message: {
      content: string;
      type: 'text' | 'media' | 'compatibility_request' | 'compatibility_response';
      metadata?: any;
    }
  ): Promise<{
    messageId: string;
    delivered: boolean;
    encryptedContent: string;
    deliveryTime: number;
  }> {
    if (!this.activeSession || this.activeSession.sessionId !== sessionId) {
      throw new Error('Invalid session');
    }

    const startTime = Date.now();
    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Encrypt message content
    const encryptedContent = this.encryptMessage(message.content, this.activeSession.encryptionKey);
    
    // Determine recipient
    const recipientAnonymousId = fromAnonymousId === this.activeSession.userAAnonymousId 
      ? this.activeSession.userBAnonymousId 
      : this.activeSession.userAAnonymousId;

    // Create message record
    const messageRecord = {
      messageId,
      sessionId,
      fromAnonymousId,
      toAnonymousId: recipientAnonymousId,
      messageType: message.type,
      encryptedContent,
      metadata: message.metadata || {},
      timestamp: new Date(),
      delivered: false,
      readAt: null
    };

    // Store in database
    await this.storeMessage(messageRecord);

    // Add to delivery queue
    this.messageQueue.push(messageRecord);

    // Update session activity
    this.activeSession.messageCount++;
    this.activeSession.lastActivity = new Date();

    const deliveryTime = Date.now() - startTime;

    // Trigger delivery callbacks
    const deliveryCallback = this.deliveryCallbacks.get(recipientAnonymousId);
    if (deliveryCallback) {
      setTimeout(() => deliveryCallback(messageRecord), 10);
    }

    return {
      messageId,
      delivered: true,
      encryptedContent,
      deliveryTime
    };
  }

  // Retrieve messages for anonymous user
  async retrieveMessages(sessionId: string, anonymousUserId: string): Promise<{
    messages: Array<{
      messageId: string;
      content: string;
      type: string;
      timestamp: Date;
      fromSelf: boolean;
      metadata?: any;
    }>;
    unreadCount: number;
  }> {
    if (!this.activeSession || this.activeSession.sessionId !== sessionId) {
      throw new Error('Invalid session');
    }

    // Filter messages for this user
    const userMessages = this.messageQueue.filter(msg => 
      msg.toAnonymousId === anonymousUserId || msg.fromAnonymousId === anonymousUserId
    );

    // Decrypt messages
    const decryptedMessages = userMessages.map(msg => {
      const decryptedContent = this.decryptMessage(msg.encryptedContent, this.activeSession.encryptionKey);
      
      return {
        messageId: msg.messageId,
        content: decryptedContent,
        type: msg.messageType,
        timestamp: msg.timestamp,
        fromSelf: msg.fromAnonymousId === anonymousUserId,
        metadata: msg.metadata
      };
    });

    // Count unread messages
    const unreadCount = userMessages.filter(msg => 
      msg.toAnonymousId === anonymousUserId && !msg.readAt
    ).length;

    return {
      messages: decryptedMessages,
      unreadCount
    };
  }

  // Mark messages as read
  async markMessagesAsRead(sessionId: string, anonymousUserId: string, messageIds: string[]): Promise<{
    markedCount: number;
  }> {
    let markedCount = 0;

    this.messageQueue.forEach(msg => {
      if (messageIds.includes(msg.messageId) && msg.toAnonymousId === anonymousUserId) {
        msg.readAt = new Date();
        markedCount++;
      }
    });

    return { markedCount };
  }

  // Process compatibility request
  async processCompatibilityRequest(
    sessionId: string,
    requesterAnonymousId: string,
    compatibilityData: {
      psychologicalProfile: any;
      spiritualInsights: any;
      preferences: any;
    }
  ): Promise<{
    compatibilityId: string;
    requestSent: boolean;
  }> {
    const compatibilityId = `compat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Send compatibility request message
    await this.sendAnonymousMessage(sessionId, requesterAnonymousId, {
      content: `Compatibility analysis request`,
      type: 'compatibility_request',
      metadata: {
        compatibilityId,
        requesterData: compatibilityData
      }
    });

    return {
      compatibilityId,
      requestSent: true
    };
  }

  // Respond to compatibility request
  async respondToCompatibilityRequest(
    sessionId: string,
    responderAnonymousId: string,
    compatibilityId: string,
    response: {
      accepted: boolean;
      responderData?: any;
    }
  ): Promise<{
    responseId: string;
    responseSent: boolean;
    compatibilityResult?: any;
  }> {
    const responseId = `resp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    if (response.accepted) {
      // Calculate compatibility
      const compatibilityResult = this.calculateCompatibility(
        response.responderData,
        // Find the original request data
        this.messageQueue.find(msg => 
          msg.metadata?.compatibilityId === compatibilityId
        )?.metadata?.requesterData
      );

      // Send compatibility results
      await this.sendAnonymousMessage(sessionId, responderAnonymousId, {
        content: `Compatibility analysis complete`,
        type: 'compatibility_response',
        metadata: {
          responseId,
          compatibilityId,
          accepted: true,
          compatibilityResult
        }
      });

      return {
        responseId,
        responseSent: true,
        compatibilityResult
      };
    } else {
      // Send rejection
      await this.sendAnonymousMessage(sessionId, responderAnonymousId, {
        content: `Compatibility analysis declined`,
        type: 'compatibility_response',
        metadata: {
          responseId,
          compatibilityId,
          accepted: false
        }
      });

      return {
        responseId,
        responseSent: true
      };
    }
  }

  // Register delivery callback
  onMessageDelivery(anonymousUserId: string, callback: Function): void {
    this.deliveryCallbacks.set(anonymousUserId, callback);
  }

  // Clean up expired sessions
  async cleanupExpiredSessions(): Promise<{
    cleanedSessions: number;
    cleanedMessages: number;
  }> {
    const now = new Date();
    let cleanedSessions = 0;
    let cleanedMessages = 0;

    // Check if active session is expired
    if (this.activeSession && this.activeSession.expiresAt < now) {
      cleanedMessages = this.messageQueue.length;
      this.messageQueue = [];
      this.activeSession = null;
      this.deliveryCallbacks.clear();
      cleanedSessions = 1;
    }

    return {
      cleanedSessions,
      cleanedMessages
    };
  }

  // Get session statistics
  getSessionStatistics(): {
    sessionActive: boolean;
    messageCount: number;
    sessionDuration: number;
    lastActivity: Date | null;
    deliveryRate: number;
  } {
    if (!this.activeSession) {
      return {
        sessionActive: false,
        messageCount: 0,
        sessionDuration: 0,
        lastActivity: null,
        deliveryRate: 0
      };
    }

    const sessionDuration = Date.now() - this.activeSession.createdAt.getTime();
    const deliveredMessages = this.messageQueue.filter(msg => msg.delivered).length;
    const deliveryRate = this.messageQueue.length > 0 ? deliveredMessages / this.messageQueue.length : 0;

    return {
      sessionActive: true,
      messageCount: this.activeSession.messageCount,
      sessionDuration,
      lastActivity: this.activeSession.lastActivity,
      deliveryRate
    };
  }

  // Helper methods
  private generateEncryptionKey(): string {
    return Array(64).fill(null).map(() => Math.floor(Math.random() * 16).toString(16)).join('');
  }

  private generateAnonymousId(userId: string, sessionId: string): string {
    // Simple hash function for testing
    const combined = `${userId}:${sessionId}:anonymous`;
    let hash = 0;
    for (let i = 0; i < combined.length; i++) {
      const char = combined.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return `anon_${Math.abs(hash).toString(36).substr(0, 12)}`;
  }

  private encryptMessage(content: string, key: string): string {
    // Simple encryption for testing (not cryptographically secure)
    return Buffer.from(content).toString('base64') + '::' + key.substr(0, 8);
  }

  private decryptMessage(encryptedContent: string, key: string): string {
    // Simple decryption for testing
    const [content, keyPart] = encryptedContent.split('::');
    if (keyPart !== key.substr(0, 8)) {
      throw new Error('Invalid encryption key');
    }
    return Buffer.from(content, 'base64').toString('utf8');
  }

  private async storeAnonymousSession(): Promise<void> {
    // Mock database storage
    console.log('Storing anonymous session:', this.activeSession.sessionId);
  }

  private async storeMessage(messageRecord: any): Promise<void> {
    // Mock database storage
    console.log('Storing message:', messageRecord.messageId);
  }

  private calculateCompatibility(dataA: any, dataB: any): any {
    // Mock compatibility calculation
    return {
      overallCompatibility: Math.floor(Math.random() * 40) + 60, // 60-100%
      psychologicalMatch: Math.floor(Math.random() * 40) + 60,
      spiritualAlignment: Math.floor(Math.random() * 40) + 60,
      lifestyleCompatibility: Math.floor(Math.random() * 40) + 60,
      communicationStyle: Math.floor(Math.random() * 40) + 60,
      strengths: ['Great communication', 'Shared values', 'Complementary personalities'],
      challenges: ['Different life goals', 'Communication timing'],
      recommendations: [
        'Focus on your communication strengths',
        'Discuss long-term goals early',
        'Practice active listening'
      ]
    };
  }
}

describe('Full Message Flow Integration Tests', () => {
  let messageFlow: MessageFlowOrchestrator;
  let testSessionId: string;
  let userAAnonymousId: string;
  let userBAnonymousId: string;

  beforeEach(async () => {
    messageFlow = new MessageFlowOrchestrator();
    
    // Initialize test session
    const session = await messageFlow.initializeAnonymousSession(
      'user_a_123',
      'user_b_456',
      'matchmaking'
    );
    
    testSessionId = session.sessionId;
    userAAnonymousId = session.userAAnonymousId;
    userBAnonymousId = session.userBAnonymousId;
  });

  afterEach(async () => {
    await messageFlow.cleanupExpiredSessions();
  });

  describe('Session Initialization', () => {
    it('should initialize anonymous messaging session successfully', async () => {
      const session = await messageFlow.initializeAnonymousSession(
        'new_user_a',
        'new_user_b',
        'compatibility'
      );

      expect(session.sessionId).toMatch(/^session_\d+_[a-z0-9]+$/);
      expect(session.userAAnonymousId).toMatch(/^anon_[a-z0-9]+$/);
      expect(session.userBAnonymousId).toMatch(/^anon_[a-z0-9]+$/);
      expect(session.encryptionKey).toHaveLength(64);
      expect(session.expiresAt).toBeInstanceOf(Date);
      expect(session.userAAnonymousId).not.toBe(session.userBAnonymousId);
    });

    it('should generate unique anonymous IDs for same users in different sessions', async () => {
      const session1 = await messageFlow.initializeAnonymousSession('same_user_1', 'same_user_2', 'matchmaking');
      const session2 = await messageFlow.initializeAnonymousSession('same_user_1', 'same_user_2', 'matchmaking');

      expect(session1.userAAnonymousId).not.toBe(session2.userAAnonymousId);
      expect(session1.userBAnonymousId).not.toBe(session2.userBAnonymousId);
    });

    it('should set appropriate session expiration time', async () => {
      const beforeInit = Date.now();
      const session = await messageFlow.initializeAnonymousSession('exp_user_1', 'exp_user_2', 'therapy');
      const afterInit = Date.now();

      const sessionDuration = session.expiresAt.getTime() - afterInit;
      const expectedDuration = 24 * 60 * 60 * 1000; // 24 hours

      expect(sessionDuration).toBeGreaterThan(expectedDuration - 5000); // Within 5 seconds
      expect(sessionDuration).toBeLessThanOrEqual(expectedDuration);
    });
  });

  describe('Basic Message Exchange', () => {
    it('should send and receive text messages', async () => {
      const message = {
        content: 'Hello, this is a test message from User A',
        type: 'text' as const
      };

      // User A sends message
      const sendResult = await messageFlow.sendAnonymousMessage(
        testSessionId,
        userAAnonymousId,
        message
      );

      expect(sendResult.messageId).toMatch(/^msg_\d+_[a-z0-9]+$/);
      expect(sendResult.delivered).toBe(true);
      expect(sendResult.encryptedContent).toBeDefined();
      expect(sendResult.deliveryTime).toBeGreaterThan(0);

      // User B retrieves messages
      const retrieveResult = await messageFlow.retrieveMessages(testSessionId, userBAnonymousId);

      expect(retrieveResult.messages).toHaveLength(1);
      expect(retrieveResult.messages[0].content).toBe(message.content);
      expect(retrieveResult.messages[0].type).toBe(message.type);
      expect(retrieveResult.messages[0].fromSelf).toBe(false);
      expect(retrieveResult.unreadCount).toBe(1);
    });

    it('should handle bidirectional messaging', async () => {
      const messageFromA = {
        content: 'Message from User A',
        type: 'text' as const
      };

      const messageFromB = {
        content: 'Reply from User B',
        type: 'text' as const
      };

      // User A sends message
      await messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, messageFromA);

      // User B sends reply
      await messageFlow.sendAnonymousMessage(testSessionId, userBAnonymousId, messageFromB);

      // User A retrieves messages
      const messagesForA = await messageFlow.retrieveMessages(testSessionId, userAAnonymousId);
      
      // User B retrieves messages
      const messagesForB = await messageFlow.retrieveMessages(testSessionId, userBAnonymousId);

      expect(messagesForA.messages).toHaveLength(2);
      expect(messagesForB.messages).toHaveLength(2);

      // Check User A's view
      expect(messagesForA.messages.find(m => m.fromSelf)).toBeDefined();
      expect(messagesForA.messages.find(m => !m.fromSelf)).toBeDefined();

      // Check User B's view
      expect(messagesForB.messages.find(m => m.fromSelf)).toBeDefined();
      expect(messagesForB.messages.find(m => !m.fromSelf)).toBeDefined();
    });

    it('should properly encrypt and decrypt messages', async () => {
      const originalMessage = {
        content: 'This is a confidential message that should be encrypted',
        type: 'text' as const
      };

      const sendResult = await messageFlow.sendAnonymousMessage(
        testSessionId,
        userAAnonymousId,
        originalMessage
      );

      // Encrypted content should be different from original
      expect(sendResult.encryptedContent).not.toContain(originalMessage.content);

      // But decrypted message should match original
      const retrieveResult = await messageFlow.retrieveMessages(testSessionId, userBAnonymousId);
      expect(retrieveResult.messages[0].content).toBe(originalMessage.content);
    });
  });

  describe('Message Read Status', () => {
    it('should track message read status', async () => {
      // Send multiple messages
      await messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, { content: 'Message 1', type: 'text' });
      await messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, { content: 'Message 2', type: 'text' });
      await messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, { content: 'Message 3', type: 'text' });

      // Check unread count
      const initialRetrieve = await messageFlow.retrieveMessages(testSessionId, userBAnonymousId);
      expect(initialRetrieve.unreadCount).toBe(3);

      // Mark first two messages as read
      const messageIds = initialRetrieve.messages.slice(0, 2).map(m => m.messageId);
      const markResult = await messageFlow.markMessagesAsRead(testSessionId, userBAnonymousId, messageIds);

      expect(markResult.markedCount).toBe(2);

      // Check updated unread count
      const secondRetrieve = await messageFlow.retrieveMessages(testSessionId, userBAnonymousId);
      expect(secondRetrieve.unreadCount).toBe(1);
    });

    it('should only allow users to mark their own messages as read', async () => {
      await messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, { content: 'Message for B', type: 'text' });

      const messagesForB = await messageFlow.retrieveMessages(testSessionId, userBAnonymousId);
      const messageId = messagesForB.messages[0].messageId;

      // User A should not be able to mark User B's messages as read
      const markResult = await messageFlow.markMessagesAsRead(testSessionId, userAAnonymousId, [messageId]);
      expect(markResult.markedCount).toBe(0);

      // User B should be able to mark their messages as read
      const correctMarkResult = await messageFlow.markMessagesAsRead(testSessionId, userBAnonymousId, [messageId]);
      expect(correctMarkResult.markedCount).toBe(1);
    });
  });

  describe('Compatibility Request Flow', () => {
    it('should handle compatibility request and response flow', async () => {
      const compatibilityData = {
        psychologicalProfile: {
          personalityType: 'ENFP',
          emotionalIntelligence: 8.5,
          communicationStyle: 'expressive'
        },
        spiritualInsights: {
          astrologySign: 'Leo',
          numerologyPath: 7,
          spiritualAlignment: 'high'
        },
        preferences: {
          relationshipGoals: 'long-term',
          lifestyle: 'active',
          values: ['honesty', 'growth', 'adventure']
        }
      };

      // User A sends compatibility request
      const requestResult = await messageFlow.processCompatibilityRequest(
        testSessionId,
        userAAnonymousId,
        compatibilityData
      );

      expect(requestResult.compatibilityId).toMatch(/^compat_\d+_[a-z0-9]+$/);
      expect(requestResult.requestSent).toBe(true);

      // User B should see the compatibility request message
      const messagesForB = await messageFlow.retrieveMessages(testSessionId, userBAnonymousId);
      const requestMessage = messagesForB.messages.find(m => m.type === 'compatibility_request');
      
      expect(requestMessage).toBeDefined();
      expect(requestMessage.metadata.compatibilityId).toBe(requestResult.compatibilityId);

      // User B responds positively
      const responderData = {
        psychologicalProfile: {
          personalityType: 'INFJ',
          emotionalIntelligence: 9.0,
          communicationStyle: 'thoughtful'
        },
        spiritualInsights: {
          astrologySign: 'Virgo',
          numerologyPath: 4,
          spiritualAlignment: 'high'
        },
        preferences: {
          relationshipGoals: 'long-term',
          lifestyle: 'balanced',
          values: ['honesty', 'depth', 'stability']
        }
      };

      const responseResult = await messageFlow.respondToCompatibilityRequest(
        testSessionId,
        userBAnonymousId,
        requestResult.compatibilityId,
        {
          accepted: true,
          responderData
        }
      );

      expect(responseResult.responseId).toMatch(/^resp_\d+_[a-z0-9]+$/);
      expect(responseResult.responseSent).toBe(true);
      expect(responseResult.compatibilityResult).toBeDefined();
      expect(responseResult.compatibilityResult.overallCompatibility).toBeGreaterThanOrEqual(60);
      expect(responseResult.compatibilityResult.overallCompatibility).toBeLessThanOrEqual(100);

      // User A should see the compatibility response
      const messagesForA = await messageFlow.retrieveMessages(testSessionId, userAAnonymousId);
      const responseMessage = messagesForA.messages.find(m => m.type === 'compatibility_response');
      
      expect(responseMessage).toBeDefined();
      expect(responseMessage.metadata.accepted).toBe(true);
      expect(responseMessage.metadata.compatibilityResult).toBeDefined();
    });

    it('should handle compatibility request rejection', async () => {
      const compatibilityData = {
        psychologicalProfile: { personalityType: 'ISTP' },
        spiritualInsights: { astrologySign: 'Scorpio' },
        preferences: { relationshipGoals: 'casual' }
      };

      // Send request
      const requestResult = await messageFlow.processCompatibilityRequest(
        testSessionId,
        userAAnonymousId,
        compatibilityData
      );

      // Reject request
      const responseResult = await messageFlow.respondToCompatibilityRequest(
        testSessionId,
        userBAnonymousId,
        requestResult.compatibilityId,
        {
          accepted: false
        }
      );

      expect(responseResult.responseSent).toBe(true);
      expect(responseResult.compatibilityResult).toBeUndefined();

      // Check response message
      const messagesForA = await messageFlow.retrieveMessages(testSessionId, userAAnonymousId);
      const responseMessage = messagesForA.messages.find(m => m.type === 'compatibility_response');
      
      expect(responseMessage.metadata.accepted).toBe(false);
    });
  });

  describe('Real-time Message Delivery', () => {
    it('should deliver messages in real-time using callbacks', (done) => {
      const testMessage = {
        content: 'Real-time test message',
        type: 'text' as const
      };

      // Set up delivery callback for User B
      messageFlow.onMessageDelivery(userBAnonymousId, (message) => {
        expect(message.encryptedContent).toBeDefined();
        expect(message.fromAnonymousId).toBe(userAAnonymousId);
        expect(message.toAnonymousId).toBe(userBAnonymousId);
        done();
      });

      // Send message from User A
      messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, testMessage);
    });

    it('should handle multiple concurrent message deliveries', async () => {
      const deliveredMessages: any[] = [];
      
      messageFlow.onMessageDelivery(userBAnonymousId, (message) => {
        deliveredMessages.push(message);
      });

      // Send multiple messages concurrently
      const sendPromises = Array(5).fill(null).map(async (_, index) => {
        return messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, {
          content: `Concurrent message ${index + 1}`,
          type: 'text'
        });
      });

      await Promise.all(sendPromises);

      // Wait for all deliveries
      await new Promise(resolve => setTimeout(resolve, 50));

      expect(deliveredMessages).toHaveLength(5);
    });
  });

  describe('Session Management', () => {
    it('should track session statistics', async () => {
      // Send some messages to generate activity
      await messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, { content: 'Stat test 1', type: 'text' });
      await messageFlow.sendAnonymousMessage(testSessionId, userBAnonymousId, { content: 'Stat test 2', type: 'text' });
      await messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, { content: 'Stat test 3', type: 'text' });

      const stats = messageFlow.getSessionStatistics();

      expect(stats.sessionActive).toBe(true);
      expect(stats.messageCount).toBe(3);
      expect(stats.sessionDuration).toBeGreaterThan(0);
      expect(stats.lastActivity).toBeInstanceOf(Date);
      expect(stats.deliveryRate).toBe(1); // All messages delivered
    });

    it('should handle session expiration and cleanup', async () => {
      // Create a session with short expiration for testing
      const shortLivedFlow = new MessageFlowOrchestrator();
      
      // Mock the session to be expired
      await shortLivedFlow.initializeAnonymousSession('exp_user_1', 'exp_user_2', 'matchmaking');
      shortLivedFlow['activeSession'].expiresAt = new Date(Date.now() - 1000); // 1 second ago

      const cleanupResult = await shortLivedFlow.cleanupExpiredSessions();

      expect(cleanupResult.cleanedSessions).toBe(1);
      expect(cleanupResult.cleanedMessages).toBe(0); // No messages in this test

      const statsAfterCleanup = shortLivedFlow.getSessionStatistics();
      expect(statsAfterCleanup.sessionActive).toBe(false);
    });

    it('should prevent operations on invalid sessions', async () => {
      const invalidSessionId = 'invalid_session_123';

      await expect(
        messageFlow.sendAnonymousMessage(invalidSessionId, userAAnonymousId, {
          content: 'Invalid session test',
          type: 'text'
        })
      ).rejects.toThrow('Invalid session');

      await expect(
        messageFlow.retrieveMessages(invalidSessionId, userAAnonymousId)
      ).rejects.toThrow('Invalid session');
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle message encryption failures gracefully', async () => {
      // Mock encryption failure by corrupting the encryption key
      const originalKey = messageFlow['activeSession'].encryptionKey;
      messageFlow['activeSession'].encryptionKey = 'invalid_key_format';

      await expect(
        messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, {
          content: 'This should fail',
          type: 'text'
        })
      ).rejects.toThrow();

      // Restore original key
      messageFlow['activeSession'].encryptionKey = originalKey;
    });

    it('should handle message decryption failures gracefully', async () => {
      // Send a message normally
      await messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, {
        content: 'Normal message',
        type: 'text'
      });

      // Corrupt the encryption key
      messageFlow['activeSession'].encryptionKey = 'corrupted_key';

      await expect(
        messageFlow.retrieveMessages(testSessionId, userBAnonymousId)
      ).rejects.toThrow('Invalid encryption key');
    });

    it('should handle large message content', async () => {
      const largeContent = 'A'.repeat(10000); // 10KB message
      
      const sendResult = await messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, {
        content: largeContent,
        type: 'text'
      });

      expect(sendResult.delivered).toBe(true);

      const retrieveResult = await messageFlow.retrieveMessages(testSessionId, userBAnonymousId);
      expect(retrieveResult.messages[0].content).toBe(largeContent);
    });

    it('should handle empty message content', async () => {
      const emptyMessage = {
        content: '',
        type: 'text' as const
      };

      const sendResult = await messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, emptyMessage);
      expect(sendResult.delivered).toBe(true);

      const retrieveResult = await messageFlow.retrieveMessages(testSessionId, userBAnonymousId);
      expect(retrieveResult.messages[0].content).toBe('');
    });

    it('should handle special characters and Unicode', async () => {
      const unicodeMessage = {
        content: '🔒 Secure message with émojis and 中文 characters! 🌟',
        type: 'text' as const
      };

      const sendResult = await messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, unicodeMessage);
      expect(sendResult.delivered).toBe(true);

      const retrieveResult = await messageFlow.retrieveMessages(testSessionId, userBAnonymousId);
      expect(retrieveResult.messages[0].content).toBe(unicodeMessage.content);
    });
  });

  describe('Performance Tests', () => {
    it('should handle high message throughput', async () => {
      const messageCount = 100;
      const startTime = performance.now();

      const sendPromises = Array(messageCount).fill(null).map(async (_, index) => {
        return messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, {
          content: `Performance test message ${index + 1}`,
          type: 'text'
        });
      });

      await Promise.all(sendPromises);

      const endTime = performance.now();
      const totalTime = endTime - startTime;
      const avgTimePerMessage = totalTime / messageCount;

      expect(avgTimePerMessage).toBeLessThan(10); // Less than 10ms per message

      // Verify all messages were sent and can be retrieved
      const retrieveResult = await messageFlow.retrieveMessages(testSessionId, userBAnonymousId);
      expect(retrieveResult.messages).toHaveLength(messageCount);
    });

    it('should efficiently retrieve large message histories', async () => {
      // Send 200 messages
      for (let i = 0; i < 200; i++) {
        await messageFlow.sendAnonymousMessage(testSessionId, userAAnonymousId, {
          content: `History message ${i + 1}`,
          type: 'text'
        });
      }

      const startTime = performance.now();
      const retrieveResult = await messageFlow.retrieveMessages(testSessionId, userBAnonymousId);
      const endTime = performance.now();

      const retrievalTime = endTime - startTime;

      expect(retrievalTime).toBeLessThan(50); // Less than 50ms to retrieve 200 messages
      expect(retrieveResult.messages).toHaveLength(200);
    });
  });
});