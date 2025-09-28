/**
 * Jest Setup Configuration
 * Global test setup and mocking
 */

import '@testing-library/jest-dom';

// Add WebCrypto API polyfill for Node.js environment
import { webcrypto } from 'crypto';
import { TextEncoder, TextDecoder } from 'util';

// Setup global crypto for tests
if (!global.crypto) {
  global.crypto = webcrypto;
}

// Setup global crypto.subtle for encryption tests
if (!global.crypto.subtle) {
  global.crypto.subtle = webcrypto.subtle;
}

// Setup TextEncoder/TextDecoder for encryption tests
if (!global.TextEncoder) {
  global.TextEncoder = TextEncoder;
}

if (!global.TextDecoder) {
  global.TextDecoder = TextDecoder;
}

// Mock Supabase globally - but allow TestDatabaseManager to use real client
jest.mock('@supabase/supabase-js', () => {
  const actual = jest.requireActual('@supabase/supabase-js');
  return {
    ...actual,
    createClient: jest.fn((url, key, options) => {
      // If service role key is being used, return real client for admin operations
      if (key && key.includes('service_role')) {
        return actual.createClient(url, key, options);
      }

      // Otherwise return mock for regular tests
      return {
        auth: {
          signIn: jest.fn(),
          signUp: jest.fn(),
          signOut: jest.fn(),
          signInWithPassword: jest.fn(() => Promise.resolve({
            data: { session: { user: { id: 'test-user-id' } } },
            error: null
          })),
          getSession: jest.fn(() => Promise.resolve({ data: { session: null } })),
          onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } })),
          admin: {
            createUser: jest.fn(() => Promise.resolve({
              data: { user: { id: 'test-user-id', email: 'test@example.com' } },
              error: null
            })),
            deleteUser: jest.fn(() => Promise.resolve({ error: null })),
            listUsers: jest.fn(() => Promise.resolve({ data: { users: [] }, error: null })),
            getUserById: jest.fn(() => Promise.resolve({ data: { user: null }, error: null })),
            updateUserById: jest.fn(() => Promise.resolve({ data: { user: null }, error: null }))
          }
        },
        from: jest.fn(() => {
          const mockChain = {
            select: jest.fn(() => mockChain),
            insert: jest.fn(() => mockChain),
            update: jest.fn(() => mockChain),
            delete: jest.fn(() => mockChain),
            upsert: jest.fn(() => mockChain),
            eq: jest.fn(() => mockChain),
            neq: jest.fn(() => mockChain),
            gt: jest.fn(() => mockChain),
            gte: jest.fn(() => mockChain),
            lt: jest.fn(() => mockChain),
            lte: jest.fn(() => mockChain),
            like: jest.fn(() => mockChain),
            ilike: jest.fn(() => mockChain),
            is: jest.fn(() => mockChain),
            in: jest.fn(() => mockChain),
            contains: jest.fn(() => mockChain),
            containedBy: jest.fn(() => mockChain),
            rangeGt: jest.fn(() => mockChain),
            rangeGte: jest.fn(() => mockChain),
            rangeLt: jest.fn(() => mockChain),
            rangeLte: jest.fn(() => mockChain),
            rangeAdjacent: jest.fn(() => mockChain),
            overlaps: jest.fn(() => mockChain),
            textSearch: jest.fn(() => mockChain),
            match: jest.fn(() => mockChain),
            not: jest.fn(() => mockChain),
            or: jest.fn(() => mockChain),
            filter: jest.fn(() => mockChain),
            order: jest.fn(() => mockChain),
            limit: jest.fn(() => mockChain),
            range: jest.fn(() => mockChain),
            single: jest.fn(() => Promise.resolve({
              data: { id: 'test-id', created_at: new Date().toISOString() },
              error: null
            })),
            maybeSingle: jest.fn(() => Promise.resolve({ data: null, error: null })),
            then: jest.fn((callback) => callback({
              data: [{ id: 'test-id', created_at: new Date().toISOString() }],
              error: null
            }))
          };
          return mockChain;
        })
      };
    })
  };
});

// Mock React Router
jest.mock('react-router-dom', () => {
  const actualModule = jest.requireActual ? jest.requireActual('react-router-dom') : {};
  return {
    ...actualModule,
    useNavigate: () => jest.fn(),
    useParams: () => ({}),
    useLocation: () => ({ pathname: '/', search: '', state: null })
  };
});

// Increase timeout for async operations
jest.setTimeout(15000);

// Suppress console warnings in tests
beforeAll(() => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterAll(async () => {
  console.warn.mockRestore?.();
  console.error.mockRestore?.();
  
  // Skip cleanup that's causing hanging
  // The test database manager cleanup is causing tests to hang
  // Tests should handle their own cleanup
});