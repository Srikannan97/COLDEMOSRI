/**
 * User Data Encryption/Decryption Utilities
 * Handles encryption/decryption of personal user information stored in database
 * Admin and coach information is not encrypted
 */

import { getUserRole } from '../config';

// Simple Base64 encoding/decoding for demonstration
// In production, this should use proper encryption keys
const ENCRYPTION_KEY = import.meta.env.VITE_USER_DATA_ENCRYPTION_KEY || 'default-key-change-in-production';

/**
 * Simple encryption function for user personal data
 * @param text - Plain text to encrypt
 * @returns Encrypted text (Base64 encoded)
 */
export function encryptUserData(text: string): string {
  if (!text) return text;

  try {
    // Simple XOR encryption with Base64 encoding
    const encrypted = text
      .split('')
      .map((char, i) =>
        String.fromCharCode(char.charCodeAt(0) ^ ENCRYPTION_KEY.charCodeAt(i % ENCRYPTION_KEY.length))
      )
      .join('');

    return btoa(encrypted);
  } catch (error) {
    console.error('Error encrypting user data:', error);
    return text; // Return original if encryption fails
  }
}

/**
 * Simple decryption function for user personal data
 * @param encryptedText - Encrypted text (Base64 encoded)
 * @returns Decrypted plain text
 */
export function decryptUserData(encryptedText: string): string {
  if (!encryptedText) return encryptedText;

  try {
    // Check if the text looks encrypted (Base64)
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(encryptedText)) {
      // Doesn't look encrypted, return as is
      return encryptedText;
    }

    const encrypted = atob(encryptedText);
    const decrypted = encrypted
      .split('')
      .map((char, i) =>
        String.fromCharCode(char.charCodeAt(0) ^ ENCRYPTION_KEY.charCodeAt(i % ENCRYPTION_KEY.length))
      )
      .join('');

    return decrypted;
  } catch (error) {
    console.error('Error decrypting user data:', error);
    return encryptedText; // Return encrypted if decryption fails
  }
}

/**
 * Decrypts user profile data based on user role
 * Admin and coach data is not encrypted
 * @param userProfile - User profile object with potentially encrypted fields
 * @param userEmail - User email to determine role
 * @returns User profile with decrypted fields
 */
export function decryptUserProfile(userProfile: any, userEmail: string): any {
  if (!userProfile) return userProfile;

  const userRole = getUserRole(userEmail);

  // Admin and coach data is not encrypted
  if (userRole === 'admin' || userRole === 'coach') {
    return userProfile;
  }

  // Decrypt personal data for regular users
  const decryptedProfile = { ...userProfile };

  // Decrypt common personal fields
  const fieldsToDecrypt = [
    'first_name',
    'last_name',
    'display_name',
    'full_name',
    'phone_number',
    'address',
    'city',
    'state',
    'country',
    'bio',
    'birth_place',
    'emergency_contact_name',
    'emergency_contact_phone'
  ];

  fieldsToDecrypt.forEach(field => {
    if (decryptedProfile[field]) {
      decryptedProfile[field] = decryptUserData(decryptedProfile[field]);
    }
  });

  return decryptedProfile;
}

/**
 * Gets the display name for a user, handling encryption and fallbacks
 * @param user - Auth user object
 * @param userProfile - User profile object
 * @returns Display name string
 */
export function getUserDisplayName(user: any, userProfile?: any): string {
  if (!user) return 'User';

  const userRole = getUserRole(user.email || '');

  // For admin and coach, data is not encrypted
  if (userRole === 'admin' || userRole === 'coach') {
    return (
      user.user_metadata?.first_name ||
      user.profile?.first_name ||
      userProfile?.first_name ||
      user.email?.split('@')[0] ||
      'User'
    );
  }

  // For regular users, decrypt the data
  let firstName = '';

  // Try different sources for first name
  if (user.user_metadata?.first_name) {
    firstName = decryptUserData(user.user_metadata.first_name);
  } else if (user.profile?.first_name) {
    firstName = decryptUserData(user.profile.first_name);
  } else if (userProfile?.first_name) {
    firstName = decryptUserData(userProfile.first_name);
  } else if (userProfile?.display_name) {
    firstName = decryptUserData(userProfile.display_name);
  }

  // If decryption gives us a valid name, use it
  if (firstName && firstName.trim() && firstName !== user.user_metadata?.first_name) {
    return firstName;
  }

  // Fallback to email prefix
  return user.email?.split('@')[0] || 'User';
}

/**
 * Checks if a string appears to be encrypted
 * @param text - Text to check
 * @returns True if text appears encrypted
 */
export function isEncrypted(text: string): boolean {
  if (!text) return false;

  // Check if it's Base64 encoded and looks different from normal text
  try {
    return (
      /^[A-Za-z0-9+/]*={0,2}$/.test(text) &&
      text.length > 10 &&
      atob(text) !== text
    );
  } catch {
    return false;
  }
}

/**
 * Safely decrypts text only if it appears to be encrypted
 * @param text - Text that may or may not be encrypted
 * @returns Decrypted text or original text if not encrypted
 */
export function safeDecrypt(text: string): string {
  if (!text) return text;

  if (isEncrypted(text)) {
    return decryptUserData(text);
  }

  return text;
}