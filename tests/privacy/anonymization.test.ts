import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { testDataGenerator } from '../fixtures/test-data-generator';
import type { ProgressMetrics, UserProfile } from '../fixtures/test-data-generator';

interface PrivacyEngine {
  anonymizeUserData(
    userData: any,
    anonymizationLevel: 'basic' | 'standard' | 'advanced' | 'maximum'
  ): {
    anonymizedData: any;
    removedFields: string[];
    transformedFields: Record<string, string>;
    privacyScore: number; // 0-100, higher = more private
    reidentificationRisk: 'low' | 'medium' | 'high' | 'critical';
  };

  applyDifferentialPrivacy(
    dataset: ProgressMetrics[],
    epsilon: number, // Privacy budget
    queries: Array<{ type: 'mean' | 'count' | 'sum'; field: string }>
  ): {
    noisyResults: Record<string, number>;
    privacyBudgetUsed: number;
    utilityLoss: number; // 0-1, lower is better
  };

  detectQuasiIdentifiers(
    dataset: any[],
    sensitiveAttributes: string[]
  ): {
    quasiIdentifiers: string[];
    uniquenessRisk: Record<string, number>; // Risk score per combination
    kAnonymityLevel: number; // Minimum group size
    recommendations: string[];
  };

  enforceKAnonymity(
    dataset: any[],
    quasiIdentifiers: string[],
    k: number
  ): {
    anonymizedDataset: any[];
    suppressedRecords: number;
    generalizedFields: Record<string, string[]>;
    informationLoss: number; // 0-1 scale
  };

  validateGDPRCompliance(
    processedData: any,
    originalConsent: {
      dataProcessing: boolean;
      analytics: boolean;
      sharing: boolean;
      retention: number; // days
    },
    dataAge: number // days
  ): {
    isCompliant: boolean;
    violations: Array<{
      type: 'consent' | 'retention' | 'purpose' | 'minimization';
      description: string;
      severity: 'low' | 'medium' | 'high' | 'critical';
      remediation: string;
    }>;
    complianceScore: number; // 0-100
  };

  performPrivacyAudit(
    system: {
      dataStorage: any[];
      processedData: any[];
      sharedData: any[];
      retentionPolicies: Record<string, number>;
    }
  ): {
    overallRisk: 'low' | 'medium' | 'high' | 'critical';
    findings: Array<{
      category: 'data_leakage' | 'insufficient_anonymization' | 'policy_violation' | 'security_risk';
      description: string;
      impact: 'low' | 'medium' | 'high' | 'critical';
      recommendation: string;
    }>;
    privacyScore: number;
    auditTimestamp: Date;
  };
}

class MockPrivacyEngine implements PrivacyEngine {
  private readonly sensitiveFields = [
    'userId', 'email', 'phone', 'address', 'name', 'ipAddress', 
    'deviceId', 'sessionId', 'timestamp', 'location'
  ];

  private readonly quasiIdentifierFields = [
    'age', 'zipCode', 'gender', 'relationshipDuration', 'hasChildren',
    'occupation', 'income', 'education'
  ];

  anonymizeUserData(
    userData: any,
    anonymizationLevel: 'basic' | 'standard' | 'advanced' | 'maximum'
  ) {
    const anonymizedData = { ...userData };
    const removedFields: string[] = [];
    const transformedFields: Record<string, string> = {};

    switch (anonymizationLevel) {
      case 'basic':
        return this.basicAnonymization(anonymizedData, removedFields, transformedFields);
      case 'standard':
        return this.standardAnonymization(anonymizedData, removedFields, transformedFields);
      case 'advanced':
        return this.advancedAnonymization(anonymizedData, removedFields, transformedFields);
      case 'maximum':
        return this.maximumAnonymization(anonymizedData, removedFields, transformedFields);
    }
  }

  applyDifferentialPrivacy(
    dataset: ProgressMetrics[],
    epsilon: number,
    queries: Array<{ type: 'mean' | 'count' | 'sum'; field: string }>
  ) {
    const noisyResults: Record<string, number> = {};
    let privacyBudgetUsed = 0;
    let totalUtilityLoss = 0;

    queries.forEach(query => {
      const queryEpsilon = epsilon / queries.length; // Split budget evenly
      const { result, utilityLoss } = this.executePrivateQuery(dataset, query, queryEpsilon);
      
      noisyResults[`${query.type}_${query.field}`] = result;
      privacyBudgetUsed += queryEpsilon;
      totalUtilityLoss += utilityLoss;
    });

    const avgUtilityLoss = totalUtilityLoss / queries.length;

    return {
      noisyResults,
      privacyBudgetUsed,
      utilityLoss: avgUtilityLoss
    };
  }

  detectQuasiIdentifiers(
    dataset: any[],
    sensitiveAttributes: string[]
  ) {
    const quasiIdentifiers: string[] = [];
    const uniquenessRisk: Record<string, number> = {};
    
    // Identify potential quasi-identifiers
    const allFields = Object.keys(dataset[0] || {});
    const candidateQIs = allFields.filter(field => 
      !sensitiveAttributes.includes(field) && 
      this.quasiIdentifierFields.includes(field)
    );

    // Analyze combinations
    for (let i = 1; i <= Math.min(3, candidateQIs.length); i++) {
      const combinations = this.getCombinations(candidateQIs, i);
      
      combinations.forEach(combo => {
        const uniqueness = this.calculateUniqueness(dataset, combo);
        const comboKey = combo.join('_');
        uniquenessRisk[comboKey] = uniqueness;
        
        if (uniqueness > 0.1 && !quasiIdentifiers.includes(comboKey)) { // 10% uniqueness threshold
          quasiIdentifiers.push(comboKey);
        }
      });
    }

    const kAnonymityLevel = this.calculateKAnonymity(dataset, candidateQIs);
    const recommendations = this.generateQIRecommendations(quasiIdentifiers, uniquenessRisk, kAnonymityLevel);

    return {
      quasiIdentifiers,
      uniquenessRisk,
      kAnonymityLevel,
      recommendations
    };
  }

