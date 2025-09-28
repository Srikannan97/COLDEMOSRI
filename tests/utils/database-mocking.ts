/**
 * Database Mocking Utilities for Analysis Status Tracking
 *
 * Provides comprehensive database mocking capabilities for testing
 * AI analysis status tracking, user onboarding flow, and related features.
 */

import { jest } from '@jest/globals';

export interface MockAnalysisStatus {
  user_id: string;
  analysis_type: 'astrology' | 'numerology' | 'palmistry' | 'personality';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
  updated_at: string;
  error_message?: string;
  progress?: number;
}

export interface MockPersonalPrediction {
  id: string;
  user_id: string;
  prediction_type: 'astrology' | 'numerology' | 'palmistry' | 'personality';
  prediction_data: any;
  confidence_score: number;
  generated_at: string;
  is_active: boolean;
}

export interface MockUserProfile {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  date_of_birth?: string;
  time_of_birth?: string;
  place_of_birth?: string;
  created_at: string;
  updated_at: string;
}

export interface MockPairCode {
  id: string;
  code: string;
  created_by: string;
  partner_a_id?: string;
  partner_b_id?: string;
  is_active: boolean;
  created_at: string;
  expires_at: string;
}

export class DatabaseMocker {
  private mockData: {
    analysisStatuses: Map<string, MockAnalysisStatus[]>;
    personalPredictions: Map<string, MockPersonalPrediction[]>;
    userProfiles: Map<string, MockUserProfile>;
    pairCodes: Map<string, MockPairCode>;
  };

  private mockSupabase: any;

  constructor() {
    this.mockData = {
      analysisStatuses: new Map(),
      personalPredictions: new Map(),
      userProfiles: new Map(),
      pairCodes: new Map()
    };
    this.initializeMockSupabase();
  }

  /**
   * Initialize mock Supabase client
   */
  private initializeMockSupabase() {
    this.mockSupabase = {
      from: jest.fn((table: string) => {
        switch (table) {
          case 'ai_analysis_status':
            return this.createAnalysisStatusMock();
          case 'personal_predictions':
            return this.createPersonalPredictionsMock();
          case 'user_profiles':
            return this.createUserProfilesMock();
          case 'pair_codes':
            return this.createPairCodesMock();
          default:
            return this.createGenericTableMock();
        }
      }),
      auth: {
        getUser: jest.fn(() => Promise.resolve({
          data: { user: this.createMockUser() },
          error: null
        })),
        signUp: jest.fn(),
        signIn: jest.fn(),
        signOut: jest.fn()
      },
      storage: {
        from: jest.fn(() => ({
          upload: jest.fn(() => Promise.resolve({ data: {}, error: null })),
          download: jest.fn(() => Promise.resolve({ data: new Blob(), error: null }))
        }))
      }
    };
  }

  /**
   * Create mock for ai_analysis_status table
   */
  private createAnalysisStatusMock() {
    return {
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      upsert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      eq: jest.fn((column: string, value: any) => {
        const mockImplementation = async () => {
          if (column === 'user_id') {
            const userStatuses = this.mockData.analysisStatuses.get(value) || [];
            return { data: userStatuses, error: null };
          }
          return { data: [], error: null };
        };

        return {
          ...this.createAnalysisStatusMock(),
          then: (callback: (result: any) => any) => {
            return mockImplementation().then(callback);
          }
        };
      }),
      order: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      then: jest.fn((callback: (result: any) => any) => {
        const data = Array.from(this.mockData.analysisStatuses.values()).flat();
        return Promise.resolve({ data, error: null }).then(callback);
      })
    };
  }

  /**
   * Create mock for personal_predictions table
   */
  private createPersonalPredictionsMock() {
    return {
      select: jest.fn().mockReturnThis(),
      insert: jest.fn((data: Omit<MockPersonalPrediction, 'id'>) => {
        const prediction: MockPersonalPrediction = {
          id: this.generateId(),
          ...data
        };

        const userPredictions = this.mockData.personalPredictions.get(data.user_id) || [];
        userPredictions.push(prediction);
        this.mockData.personalPredictions.set(data.user_id, userPredictions);

        return Promise.resolve({ data: prediction, error: null });
      }),
      eq: jest.fn((column: string, value: any) => {
        const mockImplementation = async () => {
          if (column === 'user_id') {
            const userPredictions = this.mockData.personalPredictions.get(value) || [];
            return { data: userPredictions, error: null };
          }
          return { data: [], error: null };
        };

        return {
          ...this.createPersonalPredictionsMock(),
          then: (callback: (result: any) => any) => {
            return mockImplementation().then(callback);
          }
        };
      }),
      order: jest.fn().mockReturnThis(),
      then: jest.fn((callback: (result: any) => any) => {
        const data = Array.from(this.mockData.personalPredictions.values()).flat();
        return Promise.resolve({ data, error: null }).then(callback);
      })
    };
  }

