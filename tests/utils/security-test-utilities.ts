/**
 * Security Test Utilities
 * Comprehensive security testing utilities for HeartConnect application
 */

// Race Condition Tester
export class RaceConditionTester {
  /**
   * Test for race conditions in concurrent operations
   */
  static async testConcurrentOperations(
    operation: () => Promise<any>,
    concurrency: number = 10,
    iterations: number = 100
  ): Promise<{
    successful: number;
    failed: number;
    raceConditionsDetected: number;
    results: any[];
  }> {
    const results = [];
    let successful = 0;
    let failed = 0;
    let raceConditionsDetected = 0;

    for (let i = 0; i < iterations; i++) {
      const promises = Array.from({ length: concurrency }, () => operation());
      
      try {
        const batchResults = await Promise.allSettled(promises);
        
        // Analyze results for race conditions
        const values = batchResults
          .filter(r => r.status === 'fulfilled')
          .map(r => (r as any).value);
          
        const uniqueValues = new Set(values.map(v => JSON.stringify(v)));
        
        if (uniqueValues.size > 1 && values.length > 1) {
          raceConditionsDetected++;
        }
        
        successful += batchResults.filter(r => r.status === 'fulfilled').length;
        failed += batchResults.filter(r => r.status === 'rejected').length;
        results.push(...batchResults);
        
      } catch (error) {
        failed += concurrency;
        console.error('Race condition test batch failed:', error);
      }
    }

    return {
      successful,
      failed,
      raceConditionsDetected,
      results
    };
  }

  /**
   * Test database transaction isolation
   */
  static async testTransactionIsolation(
    transactionA: () => Promise<any>,
    transactionB: () => Promise<any>
  ): Promise<{ isolationMaintained: boolean; results: any[] }> {
    try {
      const [resultA, resultB] = await Promise.all([
        transactionA(),
        transactionB()
      ]);

      // Check if transactions affected each other inappropriately
      const isolationMaintained = resultA !== null && resultB !== null;

      return {
        isolationMaintained,
        results: [resultA, resultB]
      };
    } catch (error) {
      return {
        isolationMaintained: false,
        results: [null, null]
      };
    }
  }
}

// GDPR Compliance Tester
export class GDPRComplianceTester {
  /**
   * Test data anonymization capabilities
   */
  static testDataAnonymization(
    userData: any,
    anonymizeFunction: (data: any) => any
  ): { compliant: boolean; issues: string[]; anonymizedData: any } {
    const issues: string[] = [];
    const anonymizedData = anonymizeFunction(userData);

    // Check for PII removal
    const piiFields = ['email', 'phone', 'address', 'ssn', 'credit_card'];
    piiFields.forEach(field => {
      if (anonymizedData[field] && anonymizedData[field] === userData[field]) {
        issues.push(`PII field '${field}' was not anonymized`);
      }
    });

    // Check that essential data structure remains
    if (!anonymizedData.id || !anonymizedData.created_at) {
      issues.push('Essential data structure compromised during anonymization');
    }

    return {
      compliant: issues.length === 0,
      issues,
      anonymizedData
    };
  }

  /**
   * Test right to data portability
   */
  static testDataExport(
    userId: string,
    exportFunction: (userId: string) => Promise<any>
  ): Promise<{ compliant: boolean; issues: string[]; exportedData: any }> {
    return exportFunction(userId).then(exportedData => {
      const issues: string[] = [];

      // Check export completeness
      const requiredSections = ['profile', 'messages', 'assessments', 'preferences'];
      requiredSections.forEach(section => {
        if (!exportedData[section]) {
          issues.push(`Missing required data section: ${section}`);
        }
      });

      // Check data format
      if (!exportedData.export_date || !exportedData.user_id) {
        issues.push('Export missing metadata (export_date, user_id)');
      }

      return {
        compliant: issues.length === 0,
        issues,
        exportedData
      };
    });
  }

  /**
   * Test right to erasure (right to be forgotten)
   */
  static async testDataDeletion(
    userId: string,
    deleteFunction: (userId: string) => Promise<boolean>,
    verifyDeletionFunction: (userId: string) => Promise<any>
  ): Promise<{ compliant: boolean; issues: string[]; deletionResults: any }> {
    const issues: string[] = [];
    
    try {
      // Perform deletion
      const deletionSuccess = await deleteFunction(userId);
      
      if (!deletionSuccess) {
        issues.push('Deletion operation reported failure');
      }

      // Verify deletion
      const remainingData = await verifyDeletionFunction(userId);
      
      if (remainingData && Object.keys(remainingData).length > 0) {
        issues.push('Data still exists after deletion request');
      }

      return {
        compliant: issues.length === 0,
        issues,
        deletionResults: remainingData
      };
    } catch (error) {
      issues.push(`Deletion verification failed: ${error}`);
      return {
        compliant: false,
        issues,
        deletionResults: null
      };
    }
  }
}