  enforceKAnonymity(
    dataset: any[],
    quasiIdentifiers: string[],
    k: number
  ) {
    const workingDataset = [...dataset];
    let suppressedRecords = 0;
    const generalizedFields: Record<string, string[]> = {};
    
    // Group records by quasi-identifier combinations
    const groups = this.groupByQuasiIdentifiers(workingDataset, quasiIdentifiers);
    
    const anonymizedDataset: any[] = [];
    
    Object.entries(groups).forEach(([groupKey, records]) => {
      if (records.length >= k) {
        // Group meets k-anonymity, apply generalization
        const generalizedGroup = this.generalizeGroup(records, quasiIdentifiers);
        anonymizedDataset.push(...generalizedGroup.records);
        
        Object.entries(generalizedGroup.generalizations).forEach(([field, values]) => {
          if (!generalizedFields[field]) generalizedFields[field] = [];
          generalizedFields[field].push(...values);
        });
      } else {
        // Group too small, suppress or merge
        if (records.length === 1) {
          suppressedRecords += records.length;
        } else {
          // Try to merge with similar groups
          const mergedRecords = this.mergeSmallGroups(records, quasiIdentifiers);
          anonymizedDataset.push(...mergedRecords);
        }
      }
    });

    const informationLoss = this.calculateInformationLoss(dataset, anonymizedDataset, suppressedRecords);

    return {
      anonymizedDataset,
      suppressedRecords,
      generalizedFields,
      informationLoss
    };
  }

  validateGDPRCompliance(
    processedData: any,
    originalConsent: {
      dataProcessing: boolean;
      analytics: boolean;
      sharing: boolean;
      retention: number;
    },
    dataAge: number
  ) {
    const violations: Array<{
      type: 'consent' | 'retention' | 'purpose' | 'minimization';
      description: string;
      severity: 'low' | 'medium' | 'high' | 'critical';
      remediation: string;
    }> = [];

    // Check retention compliance
    if (dataAge > originalConsent.retention) {
      violations.push({
        type: 'retention',
        description: `Data retained for ${dataAge} days exceeds consented ${originalConsent.retention} days`,
        severity: 'high',
        remediation: 'Delete data immediately or obtain new consent'
      });
    }

    // Check purpose limitation
    if (this.hasAnalyticsData(processedData) && !originalConsent.analytics) {
      violations.push({
        type: 'purpose',
        description: 'Analytics processing performed without explicit consent',
        severity: 'critical',
        remediation: 'Remove analytics data and obtain proper consent'
      });
    }

    if (this.hasSharedData(processedData) && !originalConsent.sharing) {
      violations.push({
        type: 'purpose',
        description: 'Data sharing detected without user consent',
        severity: 'critical',
        remediation: 'Stop data sharing and obtain explicit consent'
      });
    }

    // Check data minimization
    const excessiveDataFields = this.identifyExcessiveData(processedData);
    if (excessiveDataFields.length > 0) {
      violations.push({
        type: 'minimization',
        description: `Excessive data collection: ${excessiveDataFields.join(', ')}`,
        severity: 'medium',
        remediation: 'Remove unnecessary data fields'
      });
    }

    // Check consent validity
    if (!originalConsent.dataProcessing) {
      violations.push({
        type: 'consent',
        description: 'Data processing performed without basic consent',
        severity: 'critical',
        remediation: 'Obtain valid consent or delete all data'
      });
    }

    const isCompliant = violations.length === 0;
    const complianceScore = Math.max(0, 100 - (violations.length * 20) - 
      violations.filter(v => v.severity === 'critical').length * 30);

    return {
      isCompliant,
      violations,
      complianceScore
    };
  }

  performPrivacyAudit(
    system: {
      dataStorage: any[];
      processedData: any[];
      sharedData: any[];
      retentionPolicies: Record<string, number>;
    }
  ) {
    const findings: Array<{
      category: 'data_leakage' | 'insufficient_anonymization' | 'policy_violation' | 'security_risk';
      description: string;
      impact: 'low' | 'medium' | 'high' | 'critical';
      recommendation: string;
    }> = [];

    // Check for data leakage
    const leakageFindings = this.auditDataLeakage(system);
    findings.push(...leakageFindings);

    // Check anonymization quality
    const anonymizationFindings = this.auditAnonymization(system);
    findings.push(...anonymizationFindings);

    // Check policy compliance
    const policyFindings = this.auditPolicyCompliance(system);
    findings.push(...policyFindings);

    // Check security risks
    const securityFindings = this.auditSecurityRisks(system);
    findings.push(...securityFindings);

    // Calculate overall risk
    const criticalCount = findings.filter(f => f.impact === 'critical').length;
    const highCount = findings.filter(f => f.impact === 'high').length;
    const mediumCount = findings.filter(f => f.impact === 'medium').length;

    let overallRisk: 'low' | 'medium' | 'high' | 'critical';
    if (criticalCount > 0) overallRisk = 'critical';
    else if (highCount > 2) overallRisk = 'high';
    else if (highCount > 0 || mediumCount > 3) overallRisk = 'medium';
    else overallRisk = 'low';

    const privacyScore = Math.max(0, 100 - (criticalCount * 40) - (highCount * 20) - (mediumCount * 10));

    return {
      overallRisk,
      findings,
      privacyScore,
      auditTimestamp: new Date()
    };
  }