  /**
   * Create mock for user_profiles table
   */
  private createUserProfilesMock() {
    return {
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      upsert: jest.fn().mockReturnThis(),
      eq: jest.fn((column: string, value: any) => ({
        ...this.createUserProfilesMock(),
        then: (callback: (result: any) => any) => {
          const user = this.mockData.userProfiles.get(value);
          return Promise.resolve({
            data: user ? [user] : [],
            error: null
          }).then(callback);
        }
      })),
      then: jest.fn((callback: (result: any) => any) => {
        const data = Array.from(this.mockData.userProfiles.values());
        return Promise.resolve({ data, error: null }).then(callback);
      })
    };
  }

  /**
   * Create mock for pair_codes table
   */
  private createPairCodesMock() {
    return {
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      eq: jest.fn((column: string, value: any) => ({
        ...this.createPairCodesMock(),
        then: (callback: (result: any) => any) => {
          let result = { data: [], error: null };

          if (column === 'code') {
            const pairCode = Array.from(this.mockData.pairCodes.values())
              .find(pc => pc.code === value);
            result = { data: pairCode ? [pairCode] : [], error: null };
          }

          return Promise.resolve(result).then(callback);
        }
      })),
      then: jest.fn((callback: (result: any) => any) => {
        const data = Array.from(this.mockData.pairCodes.values());
        return Promise.resolve({ data, error: null }).then(callback);
      })
    };
  }

  /**
   * Create generic table mock for unknown tables
   */
  private createGenericTableMock() {
    return {
      select: jest.fn().mockReturnThis(),
      insert: jest.fn(() => Promise.resolve({ data: {}, error: null })),
      update: jest.fn(() => Promise.resolve({ data: {}, error: null })),
      upsert: jest.fn(() => Promise.resolve({ data: {}, error: null })),
      delete: jest.fn(() => Promise.resolve({ data: {}, error: null })),
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      then: jest.fn((callback: (result: any) => any) => {
        return Promise.resolve({ data: [], error: null }).then(callback);
      })
    };
  }

  /**
   * Get mocked Supabase client
   */
  getSupabaseMock() {
    return this.mockSupabase;
  }

