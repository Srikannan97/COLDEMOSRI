/**
 * Jest Setup Configuration
 * Global test setup and mocking
 */

import '@testing-library/jest-dom';

// Mock Supabase globally
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => ({
    auth: {
      signIn: jest.fn(),
      signUp: jest.fn(),
      signOut: jest.fn(),
      getSession: jest.fn(() => Promise.resolve({ data: { session: null } })),
      onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } }))
    },
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn(() => Promise.resolve({ data: null, error: null }))
    }))
  }))
}));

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