  // Private helper methods
  private basicAnonymization(data: any, removedFields: string[], transformedFields: Record<string, string>) {
    // Remove direct identifiers
    this.sensitiveFields.forEach(field => {
      if (data[field] !== undefined) {
        delete data[field];
        removedFields.push(field);
      }
    });

    const privacyScore = 40;
    const reidentificationRisk = 'medium';

    return {
      anonymizedData: data,
      removedFields,
      transformedFields,
      privacyScore,
      reidentificationRisk
    };
  }

  private standardAnonymization(data: any, removedFields: string[], transformedFields: Record<string, string>) {
    // Basic anonymization plus generalization
    const result = this.basicAnonymization(data, removedFields, transformedFields);
    
    // Generalize age ranges
    if (data.age) {
      const ageRange = this.generalizeAge(data.age);
      result.anonymizedData.ageRange = ageRange;
      delete result.anonymizedData.age;
      transformedFields.age = 'ageRange';
    }

    // Generalize location to region
    if (data.zipCode || data.location) {
      result.anonymizedData.region = 'North America'; // Simplified
      delete result.anonymizedData.zipCode;
      delete result.anonymizedData.location;
      transformedFields.zipCode = 'region';
      transformedFields.location = 'region';
    }

    return {
      ...result,
      privacyScore: 60,
      reidentificationRisk: 'low'
    };
  }

  private advancedAnonymization(data: any, removedFields: string[], transformedFields: Record<string, string>) {
    const result = this.standardAnonymization(data, removedFields, transformedFields);
    
    // Add noise to numeric values
    ['relationshipSatisfaction', 'communicationQuality', 'trustLevel'].forEach(field => {
      if (result.anonymizedData[field] !== undefined) {
        const noise = (Math.random() - 0.5) * 0.5; // ±0.25 noise
        result.anonymizedData[field] = Math.max(0, Math.min(10, result.anonymizedData[field] + noise));
        transformedFields[field] = 'noisy_' + field;
      }
    });

    // Temporal generalization
    if (result.anonymizedData.timestamp) {
      const date = new Date(result.anonymizedData.timestamp);
      result.anonymizedData.weekOfYear = this.getWeekOfYear(date);
      delete result.anonymizedData.timestamp;
      transformedFields.timestamp = 'weekOfYear';
    }

    return {
      ...result,
      privacyScore: 80,
      reidentificationRisk: 'low'
    };
  }

  private maximumAnonymization(data: any, removedFields: string[], transformedFields: Record<string, string>) {
    const result = this.advancedAnonymization(data, removedFields, transformedFields);
    
    // Extreme generalization - only keep broad categories
    const categoryMapping: Record<string, string> = {
      'relationshipSatisfaction': this.categorizeScore(result.anonymizedData.relationshipSatisfaction),
      'communicationQuality': this.categorizeScore(result.anonymizedData.communicationQuality),
      'trustLevel': this.categorizeScore(result.anonymizedData.trustLevel)
    };

    Object.entries(categoryMapping).forEach(([field, category]) => {
      if (result.anonymizedData[field] !== undefined) {
        result.anonymizedData[field + '_category'] = category;
        delete result.anonymizedData[field];
        transformedFields[field] = field + '_category';
      }
    });

    return {
      ...result,
      privacyScore: 95,
      reidentificationRisk: 'low'
    };
  }

  private executePrivateQuery(
    dataset: ProgressMetrics[],
    query: { type: 'mean' | 'count' | 'sum'; field: string },
    epsilon: number
  ) {
    let trueResult: number;
    
    switch (query.type) {
      case 'mean':
        trueResult = dataset.reduce((sum, item) => sum + (item[query.field as keyof ProgressMetrics] as number || 0), 0) / dataset.length;
        break;
      case 'count':
        trueResult = dataset.length;
        break;
      case 'sum':
        trueResult = dataset.reduce((sum, item) => sum + (item[query.field as keyof ProgressMetrics] as number || 0), 0);
        break;
    }

    // Add Laplace noise
    const sensitivity = this.calculateSensitivity(query);
    const noise = this.generateLaplaceNoise(sensitivity / epsilon);
    const noisyResult = trueResult + noise;
    
    const utilityLoss = Math.abs(noise) / Math.max(Math.abs(trueResult), 1);

    return {
      result: noisyResult,
      utilityLoss: Math.min(1, utilityLoss)
    };
  }

  private calculateSensitivity(query: { type: string; field: string }): number {
    // Simplified sensitivity calculation
    const sensitivities: Record<string, number> = {
      'relationshipSatisfaction': 10, // Max possible change
      'communicationQuality': 10,
      'trustLevel': 10,
      'goalCompletion': 100
    };
    
    return sensitivities[query.field] || 1;
  }

  private generateLaplaceNoise(scale: number): number {
    // Generate Laplace noise using inverse CDF
    const u = Math.random() - 0.5;
    return -Math.sign(u) * scale * Math.log(1 - 2 * Math.abs(u));
  }

  private getCombinations<T>(arr: T[], size: number): T[][] {
    if (size === 1) return arr.map(item => [item]);
    
    const combinations: T[][] = [];
    for (let i = 0; i <= arr.length - size; i++) {
      const head = arr[i];
      const tailCombinations = this.getCombinations(arr.slice(i + 1), size - 1);
      tailCombinations.forEach(tail => combinations.push([head, ...tail]));
    }
    
    return combinations;
  }