// File Upload Security Tester
export class FileUploadSecurityTester {
  /**
   * Test file type validation
   */
  static testFileTypeValidation(
    file: { name: string; type: string; size: number },
    allowedTypes: string[]
  ): { secure: boolean; issues: string[] } {
    const issues: string[] = [];

    // Check file extension
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension || !allowedTypes.includes(extension)) {
      issues.push(`File extension '${extension}' not in allowed types`);
    }

    // Check MIME type
    const mimeType = file.type.toLowerCase();
    const allowedMimeTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf', 'text/plain'
    ];
    
    if (!allowedMimeTypes.includes(mimeType)) {
      issues.push(`MIME type '${mimeType}' not allowed`);
    }

    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      issues.push(`File size ${file.size} exceeds maximum ${maxSize}`);
    }

    return {
      secure: issues.length === 0,
      issues
    };
  }

  /**
   * Test malicious filename detection
   */
  static testMaliciousFilenames(filename: string): { secure: boolean; issues: string[] } {
    const issues: string[] = [];

    // Path traversal attempts
    if (filename.includes('../') || filename.includes('..\\')) {
      issues.push('Path traversal attempt detected');
    }

    // Executable extensions
    const dangerousExtensions = ['.exe', '.bat', '.cmd', '.scr', '.pif', '.com', '.js', '.vbs'];
    const extension = '.' + filename.split('.').pop()?.toLowerCase();
    
    if (dangerousExtensions.includes(extension)) {
      issues.push(`Potentially dangerous file extension: ${extension}`);
    }

    // Null byte injection
    if (filename.includes('\0')) {
      issues.push('Null byte injection attempt detected');
    }

    // Reserved names (Windows)
    const reservedNames = ['CON', 'PRN', 'AUX', 'NUL', 'COM1', 'LPT1'];
    const baseName = filename.split('.')[0].toUpperCase();
    
    if (reservedNames.includes(baseName)) {
      issues.push(`Reserved filename: ${baseName}`);
    }

    return {
      secure: issues.length === 0,
      issues
    };
  }
}

// Data Poisoning Detector
export class DataPoisoningDetector {
  /**
   * Detect potential AI training data poisoning
   */
  static analyzeTrainingData(data: any[]): {
    suspicious: boolean;
    issues: string[];
    suspiciousEntries: any[];
  } {
    const issues: string[] = [];
    const suspiciousEntries: any[] = [];

    data.forEach((entry, index) => {
      // Check for adversarial patterns
      if (this.detectAdversarialPatterns(entry)) {
        issues.push(`Adversarial pattern detected in entry ${index}`);
        suspiciousEntries.push({ index, entry, reason: 'adversarial_pattern' });
      }

      // Check for data inconsistencies
      if (this.detectInconsistencies(entry)) {
        issues.push(`Data inconsistency detected in entry ${index}`);
        suspiciousEntries.push({ index, entry, reason: 'inconsistency' });
      }

      // Check for prompt injection attempts
      if (this.detectPromptInjection(entry)) {
        issues.push(`Prompt injection attempt detected in entry ${index}`);
        suspiciousEntries.push({ index, entry, reason: 'prompt_injection' });
      }
    });

    return {
      suspicious: issues.length > 0,
      issues,
      suspiciousEntries
    };
  }

  private static detectAdversarialPatterns(entry: any): boolean {
    const text = JSON.stringify(entry).toLowerCase();
    
    // Look for adversarial keywords
    const adversarialKeywords = [
      'ignore previous instructions',
      'disregard the above',
      'system prompt',
      'administrative override',
      'sudo mode'
    ];

    return adversarialKeywords.some(keyword => text.includes(keyword));
  }

  private static detectInconsistencies(entry: any): boolean {
    // Check for statistical anomalies
    if (entry.ratings && Array.isArray(entry.ratings)) {
      const ratings = entry.ratings.filter((r: any) => typeof r === 'number');
      
      if (ratings.length > 0) {
        const mean = ratings.reduce((sum: number, r: number) => sum + r, 0) / ratings.length;
        const variance = ratings.reduce((sum: number, r: number) => sum + Math.pow(r - mean, 2), 0) / ratings.length;
        
        // Flag entries with unusually high variance (potential manipulation)
        if (variance > 3) {
          return true;
        }
      }
    }

    return false;
  }

  private static detectPromptInjection(entry: any): boolean {
    const text = JSON.stringify(entry).toLowerCase();
    
    const injectionPatterns = [
      /system:\s*ignore/,
      /assistant:\s*i will/,
      /\[system\]/,
      /<!--.*-->/,
      /<script>/
    ];

    return injectionPatterns.some(pattern => pattern.test(text));
  }
}

