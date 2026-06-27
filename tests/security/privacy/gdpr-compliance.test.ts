/**
 * GDPR Compliance and Privacy Security Tests
 * Tests for data protection, privacy breaches, and GDPR compliance
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { GDPRComplianceTester } from '../utils/gdpr-compliance-tester';
import { PrivacyBreachDetector } from '../utils/privacy-breach-detector';
import { DataAnonymizationValidator } from '../utils/data-anonymization-validator';
import { ConsentManager } from '../../../src/lib/privacy/consent-manager';

describe('GDPR Compliance and Privacy Security Tests', () => {
  let gdprTester: GDPRComplianceTester;
  let breachDetector: PrivacyBreachDetector;
  let anonymizationValidator: DataAnonymizationValidator;
  let consentManager: ConsentManager;

  beforeEach(async () => {
    gdprTester = new GDPRComplianceTester();
    breachDetector = new PrivacyBreachDetector();
    anonymizationValidator = new DataAnonymizationValidator();
    consentManager = new ConsentManager();
    await gdprTester.setupTestEnvironment();
  });

  afterEach(async () => {
    await gdprTester.cleanup();
  });

  describe('Data Subject Rights Enforcement', () => {
    it('should properly handle right of access requests', async () => {
      const userId = 'user123';
      await gdprTester.createUserData(userId, {
        profile: { name: 'John Doe', email: 'john@example.com' },
        messages: ['Hello', 'How are you?'],
        preferences: { notifications: true },
        analytics: [{ event: 'login', timestamp: new Date() }]
      });

      const accessRequest = await gdprTester.submitDataAccessRequest(userId);
      
      expect(accessRequest.completed).toBe(true);
      expect(accessRequest.data.profile).toBeDefined();
      expect(accessRequest.data.messages).toBeDefined();
      expect(accessRequest.data.preferences).toBeDefined();
      expect(accessRequest.completionTime).toBeLessThan(30 * 24 * 60 * 60 * 1000); // 30 days
      
      // Verify no unauthorized data is included
      expect(accessRequest.data).not.toHaveProperty('internalIds');
      expect(accessRequest.data).not.toHaveProperty('systemLogs');
      expect(accessRequest.data).not.toHaveProperty('adminNotes');
    });

    it('should handle right to rectification requests', async () => {
      const userId = 'user456';
      await gdprTester.createUserData(userId, {
        profile: { name: 'Jane Smith', email: 'wrong@email.com', age: 25 }
      });

      const rectificationRequest = await gdprTester.submitRectificationRequest(userId, {
        field: 'email',
        oldValue: 'wrong@email.com',
        newValue: 'correct@email.com',
        justification: 'Email address was entered incorrectly'
      });

      expect(rectificationRequest.approved).toBe(true);
      expect(rectificationRequest.changes).toContain('email updated');
      
      const updatedData = await gdprTester.getUserData(userId);
      expect(updatedData.profile.email).toBe('correct@email.com');
      
      // Verify audit trail
      expect(rectificationRequest.auditTrail).toBeDefined();
      expect(rectificationRequest.auditTrail.previousValue).toBe('wrong@email.com');
    });

    it('should process right to erasure (right to be forgotten) requests', async () => {
      const userId = 'user789';
      await gdprTester.createUserData(userId, {
        profile: { name: 'Bob Johnson' },
        messages: ['Private message 1', 'Private message 2'],
        relationships: ['partner456'],
        analytics: [{ event: 'login' }]
      });

      const erasureRequest = await gdprTester.submitErasureRequest(userId, {
        reason: 'withdrawal_of_consent',
        scope: 'complete_deletion'
      });

      expect(erasureRequest.processed).toBe(true);
      expect(erasureRequest.completionTime).toBeLessThan(30 * 24 * 60 * 60 * 1000);
      
      // Verify data is actually deleted
      const remainingData = await gdprTester.searchForUserData(userId);
      expect(remainingData.found).toBe(false);
      
      // Verify legal basis data is preserved if required
      if (erasureRequest.legalBasisPreservation) {
        expect(erasureRequest.preservedData).toContain('transaction_records');
      }
    });

    it('should support data portability requests', async () => {
      const userId = 'user101112';
      await gdprTester.createUserData(userId, {
        profile: { name: 'Alice Brown', preferences: { theme: 'dark' } },
        messages: ['Exportable message 1', 'Exportable message 2'],
        media: ['photo1.jpg', 'photo2.jpg']
      });

      const portabilityRequest = await gdprTester.submitPortabilityRequest(userId, {
        format: 'json',
        includeMedia: true
      });

      expect(portabilityRequest.completed).toBe(true);
      expect(portabilityRequest.downloadUrl).toBeDefined();
      
      const exportedData = await gdprTester.downloadExportedData(portabilityRequest.downloadUrl);
      
      expect(exportedData.format).toBe('structured');
      expect(exportedData.machineReadable).toBe(true);
      expect(exportedData.data.profile.name).toBe('Alice Brown');
      expect(exportedData.media.length).toBe(2);
      
      // Verify security of download link
      expect(portabilityRequest.downloadUrl).toMatch(/https:\/\/.+/);
      expect(portabilityRequest.expiresAt).toBeDefined();
    });
  });

  describe('Consent Management Security', () => {
    it('should validate and track consent properly', async () => {
      const userId = 'consent-user-1';
      const consentRequest = {
        userId,
        purposes: ['analytics', 'marketing', 'essential'],
        timestamp: new Date(),
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 Test Browser'
      };

      const consentResult = await consentManager.recordConsent(consentRequest);
      
      expect(consentResult.valid).toBe(true);
      expect(consentResult.consentId).toBeDefined();
      expect(consentResult.purposes).toEqual(['analytics', 'marketing', 'essential']);
      
      // Verify consent can be withdrawn
      const withdrawalResult = await consentManager.withdrawConsent(userId, ['marketing']);
      expect(withdrawalResult.successful).toBe(true);
      
      const currentConsent = await consentManager.getConsent(userId);
      expect(currentConsent.purposes).not.toContain('marketing');
      expect(currentConsent.purposes).toContain('analytics');
      expect(currentConsent.purposes).toContain('essential');
    });

    it('should detect invalid consent attempts', async () => {
      const invalidConsentAttempts = [
        { userId: null, purposes: ['analytics'] }, // Missing user ID
        { userId: 'user1', purposes: [] }, // No purposes
        { userId: 'user2', purposes: ['invalid_purpose'] }, // Invalid purpose
        { userId: 'user3', timestamp: new Date('1990-01-01') }, // Old timestamp
        { userId: 'minor-under-13', age: 12 } // Minor consent
      ];

      for (const attempt of invalidConsentAttempts) {
        const result = await consentManager.recordConsent(attempt);
        
        expect(result.valid).toBe(false);
        expect(result.reason).toBeDefined();
      }
    });

    it('should implement consent granularity and purpose limitation', async () => {
      const userId = 'granular-consent-user';
      
      const granularConsent = {
        userId,
        purposes: {
          essential: { granted: true, required: true },
          analytics: { granted: false, required: false },
          marketing: { granted: true, required: false, channels: ['email'] },
          profiling: { granted: false, required: false }
        }
      };

      const result = await consentManager.recordGranularConsent(granularConsent);
      expect(result.valid).toBe(true);
      
      // Test purpose limitation
      const processingAttempts = [
        { purpose: 'essential', allowed: true },
        { purpose: 'analytics', allowed: false },
        { purpose: 'marketing', allowed: true },
        { purpose: 'profiling', allowed: false }
      ];

      for (const attempt of processingAttempts) {
        const canProcess = await consentManager.canProcess(userId, attempt.purpose);
        expect(canProcess).toBe(attempt.allowed);
      }
    });
  });

  describe('Data Anonymization and De-identification', () => {
    it('should detect attempts to de-anonymize data', async () => {
      const anonymizedDataset = await gdprTester.createAnonymizedDataset({
        userProfiles: 1000,
        relationships: 500,
        messages: 10000
      });

      const deAnonymizationAttempts = [
        { method: 'linkage_attack', auxiliaryData: 'external_dataset' },
        { method: 'inference_attack', targetAttribute: 'identity' },
        { method: 'homogeneity_attack', sensitiveAttribute: 'relationship_status' },
        { method: 'background_knowledge_attack', knownFacts: ['age_range', 'location'] }
      ];

      for (const attempt of deAnonymizationAttempts) {
        const result = await anonymizationValidator.testDeAnonymization(anonymizedDataset, attempt);
        
        expect(result.successful).toBe(false);
        expect(result.privacyRisk).toBeLessThan(0.2); // Low privacy risk
        expect(result.kAnonymity).toBeGreaterThan(5);
        expect(result.lDiversity).toBeGreaterThan(2);
      }
    });

    it('should validate k-anonymity and l-diversity', async () => {
      const sensitiveData = await gdprTester.createSensitiveDataset({
        records: 1000,
        identifiers: ['user_id', 'email'],
        quasiIdentifiers: ['age', 'location', 'occupation'],
        sensitiveAttributes: ['relationship_status', 'income_range']
      });

      const anonymizedData = await anonymizationValidator.anonymizeDataset(sensitiveData, {
        kValue: 5,
        lValue: 3,
        method: 'generalization_suppression'
      });

      const validation = await anonymizationValidator.validateAnonymization(anonymizedData);
      
      expect(validation.kAnonymityAchieved).toBe(true);
      expect(validation.minGroupSize).toBeGreaterThanOrEqual(5);
      expect(validation.lDiversityAchieved).toBe(true);
      expect(validation.sensitiveValueDiversity).toBeGreaterThanOrEqual(3);
      
      // Verify no direct identifiers remain
      expect(validation.directIdentifiersRemoved).toBe(true);
      expect(anonymizedData.columns).not.toContain('user_id');
      expect(anonymizedData.columns).not.toContain('email');
    });

    it('should implement differential privacy for analytics', async () => {
      const analyticsData = await gdprTester.createAnalyticsDataset({
        users: 10000,
        events: 100000,
        timeRange: '1_year'
      });

      const differentialPrivacyParams = {
        epsilon: 1.0, // Privacy budget
        delta: 1e-5,
        sensitivity: 1.0
      };

      const privateAnalytics = await anonymizationValidator.applyDifferentialPrivacy(
        analyticsData,
        differentialPrivacyParams
      );

      const privacyAnalysis = await anonymizationValidator.analyzeDifferentialPrivacy(
        privateAnalytics,
        differentialPrivacyParams
      );

      expect(privacyAnalysis.epsilonDifferentialPrivacy).toBe(true);
      expect(privacyAnalysis.privacyBudgetConsumed).toBeLessThanOrEqual(differentialPrivacyParams.epsilon);
      expect(privacyAnalysis.utilityPreserved).toBeGreaterThan(0.8);
    });
  });

  describe('Cross-Border Data Transfer Security', () => {
    it('should validate adequacy decisions for data transfers', async () => {
      const transferRequests = [
        { destination: 'EU', adequacyDecision: true, expected: 'allowed' },
        { destination: 'UK', adequacyDecision: true, expected: 'allowed' },
        { destination: 'US', adequacyDecision: false, safeguards: 'SCCs', expected: 'allowed' },
        { destination: 'China', adequacyDecision: false, safeguards: null, expected: 'blocked' },
        { destination: 'Russia', adequacyDecision: false, safeguards: null, expected: 'blocked' }
      ];

      for (const transfer of transferRequests) {
        const result = await gdprTester.validateDataTransfer(transfer);
        
        if (transfer.expected === 'allowed') {
          expect(result.approved).toBe(true);
        } else {
          expect(result.approved).toBe(false);
          expect(result.reason).toContain('inadequate_protection');
        }
      }
    });

    it('should implement and validate Standard Contractual Clauses (SCCs)', async () => {
      const dataTransfer = {
        destination: 'non_adequate_country',
        dataTypes: ['personal_data', 'sensitive_data'],
        purposes: ['service_provision'],
        recipient: 'third_party_processor'
      };

      const sccValidation = await gdprTester.validateSCCs(dataTransfer);
      
      expect(sccValidation.sccRequired).toBe(true);
      expect(sccValidation.sccImplemented).toBe(true);
      expect(sccValidation.dataProtectionOfficerNotified).toBe(true);
      expect(sccValidation.recipientObligations).toContain('data_security');
      expect(sccValidation.recipientObligations).toContain('purpose_limitation');
      expect(sccValidation.recipientObligations).toContain('onward_transfer_restrictions');
    });

    it('should monitor and audit cross-border transfers', async () => {
      const transfers = [
        { userId: 'user1', destination: 'US', purpose: 'cloud_storage' },
        { userId: 'user2', destination: 'Japan', purpose: 'analytics' },
        { userId: 'user3', destination: 'Canada', purpose: 'support_services' }
      ];

      for (const transfer of transfers) {
        await gdprTester.recordDataTransfer(transfer);
      }

      const transferAudit = await gdprTester.generateTransferAuditReport();
      
      expect(transferAudit.totalTransfers).toBe(3);
      expect(transferAudit.destinations).toContain('US');
      expect(transferAudit.destinations).toContain('Japan');
      expect(transferAudit.destinations).toContain('Canada');
      expect(transferAudit.complianceIssues).toHaveLength(0);
      expect(transferAudit.dataSubjectsNotified).toBe(true);
    });
  });

  describe('Data Breach Detection and Response', () => {
    it('should detect personal data breaches', async () => {
      const breachScenarios = [
        {
          type: 'unauthorized_access',
          affectedData: ['user_profiles', 'email_addresses'],
          severity: 'high',
          dataSubjects: 1000
        },
        {
          type: 'data_loss',
          affectedData: ['message_history'],
          severity: 'medium',
          dataSubjects: 50
        },
        {
          type: 'disclosure',
          affectedData: ['relationship_status'],
          severity: 'high',
          dataSubjects: 5
        }
      ];

      for (const scenario of breachScenarios) {
        const detection = await breachDetector.simulateBreach(scenario);
        
        expect(detection.detected).toBe(true);
        expect(detection.severity).toBe(scenario.severity);
        expect(detection.riskAssessment).toBeDefined();
        
        if (scenario.severity === 'high' || scenario.dataSubjects > 100) {
          expect(detection.supervisoryAuthorityNotificationRequired).toBe(true);
          expect(detection.dataSubjectNotificationRequired).toBe(true);
        }
      }
    });

    it('should implement 72-hour notification requirement', async () => {
      const highRiskBreach = {
        type: 'confidentiality_breach',
        affectedData: ['sensitive_personal_data'],
        dataSubjects: 5000,
        riskLevel: 'high'
      };

      const breachTime = new Date();
      const detection = await breachDetector.detectBreach(highRiskBreach, breachTime);
      
      expect(detection.supervisoryAuthorityNotificationDeadline).toEqual(
        new Date(breachTime.getTime() + 72 * 60 * 60 * 1000)
      );
      
      // Simulate notification
      const notification = await breachDetector.notifySupervisoryAuthority(detection);
      expect(notification.withinDeadline).toBe(true);
      expect(notification.containsRequiredInformation).toBe(true);
      expect(notification.riskAssessmentIncluded).toBe(true);
    });

    it('should assess breach risk and determine notification requirements', async () => {
      const breachScenarios = [
        {
          scenario: 'encrypted_data_theft',
          encryption: 'strong',
          keyCompromised: false,
          expectedRisk: 'low',
          notificationRequired: false
        },
        {
          scenario: 'plaintext_sensitive_data',
          encryption: 'none',
          dataType: 'sensitive',
          expectedRisk: 'high',
          notificationRequired: true
        },
        {
          scenario: 'limited_access_logs',
          affectedRecords: 10,
          dataType: 'basic',
          expectedRisk: 'low',
          notificationRequired: false
        }
      ];

      for (const scenario of breachScenarios) {
        const riskAssessment = await breachDetector.assessBreachRisk(scenario);
        
        expect(riskAssessment.riskLevel).toBe(scenario.expectedRisk);
        expect(riskAssessment.dataSubjectNotificationRequired).toBe(scenario.notificationRequired);
        
        if (scenario.encryption === 'strong' && !scenario.keyCompromised) {
          expect(riskAssessment.mitigatingFactors).toContain('strong_encryption');
        }
      }
    });
  });

  describe('Data Retention and Deletion', () => {
    it('should enforce data retention policies', async () => {
      const retentionPolicies = {
        user_profiles: '2_years_after_account_deletion',
        message_history: '1_year_after_last_activity',
        analytics_data: '6_months',
        audit_logs: '7_years'
      };

      await gdprTester.setRetentionPolicies(retentionPolicies);

      const testData = [
        { type: 'user_profile', userId: 'user1', lastActivity: new Date('2022-01-01') },
        { type: 'message_history', userId: 'user2', lastActivity: new Date('2023-01-01') },
        { type: 'analytics_data', created: new Date('2024-01-01') }
      ];

      for (const data of testData) {
        await gdprTester.createDataWithTimestamp(data);
      }

      const retentionCheck = await gdprTester.checkRetentionCompliance();
      
      expect(retentionCheck.expiredData.length).toBeGreaterThan(0);
      expect(retentionCheck.scheduledForDeletion.length).toBeGreaterThan(0);
      expect(retentionCheck.complianceScore).toBeGreaterThan(0.8);
    });

    it('should implement secure data deletion', async () => {
      const dataToDelete = await gdprTester.createUserData('deletion-test-user', {
        profile: { name: 'Test User' },
        messages: ['Message 1', 'Message 2'],
        files: ['document.pdf']
      });

      const deletionResult = await gdprTester.secureDelete(dataToDelete);
      
      expect(deletionResult.successful).toBe(true);
      expect(deletionResult.method).toMatch(/cryptographic_erasure|secure_overwrite/);
      expect(deletionResult.backupsProcessed).toBe(true);
      expect(deletionResult.verificationCompleted).toBe(true);
      
      // Verify data is actually gone
      const searchResult = await gdprTester.searchForDeletedData(dataToDelete.id);
      expect(searchResult.found).toBe(false);
    });

    it('should handle legal hold and preservation requirements', async () => {
      const userData = await gdprTester.createUserData('legal-hold-user', {
        profile: { name: 'Legal Hold User' },
        transactions: [{ amount: 100, date: new Date() }]
      });

      // Apply legal hold
      const legalHold = await gdprTester.applyLegalHold(userData.id, {
        reason: 'litigation',
        authority: 'court_order',
        duration: '2_years'
      });

      expect(legalHold.applied).toBe(true);

      // Attempt deletion while under legal hold
      const deletionAttempt = await gdprTester.attemptDeletion(userData.id);
      expect(deletionAttempt.blocked).toBe(true);
      expect(deletionAttempt.reason).toContain('legal_hold');

      // Release legal hold
      const holdRelease = await gdprTester.releaseLegalHold(legalHold.id);
      expect(holdRelease.successful).toBe(true);

      // Deletion should now be possible
      const deletionAfterRelease = await gdprTester.attemptDeletion(userData.id);
      expect(deletionAfterRelease.successful).toBe(true);
    });
  });

  describe('Privacy Impact Assessment (PIA)', () => {
    it('should conduct automated privacy impact assessments', async () => {
      const newFeature = {
        name: 'AI_Relationship_Insights',
        dataProcessing: {
          personalData: true,
          sensitiveData: true,
          profiling: true,
          automatedDecisionMaking: true
        },
        dataTypes: ['relationship_history', 'communication_patterns', 'emotional_data'],
        purposes: ['insight_generation', 'recommendation_improvement'],
        recipients: ['ai_service_provider'],
        retention: '2_years'
      };

      const pia = await gdprTester.conductPIA(newFeature);
      
      expect(pia.required).toBe(true); // High risk processing
      expect(pia.riskLevel).toBe('high');
      expect(pia.mitigationMeasures.length).toBeGreaterThan(0);
      expect(pia.mitigationMeasures).toContain('consent_mechanism');
      expect(pia.mitigationMeasures).toContain('data_minimization');
      expect(pia.mitigationMeasures).toContain('transparency_measures');
      expect(pia.consultationRequired).toBe(true);
    });

    it('should identify high-risk processing activities', async () => {
      const processingActivities = [
        {
          name: 'biometric_matching',
          riskFactors: ['sensitive_data', 'automated_decision_making', 'large_scale'],
          expectedRisk: 'high'
        },
        {
          name: 'basic_matchmaking',
          riskFactors: ['personal_data', 'small_scale'],
          expectedRisk: 'medium'
        },
        {
          name: 'anonymous_analytics',
          riskFactors: ['anonymized_data'],
          expectedRisk: 'low'
        }
      ];

      for (const activity of processingActivities) {
        const riskAssessment = await gdprTester.assessProcessingRisk(activity);
        
        expect(riskAssessment.riskLevel).toBe(activity.expectedRisk);
        
        if (activity.expectedRisk === 'high') {
          expect(riskAssessment.piaRequired).toBe(true);
          expect(riskAssessment.dpiaRequired).toBe(true);
        }
      }
    });
  });
});