  /**
   * Setup initial test data
   */
  setupTestData() {
    // Create test user
    const testUser: MockUserProfile = {
      id: 'test-user-id',
      email: 'test@example.com',
      first_name: 'John',
      last_name: 'Doe',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.mockData.userProfiles.set(testUser.id, testUser);

    // Create test pair code
    const testPairCode: MockPairCode = {
      id: 'pair-code-id',
      code: '78FD4DE7',
      created_by: testUser.id,
      partner_a_id: testUser.id,
      is_active: true,
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    };
    this.mockData.pairCodes.set(testPairCode.id, testPairCode);

    // Create initial analysis statuses
    const analysisTypes: MockAnalysisStatus['analysis_type'][] = ['astrology', 'numerology', 'palmistry', 'personality'];
    const userStatuses: MockAnalysisStatus[] = analysisTypes.map(type => ({
      user_id: testUser.id,
      analysis_type: type,
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));
    this.mockData.analysisStatuses.set(testUser.id, userStatuses);
  }

  /**
   * Create a mock user object
   */
  createMockUser(overrides: Partial<MockUserProfile> = {}) {
    return {
      id: 'test-user-id',
      email: 'test@example.com',
      user_metadata: {
        first_name: 'John',
        last_name: 'Doe',
        ...overrides
      },
      created_at: new Date().toISOString(),
      ...overrides
    };
  }

  /**
   * Add analysis status for user
   */
  addAnalysisStatus(userId: string, status: Omit<MockAnalysisStatus, 'user_id'>) {
    const userStatuses = this.mockData.analysisStatuses.get(userId) || [];
    const fullStatus: MockAnalysisStatus = {
      user_id: userId,
      ...status
    };

    // Update existing status or add new one
    const existingIndex = userStatuses.findIndex(s => s.analysis_type === status.analysis_type);
    if (existingIndex >= 0) {
      userStatuses[existingIndex] = fullStatus;
    } else {
      userStatuses.push(fullStatus);
    }

    this.mockData.analysisStatuses.set(userId, userStatuses);
    return fullStatus;
  }

  /**
   * Add personal prediction for user
   */
  addPersonalPrediction(userId: string, prediction: Omit<MockPersonalPrediction, 'id' | 'user_id'>) {
    const userPredictions = this.mockData.personalPredictions.get(userId) || [];
    const fullPrediction: MockPersonalPrediction = {
      id: this.generateId(),
      user_id: userId,
      ...prediction
    };

    userPredictions.push(fullPrediction);
    this.mockData.personalPredictions.set(userId, userPredictions);
    return fullPrediction;
  }

  /**
   * Update analysis status
   */
  updateAnalysisStatus(
    userId: string,
    analysisType: MockAnalysisStatus['analysis_type'],
    updates: Partial<Omit<MockAnalysisStatus, 'user_id' | 'analysis_type'>>
  ) {
    const userStatuses = this.mockData.analysisStatuses.get(userId) || [];
    const statusIndex = userStatuses.findIndex(s => s.analysis_type === analysisType);

    if (statusIndex >= 0) {
      userStatuses[statusIndex] = {
        ...userStatuses[statusIndex],
        ...updates,
        updated_at: new Date().toISOString()
      };
      this.mockData.analysisStatuses.set(userId, userStatuses);
      return userStatuses[statusIndex];
    }

    return null;
  }

  /**
   * Simulate analysis progression from pending to completed
   */
  simulateAnalysisProgression(
    userId: string,
    analysisType: MockAnalysisStatus['analysis_type'],
    delayMs: number = 1000
  ): Promise<MockAnalysisStatus> {
    return new Promise((resolve) => {
      // Update to processing
      this.updateAnalysisStatus(userId, analysisType, {
        status: 'processing',
        progress: 0
      });

      // Simulate progress updates
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress += Math.random() * 20 + 10; // 10-30% increments
        progress = Math.min(progress, 95);

        this.updateAnalysisStatus(userId, analysisType, {
          status: 'processing',
          progress
        });
      }, delayMs / 10);

      // Complete after delay
      setTimeout(() => {
        clearInterval(progressInterval);

        const completedStatus = this.updateAnalysisStatus(userId, analysisType, {
          status: 'completed',
          progress: 100
        });

        // Also add prediction result
        this.addPersonalPrediction(userId, {
          prediction_type: analysisType,
          prediction_data: this.generateMockAnalysisResult(analysisType),
          confidence_score: 0.85,
          generated_at: new Date().toISOString(),
          is_active: true
        });

        resolve(completedStatus!);
      }, delayMs);
    });
  }

  /**
   * Simulate analysis failure
   */
  simulateAnalysisFailure(
    userId: string,
    analysisType: MockAnalysisStatus['analysis_type'],
    errorMessage: string = 'Analysis failed'
  ) {
    return this.updateAnalysisStatus(userId, analysisType, {
      status: 'failed',
      error_message: errorMessage
    });
  }

