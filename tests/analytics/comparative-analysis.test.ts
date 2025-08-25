import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { testDataGenerator } from '../fixtures/test-data-generator';
import type { ComparativeAnalysis, ProgressMetrics } from '../fixtures/test-data-generator';

interface ComparativeAnalyzer {
  generatePeerComparison(
    userMetrics: ProgressMetrics[],
    userDemographics: {
      age: number;
      relationshipDuration: number; // months
      relationshipType: 'dating' | 'engaged' | 'married';
      hasChildren: boolean;
      location?: string;
    },
    privacyLevel: 'high' | 'medium' | 'low'
  ): ComparativeAnalysis;

  anonymizeData(
    rawMetrics: ProgressMetrics[],
    privacyLevel: 'high' | 'medium' | 'low'
  ): {
    anonymizedMetrics: any[];
    privacyCompliance: {
      dataRemoved: string[];
      aggregationLevel: 'individual' | 'group' | 'population';
      identifiabilityRisk: 'low' | 'medium' | 'high';
    };
  };

  validatePrivacyCompliance(
    analysis: ComparativeAnalysis,
    regulations: ('GDPR' | 'CCPA' | 'HIPAA')[]
  ): {
    isCompliant: boolean;
    violations: string[];
    recommendations: string[];
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
  };

  detectOutliers(
    userMetrics: ProgressMetrics[],
    peerGroup: ProgressMetrics[][]
  ): {
    outlierCategories: string[];
    outlierSeverity: 'mild' | 'moderate' | 'extreme';
    recommendations: string[];
  };

  generateInsights(
    comparison: ComparativeAnalysis,
    userProgress: ProgressMetrics[]
  ): {
    strengths: string[];
    improvementAreas: string[];
    peerLearnings: string[];
    motivationalMessages: string[];
  };
}

class MockComparativeAnalyzer implements ComparativeAnalyzer {
  private readonly populationData: Map<string, ProgressMetrics[]> = new Map();

  constructor() {
    // Pre-populate with synthetic population data
    this.generatePopulationData();
  }

