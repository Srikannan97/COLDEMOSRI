/**
 * Critical Database Functions Unit Tests
 * Comprehensive testing for core database.ts functions
 * Focus: createCouple, joinCouple, getUserProfile, RLS policy errors
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { supabase } from '../../src/lib/supabase';
import {
  createCouple,
  joinCouple,
  getCoupleMembers,
  createUserProfile,
  callTherapyOperation,
  uploadPalmistryPhoto,
  generatePairCode,
  usePairCode
} from '../../src/lib/database';

// Mock Supabase client
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      insert: jest.fn(),
      update: jest.fn(),
      select: jest.fn(),
      single: jest.fn(),
      eq: jest.fn(),
    })),
    auth: {
      getSession: jest.fn(),
    },
    storage: {
      from: jest.fn(() => ({
        upload: jest.fn(),
        getPublicUrl: jest.fn(),
      })),
    },
    rpc: jest.fn(),
    supabaseUrl: 'https://test.supabase.co',
    supabaseKey: 'test-key'
  }
}));

// Mock logger
jest.mock('../../src/lib/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    performance: jest.fn()
  }
}));

// Mock fetch for API calls
global.fetch = jest.fn();

describe('Critical Database Functions Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default successful responses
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

  describe('createCouple Function', () => {
    const mockAuthUser = { id: 'test-user-123', email: 'test@example.com' };
    const mockUserData = { firstName: 'John', lastName: 'Doe' };

    it('should successfully create couple via server operation', async () => {
      // Mock successful server response
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            couple: { id: 'couple-123', pair_code: 'ABCD1234' },
            pairCode: 'ABCD1234',
            profile: { id: 'profile-123' }
          }
        })
      });

      const result = await createCouple(mockAuthUser, mockUserData);

      expect(global.fetch).toHaveBeenCalledWith(
        'https://test.supabase.co/functions/v1/therapy-portal-operations',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer test-token'
          }),
          body: JSON.stringify({
            operation: 'create_couple_with_profiles',
            data: { userData: mockUserData },
            userToken: 'test-token'
          })
        })
      );

      expect(result).toEqual({
        couple: { id: 'couple-123', pair_code: 'ABCD1234' },
        pairCode: 'ABCD1234',
        profile: { id: 'profile-123' }
      });
    });

    it('should fallback to direct database creation when server fails', async () => {
      // Mock server operation failure
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {} // Empty response triggering fallback
        })
      });

      // Mock direct database operations
      const mockCoupleData = {
        id: 'couple-direct-123',
        pair_code: 'DIRECT12',
        created_by: 'test-user-123',
        status: 'pending',
        created_at: new Date().toISOString()
      };

      const mockMemberData = {
        id: 'member-123',
        couple_id: 'couple-direct-123',
        user_id: 'test-user-123',
        label: 'A'
      };

      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: mockCoupleData,
              error: null
            })
          })
        })
      });

      // Second call for couple_members
      (supabase.from as jest.Mock).mockReturnValueOnce({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: mockMemberData,
              error: null
            })
          })
        })
      });

      const result = await createCouple(mockAuthUser, mockUserData);

      expect(result.couple.id).toBe('couple-direct-123');
      expect(result.pairCode).toMatch(/^[A-Z0-9]{8}$/);
    });

    it('should handle database errors gracefully', async () => {
      // Mock server operation failure
      (global.fetch as jest.Mock).mockRejectedValueOnce(
        new Error('Server operation failed')
      );

      await expect(createCouple(mockAuthUser, mockUserData))
        .rejects.toThrow('Server operation failed');
    });

    it('should handle authentication token issues with retry', async () => {
      let callCount = 0;
      (global.fetch as jest.Mock).mockImplementation(() => {
        callCount++;
        if (callCount <= 2) {
          return Promise.resolve({
            ok: false,
            status: 401,
            json: async () => ({ error: 'Unauthorized' })
          });
        }
        return Promise.resolve({
          ok: true,
          json: async () => ({
            data: {
              couple: { id: 'couple-retry-123' },
              pairCode: 'RETRY123'
            }
          })
        });
      });

      // Mock session retrieval for retry
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: {
          session: {
            access_token: 'refreshed-token'
          }
        }
      });

      const result = await createCouple(mockAuthUser, mockUserData);
      
      expect(callCount).toBe(3); // Initial call + 2 retries
      expect(result.couple.id).toBe('couple-retry-123');
    });
  });

  describe('joinCouple Function', () => {
    const mockPairCode = 'TEST1234';
    const mockAuthUser = { id: 'test-user-456', email: 'partner@example.com' };
    const mockUserData = { firstName: 'Jane', lastName: 'Smith' };

    it('should successfully join couple with valid pair code', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            couple: { id: 'couple-123', pair_code: 'TEST1234' },
            partnerLabel: 'B',
            profile: { id: 'profile-456' }
          }
        })
      });

      const result = await joinCouple(mockPairCode, mockAuthUser, mockUserData);

      expect(global.fetch).toHaveBeenCalledWith(
        'https://test.supabase.co/functions/v1/therapy-portal-operations',
        expect.objectContaining({
          body: JSON.stringify({
            operation: 'join_couple_with_profiles',
            data: {
              pairCode: mockPairCode,
              userData: mockUserData
            },
            userToken: 'test-token'
          })
        })
      );

      expect(result.partnerLabel).toBe('B');
      expect(result.couple.id).toBe('couple-123');
    });

    it('should handle invalid pair code', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({
          error: 'Invalid pair code'
        })
      });

      await expect(joinCouple('INVALID', mockAuthUser, mockUserData))
        .rejects.toThrow('Invalid pair code');
    });
  });

  describe('getCoupleMembers Function', () => {
    const mockCoupleId = 'couple-123';

    it('should successfully retrieve couple members', async () => {
      const mockMembers = [
        {
          id: 'member-1',
          couple_id: 'couple-123',
          user_id: 'user-1',
          label: 'A',
          user_profiles: {
            id: 'user-1',
            first_name: 'John',
            last_name: 'Doe',
            email: 'john@example.com'
          }
        },
        {
          id: 'member-2',
          couple_id: 'couple-123',
          user_id: 'user-2',
          label: 'B',
          user_profiles: {
            id: 'user-2',
            first_name: 'Jane',
            last_name: 'Smith',
            email: 'jane@example.com'
          }
        }
      ];

      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: mockMembers,
            error: null
          })
        })
      });

      const result = await getCoupleMembers(mockCoupleId);

      expect(result).toEqual(mockMembers);
      expect(result).toHaveLength(2);
      expect(result[0].label).toBe('A');
      expect(result[1].label).toBe('B');
    });

    it('should handle RLS policy infinite recursion error', async () => {
      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockRejectedValue({
            code: '42P17',
            message: 'Infinite recursion detected in policy'
          })
        })
      });

      await expect(getCoupleMembers(mockCoupleId))
        .rejects.toThrow('Database configuration error: Infinite recursion in policies. Please contact support.');
    });

    it('should handle empty couple members', async () => {
      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: null
          })
        })
      });

      const result = await getCoupleMembers(mockCoupleId);
      expect(result).toEqual([]);
    });
  });

  describe('generatePairCode Function', () => {
    const mockUserId = 'user-123';
    const mockConfig = {
      description: 'Test pair code',
      maxUses: 5,
      validityHours: 24,
      sharePersonalInfo: true,
      shareSpiritualInsights: false,
      allowDirectMessage: true,
      codeType: 'matchmaking' as const
    };

    it('should generate unique pair code successfully', async () => {
      // Mock RPC call for code generation
      (supabase.rpc as jest.Mock).mockResolvedValue({
        data: 'UNIQUE12',
        error: null
      });

      // Mock database insertion
      const mockPairCodeData = {
        id: 'paircode-123',
        code: 'UNIQUE12',
        user_id: mockUserId,
        code_type: 'matchmaking',
        usage_limit: 5,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        is_active: true,
        usage_count: 0,
        created_at: new Date().toISOString(),
        metadata: {
          description: 'Test pair code',
          privacy_settings: {
            share_personal_info: true,
            share_spiritual_insights: false,
            allow_direct_message: true
          }
        }
      };

      (supabase.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: mockPairCodeData,
              error: null
            })
          })
        })
      });

      const result = await generatePairCode(mockUserId, mockConfig);

      expect(result.code).toBe('UNIQUE12');
      expect(result.usage_limit).toBe(5);
      expect(result.code_type).toBe('matchmaking');
      expect(result.metadata.description).toBe('Test pair code');
    });

    it('should handle pair code generation failure', async () => {
      (supabase.rpc as jest.Mock).mockRejectedValue(
        new Error('Failed to generate unique code')
      );

      await expect(generatePairCode(mockUserId, mockConfig))
        .rejects.toThrow('Failed to generate unique code');
    });
  });

  describe('Error Handling Edge Cases', () => {
    it('should handle network timeouts gracefully', async () => {
      (global.fetch as jest.Mock).mockImplementation(() =>
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Network timeout')), 100)
        )
      );

      const mockAuthUser = { id: 'test-user', email: 'test@example.com' };
      const mockUserData = { firstName: 'Test', lastName: 'User' };

      await expect(createCouple(mockAuthUser, mockUserData))
        .rejects.toThrow('Network timeout');
    });

    it('should handle malformed JSON responses', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => {
          throw new Error('Invalid JSON');
        }
      });

      const mockAuthUser = { id: 'test-user', email: 'test@example.com' };
      const mockUserData = { firstName: 'Test', lastName: 'User' };

      await expect(createCouple(mockAuthUser, mockUserData))
        .rejects.toThrow('Invalid JSON');
    });

    it('should handle concurrent access scenarios', async () => {
      const mockAuthUser = { id: 'test-user', email: 'test@example.com' };
      const mockUserData = { firstName: 'Test', lastName: 'User' };

      // Simulate multiple concurrent requests
      const promises = Array(5).fill(null).map(() => {
        (global.fetch as jest.Mock).mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            data: {
              couple: { id: `couple-${Date.now()}` },
              pairCode: `CODE${Math.random().toString(36).substring(7)}`
            }
          })
        });
        return createCouple(mockAuthUser, mockUserData);
      });

      const results = await Promise.all(promises);
      expect(results).toHaveLength(5);
      
      // Verify each request got a unique response
      const coupleIds = results.map(r => r.couple.id);
      const uniqueIds = new Set(coupleIds);
      expect(uniqueIds.size).toBe(5);
    });
  });

  describe('Performance Edge Cases', () => {
    it('should complete operations within performance thresholds', async () => {
      const startTime = performance.now();

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            couple: { id: 'perf-couple-123' },
            pairCode: 'PERF1234'
          }
        })
      });

      const mockAuthUser = { id: 'perf-user', email: 'perf@example.com' };
      const mockUserData = { firstName: 'Perf', lastName: 'Test' };

      await createCouple(mockAuthUser, mockUserData);
      
      const duration = performance.now() - startTime;
      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
    });

    it('should handle large data payloads efficiently', async () => {
      const largeUserData = {
        firstName: 'Test',
        lastName: 'User',
        bio: 'A'.repeat(10000), // 10KB of data
        interests: Array(1000).fill('interest'),
        metadata: {
          largeField: 'B'.repeat(5000)
        }
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            couple: { id: 'large-data-couple' },
            pairCode: 'LARGE123'
          }
        })
      });

      const mockAuthUser = { id: 'test-user', email: 'test@example.com' };
      
      const result = await createCouple(mockAuthUser, largeUserData);
      expect(result.couple.id).toBe('large-data-couple');
    });
  });
});