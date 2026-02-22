/**
 * User Data Encryption/Decryption Utilities
 * Uses Web Crypto API AES-GCM for production-grade encryption.
 * Admin and coach information is not encrypted.
 */

import { getUserRole } from '../config';

// Derive a CryptoKey from the environment variable. Fail explicitly if missing.
const ENCRYPTION_KEY_RAW = (() => {
  try {
    // @ts-ignore - Vite injects import.meta.env at build time
    const key = import.meta.env?.VITE_USER_DATA_ENCRYPTION_KEY;
    if (key) return key;
  } catch { /* not in Vite context */ }
  if (typeof process !== 'undefined' && process.env?.VITE_USER_DATA_ENCRYPTION_KEY) {
    return process.env.VITE_USER_DATA_ENCRYPTION_KEY;
  }
  return null;
})();

let _cachedKey: CryptoKey | null = null;

async function getEncryptionKey(): Promise<CryptoKey> {
  if (_cachedKey) return _cachedKey;

  if (!ENCRYPTION_KEY_RAW) {
    throw new Error(
      'VITE_USER_DATA_ENCRYPTION_KEY environment variable is required for user data encryption. ' +
      'Set it to a 32-character (or longer) random string in .env.local.'
    );
  }

  // Derive a 256-bit key from the raw string via PBKDF2
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(ENCRYPTION_KEY_RAW),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  _cachedKey = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode('HeartConnect-v1'),
      iterations: 100_000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );

  return _cachedKey;
}

// Prefix for AES-GCM encrypted values to distinguish from legacy XOR or plaintext
const AES_PREFIX = 'aes:';
const LEGACY_XOR_KEY = 'default-key-change-in-production';

/**
 * Encrypt a string using AES-256-GCM via Web Crypto API.
 * Returns a prefixed base64 string: "aes:<iv>:<ciphertext>"
 */
export async function encryptUserData(text: string): Promise<string> {
  if (!text) return text;

  try {
    const key = await getEncryptionKey();
    const encoder = new TextEncoder();
    const iv = crypto.getRandomValues(new Uint8Array(12)); // 96-bit IV for GCM

    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoder.encode(text)
    );

    // Combine IV + ciphertext into a single base64 string
    const ivB64 = btoa(String.fromCharCode(...iv));
    const ctB64 = btoa(String.fromCharCode(...new Uint8Array(ciphertext)));
    return `${AES_PREFIX}${ivB64}:${ctB64}`;
  } catch (error) {
    console.error('Error encrypting user data:', error);
    return text; // Return original if encryption fails
  }
}

/**
 * Decrypt a string. Handles both new AES-GCM format and legacy XOR format.
 */
export async function decryptUserData(encryptedText: string): Promise<string> {
  if (!encryptedText) return encryptedText;

  try {
    // New AES-GCM format
    if (encryptedText.startsWith(AES_PREFIX)) {
      const payload = encryptedText.slice(AES_PREFIX.length);
      const [ivB64, ctB64] = payload.split(':');
      if (!ivB64 || !ctB64) return encryptedText;

      const key = await getEncryptionKey();
      const iv = Uint8Array.from(atob(ivB64), c => c.charCodeAt(0));
      const ciphertext = Uint8Array.from(atob(ctB64), c => c.charCodeAt(0));

      const plainBuffer = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        key,
        ciphertext
      );

      return new TextDecoder().decode(plainBuffer);
    }

    // Legacy XOR+Base64 format (for data encrypted before upgrade)
    if (/^[A-Za-z0-9+/]*={0,2}$/.test(encryptedText) && encryptedText.length > 10) {
      try {
        const decoded = atob(encryptedText);
        const decrypted = decoded
          .split('')
          .map((char, i) =>
            String.fromCharCode(char.charCodeAt(0) ^ LEGACY_XOR_KEY.charCodeAt(i % LEGACY_XOR_KEY.length))
          )
          .join('');
        // Basic sanity check: if the result contains printable ASCII, it's likely correct
        if (/^[\x20-\x7E]+$/.test(decrypted)) {
          return decrypted;
        }
      } catch {
        // Not valid legacy encrypted data
      }
    }

    // Not encrypted, return as-is
    return encryptedText;
  } catch (error) {
    console.error('Error decrypting user data:', error);
    return encryptedText;
  }
}

