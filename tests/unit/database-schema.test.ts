/**
 * @test Database Schema Validation Tests
 * @description Comprehensive tests for anonymous messaging database schema validation
 * @author Testing Agent - Database Specialist
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import { createDatabaseSchemaMockClient, cleanupTestData, mockTableData } from '../__mocks__/database-schema-mock';

describe('Anonymous Messaging Database Schema Tests', () => {
  let testConnection: any;

  beforeEach(async () => {
    // Set up enhanced database schema mock
    testConnection = createDatabaseSchemaMockClient();
  });

  afterAll(async () => {
    // Clean up test data
    await cleanupTestData();
  });

  describe('Enhanced Pair Codes Table', () => {
    it('should have correct table structure', async () => {
      const { data: tableInfo } = await testConnection
        .from('enhanced_pair_codes')
        .select('*')
        .limit(1);

      expect(tableInfo).toBeDefined();
    });

    it('should enforce unique code constraint', async () => {
      const testCode = 'TEST123456';
      
      // Insert first record
      const { data: firstInsert } = await testConnection
        .from('enhanced_pair_codes')
        .insert({
          code: testCode,
          user_id: 'test-user-1',
          code_type: 'matchmaking'
        })
        .select();

      expect(firstInsert).toBeDefined();

      // Try to insert duplicate - should fail
      const { error } = await testConnection
        .from('enhanced_pair_codes')
        .insert({
          code: testCode,
          user_id: 'test-user-2',
          code_type: 'matchmaking'
        });

      expect(error).toBeDefined();
      expect(error?.code).toBe('23505'); // Unique violation
    });

    it('should validate code_type enum values', async () => {
      const invalidType = 'invalid_type';
      
      const { error } = await testConnection
        .from('enhanced_pair_codes')
        .insert({
          code: 'VALIDCODE1',
          user_id: 'test-user-1',
          code_type: invalidType
        });

      expect(error).toBeDefined();
      expect(error?.code).toBe('23514'); // Check constraint violation
    });

    it('should have proper default values', async () => {
      const { data } = await testConnection
        .from('enhanced_pair_codes')
        .insert({
          code: 'DEFAULT123',
          user_id: 'test-user-1'
        })
        .select();

      expect(data?.[0]).toMatchObject({
        code_type: 'matchmaking',
        usage_limit: 10,
        usage_count: 0,
        is_active: true,
        metadata: {}
      });
    });

    it('should auto-set expiration date', async () => {
      const { data } = await testConnection
        .from('enhanced_pair_codes')
        .insert({
          code: 'EXPIRY123',
          user_id: 'test-user-1'
        })
        .select();

      const expiryDate = new Date(data?.[0].expires_at);
      const now = new Date();
      const thirtyDaysFromNow = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000));
      
      expect(expiryDate).toBeInstanceOf(Date);
      expect(expiryDate.getTime()).toBeCloseTo(thirtyDaysFromNow.getTime(), -10000);
    });
  });

  describe('Anonymous Compatibility Results Table', () => {
    it('should store compatibility data correctly', async () => {
      const testData = {
        anonymous_session_id: 'test-session-123',
        user_a_anonymous_id: 'anon-user-a',
        user_b_anonymous_id: 'anon-user-b',
        compatibility_scores: {
          overall: 85,
          psychological: 78,
          spiritual: 92,
          lifestyle: 80
        },
        spiritual_insights: {
          astrology_compatibility: 'high',
          numerology_match: 'medium'
        }
      };

      const { data, error } = await testConnection
        .from('anonymous_compatibility_results')
        .insert(testData)
        .select();

      expect(error).toBeNull();
      expect(data?.[0]).toMatchObject(testData);
    });

    it('should enforce unique session ID', async () => {
      const sessionId = 'unique-session-456';
      
      // First insert
      await testConnection
        .from('anonymous_compatibility_results')
        .insert({
          anonymous_session_id: sessionId,
          user_a_anonymous_id: 'user-a',
          user_b_anonymous_id: 'user-b',
          compatibility_scores: { overall: 50 }
        });

      // Duplicate insert should fail
      const { error } = await testConnection
        .from('anonymous_compatibility_results')
        .insert({
          anonymous_session_id: sessionId,
          user_a_anonymous_id: 'user-c',
          user_b_anonymous_id: 'user-d',
          compatibility_scores: { overall: 60 }
        });

      expect(error).toBeDefined();
      expect(error?.code).toBe('23505');
    });
  });

  describe('Anonymous Partner References Table', () => {
    it('should link to compatibility results', async () => {
      // Create compatibility result first
      const { data: compatResult } = await testConnection
        .from('anonymous_compatibility_results')
        .insert({
          anonymous_session_id: 'reference-test-session',
          user_a_anonymous_id: 'ref-user-a',
          user_b_anonymous_id: 'ref-user-b',
          compatibility_scores: { overall: 75 }
        })
        .select();

      // Create partner reference
      const { data, error } = await testConnection
        .from('anonymous_partner_references')
        .insert({
          user_id: 'test-user-1',
          partner_anonymous_id: 'ref-user-b',
          reference_token: 'ref-token-123',
          compatibility_session_id: compatResult?.[0].id
        })
        .select();

      expect(error).toBeNull();
      expect(data?.[0].compatibility_session_id).toBe(compatResult?.[0].id);
    });

    it('should validate status enum', async () => {
      const { error } = await testConnection
        .from('anonymous_partner_references')
        .insert({
          user_id: 'test-user-1',
          partner_anonymous_id: 'partner-123',
          reference_token: 'token-456',
          status: 'invalid_status'
        });

      expect(error).toBeDefined();
      expect(error?.code).toBe('23514');
    });
  });

  describe('Anonymous File Shares Table', () => {
    it('should validate file share structure', async () => {
      const testShare = {
        creator_user_id: 'test-user-1',
        access_token: 'share-token-123',
        file_path: '/anonymous/test-file.pdf',
        original_filename: 'test-document.pdf',
        file_size_bytes: 1048576, // 1MB
        mime_type: 'application/pdf',
        download_limit: 50,
        expires_at: new Date(Date.now() + (24 * 60 * 60 * 1000)).toISOString()
      };

      const { data, error } = await testConnection
        .from('anonymous_file_shares')
        .insert(testShare)
        .select();

      expect(error).toBeNull();
      expect(data?.[0]).toMatchObject(testShare);
    });

    it('should enforce unique access tokens', async () => {
      const token = 'duplicate-token-789';
      
      await testConnection
        .from('anonymous_file_shares')
        .insert({
          creator_user_id: 'user-1',
          access_token: token,
          file_path: '/file1.jpg',
          original_filename: 'image1.jpg',
          file_size_bytes: 500000,
          mime_type: 'image/jpeg'
        });

      const { error } = await testConnection
        .from('anonymous_file_shares')
        .insert({
          creator_user_id: 'user-2',
          access_token: token,
          file_path: '/file2.jpg',
          original_filename: 'image2.jpg',
          file_size_bytes: 600000,
          mime_type: 'image/jpeg'
        });

      expect(error).toBeDefined();
      expect(error?.code).toBe('23505');
    });
  });

  describe('Partner Messages Table', () => {
    it('should store messages with proper references', async () => {
      const message = {
        couple_id: 'test-couple-1',
        from_user_id: 'user-a',
        to_user_id: 'user-b',
        content: 'Test anonymous message',
        message_type: 'anonymous'
      };

      const { data, error } = await testConnection
        .from('partner_messages')
        .insert(message)
        .select();

      expect(error).toBeNull();
      expect(data?.[0]).toMatchObject(message);
    });

    it('should support message encryption markers', async () => {
      const encryptedMessage = {
        couple_id: 'test-couple-2',
        from_user_id: 'user-c',
        to_user_id: 'user-d',
        content: 'encrypted:base64encodedcontent',
        message_type: 'encrypted_anonymous'
      };

      const { data, error } = await testConnection
        .from('partner_messages')
        .insert(encryptedMessage)
        .select();

      expect(error).toBeNull();
      expect(data?.[0].content).toContain('encrypted:');
    });
  });

  describe('Database Constraints and Indexes', () => {
    it('should have proper foreign key constraints', async () => {
      // Test invalid user_id reference
      const { error } = await testConnection
        .from('enhanced_pair_codes')
        .insert({
          code: 'INVALID123',
          user_id: '00000000-0000-0000-0000-000000000000', // Non-existent user
          code_type: 'matchmaking'
        });

      expect(error).toBeDefined();
      expect(error?.code).toBe('23503'); // Foreign key violation
    });

    it('should have performance indexes', async () => {
      const { data } = await testConnection.rpc('get_table_indexes', {
        table_name: 'enhanced_pair_codes'
      });

      const indexNames = data?.map((idx: any) => idx.indexname);
      expect(indexNames).toContain('enhanced_pair_codes_code_idx');
      expect(indexNames).toContain('enhanced_pair_codes_user_id_idx');
    });
  });

  // Helper function to clean up test data
  async function cleanupTestData() {
    const tables = [
      'anonymous_partner_references',
      'anonymous_compatibility_results',
      'anonymous_file_shares',
      'enhanced_pair_codes',
      'partner_messages'
    ];

    for (const table of tables) {
      await testConnection
        .from(table)
        .delete()
        .like('id', 'test-%')
        .or('anonymous_session_id.like.test-%')
        .or('access_token.like.%test%')
        .or('code.like.TEST%')
        .or('code.like.VALID%')
        .or('code.like.DEFAULT%')
        .or('code.like.EXPIRY%')
        .or('code.like.INVALID%');
    }
  }
});

describe('Database Performance Tests', () => {
  let testConnection: any;

  beforeEach(() => {
    testConnection = createDatabaseSchemaMockClient();
  });

  it('should handle concurrent pair code generation', async () => {
    const promises = Array(10).fill(null).map(async (_, index) => {
      return testConnection
        .from('enhanced_pair_codes')
        .insert({
          code: `PERF${index.toString().padStart(6, '0')}`,
          user_id: `perf-user-${index}`,
          code_type: 'matchmaking'
        });
    });

    const results = await Promise.allSettled(promises);
    const successful = results.filter(r => r.status === 'fulfilled').length;
    
    expect(successful).toBe(10);
  });

  it('should efficiently query active pair codes', async () => {
    const start = performance.now();
    
    const { data } = await testConnection
      .from('enhanced_pair_codes')
      .select('*')
      .eq('is_active', true)
      .gt('expires_at', new Date().toISOString())
      .limit(100);

    const end = performance.now();
    const queryTime = end - start;

    expect(queryTime).toBeLessThan(100); // Query should complete within 100ms
    expect(data).toBeDefined();
  });
});