  private calculateUniqueness(dataset: any[], fields: string[]): number {
    const combinations = new Set();
    
    dataset.forEach(record => {
      const combo = fields.map(field => record[field]).join('|');
      combinations.add(combo);
    });
    
    return combinations.size / dataset.length;
  }

  private calculateKAnonymity(dataset: any[], quasiIdentifiers: string[]): number {
    const groups = this.groupByQuasiIdentifiers(dataset, quasiIdentifiers);
    const groupSizes = Object.values(groups).map(group => group.length);
    
    return groupSizes.length > 0 ? Math.min(...groupSizes) : 0;
  }

  private groupByQuasiIdentifiers(dataset: any[], fields: string[]): Record<string, any[]> {
    const groups: Record<string, any[]> = {};
    
    dataset.forEach(record => {
      const key = fields.map(field => record[field] || 'null').join('|');
      if (!groups[key]) groups[key] = [];
      groups[key].push(record);
    });
    
    return groups;
  }

  private generalizeGroup(records: any[], quasiIdentifiers: string[]): {
    records: any[];
    generalizations: Record<string, string[]>;
  } {
    const generalizations: Record<string, string[]> = {};
    const generalizedRecords = records.map(record => ({ ...record }));
    
    quasiIdentifiers.forEach(field => {
      const values = records.map(r => r[field]).filter(v => v !== undefined);
      if (values.length > 0) {
        const generalizedValue = this.generalizeValues(values);
        generalizations[field] = [generalizedValue];
        
        generalizedRecords.forEach(record => {
          record[field] = generalizedValue;
        });
      }
    });
    
    return { records: generalizedRecords, generalizations };
  }

  private generalizeValues(values: any[]): string {
    if (values.length === 0) return 'unknown';
    
    // For numbers, create ranges
    if (typeof values[0] === 'number') {
      const min = Math.min(...values);
      const max = Math.max(...values);
      return `${min}-${max}`;
    }
    
    // For strings, find common prefix or use "various"
    const commonPrefix = this.findCommonPrefix(values.map(v => String(v)));
    return commonPrefix || 'various';
  }

  private findCommonPrefix(strings: string[]): string {
    if (strings.length === 0) return '';
    
    let prefix = '';
    for (let i = 0; i < strings[0].length; i++) {
      const char = strings[0][i];
      if (strings.every(s => s[i] === char)) {
        prefix += char;
      } else {
        break;
      }
    }
    
    return prefix.length > 2 ? prefix : '';
  }

  private mergeSmallGroups(records: any[], quasiIdentifiers: string[]): any[] {
    // Simplified: just generalize the small group
    return this.generalizeGroup(records, quasiIdentifiers).records;
  }

  private calculateInformationLoss(original: any[], anonymized: any[], suppressedCount: number): number {
    const totalRecords = original.length;
    const suppressionLoss = suppressedCount / totalRecords;
    const generalizationLoss = 0.3; // Simplified estimate
    
    return Math.min(1, suppressionLoss + generalizationLoss);
  }

  private hasAnalyticsData(data: any): boolean {
    return data.analyticsFields && data.analyticsFields.length > 0;
  }

  private hasSharedData(data: any): boolean {
    return data.sharedWith && data.sharedWith.length > 0;
  }

  private identifyExcessiveData(data: any): string[] {
    const necessaryFields = ['userId', 'relationshipSatisfaction', 'communicationQuality', 'timestamp'];
    const allFields = Object.keys(data);
    
    return allFields.filter(field => !necessaryFields.includes(field) && 
      !field.startsWith('anonymous') && field.length > 20); // Arbitrary excessive field detection
  }

  private auditDataLeakage(system: any): any[] {
    const findings = [];
    
    // Check for PII in processed data
    if (this.containsPII(system.processedData)) {
      findings.push({
        category: 'data_leakage',
        description: 'PII detected in processed analytics data',
        impact: 'high',
        recommendation: 'Remove or anonymize PII in processed data'
      });
    }
    
    // Check shared data
    if (system.sharedData.some((data: any) => this.containsPII(data))) {
      findings.push({
        category: 'data_leakage',
        description: 'PII found in shared datasets',
        impact: 'critical',
        recommendation: 'Immediately stop sharing PII and review data sharing agreements'
      });
    }
    
    return findings;
  }

  private auditAnonymization(system: any): any[] {
    const findings = [];
    
    // Check k-anonymity
    system.processedData.forEach((dataset: any[], index: number) => {
      const kLevel = this.calculateKAnonymity(dataset, this.quasiIdentifierFields);
      if (kLevel < 3) {
        findings.push({
          category: 'insufficient_anonymization',
          description: `Dataset ${index} has k-anonymity level of ${kLevel} (minimum recommended: 3)`,
          impact: 'high',
          recommendation: 'Increase k-anonymity through suppression or generalization'
        });
      }
    });
    
    return findings;
  }

  private auditPolicyCompliance(system: any): any[] {
    const findings = [];
    
    // Check retention policies
    Object.entries(system.retentionPolicies).forEach(([dataType, maxDays]) => {
      const oldData = system.dataStorage.filter((record: any) => 
        record.dataType === dataType && 
        (Date.now() - new Date(record.timestamp).getTime()) / (1000 * 60 * 60 * 24) > maxDays
      );
      
      if (oldData.length > 0) {
        findings.push({
          category: 'policy_violation',
          description: `${oldData.length} ${dataType} records exceed retention period of ${maxDays} days`,
          impact: 'medium',
          recommendation: 'Delete expired data according to retention policy'
        });
      }
    });
    
    return findings;
  }

