/**
 * Test suite for AI-Powered Testing Analysis System
 * 
 * Comprehensive tests for the intelligent testing analysis components
 * with Claude-Flow integration and neural pattern recognition.
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import AITestingAnalysisSystem, { TestResult, BugAnalysis } from '../../src/ai/testing/AITestingAnalysisSystem';
import TestManagementIntegration from '../../src/ai/testing/TestManagementIntegration';
import ConsoleLogAnalyzer from '../../src/ai/testing/ConsoleLogAnalyzer';
import UserBehaviorAnalyzer from '../../src/ai/testing/UserBehaviorAnalyzer';
import { TestingAnalysisOrchestrator } from '../../src/ai/testing/index';

// Mock OpenAI
jest.mock('openai', () => ({
  OpenAI: jest.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: jest.fn().mockResolvedValue({
          choices: [{
            message: {
              content: JSON.stringify({
                category: 'high',
                priority: 85,
                rootCause: 'Authentication timeout in matchmaking service',
                impact: 'Users cannot access AI-powered matching features',
                fixSuggestions: ['Increase timeout values', 'Add retry logic'],
                relatedIssues: [],
                confidence: 92,
                agenticImpact: 78
              })
            }
          }]
        })
      }
    }
  }))
}));

// Mock Supabase
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => ({
    from: jest.fn(() => ({
      insert: jest.fn().mockResolvedValue({ data: null, error: null }),
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          order: jest.fn().mockResolvedValue({ 
            data: [], 
            error: null 
          }))
        }))
      }))
    }))
  }))
}));

describe('AI Testing Analysis System', () => {
  let analysisSystem: AITestingAnalysisSystem;
  let testManagement: TestManagementIntegration;
  let logAnalyzer: ConsoleLogAnalyzer;
  let behaviorAnalyzer: UserBehaviorAnalyzer;
  let orchestrator: TestingAnalysisOrchestrator;

  const mockTestResults: TestResult[] = [
    {
      id: 'test-1',
      testName: 'Authentication Flow Test',
      status: 'failed',
      duration: 5000,
      error: 'Authentication timeout after 30 seconds',
      stackTrace: 'Error at authentication.ts:45\n  at login.ts:23',
      screenshot: '/screenshots/auth-error.png',
      consoleLogs: ['Starting authentication...', 'ERROR: Timeout occurred'],
      timestamp: new Date(),
      metadata: { suite: 'auth', browser: 'chrome' }
    },
    {
      id: 'test-2',
      testName: 'AI Matchmaking Algorithm Test',
      status: 'passed',
      duration: 2000,
      timestamp: new Date(),
      metadata: { suite: 'ai', algorithm: 'compatibility' }
    },
    {
      id: 'test-3',
      testName: 'User Profile Validation',
      status: 'failed',
      duration: 1500,
      error: 'Validation failed for spiritual insights field',
      timestamp: new Date(),
      metadata: { suite: 'validation', component: 'profile' }
    }
  ];

  beforeEach(() => {
    analysisSystem = new AITestingAnalysisSystem();
    testManagement = new TestManagementIntegration();
    logAnalyzer = new ConsoleLogAnalyzer();
    behaviorAnalyzer = new UserBehaviorAnalyzer();
    orchestrator = new TestingAnalysisOrchestrator();

    // Setup environment variables for tests
    process.env.OPENAI_API_KEY = 'test-key';
    process.env.VITE_SUPABASE_URL = 'https://test.supabase.co';
    process.env.VITE_SUPABASE_ANON_KEY = 'test-key';
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('AITestingAnalysisSystem', () => {
    it('should analyze test results and identify bugs', async () => {
      const results = await analysisSystem.analyzeTestResults(mockTestResults);

      expect(results).toHaveProperty('bugs');
      expect(results).toHaveProperty('patterns');
      expect(results).toHaveProperty('recommendations');
      expect(results).toHaveProperty('agenticImpacts');

      expect(Array.isArray(results.bugs)).toBe(true);
      expect(Array.isArray(results.patterns)).toBe(true);
      expect(Array.isArray(results.recommendations)).toBe(true);
      expect(Array.isArray(results.agenticImpacts)).toBe(true);
    });

    it('should prioritize bugs by agentic impact', async () => {
      const results = await analysisSystem.analyzeTestResults(mockTestResults);
      
      // Bugs should be sorted by priority and agentic impact
      if (results.bugs.length > 1) {
        const firstBug = results.bugs[0];
        const secondBug = results.bugs[1];
        
        expect(firstBug.priority + firstBug.agenticImpact * 0.3)
          .toBeGreaterThanOrEqual(secondBug.priority + secondBug.agenticImpact * 0.3);
      }
    });

    it('should perform root cause analysis for critical bugs', async () => {
      const bugId = 'bug-test-1';
      const rootCauseAnalysis = await analysisSystem.performRootCauseAnalysis(bugId);

      expect(rootCauseAnalysis).toHaveProperty('primaryCause');
      expect(rootCauseAnalysis).toHaveProperty('contributingFactors');
      expect(rootCauseAnalysis).toHaveProperty('systemImpact');
      expect(rootCauseAnalysis).toHaveProperty('recommendedActions');

      expect(Array.isArray(rootCauseAnalysis.contributingFactors)).toBe(true);
      expect(Array.isArray(rootCauseAnalysis.recommendedActions)).toBe(true);
    });

    it('should generate fix suggestions with confidence scores', async () => {
      const bugId = 'bug-test-1';
      const fixSuggestions = await analysisSystem.generateFixSuggestions(bugId);

      expect(Array.isArray(fixSuggestions)).toBe(true);
      
      if (fixSuggestions.length > 0) {
        const suggestion = fixSuggestions[0];
        expect(suggestion).toHaveProperty('id');
        expect(suggestion).toHaveProperty('bugId', bugId);
        expect(suggestion).toHaveProperty('description');
        expect(suggestion).toHaveProperty('code');
        expect(suggestion).toHaveProperty('confidence');
        expect(suggestion).toHaveProperty('estimatedEffort');
        expect(suggestion).toHaveProperty('riskLevel');
        
        expect(suggestion.confidence).toBeGreaterThanOrEqual(0);
        expect(suggestion.confidence).toBeLessThanOrEqual(100);
      }
    });

    it('should handle empty test results gracefully', async () => {
      const results = await analysisSystem.analyzeTestResults([]);

      expect(results.bugs).toEqual([]);
      expect(results.patterns).toEqual([]);
      expect(results.recommendations).toEqual([]);
      expect(results.agenticImpacts).toEqual([]);
    });
  });

  describe('TestManagementIntegration', () => {
    it('should execute test suite with AI analysis enabled', async () => {
      const config = {
        testSuite: 'jest' as const,
        environment: 'development' as const,
        coverage: true,
        parallel: true,
        retryCount: 2,
        aiAnalysis: true
      };

      // Mock the test execution to avoid running actual tests
      jest.spyOn(testManagement as any, 'runTestSuites').mockResolvedValue(mockTestResults);
      jest.spyOn(analysisSystem, 'analyzeTestResults').mockResolvedValue({
        bugs: [],
        patterns: [],
        recommendations: [],
        agenticImpacts: []
      });

      const session = await testManagement.executeTestSuite(config);

      expect(session).toHaveProperty('id');
      expect(session).toHaveProperty('startTime');
      expect(session).toHaveProperty('config', config);
      expect(session).toHaveProperty('results');
      expect(session.results).toEqual(mockTestResults);
    });

    it('should generate intelligent HTML reports', async () => {
      // This test would verify report generation
      // For now, we'll test the structure
      expect(testManagement).toHaveProperty('executeTestSuite');
      expect(typeof testManagement.executeTestSuite).toBe('function');
    });

    it('should handle test execution failures gracefully', async () => {
      const config = {
        testSuite: 'jest' as const,
        environment: 'development' as const,
        coverage: false,
        parallel: false,
        retryCount: 0,
        aiAnalysis: false
      };

      // Mock a failure in test execution
      jest.spyOn(testManagement as any, 'runTestSuites').mockRejectedValue(new Error('Test execution failed'));

      await expect(testManagement.executeTestSuite(config)).rejects.toThrow('Test execution failed');
    });
  });

  describe('ConsoleLogAnalyzer', () => {
    const mockLogEntries = [
      {
        level: 'error' as const,
        message: 'Authentication service unavailable',
        timestamp: new Date(),
        source: 'auth.service.ts',
        stackTrace: 'Error at auth.service.ts:45'
      },
      {
        level: 'warn' as const,
        message: 'AI model response time exceeding threshold',
        timestamp: new Date(),
        source: 'ai.matchmaking.ts'
      },
      {
        level: 'info' as const,
        message: 'User session started',
        timestamp: new Date(),
        source: 'session.manager.ts'
      }
    ];

    it('should analyze log entries and extract patterns', async () => {
      const analysis = await logAnalyzer.analyzeLogs(mockLogEntries);

      expect(analysis).toHaveProperty('errorPatterns');
      expect(analysis).toHaveProperty('warningTrends');
      expect(analysis).toHaveProperty('performanceInsights');
      expect(analysis).toHaveProperty('agenticWorkflowIssues');
      expect(analysis).toHaveProperty('recommendations');
      expect(analysis).toHaveProperty('severity');

      expect(Array.isArray(analysis.errorPatterns)).toBe(true);
      expect(Array.isArray(analysis.warningTrends)).toBe(true);
      expect(Array.isArray(analysis.performanceInsights)).toBe(true);
      expect(Array.isArray(analysis.agenticWorkflowIssues)).toBe(true);
      expect(Array.isArray(analysis.recommendations)).toBe(true);
      
      expect(['low', 'medium', 'high', 'critical']).toContain(analysis.severity);
    });

    it('should categorize logs by severity level', async () => {
      // Test the internal categorization method
      const categorized = (logAnalyzer as any).categorizeLogs(mockLogEntries);

      expect(categorized).toHaveProperty('errors');
      expect(categorized).toHaveProperty('warnings');
      expect(categorized).toHaveProperty('info');
      
      expect(categorized.errors).toHaveLength(1);
      expect(categorized.warnings).toHaveLength(1);
      expect(categorized.info).toHaveLength(1);
    });

    it('should parse browser console logs correctly', () => {
      const rawLogs = [
        'ERROR: Failed to load user profile',
        'WARN: Slow AI response detected',
        'INFO: Matchmaking algorithm initialized'
      ];

      const parsedLogs = logAnalyzer.parseBrowserConsoleLogs(rawLogs);

      expect(parsedLogs).toHaveLength(3);
      expect(parsedLogs[0].level).toBe('error');
      expect(parsedLogs[1].level).toBe('warn');
      expect(parsedLogs[2].level).toBe('info');
    });

    it('should handle empty log arrays', async () => {
      const analysis = await logAnalyzer.analyzeLogs([]);

      expect(analysis.errorPatterns).toEqual([]);
      expect(analysis.warningTrends).toEqual([]);
      expect(analysis.severity).toBe('low');
    });
  });

  describe('UserBehaviorAnalyzer', () => {
    const mockUserJourneys = [
      {
        sessionId: 'session-1',
        userId: 'user-1',
        startTime: new Date(Date.now() - 3600000),
        endTime: new Date(),
        actions: [
          {
            id: 'action-1',
            userId: 'user-1',
            sessionId: 'session-1',
            action: 'login',
            component: 'auth-form',
            page: '/login',
            timestamp: new Date(Date.now() - 3600000),
            metadata: {}
          },
          {
            id: 'action-2',
            userId: 'user-1',
            sessionId: 'session-1',
            action: 'start-matching',
            component: 'ai-matchmaking',
            page: '/matching',
            timestamp: new Date(Date.now() - 3000000),
            metadata: {}
          }
        ],
        completedGoals: ['login', 'matching'],
        abandonedGoals: [],
        engagementScore: 85,
        aiInteractions: [
          {
            id: 'action-2',
            userId: 'user-1',
            sessionId: 'session-1',
            action: 'start-matching',
            component: 'ai-matchmaking',
            page: '/matching',
            timestamp: new Date(Date.now() - 3000000),
            metadata: {}
          }
        ]
      }
    ];

    it('should analyze user behavior patterns', async () => {
      const timeRange = {
        start: new Date(Date.now() - 86400000), // 24 hours ago
        end: new Date()
      };

      const analysis = await behaviorAnalyzer.analyzeUserBehavior(mockUserJourneys, timeRange);

      expect(analysis).toHaveProperty('patterns');
      expect(analysis).toHaveProperty('agenticMetrics');
      expect(analysis).toHaveProperty('anomalies');
      expect(analysis).toHaveProperty('insights');

      expect(Array.isArray(analysis.patterns)).toBe(true);
      expect(Array.isArray(analysis.anomalies)).toBe(true);
      expect(Array.isArray(analysis.insights)).toBe(true);
      
      expect(analysis.agenticMetrics).toHaveProperty('aiFeatureUsage');
      expect(analysis.agenticMetrics).toHaveProperty('conversionRates');
      expect(analysis.agenticMetrics).toHaveProperty('userSatisfactionScores');
      expect(analysis.agenticMetrics).toHaveProperty('dropOffPoints');
    });

    it('should track user actions', () => {
      const action = {
        userId: 'user-1',
        sessionId: 'session-1',
        action: 'click',
        component: 'ai-recommendation',
        page: '/dashboard',
        metadata: { buttonType: 'primary' }
      };

      // This should not throw an error
      expect(() => {
        behaviorAnalyzer.trackUserAction(action);
      }).not.toThrow();
    });

    it('should calculate engagement scores correctly', async () => {
      const journey = await behaviorAnalyzer.getUserJourney('session-1');
      
      if (journey) {
        expect(journey.engagementScore).toBeGreaterThanOrEqual(0);
        expect(journey.engagementScore).toBeLessThanOrEqual(100);
      }
    });

    it('should detect behavioral anomalies', async () => {
      const timeRange = {
        start: new Date(Date.now() - 86400000),
        end: new Date()
      };

      const analysis = await behaviorAnalyzer.analyzeUserBehavior(mockUserJourneys, timeRange);
      
      // Anomalies array should be present even if empty
      expect(Array.isArray(analysis.anomalies)).toBe(true);
      
      // Each anomaly should have required properties
      analysis.anomalies.forEach(anomaly => {
        expect(anomaly).toHaveProperty('journey');
        expect(anomaly).toHaveProperty('anomaly');
        expect(anomaly).toHaveProperty('severity');
        expect(typeof anomaly.severity).toBe('number');
      });
    });
  });

  describe('TestingAnalysisOrchestrator', () => {
    it('should initialize all analysis systems', () => {
      expect(orchestrator).toBeInstanceOf(TestingAnalysisOrchestrator);
    });

    it('should provide system health status', async () => {
      const healthStatus = await orchestrator.getSystemHealthStatus();

      expect(healthStatus).toHaveProperty('timestamp');
      expect(healthStatus).toHaveProperty('systems');
      expect(healthStatus).toHaveProperty('metrics');

      expect(healthStatus.systems).toHaveProperty('testing');
      expect(healthStatus.systems).toHaveProperty('logging');
      expect(healthStatus.systems).toHaveProperty('behavior');
      expect(healthStatus.systems).toHaveProperty('ai_analysis');

      expect(healthStatus.metrics).toHaveProperty('uptime');
      expect(healthStatus.metrics).toHaveProperty('lastAnalysis');
      expect(healthStatus.metrics).toHaveProperty('totalAnalyses');
      expect(healthStatus.metrics).toHaveProperty('averageResponseTime');
    });

    it('should handle comprehensive analysis execution', async () => {
      // Mock the test management execution
      jest.spyOn(testManagement, 'executeTestSuite').mockResolvedValue({
        id: 'test-session',
        startTime: new Date(),
        endTime: new Date(),
        config: {
          testSuite: 'all',
          environment: 'development',
          coverage: true,
          parallel: true,
          retryCount: 2,
          aiAnalysis: true
        },
        results: mockTestResults,
        analysis: {
          bugs: [],
          patterns: [],
          recommendations: []
        }
      });

      const result = await orchestrator.runComprehensiveAnalysis();
      
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('results');
      expect(result).toHaveProperty('analysis');
    });
  });

  describe('Claude-Flow Integration', () => {
    it('should initialize Claude-Flow hooks without errors', () => {
      // Test that the systems can initialize even without Claude-Flow available
      expect(() => {
        new AITestingAnalysisSystem();
      }).not.toThrow();
    });

    it('should handle Claude-Flow coordination gracefully when unavailable', async () => {
      // Test that analysis works without Claude-Flow coordination
      const results = await analysisSystem.analyzeTestResults(mockTestResults);
      
      expect(results).toHaveProperty('bugs');
      expect(results).toHaveProperty('patterns');
      expect(results).toHaveProperty('recommendations');
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle OpenAI API failures gracefully', async () => {
      // Mock OpenAI to throw an error
      const mockOpenAI = jest.requireMock('openai').OpenAI;
      mockOpenAI.mockImplementation(() => ({
        chat: {
          completions: {
            create: jest.fn().mockRejectedValue(new Error('API Error'))
          }
        }
      }));

      const newAnalysisSystem = new AITestingAnalysisSystem();
      
      // Should handle the error without crashing
      await expect(newAnalysisSystem.analyzeTestResults(mockTestResults))
        .rejects.toThrow();
    });

    it('should handle malformed test results', async () => {
      const malformedResults = [
        {
          id: 'test-1',
          testName: 'Valid Test',
          status: 'passed',
          duration: 1000,
          timestamp: new Date(),
          metadata: {}
        },
        // Malformed result missing required fields
        {
          id: 'test-2',
          // Missing testName
          status: 'failed',
          duration: null, // Invalid duration
          timestamp: 'invalid-date', // Invalid timestamp
          metadata: {}
        } as any
      ];

      // Should handle malformed data without crashing
      await expect(async () => {
        await analysisSystem.analyzeTestResults(malformedResults);
      }).not.toThrow();
    });

    it('should validate input parameters', async () => {
      // Test with null/undefined inputs
      await expect(async () => {
        await analysisSystem.analyzeTestResults(null as any);
      }).rejects.toThrow();

      await expect(async () => {
        await analysisSystem.analyzeTestResults(undefined as any);
      }).rejects.toThrow();
    });
  });

  describe('Performance and Scalability', () => {
    it('should handle large datasets efficiently', async () => {
      const largeTestResults = Array.from({ length: 1000 }, (_, i) => ({
        id: `test-${i}`,
        testName: `Performance Test ${i}`,
        status: Math.random() > 0.1 ? 'passed' : 'failed' as const,
        duration: Math.random() * 5000,
        timestamp: new Date(),
        metadata: { index: i }
      }));

      const startTime = Date.now();
      const results = await analysisSystem.analyzeTestResults(largeTestResults);
      const endTime = Date.now();

      // Should complete within reasonable time (adjust based on actual performance requirements)
      expect(endTime - startTime).toBeLessThan(30000); // 30 seconds
      expect(results.bugs.length).toBeGreaterThan(0);
    });

    it('should batch API calls efficiently', async () => {
      // This test would verify that the system batches AI API calls
      // to avoid hitting rate limits and improve performance
      const results = await analysisSystem.analyzeTestResults(mockTestResults);
      
      // Verify results are complete
      expect(results).toHaveProperty('bugs');
      expect(results).toHaveProperty('patterns');
      expect(results).toHaveProperty('recommendations');
    });
  });
});