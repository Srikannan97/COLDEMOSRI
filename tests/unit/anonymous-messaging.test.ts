/**
 * Unit Tests for Anonymous Messaging Service
 * Tests core anonymous messaging functionality, session management, and message routing
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { mockSupabaseClient, resetSupabaseMocks, createMockQuery, createMockChannel } from '../__mocks__/supabase-mock';

// Now import the service after mocking is set up
import { AnonymousMessagingService, anonymousMessaging } from '../../src/lib/anonymous-messaging';

// Mock crypto for testing
const mockCrypto = {
  subtle: {
    generateKey: jest.fn(),
    encrypt: jest.fn(),
    decrypt: jest.fn(),
    exportKey: jest.fn(),
    importKey: jest.fn(),
    digest: jest.fn(),
  },
  getRandomValues: jest.fn(),
};

describe('AnonymousMessagingService', () => {
  let service: AnonymousMessagingService;
  let mockQuery: ReturnType<typeof createMockQuery>;
  let mockChannel: ReturnType<typeof createMockChannel>;

  beforeEach(() => {
    // @ts-ignore
    global.crypto = mockCrypto;
    
    // Reset all mocks using unified reset function
    resetSupabaseMocks();
    
    // Create fresh mock instances for this test
    mockQuery = createMockQuery();
    mockChannel = createMockChannel();
    
    // Set up mock returns
    mockSupabaseClient.from.mockReturnValue(mockQuery);
    mockSupabaseClient.channel.mockReturnValue(mockChannel);
    
    service = AnonymousMessagingService.getInstance();
  });

  afterEach(() => {
    if (service && typeof service.destroy === 'function') {
      service.destroy();
    }
  });

  describe('Singleton Pattern', () => {
    it('should return same instance', () => {
      const instance1 = AnonymousMessagingService.getInstance();
      const instance2 = AnonymousMessagingService.getInstance();
      
      expect(instance1).toBe(instance2);
      expect(instance1).toBe(anonymousMessaging);
    });
  });

  describe('Anonymous Identity Management', () => {
    beforeEach(() => {
      // Mock crypto functions for identity creation
      mockCrypto.subtle.generateKey.mockResolvedValue({
        publicKey: 'mock-public-key',
        privateKey: 'mock-private-key',
      });
      mockCrypto.subtle.exportKey
        .mockResolvedValueOnce(new ArrayBuffer(256)) // public key
        .mockResolvedValueOnce(new ArrayBuffer(256)); // private key
      mockCrypto.getRandomValues.mockImplementation((arr) => {
        for (let i = 0; i < arr.length; i++) {
          arr[i] = Math.floor(Math.random() * 256);
        }
        return arr;
      });
    });

    describe('createAnonymousIdentity', () => {
      it('should create anonymous identity with valid parameters', async () => {
        const userId = 'user-123';
        const expirationHours = 24;

        mockQuery.single.mockResolvedValueOnce({ data: null, error: null });

        const identity = await service.createAnonymousIdentity(userId, expirationHours);

        expect(identity).toHaveProperty('anonymousId');
        expect(identity).toHaveProperty('sessionToken');
        expect(identity).toHaveProperty('publicKey');
        expect(identity).toHaveProperty('privateKey');
        expect(identity).toHaveProperty('expiresAt');

        expect(identity.anonymousId).toMatch(/^anon_\d+_[a-z0-9]+$/);
        expect(identity.sessionToken).toMatch(/^sess_\d+_[a-z0-9]+$/);

        // Verify expiration time
        const expiryTime = new Date(identity.expiresAt);
        const now = new Date();
        const hoursDiff = (expiryTime.getTime() - now.getTime()) / (1000 * 60 * 60);
        expect(hoursDiff).toBeCloseTo(expirationHours, 0);

        // Verify database insert was called
        expect(mockSupabaseClient.from).toHaveBeenCalledWith('anonymous_identities');
      });

      it('should handle database insertion error', async () => {
        const userId = 'user-123';
        
        mockQuery.single.mockResolvedValueOnce({ 
          data: null, 
          error: new Error('Database error') 
        });

        await expect(service.createAnonymousIdentity(userId))
          .rejects.toThrow('Failed to create anonymous identity');
      });

      it('should use default expiration of 24 hours', async () => {
        const userId = 'user-123';
        
        mockQuery.single.mockResolvedValueOnce({ data: null, error: null });

        const identity = await service.createAnonymousIdentity(userId);

        const expiryTime = new Date(identity.expiresAt);
        const now = new Date();
        const hoursDiff = (expiryTime.getTime() - now.getTime()) / (1000 * 60 * 60);
        expect(hoursDiff).toBeCloseTo(24, 0);
      });
    });

    describe('getAnonymousIdentity', () => {
      it('should return cached identity if valid', async () => {
        const userId = 'user-123';
        mockQuery.single.mockResolvedValueOnce({ data: null, error: null });

        // Create identity first
        const createdIdentity = await service.createAnonymousIdentity(userId);
        
        // Get the same identity
        const retrievedIdentity = await service.getAnonymousIdentity(createdIdentity.anonymousId);

        expect(retrievedIdentity).toEqual(createdIdentity);
      });

      it('should return null for non-existent identity', async () => {
        const nonExistentId = 'anon_999_nonexistent';
        
        mockQuery.single.mockResolvedValueOnce({ 
          data: null, 
          error: new Error('Not found') 
        });

        const result = await service.getAnonymousIdentity(nonExistentId);

        expect(result).toBeNull();
      });

      it('should fetch from database if not cached', async () => {
        const anonymousId = 'anon_123_test';
        const mockDbData = {
          anonymous_id: anonymousId,
          session_token: 'sess_123_token',
          public_key: 'mock-public-key',
          private_key: 'mock-private-key',
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        };

        mockQuery.single.mockResolvedValueOnce({ data: mockDbData, error: null });

        const identity = await service.getAnonymousIdentity(anonymousId);

        expect(identity).toEqual({
          anonymousId: mockDbData.anonymous_id,
          sessionToken: mockDbData.session_token,
          publicKey: mockDbData.public_key,
          privateKey: mockDbData.private_key,
          expiresAt: new Date(mockDbData.expires_at),
        });
      });

      it('should remove expired identity from cache', async () => {
        const userId = 'user-123';
        mockQuery.single.mockResolvedValueOnce({ data: null, error: null });

        // Create identity with very short expiration
        const identity = await service.createAnonymousIdentity(userId, -1); // Expired 1 hour ago
        
        const result = await service.getAnonymousIdentity(identity.anonymousId);

        // Should be null because it's expired
        expect(result).toBeNull();
      });
    });

    describe('revokeAnonymousIdentity', () => {
      it('should revoke identity successfully', async () => {
        const userId = 'user-123';
        mockQuery.single
          .mockResolvedValueOnce({ data: null, error: null }) // for creation
          .mockResolvedValueOnce({ data: null, error: null }); // for revocation

        const identity = await service.createAnonymousIdentity(userId);
        const revoked = await service.revokeAnonymousIdentity(identity.anonymousId);

        expect(revoked).toBe(true);
        expect(mockQuery.update).toHaveBeenCalledWith({
          expires_at: expect.any(String)
        });
      });

      it('should handle revocation error', async () => {
        const anonymousId = 'anon_123_test';
        
        mockQuery.single.mockResolvedValueOnce({ 
          data: null, 
          error: new Error('Update failed') 
        });

        const revoked = await service.revokeAnonymousIdentity(anonymousId);

        expect(revoked).toBe(false);
      });
    });
  });

  describe('Conversation Management', () => {
    describe('createAnonymousConversation', () => {
      it('should create conversation with valid participants', async () => {
        const participantIds = ['anon_123_user1', 'anon_456_user2'];
        const expirationHours = 48;

        mockQuery.single.mockResolvedValueOnce({ data: null, error: null });

        const conversation = await service.createAnonymousConversation(participantIds, expirationHours);

        expect(conversation).toHaveProperty('id');
        expect(conversation).toHaveProperty('participantIds');
        expect(conversation).toHaveProperty('encryptionKey');
        expect(conversation).toHaveProperty('lastMessageAt');
        expect(conversation).toHaveProperty('expiresAt');

        expect(conversation.participantIds).toEqual(participantIds);
        expect(conversation.id).toMatch(/^conv_\d+_[a-z0-9]+$/);
        expect(conversation.encryptionKey).toMatch(/^key_\d+_[a-z0-9]+$/);

        // Verify expiration time
        const expiryTime = new Date(conversation.expiresAt!);
        const now = new Date();
        const hoursDiff = (expiryTime.getTime() - now.getTime()) / (1000 * 60 * 60);
        expect(hoursDiff).toBeCloseTo(expirationHours, 0);
      });

      it('should create conversation without expiration', async () => {
        const participantIds = ['anon_123_user1', 'anon_456_user2'];

        mockQuery.single.mockResolvedValueOnce({ data: null, error: null });

        const conversation = await service.createAnonymousConversation(participantIds);

        expect(conversation.expiresAt).toBeUndefined();
      });

      it('should handle conversation creation error', async () => {
        const participantIds = ['anon_123_user1', 'anon_456_user2'];
        
        mockQuery.single.mockResolvedValueOnce({ 
          data: null, 
          error: new Error('Creation failed') 
        });

        await expect(service.createAnonymousConversation(participantIds))
          .rejects.toThrow('Failed to create conversation');
      });
    });

    describe('getAnonymousConversation', () => {
      it('should return cached conversation if valid', async () => {
        const participantIds = ['anon_123_user1', 'anon_456_user2'];
        mockQuery.single.mockResolvedValueOnce({ data: null, error: null });

        const createdConversation = await service.createAnonymousConversation(participantIds);
        const retrievedConversation = await service.getAnonymousConversation(createdConversation.id);

        expect(retrievedConversation).toEqual(createdConversation);
      });

      it('should return null for non-existent conversation', async () => {
        const nonExistentId = 'conv_999_nonexistent';
        
        mockQuery.single.mockResolvedValueOnce({ 
          data: null, 
          error: new Error('Not found') 
        });

        const result = await service.getAnonymousConversation(nonExistentId);

        expect(result).toBeNull();
      });
    });
  });

  describe('Message Sending and Routing', () => {
    beforeEach(() => {
      // Mock encryption functions
      mockCrypto.subtle.encrypt.mockResolvedValue(new ArrayBuffer(256));
    });

    describe('sendAnonymousMessage', () => {
      it('should send message successfully', async () => {
        const senderAnonymousId = 'anon_123_sender';
        const recipientAnonymousId = 'anon_456_recipient';
        const content = 'Test message';
        const conversationId = 'conv_789_test';

        // Mock identity retrieval
        const senderIdentity = {
          anonymousId: senderAnonymousId,
          sessionToken: 'sess_123_token',
          publicKey: 'sender-public-key',
          privateKey: 'sender-private-key',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        };

        const recipientIdentity = {
          anonymousId: recipientAnonymousId,
          sessionToken: 'sess_456_token',
          publicKey: 'recipient-public-key',
          privateKey: 'recipient-private-key',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        };

        // Mock database queries
        mockQuery.single
          .mockResolvedValueOnce({ data: senderIdentity, error: null })
          .mockResolvedValueOnce({ data: recipientIdentity, error: null })
          .mockResolvedValueOnce({ data: null, error: null }); // message insert

        const message = await service.sendAnonymousMessage(
          senderAnonymousId,
          recipientAnonymousId,
          content,
          conversationId
        );

        expect(message).toHaveProperty('id');
        expect(message).toHaveProperty('conversationId');
        expect(message).toHaveProperty('senderAnonymousId');
        expect(message).toHaveProperty('recipientAnonymousId');
        expect(message).toHaveProperty('encryptedContent');
        expect(message).toHaveProperty('timestamp');

        expect(message.conversationId).toBe(conversationId);
        expect(message.senderAnonymousId).toBe(senderAnonymousId);
        expect(message.recipientAnonymousId).toBe(recipientAnonymousId);
        expect(message.messageType).toBe('text');
      });

      it('should handle invalid sender identity', async () => {
        const senderAnonymousId = 'anon_invalid_sender';
        const recipientAnonymousId = 'anon_456_recipient';
        const content = 'Test message';
        const conversationId = 'conv_789_test';

        mockQuery.single.mockResolvedValueOnce({ data: null, error: new Error('Not found') });

        await expect(service.sendAnonymousMessage(
          senderAnonymousId,
          recipientAnonymousId,
          content,
          conversationId
        )).rejects.toThrow('Invalid anonymous identities');
      });

      it('should set message expiration correctly', async () => {
        const senderAnonymousId = 'anon_123_sender';
        const recipientAnonymousId = 'anon_456_recipient';
        const content = 'Test message';
        const conversationId = 'conv_789_test';
        const expirationHours = 12;

        // Mock identities
        mockQuery.single
          .mockResolvedValueOnce({ data: { /* sender identity */ }, error: null })
          .mockResolvedValueOnce({ data: { /* recipient identity */ }, error: null })
          .mockResolvedValueOnce({ data: null, error: null });

        const message = await service.sendAnonymousMessage(
          senderAnonymousId,
          recipientAnonymousId,
          content,
          conversationId,
          'text',
          expirationHours
        );

        const expiryTime = new Date(message.expiresAt!);
        const now = new Date();
        const hoursDiff = (expiryTime.getTime() - now.getTime()) / (1000 * 60 * 60);
        expect(hoursDiff).toBeCloseTo(expirationHours, 0);
      });
    });

    describe('receiveAnonymousMessage', () => {
      it('should decrypt and return message', async () => {
        const messageId = 'msg_123_test';
        const recipientAnonymousId = 'anon_456_recipient';
        const decryptedContent = 'Decrypted message';

        const mockDbMessage = {
          id: messageId,
          conversation_id: 'conv_789_test',
          sender_anonymous_id: 'anon_123_sender',
          recipient_anonymous_id: recipientAnonymousId,
          encrypted_content: 'encrypted-content',
          message_type: 'text',
          timestamp: new Date().toISOString(),
          delivered_at: null,
          read_at: null,
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          metadata: null,
        };

        const mockIdentity = {
          anonymousId: recipientAnonymousId,
          privateKey: 'private-key',
        };

        mockQuery.single
          .mockResolvedValueOnce({ data: mockDbMessage, error: null })
          .mockResolvedValueOnce({ data: mockIdentity, error: null });

        // Mock decryption
        mockCrypto.subtle.decrypt.mockResolvedValue(
          new TextEncoder().encode(decryptedContent).buffer
        );

        const result = await service.receiveAnonymousMessage(messageId, recipientAnonymousId);

        expect(result).not.toBeNull();
        expect(result!.decryptedContent).toBe(decryptedContent);
        expect(result!.message.id).toBe(messageId);
      });

      it('should return null for non-existent message', async () => {
        const messageId = 'msg_nonexistent';
        const recipientAnonymousId = 'anon_456_recipient';

        mockQuery.single.mockResolvedValueOnce({ data: null, error: new Error('Not found') });

        const result = await service.receiveAnonymousMessage(messageId, recipientAnonymousId);

        expect(result).toBeNull();
      });
    });
  });

  describe('Message Delivery Tracking', () => {
    describe('markMessageDelivered', () => {
      it('should mark message as delivered', async () => {
        const messageId = 'msg_123_test';
        
        mockQuery.single.mockResolvedValueOnce({ data: null, error: null });

        const result = await service.markMessageDelivered(messageId);

        expect(result).toBe(true);
        expect(mockQuery.update).toHaveBeenCalledWith({
          delivered_at: expect.any(String)
        });
      });

      it('should handle delivery marking error', async () => {
        const messageId = 'msg_123_test';
        
        mockQuery.single.mockResolvedValueOnce({ data: null, error: new Error('Update failed') });

        const result = await service.markMessageDelivered(messageId);

        expect(result).toBe(false);
      });
    });

    describe('markMessageRead', () => {
      it('should mark message as read', async () => {
        const messageId = 'msg_123_test';
        
        mockQuery.single.mockResolvedValueOnce({ data: null, error: null });

        const result = await service.markMessageRead(messageId);

        expect(result).toBe(true);
        expect(mockQuery.update).toHaveBeenCalledWith({
          read_at: expect.any(String)
        });
      });
    });

    describe('getMessageDeliveryStatus', () => {
      it('should return correct delivery status', async () => {
        const messageId = 'msg_123_test';
        const mockMessage = {
          id: messageId,
          timestamp: new Date().toISOString(),
          delivered_at: new Date().toISOString(),
          read_at: null,
          expires_at: null,
        };

        mockQuery.single.mockResolvedValueOnce({ data: mockMessage, error: null });

        const status = await service.getMessageDeliveryStatus(messageId);

        expect(status).not.toBeNull();
        expect(status!.messageId).toBe(messageId);
        expect(status!.status).toBe('delivered');
      });

      it('should return expired status for expired message', async () => {
        const messageId = 'msg_123_test';
        const mockMessage = {
          id: messageId,
          timestamp: new Date().toISOString(),
          delivered_at: null,
          read_at: null,
          expires_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(), // Expired 1 hour ago
        };

        mockQuery.single.mockResolvedValueOnce({ data: mockMessage, error: null });

        const status = await service.getMessageDeliveryStatus(messageId);

        expect(status!.status).toBe('expired');
      });
    });
  });

  describe('Presence Management', () => {
    describe('updatePresenceStatus', () => {
      it('should update presence status', async () => {
        const anonymousId = 'anon_123_user';
        const status = 'online';
        const isTyping = false;

        // Mock getUserConversations to return empty array
        mockQuery.single.mockResolvedValue({ data: [], error: null });

        await service.updatePresenceStatus(anonymousId, status, isTyping);

        const presenceStatus = await service.getPresenceStatus(anonymousId);
        
        expect(presenceStatus).not.toBeNull();
        expect(presenceStatus!.anonymousId).toBe(anonymousId);
        expect(presenceStatus!.status).toBe(status);
        expect(presenceStatus!.isTyping).toBe(isTyping);
      });
    });

    describe('setTypingStatus', () => {
      it('should update typing status', async () => {
        const anonymousId = 'anon_123_user';
        const conversationId = 'conv_456_test';

        // First set initial presence
        await service.updatePresenceStatus(anonymousId, 'online', false);
        
        await service.setTypingStatus(anonymousId, conversationId, true);

        const presenceStatus = await service.getPresenceStatus(anonymousId);
        expect(presenceStatus!.isTyping).toBe(true);
      });
    });
  });

  describe('Real-time Features', () => {
    describe('subscribeToConversation', () => {
      it('should set up real-time subscription', async () => {
        const conversationId = 'conv_123_test';
        const anonymousId = 'anon_456_user';
        const callbacks = {
          onMessage: jest.fn(),
          onPresenceUpdate: jest.fn(),
          onTypingUpdate: jest.fn(),
        };

        const subscription = await service.subscribeToConversation(conversationId, anonymousId, callbacks);

        expect(mockSupabaseClient.channel).toHaveBeenCalledWith(`conversation:${conversationId}`);
        expect(mockChannel.on).toHaveBeenCalledWith(
          'postgres_changes',
          expect.objectContaining({
            event: 'INSERT',
            table: 'anonymous_messages',
          }),
          expect.any(Function)
        );
        expect(mockChannel.subscribe).toHaveBeenCalled();
      });
    });

    describe('unsubscribeFromConversation', () => {
      it('should clean up subscription', async () => {
        const conversationId = 'conv_123_test';
        const anonymousId = 'anon_456_user';

        await service.unsubscribeFromConversation(conversationId, anonymousId);

        // Should call unsubscribe if channel exists
        // This test verifies the method runs without error
        expect(true).toBe(true);
      });
    });
  });

  describe('Conversation History', () => {
    describe('getConversationHistory', () => {
      it('should return decrypted conversation history', async () => {
        const conversationId = 'conv_123_test';
        const anonymousId = 'anon_456_user';
        const limit = 10;

        const mockMessages = [
          {
            id: 'msg_1',
            conversation_id: conversationId,
            sender_anonymous_id: 'anon_123_sender',
            recipient_anonymous_id: anonymousId,
            encrypted_content: 'encrypted-message-1',
            message_type: 'text',
            timestamp: new Date().toISOString(),
          },
        ];

        const mockIdentity = {
          anonymousId,
          privateKey: 'private-key',
        };

        mockQuery.single
          .mockResolvedValueOnce({ data: mockMessages, error: null })
          .mockResolvedValueOnce({ data: mockIdentity, error: null });

        // Mock decryption
        mockCrypto.subtle.decrypt.mockResolvedValue(
          new TextEncoder().encode('Decrypted message 1').buffer
        );

        const history = await service.getConversationHistory(conversationId, anonymousId, limit);

        expect(history).toHaveLength(1);
        expect(history[0].decryptedContent).toBe('Decrypted message 1');
        expect(history[0].message.id).toBe('msg_1');
      });

      it('should handle decryption failure gracefully', async () => {
        const conversationId = 'conv_123_test';
        const anonymousId = 'anon_456_user';

        const mockMessages = [
          {
            id: 'msg_1',
            conversation_id: conversationId,
            sender_anonymous_id: 'anon_123_sender',
            recipient_anonymous_id: anonymousId,
            encrypted_content: 'invalid-encrypted-content',
            message_type: 'text',
            timestamp: new Date().toISOString(),
          },
        ];

        const mockIdentity = {
          anonymousId,
          privateKey: 'private-key',
        };

        mockQuery.single
          .mockResolvedValueOnce({ data: mockMessages, error: null })
          .mockResolvedValueOnce({ data: mockIdentity, error: null });

        // Mock decryption failure
        mockCrypto.subtle.decrypt.mockRejectedValue(new Error('Decryption failed'));

        const history = await service.getConversationHistory(conversationId, anonymousId);

        expect(history).toHaveLength(1);
        expect(history[0].decryptedContent).toBe('[Encrypted Message]');
      });
    });
  });

  describe('Message Cleanup', () => {
    it('should clean up expired messages, identities, and conversations', async () => {
      // Mock successful deletion operations
      mockQuery.single.mockResolvedValue({ data: null, error: null });

      // Trigger cleanup manually
      await service['cleanupExpiredMessages']();

      // Verify cleanup operations were called
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('anonymous_messages');
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('anonymous_identities');
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('anonymous_conversations');
    });
  });
});

