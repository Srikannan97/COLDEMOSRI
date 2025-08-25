/**
 * Community Interaction Workflow Tests
 * Tests anonymous messaging workflows, conversation management, and user interactions
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, jest } from '@jest/globals';
import { AnonymousMessagingService } from '../../src/lib/anonymous-messaging';
import { supabaseTest } from '../utils/test-utils';
import type { AnonymousIdentity, AnonymousConversation, AnonymousMessage } from '../../src/types/database';

// Mock crypto for testing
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

describe('Community Interaction Workflows', () => {
  let messagingService: AnonymousMessagingService;
  let testIdentities: string[] = [];
  let testConversations: string[] = [];
  let testMessages: string[] = [];

  beforeAll(() => {
    // @ts-ignore
    global.crypto = mockCrypto;
    messagingService = AnonymousMessagingService.getInstance();
  });

  afterAll(async () => {
    await cleanupTestData();
    messagingService.destroy();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    testIdentities = [];
    testConversations = [];
    testMessages = [];
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  const cleanupTestData = async () => {
    try {
      // Clean up messages
      for (const messageId of testMessages) {
        await supabaseTest.from('anonymous_messages').delete().eq('id', messageId);
        await supabaseTest.from('anonymous_message_delivery').delete().eq('message_id', messageId);
      }

      // Clean up conversations
      for (const conversationId of testConversations) {
        await supabaseTest.from('anonymous_conversations').delete().eq('id', conversationId);
      }

      // Clean up identities
      for (const anonymousId of testIdentities) {
        await supabaseTest.from('anonymous_identities').delete().eq('anonymous_id', anonymousId);
      }
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  };

  describe('Anonymous Conversation Initiation', () => {
    it('should create anonymous conversation between two users', async () => {
      const userId1 = 'workflow_user_001';
      const userId2 = 'workflow_user_002';

      // Create anonymous identities
      const identity1 = await messagingService.createAnonymousIdentity(userId1);
      const identity2 = await messagingService.createAnonymousIdentity(userId2);
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      // Create conversation
      const conversation = await messagingService.createAnonymousConversation([
        identity1.anonymousId,
        identity2.anonymousId
      ], 24);
      testConversations.push(conversation.id);

      // Verify conversation structure
      expect(conversation.id).toBeDefined();
      expect(conversation.participantIds).toEqual([identity1.anonymousId, identity2.anonymousId]);
      expect(conversation.encryptionKey).toBeDefined();
      expect(conversation.lastMessageAt).toBeInstanceOf(Date);
      expect(conversation.expiresAt).toBeInstanceOf(Date);

      // Verify conversation is stored in database
      const { data: storedConversation } = await supabaseTest
        .from('anonymous_conversations')
        .select('*')
        .eq('id', conversation.id)
        .single();

      expect(storedConversation).toBeDefined();
      expect(storedConversation.partner_a_anonymous_id).toBe(identity1.anonymousId);
      expect(storedConversation.partner_b_anonymous_id).toBe(identity2.anonymousId);
    });

    it('should support different conversation types', async () => {
      const userId1 = 'workflow_user_003';
      const userId2 = 'workflow_user_004';

      const identity1 = await messagingService.createAnonymousIdentity(userId1);
      const identity2 = await messagingService.createAnonymousIdentity(userId2);
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      const conversationTypes = ['anonymous_match', 'therapy_partner', 'compatibility_test'];

      for (const type of conversationTypes) {
        // Use database function to create conversation with specific type
        const { data: conversationId } = await supabaseTest.rpc(
          'create_anonymous_conversation',
          {
            p_partner_a_id: identity1.anonymousId,
            p_partner_b_id: identity2.anonymousId,
            p_conversation_type: type,
            p_expires_hours: 24
          }
        );

        testConversations.push(conversationId);

        // Verify conversation type
        const { data: conversation } = await supabaseTest
          .from('anonymous_conversations')
          .select('conversation_type')
          .eq('id', conversationId)
          .single();

        expect(conversation.conversation_type).toBe(type);
      }
    });

    it('should handle conversation expiration settings', async () => {
      const userId1 = 'workflow_user_005';
      const userId2 = 'workflow_user_006';

      const identity1 = await messagingService.createAnonymousIdentity(userId1);
      const identity2 = await messagingService.createAnonymousIdentity(userId2);
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      // Test different expiration periods
      const expirationHours = [1, 24, 72, 168]; // 1 hour, 1 day, 3 days, 1 week

      for (const hours of expirationHours) {
        const conversation = await messagingService.createAnonymousConversation([
          identity1.anonymousId,
          identity2.anonymousId
        ], hours);
        testConversations.push(conversation.id);

        const expectedExpiration = new Date(Date.now() + hours * 60 * 60 * 1000);
        const actualExpiration = new Date(conversation.expiresAt!);
        
        // Allow 1 minute tolerance for timing differences
        const timeDiff = Math.abs(actualExpiration.getTime() - expectedExpiration.getTime());
        expect(timeDiff).toBeLessThan(60000);
      }
    });

    it('should generate unique conversation identifiers', async () => {
      const userId1 = 'workflow_user_007';
      const userId2 = 'workflow_user_008';

      const identity1 = await messagingService.createAnonymousIdentity(userId1);
      const identity2 = await messagingService.createAnonymousIdentity(userId2);
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      // Create multiple conversations
      const conversations = [];
      for (let i = 0; i < 5; i++) {
        const conversation = await messagingService.createAnonymousConversation([
          identity1.anonymousId,
          identity2.anonymousId
        ]);
        conversations.push(conversation);
        testConversations.push(conversation.id);
      }

      // Verify all IDs are unique
      const conversationIds = conversations.map(c => c.id);
      const uniqueIds = new Set(conversationIds);
      expect(uniqueIds.size).toBe(conversations.length);

      // Verify ID format
      conversationIds.forEach(id => {
        expect(id).toMatch(/^conv_\d+_[a-z0-9]+$/);
      });
    });
  });

  describe('Anonymous Message Exchange', () => {
    let senderIdentity: AnonymousIdentity;
    let recipientIdentity: AnonymousIdentity;
    let conversation: AnonymousConversation;

    beforeEach(async () => {
      // Set up test conversation
      senderIdentity = await messagingService.createAnonymousIdentity('message_sender_user');
      recipientIdentity = await messagingService.createAnonymousIdentity('message_recipient_user');
      testIdentities.push(senderIdentity.anonymousId, recipientIdentity.anonymousId);

      conversation = await messagingService.createAnonymousConversation([
        senderIdentity.anonymousId,
        recipientIdentity.anonymousId
      ]);
      testConversations.push(conversation.id);
    });

    it('should send and receive encrypted messages', async () => {
      const messageContent = 'Hello from the anonymous sender!';

      // Send message
      const sentMessage = await messagingService.sendAnonymousMessage(
        senderIdentity.anonymousId,
        recipientIdentity.anonymousId,
        messageContent,
        conversation.id
      );
      testMessages.push(sentMessage.id);

      // Verify message structure
      expect(sentMessage.id).toBeDefined();
      expect(sentMessage.conversationId).toBe(conversation.id);
      expect(sentMessage.senderAnonymousId).toBe(senderIdentity.anonymousId);
      expect(sentMessage.recipientAnonymousId).toBe(recipientIdentity.anonymousId);
      expect(sentMessage.encryptedContent).toBeDefined();
      expect(sentMessage.timestamp).toBeInstanceOf(Date);

      // Verify message is encrypted
      expect(sentMessage.encryptedContent).not.toBe(messageContent);

      // Receive and decrypt message
      const receivedMessage = await messagingService.receiveAnonymousMessage(
        sentMessage.id,
        recipientIdentity.anonymousId
      );

      expect(receivedMessage).not.toBeNull();
      expect(receivedMessage!.decryptedContent).toBe(messageContent);
      expect(receivedMessage!.message.senderAnonymousId).toBe(senderIdentity.anonymousId);
    });

    it('should support different message types', async () => {
      const messageTypes = ['text', 'media', 'compatibility_result'] as const;
      const testContents = {
        text: 'Plain text message',
        media: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
        compatibility_result: JSON.stringify({ compatibility_score: 85, strengths: ['communication', 'values'] })
      };

      for (const messageType of messageTypes) {
        const content = testContents[messageType];
        
        const message = await messagingService.sendAnonymousMessage(
          senderIdentity.anonymousId,
          recipientIdentity.anonymousId,
          content,
          conversation.id,
          messageType
        );
        testMessages.push(message.id);

        expect(message.messageType).toBe(messageType);

        // Verify message is stored with correct type
        const { data: storedMessage } = await supabaseTest
          .from('anonymous_messages')
          .select('message_type')
          .eq('id', message.id)
          .single();

        expect(storedMessage.message_type).toBe(messageType);

        // Verify message can be received and decrypted
        const received = await messagingService.receiveAnonymousMessage(
          message.id,
          recipientIdentity.anonymousId
        );
        expect(received).not.toBeNull();
        expect(received!.decryptedContent).toBe(content);
      }
    });

    it('should handle bidirectional messaging', async () => {
      const message1Content = 'Message from sender to recipient';
      const message2Content = 'Reply from recipient to sender';

      // Send message from sender to recipient
      const message1 = await messagingService.sendAnonymousMessage(
        senderIdentity.anonymousId,
        recipientIdentity.anonymousId,
        message1Content,
        conversation.id
      );
      testMessages.push(message1.id);

      // Send reply from recipient to sender
      const message2 = await messagingService.sendAnonymousMessage(
        recipientIdentity.anonymousId,
        senderIdentity.anonymousId,
        message2Content,
        conversation.id
      );
      testMessages.push(message2.id);

      // Recipient receives first message
      const received1 = await messagingService.receiveAnonymousMessage(
        message1.id,
        recipientIdentity.anonymousId
      );
      expect(received1!.decryptedContent).toBe(message1Content);

      // Sender receives reply
      const received2 = await messagingService.receiveAnonymousMessage(
        message2.id,
        senderIdentity.anonymousId
      );
      expect(received2!.decryptedContent).toBe(message2Content);

      // Verify conversation history for both participants
      const senderHistory = await messagingService.getConversationHistory(
        conversation.id,
        senderIdentity.anonymousId,
        10
      );
      const recipientHistory = await messagingService.getConversationHistory(
        conversation.id,
        recipientIdentity.anonymousId,
        10
      );

      expect(senderHistory).toHaveLength(2);
      expect(recipientHistory).toHaveLength(2);

      // Both should see the same messages in chronological order
      expect(senderHistory[0].decryptedContent).toBe(message1Content);
      expect(senderHistory[1].decryptedContent).toBe(message2Content);
      expect(recipientHistory[0].decryptedContent).toBe(message1Content);
      expect(recipientHistory[1].decryptedContent).toBe(message2Content);
    });

    it('should track message delivery status', async () => {
      const messageContent = 'Delivery tracking test message';

      const message = await messagingService.sendAnonymousMessage(
        senderIdentity.anonymousId,
        recipientIdentity.anonymousId,
        messageContent,
        conversation.id
      );
      testMessages.push(message.id);

      // Initially should be 'sent'
      let status = await messagingService.getMessageDeliveryStatus(message.id);
      expect(status?.status).toBe('sent');

      // Mark as delivered
      await messagingService.markMessageDelivered(message.id);
      status = await messagingService.getMessageDeliveryStatus(message.id);
      expect(status?.status).toBe('delivered');

      // Mark as read
      await messagingService.markMessageRead(message.id);
      status = await messagingService.getMessageDeliveryStatus(message.id);
      expect(status?.status).toBe('read');
    });

    it('should handle message expiration', async () => {
      const messageContent = 'This message will expire';
      const shortExpirationHours = 0.001; // ~3.6 seconds

      const message = await messagingService.sendAnonymousMessage(
        senderIdentity.anonymousId,
        recipientIdentity.anonymousId,
        messageContent,
        conversation.id,
        'text',
        shortExpirationHours
      );
      testMessages.push(message.id);

      // Message should be accessible initially
      let received = await messagingService.receiveAnonymousMessage(
        message.id,
        recipientIdentity.anonymousId
      );
      expect(received).not.toBeNull();

      // Wait for expiration
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Trigger cleanup
      await messagingService['cleanupExpiredMessages']();

      // Message should no longer be accessible
      received = await messagingService.receiveAnonymousMessage(
        message.id,
        recipientIdentity.anonymousId
      );
      expect(received).toBeNull();
    });
  });

  describe('Conversation History and Threading', () => {
    let identity1: AnonymousIdentity;
    let identity2: AnonymousIdentity;
    let conversation: AnonymousConversation;

    beforeEach(async () => {
      identity1 = await messagingService.createAnonymousIdentity('history_user_001');
      identity2 = await messagingService.createAnonymousIdentity('history_user_002');
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      conversation = await messagingService.createAnonymousConversation([
        identity1.anonymousId,
        identity2.anonymousId
      ]);
      testConversations.push(conversation.id);
    });

    it('should maintain chronological message history', async () => {
      const messages = [
        { sender: identity1, content: 'First message' },
        { sender: identity2, content: 'Second message' },
        { sender: identity1, content: 'Third message' },
        { sender: identity2, content: 'Fourth message' },
        { sender: identity1, content: 'Fifth message' }
      ];

      // Send messages with small delays to ensure different timestamps
      for (const { sender, content } of messages) {
        const recipient = sender.anonymousId === identity1.anonymousId ? identity2 : identity1;
        
        const message = await messagingService.sendAnonymousMessage(
          sender.anonymousId,
          recipient.anonymousId,
          content,
          conversation.id
        );
        testMessages.push(message.id);
        
        await new Promise(resolve => setTimeout(resolve, 10)); // Small delay
      }

      // Get conversation history
      const history = await messagingService.getConversationHistory(
        conversation.id,
        identity1.anonymousId,
        10
      );

      expect(history).toHaveLength(5);
      
      // Verify chronological order
      for (let i = 0; i < messages.length; i++) {
        expect(history[i].decryptedContent).toBe(messages[i].content);
      }

      // Verify timestamps are in ascending order
      for (let i = 1; i < history.length; i++) {
        expect(history[i].message.timestamp.getTime())
          .toBeGreaterThan(history[i-1].message.timestamp.getTime());
      }
    });

    it('should support conversation history pagination', async () => {
      // Send multiple messages
      const messageCount = 25;
      for (let i = 0; i < messageCount; i++) {
        const sender = i % 2 === 0 ? identity1 : identity2;
        const recipient = sender.anonymousId === identity1.anonymousId ? identity2 : identity1;
        
        const message = await messagingService.sendAnonymousMessage(
          sender.anonymousId,
          recipient.anonymousId,
          `Message ${i + 1}`,
          conversation.id
        );
        testMessages.push(message.id);
      }

      // Test pagination
      const page1 = await messagingService.getConversationHistory(
        conversation.id,
        identity1.anonymousId,
        10,
        0
      );
      const page2 = await messagingService.getConversationHistory(
        conversation.id,
        identity1.anonymousId,
        10,
        10
      );
      const page3 = await messagingService.getConversationHistory(
        conversation.id,
        identity1.anonymousId,
        10,
        20
      );

      expect(page1).toHaveLength(10);
      expect(page2).toHaveLength(10);
      expect(page3).toHaveLength(5); // Remaining messages

      // Verify no overlap between pages
      const allMessageIds = [
        ...page1.map(m => m.message.id),
        ...page2.map(m => m.message.id),
        ...page3.map(m => m.message.id)
      ];
      const uniqueIds = new Set(allMessageIds);
      expect(uniqueIds.size).toBe(messageCount);
    });

    it('should handle conversation search and filtering', async () => {
      // Send messages with different content types
      const testMessages = [
        { content: 'Hello world', type: 'text' as const },
        { content: 'How are you today?', type: 'text' as const },
        { content: 'Check out this photo', type: 'media' as const },
        { content: JSON.stringify({ score: 95 }), type: 'compatibility_result' as const },
        { content: 'Goodbye for now', type: 'text' as const }
      ];

      for (const { content, type } of testMessages) {
        const message = await messagingService.sendAnonymousMessage(
          identity1.anonymousId,
          identity2.anonymousId,
          content,
          conversation.id,
          type
        );
        this.testMessages.push(message.id);
      }

      // Get all messages
      const allMessages = await messagingService.getConversationHistory(
        conversation.id,
        identity2.anonymousId,
        10
      );

      expect(allMessages).toHaveLength(5);

      // In a real implementation, there would be filtering by message type
      // For now, just verify all messages are retrievable
      const textMessages = allMessages.filter(m => 
        m.message.messageType === 'text'
      );
      const mediaMessages = allMessages.filter(m => 
        m.message.messageType === 'media'
      );
      const compatibilityMessages = allMessages.filter(m => 
        m.message.messageType === 'compatibility_result'
      );

      expect(textMessages).toHaveLength(3);
      expect(mediaMessages).toHaveLength(1);
      expect(compatibilityMessages).toHaveLength(1);
    });

    it('should track conversation activity and updates', async () => {
      const initialConversation = await messagingService.getAnonymousConversation(conversation.id);
      const initialLastMessageTime = initialConversation!.lastMessageAt;

      // Wait a moment
      await new Promise(resolve => setTimeout(resolve, 100));

      // Send a message
      const message = await messagingService.sendAnonymousMessage(
        identity1.anonymousId,
        identity2.anonymousId,
        'Activity update test',
        conversation.id
      );
      testMessages.push(message.id);

      // Check that conversation's last message time was updated
      const updatedConversation = await messagingService.getAnonymousConversation(conversation.id);
      
      expect(updatedConversation!.lastMessageAt.getTime())
        .toBeGreaterThan(initialLastMessageTime.getTime());
    });
  });

  describe('Real-time Features and Presence', () => {
    let identity1: AnonymousIdentity;
    let identity2: AnonymousIdentity;
    let conversation: AnonymousConversation;

    beforeEach(async () => {
      identity1 = await messagingService.createAnonymousIdentity('realtime_user_001');
      identity2 = await messagingService.createAnonymousIdentity('realtime_user_002');
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      conversation = await messagingService.createAnonymousConversation([
        identity1.anonymousId,
        identity2.anonymousId
      ]);
      testConversations.push(conversation.id);
    });

    it('should manage user presence status', async () => {
      const anonymousId = identity1.anonymousId;

      // Set online status
      await messagingService.updatePresenceStatus(anonymousId, 'online', false);
      
      let presence = await messagingService.getPresenceStatus(anonymousId);
      expect(presence).not.toBeNull();
      expect(presence!.status).toBe('online');
      expect(presence!.isTyping).toBe(false);
      expect(presence!.anonymousId).toBe(anonymousId);
      expect(presence!.lastSeen).toBeInstanceOf(Date);

      // Set away status
      await messagingService.updatePresenceStatus(anonymousId, 'away', false);
      
      presence = await messagingService.getPresenceStatus(anonymousId);
      expect(presence!.status).toBe('away');

      // Set offline status
      await messagingService.updatePresenceStatus(anonymousId, 'offline', false);
      
      presence = await messagingService.getPresenceStatus(anonymousId);
      expect(presence!.status).toBe('offline');
    });

    it('should handle typing indicators', async () => {
      const anonymousId = identity1.anonymousId;
      const conversationId = conversation.id;

      // Initially not typing
      await messagingService.updatePresenceStatus(anonymousId, 'online', false);
      let presence = await messagingService.getPresenceStatus(anonymousId);
      expect(presence!.isTyping).toBe(false);

      // Start typing
      await messagingService.setTypingStatus(anonymousId, conversationId, true);
      presence = await messagingService.getPresenceStatus(anonymousId);
      expect(presence!.isTyping).toBe(true);

      // Stop typing
      await messagingService.setTypingStatus(anonymousId, conversationId, false);
      presence = await messagingService.getPresenceStatus(anonymousId);
      expect(presence!.isTyping).toBe(false);
    });

    it('should set up real-time subscriptions', async () => {
      const conversationId = conversation.id;
      const anonymousId = identity2.anonymousId;
      
      let messageReceived = false;
      let presenceUpdated = false;
      let typingUpdated = false;

      // Set up subscription with callbacks
      const subscription = await messagingService.subscribeToConversation(
        conversationId,
        anonymousId,
        {
          onMessage: (message, decryptedContent) => {
            messageReceived = true;
            expect(decryptedContent).toBe('Real-time test message');
          },
          onPresenceUpdate: (presence) => {
            presenceUpdated = true;
            expect(presence.status).toBe('online');
          },
          onTypingUpdate: (typingAnonymousId, isTyping) => {
            typingUpdated = true;
            expect(isTyping).toBe(true);
          }
        }
      );

      expect(subscription).toBeDefined();

      // Clean up subscription
      await messagingService.unsubscribeFromConversation(conversationId, anonymousId);
    });

    it('should handle multiple concurrent subscriptions', async () => {
      const conversationId = conversation.id;
      const subscriptions = [];

      // Create multiple subscriptions
      for (let i = 0; i < 3; i++) {
        const subscription = await messagingService.subscribeToConversation(
          conversationId,
          identity1.anonymousId,
          {
            onMessage: () => {},
            onPresenceUpdate: () => {},
            onTypingUpdate: () => {}
          }
        );
        subscriptions.push(subscription);
      }

      expect(subscriptions).toHaveLength(3);
      subscriptions.forEach(sub => expect(sub).toBeDefined());

      // Clean up all subscriptions
      for (let i = 0; i < 3; i++) {
        await messagingService.unsubscribeFromConversation(
          conversationId, 
          identity1.anonymousId
        );
      }
    });
  });

  describe('Multi-user Conversation Scenarios', () => {
    it('should handle complex multi-message exchanges', async () => {
      // Create multiple users
      const users = [];
      for (let i = 0; i < 4; i++) {
        const identity = await messagingService.createAnonymousIdentity(`multi_user_${i}`);
        users.push(identity);
        testIdentities.push(identity.anonymousId);
      }

      // Create conversations between different pairs
      const conversations = [];
      
      // User 0 and User 1
      const conv1 = await messagingService.createAnonymousConversation([
        users[0].anonymousId,
        users[1].anonymousId
      ]);
      conversations.push(conv1);
      testConversations.push(conv1.id);

      // User 2 and User 3
      const conv2 = await messagingService.createAnonymousConversation([
        users[2].anonymousId,
        users[3].anonymousId
      ]);
      conversations.push(conv2);
      testConversations.push(conv2.id);

      // Send messages in different conversations
      const messages = [
        { conv: conv1, from: 0, to: 1, content: 'Hello from User 0 to User 1' },
        { conv: conv2, from: 2, to: 3, content: 'Hello from User 2 to User 3' },
        { conv: conv1, from: 1, to: 0, content: 'Reply from User 1 to User 0' },
        { conv: conv2, from: 3, to: 2, content: 'Reply from User 3 to User 2' }
      ];

      for (const { conv, from, to, content } of messages) {
        const message = await messagingService.sendAnonymousMessage(
          users[from].anonymousId,
          users[to].anonymousId,
          content,
          conv.id
        );
        testMessages.push(message.id);

        // Verify message delivery
        const received = await messagingService.receiveAnonymousMessage(
          message.id,
          users[to].anonymousId
        );
        expect(received!.decryptedContent).toBe(content);
      }

      // Verify conversation histories are separate and correct
      const conv1History = await messagingService.getConversationHistory(
        conv1.id,
        users[0].anonymousId,
        10
      );
      const conv2History = await messagingService.getConversationHistory(
        conv2.id,
        users[2].anonymousId,
        10
      );

      expect(conv1History).toHaveLength(2);
      expect(conv2History).toHaveLength(2);
      
      expect(conv1History[0].decryptedContent).toContain('User 0 to User 1');
      expect(conv1History[1].decryptedContent).toContain('User 1 to User 0');
      expect(conv2History[0].decryptedContent).toContain('User 2 to User 3');
      expect(conv2History[1].decryptedContent).toContain('User 3 to User 2');
    });

    it('should maintain privacy between different conversations', async () => {
      // Create users for privacy test
      const user1 = await messagingService.createAnonymousIdentity('privacy_user_1');
      const user2 = await messagingService.createAnonymousIdentity('privacy_user_2');
      const user3 = await messagingService.createAnonymousIdentity('privacy_user_3');
      testIdentities.push(user1.anonymousId, user2.anonymousId, user3.anonymousId);

      // Create two separate conversations
      const conv1 = await messagingService.createAnonymousConversation([
        user1.anonymousId,
        user2.anonymousId
      ]);
      const conv2 = await messagingService.createAnonymousConversation([
        user1.anonymousId,
        user3.anonymousId
      ]);
      testConversations.push(conv1.id, conv2.id);

      // Send messages in each conversation
      const message1 = await messagingService.sendAnonymousMessage(
        user1.anonymousId,
        user2.anonymousId,
        'Private message to user 2',
        conv1.id
      );
      const message2 = await messagingService.sendAnonymousMessage(
        user1.anonymousId,
        user3.anonymousId,
        'Private message to user 3',
        conv2.id
      );
      testMessages.push(message1.id, message2.id);

      // User 2 should only access their message
      const received1 = await messagingService.receiveAnonymousMessage(
        message1.id,
        user2.anonymousId
      );
      const unauthorized1 = await messagingService.receiveAnonymousMessage(
        message2.id,
        user2.anonymousId
      );

      expect(received1!.decryptedContent).toBe('Private message to user 2');
      expect(unauthorized1).toBeNull();

      // User 3 should only access their message
      const received2 = await messagingService.receiveAnonymousMessage(
        message2.id,
        user3.anonymousId
      );
      const unauthorized2 = await messagingService.receiveAnonymousMessage(
        message1.id,
        user3.anonymousId
      );

      expect(received2!.decryptedContent).toBe('Private message to user 3');
      expect(unauthorized2).toBeNull();
    });

    it('should handle conversation lifecycle management', async () => {
      const user1 = await messagingService.createAnonymousIdentity('lifecycle_user_1');
      const user2 = await messagingService.createAnonymousIdentity('lifecycle_user_2');
      testIdentities.push(user1.anonymousId, user2.anonymousId);

      // Create conversation with short expiration
      const shortExpiration = 0.001; // ~3.6 seconds
      const conversation = await messagingService.createAnonymousConversation([
        user1.anonymousId,
        user2.anonymousId
      ], shortExpiration);
      testConversations.push(conversation.id);

      // Send message
      const message = await messagingService.sendAnonymousMessage(
        user1.anonymousId,
        user2.anonymousId,
        'Message in expiring conversation',
        conversation.id
      );
      testMessages.push(message.id);

      // Verify conversation and message are accessible
      let conversationCheck = await messagingService.getAnonymousConversation(conversation.id);
      let messageCheck = await messagingService.receiveAnonymousMessage(
        message.id,
        user2.anonymousId
      );
      
      expect(conversationCheck).not.toBeNull();
      expect(messageCheck).not.toBeNull();

      // Wait for expiration
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Trigger cleanup
      await messagingService['cleanupExpiredMessages']();

      // Verify conversation and message are cleaned up
      conversationCheck = await messagingService.getAnonymousConversation(conversation.id);
      messageCheck = await messagingService.receiveAnonymousMessage(
        message.id,
        user2.anonymousId
      );
      
      expect(conversationCheck).toBeNull();
      expect(messageCheck).toBeNull();
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle invalid conversation participants', async () => {
      const validUser = await messagingService.createAnonymousIdentity('valid_user');
      testIdentities.push(validUser.anonymousId);

      // Try to create conversation with invalid participant
      await expect(
        messagingService.createAnonymousConversation([
          validUser.anonymousId,
          'invalid_anonymous_id'
        ])
      ).rejects.toThrow();
    });

    it('should handle message sending to invalid recipients', async () => {
      const sender = await messagingService.createAnonymousIdentity('sender_user');
      testIdentities.push(sender.anonymousId);

      const conversation = await messagingService.createAnonymousConversation([
        sender.anonymousId,
        'placeholder_recipient'
      ]);
      testConversations.push(conversation.id);

      // Try to send message to invalid recipient
      await expect(
        messagingService.sendAnonymousMessage(
          sender.anonymousId,
          'invalid_recipient_id',
          'Test message',
          conversation.id
        )
      ).rejects.toThrow('Invalid anonymous identities');
    });

    it('should handle concurrent message sending', async () => {
      const user1 = await messagingService.createAnonymousIdentity('concurrent_user_1');
      const user2 = await messagingService.createAnonymousIdentity('concurrent_user_2');
      testIdentities.push(user1.anonymousId, user2.anonymousId);

      const conversation = await messagingService.createAnonymousConversation([
        user1.anonymousId,
        user2.anonymousId
      ]);
      testConversations.push(conversation.id);

      // Send multiple messages concurrently
      const messagePromises = Array.from({ length: 10 }, (_, i) =>
        messagingService.sendAnonymousMessage(
          user1.anonymousId,
          user2.anonymousId,
          `Concurrent message ${i + 1}`,
          conversation.id
        )
      );

      const sentMessages = await Promise.all(messagePromises);
      sentMessages.forEach(msg => testMessages.push(msg.id));

      expect(sentMessages).toHaveLength(10);
      sentMessages.forEach((msg, index) => {
        expect(msg.id).toBeDefined();
        expect(msg.conversationId).toBe(conversation.id);
      });

      // Verify all messages are in conversation history
      const history = await messagingService.getConversationHistory(
        conversation.id,
        user2.anonymousId,
        15
      );

      expect(history).toHaveLength(10);
      
      // Verify messages are ordered chronologically
      for (let i = 1; i < history.length; i++) {
        expect(history[i].message.timestamp.getTime())
          .toBeGreaterThanOrEqual(history[i-1].message.timestamp.getTime());
      }
    });
  });
});
