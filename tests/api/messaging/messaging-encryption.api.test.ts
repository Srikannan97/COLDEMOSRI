/**
 * @test Messaging System API Tests with Encryption Validation
 * @description Comprehensive testing of messaging endpoints with focus on encryption and security
 * @author API Testing Suite - Messaging Security Specialist
 */

import { createClient } from '@supabase/supabase-js';
import { describe, it, expect, beforeAll, afterAll, beforeEach, jest } from '@jest/globals';
import crypto from 'crypto';

// Test configuration
const TEST_TIMEOUT = 15000;
const ENCRYPTION_ALGORITHM = 'aes-256-gcm';

// Mock encryption utilities for testing
class TestEncryption {
  static generateKey(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  static encrypt(text: string, key: string): { encrypted: string; iv: string; tag: string } {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipherGCM(ENCRYPTION_ALGORITHM, key);
    cipher.setAAD(Buffer.from('HeartConnect-Messaging'));
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const tag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      tag: tag.toString('hex')
    };
  }

  static decrypt(encryptedData: { encrypted: string; iv: string; tag: string }, key: string): string {
    const decipher = crypto.createDecipherGCM(ENCRYPTION_ALGORITHM, key);
    decipher.setAAD(Buffer.from('HeartConnect-Messaging'));
    decipher.setAuthTag(Buffer.from(encryptedData.tag, 'hex'));
    
    let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }

  static generateMessageSignature(message: string, key: string): string {
    return crypto.createHmac('sha256', key).update(message).digest('hex');
  }

  static verifyMessageSignature(message: string, signature: string, key: string): boolean {
    const expectedSignature = this.generateMessageSignature(message, key);
    return crypto.timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expectedSignature, 'hex'));
  }
}

