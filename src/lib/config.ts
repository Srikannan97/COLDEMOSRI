// =========================================================
// SECURE CONFIGURATION MANAGEMENT
// File: src/lib/config.ts
// Purpose: Centralize and validate environment variables
// =========================================================

// ========================================
// CLIENT-SIDE CONFIGURATION (Public/Safe)
// ========================================
export const publicConfig = {
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL,
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
  },
  app: {
    name: import.meta.env.VITE_APP_NAME || 'HeartConnect Therapy Portal',
    url: import.meta.env.VITE_APP_URL || 'https://connect.poojabharat.com',
    marketingPortalUrl: import.meta.env.VITE_MARKETING_PORTAL_URL || 'https://support.poojabharat.com',
    emailServiceUrl: import.meta.env.VITE_EMAIL_SERVICE_URL,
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

// Validate config on import
if (typeof window !== 'undefined') {
  validateClientConfig();
}