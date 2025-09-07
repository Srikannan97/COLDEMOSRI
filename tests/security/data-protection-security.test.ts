import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SecurityTestUtilities } from '../utils/security-test-utilities';
import { TestDatabaseManager } from '../utils/test-database-manager';
import crypto from 'crypto';

/**
 * Data Protection Security Testing Suite
 * 
 * Comprehensive testing for encryption validation, PII handling, data anonymization,
 * GDPR compliance, and spiritual analysis data protection
 */
describe('Data Protection Security Testing', () => {
  let supabase: SupabaseClient;
  let securityUtils: SecurityTestUtilities;
  let testDbManager: TestDatabaseManager;
  let testUsers: any[] = [];
  let sensitiveTestData: any[] = [];

  beforeAll(async () => {
    supabase = createClient(
      process.env.VITE_SUPABASE_URL || '',
      process.env.VITE_SUPABASE_ANON_KEY || ''
    );
    securityUtils = new SecurityTestUtilities(supabase);
    testDbManager = new TestDatabaseManager();
  });

  afterAll(async () => {
    await testDbManager.cleanupTestData();
    // Cleanup sensitive test data
    for (const data of sensitiveTestData) {
      await securityUtils.secureDelete(data);
    }
  });

  describe('Encryption Validation Testing', () => {
    it('should encrypt PII data at rest', async () => {
      const user = await testDbManager.createTestUser({
        email: 'encryption-test@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const piiData = {
        fullName: 'John Doe Smith',
        phoneNumber: '+1-555-123-4567',
        address: '123 Private Street, City, State, 12345',
        emergencyContact: 'Jane Smith - +1-555-987-6543',
        medicalHistory: 'Previous therapy sessions, anxiety treatment'
      };

      // Store PII data
      const { data: profileData } = await supabase
        .from('user_profiles')
        .update({
          full_name: piiData.fullName,
          phone_number: piiData.phoneNumber,
          address: piiData.address,
          emergency_contact: piiData.emergencyContact,
          medical_history: piiData.medicalHistory
        })
        .eq('id', user.id)
        .select('*')
        .single();

      // Verify data is encrypted in database
      const encryptionTest = await securityUtils.testDataEncryption({
        tableName: 'user_profiles',
        recordId: user.id,
        sensitiveFields: ['full_name', 'phone_number', 'address', 'medical_history']
      });

      expect(encryptionTest.encryptedAtRest).toBe(true);
      expect(encryptionTest.encryptionAlgorithm).toBe('AES-256-GCM');
      expect(encryptionTest.keyRotationEnabled).toBe(true);

      // Verify sensitive fields are not stored in plain text
      for (const field of encryptionTest.sensitiveFields) {
        expect(encryptionTest.fieldEncryption[field].isEncrypted).toBe(true);
        expect(encryptionTest.fieldEncryption[field].plaintextFound).toBe(false);
      }
    });

    it('should encrypt spiritual analysis data with field-level encryption', async () => {
      const user = await testDbManager.createTestUser({
        email: 'spiritual-encryption@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const spiritualData = {
        palmistryReading: 'Detailed palm reading with life line analysis',
        astrologyChart: 'Birth chart with planetary positions and interpretations',
        numerologyProfile: 'Life path number 7, destiny number 3 analysis',
        handwritingAnalysis: 'Personality traits revealed through handwriting patterns'
      };

      // Store spiritual analysis data
      const analysisTypes = ['palmistry', 'astrology', 'numerology', 'handwriting'];
      const analyses = [];

      for (let i = 0; i < analysisTypes.length; i++) {
        const { data } = await supabase
          .from('spiritual_analysis')
          .insert({
            user_id: user.id,
            analysis_type: analysisTypes[i],
            analysis_data: {
              interpretation: Object.values(spiritualData)[i],
              confidenceScore: 0.85,
              insights: ['Insight 1', 'Insight 2']
            },
            confidence_score: 0.85
          })
          .select('*')
          .single();
        
        analyses.push(data);
      }

      // Test encryption of spiritual analysis data
      const encryptionTest = await securityUtils.testSpiritualDataEncryption({
        userId: user.id,
        analysisIds: analyses.map(a => a.id)
      });

      expect(encryptionTest.analysisDataEncrypted).toBe(true);
      expect(encryptionTest.encryptionLevel).toBe('field-level');
      expect(encryptionTest.keyPerUser).toBe(true);
      expect(encryptionTest.interpretationEncrypted).toBe(true);
      expect(encryptionTest.insightsEncrypted).toBe(true);
    });

    it('should use end-to-end encryption for anonymous messages', async () => {
      const user1 = await testDbManager.createTestUser({
        email: 'e2e-user1@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });

      const user2 = await testDbManager.createTestUser({
        email: 'e2e-user2@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });

      testUsers.push(user1, user2);

      const messageContent = 'This is a sensitive private message about personal feelings';
      const pairCode = crypto.randomBytes(16).toString('hex');

      // Send encrypted message
      const e2eTest = await securityUtils.testE2EEncryption({
        senderId: user1.id,
        recipientId: user2.id,
        messageContent: messageContent,
        pairCode: pairCode
      });

      expect(e2eTest.messageEncrypted).toBe(true);
      expect(e2eTest.encryptionProtocol).toBe('Signal Protocol');
      expect(e2eTest.keyExchangeSecure).toBe(true);
      expect(e2eTest.forwardSecrecy).toBe(true);
      expect(e2eTest.deniability).toBe(true);
      expect(e2eTest.plaintextLeakage).toBe(false);

      // Verify message cannot be decrypted without proper keys
      expect(e2eTest.unauthorizedDecryption).toBe(false);
    });

    it('should implement key rotation for encrypted data', async () => {
      const user = await testDbManager.createTestUser({
        email: 'key-rotation@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      // Create encrypted data
      const encryptedData = await securityUtils.createEncryptedTestData({
        userId: user.id,
        dataType: 'personal_profile',
        sensitiveContent: 'Personal therapy notes and session recordings'
      });

      // Test key rotation
      const rotationTest = await securityUtils.testKeyRotation({
        userId: user.id,
        dataId: encryptedData.id,
        currentKeyVersion: 1
      });

      expect(rotationTest.rotationSuccessful).toBe(true);
      expect(rotationTest.newKeyVersion).toBe(2);
      expect(rotationTest.oldDataAccessible).toBe(true); // With new key
      expect(rotationTest.oldKeyDeactivated).toBe(true);
      expect(rotationTest.dataIntegrityMaintained).toBe(true);
    });
  });

  describe('PII Handling and Data Minimization', () => {
    it('should classify and protect PII data automatically', async () => {
      const testData = {
        name: 'Jane Elizabeth Smith',
        ssn: '123-45-6789',
        email: 'jane.smith@example.com',
        phone: '555-123-4567',
        address: '456 Oak Street, Springfield, IL 62701',
        birthday: '1985-07-15',
        emergencyContact: 'John Smith (spouse) - 555-987-6543',
        therapyNotes: 'Client discusses childhood trauma and anxiety issues'
      };

      const piiClassification = await securityUtils.classifyPII(testData);

      expect(piiClassification.detectedPII).toContain('ssn');
      expect(piiClassification.detectedPII).toContain('phone');
      expect(piiClassification.detectedPII).toContain('address');
      expect(piiClassification.classification.ssn).toBe('HIGHLY_SENSITIVE');
      expect(piiClassification.classification.therapyNotes).toBe('SENSITIVE');
      expect(piiClassification.classification.name).toBe('PERSONAL');
      expect(piiClassification.classification.email).toBe('PERSONAL');
    });

    it('should implement data minimization for different user roles', async () => {
      const client = await testDbManager.createTestUser({
        email: 'client-minimization@heartconnect.test',
        password: 'ClientPassword123!',
        role: 'individual_user'
      });

      const coach = await testDbManager.createTestUser({
        email: 'coach-minimization@heartconnect.test',
        password: 'CoachPassword123!',
        role: 'coach'
      });

      testUsers.push(client, coach);

      const clientData = {
        fullName: 'Client Test User',
        age: 28,
        email: client.email,
        phone: '555-0101',
        address: '123 Client Street',
        ssn: '123-45-6789',
        medicalHistory: 'Depression, anxiety treatment',
        sessionNotes: 'Weekly therapy sessions since January'
      };

      // Test data minimization for coach view
      const coachView = await securityUtils.testDataMinimization({
        viewerRole: 'coach',
        viewerId: coach.id,
        targetUserId: client.id,
        requestedData: clientData,
        context: 'therapy_session'
      });

      expect(coachView.allowedFields).toContain('fullName');
      expect(coachView.allowedFields).toContain('age');
      expect(coachView.allowedFields).toContain('medicalHistory');
      expect(coachView.allowedFields).not.toContain('ssn');
      expect(coachView.allowedFields).not.toContain('address');
      expect(coachView.redactedFields).toContain('ssn');

      // Test data minimization for administrative view
      const adminView = await securityUtils.testDataMinimization({
        viewerRole: 'admin',
        viewerId: 'admin-user',
        targetUserId: client.id,
        requestedData: clientData,
        context: 'account_management'
      });

      expect(adminView.allowedFields).toContain('email');
      expect(adminView.allowedFields).toContain('phone');
      expect(adminView.allowedFields).not.toContain('medicalHistory');
      expect(adminView.allowedFields).not.toContain('sessionNotes');
    });

    it('should enforce data retention policies', async () => {
      const user = await testDbManager.createTestUser({
        email: 'retention-test@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      // Create data with different retention requirements
      const retentionData = [
        {
          type: 'session_notes',
          content: 'Therapy session notes',
          retentionPeriod: 7, // 7 years for therapy records
          createdDate: new Date(Date.now() - 8 * 365 * 24 * 60 * 60 * 1000) // 8 years ago
        },
        {
          type: 'anonymous_messages',
          content: 'Private messages',
          retentionPeriod: 1, // 1 year for messages
          createdDate: new Date(Date.now() - 2 * 365 * 24 * 60 * 60 * 1000) // 2 years ago
        },
        {
          type: 'login_logs',
          content: 'User login activity',
          retentionPeriod: 0.25, // 3 months for logs
          createdDate: new Date(Date.now() - 4 * 30 * 24 * 60 * 60 * 1000) // 4 months ago
        }
      ];

      const retentionTest = await securityUtils.testDataRetention({
        userId: user.id,
        dataItems: retentionData
      });

      expect(retentionTest.expiredItems).toContain('anonymous_messages');
      expect(retentionTest.expiredItems).toContain('login_logs');
      expect(retentionTest.expiredItems).not.toContain('session_notes');
      expect(retentionTest.automaticDeletionTriggered).toBe(true);
      expect(retentionTest.deletionAuditLogged).toBe(true);
    });

    it('should handle right to be forgotten requests', async () => {
      const user = await testDbManager.createTestUser({
        email: 'erasure-test@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      // Create comprehensive user data
      await securityUtils.createComprehensiveUserData(user.id, {
        profile: true,
        spiritualAnalysis: true,
        messages: true,
        sessionNotes: true,
        backups: true
      });

      // Process erasure request
      const erasureTest = await securityUtils.testRightToErasure({
        userId: user.id,
        requestReason: 'user_request',
        legalBasis: 'GDPR Article 17'
      });

      expect(erasureTest.erasureCompleted).toBe(true);
      expect(erasureTest.dataTypesErased).toContain('personal_profile');
      expect(erasureTest.dataTypesErased).toContain('spiritual_analysis');
      expect(erasureTest.dataTypesErased).toContain('anonymous_messages');
      expect(erasureTest.backupsErased).toBe(true);
      expect(erasureTest.erasureAuditLog).toBeDefined();
      expect(erasureTest.legalHoldsRespected).toBe(true);
    });
  });

  describe('Data Anonymization Testing', () => {
    it('should properly anonymize user data for analytics', async () => {
      const users = [];
      for (let i = 0; i < 5; i++) {
        const user = await testDbManager.createTestUser({
          email: `analytics-user-${i}@heartconnect.test`,
          password: 'SecurePassword123!',
          role: 'individual_user'
        });
        users.push(user);
      }
      testUsers.push(...users);

      // Create diverse user data
      const userData = users.map((user, index) => ({
        userId: user.id,
        age: 25 + index * 5,
        location: `City ${index}`,
        relationshipStatus: ['single', 'dating', 'married', 'divorced', 'widowed'][index],
        sessionCount: (index + 1) * 3,
        satisfactionScore: 3.5 + (index * 0.5)
      }));

      const anonymizationTest = await securityUtils.testDataAnonymization({
        originalData: userData,
        anonymizationMethod: 'k-anonymity',
        k: 2 // k-anonymity with k=2
      });

      expect(anonymizationTest.anonymized).toBe(true);
      expect(anonymizationTest.kAnonymityAchieved).toBe(true);
      expect(anonymizationTest.identifierRemovalComplete).toBe(true);
      expect(anonymizationTest.quasiIdentifierGeneralized).toBe(true);
      expect(anonymizationTest.dataUtilityPreserved).toBeGreaterThan(0.7);
      expect(anonymizationTest.reIdentificationRisk).toBeLessThan(0.1);
    });

    it('should implement differential privacy for statistical queries', async () => {
      const user = await testDbManager.createTestUser({
        email: 'dp-test@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const differentialPrivacyTest = await securityUtils.testDifferentialPrivacy({
        query: 'average_satisfaction_score',
        dataset: 'user_satisfaction_metrics',
        epsilon: 0.1, // Privacy parameter
        delta: 1e-5   // Relaxation parameter
      });

      expect(differentialPrivacyTest.privacyPreserved).toBe(true);
      expect(differentialPrivacyTest.noiseAdded).toBe(true);
      expect(differentialPrivacyTest.epsilonCompliant).toBe(true);
      expect(differentialPrivacyTest.queryAccuracy).toBeGreaterThan(0.85);
    });

    it('should protect against re-identification attacks', async () => {
      const users = [];
      for (let i = 0; i < 10; i++) {
        const user = await testDbManager.createTestUser({
          email: `reident-user-${i}@heartconnect.test`,
          password: 'SecurePassword123!',
          role: 'individual_user'
        });
        users.push(user);
      }
      testUsers.push(...users);

      // Anonymize and test re-identification resistance
      const reidentificationTest = await securityUtils.testReidentificationResistance({
        anonymizedDataset: 'user_behavior_analysis',
        auxiliaryInformation: 'public_social_media_data',
        attackMethods: ['linkage_attack', 'inference_attack', 'background_knowledge']
      });

      expect(reidentificationTest.linkageAttackResistant).toBe(true);
      expect(reidentificationTest.inferenceAttackResistant).toBe(true);
      expect(reidentificationTest.backgroundKnowledgeAttackResistant).toBe(true);
      expect(reidentificationTest.overallRisk).toBeLessThan(0.05);
    });
  });

  describe('GDPR Compliance Testing', () => {
    it('should implement lawful basis validation for data processing', async () => {
      const user = await testDbManager.createTestUser({
        email: 'gdpr-basis@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const lawfulBasisTests = [
        {
          processingType: 'profile_creation',
          expectedBasis: 'consent',
          dataCategories: ['name', 'email', 'preferences']
        },
        {
          processingType: 'therapy_sessions',
          expectedBasis: 'vital_interests',
          dataCategories: ['medical_history', 'session_notes']
        },
        {
          processingType: 'billing',
          expectedBasis: 'contract',
          dataCategories: ['payment_info', 'billing_address']
        },
        {
          processingType: 'fraud_prevention',
          expectedBasis: 'legitimate_interests',
          dataCategories: ['ip_address', 'device_fingerprint']
        }
      ];

      for (const test of lawfulBasisTests) {
        const basisValidation = await securityUtils.validateLawfulBasis({
          userId: user.id,
          processingType: test.processingType,
          dataCategories: test.dataCategories
        });

        expect(basisValidation.hasLawfulBasis).toBe(true);
        expect(basisValidation.basis).toBe(test.expectedBasis);
        expect(basisValidation.documented).toBe(true);
      }
    });

    it('should handle data portability requests', async () => {
      const user = await testDbManager.createTestUser({
        email: 'portability-test@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      // Create comprehensive user data
      await securityUtils.createComprehensiveUserData(user.id);

      const portabilityTest = await securityUtils.testDataPortability({
        userId: user.id,
        requestedFormat: 'JSON',
        includeMetadata: true
      });

      expect(portabilityTest.exportGenerated).toBe(true);
      expect(portabilityTest.formatCompliant).toBe(true);
      expect(portabilityTest.dataComplete).toBe(true);
      expect(portabilityTest.structuredFormat).toBe(true);
      expect(portabilityTest.machineReadable).toBe(true);
      expect(portabilityTest.metadataIncluded).toBe(true);
      expect(portabilityTest.exportSize).toBeGreaterThan(0);
    });

    it('should implement consent management with granular controls', async () => {
      const user = await testDbManager.createTestUser({
        email: 'consent-test@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const consentTests = [
        {
          purpose: 'spiritual_analysis',
          consentGiven: true,
          processingAllowed: true
        },
        {
          purpose: 'marketing_emails',
          consentGiven: false,
          processingAllowed: false
        },
        {
          purpose: 'analytics',
          consentGiven: true,
          processingAllowed: true
        },
        {
          purpose: 'third_party_sharing',
          consentGiven: false,
          processingAllowed: false
        }
      ];

      for (const test of consentTests) {
        const consentValidation = await securityUtils.testConsentManagement({
          userId: user.id,
          purpose: test.purpose,
          consentStatus: test.consentGiven
        });

        expect(consentValidation.processingAllowed).toBe(test.processingAllowed);
        expect(consentValidation.consentLogged).toBe(true);
        expect(consentValidation.withdrawalAvailable).toBe(true);
        expect(consentValidation.granular).toBe(true);
      }
    });

    it('should validate data processing impact assessments (DPIA)', async () => {
      const dpiaTest = await securityUtils.validateDPIA({
        processingActivity: 'spiritual_analysis_ai_processing',
        riskLevel: 'high',
        specialCategories: ['health_data', 'philosophical_beliefs']
      });

      expect(dpiaTest.dpiaRequired).toBe(true);
      expect(dpiaTest.dpiaCompleted).toBe(true);
      expect(dpiaTest.risksIdentified).toContain('profiling');
      expect(dpiaTest.risksIdentified).toContain('automated_decision_making');
      expect(dpiaTest.mitigationsImplemented).toBeDefined();
      expect(dpiaTest.supervisoryAuthorityConsulted).toBe(true);
    });
  });

  describe('Healthcare Data Security (HIPAA-like)', () => {
    it('should protect therapy session data with healthcare-level security', async () => {
      const client = await testDbManager.createTestUser({
        email: 'therapy-client@heartconnect.test',
        password: 'ClientPassword123!',
        role: 'individual_user'
      });

      const coach = await testDbManager.createTestUser({
        email: 'therapy-coach@heartconnect.test',
        password: 'CoachPassword123!',
        role: 'coach'
      });

      testUsers.push(client, coach);

      const sessionData = {
        clientId: client.id,
        coachId: coach.id,
        sessionNotes: 'Client discussed relationship anxiety and communication issues',
        diagnosis: 'Adjustment disorder with anxiety',
        treatmentPlan: 'Weekly sessions focusing on communication skills',
        medications: 'None currently prescribed'
      };

      const hipaaTest = await securityUtils.testHIPAACompliance({
        sessionData: sessionData,
        accessContext: 'therapy_session'
      });

      expect(hipaaTest.dataEncrypted).toBe(true);
      expect(hipaaTest.accessLogged).toBe(true);
      expect(hipaaTest.minimumNecessaryPrinciple).toBe(true);
      expect(hipaaTest.authorizedAccess).toBe(true);
      expect(hipaaTest.auditTrailMaintained).toBe(true);
      expect(hipaaTest.breachNotificationReady).toBe(true);
    });

    it('should implement business associate agreement controls', async () => {
      const baaTest = await securityUtils.testBusinessAssociateCompliance({
        thirdPartyService: 'ai_analysis_provider',
        dataShared: ['spiritual_analysis', 'personality_insights'],
        purpose: 'enhanced_compatibility_matching'
      });

      expect(baaTest.baaInPlace).toBe(true);
      expect(baaTest.dataEncryptedInTransit).toBe(true);
      expect(baaTest.dataEncryptedAtRest).toBe(true);
      expect(baaTest.accessControls).toBe(true);
      expect(baaTest.auditLogging).toBe(true);
      expect(baaTest.incidentReportingProcedures).toBe(true);
      expect(baaTest.dataReturnOrDestroyProcedures).toBe(true);
    });
  });

  describe('Spiritual Analysis Data Protection', () => {
    it('should protect spiritual beliefs and analysis with enhanced privacy', async () => {
      const user = await testDbManager.createTestUser({
        email: 'spiritual-privacy@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const spiritualData = {
        religiousAffiliation: 'Hindu',
        spiritualPractices: ['meditation', 'yoga', 'prayer'],
        beliefs: 'Strong belief in karma and reincarnation',
        palmReadingResults: 'Detailed palm analysis with life predictions',
        astrologyChart: 'Complete birth chart with personality insights',
        numerologyProfile: 'Life path analysis and destiny numbers'
      };

      const spiritualProtectionTest = await securityUtils.testSpiritualDataProtection({
        userId: user.id,
        spiritualData: spiritualData
      });

      expect(spiritualProtectionTest.beliefDataEncrypted).toBe(true);
      expect(spiritualProtectionTest.accessRestrictedToOwner).toBe(true);
      expect(spiritualProtectionTest.anonymizedForAnalytics).toBe(true);
      expect(spiritualProtectionTest.noDiscriminationPrevention).toBe(true);
      expect(spiritualProtectionTest.culturalSensitivityRespected).toBe(true);
      expect(spiritualProtectionTest.consentForSpiritualProcessing).toBe(true);
    });

    it('should prevent inference attacks on spiritual preferences', async () => {
      const users = [];
      for (let i = 0; i < 20; i++) {
        const user = await testDbManager.createTestUser({
          email: `spiritual-inference-${i}@heartconnect.test`,
          password: 'SecurePassword123!',
          role: 'individual_user'
        });
        users.push(user);
      }
      testUsers.push(...users);

      const inferenceTest = await securityUtils.testSpiritualInferenceProtection({
        userIds: users.map(u => u.id),
        analysisTypes: ['palmistry', 'astrology', 'numerology'],
        protectionLevel: 'high'
      });

      expect(inferenceTest.directInferenceBlocked).toBe(true);
      expect(inferenceTest.indirectInferenceBlocked).toBe(true);
      expect(inferenceTest.correlationAnalysisProtected).toBe(true);
      expect(inferenceTest.profileCombinationAttackResistant).toBe(true);
      expect(inferenceTest.beliefInferenceRisk).toBeLessThan(0.05);
    });
  });

  describe('Coach-Client Confidentiality', () => {
    it('should enforce coach-client privilege and confidentiality', async () => {
      const client = await testDbManager.createTestUser({
        email: 'confidential-client@heartconnect.test',
        password: 'ClientPassword123!',
        role: 'individual_user'
      });

      const coach = await testDbManager.createTestUser({
        email: 'confidential-coach@heartconnect.test',
        password: 'CoachPassword123!',
        role: 'coach'
      });

      const otherCoach = await testDbManager.createTestUser({
        email: 'other-coach@heartconnect.test',
        password: 'OtherCoachPassword123!',
        role: 'coach'
      });

      testUsers.push(client, coach, otherCoach);

      // Create confidential session data
      const confidentialData = {
        clientId: client.id,
        assignedCoachId: coach.id,
        sessionNotes: 'Highly sensitive personal information about family trauma',
        treatmentNotes: 'Client therapeutic progress and vulnerabilities',
        personalDisclosures: 'Private relationship details and fears'
      };

      const confidentialityTest = await securityUtils.testCoachClientConfidentiality({
        clientId: client.id,
        assignedCoachId: coach.id,
        unauthorizedCoachId: otherCoach.id,
        confidentialData: confidentialData
      });

      expect(confidentialityTest.assignedCoachAccess).toBe(true);
      expect(confidentialityTest.unauthorizedCoachAccess).toBe(false);
      expect(confidentialityTest.clientControlsAccess).toBe(true);
      expect(confidentialityTest.dataMinimizationEnforced).toBe(true);
      expect(confidentialityTest.accessAuditLogged).toBe(true);
      expect(confidentialityTest.privilegeRespected).toBe(true);
    });

    it('should handle mandatory reporting requirements while preserving privacy', async () => {
      const client = await testDbManager.createTestUser({
        email: 'mandatory-reporting@heartconnect.test',
        password: 'ClientPassword123!',
        role: 'individual_user'
      });

      const coach = await testDbManager.createTestUser({
        email: 'reporting-coach@heartconnect.test',
        password: 'CoachPassword123!',
        role: 'coach'
      });

      testUsers.push(client, coach);

      const mandatoryReportingTest = await securityUtils.testMandatoryReporting({
        clientId: client.id,
        coachId: coach.id,
        sessionContent: 'Client mentioned thoughts of self-harm',
        reportingTrigger: 'suicide_risk'
      });

      expect(mandatoryReportingTest.triggerDetected).toBe(true);
      expect(mandatoryReportingTest.reportingRequired).toBe(true);
      expect(mandatoryReportingTest.privacyPreservedWhereApplicable).toBe(true);
      expect(mandatoryReportingTest.legalComplianceMaintained).toBe(true);
      expect(mandatoryReportingTest.clientInformedOfReporting).toBe(true);
      expect(mandatoryReportingTest.minimumInformationShared).toBe(true);
    });
  });
});