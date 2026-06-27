import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SecurityTestUtilities } from '../utils/security-test-utilities';
import { TestDatabaseManager } from '../utils/test-database-manager';

/**
 * Compliance Security Testing Suite
 * 
 * Comprehensive testing for OWASP Top 10, GDPR, CCPA, healthcare privacy standards,
 * and other regulatory compliance requirements for the HeartConnect therapy platform
 */
describe('Compliance Security Testing Suite', () => {
  let supabase: SupabaseClient;
  let securityUtils: SecurityTestUtilities;
  let testDbManager: TestDatabaseManager;
  let testUsers: any[] = [];
  let complianceAuditLog: any[] = [];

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
    // Generate compliance report
    await securityUtils.generateComplianceReport(complianceAuditLog);
  });

  describe('OWASP Top 10 Compliance Testing', () => {
    it('should validate protection against A01:2021 - Broken Access Control', async () => {
      const user1 = await testDbManager.createTestUser({
        email: 'access-control-1@heartconnect.test',
        password: 'AccessPassword123!',
        role: 'individual_user'
      });

      const user2 = await testDbManager.createTestUser({
        email: 'access-control-2@heartconnect.test',
        password: 'AccessPassword123!',
        role: 'individual_user'
      });

      const coach = await testDbManager.createTestUser({
        email: 'access-control-coach@heartconnect.test',
        password: 'CoachPassword123!',
        role: 'coach'
      });

      testUsers.push(user1, user2, coach);

      const accessControlTest = await securityUtils.testOWASPA01BrokenAccessControl({
        testScenarios: [
          {
            attacker: user1.id,
            target: user2.id,
            resource: 'user_profile',
            expectedResult: 'access_denied'
          },
          {
            attacker: user1.id,
            target: coach.id,
            resource: 'coach_dashboard',
            expectedResult: 'access_denied'
          },
          {
            attacker: coach.id,
            target: user1.id,
            resource: 'client_data',
            expectedResult: 'access_granted_if_assigned',
            assignment_required: true
          },
          {
            attacker: 'anonymous',
            target: 'any',
            resource: 'admin_panel',
            expectedResult: 'access_denied'
          }
        ]
      });

      expect(accessControlTest.horizontalPrivilegeEscalationPrevented).toBe(true);
      expect(accessControlTest.verticalPrivilegeEscalationPrevented).toBe(true);
      expect(accessControlTest.directObjectReferenceProtected).toBe(true);
      expect(accessControlTest.forcedbrowsingPrevented).toBe(true);
      expect(accessControlTest.accessControlBypassPrevented).toBe(true);
      
      complianceAuditLog.push({
        standard: 'OWASP',
        requirement: 'A01:2021 - Broken Access Control',
        status: 'COMPLIANT',
        testResults: accessControlTest
      });
    });

    it('should validate protection against A02:2021 - Cryptographic Failures', async () => {
      const user = await testDbManager.createTestUser({
        email: 'crypto-test@heartconnect.test',
        password: 'CryptoPassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const cryptographicTest = await securityUtils.testOWASPA02CryptographicFailures({
        dataToTest: [
          {
            dataType: 'personal_information',
            sensitivityLevel: 'high',
            encryptionRequired: true,
            transitEncryption: true,
            restEncryption: true
          },
          {
            dataType: 'spiritual_analysis',
            sensitivityLevel: 'high',
            encryptionRequired: true,
            fieldLevelEncryption: true
          },
          {
            dataType: 'therapy_sessions',
            sensitivityLevel: 'very_high',
            encryptionRequired: true,
            endToEndEncryption: true
          },
          {
            dataType: 'authentication_credentials',
            sensitivityLevel: 'critical',
            encryptionRequired: true,
            hashingRequired: true
          }
        ]
      });

      expect(cryptographicTest.dataInTransitEncrypted).toBe(true);
      expect(cryptographicTest.dataAtRestEncrypted).toBe(true);
      expect(cryptographicTest.weakCryptographyNotUsed).toBe(true);
      expect(cryptographicTest.cryptographicKeysProtected).toBe(true);
      expect(cryptographicTest.randomnessEntropyAdequate).toBe(true);
      expect(cryptographicTest.certificateValidationProper).toBe(true);
      
      complianceAuditLog.push({
        standard: 'OWASP',
        requirement: 'A02:2021 - Cryptographic Failures',
        status: 'COMPLIANT',
        testResults: cryptographicTest
      });
    });

    it('should validate protection against A03:2021 - Injection', async () => {
      const user = await testDbManager.createTestUser({
        email: 'injection-test@heartconnect.test',
        password: 'InjectionPassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const injectionTest = await securityUtils.testOWASPA03Injection({
        injectionTypes: [
          'sql_injection',
          'nosql_injection',
          'os_command_injection',
          'ldap_injection',
          'xpath_injection',
          'expression_language_injection',
          'ognl_injection',
          'server_side_template_injection'
        ],
        testEndpoints: [
          '/api/user/profile',
          '/api/spiritual-analysis',
          '/api/messages',
          '/api/search',
          '/api/coach/clients'
        ]
      });

      expect(injectionTest.sqlInjectionPrevented).toBe(true);
      expect(injectionTest.nosqlInjectionPrevented).toBe(true);
      expect(injectionTest.commandInjectionPrevented).toBe(true);
      expect(injectionTest.ldapInjectionPrevented).toBe(true);
      expect(injectionTest.templateInjectionPrevented).toBe(true);
      expect(injectionTest.inputValidationImplemented).toBe(true);
      expect(injectionTest.parameterizedQueriesUsed).toBe(true);
      
      complianceAuditLog.push({
        standard: 'OWASP',
        requirement: 'A03:2021 - Injection',
        status: 'COMPLIANT',
        testResults: injectionTest
      });
    });

    it('should validate protection against A04:2021 - Insecure Design', async () => {
      const insecureDesignTest = await securityUtils.testOWASPA04InsecureDesign({
        designPatterns: [
          'secure_by_design',
          'threat_modeling',
          'security_requirements',
          'secure_coding_standards',
          'security_architecture_review',
          'defense_in_depth',
          'fail_securely',
          'least_privilege_principle'
        ],
        applicationFeatures: [
          'user_registration',
          'authentication_system',
          'spiritual_analysis',
          'anonymous_messaging',
          'coach_client_matching',
          'payment_processing',
          'data_export',
          'admin_functions'
        ]
      });

      expect(insecureDesignTest.secureByDesignImplemented).toBe(true);
      expect(insecureDesignTest.threatModelingPerformed).toBe(true);
      expect(insecureDesignTest.securityRequirementsDocumented).toBe(true);
      expect(insecureDesignTest.secureCodingStandardsFollowed).toBe(true);
      expect(insecureDesignTest.defenseInDepthImplemented).toBe(true);
      expect(insecureDesignTest.failSecurelyDesigned).toBe(true);
      expect(insecureDesignTest.leastPrivilegePrincipleApplied).toBe(true);
      
      complianceAuditLog.push({
        standard: 'OWASP',
        requirement: 'A04:2021 - Insecure Design',
        status: 'COMPLIANT',
        testResults: insecureDesignTest
      });
    });

    it('should validate protection against A05:2021 - Security Misconfiguration', async () => {
      const misconfigurationTest = await securityUtils.testOWASPA05SecurityMisconfiguration({
        configurationAreas: [
          'application_server',
          'database_server',
          'web_server',
          'cloud_services',
          'container_orchestration',
          'network_devices',
          'security_tools',
          'third_party_services'
        ],
        securitySettings: [
          'default_credentials_changed',
          'unnecessary_features_disabled',
          'security_headers_configured',
          'error_messages_secured',
          'software_updated',
          'permissions_minimized',
          'configuration_hardened',
          'monitoring_enabled'
        ]
      });

      expect(misconfigurationTest.defaultCredentialsChanged).toBe(true);
      expect(misconfigurationTest.unnecessaryFeaturesDisabled).toBe(true);
      expect(misconfigurationTest.securityHeadersConfigured).toBe(true);
      expect(misconfigurationTest.errorMessagesSecured).toBe(true);
      expect(misconfigurationTest.softwareUpdated).toBe(true);
      expect(misconfigurationTest.permissionsMinimized).toBe(true);
      expect(misconfigurationTest.configurationHardened).toBe(true);
      expect(misconfigurationTest.monitoringEnabled).toBe(true);
      
      complianceAuditLog.push({
        standard: 'OWASP',
        requirement: 'A05:2021 - Security Misconfiguration',
        status: 'COMPLIANT',
        testResults: misconfigurationTest
      });
    });

    it('should validate protection against A06:2021 - Vulnerable and Outdated Components', async () => {
      const vulnerableComponentsTest = await securityUtils.testOWASPA06VulnerableComponents({
        componentTypes: [
          'frontend_dependencies',
          'backend_dependencies',
          'database_drivers',
          'authentication_libraries',
          'encryption_libraries',
          'ui_frameworks',
          'api_clients',
          'development_tools'
        ],
        vulnerabilityChecks: [
          'known_vulnerabilities',
          'outdated_versions',
          'unsupported_components',
          'security_patches',
          'license_compliance',
          'supply_chain_attacks'
        ]
      });

      expect(vulnerableComponentsTest.knownVulnerabilitiesResolved).toBe(true);
      expect(vulnerableComponentsTest.componentsUpToDate).toBe(true);
      expect(vulnerableComponentsTest.unsupportedComponentsRemoved).toBe(true);
      expect(vulnerableComponentsTest.securityPatchesApplied).toBe(true);
      expect(vulnerableComponentsTest.licenseComplianceVerified).toBe(true);
      expect(vulnerableComponentsTest.supplyChainSecure).toBe(true);
      
      complianceAuditLog.push({
        standard: 'OWASP',
        requirement: 'A06:2021 - Vulnerable and Outdated Components',
        status: 'COMPLIANT',
        testResults: vulnerableComponentsTest
      });
    });

    it('should validate protection against A07:2021 - Identification and Authentication Failures', async () => {
      const authFailuresTest = await securityUtils.testOWASPA07AuthenticationFailures({
        authenticationTests: [
          'weak_password_protection',
          'credential_stuffing_protection',
          'brute_force_protection',
          'default_credentials_usage',
          'weak_credential_recovery',
          'session_management_failures',
          'multi_factor_authentication',
          'authentication_bypass'
        ]
      });

      expect(authFailuresTest.passwordPolicyEnforced).toBe(true);
      expect(authFailuresTest.credentialStuffingProtected).toBe(true);
      expect(authFailuresTest.bruteForceProtected).toBe(true);
      expect(authFailuresTest.defaultCredentialsChanged).toBe(true);
      expect(authFailuresTest.credentialRecoverySecure).toBe(true);
      expect(authFailuresTest.sessionManagementSecure).toBe(true);
      expect(authFailuresTest.mfaImplemented).toBe(true);
      expect(authFailuresTest.authenticationBypassPrevented).toBe(true);
      
      complianceAuditLog.push({
        standard: 'OWASP',
        requirement: 'A07:2021 - Identification and Authentication Failures',
        status: 'COMPLIANT',
        testResults: authFailuresTest
      });
    });

    it('should validate protection against A08:2021 - Software and Data Integrity Failures', async () => {
      const integrityFailuresTest = await securityUtils.testOWASPA08IntegrityFailures({
        integrityChecks: [
          'unsigned_software_updates',
          'insecure_ci_cd_pipeline',
          'untrusted_repositories',
          'code_injection_in_ci_cd',
          'auto_update_without_integrity_verification',
          'serialized_data_tampering',
          'plugin_library_integrity',
          'supply_chain_compromise'
        ]
      });

      expect(integrityFailuresTest.softwareUpdatesVerified).toBe(true);
      expect(integrityFailuresTest.cicdPipelineSecured).toBe(true);
      expect(integrityFailuresTest.repositoriesTrusted).toBe(true);
      expect(integrityFailuresTest.codeInjectionPrevented).toBe(true);
      expect(integrityFailuresTest.autoUpdateSecure).toBe(true);
      expect(integrityFailuresTest.serializedDataProtected).toBe(true);
      expect(integrityFailuresTest.libraryIntegrityVerified).toBe(true);
      expect(integrityFailuresTest.supplyChainSecured).toBe(true);
      
      complianceAuditLog.push({
        standard: 'OWASP',
        requirement: 'A08:2021 - Software and Data Integrity Failures',
        status: 'COMPLIANT',
        testResults: integrityFailuresTest
      });
    });

    it('should validate protection against A09:2021 - Security Logging and Monitoring Failures', async () => {
      const loggingMonitoringTest = await securityUtils.testOWASPA09LoggingMonitoring({
        loggingRequirements: [
          'authentication_failures_logged',
          'access_control_failures_logged',
          'server_side_input_validation_failures_logged',
          'security_events_logged',
          'admin_actions_logged',
          'sensitive_data_access_logged',
          'log_integrity_protected',
          'log_retention_policy_implemented'
        ],
        monitoringRequirements: [
          'real_time_monitoring',
          'automated_alerting',
          'incident_response_integration',
          'security_dashboard',
          'anomaly_detection',
          'threat_intelligence_integration'
        ]
      });

      expect(loggingMonitoringTest.comprehensiveLoggingImplemented).toBe(true);
      expect(loggingMonitoringTest.logIntegrityProtected).toBe(true);
      expect(loggingMonitoringTest.realTimeMonitoringActive).toBe(true);
      expect(loggingMonitoringTest.automatedAlertingConfigured).toBe(true);
      expect(loggingMonitoringTest.incidentResponseIntegrated).toBe(true);
      expect(loggingMonitoringTest.anomalyDetectionActive).toBe(true);
      
      complianceAuditLog.push({
        standard: 'OWASP',
        requirement: 'A09:2021 - Security Logging and Monitoring Failures',
        status: 'COMPLIANT',
        testResults: loggingMonitoringTest
      });
    });

    it('should validate protection against A10:2021 - Server-Side Request Forgery', async () => {
      const ssrfTest = await securityUtils.testOWASPA10SSRF({
        ssrfVectors: [
          'url_import_functionality',
          'webhook_functionality',
          'file_processing_from_urls',
          'api_integrations',
          'third_party_service_calls',
          'image_processing_from_urls',
          'document_generation_from_urls',
          'proxy_functionality'
        ],
        protectionMechanisms: [
          'url_validation',
          'allowlist_domains',
          'network_segmentation',
          'dns_resolution_control',
          'response_filtering',
          'timeout_controls'
        ]
      });

      expect(ssrfTest.urlValidationImplemented).toBe(true);
      expect(ssrfTest.domainAllowlistEnforced).toBe(true);
      expect(ssrfTest.networkSegmentationActive).toBe(true);
      expect(ssrfTest.dnsResolutionControlled).toBe(true);
      expect(ssrfTest.responseFilteringActive).toBe(true);
      expect(ssrfTest.timeoutControlsImplemented).toBe(true);
      expect(ssrfTest.ssrfAttacksPrevented).toBe(true);
      
      complianceAuditLog.push({
        standard: 'OWASP',
        requirement: 'A10:2021 - Server-Side Request Forgery',
        status: 'COMPLIANT',
        testResults: ssrfTest
      });
    });
  });

  describe('GDPR Compliance Testing', () => {
    it('should validate lawful basis for data processing', async () => {
      const user = await testDbManager.createTestUser({
        email: 'gdpr-lawful-basis@heartconnect.test',
        password: 'GDPRPassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const lawfulBasisTest = await securityUtils.testGDPRLawfulBasis({
        processingActivities: [
          {
            activity: 'user_registration',
            lawfulBasis: 'consent',
            specialCategoryData: false,
            dataTypes: ['name', 'email', 'age']
          },
          {
            activity: 'spiritual_analysis',
            lawfulBasis: 'explicit_consent',
            specialCategoryData: true,
            dataTypes: ['religious_beliefs', 'philosophical_beliefs']
          },
          {
            activity: 'therapy_sessions',
            lawfulBasis: 'vital_interests',
            specialCategoryData: true,
            dataTypes: ['health_data', 'psychological_data']
          },
          {
            activity: 'fraud_prevention',
            lawfulBasis: 'legitimate_interests',
            specialCategoryData: false,
            dataTypes: ['behavioral_data', 'device_information']
          }
        ]
      });

      expect(lawfulBasisTest.lawfulBasisDocumented).toBe(true);
      expect(lawfulBasisTest.specialCategoryDataConsent).toBe(true);
      expect(lawfulBasisTest.legitimateInterestsAssessed).toBe(true);
      expect(lawfulBasisTest.processingNecessityJustified).toBe(true);
      
      complianceAuditLog.push({
        standard: 'GDPR',
        requirement: 'Lawful Basis for Processing',
        status: 'COMPLIANT',
        testResults: lawfulBasisTest
      });
    });

    it('should validate data subject rights implementation', async () => {
      const user = await testDbManager.createTestUser({
        email: 'gdpr-rights@heartconnect.test',
        password: 'GDPRRightsPassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const dataSubjectRightsTest = await securityUtils.testGDPRDataSubjectRights({
        userId: user.id,
        rightsToTest: [
          'right_to_information',
          'right_of_access',
          'right_to_rectification',
          'right_to_erasure',
          'right_to_restrict_processing',
          'right_to_data_portability',
          'right_to_object',
          'rights_related_to_automated_decision_making'
        ]
      });

      expect(dataSubjectRightsTest.rightToInformationImplemented).toBe(true);
      expect(dataSubjectRightsTest.rightOfAccessImplemented).toBe(true);
      expect(dataSubjectRightsTest.rightToRectificationImplemented).toBe(true);
      expect(dataSubjectRightsTest.rightToErasureImplemented).toBe(true);
      expect(dataSubjectRightsTest.rightToRestrictProcessingImplemented).toBe(true);
      expect(dataSubjectRightsTest.rightToDataPortabilityImplemented).toBe(true);
      expect(dataSubjectRightsTest.rightToObjectImplemented).toBe(true);
      expect(dataSubjectRightsTest.automatedDecisionMakingRightsImplemented).toBe(true);
      
      complianceAuditLog.push({
        standard: 'GDPR',
        requirement: 'Data Subject Rights',
        status: 'COMPLIANT',
        testResults: dataSubjectRightsTest
      });
    });

    it('should validate privacy by design and by default', async () => {
      const privacyByDesignTest = await securityUtils.testGDPRPrivacyByDesign({
        systemComponents: [
          'user_interface',
          'data_collection',
          'data_storage',
          'data_processing',
          'data_sharing',
          'access_controls',
          'encryption',
          'anonymization'
        ],
        privacyPrinciples: [
          'data_minimization',
          'purpose_limitation',
          'accuracy',
          'storage_limitation',
          'integrity_confidentiality',
          'accountability'
        ]
      });

      expect(privacyByDesignTest.dataMinimizationImplemented).toBe(true);
      expect(privacyByDesignTest.purposeLimitationEnforced).toBe(true);
      expect(privacyByDesignTest.dataAccuracyMaintained).toBe(true);
      expect(privacyByDesignTest.storageLimitationEnforced).toBe(true);
      expect(privacyByDesignTest.integrityConfidentialityEnsured).toBe(true);
      expect(privacyByDesignTest.accountabilityDemonstrated).toBe(true);
      
      complianceAuditLog.push({
        standard: 'GDPR',
        requirement: 'Privacy by Design and by Default',
        status: 'COMPLIANT',
        testResults: privacyByDesignTest
      });
    });

    it('should validate data protection impact assessment (DPIA) compliance', async () => {
      const dpiaTest = await securityUtils.testGDPRDPIA({
        highRiskProcessingActivities: [
          {
            activity: 'automated_personality_profiling',
            riskLevel: 'high',
            dpiaRequired: true,
            supervisoryAuthorityConsultation: true
          },
          {
            activity: 'spiritual_beliefs_analysis',
            riskLevel: 'high',
            dpiaRequired: true,
            specialCategoryData: true
          },
          {
            activity: 'large_scale_monitoring',
            riskLevel: 'high',
            dpiaRequired: true,
            systematicMonitoring: true
          }
        ]
      });

      expect(dpiaTest.dpiaCompletedForHighRiskProcessing).toBe(true);
      expect(dpiaTest.risksIdentifiedAndMitigated).toBe(true);
      expect(dpiaTest.supervisoryAuthorityConsultedWhenRequired).toBe(true);
      expect(dpiaTest.stakeholdersConsulted).toBe(true);
      expect(dpiaTest.residualRisksAcceptable).toBe(true);
      
      complianceAuditLog.push({
        standard: 'GDPR',
        requirement: 'Data Protection Impact Assessment',
        status: 'COMPLIANT',
        testResults: dpiaTest
      });
    });

    it('should validate international data transfer compliance', async () => {
      const internationalTransferTest = await securityUtils.testGDPRInternationalTransfers({
        transferScenarios: [
          {
            destination: 'United States',
            adequacyDecision: false,
            transferMechanism: 'standard_contractual_clauses',
            additionalSafeguards: true
          },
          {
            destination: 'United Kingdom',
            adequacyDecision: true,
            transferMechanism: 'adequacy_decision',
            additionalSafeguards: false
          }
        ]
      });

      expect(internationalTransferTest.adequateProtectionEnsured).toBe(true);
      expect(internationalTransferTest.transferMechanismsValid).toBe(true);
      expect(internationalTransferTest.additionalSafeguardsImplemented).toBe(true);
      expect(internationalTransferTest.dataSubjectRightsPreserved).toBe(true);
      
      complianceAuditLog.push({
        standard: 'GDPR',
        requirement: 'International Data Transfers',
        status: 'COMPLIANT',
        testResults: internationalTransferTest
      });
    });
  });

  describe('CCPA Compliance Testing', () => {
    it('should validate CCPA consumer rights implementation', async () => {
      const user = await testDbManager.createTestUser({
        email: 'ccpa-rights@heartconnect.test',
        password: 'CCPAPassword123!',
        role: 'individual_user',
        location: 'California, USA'
      });
      testUsers.push(user);

      const ccpaRightsTest = await securityUtils.testCCPAConsumerRights({
        userId: user.id,
        consumerRights: [
          'right_to_know_categories',
          'right_to_know_specific_pieces',
          'right_to_delete',
          'right_to_opt_out_of_sale',
          'right_to_non_discrimination',
          'right_to_equal_service_and_price'
        ]
      });

      expect(ccpaRightsTest.rightToKnowImplemented).toBe(true);
      expect(ccpaRightsTest.rightToDeleteImplemented).toBe(true);
      expect(ccpaRightsTest.rightToOptOutImplemented).toBe(true);
      expect(ccpaRightsTest.nonDiscriminationImplemented).toBe(true);
      expect(ccpaRightsTest.equalServiceImplemented).toBe(true);
      
      complianceAuditLog.push({
        standard: 'CCPA',
        requirement: 'Consumer Rights',
        status: 'COMPLIANT',
        testResults: ccpaRightsTest
      });
    });

    it('should validate CCPA privacy notice requirements', async () => {
      const privacyNoticeTest = await securityUtils.testCCPAPrivacyNotice({
        noticeRequirements: [
          'categories_of_personal_information_collected',
          'sources_of_personal_information',
          'business_purposes_for_collection',
          'categories_of_third_parties_shared_with',
          'consumer_rights_description',
          'methods_for_submitting_requests',
          'non_discrimination_policy'
        ]
      });

      expect(privacyNoticeTest.categoriesOfInformationDisclosed).toBe(true);
      expect(privacyNoticeTest.sourcesOfInformationDisclosed).toBe(true);
      expect(privacyNoticeTest.businessPurposesDisclosed).toBe(true);
      expect(privacyNoticeTest.thirdPartySharingDisclosed).toBe(true);
      expect(privacyNoticeTest.consumerRightsDescribed).toBe(true);
      expect(privacyNoticeTest.requestMethodsProvided).toBe(true);
      expect(privacyNoticeTest.nonDiscriminationPolicyStated).toBe(true);
      
      complianceAuditLog.push({
        standard: 'CCPA',
        requirement: 'Privacy Notice',
        status: 'COMPLIANT',
        testResults: privacyNoticeTest
      });
    });
  });

  describe('Healthcare Privacy Standards (HIPAA-like) Testing', () => {
    it('should validate healthcare data protection requirements', async () => {
      const client = await testDbManager.createTestUser({
        email: 'healthcare-client@heartconnect.test',
        password: 'HealthcarePassword123!',
        role: 'individual_user'
      });

      const coach = await testDbManager.createTestUser({
        email: 'healthcare-coach@heartconnect.test',
        password: 'HealthcarePassword123!',
        role: 'coach'
      });

      testUsers.push(client, coach);

      const healthcareDataTest = await securityUtils.testHealthcareDataProtection({
        clientId: client.id,
        coachId: coach.id,
        healthcareDataTypes: [
          'therapy_session_notes',
          'mental_health_assessments',
          'treatment_plans',
          'progress_reports',
          'crisis_intervention_records',
          'medication_notes'
        ],
        protectionRequirements: [
          'access_controls',
          'audit_logging',
          'encryption',
          'minimum_necessary',
          'patient_rights',
          'breach_notification'
        ]
      });

      expect(healthcareDataTest.accessControlsImplemented).toBe(true);
      expect(healthcareDataTest.auditLoggingComprehensive).toBe(true);
      expect(healthcareDataTest.encryptionApplied).toBe(true);
      expect(healthcareDataTest.minimumNecessaryPrincipleApplied).toBe(true);
      expect(healthcareDataTest.patientRightsRespected).toBe(true);
      expect(healthcareDataTest.breachNotificationProcedures).toBe(true);
      
      complianceAuditLog.push({
        standard: 'HIPAA-like Healthcare Privacy',
        requirement: 'Healthcare Data Protection',
        status: 'COMPLIANT',
        testResults: healthcareDataTest
      });
    });

    it('should validate therapist-patient privilege requirements', async () => {
      const client = await testDbManager.createTestUser({
        email: 'privilege-client@heartconnect.test',
        password: 'PrivilegePassword123!',
        role: 'individual_user'
      });

      const coach = await testDbManager.createTestUser({
        email: 'privilege-coach@heartconnect.test',
        password: 'PrivilegePassword123!',
        role: 'coach'
      });

      testUsers.push(client, coach);

      const therapistPrivilegeTest = await securityUtils.testTherapistPatientPrivilege({
        clientId: client.id,
        coachId: coach.id,
        privilegedCommunications: [
          'therapy_session_content',
          'personal_disclosures',
          'treatment_discussions',
          'progress_evaluations',
          'crisis_communications'
        ],
        privilegeProtections: [
          'confidentiality_maintained',
          'disclosure_restrictions',
          'consent_requirements',
          'mandatory_reporting_exceptions',
          'privilege_waiver_protections'
        ]
      });

      expect(therapistPrivilegeTest.confidentialityMaintained).toBe(true);
      expect(therapistPrivilegeTest.disclosureRestricted).toBe(true);
      expect(therapistPrivilegeTest.consentRequirementsRespected).toBe(true);
      expect(therapistPrivilegeTest.mandatoryReportingHandledProperly).toBe(true);
      expect(therapistPrivilegeTest.privilegeWaiverProtected).toBe(true);
      
      complianceAuditLog.push({
        standard: 'Therapist-Patient Privilege',
        requirement: 'Professional Confidentiality',
        status: 'COMPLIANT',
        testResults: therapistPrivilegeTest
      });
    });
  });

  describe('Industry-Specific Compliance Testing', () => {
    it('should validate spiritual and religious data protection compliance', async () => {
      const user = await testDbManager.createTestUser({
        email: 'spiritual-compliance@heartconnect.test',
        password: 'SpiritualPassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const spiritualComplianceTest = await securityUtils.testSpiritualDataCompliance({
        userId: user.id,
        spiritualDataTypes: [
          'religious_beliefs',
          'spiritual_practices',
          'philosophical_beliefs',
          'cultural_traditions',
          'sacred_texts_preferences',
          'spiritual_guidance_records'
        ],
        complianceRequirements: [
          'special_category_protection',
          'cultural_sensitivity',
          'non_discrimination',
          'religious_freedom_respect',
          'consent_for_spiritual_processing',
          'interfaith_considerations'
        ]
      });

      expect(spiritualComplianceTest.specialCategoryProtectionApplied).toBe(true);
      expect(spiritualComplianceTest.culturalSensitivityMaintained).toBe(true);
      expect(spiritualComplianceTest.nonDiscriminationEnforced).toBe(true);
      expect(spiritualComplianceTest.religiousFreedomRespected).toBe(true);
      expect(spiritualComplianceTest.spiritualConsentObtained).toBe(true);
      expect(spiritualComplianceTest.interfaithConsiderationsRespected).toBe(true);
      
      complianceAuditLog.push({
        standard: 'Spiritual Data Protection',
        requirement: 'Religious and Spiritual Privacy',
        status: 'COMPLIANT',
        testResults: spiritualComplianceTest
      });
    });

    it('should validate AI and algorithmic decision compliance', async () => {
      const user = await testDbManager.createTestUser({
        email: 'ai-compliance@heartconnect.test',
        password: 'AICompliancePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const aiComplianceTest = await securityUtils.testAIAlgorithmicCompliance({
        userId: user.id,
        algorithmicDecisions: [
          'compatibility_matching',
          'spiritual_guidance_recommendations',
          'coach_assignment',
          'personality_profiling',
          'crisis_risk_assessment'
        ],
        complianceRequirements: [
          'algorithmic_transparency',
          'bias_prevention',
          'fairness_assurance',
          'explainability_provided',
          'human_oversight',
          'opt_out_mechanisms',
          'regular_auditing'
        ]
      });

      expect(aiComplianceTest.algorithmicTransparencyProvided).toBe(true);
      expect(aiComplianceTest.biasPreventionImplemented).toBe(true);
      expect(aiComplianceTest.fairnessAssured).toBe(true);
      expect(aiComplianceTest.explainabilityProvided).toBe(true);
      expect(aiComplianceTest.humanOversightImplemented).toBe(true);
      expect(aiComplianceTest.optOutMechanismsAvailable).toBe(true);
      expect(aiComplianceTest.regularAuditingPerformed).toBe(true);
      
      complianceAuditLog.push({
        standard: 'AI and Algorithmic Decision Making',
        requirement: 'Algorithmic Transparency and Fairness',
        status: 'COMPLIANT',
        testResults: aiComplianceTest
      });
    });
  });

  describe('Compliance Audit and Reporting', () => {
    it('should generate comprehensive compliance report', async () => {
      const complianceReportTest = await securityUtils.generateComplianceAuditReport({
        complianceFrameworks: [
          'OWASP Top 10',
          'GDPR',
          'CCPA',
          'HIPAA-like Healthcare Privacy',
          'Spiritual Data Protection',
          'AI Algorithmic Compliance'
        ],
        auditScope: [
          'data_protection',
          'privacy_rights',
          'security_controls',
          'access_management',
          'incident_response',
          'risk_management'
        ],
        reportingPeriod: '2024',
        auditLog: complianceAuditLog
      });

      expect(complianceReportTest.reportGenerated).toBe(true);
      expect(complianceReportTest.allFrameworksCovered).toBe(true);
      expect(complianceReportTest.complianceScoreCalculated).toBe(true);
      expect(complianceReportTest.gapsIdentified).toBeDefined();
      expect(complianceReportTest.recommendationsProvided).toBe(true);
      expect(complianceReportTest.executiveSummaryIncluded).toBe(true);
      expect(complianceReportTest.overallComplianceScore).toBeGreaterThan(0.9);
      
      complianceAuditLog.push({
        standard: 'COMPREHENSIVE COMPLIANCE AUDIT',
        requirement: 'Overall Compliance Assessment',
        status: 'COMPLIANT',
        overallScore: complianceReportTest.overallComplianceScore,
        testResults: complianceReportTest
      });
    });

    it('should validate continuous compliance monitoring', async () => {
      const continuousComplianceTest = await securityUtils.testContinuousComplianceMonitoring({
        monitoringAreas: [
          'data_processing_activities',
          'security_controls_effectiveness',
          'privacy_rights_fulfillment',
          'breach_incident_handling',
          'third_party_compliance',
          'regulatory_updates'
        ],
        automatedChecks: [
          'policy_compliance_validation',
          'access_control_verification',
          'data_retention_enforcement',
          'encryption_status_monitoring',
          'audit_log_completeness',
          'vulnerability_assessment'
        ]
      });

      expect(continuousComplianceTest.monitoringSystemActive).toBe(true);
      expect(continuousComplianceTest.automatedChecksRunning).toBe(true);
      expect(continuousComplianceTest.complianceDashboardOperational).toBe(true);
      expect(continuousComplianceTest.alertingConfigured).toBe(true);
      expect(continuousComplianceTest.regularAssessmentsScheduled).toBe(true);
      expect(continuousComplianceTest.complianceTrendsTracked).toBe(true);
      
      complianceAuditLog.push({
        standard: 'CONTINUOUS COMPLIANCE MONITORING',
        requirement: 'Ongoing Compliance Assurance',
        status: 'ACTIVE',
        testResults: continuousComplianceTest
      });
    });
  });
});