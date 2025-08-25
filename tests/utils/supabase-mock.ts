/**
 * Comprehensive Supabase Mock Utilities for Testing
 * Provides realistic mocking of Supabase client functionality
 */

export interface MockSupabaseClient {
  from: jest.MockedFunction<any>;
  rpc: jest.MockedFunction<any>;
  auth: {
    getSession: jest.MockedFunction<any>;
    getUser: jest.MockedFunction<any>;
    signIn: jest.MockedFunction<any>;
    signUp: jest.MockedFunction<any>;
    signOut: jest.MockedFunction<any>;
    refreshSession: jest.MockedFunction<any>;
    onAuthStateChange: jest.MockedFunction<any>;
  };
  channel: jest.MockedFunction<any>;
  storage: {
    from: jest.MockedFunction<any>;
  };
  functions: {
    invoke: jest.MockedFunction<any>;
  };
}

export interface MockQueryBuilder {
  select: jest.MockedFunction<any>;
  insert: jest.MockedFunction<any>;
  update: jest.MockedFunction<any>;
  delete: jest.MockedFunction<any>;
  upsert: jest.MockedFunction<any>;
  eq: jest.MockedFunction<any>;
  neq: jest.MockedFunction<any>;
  gt: jest.MockedFunction<any>;
  gte: jest.MockedFunction<any>;
  lt: jest.MockedFunction<any>;
  lte: jest.MockedFunction<any>;
  like: jest.MockedFunction<any>;
  ilike: jest.MockedFunction<any>;
  is: jest.MockedFunction<any>;
  in: jest.MockedFunction<any>;
  contains: jest.MockedFunction<any>;
  containedBy: jest.MockedFunction<any>;
  rangeGt: jest.MockedFunction<any>;
  rangeGte: jest.MockedFunction<any>;
  rangeLt: jest.MockedFunction<any>;
  rangeLte: jest.MockedFunction<any>;
  rangeAdjacent: jest.MockedFunction<any>;
  overlaps: jest.MockedFunction<any>;
  textSearch: jest.MockedFunction<any>;
  match: jest.MockedFunction<any>;
  not: jest.MockedFunction<any>;
  or: jest.MockedFunction<any>;
  filter: jest.MockedFunction<any>;
  order: jest.MockedFunction<any>;
  limit: jest.MockedFunction<any>;
  range: jest.MockedFunction<any>;
  single: jest.MockedFunction<any>;
  maybeSingle: jest.MockedFunction<any>;
  csv: jest.MockedFunction<any>;
}

export interface MockStorageBucket {
  upload: jest.MockedFunction<any>;
  download: jest.MockedFunction<any>;
  remove: jest.MockedFunction<any>;
  list: jest.MockedFunction<any>;
  getPublicUrl: jest.MockedFunction<any>;
  createSignedUrl: jest.MockedFunction<any>;
  createSignedUrls: jest.MockedFunction<any>;
}

/**
 * Creates a comprehensive mock of the Supabase client
 */
