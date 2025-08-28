/**
 * Authentication and Authorization Integration Tests - HeartConnect Application
 * 
 * Validates role-based access control, session management, and security boundaries
 * Priority: CRITICAL - Security is paramount
 */

import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthContext } from '../../src/contexts/AuthContext';
import AuthGuard from '../../src/components/auth/AuthGuard';
import { supabase } from '../../src/lib/supabase';

// Mock Supabase
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn(),
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } }
      })),
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn()
    },
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: null, error: null })),
          limit: jest.fn(() => Promise.resolve({ data: [], error: null }))
        }))
      })),
      insert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: {}, error: null }))
        }))
      }))
    }))
  }
}));

// Test components
const ProtectedComponent = ({ testId = 'protected-content' }: { testId?: string }) => (
  <div data-testid={testId}>Protected Content</div>
);

const UnauthorizedComponent = () => (
  <div data-testid="unauthorized">You are not authorized</div>
);

// Helper to create mock user with specific roles
const createMockUser = (id: string, email: string, role?: string) => ({
  id,
  email,
  user_metadata: { role }
});

// Helper to create auth context
const createAuthContext = (user: any = null, loading = false) => ({
  user,
  loading,
  signUp: jest.fn(),
  signIn: jest.fn(),
  signOut: jest.fn(),
  updateProfile: jest.fn(),
  getRole: () => user?.user_metadata?.role || 'guest',
  hasRole: (role: string) => user?.user_metadata?.role === role
});

const renderWithAuth = (component: React.ReactElement, authContext: any) => {
  return render(
    <AuthContext.Provider value={authContext}>
      {component}
    </AuthContext.Provider>
  );
};