// Synchronous versions for backward compatibility in non-async contexts.
// These handle legacy XOR decryption only; AES-GCM requires async.
export function decryptUserDataSync(text: string): string {
  if (!text) return text;

  // AES-GCM values cannot be decrypted synchronously — return as-is
  if (text.startsWith(AES_PREFIX)) return text;

  // Handle legacy XOR format synchronously for display paths
  if (/^[A-Za-z0-9+/]*={0,2}$/.test(text) && text.length > 10) {
    try {
      const decoded = atob(text);
      const decrypted = decoded
        .split('')
        .map((char, i) =>
          String.fromCharCode(char.charCodeAt(0) ^ LEGACY_XOR_KEY.charCodeAt(i % LEGACY_XOR_KEY.length))
        )
        .join('');
      if (/^[\x20-\x7E]+$/.test(decrypted)) return decrypted;
    } catch { /* not encrypted */ }
  }

  return text;
}

/**
 * Decrypts user profile data based on user role.
 * Admin and coach data is not encrypted.
 */
export function decryptUserProfile(userProfile: any, userEmail: string): any {
  if (!userProfile) return userProfile;

  const userRole = getUserRole(userEmail);
  if (userRole === 'admin' || userRole === 'coach') {
    return userProfile;
  }

  const decryptedProfile = { ...userProfile };
  const fieldsToDecrypt = [
    'first_name', 'last_name', 'display_name', 'full_name',
    'phone_number', 'address', 'city', 'state', 'country',
    'bio', 'birth_place', 'emergency_contact_name', 'emergency_contact_phone'
  ];

  fieldsToDecrypt.forEach(field => {
    if (decryptedProfile[field]) {
      decryptedProfile[field] = decryptUserDataSync(decryptedProfile[field]);
    }
  });

  return decryptedProfile;
}

/**
 * Gets the display name for a user, handling encryption and fallbacks.
 */
export function getUserDisplayName(user: any, userProfile?: any): string {
  if (!user) return 'User';

  const userRole = getUserRole(user.email || '');

  if (userRole === 'admin' || userRole === 'coach') {
    return (
      user.user_metadata?.first_name ||
      user.profile?.first_name ||
      userProfile?.first_name ||
      user.email?.split('@')[0] ||
      'User'
    );
  }

  let firstName = '';
  if (user.user_metadata?.first_name) {
    firstName = decryptUserDataSync(user.user_metadata.first_name);
  } else if (user.profile?.first_name) {
    firstName = decryptUserDataSync(user.profile.first_name);
  } else if (userProfile?.first_name) {
    firstName = decryptUserDataSync(userProfile.first_name);
  } else if (userProfile?.display_name) {
    firstName = decryptUserDataSync(userProfile.display_name);
  }

  // Return decrypted name only if it's valid (not still encrypted or a placeholder)
  if (firstName && firstName.trim() && !isEncrypted(firstName) &&
      !firstName.includes('[ENCRYPTED]') && !firstName.includes('[encrypted]')) {
    return firstName;
  }

  return user.email?.split('@')[0] || 'User';
}

/**
 * Checks if a string appears to be encrypted (either AES-GCM or legacy XOR).
 */
export function isEncrypted(text: string): boolean {
  if (!text) return false;
  if (text.startsWith(AES_PREFIX)) return true;
  try {
    return /^[A-Za-z0-9+/]*={0,2}$/.test(text) && text.length > 10 && atob(text) !== text;
  } catch {
    return false;
  }
}

/**
 * Safely decrypts text only if it appears to be encrypted.
 */
export function safeDecrypt(text: string): string {
  if (!text) return text;
  if (isEncrypted(text)) return decryptUserDataSync(text);
  return text;
}
