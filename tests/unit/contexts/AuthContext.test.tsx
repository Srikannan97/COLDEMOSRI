/**
 * Unit tests for AuthContext
 * Tests authentication state management, user sessions, and auth methods
 */

import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import { render, screen, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { renderHook } from '@testing-library/react';
import React from 'react';
import { AuthProvider, useAuth } from '../../../src/contexts/AuthContext';
import { supabase } from '../../../src/lib/supabase';

// Mock logger to suppress console output
jest.mock('../../../src/lib/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    authEvent: jest.fn(),
    performance: jest.fn()
  }
}));

// Mock config
jest.mock('../../../src/lib/config', () => ({
  getUserRole: jest.fn(() => 'individual_user'),
  isCoach: jest.fn(() => false),
  isAdmin: jest.fn(() => false)
}));

// Mock database
jest.mock('../../../src/lib/database', () => ({
  createUserProfile: jest.fn().mockResolvedValue({ data: null, error: null })
}));

// Mock encryption
jest.mock('../../../src/lib/encryption/user-data-encryption', () => ({
  getUserDisplayName: jest.fn(() => 'Test User')
}));

// Mock Supabase
jest.mock('../../../src/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn(),
      onAuthStateChange: jest.fn(),
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn()
    },
    from: jest.fn()
  }
}));

// Typed reference to the mocked supabase client
const mockSupabase = supabase as any;

// Helper to create flexible query chain mocks
function mockQueryChain(resolvedValue: { data: any; error: any }) {
  const chain: any = {};
  chain.select = jest.fn().mockReturnValue(chain);
  chain.eq = jest.fn().mockReturnValue(chain);
  chain.not = jest.fn().mockReturnValue(chain);
  chain.order = jest.fn().mockResolvedValue(resolvedValue);
  chain.single = jest.fn().mockResolvedValue(resolvedValue);
  chain.maybeSingle = jest.fn().mockResolvedValue(resolvedValue);
  chain.insert = jest.fn().mockReturnValue(chain);
  chain.upsert = jest.fn().mockReturnValue(chain);
  return chain;
}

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
    jest.useFakeTimers();

    // Default: no session on mount (simplifies tests)
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: null
    });

    // Default: auth state change listener
    mockSupabase.auth.onAuthStateChange.mockImplementation(() => {
      return { data: { subscription: { unsubscribe: jest.fn() } } };
    });

    // Default: successful database operations
    const chain = mockQueryChain({
      data: { id: mockUser.id, user_id: mockUser.id, email: mockUser.email },
      error: null
    });
    mockSupabase.from.mockReturnValue(chain);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  describe('Context Usage', () => {
    it('throws error when used outside provider', () => {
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
            <div data-testid="loading">{typeof auth.loading}</div>
            <div data-testid="signIn">{typeof auth.signIn}</div>
            <div data-testid="signUp">{typeof auth.signUp}</div>
            <div data-testid="signOut">{typeof auth.signOut}</div>
            <div data-testid="refreshUser">{typeof auth.refreshUser}</div>
            <div data-testid="determineUserJourney">{typeof auth.determineUserJourney}</div>
            <div data-testid="updateUserJourney">{typeof auth.updateUserJourney}</div>
            <div data-testid="getUserDisplayName">{typeof auth.getUserDisplayName}</div>
          </div>
        );
      };

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('boolean');
        expect(screen.getByTestId('signIn')).toHaveTextContent('function');
        expect(screen.getByTestId('signUp')).toHaveTextContent('function');
        expect(screen.getByTestId('signOut')).toHaveTextContent('function');
        expect(screen.getByTestId('refreshUser')).toHaveTextContent('function');
        expect(screen.getByTestId('determineUserJourney')).toHaveTextContent('function');
        expect(screen.getByTestId('updateUserJourney')).toHaveTextContent('function');
        expect(screen.getByTestId('getUserDisplayName')).toHaveTextContent('function');
      });
    });
  });

  describe('Provider Initialization', () => {
    it('starts in loading state', () => {
      // Keep getSession pending
      mockSupabase.auth.getSession.mockReturnValue(new Promise(() => {}));

      const TestComponent = () => {
        const { loading } = useAuth();
        return <div data-testid="loading">{loading.toString()}</div>;
      };

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      expect(screen.getByTestId('loading')).toHaveTextContent('true');
    });

    it('sets loading false when no session', async () => {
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
        expect(screen.getByTestId('user')).toHaveTextContent('No user');
      });
    });

    it('loads user when session exists', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: mockSession },
        error: null
      });

      mockSupabase.auth.onAuthStateChange.mockImplementation((callback: any) => {
        callback('SIGNED_IN', mockSession);
        return { data: { subscription: { unsubscribe: jest.fn() } } };
      });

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
        expect(screen.getByTestId('user')).toHaveTextContent(mockUser.email);
      }, { timeout: 5000 });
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

      let signUpResult: any;
      await act(async () => {
        signUpResult = await result.current.signUp(
          'newuser@example.com',
          'password123',
          { first_name: 'New', last_name: 'User' }
        );
      });

      expect(signUpResult).toBeDefined();
      expect(mockSupabase.auth.signUp).toHaveBeenCalledWith({
        email: 'newuser@example.com',
        password: 'password123',
        options: {
          data: { first_name: 'New', last_name: 'User' }
        }
      });
    });

    it('throws on signup errors', async () => {
      mockSupabase.auth.signUp.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Email already registered' }
      });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await act(async () => {
        try {
          await result.current.signUp('existing@example.com', 'password123', {});
          // Should not reach here
          expect(true).toBe(false);
        } catch (e: any) {
          expect(e.message).toBe('Email already registered');
        }
      });
    });

    it('signs in users successfully', async () => {
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null
      });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      let signInResult: any;
      await act(async () => {
        signInResult = await result.current.signIn('test@example.com', 'password123');
      });

      expect(signInResult).toBeDefined();
      expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123'
      });
    });

    it('throws on signin errors', async () => {
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Invalid login credentials' }
      });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await act(async () => {
        try {
          await result.current.signIn('wrong@example.com', 'wrongpassword');
          expect(true).toBe(false);
        } catch (e: any) {
          expect(e.message).toBe('Invalid login credentials');
        }
      });
    });

    it('signs out users successfully', async () => {
      mockSupabase.auth.signOut.mockResolvedValue({ error: null });

      const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

      await act(async () => {
        await result.current.signOut();
      });

      expect(mockSupabase.auth.signOut).toHaveBeenCalled();
    });
  });

  describe('Auth State Changes', () => {
    it('handles sign in state change', async () => {
      let authCallback: ((event: string, session: any) => void) | null = null;

      mockSupabase.auth.onAuthStateChange.mockImplementation((callback: any) => {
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

      expect(screen.getByTestId('user-email')).toHaveTextContent('No user');

      // Simulate sign in
      await act(async () => {
        authCallback?.('SIGNED_IN', mockSession);
      });

      await waitFor(() => {
        expect(screen.getByTestId('user-email')).toHaveTextContent(mockUser.email);
      }, { timeout: 5000 });
    });

    it('handles sign out state change', async () => {
      let authCallback: ((event: string, session: any) => void) | null = null;

      mockSupabase.auth.onAuthStateChange.mockImplementation((callback: any) => {
        authCallback = callback;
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
      }, { timeout: 5000 });

      // Simulate sign out
      await act(async () => {
        authCallback?.('SIGNED_OUT', null);
      });

      await waitFor(() => {
        expect(screen.getByTestId('user-email')).toHaveTextContent('No user');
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
  });
});
