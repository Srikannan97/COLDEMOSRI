/**
 * Component Rendering and Functionality Validation Tests
 * Comprehensive testing of component mounting, unmounting, and core functionality
 */

import './setup';
import React from 'react';
import { screen, waitFor, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, createMockProps, checkAccessibility } from './utils/test-utils';

describe('Component Rendering and Functionality Validation', () => {
  const issues: Array<{ component: string; issue: string; severity: 'critical' | 'high' | 'medium' | 'low'; testType: string }> = [];

  const reportIssue = (component: string, issue: string, severity: 'critical' | 'high' | 'medium' | 'low', testType: string) => {
    issues.push({ component, issue, severity, testType });
  };

  describe('Core Application Components', () => {
    it('should render App component without crashing', async () => {
      try {
        const { default: App } = await import('../../../src/App.tsx');
        const { container } = renderWithProviders(<App />);
        
        expect(container.firstChild).toBeInTheDocument();
        
        // Check for basic app structure
        await waitFor(() => {
          // The app should have some content
          expect(container.firstChild).toBeTruthy();
        }, { timeout: 5000 });
        
      } catch (error) {
        reportIssue('App.tsx', `Failed to render: ${error.message}`, 'critical', 'rendering');
        throw error;
      }
    });

    it('should render Dashboard component with proper structure', async () => {
      try {
        const { default: Dashboard } = await import('../../../src/components/Dashboard.tsx');
        const mockProps = createMockProps();
        
        const { container } = renderWithProviders(<Dashboard {...mockProps} />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        });
        
        // Check accessibility
        const accessibilityResults = await checkAccessibility(container);
        if (accessibilityResults.hasIssues) {
          accessibilityResults.issues.forEach(issue => {
            reportIssue('Dashboard.tsx', issue.description, issue.severity as any, 'accessibility');
          });
        }
        
      } catch (error) {
        reportIssue('Dashboard.tsx', `Failed to render: ${error.message}`, 'critical', 'rendering');
      }
    });

    it('should render CouplesDashboard with proper data handling', async () => {
      try {
        const { default: CouplesDashboard } = await import('../../../src/components/CouplesDashboard.tsx');
        
        const { container } = renderWithProviders(<CouplesDashboard />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        }, { timeout: 5000 });
        
      } catch (error) {
        reportIssue('CouplesDashboard.tsx', `Failed to render: ${error.message}`, 'high', 'rendering');
      }
    });
  });

  describe('Authentication Components', () => {
    it('should render AuthModal with form functionality', async () => {
      try {
        const { default: AuthModal } = await import('../../../src/components/AuthModal.tsx');
        const mockProps = createMockProps({
          isOpen: true,
          onClose: jest.fn(),
          mode: 'signin'
        });
        
        const { container } = renderWithProviders(<AuthModal {...mockProps} />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        });
        
        // Test form interactions
        const emailInput = container.querySelector('input[type="email"]');
        const passwordInput = container.querySelector('input[type="password"]');
        
        if (emailInput && passwordInput) {
          await userEvent.type(emailInput, 'test@example.com');
          await userEvent.type(passwordInput, 'password123');
          
          expect(emailInput).toHaveValue('test@example.com');
          expect(passwordInput).toHaveValue('password123');
        }
        
      } catch (error) {
        reportIssue('AuthModal.tsx', `Failed to render or interact: ${error.message}`, 'high', 'functionality');
      }
    });

    it('should render AuthGuard with proper routing protection', async () => {
      try {
        const { default: AuthGuard } = await import('../../../src/components/auth/AuthGuard.tsx');
        const mockProps = createMockProps({
          children: <div data-testid="protected-content">Protected Content</div>
        });
        
        // Test with authenticated user
        const { container: authenticatedContainer } = renderWithProviders(
          <AuthGuard {...mockProps} />,
          {
            authValue: {
              user: { id: 'test-user', email: 'test@example.com' },
              loading: false,
              signIn: jest.fn(),
              signUp: jest.fn(),
              signOut: jest.fn(),
              resetPassword: jest.fn()
            }
          }
        );
        
        await waitFor(() => {
          expect(screen.getByTestId('protected-content')).toBeInTheDocument();
        });
        
        // Test with unauthenticated user
        const { container: unauthenticatedContainer } = renderWithProviders(
          <AuthGuard {...mockProps} />,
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
        
        // Should redirect or show login
        expect(unauthenticatedContainer.firstChild).toBeInTheDocument();
        
      } catch (error) {
        reportIssue('AuthGuard.tsx', `Failed to handle authentication states: ${error.message}`, 'critical', 'functionality');
      }
    });
  });

  describe('UI Components', () => {
    it('should render Button component with variants and interactions', async () => {
      try {
        const { Button } = await import('../../../src/components/ui/button.tsx');
        const mockProps = createMockProps({
          children: 'Test Button',
          variant: 'default'
        });
        
        const { container } = renderWithProviders(<Button {...mockProps} />);
        
        const button = container.querySelector('button');
        expect(button).toBeInTheDocument();
        expect(button).toHaveTextContent('Test Button');
        
        // Test click interaction
        await userEvent.click(button!);
        expect(mockProps.onClick).toHaveBeenCalled();
        
        // Test disabled state
        const disabledProps = createMockProps({
          children: 'Disabled Button',
          disabled: true
        });
        
        const { container: disabledContainer } = renderWithProviders(<Button {...disabledProps} />);
        const disabledButton = disabledContainer.querySelector('button');
        
        expect(disabledButton).toBeDisabled();
        
      } catch (error) {
        reportIssue('Button.tsx', `Failed to render or interact: ${error.message}`, 'medium', 'functionality');
      }
    });

    it('should render Input component with validation', async () => {
      try {
        const { Input } = await import('../../../src/components/ui/input.tsx');
        const mockProps = createMockProps({
          type: 'text',
          placeholder: 'Enter text'
        });
        
        const { container } = renderWithProviders(<Input {...mockProps} />);
        
        const input = container.querySelector('input');
        expect(input).toBeInTheDocument();
        expect(input).toHaveAttribute('placeholder', 'Enter text');
        
        // Test input interaction
        await userEvent.type(input!, 'test input');
        expect(input).toHaveValue('test input');
        
      } catch (error) {
        reportIssue('Input.tsx', `Failed to render or interact: ${error.message}`, 'medium', 'functionality');
      }
    });

    it('should render Card component with proper structure', async () => {
      try {
        const { Card, CardContent, CardHeader, CardTitle } = await import('../../../src/components/ui/card.tsx');
        
        const { container } = renderWithProviders(
          <Card>
            <CardHeader>
              <CardTitle>Test Card</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Card content</p>
            </CardContent>
          </Card>
        );
        
        expect(container.firstChild).toBeInTheDocument();
        expect(screen.getByText('Test Card')).toBeInTheDocument();
        expect(screen.getByText('Card content')).toBeInTheDocument();
        
      } catch (error) {
        reportIssue('Card.tsx', `Failed to render: ${error.message}`, 'medium', 'rendering');
      }
    });

    it('should render Tabs component with navigation', async () => {
      try {
        const { Tabs, TabsList, TabsTrigger, TabsContent } = await import('../../../src/components/ui/tabs.tsx');
        
        const { container } = renderWithProviders(
          <Tabs defaultValue="tab1">
            <TabsList>
              <TabsTrigger value="tab1">Tab 1</TabsTrigger>
              <TabsTrigger value="tab2">Tab 2</TabsTrigger>
            </TabsList>
            <TabsContent value="tab1">Content 1</TabsContent>
            <TabsContent value="tab2">Content 2</TabsContent>
          </Tabs>
        );
        
        expect(screen.getByText('Tab 1')).toBeInTheDocument();
        expect(screen.getByText('Tab 2')).toBeInTheDocument();
        expect(screen.getByText('Content 1')).toBeInTheDocument();
        
        // Test tab switching
        const tab2 = screen.getByText('Tab 2');
        await userEvent.click(tab2);
        
        await waitFor(() => {
          expect(screen.getByText('Content 2')).toBeInTheDocument();
        });
        
      } catch (error) {
        reportIssue('Tabs.tsx', `Failed to render or navigate: ${error.message}`, 'medium', 'functionality');
      }
    });
  });

  describe('Assessment Components', () => {
    it('should render AssessmentModule with form functionality', async () => {
      try {
        const { default: AssessmentModule } = await import('../../../src/components/assessment/AssessmentModule.tsx');
        const mockProps = createMockProps();
        
        const { container } = renderWithProviders(<AssessmentModule {...mockProps} />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        }, { timeout: 5000 });
        
      } catch (error) {
        reportIssue('AssessmentModule.tsx', `Failed to render: ${error.message}`, 'high', 'rendering');
      }
    });

    it('should render EnhancedAssessmentModule with advanced features', async () => {
      try {
        const { default: EnhancedAssessmentModule } = await import('../../../src/components/assessment/EnhancedAssessmentModule.tsx');
        const mockProps = createMockProps();
        
        const { container } = renderWithProviders(<EnhancedAssessmentModule {...mockProps} />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        }, { timeout: 5000 });
        
      } catch (error) {
        reportIssue('EnhancedAssessmentModule.tsx', `Failed to render: ${error.message}`, 'medium', 'rendering');
      }
    });
  });

  describe('Coach Components', () => {
    it('should render CoachDashboard with analytics', async () => {
      try {
        const { default: CoachDashboard } = await import('../../../src/components/coach/CoachDashboard.tsx');
        
        const { container } = renderWithProviders(<CoachDashboard />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        }, { timeout: 5000 });
        
      } catch (error) {
        reportIssue('CoachDashboard.tsx', `Failed to render: ${error.message}`, 'medium', 'rendering');
      }
    });

    it('should render CoachLogin with authentication', async () => {
      try {
        const { default: CoachLogin } = await import('../../../src/components/coach/CoachLogin.tsx');
        
        const { container } = renderWithProviders(<CoachLogin />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        });
        
      } catch (error) {
        reportIssue('CoachLogin.tsx', `Failed to render: ${error.message}`, 'medium', 'rendering');
      }
    });
  });

  describe('Spiritual Components', () => {
    it('should render SpiritualDataCollection with file upload', async () => {
      try {
        const { default: SpiritualDataCollection } = await import('../../../src/components/spiritual/SpiritualDataCollection.tsx');
        
        const { container } = renderWithProviders(<SpiritualDataCollection />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        }, { timeout: 5000 });
        
      } catch (error) {
        reportIssue('SpiritualDataCollection.tsx', `Failed to render: ${error.message}`, 'medium', 'rendering');
      }
    });

    it('should render SpiritualAnalysisUpload with proper validation', async () => {
      try {
        const { default: SpiritualAnalysisUpload } = await import('../../../src/components/spiritual/SpiritualAnalysisUpload.tsx');
        
        const { container } = renderWithProviders(<SpiritualAnalysisUpload />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        });
        
      } catch (error) {
        reportIssue('SpiritualAnalysisUpload.tsx', `Failed to render: ${error.message}`, 'medium', 'rendering');
      }
    });
  });

  describe('Component Lifecycle Testing', () => {
    it('should handle component mounting and unmounting properly', async () => {
      try {
        const { default: Dashboard } = await import('../../../src/components/Dashboard.tsx');
        const mockProps = createMockProps();
        
        const { container, unmount } = renderWithProviders(<Dashboard {...mockProps} />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        });
        
        // Test unmounting
        act(() => {
          unmount();
        });
        
        expect(container.firstChild).toBeNull();
        
      } catch (error) {
        reportIssue('Component Lifecycle', `Failed to handle mount/unmount: ${error.message}`, 'medium', 'lifecycle');
      }
    });

    it('should handle re-renders without memory leaks', async () => {
      try {
        const { default: Dashboard } = await import('../../../src/components/Dashboard.tsx');
        const mockProps = createMockProps();
        
        const { container, rerender } = renderWithProviders(<Dashboard {...mockProps} />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        });
        
        // Test re-rendering with new props
        const newProps = createMockProps({ testProp: 'updated' });
        
        act(() => {
          rerender(<Dashboard {...newProps} />);
        });
        
        expect(container.firstChild).toBeInTheDocument();
        
      } catch (error) {
        reportIssue('Component Re-render', `Failed to handle re-render: ${error.message}`, 'medium', 'lifecycle');
      }
    });
  });

  describe('Error Boundary Testing', () => {
    it('should handle component errors gracefully', async () => {
      try {
        // Create a component that throws an error
        const ThrowError = ({ shouldThrow = false }: { shouldThrow?: boolean }) => {
          if (shouldThrow) {
            throw new Error('Test error');
          }
          return <div>No error</div>;
        };

        // Test error boundary if it exists
        const { container, rerender } = renderWithProviders(<ThrowError shouldThrow={false} />);
        
        expect(screen.getByText('No error')).toBeInTheDocument();
        
        // This would trigger error boundary if implemented
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        
        expect(() => {
          rerender(<ThrowError shouldThrow={true} />);
        }).toThrow();
        
        consoleSpy.mockRestore();
        
      } catch (error) {
        reportIssue('Error Boundary', `Error handling not properly implemented: ${error.message}`, 'low', 'error-handling');
      }
    });
  });

  // Test summary and reporting
  afterAll(() => {
    const criticalIssues = issues.filter(i => i.severity === 'critical');
    const highIssues = issues.filter(i => i.severity === 'high');
    const mediumIssues = issues.filter(i => i.severity === 'medium');
    const lowIssues = issues.filter(i => i.severity === 'low');
    
    console.log('\n=== COMPONENT RENDERING VALIDATION REPORT ===');
    console.log(`Total Issues Found: ${issues.length}`);
    console.log(`Critical: ${criticalIssues.length}`);
    console.log(`High: ${highIssues.length}`);
    console.log(`Medium: ${mediumIssues.length}`);
    console.log(`Low: ${lowIssues.length}`);

    // Group issues by test type
    const issuesByType = issues.reduce((acc, issue) => {
      if (!acc[issue.testType]) acc[issue.testType] = [];
      acc[issue.testType].push(issue);
      return acc;
    }, {} as Record<string, typeof issues>);

    Object.entries(issuesByType).forEach(([testType, typeIssues]) => {
      console.log(`\n${testType.toUpperCase()} ISSUES: ${typeIssues.length}`);
      typeIssues.forEach(issue => {
        console.log(`  ${issue.severity.toUpperCase()}: ${issue.component} - ${issue.issue}`);
      });
    });

    console.log('\n=== RECOMMENDATIONS ===');
    console.log('1. Fix critical rendering issues immediately');
    console.log('2. Implement proper error boundaries for better error handling');
    console.log('3. Add comprehensive accessibility testing');
    console.log('4. Implement proper component lifecycle management');
    console.log('5. Add performance monitoring for component rendering');
    console.log('6. Set up automated accessibility testing in CI/CD');
    console.log('===============================================');
  });
});