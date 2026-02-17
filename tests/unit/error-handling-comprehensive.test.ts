/**
 * Comprehensive Error Handling Unit Tests
 * Tests for database errors, network failures, and edge cases
 * Focus: RLS policies, auth failures, constraint violations
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { supabase } from '../../src/lib/supabase';
import {
  createSubmission,
  saveConsents,
  uploadFile,
  generateSignedUrl,
  callTherapyOperation
} from '../../src/lib/database';

// Mock Supabase client with explicit factory
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
    auth: {
      getSession: jest.fn(),
    },
    storage: {
      from: jest.fn(),
    },
    rpc: jest.fn(),
    supabaseUrl: 'https://test.supabase.co',
    supabaseKey: 'test-key'
  }
}));

jest.mock('../../src/lib/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    performance: jest.fn()
  }
}));

global.fetch = jest.fn();

// ── Mock chain helpers matching real Supabase fluent API patterns ──

/** createSubmission first SELECT: .from().select().eq().eq().single() */
const mockSelectEqEqSingle = (result: { data: any; error: any }) => ({
  select: jest.fn().mockReturnValue({
    eq: jest.fn().mockReturnValue({
      eq: jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue(result)
      })
    })
  })
});

/** createSubmission INSERT: .from().insert().select().single() */
const mockInsertSelectSingle = (result: { data: any; error: any }) => ({
  insert: jest.fn().mockReturnValue({
    select: jest.fn().mockReturnValue({
      single: jest.fn().mockResolvedValue(result)
    })
  })
});

/** saveConsents UPSERT: .from().upsert().select().single() */
const mockUpsertSelectSingle = (result: { data: any; error: any }) => ({
  upsert: jest.fn().mockReturnValue({
    select: jest.fn().mockReturnValue({
      single: jest.fn().mockResolvedValue(result)
    })
  })
});