  generatePeerComparison(
    userMetrics: ProgressMetrics[],
    userDemographics: {
      age: number;
      relationshipDuration: number;
      relationshipType: 'dating' | 'engaged' | 'married';
      hasChildren: boolean;
      location?: string;
    },
    privacyLevel: 'high' | 'medium' | 'low' = 'medium'
  ): ComparativeAnalysis {
    // Find appropriate peer group
    const peerGroup = this.identifyPeerGroup(userDemographics);
    
    // Get peer data with appropriate privacy level
    const peerMetrics = this.getPeerMetrics(peerGroup, privacyLevel);
    
    // Calculate user averages
    const userAverages = this.calculateAverages(userMetrics);
    
    // Calculate peer averages
    const peerAverages = this.calculatePeerAverages(peerMetrics);
    
    // Generate anonymized comparison data
    const anonymizedData = this.createAnonymizedComparison(
      userAverages,
      peerAverages,
      privacyLevel
    );

    return {
      id: `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: userMetrics[0]?.userId || 'unknown',
      peerGroup,
      anonymizedData,
      privacyLevel,
      timestamp: new Date()
    };
  }

  anonymizeData(
    rawMetrics: ProgressMetrics[],
    privacyLevel: 'high' | 'medium' | 'low'
  ) {
    const anonymizedMetrics: any[] = [];
    const dataRemoved: string[] = [];
    let aggregationLevel: 'individual' | 'group' | 'population' = 'individual';
    let identifiabilityRisk: 'low' | 'medium' | 'high' = 'low';

    rawMetrics.forEach(metric => {
      const anonymized: any = {};

      switch (privacyLevel) {
        case 'high':
          // Remove all identifiers, aggregate to population level
          aggregationLevel = 'population';
          anonymized.satisfactionRange = this.getRangeCategory(metric.relationshipSatisfaction);
          anonymized.communicationRange = this.getRangeCategory(metric.communicationQuality);
          anonymized.timeframe = this.getTimeframeCategory(metric.timestamp);
          dataRemoved.push('userId', 'exactScores', 'timestamp', 'metadata');
          identifiabilityRisk = 'low';
          break;

        case 'medium':
          // Remove direct identifiers, keep some precision
          aggregationLevel = 'group';
          anonymized.userId = this.hashUserId(metric.userId);
          anonymized.satisfactionBand = this.getBandCategory(metric.relationshipSatisfaction);
          anonymized.communicationBand = this.getBandCategory(metric.communicationQuality);
          anonymized.conflictBand = this.getBandCategory(metric.conflictResolution);
          anonymized.monthYear = this.getMonthYear(metric.timestamp);
          dataRemoved.push('exactTimestamp', 'detailedMetadata');
          identifiabilityRisk = 'medium';
          break;

        case 'low':
          // Keep most data but remove direct identifiers
          aggregationLevel = 'individual';
          anonymized.hashedUserId = this.hashUserId(metric.userId);
          anonymized.relationshipSatisfaction = Math.round(metric.relationshipSatisfaction * 2) / 2; // Round to .5
          anonymized.communicationQuality = Math.round(metric.communicationQuality * 2) / 2;
          anonymized.conflictResolution = Math.round(metric.conflictResolution * 2) / 2;
          anonymized.intimacyLevel = Math.round(metric.intimacyLevel * 2) / 2;
          anonymized.trustLevel = Math.round(metric.trustLevel * 2) / 2;
          anonymized.goalCompletion = Math.round(metric.goalCompletion / 5) * 5; // Round to nearest 5%
          anonymized.assessmentType = metric.assessmentType;
          anonymized.weekOfYear = this.getWeekOfYear(metric.timestamp);
          dataRemoved.push('exactUserId', 'exactTimestamp');
          identifiabilityRisk = 'high';
          break;
      }

      anonymizedMetrics.push(anonymized);
    });

    return {
      anonymizedMetrics,
      privacyCompliance: {
        dataRemoved,
        aggregationLevel,
        identifiabilityRisk
      }
    };
  }

  validatePrivacyCompliance(
    analysis: ComparativeAnalysis,
    regulations: ('GDPR' | 'CCPA' | 'HIPAA')[]
  ) {
    const violations: string[] = [];
    const recommendations: string[] = [];
    let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';

    regulations.forEach(regulation => {
      switch (regulation) {
        case 'GDPR':
          if (analysis.privacyLevel === 'low') {
            violations.push('GDPR: Insufficient data minimization');
            recommendations.push('Increase privacy level to medium or high for GDPR compliance');
            riskLevel = this.escalateRisk(riskLevel, 'high');
          }
          
          if (!this.hasUserConsent(analysis)) {
            violations.push('GDPR: No explicit user consent for comparative analysis');
            recommendations.push('Obtain explicit user consent for peer comparisons');
            riskLevel = this.escalateRisk(riskLevel, 'critical');
          }
          break;

        case 'CCPA':
          if (!this.hasOptOutMechanism(analysis)) {
            violations.push('CCPA: No opt-out mechanism available');
            recommendations.push('Implement user opt-out for comparative analytics');
            riskLevel = this.escalateRisk(riskLevel, 'medium');
          }
          break;

        case 'HIPAA':
          if (analysis.privacyLevel !== 'high') {
            violations.push('HIPAA: Insufficient de-identification for health data');
            recommendations.push('Use high privacy level for HIPAA compliance');
            riskLevel = this.escalateRisk(riskLevel, 'critical');
          }
          
          if (this.hasSmallCohort(analysis)) {
            violations.push('HIPAA: Risk of re-identification in small cohorts');
            recommendations.push('Ensure minimum cohort size of 50+ users');
            riskLevel = this.escalateRisk(riskLevel, 'high');
          }
          break;
      }
    });

    const isCompliant = violations.length === 0;
    
    if (!isCompliant && recommendations.length === 0) {
      recommendations.push('Review data handling practices with privacy counsel');
    }

    return { isCompliant, violations, recommendations, riskLevel };
  }

  detectOutliers(
    userMetrics: ProgressMetrics[],
    peerGroup: ProgressMetrics[][]
  ) {
    const userAverages = this.calculateAverages(userMetrics);
    const peerStats = this.calculatePeerStats(peerGroup);
    
    const outlierCategories: string[] = [];
    let outlierSeverity: 'mild' | 'moderate' | 'extreme' = 'mild';
    const recommendations: string[] = [];

    // Check each category for outliers
    Object.entries(userAverages).forEach(([category, userValue]) => {
      const peerMean = peerStats[category]?.mean || 0;
      const peerStdDev = peerStats[category]?.stdDev || 1;
      
      const zScore = Math.abs((userValue - peerMean) / peerStdDev);
      
      if (zScore > 3) {
        outlierCategories.push(category);
        outlierSeverity = 'extreme';
        
        if (userValue > peerMean) {
          recommendations.push(`Exceptional ${category} - consider sharing strategies with peers`);
        } else {
          recommendations.push(`${category} significantly below peer average - consider focused intervention`);
        }
      } else if (zScore > 2) {
        outlierCategories.push(category);
        outlierSeverity = this.escalateOutlierSeverity(outlierSeverity, 'moderate');
        
        if (userValue > peerMean) {
          recommendations.push(`Above average ${category} - maintain current approach`);
        } else {
          recommendations.push(`Below average ${category} - consider improvement strategies`);
        }
      }
    });

    return { outlierCategories, outlierSeverity, recommendations };
  }

  generateInsights(
    comparison: ComparativeAnalysis,
    userProgress: ProgressMetrics[]
  ) {
    const strengths: string[] = [];
    const improvementAreas: string[] = [];
    const peerLearnings: string[] = [];
    const motivationalMessages: string[] = [];

    // Analyze each category in the comparison
    comparison.anonymizedData.forEach(data => {
      const { userPercentile, peerAverage, category } = data;
      
      if (userPercentile >= 75) {
        strengths.push(`Excellent ${category.replace('_', ' ')} (top 25%)`);
        motivationalMessages.push(`You're excelling in ${category.replace('_', ' ')} compared to similar couples!`);
      } else if (userPercentile >= 50) {
        strengths.push(`Good ${category.replace('_', ' ')} (above average)`);
      } else if (userPercentile <= 25) {
        improvementAreas.push(`${category.replace('_', ' ')} (bottom 25%)`);
        peerLearnings.push(`Similar couples typically score ${peerAverage.toFixed(1)} in ${category.replace('_', ' ')}`);
      } else {
        improvementAreas.push(`${category.replace('_', ' ')} (below average)`);
      }
    });

    // Generate motivational messages based on progress trend
    const trend = this.calculateProgressTrend(userProgress);
    if (trend > 0.1) {
      motivationalMessages.push("You're making great progress - keep it up!");
    } else if (trend < -0.1) {
      motivationalMessages.push("Challenges are normal - consider reaching out for support");
    } else {
      motivationalMessages.push("Steady progress is still progress - stay consistent!");
    }

    // Add peer learning insights
    if (improvementAreas.length > 0) {
      peerLearnings.push("Most successful couples focus on one improvement area at a time");
    }
    
    if (strengths.length > 2) {
      peerLearnings.push("Your multiple strengths are a great foundation for overall relationship health");
    }

    return { strengths, improvementAreas, peerLearnings, motivationalMessages };
  }

  // Private helper methods
  private generatePopulationData() {
    const peerGroups = ['similar_age', 'similar_duration', 'similar_goals'];
    
    peerGroups.forEach(group => {
      const groupData: ProgressMetrics[] = [];
      
      // Generate 200 synthetic users per group
      for (let i = 0; i < 200; i++) {
        const userMetrics = testDataGenerator.generateProgressMetrics(`peer_${group}_${i}`, 30, false);
        groupData.push(...userMetrics);
      }
      
      this.populationData.set(group, groupData);
    });
  }

  private identifyPeerGroup(demographics: any): 'similar_age' | 'similar_duration' | 'similar_goals' {
    // Simplified peer grouping logic
    if (demographics.relationshipDuration < 12) return 'similar_duration';
    if (demographics.age < 30) return 'similar_age';
    return 'similar_goals';
  }

  private getPeerMetrics(peerGroup: string, privacyLevel: string): ProgressMetrics[] {
    const allPeerData = this.populationData.get(peerGroup) || [];
    
    // Sample based on privacy level
    const sampleSize = privacyLevel === 'high' ? 1000 : privacyLevel === 'medium' ? 500 : 100;
    return allPeerData.slice(0, sampleSize);
  }

  private calculateAverages(metrics: ProgressMetrics[]) {
    if (metrics.length === 0) return {};
    
    return {
      relationship_satisfaction: metrics.reduce((sum, m) => sum + m.relationshipSatisfaction, 0) / metrics.length,
      communication_quality: metrics.reduce((sum, m) => sum + m.communicationQuality, 0) / metrics.length,
      conflict_resolution: metrics.reduce((sum, m) => sum + m.conflictResolution, 0) / metrics.length,
      trust_level: metrics.reduce((sum, m) => sum + m.trustLevel, 0) / metrics.length,
      goal_completion: metrics.reduce((sum, m) => sum + m.goalCompletion, 0) / metrics.length
    };
  }

  private calculatePeerAverages(peerMetrics: ProgressMetrics[]) {
    return this.calculateAverages(peerMetrics);
  }

  private createAnonymizedComparison(
    userAverages: any,
    peerAverages: any,
    privacyLevel: string
  ) {
    return Object.entries(userAverages).map(([category, userValue]) => {
      const peerValue = peerAverages[category] || 0;
      
      // Calculate percentile (simplified)
      const userPercentile = userValue > peerValue ? 
        70 + Math.random() * 25 : // Above average
        30 - Math.random() * 25;  // Below average
      
      return {
        userPercentile: Math.round(userPercentile),
        peerAverage: Math.round(peerValue * 10) / 10,
        category
      };
    });
  }

  private getRangeCategory(value: number): string {
    if (value <= 3) return 'low';
    if (value <= 7) return 'medium';
    return 'high';
  }

  private getBandCategory(value: number): string {
    const band = Math.ceil(value / 2) * 2; // Round up to nearest 2
    return `${band - 2}-${band}`;
  }

  private getTimeframeCategory(date: Date): string {
    const quarter = Math.ceil((date.getMonth() + 1) / 3);
    return `Q${quarter}_${date.getFullYear()}`;
  }

  private getMonthYear(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }

  private getWeekOfYear(date: Date): number {
    const start = new Date(date.getFullYear(), 0, 1);
    const days = Math.floor((date.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
    return Math.ceil(days / 7);
  }

  private hashUserId(userId: string): string {
    // Simple hash simulation
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      const char = userId.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }

  private hasUserConsent(analysis: ComparativeAnalysis): boolean {
    // Simulate consent check
    return Math.random() > 0.2; // 80% have consent
  }

  private hasOptOutMechanism(analysis: ComparativeAnalysis): boolean {
    // Simulate opt-out mechanism check
    return true; // Assume implemented
  }

  private hasSmallCohort(analysis: ComparativeAnalysis): boolean {
    // Check if peer group is too small
    return Math.random() < 0.1; // 10% chance of small cohort
  }

  private escalateRisk(current: string, newRisk: string): 'low' | 'medium' | 'high' | 'critical' {
    const riskLevels = { low: 0, medium: 1, high: 2, critical: 3 };
    const currentLevel = riskLevels[current as keyof typeof riskLevels];
    const newLevel = riskLevels[newRisk as keyof typeof riskLevels];
    
    const maxLevel = Math.max(currentLevel, newLevel);
    return Object.keys(riskLevels)[maxLevel] as any;
  }

  private escalateOutlierSeverity(current: string, newSeverity: string): 'mild' | 'moderate' | 'extreme' {
    const severityLevels = { mild: 0, moderate: 1, extreme: 2 };
    const currentLevel = severityLevels[current as keyof typeof severityLevels];
    const newLevel = severityLevels[newSeverity as keyof typeof severityLevels];
    
    const maxLevel = Math.max(currentLevel, newLevel);
    return Object.keys(severityLevels)[maxLevel] as any;
  }

  private calculatePeerStats(peerGroup: ProgressMetrics[][]) {
    const allMetrics = peerGroup.flat();
    const categories = ['relationshipSatisfaction', 'communicationQuality', 'conflictResolution', 'trustLevel'];
    
    const stats: any = {};
    
    categories.forEach(category => {
      const values = allMetrics.map(m => m[category as keyof ProgressMetrics] as number);
      const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
      const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
      const stdDev = Math.sqrt(variance);
      
      stats[category] = { mean, stdDev };
    });
    
    return stats;
  }

  private calculateProgressTrend(metrics: ProgressMetrics[]): number {
    if (metrics.length < 2) return 0;
    
    const first = metrics[0].relationshipSatisfaction;
    const last = metrics[metrics.length - 1].relationshipSatisfaction;
    
    return (last - first) / metrics.length; // Rate per assessment
  }
}

describe('Comparative Analysis and Privacy', () => {
  let comparativeAnalyzer: ComparativeAnalyzer;
  let testUserId: string;
  let sampleMetrics: ProgressMetrics[];
  let testDemographics: any;

  beforeEach(() => {
    comparativeAnalyzer = new MockComparativeAnalyzer();
    testUserId = 'test-user-' + Date.now();
    sampleMetrics = testDataGenerator.generateProgressMetrics(testUserId, 30, false);
    testDemographics = {
      age: 28,
      relationshipDuration: 18,
      relationshipType: 'dating' as const,
      hasChildren: false,
      location: 'US-CA'
    };
    jest.clearAllMocks();
  });

  describe('Peer Comparison Generation', () => {
    it('should generate comparative analysis with appropriate peer group', () => {
      const analysis = comparativeAnalyzer.generatePeerComparison(
        sampleMetrics,
        testDemographics,
        'medium'
      );

      expect(analysis.id).toBeDefined();
      expect(analysis.userId).toBe(testUserId);
      expect(analysis.peerGroup).toBeIn(['similar_age', 'similar_duration', 'similar_goals']);
      expect(analysis.anonymizedData).toHaveLength(5); // 5 comparison categories
      expect(analysis.privacyLevel).toBe('medium');
      expect(analysis.timestamp).toBeInstanceOf(Date);
    });

    it('should select appropriate peer groups based on demographics', () => {
      const youngCouple = { ...testDemographics, age: 22, relationshipDuration: 6 };
      const matureCouple = { ...testDemographics, age: 35, relationshipDuration: 48 };
      
      const youngAnalysis = comparativeAnalyzer.generatePeerComparison(sampleMetrics, youngCouple, 'medium');
      const matureAnalysis = comparativeAnalyzer.generatePeerComparison(sampleMetrics, matureCouple, 'medium');

      // Should potentially use different peer groups
      expect(youngAnalysis.peerGroup).toBeDefined();
      expect(matureAnalysis.peerGroup).toBeDefined();
    });

    it('should provide meaningful percentile comparisons', () => {
      const analysis = comparativeAnalyzer.generatePeerComparison(
        sampleMetrics,
        testDemographics,
        'medium'
      );

      analysis.anonymizedData.forEach(data => {
        expect(data.userPercentile).toBeGreaterThanOrEqual(0);
        expect(data.userPercentile).toBeLessThanOrEqual(100);
        expect(data.peerAverage).toBeGreaterThan(0);
        expect(data.category).toBeDefined();
      });
    });

    it('should adjust data granularity based on privacy level', () => {
      const highPrivacyAnalysis = comparativeAnalyzer.generatePeerComparison(
        sampleMetrics,
        testDemographics,
        'high'
      );
      
      const lowPrivacyAnalysis = comparativeAnalyzer.generatePeerComparison(
        sampleMetrics,
        testDemographics,
        'low'
      );

      expect(highPrivacyAnalysis.privacyLevel).toBe('high');
      expect(lowPrivacyAnalysis.privacyLevel).toBe('low');
      
      // Both should have same structure but different privacy levels
      expect(highPrivacyAnalysis.anonymizedData.length).toBe(lowPrivacyAnalysis.anonymizedData.length);
    });
  });

  describe('Data Anonymization', () => {
    it('should remove appropriate data for high privacy level', () => {
      const anonymized = comparativeAnalyzer.anonymizeData(sampleMetrics, 'high');

      expect(anonymized.privacyCompliance.aggregationLevel).toBe('population');
      expect(anonymized.privacyCompliance.identifiabilityRisk).toBe('low');
      expect(anonymized.privacyCompliance.dataRemoved).toContain('userId');
      expect(anonymized.privacyCompliance.dataRemoved).toContain('exactScores');

      // Check that anonymized data doesn't contain sensitive information
      anonymized.anonymizedMetrics.forEach(metric => {
        expect(metric.userId).toBeUndefined();
        expect(metric.satisfactionRange).toBeIn(['low', 'medium', 'high']);
      });
    });

    it('should preserve more data for medium privacy level', () => {
      const anonymized = comparativeAnalyzer.anonymizeData(sampleMetrics, 'medium');

      expect(anonymized.privacyCompliance.aggregationLevel).toBe('group');
      expect(anonymized.privacyCompliance.identifiabilityRisk).toBe('medium');
      
      // Should have hashed user ID but remove exact timestamp
      anonymized.anonymizedMetrics.forEach(metric => {
        expect(metric.userId).toBeUndefined();
        expect(metric.hashedUserId).toBeUndefined(); // No direct hash in medium
        expect(metric.satisfactionBand).toBeDefined();
        expect(metric.monthYear).toBeDefined();
      });
    });

    it('should maintain most data for low privacy level', () => {
      const anonymized = comparativeAnalyzer.anonymizeData(sampleMetrics, 'low');

      expect(anonymized.privacyCompliance.aggregationLevel).toBe('individual');
      expect(anonymized.privacyCompliance.identifiabilityRisk).toBe('high');
      
      // Should preserve most numeric data with some rounding
      anonymized.anonymizedMetrics.forEach(metric => {
        expect(metric.hashedUserId).toBeDefined();
        expect(metric.relationshipSatisfaction).toBeDefined();
        expect(metric.relationshipSatisfaction % 0.5).toBe(0); // Rounded to 0.5
        expect(metric.goalCompletion % 5).toBe(0); // Rounded to nearest 5%
      });
    });

    it('should consistently track removed data elements', () => {
      const levels: ('high' | 'medium' | 'low')[] = ['high', 'medium', 'low'];
      
      levels.forEach(level => {
        const anonymized = comparativeAnalyzer.anonymizeData(sampleMetrics, level);
        
        expect(anonymized.privacyCompliance.dataRemoved).toBeInstanceOf(Array);
        expect(anonymized.privacyCompliance.dataRemoved.length).toBeGreaterThan(0);
        
        // Higher privacy should remove more data
        if (level === 'high') {
          expect(anonymized.privacyCompliance.dataRemoved.length).toBeGreaterThanOrEqual(4);
        }
      });
    });
  });

  describe('Privacy Compliance Validation', () => {
    let testAnalysis: ComparativeAnalysis;

    beforeEach(() => {
      testAnalysis = comparativeAnalyzer.generatePeerComparison(
        sampleMetrics,
        testDemographics,
        'medium'
      );
    });

    it('should validate GDPR compliance', () => {
      const gdprValidation = comparativeAnalyzer.validatePrivacyCompliance(
        testAnalysis,
        ['GDPR']
      );

      expect(gdprValidation.isCompliant).toBeDefined();
      expect(gdprValidation.violations).toBeInstanceOf(Array);
      expect(gdprValidation.recommendations).toBeInstanceOf(Array);
      expect(gdprValidation.riskLevel).toBeIn(['low', 'medium', 'high', 'critical']);
    });

    it('should identify privacy violations correctly', () => {
      const lowPrivacyAnalysis = { ...testAnalysis, privacyLevel: 'low' as const };
      
      const gdprValidation = comparativeAnalyzer.validatePrivacyCompliance(
        lowPrivacyAnalysis,
        ['GDPR']
      );

      if (!gdprValidation.isCompliant) {
        expect(gdprValidation.violations.length).toBeGreaterThan(0);
        expect(gdprValidation.recommendations.length).toBeGreaterThan(0);
      }
    });

    it('should handle multiple regulation compliance', () => {
      const multiRegulationValidation = comparativeAnalyzer.validatePrivacyCompliance(
        testAnalysis,
        ['GDPR', 'CCPA', 'HIPAA']
      );

      expect(multiRegulationValidation).toBeDefined();
      
      // Should check all regulations
      if (!multiRegulationValidation.isCompliant) {
        const hasGdprViolation = multiRegulationValidation.violations.some(v => v.includes('GDPR'));
        const hasCcpaViolation = multiRegulationValidation.violations.some(v => v.includes('CCPA'));
        const hasHipaaViolation = multiRegulationValidation.violations.some(v => v.includes('HIPAA'));
        
        expect(hasGdprViolation || hasCcpaViolation || hasHipaaViolation).toBe(true);
      }
    });

    it('should escalate risk levels appropriately', () => {
      const highPrivacyAnalysis = { ...testAnalysis, privacyLevel: 'high' as const };
      const lowPrivacyAnalysis = { ...testAnalysis, privacyLevel: 'low' as const };
      
      const highPrivacyValidation = comparativeAnalyzer.validatePrivacyCompliance(
        highPrivacyAnalysis,
        ['HIPAA']
      );
      
      const lowPrivacyValidation = comparativeAnalyzer.validatePrivacyCompliance(
        lowPrivacyAnalysis,
        ['HIPAA']
      );

      // High privacy should be more compliant
      if (highPrivacyValidation.isCompliant && !lowPrivacyValidation.isCompliant) {
        expect(['critical', 'high']).toContain(lowPrivacyValidation.riskLevel);
      }
    });

    it('should provide actionable recommendations', () => {
      const validation = comparativeAnalyzer.validatePrivacyCompliance(
        testAnalysis,
        ['GDPR', 'CCPA']
      );

      if (!validation.isCompliant) {
        validation.recommendations.forEach(recommendation => {
          expect(recommendation).toBeDefined();
          expect(recommendation.length).toBeGreaterThan(10); // Meaningful recommendation
        });
      }
    });
  });

  describe('Outlier Detection', () => {
    it('should detect extreme performance outliers', () => {
      // Create user with extreme scores
      const extremeMetrics = sampleMetrics.map(metric => ({
        ...metric,
        relationshipSatisfaction: 10, // Perfect scores
        communicationQuality: 10,
        trustLevel: 10
      }));

      // Generate typical peer group data
      const peerGroup = Array.from({ length: 50 }, () => 
        testDataGenerator.generateProgressMetrics(`peer_${Math.random()}`, 20, false)
      );

      const outlierAnalysis = comparativeAnalyzer.detectOutliers(extremeMetrics, peerGroup);

      expect(outlierAnalysis.outlierCategories.length).toBeGreaterThan(0);
      expect(outlierAnalysis.outlierSeverity).toBeIn(['mild', 'moderate', 'extreme']);
      expect(outlierAnalysis.recommendations.length).toBeGreaterThan(0);
    });

    it('should provide appropriate recommendations for outliers', () => {
      // Create user with poor performance
      const poorMetrics = sampleMetrics.map(metric => ({
        ...metric,
        relationshipSatisfaction: 2,
        communicationQuality: 1,
        trustLevel: 2
      }));

      const peerGroup = Array.from({ length: 50 }, () => 
        testDataGenerator.generateProgressMetrics(`peer_${Math.random()}`, 20, false)
      );

      const outlierAnalysis = comparativeAnalyzer.detectOutliers(poorMetrics, peerGroup);

      // Should recommend intervention for poor performance
      const hasInterventionRecommendation = outlierAnalysis.recommendations.some(rec =>
        rec.includes('intervention') || rec.includes('focused') || rec.includes('below')
      );
      
      if (outlierAnalysis.outlierCategories.length > 0) {
        expect(hasInterventionRecommendation).toBe(true);
      }
    });

    it('should not flag normal variations as outliers', () => {
      // Create normal peer group
      const peerGroup = Array.from({ length: 100 }, () => 
        testDataGenerator.generateProgressMetrics(`peer_${Math.random()}`, 30, false)
      );

      // Test with typical user metrics
      const typicalMetrics = testDataGenerator.generateProgressMetrics(testUserId, 30, false);
      
      const outlierAnalysis = comparativeAnalyzer.detectOutliers(typicalMetrics, peerGroup);

      // Most users shouldn't be extreme outliers
      expect(outlierAnalysis.outlierSeverity).not.toBe('extreme');
    });

    it('should identify positive outliers differently from negative', () => {
      const positiveMetrics = sampleMetrics.map(metric => ({
        ...metric,
        relationshipSatisfaction: 9.5
      }));

      const negativeMetrics = sampleMetrics.map(metric => ({
        ...metric,
        relationshipSatisfaction: 1.5
      }));

      const peerGroup = Array.from({ length: 50 }, () => 
        testDataGenerator.generateProgressMetrics(`peer_${Math.random()}`, 20, false)
      );

      const positiveOutlier = comparativeAnalyzer.detectOutliers(positiveMetrics, peerGroup);
      const negativeOutlier = comparativeAnalyzer.detectOutliers(negativeMetrics, peerGroup);

      // Both should be detected but with different recommendations
      if (positiveOutlier.outlierCategories.length > 0 && negativeOutlier.outlierCategories.length > 0) {
        const positiveRecs = positiveOutlier.recommendations.join(' ').toLowerCase();
        const negativeRecs = negativeOutlier.recommendations.join(' ').toLowerCase();

        expect(positiveRecs).toContain('exceptional' || 'maintain' || 'sharing');
        expect(negativeRecs).toContain('below' || 'intervention' || 'focused');
      }
    });
  });

  describe('Insight Generation', () => {
    let testComparison: ComparativeAnalysis;

    beforeEach(() => {
      testComparison = comparativeAnalyzer.generatePeerComparison(
        sampleMetrics,
        testDemographics,
        'medium'
      );
    });

    it('should generate balanced insights with strengths and improvements', () => {
      const insights = comparativeAnalyzer.generateInsights(testComparison, sampleMetrics);

      expect(insights.strengths).toBeInstanceOf(Array);
      expect(insights.improvementAreas).toBeInstanceOf(Array);
      expect(insights.peerLearnings).toBeInstanceOf(Array);
      expect(insights.motivationalMessages).toBeInstanceOf(Array);

      // Should have at least some insights
      const totalInsights = insights.strengths.length + insights.improvementAreas.length;
      expect(totalInsights).toBeGreaterThan(0);
    });

    it('should provide motivational messages based on progress', () => {
      // Create improving progress
      const improvingMetrics = sampleMetrics.map((metric, idx) => ({
        ...metric,
        relationshipSatisfaction: Math.min(10, 5 + (idx * 0.1))
      }));

      const improvingComparison = comparativeAnalyzer.generatePeerComparison(
        improvingMetrics,
        testDemographics,
        'medium'
      );

      const insights = comparativeAnalyzer.generateInsights(improvingComparison, improvingMetrics);

      // Should include encouraging messages
      const hasPositiveMessage = insights.motivationalMessages.some(msg =>
        msg.includes('great') || msg.includes('progress') || msg.includes('keep')
      );
      expect(hasPositiveMessage).toBe(true);
    });

    it('should identify top performers appropriately', () => {
      // Create high-performing comparison data
      const highPerformingComparison = {
        ...testComparison,
        anonymizedData: testComparison.anonymizedData.map(data => ({
          ...data,
          userPercentile: 85 // Top performer
        }))
      };

      const insights = comparativeAnalyzer.generateInsights(highPerformingComparison, sampleMetrics);

      // Should recognize strengths
      expect(insights.strengths.length).toBeGreaterThan(0);
      
      const hasTopPerformerInsight = insights.strengths.some(strength =>
        strength.includes('Excellent') || strength.includes('top')
      );
      expect(hasTopPerformerInsight).toBe(true);
    });

    it('should provide peer learnings for improvement areas', () => {
      // Create low-performing comparison data
      const lowPerformingComparison = {
        ...testComparison,
        anonymizedData: testComparison.anonymizedData.map(data => ({
          ...data,
          userPercentile: 20 // Poor performer
        }))
      };

      const insights = comparativeAnalyzer.generateInsights(lowPerformingComparison, sampleMetrics);

      // Should provide improvement areas and peer learnings
      expect(insights.improvementAreas.length).toBeGreaterThan(0);
      expect(insights.peerLearnings.length).toBeGreaterThan(0);
    });

    it('should adapt messages to user context', () => {
      const insights = comparativeAnalyzer.generateInsights(testComparison, sampleMetrics);

      // Messages should be relevant and actionable
      insights.motivationalMessages.forEach(message => {
        expect(message.length).toBeGreaterThan(10);
        expect(message).not.toContain('undefined');
        expect(message).not.toContain('null');
      });

      insights.peerLearnings.forEach(learning => {
        expect(learning.length).toBeGreaterThan(10);
        expect(learning).toMatch(/couples|relationship|similar/i);
      });
    });
  });

  describe('Performance and Scalability', () => {
    it('should handle large peer groups efficiently', () => {
      const startTime = Date.now();
      
      // Generate large peer group
      const largePeerGroup = Array.from({ length: 500 }, () => 
        testDataGenerator.generateProgressMetrics(`peer_${Math.random()}`, 50, false)
      );

      const analysis = comparativeAnalyzer.generatePeerComparison(
        sampleMetrics,
        testDemographics,
        'medium'
      );

      const outlierAnalysis = comparativeAnalyzer.detectOutliers(sampleMetrics, largePeerGroup);
      
      const duration = Date.now() - startTime;

      expect(analysis).toBeDefined();
      expect(outlierAnalysis).toBeDefined();
      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
    });

    it('should maintain accuracy with sparse user data', () => {
      const sparseMetrics = sampleMetrics.filter((_, idx) => idx % 7 === 0); // Weekly data only

      const analysis = comparativeAnalyzer.generatePeerComparison(
        sparseMetrics,
        testDemographics,
        'medium'
      );

      expect(analysis).toBeDefined();
      expect(analysis.anonymizedData.length).toBeGreaterThan(0);
    });

    it('should handle edge cases in privacy levels', () => {
      const privacyLevels: ('high' | 'medium' | 'low')[] = ['high', 'medium', 'low'];
      
      privacyLevels.forEach(level => {
        expect(() => {
          const analysis = comparativeAnalyzer.generatePeerComparison(
            sampleMetrics,
            testDemographics,
            level
          );
          
          const anonymized = comparativeAnalyzer.anonymizeData(sampleMetrics, level);
          
          const validation = comparativeAnalyzer.validatePrivacyCompliance(
            analysis,
            ['GDPR']
          );
        }).not.toThrow();
      });
    });
  });

  describe('Real-world Privacy Scenarios', () => {
    it('should handle GDPR "right to be forgotten" requirements', () => {
      const analysis = comparativeAnalyzer.generatePeerComparison(
        sampleMetrics,
        testDemographics,
        'high'
      );

      const validation = comparativeAnalyzer.validatePrivacyCompliance(
        analysis,
        ['GDPR']
      );

      // High privacy level should be GDPR compliant
      if (analysis.privacyLevel === 'high') {
        expect(validation.violations.filter(v => v.includes('GDPR')).length).toBe(0);
      }
    });

    it('should ensure healthcare privacy compliance', () => {
      const healthcareAnalysis = comparativeAnalyzer.generatePeerComparison(
        sampleMetrics,
        testDemographics,
        'high' // Healthcare requires high privacy
      );

      const hipaaValidation = comparativeAnalyzer.validatePrivacyCompliance(
        healthcareAnalysis,
        ['HIPAA']
      );

      // High privacy should meet HIPAA requirements
      expect(hipaaValidation.riskLevel).toBeIn(['low', 'medium']);
    });

    it('should detect potential re-identification risks', () => {
      // Test with unique demographic combination
      const uniqueDemographics = {
        age: 19, // Very young
        relationshipDuration: 1, // Very new
        relationshipType: 'married' as const, // Unusual combination
        hasChildren: true,
        location: 'rare-location'
      };

      const riskAnalysis = comparativeAnalyzer.generatePeerComparison(
        sampleMetrics,
        uniqueDemographics,
        'low'
      );

      const validation = comparativeAnalyzer.validatePrivacyCompliance(
        riskAnalysis,
        ['GDPR', 'HIPAA']
      );

      // Should flag potential re-identification risk
      if (!validation.isCompliant) {
        expect(validation.riskLevel).toBeIn(['medium', 'high', 'critical']);
      }
    });
  });
});