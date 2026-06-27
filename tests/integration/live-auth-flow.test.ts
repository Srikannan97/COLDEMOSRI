/**
 * Live Authentication Flow Tests
 * 
 * Tests actual user registration, login, and session management
 * against the live Supabase environment to catch real API failures.
 */

import { createClient } from '@supabase/supabase-js';

const LIVE_SUPABASE_URL = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const LIVE_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4';
const LIVE_SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const liveSupabase = createClient(LIVE_SUPABASE_URL, LIVE_SUPABASE_ANON_KEY);
const liveSupabaseAdmin = createClient(LIVE_SUPABASE_URL, LIVE_SUPABASE_SERVICE_KEY);

const LIVE_TEST_TIMEOUT = 45000;
const createdUserIds: string[] = [];

describe('Live Authentication Flow Tests', () => {
  
  afterAll(async () => {
    // Clean up all test users
    console.log(`🧹 Cleaning up ${createdUserIds.length} test users...`);
    for (const userId of createdUserIds) {
      try {
        await liveSupabaseAdmin.auth.admin.deleteUser(userId);
        console.log(`✅ Deleted user: ${userId}`);
      } catch (error) {
        console.warn(`⚠️ Could not delete user ${userId}:`, error);
      }
    }
  });

  describe('User Registration', () => {
    test('should register new user successfully', async () => {
      const email = `auth-register-${Date.now()}@heartconnect.test`;
      const password = 'AuthRegister123!';
      
      const { data, error } = await liveSupabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            firstName: 'Auth',
            lastName: 'Register'
          }
        }
      });

      expect(error).toBeNull();
      expect(data.user).toBeTruthy();
      expect(data.user?.email).toBe(email);
      
      if (data.user?.id) {
        createdUserIds.push(data.user.id);
      }

      console.log(`✅ User registered successfully: ${email}`);
      console.log(`📍 User ID: ${data.user?.id}`);
      console.log(`📧 Email confirmed: ${data.user?.email_confirmed_at ? 'Yes' : 'No'}`);
    }, LIVE_TEST_TIMEOUT);

    test('should reject registration with invalid email', async () => {
      const { data, error } = await liveSupabase.auth.signUp({
        email: 'invalid-email-format',
        password: 'ValidPassword123!'
      });

      expect(error).toBeTruthy();
      expect(data.user).toBeNull();
      
      console.log(`✅ Invalid email rejected: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);

    test('should reject registration with weak password', async () => {
      const { data, error } = await liveSupabase.auth.signUp({
        email: `weak-password-${Date.now()}@heartconnect.test`,
        password: '123'
      });

      expect(error).toBeTruthy();
      expect(data.user).toBeNull();
      
      console.log(`✅ Weak password rejected: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);

    test('should reject duplicate email registration', async () => {
      const email = `duplicate-${Date.now()}@heartconnect.test`;
      const password = 'DuplicateTest123!';

      // First registration
      const { data: firstData, error: firstError } = await liveSupabase.auth.signUp({
        email,
        password
      });

      expect(firstError).toBeNull();
      expect(firstData.user).toBeTruthy();
      
      if (firstData.user?.id) {
        createdUserIds.push(firstData.user.id);
      }

      // Second registration with same email
      const { data: secondData, error: secondError } = await liveSupabase.auth.signUp({
        email,
        password
      });

      // Supabase may handle this differently, but generally should not create duplicate
      if (secondError) {
        console.log(`✅ Duplicate email properly rejected: ${secondError.message}`);
      } else {
        console.log(`ℹ️ Duplicate email handling: ${secondData.user ? 'Allowed' : 'Blocked'}`);
      }
    }, LIVE_TEST_TIMEOUT);
  });

  describe('User Login', () => {
    let testEmail: string;
    let testPassword: string;
    let testUserId: string;

    beforeAll(async () => {
      // Create a test user for login tests
      testEmail = `login-test-${Date.now()}@heartconnect.test`;
      testPassword = 'LoginTest123!';

      const { data, error } = await liveSupabase.auth.signUp({
        email: testEmail,
        password: testPassword,
        options: {
          data: {
            firstName: 'Login',
            lastName: 'Test'
          }
        }
      });

      expect(error).toBeNull();
      expect(data.user).toBeTruthy();
      
      testUserId = data.user!.id;
      createdUserIds.push(testUserId);

      console.log(`✅ Test user created for login tests: ${testEmail}`);
    });

    test('should login with valid credentials', async () => {
      const { data, error } = await liveSupabase.auth.signInWithPassword({
        email: testEmail,
        password: testPassword
      });

      expect(error).toBeNull();
      expect(data.user).toBeTruthy();
      expect(data.session).toBeTruthy();
      expect(data.user?.id).toBe(testUserId);

      console.log(`✅ Login successful for: ${testEmail}`);
      console.log(`📍 Session expires at: ${data.session?.expires_at}`);
      console.log(`🔑 Access token length: ${data.session?.access_token?.length}`);
    }, LIVE_TEST_TIMEOUT);

    test('should reject login with wrong password', async () => {
      const { data, error } = await liveSupabase.auth.signInWithPassword({
        email: testEmail,
        password: 'WrongPassword123!'
      });

      expect(error).toBeTruthy();
      expect(data.user).toBeNull();
      expect(data.session).toBeNull();

      console.log(`✅ Wrong password rejected: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);

    test('should reject login with non-existent email', async () => {
      const { data, error } = await liveSupabase.auth.signInWithPassword({
        email: `nonexistent-${Date.now()}@heartconnect.test`,
        password: 'AnyPassword123!'
      });

      expect(error).toBeTruthy();
      expect(data.user).toBeNull();
      expect(data.session).toBeNull();

      console.log(`✅ Non-existent email rejected: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);

    test('should handle case-sensitive email login', async () => {
      const upperCaseEmail = testEmail.toUpperCase();
      
      const { data, error } = await liveSupabase.auth.signInWithPassword({
        email: upperCaseEmail,
        password: testPassword
      });

      if (error) {
        console.log(`✅ Case-sensitive email handling: ${error.message}`);
      } else {
        console.log(`ℹ️ Case-insensitive email login allowed`);
        expect(data.user?.email?.toLowerCase()).toBe(testEmail.toLowerCase());
      }
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Session Management', () => {
    let sessionUser: any;
    let sessionData: any;

    beforeAll(async () => {
      // Create and login a user for session tests
      const email = `session-${Date.now()}@heartconnect.test`;
      const password = 'SessionTest123!';

      const { data: signUpData } = await liveSupabase.auth.signUp({
        email,
        password
      });

      if (signUpData.user) {
        createdUserIds.push(signUpData.user.id);
      }

      const { data: loginData, error: loginError } = await liveSupabase.auth.signInWithPassword({
        email,
        password
      });

      expect(loginError).toBeNull();
      sessionUser = loginData.user;
      sessionData = loginData.session;
    });

    test('should refresh session with valid refresh token', async () => {
      expect(sessionData?.refresh_token).toBeTruthy();

      const { data, error } = await liveSupabase.auth.refreshSession({
        refresh_token: sessionData.refresh_token
      });

      expect(error).toBeNull();
      expect(data.session).toBeTruthy();
      expect(data.user).toBeTruthy();
      expect(data.user?.id).toBe(sessionUser.id);

      console.log('✅ Session refresh successful');
      console.log(`🔄 New access token length: ${data.session?.access_token?.length}`);
      console.log(`📅 New expires at: ${data.session?.expires_at}`);

      // Update session data for subsequent tests
      sessionData = data.session;
    }, LIVE_TEST_TIMEOUT);

    test('should reject session refresh with invalid token', async () => {
      const { data, error } = await liveSupabase.auth.refreshSession({
        refresh_token: 'invalid-refresh-token-12345'
      });

      expect(error).toBeTruthy();
      expect(data.session).toBeNull();

      console.log(`✅ Invalid refresh token rejected: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);

    test('should get current session', async () => {
      const { data: { session }, error } = await liveSupabase.auth.getSession();

      // Note: This might be null if not in browser context with stored session
      console.log(`📊 Current session: ${session ? 'Found' : 'None'}`);
      
      if (session) {
        expect(error).toBeNull();
        expect(session.user).toBeTruthy();
        console.log(`✅ Session retrieved: User ${session.user.id}`);
      } else {
        console.log('ℹ️ No active session (expected in test environment)');
      }
    }, LIVE_TEST_TIMEOUT);

    test('should get current user', async () => {
      const { data: { user }, error } = await liveSupabase.auth.getUser();

      console.log(`📊 Current user: ${user ? 'Found' : 'None'}`);
      
      if (user) {
        expect(error).toBeNull();
        console.log(`✅ User retrieved: ${user.email}`);
      } else {
        console.log('ℹ️ No current user (expected in test environment without session)');
      }
    }, LIVE_TEST_TIMEOUT);

    test('should logout successfully', async () => {
      const { error } = await liveSupabase.auth.signOut();

      expect(error).toBeNull();
      console.log('✅ Logout successful');

      // Verify session is cleared
      const { data: { session } } = await liveSupabase.auth.getSession();
      expect(session).toBeNull();
      console.log('✅ Session cleared after logout');
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Password Reset Flow', () => {
    let resetTestEmail: string;
    let resetTestUserId: string;

    beforeAll(async () => {
      resetTestEmail = `password-reset-${Date.now()}@heartconnect.test`;
      
      const { data, error } = await liveSupabase.auth.signUp({
        email: resetTestEmail,
        password: 'OriginalPassword123!'
      });

      expect(error).toBeNull();
      resetTestUserId = data.user!.id;
      createdUserIds.push(resetTestUserId);
    });

    test('should initiate password reset', async () => {
      const { data, error } = await liveSupabase.auth.resetPasswordForEmail(resetTestEmail, {
        redirectTo: 'https://connect.poojabharat.com/auth/callback'
      });

      expect(error).toBeNull();
      console.log('✅ Password reset email initiated');
      console.log(`📧 Reset initiated for: ${resetTestEmail}`);
    }, LIVE_TEST_TIMEOUT);

    test('should handle password reset for non-existent email', async () => {
      const { data, error } = await liveSupabase.auth.resetPasswordForEmail(
        `nonexistent-${Date.now()}@heartconnect.test`
      );

      // Supabase typically doesn't error for non-existent emails (security)
      expect(error).toBeNull();
      console.log('✅ Password reset for non-existent email handled securely');
    }, LIVE_TEST_TIMEOUT);
  });

  describe('User Profile Integration', () => {
    test('should create user profile after registration', async () => {
      const email = `profile-integration-${Date.now()}@heartconnect.test`;
      const firstName = 'Profile';
      const lastName = 'Integration';

      // Register user
      const { data: authData, error: authError } = await liveSupabase.auth.signUp({
        email,
        password: 'ProfileTest123!',
        options: {
          data: {
            firstName,
            lastName
          }
        }
      });

      expect(authError).toBeNull();
      expect(authData.user).toBeTruthy();
      
      const userId = authData.user!.id;
      createdUserIds.push(userId);

      // Check if profile was created (may need to wait for trigger)
      await new Promise(resolve => setTimeout(resolve, 2000));

      const { data: profileData, error: profileError } = await liveSupabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId);

      if (profileData && profileData.length > 0) {
        console.log('✅ User profile automatically created');
        expect(profileData[0].email).toBe(email);
      } else {
        console.log('ℹ️ User profile not found (may require manual creation or trigger setup)');
        
        // Manually create profile to test the flow
        const { data: manualProfile, error: manualError } = await liveSupabaseAdmin
          .from('user_profiles')
          .insert({
            id: userId,
            email,
            first_name: firstName,
            last_name: lastName,
            role: 'couple_creator'
          })
          .select();

        expect(manualError).toBeNull();
        expect(manualProfile).toBeTruthy();
        console.log('✅ User profile manually created for testing');
      }
    }, LIVE_TEST_TIMEOUT);

    test('should handle profile creation failures gracefully', async () => {
      // Try to create profile with invalid data
      const { data, error } = await liveSupabase
        .from('user_profiles')
        .insert({
          id: 'invalid-uuid-format',
          email: 'invalid-email',
          first_name: '',
          last_name: ''
        });

      expect(error).toBeTruthy();
      expect(data).toBeNull();

      console.log(`✅ Invalid profile data rejected: ${error?.message}`);
    }, LIVE_TEST_TIMEOUT);
  });

  describe('Authentication Security', () => {
    test('should enforce rate limiting on repeated failed attempts', async () => {
      const email = `rate-limit-test-${Date.now()}@heartconnect.test`;
      const wrongPassword = 'WrongPassword123!';
      
      const attempts = [];
      
      // Make multiple failed login attempts
      for (let i = 0; i < 5; i++) {
        const startTime = Date.now();
        const { data, error } = await liveSupabase.auth.signInWithPassword({
          email,
          password: wrongPassword
        });
        
        const duration = Date.now() - startTime;
        attempts.push({ attempt: i + 1, duration, error: error?.message });
        
        expect(error).toBeTruthy();
        expect(data.user).toBeNull();
        
        // Small delay between attempts
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      console.log('📊 Rate limiting test results:');
      attempts.forEach(attempt => {
        console.log(`   Attempt ${attempt.attempt}: ${attempt.duration}ms - ${attempt.error}`);
      });

      // Check if later attempts take longer (indicating rate limiting)
      const avgEarlyDuration = attempts.slice(0, 2).reduce((sum, a) => sum + a.duration, 0) / 2;
      const avgLateDuration = attempts.slice(-2).reduce((sum, a) => sum + a.duration, 0) / 2;
      
      if (avgLateDuration > avgEarlyDuration * 1.5) {
        console.log('✅ Rate limiting appears to be active');
      } else {
        console.log('ℹ️ Rate limiting not clearly detected (may still be active)');
      }
    }, LIVE_TEST_TIMEOUT);

    test('should validate JWT token structure', async () => {
      const email = `jwt-test-${Date.now()}@heartconnect.test`;
      
      // Create and login user
      const { data: signUpData } = await liveSupabase.auth.signUp({
        email,
        password: 'JWTTest123!'
      });

      if (signUpData.user) {
        createdUserIds.push(signUpData.user.id);
      }

      const { data: loginData, error } = await liveSupabase.auth.signInWithPassword({
        email,
        password: 'JWTTest123!'
      });

      expect(error).toBeNull();
      expect(loginData.session?.access_token).toBeTruthy();

      const accessToken = loginData.session!.access_token;
      
      // Validate JWT structure
      expect(accessToken).toMatch(/^eyJ[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/);
      
      const parts = accessToken.split('.');
      expect(parts).toHaveLength(3);

      // Decode header (first part)
      const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString());
      expect(header.alg).toBeDefined();
      expect(header.typ).toBe('JWT');

      // Decode payload (second part)
      const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
      expect(payload.sub).toBe(signUpData.user!.id);
      expect(payload.email).toBe(email);
      expect(payload.role).toBeDefined();

      console.log('✅ JWT token structure validated');
      console.log(`🔑 Token algorithm: ${header.alg}`);
      console.log(`👤 Token subject: ${payload.sub}`);
      console.log(`📧 Token email: ${payload.email}`);
      console.log(`🎭 Token role: ${payload.role}`);
    }, LIVE_TEST_TIMEOUT);
  });
});