  private auditSecurityRisks(system: any): any[] {
    const findings = [];
    
    // Check for unencrypted sensitive data
    if (system.dataStorage.some((record: any) => !record.encrypted && this.containsPII(record))) {
      findings.push({
        category: 'security_risk',
        description: 'Unencrypted PII found in data storage',
        impact: 'critical',
        recommendation: 'Encrypt all PII at rest'
      });
    }
    
    return findings;
  }

  private containsPII(data: any): boolean {
    if (!data || typeof data !== 'object') return false;
    
    const piiFields = ['email', 'phone', 'name', 'address', 'ssn', 'creditCard'];
    return Object.keys(data).some(field => 
      piiFields.some(piiField => field.toLowerCase().includes(piiField))
    );
  }

  private generalizeAge(age: number): string {
    if (age < 25) return '18-24';
    if (age < 35) return '25-34';
    if (age < 45) return '35-44';
    if (age < 55) return '45-54';
    return '55+';
  }

  private getWeekOfYear(date: Date): number {
    const start = new Date(date.getFullYear(), 0, 1);
    const days = Math.floor((date.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
    return Math.ceil(days / 7);
  }

  private categorizeScore(score: number): string {
    if (score <= 3) return 'low';
    if (score <= 7) return 'medium';
    return 'high';
  }

  private generateQIRecommendations(quasiIdentifiers: string[], uniquenessRisk: Record<string, number>, kAnonymity: number): string[] {
    const recommendations: string[] = [];
    
    if (kAnonymity < 3) {
      recommendations.push('Increase k-anonymity to at least 3 through generalization or suppression');
    }
    
    Object.entries(uniquenessRisk).forEach(([combo, risk]) => {
      if (risk > 0.5) {
        recommendations.push(`High uniqueness risk for combination: ${combo} (${Math.round(risk * 100)}% unique)`);
      }
    });
    
    if (quasiIdentifiers.length > 5) {
      recommendations.push('Consider reducing the number of quasi-identifiers to lower re-identification risk');
    }
    
    return recommendations;
  }
}

describe('Privacy and Anonymization Engine', () => {
  let privacyEngine: PrivacyEngine;
  let testUserData: any;
  let testDataset: ProgressMetrics[];

  beforeEach(() => {
    privacyEngine = new MockPrivacyEngine();
    testUserData = {
      userId: 'user_123',
      email: 'test@example.com',
      name: 'John Doe',
      age: 28,
      zipCode: '90210',
      phone: '555-1234',
      relationshipSatisfaction: 7.5,
      communicationQuality: 8.2,
      trustLevel: 6.8,
      timestamp: new Date(),
      sessionId: 'session_456'
    };
    
    testDataset = testDataGenerator.generateProgressMetrics('test-user', 100, false);
    jest.clearAllMocks();
  });

  describe('Data Anonymization Levels', () => {
    it('should apply basic anonymization correctly', () => {
      const result = privacyEngine.anonymizeUserData(testUserData, 'basic');

      expect(result.anonymizedData.userId).toBeUndefined();
      expect(result.anonymizedData.email).toBeUndefined();
      expect(result.anonymizedData.name).toBeUndefined();
      expect(result.removedFields).toContain('userId');
      expect(result.removedFields).toContain('email');
      expect(result.privacyScore).toBe(40);
      expect(result.reidentificationRisk).toBe('medium');
    });

    it('should apply standard anonymization with generalization', () => {
      const result = privacyEngine.anonymizeUserData(testUserData, 'standard');

      expect(result.anonymizedData.userId).toBeUndefined();
      expect(result.anonymizedData.age).toBeUndefined();
      expect(result.anonymizedData.ageRange).toBeDefined();
      expect(result.transformedFields.age).toBe('ageRange');
      expect(result.privacyScore).toBe(60);
      expect(result.reidentificationRisk).toBe('low');
    });

    it('should apply advanced anonymization with noise injection', () => {
      const originalSatisfaction = testUserData.relationshipSatisfaction;
      const result = privacyEngine.anonymizeUserData(testUserData, 'advanced');

      expect(result.anonymizedData.relationshipSatisfaction).toBeDefined();
      expect(result.anonymizedData.relationshipSatisfaction).not.toBe(originalSatisfaction);
      expect(Math.abs(result.anonymizedData.relationshipSatisfaction - originalSatisfaction)).toBeLessThan(1);
      expect(result.transformedFields.relationshipSatisfaction).toBe('noisy_relationshipSatisfaction');
      expect(result.privacyScore).toBe(80);
    });

    it('should apply maximum anonymization with extreme generalization', () => {
      const result = privacyEngine.anonymizeUserData(testUserData, 'maximum');

      expect(result.anonymizedData.relationshipSatisfaction).toBeUndefined();
      expect(result.anonymizedData.relationshipSatisfaction_category).toBeIn(['low', 'medium', 'high']);
      expect(result.privacyScore).toBe(95);
      expect(result.reidentificationRisk).toBe('low');
    });

    it('should preserve data utility appropriately at each level', () => {
      const levels: ('basic' | 'standard' | 'advanced' | 'maximum')[] = ['basic', 'standard', 'advanced', 'maximum'];
      const results = levels.map(level => privacyEngine.anonymizeUserData(testUserData, level));

      // Privacy scores should increase with anonymization level
      for (let i = 1; i < results.length; i++) {
        expect(results[i].privacyScore).toBeGreaterThan(results[i-1].privacyScore);
      }

      // Should maintain some useful data even at maximum level
      const maxResult = results[results.length - 1];
      const hasUsefulData = Object.keys(maxResult.anonymizedData).some(key => 
        key.includes('category') || key.includes('range')
      );
      expect(hasUsefulData).toBe(true);
    });
  });

  describe('Differential Privacy', () => {
    it('should apply differential privacy to dataset queries', () => {
      const queries = [
        { type: 'mean' as const, field: 'relationshipSatisfaction' },
        { type: 'count' as const, field: 'userId' },
        { type: 'sum' as const, field: 'goalCompletion' }
      ];

      const result = privacyEngine.applyDifferentialPrivacy(testDataset, 1.0, queries);

      expect(result.noisyResults).toHaveProperty('mean_relationshipSatisfaction');
      expect(result.noisyResults).toHaveProperty('count_userId');
      expect(result.noisyResults).toHaveProperty('sum_goalCompletion');
      expect(result.privacyBudgetUsed).toBeCloseTo(1.0, 2);
      expect(result.utilityLoss).toBeGreaterThanOrEqual(0);
      expect(result.utilityLoss).toBeLessThanOrEqual(1);
    });

    it('should adjust noise based on privacy budget (epsilon)', () => {
      const query = [{ type: 'mean' as const, field: 'relationshipSatisfaction' }];
      
      const highPrivacyResult = privacyEngine.applyDifferentialPrivacy(testDataset, 0.1, query); // Low epsilon = high privacy
      const lowPrivacyResult = privacyEngine.applyDifferentialPrivacy(testDataset, 10.0, query); // High epsilon = low privacy

      // High privacy should have higher utility loss (more noise)
      expect(highPrivacyResult.utilityLoss).toBeGreaterThanOrEqual(lowPrivacyResult.utilityLoss);
    });

    it('should split privacy budget across multiple queries', () => {
      const singleQuery = [{ type: 'mean' as const, field: 'relationshipSatisfaction' }];
      const multipleQueries = [
        { type: 'mean' as const, field: 'relationshipSatisfaction' },
        { type: 'mean' as const, field: 'communicationQuality' },
        { type: 'mean' as const, field: 'trustLevel' }
      ];

      const singleResult = privacyEngine.applyDifferentialPrivacy(testDataset, 1.0, singleQuery);
      const multipleResult = privacyEngine.applyDifferentialPrivacy(testDataset, 1.0, multipleQueries);

      expect(multipleResult.privacyBudgetUsed).toBeCloseTo(1.0, 2);
      expect(multipleResult.utilityLoss).toBeGreaterThan(singleResult.utilityLoss); // More queries = more noise per query
    });

    it('should handle edge cases in differential privacy', () => {
      const emptyDataset: ProgressMetrics[] = [];
      const query = [{ type: 'mean' as const, field: 'relationshipSatisfaction' }];

      expect(() => {
        privacyEngine.applyDifferentialPrivacy(emptyDataset, 1.0, query);
      }).not.toThrow();

      const result = privacyEngine.applyDifferentialPrivacy(emptyDataset, 1.0, query);
      expect(result.noisyResults).toBeDefined();
    });
  });

  describe('Quasi-Identifier Detection', () => {
    it('should identify potential quasi-identifiers in dataset', () => {
      const demographicDataset = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        age: 20 + (i % 40),
        zipCode: `${90000 + (i % 1000)}`,
        gender: i % 2 === 0 ? 'M' : 'F',
        relationshipDuration: i % 60,
        hasChildren: i % 3 === 0,
        satisfaction: Math.random() * 10
      }));

      const result = privacyEngine.detectQuasiIdentifiers(
        demographicDataset,
        ['satisfaction'] // Sensitive attribute
      );

      expect(result.quasiIdentifiers).toBeInstanceOf(Array);
      expect(result.uniquenessRisk).toBeDefined();
      expect(result.kAnonymityLevel).toBeGreaterThanOrEqual(0);
      expect(result.recommendations).toBeInstanceOf(Array);
    });

    it('should calculate uniqueness risk for field combinations', () => {
      const uniqueDataset = Array.from({ length: 50 }, (_, i) => ({
        age: 20 + i, // All unique ages
        zipCode: `${90000 + i}`, // All unique zip codes
        satisfaction: Math.random() * 10
      }));

      const result = privacyEngine.detectQuasiIdentifiers(uniqueDataset, ['satisfaction']);

      // Should detect high uniqueness risk
      Object.values(result.uniquenessRisk).forEach(risk => {
        expect(risk).toBeGreaterThanOrEqual(0);
        expect(risk).toBeLessThanOrEqual(1);
      });

      // Should have low k-anonymity due to uniqueness
      expect(result.kAnonymityLevel).toBeLessThan(5);
    });

    it('should provide actionable recommendations', () => {
      const riskyDataset = Array.from({ length: 20 }, (_, i) => ({
        age: 25 + i, // Unique ages
        zipCode: '90210', // Same zip code
        relationshipDuration: i * 2, // Unique durations
        satisfaction: Math.random() * 10
      }));

      const result = privacyEngine.detectQuasiIdentifiers(riskyDataset, ['satisfaction']);

      expect(result.recommendations).toHaveLength.greaterThan(0);
      result.recommendations.forEach(recommendation => {
        expect(recommendation).toBeDefined();
        expect(recommendation.length).toBeGreaterThan(10);
      });
    });
  });

