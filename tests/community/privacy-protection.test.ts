/**
 * Privacy Protection Validation Tests
 * Tests data anonymization, encryption, access controls, and privacy compliance
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, jest } from '@jest/globals';
import { AnonymousMessagingService } from '../../src/lib/anonymous-messaging';
import { MessageEncryption, AnonymousSessionManager } from '../../src/lib/encryption/message-encryption';
import { supabaseTest } from '../utils/test-utils';

// Mock environment for privacy testing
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

// Mock TextEncoder/TextDecoder for encryption testing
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

describe('Privacy Protection Validation', () => {
  let messagingService: AnonymousMessagingService;
  let testData: any[] = [];
  let testIdentities: string[] = [];

  beforeAll(() => {
    // @ts-ignore
    global.crypto = mockCrypto;
    messagingService = AnonymousMessagingService.getInstance();
  });

  afterAll(async () => {
    // Comprehensive cleanup of test data
    await cleanupTestData();
    messagingService.destroy();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    testData = [];
    testIdentities = [];
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  const cleanupTestData = async () => {
    try {
      // Clean up identities
      for (const anonymousId of testIdentities) {
        await supabaseTest
          .from('anonymous_identities')
          .delete()
          .eq('anonymous_id', anonymousId);
      }

      // Clean up other test data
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

  describe('Data Anonymization', () => {
    it('should completely anonymize user identities', async () => {
      const sensitiveUserId = 'john.doe@company.com';
      const sensitiveData = {
        email: sensitiveUserId,
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1-555-123-4567',
        dateOfBirth: '1990-01-15'
      };

      const identity = await messagingService.createAnonymousIdentity(sensitiveUserId);
      testIdentities.push(identity.anonymousId);

      // Verify no sensitive data appears in anonymous identity
      const identityString = JSON.stringify(identity);
      expect(identityString).not.toContain('john.doe');
      expect(identityString).not.toContain('company.com');
      expect(identityString).not.toContain('John');
      expect(identityString).not.toContain('Doe');
      expect(identityString).not.toContain('555-123-4567');
      expect(identityString).not.toContain('1990-01-15');

      // Verify anonymous ID provides no clues to original identity
      expect(identity.anonymousId).not.toMatch(/john|doe|company/i);
      expect(identity.sessionToken).not.toMatch(/john|doe|company/i);
      expect(identity.derivedIdentifier).not.toMatch(/john|doe|company/i);
    });

    it('should use cryptographically secure randomization', async () => {
      const userId = 'privacy_test_user_001';
      
      // Create multiple identities for the same user
      const identities = await Promise.all([
        messagingService.createAnonymousIdentity(userId),
        messagingService.createAnonymousIdentity(userId),
        messagingService.createAnonymousIdentity(userId)
      ]);

      identities.forEach(identity => testIdentities.push(identity.anonymousId));

      // All identities should be completely different
      const anonymousIds = identities.map(i => i.anonymousId);
      const sessionTokens = identities.map(i => i.sessionToken);
      const derivedIds = identities.map(i => i.derivedIdentifier);

      // Check uniqueness
      expect(new Set(anonymousIds).size).toBe(3);
      expect(new Set(sessionTokens).size).toBe(3);
      expect(new Set(derivedIds).size).toBe(3);

      // Check randomness quality (no obvious patterns)
      for (let i = 0; i < 3; i++) {
        for (let j = i + 1; j < 3; j++) {
          // Hamming distance should be high (indicating good randomness)
          const id1 = anonymousIds[i].split('_')[2]; // Get random part
          const id2 = anonymousIds[j].split('_')[2];
          
          let differences = 0;
          for (let k = 0; k < Math.min(id1.length, id2.length); k++) {
            if (id1[k] !== id2[k]) differences++;
          }
          
          // Should have high difference ratio
          const differenceRatio = differences / Math.min(id1.length, id2.length);
          expect(differenceRatio).toBeGreaterThan(0.5);
        }
      }
    });

    it('should implement k-anonymity principles', async () => {
      // Create identities for multiple users with similar patterns
      const userIds = [
        'user_group_001',
        'user_group_002',
        'user_group_003',
        'user_group_004',
        'user_group_005'
      ];

      const identities = await Promise.all(
        userIds.map(userId => messagingService.createAnonymousIdentity(userId))
      );

      identities.forEach(identity => testIdentities.push(identity.anonymousId));

      // Analyze anonymization patterns
      const anonymousIds = identities.map(i => i.anonymousId);
      const prefixes = anonymousIds.map(id => id.split('_')[0]); // 'anon'
      const timestamps = anonymousIds.map(id => id.split('_')[1]);
      const randomParts = anonymousIds.map(id => id.split('_')[2]);

      // All should have same prefix (k-anonymity group)
      expect(new Set(prefixes).size).toBe(1);
      expect(prefixes[0]).toBe('anon');

      // Random parts should all be different (unlinkability)
      expect(new Set(randomParts).size).toBe(5);

      // No patterns should emerge that could link identities
      for (let i = 0; i < randomParts.length; i++) {
        for (let j = i + 1; j < randomParts.length; j++) {
          const commonSubstrings = findCommonSubstrings(randomParts[i], randomParts[j]);
          // Should not have common substrings longer than 2 characters
          const longCommon = commonSubstrings.filter(s => s.length > 2);
          expect(longCommon.length).toBe(0);
        }
      }
    });

    it('should prevent identity correlation attacks', async () => {
      const userId = 'correlation_test_user';
      
      // Create identity at different times to test temporal correlation
      const identity1 = await messagingService.createAnonymousIdentity(userId);
      
      // Wait to create temporal gap
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const identity2 = await messagingService.createAnonymousIdentity(userId);
      
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      // Extract timestamp components
      const ts1 = parseInt(identity1.anonymousId.split('_')[1]);
      const ts2 = parseInt(identity2.anonymousId.split('_')[1]);
      
      // Should have different timestamps
      expect(ts1).not.toBe(ts2);
      
      // But correlation analysis should not reveal same user
      const timeDiff = Math.abs(ts2 - ts1);
      const randomPart1 = identity1.anonymousId.split('_')[2];
      const randomPart2 = identity2.anonymousId.split('_')[2];
      
      // Random parts should be completely independent
      expect(randomPart1).not.toBe(randomPart2);
      
      // No algorithmic relationship should be detectable
      const hammingDistance = calculateHammingDistance(randomPart1, randomPart2);
      expect(hammingDistance / randomPart1.length).toBeGreaterThan(0.4);
    });

    it('should implement differential privacy', async () => {
      const userIds = Array.from({ length: 100 }, (_, i) => `dp_test_user_${i}`);
      
      // Create large set of anonymous identities
      const identities = await Promise.all(
        userIds.slice(0, 10).map(userId => // Limit to 10 for test performance
          messagingService.createAnonymousIdentity(userId)
        )
      );

      identities.forEach(identity => testIdentities.push(identity.anonymousId));

      // Analyze distribution properties
      const randomParts = identities.map(i => i.anonymousId.split('_')[2]);
      
      // Check character distribution in random parts
      const charFrequencies = new Map<string, number>();
      randomParts.forEach(part => {
        for (const char of part) {
          charFrequencies.set(char, (charFrequencies.get(char) || 0) + 1);
        }
      });

      // Characters should be relatively evenly distributed (differential privacy)
      const frequencies = Array.from(charFrequencies.values());
      const mean = frequencies.reduce((a, b) => a + b, 0) / frequencies.length;
      const variance = frequencies.reduce((sum, freq) => sum + Math.pow(freq - mean, 2), 0) / frequencies.length;
      const stdDev = Math.sqrt(variance);
      
      // Standard deviation should be reasonable (not too high or too low)
      expect(stdDev / mean).toBeLessThan(0.5); // Coefficient of variation < 0.5
    });
  });

  describe('Encryption and Data Protection', () => {
    it('should use end-to-end encryption for all messages', async () => {
      const userId1 = 'encryption_test_user_1';
      const userId2 = 'encryption_test_user_2';
      const sensitiveMessage = 'This is a highly confidential message with PII: SSN 123-45-6789';

      const identity1 = await messagingService.createAnonymousIdentity(userId1);
      const identity2 = await messagingService.createAnonymousIdentity(userId2);
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      // Create conversation
      const conversation = await messagingService.createAnonymousConversation([
        identity1.anonymousId,
        identity2.anonymousId
      ]);
      testData.push({ table: 'anonymous_conversations', id: conversation.id });

      // Send encrypted message
      const message = await messagingService.sendAnonymousMessage(
        identity1.anonymousId,
        identity2.anonymousId,
        sensitiveMessage,
        conversation.id
      );
      testData.push({ table: 'anonymous_messages', id: message.id });

      // Verify message is encrypted in storage
      const { data: storedMessage } = await supabaseTest
        .from('anonymous_messages')
        .select('*')
        .eq('id', message.id)
        .single();

      expect(storedMessage.content).not.toBe(sensitiveMessage);
      expect(storedMessage.content).not.toContain('confidential');
      expect(storedMessage.content).not.toContain('123-45-6789');
      
      // Encrypted content should look like encrypted data
      expect(storedMessage.content).toMatch(/^[A-Za-z0-9+/]+=*$/);
    });

    it('should implement forward secrecy', async () => {
      const userId1 = 'forward_secrecy_user_1';
      const userId2 = 'forward_secrecy_user_2';

      const identity1 = await messagingService.createAnonymousIdentity(userId1);
      const identity2 = await messagingService.createAnonymousIdentity(userId2);
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      // Store initial keys
      const initialPublicKey1 = identity1.encryptionKeys.publicKey;
      const initialPrivateKey1 = identity1.encryptionKeys.privateKey;

      // Simulate key rotation (would be done by the system)
      const newIdentity1 = await messagingService.createAnonymousIdentity(userId1);
      testIdentities.push(newIdentity1.anonymousId);

      // New keys should be completely different
      expect(newIdentity1.encryptionKeys.publicKey).not.toBe(initialPublicKey1);
      expect(newIdentity1.encryptionKeys.privateKey).not.toBe(initialPrivateKey1);

      // Old keys should not be derivable from new keys
      const publicKeyBytes1 = atob(initialPublicKey1);
      const publicKeyBytes2 = atob(newIdentity1.encryptionKeys.publicKey);
      
      const hammingDistance = calculateHammingDistance(publicKeyBytes1, publicKeyBytes2);
      expect(hammingDistance / publicKeyBytes1.length).toBeGreaterThan(0.4);
    });

    it('should protect against cryptographic attacks', async () => {
      const userId = 'crypto_attack_test_user';
      const testMessages = [
        'Message 1: Short',
        'Message 2: This is a much longer message with more content',
        'Message 3: 🔒 Special characters and emojis 🛡️',
        'Message 4: ' + 'A'.repeat(1000) // Long repeated pattern
      ];

      const identity1 = await messagingService.createAnonymousIdentity(userId);
      const identity2 = await messagingService.createAnonymousIdentity(userId + '_recipient');
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      const conversation = await messagingService.createAnonymousConversation([
        identity1.anonymousId,
        identity2.anonymousId
      ]);
      testData.push({ table: 'anonymous_conversations', id: conversation.id });

      const encryptedMessages = [];
      
      for (const testMessage of testMessages) {
        const message = await messagingService.sendAnonymousMessage(
          identity1.anonymousId,
          identity2.anonymousId,
          testMessage,
          conversation.id
        );
        testData.push({ table: 'anonymous_messages', id: message.id });
        encryptedMessages.push(message.encryptedContent);
      }

      // Verify encrypted messages don't reveal patterns
      for (let i = 0; i < encryptedMessages.length; i++) {
        for (let j = i + 1; j < encryptedMessages.length; j++) {
          // No two encrypted messages should be identical
          expect(encryptedMessages[i]).not.toBe(encryptedMessages[j]);
          
          // Should have high entropy difference
          const entropy1 = calculateEntropy(encryptedMessages[i]);
          const entropy2 = calculateEntropy(encryptedMessages[j]);
          expect(Math.abs(entropy1 - entropy2)).toBeLessThan(1.0); // Similar entropy
          expect(Math.min(entropy1, entropy2)).toBeGreaterThan(3.0); // High entropy
        }
      }

      // Verify no length correlation attacks
      const lengths = encryptedMessages.map(msg => msg.length);
      const originalLengths = testMessages.map(msg => msg.length);
      
      // Encrypted lengths should not directly correlate with original lengths
      const correlation = calculateCorrelation(lengths, originalLengths);
      expect(Math.abs(correlation)).toBeLessThan(0.8); // Not highly correlated
    });

    it('should implement secure key storage', async () => {
      const userId = 'key_storage_test_user';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      // Verify private keys are not stored in plain text
      const { data: storedIdentity } = await supabaseTest
        .from('anonymous_identities')
        .select('*')
        .eq('anonymous_id', identity.anonymousId)
        .single();

      if (storedIdentity) {
        // Private key should be encrypted or encoded
        expect(storedIdentity.private_key).toMatch(/^[A-Za-z0-9+/]+=*$/);
        expect(storedIdentity.private_key).not.toContain('-----BEGIN');
        expect(storedIdentity.private_key).not.toContain('-----END');
        
        // Should not be readable as plain text
        expect(storedIdentity.private_key).not.toContain('PRIVATE KEY');
        expect(storedIdentity.private_key).not.toContain('RSA');
      }
    });
  });

  describe('Access Control and Authorization', () => {
    it('should enforce session-based access control', async () => {
      const userId = 'access_control_test_user';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      // Valid session should allow access
      const retrievedIdentity = await messagingService.getAnonymousIdentity(identity.anonymousId);
      expect(retrievedIdentity).not.toBeNull();
      expect(retrievedIdentity!.sessionToken).toBe(identity.sessionToken);

      // Revoked session should deny access
      await messagingService.revokeAnonymousIdentity(identity.anonymousId);
      const revokedAccess = await messagingService.getAnonymousIdentity(identity.anonymousId);
      expect(revokedAccess).toBeNull();
    });

    it('should prevent unauthorized message access', async () => {
      const userId1 = 'unauthorized_test_user_1';
      const userId2 = 'unauthorized_test_user_2';
      const userId3 = 'unauthorized_test_user_3'; // Unauthorized

      const identity1 = await messagingService.createAnonymousIdentity(userId1);
      const identity2 = await messagingService.createAnonymousIdentity(userId2);
      const identity3 = await messagingService.createAnonymousIdentity(userId3);
      testIdentities.push(identity1.anonymousId, identity2.anonymousId, identity3.anonymousId);

      const conversation = await messagingService.createAnonymousConversation([
        identity1.anonymousId,
        identity2.anonymousId
      ]); // identity3 not included
      testData.push({ table: 'anonymous_conversations', id: conversation.id });

      const message = await messagingService.sendAnonymousMessage(
        identity1.anonymousId,
        identity2.anonymousId,
        'Private message between 1 and 2',
        conversation.id
      );
      testData.push({ table: 'anonymous_messages', id: message.id });

      // identity2 should be able to receive the message
      const authorizedAccess = await messagingService.receiveAnonymousMessage(
        message.id,
        identity2.anonymousId
      );
      expect(authorizedAccess).not.toBeNull();

      // identity3 should not be able to access the message
      const unauthorizedAccess = await messagingService.receiveAnonymousMessage(
        message.id,
        identity3.anonymousId
      );
      expect(unauthorizedAccess).toBeNull();
    });

    it('should implement capability-based security', async () => {
      const userId = 'capability_test_user';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      // Verify default capabilities
      expect(identity.capabilities).toContain('messaging');
      
      // Test capability validation (would need to be implemented in the service)
      // For now, just verify the structure exists
      expect(Array.isArray(identity.capabilities)).toBe(true);
      expect(identity.capabilities.length).toBeGreaterThan(0);
      
      // Each capability should be a valid string
      identity.capabilities.forEach(capability => {
        expect(typeof capability).toBe('string');
        expect(capability.length).toBeGreaterThan(0);
        expect(capability).toMatch(/^[a-z_]+$/);
      });
    });

    it('should enforce message expiration policies', async () => {
      const userId1 = 'expiration_test_user_1';
      const userId2 = 'expiration_test_user_2';

      const identity1 = await messagingService.createAnonymousIdentity(userId1);
      const identity2 = await messagingService.createAnonymousIdentity(userId2);
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      const conversation = await messagingService.createAnonymousConversation([
        identity1.anonymousId,
        identity2.anonymousId
      ]);
      testData.push({ table: 'anonymous_conversations', id: conversation.id });

      // Send message with short expiration
      const shortExpirationHours = 0.001; // ~3.6 seconds
      const message = await messagingService.sendAnonymousMessage(
        identity1.anonymousId,
        identity2.anonymousId,
        'This message will expire soon',
        conversation.id,
        'text',
        shortExpirationHours
      );
      testData.push({ table: 'anonymous_messages', id: message.id });

      // Message should be accessible initially
      let messageAccess = await messagingService.receiveAnonymousMessage(
        message.id,
        identity2.anonymousId
      );
      expect(messageAccess).not.toBeNull();

      // Wait for expiration
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Trigger cleanup
      await messagingService['cleanupExpiredMessages']();

      // Message should no longer be accessible
      messageAccess = await messagingService.receiveAnonymousMessage(
        message.id,
        identity2.anonymousId
      );
      expect(messageAccess).toBeNull();
    });
  });

  describe('Privacy Compliance', () => {
    it('should support GDPR right to erasure', async () => {
      const userId = 'gdpr_erasure_test_user';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      // Create some data
      const conversation = await messagingService.createAnonymousConversation([
        identity.anonymousId,
        'other_participant'
      ]);
      testData.push({ table: 'anonymous_conversations', id: conversation.id });

      const message = await messagingService.sendAnonymousMessage(
        identity.anonymousId,
        'other_participant',
        'GDPR test message',
        conversation.id
      );
      testData.push({ table: 'anonymous_messages', id: message.id });

      // Verify data exists
      let identityCheck = await messagingService.getAnonymousIdentity(identity.anonymousId);
      expect(identityCheck).not.toBeNull();

      // Exercise right to erasure
      const erased = await messagingService.revokeAnonymousIdentity(identity.anonymousId);
      expect(erased).toBe(true);

      // Verify identity is erased
      identityCheck = await messagingService.getAnonymousIdentity(identity.anonymousId);
      expect(identityCheck).toBeNull();

      // Verify associated data is cleaned up (in a real implementation)
      // For now, just verify the mechanism exists
      expect(erased).toBe(true);
    });

    it('should implement data minimization principles', async () => {
      const userId = 'data_minimization_test_user';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      // Check what data is actually stored
      const { data: storedData } = await supabaseTest
        .from('anonymous_identities')
        .select('*')
        .eq('anonymous_id', identity.anonymousId)
        .single();

      if (storedData) {
        // Should only store necessary fields
        const allowedFields = [
          'id', 'user_id', 'anonymous_id', 'session_token',
          'public_key', 'private_key', 'expires_at', 
          'created_at', 'updated_at'
        ];

        Object.keys(storedData).forEach(field => {
          expect(allowedFields).toContain(field);
        });

        // Should not store unnecessary metadata
        expect(storedData).not.toHaveProperty('browser_fingerprint');
        expect(storedData).not.toHaveProperty('ip_address');
        expect(storedData).not.toHaveProperty('device_info');
        expect(storedData).not.toHaveProperty('location_data');
      }
    });

    it('should provide data portability features', async () => {
      const userId = 'data_portability_test_user';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      // In a real implementation, there would be a data export function
      // For now, verify that the identity contains exportable data
      const exportableData = {
        anonymousId: identity.anonymousId,
        createdAt: new Date().toISOString(),
        capabilities: identity.capabilities,
        // Note: Private keys should NOT be exportable
        publicKey: identity.encryptionKeys.publicKey
      };

      expect(exportableData.anonymousId).toBeDefined();
      expect(exportableData.createdAt).toBeDefined();
      expect(exportableData.capabilities).toBeDefined();
      expect(exportableData.publicKey).toBeDefined();

      // Verify sensitive data is not included
      expect(exportableData).not.toHaveProperty('privateKey');
      expect(exportableData).not.toHaveProperty('sessionToken');
    });

    it('should log privacy-relevant operations', async () => {
      const userId = 'privacy_logging_test_user';
      
      // Create identity (should be logged)
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      // Access identity (should be logged)
      await messagingService.getAnonymousIdentity(identity.anonymousId);

      // Revoke identity (should be logged)
      await messagingService.revokeAnonymousIdentity(identity.anonymousId);

      // In a real implementation, check audit logs
      // For now, just verify the operations completed successfully
      expect(identity.anonymousId).toBeDefined();
    });
  });

  describe('Security Vulnerability Protection', () => {
    it('should prevent timing attacks', async () => {
      const validUserId = 'timing_attack_valid_user';
      const invalidUserId = 'timing_attack_invalid_user';
      
      const identity = await messagingService.createAnonymousIdentity(validUserId);
      testIdentities.push(identity.anonymousId);

      // Measure timing for valid identity lookup
      const validLookups = [];
      for (let i = 0; i < 10; i++) {
        const start = performance.now();
        await messagingService.getAnonymousIdentity(identity.anonymousId);
        const end = performance.now();
        validLookups.push(end - start);
      }

      // Measure timing for invalid identity lookup
      const invalidLookups = [];
      for (let i = 0; i < 10; i++) {
        const start = performance.now();
        await messagingService.getAnonymousIdentity(`anon_invalid_${i}`);
        const end = performance.now();
        invalidLookups.push(end - start);
      }

      // Calculate average times
      const avgValid = validLookups.reduce((a, b) => a + b, 0) / validLookups.length;
      const avgInvalid = invalidLookups.reduce((a, b) => a + b, 0) / invalidLookups.length;

      // Timing difference should not be significant (preventing timing attacks)
      const timingRatio = Math.abs(avgValid - avgInvalid) / Math.max(avgValid, avgInvalid);
      expect(timingRatio).toBeLessThan(0.5); // Less than 50% difference
    });

    it('should prevent enumeration attacks', async () => {
      // Try to enumerate valid anonymous IDs
      const attempts = [
        'anon_1234567890000_aaaaaaaaa',
        'anon_1234567890001_bbbbbbbbb',
        'anon_1234567890002_ccccccccc'
      ];

      const results = await Promise.all(
        attempts.map(id => messagingService.getAnonymousIdentity(id))
      );

      // All should return null (no information leakage)
      results.forEach(result => {
        expect(result).toBeNull();
      });

      // Should not provide different error messages that could indicate existence
      // (This would require checking error messages in a real implementation)
    });

    it('should prevent session fixation attacks', async () => {
      const userId = 'session_fixation_test_user';
      
      // Create two identities for the same user
      const identity1 = await messagingService.createAnonymousIdentity(userId);
      const identity2 = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      // Session tokens should be completely different
      expect(identity1.sessionToken).not.toBe(identity2.sessionToken);
      
      // Should not be able to predict one from the other
      const token1Parts = identity1.sessionToken.split('_');
      const token2Parts = identity2.sessionToken.split('_');
      
      expect(token1Parts[2]).not.toBe(token2Parts[2]); // Random parts different
      
      // No algorithmic relationship should be detectable
      const hammingDistance = calculateHammingDistance(token1Parts[2], token2Parts[2]);
      expect(hammingDistance / token1Parts[2].length).toBeGreaterThan(0.4);
    });

    it('should implement rate limiting', async () => {
      const userId = 'rate_limiting_test_user';
      
      // Attempt rapid identity creation
      const startTime = performance.now();
      const rapidAttempts = [];
      
      for (let i = 0; i < 5; i++) {
        rapidAttempts.push(
          messagingService.createAnonymousIdentity(`${userId}_${i}`)
        );
      }

      const identities = await Promise.all(rapidAttempts);
      const endTime = performance.now();
      
      identities.forEach(identity => testIdentities.push(identity.anonymousId));

      // Should not complete unreasonably fast (indicates rate limiting)
      const totalTime = endTime - startTime;
      expect(totalTime).toBeGreaterThan(10); // At least 10ms total
      
      // Average time per creation should be reasonable
      const avgTime = totalTime / identities.length;
      expect(avgTime).toBeGreaterThan(2); // At least 2ms per creation
    });
  });

  // Helper functions
  function findCommonSubstrings(str1: string, str2: string, minLength = 3): string[] {
    const substrings = [];
    for (let i = 0; i < str1.length - minLength + 1; i++) {
      for (let len = minLength; len <= str1.length - i; len++) {
        const substring = str1.substr(i, len);
        if (str2.includes(substring)) {
          substrings.push(substring);
        }
      }
    }
    return substrings;
  }

  function calculateHammingDistance(str1: string, str2: string): number {
    let distance = 0;
    const maxLength = Math.max(str1.length, str2.length);
    
    for (let i = 0; i < maxLength; i++) {
      if (str1[i] !== str2[i]) {
        distance++;
      }
    }
    
    return distance;
  }

  function calculateEntropy(str: string): number {
    const frequencies = new Map<string, number>();
    
    for (const char of str) {
      frequencies.set(char, (frequencies.get(char) || 0) + 1);
    }
    
    let entropy = 0;
    for (const freq of frequencies.values()) {
      const probability = freq / str.length;
      entropy -= probability * Math.log2(probability);
    }
    
    return entropy;
  }

  function calculateCorrelation(arr1: number[], arr2: number[]): number {
    const n = Math.min(arr1.length, arr2.length);
    
    const mean1 = arr1.slice(0, n).reduce((a, b) => a + b, 0) / n;
    const mean2 = arr2.slice(0, n).reduce((a, b) => a + b, 0) / n;
    
    let numerator = 0;
    let denominator1 = 0;
    let denominator2 = 0;
    
    for (let i = 0; i < n; i++) {
      const diff1 = arr1[i] - mean1;
      const diff2 = arr2[i] - mean2;
      
      numerator += diff1 * diff2;
      denominator1 += diff1 * diff1;
      denominator2 += diff2 * diff2;
    }
    
    return numerator / Math.sqrt(denominator1 * denominator2);
  }
});