export function createMockSupabaseClient(): MockSupabaseClient {
  const mockQueryBuilder: MockQueryBuilder = {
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
    not: jest.fn().mockReturnThis(),
    or: jest.fn().mockReturnThis(),
    filter: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    range: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({ data: null, error: null }),
    maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
    csv: jest.fn().mockResolvedValue({ data: '', error: null }),
  };

  const mockStorageBucket: MockStorageBucket = {
    upload: jest.fn().mockResolvedValue({ data: null, error: null }),
    download: jest.fn().mockResolvedValue({ data: null, error: null }),
    remove: jest.fn().mockResolvedValue({ data: null, error: null }),
    list: jest.fn().mockResolvedValue({ data: [], error: null }),
    getPublicUrl: jest.fn().mockReturnValue({ data: { publicUrl: 'https://example.com/file.jpg' } }),
    createSignedUrl: jest.fn().mockResolvedValue({ data: null, error: null }),
    createSignedUrls: jest.fn().mockResolvedValue({ data: [], error: null }),
  };

  const mockSupabaseClient: MockSupabaseClient = {
    from: jest.fn().mockImplementation((tableName: string) => ({
      ...mockQueryBuilder,
      // Override some methods to return realistic responses based on table
      select: jest.fn().mockImplementation((columns?: string) => {
        const builder = { ...mockQueryBuilder };
        
        // Customize based on table name
        if (tableName === 'couples') {
          builder.single = jest.fn().mockResolvedValue({
            data: {
              id: 'couple-123',
              partner1_name: 'John',
              partner2_name: 'Jane',
              relationship_start: '2023-01-01',
            },
            error: null,
          });
        } else if (tableName === 'coaches') {
          builder.single = jest.fn().mockResolvedValue({
            data: {
              id: 'coach-456',
              name: 'Dr. Sarah Johnson',
              specializations: ['Communication', 'Trust Building'],
            },
            error: null,
          });
        }
        
        return builder;
      }),
      
      insert: jest.fn().mockResolvedValue({
        data: [{ id: 'new-id-123' }],
        error: null,
      }),
      
      update: jest.fn().mockResolvedValue({
        data: [{ id: 'updated-id-123' }],
        error: null,
      }),
      
      delete: jest.fn().mockResolvedValue({
        data: [{ id: 'deleted-id-123' }],
        error: null,
      }),
    })),

    rpc: jest.fn().mockImplementation((functionName: string, params?: any) => {
      // Mock different RPC functions
      if (functionName === 'get_couple_analytics') {
        return Promise.resolve({
          data: {
            communication_scores: [72, 75, 80, 85, 88],
            trust_levels: [68, 72, 78, 82, 85],
            intimacy_levels: [75, 78, 82, 88, 90],
            dates: ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05'],
          },
          error: null,
        });
      }
      
      if (functionName === 'get_ai_insights') {
        return Promise.resolve({
          data: {
            insights: [
              {
                type: 'communication',
                title: 'Communication Improvement',
                insight: 'Positive trend detected',
                confidence: 0.87,
              },
            ],
          },
          error: null,
        });
      }
      
      if (functionName === 'get_coach_performance') {
        return Promise.resolve({
          data: {
            success_rate: 87,
            client_satisfaction: 4.8,
            session_completion_rate: 94,
          },
          error: null,
        });
      }
      
      return Promise.resolve({ data: null, error: null });
    }),

    auth: {
      getSession: jest.fn().mockResolvedValue({
        data: {
          session: {
            access_token: 'mock-access-token',
            refresh_token: 'mock-refresh-token',
            user: {
              id: 'user-123',
              email: 'test@example.com',
              role: 'authenticated',
            },
          },
        },
        error: null,
      }),

      getUser: jest.fn().mockResolvedValue({
        data: {
          user: {
            id: 'user-123',
            email: 'test@example.com',
            role: 'authenticated',
          },
        },
        error: null,
      }),

      signIn: jest.fn().mockResolvedValue({
        data: {
          user: {
            id: 'user-123',
            email: 'test@example.com',
          },
          session: {
            access_token: 'mock-access-token',
          },
        },
        error: null,
      }),

      signUp: jest.fn().mockResolvedValue({
        data: {
          user: {
            id: 'new-user-123',
            email: 'newuser@example.com',
          },
          session: null,
        },
        error: null,
      }),

      signOut: jest.fn().mockResolvedValue({
        error: null,
      }),

      refreshSession: jest.fn().mockResolvedValue({
        data: {
          session: {
            access_token: 'new-access-token',
            refresh_token: 'new-refresh-token',
          },
        },
        error: null,
      }),

      onAuthStateChange: jest.fn().mockImplementation((callback) => {
        // Mock subscription
        const subscription = {
          unsubscribe: jest.fn(),
        };
        
        // Simulate auth state change after a delay
        setTimeout(() => {
          callback('SIGNED_IN', {
            access_token: 'mock-token',
            user: { id: 'user-123', email: 'test@example.com' },
          });
        }, 100);
        
        return { data: { subscription } };
      }),
    },

    channel: jest.fn().mockImplementation((channelName: string, options?: any) => {
      // Return MockRealtimeChannel-compatible object
      return {
        subscribe: jest.fn().mockResolvedValue('ok'),
        unsubscribe: jest.fn().mockResolvedValue('ok'),
        send: jest.fn().mockResolvedValue('ok'),
        on: jest.fn().mockReturnThis(),
        off: jest.fn().mockReturnThis(),
        trigger: jest.fn(),
        presence: {
          track: jest.fn(),
          untrack: jest.fn(),
          state: {},
        },
      };
    }),

    storage: {
      from: jest.fn().mockImplementation((bucketName: string) => mockStorageBucket),
    },

    functions: {
      invoke: jest.fn().mockImplementation((functionName: string, options?: any) => {
        if (functionName === 'send-contact-email') {
          return Promise.resolve({
            data: { success: true },
            error: null,
          });
        }
        
        return Promise.resolve({
          data: null,
          error: { message: 'Function not found' },
        });
      }),
    },
  };

  return mockSupabaseClient;
}

