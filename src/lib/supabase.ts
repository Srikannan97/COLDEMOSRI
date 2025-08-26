import { createClient } from '@supabase/supabase-js';
import { publicConfig } from './config';

// Helper function to get environment variables with Jest compatibility
function getEnvVar(key: string): string | undefined {
  // Check if we're in a test environment with globalThis.importMeta
  if (typeof globalThis !== 'undefined' && globalThis.importMeta?.env) {
    return globalThis.importMeta.env[key];
  }
  
  // Check process.env (Node.js environment)
  if (typeof process !== 'undefined' && process.env) {
    return process.env[key];
  }
  
  // Fallback to import.meta.env (Vite environment)
  try {
    return import.meta.env[key];
  } catch {
    return undefined;
  }
}

// Get Supabase configuration with fallback to environment variables
const supabaseUrl = publicConfig.supabase.url || getEnvVar('VITE_SUPABASE_URL');
const supabaseAnonKey = publicConfig.supabase.anonKey || getEnvVar('VITE_SUPABASE_ANON_KEY');

// Validate configuration
if (!supabaseUrl) {
  console.error('Supabase URL is missing. Please check your .env file for VITE_SUPABASE_URL');
  throw new Error('supabaseUrl is required');
}

if (!supabaseAnonKey) {
  console.error('Supabase Anon Key is missing. Please check your .env file for VITE_SUPABASE_ANON_KEY');
  throw new Error('supabaseAnonKey is required');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);