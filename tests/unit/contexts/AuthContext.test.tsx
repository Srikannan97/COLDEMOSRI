/**
 * Unit tests for AuthContext
 * Tests authentication state management, user sessions, and security features
 */

import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { renderHook } from '@testing-library/react';
import React from 'react';
import { AuthProvider, useAuth } from '../../../src/contexts/AuthContext';

// Mock Supabase
jest.mock('../../../src/lib/supabase', () => {
  const mockSupabase = {
    auth: {
      getSession: jest.fn(),
      onAuthStateChange: jest.fn(),
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
      resetPasswordForEmail: jest.fn(),
      updateUser: jest.fn()
    },
    from: jest.fn(),
    storage: {
      from: jest.fn()
    }
  };
  
  return {
    supabase: mockSupabase
  };
});

describe('AuthContext', () => {
  const mockUser = {
    id: 'test-user-123',
    email: 'test@example.com',
    user_metadata: {
      first_name: 'Test',
      last_name: 'User'
    },
    app_metadata: {},
    aud: 'authenticated',
    created_at: '2023-01-01T00:00:00Z'
  };

  const mockSession = {
    user: mockUser,
    access_token: 'mock-access-token',
    refresh_token: 'mock-refresh-token',
    expires_at: Date.now() / 1000 + 3600,
    token_type: 'bearer'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Default successful auth state
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: mockSession },
      error: null
    });

    mockSupabase.auth.onAuthStateChange.mockImplementation((callback) => {
      // Immediately call callback with signed in state
      callback('SIGNED_IN', mockSession);
      
      return {
        data: { subscription: { unsubscribe: jest.fn() } }
      };
    });

    // Mock successful database operations
    mockSupabase.from.mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockResolvedValue({
          data: [{ id: 'profile-123', user_id: mockUser.id }],
          error: null
        })
      }),
      insert: jest.fn().mockResolvedValue({ data: null, error: null }),
      upsert: jest.fn().mockResolvedValue({ data: null, error: null })
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Provider Initialization', () => {
    it('initializes with loading state', async () => {
      // Mock pending session
      mockSupabase.auth.getSession.mockReturnValue(new Promise(() => {}));

      const TestComponent = () => {
        const { user, loading } = useAuth();
        return (
          <div>
            <div data-testid="loading">{loading.toString()}</div>
            <div data-testid="user">{user ? user.email : 'No user'}</div>
          </div>
        );
      };

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      expect(screen.getByTestId('loading')).toHaveTextContent('true');
      expect(screen.getByTestId('user')).toHaveTextContent('No user');
    });

    it('loads existing session on mount', async () => {
      const TestComponent = () => {
        const { user, loading } = useAuth();
        return (
          <div>
            <div data-testid="loading">{loading.toString()}</div>
            <div data-testid="user">{user ? user.email : 'No user'}</div>
          </div>
        );
      };

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('false');
        expect(screen.getByTestId('user')).toHaveTextContent(mockUser.email);
      });

      expect(mockSupabase.auth.getSession).toHaveBeenCalled();
    });

    it('handles session loading errors', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: null },
        error: new Error('Session load failed')
      });

      const TestComponent = () => {
        const { user, loading, error } = useAuth();
        return (
          <div>
            <div data-testid="loading">{loading.toString()}</div>
            <div data-testid="user">{user ? user.email : 'No user'}</div>
            <div data-testid="error">{error || 'No error'}</div>
          </div>
        );
      };

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('error')).toHaveTextContent('Session load failed');
        expect(screen.getByTestId('loading')).toHaveTextContent('false');
      });
    });
  });

  describe('Authentication Methods', () => {
    const Wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );

    it('signs up new users successfully', async () => {
      mockSupabase.auth.signUp.mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null
      });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await act(async () => {
        const response = await result.current.signUp({
          email: 'newuser@example.com',
          password: 'password123',
          firstName: 'New',
          lastName: 'User'
        });
        expect(response.success).toBe(true);
      });

      expect(mockSupabase.auth.signUp).toHaveBeenCalledWith({
        email: 'newuser@example.com',
        password: 'password123',
        options: {
          data: {
            first_name: 'New',
            last_name: 'User'
          }
        }
      });
    });

    it('handles signup errors', async () => {
      mockSupabase.auth.signUp.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Email already registered' }
      });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await act(async () => {
        const response = await result.current.signUp({
          email: 'existing@example.com',
          password: 'password123',
          firstName: 'Test',
          lastName: 'User'
        });
        expect(response.success).toBe(false);
        expect(response.error).toBe('Email already registered');
      });
    });

    it('signs in users successfully', async () => {
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null
      });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await act(async () => {
        const response = await result.current.signIn('test@example.com', 'password123');
        expect(response.success).toBe(true);
      });

      expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123'
      });
    });

    it('handles signin errors', async () => {
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Invalid login credentials' }
      });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await act(async () => {
        const response = await result.current.signIn('wrong@example.com', 'wrongpassword');
        expect(response.success).toBe(false);
        expect(response.error).toBe('Invalid login credentials');
      });
    });

    it('signs out users successfully', async () => {
      mockSupabase.auth.signOut.mockResolvedValue({ error: null });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      // Wait for initial auth state
      await waitFor(() => {
        expect(result.current.user).toBeTruthy();
      });

      await act(async () => {
        await result.current.signOut();
      });

      expect(mockSupabase.auth.signOut).toHaveBeenCalled();
    });

    it('resets passwords successfully', async () => {
      mockSupabase.auth.resetPasswordForEmail.mockResolvedValue({ error: null });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await act(async () => {
        const response = await result.current.resetPassword('test@example.com');
        expect(response.success).toBe(true);
      });

      expect(mockSupabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
        'test@example.com',
        { redirectTo: expect.stringContaining('/reset-password') }
      );
    });

    it('handles password reset errors', async () => {
      mockSupabase.auth.resetPasswordForEmail.mockResolvedValue({
        error: { message: 'Email not found' }
      });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await act(async () => {
        const response = await result.current.resetPassword('notfound@example.com');
        expect(response.success).toBe(false);
        expect(response.error).toBe('Email not found');
      });
    });
  });

  describe('User Profile Management', () => {
    const Wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );

    it('creates user profile after successful signup', async () => {
      mockSupabase.auth.signUp.mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null
      });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await act(async () => {
        await result.current.signUp({
          email: 'newuser@example.com',
          password: 'password123',
          firstName: 'New',
          lastName: 'User'
        });
      });

      expect(mockSupabase.from).toHaveBeenCalledWith('individual_user_profiles');
    });

    it('updates user profile successfully', async () => {
      mockSupabase.auth.updateUser.mockResolvedValue({
        data: { user: { ...mockUser, user_metadata: { first_name: 'Updated', last_name: 'Name' } } },
        error: null
      });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await waitFor(() => {
        expect(result.current.user).toBeTruthy();
      });

      await act(async () => {
        const response = await result.current.updateProfile({
          first_name: 'Updated',
          last_name: 'Name'
        });
        expect(response.success).toBe(true);
      });

      expect(mockSupabase.auth.updateUser).toHaveBeenCalledWith({
        data: { first_name: 'Updated', last_name: 'Name' }
      });
    });

    it('handles profile update errors', async () => {
      mockSupabase.auth.updateUser.mockResolvedValue({
        data: { user: null },
        error: { message: 'Update failed' }
      });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await waitFor(() => {
        expect(result.current.user).toBeTruthy();
      });

      await act(async () => {
        const response = await result.current.updateProfile({
          first_name: 'Failed',
          last_name: 'Update'
        });
        expect(response.success).toBe(false);
        expect(response.error).toBe('Update failed');
      });
    });
  });

  describe('Auth State Changes', () => {
    it('handles sign in state change', async () => {
      let authCallback: ((event: string, session: any) => void) | null = null;

      mockSupabase.auth.onAuthStateChange.mockImplementation((callback) => {
        authCallback = callback;
        return { data: { subscription: { unsubscribe: jest.fn() } } };
      });

      const TestComponent = () => {
        const { user } = useAuth();
        return <div data-testid="user-email">{user?.email || 'No user'}</div>;
      };

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      // Initially no user
      expect(screen.getByTestId('user-email')).toHaveTextContent('No user');

      // Simulate sign in
      act(() => {
        authCallback?.('SIGNED_IN', mockSession);
      });

      await waitFor(() => {
        expect(screen.getByTestId('user-email')).toHaveTextContent(mockUser.email);
      });
    });

    it('handles sign out state change', async () => {
      let authCallback: ((event: string, session: any) => void) | null = null;

      mockSupabase.auth.onAuthStateChange.mockImplementation((callback) => {
        authCallback = callback;
        // Start with signed in user
        callback('SIGNED_IN', mockSession);
        return { data: { subscription: { unsubscribe: jest.fn() } } };
      });

      const TestComponent = () => {
        const { user } = useAuth();
        return <div data-testid="user-email">{user?.email || 'No user'}</div>;
      };

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('user-email')).toHaveTextContent(mockUser.email);
      });

      // Simulate sign out
      act(() => {
        authCallback?.('SIGNED_OUT', null);
      });

      await waitFor(() => {
        expect(screen.getByTestId('user-email')).toHaveTextContent('No user');
      });
    });

    it('handles token refresh', async () => {
      let authCallback: ((event: string, session: any) => void) | null = null;

      mockSupabase.auth.onAuthStateChange.mockImplementation((callback) => {
        authCallback = callback;
        return { data: { subscription: { unsubscribe: jest.fn() } } };
      });

      const TestComponent = () => {
        const { user } = useAuth();
        return <div data-testid="token">{user ? 'has-token' : 'no-token'}</div>;
      };

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      // Simulate token refresh
      act(() => {
        authCallback?.('TOKEN_REFRESHED', mockSession);
      });

      await waitFor(() => {
        expect(screen.getByTestId('token')).toHaveTextContent('has-token');
      });
    });
  });

  describe('Error Handling and Edge Cases', () => {
    const Wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );

    it('handles network errors gracefully', async () => {
      mockSupabase.auth.signInWithPassword.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await act(async () => {
        const response = await result.current.signIn('test@example.com', 'password123');
        expect(response.success).toBe(false);
        expect(response.error).toBe('Network error');
      });
    });

    it('handles invalid email formats', async () => {
      mockSupabase.auth.signUp.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Invalid email format' }
      });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await act(async () => {
        const response = await result.current.signUp({
          email: 'invalid-email',
          password: 'password123',
          firstName: 'Test',
          lastName: 'User'
        });
        expect(response.success).toBe(false);
        expect(response.error).toBe('Invalid email format');
      });
    });

    it('handles weak passwords', async () => {
      mockSupabase.auth.signUp.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Password should be at least 6 characters' }
      });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await act(async () => {
        const response = await result.current.signUp({
          email: 'test@example.com',
          password: '123',
          firstName: 'Test',
          lastName: 'User'
        });
        expect(response.success).toBe(false);
        expect(response.error).toBe('Password should be at least 6 characters');
      });
    });

    it('handles database connection errors', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: new Error('Database connection failed')
          })
        })
      });

      mockSupabase.auth.signUp.mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null
      });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await act(async () => {
        const response = await result.current.signUp({
          email: 'test@example.com',
          password: 'password123',
          firstName: 'Test',
          lastName: 'User'
        });
        // Should still succeed auth-wise even if profile creation fails
        expect(response.success).toBe(true);
      });
    });
  });

  describe('Session Management', () => {
    it('properly cleans up auth listener on unmount', () => {
      const mockUnsubscribe = jest.fn();
      mockSupabase.auth.onAuthStateChange.mockReturnValue({
        data: { subscription: { unsubscribe: mockUnsubscribe } }
      });

      const TestComponent = () => {
        useAuth();
        return <div>Test</div>;
      };

      const { unmount } = render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      unmount();

      expect(mockUnsubscribe).toHaveBeenCalled();
    });

    it('handles expired sessions', async () => {
      const expiredSession = {
        ...mockSession,
        expires_at: Date.now() / 1000 - 3600 // Expired 1 hour ago
      };

      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: expiredSession },
        error: null
      });

      const TestComponent = () => {
        const { user, loading } = useAuth();
        return (
          <div>
            <div data-testid="loading">{loading.toString()}</div>
            <div data-testid="user">{user ? 'logged-in' : 'logged-out'}</div>
          </div>
        );
      };

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('false');
        // Should still show user as logged in (Supabase handles refresh automatically)
        expect(screen.getByTestId('user')).toHaveTextContent('logged-in');
      });
    });
  });

  describe('Context Usage', () => {
    it('throws error when used outside provider', () => {
      // Suppress console.error for this test
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const TestComponent = () => {
        useAuth();
        return <div>Test</div>;
      };

      expect(() => {
        render(<TestComponent />);
      }).toThrow('useAuth must be used within an AuthProvider');

      consoleSpy.mockRestore();
    });

    it('provides all required context values', async () => {
      const TestComponent = () => {
        const auth = useAuth();
        return (
          <div>
            <div data-testid="user">{auth.user ? 'present' : 'absent'}</div>
            <div data-testid="loading">{typeof auth.loading}</div>
            <div data-testid="signIn">{typeof auth.signIn}</div>
            <div data-testid="signUp">{typeof auth.signUp}</div>
            <div data-testid="signOut">{typeof auth.signOut}</div>
            <div data-testid="resetPassword">{typeof auth.resetPassword}</div>
            <div data-testid="updateProfile">{typeof auth.updateProfile}</div>
          </div>
        );
      };

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent('present');
        expect(screen.getByTestId('loading')).toHaveTextContent('boolean');
        expect(screen.getByTestId('signIn')).toHaveTextContent('function');
        expect(screen.getByTestId('signUp')).toHaveTextContent('function');
        expect(screen.getByTestId('signOut')).toHaveTextContent('function');
        expect(screen.getByTestId('resetPassword')).toHaveTextContent('function');
        expect(screen.getByTestId('updateProfile')).toHaveTextContent('function');
      });
    });
  });
});