/**
 * Creates mock data for different entities
 */
export const createMockData = {
  couple: (overrides?: Partial<any>) => ({
    id: 'couple-123',
    partner1_name: 'John',
    partner2_name: 'Jane',
    relationship_start: '2023-01-01',
    status: 'active',
    communication_scores: [72, 75, 80, 85, 88],
    trust_levels: [68, 72, 78, 82, 85],
    intimacy_levels: [75, 78, 82, 88, 90],
    goals: [
      {
        id: 'goal-1',
        title: 'Better Communication',
        progress: 75,
        target_date: '2024-12-31',
      },
      {
        id: 'goal-2',
        title: 'Trust Building',
        progress: 60,
        target_date: '2024-11-30',
      },
    ],
    ...overrides,
  }),

  coach: (overrides?: Partial<any>) => ({
    id: 'coach-456',
    name: 'Dr. Sarah Johnson',
    email: 'coach@heartconnect.com',
    specializations: ['Communication', 'Trust Building', 'Conflict Resolution'],
    certification_level: 'Advanced',
    years_experience: 8,
    rating: 4.9,
    total_clients: 145,
    active_clients: 23,
    performance_metrics: {
      success_rate: 87,
      client_satisfaction: 4.8,
      session_completion_rate: 94,
      goal_achievement_rate: 83,
    },
    ...overrides,
  }),

  analyticsData: (overrides?: Partial<any>) => ({
    communication_scores: [72, 75, 80, 85, 88, 92],
    trust_levels: [68, 72, 78, 82, 85, 88],
    conflict_resolution: [65, 70, 75, 80, 85, 87],
    intimacy_levels: [75, 78, 82, 88, 90, 93],
    dates: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    session_count: 12,
    goal_completion_rate: 75,
    relationship_satisfaction: 8.2,
    ...overrides,
  }),

  aiInsights: (overrides?: Partial<any>) => ({
    insights: [
      {
        id: '1',
        type: 'communication',
        title: 'Communication Improvement Trend',
        insight: 'Your communication scores show consistent improvement over the last 3 months.',
        priority: 'medium',
        actionable_suggestion: 'Continue practicing active listening techniques.',
        confidence: 0.87,
      },
      {
        id: '2',
        type: 'trust',
        title: 'Trust Building Progress',
        insight: 'Trust levels have increased by 15% since starting your journey.',
        priority: 'high',
        actionable_suggestion: 'Consider discussing future goals together.',
        confidence: 0.92,
      },
    ],
    overall_assessment: 'positive_trend',
    priority_areas: ['emotional_expression', 'conflict_resolution'],
    ...overrides,
  }),

  realtimeUpdate: (type: string, data: any) => ({
    type,
    data,
    timestamp: new Date().toISOString(),
    channel: `test_channel_${Date.now()}`,
  }),
};

/**
 * Helper to setup common mock responses
 */