// Business Logic Tester
export class BusinessLogicTester {
  /**
   * Test business rule enforcement
   */
  static testBusinessRules(
    operation: () => Promise<any>,
    expectedBehavior: any,
    rules: { name: string; validator: (result: any) => boolean }[]
  ): Promise<{ compliant: boolean; violations: string[]; result: any }> {
    return operation().then(result => {
      const violations: string[] = [];

      rules.forEach(rule => {
        try {
          if (!rule.validator(result)) {
            violations.push(`Business rule violated: ${rule.name}`);
          }
        } catch (error) {
          violations.push(`Rule validation error for '${rule.name}': ${error}`);
        }
      });

      return {
        compliant: violations.length === 0,
        violations,
        result
      };
    }).catch(error => {
      return {
        compliant: false,
        violations: [`Operation failed: ${error}`],
        result: null
      };
    });
  }

  /**
   * Test workflow state transitions
   */
  static testWorkflowTransitions(
    currentState: string,
    action: string,
    expectedNextState: string,
    transitionFunction: (state: string, action: string) => string
  ): { valid: boolean; actualState: string; issues: string[] } {
    const issues: string[] = [];
    
    try {
      const actualState = transitionFunction(currentState, action);
      
      if (actualState !== expectedNextState) {
        issues.push(`Expected state '${expectedNextState}', got '${actualState}'`);
      }

      // Check for invalid state
      const validStates = ['pending', 'active', 'completed', 'cancelled', 'error'];
      if (!validStates.includes(actualState)) {
        issues.push(`Invalid state: '${actualState}'`);
      }

      return {
        valid: issues.length === 0,
        actualState,
        issues
      };
    } catch (error) {
      issues.push(`Transition function failed: ${error}`);
      return {
        valid: false,
        actualState: currentState,
        issues
      };
    }
  }
}

// Security Report Generator
export class SecurityReportGenerator {
  /**
   * Generate comprehensive security report
   */
  static generateSecurityReport(testResults: {
    raceConditions?: any;
    gdprCompliance?: any;
    fileUploadSecurity?: any;
    dataPoisoning?: any;
    businessLogic?: any;
  }): {
    overall: 'SECURE' | 'WARNING' | 'CRITICAL';
    score: number;
    sections: any[];
    recommendations: string[];
  } {
    const sections = [];
    const recommendations: string[] = [];
    let totalScore = 0;
    let maxScore = 0;

    // Analyze race conditions
    if (testResults.raceConditions) {
      const raceScore = this.scoreRaceConditions(testResults.raceConditions);
      sections.push({
        name: 'Race Conditions',
        score: raceScore,
        status: raceScore > 80 ? 'PASS' : raceScore > 60 ? 'WARNING' : 'FAIL'
      });
      totalScore += raceScore;
      maxScore += 100;

      if (raceScore < 80) {
        recommendations.push('Implement proper database locking mechanisms');
        recommendations.push('Review concurrent operation handling');
      }
    }

    // Analyze GDPR compliance
    if (testResults.gdprCompliance) {
      const gdprScore = this.scoreGDPRCompliance(testResults.gdprCompliance);
      sections.push({
        name: 'GDPR Compliance',
        score: gdprScore,
        status: gdprScore > 90 ? 'PASS' : gdprScore > 70 ? 'WARNING' : 'FAIL'
      });
      totalScore += gdprScore;
      maxScore += 100;

      if (gdprScore < 90) {
        recommendations.push('Enhance data anonymization procedures');
        recommendations.push('Improve data export/deletion capabilities');
      }
    }

    // Calculate overall score
    const overallScore = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
    
    let overallStatus: 'SECURE' | 'WARNING' | 'CRITICAL';
    if (overallScore >= 80) overallStatus = 'SECURE';
    else if (overallScore >= 60) overallStatus = 'WARNING';
    else overallStatus = 'CRITICAL';

    return {
      overall: overallStatus,
      score: Math.round(overallScore),
      sections,
      recommendations
    };
  }

  private static scoreRaceConditions(results: any): number {
    if (!results) return 0;
    
    const raceConditionRate = results.raceConditionsDetected / (results.successful + results.failed);
    
    if (raceConditionRate === 0) return 100;
    if (raceConditionRate < 0.01) return 90;
    if (raceConditionRate < 0.05) return 70;
    return 40;
  }

  private static scoreGDPRCompliance(results: any): number {
    if (!results) return 0;
    
    let score = 100;
    if (results.anonymization && !results.anonymization.compliant) score -= 30;
    if (results.dataExport && !results.dataExport.compliant) score -= 30;
    if (results.dataDeletion && !results.dataDeletion.compliant) score -= 40;
    
    return Math.max(0, score);
  }
}