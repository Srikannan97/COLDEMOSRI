import { createClient } from '@supabase/supabase-js';
import { publicConfig } from './config';

// Get Supabase configuration with fallback to direct import.meta.env access
const supabaseUrl = publicConfig.supabase.url || import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = publicConfig.supabase.anonKey || import.meta.env.VITE_SUPABASE_ANON_KEY;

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