describe('Comprehensive Error Handling Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Default auth session
    (supabase.auth.getSession as jest.Mock).mockResolvedValue({
      data: {
        session: {
          access_token: 'test-token',
          user: { id: 'test-user-id' }
        }
      }
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  // ── Database Constraint Violations ──
  // These test real functions (createSubmission, saveConsents) that use supabase.from chains

  describe('Database Constraint Violation Errors', () => {
    it('should handle unique constraint violations (23505)', async () => {
      // createSubmission: first SELECT returns PGRST116 (not found), then INSERT fails
      (supabase.from as jest.Mock)
        .mockReturnValueOnce(mockSelectEqEqSingle({
          data: null,
          error: { code: 'PGRST116', message: 'No rows found' }
        }))
        .mockReturnValueOnce(mockInsertSelectSingle({
          data: null,
          error: {
            code: '23505',
            message: 'duplicate key value violates unique constraint',
            details: 'Key (assessment_id, user_id) already exists'
          }
        }));

      await expect(
        createSubmission('assessment-123', 'user-123')
      ).rejects.toMatchObject({
        code: '23505',
        message: expect.stringContaining('duplicate key')
      });
    });

    it('should handle foreign key constraint violations (23503)', async () => {
      (supabase.from as jest.Mock)
        .mockReturnValueOnce(mockSelectEqEqSingle({
          data: null,
          error: { code: 'PGRST116', message: 'No rows found' }
        }))
        .mockReturnValueOnce(mockInsertSelectSingle({
          data: null,
          error: {
            code: '23503',
            message: 'insert or update on table violates foreign key constraint',
            details: 'Key (user_id)=(nonexistent-user) is not present in table "user_profiles"'
          }
        }));

      await expect(
        createSubmission('assessment-123', 'nonexistent-user')
      ).rejects.toMatchObject({
        code: '23503',
        message: expect.stringContaining('foreign key constraint')
      });
    });

    it('should handle check constraint violations (23514)', async () => {
      // saveConsents uses upsert chain
      (supabase.from as jest.Mock).mockReturnValue(
        mockUpsertSelectSingle({
          data: null,
          error: {
            code: '23514',
            message: 'new row violates check constraint',
            details: 'Failing row contains invalid enum value'
          }
        })
      );

      await expect(
        saveConsents('couple-123', 'user-123', { data_sharing: 'invalid_value' as any })
      ).rejects.toMatchObject({
        code: '23514',
        message: expect.stringContaining('check constraint')
      });
    });

    it('should handle not null constraint violations (23502)', async () => {
      (supabase.from as jest.Mock)
        .mockReturnValueOnce(mockSelectEqEqSingle({
          data: null,
          error: { code: 'PGRST116', message: 'No rows found' }
        }))
        .mockReturnValueOnce(mockInsertSelectSingle({
          data: null,
          error: {
            code: '23502',
            message: 'null value in column violates not-null constraint',
            details: 'Column "required_field" cannot be null'
          }
        }));

      await expect(
        createSubmission('assessment-123', null as any)
      ).rejects.toMatchObject({
        code: '23502',
        message: expect.stringContaining('not-null constraint')
      });
    });
  });

  // ── RLS Policy Errors ──

  describe('RLS Policy Error Handling', () => {
    it('should handle infinite recursion in RLS policies (42P17)', async () => {
      // createSubmission: first SELECT returns 42P17 with infinite recursion
      (supabase.from as jest.Mock).mockReturnValue(
        mockSelectEqEqSingle({
          data: null,
          error: {
            code: '42P17',
            message: 'infinite recursion detected in policy for relation "couple_members"',
            hint: 'Check for circular references in RLS policies'
          }
        })
      );

      await expect(
        createSubmission('assessment-123', 'user-123')
      ).rejects.toThrow('Database policy error: The couple_members table has recursive policies. Please contact support.');
    });

    it('should handle permission denied (42501) on createSubmission insert', async () => {
      // First SELECT returns PGRST116, then INSERT fails with 42501
      (supabase.from as jest.Mock)
        .mockReturnValueOnce(mockSelectEqEqSingle({
          data: null,
          error: { code: 'PGRST116', message: 'No rows found' }
        }))
        .mockReturnValueOnce(mockInsertSelectSingle({
          data: null,
          error: {
            code: '42501',
            message: 'permission denied for table',
            details: 'RLS policy violation'
          }
        }));

      await expect(
        createSubmission('assessment-123', 'unauthorized-user')
      ).rejects.toThrow('Authentication required: Please sign in to continue with the assessment.');
    });

    it('should handle RLS permission errors on saveConsents', async () => {
      (supabase.from as jest.Mock).mockReturnValue(
        mockUpsertSelectSingle({
          data: null,
          error: {
            code: '42501',
            message: 'policy violation: permission denied for table consents',
            details: 'RLS check failed'
          }
        })
      );

      await expect(
        saveConsents('couple-123', 'user-123', {})
      ).rejects.toThrow('Permission denied: Unable to save consent preferences');
    });
  });

  // ── Network & Connectivity ──
  // These test callTherapyOperation which uses fetch

  describe('Network and Connectivity Errors', () => {
    it('should handle network timeouts', async () => {
      (global.fetch as jest.Mock).mockImplementation(() =>
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Request timeout')), 100)
        )
      );

      await expect(
        callTherapyOperation('test_operation', {})
      ).rejects.toThrow('Request timeout');
    });

    it('should handle connection refused errors', async () => {
      (global.fetch as jest.Mock).mockRejectedValue(
        new Error('connect ECONNREFUSED 127.0.0.1:3000')
      );

      await expect(
        callTherapyOperation('test_operation', {})
      ).rejects.toThrow('connect ECONNREFUSED');
    });

    it('should handle DNS resolution failures', async () => {
      (global.fetch as jest.Mock).mockRejectedValue(
        new Error('getaddrinfo ENOTFOUND nonexistent.domain.com')
      );

      await expect(
        callTherapyOperation('test_operation', {})
      ).rejects.toThrow('ENOTFOUND');
    });

    it('should handle SSL/TLS certificate errors', async () => {
      (global.fetch as jest.Mock).mockRejectedValue(
        new Error('unable to verify the first certificate')
      );

      await expect(
        callTherapyOperation('test_operation', {})
      ).rejects.toThrow('unable to verify the first certificate');
    });
  });

  // ── Authentication & Authorization ──

  describe('Authentication and Authorization Errors', () => {
    it('should handle expired JWT tokens', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({
          error: 'JWT expired',
          message: 'Token has expired'
        })
      });

      await expect(
        callTherapyOperation('test_operation', {})
      ).rejects.toThrow('JWT expired');
    });

    it('should handle invalid JWT signatures', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({
          error: 'Invalid JWT signature',
          message: 'Token signature verification failed'
        })
      });

      await expect(
        callTherapyOperation('test_operation', {})
      ).rejects.toThrow('Invalid JWT signature');
    });

    it('should handle missing authentication tokens', async () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null }
      });

      await expect(
        callTherapyOperation('test_operation', {})
      ).rejects.toThrow('Authentication required');
    });

    it('should handle insufficient permissions', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 403,
        json: async () => ({
          error: 'Insufficient permissions',
          message: 'User lacks required permissions for this operation'
        })
      });

      await expect(
        callTherapyOperation('admin_operation', {})
      ).rejects.toThrow('Insufficient permissions');
    });
  });

  // ── File Upload Errors ──
  // uploadFile uses supabase.storage.from(bucket).upload() which resolves to { data, error }

  describe('File Upload Error Scenarios', () => {
    it('should handle file size limit exceeded', async () => {
      (supabase.storage.from as jest.Mock).mockReturnValue({
        upload: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Payload too large', statusCode: '413' }
        })
      });

      const largeFile = new File(['x'.repeat(1024)], 'large.jpg', {
        type: 'image/jpeg'
      });

      await expect(
        uploadFile('test-bucket', 'path/file.jpg', largeFile)
      ).rejects.toMatchObject({
        message: 'Payload too large'
      });
    });

    it('should handle invalid file types', async () => {
      (supabase.storage.from as jest.Mock).mockReturnValue({
        upload: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'File type not allowed', statusCode: '400' }
        })
      });

      const invalidFile = new File(['content'], 'script.exe', {
        type: 'application/octet-stream'
      });

      await expect(
        uploadFile('profile-images', 'path/script.exe', invalidFile)
      ).rejects.toMatchObject({
        message: 'File type not allowed'
      });
    });

    it('should handle storage quota exceeded', async () => {
      (supabase.storage.from as jest.Mock).mockReturnValue({
        upload: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Account has exceeded storage limits', statusCode: '413' }
        })
      });

      const file = new File(['content'], 'test.jpg', { type: 'image/jpeg' });

      await expect(
        uploadFile('test-bucket', 'path/test.jpg', file)
      ).rejects.toMatchObject({
        message: expect.stringContaining('exceeded storage limits')
      });
    });

    it('should handle bucket not found errors', async () => {
      (supabase.storage.from as jest.Mock).mockReturnValue({
        upload: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'The specified bucket does not exist', statusCode: '404' }
        })
      });

      const file = new File(['content'], 'test.jpg', { type: 'image/jpeg' });

      await expect(
        uploadFile('nonexistent-bucket', 'path/test.jpg', file)
      ).rejects.toMatchObject({
        message: expect.stringContaining('bucket does not exist')
      });
    });
  });

  // ── Data Validation ──

  describe('Data Validation Errors', () => {
    it('should handle malformed JSON in server operations', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          error: 'Invalid JSON',
          message: 'Request body contains malformed JSON'
        })
      });

      await expect(
        callTherapyOperation('test_operation', { invalidJson: undefined })
      ).rejects.toThrow('Invalid JSON');
    });

    it('should handle missing required fields in server operations', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          error: 'Missing required fields',
          message: 'Required field "operation" is missing',
          details: { missingFields: ['operation'] }
        })
      });

      await expect(
        callTherapyOperation('', {})
      ).rejects.toThrow('Missing required fields');
    });

    it('should handle data type validation errors on createSubmission', async () => {
      // First SELECT fails with type error
      (supabase.from as jest.Mock).mockReturnValue(
        mockSelectEqEqSingle({
          data: null,
          error: {
            code: '22P02',
            message: 'invalid input syntax for type uuid',
            details: 'Expected UUID but got string'
          }
        })
      );

      await expect(
        createSubmission('not-a-uuid', 'also-not-a-uuid')
      ).rejects.toMatchObject({
        code: '22P02',
        message: expect.stringContaining('invalid input syntax')
      });
    });
  });

  // ── Concurrent Operation Errors ──

  describe('Concurrent Operation Errors', () => {
    it('should handle deadlock detection (40P01)', async () => {
      // saveConsents uses upsert
      (supabase.from as jest.Mock).mockReturnValue(
        mockUpsertSelectSingle({
          data: null,
          error: {
            code: '40P01',
            message: 'deadlock detected',
            details: 'Process deadlock detected and transaction aborted'
          }
        })
      );

      await expect(
        saveConsents('couple-123', 'user-123', { therapy_consent: true } as any)
      ).rejects.toMatchObject({
        code: '40P01',
        message: expect.stringContaining('deadlock detected')
      });
    });

    it('should handle serialization failures (40001)', async () => {
      (supabase.from as jest.Mock).mockReturnValue(
        mockUpsertSelectSingle({
          data: null,
          error: {
            code: '40001',
            message: 'could not serialize access',
            details: 'Transaction serialization failure'
          }
        })
      );

      await expect(
        saveConsents('couple-123', 'user-123', { data_sharing: true } as any)
      ).rejects.toMatchObject({
        code: '40001',
        message: expect.stringContaining('could not serialize')
      });
    });
  });

  // ── Rate Limiting ──

  describe('Rate Limiting and Quota Errors', () => {
    it('should handle rate limit exceeded errors', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 429,
        json: async () => ({
          error: 'Rate limit exceeded',
          message: 'Too many requests from this IP',
          retryAfter: 60
        })
      });

      await expect(
        callTherapyOperation('test_operation', {})
      ).rejects.toThrow('Rate limit exceeded');
    });

    it('should handle API quota exceeded', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 402,
        json: async () => ({
          error: 'Quota exceeded',
          message: 'Monthly API quota has been exceeded'
        })
      });

      await expect(
        callTherapyOperation('test_operation', {})
      ).rejects.toThrow('Quota exceeded');
    });
  });

  // ── Error Recovery Patterns ──

  describe('Error Recovery Mechanisms', () => {
    it('should implement exponential backoff for retries', async () => {
      let attemptCount = 0;

      (global.fetch as jest.Mock).mockImplementation(async () => {
        attemptCount++;

        if (attemptCount <= 2) {
          throw new Error('Network error');
        }

        return {
          ok: true,
          json: async () => ({ data: { success: true } })
        };
      });

      // Retry wrapper (tests the pattern, not a specific function)
      const retryWithBackoff = async (operation: () => Promise<any>, maxRetries = 3) => {
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
          try {
            return await operation();
          } catch (error) {
            if (attempt === maxRetries) throw error;
            await new Promise(resolve => setTimeout(resolve, 10));
          }
        }
      };

      const result = await retryWithBackoff(
        () => callTherapyOperation('test_operation', {})
      );

      // callTherapyOperation returns result.data from the JSON response
      expect(result).toEqual({ success: true });
      expect(attemptCount).toBe(3);
    });

    it('should handle circuit breaker pattern', async () => {
      class CircuitBreaker {
        private failures = 0;
        private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';
        private lastFailureTime = 0;

        constructor(
          private failureThreshold = 5,
          private recoveryTimeout = 60000
        ) {}

        async execute<T>(operation: () => Promise<T>): Promise<T> {
          if (this.state === 'OPEN') {
            if (Date.now() - this.lastFailureTime < this.recoveryTimeout) {
              throw new Error('Circuit breaker is OPEN');
            } else {
              this.state = 'HALF_OPEN';
            }
          }

          try {
            const result = await operation();
            this.onSuccess();
            return result;
          } catch (error) {
            this.onFailure();
            throw error;
          }
        }

        private onSuccess() {
          this.failures = 0;
          this.state = 'CLOSED';
        }

        private onFailure() {
          this.failures++;
          this.lastFailureTime = Date.now();

          if (this.failures >= this.failureThreshold) {
            this.state = 'OPEN';
          }
        }
      }

      const circuitBreaker = new CircuitBreaker(3, 1000);

      // Mock consecutive failures
      (global.fetch as jest.Mock).mockRejectedValue(new Error('Service unavailable'));

      // First 3 failures should work normally
      for (let i = 0; i < 3; i++) {
        await expect(
          circuitBreaker.execute(() => callTherapyOperation('test', {}))
        ).rejects.toThrow('Service unavailable');
      }

      // 4th attempt should be circuit breaker error
      await expect(
        circuitBreaker.execute(() => callTherapyOperation('test', {}))
      ).rejects.toThrow('Circuit breaker is OPEN');
    });
  });
});
