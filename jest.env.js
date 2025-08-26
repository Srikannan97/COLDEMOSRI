/**
 * Jest Environment Setup
 * Mock import.meta for Jest testing environment
 */

// Mock import.meta for Node.js environment
globalThis.importMeta = {
  env: {
    VITE_SUPABASE_URL: 'https://test-project.supabase.co',
    VITE_SUPABASE_ANON_KEY: 'test-anon-key',
    VITE_APP_ENV: 'test',
    NODE_ENV: 'test'
  }
};

// Make import.meta globally available
Object.defineProperty(global, 'import', {
  value: {
    meta: globalThis.importMeta
  }
});

// Mock browser APIs
Object.defineProperty(window, 'location', {
  value: {
    hostname: 'localhost',
    href: 'http://localhost:3000',
    origin: 'http://localhost:3000'
  }
});