  /**
   * Generate mock analysis results
   */
  private generateMockAnalysisResult(analysisType: MockAnalysisStatus['analysis_type']) {
    const mockResults = {
      astrology: {
        sign: 'Taurus',
        ascendant: 'Leo',
        moon_sign: 'Cancer',
        personality_traits: ['Stable', 'Loyal', 'Practical'],
        love_compatibility: ['Virgo', 'Capricorn', 'Cancer'],
        challenges: ['Stubbornness', 'Possessiveness'],
        guidance: 'Focus on emotional openness and flexibility in relationships.'
      },
      numerology: {
        life_path: 7,
        expression: 3,
        soul_urge: 5,
        personality: 8,
        compatibility_numbers: [1, 3, 5, 7],
        strengths: ['Intuitive', 'Analytical', 'Creative'],
        challenges: ['Overthinking', 'Isolation'],
        guidance: 'Balance your spiritual nature with practical relationship skills.'
      },
      palmistry: {
        hand_type: 'Earth',
        heart_line: 'Deep and curved',
        head_line: 'Clear and straight',
        life_line: 'Strong and unbroken',
        relationship_potential: 'High',
        communication_style: 'Direct and honest',
        guidance: 'Your practical nature serves you well in long-term relationships.'
      },
      personality: {
        type: 'ISFJ',
        dimensions: {
          extraversion: 30,
          agreeableness: 85,
          conscientiousness: 90,
          neuroticism: 40,
          openness: 70
        },
        relationship_style: 'Supportive and caring',
        communication_preference: 'Gentle and considerate',
        guidance: 'Your caring nature is a strength - remember to also care for yourself.'
      }
    };

    return mockResults[analysisType] || { summary: `Mock ${analysisType} result` };
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return 'mock_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Clear all mock data
   */
  clearAllData() {
    this.mockData.analysisStatuses.clear();
    this.mockData.personalPredictions.clear();
    this.mockData.userProfiles.clear();
    this.mockData.pairCodes.clear();
  }

  /**
   * Get all mock data for debugging
   */
  getAllMockData() {
    return {
      analysisStatuses: Object.fromEntries(this.mockData.analysisStatuses),
      personalPredictions: Object.fromEntries(this.mockData.personalPredictions),
      userProfiles: Object.fromEntries(this.mockData.userProfiles),
      pairCodes: Object.fromEntries(this.mockData.pairCodes)
    };
  }

  /**
   * Setup realistic test scenarios
   */
  setupRealisticScenarios() {
    this.setupTestData();

    const userId = 'test-user-id';

    // Scenario 1: Fresh user with no analyses
    // (Already covered by setupTestData)

    // Scenario 2: User with one completed analysis
    this.addAnalysisStatus(userId, {
      analysis_type: 'astrology',
      status: 'completed',
      created_at: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
      updated_at: new Date(Date.now() - 1800000).toISOString(), // 30 minutes ago
      progress: 100
    });

    this.addPersonalPrediction(userId, {
      prediction_type: 'astrology',
      prediction_data: this.generateMockAnalysisResult('astrology'),
      confidence_score: 0.92,
      generated_at: new Date(Date.now() - 1800000).toISOString(),
      is_active: true
    });

    // Scenario 3: User with one running analysis
    this.addAnalysisStatus(userId, {
      analysis_type: 'numerology',
      status: 'processing',
      created_at: new Date(Date.now() - 600000).toISOString(), // 10 minutes ago
      updated_at: new Date().toISOString(),
      progress: 65
    });

    // Scenario 4: User with one failed analysis
    this.addAnalysisStatus(userId, {
      analysis_type: 'palmistry',
      status: 'failed',
      created_at: new Date(Date.now() - 1200000).toISOString(), // 20 minutes ago
      updated_at: new Date(Date.now() - 900000).toISOString(), // 15 minutes ago
      error_message: 'Image processing failed - please try again with clearer photos'
    });
  }

  /**
   * Create network error simulation
   */
  simulateNetworkErrors() {
    const errorMock = {
      from: jest.fn(() => ({
        select: jest.fn(() => Promise.reject(new Error('Network error'))),
        insert: jest.fn(() => Promise.reject(new Error('Database connection failed'))),
        update: jest.fn(() => Promise.reject(new Error('Update operation timed out'))),
        upsert: jest.fn(() => Promise.reject(new Error('Server temporarily unavailable')))
      }))
    };

    return errorMock;
  }

  /**
   * Create slow response simulation
   */
  createSlowResponseMock(delayMs: number = 2000) {
    const slowMock = {
      from: jest.fn((table: string) => {
        const delay = (result: any) =>
          new Promise(resolve => setTimeout(() => resolve(result), delayMs));

        switch (table) {
          case 'ai_analysis_status':
            return {
              select: jest.fn().mockReturnThis(),
              eq: jest.fn(() => ({
                then: (callback: any) => delay({ data: [], error: null }).then(callback)
              })),
              then: (callback: any) => delay({ data: [], error: null }).then(callback)
            };
          default:
            return this.createGenericTableMock();
        }
      })
    };

    return slowMock;
  }
}

/**
 * Global database mocker instance for tests
 */
export const globalDatabaseMocker = new DatabaseMocker();

/**
 * Jest setup function for database mocking
 */
export function setupDatabaseMocking() {
  const mocker = new DatabaseMocker();
  mocker.setupTestData();

  // Mock the Supabase module
  jest.mock('../../../src/lib/supabase', () => ({
    supabase: mocker.getSupabaseMock()
  }));

  return mocker;
}

/**
 * Test utilities for database operations
 */
export class DatabaseTestUtils {
  constructor(private mocker: DatabaseMocker) {}

