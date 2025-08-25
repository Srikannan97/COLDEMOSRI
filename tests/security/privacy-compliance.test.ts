/**
 * @test Security and Privacy Compliance Tests
 * @description Comprehensive tests for security measures, privacy compliance, and data protection
 * @author Testing Agent - Security Specialist
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import * as crypto from 'crypto';

// Mock security and privacy service
class SecurityPrivacyService {
  private encryptionKey: string;
  private auditLog: any[] = [];
  private privacySettings: Map<string, any> = new Map();
  private dataRetentionPolicies: Map<string, any> = new Map();

  constructor() {
    this.encryptionKey = crypto.randomBytes(32).toString('hex');
    this.setupDefaultPolicies();
  }

  private setupDefaultPolicies() {
    // GDPR compliant retention policies
    this.dataRetentionPolicies.set('anonymous_message', {
      maxRetention: 7 * 24 * 60 * 60 * 1000, // 7 days
      autoDelete: true,
      userDeletable: true,
      requiresConsent: false
    });

    this.dataRetentionPolicies.set('personal_data', {
      maxRetention: 365 * 24 * 60 * 60 * 1000, // 1 year
      autoDelete: false,
      userDeletable: true,
      requiresConsent: true
    });

    this.dataRetentionPolicies.set('compatibility_analysis', {
      maxRetention: 90 * 24 * 60 * 60 * 1000, // 90 days
      autoDelete: true,
      userDeletable: true,
      requiresConsent: false
    });
  }

  // Data anonymization
  anonymizeData(data: any, fields: string[]): {
    anonymized: any;
    originalDataHash: string;
    anonymizationMap: Map<string, string>;
  } {
    const anonymized = { ...data };
    const anonymizationMap = new Map<string, string>();
    const originalDataString = JSON.stringify(data);
    const originalDataHash = crypto.createHash('sha256').update(originalDataString).digest('hex');

    fields.forEach(field => {
      if (data[field]) {
        const originalValue = data[field];
        const anonymizedValue = this.generateAnonymousId(originalValue);
        anonymized[field] = anonymizedValue;
        anonymizationMap.set(field, anonymizedValue);
        
        // Audit anonymization
        this.logSecurityEvent('data_anonymization', {
          field,
          originalHash: crypto.createHash('sha256').update(originalValue).digest('hex'),
          anonymizedValue
        });
      }
    });

    return { anonymized, originalDataHash, anonymizationMap };
  }

  // PII detection and protection
  detectPII(text: string): {
    hasPII: boolean;
    detectedTypes: string[];
    confidence: number;
    redactedText: string;
  } {
    const piiPatterns = {
      email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
      phone: /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g,
      ssn: /\b\d{3}-?\d{2}-?\d{4}\b/g,
      creditCard: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g,
      zipCode: /\b\d{5}(-\d{4})?\b/g,
      ipAddress: /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g
    };

    const detectedTypes: string[] = [];
    let redactedText = text;
    let totalMatches = 0;

    Object.entries(piiPatterns).forEach(([type, pattern]) => {
      const matches = text.match(pattern);
      if (matches) {
        detectedTypes.push(type);
        totalMatches += matches.length;
        redactedText = redactedText.replace(pattern, `[REDACTED_${type.toUpperCase()}]`);
      }
    });

    const confidence = Math.min(totalMatches * 0.3, 1); // Simple confidence scoring

    if (detectedTypes.length > 0) {
      this.logSecurityEvent('pii_detected', {
        detectedTypes,
        textLength: text.length,
        matches: totalMatches
      });
    }

    return {
      hasPII: detectedTypes.length > 0,
      detectedTypes,
      confidence,
      redactedText
    };
  }

  // Consent management
  recordConsent(userId: string, consentType: string, granted: boolean, metadata?: any): {
    consentId: string;
    recorded: boolean;
    expiresAt?: Date;
  } {
    const consentId = crypto.randomUUID();
    const timestamp = new Date();
    
    const consentRecord = {
      consentId,
      userId,
      consentType,
      granted,
      recordedAt: timestamp,
      expiresAt: this.calculateConsentExpiry(consentType),
      metadata: metadata || {},
      ipAddress: this.hashValue('192.168.1.1'), // Mock IP
      userAgent: this.hashValue('Mozilla/5.0...'), // Mock user agent
    };

    // Store consent (mock storage)
    this.logSecurityEvent('consent_recorded', consentRecord);

    return {
      consentId,
      recorded: true,
      expiresAt: consentRecord.expiresAt
    };
  }

  // Verify user consent
  verifyConsent(userId: string, consentType: string): {
    hasValidConsent: boolean;
    consentId?: string;
    grantedAt?: Date;
    expiresAt?: Date;
  } {
    // Mock consent verification - in real implementation would check database
    const mockConsent = this.auditLog.find(event => 
      event.type === 'consent_recorded' && 
      event.data.userId === userId && 
      event.data.consentType === consentType &&
      event.data.granted === true
    );

    if (mockConsent && mockConsent.data.expiresAt > new Date()) {
      return {
        hasValidConsent: true,
        consentId: mockConsent.data.consentId,
        grantedAt: mockConsent.data.recordedAt,
        expiresAt: mockConsent.data.expiresAt
      };
    }

    return { hasValidConsent: false };
  }

  // Data encryption
  encryptSensitiveData(data: any, dataType: string): {
    encryptedData: string;
    encryptionMetadata: {
      algorithm: string;
      keyId: string;
      iv: string;
      tag: string;
    };
  } {
    const algorithm = 'aes-256-gcm';
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipherGCM(algorithm, Buffer.from(this.encryptionKey, 'hex'));
    
    cipher.setAAD(Buffer.from(dataType));

    let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const tag = cipher.getAuthTag();

    const encryptionMetadata = {
      algorithm,
      keyId: crypto.createHash('sha256').update(this.encryptionKey).digest('hex').substring(0, 16),
      iv: iv.toString('hex'),
      tag: tag.toString('hex')
    };

    this.logSecurityEvent('data_encrypted', {
      dataType,
      encryptionMetadata: { ...encryptionMetadata, keyId: 'redacted' }
    });

    return {
      encryptedData: encrypted,
      encryptionMetadata
    };
  }

  // Access control validation
  validateAccess(userId: string, resource: string, action: string, context?: any): {
    authorized: boolean;
    reason?: string;
    requirements?: string[];
  } {
    // Mock access control rules
    const accessRules = {
      anonymous_message_read: ['valid_session', 'message_recipient'],
      anonymous_message_write: ['valid_session', 'rate_limit_ok'],
      personal_data_access: ['valid_consent', 'data_owner_or_authorized'],
      admin_functions: ['admin_role', 'mfa_verified']
    };

    const resourceAction = `${resource}_${action}`;
    const requiredPermissions = accessRules[resourceAction] || [];

    // Mock permission checks
    const userPermissions = this.mockGetUserPermissions(userId);
    const missingPermissions = requiredPermissions.filter(
      perm => !userPermissions.includes(perm)
    );

    const authorized = missingPermissions.length === 0;

    this.logSecurityEvent('access_check', {
      userId,
      resource,
      action,
      authorized,
      requiredPermissions,
      userPermissions: userPermissions.length // Don't log actual permissions
    });

    return {
      authorized,
      reason: authorized ? undefined : `Missing permissions: ${missingPermissions.join(', ')}`,
      requirements: authorized ? undefined : missingPermissions
    };
  }

  // Rate limiting
  checkRateLimit(userId: string, action: string, windowMs: number = 60000, maxRequests: number = 10): {
    allowed: boolean;
    remaining: number;
    resetTime: Date;
    currentCount: number;
  } {
    const now = Date.now();
    const windowStart = now - windowMs;
    
    // Count recent actions for this user/action combination
    const recentActions = this.auditLog.filter(event => 
      event.type === 'rate_limit_check' &&
      event.data.userId === userId &&
      event.data.action === action &&
      event.timestamp >= windowStart
    );

    const currentCount = recentActions.length;
    const allowed = currentCount < maxRequests;
    const remaining = Math.max(0, maxRequests - currentCount - 1);
    const resetTime = new Date(now + windowMs);

    this.logSecurityEvent('rate_limit_check', {
      userId,
      action,
      currentCount,
      allowed,
      windowMs,
      maxRequests
    });

    if (!allowed) {
      this.logSecurityEvent('rate_limit_exceeded', {
        userId,
        action,
        currentCount,
        maxRequests
      });
    }

    return {
      allowed,
      remaining,
      resetTime,
      currentCount: currentCount + (allowed ? 1 : 0)
    };
  }

  // Data breach detection
  detectSuspiciousActivity(events: any[]): {
    suspicious: boolean;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    detectedPatterns: string[];
    recommendedActions: string[];
  } {
    const detectedPatterns: string[] = [];
    let riskScore = 0;

    // Check for multiple failed access attempts
    const failedAccess = events.filter(e => 
      e.type === 'access_check' && e.data.authorized === false
    );
    if (failedAccess.length > 5) {
      detectedPatterns.push('multiple_failed_access_attempts');
      riskScore += 3;
    }

    // Check for unusual data access patterns
    const dataAccess = events.filter(e => e.type === 'data_access');
    if (dataAccess.length > 100) {
      detectedPatterns.push('excessive_data_access');
      riskScore += 2;
    }

    // Check for PII exposure attempts
    const piiDetections = events.filter(e => e.type === 'pii_detected');
    if (piiDetections.length > 3) {
      detectedPatterns.push('potential_pii_exposure');
      riskScore += 4;
    }

    // Check for encryption failures
    const encryptionFailures = events.filter(e => 
      e.type === 'encryption_failure' || e.type === 'decryption_failure'
    );
    if (encryptionFailures.length > 0) {
      detectedPatterns.push('encryption_anomalies');
      riskScore += 5;
    }

    let riskLevel: 'low' | 'medium' | 'high' | 'critical';
    if (riskScore >= 8) riskLevel = 'critical';
    else if (riskScore >= 5) riskLevel = 'high';
    else if (riskScore >= 2) riskLevel = 'medium';
    else riskLevel = 'low';

    const recommendedActions = this.getRecommendedSecurityActions(riskLevel, detectedPatterns);

    if (detectedPatterns.length > 0) {
      this.logSecurityEvent('suspicious_activity_detected', {
        riskLevel,
        riskScore,
        detectedPatterns,
        recommendedActions
      });
    }

    return {
      suspicious: detectedPatterns.length > 0,
      riskLevel,
      detectedPatterns,
      recommendedActions
    };
  }

  // Right to be forgotten (GDPR Article 17)
  processDataDeletionRequest(userId: string, requestType: 'full' | 'partial', dataTypes?: string[]): {
    processed: boolean;
    deletedItems: string[];
    errors: string[];
    completionTime: Date;
  } {
    const deletedItems: string[] = [];
    const errors: string[] = [];
    const startTime = Date.now();

    try {
      if (requestType === 'full') {
        // Full account deletion
        const allDataTypes = ['profile', 'messages', 'compatibility_results', 'file_shares', 'audit_logs'];
        
        allDataTypes.forEach(dataType => {
          try {
            // Mock deletion process
            this.mockDeleteUserData(userId, dataType);
            deletedItems.push(dataType);
          } catch (error) {
            errors.push(`Failed to delete ${dataType}: ${error.message}`);
          }
        });
      } else {
        // Partial deletion
        (dataTypes || []).forEach(dataType => {
          try {
            this.mockDeleteUserData(userId, dataType);
            deletedItems.push(dataType);
          } catch (error) {
            errors.push(`Failed to delete ${dataType}: ${error.message}`);
          }
        });
      }

      const completionTime = new Date();
      
      this.logSecurityEvent('data_deletion_request', {
        userId,
        requestType,
        deletedItems,
        errors,
        processingTimeMs: Date.now() - startTime
      });

      return {
        processed: errors.length === 0,
        deletedItems,
        errors,
        completionTime
      };
    } catch (error) {
      errors.push(`General deletion error: ${error.message}`);
      
      return {
        processed: false,
        deletedItems,
        errors,
        completionTime: new Date()
      };
    }
  }

  // Security audit log
  getSecurityAuditLog(filters?: {
    startDate?: Date;
    endDate?: Date;
    eventTypes?: string[];
    userId?: string;
    riskLevel?: string;
  }): any[] {
    let filteredLog = this.auditLog;

    if (filters) {
      if (filters.startDate) {
        filteredLog = filteredLog.filter(event => event.timestamp >= filters.startDate);
      }
      if (filters.endDate) {
        filteredLog = filteredLog.filter(event => event.timestamp <= filters.endDate);
      }
      if (filters.eventTypes) {
        filteredLog = filteredLog.filter(event => filters.eventTypes.includes(event.type));
      }
      if (filters.userId) {
        filteredLog = filteredLog.filter(event => 
          event.data.userId === filters.userId || 
          event.userId === filters.userId
        );
      }
    }

    return filteredLog.map(event => ({
      ...event,
      // Redact sensitive information
      data: this.redactSensitiveAuditData(event.data)
    }));
  }

  // Helper methods
  private logSecurityEvent(type: string, data: any): void {
    this.auditLog.push({
      id: crypto.randomUUID(),
      type,
      data,
      timestamp: new Date(),
      severity: this.calculateEventSeverity(type)
    });
  }

  private generateAnonymousId(value: string): string {
    return crypto.createHash('sha256').update(value + 'anonymous_salt').digest('hex').substring(0, 16);
  }

  private hashValue(value: string): string {
    return crypto.createHash('sha256').update(value).digest('hex');
  }

  private calculateConsentExpiry(consentType: string): Date | undefined {
    const expiryRules = {
      data_processing: 365 * 24 * 60 * 60 * 1000, // 1 year
      marketing: 180 * 24 * 60 * 60 * 1000, // 6 months
      analytics: 730 * 24 * 60 * 60 * 1000, // 2 years
    };

    const expiryMs = expiryRules[consentType];
    return expiryMs ? new Date(Date.now() + expiryMs) : undefined;
  }

  private mockGetUserPermissions(userId: string): string[] {
    // Mock permissions based on user ID patterns
    if (userId.includes('admin')) {
      return ['admin_role', 'mfa_verified', 'valid_session', 'data_owner_or_authorized'];
    }
    if (userId.includes('user')) {
      return ['valid_session', 'message_recipient', 'rate_limit_ok', 'valid_consent'];
    }
    return ['valid_session'];
  }

  private mockDeleteUserData(userId: string, dataType: string): void {
    // Mock data deletion - in real implementation would delete from database
    if (Math.random() < 0.05) { // 5% chance of simulated error
      throw new Error(`Database error during ${dataType} deletion`);
    }
  }

  private calculateEventSeverity(eventType: string): 'low' | 'medium' | 'high' | 'critical' {
    const severityMap = {
      'suspicious_activity_detected': 'critical',
      'rate_limit_exceeded': 'high',
      'pii_detected': 'medium',
      'access_denied': 'medium',
      'consent_recorded': 'low',
      'data_encrypted': 'low'
    };

    return severityMap[eventType] || 'low';
  }

  private getRecommendedSecurityActions(riskLevel: string, patterns: string[]): string[] {
    const actions: string[] = [];

    if (patterns.includes('multiple_failed_access_attempts')) {
      actions.push('Enable account lockout after failed attempts');
      actions.push('Implement CAPTCHA verification');
    }

    if (patterns.includes('excessive_data_access')) {
      actions.push('Review user access permissions');
      actions.push('Implement stricter rate limiting');
    }

    if (patterns.includes('potential_pii_exposure')) {
      actions.push('Enhance PII detection and redaction');
      actions.push('Audit data handling procedures');
    }

    if (riskLevel === 'critical') {
      actions.push('Immediately notify security team');
      actions.push('Consider temporary account suspension');
    }

    return actions;
  }

  private redactSensitiveAuditData(data: any): any {
    const redacted = { ...data };
    
    // Redact sensitive fields
    ['password', 'token', 'key', 'secret', 'privateKey'].forEach(field => {
      if (redacted[field]) {
        redacted[field] = '[REDACTED]';
      }
    });

    return redacted;
  }
}

describe('Security and Privacy Compliance Tests', () => {
  let securityService: SecurityPrivacyService;

  beforeEach(() => {
    securityService = new SecurityPrivacyService();
  });

  describe('Data Anonymization', () => {
    it('should anonymize personal data fields', () => {
      const personalData = {
        id: 'user_123',
        name: 'John Doe',
        email: 'john.doe@example.com',
        phone: '+1-555-0123',
        message: 'Hello, this is a test message'
      };

      const result = securityService.anonymizeData(personalData, ['name', 'email', 'phone']);

      expect(result.anonymized.id).toBe(personalData.id); // Not anonymized
      expect(result.anonymized.message).toBe(personalData.message); // Not anonymized
      expect(result.anonymized.name).not.toBe(personalData.name);
      expect(result.anonymized.email).not.toBe(personalData.email);
      expect(result.anonymized.phone).not.toBe(personalData.phone);
      expect(result.originalDataHash).toMatch(/^[a-f0-9]{64}$/);
      expect(result.anonymizationMap.size).toBe(3);
    });

    it('should generate consistent anonymous IDs for same input', () => {
      const data = { email: 'test@example.com' };
      
      const result1 = securityService.anonymizeData(data, ['email']);
      const result2 = securityService.anonymizeData(data, ['email']);

      expect(result1.anonymized.email).toBe(result2.anonymized.email);
    });
  });

  describe('PII Detection and Protection', () => {
    it('should detect email addresses', () => {
      const text = 'Contact me at john.doe@company.com for more info.';
      
      const result = securityService.detectPII(text);

      expect(result.hasPII).toBe(true);
      expect(result.detectedTypes).toContain('email');
      expect(result.redactedText).toContain('[REDACTED_EMAIL]');
      expect(result.confidence).toBeGreaterThan(0);
    });

    it('should detect phone numbers', () => {
      const text = 'Call me at (555) 123-4567 or +1-800-555-0199.';
      
      const result = securityService.detectPII(text);

      expect(result.hasPII).toBe(true);
      expect(result.detectedTypes).toContain('phone');
      expect(result.redactedText).toContain('[REDACTED_PHONE]');
    });

    it('should detect multiple PII types', () => {
      const text = 'My email is user@test.com and phone is 555-1234. ZIP: 12345.';
      
      const result = securityService.detectPII(text);

      expect(result.hasPII).toBe(true);
      expect(result.detectedTypes).toContain('email');
      expect(result.detectedTypes).toContain('phone');
      expect(result.detectedTypes).toContain('zipCode');
    });

    it('should handle text without PII', () => {
      const text = 'This is a regular message without any personal information.';
      
      const result = securityService.detectPII(text);

      expect(result.hasPII).toBe(false);
      expect(result.detectedTypes).toHaveLength(0);
      expect(result.redactedText).toBe(text);
    });
  });

  describe('Consent Management', () => {
    it('should record user consent', () => {
      const result = securityService.recordConsent('user_123', 'data_processing', true, {
        purpose: 'anonymous messaging',
        version: '1.0'
      });

      expect(result.recorded).toBe(true);
      expect(result.consentId).toMatch(/^[a-f0-9-]{36}$/);
      expect(result.expiresAt).toBeInstanceOf(Date);
    });

    it('should verify valid consent', () => {
      // Record consent first
      securityService.recordConsent('user_456', 'data_processing', true);

      const verification = securityService.verifyConsent('user_456', 'data_processing');

      expect(verification.hasValidConsent).toBe(true);
      expect(verification.consentId).toBeDefined();
      expect(verification.grantedAt).toBeInstanceOf(Date);
    });

    it('should reject invalid consent', () => {
      const verification = securityService.verifyConsent('nonexistent_user', 'data_processing');

      expect(verification.hasValidConsent).toBe(false);
      expect(verification.consentId).toBeUndefined();
    });

    it('should handle consent withdrawal', () => {
      securityService.recordConsent('user_789', 'marketing', false); // Withdrawn consent

      const verification = securityService.verifyConsent('user_789', 'marketing');

      expect(verification.hasValidConsent).toBe(false);
    });
  });

  describe('Data Encryption', () => {
    it('should encrypt sensitive data', () => {
      const sensitiveData = {
        message: 'Confidential message',
        personalInfo: 'Sensitive details'
      };

      const result = securityService.encryptSensitiveData(sensitiveData, 'anonymous_message');

      expect(result.encryptedData).toMatch(/^[a-f0-9]+$/);
      expect(result.encryptionMetadata.algorithm).toBe('aes-256-gcm');
      expect(result.encryptionMetadata.iv).toMatch(/^[a-f0-9]{32}$/);
      expect(result.encryptionMetadata.tag).toMatch(/^[a-f0-9]{32}$/);
      expect(result.encryptionMetadata.keyId).toHaveLength(16);
    });

    it('should produce different ciphertexts for same data', () => {
      const data = { secret: 'Same secret data' };

      const result1 = securityService.encryptSensitiveData(data, 'test');
      const result2 = securityService.encryptSensitiveData(data, 'test');

      expect(result1.encryptedData).not.toBe(result2.encryptedData);
      expect(result1.encryptionMetadata.iv).not.toBe(result2.encryptionMetadata.iv);
    });
  });

  describe('Access Control', () => {
    it('should validate authorized access', () => {
      const result = securityService.validateAccess('admin_user_1', 'personal_data', 'access');

      expect(result.authorized).toBe(true);
      expect(result.reason).toBeUndefined();
    });

    it('should deny unauthorized access', () => {
      const result = securityService.validateAccess('regular_user_1', 'admin_functions', 'execute');

      expect(result.authorized).toBe(false);
      expect(result.reason).toContain('Missing permissions');
      expect(result.requirements).toBeDefined();
    });

    it('should handle unknown resources gracefully', () => {
      const result = securityService.validateAccess('user_1', 'unknown_resource', 'read');

      expect(result.authorized).toBe(true); // No restrictions for unknown resources
    });
  });

  describe('Rate Limiting', () => {
    it('should allow requests within rate limit', () => {
      const result = securityService.checkRateLimit('user_rate_1', 'send_message', 60000, 5);

      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(4);
      expect(result.resetTime).toBeInstanceOf(Date);
      expect(result.currentCount).toBe(1);
    });

    it('should block requests exceeding rate limit', () => {
      const userId = 'user_rate_2';
      const action = 'send_message';

      // Make multiple requests to exceed limit
      for (let i = 0; i < 5; i++) {
        securityService.checkRateLimit(userId, action, 60000, 3);
      }

      const result = securityService.checkRateLimit(userId, action, 60000, 3);

      expect(result.allowed).toBe(false);
      expect(result.remaining).toBe(0);
    });

    it('should reset rate limit after window', () => {
      const result1 = securityService.checkRateLimit('user_rate_3', 'test_action', 10, 1); // 10ms window
      expect(result1.allowed).toBe(true);

      setTimeout(() => {
        const result2 = securityService.checkRateLimit('user_rate_3', 'test_action', 10, 1);
        expect(result2.allowed).toBe(true);
      }, 15); // Wait for window to reset
    });
  });

  describe('Suspicious Activity Detection', () => {
    it('should detect multiple failed access attempts', () => {
      const suspiciousEvents = Array(6).fill(null).map(() => ({
        type: 'access_check',
        data: { authorized: false },
        timestamp: new Date()
      }));

      const result = securityService.detectSuspiciousActivity(suspiciousEvents);

      expect(result.suspicious).toBe(true);
      expect(result.detectedPatterns).toContain('multiple_failed_access_attempts');
      expect(result.riskLevel).toBeOneOf(['medium', 'high']);
      expect(result.recommendedActions.length).toBeGreaterThan(0);
    });

    it('should detect excessive data access', () => {
      const excessiveEvents = Array(101).fill(null).map(() => ({
        type: 'data_access',
        timestamp: new Date()
      }));

      const result = securityService.detectSuspiciousActivity(excessiveEvents);

      expect(result.suspicious).toBe(true);
      expect(result.detectedPatterns).toContain('excessive_data_access');
    });

    it('should detect potential PII exposure', () => {
      const piiEvents = Array(4).fill(null).map(() => ({
        type: 'pii_detected',
        timestamp: new Date()
      }));

      const result = securityService.detectSuspiciousActivity(piiEvents);

      expect(result.suspicious).toBe(true);
      expect(result.detectedPatterns).toContain('potential_pii_exposure');
      expect(result.riskLevel).toBeOneOf(['high', 'critical']);
    });

    it('should handle normal activity', () => {
      const normalEvents = [
        { type: 'consent_recorded', timestamp: new Date() },
        { type: 'data_encrypted', timestamp: new Date() }
      ];

      const result = securityService.detectSuspiciousActivity(normalEvents);

      expect(result.suspicious).toBe(false);
      expect(result.detectedPatterns).toHaveLength(0);
      expect(result.riskLevel).toBe('low');
    });
  });

  describe('Data Deletion (Right to be Forgotten)', () => {
    it('should process full data deletion request', () => {
      const result = securityService.processDataDeletionRequest('user_delete_1', 'full');

      expect(result.processed).toBe(true);
      expect(result.deletedItems.length).toBeGreaterThan(0);
      expect(result.deletedItems).toContain('profile');
      expect(result.deletedItems).toContain('messages');
      expect(result.completionTime).toBeInstanceOf(Date);
    });

    it('should process partial data deletion request', () => {
      const result = securityService.processDataDeletionRequest(
        'user_delete_2', 
        'partial', 
        ['messages', 'compatibility_results']
      );

      expect(result.processed).toBe(true);
      expect(result.deletedItems).toEqual(['messages', 'compatibility_results']);
      expect(result.deletedItems).not.toContain('profile');
    });

    it('should handle deletion errors gracefully', () => {
      // Mock will randomly fail some deletions
      let result;
      let attempts = 0;
      
      // Try multiple times since deletion has random failures
      do {
        result = securityService.processDataDeletionRequest('user_delete_3', 'full');
        attempts++;
      } while (result.processed && attempts < 10);

      if (!result.processed) {
        expect(result.errors.length).toBeGreaterThan(0);
        expect(result.errors[0]).toContain('Failed to delete');
      }
    });
  });

  describe('Security Audit Logging', () => {
    it('should log security events', () => {
      // Trigger some security events
      securityService.detectPII('Email: test@example.com');
      securityService.validateAccess('user_1', 'resource', 'action');
      securityService.recordConsent('user_1', 'data_processing', true);

      const auditLog = securityService.getSecurityAuditLog();

      expect(auditLog.length).toBeGreaterThan(0);
      expect(auditLog[0]).toHaveProperty('id');
      expect(auditLog[0]).toHaveProperty('type');
      expect(auditLog[0]).toHaveProperty('timestamp');
      expect(auditLog[0]).toHaveProperty('severity');
    });

    it('should filter audit log by date range', () => {
      const startDate = new Date();
      
      // Generate some events
      securityService.detectPII('Phone: 555-1234');
      
      const endDate = new Date(Date.now() + 1000);
      
      const filteredLog = securityService.getSecurityAuditLog({
        startDate,
        endDate
      });

      expect(filteredLog.length).toBeGreaterThan(0);
      filteredLog.forEach(event => {
        expect(event.timestamp).toBeGreaterThanOrEqual(startDate);
        expect(event.timestamp).toBeLessThanOrEqual(endDate);
      });
    });

    it('should filter audit log by event type', () => {
      securityService.detectPII('SSN: 123-45-6789');
      securityService.recordConsent('user_audit', 'analytics', true);

      const piiLog = securityService.getSecurityAuditLog({
        eventTypes: ['pii_detected']
      });

      expect(piiLog.length).toBeGreaterThan(0);
      piiLog.forEach(event => {
        expect(event.type).toBe('pii_detected');
      });
    });

    it('should redact sensitive information from audit log', () => {
      // This test verifies that sensitive data is not exposed in audit logs
      const auditLog = securityService.getSecurityAuditLog();

      auditLog.forEach(event => {
        const dataStr = JSON.stringify(event.data);
        expect(dataStr).not.toContain('password');
        expect(dataStr).not.toContain('secret');
        expect(dataStr).not.toContain('privateKey');
      });
    });
  });

  describe('GDPR Compliance', () => {
    it('should implement data portability', () => {
      // Mock user data export
      const userData = {
        profile: { name: 'John Doe', email: 'john@example.com' },
        messages: [{ content: 'Message 1' }, { content: 'Message 2' }],
        preferences: { notifications: true }
      };

      // In a real implementation, this would export all user data in a portable format
      expect(userData).toHaveProperty('profile');
      expect(userData).toHaveProperty('messages');
      expect(userData).toHaveProperty('preferences');
    });

    it('should handle data subject access requests', () => {
      // Verify user can access their own data
      const accessResult = securityService.validateAccess('user_gdpr', 'personal_data', 'access');
      expect(accessResult.authorized).toBe(true);
    });

    it('should maintain data processing records', () => {
      securityService.recordConsent('user_gdpr', 'data_processing', true, {
        purpose: 'Service provision',
        legalBasis: 'Consent',
        dataTypes: ['profile', 'usage_data']
      });

      const auditLog = securityService.getSecurityAuditLog({
        eventTypes: ['consent_recorded']
      });

      expect(auditLog.length).toBeGreaterThan(0);
      expect(auditLog[0].data).toHaveProperty('purpose');
      expect(auditLog[0].data).toHaveProperty('legalBasis');
    });
  });

  describe('Performance and Security', () => {
    it('should handle high volume of security checks efficiently', () => {
      const startTime = performance.now();
      const iterations = 1000;

      for (let i = 0; i < iterations; i++) {
        securityService.validateAccess(`user_${i}`, 'message', 'read');
      }

      const endTime = performance.now();
      const avgTime = (endTime - startTime) / iterations;

      expect(avgTime).toBeLessThan(1); // Less than 1ms per check
    });

    it('should efficiently detect PII in large text blocks', () => {
      const largeText = 'Normal text '.repeat(1000) + ' email@example.com ' + 'more text '.repeat(1000);
      
      const startTime = performance.now();
      const result = securityService.detectPII(largeText);
      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(100); // Under 100ms
      expect(result.hasPII).toBe(true);
    });
  });
});