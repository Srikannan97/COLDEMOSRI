import { test, expect, APIRequestContext } from '@playwright/test';
import { TestDataManager } from '../../utils/test-data-manager';

test.describe('Authentication API Integration', () => {
  let apiContext: APIRequestContext;
  let testDataManager: TestDataManager;
  const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173';

  test.beforeAll(async ({ playwright }) => {
    apiContext = await playwright.request.newContext({
      baseURL: `${baseURL}/api`,
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
    
    testDataManager = new TestDataManager();
  });

  test.afterAll(async () => {
    await apiContext.dispose();
  });

  test('should authenticate couple registration', async () => {
    const coupleData = {
      partner_a: {
        email: 'api.test.partner.a@example.com',
        name: 'API Test Partner A',
        password: 'SecurePassword123!'
      },
      partner_b: {
        email: 'api.test.partner.b@example.com',
        name: 'API Test Partner B',
        password: 'SecurePassword123!'
      },
      relationship_start_date: '2023-01-01',
      goals: ['communication', 'trust']
    };

    const response = await apiContext.post('/auth/register-couple', {
      data: coupleData
    });

    expect(response.status()).toBe(201);
    
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('couple_id');
    expect(responseBody).toHaveProperty('partner_a_token');
    expect(responseBody).toHaveProperty('partner_b_token');
    expect(responseBody.couple_id).toBeTruthy();
  });

  test('should handle login authentication', async () => {
    // First register a user
    const userData = {
      email: 'login.test@example.com',
      password: 'TestPassword123!',
      name: 'Login Test User'
    };

    await apiContext.post('/auth/register', { data: userData });

    // Then test login
    const loginResponse = await apiContext.post('/auth/login', {
      data: {
        email: userData.email,
        password: userData.password
      }
    });

    expect(loginResponse.status()).toBe(200);
    
    const loginBody = await loginResponse.json();
    expect(loginBody).toHaveProperty('access_token');
    expect(loginBody).toHaveProperty('refresh_token');
    expect(loginBody).toHaveProperty('user');
    expect(loginBody.user.email).toBe(userData.email);
  });

  test('should handle coach authentication', async () => {
    const coachData = {
      email: 'coach.api.test@example.com',
      password: 'CoachPassword123!',
      specialization: 'relationship counseling',
      certification_level: 'certified'
    };

    // Register coach
    const registerResponse = await apiContext.post('/auth/register-coach', {
      data: coachData
    });

    expect(registerResponse.status()).toBe(201);

    // Login as coach
    const loginResponse = await apiContext.post('/auth/coach-login', {
      data: {
        email: coachData.email,
        password: coachData.password
      }
    });

    expect(loginResponse.status()).toBe(200);
    
    const loginBody = await loginResponse.json();
    expect(loginBody).toHaveProperty('access_token');
    expect(loginBody.user.role).toBe('coach');
  });

  test('should validate JWT tokens', async () => {
    // Get valid token
    const loginResponse = await apiContext.post('/auth/login', {
      data: {
        email: 'test.user@example.com',
        password: 'TestPassword123!'
      }
    });

    const { access_token } = await loginResponse.json();

    // Test protected endpoint with valid token
    const protectedResponse = await apiContext.get('/auth/profile', {
      headers: {
        'Authorization': `Bearer ${access_token}`
      }
    });

    expect(protectedResponse.status()).toBe(200);

    // Test with invalid token
    const invalidResponse = await apiContext.get('/auth/profile', {
      headers: {
        'Authorization': 'Bearer invalid-token'
      }
    });

    expect(invalidResponse.status()).toBe(401);
  });

  test('should handle token refresh', async () => {
    const loginResponse = await apiContext.post('/auth/login', {
      data: {
        email: 'refresh.test@example.com',
        password: 'TestPassword123!'
      }
    });

    const { access_token, refresh_token } = await loginResponse.json();

    // Use refresh token to get new access token
    const refreshResponse = await apiContext.post('/auth/refresh', {
      data: { refresh_token }
    });

    expect(refreshResponse.status()).toBe(200);
    
    const refreshBody = await refreshResponse.json();
    expect(refreshBody).toHaveProperty('access_token');
    expect(refreshBody.access_token).not.toBe(access_token);
  });

  test('should handle password reset flow', async () => {
    const email = 'password.reset.test@example.com';

    // Request password reset
    const resetRequestResponse = await apiContext.post('/auth/forgot-password', {
      data: { email }
    });

    expect(resetRequestResponse.status()).toBe(200);

    // In a real scenario, we'd get the reset token from email
    // For testing, we'll mock it or use a test endpoint
    const mockResetToken = 'mock-reset-token-123';

    // Reset password
    const resetResponse = await apiContext.post('/auth/reset-password', {
      data: {
        token: mockResetToken,
        new_password: 'NewSecurePassword123!'
      }
    });

    // Should succeed or return appropriate error for invalid token
    expect([200, 400, 404].includes(resetResponse.status())).toBe(true);
  });

  test('should handle authentication validation errors', async () => {
    // Test invalid email format
    const invalidEmailResponse = await apiContext.post('/auth/register', {
      data: {
        email: 'invalid-email',
        password: 'TestPassword123!',
        name: 'Test User'
      }
    });

    expect(invalidEmailResponse.status()).toBe(400);
    
    const errorBody = await invalidEmailResponse.json();
    expect(errorBody.error).toContain('email');

    // Test weak password
    const weakPasswordResponse = await apiContext.post('/auth/register', {
      data: {
        email: 'weak.password@example.com',
        password: '123',
        name: 'Test User'
      }
    });

    expect(weakPasswordResponse.status()).toBe(400);
    
    const passwordErrorBody = await weakPasswordResponse.json();
    expect(passwordErrorBody.error).toContain('password');
  });

  test('should handle duplicate registration prevention', async () => {
    const userData = {
      email: 'duplicate.test@example.com',
      password: 'TestPassword123!',
      name: 'Duplicate Test User'
    };

    // First registration should succeed
    const firstResponse = await apiContext.post('/auth/register', { data: userData });
    expect(firstResponse.status()).toBe(201);

    // Second registration with same email should fail
    const secondResponse = await apiContext.post('/auth/register', { data: userData });
    expect(secondResponse.status()).toBe(409);
    
    const errorBody = await secondResponse.json();
    expect(errorBody.error).toContain('already exists');
  });

  test('should handle session management', async () => {
    const loginResponse = await apiContext.post('/auth/login', {
      data: {
        email: 'session.test@example.com',
        password: 'TestPassword123!'
      }
    });

    const { access_token } = await loginResponse.json();

    // Test active session
    const sessionResponse = await apiContext.get('/auth/session', {
      headers: { 'Authorization': `Bearer ${access_token}` }
    });

    expect(sessionResponse.status()).toBe(200);
    
    const sessionBody = await sessionResponse.json();
    expect(sessionBody).toHaveProperty('active');
    expect(sessionBody.active).toBe(true);

    // Test logout
    const logoutResponse = await apiContext.post('/auth/logout', {
      headers: { 'Authorization': `Bearer ${access_token}` }
    });

    expect(logoutResponse.status()).toBe(200);

    // Test session after logout
    const postLogoutResponse = await apiContext.get('/auth/session', {
      headers: { 'Authorization': `Bearer ${access_token}` }
    });

    expect(postLogoutResponse.status()).toBe(401);
  });

  test('should handle rate limiting', async () => {
    const email = 'rate.limit.test@example.com';
    const requests = [];

    // Make multiple rapid requests
    for (let i = 0; i < 10; i++) {
      requests.push(
        apiContext.post('/auth/forgot-password', {
          data: { email }
        })
      );
    }

    const responses = await Promise.all(requests);
    
    // Some requests should be rate limited
    const rateLimitedResponses = responses.filter(r => r.status() === 429);
    expect(rateLimitedResponses.length).toBeGreaterThan(0);
  });

  test('should validate role-based access control', async () => {
    // Get couple user token
    const coupleLoginResponse = await apiContext.post('/auth/login', {
      data: {
        email: 'couple.rbac.test@example.com',
        password: 'TestPassword123!'
      }
    });

    const { access_token: coupleToken } = await coupleLoginResponse.json();

    // Try to access coach-only endpoint
    const coachOnlyResponse = await apiContext.get('/coach/dashboard-data', {
      headers: { 'Authorization': `Bearer ${coupleToken}` }
    });

    expect(coachOnlyResponse.status()).toBe(403);

    // Get coach token
    const coachLoginResponse = await apiContext.post('/auth/coach-login', {
      data: {
        email: 'coach.rbac.test@example.com',
        password: 'CoachPassword123!'
      }
    });

    const { access_token: coachToken } = await coachLoginResponse.json();

    // Coach should access coach endpoints
    const coachAccessResponse = await apiContext.get('/coach/dashboard-data', {
      headers: { 'Authorization': `Bearer ${coachToken}` }
    });

    expect([200, 404].includes(coachAccessResponse.status())).toBe(true);
  });
});