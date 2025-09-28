/**
 * AI Analysis Status Simulation Utilities
 *
 * Provides utilities for simulating AI analysis status changes, background processing,
 * and real-time status updates for testing the enhanced user onboarding flow.
 */

export interface AnalysisStatus {
  type: 'astrology' | 'numerology' | 'palmistry' | 'personality';
  status: 'available' | 'running' | 'completed' | 'failed';
  progress?: number;
  results?: any;
  error?: string;
  timestamp?: Date;
}

export interface AnalysisSimulationConfig {
  /** Duration for running status in milliseconds */
  runningDuration: number;
  /** Probability of success (0-1) */
  successProbability: number;
  /** Whether to include progress updates */
  includeProgress: boolean;
  /** Interval for progress updates */
  progressUpdateInterval: number;
}

export class AIAnalysisSimulator {
  private listeners: Map<string, ((status: AnalysisStatus) => void)[]> = new Map();
  private currentStatuses: Map<string, AnalysisStatus> = new Map();
  private timers: Map<string, NodeJS.Timeout> = new Map();

  constructor() {
    this.initializeStatuses();
  }

  /**
   * Initialize default statuses for all analysis types
   */
  private initializeStatuses(): void {
    const analysisTypes: AnalysisStatus['type'][] = ['astrology', 'numerology', 'palmistry', 'personality'];

    analysisTypes.forEach(type => {
      this.currentStatuses.set(type, {
        type,
        status: 'available',
        timestamp: new Date()
      });
    });
  }

  /**
   * Add a listener for status changes
   */
  onStatusChange(analysisType: string, callback: (status: AnalysisStatus) => void): void {
    if (!this.listeners.has(analysisType)) {
      this.listeners.set(analysisType, []);
    }
    this.listeners.get(analysisType)!.push(callback);
  }

  /**
   * Remove a listener for status changes
   */
  removeListener(analysisType: string, callback: (status: AnalysisStatus) => void): void {
    const listeners = this.listeners.get(analysisType);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  /**
   * Get current status for an analysis type
   */
  getStatus(analysisType: string): AnalysisStatus | undefined {
    return this.currentStatuses.get(analysisType);
  }

  /**
   * Get all current statuses
   */
  getAllStatuses(): Map<string, AnalysisStatus> {
    return new Map(this.currentStatuses);
  }

  /**
   * Start an analysis simulation
   */
  startAnalysis(
    analysisType: AnalysisStatus['type'],
    config: Partial<AnalysisSimulationConfig> = {}
  ): Promise<AnalysisStatus> {
    const defaultConfig: AnalysisSimulationConfig = {
      runningDuration: 5000,
      successProbability: 0.9,
      includeProgress: true,
      progressUpdateInterval: 500
    };

    const finalConfig = { ...defaultConfig, ...config };

    return new Promise((resolve, reject) => {
      // Clear any existing timer
      this.clearTimer(analysisType);

      // Update to running status
      this.updateStatus(analysisType, {
        type: analysisType,
        status: 'running',
        progress: 0,
        timestamp: new Date()
      });

      // Set up progress updates if enabled
      if (finalConfig.includeProgress) {
        this.startProgressUpdates(analysisType, finalConfig);
      }

      // Set completion timer
      const timer = setTimeout(() => {
        const success = Math.random() < finalConfig.successProbability;

        if (success) {
          const results = this.generateMockResults(analysisType);
          this.updateStatus(analysisType, {
            type: analysisType,
            status: 'completed',
            progress: 100,
            results,
            timestamp: new Date()
          });
          resolve(this.currentStatuses.get(analysisType)!);
        } else {
          const error = `Analysis failed for ${analysisType}`;
          this.updateStatus(analysisType, {
            type: analysisType,
            status: 'failed',
            error,
            timestamp: new Date()
          });
          reject(new Error(error));
        }

        this.clearTimer(analysisType);
      }, finalConfig.runningDuration);

      this.timers.set(analysisType, timer);
    });
  }

  /**
   * Cancel a running analysis
   */
  cancelAnalysis(analysisType: string): void {
    this.clearTimer(analysisType);

    this.updateStatus(analysisType, {
      type: analysisType as AnalysisStatus['type'],
      status: 'available',
      timestamp: new Date()
    });
  }

  /**
   * Manually update analysis status
   */
  updateStatus(analysisType: string, status: AnalysisStatus): void {
    this.currentStatuses.set(analysisType, status);
    this.notifyListeners(analysisType, status);
  }

  /**
   * Reset all analyses to available status
   */
  resetAll(): void {
    this.clearAllTimers();
    this.initializeStatuses();

    this.currentStatuses.forEach((status, type) => {
      this.notifyListeners(type, status);
    });
  }

  /**
   * Simulate batch analysis start (multiple analyses at once)
   */
  startBatchAnalysis(
    analysisTypes: AnalysisStatus['type'][],
    config: Partial<AnalysisSimulationConfig> = {}
  ): Promise<AnalysisStatus[]> {
    const promises = analysisTypes.map(type => this.startAnalysis(type, config));
    return Promise.all(promises);
  }

  /**
   * Simulate analysis failure
   */
  simulateFailure(analysisType: AnalysisStatus['type'], errorMessage?: string): void {
    this.clearTimer(analysisType);

    this.updateStatus(analysisType, {
      type: analysisType,
      status: 'failed',
      error: errorMessage || `Simulated failure for ${analysisType}`,
      timestamp: new Date()
    });
  }

  /**
   * Simulate real-time status updates during analysis
   */
  private startProgressUpdates(analysisType: string, config: AnalysisSimulationConfig): void {
    let progress = 0;
    const maxProgress = 95; // Don't reach 100% until completion
    const increment = Math.random() * 10 + 5; // 5-15% increments

    const progressTimer = setInterval(() => {
      progress = Math.min(progress + increment, maxProgress);

      const currentStatus = this.currentStatuses.get(analysisType);
      if (currentStatus && currentStatus.status === 'running') {
        this.updateStatus(analysisType, {
          ...currentStatus,
          progress,
          timestamp: new Date()
        });
      } else {
        clearInterval(progressTimer);
      }
    }, config.progressUpdateInterval);

    // Store timer for cleanup
    const existingTimer = this.timers.get(analysisType);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }
  }

