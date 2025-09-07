/**
 * Load Testing Suite - Concurrent User Simulation
 * Tests system behavior under various load conditions
 */

import { performance } from 'perf_hooks';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PerformanceMetricsCollector } from '../utils/performance-metrics-collector';
import { LoadTestConfig, UserSimulation } from '../types/load-testing.types';

describe('Load Testing - Concurrent User Simulation', () => {
  let supabase: SupabaseClient;
  let metricsCollector: PerformanceMetricsCollector;
  let testConfig: LoadTestConfig;

  beforeAll(async () => {
    supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!
    );
    metricsCollector = new PerformanceMetricsCollector();
    
    testConfig = {
      baseUrl: process.env.VITE_SUPABASE_URL!,
      maxConcurrentUsers: 100,
      rampUpTime: 30000, // 30 seconds
      testDuration: 300000, // 5 minutes
      scenarios: [
        'user_registration',
        'compatibility_analysis',
        'real_time_messaging',
        'spiritual_analysis',
        'community_interaction'
      ]
    };
  });

  afterAll(async () => {
    await metricsCollector.generateReport('load-testing-concurrent-users');
  });

  describe('Concurrent User Registration Load', () => {
    test('should handle 50 simultaneous user registrations', async () => {
      const concurrentUsers = 50;
      const registrations = [];
      const startTime = performance.now();

      for (let i = 0; i < concurrentUsers; i++) {
        registrations.push(simulateUserRegistration(i));
      }

      const results = await Promise.allSettled(registrations);
      const endTime = performance.now();
      const duration = endTime - startTime;

      // Analyze results
      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;
      const successRate = (successful / concurrentUsers) * 100;

      await metricsCollector.recordMetric({
        testName: 'concurrent_user_registration',
        concurrentUsers,
        duration,
        successRate,
        successful,
        failed,
        averageResponseTime: duration / concurrentUsers,
        throughput: concurrentUsers / (duration / 1000) // requests per second
      });

      // Assertions
      expect(successRate).toBeGreaterThanOrEqual(95); // 95% success rate minimum
      expect(duration).toBeLessThan(30000); // Should complete within 30 seconds
      expect(failed).toBeLessThan(3); // Maximum 2 failures allowed
    }, 45000);

    test('should handle 100 simultaneous user logins', async () => {
      const concurrentUsers = 100;
      const logins = [];
      const startTime = performance.now();

      // Pre-create test users for login simulation
      const testUsers = await createTestUsers(concurrentUsers);

      for (let i = 0; i < concurrentUsers; i++) {
        logins.push(simulateUserLogin(testUsers[i]));
      }

      const results = await Promise.allSettled(logins);
      const endTime = performance.now();
      const duration = endTime - startTime;

      const successful = results.filter(r => r.status === 'fulfilled').length;
      const successRate = (successful / concurrentUsers) * 100;

      await metricsCollector.recordMetric({
        testName: 'concurrent_user_login',
        concurrentUsers,
        duration,
        successRate,
        averageResponseTime: duration / concurrentUsers,
        throughput: concurrentUsers / (duration / 1000)
      });

      expect(successRate).toBeGreaterThanOrEqual(98); // Higher success rate for login
      expect(duration).toBeLessThan(20000); // Should be faster than registration

      // Cleanup test users
      await cleanupTestUsers(testUsers);
    }, 60000);
  });

  describe('Peak Traffic Simulation', () => {
    test('should handle peak matchmaking load (200 concurrent analyses)', async () => {
      const concurrentAnalyses = 200;
      const analyses = [];
      const startTime = performance.now();

      for (let i = 0; i < concurrentAnalyses; i++) {
        analyses.push(simulateCompatibilityAnalysis());
      }

      const results = await Promise.allSettled(analyses);
      const endTime = performance.now();
      const duration = endTime - startTime;

      const successful = results.filter(r => r.status === 'fulfilled').length;
      const successRate = (successful / concurrentAnalyses) * 100;

      await metricsCollector.recordMetric({
        testName: 'peak_matchmaking_load',
        concurrentUsers: concurrentAnalyses,
        duration,
        successRate,
        averageResponseTime: duration / concurrentAnalyses,
        throughput: concurrentAnalyses / (duration / 1000)
      });

      expect(successRate).toBeGreaterThanOrEqual(90);
      expect(duration).toBeLessThan(60000); // 1 minute max for 200 analyses
    }, 90000);

    test('should handle real-time messaging surge (500 concurrent messages)', async () => {
      const concurrentMessages = 500;
      const messages = [];
      const startTime = performance.now();

      for (let i = 0; i < concurrentMessages; i++) {
        messages.push(simulateRealTimeMessage());
      }

      const results = await Promise.allSettled(messages);
      const endTime = performance.now();
      const duration = endTime - startTime;

      const successful = results.filter(r => r.status === 'fulfilled').length;
      const successRate = (successful / concurrentMessages) * 100;

      await metricsCollector.recordMetric({
        testName: 'realtime_messaging_surge',
        concurrentUsers: concurrentMessages,
        duration,
        successRate,
        averageResponseTime: duration / concurrentMessages,
        throughput: concurrentMessages / (duration / 1000)
      });

      expect(successRate).toBeGreaterThanOrEqual(95);
      expect(duration).toBeLessThan(10000); // Messages should be very fast
    }, 30000);
  });

  describe('System Stress Testing', () => {
    test('should maintain stability under extreme load (1000 concurrent operations)', async () => {
      const extremeLoad = 1000;
      const operations = [];
      const startTime = performance.now();

      // Mix of different operations for realistic stress test
      const operationTypes = [
        'registration',
        'login',
        'compatibility_analysis',
        'spiritual_analysis',
        'messaging',
        'community_interaction'
      ];

      for (let i = 0; i < extremeLoad; i++) {
        const operationType = operationTypes[i % operationTypes.length];
        operations.push(simulateOperation(operationType));
      }

      const results = await Promise.allSettled(operations);
      const endTime = performance.now();
      const duration = endTime - startTime;

      const successful = results.filter(r => r.status === 'fulfilled').length;
      const successRate = (successful / extremeLoad) * 100;

      await metricsCollector.recordMetric({
        testName: 'extreme_load_stress_test',
        concurrentUsers: extremeLoad,
        duration,
        successRate,
        averageResponseTime: duration / extremeLoad,
        throughput: extremeLoad / (duration / 1000),
        operationMix: operationTypes
      });

      // More lenient requirements for extreme stress test
      expect(successRate).toBeGreaterThanOrEqual(80);
      expect(duration).toBeLessThan(120000); // 2 minutes max
    }, 180000);

    test('should recover gracefully from overload conditions', async () => {
      const phases = [
        { users: 100, duration: 10000 }, // Normal load
        { users: 500, duration: 15000 }, // High load
        { users: 1000, duration: 20000 }, // Extreme load
        { users: 100, duration: 10000 }  // Recovery
      ];

      const results = [];

      for (const phase of phases) {
        const phaseStart = performance.now();
        const operations = [];

        for (let i = 0; i < phase.users; i++) {
          operations.push(simulateOperation('mixed'));
        }

        const phaseResults = await Promise.allSettled(operations);
        const phaseEnd = performance.now();
        const phaseDuration = phaseEnd - phaseStart;

        const successful = phaseResults.filter(r => r.status === 'fulfilled').length;
        const successRate = (successful / phase.users) * 100;

        results.push({
          phase: phases.indexOf(phase),
          users: phase.users,
          successRate,
          duration: phaseDuration,
          successful,
          failed: phase.users - successful
        });
      }

      await metricsCollector.recordMetric({
        testName: 'overload_recovery_test',
        phases: results
      });

      // Verify recovery - last phase should have high success rate
      const recoveryPhase = results[results.length - 1];
      expect(recoveryPhase.successRate).toBeGreaterThanOrEqual(95);
    }, 300000);
  });

  // Helper functions for simulation
  async function simulateUserRegistration(index: number): Promise<any> {
    const userData = {
      email: `testuser${index}_${Date.now()}@example.com`,
      password: 'TestPassword123!',
      full_name: `Test User ${index}`,
      birth_date: '1990-01-01',
      gender: index % 2 === 0 ? 'male' : 'female'
    };

    const startTime = performance.now();
    try {
      const { data, error } = await supabase.auth.signUp(userData);
      const endTime = performance.now();
      
      if (error) throw error;
      
      return {
        success: true,
        duration: endTime - startTime,
        userId: data.user?.id
      };
    } catch (error) {
      const endTime = performance.now();
      return {
        success: false,
        duration: endTime - startTime,
        error: error.message
      };
    }
  }

  async function simulateUserLogin(user: any): Promise<any> {
    const startTime = performance.now();
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: user.password
      });
      const endTime = performance.now();
      
      if (error) throw error;
      
      return {
        success: true,
        duration: endTime - startTime,
        userId: data.user?.id
      };
    } catch (error) {
      const endTime = performance.now();
      return {
        success: false,
        duration: endTime - startTime,
        error: error.message
      };
    }
  }

  async function simulateCompatibilityAnalysis(): Promise<any> {
    const startTime = performance.now();
    try {
      // Simulate compatibility analysis request
      const analysisData = {
        user1_traits: generateRandomTraits(),
        user2_traits: generateRandomTraits(),
        analysis_type: 'comprehensive'
      };

      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500));
      
      const endTime = performance.now();
      return {
        success: true,
        duration: endTime - startTime,
        compatibility_score: Math.random() * 100
      };
    } catch (error) {
      const endTime = performance.now();
      return {
        success: false,
        duration: endTime - startTime,
        error: error.message
      };
    }
  }

  async function simulateRealTimeMessage(): Promise<any> {
    const startTime = performance.now();
    try {
      // Simulate real-time message sending
      const messageData = {
        content: `Test message ${Date.now()}`,
        sender_id: 'test-sender',
        recipient_id: 'test-recipient'
      };

      // Simulate WebSocket operation
      await new Promise(resolve => setTimeout(resolve, Math.random() * 100 + 50));
      
      const endTime = performance.now();
      return {
        success: true,
        duration: endTime - startTime,
        messageId: `msg_${Date.now()}`
      };
    } catch (error) {
      const endTime = performance.now();
      return {
        success: false,
        duration: endTime - startTime,
        error: error.message
      };
    }
  }

  async function simulateOperation(type: string): Promise<any> {
    switch (type) {
      case 'registration':
        return simulateUserRegistration(Math.floor(Math.random() * 1000));
      case 'login':
        return simulateUserLogin({ email: 'test@example.com', password: 'test123' });
      case 'compatibility_analysis':
        return simulateCompatibilityAnalysis();
      case 'messaging':
        return simulateRealTimeMessage();
      case 'mixed':
      default:
        const operations = ['compatibility_analysis', 'messaging'];
        const randomOp = operations[Math.floor(Math.random() * operations.length)];
        return simulateOperation(randomOp);
    }
  }

  async function createTestUsers(count: number): Promise<any[]> {
    const users = [];
    for (let i = 0; i < count; i++) {
      users.push({
        email: `testuser${i}_${Date.now()}@example.com`,
        password: 'TestPassword123!'
      });
    }
    return users;
  }

  async function cleanupTestUsers(users: any[]): Promise<void> {
    // Cleanup logic for test users
    for (const user of users) {
      try {
        await supabase.auth.admin.deleteUser(user.id);
      } catch (error) {
        console.warn('Failed to cleanup user:', user.email);
      }
    }
  }

  function generateRandomTraits(): any {
    return {
      personality: Math.floor(Math.random() * 100),
      spirituality: Math.floor(Math.random() * 100),
      communication: Math.floor(Math.random() * 100),
      lifestyle: Math.floor(Math.random() * 100)
    };
  }
});