/**
 * End-to-End Encryption and Security Layer for HeartConnect
 * 
 * Features:
 * - Modern cryptography for E2E encryption (Web Crypto API)
 * - Anonymous session management with secure tokens
 * - Message delivery status tracking (privacy-compliant)
 * - Secure key exchange and management
 * - Anonymous user identification system
 */

import { supabase } from '../supabase';

// =======================
// Types and Interfaces
// =======================

// Core encryption key types
export interface EncryptionKeys {
  publicKey: CryptoKey;
  privateKey: CryptoKey;
}

// Signal Protocol inspired types for double ratchet
export interface DoubleRatchetKeys {
  identityKey: CryptoKey;
  signedPreKey: CryptoKey;
  oneTimePreKeys: CryptoKey[];
  ephemeralKey: CryptoKey;
}

export interface RatchetState {
  rootKey: Uint8Array;
  chainKey: Uint8Array;
  receivingChainKey: Uint8Array;
  sendingChainKey: Uint8Array;
  dhRatchetKey: CryptoKey;
  messageNumber: number;
  previousChainLength: number;
}

export interface SessionKeys {
  sessionId: string;
  ratchetState: RatchetState;
  skippedMessageKeys: Map<string, Uint8Array>;
  createdAt: Date;
  lastUsed: Date;
}

// Group messaging encryption types
export interface GroupSession {
  groupId: string;
  sessionKey: Uint8Array;
  members: string[];
  keyRotationSchedule: Date;
  version: number;
}

// Key rotation and perfect forward secrecy
export interface KeyRotationSchedule {
  userId: string;
  currentKeyId: string;
  nextRotationDate: Date;
  rotationInterval: number; // in hours
  isAutoRotationEnabled: boolean;
}

export interface MessageEncryptionData {
  encryptedContent: string;
  iv: string;
  encryptedSymmetricKey: string;
  messageHash: string;
}

export interface AnonymousSession {
  sessionId: string;
  publicKeyFingerprint: string;
  ephemeralToken: string;
  createdAt: string;
  expiresAt: string;
  isActive: boolean;
}

export interface SecureMessage {
  id: string;
  sessionId: string;
  encryptedData: MessageEncryptionData;
  deliveryStatus: MessageDeliveryStatus;
  timestamp: string;
  senderFingerprint: string;
  recipientFingerprint: string;
}

export interface MessageDeliveryStatus {
  status: 'sent' | 'delivered' | 'read' | 'failed';
  timestamp: string;
  deliveryAttempts: number;
  lastAttemptAt?: string;
  failureReason?: string;
}

export interface UserKeyPair {
  userId: string;
  publicKeyPem: string;
  encryptedPrivateKey: string;
  keyFingerprint: string;
  createdAt: string;
  isActive: boolean;
}

export interface KeyExchangeRequest {
  requestId: string;
  requesterFingerprint: string;
  targetFingerprint: string;
  encryptedRequest: string;
  status: 'pending' | 'accepted' | 'rejected' | 'expired';
  createdAt: string;
  expiresAt: string;
}

// =======================
// Cryptographic Utilities
// =======================

export class MessageEncryption {
  // Core encryption algorithms
  private static readonly ALGORITHM = 'RSA-OAEP';
  private static readonly AES_ALGORITHM = 'AES-GCM';
  private static readonly KEY_SIZE = 2048;
  private static readonly AES_KEY_SIZE = 256;
  private static readonly IV_SIZE = 12; // 96 bits for GCM
  
  // Signal Protocol constants
  private static readonly X25519_ALGORITHM = 'X25519';
  private static readonly ED25519_ALGORITHM = 'Ed25519';
  private static readonly ECDH_ALGORITHM = 'ECDH';
  private static readonly CHACHA20_ALGORITHM = 'ChaCha20-Poly1305';
  
  // HKDF and key derivation
  private static readonly HKDF_HASH = 'SHA-256';
  private static readonly HKDF_SALT_SIZE = 32;
  private static readonly CHAIN_KEY_SIZE = 32;
  private static readonly MESSAGE_KEY_SIZE = 32;
  
  // Security constants
  private static readonly MAX_SKIP_MESSAGES = 1000;
  private static readonly KEY_ROTATION_HOURS = 24;
  private static readonly SESSION_TIMEOUT_HOURS = 168; // 1 week

  /**
   * Generate RSA key pair for asymmetric encryption
   */
  static async generateKeyPair(): Promise<EncryptionKeys> {
    try {
      // Check if crypto.subtle is available
      if (!crypto || !crypto.subtle) {
        throw new Error('WebCrypto API not available in this environment');
      }

      const keyPair = await crypto.subtle.generateKey(
        {
          name: this.ALGORITHM,
          modulusLength: this.KEY_SIZE,
          publicExponent: new Uint8Array([1, 0, 1]),
          hash: 'SHA-256',
        },
        true, // extractable
        ['encrypt', 'decrypt']
      );

      return {
        publicKey: keyPair.publicKey,
        privateKey: keyPair.privateKey,
      };
    } catch (error) {
      console.error('Error generating key pair:', error);
      throw new Error('Failed to generate encryption keys');
    }
  }

  /**
   * Generate AES key for symmetric encryption
   */
  static async generateAESKey(): Promise<CryptoKey> {
    try {
      return await crypto.subtle.generateKey(
        {
          name: this.AES_ALGORITHM,
          length: this.AES_KEY_SIZE,
        },
        true, // extractable
        ['encrypt', 'decrypt']
      );
    } catch (error) {
      console.error('Error generating AES key:', error);
      throw new Error('Failed to generate symmetric key');
    }
  }

