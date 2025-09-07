/**
 * AI Processing Performance Testing Suite
 * Tests spiritual analysis processing times and recommendation engine efficiency
 */

import { performance } from 'perf_hooks';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PerformanceMetricsCollector } from '../utils/performance-metrics-collector';
import { AIPerformanceAnalyzer } from '../utils/ai-performance-analyzer';

describe('AI Processing Performance Testing', () => {
  let supabase: SupabaseClient;
  let metricsCollector: PerformanceMetricsCollector;
  let aiAnalyzer: AIPerformanceAnalyzer;

  beforeAll(async () => {
    supabase = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!
    );
    metricsCollector = new PerformanceMetricsCollector();
    aiAnalyzer = new AIPerformanceAnalyzer();
  });

  afterAll(async () => {
    await metricsCollector.generateReport('ai-processing-performance');
  });

  describe('Spiritual Analysis Processing Performance', () => {
    test('should process palmistry analysis within performance thresholds', async () => {
      const palmistryTests = [
        {
          name: 'Basic Palm Reading',
          complexity: 'low',
          handData: {
            lines: ['life', 'heart', 'head'],
            mounts: ['venus', 'jupiter', 'saturn'],
            fingers: { thumb: 'strong', index: 'long', middle: 'balanced' }
          },
          maxProcessingTime: 5000
        },
        {
          name: 'Advanced Palm Analysis',
          complexity: 'medium',
          handData: {
            lines: ['life', 'heart', 'head', 'fate', 'sun', 'mercury'],
            mounts: ['venus', 'jupiter', 'saturn', 'apollo', 'mercury', 'moon', 'mars'],
            fingers: { thumb: 'strong', index: 'long', middle: 'balanced', ring: 'artistic', pinky: 'communicative' },
            specialMarks: ['star', 'triangle', 'square']
          },
          maxProcessingTime: 8000
        },
        {
          name: 'Comprehensive Palm Reading',
          complexity: 'high',
          handData: {
            lines: ['life', 'heart', 'head', 'fate', 'sun', 'mercury', 'marriage', 'travel'],
            mounts: ['venus', 'jupiter', 'saturn', 'apollo', 'mercury', 'moon', 'mars_positive', 'mars_negative'],
            fingers: {
              thumb: 'strong', index: 'long', middle: 'balanced', 
              ring: 'artistic', pinky: 'communicative'
            },
            specialMarks: ['star', 'triangle', 'square', 'cross', 'island'],
            palmShape: 'earth',
            fingerTypes: ['conic', 'square', 'spatulate']
          },
          maxProcessingTime: 12000
        }
      ];

      const palmistryResults = [];

      for (const test of palmistryTests) {
        const startTime = performance.now();
        
        try {
          // Simulate AI processing for palmistry analysis
          const analysisResult = await aiAnalyzer.processPalmistryAnalysis(test.handData);
          
          const endTime = performance.now();
          const processingTime = endTime - startTime;

          palmistryResults.push({
            testName: test.name,
            complexity: test.complexity,
            processingTime,
            success: true,
            meetsThreshold: processingTime <= test.maxProcessingTime,
            confidenceScore: analysisResult.confidence,
            insightsGenerated: analysisResult.insights?.length || 0
          });

          expect(processingTime).toBeLessThan(test.maxProcessingTime);
          expect(analysisResult.confidence).toBeGreaterThan(0.7); // At least 70% confidence
          
        } catch (error) {
          const endTime = performance.now();
          palmistryResults.push({
            testName: test.name,
            complexity: test.complexity,
            processingTime: endTime - startTime,
            success: false,
            error: error.message
          });
        }
      }

      const avgProcessingTime = palmistryResults
        .filter(r => r.success)
        .reduce((sum, r) => sum + r.processingTime, 0) / palmistryResults.filter(r => r.success).length;

      await metricsCollector.recordMetric({
        testName: 'palmistry_analysis_performance',
        results: palmistryResults,
        averageProcessingTime: avgProcessingTime,
        successRate: (palmistryResults.filter(r => r.success).length / palmistryTests.length) * 100,
        thresholdCompliance: (palmistryResults.filter(r => r.meetsThreshold).length / palmistryTests.length) * 100
      });

      expect(palmistryResults.filter(r => r.success).length).toBe(palmistryTests.length);
    }, 45000);

    test('should process astrology analysis efficiently', async () => {
      const astrologyTests = [
        {
          name: 'Basic Birth Chart',
          complexity: 'low',
          birthData: {
            date: '1990-06-15',
            time: '14:30:00',
            location: { lat: 40.7128, lng: -74.0060 },
            timezone: 'America/New_York'
          },
          maxProcessingTime: 6000
        },
        {
          name: 'Compatibility Analysis',
          complexity: 'medium',
          birthData: [
            {
              date: '1990-06-15', time: '14:30:00',
              location: { lat: 40.7128, lng: -74.0060 }
            },
            {
              date: '1988-03-22', time: '09:15:00',
              location: { lat: 34.0522, lng: -118.2437 }
            }
          ],
          maxProcessingTime: 10000
        },
        {
          name: 'Comprehensive Horoscope',
          complexity: 'high',
          birthData: {
            date: '1990-06-15',
            time: '14:30:00',
            location: { lat: 40.7128, lng: -74.0060 },
            timezone: 'America/New_York',
            includeTransits: true,
            includeProgressions: true,
            includeAspects: true
          },
          maxProcessingTime: 15000
        }
      ];

      const astrologyResults = [];

      for (const test of astrologyTests) {
        const startTime = performance.now();
        
        try {
          const analysisResult = await aiAnalyzer.processAstrologyAnalysis(test.birthData);
          
          const endTime = performance.now();
          const processingTime = endTime - startTime;

          astrologyResults.push({
            testName: test.name,
            complexity: test.complexity,
            processingTime,
            success: true,
            meetsThreshold: processingTime <= test.maxProcessingTime,
            planetsAnalyzed: analysisResult.planets?.length || 0,
            aspectsFound: analysisResult.aspects?.length || 0,
            confidenceScore: analysisResult.confidence
          });

          expect(processingTime).toBeLessThan(test.maxProcessingTime);
          
        } catch (error) {
          const endTime = performance.now();
          astrologyResults.push({
            testName: test.name,
            complexity: test.complexity,
            processingTime: endTime - startTime,
            success: false,
            error: error.message
          });
        }
      }

      const avgProcessingTime = astrologyResults
        .filter(r => r.success)
        .reduce((sum, r) => sum + r.processingTime, 0) / astrologyResults.filter(r => r.success).length;

      await metricsCollector.recordMetric({
        testName: 'astrology_analysis_performance',
        results: astrologyResults,
        averageProcessingTime: avgProcessingTime,
        successRate: (astrologyResults.filter(r => r.success).length / astrologyTests.length) * 100
      });
    }, 60000);

    test('should handle concurrent AI processing requests efficiently', async () => {
      const concurrentRequests = 10;
      const processingRequests = [];

      // Mix of different AI analysis types
      const analysisTypes = [
        () => aiAnalyzer.processPalmistryAnalysis({ lines: ['life', 'heart', 'head'] }),
        () => aiAnalyzer.processAstrologyAnalysis({ 
          date: '1990-06-15', 
          location: { lat: 40.7128, lng: -74.0060 } 
        }),
        () => aiAnalyzer.processNumerologyAnalysis({ 
          birthDate: '1990-06-15', 
          fullName: 'John Doe' 
        }),
        () => aiAnalyzer.processHandwritingAnalysis({ 
          sampleText: 'The quick brown fox jumps over the lazy dog' 
        })
      ];

      for (let i = 0; i < concurrentRequests; i++) {
        const analysisType = analysisTypes[i % analysisTypes.length];
        processingRequests.push(processConcurrentAIRequest(analysisType, i));
      }

      const startTime = performance.now();
      const results = await Promise.allSettled(processingRequests);
      const endTime = performance.now();
      const totalTime = endTime - startTime;

      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;
      const successRate = (successful / concurrentRequests) * 100;
      const throughput = concurrentRequests / (totalTime / 1000);

      await metricsCollector.recordMetric({
        testName: 'concurrent_ai_processing',
        concurrentRequests,
        totalTime,
        successful,
        failed,
        successRate,
        throughput,
        averageProcessingTime: totalTime / concurrentRequests
      });

      expect(successRate).toBeGreaterThanOrEqual(90); // 90% success rate
      expect(totalTime).toBeLessThan(30000); // Should complete within 30 seconds
    }, 60000);
  });

  describe('Compatibility Analysis Performance', () => {
    test('should compute compatibility scores efficiently', async () => {
      const compatibilityTests = [
        {
          name: 'Basic Compatibility',
          users: 2,
          dimensions: ['personality', 'values'],
          maxProcessingTime: 3000
        },
        {
          name: 'Comprehensive Compatibility',
          users: 2,
          dimensions: ['personality', 'values', 'spiritual', 'lifestyle', 'communication'],
          maxProcessingTime: 8000
        },
        {
          name: 'Group Compatibility',
          users: 5,
          dimensions: ['personality', 'values', 'spiritual'],
          maxProcessingTime: 15000
        }
      ];

      const compatibilityResults = [];

      for (const test of compatibilityTests) {
        const startTime = performance.now();
        
        try {
          const userData = Array.from({ length: test.users }, (_, i) => ({
            id: `user-${i}`,
            traits: generateRandomUserTraits(test.dimensions)
          }));

          const compatibilityResult = await aiAnalyzer.processCompatibilityAnalysis(userData, test.dimensions);
          
          const endTime = performance.now();
          const processingTime = endTime - startTime;

          compatibilityResults.push({
            testName: test.name,
            users: test.users,
            dimensions: test.dimensions.length,
            processingTime,
            success: true,
            meetsThreshold: processingTime <= test.maxProcessingTime,
            compatibilityScore: compatibilityResult.overallScore,
            dimensionScores: compatibilityResult.dimensionScores?.length || 0
          });

          expect(processingTime).toBeLessThan(test.maxProcessingTime);
          expect(compatibilityResult.overallScore).toBeGreaterThanOrEqual(0);
          expect(compatibilityResult.overallScore).toBeLessThanOrEqual(100);
          
        } catch (error) {
          const endTime = performance.now();
          compatibilityResults.push({
            testName: test.name,
            users: test.users,
            dimensions: test.dimensions.length,
            processingTime: endTime - startTime,
            success: false,
            error: error.message
          });
        }
      }

      const avgProcessingTime = compatibilityResults
        .filter(r => r.success)
        .reduce((sum, r) => sum + r.processingTime, 0) / compatibilityResults.filter(r => r.success).length;

      await metricsCollector.recordMetric({
        testName: 'compatibility_analysis_performance',
        results: compatibilityResults,
        averageProcessingTime: avgProcessingTime,
        successRate: (compatibilityResults.filter(r => r.success).length / compatibilityTests.length) * 100
      });
    }, 90000);

    test('should generate recommendations quickly', async () => {
      const recommendationTests = [
        { userCount: 100, targetMatches: 10, maxTime: 5000 },
        { userCount: 500, targetMatches: 20, maxTime: 10000 },
        { userCount: 1000, targetMatches: 50, maxTime: 20000 }
      ];

      const recommendationResults = [];

      for (const test of recommendationTests) {
        const startTime = performance.now();
        
        try {
          // Generate mock user pool
          const userPool = Array.from({ length: test.userCount }, (_, i) => ({
            id: `user-${i}`,
            age: 25 + (i % 15),
            location: `city-${i % 10}`,
            interests: [`interest-${i % 20}`, `interest-${(i + 1) % 20}`],
            spiritualProfile: {
              palmistry: Math.random() * 100,
              astrology: Math.random() * 100,
              numerology: Math.random() * 100
            }
          }));

          const targetUser = userPool[0];
          const recommendations = await aiAnalyzer.generateMatchRecommendations(
            targetUser,
            userPool.slice(1),
            test.targetMatches
          );

          const endTime = performance.now();
          const processingTime = endTime - startTime;

          recommendationResults.push({
            userPoolSize: test.userCount,
            targetMatches: test.targetMatches,
            actualMatches: recommendations.length,
            processingTime,
            success: true,
            meetsThreshold: processingTime <= test.maxTime,
            averageScore: recommendations.reduce((sum, r) => sum + r.score, 0) / recommendations.length,
            throughput: test.userCount / (processingTime / 1000) // users processed per second
          });

          expect(processingTime).toBeLessThan(test.maxTime);
          expect(recommendations.length).toBeLessThanOrEqual(test.targetMatches);
          expect(recommendations.length).toBeGreaterThan(0);
          
        } catch (error) {
          const endTime = performance.now();
          recommendationResults.push({
            userPoolSize: test.userCount,
            targetMatches: test.targetMatches,
            processingTime: endTime - startTime,
            success: false,
            error: error.message
          });
        }
      }

      const avgThroughput = recommendationResults
        .filter(r => r.success)
        .reduce((sum, r) => sum + r.throughput, 0) / recommendationResults.filter(r => r.success).length;

      await metricsCollector.recordMetric({
        testName: 'recommendation_engine_performance',
        results: recommendationResults,
        averageThroughput: avgThroughput,
        successRate: (recommendationResults.filter(r => r.success).length / recommendationTests.length) * 100
      });

      expect(avgThroughput).toBeGreaterThan(50); // Should process at least 50 users per second
    }, 120000);
  });

  describe('AI Model Optimization', () => {
    test('should demonstrate model caching effectiveness', async () => {
      const testQueries = [
        { type: 'palmistry', data: { lines: ['life', 'heart', 'head'] } },
        { type: 'astrology', data: { date: '1990-06-15', location: { lat: 40.7128, lng: -74.0060 } } },
        { type: 'numerology', data: { birthDate: '1990-06-15', fullName: 'John Doe' } }
      ];

      const cachingResults = [];

      for (const query of testQueries) {
        // First request (cold cache)
        const coldStartTime = performance.now();
        const coldResult = await aiAnalyzer.processWithCaching(query.type, query.data);
        const coldEndTime = performance.now();
        const coldProcessingTime = coldEndTime - coldStartTime;

        // Second request (warm cache)
        const warmStartTime = performance.now();
        const warmResult = await aiAnalyzer.processWithCaching(query.type, query.data);
        const warmEndTime = performance.now();
        const warmProcessingTime = warmEndTime - warmStartTime;

        const cacheSpeedup = coldProcessingTime / warmProcessingTime;

        cachingResults.push({
          queryType: query.type,
          coldProcessingTime,
          warmProcessingTime,
          cacheSpeedup,
          cacheEffective: cacheSpeedup > 2, // Should be at least 2x faster
          resultConsistent: JSON.stringify(coldResult) === JSON.stringify(warmResult)
        });

        expect(warmProcessingTime).toBeLessThan(coldProcessingTime);
        expect(cacheSpeedup).toBeGreaterThan(1.5); // At least 50% improvement
        expect(coldResult).toEqual(warmResult); // Results should be consistent
      }

      const avgCacheSpeedup = cachingResults.reduce((sum, r) => sum + r.cacheSpeedup, 0) / cachingResults.length;

      await metricsCollector.recordMetric({
        testName: 'ai_model_caching',
        results: cachingResults,
        averageCacheSpeedup: avgCacheSpeedup,
        cacheEffectiveQueries: cachingResults.filter(r => r.cacheEffective).length,
        totalQueries: testQueries.length
      });

      expect(avgCacheSpeedup).toBeGreaterThan(3); // Average 3x speedup from caching
    }, 60000);

    test('should maintain performance under memory constraints', async () => {
      const memoryConstraintTests = [
        { maxMemoryMB: 100, batchSize: 10 },
        { maxMemoryMB: 50, batchSize: 5 },
        { maxMemoryMB: 25, batchSize: 3 }
      ];

      const memoryResults = [];

      for (const test of memoryConstraintTests) {
        const startTime = performance.now();
        let peakMemoryUsage = 0;
        let processedItems = 0;
        
        try {
          // Simulate memory-constrained processing
          for (let batch = 0; batch < 5; batch++) {
            const batchData = Array.from({ length: test.batchSize }, (_, i) => ({
              type: 'compatibility',
              user1: generateRandomUserTraits(['personality', 'values']),
              user2: generateRandomUserTraits(['personality', 'values'])
            }));

            const batchStartMemory = process.memoryUsage().heapUsed;
            await aiAnalyzer.processBatchWithMemoryConstraints(batchData, test.maxMemoryMB);
            const batchEndMemory = process.memoryUsage().heapUsed;
            
            const memoryUsed = (batchEndMemory - batchStartMemory) / 1024 / 1024; // MB
            peakMemoryUsage = Math.max(peakMemoryUsage, memoryUsed);
            processedItems += test.batchSize;

            // Force garbage collection if available
            if (global.gc) global.gc();
          }

          const endTime = performance.now();
          const totalTime = endTime - startTime;

          memoryResults.push({
            maxMemoryMB: test.maxMemoryMB,
            batchSize: test.batchSize,
            totalTime,
            processedItems,
            peakMemoryUsage,
            memoryCompliant: peakMemoryUsage <= test.maxMemoryMB * 1.2, // Allow 20% overhead
            throughput: processedItems / (totalTime / 1000)
          });

          expect(peakMemoryUsage).toBeLessThan(test.maxMemoryMB * 1.5); // Should stay within 50% of limit
          
        } catch (error) {
          memoryResults.push({
            maxMemoryMB: test.maxMemoryMB,
            batchSize: test.batchSize,
            success: false,
            error: error.message
          });
        }
      }

      await metricsCollector.recordMetric({
        testName: 'memory_constrained_processing',
        results: memoryResults,
        memoryCompliantTests: memoryResults.filter(r => r.memoryCompliant).length,
        totalTests: memoryConstraintTests.length
      });

      expect(memoryResults.filter(r => r.memoryCompliant).length / memoryConstraintTests.length).toBeGreaterThanOrEqual(0.8);
    }, 90000);
  });

  // Helper functions
  async function processConcurrentAIRequest(analysisFunction: () => Promise<any>, requestId: number): Promise<any> {
    const startTime = performance.now();
    
    try {
      const result = await analysisFunction();
      const endTime = performance.now();
      
      return {
        requestId,
        processingTime: endTime - startTime,
        success: true,
        result
      };
    } catch (error) {
      const endTime = performance.now();
      return {
        requestId,
        processingTime: endTime - startTime,
        success: false,
        error: error.message
      };
    }
  }

  function generateRandomUserTraits(dimensions: string[]): any {
    const traits: any = {};
    
    dimensions.forEach(dimension => {
      switch (dimension) {
        case 'personality':
          traits.personality = {
            openness: Math.random() * 100,
            conscientiousness: Math.random() * 100,
            extraversion: Math.random() * 100,
            agreeableness: Math.random() * 100,
            neuroticism: Math.random() * 100
          };
          break;
        case 'values':
          traits.values = {
            family: Math.random() * 100,
            career: Math.random() * 100,
            spirituality: Math.random() * 100,
            adventure: Math.random() * 100,
            stability: Math.random() * 100
          };
          break;
        case 'spiritual':
          traits.spiritual = {
            palmistry_affinity: Math.random() * 100,
            astrology_belief: Math.random() * 100,
            numerology_interest: Math.random() * 100,
            meditation_practice: Math.random() * 100
          };
          break;
        case 'lifestyle':
          traits.lifestyle = {
            activity_level: Math.random() * 100,
            social_preference: Math.random() * 100,
            work_life_balance: Math.random() * 100,
            health_consciousness: Math.random() * 100
          };
          break;
        case 'communication':
          traits.communication = {
            directness: Math.random() * 100,
            emotional_expression: Math.random() * 100,
            conflict_resolution: Math.random() * 100,
            listening_style: Math.random() * 100
          };
          break;
      }
    });

    return traits;
  }
});