  describe('K-Anonymity Enforcement', () => {
    it('should enforce k-anonymity through generalization and suppression', () => {
      const testData = Array.from({ length: 25 }, (_, i) => ({
        id: i,
        age: 20 + (i % 5) * 10, // 5 age groups
        zipCode: `${90000 + (i % 3)}`, // 3 zip codes
        satisfaction: Math.random() * 10
      }));

      const result = privacyEngine.enforceKAnonymity(
        testData,
        ['age', 'zipCode'],
        3 // Minimum group size of 3
      );

      expect(result.anonymizedDataset.length).toBeLessThanOrEqual(testData.length);
      expect(result.suppressedRecords).toBeGreaterThanOrEqual(0);
      expect(result.informationLoss).toBeGreaterThanOrEqual(0);
      expect(result.informationLoss).toBeLessThanOrEqual(1);
    });

    it('should balance information loss with privacy protection', () => {
      const testData = Array.from({ length: 30 }, (_, i) => ({
        age: 25 + i, // All unique
        income: 50000 + i * 1000, // All unique
        satisfaction: Math.random() * 10
      }));

      const k3Result = privacyEngine.enforceKAnonymity(testData, ['age', 'income'], 3);
      const k5Result = privacyEngine.enforceKAnonymity(testData, ['age', 'income'], 5);

      // Higher k should result in more information loss
      expect(k5Result.informationLoss).toBeGreaterThanOrEqual(k3Result.informationLoss);
      expect(k5Result.suppressedRecords).toBeGreaterThanOrEqual(k3Result.suppressedRecords);
    });

    it('should handle edge cases in k-anonymity enforcement', () => {
      const smallDataset = [
        { age: 25, zipCode: '90210', satisfaction: 7 },
        { age: 26, zipCode: '90211', satisfaction: 8 }
      ];

      const result = privacyEngine.enforceKAnonymity(smallDataset, ['age', 'zipCode'], 3);

      // Should handle cases where k-anonymity cannot be achieved
      expect(result).toBeDefined();
      expect(result.suppressedRecords + result.anonymizedDataset.length).toBeLessThanOrEqual(smallDataset.length);
    });
  });