  /**
   * Encrypt message using hybrid encryption (RSA + AES)
   */
  static async encryptMessage(
    message: string,
    recipientPublicKey: CryptoKey
  ): Promise<MessageEncryptionData> {
    try {
      // Generate symmetric key for this message
      const aesKey = await this.generateAESKey();
      
      // Generate random IV
      const iv = crypto.getRandomValues(new Uint8Array(this.IV_SIZE));
      
      // Encrypt message with AES
      const encoder = new TextEncoder();
      const messageData = encoder.encode(message);
      
      const encryptedMessage = await crypto.subtle.encrypt(
        {
          name: this.AES_ALGORITHM,
          iv: iv,
        },
        aesKey,
        messageData
      );

      // Export AES key and encrypt it with recipient's public key
      const exportedAESKey = await crypto.subtle.exportKey('raw', aesKey);
      const encryptedAESKey = await crypto.subtle.encrypt(
        {
          name: this.ALGORITHM,
        },
        recipientPublicKey,
        exportedAESKey
      );

      // Generate message hash for integrity
      const messageHash = await crypto.subtle.digest('SHA-256', messageData);

      return {
        encryptedContent: this.arrayBufferToBase64(encryptedMessage),
        iv: this.arrayBufferToBase64(iv.buffer),
        encryptedSymmetricKey: this.arrayBufferToBase64(encryptedAESKey),
        messageHash: this.arrayBufferToBase64(messageHash),
      };
    } catch (error) {
      console.error('Error encrypting message:', error);
      throw new Error('Failed to encrypt message');
    }
  }

  /**
   * Decrypt message using hybrid decryption
   */
  static async decryptMessage(
    encryptionData: MessageEncryptionData,
    privateKey: CryptoKey
  ): Promise<string> {
    try {
      // Decrypt the AES key
      const encryptedAESKeyBuffer = this.base64ToArrayBuffer(encryptionData.encryptedSymmetricKey);
      const aesKeyBuffer = await crypto.subtle.decrypt(
        {
          name: this.ALGORITHM,
        },
        privateKey,
        encryptedAESKeyBuffer
      );

      // Import the AES key
      const aesKey = await crypto.subtle.importKey(
        'raw',
        aesKeyBuffer,
        {
          name: this.AES_ALGORITHM,
          length: this.AES_KEY_SIZE,
        },
        false,
        ['decrypt']
      );

      // Decrypt the message
      const iv = this.base64ToArrayBuffer(encryptionData.iv);
      const encryptedContent = this.base64ToArrayBuffer(encryptionData.encryptedContent);
      
      const decryptedMessage = await crypto.subtle.decrypt(
        {
          name: this.AES_ALGORITHM,
          iv: new Uint8Array(iv),
        },
        aesKey,
        encryptedContent
      );

      // Verify message integrity
      const messageHash = await crypto.subtle.digest('SHA-256', decryptedMessage);
      const expectedHash = this.base64ToArrayBuffer(encryptionData.messageHash);
      
      if (!this.arraysEqual(new Uint8Array(messageHash), new Uint8Array(expectedHash))) {
        throw new Error('Message integrity verification failed');
      }

      const decoder = new TextDecoder();
      return decoder.decode(decryptedMessage);
    } catch (error) {
      console.error('Error decrypting message:', error);
      throw new Error('Failed to decrypt message');
    }
  }

  /**
   * Generate public key fingerprint
   */
  static async generateFingerprint(publicKey: CryptoKey): Promise<string> {
    try {
      const exported = await crypto.subtle.exportKey('spki', publicKey);
      const hash = await crypto.subtle.digest('SHA-256', exported);
      return this.arrayBufferToBase64(hash).substring(0, 16);
    } catch (error) {
      console.error('Error generating fingerprint:', error);
      throw new Error('Failed to generate key fingerprint');
    }
  }

  /**
   * Export public key to PEM format
   */
  static async exportPublicKeyToPEM(publicKey: CryptoKey): Promise<string> {
    try {
      const exported = await crypto.subtle.exportKey('spki', publicKey);
      const base64 = this.arrayBufferToBase64(exported);
      const pem = `-----BEGIN PUBLIC KEY-----\n${base64.match(/.{1,64}/g)?.join('\n')}\n-----END PUBLIC KEY-----`;
      return pem;
    } catch (error) {
      console.error('Error exporting public key:', error);
      throw new Error('Failed to export public key');
    }
  }

  /**
   * Import public key from PEM format
   */
  static async importPublicKeyFromPEM(pemKey: string): Promise<CryptoKey> {
    try {
      const base64 = pemKey
        .replace(/-----BEGIN PUBLIC KEY-----/g, '')
        .replace(/-----END PUBLIC KEY-----/g, '')
        .replace(/\s/g, '');
      
      const keyData = this.base64ToArrayBuffer(base64);
      
      return await crypto.subtle.importKey(
        'spki',
        keyData,
        {
          name: this.ALGORITHM,
          hash: 'SHA-256',
        },
        true,
        ['encrypt']
      );
    } catch (error) {
      console.error('Error importing public key:', error);
      throw new Error('Failed to import public key');
    }
  }

  /**
   * Encrypt private key with password
   */
  static async encryptPrivateKey(privateKey: CryptoKey, password: string): Promise<string> {
    try {
      // Derive key from password
      const encoder = new TextEncoder();
      const passwordData = encoder.encode(password);
      const salt = crypto.getRandomValues(new Uint8Array(16));
      
      const keyMaterial = await crypto.subtle.importKey(
        'raw',
        passwordData,
        'PBKDF2',
        false,
        ['deriveKey']
      );

      const derivedKey = await crypto.subtle.deriveKey(
        {
          name: 'PBKDF2',
          salt: salt,
          iterations: 100000,
          hash: 'SHA-256',
        },
        keyMaterial,
        {
          name: 'AES-GCM',
          length: 256,
        },
        false,
        ['encrypt']
      );

      // Export and encrypt private key
      const exported = await crypto.subtle.exportKey('pkcs8', privateKey);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      
      const encrypted = await crypto.subtle.encrypt(
        {
          name: 'AES-GCM',
          iv: iv,
        },
        derivedKey,
        exported
      );

      // Combine salt, iv, and encrypted data
      const result = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
      result.set(salt, 0);
      result.set(iv, salt.length);
      result.set(new Uint8Array(encrypted), salt.length + iv.length);

      return this.arrayBufferToBase64(result.buffer);
    } catch (error) {
      console.error('Error encrypting private key:', error);
      throw new Error('Failed to encrypt private key');
    }
  }

