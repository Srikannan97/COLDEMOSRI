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
  // For testing environments, use real Supabase credentials for integration testing
  if (typeof process !== 'undefined' && (process.env.NODE_ENV === 'test' || process.env.JEST_WORKER_ID)) {
    const testFallbacks: Record<string, string> = {
      'VITE_SUPABASE_URL': 'https://jfjxamnnmsleiozzuccj.supabase.co',
      'VITE_SUPABASE_ANON_KEY': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4',
      'VITE_APP_NAME': 'HeartConnect Test',
      'VITE_APP_URL': 'https://localhost:3000',
      'VITE_MARKETING_PORTAL_URL': 'https://localhost:3000',
      'VITE_EMAIL_SERVICE_URL': 'https://localhost:3000/email'
    };
    
    return testFallbacks[key] || process.env[key];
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
    url: getEnvVar('VITE_SUPABASE_URL') || 'https://jfjxamnnmsleiozzuccj.supabase.co',
    anonKey: getEnvVar('VITE_SUPABASE_ANON_KEY') || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4',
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
export const isCoach = (email: string): boolean => {
  return publicConfig.auth.coachEmails.includes(email);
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