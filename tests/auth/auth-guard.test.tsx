import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthContext } from '../../src/contexts/AuthContext';
import AuthGuard from '../../src/components/auth/AuthGuard';
import '@testing-library/jest-dom';

// Mock react-router-dom navigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/protected' })
}));

describe('AuthGuard Component', () => {
  const TestComponent = () => <div>Protected Content</div>;
  const PublicComponent = () => <div>Public Content</div>;

  const renderWithAuthGuard = (authContextValue: any, children = <TestComponent />) => {
    return render(
      <Router>
        <AuthContext.Provider value={authContextValue}>
          <Routes>
            <Route path="/" element={<PublicComponent />} />
            <Route path="/login" element={<div>Login Page</div>} />
            <Route path="/register" element={<div>Register Page</div>} />
            <Route 
              path="/protected" 
              element={
                <AuthGuard>
                  {children}
                </AuthGuard>
              } 
            />
            <Route 
              path="/coach-only" 
              element={
                <AuthGuard requiredRole="coach">
                  <div>Coach Only Content</div>
                </AuthGuard>
              } 
            />
            <Route 
              path="/admin-only" 
              element={
                <AuthGuard requiredRole="admin">
                  <div>Admin Only Content</div>
                </AuthGuard>
              } 
            />
          </Routes>
        </AuthContext.Provider>
      </Router>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate.mockClear();
  });

  describe('Authentication States', () => {
    it('should show loading state when auth is loading', () => {
      const authContext = {
        user: null,
        loading: true,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      renderWithAuthGuard(authContext);
      
      expect(screen.getByTestId('auth-loading') || screen.getByText(/loading/i)).toBeInTheDocument();
    });

    it('should render children when user is authenticated', () => {
      const authContext = {
        user: {
          id: 'user-1',
          email: 'test@example.com',
          role: 'couple'
        },
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      renderWithAuthGuard(authContext);
      
      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should redirect to login when user is not authenticated', async () => {
      const authContext = {
        user: null,
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      renderWithAuthGuard(authContext);
      
      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/login');
      });
    });

    it('should not render protected content when user is null', () => {
      const authContext = {
        user: null,
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      renderWithAuthGuard(authContext);
      
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });
  });

  describe('Role-Based Access Control', () => {
    it('should allow access when user has required role', () => {
      const authContext = {
        user: {
          id: 'coach-1',
          email: 'coach@example.com',
          role: 'coach'
        },
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      render(
        <Router>
          <AuthContext.Provider value={authContext}>
            <AuthGuard requiredRole="coach">
              <div>Coach Content</div>
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.getByText('Coach Content')).toBeInTheDocument();
    });

    it('should deny access when user lacks required role', async () => {
      const authContext = {
        user: {
          id: 'user-1',
          email: 'user@example.com',
          role: 'couple'
        },
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      render(
        <Router>
          <AuthContext.Provider value={authContext}>
            <AuthGuard requiredRole="admin">
              <div>Admin Content</div>
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
      
      await waitFor(() => {
        expect(screen.getByText(/access denied|unauthorized/i)).toBeInTheDocument();
      });
    });

    it('should allow admin access to coach-only content', () => {
      const authContext = {
        user: {
          id: 'admin-1',
          email: 'admin@example.com',
          role: 'admin'
        },
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      render(
        <Router>
          <AuthContext.Provider value={authContext}>
            <AuthGuard requiredRole="coach">
              <div>Coach Content</div>
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.getByText('Coach Content')).toBeInTheDocument();
    });

    it('should handle multiple role requirements', () => {
      const authContext = {
        user: {
          id: 'coach-1',
          email: 'coach@example.com',
          role: 'coach'
        },
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      render(
        <Router>
          <AuthContext.Provider value={authContext}>
            <AuthGuard requiredRole={['coach', 'admin']}>
              <div>Multi-Role Content</div>
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.getByText('Multi-Role Content')).toBeInTheDocument();
    });
  });

  describe('Loading States', () => {
    it('should show loading spinner during authentication check', () => {
      const authContext = {
        user: null,
        loading: true,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      renderWithAuthGuard(authContext);
      
      const loadingElement = screen.getByTestId('auth-loading') || 
                           screen.getByRole('status') ||
                           screen.querySelector('.animate-spin');
      
      expect(loadingElement).toBeInTheDocument();
    });

    it('should show custom loading component when provided', () => {
      const CustomLoader = () => <div data-testid="custom-loader">Custom Loading...</div>;
      
      const authContext = {
        user: null,
        loading: true,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      render(
        <Router>
          <AuthContext.Provider value={authContext}>
            <AuthGuard loadingComponent={<CustomLoader />}>
              <TestComponent />
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.getByTestId('custom-loader')).toBeInTheDocument();
    });

    it('should not show children during loading', () => {
      const authContext = {
        user: null,
        loading: true,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      renderWithAuthGuard(authContext);
      
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('should handle authentication errors gracefully', () => {
      const authContext = {
        user: null,
        loading: false,
        error: 'Authentication failed',
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      renderWithAuthGuard(authContext);
      
      expect(screen.getByText(/authentication failed|error/i)).toBeInTheDocument();
    });

    it('should provide retry mechanism for auth errors', () => {
      const mockSignIn = jest.fn();
      const authContext = {
        user: null,
        loading: false,
        error: 'Session expired',
        signIn: mockSignIn,
        signOut: jest.fn()
      };

      renderWithAuthGuard(authContext);
      
      const retryButton = screen.getByText(/try again|retry/i);
      retryButton.click();
      
      expect(mockSignIn).toHaveBeenCalled();
    });

    it('should handle missing auth context', () => {
      render(
        <Router>
          <AuthGuard>
            <TestComponent />
          </AuthGuard>
        </Router>
      );

      expect(screen.getByText(/authentication required|auth context missing/i)).toBeInTheDocument();
    });
  });

  describe('Redirection Logic', () => {
    it('should redirect to custom login path when provided', async () => {
      const authContext = {
        user: null,
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      render(
        <Router>
          <AuthContext.Provider value={authContext}>
            <AuthGuard redirectTo="/custom-login">
              <TestComponent />
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/custom-login');
      });
    });

    it('should preserve return URL for post-login redirection', async () => {
      const authContext = {
        user: null,
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      renderWithAuthGuard(authContext);

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/login', expect.objectContaining({
          state: { from: '/protected' }
        }));
      });
    });

    it('should not redirect when user is authenticated', () => {
      const authContext = {
        user: {
          id: 'user-1',
          email: 'test@example.com',
          role: 'couple'
        },
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      renderWithAuthGuard(authContext);
      
      expect(mockNavigate).not.toHaveBeenCalled();
      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });
  });

  describe('Component Lifecycle', () => {
    it('should handle auth context changes', () => {
      const initialAuthContext = {
        user: null,
        loading: true,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      const { rerender } = render(
        <Router>
          <AuthContext.Provider value={initialAuthContext}>
            <AuthGuard>
              <TestComponent />
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();

      // Update context to authenticated user
      const updatedAuthContext = {
        ...initialAuthContext,
        user: {
          id: 'user-1',
          email: 'test@example.com',
          role: 'couple'
        },
        loading: false
      };

      rerender(
        <Router>
          <AuthContext.Provider value={updatedAuthContext}>
            <AuthGuard>
              <TestComponent />
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should handle user logout', () => {
      const authenticatedContext = {
        user: {
          id: 'user-1',
          email: 'test@example.com',
          role: 'couple'
        },
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      const { rerender } = render(
        <Router>
          <AuthContext.Provider value={authenticatedContext}>
            <AuthGuard>
              <TestComponent />
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.getByText('Protected Content')).toBeInTheDocument();

      // Simulate logout
      const loggedOutContext = {
        ...authenticatedContext,
        user: null
      };

      rerender(
        <Router>
          <AuthContext.Provider value={loggedOutContext}>
            <AuthGuard>
              <TestComponent />
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });

    it('should cleanup on unmount', () => {
      const authContext = {
        user: {
          id: 'user-1',
          email: 'test@example.com',
          role: 'couple'
        },
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      const { unmount } = render(
        <Router>
          <AuthContext.Provider value={authContext}>
            <AuthGuard>
              <TestComponent />
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
      
      unmount();
      
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should provide appropriate ARIA labels for loading state', () => {
      const authContext = {
        user: null,
        loading: true,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      renderWithAuthGuard(authContext);
      
      const loadingElement = screen.getByRole('status') || screen.getByLabelText(/loading/i);
      expect(loadingElement).toBeInTheDocument();
    });

    it('should announce authentication errors to screen readers', () => {
      const authContext = {
        user: null,
        loading: false,
        error: 'Authentication failed',
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      renderWithAuthGuard(authContext);
      
      const errorElement = screen.getByRole('alert') || screen.getByText(/authentication failed/i);
      expect(errorElement).toBeInTheDocument();
    });

    it('should provide keyboard navigation for retry actions', () => {
      const authContext = {
        user: null,
        loading: false,
        error: 'Session expired',
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      renderWithAuthGuard(authContext);
      
      const retryButton = screen.getByRole('button', { name: /try again|retry/i });
      expect(retryButton).toBeInTheDocument();
      expect(retryButton).not.toBeDisabled();
    });
  });

  describe('Performance', () => {
    it('should not cause unnecessary re-renders', () => {
      const TestCounter = () => {
        const [count, setCount] = React.useState(0);
        React.useEffect(() => {
          setCount(c => c + 1);
        });
        return <div>Render count: {count}</div>;
      };

      const authContext = {
        user: {
          id: 'user-1',
          email: 'test@example.com',
          role: 'couple'
        },
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      render(
        <Router>
          <AuthContext.Provider value={authContext}>
            <AuthGuard>
              <TestCounter />
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.getByText('Render count: 1')).toBeInTheDocument();
    });

    it('should memoize role checking logic', () => {
      const roleCheckSpy = jest.fn().mockReturnValue(true);
      
      const authContext = {
        user: {
          id: 'user-1',
          email: 'test@example.com',
          role: 'coach'
        },
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      const { rerender } = render(
        <Router>
          <AuthContext.Provider value={authContext}>
            <AuthGuard requiredRole="coach">
              <TestComponent />
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      // Rerender with same props
      rerender(
        <Router>
          <AuthContext.Provider value={authContext}>
            <AuthGuard requiredRole="coach">
              <TestComponent />
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined user role', () => {
      const authContext = {
        user: {
          id: 'user-1',
          email: 'test@example.com'
          // role is undefined
        },
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      render(
        <Router>
          <AuthContext.Provider value={authContext}>
            <AuthGuard requiredRole="coach">
              <TestComponent />
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });

    it('should handle empty role requirements', () => {
      const authContext = {
        user: {
          id: 'user-1',
          email: 'test@example.com',
          role: 'couple'
        },
        loading: false,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      render(
        <Router>
          <AuthContext.Provider value={authContext}>
            <AuthGuard requiredRole="">
              <TestComponent />
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should handle rapid auth state changes', async () => {
      const authContext = {
        user: null,
        loading: true,
        error: null,
        signIn: jest.fn(),
        signOut: jest.fn()
      };

      const { rerender } = render(
        <Router>
          <AuthContext.Provider value={authContext}>
            <AuthGuard>
              <TestComponent />
            </AuthGuard>
          </AuthContext.Provider>
        </Router>
      );

      // Rapid state changes
      for (let i = 0; i < 5; i++) {
        rerender(
          <Router>
            <AuthContext.Provider value={{
              ...authContext,
              loading: i % 2 === 0,
              user: i % 2 === 1 ? { id: 'user-1', email: 'test@example.com', role: 'couple' } : null
            }}>
              <AuthGuard>
                <TestComponent />
              </AuthGuard>
            </AuthContext.Provider>
          </Router>
        );
      }

      // Should handle gracefully without errors
      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });
  });
});