  /**
   * Decrypt private key with password
   */
  static async decryptPrivateKey(encryptedPrivateKey: string, password: string): Promise<CryptoKey> {
    try {
      const data = new Uint8Array(this.base64ToArrayBuffer(encryptedPrivateKey));
      
      // Extract salt, iv, and encrypted data
      const salt = data.slice(0, 16);
      const iv = data.slice(16, 28);
      const encrypted = data.slice(28);

      // Derive key from password
      const encoder = new TextEncoder();
      const passwordData = encoder.encode(password);
      
      const keyMaterial = await crypto.subtle.importKey(
        'raw',
        passwordData,
        'PBKDF2',
        false,
        ['deriveKey']
      );

      const derivedKey = await crypto.subtle.deriveKey(
        {
          name: 'PBKDF2',
          salt: salt,
          iterations: 100000,
          hash: 'SHA-256',
        },
        keyMaterial,
        {
          name: 'AES-GCM',
          length: 256,
        },
        false,
        ['decrypt']
      );

      // Decrypt private key
      const decrypted = await crypto.subtle.decrypt(
        {
          name: 'AES-GCM',
          iv: iv,
        },
        derivedKey,
        encrypted
      );

      // Import the decrypted private key
      return await crypto.subtle.importKey(
        'pkcs8',
        decrypted,
        {
          name: this.ALGORITHM,
          hash: 'SHA-256',
        },
        true,
        ['decrypt']
      );
    } catch (error) {
      console.error('Error decrypting private key:', error);
      throw new Error('Failed to decrypt private key');
    }
  }

  // Utility methods
  private static arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private static base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  private static arraysEqual(a: Uint8Array, b: Uint8Array): boolean {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }

  // =======================
  // Double Ratchet Implementation (Signal Protocol Inspired)
  // =======================

  /**
   * Generate X25519 key pair for ECDH
   */
  static async generateX25519KeyPair(): Promise<CryptoKeyPair> {
    try {
      return await crypto.subtle.generateKey(
        {
          name: this.X25519_ALGORITHM,
          namedCurve: 'X25519',
        },
        true,
        ['deriveKey', 'deriveBits']
      );
    } catch (error) {
      // Fallback to ECDH P-256 if X25519 not available
      return await crypto.subtle.generateKey(
        {
          name: this.ECDH_ALGORITHM,
          namedCurve: 'P-256',
        },
        true,
        ['deriveKey', 'deriveBits']
      );
    }
  }

  /**
   * Generate Ed25519 key pair for signatures
   */
  static async generateEd25519KeyPair(): Promise<CryptoKeyPair> {
    try {
      return await crypto.subtle.generateKey(
        {
          name: this.ED25519_ALGORITHM,
          namedCurve: 'Ed25519',
        },
        true,
        ['sign', 'verify']
      );
    } catch (error) {
      // Fallback to ECDSA P-256 if Ed25519 not available
      return await crypto.subtle.generateKey(
        {
          name: 'ECDSA',
          namedCurve: 'P-256',
        },
        true,
        ['sign', 'verify']
      );
    }
  }

  /**
   * HKDF key derivation function
   */
  static async hkdf(
    ikm: Uint8Array,
    salt: Uint8Array,
    info: Uint8Array,
    length: number
  ): Promise<Uint8Array> {
    try {
      const key = await crypto.subtle.importKey(
        'raw',
        ikm,
        'HKDF',
        false,
        ['deriveKey']
      );

      const derivedKey = await crypto.subtle.deriveKey(
        {
          name: 'HKDF',
          salt,
          info,
          hash: this.HKDF_HASH,
        },
        key,
        {
          name: 'AES-GCM',
          length: length * 8,
        },
        true,
        ['encrypt', 'decrypt']
      );

      const exported = await crypto.subtle.exportKey('raw', derivedKey);
      return new Uint8Array(exported);
    } catch (error) {
      console.error('HKDF derivation failed:', error);
      throw new Error('Key derivation failed');
    }
  }

  /**
   * Perform ECDH key exchange
   */
  static async performECDH(
    privateKey: CryptoKey,
    publicKey: CryptoKey
  ): Promise<Uint8Array> {
    try {
      const sharedSecret = await crypto.subtle.deriveKey(
        {
          name: privateKey.algorithm.name,
          public: publicKey,
        },
        privateKey,
        {
          name: 'AES-GCM',
          length: 256,
        },
        true,
        ['encrypt', 'decrypt']
      );

      const exported = await crypto.subtle.exportKey('raw', sharedSecret);
      return new Uint8Array(exported);
    } catch (error) {
      console.error('ECDH failed:', error);
      throw new Error('Key exchange failed');
    }
  }

  /**
   * Initialize double ratchet session
   */
  static async initializeDoubleRatchet(
    identityKeyPair: CryptoKeyPair,
    remoteIdentityKey: CryptoKey,
    preKeyPair: CryptoKeyPair
  ): Promise<RatchetState> {
    try {
      // Perform triple DH
      const dh1 = await this.performECDH(identityKeyPair.privateKey, preKeyPair.publicKey);
      const dh2 = await this.performECDH(preKeyPair.privateKey, remoteIdentityKey);
      const dh3 = await this.performECDH(preKeyPair.privateKey, preKeyPair.publicKey);

      // Combine shared secrets
      const sharedSecret = new Uint8Array(dh1.length + dh2.length + dh3.length);
      sharedSecret.set(dh1, 0);
      sharedSecret.set(dh2, dh1.length);
      sharedSecret.set(dh3, dh1.length + dh2.length);

      // Derive root key
      const salt = crypto.getRandomValues(new Uint8Array(this.HKDF_SALT_SIZE));
      const info = new TextEncoder().encode('HeartConnect-RootKey');
      const rootKey = await this.hkdf(sharedSecret, salt, info, this.CHAIN_KEY_SIZE);

      // Initialize chain keys
      const chainKeySalt = crypto.getRandomValues(new Uint8Array(this.HKDF_SALT_SIZE));
      const chainKeyInfo = new TextEncoder().encode('HeartConnect-ChainKey');
      const sendingChainKey = await this.hkdf(rootKey, chainKeySalt, chainKeyInfo, this.CHAIN_KEY_SIZE);
      const receivingChainKey = new Uint8Array(this.CHAIN_KEY_SIZE); // Will be derived when receiving

      return {
        rootKey,
        chainKey: sendingChainKey,
        receivingChainKey,
        sendingChainKey,
        dhRatchetKey: preKeyPair.privateKey,
        messageNumber: 0,
        previousChainLength: 0,
      };
    } catch (error) {
      console.error('Failed to initialize double ratchet:', error);
      throw new Error('Double ratchet initialization failed');
    }
  }

