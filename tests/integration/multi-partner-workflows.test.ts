import { describe, test, expect, beforeEach, afterEach, jest } from '@jest/globals';

// Mock Supabase client for integration tests
const mockSupabaseClient = {
  from: jest.fn(),
  auth: {
    getUser: jest.fn(),
    onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } }))
  },
  channel: jest.fn(() => ({
    on: jest.fn().mockReturnThis(),
    subscribe: jest.fn()
  }))
};

jest.mock('../../src/lib/supabase', () => ({
  supabase: mockSupabaseClient
}));

// Mock React Router
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/individual/dashboard', search: '' }),
  useParams: () => ({ partnerId: 'test-partner-123' })
}));

// Mock AuthContext
const mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
  role: 'couple_creator'
};

const mockUserJourney = {
  journeyType: 'individual',
  completionStatus: {
    assessmentComplete: true,
    profileComplete: true
  }
};

jest.mock('../../src/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    userJourney: mockUserJourney,
    loading: false,
    determineUserJourney: jest.fn()
  })
}));

describe('Multi-Partner Workflows Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Setup default successful responses
    mockSupabaseClient.from.mockImplementation((table: string) => {
      const mockQuery = {
        select: jest.fn().mockReturnThis(),
        insert: jest.fn().mockReturnThis(),
        update: jest.fn().mockReturnThis(),
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        single: jest.fn(),
        then: jest.fn()
      };

      // Set up default responses based on table
      switch (table) {
        case 'partner_compatibility_analyses':
          mockQuery.then.mockResolvedValue({
            data: [
              {
                id: 'analysis-1',
                user_id: mockUser.id,
                partner_id: 'partner-1',
                partner_name: 'Alice Smith',
                compatibility_score: 85,
                analysis_status: 'completed',
                analysis_type: 'comprehensive',
                created_at: '2024-01-15T10:00:00Z'
              },
              {
                id: 'analysis-2',
                user_id: mockUser.id,
                partner_id: 'partner-2',
                partner_name: 'Bob Johnson',
                compatibility_score: null,
                analysis_status: 'in_progress',
                analysis_type: 'basic',
                created_at: '2024-01-10T14:30:00Z'
              }
            ],
            error: null
          });
          break;

        case 'pair_codes':
          mockQuery.then.mockResolvedValue({
            data: {
              id: 'pair-code-1',
              code: 'ABC123XY',
              creator_id: mockUser.id,
              expires_at: '2024-02-01T00:00:00Z',
              is_active: true
            },
            error: null
          });
          break;

        case 'user_profiles':
          mockQuery.then.mockResolvedValue({
            data: {
              id: mockUser.id,
              email: mockUser.email,
              full_name: 'John Doe',
              privacy_level: 3
            },
            error: null
          });
          break;

        default:
          mockQuery.then.mockResolvedValue({ data: [], error: null });
      }

      return mockQuery;
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('Partner Registration and Pairing', () => {
    test('should create new pair code for individual user', async () => {
      const { createPairCode } = await import('../../src/services/partnerService');

      const result = await createPairCode(mockUser.id);

      expect(mockSupabaseClient.from).toHaveBeenCalledWith('pair_codes');
      expect(result).toEqual({
        success: true,
        pairCode: 'ABC123XY',
        expiresAt: '2024-02-01T00:00:00Z'
      });
    });

    test('should validate and accept pair code from partner', async () => {
      // Mock valid pair code lookup
      mockSupabaseClient.from.mockImplementation((table: string) => {
        if (table === 'pair_codes') {
          return {
            select: () => ({
              eq: () => ({
                single: () => Promise.resolve({
                  data: {
                    id: 'pair-code-1',
                    code: 'ABC123XY',
                    creator_id: 'other-user-id',
                    expires_at: new Date(Date.now() + 86400000).toISOString(), // Valid for 24 hours
                    is_active: true
                  },
                  error: null
                })
              })
            })
          };
        }
        if (table === 'partner_connections') {
          return {
            insert: () => Promise.resolve({ data: { id: 'connection-1' }, error: null })
          };
        }
        return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }) };
      });

      const { acceptPairCode } = await import('../../src/services/partnerService');

      const result = await acceptPairCode('ABC123XY', mockUser.id);

      expect(result).toEqual({
        success: true,
        connectionId: 'connection-1',
        partnerId: 'other-user-id'
      });
    });

    test('should reject expired pair code', async () => {
      // Mock expired pair code
      mockSupabaseClient.from.mockImplementation((table: string) => {
        if (table === 'pair_codes') {
          return {
            select: () => ({
              eq: () => ({
                single: () => Promise.resolve({
                  data: {
                    id: 'pair-code-1',
                    code: 'ABC123XY',
                    creator_id: 'other-user-id',
                    expires_at: new Date(Date.now() - 86400000).toISOString(), // Expired 24 hours ago
                    is_active: true
                  },
                  error: null
                })
              })
            })
          };
        }
        return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }) };
      });

      const { acceptPairCode } = await import('../../src/services/partnerService');

      const result = await acceptPairCode('ABC123XY', mockUser.id);

      expect(result).toEqual({
        success: false,
        error: 'Pair code has expired'
      });
    });

    test('should reject invalid pair code', async () => {
      // Mock no pair code found
      mockSupabaseClient.from.mockImplementation(() => ({
        select: () => ({
          eq: () => ({
            single: () => Promise.resolve({ data: null, error: null })
          })
        })
      }));

      const { acceptPairCode } = await import('../../src/services/partnerService');

      const result = await acceptPairCode('INVALID', mockUser.id);

      expect(result).toEqual({
        success: false,
        error: 'Invalid pair code'
      });
    });
  });

  describe('Multi-Partner Compatibility Analysis', () => {
    test('should initiate compatibility analysis between partners', async () => {
      const { initiateCompatibilityAnalysis } = await import('../../src/services/compatibilityService');

      mockSupabaseClient.from.mockImplementation((table: string) => {
        if (table === 'partner_compatibility_analyses') {
          return {
            insert: () => Promise.resolve({
              data: {
                id: 'analysis-new',
                user_id: mockUser.id,
                partner_id: 'partner-123',
                analysis_status: 'initiated'
              },
              error: null
            })
          };
        }
        return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }) };
      });

      const result = await initiateCompatibilityAnalysis(mockUser.id, 'partner-123');

      expect(mockSupabaseClient.from).toHaveBeenCalledWith('partner_compatibility_analyses');
      expect(result).toEqual({
        success: true,
        analysisId: 'analysis-new',
        status: 'initiated'
      });
    });

    test('should load multiple partner analyses for user', async () => {
      const { loadUserPartnerAnalyses } = await import('../../src/services/compatibilityService');

      const analyses = await loadUserPartnerAnalyses(mockUser.id);

      expect(mockSupabaseClient.from).toHaveBeenCalledWith('partner_compatibility_analyses');
      expect(analyses).toHaveLength(2);
      expect(analyses[0]).toMatchObject({
        partner_name: 'Alice Smith',
        compatibility_score: 85,
        analysis_status: 'completed'
      });
      expect(analyses[1]).toMatchObject({
        partner_name: 'Bob Johnson',
        analysis_status: 'in_progress'
      });
    });

    test('should get specific partner compatibility analysis', async () => {
      mockSupabaseClient.from.mockImplementation((table: string) => {
        if (table === 'partner_compatibility_analyses') {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  single: () => Promise.resolve({
                    data: {
                      id: 'analysis-1',
                      user_id: mockUser.id,
                      partner_id: 'partner-1',
                      partner_name: 'Alice Smith',
                      compatibility_score: 85,
                      analysis_status: 'completed',
                      analysis_results: {
                        psychological_compatibility: 0.87,
                        spiritual_compatibility: 0.83,
                        lifestyle_compatibility: 0.86,
                        communication_compatibility: 0.84
                      }
                    },
                    error: null
                  })
                })
              })
            })
          };
        }
        return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }) };
      });

      const { getPartnerAnalysis } = await import('../../src/services/compatibilityService');

      const analysis = await getPartnerAnalysis(mockUser.id, 'partner-1');

      expect(analysis).toMatchObject({
        partner_name: 'Alice Smith',
        compatibility_score: 85,
        analysis_status: 'completed',
        analysis_results: expect.objectContaining({
          psychological_compatibility: 0.87,
          spiritual_compatibility: 0.83
        })
      });
    });

    test('should update analysis status during processing', async () => {
      const { updateAnalysisStatus } = await import('../../src/services/compatibilityService');

      mockSupabaseClient.from.mockImplementation((table: string) => {
        if (table === 'partner_compatibility_analyses') {
          return {
            update: () => ({
              eq: () => Promise.resolve({
                data: { id: 'analysis-1', analysis_status: 'processing' },
                error: null
              })
            })
          };
        }
        return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }) };
      });

      const result = await updateAnalysisStatus('analysis-1', 'processing');

      expect(result.success).toBe(true);
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('partner_compatibility_analyses');
    });
  });

  describe('Partner-Specific Dashboard Navigation', () => {
    test('should load partner-specific dashboard data', async () => {
      const { loadPartnerDashboardData } = await import('../../src/services/dashboardService');

      mockSupabaseClient.from.mockImplementation((table: string) => {
        switch (table) {
          case 'partner_compatibility_analyses':
            return {
              select: () => ({
                eq: () => ({
                  eq: () => ({
                    single: () => Promise.resolve({
                      data: {
                        id: 'analysis-1',
                        compatibility_score: 85,
                        analysis_status: 'completed',
                        analysis_results: {
                          strengths: ['Communication', 'Shared Values'],
                          growth_areas: ['Conflict Resolution', 'Financial Planning']
                        }
                      },
                      error: null
                    })
                  })
                })
              })
            };

          case 'partner_messages':
            return {
              select: () => ({
                or: () => ({
                  order: () => ({
                    limit: () => Promise.resolve({
                      data: [
                        {
                          id: 'msg-1',
                          sender_id: mockUser.id,
                          content: 'Hello!',
                          created_at: '2024-01-15T10:00:00Z'
                        }
                      ],
                      error: null
                    })
                  })
                })
              })
            };

          default:
            return {
              select: () => Promise.resolve({ data: [], error: null })
            };
        }
      });

      const dashboardData = await loadPartnerDashboardData(mockUser.id, 'partner-1');

      expect(dashboardData).toMatchObject({
        compatibilityAnalysis: expect.objectContaining({
          compatibility_score: 85,
          analysis_status: 'completed'
        }),
        recentMessages: expect.arrayContaining([
          expect.objectContaining({
            content: 'Hello!'
          })
        ])
      });
    });

    test('should handle missing partner dashboard data gracefully', async () => {
      mockSupabaseClient.from.mockImplementation(() => ({
        select: () => ({
          eq: () => ({
            single: () => Promise.resolve({ data: null, error: null })
          })
        })
      }));

      const { loadPartnerDashboardData } = await import('../../src/services/dashboardService');

      const dashboardData = await loadPartnerDashboardData(mockUser.id, 'nonexistent-partner');

      expect(dashboardData).toEqual({
        compatibilityAnalysis: null,
        recentMessages: [],
        error: 'Partner analysis not found'
      });
    });
  });

  describe('Privacy and Data Isolation', () => {
    test('should enforce partner data isolation', async () => {
      const { getPartnerAnalyses } = await import('../../src/services/compatibilityService');

      // Mock user trying to access another user's partner data
      const unauthorizedUserId = 'unauthorized-user';

      mockSupabaseClient.from.mockImplementation((table: string) => {
        if (table === 'partner_compatibility_analyses') {
          return {
            select: () => ({
              eq: () => Promise.resolve({
                data: [], // No data returned for unauthorized user
                error: null
              })
            })
          };
        }
        return { select: () => Promise.resolve({ data: [], error: null }) };
      });

      const analyses = await getPartnerAnalyses(unauthorizedUserId);

      expect(analyses).toHaveLength(0);
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('partner_compatibility_analyses');
    });

    test('should respect partner privacy settings', async () => {
      const { checkPartnerPrivacyAccess } = await import('../../src/services/privacyService');

      mockSupabaseClient.from.mockImplementation((table: string) => {
        if (table === 'partner_privacy_settings') {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  single: () => Promise.resolve({
                    data: {
                      user_id: 'partner-1',
                      partner_id: mockUser.id,
                      allow_compatibility_sharing: false,
                      allow_analysis_details: true,
                      privacy_level: 5
                    },
                    error: null
                  })
                })
              })
            })
          };
        }
        return { select: () => Promise.resolve({ data: [], error: null }) };
      });

      const privacyAccess = await checkPartnerPrivacyAccess(mockUser.id, 'partner-1');

      expect(privacyAccess).toMatchObject({
        allowCompatibilitySharing: false,
        allowAnalysisDetails: true,
        privacyLevel: 5
      });
    });

    test('should filter sensitive data based on privacy settings', async () => {
      const { getFilteredPartnerData } = await import('../../src/services/privacyService');

      const rawPartnerData = {
        name: 'Alice Smith',
        compatibility_score: 85,
        detailed_analysis: {
          personality_insights: 'Detailed personality analysis...',
          spiritual_insights: 'Astrological compatibility...',
          private_notes: 'Private notes about partner...'
        },
        contact_info: {
          email: 'alice@example.com',
          phone: '555-0123'
        }
      };

      const privacySettings = {
        allowPersonalityDetails: true,
        allowSpiritualDetails: false,
        allowContactInfo: false,
        privacyLevel: 3
      };

      const filteredData = await getFilteredPartnerData(rawPartnerData, privacySettings);

      expect(filteredData).toMatchObject({
        name: 'Alice Smith',
        compatibility_score: 85,
        detailed_analysis: {
          personality_insights: 'Detailed personality analysis...',
          spiritual_insights: '[Hidden - Privacy Setting]'
        }
      });
      expect(filteredData.contact_info).toBeUndefined();
      expect(filteredData.detailed_analysis.private_notes).toBeUndefined();
    });
  });

  describe('Real-time Updates and Notifications', () => {
    test('should handle real-time analysis status updates', async () => {
      const { subscribeToAnalysisUpdates } = await import('../../src/services/realtimeService');

      const mockCallback = jest.fn();
      const mockUnsubscribe = jest.fn();

      mockSupabaseClient.channel.mockReturnValue({
        on: jest.fn().mockReturnThis(),
        subscribe: jest.fn().mockReturnValue(mockUnsubscribe)
      });

      const unsubscribe = subscribeToAnalysisUpdates(mockUser.id, mockCallback);

      expect(mockSupabaseClient.channel).toHaveBeenCalledWith(`partner_analyses_${mockUser.id}`);
      expect(unsubscribe).toBe(mockUnsubscribe);
    });

    test('should handle partner connection notifications', async () => {
      const { subscribeToPartnerNotifications } = await import('../../src/services/realtimeService');

      const mockCallback = jest.fn();
      const mockChannel = {
        on: jest.fn().mockReturnThis(),
        subscribe: jest.fn()
      };

      mockSupabaseClient.channel.mockReturnValue(mockChannel);

      subscribeToPartnerNotifications(mockUser.id, mockCallback);

      expect(mockSupabaseClient.channel).toHaveBeenCalledWith(`partner_notifications_${mockUser.id}`);
      expect(mockChannel.on).toHaveBeenCalledWith(
        'postgres_changes',
        expect.objectContaining({
          event: '*',
          schema: 'public',
          table: 'partner_connections'
        }),
        expect.any(Function)
      );
    });
  });

  describe('Error Handling and Edge Cases', () => {
    test('should handle database connection errors gracefully', async () => {
      mockSupabaseClient.from.mockImplementation(() => ({
        select: () => Promise.reject(new Error('Database connection failed'))
      }));

      const { loadUserPartnerAnalyses } = await import('../../src/services/compatibilityService');

      const result = await loadUserPartnerAnalyses(mockUser.id);

      expect(result).toEqual({
        success: false,
        error: 'Database connection failed',
        data: []
      });
    });

    test('should handle concurrent partner analysis requests', async () => {
      const { initiateCompatibilityAnalysis } = await import('../../src/services/compatibilityService');

      // Mock existing analysis
      mockSupabaseClient.from.mockImplementation((table: string) => {
        if (table === 'partner_compatibility_analyses') {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  single: () => Promise.resolve({
                    data: {
                      id: 'existing-analysis',
                      analysis_status: 'in_progress'
                    },
                    error: null
                  })
                })
              })
            }),
            insert: () => Promise.reject(new Error('Analysis already in progress'))
          };
        }
        return { select: () => Promise.resolve({ data: [], error: null }) };
      });

      const result = await initiateCompatibilityAnalysis(mockUser.id, 'partner-123');

      expect(result).toEqual({
        success: false,
        error: 'Analysis already in progress for this partner'
      });
    });

    test('should handle malformed partner data', async () => {
      const { validatePartnerData } = await import('../../src/services/validationService');

      const malformedData = {
        // Missing required fields
        partner_name: '',
        compatibility_score: 'invalid-score',
        analysis_status: 'unknown-status'
      };

      const validation = await validatePartnerData(malformedData);

      expect(validation).toEqual({
        isValid: false,
        errors: [
          'Partner name is required',
          'Compatibility score must be a number between 0 and 100',
          'Invalid analysis status'
        ]
      });
    });

    test('should handle partner limit exceeded scenario', async () => {
      // Mock user reaching partner limit based on tier
      mockSupabaseClient.from.mockImplementation((table: string) => {
        if (table === 'partner_compatibility_analyses') {
          return {
            select: () => ({
              eq: () => Promise.resolve({
                data: Array.from({ length: 10 }, (_, i) => ({
                  id: `analysis-${i}`,
                  partner_id: `partner-${i}`
                })), // 10 existing partners
                error: null
              })
            })
          };
        }
        if (table === 'user_profiles') {
          return {
            select: () => ({
              eq: () => ({
                single: () => Promise.resolve({
                  data: { tier: 'free', tier_limits: { max_partners: 5 } },
                  error: null
                })
              })
            })
          };
        }
        return { select: () => Promise.resolve({ data: [], error: null }) };
      });

      const { checkPartnerLimit } = await import('../../src/services/tierService');

      const limitCheck = await checkPartnerLimit(mockUser.id);

      expect(limitCheck).toEqual({
        canAddPartner: false,
        currentCount: 10,
        maxAllowed: 5,
        tier: 'free',
        upgradeRequired: true
      });
    });
  });

  describe('Performance and Scalability', () => {
    test('should handle large numbers of partner analyses efficiently', async () => {
      // Mock 100 partner analyses
      const manyAnalyses = Array.from({ length: 100 }, (_, i) => ({
        id: `analysis-${i}`,
        partner_id: `partner-${i}`,
        partner_name: `Partner ${i}`,
        compatibility_score: Math.floor(Math.random() * 100),
        analysis_status: i % 3 === 0 ? 'completed' : 'in_progress',
        created_at: new Date(Date.now() - i * 86400000).toISOString()
      }));

      mockSupabaseClient.from.mockImplementation((table: string) => {
        if (table === 'partner_compatibility_analyses') {
          return {
            select: () => ({
              eq: () => ({
                order: () => ({
                  limit: () => Promise.resolve({
                    data: manyAnalyses.slice(0, 20), // Paginated response
                    error: null
                  })
                })
              })
            })
          };
        }
        return { select: () => Promise.resolve({ data: [], error: null }) };
      });

      const { loadUserPartnerAnalyses } = await import('../../src/services/compatibilityService');

      const startTime = Date.now();
      const analyses = await loadUserPartnerAnalyses(mockUser.id, { limit: 20, offset: 0 });
      const endTime = Date.now();

      expect(analyses).toHaveLength(20);
      expect(endTime - startTime).toBeLessThan(1000); // Should complete within 1 second
    });

    test('should implement efficient caching for frequently accessed partner data', async () => {
      const { getCachedPartnerAnalysis } = await import('../../src/services/cacheService');

      // First call - should hit database
      const firstCall = await getCachedPartnerAnalysis(mockUser.id, 'partner-1');

      // Second call - should hit cache
      const secondCall = await getCachedPartnerAnalysis(mockUser.id, 'partner-1');

      expect(mockSupabaseClient.from).toHaveBeenCalledTimes(1); // Only one database call
      expect(firstCall).toEqual(secondCall);
    });
  });
});