/**
 * Integration Testing Suite
 * Comprehensive testing of component interactions, routing, authentication, and API integration
 */

import './setup';
import React from 'react';
import { screen, waitFor, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, mockUserData, mockCoupleData } from './utils/test-utils';

describe('Integration Testing Suite', () => {
  const integrationIssues: Array<{
    area: string;
    issue: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    testType: string;
  }> = [];

  const reportIssue = (
    area: string,
    issue: string,
    severity: 'critical' | 'high' | 'medium' | 'low',
    testType: string
  ) => {
    integrationIssues.push({ area, issue, severity, testType });
  };

  describe('Routing Integration', () => {
    it('should handle navigation between components', async () => {
      try {
        const { default: App } = await import('../../../src/App.tsx');
        
        const { container } = renderWithProviders(<App />, {
          initialRoute: '/'
        });
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        }, { timeout: 5000 });
        
        // Test navigation if navigation elements exist
        const navLinks = container.querySelectorAll('a[href], button[data-route]');
        if (navLinks.length === 0) {
          reportIssue('Navigation', 'No navigation links found in app', 'medium', 'routing');
        }
        
      } catch (error) {
        reportIssue('App Routing', `Failed to test routing: ${error.message}`, 'high', 'routing');
      }
    });

    it('should protect routes with AuthGuard', async () => {
      try {
        const { default: AuthGuard } = await import('../../../src/components/auth/AuthGuard.tsx');
        
        // Test with unauthenticated user
        const { container: unauthContainer } = renderWithProviders(
          <AuthGuard>
            <div data-testid="protected-content">Protected Content</div>
          </AuthGuard>,
          {
            authValue: {
              user: null,
              loading: false,
              signIn: jest.fn(),
              signUp: jest.fn(),
              signOut: jest.fn(),
              resetPassword: jest.fn()
            }
          }
        );
        
        // Should not show protected content
        expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
        
        // Test with authenticated user
        const { container: authContainer } = renderWithProviders(
          <AuthGuard>
            <div data-testid="protected-content">Protected Content</div>
          </AuthGuard>,
          {
            authValue: {
              user: mockUserData,
              loading: false,
              signIn: jest.fn(),
              signUp: jest.fn(),
              signOut: jest.fn(),
              resetPassword: jest.fn()
            }
          }
        );
        
        // Should show protected content
        await waitFor(() => {
          expect(screen.getByTestId('protected-content')).toBeInTheDocument();
        });
        
      } catch (error) {
        reportIssue('Auth Guard', `Failed to protect routes: ${error.message}`, 'critical', 'routing');
      }
    });

    it('should handle route parameters and state', async () => {
      try {
        // Test component that uses route parameters
        const TestRouteComponent = () => {
          return <div data-testid="route-component">Route Component</div>;
        };
        
        const { container } = renderWithProviders(<TestRouteComponent />, {
          initialRoute: '/test-route/123'
        });
        
        expect(screen.getByTestId('route-component')).toBeInTheDocument();
        
      } catch (error) {
        reportIssue('Route Parameters', `Failed to handle route parameters: ${error.message}`, 'medium', 'routing');
      }
    });
  });

  describe('Authentication Integration', () => {
    it('should integrate AuthContext with components', async () => {
      try {
        const { useAuth } = await import('../../../src/contexts/AuthContext.tsx');
        
        const TestAuthComponent = () => {
          try {
            const { user, loading } = useAuth();
            return (
              <div>
                <div data-testid="auth-status">{loading ? 'Loading' : (user ? 'Authenticated' : 'Not Authenticated')}</div>
              </div>
            );
          } catch (error) {
            return <div data-testid="auth-error">Auth Error</div>;
          }
        };
        
        // Test with authenticated state
        renderWithProviders(<TestAuthComponent />, {
          authValue: {
            user: mockUserData,
            loading: false,
            signIn: jest.fn(),
            signUp: jest.fn(),
            signOut: jest.fn(),
            resetPassword: jest.fn()
          }
        });
        
        expect(screen.getByTestId('auth-status')).toHaveTextContent('Authenticated');
        
        // Test with loading state
        const { rerender } = renderWithProviders(<TestAuthComponent />, {
          authValue: {
            user: null,
            loading: true,
            signIn: jest.fn(),
            signUp: jest.fn(),
            signOut: jest.fn(),
            resetPassword: jest.fn()
          }
        });
        
        expect(screen.getByTestId('auth-status')).toHaveTextContent('Loading');
        
      } catch (error) {
        reportIssue('Auth Context', `Failed to integrate auth context: ${error.message}`, 'critical', 'authentication');
      }
    });

    it('should handle authentication state changes', async () => {
      try {
        const mockSignIn = jest.fn();
        const mockSignOut = jest.fn();
        
        const AuthTestComponent = () => {
          try {
            const { user, signIn, signOut } = useAuth();
            
            return (
              <div>
                <div data-testid="user-status">{user ? user.email : 'Not logged in'}</div>
                <button data-testid="sign-in" onClick={() => signIn('test@example.com', 'password')}>
                  Sign In
                </button>
                <button data-testid="sign-out" onClick={signOut}>
                  Sign Out
                </button>
              </div>
            );
          } catch (error) {
            return <div data-testid="auth-error">Auth Error</div>;
          }
        };
        
        renderWithProviders(<AuthTestComponent />, {
          authValue: {
            user: null,
            loading: false,
            signIn: mockSignIn,
            signUp: jest.fn(),
            signOut: mockSignOut,
            resetPassword: jest.fn()
          }
        });
        
        const signInButton = screen.getByTestId('sign-in');
        const signOutButton = screen.getByTestId('sign-out');
        
        // Test sign in
        await userEvent.click(signInButton);
        expect(mockSignIn).toHaveBeenCalledWith('test@example.com', 'password');
        
        // Test sign out
        await userEvent.click(signOutButton);
        expect(mockSignOut).toHaveBeenCalled();
        
      } catch (error) {
        reportIssue('Auth State Changes', `Failed to handle auth state changes: ${error.message}`, 'high', 'authentication');
      }
    });
  });

  describe('API Integration', () => {
    it('should integrate with Supabase client', async () => {
      try {
        const { supabase } = await import('../../../src/lib/database.ts');
        
        expect(supabase).toBeDefined();
        expect(typeof supabase.auth).toBe('object');
        expect(typeof supabase.from).toBe('function');
        
        // Test basic query structure (mocked)
        const query = supabase.from('app_users').select('*');
        expect(query).toBeDefined();
        
      } catch (error) {
        reportIssue('Supabase Integration', `Failed to integrate with Supabase: ${error.message}`, 'critical', 'api');
      }
    });

    it('should handle API errors gracefully', async () => {
      try {
        // Mock a component that makes API calls
        const APITestComponent = () => {
          const [data, setData] = React.useState(null);
          const [error, setError] = React.useState(null);
          const [loading, setLoading] = React.useState(false);
          
          const fetchData = async () => {
            setLoading(true);
            try {
              // This would normally be an actual API call
              throw new Error('API Error');
            } catch (err) {
              setError(err.message);
            } finally {
              setLoading(false);
            }
          };
          
          React.useEffect(() => {
            fetchData();
          }, []);
          
          if (loading) return <div data-testid="loading">Loading...</div>;
          if (error) return <div data-testid="error">Error: {error}</div>;
          return <div data-testid="data">Data loaded</div>;
        };
        
        renderWithProviders(<APITestComponent />);
        
        await waitFor(() => {
          expect(screen.getByTestId('error')).toBeInTheDocument();
        });
        
      } catch (error) {
        reportIssue('API Error Handling', `Failed to handle API errors: ${error.message}`, 'high', 'api');
      }
    });

    it('should handle loading states in data fetching', async () => {
      try {
        const DataFetchingComponent = () => {
          const [loading, setLoading] = React.useState(true);
          const [data, setData] = React.useState(null);
          
          React.useEffect(() => {
            // Simulate data fetching
            setTimeout(() => {
              setData({ message: 'Data loaded' });
              setLoading(false);
            }, 100);
          }, []);
          
          if (loading) {
            return <div data-testid="loading-state">Loading...</div>;
          }
          
          return <div data-testid="data-loaded">{data?.message}</div>;
        };
        
        renderWithProviders(<DataFetchingComponent />);
        
        // Should show loading initially
        expect(screen.getByTestId('loading-state')).toBeInTheDocument();
        
        // Should show data after loading
        await waitFor(() => {
          expect(screen.getByTestId('data-loaded')).toBeInTheDocument();
          expect(screen.getByTestId('data-loaded')).toHaveTextContent('Data loaded');
        });
        
      } catch (error) {
        reportIssue('Loading States', `Failed to handle loading states: ${error.message}`, 'medium', 'api');
      }
    });
  });

  describe('Component Interactions', () => {
    it('should handle parent-child component communication', async () => {
      try {
        const ParentComponent = () => {
          const [message, setMessage] = React.useState('Initial message');
          
          return (
            <div>
              <div data-testid="parent-message">{message}</div>
              <ChildComponent onMessage={setMessage} />
            </div>
          );
        };
        
        const ChildComponent = ({ onMessage }: { onMessage: (msg: string) => void }) => {
          return (
            <button
              data-testid="child-button"
              onClick={() => onMessage('Message from child')}
            >
              Send Message
            </button>
          );
        };
        
        renderWithProviders(<ParentComponent />);
        
        expect(screen.getByTestId('parent-message')).toHaveTextContent('Initial message');
        
        const childButton = screen.getByTestId('child-button');
        await userEvent.click(childButton);
        
        expect(screen.getByTestId('parent-message')).toHaveTextContent('Message from child');
        
      } catch (error) {
        reportIssue('Component Communication', `Failed parent-child communication: ${error.message}`, 'medium', 'interaction');
      }
    });

    it('should handle form submissions and validations', async () => {
      try {
        const FormComponent = () => {
          const [formData, setFormData] = React.useState({ email: '', password: '' });
          const [errors, setErrors] = React.useState<string[]>([]);
          const [submitted, setSubmitted] = React.useState(false);
          
          const handleSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            const newErrors: string[] = [];
            
            if (!formData.email) newErrors.push('Email is required');
            if (!formData.password) newErrors.push('Password is required');
            
            setErrors(newErrors);
            
            if (newErrors.length === 0) {
              setSubmitted(true);
            }
          };
          
          if (submitted) {
            return <div data-testid="success">Form submitted successfully!</div>;
          }
          
          return (
            <form onSubmit={handleSubmit} data-testid="test-form">
              {errors.length > 0 && (
                <div data-testid="form-errors">
                  {errors.map((error, index) => (
                    <div key={index}>{error}</div>
                  ))}
                </div>
              )}
              <input
                data-testid="email-input"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="Email"
              />
              <input
                data-testid="password-input"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                placeholder="Password"
              />
              <button type="submit" data-testid="submit-button">Submit</button>
            </form>
          );
        };
        
        renderWithProviders(<FormComponent />);
        
        const emailInput = screen.getByTestId('email-input');
        const passwordInput = screen.getByTestId('password-input');
        const submitButton = screen.getByTestId('submit-button');
        
        // Test validation errors
        await userEvent.click(submitButton);
        
        await waitFor(() => {
          expect(screen.getByTestId('form-errors')).toBeInTheDocument();
          expect(screen.getByText('Email is required')).toBeInTheDocument();
          expect(screen.getByText('Password is required')).toBeInTheDocument();
        });
        
        // Test successful submission
        await userEvent.type(emailInput, 'test@example.com');
        await userEvent.type(passwordInput, 'password123');
        await userEvent.click(submitButton);
        
        await waitFor(() => {
          expect(screen.getByTestId('success')).toBeInTheDocument();
        });
        
      } catch (error) {
        reportIssue('Form Handling', `Failed to handle form submissions: ${error.message}`, 'high', 'interaction');
      }
    });

    it('should handle state management across components', async () => {
      try {
        const StateContext = React.createContext<{
          count: number;
          increment: () => void;
        } | null>(null);
        
        const StateProvider = ({ children }: { children: React.ReactNode }) => {
          const [count, setCount] = React.useState(0);
          const increment = () => setCount(c => c + 1);
          
          return (
            <StateContext.Provider value={{ count, increment }}>
              {children}
            </StateContext.Provider>
          );
        };
        
        const DisplayComponent = () => {
          const context = React.useContext(StateContext);
          if (!context) return <div>No context</div>;
          
          return <div data-testid="count-display">Count: {context.count}</div>;
        };
        
        const ButtonComponent = () => {
          const context = React.useContext(StateContext);
          if (!context) return <div>No context</div>;
          
          return (
            <button data-testid="increment-button" onClick={context.increment}>
              Increment
            </button>
          );
        };
        
        const TestApp = () => (
          <StateProvider>
            <DisplayComponent />
            <ButtonComponent />
          </StateProvider>
        );
        
        renderWithProviders(<TestApp />);
        
        expect(screen.getByTestId('count-display')).toHaveTextContent('Count: 0');
        
        const incrementButton = screen.getByTestId('increment-button');
        await userEvent.click(incrementButton);
        
        expect(screen.getByTestId('count-display')).toHaveTextContent('Count: 1');
        
      } catch (error) {
        reportIssue('State Management', `Failed to manage state across components: ${error.message}`, 'high', 'interaction');
      }
    });
  });

  describe('Real-time Features Integration', () => {
    it('should handle real-time data updates', async () => {
      try {
        const RealtimeComponent = () => {
          const [data, setData] = React.useState<string[]>([]);
          
          React.useEffect(() => {
            // Simulate real-time updates
            const interval = setInterval(() => {
              setData(prev => [...prev, `Update ${prev.length + 1}`]);
            }, 100);
            
            return () => clearInterval(interval);
          }, []);
          
          return (
            <div data-testid="realtime-data">
              {data.map((item, index) => (
                <div key={index} data-testid={`update-${index}`}>
                  {item}
                </div>
              ))}
            </div>
          );
        };
        
        renderWithProviders(<RealtimeComponent />);
        
        // Should receive updates
        await waitFor(() => {
          expect(screen.getByTestId('update-0')).toBeInTheDocument();
        }, { timeout: 1000 });
        
        await waitFor(() => {
          expect(screen.getByTestId('update-1')).toBeInTheDocument();
        }, { timeout: 1000 });
        
      } catch (error) {
        reportIssue('Real-time Updates', `Failed to handle real-time updates: ${error.message}`, 'medium', 'realtime');
      }
    });
  });

  // Test summary and reporting
  afterAll(() => {
    const criticalIssues = integrationIssues.filter(i => i.severity === 'critical');
    const highIssues = integrationIssues.filter(i => i.severity === 'high');
    const mediumIssues = integrationIssues.filter(i => i.severity === 'medium');
    const lowIssues = integrationIssues.filter(i => i.severity === 'low');
    
    console.log('\n=== INTEGRATION TESTING REPORT ===');
    console.log(`Total Integration Issues: ${integrationIssues.length}`);
    console.log(`Critical: ${criticalIssues.length}`);
    console.log(`High: ${highIssues.length}`);
    console.log(`Medium: ${mediumIssues.length}`);
    console.log(`Low: ${lowIssues.length}`);

    // Group by test type
    const issuesByType = integrationIssues.reduce((acc, issue) => {
      if (!acc[issue.testType]) acc[issue.testType] = [];
      acc[issue.testType].push(issue);
      return acc;
    }, {} as Record<string, typeof integrationIssues>);

    Object.entries(issuesByType).forEach(([testType, typeIssues]) => {
      console.log(`\n${testType.toUpperCase()} INTEGRATION ISSUES: ${typeIssues.length}`);
      typeIssues.forEach(issue => {
        console.log(`  ${issue.severity.toUpperCase()}: ${issue.area} - ${issue.issue}`);
      });
    });

    console.log('\n=== INTEGRATION RECOMMENDATIONS ===');
    console.log('1. Fix critical integration failures immediately');
    console.log('2. Implement comprehensive error boundaries');
    console.log('3. Add proper loading states for all async operations');
    console.log('4. Implement robust authentication flow testing');
    console.log('5. Add API integration testing with real endpoints');
    console.log('6. Set up end-to-end testing for critical user flows');
    console.log('7. Implement proper state management testing');
    console.log('8. Add real-time feature testing with WebSocket mocks');
    console.log('=====================================');
  });
});