  describe('GDPR Compliance Validation', () => {
    it('should validate consent-based data processing', () => {
      const validConsent = {
        dataProcessing: true,
        analytics: true,
        sharing: false,
        retention: 365
      };

      const processedData = {
        userId: 'user123',
        analytics: ['satisfaction_trend'],
        sharedWith: []
      };

      const result = privacyEngine.validateGDPRCompliance(processedData, validConsent, 100);

      expect(result.isCompliant).toBe(true);
      expect(result.violations).toHaveLength(0);
      expect(result.complianceScore).toBeGreaterThan(80);
    });

    it('should detect consent violations', () => {
      const invalidConsent = {
        dataProcessing: true,
        analytics: false, // Analytics not consented
        sharing: false,
        retention: 180
      };

      const processedData = {
        userId: 'user123',
        analyticsFields: ['satisfaction_trend', 'communication_analysis'], // Analytics performed without consent
        sharedWith: []
      };

      const result = privacyEngine.validateGDPRCompliance(processedData, invalidConsent, 50);

      expect(result.isCompliant).toBe(false);
      expect(result.violations.length).toBeGreaterThan(0);
      
      const consentViolation = result.violations.find(v => v.type === 'purpose');
      expect(consentViolation).toBeDefined();
      expect(consentViolation?.severity).toBe('critical');
    });

    it('should detect retention period violations', () => {
      const consent = {
        dataProcessing: true,
        analytics: true,
        sharing: false,
        retention: 90 // 3 months
      };

      const processedData = { userId: 'user123' };
      const dataAge = 120; // 4 months old

      const result = privacyEngine.validateGDPRCompliance(processedData, consent, dataAge);

      expect(result.isCompliant).toBe(false);
      
      const retentionViolation = result.violations.find(v => v.type === 'retention');
      expect(retentionViolation).toBeDefined();
      expect(retentionViolation?.severity).toBe('high');
    });

    it('should identify data minimization issues', () => {
      const consent = {
        dataProcessing: true,
        analytics: true,
        sharing: false,
        retention: 365
      };

      const excessiveData = {
        userId: 'user123',
        unnecessaryLongFieldNameThatShouldNotBeCollected: 'excessive data',
        anotherUnnecessaryFieldWithLotsOfInformation: 'more excessive data'
      };

      const result = privacyEngine.validateGDPRCompliance(excessiveData, consent, 30);

      const minimizationViolation = result.violations.find(v => v.type === 'minimization');
      if (minimizationViolation) {
        expect(minimizationViolation.severity).toBe('medium');
        expect(minimizationViolation.remediation).toContain('Remove unnecessary');
      }
    });

    it('should provide appropriate remediation recommendations', () => {
      const consent = {
        dataProcessing: false, // No basic consent
        analytics: false,
        sharing: false,
        retention: 30
      };

      const processedData = {
        userId: 'user123',
        analyticsFields: ['trend'],
        sharedWith: ['partner_service']
      };

      const result = privacyEngine.validateGDPRCompliance(processedData, consent, 15);

      expect(result.violations.length).toBeGreaterThan(0);
      
      result.violations.forEach(violation => {
        expect(violation.remediation).toBeDefined();
        expect(violation.remediation.length).toBeGreaterThan(10);
      });
    });
  });

  describe('Privacy Audit', () => {
    let testSystem: any;

    beforeEach(() => {
      testSystem = {
        dataStorage: [
          { userId: 'user1', email: 'user1@example.com', timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), dataType: 'profile', encrypted: true },
          { userId: 'user2', name: 'John Doe', timestamp: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000), dataType: 'profile', encrypted: false }
        ],
        processedData: [
          [{ userId: 'anon1', satisfaction: 7.5 }, { userId: 'anon2', satisfaction: 8.0 }],
          [{ email: 'leaked@example.com', satisfaction: 6.5 }] // PII leak
        ],
        sharedData: [
          { userId: 'shared1', satisfaction: 7.0 },
          { name: 'Shared User', email: 'shared@example.com' } // PII in shared data
        ],
        retentionPolicies: {
          'profile': 365, // 1 year
          'analytics': 180 // 6 months
        }
      };
    });

