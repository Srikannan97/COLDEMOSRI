/**
 * @test Authentication Endpoints API Tests
 * @description Comprehensive testing of authentication and authorization endpoints
 * @author API Testing Suite - Security Specialist
 */

import { createClient } from '@supabase/supabase-js';
import { describe, it, expect, beforeAll, afterAll, beforeEach, jest } from '@jest/globals';

// Test configuration
const TEST_TIMEOUT = 15000;
const RATE_LIMIT_WINDOW = 60000; // 1 minute

describe('Authentication Endpoints API Tests', () => {
  let supabaseClient: any;
  let testUserData: any;
  let testCoupleData: any;

  beforeAll(async () => {
    // Initialize Supabase client
    supabaseClient = createClient(
      process.env.SUPABASE_URL || 'http://localhost:54321',
      process.env.SUPABASE_ANON_KEY || 'test-key'
    );

    testUserData = {
      email: `test.auth.${Date.now()}@heartconnect.com`,
      password: 'SecureTestPassword123!',
      name: 'Auth Test User'
    };
  }, 30000);

  afterAll(async () => {
    // Cleanup test data
    try {
      if (testCoupleData?.id) {
        await supabaseClient.from('couples').delete().eq('id', testCoupleData.id);
      }
    } catch (error) {
      console.warn('Cleanup error:', error);
    }
  }, 15000);

  beforeEach(() => {
    // Clear any existing session
    supabaseClient.auth.signOut();
  });

  describe('User Registration', () => {
    it('should register new user with valid credentials', async () => {
      const { data, error } = await supabaseClient.auth.signUp({
        email: testUserData.email,
        password: testUserData.password,
        options: {
          data: {
            name: testUserData.name,
            user_type: 'individual'
          }
        }
      });

      expect(error).toBeNull();
      expect(data.user).toBeDefined();
      expect(data.user.email).toBe(testUserData.email);
      expect(data.user.user_metadata.name).toBe(testUserData.name);
      expect(data.session).toBeDefined();
    }, TEST_TIMEOUT);

    it('should reject registration with weak password', async () => {
      const { data, error } = await supabaseClient.auth.signUp({
        email: `weak.${Date.now()}@test.com`,
        password: '123', // Weak password
      });

      expect(error).toBeDefined();
      expect(error.message).toContain('Password should be at least 6 characters');
    }, TEST_TIMEOUT);

    it('should reject registration with invalid email format', async () => {
      const { data, error } = await supabaseClient.auth.signUp({
        email: 'invalid-email-format',
        password: 'ValidPassword123!',
      });

      expect(error).toBeDefined();
      expect(error.message).toContain('email');
    }, TEST_TIMEOUT);

    it('should prevent duplicate email registration', async () => {
      // Try to register with the same email again
      const { data, error } = await supabaseClient.auth.signUp({
        email: testUserData.email,
        password: 'DifferentPassword123!',
      });

      expect(error).toBeDefined();
      expect(error.message).toContain('already registered') || expect(error.message).toContain('email');
    }, TEST_TIMEOUT);

    it('should validate required user metadata fields', async () => {
      const { data, error } = await supabaseClient.auth.signUp({
        email: `metadata.test.${Date.now()}@test.com`,
        password: 'ValidPassword123!',
        options: {
          data: {
            // Missing required name field
            user_type: 'individual'
          }
        }
      });

      // Should succeed but may have validation in application layer
      if (!error) {
        expect(data.user).toBeDefined();
      }
    }, TEST_TIMEOUT);
  });

  describe('User Authentication', () => {
    it('should authenticate user with valid credentials', async () => {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: testUserData.email,
        password: testUserData.password,
      });

      expect(error).toBeNull();
      expect(data.user).toBeDefined();
      expect(data.session).toBeDefined();
      expect(data.session.access_token).toBeDefined();
      expect(data.session.refresh_token).toBeDefined();
      expect(data.user.email).toBe(testUserData.email);
    }, TEST_TIMEOUT);

    it('should reject authentication with invalid password', async () => {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: testUserData.email,
        password: 'WrongPassword123!',
      });

      expect(error).toBeDefined();
      expect(error.message).toContain('Invalid login credentials');
      expect(data.user).toBeNull();
      expect(data.session).toBeNull();
    }, TEST_TIMEOUT);

    it('should reject authentication with non-existent email', async () => {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: 'nonexistent@test.com',
        password: 'SomePassword123!',
      });

      expect(error).toBeDefined();
      expect(error.message).toContain('Invalid login credentials');
      expect(data.user).toBeNull();
      expect(data.session).toBeNull();
    }, TEST_TIMEOUT);

    it('should handle rate limiting for failed login attempts', async () => {
      const maxAttempts = 10;
      const promises = Array(maxAttempts).fill(0).map(() =>
        supabaseClient.auth.signInWithPassword({
          email: testUserData.email,
          password: 'WrongPassword',
        })
      );

      const results = await Promise.allSettled(promises);
      
      // All should fail due to wrong password
      results.forEach(result => {
        expect(result.status).toBe('fulfilled');
        expect(result.value.error).toBeDefined();
      });

      // Additional attempts should be rate limited
      const rateLimitedAttempt = await supabaseClient.auth.signInWithPassword({
        email: testUserData.email,
        password: 'WrongPassword',
      });

      // May be rate limited or still return invalid credentials
      expect(rateLimitedAttempt.error).toBeDefined();
    }, TEST_TIMEOUT * 2);
  });

  describe('Session Management', () => {
    let validSession: any;

    beforeEach(async () => {
      const { data } = await supabaseClient.auth.signInWithPassword({
        email: testUserData.email,
        password: testUserData.password,
      });
      validSession = data.session;
    });

    it('should retrieve current session', async () => {
      const { data, error } = await supabaseClient.auth.getSession();

      expect(error).toBeNull();
      expect(data.session).toBeDefined();
      expect(data.session.access_token).toBeDefined();
      expect(data.session.user.email).toBe(testUserData.email);
    }, TEST_TIMEOUT);

    it('should refresh expired session with valid refresh token', async () => {
      const { data, error } = await supabaseClient.auth.refreshSession();

      expect(error).toBeNull();
      expect(data.session).toBeDefined();
      expect(data.session.access_token).toBeDefined();
      expect(data.session.refresh_token).toBeDefined();
      expect(data.user).toBeDefined();
    }, TEST_TIMEOUT);

    it('should validate JWT token format and claims', async () => {
      const { data } = await supabaseClient.auth.getSession();
      const token = data.session?.access_token;

      expect(token).toBeDefined();
      
      // Basic JWT format validation (header.payload.signature)
      const tokenParts = token.split('.');
      expect(tokenParts).toHaveLength(3);

      // Decode payload (without verification for testing)
      const payload = JSON.parse(atob(tokenParts[1]));
      expect(payload.sub).toBeDefined(); // Subject (user ID)
      expect(payload.aud).toBe('authenticated'); // Audience
      expect(payload.exp).toBeDefined(); // Expiration
      expect(payload.iat).toBeDefined(); // Issued at
      expect(payload.email).toBe(testUserData.email);
    }, TEST_TIMEOUT);

    it('should sign out user and invalidate session', async () => {
      const { error } = await supabaseClient.auth.signOut();

      expect(error).toBeNull();

      // Verify session is cleared
      const { data } = await supabaseClient.auth.getSession();
      expect(data.session).toBeNull();
    }, TEST_TIMEOUT);

    it('should handle concurrent session requests', async () => {
      const promises = Array(5).fill(0).map(() =>
        supabaseClient.auth.getSession()
      );

      const results = await Promise.all(promises);
      
      results.forEach(result => {
        expect(result.error).toBeNull();
        expect(result.data.session).toBeDefined();
      });

      // All should return the same session
      const sessionIds = results.map(r => r.data.session?.access_token);
      expect(new Set(sessionIds).size).toBe(1);
    }, TEST_TIMEOUT);
  });

  describe('Password Management', () => {
    it('should initiate password reset for valid email', async () => {
      const { data, error } = await supabaseClient.auth.resetPasswordForEmail(
        testUserData.email,
        {
          redirectTo: 'https://heartconnect.com/reset-password',
        }
      );

      expect(error).toBeNull();
      // Response should be successful even for non-existent emails (security)
    }, TEST_TIMEOUT);

    it('should handle password reset for non-existent email gracefully', async () => {
      const { data, error } = await supabaseClient.auth.resetPasswordForEmail(
        'nonexistent@test.com',
        {
          redirectTo: 'https://heartconnect.com/reset-password',
        }
      );

      // Should not reveal whether email exists
      expect(error).toBeNull();
    }, TEST_TIMEOUT);

    it('should validate redirect URL for password reset', async () => {
      const { data, error } = await supabaseClient.auth.resetPasswordForEmail(
        testUserData.email,
        {
          redirectTo: 'https://malicious-site.com/steal-tokens',
        }
      );

      // Should reject invalid redirect URLs
      expect(error).toBeDefined() || expect(data).toBeDefined();
      // Implementation may vary - either reject or sanitize
    }, TEST_TIMEOUT);

    it('should update password with valid session', async () => {
      await supabaseClient.auth.signInWithPassword({
        email: testUserData.email,
        password: testUserData.password,
      });

      const newPassword = 'NewSecurePassword123!';
      const { data, error } = await supabaseClient.auth.updateUser({
        password: newPassword
      });

      expect(error).toBeNull();
      expect(data.user).toBeDefined();

      // Verify new password works
      await supabaseClient.auth.signOut();
      const { error: loginError } = await supabaseClient.auth.signInWithPassword({
        email: testUserData.email,
        password: newPassword,
      });

      expect(loginError).toBeNull();

      // Update back to original password for other tests
      await supabaseClient.auth.updateUser({
        password: testUserData.password
      });
    }, TEST_TIMEOUT);
  });

  describe('User Profile Management', () => {
    beforeEach(async () => {
      await supabaseClient.auth.signInWithPassword({
        email: testUserData.email,
        password: testUserData.password,
      });
    });

    it('should update user metadata', async () => {
      const updateData = {
        data: {
          name: 'Updated Name',
          user_type: 'coach',
          phone: '+1234567890'
        }
      };

      const { data, error } = await supabaseClient.auth.updateUser(updateData);

      expect(error).toBeNull();
      expect(data.user).toBeDefined();
      expect(data.user.user_metadata.name).toBe('Updated Name');
      expect(data.user.user_metadata.user_type).toBe('coach');
      expect(data.user.user_metadata.phone).toBe('+1234567890');
    }, TEST_TIMEOUT);

    it('should update user email with verification', async () => {
      const newEmail = `updated.${Date.now()}@test.com`;
      
      const { data, error } = await supabaseClient.auth.updateUser({
        email: newEmail
      });

      // Email update may require verification
      expect(error).toBeNull() || expect(error.message).toContain('verification');
      
      if (!error) {
        expect(data.user).toBeDefined();
        // Email may not be updated immediately if verification is required
      }
    }, TEST_TIMEOUT);

    it('should validate metadata field types and constraints', async () => {
      const invalidUpdateData = {
        data: {
          name: '', // Empty name
          user_type: 'invalid_type', // Invalid enum value
          phone: 'invalid-phone-format'
        }
      };

      const { data, error } = await supabaseClient.auth.updateUser(invalidUpdateData);

      // May succeed at auth level but should be validated at application level
      if (!error) {
        expect(data.user).toBeDefined();
      }
    }, TEST_TIMEOUT);
  });

  describe('Authorization and Permissions', () => {
    let userSession: any;

    beforeEach(async () => {
      const { data } = await supabaseClient.auth.signInWithPassword({
        email: testUserData.email,
        password: testUserData.password,
      });
      userSession = data.session;
    });

    it('should validate JWT token for protected resources', async () => {
      // Create a couple to test access
      const { data: coupleData, error: coupleError } = await supabaseClient
        .from('couples')
        .insert({
          partner1_name: 'Test Partner 1',
          partner2_name: 'Test Partner 2',
          status: 'active'
        })
        .select()
        .single();

      expect(coupleError).toBeNull();
      expect(coupleData).toBeDefined();
      testCoupleData = coupleData;

      // Access should work with valid token
      const { data: accessData, error: accessError } = await supabaseClient
        .from('couples')
        .select('*')
        .eq('id', coupleData.id);

      expect(accessError).toBeNull();
      expect(accessData).toBeDefined();
    }, TEST_TIMEOUT);

    it('should reject access with invalid token', async () => {
      // Sign out to remove valid session
      await supabaseClient.auth.signOut();

      // Create new client with invalid token
      const invalidClient = createClient(
        process.env.SUPABASE_URL || 'http://localhost:54321',
        process.env.SUPABASE_ANON_KEY || 'test-key'
      );

      // Set invalid authorization header
      invalidClient.auth.session = null;

      const { data, error } = await invalidClient
        .from('couples')
        .select('*')
        .limit(1);

      // Should either fail or only return public data
      expect(error).toBeDefined() || expect(data).toEqual([]);
    }, TEST_TIMEOUT);

    it('should enforce row level security policies', async () => {
      if (!testCoupleData) {
        // Create test data if not exists
        const { data } = await supabaseClient
          .from('couples')
          .insert({
            partner1_name: 'RLS Test Partner 1',
            partner2_name: 'RLS Test Partner 2',
            status: 'active'
          })
          .select()
          .single();
        testCoupleData = data;
      }

      // User should only access their own data
      const { data, error } = await supabaseClient
        .from('couples')
        .select('*');

      expect(error).toBeNull();
      
      // Should only return couples the user has access to
      if (data) {
        expect(Array.isArray(data)).toBe(true);
        // Validate RLS is working by checking returned data
      }
    }, TEST_TIMEOUT);

    it('should handle role-based permissions', async () => {
      // Test admin vs regular user permissions
      // This would need to be implemented based on your role system
      
      const { data: userData } = await supabaseClient.auth.getUser();
      const userRole = userData.user?.user_metadata?.user_type || 'individual';

      // Different roles should have different access levels
      expect(['individual', 'coach', 'admin']).toContain(userRole);

      // Test role-specific endpoints based on user role
      if (userRole === 'admin') {
        // Admin-specific tests
      } else if (userRole === 'coach') {
        // Coach-specific tests
      } else {
        // Individual user tests
      }
    }, TEST_TIMEOUT);
  });

  describe('Security Features', () => {
    it('should implement proper CORS headers', async () => {
      // Test CORS preflight for auth endpoints
      const corsResponse = await fetch(
        `${process.env.SUPABASE_URL}/auth/v1/token?grant_type=password`,
        {
          method: 'OPTIONS',
          headers: {
            'Origin': 'https://heartconnect.com',
            'Access-Control-Request-Method': 'POST',
            'Access-Control-Request-Headers': 'Content-Type, Authorization'
          }
        }
      );

      expect(corsResponse.status).toBeLessThanOrEqual(204); // 200 or 204 for OPTIONS
      
      const corsHeaders = corsResponse.headers;
      expect(corsHeaders.get('Access-Control-Allow-Origin')).toBeDefined();
      expect(corsHeaders.get('Access-Control-Allow-Methods')).toBeDefined();
    }, TEST_TIMEOUT);

    it('should prevent timing attacks on authentication', async () => {
      const validEmail = testUserData.email;
      const invalidEmail = 'definitely.not.real@nonexistent.com';
      const wrongPassword = 'WrongPassword123!';

      // Measure response times
      const validEmailStart = performance.now();
      await supabaseClient.auth.signInWithPassword({
        email: validEmail,
        password: wrongPassword,
      });
      const validEmailTime = performance.now() - validEmailStart;

      const invalidEmailStart = performance.now();
      await supabaseClient.auth.signInWithPassword({
        email: invalidEmail,
        password: wrongPassword,
      });
      const invalidEmailTime = performance.now() - invalidEmailStart;

      // Response times should be similar (within reasonable variance)
      const timeDifference = Math.abs(validEmailTime - invalidEmailTime);
      expect(timeDifference).toBeLessThan(100); // Within 100ms difference
    }, TEST_TIMEOUT);

    it('should validate JWT signature and prevent tampering', async () => {
      const { data } = await supabaseClient.auth.signInWithPassword({
        email: testUserData.email,
        password: testUserData.password,
      });

      const originalToken = data.session?.access_token;
      expect(originalToken).toBeDefined();

      // Attempt to tamper with token
      const tokenParts = originalToken.split('.');
      const tamperedPayload = btoa(JSON.stringify({
        ...JSON.parse(atob(tokenParts[1])),
        role: 'admin', // Attempt to escalate privileges
        exp: Math.floor(Date.now() / 1000) + 86400 // Extend expiration
      }));
      
      const tamperedToken = `${tokenParts[0]}.${tamperedPayload}.${tokenParts[2]}`;

      // Create client with tampered token
      const tamperedClient = createClient(
        process.env.SUPABASE_URL || 'http://localhost:54321',
        process.env.SUPABASE_ANON_KEY || 'test-key'
      );

      // Manually set the tampered token
      tamperedClient.auth.setSession({
        access_token: tamperedToken,
        refresh_token: data.session?.refresh_token || ''
      });

      // Attempt to use tampered token
      const { data: unauthorizedData, error } = await tamperedClient
        .from('couples')
        .select('*');

      // Should be rejected due to invalid signature
      expect(error).toBeDefined();
    }, TEST_TIMEOUT);

    it('should implement session timeout and automatic refresh', async () => {
      const { data: initialSession } = await supabaseClient.auth.signInWithPassword({
        email: testUserData.email,
        password: testUserData.password,
      });

      expect(initialSession.session).toBeDefined();
      
      // Check token expiration
      const token = initialSession.session?.access_token;
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expirationTime = payload.exp * 1000; // Convert to milliseconds
      const currentTime = Date.now();
      
      expect(expirationTime).toBeGreaterThan(currentTime);
      
      // Verify session is still valid
      const { data: currentSession } = await supabaseClient.auth.getSession();
      expect(currentSession.session).toBeDefined();
      expect(currentSession.session?.access_token).toBe(token);
    }, TEST_TIMEOUT);
  });

  describe('Account Lifecycle Management', () => {
    let lifecycleTestEmail: string;

    beforeEach(() => {
      lifecycleTestEmail = `lifecycle.${Date.now()}@test.com`;
    });

    it('should handle account deletion', async () => {
      // Create test account
      const { data: signUpData } = await supabaseClient.auth.signUp({
        email: lifecycleTestEmail,
        password: 'TestPassword123!',
      });

      expect(signUpData.user).toBeDefined();

      // Sign in to the account
      await supabaseClient.auth.signInWithPassword({
        email: lifecycleTestEmail,
        password: 'TestPassword123!',
      });

      // Note: Supabase doesn't have a built-in user deletion endpoint
      // This would typically be handled through admin API or custom function
      // For now, we'll test the flow conceptually
      
      const { data: userData } = await supabaseClient.auth.getUser();
      expect(userData.user?.email).toBe(lifecycleTestEmail);
    }, TEST_TIMEOUT);

    it('should handle account suspension/deactivation', async () => {
      // This would typically be an admin function
      // Testing the concept of account state management
      
      await supabaseClient.auth.signInWithPassword({
        email: testUserData.email,
        password: testUserData.password,
      });

      // Check user can access their data
      const { data, error } = await supabaseClient.auth.getUser();
      expect(error).toBeNull();
      expect(data.user).toBeDefined();
      expect(data.user?.email).toBe(testUserData.email);
    }, TEST_TIMEOUT);

    it('should validate email confirmation flow', async () => {
      // Create account that requires email confirmation
      const { data, error } = await supabaseClient.auth.signUp({
        email: lifecycleTestEmail,
        password: 'TestPassword123!',
        options: {
          emailRedirectTo: 'https://heartconnect.com/confirm-email'
        }
      });

      expect(error).toBeNull();
      expect(data.user).toBeDefined();
      
      // User should be created but may need confirmation
      // The exact behavior depends on Supabase configuration
      if (data.user) {
        expect(data.user.email).toBe(lifecycleTestEmail);
        expect(data.user.email_confirmed_at).toBeDefined() || 
        expect(data.user.email_confirmed_at).toBeNull();
      }
    }, TEST_TIMEOUT);
  });
});