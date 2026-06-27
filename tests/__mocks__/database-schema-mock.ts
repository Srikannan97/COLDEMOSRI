/**
 * Enhanced Database Schema Mock for Unit Tests
 * Provides realistic database responses for schema validation tests
 */

import { jest } from '@jest/globals';

// Mock test data that simulates real database content
const mockTableData = {
  enhanced_pair_codes: [
    {
      id: 1,
      code: 'TEST123',
      user_id: 'test-user-1',
      code_type: 'matchmaking',
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
      created_at: new Date(),
      is_used: false
    }
  ],
  anonymous_file_shares: [
    {
      id: 1,
      share_id: 'share-abc123',
      access_token: 'token-xyz789',
      file_path: '/uploads/test-file.jpg',
      original_filename: 'test-image.jpg',
      file_size_bytes: 1024000,
      mime_type: 'image/jpeg',
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      created_at: new Date()
    }
  ],
  partner_messages: [
    {
      id: 1,
      couple_id: 'couple-test-1',
      from_user_id: 'user-1',
      to_user_id: 'user-2',
      content: 'Test message content',
      is_encrypted: true,
      encryption_key_id: 'key-123',
      created_at: new Date(),
      read_at: null
    }
  ]
};

// Enhanced query builder that understands context
export const createEnhancedMockQuery = (tableName?: string) => {
  const getTableData = (table: string) => mockTableData[table as keyof typeof mockTableData] || [];
  
  return {
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockImplementation((data) => {
      const result = {
        select: jest.fn().mockResolvedValue({ 
          data: Array.isArray(data) ? data.map(item => ({ ...item, id: Math.random() })) : [{ ...data, id: Math.random() }], 
          error: null 
        }),
        single: jest.fn().mockResolvedValue({ 
          data: Array.isArray(data) ? { ...data[0], id: Math.random() } : { ...data, id: Math.random() }, 
          error: null 
        })
      };
      
      // Simulate foreign key constraint violations
      if (data && typeof data === 'object') {
        if ('user_id' in data && data.user_id === '00000000-0000-0000-0000-000000000000') {
          return {
            select: jest.fn().mockResolvedValue({ 
              data: null, 
              error: { code: '23503', message: 'Foreign key violation' }
            })
          };
        }
        
        // Simulate unique constraint violations
        if ('access_token' in data && data.access_token === 'duplicate-token') {
          return {
            select: jest.fn().mockResolvedValue({ 
              data: null, 
              error: { code: '23505', message: 'Unique constraint violation' }
            })
          };
        }
      }
      
      return result;
    }),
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
    match: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockImplementation((count: number) => ({
      ...this,
      then: (resolve: any) => resolve({ 
        data: tableName ? getTableData(tableName).slice(0, count) : [], 
        error: null 
      })
    })),
    range: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({ 
      data: tableName ? getTableData(tableName)[0] || null : null, 
      error: null 
    }),
    maybeSingle: jest.fn().mockResolvedValue({ 
      data: tableName ? getTableData(tableName)[0] || null : null, 
      error: null 
    }),
    // Promise-like behavior for direct awaiting
    then: jest.fn().mockImplementation((resolve) => 
      resolve({ 
        data: tableName ? getTableData(tableName) : [], 
        error: null 
      })
    ),
    // Direct awaiting support
    [Symbol.toStringTag]: 'Promise'
  };
};

// Enhanced Supabase client with schema context awareness
export const createDatabaseSchemaMockClient = () => {
  return {
    from: jest.fn().mockImplementation((tableName: string) => {
      return createEnhancedMockQuery(tableName);
    }),
    rpc: jest.fn().mockResolvedValue({ data: null, error: null }),
    channel: jest.fn().mockReturnValue({
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn().mockResolvedValue({ status: 'SUBSCRIBED' }),
      unsubscribe: jest.fn().mockResolvedValue({ status: 'CLOSED' })
    }),
    storage: {
      from: jest.fn().mockReturnValue({
        upload: jest.fn().mockResolvedValue({ data: { path: 'test-path' }, error: null }),
        download: jest.fn().mockResolvedValue({ data: new Blob(), error: null }),
        remove: jest.fn().mockResolvedValue({ error: null }),
        list: jest.fn().mockResolvedValue({ data: [], error: null }),
        createSignedUrl: jest.fn().mockResolvedValue({ data: { signedUrl: 'test-url' }, error: null }),
        createSignedUrls: jest.fn().mockResolvedValue({ data: [], error: null }),
        getPublicUrl: jest.fn().mockReturnValue({ data: { publicUrl: 'test-public-url' } })
      })
    },
    auth: {
      signUp: jest.fn().mockResolvedValue({ data: { user: null, session: null }, error: null }),
      signInWithPassword: jest.fn().mockResolvedValue({ data: { user: null, session: null }, error: null }),
      signOut: jest.fn().mockResolvedValue({ error: null }),
      getUser: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
      getSession: jest.fn().mockResolvedValue({ data: { session: null }, error: null }),
      onAuthStateChange: jest.fn().mockReturnValue({ 
        data: { subscription: { unsubscribe: jest.fn() } }
      })
    },
    functions: {
      invoke: jest.fn().mockResolvedValue({ data: null, error: null })
    }
  };
};

// Cleanup function for test data
export const cleanupTestData = async () => {
  // Mock cleanup - in real implementation this would clear test data
  console.log('🧹 Test data cleanup completed (mocked)');
  return Promise.resolve();
};

// Export table data for test assertions
export { mockTableData };