  /**
   * Advance message chain key
   */
  static async advanceChainKey(chainKey: Uint8Array): Promise<Uint8Array> {
    const hmacKey = await crypto.subtle.importKey(
      'raw',
      chainKey,
      { name: 'HMAC', hash: this.HKDF_HASH },
      false,
      ['sign']
    );

    const message = new TextEncoder().encode('ChainKey');
    const signature = await crypto.subtle.sign('HMAC', hmacKey, message);
    return new Uint8Array(signature);
  }

  /**
   * Derive message key from chain key
   */
  static async deriveMessageKey(chainKey: Uint8Array): Promise<Uint8Array> {
    const hmacKey = await crypto.subtle.importKey(
      'raw',
      chainKey,
      { name: 'HMAC', hash: this.HKDF_HASH },
      false,
      ['sign']
    );

    const message = new TextEncoder().encode('MessageKey');
    const signature = await crypto.subtle.sign('HMAC', hmacKey, message);
    return new Uint8Array(signature).slice(0, this.MESSAGE_KEY_SIZE);
  }

  /**
   * Encrypt message with double ratchet
   */
  static async encryptWithDoubleRatchet(
    message: string,
    ratchetState: RatchetState
  ): Promise<{ encryptedMessage: string; iv: string; messageNumber: number }> {
    try {
      // Derive message key
      const messageKey = await this.deriveMessageKey(ratchetState.sendingChainKey);
      
      // Advance chain key
      ratchetState.sendingChainKey = await this.advanceChainKey(ratchetState.sendingChainKey);
      const currentMessageNumber = ratchetState.messageNumber++;

      // Import message key for AES-GCM
      const cryptoKey = await crypto.subtle.importKey(
        'raw',
        messageKey,
        { name: this.AES_ALGORITHM },
        false,
        ['encrypt']
      );

      // Encrypt message
      const iv = crypto.getRandomValues(new Uint8Array(this.IV_SIZE));
      const encoder = new TextEncoder();
      const messageData = encoder.encode(message);

      const encryptedData = await crypto.subtle.encrypt(
        {
          name: this.AES_ALGORITHM,
          iv,
        },
        cryptoKey,
        messageData
      );

      return {
        encryptedMessage: this.arrayBufferToBase64(encryptedData),
        iv: this.arrayBufferToBase64(iv.buffer),
        messageNumber: currentMessageNumber,
      };
    } catch (error) {
      console.error('Double ratchet encryption failed:', error);
      throw new Error('Double ratchet encryption failed');
    }
  }

  /**
   * Decrypt message with double ratchet
   */
  static async decryptWithDoubleRatchet(
    encryptedMessage: string,
    iv: string,
    messageNumber: number,
    ratchetState: RatchetState,
    skippedMessageKeys: Map<string, Uint8Array>
  ): Promise<string> {
    try {
      const messageKey = skippedMessageKeys.get(`${messageNumber}`);
      if (!messageKey) {
        // Derive keys up to this message
        await this.skipMessageKeys(messageNumber, ratchetState, skippedMessageKeys);
      }

      const derivedMessageKey = skippedMessageKeys.get(`${messageNumber}`);
      if (!derivedMessageKey) {
        throw new Error('Could not derive message key');
      }

      // Import message key
      const cryptoKey = await crypto.subtle.importKey(
        'raw',
        derivedMessageKey,
        { name: this.AES_ALGORITHM },
        false,
        ['decrypt']
      );

      // Decrypt message
      const ivBuffer = this.base64ToArrayBuffer(iv);
      const encryptedData = this.base64ToArrayBuffer(encryptedMessage);

      const decryptedData = await crypto.subtle.decrypt(
        {
          name: this.AES_ALGORITHM,
          iv: new Uint8Array(ivBuffer),
        },
        cryptoKey,
        encryptedData
      );

      // Remove used key
      skippedMessageKeys.delete(`${messageNumber}`);

      const decoder = new TextDecoder();
      return decoder.decode(decryptedData);
    } catch (error) {
      console.error('Double ratchet decryption failed:', error);
      throw new Error('Double ratchet decryption failed');
    }
  }

  /**
   * Skip message keys for out-of-order messages
   */
  private static async skipMessageKeys(
    targetMessageNumber: number,
    ratchetState: RatchetState,
    skippedMessageKeys: Map<string, Uint8Array>
  ): Promise<void> {
    const currentMessageNumber = ratchetState.messageNumber;
    if (targetMessageNumber - currentMessageNumber > this.MAX_SKIP_MESSAGES) {
      throw new Error('Too many skipped messages');
    }

    for (let i = currentMessageNumber; i <= targetMessageNumber; i++) {
      const messageKey = await this.deriveMessageKey(ratchetState.receivingChainKey);
      skippedMessageKeys.set(`${i}`, messageKey);
      ratchetState.receivingChainKey = await this.advanceChainKey(ratchetState.receivingChainKey);
    }

    ratchetState.messageNumber = targetMessageNumber + 1;
  }

  // =======================
  // Perfect Forward Secrecy & Key Rotation
  // =======================

