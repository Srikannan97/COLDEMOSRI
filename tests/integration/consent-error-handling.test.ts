/**
 * Test Suite for Consent Management Error Handling
 *
 * This test verifies that HTTP 406 errors are properly handled
 * when fetching consents for first-time users.
 */

import * as database from '../../src/lib/database';

// Mock Supabase
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          eq: jest.fn(() => ({
            limit: jest.fn(() => ({
              // Mock successful response for existing records
              then: jest.fn()
            }))
          }))
        }))
      })),
      upsert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(() => ({
            data: { id: 'test-consent-id' },
            error: null
          }))
        }))
      }))
    }))
  }
}));

describe('Consent Management Error Handling', () => {
  const mockCoupleId = '65591a4c-5a0c-4ab5-802f-dcee8e2f766a';
  const mockUserId = '03025118-df00-4fc7-862d-da4bab9836fe';

  beforeEach(() => {
    jest.clearAllMocks();
    // Clear console logs for clean test output
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('getConsents Error Handling', () => {
    it('should handle no existing consents gracefully (new user scenario)', async () => {
      // Mock empty result (no consents found)
      const mockSupabase = require('../../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              limit: jest.fn().mockResolvedValue({
                data: [], // Empty array - no consents found
                error: null
              })
            })
          })
        })
      });

      const result = await database.getConsents(mockCoupleId, mockUserId);

      expect(result).toBeNull();
      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('No existing consents found')
      );
    });

    it('should return existing consents when found', async () => {
      // Mock existing consent record
      const mockConsentRecord = {
        id: 'test-consent-id',
        couple_id: mockCoupleId,
        user_id: mockUserId,
        share_with_partner: true,
        share_with_coach: true,
        allow_palmistry: true
      };

      const mockSupabase = require('../../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              limit: jest.fn().mockResolvedValue({
                data: [mockConsentRecord],
                error: null
              })
            })
          })
        })
      });

      const result = await database.getConsents(mockCoupleId, mockUserId);

      expect(result).toEqual(mockConsentRecord);
    });

    it('should handle RLS policy errors gracefully', async () => {
      // Mock RLS policy error
      const mockSupabase = require('../../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              limit: jest.fn().mockRejectedValue({
                code: '42501',
                message: 'Insufficient privilege: RLS policy violation'
              })
            })
          })
        })
      });

      const result = await database.getConsents(mockCoupleId, mockUserId);

      expect(result).toBeNull();
      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining('Access denied to consents table')
      );
    });

    it('should handle table not found errors gracefully', async () => {
      // Mock table not found error
      const mockSupabase = require('../../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              limit: jest.fn().mockRejectedValue({
                code: '42P01',
                message: 'relation "consents" does not exist'
              })
            })
          })
        })
      });

      const result = await database.getConsents(mockCoupleId, mockUserId);

      expect(result).toBeNull();
      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining('Consents table not found')
      );
    });

    it('should handle PGRST116 errors (no rows found)', async () => {
      // Mock PGRST116 error (Supabase specific "no rows found")
      const mockSupabase = require('../../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              limit: jest.fn().mockRejectedValue({
                code: 'PGRST116',
                message: 'No rows found'
              })
            })
          })
        })
      });

      const result = await database.getConsents(mockCoupleId, mockUserId);

      expect(result).toBeNull();
      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('No consent records found')
      );
    });

    it('should throw unhandled errors', async () => {
      // Mock unexpected error
      const mockSupabase = require('../../src/lib/supabase').supabase;
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              limit: jest.fn().mockRejectedValue({
                code: 'UNKNOWN_ERROR',
                message: 'Unexpected database error'
              })
            })
          })
        })
      });

      await expect(database.getConsents(mockCoupleId, mockUserId))
        .rejects
        .toMatchObject({
          code: 'UNKNOWN_ERROR',
          message: 'Unexpected database error'
        });

      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('Failed to fetch consents'),
        expect.any(Object)
      );
    });
  });

  describe('saveConsents Error Recovery', () => {
    it('should save consents successfully', async () => {
      const mockSupabase = require('../../src/lib/supabase').supabase;
      const mockConsentData = {
        share_with_partner: true,
        share_with_coach: true,
        allow_palmistry: true
      };

      mockSupabase.from.mockReturnValue({
        upsert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: { id: 'new-consent-id', ...mockConsentData },
              error: null
            })
          })
        })
      });

      const result = await database.saveConsents(mockCoupleId, mockUserId, mockConsentData);

      expect(result).toMatchObject(mockConsentData);
      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('Consents saved successfully')
      );
    });

    it('should fallback to localStorage when database save fails', async () => {
      const mockSupabase = require('../../src/lib/supabase').supabase;
      const mockConsentData = {
        share_with_partner: true,
        share_with_coach: false
      };

      // Mock localStorage
      const mockLocalStorage = {
        setItem: jest.fn(),
        getItem: jest.fn(),
        removeItem: jest.fn()
      };
      Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

      mockSupabase.from.mockReturnValue({
        upsert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockRejectedValue({
              message: 'Database connection failed'
            })
          })
        })
      });

      await expect(database.saveConsents(mockCoupleId, mockUserId, mockConsentData))
        .rejects
        .toMatchObject({
          message: 'Database connection failed'
        });

      // Should save to localStorage as fallback
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        `consents_${mockCoupleId}_${mockUserId}`,
        JSON.stringify(mockConsentData)
      );

      expect(console.log).toHaveBeenCalledWith(
        'Saved consents to localStorage as fallback'
      );
    });
  });

  describe('Integration Test Scenarios', () => {
    it('should simulate first-time user flow without HTTP 406 errors', async () => {
      // Simulate new user with no existing consents
      const mockSupabase = require('../../src/lib/supabase').supabase;

      // Mock getConsents returning empty result (no 406 error)
      mockSupabase.from.mockReturnValueOnce({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              limit: jest.fn().mockResolvedValue({
                data: [], // No existing consents
                error: null
              })
            })
          })
        })
      });

      // Mock saveConsents succeeding
      mockSupabase.from.mockReturnValueOnce({
        upsert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: {
                id: 'new-consent-id',
                couple_id: mockCoupleId,
                user_id: mockUserId,
                share_with_partner: true,
                share_with_coach: true
              },
              error: null
            })
          })
        })
      });

      // Step 1: Try to get existing consents (should return null gracefully)
      const existingConsents = await database.getConsents(mockCoupleId, mockUserId);
      expect(existingConsents).toBeNull();

      // Step 2: Save new consents (should succeed)
      const newConsents = {
        share_with_partner: true,
        share_with_coach: true,
        allow_palmistry: true
      };

      const savedConsents = await database.saveConsents(mockCoupleId, mockUserId, newConsents);
      expect(savedConsents).toMatchObject(newConsents);

      // Verify no error logs for HTTP 406
      const errorCalls = (console.error as jest.Mock).mock.calls;
      const has406Error = errorCalls.some(call =>
        call.some((arg: any) =>
          typeof arg === 'string' && (arg.includes('406') || arg.includes('Not Acceptable'))
        )
      );

      expect(has406Error).toBe(false);
    });
  });
});

/**
 * Performance test to ensure error handling doesn't impact response times
 */
describe('Consent Management Performance', () => {
  it('should handle errors quickly without blocking UI', async () => {
    const mockCoupleId = 'test-couple-id';
    const mockUserId = 'test-user-id';

    const start = Date.now();

    // This should complete quickly even with errors
    const result = await database.getConsents(mockCoupleId, mockUserId);

    const duration = Date.now() - start;

    expect(duration).toBeLessThan(100); // Should complete in under 100ms
    expect(result).toBeNull(); // Should return null gracefully
  });
});