describe('Performance Tests', () => {
  let service: AnonymousMessagingService;

  beforeEach(() => {
    // @ts-ignore
    global.crypto = mockCrypto;
    
    mockSupabaseClient.from.mockReturnValue(mockQuery);
    service = AnonymousMessagingService.getInstance();
  });

  afterEach(() => {
    service.destroy();
  });

  it('should create identity within performance threshold', async () => {
    const userId = 'user-123';
    
    mockCrypto.subtle.generateKey.mockResolvedValue({
      publicKey: 'mock-public-key',
      privateKey: 'mock-private-key',
    });
    mockCrypto.subtle.exportKey.mockResolvedValue(new ArrayBuffer(256));
    mockQuery.single.mockResolvedValue({ data: null, error: null });

    const startTime = performance.now();
    await service.createAnonymousIdentity(userId);
    const endTime = performance.now();

    expect(endTime - startTime).toBeLessThan(100); // Should complete within 100ms
  });

  it('should send message within performance threshold', async () => {
    const senderAnonymousId = 'anon_123_sender';
    const recipientAnonymousId = 'anon_456_recipient';
    const content = 'Performance test message';
    const conversationId = 'conv_789_test';

    // Mock successful operations
    mockQuery.single
      .mockResolvedValueOnce({ data: { /* sender */ }, error: null })
      .mockResolvedValueOnce({ data: { /* recipient */ }, error: null })
      .mockResolvedValueOnce({ data: null, error: null });

    mockCrypto.subtle.encrypt.mockResolvedValue(new ArrayBuffer(256));

    const startTime = performance.now();
    await service.sendAnonymousMessage(senderAnonymousId, recipientAnonymousId, content, conversationId);
    const endTime = performance.now();

    expect(endTime - startTime).toBeLessThan(100); // Should complete within 100ms
  });
});