  /**
   * Rotate session keys
   */
  static async rotateSessionKeys(
    userId: string,
    oldRatchetState: RatchetState
  ): Promise<RatchetState> {
    try {
      // Generate new DH ratchet key
      const newKeyPair = await this.generateX25519KeyPair();
      
      // Perform DH ratchet step
      const dhOutput = await this.performECDH(newKeyPair.privateKey, oldRatchetState.dhRatchetKey);
      
      // Derive new root key and chain key
      const salt = crypto.getRandomValues(new Uint8Array(this.HKDF_SALT_SIZE));
      const info = new TextEncoder().encode('HeartConnect-RatchetStep');
      const newRootKey = await this.hkdf(
        new Uint8Array([...oldRatchetState.rootKey, ...dhOutput]),
        salt,
        info,
        this.CHAIN_KEY_SIZE
      );
      
      const newChainKey = await this.hkdf(
        newRootKey,
        crypto.getRandomValues(new Uint8Array(this.HKDF_SALT_SIZE)),
        new TextEncoder().encode('HeartConnect-NewChainKey'),
        this.CHAIN_KEY_SIZE
      );

      // Update rotation schedule in database
      await this.scheduleNextKeyRotation(userId);

      return {
        rootKey: newRootKey,
        chainKey: newChainKey,
        receivingChainKey: oldRatchetState.receivingChainKey,
        sendingChainKey: newChainKey,
        dhRatchetKey: newKeyPair.privateKey,
        messageNumber: 0,
        previousChainLength: oldRatchetState.messageNumber,
      };
    } catch (error) {
      console.error('Key rotation failed:', error);
      throw new Error('Key rotation failed');
    }
  }

  /**
   * Schedule next key rotation
   */
  private static async scheduleNextKeyRotation(userId: string): Promise<void> {
    const nextRotation = new Date();
    nextRotation.setHours(nextRotation.getHours() + this.KEY_ROTATION_HOURS);

    await supabase
      .from('key_rotation_schedules')
      .upsert({
        user_id: userId,
        next_rotation_date: nextRotation.toISOString(),
        rotation_interval: this.KEY_ROTATION_HOURS,
        is_auto_rotation_enabled: true,
        updated_at: new Date().toISOString(),
      });
  }

  /**
   * Check if key rotation is needed
   */
  static async isKeyRotationNeeded(userId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('key_rotation_schedules')
        .select('next_rotation_date')
        .eq('user_id', userId)
        .single();

      if (error || !data) return true; // Force rotation if no schedule exists

      const nextRotation = new Date(data.next_rotation_date);
      return new Date() >= nextRotation;
    } catch (error) {
      console.error('Error checking rotation schedule:', error);
      return true; // Force rotation on error
    }
  }

  // =======================
  // Timing Attack Protection
  // =======================

  /**
   * Constant-time comparison to prevent timing attacks
   */
  static constantTimeEquals(a: Uint8Array, b: Uint8Array): boolean {
    if (a.length !== b.length) {
      return false;
    }
    
    let result = 0;
    for (let i = 0; i < a.length; i++) {
      result |= a[i] ^ b[i];
    }
    
    return result === 0;
  }

  /**
   * Add secure padding to prevent timing attacks
   */
  static addSecurePadding(data: Uint8Array, targetLength: number): Uint8Array {
    if (data.length >= targetLength) {
      return data;
    }

    const padded = new Uint8Array(targetLength);
    padded.set(data, 0);
    
    // Fill remaining with cryptographically secure random bytes
    const padding = crypto.getRandomValues(new Uint8Array(targetLength - data.length));
    padded.set(padding, data.length);
    
    return padded;
  }

  /**
   * Remove secure padding
   */
  static removeSecurePadding(paddedData: Uint8Array, originalLength: number): Uint8Array {
    return paddedData.slice(0, originalLength);
  }
}

// =======================
// Anonymous Session Management
// =======================

export class AnonymousSessionManager {
  private static readonly SESSION_DURATION_HOURS = 24;
  private static readonly TOKEN_LENGTH = 32;

  /**
   * Create an anonymous session
   */
  static async createAnonymousSession(userPublicKey: CryptoKey): Promise<AnonymousSession> {
    try {
      const sessionId = this.generateSecureToken();
      const ephemeralToken = this.generateSecureToken();
      const publicKeyFingerprint = await MessageEncryption.generateFingerprint(userPublicKey);
      
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + this.SESSION_DURATION_HOURS);

      const session: AnonymousSession = {
        sessionId,
        publicKeyFingerprint,
        ephemeralToken,
        createdAt: new Date().toISOString(),
        expiresAt: expiresAt.toISOString(),
        isActive: true,
      };

      // Store session in database
      const { error } = await supabase
        .from('anonymous_sessions')
        .insert({
          session_id: sessionId,
          public_key_fingerprint: publicKeyFingerprint,
          ephemeral_token: ephemeralToken,
          expires_at: expiresAt.toISOString(),
          is_active: true,
        });

      if (error) throw error;

      return session;
    } catch (error) {
      console.error('Error creating anonymous session:', error);
      throw new Error('Failed to create anonymous session');
    }
  }

  /**
   * Validate anonymous session
   */
  static async validateSession(sessionId: string, ephemeralToken: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('anonymous_sessions')
        .select('*')
        .eq('session_id', sessionId)
        .eq('ephemeral_token', ephemeralToken)
        .eq('is_active', true)
        .single();

      if (error || !data) return false;

      // Check if session is expired
      const now = new Date();
      const expiresAt = new Date(data.expires_at);
      
      if (now > expiresAt) {
        // Deactivate expired session
        await supabase
          .from('anonymous_sessions')
          .update({ is_active: false })
          .eq('session_id', sessionId);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error validating session:', error);
      return false;
    }
  }

  /**
   * Extend session duration
   */
  static async extendSession(sessionId: string, additionalHours: number = 24): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('anonymous_sessions')
        .select('expires_at')
        .eq('session_id', sessionId)
        .single();

      if (error || !data) return false;

      const currentExpiry = new Date(data.expires_at);
      const newExpiry = new Date(currentExpiry.getTime() + (additionalHours * 60 * 60 * 1000));

      const { error: updateError } = await supabase
        .from('anonymous_sessions')
        .update({ expires_at: newExpiry.toISOString() })
        .eq('session_id', sessionId);

      return !updateError;
    } catch (error) {
      console.error('Error extending session:', error);
      return false;
    }
  }

  /**
   * Invalidate session
   */
  static async invalidateSession(sessionId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('anonymous_sessions')
        .update({ is_active: false })
        .eq('session_id', sessionId);

      return !error;
    } catch (error) {
      console.error('Error invalidating session:', error);
      return false;
    }
  }

  /**
   * Generate secure random token
   */
  private static generateSecureToken(): string {
    const array = new Uint8Array(this.TOKEN_LENGTH);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }
}

