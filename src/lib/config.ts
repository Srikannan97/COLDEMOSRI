// =========================================================
// SECURE CONFIGURATION MANAGEMENT
// File: src/lib/config.ts
// Purpose: Centralize and validate environment variables
// =========================================================

// ========================================
// CLIENT-SIDE CONFIGURATION (Public/Safe)
// ========================================

// Environment variable helper that works in both browser and Node.js (Jest) environments
const getEnvVar = (key: string): string | undefined => {
  // For testing environments, use environment variables or process.env
  if (typeof process !== 'undefined' && (process.env.NODE_ENV === 'test' || process.env.JEST_WORKER_ID)) {
    return process.env[key];
  }
  
  // Check process.env for Node.js environments
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  
  // For browser environments with Vite, directly access import.meta.env
  // In Vite, these will be replaced at build time
  try {
    // @ts-ignore
    const env = import.meta.env;
    if (env && env[key]) {
      return env[key];
    }
  } catch (e) {
    // Fallback for environments where import.meta is not available
  }
  
  return undefined;
};

export const publicConfig = {
  supabase: {
    url: getEnvVar('VITE_SUPABASE_URL'),
    anonKey: getEnvVar('VITE_SUPABASE_ANON_KEY'),
  },
  app: {
    name: getEnvVar('VITE_APP_NAME') || 'HeartConnect Therapy Portal',
    url: getEnvVar('VITE_APP_URL') || 'https://connect.poojabharat.com',
    marketingPortalUrl: getEnvVar('VITE_MARKETING_PORTAL_URL') || 'https://support.poojabharat.com',
    emailServiceUrl: getEnvVar('VITE_EMAIL_SERVICE_URL'),
  },
  // User role configuration (emails are public info)
  auth: {
    adminEmail: 'support@poojabharat.com',
    coachEmails: ['poojaset@gmail.com', 'bharat.consultant@gmail.com', 'bharat.sethi@westernsydney.edu.au'],
  },
} as const;

// ========================================
// VALIDATION
// ========================================
export const validateClientConfig = () => {
  const errors: string[] = [];
  
  if (!publicConfig.supabase.url) {
    errors.push('VITE_SUPABASE_URL is required');
  }
  
  if (!publicConfig.supabase.anonKey) {
    errors.push('VITE_SUPABASE_ANON_KEY is required');
  }
  
  if (errors.length > 0) {
    throw new Error(`Configuration errors: ${errors.join(', ')}`);
  }
};

// ========================================
// SECURITY HELPERS
// ========================================

// Dynamic coach email cache (populated via refreshCoachList, falls back to hardcoded)
let _dynamicCoachEmails: string[] | null = null;

/**
 * Refresh the coach list from the database `coaches` table.
 * Call on app startup so isCoach() uses live data.
 */
export const refreshCoachList = async (): Promise<void> => {
  try {
    const { supabase } = await import('./supabase');
    const { data, error } = await supabase
      .from('coaches')
      .select('email')
      .eq('is_active', true);

    if (!error && data && data.length > 0) {
      _dynamicCoachEmails = data.map((c: { email: string }) => c.email);
    }
  } catch {
    // Keep hardcoded fallback — table may not exist yet
  }
};

export const isCoach = (email: string): boolean => {
  const emails = _dynamicCoachEmails || publicConfig.auth.coachEmails;
  return emails.includes(email);
};

export const isAdmin = (email: string): boolean => {
  return email === publicConfig.auth.adminEmail;
};

export const getUserRole = (email: string): 'admin' | 'coach' | 'couple_creator' | 'couple_invitee' => {
  if (isAdmin(email)) return 'admin';
  if (isCoach(email)) return 'coach';
  return 'couple_creator'; // Will be updated when joining
};

// Validate config on import (skip in test environments)
if (typeof window !== 'undefined' &&
    typeof process !== 'undefined' &&
    process.env.NODE_ENV !== 'test' &&
    !process.env.JEST_WORKER_ID) {
  validateClientConfig();
}