    it('should perform comprehensive privacy audit', () => {
      const result = privacyEngine.performPrivacyAudit(testSystem);

      expect(result.overallRisk).toBeIn(['low', 'medium', 'high', 'critical']);
      expect(result.findings).toBeInstanceOf(Array);
      expect(result.privacyScore).toBeGreaterThanOrEqual(0);
      expect(result.privacyScore).toBeLessThanOrEqual(100);
      expect(result.auditTimestamp).toBeInstanceOf(Date);
    });

    it('should detect data leakage in processed data', () => {
      const result = privacyEngine.performPrivacyAudit(testSystem);

      const leakageFindings = result.findings.filter(f => f.category === 'data_leakage');
      expect(leakageFindings.length).toBeGreaterThan(0);
      
      const criticalLeak = leakageFindings.find(f => f.impact === 'critical');
      expect(criticalLeak).toBeDefined();
    });

    it('should identify insufficient anonymization', () => {
      const poorSystem = {
        ...testSystem,
        processedData: [
          Array.from({ length: 2 }, (_, i) => ({ userId: `user_${i}`, age: 25 + i, satisfaction: 7 + i })) // k=2, insufficient
        ]
      };

      const result = privacyEngine.performPrivacyAudit(poorSystem);

      const anonymizationFindings = result.findings.filter(f => f.category === 'insufficient_anonymization');
      expect(anonymizationFindings.length).toBeGreaterThan(0);
    });

    it('should detect retention policy violations', () => {
      const result = privacyEngine.performPrivacyAudit(testSystem);

      const policyFindings = result.findings.filter(f => f.category === 'policy_violation');
      expect(policyFindings.length).toBeGreaterThan(0);
      
      const retentionViolation = policyFindings.find(f => f.description.includes('retention period'));
      expect(retentionViolation).toBeDefined();
    });

    it('should identify security risks', () => {
      const result = privacyEngine.performPrivacyAudit(testSystem);

      const securityFindings = result.findings.filter(f => f.category === 'security_risk');
      if (securityFindings.length > 0) {
        const encryptionRisk = securityFindings.find(f => f.description.includes('Unencrypted'));
        expect(encryptionRisk).toBeDefined();
        expect(encryptionRisk?.impact).toBe('critical');
      }
    });

    it('should calculate appropriate risk levels', () => {
      // Test system with critical findings
      const criticalSystem = {
        ...testSystem,
        sharedData: [
          { ssn: '123-45-6789', email: 'user@example.com' }, // Critical PII leak
          { creditCard: '1234-5678-9012-3456', name: 'John Doe' }
        ]
      };

      const result = privacyEngine.performPrivacyAudit(criticalSystem);

      expect(result.overallRisk).toBeIn(['high', 'critical']);
      expect(result.privacyScore).toBeLessThan(50);
    });

    it('should provide actionable recommendations', () => {
      const result = privacyEngine.performPrivacyAudit(testSystem);

      result.findings.forEach(finding => {
        expect(finding.recommendation).toBeDefined();
        expect(finding.recommendation.length).toBeGreaterThan(15);
        expect(finding.impact).toBeIn(['low', 'medium', 'high', 'critical']);
      });
    });
  });

  describe('Privacy Performance and Scalability', () => {
    it('should handle large datasets efficiently', async () => {
      const startTime = Date.now();
      
      // Generate large dataset
      const largeDataset = testDataGenerator.generateLargeDataset(1000, 30);
      
      // Test anonymization performance
      const anonymizationResult = privacyEngine.anonymizeUserData(testUserData, 'advanced');
      
      // Test differential privacy on large dataset
      const dpResult = privacyEngine.applyDifferentialPrivacy(
        largeDataset.metrics,
        1.0,
        [{ type: 'mean', field: 'relationshipSatisfaction' }]
      );
      
      const duration = Date.now() - startTime;

      expect(anonymizationResult).toBeDefined();
      expect(dpResult).toBeDefined();
      expect(duration).toBeLessThan(10000); // Should complete within 10 seconds
    });

    it('should maintain privacy guarantees under load', () => {
      const datasets = Array.from({ length: 100 }, () => 
        testDataGenerator.generateProgressMetrics(`user_${Math.random()}`, 10, false)
      );

      const results = datasets.map(dataset => 
        privacyEngine.applyDifferentialPrivacy(
          dataset,
          0.1, // High privacy
          [{ type: 'mean', field: 'relationshipSatisfaction' }]
        )
      );

      // All results should maintain privacy budget
      results.forEach(result => {
        expect(result.privacyBudgetUsed).toBeCloseTo(0.1, 2);
        expect(result.utilityLoss).toBeLessThanOrEqual(1);
      });
    });

    it('should scale anonymization levels appropriately', () => {
      const largeSensitiveData = {
        ...testUserData,
        ssn: '123-45-6789',
        creditCard: '1234-5678-9012-3456',
        medicalHistory: 'Sensitive medical data',
        personalNotes: 'Very personal information'
      };

      const levels: ('basic' | 'standard' | 'advanced' | 'maximum')[] = ['basic', 'standard', 'advanced', 'maximum'];
      
      levels.forEach(level => {
        const result = privacyEngine.anonymizeUserData(largeSensitiveData, level);
        
        expect(result.privacyScore).toBeGreaterThan(0);
        expect(result.reidentificationRisk).toBeIn(['low', 'medium', 'high', 'critical']);
        
        // Higher levels should remove more sensitive data
        if (level === 'maximum') {
          expect(result.privacyScore).toBeGreaterThan(90);
          expect(result.reidentificationRisk).toBe('low');
        }
      });
    });
  });
});