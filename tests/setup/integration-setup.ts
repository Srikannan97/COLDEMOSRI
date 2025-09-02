/**
 * Integration Test Setup
 * Additional setup for integration tests including database and API mocking
 */

import { createClient } from '@supabase/supabase-js';
import { jest } from '@jest/globals';

// Mock Supabase client for integration tests
const mockSupabaseClient = {
  auth: {
    getSession: jest.fn().mockResolvedValue({ data: { session: null }, error: null }),
    getUser: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
    signUp: jest.fn().mockResolvedValue({ data: {}, error: null }),
    signInWithPassword: jest.fn().mockResolvedValue({ data: {}, error: null }),
    signOut: jest.fn().mockResolvedValue({ error: null }),
    onAuthStateChange: jest.fn().mockReturnValue({
      data: { subscription: { unsubscribe: jest.fn() } }
    }),
  },
  from: jest.fn().mockReturnValue({
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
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
    contains: jest.fn().mockReturnThis(),
    containedBy: jest.fn().mockReturnThis(),
    rangeLt: jest.fn().mockReturnThis(),
    rangeGt: jest.fn().mockReturnThis(),
    rangeGte: jest.fn().mockReturnThis(),
    rangeLte: jest.fn().mockReturnThis(),
    rangeAdjacent: jest.fn().mockReturnThis(),
    overlaps: jest.fn().mockReturnThis(),
    strictlyLeft: jest.fn().mockReturnThis(),
    strictlyRight: jest.fn().mockReturnThis(),
    notStrictlyRight: jest.fn().mockReturnThis(),
    notStrictlyLeft: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    range: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({ data: null, error: null }),
    maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
  }),
  storage: {
    from: jest.fn().mockReturnValue({
      upload: jest.fn().mockResolvedValue({ data: null, error: null }),
      download: jest.fn().mockResolvedValue({ data: null, error: null }),
      list: jest.fn().mockResolvedValue({ data: [], error: null }),
      remove: jest.fn().mockResolvedValue({ data: null, error: null }),
      createSignedUrl: jest.fn().mockResolvedValue({ data: { signedUrl: 'test-url' }, error: null }),
    })
  },
  realtime: {
    channel: jest.fn().mockReturnValue({
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn().mockResolvedValue('SUBSCRIBED'),
      unsubscribe: jest.fn().mockResolvedValue('UNSUBSCRIBED'),
    })
  },
  rpc: jest.fn().mockResolvedValue({ data: null, error: null }),
  functions: {
    invoke: jest.fn().mockResolvedValue({ data: null, error: null })
  }
};

// Mock Supabase client creation
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabaseClient),
}));

// Mock WebSocket for real-time features
class MockWebSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;

  readyState = MockWebSocket.CONNECTING;
  url: string;
  onopen: ((event: Event) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;

  constructor(url: string) {
    this.url = url;
    // Simulate connection opening
    setTimeout(() => {
      this.readyState = MockWebSocket.OPEN;
      if (this.onopen) {
        this.onopen(new Event('open'));
      }
    }, 10);
  }

  send(data: string | ArrayBuffer | Blob | ArrayBufferView) {
    // Mock send functionality
  }

  close(code?: number, reason?: string) {
    this.readyState = MockWebSocket.CLOSED;
    if (this.onclose) {
      this.onclose(new CloseEvent('close', { code, reason }));
    }
  }

  addEventListener(type: string, listener: EventListener) {
    // Mock event listener
  }

  removeEventListener(type: string, listener: EventListener) {
    // Mock event listener removal
  }
}

global.WebSocket = MockWebSocket as any;

// Mock file upload functionality
const mockFileReader = {
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn(),
  abort: jest.fn(),
  readAsArrayBuffer: jest.fn(),
  readAsDataURL: jest.fn(),
  readAsText: jest.fn(),
  result: null,
  error: null,
  readyState: 0,
  EMPTY: 0,
  LOADING: 1,
  DONE: 2,
  onabort: null,
  onerror: null,
  onload: null,
  onloadend: null,
  onloadstart: null,
  onprogress: null,
};