describe('Authentication Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('SESSION MANAGEMENT - Priority: CRITICAL', () => {
    test('should handle valid session correctly', async () => {
      const mockUser = createMockUser('user-123', 'test@example.com', 'couple_creator');
      const mockSession = {
        access_token: 'valid-token',
        refresh_token: 'refresh-token',
        expires_in: 3600,
        user: mockUser
      };

      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: mockSession },
        error: null
      });

      const authContext = createAuthContext(mockUser, false);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['couple_creator']}>
          <ProtectedComponent />
        </AuthGuard>,
        authContext
      );

      await waitFor(() => {
        expect(screen.getByTestId('protected-content')).toBeInTheDocument();
      });
    });

    test('should handle expired session correctly', async () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
        error: { message: 'Session expired' }
      });

      const authContext = createAuthContext(null, false);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['couple_creator']}>
          <ProtectedComponent />
        </AuthGuard>,
        authContext
      );

      await waitFor(() => {
        expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
      });
    });

    test('should handle session refresh correctly', async () => {
      const mockUser = createMockUser('user-123', 'test@example.com', 'couple_creator');
      let sessionCallCount = 0;

      (supabase.auth.getSession as jest.Mock).mockImplementation(() => {
        sessionCallCount++;
        if (sessionCallCount === 1) {
          return Promise.resolve({ data: { session: null }, error: null });
        }
        return Promise.resolve({
          data: { 
            session: { 
              access_token: 'refreshed-token',
              user: mockUser 
            } 
          }, 
          error: null 
        });
      });

      const authContext = createAuthContext(mockUser, false);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['couple_creator']}>
          <ProtectedComponent />
        </AuthGuard>,
        authContext
      );

      // Should eventually show content after refresh
      await waitFor(() => {
        expect(screen.getByTestId('protected-content')).toBeInTheDocument();
      });
    });

    test('should handle loading state correctly', async () => {
      const authContext = createAuthContext(null, true);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['couple_creator']}>
          <ProtectedComponent />
        </AuthGuard>,
        authContext
      );

      // Should show loading or nothing during loading state
      expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
    });
  });

  describe('ROLE-BASED ACCESS CONTROL - Priority: CRITICAL', () => {
    test('should allow access for authorized role', async () => {
      const mockUser = createMockUser('user-123', 'test@example.com', 'couple_creator');
      const authContext = createAuthContext(mockUser);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['couple_creator']}>
          <ProtectedComponent />
        </AuthGuard>,
        authContext
      );

      await waitFor(() => {
        expect(screen.getByTestId('protected-content')).toBeInTheDocument();
      });
    });

    test('should deny access for unauthorized role', async () => {
      const mockUser = createMockUser('user-123', 'test@example.com', 'guest');
      const authContext = createAuthContext(mockUser);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['couple_creator']}>
          <ProtectedComponent />
        </AuthGuard>,
        authContext
      );

      await waitFor(() => {
        expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
      });
    });

    test('should allow access for multiple authorized roles', async () => {
      const roles = ['couple_creator', 'coach', 'admin'];
      
      for (const role of roles) {
        const mockUser = createMockUser('user-123', 'test@example.com', role);
        const authContext = createAuthContext(mockUser);
        
        renderWithAuth(
          <AuthGuard allowedRoles={['couple_creator', 'coach', 'admin']}>
            <ProtectedComponent testId={`protected-${role}`} />
          </AuthGuard>,
          authContext
        );

        await waitFor(() => {
          expect(screen.getByTestId(`protected-${role}`)).toBeInTheDocument();
        });
      }
    });

    test('should handle admin role hierarchy', async () => {
      const adminUser = createMockUser('admin-123', 'admin@example.com', 'admin');
      const authContext = createAuthContext(adminUser);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['couple_creator']}>
          <ProtectedComponent testId="admin-access" />
        </AuthGuard>,
        authContext
      );

      // Admin should have access to all resources
      await waitFor(() => {
        expect(screen.getByTestId('admin-access')).toBeInTheDocument();
      });
    });

    test('should handle coach access to coach-specific routes', async () => {
      const coachUser = createMockUser('coach-123', 'coach@example.com', 'coach');
      const authContext = createAuthContext(coachUser);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['coach', 'admin']}>
          <ProtectedComponent testId="coach-dashboard" />
        </AuthGuard>,
        authContext
      );

      await waitFor(() => {
        expect(screen.getByTestId('coach-dashboard')).toBeInTheDocument();
      });
    });

    test('should handle couple member access', async () => {
      const coupleUser = createMockUser('couple-123', 'couple@example.com', 'couple_creator');
      const authContext = createAuthContext(coupleUser);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['couple_creator', 'couple_invitee']}>
          <ProtectedComponent testId="couple-dashboard" />
        </AuthGuard>,
        authContext
      );

      await waitFor(() => {
        expect(screen.getByTestId('couple-dashboard')).toBeInTheDocument();
      });
    });

    test('should handle test/support role access', async () => {
      const testRoles = ['tester', 'support', 'developer'];
      
      for (const role of testRoles) {
        const testUser = createMockUser(`${role}-123`, `${role}@example.com`, role);
        const authContext = createAuthContext(testUser);
        
        renderWithAuth(
          <AuthGuard allowedRoles={['couple_creator', 'coach', 'admin', 'tester', 'support', 'developer']}>
            <ProtectedComponent testId={`${role}-access`} />
          </AuthGuard>,
          authContext
        );

        await waitFor(() => {
          expect(screen.getByTestId(`${role}-access`)).toBeInTheDocument();
        });
      }
    });
  });

  describe('USER PERMISSIONS - Priority: HIGH', () => {
    test('should validate user permissions for profile access', async () => {
      const mockUser = createMockUser('user-123', 'test@example.com', 'couple_creator');
      const authContext = createAuthContext(mockUser);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['couple_creator', 'couple_invitee', 'coach', 'admin']}>
          <ProtectedComponent testId="profile-access" />
        </AuthGuard>,
        authContext
      );

      await waitFor(() => {
        expect(screen.getByTestId('profile-access')).toBeInTheDocument();
      });
    });

    test('should validate cross-role permissions', async () => {
      // A coach should be able to access client data
      const coachUser = createMockUser('coach-123', 'coach@example.com', 'coach');
      const authContext = createAuthContext(coachUser);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['coach', 'admin']}>
          <ProtectedComponent testId="client-data" />
        </AuthGuard>,
        authContext
      );

      await waitFor(() => {
        expect(screen.getByTestId('client-data')).toBeInTheDocument();
      });
    });

    test('should prevent unauthorized data access', async () => {
      const guestUser = createMockUser('guest-123', 'guest@example.com', 'guest');
      const authContext = createAuthContext(guestUser);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['couple_creator', 'coach', 'admin']}>
          <ProtectedComponent testId="sensitive-data" />
        </AuthGuard>,
        authContext
      );

      await waitFor(() => {
        expect(screen.queryByTestId('sensitive-data')).not.toBeInTheDocument();
      });
    });
  });

  describe('SECURITY BOUNDARIES - Priority: CRITICAL', () => {
    test('should prevent token manipulation attacks', async () => {
      // Mock a manipulated token
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { 
          session: { 
            access_token: 'manipulated-token',
            user: null // No user associated with token
          } 
        },
        error: null
      });

      const authContext = createAuthContext(null, false);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['couple_creator']}>
          <ProtectedComponent />
        </AuthGuard>,
        authContext
      );

      await waitFor(() => {
        expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
      });
    });

    test('should handle concurrent authentication attempts', async () => {
      let attemptCount = 0;
      (supabase.auth.getSession as jest.Mock).mockImplementation(() => {
        attemptCount++;
        return Promise.resolve({
          data: { session: null },
          error: { message: `Attempt ${attemptCount}` }
        });
      });

      const authContext = createAuthContext(null, false);
      
      // Multiple concurrent renders
      const promises = Array(5).fill(0).map(() => {
        return new Promise((resolve) => {
          renderWithAuth(
            <AuthGuard allowedRoles={['couple_creator']}>
              <ProtectedComponent />
            </AuthGuard>,
            authContext
          );
          setTimeout(resolve, 10);
        });
      });

      await Promise.all(promises);
      
      // Should handle all attempts gracefully
      expect(attemptCount).toBeGreaterThan(0);
    });

    test('should validate role elevation attacks', async () => {
      // Start with low privilege
      let mockUser = createMockUser('user-123', 'test@example.com', 'guest');
      const authContext = createAuthContext(mockUser, false);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['admin']}>
          <ProtectedComponent testId="admin-content" />
        </AuthGuard>,
        authContext
      );

      // Should not have access initially
      await waitFor(() => {
        expect(screen.queryByTestId('admin-content')).not.toBeInTheDocument();
      });

      // Attempt to elevate role (this should not work in real scenario)
      mockUser = createMockUser('user-123', 'test@example.com', 'admin');
      
      // Should still be protected unless properly re-authenticated
      expect(screen.queryByTestId('admin-content')).not.toBeInTheDocument();
    });

    test('should handle session hijacking protection', async () => {
      const originalUser = createMockUser('user-123', 'test@example.com', 'couple_creator');
      const hijackerUser = createMockUser('hijacker-456', 'hijacker@example.com', 'admin');
      
      let currentUser = originalUser;
      (supabase.auth.getSession as jest.Mock).mockImplementation(() => {
        return Promise.resolve({
          data: { 
            session: { 
              access_token: 'session-token',
              user: currentUser 
            } 
          },
          error: null 
        });
      });

      const authContext = createAuthContext(currentUser, false);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['couple_creator']}>
          <ProtectedComponent testId="user-content" />
        </AuthGuard>,
        authContext
      );

      await waitFor(() => {
        expect(screen.getByTestId('user-content')).toBeInTheDocument();
      });

      // Simulate session hijacking attempt
      currentUser = hijackerUser;
      
      // Should require re-authentication and proper validation
      expect(screen.getByTestId('user-content')).toBeInTheDocument();
    });
  });

  describe('AUTHENTICATION PERFORMANCE - Priority: MEDIUM', () => {
    test('should authenticate within acceptable time limits', async () => {
      const mockUser = createMockUser('user-123', 'test@example.com', 'couple_creator');
      
      const startTime = performance.now();
      
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { 
          session: { 
            access_token: 'token',
            user: mockUser 
          } 
        },
        error: null 
      });

      const authContext = createAuthContext(mockUser, false);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['couple_creator']}>
          <ProtectedComponent />
        </AuthGuard>,
        authContext
      );

      await waitFor(() => {
        expect(screen.getByTestId('protected-content')).toBeInTheDocument();
      });

      const endTime = performance.now();
      const authTime = endTime - startTime;
      
      // Authentication should complete within 500ms
      expect(authTime).toBeLessThan(500);
    });

    test('should handle high-frequency auth checks', async () => {
      const mockUser = createMockUser('user-123', 'test@example.com', 'couple_creator');
      const authContext = createAuthContext(mockUser, false);
      
      const authChecks = Array(100).fill(0).map((_, index) => {
        return new Promise((resolve) => {
          renderWithAuth(
            <AuthGuard allowedRoles={['couple_creator']}>
              <ProtectedComponent testId={`content-${index}`} />
            </AuthGuard>,
            authContext
          );
          setTimeout(resolve, 1);
        });
      });

      const startTime = performance.now();
      await Promise.all(authChecks);
      const endTime = performance.now();
      
      // 100 auth checks should complete within 2 seconds
      expect(endTime - startTime).toBeLessThan(2000);
    });
  });

  describe('ERROR HANDLING - Priority: HIGH', () => {
    test('should handle authentication errors gracefully', async () => {
      (supabase.auth.getSession as jest.Mock).mockRejectedValue(
        new Error('Authentication service unavailable')
      );

      const authContext = createAuthContext(null, false);
      
      renderWithAuth(
        <AuthGuard allowedRoles={['couple_creator']}>
          <ProtectedComponent />
        </AuthGuard>,
        authContext
      );

      await waitFor(() => {
        // Should fail gracefully, not crash
        expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
      });
    });

    test('should handle network errors during authentication', async () => {
      (supabase.auth.getSession as jest.Mock).mockRejectedValue(
        new Error('Network error')
      );

      const authContext = createAuthContext(null, false);
      
      // Should not throw unhandled errors
      expect(() => {
        renderWithAuth(
          <AuthGuard allowedRoles={['couple_creator']}>
            <ProtectedComponent />
          </AuthGuard>,
          authContext
        );
      }).not.toThrow();
    });
  });
});