  /**
   * Generate mock results for different analysis types
   */
  private generateMockResults(analysisType: AnalysisStatus['type']): any {
    const mockResults = {
      astrology: {
        sign: 'Taurus',
        planet: 'Venus',
        summary: 'You have a strong connection to earth elements and value stability in relationships.',
        compatibility: ['Cancer', 'Virgo', 'Capricorn'],
        strengths: ['Loyalty', 'Stability', 'Sensuality'],
        challenges: ['Stubbornness', 'Possessiveness'],
        guidance: 'Focus on communication and emotional openness for better relationships.'
      },
      numerology: {
        lifePathNumber: 7,
        expressionNumber: 3,
        soulUrgeNumber: 5,
        personalityNumber: 8,
        summary: 'Your numbers indicate a spiritual and analytical nature with strong creative expression.',
        compatibility: [1, 3, 5],
        strengths: ['Intuition', 'Analysis', 'Creativity'],
        challenges: ['Overthinking', 'Isolation'],
        guidance: 'Trust your intuition while staying grounded in practical relationships.'
      },
      palmistry: {
        handType: 'Square',
        dominantLine: 'Heart',
        summary: 'Your palm shows strong emotional intelligence and practical approach to love.',
        heartLine: 'Deep and curved, indicating emotional depth and romanticism',
        headLine: 'Clear and straight, showing logical thinking',
        lifeLine: 'Strong and unbroken, indicating vitality',
        guidance: 'Balance your emotional and logical sides for relationship harmony.'
      },
      personality: {
        type: 'ISFJ',
        traits: ['Introverted', 'Sensing', 'Feeling', 'Judging'],
        summary: 'You are a caring and supportive partner who values harmony and stability.',
        strengths: ['Empathy', 'Reliability', 'Dedication'],
        challenges: ['Avoiding conflict', 'Self-neglect'],
        compatibility: ['ESFP', 'ESTP', 'ISFP'],
        guidance: 'Practice setting boundaries while maintaining your caring nature.'
      }
    };

    return mockResults[analysisType] || { summary: `Mock ${analysisType} analysis results` };
  }

  /**
   * Notify all listeners of status changes
   */
  private notifyListeners(analysisType: string, status: AnalysisStatus): void {
    const listeners = this.listeners.get(analysisType);
    if (listeners) {
      listeners.forEach(callback => callback(status));
    }
  }

  /**
   * Clear timer for specific analysis type
   */
  private clearTimer(analysisType: string): void {
    const timer = this.timers.get(analysisType);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(analysisType);
    }
  }

  /**
   * Clear all timers
   */
  private clearAllTimers(): void {
    this.timers.forEach(timer => clearTimeout(timer));
    this.timers.clear();
  }

  /**
   * Clean up resources
   */
  destroy(): void {
    this.clearAllTimers();
    this.listeners.clear();
    this.currentStatuses.clear();
  }
}

/**
 * Global simulation instance for testing
 */
export const globalSimulator = new AIAnalysisSimulator();

/**
 * Test utilities for mocking analysis service
 */
export class AnalysisServiceMock {
  private simulator: AIAnalysisSimulator;

  constructor(simulator?: AIAnalysisSimulator) {
    this.simulator = simulator || new AIAnalysisSimulator();
  }

