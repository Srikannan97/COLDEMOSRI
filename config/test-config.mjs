import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env file
dotenv.config({ path: join(__dirname, '..', '.env') });

// Validate required environment variables
const requiredEnvVars = [
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_ANON_KEY'
];

const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ Missing required environment variables:', missingVars);
  console.error('Please create a .env file with the required variables.');
  console.error('Copy .env.example to .env and fill in your values.');
  process.exit(1);
}

// Export configuration
export const config = {
  supabase: {
    url: process.env.VITE_SUPABASE_URL,
    anonKey: process.env.VITE_SUPABASE_ANON_KEY,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY
  },
  api: {
    openai: process.env.OPENAI_API_KEY,
    anthropic: process.env.ANTHROPIC_API_KEY,
    resend: process.env.RESEND_API_KEY
  },
  app: {
    name: process.env.VITE_APP_NAME || 'HeartConnect',
    url: process.env.VITE_APP_URL || 'http://localhost:5173',
    debugMode: process.env.VITE_DEBUG_MODE === 'true'
  }
};

// Security check - never expose service role key to client
if (typeof window !== 'undefined' && config.supabase.serviceRoleKey) {
  console.error('⚠️ WARNING: Service role key detected in browser environment!');
  delete config.supabase.serviceRoleKey;
}

export default config;