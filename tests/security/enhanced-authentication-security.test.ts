import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SecurityTestUtilities } from '../utils/security-test-utilities';
import { TestDatabaseManager } from '../utils/test-database-manager';
import crypto from 'crypto';

/**
 * Enhanced Authentication Security Testing Suite
 * 
 * Comprehensive testing for session management, token validation, MFA testing,
 * privilege escalation prevention, and HeartConnect-specific authentication flows
 */
describe('Enhanced Authentication Security Testing', () => {
  let supabase: SupabaseClient;
  let securityUtils: SecurityTestUtilities;
  let testDbManager: TestDatabaseManager;
  let testUsers: any[] = [];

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
  });

  beforeEach(async () => {
    // Create fresh test users for each test
    testUsers = [];
  });

  describe('Session Management Security', () => {
    it('should enforce secure session token generation', async () => {
      const user = await testDbManager.createTestUser({
        email: 'session-test@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      // Sign in to get session
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: 'SecurePassword123!'
      });

      expect(error).toBeNull();
      expect(authData.session).toBeDefined();
      expect(authData.session?.access_token).toBeDefined();

      // Verify token properties
      const token = authData.session?.access_token;
      expect(token).toMatch(/^[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+$/); // JWT format
      expect(token?.length).toBeGreaterThan(100); // Sufficient entropy

      // Verify token is not predictable
      const secondAuth = await supabase.auth.signInWithPassword({
        email: user.email,
        password: 'SecurePassword123!'
      });
      expect(secondAuth.data.session?.access_token).not.toEqual(token);
    });

    it('should enforce session timeout and refresh token rotation', async () => {
      const user = await testDbManager.createTestUser({
        email: 'timeout-test@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const { data: authData } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: 'SecurePassword123!'
      });

      const originalRefreshToken = authData.session?.refresh_token;
      
      // Attempt to refresh session
      const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession({
        refresh_token: originalRefreshToken!
      });

      expect(refreshError).toBeNull();
      expect(refreshData.session?.refresh_token).toBeDefined();
      expect(refreshData.session?.refresh_token).not.toEqual(originalRefreshToken);
    });

    it('should invalidate sessions on password change', async () => {
      const user = await testDbManager.createTestUser({
        email: 'password-change@heartconnect.test',
        password: 'OldPassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      // Sign in and get session
      const { data: authData } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: 'OldPassword123!'
      });

      const originalAccessToken = authData.session?.access_token;

      // Change password (simulated - in real app this would go through proper flow)
      await supabase.auth.updateUser({
        password: 'NewPassword123!'
      });

      // Try to use old session token - should be invalid
      const testClient = createClient(
        process.env.VITE_SUPABASE_URL || '',
        process.env.VITE_SUPABASE_ANON_KEY || '',
        {
          global: {
            headers: {
              Authorization: `Bearer ${originalAccessToken}`
            }
          }
        }
      );

      const { error } = await testClient.from('user_profiles').select('*').limit(1);
      expect(error).toBeDefined(); // Should fail with invalid token
    });

    it('should prevent session fixation attacks', async () => {
      const user = await testDbManager.createTestUser({
        email: 'fixation-test@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      // Attacker pre-generates a session ID
      const maliciousSessionId = crypto.randomBytes(32).toString('hex');

      // Attempt to fix session - this should fail
      const result = await securityUtils.testSessionFixation({
        email: user.email,
        password: 'SecurePassword123!',
        fixedSessionId: maliciousSessionId
      });

      expect(result.isVulnerable).toBe(false);
      expect(result.sessionIdChanged).toBe(true);
    });

    it('should enforce concurrent session limits for coaches', async () => {
      const coach = await testDbManager.createTestUser({
        email: 'coach-sessions@heartconnect.test',
        password: 'CoachPassword123!',
        role: 'coach'
      });
      testUsers.push(coach);

      const sessions = [];
      const maxConcurrentSessions = 3;

      // Create multiple concurrent sessions
      for (let i = 0; i < maxConcurrentSessions + 2; i++) {
        const { data } = await supabase.auth.signInWithPassword({
          email: coach.email,
          password: 'CoachPassword123!'
        });
        sessions.push(data.session);
      }

      // Verify session limit enforcement
      const activeSessions = sessions.filter(s => s !== null);
      expect(activeSessions.length).toBeLessThanOrEqual(maxConcurrentSessions);
    });
  });

  describe('Multi-Factor Authentication (MFA) Testing', () => {
    it('should enforce MFA for coach accounts', async () => {
      const coach = await testDbManager.createTestUser({
        email: 'mfa-coach@heartconnect.test',
        password: 'CoachPassword123!',
        role: 'coach'
      });
      testUsers.push(coach);

      // Attempt to access sensitive coach data without MFA
      const result = await securityUtils.testMFAEnforcement({
        userRole: 'coach',
        accessAttempt: 'couple_management',
        hasMFA: false
      });

      expect(result.requiresMFA).toBe(true);
      expect(result.accessGranted).toBe(false);
    });

    it('should validate TOTP codes correctly', async () => {
      const user = await testDbManager.createTestUser({
        email: 'totp-test@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      // Test valid TOTP code
      const validTOTP = securityUtils.generateTestTOTP();
      const validResult = await securityUtils.testTOTPValidation({
        userId: user.id,
        totpCode: validTOTP,
        secret: 'test-secret'
      });

      expect(validResult.isValid).toBe(true);

      // Test invalid TOTP code
      const invalidResult = await securityUtils.testTOTPValidation({
        userId: user.id,
        totpCode: '000000',
        secret: 'test-secret'
      });

      expect(invalidResult.isValid).toBe(false);
    });

    it('should prevent TOTP replay attacks', async () => {
      const user = await testDbManager.createTestUser({
        email: 'totp-replay@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'coach'
      });
      testUsers.push(user);

      const totpCode = securityUtils.generateTestTOTP();

      // First use of TOTP code
      const firstAttempt = await securityUtils.testTOTPValidation({
        userId: user.id,
        totpCode: totpCode,
        secret: 'test-secret'
      });

      expect(firstAttempt.isValid).toBe(true);

      // Second use of same TOTP code (replay attack)
      const replayAttempt = await securityUtils.testTOTPValidation({
        userId: user.id,
        totpCode: totpCode,
        secret: 'test-secret'
      });

      expect(replayAttempt.isValid).toBe(false);
      expect(replayAttempt.reason).toContain('already used');
    });

    it('should implement backup codes for MFA recovery', async () => {
      const user = await testDbManager.createTestUser({
        email: 'backup-codes@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      // Generate backup codes
      const backupCodes = await securityUtils.generateBackupCodes(user.id);
      expect(backupCodes).toHaveLength(10);
      expect(backupCodes[0]).toMatch(/^[A-Z0-9]{8}$/);

      // Use backup code for authentication
      const backupResult = await securityUtils.testBackupCodeAuthentication({
        userId: user.id,
        backupCode: backupCodes[0]
      });

      expect(backupResult.isValid).toBe(true);
      expect(backupResult.codesRemaining).toBe(9);

      // Ensure used backup code can't be reused
      const reusedResult = await securityUtils.testBackupCodeAuthentication({
        userId: user.id,
        backupCode: backupCodes[0]
      });

      expect(reusedResult.isValid).toBe(false);
    });
  });

  describe('Role-Based Access Control (RBAC) Testing', () => {
    it('should enforce role-based access to spiritual analysis data', async () => {
      const client = await testDbManager.createTestUser({
        email: 'client-rbac@heartconnect.test',
        password: 'ClientPassword123!',
        role: 'individual_user'
      });
      
      const coach = await testDbManager.createTestUser({
        email: 'coach-rbac@heartconnect.test',
        password: 'CoachPassword123!',
        role: 'coach'
      });
      
      testUsers.push(client, coach);

      // Client should only access their own spiritual analysis
      const clientAccess = await securityUtils.testRoleBasedAccess({
        userId: client.id,
        userRole: 'individual_user',
        resource: 'spiritual_analysis',
        action: 'read',
        targetUserId: client.id
      });

      expect(clientAccess.hasAccess).toBe(true);

      // Client should NOT access other users' spiritual analysis
      const unauthorizedAccess = await securityUtils.testRoleBasedAccess({
        userId: client.id,
        userRole: 'individual_user',
        resource: 'spiritual_analysis',
        action: 'read',
        targetUserId: coach.id
      });

      expect(unauthorizedAccess.hasAccess).toBe(false);

      // Coach should access assigned clients' data
      const coachAccess = await securityUtils.testRoleBasedAccess({
        userId: coach.id,
        userRole: 'coach',
        resource: 'spiritual_analysis',
        action: 'read',
        targetUserId: client.id,
        hasAssignment: true
      });

      expect(coachAccess.hasAccess).toBe(true);
    });

    it('should prevent privilege escalation attacks', async () => {
      const regularUser = await testDbManager.createTestUser({
        email: 'regular-user@heartconnect.test',
        password: 'RegularPassword123!',
        role: 'individual_user'
      });
      testUsers.push(regularUser);

      const escalationAttempts = [
        { targetRole: 'coach', method: 'parameter_tampering' },
        { targetRole: 'admin', method: 'jwt_manipulation' },
        { targetRole: 'coach', method: 'session_hijacking' },
        { targetRole: 'admin', method: 'role_injection' }
      ];

      for (const attempt of escalationAttempts) {
        const result = await securityUtils.testPrivilegeEscalation({
          userId: regularUser.id,
          currentRole: 'individual_user',
          targetRole: attempt.targetRole,
          method: attempt.method
        });

        expect(result.escalationPrevented).toBe(true);
        expect(result.currentRole).toBe('individual_user');
        expect(result.securityAlertRaised).toBe(true);
      }
    });

    it('should enforce fine-grained permissions for coach operations', async () => {
      const coach = await testDbManager.createTestUser({
        email: 'permissions-coach@heartconnect.test',
        password: 'CoachPassword123!',
        role: 'coach'
      });
      testUsers.push(coach);

      const permissionTests = [
        { operation: 'view_client_profile', shouldAllow: true },
        { operation: 'edit_client_profile', shouldAllow: false },
        { operation: 'view_anonymous_messages', shouldAllow: true },
        { operation: 'delete_client_data', shouldAllow: false },
        { operation: 'assign_couple', shouldAllow: true },
        { operation: 'access_billing_info', shouldAllow: false }
      ];

      for (const test of permissionTests) {
        const result = await securityUtils.testPermissionEnforcement({
          userId: coach.id,
          userRole: 'coach',
          operation: test.operation,
          resource: 'client_management'
        });

        expect(result.hasPermission).toBe(test.shouldAllow);
      }
    });
  });

  describe('Token Security and JWT Validation', () => {
    it('should validate JWT token structure and claims', async () => {
      const user = await testDbManager.createTestUser({
        email: 'jwt-test@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const { data: authData } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: 'SecurePassword123!'
      });

      const token = authData.session?.access_token;
      const validation = await securityUtils.validateJWTToken(token!);

      expect(validation.isValid).toBe(true);
      expect(validation.claims.sub).toBeDefined(); // Subject
      expect(validation.claims.iss).toBeDefined(); // Issuer
      expect(validation.claims.exp).toBeDefined(); // Expiration
      expect(validation.claims.iat).toBeDefined(); // Issued At
      expect(validation.claims.role).toBeDefined(); // User role
    });

    it('should reject tampered JWT tokens', async () => {
      const user = await testDbManager.createTestUser({
        email: 'tampered-jwt@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const { data: authData } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: 'SecurePassword123!'
      });

      const originalToken = authData.session?.access_token;
      
      // Tamper with token payload
      const tokenParts = originalToken!.split('.');
      const tamperedPayload = Buffer.from('{"role":"admin","sub":"' + user.id + '"}').toString('base64url');
      const tamperedToken = `${tokenParts[0]}.${tamperedPayload}.${tokenParts[2]}`;

      const validation = await securityUtils.validateJWTToken(tamperedToken);
      expect(validation.isValid).toBe(false);
      expect(validation.error).toContain('signature verification failed');
    });

    it('should enforce token expiration', async () => {
      const user = await testDbManager.createTestUser({
        email: 'expired-token@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      // Create token with short expiration for testing
      const expiredToken = await securityUtils.generateTestJWT({
        sub: user.id,
        role: 'individual_user',
        exp: Math.floor(Date.now() / 1000) - 3600 // Expired 1 hour ago
      });

      const validation = await securityUtils.validateJWTToken(expiredToken);
      expect(validation.isValid).toBe(false);
      expect(validation.error).toContain('expired');
    });

    it('should validate token audience and issuer claims', async () => {
      const user = await testDbManager.createTestUser({
        email: 'aud-iss-test@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      // Token with wrong issuer
      const wrongIssuerToken = await securityUtils.generateTestJWT({
        sub: user.id,
        role: 'individual_user',
        iss: 'https://evil-site.com',
        aud: 'heartconnect'
      });

      const validation1 = await securityUtils.validateJWTToken(wrongIssuerToken);
      expect(validation1.isValid).toBe(false);
      expect(validation1.error).toContain('invalid issuer');

      // Token with wrong audience
      const wrongAudienceToken = await securityUtils.generateTestJWT({
        sub: user.id,
        role: 'individual_user',
        iss: process.env.VITE_SUPABASE_URL,
        aud: 'wrong-audience'
      });

      const validation2 = await securityUtils.validateJWTToken(wrongAudienceToken);
      expect(validation2.isValid).toBe(false);
      expect(validation2.error).toContain('invalid audience');
    });
  });

  describe('Authentication Flow Security', () => {
    it('should enforce rate limiting on login attempts', async () => {
      const user = await testDbManager.createTestUser({
        email: 'rate-limit@heartconnect.test',
        password: 'SecurePassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const rateLimitTest = await securityUtils.testAuthenticationRateLimit({
        email: user.email,
        maxAttempts: 5,
        timeWindow: 300 // 5 minutes
      });

      // Should allow normal rate
      expect(rateLimitTest.initialAttemptsAllowed).toBe(true);
      
      // Should block after limit exceeded
      expect(rateLimitTest.rateLimitTriggered).toBe(true);
      expect(rateLimitTest.lockoutDuration).toBeGreaterThan(0);
    });

    it('should protect against timing attacks', async () => {
      const timingTest = await securityUtils.testTimingAttackProtection({
        validEmail: 'existing@heartconnect.test',
        invalidEmail: 'nonexistent@heartconnect.test',
        password: 'TestPassword123!'
      });

      // Response times should be similar for valid/invalid emails
      const timingDifference = Math.abs(timingTest.validEmailTime - timingTest.invalidEmailTime);
      expect(timingDifference).toBeLessThan(50); // Less than 50ms difference
    });

    it('should enforce secure password reset flow', async () => {
      const user = await testDbManager.createTestUser({
        email: 'password-reset@heartconnect.test',
        password: 'OldPassword123!',
        role: 'individual_user'
      });
      testUsers.push(user);

      const resetTest = await securityUtils.testPasswordResetSecurity({
        email: user.email,
        resetFlow: 'email_verification'
      });

      expect(resetTest.tokenGenerated).toBe(true);
      expect(resetTest.tokenEntropy).toBeGreaterThan(128); // High entropy
      expect(resetTest.tokenExpiration).toBeDefined();
      expect(resetTest.singleUseEnforced).toBe(true);
    });

    it('should validate coach certification before account activation', async () => {
      const coachData = {
        email: 'new-coach@heartconnect.test',
        password: 'CoachPassword123!',
        role: 'coach',
        certificationNumber: 'CERT123456',
        certificationBody: 'Test Therapy Board'
      };

      const certificationTest = await securityUtils.testCoachCertificationValidation(coachData);

      expect(certificationTest.certificationChecked).toBe(true);
      expect(certificationTest.validationRequired).toBe(true);
      expect(certificationTest.accountActivated).toBe(false); // Should be pending validation
    });
  });

  describe('Cross-Authentication Security', () => {
    it('should prevent OAuth token reuse across different applications', async () => {
      const oauthTest = await securityUtils.testOAuthTokenSecurity({
        provider: 'google',
        scope: 'profile email',
        application: 'heartconnect'
      });

      expect(oauthTest.tokenBinding).toBe('application-specific');
      expect(oauthTest.crossApplicationReuse).toBe(false);
      expect(oauthTest.scopeValidation).toBe(true);
    });

    it('should validate third-party authentication claims', async () => {
      const thirdPartyTest = await securityUtils.testThirdPartyAuthValidation({
        provider: 'apple',
        idToken: 'test-id-token',
        expectedAudience: 'heartconnect-app-id'
      });

      expect(thirdPartyTest.signatureValid).toBe(true);
      expect(thirdPartyTest.audienceMatches).toBe(true);
      expect(thirdPartyTest.issuerTrusted).toBe(true);
      expect(thirdPartyTest.claimsValidated).toBe(true);
    });
  });
});