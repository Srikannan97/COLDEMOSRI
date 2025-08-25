/**
 * Unified Supabase Mock for HeartConnect Tests
 * Provides consistent mocking across all test files
 */

import { jest } from '@jest/globals';

// Create reusable mock query builder
export const createMockQuery = () => ({
  select: jest.fn().mockReturnThis(),
  insert: jest.fn().mockReturnThis(),
  update: jest.fn().mockReturnThis(),
  delete: jest.fn().mockReturnThis(),
  upsert: jest.fn().mockReturnThis(),
  eq: jest.fn().mockReturnThis(),
  neq: jest.fn().mockReturnThis(),
  gt: jest.fn().mockReturnThis(),
  gte: jest.fn().mockReturnThis(),
  lt: jest.fn().mockReturnThis(),
  lte: jest.fn().mockReturnThis(),
  like: jest.fn().mockReturnThis(),
  ilike: jest.fn().mockReturnThis(),
  is: jest.fn().mockReturnThis(),
  in: jest.fn().mockReturnThis(),
  or: jest.fn().mockReturnThis(),
  and: jest.fn().mockReturnThis(),
  not: jest.fn().mockReturnThis(),
  contains: jest.fn().mockReturnThis(),
  containedBy: jest.fn().mockReturnThis(),
  rangeGt: jest.fn().mockReturnThis(),
  rangeGte: jest.fn().mockReturnThis(),
  rangeLt: jest.fn().mockReturnThis(),
  rangeLte: jest.fn().mockReturnThis(),
  rangeAdjacent: jest.fn().mockReturnThis(),
  overlaps: jest.fn().mockReturnThis(),
  textSearch: jest.fn().mockReturnThis(),
  match: jest.fn().mockReturnThis(),
  order: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  range: jest.fn().mockReturnThis(),
  abortSignal: jest.fn().mockReturnThis(),
  single: jest.fn().mockResolvedValue({ data: null, error: null }),
  maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
  csv: jest.fn().mockResolvedValue({ data: '', error: null }),
  geojson: jest.fn().mockResolvedValue({ data: null, error: null }),
  explain: jest.fn().mockResolvedValue({ data: null, error: null }),
  rollback: jest.fn().mockResolvedValue({ data: null, error: null }),
  returns: jest.fn().mockReturnThis(),
  then: jest.fn().mockResolvedValue({ data: [], error: null })
});

// Create reusable mock channel
export const createMockChannel = () => ({
  on: jest.fn().mockReturnThis(),
  subscribe: jest.fn().mockReturnValue({ error: null }),
  unsubscribe: jest.fn().mockReturnValue({ error: null }),
  send: jest.fn().mockResolvedValue({ error: null }),
  track: jest.fn().mockResolvedValue({ error: null }),
  untrack: jest.fn().mockResolvedValue({ error: null })
});

// Create reusable mock storage
export const createMockStorage = () => ({
  from: jest.fn().mockReturnValue({
    upload: jest.fn().mockResolvedValue({ data: { path: 'test-path' }, error: null }),
    download: jest.fn().mockResolvedValue({ data: new Blob(), error: null }),
    list: jest.fn().mockResolvedValue({ data: [], error: null }),
    remove: jest.fn().mockResolvedValue({ data: [], error: null }),
    move: jest.fn().mockResolvedValue({ data: null, error: null }),
    copy: jest.fn().mockResolvedValue({ data: null, error: null }),
    createSignedUrl: jest.fn().mockResolvedValue({ data: { signedUrl: 'test-url' }, error: null }),
    createSignedUrls: jest.fn().mockResolvedValue({ data: [], error: null }),
    getPublicUrl: jest.fn().mockReturnValue({ data: { publicUrl: 'test-public-url' } })
  })
});

// Password validation helper
const validatePassword = (password: string) => {
  const weakPasswords = ['123456', 'password', 'qwerty', '12345678', 'admin', 'password123'];
  
  if (weakPasswords.includes(password) || password.length < 8) {
    return {
      error: {
        message: 'Password should contain at least 8 characters with uppercase, lowercase, numbers and special characters',
        status: 422
      }
    };
  }
  
  return { error: null };
};

