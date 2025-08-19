import { createClient } from '@supabase/supabase-js';
import { publicConfig } from './config';

export const supabase = createClient(
  publicConfig.supabase.url,
  publicConfig.supabase.anonKey
);