// =======================
// Secure Key Management
// =======================

export class SecureKeyManager {
  /**
   * Store user key pair in database
   */
  static async storeUserKeyPair(
    userId: string,
    publicKey: CryptoKey,
    privateKey: CryptoKey,
    password: string
  ): Promise<string> {
    try {
      const publicKeyPem = await MessageEncryption.exportPublicKeyToPEM(publicKey);
      const encryptedPrivateKey = await MessageEncryption.encryptPrivateKey(privateKey, password);
      const keyFingerprint = await MessageEncryption.generateFingerprint(publicKey);

      // Deactivate existing keys
      await supabase
        .from('user_key_pairs')
        .update({ is_active: false })
        .eq('user_id', userId);

      // Store new key pair
      const { error } = await supabase
        .from('user_key_pairs')
        .insert({
          user_id: userId,
          public_key_pem: publicKeyPem,
          encrypted_private_key: encryptedPrivateKey,
          key_fingerprint: keyFingerprint,
          is_active: true,
        });

      if (error) throw error;

      return keyFingerprint;
    } catch (error) {
      console.error('Error storing user key pair:', error);
      throw new Error('Failed to store key pair');
    }
  }

  /**
   * Retrieve user's public key by fingerprint
   */
  static async getUserPublicKey(fingerprint: string): Promise<CryptoKey | null> {
    try {
      const { data, error } = await supabase
        .from('user_key_pairs')
        .select('public_key_pem')
        .eq('key_fingerprint', fingerprint)
        .eq('is_active', true)
        .single();

      if (error || !data) return null;

      return await MessageEncryption.importPublicKeyFromPEM(data.public_key_pem);
    } catch (error) {
      console.error('Error retrieving public key:', error);
      return null;
    }
  }

  /**
   * Retrieve user's private key
   */
  static async getUserPrivateKey(userId: string, password: string): Promise<CryptoKey | null> {
    try {
      const { data, error } = await supabase
        .from('user_key_pairs')
        .select('encrypted_private_key')
        .eq('user_id', userId)
        .eq('is_active', true)
        .single();

      if (error || !data) return null;

      return await MessageEncryption.decryptPrivateKey(data.encrypted_private_key, password);
    } catch (error) {
      console.error('Error retrieving private key:', error);
      return null;
    }
  }

  /**
   * Get user's key fingerprint
   */
  static async getUserKeyFingerprint(userId: string): Promise<string | null> {
    try {
      const { data, error } = await supabase
        .from('user_key_pairs')
        .select('key_fingerprint')
        .eq('user_id', userId)
        .eq('is_active', true)
        .single();

      return error || !data ? null : data.key_fingerprint;
    } catch (error) {
      console.error('Error retrieving key fingerprint:', error);
      return null;
    }
  }
}

// =======================
// Message Delivery Tracking
// =======================

export class MessageDeliveryTracker {
  /**
   * Send encrypted message with delivery tracking
   */
  static async sendSecureMessage(
    sessionId: string,
    encryptedData: MessageEncryptionData,
    senderFingerprint: string,
    recipientFingerprint: string
  ): Promise<string> {
    try {
      const messageId = crypto.randomUUID();
      const deliveryStatus: MessageDeliveryStatus = {
        status: 'sent',
        timestamp: new Date().toISOString(),
        deliveryAttempts: 1,
      };

      const { error } = await supabase
        .from('secure_messages')
        .insert({
          id: messageId,
          session_id: sessionId,
          encrypted_content: encryptedData.encryptedContent,
          encryption_iv: encryptedData.iv,
          encrypted_symmetric_key: encryptedData.encryptedSymmetricKey,
          message_hash: encryptedData.messageHash,
          sender_fingerprint: senderFingerprint,
          recipient_fingerprint: recipientFingerprint,
          delivery_status: deliveryStatus.status,
          delivery_timestamp: deliveryStatus.timestamp,
          delivery_attempts: deliveryStatus.deliveryAttempts,
        });

      if (error) throw error;

      return messageId;
    } catch (error) {
      console.error('Error sending secure message:', error);
      throw new Error('Failed to send secure message');
    }
  }

