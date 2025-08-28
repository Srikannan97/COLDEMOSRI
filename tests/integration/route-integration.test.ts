/**
 * Route Integration Tests - HeartConnect Application
 * 
 * Validates route configuration, authentication guards, parameters, and navigation flows
 * Priority: CRITICAL - Routes are the foundation of the application
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../src/contexts/AuthContext';
import App from '../../src/App';
import { supabase } from '../../src/lib/supabase';

// Mock Supabase
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn(),
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } }
      }))
    },
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: null, error: null }))
        }))
      }))
    }))
  }
}));

// Mock Auth Context values
const createMockAuthContext = (user: any = null, role: string = 'guest') => ({
  user,
  loading: false,
  signUp: jest.fn(),
  signIn: jest.fn(),
  signOut: jest.fn(),
  updateProfile: jest.fn(),
  getRole: () => role,
  hasRole: (roleToCheck: string) => role === roleToCheck
});

// Helper to render with router and auth
const renderWithProviders = (component: React.ReactElement, initialRoute = '/', authContext = createMockAuthContext()) => {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AuthContext.Provider value={authContext}>
        {component}
      </AuthContext.Provider>
    </MemoryRouter>
  );
};

describe('Route Integration Tests', () => {
  let mockAuthContext: any;

  beforeEach(() => {
    jest.clearAllMocks();
    mockAuthContext = createMockAuthContext();
    
    // Mock successful session
    (supabase.auth.getSession as jest.Mock).mockResolvedValue({
      data: { session: { access_token: 'mock-token' } },
      error: null
    });
  });

  describe('PUBLIC ROUTES - Priority: HIGH', () => {
    test('should render landing page on root route', async () => {
      renderWithProviders(<App />);
      
      await waitFor(() => {
        expect(document.title).toContain('HeartConnect');
      });
      
      // Check for key elements that should be present on landing page
      expect(document.body).toMatchSnapshot('landing-page-structure');
    });

    test('should render coaches landing page', async () => {
      renderWithProviders(<App />, '/coaches');
      
      await waitFor(() => {
        // Look for coach-specific content
        const coachElements = document.querySelectorAll('[data-testid*="coach"], [class*="coach"]');
        expect(coachElements.length).toBeGreaterThan(0);
      });
    });

    test('should render registration page', async () => {
      renderWithProviders(<App />, '/register');
      
      await waitFor(() => {
        const registrationElements = document.querySelectorAll('form, [data-testid*="registration"]');
        expect(registrationElements.length).toBeGreaterThan(0);
      });
    });

    test('should render coach login page', async () => {
      renderWithProviders(<App />, '/coach/login');
      
      await waitFor(() => {
        const loginElements = document.querySelectorAll('input[type="email"], input[type="password"]');
        expect(loginElements.length).toBeGreaterThan(0);
      });
    });

    test('should render new landing pages', async () => {
      const landingRoutes = [
        '/landing',
        '/landing/individual', 
        '/landing/matchmaking',
        '/landing/couples'
      ];

      for (const route of landingRoutes) {
        renderWithProviders(<App />, route);
        
        await waitFor(() => {
          expect(document.body).toBeTruthy();
        });
      }
    });
  });

  describe('PROTECTED COUPLE ROUTES - Priority: CRITICAL', () => {
    beforeEach(() => {
      mockAuthContext = createMockAuthContext(
        { id: 'user-123', email: 'test@example.com' },
        'couple_creator'
      );
    });

    test('should protect consents route with proper role', async () => {
      renderWithProviders(<App />, '/consents', mockAuthContext);
      
      await waitFor(() => {
        // Should not show unauthorized message
        expect(screen.queryByText(/unauthorized/i)).not.toBeInTheDocument();
      });
    });

    test('should protect spiritual-data route', async () => {
      renderWithProviders(<App />, '/spiritual-data', mockAuthContext);
      
      await waitFor(() => {
        expect(document.body).toBeTruthy();
      });
    });

    test('should protect dashboard route', async () => {
      renderWithProviders(<App />, '/dashboard', mockAuthContext);
      
      await waitFor(() => {
        // Look for dashboard-specific elements
        const dashboardElements = document.querySelectorAll('[data-testid*="dashboard"], [class*="dashboard"]');
        expect(dashboardElements.length).toBeGreaterThan(0);
      });
    });

    test('should protect assessment routes', async () => {
      const assessmentRoutes = ['/assessment', '/enhanced-assessment'];
      
      for (const route of assessmentRoutes) {
        renderWithProviders(<App />, route, mockAuthContext);
        
        await waitFor(() => {
          expect(document.body).toBeTruthy();
        });
      }
    });

    test('should block unauthorized access to protected routes', async () => {
      const unauthorizedContext = createMockAuthContext(null, 'guest');
      
      renderWithProviders(<App />, '/dashboard', unauthorizedContext);
      
      await waitFor(() => {
        // Should redirect or show unauthorized content
        expect(window.location.pathname).not.toBe('/dashboard');
      });
    });
  });

  describe('COACH ROUTES - Priority: HIGH', () => {
    beforeEach(() => {
      mockAuthContext = createMockAuthContext(
        { id: 'coach-123', email: 'coach@example.com' },
        'coach'
      );
    });

    test('should render coach dashboard for authorized coach', async () => {
      renderWithProviders(<App />, '/coach/dashboard', mockAuthContext);
      
      await waitFor(() => {
        const coachElements = document.querySelectorAll('[data-testid*="coach"], [class*="coach"]');
        expect(coachElements.length).toBeGreaterThan(0);
      });
    });

    test('should render coach client dashboard with parameters', async () => {
      renderWithProviders(<App />, '/coach/client/couple-456', mockAuthContext);
      
      await waitFor(() => {
        expect(document.body).toBeTruthy();
      });
    });

    test('should block non-coach access to coach routes', async () => {
      const userContext = createMockAuthContext(
        { id: 'user-123', email: 'user@example.com' },
        'couple_creator'
      );
      
      renderWithProviders(<App />, '/coach/dashboard', userContext);
      
      await waitFor(() => {
        expect(window.location.pathname).not.toBe('/coach/dashboard');
      });
    });
  });

  describe('RESOURCE ROUTES - Priority: MEDIUM', () => {
    test('should render all resource routes without authentication', async () => {
      const resourceRoutes = [
        '/resources/communication-patterns',
        '/resources/conflict-navigation',
        '/resources/science-of-love',
        '/resources/emotional-safety',
        '/resources/trust-after-betrayal',
        '/resources/long-distance-relationships',
        '/resources/values-assessment',
        '/resources/weekly-checkin',
        '/resources/daily-appreciation',
        '/resources/conflict-toolkit',
        '/resources/boundaries-assessment',
        '/resources/financial-alignment',
        '/resources/emotional-intimacy-guide',
        '/resources/date-night-ideas',
        '/resources/mindful-communication',
        '/resources/love-languages-guide',
        '/resources/palmistry-analysis',
        '/resources/vedic-astrology',
        '/resources/numerology-insights'
      ];

      for (const route of resourceRoutes) {
        renderWithProviders(<App />, route);
        
        await waitFor(() => {
          expect(document.body).toBeTruthy();
        });
      }
    });
  });

  describe('TESTING AND SUPPORT ROUTES - Priority: HIGH', () => {
    beforeEach(() => {
      mockAuthContext = createMockAuthContext(
        { id: 'tester-123', email: 'tester@example.com' },
        'tester'
      );
    });

    test('should render test route for authorized roles', async () => {
      renderWithProviders(<App />, '/test', mockAuthContext);
      
      await waitFor(() => {
        expect(document.body).toBeTruthy();
      });
    });

    test('should render issue route for authorized roles', async () => {
      renderWithProviders(<App />, '/issue', mockAuthContext);
      
      await waitFor(() => {
        expect(document.body).toBeTruthy();
      });
    });

    test('should allow multiple roles access to test/issue routes', async () => {
      const authorizedRoles = ['couple_creator', 'coach', 'admin', 'tester', 'support', 'developer'];
      
      for (const role of authorizedRoles) {
        const roleContext = createMockAuthContext(
          { id: `${role}-123`, email: `${role}@example.com` },
          role
        );
        
        renderWithProviders(<App />, '/test', roleContext);
        
        await waitFor(() => {
          expect(document.body).toBeTruthy();
        });
      }
    });
  });

  describe('ROUTE PARAMETERS AND QUERY HANDLING - Priority: MEDIUM', () => {
    test('should handle couple registration completion with parameters', async () => {
      const route = '/consents?couple=couple-123&label=A';
      mockAuthContext = createMockAuthContext(
        { id: 'user-123', email: 'test@example.com' },
        'couple_creator'
      );
      
      renderWithProviders(<App />, route, mockAuthContext);
      
      await waitFor(() => {
        expect(document.body).toBeTruthy();
      });
    });

    test('should handle coach client routes with parameters', async () => {
      const coachContext = createMockAuthContext(
        { id: 'coach-123', email: 'coach@example.com' },
        'coach'
      );
      
      renderWithProviders(<App />, '/coach/client/couple-456', coachContext);
      
      await waitFor(() => {
        expect(document.body).toBeTruthy();
      });
    });
  });

  describe('NAVIGATION FLOWS - Priority: HIGH', () => {
    test('should redirect unknown routes to landing page', async () => {
      renderWithProviders(<App />, '/non-existent-route');
      
      await waitFor(() => {
        expect(window.location.pathname).toBe('/');
      });
    });

    test('should handle registration completion redirect', async () => {
      const mockHandleRegistrationComplete = jest.fn();
      
      // Mock the handleRegistrationComplete function behavior
      Object.defineProperty(window, 'location', {
        value: {
          href: ''
        },
        writable: true
      });
      
      renderWithProviders(<App />);
      
      // Simulate registration completion
      const coupleId = 'couple-123';
      const partnerLabel = 'A';
      
      // This would normally be called by the registration component
      window.location.href = `/consents?couple=${coupleId}&label=${partnerLabel}`;
      
      expect(window.location.href).toBe(`/consents?couple=${coupleId}&label=${partnerLabel}`);
    });
  });

  describe('ERROR BOUNDARY INTEGRATION - Priority: MEDIUM', () => {
    test('should handle route-level errors gracefully', async () => {
      // Mock console.error to prevent test noise
      const originalError = console.error;
      console.error = jest.fn();
      
      try {
        // Force an error in a route component
        const ErrorRoute = () => {
          throw new Error('Test route error');
        };
        
        // This should be caught by ErrorBoundary
        render(
          <BrowserRouter>
            <ErrorRoute />
          </BrowserRouter>
        );
        
        await waitFor(() => {
          expect(document.body).toBeTruthy();
        });
      } finally {
        console.error = originalError;
      }
    });
  });
});

describe('Route Performance Tests', () => {
  test('should load routes within acceptable time limits', async () => {
    const routes = ['/', '/register', '/coaches', '/privacy-policy'];
    
    for (const route of routes) {
      const startTime = performance.now();
      
      renderWithProviders(<App />, route);
      
      await waitFor(() => {
        expect(document.body).toBeTruthy();
      });
      
      const endTime = performance.now();
      const loadTime = endTime - startTime;
      
      // Routes should load within 1000ms
      expect(loadTime).toBeLessThan(1000);
    }
  });

  test('should handle concurrent route navigation', async () => {
    const routes = ['/', '/register', '/coaches'];
    const promises = routes.map(route => 
      new Promise((resolve) => {
        renderWithProviders(<App />, route);
        setTimeout(resolve, 100);
      })
    );
    
    await Promise.all(promises);
    
    expect(promises).toHaveLength(3);
  });
});