// Create reusable mock auth
export const createMockAuth = () => ({
  signUp: jest.fn().mockImplementation(({ email, password }) => {
    const passwordValidation = validatePassword(password);
    
    if (passwordValidation.error) {
      return Promise.resolve({
        data: { user: null, session: null },
        error: passwordValidation.error
      });
    }
    
    return Promise.resolve({
      data: { 
        user: { 
          id: `test-user-${Date.now()}`, 
          email, 
          email_confirmed_at: new Date().toISOString(),
          created_at: new Date().toISOString()
        }, 
        session: {
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          token_type: 'bearer',
          user: { id: `test-user-${Date.now()}`, email }
        }
      }, 
      error: null 
    });
  }),
  signInWithPassword: jest.fn().mockImplementation(({ email, password }) => {
    const passwordValidation = validatePassword(password);
    
    if (passwordValidation.error) {
      return Promise.resolve({
        data: { user: null, session: null },
        error: passwordValidation.error
      });
    }
    
    return Promise.resolve({
      data: { 
        user: { 
          id: `signin-user-${Date.now()}`, 
          email, 
          email_confirmed_at: new Date().toISOString() 
        }, 
        session: {
          access_token: `mock-access-token-${Date.now()}`,
          refresh_token: 'mock-refresh-token',
          token_type: 'bearer',
          expires_in: 3600,
          user: { id: `signin-user-${Date.now()}`, email }
        }
      }, 
      error: null 
    });
  }),
  signInWithOAuth: jest.fn().mockResolvedValue({ data: { user: null, session: null }, error: null }),
  signOut: jest.fn().mockResolvedValue({ error: null }),
  resetPasswordForEmail: jest.fn().mockResolvedValue({ error: null }),
  updateUser: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
  setSession: jest.fn().mockResolvedValue({ data: { session: null }, error: null }),
  refreshSession: jest.fn().mockResolvedValue({ data: { session: null }, error: null }),
  getSession: jest.fn().mockResolvedValue({ data: { session: null }, error: null }),
  getUser: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
  onAuthStateChange: jest.fn().mockReturnValue({ 
    data: { subscription: { unsubscribe: jest.fn() } }
  }),
  mfa: {
    enroll: jest.fn().mockResolvedValue({ 
      data: { id: 'test-factor-id', type: 'totp', totp: { qr_code: 'mock-qr-code' } }, 
      error: null 
    }),
    challenge: jest.fn().mockResolvedValue({ data: { id: 'test-challenge-id' }, error: null }),
    verify: jest.fn().mockResolvedValue({ data: { valid: true }, error: null }),
    unenroll: jest.fn().mockResolvedValue({ error: null }),
    listFactors: jest.fn().mockResolvedValue({ data: { totp: [] }, error: null })
  },
  admin: {
    listUsers: jest.fn().mockResolvedValue({ data: { users: [] }, error: null }),
    createUser: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
    deleteUser: jest.fn().mockResolvedValue({ error: null }),
    updateUserById: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
    inviteUserByEmail: jest.fn().mockResolvedValue({ data: { user: null }, error: null })
  }
});

// Create main Supabase mock client
export const createMockSupabaseClient = () => {
  const mockQuery = createMockQuery();
  const mockChannel = createMockChannel();
  const mockStorage = createMockStorage();
  const mockAuth = createMockAuth();

  return {
    from: jest.fn().mockReturnValue(mockQuery),
    rpc: jest.fn().mockResolvedValue({ data: null, error: null }),
    channel: jest.fn().mockReturnValue(mockChannel),
    getChannels: jest.fn().mockReturnValue([]),
    removeChannel: jest.fn(),
    removeAllChannels: jest.fn(),
    storage: mockStorage,
    auth: mockAuth,
    functions: {
      invoke: jest.fn().mockResolvedValue({ data: null, error: null })
    },
    rest: {
      url: 'http://localhost:3000',
      headers: {}
    },
    realtime: {
      connect: jest.fn(),
      disconnect: jest.fn(),
      isConnected: jest.fn().mockReturnValue(false),
      channel: jest.fn().mockReturnValue(mockChannel),
      removeChannel: jest.fn(),
      removeAllChannels: jest.fn(),
      getChannels: jest.fn().mockReturnValue([])
    }
  };
};

// Export a default mock client for easy use
export const mockSupabaseClient = createMockSupabaseClient();

// Helper to reset all mocks
export const resetSupabaseMocks = () => {
  jest.clearAllMocks();
  
  // Reset mock implementations
  const newMockQuery = createMockQuery();
  const newMockChannel = createMockChannel();
  
  mockSupabaseClient.from.mockReturnValue(newMockQuery);
  mockSupabaseClient.channel.mockReturnValue(newMockChannel);
};

// Mock the database module
jest.mock('../../src/lib/database', () => ({
  supabase: mockSupabaseClient
}));

export default mockSupabaseClient;