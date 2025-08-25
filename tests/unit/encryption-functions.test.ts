/**
 * Unit Tests for Anonymous Messaging Encryption Functions
 * Tests the core encryption, key generation, and anonymization functions
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { MessageEncryption, AnonymousSessionManager, SecureKeyManager, AnonymousUserIdentifier } from '../../src/lib/encryption/message-encryption';

// Mock crypto.subtle for testing environment
const mockCrypto = {
  subtle: {
    generateKey: jest.fn(),
    encrypt: jest.fn(),
    decrypt: jest.fn(),
    exportKey: jest.fn(),
    importKey: jest.fn(),
    digest: jest.fn(),
    deriveKey: jest.fn(),
  },
  getRandomValues: jest.fn(),
  randomUUID: jest.fn(),
};

// Mock Supabase
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      insert: jest.fn().mockResolvedValue({ error: null }),
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: null, error: null }),
      update: jest.fn().mockReturnThis(),
    })),
  },
}));

describe('MessageEncryption', () => {
  beforeEach(() => {
    // @ts-ignore
    global.crypto = mockCrypto;
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('generateKeyPair', () => {
    it('should generate RSA key pair with correct parameters', async () => {
      const mockKeyPair = {
        publicKey: 'mock-public-key',
        privateKey: 'mock-private-key',
      };

      mockCrypto.subtle.generateKey.mockResolvedValueOnce(mockKeyPair);

      const result = await MessageEncryption.generateKeyPair();

      expect(mockCrypto.subtle.generateKey).toHaveBeenCalledWith(
        {
          name: 'RSA-OAEP',
          modulusLength: 2048,
          publicExponent: new Uint8Array([1, 0, 1]),
          hash: 'SHA-256',
        },
        true,
        ['encrypt', 'decrypt']
      );
      expect(result).toEqual(mockKeyPair);
    });

    it('should throw error when key generation fails', async () => {
      mockCrypto.subtle.generateKey.mockRejectedValueOnce(new Error('Generation failed'));

      await expect(MessageEncryption.generateKeyPair()).rejects.toThrow('Failed to generate encryption keys');
    });
  });

  describe('generateAESKey', () => {
    it('should generate AES key with correct parameters', async () => {
      const mockAESKey = 'mock-aes-key';
      mockCrypto.subtle.generateKey.mockResolvedValueOnce(mockAESKey);

      const result = await MessageEncryption.generateAESKey();

      expect(mockCrypto.subtle.generateKey).toHaveBeenCalledWith(
        {
          name: 'AES-GCM',
          length: 256,
        },
        true,
        ['encrypt', 'decrypt']
      );
      expect(result).toBe(mockAESKey);
    });

    it('should handle AES key generation failure', async () => {
      mockCrypto.subtle.generateKey.mockRejectedValueOnce(new Error('AES generation failed'));

      await expect(MessageEncryption.generateAESKey()).rejects.toThrow('Failed to generate symmetric key');
    });
  });

  describe('encryptMessage', () => {
    const mockPublicKey = 'mock-public-key';
    const testMessage = 'Test encrypted message';
    const mockIV = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const mockEncryptedMessage = new ArrayBuffer(8);
    const mockEncryptedAESKey = new ArrayBuffer(8);
    const mockMessageHash = new ArrayBuffer(8);

    beforeEach(() => {
      mockCrypto.getRandomValues.mockImplementation((arr) => {
        arr.set(mockIV);
        return arr;
      });
    });

    it('should encrypt message using hybrid encryption', async () => {
      const mockAESKey = 'mock-aes-key';

      mockCrypto.subtle.generateKey.mockResolvedValueOnce(mockAESKey);
      mockCrypto.subtle.encrypt
        .mockResolvedValueOnce(mockEncryptedMessage) // AES encryption
        .mockResolvedValueOnce(mockEncryptedAESKey); // RSA encryption of AES key
      mockCrypto.subtle.exportKey.mockResolvedValueOnce(new ArrayBuffer(8));
      mockCrypto.subtle.digest.mockResolvedValueOnce(mockMessageHash);

      const result = await MessageEncryption.encryptMessage(testMessage, mockPublicKey as any);

      expect(result).toHaveProperty('encryptedContent');
      expect(result).toHaveProperty('iv');
      expect(result).toHaveProperty('encryptedSymmetricKey');
      expect(result).toHaveProperty('messageHash');

      // Verify AES encryption was called
      expect(mockCrypto.subtle.encrypt).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'AES-GCM',
          iv: mockIV,
        }),
        mockAESKey,
        expect.any(Uint8Array)
      );

      // Verify RSA encryption was called
      expect(mockCrypto.subtle.encrypt).toHaveBeenCalledWith(
        { name: 'RSA-OAEP' },
        mockPublicKey,
        expect.any(ArrayBuffer)
      );
    });

    it('should handle encryption failure', async () => {
      mockCrypto.subtle.generateKey.mockRejectedValueOnce(new Error('Encryption failed'));

      await expect(MessageEncryption.encryptMessage(testMessage, mockPublicKey as any))
        .rejects.toThrow('Failed to encrypt message');
    });
  });

  describe('decryptMessage', () => {
    const mockPrivateKey = 'mock-private-key';
    const mockEncryptionData = {
      encryptedContent: btoa('encrypted-content'),
      iv: btoa('initialization-vector'),
      encryptedSymmetricKey: btoa('encrypted-aes-key'),
      messageHash: btoa('message-hash'),
    };

    it('should decrypt message using hybrid decryption', async () => {
      const decryptedMessage = 'Decrypted test message';
      const mockAESKeyBuffer = new ArrayBuffer(32);
      const mockAESKey = 'mock-imported-aes-key';
      const mockDecryptedContent = new TextEncoder().encode(decryptedMessage);
      const mockMessageHash = new ArrayBuffer(32);

      mockCrypto.subtle.decrypt.mockResolvedValueOnce(mockAESKeyBuffer); // RSA decryption
      mockCrypto.subtle.importKey.mockResolvedValueOnce(mockAESKey);
      mockCrypto.subtle.decrypt.mockResolvedValueOnce(mockDecryptedContent.buffer); // AES decryption
      mockCrypto.subtle.digest.mockResolvedValueOnce(mockMessageHash);

      const result = await MessageEncryption.decryptMessage(mockEncryptionData, mockPrivateKey as any);

      expect(result).toBe(decryptedMessage);

      // Verify RSA decryption was called
      expect(mockCrypto.subtle.decrypt).toHaveBeenCalledWith(
        { name: 'RSA-OAEP' },
        mockPrivateKey,
        expect.any(ArrayBuffer)
      );

      // Verify AES decryption was called
      expect(mockCrypto.subtle.decrypt).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'AES-GCM',
        }),
        mockAESKey,
        expect.any(ArrayBuffer)
      );
    });

    it('should handle decryption failure', async () => {
      mockCrypto.subtle.decrypt.mockRejectedValueOnce(new Error('Decryption failed'));

      await expect(MessageEncryption.decryptMessage(mockEncryptionData, mockPrivateKey as any))
        .rejects.toThrow('Failed to decrypt message');
    });

    it('should throw error on integrity verification failure', async () => {
      const mockAESKeyBuffer = new ArrayBuffer(32);
      const mockAESKey = 'mock-imported-aes-key';
      const mockDecryptedContent = new TextEncoder().encode('decrypted message');
      const differentHash = new ArrayBuffer(32);

      mockCrypto.subtle.decrypt.mockResolvedValueOnce(mockAESKeyBuffer);
      mockCrypto.subtle.importKey.mockResolvedValueOnce(mockAESKey);
      mockCrypto.subtle.decrypt.mockResolvedValueOnce(mockDecryptedContent.buffer);
      mockCrypto.subtle.digest.mockResolvedValueOnce(differentHash);

      await expect(MessageEncryption.decryptMessage(mockEncryptionData, mockPrivateKey as any))
        .rejects.toThrow('Message integrity verification failed');
    });
  });

  describe('generateFingerprint', () => {
    it('should generate public key fingerprint', async () => {
      const mockPublicKey = 'mock-public-key';
      const mockExported = new ArrayBuffer(256);
      const mockHash = new ArrayBuffer(32);

      mockCrypto.subtle.exportKey.mockResolvedValueOnce(mockExported);
      mockCrypto.subtle.digest.mockResolvedValueOnce(mockHash);

      const result = await MessageEncryption.generateFingerprint(mockPublicKey as any);

      expect(mockCrypto.subtle.exportKey).toHaveBeenCalledWith('spki', mockPublicKey);
      expect(mockCrypto.subtle.digest).toHaveBeenCalledWith('SHA-256', mockExported);
      expect(typeof result).toBe('string');
      expect(result).toHaveLength(16);
    });
  });

  describe('Key Import/Export', () => {
    it('should export public key to PEM format', async () => {
      const mockPublicKey = 'mock-public-key';
      const mockExported = new ArrayBuffer(256);
      
      mockCrypto.subtle.exportKey.mockResolvedValueOnce(mockExported);

      const result = await MessageEncryption.exportPublicKeyToPEM(mockPublicKey as any);

      expect(result).toContain('-----BEGIN PUBLIC KEY-----');
      expect(result).toContain('-----END PUBLIC KEY-----');
    });

    it('should import public key from PEM format', async () => {
      const mockPEM = '-----BEGIN PUBLIC KEY-----\nVGVzdCBrZXkgZGF0YQ==\n-----END PUBLIC KEY-----';
      const mockImportedKey = 'mock-imported-key';

      mockCrypto.subtle.importKey.mockResolvedValueOnce(mockImportedKey);

      const result = await MessageEncryption.importPublicKeyFromPEM(mockPEM);

      expect(result).toBe(mockImportedKey);
      expect(mockCrypto.subtle.importKey).toHaveBeenCalledWith(
        'spki',
        expect.any(ArrayBuffer),
        expect.objectContaining({
          name: 'RSA-OAEP',
          hash: 'SHA-256',
        }),
        true,
        ['encrypt']
      );
    });
  });

  describe('Private Key Encryption/Decryption', () => {
    it('should encrypt private key with password', async () => {
      const mockPrivateKey = 'mock-private-key';
      const password = 'test-password';
      const mockSalt = new Uint8Array(16);
      const mockIV = new Uint8Array(12);
      const mockExported = new ArrayBuffer(256);
      const mockEncrypted = new ArrayBuffer(256);

      mockCrypto.getRandomValues
        .mockReturnValueOnce(mockSalt)
        .mockReturnValueOnce(mockIV);
      
      mockCrypto.subtle.importKey.mockResolvedValueOnce('mock-key-material');
      mockCrypto.subtle.deriveKey.mockResolvedValueOnce('mock-derived-key');
      mockCrypto.subtle.exportKey.mockResolvedValueOnce(mockExported);
      mockCrypto.subtle.encrypt.mockResolvedValueOnce(mockEncrypted);

      const result = await MessageEncryption.encryptPrivateKey(mockPrivateKey as any, password);

      expect(typeof result).toBe('string');
      expect(mockCrypto.subtle.deriveKey).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'PBKDF2',
          salt: mockSalt,
          iterations: 100000,
          hash: 'SHA-256',
        }),
        'mock-key-material',
        expect.objectContaining({
          name: 'AES-GCM',
          length: 256,
        }),
        false,
        ['encrypt']
      );
    });

    it('should decrypt private key with password', async () => {
      const encryptedKey = btoa('encrypted-private-key-data-with-salt-and-iv');
      const password = 'test-password';
      const mockDecryptedKey = 'mock-decrypted-key';

      mockCrypto.subtle.importKey.mockResolvedValueOnce('mock-key-material');
      mockCrypto.subtle.deriveKey.mockResolvedValueOnce('mock-derived-key');
      mockCrypto.subtle.decrypt.mockResolvedValueOnce(new ArrayBuffer(256));
      mockCrypto.subtle.importKey.mockResolvedValueOnce(mockDecryptedKey);

      const result = await MessageEncryption.decryptPrivateKey(encryptedKey, password);

      expect(result).toBe(mockDecryptedKey);
    });
  });
});

describe('AnonymousSessionManager', () => {
  beforeEach(() => {
    // @ts-ignore
    global.crypto = mockCrypto;
    mockCrypto.getRandomValues.mockImplementation((arr) => {
      for (let i = 0; i < arr.length; i++) {
        arr[i] = Math.floor(Math.random() * 256);
      }
      return arr;
    });
  });

  describe('createAnonymousSession', () => {
    it('should create anonymous session with valid data', async () => {
      const mockPublicKey = 'mock-public-key';
      
      mockCrypto.subtle.exportKey.mockResolvedValueOnce(new ArrayBuffer(256));
      mockCrypto.subtle.digest.mockResolvedValueOnce(new ArrayBuffer(32));

      const result = await AnonymousSessionManager.createAnonymousSession(mockPublicKey as any);

      expect(result).toHaveProperty('sessionId');
      expect(result).toHaveProperty('publicKeyFingerprint');
      expect(result).toHaveProperty('ephemeralToken');
      expect(result).toHaveProperty('createdAt');
      expect(result).toHaveProperty('expiresAt');
      expect(result.isActive).toBe(true);
      
      // Verify expiration is 24 hours from now
      const expiryTime = new Date(result.expiresAt);
      const now = new Date();
      const hoursDiff = (expiryTime.getTime() - now.getTime()) / (1000 * 60 * 60);
      expect(hoursDiff).toBeCloseTo(24, 0);
    });
  });

  describe('generateSecureToken', () => {
    it('should generate tokens of correct length', async () => {
      const mockPublicKey = 'mock-public-key';
      
      mockCrypto.subtle.exportKey.mockResolvedValueOnce(new ArrayBuffer(256));
      mockCrypto.subtle.digest.mockResolvedValueOnce(new ArrayBuffer(32));

      const session = await AnonymousSessionManager.createAnonymousSession(mockPublicKey as any);

      expect(session.sessionId).toHaveLength(64); // 32 bytes * 2 hex chars
      expect(session.ephemeralToken).toHaveLength(64);
    });
  });
});

describe('AnonymousUserIdentifier', () => {
  describe('generateAnonymousId', () => {
    it('should generate consistent anonymous ID from fingerprint', () => {
      const fingerprint = 'test-fingerprint-123';

      const id1 = AnonymousUserIdentifier.generateAnonymousId(fingerprint);
      const id2 = AnonymousUserIdentifier.generateAnonymousId(fingerprint);

      expect(id1).toBe(id2);
      expect(id1).toMatch(/^anon_[a-f0-9]{12}$/);
    });

    it('should generate different IDs for different fingerprints', () => {
      const fingerprint1 = 'fingerprint-1';
      const fingerprint2 = 'fingerprint-2';

      const id1 = AnonymousUserIdentifier.generateAnonymousId(fingerprint1);
      const id2 = AnonymousUserIdentifier.generateAnonymousId(fingerprint2);

      expect(id1).not.toBe(id2);
    });
  });

  describe('verifyAnonymousId', () => {
    it('should verify correct anonymous ID', () => {
      const fingerprint = 'test-fingerprint';
      const anonymousId = AnonymousUserIdentifier.generateAnonymousId(fingerprint);

      const isValid = AnonymousUserIdentifier.verifyAnonymousId(anonymousId, fingerprint);

      expect(isValid).toBe(true);
    });

    it('should reject incorrect anonymous ID', () => {
      const fingerprint = 'test-fingerprint';
      const wrongId = 'anon_wrongid123';

      const isValid = AnonymousUserIdentifier.verifyAnonymousId(wrongId, fingerprint);

      expect(isValid).toBe(false);
    });
  });

  describe('generateDisplayName', () => {
    it('should generate consistent display name from fingerprint', () => {
      const fingerprint = 'test-fingerprint-123';

      const name1 = AnonymousUserIdentifier.generateDisplayName(fingerprint);
      const name2 = AnonymousUserIdentifier.generateDisplayName(fingerprint);

      expect(name1).toBe(name2);
      expect(name1).toMatch(/^[A-Za-z]+ [A-Za-z]+$/);
    });

    it('should generate different names for different fingerprints', () => {
      const fingerprint1 = 'fingerprint-1';
      const fingerprint2 = 'fingerprint-2';

      const name1 = AnonymousUserIdentifier.generateDisplayName(fingerprint1);
      const name2 = AnonymousUserIdentifier.generateDisplayName(fingerprint2);

      expect(name1).not.toBe(name2);
    });
  });
});

describe('Performance Benchmarks', () => {
  beforeEach(() => {
    // @ts-ignore
    global.crypto = mockCrypto;
    jest.clearAllMocks();
  });

  it('should encrypt message within performance threshold', async () => {
    const testMessage = 'Performance test message';
    const mockPublicKey = 'mock-public-key';
    
    // Setup mocks for successful encryption
    mockCrypto.subtle.generateKey.mockResolvedValueOnce('mock-aes-key');
    mockCrypto.subtle.encrypt
      .mockResolvedValueOnce(new ArrayBuffer(32))
      .mockResolvedValueOnce(new ArrayBuffer(256));
    mockCrypto.subtle.exportKey.mockResolvedValueOnce(new ArrayBuffer(32));
    mockCrypto.subtle.digest.mockResolvedValueOnce(new ArrayBuffer(32));
    mockCrypto.getRandomValues.mockReturnValue(new Uint8Array(12));

    const startTime = performance.now();
    await MessageEncryption.encryptMessage(testMessage, mockPublicKey as any);
    const endTime = performance.now();

    expect(endTime - startTime).toBeLessThan(10); // Should complete within 10ms
  });

  it('should decrypt message within performance threshold', async () => {
    const mockEncryptionData = {
      encryptedContent: btoa('encrypted-content'),
      iv: btoa('initialization-vector'),
      encryptedSymmetricKey: btoa('encrypted-aes-key'),
      messageHash: btoa('message-hash'),
    };
    const mockPrivateKey = 'mock-private-key';
    const decryptedMessage = 'Performance test message';
    const mockDecryptedContent = new TextEncoder().encode(decryptedMessage);

    mockCrypto.subtle.decrypt.mockResolvedValueOnce(new ArrayBuffer(32));
    mockCrypto.subtle.importKey.mockResolvedValueOnce('mock-aes-key');
    mockCrypto.subtle.decrypt.mockResolvedValueOnce(mockDecryptedContent.buffer);
    mockCrypto.subtle.digest.mockResolvedValueOnce(new ArrayBuffer(32));

    const startTime = performance.now();
    await MessageEncryption.decryptMessage(mockEncryptionData, mockPrivateKey as any);
    const endTime = performance.now();

    expect(endTime - startTime).toBeLessThan(10); // Should complete within 10ms
  });

  it('should generate fingerprint quickly', async () => {
    const mockPublicKey = 'mock-public-key';
    
    mockCrypto.subtle.exportKey.mockResolvedValueOnce(new ArrayBuffer(256));
    mockCrypto.subtle.digest.mockResolvedValueOnce(new ArrayBuffer(32));

    const startTime = performance.now();
    await MessageEncryption.generateFingerprint(mockPublicKey as any);
    const endTime = performance.now();

    expect(endTime - startTime).toBeLessThan(5); // Should complete within 5ms
  });
});