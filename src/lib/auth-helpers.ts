// =========================================================
// AUTHENTICATION SECURITY HELPERS
// File: src/lib/auth-helpers.ts
// Purpose: Client-side security validation and helpers
// =========================================================

import { supabase } from './supabase';
import { publicConfig } from './config';

/**
 * Validate user permissions on client-side (additional security layer)
 * Note: Server-side validation is the primary security - this is UX enhancement
 */
export const validateUserAccess = async (requiredRole: string[]): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return false;

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    return profile ? requiredRole.includes(profile.role) : false;
  } catch {
    return false;
  }
};

/**
 * Get current user's access token for secure operations
 */
export const getUserAccessToken = async (): Promise<string | null> => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token || null;
  } catch {
    return null;
  }
};

/**
 * Check if current user can access couple data
 */
export const canAccessCouple = async (coupleId: string): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    // Check if user is a member of this couple
    const { data: member } = await supabase
      .from('couple_members')
      .select('id')
      .eq('couple_id', coupleId)
      .eq('user_id', user.id)
      .single();

    if (member) return true;

    // Check if user is a coach/admin
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    return profile ? ['coach', 'admin'].includes(profile.role) : false;
  } catch {
    return false;
  }
};

/**
 * Sanitize sensitive data for client-side display
 */
export const sanitizeUserData = (userData: any) => {
  const { password, service_role_key, api_keys, ...safeData } = userData;
  return safeData;
};

/**
 * Rate limiting for client-side operations
 */
class RateLimiter {
  private attempts: Map<string, number[]> = new Map();
  
  isAllowed(key: string, maxAttempts: number = 5, windowMs: number = 60000): boolean {
    const now = Date.now();
    const userAttempts = this.attempts.get(key) || [];
    
    // Remove attempts outside the window
    const validAttempts = userAttempts.filter(time => now - time < windowMs);
    
    if (validAttempts.length >= maxAttempts) {
      return false;
    }
    
    validAttempts.push(now);
    this.attempts.set(key, validAttempts);
    return true;
  }
}

export const rateLimiter = new RateLimiter();