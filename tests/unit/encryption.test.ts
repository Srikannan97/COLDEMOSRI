/**
 * @test Encryption/Decryption Functionality Tests
 * @description Comprehensive tests for message encryption and anonymous data protection
 * @author Testing Agent - Security Specialist
 */

import { describe, it, expect, beforeAll } from '@jest/globals';
import * as crypto from 'crypto';

// Mock encryption utilities for anonymous messaging
class AnonymousEncryption {
  private static readonly ALGORITHM = 'aes-256-gcm';
  private static readonly KEY_LENGTH = 32;
  private static readonly IV_LENGTH = 16;
  private static readonly TAG_LENGTH = 16;

  static generateKey(): string {
    return crypto.randomBytes(this.KEY_LENGTH).toString('hex');
  }

  static encrypt(plaintext: string, key: string): { 
    encrypted: string; 
    iv: string; 
    tag: string; 
  } {
    const keyBuffer = Buffer.from(key, 'hex');
    const iv = crypto.randomBytes(this.IV_LENGTH);
    const cipher = crypto.createCipheriv('aes-256-gcm', keyBuffer, iv);
    cipher.setAAD(Buffer.from('anonymous-message'));

    let encrypted = cipher.update(plaintext, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const tag = cipher.getAuthTag();

    return {
      encrypted,
      iv: iv.toString('hex'),
      tag: tag.toString('hex')
    };
  }

  static decrypt(encrypted: string, key: string, iv: string, tag: string): string {
    const keyBuffer = Buffer.from(key, 'hex');
    const ivBuffer = Buffer.from(iv, 'hex');
    const tagBuffer = Buffer.from(tag, 'hex');
    
    const decipher = crypto.createDecipheriv('aes-256-gcm', keyBuffer, ivBuffer);
    decipher.setAAD(Buffer.from('anonymous-message'));
    decipher.setAuthTag(tagBuffer);

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  static hashAnonymousId(userId: string, sessionId: string): string {
    return crypto
      .createHash('sha256')
      .update(`${userId}:${sessionId}:anonymous`)
      .digest('hex')
      .substring(0, 32);
  }

  static generateAnonymousToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  static obfuscateData(data: any, fields: string[]): any {
    const obfuscated = { ...data };
    
    fields.forEach(field => {
      if (obfuscated[field]) {
        obfuscated[field] = this.hashValue(obfuscated[field]);
      }
    });

    return obfuscated;
  }

  private static hashValue(value: string): string {
    return crypto
      .createHash('sha256')
      .update(value)
      .digest('hex')
      .substring(0, 16) + '***';
  }
}

describe('Anonymous Messaging Encryption Tests', () => {
  let testKey: string;

  beforeAll(() => {
    testKey = AnonymousEncryption.generateKey();
  });

  describe('Key Generation', () => {
    it('should generate unique encryption keys', () => {
      const key1 = AnonymousEncryption.generateKey();
      const key2 = AnonymousEncryption.generateKey();
      
      expect(key1).not.toBe(key2);
      expect(key1).toHaveLength(64); // 32 bytes * 2 (hex)
      expect(key2).toHaveLength(64);
    });

    it('should generate cryptographically secure keys', () => {
      const keys = Array(100).fill(null).map(() => AnonymousEncryption.generateKey());
      const uniqueKeys = new Set(keys);
      
      expect(uniqueKeys.size).toBe(100); // All keys should be unique
    });
  });

  describe('Message Encryption/Decryption', () => {
    it('should encrypt and decrypt messages correctly', () => {
      const originalMessage = 'This is a confidential anonymous message';
      
      const encrypted = AnonymousEncryption.encrypt(originalMessage, testKey);
      const decrypted = AnonymousEncryption.decrypt(
        encrypted.encrypted, 
        testKey, 
        encrypted.iv, 
        encrypted.tag
      );

      expect(decrypted).toBe(originalMessage);
    });

    it('should produce different ciphertexts for same message', () => {
      const message = 'Same message content';
      
      const encrypted1 = AnonymousEncryption.encrypt(message, testKey);
      const encrypted2 = AnonymousEncryption.encrypt(message, testKey);

      expect(encrypted1.encrypted).not.toBe(encrypted2.encrypted);
      expect(encrypted1.iv).not.toBe(encrypted2.iv);
    });

    it('should handle empty messages', () => {
      const emptyMessage = '';
      
      const encrypted = AnonymousEncryption.encrypt(emptyMessage, testKey);
      const decrypted = AnonymousEncryption.decrypt(
        encrypted.encrypted, 
        testKey, 
        encrypted.iv, 
        encrypted.tag
      );

      expect(decrypted).toBe(emptyMessage);
    });

    it('should handle Unicode characters', () => {
      const unicodeMessage = '🔒 Secure message with émojis and ñón-ÁSCII chars 中文';
      
      const encrypted = AnonymousEncryption.encrypt(unicodeMessage, testKey);
      const decrypted = AnonymousEncryption.decrypt(
        encrypted.encrypted, 
        testKey, 
        encrypted.iv, 
        encrypted.tag
      );

      expect(decrypted).toBe(unicodeMessage);
    });

    it('should handle large messages', () => {
      const largeMessage = 'A'.repeat(10000); // 10KB message
      
      const encrypted = AnonymousEncryption.encrypt(largeMessage, testKey);
      const decrypted = AnonymousEncryption.decrypt(
        encrypted.encrypted, 
        testKey, 
        encrypted.iv, 
        encrypted.tag
      );

      expect(decrypted).toBe(largeMessage);
    });
  });

  describe('Encryption Security', () => {
    it('should fail decryption with wrong key', () => {
      const message = 'Secret message';
      const wrongKey = AnonymousEncryption.generateKey();
      
      const encrypted = AnonymousEncryption.encrypt(message, testKey);
      
      expect(() => {
        AnonymousEncryption.decrypt(
          encrypted.encrypted, 
          wrongKey, 
          encrypted.iv, 
          encrypted.tag
        );
      }).toThrow();
    });

    it('should fail decryption with tampered ciphertext', () => {
      const message = 'Integrity protected message';
      
      const encrypted = AnonymousEncryption.encrypt(message, testKey);
      const tamperedCiphertext = encrypted.encrypted.substring(0, encrypted.encrypted.length - 2) + 'XX';
      
      expect(() => {
        AnonymousEncryption.decrypt(
          tamperedCiphertext, 
          testKey, 
          encrypted.iv, 
          encrypted.tag
        );
      }).toThrow();
    });

    it('should fail decryption with wrong IV', () => {
      const message = 'IV protected message';
      const wrongIv = crypto.randomBytes(16).toString('hex');
      
      const encrypted = AnonymousEncryption.encrypt(message, testKey);
      
      expect(() => {
        AnonymousEncryption.decrypt(
          encrypted.encrypted, 
          testKey, 
          wrongIv, 
          encrypted.tag
        );
      }).toThrow();
    });

    it('should fail decryption with wrong authentication tag', () => {
      const message = 'Authenticated message';
      const wrongTag = crypto.randomBytes(16).toString('hex');
      
      const encrypted = AnonymousEncryption.encrypt(message, testKey);
      
      expect(() => {
        AnonymousEncryption.decrypt(
          encrypted.encrypted, 
          testKey, 
          encrypted.iv, 
          wrongTag
        );
      }).toThrow();
    });
  });

  describe('Anonymous ID Generation', () => {
    it('should generate consistent anonymous IDs', () => {
      const userId = 'user-123';
      const sessionId = 'session-456';
      
      const id1 = AnonymousEncryption.hashAnonymousId(userId, sessionId);
      const id2 = AnonymousEncryption.hashAnonymousId(userId, sessionId);
      
      expect(id1).toBe(id2);
      expect(id1).toHaveLength(32);
    });

    it('should generate different IDs for different users', () => {
      const sessionId = 'session-789';
      
      const id1 = AnonymousEncryption.hashAnonymousId('user-1', sessionId);
      const id2 = AnonymousEncryption.hashAnonymousId('user-2', sessionId);
      
      expect(id1).not.toBe(id2);
    });

    it('should generate different IDs for different sessions', () => {
      const userId = 'user-456';
      
      const id1 = AnonymousEncryption.hashAnonymousId(userId, 'session-1');
      const id2 = AnonymousEncryption.hashAnonymousId(userId, 'session-2');
      
      expect(id1).not.toBe(id2);
    });

    it('should not reveal user information from anonymous ID', () => {
      const userId = 'john.doe@example.com';
      const sessionId = 'matchmaking-session-123';
      
      const anonymousId = AnonymousEncryption.hashAnonymousId(userId, sessionId);
      
      expect(anonymousId).not.toContain('john');
      expect(anonymousId).not.toContain('doe');
      expect(anonymousId).not.toContain('example.com');
      expect(anonymousId).not.toContain('matchmaking');
    });
  });

  describe('Anonymous Token Generation', () => {
    it('should generate unique access tokens', () => {
      const token1 = AnonymousEncryption.generateAnonymousToken();
      const token2 = AnonymousEncryption.generateAnonymousToken();
      
      expect(token1).not.toBe(token2);
      expect(token1).toHaveLength(64);
      expect(token2).toHaveLength(64);
    });

    it('should generate cryptographically secure tokens', () => {
      const tokens = Array(1000).fill(null).map(() => 
        AnonymousEncryption.generateAnonymousToken()
      );
      const uniqueTokens = new Set(tokens);
      
      expect(uniqueTokens.size).toBe(1000);
    });
  });

  describe('Data Obfuscation', () => {
    it('should obfuscate sensitive fields', () => {
      const sensitiveData = {
        id: 'user-123',
        email: 'user@example.com',
        name: 'John Doe',
        phone: '+1234567890',
        message: 'Private message content'
      };
      
      const obfuscated = AnonymousEncryption.obfuscateData(
        sensitiveData, 
        ['email', 'name', 'phone']
      );
      
      expect(obfuscated.id).toBe(sensitiveData.id); // Not obfuscated
      expect(obfuscated.message).toBe(sensitiveData.message); // Not obfuscated
      expect(obfuscated.email).not.toBe(sensitiveData.email);
      expect(obfuscated.name).not.toBe(sensitiveData.name);
      expect(obfuscated.phone).not.toBe(sensitiveData.phone);
      
      // Check obfuscated fields end with '***'
      expect(obfuscated.email).toMatch(/.*\*\*\*$/);
      expect(obfuscated.name).toMatch(/.*\*\*\*$/);
      expect(obfuscated.phone).toMatch(/.*\*\*\*$/);
    });

    it('should handle missing fields gracefully', () => {
      const data = {
        id: 'user-456',
        name: 'Jane Doe'
      };
      
      const obfuscated = AnonymousEncryption.obfuscateData(
        data, 
        ['email', 'phone', 'address'] // Fields that don't exist
      );
      
      expect(obfuscated).toEqual(data); // Should remain unchanged
    });
  });

  describe('Performance Tests', () => {
    it('should encrypt messages quickly', () => {
      const message = 'Performance test message';
      const iterations = 1000;
      
      const start = performance.now();
      
      for (let i = 0; i < iterations; i++) {
        AnonymousEncryption.encrypt(message, testKey);
      }
      
      const end = performance.now();
      const avgTime = (end - start) / iterations;
      
      expect(avgTime).toBeLessThan(5); // Average under 5ms per encryption
    });

    it('should decrypt messages quickly', () => {
      const message = 'Performance test message';
      const encrypted = AnonymousEncryption.encrypt(message, testKey);
      const iterations = 1000;
      
      const start = performance.now();
      
      for (let i = 0; i < iterations; i++) {
        AnonymousEncryption.decrypt(
          encrypted.encrypted, 
          testKey, 
          encrypted.iv, 
          encrypted.tag
        );
      }
      
      const end = performance.now();
      const avgTime = (end - start) / iterations;
      
      expect(avgTime).toBeLessThan(5); // Average under 5ms per decryption
    });

    it('should generate anonymous IDs quickly', () => {
      const iterations = 10000;
      
      const start = performance.now();
      
      for (let i = 0; i < iterations; i++) {
        AnonymousEncryption.hashAnonymousId(`user-${i}`, `session-${i}`);
      }
      
      const end = performance.now();
      const avgTime = (end - start) / iterations;
      
      expect(avgTime).toBeLessThan(1); // Average under 1ms per hash
    });
  });
});

describe('End-to-End Encryption Flow', () => {
  it('should handle complete anonymous messaging flow', () => {
    const senderUserId = 'sender-123';
    const receiverUserId = 'receiver-456';
    const sessionId = 'anonymous-session-789';
    const originalMessage = 'Confidential anonymous message between users';

    // 1. Generate anonymous IDs
    const senderAnonId = AnonymousEncryption.hashAnonymousId(senderUserId, sessionId);
    const receiverAnonId = AnonymousEncryption.hashAnonymousId(receiverUserId, sessionId);

    // 2. Generate session key
    const sessionKey = AnonymousEncryption.generateKey();

    // 3. Encrypt message
    const encryptedMessage = AnonymousEncryption.encrypt(originalMessage, sessionKey);

    // 4. Create anonymous message record
    const messageRecord = {
      session_id: sessionId,
      sender_anonymous_id: senderAnonId,
      receiver_anonymous_id: receiverAnonId,
      encrypted_content: encryptedMessage.encrypted,
      encryption_iv: encryptedMessage.iv,
      auth_tag: encryptedMessage.tag,
      created_at: new Date().toISOString()
    };

    // 5. Decrypt message (receiver side)
    const decryptedMessage = AnonymousEncryption.decrypt(
      messageRecord.encrypted_content,
      sessionKey,
      messageRecord.encryption_iv,
      messageRecord.auth_tag
    );

    // Verify complete flow
    expect(senderAnonId).toHaveLength(32);
    expect(receiverAnonId).toHaveLength(32);
    expect(senderAnonId).not.toBe(receiverAnonId);
    expect(decryptedMessage).toBe(originalMessage);
    expect(messageRecord.sender_anonymous_id).not.toContain(senderUserId);
    expect(messageRecord.receiver_anonymous_id).not.toContain(receiverUserId);
  });
});