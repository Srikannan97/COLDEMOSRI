// Security Test Environment Configuration
// Provides secure test environment for Node.js-based security tests

globalThis.importMeta = {
  env: {
    VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL || 'https://test-project.supabase.co',
    VITE_SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY || 'test-anon-key',
    VITE_APP_ENV: 'test',
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || 'test-service-key'
  }
};

// Mock fetch for Node.js environment
global.fetch = jest.fn(() => Promise.resolve({
  ok: true,
  status: 200,
  statusText: 'OK',
  headers: new Map(),
  json: () => Promise.resolve({}),
  text: () => Promise.resolve(''),
  blob: () => Promise.resolve(new Blob()),
  arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)),
  clone: jest.fn()
}));

// Also add it to globalThis for modern environments
if (typeof globalThis !== 'undefined') {
  globalThis.fetch = global.fetch;
}

// Mock crypto for Node.js if not available
if (typeof global.crypto === 'undefined') {
  const { webcrypto } = require('crypto');
  global.crypto = webcrypto;
}

// Mock console methods for cleaner test output
global.console = {
  ...console,
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn()
};

// Set up security test environment variables
process.env.NODE_ENV = 'test';
process.env.SECURITY_TEST_MODE = 'true';

// Mock timers for consistent test behavior
jest.useFakeTimers({
  advanceTimers: true,
});