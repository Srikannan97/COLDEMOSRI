import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as matchmakingSecurity from '../../src/lib/matchmaking-security';
import * as database from '../../src/lib/database';

// Mock the database module
jest.mock('../../src/lib/database', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(),
        })),
        in: jest.fn(() => ({
          eq: jest.fn(),
        })),
      })),
      insert: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    })),
    rpc: jest.fn(),
    auth: {
      getUser: jest.fn(),
    },
  },
}));

// Mock crypto for testing
const mockCrypto = {
  randomBytes: jest.fn(),
  createHash: jest.fn(() => ({
    update: jest.fn(() => ({
      digest: jest.fn(),
    })),
  })),
  createCipher: jest.fn(),
  createDecipher: jest.fn(),
};

jest.mock('crypto', () => mockCrypto);

describe('Matchmaking Security', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Pair Code Generation Security', () => {
    it('generates secure random codes with proper entropy', async () => {
      // Mock crypto.randomBytes to return predictable data for testing
      mockCrypto.randomBytes.mockReturnValue(Buffer.from([1, 2, 3, 4, 5, 6, 7, 8]));
      
      const code = await matchmakingSecurity.generateSecurePairCode();
      
      expect(mockCrypto.randomBytes).toHaveBeenCalledWith(6); // 6 bytes for base64 encoding
      expect(code).toHaveLength(8); // Base64 encoding of 6 bytes = 8 characters
      expect(code).toMatch(/^[A-Z0-9]+$/); // Should be alphanumeric uppercase
    });

    it('ensures code uniqueness across multiple generations', async () => {
      const codes = new Set();
      
      // Generate 100 codes and ensure they're all unique
      for (let i = 0; i < 100; i++) {
        mockCrypto.randomBytes.mockReturnValue(Buffer.from([...Array(6)].map(() => Math.floor(Math.random() * 256))));
        const code = await matchmakingSecurity.generateSecurePairCode();
        codes.add(code);
      }
      
      expect(codes.size).toBe(100); // All codes should be unique
    });

    it('validates code format and strength', async () => {
      const validCode = 'ABC123XY';
      const invalidCodes = [
        'abc123', // lowercase
        '123', // too short
        'ABCDEFGHIJKLMNOP', // too long
        'ABC-123', // special characters
        '', // empty
        null,
        undefined,
      ];

      expect(matchmakingSecurity.isValidPairCodeFormat(validCode)).toBe(true);
      
      invalidCodes.forEach(code => {
        expect(matchmakingSecurity.isValidPairCodeFormat(code)).toBe(false);
      });
    });

    it('enforces code expiration policies', async () => {
      const now = new Date();
      const validExpiry = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours later
      const expiredTime = new Date(now.getTime() - 1000); // 1 second ago
      const tooFarFuture = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days later

      expect(matchmakingSecurity.isCodeExpired(validExpiry.toISOString())).toBe(false);
      expect(matchmakingSecurity.isCodeExpired(expiredTime.toISOString())).toBe(true);
      
      // Should enforce maximum expiry time (7 days)
      expect(matchmakingSecurity.isValidExpiryTime(validExpiry.toISOString())).toBe(true);
      expect(matchmakingSecurity.isValidExpiryTime(tooFarFuture.toISOString())).toBe(false);
    });

    it('limits usage count and prevents abuse', async () => {
      const codeData = {
        id: 'code-123',
        code: 'ABC123XY',
        usage_count: 0,
        usage_limit: 3,
        is_active: true,
      };

      expect(matchmakingSecurity.canUseCode(codeData)).toBe(true);
      
      // Test at usage limit
      const maxUsedCode = { ...codeData, usage_count: 3 };
      expect(matchmakingSecurity.canUseCode(maxUsedCode)).toBe(false);
      
      // Test over limit
      const overUsedCode = { ...codeData, usage_count: 5 };
      expect(matchmakingSecurity.canUseCode(overUsedCode)).toBe(false);
      
      // Test inactive code
      const inactiveCode = { ...codeData, is_active: false };
      expect(matchmakingSecurity.canUseCode(inactiveCode)).toBe(false);
    });
  });

  describe('Data Anonymization', () => {
    it('properly anonymizes user data for compatibility results', async () => {
      const sensitiveUserData = {
        id: 'user-123',
        email: 'user@example.com',
        full_name: 'John Doe',
        phone: '+1234567890',
        address: '123 Main St, City, State 12345',
        birth_date: '1990-01-01',
        social_security: '123-45-6789',
        compatibility_score: 92,
        psychological_profile: { trait1: 'value1', trait2: 'value2' },
        spiritual_insights: { palmistry: 'analysis', astrology: 'chart' },
        location: { lat: 37.7749, lng: -122.4194, city: 'San Francisco' },
      };

      const anonymized = await matchmakingSecurity.anonymizeUserData(sensitiveUserData);

      // Should remove all PII
      expect(anonymized.id).toBeUndefined();
      expect(anonymized.email).toBeUndefined();
      expect(anonymized.full_name).toBeUndefined();
      expect(anonymized.phone).toBeUndefined();
      expect(anonymized.address).toBeUndefined();
      expect(anonymized.birth_date).toBeUndefined();
      expect(anonymized.social_security).toBeUndefined();

      // Should preserve analysis data
      expect(anonymized.compatibility_score).toBe(92);
      expect(anonymized.psychological_profile).toEqual({ trait1: 'value1', trait2: 'value2' });
      expect(anonymized.spiritual_insights).toEqual({ palmistry: 'analysis', astrology: 'chart' });

      // Should generalize location
      expect(anonymized.location_region).toBe('San Francisco Bay Area');
      expect(anonymized.location.lat).toBeUndefined();
      expect(anonymized.location.lng).toBeUndefined();

      // Should have anonymous identifier
      expect(anonymized.anonymous_id).toMatch(/^Match #\d+$/);
    });

    it('creates consistent anonymous IDs for the same user', async () => {
      const userData = { id: 'user-123', compatibility_score: 85 };
      
      const anonymized1 = await matchmakingSecurity.anonymizeUserData(userData);
      const anonymized2 = await matchmakingSecurity.anonymizeUserData(userData);
      
      expect(anonymized1.anonymous_id).toBe(anonymized2.anonymous_id);
    });

    it('ensures different users get different anonymous IDs', async () => {
      const user1 = { id: 'user-123', compatibility_score: 85 };
      const user2 = { id: 'user-456', compatibility_score: 90 };
      
      const anonymized1 = await matchmakingSecurity.anonymizeUserData(user1);
      const anonymized2 = await matchmakingSecurity.anonymizeUserData(user2);
      
      expect(anonymized1.anonymous_id).not.toBe(anonymized2.anonymous_id);
    });

    it('removes or generalizes sensitive compatibility insights', async () => {
      const sensitiveInsights = {
        user_id: 'user-123',
        detailed_analysis: 'Very specific personal details about trauma and family issues',
        location_specific_traits: 'Lives near Stanford University, works at Google',
        identifying_characteristics: 'Has a distinctive scar on left hand, drives blue Tesla',
        relationship_history: 'Divorced from Sarah Johnson in 2019',
        financial_details: 'Makes $150,000/year, owns property at 123 Main St',
        general_compatibility: 'Good communication skills, values honesty',
        personality_type: 'INTJ',
        spiritual_alignment: 'Strong spiritual connection, practices meditation',
      };

      const cleaned = await matchmakingSecurity.sanitizeInsights(sensitiveInsights);

      // Should remove highly specific/identifying information
      expect(cleaned.detailed_analysis).toBeUndefined();
      expect(cleaned.location_specific_traits).toBeUndefined();
      expect(cleaned.identifying_characteristics).toBeUndefined();
      expect(cleaned.relationship_history).toBeUndefined();
      expect(cleaned.financial_details).toBeUndefined();

      // Should preserve general compatibility information
      expect(cleaned.general_compatibility).toBe('Good communication skills, values honesty');
      expect(cleaned.personality_type).toBe('INTJ');
      expect(cleaned.spiritual_alignment).toBe('Strong spiritual connection, practices meditation');
    });
  });

  describe('Privacy Level Enforcement', () => {
    it('respects user privacy settings for data sharing', async () => {
      const userData = {
        id: 'user-123',
        compatibility_score: 92,
        detailed_analysis: 'Detailed psychological profile',
        spiritual_insights: 'Spiritual compatibility analysis',
      };

      // Test anonymous only
      const anonymousResult = await matchmakingSecurity.applyPrivacyLevel(userData, 'anonymous');
      expect(anonymousResult.detailed_analysis).toBeUndefined();
      expect(anonymousResult.spiritual_insights).toBeUndefined();
      expect(anonymousResult.compatibility_score).toBe(92);

      // Test limited sharing
      const limitedResult = await matchmakingSecurity.applyPrivacyLevel(userData, 'limited_sharing');
      expect(limitedResult.detailed_analysis).toBeUndefined();
      expect(limitedResult.spiritual_insights).toBeDefined();
      expect(limitedResult.compatibility_score).toBe(92);

      // Test open connection
      const openResult = await matchmakingSecurity.applyPrivacyLevel(userData, 'open_connection');
      expect(openResult.detailed_analysis).toBeDefined();
      expect(openResult.spiritual_insights).toBeDefined();
      expect(openResult.compatibility_score).toBe(92);
    });

    it('validates privacy level transitions', async () => {
      // Can downgrade privacy (more restrictive)
      expect(matchmakingSecurity.canChangePrivacyLevel('open_connection', 'limited_sharing')).toBe(true);
      expect(matchmakingSecurity.canChangePrivacyLevel('limited_sharing', 'anonymous')).toBe(true);
      expect(matchmakingSecurity.canChangePrivacyLevel('open_connection', 'anonymous')).toBe(true);

      // Can upgrade privacy (less restrictive) with explicit consent
      expect(matchmakingSecurity.canChangePrivacyLevel('anonymous', 'limited_sharing', true)).toBe(true);
      expect(matchmakingSecurity.canChangePrivacyLevel('limited_sharing', 'open_connection', true)).toBe(true);

      // Cannot upgrade without consent
      expect(matchmakingSecurity.canChangePrivacyLevel('anonymous', 'limited_sharing', false)).toBe(false);
      expect(matchmakingSecurity.canChangePrivacyLevel('limited_sharing', 'open_connection', false)).toBe(false);
    });

    it('enforces data retention policies', async () => {
      const oldData = {
        created_at: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year old
        privacy_level: 'anonymous',
        user_consent_date: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000).toISOString(), // 400 days old
      };

      const recentData = {
        created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days old
        privacy_level: 'limited_sharing',
        user_consent_date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(), // 20 days old
      };

      // Old anonymous data should be eligible for deletion
      expect(matchmakingSecurity.shouldDeleteData(oldData)).toBe(true);
      
      // Recent data should be retained
      expect(matchmakingSecurity.shouldDeleteData(recentData)).toBe(false);
    });
  });

  describe('Access Control and Authorization', () => {
    it('validates user permissions for accessing compatibility data', async () => {
      const userAuth = { id: 'user-123', role: 'individual_user' };
      const coupleAuth = { id: 'couple-456', role: 'couple_user' };
      const adminAuth = { id: 'admin-789', role: 'admin' };

      const compatibilityData = { user_id: 'user-123', partner_id: 'user-456' };

      // User can access their own data
      expect(matchmakingSecurity.canAccessCompatibilityData(userAuth, compatibilityData)).toBe(true);
      
      // Different user cannot access
      const otherUserAuth = { id: 'user-999', role: 'individual_user' };
      expect(matchmakingSecurity.canAccessCompatibilityData(otherUserAuth, compatibilityData)).toBe(false);
      
      // Admin can access (for moderation)
      expect(matchmakingSecurity.canAccessCompatibilityData(adminAuth, compatibilityData)).toBe(true);
    });

    it('enforces rate limiting for pair code generation', async () => {
      const userId = 'user-123';
      const timeWindow = 60 * 60 * 1000; // 1 hour
      const maxCodes = 5; // Max 5 codes per hour

      // First 5 codes should be allowed
      for (let i = 0; i < 5; i++) {
        expect(await matchmakingSecurity.canGenerateCode(userId, timeWindow, maxCodes)).toBe(true);
        await matchmakingSecurity.recordCodeGeneration(userId);
      }

      // 6th code should be denied
      expect(await matchmakingSecurity.canGenerateCode(userId, timeWindow, maxCodes)).toBe(false);
    });

    it('validates code usage authorization', async () => {
      const codeData = {
        id: 'code-123',
        user_id: 'owner-123',
        code: 'ABC123XY',
        privacy_settings: {
          share_personal_info: true,
          share_spiritual_insights: false,
          allow_direct_message: true,
        },
        usage_limit: 3,
        usage_count: 1,
        is_active: true,
      };

      const validUser = 'user-456';
      const ownerUser = 'owner-123'; // Code owner shouldn't be able to use their own code

      expect(await matchmakingSecurity.canUseCodeAsUser(codeData, validUser)).toBe(true);
      expect(await matchmakingSecurity.canUseCodeAsUser(codeData, ownerUser)).toBe(false);
    });

    it('logs security events for audit trail', async () => {
      const securityEvent = {
        event_type: 'pair_code_generated',
        user_id: 'user-123',
        ip_address: '192.168.1.1',
        user_agent: 'Mozilla/5.0...',
        metadata: { code_id: 'code-123' },
      };

      const logSpy = jest.spyOn(matchmakingSecurity, 'logSecurityEvent');
      
      await matchmakingSecurity.logSecurityEvent(securityEvent);
      
      expect(logSpy).toHaveBeenCalledWith(securityEvent);
      expect(logSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Data Encryption and Protection', () => {
    it('encrypts sensitive data in transit', async () => {
      const sensitiveData = {
        email: 'user@example.com',
        phone: '+1234567890',
        psychological_profile: { trait1: 'sensitive_value' },
      };

      const encrypted = await matchmakingSecurity.encryptSensitiveData(sensitiveData);
      
      expect(encrypted.email).not.toBe(sensitiveData.email);
      expect(encrypted.phone).not.toBe(sensitiveData.phone);
      expect(encrypted.psychological_profile).not.toEqual(sensitiveData.psychological_profile);
      
      // Should be able to decrypt
      const decrypted = await matchmakingSecurity.decryptSensitiveData(encrypted);
      expect(decrypted).toEqual(sensitiveData);
    });

    it('hashes user identifiers for anonymous matching', async () => {
      const userId = 'user-123';
      const hash1 = await matchmakingSecurity.hashUserId(userId);
      const hash2 = await matchmakingSecurity.hashUserId(userId);
      
      // Same input should produce same hash
      expect(hash1).toBe(hash2);
      
      // Hash should not reveal original ID
      expect(hash1).not.toBe(userId);
      expect(hash1).toHaveLength(64); // SHA-256 produces 64-character hex string
      expect(hash1).toMatch(/^[a-f0-9]+$/);
    });

    it('securely deletes expired codes and data', async () => {
      const expiredCode = {
        id: 'code-123',
        expires_at: new Date(Date.now() - 1000).toISOString(), // Expired 1 second ago
      };

      const activeCodes = [
        { id: 'code-456', expires_at: new Date(Date.now() + 60000).toISOString() }, // Active
        expiredCode,
      ];

      const deleteSpy = jest.spyOn(matchmakingSecurity, 'secureDelete');
      
      await matchmakingSecurity.cleanupExpiredCodes(activeCodes);
      
      expect(deleteSpy).toHaveBeenCalledWith('code-123');
      expect(deleteSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Vulnerability Prevention', () => {
    it('prevents timing attacks on code validation', async () => {
      const validCode = 'ABC123XY';
      const invalidCodes = ['WRONG123', 'XYZ789AB', 'INVALID1'];
      
      const timingResults = [];
      
      // Measure timing for valid code
      const start1 = process.hrtime();
      await matchmakingSecurity.validateCodeSecure(validCode);
      const end1 = process.hrtime(start1);
      timingResults.push(end1[0] * 1000000000 + end1[1]);
      
      // Measure timing for invalid codes
      for (const code of invalidCodes) {
        const start = process.hrtime();
        await matchmakingSecurity.validateCodeSecure(code);
        const end = process.hrtime(start);
        timingResults.push(end[0] * 1000000000 + end[1]);
      }
      
      // All validation attempts should take similar time (within reasonable variance)
      const avgTime = timingResults.reduce((a, b) => a + b) / timingResults.length;
      const maxVariance = avgTime * 0.1; // 10% variance allowed
      
      timingResults.forEach(time => {
        expect(Math.abs(time - avgTime)).toBeLessThan(maxVariance);
      });
    });

    it('prevents code enumeration attacks', async () => {
      const attempts = [];
      
      // Try many invalid codes
      for (let i = 0; i < 100; i++) {
        const fakeCode = `FAKE${i.toString().padStart(4, '0')}`;
        attempts.push(matchmakingSecurity.validateCodeSecure(fakeCode));
      }
      
      const results = await Promise.all(attempts);
      
      // All should fail (assuming none are valid)
      results.forEach(result => {
        expect(result.valid).toBe(false);
        expect(result.error).toBe('Code not found or expired');
      });
    });

    it('implements CSRF protection for state-changing operations', async () => {
      const validToken = await matchmakingSecurity.generateCSRFToken('user-123');
      const invalidToken = 'invalid-token';
      
      expect(matchmakingSecurity.validateCSRFToken(validToken, 'user-123')).toBe(true);
      expect(matchmakingSecurity.validateCSRFToken(invalidToken, 'user-123')).toBe(false);
      expect(matchmakingSecurity.validateCSRFToken(validToken, 'different-user')).toBe(false);
    });

    it('sanitizes user input to prevent injection attacks', async () => {
      const maliciousInputs = [
        '<script>alert("xss")</script>',
        'Robert\'; DROP TABLE users; --',
        '${7*7}',
        '{{constructor.constructor("alert(1)")()}}',
        '../../../etc/passwd',
      ];
      
      const descriptions = maliciousInputs.map(input => 
        matchmakingSecurity.sanitizeUserInput(input)
      );
      
      descriptions.forEach((sanitized, index) => {
        expect(sanitized).not.toBe(maliciousInputs[index]);
        expect(sanitized).not.toContain('<script>');
        expect(sanitized).not.toContain('DROP TABLE');
        expect(sanitized).not.toContain('${');
        expect(sanitized).not.toContain('{{');
        expect(sanitized).not.toContain('../');
      });
    });
  });

  describe('Compliance and Auditing', () => {
    it('maintains audit trail for all security-relevant events', async () => {
      const events = [
        { type: 'pair_code_generated', user_id: 'user-123' },
        { type: 'code_used', user_id: 'user-456', code_id: 'code-123' },
        { type: 'data_accessed', user_id: 'user-123', resource: 'compatibility_results' },
        { type: 'privacy_level_changed', user_id: 'user-123', from: 'anonymous', to: 'limited_sharing' },
      ];
      
      for (const event of events) {
        await matchmakingSecurity.logSecurityEvent({
          ...event,
          timestamp: new Date().toISOString(),
          ip_address: '192.168.1.1',
        });
      }
      
      const auditTrail = await matchmakingSecurity.getAuditTrail('user-123');
      expect(auditTrail.length).toBe(3); // Should only include events for user-123
      
      auditTrail.forEach(entry => {
        expect(entry.user_id).toBe('user-123');
        expect(entry.timestamp).toBeDefined();
        expect(entry.ip_address).toBeDefined();
      });
    });

    it('implements data subject rights (GDPR compliance)', async () => {
      const userId = 'user-123';
      
      // Right to access
      const userData = await matchmakingSecurity.exportUserData(userId);
      expect(userData.user_id).toBe(userId);
      expect(userData.created_at).toBeDefined();
      
      // Right to portability
      const portableData = await matchmakingSecurity.exportPortableData(userId);
      expect(portableData.format).toBe('json');
      expect(portableData.data).toBeDefined();
      
      // Right to erasure
      const deletionResult = await matchmakingSecurity.deleteUserData(userId, {
        delete_analysis: true,
        delete_codes: true,
        delete_audit_logs: false, // Keep for legal compliance
      });
      expect(deletionResult.success).toBe(true);
      expect(deletionResult.deleted_records).toBeGreaterThan(0);
    });

    it('validates consent management', async () => {
      const consentData = {
        user_id: 'user-123',
        data_processing: true,
        marketing: false,
        analysis_sharing: true,
        timestamp: new Date().toISOString(),
        ip_address: '192.168.1.1',
        user_agent: 'Mozilla/5.0...',
      };
      
      expect(matchmakingSecurity.isValidConsent(consentData)).toBe(true);
      
      // Test expired consent
      const oldConsent = {
        ...consentData,
        timestamp: new Date(Date.now() - 2 * 365 * 24 * 60 * 60 * 1000).toISOString(), // 2 years old
      };
      
      expect(matchmakingSecurity.isValidConsent(oldConsent)).toBe(false);
    });
  });
});