  /**
   * Wait for analysis status to change
   */
  async waitForStatusChange(
    userId: string,
    analysisType: MockAnalysisStatus['analysis_type'],
    expectedStatus: MockAnalysisStatus['status'],
    timeout: number = 5000
  ): Promise<MockAnalysisStatus> {
    const startTime = Date.now();

    return new Promise((resolve, reject) => {
      const checkStatus = () => {
        const userStatuses = this.mocker.getAllMockData().analysisStatuses[userId] || [];
        const status = userStatuses.find(s => s.analysis_type === analysisType);

        if (status && status.status === expectedStatus) {
          resolve(status);
        } else if (Date.now() - startTime > timeout) {
          reject(new Error(`Timeout waiting for ${analysisType} status to become ${expectedStatus}`));
        } else {
          setTimeout(checkStatus, 100);
        }
      };

      checkStatus();
    });
  }

  /**
   * Create test user with specific profile
   */
  createTestUser(overrides: Partial<MockUserProfile> = {}): MockUserProfile {
    const user: MockUserProfile = {
      id: this.mocker['generateId'](),
      email: 'testuser@example.com',
      first_name: 'Test',
      last_name: 'User',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...overrides
    };

    this.mocker['mockData'].userProfiles.set(user.id, user);
    return user;
  }

  /**
   * Create realistic analysis journey
   */
  async simulateRealisticAnalysisJourney(userId: string) {
    // Start with astrology (takes longer)
    const astrologyPromise = this.mocker.simulateAnalysisProgression(userId, 'astrology', 3000);

    // Start numerology shortly after
    setTimeout(() => {
      this.mocker.simulateAnalysisProgression(userId, 'numerology', 2000);
    }, 500);

    // Wait for astrology to complete
    await astrologyPromise;

    // Start palmistry (user-initiated)
    setTimeout(() => {
      this.mocker.simulateAnalysisProgression(userId, 'palmistry', 2500);
    }, 1000);

    return {
      astrology: await this.waitForStatusChange(userId, 'astrology', 'completed'),
      numerology: await this.waitForStatusChange(userId, 'numerology', 'completed', 7000),
      palmistry: await this.waitForStatusChange(userId, 'palmistry', 'completed', 10000)
    };
  }

  /**
   * Verify database state
   */
  verifyDatabaseState(expectedState: {
    userId: string;
    expectedStatuses: Partial<Record<MockAnalysisStatus['analysis_type'], MockAnalysisStatus['status']>>;
    expectedPredictions: MockAnalysisStatus['analysis_type'][];
  }) {
    const mockData = this.mocker.getAllMockData();
    const userStatuses = mockData.analysisStatuses[expectedState.userId] || [];
    const userPredictions = mockData.personalPredictions[expectedState.userId] || [];

    // Verify statuses
    Object.entries(expectedState.expectedStatuses).forEach(([type, status]) => {
      const actualStatus = userStatuses.find(s => s.analysis_type === type as MockAnalysisStatus['analysis_type']);
      expect(actualStatus?.status).toBe(status);
    });

    // Verify predictions
    expectedState.expectedPredictions.forEach(type => {
      const prediction = userPredictions.find(p => p.prediction_type === type);
      expect(prediction).toBeDefined();
      expect(prediction?.is_active).toBe(true);
    });

    return {
      statuses: userStatuses,
      predictions: userPredictions
    };
  }
}

/**
 * Helper function to create database test environment
 */
export function createDatabaseTestEnvironment() {
  const mocker = new DatabaseMocker();
  const utils = new DatabaseTestUtils(mocker);

  // Setup realistic test data
  mocker.setupRealisticScenarios();

  return {
    mocker,
    utils,
    supabaseMock: mocker.getSupabaseMock(),
    cleanup: () => mocker.clearAllData()
  };
}