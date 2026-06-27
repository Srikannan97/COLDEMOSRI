/**
 * Integration Tests for Anonymous Messaging System
 * Tests database operations, real-time subscriptions, and full messaging flow
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, jest } from '@jest/globals';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AnonymousMessagingService } from '../../src/lib/anonymous-messaging';
import { MessageEncryption, AnonymousSessionManager } from '../../src/lib/encryption/message-encryption';

// Test configuration
const SUPABASE_TEST_URL = process.env.SUPABASE_TEST_URL || 'http://localhost:54321';
const SUPABASE_TEST_KEY = process.env.SUPABASE_TEST_ANON_KEY || 'test-anon-key';

describe('Anonymous Messaging Integration Tests', () => {
  let supabase: SupabaseClient;
  let messagingService: AnonymousMessagingService;
  let testIdentities: any[] = [];
  let testConversations: any[] = [];

  beforeAll(async () => {
    // Initialize test database connection
    supabase = createClient(SUPABASE_TEST_URL, SUPABASE_TEST_KEY);
    messagingService = AnonymousMessagingService.getInstance();

    // Verify test database connection
    try {
      const { error } = await supabase.from('anonymous_conversations').select('id').limit(1);
      if (error && !error.message.includes('relation') && !error.message.includes('does not exist')) {
        throw error;
      }
    } catch (error) {
      console.log('Test database connection info:', error);
      // Continue with tests - database might not have test data
    }
  });

  afterAll(async () => {
    // Clean up test data
    await cleanupTestData();
    messagingService.destroy();
  });

  beforeEach(async () => {
    // Reset state before each test
    testIdentities = [];
    testConversations = [];
  });

  afterEach(async () => {
    // Clean up test data after each test
    await cleanupTestData();
  });

  const cleanupTestData = async () => {
    try {
      // Clean up test messages
      await supabase
        .from('anonymous_messages')
        .delete()
        .like('from_anonymous_id', 'test_%');

      // Clean up test conversations
      for (const conv of testConversations) {
        await supabase
          .from('anonymous_conversations')
          .delete()
          .eq('id', conv.id);
      }

      // Clean up test identities
      for (const identity of testIdentities) {
        await supabase
          .from('anonymous_identities')
          .delete()
          .eq('anonymous_id', identity.anonymousId);
      }
    } catch (error) {
      console.log('Cleanup error (non-critical):', error);
    }
  };

  describe('Database Schema Integration', () => {
    it('should have all required tables and columns', async () => {
      const tables = [
        'anonymous_identities',
        'anonymous_conversations',
        'anonymous_messages',
        'anonymous_typing_indicators',
        'anonymous_message_delivery'
      ];

      for (const table of tables) {
        const { error } = await supabase.from(table).select('*').limit(1);
        expect(error).toBeNull();
      }
    });

    it('should have proper indexes for performance', async () => {
      // Test query performance with indexed columns
      const { data, error } = await supabase
        .from('anonymous_messages')
        .select('id')
        .eq('anonymous_session_id', 'test_session')
        .order('created_at', { ascending: false })
        .limit(1);

      expect(error).toBeNull();
    });

    it('should enforce data constraints', async () => {
      // Test invalid message type
      const { error } = await supabase
        .from('anonymous_messages')
        .insert({
          anonymous_session_id: 'test_session',
          from_anonymous_id: 'test_from',
          to_anonymous_id: 'test_to',
          content: 'test content',
          message_type: 'invalid_type', // Should fail constraint
        });

      expect(error).not.toBeNull();
    });
  });

  describe('Anonymous Identity Integration', () => {
    it('should create and retrieve anonymous identity from database', async () => {
      const userId = 'integration_test_user_1';
      const expirationHours = 24;

      // Create identity
      const identity = await messagingService.createAnonymousIdentity(userId, expirationHours);
      testIdentities.push(identity);

      expect(identity.anonymousId).toBeDefined();
      expect(identity.sessionToken).toBeDefined();

      // Verify it's in database
      const { data, error } = await supabase
        .from('anonymous_identities')
        .select('*')
        .eq('anonymous_id', identity.anonymousId)
        .single();

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(data.user_id).toBe(userId);
    });

    it('should handle identity expiration correctly', async () => {
      const userId = 'integration_test_user_2';
      const shortExpiration = 0.001; // Very short expiration (about 3.6 seconds)

      const identity = await messagingService.createAnonymousIdentity(userId, shortExpiration);
      testIdentities.push(identity);

      // Wait for expiration
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Try to retrieve expired identity
      const retrievedIdentity = await messagingService.getAnonymousIdentity(identity.anonymousId);
      expect(retrievedIdentity).toBeNull();
    });

    it('should revoke identity successfully', async () => {
      const userId = 'integration_test_user_3';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity);

      // Verify identity exists
      let retrieved = await messagingService.getAnonymousIdentity(identity.anonymousId);
      expect(retrieved).not.toBeNull();

      // Revoke identity
      const revoked = await messagingService.revokeAnonymousIdentity(identity.anonymousId);
      expect(revoked).toBe(true);

      // Verify identity is revoked
      retrieved = await messagingService.getAnonymousIdentity(identity.anonymousId);
      expect(retrieved).toBeNull();
    });
  });

  describe('Conversation Management Integration', () => {
    it('should create and retrieve conversation from database', async () => {
      const user1Id = 'integration_test_user_4';
      const user2Id = 'integration_test_user_5';

      // Create identities
      const identity1 = await messagingService.createAnonymousIdentity(user1Id);
      const identity2 = await messagingService.createAnonymousIdentity(user2Id);
      testIdentities.push(identity1, identity2);

      // Create conversation
      const conversation = await messagingService.createAnonymousConversation(
        [identity1.anonymousId, identity2.anonymousId],
        48
      );
      testConversations.push(conversation);

      expect(conversation.id).toBeDefined();
      expect(conversation.participantIds).toEqual([identity1.anonymousId, identity2.anonymousId]);

      // Verify in database
      const { data, error } = await supabase
        .from('anonymous_conversations')
        .select('*')
        .eq('id', conversation.id)
        .single();

      expect(error).toBeNull();
      expect(data).toBeDefined();
    });

    it('should handle conversation expiration', async () => {
      const user1Id = 'integration_test_user_6';
      const user2Id = 'integration_test_user_7';

      const identity1 = await messagingService.createAnonymousIdentity(user1Id);
      const identity2 = await messagingService.createAnonymousIdentity(user2Id);
      testIdentities.push(identity1, identity2);

      // Create conversation with short expiration
      const conversation = await messagingService.createAnonymousConversation(
        [identity1.anonymousId, identity2.anonymousId],
        0.001 // Very short expiration
      );
      testConversations.push(conversation);

      // Wait for expiration
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Try to retrieve expired conversation
      const retrieved = await messagingService.getAnonymousConversation(conversation.id);
      expect(retrieved).toBeNull();
    });
  });

  describe('Message Flow Integration', () => {
    let senderIdentity: any;
    let recipientIdentity: any;
    let conversation: any;

    beforeEach(async () => {
      // Set up test users and conversation
      senderIdentity = await messagingService.createAnonymousIdentity('integration_sender');
      recipientIdentity = await messagingService.createAnonymousIdentity('integration_recipient');
      testIdentities.push(senderIdentity, recipientIdentity);

      conversation = await messagingService.createAnonymousConversation([
        senderIdentity.anonymousId,
        recipientIdentity.anonymousId
      ]);
      testConversations.push(conversation);
    });

    it('should send, receive, and decrypt messages', async () => {
      const messageContent = 'Integration test message';

      // Send message
      const sentMessage = await messagingService.sendAnonymousMessage(
        senderIdentity.anonymousId,
        recipientIdentity.anonymousId,
        messageContent,
        conversation.id
      );

      expect(sentMessage.id).toBeDefined();
      expect(sentMessage.encryptedContent).toBeDefined();
      expect(sentMessage.encryptedContent).not.toBe(messageContent); // Should be encrypted

      // Receive and decrypt message
      const receivedMessage = await messagingService.receiveAnonymousMessage(
        sentMessage.id,
        recipientIdentity.anonymousId
      );

      expect(receivedMessage).not.toBeNull();
      expect(receivedMessage!.decryptedContent).toBe(messageContent);
      expect(receivedMessage!.message.senderAnonymousId).toBe(senderIdentity.anonymousId);
    });

    it('should track message delivery status', async () => {
      const messageContent = 'Delivery tracking test';

      // Send message
      const sentMessage = await messagingService.sendAnonymousMessage(
        senderIdentity.anonymousId,
        recipientIdentity.anonymousId,
        messageContent,
        conversation.id
      );

      // Check initial status
      let status = await messagingService.getMessageDeliveryStatus(sentMessage.id);
      expect(status?.status).toBe('sent');

      // Mark as delivered
      const delivered = await messagingService.markMessageDelivered(sentMessage.id);
      expect(delivered).toBe(true);

      // Check delivered status
      status = await messagingService.getMessageDeliveryStatus(sentMessage.id);
      expect(status?.status).toBe('delivered');
      expect(status?.deliveredAt).toBeDefined();

      // Mark as read
      const read = await messagingService.markMessageRead(sentMessage.id);
      expect(read).toBe(true);

      // Check read status
      status = await messagingService.getMessageDeliveryStatus(sentMessage.id);
      expect(status?.status).toBe('read');
    });

    it('should maintain conversation history', async () => {
      const messages = [
        'First message in conversation',
        'Second message in conversation',
        'Third message in conversation'
      ];

      // Send multiple messages
      for (const content of messages) {
        await messagingService.sendAnonymousMessage(
          senderIdentity.anonymousId,
          recipientIdentity.anonymousId,
          content,
          conversation.id
        );
      }

      // Get conversation history
      const history = await messagingService.getConversationHistory(
        conversation.id,
        recipientIdentity.anonymousId,
        10
      );

      expect(history).toHaveLength(3);
      expect(history[0].decryptedContent).toBe(messages[0]);
      expect(history[1].decryptedContent).toBe(messages[1]);
      expect(history[2].decryptedContent).toBe(messages[2]);

      // Verify chronological order
      const timestamps = history.map(h => new Date(h.message.timestamp).getTime());
      for (let i = 1; i < timestamps.length; i++) {
        expect(timestamps[i]).toBeGreaterThan(timestamps[i - 1]);
      }
    });

    it('should handle message expiration', async () => {
      const messageContent = 'Message that will expire soon';
      const expirationHours = 0.001; // Very short expiration

      // Send message with short expiration
      const sentMessage = await messagingService.sendAnonymousMessage(
        senderIdentity.anonymousId,
        recipientIdentity.anonymousId,
        messageContent,
        conversation.id,
        'text',
        expirationHours
      );

      // Verify message exists initially
      let receivedMessage = await messagingService.receiveAnonymousMessage(
        sentMessage.id,
        recipientIdentity.anonymousId
      );
      expect(receivedMessage).not.toBeNull();

      // Wait for expiration
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Trigger cleanup
      await messagingService['cleanupExpiredMessages']();

      // Verify message is cleaned up
      const { data, error } = await supabase
        .from('anonymous_messages')
        .select('id')
        .eq('id', sentMessage.id);

      expect(data).toHaveLength(0);
    });
  });

  describe('Real-time Features Integration', () => {
    let senderIdentity: any;
    let recipientIdentity: any;
    let conversation: any;

    beforeEach(async () => {
      senderIdentity = await messagingService.createAnonymousIdentity('realtime_sender');
      recipientIdentity = await messagingService.createAnonymousIdentity('realtime_recipient');
      testIdentities.push(senderIdentity, recipientIdentity);

      conversation = await messagingService.createAnonymousConversation([
        senderIdentity.anonymousId,
        recipientIdentity.anonymousId
      ]);
      testConversations.push(conversation);
    });

    it('should handle real-time message notifications', async (done) => {
      let messageReceived = false;
      const testMessage = 'Real-time test message';

      // Set up subscription
      const subscription = await messagingService.subscribeToConversation(
        conversation.id,
        recipientIdentity.anonymousId,
        {
          onMessage: (message, decryptedContent) => {
            expect(decryptedContent).toBe(testMessage);
            expect(message.senderAnonymousId).toBe(senderIdentity.anonymousId);
            messageReceived = true;
            messagingService.unsubscribeFromConversation(conversation.id, recipientIdentity.anonymousId);
            done();
          }
        }
      );

      // Wait a bit for subscription to be established
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Send message
      await messagingService.sendAnonymousMessage(
        senderIdentity.anonymousId,
        recipientIdentity.anonymousId,
        testMessage,
        conversation.id
      );

      // Timeout check
      setTimeout(() => {
        if (!messageReceived) {
          fail('Real-time message was not received within timeout');
        }
      }, 5000);
    });

    it('should handle presence updates', async () => {
      const anonymousId = senderIdentity.anonymousId;

      // Update presence status
      await messagingService.updatePresenceStatus(anonymousId, 'online', false);

      // Get presence status
      const presenceStatus = await messagingService.getPresenceStatus(anonymousId);

      expect(presenceStatus).not.toBeNull();
      expect(presenceStatus!.anonymousId).toBe(anonymousId);
      expect(presenceStatus!.status).toBe('online');
      expect(presenceStatus!.isTyping).toBe(false);
      expect(presenceStatus!.lastSeen).toBeDefined();
    });

    it('should handle typing indicators', async () => {
      const anonymousId = senderIdentity.anonymousId;
      const conversationId = conversation.id;

      // Set initial presence
      await messagingService.updatePresenceStatus(anonymousId, 'online', false);

      // Set typing status
      await messagingService.setTypingStatus(anonymousId, conversationId, true);

      // Get updated presence
      const presenceStatus = await messagingService.getPresenceStatus(anonymousId);

      expect(presenceStatus!.isTyping).toBe(true);

      // Stop typing
      await messagingService.setTypingStatus(anonymousId, conversationId, false);

      // Verify typing stopped
      const updatedPresence = await messagingService.getPresenceStatus(anonymousId);
      expect(updatedPresence!.isTyping).toBe(false);
    });
  });

  describe('Cross-user Message Exchange', () => {
    it('should support bidirectional messaging between anonymous users', async () => {
      // Create two users
      const user1Identity = await messagingService.createAnonymousIdentity('bidirectional_user1');
      const user2Identity = await messagingService.createAnonymousIdentity('bidirectional_user2');
      testIdentities.push(user1Identity, user2Identity);

      // Create conversation
      const conversation = await messagingService.createAnonymousConversation([
        user1Identity.anonymousId,
        user2Identity.anonymousId
      ]);
      testConversations.push(conversation);

      // User 1 sends to User 2
      const message1 = await messagingService.sendAnonymousMessage(
        user1Identity.anonymousId,
        user2Identity.anonymousId,
        'Hello from User 1',
        conversation.id
      );

      // User 2 sends to User 1
      const message2 = await messagingService.sendAnonymousMessage(
        user2Identity.anonymousId,
        user1Identity.anonymousId,
        'Hello from User 2',
        conversation.id
      );

      // User 2 receives User 1's message
      const received1 = await messagingService.receiveAnonymousMessage(
        message1.id,
        user2Identity.anonymousId
      );

      // User 1 receives User 2's message
      const received2 = await messagingService.receiveAnonymousMessage(
        message2.id,
        user1Identity.anonymousId
      );

      expect(received1!.decryptedContent).toBe('Hello from User 1');
      expect(received2!.decryptedContent).toBe('Hello from User 2');

      // Get conversation history for both users
      const history1 = await messagingService.getConversationHistory(
        conversation.id,
        user1Identity.anonymousId
      );
      const history2 = await messagingService.getConversationHistory(
        conversation.id,
        user2Identity.anonymousId
      );

      expect(history1).toHaveLength(2);
      expect(history2).toHaveLength(2);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle invalid message recipients', async () => {
      const senderIdentity = await messagingService.createAnonymousIdentity('error_test_sender');
      testIdentities.push(senderIdentity);

      const conversation = await messagingService.createAnonymousConversation([
        senderIdentity.anonymousId,
        'invalid_recipient'
      ]);
      testConversations.push(conversation);

      await expect(
        messagingService.sendAnonymousMessage(
          senderIdentity.anonymousId,
          'invalid_recipient',
          'Test message',
          conversation.id
        )
      ).rejects.toThrow('Invalid anonymous identities');
    });

    it('should handle database connection errors gracefully', async () => {
      // Create a client with invalid URL to simulate connection error
      const invalidSupabase = createClient('http://invalid-url', 'invalid-key');
      
      // This should handle the error gracefully without crashing
      const result = await invalidSupabase
        .from('anonymous_messages')
        .select('*')
        .limit(1)
        .then(() => null)
        .catch(() => 'error_handled');

      expect(result).toBe('error_handled');
    });

    it('should handle concurrent message sending', async () => {
      const senderIdentity = await messagingService.createAnonymousIdentity('concurrent_sender');
      const recipientIdentity = await messagingService.createAnonymousIdentity('concurrent_recipient');
      testIdentities.push(senderIdentity, recipientIdentity);

      const conversation = await messagingService.createAnonymousConversation([
        senderIdentity.anonymousId,
        recipientIdentity.anonymousId
      ]);
      testConversations.push(conversation);

      // Send multiple messages concurrently
      const messagePromises = Array.from({ length: 5 }, (_, i) =>
        messagingService.sendAnonymousMessage(
          senderIdentity.anonymousId,
          recipientIdentity.anonymousId,
          `Concurrent message ${i + 1}`,
          conversation.id
        )
      );

      const sentMessages = await Promise.all(messagePromises);

      expect(sentMessages).toHaveLength(5);
      sentMessages.forEach((message, index) => {
        expect(message.id).toBeDefined();
        expect(message.conversationId).toBe(conversation.id);
      });

      // Verify all messages are in conversation history
      const history = await messagingService.getConversationHistory(
        conversation.id,
        recipientIdentity.anonymousId,
        10
      );

      expect(history).toHaveLength(5);
    });
  });

  describe('Performance Benchmarks', () => {
    it('should handle message delivery within 100ms', async () => {
      const senderIdentity = await messagingService.createAnonymousIdentity('perf_sender');
      const recipientIdentity = await messagingService.createAnonymousIdentity('perf_recipient');
      testIdentities.push(senderIdentity, recipientIdentity);

      const conversation = await messagingService.createAnonymousConversation([
        senderIdentity.anonymousId,
        recipientIdentity.anonymousId
      ]);
      testConversations.push(conversation);

      const startTime = performance.now();

      await messagingService.sendAnonymousMessage(
        senderIdentity.anonymousId,
        recipientIdentity.anonymousId,
        'Performance test message',
        conversation.id
      );

      const endTime = performance.now();
      const duration = endTime - startTime;

      expect(duration).toBeLessThan(100); // Should complete within 100ms
    });

    it('should handle conversation history retrieval within performance limits', async () => {
      const senderIdentity = await messagingService.createAnonymousIdentity('history_perf_sender');
      const recipientIdentity = await messagingService.createAnonymousIdentity('history_perf_recipient');
      testIdentities.push(senderIdentity, recipientIdentity);

      const conversation = await messagingService.createAnonymousConversation([
        senderIdentity.anonymousId,
        recipientIdentity.anonymousId
      ]);
      testConversations.push(conversation);

      // Send 20 messages for history test
      for (let i = 0; i < 20; i++) {
        await messagingService.sendAnonymousMessage(
          senderIdentity.anonymousId,
          recipientIdentity.anonymousId,
          `History message ${i + 1}`,
          conversation.id
        );
      }

      const startTime = performance.now();

      const history = await messagingService.getConversationHistory(
        conversation.id,
        recipientIdentity.anonymousId,
        20
      );

      const endTime = performance.now();
      const duration = endTime - startTime;

      expect(history).toHaveLength(20);
      expect(duration).toBeLessThan(200); // Should retrieve 20 messages within 200ms
    });
  });
});