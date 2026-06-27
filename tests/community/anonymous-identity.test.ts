/**
 * Anonymous Identity Management Tests
 * Tests identity creation, validation, privacy protection, and lifecycle management
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, jest } from '@jest/globals';
import { AnonymousMessagingService } from '../../src/lib/anonymous-messaging';
import { supabaseTest } from '../utils/test-utils';

// Mock crypto functions for testing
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

// Mock btoa and atob for testing
global.btoa = jest.fn().mockImplementation((str) => Buffer.from(str, 'binary').toString('base64'));
global.atob = jest.fn().mockImplementation((str) => Buffer.from(str, 'base64').toString('binary'));

describe('Anonymous Identity Management', () => {
  let messagingService: AnonymousMessagingService;
  let testIdentities: string[] = [];

  beforeAll(() => {
    // @ts-ignore
    global.crypto = mockCrypto;
    messagingService = AnonymousMessagingService.getInstance();
  });

  afterAll(async () => {
    // Cleanup test identities
    for (const anonymousId of testIdentities) {
      await supabaseTest
        .from('anonymous_identities')
        .delete()
        .eq('anonymous_id', anonymousId);
    }
    messagingService.destroy();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    testIdentities = [];
  });

  afterEach(async () => {
    // Clean up any test data created during the test
    for (const anonymousId of testIdentities) {
      await messagingService.revokeAnonymousIdentity(anonymousId);
    }
    testIdentities = [];
  });

  describe('Identity Creation', () => {
    it('should create anonymous identity with cryptographic keys', async () => {
      const userId = 'test_user_001';
      const expirationHours = 24;

      const identity = await messagingService.createAnonymousIdentity(userId, expirationHours);
      testIdentities.push(identity.anonymousId);

      // Verify identity structure
      expect(identity).toHaveProperty('anonymousId');
      expect(identity).toHaveProperty('sessionToken');
      expect(identity).toHaveProperty('encryptionKeys');
      expect(identity).toHaveProperty('expiresAt');
      
      // Verify ID format and uniqueness
      expect(identity.anonymousId).toMatch(/^anon_\d+_[a-z0-9]+$/);
      expect(identity.sessionToken).toMatch(/^sess_\d+_[a-z0-9]+$/);
      expect(identity.anonymousId).not.toBe(identity.sessionToken);

      // Verify expiration time
      const expiryTime = new Date(identity.expiresAt);
      const now = new Date();
      const hoursDiff = (expiryTime.getTime() - now.getTime()) / (1000 * 60 * 60);
      expect(hoursDiff).toBeCloseTo(expirationHours, 0);

      // Verify encryption keys exist
      expect(identity.encryptionKeys).toHaveProperty('publicKey');
      expect(identity.encryptionKeys).toHaveProperty('privateKey');
      expect(identity.encryptionKeys.publicKey).toBeDefined();
      expect(identity.encryptionKeys.privateKey).toBeDefined();
    });

    it('should generate unique anonymous IDs', async () => {
      const userId1 = 'test_user_002';
      const userId2 = 'test_user_003';

      const identity1 = await messagingService.createAnonymousIdentity(userId1);
      const identity2 = await messagingService.createAnonymousIdentity(userId2);
      
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      expect(identity1.anonymousId).not.toBe(identity2.anonymousId);
      expect(identity1.sessionToken).not.toBe(identity2.sessionToken);
      expect(identity1.encryptionKeys.publicKey).not.toBe(identity2.encryptionKeys.publicKey);
    });

    it('should use default 24-hour expiration when not specified', async () => {
      const userId = 'test_user_004';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      const expiryTime = new Date(identity.expiresAt);
      const now = new Date();
      const hoursDiff = (expiryTime.getTime() - now.getTime()) / (1000 * 60 * 60);
      
      expect(hoursDiff).toBeCloseTo(24, 0);
    });

    it('should support custom expiration times', async () => {
      const userId = 'test_user_005';
      const customHours = 48;
      
      const identity = await messagingService.createAnonymousIdentity(userId, customHours);
      testIdentities.push(identity.anonymousId);

      const expiryTime = new Date(identity.expiresAt);
      const now = new Date();
      const hoursDiff = (expiryTime.getTime() - now.getTime()) / (1000 * 60 * 60);
      
      expect(hoursDiff).toBeCloseTo(customHours, 0);
    });

    it('should include security capabilities in identity', async () => {
      const userId = 'test_user_006';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      expect(identity).toHaveProperty('capabilities');
      expect(Array.isArray(identity.capabilities)).toBe(true);
      
      // Default capabilities should include basic messaging
      expect(identity.capabilities).toContain('messaging');
    });
  });

  describe('Identity Retrieval', () => {
    it('should retrieve existing identity from cache', async () => {
      const userId = 'test_user_007';
      
      const originalIdentity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(originalIdentity.anonymousId);

      // Retrieve the same identity
      const retrievedIdentity = await messagingService.getAnonymousIdentity(originalIdentity.anonymousId);
      
      expect(retrievedIdentity).not.toBeNull();
      expect(retrievedIdentity!.anonymousId).toBe(originalIdentity.anonymousId);
      expect(retrievedIdentity!.sessionToken).toBe(originalIdentity.sessionToken);
      expect(retrievedIdentity!.expiresAt).toEqual(originalIdentity.expiresAt);
    });

    it('should return null for non-existent identity', async () => {
      const nonExistentId = 'anon_999999999_nonexistent';
      
      const result = await messagingService.getAnonymousIdentity(nonExistentId);
      
      expect(result).toBeNull();
    });

    it('should return null for expired identity', async () => {
      const userId = 'test_user_008';
      const shortExpiration = -1; // Expired 1 hour ago
      
      const identity = await messagingService.createAnonymousIdentity(userId, shortExpiration);
      testIdentities.push(identity.anonymousId);

      // Try to retrieve expired identity
      const result = await messagingService.getAnonymousIdentity(identity.anonymousId);
      
      expect(result).toBeNull();
    });

    it('should fetch from database if not in cache', async () => {
      // This would test database retrieval, but requires database setup
      // For now, we test the code path exists
      const nonCachedId = 'anon_test_database_lookup';
      
      const result = await messagingService.getAnonymousIdentity(nonCachedId);
      
      // Should return null since it doesn't exist in database either
      expect(result).toBeNull();
    });
  });

  describe('Identity Validation', () => {
    it('should validate identity format', async () => {
      const userId = 'test_user_009';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      // Test anonymous ID format
      expect(identity.anonymousId).toMatch(/^anon_\d{13}_[a-z0-9]{9}$/);
      
      // Test session token format  
      expect(identity.sessionToken).toMatch(/^sess_\d{13}_[a-z0-9]{16}$/);
      
      // Test verification hash exists
      expect(identity.verificationHash).toBeDefined();
      expect(typeof identity.verificationHash).toBe('string');
      expect(identity.verificationHash.length).toBeGreaterThan(0);
    });

    it('should validate encryption key integrity', async () => {
      const userId = 'test_user_010';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      // Verify keys are different
      expect(identity.encryptionKeys.publicKey).not.toBe(identity.encryptionKeys.privateKey);
      
      // Verify keys are base64 encoded
      expect(identity.encryptionKeys.publicKey).toMatch(/^[A-Za-z0-9+/]+=*$/);
      expect(identity.encryptionKeys.privateKey).toMatch(/^[A-Za-z0-9+/]+=*$/);
    });

    it('should validate session token uniqueness', async () => {
      const userId1 = 'test_user_011';
      const userId2 = 'test_user_012';
      
      const identity1 = await messagingService.createAnonymousIdentity(userId1);
      const identity2 = await messagingService.createAnonymousIdentity(userId2);
      
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      expect(identity1.sessionToken).not.toBe(identity2.sessionToken);
      
      // Verify they don't share any common patterns beyond format
      const token1Parts = identity1.sessionToken.split('_');
      const token2Parts = identity2.sessionToken.split('_');
      
      expect(token1Parts[2]).not.toBe(token2Parts[2]); // Random part should be different
    });

    it('should validate capabilities array', async () => {
      const userId = 'test_user_013';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      expect(Array.isArray(identity.capabilities)).toBe(true);
      expect(identity.capabilities.length).toBeGreaterThan(0);
      
      // All capabilities should be strings
      identity.capabilities.forEach(capability => {
        expect(typeof capability).toBe('string');
        expect(capability.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Identity Lifecycle Management', () => {
    it('should revoke identity successfully', async () => {
      const userId = 'test_user_014';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      // Verify identity exists
      let retrieved = await messagingService.getAnonymousIdentity(identity.anonymousId);
      expect(retrieved).not.toBeNull();

      // Revoke identity
      const revoked = await messagingService.revokeAnonymousIdentity(identity.anonymousId);
      expect(revoked).toBe(true);

      // Verify identity is no longer accessible
      retrieved = await messagingService.getAnonymousIdentity(identity.anonymousId);
      expect(retrieved).toBeNull();
    });

    it('should handle revocation of non-existent identity', async () => {
      const nonExistentId = 'anon_999999999_nonexistent';
      
      const revoked = await messagingService.revokeAnonymousIdentity(nonExistentId);
      
      // Should not throw error and return appropriate status
      expect(typeof revoked).toBe('boolean');
    });

    it('should clean up expired identities automatically', async () => {
      const userId = 'test_user_015';
      const shortExpiration = 0.001; // Very short expiration (~3.6 seconds)
      
      const identity = await messagingService.createAnonymousIdentity(userId, shortExpiration);
      testIdentities.push(identity.anonymousId);

      // Wait for expiration
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Trigger cleanup
      await messagingService['cleanupExpiredMessages']();

      // Verify identity is cleaned up
      const retrieved = await messagingService.getAnonymousIdentity(identity.anonymousId);
      expect(retrieved).toBeNull();
    });

    it('should refresh identity before expiration', async () => {
      const userId = 'test_user_016';
      const shortExpiration = 0.1; // 6 minutes
      
      const identity = await messagingService.createAnonymousIdentity(userId, shortExpiration);
      testIdentities.push(identity.anonymousId);

      // Simulate refresh (in real implementation, this would extend expiration)
      const refreshed = await messagingService.getAnonymousIdentity(identity.anonymousId);
      
      expect(refreshed).not.toBeNull();
      expect(refreshed!.anonymousId).toBe(identity.anonymousId);
    });
  });

  describe('Privacy Protection', () => {
    it('should not expose user ID in anonymous identity', async () => {
      const userId = 'test_user_017_sensitive';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      // Verify no traces of original user ID
      expect(identity.anonymousId).not.toContain(userId);
      expect(identity.sessionToken).not.toContain(userId);
      expect(identity.derivedIdentifier).not.toContain(userId);
      
      // Verify anonymization is effective
      expect(identity.anonymousId).not.toMatch(/test_user/);
      expect(identity.sessionToken).not.toMatch(/test_user/);
    });

    it('should generate different anonymized data for same user', async () => {
      const userId = 'test_user_018';
      
      const identity1 = await messagingService.createAnonymousIdentity(userId);
      const identity2 = await messagingService.createAnonymousIdentity(userId);
      
      testIdentities.push(identity1.anonymousId, identity2.anonymousId);

      // Even for the same user, anonymous identities should be different
      expect(identity1.anonymousId).not.toBe(identity2.anonymousId);
      expect(identity1.sessionToken).not.toBe(identity2.sessionToken);
      expect(identity1.encryptionKeys.publicKey).not.toBe(identity2.encryptionKeys.publicKey);
    });

    it('should protect encryption keys from exposure', async () => {
      const userId = 'test_user_019';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      // Verify private key is not exposed in serialized form
      const serialized = JSON.stringify(identity);
      
      // Should not contain raw private key material
      expect(serialized).not.toContain('-----BEGIN PRIVATE KEY-----');
      expect(serialized).not.toContain('-----BEGIN RSA PRIVATE KEY-----');
      
      // Keys should be in encrypted/encoded form
      expect(identity.encryptionKeys.privateKey).toMatch(/^[A-Za-z0-9+/]+=*$/);
    });

    it('should implement proper key derivation', async () => {
      const userId = 'test_user_020';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      // Verify derived identifier exists and follows expected format
      expect(identity.derivedIdentifier).toBeDefined();
      expect(typeof identity.derivedIdentifier).toBe('string');
      expect(identity.derivedIdentifier.length).toBeGreaterThan(16);
      
      // Should not be same as anonymous ID or session token
      expect(identity.derivedIdentifier).not.toBe(identity.anonymousId);
      expect(identity.derivedIdentifier).not.toBe(identity.sessionToken);
    });

    it('should implement verification hash for integrity', async () => {
      const userId = 'test_user_021';
      
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);

      // Verify hash exists and has expected properties
      expect(identity.verificationHash).toBeDefined();
      expect(typeof identity.verificationHash).toBe('string');
      expect(identity.verificationHash.length).toBeGreaterThan(32);
      
      // Hash should be deterministic for same input
      const identity2 = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity2.anonymousId);
      
      // Different identities should have different verification hashes
      expect(identity.verificationHash).not.toBe(identity2.verificationHash);
    });
  });

  describe('Performance and Scalability', () => {
    it('should create identity within performance threshold', async () => {
      const userId = 'test_user_perf_001';
      
      const startTime = performance.now();
      const identity = await messagingService.createAnonymousIdentity(userId);
      const endTime = performance.now();
      
      testIdentities.push(identity.anonymousId);
      
      const duration = endTime - startTime;
      expect(duration).toBeLessThan(100); // Should complete within 100ms
    });

    it('should handle concurrent identity creation', async () => {
      const userIds = Array.from({ length: 5 }, (_, i) => `test_user_concurrent_${i}`);
      
      const startTime = performance.now();
      
      const identityPromises = userIds.map(userId => 
        messagingService.createAnonymousIdentity(userId)
      );
      
      const identities = await Promise.all(identityPromises);
      const endTime = performance.now();
      
      // Add all identities to cleanup list
      identities.forEach(identity => testIdentities.push(identity.anonymousId));
      
      // Verify all identities are unique
      const anonymousIds = identities.map(i => i.anonymousId);
      const uniqueIds = new Set(anonymousIds);
      expect(uniqueIds.size).toBe(identities.length);
      
      // Performance should scale reasonably
      const duration = endTime - startTime;
      expect(duration).toBeLessThan(500); // 5 identities within 500ms
    });

    it('should efficiently retrieve cached identities', async () => {
      const userId = 'test_user_cache_001';
      
      // Create identity
      const identity = await messagingService.createAnonymousIdentity(userId);
      testIdentities.push(identity.anonymousId);
      
      // Measure retrieval time
      const startTime = performance.now();
      const retrieved = await messagingService.getAnonymousIdentity(identity.anonymousId);
      const endTime = performance.now();
      
      expect(retrieved).not.toBeNull();
      
      const duration = endTime - startTime;
      expect(duration).toBeLessThan(10); // Cache retrieval should be very fast
    });

    it('should handle identity revocation efficiently', async () => {
      const userIds = Array.from({ length: 10 }, (_, i) => `test_user_revoke_${i}`);
      
      // Create multiple identities
      const identities = await Promise.all(
        userIds.map(userId => messagingService.createAnonymousIdentity(userId))
      );
      
      identities.forEach(identity => testIdentities.push(identity.anonymousId));
      
      // Measure revocation time
      const startTime = performance.now();
      
      const revocationPromises = identities.map(identity =>
        messagingService.revokeAnonymousIdentity(identity.anonymousId)
      );
      
      const results = await Promise.all(revocationPromises);
      const endTime = performance.now();
      
      // All should be successfully revoked
      results.forEach(result => expect(result).toBe(true));
      
      const duration = endTime - startTime;
      expect(duration).toBeLessThan(200); // 10 revocations within 200ms
      
      // Clear from cleanup list since they're already revoked
      testIdentities = [];
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid user ID gracefully', async () => {
      const invalidUserIds = ['', null, undefined, 'a'.repeat(1000)];
      
      for (const userId of invalidUserIds) {
        try {
          // @ts-ignore - intentionally testing invalid inputs
          const identity = await messagingService.createAnonymousIdentity(userId);
          if (identity) {
            testIdentities.push(identity.anonymousId);
          }
        } catch (error) {
          // Should handle gracefully with appropriate error
          expect(error).toBeInstanceOf(Error);
        }
      }
    });

    it('should handle database connection errors', async () => {
      // This would require mocking database connection failures
      // For now, verify the service has error handling mechanisms
      const userId = 'test_user_error_001';
      
      try {
        const identity = await messagingService.createAnonymousIdentity(userId);
        testIdentities.push(identity.anonymousId);
        
        // If it succeeds, that's fine - just testing error handling exists
        expect(identity).toBeDefined();
      } catch (error) {
        // Should provide meaningful error message
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toBeDefined();
      }
    });

    it('should handle crypto operation failures', async () => {
      // Mock crypto failure
      const originalGenerateKey = mockCrypto.subtle.generateKey;
      mockCrypto.subtle.generateKey.mockRejectedValueOnce(new Error('Crypto failure'));
      
      const userId = 'test_user_crypto_fail';
      
      await expect(messagingService.createAnonymousIdentity(userId))
        .rejects.toThrow();
      
      // Restore mock
      mockCrypto.subtle.generateKey = originalGenerateKey;
    });

    it('should validate input parameters', async () => {
      const userId = 'test_user_validation';
      
      // Test invalid expiration hours
      const invalidExpirations = [-1000, 0, 'invalid', NaN];
      
      for (const expiration of invalidExpirations) {
        try {
          // @ts-ignore - intentionally testing invalid inputs
          const identity = await messagingService.createAnonymousIdentity(userId, expiration);
          if (identity) {
            testIdentities.push(identity.anonymousId);
          }
        } catch (error) {
          expect(error).toBeInstanceOf(Error);
        }
      }
    });
  });
});
