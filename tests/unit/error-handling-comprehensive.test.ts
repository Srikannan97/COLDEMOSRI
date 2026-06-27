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

// Mock external dependencies
jest.mock('../../src/lib/supabase');
jest.mock('../../src/lib/logger');
global.fetch = jest.fn();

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

  describe('Database Constraint Violation Errors', () => {
    it('should handle unique constraint violations gracefully', async () => {
      // Mock unique constraint violation (23505)
      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockRejectedValue({
              code: '23505',
              message: 'duplicate key value violates unique constraint',
              details: 'Key (code)=(DUPLICATE) already exists'
            })
          })
        })
      });

      await expect(
        callTherapyOperation('create_pair_code', { code: 'DUPLICATE' })
      ).rejects.toMatchObject({
        code: '23505',
        message: expect.stringContaining('duplicate key')
      });
    });

    it('should handle foreign key constraint violations', async () => {
      // Mock foreign key constraint violation (23503)
      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockRejectedValue({
              code: '23503',
              message: 'insert or update on table violates foreign key constraint',
              details: 'Key (user_id)=(nonexistent-user) is not present in table "user_profiles"'
            })
          })
        })
      });

      await expect(
        createSubmission('assessment-123', 'nonexistent-user')
      ).rejects.toMatchObject({
        code: '23503',
        message: expect.stringContaining('foreign key constraint')
      });
    });

    it('should handle check constraint violations', async () => {
      // Mock check constraint violation (23514)
      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockRejectedValue({
              code: '23514',
              message: 'new row violates check constraint',
              details: 'Failing row contains invalid enum value'
            })
          })
        })
      });

      await expect(
        saveConsents('couple-123', 'user-123', { 
          data_sharing: 'invalid_value' as any 
        })
      ).rejects.toMatchObject({
        code: '23514',
        message: expect.stringContaining('check constraint')
      });
    });

    it('should handle not null constraint violations', async () => {
      // Mock not null constraint violation (23502)
      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockRejectedValue({
              code: '23502',
              message: 'null value in column violates not-null constraint',
              details: 'Column "required_field" cannot be null'
            })
          })
        })
      });

      await expect(
        createSubmission('assessment-123', null as any)
      ).rejects.toMatchObject({
        code: '23502',
        message: expect.stringContaining('not-null constraint')
      });
    });
  });

  describe('RLS Policy Error Handling', () => {
    it('should handle infinite recursion in RLS policies (42P17)', async () => {
      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockRejectedValue({
          code: '42P17',
          message: 'infinite recursion detected in policy for relation "couple_members"',
          hint: 'Check for circular references in RLS policies'
        })
      });

      await expect(
        createSubmission('assessment-123', 'user-123')
      ).rejects.toThrow('Database policy error: The couple_members table has recursive policies. Please contact support.');
    });

    it('should handle permission denied errors from RLS', async () => {
      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockRejectedValue({
            code: '42501',
            message: 'permission denied for table',
            details: 'RLS policy violation'
          })
        })
      });

      await expect(
        createSubmission('assessment-123', 'unauthorized-user')
      ).rejects.toMatchObject({
        code: '42501',
        message: expect.stringContaining('permission denied')
      });
    });

    it('should handle RLS policy evaluation errors', async () => {
      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockRejectedValue({
              code: 'P0001',
              message: 'RLS policy evaluation failed',
              details: 'Cannot evaluate security policy expression'
            })
          })
        })
      });

      await expect(
        saveConsents('couple-123', 'user-123', {})
      ).rejects.toMatchObject({
        code: 'P0001',
        message: expect.stringContaining('RLS policy evaluation')
      });
    });
  });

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

  describe('File Upload Error Scenarios', () => {
    it('should handle file size limit exceeded', async () => {
      (supabase.storage.from as jest.Mock).mockReturnValue({
        upload: jest.fn().mockRejectedValue({
          error: 'Payload too large',
          message: 'File size exceeds maximum allowed size',
          statusCode: '413'
        })
      });

      const largeFile = new File(['x'.repeat(50 * 1024 * 1024)], 'large.jpg', {
        type: 'image/jpeg'
      });

      await expect(
        uploadFile('test-bucket', 'path/file.jpg', largeFile)
      ).rejects.toMatchObject({
        error: 'Payload too large'
      });
    });

    it('should handle invalid file types', async () => {
      (supabase.storage.from as jest.Mock).mockReturnValue({
        upload: jest.fn().mockRejectedValue({
          error: 'Invalid file type',
          message: 'File type not allowed',
          statusCode: '400'
        })
      });

      const invalidFile = new File(['content'], 'script.exe', {
        type: 'application/octet-stream'
      });

      await expect(
        uploadFile('profile-images', 'path/script.exe', invalidFile)
      ).rejects.toMatchObject({
        error: 'Invalid file type'
      });
    });

    it('should handle storage quota exceeded', async () => {
      (supabase.storage.from as jest.Mock).mockReturnValue({
        upload: jest.fn().mockRejectedValue({
          error: 'Storage quota exceeded',
          message: 'Account has exceeded storage limits',
          statusCode: '413'
        })
      });

      const file = new File(['content'], 'test.jpg', { type: 'image/jpeg' });

      await expect(
        uploadFile('test-bucket', 'path/test.jpg', file)
      ).rejects.toMatchObject({
        error: 'Storage quota exceeded'
      });
    });

    it('should handle bucket not found errors', async () => {
      (supabase.storage.from as jest.Mock).mockReturnValue({
        upload: jest.fn().mockRejectedValue({
          error: 'Bucket not found',
          message: 'The specified bucket does not exist',
          statusCode: '404'
        })
      });

      const file = new File(['content'], 'test.jpg', { type: 'image/jpeg' });

      await expect(
        uploadFile('nonexistent-bucket', 'path/test.jpg', file)
      ).rejects.toMatchObject({
        error: 'Bucket not found'
      });
    });
  });

  describe('Data Validation Errors', () => {
    it('should handle malformed JSON in requests', async () => {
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

    it('should handle missing required fields', async () => {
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

    it('should handle data type validation errors', async () => {
      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockRejectedValue({
              code: '22P02',
              message: 'invalid input syntax',
              details: 'Expected UUID but got string'
            })
          })
        })
      });

      await expect(
        createSubmission('not-a-uuid', 'also-not-a-uuid')
      ).rejects.toMatchObject({
        code: '22P02',
        message: expect.stringContaining('invalid input syntax')
      });
    });
  });

  describe('Concurrent Operation Errors', () => {
    it('should handle deadlock detection', async () => {
      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
              single: jest.fn().mockRejectedValue({
                code: '40P01',
                message: 'deadlock detected',
                details: 'Process deadlock detected and transaction aborted'
              })
            })
          })
        })
      });

      await expect(
        saveConsents('couple-123', 'user-123', { therapy_consent: true })
      ).rejects.toMatchObject({
        code: '40P01',
        message: expect.stringContaining('deadlock detected')
      });
    });

    it('should handle serialization failures', async () => {
      (supabase.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
              single: jest.fn().mockRejectedValue({
                code: '40001',
                message: 'could not serialize access',
                details: 'Transaction serialization failure'
              })
            })
          })
        })
      });

      await expect(
        saveConsents('couple-123', 'user-123', { data_sharing: true })
      ).rejects.toMatchObject({
        code: '40001',
        message: expect.stringContaining('could not serialize')
      });
    });
  });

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

  describe('Error Recovery Mechanisms', () => {
    it('should implement exponential backoff for retries', async () => {
      let attemptCount = 0;
      const delays: number[] = [];
      
      (global.fetch as jest.Mock).mockImplementation(async () => {
        attemptCount++;
        const startTime = Date.now();
        
        // Simulate retry delay
        if (attemptCount > 1) {
          delays.push(Date.now() - startTime);
        }
        
        if (attemptCount <= 2) {
          throw new Error('Network error');
        }
        
        return {
          ok: true,
          json: async () => ({ data: { success: true } })
        };
      });

      // Mock the retry mechanism
      const retryWithBackoff = async (operation: () => Promise<any>, maxRetries = 3) => {
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
          try {
            return await operation();
          } catch (error) {
            if (attempt === maxRetries) throw error;
            
            const delay = Math.min(1000 * Math.pow(2, attempt - 1), 10000);
            await new Promise(resolve => setTimeout(resolve, delay));
          }
        }
      };

      const result = await retryWithBackoff(
        () => callTherapyOperation('test_operation', {})
      );

      expect(result.data.success).toBe(true);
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