  /**
   * Update message delivery status
   */
  static async updateDeliveryStatus(
    messageId: string,
    status: MessageDeliveryStatus['status'],
    failureReason?: string
  ): Promise<boolean> {
    try {
      const updateData: any = {
        delivery_status: status,
        delivery_timestamp: new Date().toISOString(),
      };

      if (status === 'failed' && failureReason) {
        updateData.failure_reason = failureReason;
        updateData.delivery_attempts = supabase.raw('delivery_attempts + 1');
        updateData.last_attempt_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('secure_messages')
        .update(updateData)
        .eq('id', messageId);

      return !error;
    } catch (error) {
      console.error('Error updating delivery status:', error);
      return false;
    }
  }

  /**
   * Get messages for session (privacy-compliant)
   */
  static async getSessionMessages(sessionId: string, recipientFingerprint: string): Promise<SecureMessage[]> {
    try {
      const { data, error } = await supabase
        .from('secure_messages')
        .select('*')
        .eq('session_id', sessionId)
        .eq('recipient_fingerprint', recipientFingerprint)
        .order('created_at', { ascending: true });

      if (error) throw error;

      return (data || []).map(row => ({
        id: row.id,
        sessionId: row.session_id,
        encryptedData: {
          encryptedContent: row.encrypted_content,
          iv: row.encryption_iv,
          encryptedSymmetricKey: row.encrypted_symmetric_key,
          messageHash: row.message_hash,
        },
        deliveryStatus: {
          status: row.delivery_status,
          timestamp: row.delivery_timestamp,
          deliveryAttempts: row.delivery_attempts,
          lastAttemptAt: row.last_attempt_at,
          failureReason: row.failure_reason,
        },
        timestamp: row.created_at,
        senderFingerprint: row.sender_fingerprint,
        recipientFingerprint: row.recipient_fingerprint,
      }));
    } catch (error) {
      console.error('Error retrieving session messages:', error);
      return [];
    }
  }

  /**
   * Mark message as read
   */
  static async markMessageAsRead(messageId: string): Promise<boolean> {
    return this.updateDeliveryStatus(messageId, 'read');
  }

  /**
   * Get delivery statistics (privacy-compliant)
   */
  static async getDeliveryStats(sessionId: string): Promise<{
    total: number;
    sent: number;
    delivered: number;
    read: number;
    failed: number;
  }> {
    try {
      const { data, error } = await supabase
        .from('secure_messages')
        .select('delivery_status')
        .eq('session_id', sessionId);

      if (error) throw error;

      const stats = {
        total: data?.length || 0,
        sent: 0,
        delivered: 0,
        read: 0,
        failed: 0,
      };

      data?.forEach(row => {
        switch (row.delivery_status) {
          case 'sent': stats.sent++; break;
          case 'delivered': stats.delivered++; break;
          case 'read': stats.read++; break;
          case 'failed': stats.failed++; break;
        }
      });

      return stats;
    } catch (error) {
      console.error('Error retrieving delivery stats:', error);
      return { total: 0, sent: 0, delivered: 0, read: 0, failed: 0 };
    }
  }
}

// =======================
// Secure Key Exchange
// =======================

export class SecureKeyExchange {
  /**
   * Initiate key exchange request
   */
  static async initiateKeyExchange(
    requesterFingerprint: string,
    targetFingerprint: string,
    requesterPublicKey: CryptoKey
  ): Promise<string> {
    try {
      const requestId = crypto.randomUUID();
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24); // 24 hour expiry

      // Create encrypted request
      const requestData = {
        timestamp: new Date().toISOString(),
        requesterFingerprint,
        publicKey: await MessageEncryption.exportPublicKeyToPEM(requesterPublicKey),
      };

      // For now, we'll store the request data as JSON
      // In a more advanced implementation, this could be encrypted with the target's public key
      const encryptedRequest = btoa(JSON.stringify(requestData));

      const { error } = await supabase
        .from('key_exchange_requests')
        .insert({
          request_id: requestId,
          requester_fingerprint: requesterFingerprint,
          target_fingerprint: targetFingerprint,
          encrypted_request: encryptedRequest,
          status: 'pending',
          expires_at: expiresAt.toISOString(),
        });

      if (error) throw error;

      return requestId;
    } catch (error) {
      console.error('Error initiating key exchange:', error);
      throw new Error('Failed to initiate key exchange');
    }
  }

  /**
   * Accept key exchange request
   */
  static async acceptKeyExchange(requestId: string, acceptorPublicKey: CryptoKey): Promise<boolean> {
    try {
      const acceptorPublicKeyPem = await MessageEncryption.exportPublicKeyToPEM(acceptorPublicKey);
      
      const { error } = await supabase
        .from('key_exchange_requests')
        .update({
          status: 'accepted',
          acceptor_public_key: acceptorPublicKeyPem,
          accepted_at: new Date().toISOString(),
        })
        .eq('request_id', requestId)
        .eq('status', 'pending');

      return !error;
    } catch (error) {
      console.error('Error accepting key exchange:', error);
      return false;
    }
  }

  /**
   * Reject key exchange request
   */
  static async rejectKeyExchange(requestId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('key_exchange_requests')
        .update({
          status: 'rejected',
          rejected_at: new Date().toISOString(),
        })
        .eq('request_id', requestId)
        .eq('status', 'pending');

      return !error;
    } catch (error) {
      console.error('Error rejecting key exchange:', error);
      return false;
    }
  }

  /**
   * Get pending key exchange requests
   */
  static async getPendingRequests(targetFingerprint: string): Promise<KeyExchangeRequest[]> {
    try {
      const { data, error } = await supabase
        .from('key_exchange_requests')
        .select('*')
        .eq('target_fingerprint', targetFingerprint)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;

      return (data || []).map(row => ({
        requestId: row.request_id,
        requesterFingerprint: row.requester_fingerprint,
        targetFingerprint: row.target_fingerprint,
        encryptedRequest: row.encrypted_request,
        status: row.status,
        createdAt: row.created_at,
        expiresAt: row.expires_at,
      }));
    } catch (error) {
      console.error('Error retrieving pending requests:', error);
      return [];
    }
  }

  /**
   * Get accepted key exchange for communication
   */
  static async getAcceptedKeyExchange(
    requesterFingerprint: string,
    targetFingerprint: string
  ): Promise<{ requesterPublicKey: CryptoKey; acceptorPublicKey: CryptoKey } | null> {
    try {
      const { data, error } = await supabase
        .from('key_exchange_requests')
        .select('encrypted_request, acceptor_public_key')
        .or(`and(requester_fingerprint.eq.${requesterFingerprint},target_fingerprint.eq.${targetFingerprint}),and(requester_fingerprint.eq.${targetFingerprint},target_fingerprint.eq.${requesterFingerprint})`)
        .eq('status', 'accepted')
        .single();

      if (error || !data) return null;

      // Decode the requester's public key from the encrypted request
      const requestData = JSON.parse(atob(data.encrypted_request));
      const requesterPublicKey = await MessageEncryption.importPublicKeyFromPEM(requestData.publicKey);
      const acceptorPublicKey = await MessageEncryption.importPublicKeyFromPEM(data.acceptor_public_key);

      return { requesterPublicKey, acceptorPublicKey };
    } catch (error) {
      console.error('Error retrieving accepted key exchange:', error);
      return null;
    }
  }
}

// =======================
// Anonymous User Identification
// =======================

export class AnonymousUserIdentifier {
  private static readonly IDENTIFIER_LENGTH = 12;

  /**
   * Generate anonymous identifier from public key fingerprint
   */
  static generateAnonymousId(publicKeyFingerprint: string): string {
    // Create a deterministic but anonymous identifier
    const hash = this.simpleHash(publicKeyFingerprint);
    return `anon_${hash.substring(0, this.IDENTIFIER_LENGTH)}`;
  }