global.FileReader = jest.fn(() => mockFileReader) as any;

// Mock URL.createObjectURL and revokeObjectURL
global.URL.createObjectURL = jest.fn(() => 'mock-object-url');
global.URL.revokeObjectURL = jest.fn();

// Mock crypto for secure operations
const mockCrypto = {
  getRandomValues: jest.fn((array: any) => {
    for (let i = 0; i < array.length; i++) {
      array[i] = Math.floor(Math.random() * 256);
    }
    return array;
  }),
  randomUUID: jest.fn(() => '12345678-1234-1234-1234-123456789abc'),
  subtle: {
    digest: jest.fn().mockResolvedValue(new ArrayBuffer(32)),
    encrypt: jest.fn().mockResolvedValue(new ArrayBuffer(16)),
    decrypt: jest.fn().mockResolvedValue(new ArrayBuffer(16)),
    sign: jest.fn().mockResolvedValue(new ArrayBuffer(64)),
    verify: jest.fn().mockResolvedValue(true),
    generateKey: jest.fn().mockResolvedValue({}),
    importKey: jest.fn().mockResolvedValue({}),
    exportKey: jest.fn().mockResolvedValue(new ArrayBuffer(32)),
  }
};

Object.defineProperty(global, 'crypto', {
  value: mockCrypto,
  writable: true,
});

// Integration test utilities
export const integrationTestUtils = {
  // Mock successful database operation
  mockSuccessfulDbOperation: (data: any = {}) => {
    const mockFn = jest.fn().mockResolvedValue({ data, error: null });
    mockSupabaseClient.from = jest.fn().mockReturnValue({
      ...mockSupabaseClient.from(),
      single: mockFn,
      maybeSingle: mockFn,
    });
    return mockFn;
  },

  // Mock failed database operation
  mockFailedDbOperation: (error: any = { message: 'Database error' }) => {
    const mockFn = jest.fn().mockResolvedValue({ data: null, error });
    mockSupabaseClient.from = jest.fn().mockReturnValue({
      ...mockSupabaseClient.from(),
      single: mockFn,
      maybeSingle: mockFn,
    });
    return mockFn;
  },

  // Mock authentication state
  mockAuthState: (user: any = null, session: any = null) => {
    mockSupabaseClient.auth.getUser = jest.fn().mockResolvedValue({ 
      data: { user }, 
      error: null 
    });
    mockSupabaseClient.auth.getSession = jest.fn().mockResolvedValue({ 
      data: { session }, 
      error: null 
    });
  },

  // Mock file upload
  mockFileUpload: (success: boolean = true) => {
    const mockResponse = success 
      ? { data: { path: 'test/file.jpg' }, error: null }
      : { data: null, error: { message: 'Upload failed' } };
    
    mockSupabaseClient.storage.from = jest.fn().mockReturnValue({
      upload: jest.fn().mockResolvedValue(mockResponse),
    });
  },

  // Mock real-time subscription
  mockRealtimeSubscription: () => {
    const mockChannel = {
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn().mockResolvedValue('SUBSCRIBED'),
      unsubscribe: jest.fn().mockResolvedValue('UNSUBSCRIBED'),
    };
    mockSupabaseClient.realtime.channel = jest.fn().mockReturnValue(mockChannel);
    return mockChannel;
  },

  // Reset all mocks
  resetAllMocks: () => {
    jest.clearAllMocks();
    mockSupabaseClient.auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
    mockSupabaseClient.auth.getUser.mockResolvedValue({ data: { user: null }, error: null });
  },

  // Get mock Supabase client
  getMockSupabaseClient: () => mockSupabaseClient,
};

// Setup for integration tests
beforeEach(() => {
  integrationTestUtils.resetAllMocks();
});

export { mockSupabaseClient };