export function setupMockResponses(mockClient: MockSupabaseClient, scenario?: string) {
  switch (scenario) {
    case 'couple_dashboard':
      // Setup couple dashboard specific mocks
      mockClient.from.mockImplementation((table) => {
        if (table === 'couples') {
          return {
            select: () => ({
              eq: () => ({
                single: () => Promise.resolve({
                  data: createMockData.couple(),
                  error: null,
                }),
              }),
            }),
          };
        }
        return { select: () => Promise.resolve({ data: [], error: null }) };
      });

      mockClient.rpc.mockImplementation((fn) => {
        if (fn === 'get_couple_analytics') {
          return Promise.resolve({
            data: createMockData.analyticsData(),
            error: null,
          });
        }
        if (fn === 'get_ai_insights') {
          return Promise.resolve({
            data: createMockData.aiInsights(),
            error: null,
          });
        }
        return Promise.resolve({ data: null, error: null });
      });
      break;

    case 'coach_dashboard':
      // Setup coach dashboard specific mocks
      mockClient.from.mockImplementation((table) => {
        if (table === 'coaches') {
          return {
            select: () => ({
              eq: () => ({
                single: () => Promise.resolve({
                  data: createMockData.coach(),
                  error: null,
                }),
              }),
            }),
          };
        }
        if (table === 'coach_assignments') {
          return {
            select: () => ({
              eq: () => Promise.resolve({
                data: [
                  {
                    couple_id: 'couple-1',
                    partner1_name: 'John',
                    partner2_name: 'Jane',
                    progress_score: 85,
                  },
                ],
                error: null,
              }),
            }),
          };
        }
        return { select: () => Promise.resolve({ data: [], error: null }) };
      });
      break;

    case 'error_scenarios':
      // Setup error responses
      mockClient.from.mockReturnValue({
        select: () => ({
          eq: () => ({
            single: () => Promise.resolve({
              data: null,
              error: { message: 'Network error', code: 'NETWORK_ERROR' },
            }),
          }),
        }),
      });

      mockClient.rpc.mockRejectedValue(new Error('Service unavailable'));
      break;

    default:
      // Default setup with basic data
      mockClient.from.mockReturnValue({
        select: () => ({
          eq: () => ({
            single: () => Promise.resolve({
              data: createMockData.couple(),
              error: null,
            }),
          }),
        }),
      });
  }
}

/**
 * Utility to simulate database delays
 */
export function addDatabaseDelay(mockClient: MockSupabaseClient, delay: number = 100) {
  const originalFrom = mockClient.from;
  const originalRpc = mockClient.rpc;

  mockClient.from.mockImplementation((...args) => {
    const result = originalFrom(...args);
    
    // Add delay to all query methods
    Object.keys(result).forEach(key => {
      if (typeof result[key] === 'function') {
        const originalMethod = result[key];
        result[key] = (...methodArgs: any[]) => {
          const methodResult = originalMethod(...methodArgs);
          
          if (methodResult && typeof methodResult.then === 'function') {
            return new Promise(resolve => {
              setTimeout(() => resolve(methodResult), delay);
            });
          }
          
          return methodResult;
        };
      }
    });
    
    return result;
  });

  mockClient.rpc.mockImplementation((...args) => {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(originalRpc(...args));
      }, delay);
    });
  });
}

/**
 * Utility to simulate network failures
 */
export function simulateNetworkFailure(mockClient: MockSupabaseClient, failureRate: number = 0.5) {
  const originalFrom = mockClient.from;
  const originalRpc = mockClient.rpc;

  mockClient.from.mockImplementation((...args) => {
    if (Math.random() < failureRate) {
      return {
        select: () => ({
          eq: () => ({
            single: () => Promise.reject(new Error('Network failure')),
          }),
        }),
      };
    }
    return originalFrom(...args);
  });

  mockClient.rpc.mockImplementation((...args) => {
    if (Math.random() < failureRate) {
      return Promise.reject(new Error('Network failure'));
    }
    return originalRpc(...args);
  });
}