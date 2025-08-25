/**
 * Jest Environment Setup - Set environment variables for testing
 */

// Set NODE_ENV to test
process.env.NODE_ENV = 'test';

// Set Supabase test environment variables
process.env.VITE_SUPABASE_URL = 'https://test.supabase.co';
process.env.VITE_SUPABASE_ANON_KEY = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYW5vbiIsImlhdCI6MTY0MzgwMDAwMCwiZXhwIjoxOTU5MTYwMDAwfQ.test-anon-key';

// Set application test environment variables
process.env.VITE_APP_NAME = 'HeartConnect Test';
process.env.VITE_APP_URL = 'https://localhost:3000';
process.env.VITE_MARKETING_PORTAL_URL = 'https://localhost:3000';
process.env.VITE_EMAIL_SERVICE_URL = 'https://localhost:3000/email';

// Additional test environment flags
process.env.JEST_WORKER_ID = '1';