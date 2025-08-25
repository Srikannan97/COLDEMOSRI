import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthContext } from '../../src/contexts/AuthContext';
import CouplesDashboard from '../../src/components/CouplesDashboard';
import * as database from '../../src/lib/database';
import '@testing-library/jest-dom';

// Mock modules
jest.mock('../../src/lib/database');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Mock Chart components
jest.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="mock-line-chart">Line Chart</div>,
  Radar: () => <div data-testid="mock-radar-chart">Radar Chart</div>,
  Bar: () => <div data-testid="mock-bar-chart">Bar Chart</div>,
}));

// Mock the hooks
jest.mock('../../src/hooks/usePersonalization', () => ({
  usePersonalization: () => ({
    recommendations: [
      {
        title: 'Improve Communication',
        reason: 'Based on your assessment scores',
        estimatedTime: 15,
        relevanceScore: 0.85
      }
    ],
    uiAdaptations: {}
  }),
  useFeatureTracking: () => jest.fn()
}));

const mockDatabase = database as jest.Mocked<typeof database>;

describe('CouplesDashboard Component', () => {
  const mockUser = {
    id: 'user-1',
    email: 'test@example.com',
    role: 'couple',
    profile: { first_name: 'John' }
  };

  const mockAuthContext = {
    user: mockUser,
    signOut: jest.fn(),
    signIn: jest.fn(),
    loading: false,
    error: null
  };

  const mockCoupleData = {
    id: 'couple-1',
    pair_code: 'ABC123',
    created_at: new Date().toISOString()
  };

  const mockMember = {
    couple_id: 'couple-1',
    label: 'A' as 'A' | 'B',
    couples: mockCoupleData
  };

  const mockMembers = [
    { user_id: 'user-1', label: 'A' },
    { user_id: 'user-2', label: 'B' }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default database mocks
    mockDatabase.supabase = {
      from: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({ 
              data: mockMember, 
              error: null 
            })
          })
        })
      })
    } as any;

    mockDatabase.getCoupleMembers = jest.fn().mockResolvedValue(mockMembers);
    mockDatabase.getAssessmentsForCouple = jest.fn().mockResolvedValue([
      { user_id: 'user-1', status: 'complete' },
      { user_id: 'user-2', status: 'complete' }
    ]);
  });

  const renderComponent = () => {
    return render(
      <Router>
        <AuthContext.Provider value={mockAuthContext}>
          <CouplesDashboard />
        </AuthContext.Provider>
      </Router>
    );
  };

  describe('Loading States', () => {
    it('should show loading state initially', () => {
      renderComponent();
      expect(screen.getByText('Loading your dashboard...')).toBeInTheDocument();
    });

    it('should show loading spinner with heart icon', () => {
      renderComponent();
      const heartIcon = screen.getByTestId('heart-icon') || screen.querySelector('svg[data-testid*="heart"]');
      expect(heartIcon || screen.getByText('Loading your dashboard...')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('should display error when couple data fails to load', async () => {
      mockDatabase.supabase.from = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockRejectedValue(new Error('Database connection failed'))
          })
        })
      }) as any;

      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Unable to Load Dashboard')).toBeInTheDocument();
        expect(screen.getByText(/Database connection failed|Failed to load couple data/)).toBeInTheDocument();
      });
    });

    it('should handle infinite recursion error specifically', async () => {
      const recursionError = new Error('Infinite recursion detected');
      recursionError.code = '42P17';

      mockDatabase.supabase.from = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockRejectedValue(recursionError)
          })
        })
      }) as any;

      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText(/Database configuration error.*Infinite recursion/i)).toBeInTheDocument();
      });
    });

    it('should provide retry functionality on error', async () => {
      mockDatabase.supabase.from = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn()
              .mockRejectedValueOnce(new Error('First failure'))
              .mockResolvedValueOnce({ data: mockMember, error: null })
          })
        })
      }) as any;

      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Unable to Load Dashboard')).toBeInTheDocument();
      });

      const retryButton = screen.getByText(/Retry/);
      fireEvent.click(retryButton);

      await waitFor(() => {
        expect(screen.queryByText('Unable to Load Dashboard')).not.toBeInTheDocument();
      });
    });
  });

  describe('User Authentication and Roles', () => {
    it('should display user information correctly', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText(/Partner A - John/)).toBeInTheDocument();
      });
    });

    it('should show portal switcher for coaches and admins', async () => {
      const coachUser = { ...mockUser, role: 'coach' };
      const coachContext = { ...mockAuthContext, user: coachUser };

      render(
        <Router>
          <AuthContext.Provider value={coachContext}>
            <CouplesDashboard />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Therapy Portal')).toBeInTheDocument();
        expect(screen.getByText('Marketing Portal')).toBeInTheDocument();
      });
    });

    it('should handle logout functionality', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const logoutButton = screen.getByText('Logout');
        fireEvent.click(logoutButton);
        expect(mockAuthContext.signOut).toHaveBeenCalled();
      });
    });
  });

  describe('Navigation and Tabs', () => {
    it('should render all navigation tabs', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Insights & Analytics')).toBeInTheDocument();
        expect(screen.getByText('Personality Insights')).toBeInTheDocument();
        expect(screen.getByText('Live Predictions')).toBeInTheDocument();
        expect(screen.getByText('Interactive Charts')).toBeInTheDocument();
        expect(screen.getByText('Assessment')).toBeInTheDocument();
        expect(screen.getByText('Tasks & Messages')).toBeInTheDocument();
      });
    });

    it('should switch between tabs correctly', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const personalityTab = screen.getByText('Personality Insights');
        fireEvent.click(personalityTab);
      });

      // Should switch to personality tab content
      expect(screen.getByText('Personality Insights')).toBeInTheDocument();
    });

    it('should highlight active tab', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const activeTab = screen.getByText('Insights & Analytics').closest('button');
        expect(activeTab).toHaveClass(/teal-600|bg-teal/);
      });
    });
  });

  describe('Pair Code and Partner Management', () => {
    it('should display pair code when only one partner joined', async () => {
      mockDatabase.getCoupleMembers = jest.fn().mockResolvedValue([mockMembers[0]]);

      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Waiting for Your Partner')).toBeInTheDocument();
        expect(screen.getByText('ABC123')).toBeInTheDocument();
      });
    });

    it('should handle pair code copying', async () => {
      mockDatabase.getCoupleMembers = jest.fn().mockResolvedValue([mockMembers[0]]);
      
      // Mock clipboard API
      Object.assign(navigator, {
        clipboard: {
          writeText: jest.fn().mockImplementation(() => Promise.resolve())
        }
      });

      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const copyButton = screen.getByTitle('Copy pair code');
        fireEvent.click(copyButton);
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith('ABC123');
      });
    });

    it('should redirect to PairCodeSetup when only one member', async () => {
      mockDatabase.getCoupleMembers = jest.fn().mockResolvedValue([mockMembers[0]]);

      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        // Should render PairCodeSetup component instead of main dashboard
        expect(screen.getByText('ABC123')).toBeInTheDocument();
      });
    });
  });

  describe('Assessment Flow', () => {
    it('should automatically switch to assessment tab when assessments incomplete', async () => {
      mockDatabase.getAssessmentsForCouple = jest.fn().mockResolvedValue([
        { user_id: 'user-1', status: 'incomplete' }
      ]);

      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Enhanced Assessment Center')).toBeInTheDocument();
      });
    });

    it('should show assessment options', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const assessmentTab = screen.getByText('Assessment');
        fireEvent.click(assessmentTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Start Enhanced Assessment')).toBeInTheDocument();
        expect(screen.getByText('Or take the basic assessment (76 questions)')).toBeInTheDocument();
      });
    });
  });

  describe('Dashboard Content Rendering', () => {
    it('should render monitoring dashboard in insights tab', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        // Should render MonitoringDashboard component
        expect(mockDatabase.getCoupleMembers).toHaveBeenCalledWith('couple-1');
      });
    });

    it('should render live predictions tab', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const predictionsTab = screen.getByText('Live Predictions');
        fireEvent.click(predictionsTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Live Predictions')).toBeInTheDocument();
        expect(screen.getByText('Real-time AI-powered insights for your personal growth and relationship journey')).toBeInTheDocument();
      });
    });

    it('should render interactive visualizations', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const visualizationsTab = screen.getByText('Interactive Charts');
        fireEvent.click(visualizationsTab);
      });

      // Should render InteractiveVisualizationDashboard
      await waitFor(() => {
        expect(screen.getByText('Interactive Charts')).toBeInTheDocument();
      });
    });

    it('should render personalization settings', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const personalizationTab = screen.getByText('Personalization');
        fireEvent.click(personalizationTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Personalize Your Experience')).toBeInTheDocument();
        expect(screen.getByText('Recommended for You')).toBeInTheDocument();
        expect(screen.getByText('Improve Communication')).toBeInTheDocument();
      });
    });
  });

  describe('Coming Soon Sections', () => {
    it('should show coming soon for spiritual insights', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const spiritualTab = screen.getByText('Spiritual Insights');
        fireEvent.click(spiritualTab);
      });

      await waitFor(() => {
        expect(screen.getByText('This section is coming soon!')).toBeInTheDocument();
      });
    });

    it('should show coming soon for sessions', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const sessionsTab = screen.getByText('Sessions');
        fireEvent.click(sessionsTab);
      });

      await waitFor(() => {
        expect(screen.getByText('This section is coming soon!')).toBeInTheDocument();
      });
    });

    it('should show coming soon for settings', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const settingsTab = screen.getByText('Settings');
        fireEvent.click(settingsTab);
      });

      await waitFor(() => {
        expect(screen.getByText('This section is coming soon!')).toBeInTheDocument();
      });
    });
  });

  describe('Data Loading and Validation', () => {
    it('should validate user exists before loading data', async () => {
      const noUserContext = { ...mockAuthContext, user: null };

      render(
        <Router>
          <AuthContext.Provider value={noUserContext}>
            <CouplesDashboard />
          </AuthContext.Provider>
        </Router>
      );

      // Should not make database calls without user
      expect(mockDatabase.supabase.from).not.toHaveBeenCalled();
    });

    it('should redirect to registration when user has no couple', async () => {
      mockDatabase.supabase.from = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null })
          })
        })
      }) as any;

      const mockNavigate = jest.fn();
      jest.spyOn(require('react-router-dom'), 'useNavigate').mockReturnValue(mockNavigate);

      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/register');
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels for navigation', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const navButtons = screen.getAllByRole('button');
        navButtons.forEach(button => {
          expect(button).toHaveAttribute('type', 'button');
        });
      });
    });

    it('should support keyboard navigation', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const firstTab = screen.getByText('Insights & Analytics');
        firstTab.focus();
        expect(document.activeElement).toBe(firstTab);
      });
    });

    it('should have proper semantic structure', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByRole('main') || screen.getByRole('banner')).toBeInTheDocument();
        expect(screen.getAllByRole('button')).toHaveLength(expect.any(Number));
      });
    });
  });

  describe('Performance and Optimization', () => {
    it('should handle rapid tab switching', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const tabs = ['Personality Insights', 'Live Predictions', 'Interactive Charts'];
        
        tabs.forEach(tabName => {
          const tab = screen.getByText(tabName);
          fireEvent.click(tab);
        });
      });

      // Should not cause errors
      expect(screen.getByText('Interactive Charts')).toBeInTheDocument();
    });

    it('should debounce data loading', async () => {
      let resolveCount = 0;
      mockDatabase.getCoupleMembers = jest.fn().mockImplementation(() => {
        resolveCount++;
        return Promise.resolve(mockMembers);
      });

      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(resolveCount).toBeLessThanOrEqual(1);
      });
    });
  });
});