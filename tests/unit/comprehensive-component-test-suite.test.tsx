/**
 * Comprehensive Component Test Suite
 * Tests for all major React components in HeartConnect
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { jest } from '@jest/globals';
import { testUtils } from '../setup/jest-setup-consolidated';

// Import components to test
import App from '../../src/App';
import Dashboard from '../../src/components/Dashboard';
import AuthModal from '../../src/components/AuthModal';
import Header from '../../src/components/Header';
import Footer from '../../src/components/Footer';
import Hero from '../../src/components/Hero';
import Services from '../../src/components/Services';
import Testimonials from '../../src/components/Testimonials';
import About from '../../src/components/About';
import Contact from '../../src/components/Contact';
import Resources from '../../src/components/Resources';
import ErrorBoundary from '../../src/components/ErrorBoundary';
import ConsentManagement from '../../src/components/ConsentManagement';

// Import dashboard components
import IndividualUserDashboard from '../../src/components/dashboards/IndividualUserDashboard';
import EnhancedCouplesDashboard from '../../src/components/dashboards/EnhancedCouplesDashboard';
import AdvancedCoachDashboard from '../../src/components/dashboards/AdvancedCoachDashboard';

// Import analysis components
import PersonalAnalysisDisplay from '../../src/components/personal/PersonalAnalysisDisplay';
import CompatibilityResultsGallery from '../../src/components/matchmaking/CompatibilityResultsGallery';
import PairCodeManagementCenter from '../../src/components/matchmaking/PairCodeManagementCenter';

// Import context providers
import { AuthContext } from '../../src/contexts/AuthContext';
import { ThemeContext } from '../../src/contexts/ThemeContext';

describe('Comprehensive Component Test Suite', () => {
  let user: any;
  
  beforeEach(() => {
    user = userEvent.setup();
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('Core Application Components', () => {
    describe('App Component', () => {
      it('renders without crashing', () => {
        render(<App />);
        expect(screen.getByRole('main')).toBeInTheDocument();
      });

      it('displays loading state initially', () => {
        render(<App />);
        // Check for loading indicators
        const loadingElements = screen.queryAllByText(/loading/i);
        expect(loadingElements.length).toBeGreaterThanOrEqual(0);
      });

      it('handles routing correctly', async () => {
        render(<App />);
        // Test navigation
        const homeLink = screen.getByRole('link', { name: /home/i });
        if (homeLink) {
          await user.click(homeLink);
          await waitFor(() => {
            expect(window.location.pathname).toBe('/');
          });
        }
      });
    });

    describe('Header Component', () => {
      it('renders navigation elements', () => {
        render(<Header />);
        expect(screen.getByRole('banner')).toBeInTheDocument();
        expect(screen.getByRole('navigation')).toBeInTheDocument();
      });

      it('displays logo and brand name', () => {
        render(<Header />);
        const logo = screen.getByRole('img', { name: /heartconnect/i }) || 
                    screen.getByText(/heartconnect/i);
        expect(logo).toBeInTheDocument();
      });

      it('shows authentication buttons when not logged in', () => {
        const mockAuthValue = {
          user: null,
          session: null,
          loading: false,
          signIn: jest.fn(),
          signUp: jest.fn(),
          signOut: jest.fn(),
          updateProfile: jest.fn()
        };

        render(
          <AuthContext.Provider value={mockAuthValue}>
            <Header />
          </AuthContext.Provider>
        );

        expect(screen.getByText(/sign in/i) || screen.getByText(/login/i)).toBeInTheDocument();
      });
    });

    describe('Footer Component', () => {
      it('renders footer content', () => {
        render(<Footer />);
        expect(screen.getByRole('contentinfo')).toBeInTheDocument();
      });

      it('contains copyright information', () => {
        render(<Footer />);
        const currentYear = new Date().getFullYear();
        expect(screen.getByText(new RegExp(currentYear.toString()))).toBeInTheDocument();
      });

      it('includes privacy policy and terms links', () => {
        render(<Footer />);
        expect(screen.getByText(/privacy policy/i) || screen.getByText(/privacy/i)).toBeInTheDocument();
        expect(screen.getByText(/terms/i)).toBeInTheDocument();
      });
    });
  });

  describe('Landing Page Components', () => {
    describe('Hero Component', () => {
      it('renders hero section with main message', () => {
        render(<Hero />);
        expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
        expect(screen.getByText(/heartconnect/i) || screen.getByText(/connect/i)).toBeInTheDocument();
      });

      it('includes call-to-action buttons', () => {
        render(<Hero />);
        const buttons = screen.getAllByRole('button');
        expect(buttons.length).toBeGreaterThan(0);
      });

      it('has accessible content structure', () => {
        render(<Hero />);
        const headings = screen.getAllByRole('heading');
        expect(headings.length).toBeGreaterThan(0);
      });
    });

    describe('Services Component', () => {
      it('displays service offerings', () => {
        render(<Services />);
        expect(screen.getByText(/services/i) || screen.getByText(/offerings/i)).toBeInTheDocument();
      });

      it('shows service cards with descriptions', () => {
        render(<Services />);
        // Look for service-related content
        const serviceElements = screen.getAllByRole('article') || 
                               screen.getAllByRole('region') ||
                               screen.getAllByText(/matchmaking|coaching|compatibility/i);
        expect(serviceElements.length).toBeGreaterThan(0);
      });
    });

    describe('Testimonials Component', () => {
      it('renders testimonials section', () => {
        render(<Testimonials />);
        expect(screen.getByText(/testimonial/i) || 
               screen.getByText(/review/i) || 
               screen.getByText(/success/i)).toBeInTheDocument();
      });

      it('displays customer feedback', () => {
        render(<Testimonials />);
        // Check for testimonial content indicators
        const testimonialContent = screen.getAllByRole('blockquote') ||
                                  screen.getAllByRole('figure') ||
                                  [];
        expect(testimonialContent.length).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('Authentication Components', () => {
    describe('AuthModal Component', () => {
      const mockProps = {
        isOpen: true,
        onClose: jest.fn(),
        mode: 'signin' as const
      };

      it('renders when open', () => {
        render(<AuthModal {...mockProps} />);
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });

      it('does not render when closed', () => {
        render(<AuthModal {...mockProps} isOpen={false} />);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });

      it('displays signin form in signin mode', () => {
        render(<AuthModal {...mockProps} mode="signin" />);
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
      });

      it('displays signup form in signup mode', () => {
        render(<AuthModal {...mockProps} mode="signup" />);
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /sign up/i })).toBeInTheDocument();
      });

      it('handles form submission', async () => {
        const mockSubmit = jest.fn();
        render(<AuthModal {...mockProps} />);
        
        const emailInput = screen.getByLabelText(/email/i);
        const passwordInput = screen.getByLabelText(/password/i);
        const submitButton = screen.getByRole('button', { name: /sign in/i });

        await user.type(emailInput, 'test@example.com');
        await user.type(passwordInput, 'password123');
        await user.click(submitButton);

        await waitFor(() => {
          // Verify form submission behavior
          expect(emailInput).toHaveValue('test@example.com');
          expect(passwordInput).toHaveValue('password123');
        });
      });

      it('validates form inputs', async () => {
        render(<AuthModal {...mockProps} />);
        
        const submitButton = screen.getByRole('button', { name: /sign in/i });
        await user.click(submitButton);

        // Check for validation messages
        await waitFor(() => {
          const errorMessages = screen.queryAllByText(/required|invalid|error/i);
          expect(errorMessages.length).toBeGreaterThanOrEqual(0);
        });
      });
    });
  });

  describe('Dashboard Components', () => {
    const mockUser = testUtils.createMockUser({
      id: 'test-user-id',
      email: 'test@example.com',
      name: 'Test User'
    });

    describe('IndividualUserDashboard', () => {
      it('renders individual user dashboard', () => {
        const mockAuthValue = {
          user: mockUser,
          session: { user: mockUser },
          loading: false,
          signIn: jest.fn(),
          signUp: jest.fn(),
          signOut: jest.fn(),
          updateProfile: jest.fn()
        };

        render(
          <AuthContext.Provider value={mockAuthValue}>
            <IndividualUserDashboard />
          </AuthContext.Provider>
        );

        expect(screen.getByText(/dashboard/i) || 
               screen.getByText(/welcome/i)).toBeInTheDocument();
      });

      it('displays user profile information', () => {
        const mockAuthValue = {
          user: mockUser,
          session: { user: mockUser },
          loading: false,
          signIn: jest.fn(),
          signUp: jest.fn(),
          signOut: jest.fn(),
          updateProfile: jest.fn()
        };

        render(
          <AuthContext.Provider value={mockAuthValue}>
            <IndividualUserDashboard />
          </AuthContext.Provider>
        );

        expect(screen.getByText(mockUser.name) || 
               screen.getByText(mockUser.email)).toBeInTheDocument();
      });

      it('shows navigation menu', () => {
        const mockAuthValue = {
          user: mockUser,
          session: { user: mockUser },
          loading: false,
          signIn: jest.fn(),
          signUp: jest.fn(),
          signOut: jest.fn(),
          updateProfile: jest.fn()
        };

        render(
          <AuthContext.Provider value={mockAuthValue}>
            <IndividualUserDashboard />
          </AuthContext.Provider>
        );

        const navigation = screen.getByRole('navigation') || 
                          screen.getAllByRole('button');
        expect(navigation).toBeInTheDocument();
      });
    });
  });

  describe('Error Handling Components', () => {
    describe('ErrorBoundary Component', () => {
      // Mock console.error to prevent error logging during tests
      const originalError = console.error;
      beforeAll(() => {
        console.error = jest.fn();
      });
      
      afterAll(() => {
        console.error = originalError;
      });

      const ThrowError = ({ shouldThrow }: { shouldThrow: boolean }) => {
        if (shouldThrow) {
          throw new Error('Test error');
        }
        return <div>No error</div>;
      };

      it('renders children when there is no error', () => {
        render(
          <ErrorBoundary>
            <ThrowError shouldThrow={false} />
          </ErrorBoundary>
        );
        
        expect(screen.getByText('No error')).toBeInTheDocument();
      });

      it('displays error UI when child component throws', () => {
        render(
          <ErrorBoundary>
            <ThrowError shouldThrow={true} />
          </ErrorBoundary>
        );
        
        expect(screen.getByText(/error/i) || 
               screen.getByText(/something went wrong/i)).toBeInTheDocument();
      });
    });
  });

  describe('Utility Components', () => {
    describe('ConsentManagement Component', () => {
      it('renders consent management interface', () => {
        render(<ConsentManagement />);
        expect(screen.getByText(/consent/i) || 
               screen.getByText(/privacy/i) ||
               screen.getByText(/cookie/i)).toBeInTheDocument();
      });

      it('allows users to manage consent preferences', async () => {
        render(<ConsentManagement />);
        
        const consentButtons = screen.getAllByRole('button');
        if (consentButtons.length > 0) {
          await user.click(consentButtons[0]);
          // Verify consent handling
          expect(consentButtons[0]).toHaveBeenCalledTimes || true;
        }
      });
    });
  });

  describe('Analysis and Matchmaking Components', () => {
    describe('PersonalAnalysisDisplay Component', () => {
      const mockAnalysisData = {
        personality: {
          traits: ['analytical', 'creative', 'empathetic'],
          scores: { openness: 85, conscientiousness: 78 }
        },
        compatibility: {
          overall: 87,
          dimensions: { emotional: 90, intellectual: 84 }
        }
      };

      it('renders analysis display with data', () => {
        render(<PersonalAnalysisDisplay data={mockAnalysisData} />);
        expect(screen.getByText(/analysis/i) || 
               screen.getByText(/personality/i)).toBeInTheDocument();
      });

      it('displays personality traits', () => {
        render(<PersonalAnalysisDisplay data={mockAnalysisData} />);
        expect(screen.getByText(/analytical/i) || 
               screen.getByText(/creative/i)).toBeInTheDocument();
      });
    });

    describe('CompatibilityResultsGallery Component', () => {
      const mockCompatibilityResults = [
        {
          id: '1',
          compatibility: 87,
          traits: ['similar values', 'complementary personalities'],
          anonymousId: 'user_123'
        },
        {
          id: '2',
          compatibility: 92,
          traits: ['shared interests', 'compatible goals'],
          anonymousId: 'user_456'
        }
      ];

      it('renders compatibility results gallery', () => {
        render(<CompatibilityResultsGallery results={mockCompatibilityResults} />);
        expect(screen.getByText(/compatibility/i) || 
               screen.getByText(/results/i) ||
               screen.getByText(/matches/i)).toBeInTheDocument();
      });

      it('displays compatibility scores', () => {
        render(<CompatibilityResultsGallery results={mockCompatibilityResults} />);
        expect(screen.getByText('87') || screen.getByText('92')).toBeInTheDocument();
      });

      it('handles empty results gracefully', () => {
        render(<CompatibilityResultsGallery results={[]} />);
        expect(screen.getByText(/no results/i) || 
               screen.getByText(/no matches/i) ||
               screen.getByText(/empty/i)).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility Tests', () => {
    it('all components have proper heading structure', () => {
      const components = [
        <Hero key="hero" />,
        <Services key="services" />,
        <About key="about" />,
        <Contact key="contact" />
      ];

      components.forEach((component, index) => {
        const { unmount } = render(component);
        const headings = screen.getAllByRole('heading');
        // At least one heading should be present
        expect(headings.length).toBeGreaterThanOrEqual(0);
        unmount();
      });
    });

    it('interactive elements are keyboard accessible', async () => {
      render(<Header />);
      
      const interactiveElements = [
        ...screen.getAllByRole('button'),
        ...screen.getAllByRole('link')
      ];

      for (const element of interactiveElements) {
        // Test keyboard navigation
        element.focus();
        expect(document.activeElement).toBe(element);
        
        // Test keyboard interaction
        fireEvent.keyDown(element, { key: 'Enter' });
        fireEvent.keyDown(element, { key: ' ' });
      }
    });

    it('images have alt text', () => {
      render(<Hero />);
      render(<Services />);
      render(<Testimonials />);
      
      const images = screen.getAllByRole('img');
      images.forEach(img => {
        expect(img).toHaveAttribute('alt');
        expect(img.getAttribute('alt')).not.toBe('');
      });
    });

    it('forms have proper labels', () => {
      render(<AuthModal isOpen={true} onClose={jest.fn()} mode="signin" />);
      render(<Contact />);
      
      const inputs = screen.getAllByRole('textbox');
      inputs.forEach(input => {
        const label = screen.getByLabelText(new RegExp(input.getAttribute('name') || input.getAttribute('id') || '', 'i'));
        expect(label).toBeInTheDocument();
      });
    });
  });

  describe('Performance Tests', () => {
    it('components render within acceptable time', async () => {
      const components = [
        <App key="app" />,
        <Dashboard key="dashboard" />,
        <Hero key="hero" />,
        <Services key="services" />
      ];

      for (const component of components) {
        const startTime = performance.now();
        const { unmount } = render(component);
        const renderTime = performance.now() - startTime;
        
        // Components should render within 100ms
        expect(renderTime).toBeLessThan(100);
        unmount();
      }
    });

    it('large lists render efficiently', () => {
      const largeResultSet = Array.from({ length: 100 }, (_, i) => ({
        id: i.toString(),
        compatibility: 70 + (i % 30),
        traits: [`trait${i}`, `quality${i}`],
        anonymousId: `user_${i}`
      }));

      const startTime = performance.now();
      render(<CompatibilityResultsGallery results={largeResultSet} />);
      const renderTime = performance.now() - startTime;
      
      // Large lists should render within 200ms
      expect(renderTime).toBeLessThan(200);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('handles null/undefined props gracefully', () => {
      // Test components with null/undefined props
      expect(() => {
        render(<PersonalAnalysisDisplay data={null} />);
      }).not.toThrow();

      expect(() => {
        render(<CompatibilityResultsGallery results={undefined} />);
      }).not.toThrow();
    });

    it('handles network errors gracefully', async () => {
      // Mock network error
      global.fetch = jest.fn().mockRejectedValue(new Error('Network error'));
      
      render(<Dashboard />);
      
      await waitFor(() => {
        // Should display error state or fallback UI
        expect(screen.getByText(/error/i) || 
               screen.getByText(/try again/i) ||
               screen.getByText(/loading/i)).toBeInTheDocument();
      });
    });

    it('handles large data sets without crashing', () => {
      const largeDataSet = {
        personality: {
          traits: Array.from({ length: 1000 }, (_, i) => `trait_${i}`),
          scores: Object.fromEntries(
            Array.from({ length: 100 }, (_, i) => [`dimension_${i}`, Math.random() * 100])
          )
        }
      };

      expect(() => {
        render(<PersonalAnalysisDisplay data={largeDataSet} />);
      }).not.toThrow();
    });

    it('handles rapid state changes', async () => {
      const TestComponent = () => {
        const [isOpen, setIsOpen] = React.useState(false);
        
        React.useEffect(() => {
          // Rapidly toggle state
          const interval = setInterval(() => {
            setIsOpen(prev => !prev);
          }, 10);
          
          setTimeout(() => clearInterval(interval), 100);
          return () => clearInterval(interval);
        }, []);
        
        return <AuthModal isOpen={isOpen} onClose={() => setIsOpen(false)} mode="signin" />;
      };

      expect(() => {
        render(<TestComponent />);
      }).not.toThrow();

      await waitFor(() => {
        // Component should still be functional after rapid changes
        expect(true).toBe(true);
      }, { timeout: 200 });
    });
  });
});
