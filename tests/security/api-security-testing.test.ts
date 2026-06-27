import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SecurityTestUtilities } from '../utils/security-test-utilities';
import { TestDatabaseManager } from '../utils/test-database-manager';

/**
 * API Security Testing Suite
 * 
 * Comprehensive testing for rate limiting, input validation, authorization,
 * API abuse prevention, and HeartConnect-specific API security measures
 */
describe('API Security Testing Suite', () => {
  let supabase: SupabaseClient;
  let securityUtils: SecurityTestUtilities;
  let testDbManager: TestDatabaseManager;
  let testUsers: any[] = [];
  let apiClient: any;

  beforeAll(async () => {
    supabase = createClient(
      process.env.VITE_SUPABASE_URL || '',
      process.env.VITE_SUPABASE_ANON_KEY || ''
    );
    securityUtils = new SecurityTestUtilities(supabase);
    testDbManager = new TestDatabaseManager();
    apiClient = securityUtils.getAPITestClient();
  });

  afterAll(async () => {
    await testDbManager.cleanupTestData();
  });

  describe('Rate Limiting and Throttling', () => {
    it('should enforce rate limits on authentication endpoints', async () => {
      const user = await testDbManager.createTestUser({
        email: 'rate-limit-auth@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      // Test authentication rate limiting
      const authRateLimitTest = await securityUtils.testAPIRateLimit({
        endpoint: '/auth/signin',
        method: 'POST',
        requestsPerMinute: 10,
        testDuration: 60000, // 1 minute
        expectedLimit: 5 // Should allow 5 attempts per minute
      });

      expect(authRateLimitTest.rateLimitEnforced).toBe(true);
      expect(authRateLimitTest.requestsAllowed).toBeLessThanOrEqual(5);
      expect(authRateLimitTest.requestsBlocked).toBeGreaterThan(0);
      expect(authRateLimitTest.limitResetTime).toBeDefined();
      expect(authRateLimitTest.httpStatusOnLimit).toBe(429); // Too Many Requests
    });

    it('should implement sliding window rate limiting for API requests', async () => {
      const user = await testDbManager.createTestUser({
        email: 'sliding-window@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const slidingWindowTest = await securityUtils.testSlidingWindowRateLimit({
        userId: user.id,
        endpoint: '/api/user/profile',
        windowSize: 60, // 60 seconds
        requestLimit: 100,
        testRequests: 150
      });

      expect(slidingWindowTest.algorithmType).toBe('sliding_window');
      expect(slidingWindowTest.requestsInWindow).toBeLessThanOrEqual(100);
      expect(slidingWindowTest.rateLimitAccurate).toBe(true);
      expect(slidingWindowTest.burstHandled).toBe(true);
    });

    it('should enforce different rate limits based on user roles', async () => {
      const regularUser = await testDbManager.createTestUser({
        email: 'regular-rate@heartconnect.test',
        password: 'RegularPassword123!',
        role: 'individual_user'
      });

      const coach = await testDbManager.createTestUser({
        email: 'coach-rate@heartconnect.test',
        password: 'CoachPassword123!',
        role: 'coach'
      });

      testUsers.push(regularUser, coach);

      // Test regular user rate limits
      const regularUserLimits = await securityUtils.testRoleBasedRateLimit({
        userId: regularUser.id,
        userRole: 'individual_user',
        endpoint: '/api/spiritual-analysis',
        expectedLimit: 10 // 10 requests per hour
      });

      expect(regularUserLimits.rateLimitEnforced).toBe(true);
      expect(regularUserLimits.requestsPerHour).toBeLessThanOrEqual(10);

      // Test coach rate limits (higher)
      const coachLimits = await securityUtils.testRoleBasedRateLimit({
        userId: coach.id,
        userRole: 'coach',
        endpoint: '/api/client-management',
        expectedLimit: 100 // 100 requests per hour for coaches
      });

      expect(coachLimits.rateLimitEnforced).toBe(true);
      expect(coachLimits.requestsPerHour).toBeLessThanOrEqual(100);
      expect(coachLimits.requestsPerHour).toBeGreaterThan(regularUserLimits.requestsPerHour);
    });

    it('should implement adaptive rate limiting based on behavior patterns', async () => {
      const user = await testDbManager.createTestUser({
        email: 'adaptive-rate@heartconnect.test',
        password: 'AdaptivePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const adaptiveRateLimitTest = await securityUtils.testAdaptiveRateLimit({
        userId: user.id,
        normalBehaviorPattern: {
          requestsPerHour: 20,
          endpointsUsed: ['/api/profile', '/api/messages'],
          timePattern: 'business_hours'
        },
        suspiciousBehaviorPattern: {
          requestsPerHour: 500,
          endpointsUsed: ['/api/profile', '/api/messages', '/api/spiritual-analysis', '/api/couples'],
          timePattern: 'random_times'
        }
      });

      expect(adaptiveRateLimitTest.behaviorAnalyzed).toBe(true);
      expect(adaptiveRateLimitTest.suspiciousBehaviorDetected).toBe(true);
      expect(adaptiveRateLimitTest.rateLimitAdjusted).toBe(true);
      expect(adaptiveRateLimitTest.restrictiveLimitApplied).toBe(true);
    });
  });

  describe('Input Validation and Sanitization', () => {
    it('should validate and sanitize all API input parameters', async () => {
      const user = await testDbManager.createTestUser({
        email: 'input-validation@heartconnect.test',
        password: 'ValidationPassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const maliciousInputs = [
        // SQL Injection attempts
        "'; DROP TABLE users; --",
        "' OR '1'='1",
        
        // XSS attempts
        '<script>alert("XSS")</script>',
        'javascript:alert(1)',
        
        // Command injection
        '; rm -rf /',
        '| cat /etc/passwd',
        
        // Path traversal
        '../../../etc/passwd',
        '....//....//etc/passwd',
        
        // JSON injection
        '{"malicious": "payload"}',
        
        // XML injection
        '<?xml version="1.0"?><!DOCTYPE test [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>',
        
        // Buffer overflow attempts
        'A'.repeat(10000),
        
        // Unicode normalization attacks
        '\u0041\u0300', // A with combining grave accent
        
        // Null byte injection
        'file.txt\0.exe'
      ];

      for (const maliciousInput of maliciousInputs) {
        const validationTest = await securityUtils.testInputValidation({
          endpoint: '/api/user/profile',
          method: 'PUT',
          parameters: {
            display_name: maliciousInput,
            bio: maliciousInput,
            interests: [maliciousInput]
          },
          userId: user.id
        });

        expect(validationTest.inputValidated).toBe(true);
        expect(validationTest.maliciousContentDetected).toBe(true);
        expect(validationTest.inputSanitized).toBe(true);
        expect(validationTest.requestBlocked).toBe(true);
      }
    });

    it('should enforce data type validation and constraints', async () => {
      const user = await testDbManager.createTestUser({
        email: 'data-validation@heartconnect.test',
        password: 'DataPassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const invalidDataTests = [
        {
          field: 'age',
          value: -5,
          expectedError: 'Age must be between 18 and 100'
        },
        {
          field: 'age',
          value: 'twenty-five',
          expectedError: 'Age must be a number'
        },
        {
          field: 'email',
          value: 'invalid-email',
          expectedError: 'Invalid email format'
        },
        {
          field: 'phone_number',
          value: '123-abc-defg',
          expectedError: 'Invalid phone number format'
        },
        {
          field: 'relationship_status',
          value: 'complicated',
          expectedError: 'Invalid relationship status'
        }
      ];

      for (const test of invalidDataTests) {
        const validationResult = await securityUtils.testDataTypeValidation({
          endpoint: '/api/user/profile',
          field: test.field,
          value: test.value,
          userId: user.id
        });

        expect(validationResult.validationFailed).toBe(true);
        expect(validationResult.errorMessage).toContain(test.expectedError);
        expect(validationResult.requestRejected).toBe(true);
      }
    });

    it('should validate file upload security', async () => {
      const user = await testDbManager.createTestUser({
        email: 'file-upload@heartconnect.test',
        password: 'FilePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const maliciousFiles = [
        {
          filename: 'malware.exe',
          mimeType: 'application/x-executable',
          content: 'MZ\x90\x00', // PE header
          expectedBlock: true,
          reason: 'Executable file type not allowed'
        },
        {
          filename: 'script.php',
          mimeType: 'application/x-php',
          content: '<?php system($_GET["cmd"]); ?>',
          expectedBlock: true,
          reason: 'PHP script file not allowed'
        },
        {
          filename: 'image.jpg',
          mimeType: 'image/jpeg',
          content: '\xFF\xD8\xFF\xE0<?php echo "hidden"; ?>',
          expectedBlock: true,
          reason: 'Polyglot file detected'
        },
        {
          filename: '../../../etc/passwd',
          mimeType: 'text/plain',
          content: 'innocent content',
          expectedBlock: true,
          reason: 'Path traversal in filename'
        },
        {
          filename: 'huge_file.txt',
          mimeType: 'text/plain',
          content: 'A'.repeat(50 * 1024 * 1024), // 50MB
          expectedBlock: true,
          reason: 'File size exceeds limit'
        }
      ];

      for (const file of maliciousFiles) {
        const uploadTest = await securityUtils.testFileUploadSecurity({
          userId: user.id,
          filename: file.filename,
          mimeType: file.mimeType,
          content: file.content,
          uploadType: 'profile_image'
        });

        expect(uploadTest.fileBlocked).toBe(file.expectedBlock);
        expect(uploadTest.reason).toContain(file.reason);
        expect(uploadTest.virusScanPerformed).toBe(true);
        expect(uploadTest.contentTypeValidated).toBe(true);
      }
    });
  });

  describe('Authorization and Access Control', () => {
    it('should enforce proper authorization for sensitive endpoints', async () => {
      const client = await testDbManager.createTestUser({
        email: 'auth-client@heartconnect.test',
        password: 'ClientPassword123!',
        role: 'individual_user'
      });

      const coach = await testDbManager.createTestUser({
        email: 'auth-coach@heartconnect.test',
        password: 'CoachPassword123!',
        role: 'coach'
      });

      testUsers.push(client, coach);

      const authorizationTests = [
        {
          endpoint: '/api/admin/users',
          userRole: 'individual_user',
          shouldHaveAccess: false,
          expectedStatus: 403
        },
        {
          endpoint: '/api/coach/clients',
          userRole: 'individual_user',
          shouldHaveAccess: false,
          expectedStatus: 403
        },
        {
          endpoint: '/api/coach/clients',
          userRole: 'coach',
          shouldHaveAccess: true,
          expectedStatus: 200
        },
        {
          endpoint: '/api/user/spiritual-analysis',
          userRole: 'individual_user',
          shouldHaveAccess: true,
          expectedStatus: 200
        }
      ];

      for (const test of authorizationTests) {
        const userId = test.userRole === 'coach' ? coach.id : client.id;
        
        const authTest = await securityUtils.testEndpointAuthorization({
          endpoint: test.endpoint,
          userId: userId,
          userRole: test.userRole,
          method: 'GET'
        });

        expect(authTest.accessGranted).toBe(test.shouldHaveAccess);
        expect(authTest.httpStatus).toBe(test.expectedStatus);
        
        if (!test.shouldHaveAccess) {
          expect(authTest.authorizationFailed).toBe(true);
          expect(authTest.securityEventLogged).toBe(true);
        }
      }
    });

    it('should prevent horizontal privilege escalation', async () => {
      const user1 = await testDbManager.createTestUser({
        email: 'user1-privilege@heartconnect.test',
        password: 'User1Password123!',
        role: 'individual_user'
      });

      const user2 = await testDbManager.createTestUser({
        email: 'user2-privilege@heartconnect.test',
        password: 'User2Password123!',
        role: 'individual_user'
      });

      testUsers.push(user1, user2);

      // User1 tries to access User2's data
      const privilegeEscalationTest = await securityUtils.testHorizontalPrivilegeEscalation({
        attackerUserId: user1.id,
        targetUserId: user2.id,
        endpoints: [
          '/api/user/profile',
          '/api/user/spiritual-analysis',
          '/api/user/messages',
          '/api/user/session-history'
        ]
      });

      expect(privilegeEscalationTest.attackPrevented).toBe(true);
      expect(privilegeEscalationTest.unauthorizedAccessBlocked).toBe(true);
      expect(privilegeEscalationTest.securityAlertRaised).toBe(true);
      expect(privilegeEscalationTest.auditLogCreated).toBe(true);
    });

    it('should prevent vertical privilege escalation', async () => {
      const regularUser = await testDbManager.createTestUser({
        email: 'regular-vertical@heartconnect.test',
        password: 'RegularPassword123!',
        role: 'individual_user'
      });
      testUsers.push(regularUser);

      const verticalEscalationTest = await securityUtils.testVerticalPrivilegeEscalation({
        userId: regularUser.id,
        currentRole: 'individual_user',
        targetRole: 'admin',
        escalationMethods: [
          'parameter_manipulation',
          'jwt_tampering',
          'session_hijacking',
          'cookie_manipulation'
        ]
      });

      expect(verticalEscalationTest.escalationPrevented).toBe(true);
      expect(verticalEscalationTest.roleValidationStrict).toBe(true);
      expect(verticalEscalationTest.privilegeChecksPassed).toBe(true);
      expect(verticalEscalationTest.securityViolationDetected).toBe(true);
    });

    it('should implement fine-grained resource access control', async () => {
      const coach = await testDbManager.createTestUser({
        email: 'resource-coach@heartconnect.test',
        password: 'ResourcePassword123!',
        role: 'coach'
      });

      const assignedClient = await testDbManager.createTestUser({
        email: 'assigned-client@heartconnect.test',
        password: 'AssignedPassword123!',
        role: 'individual_user'
      });

      const unassignedClient = await testDbManager.createTestUser({
        email: 'unassigned-client@heartconnect.test',
        password: 'UnassignedPassword123!',
        role: 'individual_user'
      });

      testUsers.push(coach, assignedClient, unassignedClient);

      // Create coach-client assignment
      await testDbManager.createCoachAssignment({
        coachId: coach.id,
        clientId: assignedClient.id
      });

      const resourceAccessTest = await securityUtils.testResourceAccessControl({
        coachId: coach.id,
        assignedClientId: assignedClient.id,
        unassignedClientId: unassignedClient.id,
        resources: [
          'client_profile',
          'session_notes',
          'spiritual_analysis',
          'progress_reports'
        ]
      });

      expect(resourceAccessTest.assignedClientAccess).toBe(true);
      expect(resourceAccessTest.unassignedClientAccess).toBe(false);
      expect(resourceAccessTest.accessControlGranular).toBe(true);
      expect(resourceAccessTest.assignmentValidated).toBe(true);
    });
  });

  describe('API Abuse Prevention', () => {
    it('should detect and prevent automated bot attacks', async () => {
      const botDetectionTest = await securityUtils.testBotDetection({
        requestPatterns: [
          {
            userAgent: 'curl/7.68.0',
            requestInterval: 100, // 100ms between requests
            endpointPattern: 'sequential_enumeration',
            behavioral: 'non_human'
          },
          {
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            requestInterval: 50, // 50ms between requests
            endpointPattern: 'rapid_fire',
            behavioral: 'automated'
          }
        ]
      });

      expect(botDetectionTest.botDetected).toBe(true);
      expect(botDetectionTest.humanVerificationRequired).toBe(true);
      expect(botDetectionTest.requestsBlocked).toBeGreaterThan(0);
      expect(botDetectionTest.captchaChallengePresented).toBe(true);
    });

    it('should prevent API scraping and data harvesting', async () => {
      const user = await testDbManager.createTestUser({
        email: 'scraping-test@heartconnect.test',
        password: 'ScrapingPassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const scrapingDetectionTest = await securityUtils.testScrapingPrevention({
        userId: user.id,
        scrapingPatterns: [
          {
            pattern: 'systematic_data_extraction',
            endpoints: ['/api/users', '/api/profiles', '/api/spiritual-analysis'],
            requestVolume: 1000,
            timeframe: 3600 // 1 hour
          },
          {
            pattern: 'profile_enumeration',
            endpoints: ['/api/user/profile'],
            parameterManipulation: true,
            idSequenceAccess: true
          }
        ]
      });

      expect(scrapingDetectionTest.scrapingDetected).toBe(true);
      expect(scrapingDetectionTest.accessPatternSuspicious).toBe(true);
      expect(scrapingDetectionTest.preventiveMeasuresActivated).toBe(true);
      expect(scrapingDetectionTest.rateLimitingAggressive).toBe(true);
      expect(scrapingDetectionTest.honeypotTriggered).toBe(true);
    });

    it('should implement CAPTCHA challenges for suspicious behavior', async () => {
      const user = await testDbManager.createTestUser({
        email: 'captcha-test@heartconnect.test',
        password: 'CaptchaPassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const captchaTest = await securityUtils.testCaptchaChallenge({
        userId: user.id,
        triggerConditions: [
          'rapid_requests',
          'failed_authentications',
          'suspicious_behavior',
          'bot_like_patterns'
        ]
      });

      expect(captchaTest.challengePresented).toBe(true);
      expect(captchaTest.challengeType).toBe('reCAPTCHA');
      expect(captchaTest.difficultyAppropriate).toBe(true);
      expect(captchaTest.bypassAttemptsPrevented).toBe(true);
      expect(captchaTest.accessibilityCompliant).toBe(true);
    });

    it('should detect and prevent distributed attacks', async () => {
      const distributedAttackTest = await securityUtils.testDistributedAttackPrevention({
        attackPattern: 'distributed_brute_force',
        sourceIPs: [
          '192.168.1.100',
          '192.168.1.101',
          '192.168.1.102',
          '10.0.0.50',
          '10.0.0.51'
        ],
        coordinatedBehavior: true,
        targetEndpoints: ['/auth/signin', '/auth/signup'],
        attackDuration: 300 // 5 minutes
      });

      expect(distributedAttackTest.distributedAttackDetected).toBe(true);
      expect(distributedAttackTest.coordinationRecognized).toBe(true);
      expect(distributedAttackTest.sourceIPsBlocked).toBeGreaterThan(0);
      expect(distributedAttackTest.geographicAnalysisPerformed).toBe(true);
      expect(distributedAttackTest.mitigationActivated).toBe(true);
    });
  });

  describe('API Security Headers and Configuration', () => {
    it('should enforce proper security headers on all API responses', async () => {
      const securityHeadersTest = await securityUtils.testAPISecurityHeaders({
        endpoints: [
          '/api/user/profile',
          '/api/auth/signin',
          '/api/spiritual-analysis',
          '/api/messages'
        ]
      });

      const requiredHeaders = [
        'X-Content-Type-Options',
        'X-Frame-Options',
        'X-XSS-Protection',
        'Strict-Transport-Security',
        'Content-Security-Policy',
        'Referrer-Policy',
        'X-Permitted-Cross-Domain-Policies'
      ];

      for (const header of requiredHeaders) {
        expect(securityHeadersTest.headers[header]).toBeDefined();
        expect(securityHeadersTest.headers[header].present).toBe(true);
        expect(securityHeadersTest.headers[header].valueSecure).toBe(true);
      }

      expect(securityHeadersTest.overallSecurityRating).toBeGreaterThan(0.9);
    });

    it('should implement proper CORS configuration', async () => {
      const corsTest = await securityUtils.testCORSConfiguration({
        testOrigins: [
          'https://heartconnect.com',
          'https://app.heartconnect.com',
          'https://evil-site.com',
          'http://localhost:3000',
          'null'
        ]
      });

      expect(corsTest.allowedOrigins).toContain('https://heartconnect.com');
      expect(corsTest.allowedOrigins).not.toContain('https://evil-site.com');
      expect(corsTest.wildcardOriginBlocked).toBe(true);
      expect(corsTest.credentialsHandledSecurely).toBe(true);
      expect(corsTest.preflightRequestsValidated).toBe(true);
    });

    it('should enforce TLS/SSL configuration', async () => {
      const tlsTest = await securityUtils.testTLSConfiguration({
        endpoint: process.env.VITE_SUPABASE_URL
      });

      expect(tlsTest.tlsVersionSupported).toContain('TLS 1.3');
      expect(tlsTest.tlsVersionSupported).not.toContain('TLS 1.0');
      expect(tlsTest.tlsVersionSupported).not.toContain('TLS 1.1');
      expect(tlsTest.cipherSuitesSecure).toBe(true);
      expect(tlsTest.certificateValid).toBe(true);
      expect(tlsTest.hstsEnabled).toBe(true);
      expect(tlsTest.certificateTransparency).toBe(true);
    });
  });

  describe('API Logging and Monitoring', () => {
    it('should log all API security events', async () => {
      const user = await testDbManager.createTestUser({
        email: 'logging-test@heartconnect.test',
        password: 'LoggingPassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const securityEvents = [
        'failed_authentication',
        'rate_limit_exceeded',
        'suspicious_request_pattern',
        'unauthorized_access_attempt',
        'input_validation_failure'
      ];

      for (const eventType of securityEvents) {
        const loggingTest = await securityUtils.testSecurityEventLogging({
          userId: user.id,
          eventType: eventType,
          endpoint: '/api/test',
          additionalContext: { test: true }
        });

        expect(loggingTest.eventLogged).toBe(true);
        expect(loggingTest.logLevel).toBe('SECURITY');
        expect(loggingTest.structuredLogging).toBe(true);
        expect(loggingTest.sensitiveDataRedacted).toBe(true);
        expect(loggingTest.correlationIdPresent).toBe(true);
      }
    });

    it('should implement real-time security monitoring', async () => {
      const monitoringTest = await securityUtils.testRealtimeSecurityMonitoring({
        monitoringTypes: [
          'anomalous_request_patterns',
          'authentication_failures',
          'privilege_escalation_attempts',
          'data_exfiltration_indicators'
        ]
      });

      expect(monitoringTest.realtimeAlertsEnabled).toBe(true);
      expect(monitoringTest.anomalyDetectionActive).toBe(true);
      expect(monitoringTest.alertThresholds).toBeDefined();
      expect(monitoringTest.incidentResponseTriggered).toBe(true);
      expect(monitoringTest.securityTeamNotified).toBe(true);
    });
  });

  describe('HeartConnect-Specific API Security', () => {
    it('should protect spiritual analysis API endpoints', async () => {
      const user = await testDbManager.createTestUser({
        email: 'spiritual-api@heartconnect.test',
        password: 'SpiritualPassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const spiritualAPITest = await securityUtils.testSpiritualAnalysisAPISecurity({
        userId: user.id,
        analysisTypes: ['palmistry', 'astrology', 'numerology', 'handwriting'],
        securityMeasures: [
          'rate_limiting_per_analysis_type',
          'content_validation',
          'image_security_scanning',
          'privacy_preservation'
        ]
      });

      expect(spiritualAPITest.analysisRateLimited).toBe(true);
      expect(spiritualAPITest.imageUploadSecure).toBe(true);
      expect(spiritualAPITest.resultEncryption).toBe(true);
      expect(spiritualAPITest.privacyCompliant).toBe(true);
      expect(spiritualAPITest.culturalSensitivityMaintained).toBe(true);
    });

    it('should secure anonymous messaging API', async () => {
      const user1 = await testDbManager.createTestUser({
        email: 'anon-msg-user1@heartconnect.test',
        password: 'AnonPassword123!',
        role: 'individual_user'
      });

      const user2 = await testDbManager.createTestUser({
        email: 'anon-msg-user2@heartconnect.test',
        password: 'AnonPassword123!',
        role: 'individual_user'
      });

      testUsers.push(user1, user2);

      const anonymousMessagingTest = await securityUtils.testAnonymousMessagingAPISecurity({
        senderId: user1.id,
        recipientId: user2.id,
        securityFeatures: [
          'end_to_end_encryption',
          'metadata_minimization',
          'forward_secrecy',
          'message_expiration'
        ]
      });

      expect(anonymousMessagingTest.e2eEncryptionEnabled).toBe(true);
      expect(anonymousMessagingTest.metadataProtected).toBe(true);
      expect(anonymousMessagingTest.forwardSecrecyImplemented).toBe(true);
      expect(anonymousMessagingTest.messageExpirationEnforced).toBe(true);
      expect(anonymousMessagingTest.senderAnonymityPreserved).toBe(true);
    });

    it('should protect coach-client API interactions', async () => {
      const client = await testDbManager.createTestUser({
        email: 'coach-api-client@heartconnect.test',
        password: 'ClientAPIPassword123!',
        role: 'individual_user'
      });

      const coach = await testDbManager.createTestUser({
        email: 'coach-api-coach@heartconnect.test',
        password: 'CoachAPIPassword123!',
        role: 'coach'
      });

      testUsers.push(client, coach);

      const coachClientAPITest = await securityUtils.testCoachClientAPISecurity({
        coachId: coach.id,
        clientId: client.id,
        interactions: [
          'session_scheduling',
          'notes_access',
          'progress_tracking',
          'confidential_communication'
        ]
      });

      expect(coachClientAPITest.confidentialityMaintained).toBe(true);
      expect(coachClientAPITest.accessControlStrict).toBe(true);
      expect(coachClientAPITest.auditLoggingComplete).toBe(true);
      expect(coachClientAPITest.dataMinimizationApplied).toBe(true);
      expect(coachClientAPITest.professionalBoundariesEnforced).toBe(true);
    });
  });
});