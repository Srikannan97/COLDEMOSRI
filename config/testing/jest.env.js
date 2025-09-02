// Jest Environment Configuration
// Provides environment variables that would normally come from import.meta.env

globalThis.importMeta = {
  env: {
    VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL || 'https://test-project.supabase.co',
    VITE_SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY || 'test-anon-key',
    VITE_APP_ENV: 'test',
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || 'test-service-key'
  }
};

// Mock fetch for tests - Simple and reliable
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

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // Deprecated
    removeListener: jest.fn(), // Deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor(callback) {}
  observe() {}
  disconnect() {}
  unobserve() {}
};
