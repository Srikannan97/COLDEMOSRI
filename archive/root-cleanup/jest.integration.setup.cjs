/**
 * Jest Integration Setup Configuration (CommonJS)
 */

// Set environment variables for testing
process.env.NODE_ENV = 'test';
process.env.VITE_SUPABASE_URL = 'https://test-project.supabase.co';
process.env.VITE_SUPABASE_ANON_KEY = 'test-anon-key';
process.env.VITE_APP_ENV = 'test';

// Mock importMeta for ES module compatibility
globalThis.importMeta = {
  env: {
    VITE_SUPABASE_URL: 'https://test-project.supabase.co',
    VITE_SUPABASE_ANON_KEY: 'test-anon-key',
    VITE_APP_ENV: 'test'
  }
};

// Global test timeout
jest.setTimeout(45000);

// Console warnings handling
const originalWarn = console.warn;
console.warn = (...args) => {
  if (args[0] && args[0].includes && args[0].includes('Warning:')) {
    return;
  }
  originalWarn.apply(console, args);
};

// Global test setup
beforeAll(async () => {
  // Any global setup can go here
});

afterAll(async () => {
  // Any global cleanup can go here
});