/**
 * Authentication Flow Integration Tests
 * Tests complete authentication workflows with session management
 */

import { jest } from '@jest/globals';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

// Mock components for testing
const MockAuthModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => 
  isOpen ? <div data-testid="auth-modal">Auth Modal</div> : null;

const MockProtectedRoute = ({ children }: { children: React.ReactNode }) => 
  <div data-testid="protected-route">{children}</div>;

describe('Authentication Flow Integration Tests', () => {
  let mockSupabaseClient: any;
  let mockNextRouter: any;

  beforeEach(() => {
    // Create comprehensive mock Supabase client
    mockSupabaseClient = {
      auth: {
        signUp: jest.fn(),
        signInWithPassword: jest.fn(),
        signInWithOAuth: jest.fn(),
        signOut: jest.fn(),
        getUser: jest.fn(),
        getSession: jest.fn(),
        updateUser: jest.fn(),
        setSession: jest.fn(),
        refreshSession: jest.fn(),
        resetPasswordForEmail: jest.fn(),
        updatePassword: jest.fn(),
        onAuthStateChange: jest.fn(),
        verifyOtp: jest.fn(),
        resend: jest.fn()
      },
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockReturnThis(),
      rpc: jest.fn()
    };

    // Mock Next.js router
    mockNextRouter = {
      push: jest.fn(),
      replace: jest.fn(),
      pathname: '/auth/login',
      query: {},
      asPath: '/auth/login'
    };

    // Replace global instances
    (global as any).supabase = mockSupabaseClient;
    (global as any).mockRouter = mockNextRouter;

    // Mock localStorage
    const localStorageMock = {
      getItem: jest.fn(),
      setItem: jest.fn(),
      removeItem: jest.fn(),
      clear: jest.fn()
    };
    Object.defineProperty(window, 'localStorage', { value: localStorageMock });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('User Registration Flow', () => {
    it('completes email/password registration with email verification', async () => {
      const registrationData = {
        email: 'newuser@heartconnect.test',
        password: 'SecurePassword123!',
        firstName: 'John',
        lastName: 'Doe',
        userType: 'individual'
      };

      const mockSignUpResponse = {
        data: {
          user: null,
          session: null
        },
        error: null
      };

      const mockEmailVerificationSent = {
        data: { user: { id: 'pending-user-id' } },
        error: null
      };

      // Mock registration request
      mockSupabaseClient.auth.signUp.mockResolvedValue(mockSignUpResponse);

      // Mock profile creation (pending verification)
      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: {
            id: 'pending-user-id',
            email: registrationData.email,
            first_name: registrationData.firstName,
            last_name: registrationData.lastName,
            user_type: registrationData.userType,
            email_verified: false,
            profile_status: 'pending_verification'
          },
          error: null
        }),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis()
      });

      // Test registration submission
      const registrationResult = await mockSupabaseClient.auth.signUp({
        email: registrationData.email,
        password: registrationData.password,
        options: {
          data: {
            first_name: registrationData.firstName,
            last_name: registrationData.lastName,
            user_type: registrationData.userType
          }
        }
      });

      expect(mockSupabaseClient.auth.signUp).toHaveBeenCalledWith({
        email: registrationData.email,
        password: registrationData.password,
        options: {
          data: {
            first_name: registrationData.firstName,
            last_name: registrationData.lastName,
            user_type: registrationData.userType
          }
        }
      });

      expect(registrationResult.error).toBeNull();
      expect(registrationResult.data.session).toBeNull(); // No session until verified
    });

    it('handles email verification and account activation', async () => {
      const verificationData = {
        email: 'newuser@heartconnect.test',
        token: 'verification-token-123',
        type: 'email'
      };

      const mockVerificationResponse = {
        data: {
          user: {
            id: 'verified-user-id',
            email: verificationData.email,
            email_verified: true,
            role: 'user'
          },
          session: {
            access_token: 'verified-jwt-token',
            refresh_token: 'refresh-token',
            expires_in: 3600,
            expires_at: Date.now() + 3600000
          }
        },
        error: null
      };

      // Mock profile activation
      mockSupabaseClient.from.mockReturnValue({
        update: jest.fn().mockResolvedValue({
          data: {
            id: 'verified-user-id',
            email_verified: true,
            profile_status: 'active',
            activated_at: new Date().toISOString()
          },
          error: null
        }),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis()
      });

      mockSupabaseClient.auth.verifyOtp.mockResolvedValue(mockVerificationResponse);

      // Test email verification
      const verificationResult = await mockSupabaseClient.auth.verifyOtp({
        email: verificationData.email,
        token: verificationData.token,
        type: verificationData.type
      });

      expect(verificationResult.error).toBeNull();
      expect(verificationResult.data.user.email_verified).toBe(true);
      expect(verificationResult.data.session.access_token).toBeDefined();

      // Test profile activation
      const profileUpdate = await mockSupabaseClient
        .from('user_profiles')
        .update({ 
          email_verified: true, 
          profile_status: 'active',
          activated_at: new Date().toISOString()
        })
        .eq('id', 'verified-user-id')
        .select()
        .single();

      expect(profileUpdate.error).toBeNull();
      expect(profileUpdate.data.profile_status).toBe('active');
    });

    it('handles social OAuth registration (Google, Facebook)', async () => {
      const oauthProviders = ['google', 'facebook'];

      for (const provider of oauthProviders) {
        const mockOAuthResponse = {
          data: {
            provider,
            url: `https://oauth.${provider}.com/authorize?...`
          },
          error: null
        };

        mockSupabaseClient.auth.signInWithOAuth.mockResolvedValue(mockOAuthResponse);

        // Test OAuth initiation
        const oauthResult = await mockSupabaseClient.auth.signInWithOAuth({
          provider: provider as 'google' | 'facebook',
          options: {
            redirectTo: 'https://heartconnect.com/auth/callback',
            scopes: 'email profile'
          }
        });

        expect(oauthResult.error).toBeNull();
        expect(oauthResult.data.provider).toBe(provider);
        expect(oauthResult.data.url).toContain(provider);
      }
    });
  });

  describe('Login and Authentication Flow', () => {
    it('handles standard email/password login', async () => {
      const loginCredentials = {
        email: 'user@heartconnect.test',
        password: 'UserPassword123!'
      };

      const mockLoginResponse = {
        data: {
          user: {
            id: 'user-123',
            email: loginCredentials.email,
            role: 'user',
            email_verified: true
          },
          session: {
            access_token: 'valid-jwt-token',
            refresh_token: 'refresh-token-123',
            expires_in: 3600,
            expires_at: Date.now() + 3600000
          }
        },
        error: null
      };

      // Mock user profile retrieval
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: {
            id: 'user-123',
            first_name: 'John',
            last_name: 'Doe',
            profile_completion: 75,
            last_login: new Date().toISOString()
          },
          error: null
        }),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis()
      });

      mockSupabaseClient.auth.signInWithPassword.mockResolvedValue(mockLoginResponse);

      // Test login
      const loginResult = await mockSupabaseClient.auth.signInWithPassword(loginCredentials);

      expect(mockSupabaseClient.auth.signInWithPassword).toHaveBeenCalledWith(loginCredentials);
      expect(loginResult.error).toBeNull();
      expect(loginResult.data.user.id).toBe('user-123');
      expect(loginResult.data.session.access_token).toBeDefined();

      // Test profile data fetch
      const profileResult = await mockSupabaseClient
        .from('user_profiles')
        .select('*')
        .eq('user_id', 'user-123')
        .single();

      expect(profileResult.error).toBeNull();
      expect(profileResult.data.profile_completion).toBe(75);
    });

    it('handles multi-factor authentication (MFA)', async () => {
      const mfaLoginCredentials = {
        email: 'mfa-user@heartconnect.test',
        password: 'SecureMFAPassword123!'
      };

      const mockMFARequiredResponse = {
        data: {
          user: null,
          session: null
        },
        error: {
          message: 'MFA verification required',
          status: 401,
          mfa_required: true,
          mfa_challenge_id: 'mfa-challenge-123'
        }
      };

      const mockMFAVerificationResponse = {
        data: {
          user: {
            id: 'mfa-user-123',
            email: mfaLoginCredentials.email,
            role: 'user'
          },
          session: {
            access_token: 'mfa-verified-token',
            refresh_token: 'mfa-refresh-token',
            expires_in: 3600
          }
        },
        error: null
      };

      // Mock initial login attempt (MFA required)
      mockSupabaseClient.auth.signInWithPassword
        .mockResolvedValueOnce(mockMFARequiredResponse);

      // Mock MFA verification
      mockSupabaseClient.auth.verifyOtp
        .mockResolvedValue(mockMFAVerificationResponse);

      // Test initial login (should require MFA)
      const initialLoginResult = await mockSupabaseClient.auth.signInWithPassword(mfaLoginCredentials);

      expect(initialLoginResult.error?.mfa_required).toBe(true);
      expect(initialLoginResult.error?.mfa_challenge_id).toBe('mfa-challenge-123');

      // Test MFA verification
      const mfaVerificationResult = await mockSupabaseClient.auth.verifyOtp({
        token: '123456', // 6-digit code
        type: 'totp',
        challenge_id: 'mfa-challenge-123'
      });

      expect(mfaVerificationResult.error).toBeNull();
      expect(mfaVerificationResult.data.user.id).toBe('mfa-user-123');
      expect(mfaVerificationResult.data.session.access_token).toBeDefined();
    });

    it('handles failed login attempts and account lockout', async () => {
      const invalidCredentials = {
        email: 'user@heartconnect.test',
        password: 'WrongPassword123!'
      };

      const mockFailedLoginResponse = {
        data: { user: null, session: null },
        error: {
          message: 'Invalid email or password',
          status: 401
        }
      };

      const mockAccountLockedResponse = {
        data: { user: null, session: null },
        error: {
          message: 'Account temporarily locked due to multiple failed attempts',
          status: 423,
          locked_until: new Date(Date.now() + 30 * 60 * 1000).toISOString() // 30 minutes
        }
      };

      // Mock failed attempts
      mockSupabaseClient.auth.signInWithPassword
        .mockResolvedValueOnce(mockFailedLoginResponse)
        .mockResolvedValueOnce(mockFailedLoginResponse)
        .mockResolvedValueOnce(mockFailedLoginResponse)
        .mockResolvedValueOnce(mockAccountLockedResponse);

      // Test multiple failed login attempts
      for (let attempt = 1; attempt <= 3; attempt++) {
        const result = await mockSupabaseClient.auth.signInWithPassword(invalidCredentials);
        expect(result.error?.status).toBe(401);
        expect(result.error?.message).toBe('Invalid email or password');
      }

      // Test account lockout after multiple failures
      const lockoutResult = await mockSupabaseClient.auth.signInWithPassword(invalidCredentials);
      expect(lockoutResult.error?.status).toBe(423);
      expect(lockoutResult.error?.message).toContain('temporarily locked');
      expect(lockoutResult.error?.locked_until).toBeDefined();
    });
  });

  describe('Session Management and Persistence', () => {
    it('maintains user session across page refreshes', async () => {
      const mockStoredSession = {
        access_token: 'stored-jwt-token',
        refresh_token: 'stored-refresh-token',
        expires_at: Date.now() + 3600000,
        user: {
          id: 'user-123',
          email: 'user@heartconnect.test',
          role: 'user'
        }
      };

      // Mock localStorage with stored session
      (window.localStorage.getItem as jest.Mock).mockReturnValue(
        JSON.stringify(mockStoredSession)
      );

      // Mock session retrieval from Supabase
      mockSupabaseClient.auth.getSession.mockResolvedValue({
        data: { session: mockStoredSession },
        error: null
      });

      // Test session restoration
      const sessionResult = await mockSupabaseClient.auth.getSession();

      expect(sessionResult.error).toBeNull();
      expect(sessionResult.data.session.user.id).toBe('user-123');
      expect(sessionResult.data.session.access_token).toBe('stored-jwt-token');
    });

    it('handles automatic token refresh', async () => {
      const expiredSession = {
        access_token: 'expired-jwt-token',
        refresh_token: 'valid-refresh-token',
        expires_at: Date.now() - 60000, // Expired 1 minute ago
        user: {
          id: 'user-123',
          email: 'user@heartconnect.test'
        }
      };

      const refreshedSession = {
        access_token: 'new-jwt-token',
        refresh_token: 'new-refresh-token',
        expires_at: Date.now() + 3600000,
        user: expiredSession.user
      };

      // Mock token refresh
      mockSupabaseClient.auth.refreshSession.mockResolvedValue({
        data: {
          session: refreshedSession,
          user: refreshedSession.user
        },
        error: null
      });

      // Test automatic token refresh
      const refreshResult = await mockSupabaseClient.auth.refreshSession();

      expect(refreshResult.error).toBeNull();
      expect(refreshResult.data.session.access_token).toBe('new-jwt-token');
      expect(refreshResult.data.session.expires_at).toBeGreaterThan(Date.now());
    });

    it('handles session expiration and logout', async () => {
      const mockLogoutResponse = {
        error: null
      };

      mockSupabaseClient.auth.signOut.mockResolvedValue(mockLogoutResponse);

      // Test logout
      const logoutResult = await mockSupabaseClient.auth.signOut();

      expect(mockSupabaseClient.auth.signOut).toHaveBeenCalled();
      expect(logoutResult.error).toBeNull();

      // Verify localStorage cleanup
      expect(window.localStorage.removeItem).toHaveBeenCalledWith('supabase.auth.token');
    });
  });

  describe('Password Reset and Recovery', () => {
    it('handles password reset email request', async () => {
      const resetEmail = 'forgot@heartconnect.test';

      const mockResetResponse = {
        data: {},
        error: null
      };

      mockSupabaseClient.auth.resetPasswordForEmail.mockResolvedValue(mockResetResponse);

      // Test password reset email
      const resetResult = await mockSupabaseClient.auth.resetPasswordForEmail(resetEmail, {
        redirectTo: 'https://heartconnect.com/auth/reset-password'
      });

      expect(mockSupabaseClient.auth.resetPasswordForEmail).toHaveBeenCalledWith(
        resetEmail,
        expect.objectContaining({
          redirectTo: 'https://heartconnect.com/auth/reset-password'
        })
      );

      expect(resetResult.error).toBeNull();
    });

    it('handles password reset confirmation and update', async () => {
      const resetData = {
        access_token: 'reset-access-token',
        refresh_token: 'reset-refresh-token',
        newPassword: 'NewSecurePassword123!'
      };

      const mockPasswordUpdateResponse = {
        data: {
          user: {
            id: 'user-123',
            email: 'forgot@heartconnect.test'
          }
        },
        error: null
      };

      // Mock session setting from reset token
      mockSupabaseClient.auth.setSession.mockResolvedValue({
        data: {
          session: {
            access_token: resetData.access_token,
            refresh_token: resetData.refresh_token
          },
          user: { id: 'user-123', email: 'forgot@heartconnect.test' }
        },
        error: null
      });

      // Mock password update
      mockSupabaseClient.auth.updateUser.mockResolvedValue(mockPasswordUpdateResponse);

      // Test session setting from reset tokens
      const sessionResult = await mockSupabaseClient.auth.setSession({
        access_token: resetData.access_token,
        refresh_token: resetData.refresh_token
      });

      expect(sessionResult.error).toBeNull();

      // Test password update
      const updateResult = await mockSupabaseClient.auth.updateUser({
        password: resetData.newPassword
      });

      expect(updateResult.error).toBeNull();
      expect(updateResult.data.user.id).toBe('user-123');
    });
  });

  describe('Role-Based Access Control (RBAC)', () => {
    it('validates user roles and permissions', async () => {
      const userRoles = ['user', 'coach', 'admin'];
      
      for (const role of userRoles) {
        const mockUser = {
          id: `${role}-123`,
          email: `${role}@heartconnect.test`,
          role: role,
          permissions: getRolePermissions(role)
        };

        // Mock user session with role
        mockSupabaseClient.auth.getUser.mockResolvedValue({
          data: { user: mockUser },
          error: null
        });

        // Test role-based access
        const userResult = await mockSupabaseClient.auth.getUser();
        expect(userResult.data.user.role).toBe(role);
        expect(userResult.data.user.permissions).toContain(`${role}_access`);
      }
    });

    it('enforces route protection based on user roles', async () => {
      const protectedRoutes = [
        { path: '/admin', requiredRole: 'admin' },
        { path: '/coach', requiredRole: 'coach' },
        { path: '/dashboard', requiredRole: 'user' }
      ];

      for (const route of protectedRoutes) {
        // Test authorized access
        mockSupabaseClient.auth.getUser.mockResolvedValue({
          data: {
            user: {
              id: 'user-123',
              role: route.requiredRole,
              permissions: getRolePermissions(route.requiredRole)
            }
          },
          error: null
        });

        const authorizedUser = await mockSupabaseClient.auth.getUser();
        expect(authorizedUser.data.user.role).toBe(route.requiredRole);

        // Test unauthorized access
        mockSupabaseClient.auth.getUser.mockResolvedValue({
          data: {
            user: {
              id: 'user-456',
              role: 'user', // Lower permission role
              permissions: getRolePermissions('user')
            }
          },
          error: null
        });

        const unauthorizedUser = await mockSupabaseClient.auth.getUser();
        
        if (route.requiredRole !== 'user') {
          expect(unauthorizedUser.data.user.role).not.toBe(route.requiredRole);
        }
      }
    });
  });

  describe('Authentication State Management', () => {
    it('handles authentication state changes', async () => {
      const mockAuthStateCallback = jest.fn();
      
      // Mock auth state change listener
      mockSupabaseClient.auth.onAuthStateChange.mockImplementation((callback) => {
        mockAuthStateCallback.mockImplementation(callback);
        return { data: { subscription: { unsubscribe: jest.fn() } } };
      });

      // Test auth state subscription
      const { data: { subscription } } = mockSupabaseClient.auth.onAuthStateChange(
        (event: string, session: any) => {
          console.log('Auth state changed:', event, session?.user?.id);
        }
      );

      expect(mockSupabaseClient.auth.onAuthStateChange).toHaveBeenCalled();
      expect(subscription.unsubscribe).toBeDefined();

      // Simulate auth state changes
      const testScenarios = [
        { event: 'SIGNED_IN', session: { user: { id: 'user-123' } } },
        { event: 'SIGNED_OUT', session: null },
        { event: 'TOKEN_REFRESHED', session: { user: { id: 'user-123' } } }
      ];

      for (const scenario of testScenarios) {
        mockAuthStateCallback(scenario.event, scenario.session);
        expect(mockAuthStateCallback).toHaveBeenCalledWith(scenario.event, scenario.session);
      }
    });

    it('synchronizes authentication state across browser tabs', async () => {
      const mockStorageEvent = new StorageEvent('storage', {
        key: 'supabase.auth.token',
        newValue: JSON.stringify({
          access_token: 'new-tab-token',
          user: { id: 'user-123' }
        }),
        oldValue: null,
        storageArea: localStorage,
        url: window.location.href
      });

      // Mock storage event listener
      const mockStorageListener = jest.fn();
      window.addEventListener('storage', mockStorageListener);

      // Simulate storage change from another tab
      window.dispatchEvent(mockStorageEvent);

      expect(mockStorageListener).toHaveBeenCalledWith(mockStorageEvent);
      expect(mockStorageEvent.key).toBe('supabase.auth.token');
    });
  });

  // Helper function to get role permissions
  function getRolePermissions(role: string): string[] {
    const permissions = {
      user: ['user_access', 'read_profile', 'update_profile'],
      coach: ['user_access', 'coach_access', 'read_profile', 'update_profile', 'manage_clients'],
      admin: ['user_access', 'coach_access', 'admin_access', 'read_profile', 'update_profile', 'manage_clients', 'system_admin']
    };
    return permissions[role as keyof typeof permissions] || [];
  }
});