  /**
   * Verify anonymous identifier
   */
  static verifyAnonymousId(anonymousId: string, publicKeyFingerprint: string): boolean {
    const expectedId = this.generateAnonymousId(publicKeyFingerprint);
    return anonymousId === expectedId;
  }

  /**
   * Generate display name for anonymous user
   */
  static generateDisplayName(publicKeyFingerprint: string): string {
    const adjectives = [
      'Curious', 'Thoughtful', 'Gentle', 'Wise', 'Kind',
      'Bright', 'Warm', 'Calm', 'Bold', 'Creative'
    ];
    
    const nouns = [
      'Phoenix', 'River', 'Mountain', 'Star', 'Ocean',
      'Forest', 'Dawn', 'Moon', 'Sun', 'Wind'
    ];

    const hash = parseInt(this.simpleHash(publicKeyFingerprint), 16);
    const adjective = adjectives[hash % adjectives.length];
    const noun = nouns[Math.floor(hash / adjectives.length) % nouns.length];

    return `${adjective} ${noun}`;
  }

  /**
   * Simple hash function for deterministic anonymous identifiers
   */
  private static simpleHash(input: string): string {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16);
  }
}

// =======================
// Main Encryption Service
// =======================

export class EncryptionService {
  private keyPair: EncryptionKeys | null = null;
  private sessionId: string | null = null;

  /**
   * Initialize encryption service with user keys
   */
  async initialize(userId: string, password: string): Promise<void> {
    try {
      // Try to load existing key pair
      const existingFingerprint = await SecureKeyManager.getUserKeyFingerprint(userId);
      
      if (existingFingerprint) {
        const privateKey = await SecureKeyManager.getUserPrivateKey(userId, password);
        const publicKey = await SecureKeyManager.getUserPublicKey(existingFingerprint);
        
        if (privateKey && publicKey) {
          this.keyPair = { privateKey, publicKey };
          return;
        }
      }

      // Generate new key pair if none exists or loading failed
      this.keyPair = await MessageEncryption.generateKeyPair();
      await SecureKeyManager.storeUserKeyPair(userId, this.keyPair.publicKey, this.keyPair.privateKey, password);
    } catch (error) {
      console.error('Error initializing encryption service:', error);
      throw new Error('Failed to initialize encryption service');
    }
  }

  /**
   * Create anonymous session
   */
  async createSession(): Promise<string> {
    if (!this.keyPair) {
      throw new Error('Encryption service not initialized');
    }

    const session = await AnonymousSessionManager.createAnonymousSession(this.keyPair.publicKey);
    this.sessionId = session.sessionId;
    return session.sessionId;
  }

  /**
   * Send encrypted message
   */
  async sendMessage(message: string, recipientFingerprint: string): Promise<string> {
    if (!this.keyPair || !this.sessionId) {
      throw new Error('Encryption service not initialized or no active session');
    }

    const recipientPublicKey = await SecureKeyManager.getUserPublicKey(recipientFingerprint);
    if (!recipientPublicKey) {
      throw new Error('Recipient public key not found');
    }

    const encryptedData = await MessageEncryption.encryptMessage(message, recipientPublicKey);
    const senderFingerprint = await MessageEncryption.generateFingerprint(this.keyPair.publicKey);

    return await MessageDeliveryTracker.sendSecureMessage(
      this.sessionId,
      encryptedData,
      senderFingerprint,
      recipientFingerprint
    );
  }

  /**
   * Receive and decrypt messages
   */
  async receiveMessages(): Promise<Array<{ id: string; message: string; senderFingerprint: string; timestamp: string }>> {
    if (!this.keyPair || !this.sessionId) {
      throw new Error('Encryption service not initialized or no active session');
    }

    const recipientFingerprint = await MessageEncryption.generateFingerprint(this.keyPair.publicKey);
    const secureMessages = await MessageDeliveryTracker.getSessionMessages(this.sessionId, recipientFingerprint);

    const decryptedMessages = [];
    for (const secureMessage of secureMessages) {
      try {
        const decryptedContent = await MessageEncryption.decryptMessage(
          secureMessage.encryptedData,
          this.keyPair.privateKey
        );

        decryptedMessages.push({
          id: secureMessage.id,
          message: decryptedContent,
          senderFingerprint: secureMessage.senderFingerprint,
          timestamp: secureMessage.timestamp,
        });

        // Mark message as delivered
        await MessageDeliveryTracker.updateDeliveryStatus(secureMessage.id, 'delivered');
      } catch (error) {
        console.error('Error decrypting message:', error);
        await MessageDeliveryTracker.updateDeliveryStatus(secureMessage.id, 'failed', 'Decryption failed');
      }
    }

    return decryptedMessages;
  }

  /**
   * Get user's anonymous identifier
   */
  async getAnonymousId(): Promise<string> {
    if (!this.keyPair) {
      throw new Error('Encryption service not initialized');
    }

    const fingerprint = await MessageEncryption.generateFingerprint(this.keyPair.publicKey);
    return AnonymousUserIdentifier.generateAnonymousId(fingerprint);
  }

  /**
   * Get user's display name
   */
  async getDisplayName(): Promise<string> {
    if (!this.keyPair) {
      throw new Error('Encryption service not initialized');
    }

    const fingerprint = await MessageEncryption.generateFingerprint(this.keyPair.publicKey);
    return AnonymousUserIdentifier.generateDisplayName(fingerprint);
  }

  /**
   * Get user's public key fingerprint
   */
  async getPublicKeyFingerprint(): Promise<string> {
    if (!this.keyPair) {
      throw new Error('Encryption service not initialized');
    }

    return await MessageEncryption.generateFingerprint(this.keyPair.publicKey);
  }

  /**
   * Cleanup session
   */
  async cleanup(): Promise<void> {
    if (this.sessionId) {
      await AnonymousSessionManager.invalidateSession(this.sessionId);
      this.sessionId = null;
    }
    this.keyPair = null;
  }
}

// =======================
// Exports
// =======================

export {
  MessageEncryption,
  AnonymousSessionManager,
  SecureKeyManager,
  MessageDeliveryTracker,
  SecureKeyExchange,
  AnonymousUserIdentifier,
  EncryptionService,
};

// Default export
export default EncryptionService;