  /**
   * Mock the AI analysis service for testing
   */
  mockAnalysisService() {
    const mockService = {
      startAstrologyAnalysis: jest.fn((data: any) =>
        this.simulator.startAnalysis('astrology', { runningDuration: 2000 })
      ),
      startNumerologyAnalysis: jest.fn((userId: string, data: any) =>
        this.simulator.startAnalysis('numerology', { runningDuration: 1500 })
      ),
      startPalmistryAnalysis: jest.fn((userId: string, data: any) =>
        this.simulator.startAnalysis('palmistry', { runningDuration: 3000 })
      ),
      getAnalysisStatus: jest.fn((userId: string) => {
        const statuses: Record<string, any> = {};
        this.simulator.getAllStatuses().forEach((status, type) => {
          statuses[type] = {
            type: status.type,
            status: status.status,
            progress: status.progress
          };
        });
        return Promise.resolve(statuses);
      }),
      getAnalysisResults: jest.fn((userId: string) => {
        const results: Record<string, any> = {};
        this.simulator.getAllStatuses().forEach((status, type) => {
          if (status.status === 'completed' && status.results) {
            results[type] = {
              data: status.results,
              generated_at: status.timestamp,
              confidence_score: 0.85
            };
          }
        });
        return Promise.resolve(results);
      })
    };

    return mockService;
  }

  /**
   * Setup browser environment for simulation
   */
  setupBrowserMocks() {
    // Mock localStorage for status persistence
    const localStorageMock = {
      getItem: jest.fn((key: string) => {
        const statuses = this.simulator.getAllStatuses();
        return JSON.stringify(Object.fromEntries(statuses));
      }),
      setItem: jest.fn(),
      removeItem: jest.fn(),
      clear: jest.fn()
    };

    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock
    });

    // Mock custom events for real-time updates
    const originalDispatchEvent = window.dispatchEvent;
    window.dispatchEvent = jest.fn((event: Event) => {
      if (event.type === 'analysisStatusUpdate') {
        const customEvent = event as CustomEvent;
        const { type, status, results } = customEvent.detail;

        this.simulator.updateStatus(type, {
          type,
          status,
          results,
          timestamp: new Date()
        });
      }
      return originalDispatchEvent.call(window, event);
    });

    return { localStorageMock };
  }

  /**
   * Simulate analysis completion with delay
   */
  async simulateAnalysisWithDelay(
    analysisType: AnalysisStatus['type'],
    delay: number = 1000
  ): Promise<AnalysisStatus> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const results = this.simulator.generateMockResults(analysisType);
        const status: AnalysisStatus = {
          type: analysisType,
          status: 'completed',
          progress: 100,
          results,
          timestamp: new Date()
        };
        this.simulator.updateStatus(analysisType, status);
        resolve(status);
      }, delay);
    });
  }

  /**
   * Get simulator instance
   */
  getSimulator(): AIAnalysisSimulator {
    return this.simulator;
  }
}

/**
 * Helper function to create simulation config for testing
 */
export function createSimulationConfig(overrides: Partial<AnalysisSimulationConfig> = {}): AnalysisSimulationConfig {
  return {
    runningDuration: 2000,
    successProbability: 1.0, // Always succeed in tests
    includeProgress: true,
    progressUpdateInterval: 200,
    ...overrides
  };
}

/**
 * Helper function to wait for analysis completion
 */
export function waitForAnalysisCompletion(
  simulator: AIAnalysisSimulator,
  analysisType: string,
  timeout: number = 10000
): Promise<AnalysisStatus> {
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(new Error(`Timeout waiting for ${analysisType} completion`));
    }, timeout);

    const handleStatusChange = (status: AnalysisStatus) => {
      if (status.status === 'completed' || status.status === 'failed') {
        clearTimeout(timeoutId);
        simulator.removeListener(analysisType, handleStatusChange);
        if (status.status === 'completed') {
          resolve(status);
        } else {
          reject(new Error(status.error || 'Analysis failed'));
        }
      }
    };

    simulator.onStatusChange(analysisType, handleStatusChange);
  });
}

/**
 * Helper function for Playwright tests to inject simulation
 */
export function injectSimulationIntoPage() {
  return `
    window.analysisSimulator = {
      statuses: {
        astrology: { type: 'astrology', status: 'available' },
        numerology: { type: 'numerology', status: 'available' },
        palmistry: { type: 'palmistry', status: 'available' },
        personality: { type: 'personality', status: 'available' }
      },

      updateStatus: function(type, status) {
        this.statuses[type] = { type, status, timestamp: new Date() };
        const event = new CustomEvent('analysisStatusUpdate', {
          detail: { type, status }
        });
        window.dispatchEvent(event);
      },

      startAnalysis: function(type, config = {}) {
        this.updateStatus(type, 'running');

        const duration = config.duration || 2000;
        setTimeout(() => {
          const success = config.successProbability !== undefined ?
            Math.random() < config.successProbability : true;

          if (success) {
            this.updateStatus(type, 'completed');
          } else {
            this.updateStatus(type, 'failed');
          }
        }, duration);
      },

      reset: function() {
        Object.keys(this.statuses).forEach(type => {
          this.statuses[type] = { type, status: 'available' };
        });
      }
    };
  `;
}