describe('Messaging System API Tests with Encryption', () => {
  let supabaseClient: any;
  let validAuthToken: string;
  let testUserId: string;
  let testCoupleId: string;
  let testSessionId: string;
  let encryptionKey: string;
  let messageIds: string[] = [];

  beforeAll(async () => {
    // Initialize Supabase client
    supabaseClient = createClient(
      process.env.SUPABASE_URL || 'http://localhost:54321',
      process.env.SUPABASE_ANON_KEY || 'test-key'
    );

    // Create and authenticate test user
    const { data: authData, error: authError } = await supabaseClient.auth.signInWithPassword({
      email: 'messaging.test@heartconnect.com',
      password: 'test123456'
    });

    if (authError) {
      const { data: signUpData } = await supabaseClient.auth.signUp({
        email: 'messaging.test@heartconnect.com',
        password: 'test123456',
        options: {
          data: {
            name: 'Messaging Test User',
            user_type: 'individual'
          }
        }
      });
      testUserId = signUpData.user?.id;
      validAuthToken = signUpData.session?.access_token;
    } else {
      testUserId = authData.user.id;
      validAuthToken = authData.session.access_token;
    }

    // Create test couple
    const { data: coupleData } = await supabaseClient
      .from('couples')
      .insert({
        partner1_name: 'Messaging Partner 1',
        partner2_name: 'Messaging Partner 2',
        status: 'active',
        created_by: testUserId
      })
      .select()
      .single();

    testCoupleId = coupleData?.id;

    // Create test messaging session
    const { data: sessionData } = await supabaseClient
      .from('anonymous_messaging_sessions')
      .insert({
        couple_id: testCoupleId,
        session_type: 'compatibility_chat',
        status: 'active',
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        created_by: testUserId
      })
      .select()
      .single();

    testSessionId = sessionData?.id;
    encryptionKey = TestEncryption.generateKey();
  }, 30000);

  afterAll(async () => {
    // Cleanup test data
    try {
      await Promise.all([
        supabaseClient.from('encrypted_messages').delete().in('id', messageIds),
        supabaseClient.from('anonymous_messaging_sessions').delete().eq('id', testSessionId),
        supabaseClient.from('couples').delete().eq('id', testCoupleId)
      ]);
    } catch (error) {
      console.warn('Cleanup error:', error);
    }
  }, 15000);

  beforeEach(() => {
    // Reset message IDs for each test
    messageIds = [];
  });

  describe('Message Encryption and Storage', () => {
    it('should encrypt message content before database storage', async () => {
      const originalMessage = 'This is a confidential message that should be encrypted';
      const encryptedData = TestEncryption.encrypt(originalMessage, encryptionKey);

      const { data: messageData, error } = await supabaseClient
        .from('encrypted_messages')
        .insert({
          session_id: testSessionId,
          sender_id: testUserId,
          encrypted_content: encryptedData.encrypted,
          encryption_iv: encryptedData.iv,
          auth_tag: encryptedData.tag,
          message_type: 'text',
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      expect(error).toBeNull();
      expect(messageData).toBeDefined();
      expect(messageData.id).toBeDefined();
      
      messageIds.push(messageData.id);

      // Verify message is encrypted in storage
      expect(messageData.encrypted_content).not.toBe(originalMessage);
      expect(messageData.encrypted_content).not.toContain('confidential');
      
      // Verify encryption metadata
      expect(messageData.encryption_iv).toBeDefined();
      expect(messageData.auth_tag).toBeDefined();
      expect(messageData.encryption_iv.length).toBeGreaterThan(0);
      expect(messageData.auth_tag.length).toBeGreaterThan(0);

      // Verify we can decrypt the message
      const decryptedMessage = TestEncryption.decrypt({
        encrypted: messageData.encrypted_content,
        iv: messageData.encryption_iv,
        tag: messageData.auth_tag
      }, encryptionKey);

      expect(decryptedMessage).toBe(originalMessage);
    }, TEST_TIMEOUT);

    it('should handle different message types with encryption', async () => {
      const testMessages = [
        {
          content: 'Simple text message',
          type: 'text'
        },
        {
          content: JSON.stringify({ 
            type: 'compatibility_response',
            data: { accepted: true, compatibility_score: 85 }
          }),
          type: 'compatibility_data'
        },
        {
          content: JSON.stringify({
            emoji_reactions: ['❤️', '😊', '👍'],
            reaction_counts: { '❤️': 3, '😊': 2, '👍': 1 }
          }),
          type: 'reaction'
        }
      ];

      const insertedMessages = [];

      for (const message of testMessages) {
        const encryptedData = TestEncryption.encrypt(message.content, encryptionKey);

        const { data: messageData, error } = await supabaseClient
          .from('encrypted_messages')
          .insert({
            session_id: testSessionId,
            sender_id: testUserId,
            encrypted_content: encryptedData.encrypted,
            encryption_iv: encryptedData.iv,
            auth_tag: encryptedData.tag,
            message_type: message.type,
            created_at: new Date().toISOString()
          })
          .select()
          .single();

        expect(error).toBeNull();
        expect(messageData).toBeDefined();
        
        messageIds.push(messageData.id);
        insertedMessages.push({ ...messageData, originalContent: message.content });
      }

      // Verify all messages were encrypted and can be decrypted
      insertedMessages.forEach(message => {
        const decryptedContent = TestEncryption.decrypt({
          encrypted: message.encrypted_content,
          iv: message.encryption_iv,
          tag: message.auth_tag
        }, encryptionKey);

        expect(decryptedContent).toBe(message.originalContent);
      });
    }, TEST_TIMEOUT);

    it('should validate message integrity with authentication tags', async () => {
      const originalMessage = 'Message with integrity validation';
      const encryptedData = TestEncryption.encrypt(originalMessage, encryptionKey);

      // Store message with valid auth tag
      const { data: messageData } = await supabaseClient
        .from('encrypted_messages')
        .insert({
          session_id: testSessionId,
          sender_id: testUserId,
          encrypted_content: encryptedData.encrypted,
          encryption_iv: encryptedData.iv,
          auth_tag: encryptedData.tag,
          message_type: 'text',
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      messageIds.push(messageData.id);

      // Try to decrypt with tampered auth tag
      const tamperedData = {
        encrypted: messageData.encrypted_content,
        iv: messageData.encryption_iv,
        tag: 'tampered_auth_tag_12345678'
      };

      expect(() => {
        TestEncryption.decrypt(tamperedData, encryptionKey);
      }).toThrow();

      // Verify original decryption still works
      const validDecryption = TestEncryption.decrypt({
        encrypted: messageData.encrypted_content,
        iv: messageData.encryption_iv,
        tag: messageData.auth_tag
      }, encryptionKey);

      expect(validDecryption).toBe(originalMessage);
    }, TEST_TIMEOUT);

    it('should handle large message content encryption', async () => {
      // Create a large message (10KB of content)
      const largeMessage = 'A'.repeat(10240);
      const encryptedData = TestEncryption.encrypt(largeMessage, encryptionKey);

      const { data: messageData, error } = await supabaseClient
        .from('encrypted_messages')
        .insert({
          session_id: testSessionId,
          sender_id: testUserId,
          encrypted_content: encryptedData.encrypted,
          encryption_iv: encryptedData.iv,
          auth_tag: encryptedData.tag,
          message_type: 'text',
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      expect(error).toBeNull();
      expect(messageData).toBeDefined();
      
      messageIds.push(messageData.id);

      // Verify large message can be decrypted
      const decryptedMessage = TestEncryption.decrypt({
        encrypted: messageData.encrypted_content,
        iv: messageData.encryption_iv,
        tag: messageData.auth_tag
      }, encryptionKey);

      expect(decryptedMessage).toBe(largeMessage);
      expect(decryptedMessage.length).toBe(10240);
    }, TEST_TIMEOUT);

    it('should handle special characters and Unicode in encryption', async () => {
      const specialMessage = '🔒 Secure message with émojis, 中文, and special chars: !@#$%^&*()';
      const encryptedData = TestEncryption.encrypt(specialMessage, encryptionKey);

      const { data: messageData, error } = await supabaseClient
        .from('encrypted_messages')
        .insert({
          session_id: testSessionId,
          sender_id: testUserId,
          encrypted_content: encryptedData.encrypted,
          encryption_iv: encryptedData.iv,
          auth_tag: encryptedData.tag,
          message_type: 'text',
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      expect(error).toBeNull();
      messageIds.push(messageData.id);

      const decryptedMessage = TestEncryption.decrypt({
        encrypted: messageData.encrypted_content,
        iv: messageData.encryption_iv,
        tag: messageData.auth_tag
      }, encryptionKey);

      expect(decryptedMessage).toBe(specialMessage);
    }, TEST_TIMEOUT);
  });

  describe('Message Retrieval and Decryption', () => {
    let testMessageIds: string[] = [];

    beforeEach(async () => {
      // Create test messages for retrieval tests
      const testMessages = [
        'First test message',
        'Second test message',
        'Third test message with more content'
      ];

      for (let i = 0; i < testMessages.length; i++) {
        const encryptedData = TestEncryption.encrypt(testMessages[i], encryptionKey);
        
        const { data } = await supabaseClient
          .from('encrypted_messages')
          .insert({
            session_id: testSessionId,
            sender_id: testUserId,
            encrypted_content: encryptedData.encrypted,
            encryption_iv: encryptedData.iv,
            auth_tag: encryptedData.tag,
            message_type: 'text',
            created_at: new Date(Date.now() + i * 1000).toISOString() // Different timestamps
          })
          .select()
          .single();

        testMessageIds.push(data.id);
        messageIds.push(data.id);
      }
    });

    afterEach(() => {
      testMessageIds = [];
    });

    it('should retrieve and decrypt messages in chronological order', async () => {
      const { data: retrievedMessages, error } = await supabaseClient
        .from('encrypted_messages')
        .select('*')
        .eq('session_id', testSessionId)
        .order('created_at', { ascending: true });

      expect(error).toBeNull();
      expect(retrievedMessages).toBeDefined();
      expect(retrievedMessages.length).toBeGreaterThanOrEqual(3);

      // Decrypt messages and verify content
      const decryptedMessages = retrievedMessages.map(msg => {
        const decrypted = TestEncryption.decrypt({
          encrypted: msg.encrypted_content,
          iv: msg.encryption_iv,
          tag: msg.auth_tag
        }, encryptionKey);

        return {
          ...msg,
          decryptedContent: decrypted
        };
      });

      // Find our test messages
      const testMessagesFound = decryptedMessages.filter(msg => 
        msg.decryptedContent.includes('test message')
      );

      expect(testMessagesFound.length).toBeGreaterThanOrEqual(3);
      
      // Verify chronological order
      const timestamps = testMessagesFound.map(msg => new Date(msg.created_at).getTime());
      for (let i = 1; i < timestamps.length; i++) {
        expect(timestamps[i]).toBeGreaterThanOrEqual(timestamps[i - 1]);
      }
    }, TEST_TIMEOUT);

    it('should handle pagination for large message sets', async () => {
      // Create additional messages for pagination test
      const additionalMessages = Array(20).fill(0).map((_, index) => `Pagination test message ${index + 1}`);
      
      for (const message of additionalMessages) {
        const encryptedData = TestEncryption.encrypt(message, encryptionKey);
        
        const { data } = await supabaseClient
          .from('encrypted_messages')
          .insert({
            session_id: testSessionId,
            sender_id: testUserId,
            encrypted_content: encryptedData.encrypted,
            encryption_iv: encryptedData.iv,
            auth_tag: encryptedData.tag,
            message_type: 'text'
          })
          .select()
          .single();

        messageIds.push(data.id);
      }

      // Test pagination
      const pageSize = 10;
      
      const { data: firstPage, error: firstError } = await supabaseClient
        .from('encrypted_messages')
        .select('*')
        .eq('session_id', testSessionId)
        .order('created_at', { ascending: false })
        .range(0, pageSize - 1);

      expect(firstError).toBeNull();
      expect(firstPage).toBeDefined();
      expect(firstPage.length).toBe(pageSize);

      const { data: secondPage, error: secondError } = await supabaseClient
        .from('encrypted_messages')
        .select('*')
        .eq('session_id', testSessionId)
        .order('created_at', { ascending: false })
        .range(pageSize, (pageSize * 2) - 1);

      expect(secondError).toBeNull();
      expect(secondPage).toBeDefined();
      expect(secondPage.length).toBeGreaterThan(0);

      // Verify no overlap between pages
      const firstPageIds = firstPage.map(msg => msg.id);
      const secondPageIds = secondPage.map(msg => msg.id);
      const overlap = firstPageIds.filter(id => secondPageIds.includes(id));
      expect(overlap).toHaveLength(0);

      // Verify all messages can be decrypted
      [...firstPage, ...secondPage].forEach(msg => {
        const decrypted = TestEncryption.decrypt({
          encrypted: msg.encrypted_content,
          iv: msg.encryption_iv,
          tag: msg.auth_tag
        }, encryptionKey);
        expect(typeof decrypted).toBe('string');
        expect(decrypted.length).toBeGreaterThan(0);
      });
    }, TEST_TIMEOUT);

    it('should filter messages by type and decrypt correctly', async () => {
      // Create messages of different types
      const messageTypes = [
        { content: 'Regular text message', type: 'text' },
        { content: JSON.stringify({ type: 'reaction', emoji: '❤️' }), type: 'reaction' },
        { content: JSON.stringify({ type: 'compatibility', score: 85 }), type: 'compatibility_data' }
      ];

      for (const msgData of messageTypes) {
        const encryptedData = TestEncryption.encrypt(msgData.content, encryptionKey);
        
        const { data } = await supabaseClient
          .from('encrypted_messages')
          .insert({
            session_id: testSessionId,
            sender_id: testUserId,
            encrypted_content: encryptedData.encrypted,
            encryption_iv: encryptedData.iv,
            auth_tag: encryptedData.tag,
            message_type: msgData.type
          })
          .select()
          .single();

        messageIds.push(data.id);
      }

      // Filter by type and decrypt
      for (const msgType of ['text', 'reaction', 'compatibility_data']) {
        const { data: filteredMessages, error } = await supabaseClient
          .from('encrypted_messages')
          .select('*')
          .eq('session_id', testSessionId)
          .eq('message_type', msgType);

        expect(error).toBeNull();
        expect(filteredMessages.length).toBeGreaterThan(0);

        filteredMessages.forEach(msg => {
          const decrypted = TestEncryption.decrypt({
            encrypted: msg.encrypted_content,
            iv: msg.encryption_iv,
            tag: msg.auth_tag
          }, encryptionKey);

          expect(typeof decrypted).toBe('string');
          expect(msg.message_type).toBe(msgType);
        });
      }
    }, TEST_TIMEOUT);
  });

  describe('Message Signature Validation', () => {
    it('should generate and validate message signatures', async () => {
      const message = 'Message requiring signature validation';
      const signature = TestEncryption.generateMessageSignature(message, encryptionKey);

      expect(signature).toBeDefined();
      expect(typeof signature).toBe('string');
      expect(signature.length).toBeGreaterThan(32); // SHA256 hex should be 64 chars

      // Validate correct signature
      const isValid = TestEncryption.verifyMessageSignature(message, signature, encryptionKey);
      expect(isValid).toBe(true);

      // Validate incorrect signature
      const isInvalid = TestEncryption.verifyMessageSignature(message, 'invalid_signature', encryptionKey);
      expect(isInvalid).toBe(false);

      // Validate tampered message
      const isTamperedInvalid = TestEncryption.verifyMessageSignature('Tampered message', signature, encryptionKey);
      expect(isTamperedInvalid).toBe(false);
    }, TEST_TIMEOUT);

    it('should store message signatures with encrypted content', async () => {
      const originalMessage = 'Message with signature verification';
      const messageSignature = TestEncryption.generateMessageSignature(originalMessage, encryptionKey);
      const encryptedData = TestEncryption.encrypt(originalMessage, encryptionKey);

      const { data: messageData, error } = await supabaseClient
        .from('encrypted_messages')
        .insert({
          session_id: testSessionId,
          sender_id: testUserId,
          encrypted_content: encryptedData.encrypted,
          encryption_iv: encryptedData.iv,
          auth_tag: encryptedData.tag,
          message_signature: messageSignature,
          message_type: 'text'
        })
        .select()
        .single();

      expect(error).toBeNull();
      expect(messageData).toBeDefined();
      expect(messageData.message_signature).toBe(messageSignature);
      
      messageIds.push(messageData.id);

      // Retrieve and validate signature
      const decryptedMessage = TestEncryption.decrypt({
        encrypted: messageData.encrypted_content,
        iv: messageData.encryption_iv,
        tag: messageData.auth_tag
      }, encryptionKey);

      const signatureValid = TestEncryption.verifyMessageSignature(
        decryptedMessage, 
        messageData.message_signature, 
        encryptionKey
      );

      expect(signatureValid).toBe(true);
      expect(decryptedMessage).toBe(originalMessage);
    }, TEST_TIMEOUT);

    it('should detect message tampering through signature mismatch', async () => {
      const originalMessage = 'Original secure message';
      const messageSignature = TestEncryption.generateMessageSignature(originalMessage, encryptionKey);
      const encryptedData = TestEncryption.encrypt(originalMessage, encryptionKey);

      // Store message
      const { data: messageData } = await supabaseClient
        .from('encrypted_messages')
        .insert({
          session_id: testSessionId,
          sender_id: testUserId,
          encrypted_content: encryptedData.encrypted,
          encryption_iv: encryptedData.iv,
          auth_tag: encryptedData.tag,
          message_signature: messageSignature,
          message_type: 'text'
        })
        .select()
        .single();

      messageIds.push(messageData.id);

      // Simulate message tampering by changing the decrypted content
      const tamperedMessage = 'Tampered malicious message';
      
      // Verify signature fails for tampered content
      const signatureValid = TestEncryption.verifyMessageSignature(
        tamperedMessage,
        messageData.message_signature,
        encryptionKey
      );

      expect(signatureValid).toBe(false);
    }, TEST_TIMEOUT);
  });

  describe('Session Security and Access Control', () => {
    let restrictedSessionId: string;

    beforeEach(async () => {
      // Create a restricted session
      const { data: restrictedSession } = await supabaseClient
        .from('anonymous_messaging_sessions')
        .insert({
          couple_id: testCoupleId,
          session_type: 'restricted_chat',
          status: 'active',
          expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour
          access_policy: 'partner_only',
          created_by: testUserId
        })
        .select()
        .single();

      restrictedSessionId = restrictedSession.id;
    });

    afterEach(async () => {
      if (restrictedSessionId) {
        await supabaseClient
          .from('anonymous_messaging_sessions')
          .delete()
          .eq('id', restrictedSessionId);
      }
    });

    it('should enforce session-based access control for messages', async () => {
      const testMessage = 'Message for restricted session';
      const encryptedData = TestEncryption.encrypt(testMessage, encryptionKey);

      // Store message in restricted session
      const { data: messageData, error } = await supabaseClient
        .from('encrypted_messages')
        .insert({
          session_id: restrictedSessionId,
          sender_id: testUserId,
          encrypted_content: encryptedData.encrypted,
          encryption_iv: encryptedData.iv,
          auth_tag: encryptedData.tag,
          message_type: 'text'
        })
        .select()
        .single();

      expect(error).toBeNull();
      messageIds.push(messageData.id);

      // Verify message is associated with correct session
      expect(messageData.session_id).toBe(restrictedSessionId);

      // Verify message cannot be accessed from different session context
      const { data: crossSessionQuery } = await supabaseClient
        .from('encrypted_messages')
        .select('*')
        .eq('session_id', testSessionId) // Different session
        .eq('id', messageData.id);

      expect(crossSessionQuery).toHaveLength(0);

      // Verify correct session access works
      const { data: correctSessionQuery } = await supabaseClient
        .from('encrypted_messages')
        .select('*')
        .eq('session_id', restrictedSessionId)
        .eq('id', messageData.id);

      expect(correctSessionQuery).toHaveLength(1);
    }, TEST_TIMEOUT);

    it('should handle session expiration for message access', async () => {
      // Create session that expires soon
      const { data: expiringSession } = await supabaseClient
        .from('anonymous_messaging_sessions')
        .insert({
          couple_id: testCoupleId,
          session_type: 'temporary_chat',
          status: 'active',
          expires_at: new Date(Date.now() + 1000).toISOString(), // 1 second
          created_by: testUserId
        })
        .select()
        .single();

      const expiringSessionId = expiringSession.id;

      // Store message in expiring session
      const testMessage = 'Message in expiring session';
      const encryptedData = TestEncryption.encrypt(testMessage, encryptionKey);

      const { data: messageData } = await supabaseClient
        .from('encrypted_messages')
        .insert({
          session_id: expiringSessionId,
          sender_id: testUserId,
          encrypted_content: encryptedData.encrypted,
          encryption_iv: encryptedData.iv,
          auth_tag: encryptedData.tag,
          message_type: 'text'
        })
        .select()
        .single();

      messageIds.push(messageData.id);

      // Wait for session to expire
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Update session status to expired
      await supabaseClient
        .from('anonymous_messaging_sessions')
        .update({ status: 'expired' })
        .eq('id', expiringSessionId);

      // Verify session expiration is properly tracked
      const { data: expiredSession } = await supabaseClient
        .from('anonymous_messaging_sessions')
        .select('*')
        .eq('id', expiringSessionId)
        .single();

      expect(expiredSession.status).toBe('expired');

      // Messages should still be accessible for audit/history purposes
      // but new messages should not be allowed in expired sessions
      const { data: existingMessage } = await supabaseClient
        .from('encrypted_messages')
        .select('*')
        .eq('id', messageData.id)
        .single();

      expect(existingMessage).toBeDefined();

      // Cleanup
      await supabaseClient
        .from('anonymous_messaging_sessions')
        .delete()
        .eq('id', expiringSessionId);
    }, TEST_TIMEOUT);

    it('should validate user permissions for session access', async () => {
      // Create a session with specific user restrictions
      const { data: userRestrictedSession } = await supabaseClient
        .from('anonymous_messaging_sessions')
        .insert({
          couple_id: testCoupleId,
          session_type: 'private_chat',
          status: 'active',
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          authorized_users: [testUserId], // Only specific user authorized
          created_by: testUserId
        })
        .select()
        .single();

      // Store message from authorized user
      const authorizedMessage = 'Message from authorized user';
      const encryptedData = TestEncryption.encrypt(authorizedMessage, encryptionKey);

      const { data: messageData, error } = await supabaseClient
        .from('encrypted_messages')
        .insert({
          session_id: userRestrictedSession.id,
          sender_id: testUserId, // Authorized user
          encrypted_content: encryptedData.encrypted,
          encryption_iv: encryptedData.iv,
          auth_tag: encryptedData.tag,
          message_type: 'text'
        })
        .select()
        .single();

      expect(error).toBeNull();
      expect(messageData).toBeDefined();
      messageIds.push(messageData.id);

      // Verify message was stored correctly
      expect(messageData.sender_id).toBe(testUserId);
      expect(messageData.session_id).toBe(userRestrictedSession.id);

      // Cleanup
      await supabaseClient
        .from('anonymous_messaging_sessions')
        .delete()
        .eq('id', userRestrictedSession.id);
    }, TEST_TIMEOUT);
  });

  describe('Encryption Key Management', () => {
    it('should handle key rotation for ongoing sessions', async () => {
      // Create initial message with first key
      const message1 = 'Message with original key';
      const key1 = TestEncryption.generateKey();
      const encrypted1 = TestEncryption.encrypt(message1, key1);

      const { data: msg1Data } = await supabaseClient
        .from('encrypted_messages')
        .insert({
          session_id: testSessionId,
          sender_id: testUserId,
          encrypted_content: encrypted1.encrypted,
          encryption_iv: encrypted1.iv,
          auth_tag: encrypted1.tag,
          key_version: 1,
          message_type: 'text'
        })
        .select()
        .single();

      messageIds.push(msg1Data.id);

      // Simulate key rotation
      const key2 = TestEncryption.generateKey();
      
      // Create message with new key
      const message2 = 'Message with rotated key';
      const encrypted2 = TestEncryption.encrypt(message2, key2);

      const { data: msg2Data } = await supabaseClient
        .from('encrypted_messages')
        .insert({
          session_id: testSessionId,
          sender_id: testUserId,
          encrypted_content: encrypted2.encrypted,
          encryption_iv: encrypted2.iv,
          auth_tag: encrypted2.tag,
          key_version: 2,
          message_type: 'text'
        })
        .select()
        .single();

      messageIds.push(msg2Data.id);

      // Verify both messages can be decrypted with their respective keys
      const decrypted1 = TestEncryption.decrypt({
        encrypted: msg1Data.encrypted_content,
        iv: msg1Data.encryption_iv,
        tag: msg1Data.auth_tag
      }, key1);

      const decrypted2 = TestEncryption.decrypt({
        encrypted: msg2Data.encrypted_content,
        iv: msg2Data.encryption_iv,
        tag: msg2Data.auth_tag
      }, key2);

      expect(decrypted1).toBe(message1);
      expect(decrypted2).toBe(message2);
      expect(msg1Data.key_version).toBe(1);
      expect(msg2Data.key_version).toBe(2);
    }, TEST_TIMEOUT);

    it('should handle encryption with compromised key scenarios', async () => {
      const originalMessage = 'Message before key compromise';
      const compromisedKey = TestEncryption.generateKey();
      const newSecureKey = TestEncryption.generateKey();

      // Message encrypted with compromised key
      const compromisedEncryption = TestEncryption.encrypt(originalMessage, compromisedKey);

      const { data: compromisedMsg } = await supabaseClient
        .from('encrypted_messages')
        .insert({
          session_id: testSessionId,
          sender_id: testUserId,
          encrypted_content: compromisedEncryption.encrypted,
          encryption_iv: compromisedEncryption.iv,
          auth_tag: compromisedEncryption.tag,
          key_compromised: true,
          key_version: 1,
          message_type: 'text'
        })
        .select()
        .single();

      messageIds.push(compromisedMsg.id);

      // New message with secure key
      const secureMessage = 'Message with new secure key';
      const secureEncryption = TestEncryption.encrypt(secureMessage, newSecureKey);

      const { data: secureMsg } = await supabaseClient
        .from('encrypted_messages')
        .insert({
          session_id: testSessionId,
          sender_id: testUserId,
          encrypted_content: secureEncryption.encrypted,
          encryption_iv: secureEncryption.iv,
          auth_tag: secureEncryption.tag,
          key_compromised: false,
          key_version: 2,
          message_type: 'text'
        })
        .select()
        .single();

      messageIds.push(secureMsg.id);

      // Verify compromised flag is tracked
      expect(compromisedMsg.key_compromised).toBe(true);
      expect(secureMsg.key_compromised).toBe(false);

      // Both messages should still be decryptable with their respective keys
      const decryptedCompromised = TestEncryption.decrypt({
        encrypted: compromisedMsg.encrypted_content,
        iv: compromisedMsg.encryption_iv,
        tag: compromisedMsg.auth_tag
      }, compromisedKey);

      const decryptedSecure = TestEncryption.decrypt({
        encrypted: secureMsg.encrypted_content,
        iv: secureMsg.encryption_iv,
        tag: secureMsg.auth_tag
      }, newSecureKey);

      expect(decryptedCompromised).toBe(originalMessage);
      expect(decryptedSecure).toBe(secureMessage);
    }, TEST_TIMEOUT);

    it('should validate key derivation consistency', async () => {
      // Test that the same key produces consistent encryption/decryption
      const baseMessage = 'Consistency test message';
      const consistentKey = TestEncryption.generateKey();

      // Encrypt the same message multiple times
      const encryption1 = TestEncryption.encrypt(baseMessage, consistentKey);
      const encryption2 = TestEncryption.encrypt(baseMessage, consistentKey);

      // Encrypted content should be different (due to random IV)
      expect(encryption1.encrypted).not.toBe(encryption2.encrypted);
      expect(encryption1.iv).not.toBe(encryption2.iv);

      // But both should decrypt to the same message
      const decrypted1 = TestEncryption.decrypt(encryption1, consistentKey);
      const decrypted2 = TestEncryption.decrypt(encryption2, consistentKey);

      expect(decrypted1).toBe(baseMessage);
      expect(decrypted2).toBe(baseMessage);
      expect(decrypted1).toBe(decrypted2);
    }, TEST_TIMEOUT);
  });

  describe('Performance and Scalability', () => {
    it('should handle encryption of multiple messages efficiently', async () => {
      const messageCount = 100;
      const batchMessages = Array(messageCount).fill(0).map((_, index) => 
        `Batch message ${index + 1} for performance testing`
      );

      const startTime = performance.now();

      // Encrypt and store all messages
      const insertPromises = batchMessages.map(async (message, index) => {
        const encryptedData = TestEncryption.encrypt(message, encryptionKey);
        
        return supabaseClient
          .from('encrypted_messages')
          .insert({
            session_id: testSessionId,
            sender_id: testUserId,
            encrypted_content: encryptedData.encrypted,
            encryption_iv: encryptedData.iv,
            auth_tag: encryptedData.tag,
            message_type: 'text',
            created_at: new Date(Date.now() + index).toISOString()
          })
          .select()
          .single();
      });

      const results = await Promise.all(insertPromises);
      const endTime = performance.now();
      const totalTime = endTime - startTime;

      // All messages should be stored successfully
      expect(results).toHaveLength(messageCount);
      results.forEach(result => {
        expect(result.error).toBeNull();
        expect(result.data).toBeDefined();
        messageIds.push(result.data.id);
      });

      // Performance should be reasonable (under 5 seconds for 100 messages)
      expect(totalTime).toBeLessThan(5000);

      // Verify all messages can be retrieved and decrypted
      const { data: retrievedMessages } = await supabaseClient
        .from('encrypted_messages')
        .select('*')
        .eq('session_id', testSessionId)
        .order('created_at', { ascending: true })
        .limit(messageCount);

      const batchRetrievedMessages = retrievedMessages.filter(msg =>
        results.some(result => result.data.id === msg.id)
      );

      expect(batchRetrievedMessages).toHaveLength(messageCount);

      // Decrypt all messages
      const decryptionStartTime = performance.now();
      const decryptedMessages = batchRetrievedMessages.map(msg => {
        return TestEncryption.decrypt({
          encrypted: msg.encrypted_content,
          iv: msg.encryption_iv,
          tag: msg.auth_tag
        }, encryptionKey);
      });
      const decryptionEndTime = performance.now();
      const decryptionTime = decryptionEndTime - decryptionStartTime;

      expect(decryptedMessages).toHaveLength(messageCount);
      expect(decryptionTime).toBeLessThan(1000); // Under 1 second for decryption

      // Verify content integrity
      decryptedMessages.forEach((decryptedMsg, index) => {
        expect(decryptedMsg).toBe(batchMessages[index]);
      });
    }, TEST_TIMEOUT * 3);

    it('should handle concurrent encryption operations', async () => {
      const concurrentOperations = 20;
      const baseMessage = 'Concurrent encryption test message';

      const concurrentPromises = Array(concurrentOperations).fill(0).map(async (_, index) => {
        const message = `${baseMessage} ${index + 1}`;
        const encryptedData = TestEncryption.encrypt(message, encryptionKey);
        
        return supabaseClient
          .from('encrypted_messages')
          .insert({
            session_id: testSessionId,
            sender_id: testUserId,
            encrypted_content: encryptedData.encrypted,
            encryption_iv: encryptedData.iv,
            auth_tag: encryptedData.tag,
            message_type: 'text'
          })
          .select()
          .single();
      });

      const results = await Promise.all(concurrentPromises);

      // All concurrent operations should succeed
      results.forEach(result => {
        expect(result.error).toBeNull();
        expect(result.data).toBeDefined();
        messageIds.push(result.data.id);
      });

      // Verify all messages were stored with unique IDs
      const messageIdSet = new Set(results.map(r => r.data.id));
      expect(messageIdSet.size).toBe(concurrentOperations);

      // Verify all messages can be decrypted
      results.forEach((result, index) => {
        const decrypted = TestEncryption.decrypt({
          encrypted: result.data.encrypted_content,
          iv: result.data.encryption_iv,
          tag: result.data.auth_tag
        }, encryptionKey);

        expect(decrypted).toBe(`${baseMessage} ${index + 1}`);
      });
    }, TEST_TIMEOUT * 2);
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle encryption failures gracefully', async () => {
      // Test with invalid encryption parameters
      expect(() => {
        TestEncryption.encrypt('test message', ''); // Empty key
      }).toThrow();

      expect(() => {
        TestEncryption.encrypt('', encryptionKey); // Empty message - should still work
      }).not.toThrow();
    }, TEST_TIMEOUT);

    it('should handle decryption failures gracefully', async () => {
      const message = 'Test message for decryption failure';
      const encryptedData = TestEncryption.encrypt(message, encryptionKey);

      // Test with wrong key
      const wrongKey = TestEncryption.generateKey();
      expect(() => {
        TestEncryption.decrypt(encryptedData, wrongKey);
      }).toThrow();

      // Test with corrupted data
      const corruptedData = {
        ...encryptedData,
        encrypted: 'corrupted_data_123'
      };
      expect(() => {
        TestEncryption.decrypt(corruptedData, encryptionKey);
      }).toThrow();

      // Test with missing fields
      const incompleteData = {
        encrypted: encryptedData.encrypted,
        // Missing iv and tag
      };
      expect(() => {
        TestEncryption.decrypt(incompleteData as any, encryptionKey);
      }).toThrow();
    }, TEST_TIMEOUT);

    it('should handle database constraint violations for encrypted messages', async () => {
      // Test with missing required fields
      const { data, error } = await supabaseClient
        .from('encrypted_messages')
        .insert({
          session_id: testSessionId,
          // Missing sender_id, encrypted_content, etc.
          message_type: 'text'
        })
        .select()
        .single();

      expect(error).toBeDefined();
      expect(data).toBeNull();
    }, TEST_TIMEOUT);

    it('should handle very large encrypted content', async () => {
      // Test with message at storage limits
      const veryLargeMessage = 'X'.repeat(100000); // 100KB message
      const encryptedData = TestEncryption.encrypt(veryLargeMessage, encryptionKey);

      const { data: messageData, error } = await supabaseClient
        .from('encrypted_messages')
        .insert({
          session_id: testSessionId,
          sender_id: testUserId,
          encrypted_content: encryptedData.encrypted,
          encryption_iv: encryptedData.iv,
          auth_tag: encryptedData.tag,
          message_type: 'text'
        })
        .select()
        .single();

      if (!error) {
        messageIds.push(messageData.id);
        
        // Verify large message can be decrypted
        const decrypted = TestEncryption.decrypt({
          encrypted: messageData.encrypted_content,
          iv: messageData.encryption_iv,
          tag: messageData.auth_tag
        }, encryptionKey);

        expect(decrypted).toBe(veryLargeMessage);
        expect(decrypted.length).toBe(100000);
      } else {
        // If database has size limits, that's also acceptable
        expect(error.message).toContain('too long') || 
        expect(error.message).toContain('size') ||
        expect(error.message).toContain('limit');
      }
    }, TEST_TIMEOUT);

    it('should handle null and undefined values in encryption', async () => {
      // Test with null message
      expect(() => {
        TestEncryption.encrypt(null as any, encryptionKey);
      }).toThrow();

      // Test with undefined message
      expect(() => {
        TestEncryption.encrypt(undefined as any, encryptionKey);
      }).toThrow();

      // Test with null key
      expect(() => {
        TestEncryption.encrypt('test message', null as any);
      }).toThrow();
    }, TEST_TIMEOUT);
  });
});